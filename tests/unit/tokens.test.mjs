import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../../css/tokens.css", import.meta.url), "utf8");
const lum = (hex) => {
  const [r, g, b] = hex.match(/[0-9a-f]{2}/gi).map((h) => parseInt(h, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const block = (re) => css.match(re)?.[1] ?? "";
const val = (src, name) => src.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`))?.[1];

test("Burgundy tokens reach 3:1 against the paper in light and dark", () => {
  const light = block(/:root\[data-guide="burgundy"\]\s*\{([^}]*)\}/);
  const dark = block(/@media \(prefers-color-scheme: dark\)\s*\{\s*:root\[data-guide="burgundy"\]\s*\{([^}]*)\}/);
  for (const name of ["--wine-red", "--wine-white", "--c-role-a", "--c-role-b"]) {
    assert.ok(contrast(val(light, name), "#F6F1E7") >= 3, `light ${name}`);
    assert.ok(contrast(val(dark, name), "#17130F") >= 3, `dark ${name}`);
  }
});
