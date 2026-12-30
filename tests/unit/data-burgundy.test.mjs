import { test } from "node:test";
import assert from "node:assert/strict";
import { burgundy as B } from "../../data/burgundy.js";

const IDS = ["chablis", "gevrey", "morey", "chambolle", "vougeot", "vosne", "nuits", "aloxe", "beaune", "pommard", "volnay",
  "meursault", "puligny", "chassagne", "santenay", "pouilly-fuisse", "saint-veran", "macon-villages"];
const NO_PC = ["saint-veran", "macon-villages"];
const CLIMATS = ["chablis-les-clos", "chablis-vaudesir", "chablis-valmur", "chablis-les-preuses", "chablis-bougros",
  "chablis-blanchot", "chablis-grenouilles"];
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

test("18 villages north → south in four groups", () => {
  assert.deepEqual(B.items.map((x) => x.id), IDS);
  assert.deepEqual(B.groups.map((g) => g.id), ["chablis", "nuits", "beaune", "maconnais"]);
  const inGroup = (g) => B.items.filter((x) => x.group === g).map((x) => x.id);
  assert.deepEqual(inGroup("chablis"), ["chablis"]);
  assert.deepEqual(inGroup("nuits"), IDS.slice(1, 7));
  assert.deepEqual(inGroup("beaune"), IDS.slice(7, 15));
  assert.deepEqual(inGroup("maconnais"), ["pouilly-fuisse", "saint-veran", "macon-villages"]);
  B.groups.forEach((g) => assert.ok(isBi(g.name), g.id));
  B.items.forEach((x) => {
    assert.ok(["red", "white", "both"].includes(x.known), x.id);
    assert.equal(x.mark, "dot");
    assert.ok(x.short && x.name && x.zhName, x.id);
    assert.ok(isBi(x.character) && isBi(x.summary), x.id);
  });
  // Spec §3.1: names, Chinese names and character lines of the four additions.
  const row = (id) => [v[id].name, v[id].short, v[id].zhName, v[id].group, v[id].known, v[id].character.en, v[id].character.zh];
  assert.deepEqual(row("chablis"), ["Chablis", "Chablis", "夏布利", "chablis", "white", "Steel, chalk and oyster shell", "鋼鐵、白堊與牡蠣殼"]);
  assert.deepEqual(row("pouilly-fuisse"), ["Pouilly-Fuissé", "Pouilly-Fuissé", "普依-富塞", "maconnais", "white", "Ripe, rounded, the Mâconnais' best", "熟美圓潤，馬貢內之最"]);
  assert.deepEqual(row("saint-veran"), ["Saint-Véran", "Saint-Véran", "聖維宏", "maconnais", "white", "Pouilly-Fuissé's lighter neighbour, good value", "普依-富塞較輕盈的鄰居，物有所值"]);
  assert.deepEqual(row("macon-villages"), ["Mâcon-Villages", "Mâcon-Villages", "馬貢村莊", "maconnais", "white", "Fresh, fruity, everyday Chardonnay", "清新、果香、日常夏多內"]);
  assert.deepEqual(B.groups.filter((g) => ["chablis", "maconnais"].includes(g.id)).map((g) => [g.name.en, g.name.zh]),
    [["Chablis", "夏布利"], ["Mâconnais", "馬貢內"]]);
  assert.equal(v.meursault.known, "white");
  assert.equal(v.aloxe.known, "both");
  assert.equal(v.chassagne.known, "both");
});

test("39 Grand Cru entries: the 32 Côte d'Or Grands Crus plus the 7 Chablis climats", () => {
  assert.equal(B.grandsCrus.length, 39);
  assert.equal(new Set(B.grandsCrus.map((g) => g.id)).size, 39);
  const climats = B.grandsCrus.filter((g) => g.climat);
  assert.deepEqual(climats.map((g) => g.id), CLIMATS);
  assert.deepEqual(climats.map((g) => g.name), ["Les Clos", "Vaudésir", "Valmur", "Les Preuses", "Bougros", "Blanchot", "Grenouilles"]);
  climats.forEach((g) => {
    assert.equal(g.climat, true, g.id);
    assert.deepEqual(g.villages, ["chablis"], g.id);
    assert.equal(g.colour, "white", g.id);
    assert.match(g.note.en, /^Chablis Grand Cru climat/, g.id);
    assert.match(g.note.zh, /^Chablis 特級園克里瑪/, g.id);
  });
  const cotedor = B.grandsCrus.filter((g) => !g.climat);
  assert.equal(cotedor.length, 32);
  cotedor.forEach((g) => assert.ok(!("climat" in g), g.id));
  const per = Object.fromEntries(IDS.map((id) => [id, cotedor.filter((g) => g.villages.includes(id)).length]));
  assert.deepEqual(per, { chablis: 0, gevrey: 9, morey: 5, chambolle: 2, vougeot: 1, vosne: 8, nuits: 0, aloxe: 3, beaune: 0,
    pommard: 0, volnay: 0, meursault: 0, puligny: 4, chassagne: 3, santenay: 0,
    "pouilly-fuisse": 0, "saint-veran": 0, "macon-villages": 0 });
  const shared = B.grandsCrus.filter((g) => g.villages.length > 1).map((g) => [g.id, g.villages]);
  assert.deepEqual(shared, [["bonnes-mares", ["chambolle", "morey"]], ["montrachet", ["puligny", "chassagne"]], ["batard-montrachet", ["puligny", "chassagne"]]]);
  B.grandsCrus.forEach((g) => { assert.ok(["red", "white", "both"].includes(g.colour), g.id); assert.ok(isBi(g.note), g.id); });
});

test("3–5 Premiers Crus per village (none in Saint-Véran and Mâcon-Villages), each with a note; repeated names stay per village", () => {
  for (const id of IDS) {
    const n = B.premiersCrus.filter((p) => p.village === id).length;
    if (NO_PC.includes(id)) assert.equal(n, 0, id);
    else assert.ok(n >= 3 && n <= 5, `${id}: ${n}`);
  }
  const names = (id) => B.premiersCrus.filter((p) => p.village === id).map((p) => p.name);
  assert.deepEqual(names("chablis"), ["Montée de Tonnerre", "Fourchaume", "Mont de Milieu", "Vaillons", "Montmains"]);
  assert.deepEqual(names("pouilly-fuisse"), ["Le Clos", "Les Ménétrières", "Sur la Roche", "Les Crays", "Aux Quarts"]);
  B.premiersCrus.filter((p) => ["chablis", "pouilly-fuisse"].includes(p.village)).forEach((p) => assert.equal(p.colour, "white", p.id));
  assert.ok(B.premiersCrus.some((p) => p.id === "chablis-montee-de-tonnerre"));
  assert.ok(B.premiersCrus.some((p) => p.id === "pouilly-fuisse-le-clos"));
  assert.equal(new Set(B.premiersCrus.map((p) => p.id)).size, B.premiersCrus.length);
  B.premiersCrus.forEach((p) => { assert.ok(IDS.includes(p.village)); assert.ok(isBi(p.note), p.id); assert.ok(["red", "white", "both"].includes(p.colour)); });
  const where = (name) => B.premiersCrus.filter((p) => p.name === name).map((p) => p.village);
  assert.deepEqual(where("Les Perrières"), ["nuits", "meursault"]);
  assert.deepEqual(where("Les Charmes"), ["chambolle", "meursault"]);
  assert.deepEqual(where("Les Caillerets"), ["volnay", "chassagne"]);
});

test("radar sides: reds 12 villages, whites 9, vectors of 8 in 1–5 (round 4 spec §3.1)", () => {
  const on = (side) => B.items.filter((x) => x.radar[side]).map((x) => x.id);
  assert.deepEqual(on("whites"), ["chablis", "aloxe", "beaune", "meursault", "puligny", "chassagne", "pouilly-fuisse", "saint-veran", "macon-villages"]);
  assert.deepEqual(on("reds"), ["gevrey", "morey", "chambolle", "vougeot", "vosne", "nuits", "aloxe", "beaune", "pommard", "volnay", "chassagne", "santenay"]);
  assert.deepEqual(v.chablis.radar.whites, [2, 5, 5, 1, 1, 4, 2, 3]);
  assert.deepEqual(v["pouilly-fuisse"].radar.whites, [4, 3, 3, 3, 3, 3, 3, 3]);
  assert.deepEqual(v["saint-veran"].radar.whites, [3, 3, 3, 2, 2, 3, 2, 2]);
  assert.deepEqual(v["macon-villages"].radar.whites, [3, 3, 2, 1, 1, 3, 2, 1]);
  assert.deepEqual(B.sides.whites.presets, [["meursault", "puligny"], ["puligny", "chassagne"], ["chablis", "puligny"], ["pouilly-fuisse", "meursault"]]);
  assert.deepEqual(B.sides.reds.presets, [["gevrey", "chambolle"], ["pommard", "volnay"], ["vosne", "nuits"]]);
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

test("round 4 text: slope takeaway, cross-section label, No Premier Cru string", () => {
  assert.equal(B.sections.slope.takeaway.en, "Chablis in the north, fourteen Côte d'Or villages on one limestone slope, the Mâconnais in the south; on the slope, the best sites sit mid-way up.");
  assert.deepEqual(B.ui["slope.crossLabel"], { en: "Côte d'Or hillside cross-section", zh: "金丘坡地剖面圖" });
  assert.deepEqual(B.ui["vp.noPremierCru"], { en: "No Premier Cru", zh: "沒有一級園" });
});
