import { test } from "node:test";
import assert from "node:assert/strict";
import { fold, buildIndex, search } from "../../js/search.js";
import { burgundy } from "../../data/burgundy.js";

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
  assert.ok(search(idx, "ch").length <= 12);
});

test("entries carry what the UI needs", () => {
  const [e] = search(idx, "amoureuses");
  assert.deepEqual({ kind: e.kind, id: e.id, name: e.name, village: e.village }, {
    kind: "pc", id: "chambolle-les-amoureuses", name: "Les Amoureuses", village: "chambolle" });
  assert.equal(e.key, "pc:chambolle-les-amoureuses:chambolle");
});

const real = buildIndex(burgundy);
const realKeys = (q) => search(real, q).map((e) => `${e.kind}:${e.id}@${e.village}`);

test("curly and modifier apostrophes fold like straight ones", () => {
  assert.equal(fold("Gouttes d\u2019Or"), fold("Gouttes d'Or"));
  assert.equal(fold("Gouttes d\u2018Or"), fold("Gouttes d'Or"));
  assert.equal(fold("Gouttes d\u02bcOr"), fold("Gouttes d'Or"));
  assert.equal(fold("Nuits\u2010Saint\u2011Georges"), "nuits saint georges");
  assert.ok(realKeys("gouttes d\u2019or").some((k) => k.startsWith("pc:") && k.endsWith("@meursault")));
});

test("st / ste stand for saint / sainte", () => {
  const hits = realKeys("st georges");
  assert.ok(hits.includes("village:nuits@nuits"), hits.join());
  assert.ok(hits.some((k) => /^pc:.*saint-georges@nuits$/.test(k)), hits.join());
  assert.deepEqual(keys("st georges"), ["village:nuits@nuits"]);
});

test("default limit is 12 and a long list still reaches the village", () => {
  assert.equal(search(real, "les").length, 12);
  assert.ok(realKeys("chambertin").includes("village:gevrey@gevrey"));
});

test("round 4: Chablis climats and the Mâconnais are in the lookup", () => {
  assert.equal(search(real, "les clos")[0].key, "gc:chablis-les-clos:chablis");
  assert.ok(search(real, "pouilly").some((e) => e.kind === "village" && e.id === "pouilly-fuisse"));
  assert.deepEqual(realKeys("pouilly"), ["village:pouilly-fuisse@pouilly-fuisse"]);
  assert.deepEqual(realKeys("夏布利"), ["village:chablis@chablis"]);
  assert.ok(realKeys("montee de tonnerre").includes("pc:chablis-montee-de-tonnerre@chablis"));
  assert.deepEqual(realKeys("macon"), ["village:macon-villages@macon-villages"]);
  assert.deepEqual(realKeys("st veran"), ["village:saint-veran@saint-veran"]);
});
