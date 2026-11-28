import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
});

for (const [guide, id, text] of [
  ["reds", "burgundy", "Go deeper: Burgundy villages →"],
  ["whites", "cote-de-beaune", "Go deeper: Burgundy villages →"],
  ["whites", "chablis", "More Burgundy: the Côte d'Or villages →"],
]) {
  test(`${guide}/${id} profile links to the Burgundy guide`, async ({ page }) => {
    await page.goto(`./#/${guide}`);
    const card = page.locator(`#profile-${id}`);
    await card.locator("summary").click();
    const link = card.locator(".plink a");
    await expect(link).toHaveText(text);
    expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44);
    await link.click();
    await expect(page).toHaveURL(/#\/burgundy$/);
    await expect(page.locator(".guide-title")).toHaveText("Burgundy, village by village");
  });
}

test("中文 link text", async ({ page }) => {
  await page.goto("./#/reds");
  await page.locator("#lang-toggle").click();
  await page.locator("#profile-burgundy summary").click();
  await expect(page.locator("#profile-burgundy .plink a")).toHaveText("深入了解：勃根地村莊 →");
});
