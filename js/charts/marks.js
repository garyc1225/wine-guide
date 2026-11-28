import { svg } from "../svg.js";

// A focusable SVG group that behaves like a button. hitR is in SVG units and
// should give a ≥ 44 px touch target on screen at 320 px width (e.g., hitR: 28
// gives 44 px for a 360-unit-wide viewBox scaled to 320 px screen width).
export function mark({ regionId, label, onActivate, x, y, hitR = 24, children = [], className = "", key = null, focusable = true, a11yHidden = false }) {
  const attrs = {
    class: `mark ${className}`.trim(),
    "data-region": regionId,
    role: "button",
    tabindex: focusable ? "0" : "-1",
    "aria-label": label,
  };
  if (key) attrs["data-key"] = key;
  if (a11yHidden) attrs["aria-hidden"] = "true";

  const g = svg("g", attrs, [
    svg("circle", { class: "hit", cx: x, cy: y, r: hitR }),
    ...children,
  ]);
  g.addEventListener("click", () => onActivate());
  g.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onActivate(); }
  });
  return g;
}

// Visually hidden data table used as each chart's text alternative.
export function dataTable(doc, caption, headers, rows) {
  const t = doc.createElement("table");
  t.className = "visually-hidden";
  t.innerHTML = `<caption></caption><thead><tr></tr></thead><tbody></tbody>`;
  t.caption.textContent = caption;
  headers.forEach((h) => { const th = doc.createElement("th"); th.textContent = h; t.tHead.rows[0].append(th); });
  rows.forEach((r) => {
    const tr = t.tBodies[0].insertRow();
    r.forEach((v) => { tr.insertCell().textContent = v; });
  });
  return t;
}
