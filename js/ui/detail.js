import { html, clear } from "../svg.js";

// Small card shown when a chart mark is tapped.
export function createDetail(container, items, { i18n, guideId, onOpenProfile }) {
  const byId = Object.fromEntries(items.map((r) => [r.id, r]));
  const card = html("aside", {
    class: "detail",
    role: "dialog",
    "aria-labelledby": "detail-title",
    hidden: true
  });
  container.append(card);
  let state = null;
  let returnTo = null;
  let closeBtn = null;

  function handleKeydown(e) {
    if (e.key === "Escape" && !card.hidden) {
      close();
    }
  }
  card.addEventListener("keydown", handleKeydown);

  function draw() {
    if (!state) { card.hidden = true; return; }
    const r = byId[state.id];
    card.hidden = false;
    clear(card).append(
      closeBtn = html("button", {
        type: "button",
        class: "close",
        "aria-label": i18n.ui("detail.close"),
        onclick: () => close(),
        text: "✕"
      }),
      html("h3", { id: "detail-title", text: r.name }),
      html("p", { class: "persona", text: `${i18n.t(r.persona)} — ${i18n.t(r.impression)}` }),
      html("p", { text: `${i18n.t(r.grape)} · ${i18n.t(r.aromas)}` }),
      state.extra ? html("p", { class: "extra", text: i18n.t(state.extra) }) : null,
      html("a", {
        class: "open-profile",
        href: `#/${guideId}/regions`,
        onclick: (e) => {
          e.preventDefault();
          close({ restore: false });
          onOpenProfile(r.id);
        },
        text: i18n.ui("detail.openProfile")
      })
    );
  }

  function open(id, extra) {
    returnTo = document.activeElement;
    state = { id, extra };
    draw();
    closeBtn?.focus({ preventScroll: true });
  }

  function close({ restore = true } = {}) {
    state = null;
    card.hidden = true;
    if (restore && returnTo) {
      returnTo.focus?.({ preventScroll: true });
    }
    returnTo = null;
  }

  function update() {
    // Close the card when focus changes
    if (!card.hidden) {
      close({ restore: false });
    }
  }

  function onLang() {
    // Re-render the card in the new language if it's open, without moving focus
    if (!card.hidden && state) {
      draw();
    }
  }

  function destroy() {
    card.removeEventListener("keydown", handleKeydown);
    card.remove();
  }

  return { open, close, update, onLang, destroy };
}
