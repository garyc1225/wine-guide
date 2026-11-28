import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { assetsHash } from "../../scripts/sw-hash.mjs";

const root = new URL("../../", import.meta.url).pathname;
const walk = (dir) => readdirSync(join(root, dir)).flatMap((f) => {
  const rel = `${dir}/${f}`;
  return statSync(join(root, rel)).isDirectory() ? walk(rel) : [rel];
});

test("service worker precaches every site file", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const listed = new Set([...sw.matchAll(/"([^"]+\.[a-z]+)"/g)].map((m) => m[1]));
  const site = ["index.html", "manifest.webmanifest", ...["css", "js", "data", "icons"].flatMap(walk)];
  const missing = site.filter((f) => !listed.has(f));
  assert.deepEqual(missing, []);
});

test("every cached path exists on disk", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const listed = [...sw.matchAll(/"([^"]+\.[a-z]+)"/g)].map((m) => m[1]);
  const invalid = listed.filter((p) => p !== "index.html" && !existsSync(join(root, p)));
  assert.deepEqual(invalid, []);
});

test("assets hash matches VERSION", () => {
  const sw = readFileSync(join(root, "sw.js"), "utf8");
  const hashMatch = sw.match(/^\/\/ assets-hash: ([0-9a-f]+)$/m);
  assert.ok(hashMatch, "assets-hash comment not found in sw.js");
  const recordedHash = hashMatch[1];
  const assetsMatch = sw.match(/^const ASSETS = \[([\s\S]+?)\];$/m);
  assert.ok(assetsMatch, "ASSETS not found in sw.js");
  const assets = [...assetsMatch[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  const computedHash = assetsHash(root, assets);
  assert.equal(computedHash, recordedHash, "Site files changed since VERSION was set — run `npm run bump-sw`");
});
