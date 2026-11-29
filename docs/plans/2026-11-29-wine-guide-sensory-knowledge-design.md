# Gary's Wine Field Guide — Sensory knowledge layer: design

Date: 2026-11-29
Status: approved in brainstorming; awaiting spec review
Builds on: rounds 1–3. The same site, style, bilingual rules, accessibility and offline conventions apply. This document only states what is new.

## 1. Goal and scope

The **02 · Sensory profile** section of Reds and Whites currently shows raw scores only (tannin, acidity, …). This adds the "so what":
1. a **live derived-traits strip** for the two wines being compared, computed from their radar scores with visible formulas; and
2. a collapsed **"How the dimensions work" explainer**: what each axis does, how the axes interact, and how balance and quality follow from them.

**In scope:**
- Reds and Whites: the strip and the explainer.
- Burgundy: a link from its Compare section to the explainer on the Reds or Whites page, matching the side being shown.

**Out of scope:**
- derived traits on the Burgundy radar (its axes already include age-worthiness)
- changes to any scores
- the tasting log (round 4)

**Constraint:** apart from the radar section itself, Reds, Whites and Burgundy must look and behave exactly as before (§6.1).

## 2. Placement

Inside `#radar`, after the existing radar, difference strip and summary:

1. **"What it adds up to"** (`.traits`). This is the strip described in §3. It sits inside the radar module, so it always shows the same pair as the radar, whether that pair came from focus, presets or the dropdowns.
2. **"How the dimensions work"** (`.sensory-explainer`). This is a `<details>` element, collapsed by default, containing the text in §4.

Both are hidden on the Burgundy compare radar. Burgundy instead shows a note link: "What do these dimensions do? →" (中文：「這些維度代表什麼？→」). It points to `#/reds/radar` on the Reds side and `#/whites/radar` on the Whites side.

## 3. Derived traits

### 3.1 Presentation
- **Rows:** one row per trait, on a 1–5 scale. Use the difference strip's visual language: ● for the first wine and ○ for the second, in their radar colours, with values shown to one decimal place.
- **Reason line:** each row has a one-line reason, written from the two terms that pull hardest for that wine. Example: "Barolo: very high acidity and tannin → built for decades."
- **Formula toggle:** a "How is this worked out?" button (`aria-expanded`) reveals each formula in words.
- **Food line:** under the rows, one sentence per wine, built from §3.4.
- **Caveat line**, always visible: "Rules of thumb from typical styles; producer, site and vintage can override them. Known exceptions: …". The list of exceptions comes from the guide's data (§3.5).

### 3.2 Reds

Axes: tannin, acidity, body, ripeness, floral, earth, finesse, spice. In the formulas, `inv(x) = 6 − x`.

| Trait (EN · ZH) | Formula | Barolo | Barbaresco | Burgundy | N. Rhône | S. Rhône | Bordeaux |
|---|---|---|---|---|---|---|---|
| Built to age · 陳年潛力 | (tannin + 2·acidity + body) / 4 | 4.8 | 4.3 | 3.0 | 4.0 | 3.0 | 4.0 |
| Drink young · 適合年輕飲用 | (ripeness + inv tannin + inv acidity) / 3 | 1.7 | 2.0 | 2.7 | 2.3 | 4.0 | 2.3 |
| Freshness · 清新度 | (acidity + inv ripeness) / 2 | 4.0 | 4.0 | 4.0 | 3.5 | 1.5 | 3.5 |
| Elegance (vs power) · 優雅（相對於力量） | (finesse + floral + inv body + inv tannin) / 4 | 2.8 | 3.5 | 4.3 | 2.5 | 2.3 | 2.3 |

Values are rounded half up to one decimal; the unit tests assert the unrounded values.

### 3.3 Whites

Axes: acidity, body, sweetness, aromatic, ripeness, oak, mineral, oxidative.

| Trait (EN · ZH) | Formula |
|---|---|
| Built to age · 陳年潛力 | (acidity + max(body, sweetness, oxidative)) / 2 |
| Freshness · 清新度 | (acidity + inv ripeness) / 2 |
| Weight & texture · 重量與質地 | (body + ripeness + oak) / 3 |
| Acid lift over sugar · 酸度對甜度的提振 | 3 + acidity − sweetness, clamped to 1–5. Only shown when sweetness ≥ 2; otherwise "dry — n/a" (「不甜，不適用」). |

Expected values:

| Wine | Built to age | Freshness | Weight & texture | Acid lift over sugar |
|---|---|---|---|---|
| chablis | 3.5 | 4.5 | 1.7 | n/a |
| cote-de-beaune | 3.5 | 3.0 | 4.0 | n/a |
| sancerre | 3.5 | 4.5 | 1.7 | n/a |
| chenin | 4.0 | 4.0 | 2.7 | 5 |
| pessac | 3.5 | 3.0 | 3.7 | n/a |
| sauternes | 4.0 | 2.0 | 4.3 | 1 |
| condrieu | 3.0 | 1.5 | 3.7 | n/a |
| hermitage-blanc | 3.5 | 2.0 | 4.0 | n/a |
| mosel-kabinett | 4.0 | 4.0 | 1.7 | 5 |
| riesling-gg | 4.5 | 4.0 | 2.7 | n/a |
| gruner | 3.5 | 4.0 | 2.0 | n/a |
| austrian-riesling | 3.5 | 3.0 | 2.7 | n/a |
| jura-ouille | 3.5 | 4.0 | 2.3 | n/a |
| jura-voile | 4.5 | 4.0 | 2.3 | n/a |

For Sauternes, an acid-lift score of 1 reads "sugar leads: rich and unctuous; serve cool" (「甜度主導：豐厚圓潤，宜冰涼飲用」).

### 3.4 Food rules

Each wine gets one sentence, made by joining every rule that fires. If no rule fires, a fallback line is used.

**Reds:**

| Condition | Pairing (EN) | Pairing (ZH) |
|---|---|---|
| tannin ≥ 4 | fatty red meat and hard cheese (tannin binds fat and protein) | 油脂豐富的紅肉與硬質乳酪（單寧與油脂、蛋白質結合） |
| acidity ≥ 4 | cuts rich, fatty dishes; works with tomato | 能化解油膩菜餚，也適合番茄料理 |
| tannin ≤ 2 | light enough for fish and poultry | 夠輕盈，可搭魚與禽肉 |
| earth ≥ 4 | mushrooms, truffle, game | 菇類、松露、野味 |
| spice ≥ 4 | grilled, peppery or smoky food | 燒烤、胡椒或煙燻料理 |
| body ≥ 5 | braises and stews | 燉煮料理 |

**Whites:**

| Condition | Pairing (EN) | Pairing (ZH) |
|---|---|---|
| acidity ≥ 4 | oysters; salty, fried or buttery dishes | 生蠔；鹹、炸或奶油料理 |
| body ≥ 4 or oak ≥ 4 | cream sauces, roast poultry, lobster | 奶油醬汁、烤禽肉、龍蝦 |
| sweetness ≥ 3 | spicy food, blue cheese, fruit desserts | 辛辣料理、藍紋乳酪、水果甜點 |
| oxidative ≥ 4 | aged Comté, walnuts, curry | 陳年 Comté 乳酪、核桃、咖哩 |
| mineral ≥ 4 | shellfish | 貝類海鮮 |

### 3.5 Known exceptions (shown in the caveat)

- **Reds:** "Grand Cru Burgundy ages for decades on acidity and concentration; the score reflects typical village wine." / 「特級園勃根地憑酸度與濃縮度可陳放數十年；此分數反映一般村莊級酒款。」
- **Whites:**
  - "Most Sancerre is best young; Hermitage blanc can age for decades despite low acidity." / 「多數松塞爾宜年輕飲用；艾米達吉白酒雖酸度低，卻可陳放數十年。」
  - Only listed when one of these wines is part of the pair being compared.

## 4. "How the dimensions work" explainer

The content lives in `data/sensory.js` as `{ en, zh }`. It is written from standard wine-education frameworks (the WSET systematic approach to tasting, The Oxford Companion to Wine) and fact-checked before publishing.

### 4.1 What each axis does

One card per axis of the current guide. Each card has three fields: *what it is*, *where it comes from*, and *what it does to the wine*.

**Reds:**
- **Tannin** comes from skins, seeds, stems and oak. It gives grip, structure and ageing potential, and binds with fat and protein in food.
- **Acidity** comes from the grape, and is higher in cool climates. It gives freshness, length and ageing; it makes tannin feel firmer and makes the wine food-friendly.
- **Body** comes from alcohol (riper grapes), extract and glycerol. It is the sense of weight; it is not the same as fruit intensity.
- **Fruit ripeness** depends on climate, sun and harvest timing. It moves fruit from red to dark to jammy and usually raises alcohol.
- **Floral** comes from the grape (Nebbiolo, Pinot, Syrah's violets). It gives lift and perfume, and reads as elegance.
- **Earth / savoury** comes from the grape, from age, and sometimes from soil influence or winemaking. It brings complexity and savouriness.
- **Texture finesse** comes from ripe tannin, gentle extraction and site. It is how silky the structure feels.
- **Spice** comes from the grape (Syrah's pepper is rotundone), from oak (sweet spice) and from age. It adds complexity.

**Whites:**
- **Acidity** keeps whites fresh, long and age-worthy, and balances sugar.
- **Body** comes from alcohol, extract, glycerol, lees and residual sugar.
- **Sweetness** is residual sugar from stopped fermentation or botrytis. It needs acidity to stay balanced.
- **Aromatic intensity** comes from the grape (terpenes in Riesling and Viognier; thiols and pyrazines in Sauvignon Blanc).
- **Fruit ripeness** depends on climate and harvest timing. It takes fruit from citrus to stone to tropical, and raises alcohol and weight.
- **Oak & lees** comes from barrel ageing and lees stirring. It adds texture, toast and spice, and can mask fruit.
- **Mineral / saline** is a contested term. It describes a stony, saline sensation linked to high acidity, reductive winemaking and site. The card presents this as a tasting impression, not as soil "transferred" into the wine.
- **Oxidative / nutty** comes from controlled air contact (Jura sous voile) or age. It brings nut, curry and bruised-apple notes.

### 4.2 How the axes interact

Eight rules, each with an example from the guide:
1. Acidity makes tannin feel harsher and firmer (young Barolo).
2. Ripe fruit, alcohol and glycerol soften how tannin feels (Southern Rhône).
3. Sweetness needs acidity, or the wine tastes cloying (Kabinett vs Sauternes).
4. Body comes from alcohol and extract, not fruit intensity (Mosel Kabinett: intense but very light).
5. Oak adds texture, sweet spice and some tannin, and too much masks fruit (Côte de Beaune, Pessac).
6. High alcohol without acidity tastes hot and heavy (Condrieu needs drinking young).
7. Perfume reads as elegance; earth and spice read as complexity (Burgundy vs Northern Rhône).
8. Age turns fruit into earth, leather, mushroom and nuts, and softens tannin (aged Barolo, Vin Jaune).

### 4.3 Balance and quality

This is a short closing passage. Tasters weigh structure (acid, tannin, alcohol) against fruit and flavour, then judge length, intensity and complexity; balance comes first. The derived traits above are simple ways of reading that balance from the scores.

## 5. Data and code

- **`data/reds.js`, `data/whites.js`** each gain:
  - `traits: [ { id, label: {en,zh}, terms: [ { axis, weight?, invert? } ] | { max: [axes] }, divisor, only?, formula: {en,zh}, reasons } ]`
  - `foodRules: [ { when: [ { axis, op: ">=" | "<=", value } ], any?: bool, text: {en,zh} } ]`
  - `exceptions: [ { items?: [ids], text: {en,zh} } ]`

  Exact shapes are fixed in the plan; values follow §3.
- **`js/traits.js`** is pure and unit-tested:
  - `computeTraits(guide, item)` returns `[{ id, value | null }]`
  - `reasonFor(guide, trait, item)` gives the reason line
  - `foodLine(guide, item)` gives the food sentence
- **`js/charts/traits.js`** exports `traitStrip({ guide, a, b, colourA, colourB, i18n, showFormula, onToggle })`. It is called from `js/charts/radar.js` only when `data.traits` exists, which keeps the Burgundy radar unchanged.
- **`js/ui/explainer.js`** renders the `<details>` in the radar section. It is added to `SECTION_CHARTS.radar` in `js/views/guide.js` after `renderRadar`.
- **`data/sensory.js`** holds the explainer content, per guide id.
- **`data/ui-strings.js`** gains the new interface strings.
- **Offline:** the new files go into `ASSETS`, and the site is published as `wfg-v5`.

## 6. Testing and acceptance

### 6.1 Regression guard
- The Reds and Whites **radar** baselines (4 images: light and dark for each guide) are re-recorded once, after review, because the radar section deliberately gains content.
- Every other baseline (16 images), and all existing tests, must pass unchanged.
- The Burgundy compare radar shows no strip.

### 6.2 New tests
- **Unit:**
  - every trait value in §3.2–3.3
  - "acid lift" is null for dry wines
  - food lines: Barolo includes fatty red meat; Burgundy includes fish; Kabinett includes spicy food; Jura voile includes Comté
  - the exception shows only for the relevant pair
  - all explainer and trait texts are bilingual
  - every example wine named in §4.2 exists in a guide
- **Browser:**
  - the strip follows the radar pair for presets, dropdowns and focus
  - the formula toggle has `aria-expanded` and keeps focus
  - the explainer opens, and its axis cards match the guide's axes
  - 中文 works
  - the Burgundy link points to the right guide for each side
  - no overflow at five widths; targets ≥ 44 px
  - works offline

### 6.3 Acceptance criteria
1. Reds and Whites show the derived-traits strip for the compared pair, with reasons, formulas, a food line and the caveat.
2. The values match §3.
3. The explainer covers every axis, the 8 interactions and the section on balance, and it has been fact-checked.
4. The Burgundy compare section links to the explainer.
5. English is the default and the 中文 text is complete.
6. Apart from the radar sections, nothing changes: all other baselines and all prior tests pass.
7. The site is published as `wfg-v5`, and the live site is verified.
