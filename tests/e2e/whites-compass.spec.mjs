import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("lean sits left of rich; aromatic sits above neutral; rings for the second style", async ({ page }) => {
  const pos = async (id) => page.locator(`#map .mark[data-region='${id}'] .pt`).evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const chablis = await pos("chablis"), sauternes = await pos("sauternes"), condrieu = await pos("condrieu");
  expect(sauternes.x).toBeGreaterThan(chablis.x);
  expect(condrieu.y).toBeLessThan(chablis.y);
  await expect(page.locator("#map .mark .pt.is-ring")).toHaveCount(7);
  await expect(page.locator("#map .compass .axis-lbl")).toContainText(["Lean", "Rich", "↑ Aromatic", "↓ Neutral"]);
});

test("ranges are drawn for focused styles only", async ({ page }) => {
  await expect(page.locator("#map .compass .range")).toHaveCount(0);
  await page.locator("#map .story-chips button", { hasText: "Chardonnay, two ways" }).click();
  await expect(page.locator("#map .compass .range")).toHaveCount(2);
  await expect(page.locator("#map .compass-callout")).toContainText("Chablis is steely");
  await expect(page.locator("#map .story-link")).toHaveCount(1);
  await expect(page.locator("#map .mark[data-region='sancerre']")).toHaveClass(/is-faded/);
});

test("the detail card shows the map position in Whites words", async ({ page }) => {
  await page.locator("#map .mark[data-region='condrieu']").click();
  await expect(page.locator(".detail .extra")).toHaveText("Map position 4.3 rich · 4.8 aromatic (1–5)");
});

test("no compass labels or points overlap and all stay on screen (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const res = await page.locator("#map .compass svg").evaluate((svg, vw) => {
        const els = [...svg.querySelectorAll("text"), ...svg.querySelectorAll(".pt")];
        const rects = els.map((el) => el.getBoundingClientRect());
        const pairs = [];
        for (let i = 0; i < rects.length; i++) for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i], b = rects[j];
          const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
          const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
          if (ox > 1 && oy > 1) pairs.push(`${els[i].textContent || els[i].closest(".mark")?.dataset.region} × ${els[j].textContent || els[j].closest(".mark")?.dataset.region}`);
        }
        const off = rects.map((r, i) => (r.left < -1 || r.right > vw + 1 ? els[i].textContent : null)).filter(Boolean);
        return { pairs, off };
      }, width);
      expect(res.pairs, `${lang} ${width}`).toEqual([]);
      expect(res.off, `${lang} ${width}`).toEqual([]);
    }
  }
});
