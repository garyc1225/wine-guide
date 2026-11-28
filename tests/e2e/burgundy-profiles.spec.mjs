import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("14 village profiles with crus from the shared data", async ({ page }) => {
  await expect(page.locator("#villages .vprofile")).toHaveCount(14);
  const gevrey = page.locator("#village-gevrey");
  await gevrey.locator("summary").click();
  await expect(gevrey.locator(".vp-gc li")).toHaveCount(9);
  await expect(gevrey.locator(".vp-pc dt")).toContainText(["Clos Saint-Jacques"]);
  await expect(gevrey.locator(".pf h3")).toContainText(["Character", "Grands Crus", "Key Premiers Crus", "Soil & site", "Label tips"]);
  const nuits = page.locator("#village-nuits");
  await nuits.locator("summary").click();
  await expect(nuits.locator(".vp-gc p")).toHaveText("No Grand Cru");
});

test("Open village profile from a card opens and scrolls to it", async ({ page }) => {
  await page.locator("#slope .station[data-village='meursault'] .station-name").click();
  await page.locator(".detail .open-profile").click();
  await expect(page.locator("#village-meursault")).toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.activeElement?.closest("details")?.id)).toBe("village-meursault");
});

test("中文 field names", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await page.locator("#village-volnay summary").click();
  await expect(page.locator("#village-volnay .pf h3").first()).toHaveText("風格");
});
