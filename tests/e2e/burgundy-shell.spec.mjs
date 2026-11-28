import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/burgundy");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("Burgundy tab is live with three sections", async ({ page }) => {
  await expect(page.locator(".guide-title")).toHaveText("Burgundy, village by village");
  await expect(page.locator(".tabbar [data-tab='burgundy']")).toHaveAttribute("aria-current", "page");
  await expect(page.locator("html")).toHaveAttribute("data-guide", "burgundy");
  await expect(page.locator(".section > h2")).toHaveText(["Read the slope, north to south", "Neighbours, different voices", "Before you order"]);
  await expect(page.locator(".section-tabs a")).toHaveText(["Slope", "Compare", "Villages"]);
  await expect(page.locator("footer.caveat")).toContainText("illustrative");
});

test("the cross-section names the six bands and explains mid-slope", async ({ page }) => {
  const cs = page.locator("#slope .crosssection");
  await expect(cs.locator("text.band")).toHaveText(["Hautes-Côtes · forest, limestone", "Premier Cru", "Grand Cru", "Premier Cru", "Village", "Bourgogne"]);
  await expect(cs.locator("text.band.is-gc")).toHaveCount(1);
  await expect(cs.locator("svg")).toHaveAttribute("role", "img");
  await expect(cs.locator("svg")).toHaveAttribute("aria-label", /Grand Cru/);
  await expect(cs.locator(".callout")).toContainText("Mid-slope wins");
});

test("cross-section labels never overlap and stay on screen (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const bad = await page.locator("#slope .crosssection svg").evaluate((svg, vw) => {
        const r = [...svg.querySelectorAll("text")].map((t) => ({ t: t.textContent, b: t.getBoundingClientRect() }));
        const out = r.filter(({ b }) => b.left < -1 || b.right > vw + 1).map(({ t }) => `off: ${t}`);
        for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
          const a = r[i].b, b = r[j].b;
          if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${r[i].t} × ${r[j].t}`);
        }
        return out;
      }, width);
      expect(bad, `${lang} ${width}`).toEqual([]);
    }
  }
});

test("中文 mode", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator(".guide-title")).toHaveText("勃根地，一村一味");
  await expect(page.locator(".section-tabs a")).toHaveText(["坡地", "比較", "村莊"]);
  await expect(page.locator("#slope .crosssection text.band.is-gc")).toHaveText("特級園");
});

test("Burgundy focus is its own", async ({ page }) => {
  await page.goto("./#/reds?focus=barolo");
  await page.locator(".tabbar [data-tab='burgundy']").click();
  await expect(page).toHaveURL(/#\/burgundy$/);
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("cross-section labels stay clear of the slope line (en/zh × 320/430)", async ({ page }) => {
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const hits = await page.locator("#slope .crosssection svg").evaluate((svg) => {
        const line = svg.querySelector("path.slope");
        const len = line.getTotalLength();
        const pts = Array.from({ length: 400 }, (_, i) => line.getPointAtLength((len * i) / 399));
        return [...svg.querySelectorAll("text.band")].filter((t) => {
          const b = t.getBBox();
          return pts.some((p) => p.x >= b.x && p.x <= b.x + b.width && p.y >= b.y - 1 && p.y <= b.y + b.height + 1);
        }).map((t) => t.textContent);
      });
      expect(hits, `${lang} ${width}`).toEqual([]);
    }
  }
});
