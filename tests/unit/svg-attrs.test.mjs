import { test } from "node:test";
import assert from "node:assert/strict";
import { attrValue } from "../../js/svg.js";

test("attrValue: null and false are skipped (return null)", () => {
  assert.equal(attrValue("class", null), null);
  assert.equal(attrValue("disabled", false), null);
});

test("attrValue: true becomes empty string", () => {
  assert.equal(attrValue("disabled", true), "");
});

test("attrValue: numbers and strings are stringified", () => {
  assert.equal(attrValue("width", 0), "0");
  assert.equal(attrValue("class", "x"), "x");
});

test("attrValue: aria-* booleans become 'true'/'false' strings", () => {
  assert.equal(attrValue("aria-pressed", false), "false");
  assert.equal(attrValue("aria-pressed", true), "true");
  assert.equal(attrValue("aria-hidden", false), "false");
  assert.equal(attrValue("aria-hidden", true), "true");
});
