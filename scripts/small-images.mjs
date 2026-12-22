#!/usr/bin/env node
// Makes the small copies of the project screenshots and the song covers that src/common/small-images.ts names,
// so the site's thumbnails don't download full-size pictures.
//
//   yarn images:small           only the ones missing or older than their original
//   yarn images:small --all     every one again
//
// Reads what src/common/constants.ts and src/content.json use, so the old archive pictures are left out. It needs
// Chrome, Edge or Brave installed (or CHROME_PATH set), and nothing else: the browser draws each picture smaller and
// hands it back as WebP.

import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC = join(ROOT, 'public');
const QUALITY = 0.85;
// Keep both in step with src/common/small-images.ts
const PROJECT_WIDTH = 576;
const COVER_SIDE = 160;

const fail = (message) => {
    console.error(`small-images: ${message}`);
    process.exit(1);
};

const findBrowser = () => {
    if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
    const candidates =
        {
            win32: [
                'C:/Program Files/Google/Chrome/Application/chrome.exe',
                'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
                'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
                'C:/Program Files/BraveSoftware/Brave-Browser/Application/brave.exe',
            ],
            darwin: [
                '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
                '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
                '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
            ],
            linux: ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'],
        }[process.platform] ?? [];
    return candidates.find((path) => existsSync(path)) ?? fail('no Chrome, Edge or Brave found; set CHROME_PATH');
};

const constants = readFileSync(join(ROOT, 'src', 'common', 'constants.ts'), 'utf8');
const content = readFileSync(join(ROOT, 'src', 'content.json'), 'utf8');
const found = (text, pattern) => [...new Set([...text.matchAll(pattern)].map(([path]) => path))];
const jobs = [
    ...found(constants, /\/images\/projects\/[\w-]+\.webp/g).map((path) => ({ from: path, to: path.replace(/\.webp$/, `-${PROJECT_WIDTH}.webp`), width: PROJECT_WIDTH })),
    ...found(content, /\/images\/music\/[\w-]+\.(?:jpe?g|png|webp)/g).map((path) => ({ from: path, to: path.replace(/\.\w+$/, `-${COVER_SIDE}.webp`), side: COVER_SIDE })),
];

const file = (path) => join(PUBLIC, path);
const missing = jobs.filter(({ from }) => !existsSync(file(from)));
if (missing.length) fail(`no such picture: ${missing.map(({ from }) => from).join(', ')}`);
const all = process.argv.includes('--all');
const todo = jobs.filter(({ from, to }) => all || !existsSync(file(to)) || statSync(file(to)).mtimeMs < statSync(file(from)).mtimeMs);
if (!todo.length) {
    console.log('small-images: every small copy is up to date');
    process.exit(0);
}

// Runs in the browser: draw each picture smaller, and send it back
const page = `<!doctype html><script type="module">
for (const [i, job] of ${JSON.stringify(todo)}.entries()) {
    try {
        const image = new Image();
        image.src = job.from;
        await image.decode();
        const scale = Math.min(1, job.width ? job.width / image.naturalWidth : job.side / Math.min(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        const context = canvas.getContext('2d');
        context.imageSmoothingQuality = 'high';
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const blob = await new Promise((done) => canvas.toBlob(done, 'image/webp', ${QUALITY}));
        await fetch('/save/' + i, { method: 'POST', body: blob });
    } catch (error) {
        await fetch('/failed/' + i, { method: 'POST', body: String(error) });
    }
}
await fetch('/done', { method: 'POST' });
</script>`;

const profile = mkdtempSync(join(tmpdir(), 'small-images-'));
let failed = 0;
const server = createServer(async (request, response) => {
    if (request.method === 'GET') {
        const job = todo.find(({ from }) => from === request.url);
        if (!job && request.url !== '/') return response.writeHead(404).end();
        return response.writeHead(200, { 'content-type': job ? 'application/octet-stream' : 'text/html' }).end(job ? readFileSync(file(job.from)) : page);
    }
    const chunks = [];
    for await (const chunk of request) chunks.push(chunk);
    const body = Buffer.concat(chunks);
    const [, action, index] = request.url.split('/');
    const job = todo[index];
    if (action === 'save') {
        writeFileSync(file(job.to), body);
        console.log(`  public${job.to}  ${Math.round(statSync(file(job.from)).size / 1024)} → ${Math.round(body.length / 1024)} KB`);
    } else if (action === 'failed') {
        failed++;
        console.error(`  public${job.to}  FAILED: ${body}`);
    }
    response.writeHead(204).end();
    if (action === 'done') finish(failed ? 1 : 0);
});

await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
const browser = spawn(findBrowser(), ['--headless=new', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check', `http://127.0.0.1:${server.address().port}/`], { stdio: 'ignore' });
browser.on('error', (error) => fail(error.message));
const timer = setTimeout(() => {
    console.error('small-images: the browser took too long');
    finish(1);
}, 120000);

function finish(code) {
    clearTimeout(timer);
    browser.kill();
    server.close();
    setTimeout(() => {
        rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
        process.exit(code);
    }, 500);
}
