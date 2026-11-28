import { svg, html, clear } from "../svg.js";

// Schematic east-facing hillside (west left, east right): where each level of vineyard sits.
// Not to scale. Points chosen so every band label sits just above the slope line.
const PTS = [[0, 30], [50, 32], [100, 46], [135, 62], [160, 76], [185, 90], [230, 112], [280, 130], [320, 140], [360, 144]];
const LABEL = {
  // Each label starts just right of its point and sits above the line; the slope falls away
  // to the right, so clearance grows along the text.
  hautes: [4, 20, "start"], "pc-high": [104, 40, "start"], gc: [172, 72, "start"],
  "pc-low": [208, 92, "start"], village: [266, 116, "start"], regional: [304, 128, "start"],
};

// Catmull-Rom through the points, as cubic Béziers.
function smooth(pts) {
  const r = (n) => Math.round(n * 10) / 10;
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    d += ` C${r(p1[0] + (p2[0] - p0[0]) / 6)} ${r(p1[1] + (p2[1] - p0[1]) / 6)} ${r(p2[0] - (p3[0] - p1[0]) / 6)} ${r(p2[1] - (p3[1] - p1[1]) / 6)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

export function renderCrossSection(container, guide, { i18n }) {
  const root = html("div", { class: "chart crosssection" });
  container.append(root);
  const cs = guide.crossSection;
  const line = smooth(PTS);

  function draw() {
    const bands = cs.bands.map((b) => i18n.t(b.label));
    const plot = svg("svg", { viewBox: "0 0 360 176", role: "img",
      "aria-label": `${i18n.ui("slope.crossLabel")}: ${bands.join(" → ")}. ${i18n.t(cs.callout)}` }, [
      svg("path", { class: "hill", d: `${line} L360 176 L0 176 Z` }),
      svg("path", { class: "slope", d: line }),
      svg("path", { class: "slope-gc", d: smooth(PTS.slice(3, 6)) }),
      ...cs.bands.map((b) => {
        const [x, y, anchor] = LABEL[b.id];
        return svg("text", { class: `band${b.id === "gc" ? " is-gc" : ""}`, x, y, "text-anchor": anchor, text: i18n.t(b.label) });
      }),
      svg("text", { class: "axis-lbl", x: 4, y: 170, text: i18n.t(cs.west) }),
      svg("text", { class: "axis-lbl", x: 356, y: 170, "text-anchor": "end", text: i18n.t(cs.east) }),
    ]);
    clear(root).append(plot, html("p", { class: "callout", text: i18n.t(cs.callout) }), html("p", { class: "note", text: i18n.t(cs.note) }));
  }

  draw();
  return { update: () => {}, onLang: draw };
}
