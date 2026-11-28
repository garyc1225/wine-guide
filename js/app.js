import { createI18n } from "./i18n.js";
import { createFocus, parseFocusParam, formatFocusParam, focusKey, migrateFocusKey } from "./focus.js";
import { uiStrings } from "../data/ui-strings.js";
import { reds } from "../data/reds.js";
import { whites } from "../data/whites.js";
import { burgundy } from "../data/burgundy.js";
import { renderGuide } from "./views/guide.js";
import { renderVillages } from "./views/villages.js";
import { renderSoon } from "./views/soon.js";

const storage = (() => { try { localStorage.setItem("wfg.t", "1"); localStorage.removeItem("wfg.t"); return localStorage; } catch { return null; } })();
const read = (key) => { try { return storage?.getItem(key) ?? null; } catch { return null; } };
const i18n = createI18n({ storage, strings: uiStrings });
migrateFocusKey(storage);

// Guides with content; every other tab shows "Coming soon".
const GUIDES = { reds, whites, burgundy };
const IDS = Object.fromEntries(Object.entries(GUIDES).map(([tab, g]) => [tab, g.items.map((it) => it.id)]));
const FOCUS = Object.fromEntries(Object.keys(GUIDES).map((tab) => [tab, createFocus({ validIds: IDS[tab] })]));
// Guide entries come last so they replace a "soon" placeholder once a guide exists.
// Burgundy has its own page; every other guide uses the generic guide view.
const RENDER = { burgundy: renderVillages };
const VIEWS = {
  reds: renderSoon, whites: renderSoon, burgundy: renderSoon, log: renderSoon,
  ...Object.fromEntries(Object.entries(GUIDES).map(([tab, g]) => [tab, (root, ctx) => (RENDER[tab] ?? renderGuide)(root, g, ctx)])),
};

const viewRoot = document.getElementById("view");
let current = { tab: null, view: null };

function parseHash() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [tab, section] = path.split("/");
  return { tab: VIEWS[tab] ? tab : null, section, query };
}

// The URL carries the open guide's focus only.
function writeUrl() {
  const { tab, section } = parseHash();
  const path = `#/${tab ?? "reds"}${section ? "/" + section : ""}`;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  params.delete("focus");
  const f = FOCUS[tab ?? "reds"];
  const parts = [params.toString(), f ? formatFocusParam(f.get()) : ""].filter(Boolean);
  history.replaceState(null, "", parts.length ? `${path}?${parts.join("&")}` : path);
}

// Restore each guide's focus from storage; the URL (read in route) wins for the open guide.
for (const [tab, f] of Object.entries(FOCUS)) {
  const stored = read(focusKey(tab));
  if (stored) f.set(stored.split(","));
  f.onFocusChange((ids) => {
    try { storage?.setItem(focusKey(tab), ids.join(",")); } catch {}
    if (parseHash().tab === tab) writeUrl();
  });
}

function applyShellLanguage() {
  const lang = i18n.getLang();
  document.documentElement.lang = lang === "zh" ? "zh-Hant-TW" : "en";
  document.title = i18n.ui("site.title");
  document.querySelectorAll("[data-i18n]").forEach((n) => { n.textContent = i18n.ui(n.dataset.i18n); });
  document.querySelectorAll("#lang-toggle [data-lang]").forEach((n) => n.setAttribute("aria-current", String(n.dataset.lang === lang)));
  document.getElementById("lang-toggle").setAttribute("aria-label", i18n.ui("lang.switch"));
}

function route() {
  const { tab, section } = parseHash();
  if (!tab) { location.replace("#/reds"); return; }
  const focus = FOCUS[tab];
  const fromUrl = focus ? parseFocusParam(location.hash, IDS[tab]) : null;
  if (fromUrl) focus.set(fromUrl);
  else writeUrl();
  document.querySelectorAll(".tabbar [data-tab]").forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (current.tab !== tab) {
    current.view?.destroy();
    current = { tab, view: VIEWS[tab](viewRoot, { i18n, focus }) };
    window.scrollTo(0, 0);
  } else {
    current.view.onRoute?.();
    if (!section) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (section) current.view.scrollTo?.(section);
}

document.getElementById("lang-toggle").addEventListener("click", () => {
  i18n.setLang(i18n.getLang() === "en" ? "zh" : "en");
});
i18n.onLangChange(() => { applyShellLanguage(); current.view?.update(); });

// A link to the page already open (ignoring focus, which the URL keeps) re-routes in place.
const withoutFocus = (hash) => {
  const [path, query = ""] = hash.split("?");
  const params = new URLSearchParams(query);
  params.delete("focus");
  return params.toString() ? `${path}?${params}` : path;
};
document.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest('a[href^="#/"]');
  const href = a?.getAttribute("href");
  if (a && (href === location.hash.split("?")[0] || href === withoutFocus(location.hash))) { e.preventDefault(); route(); }
});

if ("scrollRestoration" in history) history.scrollRestoration = "manual";
window.addEventListener("hashchange", route);
applyShellLanguage();
route();

const swWanted = !["localhost", "127.0.0.1"].includes(location.hostname) || new URLSearchParams(location.search).has("sw");
if ("serviceWorker" in navigator && swWanted) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js").then((reg) => {
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") reg.update().catch(() => {});
    });
  }).catch((err) => console.warn("Offline support unavailable:", err));
  let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (hadController && !reloaded) { reloaded = true; location.reload(); }
  });
}
