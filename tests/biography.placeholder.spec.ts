import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

import { biographyContent, biographyContentArabic } from "../content/biography";
import { biographyMomentAssets } from "../content/biography-moment-assets";
import { placeholderMoments, placeholderMomentsPair } from "../content/biography-moments-placeholder";
import { validateBiographyMoments } from "../lib/biography-moments";
import { devPreviewServed } from "./helpers/server-mode";

type Locale = "en" | "ar";

const locales: readonly Locale[] = ["en", "ar"];

/** The section's visible, plainly worded disclaimer. */
const placeholderTag = "Placeholder: sample photos and captions, not real content.";

async function noHorizontalOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
}

test.describe("biography placeholder moments", () => {
  test("the sample gallery obeys every rule the published one has", () => {
    // The placeholders are not exempt from a single validator rule: same
    // counts, same copy checks, same file-exists check, same EN/AR parity.
    expect(validateBiographyMoments(placeholderMomentsPair())).toEqual([]);

    for (const locale of locales) {
      const { moments } = placeholderMoments[locale];
      expect(moments.length, `${locale}: count`).toBe(6);
      for (const moment of moments) {
        expect(moment.caption.trim().split(/\s+/).length, `${locale}: caption words`).toBeLessThanOrEqual(45);
        expect(moment.src, `${locale}: portrait path`).toBe("/images/doctor/dr-mohamed-aggour.png");
        // The year is deliberately unfinished until the doctor supplies it.
        expect(moment.meta, `${locale}: placeholder year`).toContain("20XX");
      }
    }

    // Both locales carry the same photos in the same order.
    expect(placeholderMoments.en.moments.map((moment) => moment.src)).toEqual(
      placeholderMoments.ar.moments.map((moment) => moment.src),
    );
  });

  test("the default gallery is the published one in EN and AR", async ({ page }) => {
    // The supplied photos ship in both locales with no placeholder tag.
    for (const locale of locales) {
      const content = locale === "en" ? biographyContent : biographyContentArabic;
      const galleryBlock = content.moments;
      expect(galleryBlock, locale).toBeDefined();

      await page.goto(`/${locale}/biography`);

      const section = page.locator("section.bio-moments");
      await expect(section).toBeVisible();
      await expect(page.locator(".bio-moments__placeholder")).toHaveCount(0);
      await expect(page.locator("h2#bio-moments-title")).toHaveText(galleryBlock!.title);
      await expect(page.locator("ul.bio-moments__rail")).toHaveAttribute("data-count", String(biographyMomentAssets.length));
      await expect(page.locator("figure.bio-moment")).toHaveCount(biographyMomentAssets.length);

      for (let index = 0; index < galleryBlock!.moments.length; index += 1) {
        const moment = galleryBlock!.moments[index];
        const figure = page.locator("figure.bio-moment").nth(index);
        await expect(figure.locator("img")).toHaveAttribute("alt", moment.alt);
      }

      // The trial wording — visible tag and sample alts — never reaches the page.
      const html = await page.content();
      expect(html, `${locale}: tag`).not.toContain(placeholderTag);
      expect(html, `${locale}: sample alt`).not.toContain(
        locale === "ar" ? "صورة مؤقتة بدل صورة الحدث" : "placeholder for the event photo",
      );
    }
  });

  test("the sample switch cannot hide the published gallery", async ({ page }) => {
    // `?placeholder=0` only ever disabled the sample. With the published
    // gallery present (D-062) it changes nothing: the section stays put.
    for (const locale of locales) {
      await page.goto(`/${locale}/biography?placeholder=0`);
      await expect(page.locator("[data-biography-page]")).toBeVisible();

      await expect(page.locator("section.bio-moments")).toBeVisible();
      await expect(page.locator(".bio-moments__placeholder")).toHaveCount(0);
      await expect(page.locator("figure.bio-moment")).toHaveCount(biographyMomentAssets.length);

      // Checked against strings only the sample carries: its alt text
      // ("… (placeholder for the event photo)") and its visible tag. The
      // published gallery shares the unfinished year, so 20XX is no tell.
      const html = await page.content();
      expect(html, `${locale}: sample alt text`).not.toContain(
        locale === "ar" ? "صورة مؤقتة بدل صورة الحدث" : "placeholder for the event photo",
      );
      expect(html, `${locale}: sample tag`).not.toContain(placeholderTag);
    }
  });

  test("a production build carries the published gallery, never the sample", async () => {
    // Inspect static SSG HTML files in .next if a production build exists
    const enHtmlPath = path.join(process.cwd(), ".next/server/app/en/biography.html");
    const arHtmlPath = path.join(process.cwd(), ".next/server/app/ar/biography.html");
    if (fs.existsSync(enHtmlPath) && fs.existsSync(arHtmlPath)) {
      const enHtml = fs.readFileSync(enHtmlPath, "utf-8");
      const arHtml = fs.readFileSync(arHtmlPath, "utf-8");
      for (const [locale, html] of [["en", enHtml], ["ar", arHtml]] as const) {
        // The section ships: the wrapper and complete image rail are in
        // the build…
        expect(html, `${locale}: section`).toContain("bio-moments");
        expect(html, `${locale}: image count`).toContain(`data-count="${biographyMomentAssets.length}"`);
        // …while the sample's visible tag and trial alts are not part of it.
        expect(html, `${locale}: tag`).not.toContain(placeholderTag);
        expect(html, `${locale}: sample alt`).not.toContain(
          locale === "ar" ? "صورة مؤقتة بدل صورة الحدث" : "placeholder for the event photo",
        );
      }
    }
  });

  test("the gallery mirrors in Arabic and stays within the page on a phone", async ({ page }) => {
    // The published gallery renders in every mode: this runs on
    // `pnpm dev` and on `next build` + `next start` alike.
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: 844 });
      await page.goto("/ar/biography");
      await expect(page.locator("section.bio-moments")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      await noHorizontalOverflow(page);
    }

    // The Arabic track follows RTL flow and keeps its own horizontal scroll.
    await page.setViewportSize({ width: 320, height: 844 });
    await page.goto("/ar/biography");
    const scrollable = await page.locator("ul.bio-moments__rail").evaluate((rail) =>
      rail.scrollWidth > rail.clientWidth,
    );
    expect(scrollable, "320px: the rail scrolls without widening the page").toBe(true);
  });

  test("the counted dev preview wins over the published gallery, and production drops the parameter", async ({ page }) => {
    await page.goto("/en/biography?moments=3");

    if (await devPreviewServed()) {
      await expect(page.locator("ul.bio-moments__rail")).toHaveAttribute("data-count", "3");
      await expect(page.locator(".bio-moments__placeholder")).toHaveCount(0);
      expect(await page.content()).not.toContain("20XX");
    } else {
      // Production never resolves searchParams (SSG): `?moments` is dropped
      // and the published gallery renders as it does without the switch (D-059, D-062).
      await expect(page.locator("ul.bio-moments__rail")).toHaveAttribute("data-count", String(biographyMomentAssets.length));
      await expect(page.locator(".bio-moments__placeholder")).toHaveCount(0);
    }
  });
});
