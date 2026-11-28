# The Wine Field Guide — Round 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and deploy a mobile-first, bilingual, offline-capable static site with an editorial "Old World Reds" guide (compass, radar + difference strip, ring-stain Venn + dot matrix, colour swatches, region profiles) and a shared region-focus system.

**Architecture:** Plain ES modules, no build step, served as-is by GitHub Pages. Content lives in `data/` as bilingual `{en, zh}` objects; each chart is a module exposing `render(container, data, opts) → { update(opts) }`; pure logic (i18n, focus, geometry, summary text) is in DOM-free modules unit-tested with Node's built-in test runner. Browser behaviour is tested with Playwright against `python3 -m http.server`.

**Tech Stack:** HTML, CSS, vanilla JavaScript (ES2022 modules), inline SVG, Service Worker + Web App Manifest; dev-only: Node 22 (`node --test`), `@playwright/test` (Chromium).

**Spec:** `docs/plans/2026-11-27-wine-guide-round1-design.md`

---

## File map

| File | Responsibility |
|---|---|
| `index.html` | App shell markup: header, guide title, section tabs, focus bar, view container, bottom tab bar |
| `css/tokens.css` | Colour, type and spacing custom properties; light + dark |
| `css/layout.css` | Shell, tabs, sections, chips, cards, focus bar, profile cards |
| `css/charts.css` | Shared SVG chart styling (axes, labels, faded state, focus rings) |
| `js/i18n.js` | Language state: `getLang`, `setLang`, `t(obj)`, `ui(key)`, `onLangChange`; persistence |
| `js/focus.js` | Ordered region selection: `toggle`, `set`, `clear`, `get`, `has`, `onFocusChange`; URL + storage sync helpers |
| `js/geom.js` | Pure maths: linear scales, radar vertex positions, polygon points |
| `js/summary.js` | Pure: radar comparison → sorted differences + one-sentence summary |
| `js/svg.js` | Tiny SVG element helper `el(tag, attrs, children)` |
| `js/ui/chips.js` | Region chip legend bound to focus |
| `js/ui/focusbar.js` | "Focusing: … ✕" bar |
| `js/ui/detail.js` | Tap detail card |
| `js/ui/profiles.js` | Expandable region profile cards |
| `js/charts/compass.js` | Personality compass |
| `js/charts/radar.js` | Radar chart |
| `js/charts/diffstrip.js` | Dumbbell difference strip + table toggle |
| `js/charts/ringvenn.js` | Ring-stain three-set Venn |
| `js/charts/dotmatrix.js` | Bertin dot matrix |
| `js/charts/swatches.js` | Swatch row + swatch scatter |
| `js/views/reds.js` | Builds the Reds guide sections and wires charts to focus/lang |
| `js/views/soon.js` | "Coming soon" view |
| `js/app.js` | Boot, hash router, section tabs scroll-spy, tab bar, language toggle |
| `data/ui-strings.js` | Interface strings `{key: {en, zh}}` |
| `data/reds.js` | Reds core data: regions, axes, quadrants, stories, aromas, venn, mnemonic, caveat |
| `data/reds-profiles.js` | Nine-field profiles for the six regions |
| `sw.js` | Service worker (versioned cache-first) |
| `manifest.webmanifest`, `icons/*` | Home-screen app metadata and icons |
| `tests/unit/*.test.mjs` | Node unit tests (i18n, focus, geom, summary, data) |
| `tests/e2e/*.spec.mjs` | Playwright browser tests |
| `playwright.config.mjs`, `package.json` | Dev tooling only |
| `README.md` | Preview, test, deploy |

Conventions used in every task:
- Bilingual text is always `{ en: "...", zh: "..." }`. Read it with `t(obj)` from `js/i18n.js`.
- Region IDs: `barolo`, `barbaresco`, `burgundy`, `north-rhone`, `south-rhone`, `bordeaux`.
- Run unit tests: `npm run test:unit`. Run browser tests: `npm run test:e2e`.
- Commit after each task with the message shown, ending with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

---

### Task 1: Dev tooling scaffold

**Files:**
- Create: `package.json`, `playwright.config.mjs`, `tests/unit/smoke.test.mjs`
- Modify: `.gitignore`

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "wine-guide",
  "private": true,
  "type": "module",
  "scripts": {
    "serve": "python3 -m http.server 4173",
    "test:unit": "node --test tests/unit/",
    "test:e2e": "playwright test",
    "test": "npm run test:unit && npm run test:e2e"
  },
  "devDependencies": {
    "@playwright/test": "^1.50.0"
  }
}
```

- [ ] **Step 2: Create `playwright.config.mjs`**

```js
import { defineConfig, devices } from "@playwright/test";

// PW_BASE=<live url> runs the same tests against the deployed site (Task 18).
const live = process.env.PW_BASE;

export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "test-results",
  use: { baseURL: live ?? "http://localhost:4173", ...devices["iPhone 13"], browserName: "chromium" },
  webServer: live ? undefined : { command: "python3 -m http.server 4173", url: "http://localhost:4173", reuseExistingServer: true },
});
```

- [ ] **Step 3: Update `.gitignore`**

```
.superpowers/
node_modules/
test-results/
playwright-report/
```

- [ ] **Step 4: Write a smoke unit test** `tests/unit/smoke.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";

test("node test runner works", () => {
  assert.equal(1 + 1, 2);
});
```

- [ ] **Step 5: Install and run**

Run: `npm install && npx playwright install chromium && npm run test:unit`
Expected: `# pass 1`, `# fail 0`

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json playwright.config.mjs .gitignore tests/unit/smoke.test.mjs
git commit -m "chore: add dev tooling (node test runner, Playwright)"
```

---

### Task 2: i18n module

**Files:**
- Create: `js/i18n.js`, `data/ui-strings.js`
- Test: `tests/unit/i18n.test.mjs`

- [ ] **Step 1: Write the failing test** `tests/unit/i18n.test.mjs`

```js
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createI18n } from "../../js/i18n.js";

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

let storage, i18n;
beforeEach(() => {
  storage = memoryStorage();
  i18n = createI18n({ storage, strings: { hello: { en: "Hello", zh: "你好" } } });
});

test("defaults to English", () => {
  assert.equal(i18n.getLang(), "en");
  assert.equal(i18n.t({ en: "Body", zh: "酒體" }), "Body");
});

test("switches to zh and persists", () => {
  i18n.setLang("zh");
  assert.equal(i18n.t({ en: "Body", zh: "酒體" }), "酒體");
  assert.equal(storage.getItem("wfg.lang"), "zh");
  const again = createI18n({ storage, strings: {} });
  assert.equal(again.getLang(), "zh");
});

test("ignores unknown languages", () => {
  i18n.setLang("fr");
  assert.equal(i18n.getLang(), "en");
});

test("t() passes plain strings through and falls back to en", () => {
  i18n.setLang("zh");
  assert.equal(i18n.t("Barolo"), "Barolo");
  assert.equal(i18n.t({ en: "Only English" }), "Only English");
});

test("ui() looks up interface strings", () => {
  assert.equal(i18n.ui("hello"), "Hello");
  assert.equal(i18n.ui("missing.key"), "missing.key");
});

test("onLangChange notifies listeners", () => {
  const seen = [];
  i18n.onLangChange((l) => seen.push(l));
  i18n.setLang("zh");
  i18n.setLang("zh");
  i18n.setLang("en");
  assert.deepEqual(seen, ["zh", "en"]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/i18n.test.mjs`
Expected: FAIL with `Cannot find module` for `js/i18n.js`

- [ ] **Step 3: Implement `js/i18n.js`**

```js
// Language state for the whole site. Pure: storage and strings are injected,
// so it runs in Node tests and in the browser.
const LANGS = ["en", "zh"];
const KEY = "wfg.lang";

export function createI18n({ storage, strings = {} }) {
  let lang = LANGS.includes(storage?.getItem(KEY)) ? storage.getItem(KEY) : "en";
  const listeners = new Set();

  return {
    getLang: () => lang,
    setLang(next) {
      if (!LANGS.includes(next) || next === lang) return;
      lang = next;
      storage?.setItem(KEY, lang);
      listeners.forEach((fn) => fn(lang));
    },
    // Bilingual objects {en, zh} → current language; plain strings pass through.
    t(value) {
      if (value == null) return "";
      if (typeof value === "string") return value;
      return value[lang] ?? value.en ?? "";
    },
    ui(key) {
      const entry = strings[key];
      return entry ? (entry[lang] ?? entry.en) : key;
    },
    onLangChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
```

- [ ] **Step 4: Create `data/ui-strings.js`**

```js
// Interface text. Content text lives in data/reds*.js.
export const uiStrings = {
  "site.title": { en: "The Wine Field Guide", zh: "葡萄酒野外指南" },
  "lang.en": { en: "EN", zh: "EN" },
  "lang.zh": { en: "中文", zh: "中文" },
  "lang.switch": { en: "Switch language", zh: "切換語言" },
  "tab.reds": { en: "Reds", zh: "紅酒" },
  "tab.whites": { en: "Whites", zh: "白酒" },
  "tab.burgundy": { en: "Burgundy", zh: "勃根地" },
  "tab.log": { en: "Log", zh: "紀錄" },
  "soon.title": { en: "Coming soon", zh: "即將推出" },
  "soon.body": { en: "This guide is being written. The Reds guide is ready now.", zh: "此指南撰寫中，紅酒指南已可使用。" },
  "section.map": { en: "Map", zh: "地圖" },
  "section.radar": { en: "Radar", zh: "雷達" },
  "section.aroma": { en: "Aroma", zh: "香氣" },
  "section.colour": { en: "Colour", zh: "色澤" },
  "section.regions": { en: "Regions", zh: "產區" },
  "focus.label": { en: "Focusing:", zh: "聚焦：" },
  "focus.clear": { en: "Clear focus", zh: "清除聚焦" },
  "legend.hint": { en: "Tap regions to focus", zh: "點選產區以聚焦" },
  "detail.openProfile": { en: "Open profile →", zh: "查看產區檔案 →" },
  "detail.close": { en: "Close", zh: "關閉" },
  "table.view": { en: "View as table", zh: "以表格檢視" },
  "table.hide": { en: "Hide table", zh: "隱藏表格" },
  "radar.vs": { en: "vs", zh: "對比" },
  "radar.pickA": { en: "First region", zh: "第一個產區" },
  "radar.pickB": { en: "Second region", zh: "第二個產區" },
  "radar.presets": { en: "Compare", zh: "快速比較" },
  "matrix.key": { en: "Dot size = how typical · ringed = signature cue", zh: "圓點大小＝典型程度 · 外圈＝代表性線索" },
  "matrix.level0": { en: "Atypical", zh: "非典型" },
  "matrix.level1": { en: "Occasional", zh: "偶見" },
  "matrix.level2": { en: "Common", zh: "常見" },
  "matrix.level3": { en: "Signature", zh: "代表性" },
  "colour.depth": { en: "Colour depth", zh: "顏色深度" },
  "colour.pale": { en: "Pale", zh: "淺" },
  "colour.dark": { en: "Dark", zh: "深" },
  "colour.tanninHigh": { en: "High tannin", zh: "高單寧" },
  "colour.tanninLow": { en: "Low", zh: "低" },
  "compass.delicate": { en: "Delicate", zh: "柔美・細膩" },
  "compass.structured": { en: "Structured", zh: "強勁・結構" },
  "compass.cool": { en: "Cool · restrained", zh: "冷冽・克制・內斂" },
  "compass.warm": { en: "Warm · expressive", zh: "溫暖・成熟・奔放" },
  "compass.rangeNote": { en: "Shaded areas show style range, not statistical confidence.", zh: "陰影代表風格範圍，非統計信賴區間。" },
  "profile.grapes": { en: "Grapes & blend", zh: "葡萄與混釀" },
  "profile.villages": { en: "Key villages & sub-areas", zh: "重要村莊與子產區" },
  "profile.climate": { en: "Climate", zh: "氣候" },
  "profile.soil": { en: "Soil", zh: "土壤" },
  "profile.labelTerms": { en: "Label decoder", zh: "酒標解讀" },
  "profile.drinkingWindow": { en: "Drinking window", zh: "適飲期" },
  "profile.blind": { en: "Spot it blind", zh: "盲飲辨識" },
  "profile.confusedWith": { en: "Often confused with", zh: "常被混淆為" },
  "profile.food": { en: "Food pairings", zh: "餐酒搭配" },
  "profile.ordering": { en: "Ordering", zh: "點酒建議" },
  "profile.tier": { en: "Price tier", zh: "價位" },
  "profile.value": { en: "Value alternatives", zh: "高CP值替代" },
  "profile.producers": { en: "Producers to know (starting points, not a ranking)", zh: "值得認識的酒莊（入門參考，非排名）" },
  "profile.serving": { en: "Serving", zh: "侍酒" },
  "profile.temp": { en: "Temperature", zh: "溫度" },
  "profile.decant": { en: "Decanting", zh: "醒酒" },
  "profile.glass": { en: "Glass", zh: "酒杯" },
  "a11y.dataTable": { en: "Data table", zh: "資料表" },
  "offline.ready": { en: "Available offline", zh: "可離線使用" },
};
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/unit/i18n.test.mjs`
Expected: `# pass 6`, `# fail 0`

- [ ] **Step 6: Commit**

```bash
git add js/i18n.js data/ui-strings.js tests/unit/i18n.test.mjs
git commit -m "feat: add bilingual i18n module and interface strings"
```

---

### Task 3: Focus module

**Files:**
- Create: `js/focus.js`
- Test: `tests/unit/focus.test.mjs`

- [ ] **Step 1: Write the failing test** `tests/unit/focus.test.mjs`

```js
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createFocus, parseFocusParam, formatFocusParam } from "../../js/focus.js";

const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "bordeaux"];
let focus;
beforeEach(() => { focus = createFocus({ validIds: IDS }); });

test("starts empty", () => {
  assert.deepEqual(focus.get(), []);
  assert.equal(focus.isActive(), false);
});

test("toggle keeps tap order and removes on second tap", () => {
  focus.toggle("north-rhone");
  focus.toggle("barolo");
  assert.deepEqual(focus.get(), ["north-rhone", "barolo"]);
  focus.toggle("north-rhone");
  assert.deepEqual(focus.get(), ["barolo"]);
});

test("ignores unknown ids", () => {
  focus.toggle("napa");
  focus.set(["barolo", "napa", "barolo"]);
  assert.deepEqual(focus.get(), ["barolo"]);
});

test("isShown: everything shown when empty, only focused otherwise", () => {
  assert.equal(focus.isShown("bordeaux"), true);
  focus.set(["barolo"]);
  assert.equal(focus.isShown("barolo"), true);
  assert.equal(focus.isShown("bordeaux"), false);
});

test("clear empties and notifies once", () => {
  const seen = [];
  focus.onFocusChange((ids) => seen.push(ids));
  focus.set(["barolo", "burgundy"]);
  focus.clear();
  focus.clear();
  assert.deepEqual(seen, [["barolo", "burgundy"], []]);
});

test("get() returns a copy", () => {
  focus.set(["barolo"]);
  focus.get().push("bordeaux");
  assert.deepEqual(focus.get(), ["barolo"]);
});

test("URL param round-trip", () => {
  assert.deepEqual(parseFocusParam("#/reds?focus=barolo,north-rhone", IDS), ["barolo", "north-rhone"]);
  assert.deepEqual(parseFocusParam("#/reds", IDS), null);
  assert.deepEqual(parseFocusParam("#/reds?focus=", IDS), []);
  assert.equal(formatFocusParam(["barolo", "north-rhone"]), "focus=barolo,north-rhone");
  assert.equal(formatFocusParam([]), "");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/focus.test.mjs`
Expected: FAIL with `Cannot find module` for `js/focus.js`

- [ ] **Step 3: Implement `js/focus.js`**

```js
// Shared, ordered region selection. Order = tap order; the radar uses the first two.
export function createFocus({ validIds }) {
  const valid = new Set(validIds);
  let ids = [];
  const listeners = new Set();

  const emit = () => listeners.forEach((fn) => fn([...ids]));
  const clean = (list) => [...new Set(list)].filter((id) => valid.has(id));
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  function set(list) {
    const next = clean(list);
    if (same(next, ids)) return;
    ids = next;
    emit();
  }

  return {
    get: () => [...ids],
    has: (id) => ids.includes(id),
    isActive: () => ids.length > 0,
    isShown: (id) => ids.length === 0 || ids.includes(id),
    set,
    toggle(id) {
      if (!valid.has(id)) return;
      set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    },
    clear: () => set([]),
    onFocusChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

// "#/reds?focus=a,b" → ["a","b"]; no focus param → null (meaning "not specified").
export function parseFocusParam(hash, validIds) {
  const q = hash.split("?")[1];
  if (!q) return null;
  const raw = new URLSearchParams(q).get("focus");
  if (raw === null) return null;
  const valid = new Set(validIds);
  return raw.split(",").filter((id) => valid.has(id));
}

export function formatFocusParam(ids) {
  return ids.length ? `focus=${ids.join(",")}` : "";
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/unit/focus.test.mjs`
Expected: `# pass 7`, `# fail 0`

- [ ] **Step 5: Commit**

```bash
git add js/focus.js tests/unit/focus.test.mjs
git commit -m "feat: add shared ordered region focus with URL helpers"
```

---
### Task 4: Geometry and SVG helpers

**Files:**
- Create: `js/geom.js`, `js/svg.js`
- Test: `tests/unit/geom.test.mjs`

- [ ] **Step 1: Write the failing test** `tests/unit/geom.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { linear, radarPoint, polygonPoints, round2 } from "../../js/geom.js";

test("linear maps domain to range, including inverted ranges", () => {
  const x = linear([1, 5], [0, 100]);
  assert.equal(x(1), 0);
  assert.equal(x(3), 50);
  const y = linear([1, 5], [100, 0]);
  assert.equal(y(5), 0);
});

test("radar axis 0 points straight up, axis 2 of 8 points right", () => {
  assert.deepEqual(radarPoint({ i: 0, n: 8, value: 5, max: 5, r: 100, cx: 0, cy: 0 }), { x: 0, y: -100 });
  assert.deepEqual(radarPoint({ i: 2, n: 8, value: 5, max: 5, r: 100, cx: 0, cy: 0 }), { x: 100, y: 0 });
  assert.deepEqual(radarPoint({ i: 4, n: 8, value: 2.5, max: 5, r: 100, cx: 10, cy: 10 }), { x: 10, y: 60 });
});

test("polygonPoints joins vertices with 2-decimal rounding", () => {
  assert.equal(polygonPoints({ values: [5, 5, 5, 5], max: 5, r: 10, cx: 0, cy: 0 }), "0,-10 10,0 0,10 -10,0");
});

test("round2", () => {
  assert.equal(round2(1.23456), 1.23);
  assert.equal(round2(-0.0001), 0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/geom.test.mjs`
Expected: FAIL with `Cannot find module` for `js/geom.js`

- [ ] **Step 3: Implement `js/geom.js`**

```js
// Pure chart maths, shared by every chart module.
export const round2 = (v) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
};

export function linear([d0, d1], [r0, r1]) {
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

// Axis i of n, clockwise from 12 o'clock: θ = i·2π/n; x = cx + r·v/max·sin θ; y = cy − r·v/max·cos θ.
export function radarPoint({ i, n, value, max, r, cx, cy }) {
  const theta = (i * 2 * Math.PI) / n;
  const k = (r * value) / max;
  return { x: round2(cx + k * Math.sin(theta)), y: round2(cy - k * Math.cos(theta)) };
}

export function polygonPoints({ values, max, r, cx, cy }) {
  return values
    .map((value, i) => radarPoint({ i, n: values.length, value, max, r, cx, cy }))
    .map(({ x, y }) => `${x},${y}`)
    .join(" ");
}
```

- [ ] **Step 4: Implement `js/svg.js`** (browser-only helper, no test needed beyond e2e)

```js
// Minimal SVG/HTML element builder used by chart and UI modules.
const SVG_NS = "http://www.w3.org/2000/svg";

export function svg(tag, attrs = {}, children = []) {
  return build(document.createElementNS(SVG_NS, tag), attrs, children);
}

export function html(tag, attrs = {}, children = []) {
  return build(document.createElement(tag), attrs, children);
}

function build(node, attrs, children) {
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v === true ? "" : String(v));
  }
  for (const c of [].concat(children)) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export function clear(node) {
  while (node.firstChild) node.firstChild.remove();
  return node;
}
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/unit/geom.test.mjs`
Expected: `# pass 4`, `# fail 0`

- [ ] **Step 6: Commit**

```bash
git add js/geom.js js/svg.js tests/unit/geom.test.mjs
git commit -m "feat: add chart geometry and SVG builder helpers"
```

---

### Task 5: Radar comparison summary

**Files:**
- Create: `js/summary.js`
- Test: `tests/unit/summary.test.mjs`

- [ ] **Step 1: Write the failing test** `tests/unit/summary.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRadar, summarize } from "../../js/summary.js";

const AXES = ["tannin", "acidity", "body", "ripeness", "floral", "earth", "finesse", "spice"];
const LABELS = {
  tannin: { en: "Tannin", zh: "單寧" }, acidity: { en: "Acidity", zh: "酸度" }, body: { en: "Body", zh: "酒體" },
  ripeness: { en: "Fruit ripeness", zh: "果實成熟度" }, floral: { en: "Floral", zh: "花香" },
  earth: { en: "Earth / savoury", zh: "泥土／鹹鮮" }, finesse: { en: "Texture finesse", zh: "質地細膩度" },
  spice: { en: "Spice", zh: "辛香料" },
};
const BAROLO = [5, 5, 4, 3, 5, 4, 3, 3];
const BURGUNDY = [2, 4, 2, 2, 4, 4, 5, 2];

test("compareRadar sorts by absolute gap, ties keep axis order", () => {
  const rows = compareRadar(BAROLO, BURGUNDY, AXES);
  assert.deepEqual(rows.map((r) => r.axis), ["tannin", "body", "finesse", "acidity", "ripeness", "floral", "spice", "earth"]);
  assert.deepEqual(rows[0], { axis: "tannin", a: 5, b: 2, diff: 3, abs: 3 });
  assert.equal(rows[2].diff, -2);
});

test("summarize names up to two big gaps and the identical axes (en)", () => {
  const rows = compareRadar(BAROLO, BURGUNDY, AXES);
  assert.equal(
    summarize(rows, { a: "Barolo", b: "Burgundy", labels: LABELS, lang: "en" }),
    "Barolo vs Burgundy — biggest gaps: Tannin 5 vs 2, Body 4 vs 2. Alike on Earth / savoury."
  );
});

test("summarize in Chinese", () => {
  const rows = compareRadar(BAROLO, BURGUNDY, AXES);
  assert.equal(
    summarize(rows, { a: "Barolo", b: "Burgundy", labels: LABELS, lang: "zh" }),
    "Barolo 對 Burgundy — 最大差異：單寧 5 對 2、酒體 4 對 2。相近：泥土／鹹鮮。"
  );
});

test("summarize close profiles with no identical axes", () => {
  const rows = compareRadar([3, 3, 3, 3, 3, 3, 3, 3], [4, 4, 4, 4, 4, 4, 4, 4], AXES);
  assert.equal(
    summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "en" }),
    "A vs B — close profiles; small differences only."
  );
  assert.equal(summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "zh" }), "A 對 B — 風格接近，僅有細微差異。");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/summary.test.mjs`
Expected: FAIL with `Cannot find module` for `js/summary.js`

- [ ] **Step 3: Implement `js/summary.js`**

```js
// Turns two radar vectors into sorted difference rows and a one-sentence takeaway.
export function compareRadar(a, b, axes) {
  return axes
    .map((axis, i) => ({ axis, a: a[i], b: b[i], diff: a[i] - b[i], abs: Math.abs(a[i] - b[i]), i }))
    .sort((x, y) => y.abs - x.abs || x.i - y.i)
    .map(({ i, ...row }) => row);
}

const TEXT = {
  en: { vs: "vs", gaps: "biggest gaps: ", sep: ", ", end: ".", alike: " Alike on ", list: ", ", close: "close profiles; small differences only." },
  zh: { vs: "對", gaps: "最大差異：", sep: "、", end: "。", alike: "相近：", list: "、", close: "風格接近，僅有細微差異。" },
};

export function summarize(rows, { a, b, labels, lang }) {
  const T = TEXT[lang] ?? TEXT.en;
  const label = (axis) => labels[axis][lang] ?? labels[axis].en;
  const head = `${a} ${T.vs} ${b} — `;
  const big = rows.filter((r) => r.abs >= 2).slice(0, 2);
  if (!big.length) return head + T.close;
  const gaps = big.map((r) => `${label(r.axis)} ${r.a} ${T.vs} ${r.b}`).join(T.sep);
  const same = rows.filter((r) => r.abs === 0).map((r) => label(r.axis));
  const alike = same.length ? `${T.alike}${same.join(T.list)}${T.end}` : "";
  return `${head}${T.gaps}${gaps}${T.end}${alike}`;
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test tests/unit/summary.test.mjs`
Expected: `# pass 4`, `# fail 0`

- [ ] **Step 5: Commit**

```bash
git add js/summary.js tests/unit/summary.test.mjs
git commit -m "feat: add radar comparison rows and bilingual summary sentence"
```

---
### Task 6: Reds core data

**Files:**
- Create: `data/reds.js`
- Test: `tests/unit/data-reds.test.mjs`

- [ ] **Step 1: Write the failing test** `tests/unit/data-reds.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { reds } from "../../data/reds.js";

const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "bordeaux"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();

// Walk every value; any object with an "en" key must also carry non-empty zh.
function bilingualHoles(node, path = "reds") {
  if (Array.isArray(node)) return node.flatMap((v, i) => bilingualHoles(v, `${path}[${i}]`));
  if (node && typeof node === "object") {
    if ("en" in node || "zh" in node) return isBi(node) ? [] : [path];
    return Object.entries(node).flatMap(([k, v]) => bilingualHoles(v, `${path}.${k}`));
  }
  return [];
}

test("every bilingual text has en and zh", () => {
  assert.deepEqual(bilingualHoles(reds), []);
});

test("six regions in canonical order", () => {
  assert.deepEqual(reds.regions.map((r) => r.id), IDS);
});

test("radar vectors match the approved corrections (spec §6.7)", () => {
  const radar = Object.fromEntries(reds.regions.map((r) => [r.id, r.radar]));
  assert.deepEqual(radar, {
    barolo: [5, 5, 4, 3, 5, 4, 3, 3],
    barbaresco: [4, 5, 3, 3, 5, 3, 4, 3],
    burgundy: [2, 4, 2, 2, 4, 4, 5, 2],
    "north-rhone": [4, 4, 4, 3, 3, 5, 3, 5],
    "south-rhone": [3, 2, 5, 5, 2, 3, 3, 4],
    bordeaux: [4, 4, 4, 3, 2, 4, 3, 3],
  });
});

test("map coordinates and colour depth are on 1–5 scales; colours are hex", () => {
  const hex = /^#[0-9a-f]{6}$/i;
  for (const r of reds.regions) {
    assert.equal(r.map.length, 2, r.id);
    r.map.forEach((v) => assert.ok(v >= 1 && v <= 5, `${r.id} map`));
    assert.ok(r.colour.depth >= 1 && r.colour.depth <= 5, `${r.id} depth`);
    [r.accent, r.colour.core, r.colour.rim].forEach((c) => assert.match(c, hex, r.id));
  }
});

test("eight radar axes in spec order", () => {
  assert.deepEqual(reds.radarAxes.map((a) => a.id), ["tannin", "acidity", "body", "ripeness", "floral", "earth", "finesse", "spice"]);
});

test("aroma matrix is 12 × 6 with values 0–3, exactly the handoff table", () => {
  assert.equal(reds.aromas.length, 12);
  assert.deepEqual(reds.aromas.map((a) => a.values), [
    [3, 3, 2, 1, 1, 0], [2, 3, 1, 3, 1, 2], [3, 3, 3, 1, 3, 1], [1, 1, 1, 3, 2, 3],
    [3, 2, 3, 1, 1, 2], [3, 2, 1, 2, 2, 2], [3, 2, 0, 1, 0, 0], [1, 1, 1, 3, 2, 1],
    [1, 1, 1, 3, 1, 1], [1, 1, 0, 1, 3, 1], [2, 2, 0, 2, 3, 2], [1, 1, 0, 1, 0, 3],
  ]);
});

test("signature aromas reference real ids", () => {
  const aromaIds = new Set(reds.aromas.map((a) => a.id));
  assert.deepEqual(Object.keys(reds.signatureAromas), IDS);
  Object.values(reds.signatureAromas).forEach((id) => assert.ok(aromaIds.has(id), id));
});

test("venn has three sets and all seven areas with the handoff's Chinese labels", () => {
  assert.deepEqual(reds.venn.sets.map((s) => s.id), ["piedmont", "burgundy", "north-rhone"]);
  const zh = Object.fromEntries(Object.entries(reds.venn.areas).map(([k, v]) => [k, v.map((x) => x.zh).join("、")]));
  assert.deepEqual(zh, {
    a: "焦油、乾玫瑰、酸櫻桃", b: "草莓、覆盆子、濕潤森林", c: "黑胡椒、黑橄欖、煙燻、肉香",
    ab: "紅色果實、花香、松露／菌菇", ac: "皮革、紫羅蘭", bc: "花香、鹹鮮感", abc: "泥土感、複雜香氣",
  });
});

test("stories focus on two valid regions", () => {
  assert.deepEqual(reds.stories.map((s) => s.id), ["nebbiolo", "classical-wild", "sun-shade", "two-structures"]);
  reds.stories.forEach((s) => {
    assert.equal(s.focus.length, 2);
    s.focus.forEach((id) => assert.ok(IDS.includes(id), id));
  });
});

test("every section has kicker, title and takeaway", () => {
  assert.deepEqual(Object.keys(reds.sections), ["map", "radar", "aroma", "colour", "regions"]);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/data-reds.test.mjs`
Expected: FAIL with `Cannot find module` for `data/reds.js`

- [ ] **Step 3: Create `data/reds.js`**

```js
// Old World Reds — core content. Scores are illustrative ordinal heuristics (1–5),
// not measurements. Source: wine-cheatsheet-handoff.md, with the three radar
// corrections approved in the round 1 design (§6.7).
import { redsProfiles } from "./reds-profiles.js";

const regions = [
  {
    id: "barolo", name: "Barolo", zhName: "巴羅洛",
    grape: { en: "Nebbiolo", zh: "內比歐露" },
    persona: { en: "The Hereditary Aristocrat", zh: "世襲貴族" },
    impression: { en: "Romance within rigour", zh: "剛毅中的浪漫" },
    aromas: { en: "Dried rose, sour cherry, tar, leather, truffle", zh: "乾玫瑰、酸櫻桃、焦油、皮革、松露" },
    radar: [5, 5, 4, 3, 5, 4, 3, 3], map: [4.1, 4.0], accent: "#8C3B3B",
    colour: { core: "#822b37", rim: "#bf7860", depth: 2,
      label: { en: "Garnet; brick-orange rim with age", zh: "石榴紅，陳年可帶磚橘" },
      transparency: { en: "Highly translucent", zh: "高透光" } },
  },
  {
    id: "barbaresco", name: "Barbaresco", zhName: "巴巴瑞斯科",
    grape: { en: "Nebbiolo", zh: "內比歐露" },
    persona: { en: "The Refined Scholar", zh: "儒雅學者" },
    impression: { en: "Backbone within elegance", zh: "優雅中的風骨" },
    aromas: { en: "Rose, violet, red cherry, spice", zh: "玫瑰、紫羅蘭、紅櫻桃、香料" },
    radar: [4, 5, 3, 3, 5, 3, 4, 3], map: [2.7, 3.3], accent: "#B08850",
    colour: { core: "#922f3c", rim: "#c78073", depth: 2.2,
      label: { en: "Garnet", zh: "石榴紅" },
      transparency: { en: "Highly translucent", zh: "高透光" } },
  },
  {
    id: "burgundy", name: "Burgundy", zhName: "勃根地",
    grape: { en: "Pinot Noir", zh: "黑皮諾" },
    persona: { en: "The Romantic Artist", zh: "浪漫藝術家" },
    impression: { en: "Depth within softness", zh: "柔美中的深度" },
    aromas: { en: "Strawberry, raspberry, fresh flowers, mushroom, forest floor", zh: "草莓、覆盆子、鮮花、蘑菇、森林地表" },
    radar: [2, 4, 2, 2, 4, 4, 5, 2], map: [1.5, 3.8], accent: "#B5677A",
    colour: { core: "#a52d43", rim: "#d97b85", depth: 1.5,
      label: { en: "Pale ruby", zh: "淺寶石紅" },
      transparency: { en: "Highly translucent", zh: "高透光" } },
  },
  {
    id: "north-rhone", name: "Northern Rhône", zhName: "北隆河",
    grape: { en: "Syrah", zh: "希哈" },
    persona: { en: "The Lone Knight", zh: "孤傲騎士" },
    impression: { en: "Finesse within wildness", zh: "野性中的精緻" },
    aromas: { en: "Blackberry, black pepper, violet, black olive, smoke, cured meat", zh: "黑莓、黑胡椒、紫羅蘭、黑橄欖、煙燻、肉香" },
    radar: [4, 4, 4, 3, 3, 5, 3, 5], map: [4.6, 4.6], accent: "#5A4F7C",
    colour: { core: "#301128", rim: "#6c3057", depth: 4.7,
      label: { en: "Deep purple-red", zh: "深紫紅" },
      transparency: { en: "Less translucent", zh: "較低透光" } },
  },
  {
    id: "south-rhone", name: "Southern Rhône", zhName: "南隆河",
    grape: { en: "Grenache-led blend", zh: "以格那希為主的混釀" },
    persona: { en: "The Mediterranean Poet", zh: "地中海詩人" },
    impression: { en: "Tenderness within exuberance", zh: "奔放中的溫柔" },
    aromas: { en: "Ripe strawberry, plum, liquorice, rosemary, thyme", zh: "熟草莓、李子、甘草、迷迭香、百里香" },
    radar: [3, 2, 5, 5, 2, 3, 3, 4], map: [3.5, 1.3], accent: "#C27C3E",
    colour: { core: "#852139", rim: "#b15d64", depth: 3,
      label: { en: "Warm ruby", zh: "暖寶石紅" },
      transparency: { en: "Moderately translucent", zh: "中等透光" } },
  },
  {
    id: "bordeaux", name: "Bordeaux", zhName: "波爾多",
    grape: { en: "Cabernet Sauvignon / Merlot blends", zh: "卡本內蘇維濃／梅洛混釀" },
    persona: { en: "The Elite Diplomat", zh: "菁英外交官" },
    impression: { en: "Power within order", zh: "秩序中的力量" },
    aromas: { en: "Blackcurrant, black plum, cedar, graphite, tobacco", zh: "黑醋栗、黑李子、雪松、石墨、菸草" },
    radar: [4, 4, 4, 3, 2, 4, 3, 3], map: [4.4, 2.8], accent: "#4E3242",
    colour: { core: "#4b1028", rim: "#862d48", depth: 4.2,
      label: { en: "Deep ruby", zh: "深寶石紅" },
      transparency: { en: "Less translucent", zh: "較低透光" } },
  },
].map((r) => ({ ...r, profile: redsProfiles[r.id] }));

export const reds = {
  id: "reds",
  title: { en: "Old World Reds", zh: "舊世界紅酒" },
  regions,
  radarAxes: [
    { id: "tannin", label: { en: "Tannin", zh: "單寧" } },
    { id: "acidity", label: { en: "Acidity", zh: "酸度" } },
    { id: "body", label: { en: "Body", zh: "酒體" } },
    { id: "ripeness", label: { en: "Fruit ripeness", zh: "果實成熟度" } },
    { id: "floral", label: { en: "Floral", zh: "花香" } },
    { id: "earth", label: { en: "Earth / savoury", zh: "泥土／鹹鮮" } },
    { id: "finesse", label: { en: "Texture finesse", zh: "質地細膩度" } },
    { id: "spice", label: { en: "Spice", zh: "辛香料" } },
  ],
  quadrants: {
    tl: { en: "The Romantics", zh: "浪漫派" },
    tr: { en: "The Classicists", zh: "古典派" },
    bl: { en: "The Easy Charmers", zh: "隨和派" },
    br: { en: "The Sun-Seekers", zh: "陽光派" },
  },
  stories: [
    { id: "nebbiolo", focus: ["barolo", "barbaresco"],
      label: { en: "Nebbiolo's two faces", zh: "內比歐露的兩張臉" },
      callout: { en: "Same grape, two temperaments: Barolo is firmer and more austere; Barbaresco is more perfumed and approachable sooner.",
                 zh: "同一品種、兩種性格：Barolo 更堅實內斂，Barbaresco 更芬芳、更早適飲。" } },
    { id: "classical-wild", focus: ["barolo", "north-rhone"],
      label: { en: "Classical vs wild", zh: "古典對狂野" },
      callout: { en: "Both are structured and cool-leaning. Barolo is classical: rose, tar, high acidity. Northern Rhône is wild: pepper, olive, smoke.",
                 zh: "兩者皆結構強、偏冷調。Barolo 古典：玫瑰、焦油、高酸；北隆河狂野：黑胡椒、橄欖、煙燻。" } },
    { id: "sun-shade", focus: ["north-rhone", "south-rhone"],
      label: { en: "Sun vs shade", zh: "陽光與陰影" },
      callout: { en: "Same river, different sun: the north is Syrah-led, savoury and peppery; the south is Grenache-led, warm, ripe and herbal.",
                 zh: "同一條河、不同陽光：北部以希哈為主，鹹鮮帶胡椒；南部以格那希為主，溫暖熟美帶香草。" } },
    { id: "two-structures", focus: ["barolo", "bordeaux"],
      label: { en: "Two kinds of structure", zh: "兩種結構" },
      callout: { en: "Two kinds of grip: Barolo's structure is tannin and acidity in a pale wine; Bordeaux's is dense Cabernet tannin in a dark one.",
                 zh: "兩種結構：Barolo 是淺色酒中的單寧與酸度；波爾多則是深色酒中卡本內的厚實單寧。" } },
  ],
  radarPresets: [["barolo", "burgundy"], ["north-rhone", "south-rhone"], ["barolo", "bordeaux"]],
  aromas: [
    { id: "rose", label: { en: "Rose", zh: "玫瑰" }, values: [3, 3, 2, 1, 1, 0] },
    { id: "violet", label: { en: "Violet", zh: "紫羅蘭" }, values: [2, 3, 1, 3, 1, 2] },
    { id: "red-fruit", label: { en: "Red fruit", zh: "紅色果實" }, values: [3, 3, 3, 1, 3, 1] },
    { id: "black-fruit", label: { en: "Black fruit", zh: "黑色果實" }, values: [1, 1, 1, 3, 2, 3] },
    { id: "mushroom", label: { en: "Mushroom / truffle", zh: "蘑菇／松露" }, values: [3, 2, 3, 1, 1, 2] },
    { id: "leather", label: { en: "Leather", zh: "皮革" }, values: [3, 2, 1, 2, 2, 2] },
    { id: "tar", label: { en: "Tar", zh: "焦油" }, values: [3, 2, 0, 1, 0, 0] },
    { id: "pepper", label: { en: "Black pepper", zh: "黑胡椒" }, values: [1, 1, 1, 3, 2, 1] },
    { id: "smoke", label: { en: "Smoke / cured meat", zh: "煙燻／肉香" }, values: [1, 1, 1, 3, 1, 1] },
    { id: "herbs", label: { en: "Mediterranean herbs", zh: "地中海香草" }, values: [1, 1, 0, 1, 3, 1] },
    { id: "liquorice", label: { en: "Liquorice", zh: "甘草" }, values: [2, 2, 0, 2, 3, 2] },
    { id: "cedar", label: { en: "Cedar / graphite", zh: "雪松／石墨" }, values: [1, 1, 0, 1, 0, 3] },
  ],
  signatureAromas: {
    barolo: "tar", barbaresco: "violet", burgundy: "red-fruit",
    "north-rhone": "pepper", "south-rhone": "herbs", bordeaux: "cedar",
  },
  venn: {
    sets: [
      { id: "piedmont", label: { en: "Piedmont", zh: "皮蒙特" }, members: ["barolo", "barbaresco"], accent: "#8C3B3B" },
      { id: "burgundy", label: { en: "Burgundy", zh: "勃根地" }, members: ["burgundy"], accent: "#B5677A" },
      { id: "north-rhone", label: { en: "Northern Rhône", zh: "北隆河" }, members: ["north-rhone"], accent: "#5A4F7C" },
    ],
    areas: {
      a: [{ en: "tar", zh: "焦油" }, { en: "dried rose", zh: "乾玫瑰" }, { en: "sour cherry", zh: "酸櫻桃" }],
      b: [{ en: "strawberry", zh: "草莓" }, { en: "raspberry", zh: "覆盆子" }, { en: "damp forest floor", zh: "濕潤森林" }],
      c: [{ en: "black pepper", zh: "黑胡椒" }, { en: "black olive", zh: "黑橄欖" }, { en: "smoke", zh: "煙燻" }, { en: "cured meat", zh: "肉香" }],
      ab: [{ en: "red fruit", zh: "紅色果實" }, { en: "florals", zh: "花香" }, { en: "truffle/mushroom", zh: "松露／菌菇" }],
      ac: [{ en: "leather", zh: "皮革" }, { en: "violet", zh: "紫羅蘭" }],
      bc: [{ en: "florals", zh: "花香" }, { en: "savoury", zh: "鹹鮮感" }],
      abc: [{ en: "earthiness", zh: "泥土感" }, { en: "aromatic complexity", zh: "複雜香氣" }],
    },
    note: { en: "A memory aid, not strict sets: an aroma outside a circle can still appear in that wine.",
            zh: "記憶輔助，非嚴格集合：不在圈內的香氣，仍可能出現在該酒中。" },
  },
  mnemonic: {
    en: "Tar → Piedmont · red berries + forest floor → Burgundy · black pepper + black olive → Northern Rhône · Mediterranean herbs → Southern Rhône · cedar + graphite → Bordeaux",
    zh: "焦油 → 皮蒙特；紅莓＋森林 → 勃根地；黑胡椒＋黑橄欖 → 北隆河；地中海香草 → 南隆河；雪松＋石墨 → 波爾多",
  },
  sections: {
    map: { kicker: { en: "01 · Personality compass", zh: "01 · 性格羅盤" },
      title: { en: "Six regions, one glass", zh: "六個產區，一只酒杯" },
      takeaway: { en: "Where each classic red sits between delicate and structured, warm and restrained.", zh: "每款經典紅酒在「柔美—強勁」與「溫暖—內斂」之間的位置。" } },
    radar: { kicker: { en: "02 · Sensory profile", zh: "02 · 感官輪廓" },
      title: { en: "Shape, then the gaps", zh: "先看輪廓，再看差異" },
      takeaway: { en: "The radar shows each style's shape; the strip ranks where two regions differ most.", zh: "雷達圖呈現風格輪廓；差異條依差距大小排序。" } },
    aroma: { kicker: { en: "03 · Aroma fingerprints", zh: "03 · 香氣指紋" },
      title: { en: "What you smell, where it points", zh: "聞到什麼，指向哪裡" },
      takeaway: { en: "Overlaps are shared tendencies; ringed dots are each region's signature cue.", zh: "交集是共同傾向；外圈圓點是各產區的代表性線索。" } },
    colour: { kicker: { en: "04 · Colour ≠ structure", zh: "04 · 顏色 ≠ 結構" },
      title: { en: "Don't judge tannin by colour", zh: "別用顏色判斷單寧" },
      takeaway: { en: "Pale Nebbiolo can grip harder than dark wines; Pinot Noir is pale and gentle.", zh: "淺色的內比歐露可能比深色酒更澀；黑皮諾則淺而柔。" } },
    regions: { kicker: { en: "05 · Region profiles", zh: "05 · 產區檔案" },
      title: { en: "Before you order", zh: "點酒之前" },
      takeaway: { en: "Grapes, villages, labels, drinking windows, blind cues, food and serving.", zh: "葡萄、村莊、酒標、適飲期、盲飲線索、餐搭與侍酒。" } },
  },
  colourNote: {
    en: "Swatches are approximate screen simulations, not calibrated photos. Age, extraction, lighting, glass and producer all change colour. Young Nebbiolo can be ruby; brick-orange rims come with age. Barolo and Barbaresco can't be told apart by colour or tannin alone.",
    zh: "色塊為近似的螢幕模擬，非校色照片。年份、萃取、光線、酒杯與酒莊都會影響顏色。年輕的內比歐露可呈寶石紅，磚橘色邊緣隨陳年出現。Barolo 與 Barbaresco 無法僅憑顏色或單寧區分。",
  },
  caveat: {
    en: "All scores are illustrative 1–5 heuristics for representative styles, not measurements or quality ratings. Styles overlap; producer, vintage, winemaking and age matter.",
    zh: "所有分數皆為代表性風格的 1–5 示意評分，非實測數據或品質評等。風格彼此重疊；酒莊、年份、釀造與陳年都有影響。",
  },
};
```

- [ ] **Step 4: Create a temporary stub `data/reds-profiles.js`** so the import resolves (Task 7 replaces it with full content)

```js
export const redsProfiles = {};
```

- [ ] **Step 5: Run tests to verify they pass**

Run: `node --test tests/unit/data-reds.test.mjs`
Expected: `# pass 10`, `# fail 0`

- [ ] **Step 6: Commit**

```bash
git add data/reds.js data/reds-profiles.js tests/unit/data-reds.test.mjs
git commit -m "feat: add Old World Reds core data with approved corrections"
```

---
### Task 7: Region profiles — test, aggregator, Barolo, Barbaresco, Burgundy

Profile content is written from established knowledge of classic regional styles. Producer lists are starting points, not rankings. Gary reviews this content after the build.

**Files:**
- Create: `data/profiles/barolo.js`, `data/profiles/barbaresco.js`, `data/profiles/burgundy.js`
- Modify: `data/reds-profiles.js` (replace the stub)
- Test: `tests/unit/data-profiles.test.mjs`

- [ ] **Step 1: Write the failing test** `tests/unit/data-profiles.test.mjs`

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { redsProfiles } from "../../data/reds-profiles.js";

const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "bordeaux"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const TIERS = ["$", "$$", "$$$", "$$$$", "$–$$", "$–$$$", "$$–$$$", "$$–$$$$", "$–$$$$"];

for (const id of IDS) {
  test(`${id}: all nine profile fields present and bilingual`, () => {
    const p = redsProfiles[id];
    assert.ok(p, `missing profile ${id}`);
    assert.ok(isBi(p.grapes), "grapes");
    assert.ok(p.villages.length >= 2 && p.villages.every((v) => v.name && isBi(v.note)), "villages");
    assert.ok(isBi(p.climate) && isBi(p.soil), "climate/soil");
    assert.ok(p.labelTerms.length >= 2 && p.labelTerms.every((l) => l.term && isBi(l.meaning)), "labelTerms");
    assert.ok(isBi(p.drinkingWindow), "drinkingWindow");
    assert.ok(p.blind.cues.length >= 2 && p.blind.cues.every(isBi), "blind cues");
    assert.ok(p.blind.confusedWith.length >= 1 && p.blind.confusedWith.every((c) => IDS.includes(c) || isBi(c)), "confusedWith");
    assert.ok(p.food.length >= 3 && p.food.every(isBi), "food");
    assert.ok(TIERS.includes(p.ordering.tier), "tier");
    assert.ok(p.ordering.value.length >= 2 && p.ordering.value.every(isBi), "value");
    assert.ok(p.ordering.producers.length >= 4 && p.ordering.producers.every((s) => typeof s === "string"), "producers");
    assert.ok(isBi(p.serving.temp) && isBi(p.serving.decant) && isBi(p.serving.glass), "serving");
    assert.ok(!p.notes || p.notes.every(isBi), "notes");
  });
}

test("required editorial notes are present (spec §6.5)", () => {
  const notes = (id) => (redsProfiles[id].notes ?? []).map((n) => n.en).join(" ");
  assert.match(notes("bordeaux"), /Left Bank/);
  assert.match(notes("bordeaux"), /Right Bank/);
  assert.match(notes("north-rhone"), /Côte-Rôtie/);
  assert.match(notes("north-rhone"), /Hermitage/);
  assert.match(notes("south-rhone"), /pale or dark/);
  assert.match(notes("barolo"), /young/);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test tests/unit/data-profiles.test.mjs`
Expected: FAIL (`missing profile barolo`)

- [ ] **Step 3: Replace `data/reds-profiles.js`** (North/South Rhône and Bordeaux files are added in Task 8; until then the test for those three fails, which is expected)

```js
// Nine-field region profiles, one file per region.
import barolo from "./profiles/barolo.js";
import barbaresco from "./profiles/barbaresco.js";
import burgundy from "./profiles/burgundy.js";
import northRhone from "./profiles/north-rhone.js";
import southRhone from "./profiles/south-rhone.js";
import bordeaux from "./profiles/bordeaux.js";

export const redsProfiles = {
  barolo, barbaresco, burgundy,
  "north-rhone": northRhone, "south-rhone": southRhone, bordeaux,
};
```

- [ ] **Step 4: Create `data/profiles/barolo.js`**

```js
export default {
  grapes: { en: "100% Nebbiolo (DOCG).", zh: "100% 內比歐露（DOCG）。" },
  villages: [
    { name: "La Morra · Barolo", note: { en: "Perfumed, softer, earlier to open.", zh: "香氣芬芳、較柔和、較早開放。" } },
    { name: "Castiglione Falletto", note: { en: "The balanced middle: perfume plus grip.", zh: "居中平衡：香氣與骨架兼具。" } },
    { name: "Serralunga d'Alba · Monforte d'Alba", note: { en: "Most powerful and tannic; built for decades.", zh: "最強勁、單寧最重，可陳放數十年。" } },
    { name: "Crus (MGA)", note: { en: "Named vineyards such as Cannubi, Brunate, Rocche dell'Annunziata, Bussia, Ginestra.", zh: "知名葡萄園如 Cannubi、Brunate、Rocche dell'Annunziata、Bussia、Ginestra。" } },
  ],
  climate: { en: "Continental hills in the Langhe; autumn fog (nebbia) and a long, late ripening season.", zh: "朗格丘陵的大陸型氣候；秋霧（nebbia）與漫長晚熟的生長季。" },
  soil: { en: "Calcareous marl: Tortonian in the west (perfume) vs Serravallian sandstone in the east (power).", zh: "石灰質泥灰岩：西側 Tortonian 土壤偏香氣，東側 Serravallian 砂岩偏力量。" },
  labelTerms: [
    { term: "Barolo DOCG", meaning: { en: "Minimum 38 months' ageing, 18 in wood.", zh: "至少陳年 38 個月，其中 18 個月在木桶。" } },
    { term: "Riserva", meaning: { en: "Minimum 62 months' ageing.", zh: "至少陳年 62 個月。" } },
    { term: "MGA", meaning: { en: "Menzione Geografica Aggiuntiva: an official named cru on the label.", zh: "附加地理標示：酒標上的官方命名葡萄園。" } },
    { term: "Langhe Nebbiolo", meaning: { en: "Same grape, younger and lighter; often declassified Barolo fruit.", zh: "同品種、更年輕輕盈，常來自降級的 Barolo 果實。" } },
  ],
  drinkingWindow: { en: "Approachable from about 8–10 years after vintage (modern styles sooner); peaks at 15–30+ years.", zh: "約在年份後 8–10 年開始適飲（現代風格更早）；15–30 年以上達高峰。" },
  blind: {
    cues: [
      { en: "Pale garnet colour but very high tannin and acidity: the key mismatch.", zh: "顏色淺石榴紅，單寧與酸度卻極高：關鍵的反差。" },
      { en: "Rose and tar on the nose, often with dried cherry and liquorice.", zh: "玫瑰與焦油香氣，常伴隨乾櫻桃與甘草。" },
      { en: "Orange-brick rim develops quickly with age.", zh: "隨陳年很快出現橘磚色酒緣。" },
    ],
    confusedWith: ["barbaresco", "burgundy"],
  },
  food: [
    { en: "Beef braised in Barolo", zh: "巴羅洛紅酒燉牛肉" },
    { en: "Tajarin or risotto with white truffle", zh: "白松露細麵或燉飯" },
    { en: "Game and mushroom dishes", zh: "野味與蘑菇料理" },
    { en: "Aged hard cheeses", zh: "陳年硬質乳酪" },
  ],
  ordering: {
    tier: "$$$",
    value: [
      { en: "Langhe Nebbiolo from a good Barolo producer", zh: "優質 Barolo 酒莊的 Langhe Nebbiolo" },
      { en: "Nebbiolo d'Alba or Roero", zh: "Nebbiolo d'Alba 或 Roero" },
      { en: "Older vintages often drink better than young, pricier ones", zh: "較老年份常比年輕而昂貴的酒更好喝" },
    ],
    producers: ["Giacomo Conterno", "Bartolo Mascarello", "Giuseppe Rinaldi", "Vietti", "G.D. Vajra", "Massolino"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "1–3 hours when young; gently for sediment when old.", zh: "年輕時醒酒 1–3 小時；老酒輕柔換瓶以去除沉澱。" },
    glass: { en: "Large, wide bowl (Burgundy-style).", zh: "大而寬的杯身（勃根地杯）。" },
  },
  notes: [
    { en: "Leather, truffle and forest notes come with age; young Barolo is mostly rose, cherry and tar.", zh: "皮革、松露與森林氣息需陳年才會出現；年輕的 Barolo 以玫瑰、櫻桃與焦油為主。" },
  ],
};
```

- [ ] **Step 5: Create `data/profiles/barbaresco.js`**

```js
export default {
  grapes: { en: "100% Nebbiolo (DOCG).", zh: "100% 內比歐露（DOCG）。" },
  villages: [
    { name: "Barbaresco", note: { en: "Balanced and elegant; home of crus like Asili, Rabajà and Montestefano.", zh: "平衡優雅；Asili、Rabajà、Montestefano 等名園所在地。" } },
    { name: "Neive", note: { en: "Fuller and more muscular (Santo Stefano, Gallina).", zh: "較飽滿有力（Santo Stefano、Gallina）。" } },
    { name: "Treiso", note: { en: "Highest and coolest: fresh, aromatic, finer tannin.", zh: "海拔最高最涼：清新芬芳、單寧更細緻。" } },
  ],
  climate: { en: "Slightly warmer and lower than Barolo, near the Tanaro river; Nebbiolo ripens a little earlier.", zh: "比 Barolo 稍暖、海拔較低，鄰近 Tanaro 河；內比歐露成熟稍早。" },
  soil: { en: "Blue-grey Tortonian calcareous marl with sand.", zh: "藍灰色 Tortonian 石灰質泥灰岩夾砂質。" },
  labelTerms: [
    { term: "Barbaresco DOCG", meaning: { en: "Minimum 26 months' ageing, 9 in wood.", zh: "至少陳年 26 個月，其中 9 個月在木桶。" } },
    { term: "Riserva", meaning: { en: "Minimum 50 months' ageing.", zh: "至少陳年 50 個月。" } },
    { term: "MGA", meaning: { en: "Official named cru, e.g. Asili, Pajè, Montefico.", zh: "官方命名葡萄園，如 Asili、Pajè、Montefico。" } },
  ],
  drinkingWindow: { en: "Approachable from about 5–7 years; peaks at 10–25 years.", zh: "約 5–7 年後開始適飲；10–25 年達高峰。" },
  blind: {
    cues: [
      { en: "Barolo's profile, slightly lighter and more perfumed, with finer-grained tannin.", zh: "與 Barolo 相似，但稍輕、更芬芳，單寧更細緻。" },
      { en: "Rose and violet lead; tar is quieter than in Barolo.", zh: "玫瑰與紫羅蘭主導；焦油感比 Barolo 低調。" },
    ],
    confusedWith: ["barolo", "burgundy"],
  },
  food: [
    { en: "Agnolotti del plin", zh: "皮蒙特捏餃（Agnolotti del plin）" },
    { en: "Roast veal or poultry", zh: "烤小牛肉或禽肉" },
    { en: "Porcini and truffle dishes", zh: "牛肝菌與松露料理" },
  ],
  ordering: {
    tier: "$$–$$$",
    value: [
      { en: "Produttori del Barbaresco's village wine", zh: "Produttori del Barbaresco 的村莊級酒" },
      { en: "Langhe Nebbiolo from Barbaresco producers", zh: "Barbaresco 酒莊的 Langhe Nebbiolo" },
    ],
    producers: ["Gaja", "Bruno Giacosa", "Produttori del Barbaresco", "Roagna", "Sottimano", "Albino Rocca"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "1–2 hours when young.", zh: "年輕時醒酒 1–2 小時。" },
    glass: { en: "Large, wide bowl (Burgundy-style).", zh: "大而寬的杯身（勃根地杯）。" },
  },
};
```

- [ ] **Step 6: Create `data/profiles/burgundy.js`**

```js
export default {
  grapes: { en: "Pinot Noir, almost always on its own.", zh: "黑皮諾，幾乎都是單一品種。" },
  villages: [
    { name: "Gevrey-Chambertin", note: { en: "Côte de Nuits: the most powerful and structured.", zh: "夜丘：最強勁、結構最紮實。" } },
    { name: "Chambolle-Musigny", note: { en: "Silky and perfumed; the most graceful.", zh: "絲滑芬芳；最優雅。" } },
    { name: "Vosne-Romanée", note: { en: "Opulent, spiced, velvety; home of the most famous Grands Crus.", zh: "豐潤、帶香料、天鵝絨質地；最知名特級園所在地。" } },
    { name: "Nuits-Saint-Georges", note: { en: "Firm, earthy, darker-fruited.", zh: "堅實、土壤感、果味偏深。" } },
    { name: "Volnay · Pommard", note: { en: "Côte de Beaune: Volnay is delicate and floral; Pommard is sturdier.", zh: "伯恩丘：Volnay 細緻花香；Pommard 更厚實。" } },
    { name: "Côte Chalonnaise", note: { en: "Mercurey, Givry: lighter and good value.", zh: "Mercurey、Givry：較輕盈、CP 值高。" } },
  ],
  climate: { en: "Cool continental with big vintage-to-vintage variation; frost and hail are frequent risks.", zh: "涼爽大陸型氣候，年份差異大；常有霜害與冰雹風險。" },
  soil: { en: "Limestone and marl on an east-facing slope; the mid-slope sites are the most prized.", zh: "面東坡地上的石灰岩與泥灰岩；中坡段最珍貴。" },
  labelTerms: [
    { term: "Bourgogne", meaning: { en: "Regional level; grapes from anywhere in Burgundy.", zh: "地區級；葡萄可來自勃根地任何地方。" } },
    { term: "Village (e.g. Volnay)", meaning: { en: "From one named village.", zh: "來自單一命名村莊。" } },
    { term: "Premier Cru", meaning: { en: "Village name + 1er Cru + vineyard (climat), e.g. Chambolle-Musigny 1er Cru Les Amoureuses.", zh: "村名＋一級園＋葡萄園名（climat），如 Chambolle-Musigny 1er Cru Les Amoureuses。" } },
    { term: "Grand Cru", meaning: { en: "Vineyard name alone, e.g. Chambertin, Musigny, Richebourg.", zh: "只標葡萄園名，如 Chambertin、Musigny、Richebourg。" } },
    { term: "Domaine vs négociant", meaning: { en: "Domaine = grows its own grapes; négociant = buys grapes or wine.", zh: "Domaine＝自有葡萄園；négociant＝收購葡萄或酒。" } },
  ],
  drinkingWindow: { en: "Village wines 3–10 years; Premiers Crus 6–15; Grands Crus 10–30.", zh: "村莊級 3–10 年；一級園 6–15 年；特級園 10–30 年。" },
  blind: {
    cues: [
      { en: "Pale ruby, see-through, with high acidity and low-to-moderate, silky tannin.", zh: "淺寶石紅、透光，高酸、單寧低至中等且絲滑。" },
      { en: "Red berries and cherry; mushroom and forest floor with age.", zh: "紅莓與櫻桃；陳年後出現蘑菇與森林地表氣息。" },
    ],
    confusedWith: ["barbaresco", { en: "New World Pinot Noir (riper, more oak)", zh: "新世界黑皮諾（更熟、橡木更明顯）" }],
  },
  food: [
    { en: "Roast chicken or duck", zh: "烤雞或鴨" },
    { en: "Coq au vin and beef bourguignon", zh: "紅酒燉雞與勃根地紅酒燉牛肉" },
    { en: "Mushroom dishes", zh: "蘑菇料理" },
    { en: "Salmon or tuna", zh: "鮭魚或鮪魚" },
  ],
  ordering: {
    tier: "$$–$$$$",
    value: [
      { en: "Bourgogne Rouge from a top domaine", zh: "頂級酒莊的 Bourgogne Rouge" },
      { en: "Côte Chalonnaise: Mercurey, Givry", zh: "夏隆內丘：Mercurey、Givry" },
      { en: "Marsannay and the Hautes-Côtes", zh: "Marsannay 與上丘（Hautes-Côtes）" },
    ],
    producers: ["Joseph Drouhin", "Louis Jadot", "Faiveley", "Hudelot-Noëllat", "Armand Rousseau", "Domaine de la Romanée-Conti"],
  },
  serving: {
    temp: { en: "14–16 °C, slightly cooler than other reds", zh: "14–16 °C，比其他紅酒稍涼" },
    decant: { en: "Usually not needed; 30 minutes for a young Grand Cru.", zh: "通常不需要；年輕特級園可醒 30 分鐘。" },
    glass: { en: "Wide Burgundy bowl to gather aromas.", zh: "寬大的勃根地杯以聚集香氣。" },
  },
};
```

- [ ] **Step 7: Run the test**

Run: `node --test tests/unit/data-profiles.test.mjs`
Expected: FAIL to load — `Cannot find module` for `data/profiles/north-rhone.js` (created in Task 8). Do not commit until Task 8 passes.

---
### Task 8: Region profiles — Northern Rhône, Southern Rhône, Bordeaux

**Files:**
- Create: `data/profiles/north-rhone.js`, `data/profiles/south-rhone.js`, `data/profiles/bordeaux.js`

- [ ] **Step 1: Create `data/profiles/north-rhone.js`**

```js
export default {
  grapes: { en: "Syrah. Côte-Rôtie may co-ferment up to 20% Viognier; Cornas is 100% Syrah.", zh: "希哈。Côte-Rôtie 可共同發酵最多 20% 維歐尼耶；Cornas 為 100% 希哈。" },
  villages: [
    { name: "Côte-Rôtie", note: { en: "Steep 'roasted slope': floral, perfumed, the most elegant.", zh: "陡峭的「烤坡」：花香芬芳、最優雅。" } },
    { name: "Hermitage", note: { en: "One granite hill: powerful, dense, very long-lived.", zh: "單一花崗岩山丘：強勁、濃郁、極耐陳。" } },
    { name: "Cornas", note: { en: "Rustic, dark and tannic.", zh: "粗獷、深色、單寧重。" } },
    { name: "Saint-Joseph · Crozes-Hermitage", note: { en: "Lighter, fruit-forward and good value.", zh: "較輕盈、果味突出、CP 值高。" } },
  ],
  climate: { en: "Continental with a Mediterranean edge; the cold Mistral wind keeps grapes healthy on steep terraces.", zh: "大陸型氣候帶地中海影響；寒冷的密斯特拉風讓陡坡梯田上的葡萄保持健康。" },
  soil: { en: "Granite (Hermitage, Cornas, Saint-Joseph) and schist (Côte-Rôtie); alluvial flats in Crozes.", zh: "花崗岩（Hermitage、Cornas、Saint-Joseph）與片岩（Côte-Rôtie）；Crozes 有沖積平地。" },
  labelTerms: [
    { term: "Hermitage vs Crozes-Hermitage", meaning: { en: "Different appellations: Crozes is the large, lighter area around the hill.", zh: "不同產區：Crozes 是山丘周圍較大、較輕盈的區域。" } },
    { term: "Côte Brune / Côte Blonde", meaning: { en: "The two sides of Côte-Rôtie: Brune firmer, Blonde softer.", zh: "Côte-Rôtie 的兩側：Brune 較堅實，Blonde 較柔和。" } },
    { term: "Vieilles Vignes", meaning: { en: "Old vines; not legally defined.", zh: "老藤；無法定定義。" } },
  ],
  drinkingWindow: { en: "Crozes and Saint-Joseph 3–8 years; Côte-Rôtie 8–20; Hermitage and Cornas 10–30.", zh: "Crozes 與 Saint-Joseph 3–8 年；Côte-Rôtie 8–20 年；Hermitage 與 Cornas 10–30 年。" },
  blind: {
    cues: [
      { en: "Deep purple-red with black pepper, black olive and smoked meat.", zh: "深紫紅，帶黑胡椒、黑橄欖與煙燻肉香。" },
      { en: "Firm tannin with fresh acidity, unlike the warmer, softer south.", zh: "單寧堅實且酸度清新，不同於較溫暖柔和的南部。" },
      { en: "Violet perfume points to Côte-Rôtie.", zh: "紫羅蘭香氣指向 Côte-Rôtie。" },
    ],
    confusedWith: ["south-rhone", "bordeaux"],
  },
  food: [
    { en: "Lamb, especially with herbs or pepper", zh: "羔羊肉，尤其搭配香草或胡椒" },
    { en: "Grilled steak", zh: "炭烤牛排" },
    { en: "Game and duck", zh: "野味與鴨肉" },
    { en: "Peppered or smoky dishes", zh: "胡椒或煙燻風味料理" },
  ],
  ordering: {
    tier: "$$–$$$$",
    value: [
      { en: "Crozes-Hermitage", zh: "Crozes-Hermitage" },
      { en: "Saint-Joseph", zh: "Saint-Joseph" },
      { en: "Collines Rhodaniennes IGP Syrah from top producers", zh: "頂級酒莊的 Collines Rhodaniennes IGP 希哈" },
    ],
    producers: ["Jean-Louis Chave", "E. Guigal", "Auguste Clape", "Jamet", "Paul Jaboulet Aîné", "Alain Graillot"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "1–2 hours when young.", zh: "年輕時醒酒 1–2 小時。" },
    glass: { en: "Large red-wine glass.", zh: "大型紅酒杯。" },
  },
  notes: [
    { en: "Côte-Rôtie can be floral and elegant; Hermitage is more powerful; Cornas is rustic and dense.", zh: "Côte-Rôtie 可以花香優雅；Hermitage 更強勁；Cornas 粗獷濃郁。" },
  ],
};
```

- [ ] **Step 2: Create `data/profiles/south-rhone.js`**

```js
export default {
  grapes: { en: "Grenache-led blends with Syrah and Mourvèdre (GSM), plus Cinsault and others. Châteauneuf-du-Pape allows many varieties.", zh: "以格那希為主，混合希哈與慕維得爾（GSM），另有仙梭等。Châteauneuf-du-Pape 允許多種品種。" },
  villages: [
    { name: "Châteauneuf-du-Pape", note: { en: "Rich, warm and powerful; the region's flagship.", zh: "豐厚、溫暖、強勁；產區旗艦。" } },
    { name: "Gigondas", note: { en: "Firmer and more rustic, from higher, cooler slopes.", zh: "更堅實粗獷，來自較高較涼的坡地。" } },
    { name: "Vacqueyras · Rasteau · Cairanne", note: { en: "Village crus with good value.", zh: "CP 值高的村莊級特級產區。" } },
    { name: "Côtes du Rhône (Villages)", note: { en: "Everyday wines; 'Villages' is a step up.", zh: "日常餐酒；標示「Villages」者更上一級。" } },
  ],
  climate: { en: "Mediterranean: hot, dry summers and the drying Mistral wind.", zh: "地中海型氣候：炎熱乾燥的夏季與乾燥的密斯特拉風。" },
  soil: { en: "Large rounded stones (galets roulés) in Châteauneuf, plus sand (finer wines) and clay-limestone.", zh: "Châteauneuf 有大型圓卵石（galets roulés），另有砂質（酒質更細緻）與黏土石灰岩。" },
  labelTerms: [
    { term: "Côtes du Rhône → Villages → named village", meaning: { en: "Each step is a stricter, usually better appellation.", zh: "每一級規範更嚴格，通常品質更好。" } },
    { term: "Crus", meaning: { en: "Top villages such as Châteauneuf-du-Pape, Gigondas, Vacqueyras, Rasteau, Lirac.", zh: "頂級村莊如 Châteauneuf-du-Pape、Gigondas、Vacqueyras、Rasteau、Lirac。" } },
    { term: "Embossed papal keys", meaning: { en: "Crest moulded into many Châteauneuf-du-Pape bottles.", zh: "許多 Châteauneuf-du-Pape 酒瓶上的教皇鑰匙浮雕徽記。" } },
  ],
  drinkingWindow: { en: "Côtes du Rhône 1–5 years; Gigondas 5–15; Châteauneuf-du-Pape 5–20.", zh: "Côtes du Rhône 1–5 年；Gigondas 5–15 年；Châteauneuf-du-Pape 5–20 年。" },
  blind: {
    cues: [
      { en: "Warmth from high alcohol, ripe red fruit and kirsch, lower acidity.", zh: "高酒精帶來的溫熱感、熟紅果與櫻桃白蘭地香、酸度較低。" },
      { en: "Dried herbs (garrigue: rosemary, thyme) and liquorice.", zh: "乾燥香草（garrigue：迷迭香、百里香）與甘草。" },
      { en: "Can be surprisingly pale for its power when Grenache dominates.", zh: "格那希比例高時，顏色可能出乎意料地淺。" },
    ],
    confusedWith: ["north-rhone", { en: "Spanish Garnacha or Priorat", zh: "西班牙格那希或普里奧拉" }],
  },
  food: [
    { en: "Lamb with Provençal herbs", zh: "普羅旺斯香草羊肉" },
    { en: "Daube (Provençal beef stew)", zh: "普羅旺斯燉牛肉（Daube）" },
    { en: "Cassoulet and grilled sausages", zh: "卡蘇萊砂鍋與烤香腸" },
  ],
  ordering: {
    tier: "$–$$$",
    value: [
      { en: "Côtes du Rhône Villages", zh: "Côtes du Rhône Villages" },
      { en: "Vacqueyras, Rasteau, Lirac", zh: "Vacqueyras、Rasteau、Lirac" },
    ],
    producers: ["Château de Beaucastel", "Château Rayas", "Domaine du Vieux Télégraphe", "Clos des Papes", "Domaine Santa Duc", "Château de Saint Cosme"],
  },
  serving: {
    temp: { en: "16–18 °C; not warmer, or the alcohol shows", zh: "16–18 °C；不宜更高，否則酒精感明顯" },
    decant: { en: "30–60 minutes.", zh: "30–60 分鐘。" },
    glass: { en: "Large red-wine glass.", zh: "大型紅酒杯。" },
  },
  notes: [
    { en: "Grenache-led wines can be pale or dark depending on the blend; colour is a weak clue here.", zh: "以格那希為主的酒依混釀比例可淺可深；在此顏色是薄弱的線索。" },
  ],
};
```

- [ ] **Step 3: Create `data/profiles/bordeaux.js`**

```js
export default {
  grapes: { en: "Blends of Cabernet Sauvignon, Merlot and Cabernet Franc, with small amounts of Petit Verdot and Malbec.", zh: "卡本內蘇維濃、梅洛與卡本內弗朗的混釀，少量小維多與馬爾貝克。" },
  villages: [
    { name: "Margaux", note: { en: "Left Bank: perfumed and elegant.", zh: "左岸：芬芳優雅。" } },
    { name: "Saint-Julien", note: { en: "Left Bank: the balanced classic.", zh: "左岸：平衡的經典。" } },
    { name: "Pauillac", note: { en: "Left Bank: powerful; blackcurrant, cedar, pencil shavings.", zh: "左岸：強勁；黑醋栗、雪松、鉛筆屑。" } },
    { name: "Saint-Estèphe", note: { en: "Left Bank: firm and earthy.", zh: "左岸：堅實、土壤感。" } },
    { name: "Pessac-Léognan", note: { en: "Graves: smoky, gravelly, earthy.", zh: "格拉夫：煙燻、礫石、土壤感。" } },
    { name: "Saint-Émilion · Pomerol", note: { en: "Right Bank: Merlot-led, plush; Pomerol is opulent with truffle notes.", zh: "右岸：以梅洛為主、柔潤；Pomerol 豐潤帶松露氣息。" } },
  ],
  climate: { en: "Maritime, moderated by the Atlantic and the Gironde estuary; vintages vary with rain and warmth.", zh: "海洋性氣候，受大西洋與吉倫特河口調節；年份隨雨量與溫度而異。" },
  soil: { en: "Left Bank gravel (warm, free-draining: Cabernet) vs Right Bank clay and limestone (cool: Merlot).", zh: "左岸礫石（溫暖排水佳：適合卡本內）對右岸黏土與石灰岩（涼爽：適合梅洛）。" },
  labelTerms: [
    { term: "1855 Classification", meaning: { en: "Médoc châteaux ranked First to Fifth Growth (Premier to Cinquième Cru).", zh: "梅多克酒莊分為一級至五級（Premier 至 Cinquième Cru）。" } },
    { term: "Saint-Émilion Grand Cru Classé", meaning: { en: "Right Bank classification, revised periodically.", zh: "右岸分級，定期修訂。" } },
    { term: "Cru Bourgeois", meaning: { en: "Médoc châteaux outside 1855; often good value.", zh: "1855 分級以外的梅多克酒莊；常具 CP 值。" } },
    { term: "Second wine", meaning: { en: "A château's second label, from younger vines or other lots.", zh: "酒莊的副牌酒，來自較年輕葡萄藤或其他批次。" } },
  ],
  drinkingWindow: { en: "Everyday Bordeaux 2–8 years; classified growths 10–30+.", zh: "日常波爾多 2–8 年；列級酒莊 10–30 年以上。" },
  blind: {
    cues: [
      { en: "Deep ruby with blackcurrant, cedar and graphite.", zh: "深寶石紅，帶黑醋栗、雪松與石墨。" },
      { en: "Firm, fine tannin, medium-plus acidity, moderate alcohol.", zh: "單寧堅實細緻、中高酸度、酒精適中。" },
      { en: "Vanilla and toast from new oak when young.", zh: "年輕時有新橡木桶帶來的香草與烘烤味。" },
    ],
    confusedWith: ["north-rhone", { en: "Napa Cabernet (riper, lower acidity)", zh: "納帕卡本內（更熟、酸度較低）" }],
  },
  food: [
    { en: "Roast leg or rack of lamb", zh: "烤羊腿或羊排" },
    { en: "Steak", zh: "牛排" },
    { en: "Duck confit", zh: "油封鴨" },
    { en: "Hard cheeses such as Comté", zh: "硬質乳酪如康堤" },
  ],
  ordering: {
    tier: "$–$$$$",
    value: [
      { en: "Cru Bourgeois from good vintages", zh: "好年份的 Cru Bourgeois" },
      { en: "Second wines of classified châteaux", zh: "列級酒莊的副牌酒" },
      { en: "Côtes de Bordeaux (Castillon, Francs) and Bordeaux Supérieur", zh: "波爾多丘（Castillon、Francs）與 Bordeaux Supérieur" },
    ],
    producers: ["Château Léoville Barton", "Château Lynch-Bages", "Château Pichon Baron", "Château Montrose", "Château Figeac", "Vieux Château Certan"],
  },
  serving: {
    temp: { en: "16–18 °C", zh: "16–18 °C" },
    decant: { en: "1–2 hours when young; gently for sediment when old.", zh: "年輕時醒酒 1–2 小時；老酒輕柔換瓶以去除沉澱。" },
    glass: { en: "Tall Bordeaux glass.", zh: "高身波爾多杯。" },
  },
  notes: [
    { en: "Left Bank is Cabernet-led: blackcurrant, cedar, graphite and firmer tannin.", zh: "左岸以卡本內為主：黑醋栗、雪松、石墨，單寧較堅實。" },
    { en: "Right Bank is Merlot-led: black plum, rounder texture, truffle with age.", zh: "右岸以梅洛為主：黑李子、口感較圓潤，陳年後帶松露。" },
  ],
};
```

- [ ] **Step 4: Run all data tests**

Run: `node --test tests/unit/data-profiles.test.mjs tests/unit/data-reds.test.mjs`
Expected: `# pass 17`, `# fail 0` (7 profile tests + 10 core data tests)

- [ ] **Step 5: Commit**

```bash
git add data/reds-profiles.js data/profiles/ tests/unit/data-profiles.test.mjs
git commit -m "feat: add nine-field bilingual profiles for the six red regions"
```

---
### Task 9: Design tokens, app shell, router and "Coming soon" view

**Files:**
- Create: `css/tokens.css`, `css/layout.css`, `index.html`, `js/app.js`, `js/views/soon.js`, `js/views/reds.js` (minimal placeholder; filled in Task 10)
- Test: `tests/e2e/shell.spec.mjs`

- [ ] **Step 1: Write the failing browser test** `tests/e2e/shell.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test("opens on the Reds guide in English", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/#\/reds/);
  await expect(page.locator(".wordmark")).toHaveText("The Wine Field Guide");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".tabbar [data-tab='reds']")).toHaveAttribute("aria-current", "page");
});

test("unbuilt tabs show Coming soon", async ({ page }) => {
  await page.goto("/#/reds");
  await page.locator(".tabbar [data-tab='whites']").click();
  await expect(page).toHaveURL(/#\/whites/);
  await expect(page.locator(".soon h2")).toHaveText("Coming soon");
});

test("language toggle switches the shell and persists", async ({ page }) => {
  await page.goto("/#/reds");
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".wordmark")).toHaveText("葡萄酒野外指南");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant-TW");
  await page.reload();
  await expect(page.locator(".tabbar [data-tab='reds'] .tab-label")).toHaveText("紅酒");
});

test("no horizontal overflow at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/#/reds");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx playwright test tests/e2e/shell.spec.mjs`
Expected: FAIL (no `index.html`; `.wordmark` not found)

- [ ] **Step 3: Create `css/tokens.css`**

```css
/* Ivory Broadsheet tokens. Dark mode follows the phone's setting. */
:root {
  --paper: #F6F1E7; --paper-2: #EFE8DB; --ink: #1F1B18; --ink-2: #4A433D; --ink-3: #8A8177;
  --rule: #CFC6B8; --rule-soft: #E2DACD; --accent: #7A1F2B; --accent-ink: #F6F1E7;
  --ghost: #CFC6B8; --swatch-bg: #FFFFFF;
  --c-barolo: #8C3B3B; --c-barbaresco: #B08850; --c-burgundy: #B5677A;
  --c-north-rhone: #5A4F7C; --c-south-rhone: #C27C3E; --c-bordeaux: #4E3242;

  --serif: "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, "PingFang TC", "Noto Serif TC", serif;
  --sans: -apple-system, BlinkMacSystemFont, "Helvetica Neue", "PingFang TC", "Noto Sans TC", sans-serif;

  --fs-kicker: 0.6875rem; --fs-small: 0.8125rem; --fs-body: 1rem; --fs-lead: 1.0625rem;
  --fs-h2: clamp(1.625rem, 6vw, 2.25rem); --fs-h1: clamp(2rem, 8vw, 2.75rem);
  --track: 0.16em;
  --s1: 4px; --s2: 8px; --s3: 12px; --s4: 16px; --s5: 24px; --s6: 32px; --s7: 48px; --s8: 72px;
  --measure: 900px; --tap: 44px; --tabbar-h: 60px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --paper: #17130F; --paper-2: #211B16; --ink: #EDE6DA; --ink-2: #C9BFB1; --ink-3: #978C7F;
    --rule: #3A322A; --rule-soft: #2A231D; --accent: #C9A46A; --accent-ink: #17130F;
    --ghost: #3A322A; --swatch-bg: #F4EFE7;
    --c-barolo: #D07A72; --c-barbaresco: #D9B27A; --c-burgundy: #E5A0B0;
    --c-north-rhone: #A99BDA; --c-south-rhone: #E8A266; --c-bordeaux: #B88AA3;
  }
}
```

- [ ] **Step 4: Create `css/layout.css`**

```css
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0; background: var(--paper); color: var(--ink);
  font: var(--fs-body)/1.5 var(--sans);
  padding-bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom));
}
button, select { font: inherit; color: inherit; }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.visually-hidden { position: absolute !important; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }

/* Masthead */
.masthead {
  max-width: var(--measure); margin: 0 auto; padding: var(--s4) var(--s4) var(--s2);
  display: flex; justify-content: space-between; align-items: center; gap: var(--s3);
}
.wordmark { font: 600 var(--fs-small)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--ink); text-decoration: none; }
.lang-toggle {
  min-height: var(--tap); min-width: var(--tap); padding: 0 var(--s3);
  background: none; border: 1px solid var(--rule); border-radius: 999px; cursor: pointer;
  font-size: var(--fs-small); color: var(--ink-3);
}
.lang-toggle [aria-current="true"] { color: var(--accent); font-weight: 700; }

/* Guide header + sticky section tabs */
.guide { max-width: var(--measure); margin: 0 auto; padding: 0 var(--s4); }
.guide-title { font: 600 var(--fs-h1)/1.02 var(--serif); margin: var(--s3) 0 var(--s4); border-top: 2px solid var(--ink); padding-top: var(--s3); }
.section-tabs {
  position: sticky; top: 0; z-index: 5; background: var(--paper);
  display: flex; gap: var(--s4); overflow-x: auto; scrollbar-width: none;
  border-bottom: 1px solid var(--rule); margin: 0 calc(-1 * var(--s4)); padding: 0 var(--s4);
}
.section-tabs::-webkit-scrollbar { display: none; }
.section-tabs a {
  flex: none; min-height: var(--tap); display: inline-flex; align-items: center;
  color: var(--ink-2); text-decoration: none; font-size: var(--fs-small); border-bottom: 2px solid transparent;
}
.section-tabs a[aria-current="true"] { color: var(--ink); font-weight: 700; border-bottom-color: var(--accent); }

/* Focus bar */
.focus-bar {
  position: sticky; top: var(--tap); z-index: 4; display: flex; align-items: center; gap: var(--s2);
  background: var(--paper-2); border-bottom: 1px solid var(--rule); margin: 0 calc(-1 * var(--s4)); padding: 0 var(--s4);
  font-size: var(--fs-small); min-height: var(--tap);
}
.focus-bar[hidden] { display: none; }
.focus-bar .names { flex: 1; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.focus-bar button { min-height: var(--tap); min-width: var(--tap); background: none; border: 0; cursor: pointer; font-size: 1.1rem; }

/* Sections */
.section { padding: var(--s7) 0 var(--s5); border-bottom: 1px solid var(--rule-soft); scroll-margin-top: calc(var(--tap) * 2); }
.kicker { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--accent); margin: 0 0 var(--s3); }
.section h2 { font: 600 var(--fs-h2)/1.05 var(--serif); margin: 0 0 var(--s2); }
.takeaway { font: var(--fs-lead)/1.45 var(--serif); color: var(--ink-2); margin: 0 0 var(--s5); max-width: 34em; }
.callout { font: italic var(--fs-body)/1.4 var(--serif); color: var(--accent); border-left: 2px solid var(--accent); padding-left: var(--s3); margin: var(--s4) 0; }
.note { font-size: var(--fs-small); color: var(--ink-3); margin: var(--s4) 0 0; max-width: 40em; }
.chart { width: 100%; }
.chart svg { display: block; width: 100%; height: auto; overflow: visible; }

/* Chips */
.chips { display: flex; flex-wrap: wrap; gap: var(--s2); margin: var(--s4) 0 0; padding: 0; list-style: none; }
.chip {
  min-height: var(--tap); padding: 0 var(--s3); display: inline-flex; align-items: center; gap: var(--s2);
  border: 1px solid var(--rule); border-radius: 999px; background: none; cursor: pointer; font-size: var(--fs-small);
}
.chip .dot { width: 10px; height: 10px; border-radius: 50%; background: var(--chip-c); flex: none; }
.chip[aria-pressed="true"] { border-color: var(--ink); background: var(--paper-2); font-weight: 700; }
.chips.is-focusing .chip[aria-pressed="false"] { color: var(--ink-3); }
.chips.is-focusing .chip[aria-pressed="false"] .dot { background: var(--ghost); }
.story-chips .chip[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }

/* Buttons and selects */
.btn-row { display: flex; flex-wrap: wrap; gap: var(--s2); align-items: center; margin: var(--s3) 0; }
.btn, .select {
  min-height: var(--tap); padding: 0 var(--s3); border: 1px solid var(--ink); background: none; border-radius: 0; cursor: pointer; font-size: var(--fs-small);
}

/* Detail card */
.detail {
  position: fixed; left: var(--s3); right: var(--s3); bottom: calc(var(--tabbar-h) + env(safe-area-inset-bottom) + var(--s3));
  z-index: 20; max-width: 420px; margin: 0 auto; background: var(--paper); border: 1px solid var(--ink);
  box-shadow: 0 6px 24px rgba(0, 0, 0, .18); padding: var(--s4); font-size: var(--fs-small);
}
.detail[hidden] { display: none; }
.detail h3 { font: 600 1.25rem/1.1 var(--serif); margin: 0 0 var(--s1); }
.detail .persona { font: italic var(--fs-body)/1.3 var(--serif); color: var(--ink-2); margin: 0 0 var(--s2); }
.detail .close { position: absolute; top: 0; right: 0; min-width: var(--tap); min-height: var(--tap); background: none; border: 0; cursor: pointer; font-size: 1.1rem; }
.detail .open-profile { display: inline-flex; align-items: center; min-height: var(--tap); color: var(--accent); font-weight: 700; text-decoration: none; }

/* Bottom tab bar */
.tabbar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 10; background: var(--paper);
  border-top: 1px solid var(--ink); padding-bottom: env(safe-area-inset-bottom);
  display: grid; grid-template-columns: repeat(4, 1fr);
}
.tabbar a {
  min-height: var(--tabbar-h); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px;
  color: var(--ink-3); text-decoration: none; font-size: var(--fs-kicker); letter-spacing: .04em;
}
.tabbar a .tab-mark { font-size: 0.9rem; line-height: 1; }
.tabbar a[aria-current="page"] { color: var(--accent); font-weight: 700; }
.tabbar a.is-soon { opacity: .6; }

/* Coming soon + footer */
.soon { max-width: var(--measure); margin: 0 auto; padding: var(--s8) var(--s4); text-align: center; }
.soon h2 { font: 600 var(--fs-h2)/1.1 var(--serif); margin: 0 0 var(--s3); }
.soon p { color: var(--ink-2); }
.caveat { max-width: var(--measure); margin: 0 auto; padding: var(--s6) var(--s4); font-size: var(--fs-small); color: var(--ink-3); }

@media (min-width: 700px) {
  .masthead, .guide { padding-left: var(--s6); padding-right: var(--s6); }
  .section-tabs, .focus-bar { margin: 0 calc(-1 * var(--s6)); padding: 0 var(--s6); }
}
```

- [ ] **Step 5: Create `index.html`**

```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>The Wine Field Guide</title>
  <meta name="description" content="A field guide to Old World red wines: style map, sensory radar, aromas, colour and region profiles.">
  <meta name="theme-color" content="#F6F1E7" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#17130F" media="(prefers-color-scheme: dark)">
  <link rel="manifest" href="manifest.webmanifest">
  <link rel="icon" href="icons/icon-192.png">
  <link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
  <link rel="stylesheet" href="css/tokens.css">
  <link rel="stylesheet" href="css/layout.css">
  <link rel="stylesheet" href="css/charts.css">
</head>
<body>
  <header class="masthead">
    <a class="wordmark" href="#/reds" data-i18n="site.title">The Wine Field Guide</a>
    <button id="lang-toggle" class="lang-toggle" type="button" aria-label="Switch language">
      <span data-lang="en">EN</span> | <span data-lang="zh">中文</span>
    </button>
  </header>
  <main id="view" tabindex="-1"></main>
  <nav class="tabbar" aria-label="Guides">
    <a href="#/reds" data-tab="reds"><span class="tab-mark" aria-hidden="true">●</span><span class="tab-label" data-i18n="tab.reds">Reds</span></a>
    <a href="#/whites" data-tab="whites" class="is-soon"><span class="tab-mark" aria-hidden="true">○</span><span class="tab-label" data-i18n="tab.whites">Whites</span></a>
    <a href="#/burgundy" data-tab="burgundy" class="is-soon"><span class="tab-mark" aria-hidden="true">○</span><span class="tab-label" data-i18n="tab.burgundy">Burgundy</span></a>
    <a href="#/log" data-tab="log" class="is-soon"><span class="tab-mark" aria-hidden="true">＋</span><span class="tab-label" data-i18n="tab.log">Log</span></a>
  </nav>
  <script type="module" src="js/app.js"></script>
</body>
</html>
```

- [ ] **Step 6: Create `js/views/soon.js`**

```js
import { html, clear } from "../svg.js";

export function renderSoon(root, { i18n }) {
  const draw = () => {
    clear(root).append(
      html("section", { class: "soon" }, [
        html("h2", { text: i18n.ui("soon.title") }),
        html("p", { text: i18n.ui("soon.body") }),
      ])
    );
  };
  draw();
  return { update: draw, destroy() {} };
}
```

- [ ] **Step 7: Create placeholder `js/views/reds.js`** (replaced in Task 10)

```js
import { html, clear } from "../svg.js";
import { reds } from "../../data/reds.js";

export function renderReds(root, { i18n }) {
  const draw = () => clear(root).append(html("div", { class: "guide" }, [html("h1", { class: "guide-title", text: i18n.t(reds.title) })]));
  draw();
  return { update: draw, destroy() {}, scrollTo() {} };
}
```

- [ ] **Step 8: Create `js/app.js`**

```js
import { createI18n } from "./i18n.js";
import { createFocus, parseFocusParam, formatFocusParam } from "./focus.js";
import { uiStrings } from "../data/ui-strings.js";
import { reds } from "../data/reds.js";
import { renderReds } from "./views/reds.js";
import { renderSoon } from "./views/soon.js";

const storage = (() => { try { localStorage.setItem("wfg.t", "1"); return localStorage; } catch { return null; } })();
const i18n = createI18n({ storage, strings: uiStrings });
const REGION_IDS = reds.regions.map((r) => r.id);
const focus = createFocus({ validIds: REGION_IDS });

const VIEWS = { reds: renderReds, whites: renderSoon, burgundy: renderSoon, log: renderSoon };
const viewRoot = document.getElementById("view");
let current = { tab: null, view: null };

function parseHash() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [tab, section] = path.split("/");
  return { tab: VIEWS[tab] ? tab : null, section, query };
}

// Restore focus: URL wins, then storage.
const fromUrl = parseFocusParam(location.hash, REGION_IDS);
const stored = storage?.getItem("wfg.focus");
focus.set(fromUrl ?? (stored ? stored.split(",") : []));

focus.onFocusChange((ids) => {
  storage?.setItem("wfg.focus", ids.join(","));
  const { tab, section } = parseHash();
  const path = `#/${tab ?? "reds"}${section ? "/" + section : ""}`;
  const q = formatFocusParam(ids);
  history.replaceState(null, "", q ? `${path}?${q}` : path);
});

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
  document.querySelectorAll(".tabbar [data-tab]").forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (current.tab !== tab) {
    current.view?.destroy();
    current = { tab, view: VIEWS[tab](viewRoot, { i18n, focus }) };
    window.scrollTo(0, 0);
  }
  if (section) current.view.scrollTo?.(section);
}

document.getElementById("lang-toggle").addEventListener("click", () => {
  i18n.setLang(i18n.getLang() === "en" ? "zh" : "en");
});
i18n.onLangChange(() => { applyShellLanguage(); current.view?.update(); });

window.addEventListener("hashchange", route);
applyShellLanguage();
route();
```

- [ ] **Step 9: Create empty `css/charts.css`** (filled by chart tasks) and placeholder icons so the page has no 404s

```bash
printf '/* Shared chart styles; see chart tasks. */\n' > css/charts.css
mkdir -p icons
```

Then generate icons with Python (no dependencies): a burgundy disc on ivory.

```bash
python3 - << 'EOF'
import struct, zlib, math
def png(size, path, pad=0.18):
    rows = []
    c, r = size / 2, size * (0.5 - pad)
    for y in range(size):
        row = b"\x00"
        for x in range(size):
            d = math.hypot(x + .5 - c, y + .5 - c)
            row += bytes((122, 31, 43) if d <= r else (246, 241, 231))
        rows.append(row)
    raw = zlib.compress(b"".join(rows), 9)
    chunk = lambda t, d: struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    open(path, "wb").write(b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 2, 0, 0, 0)) + chunk(b"IDAT", raw) + chunk(b"IEND", b""))
png(192, "icons/icon-192.png"); png(512, "icons/icon-512.png"); png(512, "icons/icon-maskable-512.png", pad=0.28); png(180, "icons/apple-touch-icon.png")
EOF
```

- [ ] **Step 10: Run tests to verify they pass**

Run: `npx playwright test tests/e2e/shell.spec.mjs && npm run test:unit`
Expected: `4 passed` (e2e); unit tests all pass

- [ ] **Step 11: Commit**

```bash
git add index.html css/ js/app.js js/views/ icons/ tests/e2e/shell.spec.mjs
git commit -m "feat: add Ivory Broadsheet tokens, app shell, router and Coming soon view"
```

---
### Task 10: Shared UI pieces and the Reds guide skeleton

Chart modules plug into this skeleton in Tasks 11–15. Every chart module follows one contract:

```js
// container: element to draw into · data: the reds object · ctx: { i18n, focus, onSelect }
// onSelect(regionId, extraLine?) opens the detail card. update() redraws for the current language and focus.
export function renderX(container, data, ctx) { /* … */ return { update() { /* … */ } }; }
```

**Files:**
- Create: `js/ui/chips.js`, `js/ui/focusbar.js`, `js/ui/detail.js`, `js/ui/profiles.js`
- Modify: `js/views/reds.js` (replace the placeholder entirely)
- Test: `tests/e2e/reds-shell.spec.mjs`

- [ ] **Step 1: Write the failing browser test** `tests/e2e/reds-shell.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/#/reds");
});

test("five sections with titles and section tabs", async ({ page }) => {
  await expect(page.locator(".guide-title")).toHaveText("Old World Reds");
  await expect(page.locator(".section")).toHaveCount(5);
  await expect(page.locator("#map h2")).toHaveText("Six regions, one glass");
  await expect(page.locator(".section-tabs a")).toHaveText(["Map", "Radar", "Aroma", "Colour", "Regions"]);
});

test("chips set shared focus, show the focus bar, and write the URL", async ({ page }) => {
  await expect(page.locator(".focus-bar")).toBeHidden();
  await page.locator("#map .chips [data-region='north-rhone']").click();
  await page.locator("#map .chips [data-region='barolo']").click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Northern Rhône · Barolo");
  await expect(page).toHaveURL(/focus=north-rhone,barolo/);
  // the same focus is reflected in every section's chips
  await expect(page.locator("#colour .chips [data-region='barolo']")).toHaveAttribute("aria-pressed", "true");
  await page.locator(".focus-bar button").click();
  await expect(page.locator(".focus-bar")).toBeHidden();
  await expect(page).not.toHaveURL(/focus=/);
});

test("a focus URL reproduces the selection", async ({ page }) => {
  await page.goto("/#/reds?focus=burgundy,bordeaux");
  await page.reload();
  await expect(page.locator(".focus-bar .names")).toHaveText("Burgundy · Bordeaux");
});

test("profiles expand with all nine fields", async ({ page }) => {
  const card = page.locator("#profile-barolo");
  await card.locator("summary").click();
  for (const h of ["Grapes & blend", "Key villages & sub-areas", "Climate", "Soil", "Label decoder", "Drinking window", "Spot it blind", "Food pairings", "Ordering", "Serving"]) {
    await expect(card.getByRole("heading", { name: h, exact: true })).toBeVisible();
  }
});

test("language switch updates guide text in place", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".guide-title")).toHaveText("舊世界紅酒");
  await expect(page.locator("#map h2")).toHaveText("六個產區，一只酒杯");
  await expect(page.locator("#map .chips [data-region='north-rhone'] .zh-name")).toHaveText("北隆河");
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx playwright test tests/e2e/reds-shell.spec.mjs`
Expected: FAIL (`.section` count is 0)

- [ ] **Step 3: Create `js/ui/chips.js`**

```js
import { html, clear } from "../svg.js";

// A row of region chips bound to the shared focus. Every section gets its own row.
export function renderChips(container, regions, { i18n, focus }) {
  const list = html("ul", { class: "chips", "aria-label": i18n.ui("legend.hint") });
  container.append(list);

  function draw() {
    const lang = i18n.getLang();
    list.setAttribute("aria-label", i18n.ui("legend.hint"));
    list.classList.toggle("is-focusing", focus.isActive());
    clear(list).append(...regions.map((r) =>
      html("li", {}, [
        html("button", {
          type: "button", class: "chip", "data-region": r.id, "aria-pressed": String(focus.has(r.id)),
          style: `--chip-c: var(--c-${r.id})`, onclick: () => focus.toggle(r.id),
        }, [
          html("span", { class: "dot", "aria-hidden": "true" }),
          html("span", { class: "name", text: r.name }),
          lang === "zh" && r.zhName ? html("span", { class: "zh-name", text: r.zhName }) : null,
        ]),
      ])
    ));
  }
  draw();
  return { update: draw };
}
```

- [ ] **Step 4: Create `js/ui/focusbar.js`**

```js
import { html, clear } from "../svg.js";

export function renderFocusBar(container, regions, { i18n, focus }) {
  const byId = Object.fromEntries(regions.map((r) => [r.id, r]));
  const bar = html("div", { class: "focus-bar", role: "status" });
  container.append(bar);

  function draw() {
    const ids = focus.get();
    bar.hidden = ids.length === 0;
    clear(bar).append(
      html("span", { text: i18n.ui("focus.label") }),
      html("span", { class: "names", text: ids.map((id) => byId[id].name).join(" · ") }),
      html("button", { type: "button", "aria-label": i18n.ui("focus.clear"), onclick: () => focus.clear(), text: "✕" })
    );
  }
  draw();
  return { update: draw };
}
```

- [ ] **Step 5: Create `js/ui/detail.js`**

```js
import { html, clear } from "../svg.js";

// Small card shown when a chart mark is tapped.
export function createDetail(container, regions, { i18n, onOpenProfile }) {
  const byId = Object.fromEntries(regions.map((r) => [r.id, r]));
  const card = html("aside", { class: "detail", hidden: true, "aria-live": "polite" });
  container.append(card);
  let state = null;

  function draw() {
    if (!state) { card.hidden = true; return; }
    const r = byId[state.id];
    card.hidden = false;
    clear(card).append(
      html("button", { type: "button", class: "close", "aria-label": i18n.ui("detail.close"), onclick: close, text: "✕" }),
      html("h3", { text: r.name }),
      html("p", { class: "persona", text: `${i18n.t(r.persona)} — ${i18n.t(r.impression)}` }),
      html("p", { text: `${i18n.t(r.grape)} · ${i18n.t(r.aromas)}` }),
      state.extra ? html("p", { class: "extra", text: i18n.t(state.extra) }) : null,
      html("a", { class: "open-profile", href: `#/reds/regions`, onclick: (e) => { e.preventDefault(); close(); onOpenProfile(r.id); }, text: i18n.ui("detail.openProfile") })
    );
  }
  function open(id, extra) { state = { id, extra }; draw(); }
  function close() { state = null; draw(); }
  return { open, close, update: draw };
}
```

- [ ] **Step 6: Create `js/ui/profiles.js`**

```js
import { html, clear } from "../svg.js";

// Expandable nine-field region profiles.
export function renderProfiles(container, regions, { i18n }) {
  const byId = Object.fromEntries(regions.map((r) => [r.id, r]));
  const openIds = new Set();
  const wrap = html("div", { class: "profiles" });
  container.append(wrap);

  const field = (key, ...body) => html("div", { class: "pf" }, [html("h3", { text: i18n.ui(key) }), ...body]);
  const list = (items) => html("ul", {}, items.map((x) => html("li", { text: i18n.t(x) })));
  const confused = (c) => (typeof c === "string" ? byId[c]?.name ?? c : i18n.t(c));

  function card(r) {
    const p = r.profile;
    const d = html("details", { class: "profile", id: `profile-${r.id}`, open: openIds.has(r.id),
      ontoggle: (e) => (e.target.open ? openIds.add(r.id) : openIds.delete(r.id)) }, [
      html("summary", {}, [
        html("span", { class: "dot", style: `background: var(--c-${r.id})`, "aria-hidden": "true" }),
        html("span", { class: "pname", text: r.name }),
        html("span", { class: "ppersona", text: i18n.t(r.persona) }),
      ]),
      html("div", { class: "pbody" }, [
        field("profile.grapes", html("p", { text: i18n.t(p.grapes) })),
        field("profile.villages", html("dl", {}, p.villages.flatMap((v) => [html("dt", { text: v.name }), html("dd", { text: i18n.t(v.note) })]))),
        field("profile.climate", html("p", { text: i18n.t(p.climate) })),
        field("profile.soil", html("p", { text: i18n.t(p.soil) })),
        field("profile.labelTerms", html("dl", {}, p.labelTerms.flatMap((l) => [html("dt", { text: l.term }), html("dd", { text: i18n.t(l.meaning) })]))),
        field("profile.drinkingWindow", html("p", { text: i18n.t(p.drinkingWindow) })),
        field("profile.blind", list(p.blind.cues),
          html("p", { class: "sub", text: `${i18n.ui("profile.confusedWith")}: ${p.blind.confusedWith.map(confused).join(", ")}` })),
        field("profile.food", list(p.food)),
        field("profile.ordering",
          html("p", { text: `${i18n.ui("profile.tier")}: ${p.ordering.tier}` }),
          html("p", { class: "sub", text: i18n.ui("profile.value") }), list(p.ordering.value),
          html("p", { class: "sub", text: i18n.ui("profile.producers") }), html("p", { text: p.ordering.producers.join(" · ") })),
        field("profile.serving", html("dl", {}, [
          html("dt", { text: i18n.ui("profile.temp") }), html("dd", { text: i18n.t(p.serving.temp) }),
          html("dt", { text: i18n.ui("profile.decant") }), html("dd", { text: i18n.t(p.serving.decant) }),
          html("dt", { text: i18n.ui("profile.glass") }), html("dd", { text: i18n.t(p.serving.glass) }),
        ])),
        p.notes ? html("div", { class: "pnotes" }, p.notes.map((n) => html("p", { class: "callout", text: i18n.t(n) }))) : null,
      ]),
    ]);
    return d;
  }

  function draw() { clear(wrap).append(...regions.map(card)); }
  function open(id) {
    openIds.add(id);
    draw();
    document.getElementById(`profile-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  draw();
  return { update: draw, open };
}
```

Each `h3` heading text equals the `ui-strings` value; the test's ten headings (Climate and Soil are separate) map to the nine profile fields.

- [ ] **Step 7: Add profile and chart-slot styles to the end of `css/layout.css`**

```css
/* Region profiles */
.profiles { border-top: 1px solid var(--ink); }
.profile { border-bottom: 1px solid var(--rule); scroll-margin-top: calc(var(--tap) * 2); }
.profile summary {
  list-style: none; cursor: pointer; min-height: 56px; display: grid; grid-template-columns: 14px 1fr; column-gap: var(--s3);
  align-items: center; padding: var(--s3) 0;
}
.profile summary::-webkit-details-marker { display: none; }
.profile .dot { width: 12px; height: 12px; border-radius: 50%; }
.profile .pname { font: 600 1.25rem/1.1 var(--serif); }
.profile .ppersona { grid-column: 2; font: italic var(--fs-small)/1.3 var(--serif); color: var(--ink-3); }
.pbody { display: grid; gap: var(--s4) var(--s5); padding: 0 0 var(--s5); }
@media (min-width: 700px) { .pbody { grid-template-columns: 1fr 1fr; } }
.pf h3 { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--accent); margin: 0 0 var(--s2); }
.pf p, .pf li, .pf dd { font-size: var(--fs-small); line-height: 1.45; margin: 0 0 var(--s1); }
.pf ul { margin: 0; padding-left: 1.1em; }
.pf dl { margin: 0; }
.pf dt { font-weight: 700; font-size: var(--fs-small); }
.pf dd { margin: 0 0 var(--s2); color: var(--ink-2); }
.pf .sub { color: var(--ink-3); margin-top: var(--s2); }
.pnotes { grid-column: 1 / -1; }
.chip .zh-name { color: var(--ink-3); font-size: 0.75rem; }
.chart-slot + .chart-slot { margin-top: var(--s6); }
```

- [ ] **Step 8: Replace `js/views/reds.js`**

```js
import { html, clear } from "../svg.js";
import { reds } from "../../data/reds.js";
import { renderChips } from "../ui/chips.js";
import { renderFocusBar } from "../ui/focusbar.js";
import { createDetail } from "../ui/detail.js";
import { renderProfiles } from "../ui/profiles.js";

// Chart modules per section. Tasks 11–15 add entries here.
const SECTION_CHARTS = {
  map: [],
  radar: [],
  aroma: [],
  colour: [],
};

const SECTION_IDS = ["map", "radar", "aroma", "colour", "regions"];

export function renderReds(root, { i18n, focus }) {
  clear(root);
  const parts = [];       // everything with an update()
  const textNodes = [];   // [node, getter] pairs refreshed on language change
  const bindText = (node, get) => { textNodes.push([node, get]); node.textContent = get(); return node; };

  const guide = html("div", { class: "guide" });
  root.append(guide);
  guide.append(bindText(html("h1", { class: "guide-title" }), () => i18n.t(reds.title)));

  const tabs = html("nav", { class: "section-tabs", "aria-label": "Sections" });
  SECTION_IDS.forEach((id) => tabs.append(bindText(
    html("a", { href: `#/reds/${id}`, "data-section": id, "aria-current": "false" }), () => i18n.ui(`section.${id}`))));
  guide.append(tabs);

  parts.push(renderFocusBar(guide, reds.regions, { i18n, focus }));

  let profiles;
  const detail = createDetail(document.body, reds.regions, { i18n, onOpenProfile: (id) => profiles.open(id) });
  parts.push(detail);
  const ctx = { i18n, focus, onSelect: (id, extra) => detail.open(id, extra) };

  for (const id of SECTION_IDS) {
    const meta = reds.sections[id];
    const sec = html("section", { class: "section", id, "aria-labelledby": `${id}-title` });
    sec.append(
      bindText(html("p", { class: "kicker" }), () => i18n.t(meta.kicker)),
      bindText(html("h2", { id: `${id}-title` }), () => i18n.t(meta.title)),
      bindText(html("p", { class: "takeaway" }), () => i18n.t(meta.takeaway))
    );
    if (id === "regions") {
      profiles = renderProfiles(sec, reds.regions, { i18n });
      parts.push(profiles);
    } else {
      for (const renderChart of SECTION_CHARTS[id]) {
        const slot = html("div", { class: "chart-slot" });
        sec.append(slot);
        parts.push(renderChart(slot, reds, ctx));
      }
      parts.push(renderChips(sec, reds.regions, { i18n, focus }));
    }
    guide.append(sec);
  }

  root.append(bindText(html("footer", { class: "caveat" }), () => i18n.t(reds.caveat)));

  const offFocus = focus.onFocusChange(() => parts.forEach((p) => p.update()));

  // Scroll-spy: mark the section tab of the section nearest the top.
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      tabs.querySelectorAll("a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.section === e.target.id)));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  guide.querySelectorAll(".section").forEach((s) => spy.observe(s));

  return {
    update() {
      textNodes.forEach(([node, get]) => { node.textContent = get(); });
      parts.forEach((p) => p.update());
    },
    scrollTo(section) {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    destroy() {
      offFocus();
      spy.disconnect();
      detail.close();
      document.querySelectorAll(".detail").forEach((n) => n.remove());
    },
  };
}
```

- [ ] **Step 9: Run tests to verify they pass**

Run: `npx playwright test tests/e2e/reds-shell.spec.mjs tests/e2e/shell.spec.mjs`
Expected: `9 passed`

- [ ] **Step 10: Commit**

```bash
git add js/ui/ js/views/reds.js css/layout.css tests/e2e/reds-shell.spec.mjs
git commit -m "feat: add Reds guide skeleton with shared focus chips, focus bar, detail card and profiles"
```

---
### Task 11: Personality compass

**Files:**
- Create: `js/charts/compass.js`, `js/charts/marks.js`
- Modify: `css/charts.css`, `js/views/reds.js` (register the chart)
- Test: `tests/e2e/compass.spec.mjs`

- [ ] **Step 1: Write the failing browser test** `tests/e2e/compass.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/#/reds");
});

test("plots all six regions with quadrant names", async ({ page }) => {
  const c = page.locator("#map .compass");
  await expect(c.locator(".mark")).toHaveCount(6);
  await expect(c.locator(".quad")).toHaveText(["The Romantics", "The Classicists", "The Easy Charmers", "The Sun-Seekers"]);
});

test("structured regions sit right of delicate ones; cool sits above warm", async ({ page }) => {
  const pos = async (id) => page.locator(`#map .mark[data-region='${id}'] .pt`).evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const burgundy = await pos("burgundy"), barolo = await pos("barolo"), south = await pos("south-rhone"), north = await pos("north-rhone");
  expect(barolo.x).toBeGreaterThan(burgundy.x);
  expect(north.y).toBeLessThan(south.y);
});

test("a story sets focus, fades others and shows its callout", async ({ page }) => {
  await page.locator("#map .story-chips button", { hasText: "Classical vs wild" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Barolo · Northern Rhône");
  await expect(page.locator("#map .compass-callout")).toContainText("Barolo is classical");
  await expect(page.locator("#map .mark[data-region='burgundy']")).toHaveClass(/is-faded/);
  await expect(page.locator("#map .mark[data-region='barolo']")).not.toHaveClass(/is-faded/);
  await expect(page.locator("#map .story-link")).toHaveCount(1);
});

test("tapping or pressing Enter on a point opens the detail card", async ({ page }) => {
  await page.locator("#map .mark[data-region='burgundy']").click();
  await expect(page.locator(".detail h3")).toHaveText("Burgundy");
  await page.locator(".detail .close").click();
  await page.locator("#map .mark[data-region='bordeaux']").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".detail h3")).toHaveText("Bordeaux");
});

test("has a text alternative table", async ({ page }) => {
  await expect(page.locator("#map .compass table tbody tr")).toHaveCount(6);
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx playwright test tests/e2e/compass.spec.mjs`
Expected: FAIL (`.compass` not found)

- [ ] **Step 3: Create `js/charts/marks.js`** (shared by every chart: an accessible, tappable SVG mark)

```js
import { svg } from "../svg.js";

// A focusable SVG group that behaves like a button. hitR is in SVG units and
// should be large enough to give a ≥44 px touch target at phone widths.
export function mark({ regionId, label, onActivate, x, y, hitR = 24, children = [], className = "" }) {
  const g = svg("g", { class: `mark ${className}`.trim(), "data-region": regionId, role: "button", tabindex: "0", "aria-label": label }, [
    svg("circle", { class: "hit", cx: x, cy: y, r: hitR }),
    ...children,
  ]);
  g.addEventListener("click", onActivate);
  g.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onActivate(); }
  });
  return g;
}

// Visually hidden data table used as each chart's text alternative.
export function dataTable(doc, caption, headers, rows) {
  const t = doc.createElement("table");
  t.className = "visually-hidden";
  t.innerHTML = `<caption></caption><thead><tr></tr></thead><tbody></tbody>`;
  t.caption.textContent = caption;
  headers.forEach((h) => { const th = doc.createElement("th"); th.textContent = h; t.tHead.rows[0].append(th); });
  rows.forEach((r) => {
    const tr = t.tBodies[0].insertRow();
    r.forEach((v) => { tr.insertCell().textContent = v; });
  });
  return t;
}
```

- [ ] **Step 4: Create `js/charts/compass.js`**

```js
import { svg, html, clear } from "../svg.js";
import { linear } from "../geom.js";
import { mark, dataTable } from "./marks.js";

const W = 360, H = 300;
const X = linear([1, 5], [40, 330]);   // delicate → structured
const Y = linear([1, 5], [250, 30]);   // warm (bottom) → cool (top)

// Label placement per region, chosen to avoid collisions at these coordinates.
const LABEL = {
  barolo: { dx: -10, dy: -10, anchor: "end" },
  barbaresco: { dx: 0, dy: 22, anchor: "middle" },
  burgundy: { dx: 0, dy: -14, anchor: "middle" },
  "north-rhone": { dx: -10, dy: -10, anchor: "end" },
  "south-rhone": { dx: 0, dy: -14, anchor: "middle" },
  bordeaux: { dx: 0, dy: 24, anchor: "middle" },
};

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

export function renderCompass(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart compass" });
  container.append(root);

  function draw() {
    const shown = (id) => focus.isShown(id);
    const story = data.stories.find((s) => sameSet(s.focus, focus.get())) ?? null;
    const P = Object.fromEntries(data.regions.map((r) => [r.id, { x: X(r.map[0]), y: Y(r.map[1]) }]));

    const plot = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": i18n.t(data.sections.map.kicker) }, [
      svg("line", { class: "grid", x1: X(3), y1: 20, x2: X(3), y2: 260 }),
      svg("line", { class: "grid", x1: 30, y1: Y(3), x2: 340, y2: Y(3) }),
      svg("text", { class: "quad", x: 42, y: 36, text: i18n.t(data.quadrants.tl) }),
      svg("text", { class: "quad", x: 328, y: 36, "text-anchor": "end", text: i18n.t(data.quadrants.tr) }),
      svg("text", { class: "quad", x: 42, y: 246, text: i18n.t(data.quadrants.bl) }),
      svg("text", { class: "quad", x: 328, y: 246, "text-anchor": "end", text: i18n.t(data.quadrants.br) }),
      svg("text", { class: "axis-lbl", x: 40, y: 284, text: i18n.ui("compass.delicate") }),
      svg("text", { class: "axis-lbl", x: 330, y: 284, "text-anchor": "end", text: i18n.ui("compass.structured") }),
      svg("text", { class: "axis-lbl", x: X(3) + 6, y: 16, text: `↑ ${i18n.ui("compass.cool")}` }),
      svg("text", { class: "axis-lbl", x: X(3) + 6, y: 272, text: `↓ ${i18n.ui("compass.warm")}` }),
      // style-range blobs (conceptual, not confidence intervals)
      ...data.regions.filter((r) => shown(r.id)).map((r) =>
        svg("ellipse", { class: "range", cx: P[r.id].x, cy: P[r.id].y, rx: 34, ry: 20, style: `fill: var(--c-${r.id})` })),
      // story leader line between the two focused regions
      story ? (() => {
        const [a, b] = story.focus.map((id) => P[id]);
        const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 36;
        return svg("path", { class: "story-link", d: `M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}` });
      })() : null,
      ...data.regions.map((r) => {
        const { x, y } = P[r.id];
        const l = LABEL[r.id];
        return mark({
          regionId: r.id, x, y, className: shown(r.id) ? "" : "is-faded",
          label: `${r.name}: ${i18n.t(r.persona)}`,
          onActivate: () => onSelect(r.id, { en: `Map position ${r.map[0]} structured · ${r.map[1]} cool (1–5)`, zh: `座標 結構 ${r.map[0]} · 冷冽 ${r.map[1]}（1–5）` }),
          children: [
            svg("circle", { class: "pt", cx: x, cy: y, r: 6, style: `fill: var(--c-${r.id})` }),
            svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor, text: r.name }),
          ],
        });
      }),
    ]);

    const stories = html("div", { class: "chips story-chips", role: "group", "aria-label": i18n.ui("radar.presets") },
      data.stories.map((s) => html("button", {
        type: "button", class: "chip", "aria-pressed": String(story?.id === s.id),
        onclick: () => (story?.id === s.id ? focus.clear() : focus.set(s.focus)), text: i18n.t(s.label),
      })));

    clear(root).append(
      plot,
      stories,
      story ? html("p", { class: "callout compass-callout", text: i18n.t(story.callout) }) : null,
      html("p", { class: "note", text: i18n.ui("compass.rangeNote") }),
      dataTable(document, i18n.t(data.sections.map.kicker),
        ["Region", i18n.ui("compass.structured"), i18n.ui("compass.cool")],
        data.regions.map((r) => [r.name, r.map[0], r.map[1]]))
    );
  }

  draw();
  return { update: draw };
}
```

- [ ] **Step 5: Write shared chart styles in `css/charts.css`** (replace the placeholder)

```css
/* Shared SVG chart styling. Region colours come from --c-<id> tokens. */
.chart text { font-family: var(--sans); }
.chart .grid { stroke: var(--rule); stroke-width: 1; }
.chart .grid-soft { stroke: var(--rule-soft); stroke-width: 1; fill: none; }
.chart .axis-lbl { font-size: 9px; letter-spacing: .12em; text-transform: uppercase; fill: var(--ink-3); }
.chart .quad { font: italic 12px var(--serif); fill: var(--ink-3); }
.chart .lbl { font: 12px var(--serif); fill: var(--ink); }
.chart .lbl-sm { font-size: 10px; fill: var(--ink-2); }
.chart .range { opacity: .14; }
.chart .story-link { fill: none; stroke: var(--accent); stroke-width: 1; stroke-dasharray: 3 3; }
.chart .mark { cursor: pointer; outline: none; }
.chart .mark .hit { fill: transparent; stroke: none; }
.chart .mark:focus-visible .hit { stroke: var(--accent); stroke-width: 2; }
.chart .mark.is-faded .pt { fill: var(--ghost) !important; }
.chart .mark.is-faded .lbl { fill: var(--ink-3); }
.chart .is-faded-shape { opacity: .12; }
```

- [ ] **Step 6: Register the chart in `js/views/reds.js`**

Add the import below the other imports:

```js
import { renderCompass } from "../charts/compass.js";
```

and change the `map` entry of `SECTION_CHARTS` to:

```js
  map: [renderCompass],
```

- [ ] **Step 7: Run tests to verify they pass**

Run: `npx playwright test tests/e2e/compass.spec.mjs tests/e2e/reds-shell.spec.mjs`
Expected: `10 passed`

- [ ] **Step 8: Commit**

```bash
git add js/charts/compass.js js/charts/marks.js css/charts.css js/views/reds.js tests/e2e/compass.spec.mjs
git commit -m "feat: add personality compass with stories, style ranges and accessible marks"
```

---
### Task 12: Sensory profile — radar, difference strip, summary

**Files:**
- Create: `js/charts/radar.js`, `js/charts/diffstrip.js`
- Modify: `js/summary.js` (add `pickPair`), `tests/unit/summary.test.mjs`, `css/charts.css`, `js/views/reds.js`
- Test: `tests/e2e/radar.spec.mjs`

- [ ] **Step 1: Add the failing unit test for `pickPair`** — append to `tests/unit/summary.test.mjs`

```js
import { pickPair } from "../../js/summary.js";

test("pickPair: first two focused regions win, in tap order", () => {
  assert.deepEqual(pickPair(["north-rhone", "barolo", "bordeaux"], ["barolo", "burgundy"]), ["north-rhone", "barolo"]);
});

test("pickPair: one focused region pairs with the local pick that differs", () => {
  assert.deepEqual(pickPair(["bordeaux"], ["barolo", "burgundy"]), ["bordeaux", "barolo"]);
  assert.deepEqual(pickPair(["barolo"], ["barolo", "burgundy"]), ["barolo", "burgundy"]);
});

test("pickPair: no focus uses the local picks", () => {
  assert.deepEqual(pickPair([], ["barolo", "burgundy"]), ["barolo", "burgundy"]);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `node --test tests/unit/summary.test.mjs`
Expected: FAIL (`pickPair` is not exported)

- [ ] **Step 3: Add `pickPair` to the end of `js/summary.js`**

```js
// Which two regions the radar compares: focus (tap order) first, local dropdown picks otherwise.
export function pickPair(focusIds, local) {
  if (focusIds.length >= 2) return focusIds.slice(0, 2);
  if (focusIds.length === 1) {
    const other = local.find((id) => id !== focusIds[0]);
    return [focusIds[0], other];
  }
  return [...local];
}
```

- [ ] **Step 4: Run to verify it passes**

Run: `node --test tests/unit/summary.test.mjs`
Expected: `# pass 7`, `# fail 0`

- [ ] **Step 5: Write the failing browser test** `tests/e2e/radar.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/#/reds");
});

test("defaults to Barolo vs Burgundy with two polygons and a summary", async ({ page }) => {
  const r = page.locator("#radar");
  await expect(r.locator(".radar polygon.shape")).toHaveCount(2);
  await expect(r.locator(".radar-title")).toHaveText("Barolo vs Burgundy");
  await expect(r.locator(".radar-summary")).toHaveText(
    "Barolo vs Burgundy — biggest gaps: Tannin 5 vs 2, Body 4 vs 2. Alike on Earth / savoury.");
  await expect(r.locator(".diffstrip .row").first()).toHaveAttribute("data-axis", "tannin");
});

test("focus in tap order drives the radar", async ({ page }) => {
  await page.locator("#radar .chips [data-region='north-rhone']").click();
  await page.locator("#radar .chips [data-region='barolo']").click();
  await expect(page.locator("#radar .radar-title")).toHaveText("Northern Rhône vs Barolo");
  await expect(page.locator("#radar .diffstrip .row").first()).toHaveAttribute("data-axis", "floral");
});

test("dropdowns change the pair when nothing is focused", async ({ page }) => {
  await page.locator("#radar select[name='b']").selectOption("bordeaux");
  await expect(page.locator("#radar .radar-title")).toHaveText("Barolo vs Bordeaux");
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("presets set the shared focus", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Northern Rhône vs Southern Rhône" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Northern Rhône · Southern Rhône");
  await expect(page.locator("#radar .radar-title")).toHaveText("Northern Rhône vs Southern Rhône");
});

test("table view matches the data", async ({ page }) => {
  await page.locator("#radar .table-toggle").click();
  const rows = page.locator("#radar .diff-table tbody tr");
  await expect(rows).toHaveCount(8);
  await expect(rows.first()).toHaveText(/Tannin\s*5\s*2/);
});

test("summary switches language", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#radar .radar-summary")).toHaveText(
    "Barolo 對 Burgundy — 最大差異：單寧 5 對 2、酒體 4 對 2。相近：泥土／鹹鮮。");
});
```

- [ ] **Step 6: Run to verify it fails**

Run: `npx playwright test tests/e2e/radar.spec.mjs`
Expected: FAIL (`.radar` not found)

- [ ] **Step 7: Create `js/charts/diffstrip.js`**

```js
import { svg, html } from "../svg.js";
import { linear } from "../geom.js";

// Dumbbell strip: one row per axis, sorted by gap. Returns a DOM node.
export function diffStrip({ rows, a, b, axisLabel, i18n, showTable, onToggleTable }) {
  const W = 340, rowH = 30, top = 18;
  const X = linear([1, 5], [150, 320]);
  const strip = svg("svg", { class: "diffstrip", viewBox: `0 0 ${W} ${top + rows.length * rowH}`, "aria-hidden": "true" }, [
    svg("text", { class: "axis-lbl", x: X(1), y: 10, "text-anchor": "middle", text: "1" }),
    svg("text", { class: "axis-lbl", x: X(5), y: 10, "text-anchor": "middle", text: "5" }),
    ...rows.map((r, i) => {
      const y = top + i * rowH + rowH / 2;
      const [lo, hi] = [Math.min(r.a, r.b), Math.max(r.a, r.b)];
      return svg("g", { class: "row", "data-axis": r.axis }, [
        svg("text", { class: "lbl lbl-sm", x: 0, y: y + 4, text: axisLabel(r.axis) }),
        svg("line", { class: "grid", x1: X(1), y1: y, x2: X(5), y2: y }),
        svg("line", { class: "gap", x1: X(lo), y1: y, x2: X(hi), y2: y }),
        svg("circle", { class: "dot-a", cx: X(r.a), cy: y, r: 5, style: `fill: var(--c-${a.id})` }),
        svg("circle", { class: "dot-b", cx: X(r.b), cy: y, r: 5, style: `stroke: var(--c-${b.id})` }),
        r.abs ? svg("text", { class: "gap-lbl", x: X(hi) + 9, y: y + 4, text: `${r.diff > 0 ? "+" : "−"}${r.abs}` }) : null,
      ]);
    }),
  ]);

  const toggle = html("button", { type: "button", class: "btn table-toggle", "aria-expanded": String(showTable),
    onclick: onToggleTable, text: i18n.ui(showTable ? "table.hide" : "table.view") });

  const table = showTable ? html("table", { class: "diff-table" }, [
    html("thead", {}, [html("tr", {}, [html("th", { text: "" }), html("th", { text: a.name }), html("th", { text: b.name })])]),
    html("tbody", {}, rows.map((r) => html("tr", {}, [html("th", { text: axisLabel(r.axis) }), html("td", { text: r.a }), html("td", { text: r.b })]))),
  ]) : null;

  return html("div", { class: "diffstrip-wrap" }, [strip, toggle, table]);
}
```

- [ ] **Step 8: Create `js/charts/radar.js`**

```js
import { svg, html, clear } from "../svg.js";
import { radarPoint, polygonPoints } from "../geom.js";
import { compareRadar, summarize, pickPair } from "../summary.js";
import { mark, dataTable } from "./marks.js";
import { diffStrip } from "./diffstrip.js";

const S = 300, C = 150, R = 100;

export function renderRadar(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart radar" });
  container.append(root);
  const byId = Object.fromEntries(data.regions.map((r) => [r.id, r]));
  const axes = data.radarAxes;
  const axisLabel = (id) => i18n.t(axes.find((a) => a.id === id).label);
  let local = ["barolo", "burgundy"];
  let showTable = false;

  function select(name, value) {
    return html("label", {}, [
      html("span", { class: "visually-hidden", text: i18n.ui(name === "a" ? "radar.pickA" : "radar.pickB") }),
      html("select", { class: "select", name, onchange: (e) => choose(name, e.target.value) },
        data.regions.map((r) => html("option", { value: r.id, selected: r.id === value, text: r.name }))),
    ]);
  }

  function choose(name, value) {
    const pair = pickPair(focus.get(), local);
    pair[name === "a" ? 0 : 1] = value;
    if (focus.get().length >= 2) focus.set([...pair, ...focus.get().slice(2)]);
    else { local = pair; draw(); }
  }

  function draw() {
    const [aId, bId] = pickPair(focus.get(), local);
    const a = byId[aId], b = byId[bId];
    const n = axes.length;
    const rows = compareRadar(a.radar, b.radar, axes.map((x) => x.id));
    const labels = Object.fromEntries(axes.map((x) => [x.id, x.label]));

    const vertexMarks = (r, cls) => r.radar.map((v, i) => {
      const p = radarPoint({ i, n, value: v, max: 5, r: R, cx: C, cy: C });
      return mark({ regionId: r.id, x: p.x, y: p.y, hitR: 10, label: `${r.name} · ${axisLabel(axes[i].id)} ${v}`,
        onActivate: () => onSelect(r.id, { en: `${axes[i].label.en}: ${v} / 5`, zh: `${axes[i].label.zh}：${v} / 5` }),
        children: [svg("circle", { class: `vtx ${cls}`, cx: p.x, cy: p.y, r: 3,
          style: cls === "vtx-b" ? `stroke: var(--c-${r.id})` : `fill: var(--c-${r.id})` })] });
    });

    const chart = svg("svg", { viewBox: `0 0 ${S} ${S}`, role: "group", "aria-label": `${a.name} ${i18n.ui("radar.vs")} ${b.name}` }, [
      ...[1, 2, 3, 4, 5].map((k) => svg("polygon", { class: "grid-soft", points: polygonPoints({ values: Array(n).fill(k), max: 5, r: R, cx: C, cy: C }) })),
      ...axes.map((ax, i) => {
        const end = radarPoint({ i, n, value: 5, max: 5, r: R, cx: C, cy: C });
        const lab = radarPoint({ i, n, value: 6.1, max: 5, r: R, cx: C, cy: C });
        const anchor = Math.abs(lab.x - C) < 4 ? "middle" : lab.x > C ? "start" : "end";
        return svg("g", {}, [
          svg("line", { class: "grid-soft", x1: C, y1: C, x2: end.x, y2: end.y }),
          svg("text", { class: "axis-lbl", x: lab.x, y: lab.y + 3, "text-anchor": anchor, text: axisLabel(ax.id) }),
        ]);
      }),
      svg("polygon", { class: "shape shape-a", points: polygonPoints({ values: a.radar, max: 5, r: R, cx: C, cy: C }), style: `--c: var(--c-${a.id})` }),
      svg("polygon", { class: "shape shape-b", points: polygonPoints({ values: b.radar, max: 5, r: R, cx: C, cy: C }), style: `--c: var(--c-${b.id})` }),
      ...vertexMarks(a, "vtx-a"), ...vertexMarks(b, "vtx-b"),
    ]);

    clear(root).append(
      html("p", { class: "radar-title" }, [
        html("span", { class: "who-a", style: `color: var(--c-${a.id})`, text: a.name }),
        ` ${i18n.ui("radar.vs")} `,
        html("span", { class: "who-b", style: `color: var(--c-${b.id})`, text: b.name }),
      ]),
      html("div", { class: "btn-row" }, [select("a", a.id), html("span", { text: i18n.ui("radar.vs") }), select("b", b.id)]),
      html("div", { class: "btn-row presets", role: "group", "aria-label": i18n.ui("radar.presets") },
        data.radarPresets.map(([p, q]) => html("button", { type: "button", class: "btn", onclick: () => focus.set([p, q]),
          text: `${byId[p].name} ${i18n.ui("radar.vs")} ${byId[q].name}` }))),
      html("div", { class: "radar-grid" }, [
        chart,
        diffStrip({ rows, a, b, axisLabel, i18n, showTable, onToggleTable: () => { showTable = !showTable; draw(); } }),
      ]),
      html("p", { class: "callout radar-summary", text: summarize(rows, { a: a.name, b: b.name, labels, lang: i18n.getLang() }) }),
      dataTable(document, `${a.name} ${i18n.ui("radar.vs")} ${b.name}`, ["", a.name, b.name],
        axes.map((ax, i) => [axisLabel(ax.id), a.radar[i], b.radar[i]]))
    );
  }

  draw();
  return { update: draw };
}
```

- [ ] **Step 9: Append radar styles to `css/charts.css`**

```css
/* Radar + difference strip */
.radar-title { font: 600 1.25rem/1.2 var(--serif); margin: 0 0 var(--s2); }
.radar-grid { display: grid; gap: var(--s4); align-items: start; }
@media (min-width: 700px) { .radar-grid { grid-template-columns: 1fr 1fr; } }
.radar .shape { fill: var(--c); fill-opacity: .2; stroke: var(--c); stroke-width: 1.6; }
.radar .shape-b { stroke-dasharray: 5 3; }
.radar .vtx-b { fill: var(--paper); stroke-width: 1.5; }
.diffstrip { width: 100%; height: auto; display: block; }
.diffstrip .gap { stroke: var(--ink); stroke-width: 1.6; }
.diffstrip .dot-b { fill: var(--paper); stroke-width: 2; }
.diffstrip .gap-lbl { font-size: 10px; fill: var(--accent); font-weight: 700; }
.diff-table { border-collapse: collapse; font-size: var(--fs-small); margin-top: var(--s3); width: 100%; }
.diff-table th, .diff-table td { border-bottom: 1px solid var(--rule); padding: var(--s1) var(--s2); text-align: left; }
.diff-table td { font-variant-numeric: tabular-nums; }
```

- [ ] **Step 10: Register the chart in `js/views/reds.js`**

```js
import { renderRadar } from "../charts/radar.js";
```

```js
  radar: [renderRadar],
```

- [ ] **Step 11: Run tests**

Run: `npm run test:unit && npx playwright test tests/e2e/radar.spec.mjs`
Expected: unit all pass; `6 passed`

- [ ] **Step 12: Commit**

```bash
git add js/summary.js tests/unit/summary.test.mjs js/charts/radar.js js/charts/diffstrip.js css/charts.css js/views/reds.js tests/e2e/radar.spec.mjs
git commit -m "feat: add sensory radar with difference strip, presets, table view and summary"
```

---
### Task 13: Aroma fingerprints — ring-stain Venn and dot matrix

**Files:**
- Create: `js/charts/ringvenn.js`, `js/charts/dotmatrix.js`
- Modify: `css/charts.css`, `js/views/reds.js`
- Test: `tests/e2e/aroma.spec.mjs`

- [ ] **Step 1: Write the failing browser test** `tests/e2e/aroma.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/#/reds");
});

test("ring Venn shows three sets and the shared centre", async ({ page }) => {
  const v = page.locator("#aroma .ringvenn");
  await expect(v.locator("circle.ring")).toHaveCount(3);
  await expect(v.locator(".area[data-area='abc']")).toContainText("earthiness");
  await expect(v.locator(".area[data-area='a']")).toContainText("tar");
});

test("dot matrix has 12 × 6 cells and one signature per region", async ({ page }) => {
  const m = page.locator("#aroma .dotmatrix");
  await expect(m.locator("tbody tr")).toHaveCount(12);
  await expect(m.locator("button.cell")).toHaveCount(72);
  await expect(m.locator("button.cell.is-signature")).toHaveCount(6);
  await expect(m.locator("button.cell[data-region='barolo'][data-aroma='tar']")).toHaveAttribute("data-level", "3");
  await expect(m.locator("button.cell[data-region='burgundy'][data-aroma='tar']")).toHaveAttribute("data-level", "0");
});

test("focus fades unfocused columns and Venn rings", async ({ page }) => {
  await page.locator("#aroma .chips [data-region='burgundy']").click();
  await expect(page.locator("#aroma .dotmatrix button.cell.is-faded")).toHaveCount(60);
  await expect(page.locator("#aroma .ringvenn circle.ring.is-faded-shape")).toHaveCount(2);
});

test("tapping a cell opens the detail card with the rating", async ({ page }) => {
  await page.locator("#aroma button.cell[data-region='barolo'][data-aroma='tar']").click();
  await expect(page.locator(".detail h3")).toHaveText("Barolo");
  await expect(page.locator(".detail .extra")).toHaveText("Tar: Signature");
});

test("matrix cells are at least 44 px and the page does not scroll sideways at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/#/reds/aroma");
  const box = await page.locator("#aroma button.cell").first().boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx playwright test tests/e2e/aroma.spec.mjs`
Expected: FAIL (`.ringvenn` not found)

- [ ] **Step 3: Create `js/charts/ringvenn.js`**

```js
import { svg, html, clear } from "../svg.js";

// Three overlapping wine-glass ring stains. Positions are fixed for three sets.
const RINGS = [{ cx: 128, cy: 108 }, { cx: 212, cy: 108 }, { cx: 170, cy: 176 }];
const R = 74;
const AREAS = {
  a: { x: 84, y: 86 }, b: { x: 256, y: 86 }, c: { x: 170, y: 224 },
  ab: { x: 170, y: 72 }, ac: { x: 124, y: 158 }, bc: { x: 216, y: 158 }, abc: { x: 170, y: 126 },
};
const SET_LABELS = [{ x: 62, y: 24, anchor: "start" }, { x: 278, y: 24, anchor: "end" }, { x: 170, y: 270, anchor: "middle" }];

export function renderRingVenn(container, data, { i18n, focus }) {
  const root = html("div", { class: "chart ringvenn" });
  container.append(root);

  function draw() {
    const v = data.venn;
    const setShown = v.sets.map((s) => s.members.some((id) => focus.isShown(id)));
    const ringOf = { a: [0], b: [1], c: [2], ab: [0, 1], ac: [0, 2], bc: [1, 2], abc: [0, 1, 2] };

    const plot = svg("svg", { viewBox: "0 0 340 280", role: "group", "aria-label": i18n.t(data.sections.aroma.kicker) }, [
      ...v.sets.map((s, i) => svg("circle", {
        class: `ring${setShown[i] ? "" : " is-faded-shape"}`, cx: RINGS[i].cx, cy: RINGS[i].cy, r: R, style: `stroke: ${s.accent}` })),
      ...v.sets.map((s, i) => svg("text", {
        class: "set-lbl", x: SET_LABELS[i].x, y: SET_LABELS[i].y, "text-anchor": SET_LABELS[i].anchor, text: i18n.t(s.label) })),
      ...Object.entries(v.areas).map(([key, items]) => {
        const faded = !ringOf[key].some((i) => setShown[i]);
        const { x, y } = AREAS[key];
        const lines = items.map((it) => i18n.t(it));
        return svg("text", { class: `area${key === "abc" ? " area-core" : ""}${faded ? " is-faded-text" : ""}`, "data-area": key,
          x, y: y - ((lines.length - 1) * 11) / 2, "text-anchor": "middle" },
          lines.map((line, i) => svg("tspan", { x, dy: i ? 11 : 0, text: line })));
      }),
    ]);

    clear(root).append(plot, html("p", { class: "note", text: i18n.t(v.note) }));
  }

  draw();
  return { update: draw };
}
```

- [ ] **Step 4: Create `js/charts/dotmatrix.js`**

```js
import { html, clear } from "../svg.js";

// Bertin-style dot matrix as a real table of buttons: it is its own text alternative.
const ABBR = { barolo: "BL", barbaresco: "BB", burgundy: "BU", "north-rhone": "NR", "south-rhone": "SR", bordeaux: "BX" };
const LEVEL_KEYS = ["matrix.level0", "matrix.level1", "matrix.level2", "matrix.level3"];

export function renderDotMatrix(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart dotmatrix-wrap" });
  container.append(root);

  function draw() {
    const regions = data.regions;
    const table = html("table", { class: "dotmatrix" }, [
      html("caption", { class: "visually-hidden", text: i18n.t(data.sections.aroma.title) }),
      html("thead", {}, [html("tr", {}, [
        html("th", { scope: "col", class: "rowhead", text: "" }),
        ...regions.map((r) => html("th", { scope: "col", class: focus.isShown(r.id) ? "" : "is-faded",
          title: r.name }, [html("abbr", { title: r.name, text: ABBR[r.id] })])),
      ])]),
      html("tbody", {}, data.aromas.map((a) => html("tr", {}, [
        html("th", { scope: "row", class: "rowhead", text: i18n.t(a.label) }),
        ...regions.map((r, j) => {
          const level = a.values[j];
          const sig = data.signatureAromas[r.id] === a.id;
          const levelText = i18n.ui(LEVEL_KEYS[level]);
          return html("td", {}, [html("button", {
            type: "button",
            class: `cell${sig ? " is-signature" : ""}${focus.isShown(r.id) ? "" : " is-faded"}`,
            "data-region": r.id, "data-aroma": a.id, "data-level": level,
            style: `--c: var(--c-${r.id})`,
            "aria-label": `${r.name} · ${i18n.t(a.label)}: ${levelText}`,
            onclick: () => onSelect(r.id, { en: `${a.label.en}: ${i18n.uiIn("en", LEVEL_KEYS[level])}`, zh: `${a.label.zh}：${i18n.uiIn("zh", LEVEL_KEYS[level])}` }),
          }, [html("span", { class: "d", "aria-hidden": "true" })])]);
        }),
      ]))),
    ]);

    clear(root).append(
      html("div", { class: "matrix-scroll" }, [table]),
      html("p", { class: "note matrix-key" }, [
        i18n.ui("matrix.key"), html("br"),
        regions.map((r) => `${ABBR[r.id]} ${r.name}`).join(" · "),
      ]),
      html("p", { class: "callout", text: i18n.t(data.mnemonic) })
    );
  }

  draw();
  return { update: draw };
}
```

- [ ] **Step 5: Add `uiIn` to `js/i18n.js`** (lookup in a specific language; needed for the bilingual detail line)

In the object returned by `createI18n`, add after `ui(key)`:

```js
    uiIn(lang, key) {
      const entry = strings[key];
      return entry ? (entry[lang] ?? entry.en) : key;
    },
```

and add this test to `tests/unit/i18n.test.mjs`:

```js
test("uiIn() looks up a string in a given language", () => {
  assert.equal(i18n.uiIn("zh", "hello"), "你好");
  assert.equal(i18n.uiIn("en", "hello"), "Hello");
});
```

- [ ] **Step 6: Append aroma styles to `css/charts.css`**

```css
/* Ring-stain Venn */
.ringvenn .ring { fill: none; stroke-width: 8; stroke-opacity: .32; }
.ringvenn .set-lbl { font-size: 10px; letter-spacing: .12em; text-transform: uppercase; fill: var(--ink-3); }
.ringvenn .area { font: 10px var(--serif); fill: var(--ink); }
.ringvenn .area-core { font-style: italic; fill: var(--accent); }
.ringvenn .is-faded-text { fill: var(--ink-3); opacity: .45; }

/* Dot matrix */
.matrix-scroll { overflow-x: auto; margin: 0 calc(-1 * var(--s4)); padding: 0 var(--s4); }
.dotmatrix { border-collapse: collapse; }
.dotmatrix th { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: .08em; color: var(--ink-3); padding: var(--s2) 0; }
.dotmatrix thead th.is-faded { opacity: .35; }
.dotmatrix abbr { text-decoration: none; }
.dotmatrix .rowhead {
  position: sticky; left: 0; z-index: 1; background: var(--paper); text-align: left;
  font: var(--fs-small)/1.2 var(--serif); color: var(--ink); letter-spacing: 0; padding-right: var(--s3); min-width: 7.5em;
}
.dotmatrix td { padding: 0; }
.dotmatrix .cell {
  width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer;
}
.dotmatrix .cell .d { display: block; border-radius: 50%; background: var(--accent); }
.dotmatrix .cell[data-level="0"] .d { width: 3px; height: 3px; background: var(--ink-3); }
.dotmatrix .cell[data-level="1"] .d { width: 8px; height: 8px; }
.dotmatrix .cell[data-level="2"] .d { width: 14px; height: 14px; }
.dotmatrix .cell[data-level="3"] .d { width: 20px; height: 20px; }
.dotmatrix .cell.is-signature .d { box-shadow: 0 0 0 2px var(--paper), 0 0 0 3.5px var(--ink); }
.dotmatrix .cell.is-faded .d { background: var(--ghost); box-shadow: none; }
.dotmatrix .cell:focus-visible { outline-offset: -2px; }
```

- [ ] **Step 7: Register both charts in `js/views/reds.js`**

```js
import { renderRingVenn } from "../charts/ringvenn.js";
import { renderDotMatrix } from "../charts/dotmatrix.js";
```

```js
  aroma: [renderRingVenn, renderDotMatrix],
```

- [ ] **Step 8: Run tests**

Run: `npm run test:unit && npx playwright test tests/e2e/aroma.spec.mjs`
Expected: unit all pass; `5 passed`

- [ ] **Step 9: Commit**

```bash
git add js/charts/ringvenn.js js/charts/dotmatrix.js js/i18n.js tests/unit/i18n.test.mjs css/charts.css js/views/reds.js tests/e2e/aroma.spec.mjs
git commit -m "feat: add ring-stain aroma Venn and Bertin dot matrix"
```

---
### Task 14: Colour ≠ structure — swatch row and swatch scatter

**Files:**
- Create: `js/charts/swatches.js`
- Modify: `css/charts.css`, `js/views/reds.js`
- Test: `tests/e2e/colour.spec.mjs`

- [ ] **Step 1: Write the failing browser test** `tests/e2e/colour.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.goto("/#/reds");
});

test("swatch row is ordered pale to dark with colour labels", async ({ page }) => {
  const names = page.locator("#colour .swatch-row .swatch .sw-name");
  await expect(names).toHaveText(["Burgundy", "Barbaresco", "Barolo", "Southern Rhône", "Bordeaux", "Northern Rhône"]);
  await expect(page.locator("#colour .swatch-row .swatch").first().locator(".sw-label")).toContainText("Pale ruby");
});

test("scatter uses depth on x and the shared tannin score on y", async ({ page }) => {
  const pos = async (id) => page.locator(`#colour .swatch-scatter .mark[data-region='${id}'] .disc`)
    .evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const barolo = await pos("barolo"), burgundy = await pos("burgundy"), north = await pos("north-rhone");
  expect(north.x).toBeGreaterThan(barolo.x);   // darker
  expect(barolo.y).toBeLessThan(burgundy.y);   // more tannin = higher on screen
  await expect(page.locator("#colour .swatch-scatter .mark")).toHaveCount(6);
});

test("focus fades swatches; tapping opens detail", async ({ page }) => {
  await page.locator("#colour .chips [data-region='barolo']").click();
  await expect(page.locator("#colour .swatch-scatter .mark.is-faded")).toHaveCount(5);
  await page.locator("#colour .swatch-scatter .mark[data-region='barolo']").click();
  await expect(page.locator(".detail .extra")).toHaveText("Colour depth 2 / 5 · tannin 5 / 5");
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `npx playwright test tests/e2e/colour.spec.mjs`
Expected: FAIL (`.swatch-row` not found)

- [ ] **Step 3: Create `js/charts/swatches.js`**

```js
import { svg, html, clear } from "../svg.js";
import { linear } from "../geom.js";
import { mark, dataTable } from "./marks.js";

const ROW_ORDER = ["burgundy", "barbaresco", "barolo", "south-rhone", "bordeaux", "north-rhone"];
const X = linear([1, 5], [50, 320]);    // colour depth
const Y = linear([1, 5], [220, 40]);    // tannin
// Label offsets chosen to avoid overlaps at these coordinates.
const LABEL = {
  burgundy: { dx: 0, dy: 30 }, barbaresco: { dx: 0, dy: 30 }, barolo: { dx: 22, dy: -2, anchor: "start" },
  "south-rhone": { dx: 0, dy: 30 }, bordeaux: { dx: 0, dy: 30 }, "north-rhone": { dx: 0, dy: -22 },
};

function gradient(id, c) {
  return svg("radialGradient", { id }, [
    svg("stop", { offset: "0", "stop-color": c.core }),
    svg("stop", { offset: ".82", "stop-color": c.rim }),
    svg("stop", { offset: "1", "stop-color": "#f3e6e2" }),
  ]);
}

export function renderSwatches(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart swatches" });
  container.append(root);
  const byId = Object.fromEntries(data.regions.map((r) => [r.id, r]));

  function draw() {
    const shown = (id) => focus.isShown(id);
    const extra = (r) => ({
      en: `Colour depth ${r.colour.depth} / 5 · tannin ${r.radar[0]} / 5`,
      zh: `顏色深度 ${r.colour.depth} / 5 · 單寧 ${r.radar[0]} / 5`,
    });

    const row = html("div", { class: "swatch-row" }, ROW_ORDER.map((id) => {
      const r = byId[id];
      return html("button", { type: "button", class: `swatch${shown(id) ? "" : " is-faded"}`, "data-region": id,
        onclick: () => onSelect(id, extra(r)) }, [
        svg("svg", { viewBox: "0 0 80 80", "aria-hidden": "true" }, [
          svg("defs", {}, [gradient(`row-${id}`, r.colour)]),
          svg("circle", { cx: 40, cy: 40, r: 36, fill: `url(#row-${id})` }),
        ]),
        html("span", { class: "sw-name", text: r.name }),
        html("span", { class: "sw-label", text: `${i18n.t(r.colour.label)} · ${i18n.t(r.colour.transparency)}` }),
      ]);
    }));

    const scatter = svg("svg", { class: "swatch-scatter", viewBox: "0 0 360 270", role: "group", "aria-label": i18n.t(data.sections.colour.title) }, [
      svg("defs", {}, data.regions.map((r) => gradient(`sc-${r.id}`, r.colour))),
      svg("line", { class: "grid", x1: 30, y1: 240, x2: 340, y2: 240 }),
      svg("line", { class: "grid", x1: 30, y1: 20, x2: 30, y2: 240 }),
      svg("text", { class: "axis-lbl", x: 30, y: 258, text: i18n.ui("colour.pale") }),
      svg("text", { class: "axis-lbl", x: 340, y: 258, "text-anchor": "end", text: i18n.ui("colour.dark") }),
      svg("text", { class: "axis-lbl", x: 36, y: 30, text: i18n.ui("colour.tanninHigh") }),
      svg("text", { class: "axis-lbl", x: 36, y: 234, text: i18n.ui("colour.tanninLow") }),
      ...data.regions.map((r) => {
        const x = X(r.colour.depth), y = Y(r.radar[0]);
        const l = LABEL[r.id];
        return mark({ regionId: r.id, x, y, hitR: 22, className: shown(r.id) ? "" : "is-faded",
          label: `${r.name}: ${i18n.t(extra(r))}`, onActivate: () => onSelect(r.id, extra(r)),
          children: [
            svg("circle", { class: "disc", cx: x, cy: y, r: 15, fill: `url(#sc-${r.id})` }),
            svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor ?? "middle", text: r.name }),
          ] });
      }),
    ]);

    clear(root).append(
      row,
      html("div", { class: "chart-slot" }, [scatter]),
      html("p", { class: "callout", text: i18n.t(data.sections.colour.takeaway) }),
      html("p", { class: "note", text: i18n.t(data.colourNote) }),
      dataTable(document, i18n.t(data.sections.colour.title), ["", i18n.ui("colour.depth"), i18n.ui("colour.tanninHigh")],
        data.regions.map((r) => [r.name, r.colour.depth, r.radar[0]]))
    );
  }

  draw();
  return { update: draw };
}
```

- [ ] **Step 4: Append colour styles to `css/charts.css`**

```css
/* Colour swatches */
.swatch-row { display: grid; grid-template-columns: repeat(2, 1fr); gap: var(--s4) var(--s3); background: var(--swatch-bg); padding: var(--s4); }
@media (min-width: 400px) { .swatch-row { grid-template-columns: repeat(3, 1fr); } }
.swatch { display: grid; justify-items: center; gap: var(--s1); background: none; border: 0; padding: 0; cursor: pointer; text-align: center; color: #1F1B18; min-height: var(--tap); }
.swatch svg { width: 72px; height: 72px; }
.swatch .sw-name { font: 600 var(--fs-small)/1.2 var(--serif); }
.swatch .sw-label { font-size: 0.6875rem; line-height: 1.3; color: #6b625a; }
.swatch.is-faded { opacity: .3; }
.swatch-scatter .mark.is-faded .disc { opacity: .18; }
```

- [ ] **Step 5: Register in `js/views/reds.js`**

```js
import { renderSwatches } from "../charts/swatches.js";
```

```js
  colour: [renderSwatches],
```

- [ ] **Step 6: Run tests**

Run: `npx playwright test tests/e2e/colour.spec.mjs`
Expected: `3 passed`

- [ ] **Step 7: Commit**

```bash
git add js/charts/swatches.js css/charts.css js/views/reds.js tests/e2e/colour.spec.mjs
git commit -m "feat: add colour swatch row and colour-depth vs tannin swatch scatter"
```

---
### Task 15: Offline support and home-screen app

**Files:**
- Create: `sw.js`, `manifest.webmanifest`
- Modify: `js/app.js` (register the service worker)
- Test: `tests/unit/sw-assets.test.mjs`, `tests/e2e/offline.spec.mjs`

- [ ] **Step 1: Write the failing unit test** `tests/unit/sw-assets.test.mjs` (guards against forgetting to cache a new file)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../", import.meta.url).pathname;
const walk = (dir) => readdirSync(join(root, dir)).flatMap((f) => {
  const rel = `${dir}/${f}`;
  return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
});

test("service worker precaches every site file", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const listed = new Set([...sw.matchAll(/"\.\/([^"]+)"/g)].map((m) => m[1]));
  const site = ["index.html", "manifest.webmanifest", ...["css", "js", "data", "icons"].flatMap(walk)];
  const missing = site.filter((f) => !listed.has(f));
  assert.deepEqual(missing, []);
});
```

- [ ] **Step 2: Run to verify it fails**

Run: `node --test tests/unit/sw-assets.test.mjs`
Expected: FAIL (`ENOENT` for `sw.js`)

- [ ] **Step 3: Create `sw.js`**

```js
// Offline cache. Bump VERSION whenever site files change so phones pick up the update.
const VERSION = "wfg-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./css/tokens.css",
  "./css/layout.css",
  "./css/charts.css",
  "./js/app.js",
  "./js/i18n.js",
  "./js/focus.js",
  "./js/geom.js",
  "./js/summary.js",
  "./js/svg.js",
  "./js/ui/chips.js",
  "./js/ui/focusbar.js",
  "./js/ui/detail.js",
  "./js/ui/profiles.js",
  "./js/charts/marks.js",
  "./js/charts/compass.js",
  "./js/charts/radar.js",
  "./js/charts/diffstrip.js",
  "./js/charts/ringvenn.js",
  "./js/charts/dotmatrix.js",
  "./js/charts/swatches.js",
  "./js/views/reds.js",
  "./js/views/soon.js",
  "./data/ui-strings.js",
  "./data/reds.js",
  "./data/reds-profiles.js",
  "./data/profiles/barolo.js",
  "./data/profiles/barbaresco.js",
  "./data/profiles/burgundy.js",
  "./data/profiles/north-rhone.js",
  "./data/profiles/south-rhone.js",
  "./data/profiles/bordeaux.js",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Cache first; refresh the cached copy in the background (used on the next load).
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const key = req.mode === "navigate" ? "./index.html" : req;
    const cached = await cache.match(key, { ignoreSearch: true });
    const network = fetch(req).then((res) => {
      if (res.ok) cache.put(key, res.clone());
      return res;
    }).catch(() => cached);
    return cached ?? network;
  }));
});
```

- [ ] **Step 4: Create `manifest.webmanifest`**

```json
{
  "name": "The Wine Field Guide",
  "short_name": "Wine Guide",
  "description": "Old World red wines at a glance: style map, radar, aromas, colour and region profiles.",
  "start_url": "./#/reds",
  "scope": "./",
  "display": "standalone",
  "background_color": "#F6F1E7",
  "theme_color": "#F6F1E7",
  "icons": [
    { "src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "icons/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

- [ ] **Step 5: Register the service worker** — append to the end of `js/app.js`

```js
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* offline support is optional */ });
}
```

- [ ] **Step 6: Run the unit test**

Run: `node --test tests/unit/sw-assets.test.mjs`
Expected: `# pass 1`, `# fail 0`

- [ ] **Step 7: Write the offline browser test** `tests/e2e/offline.spec.mjs`

```js
import { test, expect } from "@playwright/test";

test("works offline after one visit", async ({ page, context }) => {
  await page.goto("/#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();                                   // now controlled by the service worker
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".guide-title")).toHaveText("Old World Reds");
  await expect(page.locator("#map .compass .mark")).toHaveCount(6);
  await context.setOffline(false);
});

test("manifest is linked and valid JSON", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator("link[rel='manifest']").getAttribute("href");
  const res = await request.get(`/${href}`);
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m.display).toBe("standalone");
  expect(m.icons.length).toBeGreaterThanOrEqual(3);
});
```

- [ ] **Step 8: Run it**

Run: `npx playwright test tests/e2e/offline.spec.mjs`
Expected: `2 passed`

- [ ] **Step 9: Commit**

```bash
git add sw.js manifest.webmanifest js/app.js tests/unit/sw-assets.test.mjs tests/e2e/offline.spec.mjs
git commit -m "feat: add offline service worker and home-screen manifest"
```

---
### Task 16: Responsive, accessibility and privacy sweep

**Files:**
- Test: `tests/e2e/responsive.spec.mjs`
- Modify: whichever CSS/JS file a failure points to (fix, re-run)

- [ ] **Step 1: Write the browser test** `tests/e2e/responsive.spec.mjs`

```js
import { test, expect } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 1024];

for (const width of WIDTHS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page overflow, no clipped chart labels, screenshot saved", async ({ page }) => {
      await page.goto("/#/reds");
      await page.evaluate(() => localStorage.clear());
      await page.goto("/#/reds");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      // Every SVG text label must sit inside the viewport horizontally.
      const clipped = await page.evaluate(() => [...document.querySelectorAll(".chart svg text")]
        .filter((t) => !t.closest(".matrix-scroll"))
        .map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > window.innerWidth + 1))
        .map(({ t }) => t));
      expect(clipped).toEqual([]);

      await page.screenshot({ path: `test-results/screens/reds-${width}.png`, fullPage: true });
    });

    test("interactive controls are at least 44 px tall", async ({ page }) => {
      await page.goto("/#/reds");
      const small = await page.evaluate(() => [...document.querySelectorAll(".chip, .btn, .select, .tabbar a, .section-tabs a, .lang-toggle, .dotmatrix .cell")]
        .map((n) => ({ n: n.textContent.trim().slice(0, 20) || n.className, h: n.getBoundingClientRect().height }))
        .filter(({ h }) => h > 0 && h < 44)
        .map(({ n }) => n));
      expect(small).toEqual([]);
    });
  });
}

test("Chinese mode also fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/#/reds");
  await page.locator("#lang-toggle").click();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.screenshot({ path: "test-results/screens/reds-320-zh.png", fullPage: true });
});

test("no third-party requests and no analytics", async ({ page }) => {
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:4173")) foreign.push(r.url()); });
  await page.goto("/#/reds");
  await page.waitForLoadState("networkidle");
  expect(foreign).toEqual([]);
});

test("headings form a clean outline", async ({ page }) => {
  await page.goto("/#/reds");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".section > h2")).toHaveCount(5);
});
```

- [ ] **Step 2: Run it**

Run: `npx playwright test tests/e2e/responsive.spec.mjs`
Expected: `13 passed`. If a test fails, the failure lists the offending labels or controls. Fix the cause (adjust the chart's `LABEL` offsets, shorten a label, or raise a control's `min-height` to `var(--tap)`), then re-run until it passes.

- [ ] **Step 3: Review the screenshots**

Open `test-results/screens/` and check each PNG for overlapping labels, cramped spacing or unreadable text. Fix anything that looks wrong, re-run Step 2.

- [ ] **Step 4: Run the whole suite**

Run: `npm test`
Expected: all unit tests and all browser tests pass.

- [ ] **Step 5: Commit**

```bash
git add tests/e2e/responsive.spec.mjs css/ js/
git commit -m "test: add responsive, touch-target, privacy and outline checks"
```

---
### Task 17: README

**Files:**
- Create: `README.md`

- [ ] **Step 1: Write `README.md`**

````markdown
# The Wine Field Guide

A mobile-first, bilingual (English / 繁體中文) field guide to Old World red wines: a personality compass, sensory radar with a difference strip, aroma fingerprints, colour vs structure, and nine-field region profiles. Static files only; works offline after the first visit.

Scores are illustrative 1–5 heuristics for representative styles, not measurements.

## Preview locally

```sh
python3 -m http.server 4173
# open http://localhost:4173
```

(Opening `index.html` directly from disk does not work: ES modules and the offline cache need http.)

## Test

```sh
npm install
npx playwright install chromium
npm test            # unit (node --test) + browser (Playwright)
```

Screenshots from the responsive check land in `test-results/screens/`.

## Edit content

- Region scores, colours, stories, aromas: `data/reds.js`
- Region profiles: `data/profiles/<region>.js`
- Interface text: `data/ui-strings.js`

Every text is `{ en, zh }`. Run `npm run test:unit` after editing; the data checks catch missing translations or out-of-range scores.

## Publish an update

1. Bump `VERSION` in `sw.js` (for example `wfg-v1` → `wfg-v2`) so phones fetch the new files.
2. If you added a file, add it to `ASSETS` in `sw.js` (a unit test fails if you forget).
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
| `sw.js`, `manifest.webmanifest` | Offline support, home-screen app |
| `docs/plans/` | Design spec and implementation plan |
````

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add README with preview, test, edit and publish steps"
```

---

### Task 18: Deploy to GitHub Pages

This task needs Gary for one step (login). Do not report the site as live until Step 7 passes.

- [ ] **Step 1: Install the GitHub CLI if missing**

Run: `command -v gh || brew install gh`
Expected: `gh --version` prints a version.

- [ ] **Step 2: Gary logs in** (interactive; Gary runs it, not the agent)

Ask Gary to type in the Claude Code prompt:

```
! gh auth login --hostname github.com --git-protocol https --web
```

He signs in as his personal account and approves in the browser.

- [ ] **Step 3: Verify the login is the personal account**

Run: `gh api user --jq .login`
Expected: Gary's personal GitHub username (not a work account). Stop and ask Gary if it is anything else.

- [ ] **Step 4: Confirm the commit identity is personal**

Run: `git -C ~/Documents/wine-guide config user.email`
Expected: `garyc1225@gmail.com`

- [ ] **Step 5: Create the public repo and push**

```bash
cd ~/Documents/wine-guide
gh auth setup-git
gh repo create wine-guide --public --source . --remote origin --description "The Wine Field Guide: Old World reds at a glance" --push
```

Expected: `✓ Created repository <user>/wine-guide` and `✓ Pushed commits`.

- [ ] **Step 6: Enable GitHub Pages from `main` (root)**

```bash
gh api -X POST "repos/{owner}/wine-guide/pages" -f "source[branch]=main" -f "source[path]=/"
gh api "repos/{owner}/wine-guide/pages" --jq .html_url
```

Expected: an `https://<user>.github.io/wine-guide/` URL.

- [ ] **Step 7: Wait for the build, then verify the live site**

```bash
until [ "$(gh api repos/{owner}/wine-guide/pages --jq .status)" = "built" ]; do sleep 10; done
URL=$(gh api repos/{owner}/wine-guide/pages --jq .html_url)
curl -fsS "$URL" | grep -o "<title>[^<]*</title>"
curl -fsS "${URL}sw.js" | head -2
PW_BASE="$URL" npx playwright test tests/e2e/shell.spec.mjs --config=playwright.config.mjs
```

Expected: `<title>The Wine Field Guide</title>`, the first lines of `sw.js`, and `4 passed` for the shell tests run against the live URL.

- [ ] **Step 8: Hand over to Gary for the phone check**

Tell Gary the live URL and ask him to: open it on his iPhone → Share → Add to Home Screen → turn on Airplane Mode → open the home-screen icon. Record his result.
