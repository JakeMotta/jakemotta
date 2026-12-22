# Pistol Art (Armed Response Training)

Course schedules and class sign-ups for a pistol training school, originally at `pistolart.net`.

## Preview

`public/projects/pistol-art/` is the original PHP site, rendered to static pages by `scripts/convert-php-sites.mjs` (its `pistol-art` entry). The PHP only stitched in shared partials (`files/footer.php`, `files/lead-nav.php`, `files/rightcolumn.php`), so each `X.php` becomes an `X.html` beside it. Links to `pistolart.net` and to `.php` pages point at those `.html` pages.

The two mail forms never send anything: the converter points `contact_send.php` at `message_recieved.html` and `form_send.php` at `thankyou.html`, the pages they redirected to once the mail went out. The register page's course sign-up was a JotForm form; since 2026-10-29 it's a copy of how it looked that submits nowhere (`scripts/jotform/82907418724160.html`, see [README.md](README.md#how-previews-run)).

## Kept, but never published

- `myAdmin/` is an old CouchCMS admin. Its `config.php` holds a database password, which has been in the public repo since the first commit. It stays in the repo as archive and is pruned from every build by `scripts/prune-build.mjs`. The fix for the exposed password is changing it, not deleting or rewriting files.
- Every `.php` file stays as the converter's source and is pruned from the build. The mail handlers would send real email if published.
- Both were uploaded once, by the first successful deploy, and were moved to cPanel's Trash by hand on 2026-10-26. Don't restore them.

- `files/` also held an unrelated compiled build of the Ambii web app and an old scraper's notes: `static/`, `.htaccess`, `index.html`, `asset-manifest.json`, `manifest.json`, `precache-manifest.*.js`, `service-worker.js`, `favicon.ico`, `icon.png`, `README.md` and `requirements.txt`. The build's 72 source maps embedded Ambii's private source, and its bundles carried Ambii's client-side keys. They were pruned from the build on 2026-10-28, and removed from the repo and its whole history on 2026-12-22. Never put them back. Everything else in `files/` is Pistol Art's and stays.
- Those files were live from the first deploy until they were pruned. Removing them from the server is the manual step: move them from `public_html/projects/pistol-art/files/` to cPanel's Trash. Leave the rest of that folder, which the site uses.
- On 2026-12-22 they were still there. Since then the prune script writes an `.htaccess` that refuses them, in place of Ambii's own, and every deploy uploads it. Leave that `.htaccess` when moving the others.

## Card image

`public/images/projects/pistol-art.webp`, taken by `yarn projects:screenshot pistol-art`.
