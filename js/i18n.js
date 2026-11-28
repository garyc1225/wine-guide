// Language state for the whole site. Pure: storage and strings are injected,
// so it runs in Node tests and in the browser.
const LANGS = ["en", "zh"];
const KEY = "wfg.lang";

export function createI18n({ storage, strings = {} }) {
  function read() {
    try {
      return storage?.getItem(KEY) ?? null;
    } catch {
      return null;
    }
  }
  function write(v) {
    try {
      storage?.setItem(KEY, v);
    } catch {
      /* not persisted */
    }
  }

  const saved = read();
  let lang = LANGS.includes(saved) ? saved : "en";
  const listeners = new Set();

  function lookup(which, key) {
    return Object.prototype.hasOwnProperty.call(strings, key)
      ? (strings[key][which] ?? strings[key].en ?? key)
      : key;
  }

  return {
    getLang: () => lang,
    setLang(next) {
      if (!LANGS.includes(next) || next === lang) return;
      lang = next;
      write(lang);
      listeners.forEach((fn) => fn(lang));
    },
    // Bilingual objects {en, zh} → current language; plain strings pass through.
    t(value) {
      if (value == null) return "";
      if (typeof value === "string") return value;
      if (typeof value === "object") {
        return value[lang] ?? value.en ?? "";
      }
      return String(value);
    },
    ui(key) {
      return lookup(lang, key);
    },
    uiIn(lang, key) {
      return lookup(lang, key);
    },
    onLangChange(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}

// "Show all {n}" + { n: 14 } → "Show all 14". Unknown names are left as they are.
export function fill(template, vars) {
  return String(template).replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
}

// A guide's view of i18n: keys in guide.ui override the shared interface strings.
export function guideI18n(i18n, guide) {
  const own = guide.ui ?? {};
  const has = (k) => Object.prototype.hasOwnProperty.call(own, k);
  return {
    ...i18n,
    ui: (key) => (has(key) ? i18n.t(own[key]) : i18n.ui(key)),
    uiIn: (lang, key) => (has(key) ? (own[key][lang] ?? own[key].en) : i18n.uiIn(lang, key)),
  };
}
