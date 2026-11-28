import { test, expect } from "@playwright/test";

function rectHitsCircle(t, c, pad = 1) {
  const nx = Math.max(t.x, Math.min(c.cx, t.x + t.width));
  const ny = Math.max(t.y, Math.min(c.cy, t.y + t.height));
  return (nx - c.cx) ** 2 + (ny - c.cy) ** 2 < (c.r + pad) ** 2;
}

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("swatch row runs pale → deep", async ({ page }) => {
  await expect(page.locator("#colour .swatch-row .sw-name")).toHaveText(["Sancerre", "Kabinett", "Grüner", "Chablis",
    "AT Riesling", "Riesling GG", "Jura ouillé", "Chenin", "Pessac", "Condrieu", "Côte de Beaune", "Hermitage", "Jura voile", "Sauternes"]);
  await expect(page.locator("#colour .swatch-row")).toHaveClass(/is-dense/);
  await expect(page.locator("#colour .swatch-row .swatch").first().locator(".sw-label")).toHaveText("Very pale lemon, green tints");
});

test("bands: sweetness picks the column, depth runs down the page", async ({ page }) => {
  const pos = async (id) => page.locator(`#colour .swatch-scatter .mark[data-region='${id}'] .disc`)
    .evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const chablis = await pos("chablis"), hermitage = await pos("hermitage-blanc"), kab = await pos("mosel-kabinett"), sauternes = await pos("sauternes");
  expect(hermitage.x).toBe(chablis.x);          // both dry
  expect(hermitage.y).toBeGreaterThan(chablis.y); // deeper = lower
  expect(kab.x).toBeGreaterThan(chablis.x);      // off-dry column
  expect(sauternes.x).toBeGreaterThan(kab.x);    // sweet column
  expect(kab.y).toBeLessThan(hermitage.y);       // pale Kabinett is sweeter than gold Hermitage
  await expect(page.locator("#colour .swatch-scatter .mark")).toHaveCount(14);
  await expect(page.locator("#colour .swatch-scatter .axis-lbl")).toContainText(["Dry", "Off-dry", "Sweet", "↑ Pale", "↓ Deep"]);
});

test("detail text and hidden table use sweetness", async ({ page }) => {
  await page.locator("#colour .swatch-scatter .mark[data-region='sauternes']").click();
  await expect(page.locator(".detail .extra")).toHaveText("Colour depth 4.8 / 5 · sweetness 5 / 5");
  await expect(page.locator("#colour table.visually-hidden th").nth(2)).toHaveText("Sweetness");
});

test("labels never overlap each other or another disc, and stay on screen (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const texts = await page.locator("#colour .swatch-scatter text.lbl").evaluateAll((ns) => ns.map((n) => {
        const b = n.getBBox(); return { id: n.closest(".mark").dataset.region, x: b.x, y: b.y, width: b.width, height: b.height };
      }));
      const discs = await page.locator("#colour .swatch-scatter .disc").evaluateAll((ns) => ns.map((n) => ({
        id: n.closest(".mark").dataset.region, cx: +n.getAttribute("cx"), cy: +n.getAttribute("cy"), r: +n.getAttribute("r") })));
      for (let i = 0; i < texts.length; i++) {
        for (let j = i + 1; j < texts.length; j++) {
          const a = texts[i], b = texts[j];
          const ox = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
          expect(ox > 1 && oy > 1, `${lang} ${width}: ${a.id} × ${b.id}`).toBe(false);
        }
        for (const d of discs) if (d.id !== texts[i].id) expect(rectHitsCircle(texts[i], d), `${lang} ${width}: ${texts[i].id} on ${d.id}`).toBe(false);
      }
      const off = await page.locator("#colour .swatch-scatter text").evaluateAll((ns, vw) => ns
        .filter((n) => { const r = n.getBoundingClientRect(); return r.width > 0 && (r.left < -1 || r.right > vw + 1); })
        .map((n) => n.textContent), width);
      expect(off, `${lang} ${width}`).toEqual([]);
    }
  }
});

test("each swatch button is at least 44 px tall at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const hs = await page.locator("#colour .swatch").evaluateAll((ns) => ns.map((n) => n.getBoundingClientRect().height));
  hs.forEach((h) => expect(h).toBeGreaterThanOrEqual(44));
});
