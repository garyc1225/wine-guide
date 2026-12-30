import { test } from "node:test";
import assert from "node:assert/strict";
import { computeTraits, reasonFor, foodLine, exceptionsFor, round1 } from "../../js/traits.js";
import { reds } from "../../data/reds.js";
import { whites } from "../../data/whites.js";
import { uiStrings } from "../../data/ui-strings.js";

const byId = (g) => Object.fromEntries(g.items.map((x) => [x.id, x]));
const R = byId(reds), W = byId(whites);
const vals = (g, it) => Object.fromEntries(computeTraits(g, it).map((t) => [t.id, t.value === null ? null : round1(t.value)]));
const en = { getLang: () => "en", t: (v) => (typeof v === "string" ? v : v.en), ui: (k) => uiStrings[k].en };
const zh = { getLang: () => "zh", t: (v) => (typeof v === "string" ? v : v.zh), ui: (k) => uiStrings[k].zh };

test("round1 rounds half up", () => {
  assert.equal(round1(4.75), 4.8);
  assert.equal(round1(2.25), 2.3);
  assert.equal(round1(1 + 2 / 3), 1.7);
});

test("reds trait values (spec §3.2)", () => {
  const want = {
    barolo: { age: 4.8, young: 1.7, fresh: 4, elegance: 2.8 },
    barbaresco: { age: 4.3, young: 2, fresh: 4, elegance: 3.5 },
    burgundy: { age: 3, young: 2.7, fresh: 4, elegance: 4.3 },
    "north-rhone": { age: 4, young: 2.3, fresh: 3.5, elegance: 2.5 },
    "south-rhone": { age: 3, young: 4, fresh: 1.5, elegance: 2.3 },
    "left-bank": { age: 4, young: 2.3, fresh: 3.5, elegance: 2.3 },
    "right-bank": { age: 3.3, young: 3.3, fresh: 2.5, elegance: 2.8 },
    chianti: { age: 4, young: 2.3, fresh: 4, elegance: 3 },
    brunello: { age: 4.5, young: 2.3, fresh: 3.5, elegance: 2.3 },
  };
  for (const [id, w] of Object.entries(want)) assert.deepEqual(vals(reds, R[id]), w, id);
  assert.deepEqual(reds.traits.map((t) => t.id), ["age", "young", "fresh", "elegance"]);
});

test("whites trait values (spec §3.3)", () => {
  const want = {
    chablis: [3.5, 4.5, 1.7, null], "cote-de-beaune": [3.5, 3, 4, null], sancerre: [3.5, 4.5, 1.7, null],
    chenin: [4, 4, 2.7, 5], pessac: [3.5, 3, 3.7, null], sauternes: [4, 2, 4.3, 1], condrieu: [3, 1.5, 3.7, null],
    "hermitage-blanc": [3.5, 2, 4, null], "mosel-kabinett": [4, 4, 1.7, 5], "riesling-gg": [4.5, 4, 2.7, null],
    gruner: [3.5, 4, 2, null], "austrian-riesling": [3.5, 3, 2.7, null], "jura-ouille": [3.5, 4, 2.3, null],
    "jura-voile": [4.5, 4, 2.3, null],
  };
  assert.deepEqual(whites.traits.map((t) => t.id), ["age", "fresh", "weight", "lift"]);
  for (const [id, [age, fresh, weight, lift]] of Object.entries(want)) assert.deepEqual(vals(whites, W[id]), { age, fresh, weight, lift }, id);
});

test("reasons name the terms that explain the value", () => {
  const age = reds.traits.find((t) => t.id === "age");
  assert.equal(reasonFor(reds, age, R.barolo, en), "very high acidity and very high tannin → built for decades");
  const young = reds.traits.find((t) => t.id === "young");
  // low value → the terms pulling it down
  assert.equal(reasonFor(reds, young, R.barolo, en), "very high tannin and very high acidity → needs years in bottle");
  const lift = whites.traits.find((t) => t.id === "lift");
  assert.equal(reasonFor(whites, lift, W.chablis, en), null);
  assert.match(reasonFor(whites, lift, W.sauternes, en), /sugar leads/);
});

test("mid reasons name one term pulling up and one pulling down", () => {
  const young = reds.traits.find((t) => t.id === "young");
  assert.equal(reasonFor(reds, young, R.burgundy, en), "low tannin helps, but low fruit ripeness holds it back → approachable after a few years");
  assert.equal(reasonFor(reds, young, R.burgundy, zh), "單寧低加分，但果實成熟度低扣分 → 數年後較易親近");
});

test("terms rank by their 1–5 value, not weight × value", () => {
  const age = reds.traits.find((t) => t.id === "age");
  assert.equal(reasonFor(reds, age, R["south-rhone"], en), "very high body helps, but low acidity holds it back → ages for a decade or so");
  // tie at 5: acidity's larger weight wins
  assert.equal(reasonFor(reds, age, R.barolo, en), "very high acidity and very high tannin → built for decades");
});

test("high/low bands only add a second term that pulls the same way", () => {
  const fresh = reds.traits.find((t) => t.id === "fresh");
  assert.equal(reasonFor(reds, fresh, R.barolo, en), "very high acidity → lively and fresh");
  const young = reds.traits.find((t) => t.id === "young");
  assert.equal(reasonFor(reds, young, R.barolo, en), "very high tannin and very high acidity → needs years in bottle");
  const lift = whites.traits.find((t) => t.id === "lift");
  assert.equal(reasonFor(whites, lift, W.sauternes, en), "very high sweetness → sugar leads: rich and unctuous; serve cool");
});

test("reasons read naturally with plural and compound axis names", () => {
  const el = reds.traits.find((t) => t.id === "elegance");
  assert.equal(reasonFor(reds, el, R.barolo, en), "very high floral notes help, but very high tannin holds it back → poised between grace and power");
  const weight = whites.traits.find((t) => t.id === "weight");
  assert.equal(reasonFor(whites, weight, W.chablis, en), "very low oak and lees, low body → light and delicate");
  assert.equal(reasonFor(whites, weight, W["riesling-gg"], en), "high body helps, but very low oak and lees hold it back → medium weight");
  // sugar, not body, is what carries Sauternes through the years
  const age = whites.traits.find((t) => t.id === "age");
  assert.equal(reasonFor(whites, age, W.sauternes, en), "very high sweetness → ages well for many years");
});

test("reasons use an axis's reason name when it has one", () => {
  const el = reds.traits.find((t) => t.id === "elegance");
  assert.equal(reds.radarAxes.find((a) => a.id === "floral").reason.en, "floral notes");
  assert.match(reasonFor(reds, el, R.burgundy, en), /floral notes/);
  assert.match(reasonFor(reds, el, R.burgundy, zh), /花香/);
  const stub = { radarAxes: [{ id: "x", label: { en: "X / y", zh: "甲／乙" }, reason: { en: "Ex notes", zh: "甲風味" } }],
    traits: [], items: [] };
  const t = { terms: [{ axis: "x" }], outcome: { high: { en: "hi", zh: "高" }, mid: { en: "m", zh: "中" }, low: { en: "lo", zh: "低" } } };
  assert.equal(reasonFor(stub, t, { radar: [5] }, en), "very high ex notes → hi");
  assert.equal(reasonFor(stub, t, { radar: [5] }, zh), "甲風味很高 → 高");
});

test("food lines", () => {
  assert.match(foodLine(reds, R.barolo, en), /fatty red meat/);
  assert.match(foodLine(reds, R.burgundy, en), /fish/);
  assert.match(foodLine(whites, W["mosel-kabinett"], en), /spicy food/);
  assert.match(foodLine(whites, W["jura-voile"], en), /Comté/);
  assert.match(foodLine(whites, W["cote-de-beaune"], en), /cream sauces/);
  // rule texts contain semicolons, so rules are joined with a middle dot
  assert.match(foodLine(reds, R.barolo, en), /hard cheese \(protein and fat soften the tannin\) · cuts rich/);
  assert.match(foodLine(reds, R.barolo, zh), /澀感） · 能化解/);
});

test("exceptions only for the pair that contains them", () => {
  assert.equal(exceptionsFor(reds, [R.barolo, R["left-bank"]]).length, 0);
  assert.equal(exceptionsFor(reds, [R.barolo, R.burgundy]).length, 1);
  assert.match(exceptionsFor(reds, [R.chianti, R.brunello])[0].text.en, /Annata/);
  assert.equal(exceptionsFor(whites, [W.sancerre, W.chablis]).length, 1);
  assert.equal(exceptionsFor(whites, [W.chablis, W.gruner]).length, 0);
});

test("an exception without items always applies", () => {
  const g = { exceptions: [{ text: { en: "always", zh: "總是" } }, { items: ["a"], text: { en: "a", zh: "甲" } }] };
  assert.deepEqual(exceptionsFor(g, [{ id: "b" }, { id: "c" }]).map((e) => e.text.en), ["always"]);
  assert.deepEqual(exceptionsFor(g, [{ id: "a" }]).map((e) => e.text.en), ["always", "a"]);
});

test("traits may carry their own n/a label; the shared one is neutral", () => {
  assert.deepEqual(uiStrings["traits.na"], { en: "n/a", zh: "不適用" });
  assert.deepEqual(whites.traits.find((t) => t.id === "lift").na, { en: "dry — n/a", zh: "不甜，不適用" });
});

test("trait, food and exception texts are bilingual", () => {
  const isBi = (v) => v && v.en?.trim() && v.zh?.trim();
  for (const g of [reds, whites]) {
    for (const t of g.traits) {
      assert.ok(isBi(t.label) && isBi(t.formula), t.id);
      if (t.na) assert.ok(isBi(t.na), `${t.id}.na`);
      ["high", "mid", "low"].forEach((k) => assert.ok(isBi(t.outcome[k]), `${t.id}.${k}`));
      t.terms.forEach((x) => (x.max ?? [x.axis]).forEach((a) => assert.ok(g.radarAxes.some((ax) => ax.id === a), a)));
    }
    g.foodRules.forEach((r) => assert.ok(isBi(r.text)));
    g.exceptions.forEach((e) => { assert.ok(isBi(e.text)); (e.items ?? []).forEach((id) => assert.ok(g.items.some((x) => x.id === id), id)); });
  }
});
