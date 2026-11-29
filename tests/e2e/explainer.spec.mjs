import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const ex = (page) => page.locator("#radar details.sensory-explainer");

test("Reds explainer: collapsed, then axis cards, eight interactions and balance", async ({ page }) => {
  await expect(ex(page)).not.toHaveAttribute("open", "");
  await expect(ex(page).locator("summary")).toHaveText("How the dimensions work");
  await ex(page).locator("summary").click();
  await expect(ex(page).locator(".axis-card h4")).toHaveText(["Tannin", "Acidity", "Body", "Fruit ripeness", "Floral", "Earth / savoury", "Texture finesse", "Spice"]);
  await expect(ex(page).locator(".axis-card").first().locator("dt")).toHaveText(["What it is", "Where it comes from", "What it does"]);
  await expect(ex(page).locator(".interactions li")).toHaveCount(8);
  await expect(ex(page).locator(".balance")).toContainText(/balance/i);
});

test("Whites explainer uses the white axes, including the minerality caveat", async ({ page }) => {
  await page.goto("./#/whites");
  await ex(page).locator("summary").click();
  await expect(ex(page).locator(".axis-card h4")).toHaveCount(8);
  await expect(ex(page).locator(".axis-card[data-axis='mineral']")).toContainText(/impression|debated/i);
});

test("中文 explainer", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(ex(page).locator("summary")).toHaveText("這些維度如何運作");
});

test("Burgundy compare links to the explainer for the side shown", async ({ page }) => {
  await page.goto("./#/burgundy");
  const link = page.locator("#compare .explainer-link a");
  await expect(link).toHaveText("What do these dimensions do? →");
  await expect(link).toHaveAttribute("href", "#/reds/radar");
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(link).toHaveAttribute("href", "#/whites/radar");
  await link.click();
  await expect(page).toHaveURL(/#\/whites\/radar/);
  await expect(page.locator("#radar details.sensory-explainer")).toHaveCount(1);
});

test("explainer summary and Burgundy link are ≥ 44 px; no overflow at 320", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.reload();
  await ex(page).locator("summary").click();
  expect((await ex(page).locator("summary").boundingBox()).height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.goto("./#/burgundy");
  expect((await page.locator("#compare .explainer-link a").boundingBox()).height).toBeGreaterThanOrEqual(44);
});
