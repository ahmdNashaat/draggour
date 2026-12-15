import { expect, test } from "@playwright/test";

import { patientConditions } from "../content/patient-conditions";
import { parseConditionText, stripConditionMarkup } from "../lib/condition-text";

const locales = ["en", "ar"] as const;

test("every condition has non-empty, fully marked-up copy in both locales", () => {
  for (const condition of patientConditions) {
    for (const locale of locales) {
      const page = condition[locale];
      const where = `${condition.slug} ${locale}`;

      expect(page.body.trim().length, where).toBeGreaterThan(0);
      expect(page.title.trim().length, where).toBeGreaterThan(0);
      expect(page.searchTerms.length, where).toBeGreaterThan(0);

      // Markers only work in pairs; an odd count would leak a literal ** or !!
      // into the published page.
      const labels = page.body.match(/\*\*/g)?.length ?? 0;
      const urgents = page.body.match(/!!/g)?.length ?? 0;
      expect(labels % 2, `${where}: ** count ${labels}`).toBe(0);
      expect(urgents % 2, `${where}: !! count ${urgents}`).toBe(0);
      expect(stripConditionMarkup(page.body), where).not.toMatch(/\*\*|!!/);
    }
  }
});

test("only stroke-thrombectomy leads with an emergency instruction, as plain text", () => {
  for (const condition of patientConditions) {
    for (const locale of locales) {
      const page = condition[locale];
      const where = `${condition.slug} ${locale}`;
      const hasUrgentLead = Boolean(page.urgentLead);

      expect(hasUrgentLead, where).toBe(condition.slug === "stroke-thrombectomy");
      if (page.urgentLead) {
        expect(page.urgentLead.trim().length, where).toBeGreaterThan(0);
        expect(page.urgentLead, where).not.toMatch(/\*\*|!!/);
        // It is never part of the card or the meta description.
        expect(page.body, where).not.toContain(page.urgentLead);
      }
    }
  }
});

test("the rendered pages carry no marker syntax and no pre-paragraph markup", async ({ page }) => {
  // 22 dev-server navigations (two hubs + twenty detail pages) sit well past
  // the 30s default on the webpack dev server, same as the other sweeps here.
  test.setTimeout(180_000);
  for (const locale of locales) {
    await page.goto(`/${locale}/conditions`);
    await expect(page.locator("main h3")).toHaveCount(0);
    const expectedParagraphs = patientConditions.reduce(
      (count, condition) => count + parseConditionText(condition[locale].body).length,
      0,
    );
    await expect(page.locator(".condition-paragraph")).toHaveCount(expectedParagraphs);
    const expectedLabels = patientConditions.reduce(
      (count, condition) => count + ((condition[locale].body.match(/\*\*/g)?.length ?? 0) / 2),
      0,
    );
    const expectedUrgent = patientConditions.reduce(
      (count, condition) => count + ((condition[locale].body.match(/!!/g)?.length ?? 0) / 2),
      0,
    );
    await expect(page.locator(".condition-label")).toHaveCount(expectedLabels);
    await expect(page.locator(".condition-urgent")).toHaveCount(expectedUrgent);
    // The stroke lead stands alone, above its paragraph, with no heading.
    await expect(page.locator(".condition-emergency-lead")).toHaveCount(1);
    await expect(page.locator(".condition-emergency-lead h2")).toHaveCount(0);

    const hubText = await page.locator("main").innerText();
    expect(hubText, locale).not.toMatch(/\*\*|!!/);

    for (const condition of patientConditions) {
      const content = condition[locale];
      await page.goto(`/${locale}/conditions/${condition.slug}`);
      const where = `${condition.slug} ${locale}`;

      const expectedBodyParagraphs = parseConditionText(content.body).map((paragraph) =>
        paragraph.map((node) => node.text).join(""),
      );
      await expect(page.locator(".condition-paragraph"), where).toHaveCount(expectedBodyParagraphs.length);
      expect(await page.locator(".condition-paragraph").allInnerTexts(), where).toEqual(expectedBodyParagraphs);
      await expect(page.locator(".condition-emergency-lead"), where).toHaveCount(
        content.urgentLead ? 1 : 0,
      );

      const text = await page.locator("main").innerText();
      expect(text, where).not.toMatch(/\*\*|!!/);
      if (content.urgentLead) expect(text, where).toContain(content.urgentLead);
    }
  }
});

test("emergency guidance uses quiet, icon-free styling on every conditions surface", async ({ page }) => {
  for (const locale of locales) {
    for (const route of ["conditions", "conditions/stroke-thrombectomy"]) {
      await page.goto(`/${locale}/${route}`);

      const notice = page.locator(".condition-emergency-lead");
      await expect(notice.locator("svg")).toHaveCount(0);
      await expect(notice).toHaveCSS("background-color", "rgb(247, 245, 240)");
      await expect(notice).toHaveCSS("border-inline-start-width", "2px");
      // Warm stone line-strong from D-055 (#b5ab98); the old cool pin was stale.
      await expect(notice).toHaveCSS("border-inline-start-color", "rgb(181, 171, 152)");

      const lead = notice.locator(".emergency-notice__lead");
      const textColor = await notice.locator("p").evaluate((element) => getComputedStyle(element).color);
      await expect(lead).toHaveCSS("color", textColor);

      const urgentEmphasis = page.locator(".condition-urgent").first();
      if (await urgentEmphasis.count()) {
        const paragraphColor = await urgentEmphasis.evaluate((element) =>
          getComputedStyle(element.parentElement!).color,
        );
        await expect(urgentEmphasis).toHaveCSS("color", paragraphColor);
        await expect(urgentEmphasis).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
      }
    }
  }
});

test("hub rows collapse on mobile below 60rem with accessible toggle and keep full text in DOM", async ({ page }) => {
  // Mobile viewport (below 60rem / 960px): toggle buttons appear and are collapsed by default
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/conditions");

  const toggles = page.locator(".condition-collapsible__toggle");
  await expect(toggles).toHaveCount(10);
  await expect(toggles.first()).toBeVisible();
  await expect(toggles.first()).toHaveAttribute("aria-expanded", "false");
  await expect(toggles.first()).toHaveText("Read more");

  // Controls attribute references the clamped element's id
  const clampId = await toggles.first().getAttribute("aria-controls");
  expect(clampId).toBeTruthy();
  await expect(page.locator(`[id="${clampId}"]`)).toBeAttached();

  // Expanding changes button state and label
  await toggles.first().click();
  await expect(toggles.first()).toHaveAttribute("aria-expanded", "true");
  await expect(toggles.first()).toHaveText("Show less");

  // Collapsing restores initial state
  await toggles.first().click();
  await expect(toggles.first()).toHaveAttribute("aria-expanded", "false");
  await expect(toggles.first()).toHaveText("Read more");

  // Arabic mobile labels
  await page.goto("/ar/conditions");
  const arToggles = page.locator(".condition-collapsible__toggle");
  await expect(arToggles.first()).toBeVisible();
  await expect(arToggles.first()).toHaveText("اقرأ المزيد");
  await arToggles.first().click();
  await expect(arToggles.first()).toHaveText("إخفاء");

  // Desktop viewport (≥60rem): toggles are hidden via CSS
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(arToggles.first()).toBeHidden();
});
