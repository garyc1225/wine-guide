import { test } from "node:test";
import assert from "node:assert/strict";
import { sideView, readSide, sideHash } from "../../js/sides.js";
import { burgundy } from "../../data/burgundy.js";

test("sideView: per-side items, axes, presets, default, role colours", () => {
  const w = sideView(burgundy, "whites");
  assert.deepEqual(w.items.map((x) => x.id), ["chablis", "aloxe", "beaune", "meursault", "puligny", "chassagne", "pouilly-fuisse", "saint-veran", "macon-villages"]);
  assert.deepEqual(w.items.find((x) => x.id === "meursault").radar, [5, 3, 3, 4, 5, 2, 4, 4]);
  assert.deepEqual(w.groups.map((g) => g.id), ["chablis", "beaune", "maconnais"]);
  assert.equal(w.radarAxes[0].id, "richness");
  assert.deepEqual(w.radarDefault, ["meursault", "puligny"]);
  assert.equal(w.radarRoles, true);
  const r = sideView(burgundy, "reds");
  assert.equal(r.items.length, 12);
  assert.deepEqual(r.groups.map((g) => g.id), ["nuits", "beaune"]);
  assert.deepEqual(r.items.find((x) => x.id === "aloxe").radar, [4, 4, 2, 3, 4, 2, 3, 4]);
});

test("readSide: URL wins, then storage, else reds", () => {
  const store = (v) => ({ getItem: () => v });
  assert.equal(readSide("#/burgundy?side=whites", store(null)), "whites");
  assert.equal(readSide("#/burgundy?side=reds", store("whites")), "reds");
  assert.equal(readSide("#/burgundy", store("whites")), "whites");
  assert.equal(readSide("#/burgundy?side=rose", store("junk")), "reds");
  assert.equal(readSide("#/burgundy", { getItem() { throw new Error("blocked"); } }), "reds");
});

test("sideHash keeps focus commas and other params; reds drops the param", () => {
  assert.equal(sideHash("#/burgundy/compare?focus=meursault,puligny", "whites"), "#/burgundy/compare?side=whites&focus=meursault,puligny");
  assert.equal(sideHash("#/burgundy?side=whites&focus=gevrey", "reds"), "#/burgundy?focus=gevrey");
  assert.equal(sideHash("#/burgundy", "reds"), "#/burgundy");
});
