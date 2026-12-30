import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("18 village profiles with crus from the shared data", async ({ page }) => {
  await expect(page.locator("#villages .vprofile")).toHaveCount(18);
  await expect(page.locator("#villages .vprofile .pname")).toHaveText(["Chablis", "Gevrey-Chambertin", "Morey-Saint-Denis", "Chambolle-Musigny",
    "Vougeot", "Vosne-Romanée", "Nuits-Saint-Georges", "Aloxe-Corton", "Beaune", "Pommard", "Volnay", "Meursault",
    "Puligny-Montrachet", "Chassagne-Montrachet", "Santenay", "Pouilly-Fuissé", "Saint-Véran", "Mâcon-Villages"]);
  const gevrey = page.locator("#village-gevrey");
  await gevrey.locator("summary").click();
  await expect(gevrey.locator(".vp-gc li")).toHaveCount(9);
  await expect(gevrey.locator(".vp-pc dt")).toContainText(["Clos Saint-Jacques"]);
  await expect(gevrey.locator(".pf h3")).toContainText(["Character", "Grands Crus", "Key Premiers Crus", "Soil & site", "Label tips"]);
  const nuits = page.locator("#village-nuits");
  await nuits.locator("summary").click();
  await expect(nuits.locator(".vp-gc p")).toHaveText("No Grand Cru");
});

test("Open village profile from a card opens and scrolls to it", async ({ page }) => {
  await page.locator("#slope .station[data-village='meursault'] .station-name").click();
  await page.locator(".detail .open-profile").click();
  await expect(page.locator("#village-meursault")).toHaveAttribute("open", "");
  expect(await page.evaluate(() => document.activeElement?.closest("details")?.id)).toBe("village-meursault");
});

test("中文 field names", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await page.locator("#village-volnay summary").click();
  await expect(page.locator("#village-volnay .pf h3").first()).toHaveText("風格");
});

test("a village without Premiers Crus says so instead of showing an empty list", async ({ page }) => {
  for (const id of ["saint-veran", "macon-villages"]) {
    const card = page.locator(`#village-${id}`);
    await card.locator("summary").click();
    await expect(card.locator(".vp-pc p")).toHaveText("No Premier Cru");
    await expect(card.locator(".vp-pc dl")).toHaveCount(0);
    await expect(card.locator(".vp-gc p")).toHaveText("No Grand Cru");
  }
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#village-saint-veran .vp-pc p")).toHaveText("沒有一級園");
});

test("Chablis and Pouilly-Fuissé profiles list their crus", async ({ page }) => {
  const chablis = page.locator("#village-chablis");
  await chablis.locator("summary").click();
  await expect(chablis.locator(".vp-gc li")).toHaveCount(7);
  await expect(chablis.locator(".vp-gc li").first()).toContainText("Les Clos — Chablis Grand Cru climat");
  await expect(chablis.locator(".vp-pc dt")).toHaveText(["Montée de Tonnerre", "Fourchaume", "Mont de Milieu", "Vaillons", "Montmains"]);
  const pf = page.locator("#village-pouilly-fuisse");
  await pf.locator("summary").click();
  await expect(pf.locator(".vp-gc p")).toHaveText("No Grand Cru");
  await expect(pf.locator(".vp-pc dt")).toHaveText(["Le Clos", "Les Ménétrières", "Sur la Roche", "Les Crays", "Aux Quarts"]);
  await expect(pf.locator(".vp-pc p")).toHaveCount(0);
});
