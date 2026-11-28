import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const station = (page, id) => page.locator(`#slope .station[data-village='${id}']`);

test("14 stations north → south under two side headings", async ({ page }) => {
  await expect(page.locator("#slope .slope-side")).toHaveText(["Côte de Nuits", "Côte de Beaune"]);
  await expect(page.locator("#slope .station .vname")).toHaveText(["Gevrey-Chambertin", "Morey-Saint-Denis", "Chambolle-Musigny",
    "Vougeot", "Vosne-Romanée", "Nuits-Saint-Georges", "Aloxe-Corton", "Beaune", "Pommard", "Volnay", "Meursault",
    "Puligny-Montrachet", "Chassagne-Montrachet", "Santenay"]);
  await expect(station(page, "chambolle").locator(".station-char")).toHaveText("Lace and perfume");
  await expect(station(page, "meursault").locator(".wine-dot")).toHaveClass(/is-white/);
  await expect(station(page, "aloxe").locator(".wine-dot")).toHaveClass(/is-both/);
  await expect(page.locator("#slope .slope-legend")).toContainText("Known for:");
});

test("all 32 Grands Crus appear; shared ones at both villages", async ({ page }) => {
  await expect(page.locator("#slope .gc-chip")).toHaveCount(35);
  await expect(new Set(await page.locator("#slope .gc-chip").evaluateAll((ns) => ns.map((n) => n.dataset.gc))).size).toBe(32);
  await expect(station(page, "gevrey").locator(".gc-chip")).toHaveCount(9);
  await expect(station(page, "nuits").locator(".gc-chip")).toHaveCount(0);
  for (const v of ["puligny", "chassagne"]) {
    await expect(station(page, v).locator(".gc-chip[data-gc='montrachet'] .shared")).toHaveText("shared");
  }
  await expect(station(page, "morey").locator(".gc-chip[data-gc='bonnes-mares'] .shared")).toHaveCount(1);
});

test("a Grand Cru chip opens its card; Open profile targets the village", async ({ page }) => {
  await station(page, "gevrey").locator(".gc-chip[data-gc='chambertin-clos-de-beze']").click();
  await expect(page.locator(".detail h3")).toHaveText("Chambertin-Clos de Bèze");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Grand Cru · Gevrey-Chambertin · Red");
  await expect(page.locator(".detail .open-profile")).toHaveAttribute("href", "#/burgundy/villages");
});

test("a shared Grand Cru names both villages", async ({ page }) => {
  await station(page, "chassagne").locator(".gc-chip[data-gc='batard-montrachet']").click();
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Grand Cru · Puligny-Montrachet / Chassagne-Montrachet · White");
});

test("a station opens the village card; Escape returns focus to it", async ({ page }) => {
  const btn = station(page, "volnay").locator(".station-name");
  await btn.focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".detail h3")).toHaveText("Volnay");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Village · Red");
  await expect(page.locator(".detail")).toContainText("Pommard's neighbour");
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("station:volnay");
});

test("chips focus villages and fade the other stations", async ({ page }) => {
  await page.locator("#slope .chips [data-region='gevrey']").click();
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(13);
  await expect(page).toHaveURL(/focus=gevrey/);
  await page.locator("#slope .group-chip[data-group='beaune']").click();
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(5);
});

test("中文: village and Grand Cru glosses", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(station(page, "gevrey").locator(".station-name .zh-name")).toHaveText("哲維瑞-香貝丹");
  await expect(station(page, "gevrey").locator(".gc-chip[data-gc='chambertin'] .zh-name")).toHaveText("香貝丹");
  await expect(page.locator("#slope .slope-side").first()).toHaveText("夜丘");
});
