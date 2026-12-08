import { Fragment } from "react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { getBiographyContent, type BiographyItem } from "@/content/biography";
import { getLocalizedPath, type Locale } from "@/content/site";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/site/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";

type ContactPageProps = Readonly<{ locale: Locale }>;

/** Offers long URLs a line break at separators without changing their text. */
function withBreakOpportunities(value: string) {
  const parts = value.split(/([-/])/);
  return parts.map((part, index) => (
    <Fragment key={index}>
      {part}
      {index % 2 === 1 ? <wbr /> : null}
    </Fragment>
  ));
}

function getProfileMark(url: string) {
  const host = new URL(url).hostname.toLowerCase().replace(/^www\./, "");

  if (host === "linkedin.com") return { src: "/contact/icons/linkedin.svg", width: 72, height: 72, className: "linkedin" };
  if (host === "esmint.eu") return { src: "/contact/icons/esmint.svg", width: 150, height: 72, className: "esmint" };
  if (host === "emedevents.com") return { src: "/contact/icons/emedevents.svg", width: 158, height: 72, className: "emedevents" };
  if (host === "researchgate.net") return { src: "/contact/icons/researchgate.svg", width: 92, height: 72, className: "researchgate" };
  if (host === "chc.be") return { src: "/contact/icons/chc-montlegia.svg", width: 152, height: 76, className: "chc" };
  if (host === "x.com") return { src: "/contact/icons/x.svg", width: 64, height: 64, className: "x" };

  return null;
}

export async function ContactPage({ locale }: ContactPageProps) {
  const ui = await getTranslations("content");
  const nav = await getTranslations("navigation");
  const availableLinks = getBiographyContent(locale).externalLinks.filter(
    (item): item is BiographyItem & { detail: string } =>
      !item.internalOnly && item.detail?.startsWith("http") === true,
  );
  const newTabHint = `(${ui("contactPage.newTabHint")})`;

  return (
    <main id="main-content" className="content-page professional-page" data-contact-page>
      <section className="contact-hero" aria-labelledby="contact-title">
        <div aria-hidden="true" className="contact-hero__media">
          <Image
            alt=""
            className="contact-hero__image"
            fill
            preload
            sizes="100vw"
            src="/contact/contact-hero-wide.png"
          />
        </div>
        <div className="site-container contact-hero__content">
          <div className="contact-hero__breadcrumb" dir={locale === "ar" ? "rtl" : "ltr"}>
            <Breadcrumbs items={[
              { name: nav("home"), href: getLocalizedPath(locale, "") },
              { name: ui("contactPage.title") },
            ]} />
          </div>
          <div className="contact-hero__copy" dir={locale === "ar" ? "rtl" : "ltr"}>
            <span aria-hidden="true" className="contact-hero__accent" />
            <h1 id="contact-title">{ui("contactPage.title")}</h1>
            <p className="contact-hero__description">{ui("contactPage.heroDescription")}</p>
          </div>
        </div>
      </section>

      <section className="contact-links content-section content-section--surface" aria-labelledby="contact-links">
        <div className="site-container contact-links__container">
          <header className="contact-links__intro">
            <div aria-hidden="true" className="contact-links__ornament">
              <Image alt="" height={64} src="/contact/icons/brain-divider.svg" width={64} />
            </div>
            <h2 id="contact-links">{ui("contactPage.linksHeading")}</h2>
            <p>{ui("contactPage.intro")}</p>
          </header>

          <ul className="professional-link-list">
            {availableLinks.map((item) => {
              const mark = getProfileMark(item.detail);

              return (
                <li key={item.detail}>
                  <a className="professional-link" href={item.detail} rel="noopener noreferrer" target="_blank">
                    <span aria-hidden="true" className="professional-link__action">
                      <Image alt="" height={24} src="/contact/icons/external-link.svg" width={24} />
                    </span>
                    <span className="professional-link__copy" dir={locale === "ar" ? "rtl" : "ltr"}>
                      <span className="professional-link__title">{item.title}</span>
                      <bdi dir="ltr" className="professional-link__url">
                        {withBreakOpportunities(item.detail)}
                      </bdi>
                      <span className="sr-only">{newTabHint}</span>
                    </span>
                    {mark ? (
                      <span aria-hidden="true" className={`professional-link__brand professional-link__brand--${mark.className}`}>
                        <Image alt="" height={mark.height} src={mark.src} width={mark.width} />
                      </span>
                    ) : null}
                  </a>
                </li>
              );
            })}
          </ul>

          <div aria-hidden="true" className="contact-links__ornament contact-links__ornament--closing">
            <Image alt="" height={64} src="/contact/icons/brain-divider.svg" width={64} />
          </div>
        </div>
      </section>

      <JsonLd value={buildBreadcrumbJsonLd(locale, [{ name: ui("contactPage.title"), pathname: "/contact" }])} />
    </main>
  );
}
