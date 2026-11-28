#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { assetsHash } from "./sw-hash.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const swPath = join(root, "sw.js");

// Read sw.js
let sw = readFileSync(swPath, "utf8");

// Extract VERSION and ASSETS
const versionMatch = sw.match(/^const VERSION = "([^"]+)";$/m);
if (!versionMatch) throw new Error("VERSION not found in sw.js");

const assetsMatch = sw.match(/^const ASSETS = \[([\s\S]+?)\];$/m);
if (!assetsMatch) throw new Error("ASSETS not found in sw.js");

const assetsText = assetsMatch[1];
const assets = [...assetsText.matchAll(/"([^"]+)"/g)].map((m) => m[1]);

// Compute new hash
const hash = assetsHash(root, assets);

// Bump VERSION unless --hash-only
const hashOnly = process.argv.includes("--hash-only");
let newVersion = versionMatch[1];

if (!hashOnly) {
  const match = newVersion.match(/^(.+?)(\d+)$/);
  if (!match) throw new Error(`VERSION format not recognized: ${newVersion}`);
  newVersion = match[1] + (parseInt(match[2], 10) + 1);
  sw = sw.replace(/^const VERSION = "[^"]+";$/m, `const VERSION = "${newVersion}";`);
}

// Update or add hash comment
const hashComment = `// assets-hash: ${hash}`;
if (sw.includes("// assets-hash:")) {
  sw = sw.replace(/^\/\/ assets-hash: .+$/m, hashComment);
} else {
  sw = sw.replace(/^(const VERSION = "[^"]+";)$/m, `$1\n${hashComment}`);
}

// Write back
writeFileSync(swPath, sw, "utf8");

console.log(hashOnly ? `Hash initialized: ${hash}` : `Bumped to ${newVersion}, hash: ${hash}`);
