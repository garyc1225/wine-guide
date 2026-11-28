import { test } from "node:test";
import assert from "node:assert/strict";
import { linear, radarPoint, polygonPoints, round2 } from "../../js/geom.js";

test("linear maps domain to range, including inverted ranges", () => {
  const x = linear([1, 5], [0, 100]);
  assert.equal(x(1), 0);
  assert.equal(x(3), 50);
  const y = linear([1, 5], [100, 0]);
  assert.equal(y(5), 0);
});

test("radar axis 0 points straight up, axis 2 of 8 points right", () => {
  assert.deepEqual(radarPoint({ i: 0, n: 8, value: 5, max: 5, r: 100, cx: 0, cy: 0 }), { x: 0, y: -100 });
  assert.deepEqual(radarPoint({ i: 2, n: 8, value: 5, max: 5, r: 100, cx: 0, cy: 0 }), { x: 100, y: 0 });
  assert.deepEqual(radarPoint({ i: 4, n: 8, value: 2.5, max: 5, r: 100, cx: 10, cy: 10 }), { x: 10, y: 60 });
});

test("radar diagonal axis rounds to 2 decimals; value 0 sits at the centre", () => {
  assert.deepEqual(radarPoint({ i: 1, n: 8, value: 5, max: 5, r: 100, cx: 0, cy: 0 }), { x: 70.71, y: -70.71 });
  assert.deepEqual(radarPoint({ i: 3, n: 5, value: 0, max: 5, r: 100, cx: 10, cy: 20 }), { x: 10, y: 20 });
});

test("polygonPoints joins vertices with 2-decimal rounding", () => {
  assert.equal(polygonPoints({ values: [5, 5, 5, 5], max: 5, r: 10, cx: 0, cy: 0 }), "0,-10 10,0 0,10 -10,0");
});

test("round2", () => {
  assert.equal(round2(1.23456), 1.23);
  assert.equal(round2(-0.0001), 0);
});
