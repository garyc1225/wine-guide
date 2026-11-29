# Sensory knowledge layer — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add two things to the Reds and Whites "Sensory profile" sections:
- a live "What it adds up to" strip of traits derived from the two compared wines' scores, with reasons, visible formulas, food lines and caveats;
- a collapsed "How the dimensions work" explainer.

The Burgundy Compare section links to that explainer.

**Architecture:**
- Trait definitions and food rules live in each guide's data (`data/reds.js`, `data/whites.js`).
- A pure module, `js/traits.js`, computes them.
- `js/charts/traits.js` draws the strip from inside `js/charts/radar.js`, only when `data.traits` exists, so it always shows the radar's pair and never appears on the Burgundy radar.
- The explainer text lives in `data/sensory.js`; `js/ui/explainer.js` renders it as a second slot in the radar section.

**Tech Stack:** static site, plain ES modules, inline SVG, `node --test`, Playwright 1.65 (iPhone 13 / Chromium), version-atomic service worker.

**Spec:** `docs/plans/2026-11-29-wine-guide-sensory-knowledge-design.md`

---

## Ground rules for every task

- **Workspace:** work in the worktree `.worktrees/sensory` on branch `sensory`, never on `main`.
- **Identity:** `git config user.email` must print `garyc1225@gmail.com`; if it doesn't, stop and report.
- **History:** never `git commit --amend`, `reset`, `rebase`, `stash` or force-push. Fix-ups go in new commits.
- **Privacy:** never write the owner's employer's name or a work email in any file or commit message.
- **Tests before each commit:** run `npm run test:unit` and `npx playwright test`.
  - In Task 3 only, the four Reds and Whites `#radar is unchanged` baselines are expected to fail, because the strip changes that section. There, run `npx playwright test --grep-invert "#radar is unchanged"`.
  - All 16 other baselines must always pass.
  - Only Task 4 re-records the four `#radar` baselines, after review.
- **Service worker:** after adding or editing a site file (`css/`, `js/`, `data/`, `index.html`), list it in `ASSETS` in `sw.js` and run `npm run bump-sw -- --hash-only`. The real bump to `wfg-v5` happens in Task 5 only.
- **Text:** all user-visible text is `{ en, zh }`, in Traditional Chinese as used in Taiwan. Wine and place names stay in their original language.
- **Commit messages** end with a blank line, then: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`
- **Screenshots:**
  - Use `node .shot.mjs "<url>" <out.png> "<css selector>" [width] [light|dark]`. The helper is in the worktree root; don't commit it.
  - Serve this worktree with `python3 -m http.server 4173 --bind 127.0.0.1 &` if nothing is on :4173.
  - Save PNGs to `/tmp` and look at them with the Read tool.
- **Local runs:** many back-to-back full local runs can exhaust macOS ports, which shows up as `net::ERR_ADDRESS_INVALID` errors. If you see that, wait until `netstat -an -p tcp | grep -c TIME_WAIT` drops below 1000, then re-run. It isn't a code bug.

## File map

| File | Change | Task |
|---|---|---|
| `js/traits.js`, `tests/unit/traits.test.mjs` | new: pure trait, reason and food logic | 1 |
| `data/reds.js`, `data/whites.js` | add `traits`, `foodRules`, `exceptions` | 1 |
| `data/ui-strings.js` | `score.1–5`, `food.fallback`, `traits.*`, `explainer.*` | 1, 3, 4 |
| `data/sensory.js`, `tests/unit/data-sensory.test.mjs` | new: explainer content | 2 |
| `js/charts/traits.js`, `js/charts/radar.js`, `css/charts.css`, `tests/e2e/traits.spec.mjs` | the strip | 3 |
| `js/ui/explainer.js`, `js/views/guide.js`, `js/views/villages.js`, `css/layout.css`, `tests/e2e/explainer.spec.mjs` | explainer, Burgundy link, baselines | 4 |
| `README.md`, `sw.js` | docs, `wfg-v5`, publish | 5 |

---

### Task 1: Trait logic and data

**Files:**
- Create: `js/traits.js`, `tests/unit/traits.test.mjs`
- Modify: `data/reds.js`, `data/whites.js`, `data/ui-strings.js`, `sw.js` (ASSETS: add `"js/traits.js"` after `"js/sides.js"`)

**Data shapes** (added to each guide):

```js
traits: [ {
  id,                          // "age" | "young" | "fresh" | "elegance" | "weight" | "lift"
  label: { en, zh },
  formula: { en, zh },         // the formula in words
  mode: "mean" | "sum",        // mean = Σ(weight·v)/Σweight; sum = offset + Σ(weight·v)
  offset?: number,             // sum mode only
  only?: { axis, min },        // trait applies only when that axis ≥ min (else null)
  terms: [ { axis, weight?: number (default 1), invert?: true } | { max: [axis, …] } ],
  outcome: { high: { en, zh }, mid: { en, zh }, low: { en, zh } },   // value ≥ 4 → high; ≤ 2.5 → low
} ],
foodRules: [ { when: [ { axis, op: ">=" | "<=", value } ], any?: true, text: { en, zh } } ],
exceptions: [ { items: [ids], text: { en, zh } } ],
```

In this shape:
- `invert` means `6 − v`.
- `{ max: [...] }` takes the largest of those axes. For the reason line, that term counts as the axis that gave the maximum.
- Results are always clamped to the range 1–5.

- [ ] **Step 1: Write the failing tests** in `tests/unit/traits.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTraits, reasonFor, foodLine, exceptionsFor, round1 } from "../../js/traits.js";
import { reds } from "../../data/reds.js";
import { whites } from "../../data/whites.js";

const byId = (g) => Object.fromEntries(g.items.map((x) => [x.id, x]));
const R = byId(reds), W = byId(whites);
const vals = (g, it) => Object.fromEntries(computeTraits(g, it).map((t) => [t.id, t.value === null ? null : round1(t.value)]));
const en = { getLang: () => "en", t: (v) => (typeof v === "string" ? v : v.en), ui: (k) => k };

test("round1 rounds half up", () => {
  assert.equal(round1(4.75), 4.8);
  assert.equal(round1(2.25), 2.3);
  assert.equal(round1(1 + 2 / 3), 1.7);
});

test("reds trait values (spec §3.2)", () => {
  const want = {
    barolo: { age: 4.8, young: 1.7, fresh: 4, elegance: 2.8 },
    barbaresco: { age: 4.3, young: 2, fresh: 4, elegance: 3.5 },
    burgundy: { age: 3, young: 2.7, fresh: 4, elegance: 4.3 },
    "north-rhone": { age: 4, young: 2.3, fresh: 3.5, elegance: 2.5 },
    "south-rhone": { age: 3, young: 4, fresh: 1.5, elegance: 2.3 },
    bordeaux: { age: 4, young: 2.3, fresh: 3.5, elegance: 2.3 },
  };
  for (const [id, w] of Object.entries(want)) assert.deepEqual(vals(reds, R[id]), w, id);
  assert.deepEqual(reds.traits.map((t) => t.id), ["age", "young", "fresh", "elegance"]);
});

test("whites trait values (spec §3.3)", () => {
  const want = {
    chablis: [3.5, 4.5, 1.7, null], "cote-de-beaune": [3.5, 3, 4, null], sancerre: [3.5, 4.5, 1.7, null],
    chenin: [4, 4, 2.7, 5], pessac: [3.5, 3, 3.7, null], sauternes: [4, 2, 4.3, 1], condrieu: [3, 1.5, 3.7, null],
    "hermitage-blanc": [3.5, 2, 4, null], "mosel-kabinett": [4, 4, 1.7, 5], "riesling-gg": [4.5, 4, 2.7, null],
    gruner: [3.5, 4, 2, null], "austrian-riesling": [3.5, 3, 2.7, null], "jura-ouille": [3.5, 4, 2.3, null],
    "jura-voile": [4.5, 4, 2.3, null],
  };
  assert.deepEqual(whites.traits.map((t) => t.id), ["age", "fresh", "weight", "lift"]);
  for (const [id, [age, fresh, weight, lift]] of Object.entries(want)) assert.deepEqual(vals(whites, W[id]), { age, fresh, weight, lift }, id);
});

test("reasons name the terms that explain the value", () => {
  const age = reds.traits.find((t) => t.id === "age");
  assert.equal(reasonFor(reds, age, R.barolo, en), "very high acidity and very high tannin → built for decades");
  const young = reds.traits.find((t) => t.id === "young");
  // low value → the terms pulling it down
  assert.equal(reasonFor(reds, young, R.barolo, en), "very high tannin and very high acidity → needs years in bottle");
  const lift = whites.traits.find((t) => t.id === "lift");
  assert.equal(reasonFor(whites, lift, W.chablis, en), null);
  assert.match(reasonFor(whites, lift, W.sauternes, en), /sugar leads/);
});

test("food lines", () => {
  assert.match(foodLine(reds, R.barolo, en), /fatty red meat/);
  assert.match(foodLine(reds, R.burgundy, en), /fish/);
  assert.match(foodLine(whites, W["mosel-kabinett"], en), /spicy food/);
  assert.match(foodLine(whites, W["jura-voile"], en), /Comté/);
  assert.match(foodLine(whites, W["cote-de-beaune"], en), /cream sauces/);
});

test("exceptions only for the pair that contains them", () => {
  assert.equal(exceptionsFor(reds, [R.barolo, R.bordeaux]).length, 0);
  assert.equal(exceptionsFor(reds, [R.barolo, R.burgundy]).length, 1);
  assert.equal(exceptionsFor(whites, [W.sancerre, W.chablis]).length, 1);
  assert.equal(exceptionsFor(whites, [W.chablis, W.gruner]).length, 0);
});

test("trait, food and exception texts are bilingual", () => {
  const isBi = (v) => v && v.en?.trim() && v.zh?.trim();
  for (const g of [reds, whites]) {
    for (const t of g.traits) {
      assert.ok(isBi(t.label) && isBi(t.formula), t.id);
      ["high", "mid", "low"].forEach((k) => assert.ok(isBi(t.outcome[k]), `${t.id}.${k}`));
      t.terms.forEach((x) => (x.max ?? [x.axis]).forEach((a) => assert.ok(g.radarAxes.some((ax) => ax.id === a), a)));
    }
    g.foodRules.forEach((r) => assert.ok(isBi(r.text)));
    g.exceptions.forEach((e) => { assert.ok(isBi(e.text)); e.items.forEach((id) => assert.ok(g.items.some((x) => x.id === id), id)); });
  }
});
```

Run `npm run test:unit`. It should FAIL (module not found).

- [ ] **Step 2: Implement `js/traits.js`.**

```js
// Derived traits from a wine's radar scores (rules of thumb, shown with their formulas).
// Definitions live in each guide's data: traits, foodRules, exceptions.

export const round1 = (v) => Math.round(v * 10 + 1e-9) / 10;
const clamp = (v) => Math.min(5, Math.max(1, v));

function axisValue(guide, item, axis) {
  return item.radar[guide.radarAxes.findIndex((a) => a.id === axis)];
}

// Each term's contribution: { axis, raw, value, weight }.
function contributions(guide, trait, item) {
  return trait.terms.map((term) => {
    if (term.max) {
      const best = term.max.map((axis) => ({ axis, raw: axisValue(guide, item, axis) })).sort((x, y) => y.raw - x.raw)[0];
      return { axis: best.axis, raw: best.raw, value: best.raw, weight: 1 };
    }
    const raw = axisValue(guide, item, term.axis);
    return { axis: term.axis, raw, value: term.invert ? 6 - raw : raw, weight: term.weight ?? 1 };
  });
}

export function traitValue(guide, trait, item) {
  if (trait.only && axisValue(guide, item, trait.only.axis) < trait.only.min) return null;
  const c = contributions(guide, trait, item);
  if (trait.mode === "sum") return clamp((trait.offset ?? 0) + c.reduce((s, x) => s + x.weight * x.value, 0));
  return clamp(c.reduce((s, x) => s + x.weight * x.value, 0) / c.reduce((s, x) => s + x.weight, 0));
}

export function computeTraits(guide, item) {
  return guide.traits.map((t) => ({ id: t.id, value: traitValue(guide, t, item) }));
}

const band = (v) => (v >= 4 ? "high" : v <= 2.5 ? "low" : "mid");

// "very high acidity and very high tannin → built for decades".
// Picks the two terms that pull hardest in the value's direction (low value → lowest terms).
export function reasonFor(guide, trait, item, i18n) {
  const v = traitValue(guide, trait, item);
  if (v === null) return null;
  const b = band(v);
  const c = contributions(guide, trait, item).map((x, i) => ({ ...x, i, pull: x.weight * x.value }));
  const sorted = [...c].sort((x, y) => (b === "low" ? x.pull - y.pull : y.pull - x.pull) || x.i - y.i);
  const seen = new Set();
  const top = sorted.filter((x) => !seen.has(x.axis) && seen.add(x.axis)).slice(0, 2);
  const label = (axis) => i18n.t(guide.radarAxes.find((a) => a.id === axis).label);
  const zh = i18n.getLang() === "zh";
  const word = (raw) => i18n.ui(`score.${raw}`);
  const parts = top.map((x) => (zh ? `${label(x.axis)}${word(x.raw)}` : `${word(x.raw)} ${label(x.axis).toLowerCase()}`));
  return `${parts.join(zh ? "、" : " and ")} → ${i18n.t(trait.outcome[b])}`;
}

export function foodLine(guide, item, i18n) {
  const hit = (c) => {
    const v = axisValue(guide, item, c.axis);
    return c.op === "<=" ? v <= c.value : v >= c.value;
  };
  const texts = guide.foodRules.filter((r) => (r.any ? r.when.some(hit) : r.when.every(hit))).map((r) => i18n.t(r.text));
  return texts.length ? texts.join(i18n.getLang() === "zh" ? "；" : "; ") : i18n.ui("food.fallback");
}

export function exceptionsFor(guide, items) {
  const ids = items.map((x) => x.id);
  return guide.exceptions.filter((e) => e.items.some((id) => ids.includes(id)));
}
```

Check against the tests:
- Barolo "age": the contributions are tannin 5, acidity 2×5 = 10 and body 4. The value 4.75 falls in the high band, so the reason takes the two largest pulls: acidity (10), then tannin (5). That gives "very high acidity and very high tannin → built for decades" ✓.
- Barolo "young": the contributions are ripeness 3, inverted tannin 1 and inverted acidity 1. The value 1.67 falls in the low band, so the reason takes the two smallest pulls in term order: tannin, then acidity. The words describe the raw scores (5 means "very high"), giving "very high tannin and very high acidity → needs years in bottle" ✓.
- Axis labels are lowercased in English, which is why the test strings say "acidity" and "tannin".

- [ ] **Step 3: Add the data.** Put this in `data/reds.js` (inside `export const reds = {`, after `radarAxes`):

```js
  traits: [
    { id: "age", label: { en: "Built to age", zh: "陳年潛力" }, mode: "mean",
      terms: [{ axis: "tannin" }, { axis: "acidity", weight: 2 }, { axis: "body" }],
      formula: { en: "(tannin + 2 × acidity + body) ÷ 4", zh: "（單寧 ＋ 2 × 酸度 ＋ 酒體）÷ 4" },
      outcome: { high: { en: "built for decades", zh: "可陳放數十年" }, mid: { en: "ages for a decade or so", zh: "約可陳放十年" }, low: { en: "best within a few years", zh: "宜於數年內飲用" } } },
    { id: "young", label: { en: "Drink young", zh: "適合年輕飲用" }, mode: "mean",
      terms: [{ axis: "ripeness" }, { axis: "tannin", invert: true }, { axis: "acidity", invert: true }],
      formula: { en: "(ripeness + (6 − tannin) + (6 − acidity)) ÷ 3", zh: "（成熟度 ＋（6 − 單寧）＋（6 − 酸度））÷ 3" },
      outcome: { high: { en: "open and generous young", zh: "年輕即開放迷人" }, mid: { en: "approachable after a few years", zh: "數年後較易親近" }, low: { en: "needs years in bottle", zh: "需要多年瓶中陳年" } } },
    { id: "fresh", label: { en: "Freshness", zh: "清新度" }, mode: "mean",
      terms: [{ axis: "acidity" }, { axis: "ripeness", invert: true }],
      formula: { en: "(acidity + (6 − ripeness)) ÷ 2", zh: "（酸度 ＋（6 − 成熟度））÷ 2" },
      outcome: { high: { en: "lively and fresh", zh: "活潑清新" }, mid: { en: "balanced", zh: "均衡" }, low: { en: "rich, warm and soft", zh: "豐潤、溫暖、柔和" } } },
    { id: "elegance", label: { en: "Elegance (vs power)", zh: "優雅（相對於力量）" }, mode: "mean",
      terms: [{ axis: "finesse" }, { axis: "floral" }, { axis: "body", invert: true }, { axis: "tannin", invert: true }],
      formula: { en: "(finesse + floral + (6 − body) + (6 − tannin)) ÷ 4", zh: "（細膩度 ＋ 花香 ＋（6 − 酒體）＋（6 − 單寧））÷ 4" },
      outcome: { high: { en: "graceful and perfumed", zh: "優雅芬芳" }, mid: { en: "poised between grace and power", zh: "介於優雅與力量之間" }, low: { en: "powerful and firm", zh: "強勁結實" } } },
  ],
  foodRules: [
    { when: [{ axis: "tannin", op: ">=", value: 4 }], text: { en: "fatty red meat and hard cheese (tannin binds fat and protein)", zh: "油脂豐富的紅肉與硬質乳酪（單寧與油脂、蛋白質結合）" } },
    { when: [{ axis: "acidity", op: ">=", value: 4 }], text: { en: "cuts rich, fatty dishes; works with tomato", zh: "能化解油膩菜餚，也適合番茄料理" } },
    { when: [{ axis: "tannin", op: "<=", value: 2 }], text: { en: "light enough for fish and poultry", zh: "夠輕盈，可搭魚與禽肉" } },
    { when: [{ axis: "earth", op: ">=", value: 4 }], text: { en: "mushrooms, truffle, game", zh: "菇類、松露、野味" } },
    { when: [{ axis: "spice", op: ">=", value: 4 }], text: { en: "grilled, peppery or smoky food", zh: "燒烤、胡椒或煙燻料理" } },
    { when: [{ axis: "body", op: ">=", value: 5 }], text: { en: "braises and stews", zh: "燉煮料理" } },
  ],
  exceptions: [
    { items: ["burgundy"], text: { en: "Grand Cru Burgundy ages for decades on acidity and concentration; the score reflects typical village wine.", zh: "特級園勃根地憑酸度與濃縮度可陳放數十年；此分數反映一般村莊級酒款。" } },
  ],
```

Then put this in `data/whites.js` (after `radarAxes`):

```js
  traits: [
    { id: "age", label: { en: "Built to age", zh: "陳年潛力" }, mode: "mean",
      terms: [{ axis: "acidity" }, { max: ["body", "sweetness", "oxidative"] }],
      formula: { en: "(acidity + the highest of body, sweetness, oxidative) ÷ 2", zh: "（酸度 ＋ 酒體、甜度、氧化三者中最高者）÷ 2" },
      outcome: { high: { en: "ages well for many years", zh: "可陳放多年" }, mid: { en: "keeps a few years", zh: "可存放數年" }, low: { en: "drink young", zh: "宜年輕飲用" } } },
    { id: "fresh", label: { en: "Freshness", zh: "清新度" }, mode: "mean",
      terms: [{ axis: "acidity" }, { axis: "ripeness", invert: true }],
      formula: { en: "(acidity + (6 − ripeness)) ÷ 2", zh: "（酸度 ＋（6 − 成熟度））÷ 2" },
      outcome: { high: { en: "zesty and fresh", zh: "爽脆清新" }, mid: { en: "balanced", zh: "均衡" }, low: { en: "broad and soft", zh: "寬厚柔和" } } },
    { id: "weight", label: { en: "Weight & texture", zh: "重量與質地" }, mode: "mean",
      terms: [{ axis: "body" }, { axis: "ripeness" }, { axis: "oak" }],
      formula: { en: "(body + ripeness + oak) ÷ 3", zh: "（酒體 ＋ 成熟度 ＋ 橡木）÷ 3" },
      outcome: { high: { en: "rich and full", zh: "豐厚飽滿" }, mid: { en: "medium weight", zh: "中等重量" }, low: { en: "light and delicate", zh: "輕盈細緻" } } },
    { id: "lift", label: { en: "Acid lift over sugar", zh: "酸度對甜度的提振" }, mode: "sum", offset: 3,
      only: { axis: "sweetness", min: 2 },
      terms: [{ axis: "acidity" }, { axis: "sweetness", weight: -1 }],
      formula: { en: "3 + acidity − sweetness (only for off-dry and sweet wines)", zh: "3 ＋ 酸度 − 甜度（僅適用於微甜與甜酒）" },
      outcome: { high: { en: "sweetness kept lively by acidity", zh: "酸度讓甜味保持活潑" }, mid: { en: "sweet but balanced", zh: "甜而均衡" }, low: { en: "sugar leads: rich and unctuous; serve cool", zh: "甜度主導：豐厚圓潤，宜冰涼飲用" } } },
  ],
  foodRules: [
    { when: [{ axis: "acidity", op: ">=", value: 4 }], text: { en: "oysters; salty, fried or buttery dishes", zh: "生蠔；鹹、炸或奶油料理" } },
    { any: true, when: [{ axis: "body", op: ">=", value: 4 }, { axis: "oak", op: ">=", value: 4 }], text: { en: "cream sauces, roast poultry, lobster", zh: "奶油醬汁、烤禽肉、龍蝦" } },
    { when: [{ axis: "sweetness", op: ">=", value: 3 }], text: { en: "spicy food, blue cheese, fruit desserts", zh: "辛辣料理、藍紋乳酪、水果甜點" } },
    { when: [{ axis: "oxidative", op: ">=", value: 4 }], text: { en: "aged Comté, walnuts, curry", zh: "陳年 Comté 乳酪、核桃、咖哩" } },
    { when: [{ axis: "mineral", op: ">=", value: 4 }], text: { en: "shellfish", zh: "貝類海鮮" } },
  ],
  exceptions: [
    { items: ["sancerre", "hermitage-blanc"], text: { en: "Most Sancerre is best young; Hermitage blanc can age for decades despite low acidity.", zh: "多數松塞爾宜年輕飲用；艾米達吉白酒雖酸度低，卻可陳放數十年。" } },
  ],
```

Add these to `data/ui-strings.js` after `"matrix.showAll"`:

```js
  "score.1": { en: "very low", zh: "很低" },
  "score.2": { en: "low", zh: "低" },
  "score.3": { en: "medium", zh: "中等" },
  "score.4": { en: "high", zh: "高" },
  "score.5": { en: "very high", zh: "很高" },
  "food.fallback": { en: "versatile at the table", zh: "百搭" },
```

**Note on the reds' axis label:** the `finesse` axis is labelled "Texture finesse" / 質地細膩度 in `data/reds.js`. The formula text uses 細膩度, which is fine because it's free text.

- [ ] **Step 4: Run the tests.** Run `npm run test:unit` and expect PASS. The existing data tests (`data-reds`, `data-whites`, `guides`) must also pass. Their bilingual walk now visits the new texts, and the `formula` and `outcome` values are all bilingual.

- [ ] **Step 5: Update assets and commit.**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add js/traits.js data/reds.js data/whites.js data/ui-strings.js sw.js tests/unit/traits.test.mjs
git commit -m "feat: derived sensory traits (age, freshness, elegance, weight, acid lift) with food rules"
```

---

### Task 2: Explainer content — `data/sensory.js`

**Files:**
- Create: `data/sensory.js`, `tests/unit/data-sensory.test.mjs`
- Modify: `sw.js` (ASSETS: add `"data/sensory.js"` after `"data/burgundy-profiles.js"`)

This is a content task. Write accurately, from established wine-education knowledge (the WSET systematic approach to tasting; *The Oxford Companion to Wine*). Keep it short and concrete, because it's read on a phone. The ZH must be natural Taiwanese usage.

- [ ] **Step 1: Write the failing test** in `tests/unit/data-sensory.test.mjs`:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { sensory } from "../../data/sensory.js";
import { reds } from "../../data/reds.js";
import { whites } from "../../data/whites.js";

const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const G = { reds, whites };

test("an axis card for every radar axis of each guide, each with what/from/does", () => {
  for (const [id, g] of Object.entries(G)) {
    assert.deepEqual(Object.keys(sensory.axes[id]), g.radarAxes.map((a) => a.id), id);
    for (const [axis, card] of Object.entries(sensory.axes[id])) {
      ["what", "from", "does"].forEach((k) => assert.ok(isBi(card[k]), `${id}.${axis}.${k}`));
    }
  }
});

test("eight interaction rules, each with examples that exist", () => {
  assert.equal(sensory.interactions.length, 8);
  for (const r of sensory.interactions) {
    assert.ok(isBi(r.text), r.id);
    assert.ok(r.examples.length >= 1, r.id);
    r.examples.forEach(({ guide, id }) => assert.ok(G[guide].items.some((x) => x.id === id), `${r.id}: ${guide}/${id}`));
  }
});

test("balance passage and the minerality caveat", () => {
  assert.ok(isBi(sensory.balance));
  assert.match(sensory.balance.en, /balance/i);
  assert.match(sensory.balance.en, /length/i);
  assert.match(sensory.axes.whites.mineral.what.en + sensory.axes.whites.mineral.from.en, /impression|debated|contested/i);
  assert.doesNotMatch(JSON.stringify(sensory.axes.whites.mineral.en ?? ""), /taste the soil/i);
});
```

Run `npm run test:unit`. It should FAIL.

- [ ] **Step 2: Write `data/sensory.js`.** Use this shape, and follow the content outline in spec §4.1–4.3.

```js
// "How the dimensions work": what each radar axis does, how they interact, and balance.
// Written from standard wine-education frameworks (WSET systematic approach; Oxford Companion to Wine).
export const sensory = {
  axes: {
    reds: {
      tannin: { what: { en, zh }, from: { en, zh }, does: { en, zh } },
      // … acidity, body, ripeness, floral, earth, finesse, spice — in data/reds.js radarAxes order
    },
    whites: {
      // acidity, body, sweetness, aromatic, ripeness, oak, mineral, oxidative — in data/whites.js radarAxes order
    },
  },
  interactions: [
    { id: "acid-tannin", text: { en, zh }, examples: [{ guide: "reds", id: "barolo" }] },
    // 8 in total, per spec §4.2, in that order:
    // acid-tannin, fruit-softens-tannin, sugar-needs-acid, body-not-fruit, oak, alcohol-heat, perfume-complexity, age
  ],
  balance: { en, zh },
};
```

Write each field as one or two sentences. Here is a model card to follow:

```js
tannin: {
  what: { en: "The drying, gripping feel on your gums and tongue.", zh: "牙齦與舌面上乾澀、抓口的感覺。" },
  from: { en: "Grape skins, seeds and stems, plus new oak barrels.", zh: "來自葡萄皮、籽與梗，以及新橡木桶。" },
  does: { en: "Gives structure and helps a red age; it softens over time and loves fat and protein, which is why tannic reds suit steak.", zh: "賦予結構、幫助紅酒陳年；會隨時間柔化，與油脂和蛋白質特別合拍，這也是單寧重的紅酒適合牛排的原因。" },
},
```

Use these examples for the 8 rules:

| Rule | Examples |
|---|---|
| acid-tannin | reds/barolo |
| fruit-softens-tannin | reds/south-rhone |
| sugar-needs-acid | whites/mosel-kabinett, whites/sauternes |
| body-not-fruit | whites/mosel-kabinett |
| oak | whites/cote-de-beaune, whites/pessac |
| alcohol-heat | whites/condrieu |
| perfume-complexity | reds/burgundy, reds/north-rhone |
| age | reds/barolo, whites/jura-voile |

Rules for the minerality card:
- Describe "mineral / saline" as a tasting impression whose cause is debated.
- Link it to high acidity, reductive winemaking and site.
- Explicitly say it isn't soil dissolved into the wine.

- [ ] **Step 3: Run the tests.** Run `npm run test:unit` and expect PASS.

- [ ] **Step 4: Update assets and commit.**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add data/sensory.js sw.js tests/unit/data-sensory.test.mjs
git commit -m "content: sensory explainer (axes, interactions, balance)"
```

- [ ] **Step 5 (controller): fact-check** `data/sensory.js` and the trait outcome and food texts from Task 1.

---
### Task 3: The "What it adds up to" strip

**Files:**
- Create: `js/charts/traits.js`, `tests/e2e/traits.spec.mjs`
- Modify: `js/charts/radar.js`, `css/charts.css`, `data/ui-strings.js`, `sw.js` (ASSETS: add `"js/charts/traits.js"` after `"js/charts/diffstrip.js"`)

- [ ] **Step 1: Write the failing tests** in `tests/e2e/traits.spec.mjs`:

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const strip = (page) => page.locator("#radar .traits");
const row = (page, id) => strip(page).locator(`.trait-row[data-trait='${id}']`);

test("Reds strip shows four traits for the radar pair", async ({ page }) => {
  await expect(strip(page).locator(".traits-title")).toHaveText("What it adds up to");
  await expect(strip(page).locator(".trait-row .trait-label")).toHaveText(["Built to age", "Drink young", "Freshness", "Elegance (vs power)"]);
  await expect(row(page, "age").locator(".trait-values")).toHaveText("● Barolo 4.8 · ○ Burgundy 3.0");
  await expect(row(page, "age").locator(".trait-reason").first()).toHaveText("Barolo: very high acidity and very high tannin → built for decades");
  await expect(strip(page).locator(".trait-food")).toHaveCount(2);
  await expect(strip(page).locator(".trait-food").first()).toContainText("fatty red meat");
  await expect(strip(page).locator(".trait-caveat")).toContainText("Grand Cru Burgundy");
});

test("the strip follows presets, dropdowns and focus", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Northern Rhône × Southern Rhône" }).click();
  await expect(row(page, "young").locator(".trait-values")).toHaveText("● Northern Rhône 2.3 · ○ Southern Rhône 4.0");
  await expect(strip(page).locator(".trait-caveat")).not.toContainText("Grand Cru Burgundy");
  await page.locator("#radar select[name='b']").selectOption("bordeaux");
  await expect(row(page, "fresh").locator(".trait-values")).toHaveText("● Northern Rhône 3.5 · ○ Bordeaux 3.5");
});

test("formula toggle reveals the working and keeps focus", async ({ page }) => {
  const btn = strip(page).locator(".traits-toggle");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(strip(page).locator(".trait-formula")).toHaveCount(0);
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "age").locator(".trait-formula")).toHaveText("(tannin + 2 × acidity + body) ÷ 4");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("traits-toggle");
});

test("Whites: acid lift is n/a for dry wines and scored for sweet ones", async ({ page }) => {
  await page.goto("./#/whites?focus=mosel-kabinett,riesling-gg");
  await expect(row(page, "lift").locator(".trait-values")).toHaveText("● Kabinett 5.0 · ○ Riesling GG dry — n/a");
  await expect(strip(page).locator(".trait-food").first()).toContainText("spicy food");
});

test("中文", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(strip(page).locator(".traits-title")).toHaveText("綜合起來代表什麼");
  await expect(row(page, "age").locator(".trait-reason").first()).toHaveText("Barolo：酸度很高、單寧很高 → 可陳放數十年");
});

test("Burgundy compare radar has no strip", async ({ page }) => {
  await page.goto("./#/burgundy");
  await expect(page.locator("#compare .traits")).toHaveCount(0);
});

test("no overflow at 320 px; toggle ≥ 44 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect((await strip(page).locator(".traits-toggle").boundingBox()).height).toBeGreaterThanOrEqual(44);
});
```

Run `npx playwright test tests/e2e/traits.spec.mjs`. It should FAIL.

- [ ] **Step 2: Add the UI strings** to `data/ui-strings.js`:

```js
  "traits.title": { en: "What it adds up to", zh: "綜合起來代表什麼" },
  "traits.how": { en: "How is this worked out?", zh: "這是怎麼算的？" },
  "traits.hide": { en: "Hide the working", zh: "收起計算方式" },
  "traits.food": { en: "At the table", zh: "餐桌上" },
  "traits.na": { en: "dry — n/a", zh: "不甜，不適用" },
  "traits.caveat": { en: "Rules of thumb from typical styles; producer, site and vintage can override them.", zh: "依典型風格得出的經驗法則；酒莊、地塊與年份都可能改變結果。" },
  "traits.exceptions": { en: "Known exceptions:", zh: "已知例外：" },
```

- [ ] **Step 3: Write `js/charts/traits.js`.**

```js
import { svg, html } from "../svg.js";
import { linear } from "../geom.js";
import { traitValue, reasonFor, foodLine, exceptionsFor, round1 } from "../traits.js";

// "What it adds up to": derived traits for the radar's pair. Returns a DOM node.
export function traitStrip({ guide, a, b, colourA, colourB, i18n, showFormula, onToggle }) {
  const X = linear([1, 5], [8, 192]);
  const sep = i18n.getLang() === "zh" ? "：" : ": ";
  const fmt = (v) => (v === null ? i18n.ui("traits.na") : round1(v).toFixed(1));

  const rows = guide.traits.map((t) => {
    const va = traitValue(guide, t, a), vb = traitValue(guide, t, b);
    const reasons = [[a, va], [b, vb]].map(([it, v]) => (v === null ? null : `${it.short}${sep}${reasonFor(guide, t, it, i18n)}`)).filter(Boolean);
    return html("div", { class: "trait-row", "data-trait": t.id }, [
      html("div", { class: "trait-head" }, [
        html("span", { class: "trait-label", text: i18n.t(t.label) }),
        html("span", { class: "trait-values", text: `● ${a.short} ${fmt(va)} · ○ ${b.short} ${fmt(vb)}` }),
      ]),
      svg("svg", { class: "trait-track", viewBox: "0 0 200 16", "aria-hidden": "true" }, [
        svg("line", { class: "grid", x1: X(1), y1: 8, x2: X(5), y2: 8 }),
        va === null ? null : svg("circle", { class: "dot-a", cx: X(va), cy: 8, r: 5, style: `--c: ${colourA}` }),
        vb === null ? null : svg("circle", { class: "dot-b", cx: X(vb), cy: 8, r: 5, style: `--c: ${colourB}` }),
      ]),
      ...reasons.map((r) => html("p", { class: "trait-reason", text: r })),
      showFormula ? html("p", { class: "trait-formula", text: i18n.t(t.formula) }) : null,
    ]);
  });

  const ex = exceptionsFor(guide, [a, b]);
  return html("div", { class: "traits" }, [
    html("h3", { class: "traits-title", text: i18n.ui("traits.title") }),
    ...rows,
    html("button", { type: "button", class: "btn traits-toggle", "data-key": "traits-toggle", "aria-expanded": String(showFormula),
      onclick: onToggle, text: i18n.ui(showFormula ? "traits.hide" : "traits.how") }),
    html("h4", { class: "traits-sub", text: i18n.ui("traits.food") }),
    ...[a, b].map((it, i) => html("p", { class: "trait-food" }, [
      html("span", { class: i ? "who-b" : "who-a", style: `color: ${i ? colourB : colourA}`, text: `${i ? "○" : "●"} ${it.short}` }),
      `${sep}${foodLine(guide, it, i18n)}`,
    ])),
    html("p", { class: "note trait-caveat", text: [i18n.ui("traits.caveat"), ...(ex.length ? [i18n.ui("traits.exceptions"), ...ex.map((e) => i18n.t(e.text))] : [])].join(" ") }),
  ]);
}
```

`html()` skips null children, so the null dots and formula are safe.

- [ ] **Step 4: Call the strip from `js/charts/radar.js`.**
  1. Add the import: `import { traitStrip } from "./traits.js";`
  2. Add `let showFormula = false;` next to `let showTable = false;`.
  3. In `draw()`'s `clear(root).append(...[ … ])` array, insert this immediately after the `radar-summary` paragraph:

     ```js
             data.traits ? traitStrip({ guide: data, a, b, colourA: colourOf(a, "a"), colourB: colourOf(b, "b"), i18n,
               showFormula, onToggle: () => { showFormula = !showFormula; draw(); } }) : null,
     ```

  `withFocusKept` restores focus to the toggle through its `data-key`. Burgundy's side view has no `traits`, so its radar is unchanged.

- [ ] **Step 5: Add the CSS** (append to `css/charts.css`):

```css
/* Derived traits strip */
.traits { margin-top: var(--s5); border-top: 1px solid var(--rule); padding-top: var(--s4); }
.traits-title { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--accent); margin: 0 0 var(--s3); }
.trait-row { padding: var(--s2) 0 var(--s3); border-bottom: 1px solid var(--rule-soft); }
.trait-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0 var(--s3); align-items: baseline; }
.trait-label { font: 600 var(--fs-body)/1.3 var(--serif); }
.trait-values { font-size: var(--fs-small); color: var(--ink-2); font-variant-numeric: tabular-nums; }
.trait-track { display: block; width: 100%; max-width: 360px; height: auto; margin: var(--s1) 0; }
.trait-track .grid { stroke: var(--rule); }
.trait-track .dot-a { fill: var(--c); }
.trait-track .dot-b { fill: var(--paper); stroke: var(--c); stroke-width: 2; }
.trait-reason, .trait-formula, .trait-food { font-size: var(--fs-small); line-height: 1.4; margin: 0 0 var(--s1); color: var(--ink-2); }
.trait-formula { font-family: var(--sans); color: var(--ink-3); }
.traits-toggle { margin: var(--s3) 0; }
.traits-sub { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--ink-3); margin: var(--s3) 0 var(--s2); }
```

- [ ] **Step 6: Run the tests, take screenshots and commit.**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test --grep-invert "#radar is unchanged"
```

All tests must pass except the four `#radar` baselines, which are excluded from this run.

Screenshot `#radar .traits` at 375 px for Reds and Whites, in light and dark, and read the images. Check:
- the dots are readable;
- the values line wraps cleanly;
- the reasons aren't cramped.

Then commit:

```bash
git add -A js css data sw.js tests
git commit -m "feat: 'What it adds up to' derived-traits strip under the radar"
```

---

### Task 4: Explainer, Burgundy link, radar baselines

**Files:**
- Create: `js/ui/explainer.js`, `tests/e2e/explainer.spec.mjs`
- Modify: `js/views/guide.js`, `js/views/villages.js`, `css/layout.css`, `data/ui-strings.js`, `tests/e2e/offline.spec.mjs`, `sw.js` (ASSETS: add `"js/ui/explainer.js"` after `"js/ui/lookup.js"`)
- Re-recorded: the four `#radar` baselines in `tests/e2e/{reds,whites}-visual.spec.mjs-snapshots/`

- [ ] **Step 1: Write the failing tests** in `tests/e2e/explainer.spec.mjs`:

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const ex = (page) => page.locator("#radar details.sensory-explainer");

test("Reds explainer: collapsed, then axis cards, eight interactions and balance", async ({ page }) => {
  await expect(ex(page)).not.toHaveAttribute("open", "");
  await expect(ex(page).locator("summary")).toHaveText("How the dimensions work");
  await ex(page).locator("summary").click();
  await expect(ex(page).locator(".axis-card h4")).toHaveText(["Tannin", "Acidity", "Body", "Fruit ripeness", "Floral", "Earth / savoury", "Texture finesse", "Spice"]);
  await expect(ex(page).locator(".axis-card").first().locator("dt")).toHaveText(["What it is", "Where it comes from", "What it does"]);
  await expect(ex(page).locator(".interactions li")).toHaveCount(8);
  await expect(ex(page).locator(".balance")).toContainText(/balance/i);
});

test("Whites explainer uses the white axes, including the minerality caveat", async ({ page }) => {
  await page.goto("./#/whites");
  await ex(page).locator("summary").click();
  await expect(ex(page).locator(".axis-card h4")).toHaveCount(8);
  await expect(ex(page).locator(".axis-card[data-axis='mineral']")).toContainText(/impression|debated/i);
});

test("中文 explainer", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(ex(page).locator("summary")).toHaveText("這些維度如何運作");
});

test("Burgundy compare links to the explainer for the side shown", async ({ page }) => {
  await page.goto("./#/burgundy");
  const link = page.locator("#compare .explainer-link a");
  await expect(link).toHaveText("What do these dimensions do? →");
  await expect(link).toHaveAttribute("href", "#/reds/radar");
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(link).toHaveAttribute("href", "#/whites/radar");
  await link.click();
  await expect(page).toHaveURL(/#\/whites\/radar/);
  await expect(page.locator("#radar details.sensory-explainer")).toHaveCount(1);
});

test("explainer summary and Burgundy link are ≥ 44 px; no overflow at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.reload();
  await ex(page).locator("summary").click();
  expect((await ex(page).locator("summary").boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.goto("./#/burgundy");
  expect((await page.locator("#compare .explainer-link a").boundingBox()).height).toBeGreaterThanOrEqual(44);
});
```

Also append this to `tests/e2e/offline.spec.mjs`:

```js
test("the sensory explainer works offline", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw#/whites");
  await expect(page.locator("#radar .traits .trait-row")).toHaveCount(4);
  await page.locator("#radar details.sensory-explainer summary").click();
  await expect(page.locator("#radar .interactions li")).toHaveCount(8);
  await context.setOffline(false);
});
```

Run `npx playwright test tests/e2e/explainer.spec.mjs`. It should FAIL.

- [ ] **Step 2: Add the UI strings** to `data/ui-strings.js`:

```js
  "explainer.title": { en: "How the dimensions work", zh: "這些維度如何運作" },
  "explainer.axes": { en: "What each dimension does", zh: "每個維度的作用" },
  "explainer.what": { en: "What it is", zh: "是什麼" },
  "explainer.from": { en: "Where it comes from", zh: "從哪裡來" },
  "explainer.does": { en: "What it does", zh: "帶來什麼" },
  "explainer.interactions": { en: "How they interact", zh: "彼此如何影響" },
  "explainer.balance": { en: "Balance and quality", zh: "平衡與品質" },
  "explainer.link": { en: "What do these dimensions do? →", zh: "這些維度代表什麼？→" },
```

- [ ] **Step 3: Write `js/ui/explainer.js`.**

```js
import { html, clear } from "../svg.js";
import { sensory } from "../../data/sensory.js";

// "How the dimensions work": a collapsed <details> in the Sensory profile section.
export function renderExplainer(container, data, { i18n }) {
  const cards = sensory.axes[data.id];
  if (!cards) return { update: () => {} };
  let open = false;
  const root = html("div", { class: "chart explainer-wrap" });
  container.append(root);

  function draw() {
    const d = html("details", { class: "sensory-explainer", open, ontoggle: (e) => { open = e.target.open; } }, [
      html("summary", { text: i18n.ui("explainer.title") }),
      html("h3", { text: i18n.ui("explainer.axes") }),
      html("div", { class: "axis-cards" }, data.radarAxes.map((ax) => html("div", { class: "axis-card", "data-axis": ax.id }, [
        html("h4", { text: i18n.t(ax.label) }),
        html("dl", {}, ["what", "from", "does"].flatMap((k) => [
          html("dt", { text: i18n.ui(`explainer.${k}`) }), html("dd", { text: i18n.t(cards[ax.id][k]) })])),
      ]))),
      html("h3", { text: i18n.ui("explainer.interactions") }),
      html("ol", { class: "interactions" }, sensory.interactions.map((r) => html("li", { "data-rule": r.id, text: i18n.t(r.text) }))),
      html("h3", { text: i18n.ui("explainer.balance") }),
      html("p", { class: "balance", text: i18n.t(sensory.balance) }),
    ]);
    clear(root).append(d);
  }

  draw();
  return { update: () => {}, onLang: draw };
}
```

In `js/views/guide.js`:
1. Add `import { renderExplainer } from "../ui/explainer.js";`.
2. Change `radar: [renderRadar],` to `radar: [renderRadar, renderExplainer],`.

The `chart-slot` wrapper and error handling already apply to it.

- [ ] **Step 4: Add the Burgundy link** in `js/views/villages.js`, inside `renderCompare`:
  1. After creating `skip`, create `const why = html("p", { class: "note explainer-link" });` and add it to the container: change `container.append(sw, skip, body)` to `container.append(sw, skip, why, body)`.
  2. Add this function:

     ```js
     const drawWhy = () => clear(why).append(html("a", { href: `#/${side}/radar`, text: i18n.ui("explainer.link") }));
     ```

  3. Call `drawWhy()` at the end of `build()` and inside `onLang()`.

CSS (append to `css/layout.css`):

```css
/* Sensory explainer */
.sensory-explainer { border-top: 1px solid var(--rule); margin-top: var(--s4); }
.sensory-explainer > summary { min-height: var(--tap); display: flex; align-items: center; cursor: pointer; font: 600 var(--fs-body)/1.2 var(--serif); color: var(--accent); }
.sensory-explainer h3 { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--ink-3); margin: var(--s4) 0 var(--s2); }
.axis-cards { display: grid; gap: var(--s3); }
@media (min-width: 700px) { .axis-cards { grid-template-columns: 1fr 1fr; } }
.axis-card { border: 1px solid var(--rule-soft); padding: var(--s3); }
.axis-card h4 { font: 600 var(--fs-body)/1.2 var(--serif); margin: 0 0 var(--s2); }
.axis-card dl { margin: 0; }
.axis-card dt { font-size: 0.6875rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: var(--ink-3); }
.axis-card dd { margin: 0 0 var(--s2); font-size: var(--fs-small); line-height: 1.4; }
.interactions { padding-left: 1.2em; margin: 0; }
.interactions li { font-size: var(--fs-small); line-height: 1.45; margin-bottom: var(--s2); }
.balance { font: italic var(--fs-body)/1.45 var(--serif); color: var(--ink-2); }
.explainer-link a { display: inline-flex; align-items: center; min-height: var(--tap); color: var(--accent); font-weight: 600; }
```

- [ ] **Step 5: Run the tests.**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test --grep-invert "#radar is unchanged"
```

Expected: all pass.

- [ ] **Step 6: Re-record only the four `#radar` baselines, after looking at them.**

1. Screenshot `#radar` for Reds and Whites at 375 px, in light and dark, and read the images. The section must show, in order:
   - the radar and difference strip, unchanged;
   - the summary;
   - the traits strip;
   - the collapsed explainer summary row;
   - the chips.
2. Then re-record:

   ```bash
   npx playwright test tests/e2e/reds-visual.spec.mjs tests/e2e/whites-visual.spec.mjs -g "#radar is unchanged" --update-snapshots
   npx playwright test tests/e2e/reds-visual.spec.mjs tests/e2e/whites-visual.spec.mjs --repeat-each=2
   ```

   The second command must show 40 passed.
3. Confirm with `git status --short tests/e2e/*-visual.spec.mjs-snapshots` that **only** the four `*-radar-*` PNGs changed.

- [ ] **Step 7: Run the full suite and commit.**

```bash
npm run test:unit && npx playwright test
git add -A js css data sw.js tests
git commit -m "feat: 'How the dimensions work' explainer, Burgundy link; radar baselines re-recorded"
```

---

### Task 5 (controller): Fact-check, review, publish

- [ ] **Step 1: Fact-check.** Do this after Task 2 has run: check the explainer, the trait outcomes and the food texts. Commit any fixes.
- [ ] **Step 2: README.** Under "Edit content", add: "Sensory explainer and derived traits: `data/sensory.js`, plus `traits`, `foodRules` and `exceptions` in `data/reds.js` and `data/whites.js`." Then commit.
- [ ] **Step 3: Final code review.** Review `git diff main...sensory` and fix any findings in new commits.
- [ ] **Step 4: Bump and privacy checks.**
  - Run `npm run bump-sw` (moving `wfg-v4` to `wfg-v5`), then `npm test`, then commit.
  - All commit author emails must be `garyc1225@gmail.com`.
  - Run a case-insensitive grep for the employer's name and its cloud brand across files and commit messages. It must find nothing.
- [ ] **Step 5: Squash-publish.**
  1. Tag the branch `sensory-history`, locally only.
  2. Reset `main` to `origin/main`, run `git merge --squash sensory`, and commit with the message "Sensory profile: what the dimensions add up to".
  3. Run `npm test` (wait for `TIME_WAIT` to clear if needed), then `git push origin main`. Never push tags.
- [ ] **Step 6: Live verification.**
  1. Wait until the live site serves `wfg-v5`.
  2. Run `PW_BASE=https://garyc1225.github.io/wine-guide/ npx playwright test --workers=1 tests/e2e/traits.spec.mjs tests/e2e/explainer.spec.mjs`.
  3. If you hit a "Rate limit exceeded" page, wait a few minutes and re-run.
- [ ] **Step 7: Wrap up.** Update the project memory, and ask Gary to check the site on his phone.

---

## Self-review

**Spec coverage:**

| Spec section | Task |
|---|---|
| §2 placement | 3, 4 |
| §3.1 presentation | 3 |
| §3.2–3.3 values | 1 |
| §3.4 food | 1, 3 |
| §3.5 exceptions | 1, 3 |
| §4 explainer | 2, 4 |
| §5 files | 1–4 |
| §6.1 baselines | 3 (excluded), 4 (re-recorded once) |
| §6.2 tests | 1–4 |
| §6.3 acceptance | 5 |

**Name consistency:**
- functions: `computeTraits`, `traitValue`, `reasonFor`, `foodLine`, `exceptionsFor`, `round1`, `traitStrip`, `renderExplainer`
- data keys: `sensory.axes[guideId][axis].{what,from,does}`, `sensory.interactions[].{id,text,examples}`, `sensory.balance`
- CSS classes:
  - `.traits`, `.trait-row[data-trait]`, `.trait-label`, `.trait-values`, `.trait-reason`, `.trait-formula`, `.traits-toggle`, `.trait-food`, `.trait-caveat`
  - `.sensory-explainer`, `.axis-card[data-axis]`, `.interactions`, `.balance`, `.explainer-link`
