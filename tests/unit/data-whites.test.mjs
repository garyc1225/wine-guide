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
