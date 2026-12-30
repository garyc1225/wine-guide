// Offline cache: version-atomic, shell-only navigation.
// Publishing a site update requires bumping VERSION. Each version is cached atomically;
// the browser picks up the new version when activation completes. Users see the update
// after their next page reload (triggered by the controllerchange event in app.js).
const VERSION = "wfg-v6";
// assets-hash: 1e351cc6e771
const ASSETS = [
  "index.html",
  "manifest.webmanifest",
  "css/tokens.css",
  "css/layout.css",
  "css/charts.css",
  "js/app.js",
  "js/i18n.js",
  "js/focus.js",
  "js/geom.js",
  "js/summary.js",
  "js/search.js",
  "js/sides.js",
  "js/traits.js",
  "js/svg.js",
  "js/ui/chips.js",
  "js/ui/focusbar.js",
  "js/ui/keepfocus.js",
  "js/ui/detail.js",
  "js/ui/profiles.js",
  "js/ui/villageprofiles.js",
  "js/ui/lookup.js",
  "js/ui/explainer.js",
  "js/charts/marks.js",
  "js/charts/compass.js",
  "js/charts/radar.js",
  "js/charts/diffstrip.js",
  "js/charts/traits.js",
  "js/charts/ringvenn.js",
  "js/charts/dotmatrix.js",
  "js/charts/swatches.js",
  "js/charts/crosssection.js",
  "js/charts/slopeline.js",
  "js/views/guide.js",
  "js/views/villages.js",
  "js/views/soon.js",
  "data/ui-strings.js",
  "data/reds.js",
  "data/reds-profiles.js",
  "data/whites.js",
  "data/whites-profiles.js",
  "data/burgundy.js",
  "data/burgundy-profiles.js",
  "data/sensory.js",
  "data/profiles/burgundy/gevrey.js",
  "data/profiles/burgundy/morey.js",
  "data/profiles/burgundy/chambolle.js",
  "data/profiles/burgundy/vougeot.js",
  "data/profiles/burgundy/vosne.js",
  "data/profiles/burgundy/nuits.js",
  "data/profiles/burgundy/aloxe.js",
  "data/profiles/burgundy/beaune.js",
  "data/profiles/burgundy/pommard.js",
  "data/profiles/burgundy/volnay.js",
  "data/profiles/burgundy/meursault.js",
  "data/profiles/burgundy/puligny.js",
  "data/profiles/burgundy/chassagne.js",
  "data/profiles/burgundy/santenay.js",
  "data/profiles/burgundy/chablis.js",
  "data/profiles/burgundy/pouilly-fuisse.js",
  "data/profiles/burgundy/saint-veran.js",
  "data/profiles/burgundy/macon-villages.js",
  "data/profiles/whites/chablis.js",
  "data/profiles/whites/cote-de-beaune.js",
  "data/profiles/whites/sancerre.js",
  "data/profiles/whites/chenin.js",
  "data/profiles/whites/pessac.js",
  "data/profiles/whites/sauternes.js",
  "data/profiles/whites/condrieu.js",
  "data/profiles/whites/hermitage-blanc.js",
  "data/profiles/whites/mosel-kabinett.js",
  "data/profiles/whites/riesling-gg.js",
  "data/profiles/whites/gruner.js",
  "data/profiles/whites/austrian-riesling.js",
  "data/profiles/whites/jura-ouille.js",
  "data/profiles/whites/jura-voile.js",
  "data/profiles/barolo.js",
  "data/profiles/barbaresco.js",
  "data/profiles/burgundy.js",
  "data/profiles/north-rhone.js",
  "data/profiles/south-rhone.js",
  "data/profiles/left-bank.js",
  "data/profiles/right-bank.js",
  "data/profiles/chianti.js",
  "data/profiles/brunello.js",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "icons/apple-touch-icon.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cache first; updates arrive only by bumping VERSION.
const scope = new URL("./", self.location).pathname;
const isShell = (u) => u.pathname === scope || u.pathname === scope + "index.html";

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === "navigate") {
    if (!isShell(url)) return;                       // docs, raw files: plain network, never cached as the app
    e.respondWith(caches.open(VERSION).then(async (c) => (await c.match("index.html")) ?? fetch(req)));
    return;
  }
  e.respondWith(caches.open(VERSION).then(async (c) => (await c.match(req)) ?? fetch(req)));
});
