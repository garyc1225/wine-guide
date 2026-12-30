import { test } from "node:test";
import assert from "node:assert/strict";
import { compareRadar, summarize, pickPair } from "../../js/summary.js";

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
    "Barolo 對 Burgundy，最大差異：單寧 5 對 2、酒體 4 對 2。相同：泥土／鹹鮮。"
  );
});

test("summarize close profiles with no identical axes", () => {
  const rows = compareRadar([3, 3, 3, 3, 3, 3, 3, 3], [4, 4, 4, 4, 4, 4, 4, 4], AXES);
  assert.equal(
    summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "en" }),
    "A vs B — close profiles; small differences only."
  );
  assert.equal(summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "zh" }), "A 對 B，風格接近，僅有細微差異。");
});

test("summarize identical pair", () => {
  const rows = compareRadar([3, 3, 3, 3, 3, 3, 3, 3], [3, 3, 3, 3, 3, 3, 3, 3], AXES);
  assert.equal(
    summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "en" }),
    "A vs B — identical profiles."
  );
  assert.equal(summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "zh" }), "A 對 B，風格完全相同。");
});

test("summarize exactly one big gap uses singular", () => {
  const rows = compareRadar([5, 3, 3, 3, 3, 3, 3, 3], [2, 3, 3, 3, 3, 3, 3, 3], AXES);
  assert.equal(
    summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "en" }),
    "A vs B — biggest gap: Tannin 5 vs 2. Alike on Acidity, Body, Fruit ripeness and 4 more."
  );
});

test("summarize caps identical-axes list at 3 labels", () => {
  // 1 gap of 3, 1 gap of 1, 6 identical
  const rows = compareRadar([5, 3, 3, 3, 3, 3, 3, 2], [2, 3, 3, 3, 3, 3, 3, 3], AXES);
  assert.equal(
    summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "en" }),
    "A vs B — biggest gap: Tannin 5 vs 2. Alike on Acidity, Body, Fruit ripeness and 3 more."
  );
  assert.equal(
    summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "zh" }),
    "A 對 B，最大差異：單寧 5 對 2。相同：酸度、酒體、果實成熟度等 3 項。"
  );
});

test("summarize gap of exactly 2 with no identical axes has no Alike suffix", () => {
  const rows = compareRadar([5, 3, 3, 3, 3, 3, 3, 3], [3, 4, 4, 4, 4, 4, 4, 4], AXES);
  const result = summarize(rows, { a: "A", b: "B", labels: LABELS, lang: "en" });
  assert.equal(result, "A vs B — biggest gap: Tannin 5 vs 3.");
  assert.ok(!result.includes("Alike"));
});

test("pickPair: first two focused regions win, in tap order", () => {
  assert.deepEqual(pickPair(["north-rhone", "barolo", "left-bank"], ["barolo", "burgundy"]), ["north-rhone", "barolo"]);
});

test("pickPair: one focused region pairs with the local pick that differs", () => {
  assert.deepEqual(pickPair(["left-bank"], ["barolo", "burgundy"]), ["left-bank", "barolo"]);
  assert.deepEqual(pickPair(["barolo"], ["barolo", "burgundy"]), ["barolo", "burgundy"]);
});

test("pickPair: no focus uses the local picks", () => {
  assert.deepEqual(pickPair([], ["barolo", "burgundy"]), ["barolo", "burgundy"]);
});

test("pickPair: one focused region with both local picks the same falls back to allIds", () => {
  const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "left-bank", "right-bank", "chianti", "brunello"];
  assert.deepEqual(pickPair(["barolo"], ["barolo", "barolo"], IDS), ["barolo", "barbaresco"]);
});

test("pickPair: no focus with identical local picks is valid", () => {
  const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "left-bank", "right-bank", "chianti", "brunello"];
  assert.deepEqual(pickPair([], ["barolo", "barolo"], IDS), ["barolo", "barolo"]);
});
