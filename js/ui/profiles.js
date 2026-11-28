import { html, clear } from "../svg.js";

// Expandable nine-field item profiles.
export function renderProfiles(container, items, { i18n }) {
  const byId = Object.fromEntries(items.map((r) => [r.id, r]));
  const openIds = new Set();
  const wrap = html("div", { class: "profiles" });
  container.append(wrap);

  const field = (key, ...body) => html("div", { class: "pf" }, [html("h3", { text: i18n.ui(key) }), ...body]);
  const list = (items) => html("ul", {}, items.map((x) => html("li", { text: i18n.t(x) })));
  const confused = (c) => (typeof c === "string" ? byId[c]?.name ?? c : i18n.t(c));

  function card(r) {
    const p = r.profile;
    const d = html("details", { class: "profile", id: `profile-${r.id}`, open: openIds.has(r.id),
      ontoggle: (e) => (e.target.open ? openIds.add(r.id) : openIds.delete(r.id)) }, [
      html("summary", {}, [
        html("span", { class: r.mark === "ring" ? "dot is-ring" : "dot", style: `--pc: var(--c-${r.group})`, "aria-hidden": "true" }),
        html("span", { class: "pname", text: r.name }),
        html("span", { class: "ppersona", text: i18n.t(r.persona) }),
      ]),
      html("div", { class: "pbody" }, [
        field("profile.grapes", html("p", { text: i18n.t(p.grapes) })),
        field("profile.villages", html("dl", {}, p.villages.flatMap((v) => [html("dt", { text: v.name }), html("dd", { text: i18n.t(v.note) })]))),
        field("profile.climate", html("p", { text: i18n.t(p.climate) })),
        field("profile.soil", html("p", { text: i18n.t(p.soil) })),
        field("profile.labelTerms", html("dl", {}, p.labelTerms.flatMap((l) => [html("dt", { text: l.term }), html("dd", { text: i18n.t(l.meaning) })]))),
        field("profile.drinkingWindow", html("p", { text: i18n.t(p.drinkingWindow) })),
        field("profile.blind", list(p.blind.cues),
          html("p", { class: "sub", text: `${i18n.ui("profile.confusedWith")}: ${p.blind.confusedWith.map(confused).join(", ")}` })),
        field("profile.food", list(p.food)),
        field("profile.ordering",
          html("p", { text: `${i18n.ui("profile.tier")}: ${p.ordering.tier}` }),
          html("p", { class: "sub", text: i18n.ui("profile.value") }), list(p.ordering.value),
          html("p", { class: "sub", text: i18n.ui("profile.producers") }), html("p", { text: p.ordering.producers.join(" · ") })),
        field("profile.serving", html("dl", {}, [
          html("dt", { text: i18n.ui("profile.temp") }), html("dd", { text: i18n.t(p.serving.temp) }),
          html("dt", { text: i18n.ui("profile.decant") }), html("dd", { text: i18n.t(p.serving.decant) }),
          html("dt", { text: i18n.ui("profile.glass") }), html("dd", { text: i18n.t(p.serving.glass) }),
        ])),
        p.notes ? html("div", { class: "pnotes" }, p.notes.map((n) => html("p", { class: "callout", text: i18n.t(n) }))) : null,
        p.link ? html("p", { class: "plink" }, [html("a", { href: p.link.href, text: i18n.t(p.link.label) })]) : null,
      ]),
    ]);
    return d;
  }

  function draw() { clear(wrap).append(...items.map(card)); }
  function open(id) {
    openIds.add(id);
    draw();
    const profile = document.getElementById(`profile-${id}`);
    profile?.scrollIntoView({ behavior: "smooth", block: "start" });
    profile?.querySelector("summary")?.focus({ preventScroll: true });
  }
  draw();
  return { update: () => {}, onLang: draw, open };
}
