import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("./#/reds");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("defaults to Barolo vs Burgundy with two polygons and a summary", async ({ page }) => {
  const r = page.locator("#radar");
  await expect(r.locator(".radar-plot polygon.shape")).toHaveCount(2);
  await expect(r.locator(".radar-title")).toHaveText("Barolo vs Burgundy");
  await expect(r.locator(".radar-summary")).toHaveText(
    "Barolo vs Burgundy — biggest gaps: Tannin 5 vs 2, Body 4 vs 2. Alike on Earth / savoury.");
  await expect(r.locator(".diffstrip .row").first()).toHaveAttribute("data-axis", "tannin");
});

test("focus in tap order drives the radar", async ({ page }) => {
  await page.locator("#radar .chips [data-region='north-rhone']").click();
  await page.locator("#radar .chips [data-region='barolo']").click();
  await expect(page.locator("#radar .radar-title")).toHaveText("Northern Rhône vs Barolo");
  await expect(page.locator("#radar .diffstrip .row").first()).toHaveAttribute("data-axis", "floral");
});

test("dropdowns change the pair when nothing is focused", async ({ page }) => {
  await page.locator("#radar select[name='b']").selectOption("left-bank");
  await expect(page.locator("#radar .radar-title")).toHaveText("Barolo vs Left Bank");
  await expect(page.locator(".focus-bar")).toBeHidden();
});

test("presets set the shared focus", async ({ page }) => {
  await page.locator("#radar .presets button", { hasText: "Northern Rhône × Southern Rhône" }).click();
  await expect(page.locator(".focus-bar .names")).toHaveText("Northern Rhône · Southern Rhône");
  await expect(page.locator("#radar .radar-title")).toHaveText("Northern Rhône vs Southern Rhône");
});

test("pickers stay a flat list of nine; same-group pairs are told apart by ● and ○", async ({ page }) => {
  await expect(page.locator("#radar select[name='a'] optgroup")).toHaveCount(0);
  await expect(page.locator("#radar select[name='a'] option")).toHaveCount(9);
  await expect(page.locator("#radar .presets button")).toHaveText(
    ["Barolo × Burgundy", "Northern Rhône × Southern Rhône", "Left Bank × Right Bank", "Chianti Classico × Brunello"]);
  await page.locator("#radar .presets button", { hasText: "Left Bank × Right Bank" }).click();
  await expect(page.locator("#radar .radar-title")).toHaveText("● Left Bank vs ○ Right Bank");
  await page.locator("#radar .presets button", { hasText: "Chianti Classico × Brunello" }).click();
  await expect(page.locator("#radar .radar-title")).toHaveText("● Chianti Classico vs ○ Brunello");
  await expect(page.locator(".focus-bar .names")).toHaveText("Chianti Classico · Brunello");
});

test("table view matches the data", async ({ page }) => {
  await page.locator("#radar .table-toggle").click();
  const rows = page.locator("#radar .diff-table tbody tr");
  await expect(rows).toHaveCount(8);
  await expect(rows.first()).toHaveText(/Tannin\s*5\s*2/);
});

test("summary switches language", async ({ page }) => {
  await page.locator("#lang-toggle").click();
  await expect(page.locator("#radar .radar-summary")).toHaveText(
    "Barolo 對 Burgundy，最大差異：單寧 5 對 2、酒體 4 對 2。相同：泥土／鹹鮮。");
});

test("after choosing left-bank in select[name='b'], document.activeElement still has data-key pick:b", async ({ page }) => {
  await page.locator("#radar select[name='b']").focus();
  await page.locator("#radar select[name='b']").selectOption("left-bank");
  const dataKey = await page.evaluate(() => document.activeElement?.getAttribute("data-key"));
  expect(dataKey).toBe("pick:b");
});

test("no two axis labels / text elements in #radar .radar-plot overlap, for langs en and zh × widths 320 and 430", async ({ page }) => {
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

      const rects = await page.locator("#radar .radar-plot text.axis-lbl").evaluateAll((texts) => {
        return texts.map((el) => {
          const bbox = el.getBBox();
          return { x: bbox.x, y: bbox.y, width: bbox.width, height: bbox.height };
        });
      });

      for (let i = 0; i < rects.length; i++) {
        for (let j = i + 1; j < rects.length; j++) {
          const r1 = rects[i];
          const r2 = rects[j];
          const overlapX = Math.max(0, Math.min(r1.x + r1.width, r2.x + r2.width) - Math.max(r1.x, r2.x));
          const overlapY = Math.max(0, Math.min(r1.y + r1.height, r2.y + r2.height) - Math.max(r1.y, r2.y));
          const overlap = overlapX * overlapY;
          expect(overlap, `${lang}/${width}: labels ${i} and ${j} overlap by ${overlap}px²`).toBeLessThanOrEqual(1);
        }
      }
    }
  }
});

test("#radar contains no literal null/undefined text", async ({ page }) => {
  const text = await page.locator("#radar").innerText();
  expect(text).not.toContain("null");
  expect(text).not.toContain("undefined");
});

test("for langs en and zh × widths 320 and 430, every text element inside #radar svg has getBoundingClientRect left ≥ 0 and right ≤ window.innerWidth", async ({ page }) => {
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
      const results = await page.locator("#radar svg text").evaluateAll((texts) => {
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

test("the two selects bounding boxes share the same top at 320 px", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  const tops = await page.locator("#radar select").evaluateAll((selects) => {
    return selects.map((el) => el.getBoundingClientRect().top);
  });
  expect(tops).toHaveLength(2);
  expect(Math.abs(tops[0] - tops[1]), `select tops differ by ${Math.abs(tops[0] - tops[1])}px`).toBeLessThanOrEqual(2);
});

test("select b = barolo (both Barolo), then click the chip for barolo → no page error, title has two different names", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (err) => errors.push(err.message));

  await page.locator("#radar select[name='b']").selectOption("barolo");
  await page.locator("#radar .chips [data-region='barolo']").click();

  expect(errors).toHaveLength(0);
  const title = await page.locator("#radar .radar-title").innerText();
  const names = title.split(/\s+vs\s+/i);
  expect(names).toHaveLength(2);
  expect(names[0]).not.toBe(names[1]);
});

test("focus burgundy via chip, then select a = left-bank → focus bar shows Left Bank and radar title starts Left Bank vs", async ({ page }) => {
  await page.locator("#radar .chips [data-region='burgundy']").click();
  await page.locator("#radar select[name='a']").selectOption("left-bank");

  await expect(page.locator(".focus-bar .names")).toHaveText("Left Bank");
  const title = await page.locator("#radar .radar-title").innerText();
  expect(title).toMatch(/^Left Bank vs/i);
});

test("focus barolo then burgundy, then select b = barolo → focus bar still contains two regions", async ({ page }) => {
  await page.locator("#radar .chips [data-region='barolo']").click();
  await page.locator("#radar .chips [data-region='burgundy']").click();
  await page.locator("#radar select[name='b']").selectOption("barolo");

  const names = await page.locator(".focus-bar .names").innerText();
  const regions = names.split(" · ");
  expect(regions.length).toBeGreaterThanOrEqual(2);
});

test("when 3+ regions focused, shows firstTwo note", async ({ page }) => {
  await page.locator("#radar .chips [data-region='barolo']").click();
  await page.locator("#radar .chips [data-region='burgundy']").click();
  await page.locator("#radar .chips [data-region='left-bank']").click();

  await expect(page.locator("#radar .radar-firsttwo")).toContainText("first two");
  await expect(page.locator("#radar .radar-firsttwo")).toContainText("3");
});

test("focus burgundy, then select b = burgundy → focus bar shows the region that was in B before, radar title reflects swap", async ({ page }) => {
  // Initial state: Barolo vs Burgundy (local picks)
  await page.locator("#radar .chips [data-region='burgundy']").click();
  // Now focused: Burgundy, local picks still [barolo, burgundy]

  // User sets picker B to burgundy (the focused region)
  await page.locator("#radar select[name='b']").selectOption("burgundy");

  // Should swap: Burgundy was in B before, so focus should switch to what was in A (barolo)
  await expect(page.locator(".focus-bar .names")).toHaveText("Barolo");
  const title = await page.locator("#radar .radar-title").innerText();
  expect(title).toMatch(/Barolo vs/i);
});

test("every vertex mark has aria-hidden=true", async ({ page }) => {
  const marks = await page.locator("#radar .radar-plot .mark").all();
  for (const mark of marks) {
    await expect(mark).toHaveAttribute("aria-hidden", "true");
  }
});
