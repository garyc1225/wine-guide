import { test, expect } from "@playwright/test";

// True when a text box (SVG user units) intersects a disc: nearest point of the box to the centre.
function rectHitsCircle(t, c, pad = 1) {
  const nx = Math.max(t.x, Math.min(c.cx, t.x + t.width));
  const ny = Math.max(t.y, Math.min(c.cy, t.y + t.height));
  return (nx - c.cx) ** 2 + (ny - c.cy) ** 2 < (c.r + pad) ** 2;
}


test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("swatch row is ordered pale to dark with colour labels", async ({ page }) => {
  const names = page.locator("#colour .swatch-row .swatch .sw-name");
  await expect(names).toHaveText(["Burgundy", "Barbaresco", "Barolo", "Chianti Classico", "Brunello", "Southern Rhône", "Right Bank", "Left Bank", "Northern Rhône"]);
  await expect(page.locator("#colour .swatch-row .swatch").first().locator(".sw-label")).toContainText("Pale ruby");
});

test("scatter uses depth on x and the shared tannin score on y", async ({ page }) => {
  const pos = async (id) => page.locator(`#colour .swatch-scatter .mark[data-region='${id}'] .disc`)
    .evaluate((n) => ({ x: +n.getAttribute("cx"), y: +n.getAttribute("cy") }));
  const barolo = await pos("barolo"), burgundy = await pos("burgundy"), north = await pos("north-rhone");
  expect(north.x).toBeGreaterThan(barolo.x);   // darker
  expect(barolo.y).toBeLessThan(burgundy.y);   // more tannin = higher on screen
  await expect(page.locator("#colour .swatch-scatter .mark")).toHaveCount(9);
});

test("focus fades swatches; tapping opens detail", async ({ page }) => {
  await page.locator("#colour .chips [data-region='barolo']").click();
  await expect(page.locator("#colour .swatch-scatter .mark.is-faded")).toHaveCount(8);
  await page.locator("#colour .swatch-scatter .mark[data-region='barolo']").click();
  await expect(page.locator(".detail .extra")).toHaveText("Colour depth 2 / 5 · tannin 5 / 5");
});

test("no two text labels inside #colour .swatch-scatter overlap each other or another region's disc, and every scatter text lies within screen width, for langs en and zh × widths 320 and 430", async ({ page }) => {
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

      // Get text bounding boxes
      const textBoxes = await page.locator("#colour .swatch-scatter text.lbl").evaluateAll((texts) => {
        return texts.map((el) => {
          const bbox = el.getBBox();
          const regionId = el.closest(".mark")?.getAttribute("data-region");
          return {
            regionId,
            x: bbox.x,
            y: bbox.y,
            width: bbox.width,
            height: bbox.height,
          };
        });
      });

      // Get disc positions
      const discBoxes = await page.locator("#colour .swatch-scatter .disc").evaluateAll((discs) => {
        return discs.map((el) => {
          const cx = +el.getAttribute("cx");
          const cy = +el.getAttribute("cy");
          const r = +el.getAttribute("r");
          const regionId = el.closest(".mark")?.getAttribute("data-region");
          return { regionId, cx, cy, r };
        });
      });

      // Check no two text labels overlap (1px tolerance)
      for (let i = 0; i < textBoxes.length; i++) {
        for (let j = i + 1; j < textBoxes.length; j++) {
          const a = textBoxes[i];
          const b = textBoxes[j];
          const overlapX = !(a.x + a.width + 1 < b.x || b.x + b.width + 1 < a.x);
          const overlapY = !(a.y + a.height + 1 < b.y || b.y + b.height + 1 < a.y);
          const overlaps = overlapX && overlapY;
          if (overlaps) {
            throw new Error(`${lang}@${width}: text labels ${a.regionId} and ${b.regionId} overlap`);
          }
        }
      }

      // Check no text overlaps a different region's disc (1px tolerance)
      for (const text of textBoxes) {
        for (const disc of discBoxes) {
          if (text.regionId === disc.regionId) continue; // Same region is OK

          if (rectHitsCircle(text, disc)) {
            throw new Error(`${lang}@${width}: text label ${text.regionId} overlaps disc ${disc.regionId}`);
          }
        }
      }

      // Check axis labels don't overlap discs
      const axisLabels = await page.locator("#colour .swatch-scatter text.axis-lbl").evaluateAll((texts) => {
        return texts.map((el) => {
          const bbox = el.getBBox();
          return {
            text: el.textContent,
            x: bbox.x,
            y: bbox.y,
            width: bbox.width,
            height: bbox.height,
          };
        });
      });

      for (const axisLabel of axisLabels) {
        for (const disc of discBoxes) {
          if (rectHitsCircle(axisLabel, disc)) {
            throw new Error(`${lang}@${width}: axis label "${axisLabel.text}" overlaps disc ${disc.regionId}`);
          }
        }
      }

      // Check all text is within screen width
      const w = page.viewportSize().width;
      const textRects = await page.locator("#colour .swatch-scatter text.lbl").evaluateAll((texts) => {
        return texts.map((el) => {
          const rect = el.getBoundingClientRect();
          const regionId = el.closest(".mark")?.getAttribute("data-region");
          return { regionId, left: rect.left, right: rect.right };
        });
      });
      for (const r of textRects) {
        if (r.left < -1 || r.right > w + 1) {
          throw new Error(`${lang}@${width}: text label ${r.regionId} extends beyond screen (left: ${r.left}, right: ${r.right}, width: ${w})`);
        }
      }
    }
  }
});

// "Next to" is measured from the disc centre to the nearest point of the label box, so a
// long name (Chianti Classico) set beside its disc is judged like a short one. The disc
// radius is 15 units; 24 leaves at most a 9-unit gap between disc and label.
test("every scatter label sits next to its own disc (label box within 24 units of the disc centre), for langs en and zh × widths 320 and 430", async ({ page }) => {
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

      const data = await page.locator("#colour .swatch-scatter .mark").evaluateAll((marks) => {
        return marks.map((mark) => {
          const regionId = mark.getAttribute("data-region");
          const disc = mark.querySelector(".disc");
          const b = mark.querySelector("text.lbl").getBBox();
          const cx = +disc.getAttribute("cx");
          const cy = +disc.getAttribute("cy");
          const nx = Math.max(b.x, Math.min(cx, b.x + b.width));
          const ny = Math.max(b.y, Math.min(cy, b.y + b.height));
          return { regionId, dist: Math.hypot(nx - cx, ny - cy) };
        });
      });

      expect(data).toHaveLength(9);
      for (const { regionId, dist } of data) {
        if (dist > 24) {
          throw new Error(`${lang}@${width}: ${regionId} label is ${dist.toFixed(1)} units from its disc centre (max 24 units)`);
        }
      }
    }
  }
});

test("#colour contains no literal null/undefined", async ({ page }) => {
  const text = await page.locator("#colour").innerText();
  expect(text).not.toContain("null");
  expect(text).not.toContain("undefined");
});

test("at 320 px, every #colour .swatch-scatter .mark .hit box is at least 44 px wide; each .swatch button is at least 44 px tall", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("./#/reds/colour");

  // Check scatter hit areas
  const hitCount = await page.locator("#colour .swatch-scatter .mark .hit").count();
  for (let i = 0; i < hitCount; i++) {
    const box = await page.locator("#colour .swatch-scatter .mark .hit").nth(i).boundingBox();
    expect(box.width).toBeGreaterThanOrEqual(44);
  }

  // Check swatch buttons
  const swatchCount = await page.locator("#colour .swatch-row .swatch").count();
  for (let i = 0; i < swatchCount; i++) {
    const box = await page.locator("#colour .swatch-row .swatch").nth(i).boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
  }
});

test("keyboard: focus the scatter mark for barolo, press Enter, then Escape → document.activeElement has data-key disc:barolo", async ({ page }) => {
  await page.goto("./#/reds/colour");

  // Focus the barolo mark
  await page.locator("#colour .swatch-scatter .mark[data-region='barolo']").focus();

  // Press Enter to open detail
  await page.keyboard.press("Enter");
  await expect(page.locator(".detail")).toBeVisible();

  // Press Escape to close
  await page.keyboard.press("Escape");

  // Check focus is restored
  const focusedKey = await page.evaluate(() => document.activeElement?.getAttribute("data-key"));
  expect(focusedKey).toBe("disc:barolo");
});

test("switch language in app, verify 9 swatch-sc gradients exist, no overflow, and hidden tables remain accessible", async ({ page }) => {
  await page.goto("./#/reds/colour");
  await page.setViewportSize({ width: 320, height: 800 });

  // Click language toggle
  await page.locator("#lang-toggle").click();

  // Check exactly 9 swatch-sc gradients
  const gradients = await page.locator("[id^='swatch-sc-']").count();
  expect(gradients).toBe(9);

  // Check no overflow
  const w = page.viewportSize().width;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(w);

  // Verify hidden tables remain in accessibility tree
  const tableCount = await page.getByRole("table").count();
  expect(tableCount).toBeGreaterThan(0);
});

test("dark mode swatch focus ring uses correct color", async ({ page }) => {
  await page.goto("./#/reds/colour");
  await page.emulateMedia({ colorScheme: "dark" });

  const swatch = page.locator("#colour .swatch").first();
  await swatch.focus();

  const outlineColor = await swatch.evaluate((el) => {
    return window.getComputedStyle(el).outlineColor;
  });

  expect(outlineColor).toBe("rgb(122, 31, 43)");
});
