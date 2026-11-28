# Gary's Wine Field Guide

A mobile-first, bilingual (English / 繁體中文) field guide to Old World red wines: a personality compass, sensory radar with a difference strip, aroma fingerprints, colour vs structure, and nine-field region profiles. Static files only; works offline after the first visit.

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

- Region scores, colours, stories, aromas: `data/reds.js`
- Region profiles: `data/profiles/<region>.js`
- Interface text: `data/ui-strings.js`

Every text is `{ en, zh }`. Run `npm run test:unit` after editing; the data checks catch missing translations or out-of-range scores.

## Publish an update

1. If you added a file, add it to `ASSETS` in `sw.js` (a unit test fails if you forget).
2. Run `npm run bump-sw`. It bumps `VERSION` in `sw.js` (for example `wfg-v1` → `wfg-v2`) and records a fingerprint of the site files. **Required:** phones only download a new version when this changes, and they download the whole set at once, so nobody ends up with a mix of old and new files. `npm test` fails if you change site files without running it.
3. `npm test`, then commit and `git push`. GitHub Pages redeploys in about a minute.

## Layout

| Path | What |
|---|---|
| `index.html`, `js/app.js` | App shell and router |
| `js/i18n.js`, `js/focus.js` | Language and shared region focus |
| `js/charts/` | One module per chart |
| `js/ui/` | Chips, focus bar, detail card, profiles |
| `js/views/` | Guide pages |
| `data/` | All content |
| `data/profiles/` | Region profile data |
| `sw.js`, `manifest.webmanifest` | Offline support, home-screen app |
| `scripts/` | Build utilities (bump-sw.mjs, sw-hash.mjs) |
| `docs/plans/` | Design spec and implementation plan |
