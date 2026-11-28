import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createI18n } from "../../js/i18n.js";

function memoryStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
}

let storage, i18n;
beforeEach(() => {
  storage = memoryStorage();
  i18n = createI18n({ storage, strings: { hello: { en: "Hello", zh: "你好" } } });
});

test("defaults to English", () => {
  assert.equal(i18n.getLang(), "en");
  assert.equal(i18n.t({ en: "Body", zh: "酒體" }), "Body");
});

test("switches to zh and persists", () => {
  i18n.setLang("zh");
  assert.equal(i18n.t({ en: "Body", zh: "酒體" }), "酒體");
  assert.equal(storage.getItem("wfg.lang"), "zh");
  const again = createI18n({ storage, strings: {} });
  assert.equal(again.getLang(), "zh");
});

test("ignores unknown languages", () => {
  i18n.setLang("fr");
  assert.equal(i18n.getLang(), "en");
});

test("t() passes plain strings through and falls back to en", () => {
  i18n.setLang("zh");
  assert.equal(i18n.t("Barolo"), "Barolo");
  assert.equal(i18n.t({ en: "Only English" }), "Only English");
});

test("ui() looks up interface strings", () => {
  assert.equal(i18n.ui("hello"), "Hello");
  assert.equal(i18n.ui("missing.key"), "missing.key");
});

test("onLangChange notifies listeners", () => {
  const seen = [];
  i18n.onLangChange((l) => seen.push(l));
  i18n.setLang("zh");
  i18n.setLang("zh");
  i18n.setLang("en");
  assert.deepEqual(seen, ["zh", "en"]);
});

test("storage = null works, switching works but nothing persisted", () => {
  const noStorage = createI18n({ storage: null, strings: {} });
  assert.equal(noStorage.getLang(), "en");
  noStorage.setLang("zh");
  assert.equal(noStorage.getLang(), "zh");
});

test("stored invalid value falls back to en", () => {
  storage.setItem("wfg.lang", "fr");
  const i18nAgain = createI18n({ storage, strings: {} });
  assert.equal(i18nAgain.getLang(), "en");
});

test("unsubscribe function stops notifications", () => {
  const seen = [];
  const unsub = i18n.onLangChange((l) => seen.push(l));
  i18n.setLang("zh");
  unsub();
  i18n.setLang("en");
  assert.deepEqual(seen, ["zh"]);
});

test("storage that throws still works", () => {
  const throwingStorage = {
    getItem: () => { throw new Error("SecurityError"); },
    setItem: () => { throw new Error("QuotaExceededError"); }
  };
  const robust = createI18n({ storage: throwingStorage, strings: {} });
  assert.equal(robust.getLang(), "en");
  const seen = [];
  robust.onLangChange((l) => seen.push(l));
  robust.setLang("zh");
  assert.equal(robust.getLang(), "zh");
  assert.deepEqual(seen, ["zh"]);
});

test("ui(constructor) returns constructor", () => {
  assert.equal(i18n.ui("constructor"), "constructor");
});

test("t(3) returns '3'", () => {
  assert.equal(i18n.t(3), "3");
});

test("uiIn() looks up a string in a given language", () => {
  assert.equal(i18n.uiIn("zh", "hello"), "你好");
  assert.equal(i18n.uiIn("en", "hello"), "Hello");
});
