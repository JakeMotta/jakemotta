# Bad Angle

A platformer about a wobbly alien and the worst camera angles possible, started in 2026. Built in Godot.

- **Source:** its own private repository. Its own docs govern it, and nothing of it is copied here except the card image.
- **Live:** `https://badangle.jakemotta.com/`, its own small site, published from its own repository.

## Preview

The card's `preview` is the live site's address, so the viewer frames the real thing. On 2026-12-26 that site sent no `X-Frame-Options` or `frame-ancestors`, so framing works. If it ever does, the frame goes blank. The framed document is cross-origin, so its links behave as that site wrote them.

## Download

The framed page itself has the buttons for Windows, Mac and Android and the version number, so there's no `download` in `constants.ts` and no button in the side panel. Jake asked for this on 2026-12-27: the button that was there led to a second page. The buttons always give the newest files, and the version number is on the game's own site too, so a new version needs no change here. The files are over GitHub's 100 MB limit for one file, so they can't live in this repo. The buttons use `target="_top"`, because the files come through GitHub, which refuses to be framed.

## Card image

`public/images/projects/bad-angle.webp`, a picture of Noodle, the game's poster child (Jake, 2026-12-27), in the ice level, taken from the game and cropped by hand. It isn't in `scripts/screenshot-projects.mjs`, because the site it would shoot isn't the game. Raise the `?v=` in `constants.ts` when the picture changes, and make the small copy again.
