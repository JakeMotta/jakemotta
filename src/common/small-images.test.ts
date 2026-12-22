import { existsSync } from 'fs';
import { join } from 'path';
import { homeProjectList, musicList } from './constants';
import { smallCover, smallProjectImage } from './small-images';

// The live server answers a missing picture with the app's own page, so a forgotten small copy would only show as a
// broken thumbnail. `yarn images:small` makes them.
const onDisk = (url: string) => existsSync(join(process.cwd(), 'public', url.replace(/\?.*$/, '')));

test('every project screenshot has its small copy', () => {
    const missing = homeProjectList.filter(({ image }) => image).filter(({ image }) => !onDisk(smallProjectImage(image) ?? 'none'));
    expect(missing.map(({ id }) => id)).toEqual([]);
});

test('every song cover has its small copy', () => {
    const missing = musicList.filter(({ image }) => image).filter(({ image }) => !onDisk(smallCover(image)));
    expect(missing.map(({ title }) => title)).toEqual([]);
});

test('keeps the version on a retaken screenshot, and leaves other sites’ covers alone', () => {
    expect(smallProjectImage('/images/projects/isguy.webp?v=2')).toBe('/images/projects/isguy-576.webp?v=2');
    expect(smallCover('/images/music/alone.jpg')).toBe('/images/music/alone-160.webp');
    expect(smallCover('https://i.ytimg.com/vi/x/hqdefault.jpg')).toBe('https://i.ytimg.com/vi/x/hqdefault.jpg');
});
