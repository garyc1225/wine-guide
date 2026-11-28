import { createI18n } from "./i18n.js";
import { createFocus, parseFocusParam, formatFocusParam } from "./focus.js";
import { uiStrings } from "../data/ui-strings.js";
import { reds } from "../data/reds.js";
import { renderReds } from "./views/reds.js";
import { renderSoon } from "./views/soon.js";

const storage = (() => { try { localStorage.setItem("wfg.t", "1"); localStorage.removeItem("wfg.t"); return localStorage; } catch { return null; } })();
const i18n = createI18n({ storage, strings: uiStrings });
const REGION_IDS = reds.regions.map((r) => r.id);
const focus = createFocus({ validIds: REGION_IDS });

const VIEWS = { reds: renderReds, whites: renderSoon, burgundy: renderSoon, log: renderSoon };
const viewRoot = document.getElementById("view");
let current = { tab: null, view: null };

function parseHash() {
  const [path, query = ""] = location.hash.replace(/^#\/?/, "").split("?");
  const [tab, section] = path.split("/");
  return { tab: VIEWS[tab] ? tab : null, section, query };
}

function writeUrl() {
  const { tab, section } = parseHash();
  const path = `#/${tab ?? "reds"}${section ? "/" + section : ""}`;
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  params.delete("focus");
  const parts = [params.toString(), formatFocusParam(focus.get())].filter(Boolean);
  history.replaceState(null, "", parts.length ? `${path}?${parts.join("&")}` : path);
}

focus.onFocusChange((ids) => {
  try { storage?.setItem("wfg.focus", ids.join(",")); } catch {}
  writeUrl();
});

// Restore focus: URL wins, then storage.
const fromUrl = parseFocusParam(location.hash, REGION_IDS);
const stored = storage?.getItem("wfg.focus");
focus.set(fromUrl ?? (stored ? stored.split(",") : []));
writeUrl();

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
  const f = parseFocusParam(location.hash, REGION_IDS);
  if (f) focus.set(f);
  else writeUrl();
  document.querySelectorAll(".tabbar [data-tab]").forEach((a) => {
    if (a.dataset.tab === tab) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
  if (current.tab !== tab) {
    current.view?.destroy();
    current = { tab, view: VIEWS[tab](viewRoot, { i18n, focus }) };
    window.scrollTo(0, 0);
  } else if (!section) {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  if (section) current.view.scrollTo?.(section);
}

document.getElementById("lang-toggle").addEventListener("click", () => {
  i18n.setLang(i18n.getLang() === "en" ? "zh" : "en");
});
i18n.onLangChange(() => { applyShellLanguage(); current.view?.update(); });

document.addEventListener("click", (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest('a[href^="#/"]');
  if (a && a.getAttribute("href") === location.hash.split("?")[0]) { e.preventDefault(); route(); }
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
