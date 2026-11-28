import { test, expect } from "@playwright/test";

const cssVar = (page, name) => page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim().toLowerCase(), name);

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("Whites tab is live with five sections", async ({ page }) => {
  await expect(page.locator(".guide-title")).toHaveText("Old World Whites");
  await expect(page.locator(".section > h2")).toHaveCount(5);
  await expect(page.locator("#map h2")).toHaveText("Fourteen styles, one glass");
  await expect(page.locator(".tabbar [data-tab='whites']")).toHaveAttribute("aria-current", "page");
  await expect(page.locator(".section-tabs a[data-section='regions']")).toHaveText("Styles");
  await expect(page.locator("#map .compass .mark")).toHaveCount(14);
  await expect(page.locator("#map .compass .quad")).toHaveText(["The Perfumers", "The Opulents", "The Minimalists", "The Sculptors"]);
  await expect(page.locator("#regions .profile")).toHaveCount(14);
});

test("the Whites palette is scoped to the Whites guide (light and dark)", async ({ page }) => {
  await expect(page.locator("html")).toHaveAttribute("data-guide", "whites");
  expect(await cssVar(page, "--c-loire")).toBe("#437b1c");
  expect(await cssVar(page, "--c-burgundy")).toBe("#aa862e");
  await page.locator(".tabbar [data-tab='reds']").click();
  await expect(page.locator("html")).toHaveAttribute("data-guide", "reds");
  expect(await cssVar(page, "--c-burgundy")).toBe("#2299a7");
  await page.emulateMedia({ colorScheme: "dark" });
  await page.locator(".tabbar [data-tab='whites']").click();
  await expect(page.locator("html")).toHaveAttribute("data-guide", "whites");
  expect(await cssVar(page, "--c-rhone")).toBe("#d97400");
  expect(await cssVar(page, "--c-burgundy")).toBe("#766207");
});

test("the detail card opens the profile inside the Whites guide", async ({ page }) => {
  await page.locator("#map .mark[data-region='chablis']").click();
  await expect(page.locator(".detail h3")).toHaveText("Chablis");
  await expect(page.locator(".detail .open-profile")).toHaveAttribute("href", "#/whites/regions");
  await page.locator(".detail .open-profile").click();
  await expect(page.locator("#profile-chablis")).toHaveAttribute("open", "");
});

test("focus is kept per guide in the URL and in storage", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo");
  await page.locator(".tabbar [data-tab='whites']").click();
  await expect(page).toHaveURL(/#\/whites$/);
  await expect(page.locator(".focus-bar")).toBeHidden();
  await page.locator("#map .chips [data-region='chablis']").click();
  await expect(page).toHaveURL(/#\/whites\?focus=chablis$/);
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus.whites"))).toBe("chablis");
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus.reds"))).toBe("barolo");
  await page.locator(".tabbar [data-tab='reds']").click();
  await expect(page).toHaveURL(/#\/reds\?focus=barolo$/);
  await expect(page.locator(".focus-bar .names")).toHaveText("Barolo");
});

test("a Whites link with Reds ids is ignored as stale", async ({ page }) => {
  await page.goto("./#/whites?focus=barolo");
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("中文 mode: title, section tab and quadrants switch", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".guide-title")).toHaveText("舊世界白酒");
  await expect(page.locator(".section-tabs a[data-section='regions']")).toHaveText("風格");
  await expect(page.locator("#map .compass .quad").first()).toHaveText("芳香派");
});
