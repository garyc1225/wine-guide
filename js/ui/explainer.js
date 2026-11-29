import { html, clear } from "../svg.js";
import { sensory } from "../../data/sensory.js";

// "How the dimensions work": a collapsed <details> in the Sensory profile section.
export function renderExplainer(container, data, { i18n }) {
  const cards = sensory.axes[data.id];
  if (!cards) return { update: () => {} };
  let open = false;
  const root = html("div", { class: "chart explainer-wrap" });
  container.append(root);

  function draw() {
    const d = html("details", { class: "sensory-explainer", open, ontoggle: (e) => { open = e.target.open; } }, [
      html("summary", { text: i18n.ui("explainer.title") }),
      html("h3", { text: i18n.ui("explainer.axes") }),
      html("div", { class: "axis-cards" }, data.radarAxes.map((ax) => html("div", { class: "axis-card", "data-axis": ax.id }, [
        html("h4", { text: i18n.t(ax.label) }),
        html("dl", {}, ["what", "from", "does"].flatMap((k) => [
          html("dt", { text: i18n.ui(`explainer.${k}`) }), html("dd", { text: i18n.t(cards[ax.id][k]) })])),
      ]))),
      html("h3", { text: i18n.ui("explainer.interactions") }),
      html("ol", { class: "interactions" }, sensory.interactions.map((r) => html("li", { "data-rule": r.id, text: i18n.t(r.text) }))),
      html("h3", { text: i18n.ui("explainer.balance") }),
      html("p", { class: "balance", text: i18n.t(sensory.balance) }),
    ]);
    clear(root).append(d);
  }

  draw();
  return { update: () => {}, onLang: draw };
}
