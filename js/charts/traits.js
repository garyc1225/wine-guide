import { svg, html } from "../svg.js";
import { linear } from "../geom.js";
import { traitValue, reasonFor, foodLine, exceptionsFor, round1 } from "../traits.js";

// "What it adds up to": derived traits for the radar's pair. Returns a DOM node.
export function traitStrip({ guide, a, b, colourA, colourB, i18n, showFormula, onToggle }) {
  const X = linear([1, 5], [8, 192]);
  const sep = i18n.getLang() === "zh" ? "：" : ": ";
  const fmt = (t, v) => (v === null ? (t.na ? i18n.t(t.na) : i18n.ui("traits.na")) : round1(v).toFixed(1));

  const rows = guide.traits.map((t) => {
    const va = traitValue(guide, t, a), vb = traitValue(guide, t, b);
    const reasons = [[a, va], [b, vb]].map(([it, v]) => (v === null ? null : `${it.short}${sep}${reasonFor(guide, t, it, i18n)}`)).filter(Boolean);
    return html("div", { class: "trait-row", "data-trait": t.id }, [
      html("div", { class: "trait-head" }, [
        html("span", { class: "trait-label", text: i18n.t(t.label) }),
        html("span", { class: "trait-values" }, [
          html("span", { style: `color: ${colourA}`, text: "●" }), ` ${a.short} ${fmt(t, va)} · `,
          html("span", { style: `color: ${colourB}`, text: "○" }), ` ${b.short} ${fmt(t, vb)}`,
        ]),
      ]),
      va === null && vb === null ? null : svg("svg", { class: "trait-track", viewBox: "0 0 200 16", "aria-hidden": "true" }, [
        svg("line", { class: "grid", x1: X(1), y1: 8, x2: X(5), y2: 8 }),
        va === null ? null : svg("circle", { class: "dot-a", cx: X(va), cy: 8, r: 5, style: `--c: ${colourA}` }),
        vb === null ? null : svg("circle", { class: "dot-b", cx: X(vb), cy: 8, r: 5, style: `--c: ${colourB}` }),
      ]),
      ...reasons.map((r) => html("p", { class: "trait-reason", text: r })),
      showFormula ? html("p", { class: "trait-formula", text: i18n.t(t.formula) }) : null,
    ]);
  });

  const ex = exceptionsFor(guide, [a, b]);
  return html("div", { class: "traits" }, [
    html("h3", { class: "traits-title", text: i18n.ui("traits.title") }),
    ...rows,
    html("button", { type: "button", class: "btn traits-toggle", "data-key": "traits-toggle", "aria-expanded": String(showFormula),
      onclick: onToggle, text: i18n.ui(showFormula ? "traits.hide" : "traits.how") }),
    html("h4", { class: "traits-sub", text: i18n.ui("traits.food") }),
    ...[a, b].map((it, i) => html("p", { class: "trait-food" }, [
      html("span", { class: i ? "who-b" : "who-a", style: `color: ${i ? colourB : colourA}`, text: `${i ? "○" : "●"} ${it.short}` }),
      `${sep}${foodLine(guide, it, i18n)}`,
    ])),
    html("p", { class: "note trait-caveat", text: [i18n.ui("traits.caveat"), ...(ex.length ? [i18n.ui("traits.exceptions"), ...ex.map((e) => i18n.t(e.text))] : [])].join(" ") }),
  ]);
}
