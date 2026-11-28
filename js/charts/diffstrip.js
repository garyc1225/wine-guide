import { svg, html } from "../svg.js";
import { linear } from "../geom.js";

// Dumbbell strip: one row per axis, sorted by gap. Returns a DOM node.
export function diffStrip({ rows, a, b, colourA, colourB, axisLabel, i18n, showTable, onToggleTable }) {
  const W = 340, rowH = 30, top = 18;
  const X = linear([1, 5], [140, 300]);
  const strip = svg("svg", { class: "diffstrip", viewBox: `0 0 ${W} ${top + rows.length * rowH}`, "aria-hidden": "true" }, [
    svg("text", { class: "axis-lbl", x: X(1), y: 10, "text-anchor": "middle", text: "1" }),
    svg("text", { class: "axis-lbl", x: X(5), y: 10, "text-anchor": "middle", text: "5" }),
    ...rows.map((r, i) => {
      const y = top + i * rowH + rowH / 2;
      const [lo, hi] = [Math.min(r.a, r.b), Math.max(r.a, r.b)];
      return svg("g", { class: "row", "data-axis": r.axis }, [
        svg("text", { class: "lbl lbl-sm", x: 0, y: y + 4, text: axisLabel(r.axis) }),
        svg("line", { class: "grid", x1: X(1), y1: y, x2: X(5), y2: y }),
        svg("line", { class: "gap", x1: X(lo), y1: y, x2: X(hi), y2: y }),
        svg("circle", { class: "dot-a", cx: X(r.a), cy: y, r: 5, style: `--c: ${colourA ?? `var(--c-${a.group})`}` }),
        svg("circle", { class: "dot-b", cx: X(r.b), cy: y, r: 5, style: `--c: ${colourB ?? `var(--c-${b.group})`}` }),
        r.abs ? svg("text", { class: "gap-lbl", x: X(hi) + 9, y: y + 4, text: `${r.diff > 0 ? "+" : "−"}${r.abs}` }) : null,
      ].filter(Boolean));
    }),
  ]);

  const toggle = html("button", { type: "button", class: "btn table-toggle", "data-key": "table-toggle", "aria-expanded": String(showTable),
    onclick: onToggleTable, text: i18n.ui(showTable ? "table.hide" : "table.view") });

  const table = showTable ? html("table", { class: "diff-table" }, [
    html("thead", {}, [html("tr", {}, [
      html("th", { text: "" }),
      html("th", { text: a.short }),
      html("th", { text: b.short })
    ].filter(Boolean))]),
    html("tbody", {}, rows.map((r) => html("tr", {}, [
      html("th", { text: axisLabel(r.axis) }),
      html("td", { text: r.a }),
      html("td", { text: r.b })
    ].filter(Boolean)))),
  ]) : null;

  return html("div", { class: "diffstrip-wrap" }, [strip, toggle, table].filter(Boolean));
}
