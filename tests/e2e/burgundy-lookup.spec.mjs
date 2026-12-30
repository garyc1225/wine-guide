import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const input = (page) => page.getByRole("combobox", { name: "Find a village or vineyard" });
const options = (page) => page.locator(".lookup-list [role='option']");

test("accent-free partial input finds a Grand Cru and opens its card", async ({ page }) => {
  await input(page).fill("clos de beze");
  await expect(options(page)).toHaveCount(1);
  await expect(options(page).first()).toContainText("Chambertin-Clos de Bèze");
  await expect(options(page).first()).toContainText("Grand Cru · Gevrey");
  await options(page).first().click();
  await expect(page.locator(".detail h3")).toHaveText("Chambertin-Clos de Bèze");
  await expect(input(page)).toHaveAttribute("aria-expanded", "false");
});

test("a repeated Premier Cru name lists every village", async ({ page }) => {
  await input(page).fill("perrieres");
  await expect(options(page)).toHaveCount(2);
  await expect(options(page)).toContainText(["Premier Cru · Nuits", "Premier Cru · Meursault"]);
});

test("keyboard: arrows, Enter opens, Escape returns to the input", async ({ page }) => {
  await input(page).fill("amour");
  await input(page).press("ArrowDown");
  await expect(input(page)).toHaveAttribute("aria-activedescendant", /opt-0$/);
  await input(page).press("Enter");
  await expect(page.locator(".detail h3")).toHaveText("Les Amoureuses");
  await expect(page.locator(".detail .detail-kicker")).toContainText("Premier Cru · Chambolle-Musigny");
  await page.keyboard.press("Escape");
  await expect(input(page)).toBeFocused();
});

test("picking scrolls the village station into view", async ({ page }) => {
  await input(page).fill("santenay");
  await options(page).first().click();
  await expect(page.locator("#station-santenay")).toBeInViewport();
});

test("Chinese queries work", async ({ page }) => {
  await input(page).fill("香貝丹");
  await expect(options(page).first()).toContainText("Chambertin");
});

test("no match message; short input shows nothing", async ({ page }) => {
  await input(page).fill("x");
  await expect(options(page)).toHaveCount(0);
  // The live region stays in the page (so screen readers hear it reliably); "hidden" = empty.
  await expect(page.locator(".lookup-none")).toHaveText("");
  await expect(page.locator(".lookup-none")).toBeHidden();
  await input(page).fill("zzzz");
  await expect(page.locator(".lookup-none")).toHaveText("No match — try part of the name");
  await input(page).fill("amour");
  await expect(page.locator(".lookup-none")).toHaveText("");
  await expect(page.locator(".lookup-none")).not.toHaveAttribute("hidden", /.*/);
});

test("中文 label and placeholder", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.getByRole("combobox", { name: "查詢村莊或葡萄園" })).toHaveAttribute("placeholder", /香貝丹/);
});

test("tabbing away closes the list", async ({ page }) => {
  await input(page).fill("chambertin");
  await expect(page.locator(".lookup-list")).toBeVisible();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator(".lookup-list")).toBeHidden();
  await expect(input(page)).toHaveAttribute("aria-expanded", "false");
});

test("pressing an option and releasing outside the list does not leave it stuck open", async ({ page }) => {
  await input(page).fill("chambertin");
  const box = await options(page).first().boundingBox();
  await page.mouse.move(box.x + 10, box.y + 10);
  await page.mouse.down();
  await page.mouse.move(5, 5);
  await page.mouse.up();
  await expect(page.locator(".detail")).toBeHidden();
  await page.locator(".guide-title").click();
  await expect(page.locator(".lookup-list")).toBeHidden();
  await expect(input(page)).toHaveAttribute("aria-expanded", "false");
});

test("ArrowDown re-opens a closed list", async ({ page }) => {
  await input(page).fill("amour");
  await input(page).press("Escape");
  await expect(page.locator(".lookup-list")).toBeHidden();
  await input(page).press("ArrowDown");
  await expect(page.locator(".lookup-list")).toBeVisible();
  await expect(input(page)).toHaveAttribute("aria-expanded", "true");
  await expect(input(page)).toHaveAttribute("aria-activedescendant", /opt-0$/);
});

test("the active option scrolls into view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await input(page).fill("les");
  await expect(options(page)).toHaveCount(12);
  for (let i = 0; i < 12; i++) await input(page).press("ArrowDown");
  await expect(input(page)).toHaveAttribute("aria-activedescendant", /opt-11$/);
  const inside = await page.locator(".lookup-list").evaluate((list) => {
    const l = list.getBoundingClientRect();
    const o = list.querySelector("[aria-selected='true']").getBoundingClientRect();
    return list.scrollTop > 0 && o.top >= l.top - 1 && o.bottom <= l.bottom + 1;
  });
  expect(inside).toBe(true);
});

test("round 4: the lookup finds Les Clos and Pouilly", async ({ page }) => {
  await input(page).fill("les clos");
  await expect(options(page).first()).toContainText("Les Clos");
  await expect(options(page).first()).toContainText("Grand Cru · Chablis");
  await options(page).first().click();
  await expect(page.locator(".detail h3")).toHaveText("Les Clos");
  await expect(page.locator(".detail .detail-kicker")).toHaveText("Grand Cru · Chablis · White");
  await expect(page.locator("#station-chablis")).toBeInViewport();
  await page.keyboard.press("Escape");
  await input(page).fill("pouilly");
  await expect(options(page)).toHaveCount(1);
  await expect(options(page).first()).toContainText("Pouilly-Fuissé");
  await options(page).first().click();
  await expect(page.locator(".detail h3")).toHaveText("Pouilly-Fuissé");
});
