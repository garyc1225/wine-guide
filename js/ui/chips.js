import { html, clear } from "../svg.js";
import { withFocusKept } from "./keepfocus.js";
import { fill } from "../i18n.js";

// A row of item chips bound to the shared focus. Every section gets its own row.
export function renderChips(container, data, { i18n, focus }) {
  const list = html("ul", { class: "chips", "aria-label": i18n.ui("legend.hint") });
  container.append(list);

  const chip = (r, lang) => html("button", {
    type: "button", class: "chip", "data-region": r.id, "data-key": `chip:${r.id}`,
    "aria-pressed": String(focus.has(r.id)),
    style: `--chip-c: var(--c-${r.group})`, onclick: () => focus.toggle(r.id),
  }, [
    // Burgundy villages carry the wine-colour dot (red / white / both) of the metro line.
    html("span", { class: r.known ? `dot wine-dot is-${r.known}` : r.mark === "ring" ? "dot is-ring" : "dot", "aria-hidden": "true" }),
    html("span", { class: "name", text: r.short }),
    lang === "zh" && r.zhName ? [
      document.createTextNode(" "),
      html("span", { class: "zh-name", lang: "zh-Hant-TW", text: r.zhName }),
    ] : null,
  ]);

  const grouped = data.legend !== "flat" && data.groups.some((g) => data.items.filter((it) => it.group === g.id).length > 1);

  // Region heading + its styles. The heading turns all on (if any is off) or all off.
  function groupItem(g, lang) {
    const members = data.items.filter((it) => it.group === g.id);
    const ids = members.map((m) => m.id);
    const on = ids.filter((id) => focus.has(id)).length;
    const state = on === 0 ? "false" : on === ids.length ? "true" : "mixed";
    const toggleAll = () => {
      const cur = focus.get();
      focus.set(state === "true" ? cur.filter((id) => !ids.includes(id)) : [...cur, ...ids.filter((id) => !cur.includes(id))]);
    };
    return html("li", { class: "chip-group" }, [
      html("button", {
        type: "button", class: "chip group-chip", "data-group": g.id, "data-key": `group:${g.id}`,
        "aria-pressed": state, "aria-label": fill(i18n.ui("chips.groupAll"), { name: i18n.t(g.name) }), style: `--chip-c: var(--c-${g.id})`, onclick: toggleAll,
      }, [
        html("span", { class: "bar", "aria-hidden": "true" }),
        html("span", { class: "name", text: i18n.t(g.name) }),
      ]),
      ...members.map((r) => chip(r, lang)),
    ]);
  }

  function draw() {
    const lang = i18n.getLang();
    list.setAttribute("aria-label", i18n.ui("legend.hint"));
    list.classList.toggle("is-focusing", focus.isActive());
    list.classList.toggle("is-grouped", grouped);
    withFocusKept(list, () => {
      clear(list).append(...(grouped
        ? data.groups.map((g) => groupItem(g, lang))
        : data.items.map((r) => html("li", {}, [chip(r, lang)]))));
    });
  }
  draw();
  return { update: draw };
}
