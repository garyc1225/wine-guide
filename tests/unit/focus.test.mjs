import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { createFocus, parseFocusParam, formatFocusParam, focusKey, migrateFocusKey } from "../../js/focus.js";

const IDS = ["barolo", "barbaresco", "burgundy", "north-rhone", "south-rhone", "left-bank", "right-bank", "chianti", "brunello"];
let focus;
beforeEach(() => { focus = createFocus({ validIds: IDS }); });

test("starts empty", () => {
  assert.deepEqual(focus.get(), []);
  assert.equal(focus.isActive(), false);
});

test("toggle keeps tap order and removes on second tap", () => {
  focus.toggle("north-rhone");
  focus.toggle("barolo");
  assert.deepEqual(focus.get(), ["north-rhone", "barolo"]);
  focus.toggle("north-rhone");
  assert.deepEqual(focus.get(), ["barolo"]);
});

test("ignores unknown ids", () => {
  focus.toggle("napa");
  focus.set(["barolo", "napa", "barolo"]);
  assert.deepEqual(focus.get(), ["barolo"]);
});

test("isShown: everything shown when empty, only focused otherwise", () => {
  assert.equal(focus.isShown("left-bank"), true);
  focus.set(["barolo"]);
  assert.equal(focus.isShown("barolo"), true);
  assert.equal(focus.isShown("left-bank"), false);
});

test("clear empties and notifies once", () => {
  const seen = [];
  focus.onFocusChange((ids) => seen.push(ids));
  focus.set(["barolo", "burgundy"]);
  focus.clear();
  focus.clear();
  assert.deepEqual(seen, [["barolo", "burgundy"], []]);
});

test("get() returns a copy", () => {
  focus.set(["barolo"]);
  focus.get().push("left-bank");
  assert.deepEqual(focus.get(), ["barolo"]);
});

test("URL param round-trip", () => {
  assert.deepEqual(parseFocusParam("#/reds?focus=barolo,north-rhone", IDS), ["barolo", "north-rhone"]);
  assert.deepEqual(parseFocusParam("#/reds", IDS), null);
  assert.deepEqual(parseFocusParam("#/reds?focus=", IDS), []);
  assert.equal(formatFocusParam(["barolo", "north-rhone"]), "focus=barolo,north-rhone");
  assert.equal(formatFocusParam([]), "");
});

test("parseFocusParam: edge cases", () => {
  assert.deepEqual(parseFocusParam("#/reds/radar?focus=barolo", IDS), ["barolo"]);
  assert.deepEqual(parseFocusParam("#/reds?lang=zh&focus=barolo,burgundy", IDS), ["barolo", "burgundy"]);
  assert.deepEqual(parseFocusParam("#/reds?focus=barolo%2Cburgundy", IDS), ["barolo", "burgundy"]);
  assert.deepEqual(parseFocusParam("#/reds?focus=,barolo,,", IDS), ["barolo"]);
  assert.deepEqual(parseFocusParam("#/reds?focus=barolo,barolo", IDS), ["barolo"]);
  assert.deepEqual(parseFocusParam("#/reds?focus=Barolo,%20burgundy", IDS), ["barolo", "burgundy"]);
  assert.deepEqual(parseFocusParam("#/reds?focus=napa", IDS), null);
  // With indexOf, query is "a=1?focus=barolo" where URLSearchParams sees key "a" = "1?focus=barolo", so no "focus" key → null
  assert.deepEqual(parseFocusParam("#/reds?a=1?focus=barolo", IDS), null);
});

test("parseFocusParam: real round-trip", () => {
  const formatted = formatFocusParam(["north-rhone", "barolo"]);
  assert.deepEqual(parseFocusParam("#/x?" + formatted, IDS), ["north-rhone", "barolo"]);
});

test("has() checks if region is focused", () => {
  assert.equal(focus.has("barolo"), false);
  focus.set(["barolo", "burgundy"]);
  assert.equal(focus.has("barolo"), true);
  assert.equal(focus.has("burgundy"), true);
  assert.equal(focus.has("left-bank"), false);
});

test("unsubscribe stops notifications", () => {
  const seen = [];
  const unsub = focus.onFocusChange((ids) => seen.push([...ids]));
  focus.set(["barolo"]);
  unsub();
  focus.set(["burgundy"]);
  assert.deepEqual(seen, [["barolo"]]);
});

test("toggle notifies listeners", () => {
  const seen = [];
  focus.onFocusChange((ids) => seen.push([...ids]));
  focus.toggle("barolo");
  focus.toggle("burgundy");
  assert.deepEqual(seen, [["barolo"], ["barolo", "burgundy"]]);
});

test("set() with different order notifies twice", () => {
  const seen = [];
  focus.onFocusChange((ids) => seen.push([...ids]));
  focus.set(["barolo", "burgundy"]);
  focus.set(["burgundy", "barolo"]);
  assert.deepEqual(seen, [["barolo", "burgundy"], ["burgundy", "barolo"]]);
});

test("set() with same list in same order does not notify", () => {
  const seen = [];
  focus.onFocusChange((ids) => seen.push([...ids]));
  focus.set(["barolo", "burgundy"]);
  focus.set(["barolo", "burgundy"]);
  assert.deepEqual(seen, [["barolo", "burgundy"]]);
});

const memStorage = (init = {}) => {
  const m = new Map(Object.entries(init));
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m };
};

test("focusKey is per guide", () => {
  assert.equal(focusKey("reds"), "wfg.focus.reds");
  assert.equal(focusKey("whites"), "wfg.focus.whites");
});

test("migrateFocusKey moves the round 1 key to wfg.focus.reds once", () => {
  const s = memStorage({ "wfg.focus": "barolo,burgundy" });
  migrateFocusKey(s);
  assert.equal(s.getItem("wfg.focus"), null);
  assert.equal(s.getItem("wfg.focus.reds"), "barolo,burgundy");
});

test("migrateFocusKey never overwrites a newer reds key", () => {
  const s = memStorage({ "wfg.focus": "barolo", "wfg.focus.reds": "left-bank" });
  migrateFocusKey(s);
  assert.equal(s.getItem("wfg.focus.reds"), "left-bank");
  assert.equal(s.getItem("wfg.focus"), null);
});

test("migrateFocusKey tolerates missing or throwing storage", () => {
  migrateFocusKey(null);
  migrateFocusKey({ getItem() { throw new Error("blocked"); } });
});
