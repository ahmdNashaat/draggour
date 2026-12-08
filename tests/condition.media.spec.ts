import { expect, test, type Page } from "@playwright/test";

import { patientConditions, type ConditionMedia } from "../content/patient-conditions";
import { collectConditionMedia, validateConditionMedia } from "../lib/condition-media";

import { imageFixture, videoFixture } from "./fixtures/condition-media";

const locales = ["en", "ar"] as const;

/** Every host a YouTube player would talk to. */
const YOUTUBE_HOSTS = /youtube|ytimg|googlevideo|gstatic.*yt/i;

function entry(media: ConditionMedia, locale: "en" | "ar" = "en") {
  return [{ slug: "fixture", locale, media }];
}

function recordYouTube(page: Page): string[] {
  const urls: string[] = [];
  page.on("request", (request) => {
    if (YOUTUBE_HOSTS.test(request.url())) urls.push(request.url());
  });
  return urls;
}

/**
 * The fixture surface answers 404 outside development unless the build sets
 * `CONDITION_MEDIA_FIXTURE=1`, so a production build never publishes it (the
 * page's own contract, verified by the first fixture test).
 */
async function fixtureServed(page: Page): Promise<boolean> {
  const response = await page.request.get("/en/condition-media-fixture");
  return response.status() !== 404;
}

test("the approved angiography listing image and both fixtures satisfy every rule", () => {
  const approvedMedia = collectConditionMedia();
  expect(approvedMedia.map(({ slug, locale, media }) => ({ slug, locale, type: media.type }))).toEqual([
    { slug: "angiography", locale: "en", type: "image" },
    { slug: "angiography", locale: "ar", type: "image" },
  ]);
  expect(validateConditionMedia(approvedMedia)).toEqual([]);

  expect(validateConditionMedia(entry(imageFixture))).toEqual([]);
  expect(validateConditionMedia(entry(videoFixture))).toEqual([]);
  expect(validateConditionMedia(entry(imageFixture, "ar"))).toEqual([]);
  expect(validateConditionMedia(entry(videoFixture, "ar"))).toEqual([]);
});

test("invalid media is reported with a readable reason", () => {
  const cases: ReadonlyArray<readonly [ConditionMedia, RegExp]> = [
    [{ ...videoFixture, videoId: "short" }, /videoId must be 11 characters/],
    // A YouTube thumbnail host cannot be used, even as a path: the poster must
    // be a file the site serves itself.
    [{ ...videoFixture, poster: "/brand/youtube-poster.png" }, /poster must be self-hosted/],
    [{ ...videoFixture, poster: "https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg" }, /absolute public path/],
    [{ ...videoFixture, poster: "/brand/does-not-exist.png" }, /does not exist under public/],
    [{ ...videoFixture, posterWidth: 0 }, /poster width must be positive/],
    [{ ...imageFixture, src: "brand/aggour-emblem-flat-1024.png" }, /absolute public path/],
    [{ ...imageFixture, src: "/brand/nope.png" }, /does not exist under public/],
    [{ ...imageFixture, width: -1 }, /image width must be positive/],
    [{ ...imageFixture, alt: "" }, /alt is empty without decorative: true/],
    [{ ...imageFixture, alt: "Anything", decorative: true }, /decorative image must keep alt/],
  ];

  for (const [media, pattern] of cases) {
    const errors = validateConditionMedia(entry(media));
    expect(errors.length, JSON.stringify(media)).toBeGreaterThan(0);
    expect(errors.join("\n"), JSON.stringify(media)).toMatch(pattern);
  }
});

test("the angiography image renders only on the conditions index in both locales", async ({ page }) => {
  const youtube = recordYouTube(page);

  for (const locale of locales) {
    await page.goto(`/${locale}/conditions`);
    await expect(page.locator(".condition-media")).toHaveCount(1);
    await expect(page.locator(".condition-media img")).toHaveAttribute(
      "alt",
      patientConditions[0][locale].listingImage?.alt ?? "",
    );
    await expect(page.locator("iframe")).toHaveCount(0);
    await expect(page.locator(".condition-video")).toHaveCount(0);

    for (const condition of patientConditions) {
      await page.goto(`/${locale}/conditions/${condition.slug}`);
      await expect(page.locator(".condition-media img")).toHaveCount(0);
      await expect(page.locator(".condition-detail-hero__document")).toHaveCount(0);
      await expect(page.locator(".condition-video")).toHaveCount(0);
      await expect(page.locator("iframe")).toHaveCount(0);
    }
  }

  expect(youtube).toEqual([]);
});

test("a condition page without detail media does not download the video player code", async ({ page }) => {
  // The click-to-play facade lives in its own lazy chunk and is not needed on
  // a page whose detail-media slot is empty.
  await page.goto("/en/conditions/angiography");
  const scripts = await page.locator('script[src]').evaluateAll((nodes) =>
    nodes.map((node) => (node as HTMLScriptElement).src).filter(Boolean),
  );
  expect(scripts.length).toBeGreaterThan(0);

  for (const src of scripts) {
    const response = await page.request.get(src);
    expect(response.ok(), src).toBeTruthy();
    const body = await response.text();
    expect(body, src).not.toContain("youtube-nocookie.com/embed");
  }
});

const playLabels = {
  en: `Play video: ${videoFixture.title}`,
  ar: `تشغيل الفيديو: ${videoFixture.title}`,
} as const;

for (const locale of locales) {
  test(`${locale} media fixture renders an image and click-to-play facades on hub and detail`, async ({ page }) => {
    const youtube = recordYouTube(page);

    if (!(await fixtureServed(page))) {
      // A production build must not publish the test-only fixture surface (D-059).
      const response = await page.request.get(`/${locale}/condition-media-fixture`);
      expect(response.status(), `${locale} fixture route`).toBe(404);
      return;
    }

    await page.goto(`/${locale}/condition-media-fixture`);
    await expect(page.locator("[data-media-fixture]")).toBeVisible();

    // Illustration: real dimensions, lazy, caption and credit in the figure.
    const image = page.locator("#fixture-image .condition-media");
    await expect(image).toBeVisible();
    await expect(image.locator("img")).toHaveAttribute("alt", imageFixture.alt);
    await expect(image.locator("img")).toHaveAttribute("width", String(imageFixture.width));
    await expect(image.locator("img")).toHaveAttribute("height", String(imageFixture.height));
    await expect(image.locator("img")).toHaveAttribute("loading", "lazy");
    await expect(image.locator(".condition-media__caption")).toContainText(imageFixture.caption ?? "");
    await expect(image.locator(".condition-media__credit")).toHaveText(imageFixture.credit ?? "");

    // Hub video row: round 2 shows the same click-to-play facade as the
    // detail page — no poster link, no inline navigation to another page.
    const hubFacade = page.locator("#fixture-video-index .condition-video__facade");
    await expect(hubFacade).toBeVisible();
    await expect(hubFacade).toHaveAttribute("aria-label", playLabels[locale]);
    await expect(hubFacade.locator(".condition-video__poster")).toHaveAttribute(
      "src",
      /aggour-emblem-flat-1024\.png/,
    );
    await expect(hubFacade.locator(".condition-video__play")).toBeVisible();
    await expect(hubFacade.locator(".condition-video__duration")).toHaveText(videoFixture.durationLabel ?? "");
    await expect(page.locator("#fixture-video-index iframe")).toHaveCount(0);
    // Nothing from YouTube is requested before any click.
    expect(youtube).toEqual([]);

    // Detail: the facade is 16:9 from the first paint and nothing is requested
    // until it is clicked.
    const facade = page.locator("[data-fixture-detail] .condition-video__facade");
    await expect(facade).toBeVisible();
    await expect(facade).toHaveAttribute("aria-label", playLabels[locale]);
    await expect(facade.locator(".condition-video__poster")).toHaveAttribute("src", /aggour-emblem-flat-1024\.png/);
    await expect(facade.locator(".condition-video__play")).toBeVisible();
    await expect(facade.locator(".condition-video__duration")).toHaveText(videoFixture.durationLabel ?? "");
    const box = await facade.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width / box!.height).toBeCloseTo(16 / 9, 1);
    await expect(page.locator("[data-fixture-detail] iframe")).toHaveCount(0);
    expect(youtube).toEqual([]);

    await facade.click();

    const frame = page.locator("[data-fixture-detail] iframe");
    await expect(frame).toHaveCount(1);
    await expect(frame).toHaveAttribute("src", /youtube-nocookie\.com\/embed\/abcdefghijk\?autoplay=1/);
    await expect(frame).toHaveAttribute("title", videoFixture.title);
    await expect(frame).toHaveAttribute("allow", /autoplay/);
    // React renders allowFullScreen as a boolean attribute.
    await expect(frame).toHaveAttribute("allowfullscreen", "");
    await expect(frame).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    // Focus follows the swap into the player.
    await expect(frame).toBeFocused();
    expect(youtube.length).toBeGreaterThan(0);
    await expect(page.locator("[data-fixture-detail] .condition-video__facade")).toHaveCount(0);
  });
}

test("the two-column row mirrors in RTL and stays single-column below 60rem", async ({ page }) => {
  test.skip(
    !(await fixtureServed(page)),
    "the fixture surface is not published in production (D-059); its two-column mirror has no published equivalent",
  );
  await page.setViewportSize({ width: 1280, height: 900 });

  const positions = async () =>
    page.locator("#fixture-image").evaluate((item) => {
      const lead = item.querySelector(".condition-row__lead")!.getBoundingClientRect();
      const media = item.querySelector(".condition-media")!.getBoundingClientRect();
      const content = item.querySelector(".condition-row__content")!.getBoundingClientRect();
      return { leadX: lead.x, mediaX: media.x, contentX: content.x };
    });

  await page.goto("/en/condition-media-fixture");
  const en = await positions();
  expect(en.leadX).toBeLessThan(en.contentX);
  expect(Math.abs(en.mediaX - en.leadX)).toBeLessThan(1);

  await page.goto("/ar/condition-media-fixture");
  const ar = await positions();
  expect(ar.leadX).toBeGreaterThan(ar.contentX);
  expect(Math.abs(ar.mediaX - ar.leadX)).toBeLessThan(1);

  // Narrow: one column, no horizontal overflow, media full width.
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/ar/condition-media-fixture");
  const narrow = await positions();
  expect(Math.abs(narrow.leadX - narrow.contentX)).toBeLessThan(1);
  expect(Math.abs(narrow.mediaX - narrow.leadX)).toBeLessThan(1);
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});
