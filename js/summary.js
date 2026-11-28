// Turns two radar vectors into sorted difference rows and a one-sentence takeaway.
// Gaps of abs = 1 are intentionally not named in the summary.
export function compareRadar(a, b, axes) {
  return axes
    .map((axis, i) => ({ axis, a: a[i], b: b[i], diff: a[i] - b[i], abs: Math.abs(a[i] - b[i]), i }))
    .sort((x, y) => y.abs - x.abs || x.i - y.i)
    .map(({ i, ...row }) => row);
}

// Strings are concatenated verbatim.
const TEXT = {
  en: {
    vs: "vs",
    head: " — ",
    gap: "biggest gap: ",
    gaps: "biggest gaps: ",
    sep: ", ",
    end: ".",
    alike: " Alike on ",
    list: ", ",
    more: " and ",
    moreSuffix: " more.",
    close: "close profiles; small differences only.",
    identical: "identical profiles.",
  },
  zh: {
    vs: "對",
    head: "，",
    gap: "最大差異：",
    gaps: "最大差異：",
    sep: "、",
    end: "。",
    alike: "相同：",
    list: "、",
    more: "等 ",
    moreSuffix: " 項。",
    close: "風格接近，僅有細微差異。",
    identical: "風格完全相同。",
  },
};

export function summarize(rows, { a, b, labels, lang }) {
  const T = TEXT[lang] ?? TEXT.en;
  const label = (axis) => labels[axis][lang] ?? labels[axis].en;
  const head = `${a} ${T.vs} ${b}${T.head}`;

  // Check if identical
  if (rows.every((r) => r.abs === 0)) return head + T.identical;

  const big = rows.filter((r) => r.abs >= 2).slice(0, 2);
  if (!big.length) return head + T.close;

  // Singular or plural for gaps
  const gapWord = big.length === 1 ? T.gap : T.gaps;
  const gaps = big.map((r) => `${label(r.axis)} ${r.a} ${T.vs} ${r.b}`).join(T.sep);

  // Identical axes, capped at 3
  const same = rows.filter((r) => r.abs === 0).map((r) => label(r.axis));
  let alike = "";
  if (same.length > 0) {
    const shown = same.slice(0, 3);
    const remaining = same.length - 3;
    if (remaining > 0) {
      alike = `${T.alike}${shown.join(T.list)}${T.more}${remaining}${T.moreSuffix}`;
    } else {
      alike = `${T.alike}${shown.join(T.list)}${T.end}`;
    }
  }

  return `${head}${gapWord}${gaps}${T.end}${alike}`;
}

// Which two regions the radar compares: focus (tap order) first, local dropdown picks otherwise.
export function pickPair(focusIds, local, allIds = []) {
  if (focusIds.length >= 2) return focusIds.slice(0, 2);
  if (focusIds.length === 1) {
    const other = local.find((id) => id !== focusIds[0]) ?? allIds.find((id) => id !== focusIds[0]);
    return [focusIds[0], other];
  }
  // No focus: pickers now swap to prevent duplicates, but allIds fallback stays as a guard
  return [...local];
}
