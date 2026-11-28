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
