import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("chips are grouped under the seven region headings", async ({ page }) => {
  const chips = page.locator("#map .chips");
  await expect(chips.locator(".chip-group")).toHaveCount(7);
  await expect(chips.locator(".group-chip")).toHaveText(["Burgundy", "Loire", "Bordeaux", "Rhône", "Germany", "Austria", "Jura"]);
  const burgundy = chips.locator(".chip-group").first();
  await expect(burgundy.locator("[data-region]")).toHaveCount(2);
  await expect(burgundy.locator("[data-region='cote-de-beaune'] .dot")).toHaveClass(/is-ring/);
  await expect(burgundy.locator("[data-region='chablis'] .dot")).not.toHaveClass(/is-ring/);
});

test("a heading toggles all its styles and shows a mixed state", async ({ page }) => {
  const head = page.locator("#map .group-chip[data-group='burgundy']");
  await expect(head).toHaveAttribute("aria-pressed", "false");
  await page.locator("#map .chips [data-region='chablis']").click();
  await expect(head).toHaveAttribute("aria-pressed", "mixed");
  await head.click();
  await expect(head).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".focus-bar .names")).toHaveText("Chablis · Côte de Beaune");
  await head.click();
  await expect(head).toHaveAttribute("aria-pressed", "false");
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("a heading keeps other regions' focus and keeps keyboard focus", async ({ page }) => {
  await page.locator("#map .chips [data-region='sancerre']").click();
  await page.locator("#map .group-chip[data-group='jura']").click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Sancerre · Jura ouillé · Jura voile");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("group:jura");
});

test("中文 mode shows region and style names in Chinese", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#map .group-chip[data-group='loire']")).toHaveText("羅亞爾河");
  await expect(page.locator("#map .chips [data-region='sancerre'] .zh-name")).toHaveText("松塞爾／普依芙美");
});

test("Reds chips stay flat", async ({ page }) => {
  await page.goto("./#/reds");
  await expect(page.locator("#map .chips .chip-group")).toHaveCount(0);
  await expect(page.locator("#map ul.chips .chip")).toHaveCount(6);
});
