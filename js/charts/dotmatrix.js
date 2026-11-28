import { html, clear } from "../svg.js";
import { fill } from "../i18n.js";
import { withFocusKept } from "../ui/keepfocus.js";

// Bertin-style dot matrix as a real table of buttons: it is its own text alternative.
// "items-as-columns" (Reds): rows = aromas, columns = items (abbreviated).
// "items-as-rows" (Whites): rows = items grouped by region and filtered to the focus,
// columns = aroma families. "Show all" lifts the row filter without touching the focus.
const LEVEL_KEYS = ["matrix.level0", "matrix.level1", "matrix.level2", "matrix.level3"];

export function renderDotMatrix(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart dotmatrix-wrap" });
  container.append(root);
  const items = data.items;
  const rowsAreItems = data.matrix.orientation === "items-as-rows";
  let scrollEl;
  let resizeObserver;
  let showAll = false;

  function updateScrollCue() {
    if (!scrollEl) return;
    const hasMore = scrollEl.scrollLeft + scrollEl.clientWidth < scrollEl.scrollWidth - 1;
    scrollEl.classList.toggle("has-more", hasMore);
  }

  function cell(it, a) {
    const lang = i18n.getLang();
    const level = a.values[items.indexOf(it)];
    const sig = data.signatureAromas[it.id] === a.id;
    const levelText = i18n.ui(LEVEL_KEYS[level]);
    const keyCueSuffix = sig ? (lang === "zh" ? "，辨識關鍵" : ", key cue") : "";
    const ariaLabel = `${it.short} · ${i18n.t(a.label)}${lang === "zh" ? "：" : ": "}${levelText}${keyCueSuffix}`;
    return html("td", {}, [html("button", {
      type: "button",
      class: `cell${sig ? " is-signature" : ""}${focus.isShown(it.id) ? "" : " is-faded"}`,
      "data-region": it.id,
      "data-aroma": a.id,
      "data-level": level,
      "data-key": `cell:${it.id}:${a.id}`,
      style: `--c: var(--c-${it.group})`,
      "aria-label": ariaLabel,
      onclick: () => onSelect(it.id, {
        en: `${a.label.en}: ${i18n.uiIn("en", LEVEL_KEYS[level])}`,
        zh: `${a.label.zh}：${i18n.uiIn("zh", LEVEL_KEYS[level])}`,
      }),
    }, [html("span", { class: "d", "aria-hidden": "true" })])]);
  }

  function itemsAsColumns() {
    const abbr = data.matrix.abbr;
    const table = html("table", { class: "dotmatrix" }, [
      html("caption", { class: "visually-hidden", text: i18n.t(data.sections.aroma.title) }),
      html("thead", {}, [html("tr", {}, [
        html("td", { class: "rowhead" }),
        ...items.map((r) => html("th", { scope: "col", class: focus.isShown(r.id) ? "" : "is-faded" },
          [html("abbr", { title: r.name, text: abbr[r.id] })])),
      ])]),
      html("tbody", {}, data.aromas.map((a) => html("tr", {}, [
        html("th", { scope: "row", class: "rowhead", text: i18n.t(a.label) }),
        ...items.map((it) => cell(it, a)),
      ]))),
    ]);
    const key = html("p", { class: "note matrix-key" }, [
      i18n.ui("matrix.key"),
      html("br"),
      items.map((r) => `${abbr[r.id]} ${r.name}`).join(" · "),
    ]);
    return [table, key];
  }

  function itemsAsRows() {
    const filtering = focus.isActive() && !showAll;
    const rows = data.groups.flatMap((g) => items
      .filter((it) => it.group === g.id && (!filtering || focus.has(it.id)))
      .map((it, k) => ({ it, first: k === 0 })));
    const table = html("table", { class: "dotmatrix is-item-rows" }, [
      html("caption", { class: "visually-hidden", text: i18n.t(data.sections.aroma.title) }),
      html("thead", {}, [html("tr", {}, [
        html("td", { class: "rowhead" }),
        ...data.aromas.map((a) => html("th", { scope: "col", class: "colhead", title: i18n.t(a.label) }, [html("span", { text: i18n.t(a.short) })])),
      ])]),
      html("tbody", {}, rows.map(({ it, first }) => html("tr", { class: first ? "group-start" : null }, [
        html("th", { scope: "row", class: `rowhead${focus.isShown(it.id) ? "" : " is-faded"}`, style: `--c: var(--c-${it.group})` }, [
          html("span", { class: it.mark === "ring" ? "mk is-ring" : "mk", "aria-hidden": "true" }),
          it.short,
        ]),
        ...data.aromas.map((a) => cell(it, a)),
      ]))),
    ]);
    const showAllBtn = rows.length < items.length ? html("button", {
      type: "button", class: "btn show-all", "data-key": "show-all",
      text: fill(i18n.ui("matrix.showAll"), { n: items.length }),
      onclick: () => { showAll = true; draw(); root.querySelector(".cell")?.focus({ preventScroll: true }); },
    }) : null;
    return [table, showAllBtn, html("p", { class: "note matrix-key", text: i18n.ui("matrix.key") })];
  }

  function draw() {
    const prevLeft = root.querySelector(".matrix-scroll")?.scrollLeft ?? 0;

    withFocusKept(root, () => {
      const [table, ...rest] = rowsAreItems ? itemsAsRows() : itemsAsColumns();
      clear(root).append(
        html("div", { class: "matrix-scroll" }, [table]),
        ...rest.filter(Boolean),
        html("p", { class: "callout", text: i18n.t(data.mnemonic) })
      );

      if (resizeObserver && scrollEl) {
        resizeObserver.unobserve(scrollEl);
      }

      scrollEl = root.querySelector(".matrix-scroll");
      scrollEl.addEventListener("scroll", updateScrollCue);

      if (!resizeObserver) {
        resizeObserver = new ResizeObserver(() => updateScrollCue());
      }
      resizeObserver.observe(scrollEl);

      scrollEl.scrollLeft = prevLeft;
      updateScrollCue();
    });
  }

  draw();
  return {
    update() { showAll = false; draw(); },   // a focus change re-applies the row filter
    onLang: draw,
    destroy() {
      if (resizeObserver) resizeObserver.disconnect();
      if (scrollEl) scrollEl.removeEventListener("scroll", updateScrollCue);
    },
  };
}
