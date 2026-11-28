import { svg, html, clear } from "../svg.js";
import { linear } from "../geom.js";
import { mark, dataTable } from "./marks.js";
import { withFocusKept } from "../ui/keepfocus.js";

const ROW_ORDER = ["burgundy", "barbaresco", "barolo", "south-rhone", "bordeaux", "north-rhone"];
const X = linear([1, 5], [50, 320]);    // colour depth
const Y = linear([1, 5], [225, 55]);    // tannin (headroom above the top row)
// Label offsets chosen to avoid overlaps at these coordinates.
const LABEL = {
  burgundy: { dx: 0, dy: 30 }, barbaresco: { dx: 0, dy: 30 }, barolo: { dx: 22, dy: -2, anchor: "start" },
  "south-rhone": { dx: 0, dy: 30 }, bordeaux: { dx: 0, dy: 30 }, "north-rhone": { dx: 0, dy: -24 },
};

function gradient(id, c) {
  return svg("radialGradient", { id }, [
    svg("stop", { offset: "0", "stop-color": c.core }),
    svg("stop", { offset: ".82", "stop-color": c.rim }),
    svg("stop", { offset: "1", "stop-color": "#f3e6e2" }),
  ]);
}

export function renderSwatches(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart swatches" });
  container.append(root);
  const byId = Object.fromEntries(data.regions.map((r) => [r.id, r]));

  function draw() {
    const shown = (id) => focus.isShown(id);
    const extra = (r) => ({
      en: `Colour depth ${r.colour.depth} / 5 · tannin ${r.radar[0]} / 5`,
      zh: `顏色深度 ${r.colour.depth} / 5 · 單寧 ${r.radar[0]} / 5`,
    });

    withFocusKept(root, () => {
      const row = html("div", { class: "swatch-row" }, ROW_ORDER.map((id) => {
        const r = byId[id];
        return html("button", { type: "button", class: `swatch${shown(id) ? "" : " is-faded"}`, "data-region": id,
          "data-key": `swatch:${id}`,
          onclick: () => onSelect(id, extra(r)) }, [
          svg("svg", { viewBox: "0 0 80 80", "aria-hidden": "true" }, [
            svg("defs", {}, [gradient(`swatch-row-${id}`, r.colour)]),
            svg("circle", { cx: 40, cy: 40, r: 36, fill: `url(#swatch-row-${id})` }),
          ]),
          html("span", { class: "sw-name", text: r.name }),
          html("span", { class: "sw-label", text: `${i18n.t(r.colour.label)} · ${i18n.t(r.colour.transparency)}` }),
        ]);
      }));

      const scatter = svg("svg", { class: "swatch-scatter", viewBox: "0 0 360 270", role: "group", "aria-label": i18n.t(data.sections.colour.title) }, [
        svg("defs", {}, data.regions.map((r) => gradient(`swatch-sc-${r.id}`, r.colour))),
        svg("line", { class: "grid", x1: 30, y1: 240, x2: 340, y2: 240 }),
        svg("line", { class: "grid", x1: 30, y1: 20, x2: 30, y2: 240 }),
        svg("text", { class: "axis-lbl", x: 30, y: 258, text: i18n.ui("colour.pale") }),
        svg("text", { class: "axis-lbl", x: 340, y: 258, "text-anchor": "end", text: i18n.ui("colour.dark") }),
        svg("text", { class: "axis-lbl", x: 36, y: 30, text: i18n.ui("colour.tanninHigh") }),
        svg("text", { class: "axis-lbl", x: 36, y: 234, text: i18n.ui("colour.tanninLow") }),
        ...data.regions.map((r) => {
          const x = X(r.colour.depth), y = Y(r.radar[0]);
          const l = LABEL[r.id];
          return mark({ regionId: r.id, x, y, hitR: 28, className: shown(r.id) ? "" : "is-faded",
            key: `disc:${r.id}`,
            label: `${r.name}: ${i18n.t(extra(r))}`, onActivate: () => onSelect(r.id, extra(r)),
            children: [
              svg("circle", { class: "disc", cx: x, cy: y, r: 15, fill: `url(#swatch-sc-${r.id})` }),
              svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor ?? "middle", text: r.name }),
            ] });
        }),
      ]);

      clear(root).append(
        row,
        html("div", { class: "swatch-plot" }, [scatter]),
        html("p", { class: "callout", text: i18n.t(data.sections.colour.takeaway) }),
        html("p", { class: "note", text: i18n.t(data.colourNote) }),
        dataTable(document, i18n.t(data.sections.colour.title), [i18n.ui("chart.region"), i18n.ui("colour.depth"), i18n.ui("colour.tannin")],
          data.regions.map((r) => [r.name, r.colour.depth, r.radar[0]]))
      );
    });
  }

  draw();
  return { update: draw };
}
