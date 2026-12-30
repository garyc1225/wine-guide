import { test } from "node:test";
import assert from "node:assert/strict";
import { burgundyProfiles as P } from "../../data/burgundy-profiles.js";

// All 18 villages (round 4 added Chablis and the three Mâconnais appellations).
const DONE = ["chablis", "gevrey", "morey", "chambolle", "vougeot", "vosne", "nuits", "aloxe", "beaune", "pommard", "volnay", "meursault", "puligny", "chassagne", "santenay",
  "pouilly-fuisse", "saint-veran", "macon-villages"];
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

// Required facts, round 3 spec §3.5 and round 4 spec §3.4.
const FACTS = {
  chablis: [/Kimmeridgian/, /Petit Chablis/, /Les Clos/],
  "pouilly-fuisse": [/Vergisson/, /22/, /Pouilly-Fumé/],
  "saint-veran": [/1971/, /value/i],
  "macon-villages": [/Lugny/, /Viré-Clessé/],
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
