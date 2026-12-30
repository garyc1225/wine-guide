# Round 4 — Reds and Burgundy expansion: design

Date: 2026-12-30. Status: approved in conversation (two Tuscan entries, three Mâconnais entries).

## 1. Goal

Widen two existing guides without changing how they work:

- **Reds:** split Bordeaux into Left Bank and Right Bank, and add Tuscany as Chianti Classico and Brunello di Montalcino. Six regions become nine.
- **Burgundy:** add Chablis, and three Mâconnais appellations (Pouilly-Fuissé, Saint-Véran, Mâcon-Villages). Fourteen villages become eighteen.

Out of scope: the Whites tab (its Chablis style entry stays as is), the Côte Chalonnaise, and the tasting log (now round 5).

## 2. Reds

### 2.1 Items and groups

Canonical order: `barolo, barbaresco, burgundy, north-rhone, south-rhone, left-bank, right-bank, chianti, brunello`.

The old id `bordeaux` is removed. A stored or shared focus that names it is dropped silently (existing behaviour for unknown ids).

| id | name | short | zhName | group | mark | grape (en / zh) |
|---|---|---|---|---|---|---|
| left-bank | Bordeaux Left Bank | Left Bank | 波爾多左岸 | bordeaux | dot | Cabernet Sauvignon-led blend / 以卡本內蘇維濃為主的混釀 |
| right-bank | Bordeaux Right Bank | Right Bank | 波爾多右岸 | bordeaux | ring | Merlot-led blend / 以梅洛為主的混釀 |
| chianti | Chianti Classico | Chianti Classico | 經典奇揚地 | tuscany | dot | Sangiovese / 山吉歐維榭 |
| brunello | Brunello di Montalcino | Brunello | 蒙塔奇諾布魯內洛 | tuscany | ring | Sangiovese / 山吉歐維榭 |

The five existing regions keep `group = id`, `mark = "dot"`, `short = name`. `reds.groups` lists the seven groups in order of first appearance: barolo, barbaresco, burgundy, north-rhone, south-rhone, bordeaux (Bordeaux / 波爾多), tuscany (Tuscany / 托斯卡尼).

Personas, impressions and aroma lines (drafts; edit freely):

| id | persona | impression | aromas |
|---|---|---|---|
| left-bank | The Elite Diplomat / 菁英外交官 | Power within order / 秩序中的力量 | Blackcurrant, cedar, graphite, tobacco / 黑醋栗、雪松、石墨、菸草 |
| right-bank | The Velvet Host / 絲絨般的東道主 | Generosity within polish / 圓潤中的講究 | Black plum, black cherry, truffle, cocoa / 黑李子、黑櫻桃、松露、可可 |
| chianti | The Lively Storyteller / 健談的說書人 | Brightness within savour / 鹹鮮中的明亮 | Sour cherry, violet, dried herbs, tomato leaf, leather / 酸櫻桃、紫羅蘭、乾燥香草、番茄葉、皮革 |
| brunello | The Tuscan Patriarch / 托斯卡尼大家長 | Warmth within gravity / 厚重中的溫暖 | Dried cherry, leather, tobacco, balsamic, dried herbs / 櫻桃乾、皮革、菸草、巴薩米克醋、乾燥香草 |

### 2.2 Scores (illustrative 1–5 heuristics)

Radar axes: tannin, acidity, body, ripeness, floral, earth, finesse, spice.

| id | radar | map [structured, cool] | colour core / rim | depth | colour label | transparency |
|---|---|---|---|---|---|---|
| left-bank | 4 4 4 3 2 4 3 3 | 4.5, 3.0 | #4b1028 / #862d48 | 4.2 | Deep ruby / 深寶石紅 | Less translucent / 較低透光 |
| right-bank | 3 3 4 4 2 3 4 2 | 3.3, 2.2 | #5a1230 / #933650 | 3.9 | Deep ruby-plum / 深寶石紅帶紫 | Less translucent / 較低透光 |
| chianti | 3 5 3 3 3 4 3 2 | 2.4, 2.6 | #9a2a36 / #cf7a66 | 2.4 | Ruby, garnet rim / 寶石紅，邊緣帶石榴紅 | Moderately translucent / 中等透光 |
| brunello | 4 5 4 4 2 4 3 3 | 4.0, 2.3 | #8a2732 / #c4775c | 2.9 | Ruby-garnet; orange rim with age / 寶石紅帶石榴紅，陳年後邊緣轉橘 | Moderately translucent / 中等透光 |

Left Bank inherits the old Bordeaux radar and colour, since that entry already leaned Left Bank. Map positions may be nudged by up to 0.2 if needed to keep compass labels from colliding; record any nudge in the data file comment.

### 2.3 Colour identity

One identity colour per group, so seven colours rather than nine. Pairs are told apart by dot versus ring (and solid versus dashed radar outlines), exactly as on the Whites tab.

- `--c-bordeaux` is unchanged (light `#295796`, dark `#567ae0`).
- New `--c-tuscany`: light `#862d61`, dark `#ff3392`.

Validated with the dataviz validator across all 21 pairs against the paper colours:

- Light (`#F6F1E7`): colour-blind ΔE 9.9, normal-vision ΔE 15.0, contrast ≥ 3:1. All pass.
- Dark (`#17130F`): colour-blind ΔE 7.7 (worst pair is Tuscany against Burgundy teal), normal-vision ΔE 15.3, contrast ≥ 3:1. The colour-blind figure is in the 6–8 band, which is allowed only with secondary encoding. Reds has it: every mark is directly labelled and pairs use dot/ring. No dark colour scored higher without changing the existing six.

`accent` in the data: both banks `#295796`, both Tuscans `#862d61`.

### 2.4 Legend stays flat

`chips.js` and `radar.js` switch to grouped layout as soon as any group has two members. On Reds that would give seven headings for nine chips. Add a guide option `legend: "flat"` (set on Reds only) that keeps the flat chip row and flat radar pickers. Whites and Burgundy do not set it, so their rendering and screenshot baselines are untouched.

### 2.5 Aroma matrix

Two new rows, so each new entry has a distinct key cue: `sour-cherry` (Sour cherry / 酸櫻桃) after `red-fruit`, and `plum` (Plum / 李子) after `black-fruit`. Fourteen rows, nine columns.

Values in canonical item order (the first five columns of the twelve existing rows are unchanged; the old Bordeaux column becomes Left Bank):

| aroma | BL | BB | BU | NR | SR | LB | RB | CC | BN |
|---|---|---|---|---|---|---|---|---|---|
| rose | 3 | 3 | 2 | 1 | 1 | 0 | 0 | 1 | 1 |
| violet | 2 | 3 | 1 | 3 | 1 | 2 | 2 | 2 | 1 |
| red-fruit | 3 | 3 | 3 | 1 | 3 | 1 | 1 | 3 | 3 |
| sour-cherry | 3 | 2 | 1 | 0 | 0 | 0 | 0 | 3 | 3 |
| black-fruit | 1 | 1 | 1 | 3 | 2 | 3 | 3 | 1 | 2 |
| plum | 1 | 1 | 0 | 1 | 3 | 2 | 3 | 1 | 2 |
| mushroom | 3 | 2 | 3 | 1 | 1 | 2 | 3 | 1 | 2 |
| leather | 3 | 2 | 1 | 2 | 2 | 2 | 2 | 2 | 3 |
| tar | 3 | 2 | 0 | 1 | 0 | 0 | 0 | 0 | 1 |
| pepper | 1 | 1 | 1 | 3 | 2 | 1 | 0 | 1 | 1 |
| smoke | 1 | 1 | 1 | 3 | 1 | 1 | 1 | 0 | 1 |
| herbs | 1 | 1 | 0 | 1 | 3 | 1 | 0 | 2 | 2 |
| liquorice | 2 | 2 | 0 | 2 | 3 | 2 | 2 | 1 | 2 |
| cedar | 1 | 1 | 0 | 1 | 0 | 3 | 1 | 0 | 1 |

Key cues: left-bank `cedar`, right-bank `plum`, chianti `sour-cherry`, brunello `leather`. Existing five unchanged.

Column abbreviations: LB, RB, CC, BN (existing: BL, BB, BU, NR, SR).

Mnemonic gains: "cedar + graphite → Left Bank · plum + truffle → Right Bank · sour cherry + dried herbs → Tuscany" (and the Chinese equivalent). The three-ring diagram (Piedmont, Burgundy, Northern Rhône) is unchanged.

### 2.6 Stories, presets, text

- Stories: `two-structures` now focuses `barolo` × `left-bank` (wording: "Left Bank Bordeaux"). Add `two-banks` (left-bank × right-bank: gravel and Cabernet versus clay and Merlot) and `sangiovese` (chianti × brunello: same grape, Chianti brighter and lighter, Brunello riper, fuller and longer-aged).
- Radar presets: barolo × burgundy, north-rhone × south-rhone, left-bank × right-bank, chianti × brunello.
- Map section title: "Nine reds, one glass" / "九款紅酒，一杯之中".
- Compass labels, colour-chart labels and `rowOrder` are laid out by hand for nine items; the existing overlap tests must pass in English and Chinese at 320 and 430 px.

### 2.7 Profiles

`data/profiles/bordeaux.js` is replaced by `left-bank.js` and `right-bank.js`; new `chianti.js` and `brunello.js`. Same nine-field format as the others. Required facts:

- **left-bank:** Médoc communes (Margaux, Saint-Julien, Pauillac, Saint-Estèphe) and Pessac-Léognan; gravel; the 1855 Classification; Cru Bourgeois; second wines.
- **right-bank:** Saint-Émilion and Pomerol; clay and limestone; Merlot with Cabernet Franc; the Saint-Émilion classification (revised about every ten years, latest 2022); Pomerol has no classification; plain "Saint-Émilion Grand Cru" is an appellation.
- **chianti:** the hills between Florence and Siena; Sangiovese minimum 80%; the black rooster (Gallo Nero); Annata, Riserva and Gran Selezione; Chianti Classico is a separate DOCG from plain Chianti.
- **brunello:** 100% Sangiovese; Montalcino, south of Siena; released in the fifth year after harvest (Riserva in the sixth), with at least two years in oak; Rosso di Montalcino as the earlier-drinking, cheaper sibling.

## 3. Burgundy

### 3.1 Groups and villages

Four groups, north to south: `chablis` (Chablis / 夏布利), `nuits`, `beaune`, `maconnais` (Mâconnais / 馬貢內). Their chip bars stay neutral ink, like the existing two.

| id | name | short | zhName | group | known | whites radar |
|---|---|---|---|---|---|---|
| chablis | Chablis | Chablis | 夏布利 | chablis | white | 2 5 5 1 1 4 2 3 |
| pouilly-fuisse | Pouilly-Fuissé | Pouilly-Fuissé | 普依-富塞 | maconnais | white | 4 3 3 3 3 3 3 3 |
| saint-veran | Saint-Véran | Saint-Véran | 聖維宏 | maconnais | white | 3 3 3 2 2 3 2 2 |
| macon-villages | Mâcon-Villages | Mâcon-Villages | 馬貢村莊 | maconnais | white | 3 3 2 1 1 3 2 1 |

Whites axes: richness, acidity, minerality, oak, nutty, lift, power, ageing. Chablis goes first in the item list; the three Mâconnais entries go last. None has a reds radar. The Whites side grows from five to nine entries; the Reds side stays at twelve.

Character lines:

- chablis: "Steel, chalk and oyster shell" / "鋼鐵、白堊與牡蠣殼"
- pouilly-fuisse: "Ripe, rounded, the Mâconnais' best" / "熟美圓潤，馬貢內之最"
- saint-veran: "Pouilly-Fuissé's lighter neighbour, good value" / "普依-富塞較輕盈的鄰居，物有所值"
- macon-villages: "Fresh, fruity, everyday Chardonnay" / "清新、果香、日常夏多內"

Whites presets become: meursault × puligny, puligny × chassagne, chablis × puligny, pouilly-fuisse × meursault. Defaults unchanged.

### 3.2 Crus

- **Chablis Grand Cru** is one appellation with seven climats. Each climat is listed as its own Grand Cru entry under Chablis, flagged `climat: true`, so it appears as a chip on the list and in the lookup: Les Clos, Vaudésir, Valmur, Les Preuses, Bougros, Blanchot, Grenouilles. Each note starts by saying it is a Chablis Grand Cru climat. The 32 Côte d'Or Grands Crus are unchanged, so the data holds 39 Grand Cru entries: 32 plus 7 climats.
- **Chablis Premiers Crus (5):** Montée de Tonnerre, Fourchaume, Mont de Milieu, Vaillons, Montmains.
- **Pouilly-Fuissé Premiers Crus (5 of the 22 created from the 2020 vintage):** Le Clos, Les Ménétrières, Sur la Roche, Les Crays, Aux Quarts.
- **Saint-Véran and Mâcon-Villages** have no Premiers Crus. Their profile shows "No Premier Cru" (new string `vp.noPremierCru`, "沒有一級園") instead of an empty list.

### 3.3 Text changes

- Slope section takeaway: "Chablis in the north, fourteen Côte d'Or villages on one limestone slope, the Mâconnais in the south; on the slope, the best sites sit mid-way up."
- Cross-section label: "Côte d'Or hillside cross-section" / "金丘坡地剖面圖". The drawing is unchanged.
- File header comment no longer says "Côte d'Or only".

### 3.4 Profiles

Four new files in `data/profiles/burgundy/`, same format as the others. Required facts:

- **chablis:** Kimmeridgian limestone and marl with fossil oysters; four tiers (Petit Chablis, Chablis, Premier Cru, Grand Cru); the seven Grand Cru climats on one slope above the Serein; mostly steel or old oak.
- **pouilly-fuisse:** four communes (Fuissé, Solutré-Pouilly, Vergisson, Chaintré); 22 Premiers Crus from the 2020 vintage; not Pouilly-Fumé, which is Loire Sauvignon Blanc.
- **saint-veran:** created 1971; lies either side of Pouilly-Fuissé; no Premier Cru; value.
- **macon-villages:** white only; a named village may be appended (Mâcon-Lugny, Mâcon-Verzé, Mâcon-Milly-Lamartine); Viré-Clessé is a separate, richer appellation; value.

## 4. Tests

- Unit tests that pin ids, counts, radar vectors and the aroma matrix are updated to the tables above; the profile fact tests gain the required facts in §2.7 and §3.4.
- End-to-end tests that hardcode `bordeaux` or the old counts are updated (`left-bank` where a single Bordeaux entry was used).
- Reds screenshot baselines are regenerated and reviewed by eye. Whites baselines must pass unchanged.
- New: Reds chips render flat with nine chips; Burgundy shows four group headings, eighteen stations and 42 Grand Cru chips (39 distinct, three shared between two villages); a profile without Premiers Crus shows the "No Premier Cru" line; the lookup finds "Les Clos" and "Pouilly".
- iPhone-size screenshots of every changed section are checked in light and dark, English and Chinese.

## 5. Shipping

`npm run bump-sw` (cache becomes wfg-v6), full local test run, then one squashed commit on `main`. Step-by-step history stays in a local-only tag `round-4-history`.
