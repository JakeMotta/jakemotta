# Projects

Every project on the board has an entry in `src/content.json` (its name, year and description, in order; [content.md](../content.md)) and its details in `projectDetails` (`src/common/constants.ts`), a card image, a preview that the viewer at `/project/<id>` frames, and a page here. The first entry, the newest, is the board's featured tile; the rest are the small screenshots in its Projects tile ([board.md](../board.md)). The page is the place for anything that's only true of that project: where it came from, how its preview runs, what was left out and why.

| Card id | Preview | Notes |
| --- | --- | --- |
| `bad-angle` | live at `https://badangle.jakemotta.com/` | [bad-angle.md](bad-angle.md) |
| `tapslaydie` | live at `https://tapslaydie.com/` | [tapslaydie.md](tapslaydie.md) |
| `asteroids` | `/projects/asteroids/index.html` (Godot's web export) | [asteroids.md](asteroids.md) |
| `ambii` | `/projects/ambii/story/index.html` (a hand-written story page in front of the 2018 landing page) | [ambii.md](ambii.md) |
| `black-chamber-2017` | `/projects/black-chamber-2017/index.static.html` (the 2017 Muse redesign) | [black-chamber-2017.md](black-chamber-2017.md) |
| `black-chamber` | `/projects/black-chamber/index.html` | [black-chamber.md](black-chamber.md) |
| `pistol-art` | `/projects/pistol-art/index.html` | [pistol-art.md](pistol-art.md) |
| `ninjadonut` | `/projects/ninja-donut/index.html` | [ninjadonut.md](ninjadonut.md) |
| `ambii-business` | `/projects/ambii-business/index.html` (a hand-written hub in front of three built apps) | [ambii-business.md](ambii-business.md) |
| `floor-is-lava` | `/projects/cs134/floor-is-lava.html` (a JavaScript port of the jar) | [floor-is-lava.md](floor-is-lava.md) |
| `scott-pilgrim` | `/projects/cs134/scott-pilgrim.html` (a recorded clip) | [scott-pilgrim.md](scott-pilgrim.md) |
| `fooder` | `/projects/fooder/index.html` (a case study) | [fooder.md](fooder.md) |
| `psycho` | `/projects/psycho/play.html` (the 2017 page, with a new leaderboard) | [psycho.md](psycho.md) |
| `cs160` | `/projects/cs160/index.html` | [cs160.md](cs160.md) |
| `personal-site` | `/projects/personal-site/index%20(2).static.html` | [personal-site.md](personal-site.md) |
| `dan-james` | `/projects/dan-james/index.static.html` | [dan-james.md](dan-james.md) |
| `team-safe` | `/projects/motorsport/team-safe/About.html` | [team-safe.md](team-safe.md) |
| `coloris` | `/projects/coloris/index.html` (Java compiled to JavaScript) | [coloris.md](coloris.md) |
| `ninjadonut-game` | `/projects/ninjadonut-game/index.html` (Greenfoot, compiled to JavaScript) | [ninjadonut-game.md](ninjadonut-game.md) |
| `rebound` | `/projects/rebound/index.html` (Greenfoot, compiled to JavaScript) | [rebound.md](rebound.md) |
| `isguy` | `/projects/isguy/index.html` (Greenfoot, compiled to JavaScript) | [isguy.md](isguy.md) |
| `flash` | `/projects/flash/index.html` (a hand-written gallery) | [flash.md](flash.md) |
| `sketchbook` | `/projects/sketchbook/index.html` (a hand-written gallery) | [sketchbook.md](sketchbook.md) |
| `highschool-portfolio` | `/projects/highschool/oldSite/index.html` | [highschool-portfolio.md](highschool-portfolio.md) |
| `randomchance` | `/projects/randomchance/index.html` (Greenfoot, compiled to JavaScript) | [randomchance.md](randomchance.md) |
| `greenfoot-pokemon` | `/projects/greenfoot-pokemon/index.html` (Java compiled to JavaScript) | [greenfoot-pokemon.md](greenfoot-pokemon.md) |
| `escaping-confinement` | `/projects/escaping-confinement/index.html` (a video page) | [escaping-confinement.md](escaping-confinement.md) |
| `jakes-index` | `/projects/highschool/flashIndex/FlashIndex.static.html` | [jakes-index.md](jakes-index.md) |
| `maya-models` | `/projects/maya-models/index.html` (a hand-written gallery, with turntable videos) | [maya-models.md](maya-models.md) |
| `pivot` | `/projects/pivot/index.html` (a hand-written gallery) | [pivot.md](pivot.md) |

**Taken off the list.** These have pages here but no card, and their files stay in `public/projects/` as archive. They were deployed, so their pages are still live at their addresses until removed in cPanel, though nothing links to them; their old `/project/<id>` addresses say the project doesn't exist. Their card images stay too (CLAUDE.md, Old card images).
- [Worxxx PM](worxxx.md) and [Noah Garza Racing](noah-garza.md), on 2026-10-28, as Jake asked. Their pages are still converted by `yarn projects:convert`.
- [Survivor](survivor.md), on 2026-10-28, as Jake asked. Psycho, the same class's game, took its place.

**Flash is in Art**, ahead of Sketchbook, as Jake asked on 2026-10-28; it had been in Animation with Pivot and Escaping Confinement. Within a section the projects keep their order in `src/content.json`, which is newest first, so Flash's entry sits just before Sketchbook's. Since 2026-10-29 that order is the whole rule (the sections used to sort by year), so a project can be placed by hand: Black Chamber Redesign (2017) comes right after Dan James (2016), as Jake asked.

## Hub pages

A preview that's a hub for a project's parts lists them as `pages` in its `homeProjectList` entry: `{ slug, title, preview }`. Each part gets its own address, `/project/<id>/<slug>`, framing its `preview`. Jake asked for this on 2026-10-28, so that Escape on an app closes back to the hub rather than to the board.

- **The two hubs with pages:**
  - **Ambii Business:** `/project/ambii-business/dashboard`, `/player` and `/phone`.
  - **Ambii:** `/project/ambii/wireframes`, `/prototype`, `/landing-2018`, `/template-site` and `/site-2019`.
- **Opening a page from the hub:** a click on a link to a page's file (matched by path) opens that page's address, carrying the link's own query and hash. For example, `dashboard/index.html#/locations` opens `/project/ambii-business/dashboard` on Locations. A link the hub's `pages` don't name (Ambii's "landing page as it stood then") still opens inside the frame.
- **Closing a page:** Escape, the close button, and the page title's "← Ambii Business" crumb all go back to the hub. The hub, as before, closes to the board or the all-projects overlay. Back and Forward step between projects.
- **"Loading…" and the links:** the viewer counts a framed page as shown, and takes over its links, as soon as its document is parsed, not at the frame's load event. Since 2026-10-28, because that event waits for every image: the label sat over Ambii Business's hub for 9 seconds on the live site, and a click on an app before then opened it inside the frame. The viewer checks the frame every 100 ms. A cross-origin frame (TapSlayDie) still counts at its load event.
- **Each page address is a full entry point:** it can be opened directly, gets its own tab title (`Dashboard · Ambii Business (2022)`), and is in the sitemap.
- **A new page:** add it to `pages` and the hub's links pick it up. Check that its `preview` path is the one the hub links to.

## How previews run

A preview has to run in the browser with no server code: the host is static, and every `.php` under `public/projects/` is pruned from the build (`scripts/prune-build.mjs`).

- **Static copies** live in `public/projects/<folder>/` and are served as plain files. `public/.htaccess` keeps `/projects/` away from the React app's routing. In dev, CRA answers a bare folder path with the app, so `preview` always names the page file (`…/index.html`).
- **PHP sites** that only used PHP for `include`s, `echo`s and CouchCMS are rendered to `X.html` beside each `X.php` by `scripts/convert-php-sites.mjs` (`yarn projects:convert`). Each site is an entry in its `SITES` list. The converter stops on any PHP it doesn't understand; teach it the construct rather than hand-editing its output.
- **Plain HTML pages that need fixing** get the same treatment without any PHP. The site gets a `SITES` entry listing those `pages`, and each is written as `X.static.html` with:
  - links between the listed pages pointed at each other's copies;
  - libraries loaded over `http://` switched to https;
  - Ruffle added wherever there's Flash;
  - the site's literal `replace` fixes. A fix with a third entry applies only under that folder of the site, for a site folder that holds more than one project (`highschool/`).

  Personal Site, Dan James, JAKE's Index and the High School Portfolio work this way; the card's `preview` names the `.static.html` page.
- **One project, one card:** a folder that holds several sites or games (`motorsport/`, `highschool/`, `cs134/`) gives each its own card, framing that project's own page. Don't put a hub page in front of them; Jake asked on 2026-10-27 for every project to be its own card. Hubs that front one project's parts, like Ambii Business's three apps, are fine. Each part gets its own address one step in (Hub pages, below). Collections of small works in one category (Flash, Pivot, Sketchbook) stay one card each, as Jake decided the same day.
- **Galleries and videos:** work that was never a website (animations, drawings, 3D models, a film, loose Flash movies) gets a hand-written page in its own folder: Pivot, Sketchbook, Escaping Confinement, Flash, Maya Models (Computer Desk, its own card for a day, went into Maya Models on 2026-10-29).
  - **Files:** keep the original files where browsers can show them (GIFs), and convert where they can't (TIFF to JPEG, MPEG to H.264 MP4). Each project's page says which originals were used and what was left out.
  - **Sound:** a page that plays sound pauses the site's music when it starts (see [escaping-confinement.md](escaping-confinement.md)). Under the dev server Claude starts, every preview plays silently ([music.md](../music.md#silent-while-claude-previews)).
- **Apps with a real back end** (CS160) get hand-written static pages that fake the back end in JS.
- **Apps whose source survives** (Ambii Business) are built from that source, with the old API answered by a mock that runs in the browser. The mock and the build tooling live in `demos/`, outside `public/`, and only the build output is published. The apps' own source isn't committed at all, because its upstream repositories are private ([ambii-business.md](ambii-business.md#where-the-source-lives)).
- **Flash** plays through Ruffle, self-hosted in `public/vendor/ruffle/`.
- **CheerpJ** ran the Java desktop games until 2026-10-27, as the original jars in a Java VM in the page, loading only when the visitor pressed Play. No card frames it now; the earlier pages stay, unlinked, as `cheerpj.html` beside Coloris, isGuy and Pokémon. CheerpJ's free Community License covers a personal site only while it loads from `cjrtnc.leaningtech.com` and the page credits it; self-hosting it would need a paid license. How those pages work is in [isguy.md](isguy.md#preview-through-cheerpj).
- **Greenfoot games compiled to JavaScript** (Coloris, isGuy, Pokémon, Rebound and NinjaDonut: The Game, since 2026-10-27): `yarn projects:greenfoot` compiles the game's own classes, taken unchanged from its jar, with TeaVM against our own Greenfoot runtime in `demos/greenfoot/`, into `public/projects/<id>/web/`. It loads in seconds, runs at full speed and scales to fit. This is the route greenfoot.org uses for published scenarios, rebuilt here. How it works and what's left: [greenfoot-web.md](greenfoot-web.md).
- **A hand port** of Rebound (`port.html`) is kept only for comparison: its Java translated class by class onto `greenfoot.js`. Jake compared it with the compiled version and CheerpJ on 2026-10-27 and picked the compiled one ([rebound.md](rebound.md)).
- **Godot games** (Asteroids) are Godot's own web export, with threads off so the static host needs no special headers ([asteroids.md](asteroids.md)).
- **Java + OpenGL games** can't run in CheerpJ: JOGL needs native libraries. The Floor is Lava is translated into JavaScript from its compiled classes, line for line, and draws its own sprites on a canvas ([floor-is-lava.md](floor-is-lava.md)). Scott Pilgrim still has a recorded clip.
- **Games that can't run in a browser at all** get a case study of their design and art (Fooder; Survivor's, off the list since 2026-10-28, is the other).

## Downloads

Every game with a desktop build has a Download button in the viewer, from the entry's `download` in `homeProjectList` (`url`, `label`, and a `note` saying the size and what it needs). Jake asked for them on 2026-10-27, the same day he had the viewer's "This is the original, saved just the way it was" line taken out; the button sits where it was. The files live in the project's folder, usually in `download/`:

| Game | Download | Notes |
| --- | --- | --- |
| Bad Angle | none here: the buttons are on its own page, in the frame | [bad-angle.md](bad-angle.md) |
| Asteroids | `asteroids/download/asteroids-windows.zip`, a Godot Windows export | [asteroids.md](asteroids.md) |
| The Floor is Lava | `cs134/download/the-floor-is-lava.zip`, the original 2017 zip unchanged | [floor-is-lava.md](floor-is-lava.md) |
| Scott Pilgrim | `cs134/download/scott-pilgrim.zip`, the compiled game packed as a runnable jar | [scott-pilgrim.md](scott-pilgrim.md) |
| Coloris | `coloris/download/coloris.zip`, the jar plus a launcher that sets the speed | [coloris.md](coloris.md) |
| isGuy | `isguy/isGuyFinal.jar`, the preview's own jar | [isguy.md](isguy.md) |
| Pokémon | `greenfoot-pokemon/download/pokemon-green-foot-edition.zip`, the jars plus a launcher | [greenfoot-pokemon.md](greenfoot-pokemon.md) |

Five games have none. TapSlayDie isn't out on the App Store or Google Play yet (its site says "Coming soon"); link the store pages once it is. Psycho is a web page and runs here. Rebound, NinjaDonut: The Game and RandomChance were never exported from Greenfoot. The jars assembled for their builds (`rebound/java/rebound.jar`, `ninjadonut-game/ninjadonut.jar`, `randomchance/randomchance.jar`) haven't been tried on a desktop ([rebound.md](rebound.md), [ninjadonut-game.md](ninjadonut-game.md), [randomchance.md](randomchance.md)). The deploy compares files by size only, so a rebuilt download needs a new name, or an explicit `put` in the workflow, to reach the server.
- **Live sites** on their own domain (TapSlayDie) are framed at their address. Their document is cross-origin, so the viewer's link handling can't reach inside them.

**JotForm embeds are copies that submit nowhere.** Dan James's contact page, Pistol Art's register page, the 2012 high school page and its NinjaDonut copy embedded JotForm forms. JotForm had deleted the high school page's three, which showed its "missing form" page instead, and the two still live would have sent real submissions. On 2026-10-29 Jake asked for each to be replaced with a form that looks as it did and does nothing. `yarn projects:convert` swaps every JotForm script for its copy in `scripts/jotform/<form id>.html` (the `JOTFORMS` list in `scripts/convert-php-sites.mjs`), and stops on a form it has no copy for.
- **Pistol Art and Dan James:** copied from the live forms on 2026-10-29: the same fields, labels, sizes and colours. Dan James's reCAPTCHA is left out, and its form starts below the site's fixed menu, level with the other pages' headings.
- **The 2012 high school page:** the language poll at the top is gone, as Jake asked; the comment box is one large text box with a Submit button; the site rating is five stars that light up on hover and click.
- **Nothing is sent:** every Submit button is a plain button, and the forms have no action.

Jake's old contact details on the 2012 pages stay, as he decided on 2026-10-26. Only the sites' own mail handlers are rerouted, because they'd need the PHP that isn't published.

Treat the originals under `public/projects/` as an archive: don't reformat or modify them. Only generated output (`X.html`, `X.static.*`) and the hand-written pages are edited.

## Card images

Card images are screenshots of each running preview, taken by `yarn projects:screenshot` (`scripts/screenshot-projects.mjs`) with `yarn dev` running. It drives headless Chrome, Edge or Brave and writes `public/images/projects/<id>.webp` at 960×720, the cards' 4:3.

**A game's card is just the game**, as Jake asked on 2026-10-27: never its page, and never a Play button.
- **How:** the shot's `clip` names the game's canvas, video or image. The script squares off the rounded corners around it, leaves out its border, and takes the largest 4:3 area inside, placed by `focus`.
- **Where the game can't be shown running in time:** the card uses what stands in for it. Pokémon's is its poster, captured from CheerpJ, without the button.
- **The one exception** is TapSlayDie, whose site has no gameplay to clip ([tapslaydie.md](tapslaydie.md)).
- **Shots:** each project's shot is an entry in the script's `SHOTS` list. It says how long to let the page settle and, for a narrow fixed-width site, a narrower viewport so the site fills the frame. A shot can name a page inside the preview rather than its front page (Ambii's card shoots its 2018 landing page, not the story page), `scroll` down to the part worth showing (Pivot's grid), or `run` a line of script first, to open a panel (Noah Garza's About) or keep something off the card (the high school portfolio's phone number).
- **Audio and autoplay:** the browser runs muted, with autoplay allowed, so Ruffle starts the Flash instead of waiting behind its play button.

```bash
yarn projects:screenshot              # every project
yarn projects:screenshot cs160 ambii  # just these
yarn images:small                     # then the small copies the thumbnails use
```

**After a deploy, Cloudflare can keep the old image for a week** (see Deployment in `CLAUDE.md`). So a card image retaken after it was deployed gets its `image` in `constants.ts` bumped to `?v=<n>` (`/images/projects/coloris.webp?v=2`), and the cards ask for the new copy. On 2026-10-28 five cards were still showing their old shots that way, Coloris, isGuy and Pokémon with their Play buttons, though the server had the new ones.

Look at each image after taking it. A shot can catch a page mid-load, and a fixed-width site can leave wide empty margins or get cut off; adjust its `settle` or `width` and take it again.

The older images in `public/images/projects/` (`ambii.png`, `pistolArt.png` and the rest) are no longer used by the cards. They're kept, and CS160's own pages use copies of `faceme_output.png`.

## Adding a project

A Greenfoot game has its own steps, which cover all of these: [greenfoot-web.md](greenfoot-web.md#converting-a-game).

1. Get it running as a preview: a static copy in `public/projects/<folder>/` (a new `SITES` entry if it's PHP, or if some of its plain pages need fixes), or the address of a live site that allows framing (check its response headers for `X-Frame-Options` and `frame-ancestors`). On Windows, copying a batch of files into `public/` while `yarn dev` runs can crash the dev server (chokidar's `EBUSY: resource busy or locked`). Copy first and start the server after, or just restart it.
2. Add the project to `src/content.json`'s `projects`, one per project (see One project, one card above), newest first (so a new project becomes the featured tile): `id`, `title`, `date` and a one-sentence `description` in Jake's voice that says what it is rather than how the preview runs. Then add its details under the same id to `projectDetails` in `src/common/constants.ts`: `category` (which section of the all-projects overlay it goes in: `website`, `app`, `game`, `art` or `animation`; a new one goes in `projectCategories`), `tags` (what kind of thing it is, shown as pills in the viewer: "Website", "Java Game", "School"…), `download` for a game with a desktop build (see Downloads above), `preview`, and `image: '/images/projects/<id>.webp'`.
3. Add a `SHOTS` entry to `scripts/screenshot-projects.mjs`, run `yarn projects:screenshot <id>` and look at the result.
4. Write `docs/projects/<id>.md` and add it to the table above.
5. Open `/project/<id>` in the dev server, click around inside the frame, and check the console. A hub for a project's parts lists them as `pages` (Hub pages above).
6. Check that nothing with credentials comes along: grep the copy for passwords, keys and connection strings, and leave those files out.
