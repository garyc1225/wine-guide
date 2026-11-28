import { test, expect } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 1024];

for (const width of WIDTHS) {
  test.describe(`Whites ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page overflow, no clipped chart labels, screenshot saved", async ({ page }) => {
      await page.goto("./#/whites");
      await page.evaluate(() => localStorage.clear());
      await page.goto("./#/whites");
      const w = page.viewportSize().width;
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
      const clipped = await page.evaluate((vw) => [...document.querySelectorAll(".chart svg text")]
        .filter((t) => !t.closest(".matrix-scroll"))
        .map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > vw + 1))
        .map(({ t }) => t), w);
      expect(clipped).toEqual([]);
      await page.screenshot({ path: `test-results/screens/whites-${width}.png`, fullPage: true });
    });

    test("interactive controls are at least 44 px tall", async ({ page }) => {
      await page.goto("./#/whites");
      await page.locator("#aroma .chips [data-region='chablis']").click();   // shows "Show all"
      const small = await page.evaluate(() => [...document.querySelectorAll(".chip, .btn, .select, .tabbar a, .section-tabs a, .lang-toggle, .wordmark, .dotmatrix .cell, .swatch")]
        .map((n) => ({ n: n.textContent.trim().slice(0, 20) || n.className, h: n.getBoundingClientRect().height }))
        .filter(({ h }) => h > 0 && h < 44)
        .map(({ n }) => n));
      expect(small).toEqual([]);
    });
  });
}

test("Chinese mode also fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/whites");
  await page.locator("#lang-toggle").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "test-results/screens/whites-320-zh.png", fullPage: true });
});

test("headings form a clean outline; no literal null/undefined", async ({ page }) => {
  await page.goto("./#/whites");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".section > h2")).toHaveCount(5);
  await expect(page.locator("#view")).not.toContainText(/\bnull\b|\bundefined\b/);
});

test("no third-party requests on the Whites guide", async ({ page }) => {
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:4173")) foreign.push(r.url()); });
  await page.goto("./#/whites");
  await page.waitForLoadState("networkidle");
  expect(foreign).toEqual([]);
});
