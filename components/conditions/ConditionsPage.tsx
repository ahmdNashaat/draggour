import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { getConditionListing } from "@/content/patient-conditions";
import { getLocalizedPath, type Locale } from "@/content/site";
import { ConditionClampedBody, ConditionSafetyBody } from "@/lib/condition-text";
import { buildBreadcrumbJsonLd } from "@/lib/seo/json-ld";
import { JsonLd } from "@/components/site/JsonLd";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ConditionCollapsible } from "@/components/conditions/ConditionCollapsible";
import { ConditionMediaView } from "@/components/conditions/ConditionMediaView";
import { ConditionMedicalDisclaimer, ConditionReviewLine } from "@/components/conditions/ConditionNotices";
import { EmergencyNotice } from "@/components/conditions/EmergencyNotice";

type ConditionsPageProps = Readonly<{
  locale: Locale;
}>;

export async function ConditionsPage({ locale }: ConditionsPageProps) {
  const ui = await getTranslations("content.conditions");
  const nav = await getTranslations("navigation");
  const listing = getConditionListing(locale === "ar" ? "ar" : "en");

  return (
    <main id="main-content" className="content-page conditions-page" data-conditions-page>
      {/* One breadcrumb rule across every internal page (UI/UX committee K9). */}
      <Breadcrumbs items={[
        { name: nav("home"), href: getLocalizedPath(locale, "") },
        { name: ui("title") }
      ]} />
      {/* The hero carries its own compact rhythm and the jump index, so the
          old hero rule + section padding stack is gone: the first condition
          starts one row's padding below the hero. */}
      <section className="content-hero conditions-hero" aria-labelledby="conditions-title">
        <div className="site-container conditions-hero__grid">
          <div className="conditions-hero__intro">
            <p className="eyebrow">{ui("eyebrow")}</p>
            <h1 id="conditions-title">{ui("title")}</h1>
            <p className="content-hero__description">{ui("description")}</p>
            <ConditionReviewLine locale={locale} />
          </div>
          <nav aria-label={ui("indexLabel")} className="conditions-hero__index">
            <ol>
              {listing.map((condition) => (
                <li key={condition.slug}>
                  <a href={`#${condition.slug}`}>{condition.title}</a>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </section>

      {/* Each entry repeats the condition's own paragraph, so the hub reads
          completely while the linked heading still opens the condition page. */}
      <section className="conditions-index" aria-label={ui("title")}>
        <noscript>
          <style>{`
            .condition-collapsible__clamp {
              display: block !important;
              -webkit-line-clamp: none !important;
              line-clamp: none !important;
              overflow: visible !important;
            }
            .condition-collapsible__toggle {
              display: none !important;
            }
          `}</style>
        </noscript>
        <div className="site-container">
          <ol className="condition-index">
            {listing.map((condition) => (
              <li className="condition-index__item" id={condition.slug} key={condition.slug}>
                <div className="condition-row__lead">
                  <h2 className="condition-index__title">
                    <Link href={getLocalizedPath(locale, `/conditions/${condition.slug}`)}>
                      {condition.title}
                      {condition.subtitle ? <span className="condition-title__subtitle">{condition.subtitle}</span> : null}
                    </Link>
                  </h2>
                  {condition.listingImage ? (
                    <ConditionMediaView
                      locale={locale}
                      media={condition.listingImage}
                      playLabel={ui("playVideo", { title: condition.title })}
                    />
                  ) : null}
                </div>
                <div className="condition-row__content">
                  {condition.urgentLead ? (
                    <EmergencyNotice body={condition.urgentLead} label={ui("emergencyTitle")} />
                  ) : null}
                  <ConditionCollapsible
                    maxLines={5}
                    readMore={ui("readMore")}
                    safety={<ConditionSafetyBody text={condition.body} />}
                    showLess={ui("showLess")}
                  >
                    <ConditionClampedBody text={condition.body} />
                  </ConditionCollapsible>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <ConditionMedicalDisclaimer locale={locale} />

      <JsonLd value={buildBreadcrumbJsonLd(locale, [{ name: ui("title"), pathname: "/conditions" }])} />
    </main>
  );
}
