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
  for (const s of Object.values(reds.sections)) {
    assert.deepEqual(Object.keys(s), ["kicker", "title", "takeaway"]);
  }
});

test("all referenced region ids exist", () => {
  const regionIds = new Set(reds.regions.map((r) => r.id));
  // radarPresets
  reds.radarPresets.flat().forEach((id) => assert.ok(regionIds.has(id), `radarPresets: ${id}`));
  // story focus
  reds.stories.flatMap((s) => s.focus).forEach((id) => assert.ok(regionIds.has(id), `story focus: ${id}`));
  // venn set members
  reds.venn.sets.flatMap((s) => s.members).forEach((id) => assert.ok(regionIds.has(id), `venn members: ${id}`));
  // signatureAromas keys
  Object.keys(reds.signatureAromas).forEach((id) => assert.ok(regionIds.has(id), `signatureAromas: ${id}`));
  // quadrants keys
  assert.deepEqual(Object.keys(reds.quadrants), ["tl", "tr", "bl", "br"]);
});

test("colour note hedges Burgundy", () => {
  assert.ok(reds.colourNote.en.includes("Burgundy can also be structured"));
});
