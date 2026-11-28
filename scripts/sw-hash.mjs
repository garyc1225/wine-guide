import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Compute SHA-256 hash of all assets in the given list.
 * Hash is over the concatenation, in ASSETS order, of each asset's path + "\n" + file bytes.
 * @param {string} rootDir - Root directory of the project
 * @param {string[]} assets - List of asset paths relative to rootDir
 * @returns {string} First 12 hex chars of SHA-256 hash
 */
export function assetsHash(rootDir, assets) {
  const hash = createHash("sha256");
  for (const path of assets) {
    hash.update(path);
    hash.update("\n");
    hash.update(readFileSync(join(rootDir, path)));
  }
  return hash.digest("hex").slice(0, 12);
}
