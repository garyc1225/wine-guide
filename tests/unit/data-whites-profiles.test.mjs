import { test } from "node:test";
import assert from "node:assert/strict";
import { whitesProfiles } from "../../data/whites-profiles.js";
import { whites } from "../../data/whites.js";

const ALL = whites.items.map((it) => it.id);
// Task 6 writes the first seven; Task 7 sets DONE = ALL.
const DONE = ALL;
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const TIERS = ["$", "$$", "$$$", "$$$$", "$–$$", "$–$$$", "$$–$$$", "$$–$$$$", "$–$$$$"];
const text = (id) => JSON.stringify(whitesProfiles[id]);

test("profile keys are the finished styles", () => {
  assert.deepEqual(Object.keys(whitesProfiles).sort(), DONE.slice().sort());
});

for (const id of DONE) {
  test(`${id}: all nine profile fields present and bilingual`, () => {
    const p = whitesProfiles[id];
    assert.ok(p, `missing profile ${id}`);
    assert.ok(isBi(p.grapes), "grapes");
    assert.ok(p.villages.length >= 2 && p.villages.every((v) => typeof v.name === "string" && v.name.trim() && isBi(v.note)), "villages");
    assert.ok(isBi(p.climate) && isBi(p.soil), "climate/soil");
    assert.ok(p.labelTerms.length >= 2 && p.labelTerms.every((l) => typeof l.term === "string" && l.term.trim() && isBi(l.meaning)), "labelTerms");
    assert.ok(isBi(p.drinkingWindow), "drinkingWindow");
    assert.ok(p.blind.cues.length >= 2 && p.blind.cues.every(isBi), "blind cues");
    assert.ok(p.blind.confusedWith.length >= 1 && p.blind.confusedWith.every((c) => (ALL.includes(c) && c !== id) || isBi(c)), "confusedWith");
    assert.ok(p.food.length >= 3 && p.food.every(isBi), "food");
    assert.ok(TIERS.includes(p.ordering.tier), "tier");
    assert.ok(p.ordering.value.length >= 2 && p.ordering.value.every(isBi), "value");
    assert.ok(p.ordering.producers.length >= 4 && p.ordering.producers.every((s) => typeof s === "string"), "producers");
    assert.ok(isBi(p.serving.temp) && isBi(p.serving.decant) && isBi(p.serving.glass), "serving");
    assert.ok(!p.notes || p.notes.every(isBi), "notes");
  });
}

// Required facts, spec §3.7.
const FACTS = {
  chablis: [/Petit Chablis/, /Premier Cru/, /Grand Cru/, /seven/i, /Kimmeridgian/],
  "cote-de-beaune": [/Meursault/, /Puligny-Montrachet/, /Chassagne-Montrachet/, /Montrachet/],
  sancerre: [/silex/i, /caillottes/i, /terres blanches/i, /Pouilly-Fumé/],
  chenin: [/Vouvray/, /\bsec\b/, /demi-sec/, /moelleux/, /pétillant/, /Savennières/],
  pessac: [/1959/, /Sémillon/, /barrel/i],
  sauternes: [/botrytis/i, /noble rot/i, /1855/, /Yquem/, /Premier Cru Supérieur/, /Barsac/],
  condrieu: [/100% Viognier/, /Château-Grillet/],
  "hermitage-blanc": [/Marsanne/, /Roussanne/, /decades/i],
  "mosel-kabinett": [/Kabinett/, /Spätlese/, /Auslese/, /Beerenauslese/, /Trockenbeerenauslese/, /Eiswein/, /7–9%/, /slate/i],
  "riesling-gg": [/Gutswein/, /Ortswein/, /Erste Lage/, /Grosse Lage/, /Grosses Gewächs/, /trocken/i],
  gruner: [/Steinfeder/, /Federspiel/, /Smaragd/, /DAC/, /white pepper/i],
  "austrian-riesling": [/Wachau/, /Kamptal/, /Kremstal/, /dry/i],
  "jura-ouille": [/ouillé/i, /topped up/i, /Chardonnay/, /Savagnin/, /Arbois/, /Côtes du Jura/, /L'Étoile/],
  "jura-voile": [/6 years 3 months/, /voile/i, /clavelin/i, /62 cl/, /Château-Chalon/, /curry/i, /walnut/i, /goût de jaune/i],
};
for (const id of DONE) {
  test(`${id}: required facts (spec §3.7)`, () => {
    for (const re of FACTS[id]) assert.match(text(id), re, `${id} ${re}`);
  });
}

test("Sauternes is served cool, not ice-cold", () => {
  assert.match(whitesProfiles.sauternes.serving.temp.en, /°C/);
  assert.doesNotMatch(whitesProfiles.sauternes.serving.temp.en, /ice/i);
});
