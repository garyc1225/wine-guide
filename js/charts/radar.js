import { svg, html, clear } from "../svg.js";
import { radarPoint, polygonPoints } from "../geom.js";
import { compareRadar, summarize, pickPair } from "../summary.js";
import { mark, dataTable } from "./marks.js";
import { diffStrip } from "./diffstrip.js";
import { traitStrip } from "./traits.js";
import { withFocusKept } from "../ui/keepfocus.js";
import { fill } from "../i18n.js";

const S = 300, C = 150, R = 100;

export function renderRadar(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart radar" });
  container.append(root);
  const byId = Object.fromEntries(data.items.map((r) => [r.id, r]));
  const ids = data.items.map((r) => r.id);
  const axes = data.radarAxes;
  const axisLabel = (id) => i18n.t(axes.find((a) => a.id === id).label);
  const shortAxisLabel = (id) => i18n.t(axes.find((a) => a.id === id).short);
  let local = [...data.radarDefault];
  let showTable = false;
  let showFormula = false;
  // Burgundy colours the pair by role (first / second village): 12 villages can't each
  // have a colour-blind-safe hue. Reds and Whites colour by region group.
  const colourOf = (it, role) => (data.radarRoles ? `var(--c-role-${role})` : `var(--c-${it.group})`);

  // Optgroups only when a group holds several items (Whites); Reds stays a flat list.
  const grouped = data.legend !== "flat" && data.groups.some((g) => data.items.filter((it) => it.group === g.id).length > 1);

  function select(name, value) {
    const opt = (r) => html("option", { value: r.id, selected: r.id === value, text: r.short });
    const options = grouped
      ? data.groups.map((g) => html("optgroup", { label: i18n.t(g.name) }, data.items.filter((it) => it.group === g.id).map(opt)))
      : data.items.map(opt);
    return html("label", {}, [
      html("span", { class: "visually-hidden", text: i18n.ui(name === "a" ? "radar.pickA" : "radar.pickB") }),
      html("select", { class: "select", name, "data-key": `pick:${name}`, onchange: (e) => choose(name, e.target.value) }, options),
    ]);
  }

  function choose(name, value) {
    const f = focus.get();
    const i = name === "a" ? 0 : 1;
    // Special case: one region F focused, user sets picker B to F → swap
    if (f.length === 1 && i === 1 && value === f[0]) {
      const other = pickPair(f, local, ids)[1];
      local = [f[0], other];
      focus.set([other]);
      return;
    }
    const pair = pickPair(f, local, ids);
    if (pair[1 - i] === value) pair[1 - i] = pair[i];
    pair[i] = value;
    if (f.length >= 2) focus.set([...pair, ...f.slice(2).filter((id) => !pair.includes(id))]);
    else if (f.length === 1 && i === 0) { local = [pair[1], pair[0]]; focus.set([value]); }
    else { local = f.length === 1 ? [pair[1], pair[0]] : pair; draw(); }
  }

  function draw() {
    withFocusKept(root, () => {
      const f = focus.get();
      const [aId, bId] = pickPair(f, local, ids);
      const a = byId[aId], b = byId[bId];
      const n = axes.length;
      const rows = compareRadar(a.radar, b.radar, axes.map((x) => x.id));
      const labels = Object.fromEntries(axes.map((x) => [x.id, x.label]));

      // Vertex marks: only render one mark per axis when A and B have the same value
      const marks = [];
      for (let i = 0; i < a.radar.length; i++) {
        const v = a.radar[i];
        const p = radarPoint({ i, n, value: v, max: 5, r: R, cx: C, cy: C });
        const shared = b.radar[i] === v;
        marks.push(mark({
          regionId: a.id,
          x: p.x,
          y: p.y,
          hitR: 16,
          focusable: false,
          a11yHidden: true,
          key: `vtx:${a.id}:${axes[i].id}`,
          label: shared ? `${a.short}, ${b.short} · ${axisLabel(axes[i].id)} ${v}` : `${a.short} · ${axisLabel(axes[i].id)} ${v}`,
          onActivate: () => onSelect(a.id, { en: `${axes[i].label.en}: ${v} / 5`, zh: `${axes[i].label.zh}：${v} / 5` }),
          children: [svg("circle", { class: "vtx vtx-a", cx: p.x, cy: p.y, r: 3,
            style: `--c: ${colourOf(a, "a")}` })],
        }));
        // Only add B's mark if the value differs
        if (!shared) {
          const pB = radarPoint({ i, n, value: b.radar[i], max: 5, r: R, cx: C, cy: C });
          marks.push(mark({
            regionId: b.id,
            x: pB.x,
            y: pB.y,
            hitR: 16,
            focusable: false,
            a11yHidden: true,
            key: `vtx:${b.id}:${axes[i].id}`,
            label: `${b.short} · ${axisLabel(axes[i].id)} ${b.radar[i]}`,
            onActivate: () => onSelect(b.id, { en: `${axes[i].label.en}: ${b.radar[i]} / 5`, zh: `${axes[i].label.zh}：${b.radar[i]} / 5` }),
            children: [svg("circle", { class: "vtx vtx-b", cx: pB.x, cy: pB.y, r: 3,
              style: `--c: ${colourOf(b, "b")}` })],
          }));
        }
      }

      const chart = svg("svg", { class: "radar-plot", viewBox: "-40 0 380 300", role: "group", "aria-label": `${a.short} ${i18n.ui("radar.vs")} ${b.short}` }, [
        ...[1, 2, 3, 4, 5].map((k) => svg("polygon", { class: "grid-soft", points: polygonPoints({ values: Array(n).fill(k), max: 5, r: R, cx: C, cy: C }) })),
        ...axes.map((ax, i) => {
          const end = radarPoint({ i, n, value: 5, max: 5, r: R, cx: C, cy: C });
          const lab = radarPoint({ i, n, value: 6.1, max: 5, r: R, cx: C, cy: C });
          const anchor = Math.abs(lab.x - C) < 4 ? "middle" : lab.x > C ? "start" : "end";
          return svg("g", {}, [
            svg("line", { class: "grid-soft", x1: C, y1: C, x2: end.x, y2: end.y }),
            svg("text", { class: "axis-lbl", x: lab.x, y: lab.y + 3, "text-anchor": anchor, text: shortAxisLabel(ax.id) }),
          ].filter(Boolean));
        }),
        svg("polygon", { class: "shape shape-a", points: polygonPoints({ values: a.radar, max: 5, r: R, cx: C, cy: C }), style: `--c: ${colourOf(a, "a")}` }),
        svg("polygon", { class: "shape shape-b", points: polygonPoints({ values: b.radar, max: 5, r: R, cx: C, cy: C }), style: `--c: ${colourOf(b, "b")}` }),
        ...marks,
      ].filter(Boolean));

      const firstTwo = f.length >= 3 ? html("p", { class: "radar-firsttwo", text: fill(i18n.ui("radar.firstTwo"), { n: f.length }) }) : null;

      const marked = data.radarRoles || a.group === b.group;
      clear(root).append(...[
        // Same region = same colour: name the solid (●) and dashed (○) outlines.
        html("p", { class: "radar-title" }, [
          html("span", { class: "who-a", style: `color: ${colourOf(a, "a")}`, text: marked ? `● ${a.short}` : a.short }),
          ` ${i18n.ui("radar.vs")} `,
          html("span", { class: "who-b", style: `color: ${colourOf(b, "b")}`, text: marked ? `○ ${b.short}` : b.short }),
        ]),
        firstTwo,
        html("div", { class: "pair-pick" }, [
          select("a", a.id),
          html("span", { text: i18n.ui("radar.vs") }),
          select("b", b.id)
        ].filter(Boolean)),
        html("div", { class: "chips presets", role: "group", "aria-label": i18n.ui("radar.presets") },
          data.radarPresets.map(([p, q]) => {
            const isActive = f.length >= 2 && ((f[0] === p && f[1] === q) || (f[0] === q && f[1] === p));
            return html("button", {
              type: "button",
              class: "chip",
              "data-key": `preset:${p}-${q}`,
              "aria-pressed": String(isActive),
              onclick: () => focus.set(isActive ? f.slice(2) : [p, q]),
              text: `${byId[p].short} × ${byId[q].short}`
            });
          })),
        html("div", { class: "radar-grid" }, [
          chart,
          diffStrip({ rows, a, b, colourA: colourOf(a, "a"), colourB: colourOf(b, "b"), axisLabel, i18n, showTable, onToggleTable: () => { showTable = !showTable; draw(); } }),
        ].filter(Boolean)),
        html("p", { class: "callout radar-summary", text: summarize(rows, { a: a.short, b: b.short, labels, lang: i18n.getLang() }) }),
        data.traits ? traitStrip({ guide: data, a, b, colourA: colourOf(a, "a"), colourB: colourOf(b, "b"), i18n,
          showFormula, onToggle: () => { showFormula = !showFormula; draw(); } }) : null,
        showTable ? null : dataTable(document, `${a.short} ${i18n.ui("radar.vs")} ${b.short}`, ["", a.short, b.short],
          axes.map((ax, i) => [axisLabel(ax.id), a.radar[i], b.radar[i]]))
      ].filter(Boolean));
    });
  }

  draw();
  return { update: draw };
}
