import { html, clear } from "../svg.js";
import { guideI18n } from "../i18n.js";
import { renderFocusBar } from "../ui/focusbar.js";
import { createDetail } from "../ui/detail.js";
import { renderCrossSection } from "../charts/crosssection.js";
import { renderSlopeLine } from "../charts/slopeline.js";
import { renderChips } from "../ui/chips.js";
import { fill } from "../i18n.js";
import { renderRadar } from "../charts/radar.js";
import { withFocusKept } from "../ui/keepfocus.js";
import { sideView, readSide, sideHash, SIDE_KEY } from "../sides.js";
import { renderVillageProfiles } from "../ui/villageprofiles.js";
import { renderLookup } from "../ui/lookup.js";

const SECTION_IDS = ["slope", "compare", "villages"];

// The Burgundy village deep dive (round 3).
export function renderVillages(root, guide, { i18n: baseI18n, focus }) {
  const i18n = guideI18n(baseI18n, guide);
  const docEl = document.documentElement;
  docEl.dataset.guide = guide.id;
  clear(root);
  const parts = [];
  const textNodes = [];
  const bindText = (node, get) => { textNodes.push([node, get]); node.textContent = get(); return node; };
  const safe = (label, fn) => { try { const p = fn(); if (p) parts.push(p); return p; } catch (err) { console.error(`${label} render error:`, err); return null; } };

  const view = html("div", { class: "guide villages" });
  root.append(view);
  view.append(bindText(html("h1", { class: "guide-title" }), () => i18n.t(guide.title)));
  const lookupSlot = html("div", { class: "lookup-slot" });   // Task 10
  view.append(lookupSlot);

  const tabs = html("nav", { class: "section-tabs" });
  tabs.setAttribute("aria-label", i18n.ui("sections.label"));
  SECTION_IDS.forEach((id) => tabs.append(bindText(
    html("a", { href: `#/${guide.id}/${id}`, "data-section": id, "aria-current": "false" }), () => i18n.ui(`section.${id}`))));
  view.append(tabs);

  safe("FocusBar", () => renderFocusBar(view, guide.items, { i18n, focus }));
  let profiles = null;   // Task 9
  const vById = Object.fromEntries(guide.items.map((v) => [v.id, v]));
  const gcById = Object.fromEntries(guide.grandsCrus.map((g) => [g.id, g]));
  const pcById = Object.fromEntries(guide.premiersCrus.map((p) => [p.id, p]));
  // Keys: "village:<id>:<id>", "gc:<id>:<village>", "pc:<id>:<village>" (same as search entry keys).
  function describe(key, i18n) {
    const [kind, id, vid] = key.split(":");
    const zhOf = (name, zh) => (i18n.getLang() === "zh" && zh ? `${name}（${zh}）` : name);
    if (kind === "gc") {
      const g = gcById[id];
      return { title: zhOf(g.name, g.zh), kicker: `${i18n.ui("level.gc")} · ${g.villages.map((x) => vById[x].name).join(" / ")} · ${i18n.ui(`known.${g.colour}`)}`,
        lines: [i18n.t(g.note)], profileId: vid ?? g.villages[0] };
    }
    if (kind === "pc") {
      const p = pcById[id];
      return { title: zhOf(p.name, p.zh), kicker: `${i18n.ui("level.pc")} · ${vById[p.village].name} · ${i18n.ui(`known.${p.colour}`)}`,
        lines: [i18n.t(p.note)], profileId: p.village };
    }
    const v = vById[id];
    return { title: zhOf(v.name, v.zhName), kicker: `${i18n.ui("level.village")} · ${i18n.ui(`known.${v.known}`)}`,
      lines: [i18n.t(v.character), i18n.t(v.summary)], profileId: v.id };
  }
  // 02 · Compare: a Reds | Whites switch over a per-side view of the guide.
  // Section links carry the open side, so jumping between sections never resets it.
  const linkSide = (side) => tabs.querySelectorAll("a").forEach((a) => {
    a.setAttribute("href", sideHash(`#/${guide.id}/${a.dataset.section}`, side));
  });
  function renderCompare(container) {
    const store = (() => { try { return localStorage; } catch { return null; } })();
    const sw = html("div", { class: "side-switch", role: "group" });
    const skip = html("p", { class: "note side-skip", hidden: true });
    const why = html("p", { class: "note explainer-link" });
    const body = html("div", { class: "compare-body" });
    container.append(sw, skip, why, body);
    let side = readSide(location.hash, store);
    let data, radar, chips;

    const drawSwitch = () => withFocusKept(sw, () => {
      sw.setAttribute("aria-label", i18n.ui("side.label"));
      clear(sw).append(...["reds", "whites"].map((k) => html("button", {
        type: "button", class: "chip side-btn", "data-side": k, "data-key": `side:${k}`, "aria-pressed": String(k === side),
        text: i18n.t(guide.sides[k].label),
        onclick: () => {
          if (k === side) return;
          setSide(k);
          history.replaceState(null, "", sideHash(location.hash, side));
        },
      })));
    });

    const drawSkip = () => {
      const off = focus.get().filter((id) => !data.items.some((v) => v.id === id));
      skip.hidden = off.length === 0;
      skip.textContent = off.length ? fill(i18n.ui("side.skip"), { names: off.map((id) => vById[id].short).join(", ") }) : "";
    };

    const drawWhy = () => clear(why).append(html("a", { href: `#/${side}/radar`, text: i18n.ui("explainer.link") }));

    function setSide(k) {
      side = k;
      try { store?.setItem(SIDE_KEY, side); } catch {}
      build();
    }

    function build() {
      data = sideView(guide, side);
      const inSide = (id) => data.items.some((v) => v.id === id);
      // The radar sees only this side's villages; writes keep the off-side ones in focus.
      const sideFocus = {
        ...focus,
        get: () => focus.get().filter(inSide),
        set: (list) => focus.set([...list, ...focus.get().filter((id) => !inSide(id))]),
        clear: () => focus.set(focus.get().filter((id) => !inSide(id))),
      };
      clear(body);
      const slot = html("div", { class: "chart-slot" });
      body.append(slot);
      try {
        radar = renderRadar(slot, data, { i18n, focus: sideFocus, onSelect: (id, extra) => detail.open(`village:${id}:${id}`, extra) });
      } catch (err) {
        console.error("Radar render error:", err);
        radar = null;
        slot.append(html("p", { class: "note chart-error", text: i18n.ui("chart.unavailable") }));
      }
      chips = renderChips(body, data, { i18n, focus });
      linkSide(side);
      drawSwitch();
      drawSkip();
      drawWhy();
    }

    build();
    return {
      update() { radar?.update(); chips.update(); drawSkip(); },
      onLang() { drawSwitch(); radar?.update(); chips.update(); drawSkip(); drawWhy(); },
      // Same-page navigation (section link, typed URL, Back): follow a valid URL side;
      // otherwise write the open side back into the URL (reds = no param).
      onRoute() {
        const q = new URLSearchParams(location.hash.split("?")[1] || "").get("side");
        if (q === "reds" || q === "whites") { if (q !== side) setSide(q); return; }
        const next = sideHash(location.hash, side);
        if (next !== location.hash) history.replaceState(null, "", next);
      },
    };
  }
  const detail = createDetail(document.body, guide.items, {
    i18n, guideId: guide.id, profileSection: "villages", describe, onOpenProfile: (id) => profiles?.open(id),
  });
  parts.push(detail);
  safe("Lookup", () => renderLookup(lookupSlot, guide, { i18n, onPick: (e) => {
    document.getElementById(`station-${e.village}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    detail.open(e.key);
  } }));

  const sec = {};
  for (const id of SECTION_IDS) {
    const meta = guide.sections[id];
    const s = html("section", { class: "section", id, "aria-labelledby": `${id}-title` });
    s.append(
      bindText(html("p", { class: "kicker" }), () => i18n.t(meta.kicker)),
      bindText(html("h2", { id: `${id}-title` }), () => i18n.t(meta.title)),
      bindText(html("p", { class: "takeaway" }), () => i18n.t(meta.takeaway))
    );
    sec[id] = s;
    view.append(s);
  }

  safe("CrossSection", () => renderCrossSection(sec.slope, guide, { i18n }));
  safe("SlopeLine", () => renderSlopeLine(sec.slope, guide, { i18n, focus, onOpen: (key) => detail.open(key) }));
  safe("Chips", () => renderChips(sec.slope, guide, { i18n, focus }));
  const compare = safe("Compare", () => renderCompare(sec.compare));
  profiles = safe("Profiles", () => renderVillageProfiles(sec.villages, guide, { i18n }));

  root.append(bindText(html("footer", { class: "caveat" }), () => i18n.t(guide.caveat)));

  const offFocus = focus.onFocusChange(() => parts.forEach((p) => {
    try { p.update?.(); } catch (err) { console.error("Part update error:", err); }
  }));

  const spy = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      tabs.querySelectorAll("a").forEach((a) => a.setAttribute("aria-current", String(a.dataset.section === e.target.id)));
    });
  }, { rootMargin: "-20% 0px -70% 0px" });
  view.querySelectorAll(".section").forEach((s) => spy.observe(s));

  return {
    update() {
      tabs.setAttribute("aria-label", i18n.ui("sections.label"));
      textNodes.forEach(([node, get]) => { node.textContent = get(); });
      parts.forEach((p) => { try { (p.onLang ?? p.update)?.(); } catch (err) { console.error("Part update error:", err); } });
    },
    onRoute() { compare?.onRoute(); },
    scrollTo(section) {
      document.getElementById(section)?.scrollIntoView({ behavior: "smooth", block: "start" });
    },
    destroy() {
      offFocus();
      spy.disconnect();
      parts.forEach((p) => p.destroy?.());
      if (docEl.dataset.guide === guide.id) delete docEl.dataset.guide;
    },
  };
}
