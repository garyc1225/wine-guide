# Gary's Wine Field Guide — Round 2 design: Whites

Date: 2026-11-27
Status: approved; amended during planning (see the plan's "Amendments to the spec")
Builds on: round 1 (`2026-11-27-wine-guide-round1-design.md`) — same site, style, chart types, bilingual rules, accessibility and offline conventions. This document only states what is new or different.

## 1. Goal and scope

Add the **Whites** guide (the bottom-bar "Whites" tab goes live): 14 classic white styles from 7 regions, compared with the same five sections as Reds, adapted to white-wine dimensions.

**In scope:** generalising the charts from "region = point" to "groups + items"; the Whites data, charts and profiles; tests; publishing.
**Out of scope:** Burgundy village deep dive (round 3), tasting log (round 4), Reds content changes.

**Constraint:** the Reds guide must look and behave exactly as before (§7.1).

## 2. Architecture changes

### 2.1 Groups and items
A guide's data declares:
- `groups`: colour-carrying categories (whites: the 7 regions; reds: one group per region).
- `items`: the plotted points (whites: 14 styles; reds: the 6 regions). Each item has `group` and `mark` (`"dot"` | `"ring"`).

All charts read `data.items`, colour each item with `var(--<guide>-c-<groupId>)` (see §2.3), and draw the item's mark shape.

### 2.2 Guide-declared vocabulary
Each guide data file declares everything a chart labels, so no chart hard-codes wine vocabulary:
- `radarAxes` (id, label, short), `compass` (x/y axis labels, quadrant names), `colourChart` (y-axis: the radar axis it plots and its labels; callout text), `aromas` (rows/columns), `venn` (sets, areas), `stories`, `radarPresets`, `sections`, `caveat`, `colourNote`.
- Reds keeps its current values (tannin on the colour chart's y axis; delicate↔structured, cool↔warm).

### 2.3 Files
| Change | File |
|---|---|
| Shared guide view (from `js/views/reds.js`) | `js/views/guide.js`; `reds`/`whites` are thin entries passing their data |
| Reds data gains `groups` + `items` (+ moved vocabulary) | `data/reds.js` |
| Whites data | `data/whites.js`, `data/whites-profiles.js`, `data/profiles/whites/<style>.js` |
| Group-aware chips with region headings | `js/ui/chips.js` |
| Item-level focus per guide | `js/focus.js` (storage key per guide), `js/app.js` |
| Charts read items/groups and guide vocabulary | `js/charts/*.js` |
| Whites palette tokens | `css/tokens.css` (`--wc-*`, scoped to the Whites guide) |

### 2.4 Colours
Reds keep `--c-*`. Whites use a separate validated categorical palette, scoped to the Whites page:

| Region | Light | Dark |
|---|---|---|
| Burgundy (gold) | `#aa862e` | `#766207` |
| Loire (green) | `#437b1c` | `#3eaa65` |
| Bordeaux (navy) | `#517ed5` | `#5d8ef3` |
| Rhône (apricot) | `#80421a` | `#d97400` |
| Germany (slate teal) | `#0d9b94` | `#00889b` |
| Austria (red) | `#bf5664` | `#c14459` |
| Jura (violet) | `#6f438e` | `#8052ba` |

Validated with the dataviz validator across all 21 pairs: light — normal-vision ΔE ≥ 15.0, CVD ΔE 7.1 (WARN band), ≥ 3:1 vs `#F6F1E7`; dark — normal-vision ΔE ≥ 15.1, CVD ΔE ≥ 8.4, ≥ 3:1 vs `#17130F`. The light CVD WARN is legal only with secondary encoding, which every Whites chart has: direct labels on every point, dot/ring marks, solid/dashed radar outlines.

### 2.5 Focus
- Focus holds **item ids** in tap order, per guide: storage keys `wfg.focus.reds` / `wfg.focus.whites` (migrate the existing `wfg.focus` to `wfg.focus.reds`), URL `#/whites?focus=sancerre,gruner`.
- Chips are grouped under region headings. A heading toggles all its items (all on if any is off; otherwise all off) and shows a mixed state (`aria-pressed="mixed"`) when partly selected.
- The radar compares the first two focused items.

## 3. Whites content

### 3.1 Styles (items)
Region names (EN / ZH): Burgundy 勃根地, Loire 羅亞爾河, Bordeaux 波爾多, Rhône 隆河, Germany 德國, Austria 奧地利, Jura 侏羅.

| id | Name (EN) | ZH name | Group | Mark | Grape(s) EN / ZH |
|---|---|---|---|---|---|
| chablis | Chablis | 夏布利 | burgundy | dot | Chardonnay / 夏多內 |
| cote-de-beaune | Côte de Beaune (Meursault, Puligny) | 伯恩丘 | burgundy | ring | Chardonnay / 夏多內 |
| sancerre | Sancerre / Pouilly-Fumé | 松塞爾／普依芙美 | loire | dot | Sauvignon Blanc / 白蘇維濃 |
| chenin | Chenin Blanc (Vouvray, Savennières) | 白梢楠 | loire | ring | Chenin Blanc / 白梢楠 |
| pessac | Pessac-Léognan blanc | 貝沙克-雷奧良白酒 | bordeaux | dot | Sauvignon Blanc–Sémillon / 白蘇維濃–榭密雍 |
| sauternes | Sauternes | 蘇玳 | bordeaux | ring | Sémillon–Sauvignon Blanc / 榭密雍–白蘇維濃 |
| condrieu | Condrieu | 恭得里奧 | rhone | dot | Viognier / 維歐尼耶 |
| hermitage-blanc | Hermitage blanc | 艾米達吉白酒 | rhone | ring | Marsanne–Roussanne / 馬珊–胡珊 |
| mosel-kabinett | Mosel Riesling Kabinett | 摩塞爾麗絲玲珍藏級 | germany | dot | Riesling / 麗絲玲 |
| riesling-gg | Riesling Trocken / GG | 不甜麗絲玲／特級園 | germany | ring | Riesling / 麗絲玲 |
| gruner | Grüner Veltliner | 綠維特利納 | austria | dot | Grüner Veltliner / 綠維特利納 |
| austrian-riesling | Austrian Riesling | 奧地利麗絲玲 | austria | ring | Riesling / 麗絲玲 |
| jura-ouille | Jura ouillé | 侏羅添桶白酒 | jura | dot | Chardonnay, Savagnin / 夏多內、莎瓦涅 |
| jura-voile | Jura sous voile (Vin Jaune) | 侏羅酒花下熟成（黃酒） | jura | ring | Savagnin / 莎瓦涅 |

Chart labels use short names (Chablis, Côte de Beaune, Sancerre, Chenin, Pessac, Sauternes, Condrieu, Hermitage, Kabinett, Riesling GG, Grüner, AT Riesling, Jura ouillé, Jura voile). Names stay in their original language in both modes; in 中文 the ZH name is added under/after it in chips.

Each item also needs a persona + impression ({en, zh}), a one-line aroma summary ({en, zh}), and the fields below. Personas are written during implementation in the round 1 voice.

### 3.2 Scores (illustrative 1–5 heuristics, not measurements)
Radar axes, in order (id · EN · short · ZH): acidity · Acidity · Acidity · 酸度; body · Body · Body · 酒體; sweetness · Sweetness · Sweet · 甜度; aromatic · Aromatic intensity · Aromatic · 香氣強度 (short 香氣); ripeness · Fruit ripeness · Ripeness · 果實成熟度 (short 成熟度); oak · Oak & lees · Oak · 橡木與酒渣 (short 橡木); mineral · Mineral / saline · Mineral · 礦物／鹹感 (short 礦物); oxidative · Oxidative / nutty · Oxidative · 氧化／堅果 (short 氧化).

| Item | Compass (x lean→rich, y neutral→aromatic) | Radar | Colour depth (1 pale → 5 amber) |
|---|---|---|---|
| chablis | 1.8, 1.5 | 5,2,1,2,2,1,5,1 | 1.5 |
| cote-de-beaune | 4.0, 2.2 | 3,4,1,3,3,5,3,2 | 3.0 |
| sancerre | 1.8, 3.6 | 5,2,1,4,2,1,4,1 | 1.2 |
| chenin | 3.0, 3.0 | 5,3,3,3,3,2,4,2 | 2.6 |
| pessac | 3.4, 2.6 | 3,4,1,3,3,4,2,1 | 2.6 |
| sauternes | 4.8, 4.2 | 3,5,5,4,5,3,1,2 | 4.8 |
| condrieu | 4.3, 4.8 | 2,4,1,5,5,2,1,1 | 2.8 |
| hermitage-blanc | 4.6, 2.0 | 2,5,1,2,4,3,2,2 | 3.4 |
| mosel-kabinett | 1.3, 4.2 | 5,1,3,4,3,1,4,1 | 1.3 |
| riesling-gg | 2.9, 3.4 | 5,4,1,3,3,1,4,1 | 2.0 |
| gruner | 2.3, 2.6 | 4,3,1,3,2,1,3,1 | 1.4 |
| austrian-riesling | 2.1, 3.2 | 4,3,1,3,4,1,5,1 | 1.8 |
| jura-ouille | 2.6, 1.8 | 4,3,1,2,2,2,4,1 | 2.2 |
| jura-voile | 3.9, 3.7 | 4,3,1,4,2,2,3,5 | 4.2 |

Chenin's sweetness 3 represents a sec → moelleux range; its profile explains the range.

### 3.3 Simulated wine colours (core → rim)
| Item | core | rim |
|---|---|---|
| chablis | `#e9e3a6` | `#f6f3d6` |
| cote-de-beaune | `#e5c66a` | `#f2e3b0` |
| sancerre | `#ece8b0` | `#f7f5dc` |
| chenin | `#e8d27c` | `#f4e9c0` |
| pessac | `#e6cc78` | `#f3e6bd` |
| sauternes | `#d99a2b` | `#edcb8a` |
| condrieu | `#e8cf6e` | `#f4e7b6` |
| hermitage-blanc | `#ddb752` | `#eed9a2` |
| mosel-kabinett | `#ebe6a8` | `#f7f4d8` |
| riesling-gg | `#e7da8c` | `#f4edc6` |
| gruner | `#e4e4a0` | `#f3f3d4` |
| austrian-riesling | `#e9df96` | `#f5f0cd` |
| jura-ouille | `#e6d388` | `#f3eac4` |
| jura-voile | `#cf9a35` | `#e8c88a` |

Pale white-wine discs need a thin outline (`--rule`) so they read on ivory and white backgrounds. Colour labels ({en, zh}) per item: e.g. "Pale lemon, green tints / 淡檸檬黃帶綠", "Gold / 金黃", "Deep gold-amber / 深金琥珀".

### 3.4 Compass
Quadrants (x lean→rich, y neutral→aromatic): top-left *The Perfumers* 芳香派 (lean, aromatic); top-right *The Opulents* 豐腴派 (rich, aromatic); bottom-left *The Minimalists* 極簡派 (lean, neutral); bottom-right *The Sculptors* 雕塑派 (rich, neutral). Axis labels: Lean 清瘦 · Rich 豐厚 · Aromatic 芳香 · Neutral 內斂.
Every point labelled (short name). Unfocused labels fade with their marks.

Stories (each sets focus to two items and shows a callout):
- **Chardonnay, two ways** (chablis, cote-de-beaune): same grape; Chablis is steely and unoaked, Côte de Beaune is rounded by oak and lees.
- **Riesling, sweet vs dry** (mosel-kabinett, riesling-gg): light, off-dry and low-alcohol versus dry, fuller and firm.
- **Sauvignon, Loire vs Bordeaux** (sancerre, pessac): grassy and mineral versus blended with Sémillon and oaked.
- **Jura, topped up vs under veil** (jura-ouille, jura-voile): fresh and mineral versus oxidative, nutty, curry-spiced.
Radar presets: the same four pairs.

### 3.5 Aroma
**Venn** (sets Chardonnay 夏多內 · Sauvignon Blanc 白蘇維濃 · Riesling 麗絲玲; members are items for fading):
- Chardonnay (chablis, cote-de-beaune, jura-ouille) only: butter/brioche (lees) 奶油／布里歐（酒渣）, hazelnut 榛果, oyster shell 牡蠣殼
- Sauvignon Blanc (sancerre, pessac) only: cut grass 青草, gooseberry 醋栗, blackcurrant leaf 黑醋栗葉
- Riesling (mosel-kabinett, riesling-gg, austrian-riesling) only: petrol (with age) 汽油味（陳年）, lime blossom 萊姆花, slate 板岩
- Chardonnay ∩ Sauvignon: flint / struck match 燧石／火柴
- Chardonnay ∩ Riesling: stone fruit (peach) 核果（桃）
- Sauvignon ∩ Riesling: green apple 青蘋果, grapefruit 葡萄柚, piercing acidity 尖銳酸度
- All three: citrus 柑橘, minerality 礦物感
Note (EN/ZH): a memory aid, not strict sets; the other styles' signatures are in the matrix.

**Dot matrix, transposed:** rows = 14 items grouped by region (a thin region-colour bar per group); columns = 10 aroma families (0 atypical · 1 occasional · 2 common · 3 signature): citrus 柑橘 · green & herbal 青草與草本 · stone fruit 核果 · tropical & apricot 熱帶與杏桃 · floral 花香 · honey & botrytis 蜂蜜與貴腐 · butter & toast 奶油與烘烤 · mineral & flint 礦物與燧石 · nutty & oxidative 堅果與氧化 · pepper & spice 胡椒與香料.

| Item | cit | grn | stn | trp | flo | hon | but | min | nut | pep | key cue |
|---|---|---|---|---|---|---|---|---|---|---|---|
| chablis | 3 | 1 | 1 | 0 | 1 | 0 | 1 | 3 | 0 | 0 | mineral |
| cote-de-beaune | 2 | 0 | 2 | 1 | 1 | 1 | 3 | 2 | 1 | 0 | butter |
| sancerre | 3 | 3 | 1 | 0 | 1 | 0 | 0 | 3 | 0 | 0 | green |
| chenin | 2 | 1 | 2 | 1 | 2 | 2 | 1 | 2 | 1 | 0 | honey |
| pessac | 3 | 2 | 1 | 1 | 1 | 1 | 3 | 1 | 0 | 0 | butter |
| sauternes | 2 | 0 | 2 | 3 | 1 | 3 | 2 | 0 | 1 | 0 | honey |
| condrieu | 1 | 0 | 3 | 3 | 3 | 1 | 1 | 0 | 0 | 0 | tropical |
| hermitage-blanc | 1 | 0 | 2 | 1 | 2 | 2 | 1 | 1 | 2 | 0 | nutty |
| mosel-kabinett | 3 | 1 | 3 | 1 | 3 | 1 | 0 | 3 | 0 | 0 | floral |
| riesling-gg | 3 | 1 | 3 | 1 | 2 | 0 | 0 | 3 | 0 | 0 | mineral |
| gruner | 3 | 2 | 1 | 0 | 1 | 0 | 0 | 2 | 0 | 3 | pepper |
| austrian-riesling | 3 | 1 | 3 | 1 | 2 | 0 | 0 | 3 | 0 | 0 | stone |
| jura-ouille | 3 | 1 | 1 | 0 | 1 | 0 | 1 | 3 | 1 | 0 | mineral |
| jura-voile | 2 | 0 | 1 | 0 | 0 | 0 | 0 | 1 | 3 | 2 | nutty |

Focus filters rows to the focused items, with a "Show all 14" control (EN) / 「顯示全部 14 款」 (ZH). With no focus, all rows show. The scroll-cue fade applies to the columns as on Reds.

### 3.6 Colour ≠ sweetness
- Swatch row ordered pale → deep: sancerre, mosel-kabinett, gruner, chablis, austrian-riesling, riesling-gg, jura-ouille, chenin, pessac, condrieu, cote-de-beaune, hermitage-blanc, jura-voile, sauternes.
- Scatter: x = colour depth, y = sweetness (radar `sweetness`). Axis labels: Pale 淺 · Deep 深 · Sweet 甜 · Dry 不甜.
- Callout: "Gold comes from oak, age or air, not sugar — pale Kabinett can be the sweeter glass." / 「金黃色來自橡木、陳年或氧化，而非糖分——淡色的珍藏級可能更甜。」
- Colour note: swatches are screen simulations; age, oak, skin contact, oxidation and producer change colour; deep gold does not mean sweet.

### 3.7 Profiles
Fourteen profiles with round 1's nine fields (grapes & blend, key villages/sub-areas, climate, soil, label decoder, drinking window, spot it blind + often confused with, food, ordering with tier/value/producers, serving) and optional notes. Required facts include:
- **Chablis**: Petit Chablis → Chablis → Premier Cru → Grand Cru (seven climats on one slope); Kimmeridgian soil.
- **Côte de Beaune**: Meursault, Puligny-Montrachet, Chassagne-Montrachet styles; Montrachet Grands Crus (detail left to round 3).
- **Sancerre / Pouilly-Fumé**: silex/flint, caillottes, terres blanches soils.
- **Chenin**: Vouvray sec / demi-sec / moelleux / pétillant; Savennières bone-dry; very long-lived.
- **Pessac-Léognan**: Graves classification of 1959 (whites); Sauvignon–Sémillon, barrel-fermented.
- **Sauternes / Barsac**: botrytis (noble rot); 1855 classification (Yquem Premier Cru Supérieur); served cool, not ice-cold.
- **Condrieu**: 100% Viognier; Château-Grillet as its own appellation; drink young.
- **Hermitage blanc**: Marsanne–Roussanne; can age for decades, often closes up mid-life.
- **Mosel Kabinett**: Prädikat levels (Kabinett < Spätlese < Auslese < BA < TBA < Eiswein); typically 7–9% alcohol; slate.
- **Riesling Trocken / GG**: VDP classification (Gutswein → Ortswein → Erste Lage → Grosse Lage); GG = dry Grosse Lage; "trocken" = dry.
- **Grüner Veltliner**: Wachau Steinfeder / Federspiel / Smaragd; DAC system; white pepper signature.
- **Austrian Riesling**: Wachau, Kamptal, Kremstal; dry by default.
- **Jura ouillé**: topped up to avoid oxidation; Chardonnay and Savagnin; Arbois, Côtes du Jura, L'Étoile.
- **Jura sous voile / Vin Jaune**: at least 6 years 3 months in barrel under a yeast film (voile), never topped up; 62 cl clavelin bottle; Château-Chalon; curry, walnut, "goût de jaune".
Label decoder entries carry the sweetness/classification terms above. Profile content is written from established knowledge and reviewed for accuracy (as in round 1).

## 4. Interaction

- **Chips**: in every section, grouped under region headings; heading = toggle all/none with mixed state; style chips show the region colour and the item's dot/ring mark; ZH names added in 中文 mode.
- **Focus bar**: style names.
- **Radar**: first two focused items; pickers list all 14 items grouped by region (`<optgroup>`); when both items share a region (same colour), they remain distinct by solid vs dashed outline and filled vs hollow vertices, and both names appear in the title in their region colour plus the mark glyph (● / ○).
- **Matrix**: rows filter to focus; "Show all 14" clears the row filter only (not the focus). Hidden table for screen readers is unnecessary (it is a table).
- **Detail card / profiles**: as Reds, per item.
- **Labels**: all compass and scatter points labelled; automated non-overlap and in-viewport tests (rectangle-vs-circle) in EN and ZH at 320 and 430 px.

## 5. Accessibility, i18n, offline
Unchanged rules from round 1: EN default, 中文 toggle, `<html lang>`, 44 px targets (radar vertices excepted, hidden from assistive tech), focus kept across rebuilds (`withFocusKept` + `data-key`), text alternatives, AA contrast, no third-party requests, offline after first visit. New files are added to `ASSETS` in `sw.js`; `npm run bump-sw` moves the cache to `wfg-v3` on publish.

## 6. Data model sketch
```js
export const whites = {
  id: "whites",
  title: { en: "Old World Whites", zh: "舊世界白酒" },
  groups: [ { id: "burgundy", name: { en: "Burgundy", zh: "勃根地" } }, … ],
  items: [ { id: "chablis", name: "Chablis", short: "Chablis", zhName: "夏布利", group: "burgundy", mark: "dot",
             grape: {en, zh}, persona: {en, zh}, impression: {en, zh}, aromas: {en, zh},
             radar: [8], map: [x, y], colour: { core, rim, label: {en, zh}, depth }, profile }, … ],
  radarAxes, compass: { x: {lo, hi}, y: {lo, hi}, quadrants }, colourChart: { yAxis: "sweetness", hi, lo, callout },
  aromas: { orientation: "rows-are-items", columns: [ { id, label } × 10 ], values: { itemId: [10] }, keyCues: { itemId: aromaId } },
  venn, stories, radarPresets, sections, colourNote, caveat,
};
```
Reds gains `groups` (one per region, same ids), renames `regions` → `items` (each with `group` = its own id and `mark: "dot"`), and moves its chart vocabulary into the same keys, with identical values.

## 7. Testing and acceptance

### 7.1 Reds regression guard
- Before refactoring: Playwright visual baselines (`toHaveScreenshot`) of each Reds section at 375 px in light and dark mode, committed in the plan's first task.
- After every refactor step: all existing unit and browser tests and the visual baselines pass unchanged.

### 7.2 New tests
- Data: bilingual completeness; 14 items with valid group, mark, 8 radar scores 1–5, map coords 1–5, colour fields, 9 profile fields; groups each have ≥ 1 item; aroma matrix 14 × 10 in 0–3; every key cue, story, preset and Venn member references a real item; Venn has three sets.
- Browser: Whites tab renders five sections; region-heading chips toggle all/none with a mixed state; radar compares two items including a same-region pair (distinct outlines; both names in the title); matrix rows filter with focus and "Show all 14" restores; per-guide focus isolation in URL and storage (including migration of the old key); compass and scatter labels don't overlap and stay in the viewport in EN and ZH at 320 and 430 px; all controls ≥ 44 px; no page overflow at the five widths; offline after one visit includes Whites.

### 7.3 Acceptance criteria
1. Whites tab live with five sections, 14 styles in compass, radar pickers, matrix, colour views and profiles.
2. Values match §3.2, §3.3 and §3.5.
3. Grouped chips, focus, stories, presets, detail cards and profile links work.
4. English default; 中文 complete.
5. No overflow or clipped/overlapping labels at five widths; targets ≥ 44 px; text alternatives.
6. Reds unchanged (visual baselines and all prior tests pass).
7. Offline works for both guides; published as `wfg-v3`; live site verified.

## 8. Amendments (from planning)
See `2026-11-27-wine-guide-round2-whites-plan.md` → "Amendments to the spec". In short: the Whites colour chart is drawn as depth-by-sweetness bands (11 of 14 styles are dry, so a scatter could not be labelled); Whites compass range blobs show for focused styles only; the Whites palette overrides `--c-<group>` under `:root[data-guide="whites"]` instead of separate `--wc-*` tokens; chart words live in each guide's `ui` map; the Venn accepts per-guide label positions.
