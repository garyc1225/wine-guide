import { test, expect } from "@playwright/test";

const WIDTHS = [320, 375, 390, 430, 1024];

for (const width of WIDTHS) {
  test.describe(`Burgundy ${width} px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test("no page overflow, no clipped chart labels, screenshot saved", async ({ page }) => {
      await page.goto("./#/burgundy");
      await page.evaluate(() => localStorage.clear());
      await page.goto("./#/burgundy");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      const clipped = await page.evaluate((vw) => [...document.querySelectorAll(".chart svg text")]
        .map((t) => ({ t: t.textContent, r: t.getBoundingClientRect() }))
        .filter(({ r }) => r.width > 0 && (r.left < -1 || r.right > vw + 1)).map(({ t }) => t), width);
      expect(clipped).toEqual([]);
      await page.screenshot({ path: `test-results/screens/burgundy-${width}.png`, fullPage: true });
    });

    test("interactive controls are at least 44 px tall", async ({ page }) => {
      await page.goto("./#/burgundy");
      await page.getByRole("combobox", { name: "Find a village or vineyard" }).fill("charmes");
      const small = await page.evaluate(() => [...document.querySelectorAll(".chip, .btn, .select, .tabbar a, .section-tabs a, .lang-toggle, .wordmark, .station-name, .gc-chip, .side-btn, .lookup-input, .lookup-opt, .profile summary")]
        .map((n) => ({ n: n.textContent.trim().slice(0, 24) || n.className, h: n.getBoundingClientRect().height }))
        .filter(({ h }) => h > 0 && h < 44).map(({ n }) => n));
      expect(small).toEqual([]);
    });
  });
}

test("Chinese mode also fits at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/burgundy");
  await page.locator("#lang-toggle").click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.screenshot({ path: "test-results/screens/burgundy-320-zh.png", fullPage: true });
});

// Close-ups for the by-eye check: the new stations and a profile without Premiers Crus.
for (const lang of ["en", "zh"]) {
  test(`round 4 close-ups at 320 px (${lang}): nothing overflows`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("./#/burgundy");
    await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
    await page.reload();
    await page.evaluate(() => document.fonts.ready);
    for (const id of ["chablis", "pouilly-fuisse", "saint-veran", "macon-villages"]) {
      const box = await page.locator(`#station-${id}`).boundingBox();
      expect(box.x, id).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width, id).toBeLessThanOrEqual(320);
      const wide = await page.locator(`#station-${id}`).evaluate((n) => [...n.querySelectorAll("*")]
        .filter((c) => c.getBoundingClientRect().right > 321).map((c) => c.className));
      expect(wide, id).toEqual([]);
    }
    await page.locator(".slopeline").screenshot({ path: `test-results/screens/burgundy-slopeline-320-${lang}.png` });
    await page.locator("#slope .chips").screenshot({ path: `test-results/screens/burgundy-slope-chips-320-${lang}.png` });
    for (const id of ["chablis", "saint-veran"]) {
      await page.locator(`#village-${id} summary`).click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      await page.locator(`#village-${id}`).screenshot({ path: `test-results/screens/burgundy-profile-${id}-320-${lang}.png` });
    }
    await page.goto("./#/burgundy/compare?side=whites&focus=chablis,puligny");
    await expect(page.locator("#compare .radar-title")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
    await page.locator("#compare").screenshot({ path: `test-results/screens/burgundy-compare-whites-320-${lang}.png` });
  });
}

test("headings outline; no literal null/undefined; no third-party requests", async ({ page }) => {
  const foreign = [];
  page.on("request", (r) => { if (!r.url().startsWith("http://localhost:4173")) foreign.push(r.url()); });
  await page.goto("./#/burgundy");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator(".section > h2")).toHaveCount(3);
  await expect(page.locator("#view")).not.toContainText(/\bnull\b|\bundefined\b/);
  expect(foreign).toEqual([]);
});
