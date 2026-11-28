import { html, clear } from "../svg.js";
import { withFocusKept } from "./keepfocus.js";

// A row of region chips bound to the shared focus. Every section gets its own row.
export function renderChips(container, regions, { i18n, focus }) {
  const list = html("ul", { class: "chips", "aria-label": i18n.ui("legend.hint") });
  container.append(list);

  function draw() {
    const lang = i18n.getLang();
    list.setAttribute("aria-label", i18n.ui("legend.hint"));
    list.classList.toggle("is-focusing", focus.isActive());
    withFocusKept(list, () => {
      clear(list).append(...regions.map((r) =>
        html("li", {}, [
          html("button", {
            type: "button", class: "chip", "data-region": r.id, "data-key": `chip:${r.id}`,
            "aria-pressed": String(focus.has(r.id)),
            style: `--chip-c: var(--c-${r.id})`, onclick: () => focus.toggle(r.id),
          }, [
            html("span", { class: "dot", "aria-hidden": "true" }),
            html("span", { class: "name", text: r.name }),
            lang === "zh" && r.zhName ? [
              document.createTextNode(" "),
              html("span", { class: "zh-name", lang: "zh-Hant-TW", text: r.zhName })
            ] : null,
          ]),
        ])
      ));
    });
  }
  draw();
  return { update: draw };
}
