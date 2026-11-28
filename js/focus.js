// Shared, ordered region selection. Order = tap order; the radar uses the first two.
export function createFocus({ validIds }) {
  const valid = new Set(validIds);
  let ids = [];
  const listeners = new Set();

  const emit = () => listeners.forEach((fn) => fn([...ids]));
  const clean = (list) => [...new Set(list)].filter((id) => valid.has(id));
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  function set(list) {
    const next = clean(list);
    if (same(next, ids)) return;
    ids = next;
    emit();
  }

  return {
    get: () => [...ids],
    has: (id) => ids.includes(id),
    isActive: () => ids.length > 0,
    isShown: (id) => ids.length === 0 || ids.includes(id),
    set,
    toggle(id) {
      if (!valid.has(id)) return;
      set(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
    },
    clear: () => set([]),
    onFocusChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

// "#/reds?focus=a,b" → ["a","b"]; no focus param → null (meaning "not specified").
export function parseFocusParam(hash, validIds) {
  const qIdx = hash.indexOf("?");
  if (qIdx === -1) return null;
  const q = hash.substring(qIdx + 1);
  const raw = new URLSearchParams(q).get("focus");
  if (raw === null) return null;

  const valid = new Set(validIds);
  const seen = new Set();
  // Normalize: trim, lowercase, drop empties, dedupe preserving first occurrence
  const normalized = raw
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter((id) => {
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });

  const result = normalized.filter((id) => valid.has(id));

  // If focus param was non-empty but no valid IDs survived, return null (stale link)
  if (normalized.length > 0 && result.length === 0) return null;

  return result;
}

export function formatFocusParam(ids) {
  return ids.length ? `focus=${ids.join(",")}` : "";
}

export const focusKey = (guideId) => `wfg.focus.${guideId}`;

// Round 1 kept the Reds focus under "wfg.focus"; move it once, never clobbering newer data.
export function migrateFocusKey(storage) {
  try {
    const old = storage?.getItem("wfg.focus");
    if (old == null) return;
    if (storage.getItem(focusKey("reds")) == null) storage.setItem(focusKey("reds"), old);
    storage.removeItem("wfg.focus");
  } catch { /* storage unavailable: nothing to migrate */ }
}
