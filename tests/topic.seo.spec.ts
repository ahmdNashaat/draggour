import { expect, test } from "@playwright/test";

import { getConditionMetaDescription, getConditionListing, patientConditions } from "../content/patient-conditions";
import { parseConditionText } from "../lib/condition-text";

const locales = ["en", "ar"] as const;

test("the patient condition content has ten unique, source-defined condition routes", () => {
  const contentSlugs = patientConditions.map((item) => item.slug);

  expect(contentSlugs).toHaveLength(10);
  expect(new Set(contentSlugs).size).toBe(10);
  expect(contentSlugs).toEqual([
    "angiography",
    "brain-aneurysm",
    "avm",
    "stroke-thrombectomy",
    "fistulas",
    "venous-sinus-stenting",
    "carotid-intracranial-stenting",
    "paediatric",
    "chronic-subdural-haematoma",
    "other-embolisation",
  ]);
  // One source, one order: the home cards and the /conditions list read the same
  // array, and the Arabic order is identical to the English order.
  expect(getConditionListing("en").map((item) => item.slug)).toEqual(contentSlugs);
  expect(getConditionListing("ar").map((item) => item.slug)).toEqual(contentSlugs);
});

for (const locale of locales) {
  test(`${locale} condition pages have distinct topics, matching metadata, and useful internal links`, async ({ page }) => {
    const titles: string[] = [];
    const descriptions: string[] = [];
    const headings: string[] = [];

    for (const condition of patientConditions) {
      const route = `/${locale}/conditions/${condition.slug}`;
      const response = await page.goto(route);
      expect(response?.status(), route).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("h1")).toHaveCount(1);

      const title = await page.title();
      const description = await page.locator('meta[name="description"]').getAttribute("content");
      const heading = (await page.locator("h1").textContent())?.trim() ?? "";
      titles.push(title);
      descriptions.push(description ?? "");
      headings.push(heading);

      expect(heading).toBeTruthy();
      expect(title.replace(/\s+/g, " ")).toContain(heading.replace(/\s+/g, " "));
      const content = condition[locale];
      // The meta description is one sentence, cut to <= 160 characters, and it
      // never carries the emergency lead.
      const metaDescription = description ?? "";
      expect(metaDescription).toBe(getConditionMetaDescription(content));
      expect(metaDescription.length).toBeLessThanOrEqual(160);
      if (content.urgentLead) expect(metaDescription).not.toContain(content.urgentLead);
      await expect(page.locator('meta[name="keywords"]')).toHaveAttribute(
        "content",
        content.searchTerms.join(","),
      );
      await expect(page.locator(`main[data-condition-page="${condition.slug}"]`)).toHaveCount(1);
      await expect(page.locator(`main a[href="/${locale}/conditions"]`)).toHaveCount(2);
      await expect(page.locator(`main a[href="/${locale}/remote-consultation"]`)).toHaveCount(1);
      await expect(page.locator(".condition-medical-disclaimer")).toBeVisible();

      // Every link names itself; the "other conditions" links are named by the
      // approved condition titles, which can exceed the guard and stay
      // descriptive, so they are exempt by name rather than by length.
      // Guard raised from 60 to 80 (D-049): the AR AVM title is 77 characters.
      const conditionTitles = new Set(patientConditions.map((item) => item[locale].title));
      const anchors = (await page.locator("main a[href]").allTextContents())
        .map((text) => text.trim())
        .filter((text) => !conditionTitles.has(text));
      expect(anchors.every((text) => text.length > 0 && text.length < 80)).toBe(true);
      expect(anchors.join(" ")).not.toMatch(/best|leading|world.?class|number one|#1/i);
    }

    expect(new Set(titles).size).toBe(10);
    expect(new Set(descriptions).size).toBe(10);
    expect(new Set(headings).size).toBe(10);
  });
}

test("the topic graph connects Home, Biography, Conditions, E-learning and consultation", async ({ page }) => {
  for (const locale of locales) {
    await page.goto(`/${locale}`);
    const homeTitle = await page.title();
    const homeDescription = await page.locator('meta[name="description"]').getAttribute("content");
    expect(homeTitle).toContain(locale === "ar" ? "خبير الأشعة التداخلية وقسطرة المخ" : "Interventional Neuroradiologist");
    expect(homeDescription).toContain(locale === "ar" ? "خبير الأشعة التداخلية وقسطرة المخ" : "Interventional Neuroradiologist");
    await expect(page.locator(`main a[href="/${locale}/biography"]`).first()).toHaveAttribute("href", `/${locale}/biography`);

    // Every home card links straight to a current document slug: no legacy slug
    // that would only redirect, and no missing condition.
    const homeCardHrefs = await page
      .locator(`main a[href^="/${locale}/conditions/"]`)
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(homeCardHrefs).toEqual(patientConditions.map((condition) => `/${locale}/conditions/${condition.slug}`));
    await expect(page.locator(".condition-card")).toHaveCount(10);
    const homeCardTitles = await page.locator(".condition-card__title").allTextContents();
    const homeCardDescriptions = await page.locator(".condition-card__description").allTextContents();
    expect(homeCardTitles.every((title) => title.trim().length > 0)).toBe(true);
    expect(homeCardDescriptions.every((description) => description.trim().length > 0)).toBe(true);
    const eLearningLink = page.locator(`main a[href="/${locale}/e-learning"]`);
    await expect(eLearningLink).toHaveCount(2);
    await expect(page.getByRole("link", { name: locale === "ar" ? "استكشف صفحة التعليم الطبي" : "View the E-learning page" })).toHaveAttribute("href", `/${locale}/e-learning`);
    await expect(page.locator(`.home-hero__actions a[href="/${locale}/remote-consultation"]`)).toHaveCount(1);
    await expect(page.locator(`#remote-consultation a[href="/${locale}/remote-consultation"]`)).toHaveCount(2);
    await expect(page.locator(".home-hero__actions a.button--primary")).toHaveCount(1);
    await expect(page.locator("#appointment a.button--primary")).toHaveCount(1);

    // Closing quick-link sections are removed; the topic graph is held by the
    // header and footer navigation on every page.
    await page.goto(`/${locale}/biography`);
    await expect(page.locator(`main a[href="/${locale}/conditions"]`)).toHaveCount(0);
    await expect(page.locator(`main a[href="/${locale}/e-learning"]`)).toHaveCount(0);
    await expect(page.locator(`main a[href="/${locale}/remote-consultation"]`)).toHaveCount(0);

    await page.goto(`/${locale}/conditions`);
    await expect(page.locator(`main a[href^="/${locale}/conditions/"]`)).toHaveCount(10);
    await expect(page.locator("main .content-next-links")).toHaveCount(0);
    await expect(page.locator(`main a[href="/${locale}/remote-consultation"]`)).toHaveCount(0);
    await expect(page.locator(`main a[href="/${locale}/biography"]`)).toHaveCount(0);
    await expect(page.locator(".sticky-cta")).toHaveCount(0);

    // Hub structure: one H1 for the page, one linked H2 per condition, and each
    // condition's own document printed verbatim beneath it, in document order.
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page.locator("main h2")).toHaveCount(10);
    await expect(page.locator(".condition-index__item")).toHaveCount(10);
    await expect(page.locator(".condition-index__title")).toHaveText(homeCardTitles);

    // The review stamp and the standing patient notice stand on the hub too.
    await expect(page.locator(".condition-reviewed-by")).toHaveText(
      locale === "en"
        ? "Reviewed by Dr. Mohamed Aggour · Last reviewed December 2026"
        : "راجعه د. محمد عبد الفتاح عجور · آخر مراجعة ديسمبر 2026",
    );
    await expect(page.locator(".condition-medical-disclaimer")).toContainText(
      locale === "en" ? "call 123 in Egypt or your local emergency number now" : "اتصل بالإسعاف على 123 في مصر أو برقم الطوارئ المحلي فورًا",
    );

    for (const [index, condition] of patientConditions.entries()) {
      const content = condition[locale];
      const heading = page.locator(".condition-index__title a").nth(index);
      await expect(heading).toHaveAttribute("href", `/${locale}/conditions/${condition.slug}`);
      await expect(heading).toHaveText(content.title);

      // The hub repeats the whole condition, preserving its supplied paragraph
      // boundaries, with the emergency lead ahead of it where one is present. One
      // H2 per condition and nothing deeper, so the outline stays honest.
      const entry = page.locator(".condition-index__item").nth(index);
      await expect(entry.locator("h2")).toHaveCount(1);
      await expect(entry.locator("h3")).toHaveCount(0);
      const bodyParagraphs = parseConditionText(content.body).map((paragraph) =>
        paragraph.map((node) => node.text).join(""),
      );
      await expect(entry.locator("p")).toHaveText([
        ...(content.urgentLead ? [content.urgentLead] : []),
        ...bodyParagraphs,
      ]);
      await expect(entry.locator("li")).toHaveText([]);
    }
  }
});

test("Conditions, Contact and E-learning have no closing quick-link sections", async ({ page }) => {
  for (const locale of locales) {
    for (const route of ["conditions", "contact", "e-learning"]) {
      await page.goto(`/${locale}/${route}`);
      await expect(page.locator("main .content-next-links")).toHaveCount(0);
    }
  }
});

test("Home route section headings are accessible links to their corresponding pages", async ({ page }) => {
  for (const locale of locales) {
    await page.goto(`/${locale}`);
    const targets = [
      ["biography-preview-title", "biography"],
      ["conditions-title", "conditions"],
      ["learning-title", "e-learning"],
      ["consultation-title", "remote-consultation"],
    ] as const;

    for (const [headingId, path] of targets) {
      const heading = page.locator(`#${headingId}`);
      const link = heading.getByRole("link");
      await expect(link).toHaveAttribute("href", `/${locale}/${path}`);
      await link.focus();
      await expect(link).toBeFocused();
    }
  }
});
