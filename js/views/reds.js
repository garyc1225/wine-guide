import { html, clear } from "../svg.js";
import { reds } from "../../data/reds.js";
import { renderChips } from "../ui/chips.js";
import { renderFocusBar } from "../ui/focusbar.js";
import { createDetail } from "../ui/detail.js";
import { renderProfiles } from "../ui/profiles.js";
import { renderCompass } from "../charts/compass.js";
import { renderRadar } from "../charts/radar.js";
import { renderRingVenn } from "../charts/ringvenn.js";
import { renderDotMatrix } from "../charts/dotmatrix.js";
import { renderSwatches } from "../charts/swatches.js";

// Chart modules per section. Tasks 11–15 add entries here.
const SECTION_CHARTS = {
  map: [renderCompass],
  radar: [renderRadar],
  aroma: [renderRingVenn, renderDotMatrix],
  colour: [renderSwatches],
};

const SECTION_IDS = ["map", "radar", "aroma", "colour", "regions"];

export function renderReds(root, { i18n, focus }) {
  clear(root);
  const parts = [];       // everything with an update()
  const textNodes = [];   // [node, getter] pairs refreshed on language change
  const bindText = (node, get) => { textNodes.push([node, get]); node.textContent = get(); return node; };

  const guide = html("div", { class: "guide" });
  root.append(guide);
  guide.append(bindText(html("h1", { class: "guide-title" }), () => i18n.t(reds.title)));

  const tabs = html("nav", { class: "section-tabs" });
  tabs.setAttribute("aria-label", i18n.ui("sections.label"));
  SECTION_IDS.forEach((id) => tabs.append(bindText(
    html("a", { href: `#/reds/${id}`, "data-section": id, "aria-current": "false" }), () => i18n.ui(`section.${id}`))));
  guide.append(tabs);

  try {
    parts.push(renderFocusBar(guide, reds.regions, { i18n, focus }));
  } catch (err) {
    console.error("FocusBar render error:", err);
  }

  let profiles;
  const detail = createDetail(document.body, reds.regions, { i18n, onOpenProfile: (id) => profiles.open(id) });
  parts.push(detail);
  const ctx = { i18n, focus, onSelect: (id, extra) => detail.open(id, extra) };

  for (const id of SECTION_IDS) {
    const meta = reds.sections[id];
    const sec = html("section", { class: "section", id, "aria-labelledby": `${id}-title` });
    sec.append(
      bindText(html("p", { class: "kicker" }), () => i18n.t(meta.kicker)),
      bindText(html("h2", { id: `${id}-title` }), () => i18n.t(meta.title)),
      bindText(html("p", { class: "takeaway" }), () => i18n.t(meta.takeaway))
    );
    if (id === "regions") {
      try {
        profiles = renderProfiles(sec, reds.regions, { i18n });
        parts.push(profiles);
      } catch (err) {
        console.error("Profiles render error:", err);
      }
    } else {
      for (const renderChart of SECTION_CHARTS[id]) {
        const slot = html("div", { class: "chart-slot" });
        sec.append(slot);
        try {
          parts.push(renderChart(slot, reds, ctx));
        } catch (err) {
          console.error("Chart render error:", err);
          slot.append(html("p", { class: "note chart-error", text: i18n.ui("chart.unavailable") }));
        }
      }
      try {
        parts.push(renderChips(sec, reds.regions, { i18n, focus }));
      } catch (err) {
        console.error("Chips render error:", err);
      }
    }
    guide.append(sec);
  }

  root.append(bindText(html("footer", { class: "caveat" }), () => i18n.t(reds.caveat)));

  const offFocus = focus.onFocusChange(() => parts.forEach((p) => {
    try {
      p.update?.();
    } catch (err) {
      console.error("Part update error:", err);
    }
  }));

  // Scroll-spy: mark the section tab of the section nearest the top.
  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      tabs.querySelectorAll("a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.section === e.target.id)));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  guide.querySelectorAll(".section").forEach((s) => spy.observe(s));

  return {
    update() {
      tabs.setAttribute("aria-label", i18n.ui("sections.label"));
      textNodes.forEach(([node, get]) => { node.textContent = get(); });
      parts.forEach((p) => {
        try {
          (p.onLang ?? p.update)?.();
        } catch (err) {
          console.error("Part update error:", err);
        }
      });
    },
    scrollTo(section) {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    destroy() {
      offFocus();
      spy.disconnect();
      parts.forEach((p) => p.destroy?.());
    },
  };
}
