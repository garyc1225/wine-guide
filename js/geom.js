// Pure chart maths, shared by every chart module.
export const round2 = (v) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
};

export function linear([d0, d1], [r0, r1]) {
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

// Axis i of n, clockwise from 12 o'clock: θ = i·2π/n; x = cx + r·v/max·sin θ; y = cy − r·v/max·cos θ.
export function radarPoint({ i, n, value, max, r, cx, cy }) {
  const theta = (i * 2 * Math.PI) / n;
  const k = (r * value) / max;
  return { x: round2(cx + k * Math.sin(theta)), y: round2(cy - k * Math.cos(theta)) };
}

export function polygonPoints({ values, max, r, cx, cy }) {
  return values
    .map((value, i) => radarPoint({ i, n: values.length, value, max, r, cx, cy }))
    .map(({ x, y }) => `${x},${y}`)
    .join(" ");
}
