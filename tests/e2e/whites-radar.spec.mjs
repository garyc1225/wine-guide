import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("defaults to Chablis vs Côte de Beaune, marked solid ● and dashed ○", async ({ page }) => {
  const title = page.locator("#radar .radar-title");
  await expect(title).toHaveText("● Chablis vs ○ Côte de Beaune");
  await expect(page.locator("#radar .shape-a")).toHaveCount(1);
  await expect(page.locator("#radar .shape-b")).toHaveCount(1);
});

test("pickers group the 14 styles by region", async ({ page }) => {
  const a = page.locator("#radar select[name='a']");
  await expect(a.locator("optgroup")).toHaveCount(7);
  await expect(a.locator("option")).toHaveCount(14);
  await expect(a.locator("optgroup").nth(4)).toHaveAttribute("label", "Germany");
  await expect(page.locator("#radar .pair-pick label").first()).toContainText("First style");
});

test("different regions: no glyphs; preset sets focus", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Sancerre × Pessac" }).click();
  await expect(page.locator("#radar .radar-title")).toHaveText("Sancerre vs Pessac");
  await expect(page.locator(".focus-bar .names")).toHaveText("Sancerre · Pessac");
});

test("the summary names the sweetness gap for Kabinett vs Riesling GG", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Kabinett × Riesling GG" }).click();
  await expect(page.locator("#radar .radar-summary")).toContainText("Body 1 vs 4");
});
