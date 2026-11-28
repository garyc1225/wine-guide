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
  // `zh` on a Grand / Premier Cru is a plain Chinese name string, not a bilingual node.
  const noName = ({ zh, ...x }) => x;
  assert.deepEqual(holes({ ...B, items: B.items.map(({ profile, ...x }) => x),
    grandsCrus: B.grandsCrus.map(noName), premiersCrus: B.premiersCrus.map(noName) }), []);
  [...B.grandsCrus, ...B.premiersCrus].filter((x) => "zh" in x).forEach((x) =>
    assert.ok(typeof x.zh === "string" && x.zh.trim(), x.id));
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
