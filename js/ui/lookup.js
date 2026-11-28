import { html, clear } from "../svg.js";
import { buildIndex, search } from "../search.js";

let uid = 0;
const CJK = /[㐀-鿿]/;

// ARIA combobox over the guide's villages, Grands Crus and Premiers Crus.
// onPick(entry) receives a search entry ({ kind, id, name, village, key }).
export function renderLookup(container, guide, { i18n, onPick }) {
  const index = buildIndex(guide);
  const vById = Object.fromEntries(guide.items.map((v) => [v.id, v]));
  const id = `lookup-${++uid}`;
  const label = html("label", { class: "lookup-label", for: `${id}-input` });
  const input = html("input", {
    id: `${id}-input`, class: "lookup-input", type: "search", role: "combobox", autocomplete: "off",
    autocapitalize: "off", spellcheck: "false", enterkeyhint: "search",
    "aria-autocomplete": "list", "aria-expanded": "false", "aria-controls": `${id}-list`,
  });
  // tabindex -1: a scrollable list is otherwise a Tab stop of its own in some browsers.
  const list = html("ul", { id: `${id}-list`, class: "lookup-list", role: "listbox", tabindex: "-1", hidden: true });
  // Always in the page so its live announcements are heard; empty (and collapsed) when silent.
  const none = html("p", { class: "lookup-none", "aria-live": "polite" });
  const wrap = html("div", { class: "lookup" }, [label, input, list, none]);
  container.append(wrap);
  let results = [];
  let active = -1;
  let pressing = false;   // a pointer is down inside the list (tap or list scroll in progress)

  function labels() {
    label.textContent = i18n.ui("lookup.label");
    input.placeholder = i18n.ui("lookup.placeholder");
    list.setAttribute("aria-label", i18n.ui("lookup.label"));
  }

  function render() {
    const q = input.value;
    results = search(index, q);
    clear(list).append(...results.map((e, i) => html("li", {
      id: `${id}-opt-${i}`, role: "option", class: "lookup-opt", "aria-selected": String(i === active),
      onmousedown: (ev) => ev.preventDefault(),   // keep focus in the input
      onclick: () => pick(i),
    }, [
      html("span", { class: "lname", text: e.name }),
      html("span", { class: "lmeta", text: `${i18n.ui(`level.${e.kind}`)} · ${vById[e.village].short}` }),
    ])));
    const open = results.length > 0;
    list.hidden = !open;
    input.setAttribute("aria-expanded", String(open));
    if (open && active >= 0) {
      input.setAttribute("aria-activedescendant", `${id}-opt-${active}`);
      list.children[active].scrollIntoView({ block: "nearest" });
    } else input.removeAttribute("aria-activedescendant");
    const text = !open && searchable(q) ? i18n.ui("lookup.none") : "";
    if (none.textContent !== text) none.textContent = text;
  }

  const searchable = (q) => q.trim().length >= 2 || CJK.test(q);

  function close() {
    results = [];
    active = -1;
    clear(list);
    list.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function pick(i) {
    pressing = false;
    const e = results[i];
    if (!e) return;
    close();
    onPick(e);
  }

  input.addEventListener("input", () => { active = -1; render(); });
  input.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" && list.hidden && searchable(input.value)) {
      e.preventDefault(); active = 0; render(); if (!results.length) active = -1;
    }
    else if (e.key === "ArrowDown" && results.length) { e.preventDefault(); active = (active + 1) % results.length; render(); }
    else if (e.key === "ArrowUp" && results.length) { e.preventDefault(); active = (active - 1 + results.length) % results.length; render(); }
    else if (e.key === "Enter" && results.length) { e.preventDefault(); pick(Math.max(active, 0)); }
    else if (e.key === "Escape" && !list.hidden) { e.preventDefault(); close(); }
  });
  // Close when focus leaves the whole lookup, unless a press inside the list is in progress:
  // some touch browsers move focus before the option's click fires, which would empty the
  // list under the finger.
  const release = () => {
    document.removeEventListener("pointerup", release);
    document.removeEventListener("pointercancel", release);
    // Let the option's click (fired after pointerup, sometimes a task later on touch) run first;
    // then close if focus has left the lookup meanwhile.
    setTimeout(() => { pressing = false; if (!wrap.contains(document.activeElement) && !list.hidden) close(); }, 350);
  };
  list.addEventListener("pointerdown", () => {
    if (pressing) return;
    pressing = true;
    // On the document, so a press released outside the list (drag off) still ends.
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);
  });
  wrap.addEventListener("focusout", (e) => {
    if (pressing || wrap.contains(e.relatedTarget)) return;
    close();
  });

  labels();
  return { update: () => {}, onLang() { labels(); if (!list.hidden) render(); } };
}
