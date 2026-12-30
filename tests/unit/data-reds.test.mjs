import { test } from "node:test";
import assert from "node:assert/strict";
import { reds } from "../../data/reds.js";

const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "left-bank", "right-bank", "chianti", "brunello"];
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

test("nine regions in canonical order", () => {
  assert.deepEqual(reds.items.map((r) => r.id), IDS);
});

test("radar vectors match the approved corrections (round 1 spec §6.7, round 4 spec §2.2)", () => {
  const radar = Object.fromEntries(reds.items.map((r) => [r.id, r.radar]));
  assert.deepEqual(radar, {
    barolo: [5, 5, 4, 3, 5, 4, 3, 3],
    barbaresco: [4, 5, 3, 3, 5, 3, 4, 3],
    burgundy: [2, 4, 2, 2, 4, 4, 5, 2],
    "north-rhone": [4, 4, 4, 3, 3, 5, 3, 5],
    "south-rhone": [3, 2, 5, 5, 2, 3, 3, 4],
    "left-bank": [4, 4, 4, 3, 2, 4, 3, 3],
    "right-bank": [3, 3, 4, 4, 2, 3, 4, 2],
    chianti: [3, 5, 3, 3, 3, 4, 3, 2],
    brunello: [4, 5, 4, 4, 2, 4, 3, 3],
  });
});

test("map coordinates and colour depth are on 1–5 scales; colours are hex", () => {
  const hex = /^#[0-9a-f]{6}$/i;
  for (const r of reds.items) {
    assert.equal(r.map.length, 2, r.id);
    r.map.forEach((v) => assert.ok(v >= 1 && v <= 5, `${r.id} map`));
    assert.ok(r.colour.depth >= 1 && r.colour.depth <= 5, `${r.id} depth`);
    [r.accent, r.colour.core, r.colour.rim].forEach((c) => assert.match(c, hex, r.id));
  }
});

test("eight radar axes in spec order", () => {
  assert.deepEqual(reds.radarAxes.map((a) => a.id), ["tannin", "acidity", "body", "ripeness", "floral", "earth", "finesse", "spice"]);
});

test("aroma matrix is 14 × 9 with values 0–3, exactly the round 4 table (spec §2.5)", () => {
  assert.deepEqual(Object.fromEntries(reds.aromas.map((a) => [a.id, a.values])), {
    rose: [3, 3, 2, 1, 1, 0, 0, 1, 1],
    violet: [2, 3, 1, 3, 1, 2, 2, 2, 1],
    "red-fruit": [3, 3, 3, 1, 3, 1, 1, 3, 3],
    "sour-cherry": [3, 2, 1, 0, 0, 0, 0, 3, 3],
    "black-fruit": [1, 1, 1, 3, 2, 3, 3, 1, 2],
    plum: [1, 1, 0, 1, 3, 2, 3, 1, 2],
    mushroom: [3, 2, 3, 1, 1, 2, 3, 1, 2],
    leather: [3, 2, 1, 2, 2, 2, 2, 2, 3],
    tar: [3, 2, 0, 1, 0, 0, 0, 0, 1],
    pepper: [1, 1, 1, 3, 2, 1, 0, 1, 1],
    smoke: [1, 1, 1, 3, 1, 1, 1, 0, 1],
    herbs: [1, 1, 0, 1, 3, 1, 0, 2, 2],
    liquorice: [2, 2, 0, 2, 3, 2, 2, 1, 2],
    cedar: [1, 1, 0, 1, 0, 3, 1, 0, 1],
  });
  assert.deepEqual(reds.aromas.map((a) => a.id), ["rose", "violet", "red-fruit", "sour-cherry", "black-fruit", "plum",
    "mushroom", "leather", "tar", "pepper", "smoke", "herbs", "liquorice", "cedar"]);
  assert.deepEqual(reds.aromas.find((a) => a.id === "sour-cherry").label, { en: "Sour cherry", zh: "酸櫻桃" });
  assert.deepEqual(reds.aromas.find((a) => a.id === "plum").label, { en: "Plum", zh: "李子" });
});

test("signature aromas reference real ids", () => {
  const aromaIds = new Set(reds.aromas.map((a) => a.id));
  assert.deepEqual(reds.signatureAromas, {
    barolo: "tar", barbaresco: "violet", burgundy: "red-fruit", "north-rhone": "pepper", "south-rhone": "herbs",
    "left-bank": "cedar", "right-bank": "plum", chianti: "sour-cherry", brunello: "leather",
  });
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
  assert.deepEqual(reds.stories.map((s) => s.id), ["nebbiolo", "classical-wild", "sun-shade", "two-structures", "two-banks", "sangiovese"]);
  reds.stories.forEach((s) => {
    assert.equal(s.focus.length, 2);
    s.focus.forEach((id) => assert.ok(IDS.includes(id), id));
  });
  const focusOf = Object.fromEntries(reds.stories.map((s) => [s.id, s.focus]));
  assert.deepEqual(focusOf["two-structures"], ["barolo", "left-bank"]);
  assert.deepEqual(focusOf["two-banks"], ["left-bank", "right-bank"]);
  assert.deepEqual(focusOf.sangiovese, ["chianti", "brunello"]);
  assert.match(reds.stories.find((s) => s.id === "two-structures").callout.en, /Left Bank Bordeaux/);
});

test("radar presets (spec §2.6)", () => {
  assert.deepEqual(reds.radarPresets, [["barolo", "burgundy"], ["north-rhone", "south-rhone"], ["left-bank", "right-bank"], ["chianti", "brunello"]]);
});

test("the four round 4 regions carry the spec's names, positions and colours (spec §2.1–2.3)", () => {
  const pick = (r) => ({ name: r.name, short: r.short, zhName: r.zhName, group: r.group, mark: r.mark, grape: r.grape,
    accent: r.accent, core: r.colour.core, rim: r.colour.rim, depth: r.colour.depth });
  const by = Object.fromEntries(reds.items.map((r) => [r.id, r]));
  assert.deepEqual(pick(by["left-bank"]), { name: "Bordeaux Left Bank", short: "Left Bank", zhName: "波爾多左岸", group: "bordeaux", mark: "dot",
    grape: { en: "Cabernet Sauvignon-led blend", zh: "以卡本內蘇維濃為主的混釀" }, accent: "#295796", core: "#4b1028", rim: "#862d48", depth: 4.2 });
  assert.deepEqual(pick(by["right-bank"]), { name: "Bordeaux Right Bank", short: "Right Bank", zhName: "波爾多右岸", group: "bordeaux", mark: "ring",
    grape: { en: "Merlot-led blend", zh: "以梅洛為主的混釀" }, accent: "#295796", core: "#5a1230", rim: "#933650", depth: 3.9 });
  assert.deepEqual(pick(by.chianti), { name: "Chianti Classico", short: "Chianti Classico", zhName: "經典奇揚地", group: "tuscany", mark: "dot",
    grape: { en: "Sangiovese", zh: "山吉歐維榭" }, accent: "#862d61", core: "#9a2a36", rim: "#cf7a66", depth: 2.4 });
  assert.deepEqual(pick(by.brunello), { name: "Brunello di Montalcino", short: "Brunello", zhName: "蒙塔奇諾布魯內洛", group: "tuscany", mark: "ring",
    grape: { en: "Sangiovese", zh: "山吉歐維榭" }, accent: "#862d61", core: "#8a2732", rim: "#c4775c", depth: 2.9 });
  // Map positions: spec values, each allowed a nudge of at most 0.2 to keep compass labels apart.
  const SPEC_MAP = { "left-bank": [4.5, 3.0], "right-bank": [3.3, 2.2], chianti: [2.4, 2.6], brunello: [4.0, 2.3] };
  for (const [id, [x, y]] of Object.entries(SPEC_MAP)) {
    assert.ok(Math.abs(by[id].map[0] - x) <= 0.2 + 1e-9 && Math.abs(by[id].map[1] - y) <= 0.2 + 1e-9, `${id} map`);
  }
  assert.deepEqual(reds.sections.map.title, { en: "Nine reds, one glass", zh: "九款紅酒，一杯之中" });
  assert.deepEqual(reds.matrix.abbr, { barolo: "BL", barbaresco: "BB", burgundy: "BU", "north-rhone": "NR", "south-rhone": "SR",
    "left-bank": "LB", "right-bank": "RB", chianti: "CC", brunello: "BN" });
  // swatch row runs pale → dark
  const depths = reds.colourChart.rowOrder.map((id) => by[id].colour.depth);
  assert.deepEqual(depths, [...depths].sort((a, b) => a - b));
});

test("every section has kicker, title and takeaway", () => {
  assert.deepEqual(Object.keys(reds.sections), ["map", "radar", "aroma", "colour", "regions"]);
  for (const s of Object.values(reds.sections)) {
    assert.deepEqual(Object.keys(s), ["kicker", "title", "takeaway"]);
  }
});

test("all referenced region ids exist", () => {
  const regionIds = new Set(reds.items.map((r) => r.id));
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
