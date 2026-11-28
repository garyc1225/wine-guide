import { svg, html, clear } from "../svg.js";
import { withFocusKept } from "../ui/keepfocus.js";

// Three overlapping wine-glass ring stains. Positions are fixed for three sets.
const RINGS = [{ cx: 128, cy: 108 }, { cx: 212, cy: 108 }, { cx: 170, cy: 176 }];
const R = 74;
const AREAS = {
  a: { x: 84, y: 86 }, b: { x: 256, y: 86 }, c: { x: 170, y: 224 },
  ab: { x: 170, y: 72 }, ac: { x: 124, y: 158 }, bc: { x: 216, y: 158 }, abc: { x: 170, y: 126 },
};
const SET_LABELS = [{ x: 62, y: 24, anchor: "start" }, { x: 278, y: 24, anchor: "end" }, { x: 170, y: 270, anchor: "middle" }];

export function renderRingVenn(container, data, { i18n, focus }) {
  const root = html("div", { class: "chart ringvenn" });
  container.append(root);

  function draw() {
    withFocusKept(root, () => {
      const v = data.venn;
      const groupOf = (id) => data.items.find((it) => it.id === id).group;
      const at = { ...AREAS, ...(v.at ?? {}) };
      const setShown = v.sets.map((s) => s.members.some((id) => focus.isShown(id)));
      const ringOf = { a: [0], b: [1], c: [2], ab: [0, 1], ac: [0, 2], bc: [1, 2], abc: [0, 1, 2] };
      const lang = i18n.getLang();

      const plot = svg("svg", { viewBox: "0 0 340 280", role: "group", "aria-label": i18n.t(data.sections.aroma.kicker) }, [
        ...v.sets.map((s, i) => svg("circle", {
          class: `ring${setShown[i] ? "" : " is-faded-shape"}`,
          cx: RINGS[i].cx,
          cy: RINGS[i].cy,
          r: R,
          style: `--c: var(--c-${groupOf(s.members[0])})`,
        })),
        ...v.sets.map((s, i) => svg("text", {
          class: `set-lbl${setShown[i] ? "" : " is-faded-text"}`,
          "data-set": s.id,
          role: "img",
          "aria-label": i18n.t(s.label),
          x: SET_LABELS[i].x,
          y: SET_LABELS[i].y,
          "text-anchor": SET_LABELS[i].anchor,
          text: i18n.t(s.label),
        })),
        ...Object.entries(v.areas).map(([key, items]) => {
          const faded = !ringOf[key].some((i) => setShown[i]);
          const { x, y } = at[key];
          const lines = items.map((it) => i18n.t(it));

          // Build aria-label: "<sets>: <items>" with lang-appropriate punctuation
          const setIndices = ringOf[key];
          const setsLabel = key === "abc"
            ? i18n.ui("venn.all")
            : setIndices.map((i) => i18n.t(v.sets[i].label)).join(lang === "zh" ? "＋" : " + ");
          const itemSep = lang === "zh" ? "、" : ", ";
          const colonSep = lang === "zh" ? "：" : ": ";
          const itemsLabel = lines.join(itemSep);
          const ariaLabel = `${setsLabel}${colonSep}${itemsLabel}`;

          return svg("text", {
            class: `area${key === "abc" ? " area-core" : ""}${faded ? " is-faded-text" : ""}`,
            "data-area": key,
            role: "img",
            "aria-label": ariaLabel,
            x,
            y: y - ((lines.length - 1) * 11) / 2,
            "text-anchor": "middle",
          }, lines.map((line, i) => svg("tspan", { x, dy: i ? 11 : 0, text: line })));
        }),
      ]);

      clear(root).append(plot, html("p", { class: "note", text: i18n.t(v.note) }));
    });
  }

  draw();
  return { update: draw };
}
