# The Wine Field Guide — Round 1 design: Foundation + Old World Reds

Date: 2026-11-27
Status: approved in brainstorming; awaiting spec review
Source handoff: `~/Downloads/wine-cheatsheet-handoff.md` (its data and chart semantics are preserved except where this document says otherwise)

## 1. Goal and scope

A mobile-first static website Gary uses on his phone as a quick reference before ordering or while tasting wine, and can share with friends by link. It is built in four rounds; this spec covers **round 1 only**.

| Round | Scope | Status |
|---|---|---|
| **1** | **Site foundation + Old World Reds guide** | **This spec** |
| 2 | Whites: Burgundy, Loire, Bordeaux, Rhône, Germany, Austria | Later spec |
| 3 | Burgundy deep dive: red and white villages | Later spec |
| 4 | Tasting log (producer, region, scores, notes; stored on the phone) | Later spec |

Round 1 must be built so that rounds 2–4 reuse its design system, chart components and data format without restructuring.

**Out of scope for round 1:** Whites, Burgundy and Log content (their tabs show "Coming soon"); photographs; analytics or tracking; accounts or any server.

## 2. Audience and principles

- Gary is a data scientist: prefer feature spaces, overlaps, matrices and multidimensional comparisons over long prose.
- Bilingual: **English by default**, one-tap switch to **Traditional Chinese (Taiwan)**. Region names stay in English in both modes; in 中文 mode the Chinese name appears beneath in small type where one exists (e.g. 北隆河, 南隆河).
- Honesty about data: every score is an **illustrative ordinal heuristic**, not a measurement, quality rating or fitted model. Style ranges overlap; producer, vintage, winemaking and age matter. This caveat appears in the page footer and in each chart's info note.
- Impressions describe representative wine styles, not national stereotypes.

## 3. Architecture

### 3.1 Hosting and runtime
- **Static site, no build step**: plain HTML, CSS and JavaScript (ES modules), responsive inline SVG for charts. No frameworks, chart libraries, web fonts or third-party requests.
- **Hosting**: GitHub Pages, public repository `wine-guide` on Gary's personal GitHub account. Cost $0. Updates deploy by `git push`.
- **Offline**: a service worker caches all site files after the first visit (cache-first, versioned cache name; a new version is fetched in the background and used on next load). A web app manifest enables "Add to Home Screen" with its own icon and standalone display.
- **Routing**: URL hash, e.g. `#/reds`, `#/reds/radar`. Works on GitHub Pages without server configuration and makes sections linkable.
- **Local preview**: `python3 -m http.server` from the project root (ES modules and the service worker require http, not `file://`).

### 3.2 File layout
```
index.html                 app shell
manifest.webmanifest       home-screen app metadata
sw.js                      service worker (offline cache)
icons/                     app icons (192, 512, maskable)
css/tokens.css             colour, type, spacing tokens; light + dark
css/layout.css             shell, tabs, sections, cards, chips
css/charts.css             shared chart styling
js/app.js                  boot, hash router, tab bar, section tabs
js/i18n.js                 t() lookup, language state, persistence
js/focus.js                shared focus selection + change events
js/ui/                     small shared UI pieces (chips, detail card, profile card, focus bar)
js/charts/compass.js       personality compass (scatter)
js/charts/radar.js         radar chart
js/charts/diffstrip.js     dumbbell difference strip
js/charts/ringvenn.js      three-set ring-stain Venn
js/charts/dotmatrix.js     Bertin dot matrix
js/charts/swatches.js      swatch row + swatch scatter
js/views/reds.js           assembles the Reds guide
js/views/soon.js           "Coming soon" placeholder view
data/reds.js               all Reds content (bilingual)
data/ui-strings.js         interface strings (bilingual)
tests/                     data checks and browser tests (dev only, not cached by the service worker)
README.md                  preview, test and deploy instructions
```

### 3.3 Component contract
Each chart module exports one function:

```js
render(container, data, { lang, focus, onSelect }) → { update({ lang, focus }) }
```

- It draws once into `container`, then `update()` redraws for a new language or focus selection without rebuilding the page.
- `onSelect(regionId)` is called when the user taps a mark (opens the detail card).
- Charts contain no content strings; all text comes from `data/` or `data/ui-strings.js`.
- Rounds 2–3 reuse the same modules with different data (for example, white-wine axes on the radar).

### 3.4 Data model (`data/reds.js`)
Every user-visible text field is an object `{ en, zh }`. One exported object:

```js
export const reds = {
  id: "reds",
  title: { en, zh },
  radarAxes: [ { id, label:{en,zh} } × 8 ],          // order below
  quadrants: { tl, tr, bl, br: { en, zh } },
  stories: [ { id, label:{en,zh}, focus:[regionId, regionId], callout:{en,zh} } ],
  regions: [ Region × 6 ],
  aromas: [ { id, label:{en,zh}, values:[0–3 × 6] } × 12 ], // column order = region order below
  signatureAromas: { regionId: aromaId },
  venn: { sets:[3], areas:{ a, b, c, ab, ac, bc, abc: [{en,zh}] } },
  mnemonic: { en, zh },
  caveat: { en, zh }
};
```

`Region`:
```js
{
  id, name,                       // English name, both modes
  zhName,                         // optional, shown under the name in 中文 mode
  grape: {en,zh},
  persona: {en,zh}, impression: {en,zh}, aromas: {en,zh},
  radar: [8 ints 1–5], map: [x, y],          // map: 1–5 independent scales
  accent,                                     // region marker colour
  colour: { core, rim, label:{en,zh}, transparency:{en,zh}, depth },  // depth 1–5
  profile: {
    grapes, villages, climate, soil,          // {en,zh} each (villages may be a list)
    labelTerms: [ { term, meaning:{en,zh} } ],
    drinkingWindow: {en,zh},
    blind: { cues:[{en,zh}], confusedWith:[regionId|{en,zh}] },
    food: [{en,zh}],
    ordering: { tier: "$"–"$$$$", value:[{en,zh}], producers:[string] },
    serving: { temp:{en,zh}, decant:{en,zh}, glass:{en,zh} }
  }
}
```

Region order everywhere (columns, chips, lists): **Barolo, Barbaresco, Burgundy, Northern Rhône, Southern Rhône, Bordeaux**, except the colour swatch row, which is ordered pale → dark: Burgundy, Barbaresco, Barolo, Southern Rhône, Bordeaux, Northern Rhône.

Radar axis order (clockwise from top): tannin 單寧, acidity 酸度, body 酒體, fruit ripeness 果實成熟度, floral 花香, earth/savoury 泥土／鹹鮮, texture finesse 質地細膩度, spice 辛香料.

## 4. Visual design

### 4.1 Direction: "Ivory Broadsheet"
Restrained editorial style, like a newspaper wine column, on a bespoke Swiss grid with strict typographic hierarchy, high-contrast scannability and generous negative space. No clip-art, no default spreadsheet-style bars.

- **Light (default)**: ivory paper `#F6F1E7`, charcoal text `#1F1B18`, burgundy accent `#7A1F2B`, hairline rules `#CFC6B8`, secondary text `#4A433D` / `#8A8177`.
- **Dark (automatic, follows the phone's setting)**: dark paper `#17130F`, ivory text `#EDE6DA`, muted gold accent `#C9A46A`, region colours lightened for contrast.
- **Region marker colours** (identity only; distinct from the simulated wine colours). Revised after launch because the original all-wine-tone palette was hard to tell apart on the radar. Light: Barolo `#b06061`, Barbaresco `#a78805`, Burgundy `#2299a7`, Northern Rhône `#8366d2`, Southern Rhône `#416110`, Bordeaux `#295796`. Dark: Barolo `#bb6660`, Barbaresco `#7b5f06`, Burgundy `#06a5b5`, Northern Rhône `#87489d`, Southern Rhône `#80a108`, Bordeaux `#567ae0`. Validated as a categorical set across all 15 pairs in both modes (normal-vision ΔE ≥ 15, colour-blind ΔE ≥ 9, ≥ 3:1 against the paper). Charts never rely on colour alone: labels, shapes and dashes also distinguish regions.
- **Type** (system fonts only): serif headlines and callouts in Iowan Old Style → Palatino → Georgia; sans-serif labels in the system UI font (San Francisco); Chinese in PingFang TC → system fallback. Small uppercase tracked labels for kickers and axis labels.
- **Layout**: single column on phones (320–430 px) with no page-level horizontal scroll; content max width ~900 px on desktop. Each section: number + kicker, serif headline, one-line takeaway, chart, legend chips, small info note.
- **Narrative callouts**: italic serif in the accent colour, with thin curved leader lines.

### 4.2 App shell (top to bottom)
1. Header: "The Wine Field Guide" wordmark; **EN | 中文** toggle.
2. Guide title ("Old World Reds") and sticky section tabs **Map · Radar · Aroma · Colour · Regions**, with the active tab underlined in the accent colour.
3. Focus bar, shown only when regions are focused: "Focusing: Barolo · N. Rhône ✕".
4. Scrolling sections.
5. Footer: data caveat.
6. Fixed bottom tab bar: **Reds · Whites · Burgundy · Log**; the last three are greyed and open a "Coming soon" view in round 1.

## 5. Interaction

### 5.1 Shared focus
- One shared selection of regions, applied to every chart in the guide.
- Each chart's legend is a row of region chips; tapping a chip toggles that region in the shared selection.
- Empty selection = all regions shown normally. With a selection, focused regions show in full colour and the rest fade to light grey but stay in place.
- The selection keeps the order in which regions were tapped. The radar compares the **first two focused regions in that order**; any further focused regions are highlighted elsewhere but not drawn on the radar. With fewer than two focused, the radar uses its own two dropdowns (default Barolo vs Burgundy). Its preset buttons set the focus.
- The focus bar's ✕ clears the selection.
- The selection persists on the phone (localStorage) and is encoded in the URL (e.g. `#/reds?focus=barolo,north-rhone`), so a link reproduces the view.
- Story buttons on the compass set the focus to their two regions and show their callout.

### 5.2 Details and profiles
- Tapping a mark (point, polygon vertex, matrix dot, swatch) opens a small detail card: persona, impression, key aromas, the value that was tapped, and **Open profile →**.
- "Open profile →" scrolls to and expands that region in the Regions section.

### 5.3 Language
- Default English. The toggle switches all interface text, chart labels, stories and profiles in place without reloading, and the choice is remembered on the phone.
- The `lang` attribute on `<html>` updates for correct fonts and screen-reader pronunciation.

### 5.4 Accessibility
- Touch targets ≥ 44 px. Charts and chips are keyboard-operable with visible focus rings.
- Every chart has a text alternative: a visually hidden data table (or a visible "View as table" toggle for the matrix and radar comparison).
- Contrast meets WCAG AA for text in both light and dark modes.

## 6. Reds guide content

### 6.1 Section 01 — Personality compass
- Scatter of the six regions on the handoff's independent 1–5 scales: x = delicate 柔美・細膩 → structured 強勁・結構; y = warm/ripe/expressive 溫暖・成熟・奔放 (bottom) → cool/restrained 冷冽・克制・內斂 (top). These are not derived from the radar scores.
- Quadrant names: top-left *The Romantics* 浪漫派; top-right *The Classicists* 古典派; bottom-left *The Easy Charmers* 隨和派; bottom-right *The Sun-Seekers* 陽光派.
- Soft translucent blobs show conceptual style ranges (labelled as such, not confidence intervals).
- Labels avoid overlap; short labels and leader lines on narrow screens.
- Story buttons, each setting focus and drawing its callout:
  - **Nebbiolo's two faces** — Barolo / Barbaresco
  - **Classical vs wild** — Barolo / Northern Rhône
  - **Sun vs shade** — Northern Rhône / Southern Rhône
  - **Two kinds of structure** — Barolo / Bordeaux
- Key memory points from the handoff carried into callouts: Barolo and Northern Rhône are both structured but classical vs wild; Burgundy is delicate; Barbaresco shares Nebbiolo's structure; Southern Rhône is warm; Bordeaux is balanced and structured.

### 6.2 Section 02 — Sensory profile
- Radar: eight equally spaced axes clockwise from the top, rings 1–5, centre 0. Formula: θ = i·2π/8; x = cx + R·(score/5)·sin θ; y = cy − R·(score/5)·cos θ. SVG viewBox with reserved label space.
- Two translucent polygons with distinct outlines (solid vs dashed) and vertex markers.
- **Difference strip** (replaces the plain comparison table): one row per axis, both regions as dots on a 1–5 line joined by a bar, rows sorted by absolute difference (largest first), gap shown as +n. A "View as table" toggle shows the exact scores.
- **Auto summary**: one generated sentence naming the largest differences and notable similarities (e.g. "The gap is tannin, not flavour: both are floral and fresh."), in the current language.
- Presets: Barolo vs Burgundy · 北隆河 vs 南隆河 · Barolo vs Bordeaux.

### 6.3 Section 03 — Aroma fingerprints
- **Ring-stain Venn** of Piedmont (Barolo + Barbaresco), Burgundy and Northern Rhône, drawn as overlapping wine-glass ring stains. Labels (English new; Chinese from the handoff):
  - Piedmont only: tar, dried rose, sour cherry · 焦油、乾玫瑰、酸櫻桃
  - Burgundy only: strawberry, raspberry, damp forest floor · 草莓、覆盆子、濕潤森林
  - Northern Rhône only: black pepper, black olive, smoke, cured meat · 黑胡椒、黑橄欖、煙燻、肉香
  - Piedmont ∩ Burgundy: red fruit, florals, truffle/mushroom · 紅色果實、花香、松露／菌菇
  - Piedmont ∩ Northern Rhône: leather, violet · 皮革、紫羅蘭
  - Burgundy ∩ Northern Rhône: florals, savoury · 花香、鹹鮮感
  - All three: earthiness, aromatic complexity · 泥土感、複雜香氣
  - Note: a memory aid, not strict sets; an aroma's absence from an area is not literal absence from that wine.
- **Dot matrix** (Bertin style): 12 aromas × 6 regions, dot area by value 0–3 (0 非典型 a faint point, 1 偶見, 2 常見, 3 代表性); each region's signature aroma ringed. Tap a dot for region, aroma and rating. On narrow phones, abbreviated column headers with a visible key, or local horizontal scroll with sticky row labels. Values are exactly the handoff's table.
- Mnemonic line: tar → Piedmont; red berries + forest floor → Burgundy; black pepper + black olive → Northern Rhône; Mediterranean herbs → Southern Rhône; cedar + graphite → Bordeaux.

### 6.4 Section 04 — Colour ≠ structure
- **Swatch row**: six simulated top-down glasses (radial gradient from `core` to `rim`, thin pale rim) on white, ordered pale → dark, 2 or 3 columns by width, each with region, colour label and transparency.
- **Swatch scatter**: each swatch is the marker, placed at x = colour depth (1–5), y = tannin (radar[0]). Labels on all points, offset where needed. Callout: pale Nebbiolo can carry the highest tannin, unlike typically delicate Pinot Noir; Northern Rhône and Bordeaux are generally darker.
- Info note: swatches are approximate screen simulations, not calibrated photographs; age, extraction, lighting, glass and producer affect colour; young Nebbiolo may be ruby/garnet and develops brick-orange rims with age; Burgundy can be structured; Barolo and Barbaresco cannot be told apart reliably by colour or tannin alone.

### 6.5 Section 05 — Region profiles
Six expandable cards. Each contains all nine fields:

1. Grapes and blend rules
2. Key villages / sub-areas and how they differ
3. Climate and soil, one line each
4. Label decoder (classification terms, minimum ageing rules)
5. Drinking window (approachable vs peak)
6. How to spot it blind (2–3 cues, and the regions it is most often confused with)
7. Food pairings
8. Ordering tips: relative price tier ($–$$$$, not currency amounts), value alternatives, a short list of well-known producers (labelled "starting points, not a ranking")
9. Serving: temperature, decanting, glass shape

Required editorial content within the profiles:
- Bordeaux: Left Bank Cabernet-led (blackcurrant, cedar, graphite, firmer tannin) vs Right Bank Merlot-led (black plum, rounder, truffle with age).
- Northern Rhône: Côte-Rôtie can be floral and elegant; Hermitage more powerful; Cornas rustic and dense.
- Southern Rhône: Grenache-led wines can be pale or dark depending on the blend.
- Aged notes (leather, mushroom, truffle) are not guaranteed in young wines.

Profile content is written from established wine knowledge of classic regional styles and reviewed by Gary for accuracy.

### 6.6 English persona text (new)
| Region | Persona | Impression | Chinese (from handoff) |
|---|---|---|---|
| Barolo | The Hereditary Aristocrat | Romance within rigour | 世襲貴族 · 剛毅中的浪漫 |
| Barbaresco | The Refined Scholar | Backbone within elegance | 儒雅學者 · 優雅中的風骨 |
| Burgundy | The Romantic Artist | Depth within softness | 浪漫藝術家 · 柔美中的深度 |
| Northern Rhône | The Lone Knight | Finesse within wildness | 孤傲騎士 · 野性中的精緻 |
| Southern Rhône | The Mediterranean Poet | Tenderness within exuberance | 地中海詩人 · 奔放中的溫柔 |
| Bordeaux | The Elite Diplomat | Power within order | 菁英外交官 · 秩序中的力量 |

### 6.7 Data: handoff values with approved corrections
All handoff data (radar, map, colour, heatmap) is used as given, except three approved radar corrections:

| Region · axis | Handoff | Used | Reason |
|---|---|---|---|
| Barolo · body | 3 | 4 | Pale but medium-plus to full in the mouth |
| Northern Rhône · fruit ripeness | 2 | 3 | Dark fruit riper than Burgundy, especially Cornas and Hermitage |
| Southern Rhône · acidity | 3 | 2 | Warm climate and Grenache: typically lowest acidity of the six |

Resulting radar vectors (tannin, acidity, body, ripeness, floral, earth, finesse, spice):
- Barolo `[5,5,4,3,5,4,3,3]`
- Barbaresco `[4,5,3,3,5,3,4,3]`
- Burgundy `[2,4,2,2,4,4,5,2]`
- Northern Rhône `[4,4,4,3,3,5,3,5]`
- Southern Rhône `[3,2,5,5,2,3,3,4]`
- Bordeaux `[4,4,4,3,2,4,3,3]`

## 7. Testing and acceptance

### 7.1 Automated checks
- **Data checks** (Node script, `tests/data.test.mjs`): every text has non-empty `en` and `zh`; every region has 8 radar scores in 1–5, two map coordinates in 1–5, colour fields and all nine profile fields; 12 aroma rows each with 6 values in 0–3; Venn labels match §6.3; radar vectors match §6.7.
- **Browser tests** (Playwright, dev only):
  - at 320, 375, 390, 430 and 1024 px: no page-level horizontal overflow, no clipped chart labels; screenshots saved for review;
  - tapping chips updates the focus state on every chart; the focus bar appears and clears;
  - the radar uses the first two focused regions; its strip and table values match the data;
  - story buttons and radar presets set the expected focus;
  - the language toggle changes all visible text, sets `<html lang>`, and persists across reload;
  - a focus URL reproduces the selection;
  - after one online load, the site loads with the network disabled;
  - touch targets measure ≥ 44 px.

### 7.2 Manual check (Gary)
On the iPhone: open the live link, Add to Home Screen, enable Airplane Mode, reopen.

### 7.3 Acceptance criteria
1. Five sections present (compass, radar + strip, ring Venn + dot matrix, swatch row + scatter, profiles); all six regions appear in the compass, radar, matrix, colour views and profiles; the Venn uses three groups by design.
2. All chart values agree with §6.7 and the handoff's aroma table.
3. Shared focus, story buttons, presets, detail cards and profile links work as in §5.
4. English default; 中文 toggle complete and persistent.
5. No horizontal overflow or clipped labels at the five test widths; touch targets ≥ 44 px; text alternatives exist for every chart.
6. Works offline after the first visit; no requests to third parties; no analytics.
7. Deployed to GitHub Pages and the live URL verified to load. Deployment is not reported as complete until verified.

## 8. Deployment
- Install the GitHub CLI (`gh`) with Homebrew if it is missing; Gary logs in once with `gh auth login` (browser flow) to his personal account.
- Repository commits use a repo-local git identity with Gary's personal email.
- Create public repo `wine-guide`, push, enable GitHub Pages from the `main` branch root, wait for the build, then load the live URL to verify.
- README documents local preview, running tests, and how to publish updates.
