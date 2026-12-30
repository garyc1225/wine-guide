import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const station = (page, id) => page.locator(`#slope .station[data-village='${id}']`);

test("18 stations north → south under four group headings", async ({ page }) => {
  await expect(page.locator("#slope .slope-side")).toHaveText(["Chablis", "Côte de Nuits", "Côte de Beaune", "Mâconnais"]);
  await expect(page.locator("#slope .station")).toHaveCount(18);
  await expect(page.locator("#slope ol.slope-line")).toHaveCount(4);
  await expect(page.locator("#slope .station .vname")).toHaveText(["Chablis", "Gevrey-Chambertin", "Morey-Saint-Denis", "Chambolle-Musigny",
    "Vougeot", "Vosne-Romanée", "Nuits-Saint-Georges", "Aloxe-Corton", "Beaune", "Pommard", "Volnay", "Meursault",
    "Puligny-Montrachet", "Chassagne-Montrachet", "Santenay", "Pouilly-Fuissé", "Saint-Véran", "Mâcon-Villages"]);
  await expect(page.locator("#slope .takeaway")).toHaveText("Chablis in the north, fourteen Côte d'Or villages on one limestone slope, the Mâconnais in the south; on the slope, the best sites sit mid-way up.");
  await expect(station(page, "chablis").locator(".station-char")).toHaveText("Steel, chalk and oyster shell");
  for (const id of ["chablis", "pouilly-fuisse", "saint-veran", "macon-villages"]) {
    await expect(station(page, id).locator(".wine-dot")).toHaveClass(/is-white/);
  }
  await expect(station(page, "chambolle").locator(".station-char")).toHaveText("Lace and perfume");
  await expect(station(page, "meursault").locator(".wine-dot")).toHaveClass(/is-white/);
  await expect(station(page, "aloxe").locator(".wine-dot")).toHaveClass(/is-both/);
  await expect(page.locator("#slope .slope-legend")).toContainText("Known for:");
});

test("all 39 Grand Cru entries appear; shared ones at both villages", async ({ page }) => {
  await expect(page.locator("#slope .gc-chip")).toHaveCount(42);
  await expect(new Set(await page.locator("#slope .gc-chip").evaluateAll((ns) => ns.map((n) => n.dataset.gc))).size).toBe(39);
  for (const v of ["pouilly-fuisse", "saint-veran", "macon-villages"]) {
    await expect(station(page, v).locator(".gc-chip")).toHaveCount(0);
  }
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
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(17);
  await expect(page).toHaveURL(/focus=gevrey/);
  await page.locator("#slope .group-chip[data-group='beaune']").click();
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(9);
  await expect(page.locator("#slope .group-chip")).toHaveText(["Chablis", "Côte de Nuits", "Côte de Beaune", "Mâconnais"]);
  await expect(page.locator("#slope .chips [data-region]")).toHaveCount(18);
  await page.locator("#slope .group-chip[data-group='maconnais']").click();
  await expect(page.locator("#slope .station.is-faded")).toHaveCount(6);
  await expect(page).toHaveURL(/focus=[^&]*pouilly-fuisse,saint-veran,macon-villages/);
});

test("中文: village and Grand Cru glosses", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(station(page, "gevrey").locator(".station-name .zh-name")).toHaveText("哲維瑞-香貝丹");
  await expect(station(page, "gevrey").locator(".gc-chip[data-gc='chambertin'] .zh-name")).toHaveText("香貝丹");
  await expect(page.locator("#slope .slope-side")).toHaveText(["夏布利", "夜丘", "伯恩丘", "馬貢內"]);
  await expect(station(page, "chablis").locator(".station-name .zh-name")).toHaveText("夏布利");
  await expect(station(page, "pouilly-fuisse").locator(".station-name .zh-name")).toHaveText("普依-富塞");
  await expect(station(page, "saint-veran").locator(".station-name .zh-name")).toHaveText("聖維宏");
  await expect(station(page, "macon-villages").locator(".station-name .zh-name")).toHaveText("馬貢村莊");
});

test("the Chablis station shows its seven Grand Cru climats; a climat opens its card", async ({ page }) => {
  const chips = station(page, "chablis").locator(".gc-chip");
  await expect(chips).toHaveCount(7);
  await expect(chips.locator(".name")).toHaveText(["Les Clos", "Vaudésir", "Valmur", "Les Preuses", "Bougros", "Blanchot", "Grenouilles"]);
  await expect(chips.locator(".shared")).toHaveCount(0);
  await station(page, "chablis").locator(".gc-chip[data-gc='chablis-les-clos']").click();
  await expect(page.locator(".detail h3")).toHaveText("Les Clos");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Grand Cru · Chablis · White");
  await expect(page.locator(".detail")).toContainText("Chablis Grand Cru climat");
});

test("a Mâconnais station opens its village card", async ({ page }) => {
  await station(page, "saint-veran").locator(".station-name").click();
  await expect(page.locator(".detail h3")).toHaveText("Saint-Véran");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Village · White");
});
