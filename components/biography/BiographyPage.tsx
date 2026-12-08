import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { getBiographyContent, type BiographyMoments } from "@/content/biography";
import { getLocalizedPath, type Locale } from "@/content/site";
import { assertBiographyMomentsValid } from "@/lib/biography-moments";
import { buildBiographyJsonLd, buildBreadcrumbJsonLd, serializeJsonLd } from "@/lib/seo/json-ld";
import { BiographyMoments as MomentsGallery } from "@/components/biography/BiographyMoments";
import { JsonLd } from "@/components/site/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

type BiographyPageProps = Readonly<{
  locale: Locale;
  /** Development-only gallery preview; never set in production. */
  momentsPreview?: BiographyMoments;
  /** Temporary sample gallery, while the doctor's event photos are pending. */
  placeholderMoments?: BiographyMoments;
}>;

const professionalLinkMarks: Record<string, { src: string; width: number; height: number }> = {
  "linkedin.com": { src: "/contact/icons/linkedin.svg", width: 72, height: 72 },
  "esmint.eu": { src: "/contact/icons/esmint.svg", width: 150, height: 72 },
  "emedevents.com": { src: "/contact/icons/emedevents.svg", width: 158, height: 72 },
  "researchgate.net": { src: "/contact/icons/researchgate.svg", width: 92, height: 72 },
  "chc.be": { src: "/contact/icons/chc-montlegia.svg", width: 152, height: 76 },
  "x.com": { src: "/contact/icons/x.svg", width: 64, height: 64 },
};

function getProfessionalLinkMark(url: string) {
  const hostname = new URL(url).hostname.toLowerCase().replace(/^www\./, "");
  return professionalLinkMarks[hostname];
}

export async function BiographyPage({ locale, momentsPreview, placeholderMoments }: BiographyPageProps) {
  const ui = await getTranslations("content");
  const home = await getTranslations("home");
  const nav = await getTranslations("navigation");
  const content = getBiographyContent(locale);
  const profileLinks = content.externalLinks.filter(
    (item): item is typeof item & { detail: string } =>
      typeof item.detail === "string" && item.detail.startsWith("https://") && Boolean(getProfessionalLinkMark(item.detail)),
  );
  // Fails the render (and so the build) while an approved gallery breaks a rule.
  assertBiographyMomentsValid();
  const biographyJsonLd = buildBiographyJsonLd(locale);
  const isArabic = locale === "ar";
  const portraitAlt = home("hero.portraitLabel");

  // Precedence: dev preview, then the approved gallery, then the sample one.
  const gallery = momentsPreview ?? content.moments ?? placeholderMoments;
  const galleryIsPlaceholder = !momentsPreview && !content.moments && Boolean(placeholderMoments);

  return (
    <main id="main-content" className="content-page biography-page" data-biography-page>
      {/* One breadcrumb rule across every internal page (UI/UX committee K9). */}
      <Breadcrumbs items={[
        { name: nav("home"), href: getLocalizedPath(locale, "") },
        { name: ui("biography.title") }
      ]} />
      <section className="content-hero" aria-labelledby="biography-title">
        <div className="site-container content-hero__grid">
          <div>
            <p className="eyebrow">{ui("biography.eyebrow")}</p>
            <h1 id="biography-title">{ui("biography.title")}</h1>
            <p className="content-hero__lead">{ui("biography.professionalLead")}</p>
            <p className="content-hero__description">{ui("biography.description")}</p>
            {profileLinks.length > 0 ? (
              <nav aria-label={ui("biography.professionalLinks")} className="biography-professional-links">
                <ul>
                  {profileLinks.map((item) => {
                    const mark = getProfessionalLinkMark(item.detail)!;
                    return (
                      <li key={item.detail}>
                        <a href={item.detail} rel="noopener noreferrer" target="_blank">
                          <Image alt="" height={mark.height} src={mark.src} width={mark.width} />
                          <span className="sr-only">{item.title} ({ui("contactPage.newTabHint")})</span>
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ) : null}
          </div>
          <Image
            alt={isArabic ? portraitAlt : "Portrait of Dr. Mohamed Aggour"}
            className="content-hero__portrait"
            height={1328}
            preload
            src="/images/doctor/dr-mohamed-aggour-biography.png"
            sizes="(max-width: 48rem) min(100vw, 24rem), 40vw"
            width={1184}
          />
        </div>
      </section>

      {/* The whole visible body of the page: the two approved paragraphs,
          aligned to the hero text's inline-start edge. The section stays
          labelled for screen readers through the visually hidden H2. */}
      <section className="content-section content-section--surface biography-overview" aria-labelledby="biography-overview">
        <div className="site-container">
          <h2 id="biography-overview" className="sr-only">{ui("biography.overview")}</h2>
          <div className="biography-overview__body">
            {content.summary.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </div>
      </section>

      <MomentsGallery moments={gallery} locale={locale} placeholder={galleryIsPlaceholder} />

      {biographyJsonLd ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(biographyJsonLd) }} />
      ) : null}
      <JsonLd value={buildBreadcrumbJsonLd(locale, [{ name: ui("biography.title"), pathname: "/biography" }])} />
    </main>
  );
}
