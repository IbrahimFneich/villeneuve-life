# Villeneuve Life

An unofficial scrolling tribute to the work and life of the film director Denis Villeneuve.
One page, twelve films, and for each film one long scroll scene drawn in code.

Live: https://ibrahimfneich.github.io/villeneuve-life/

It is a sister of [Nolan Life](https://ibrahimfneich.github.io/nolan-life/), and both owe their shape to
[kubrick.life](https://kubrick.life/).

## Run it

There is no build step. Serve the folder and open it:

```
python3 -m http.server 8110 --bind 127.0.0.1
```

Then open http://127.0.0.1:8110/.

## What is where

| File | What it holds |
|:--|:--|
| `index.html` | All the text: cover, life, the twelve chapters, filmography, credits |
| `styles.css` | Layout, the type, one palette per film, the twelve film titles |
| `app.js` | The scroll engine, the numbers worked out from the page, the menu, the timecode, the release notes |
| `cursor.js` | The mouse cursor: a dot that inverts what is under it and swells on links |
| `scenes/core.js` | The scene registry, the drawing kit, and the sound engine |
| `scenes/cover.js` | The cover |
| `scenes/<name>.js` | One file per film: its scroll scene and its sound |
| `assets/` | Thirty-one photographs from Wikimedia Commons, credited at the foot of the page, and the maze drawn inside one film title |
| `tools/` | Two checks that run the page in a hidden browser |

The filmography table, the totals in the prologue and "the company he keeps" are not typed in: `app.js` works
them out from each chapter's `data-` attributes and credits. Change a chapter and they follow.

## How a scene works

A scene is pinned to the screen while the visitor scrolls through it. The scroll position, from 0 to 1, is the
only thing that drives the story, so a scene looks the same whether you scroll down, scroll back up, or jump in
from the menu. Time only moves what moves by itself: wind, rain, wings, fire.

```js
SCENES.name = {
  len: 900,   // scroll length, in vh
  rest: .6,   // the frame drawn as a still for visitors who asked for reduced motion
  init(el, st) { st.k = kit(el, { label, kicker, beats }); },
  frame(p, t, el, st) { const { w, h } = st.k.size(); /* draw */ st.k.beat(p); },
};
Sound.beds.name = function () { return this.bed(1, (k) => { /* a quiet loop */ }); };
```

The top comment of `scenes/core.js` has the full contract. Every scene file starts with a note on what it shows,
shot by shot.

## How a film title works

Every film opens on its own title card, built in `index.html` and `styles.css` only. `app.js` hands each opener
its scroll progress as the CSS variable `--p`, from 0 to 1. A layer marked `.sc` follows it by running its
keyframes paused, with a negative delay taken from `--p`: a keyframe at 30% is what shows 30% of the way through
the opener. Layers marked `.amb` move by themselves (wind, snow, rain) and stop when motion is off. Inside a
card 1em is 1% of the widest 16:9 box that fits the screen, so a card keeps its shape on a phone held upright.

## Checks

Both need Node 18 or newer and Playwright, and neither opens a window.

```
NODE_PATH=$(npm root -g) node tools/check.cjs            # the whole page: errors, missing files, sideways scroll, titles that do not fit, reduced motion
NODE_PATH=$(npm root -g) node tools/check.cjs --sound    # also starts every sound and compares their levels
NODE_PATH=$(npm root -g) node tools/shot.cjs shell       # a contact sheet of one scene, and what a frame costs
```

## Releases

The page shows its version at the foot, with a "what is new" sheet. Every change that ships raises `VER` in
`app.js` and adds a note at the top of `NOTES`; `tools/check.cjs` fails when the two disagree.

## Credits and limits

- Not affiliated with Denis Villeneuve or with any studio or distributor of his films.
- No film stills, posters or music are used. The scenes are original drawings made by the browser, and the sound
  is synthesised there. The scene for *Dune: Part Three* follows Frank Herbert's novel *Dune Messiah*.
- Photographs: Wikimedia Commons, each credited at the foot of the page with its author, its source and its
  licence (Creative Commons, or public domain). The copies in `assets/` are resized and carry the same licences as
  their originals.
- The three typefaces (Archivo, Newsreader, IBM Plex Mono; SIL Open Font License) load from Google Fonts. The page
  stores nothing on the visitor's device and has no analytics.
- There is no licence file: the code and text are not offered for reuse.
- Facts and figures come from the sources listed at the foot of the page, read in December 2026.
