import { test, expect } from "@playwright/test";

test("works offline after one visit", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();                                   // now controlled by the service worker
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.reload();
  await expect(page.locator(".guide-title")).toHaveText("Old World Reds");
  await expect(page.locator("#map .compass .mark")).toHaveCount(6);
  await context.setOffline(false);
});

test("offline navigation to a new URL works", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw&utm=x#/reds");
  await expect(page.locator(".guide-title")).toHaveText("Old World Reds");
  await context.setOffline(false);
});

test("manifest overwrite guard: manifest fetch doesn't corrupt shell cache", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.goto("./manifest.webmanifest");
  await context.setOffline(true);
  await page.goto("./?sw#/reds");
  await expect(page.locator(".guide-title")).toHaveText("Old World Reds");
  await context.setOffline(false);
});

test("after activation, only VERSION cache exists", async ({ page, request }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  const swText = await (await request.get("./sw.js")).text();
  const versionMatch = swText.match(/const VERSION = "([^"]+)"/);
  expect(versionMatch).not.toBeNull();
  const version = versionMatch[1];
  const cacheNames = await page.evaluate(() => caches.keys());
  expect(cacheNames).toEqual([version]);
});

test("manifest is linked and valid JSON", async ({ page, request }) => {
  await page.goto("./");
  const href = await page.locator("link[rel='manifest']").getAttribute("href");
  const res = await request.get(`./${href}`);
  expect(res.ok()).toBe(true);
  const m = await res.json();
  expect(m.display).toBe("standalone");
  expect(m.icons.length).toBeGreaterThanOrEqual(3);
});

test("the Whites guide works offline after one visit", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw#/whites");
  await expect(page.locator(".guide-title")).toHaveText("Old World Whites");
  await expect(page.locator("#map .compass .mark")).toHaveCount(14);
  await expect(page.locator("#regions .profile")).toHaveCount(14);
  await context.setOffline(false);
});

test("the Burgundy guide works offline after one visit", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw#/burgundy");
  await expect(page.locator(".guide-title")).toHaveText("Burgundy, village by village");
  await expect(page.locator("#slope .station")).toHaveCount(14);
  await page.getByRole("combobox", { name: "Find a village or vineyard" }).fill("amour");
  await expect(page.locator(".lookup-list [role='option']")).toHaveCount(1);
  await context.setOffline(false);
});

test("the sensory explainer works offline", async ({ page, context }) => {
  await page.goto("./?sw#/reds");
  await page.evaluate(async () => { await navigator.serviceWorker.ready; });
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);
  await page.goto("./?sw#/whites");
  await expect(page.locator("#radar .traits .trait-row")).toHaveCount(4);
  await page.locator("#radar details.sensory-explainer summary").click();
  await expect(page.locator("#radar .interactions li")).toHaveCount(8);
  await context.setOffline(false);
});
