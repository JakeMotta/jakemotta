# Performance

The site is loud on purpose: a hue that never stops moving, a vignette that pulses with the bass. All of it shares one browser thread with everything else on the page, including a project framed in the viewer: a same-origin frame runs on its parent's main thread, so whatever the board spends, a Java game in the viewer loses. This page is what keeps that cheap enough for slow devices, and the rules for anything new that runs every frame.

Jake asked for a performance pass on 2026-10-27, with two conditions: nothing taken away, and the hue never paused for the games.

## What it costs

Measured on 2026-10-27 on production builds of the same commit, before and after, in headless Chrome at 1440×900 on Jake's desktop, with the music playing, muted. Each figure is the share of the main thread busy over six seconds (`TaskDuration` from `Performance.getMetrics`, through the DevTools protocol), as the range over three runs.

| | Before | After |
| --- | --- | --- |
| Script for the first screen (gzipped) | 226 kB | 129 kB |
| Board, waiting for sound or silence | 24–28% | 14–15% |
| Board, music playing | 31–37% | 21–24% |
| Overlay open (the library) | 19–21%, with the hue paused | 20–22%, with the hue running |

Script time on the board fell from about 11% of the thread to 3%. With an overlay open the page now costs what it did with the hue paused, while the hue keeps going.

### The second pass (2026-11-05)

By November the board had grown (Recent listens' 100 rows, the Dev log tile's chart, more projects), and an audit found that each step of the hue cost about twice what it had. Freezing the hue took the board from 43% of the thread to 8%, so nearly all of it was the hue's restyle. Two production builds of the same commit, before and after, measured the same way in turns (two runs each; this machine measured the "before" lower than the morning's audit, which is why it's compared in turns):

| | Before | After |
| --- | --- | --- |
| Style work for the hue, board waiting | 11–12% | 5.5–6% |
| Board, waiting for sound or silence | 19.5–20% | 15–16% |
| Board, music playing | 24–26% | 19–23% |
| Board, music paused | 18–19% | 14% |
| All-projects overlay | 21–23% | 20–21% |

What changed is in [Keep the board small](#keep-the-board-small) below, plus: no blur behind an overlay, YouTube's player loaded only for visitors who chose sound, and no background transition on the library's current row.

### The third pass (2026-12-22)

Asked for with one condition: no animation interrupted or changed. Measured on Jake's Mac on production builds before and after, run in turns, at 1440×900 on a 2× screen, with the listening data made up so both saw the same. This machine is faster than the desktop above, so compare the columns, not the tables.

| | Before | After |
| --- | --- | --- |
| All-projects overlay, music playing (three runs each) | 8.0–11.2% | 4.1–5.3% |
| A game open in the viewer, music playing (three runs each) | 10.2–11.6% | 4.2–5.2% |
| Frames asked for a second, board waiting | 60 | 12 |
| Frames asked for a second, half a minute after pausing | 241 | 24 |
| First visit on a desktop, all downloads | 1.53 MB | 0.79 MB |
| Largest picture on screen, slow phone (1.6 Mbps, processor slowed 4×) | 1.75–1.90s | 1.62–1.67s |

The board with music playing costs what it did: its frames all go to the visualizer. What changed: [covered tiles rest](#what-rests-behind-an-overlay), [loops sleep when there's nothing to draw](#loops-that-run-every-frame), small copies of the pictures and longer caching ([Loading](#loading)).

That the animations are the same was checked, not assumed: every `transition`, `animation` and `will-change` the browser computed on eight screens, every motion rule in the stylesheets, and the hue's speed and steps matched the old build, and screenshots with the covered tiles skipped and drawn matched at five window sizes, to within a rounding step in three pixels.

What the second pass found and left for Jake to decide (on 2026-12-22 he chose to leave `super_bitch.wav` as it is, so don't convert it unless he asks): the songs are the heaviest download by far (`public/music/` is 142 MB; `stepping_clouds.mp3` is 22 MB at 320 kbps and `super_bitch.wav` 20 MB for about a minute, uncompressed). (It also found the board loading full 960×720 card images, fixed in the third pass.)

To measure again: build, serve `build/` with any static server that falls back to `index.html`, and drive Chrome through the DevTools protocol: `Performance.enable`, then compare `Performance.getMetrics` (`TaskDuration`, `ScriptDuration`, `RecalcStyleDuration`) before and after a few seconds on the board, after "Play with sound", and with an overlay open. Compare two builds at full speed, run in turns: with `Emulation.setCPUThrottlingRate` at 4 both versions keep the thread nearly full, which hides the difference (about 97% before against 87–94% after).

## The hue cycle

The hue moves about twelve times a second (a whole degree at a time, 360° in 30s), and every move restyles the whole page, because every color on it is one of the four CSS variables.

- **Never React state.** `App.tsx`'s loop calls `applyHue` (`contexts/ThemeContext.tsx`), which writes the four variables onto `<html>` directly. The hue used to be state in `ThemeContext`, which re-rendered the whole app twelve times a second; that was most of the board's script time, and about two thirds of what slowed the games ([projects/isguy.md](projects/isguy.md)). Read the hue through the variables, never through a context value or a prop.
- **It sleeps between steps.** The loop in `App.tsx` sets a timer for just before the next degree is due and then takes the first frame after it, so the colors change on the frames they always did. Asking for every frame, as it did until 2026-12-22, had the browser prepare 60 a second for a hue that moves on 12, restyling the waiting board's spinning record and sticker each time.
- **Typed variables.** `global.scss` registers the four (and the two accents) with `@property` as `<color>`. The same restyle costs roughly 40% less than with plain variables.
- **No color transitions on anything painted in the hue.** A `transition` on `background-color` (or `color`, `border-color`, `all`) of an element whose color is a hue variable restarts with every move of the hue, so the element animates without end and the page restyles every frame. The ground (`templates/color-shifting-background`) and the transport's play button both did. Hover transitions between fixed colors (transparent to `rgba(…)`) are fine.
- **It keeps running behind an overlay, in 2° steps.** Same speed, half as many restyles, since the board behind restyles with the rest of the page and that's what the hue costs a framed game. A 2° step on the overlay's dark panel is too small to see; on the board itself it stays at 1°.

## Keep the board small

Each step of the hue restyles every element on the page, because the four color variables are inherited by all of them. So what a step costs grows with the number of elements, whether or not they're in sight or use the hue. On the board:

- **Rows scrolled out of sight skip it.** Recent listens shows 100 plays and the Projects tile every project, in boxes that scroll, and most rows are out of sight. Each row's link (and each project's) has `content-visibility: auto` with a `contain-intrinsic-size` near its height, so the browser skips restyling what's inside it until it scrolls into view. A project link also has `overflow-clip-margin`, so the screenshot's shadow, which reaches past the link, isn't cut off. Hiding Recent listens alone took the hue's style work from 24% of the thread to 10% before this.
- **The small code-frequency chart is one element.** The Dev log tile's chart (`CodeFrequency` with `compact`) is a single element in the text colour, cut to the bars by an SVG mask that's drawn again only when its size changes, instead of about 150 elements. The dev log's own chart keeps its elements, since each week can be hovered.
- **Tailwind is loaded once, and its variables go only where they're used.** `index.scss` loads Tailwind; `global.scss` loaded it a second time, in layers, a copy that never won over the first. And Tailwind normally puts about thirty variables of its own (`--tw-translate-x` and so on) on every element and its `::before` and `::after`, which the restyle then recomputes on each step. `optimizeUniversalDefaults` in `tailwind.config.js` puts them only on the classes that use them (`.transform`, `.shadow`, `.filter`). Removing them took about a third off the hue's style work.

Anything new on the board that's a long list should do the same as the rows, and anything drawn from many small elements is better as one (an SVG, a mask, a canvas).

## The vignette

`atoms/music-player` draws the vignette with two layers inside `.audio-visualizer`, each with its inset shadow painted once at full strength. Each frame it stretches them past the screen's edges (`transform: scale`) and fades them (`opacity`), which the compositor does without repainting anything. It used to write a new `box-shadow` every frame, which repainted the whole screen 60 times a second. It only writes when a level moves by a hundredth, so it's idle between songs and through the YouTube ones.

Never animate `box-shadow`, `filter` or a background on something the size of the screen; animate `transform` and `opacity` of a layer that's painted once.

## Loops that run every frame

The eq bars, the seek slider and the floating player's ring each read the music in their own `requestAnimationFrame` loop and write straight to the DOM through a ref (never React state). Each write restyles the page, so they:

- write only when the value they show has changed (rounded to what can be seen);
- skip their work when they're inside an `inert` ancestor, which is how the board marks itself behind an overlay.

The eq bars are also each on a compositor layer of their own (`will-change: transform`), so their bounce doesn't repaint the page around them.

They also stop asking for frames when there's nothing to draw, since one loop left running keeps the browser preparing every frame:

- The analyser's loop rests once the music has stopped and its ranges have sunk to nothing, about half a minute, so a track that's resumed sooner picks up exactly as before. `analyser` and `onWake` in `music-player/levels.ts` tell the eq bars, which rest with it.
- The seek slider and the ring use `followPlayhead` (`common/playhead.ts`): every frame while the song plays, four looks a second while it's paused, and at once on a seek or a change of song.

Anything new that animates with the music follows the same four rules: a ref, a change check, the `inert` skip, and resting when the music does.

## What rests behind an overlay

While an overlay is up (`overlayOpen` in `store/common.ts`, which the board sets), the board's eq bars and seek slider stop drawing. The hue, the vignette and everything inside the overlay keep going ([board.md](board.md#overlays)).

**The tiles under the panel rest too** (since 2026-12-22). The panel is opaque and covers the board all but its margin, but the browser still restyled and repainted every tile under it on each step of the hue, which cost more than the overlay itself. Once the overlay has finished opening, `useCoveredTiles` (`pages/home/use-covered-tiles.ts`) marks each tile that's wholly under the panel `data-covered`, which skips what's inside it (`content-visibility: hidden`). The marks come off before the next paint when the overlay closes, changes or the window is resized, so the board is never seen without them. A tile that shows in the margin, as on a scrolled tablet, is left alone. If the panel ever becomes see-through, this has to go.

The board behind is dimmed and shrunk a little, but not blurred (since 2026-11-05). The overlay's panel covers all of it but a 28px margin, and a blurred board had to be blurred again on every step of the hue.

## Particles

There are none since 2026-11-06: Jake asked for the white "snow" behind the board to go. It was tsparticles (`atoms/ts-particle-background`, 80 circles redrawn at up to 60 frames a second on a full-screen canvas), and its four `@tsparticles/*` packages went with it.

## Loading

- **The overlays are chunks of their own.** `App.tsx` loads each overlay page with `React.lazy`, and the board's `<Outlet />` sits in a `<Suspense>` that shows nothing while one arrives. They're fetched as soon as the browser is idle after the board has loaded, so opening one doesn't wait on the network. Import the board from `pages/home` directly, never through the `pages` barrel, or every overlay comes back into the first chunk.
- **No antd JavaScript.** No antd component is in use, so its `ConfigProvider` went with the hue state; only its reset stylesheet is still loaded.
- **YouTube's player waits for sound.** It's a megabyte or more of YouTube's own script, so it's made only for a visitor who chose sound (or pressed play later), never for one browsing in silence ([music.md](music.md#songs-from-youtube)).
- **Thumbnails load small copies.** `ProjectImage` offers a 576×432 copy beside the 960×720 screenshot, and the browser takes whichever is sharp enough: no thumbnail on the board is drawn wider than 288px, so the small one is sharp on a 2× screen. Its `sizes` has to say how wide the image is really drawn. The all-projects overlay says 288px on a desktop though its cards reach about 315px, so on a 2× screen it shows the copies the board already has, at once, rather than fetching the full ones as it opens. Covers drawn at 60px or less (`CoverArt small`) use a 160px copy. `yarn images:small` makes both, and a test fails if one is missing (`common/small-images.test.ts`).
- **The featured project's screenshot loads first** (`eager`), since it's the largest picture on screen as the page opens. The rest stay lazy.
- **Bundles are kept for a year.** Their names carry a hash of their contents, so `public/.htaccess` lets browsers and Cloudflare keep them for good; the scripts had been kept four hours. The songs get a week, like the images, so a song replaced under the same name can stay stale that long.
- **Images decode off the main thread** (`decoding="async"`), and the project screenshots and listen covers load lazily, as they come into view.
