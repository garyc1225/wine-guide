# Gary's Wine Field Guide

A mobile-first, bilingual (English / 繁體中文) field guide to Old World red and white wines: personality compasses, sensory radars with a difference strip, aroma fingerprints, colour vs structure / sweetness, and nine-field profiles. Reds compares 9 regions and sub-regions; Whites compares 14 styles from 7 regions. Burgundy goes village by village from Chablis through the Côte d'Or to the Mâconnais: a lookup for any Grand Cru or Premier Cru, a hillside cross-section, a north–south village line, a red/white village radar and village profiles. Static files only; works offline after the first visit.

Scores are illustrative 1–5 heuristics for representative styles, not measurements.

## Preview locally

```sh
python3 -m http.server 4173
# open http://localhost:4173
```

(Opening `index.html` directly from disk does not work: ES modules need http.)

Offline caching is switched off on `localhost` so your edits show up immediately. To try offline mode locally, open `http://localhost:4173/?sw`.

## Test

```sh
npm install
npx playwright install chromium
npm test            # unit (node --test) + browser (Playwright)
```

Screenshots from the responsive check land in `test-results/screens/`.

On an iPhone, a home-screen app keeps its own storage, separate from Safari: open it once while online so it can cache itself for offline use.

## Edit content

- Reds: scores, colours, stories, aromas and chart words in `data/reds.js`; profiles in `data/profiles/<region>.js`
- Whites: the same in `data/whites.js`; profiles in `data/profiles/whites/<style>.js`
- Burgundy: villages, Grands Crus, Premiers Crus and radar sides in `data/burgundy.js`; profiles in `data/profiles/burgundy/<village>.js`
- Sensory explainer and derived traits: `data/sensory.js`, plus `traits`, `foodRules` and `exceptions` in `data/reds.js` and `data/whites.js`
- Interface text shared by every guide: `data/ui-strings.js`. A guide can override any key in its own `ui` map.
- Region colours: `css/tokens.css`. Whites colours apply only under `<html data-guide="whites">`. Any new palette must pass the colour-blind validator across all pairs before it ships.

Every text is `{ en, zh }`. Run `npm run test:unit` after editing; the data checks catch missing translations or out-of-range scores.

## Publish an update

1. If you added a file, add it to `ASSETS` in `sw.js` (a unit test fails if you forget).
2. Run `npm run bump-sw`. It bumps `VERSION` in `sw.js` (for example `wfg-v1` → `wfg-v2`) and records a fingerprint of the site files. **Required:** phones only download a new version when this changes, and they download the whole set at once, so nobody ends up with a mix of old and new files. `npm test` fails if you change site files without running it.
3. `npm test`, then commit and `git push`. GitHub Pages redeploys in about a minute.

## Layout

| Path | What |
|---|---|
| `index.html`, `js/app.js` | App shell and router |
| `js/i18n.js`, `js/focus.js` | Language, per-guide focus |
| `js/charts/` | One module per chart |
| `js/ui/` | Chips, focus bar, detail card, profiles |
| `js/views/` | `guide.js` renders Reds/Whites; `villages.js` renders Burgundy; `soon.js` placeholders |
| `data/` | All content |
| `data/profiles/` | Profile data (`whites/` for the Whites guide) |
| `tests/e2e/reds-visual.spec.mjs-snapshots/`, `whites-visual.spec.mjs-snapshots/` | Reds and Whites screenshot baselines (macOS) |
| `sw.js`, `manifest.webmanifest` | Offline support, home-screen app |
| `scripts/` | Build utilities (bump-sw.mjs, sw-hash.mjs) |
| `docs/plans/` | Design spec and implementation plan |
