import { test, expect } from "@playwright/test";

test("opens on the Reds guide in English", async ({ page }) => {
  await page.goto("./");
  await expect(page).toHaveURL(/#\/reds/);
  await expect(page.locator(".wordmark")).toHaveText("Gary's Wine Field Guide");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".tabbar [data-tab='reds']")).toHaveAttribute("aria-current", "page");
});

test("unbuilt tabs show Coming soon", async ({ page }) => {
  await page.goto("./#/reds");
  await page.locator(".tabbar [data-tab='burgundy']").click();
  await expect(page).toHaveURL(/#\/burgundy/);
  await expect(page.locator(".soon h2")).toHaveText("Coming soon");
});

test("language toggle switches the shell and persists", async ({ page }) => {
  await page.goto("./#/reds");
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".wordmark")).toHaveText("Gary的葡萄酒品飲指南");
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-Hant-TW");
  await page.reload();
  await expect(page.locator(".tabbar [data-tab='reds'] .tab-label")).toHaveText("紅酒");
});

test("no horizontal overflow at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./#/reds");
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test("focus survives navigating to a link without ?focus", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo");
  await page.evaluate(() => { location.hash = "#/reds/map"; });
  await expect(page).toHaveURL(/#\/reds\/map\?focus=barolo/);
});

test("Back restores focus from history", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo");
  await page.evaluate(() => { location.hash = "#/reds?focus=burgundy"; });
  await page.goBack();
  const hash = await page.evaluate(() => location.hash);
  expect(hash).toContain("focus=barolo");
  const storedFocus = await page.evaluate(() => localStorage.getItem("wfg.focus.reds"));
  expect(storedFocus).toBe("barolo");
});

test("storage probe leaves no junk key", async ({ page }) => {
  await page.goto("./#/reds");
  const junkKey = await page.evaluate(() => localStorage.getItem("wfg.t"));
  expect(junkKey).toBeNull();
});

test("light ink-3 meets AA", async ({ page }) => {
  await page.goto("./#/reds");
  const ink3 = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--ink-3").trim());
  expect(ink3.toLowerCase()).toBe("#6e655b");
});

test("multi-region focus keeps commas unencoded", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo,burgundy");
  await expect(page).toHaveURL(/focus=barolo,burgundy/);
});

test("multi-region focus survives navigation without ?focus", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo,burgundy");
  await page.evaluate(() => { location.hash = "#/reds/map"; });
  await expect(page).toHaveURL(/#\/reds\/map\?focus=barolo,burgundy/);
});

test("plain loads do not register service worker", async ({ page }) => {
  await page.goto("./#/reds");
  await page.waitForTimeout(500);  // give time for registration if it were to happen
  const hasController = await page.evaluate(() => !!navigator.serviceWorker.controller);
  expect(hasController).toBe(false);
  const registrations = await page.evaluate(() => navigator.serviceWorker.getRegistrations());
  expect(registrations.length).toBe(0);
});

test("round 1 focus key migrates to the Reds guide", async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => { localStorage.clear(); localStorage.setItem("wfg.focus", "burgundy"); });
  await page.goto("./#/reds/map");
  await page.reload();
  await expect(page.locator(".focus-bar .names")).toHaveText("Burgundy");
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus"))).toBeNull();
  expect(await page.evaluate(() => localStorage.getItem("wfg.focus.reds"))).toBe("burgundy");
});

test("the guide root carries data-guide", async ({ page }) => {
  await page.goto("./#/reds");
  await expect(page.locator("html")).toHaveAttribute("data-guide", "reds");
});
