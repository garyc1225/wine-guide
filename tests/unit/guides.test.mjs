import { test } from "node:test";
import assert from "node:assert/strict";
import { reds } from "../../data/reds.js";
import { whites } from "../../data/whites.js";
import { uiStrings } from "../../data/ui-strings.js";

// Task 5 adds whites to this list.
const GUIDES = [reds, whites];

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

test("reds: nine regions in seven groups; Bordeaux and Tuscany are dot/ring pairs; flat legend", () => {
  assert.deepEqual(reds.items.map((r) => r.id), ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "left-bank", "right-bank", "chianti", "brunello"]);
  assert.deepEqual(reds.groups.map((g) => g.id), ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "bordeaux", "tuscany"]);
  assert.deepEqual(reds.groups.find((g) => g.id === "bordeaux").name, { en: "Bordeaux", zh: "波爾多" });
  assert.deepEqual(reds.groups.find((g) => g.id === "tuscany").name, { en: "Tuscany", zh: "托斯卡尼" });
  reds.items.slice(0, 5).forEach((r) => { assert.equal(r.group, r.id); assert.equal(r.mark, "dot"); assert.equal(r.short, r.name); });
  assert.deepEqual(reds.items.slice(5).map((r) => [r.id, r.group, r.mark, r.short]), [
    ["left-bank", "bordeaux", "dot", "Left Bank"], ["right-bank", "bordeaux", "ring", "Right Bank"],
    ["chianti", "tuscany", "dot", "Chianti Classico"], ["brunello", "tuscany", "ring", "Brunello"],
  ]);
  assert.equal(reds.legend, "flat");
  assert.equal("legend" in whites, false);
  assert.equal(reds.ui["compass.position"].en, "Map position {x} structured · {y} cool (1–5)");
  assert.equal(reds.ui["colour.detail"].en, "Colour depth {d} / 5 · tannin {y} / 5");
  assert.deepEqual(reds.radarDefault, ["barolo", "burgundy"]);
});

test("reds: the regions alias is gone and Reds-only words left ui-strings", () => {
  assert.equal("regions" in reds, false);
  for (const k of ["compass.delicate", "compass.structured", "compass.cool", "compass.warm",
    "colour.dark", "colour.tannin", "colour.tanninHigh", "colour.tanninLow"]) assert.equal(k in uiStrings, false, k);
  assert.ok(uiStrings["matrix.showAll"].en.includes("{n}"));
});
