import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const strip = (page) => page.locator("#radar .traits");
const row = (page, id) => strip(page).locator(`.trait-row[data-trait='${id}']`);

test("Reds strip shows four traits for the radar pair", async ({ page }) => {
  await expect(strip(page).locator(".traits-title")).toHaveText("What it adds up to");
  await expect(strip(page).locator(".trait-row .trait-label")).toHaveText(["Built to age", "Drink young", "Freshness", "Elegance (vs power)"]);
  await expect(row(page, "age").locator(".trait-values")).toHaveText("● Barolo 4.8 · ○ Burgundy 3.0");
  await expect(row(page, "age").locator(".trait-reason").first()).toHaveText("Barolo: very high acidity and very high tannin → built for decades");
  await expect(strip(page).locator(".trait-food")).toHaveCount(2);
  await expect(strip(page).locator(".trait-food").first()).toContainText("fatty red meat");
  await expect(strip(page).locator(".trait-caveat")).toContainText("Grand Cru Burgundy");
});

test("the strip follows presets, dropdowns and focus", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Northern Rhône × Southern Rhône" }).click();
  await expect(row(page, "young").locator(".trait-values")).toHaveText("● Northern Rhône 2.3 · ○ Southern Rhône 4.0");
  await expect(strip(page).locator(".trait-caveat")).not.toContainText("Grand Cru Burgundy");
  await page.locator("#radar select[name='b']").selectOption("left-bank");
  await expect(row(page, "fresh").locator(".trait-values")).toHaveText("● Northern Rhône 3.5 · ○ Left Bank 3.5");
});

test("formula toggle reveals the working and keeps focus", async ({ page }) => {
  const btn = strip(page).locator(".traits-toggle");
  await expect(btn).toHaveAttribute("aria-expanded", "false");
  await expect(strip(page).locator(".trait-formula")).toHaveCount(0);
  await btn.click();
  await expect(btn).toHaveAttribute("aria-expanded", "true");
  await expect(row(page, "age").locator(".trait-formula")).toHaveText("(tannin + 2 × acidity + body) ÷ 4");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("traits-toggle");
});

test("Whites: acid lift is n/a for dry wines and scored for sweet ones", async ({ page }) => {
  await page.goto("./#/whites?focus=mosel-kabinett,riesling-gg");
  await expect(row(page, "lift").locator(".trait-values")).toHaveText("● Kabinett 5.0 · ○ Riesling GG dry — n/a");
  await expect(strip(page).locator(".trait-food").first()).toContainText("spicy food");
});

test("Whites: a trait n/a for both wines shows no track", async ({ page }) => {
  await page.goto("./#/whites");
  await expect(row(page, "lift").locator(".trait-values")).toHaveText("● Chablis dry — n/a · ○ Côte de Beaune dry — n/a");
  await expect(row(page, "lift").locator(".trait-track")).toHaveCount(0);
  await expect(row(page, "age").locator(".trait-track")).toHaveCount(1);
});

test("中文", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(strip(page).locator(".traits-title")).toHaveText("綜合起來代表什麼");
  await expect(row(page, "age").locator(".trait-reason").first()).toHaveText("Barolo：酸度很高、單寧很高 → 可陳放數十年");
});

test("Burgundy compare radar has no strip", async ({ page }) => {
  await page.goto("./#/burgundy");
  await expect(page.locator("#compare .traits")).toHaveCount(0);
});

test("no overflow at 320 px; toggle ≥ 44 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect((await strip(page).locator(".traits-toggle").boundingBox()).height).toBeGreaterThanOrEqual(44);
});
