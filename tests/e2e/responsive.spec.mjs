import { test, expect } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 1024];

for (const width of WIDTHS) {
  test.describe(`${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page overflow, no clipped chart labels, screenshot saved", async ({ page }) => {
      await page.goto("./#/reds");
      await page.evaluate(() => localStorage.clear());
      await page.goto("./#/reds");
      const w = page.viewportSize().width;
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);

      // Every SVG text label must sit inside the viewport horizontally.
      const clipped = await page.evaluate((viewportWidth) => [...document.querySelectorAll(".chart svg text")]
        .filter((t) => !t.closest(".matrix-scroll"))
        .map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > viewportWidth + 1))
        .map(({ t }) => t), w);
      expect(clipped).toEqual([]);

      await page.screenshot({ path: `test-results/screens/reds-${width}.png`, fullPage: true });
    });

    test("interactive controls are at least 44 px tall", async ({ page }) => {
      await page.goto("./#/reds");
      const small = await page.evaluate(() => [...document.querySelectorAll(".chip, .btn, .select, .tabbar a, .section-tabs a, .lang-toggle, .wordmark, .dotmatrix .cell")]
        .map((n) => ({ n: n.textContent.trim().slice(0, 20) || n.className, h: n.getBoundingClientRect().height }))
        .filter(({ h }) => h > 0 && h < 44)
        .map(({ n }) => n));
      expect(small).toEqual([]);
    });
  });
}

test("Chinese mode also fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/reds");
  await page.locator("#lang-toggle").click();
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
  await page.screenshot({ path: "test-results/screens/reds-320-zh.png", fullPage: true });
});

test("no third-party requests and no analytics", async ({ page }) => {
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:4173")) foreign.push(r.url()); });
  await page.goto("./#/reds");
  await page.waitForLoadState("networkidle");
  expect(foreign).toEqual([]);
});

test("headings form a clean outline", async ({ page }) => {
  await page.goto("./#/reds");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".section > h2")).toHaveCount(5);
});

test("clearing focus from chipless section targets section h2", async ({ page }) => {
  await page.goto("./#/reds");
  // Focus a region via the map chips
  await page.locator("#map .chips [data-region='barolo']").click();
  await page.waitForTimeout(100);
  // Scroll the Regions section into view (which has no chips)
  await page.locator("#regions").scrollIntoViewIfNeeded();
  await page.waitForTimeout(100);
  // Click the focus-bar ✕
  await page.locator(".focus-bar button").click();
  // The active element should be the Regions section h2
  const tagName = await page.evaluate(() => document.activeElement.tagName);
  const id = await page.evaluate(() => document.activeElement.closest(".section")?.id);
  expect(tagName).toBe("H2");
  expect(id).toBe("regions");
});

test("large charts capped at 560 px on wide screens", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 800 });
  await page.goto("./#/reds");
  const widths = await page.evaluate(() => {
    const compassSvg = document.querySelector(".compass > svg");
    const ringvennSvg = document.querySelector(".ringvenn > svg");
    const swatchScatter = document.querySelector(".swatch-scatter");
    return {
      compass: compassSvg?.getBoundingClientRect().width || 0,
      ringvenn: ringvennSvg?.getBoundingClientRect().width || 0,
      scatter: swatchScatter?.getBoundingClientRect().width || 0,
    };
  });
  expect(widths.compass).toBeGreaterThan(0);
  expect(widths.compass).toBeLessThanOrEqual(561);
  expect(widths.ringvenn).toBeGreaterThan(0);
  expect(widths.ringvenn).toBeLessThanOrEqual(561);
  expect(widths.scatter).toBeGreaterThan(0);
  expect(widths.scatter).toBeLessThanOrEqual(561);
});

test("large charts fill content width on narrow screens", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto("./#/reds");
  const widths = await page.evaluate(() => {
    const compassSvg = document.querySelector(".compass > svg");
    const ringvennSvg = document.querySelector(".ringvenn > svg");
    const swatchScatter = document.querySelector(".swatch-scatter");
    return {
      compass: compassSvg?.getBoundingClientRect().width || 0,
      ringvenn: ringvennSvg?.getBoundingClientRect().width || 0,
      scatter: swatchScatter?.getBoundingClientRect().width || 0,
    };
  });
  expect(widths.compass).toBeGreaterThanOrEqual(300);
  expect(widths.ringvenn).toBeGreaterThanOrEqual(300);
  expect(widths.scatter).toBeGreaterThanOrEqual(300);
});
