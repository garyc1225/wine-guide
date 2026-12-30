import { html, clear } from "../svg.js";
import { withFocusKept } from "../ui/keepfocus.js";

// North → south "metro line": one <ol> per group (Chablis, Côte de Nuits, Côte de Beaune, Mâconnais).
// Station name and Grand Cru chips open the detail card via onOpen(key).
export function renderSlopeLine(container, guide, { i18n, focus, onOpen }) {
  const root = html("div", { class: "slopeline" });
  container.append(root);
  const gcsOf = (id) => guide.grandsCrus.filter((g) => g.villages.includes(id));

  function station(v, lang) {
    const gcs = gcsOf(v.id);
    return html("li", { class: `station${focus.isShown(v.id) ? "" : " is-faded"}`, id: `station-${v.id}`, "data-village": v.id }, [
      html("span", { class: `wine-dot is-${v.known}`, "aria-hidden": "true" }),
      html("button", { type: "button", class: "station-name", "data-key": `station:${v.id}`, onclick: () => onOpen(`village:${v.id}:${v.id}`) }, [
        html("span", { class: "vname", text: v.name }),
        lang === "zh" ? html("span", { class: "zh-name", lang: "zh-Hant-TW", text: v.zhName }) : null,
        html("span", { class: "visually-hidden", text: ` · ${i18n.ui(`known.${v.known}`)}` }),
      ]),
      html("p", { class: "station-char", text: i18n.t(v.character) }),
      gcs.length ? html("ul", { class: "gc-chips", "aria-label": i18n.ui("level.gc") }, gcs.map((g) => html("li", {}, [
        html("button", { type: "button", class: "chip gc-chip", "data-gc": g.id, "data-key": `gc:${g.id}:${v.id}`, onclick: () => onOpen(`gc:${g.id}:${v.id}`) }, [
          html("span", { class: "name", text: g.name }),
          lang === "zh" && g.zh ? html("span", { class: "zh-name", lang: "zh-Hant-TW", text: g.zh }) : null,
          g.villages.length > 1 ? html("span", { class: "shared", text: i18n.ui("slope.shared") }) : null,
        ]),
      ]))) : null,
    ]);
  }

  function draw() {
    const lang = i18n.getLang();
    withFocusKept(root, () => {
      const legend = html("p", { class: "slope-legend" }, [
        html("span", { text: i18n.ui("slope.legend") }),
        ...["red", "white", "both"].map((k) => html("span", { class: "legend-item" }, [
          html("span", { class: `wine-dot is-${k}`, "aria-hidden": "true" }), i18n.ui(`known.${k}`)])),
      ]);
      clear(root).append(legend, ...guide.groups.flatMap((g) => [
        html("h3", { class: "slope-side", text: i18n.t(g.name) }),
        html("ol", { class: `slope-line${focus.isActive() ? " is-focusing" : ""}` },
          guide.items.filter((v) => v.group === g.id).map((v) => station(v, lang))),
      ]));
    });
  }

  draw();
  return { update: draw };
}
