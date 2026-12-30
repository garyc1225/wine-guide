import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const title = (page) => page.locator("#compare .radar-title");

test("reds side by default: Gevrey vs Chambolle in role colours", async ({ page }) => {
  await expect(page.locator("#compare .side-btn")).toHaveText(["Reds", "Whites"]);
  await expect(page.locator("#compare .side-btn[data-side='reds']")).toHaveAttribute("aria-pressed", "true");
  await expect(title(page)).toHaveText("● Gevrey vs ○ Chambolle");
  const stroke = await page.locator("#compare .shape-a").evaluate((n) => getComputedStyle(n).stroke);
  const roleA = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--c-role-a").trim());
  expect(stroke).toBe(await page.evaluate((hex) => { const d = document.createElement("div"); d.style.color = hex; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }, roleA));
  await expect(page.locator("#compare select[name='a'] option")).toHaveCount(12);
  await expect(page.locator("#compare select[name='a'] optgroup")).toHaveCount(2);
  await expect(page.locator("#compare .radar-plot .axis-lbl").first()).toHaveText("Power");
});

test("the switch changes axes and villages, and persists in URL and storage", async ({ page }) => {
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(title(page)).toHaveText("● Meursault vs ○ Puligny");
  await expect(page).toHaveURL(/side=whites/);
  await expect(page.locator("#compare select[name='a'] option")).toHaveCount(9);
  await expect(page.locator("#compare select[name='a'] option")).toHaveText(["Chablis", "Aloxe-Corton", "Beaune", "Meursault", "Puligny", "Chassagne", "Pouilly-Fuissé", "Saint-Véran", "Mâcon-Villages"]);
  await expect(page.locator("#compare select[name='a'] optgroup")).toHaveCount(3);
  await expect(page.locator("#compare .radar-plot .axis-lbl").first()).toHaveText("Richness");
  expect(await page.evaluate(() => localStorage.getItem("wfg.side.burgundy"))).toBe("whites");
  expect(await page.evaluate(() => document.activeElement?.getAttribute("data-key"))).toBe("side:whites");
  await page.reload();
  await expect(title(page)).toHaveText("● Meursault vs ○ Puligny");
  await page.locator("#compare .side-btn[data-side='reds']").click();
  await expect(page).not.toHaveURL(/side=/);
});

test("focused villages drive the radar; off-side ones are named in a note", async ({ page }) => {
  await page.goto("./#/burgundy?focus=meursault,pommard,volnay");
  await expect(title(page)).toHaveText("● Pommard vs ○ Volnay");
  await expect(page.locator("#compare .side-skip")).toHaveText("Not on this chart: Meursault");
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(page.locator("#compare .side-skip")).toHaveText("Not on this chart: Pommard, Volnay");
  await expect(page).toHaveURL(/side=whites&focus=meursault,pommard,volnay/);
});

test("presets per side; chips list only that side's villages", async ({ page }) => {
  await page.locator("#compare .presets button", { hasText: "Pommard × Volnay" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Pommard · Volnay");
  await expect(page.locator("#compare .chips [data-region]")).toHaveCount(12);
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(page.locator("#compare .chips [data-region]")).toHaveCount(9);
  await expect(page.locator("#compare .chips .group-chip")).toHaveText(["Chablis", "Côte de Beaune", "Mâconnais"]);
  await expect(page.locator("#compare .presets button")).toHaveText(["Meursault × Puligny", "Puligny × Chassagne", "Chablis × Puligny", "Pouilly-Fuissé × Meursault"]);
  await page.locator("#compare .presets button", { hasText: "Chablis × Puligny" }).click();
  await expect(title(page)).toHaveText("● Chablis vs ○ Puligny");
  await page.locator("#compare .presets button", { hasText: "Pouilly-Fuissé × Meursault" }).click();
  await expect(title(page)).toHaveText("● Pouilly-Fuissé vs ○ Meursault");
});

test("中文 labels", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#compare .side-btn")).toHaveText(["紅酒", "白酒"]);
  await expect(page.locator("#compare .radar-plot .axis-lbl").first()).toHaveText("力量");
});

test("changing a picker keeps off-side villages in focus", async ({ page }) => {
  await page.goto("./#/burgundy?focus=puligny,gevrey,vosne");
  await expect(title(page)).toHaveText("● Gevrey vs ○ Vosne");
  await page.locator("#compare select[name='a']").selectOption("chambolle");
  await expect(title(page)).toHaveText("● Chambolle vs ○ Vosne");
  await expect(page).toHaveURL(/focus=[^&]*puligny/);
  await expect(page.locator(".focus-bar .names")).toContainText("Puligny");
});

test("section tabs keep the side; the URL side is re-read on every route", async ({ page }) => {
  const whitesTitle = "● Meursault vs ○ Puligny";
  const redsTitle = "● Gevrey vs ○ Chambolle";
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(page.locator(".section-tabs a[data-section='compare']")).toHaveAttribute("href", "#/burgundy/compare?side=whites");
  await page.locator(".section-tabs a[data-section='compare']").click();
  await expect(page).toHaveURL(/#\/burgundy\/compare\?side=whites$/);
  await expect(title(page)).toHaveText(whitesTitle);

  await page.evaluate(() => { location.hash = "#/burgundy?side=junk"; });
  await expect(page).toHaveURL(/#\/burgundy\?side=whites$/);
  await expect(title(page)).toHaveText(whitesTitle);

  await page.evaluate(() => { location.hash = "#/burgundy?side=reds"; });
  await expect(title(page)).toHaveText(redsTitle);
  await expect(page.locator("#compare .side-btn[data-side='reds']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".section-tabs a[data-section='compare']")).toHaveAttribute("href", "#/burgundy/compare");
  expect(await page.evaluate(() => localStorage.getItem("wfg.side.burgundy"))).toBe("reds");

  await page.evaluate(() => { location.hash = "#/burgundy"; });
  await expect(title(page)).toHaveText(redsTitle);
  await expect(page).toHaveURL(/#\/burgundy$/);
});

test("Back from a whites URL to a reds URL switches the view", async ({ page }) => {
  await page.goto("./#/burgundy?side=reds");
  await expect(title(page)).toHaveText("● Gevrey vs ○ Chambolle");
  await page.evaluate(() => { location.hash = "#/burgundy?side=whites"; });
  await expect(title(page)).toHaveText("● Meursault vs ○ Puligny");
  await page.goBack();
  await expect(page).toHaveURL(/side=reds/);
  await expect(title(page)).toHaveText("● Gevrey vs ○ Chambolle");
});

test("white-only additions are named as off-chart on the reds side", async ({ page }) => {
  await page.goto("./#/burgundy?focus=chablis,saint-veran,gevrey,chambolle");
  await expect(title(page)).toHaveText("● Gevrey vs ○ Chambolle");
  await expect(page.locator("#compare .side-skip")).toHaveText("Not on this chart: Chablis, Saint-Véran");
  await page.locator("#compare .side-btn[data-side='whites']").click();
  await expect(title(page)).toHaveText("● Chablis vs ○ Saint-Véran");
});
