import { getTranslations } from "next-intl/server";
import Image from "next/image";
import Link from "next/link";

import { getBiographyContent, getHomeBiographyMoments } from "@/content/biography";
import { getConditionListing } from "@/content/patient-conditions";
import { getLocalizedPath, siteIdentity, type Locale } from "@/content/site";
import { getAppointmentHref } from "@/content/whatsapp";

import { ArrowLink } from "@/components/ui/ArrowLink";
import { buildPersonJsonLd, serializeJsonLd } from "@/lib/seo/json-ld";
import { Logo, logoNameFor } from "@/components/site/Logo";
import { SectionHeading } from "./SectionHeading";
import { HomeFeaturedMedia } from "./HomeFeaturedMedia";
import { HomePhotoRail } from "./HomePhotoRail";

type HomePageProps = Readonly<{
  locale: Locale;
}>;

/** S3: the home preview leads with the preview's first full sentence. A
 *  two-letter abbreviation ("Dr.") never ends the lead. */
function splitFirstSentence(text: string): { lead: string; rest: string | null } {
  for (let index = text.indexOf(". "); index !== -1; index = text.indexOf(". ", index + 1)) {
    const precedingWord = text.slice(0, index).split(/\s+/).at(-1) ?? "";
    if (precedingWord.length > 2) {
      return { lead: text.slice(0, index + 1), rest: text.slice(index + 2) };
    }
  }
  return { lead: text, rest: null };
}

export async function HomePage({ locale }: HomePageProps) {
  const t = await getTranslations("home");
  const personJsonLd = buildPersonJsonLd();
  const conditionListing = getConditionListing(locale === "ar" ? "ar" : "en");
  // Same source as the biography page, so the preview can never drift from it.
  const biography = getBiographyContent(locale);
  const homeMoments = getHomeBiographyMoments(locale);
  const biographySummary = biography.summary;
  const preview = splitFirstSentence(biographySummary[0]);

  return (
    <main id="main-content" data-homepage>
      <section className="home-hero" aria-labelledby="home-title">
        <div className="site-container home-hero__grid">
          <div className="home-hero__content">
            <h1 id="home-title">
              {locale === "ar" ? (
                <>
                  <span>دكتور</span>
                  <span>محمد عبد الفتاح عجور</span>
                </>
              ) : siteIdentity.localizedName[locale]}
            </h1>
            <p className="home-hero__title">{siteIdentity.professionalTitle[locale]}</p>
            {t.has("hero.plainLine") ? (
              <p className="home-hero__plain">{t("hero.plainLine")}</p>
            ) : null}
          </div>

          <div className="home-hero__portrait">
            <div className="home-hero__portrait-frame">
              <Image
                alt={t("hero.portraitLabel")}
                className="home-hero__portrait-image"
                height={1536}
                preload
                src="/images/doctor/dr-mohamed-aggour.png"
                sizes="(max-width: 48rem) min(100vw, 25rem), 50vw"
                width={1024}
              />
            </div>
          </div>

          <Logo className="home-hero__logo" name={logoNameFor(locale)} size="hero" tone="color" variant="stacked" />
        </div>
      </section>

      <section className="home-section home-biography" id="biography-preview" aria-labelledby="biography-preview-title">
        <div className="site-container home-biography__grid">
          <SectionHeading
            href={getLocalizedPath(locale, "/biography")}
            id="biography-preview-title"
            title={t("biography.title")}
          />
          <div className="home-biography__copy">
            {/* S3: first sentence as lead, the rest as body — one approved
                paragraph, two typographic tiers. */}
            <p className="home-biography__lead">{preview.lead}</p>
            {preview.rest ? <p className="home-biography__rest">{preview.rest}</p> : null}
            <ArrowLink href={getLocalizedPath(locale, "/biography")}>
              {t("biography.cta")}
            </ArrowLink>
          </div>
        </div>
      </section>

      <section className="home-section home-conditions" id="conditions" aria-labelledby="conditions-title">
        <div className="site-container">
          <SectionHeading
            href={getLocalizedPath(locale, "/conditions")}
            id="conditions-title"
            title={t("conditions.title")}
          />
          <ul className="condition-cards">
            {conditionListing.map((condition) => (
              <li key={condition.slug}>
                <Link className="condition-card" href={getLocalizedPath(locale, `/conditions/${condition.slug}`)}>
                  <h3 className="condition-card__title">
                    {condition.title}
                    {condition.subtitle ? <span className="condition-title__subtitle">{condition.subtitle}</span> : null}
                  </h3>
                  <p className="condition-card__description">{condition.description}</p>
                  <svg
                    aria-hidden="true"
                    className="condition-card__arrow"
                    fill="none"
                    viewBox="0 0 18 18"
                  >
                    <path
                      d="M4 9h10M10 5l4 4-4 4"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="1.6"
                    />
                  </svg>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-actions-compact" aria-label={t("appointment.title")}>
        <div className="site-container home-actions-compact__inner">
          <Link className="home-actions-compact__button home-actions-compact__button--appointment" href={getAppointmentHref(locale)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M7.5 3.75v3m9-3v3M4.5 9h15M5.25 5.25h13.5c.83 0 1.5.67 1.5 1.5v12c0 .83-.67 1.5-1.5 1.5H5.25c-.83 0-1.5-.67-1.5-1.5v-12c0-.83.67-1.5 1.5-1.5Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
            </svg>
            <span>{t("appointment.cta")}</span>
          </Link>
          <Link className="home-actions-compact__button home-actions-compact__button--consultation" href={getLocalizedPath(locale, "/remote-consultation")}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
              <path d="M20.25 11.4a8.25 8.25 0 0 1-12.2 7.25L3.75 20l1.25-4.05A8.25 8.25 0 1 1 20.25 11.4Z" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" />
              <path d="M8 11.75h.01M12 11.75h.01M16 11.75h.01" stroke="currentColor" strokeLinecap="round" strokeWidth="2.2" />
            </svg>
            <span>{t("consultation.cta")}</span>
          </Link>
        </div>
      </section>

      <HomePhotoRail locale={locale} moments={homeMoments} />

      <section className="home-section home-learning" id="e-learning" aria-labelledby="learning-title">
        <div className="site-container home-learning__grid">
          <div className="home-learning__media">
            <Image
              alt={t("learning.imageAlt")}
              height={1200}
              loading="lazy"
              sizes="(min-width: 768px) 38vw, 100vw"
              src="/biography/moments/IMG-20220511-WA0034.jpg"
              width={1600}
            />
          </div>
          <div className="home-learning__content">
            <SectionHeading
              eyebrow={t("learning.eyebrow")}
              href={getLocalizedPath(locale, "/e-learning")}
              id="learning-title"
              title={t("learning.title")}
              description={t("learning.description")}
            />
            <ArrowLink href={getLocalizedPath(locale, "/e-learning")}>{t("learning.cta")}</ArrowLink>
          </div>
        </div>
      </section>

      {locale !== "fr" ? <HomeFeaturedMedia locale={locale} /> : null}

      {personJsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd) }} />
      ) : null}
    </main>
  );
}
