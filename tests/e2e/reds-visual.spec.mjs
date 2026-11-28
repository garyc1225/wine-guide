import { test, expect } from "@playwright/test";

// Round 2 regression guard: the Reds guide must look exactly as it did before the
// groups/items refactor. Baselines were recorded in round 2, Task 1.
const SECTIONS = ["map", "radar", "aroma", "colour", "regions"];
const HIDE = ".masthead, .tabbar, .focus-bar { visibility: hidden !important; }";

for (const scheme of ["light", "dark"]) {
  test.describe(`Reds visual ${scheme}`, () => {
    test.use({ viewport: { width: 375, height: 812 }, colorScheme: scheme });

    for (const id of SECTIONS) {
      test(`#${id} is unchanged`, async ({ page }) => {
        await page.goto("./#/reds");
        await page.evaluate(() => localStorage.clear());
        await page.reload();
        await page.evaluate(() => document.fonts.ready);
        const section = page.locator(`#${id}`);
        await section.scrollIntoViewIfNeeded();
        await expect(section).toHaveScreenshot(`reds-${id}-${scheme}.png`, {
          animations: "disabled", maxDiffPixelRatio: 0.002, style: HIDE,
        });
      });
    }
  });
}
