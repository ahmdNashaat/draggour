import { expect, test, type Page } from "@playwright/test";

import { biographyContent, biographyContentArabic, type BiographyMoments } from "../content/biography";
import { biographyMomentAssets } from "../content/biography-moment-assets";
import { collectBiographyMoments, validateBiographyMoments } from "../lib/biography-moments";

import { biographyMomentsFixture, fixtureCounts, type FixtureCount } from "./fixtures/biography-moments";
import { devPreviewServed } from "./helpers/server-mode";

type Locale = "en" | "ar";

const locales: readonly Locale[] = ["en", "ar"];
const widths = [320, 390, 768, 1024, 1440] as const;

function pair(en?: BiographyMoments, ar?: BiographyMoments) {
  return { en, ar };
}

function gallery(count: FixtureCount, locale: Locale = "en"): BiographyMoments {
  return biographyMomentsFixture(locale, count);
}

/** An over-limit set: the production rail allows at most forty photos. */
function tooMany(locale: Locale): BiographyMoments {
  const base = gallery(6, locale);
  return { ...base, moments: Array.from({ length: 41 }, (_, index) => base.moments[index % base.moments.length]) };
}

async function overflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
}

/**
 * The same check, scoped to the gallery. The site header nav itself overflows
 * the viewport at 200% root size (a pre-existing, page-wide behaviour that
 * shows up on every route with or without the gallery), so the zoom test holds
 * the gallery to the stronger local promise: nothing inside it leaves the
 * viewport.
 */
async function galleryOverflow(page: Page) {
  const worst = await page.evaluate(() => {
    const root = document.documentElement;
    const gallery = document.querySelector("section.bio-moments");
    if (!gallery) return Number.POSITIVE_INFINITY;

    let excess = 0;
    const containedElements = gallery.querySelectorAll(
      ".site-container, .bio-moments__carousel, .bio-moments__controls, .bio-moments__rail",
    );
    for (const node of [gallery, ...containedElements]) {
      const rect = node.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      excess = Math.max(excess, rect.right - root.clientWidth, -rect.left);
    }
    return Math.round(excess * 100) / 100;
  });

  expect(worst).toBeLessThanOrEqual(0);
}

async function railBoxes(page: Page) {
  return page.locator(".bio-moments__rail > li").evaluateAll((items) =>
    items.map((item) => {
      const box = item.getBoundingClientRect();
      return { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width) };
    }),
  );
}

async function mediaRatios(page: Page) {
  return page.locator(".bio-moment__media").evaluateAll((boxes) =>
    boxes.map((box) => {
      const rect = box.getBoundingClientRect();
      return Number((rect.width / rect.height).toFixed(2));
    }),
  );
}

test.describe("biography moments — validator", () => {
  test("the published gallery uses the supplied image set in both locales", () => {
    expect(validateBiographyMoments(collectBiographyMoments())).toEqual([]);

    for (const locale of locales) {
      const published = locale === "en" ? biographyContent.moments : biographyContentArabic.moments;
      expect(published, locale).toBeDefined();
      expect(published!.moments, locale).toHaveLength(biographyMomentAssets.length);
      expect(published!.title, locale).toBe(locale === "en" ? "Moments from practice and teaching" : "من الممارسة والتدريس");

      published!.moments.forEach((moment, index) => {
        const at = `${locale} #${index + 1}`;
        expect(moment.src, `${at} src`).toBe(biographyMomentAssets[index].src);
        expect(moment.width, `${at} width`).toBe(biographyMomentAssets[index].width);
        expect(moment.height, `${at} height`).toBe(biographyMomentAssets[index].height);
        expect(moment.alt, `${at} alt`).not.toContain("placeholder");
        expect(moment.alt.trim(), `${at} alt`).not.toBe("");
      });
    }

    expect(collectBiographyMoments()).toEqual({
      en: biographyContent.moments,
      ar: biographyContentArabic.moments,
    });

    for (const count of fixtureCounts) {
      expect(validateBiographyMoments(pair(gallery(count), gallery(count, "ar"))), `count ${count}`).toEqual([]);
    }
  });

  test("an impossible photo count is rejected", () => {
    const one = gallery(6);
    const two = gallery(6);

    const cases = [
      { ...one, moments: one.moments.slice(0, 1) },
      { ...two, moments: two.moments.slice(0, 2) },
      tooMany("en"),
    ];

    for (const moments of cases) {
      const errors = validateBiographyMoments(pair(moments, { ...moments }));
      expect(errors.length, `${moments.moments.length} moments`).toBeGreaterThan(0);
      expect(errors.join("\n")).toMatch(/holds 0 or 3 to 40/);
    }
  });

  test("a photo without a file under public/ is rejected", () => {
    const moments = gallery(6);
    const broken = { ...moments, moments: [{ ...moments.moments[0], src: "/biography/moments/missing.webp" }, ...moments.moments.slice(1)] };

    const errors = validateBiographyMoments(pair(broken, broken));
    expect(errors.join("\n")).toMatch(/missing\.webp does not exist under public/);
  });

  test("empty copy is rejected in either locale", () => {
    const moments = gallery(3);
    const empty = (field: "alt" | "meta" | "caption") => ({
      ...moments,
      moments: [{ ...moments.moments[0], [field]: "   " }, ...moments.moments.slice(1)],
    });

    expect(validateBiographyMoments(pair(empty("alt"), gallery(3, "ar"))).join("\n")).toMatch(/alt is empty/);
    expect(validateBiographyMoments(pair(gallery(3), empty("meta"))).join("\n")).toMatch(/meta is empty/);
    expect(validateBiographyMoments(pair(empty("caption"), gallery(3, "ar"))).join("\n")).toMatch(/caption is empty/);
  });

  test("a caption over 45 words is rejected", () => {
    const moments = gallery(3);
    const long = {
      ...moments,
      moments: [{ ...moments.moments[0], caption: Array.from({ length: 46 }, (_, i) => `word${i}`).join(" ") }, ...moments.moments.slice(1)],
    };

    const errors = validateBiographyMoments(pair(long, gallery(3, "ar")));
    expect(errors.join("\n")).toMatch(/caption is 46 words, limit is 45/);

    // The fixtures themselves stay inside the limit.
    const captions = [...gallery(6).moments, ...gallery(6, "ar").moments].map((moment) => moment.caption);
    for (const caption of captions) expect(caption.trim().split(/\s+/).length).toBeLessThanOrEqual(45);
  });

  test("the two locales must carry the same photos in the same order", () => {
    const en = gallery(6);
    const ar = gallery(6, "ar");

    const shorter = { ...ar, moments: ar.moments.slice(0, 3) };
    expect(validateBiographyMoments(pair(en, shorter)).join("\n")).toMatch(/en has 6 moments but ar has 3/);

    // Same photos in different order would make the locales disagree.
    const photos = [en.moments[0].src, "/brand/aggour-emblem-flat-1024.png", "/brand/aggour-og-1200x630.png"];
    const inOrder = { ...en, moments: photos.map((src) => ({ ...en.moments[0], src })) };
    const shuffled = { ...ar, moments: [photos[1], photos[0], photos[2]].map((src) => ({ ...ar.moments[0], src })) };

    const errors = validateBiographyMoments(pair(inOrder, shuffled));
    expect(errors.join("\n")).toMatch(/en src .* and ar src .* are not the same photo/);
  });
});

test.describe("biography moments — rendering", () => {
  test("the real pages render the published gallery, never the trial wording", async ({ page }) => {
    for (const locale of locales) {
      const response = await page.request.get(`/${locale}/biography`);
      expect(response.status(), locale).toBe(200);

      await page.goto(`/${locale}/biography`);
      await expect(page.locator("[data-biography-page]")).toBeVisible();
      await expect(page.locator("section.bio-moments")).toBeVisible();
      await expect(page.locator("ul.bio-moments__rail")).toHaveAttribute("data-count", String(biographyMomentAssets.length));
      await expect(page.locator("figure.bio-moment")).toHaveCount(biographyMomentAssets.length);
      await expect(page.locator("h2#bio-moments-title")).toHaveText(
        locale === "en" ? "Moments from practice and teaching" : "من الممارسة والتدريس",
      );

      // The published section ships; the sample's visible tag and trial alts
      // are not part of either locale's page.
      await expect(page.locator(".bio-moments__placeholder")).toHaveCount(0);
      const html = await page.content();
      expect(html, locale).not.toContain("Placeholder: sample photos and captions");
      expect(html, locale).not.toContain(
        locale === "ar" ? "صورة مؤقتة بدل صورة الحدث" : "placeholder for the event photo",
      );
    }
  });

  for (const count of fixtureCounts) {
    for (const locale of locales) {
      test(`${locale} renders ${count} photos in the horizontal rail`, async ({ page }) => {
        // The counted preview exists only in development (D-059).
        test.skip(!(await devPreviewServed()), "development-only `?moments` preview; production never resolves searchParams");
        const fixture = gallery(count, locale);
        await page.goto(`/${locale}/biography?moments=${count}`);

        const section = page.locator("section.bio-moments");
        await expect(section).toBeVisible();
        await expect(section).toHaveAttribute("aria-labelledby", "bio-moments-title");
        await expect(page.locator("h2#bio-moments-title")).toHaveText(fixture.title);

        const rail = page.locator("ul.bio-moments__rail");
        await expect(rail).toHaveAttribute("role", "list");
        await expect(rail).toHaveAttribute("data-count", String(count));
        await expect(rail).toHaveAttribute("tabindex", "0");

        await expect(page.locator("figure.bio-moment")).toHaveCount(count);
        const images = page.locator("figure.bio-moment img");
        await expect(images).toHaveCount(count);
        for (let index = 0; index < count; index += 1) {
          const moment = fixture.moments[index];
          const image = images.nth(index);

          await expect(image).toHaveAttribute("alt", moment.alt);
          await expect(image).toHaveAttribute("width", String(moment.width));
          await expect(image).toHaveAttribute("height", String(moment.height));
          await expect(image).toHaveAttribute("loading", "lazy");
          await expect(image).toHaveAttribute("sizes", "(min-width: 1280px) 30vw, (min-width: 640px) 46vw, 84vw");
        }
      });
    }
  }

  test("the gallery stays free of horizontal overflow across the required widths", async ({ page }) => {
    test.skip(!(await devPreviewServed()), "development-only `?moments` preview; production never resolves searchParams");
    test.setTimeout(300_000);

    for (const count of fixtureCounts) {
      for (const locale of locales) {
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(`/${locale}/biography?moments=${count}`);
          await expect(page.locator(".bio-moments")).toBeVisible();
          await overflow(page);
        }
      }
    }
  });

  test("Arabic mirrors the photo rail instead of duplicating its rules", async ({ page }) => {
    test.skip(!(await devPreviewServed()), "development-only `?moments` preview; production never resolves searchParams");
    await page.setViewportSize({ width: 1024, height: 900 });

    const firstTwo = async (locale: Locale) => {
      await page.goto(`/${locale}/biography?moments=4`);
      const boxes = await railBoxes(page);
      return { left: boxes[0].x, right: boxes[1].x };
    };

    const english = await firstTwo("en");
    expect(english.left).toBeLessThan(english.right);

    const arabic = await firstTwo("ar");
    expect(arabic.left).toBeGreaterThan(arabic.right);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  });

  test("photos stay in one horizontal row and snap at phone, tablet and desktop widths", async ({ page }) => {
    test.skip(!(await devPreviewServed()), "development-only `?moments` preview; production never resolves searchParams");

    for (const width of [390, 768, 1024]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/en/biography?moments=4`);
      const rail = page.locator(".bio-moments__rail");
      const boxes = await railBoxes(page);
      expect(new Set(boxes.map((box) => box.y)).size, `${width}px: all photos share one row`).toBe(1);
      const dimensions = await rail.evaluate((element) => ({ client: element.clientWidth, scroll: element.scrollWidth }));
      expect(dimensions.scroll, `${width}px: rail scrolls horizontally`).toBeGreaterThan(dimensions.client);
      for (const ratio of await mediaRatios(page)) expect(ratio).toBeCloseTo(4 / 3, 1);

      const before = await rail.evaluate((element) => element.scrollLeft);
      await page.getByRole("button", { name: "Next photos" }).click();
      await expect.poll(() => rail.evaluate((element) => element.scrollLeft)).not.toBe(before);
    }
  });
  test("the gallery sits after the overview", async ({ page }) => {
    test.skip(!(await devPreviewServed()), "development-only `?moments` preview; production never resolves searchParams");
    await page.goto("/en/biography?moments=6");

    const order = await page.evaluate(() => {
      const overview = document.querySelector('[aria-labelledby="biography-overview"]');
      const moments = document.querySelector("section.bio-moments");
      if (!overview || !moments) return { afterOverview: false };

      return {
        afterOverview: Boolean(overview.compareDocumentPosition(moments) & Node.DOCUMENT_POSITION_FOLLOWING),
      };
    });

    expect(order.afterOverview).toBe(true);
  });

  test("the image rail stays within the page at 200% text zoom", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 900 });

    // The published rail renders in every mode, with no preview switch.
    await page.goto("/en/biography");
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });

    await expect(page.locator(".bio-moments")).toBeVisible();
    await galleryOverflow(page);

    const withGallery = await page.evaluate(() => document.documentElement.scrollWidth);
    // A bare-page URL no longer exists: the gallery ships everywhere, so the
    // chrome-only baseline comes from removing the section on this very page.
    // Equal widths mean the gallery adds no horizontal scroll of its own;
    // any overflow present either way belongs to the shared header.
    const pageAlone = await page.evaluate(() => {
      document.querySelector("section.bio-moments")?.remove();
      return document.documentElement.scrollWidth;
    });
    expect(withGallery).toBe(pageAlone);
  });
});
