import { html, clear } from "../svg.js";

// Expandable village profiles; Grand Cru and Premier Cru lists come from the guide data.
export function renderVillageProfiles(container, guide, { i18n }) {
  const openIds = new Set();
  const wrap = html("div", { class: "profiles vprofiles" });
  container.append(wrap);
  const field = (key, cls, ...body) => html("div", { class: `pf ${cls}` }, [html("h3", { text: i18n.ui(key) }), ...body]);
  const list = (items) => html("ul", {}, items.map((x) => html("li", { text: i18n.t(x) })));
  const zhOf = (name, zh) => (i18n.getLang() === "zh" && zh ? `${name}（${zh}）` : name);

  function card(v) {
    const p = v.profile;
    const gcs = guide.grandsCrus.filter((g) => g.villages.includes(v.id));
    const pcs = guide.premiersCrus.filter((x) => x.village === v.id);
    return html("details", { class: "profile vprofile", id: `village-${v.id}`, open: openIds.has(v.id),
      ontoggle: (e) => (e.target.open ? openIds.add(v.id) : openIds.delete(v.id)) }, [
      html("summary", {}, [
        html("span", { class: `wine-dot is-${v.known}`, "aria-hidden": "true" }),
        html("span", { class: "pname", text: v.name }),
        html("span", { class: "ppersona", text: i18n.t(v.character) }),
      ]),
      html("div", { class: "pbody" }, [
        field("vp.character", "vp-char", html("p", { text: i18n.t(p.character) })),
        field("vp.grandsCrus", "vp-gc", gcs.length
          ? html("ul", {}, gcs.map((g) => html("li", {}, [html("strong", { text: zhOf(g.name, g.zh) }), ` — ${i18n.t(g.note)}`])))
          : html("p", { text: i18n.ui("vp.noGrandCru") })),
        field("vp.premiersCrus", "vp-pc", pcs.length
          ? html("dl", {}, pcs.flatMap((x) => [html("dt", { text: zhOf(x.name, x.zh) }), html("dd", { text: i18n.t(x.note) })]))
          : html("p", { text: i18n.ui("vp.noPremierCru") })),
        field("vp.site", "vp-site", html("p", { text: i18n.t(p.site) })),
        field("vp.labelTips", "vp-label", html("dl", {}, p.labelTips.flatMap((l) => [html("dt", { text: l.term }), html("dd", { text: i18n.t(l.meaning) })]))),
        field("vp.drinkingWindow", "vp-window", html("p", { text: i18n.t(p.drinkingWindow) })),
        field("vp.producers", "vp-producers", html("p", { text: p.producers.join(" · ") })),
        field("vp.value", "vp-value", list(p.value)),
        field("vp.food", "vp-food", list(p.food)),
        p.notes ? html("div", { class: "pnotes" }, p.notes.map((n) => html("p", { class: "callout", text: i18n.t(n) }))) : null,
      ]),
    ]);
  }

  function draw() { clear(wrap).append(...guide.items.map(card)); }
  function open(id) {
    openIds.add(id);
    draw();
    const el = document.getElementById(`village-${id}`);
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
    el?.querySelector("summary")?.focus({ preventScroll: true });
  }
  draw();
  return { update: () => {}, onLang: draw, open };
}
