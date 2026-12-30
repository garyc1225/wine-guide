import { test } from "node:test";
import assert from "node:assert/strict";
import { redsProfiles } from "../../data/reds-profiles.js";
import { reds } from "../../data/reds.js";

const IDS = reds.items.map((r) => r.id);
const isBi = (v) => v && typeof v.en === "string" && v.en.trim() && typeof v.zh === "string" && v.zh.trim();
const TIERS = ["$", "$$", "$$$", "$$$$", "$–$$", "$–$$$", "$$–$$$", "$$–$$$$", "$–$$$$"];

test("profile keys match reds.items ids", () => {
  assert.deepEqual(Object.keys(redsProfiles).sort(), IDS.slice().sort());
});

for (const id of IDS) {
  test(`${id}: all nine profile fields present and bilingual`, () => {
    const p = redsProfiles[id];
    assert.ok(p, `missing profile ${id}`);
    assert.ok(isBi(p.grapes), "grapes");
    assert.ok(p.villages.length >= 2 && p.villages.every((v) => typeof v.name === "string" && v.name.trim() && isBi(v.note)), "villages");
    assert.ok(isBi(p.climate) && isBi(p.soil), "climate/soil");
    assert.ok(p.labelTerms.length >= 2 && p.labelTerms.every((l) => typeof l.term === "string" && l.term.trim() && isBi(l.meaning)), "labelTerms");
    assert.ok(isBi(p.drinkingWindow), "drinkingWindow");
    assert.ok(p.blind.cues.length >= 2 && p.blind.cues.every(isBi), "blind cues");
    assert.ok(p.blind.confusedWith.length >= 1 && p.blind.confusedWith.every((c) => (IDS.includes(c) && c !== id) || isBi(c)), "confusedWith");
    assert.ok(p.food.length >= 3 && p.food.every(isBi), "food");
    assert.ok(TIERS.includes(p.ordering.tier), "tier");
    assert.ok(p.ordering.value.length >= 2 && p.ordering.value.every(isBi), "value");
    assert.ok(p.ordering.producers.length >= 4 && p.ordering.producers.every((s) => typeof s === "string"), "producers");
    assert.ok(isBi(p.serving.temp) && isBi(p.serving.decant) && isBi(p.serving.glass), "serving");
    assert.ok(!p.notes || p.notes.every(isBi), "notes");
  });
}

test("required editorial notes are present (spec §6.5)", () => {
  const notes = (id) => (redsProfiles[id].notes ?? []).map((n) => n.en).join(" ");
  assert.match(notes("north-rhone"), /Côte-Rôtie/);
  assert.match(notes("north-rhone"), /Hermitage/);
  assert.match(notes("north-rhone"), /Cornas/);
  assert.match(notes("south-rhone"), /pale or dark/);
  assert.match(notes("barolo"), /young/);
});

// Round 4 spec §2.7: facts each new profile must state somewhere in its text.
const FACTS = {
  "left-bank": [/1855/, /gravel/i, /Pauillac/, /Margaux/, /Saint-Julien/, /Saint-Estèphe/, /Pessac-Léognan/, /Cru Bourgeois/, /Second wine/i],
  "right-bank": [/Pomerol/, /Merlot/, /2022/, /Saint-Émilion/, /Cabernet Franc/, /clay/i, /limestone/i, /appellation/],
  chianti: [/80%/, /Gallo Nero|black rooster/i, /Gran Selezione/, /Florence/, /Siena/, /Annata/, /Riserva/, /DOCG/],
  brunello: [/100%/, /Rosso di Montalcino/, /fifth year/i, /sixth/i, /two years in oak/i, /Siena/],
};
for (const [id, facts] of Object.entries(FACTS)) {
  test(`${id}: profile states the required facts (round 4 spec §2.7)`, () => {
    const text = JSON.stringify(redsProfiles[id]);
    for (const re of facts) assert.match(text, re);
  });
}

test("the old single Bordeaux profile is gone", () => {
  assert.equal("bordeaux" in redsProfiles, false);
});
