# Gary's Wine Field Guide — Round 3 design: Burgundy villages

Date: 2026-11-28
Status: approved in brainstorming; awaiting spec review
Builds on: rounds 1–2. It keeps the same site, style, bilingual rules, accessibility and offline conventions, and the guide data contract (`groups`, `items`, `ui` overrides, per-guide focus). This document only states what is new or different.

## 1. Goal and scope

The bottom-bar **Burgundy** tab goes live. It is a deep dive into the **Côte d'Or**: 14 village stations from north to south, all 32 Côte d'Or Grands Crus, 3–5 key Premiers Crus per village, a lookup box for names seen on a wine list, a village radar with a Reds | Whites switch, and village profiles.

**In scope:**
- the lookup
- the slope section: a cross-section diagram and the metro line
- the village radar
- village profiles
- "Go deeper" links from the Reds Burgundy profile and the Whites Chablis and Côte de Beaune profiles
- tests and publishing

**Out of scope:**
- Chablis, the Côte Chalonnaise and the Mâconnais
- geographic maps, prices and vintage charts
- the tasting log (round 4)

**Constraint:** Reds and Whites must look and behave exactly as before, apart from the three "Go deeper" links (§7.1).

## 2. Page structure

| # | Section (id) | Content |
|---|---|---|
| — | Lookup (pinned under the title) | Combobox over villages, Grands Crus and Premiers Crus (§4.1) |
| 01 | The slope (`slope`) | Hill cross-section diagram, then the north → south metro line of 14 villages, split into Côte de Nuits and Côte de Beaune. Village chips below. |
| 02 | Compare villages (`radar`) | Radar and difference strip with a **Reds \| Whites** switch, presets and village chips |
| 03 | Village profiles (`villages`) | One expandable card per village (§3.5) |

Section tabs: Slope · Compare · Villages (中文: 坡地 · 比較 · 村莊). There is a caveat footer, as in the other guides.

### 2.1 Cross-section ("why the middle of the slope wins")

This is a hand-drawn SVG of an east-facing hillside, west on the left and east on the right. From the top down it is labelled:
- Hautes-Côtes / forest and limestone
- Premier Cru
- **Grand Cru**, mid-slope and emphasised
- Premier Cru
- Village
- Bourgogne, on the flat plain

There are axis notes for west and east (Saône plain). A callout explains: mid-slope sites get the best drainage, morning sun and thin soils over limestone and marl, while the flat land below is richer and wetter, so wines from there are simpler. It is a schematic, not to scale; a note says so. It has a hidden text description.

### 2.2 Metro line

The line is a real ordered list (`<ol>`) with a vertical rule.
- **Station content:**
  - the village name, plus its 中文 name in 中文 mode
  - a colour dot: red, white, or split for both
  - a one-line character
  - Grand Cru chips; shared Grands Crus carry a "shared" mark
  - in 中文 mode, the Grand Cru chips add their Chinese gloss where one exists
- **Taps:** tapping a station opens the detail card with the village summary and an "Open profile →" link. Tapping a Grand Cru chip opens the detail card with that Grand Cru's one-liner, colour and village, and the same link.
- **Dividers:** "Côte de Nuits" before Gevrey and "Côte de Beaune" before Aloxe-Corton.
- **Legend:** a legend for the colour dots, with the words red, white, and red & white.

### 2.3 Colours

- **Wine-colour dots** (identity = what the village is known for): red `#9b2f3b`, white `#9a7614`, both = a half-and-half dot. They are always paired with the legend and the words, never colour alone. Each must reach ≥ 3:1 against the light and dark paper (checked with the validator's contrast check; adjust lightness in dark mode if needed).
- **Radar:** with 12 red villages, per-village identity hues cannot pass the colour-blind check. The radar therefore colours by **role**, not by village: the first village uses `--c-barolo` and the second `--c-bordeaux`, already validated as a pair in light and dark. Solid vs dashed outlines and filled vs hollow vertices stay. Village names carry the identity; the title shows `● A vs ○ B`.

## 3. Content

### 3.1 Villages (items), north → south

| id | Village | 中文 | Side | Known for | Character (EN) |
|---|---|---|---|---|---|
| gevrey | Gevrey-Chambertin | 哲維瑞-香貝丹 | nuits | red | Power, dark fruit, iron |
| morey | Morey-Saint-Denis | 莫瑞-聖丹尼 | nuits | red | The bridge: Gevrey's frame, Chambolle's perfume |
| chambolle | Chambolle-Musigny | 香波-蜜思妮 | nuits | red | Lace and perfume |
| vougeot | Vougeot | 梧玖 | nuits | red | One great walled vineyard, uneven by plot |
| vosne | Vosne-Romanée (with Flagey-Échézeaux) | 馮內-侯馬內 | nuits | red | Silk, spice, the summit |
| nuits | Nuits-Saint-Georges | 夜-聖喬治 | nuits | red | Earthy, firm, sturdy |
| aloxe | Aloxe-Corton (with Ladoix, Pernand-Vergelesses) | 阿羅斯-高登 | beaune | both | A broad hill: firm reds, grand whites |
| beaune | Beaune | 伯恩 | beaune | red (some white) | Supple, the merchants' town, good value |
| pommard | Pommard | 玻瑪 | beaune | red | Sturdy, tannic, rustic |
| volnay | Volnay | 渥爾內 | beaune | red | The Côte de Beaune's most delicate red |
| meursault | Meursault | 梅索 | beaune | white | Nutty, rich, buttery |
| puligny | Puligny-Montrachet | 普里尼-蒙哈榭 | beaune | white | Tense, floral, mineral |
| chassagne | Chassagne-Montrachet | 夏山-蒙哈榭 | beaune | both | Fuller whites, earthy reds |
| santenay | Santenay | 松特內 | beaune | red | Rustic, firm, value |

Each village also needs a ZH character line, a persona-style summary for the detail card, and its profile. Groups are the two sides (`nuits`, `beaune`); every item's mark is `dot`.

### 3.2 Grands Crus (all 32 of the Côte d'Or)

| Village | Grand Cru | Colour |
|---|---|---|
| gevrey | Chambertin; Chambertin-Clos de Bèze; Chapelle-Chambertin; Charmes-Chambertin; Mazoyères-Chambertin; Griotte-Chambertin; Latricières-Chambertin; Mazis-Chambertin; Ruchottes-Chambertin | red |
| morey | Clos de la Roche; Clos Saint-Denis; Clos des Lambrays; Clos de Tart | red |
| chambolle | Musigny (red; a little white); Bonnes-Mares (mostly Chambolle, partly Morey: shared) | red |
| vougeot | Clos de Vougeot | red |
| vosne | Romanée-Conti; La Romanée; La Tâche; Richebourg; Romanée-Saint-Vivant; La Grande Rue; Échézeaux; Grands-Échézeaux (Flagey) | red |
| aloxe | Corton (red; some white); Corton-Charlemagne (white); Charlemagne (white, rarely used) | red/white |
| puligny | Montrachet (shared with chassagne); Bâtard-Montrachet (shared with chassagne); Chevalier-Montrachet; Bienvenues-Bâtard-Montrachet | white |
| chassagne | Criots-Bâtard-Montrachet; plus shared Montrachet, Bâtard-Montrachet | white |

Counting each name once gives exactly 32. Data model: each Grand Cru has `{ id, name, zh?, villages: [ids], colour, note: {en, zh} }`, and shared ones list both villages. Chinese glosses are used where an established one exists (e.g. 香貝丹 Chambertin, 蜜思妮 Musigny, 李奇堡 Richebourg, 塔須 La Tâche, 侯馬內-康帝 Romanée-Conti, 梧玖莊園 Clos de Vougeot, 高登 Corton, 高登-查理曼 Corton-Charlemagne, 蒙哈榭 Montrachet); otherwise the French name only.

### 3.3 Premiers Crus (3–5 per village, each with a one-line note)

| Village | Premiers Crus |
|---|---|
| gevrey | Clos Saint-Jacques; Lavaux Saint-Jacques; Les Cazetiers; Combe aux Moines |
| morey | Les Ruchots; Clos de la Bussière; Les Monts Luisants; Les Millandes |
| chambolle | Les Amoureuses; Les Charmes; Les Fuées; Les Cras; Les Sentiers |
| vougeot | Les Petits Vougeots; Le Clos Blanc (white); Les Cras |
| vosne | Aux Malconsorts; Les Suchots; Cros Parantoux; Les Beaux Monts; Aux Brûlées |
| nuits | Les Saint-Georges; Les Vaucrains; Les Cailles; Aux Boudots; Les Perrières |
| aloxe | Les Fournières; Les Vercots; Île des Vergelesses (Pernand) |
| beaune | Les Grèves; Clos des Mouches (red and white); Les Bressandes; Les Teurons; Les Cent Vignes |
| pommard | Les Rugiens; Les Grands Épenots; Clos des Épeneaux; Les Pézerolles |
| volnay | Clos des Chênes; Les Caillerets; Taillepieds; Santenots (in Meursault, sold as Volnay); Clos des Ducs |
| meursault | Les Perrières; Les Genevrières; Les Charmes; Les Gouttes d'Or; Le Poruzot |
| puligny | Les Pucelles; Les Combettes; Les Folatières; Le Cailleret; La Truffière |
| chassagne | Les Caillerets; La Romanée; Morgeot (red and white); Les Ruchottes |
| santenay | Les Gravières; Clos Tavannes; La Comme |

These names deliberately repeat across villages (Les Perrières, Les Charmes, Les Cras, Caillerets/Le Cailleret, La Romanée, and the Grand Cru Charmes-Chambertin), so the lookup must show them per village. Every list is fact-checked during implementation; a name that turns out not to be a Premier Cru is replaced, not kept.

### 3.4 Radar scores (illustrative 1–5 heuristics, not measurements)

**Reds axes (id · EN · ZH):**
1. power · Power · 力量
2. tannin · Tannin · 單寧
3. perfume · Perfume · 香氣
4. fruit · Fruit depth (red → dark) · 果實深度（紅→黑）
5. earth · Earth / savoury · 泥土／鹹鮮
6. silk · Silkiness · 絲滑
7. spice · Spice · 辛香
8. ageing · Age-worthiness · 陳年潛力

| Village | power | tannin | perfume | fruit | earth | silk | spice | ageing |
|---|---|---|---|---|---|---|---|---|
| gevrey | 5 | 4 | 3 | 4 | 4 | 3 | 4 | 5 |
| morey | 4 | 4 | 3 | 4 | 4 | 3 | 3 | 4 |
| chambolle | 2 | 2 | 5 | 2 | 2 | 5 | 2 | 4 |
| vougeot | 4 | 4 | 2 | 4 | 4 | 3 | 3 | 4 |
| vosne | 4 | 3 | 4 | 3 | 3 | 5 | 5 | 5 |
| nuits | 4 | 5 | 2 | 4 | 5 | 2 | 3 | 4 |
| aloxe (Corton) | 4 | 4 | 2 | 3 | 4 | 2 | 3 | 4 |
| beaune | 3 | 3 | 3 | 2 | 3 | 3 | 2 | 3 |
| pommard | 4 | 5 | 2 | 4 | 4 | 2 | 2 | 4 |
| volnay | 2 | 2 | 5 | 2 | 2 | 5 | 2 | 3 |
| chassagne (rouge) | 3 | 3 | 2 | 3 | 4 | 2 | 2 | 2 |
| santenay | 3 | 4 | 2 | 3 | 4 | 2 | 2 | 2 |

**Whites axes (id · EN · ZH):**
1. richness · Richness · 豐厚度
2. acidity · Acidity · 酸度
3. mineral · Minerality · 礦物感
4. oak · Oak / toast · 橡木／烘烤
5. nutty · Nutty / lees · 堅果／酒渣
6. lift · Citrus & floral lift · 柑橘與花香
7. power · Power · 力量
8. ageing · Age-worthiness · 陳年潛力

| Village | richness | acidity | mineral | oak | nutty | lift | power | ageing |
|---|---|---|---|---|---|---|---|---|
| aloxe (Corton-Charlemagne) | 4 | 4 | 5 | 3 | 3 | 3 | 5 | 5 |
| beaune (blanc) | 3 | 3 | 2 | 3 | 2 | 3 | 2 | 2 |
| meursault | 5 | 3 | 3 | 4 | 5 | 2 | 4 | 4 |
| puligny | 3 | 5 | 5 | 3 | 2 | 5 | 3 | 4 |
| chassagne | 4 | 4 | 3 | 3 | 3 | 4 | 4 | 4 |

The Reds side has 12 villages (all except meursault and puligny); the Whites side has these 5. `side` defaults to reds.

**Presets:**
- Reds: gevrey × chambolle (power vs perfume); pommard × volnay (neighbours, opposite characters); vosne × nuits (silk vs earth).
- Whites: meursault × puligny; puligny × chassagne.

Default pairs: gevrey × chambolle (reds) and meursault × puligny (whites).

### 3.5 Village profiles

Each profile has the following fields (`{ en, zh }` unless noted):
- character (2–3 sentences)
- Grands Crus (names; one-liners come from §3.2 data)
- Premiers Crus (from §3.3, with their notes)
- soil & site
- label tips (term + meaning, ≥ 2; e.g. "Gevrey-Chambertin = village level; the hyphenated suffix is the village's most famous vineyard", "Chambertin-Clos de Bèze may be sold as Chambertin")
- drinking window (village / 1er / GC)
- producers to know (≥ 4, starting points, not a ranking)
- value picks (≥ 2; e.g. Marsannay or Fixin for Gevrey lovers, Saint-Aubin for Puligny lovers, Monthelie for Volnay)
- food (≥ 3)
- optional notes

Required facts include:
- **Vougeot:** Clos de Vougeot's ~50 ha are split among roughly 80 owners, and quality depends on the plot (upper vs lower).
- **Vosne:** Échézeaux and Grands-Échézeaux are in Flagey-Échézeaux and sold under Vosne at village level.
- **Volnay:** Santenots lies in Meursault and is sold as Volnay for reds.
- **Aloxe:** Corton is the Côte de Beaune's only red Grand Cru; Corton-Charlemagne is shared with Ladoix and Pernand.
- **Puligny/Chassagne:** Montrachet and Bâtard-Montrachet straddle both villages.
- **Morey:** Clos de Tart and Clos des Lambrays are (near-)monopoles.
- **Nuits:** no Grands Crus; Les Saint-Georges is the candidate most often named.

### 3.6 Links from earlier guides

The Reds `burgundy` profile and the Whites `chablis` and `cote-de-beaune` profiles gain one note-like link: "Go deeper: Burgundy villages →" / 「深入了解：勃根地村莊 →」, linking to `#/burgundy` (Chablis links to `#/burgundy`, with a note that Chablis itself is covered in Whites). These sit inside the expandable profile body, so the collapsed Reds and Whites screenshot baselines don't change.

## 4. Interaction

### 4.1 Lookup

- **Behaviour:** an ARIA combobox (`role="combobox"` with a `listbox`) that shows up to 8 suggestions as you type, from 2 characters.
- **Normalisation:** lowercase; strip accents (NFD, drop combining marks); treat hyphens, apostrophes and repeated spaces as one space. Every typed word must be a prefix of some word in the name, in any order; articles are kept, not stripped. So "clos de beze" matches "Chambertin-Clos de Bèze", "amour" matches "Les Amoureuses", and "batard" matches all three Bâtard names.
- **Chinese:** matches the ZH name or gloss by substring.
- **Result rows:** name, level (Grand Cru / Premier Cru / Village), and village. A name present in several villages appears once per village.
- **Ranking:** exact name match, then name-starts-with, then other prefix matches; within ties Grand Cru > Premier Cru > Village, then north → south.
- **Keys:** Up/Down move, Enter picks, Escape closes.
- **Picking a result:**
  - scrolls to the village's station in §2.2 and opens the detail card for the picked entry
  - focus moves into the card; closing it returns focus to the input
  - the lookup does not change the shared focus
- **No match:** shows "No match — try part of the name" / 「找不到，請輸入名稱的一部分」.
- **Data:** the search index is built in the browser from the data at load time; it is pure and unit-tested in Node.

### 4.2 Focus, switch, URL

- **Focus:** per guide, as before: `wfg.focus.burgundy`, URL `#/burgundy?focus=gevrey,chambolle`. Village chips appear under the slope section and the radar.
- **Reds | Whites switch:** a two-button segmented control (`aria-pressed`). The side is kept in the URL as `side=whites` (absent = reds) and in storage (`wfg.side.burgundy`). The URL wins.
- **Radar pair:** the radar compares the first two focused villages that exist on the current side. If a focused village has no wine on that side, it is skipped and a note says so: "Meursault has no red on this chart" / 「梅索不在紅酒比較中」. If fewer than two remain, the side's default pair fills in, as Reds does today.
- **Slope line:** focused villages are highlighted and the others fade, as with the compass.

### 4.3 Detail card

This is the existing detail card, extended to show a village, a Grand Cru or a Premier Cru:
- a title
- a kicker (level · village · colour)
- the one-liner
- for a village: its character, plus "Open profile →"

## 5. Accessibility, i18n, offline

The round 1–2 rules are unchanged:
- EN default, 中文 toggle
- 44 px targets
- focus kept across rebuilds (`data-key`)
- text alternatives
- AA text contrast
- no third-party requests
- offline after the first visit

Round 3 adds:
- The metro line is an `<ol>`.
- Grand Cru chips are buttons.
- The cross-section has a text alternative.
- The lookup follows the ARIA combobox pattern.

New files are added to `ASSETS`, and `npm run bump-sw` moves the cache to `wfg-v4` on publish.

## 6. Data model sketch

```js
export const burgundy = {
  id: "burgundy",
  title: { en: "Burgundy, village by village", zh: "勃根地，一村一味" },
  groups: [ { id: "nuits", name: { en: "Côte de Nuits", zh: "夜丘" } }, { id: "beaune", name: { en: "Côte de Beaune", zh: "伯恩丘" } } ],
  items: [ { id: "gevrey", name: "Gevrey-Chambertin", short: "Gevrey", zhName: "哲維瑞-香貝丹", group: "nuits", mark: "dot",
             known: "red" | "white" | "both", character: {en, zh}, persona: {en, zh},
             radar: { reds?: [8], whites?: [8] }, profile }, … ],
  grandsCrus: [ { id, name, zh?, villages: ["puligny", "chassagne"], colour: "red" | "white" | "both", note: {en, zh} }, … ],
  premiersCrus: [ { id, name, village, colour, note: {en, zh} }, … ],
  sides: { reds: { axes: [8], presets, default }, whites: { axes: [8], presets, default } },
  crossSection: { bands: [ { id, label: {en, zh} } ], callout: {en, zh}, note: {en, zh} },
  sections, ui, caveat,
};
```

The page uses its own view (`js/views/villages.js`), reusing the radar (generalised to take `axes` and a per-item vector getter for the current side), the difference strip, chips, focus bar, detail card and profiles. New modules: `js/charts/crosssection.js`, `js/charts/slopeline.js`, `js/ui/lookup.js`, `js/search.js` (pure index and matching).

## 7. Testing and acceptance

### 7.1 Regression guard
- Before any change: record Whites visual baselines (`toHaveScreenshot`, 375 px, light and dark, each section), alongside the existing Reds baselines.
- All prior unit and browser tests and both sets of baselines must pass unchanged. The only planned visible change to Reds and Whites is the profile link, which sits inside collapsed profiles.

### 7.2 New tests
- **Data:**
  - every text is bilingual
  - 14 villages in north → south order
  - exactly 32 Grands Crus, each tied to real villages; shared ones (Bonnes-Mares, Montrachet, Bâtard-Montrachet) list both
  - 3–5 Premiers Crus per village
  - radar vectors of 8 values in 1–5 on exactly the sides listed in §3.4
  - presets and defaults reference villages on their side
  - profiles have every field, and the required facts in §3.5 are present
- **Search (unit):**
  - accent, hyphen and case folding
  - multi-word prefix matching ("clos de beze", "amour", "batard")
  - duplicate names return one row per village (Les Perrières → Meursault and Nuits; Les Charmes → Chambolle and Meursault; Caillerets → Volnay and Chassagne)
  - Chinese matching (香貝丹)
  - ranking order
  - limit of 8
- **Browser:**
  - the page renders: lookup, cross-section, 14 stations with Grand Cru chips, radar, 14 profiles
  - lookup paths: Grand Cru, Premier Cru, a duplicate name and a Chinese query each open the right card; keyboard operation; Escape returns focus
  - the switch changes axes and villages, the side persists in the URL and storage, and the skipped-village note appears
  - focus isolation from Reds and Whites
  - the Go-deeper links navigate
  - no overflow and no clipped or overlapping SVG labels at five widths, EN and ZH
  - targets ≥ 44 px
  - offline after one visit includes Burgundy

### 7.3 Acceptance criteria
1. The Burgundy tab is live with the lookup, the slope section (cross-section and line), compare, and 14 profiles.
2. Village, Grand Cru and Premier Cru data match §3.1–3.4 after fact-checking. Any fact-check changes are recorded in the plan.
3. The lookup finds every Grand Cru and Premier Cru by partial, accent-free or Chinese input.
4. English is the default and the 中文 text is complete.
5. There is no overflow or clipped labels at five widths, targets are ≥ 44 px, and text alternatives exist.
6. Reds and Whites are unchanged apart from the profile links: the baselines and all prior tests pass.
7. Offline works for all three guides. The site is published as `wfg-v4` and the live site is verified.

## Amendments (from implementation)

- Grand Cru and Premier Cru cards also link to their village's profile (a Grand Cru shared by two villages links to the one it was opened from).
- The Compare skip note reads "Not on this chart: {names}" (中文 equivalent in the guide's UI strings).
- The lookup shows up to 12 results, and "st" / "ste" also match "saint" / "sainte". Curly apostrophes fold like straight ones.
- The Reds | Whites side is kept in the section links (`?side=whites`) and re-synced from the URL on every same-page route (section link, typed URL, Back); a missing or invalid `side` is written back from the open side.
- Village chips show the village's wine-colour dot, as on the slope line.
