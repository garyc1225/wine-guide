import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("plots all nine regions with quadrant names", async ({ page }) => {
  const c = page.locator("#map .compass");
  await expect(c.locator(".mark")).toHaveCount(9);
  await expect(c.locator(".quad")).toHaveText(["The Romantics", "The Classicists", "The Easy Charmers", "The Sun-Seekers"]);
});

test("structured regions sit right of delicate ones; cool sits above warm", async ({ page }) => {
  const pos = async (id) => page.locator(`#map .mark[data-region='${id}'] .pt`).evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const burgundy = await pos("burgundy"), barolo = await pos("barolo"), south = await pos("south-rhone"), north = await pos("north-rhone");
  expect(barolo.x).toBeGreaterThan(burgundy.x);
  expect(north.y).toBeLessThan(south.y);
});

test("a story sets focus, fades others and shows its callout", async ({ page }) => {
  await page.locator("#map .story-chips button", { hasText: "Classical vs wild" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Barolo · Northern Rhône");
  await expect(page.locator("#map .compass-callout")).toContainText("Barolo is classical");
  await expect(page.locator("#map .mark[data-region='burgundy']")).toHaveClass(/is-faded/);
  await expect(page.locator("#map .mark[data-region='barolo']")).not.toHaveClass(/is-faded/);
  await expect(page.locator("#map .story-link")).toHaveCount(1);
});

test("tapping or pressing Enter on a point opens the detail card", async ({ page }) => {
  await page.locator("#map .mark[data-region='burgundy']").click();
  await expect(page.locator(".detail h3")).toHaveText("Burgundy");
  await page.locator(".detail .close").click();
  await page.locator("#map .mark[data-region='left-bank']").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator(".detail h3")).toHaveText("Bordeaux Left Bank");
});

test("the two pairs are drawn as dot and ring in one colour", async ({ page }) => {
  const pt = (id) => page.locator(`#map .mark[data-region='${id}'] .pt`);
  for (const id of ["right-bank", "brunello"]) await expect(pt(id)).toHaveClass(/is-ring/);
  for (const id of ["left-bank", "chianti"]) await expect(pt(id)).not.toHaveClass(/is-ring/);
  const c = (id) => page.locator(`#map .mark[data-region='${id}']`).evaluate((n) => n.style.getPropertyValue("--c"));
  expect(await c("left-bank")).toBe(await c("right-bank"));
  expect(await c("chianti")).toBe("var(--c-tuscany)");
  expect(await c("brunello")).toBe("var(--c-tuscany)");
});

test("the new stories focus their pairs", async ({ page }) => {
  await page.locator("#map .story-chips button", { hasText: "Two banks" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Left Bank · Right Bank");
  await expect(page.locator("#map .compass-callout")).toContainText("gravel");
  await page.locator("#map .story-chips button", { hasText: "Sangiovese" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Chianti Classico · Brunello");
  await expect(page.locator("#map .mark.is-faded")).toHaveCount(7);
});

test("has a text alternative table", async ({ page }) => {
  await expect(page.locator("#map .compass table tbody tr")).toHaveCount(9);
});

test("after clicking a story button, focus remains on that button", async ({ page }) => {
  await page.locator("#map .story-chips button", { hasText: "Classical vs wild" }).click();
  const activeKey = await page.evaluate(() => document.activeElement?.getAttribute("data-key"));
  expect(activeKey).toBe("story:classical-wild");
});

test("does not render literal 'null' text when no story is active", async ({ page }) => {
  await expect(page.locator("#map .compass")).not.toContainText("null");
});

test("no text labels or points overlap inside the compass SVG", async ({ page }) => {
  const langs = ["en", "zh"];
  const widths = [320, 430];
  for (const lang of langs) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 568 });
      await page.evaluate((l) => { localStorage.setItem("wfg.lang", l); }, lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const overlaps = await page.locator("#map .compass svg").evaluate((svg) => {
        const elements = [
          ...Array.from(svg.querySelectorAll("text")),
          ...Array.from(svg.querySelectorAll(".pt"))
        ];
        const rects = elements.map((el) => el.getBoundingClientRect());
        const pairs = [];
        for (let i = 0; i < rects.length; i++) {
          for (let j = i + 1; j < rects.length; j++) {
            const a = rects[i], b = rects[j];
            const overlapX = Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
            const overlapY = Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
            if (overlapX > 1 && overlapY > 1) {
              pairs.push({ i, j, lang, width });
            }
          }
        }
        return pairs;
      });
      expect(overlaps).toEqual([]);
    }
  }
});

test("at 320 px width, every mark hit target is ≥ 44 px wide", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const hitSizes = await page.locator("#map .compass svg").evaluate((svg) => {
    const hits = Array.from(svg.querySelectorAll(".mark .hit"));
    return hits.map((hit) => {
      const rect = hit.getBoundingClientRect();
      return { width: rect.width, height: rect.height };
    });
  });
  for (const size of hitSizes) {
    expect(size.width).toBeGreaterThanOrEqual(44);
  }
});
