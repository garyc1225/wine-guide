import { test } from "node:test";
import assert from "node:assert/strict";
import { sensory } from "../../data/sensory.js";
import { reds } from "../../data/reds.js";
import { whites } from "../../data/whites.js";

const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const G = { reds, whites };

test("an axis card for every radar axis of each guide, each with what/from/does", () => {
  for (const [id, g] of Object.entries(G)) {
    assert.deepEqual(Object.keys(sensory.axes[id]), g.radarAxes.map((a) => a.id), id);
    for (const [axis, card] of Object.entries(sensory.axes[id])) {
      ["what", "from", "does"].forEach((k) => assert.ok(isBi(card[k]), `${id}.${axis}.${k}`));
    }
  }
});

test("eight interaction rules, each with examples that exist", () => {
  assert.equal(sensory.interactions.length, 8);
  for (const r of sensory.interactions) {
    assert.ok(isBi(r.text), r.id);
    assert.ok(r.examples.length >= 1, r.id);
    r.examples.forEach(({ guide, id }) => assert.ok(G[guide].items.some((x) => x.id === id), `${r.id}: ${guide}/${id}`));
  }
});

test("balance passage and the minerality caveat", () => {
  assert.ok(isBi(sensory.balance));
  assert.match(sensory.balance.en, /balance/i);
  assert.match(sensory.balance.en, /length/i);
  assert.match(sensory.axes.whites.mineral.what.en + sensory.axes.whites.mineral.from.en, /impression|debated|contested/i);
  assert.doesNotMatch(JSON.stringify(sensory.axes.whites.mineral.en ?? ""), /taste the soil/i);
});
