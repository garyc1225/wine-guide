import { svg, html, clear } from "../svg.js";
import { linear } from "../geom.js";
import { mark, dataTable } from "./marks.js";
import { withFocusKept } from "../ui/keepfocus.js";
import { fill } from "../i18n.js";

const W = 360, H = 300;
const X = linear([1, 5], [40, 330]);   // delicate → structured
const Y = linear([1, 5], [250, 30]);   // warm (bottom) → cool (top)

// Default quadrant-label positions; a guide may override any corner via compass.quads.
const QUADS = {
  tl: { x: 42, y: 36, anchor: "start" },
  tr: { x: 328, y: 36, anchor: "end" },
  bl: { x: 42, y: 246, anchor: "start" },
  br: { x: 328, y: 246, anchor: "end" },
};

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

export function renderCompass(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart compass" });
  container.append(root);

  function draw() {
    withFocusKept(root, () => {
      const shown = (id) => focus.isShown(id);
      const story = data.stories.find((s) => sameSet(s.focus, focus.get())) ?? null;
      const P = Object.fromEntries(data.items.map((r) => [r.id, { x: X(r.map[0]), y: Y(r.map[1]) }]));

      const inRange = (id) => (data.compass.ranges === "focused" ? focus.has(id) : focus.isShown(id));

      const plot = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": i18n.t(data.sections.map.kicker) }, [
        svg("line", { class: "grid", x1: X(3), y1: 20, x2: X(3), y2: 260 }),
        svg("line", { class: "grid", x1: 30, y1: Y(3), x2: 340, y2: Y(3) }),
        ...Object.entries(QUADS).map(([k, def]) => {
          const q = { ...def, ...data.compass.quads?.[k] };
          return svg("text", { class: "quad", x: q.x, y: q.y, ...(q.anchor === "start" ? {} : { "text-anchor": q.anchor }), text: i18n.t(data.quadrants[k]) });
        }),
        svg("text", { class: "axis-lbl", x: 40, y: 294, text: i18n.ui("compass.xLo") }),
        svg("text", { class: "axis-lbl", x: 330, y: 294, "text-anchor": "end", text: i18n.ui("compass.xHi") }),
        svg("text", { class: "axis-lbl", x: X(3) + 6, y: 16, text: `↑ ${i18n.ui("compass.yHi")}` }),
        svg("text", { class: "axis-lbl", x: X(3) + 6, y: 268, text: `↓ ${i18n.ui("compass.yLo")}` }),
        // style-range blobs (conceptual, not confidence intervals)
        ...data.items.filter((r) => inRange(r.id)).map((r) =>
          svg("ellipse", { class: "range", cx: P[r.id].x, cy: P[r.id].y, rx: 34, ry: 20, style: `--c: var(--c-${r.group})` })),
        // story leader line between the two focused regions
        story ? (() => {
          const [a, b] = story.focus.map((id) => P[id]);
          const mx = (a.x + b.x) / 2, my = Math.max(a.y, b.y) + 36;
          return svg("path", { class: "story-link", d: `M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}` });
        })() : null,
        ...data.items.map((r) => {
          const { x, y } = P[r.id];
          const l = data.compass.labels[r.id];
          const m = mark({
            regionId: r.id, x, y, hitR: 28, className: shown(r.id) ? "" : "is-faded",
            label: `${r.name}: ${i18n.t(r.persona)}`,
            key: `mark:${r.id}`,
            onActivate: () => onSelect(r.id, {
              en: fill(i18n.uiIn("en", "compass.position"), { x: r.map[0], y: r.map[1] }),
              zh: fill(i18n.uiIn("zh", "compass.position"), { x: r.map[0], y: r.map[1] }),
            }),
            children: [
              svg("circle", { class: r.mark === "ring" ? "pt is-ring" : "pt", cx: x, cy: y, r: r.mark === "ring" ? 5 : 6 }),
              svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor, text: r.short }),
            ],
          });
          m.style.setProperty("--c", `var(--c-${r.group})`);
          return m;
        }),
      ]);

      const stories = html("div", { class: "chips story-chips", role: "group", "aria-label": i18n.ui("compass.stories") },
        data.stories.map((s) => html("button", {
          type: "button", class: "chip", "aria-pressed": String(story?.id === s.id),
          "data-key": `story:${s.id}`,
          onclick: () => (story?.id === s.id ? focus.clear() : focus.set(s.focus)), text: i18n.t(s.label),
        })));

      clear(root).append(...[
        plot,
        stories,
        story ? html("p", { class: "callout compass-callout", text: i18n.t(story.callout) }) : null,
        html("p", { class: "note", text: i18n.ui("compass.rangeNote") }),
        dataTable(document, i18n.t(data.sections.map.kicker),
          [i18n.ui("chart.region"), i18n.ui("compass.xHi"), i18n.ui("compass.yHi")],
          data.items.map((r) => [r.name, r.map[0], r.map[1]]))
      ].filter(Boolean));
    });
  }

  draw();
  return { update: draw };
}
