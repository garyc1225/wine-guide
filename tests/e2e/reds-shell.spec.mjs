import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.goto("./#/reds");
});

test("five sections with titles and section tabs", async ({ page }) => {
  await expect(page.locator(".guide-title")).toHaveText("Old World Reds");
  await expect(page.locator(".section")).toHaveCount(5);
  await expect(page.locator("#map h2")).toHaveText("Six regions, one glass");
  await expect(page.locator(".section-tabs a")).toHaveText(["Map", "Radar", "Aroma", "Colour", "Regions"]);
});

test("chips set shared focus, show the focus bar, and write the URL", async ({ page }) => {
  await expect(page.locator(".focus-bar")).toBeHidden();
  await page.locator("#map .chips [data-region='north-rhone']").click();
  await page.locator("#map .chips [data-region='barolo']").click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Northern Rhône · Barolo");
  await expect(page).toHaveURL(/focus=north-rhone,barolo/);
  // the same focus is reflected in every section's chips
  await expect(page.locator("#colour .chips [data-region='barolo']")).toHaveAttribute("aria-pressed", "true");
  await page.locator(".focus-bar button").click();
  await expect(page.locator(".focus-bar")).toBeHidden();
  await expect(page).not.toHaveURL(/focus=/);
});

test("a focus URL reproduces the selection", async ({ page }) => {
  await page.goto("./#/reds?focus=burgundy,bordeaux");
  await page.reload();
  await expect(page.locator(".focus-bar .names")).toHaveText("Burgundy · Bordeaux");
});

test("profiles expand with all nine fields", async ({ page }) => {
  const card = page.locator("#profile-barolo");
  await card.locator("summary").click();
  for (const h of ["Grapes & blend", "Key villages & sub-areas", "Climate", "Soil", "Label decoder", "Drinking window", "Spot it blind", "Food pairings", "Ordering", "Serving"]) {
    await expect(card.getByRole("heading", { name: h, exact: true })).toBeVisible();
  }
});

test("language switch updates guide text in place", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".guide-title")).toHaveText("舊世界紅酒");
  await expect(page.locator("#map h2")).toHaveText("六個產區，一杯之中");
  await expect(page.locator("#map .chips [data-region='north-rhone'] .zh-name")).toHaveText("北隆河");
  await expect(page.locator(".section-tabs a")).toHaveText(["地圖", "雷達", "香氣", "色澤", "產區"]);
});

test("keyboard: chip keeps focus after Enter toggles it", async ({ page }) => {
  const chip = page.locator("#map .chips [data-region='burgundy']");
  await chip.focus();
  await page.keyboard.press("Enter");
  await expect(chip).toHaveAttribute("aria-pressed", "true");
  const focused = await page.evaluate(() => document.activeElement.getAttribute("data-key"));
  expect(focused).toBe("chip:burgundy");
});

test("clicking focus-bar ✕ leaves focus inside .guide", async ({ page }) => {
  await page.locator("#map .chips [data-region='barolo']").click();
  await page.locator(".focus-bar button").click();
  const focusedInGuide = await page.evaluate(() => {
    const guide = document.querySelector(".guide");
    return guide && guide.contains(document.activeElement);
  });
  expect(focusedInGuide).toBe(true);
});

test("language change does not rebuild open profiles", async ({ page }) => {
  const card = page.locator("#profile-barolo");
  await card.locator("summary").click();
  await expect(card.locator(".pbody")).toBeVisible();
  await page.locator("#lang-toggle").click();
  await expect(card.locator(".pbody")).toBeVisible();
  await expect(card).toHaveAttribute("open", "");
});

test("focus bar translates on language switch", async ({ page }) => {
  await page.locator("#map .chips [data-region='barolo']").click();
  await expect(page.locator(".focus-bar")).toContainText("Focusing:");
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".focus-bar")).toContainText("聚焦：");
});

test("clicking ✕ focuses on-screen chip without tabindex", async ({ page }) => {
  // Scroll colour section to ensure it's on screen near the top
  await page.evaluate(() => {
    document.querySelector("#colour")?.scrollIntoView({ behavior: "instant", block: "start" });
  });
  await page.waitForTimeout(100); // Allow scroll to settle
  await page.locator("#colour .chips [data-region='burgundy']").click();
  await page.locator(".focus-bar button").click();
  const result = await page.evaluate(() => {
    const ae = document.activeElement;
    const inColour = document.querySelector("#colour")?.contains(ae);
    const hasTabindex = ae.hasAttribute("tabindex");
    return { inColour, hasTabindex };
  });
  expect(result.inColour).toBe(true);
  expect(result.hasTabindex).toBe(false);
});

test("first-render chart error is isolated: one chart fails, rest of page works", async ({ page }) => {
  // Intercept the swatches module and make it throw
  await page.route("**/swatches.js", (route) => {
    route.fulfill({
      status: 200,
      contentType: "application/javascript",
      body: 'export function renderSwatches() { throw new Error("boom"); }'
    });
  });
  // Start fresh to ensure module is loaded with our override
  await page.goto("./");
  await page.evaluate(() => localStorage.clear());
  await page.goto("./#/reds");
  await expect(page.locator("#colour .chart-error")).toBeVisible();
  await expect(page.locator("#colour .chart-error")).toHaveText("This chart couldn't be drawn.");
  await expect(page.locator("#map .compass .mark")).toHaveCount(6);
});

test("detail card stays open and re-renders on language switch", async ({ page }) => {
  await page.locator("#map .mark[data-region='burgundy']").click();
  await expect(page.locator(".detail")).toBeVisible();
  await expect(page.locator(".detail h3")).toHaveText("Burgundy");
  await expect(page.locator(".detail .persona")).toContainText("The Romantic Artist");
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".detail")).toBeVisible();
  await expect(page.locator(".detail h3")).toHaveText("Burgundy");
  await expect(page.locator(".detail .persona")).toContainText("浪漫藝術家");
});
