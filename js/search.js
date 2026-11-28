// Pure lookup over a Burgundy guide's villages, Grands Crus and Premiers Crus.
// Matching: every typed word must be a prefix of some word in the name (any order),
// after folding accents, case, hyphens and apostrophes; "st" / "ste" also stand for
// "saint" / "sainte". CJK queries match by substring.

export function fold(s) {
  return String(s ?? "")
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[-‐-―'‘’ʼ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const LEVEL = { gc: 0, pc: 1, village: 2 };
const ALIAS = { st: "saint", ste: "sainte" };
const CJK = /[㐀-鿿]/;

export function buildIndex(guide) {
  const order = Object.fromEntries(guide.items.map((v, i) => [v.id, i]));
  const raw = [
    ...guide.items.map((v) => ({ kind: "village", id: v.id, name: v.name, zh: v.zhName ?? "", village: v.id, also: v.also ?? "" })),
    ...guide.grandsCrus.flatMap((g) => g.villages.map((vid) => ({ kind: "gc", id: g.id, name: g.name, zh: g.zh ?? "", village: vid, also: "" }))),
    ...guide.premiersCrus.map((p) => ({ kind: "pc", id: p.id, name: p.name, zh: p.zh ?? "", village: p.village, also: "" })),
  ];
  return raw.map((e) => {
    const folded = fold(e.name);
    return { ...e, key: `${e.kind}:${e.id}:${e.village}`, folded, words: `${folded} ${fold(e.also)}`.trim().split(" "), order: order[e.village] ?? 99 };
  });
}

export function search(index, query, { limit = 12 } = {}) {
  const raw = String(query ?? "").trim();
  if (!raw) return [];
  const cjk = CJK.test(raw);
  const q = fold(raw);
  if (!cjk && q.replace(/ /g, "").length < 2) return [];
  const qWords = q.split(" ");
  const qAlias = qWords.map((w) => ALIAS[w] ?? w).join(" ");
  const matches = (w, x) => x.startsWith(w) || (ALIAS[w] !== undefined && x.startsWith(ALIAS[w]));
  const hits = [];
  for (const e of index) {
    let rank;
    if (cjk) {
      if (!e.zh.includes(raw)) continue;
      rank = e.zh === raw ? 0 : 2;
    } else {
      if (!qWords.every((w) => e.words.some((x) => matches(w, x)))) continue;
      rank = e.folded === q || e.folded === qAlias ? 0 : e.folded.startsWith(q) || e.folded.startsWith(qAlias) ? 1 : 2;
    }
    hits.push({ e, rank });
  }
  hits.sort((x, y) => x.rank - y.rank || LEVEL[x.e.kind] - LEVEL[y.e.kind] || x.e.order - y.e.order || x.e.name.localeCompare(y.e.name));
  return hits.slice(0, limit).map((h) => h.e);
}
