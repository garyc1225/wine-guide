import { test, expect } from "@playwright/test";

// Round 3 regression guard: Whites must look exactly as shipped in round 2.
const SECTIONS = ["map", "radar", "aroma", "colour", "regions"];
const HIDE = ".masthead, .tabbar, .focus-bar { visibility: hidden !important; }";

for (const scheme of ["light", "dark"]) {
  test.describe(`Whites visual ${scheme}`, () => {
    test.use({ viewport: { width: 375, height: 812 }, colorScheme: scheme });

    for (const id of SECTIONS) {
      test(`#${id} is unchanged`, async ({ page }) => {
        await page.goto("./#/whites");
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        const section = page.locator(`#${id}`);
        await section.scrollIntoViewIfNeeded();
        await expect(section).toHaveScreenshot(`whites-${id}-${scheme}.png`, {
          animations: "disabled", maxDiffPixelRatio: 0.002, style: HIDE,
        });
      });
    }
  });
}
