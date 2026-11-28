import { svg, html, clear } from "../svg.js";
import { linear } from "../geom.js";
import { mark, dataTable } from "./marks.js";
import { withFocusKept } from "../ui/keepfocus.js";

const W = 360, H = 300;
const X = linear([1, 5], [40, 330]);   // delicate → structured
const Y = linear([1, 5], [250, 30]);   // warm (bottom) → cool (top)

// Label placement per region, chosen to avoid collisions at these coordinates.
const LABEL = {
  barolo: { dx: -10, dy: -10, anchor: "end" },
  barbaresco: { dx: 0, dy: 22, anchor: "middle" },
  burgundy: { dx: 0, dy: -14, anchor: "middle" },
  "north-rhone": { dx: -12, dy: 4, anchor: "end" },
  "south-rhone": { dx: 0, dy: -14, anchor: "middle" },
  bordeaux: { dx: 0, dy: 24, anchor: "middle" },
};

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x));

export function renderCompass(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart compass" });
  container.append(root);

  function draw() {
    withFocusKept(root, () => {
      const shown = (id) => focus.isShown(id);
      const story = data.stories.find((s) => sameSet(s.focus, focus.get())) ?? null;
      const P = Object.fromEntries(data.regions.map((r) => [r.id, { x: X(r.map[0]), y: Y(r.map[1]) }]));

      const plot = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": i18n.t(data.sections.map.kicker) }, [
        svg("line", { class: "grid", x1: X(3), y1: 20, x2: X(3), y2: 260 }),
        svg("line", { class: "grid", x1: 30, y1: Y(3), x2: 340, y2: Y(3) }),
        svg("text", { class: "quad", x: 42, y: 36, text: i18n.t(data.quadrants.tl) }),
        svg("text", { class: "quad", x: 328, y: 36, "text-anchor": "end", text: i18n.t(data.quadrants.tr) }),
        svg("text", { class: "quad", x: 42, y: 246, text: i18n.t(data.quadrants.bl) }),
        svg("text", { class: "quad", x: 328, y: 246, "text-anchor": "end", text: i18n.t(data.quadrants.br) }),
        svg("text", { class: "axis-lbl", x: 40, y: 294, text: i18n.ui("compass.delicate") }),
        svg("text", { class: "axis-lbl", x: 330, y: 294, "text-anchor": "end", text: i18n.ui("compass.structured") }),
        svg("text", { class: "axis-lbl", x: X(3) + 6, y: 16, text: `↑ ${i18n.ui("compass.cool")}` }),
        svg("text", { class: "axis-lbl", x: X(3) + 6, y: 268, text: `↓ ${i18n.ui("compass.warm")}` }),
        // style-range blobs (conceptual, not confidence intervals)
        ...data.regions.filter((r) => shown(r.id)).map((r) =>
          svg("ellipse", { class: "range", cx: P[r.id].x, cy: P[r.id].y, rx: 34, ry: 20, style: `--c: var(--c-${r.id})` })),
        // story leader line between the two focused regions
        story ? (() => {
          const [a, b] = story.focus.map((id) => P[id]);
          const mx = (a.x + b.x) / 2, my = Math.max(a.y, b.y) + 36;
          return svg("path", { class: "story-link", d: `M${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}` });
        })() : null,
        ...data.regions.map((r) => {
          const { x, y } = P[r.id];
          const l = LABEL[r.id];
          const m = mark({
            regionId: r.id, x, y, hitR: 28, className: shown(r.id) ? "" : "is-faded",
            label: `${r.name}: ${i18n.t(r.persona)}`,
            key: `mark:${r.id}`,
            onActivate: () => onSelect(r.id, { en: `Map position ${r.map[0]} structured · ${r.map[1]} cool (1–5)`, zh: `座標 結構 ${r.map[0]} · 冷冽 ${r.map[1]}（1–5）` }),
            children: [
              svg("circle", { class: "pt", cx: x, cy: y, r: 6 }),
              svg("text", { class: "lbl", x: x + l.dx, y: y + l.dy, "text-anchor": l.anchor, text: r.name }),
            ],
          });
          m.style.setProperty("--c", `var(--c-${r.id})`);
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
          [i18n.ui("chart.region"), i18n.ui("compass.structured"), i18n.ui("compass.cool")],
          data.regions.map((r) => [r.name, r.map[0], r.map[1]]))
      ].filter(Boolean));
    });
  }

  draw();
  return { update: draw };
}
