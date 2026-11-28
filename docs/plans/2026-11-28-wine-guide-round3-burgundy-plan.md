# Gary's Wine Field Guide — Round 3 (Burgundy villages) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the Burgundy tab into a Côte d'Or village deep dive. It has a lookup box, a hill cross-section, a north → south metro line of 14 villages (all 32 Grands Crus, 3–5 Premiers Crus each), a village radar with a Reds | Whites switch, and 14 village profiles. Reds and Whites stay unchanged, apart from three "Go deeper" links.

**Architecture:**
- **Data:** the Burgundy guide is one data object, `data/burgundy.js`. It follows the round 2 contract (`groups` = Côte de Nuits / Côte de Beaune, `items` = villages, `ui` overrides) and adds `grandsCrus`, `premiersCrus`, `sides` and `crossSection`.
- **View:** a new view, `js/views/villages.js`, renders the page. It reuses the round 1–2 modules: radar, difference strip, chips, focus bar and detail card. The radar gains a small "role colours" option.
- **New modules:**
  - `js/search.js`: the pure lookup index
  - `js/ui/lookup.js`: the combobox
  - `js/charts/crosssection.js`
  - `js/charts/slopeline.js`
  - `js/ui/villageprofiles.js`

**Tech Stack:** Static site, plain ES modules, no build step, inline SVG. Tests use `node --test` and Playwright 1.65 (iPhone 13 profile on Chromium). Offline support comes from a version-atomic service worker.

**Spec:** `docs/plans/2026-11-28-wine-guide-round3-burgundy-design.md`

---

## Ground rules for every task

- Work in the worktree `.worktrees/round3-burgundy`, on branch `round3-burgundy`. Never commit on `main`.
- `git config user.email` must print `garyc1225@gmail.com`; if it doesn't, stop and report.
- **Never** use `git commit --amend`, `reset`, `rebase`, `stash` or force-push. Fix-ups are new commits.
- Never write the owner's employer's name or any work email address in any file or commit message.
- Run `npm run test:unit` and `npx playwright test` before each commit. Everything must pass, including the Reds baselines (`tests/e2e/reds-visual.spec.mjs`) and, from Task 1 on, the Whites baselines (`tests/e2e/whites-visual.spec.mjs`). Never re-record baselines after Task 1.
- Whenever you add, remove or edit a file under `css/`, `js/`, `data/`, `icons/`, `index.html` or `manifest.webmanifest`:
  - list it in `ASSETS` in `sw.js`
  - run `npm run bump-sw -- --hash-only`. The real bump to `wfg-v4` happens in Task 13 only.
- Every user-visible text is `{ en, zh }` (Traditional Chinese, Taiwan usage). Village, vineyard and producer names stay in French in both languages.
- Content facts: write only what you are sure of. If a listed Premier Cru turns out not to be one, replace it with a real Premier Cru from the same village and say so in your report.
- End every commit message with a blank line, then `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Screenshots: `node .shot.mjs "<url>" <out.png> "<css selector>" [width] [light|dark]`. The helper is in the worktree root and must not be committed. Serve with `python3 -m http.server 4173 --bind 127.0.0.1 &` if nothing is on :4173. Save the PNGs under `/tmp` and read them with the Read tool.

## File map

| File | Change | Task |
|---|---|---|
| `tests/e2e/whites-visual.spec.mjs` (+ snapshots) | new: Whites baselines | 1 |
| `js/search.js`, `tests/unit/search.test.mjs` | new: pure lookup | 2 |
| `data/burgundy.js`, `tests/unit/data-burgundy.test.mjs` | new: villages, crus, sides, text | 3 |
| `data/burgundy-profiles.js`, `data/profiles/burgundy/*.js`, `tests/unit/data-burgundy-profiles.test.mjs` | new: 14 profiles | 4, 5 |
| `js/views/villages.js`, `js/charts/crosssection.js`, `js/app.js`, `index.html`, `css/*`, `tests/unit/tokens.test.mjs` | page shell, cross-section, live tab, token contrast | 6 |
| `js/charts/slopeline.js`, `js/ui/detail.js` (`describe`, `profileSection`) | metro line, Grand Cru chips, detail cards | 7 |
| `js/sides.js`, `js/charts/radar.js`, `js/charts/diffstrip.js` (role colours), `js/views/villages.js` | side switch, radar adapter, skipped-village note | 8 |
| `js/ui/villageprofiles.js` | village profile cards | 9 |
| `js/ui/lookup.js` | combobox | 10 |
| `js/ui/profiles.js` (`link`), `data/profiles/burgundy.js`, `data/profiles/whites/{chablis,cote-de-beaune}.js` | "Go deeper" links | 11 |
| `tests/e2e/burgundy-layout.spec.mjs`, `offline.spec.mjs` | widths, targets, offline | 12 |
| `README.md`, `sw.js` | docs, `wfg-v4`, publish | 13 |

---

### Task 1: Whites visual baselines

**Files:** Create `tests/e2e/whites-visual.spec.mjs` (+ generated `tests/e2e/whites-visual.spec.mjs-snapshots/`)

- [ ] **Step 1: Write the test**

```js
import { test, expect } from "@playwright/test";

// Round 3 regression guard: Whites must look exactly as shipped in round 2.
const SECTIONS = ["map", "radar", "aroma", "colour", "regions"];
const HIDE = ".masthead, .tabbar, .focus-bar { visibility: hidden !important; }";

for (const scheme of ["light", "dark"]) {
  test.describe(`Whites visual ${scheme}`, () => {
    test.use({ viewport: { width: 375, height: 812 }, colorScheme: scheme });

    for (const id of SECTIONS) {
      test(`#${id} is unchanged`, async ({ page }) => {
        await page.goto("./#/whites");
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        const section = page.locator(`#${id}`);
        await section.scrollIntoViewIfNeeded();
        await expect(section).toHaveScreenshot(`whites-${id}-${scheme}.png`, {
          animations: "disabled", maxDiffPixelRatio: 0.002, style: HIDE,
        });
      });
    }
  });
}
```

- [ ] **Step 2: Record the baselines, then prove they're stable**

Run:
```bash
npx playwright test tests/e2e/whites-visual.spec.mjs --update-snapshots
npx playwright test tests/e2e/whites-visual.spec.mjs --repeat-each=2
```

Expected: 10 passed, then 20 passed. If a test is flaky, fix the test (for example animations or scroll), never the tolerance.

- [ ] **Step 3: Look at the baselines**

Read `whites-map-light-*.png` and `whites-colour-dark-*.png`. Confirm each shows the whole section.

- [ ] **Step 4: Run the full suite and commit**

```bash
npm run test:unit && npx playwright test
git add tests/e2e/whites-visual.spec.mjs tests/e2e/whites-visual.spec.mjs-snapshots
git commit -m "test: Whites visual baselines before round 3"
```

---

### Task 2: Pure lookup — `js/search.js`

**Files:** Create `js/search.js`, `tests/unit/search.test.mjs`. Modify `sw.js` (ASSETS: add `"js/search.js"` after `"js/summary.js"`).

- [ ] **Step 1: Write the failing tests** (`tests/unit/search.test.mjs`)

These tests use a small fixture guide, so they don't depend on Task 3's data.

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { fold, buildIndex, search } from "../../js/search.js";

const G = {
  items: [
    { id: "gevrey", name: "Gevrey-Chambertin", zhName: "哲維瑞-香貝丹" },
    { id: "chambolle", name: "Chambolle-Musigny", zhName: "香波-蜜思妮" },
    { id: "nuits", name: "Nuits-Saint-Georges", zhName: "夜-聖喬治" },
    { id: "meursault", name: "Meursault", zhName: "梅索" },
    { id: "puligny", name: "Puligny-Montrachet", zhName: "普里尼-蒙哈榭" },
    { id: "chassagne", name: "Chassagne-Montrachet", zhName: "夏山-蒙哈榭" },
  ],
  grandsCrus: [
    { id: "chambertin", name: "Chambertin", zh: "香貝丹", villages: ["gevrey"] },
    { id: "chambertin-clos-de-beze", name: "Chambertin-Clos de Bèze", villages: ["gevrey"] },
    { id: "charmes-chambertin", name: "Charmes-Chambertin", villages: ["gevrey"] },
    { id: "batard-montrachet", name: "Bâtard-Montrachet", villages: ["puligny", "chassagne"] },
    { id: "criots-batard-montrachet", name: "Criots-Bâtard-Montrachet", villages: ["chassagne"] },
  ],
  premiersCrus: [
    { id: "chambolle-les-amoureuses", name: "Les Amoureuses", village: "chambolle" },
    { id: "chambolle-les-charmes", name: "Les Charmes", village: "chambolle" },
    { id: "nuits-les-perrieres", name: "Les Perrières", village: "nuits" },
    { id: "meursault-les-perrieres", name: "Les Perrières", village: "meursault" },
    { id: "meursault-les-charmes", name: "Les Charmes", village: "meursault" },
  ],
};
const idx = buildIndex(G);
const keys = (q, o) => search(idx, q, o).map((e) => `${e.kind}:${e.id}@${e.village}`);

test("fold strips accents, case, hyphens and apostrophes", () => {
  assert.equal(fold("Chambertin-Clos de Bèze"), "chambertin clos de beze");
  assert.equal(fold("  L'Étoile  "), "l etoile");
  assert.equal(fold("Bâtard–Montrachet"), "batard montrachet");
});

test("every typed word must prefix a word of the name, in any order", () => {
  assert.deepEqual(keys("clos de beze"), ["gc:chambertin-clos-de-beze@gevrey"]);
  assert.deepEqual(keys("beze clos"), ["gc:chambertin-clos-de-beze@gevrey"]);
  assert.deepEqual(keys("amour"), ["pc:chambolle-les-amoureuses@chambolle"]);
});

test("shared and repeated names return one row per village, north → south", () => {
  assert.deepEqual(keys("perrieres"), ["pc:nuits-les-perrieres@nuits", "pc:meursault-les-perrieres@meursault"]);
  assert.deepEqual(keys("batard"), [
    "gc:batard-montrachet@puligny", "gc:batard-montrachet@chassagne", "gc:criots-batard-montrachet@chassagne"]);
});

test("ranking: exact, then starts-with, then other; Grand Cru before Premier Cru before Village", () => {
  assert.deepEqual(keys("charmes"), [
    "gc:charmes-chambertin@gevrey", "pc:chambolle-les-charmes@chambolle", "pc:meursault-les-charmes@meursault"]);
  assert.deepEqual(keys("chambertin").slice(0, 2), ["gc:chambertin@gevrey", "gc:chambertin-clos-de-beze@gevrey"]);
  assert.ok(keys("chambertin").includes("village:gevrey@gevrey"));
});

test("Chinese queries match names and glosses by substring", () => {
  assert.deepEqual(keys("香貝丹"), ["gc:chambertin@gevrey", "village:gevrey@gevrey"]);
  assert.deepEqual(keys("蒙哈榭"), ["village:puligny@puligny", "village:chassagne@chassagne"]);
});

test("short or empty queries return nothing; limit applies", () => {
  assert.deepEqual(keys(""), []);
  assert.deepEqual(keys("c"), []);
  assert.equal(search(idx, "ch", { limit: 3 }).length, 3);
  assert.ok(search(idx, "ch").length <= 8);
});

test("entries carry what the UI needs", () => {
  const [e] = search(idx, "amoureuses");
  assert.deepEqual({ kind: e.kind, id: e.id, name: e.name, village: e.village }, {
    kind: "pc", id: "chambolle-les-amoureuses", name: "Les Amoureuses", village: "chambolle" });
  assert.equal(e.key, "pc:chambolle-les-amoureuses:chambolle");
});
```

Run `npm run test:unit`. Expected: FAIL (module not found).

- [ ] **Step 2: Implement** (`js/search.js`)

```js
// Pure lookup over a Burgundy guide's villages, Grands Crus and Premiers Crus.
// Matching: every typed word must be a prefix of some word in the name (any order),
// after folding accents, case, hyphens and apostrophes. CJK queries match by substring.

export function fold(s) {
  return String(s ?? "")
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[-–—'’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LEVEL = { gc: 0, pc: 1, village: 2 };
const CJK = /[\u3400-\u9fff]/;

export function buildIndex(guide) {
  const order = Object.fromEntries(guide.items.map((v, i) => [v.id, i]));
  const raw = [
    ...guide.items.map((v) => ({ kind: "village", id: v.id, name: v.name, zh: v.zhName ?? "", village: v.id, also: v.also ?? "" })),
    ...guide.grandsCrus.flatMap((g) => g.villages.map((vid) => ({ kind: "gc", id: g.id, name: g.name, zh: g.zh ?? "", village: vid, also: "" }))),
    ...guide.premiersCrus.map((p) => ({ kind: "pc", id: p.id, name: p.name, zh: p.zh ?? "", village: p.village, also: "" })),
  ];
  return raw.map((e) => {
    const folded = fold(e.name);
    return { ...e, key: `${e.kind}:${e.id}:${e.village}`, folded, words: `${folded} ${fold(e.also)}`.trim().split(" "), order: order[e.village] ?? 99 };
  });
}

export function search(index, query, { limit = 8 } = {}) {
  const raw = String(query ?? "").trim();
  if (!raw) return [];
  const cjk = CJK.test(raw);
  const q = fold(raw);
  if (!cjk && q.replace(/ /g, "").length < 2) return [];
  const qWords = q.split(" ");
  const hits = [];
  for (const e of index) {
    let rank;
    if (cjk) {
      if (!e.zh.includes(raw)) continue;
      rank = e.zh === raw ? 0 : 2;
    } else {
      if (!qWords.every((w) => e.words.some((x) => x.startsWith(w)))) continue;
      rank = e.folded === q ? 0 : e.folded.startsWith(q) ? 1 : 2;
    }
    hits.push({ e, rank });
  }
  hits.sort((x, y) => x.rank - y.rank || LEVEL[x.e.kind] - LEVEL[y.e.kind] || x.e.order - y.e.order || x.e.name.localeCompare(y.e.name));
  return hits.slice(0, limit).map((h) => h.e);
}
```

Check the ranking test by hand:
- `charmes`: Charmes-Chambertin's folded name starts with "charmes", so it ranks 1. The two "les charmes" ones rank 2, ordered Chambolle before Meursault.
- `chambertin`: exact match first (rank 0), then Chambertin-Clos de Bèze (rank 1, starts-with), then the rank-2 matches: Charmes-Chambertin (Grand Cru) before Gevrey-Chambertin (village).

- [ ] **Step 3: Run the tests**

Run `npm run test:unit`. Expected: PASS. If an expected order differs, re-read the ranking rule before touching either side.

- [ ] **Step 4: Add the file to ASSETS, update the fingerprint, run everything and commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add js/search.js sw.js tests/unit/search.test.mjs
git commit -m "feat: pure Burgundy lookup index (accent-free prefix and Chinese matching)"
```

---
### Task 3: Burgundy core data

**Files:**
- Create `data/burgundy.js`, `data/burgundy-profiles.js`, `tests/unit/data-burgundy.test.mjs`.
- Modify `sw.js`: in ASSETS, add `"data/burgundy.js"` and `"data/burgundy-profiles.js"` after `"data/whites-profiles.js"`.

This is a content task. Everything below is given verbatim except the **Premier Cru notes**: you write one line for each (≤ 90 characters EN, with ZH). Each note says what the site is known for, for example "Musigny's neighbour: perfumed, priced like a Grand Cru". Write only facts you are sure of.

- [ ] **Step 1: Write the failing test** (`tests/unit/data-burgundy.test.mjs`)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { burgundy as B } from "../../data/burgundy.js";

const IDS = ["gevrey", "morey", "chambolle", "vougeot", "vosne", "nuits", "aloxe", "beaune", "pommard", "volnay",
  "meursault", "puligny", "chassagne", "santenay"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
function holes(node, path = "burgundy") {
  if (Array.isArray(node)) return node.flatMap((v, i) => holes(v, `${path}[${i}]`));
  if (node && typeof node === "object") {
    if ("en" in node || "zh" in node) return isBi(node) ? [] : [path];
    return Object.entries(node).flatMap(([k, v]) => holes(v, `${path}.${k}`));
  }
  return [];
}
const v = Object.fromEntries(B.items.map((x) => [x.id, x]));

test("every bilingual text has en and zh (profiles excluded)", () => {
  assert.deepEqual(holes({ ...B, items: B.items.map(({ profile, ...x }) => x) }), []);
});

test("14 villages north → south in two groups", () => {
  assert.deepEqual(B.items.map((x) => x.id), IDS);
  assert.deepEqual(B.groups.map((g) => g.id), ["nuits", "beaune"]);
  assert.deepEqual(B.items.filter((x) => x.group === "nuits").map((x) => x.id), IDS.slice(0, 6));
  B.items.forEach((x) => {
    assert.ok(["red", "white", "both"].includes(x.known), x.id);
    assert.equal(x.mark, "dot");
    assert.ok(x.short && x.name && x.zhName, x.id);
  });
  assert.equal(v.meursault.known, "white");
  assert.equal(v.aloxe.known, "both");
  assert.equal(v.chassagne.known, "both");
});

test("exactly the 32 Côte d'Or Grands Crus, tied to real villages", () => {
  assert.equal(B.grandsCrus.length, 32);
  assert.equal(new Set(B.grandsCrus.map((g) => g.id)).size, 32);
  const per = Object.fromEntries(IDS.map((id) => [id, B.grandsCrus.filter((g) => g.villages.includes(id)).length]));
  assert.deepEqual(per, { gevrey: 9, morey: 5, chambolle: 2, vougeot: 1, vosne: 8, nuits: 0, aloxe: 3, beaune: 0,
    pommard: 0, volnay: 0, meursault: 0, puligny: 4, chassagne: 3, santenay: 0 });
  const shared = B.grandsCrus.filter((g) => g.villages.length > 1).map((g) => [g.id, g.villages]);
  assert.deepEqual(shared, [["bonnes-mares", ["chambolle", "morey"]], ["montrachet", ["puligny", "chassagne"]], ["batard-montrachet", ["puligny", "chassagne"]]]);
  B.grandsCrus.forEach((g) => { assert.ok(["red", "white", "both"].includes(g.colour), g.id); assert.ok(isBi(g.note), g.id); });
});

test("3–5 Premiers Crus per village, each with a note; repeated names stay per village", () => {
  for (const id of IDS) {
    const n = B.premiersCrus.filter((p) => p.village === id).length;
    assert.ok(n >= 3 && n <= 5, `${id}: ${n}`);
  }
  assert.equal(new Set(B.premiersCrus.map((p) => p.id)).size, B.premiersCrus.length);
  B.premiersCrus.forEach((p) => { assert.ok(IDS.includes(p.village)); assert.ok(isBi(p.note), p.id); assert.ok(["red", "white", "both"].includes(p.colour)); });
  const where = (name) => B.premiersCrus.filter((p) => p.name === name).map((p) => p.village);
  assert.deepEqual(where("Les Perrières"), ["nuits", "meursault"]);
  assert.deepEqual(where("Les Charmes"), ["chambolle", "meursault"]);
  assert.deepEqual(where("Les Caillerets"), ["volnay", "chassagne"]);
});

test("radar sides: reds 12 villages, whites 5, vectors of 8 in 1–5 (spec §3.4)", () => {
  const on = (side) => B.items.filter((x) => x.radar[side]).map((x) => x.id);
  assert.deepEqual(on("whites"), ["aloxe", "beaune", "meursault", "puligny", "chassagne"]);
  assert.deepEqual(on("reds"), IDS.filter((id) => !["meursault", "puligny"].includes(id)));
  for (const side of ["reds", "whites"]) {
    assert.equal(B.sides[side].axes.length, 8);
    B.items.filter((x) => x.radar[side]).forEach((x) => {
      assert.equal(x.radar[side].length, 8, x.id);
      x.radar[side].forEach((s) => assert.ok(s >= 1 && s <= 5));
    });
    [...B.sides[side].presets.flat(), ...B.sides[side].default].forEach((id) => assert.ok(v[id].radar[side], `${side} ${id}`));
  }
  assert.deepEqual(v.gevrey.radar.reds, [5, 4, 3, 4, 4, 3, 4, 5]);
  assert.deepEqual(v.chambolle.radar.reds, [2, 2, 5, 2, 2, 5, 2, 4]);
  assert.deepEqual(v.meursault.radar.whites, [5, 3, 3, 4, 5, 2, 4, 4]);
  assert.deepEqual(v.puligny.radar.whites, [3, 5, 5, 3, 2, 5, 3, 4]);
  assert.deepEqual(B.sides.reds.default, ["gevrey", "chambolle"]);
  assert.deepEqual(B.sides.whites.default, ["meursault", "puligny"]);
});

test("cross-section has the six bands top → bottom", () => {
  assert.deepEqual(B.crossSection.bands.map((b) => b.id), ["hautes", "pc-high", "gc", "pc-low", "village", "regional"]);
});
```

Run `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: Create `data/burgundy-profiles.js`.** Tasks 4–5 fill it in.

```js
// Village profiles, one file per village in data/profiles/burgundy/. Tasks 4–5 add them.
export const burgundyProfiles = {};
```

- [ ] **Step 3: Create `data/burgundy.js`**

```js
// Burgundy, village by village (round 3). Côte d'Or only: 14 villages north → south,
// all 32 Grands Crus, key Premiers Crus. Scores are illustrative 1–5 heuristics.
import { burgundyProfiles } from "./burgundy-profiles.js";

const bi = (en, zh) => ({ en, zh });

const villages = [
  { id: "gevrey", name: "Gevrey-Chambertin", short: "Gevrey", zhName: "哲維瑞-香貝丹", group: "nuits", known: "red",
    character: bi("Power, dark fruit, iron", "力量、黑色果實、鐵質"),
    summary: bi("The Côte de Nuits' biggest red village: structured, dark-fruited and long-lived, with nine Grands Crus.", "夜丘最大的紅酒村：結構扎實、黑色果香、耐陳，擁有九個特級園。"),
    radar: { reds: [5, 4, 3, 4, 4, 3, 4, 5] } },
  { id: "morey", name: "Morey-Saint-Denis", short: "Morey", zhName: "莫瑞-聖丹尼", group: "nuits", known: "red",
    character: bi("The bridge: Gevrey's frame, Chambolle's perfume", "橋樑：哲維瑞的骨架、香波的香氣"),
    summary: bi("Squeezed between Gevrey and Chambolle and less famous than both, so often good value.", "夾在哲維瑞與香波之間，名氣較小，因此常有好價值。"),
    radar: { reds: [4, 4, 3, 4, 4, 3, 3, 4] } },
  { id: "chambolle", name: "Chambolle-Musigny", short: "Chambolle", zhName: "香波-蜜思妮", group: "nuits", known: "red",
    character: bi("Lace and perfume", "蕾絲般細緻、香氣迷人"),
    summary: bi("The most perfumed, silky reds of the Côte de Nuits, from pale limestone soils.", "夜丘最芬芳、最絲滑的紅酒，來自淺色石灰岩土壤。"),
    radar: { reds: [2, 2, 5, 2, 2, 5, 2, 4] } },
  { id: "vougeot", name: "Vougeot", short: "Vougeot", zhName: "梧玖", group: "nuits", known: "red",
    character: bi("One great walled vineyard, uneven by plot", "一座偉大的圍牆莊園，地塊良莠不齊"),
    summary: bi("Almost all Clos de Vougeot: a famous name whose quality depends on the plot and producer.", "幾乎全是梧玖莊園：名氣響亮，品質取決於地塊與酒莊。"),
    radar: { reds: [4, 4, 2, 4, 4, 3, 3, 4] } },
  { id: "vosne", name: "Vosne-Romanée", short: "Vosne", zhName: "馮內-侯馬內", group: "nuits", known: "red", also: "Flagey-Échézeaux",
    character: bi("Silk, spice, the summit", "絲滑、辛香，巔峰之地"),
    summary: bi("The summit of Pinot Noir: silky, spicy, layered; home of Romanée-Conti and La Tâche.", "黑皮諾的巔峰：絲滑、辛香、層次豐富；Romanée-Conti 與 La Tâche 的所在地。"),
    radar: { reds: [4, 3, 4, 3, 3, 5, 5, 5] } },
  { id: "nuits", name: "Nuits-Saint-Georges", short: "Nuits", zhName: "夜-聖喬治", group: "nuits", known: "red",
    character: bi("Earthy, firm, sturdy", "泥土氣息、結實、粗壯"),
    summary: bi("Firm, earthy, dark reds with no Grand Cru but many strong Premiers Crus.", "結實、帶泥土味的深色紅酒；沒有特級園，但一級園實力堅強。"),
    radar: { reds: [4, 5, 2, 4, 5, 2, 3, 4] } },
  { id: "aloxe", name: "Aloxe-Corton", short: "Aloxe-Corton", zhName: "阿羅斯-高登", group: "beaune", known: "both", also: "Ladoix Pernand-Vergelesses",
    character: bi("A broad hill: firm reds, grand whites", "一座寬廣的山丘：結實紅酒、偉大白酒"),
    summary: bi("The hill of Corton, shared with Ladoix and Pernand: the Côte de Beaune's only red Grand Cru and the great white Corton-Charlemagne.", "與 Ladoix、Pernand 共享的高登山丘：伯恩丘唯一的紅酒特級園，以及偉大的白酒 Corton-Charlemagne。"),
    radar: { reds: [4, 4, 2, 3, 4, 2, 3, 4], whites: [4, 4, 5, 3, 3, 3, 5, 5] } },
  { id: "beaune", name: "Beaune", short: "Beaune", zhName: "伯恩", group: "beaune", known: "red",
    character: bi("Supple, the merchants' town, good value", "柔順、酒商之城、物有所值"),
    summary: bi("The wine capital: supple, approachable reds (and some whites) with many good-value Premiers Crus.", "葡萄酒之都：柔順易飲的紅酒（亦有少量白酒），許多物有所值的一級園。"),
    radar: { reds: [3, 3, 3, 2, 3, 3, 2, 3], whites: [3, 3, 2, 3, 2, 3, 2, 2] } },
  { id: "pommard", name: "Pommard", short: "Pommard", zhName: "玻瑪", group: "beaune", known: "red",
    character: bi("Sturdy, tannic, rustic", "粗壯、單寧重、質樸"),
    summary: bi("The Côte de Beaune's sturdiest reds: dark, tannic, needing time.", "伯恩丘最粗壯的紅酒：深色、單寧重，需要時間。"),
    radar: { reds: [4, 5, 2, 4, 4, 2, 2, 4] } },
  { id: "volnay", name: "Volnay", short: "Volnay", zhName: "渥爾內", group: "beaune", known: "red",
    character: bi("The Côte de Beaune's most delicate red", "伯恩丘最細緻的紅酒"),
    summary: bi("Pommard's neighbour with the opposite voice: fragrant, silky, elegant.", "玻瑪的鄰居，個性卻相反：芬芳、絲滑、優雅。"),
    radar: { reds: [2, 2, 5, 2, 2, 5, 2, 3] } },
  { id: "meursault", name: "Meursault", short: "Meursault", zhName: "梅索", group: "beaune", known: "white",
    character: bi("Nutty, rich, buttery", "堅果味、豐厚、奶油般"),
    summary: bi("The richest, nuttiest whites of the Côte de Beaune, with no Grand Cru but superb Premiers Crus.", "伯恩丘最豐厚、堅果味最濃的白酒；沒有特級園，但一級園極為出色。"),
    radar: { whites: [5, 3, 3, 4, 5, 2, 4, 4] } },
  { id: "puligny", name: "Puligny-Montrachet", short: "Puligny", zhName: "普里尼-蒙哈榭", group: "beaune", known: "white",
    character: bi("Tense, floral, mineral", "緊緻、花香、礦物感"),
    summary: bi("The most precise, mineral whites, around the Montrachet Grands Crus.", "最精準、最具礦物感的白酒，環繞蒙哈榭特級園。"),
    radar: { whites: [3, 5, 5, 3, 2, 5, 3, 4] } },
  { id: "chassagne", name: "Chassagne-Montrachet", short: "Chassagne", zhName: "夏山-蒙哈榭", group: "beaune", known: "both",
    character: bi("Fuller whites, earthy reds", "較豐滿的白酒、帶泥土味的紅酒"),
    summary: bi("Shares Montrachet with Puligny: fuller, rounder whites, and earthy reds that are often good value.", "與普里尼共享蒙哈榭：白酒較豐滿圓潤，紅酒帶泥土味、常物超所值。"),
    radar: { reds: [3, 3, 2, 3, 4, 2, 2, 2], whites: [4, 4, 3, 3, 3, 4, 4, 4] } },
  { id: "santenay", name: "Santenay", short: "Santenay", zhName: "松特內", group: "beaune", known: "red",
    character: bi("Rustic, firm, value", "質樸、結實、物有所值"),
    summary: bi("The southern end of the Côte de Beaune: firm, rustic reds at friendly prices.", "伯恩丘南端：結實、質樸的紅酒，價格親民。"),
    radar: { reds: [3, 4, 2, 3, 4, 2, 2, 2] } },
].map((x) => ({ ...x, mark: "dot", profile: burgundyProfiles[x.id] }));

const gc = (id, name, villages, colour, note, zh) => ({ id, name, ...(zh ? { zh } : {}), villages, colour, note });

const grandsCrus = [
  gc("chambertin", "Chambertin", ["gevrey"], "red", bi("The king of Gevrey: deep, firm, very long-lived", "哲維瑞之王：深邃、結實、極耐陳"), "香貝丹"),
  gc("chambertin-clos-de-beze", "Chambertin-Clos de Bèze", ["gevrey"], "red", bi("Chambertin's twin, a touch finer; may be sold as Chambertin", "香貝丹的孿生園，略為細緻；可標示為 Chambertin")),
  gc("chapelle-chambertin", "Chapelle-Chambertin", ["gevrey"], "red", bi("Lighter and finer, just below Clos de Bèze", "較輕盈細緻，就在 Clos de Bèze 下方")),
  gc("charmes-chambertin", "Charmes-Chambertin", ["gevrey"], "red", bi("Generous and charming young; Mazoyères may be sold under this name", "豐潤、年輕即迷人；Mazoyères 可用此名出售")),
  gc("mazoyeres-chambertin", "Mazoyères-Chambertin", ["gevrey"], "red", bi("Charmes's neighbour, a little firmer; rarely labelled as such", "Charmes 的鄰園，略為結實；少以本名標示")),
  gc("griotte-chambertin", "Griotte-Chambertin", ["gevrey"], "red", bi("Tiny; cherry-scented and silky", "面積極小；櫻桃香、質地絲滑")),
  gc("latricieres-chambertin", "Latricières-Chambertin", ["gevrey"], "red", bi("Cool and stony: taut, spicy, fine", "冷涼多石：緊緻、辛香、細膩")),
  gc("mazis-chambertin", "Mazis-Chambertin", ["gevrey"], "red", bi("Dark and powerful, next to Clos de Bèze", "深色而強勁，緊鄰 Clos de Bèze")),
  gc("ruchottes-chambertin", "Ruchottes-Chambertin", ["gevrey"], "red", bi("High on thin soils: mineral and austere", "坡高土薄：礦物感、內斂")),
  gc("clos-de-la-roche", "Clos de la Roche", ["morey"], "red", bi("Morey's grandest: deep, mineral, long-lived", "莫瑞最出色者：深邃、礦物感、耐陳")),
  gc("clos-saint-denis", "Clos Saint-Denis", ["morey"], "red", bi("Silkier and more perfumed than Clos de la Roche", "比 Clos de la Roche 更絲滑芬芳")),
  gc("clos-des-lambrays", "Clos des Lambrays", ["morey"], "red", bi("Almost a monopole; supple and perfumed", "近乎獨占園；柔順、芬芳")),
  gc("clos-de-tart", "Clos de Tart", ["morey"], "red", bi("A monopole: dense, structured, sumptuous", "獨占園：濃密、結構分明、華麗"), "塔爾莊園"),
  gc("musigny", "Musigny", ["chambolle"], "red", bi("Chambolle's crown: velvet power and perfume; a little white too", "香波之冠：絲絨般的力量與香氣；亦產少量白酒"), "蜜思妮"),
  gc("bonnes-mares", "Bonnes-Mares", ["chambolle", "morey"], "red", bi("Firmer and darker than Musigny; mostly in Chambolle, partly in Morey", "比蜜思妮更結實深色；大部分在香波，小部分在莫瑞"), "邦瑪爾"),
  gc("clos-de-vougeot", "Clos de Vougeot", ["vougeot"], "red", bi("About 50 ha inside one wall, around 80 owners: the plot and producer decide", "圍牆內約 50 公頃、約 80 位地主：地塊與酒莊決定一切"), "梧玖莊園"),
  gc("romanee-conti", "Romanée-Conti", ["vosne"], "red", bi("A monopole of the Domaine de la Romanée-Conti; the most famous red on earth", "DRC 的獨占園；世上最知名的紅酒"), "侯馬內-康帝"),
  gc("la-romanee", "La Romanée", ["vosne"], "red", bi("France's smallest appellation; a Liger-Belair monopole", "法國最小的法定產區；Liger-Belair 的獨占園")),
  gc("la-tache", "La Tâche", ["vosne"], "red", bi("A DRC monopole: spicy, sensual, profound", "DRC 的獨占園：辛香、性感、深邃"), "塔須"),
  gc("richebourg", "Richebourg", ["vosne"], "red", bi("The most opulent of Vosne's Grands Crus", "馮內特級園中最豐腴者"), "李奇堡"),
  gc("romanee-saint-vivant", "Romanée-Saint-Vivant", ["vosne"], "red", bi("Ethereal and silky, the most delicate of Vosne's top crus", "空靈絲滑，馮內頂級園中最細膩者"), "侯馬內-聖維馮"),
  gc("la-grande-rue", "La Grande Rue", ["vosne"], "red", bi("A Lamarche monopole between La Tâche and Romanée-Conti; Grand Cru since 1992", "Lamarche 的獨占園，夾在 La Tâche 與 Romanée-Conti 之間；1992 年升為特級園")),
  gc("echezeaux", "Échézeaux", ["vosne"], "red", bi("Large and varied, in Flagey: the gentlest way into Vosne Grand Cru", "面積大、差異多，位於 Flagey：進入馮內特級園最平易的入口"), "埃雪索"),
  gc("grands-echezeaux", "Grands-Échézeaux", ["vosne"], "red", bi("Smaller and finer than Échézeaux, beside Clos de Vougeot", "比 Échézeaux 小而細緻，緊鄰梧玖莊園"), "大埃雪索"),
  gc("corton", "Corton", ["aloxe"], "both", bi("The Côte de Beaune's only red Grand Cru; firm, slow to open, often with a climat name", "伯恩丘唯一的紅酒特級園；結實、開展慢，常附克里瑪名"), "高登"),
  gc("corton-charlemagne", "Corton-Charlemagne", ["aloxe"], "white", bi("A great white from the hill's upper slopes: mineral, powerful, long-lived", "山丘上坡的偉大白酒：礦物感、強勁、耐陳"), "高登-查理曼"),
  gc("charlemagne", "Charlemagne", ["aloxe"], "white", bi("A white Grand Cru name now almost never used (sold as Corton-Charlemagne)", "白酒特級園名，如今幾乎不用（以 Corton-Charlemagne 出售）")),
  gc("montrachet", "Montrachet", ["puligny", "chassagne"], "white", bi("The benchmark dry white: power, depth, an endless finish", "不甜白酒的標竿：力量、深度、悠長餘韻"), "蒙哈榭"),
  gc("batard-montrachet", "Bâtard-Montrachet", ["puligny", "chassagne"], "white", bi("Just below Montrachet: richer and broader", "就在蒙哈榭下方：更豐厚寬廣"), "巴達-蒙哈榭"),
  gc("chevalier-montrachet", "Chevalier-Montrachet", ["puligny"], "white", bi("Above Montrachet on stony soil: tense, mineral, refined", "位於蒙哈榭上方的多石土壤：緊緻、礦物感、精緻"), "騎士-蒙哈榭"),
  gc("bienvenues-batard-montrachet", "Bienvenues-Bâtard-Montrachet", ["puligny"], "white", bi("Small; more floral and lighter than Bâtard", "面積小；比 Bâtard 更花香輕盈")),
  gc("criots-batard-montrachet", "Criots-Bâtard-Montrachet", ["chassagne"], "white", bi("The smallest of the Montrachet family, in Chassagne; fine and rare", "蒙哈榭家族中最小者，位於夏山；細緻而稀有")),
];

// Premiers Crus: names per spec §3.3. YOU write each `note` (one line, ≤ 90 chars EN, with ZH).
const pc = (village, name, colour, note) => ({ id: `${village}-${name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")}`, name, village, colour, note });

const premiersCrus = [
  // gevrey: Clos Saint-Jacques; Lavaux Saint-Jacques; Les Cazetiers; Combe aux Moines — red
  // morey: Les Ruchots; Clos de la Bussière; Les Monts Luisants; Les Millandes — red
  // chambolle: Les Amoureuses; Les Charmes; Les Fuées; Les Cras; Les Sentiers — red
  // vougeot: Les Petits Vougeots (red); Le Clos Blanc (white); Les Cras (red)
  // vosne: Aux Malconsorts; Les Suchots; Cros Parantoux; Les Beaux Monts; Aux Brûlées — red
  // nuits: Les Saint-Georges; Les Vaucrains; Les Cailles; Aux Boudots; Les Perrières — red
  // aloxe: Les Fournières (red); Les Vercots (red); Île des Vergelesses (red, in Pernand)
  // beaune: Les Grèves (red); Clos des Mouches (both); Les Bressandes (red); Les Teurons (red); Les Cent Vignes (red)
  // pommard: Les Rugiens; Les Grands Épenots; Clos des Épeneaux; Les Pézerolles — red
  // volnay: Clos des Chênes; Les Caillerets; Taillepieds; Santenots (lies in Meursault, sold as Volnay); Clos des Ducs — red
  // meursault: Les Perrières; Les Genevrières; Les Charmes; Les Gouttes d'Or; Le Poruzot — white
  // puligny: Les Pucelles; Les Combettes; Les Folatières; Le Cailleret; La Truffière — white
  // chassagne: Les Caillerets (white); La Romanée (white); Morgeot (both); Les Ruchottes (white)
  // santenay: Les Gravières (red); Clos Tavannes (red); La Comme (red)
  // Example of the shape (write all of them like this, in the order above):
  // pc("chambolle", "Les Amoureuses", "red", bi("Musigny's neighbour: the most perfumed Premier Cru, priced like a Grand Cru", "緊鄰蜜思妮：最芬芳的一級園，價格比照特級園")),
];

const REDS_AXES = [
  { id: "power", label: bi("Power", "力量"), short: bi("Power", "力量") },
  { id: "tannin", label: bi("Tannin", "單寧"), short: bi("Tannin", "單寧") },
  { id: "perfume", label: bi("Perfume", "香氣"), short: bi("Perfume", "香氣") },
  { id: "fruit", label: bi("Fruit depth (red → dark)", "果實深度（紅→黑）"), short: bi("Dark fruit", "果實") },
  { id: "earth", label: bi("Earth / savoury", "泥土／鹹鮮"), short: bi("Earth", "泥土") },
  { id: "silk", label: bi("Silkiness", "絲滑"), short: bi("Silk", "絲滑") },
  { id: "spice", label: bi("Spice", "辛香"), short: bi("Spice", "辛香") },
  { id: "ageing", label: bi("Age-worthiness", "陳年潛力"), short: bi("Ageing", "陳年") },
];
const WHITES_AXES = [
  { id: "richness", label: bi("Richness", "豐厚度"), short: bi("Richness", "豐厚") },
  { id: "acidity", label: bi("Acidity", "酸度"), short: bi("Acidity", "酸度") },
  { id: "mineral", label: bi("Minerality", "礦物感"), short: bi("Mineral", "礦物") },
  { id: "oak", label: bi("Oak / toast", "橡木／烘烤"), short: bi("Oak", "橡木") },
  { id: "nutty", label: bi("Nutty / lees", "堅果／酒渣"), short: bi("Nutty", "堅果") },
  { id: "lift", label: bi("Citrus & floral lift", "柑橘與花香"), short: bi("Lift", "清新") },
  { id: "power", label: bi("Power", "力量"), short: bi("Power", "力量") },
  { id: "ageing", label: bi("Age-worthiness", "陳年潛力"), short: bi("Ageing", "陳年") },
];

export const burgundy = {
  id: "burgundy",
  title: bi("Burgundy, village by village", "勃根地，一村一味"),
  groups: [
    { id: "nuits", name: bi("Côte de Nuits", "夜丘") },
    { id: "beaune", name: bi("Côte de Beaune", "伯恩丘") },
  ],
  items: villages,
  grandsCrus,
  premiersCrus,
  sides: {
    reds: { label: bi("Reds", "紅酒"), axes: REDS_AXES, default: ["gevrey", "chambolle"],
      presets: [["gevrey", "chambolle"], ["pommard", "volnay"], ["vosne", "nuits"]] },
    whites: { label: bi("Whites", "白酒"), axes: WHITES_AXES, default: ["meursault", "puligny"],
      presets: [["meursault", "puligny"], ["puligny", "chassagne"]] },
  },
  crossSection: {
    bands: [
      { id: "hautes", label: bi("Hautes-Côtes · forest, limestone", "上坡 Hautes-Côtes · 森林、石灰岩") },
      { id: "pc-high", label: bi("Premier Cru", "一級園") },
      { id: "gc", label: bi("Grand Cru", "特級園") },
      { id: "pc-low", label: bi("Premier Cru", "一級園") },
      { id: "village", label: bi("Village", "村莊級") },
      { id: "regional", label: bi("Bourgogne", "地區級") },
    ],
    west: bi("West · hills", "西 · 丘陵"),
    east: bi("East · Saône plain", "東 · 索恩河平原"),
    callout: bi("Mid-slope wins: the best drainage, early sun and thin soils over limestone and marl. Below, the soil is deeper and wetter and the wines simpler.",
      "坡腰最佳：排水最好、日照早，石灰岩與泥灰岩上土壤薄。坡下土壤較深較濕，酒也較簡單。"),
    note: bi("Schematic, not to scale; real crus follow the rock, not a neat line.", "示意圖，非實際比例；真實的葡萄園等級依岩層而定，並非整齊的一條線。"),
  },
  sections: {
    slope: { kicker: bi("01 · The slope", "01 · 坡地"), title: bi("Read the slope, north to south", "由北到南，讀懂坡地"),
      takeaway: bi("Fourteen villages along one limestone slope; the best sites sit mid-slope.", "十四個村莊沿著同一道石灰岩坡地；最好的葡萄園位於坡腰。") },
    compare: { kicker: bi("02 · Compare villages", "02 · 村莊比較"), title: bi("Neighbours, different voices", "比鄰而居，各有其聲"),
      takeaway: bi("Pick two villages; the strip ranks where they differ most.", "選兩個村莊；差異條依差距大小排序。") },
    villages: { kicker: bi("03 · Village profiles", "03 · 村莊檔案"), title: bi("Before you order", "點酒之前"),
      takeaway: bi("Grands Crus, Premiers Crus, soils, label tips, producers and value picks.", "特級園、一級園、土壤、酒標解讀、酒莊與高CP值選擇。") },
  },
  ui: {
    "section.slope": bi("Slope", "坡地"),
    "section.compare": bi("Compare", "比較"),
    "section.villages": bi("Villages", "村莊"),
    "legend.hint": bi("Tap villages to focus", "點選村莊以聚焦"),
    "radar.pickA": bi("First village", "第一個村莊"),
    "radar.pickB": bi("Second village", "第二個村莊"),
    "radar.firstTwo": bi("Comparing the first two of {n} focused villages.", "比較聚焦中的前兩個村莊（共 {n} 個）。"),
    "chart.region": bi("Village", "村莊"),
    "detail.openProfile": bi("Open village profile →", "查看村莊檔案 →"),
    "lookup.label": bi("Find a village or vineyard", "查詢村莊或葡萄園"),
    "lookup.placeholder": bi("e.g. Amoureuses, Clos de Bèze, 香貝丹", "例如 Amoureuses、Clos de Bèze、香貝丹"),
    "lookup.none": bi("No match — try part of the name", "找不到，請輸入名稱的一部分"),
    "level.gc": bi("Grand Cru", "特級園"),
    "level.pc": bi("Premier Cru", "一級園"),
    "level.village": bi("Village", "村莊"),
    "known.red": bi("Red", "紅酒"),
    "known.white": bi("White", "白酒"),
    "known.both": bi("Red & white", "紅白皆有"),
    "slope.legend": bi("Known for:", "主要產："),
    "slope.shared": bi("shared", "共有"),
    "slope.crossLabel": bi("Hillside cross-section", "坡地剖面圖"),
    "side.label": bi("Compare", "比較"),
    "side.skip": bi("Not on this chart: {names}", "不在此比較中：{names}"),
  },
  caveat: bi("Scores are illustrative 1–5 heuristics for typical village wines, not measurements or ratings. Producer, plot and vintage often matter more than the village name.",
    "分數為典型村莊酒的 1–5 示意評分，非實測或評等。酒莊、地塊與年份往往比村名更重要。"),
};
```

Replace the commented list in `premiersCrus` with real `pc(...)` calls, one per name, in that order. Each needs a note. The `id` is built from the village plus a slugified name, for example `meursault-les-perrieres`. In a comment, add the Chinese for any name with a well-known gloss as `zh` (e.g. Les Amoureuses → 愛侶園); leave it out otherwise.

- [ ] **Step 4: Run the tests**

Run `npm run test:unit`. Expected: PASS. Note `guides.test.mjs` still lists only `[reds, whites]`; don't add Burgundy there, because it has no compass or colour chart.

- [ ] **Step 5: Assets, fingerprint, full suite, commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add data/burgundy.js data/burgundy-profiles.js sw.js tests/unit/data-burgundy.test.mjs
git commit -m "feat: Burgundy core data (14 villages, 32 Grands Crus, Premiers Crus, radar sides)"
```

- [ ] **Step 6 (controller): fact-check** the Grand Cru notes and every Premier Cru name, colour and note.

---

### Task 4: Village profiles A — Côte de Nuits (7)

**Files:**
- Create `data/profiles/burgundy/{gevrey,morey,chambolle,vougeot,vosne,nuits,aloxe}.js`, `tests/unit/data-burgundy-profiles.test.mjs`.
- Modify `data/burgundy-profiles.js` and `sw.js` (add the 7 files to ASSETS).

Aloxe-Corton is included here to balance the batch sizes.

**Profile shape.** Every text is `{ en, zh }` unless noted:

```js
export default {
  character: { en, zh },                       // 2–3 sentences
  site: { en, zh },                            // soil, aspect, altitude: what makes it taste like this
  labelTips: [ { term: "Gevrey-Chambertin", meaning: { en, zh } }, … ],   // ≥ 2
  drinkingWindow: { en, zh },                  // village / Premier Cru / Grand Cru
  producers: ["…", …],                         // ≥ 4 strings, starting points not a ranking
  value: [ { en, zh }, … ],                    // ≥ 2: cheaper ways into this village's style
  food: [ { en, zh }, … ],                     // ≥ 3
  notes: [ { en, zh } ],                       // optional
};
```

The Grand Cru and Premier Cru lists are **not** repeated here. The profile UI reads them from `burgundy.grandsCrus` and `burgundy.premiersCrus`.

- [ ] **Step 1: Write the failing test** (`tests/unit/data-burgundy-profiles.test.mjs`)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { burgundyProfiles as P } from "../../data/burgundy-profiles.js";

// Task 4 writes the first seven; Task 5 sets DONE to all 14.
const DONE = ["gevrey", "morey", "chambolle", "vougeot", "vosne", "nuits", "aloxe"];
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const text = (id) => JSON.stringify(P[id]);

test("profile keys are the finished villages", () => {
  assert.deepEqual(Object.keys(P).sort(), DONE.slice().sort());
});

for (const id of DONE) {
  test(`${id}: all profile fields present and bilingual`, () => {
    const p = P[id];
    assert.ok(isBi(p.character) && isBi(p.site) && isBi(p.drinkingWindow), "texts");
    assert.ok(p.labelTips.length >= 2 && p.labelTips.every((l) => typeof l.term === "string" && l.term.trim() && isBi(l.meaning)), "labelTips");
    assert.ok(p.producers.length >= 4 && p.producers.every((s) => typeof s === "string" && s.trim()), "producers");
    assert.ok(p.value.length >= 2 && p.value.every(isBi), "value");
    assert.ok(p.food.length >= 3 && p.food.every(isBi), "food");
    assert.ok(!p.notes || p.notes.every(isBi), "notes");
  });
}

// Required facts, spec §3.5.
const FACTS = {
  gevrey: [/Clos de Bèze/, /Chambertin/],
  morey: [/Clos de Tart/, /Lambrays/, /monopole/i],
  chambolle: [/Amoureuses/, /limestone/i],
  vougeot: [/50 ha/, /80/, /plot/i],
  vosne: [/Flagey/, /Échézeaux/],
  nuits: [/no Grand Cru/i, /Les Saint-Georges/],
  aloxe: [/only red Grand Cru/i, /Ladoix/, /Pernand/],
  beaune: [/Hospices/],
  pommard: [/Rugiens/, /Épenots/],
  volnay: [/Santenots/, /Meursault/],
  meursault: [/no Grand Cru/i, /Perrières/],
  puligny: [/Montrachet/, /Bâtard/],
  chassagne: [/Montrachet/, /red/i],
  santenay: [/value/i],
};
for (const id of DONE) {
  test(`${id}: required facts`, () => {
    for (const re of FACTS[id]) assert.match(text(id), re, `${id} ${re}`);
  });
}
```

Run `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: Write the 7 profiles** to the shape above, with the facts required by `FACTS` and these points:
  - **gevrey:**
    - Label tips: the village hyphenated its name with Chambertin in 1847. "Chambertin-Clos de Bèze may be sold as Chambertin, not the reverse."
    - Value: Marsannay, Fixin.
  - **morey:**
    - Clos de Tart is a monopole; Clos des Lambrays is a near-monopole.
    - Morey also makes a little white (Monts Luisants).
    - Value: village Morey itself.
  - **chambolle:**
    - Pale, active limestone with little clay gives the lacy style.
    - Les Amoureuses is priced like a Grand Cru.
    - Value: village Chambolle from good growers.
  - **vougeot:**
    - Clos de Vougeot is about 50 ha with around 80 owners.
    - The upper plot near the château is generally the finest, the lower plot by the road less so.
    - The village also has white Premier Cru (Le Clos Blanc).
  - **vosne:**
    - Échézeaux and Grands-Échézeaux lie in Flagey-Échézeaux; village-level Flagey wine is sold as Vosne-Romanée.
    - Producers include DRC, Leroy, Liger-Belair, Méo-Camuzet, Grivot, Rouget, Arnoux-Lachaux.
  - **nuits:**
    - It has no Grand Cru; Les Saint-Georges is the candidate most often named for promotion.
    - The north side (towards Vosne) is silkier; the south side (Les Saint-Georges, Vaucrains) is firmer.
  - **aloxe:**
    - The hill of Corton is shared with Ladoix and Pernand-Vergelesses.
    - Corton is the Côte de Beaune's only red Grand Cru, usually sold with a climat name (Corton-Bressandes, Clos du Roi …).
    - Value: Pernand-Vergelesses and Ladoix whites and reds.

  Then make `data/burgundy-profiles.js` import these 7 (kebab-case ids, camelCase import names) and export them in `burgundyProfiles`.

- [ ] **Step 3: Run the tests**

Run `npm run test:unit`. Expected: PASS.

- [ ] **Step 4: Assets, fingerprint, full suite, commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add data sw.js tests/unit/data-burgundy-profiles.test.mjs
git commit -m "content: Burgundy village profiles — Côte de Nuits and Corton"
```

- [ ] **Step 5 (controller): fact-check.**

---

### Task 5: Village profiles B — Côte de Beaune (7)

Same shape and rules as Task 4.

**Files:**
- Create `data/profiles/burgundy/{beaune,pommard,volnay,meursault,puligny,chassagne,santenay}.js`.
- Modify `data/burgundy-profiles.js` (add the 7), `sw.js` (ASSETS), and `tests/unit/data-burgundy-profiles.test.mjs`: set `const DONE = ["gevrey", "morey", "chambolle", "vougeot", "vosne", "nuits", "aloxe", "beaune", "pommard", "volnay", "meursault", "puligny", "chassagne", "santenay"];`.

- [ ] **Step 1:** Edit `DONE` as above. Run `npm run test:unit`. Expected: FAIL.
- [ ] **Step 2:** Write the 7 profiles, with these points:
  - **beaune:**
    - The Hospices de Beaune charity auction (third Sunday of November).
    - The big merchant houses (Bouchard, Drouhin, Jadot, Latour).
    - Clos des Mouches comes in red and white.
    - Value: Savigny-lès-Beaune, Chorey-lès-Beaune.
  - **pommard:**
    - Les Rugiens (red, iron-rich soil, the most powerful) and Les Épenots (more elegant) are the two top Premiers Crus.
    - Clos des Épeneaux is a Comte Armand monopole.
    - Value: Monthelie, Auxey-Duresses reds.
  - **volnay:**
    - Santenots lies in Meursault; its reds are sold as Volnay (Santenots), its whites as Meursault.
    - Producers include Lafarge, d'Angerville, de Montille, Pousse d'Or.
    - Value: Monthelie.
  - **meursault:**
    - No Grand Cru; Les Perrières, Les Genevrières and Les Charmes are the classic trio.
    - A little red is made.
    - Producers include Coche-Dury, Roulot, Comtes Lafon, Pierre-Yves Colin-Morey (and others).
    - Value: Auxey-Duresses, Saint-Romain whites.
  - **puligny:**
    - The Montrachet and Bâtard-Montrachet Grands Crus are shared with Chassagne.
    - The high water table means few cellars.
    - Producers include Leflaive, Sauzet, Carillon.
    - Value: Saint-Aubin.
  - **chassagne:**
    - Shares Montrachet and Bâtard-Montrachet with Puligny, and has Criots-Bâtard.
    - Historically more red than white; the reds (Morgeot) are often good value.
    - Producers include Ramonet, Colin, Gagnard, Morey.
  - **santenay:**
    - The southern end of the Côte de Beaune; firm, earthy reds offering value.
    - Maranges lies just beyond.
- [ ] **Step 3:** Run `npm run test:unit`. Expected: PASS.
- [ ] **Step 4:** Fingerprint, run the full suite, then commit:

  ```bash
  npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
  git add data sw.js tests/unit/data-burgundy-profiles.test.mjs
  git commit -m "content: Burgundy village profiles — Côte de Beaune"
  ```
- [ ] **Step 5 (controller):** fact-check.

---
### Task 6: Burgundy page shell, cross-section, live tab

**Files:**
- Create: `js/views/villages.js`, `js/charts/crosssection.js`, `tests/e2e/burgundy-shell.spec.mjs`, `tests/unit/tokens.test.mjs`
- Modify: `js/app.js`, `index.html`, `data/ui-strings.js` (`soon.body`), `css/tokens.css`, `css/charts.css`, `css/layout.css`, `sw.js`
- Modify: `tests/e2e/shell.spec.mjs` ("unbuilt tabs" now uses the Log tab)

- [ ] **Step 1: Failing tests**

`tests/unit/tokens.test.mjs` checks that the Burgundy wine-colour dots and the radar role colours have at least 3:1 contrast against the paper, in both light and dark mode:

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../css/tokens.css", import.meta.url), "utf8");
const lum = (hex) => {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const block = (re) => css.match(re)?.[1] ?? "";
const val = (src, name) => src.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

test("Burgundy tokens reach 3:1 against the paper in light and dark", () => {
  const light = block(/:root\[data-guide="burgundy"\]\s*\{([^}]*)\}/);
  const dark = block(/@media \(prefers-color-scheme: dark\)\s*\{\s*:root\[data-guide="burgundy"\]\s*\{([^}]*)\}/);
  for (const name of ["--wine-red", "--wine-white", "--c-role-a", "--c-role-b"]) {
    assert.ok(contrast(val(light, name), "#F6F1E7") >= 3, `light ${name}`);
    assert.ok(contrast(val(dark, name), "#17130F") >= 3, `dark ${name}`);
  }
});
```

`tests/e2e/burgundy-shell.spec.mjs`:

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("Burgundy tab is live with three sections", async ({ page }) => {
  await expect(page.locator(".guide-title")).toHaveText("Burgundy, village by village");
  await expect(page.locator(".tabbar [data-tab='burgundy']")).toHaveAttribute("aria-current", "page");
  await expect(page.locator("html")).toHaveAttribute("data-guide", "burgundy");
  await expect(page.locator(".section > h2")).toHaveText(["Read the slope, north to south", "Neighbours, different voices", "Before you order"]);
  await expect(page.locator(".section-tabs a")).toHaveText(["Slope", "Compare", "Villages"]);
  await expect(page.locator("footer.caveat")).toContainText("illustrative");
});

test("the cross-section names the six bands and explains mid-slope", async ({ page }) => {
  const cs = page.locator("#slope .crosssection");
  await expect(cs.locator("text.band")).toHaveText(["Hautes-Côtes · forest, limestone", "Premier Cru", "Grand Cru", "Premier Cru", "Village", "Bourgogne"]);
  await expect(cs.locator("text.band.is-gc")).toHaveCount(1);
  await expect(cs.locator("svg")).toHaveAttribute("role", "img");
  await expect(cs.locator("svg")).toHaveAttribute("aria-label", /Grand Cru/);
  await expect(cs.locator(".callout")).toContainText("Mid-slope wins");
});

test("cross-section labels never overlap and stay on screen (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const bad = await page.locator("#slope .crosssection svg").evaluate((svg, vw) => {
        const r = [...svg.querySelectorAll("text")].map((t) => ({ t: t.textContent, b: t.getBoundingClientRect() }));
        const out = r.filter(({ b }) => b.left < -1 || b.right > vw + 1).map(({ t }) => `off: ${t}`);
        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
          const a = r[i].b, b = r[j].b;
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${r[i].t} × ${r[j].t}`);
        }
        return out;
      }, width);
      expect(bad, `${lang} ${width}`).toEqual([]);
    }
  }
});

test("中文 mode", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".guide-title")).toHaveText("勃根地，一村一味");
  await expect(page.locator(".section-tabs a")).toHaveText(["坡地", "比較", "村莊"]);
  await expect(page.locator("#slope .crosssection text.band.is-gc")).toHaveText("特級園");
});

test("Burgundy focus is its own", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo");
  await page.locator(".tabbar [data-tab='burgundy']").click();
  await expect(page).toHaveURL(/#\/burgundy$/);
  await expect(page.locator(".focus-bar")).toBeHidden();
});
```

In `tests/e2e/shell.spec.mjs`, the test "unbuilt tabs show Coming soon" now clicks `data-tab='log'` and expects `/#\/log/`.

Run: `npm run test:unit; npx playwright test tests/e2e/burgundy-shell.spec.mjs tests/e2e/shell.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Tokens.** Append this to `css/tokens.css`:

```css
/* Burgundy: wine-colour dots (red / white village) and radar role colours (first / second
   village; reuses the validated Barolo/Bordeaux pair). Scoped by <html data-guide="burgundy">. */
:root[data-guide="burgundy"] {
  --wine-red: #9b2f3b; --wine-white: #9a7614; --c-role-a: #b06061; --c-role-b: #295796;
}
@media (prefers-color-scheme: dark) {
  :root[data-guide="burgundy"] {
    --wine-red: #c25a63; --wine-white: #b8932a; --c-role-a: #bb6660; --c-role-b: #567ae0;
  }
}
```

- [ ] **Step 3: `js/charts/crosssection.js`**

```js
import { svg, html, clear } from "../svg.js";

// Schematic east-facing hillside (west left, east right): where each level of vineyard sits.
// Not to scale. Points chosen so every band label sits just above the slope line.
const PTS = [[0, 30], [50, 32], [100, 46], [135, 62], [160, 76], [185, 90], [230, 112], [280, 130], [320, 140], [360, 144]];
const LABEL = {
  hautes: [8, 18, "start"], "pc-high": [100, 36, "middle"], gc: [160, 64, "middle"],
  "pc-low": [222, 100, "middle"], village: [276, 118, "middle"], regional: [356, 134, "end"],
};

// Catmull-Rom through the points, as cubic Béziers.
function smooth(pts) {
  const r = (n) => Math.round(n * 10) / 10;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${r(p1[0] + (p2[0] - p0[0]) / 6)} ${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)} ${r(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

export function renderCrossSection(container, guide, { i18n }) {
  const root = html("div", { class: "chart crosssection" });
  container.append(root);
  const cs = guide.crossSection;
  const line = smooth(PTS);

  function draw() {
    const bands = cs.bands.map((b) => i18n.t(b.label));
    const plot = svg("svg", { viewBox: "0 0 360 176", role: "img",
      "aria-label": `${i18n.ui("slope.crossLabel")}: ${bands.join(" → ")}. ${i18n.t(cs.callout)}` }, [
      svg("path", { class: "hill", d: `${line} L360 176 L0 176 Z` }),
      svg("path", { class: "slope", d: line }),
      svg("path", { class: "slope-gc", d: smooth(PTS.slice(3, 6)) }),
      ...cs.bands.map((b) => {
        const [x, y, anchor] = LABEL[b.id];
        return svg("text", { class: `band${b.id === "gc" ? " is-gc" : ""}`, x, y, "text-anchor": anchor, text: i18n.t(b.label) });
      }),
      svg("text", { class: "axis-lbl", x: 4, y: 170, text: i18n.t(cs.west) }),
      svg("text", { class: "axis-lbl", x: 356, y: 170, "text-anchor": "end", text: i18n.t(cs.east) }),
    ]);
    clear(root).append(plot, html("p", { class: "callout", text: i18n.t(cs.callout) }), html("p", { class: "note", text: i18n.t(cs.note) }));
  }

  draw();
  return { update: () => {}, onLang: draw };
}
```

CSS, appended to `css/charts.css`:

```css
/* Burgundy cross-section */
.crosssection .hill { fill: var(--paper-2); }
.crosssection .slope { fill: none; stroke: var(--ink); stroke-width: 1.2; }
.crosssection .slope-gc { fill: none; stroke: var(--accent); stroke-width: 4; stroke-linecap: round; }
.crosssection .band { font: 10px var(--sans); fill: var(--ink-2); }
.crosssection .band.is-gc { font-weight: 700; fill: var(--accent); letter-spacing: .06em; text-transform: uppercase; }
:lang(zh) .crosssection .band.is-gc { letter-spacing: 0; }
@media (min-width: 700px) { .crosssection > svg { max-width: 560px; margin-inline: auto; } }
```

- [ ] **Step 4: `js/views/villages.js` (shell).** Tasks 7–10 add sections to it.

The shell deliberately mirrors `js/views/guide.js` (title, section tabs, focus bar, detail card, scroll-spy, caveat), so the round 1–2 view stays untouched.

```js
import { html, clear } from "../svg.js";
import { guideI18n } from "../i18n.js";
import { renderFocusBar } from "../ui/focusbar.js";
import { createDetail } from "../ui/detail.js";
import { renderCrossSection } from "../charts/crosssection.js";

const SECTION_IDS = ["slope", "compare", "villages"];

// The Burgundy village deep dive (round 3).
export function renderVillages(root, guide, { i18n: baseI18n, focus }) {
  const i18n = guideI18n(baseI18n, guide);
  const docEl = document.documentElement;
  docEl.dataset.guide = guide.id;
  clear(root);
  const parts = [];
  const textNodes = [];
  const bindText = (node, get) => { textNodes.push([node, get]); node.textContent = get(); return node; };
  const safe = (label, fn) => { try { const p = fn(); if (p) parts.push(p); return p; } catch (err) { console.error(`${label} render error:`, err); return null; } };

  const view = html("div", { class: "guide villages" });
  root.append(view);
  view.append(bindText(html("h1", { class: "guide-title" }), () => i18n.t(guide.title)));
  const lookupSlot = html("div", { class: "lookup-slot" });   // Task 10
  view.append(lookupSlot);

  const tabs = html("nav", { class: "section-tabs" });
  tabs.setAttribute("aria-label", i18n.ui("sections.label"));
  SECTION_IDS.forEach((id) => tabs.append(bindText(
    html("a", { href: `#/${guide.id}/${id}`, "data-section": id, "aria-current": "false" }), () => i18n.ui(`section.${id}`))));
  view.append(tabs);

  safe("FocusBar", () => renderFocusBar(view, guide.items, { i18n, focus }));
  let profiles = null;   // Task 9
  const detail = createDetail(document.body, guide.items, {
    i18n, guideId: guide.id, profileSection: "villages", onOpenProfile: (id) => profiles?.open(id),
  });
  parts.push(detail);

  const sec = {};
  for (const id of SECTION_IDS) {
    const meta = guide.sections[id];
    const s = html("section", { class: "section", id, "aria-labelledby": `${id}-title` });
    s.append(
      bindText(html("p", { class: "kicker" }), () => i18n.t(meta.kicker)),
      bindText(html("h2", { id: `${id}-title` }), () => i18n.t(meta.title)),
      bindText(html("p", { class: "takeaway" }), () => i18n.t(meta.takeaway))
    );
    sec[id] = s;
    view.append(s);
  }

  safe("CrossSection", () => renderCrossSection(sec.slope, guide, { i18n }));

  root.append(bindText(html("footer", { class: "caveat" }), () => i18n.t(guide.caveat)));

  const offFocus = focus.onFocusChange(() => parts.forEach((p) => {
    try { p.update?.(); } catch (err) { console.error("Part update error:", err); }
  }));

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
      parts.forEach((p) => { try { (p.onLang ?? p.update)?.(); } catch (err) { console.error("Part update error:", err); } });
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

`createDetail` doesn't accept `profileSection` until Task 7, so the open-profile link points at `#/burgundy/regions` until then. That's harmless here.

- [ ] **Step 5: Wire the Burgundy guide into the app**

`js/app.js`:
1. Add `import { burgundy } from "../data/burgundy.js";` and `import { renderVillages } from "./views/villages.js";`.
2. `const GUIDES = { reds, whites, burgundy };`
3. Replace the `VIEWS` block with:

```js
// Guide entries come last so they replace a "soon" placeholder once a guide exists.
// Burgundy has its own page; every other guide uses the generic guide view.
const RENDER = { burgundy: renderVillages };
const VIEWS = {
  reds: renderSoon, whites: renderSoon, burgundy: renderSoon, log: renderSoon,
  ...Object.fromEntries(Object.entries(GUIDES).map(([tab, g]) => [tab, (root, ctx) => (RENDER[tab] ?? renderGuide)(root, g, ctx)])),
};
```

`index.html`:
- The Burgundy tab becomes `<a href="#/burgundy" data-tab="burgundy"><span class="tab-mark" aria-hidden="true">●</span><span class="tab-label" data-i18n="tab.burgundy">Burgundy</span></a>`.
- The meta description becomes `A field guide to Old World wines: red and white style maps, Burgundy's Côte d'Or village by village, sensory radars, aromas and profiles.`

`data/ui-strings.js`: `"soon.body": { en: "This guide is being written. The Reds, Whites and Burgundy guides are ready now.", zh: "此指南撰寫中，紅酒、白酒與勃根地指南已可使用。" },`

`sw.js` ASSETS: add `"js/views/villages.js"` after `"js/views/guide.js"`, and `"js/charts/crosssection.js"` after `"js/charts/swatches.js"`.

- [ ] **Step 6: Run everything; take screenshots**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`. Expected: all pass, including both sets of baselines.

Screenshot `#slope` at 375 px in light and dark, and Read both.

- [ ] **Step 7: Commit**

```bash
git add -A js css data index.html sw.js tests
git commit -m "feat: Burgundy tab live — page shell and hillside cross-section"
```

---

### Task 7: The metro line, Grand Cru chips, and village/cru detail cards

**Files:**
- Create: `js/charts/slopeline.js`, `tests/e2e/burgundy-slope.spec.mjs`
- Modify: `js/ui/detail.js`, `js/views/villages.js`, `css/layout.css`, `sw.js` (ASSETS: `"js/charts/slopeline.js"` after `"js/charts/crosssection.js"`)

- [ ] **Step 1: Failing tests** (`tests/e2e/burgundy-slope.spec.mjs`)

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const station = (page, id) => page.locator(`#slope .station[data-village='${id}']`);

test("14 stations north → south under two side headings", async ({ page }) => {
  await expect(page.locator("#slope .slope-side")).toHaveText(["Côte de Nuits", "Côte de Beaune"]);
  await expect(page.locator("#slope .station .vname")).toHaveText(["Gevrey-Chambertin", "Morey-Saint-Denis", "Chambolle-Musigny",
    "Vougeot", "Vosne-Romanée", "Nuits-Saint-Georges", "Aloxe-Corton", "Beaune", "Pommard", "Volnay", "Meursault",
    "Puligny-Montrachet", "Chassagne-Montrachet", "Santenay"]);
  await expect(station(page, "chambolle").locator(".station-char")).toHaveText("Lace and perfume");
  await expect(station(page, "meursault").locator(".wine-dot")).toHaveClass(/is-white/);
  await expect(station(page, "aloxe").locator(".wine-dot")).toHaveClass(/is-both/);
  await expect(page.locator("#slope .slope-legend")).toContainText("Known for:");
});

test("all 32 Grands Crus appear; shared ones at both villages", async ({ page }) => {
  await expect(page.locator("#slope .gc-chip")).toHaveCount(35);
  await expect(new Set(await page.locator("#slope .gc-chip").evaluateAll((ns) => ns.map((n) => n.dataset.gc))).size).toBe(32);
  await expect(station(page, "gevrey").locator(".gc-chip")).toHaveCount(9);
  await expect(station(page, "nuits").locator(".gc-chip")).toHaveCount(0);
  for (const v of ["puligny", "chassagne"]) {
    await expect(station(page, v).locator(".gc-chip[data-gc='montrachet'] .shared")).toHaveText("shared");
  }
  await expect(station(page, "morey").locator(".gc-chip[data-gc='bonnes-mares'] .shared")).toHaveCount(1);
});

test("a Grand Cru chip opens its card; Open profile targets the village", async ({ page }) => {
  await station(page, "gevrey").locator(".gc-chip[data-gc='chambertin-clos-de-beze']").click();
  await expect(page.locator(".detail h3")).toHaveText("Chambertin-Clos de Bèze");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Grand Cru · Gevrey-Chambertin · Red");
  await expect(page.locator(".detail .open-profile")).toHaveAttribute("href", "#/burgundy/villages");
});

test("a shared Grand Cru names both villages", async ({ page }) => {
  await station(page, "chassagne").locator(".gc-chip[data-gc='batard-montrachet']").click();
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Grand Cru · Puligny-Montrachet / Chassagne-Montrachet · White");
});

test("a station opens the village card; Escape returns focus to it", async ({ page }) => {
  const btn = station(page, "volnay").locator(".station-name");
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".detail h3")).toHaveText("Volnay");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Village · Red");
  await expect(page.locator(".detail")).toContainText("Pommard's neighbour");
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("station:volnay");
});

test("chips focus villages and fade the other stations", async ({ page }) => {
  await page.locator("#slope .chips [data-region='gevrey']").click();
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(13);
  await expect(page).toHaveURL(/focus=gevrey/);
  await page.locator("#slope .group-chip[data-group='beaune']").click();
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(5);
});

test("中文: village and Grand Cru glosses", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(station(page, "gevrey").locator(".station-name .zh-name")).toHaveText("哲維瑞-香貝丹");
  await expect(station(page, "gevrey").locator(".gc-chip[data-gc='chambertin'] .zh-name")).toHaveText("香貝丹");
  await expect(page.locator("#slope .slope-side").first()).toHaveText("夜丘");
});
```

Run: `npx playwright test tests/e2e/burgundy-slope.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Detail card — optional `describe` and `profileSection`** (`js/ui/detail.js`)

The signature becomes:

```js
export function createDetail(container, items, { i18n, guideId, onOpenProfile, describe = null, profileSection = "regions" }) {
```

In `draw()`, immediately after `card.hidden = false;`, insert:

```js
    // A guide can describe its own entries (Burgundy: villages, Grands Crus, Premiers Crus).
    // describe(key, i18n) → { title, kicker?, lines: [string], profileId? }
    if (describe) {
      const d = describe(state.id, i18n);
      closeBtn = html("button", { type: "button", class: "close", "aria-label": i18n.ui("detail.close"), onclick: () => close(), text: "✕" });
      clear(card).append(...[
        closeBtn,
        d.kicker ? html("p", { class: "kicker detail-kicker", text: d.kicker }) : null,
        html("h3", { id: "detail-title", text: d.title }),
        ...d.lines.map((t, i) => html("p", { class: i === 0 ? "persona" : null, text: t })),
        state.extra ? html("p", { class: "extra", text: i18n.t(state.extra) }) : null,
        d.profileId ? html("a", { class: "open-profile", href: `#/${guideId}/${profileSection}`,
          onclick: (e) => { e.preventDefault(); close({ restore: false }); onOpenProfile(d.profileId); },
          text: i18n.ui("detail.openProfile") }) : null,
      ].filter(Boolean));
      return;
    }
```

In the existing (default) branch, change the link's `href` from `` `#/${guideId}/regions` `` to `` `#/${guideId}/${profileSection}` ``. Nothing else changes; Reds and Whites pass neither option.

`.filter(Boolean)` is required: DOM `append(null)` prints the text "null" (a round 1 bug).

- [ ] **Step 3: `js/charts/slopeline.js`**

```js
import { html, clear } from "../svg.js";
import { withFocusKept } from "../ui/keepfocus.js";

// North → south "metro line": one <ol> per side (Côte de Nuits, Côte de Beaune).
// Station name and Grand Cru chips open the detail card via onOpen(key).
export function renderSlopeLine(container, guide, { i18n, focus, onOpen }) {
  const root = html("div", { class: "slopeline" });
  container.append(root);
  const gcsOf = (id) => guide.grandsCrus.filter((g) => g.villages.includes(id));

  function station(v, lang) {
    const gcs = gcsOf(v.id);
    return html("li", { class: `station${focus.isShown(v.id) ? "" : " is-faded"}`, id: `station-${v.id}`, "data-village": v.id }, [
      html("span", { class: `wine-dot is-${v.known}`, "aria-hidden": "true" }),
      html("button", { type: "button", class: "station-name", "data-key": `station:${v.id}`, onclick: () => onOpen(`village:${v.id}:${v.id}`) }, [
        html("span", { class: "vname", text: v.name }),
        lang === "zh" ? html("span", { class: "zh-name", lang: "zh-Hant-TW", text: v.zhName }) : null,
        html("span", { class: "visually-hidden", text: ` · ${i18n.ui(`known.${v.known}`)}` }),
      ]),
      html("p", { class: "station-char", text: i18n.t(v.character) }),
      gcs.length ? html("ul", { class: "gc-chips", "aria-label": i18n.ui("level.gc") }, gcs.map((g) => html("li", {}, [
        html("button", { type: "button", class: "chip gc-chip", "data-gc": g.id, "data-key": `gc:${g.id}:${v.id}`, onclick: () => onOpen(`gc:${g.id}:${v.id}`) }, [
          html("span", { class: "name", text: g.name }),
          lang === "zh" && g.zh ? html("span", { class: "zh-name", lang: "zh-Hant-TW", text: g.zh }) : null,
          g.villages.length > 1 ? html("span", { class: "shared", text: i18n.ui("slope.shared") }) : null,
        ]),
      ]))) : null,
    ]);
  }

  function draw() {
    const lang = i18n.getLang();
    withFocusKept(root, () => {
      const legend = html("p", { class: "slope-legend" }, [
        html("span", { text: i18n.ui("slope.legend") }),
        ...["red", "white", "both"].map((k) => html("span", { class: "legend-item" }, [
          html("span", { class: `wine-dot is-${k}`, "aria-hidden": "true" }), i18n.ui(`known.${k}`)])),
      ]);
      clear(root).append(legend, ...guide.groups.flatMap((g) => [
        html("h3", { class: "slope-side", text: i18n.t(g.name) }),
        html("ol", { class: `slope-line${focus.isActive() ? " is-focusing" : ""}` },
          guide.items.filter((v) => v.group === g.id).map((v) => station(v, lang))),
      ]));
    });
  }

  draw();
  return { update: draw };
}
```

- [ ] **Step 4: Use it in `js/views/villages.js`**

1. Add imports: `import { renderSlopeLine } from "../charts/slopeline.js";` and `import { renderChips } from "../ui/chips.js";`.
2. Before `createDetail(...)`, add the describer:

```js
  const vById = Object.fromEntries(guide.items.map((v) => [v.id, v]));
  const gcById = Object.fromEntries(guide.grandsCrus.map((g) => [g.id, g]));
  const pcById = Object.fromEntries(guide.premiersCrus.map((p) => [p.id, p]));
  // Keys: "village:<id>:<id>", "gc:<id>:<village>", "pc:<id>:<village>" (same as search entry keys).
  function describe(key, i18n) {
    const [kind, id, vid] = key.split(":");
    const zhOf = (name, zh) => (i18n.getLang() === "zh" && zh ? `${name}（${zh}）` : name);
    if (kind === "gc") {
      const g = gcById[id];
      return { title: zhOf(g.name, g.zh), kicker: `${i18n.ui("level.gc")} · ${g.villages.map((x) => vById[x].name).join(" / ")} · ${i18n.ui(`known.${g.colour}`)}`,
        lines: [i18n.t(g.note)], profileId: vid ?? g.villages[0] };
    }
    if (kind === "pc") {
      const p = pcById[id];
      return { title: zhOf(p.name, p.zh), kicker: `${i18n.ui("level.pc")} · ${vById[p.village].name} · ${i18n.ui(`known.${p.colour}`)}`,
        lines: [i18n.t(p.note)], profileId: p.village };
    }
    const v = vById[id];
    return { title: zhOf(v.name, v.zhName), kicker: `${i18n.ui("level.village")} · ${i18n.ui(`known.${v.known}`)}`,
      lines: [i18n.t(v.character), i18n.t(v.summary)], profileId: v.id };
  }
```

3. Pass `describe` to `createDetail(...)`: `{ i18n, guideId: guide.id, profileSection: "villages", describe, onOpenProfile: (id) => profiles?.open(id) }`.
4. After the cross-section line, add:

```js
  safe("SlopeLine", () => renderSlopeLine(sec.slope, guide, { i18n, focus, onOpen: (key) => detail.open(key) }));
  safe("Chips", () => renderChips(sec.slope, guide, { i18n, focus }));
```

- [ ] **Step 5: CSS** (append to `css/layout.css`)

```css
/* Burgundy metro line */
.slope-legend { display: flex; flex-wrap: wrap; gap: var(--s2) var(--s3); align-items: center; font-size: var(--fs-small); color: var(--ink-2); margin: var(--s4) 0; }
.legend-item { display: inline-flex; align-items: center; gap: 6px; }
.wine-dot { display: inline-block; width: 12px; height: 12px; border-radius: 50%; flex: none; }
.wine-dot.is-red { background: var(--wine-red); }
.wine-dot.is-white { background: var(--wine-white); }
.wine-dot.is-both { background: linear-gradient(90deg, var(--wine-red) 50%, var(--wine-white) 50%); }
.slope-side { font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--ink-3); margin: var(--s5) 0 var(--s2); }
.slope-line { list-style: none; margin: 0; padding: 0 0 0 26px; position: relative; }
.slope-line::before { content: ""; position: absolute; left: 9px; top: 8px; bottom: 8px; width: 2px; background: var(--ink); }
.station { position: relative; padding: 0 0 var(--s4); }
.station > .wine-dot { position: absolute; left: -23px; top: 16px; box-shadow: 0 0 0 2px var(--paper), 0 0 0 3px var(--ink); }
.station-name { min-height: var(--tap); display: inline-flex; flex-wrap: wrap; align-items: baseline; gap: 0 var(--s2); background: none; border: 0; padding: 0; cursor: pointer; text-align: left; color: var(--ink); }
.station-name .vname { font: 600 1.125rem/1.2 var(--serif); }
.station-name .zh-name { font-size: var(--fs-small); color: var(--ink-3); }
.station-char { margin: 0 0 var(--s2); font: italic var(--fs-small)/1.35 var(--serif); color: var(--ink-2); }
.gc-chips { display: flex; flex-wrap: wrap; gap: var(--s2); list-style: none; margin: 0; padding: 0; }
.gc-chip .zh-name { color: var(--ink-3); font-size: 0.75rem; }
.gc-chip .shared { font: 600 0.625rem/1 var(--sans); letter-spacing: .08em; text-transform: uppercase; color: var(--ink-3); }
.slope-line.is-focusing .station.is-faded { opacity: .38; }
.detail .detail-kicker { margin: 0 0 var(--s1); }
```

- [ ] **Step 6: Run everything; take screenshots**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`. Expected: all pass.

Screenshot `#slope` at 320 px (EN and ZH) and 375 px dark, and Read them. Stations must read as a line, the chips must wrap cleanly, and the dots must be visible in dark mode.

- [ ] **Step 7: Commit**

```bash
git add -A js css sw.js tests
git commit -m "feat: Côte d'Or metro line with Grand Cru chips and village/cru cards"
```

---
### Task 8: Compare villages — Reds | Whites switch and a role-coloured radar

**Files:**
- Create: `js/sides.js`, `tests/unit/sides.test.mjs`, `tests/e2e/burgundy-compare.spec.mjs`
- Modify: `js/charts/radar.js`, `js/charts/diffstrip.js`, `js/views/villages.js`, `css/layout.css`, `sw.js` (ASSETS: add `"js/sides.js"` after `"js/search.js"`)

- [ ] **Step 1: Failing unit test** (`tests/unit/sides.test.mjs`)

```js
import { test } from "node:test";
import assert from "node:assert/strict";
import { sideView, readSide, sideHash } from "../../js/sides.js";
import { burgundy } from "../../data/burgundy.js";

test("sideView: per-side items, axes, presets, default, role colours", () => {
  const w = sideView(burgundy, "whites");
  assert.deepEqual(w.items.map((x) => x.id), ["aloxe", "beaune", "meursault", "puligny", "chassagne"]);
  assert.deepEqual(w.items.find((x) => x.id === "meursault").radar, [5, 3, 3, 4, 5, 2, 4, 4]);
  assert.deepEqual(w.groups.map((g) => g.id), ["beaune"]);
  assert.equal(w.radarAxes[0].id, "richness");
  assert.deepEqual(w.radarDefault, ["meursault", "puligny"]);
  assert.equal(w.radarRoles, true);
  const r = sideView(burgundy, "reds");
  assert.equal(r.items.length, 12);
  assert.deepEqual(r.groups.map((g) => g.id), ["nuits", "beaune"]);
  assert.deepEqual(r.items.find((x) => x.id === "aloxe").radar, [4, 4, 2, 3, 4, 2, 3, 4]);
});

test("readSide: URL wins, then storage, else reds", () => {
  const store = (v) => ({ getItem: () => v });
  assert.equal(readSide("#/burgundy?side=whites", store(null)), "whites");
  assert.equal(readSide("#/burgundy?side=reds", store("whites")), "reds");
  assert.equal(readSide("#/burgundy", store("whites")), "whites");
  assert.equal(readSide("#/burgundy?side=rose", store("junk")), "reds");
  assert.equal(readSide("#/burgundy", { getItem() { throw new Error("blocked"); } }), "reds");
});

test("sideHash keeps focus commas and other params; reds drops the param", () => {
  assert.equal(sideHash("#/burgundy/compare?focus=meursault,puligny", "whites"), "#/burgundy/compare?side=whites&focus=meursault,puligny");
  assert.equal(sideHash("#/burgundy?side=whites&focus=gevrey", "reds"), "#/burgundy?focus=gevrey");
  assert.equal(sideHash("#/burgundy", "reds"), "#/burgundy");
});
```

Run: `npm run test:unit`. Expected: FAIL.

- [ ] **Step 2: `js/sides.js`**

```js
// Burgundy's Reds | Whites radar: a per-side view of the guide plus URL/storage helpers.

export const SIDE_KEY = "wfg.side.burgundy";

// The radar's data contract (items with one radar vector, groups, axes, presets, default),
// coloured by role (first / second village), not by item.
export function sideView(guide, side) {
  const s = guide.sides[side];
  const items = guide.items.filter((v) => v.radar[side]).map((v) => ({ ...v, radar: v.radar[side] }));
  return {
    id: guide.id,
    items,
    groups: guide.groups.filter((g) => items.some((v) => v.group === g.id)),
    radarAxes: s.axes,
    radarPresets: s.presets,
    radarDefault: s.default,
    radarRoles: true,
  };
}

export function readSide(hash, storage) {
  const q = new URLSearchParams(String(hash).split("?")[1] || "").get("side");
  if (q === "whites" || q === "reds") return q;
  try { return storage?.getItem(SIDE_KEY) === "whites" ? "whites" : "reds"; } catch { return "reds"; }
}

// New hash with side set (whites) or removed (reds). Focus stays last and unencoded,
// matching js/app.js writeUrl().
export function sideHash(hash, side) {
  const [path, query = ""] = String(hash).split("?");
  const params = new URLSearchParams(query);
  const focus = params.get("focus");
  params.delete("focus");
  params.delete("side");
  if (side === "whites") params.set("side", "whites");
  const parts = [params.toString(), focus ? `focus=${focus}` : ""].filter(Boolean);
  return parts.length ? `${path}?${parts.join("&")}` : path;
}
```

`params.set` appends at the end, which gives `side=whites` and then focus, as the test expects.

Run: `npm run test:unit`. Expected: PASS.

- [ ] **Step 3: Role colours in the radar** (`js/charts/radar.js`, `js/charts/diffstrip.js`)

radar.js changes:

1. After `let showTable = false;`, add:

   ```js
     // Burgundy colours the pair by role (first / second village): 12 villages can't each
     // have a colour-blind-safe hue. Reds and Whites colour by region group.
     const colourOf = (it, role) => (data.radarRoles ? `var(--c-role-${role})` : `var(--c-${it.group})`);
   ```

2. Replace every `` `var(--c-${a.group})` `` with `colourOf(a, "a")`, and every `` `var(--c-${b.group})` `` with `colourOf(b, "b")`, in vertices, shapes and title spans. For example, `` style: `--c: var(--c-${a.group})` `` becomes `` style: `--c: ${colourOf(a, "a")}` ``, and `` style: `color: var(--c-${a.group})` `` becomes `` style: `color: ${colourOf(a, "a")}` ``.

3. In the title, replace both conditions `a.group === b.group` with `marked`, defined just above the title as `const marked = data.radarRoles || a.group === b.group;`.

4. Pass the colours to the strip:

   ```js
   diffStrip({ rows, a, b, colourA: colourOf(a, "a"), colourB: colourOf(b, "b"), axisLabel, i18n, showTable, onToggleTable: … })
   ```

diffstrip.js: the signature gains `colourA, colourB`. Then:
- The dots use `` style: `--c: ${colourA ?? `var(--c-${a.group})`}` `` and `` style: `--c: ${colourB ?? `var(--c-${b.group})`}` ``.

For Reds and Whites the output is byte-identical, so the baselines must still pass.

- [ ] **Step 4: Failing browser tests** (`tests/e2e/burgundy-compare.spec.mjs`)

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const title = (page) => page.locator("#compare .radar-title");

test("reds side by default: Gevrey vs Chambolle in role colours", async ({ page }) => {
  await expect(page.locator("#compare .side-btn")).toHaveText(["Reds", "Whites"]);
  await expect(page.locator("#compare .side-btn[data-side='reds']")).toHaveAttribute("aria-pressed", "true");
  await expect(title(page)).toHaveText("● Gevrey vs ○ Chambolle");
  const stroke = await page.locator("#compare .shape-a").evaluate((n) => getComputedStyle(n).stroke);
  const roleA = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--c-role-a").trim());
  expect(stroke).toBe(await page.evaluate((hex) => { const d = document.createElement("div"); d.style.color = hex; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }, roleA));
  await expect(page.locator("#compare select[name='a'] option")).toHaveCount(12);
  await expect(page.locator("#compare select[name='a'] optgroup")).toHaveCount(2);
  await expect(page.locator("#compare .radar-plot .axis-lbl").first()).toHaveText("Power");
});

test("the switch changes axes and villages, and persists in URL and storage", async ({ page }) => {
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(title(page)).toHaveText("● Meursault vs ○ Puligny");
  await expect(page).toHaveURL(/side=whites/);
  await expect(page.locator("#compare select[name='a'] option")).toHaveCount(5);
  await expect(page.locator("#compare .radar-plot .axis-lbl").first()).toHaveText("Richness");
  expect(await page.evaluate(() => localStorage.getItem("wfg.side.burgundy"))).toBe("whites");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("side:whites");
  await page.reload();
  await expect(title(page)).toHaveText("● Meursault vs ○ Puligny");
  await page.locator("#compare .side-btn[data-side='reds']").click();
  await expect(page).not.toHaveURL(/side=/);
});

test("focused villages drive the radar; off-side ones are named in a note", async ({ page }) => {
  await page.goto("./#/burgundy?focus=meursault,pommard,volnay");
  await expect(title(page)).toHaveText("● Pommard vs ○ Volnay");
  await expect(page.locator("#compare .side-skip")).toHaveText("Not on this chart: Meursault");
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(page.locator("#compare .side-skip")).toHaveText("Not on this chart: Pommard, Volnay");
  await expect(page).toHaveURL(/side=whites&focus=meursault,pommard,volnay/);
});

test("presets per side; chips list only that side's villages", async ({ page }) => {
  await page.locator("#compare .presets button", { hasText: "Pommard × Volnay" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Pommard · Volnay");
  await expect(page.locator("#compare .chips [data-region]")).toHaveCount(12);
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(page.locator("#compare .chips [data-region]")).toHaveCount(5);
  await expect(page.locator("#compare .presets button")).toHaveText(["Meursault × Puligny", "Puligny × Chassagne"]);
});

test("中文 labels", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#compare .side-btn")).toHaveText(["紅酒", "白酒"]);
  await expect(page.locator("#compare .radar-plot .axis-lbl").first()).toHaveText("力量");
});
```

Run: `npx playwright test tests/e2e/burgundy-compare.spec.mjs`. Expected: FAIL.

- [ ] **Step 5: The compare section** (`js/views/villages.js`)

1. Add imports:

   ```js
   import { fill } from "../i18n.js";
   import { renderRadar } from "../charts/radar.js";
   import { withFocusKept } from "../ui/keepfocus.js";
   import { sideView, readSide, sideHash, SIDE_KEY } from "../sides.js";
   ```

2. Add this function inside `renderVillages`, after `describe`:

```js
  // 02 · Compare: a Reds | Whites switch over a per-side view of the guide.
  function renderCompare(container) {
    const store = (() => { try { return localStorage; } catch { return null; } })();
    const sw = html("div", { class: "side-switch", role: "group" });
    const skip = html("p", { class: "note side-skip", hidden: true });
    const body = html("div", { class: "compare-body" });
    container.append(sw, skip, body);
    let side = readSide(location.hash, store);
    let data, radar, chips;

    const drawSwitch = () => withFocusKept(sw, () => {
      sw.setAttribute("aria-label", i18n.ui("side.label"));
      clear(sw).append(...["reds", "whites"].map((k) => html("button", {
        type: "button", class: "chip side-btn", "data-side": k, "data-key": `side:${k}`, "aria-pressed": String(k === side),
        text: i18n.t(guide.sides[k].label),
        onclick: () => {
          if (k === side) return;
          side = k;
          try { store?.setItem(SIDE_KEY, side); } catch {}
          history.replaceState(null, "", sideHash(location.hash, side));
          build();
        },
      })));
    });

    const drawSkip = () => {
      const off = focus.get().filter((id) => !data.items.some((v) => v.id === id));
      skip.hidden = off.length === 0;
      skip.textContent = off.length ? fill(i18n.ui("side.skip"), { names: off.map((id) => vById[id].short).join(", ") }) : "";
    };

    function build() {
      data = sideView(guide, side);
      const inSide = (id) => data.items.some((v) => v.id === id);
      const sideFocus = { ...focus, get: () => focus.get().filter(inSide) };
      clear(body);
      const slot = html("div", { class: "chart-slot" });
      body.append(slot);
      try {
        radar = renderRadar(slot, data, { i18n, focus: sideFocus, onSelect: (id, extra) => detail.open(`village:${id}:${id}`, extra) });
      } catch (err) {
        console.error("Radar render error:", err);
        radar = null;
        slot.append(html("p", { class: "note chart-error", text: i18n.ui("chart.unavailable") }));
      }
      chips = renderChips(body, data, { i18n, focus });
      drawSwitch();
      drawSkip();
    }

    build();
    return {
      update() { radar?.update(); chips.update(); drawSkip(); },
      onLang() { drawSwitch(); radar?.update(); chips.update(); drawSkip(); },
    };
  }
```

3. After the slope chips line, add: `safe("Compare", () => renderCompare(sec.compare));`.

How this behaves:
- The radar only ever sees villages on the current side, because `sideFocus.get()` filters them. `focus.set` (from presets and pickers) still writes the shared, guide-wide focus.
- `{ ...focus }` copies the focus object's methods, which are closures over the same state, and then overrides `get`.

- [ ] **Step 6: CSS** (append to `css/layout.css`)

```css
.side-switch { display: flex; gap: var(--s2); margin: 0 0 var(--s3); }
.side-btn[aria-pressed="true"] { background: var(--ink); color: var(--paper); border-color: var(--ink); }
.side-skip { margin: 0 0 var(--s3); }
.side-skip[hidden] { display: none; }
```

- [ ] **Step 7: Run everything; take a screenshot**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`. Expected: all pass, Reds and Whites radar baselines included.

Screenshot `#compare` at 375 px, both sides, light and dark, and Read them.

- [ ] **Step 8: Commit**

```bash
git add -A js css sw.js tests
git commit -m "feat: compare villages with a Reds | Whites switch and a role-coloured radar"
```

---

### Task 9: Village profiles

**Files:**
- Create: `js/ui/villageprofiles.js`, `tests/e2e/burgundy-profiles.spec.mjs`
- Modify: `js/views/villages.js`, `data/burgundy.js` (`ui` keys), `css/layout.css`, `sw.js` (ASSETS: add `"js/ui/villageprofiles.js"` after `"js/ui/profiles.js"`)

- [ ] **Step 1: Failing tests**

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("14 village profiles with crus from the shared data", async ({ page }) => {
  await expect(page.locator("#villages .vprofile")).toHaveCount(14);
  const gevrey = page.locator("#village-gevrey");
  await gevrey.locator("summary").click();
  await expect(gevrey.locator(".vp-gc li")).toHaveCount(9);
  await expect(gevrey.locator(".vp-pc dt")).toContainText(["Clos Saint-Jacques"]);
  await expect(gevrey.locator(".pf h3")).toContainText(["Character", "Grands Crus", "Key Premiers Crus", "Soil & site", "Label tips"]);
  const nuits = page.locator("#village-nuits");
  await nuits.locator("summary").click();
  await expect(nuits.locator(".vp-gc p")).toHaveText("No Grand Cru");
});

test("Open village profile from a card opens and scrolls to it", async ({ page }) => {
  await page.locator("#slope .station[data-village='meursault'] .station-name").click();
  await page.locator(".detail .open-profile").click();
  await expect(page.locator("#village-meursault")).toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.activeElement?.closest("details")?.id)).toBe("village-meursault");
});

test("中文 field names", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await page.locator("#village-volnay summary").click();
  await expect(page.locator("#village-volnay .pf h3").first()).toHaveText("風格");
});
```

Run: `npx playwright test tests/e2e/burgundy-profiles.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Interface words** — add to `burgundy.ui` in `data/burgundy.js`:

```js
    "vp.character": bi("Character", "風格"),
    "vp.grandsCrus": bi("Grands Crus", "特級園"),
    "vp.noGrandCru": bi("No Grand Cru", "沒有特級園"),
    "vp.premiersCrus": bi("Key Premiers Crus", "重要一級園"),
    "vp.site": bi("Soil & site", "土壤與位置"),
    "vp.labelTips": bi("Label tips", "酒標解讀"),
    "vp.drinkingWindow": bi("Drinking window", "適飲期"),
    "vp.producers": bi("Producers to know (starting points, not a ranking)", "值得認識的酒莊（入門參考，非排名）"),
    "vp.value": bi("Value picks", "高CP值選擇"),
    "vp.food": bi("Food", "餐酒搭配"),
```

- [ ] **Step 3: `js/ui/villageprofiles.js`**

```js
import { html, clear } from "../svg.js";

// Expandable village profiles; Grand Cru and Premier Cru lists come from the guide data.
export function renderVillageProfiles(container, guide, { i18n }) {
  const openIds = new Set();
  const wrap = html("div", { class: "profiles vprofiles" });
  container.append(wrap);
  const field = (key, cls, ...body) => html("div", { class: `pf ${cls}` }, [html("h3", { text: i18n.ui(key) }), ...body]);
  const list = (items) => html("ul", {}, items.map((x) => html("li", { text: i18n.t(x) })));
  const zhOf = (name, zh) => (i18n.getLang() === "zh" && zh ? `${name}（${zh}）` : name);

  function card(v) {
    const p = v.profile;
    const gcs = guide.grandsCrus.filter((g) => g.villages.includes(v.id));
    const pcs = guide.premiersCrus.filter((x) => x.village === v.id);
    return html("details", { class: "profile vprofile", id: `village-${v.id}`, open: openIds.has(v.id),
      ontoggle: (e) => (e.target.open ? openIds.add(v.id) : openIds.delete(v.id)) }, [
      html("summary", {}, [
        html("span", { class: `wine-dot is-${v.known}`, "aria-hidden": "true" }),
        html("span", { class: "pname", text: v.name }),
        html("span", { class: "ppersona", text: i18n.t(v.character) }),
      ]),
      html("div", { class: "pbody" }, [
        field("vp.character", "vp-char", html("p", { text: i18n.t(p.character) })),
        field("vp.grandsCrus", "vp-gc", gcs.length
          ? html("ul", {}, gcs.map((g) => html("li", {}, [html("strong", { text: zhOf(g.name, g.zh) }), ` — ${i18n.t(g.note)}`])))
          : html("p", { text: i18n.ui("vp.noGrandCru") })),
        field("vp.premiersCrus", "vp-pc", html("dl", {}, pcs.flatMap((x) => [html("dt", { text: zhOf(x.name, x.zh) }), html("dd", { text: i18n.t(x.note) })]))),
        field("vp.site", "vp-site", html("p", { text: i18n.t(p.site) })),
        field("vp.labelTips", "vp-label", html("dl", {}, p.labelTips.flatMap((l) => [html("dt", { text: l.term }), html("dd", { text: i18n.t(l.meaning) })]))),
        field("vp.drinkingWindow", "vp-window", html("p", { text: i18n.t(p.drinkingWindow) })),
        field("vp.producers", "vp-producers", html("p", { text: p.producers.join(" · ") })),
        field("vp.value", "vp-value", list(p.value)),
        field("vp.food", "vp-food", list(p.food)),
        p.notes ? html("div", { class: "pnotes" }, p.notes.map((n) => html("p", { class: "callout", text: i18n.t(n) }))) : null,
      ]),
    ]);
  }

  function draw() { clear(wrap).append(...guide.items.map(card)); }
  function open(id) {
    openIds.add(id);
    draw();
    const el = document.getElementById(`village-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.querySelector("summary")?.focus({ preventScroll: true });
  }
  draw();
  return { update: () => {}, onLang: draw, open };
}
```

- [ ] **Step 4: Use it** in `js/views/villages.js`

1. Add `import { renderVillageProfiles } from "../ui/villageprofiles.js";`.
2. After the compare line, add: `profiles = safe("Profiles", () => renderVillageProfiles(sec.villages, guide, { i18n }));`.

The `onOpenProfile` callback already calls `profiles?.open(id)`.

Append to `css/layout.css`:

```css
.vprofile summary { grid-template-columns: 14px 1fr; }
.vprofile summary .wine-dot { align-self: center; }
.vp-gc li { margin-bottom: var(--s1); }
```

- [ ] **Step 5: Run everything; screenshot one open profile at 375 px; commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add -A js css data sw.js tests
git commit -m "feat: Burgundy village profiles with Grand Cru and Premier Cru lists"
```

---

### Task 10: Lookup combobox

**Files:**
- Create: `js/ui/lookup.js`, `tests/e2e/burgundy-lookup.spec.mjs`
- Modify: `js/views/villages.js`, `css/layout.css`, `sw.js` (ASSETS: add `"js/ui/lookup.js"` after `"js/ui/villageprofiles.js"`)

- [ ] **Step 1: Failing tests**

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const input = (page) => page.getByRole("combobox", { name: "Find a village or vineyard" });
const options = (page) => page.locator(".lookup-list [role='option']");

test("accent-free partial input finds a Grand Cru and opens its card", async ({ page }) => {
  await input(page).fill("clos de beze");
  await expect(options(page)).toHaveCount(1);
  await expect(options(page).first()).toContainText("Chambertin-Clos de Bèze");
  await expect(options(page).first()).toContainText("Grand Cru · Gevrey");
  await options(page).first().click();
  await expect(page.locator(".detail h3")).toHaveText("Chambertin-Clos de Bèze");
  await expect(input(page)).toHaveAttribute("aria-expanded", "false");
});

test("a repeated Premier Cru name lists every village", async ({ page }) => {
  await input(page).fill("perrieres");
  await expect(options(page)).toHaveCount(2);
  await expect(options(page)).toContainText(["Premier Cru · Nuits", "Premier Cru · Meursault"]);
});

test("keyboard: arrows, Enter opens, Escape returns to the input", async ({ page }) => {
  await input(page).fill("amour");
  await input(page).press("ArrowDown");
  await expect(input(page)).toHaveAttribute("aria-activedescendant", /opt-0$/);
  await input(page).press("Enter");
  await expect(page.locator(".detail h3")).toHaveText("Les Amoureuses");
  await expect(page.locator(".detail .detail-kicker")).toContainText("Premier Cru · Chambolle-Musigny");
  await page.keyboard.press("Escape");
  await expect(input(page)).toBeFocused();
});

test("picking scrolls the village station into view", async ({ page }) => {
  await input(page).fill("santenay");
  await options(page).first().click();
  await expect(page.locator("#station-santenay")).toBeInViewport();
});

test("Chinese queries work", async ({ page }) => {
  await input(page).fill("香貝丹");
  await expect(options(page).first()).toContainText("Chambertin");
});

test("no match message; short input shows nothing", async ({ page }) => {
  await input(page).fill("x");
  await expect(options(page)).toHaveCount(0);
  await expect(page.locator(".lookup-none")).toBeHidden();
  await input(page).fill("zzzz");
  await expect(page.locator(".lookup-none")).toHaveText("No match — try part of the name");
});

test("中文 label and placeholder", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.getByRole("combobox", { name: "查詢村莊或葡萄園" })).toHaveAttribute("placeholder", /香貝丹/);
});
```

Run: `npx playwright test tests/e2e/burgundy-lookup.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: `js/ui/lookup.js`**

```js
import { html, clear } from "../svg.js";
import { buildIndex, search } from "../search.js";

let uid = 0;
const CJK = /[\u3400-\u9fff]/;

// ARIA combobox over the guide's villages, Grands Crus and Premiers Crus.
// onPick(entry) receives a search entry ({ kind, id, name, village, key }).
export function renderLookup(container, guide, { i18n, onPick }) {
  const index = buildIndex(guide);
  const vById = Object.fromEntries(guide.items.map((v) => [v.id, v]));
  const id = `lookup-${++uid}`;
  const label = html("label", { class: "lookup-label", for: `${id}-input` });
  const input = html("input", {
    id: `${id}-input`, class: "lookup-input", type: "search", role: "combobox", autocomplete: "off",
    autocapitalize: "off", spellcheck: "false", enterkeyhint: "search",
    "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": `${id}-list`,
  });
  const list = html("ul", { id: `${id}-list`, class: "lookup-list", role: "listbox", hidden: true });
  const none = html("p", { class: "lookup-none", "aria-live": "polite", hidden: true });
  container.append(html("div", { class: "lookup" }, [label, input, list, none]));
  let results = [];
  let active = -1;

  function labels() {
    label.textContent = i18n.ui("lookup.label");
    input.placeholder = i18n.ui("lookup.placeholder");
    list.setAttribute("aria-label", i18n.ui("lookup.label"));
  }

  function render() {
    const q = input.value;
    results = search(index, q);
    clear(list).append(...results.map((e, i) => html("li", {
      id: `${id}-opt-${i}`, role: "option", class: "lookup-opt", "aria-selected": String(i === active),
      onmousedown: (ev) => ev.preventDefault(),   // keep focus in the input
      onclick: () => pick(i),
    }, [
      html("span", { class: "lname", text: e.name }),
      html("span", { class: "lmeta", text: `${i18n.ui(`level.${e.kind}`)} · ${vById[e.village].short}` }),
    ])));
    const open = results.length > 0;
    list.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    if (open && active >= 0) input.setAttribute("aria-activedescendant", `${id}-opt-${active}`);
    else input.removeAttribute("aria-activedescendant");
    const searchable = q.trim().length >= 2 || CJK.test(q);
    none.hidden = open || !searchable;
    none.textContent = none.hidden ? "" : i18n.ui("lookup.none");
  }

  function close() {
    results = [];
    active = -1;
    clear(list);
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function pick(i) {
    const e = results[i];
    if (!e) return;
    close();
    onPick(e);
  }

  input.addEventListener("input", () => { active = -1; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && results.length) { e.preventDefault(); active = (active + 1) % results.length; render(); }
    else if (e.key === "ArrowUp" && results.length) { e.preventDefault(); active = (active - 1 + results.length) % results.length; render(); }
    else if (e.key === "Enter" && results.length) { e.preventDefault(); pick(Math.max(active, 0)); }
    else if (e.key === "Escape" && !list.hidden) { e.preventDefault(); close(); }
  });
  input.addEventListener("blur", close);

  labels();
  return { update: () => {}, onLang() { labels(); if (!list.hidden) render(); } };
}
```

- [ ] **Step 3: Use it** in `js/views/villages.js`

1. Add `import { renderLookup } from "../ui/lookup.js";`.
2. After `createDetail(...)`, add:

```js
  safe("Lookup", () => renderLookup(lookupSlot, guide, { i18n, onPick: (e) => {
    document.getElementById(`station-${e.village}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    detail.open(e.key);
  } }));
```

The detail card remembers the element that had focus (the input) and returns focus to it on Escape.

`detail.open` is called with the search key, e.g. `pc:chambolle-les-amoureuses:chambolle`. That matches `describe`'s key format from Task 7.

- [ ] **Step 4: CSS** (append to `css/layout.css`)

```css
/* Burgundy lookup */
.lookup { position: relative; margin: 0 0 var(--s3); }
.lookup-label { display: block; font: 600 var(--fs-kicker)/1 var(--sans); letter-spacing: var(--track); text-transform: uppercase; color: var(--ink-3); margin: 0 0 var(--s2); }
.lookup-input { width: 100%; min-height: var(--tap); padding: 0 var(--s3); font-size: max(16px, 1rem); border: 1px solid var(--ink); border-radius: 0; background: var(--paper); color: var(--ink); }
.lookup-list { position: absolute; left: 0; right: 0; z-index: 6; margin: 0; padding: 0; list-style: none; background: var(--paper); border: 1px solid var(--ink); border-top: 0; max-height: 60vh; overflow-y: auto; }
.lookup-list[hidden], .lookup-none[hidden] { display: none; }
.lookup-opt { min-height: var(--tap); padding: var(--s2) var(--s3); display: grid; cursor: pointer; border-top: 1px solid var(--rule-soft); }
.lookup-opt[aria-selected="true"], .lookup-opt:hover { background: var(--paper-2); }
.lookup-opt .lname { font: 600 var(--fs-body)/1.2 var(--serif); }
.lookup-opt .lmeta { font-size: var(--fs-small); color: var(--ink-3); }
.lookup-none { font-size: var(--fs-small); color: var(--ink-3); margin: var(--s2) 0 0; }
```

- [ ] **Step 5: Run everything; screenshot the open list at 320 px; commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add -A js css sw.js tests
git commit -m "feat: Burgundy lookup combobox for villages, Grands Crus and Premiers Crus"
```

---
### Task 11: "Go deeper" links from Reds and Whites

**Files:**
- Modify: `js/ui/profiles.js`, `data/profiles/burgundy.js` (the Reds Burgundy profile), `data/profiles/whites/chablis.js`, `data/profiles/whites/cote-de-beaune.js`, `css/layout.css`, `sw.js` (fingerprint only)
- Create: `tests/e2e/burgundy-links.spec.mjs`

- [ ] **Step 1: Failing tests**

```js
import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
});

for (const [guide, id, text] of [
  ["reds", "burgundy", "Go deeper: Burgundy villages →"],
  ["whites", "cote-de-beaune", "Go deeper: Burgundy villages →"],
  ["whites", "chablis", "More Burgundy: the Côte d'Or villages →"],
]) {
  test(`${guide}/${id} profile links to the Burgundy guide`, async ({ page }) => {
    await page.goto(`./#/${guide}`);
    const card = page.locator(`#profile-${id}`);
    await card.locator("summary").click();
    const link = card.locator(".plink a");
    await expect(link).toHaveText(text);
    await link.click();
    await expect(page).toHaveURL(/#\/burgundy$/);
    await expect(page.locator(".guide-title")).toHaveText("Burgundy, village by village");
  });
}

test("中文 link text", async ({ page }) => {
  await page.goto("./#/reds");
  await page.locator("#lang-toggle").click();
  await page.locator("#profile-burgundy summary").click();
  await expect(page.locator("#profile-burgundy .plink a")).toHaveText("深入了解：勃根地村莊 →");
});
```

Run: `npx playwright test tests/e2e/burgundy-links.spec.mjs`. Expected: FAIL.

- [ ] **Step 2: Implement**

In `js/ui/profiles.js`, inside `pbody`'s children, after the `p.notes ? … : null` line, add:

```js
        p.link ? html("p", { class: "plink" }, [html("a", { href: p.link.href, text: i18n.t(p.link.label) })]) : null,
```

Add this top-level key to each of the three profile objects:

- `data/profiles/burgundy.js` and `data/profiles/whites/cote-de-beaune.js`:
  `link: { href: "#/burgundy", label: { en: "Go deeper: Burgundy villages →", zh: "深入了解：勃根地村莊 →" } },`
- `data/profiles/whites/chablis.js`:
  `link: { href: "#/burgundy", label: { en: "More Burgundy: the Côte d'Or villages →", zh: "更多勃根地：金丘村莊 →" } },`

CSS (append to `css/layout.css`): `.plink { grid-column: 1 / -1; margin: 0; } .plink a { font: 600 var(--fs-small)/1.4 var(--sans); color: var(--accent); }`

- [ ] **Step 3: Run everything**

Run: `npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test`.
Expected: all pass. The links sit inside collapsed profiles, so the Reds and Whites baselines must not change. If one does, stop and report.

- [ ] **Step 4: Commit**

```bash
git add -A js css data sw.js tests
git commit -m "feat: Go deeper links from Reds and Whites to the Burgundy guide"
```

---

### Task 12: Burgundy layout, targets, offline; visual review

**Files:**
- Create: `tests/e2e/burgundy-layout.spec.mjs`
- Modify: `tests/e2e/offline.spec.mjs` (append)

- [ ] **Step 1: Tests**

```js
import { test, expect } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 1024];

for (const width of WIDTHS) {
  test.describe(`Burgundy ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page overflow, no clipped chart labels, screenshot saved", async ({ page }) => {
      await page.goto("./#/burgundy");
      await page.evaluate(() => localStorage.clear());
      await page.goto("./#/burgundy");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const clipped = await page.evaluate((vw) => [...document.querySelectorAll(".chart svg text")]
        .map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > vw + 1)).map(({ t }) => t), width);
      expect(clipped).toEqual([]);
      await page.screenshot({ path: `test-results/screens/burgundy-${width}.png`, fullPage: true });
    });

    test("interactive controls are at least 44 px tall", async ({ page }) => {
      await page.goto("./#/burgundy");
      await page.getByRole("combobox").fill("charmes");
      const small = await page.evaluate(() => [...document.querySelectorAll(".chip, .btn, .select, .tabbar a, .section-tabs a, .lang-toggle, .wordmark, .station-name, .gc-chip, .side-btn, .lookup-input, .lookup-opt, .profile summary")]
        .map((n) => ({ n: n.textContent.trim().slice(0, 24) || n.className, h: n.getBoundingClientRect().height }))
        .filter(({ h }) => h > 0 && h < 44).map(({ n }) => n));
      expect(small).toEqual([]);
    });
  });
}

test("Chinese mode also fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/burgundy");
  await page.locator("#lang-toggle").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "test-results/screens/burgundy-320-zh.png", fullPage: true });
});

test("headings outline; no literal null/undefined; no third-party requests", async ({ page }) => {
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:4173")) foreign.push(r.url()); });
  await page.goto("./#/burgundy");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".section > h2")).toHaveCount(3);
  await expect(page.locator("#view")).not.toContainText(/\bnull\b|\bundefined\b/);
  expect(foreign).toEqual([]);
});
```

Append this to `tests/e2e/offline.spec.mjs`:

```js
test("the Burgundy guide works offline after one visit", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw#/burgundy");
  await expect(page.locator(".guide-title")).toHaveText("Burgundy, village by village");
  await expect(page.locator("#slope .station")).toHaveCount(14);
  await page.getByRole("combobox").fill("amour");
  await expect(page.locator(".lookup-list [role='option']")).toHaveCount(1);
  await context.setOffline(false);
});
```

- [ ] **Step 2: Run the tests and fix what fails**

Run: `npx playwright test tests/e2e/burgundy-layout.spec.mjs tests/e2e/offline.spec.mjs`. Fix real bugs in CSS or JS; never loosen a test.

- [ ] **Step 3: Visual review**

Read `test-results/screens/burgundy-{320,430,1024}.png` and `burgundy-320-zh.png`, then dark mode at 375. Check the cross-section labels, station rhythm, chip wrapping, the lookup list, the radar on both sides, and the profiles. The fixed tab bar in the middle of element screenshots is a capture artefact, not a bug. List everything you find, and fix it here.

- [ ] **Step 4: Run the full suite and commit**

```bash
npm run bump-sw -- --hash-only && npm run test:unit && npx playwright test
git add -A tests css js data sw.js
git commit -m "test: Burgundy layout at five widths, 44 px targets, offline"
```

---

### Task 13 (controller): README, final review, publish

- [ ] **Step 1: Update the README**
  - First paragraph: add "Burgundy explores the Côte d'Or village by village: a lookup for any Grand Cru or Premier Cru, a hillside cross-section, a north–south village line, a red/white village radar and village profiles."
  - "Edit content": add "Burgundy: villages, Grands Crus, Premiers Crus and radar sides in `data/burgundy.js`; profiles in `data/profiles/burgundy/<village>.js`."
  - Layout table: change `js/views/` to "`guide.js` renders Reds/Whites; `villages.js` renders Burgundy; `soon.js` placeholders".
  - Add a snapshots row for the Whites baselines.
  - Commit.
- [ ] **Step 2: Final review.** Dispatch a final code reviewer over `git diff main...round3-burgundy` against the spec and this plan. Fix findings in new commits.
- [ ] **Step 3: Real bump.** Run `npm run bump-sw` (`wfg-v3` → `wfg-v4`) and `npm test`, then commit `chore: cache wfg-v4 (round 3: Burgundy villages)`.
- [ ] **Step 4: Privacy check.**
  - Every commit author must be `garyc1225@gmail.com`: `git log main..round3-burgundy --format='%ae' | sort -u`.
  - No employer name in any file or commit message (grep for it explicitly, case-insensitive).
- [ ] **Step 5: Squash-publish.**
  1. Tag the branch locally as `round-3-history`, and never push the tag.
  2. Reset local `main` to `origin/main`, then `git merge --squash round3-burgundy` and commit "Round 3: Burgundy, village by village".
  3. Run `npm test`, then `git push origin main` (never push tags).
- [ ] **Step 6: Verify live.** Wait until the live `sw.js` reports `wfg-v4`, then run the live smoke tests with one worker:
  `PW_BASE=https://garyc1225.github.io/wine-guide/ npx playwright test --workers=1 tests/e2e/burgundy-shell.spec.mjs tests/e2e/burgundy-lookup.spec.mjs tests/e2e/whites-shell.spec.mjs`
  The "plain loads do not register service worker" test is expected to fail live; it isn't in this list.
- [ ] **Step 7: Wrap up.** Ask Gary to do an offline check on his phone, then update the project memory.

---

## Self-review (done while writing the plan)

**Spec coverage:**

| Spec section | Task |
|---|---|
| §2 page structure | 6, 7, 8, 9, 10 |
| §2.1 cross-section | 6 |
| §2.2 metro line | 7 |
| §2.3 colours | 6 (tokens and contrast test), 8 (role radar) |
| §3.1–3.4 data | 3 |
| §3.5 profiles | 4–5 (data), 9 (UI) |
| §3.6 links | 11 |
| §4.1 lookup | 2 (pure), 10 (UI) |
| §4.2 focus, switch and URL | 6 (focus isolation), 8 (switch, side and skip note) |
| §4.3 detail card | 7 |
| §5 accessibility and offline | 6–12 |
| §7.1 baselines | 1, plus every task |
| §7.2 tests | 2–12 |
| §7.3 acceptance | 13 |

**Type and name consistency:**
- **Detail and search keys:** `kind:id:village` throughout (`village:<id>:<id>`, `gc:<id>:<village>`, `pc:<id>:<village>`).
- **Village fields:** `known` ∈ red/white/both; `radar.{reds,whites}`.
- **Data:** `sides.{reds,whites}.{label,axes,presets,default}`; `crossSection.{bands,west,east,callout,note}`.
- **Radar and detail options:** `radarRoles`; `describe(key, i18n)`; `profileSection`.
- **Function signatures:**
  - `renderLookup(container, guide, { i18n, onPick })`
  - `renderSlopeLine(container, guide, { i18n, focus, onOpen })`
  - `renderVillageProfiles(container, guide, { i18n })`
  - `sideView(guide, side)`, `readSide(hash, storage)`, `sideHash(hash, side)`
- **Storage:** `SIDE_KEY = "wfg.side.burgundy"`.
