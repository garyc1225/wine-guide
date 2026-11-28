import { html, clear } from "../svg.js";
import { withFocusKept } from "../ui/keepfocus.js";

// Bertin-style dot matrix as a real table of buttons: it is its own text alternative.
const ABBR = { barolo: "BL", barbaresco: "BB", burgundy: "BU", "north-rhone": "NR", "south-rhone": "SR", bordeaux: "BX" };
const LEVEL_KEYS = ["matrix.level0", "matrix.level1", "matrix.level2", "matrix.level3"];

export function renderDotMatrix(container, data, { i18n, focus, onSelect }) {
  const root = html("div", { class: "chart dotmatrix-wrap" });
  container.append(root);
  let scrollEl;
  let resizeObserver;

  function updateScrollCue() {
    if (!scrollEl) return;
    const hasMore = scrollEl.scrollLeft + scrollEl.clientWidth < scrollEl.scrollWidth - 1;
    scrollEl.classList.toggle("has-more", hasMore);
  }

  function draw() {
    const prevLeft = root.querySelector(".matrix-scroll")?.scrollLeft ?? 0;

    withFocusKept(root, () => {
      const regions = data.regions;
      const lang = i18n.getLang();
      const table = html("table", { class: "dotmatrix" }, [
        html("caption", { class: "visually-hidden", text: i18n.t(data.sections.aroma.title) }),
        html("thead", {}, [html("tr", {}, [
          html("td", { class: "rowhead" }),
          ...regions.map((r) => html("th", {
            scope: "col",
            class: focus.isShown(r.id) ? "" : "is-faded",
          }, [html("abbr", { title: r.name, text: ABBR[r.id] })])),
        ])]),
        html("tbody", {}, data.aromas.map((a) => html("tr", {}, [
          html("th", { scope: "row", class: "rowhead", text: i18n.t(a.label) }),
          ...regions.map((r, j) => {
            const level = a.values[j];
            const sig = data.signatureAromas[r.id] === a.id;
            const levelText = i18n.ui(LEVEL_KEYS[level]);
            const keyCueSuffix = sig ? (lang === "zh" ? "，辨識關鍵" : ", key cue") : "";
            const ariaLabel = `${r.name} · ${i18n.t(a.label)}${lang === "zh" ? "：" : ": "}${levelText}${keyCueSuffix}`;
            return html("td", {}, [html("button", {
              type: "button",
              class: `cell${sig ? " is-signature" : ""}${focus.isShown(r.id) ? "" : " is-faded"}`,
              "data-region": r.id,
              "data-aroma": a.id,
              "data-level": level,
              "data-key": `cell:${r.id}:${a.id}`,
              style: `--c: var(--c-${r.id})`,
              "aria-label": ariaLabel,
              onclick: () => onSelect(r.id, {
                en: `${a.label.en}: ${i18n.uiIn("en", LEVEL_KEYS[level])}`,
                zh: `${a.label.zh}：${i18n.uiIn("zh", LEVEL_KEYS[level])}`,
              }),
            }, [html("span", { class: "d", "aria-hidden": "true" })])]);
          }),
        ]))),
      ]);

      clear(root).append(
        html("div", { class: "matrix-scroll" }, [table]),
        html("p", { class: "note matrix-key" }, [
          i18n.ui("matrix.key"),
          html("br"),
          regions.map((r) => `${ABBR[r.id]} ${r.name}`).join(" · "),
        ]),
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
    update: draw,
    destroy() {
      if (resizeObserver) resizeObserver.disconnect();
      if (scrollEl) scrollEl.removeEventListener("scroll", updateScrollCue);
    },
  };
}
