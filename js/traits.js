// Derived traits from a wine's radar scores (rules of thumb, shown with their formulas).
// Definitions live in each guide's data: traits, foodRules, exceptions.

export const round1 = (v) => Math.round(v * 10 + 1e-9) / 10;
const clamp = (v) => Math.min(5, Math.max(1, v));

function axisValue(guide, item, axis) {
  return item.radar[guide.radarAxes.findIndex((a) => a.id === axis)];
}

// Each term's contribution: { axis, raw, value, weight }.
function contributions(guide, trait, item) {
  return trait.terms.map((term) => {
    if (term.max) {
      const best = term.max.map((axis) => ({ axis, raw: axisValue(guide, item, axis) })).sort((x, y) => y.raw - x.raw)[0];
      return { axis: best.axis, raw: best.raw, value: best.raw, weight: 1 };
    }
    const raw = axisValue(guide, item, term.axis);
    return { axis: term.axis, raw, value: term.invert ? 6 - raw : raw, weight: term.weight ?? 1 };
  });
}

export function traitValue(guide, trait, item) {
  if (trait.only && axisValue(guide, item, trait.only.axis) < trait.only.min) return null;
  const c = contributions(guide, trait, item);
  if (trait.mode === "sum") return clamp((trait.offset ?? 0) + c.reduce((s, x) => s + x.weight * x.value, 0));
  return clamp(c.reduce((s, x) => s + x.weight * x.value, 0) / c.reduce((s, x) => s + x.weight, 0));
}

export function computeTraits(guide, item) {
  return guide.traits.map((t) => ({ id: t.id, value: traitValue(guide, t, item) }));
}

const band = (v) => (v >= 4 ? "high" : v <= 2.5 ? "low" : "mid");

// "very high acidity and very high tannin → built for decades".
// Terms rank by their 1–5 value with the weight's sign (pull); ties go to the larger |weight|, then term order.
// High/low: the strongest term in the value's direction, plus a second only if it also clearly pulls that way.
// Mid: one term pulling up and one pulling down ("low tannin helps, but low fruit ripeness holds it back → …").
export function reasonFor(guide, trait, item, i18n) {
  const v = traitValue(guide, trait, item);
  if (v === null) return null;
  const b = band(v);
  const c = contributions(guide, trait, item).map((x, i) => ({ ...x, i, pull: Math.sign(x.weight) * x.value }));
  const tie = (x, y) => Math.abs(y.weight) - Math.abs(x.weight) || x.i - y.i;
  const byUp = (x, y) => y.pull - x.pull || tie(x, y);
  const byDown = (x, y) => x.pull - y.pull || tie(x, y);
  // How far a term pushes the trait up, on the 1–5 scale (a negative weight flips it).
  const lean = (x) => (x.weight < 0 ? 6 - x.value : x.value);
  let top;
  if (b === "mid") {
    const up = [...c].sort(byUp)[0];
    const down = c.filter((x) => x.axis !== up.axis).sort(byDown)[0];
    top = down && down.pull < up.pull ? [up, down] : [up];
  } else {
    const seen = new Set();
    const [first, second] = [...c].sort(b === "low" ? byDown : byUp).filter((x) => !seen.has(x.axis) && seen.add(x.axis));
    top = second && (b === "high" ? lean(second) >= 4 : lean(second) <= 2) ? [first, second] : [first];
  }
  // An axis may carry a reason-friendly name ({ en, zh, plural? }) for use in a sentence.
  const axisOf = (x) => guide.radarAxes.find((a) => a.id === x.axis);
  const label = (x) => i18n.t(axisOf(x).reason ?? axisOf(x).label);
  const plural = (x) => Boolean(axisOf(x).reason?.plural);
  const zh = i18n.getLang() === "zh";
  const word = (raw) => i18n.ui(`score.${raw}`);
  const parts = top.map((x) => (zh ? `${label(x)}${word(x.raw)}` : `${word(x.raw)} ${label(x).toLowerCase()}`));
  const outcome = i18n.t(trait.outcome[b]);
  if (b === "mid" && parts.length === 2) {
    if (zh) return `${parts[0]}加分，但${parts[1]}扣分 → ${outcome}`;
    const [up, down] = top.map(plural);
    return `${parts[0]} ${up ? "help" : "helps"}, but ${parts[1]} ${down ? "hold" : "holds"} it back → ${outcome}`;
  }
  // "oak and lees and low body" reads badly; use a comma when a name already has "and".
  const enJoin = parts.some((p) => p.includes(" and ")) ? ", " : " and ";
  return `${parts.join(zh ? "、" : enJoin)} → ${outcome}`;
}

export function foodLine(guide, item, i18n) {
  const hit = (c) => {
    const v = axisValue(guide, item, c.axis);
    return c.op === "<=" ? v <= c.value : v >= c.value;
  };
  const texts = guide.foodRules.filter((r) => (r.any ? r.when.some(hit) : r.when.every(hit))).map((r) => i18n.t(r.text));
  return texts.length ? texts.join(" · ") : i18n.ui("food.fallback");
}

export function exceptionsFor(guide, items) {
  const ids = items.map((x) => x.id);
  return guide.exceptions.filter((e) => !e.items || e.items.some((id) => ids.includes(id)));
}
