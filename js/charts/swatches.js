import { svg, html, clear } from "../svg.js";
import { linear, spread } from "../geom.js";
import { mark, dataTable } from "./marks.js";
import { withFocusKept } from "../ui/keepfocus.js";
import { fill } from "../i18n.js";

const X = linear([1, 5], [50, 320]);    // colour depth
const Y = linear([1, 5], [225, 55]);    // tannin (headroom above the top row)
// Whites: most styles share one sweetness score, so depth runs down the page and sweetness
// becomes columns (colourChart.bands); labels are spread vertically so none overlap.
// The swatch row above is the large-target, keyboard and screen-reader way in (the hidden
// table carries the values); band marks are pointer-only, tapped via their label strip,
// like the radar vertices.
const BY = linear([1, 5], [60, 410]);

function gradient(id, c, edge) {
  return svg("radialGradient", { id }, [
    svg("stop", { offset: "0", "stop-color": c.core }),
    svg("stop", { offset: ".82", "stop-color": c.rim }),
    svg("stop", { offset: "1", "stop-color": edge }),
  ]);
}

export function renderSwatches(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart swatches" });
  container.append(root);
  const byId = Object.fromEntries(data.items.map((r) => [r.id, r]));
  const cc = data.colourChart;
  const yi = data.radarAxes.findIndex((a) => a.id === cc.yAxis);
  const yOf = (r) => r.radar[yi];

  function scatterPlot(shown, extra) {
    return svg("svg", { class: "swatch-scatter", viewBox: "0 0 360 270", role: "group", "aria-label": i18n.t(data.sections.colour.title) }, [
      svg("defs", {}, data.items.map((r) => gradient(`swatch-sc-${r.id}`, r.colour, cc.edge))),
      svg("line", { class: "grid", x1: 30, y1: 240, x2: 340, y2: 240 }),
      svg("line", { class: "grid", x1: 30, y1: 20, x2: 30, y2: 240 }),
      svg("text", { class: "axis-lbl", x: 30, y: 258, text: i18n.ui("colour.pale") }),
      svg("text", { class: "axis-lbl", x: 340, y: 258, "text-anchor": "end", text: i18n.ui("colour.xHi") }),
      svg("text", { class: "axis-lbl", x: 36, y: 30, text: i18n.ui("colour.yHi") }),
      svg("text", { class: "axis-lbl", x: 36, y: 234, text: i18n.ui("colour.yLo") }),
      ...data.items.map((r) => {
        const x = X(r.colour.depth), y = Y(yOf(r));
        const l = cc.labels[r.id];
        return mark({ regionId: r.id, x, y, hitR: 28, className: shown(r.id) ? "" : "is-faded",
          key: `disc:${r.id}`,
          label: `${r.short}: ${i18n.t(extra(r))}`, onActivate: () => onSelect(r.id, extra(r)),
          children: [
            svg("circle", { class: cc.outline ? "disc is-outlined" : "disc", cx: x, cy: y, r: 15, fill: `url(#swatch-sc-${r.id})` }),
            svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor ?? "middle", text: r.short }),
          ] });
      }),
    ]);
  }

  function bandPlot(shown, extra) {
    const cols = cc.bands.map((b) => {
      const members = data.items.filter((r) => yOf(r) === b.value);
      const ys = members.map((r) => BY(r.colour.depth));
      return { b, members, ys, ly: spread(ys, { gap: 17, lo: 50, hi: 420 }) };
    });
    return svg("svg", { class: "swatch-scatter is-bands", viewBox: "0 0 360 440", role: "group", "aria-label": i18n.t(data.sections.colour.title) }, [
      svg("defs", {}, data.items.map((r) => gradient(`swatch-sc-${r.id}`, r.colour, cc.edge))),
      svg("line", { class: "grid", x1: 0, y1: 34, x2: 360, y2: 34 }),
      ...cc.bands.map((b) => svg("text", { class: "axis-lbl", x: b.x, y: 24, "text-anchor": "middle", text: i18n.t(b.label) })),
      svg("text", { class: "axis-lbl", x: 4, y: 52, text: `↑ ${i18n.ui("colour.pale")}` }),
      svg("text", { class: "axis-lbl", x: 4, y: 434, text: `↓ ${i18n.ui("colour.xHi")}` }),
      ...cols.flatMap(({ b, members, ys, ly }) => members.map((r, k) => {
        const x = b.x, y = ys[k], tx = x + 16, cy = ly[k];
        return mark({ regionId: r.id, x, y, hitR: 0, focusable: false, a11yHidden: true, className: shown(r.id) ? "" : "is-faded",
          key: `disc:${r.id}`, label: `${r.short}: ${i18n.t(extra(r))}`, onActivate: () => onSelect(r.id, extra(r)),
          children: [
            svg("rect", { class: "hit", x: tx - 2, y: cy - 8, width: 104, height: 16 }),
            Math.abs(cy - y) > 1 ? svg("line", { class: "leader", x1: x + 9, y1: y, x2: tx - 3, y2: cy }) : null,
            svg("circle", { class: cc.outline ? "disc is-outlined" : "disc", cx: x, cy: y, r: 8, fill: `url(#swatch-sc-${r.id})` }),
            svg("text", { class: "lbl", x: tx, y: cy + 4, "text-anchor": "start", text: r.short }),
          ] });
      })),
    ]);
  }

  function draw() {
    const shown = (id) => focus.isShown(id);
    const extra = (r) => {
      const v = { d: r.colour.depth, y: yOf(r) };
      return { en: fill(i18n.uiIn("en", "colour.detail"), v), zh: fill(i18n.uiIn("zh", "colour.detail"), v) };
    };

    withFocusKept(root, () => {
      const row = html("div", { class: `swatch-row${data.items.length > 8 ? " is-dense" : ""}` }, cc.rowOrder.map((id) => {
        const r = byId[id];
        return html("button", { type: "button", class: `swatch${shown(id) ? "" : " is-faded"}`, "data-region": id,
          "data-key": `swatch:${id}`,
          onclick: () => onSelect(id, extra(r)) }, [
          svg("svg", { viewBox: "0 0 80 80", "aria-hidden": "true" }, [
            svg("defs", {}, [gradient(`swatch-row-${id}`, r.colour, cc.edge)]),
            svg("circle", { cx: 40, cy: 40, r: 36, fill: `url(#swatch-row-${id})`, class: cc.outline ? "is-outlined" : null }),
          ]),
          html("span", { class: "sw-name", text: r.short }),
          html("span", { class: "sw-label", text: [r.colour.label, r.colour.transparency].filter(Boolean).map((x) => i18n.t(x)).join(" · ") }),
        ]);
      }));


      clear(root).append(
        row,
        html("div", { class: "swatch-plot" }, [cc.layout === "bands" ? bandPlot(shown, extra) : scatterPlot(shown, extra)]),
        html("p", { class: "callout", text: i18n.t(data.sections.colour.takeaway) }),
        html("p", { class: "note", text: i18n.t(data.colourNote) }),
        dataTable(document, i18n.t(data.sections.colour.title), [i18n.ui("chart.region"), i18n.ui("colour.depth"), i18n.ui("colour.y")],
          data.items.map((r) => [r.name, r.colour.depth, yOf(r)]))
      );
    });
  }

  draw();
  return { update: draw };
}
