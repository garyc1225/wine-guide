import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("ring Venn shows three sets and the shared centre", async ({ page }) => {
  const v = page.locator("#aroma .ringvenn");
  await expect(v.locator("circle.ring")).toHaveCount(3);
  await expect(v.locator(".area[data-area='abc']")).toContainText("earthiness");
  await expect(v.locator(".area[data-area='a']")).toContainText("tar");
});

test("dot matrix has 14 × 9 cells and one signature per region", async ({ page }) => {
  const m = page.locator("#aroma .dotmatrix");
  await expect(m.locator("tbody tr")).toHaveCount(14);
  await expect(m.locator("button.cell")).toHaveCount(126);
  await expect(m.locator("button.cell.is-signature")).toHaveCount(9);
  await expect(m.locator("thead th abbr")).toHaveText(["BL", "BB", "BU", "NR", "SR", "LB", "RB", "CC", "BN"]);
  for (const [id, aroma] of [["left-bank", "cedar"], ["right-bank", "plum"], ["chianti", "sour-cherry"], ["brunello", "leather"]]) {
    await expect(m.locator(`button.cell[data-region='${id}'][data-aroma='${aroma}']`)).toHaveClass(/is-signature/);
  }
  await expect(m.locator("button.cell[data-region='barolo'][data-aroma='tar']")).toHaveAttribute("data-level", "3");
  await expect(m.locator("button.cell[data-region='burgundy'][data-aroma='tar']")).toHaveAttribute("data-level", "0");
});

test("focus fades unfocused columns and Venn rings", async ({ page }) => {
  await page.locator("#aroma .chips [data-region='burgundy']").click();
  await expect(page.locator("#aroma .dotmatrix button.cell.is-faded")).toHaveCount(112);
  await expect(page.locator("#aroma .ringvenn circle.ring.is-faded-shape")).toHaveCount(2);
});

test("tapping a cell opens the detail card with the rating", async ({ page }) => {
  await page.locator("#aroma button.cell[data-region='barolo'][data-aroma='tar']").click();
  await expect(page.locator(".detail h3")).toHaveText("Barolo");
  await expect(page.locator(".detail .extra")).toHaveText("Tar: Signature");
});

test("matrix cells are at least 44 px and the page does not scroll sideways at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("./#/reds/aroma");
  const box = await page.locator("#aroma button.cell").first().boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(44);
  expect(box.height).toBeGreaterThanOrEqual(44);
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);
});

test("no two text/tspan boxes inside #aroma .ringvenn svg from DIFFERENT .area/.set-lbl groups overlap, for langs en and zh × widths 320 and 430", async ({ page }) => {
  const langs = ["en", "zh"];
  const widths = [320, 430];

  for (const lang of langs) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate((l) => {
        localStorage.setItem("wfg.lang", l);
      }, lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);

      // Get bounding boxes of all text/tspan elements, grouped by their parent .area or .set-lbl
      const groups = await page.locator("#aroma .ringvenn svg text").evaluateAll((texts) => {
        const result = [];
        texts.forEach((el) => {
          const parent = el.closest(".area, .set-lbl");
          const groupClass = parent?.classList.contains("area") ? "area" : "set-lbl";
          const groupId = parent?.getAttribute("data-area") || parent?.getAttribute("data-set") || "";

          // Get all text nodes (text and tspan)
          const elements = [el, ...Array.from(el.querySelectorAll("tspan"))];
          elements.forEach((e) => {
            const bbox = e.getBBox();
            result.push({
              groupClass,
              groupId,
              x: bbox.x,
              y: bbox.y,
              width: bbox.width,
              height: bbox.height,
            });
          });
        });
        return result;
      });

      // Check no overlaps between boxes from different groups
      for (let i = 0; i < groups.length; i++) {
        for (let j = i + 1; j < groups.length; j++) {
          const g1 = groups[i];
          const g2 = groups[j];

          // Only check if they're from different groups
          if (g1.groupId !== g2.groupId) {
            const overlapX = Math.max(0, Math.min(g1.x + g1.width, g2.x + g2.width) - Math.max(g1.x, g2.x));
            const overlapY = Math.max(0, Math.min(g1.y + g1.height, g2.y + g2.height) - Math.max(g1.y, g2.y));
            const overlap = overlapX * overlapY;
            expect(overlap, `${lang}/${width}: text ${i} (${g1.groupId}) and ${j} (${g2.groupId}) overlap by ${overlap}px²`).toBeLessThanOrEqual(1);
          }
        }
      }
    }
  }
});

test("#aroma contains no literal null/undefined text", async ({ page }) => {
  const text = await page.locator("#aroma").innerText();
  expect(text).not.toContain("null");
  expect(text).not.toContain("undefined");
});

test("for langs en and zh × widths 320 and 430, every text element inside #aroma .ringvenn svg has getBoundingClientRect left ≥ 0 and right ≤ window.innerWidth", async ({ page }) => {
  const langs = ["en", "zh"];
  const widths = [320, 430];

  for (const lang of langs) {
    for (const width of widths) {
      await page.setViewportSize({ width, height: 800 });
      await page.evaluate((l) => {
        localStorage.setItem("wfg.lang", l);
      }, lang);
      await page.reload();
      await page.evaluate(() => document.fonts.ready);

      const w = page.viewportSize().width;
      const results = await page.locator("#aroma .ringvenn svg text").evaluateAll((texts) => {
        return texts.map((el) => {
          const rect = el.getBoundingClientRect();
          return { left: rect.left, right: rect.right, text: el.textContent };
        });
      });

      for (const r of results) {
        expect(r.left, `${lang}/${width}: "${r.text}" left=${r.left}`).toBeGreaterThanOrEqual(-1);
        expect(r.right, `${lang}/${width}: "${r.text}" right=${r.right} vs width=${w}`).toBeLessThanOrEqual(w + 1);
      }
    }
  }
});

test("keyboard: focus the cell for barolo/tar, press Enter (detail card opens and takes focus), press Escape → document.activeElement is that cell again", async ({ page }) => {
  const cell = page.locator("#aroma button.cell[data-region='barolo'][data-aroma='tar']");
  await cell.focus();
  await page.keyboard.press("Enter");

  // Detail should open and take focus
  await expect(page.locator(".detail h3")).toHaveText("Barolo");

  // Press Escape to close detail
  await page.keyboard.press("Escape");

  // Focus should return to the cell
  const dataKey = await page.evaluate(() => document.activeElement?.getAttribute("data-key"));
  expect(dataKey).toBe("cell:barolo:tar");
});

test("at 375 px .matrix-scroll has class has-more; after scrollLeft = scrollWidth it doesn't", async ({ page }) => {
  await page.goto("./#/reds/aroma");
  await page.setViewportSize({ width: 375, height: 700 });
  await page.reload();

  const scroll = page.locator("#aroma .matrix-scroll");
  await expect(scroll).toHaveClass(/has-more/);

  // Scroll all the way to the right
  await scroll.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
  await page.waitForTimeout(100); // Give scroll event time to fire

  await expect(scroll).not.toHaveClass(/has-more/);
});

test("at 1024 px .matrix-scroll never has has-more class", async ({ page }) => {
  await page.goto("./#/reds/aroma");
  await page.setViewportSize({ width: 1024, height: 700 });
  await page.reload();

  const scroll = page.locator("#aroma .matrix-scroll");
  await expect(scroll).not.toHaveClass(/has-more/);
});

test("at 320 px, scroll matrix to mid-point, click a chip, expect scrollLeft preserved", async ({ page }) => {
  await page.goto("./#/reds/aroma");
  await page.setViewportSize({ width: 320, height: 700 });
  await page.reload();

  const scroll = page.locator("#aroma .matrix-scroll");
  const { max, target } = await scroll.evaluate((el) => {
    const max = el.scrollWidth - el.clientWidth;
    const target = Math.round(max / 2);
    el.scrollLeft = target;
    return { max, target };
  });

  const initialScrollLeft = await scroll.evaluate((el) => el.scrollLeft);
  expect(initialScrollLeft).toBeGreaterThanOrEqual(target - 2);
  expect(initialScrollLeft).toBeLessThanOrEqual(target + 2);

  await page.locator("#aroma .chips [data-region='burgundy']").click();

  const scrollLeft = await scroll.evaluate((el) => el.scrollLeft);
  expect(scrollLeft).toBeGreaterThanOrEqual(target - 2);
  expect(scrollLeft).toBeLessThanOrEqual(target + 2);
});

test(".area[data-area='ab'] accessible name in EN and ZH", async ({ page }) => {
  await expect(page.getByRole("img", { name: /Piedmont \+ Burgundy: red fruit/ })).toBeVisible();

  await page.evaluate(() => localStorage.setItem("wfg.lang", "zh"));
  await page.reload();
  await page.evaluate(() => document.fonts.ready);

  await expect(page.getByRole("img", { name: /皮蒙特＋勃根地：紅色果實、花香/ })).toBeVisible();
});

test("barolo/tar cell aria-label ends with ', key cue'", async ({ page }) => {
  const cell = page.locator("#aroma button.cell[data-region='barolo'][data-aroma='tar']");
  const label = await cell.getAttribute("aria-label");
  expect(label).toMatch(/, key cue$/);
});
