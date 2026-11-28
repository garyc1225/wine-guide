import { html } from "../svg.js";

export function renderFocusBar(container, regions, { i18n, focus }) {
  const byId = Object.fromEntries(regions.map((r) => [r.id, r]));
  const bar = html("div", { class: "focus-bar" });
  const label = html("span", { text: i18n.ui("focus.label") });
  const names = html("span", { class: "names", role: "status" });
  const button = html("button", {
    type: "button",
    "aria-label": i18n.ui("focus.clear"),
    text: "✕",
    onclick: () => {
      focus.clear();
      // Move focus to the on-screen section's first chip
      const sections = Array.from(document.querySelectorAll(".guide .section"));
      let onScreenSection = sections[0]; // fallback to first section
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= 140) {
          onScreenSection = s;
        }
      }
      const target = onScreenSection?.querySelector(".chips .chip") || onScreenSection?.querySelector("h2") || document.querySelector(".guide-title");
      if (target) {
        // Only add tabindex="-1" if the target is not natively focusable
        if (!target.matches("button, a[href], input, select, textarea, [tabindex]")) {
          target.setAttribute("tabindex", "-1");
        }
        target.focus({ preventScroll: true });
      }
    }
  });
  bar.append(label, names, button);
  container.append(bar);

  function draw() {
    const ids = focus.get();
    bar.hidden = ids.length === 0;
    names.textContent = ids.map((id) => byId[id].short).join(" · ");
  }

  function onLang() {
    label.textContent = i18n.ui("focus.label");
    button.setAttribute("aria-label", i18n.ui("focus.clear"));
    draw();
  }

  draw();
  return { update: draw, onLang };
}
