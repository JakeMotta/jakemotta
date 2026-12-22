/**
 * Small copies of the site's own pictures, so a thumbnail doesn't download a full-size image. They sit beside the
 * originals, made by `yarn images:small` (scripts/small-images.mjs), which needs running when an original is added or
 * changed. A picture that isn't the site's own (a song from YouTube's cover) comes back as it is.
 */
export const SMALL_PROJECT_WIDTH = 576;
export const PROJECT_WIDTH = 960;

const PROJECT = /^(\/images\/projects\/[\w-]+)(\.webp)(\?.*)?$/;
const COVER = /^(\/images\/music\/[\w-]+)\.(?:jpe?g|png|webp)(\?.*)?$/;

/** A project's screenshot a little over half size, 576×432, or undefined when there's no small copy of it */
export const smallProjectImage = (image: string) => (PROJECT.test(image) ? image.replace(PROJECT, '$1-576$2$3') : undefined);

/** A song's cover for a small spot, 160px on its shorter side */
export const smallCover = (image: string) => image.replace(COVER, '$1-160.webp$2');
