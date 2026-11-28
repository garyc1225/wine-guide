// Burgundy's Reds | Whites radar: a per-side view of the guide plus URL/storage helpers.

export const SIDE_KEY = "wfg.side.burgundy";

// The radar's data contract (items with one radar vector, groups, axes, presets, default),
// coloured by role (first / second village), not by item.
export function sideView(guide, side) {
  const s = guide.sides[side];
  const items = guide.items.filter((v) => v.radar[side]).map((v) => ({ ...v, radar: v.radar[side] }));
  return {
    id: guide.id,
    items,
    groups: guide.groups.filter((g) => items.some((v) => v.group === g.id)),
    radarAxes: s.axes,
    radarPresets: s.presets,
    radarDefault: s.default,
    radarRoles: true,
  };
}

export function readSide(hash, storage) {
  const q = new URLSearchParams(String(hash).split("?")[1] || "").get("side");
  if (q === "whites" || q === "reds") return q;
  try { return storage?.getItem(SIDE_KEY) === "whites" ? "whites" : "reds"; } catch { return "reds"; }
}

// New hash with side set (whites) or removed (reds). Focus stays last and unencoded,
// matching js/app.js writeUrl().
export function sideHash(hash, side) {
  const [path, query = ""] = String(hash).split("?");
  const params = new URLSearchParams(query);
  const focus = params.get("focus");
  params.delete("focus");
  params.delete("side");
  if (side === "whites") params.set("side", "whites");
  const parts = [params.toString(), focus ? `focus=${focus}` : ""].filter(Boolean);
  return parts.length ? `${path}?${parts.join("&")}` : path;
}
