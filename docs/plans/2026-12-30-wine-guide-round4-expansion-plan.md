# Round 4 — Reds and Burgundy Expansion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Grow Reds from six regions to nine (Bordeaux Left/Right Bank, Chianti Classico, Brunello) and Burgundy from fourteen villages to eighteen (Chablis, Pouilly-Fuissé, Saint-Véran, Mâcon-Villages).

**Architecture:** Content lives in data objects (`data/reds.js`, `data/burgundy.js`, one profile file per item); the views render whatever the data holds. This round is almost all data plus two small view changes: a `legend: "flat"` guide option (chips and radar pickers) and a "No Premier Cru" line in village profiles. All values come from the design: `docs/plans/2026-12-30-wine-guide-round4-expansion-design.md` (the "spec"). Where this plan says "spec §x", copy the values from that section exactly.

**Tech Stack:** Static site, plain ES modules, no build step. Tests: `node --test` (unit) and Playwright (end-to-end, iPhone 13 viewport, local server on port 4173).

**Working rules for every task**

- Branch `round-4`. Commit after each task with a short message; end every commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Never write an employer's name in code, docs or commit messages. Never change the repo's git identity.
- Every user-facing text is bilingual `{ en, zh }` (Traditional Chinese, Taiwan usage).
- Run unit tests with `npm run test:unit`. Run only the named Playwright spec files for your task, with `npx playwright test <files> --workers=2`; do not run the whole e2e suite (Task 0 and Task 3 are done by the coordinator, who runs the full suite once at the end).
- The unit test "assets hash matches VERSION" and "service worker precaches every site file" will fail until Task 3. Ignore those two.
- Tasks 1 and 2 run in parallel in the same working tree. Each owns the files listed; do not edit a file owned by the other task or by the coordinator. If you need a change in one, report it instead.

Coordinator-owned files: `css/tokens.css`, `sw.js`, `tests/e2e/offline.spec.mjs`, `README.md`, both docs in `docs/plans/`.

---

### Task 0 (coordinator): colour tokens

**Files:** Modify `css/tokens.css`

- [ ] Add `--c-tuscany: #862d61;` to the light `:root` region colours and `--c-tuscany: #ff3392;` to the dark block; update the comment to say seven colours, 21 pairs.
- [ ] In the Burgundy block add `--c-chablis: var(--ink-3); --c-maconnais: var(--ink-3);`.
- [ ] `npm run test:unit` (tokens test passes); commit.

---

### Task 1 (Reds agent): nine reds

**Owns:** `data/reds.js`, `data/reds-profiles.js`, `data/profiles/{left-bank,right-bank,chianti,brunello}.js` (create), `data/profiles/bordeaux.js` (delete), `js/ui/chips.js`, `js/charts/radar.js`, `tests/unit/{data-reds,data-profiles,guides,traits,summary,focus}.test.mjs`, `tests/e2e/{reds-shell,compass,radar,traits,aroma,colour,responsive,reds-visual}.spec.mjs` and the Reds snapshot folder.

- [ ] **1.1 Update unit tests first** (`tests/unit/data-reds.test.mjs`, `guides.test.mjs`): ids in spec §2.1 order; groups `["barolo","barbaresco","burgundy","north-rhone","south-rhone","bordeaux","tuscany"]`; group/mark/short per spec §2.1 (existing five keep `group === id`, dot, `short === name`); `reds.legend === "flat"`; radar vectors per spec §2.2; aroma matrix 14 × 9 exactly as spec §2.5 (row order as in that table); signature aromas per §2.5; stories ids `["nebbiolo","classical-wild","sun-shade","two-structures","two-banks","sangiovese"]`; radar presets per §2.6. Run and see them fail.
- [ ] **1.2 `data/reds.js`:** replace the Bordeaux region with the four new regions (fields per spec §2.1–2.2, `accent` per §2.3). Let a region carry optional `short`, `group`, `mark`; build items with `short: r.short ?? r.name, group: r.group ?? r.id, mark: r.mark ?? "dot"`. Build `groups` explicitly (seven, with Bordeaux / 波爾多 and Tuscany / 托斯卡尼). Add `legend: "flat"`. Update aromas (two new rows), `signatureAromas`, `matrix.abbr` (LB, RB, CC, BN), `stories`, `radarPresets`, `mnemonic`, the map section title ("Nine reds, one glass" / "九款紅酒，一杯之中"), `colourChart.rowOrder` (pale → dark by depth) and hand-placed `compass.labels` and `colourChart.labels` for all nine. `venn` unchanged.
- [ ] **1.3 Flat legend:** in `js/ui/chips.js` and `js/charts/radar.js` change the `grouped` line to
  `const grouped = data.legend !== "flat" && data.groups.some((g) => data.items.filter((it) => it.group === g.id).length > 1);`
  Nothing else changes in either file.
- [ ] **1.4 Profiles:** create the four profile files in the same nine-field shape as `data/profiles/barolo.js`, covering the required facts in spec §2.7; split the existing Bordeaux content between the two banks rather than rewriting it. Delete `bordeaux.js`; update `data/reds-profiles.js`. In `tests/unit/data-profiles.test.mjs` replace the Bordeaux note assertions with fact checks over the whole profile text (`JSON.stringify`): left-bank `/1855/`, `/gravel/i`, `/Pauillac/`; right-bank `/Pomerol/`, `/Merlot/`, `/2022/`; chianti `/80%/`, `/Gallo Nero|black rooster/i`, `/Gran Selezione/`; brunello `/100%/`, `/Rosso di Montalcino/`, `/fifth year/i`.
- [ ] **1.5 Other unit tests:** `traits.test.mjs` (replace the `bordeaux` row with `left-bank`, same values; add computed rows for the three new ids), `summary.test.mjs` and `focus.test.mjs` (rename `bordeaux` → `left-bank` in fixtures). `npm run test:unit` passes except the two service-worker tests.
- [ ] **1.6 End-to-end tests:** replace `bordeaux` with `left-bank` and old counts with new (compass marks 9, table rows 9, matrix rows 14, signatures 9, scatter marks 9, faded 8, title text). Add to `reds-shell.spec.mjs`: nine chips in a flat list (`#map .chips.is-grouped` has count 0; `#map .chips [data-region]` has count 9), and the Right Bank and Brunello chips carry `.dot.is-ring`. Run the Reds spec files; fix label positions until the overlap tests pass in en and zh at 320 and 430 px.
- [ ] **1.7 Screenshots:** `npx playwright test tests/e2e/reds-visual.spec.mjs --update-snapshots`, then open the new baseline images with the Read tool and check them by eye (no overlapping labels, nine columns in the aroma matrix readable at phone width). Confirm `npx playwright test tests/e2e/whites-visual.spec.mjs` still passes untouched.
- [ ] **1.8 Commit.** Report: what changed, any map-position nudges, anything in a file you do not own that needs changing.

---

### Task 2 (Burgundy agent): eighteen villages

**Owns:** `data/burgundy.js`, `data/burgundy-profiles.js`, `data/profiles/burgundy/{chablis,pouilly-fuisse,saint-veran,macon-villages}.js` (create), `js/ui/villageprofiles.js`, `tests/unit/{data-burgundy,data-burgundy-profiles,search,sides}.test.mjs`, `tests/e2e/burgundy-*.spec.mjs`.

- [ ] **2.1 Update unit tests first** (`tests/unit/data-burgundy.test.mjs`): 18 ids with `chablis` first and `pouilly-fuisse, saint-veran, macon-villages` last; groups `["chablis","nuits","beaune","maconnais"]`; 39 Grand Cru entries of which 7 have `climat: true` and `villages: ["chablis"]`, and the 32 without the flag keep the existing per-village counts; Premiers Crus: 3–5 for every village except `saint-veran` and `macon-villages`, which have 0; whites side lists `["chablis","aloxe","beaune","meursault","puligny","chassagne","pouilly-fuisse","saint-veran","macon-villages"]`, reds side unchanged (12); new radar vectors per spec §3.1; whites presets per §3.1. Run and see them fail.
- [ ] **2.2 `data/burgundy.js`:** add the four villages (spec §3.1, each with a one-sentence bilingual `summary`), the two groups, the seven climat entries (ids `chablis-les-clos`, `chablis-vaudesir`, `chablis-valmur`, `chablis-les-preuses`, `chablis-bougros`, `chablis-blanchot`, `chablis-grenouilles`; `gc()` gains an optional trailing options object so entries can carry `climat: true`), the ten Premiers Crus (spec §3.2, each with a short bilingual note), the presets, the text changes in spec §3.3, and `"vp.noPremierCru": bi("No Premier Cru", "沒有一級園")` in `ui`.
- [ ] **2.3 `js/ui/villageprofiles.js`:** when a village has no Premiers Crus render `html("p", { text: i18n.ui("vp.noPremierCru") })` in place of the empty `<dl>`.
- [ ] **2.4 Profiles:** four files in the shape of `data/profiles/burgundy/meursault.js`, covering the required facts in spec §3.4; register them in `data/burgundy-profiles.js`. In `tests/unit/data-burgundy-profiles.test.mjs` add them to `DONE` and add `FACTS`: chablis `/Kimmeridgian/`, `/Petit Chablis/`, `/Les Clos/`; pouilly-fuisse `/Vergisson/`, `/22/`, `/Pouilly-Fumé/`; saint-veran `/1971/`, `/value/i`; macon-villages `/Lugny/`, `/Viré-Clessé/`.
- [ ] **2.5 Unit tests pass** (except the two service-worker tests). Add to `tests/unit/search.test.mjs`: a query of `"les clos"` returns the entry with key `gc:chablis-les-clos:chablis` first, and `"pouilly"` returns the village `pouilly-fuisse`.
- [ ] **2.6 End-to-end tests:** update counts and lists in `tests/e2e/burgundy-*.spec.mjs` (four headings `["Chablis","Côte de Nuits","Côte de Beaune","Mâconnais"]`, 18 stations, 42 Grand Cru chips with 39 distinct ids, 18 profiles, whites side 9 options and 9 chips, faded-station counts). Add: the Saint-Véran profile shows "No Premier Cru"; the Chablis station shows seven Grand Cru chips; typing "les clos" in the lookup lists Les Clos. Run the Burgundy spec files, including the layout specs at 320 px in both languages.
- [ ] **2.7 Look at it:** open the screenshots the layout spec writes to `test-results/screens/` with the Read tool and check the four group headings and the new stations by eye.
- [ ] **2.8 Commit.** Report: what changed, and anything in a file you do not own that needs changing.

---

### Task 3 (coordinator): integrate, verify, squash

- [ ] Update `tests/e2e/offline.spec.mjs` counts (Reds compass marks 9, Burgundy stations 18) and the `sw.js` asset list (remove `data/profiles/bordeaux.js`; add the eight new profile files); `npm run bump-sw`.
- [ ] `npm test` (full unit and end-to-end run). Fix failures.
- [ ] Take iPhone-size screenshots of Reds (map, radar with Left × Right Bank and Chianti × Brunello, aroma, colour) and Burgundy (slope, whites compare with Chablis × Puligny, a Mâconnais profile) in light and dark, English and Chinese; review by eye.
- [ ] Review the full diff against the spec; fact-check the new profile text.
- [ ] Tag `round-4-history` (local only), then squash onto `main` as one commit. Do not push without the owner's go-ahead.
