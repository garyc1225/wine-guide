import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/whites");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

const rows = (page) => page.locator("#aroma .dotmatrix tbody tr");

test("14 style rows × 10 aroma columns, one key cue per style", async ({ page }) => {
  await expect(rows(page)).toHaveCount(14);
  await expect(page.locator("#aroma .dotmatrix .cell")).toHaveCount(140);
  await expect(page.locator("#aroma .dotmatrix .cell.is-signature")).toHaveCount(14);
  await expect(page.locator("#aroma .dotmatrix thead .colhead")).toHaveCount(10);
  await expect(page.locator("#aroma .dotmatrix tr.group-start")).toHaveCount(7);
  await expect(page.locator("#aroma .cell[data-region='gruner'][data-aroma='pepper']")).toHaveClass(/is-signature/);
  await expect(page.locator("#aroma .cell[data-region='gruner'][data-aroma='pepper']")).toHaveAttribute("aria-label", "Grüner · Pepper & spice: Signature, key cue");
});

test("focus filters rows; Show all 14 restores them without clearing focus", async ({ page }) => {
  await page.locator("#aroma .chips [data-region='chablis']").click();
  await page.locator("#aroma .chips [data-region='sancerre']").click();
  await expect(rows(page)).toHaveCount(2);
  const showAll = page.locator("#aroma .show-all");
  await expect(showAll).toHaveText("Show all 14");
  await showAll.click();
  await expect(rows(page)).toHaveCount(14);
  await expect(page.locator(".focus-bar .names")).toHaveText("Chablis · Sancerre");
  await expect(page.locator("#aroma .cell[data-region='pessac']").first()).toHaveClass(/is-faded/);
  await expect(page.locator("#aroma .show-all")).toHaveCount(0);
  await page.locator("#aroma .chips [data-region='pessac']").click();   // a focus change filters again
  await expect(rows(page)).toHaveCount(3);
});

test("Show all in 中文", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await page.locator("#aroma .chips [data-region='chablis']").click();
  await expect(page.locator("#aroma .show-all")).toHaveText("顯示全部 14 款");
});

test("tapping a cell opens the detail card with the rating", async ({ page }) => {
  await page.locator("#aroma .cell[data-region='sauternes'][data-aroma='honey']").click();
  await expect(page.locator(".detail h3")).toHaveText("Sauternes");
  await expect(page.locator(".detail .extra")).toHaveText("Honey & botrytis: Signature");
});

test("Venn rings use the grape's region colour and its labels do not overlap (en/zh × 320/430)", async ({ page }) => {
  await expect(page.locator("#aroma .ringvenn .set-lbl")).toHaveText(["Chardonnay", "Sauvignon Blanc", "Riesling"]);
  for (const lang of ["en", "zh"]) {
    for (const width of [320, 430]) {
      await page.setViewportSize({ width, height: 700 });
      await page.evaluate((l) => localStorage.setItem("wfg.lang", l), lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);
      const bad = await page.locator("#aroma .ringvenn svg").evaluate((svg, vw) => {
        const boxes = [...svg.querySelectorAll(".area tspan, .set-lbl")].map((n) => ({
          g: n.closest("[data-area]")?.dataset.area ?? n.dataset.set, r: n.getBoundingClientRect(), t: n.textContent }));
        const out = [];
        for (let i = 0; i < boxes.length; i++) {
          if (boxes[i].r.left < -1 || boxes[i].r.right > vw + 1) out.push(`off: ${boxes[i].t}`);
          for (let j = i + 1; j < boxes.length; j++) {
            if (boxes[i].g === boxes[j].g) continue;
            const a = boxes[i].r, b = boxes[j].r;
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) out.push(`${boxes[i].t} × ${boxes[j].t}`);
          }
        }
        return out;
      }, width);
      expect(bad, `${lang} ${width}`).toEqual([]);
    }
  }
});
