# Gary's Wine Field Guide — Round 2 (Whites) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the live "Whites" guide (14 styles from 7 regions) by generalising the Reds guide's charts from "region = point" to "groups + items", with the Reds guide looking and behaving exactly as before.

**Architecture:** Each guide is one data object (`data/reds.js`, `data/whites.js`) with `groups`, `items`, chart vocabulary (`ui` overrides) and chart layout settings. A single view (`js/views/guide.js`) renders any guide. Charts read `data.items` and colour items by `var(--c-<group>)`. The Whites page sets `<html data-guide="whites">` and CSS swaps in the Whites palette under that scope. Focus is per guide (`wfg.focus.<guide>`).

**Tech Stack:** Static site, plain ES modules, no build step, hand-drawn inline SVG. Unit tests use `node --test`; browser tests use Playwright 1.65 (iPhone 13 profile on Chromium). Offline support comes from a version-atomic service worker.

**Spec:** `docs/plans/2026-11-27-wine-guide-round2-whites-design.md`

---

## Amendments to the spec (decided while planning)

1. **Colour chart layout for Whites (§3.6).** 11 of the 14 styles score sweetness 1. On an x = depth, y = sweetness scatter, 11 discs would sit on one line 7–13 px apart and could not be labelled. Whites therefore uses a **banded layout**: colour depth runs down the page (pale at the top), sweetness becomes three columns (Dry 1 · Off-dry 3 · Sweet 5), and labels are spread vertically (min 14 units apart) with short leader lines. The encoding is the same (depth vs sweetness), only transposed. Reds keeps its scatter, unchanged.
2. **Compass style-range blobs for Whites.** 14 translucent ellipses at once turn into mud, so Whites draws a range blob only for *focused* styles. Reds is unchanged: blobs for every shown region.
3. **Palette scoping.** The spec talks about `--wc-*` tokens. Instead, Whites overrides the same `--c-<group>` names under `:root[data-guide="whites"]`, so the charts need no per-guide colour code. The Reds values are untouched.
4. **Chart vocabulary** lives in each guide's `ui` map. It overrides `data/ui-strings.js` keys through a per-guide i18n wrapper (`guideI18n`). Non-text layout settings live in `compass`, `colourChart` and `matrix`.
5. **Two existing tests change by design:**
   - `shell.spec` "unbuilt tabs show Coming soon" now uses the Burgundy tab.
   - `shell.spec` "Back restores focus" reads `wfg.focus.reds`.

   Every other existing test, and every Reds visual baseline, must pass unchanged.
7. **Band-chart marks are pointer-only** (found in final review): near-equal depths make discs overlap, so the marks are not tab stops and are hidden from screen readers (like the radar vertices); the swatch row and the hidden table are the accessible path, and each label strip is the tap target.
6. **The Venn chart accepts per-guide label positions** (`venn.at`), because the Whites area texts are longer.

## Ground rules for every task

- Work in the worktree `.worktrees/round2-whites` on branch `round2-whites`. Never commit on `main`.
- **Git identity:** `git config user.email` must print `garyc1225@gmail.com`. If it doesn't, stop and report.
- **Never** `git commit --amend`, `git reset`, `git rebase`, `git stash` or force-push. Fix-ups are new commits.
- Never write the owner's employer's name or any work email address in any file or commit message.
- Run `npm run test:unit` and `npx playwright test` before each commit. All must pass, including `tests/e2e/reds-visual.spec.mjs` from Task 1.
- Whenever you add, remove or edit a file under `css/`, `js/`, `data/`, `icons/`, `index.html` or `manifest.webmanifest`:
  1. Keep `ASSETS` in `sw.js` listing every such file.
  2. Run `npm run bump-sw -- --hash-only` (this updates the fingerprint and keeps VERSION `wfg-v2`).
  3. Only Task 16 does the real bump to `wfg-v3`.
- Every text shown to the user is `{ en, zh }` (Traditional Chinese, Taiwan usage). Wine and place names stay in their original language in both modes.
- The `data-region` attribute keeps its name and holds the **item id** (the existing tests rely on it).
- Commit messages end with:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  ```

## File map

| File | Change | Task |
|---|---|---|
| `tests/e2e/reds-visual.spec.mjs` (+ `-snapshots/`) | new: Reds screenshot baselines | 1 |
| `data/reds.js` | `items`, `groups`, `ui`, `radarDefault`, `compass`, `colourChart`, `matrix` | 2 |
| `js/i18n.js` | `fill()`, `guideI18n()` | 2 |
| `tests/unit/guides.test.mjs` | new: guide contract, run against every guide | 2 |
| `js/charts/*.js`, `js/ui/*.js` | read items/groups/vocabulary; colour by group | 3 |
| `data/ui-strings.js` | Reds-specific chart words move to `reds.ui`; `matrix.showAll` added | 3 |
| `js/views/guide.js` (new), `js/views/reds.js` (deleted) | generic guide view | 4 |
| `js/focus.js`, `js/app.js` | per-guide focus, storage keys, migration | 4 |
| `data/whites.js`, `data/whites-profiles.js` | new: Whites content | 5 |
| `data/profiles/whites/*.js` | new: 14 profiles | 6, 7 |
| `css/tokens.css`, `index.html`, `js/app.js` | Whites palette, live tab | 8 |
| `js/ui/chips.js`, `css/layout.css`, `css/charts.css` | grouped chips, dot/ring marks | 9 |
| `js/charts/compass.js` | focused-only ranges, ring marks (done in 3/9); Whites tests | 10 |
| `js/charts/radar.js` | optgroups, same-region glyphs | 11 |
| `js/charts/dotmatrix.js` | items-as-rows orientation, row filter, "Show all" | 12 |
| `js/geom.js`, `js/charts/swatches.js` | `spread()`, banded colour layout | 13 |
| `tests/e2e/whites-layout.spec.mjs`, `offline.spec.mjs` | widths, labels, targets, offline | 14 |
| `README.md`, `sw.js` | docs, `wfg-v3` | 15, 16 |

---

### Task 1: Reds visual baselines (regression guard)

**Files:**
- Create: `tests/e2e/reds-visual.spec.mjs`
- Create (generated): `tests/e2e/reds-visual.spec.mjs-snapshots/*.png`

- [ ] **Step 1: Write the screenshot test**

```js
import { test, expect } from "@playwright/test";

// Round 2 regression guard: the Reds guide must look exactly as it did before the
// groups/items refactor. Baselines were recorded in round 2, Task 1.
const SECTIONS = ["map", "radar", "aroma", "colour", "regions"];
const HIDE = ".masthead, .tabbar, .focus-bar { visibility: hidden !important; }";

for (const scheme of ["light", "dark"]) {
  test.describe(`Reds visual ${scheme}`, () => {
    test.use({ viewport: { width: 375, height: 812 }, colorScheme: scheme });

    for (const id of SECTIONS) {
      test(`#${id} is unchanged`, async ({ page }) => {
        await page.goto("./#/reds");
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        const section = page.locator(`#${id}`);
        await section.scrollIntoViewIfNeeded();
        await expect(section).toHaveScreenshot(`reds-${id}-${scheme}.png`, {
          animations: "disabled", maxDiffPixelRatio: 0.002, style: HIDE,
        });
      });
    }
  });
}
```

- [ ] **Step 2: Record the baselines**

Run: `npx playwright test tests/e2e/reds-visual.spec.mjs --update-snapshots`
Expected: 10 passed, and 10 PNGs in `tests/e2e/reds-visual.spec.mjs-snapshots/`.

- [ ] **Step 3: Prove they are stable**

Run: `npx playwright test tests/e2e/reds-visual.spec.mjs --repeat-each=2`
Expected: 20 passed. If any is flaky, find the moving part (an animation, or the scroll position) and fix the test. Don't raise the tolerance.

- [ ] **Step 4: Open two PNGs and look at them**

Use the Read tool on `reds-map-light-*.png` and `reds-radar-dark-*.png`. Confirm that each shows the whole section, with no masthead or tab bar overlap.

- [ ] **Step 5: Full suite, then commit**

```bash
npm run test:unit && npx playwright test
git add tests/e2e/reds-visual.spec.mjs tests/e2e/reds-visual.spec.mjs-snapshots
git commit -m "test: Reds visual baselines before the round 2 refactor"
```

---

### Task 2: Guide data contract — Reds gains items, groups and vocabulary

Nothing visible changes. `reds.regions` stays, temporarily, as an alias of `reds.items`; Task 3 removes it.

**Files:**
- Modify: `js/i18n.js` (append two exports)
- Modify: `data/reds.js`
- Modify: `tests/unit/i18n.test.mjs` (append)
- Create: `tests/unit/guides.test.mjs`

- [ ] **Step 1: Failing tests for `fill` and `guideI18n`** (append to `tests/unit/i18n.test.mjs`; also add `fill, guideI18n` to its import from `../../js/i18n.js`)

```js
test("fill replaces {names} and leaves unknown ones", () => {
  assert.equal(fill("Show all {n}", { n: 14 }), "Show all 14");
  assert.equal(fill("{x} · {y} · {z}", { x: 1, y: 2 }), "1 · 2 · {z}");
});

test("guideI18n: guide ui overrides win, everything else falls through", () => {
  const base = createI18n({ storage: null, strings: { "a": { en: "A", zh: "甲" }, "b": { en: "B", zh: "乙" } } });
  const g = guideI18n(base, { ui: { b: { en: "Bee", zh: "蜂" } } });
  assert.equal(g.ui("a"), "A");
  assert.equal(g.ui("b"), "Bee");
  assert.equal(g.uiIn("zh", "b"), "蜂");
  assert.equal(g.uiIn("zh", "a"), "甲");
  base.setLang("zh");
  assert.equal(g.ui("b"), "蜂");
  assert.equal(g.getLang(), "zh");
  assert.equal(g.t({ en: "x", zh: "叉" }), "叉");
});
```

Run: `npm run test:unit`. Expected: FAIL (`fill` is not exported).

- [ ] **Step 2: Implement** (append to `js/i18n.js`)

```js
// "Show all {n}" + { n: 14 } → "Show all 14". Unknown names are left as they are.
export function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// A guide's view of i18n: keys in guide.ui override the shared interface strings.
export function guideI18n(i18n, guide) {
  const own = guide.ui ?? {};
  const has = (k) => Object.prototype.hasOwnProperty.call(own, k);
  return {
    ...i18n,
    ui: (key) => (has(key) ? i18n.t(own[key]) : i18n.ui(key)),
    uiIn: (lang, key) => (has(key) ? (own[key][lang] ?? own[key].en) : i18n.uiIn(lang, key)),
  };
}
```

Run: `npm run test:unit`. Expected: PASS.

- [ ] **Step 3: Failing guide-contract test** — create `tests/unit/guides.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { reds } from "../../data/reds.js";

// Task 5 adds whites to this list.
const GUIDES = [reds];

// Chart vocabulary every guide must declare in guide.ui (no chart hard-codes wine words).
const VOCAB = ["compass.xLo", "compass.xHi", "compass.yHi", "compass.yLo", "compass.position",
  "colour.xHi", "colour.y", "colour.yHi", "colour.yLo", "colour.detail"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();

for (const g of GUIDES) {
  const ids = g.items.map((it) => it.id);
  const groupIds = g.groups.map((x) => x.id);

  test(`${g.id}: items and groups`, () => {
    assert.equal(new Set(ids).size, ids.length, "unique item ids");
    for (const it of g.items) {
      assert.ok(groupIds.includes(it.group), `${it.id} group`);
      assert.ok(["dot", "ring"].includes(it.mark), `${it.id} mark`);
      assert.ok(typeof it.short === "string" && it.short.trim(), `${it.id} short`);
      assert.ok(typeof it.name === "string" && it.name.trim(), `${it.id} name`);
    }
    for (const grp of g.groups) {
      assert.ok(isBi(grp.name), `${grp.id} name`);
      assert.ok(g.items.some((it) => it.group === grp.id), `${grp.id} has an item`);
    }
  });

  test(`${g.id}: chart vocabulary is declared`, () => {
    for (const k of VOCAB) assert.ok(isBi(g.ui?.[k]), `${g.id}.ui["${k}"]`);
  });

  test(`${g.id}: chart settings reference real items`, () => {
    assert.deepEqual(Object.keys(g.compass.labels).sort(), ids.slice().sort(), "compass labels");
    assert.ok(["shown", "focused"].includes(g.compass.ranges), "compass ranges");
    assert.deepEqual(g.colourChart.rowOrder.slice().sort(), ids.slice().sort(), "rowOrder is a permutation");
    assert.ok(g.radarAxes.some((a) => a.id === g.colourChart.yAxis), "colour y axis");
    assert.ok(["scatter", "bands"].includes(g.colourChart.layout), "colour layout");
    if (g.colourChart.layout === "scatter") assert.deepEqual(Object.keys(g.colourChart.labels).sort(), ids.slice().sort());
    assert.ok(["items-as-columns", "items-as-rows"].includes(g.matrix.orientation), "matrix orientation");
    if (g.matrix.orientation === "items-as-columns") assert.deepEqual(Object.keys(g.matrix.abbr).sort(), ids.slice().sort());
    assert.equal(g.radarDefault.length, 2);
    assert.notEqual(g.radarDefault[0], g.radarDefault[1]);
    g.radarDefault.forEach((id) => assert.ok(ids.includes(id), id));
    g.radarPresets.flat().forEach((id) => assert.ok(ids.includes(id), id));
    g.stories.flatMap((s) => s.focus).forEach((id) => assert.ok(ids.includes(id), id));
    g.venn.sets.flatMap((s) => s.members).forEach((id) => assert.ok(ids.includes(id), id));
    g.aromas.forEach((a) => assert.equal(a.values.length, ids.length, a.id));
    Object.keys(g.signatureAromas).forEach((id) => assert.ok(ids.includes(id), id));
  });
}

test("reds: items are the six regions, one group each, all dots, unchanged values", () => {
  assert.deepEqual(reds.items.map((r) => r.id), ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "bordeaux"]);
  assert.deepEqual(reds.groups.map((g) => g.id), reds.items.map((r) => r.id));
  reds.items.forEach((r) => { assert.equal(r.group, r.id); assert.equal(r.mark, "dot"); assert.equal(r.short, r.name); });
  assert.equal(reds.ui["compass.position"].en, "Map position {x} structured · {y} cool (1–5)");
  assert.equal(reds.ui["colour.detail"].en, "Colour depth {d} / 5 · tannin {y} / 5");
  assert.deepEqual(reds.radarDefault, ["barolo", "burgundy"]);
});
```

Run: `npm run test:unit`. Expected: FAIL (`reds.items` is undefined).

- [ ] **Step 4: Extend `data/reds.js`**

Keep the `regions` array literal exactly as it is. After `const accentOf = …`, add:

```js
// Round 2 guide contract: every region is its own colour group and is drawn as a dot.
const items = regions.map((r) => ({ ...r, short: r.name, group: r.id, mark: "dot" }));
```

In `export const reds = {`, replace the line `  regions,` with:

```js
  groups: items.map((r) => ({ id: r.id, name: { en: r.name, zh: r.zhName } })),
  items,
  get regions() { return items; },   // temporary alias, removed in round 2 Task 3
  radarDefault: ["barolo", "burgundy"],
  ui: {
    "compass.xLo": { en: "Delicate", zh: "柔美・細膩" },
    "compass.xHi": { en: "Structured", zh: "強勁・結構" },
    "compass.yHi": { en: "Cool · restrained", zh: "冷冽・克制・內斂" },
    "compass.yLo": { en: "Warm · expressive", zh: "溫暖・成熟・奔放" },
    "compass.position": { en: "Map position {x} structured · {y} cool (1–5)", zh: "座標 結構 {x} · 冷冽 {y}（1–5）" },
    "colour.xHi": { en: "Dark", zh: "深" },
    "colour.y": { en: "Tannin", zh: "單寧" },
    "colour.yHi": { en: "High tannin", zh: "高單寧" },
    "colour.yLo": { en: "Low", zh: "低" },
    "colour.detail": { en: "Colour depth {d} / 5 · tannin {y} / 5", zh: "顏色深度 {d} / 5 · 單寧 {y} / 5" },
  },
  compass: {
    ranges: "shown",
    // Label placement per region, chosen to avoid collisions at these coordinates.
    labels: {
      barolo: { dx: -10, dy: -10, anchor: "end" },
      barbaresco: { dx: 0, dy: 22, anchor: "middle" },
      burgundy: { dx: 0, dy: -14, anchor: "middle" },
      "north-rhone": { dx: -12, dy: 4, anchor: "end" },
      "south-rhone": { dx: 0, dy: -14, anchor: "middle" },
      bordeaux: { dx: 0, dy: 24, anchor: "middle" },
    },
  },
  colourChart: {
    layout: "scatter",
    yAxis: "tannin",
    edge: "#f3e6e2",
    rowOrder: ["burgundy", "barbaresco", "barolo", "south-rhone", "bordeaux", "north-rhone"],
    // Label offsets chosen to avoid overlaps at these coordinates.
    labels: {
      burgundy: { dx: 0, dy: 30 }, barbaresco: { dx: 0, dy: 30 }, barolo: { dx: 22, dy: -2, anchor: "start" },
      "south-rhone": { dx: 0, dy: 30 }, bordeaux: { dx: 0, dy: 30 }, "north-rhone": { dx: 0, dy: -24 },
    },
  },
  matrix: {
    orientation: "items-as-columns",
    abbr: { barolo: "BL", barbaresco: "BB", burgundy: "BU", "north-rhone": "NR", "south-rhone": "SR", bordeaux: "BX" },
  },
```

These values are copied verbatim from `js/charts/compass.js` (`LABEL`), `js/charts/swatches.js` (`ROW_ORDER`, `LABEL`, the gradient's last stop), `js/charts/dotmatrix.js` (`ABBR`), `js/charts/radar.js` (`local`) and `data/ui-strings.js` (`compass.*`, `colour.dark/tannin/tanninHigh/tanninLow`).

The bilingual walk in `data-reds.test.mjs` visits both `regions` and `items` (the same objects); that is harmless.

- [ ] **Step 5: Run everything**

Run: `npm run test:unit && npx playwright test`
Expected: all pass, the visual baselines included.

- [ ] **Step 6: Fingerprint and commit**

```bash
npm run bump-sw -- --hash-only
npm run test:unit
git add js/i18n.js data/reds.js sw.js tests/unit/i18n.test.mjs tests/unit/guides.test.mjs
git commit -m "feat: guide data contract (items, groups, vocabulary) for Reds"
```

---
### Task 3: Charts and UI read items, groups and guide vocabulary

The charts stop reading `data.regions`, the module constants and the Reds words in `ui-strings`. Colour comes from `var(--c-${item.group})`. Ring marks are supported, but Reds has none. The rendered Reds DOM stays the same, and so do the screenshots. In this task only, the view passes a guide-aware i18n (Step 1); Task 4 replaces the view.

**Files:** `js/views/reds.js`, `js/charts/{compass,radar,diffstrip,ringvenn,dotmatrix,swatches}.js`, `js/ui/{chips,profiles,focusbar,detail}.js`, `data/reds.js`, `data/ui-strings.js`, `css/charts.css`, `css/layout.css`, `tests/unit/data-reds.test.mjs`, `tests/unit/data-profiles.test.mjs`, `tests/unit/guides.test.mjs`

- [ ] **Step 1: Failing tests**

1. In `tests/unit/data-reds.test.mjs` and `tests/unit/data-profiles.test.mjs`, replace every `reds.regions` with `reds.items`, and the test title `"profile keys match reds.regions ids"` with `"profile keys match reds.items ids"`.
2. Append to `tests/unit/guides.test.mjs`:

```js
import { uiStrings } from "../../data/ui-strings.js";

test("reds: the regions alias is gone and Reds-only words left ui-strings", () => {
  assert.equal("regions" in reds, false);
  for (const k of ["compass.delicate", "compass.structured", "compass.cool", "compass.warm",
    "colour.dark", "colour.tannin", "colour.tanninHigh", "colour.tanninLow"]) assert.equal(k in uiStrings, false, k);
  assert.ok(uiStrings["matrix.showAll"].en.includes("{n}"));
});
```

Run: `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: Data and strings**

- `data/reds.js`: delete the `get regions()` line.
- `data/ui-strings.js`: delete these keys: `colour.dark`, `colour.tannin`, `colour.tanninHigh`, `colour.tanninLow`, `compass.delicate`, `compass.structured`, `compass.cool`, `compass.warm`. Add, after `matrix.level3`:
  ```js
  "matrix.showAll": { en: "Show all {n}", zh: "顯示全部 {n} 款" },
  ```

- [ ] **Step 3: `js/views/reds.js` (interim; replaced in Task 4)**

1. Change the import to `import { html, clear } from "../svg.js";` and add `import { guideI18n } from "../i18n.js";`.
2. Rename the parameter: `export function renderReds(root, { i18n: baseI18n, focus }) {` and add as the first line of the body: `const i18n = guideI18n(baseI18n, reds);`.
3. Replace each `reds.regions` with `reds.items`. `renderChips(sec, reds.items, …)` becomes `renderChips(sec, reds, { i18n, focus })`.
4. Change `createDetail(document.body, reds.items, { i18n, onOpenProfile: … })` to also pass `guideId: reds.id`.

- [ ] **Step 4: `js/charts/compass.js`**

1. Delete the `LABEL` constant. Add `import { fill } from "../i18n.js";`.
2. Inside `draw()`:
   - `data.regions` → `data.items` (4 places).
   - Before the `plot`, add:
     ```js
     const inRange = (id) => (data.compass.ranges === "focused" ? focus.has(id) : focus.isShown(id));
     ```
     and change the ellipse filter to `.filter((r) => inRange(r.id))`.
   - Ellipse style becomes `` `--c: var(--c-${r.group})` ``. Mark: `m.style.setProperty("--c", `var(--c-${r.group})`)`.
   - Axis labels: `compass.delicate`→`compass.xLo`, `compass.structured`→`compass.xHi`, `compass.cool`→`compass.yHi`, `compass.warm`→`compass.yLo`. Data-table headers: `[i18n.ui("chart.region"), i18n.ui("compass.xHi"), i18n.ui("compass.yHi")]`.
   - In the marks map: `const l = data.compass.labels[r.id];`, and replace the `onActivate` with:
     ```js
     onActivate: () => onSelect(r.id, {
       en: fill(i18n.uiIn("en", "compass.position"), { x: r.map[0], y: r.map[1] }),
       zh: fill(i18n.uiIn("zh", "compass.position"), { x: r.map[0], y: r.map[1] }),
     }),
     ```
   - Point and label children:
     ```js
     svg("circle", { class: r.mark === "ring" ? "pt is-ring" : "pt", cx: x, cy: y, r: r.mark === "ring" ? 5 : 6 }),
     svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor, text: r.short }),
     ```
   - The data-table rows stay `[r.name, r.map[0], r.map[1]]`.

- [ ] **Step 5: `js/charts/radar.js` and `js/charts/diffstrip.js`**

radar.js:
1. `data.regions` → `data.items` (3 places).
2. `let local = ["barolo", "burgundy"];` → `let local = [...data.radarDefault];`.
3. Every `var(--c-${a.id})` becomes `var(--c-${a.group})`, and every `var(--c-${b.id})` becomes `var(--c-${b.group})` (shapes, vertices, title spans).
4. Every display use of `.name` becomes `.short`: option text, vertex labels, the aria-label, the title spans, preset text, the summarize `a:`/`b:`, and the dataTable caption and headers.

diffstrip.js:
1. `var(--c-${a.id})` → `var(--c-${a.group})`, and the same for `b`.
2. `a.name` / `b.name` → `a.short` / `b.short`.

- [ ] **Step 6: `js/charts/ringvenn.js`**

Directly after `const v = data.venn;` in `draw()`, add:

```js
const groupOf = (id) => data.items.find((it) => it.id === id).group;
const at = { ...AREAS, ...(v.at ?? {}) };
```

Then:
- The ring style becomes `` `--c: var(--c-${groupOf(s.members[0])})` ``.
- In the areas map, `const { x, y } = AREAS[key];` becomes `const { x, y } = at[key];`.

- [ ] **Step 7: `js/charts/dotmatrix.js`** (keep the current orientation only; Task 12 adds rows-as-items)

1. Delete `ABBR`. Inside `draw()`, add `const abbr = data.matrix.abbr;` and use `abbr[r.id]` in both places.
2. `data.regions` → `data.items`. Rename the local `regions` → `items`.
3. The cell style becomes `` `--c: var(--c-${r.group})` ``. The aria-label uses `r.short`.

- [ ] **Step 8: `js/charts/swatches.js`** (scatter only; Task 13 adds bands)

1. Delete `ROW_ORDER` and `LABEL`. Add `import { fill } from "../i18n.js";`.
2. After `byId`, add:
   ```js
   const cc = data.colourChart;
   const yi = data.radarAxes.findIndex((a) => a.id === cc.yAxis);
   const yOf = (r) => r.radar[yi];
   ```
3. `gradient(id, c)` takes a third parameter `edge`, used for the last stop in place of `"#f3e6e2"`. Pass `cc.edge` at both call sites.
4. Replace `extra` with:
   ```js
   const extra = (r) => {
     const v = { d: r.colour.depth, y: yOf(r) };
     return { en: fill(i18n.uiIn("en", "colour.detail"), v), zh: fill(i18n.uiIn("zh", "colour.detail"), v) };
   };
   ```
5. Row: `ROW_ORDER.map` → `cc.rowOrder.map`.
   - The row circle gets `class: cc.outline ? "is-outlined" : null`. `null` writes no attribute, so the Reds DOM is identical.
   - The name span text becomes `r.short`.
   - The label span text becomes `[r.colour.label, r.colour.transparency].filter(Boolean).map((x) => i18n.t(x)).join(" · ")`.
6. Scatter:
   - `data.regions` → `data.items`.
   - `Y(r.radar[0])` → `Y(yOf(r))`.
   - `LABEL[r.id]` → `cc.labels[r.id]`.
   - The disc class becomes `cc.outline ? "disc is-outlined" : "disc"`.
   - Label text and the aria-label use `r.short`.
   - Axis keys: `colour.dark`→`colour.xHi`, `colour.tanninHigh`→`colour.yHi`, `colour.tanninLow`→`colour.yLo`.
   - Table header `colour.tannin`→`colour.y`. Table rows: `[r.name, r.colour.depth, yOf(r)]`.

- [ ] **Step 9: UI modules**

`js/ui/chips.js` — replace the whole file (the grouped mode comes in Task 9):

```js
import { html, clear } from "../svg.js";
import { withFocusKept } from "./keepfocus.js";

// A row of item chips bound to the shared focus. Every section gets its own row.
export function renderChips(container, data, { i18n, focus }) {
  const list = html("ul", { class: "chips", "aria-label": i18n.ui("legend.hint") });
  container.append(list);

  const chip = (r, lang) => html("button", {
    type: "button", class: "chip", "data-region": r.id, "data-key": `chip:${r.id}`,
    "aria-pressed": String(focus.has(r.id)),
    style: `--chip-c: var(--c-${r.group})`, onclick: () => focus.toggle(r.id),
  }, [
    html("span", { class: r.mark === "ring" ? "dot is-ring" : "dot", "aria-hidden": "true" }),
    html("span", { class: "name", text: r.short }),
    lang === "zh" && r.zhName ? [
      document.createTextNode(" "),
      html("span", { class: "zh-name", lang: "zh-Hant-TW", text: r.zhName }),
    ] : null,
  ]);

  function draw() {
    const lang = i18n.getLang();
    list.setAttribute("aria-label", i18n.ui("legend.hint"));
    list.classList.toggle("is-focusing", focus.isActive());
    withFocusKept(list, () => {
      clear(list).append(...data.items.map((r) => html("li", {}, [chip(r, lang)])));
    });
  }
  draw();
  return { update: draw };
}
```

`js/ui/profiles.js`:
- The summary dot becomes `html("span", { class: r.mark === "ring" ? "dot is-ring" : "dot", style: `--pc: var(--c-${r.group})`, "aria-hidden": "true" })`.
- The comment says "item profiles" in place of "region profiles".

`js/ui/focusbar.js`: `byId[id].name` → `byId[id].short`.

`js/ui/detail.js`:
- The signature becomes `createDetail(container, items, { i18n, guideId, onOpenProfile })`.
- Rename `regions`→`items` inside.
- `href: `#/reds/regions`` becomes `` href: `#/${guideId}/regions` ``.

- [ ] **Step 10: CSS**

`css/layout.css`: replace `.profile .dot { … }` with:

```css
.profile .dot { width: 12px; height: 12px; border-radius: 50%; background: var(--pc); }
.profile .dot.is-ring { background: none; box-shadow: inset 0 0 0 2.5px var(--pc); }
.chip .dot.is-ring { background: none; box-shadow: inset 0 0 0 2px var(--chip-c); }
.chips.is-focusing .chip[aria-pressed="false"] .dot.is-ring { background: none; box-shadow: inset 0 0 0 2px var(--ghost); }
```

`css/charts.css`:
- Change the first comment to `/* Shared SVG chart styling. Item colours come from --c-<group> tokens. */`.
- After `.chart .mark.is-faded .lbl …`, add:

```css
.chart .pt.is-ring { fill: var(--paper); stroke: var(--c); stroke-width: 2.5; }
.chart .mark.is-faded .pt.is-ring { fill: var(--paper); stroke: var(--ghost); }
.chart .is-outlined { stroke: var(--rule); stroke-width: 1; }
```

- [ ] **Step 11: Check nothing still uses the old names**

Run: `grep -rn "data.regions\|\.regions\b\|var(--c-\${r.id})\|var(--c-\${a.id})\|compass.delicate\|colour.tannin" js data tests/unit`
Expected: no output.

- [ ] **Step 12: Run everything**

Run: `npm run test:unit && npx playwright test`
Expected: all pass, the 10 Reds visual baselines included. If a baseline fails, open the diff image under `test-results/` and fix the code. Don't re-record.

- [ ] **Step 13: Fingerprint and commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit
git add -A js data css sw.js tests/unit
git commit -m "refactor: charts and UI read items, groups and guide vocabulary"
```

---

### Task 4: One guide view, per-guide focus

**Files:**
- Create: `js/views/guide.js`
- Delete: `js/views/reds.js`
- Modify: `js/focus.js`, `js/app.js`, `sw.js` (ASSETS: replace `js/views/reds.js` with `js/views/guide.js`)
- Test: `tests/unit/focus.test.mjs`, `tests/e2e/shell.spec.mjs`

- [ ] **Step 1: Failing unit tests** (append to `tests/unit/focus.test.mjs`; add `focusKey, migrateFocusKey` to its import)

```js
const memStorage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};

test("focusKey is per guide", () => {
  assert.equal(focusKey("reds"), "wfg.focus.reds");
  assert.equal(focusKey("whites"), "wfg.focus.whites");
});

test("migrateFocusKey moves the round 1 key to wfg.focus.reds once", () => {
  const s = memStorage({ "wfg.focus": "barolo,burgundy" });
  migrateFocusKey(s);
  assert.equal(s.getItem("wfg.focus"), null);
  assert.equal(s.getItem("wfg.focus.reds"), "barolo,burgundy");
});

test("migrateFocusKey never overwrites a newer reds key", () => {
  const s = memStorage({ "wfg.focus": "barolo", "wfg.focus.reds": "bordeaux" });
  migrateFocusKey(s);
  assert.equal(s.getItem("wfg.focus.reds"), "bordeaux");
  assert.equal(s.getItem("wfg.focus"), null);
});

test("migrateFocusKey tolerates missing or throwing storage", () => {
  migrateFocusKey(null);
  migrateFocusKey({ getItem() { throw new Error("blocked"); } });
});
```

Run: `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: Implement** (append to `js/focus.js`)

```js
export const focusKey = (guideId) => `wfg.focus.${guideId}`;

// Round 1 kept the Reds focus under "wfg.focus"; move it once, never clobbering newer data.
export function migrateFocusKey(storage) {
  try {
    const old = storage?.getItem("wfg.focus");
    if (old == null) return;
    if (storage.getItem(focusKey("reds")) == null) storage.setItem(focusKey("reds"), old);
    storage.removeItem("wfg.focus");
  } catch { /* storage unavailable: nothing to migrate */ }
}
```

Run: `npm run test:unit`. Expected: PASS.

- [ ] **Step 3: Update the e2e expectation and add the migration test** (`tests/e2e/shell.spec.mjs`)

In "Back restores focus from history", change `localStorage.getItem("wfg.focus")` to `localStorage.getItem("wfg.focus.reds")`. Then append:

```js
test("round 1 focus key migrates to the Reds guide", async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("wfg.focus", "burgundy"); });
  await page.goto("./#/reds/map");
  await page.reload();
  await expect(page.locator(".focus-bar .names")).toHaveText("Burgundy");
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus.reds"))).toBe("burgundy");
});

test("the guide root carries data-guide", async ({ page }) => {
  await page.goto("./#/reds");
  await expect(page.locator("html")).toHaveAttribute("data-guide", "reds");
});
```

Run: `npx playwright test tests/e2e/shell.spec.mjs`. Expected: these 3 tests FAIL.

- [ ] **Step 4: Create `js/views/guide.js`**

This is `js/views/reds.js` generalised. Write the whole file:

```js
import { html, clear } from "../svg.js";
import { guideI18n } from "../i18n.js";
import { renderChips } from "../ui/chips.js";
import { renderFocusBar } from "../ui/focusbar.js";
import { createDetail } from "../ui/detail.js";
import { renderProfiles } from "../ui/profiles.js";
import { renderCompass } from "../charts/compass.js";
import { renderRadar } from "../charts/radar.js";
import { renderRingVenn } from "../charts/ringvenn.js";
import { renderDotMatrix } from "../charts/dotmatrix.js";
import { renderSwatches } from "../charts/swatches.js";

// Chart modules per section; the same for every guide.
const SECTION_CHARTS = {
  map: [renderCompass],
  radar: [renderRadar],
  aroma: [renderRingVenn, renderDotMatrix],
  colour: [renderSwatches],
};

const SECTION_IDS = ["map", "radar", "aroma", "colour", "regions"];

// Renders one guide (data/reds.js, data/whites.js …). guide.ui overrides interface words.
export function renderGuide(root, guide, { i18n: baseI18n, focus }) {
  const i18n = guideI18n(baseI18n, guide);
  const docEl = document.documentElement;
  docEl.dataset.guide = guide.id;   // scopes the guide's palette (css/tokens.css)
  clear(root);
  const parts = [];       // everything with an update()
  const textNodes = [];   // [node, getter] pairs refreshed on language change
  const bindText = (node, get) => { textNodes.push([node, get]); node.textContent = get(); return node; };

  const view = html("div", { class: "guide" });
  root.append(view);
  view.append(bindText(html("h1", { class: "guide-title" }), () => i18n.t(guide.title)));

  const tabs = html("nav", { class: "section-tabs" });
  tabs.setAttribute("aria-label", i18n.ui("sections.label"));
  SECTION_IDS.forEach((id) => tabs.append(bindText(
    html("a", { href: `#/${guide.id}/${id}`, "data-section": id, "aria-current": "false" }), () => i18n.ui(`section.${id}`))));
  view.append(tabs);

  try {
    parts.push(renderFocusBar(view, guide.items, { i18n, focus }));
  } catch (err) {
    console.error("FocusBar render error:", err);
  }

  let profiles;
  const detail = createDetail(document.body, guide.items, { i18n, guideId: guide.id, onOpenProfile: (id) => profiles.open(id) });
  parts.push(detail);
  const ctx = { i18n, focus, onSelect: (id, extra) => detail.open(id, extra) };

  for (const id of SECTION_IDS) {
    const meta = guide.sections[id];
    const sec = html("section", { class: "section", id, "aria-labelledby": `${id}-title` });
    sec.append(
      bindText(html("p", { class: "kicker" }), () => i18n.t(meta.kicker)),
      bindText(html("h2", { id: `${id}-title` }), () => i18n.t(meta.title)),
      bindText(html("p", { class: "takeaway" }), () => i18n.t(meta.takeaway))
    );
    if (id === "regions") {
      try {
        profiles = renderProfiles(sec, guide.items, { i18n });
        parts.push(profiles);
      } catch (err) {
        console.error("Profiles render error:", err);
      }
    } else {
      for (const renderChart of SECTION_CHARTS[id]) {
        const slot = html("div", { class: "chart-slot" });
        sec.append(slot);
        try {
          parts.push(renderChart(slot, guide, ctx));
        } catch (err) {
          console.error("Chart render error:", err);
          slot.append(html("p", { class: "note chart-error", text: i18n.ui("chart.unavailable") }));
        }
      }
      try {
        parts.push(renderChips(sec, guide, { i18n, focus }));
      } catch (err) {
        console.error("Chips render error:", err);
      }
    }
    view.append(sec);
  }

  root.append(bindText(html("footer", { class: "caveat" }), () => i18n.t(guide.caveat)));

  const offFocus = focus.onFocusChange(() => parts.forEach((p) => {
    try {
      p.update?.();
    } catch (err) {
      console.error("Part update error:", err);
    }
  }));

  // Scroll-spy: mark the section tab of the section nearest the top.
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      tabs.querySelectorAll("a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.section === e.target.id)));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  view.querySelectorAll(".section").forEach((s) => spy.observe(s));

  return {
    update() {
      tabs.setAttribute("aria-label", i18n.ui("sections.label"));
      textNodes.forEach(([node, get]) => { node.textContent = get(); });
      parts.forEach((p) => {
        try {
          (p.onLang ?? p.update)?.();
        } catch (err) {
          console.error("Part update error:", err);
        }
      });
    },
    scrollTo(section) {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    destroy() {
      offFocus();
      spy.disconnect();
      parts.forEach((p) => p.destroy?.());
      if (docEl.dataset.guide === guide.id) delete docEl.dataset.guide;
    },
  };
}
```

Then `git rm js/views/reds.js`.

- [ ] **Step 5: Rewrite `js/app.js`**

Write the whole file:

```js
import { createI18n } from "./i18n.js";
import { createFocus, parseFocusParam, formatFocusParam, focusKey, migrateFocusKey } from "./focus.js";
import { uiStrings } from "../data/ui-strings.js";
import { reds } from "../data/reds.js";
import { renderGuide } from "./views/guide.js";
import { renderSoon } from "./views/soon.js";

const storage = (() => { try { localStorage.setItem("wfg.t", "1"); localStorage.removeItem("wfg.t"); return localStorage; } catch { return null; } })();
const read = (key) => { try { return storage?.getItem(key) ?? null; } catch { return null; } };
const i18n = createI18n({ storage, strings: uiStrings });
migrateFocusKey(storage);

// Guides with content; every other tab shows "Coming soon".
const GUIDES = { reds };
const IDS = Object.fromEntries(Object.entries(GUIDES).map(([tab, g]) => [tab, g.items.map((it) => it.id)]));
const FOCUS = Object.fromEntries(Object.keys(GUIDES).map((tab) => [tab, createFocus({ validIds: IDS[tab] })]));
// Guide entries come last so they replace a "soon" placeholder once a guide exists.
const VIEWS = {
  reds: renderSoon, whites: renderSoon, burgundy: renderSoon, log: renderSoon,
  ...Object.fromEntries(Object.entries(GUIDES).map(([tab, g]) => [tab, (root, ctx) => renderGuide(root, g, ctx)])),
};

const viewRoot = document.getElementById("view");
let current = { tab: null, view: null };

function parseHash() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [tab, section] = path.split("/");
  return { tab: VIEWS[tab] ? tab : null, section, query };
}

// The URL carries the open guide's focus only.
function writeUrl() {
  const { tab, section } = parseHash();
  const path = `#/${tab ?? "reds"}${section ? "/" + section : ""}`;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  params.delete("focus");
  const f = FOCUS[tab ?? "reds"];
  const parts = [params.toString(), f ? formatFocusParam(f.get()) : ""].filter(Boolean);
  history.replaceState(null, "", parts.length ? `${path}?${parts.join("&")}` : path);
}

// Restore each guide's focus from storage; the URL (read in route) wins for the open guide.
for (const [tab, f] of Object.entries(FOCUS)) {
  const stored = read(focusKey(tab));
  if (stored) f.set(stored.split(","));
  f.onFocusChange((ids) => {
    try { storage?.setItem(focusKey(tab), ids.join(",")); } catch {}
    if (parseHash().tab === tab) writeUrl();
  });
}

function applyShellLanguage() {
  const lang = i18n.getLang();
  document.documentElement.lang = lang === "zh" ? "zh-Hant-TW" : "en";
  document.title = i18n.ui("site.title");
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = i18n.ui(n.dataset.i18n); });
  document.querySelectorAll("#lang-toggle [data-lang]").forEach((n) => n.setAttribute("aria-current", String(n.dataset.lang === lang)));
  document.getElementById("lang-toggle").setAttribute("aria-label", i18n.ui("lang.switch"));
}

function route() {
  const { tab, section } = parseHash();
  if (!tab) { location.replace("#/reds"); return; }
  const focus = FOCUS[tab];
  const fromUrl = focus ? parseFocusParam(location.hash, IDS[tab]) : null;
  if (fromUrl) focus.set(fromUrl);
  else writeUrl();
  document.querySelectorAll(".tabbar [data-tab]").forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (current.tab !== tab) {
    current.view?.destroy();
    current = { tab, view: VIEWS[tab](viewRoot, { i18n, focus }) };
    window.scrollTo(0, 0);
  } else if (!section) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (section) current.view.scrollTo?.(section);
}

document.getElementById("lang-toggle").addEventListener("click", () => {
  i18n.setLang(i18n.getLang() === "en" ? "zh" : "en");
});
i18n.onLangChange(() => { applyShellLanguage(); current.view?.update(); });

document.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest('a[href^="#/"]');
  if (a && a.getAttribute("href") === location.hash.split("?")[0]) { e.preventDefault(); route(); }
});

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.addEventListener("hashchange", route);
applyShellLanguage();
route();

const swWanted = !["localhost", "127.0.0.1"].includes(location.hostname) || new URLSearchParams(location.search).has("sw");
if ("serviceWorker" in navigator && swWanted) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then((reg) => {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") reg.update().catch(() => {});
    });
  }).catch((err) => console.warn("Offline support unavailable:", err));
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
}
```

- [ ] **Step 6: Service worker list**

In `sw.js` `ASSETS`, replace `"js/views/reds.js",` with `"js/views/guide.js",`.

- [ ] **Step 7: Run everything**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`
Expected: all pass, including the 3 new or changed shell tests and the 10 visual baselines.

- [ ] **Step 8: Commit**

```bash
git add -A js sw.js tests
git commit -m "refactor: one guide view; per-guide focus with round 1 key migration"
```

---

### Task 5: Whites core data

**Files:**
- Create: `data/whites.js`, `data/whites-profiles.js`, `tests/unit/data-whites.test.mjs`
- Modify: `tests/unit/guides.test.mjs` (add whites to `GUIDES`), `sw.js` (ASSETS: add `"data/whites.js"`, `"data/whites-profiles.js"` after `"data/reds-profiles.js"`)

- [ ] **Step 1: Failing data test** — `tests/unit/data-whites.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { whites } from "../../data/whites.js";

const IDS = ["chablis", "cote-de-beaune", "sancerre", "chenin", "pessac", "sauternes", "condrieu",
  "hermitage-blanc", "mosel-kabinett", "riesling-gg", "gruner", "austrian-riesling", "jura-ouille", "jura-voile"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
function bilingualHoles(node, path = "whites") {
  if (Array.isArray(node)) return node.flatMap((v, i) => bilingualHoles(v, `${path}[${i}]`));
  if (node && typeof node === "object") {
    if ("en" in node || "zh" in node) return isBi(node) ? [] : [path];
    return Object.entries(node).flatMap(([k, v]) => bilingualHoles(v, `${path}.${k}`));
  }
  return [];
}
const by = Object.fromEntries(whites.items.map((it) => [it.id, it]));

test("every bilingual text has en and zh", () => {
  assert.deepEqual(bilingualHoles({ ...whites, items: whites.items.map(({ profile, ...it }) => it) }), []);
});

test("14 styles in spec order, 7 regions, groups and marks per spec §3.1", () => {
  assert.deepEqual(whites.items.map((it) => it.id), IDS);
  assert.deepEqual(whites.groups.map((g) => g.id), ["burgundy", "loire", "bordeaux", "rhone", "germany", "austria", "jura"]);
  const gm = Object.fromEntries(whites.items.map((it) => [it.id, `${it.group}/${it.mark}`]));
  assert.deepEqual(gm, {
    chablis: "burgundy/dot", "cote-de-beaune": "burgundy/ring", sancerre: "loire/dot", chenin: "loire/ring",
    pessac: "bordeaux/dot", sauternes: "bordeaux/ring", condrieu: "rhone/dot", "hermitage-blanc": "rhone/ring",
    "mosel-kabinett": "germany/dot", "riesling-gg": "germany/ring", gruner: "austria/dot",
    "austrian-riesling": "austria/ring", "jura-ouille": "jura/dot", "jura-voile": "jura/ring",
  });
});

test("radar axes in spec order", () => {
  assert.deepEqual(whites.radarAxes.map((a) => a.id), ["acidity", "body", "sweetness", "aromatic", "ripeness", "oak", "mineral", "oxidative"]);
});

test("scores, map and colour depth match spec §3.2", () => {
  const got = Object.fromEntries(whites.items.map((it) => [it.id, [it.map, it.radar, it.colour.depth]]));
  assert.deepEqual(got, {
    chablis: [[1.8, 1.5], [5, 2, 1, 2, 2, 1, 5, 1], 1.5],
    "cote-de-beaune": [[4.0, 2.2], [3, 4, 1, 3, 3, 5, 3, 2], 3.0],
    sancerre: [[1.8, 3.6], [5, 2, 1, 4, 2, 1, 4, 1], 1.2],
    chenin: [[3.0, 3.0], [5, 3, 3, 3, 3, 2, 4, 2], 2.6],
    pessac: [[3.4, 2.6], [3, 4, 1, 3, 3, 4, 2, 1], 2.6],
    sauternes: [[4.8, 4.2], [3, 5, 5, 4, 5, 3, 1, 2], 4.8],
    condrieu: [[4.3, 4.8], [2, 4, 1, 5, 5, 2, 1, 1], 2.8],
    "hermitage-blanc": [[4.6, 2.0], [2, 5, 1, 2, 4, 3, 2, 2], 3.4],
    "mosel-kabinett": [[1.3, 4.2], [5, 1, 3, 4, 3, 1, 4, 1], 1.3],
    "riesling-gg": [[2.9, 3.4], [5, 4, 1, 3, 3, 1, 4, 1], 2.0],
    gruner: [[2.3, 2.6], [4, 3, 1, 3, 2, 1, 3, 1], 1.4],
    "austrian-riesling": [[2.1, 3.2], [4, 3, 1, 3, 4, 1, 5, 1], 1.8],
    "jura-ouille": [[2.6, 1.8], [4, 3, 1, 2, 2, 2, 4, 1], 2.2],
    "jura-voile": [[3.9, 3.7], [4, 3, 1, 4, 2, 2, 3, 5], 4.2],
  });
});

test("simulated colours match spec §3.3", () => {
  const got = Object.fromEntries(whites.items.map((it) => [it.id, `${it.colour.core} ${it.colour.rim}`]));
  assert.deepEqual(got, {
    chablis: "#e9e3a6 #f6f3d6", "cote-de-beaune": "#e5c66a #f2e3b0", sancerre: "#ece8b0 #f7f5dc",
    chenin: "#e8d27c #f4e9c0", pessac: "#e6cc78 #f3e6bd", sauternes: "#d99a2b #edcb8a",
    condrieu: "#e8cf6e #f4e7b6", "hermitage-blanc": "#ddb752 #eed9a2", "mosel-kabinett": "#ebe6a8 #f7f4d8",
    "riesling-gg": "#e7da8c #f4edc6", gruner: "#e4e4a0 #f3f3d4", "austrian-riesling": "#e9df96 #f5f0cd",
    "jura-ouille": "#e6d388 #f3eac4", "jura-voile": "#cf9a35 #e8c88a",
  });
});

test("aroma matrix is 14 × 10 in 0–3, exactly spec §3.5, with key cues", () => {
  assert.deepEqual(whites.aromas.map((a) => a.id),
    ["citrus", "green", "stone", "tropical", "floral", "honey", "butter", "mineral", "nutty", "pepper"]);
  const row = (id) => whites.aromas.map((a) => a.values[IDS.indexOf(id)]);
  assert.deepEqual(row("chablis"), [3, 1, 1, 0, 1, 0, 1, 3, 0, 0]);
  assert.deepEqual(row("gruner"), [3, 2, 1, 0, 1, 0, 0, 2, 0, 3]);
  assert.deepEqual(row("jura-voile"), [2, 0, 1, 0, 0, 0, 0, 1, 3, 2]);
  assert.deepEqual(row("sauternes"), [2, 0, 2, 3, 1, 3, 2, 0, 1, 0]);
  whites.aromas.forEach((a) => { assert.equal(a.values.length, 14); a.values.forEach((v) => assert.ok([0, 1, 2, 3].includes(v))); assert.ok(isBi(a.short)); });
  assert.deepEqual(whites.signatureAromas, {
    chablis: "mineral", "cote-de-beaune": "butter", sancerre: "green", chenin: "honey", pessac: "butter",
    sauternes: "honey", condrieu: "tropical", "hermitage-blanc": "nutty", "mosel-kabinett": "floral",
    "riesling-gg": "mineral", gruner: "pepper", "austrian-riesling": "stone", "jura-ouille": "mineral", "jura-voile": "nutty",
  });
});

test("venn: three grape sets with spec members", () => {
  assert.deepEqual(whites.venn.sets.map((s) => [s.id, s.members]), [
    ["chardonnay", ["chablis", "cote-de-beaune", "jura-ouille"]],
    ["sauvignon", ["sancerre", "pessac"]],
    ["riesling", ["mosel-kabinett", "riesling-gg", "austrian-riesling"]],
  ]);
  assert.deepEqual(Object.keys(whites.venn.areas).sort(), ["a", "ab", "abc", "ac", "b", "bc", "c"]);
});

test("stories and presets are the four spec pairs", () => {
  const pairs = [["chablis", "cote-de-beaune"], ["mosel-kabinett", "riesling-gg"], ["sancerre", "pessac"], ["jura-ouille", "jura-voile"]];
  assert.deepEqual(whites.stories.map((s) => s.focus), pairs);
  assert.deepEqual(whites.radarPresets, pairs);
});

test("colour chart: bands layout, sweetness on bands, pale → deep row order", () => {
  const cc = whites.colourChart;
  assert.equal(cc.layout, "bands");
  assert.equal(cc.yAxis, "sweetness");
  const si = whites.radarAxes.findIndex((a) => a.id === "sweetness");
  const bandValues = cc.bands.map((b) => b.value);
  whites.items.forEach((it) => assert.ok(bandValues.includes(it.radar[si]), it.id));
  assert.deepEqual(cc.rowOrder, ["sancerre", "mosel-kabinett", "gruner", "chablis", "austrian-riesling", "riesling-gg",
    "jura-ouille", "chenin", "pessac", "condrieu", "cote-de-beaune", "hermitage-blanc", "jura-voile", "sauternes"]);
});

test("personas are unique; every item has the detail-card texts", () => {
  const personas = whites.items.map((it) => it.persona.en);
  assert.equal(new Set(personas).size, 14);
  whites.items.forEach((it) => ["grape", "persona", "impression", "aromas"].forEach((k) => assert.ok(isBi(it[k]), `${it.id}.${k}`)));
  assert.equal(by["jura-voile"].zhName, "侏羅酒花下熟成（黃酒）");
});
```

Then in `tests/unit/guides.test.mjs`:
1. Add `import { whites } from "../../data/whites.js";`.
2. Change `const GUIDES = [reds];` to `const GUIDES = [reds, whites];`.

Run: `npm run test:unit`. Expected: FAIL (module not found).

- [ ] **Step 2: Create `data/whites-profiles.js`** (filled in by Tasks 6–7)

```js
// Nine-field style profiles, one file per style in data/profiles/whites/.
// Tasks 6–7 of the round 2 plan add the imports.
export const whitesProfiles = {};
```

- [ ] **Step 3: Create `data/whites.js`**

```js
// Old World Whites — core content. Scores are illustrative ordinal heuristics (1–5),
// not measurements. Source: round 2 design (docs/plans/2026-11-27-wine-guide-round2-whites-design.md).
import { whitesProfiles } from "./whites-profiles.js";

const groups = [
  { id: "burgundy", name: { en: "Burgundy", zh: "勃根地" } },
  { id: "loire", name: { en: "Loire", zh: "羅亞爾河" } },
  { id: "bordeaux", name: { en: "Bordeaux", zh: "波爾多" } },
  { id: "rhone", name: { en: "Rhône", zh: "隆河" } },
  { id: "germany", name: { en: "Germany", zh: "德國" } },
  { id: "austria", name: { en: "Austria", zh: "奧地利" } },
  { id: "jura", name: { en: "Jura", zh: "侏羅" } },
];

const PALE_GREEN = { en: "Pale lemon, green tints", zh: "淡檸檬黃帶綠" };
const LEMON = { en: "Lemon", zh: "檸檬黃" };
const LEMON_GOLD = { en: "Lemon-gold", zh: "檸檬金" };
const GOLD = { en: "Gold", zh: "金黃" };

const items = [
  { id: "chablis", name: "Chablis", short: "Chablis", zhName: "夏布利", group: "burgundy", mark: "dot",
    grape: { en: "Chardonnay", zh: "夏多內" },
    persona: { en: "The Ascetic", zh: "苦行僧" },
    impression: { en: "Steel, chalk and sea air", zh: "鋼鐵、白堊與海風" },
    aromas: { en: "Lemon, green apple, oyster shell, wet stone", zh: "檸檬、青蘋果、牡蠣殼、濕石" },
    radar: [5, 2, 1, 2, 2, 1, 5, 1], map: [1.8, 1.5],
    colour: { core: "#e9e3a6", rim: "#f6f3d6", depth: 1.5, label: PALE_GREEN } },
  { id: "cote-de-beaune", name: "Côte de Beaune (Meursault, Puligny)", short: "Côte de Beaune", zhName: "伯恩丘", group: "burgundy", mark: "ring",
    grape: { en: "Chardonnay", zh: "夏多內" },
    persona: { en: "The Patron of the Arts", zh: "藝術贊助人" },
    impression: { en: "Polished richness, held up by acidity", zh: "圓潤華美，酸度撐腰" },
    aromas: { en: "Ripe lemon, hazelnut, brioche, toasted oak, flint", zh: "熟檸檬、榛果、布里歐、烤橡木、燧石" },
    radar: [3, 4, 1, 3, 3, 5, 3, 2], map: [4.0, 2.2],
    colour: { core: "#e5c66a", rim: "#f2e3b0", depth: 3.0, label: GOLD } },
  { id: "sancerre", name: "Sancerre / Pouilly-Fumé", short: "Sancerre", zhName: "松塞爾／普依芙美", group: "loire", mark: "dot",
    grape: { en: "Sauvignon Blanc", zh: "白蘇維濃" },
    persona: { en: "The Sprinter", zh: "短跑選手" },
    impression: { en: "Bright, grassy, flinty snap", zh: "明亮、青草、燧石般爽脆" },
    aromas: { en: "Grapefruit, cut grass, gooseberry, flint, chalk", zh: "葡萄柚、青草、醋栗、燧石、白堊" },
    radar: [5, 2, 1, 4, 2, 1, 4, 1], map: [1.8, 3.6],
    colour: { core: "#ece8b0", rim: "#f7f5dc", depth: 1.2, label: { en: "Very pale lemon, green tints", zh: "極淺檸檬黃帶綠" } } },
  { id: "chenin", name: "Chenin Blanc (Vouvray, Savennières)", short: "Chenin", zhName: "白梢楠", group: "loire", mark: "ring",
    grape: { en: "Chenin Blanc", zh: "白梢楠" },
    persona: { en: "The Shape-Shifter", zh: "變形者" },
    impression: { en: "Bone-dry to honeyed, always taut", zh: "從極不甜到蜜甜，始終緊緻" },
    aromas: { en: "Quince, baked apple, chamomile, beeswax, honey", zh: "榲桲、烤蘋果、洋甘菊、蜂蠟、蜂蜜" },
    radar: [5, 3, 3, 3, 3, 2, 4, 2], map: [3.0, 3.0],
    colour: { core: "#e8d27c", rim: "#f4e9c0", depth: 2.6, label: LEMON_GOLD } },
  { id: "pessac", name: "Pessac-Léognan blanc", short: "Pessac", zhName: "貝沙克-雷奧良白酒", group: "bordeaux", mark: "dot",
    grape: { en: "Sauvignon Blanc–Sémillon", zh: "白蘇維濃–榭密雍" },
    persona: { en: "The Tailor", zh: "裁縫師" },
    impression: { en: "Citrus and smoke in a tailored cut", zh: "柑橘與煙燻，剪裁合身" },
    aromas: { en: "Lemon, grapefruit, cut grass, beeswax, toasty oak", zh: "檸檬、葡萄柚、青草、蜂蠟、烘烤橡木" },
    radar: [3, 4, 1, 3, 3, 4, 2, 1], map: [3.4, 2.6],
    colour: { core: "#e6cc78", rim: "#f3e6bd", depth: 2.6, label: LEMON_GOLD } },
  { id: "sauternes", name: "Sauternes", short: "Sauternes", zhName: "蘇玳", group: "bordeaux", mark: "ring",
    grape: { en: "Sémillon–Sauvignon Blanc", zh: "榭密雍–白蘇維濃" },
    persona: { en: "The Alchemist", zh: "鍊金術士" },
    impression: { en: "Noble rot turns sugar into gold", zh: "貴腐將糖化為金" },
    aromas: { en: "Apricot, honey, saffron, marmalade, vanilla", zh: "杏桃、蜂蜜、番紅花、橙皮果醬、香草" },
    radar: [3, 5, 5, 4, 5, 3, 1, 2], map: [4.8, 4.2],
    colour: { core: "#d99a2b", rim: "#edcb8a", depth: 4.8, label: { en: "Deep gold-amber", zh: "深金琥珀" } } },
  { id: "condrieu", name: "Condrieu", short: "Condrieu", zhName: "恭得里奧", group: "rhone", mark: "dot",
    grape: { en: "Viognier", zh: "維歐尼耶" },
    persona: { en: "The Hedonist", zh: "享樂主義者" },
    impression: { en: "Heady perfume, soft and lush", zh: "濃郁香氣，柔軟豐盈" },
    aromas: { en: "Apricot, peach, honeysuckle, violet, ginger", zh: "杏桃、桃子、忍冬、紫羅蘭、薑" },
    radar: [2, 4, 1, 5, 5, 2, 1, 1], map: [4.3, 4.8],
    colour: { core: "#e8cf6e", rim: "#f4e7b6", depth: 2.8, label: LEMON_GOLD } },
  { id: "hermitage-blanc", name: "Hermitage blanc", short: "Hermitage", zhName: "艾米達吉白酒", group: "rhone", mark: "ring",
    grape: { en: "Marsanne–Roussanne", zh: "馬珊–胡珊" },
    persona: { en: "The Monolith", zh: "巨石" },
    impression: { en: "Broad, waxy, slow to reveal itself", zh: "寬厚、蠟質、緩慢展現" },
    aromas: { en: "Pear, almond, beeswax, honeysuckle, hazelnut", zh: "西洋梨、杏仁、蜂蠟、忍冬、榛果" },
    radar: [2, 5, 1, 2, 4, 3, 2, 2], map: [4.6, 2.0],
    colour: { core: "#ddb752", rim: "#eed9a2", depth: 3.4, label: GOLD } },
  { id: "mosel-kabinett", name: "Mosel Riesling Kabinett", short: "Kabinett", zhName: "摩塞爾麗絲玲珍藏級", group: "germany", mark: "dot",
    grape: { en: "Riesling", zh: "麗絲玲" },
    persona: { en: "The Ballerina", zh: "芭蕾舞者" },
    impression: { en: "Feather-light, sweet-tart, electric", zh: "輕盈如羽、酸甜、帶電般活潑" },
    aromas: { en: "Green apple, lime, peach, white flowers, slate", zh: "青蘋果、萊姆、桃子、白花、板岩" },
    radar: [5, 1, 3, 4, 3, 1, 4, 1], map: [1.3, 4.2],
    colour: { core: "#ebe6a8", rim: "#f7f4d8", depth: 1.3, label: PALE_GREEN } },
  { id: "riesling-gg", name: "Riesling Trocken / GG", short: "Riesling GG", zhName: "不甜麗絲玲／特級園", group: "germany", mark: "ring",
    grape: { en: "Riesling", zh: "麗絲玲" },
    persona: { en: "The Architect", zh: "建築師" },
    impression: { en: "Dry, taut and built to last", zh: "不甜、緊緻、為陳年而生" },
    aromas: { en: "Lime, white peach, slate, smoke; petrol with age", zh: "萊姆、白桃、板岩、煙燻；陳年後帶汽油味" },
    radar: [5, 4, 1, 3, 3, 1, 4, 1], map: [2.9, 3.4],
    colour: { core: "#e7da8c", rim: "#f4edc6", depth: 2.0, label: LEMON } },
  { id: "gruner", name: "Grüner Veltliner", short: "Grüner", zhName: "綠維特利納", group: "austria", mark: "dot",
    grape: { en: "Grüner Veltliner", zh: "綠維特利納" },
    persona: { en: "The Gardener", zh: "園丁" },
    impression: { en: "Peppery, green and crisp", zh: "胡椒感、青綠、清爽" },
    aromas: { en: "White pepper, green apple, lime, lentil, celery", zh: "白胡椒、青蘋果、萊姆、扁豆、芹菜" },
    radar: [4, 3, 1, 3, 2, 1, 3, 1], map: [2.3, 2.6],
    colour: { core: "#e4e4a0", rim: "#f3f3d4", depth: 1.4, label: PALE_GREEN } },
  { id: "austrian-riesling", name: "Austrian Riesling", short: "AT Riesling", zhName: "奧地利麗絲玲", group: "austria", mark: "ring",
    grape: { en: "Riesling", zh: "麗絲玲" },
    persona: { en: "The Mountaineer", zh: "登山家" },
    impression: { en: "Dry, ripe and stony", zh: "不甜、成熟、帶岩石感" },
    aromas: { en: "Apricot, lime, peach, wet stone", zh: "杏桃、萊姆、桃子、濕石" },
    radar: [4, 3, 1, 3, 4, 1, 5, 1], map: [2.1, 3.2],
    colour: { core: "#e9df96", rim: "#f5f0cd", depth: 1.8, label: LEMON } },
  { id: "jura-ouille", name: "Jura ouillé", short: "Jura ouillé", zhName: "侏羅添桶白酒", group: "jura", mark: "dot",
    grape: { en: "Chardonnay, Savagnin", zh: "夏多內、莎瓦涅" },
    persona: { en: "The Purist", zh: "純粹主義者" },
    impression: { en: "Fresh, saline, quietly intense", zh: "清新、鹹感、內斂而集中" },
    aromas: { en: "Lemon, green apple, hazelnut, chalk, saline", zh: "檸檬、青蘋果、榛果、白堊、鹹感" },
    radar: [4, 3, 1, 2, 2, 2, 4, 1], map: [2.6, 1.8],
    colour: { core: "#e6d388", rim: "#f3eac4", depth: 2.2, label: LEMON_GOLD } },
  { id: "jura-voile", name: "Jura sous voile (Vin Jaune)", short: "Jura voile", zhName: "侏羅酒花下熟成（黃酒）", group: "jura", mark: "ring",
    grape: { en: "Savagnin", zh: "莎瓦涅" },
    persona: { en: "The Mystic", zh: "神秘主義者" },
    impression: { en: "Under the veil: walnut, curry, endless", zh: "酒花之下：核桃、咖哩、餘韻無盡" },
    aromas: { en: "Walnut, curry spice, dried apple, almond, sea salt", zh: "核桃、咖哩香料、蘋果乾、杏仁、海鹽" },
    radar: [4, 3, 1, 4, 2, 2, 3, 5], map: [3.9, 3.7],
    colour: { core: "#cf9a35", rim: "#e8c88a", depth: 4.2, label: { en: "Deep gold", zh: "深金黃" } } },
].map((it) => ({ ...it, profile: whitesProfiles[it.id] }));

// Aroma families (columns of the matrix). MATRIX rows follow the spec table, one per style.
const AROMA_COLUMNS = [
  { id: "citrus", label: { en: "Citrus", zh: "柑橘" }, short: { en: "Citrus", zh: "柑橘" } },
  { id: "green", label: { en: "Green & herbal", zh: "青草與草本" }, short: { en: "Green", zh: "青草" } },
  { id: "stone", label: { en: "Stone fruit", zh: "核果" }, short: { en: "Stone fruit", zh: "核果" } },
  { id: "tropical", label: { en: "Tropical & apricot", zh: "熱帶與杏桃" }, short: { en: "Tropical", zh: "熱帶" } },
  { id: "floral", label: { en: "Floral", zh: "花香" }, short: { en: "Floral", zh: "花香" } },
  { id: "honey", label: { en: "Honey & botrytis", zh: "蜂蜜與貴腐" }, short: { en: "Honey", zh: "蜂蜜" } },
  { id: "butter", label: { en: "Butter & toast", zh: "奶油與烘烤" }, short: { en: "Butter", zh: "奶油" } },
  { id: "mineral", label: { en: "Mineral & flint", zh: "礦物與燧石" }, short: { en: "Mineral", zh: "礦物" } },
  { id: "nutty", label: { en: "Nutty & oxidative", zh: "堅果與氧化" }, short: { en: "Nutty", zh: "堅果" } },
  { id: "pepper", label: { en: "Pepper & spice", zh: "胡椒與香料" }, short: { en: "Spice", zh: "辛香" } },
];
//                    cit grn stn trp flo hon but min nut pep
const MATRIX = {
  chablis:             [3, 1, 1, 0, 1, 0, 1, 3, 0, 0],
  "cote-de-beaune":    [2, 0, 2, 1, 1, 1, 3, 2, 1, 0],
  sancerre:            [3, 3, 1, 0, 1, 0, 0, 3, 0, 0],
  chenin:              [2, 1, 2, 1, 2, 2, 1, 2, 1, 0],
  pessac:              [3, 2, 1, 1, 1, 1, 3, 1, 0, 0],
  sauternes:           [2, 0, 2, 3, 1, 3, 2, 0, 1, 0],
  condrieu:            [1, 0, 3, 3, 3, 1, 1, 0, 0, 0],
  "hermitage-blanc":   [1, 0, 2, 1, 2, 2, 1, 1, 2, 0],
  "mosel-kabinett":    [3, 1, 3, 1, 3, 1, 0, 3, 0, 0],
  "riesling-gg":       [3, 1, 3, 1, 2, 0, 0, 3, 0, 0],
  gruner:              [3, 2, 1, 0, 1, 0, 0, 2, 0, 3],
  "austrian-riesling": [3, 1, 3, 1, 2, 0, 0, 3, 0, 0],
  "jura-ouille":       [3, 1, 1, 0, 1, 0, 1, 3, 1, 0],
  "jura-voile":        [2, 0, 1, 0, 0, 0, 0, 1, 3, 2],
};
const aromas = AROMA_COLUMNS.map((a, j) => ({ ...a, values: items.map((it) => MATRIX[it.id][j]) }));

const story = (id, focus, label, callout) => ({ id, focus, label, callout });

export const whites = {
  id: "whites",
  title: { en: "Old World Whites", zh: "舊世界白酒" },
  groups,
  items,
  radarDefault: ["chablis", "cote-de-beaune"],
  radarAxes: [
    { id: "acidity", label: { en: "Acidity", zh: "酸度" }, short: { en: "Acidity", zh: "酸度" } },
    { id: "body", label: { en: "Body", zh: "酒體" }, short: { en: "Body", zh: "酒體" } },
    { id: "sweetness", label: { en: "Sweetness", zh: "甜度" }, short: { en: "Sweet", zh: "甜度" } },
    { id: "aromatic", label: { en: "Aromatic intensity", zh: "香氣強度" }, short: { en: "Aromatic", zh: "香氣" } },
    { id: "ripeness", label: { en: "Fruit ripeness", zh: "果實成熟度" }, short: { en: "Ripeness", zh: "成熟度" } },
    { id: "oak", label: { en: "Oak & lees", zh: "橡木與酒渣" }, short: { en: "Oak", zh: "橡木" } },
    { id: "mineral", label: { en: "Mineral / saline", zh: "礦物／鹹感" }, short: { en: "Mineral", zh: "礦物" } },
    { id: "oxidative", label: { en: "Oxidative / nutty", zh: "氧化／堅果" }, short: { en: "Oxidative", zh: "氧化" } },
  ],
  ui: {
    "section.regions": { en: "Styles", zh: "風格" },
    "legend.hint": { en: "Tap styles to focus", zh: "點選風格以聚焦" },
    "detail.openProfile": { en: "Open profile →", zh: "查看風格檔案 →" },
    "radar.pickA": { en: "First style", zh: "第一款風格" },
    "radar.pickB": { en: "Second style", zh: "第二款風格" },
    "radar.firstTwo": { en: "Comparing the first two of {n} focused styles.", zh: "比較聚焦中的前兩款風格（共 {n} 款）。" },
    "chart.region": { en: "Style", zh: "風格" },
    "compass.xLo": { en: "Lean", zh: "清瘦" },
    "compass.xHi": { en: "Rich", zh: "豐厚" },
    "compass.yHi": { en: "Aromatic", zh: "芳香" },
    "compass.yLo": { en: "Neutral", zh: "內斂" },
    "compass.position": { en: "Map position {x} rich · {y} aromatic (1–5)", zh: "座標 豐厚 {x} · 芳香 {y}（1–5）" },
    "colour.xHi": { en: "Deep", zh: "深" },
    "colour.y": { en: "Sweetness", zh: "甜度" },
    "colour.yHi": { en: "Sweet", zh: "甜" },
    "colour.yLo": { en: "Dry", zh: "不甜" },
    "colour.detail": { en: "Colour depth {d} / 5 · sweetness {y} / 5", zh: "顏色深度 {d} / 5 · 甜度 {y} / 5" },
  },
  quadrants: {
    tl: { en: "The Perfumers", zh: "芳香派" },
    tr: { en: "The Opulents", zh: "豐腴派" },
    bl: { en: "The Minimalists", zh: "極簡派" },
    br: { en: "The Sculptors", zh: "雕塑派" },
  },
  compass: {
    ranges: "focused",   // 14 blobs at once are unreadable; draw them for focused styles only
    // Collision-free at these coordinates (checked by tests/e2e/whites-compass.spec.mjs).
    labels: {
      chablis: { dx: 0, dy: -12, anchor: "middle" },
      "cote-de-beaune": { dx: -10, dy: 4, anchor: "end" },
      sancerre: { dx: 0, dy: -12, anchor: "middle" },
      chenin: { dx: 0, dy: 22, anchor: "middle" },
      pessac: { dx: 10, dy: 4, anchor: "start" },
      sauternes: { dx: 0, dy: -12, anchor: "middle" },
      condrieu: { dx: -9, dy: 16, anchor: "end" },
      "hermitage-blanc": { dx: 0, dy: -12, anchor: "middle" },
      "mosel-kabinett": { dx: 0, dy: -12, anchor: "middle" },
      "riesling-gg": { dx: 0, dy: -12, anchor: "middle" },
      gruner: { dx: 0, dy: -12, anchor: "middle" },
      "austrian-riesling": { dx: -10, dy: 4, anchor: "end" },
      "jura-ouille": { dx: 0, dy: 22, anchor: "middle" },
      "jura-voile": { dx: 0, dy: -12, anchor: "middle" },
    },
  },
  stories: [
    story("chardonnay", ["chablis", "cote-de-beaune"],
      { en: "Chardonnay, two ways", zh: "夏多內的兩種面貌" },
      { en: "Same grape: Chablis is steely and unoaked; Côte de Beaune is rounded by oak and lees.",
        zh: "同一品種：夏布利鋼鐵般冷冽、不過桶；伯恩丘經橡木與酒渣陳年，圓潤豐厚。" }),
    story("riesling", ["mosel-kabinett", "riesling-gg"],
      { en: "Riesling, sweet vs dry", zh: "麗絲玲：甜與不甜" },
      { en: "Mosel Kabinett is light, off-dry and low in alcohol; a dry Grosses Gewächs is fuller, firm and built to age.",
        zh: "摩塞爾珍藏級輕盈、微甜、酒精低；不甜的特級園（GG）酒體更飽滿、結構緊實、適合陳年。" }),
    story("sauvignon", ["sancerre", "pessac"],
      { en: "Sauvignon, Loire vs Bordeaux", zh: "白蘇維濃：羅亞爾河對波爾多" },
      { en: "Sancerre is grassy, flinty and unoaked; Pessac-Léognan blends in Sémillon and ferments in barrel.",
        zh: "松塞爾帶青草與燧石、不過桶；貝沙克-雷奧良混入榭密雍，並於橡木桶中發酵。" }),
    story("jura", ["jura-ouille", "jura-voile"],
      { en: "Jura, topped up vs under veil", zh: "侏羅：添桶與酒花下" },
      { en: "Topped-up Jura is fresh and mineral; under the veil it turns oxidative: walnut, curry and salt.",
        zh: "添桶的侏羅白酒清新、帶礦物感；在酒花下熟成則轉為氧化風格：核桃、咖哩與鹹味。" }),
  ],
  radarPresets: [["chablis", "cote-de-beaune"], ["mosel-kabinett", "riesling-gg"], ["sancerre", "pessac"], ["jura-ouille", "jura-voile"]],
  aromas,
  signatureAromas: {
    chablis: "mineral", "cote-de-beaune": "butter", sancerre: "green", chenin: "honey", pessac: "butter",
    sauternes: "honey", condrieu: "tropical", "hermitage-blanc": "nutty", "mosel-kabinett": "floral",
    "riesling-gg": "mineral", gruner: "pepper", "austrian-riesling": "stone", "jura-ouille": "mineral", "jura-voile": "nutty",
  },
  matrix: { orientation: "items-as-rows" },
  venn: {
    sets: [
      { id: "chardonnay", label: { en: "Chardonnay", zh: "夏多內" }, members: ["chablis", "cote-de-beaune", "jura-ouille"] },
      { id: "sauvignon", label: { en: "Sauvignon Blanc", zh: "白蘇維濃" }, members: ["sancerre", "pessac"] },
      { id: "riesling", label: { en: "Riesling", zh: "麗絲玲" }, members: ["mosel-kabinett", "riesling-gg", "austrian-riesling"] },
    ],
    areas: {
      a: [{ en: "butter/brioche (lees)", zh: "奶油／布里歐（酒渣）" }, { en: "hazelnut", zh: "榛果" }, { en: "oyster shell", zh: "牡蠣殼" }],
      b: [{ en: "cut grass", zh: "青草" }, { en: "gooseberry", zh: "醋栗" }, { en: "blackcurrant leaf", zh: "黑醋栗葉" }],
      c: [{ en: "petrol (with age)", zh: "汽油味（陳年）" }, { en: "lime blossom", zh: "萊姆花" }, { en: "slate", zh: "板岩" }],
      ab: [{ en: "flint / struck match", zh: "燧石／火柴" }],
      ac: [{ en: "stone fruit (peach)", zh: "核果（桃）" }],
      bc: [{ en: "green apple", zh: "青蘋果" }, { en: "grapefruit", zh: "葡萄柚" }, { en: "piercing acidity", zh: "尖銳酸度" }],
      abc: [{ en: "citrus", zh: "柑橘" }, { en: "minerality", zh: "礦物感" }],
    },
    // Longer area texts than Reds: move the Chardonnay-only block down, clear of the top lens.
    at: { a: { x: 78, y: 104 } },
    note: { en: "A memory aid, not strict sets; the other styles' signatures are in the matrix below.",
            zh: "記憶輔助，非嚴格集合；其他風格的代表香氣見下方矩陣。" },
  },
  mnemonic: {
    en: "Flint + oyster shell → Chablis · cut grass → Sancerre · white pepper → Grüner · petrol + slate → Riesling · honey + apricot → Sauternes · walnut + curry → Vin Jaune",
    zh: "燧石＋牡蠣殼 → 夏布利；青草 → 松塞爾；白胡椒 → 綠維特利納；汽油＋板岩 → 麗絲玲；蜂蜜＋杏桃 → 蘇玳；核桃＋咖哩 → 黃酒",
  },
  colourChart: {
    layout: "bands",     // see plan amendment 1: depth down the page, sweetness as columns
    yAxis: "sweetness",
    edge: "#f7f4e6",
    outline: true,       // pale discs need a thin rule to read on ivory and white
    rowOrder: ["sancerre", "mosel-kabinett", "gruner", "chablis", "austrian-riesling", "riesling-gg",
      "jura-ouille", "chenin", "pessac", "condrieu", "cote-de-beaune", "hermitage-blanc", "jura-voile", "sauternes"],
    bands: [
      { value: 1, x: 56, label: { en: "Dry", zh: "不甜" } },
      { value: 3, x: 184, label: { en: "Off-dry", zh: "微甜" } },
      { value: 5, x: 276, label: { en: "Sweet", zh: "甜" } },
    ],
  },
  sections: {
    map: { kicker: { en: "01 · Personality compass", zh: "01 · 性格羅盤" },
      title: { en: "Fourteen styles, one glass", zh: "十四種風格，一杯之中" },
      takeaway: { en: "Where each classic white sits between lean and rich, neutral and aromatic.", zh: "每款經典白酒在「清瘦—豐厚」與「內斂—芳香」之間的位置。" } },
    radar: { kicker: { en: "02 · Sensory profile", zh: "02 · 感官輪廓" },
      title: { en: "Shape, then the gaps", zh: "先看輪廓，再看差異" },
      takeaway: { en: "The radar shows each style's shape; the strip ranks where two styles differ most.", zh: "雷達圖呈現風格輪廓；差異條依差距大小排序。" } },
    aroma: { kicker: { en: "03 · Aroma fingerprints", zh: "03 · 香氣指紋" },
      title: { en: "What you smell, where it points", zh: "聞到什麼，指向哪裡" },
      takeaway: { en: "Three grapes' shared and signature aromas; ringed dots are each style's key cue.", zh: "三個品種的共同與獨特香氣；帶外環的圓點是各風格的辨識關鍵。" } },
    colour: { kicker: { en: "04 · Colour ≠ sweetness", zh: "04 · 顏色 ≠ 甜度" },
      title: { en: "Don't judge sweetness by colour", zh: "別用顏色判斷甜度" },
      takeaway: { en: "Gold comes from oak, age or air, not sugar — pale Kabinett can be the sweeter glass.", zh: "金黃色來自橡木、陳年或氧化，而非糖分——淡色的珍藏級可能更甜。" } },
    regions: { kicker: { en: "05 · Style profiles", zh: "05 · 風格檔案" },
      title: { en: "Before you order", zh: "點酒之前" },
      takeaway: { en: "Grapes, sub-areas, labels, drinking windows, blind cues, food and serving.", zh: "葡萄、子產區、酒標、適飲期、盲飲線索、餐搭與侍酒。" } },
  },
  colourNote: {
    en: "Swatches are approximate screen simulations, not calibrated photos. Age, oak, skin contact, oxidation and producer all change colour. Deep gold does not mean sweet: aged Hermitage blanc and Vin Jaune are dry.",
    zh: "色塊為近似的螢幕模擬，非校色照片。陳年、橡木、浸皮、氧化與酒莊都會影響顏色。深金色不代表甜：陳年的艾米達吉白酒與黃酒都是不甜的。",
  },
  caveat: {
    en: "All scores are illustrative 1–5 heuristics for representative styles, not measurements or quality ratings. Styles overlap; producer, vintage, winemaking, age and residual sugar matter.",
    zh: "所有分數皆為代表性風格的 1–5 示意評分，非實測數據或品質評等。風格彼此重疊；酒莊、年份、釀造、陳年與殘糖都有影響。",
  },
};
```

- [ ] **Step 4: Run the tests**

Run: `npm run test:unit`
Expected: PASS. Any failure in `data-whites.test.mjs` is a transcription error: fix the data, not the test, after re-checking the spec table.

- [ ] **Step 5: Assets, fingerprint, full suite, commit**

1. Add the two data files to `ASSETS`.
2. Run `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`.
3. Commit:

```bash
git add data/whites.js data/whites-profiles.js sw.js tests/unit
git commit -m "feat: Whites core data (14 styles, 7 regions)"
```

---
### Task 6: Whites profiles A — Burgundy, Loire, Bordeaux, Condrieu (7 styles)

A content task. Write from established wine knowledge, in the round 1 voice: short, concrete, useful at a restaurant table. Every text is `{ en, zh }`, and the ZH is natural Taiwanese usage, not a word-for-word translation. Producer lists are "starting points, not a ranking". After this task, a reviewer fact-checks every claim.

**Files:**
- Create: `data/profiles/whites/{chablis,cote-de-beaune,sancerre,chenin,pessac,sauternes,condrieu}.js`
- Modify: `data/whites-profiles.js`, `sw.js` (ASSETS: the 7 files after `"data/whites-profiles.js"`)
- Create: `tests/unit/data-whites-profiles.test.mjs`

- [ ] **Step 1: Failing test** — `tests/unit/data-whites-profiles.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { whitesProfiles } from "../../data/whites-profiles.js";
import { whites } from "../../data/whites.js";

const ALL = whites.items.map((it) => it.id);
// Task 6 writes the first seven; Task 7 sets DONE = ALL.
const DONE = ["chablis", "cote-de-beaune", "sancerre", "chenin", "pessac", "sauternes", "condrieu"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const TIERS = ["$", "$$", "$$$", "$$$$", "$–$$", "$–$$$", "$$–$$$", "$$–$$$$", "$–$$$$"];
const text = (id) => JSON.stringify(whitesProfiles[id]);

test("profile keys are the finished styles", () => {
  assert.deepEqual(Object.keys(whitesProfiles).sort(), DONE.slice().sort());
});

for (const id of DONE) {
  test(`${id}: all nine profile fields present and bilingual`, () => {
    const p = whitesProfiles[id];
    assert.ok(p, `missing profile ${id}`);
    assert.ok(isBi(p.grapes), "grapes");
    assert.ok(p.villages.length >= 2 && p.villages.every((v) => typeof v.name === "string" && v.name.trim() && isBi(v.note)), "villages");
    assert.ok(isBi(p.climate) && isBi(p.soil), "climate/soil");
    assert.ok(p.labelTerms.length >= 2 && p.labelTerms.every((l) => typeof l.term === "string" && l.term.trim() && isBi(l.meaning)), "labelTerms");
    assert.ok(isBi(p.drinkingWindow), "drinkingWindow");
    assert.ok(p.blind.cues.length >= 2 && p.blind.cues.every(isBi), "blind cues");
    assert.ok(p.blind.confusedWith.length >= 1 && p.blind.confusedWith.every((c) => (ALL.includes(c) && c !== id) || isBi(c)), "confusedWith");
    assert.ok(p.food.length >= 3 && p.food.every(isBi), "food");
    assert.ok(TIERS.includes(p.ordering.tier), "tier");
    assert.ok(p.ordering.value.length >= 2 && p.ordering.value.every(isBi), "value");
    assert.ok(p.ordering.producers.length >= 4 && p.ordering.producers.every((s) => typeof s === "string"), "producers");
    assert.ok(isBi(p.serving.temp) && isBi(p.serving.decant) && isBi(p.serving.glass), "serving");
    assert.ok(!p.notes || p.notes.every(isBi), "notes");
  });
}

// Required facts, spec §3.7.
const FACTS = {
  chablis: [/Petit Chablis/, /Premier Cru/, /Grand Cru/, /seven/i, /Kimmeridgian/],
  "cote-de-beaune": [/Meursault/, /Puligny-Montrachet/, /Chassagne-Montrachet/, /Montrachet/],
  sancerre: [/silex/i, /caillottes/i, /terres blanches/i, /Pouilly-Fumé/],
  chenin: [/Vouvray/, /\bsec\b/, /demi-sec/, /moelleux/, /pétillant/, /Savennières/],
  pessac: [/1959/, /Sémillon/, /barrel/i],
  sauternes: [/botrytis/i, /noble rot/i, /1855/, /Yquem/, /Premier Cru Supérieur/, /Barsac/],
  condrieu: [/100% Viognier/, /Château-Grillet/],
  "hermitage-blanc": [/Marsanne/, /Roussanne/, /decades/i],
  "mosel-kabinett": [/Kabinett/, /Spätlese/, /Auslese/, /Beerenauslese/, /Trockenbeerenauslese/, /Eiswein/, /7–9%/, /slate/i],
  "riesling-gg": [/Gutswein/, /Ortswein/, /Erste Lage/, /Grosse Lage/, /Grosses Gewächs/, /trocken/i],
  gruner: [/Steinfeder/, /Federspiel/, /Smaragd/, /DAC/, /white pepper/i],
  "austrian-riesling": [/Wachau/, /Kamptal/, /Kremstal/, /dry/i],
  "jura-ouille": [/ouillé/i, /topped up/i, /Chardonnay/, /Savagnin/, /Arbois/, /Côtes du Jura/, /L'Étoile/],
  "jura-voile": [/6 years 3 months/, /voile/i, /clavelin/i, /62 cl/, /Château-Chalon/, /curry/i, /walnut/i, /goût de jaune/i],
};
for (const id of DONE) {
  test(`${id}: required facts (spec §3.7)`, () => {
    for (const re of FACTS[id]) assert.match(text(id), re, `${id} ${re}`);
  });
}

test("Sauternes is served cool, not ice-cold", () => {
  assert.match(whitesProfiles.sauternes.serving.temp.en, /°C/);
  assert.doesNotMatch(whitesProfiles.sauternes.serving.temp.en, /ice/i);
});
```

Run: `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: Write the seven profiles**

Use this exact shape. The Chablis file below is complete; write it verbatim, then the other six to the same standard.

`data/profiles/whites/chablis.js`:

```js
export default {
  grapes: { en: "100% Chardonnay, mostly unoaked or aged in old barrels.", zh: "100% 夏多內，多數不過桶或只用舊桶。" },
  villages: [
    { name: "Petit Chablis", note: { en: "Outlying plateaus on Portlandian limestone; lightest and simplest, drink young.", zh: "外圍台地，波特蘭階石灰岩；最清淡簡單，宜年輕飲用。" } },
    { name: "Chablis", note: { en: "Most of the appellation, on Kimmeridgian marl: lemon, green apple, chalk.", zh: "產區主體，位於啟莫里階泥灰岩：檸檬、青蘋果、白堊。" } },
    { name: "Chablis Premier Cru", note: { en: "Named climats such as Montée de Tonnerre, Vaillons and Fourchaume; more depth and salinity.", zh: "具名克里瑪，如 Montée de Tonnerre、Vaillons、Fourchaume；更有深度與鹹感。" } },
    { name: "Chablis Grand Cru", note: { en: "Seven climats on one south-west-facing slope above the town: Blanchot, Bougros, Les Clos, Grenouilles, Preuses, Valmur, Vaudésir.", zh: "七個克里瑪集中於鎮上方一片朝西南的坡地：Blanchot、Bougros、Les Clos、Grenouilles、Preuses、Valmur、Vaudésir。" } },
  ],
  climate: { en: "Cool continental at Burgundy's northern edge; spring frost and hail are constant threats, so acidity stays high.", zh: "位於勃根地北緣的涼爽大陸型氣候；春霜與冰雹是常見威脅，酸度因此保持高檔。" },
  soil: { en: "Kimmeridgian marl and limestone full of fossil oyster shells (Exogyra virgula); Portlandian limestone for Petit Chablis.", zh: "啟莫里階泥灰岩與石灰岩，富含牡蠣化石（Exogyra virgula）；Petit Chablis 為波特蘭階石灰岩。" },
  labelTerms: [
    { term: "Petit Chablis → Chablis → Premier Cru → Grand Cru", meaning: { en: "The four levels, from outlying slopes to the seven Grand Cru climats.", zh: "四個等級，由外圍坡地到七個特級園克里瑪。" } },
    { term: "Premier Cru + climat", meaning: { en: "A named Premier Cru vineyard, e.g. Chablis Premier Cru Montée de Tonnerre.", zh: "具名的一級園，例如 Chablis Premier Cru Montée de Tonnerre。" } },
    { term: "Vieilles vignes", meaning: { en: "Old vines; not regulated, but usually more concentrated.", zh: "老藤；無法規定義，但通常風味更集中。" } },
  ],
  drinkingWindow: { en: "Chablis 1–5 years; Premier Cru 3–10; Grand Cru 5–15+, often closed from about year 3 to 6.", zh: "Chablis 1–5 年；一級園 3–10 年；特級園 5–15 年以上，約第 3 至 6 年常處於封閉期。" },
  blind: {
    cues: [
      { en: "Very pale lemon with green glints", zh: "極淡檸檬黃帶綠光" },
      { en: "Piercing acidity, light body, no obvious oak", zh: "酸度銳利、酒體輕、沒有明顯橡木味" },
      { en: "Oyster shell, wet stone and a saline finish", zh: "牡蠣殼、濕石與鹹味收尾" },
    ],
    confusedWith: ["jura-ouille", "sancerre"],
  },
  food: [
    { en: "Oysters and raw shellfish", zh: "生蠔與生鮮貝類" },
    { en: "Sushi and sashimi", zh: "壽司與生魚片" },
    { en: "Goat's cheese; gougères", zh: "山羊乳酪；乳酪泡芙" },
    { en: "Grilled white fish with lemon", zh: "檸檬烤白肉魚" },
  ],
  ordering: {
    tier: "$–$$$",
    value: [
      { en: "A good grower's village Chablis beats an anonymous Premier Cru", zh: "優質小農的村莊級 Chablis 勝過無名的一級園" },
      { en: "Mâcon or Saint-Véran for a rounder, cheaper Chardonnay", zh: "想要更圓潤、更便宜的夏多內，可選馬貢或聖維宏" },
    ],
    producers: ["Raveneau", "Vincent Dauvissat", "William Fèvre", "Samuel Billaud", "Domaine Laroche", "La Chablisienne"],
  },
  serving: {
    temp: { en: "8–10 °C; Grand Cru 10–12 °C", zh: "8–10 °C；特級園 10–12 °C" },
    decant: { en: "Not needed; young Grand Cru opens with 30 minutes of air", zh: "不需要；年輕的特級園醒 30 分鐘會更開展" },
    glass: { en: "White wine glass, not too wide", zh: "白酒杯，杯口不宜太寬" },
  },
  notes: [
    { en: "Chablis is Chardonnay, but most of it never sees new oak, so you taste the place rather than the barrel.", zh: "Chablis 就是夏多內，但多數不用新桶，因此喝到的是風土而非橡木。" },
  ],
};
```

The other six must meet the `FACTS` above and these points:

- **cote-de-beaune:**
  - Villages: Meursault (nutty, rich), Puligny-Montrachet (tense, floral, mineral), Chassagne-Montrachet (fuller, sometimes rounder), and Montrachet / Bâtard / Chevalier / Corton-Charlemagne as the Grands Crus. Say that detail comes in the Burgundy village guide.
  - Barrel fermentation, bâtonnage. Premature oxidation (premox) as an ordering note.
  - `confusedWith`: `["pessac", "hermitage-blanc"]`.
- **sancerre:**
  - Sancerre on the left bank, Pouilly-Fumé across the river on the right bank.
  - Soils: silex (flint) → smoky; caillottes → light, aromatic; terres blanches (Kimmeridgian marl) → fuller.
  - Mostly unoaked, drink young.
  - `confusedWith`: `["pessac", "gruner"]`.
- **chenin:**
  - Vouvray sec / demi-sec / moelleux / pétillant. Savennières bone-dry, including Coulée de Serrant.
  - Very long-lived; honey, quince and lanolin with age.
  - Sweetness ranges by label, so the radar's 3 is a mid-point; say so in a note.
  - `confusedWith`: `["austrian-riesling", { en: "Dry Riesling", zh: "不甜麗絲玲" }]`.
- **pessac:**
  - Graves classification (1959; whites classified), Pessac-Léognan AOC (1987).
  - Sauvignon–Sémillon, barrel-fermented, ages 10–20 years.
  - Producers include Haut-Brion blanc, Domaine de Chevalier, Smith Haut Lafitte, Pape Clément, Carbonnieux, Malartic-Lagravière.
  - `confusedWith`: `["cote-de-beaune", "sancerre"]`.
- **sauternes:**
  - Botrytis cinerea / noble rot, several passes (tries) through the vineyard.
  - Sauternes and Barsac; 1855 classification, Yquem the sole Premier Cru Supérieur.
  - Serving 10–12 °C ("cool, not ice-cold").
  - Value: Barsac, Loupiac, Cadillac, second wines.
  - `confusedWith`: `[{ en: "Tokaji Aszú", zh: "托卡伊貴腐甜酒" }, "chenin"]`.
- **condrieu:**
  - 100% Viognier on granite terraces in the northern Rhône; Château-Grillet is its own appellation (enclave).
  - Drink young (1–4 years), low acidity.
  - `confusedWith`: `["hermitage-blanc", { en: "Gewürztraminer", zh: "格烏茲塔明那" }]`.

`data/whites-profiles.js` becomes:

```js
// Nine-field style profiles, one file per style in data/profiles/whites/.
import chablis from "./profiles/whites/chablis.js";
import coteDeBeaune from "./profiles/whites/cote-de-beaune.js";
import sancerre from "./profiles/whites/sancerre.js";
import chenin from "./profiles/whites/chenin.js";
import pessac from "./profiles/whites/pessac.js";
import sauternes from "./profiles/whites/sauternes.js";
import condrieu from "./profiles/whites/condrieu.js";

export const whitesProfiles = {
  chablis, "cote-de-beaune": coteDeBeaune, sancerre, chenin, pessac, sauternes, condrieu,
};
```

- [ ] **Step 3: Run the tests**

Run: `npm run test:unit`. Expected: PASS.

- [ ] **Step 4: Assets, fingerprint, full suite, commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add data sw.js tests/unit/data-whites-profiles.test.mjs
git commit -m "content: Whites profiles — Burgundy, Loire, Bordeaux, Condrieu"
```

- [ ] **Step 5 (controller): accuracy review**

Dispatch a reviewer to fact-check every claim in the seven files: classifications, soils, dates, producers, serving, and the ZH wording. Fix-ups are new commits.

---

### Task 7: Whites profiles B — Hermitage, Germany, Austria, Jura (7 styles)

Same rules and shape as Task 6. The Chablis file in Task 6 is the model.

**Files:**
- Create: `data/profiles/whites/{hermitage-blanc,mosel-kabinett,riesling-gg,gruner,austrian-riesling,jura-ouille,jura-voile}.js`
- Modify: `data/whites-profiles.js` (add 7 imports and keys: `"hermitage-blanc": hermitageBlanc, "mosel-kabinett": moselKabinett, "riesling-gg": rieslingGg, gruner, "austrian-riesling": austrianRiesling, "jura-ouille": juraOuille, "jura-voile": juraVoile`)
- Modify: `sw.js` (ASSETS: add the 7 files)
- Modify: `tests/unit/data-whites-profiles.test.mjs`: replace the `DONE` line with `const DONE = ALL;`

- [ ] **Step 1: Make the test require all 14**

Edit `DONE` as above. Run `npm run test:unit`. Expected: FAIL (7 profiles missing).

- [ ] **Step 2: Write the seven profiles**

Each must meet the `FACTS` in the test and these points:

- **hermitage-blanc:**
  - Marsanne with some Roussanne, on the Hermitage hill above Tain; granite, loess and alluvial terraces.
  - Can age for decades; often closes up from about years 4–10.
  - Value: Crozes-Hermitage blanc, Saint-Joseph blanc.
  - `confusedWith`: `["condrieu", "cote-de-beaune"]`.
- **mosel-kabinett:**
  - Prädikat ladder Kabinett < Spätlese < Auslese < Beerenauslese < Trockenbeerenauslese, plus Eiswein. The levels measure ripeness at harvest, not sweetness in the glass.
  - Typically 7–9% alcohol; steep blue and grey slate; Mosel villages such as Bernkastel, Wehlen, Graach, Piesport.
  - Ages well; petrol with age.
  - `confusedWith`: `["riesling-gg", "austrian-riesling"]`.
- **riesling-gg:**
  - VDP pyramid Gutswein → Ortswein → Erste Lage → Grosse Lage. GG = Grosses Gewächs = a dry wine from a Grosse Lage.
  - "Trocken" = dry; "feinherb" = off-dry.
  - Regions: Rheingau, Pfalz, Nahe, Rheinhessen, Mosel.
  - `confusedWith`: `["austrian-riesling", "chablis"]`.
- **gruner:**
  - Wachau's Vinea Wachau levels Steinfeder (light) / Federspiel (medium) / Smaragd (ripest, fullest).
  - DAC system (e.g. Weinviertel DAC, Kamptal DAC, Kremstal DAC); loess and primary rock.
  - White pepper ("pfefferl") signature.
  - `confusedWith`: `["sancerre", "chablis"]`.
- **austrian-riesling:**
  - Wachau, Kamptal, Kremstal; dry by default; ÖTW and the Erste Lagen.
  - Primary rock (gneiss, granite) gives stony, ripe-apricot wines.
  - `confusedWith`: `["riesling-gg", "gruner"]`.
- **jura-ouille:**
  - Ouillé = topped up to avoid oxidation. Chardonnay and Savagnin.
  - Arbois, Côtes du Jura, L'Étoile; marl soils.
  - The fresh, modern Jura style.
  - `confusedWith`: `["chablis", "cote-de-beaune"]`.
- **jura-voile:**
  - Vin Jaune is Savagnin aged at least 6 years 3 months in barrel under a film of yeast (voile, "veil"), never topped up.
  - Sold in the 62 cl clavelin; Château-Chalon is the most famous appellation.
  - Walnut, curry and salt ("goût de jaune"). Lives for decades; serve at about 14–16 °C, open hours ahead. Comté cheese.
  - `confusedWith`: `[{ en: "Fino or amontillado sherry", zh: "菲諾或阿蒙提亞多雪莉酒" }, "hermitage-blanc"]`.

- [ ] **Step 3: Run the tests**

Run: `npm run test:unit`. Expected: PASS.

- [ ] **Step 4: Assets, fingerprint, full suite, commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add data sw.js tests/unit/data-whites-profiles.test.mjs
git commit -m "content: Whites profiles — Hermitage, Germany, Austria, Jura"
```

- [ ] **Step 5 (controller): accuracy review**, as in Task 6.

---

### Task 8: Whites palette and live tab

**Files:**
- Modify: `css/tokens.css`, `index.html`, `js/app.js`, `data/ui-strings.js`
- Modify: `tests/e2e/shell.spec.mjs` ("unbuilt tabs" → Burgundy)
- Create: `tests/e2e/whites-shell.spec.mjs`

- [ ] **Step 1: Failing browser tests** — `tests/e2e/whites-shell.spec.mjs`

```js
import { test, expect } from "@playwright/test";

const cssVar = (page, name) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toLowerCase(), name);

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("Whites tab is live with five sections", async ({ page }) => {
  await expect(page.locator(".guide-title")).toHaveText("Old World Whites");
  await expect(page.locator(".section > h2")).toHaveCount(5);
  await expect(page.locator("#map h2")).toHaveText("Fourteen styles, one glass");
  await expect(page.locator(".tabbar [data-tab='whites']")).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".section-tabs a[data-section='regions']")).toHaveText("Styles");
  await expect(page.locator("#map .compass .mark")).toHaveCount(14);
  await expect(page.locator("#map .compass .quad")).toHaveText(["The Perfumers", "The Opulents", "The Minimalists", "The Sculptors"]);
  await expect(page.locator("#regions .profile")).toHaveCount(14);
});

test("the Whites palette is scoped to the Whites guide (light and dark)", async ({ page }) => {
  await expect(page.locator("html")).toHaveAttribute("data-guide", "whites");
  expect(await cssVar(page, "--c-loire")).toBe("#437b1c");
  expect(await cssVar(page, "--c-burgundy")).toBe("#aa862e");
  await page.locator(".tabbar [data-tab='reds']").click();
  await expect(page.locator("html")).toHaveAttribute("data-guide", "reds");
  expect(await cssVar(page, "--c-burgundy")).toBe("#2299a7");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.locator(".tabbar [data-tab='whites']").click();
  expect(await cssVar(page, "--c-rhone")).toBe("#d97400");
  expect(await cssVar(page, "--c-burgundy")).toBe("#766207");
});

test("the detail card opens the profile inside the Whites guide", async ({ page }) => {
  await page.locator("#map .mark[data-region='chablis']").click();
  await expect(page.locator(".detail h3")).toHaveText("Chablis");
  await expect(page.locator(".detail .open-profile")).toHaveAttribute("href", "#/whites/regions");
  await page.locator(".detail .open-profile").click();
  await expect(page.locator("#profile-chablis")).toHaveAttribute("open", "");
});

test("focus is kept per guide in the URL and in storage", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo");
  await page.locator(".tabbar [data-tab='whites']").click();
  await expect(page).toHaveURL(/#\/whites$/);
  await expect(page.locator(".focus-bar")).toBeHidden();
  await page.locator("#map .chips [data-region='chablis']").click();
  await expect(page).toHaveURL(/#\/whites\?focus=chablis$/);
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus.whites"))).toBe("chablis");
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus.reds"))).toBe("barolo");
  await page.locator(".tabbar [data-tab='reds']").click();
  await expect(page).toHaveURL(/#\/reds\?focus=barolo$/);
  await expect(page.locator(".focus-bar .names")).toHaveText("Barolo");
});

test("a Whites link with Reds ids is ignored as stale", async ({ page }) => {
  await page.goto("./#/whites?focus=barolo");
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("中文 mode: title, section tab and quadrants switch", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".guide-title")).toHaveText("舊世界白酒");
  await expect(page.locator(".section-tabs a[data-section='regions']")).toHaveText("風格");
  await expect(page.locator("#map .compass .quad").first()).toHaveText("芳香派");
});
```

In `tests/e2e/shell.spec.mjs`, change the test "unbuilt tabs show Coming soon" to click `data-tab='burgundy'` and expect `/#\/burgundy/`.

Run: `npx playwright test tests/e2e/whites-shell.spec.mjs tests/e2e/shell.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Palette** — append to `css/tokens.css`

```css
/* Whites: one identity colour per region (7). Validated separately across all 21 pairs,
   light + dark incl. colour-blind simulation (round 2 design §2.4). The light CVD floor
   (ΔE 7.1) is legal only with secondary encoding: direct labels, dot/ring marks and
   solid/dashed radar outlines. Scoped by <html data-guide="whites">; Reds is untouched. */
:root[data-guide="whites"] {
  --c-burgundy: #aa862e; --c-loire: #437b1c; --c-bordeaux: #517ed5; --c-rhone: #80421a;
  --c-germany: #0d9b94; --c-austria: #bf5664; --c-jura: #6f438e;
}
@media (prefers-color-scheme: dark) {
  :root[data-guide="whites"] {
    --c-burgundy: #766207; --c-loire: #3eaa65; --c-bordeaux: #5d8ef3; --c-rhone: #d97400;
    --c-germany: #00889b; --c-austria: #c14459; --c-jura: #8052ba;
  }
}
```

- [ ] **Step 3: Shell**

`js/app.js`:
1. Add `import { whites } from "../data/whites.js";`.
2. Change `const GUIDES = { reds };` to `const GUIDES = { reds, whites };`.

`index.html`:
- The Whites tab becomes `<a href="#/whites" data-tab="whites"><span class="tab-mark" aria-hidden="true">●</span><span class="tab-label" data-i18n="tab.whites">Whites</span></a>` (no `is-soon`, mark ●).
- The meta description becomes `A field guide to Old World red and white wines: style maps, sensory radars, aromas, colour and region profiles.`

`data/ui-strings.js`: `"soon.body": { en: "This guide is being written. The Reds and Whites guides are ready now.", zh: "此指南撰寫中，紅酒與白酒指南已可使用。" },`

- [ ] **Step 4: Run everything**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`
Expected: all pass. The Whites charts can look rough until Tasks 9–13 (the matrix and colour views still use the Reds layouts). That's expected; none of the tests above depend on them.

- [ ] **Step 5: Commit**

```bash
git add -A css index.html js data sw.js tests/e2e
git commit -m "feat: Whites tab live with its own scoped palette"
```

---
### Task 9: Grouped chips with region headings

When a guide has a group with more than one item, chips are grouped: each group is a list item holding a heading chip (the region) followed by its style chips. The heading toggles all of its styles: if any is off, it turns them all on; otherwise it turns them all off. It shows `aria-pressed="mixed"` when only some are on. Reds (one item per group) keeps the flat row.

**Files:** `js/ui/chips.js`, `css/layout.css`, Create: `tests/e2e/whites-chips.spec.mjs`

- [ ] **Step 1: Failing tests** — `tests/e2e/whites-chips.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("chips are grouped under the seven region headings", async ({ page }) => {
  const chips = page.locator("#map .chips");
  await expect(chips.locator(".chip-group")).toHaveCount(7);
  await expect(chips.locator(".group-chip")).toHaveText(["Burgundy", "Loire", "Bordeaux", "Rhône", "Germany", "Austria", "Jura"]);
  const burgundy = chips.locator(".chip-group").first();
  await expect(burgundy.locator("[data-region]")).toHaveCount(2);
  await expect(burgundy.locator("[data-region='cote-de-beaune'] .dot")).toHaveClass(/is-ring/);
  await expect(burgundy.locator("[data-region='chablis'] .dot")).not.toHaveClass(/is-ring/);
});

test("a heading toggles all its styles and shows a mixed state", async ({ page }) => {
  const head = page.locator("#map .group-chip[data-group='burgundy']");
  await expect(head).toHaveAttribute("aria-pressed", "false");
  await page.locator("#map .chips [data-region='chablis']").click();
  await expect(head).toHaveAttribute("aria-pressed", "mixed");
  await head.click();
  await expect(head).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".focus-bar .names")).toHaveText("Chablis · Côte de Beaune");
  await head.click();
  await expect(head).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("a heading keeps other regions' focus and keeps keyboard focus", async ({ page }) => {
  await page.locator("#map .chips [data-region='sancerre']").click();
  await page.locator("#map .group-chip[data-group='jura']").click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Sancerre · Jura ouillé · Jura voile");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("group:jura");
});

test("中文 mode shows region and style names in Chinese", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#map .group-chip[data-group='loire']")).toHaveText("羅亞爾河");
  await expect(page.locator("#map .chips [data-region='sancerre'] .zh-name")).toHaveText("松塞爾／普依芙美");
});

test("Reds chips stay flat", async ({ page }) => {
  await page.goto("./#/reds");
  await expect(page.locator("#map .chips .chip-group")).toHaveCount(0);
  await expect(page.locator("#map .chips .chip")).toHaveCount(6);
});
```

Run: `npx playwright test tests/e2e/whites-chips.spec.mjs`. Expected: FAIL (the Reds test passes).

- [ ] **Step 2: Implement** — in `js/ui/chips.js`, after the `chip` helper, add `grouped` and `groupItem()`, and replace `draw()`

```js
  const grouped = data.groups.some((g) => data.items.filter((it) => it.group === g.id).length > 1);

  // Region heading + its styles. The heading turns all on (if any is off) or all off.
  function groupItem(g, lang) {
    const members = data.items.filter((it) => it.group === g.id);
    const ids = members.map((m) => m.id);
    const on = ids.filter((id) => focus.has(id)).length;
    const state = on === 0 ? "false" : on === ids.length ? "true" : "mixed";
    const toggleAll = () => {
      const cur = focus.get();
      focus.set(state === "true" ? cur.filter((id) => !ids.includes(id)) : [...cur, ...ids.filter((id) => !cur.includes(id))]);
    };
    return html("li", { class: "chip-group" }, [
      html("button", {
        type: "button", class: "chip group-chip", "data-group": g.id, "data-key": `group:${g.id}`,
        "aria-pressed": state, style: `--chip-c: var(--c-${g.id})`, onclick: toggleAll,
      }, [
        html("span", { class: "bar", "aria-hidden": "true" }),
        html("span", { class: "name", text: i18n.t(g.name) }),
      ]),
      ...members.map((r) => chip(r, lang)),
    ]);
  }

  function draw() {
    const lang = i18n.getLang();
    list.setAttribute("aria-label", i18n.ui("legend.hint"));
    list.classList.toggle("is-focusing", focus.isActive());
    list.classList.toggle("is-grouped", grouped);
    withFocusKept(list, () => {
      clear(list).append(...(grouped
        ? data.groups.map((g) => groupItem(g, lang))
        : data.items.map((r) => html("li", {}, [chip(r, lang)]))));
    });
  }
```

Note: `list.classList.toggle("is-grouped", false)` leaves Reds with no class change.

- [ ] **Step 3: CSS** (append to the Chips block in `css/layout.css`)

```css
.chips.is-grouped { flex-direction: column; gap: var(--s2); }
.chip-group { display: flex; flex-wrap: wrap; gap: var(--s2); align-items: center; }
.group-chip { border-color: transparent; padding-left: var(--s2); font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--ink-2); }
.group-chip .bar { width: 4px; height: 18px; border-radius: 2px; background: var(--chip-c); flex: none; }
.group-chip[aria-pressed="true"] { border-color: var(--ink); background: var(--paper-2); }
.group-chip[aria-pressed="mixed"] { border-color: var(--rule); border-style: dashed; }
.chips.is-focusing .group-chip[aria-pressed="false"] .bar { background: var(--ghost); }
```

- [ ] **Step 4: Run everything; look at a screenshot**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`. Expected: all pass.

Then take a 375 px screenshot of `#map` on `#/whites`, focused on Chablis, and Read it. Check that the heading chips read as headings, not as styles.

- [ ] **Step 5: Commit**

```bash
git add js/ui/chips.js css/layout.css sw.js tests/e2e/whites-chips.spec.mjs
git commit -m "feat: chips grouped under region headings with a mixed state"
```

---

### Task 10: Whites compass — every label clear, ranges for focused styles

Task 3 already built the code (`compass.ranges`, ring marks, `compass.labels`). This task proves it on Whites and tunes the label offsets if real fonts disagree with the estimates.

**Files:** Create: `tests/e2e/whites-compass.spec.mjs`. Modify only if needed: `data/whites.js` (`compass.labels`)

- [ ] **Step 1: Tests**

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("lean sits left of rich; aromatic sits above neutral; rings for the second style", async ({ page }) => {
  const pos = async (id) => page.locator(`#map .mark[data-region='${id}'] .pt`).evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const chablis = await pos("chablis"), sauternes = await pos("sauternes"), condrieu = await pos("condrieu");
  expect(sauternes.x).toBeGreaterThan(chablis.x);
  expect(condrieu.y).toBeLessThan(chablis.y);
  await expect(page.locator("#map .mark .pt.is-ring")).toHaveCount(7);
  await expect(page.locator("#map .compass .axis-lbl")).toContainText(["Lean", "Rich", "↑ Aromatic", "↓ Neutral"]);
});

test("ranges are drawn for focused styles only", async ({ page }) => {
  await expect(page.locator("#map .compass .range")).toHaveCount(0);
  await page.locator("#map .story-chips button", { hasText: "Chardonnay, two ways" }).click();
  await expect(page.locator("#map .compass .range")).toHaveCount(2);
  await expect(page.locator("#map .compass-callout")).toContainText("Chablis is steely");
  await expect(page.locator("#map .story-link")).toHaveCount(1);
  await expect(page.locator("#map .mark[data-region='sancerre']")).toHaveClass(/is-faded/);
});

test("the detail card shows the map position in Whites words", async ({ page }) => {
  await page.locator("#map .mark[data-region='condrieu']").click();
  await expect(page.locator(".detail .extra")).toHaveText("Map position 4.3 rich · 4.8 aromatic (1–5)");
});

test("no compass labels or points overlap and all stay on screen (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const res = await page.locator("#map .compass svg").evaluate((svg, vw) => {
        const els = [...svg.querySelectorAll("text"), ...svg.querySelectorAll(".pt")];
        const rects = els.map((el) => el.getBoundingClientRect());
        const pairs = [];
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ox > 1 && oy > 1) pairs.push(`${els[i].textContent || els[i].closest(".mark")?.dataset.region} × ${els[j].textContent || els[j].closest(".mark")?.dataset.region}`);
        }
        const off = rects.map((r, i) => (r.left < -1 || r.right > vw + 1 ? els[i].textContent : null)).filter(Boolean);
        return { pairs, off };
      }, width);
      expect(res.pairs, `${lang} ${width}`).toEqual([]);
      expect(res.off, `${lang} ${width}`).toEqual([]);
    }
  }
});
```

Note: the `.pt` rects are axis-aligned boxes around each circle, so the check is slightly conservative. That is the same as the Reds compass test.

- [ ] **Step 2: Run, tune if needed**

Run: `npx playwright test tests/e2e/whites-compass.spec.mjs`.
If the overlap test names a pair, change only that label's `dx`/`dy`/`anchor` in `whites.compass.labels`, one 4–6 unit step at a time, and re-run.

Then screenshot `#map` at 320 px, EN and ZH, and Read both images. Labels must read as belonging to their own point.

- [ ] **Step 3: Full suite, commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add tests/e2e/whites-compass.spec.mjs data/whites.js sw.js
git commit -m "test: Whites compass labels, ranges and stories"
```

---

### Task 11: Radar — grouped pickers and same-region pairs

**Files:** `js/charts/radar.js`, Create: `tests/e2e/whites-radar.spec.mjs`

- [ ] **Step 1: Failing tests**

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("defaults to Chablis vs Côte de Beaune, marked solid ● and dashed ○", async ({ page }) => {
  const title = page.locator("#radar .radar-title");
  await expect(title).toHaveText("● Chablis vs ○ Côte de Beaune");
  await expect(page.locator("#radar .shape-a")).toHaveCount(1);
  await expect(page.locator("#radar .shape-b")).toHaveCount(1);
});

test("pickers group the 14 styles by region", async ({ page }) => {
  const a = page.locator("#radar select[name='a']");
  await expect(a.locator("optgroup")).toHaveCount(7);
  await expect(a.locator("option")).toHaveCount(14);
  await expect(a.locator("optgroup").nth(4)).toHaveAttribute("label", "Germany");
  await expect(page.locator("#radar .pair-pick label").first()).toContainText("First style");
});

test("different regions: no glyphs; preset sets focus", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Sancerre × Pessac" }).click();
  await expect(page.locator("#radar .radar-title")).toHaveText("Sancerre vs Pessac");
  await expect(page.locator(".focus-bar .names")).toHaveText("Sancerre · Pessac");
});

test("the summary names the sweetness gap for Kabinett vs Riesling GG", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Kabinett × Riesling GG" }).click();
  await expect(page.locator("#radar .radar-summary")).toContainText("Body 1 vs 4");
});
```

Run: `npx playwright test tests/e2e/whites-radar.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Implement** (`js/charts/radar.js`)

Replace `select()`:

```js
  // Optgroups only when a group holds several items (Whites); Reds stays a flat list.
  const grouped = data.groups.some((g) => data.items.filter((it) => it.group === g.id).length > 1);

  function select(name, value) {
    const opt = (r) => html("option", { value: r.id, selected: r.id === value, text: r.short });
    const options = grouped
      ? data.groups.map((g) => html("optgroup", { label: i18n.t(g.name) }, data.items.filter((it) => it.group === g.id).map(opt)))
      : data.items.map(opt);
    return html("label", {}, [
      html("span", { class: "visually-hidden", text: i18n.ui(name === "a" ? "radar.pickA" : "radar.pickB") }),
      html("select", { class: "select", name, "data-key": `pick:${name}`, onchange: (e) => choose(name, e.target.value) }, options),
    ]);
  }
```

In `draw()`, replace the title paragraph:

```js
        // Same region = same colour: name the solid (●) and dashed (○) outlines.
        html("p", { class: "radar-title" }, [
          html("span", { class: "who-a", style: `color: var(--c-${a.group})`, text: a.group === b.group ? `● ${a.short}` : a.short }),
          ` ${i18n.ui("radar.vs")} `,
          html("span", { class: "who-b", style: `color: var(--c-${b.group})`, text: a.group === b.group ? `○ ${b.short}` : b.short }),
        ]),
```

- [ ] **Step 3: Run everything; screenshot `#radar` (Whites, 375 px, dark mode) and Read it**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`. Expected: all pass.

- [ ] **Step 4: Commit**

```bash
git add js/charts/radar.js sw.js tests/e2e/whites-radar.spec.mjs
git commit -m "feat: radar pickers grouped by region; same-region pairs marked ● / ○"
```

---
### Task 12: Dot matrix — items as rows, filtered by focus

**Files:** `js/charts/dotmatrix.js` (rewrite), `css/charts.css`, Create: `tests/e2e/whites-aroma.spec.mjs`

- [ ] **Step 1: Failing tests**

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const rows = (page) => page.locator("#aroma .dotmatrix tbody tr");

test("14 style rows × 10 aroma columns, one key cue per style", async ({ page }) => {
  await expect(rows(page)).toHaveCount(14);
  await expect(page.locator("#aroma .dotmatrix .cell")).toHaveCount(140);
  await expect(page.locator("#aroma .dotmatrix .cell.is-signature")).toHaveCount(14);
  await expect(page.locator("#aroma .dotmatrix thead .colhead")).toHaveCount(10);
  await expect(page.locator("#aroma .dotmatrix tr.group-start")).toHaveCount(7);
  await expect(page.locator("#aroma .cell[data-region='gruner'][data-aroma='pepper']")).toHaveClass(/is-signature/);
  await expect(page.locator("#aroma .cell[data-region='gruner'][data-aroma='pepper']")).toHaveAttribute("aria-label", "Grüner · Pepper & spice: Signature, key cue");
});

test("focus filters rows; Show all 14 restores them without clearing focus", async ({ page }) => {
  await page.locator("#aroma .chips [data-region='chablis']").click();
  await page.locator("#aroma .chips [data-region='sancerre']").click();
  await expect(rows(page)).toHaveCount(2);
  const showAll = page.locator("#aroma .show-all");
  await expect(showAll).toHaveText("Show all 14");
  await showAll.click();
  await expect(rows(page)).toHaveCount(14);
  await expect(page.locator(".focus-bar .names")).toHaveText("Chablis · Sancerre");
  await expect(page.locator("#aroma .cell[data-region='pessac']").first()).toHaveClass(/is-faded/);
  await expect(page.locator("#aroma .show-all")).toHaveCount(0);
  await page.locator("#aroma .chips [data-region='pessac']").click();   // a focus change filters again
  await expect(rows(page)).toHaveCount(3);
});

test("Show all in 中文", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await page.locator("#aroma .chips [data-region='chablis']").click();
  await expect(page.locator("#aroma .show-all")).toHaveText("顯示全部 14 款");
});

test("tapping a cell opens the detail card with the rating", async ({ page }) => {
  await page.locator("#aroma .cell[data-region='sauternes'][data-aroma='honey']").click();
  await expect(page.locator(".detail h3")).toHaveText("Sauternes");
  await expect(page.locator(".detail .extra")).toHaveText("Honey & botrytis: Signature");
});

test("Venn rings use the grape's region colour and its labels do not overlap (en/zh × 320/430)", async ({ page }) => {
  await expect(page.locator("#aroma .ringvenn .set-lbl")).toHaveText(["Chardonnay", "Sauvignon Blanc", "Riesling"]);
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const bad = await page.locator("#aroma .ringvenn svg").evaluate((svg, vw) => {
        const boxes = [...svg.querySelectorAll(".area tspan, .set-lbl")].map((n) => ({
          g: n.closest("[data-area]")?.dataset.area ?? n.dataset.set, r: n.getBoundingClientRect(), t: n.textContent }));
        const out = [];
        for (let i = 0; i < boxes.length; i++) {
          if (boxes[i].r.left < -1 || boxes[i].r.right > vw + 1) out.push(`off: ${boxes[i].t}`);
          for (let j = i + 1; j < boxes.length; j++) {
            if (boxes[i].g === boxes[j].g) continue;
            const a = boxes[i].r, b = boxes[j].r;
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${boxes[i].t} × ${boxes[j].t}`);
          }
        }
        return out;
      }, width);
      expect(bad, `${lang} ${width}`).toEqual([]);
    }
  }
});
```

Run: `npx playwright test tests/e2e/whites-aroma.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Rewrite `js/charts/dotmatrix.js`**

```js
import { html, clear } from "../svg.js";
import { fill } from "../i18n.js";
import { withFocusKept } from "../ui/keepfocus.js";

// Bertin-style dot matrix as a real table of buttons: it is its own text alternative.
// "items-as-columns" (Reds): rows = aromas, columns = items (abbreviated).
// "items-as-rows" (Whites): rows = items grouped by region and filtered to the focus,
// columns = aroma families. "Show all" lifts the row filter without touching the focus.
const LEVEL_KEYS = ["matrix.level0", "matrix.level1", "matrix.level2", "matrix.level3"];

export function renderDotMatrix(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart dotmatrix-wrap" });
  container.append(root);
  const items = data.items;
  const rowsAreItems = data.matrix.orientation === "items-as-rows";
  let scrollEl;
  let resizeObserver;
  let showAll = false;

  function updateScrollCue() {
    if (!scrollEl) return;
    const hasMore = scrollEl.scrollLeft + scrollEl.clientWidth < scrollEl.scrollWidth - 1;
    scrollEl.classList.toggle("has-more", hasMore);
  }

  function cell(it, a) {
    const lang = i18n.getLang();
    const level = a.values[items.indexOf(it)];
    const sig = data.signatureAromas[it.id] === a.id;
    const levelText = i18n.ui(LEVEL_KEYS[level]);
    const keyCueSuffix = sig ? (lang === "zh" ? "，辨識關鍵" : ", key cue") : "";
    const ariaLabel = `${it.short} · ${i18n.t(a.label)}${lang === "zh" ? "：" : ": "}${levelText}${keyCueSuffix}`;
    return html("td", {}, [html("button", {
      type: "button",
      class: `cell${sig ? " is-signature" : ""}${focus.isShown(it.id) ? "" : " is-faded"}`,
      "data-region": it.id,
      "data-aroma": a.id,
      "data-level": level,
      "data-key": `cell:${it.id}:${a.id}`,
      style: `--c: var(--c-${it.group})`,
      "aria-label": ariaLabel,
      onclick: () => onSelect(it.id, {
        en: `${a.label.en}: ${i18n.uiIn("en", LEVEL_KEYS[level])}`,
        zh: `${a.label.zh}：${i18n.uiIn("zh", LEVEL_KEYS[level])}`,
      }),
    }, [html("span", { class: "d", "aria-hidden": "true" })])]);
  }

  function itemsAsColumns() {
    const abbr = data.matrix.abbr;
    const table = html("table", { class: "dotmatrix" }, [
      html("caption", { class: "visually-hidden", text: i18n.t(data.sections.aroma.title) }),
      html("thead", {}, [html("tr", {}, [
        html("td", { class: "rowhead" }),
        ...items.map((r) => html("th", { scope: "col", class: focus.isShown(r.id) ? "" : "is-faded" },
          [html("abbr", { title: r.name, text: abbr[r.id] })])),
      ])]),
      html("tbody", {}, data.aromas.map((a) => html("tr", {}, [
        html("th", { scope: "row", class: "rowhead", text: i18n.t(a.label) }),
        ...items.map((it) => cell(it, a)),
      ]))),
    ]);
    const key = html("p", { class: "note matrix-key" }, [
      i18n.ui("matrix.key"),
      html("br"),
      items.map((r) => `${abbr[r.id]} ${r.name}`).join(" · "),
    ]);
    return [table, key];
  }

  function itemsAsRows() {
    const filtering = focus.isActive() && !showAll;
    const rows = data.groups.flatMap((g) => items
      .filter((it) => it.group === g.id && (!filtering || focus.has(it.id)))
      .map((it, k) => ({ it, first: k === 0 })));
    const table = html("table", { class: "dotmatrix is-item-rows" }, [
      html("caption", { class: "visually-hidden", text: i18n.t(data.sections.aroma.title) }),
      html("thead", {}, [html("tr", {}, [
        html("td", { class: "rowhead" }),
        ...data.aromas.map((a) => html("th", { scope: "col", class: "colhead", title: i18n.t(a.label) }, [html("span", { text: i18n.t(a.short) })])),
      ])]),
      html("tbody", {}, rows.map(({ it, first }) => html("tr", { class: first ? "group-start" : null }, [
        html("th", { scope: "row", class: `rowhead${focus.isShown(it.id) ? "" : " is-faded"}`, style: `--c: var(--c-${it.group})` }, [
          html("span", { class: it.mark === "ring" ? "mk is-ring" : "mk", "aria-hidden": "true" }),
          it.short,
        ]),
        ...data.aromas.map((a) => cell(it, a)),
      ]))),
    ]);
    const showAllBtn = rows.length < items.length ? html("button", {
      type: "button", class: "btn show-all", "data-key": "show-all",
      text: fill(i18n.ui("matrix.showAll"), { n: items.length }),
      onclick: () => { showAll = true; draw(); root.querySelector(".cell")?.focus({ preventScroll: true }); },
    }) : null;
    return [table, showAllBtn, html("p", { class: "note matrix-key", text: i18n.ui("matrix.key") })];
  }

  function draw() {
    const prevLeft = root.querySelector(".matrix-scroll")?.scrollLeft ?? 0;

    withFocusKept(root, () => {
      const [table, ...rest] = rowsAreItems ? itemsAsRows() : itemsAsColumns();
      clear(root).append(
        html("div", { class: "matrix-scroll" }, [table]),
        ...rest.filter(Boolean),
        html("p", { class: "callout", text: i18n.t(data.mnemonic) })
      );

      if (resizeObserver && scrollEl) {
        resizeObserver.unobserve(scrollEl);
      }

      scrollEl = root.querySelector(".matrix-scroll");
      scrollEl.addEventListener("scroll", updateScrollCue);

      if (!resizeObserver) {
        resizeObserver = new ResizeObserver(() => updateScrollCue());
      }
      resizeObserver.observe(scrollEl);

      scrollEl.scrollLeft = prevLeft;
      updateScrollCue();
    });
  }

  draw();
  return {
    update() { showAll = false; draw(); },   // a focus change re-applies the row filter
    onLang: draw,
    destroy() {
      if (resizeObserver) resizeObserver.disconnect();
      if (scrollEl) scrollEl.removeEventListener("scroll", updateScrollCue);
    },
  };
}
```

- [ ] **Step 3: CSS** (append after the dot matrix block in `css/charts.css`)

```css
.dotmatrix .colhead { vertical-align: bottom; padding: 0 0 var(--s2); }
.dotmatrix .colhead span { display: inline-block; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; letter-spacing: .04em; }
:lang(zh) .dotmatrix .colhead span { transform: none; letter-spacing: .2em; }
.dotmatrix.is-item-rows .rowhead { border-left: 3px solid var(--c); padding-left: var(--s2); white-space: nowrap; }
.dotmatrix .rowhead .mk { display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: var(--c); margin-right: 6px; vertical-align: middle; }
.dotmatrix .rowhead .mk.is-ring { background: none; box-shadow: inset 0 0 0 2px var(--c); }
.dotmatrix .rowhead.is-faded { color: var(--ink-3); }
.dotmatrix tr.group-start > * { border-top: 1px solid var(--rule-soft); }
.show-all { margin-top: var(--s3); }
```

- [ ] **Step 4: Run everything; tune the Venn if needed; screenshots**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`.
If the Venn test reports an overlap, adjust only `whites.venn.at` (positions for the areas `a`, `b`, `c`, `ab`, `ac`, `bc`, `abc`, in the 340 × 280 Venn space) and re-run.

Screenshot `#aroma` on Whites at 375 px in EN and ZH, and Read both. The column headers must be legible, and the region bars must read as groups.

- [ ] **Step 5: Commit**

```bash
git add js/charts/dotmatrix.js css/charts.css data/whites.js sw.js tests/e2e/whites-aroma.spec.mjs
git commit -m "feat: aroma matrix with styles as rows, focus filter and Show all"
```

---

### Task 13: Colour ≠ sweetness — banded layout

**Files:** `js/geom.js` (add `spread`), `js/charts/swatches.js`, `css/charts.css`, `tests/unit/geom.test.mjs`, Create: `tests/e2e/whites-colour.spec.mjs`

- [ ] **Step 1: Failing unit test for `spread`** (append to `tests/unit/geom.test.mjs`; add `spread` to the import)

```js
test("spread pushes close values apart, keeping input order", () => {
  assert.deepEqual(spread([10, 12, 30], { gap: 5 }), [10, 15, 30]);
  assert.deepEqual(spread([30, 10, 12], { gap: 5 }), [30, 10, 15]);
  assert.deepEqual(spread([0, 50, 100], { gap: 5 }), [0, 50, 100]);
});

test("spread respects the upper and lower bounds", () => {
  assert.deepEqual(spread([95, 98, 99], { gap: 5, hi: 100 }), [90, 95, 100]);
  assert.deepEqual(spread([-3, 0], { gap: 5, lo: 0 }), [0, 5]);
});
```

Run: `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: Implement** (append to `js/geom.js`)

```js
// 1-D label spreading: returns positions (same order as values) at least `gap` apart,
// within [lo, hi], moving each value as little as a forward-then-backward pass allows.
export function spread(values, { gap, lo = -Infinity, hi = Infinity }) {
  const order = values.map((_, i) => i).sort((a, b) => values[a] - values[b] || a - b);
  const pos = order.map((i) => values[i]);
  for (let k = 0; k < pos.length; k++) pos[k] = Math.max(pos[k], lo, k ? pos[k - 1] + gap : -Infinity);
  for (let k = pos.length - 1; k >= 0; k--) pos[k] = Math.min(pos[k], hi, k < pos.length - 1 ? pos[k + 1] - gap : Infinity);
  const out = new Array(values.length);
  order.forEach((i, k) => { out[i] = round2(pos[k]); });
  return out;
}
```

Run: `npm run test:unit`. Expected: PASS.

- [ ] **Step 3: Failing browser tests** — `tests/e2e/whites-colour.spec.mjs`

```js
import { test, expect } from "@playwright/test";

function rectHitsCircle(t, c, pad = 1) {
  const nx = Math.max(t.x, Math.min(c.cx, t.x + t.width));
  const ny = Math.max(t.y, Math.min(c.cy, t.y + t.height));
  return (nx - c.cx) ** 2 + (ny - c.cy) ** 2 < (c.r + pad) ** 2;
}

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("swatch row runs pale → deep", async ({ page }) => {
  await expect(page.locator("#colour .swatch-row .sw-name")).toHaveText(["Sancerre", "Kabinett", "Grüner", "Chablis",
    "AT Riesling", "Riesling GG", "Jura ouillé", "Chenin", "Pessac", "Condrieu", "Côte de Beaune", "Hermitage", "Jura voile", "Sauternes"]);
  await expect(page.locator("#colour .swatch-row")).toHaveClass(/is-dense/);
  await expect(page.locator("#colour .swatch-row .swatch").first().locator(".sw-label")).toHaveText("Very pale lemon, green tints");
});

test("bands: sweetness picks the column, depth runs down the page", async ({ page }) => {
  const pos = async (id) => page.locator(`#colour .swatch-scatter .mark[data-region='${id}'] .disc`)
    .evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const chablis = await pos("chablis"), hermitage = await pos("hermitage-blanc"), kab = await pos("mosel-kabinett"), sauternes = await pos("sauternes");
  expect(hermitage.x).toBe(chablis.x);          // both dry
  expect(hermitage.y).toBeGreaterThan(chablis.y); // deeper = lower
  expect(kab.x).toBeGreaterThan(chablis.x);      // off-dry column
  expect(sauternes.x).toBeGreaterThan(kab.x);    // sweet column
  expect(kab.y).toBeLessThan(hermitage.y);       // pale Kabinett is sweeter than gold Hermitage
  await expect(page.locator("#colour .swatch-scatter .mark")).toHaveCount(14);
  await expect(page.locator("#colour .swatch-scatter .axis-lbl")).toContainText(["Dry", "Off-dry", "Sweet", "↑ Pale", "↓ Deep"]);
});

test("detail text and hidden table use sweetness", async ({ page }) => {
  await page.locator("#colour .swatch-scatter .mark[data-region='sauternes']").click();
  await expect(page.locator(".detail .extra")).toHaveText("Colour depth 4.8 / 5 · sweetness 5 / 5");
  await expect(page.locator("#colour table.visually-hidden th").nth(2)).toHaveText("Sweetness");
});

test("labels never overlap each other or another disc, and stay on screen (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const texts = await page.locator("#colour .swatch-scatter text.lbl").evaluateAll((ns) => ns.map((n) => {
        const b = n.getBBox(); return { id: n.closest(".mark").dataset.region, x: b.x, y: b.y, width: b.width, height: b.height };
      }));
      const discs = await page.locator("#colour .swatch-scatter .disc").evaluateAll((ns) => ns.map((n) => ({
        id: n.closest(".mark").dataset.region, cx: +n.getAttribute("cx"), cy: +n.getAttribute("cy"), r: +n.getAttribute("r") })));
      for (let i = 0; i < texts.length; i++) {
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i], b = texts[j];
          const ox = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
          expect(ox > 1 && oy > 1, `${lang} ${width}: ${a.id} × ${b.id}`).toBe(false);
        }
        for (const d of discs) if (d.id !== texts[i].id) expect(rectHitsCircle(texts[i], d), `${lang} ${width}: ${texts[i].id} on ${d.id}`).toBe(false);
      }
      const off = await page.locator("#colour .swatch-scatter text").evaluateAll((ns, vw) => ns
        .filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > vw + 1); })
        .map((n) => n.textContent), width);
      expect(off, `${lang} ${width}`).toEqual([]);
    }
  }
});

test("each swatch button is at least 44 px tall at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const hs = await page.locator("#colour .swatch").evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect().height));
  hs.forEach((h) => expect(h).toBeGreaterThanOrEqual(44));
});
```

Run: `npx playwright test tests/e2e/whites-colour.spec.mjs`. Expected: FAIL.

- [ ] **Step 4: Implement** (`js/charts/swatches.js`)

1. Change the geom import to `import { linear, spread } from "../geom.js";`.
2. Under `const Y = …`, add:

```js
// Whites: most styles share one sweetness score, so depth runs down the page and sweetness
// becomes columns (colourChart.bands); labels are spread vertically so none overlap.
// The swatch row above is the large-target way in; band marks are secondary targets.
const BY = linear([1, 5], [60, 410]);
```

3. Move the existing scatter `svg(...)` expression into a function inside `renderSwatches`, `function scatterPlot(shown, extra) { return svg("svg", { class: "swatch-scatter", … }); }`, with its body unchanged. Add next to it:

```js
  function bandPlot(shown, extra) {
    const cols = cc.bands.map((b) => {
      const members = data.items.filter((r) => yOf(r) === b.value);
      const ys = members.map((r) => BY(r.colour.depth));
      return { b, members, ys, ly: spread(ys, { gap: 14, lo: 50, hi: 420 }) };
    });
    return svg("svg", { class: "swatch-scatter is-bands", viewBox: "0 0 360 440", role: "group", "aria-label": i18n.t(data.sections.colour.title) }, [
      svg("defs", {}, data.items.map((r) => gradient(`swatch-sc-${r.id}`, r.colour, cc.edge))),
      svg("line", { class: "grid", x1: 0, y1: 34, x2: 360, y2: 34 }),
      ...cc.bands.map((b) => svg("text", { class: "axis-lbl", x: b.x, y: 24, "text-anchor": "middle", text: i18n.t(b.label) })),
      svg("text", { class: "axis-lbl", x: 4, y: 52, text: `↑ ${i18n.ui("colour.pale")}` }),
      svg("text", { class: "axis-lbl", x: 4, y: 434, text: `↓ ${i18n.ui("colour.xHi")}` }),
      ...cols.flatMap(({ b, members, ys, ly }) => members.map((r, k) => {
        const x = b.x, y = ys[k], tx = x + 16, cy = ly[k];
        return mark({ regionId: r.id, x, y, hitR: 12, className: shown(r.id) ? "" : "is-faded",
          key: `disc:${r.id}`, label: `${r.short}: ${i18n.t(extra(r))}`, onActivate: () => onSelect(r.id, extra(r)),
          children: [
            svg("rect", { class: "hit", x: tx - 2, y: cy - 7, width: 104, height: 13 }),
            Math.abs(cy - y) > 1 ? svg("line", { class: "leader", x1: x + 9, y1: y, x2: tx - 3, y2: cy }) : null,
            svg("circle", { class: cc.outline ? "disc is-outlined" : "disc", cx: x, cy: y, r: 8, fill: `url(#swatch-sc-${r.id})` }),
            svg("text", { class: "lbl", x: tx, y: cy + 4, "text-anchor": "start", text: r.short }),
          ] });
      })),
    ]);
  }
```

4. In `draw()`:
   - The plot becomes `html("div", { class: "swatch-plot" }, [cc.layout === "bands" ? bandPlot(shown, extra) : scatterPlot(shown, extra)])`.
   - The row's class becomes `` `swatch-row${data.items.length > 8 ? " is-dense" : ""}` ``.

- [ ] **Step 5: CSS** (append after the colour swatch rules in `css/charts.css`)

```css
.swatch-row.is-dense { grid-template-columns: repeat(3, 1fr); }
@media (min-width: 400px) { .swatch-row.is-dense { grid-template-columns: repeat(4, 1fr); } }
.swatch-row.is-dense .swatch svg { width: 56px; height: 56px; }
.swatch-scatter .leader { stroke: var(--ink-3); stroke-width: .75; }
```

- [ ] **Step 6: Run everything; screenshots**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`. Expected: all pass, including every Reds colour test and the `reds-colour-*` baselines.

Screenshot `#colour` on Whites at 375 px, light and dark, and Read both. The pale discs must be visible, and a reader must see "deep gold Hermitage is dry, pale Kabinett is sweeter".

- [ ] **Step 7: Commit**

```bash
git add js/geom.js js/charts/swatches.js css/charts.css sw.js tests/unit/geom.test.mjs tests/e2e/whites-colour.spec.mjs
git commit -m "feat: colour vs sweetness as depth-by-sweetness bands with spread labels"
```

---
### Task 14: Whites layout, targets and offline

**Files:** Create: `tests/e2e/whites-layout.spec.mjs`. Modify: `tests/e2e/offline.spec.mjs` (append one test)

- [ ] **Step 1: Tests**

`tests/e2e/whites-layout.spec.mjs`:

```js
import { test, expect } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 1024];

for (const width of WIDTHS) {
  test.describe(`Whites ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page overflow, no clipped chart labels, screenshot saved", async ({ page }) => {
      await page.goto("./#/whites");
      await page.evaluate(() => localStorage.clear());
      await page.goto("./#/whites");
      const w = page.viewportSize().width;
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      const clipped = await page.evaluate((vw) => [...document.querySelectorAll(".chart svg text")]
        .filter((t) => !t.closest(".matrix-scroll"))
        .map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > vw + 1))
        .map(({ t }) => t), w);
      expect(clipped).toEqual([]);
      await page.screenshot({ path: `test-results/screens/whites-${width}.png`, fullPage: true });
    });

    test("interactive controls are at least 44 px tall", async ({ page }) => {
      await page.goto("./#/whites");
      await page.locator("#aroma .chips [data-region='chablis']").click();   // shows "Show all"
      const small = await page.evaluate(() => [...document.querySelectorAll(".chip, .btn, .select, .tabbar a, .section-tabs a, .lang-toggle, .wordmark, .dotmatrix .cell, .swatch")]
        .map((n) => ({ n: n.textContent.trim().slice(0, 20) || n.className, h: n.getBoundingClientRect().height }))
        .filter(({ h }) => h > 0 && h < 44)
        .map(({ n }) => n));
      expect(small).toEqual([]);
    });
  });
}

test("Chinese mode also fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/whites");
  await page.locator("#lang-toggle").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "test-results/screens/whites-320-zh.png", fullPage: true });
});

test("headings form a clean outline; no literal null/undefined", async ({ page }) => {
  await page.goto("./#/whites");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".section > h2")).toHaveCount(5);
  await expect(page.locator("#view")).not.toContainText(/\bnull\b|\bundefined\b/);
});

test("no third-party requests on the Whites guide", async ({ page }) => {
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:4173")) foreign.push(r.url()); });
  await page.goto("./#/whites");
  await page.waitForLoadState("networkidle");
  expect(foreign).toEqual([]);
});
```

Append to `tests/e2e/offline.spec.mjs`:

```js
test("the Whites guide works offline after one visit", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw#/whites");
  await expect(page.locator(".guide-title")).toHaveText("Old World Whites");
  await expect(page.locator("#map .compass .mark")).toHaveCount(14);
  await expect(page.locator("#regions .profile")).toHaveCount(14);
  await context.setOffline(false);
});
```

The "No third-party requests" test only works for local runs: on the live site, the base URL differs. That is the same as the existing Reds test.

- [ ] **Step 2: Run; fix what fails**

Run: `npx playwright test tests/e2e/whites-layout.spec.mjs tests/e2e/offline.spec.mjs`.
Fix real layout bugs in CSS or JS, never by loosening a test. Remember to fingerprint after any site-file edit.

- [ ] **Step 3: Visual review**

Read `test-results/screens/whites-320.png`, `whites-430.png`, `whites-1024.png` and `whites-320-zh.png`. Look for:
- cramped or overlapping text
- chips wrapping awkwardly
- the matrix scroll cue
- legible pale discs
- dark mode (re-run with `colorScheme: "dark"` via a quick ad-hoc script if needed)

List any problems you found and fix them in this task.

- [ ] **Step 4: Full suite, commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add tests/e2e css js data sw.js
git commit -m "test: Whites layout at five widths, 44 px targets, offline"
```

---

### Task 15: README

**Files:** `README.md`

- [ ] **Step 1: Edit**

1. First paragraph: replace "to Old World red wines: … region profiles." with:
   "to Old World red and white wines: personality compasses, sensory radars with a difference strip, aroma fingerprints, colour vs structure / sweetness, and nine-field profiles. Reds compares 6 regions; Whites compares 14 styles from 7 regions."
2. "Edit content" list becomes:
   - Reds: scores, colours, stories, aromas and chart words in `data/reds.js`; profiles in `data/profiles/<region>.js`
   - Whites: the same in `data/whites.js`; profiles in `data/profiles/whites/<style>.js`
   - Interface text shared by every guide: `data/ui-strings.js`. A guide can override any key in its own `ui` map.
   - Region colours: `css/tokens.css`. Whites colours apply only under `<html data-guide="whites">`. Any new palette must pass the colour-blind validator across all pairs before it ships.
3. Layout table:
   - `js/i18n.js, js/focus.js` → "Language, per-guide focus".
   - `js/views/` → "`guide.js` renders any guide; `soon.js` placeholders".
   - `data/profiles/` → "Profile data (`whites/` for the Whites guide)".
   - Add a row: `tests/e2e/reds-visual.spec.mjs-snapshots/` → "Reds screenshot baselines (macOS)".

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: README covers the Whites guide"
```

---

### Task 16 (controller): final review, publish, verify

- [ ] **Step 1:** Dispatch a final code reviewer over `git diff main...round2-whites`, against the spec plus this plan's amendments. Fix the findings with new commits.
- [ ] **Step 2:** Run `npm run bump-sw` (real bump: `wfg-v2` → `wfg-v3`), then `npm test`. Commit with the message `chore: cache wfg-v3 (round 2: Whites)`.
- [ ] **Step 3:** Check that no private details leaked:
  ```bash
  git log main..round2-whites --format='%ae %s' | sort -u
  git grep -niE "<employer name and its cloud brand>" round2-whites -- . ':!node_modules'
  ```
  Expected: only `garyc1225@gmail.com`, and no matches.
- [ ] **Step 4:** Use superpowers:finishing-a-development-branch. Squash-merge into `main` as one commit, `Round 2: Old World Whites guide`, so public history stays clean (round 1 convention).
- [ ] **Step 5:** Run `git push origin main`. Never push tags; in particular, never push `round-1-history`. Wait about 1 minute for Pages.
- [ ] **Step 6:** Live smoke run, one worker:
  ```bash
  PW_BASE=https://garyc1225.github.io/wine-guide/ npx playwright test --workers=1 \
    tests/e2e/shell.spec.mjs tests/e2e/whites-shell.spec.mjs tests/e2e/whites-chips.spec.mjs
  ```
- [ ] **Step 7:** Ask Gary to check on his phone: open the site once online, then switch on airplane mode and open Whites.
- [ ] **Step 8:** Update the project memory (`wine-field-guide.md`): round 2 has shipped, and record the palette and amendment notes.

---

## Self-review (done while writing the plan)

**Spec coverage:**

| Spec | Covered by |
|---|---|
| §2.1 groups and items | Tasks 2, 3 |
| §2.2 vocabulary | Tasks 2, 3, 5 (`ui`, `compass`, `colourChart`, `matrix`) |
| §2.3 files | Tasks 4, 5–7 |
| §2.4 palette | Task 8 (amendment 3) |
| §2.5 focus | Task 4 (keys, migration, URL); Task 9 (grouped chips, mixed state); Task 11 (first two) |
| §3.1–3.3 data | Task 5, exact-value tests |
| §3.4 compass | Tasks 5, 10 |
| §3.5 Venn and matrix | Tasks 5, 12 |
| §3.6 colour | Task 13 (amendment 1) |
| §3.7 profiles | Tasks 6–7, required-fact tests and review |
| §4 interaction | Tasks 9–13 |
| §5 offline and assets | Tasks 4–8, 14, 16 |
| §7.1 baselines | Task 1, checked at every task |
| §7.2 tests | Tasks 5–14 |
| §7.3 acceptance | Task 16 |

**Type consistency:** these names are used the same way in every task:
- `items[].{id,name,short,zhName,group,mark}`
- `groups[].{id,name}`
- `ui` keys `compass.xLo/xHi/yHi/yLo/position` and `colour.xHi/y/yHi/yLo/detail`
- `compass.{ranges,labels}`
- `colourChart.{layout,yAxis,edge,outline,rowOrder,labels,bands}`
- `matrix.{orientation,abbr}`
- `venn.at`
- `radarDefault`
- `fill`, `guideI18n`, `focusKey`, `migrateFocusKey`, `spread`
- `renderGuide(root, guide, { i18n, focus })`
- `renderChips(container, data, …)`
- `createDetail(container, items, { i18n, guideId, onOpenProfile })`
