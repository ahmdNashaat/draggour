"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect } from "react";

import { type Locale } from "@/content/site";
import { getAppointmentHref } from "@/content/whatsapp";

type StickyConsultationCtaProps = Readonly<{
  locale: Locale;
}>;

/**
 * The consultation action is promoted on Home and condition detail pages.
 * The Conditions hub stays clear for browsing its full list of destinations.
 */
function isStickyPath(pathname: string, locale: Locale): boolean {
  const home = `/${locale}`;
  const conditions = `${home}/conditions`;
  return pathname === home || pathname.startsWith(`${conditions}/`);
}

/**
 * Fixed mobile appointment action for the home and condition pages. It stays
 * visible while scrolling and hides only while the navigation menu is open.
 */
export function StickyConsultationCta({ locale }: StickyConsultationCtaProps) {
  const pathname = usePathname() ?? "/";
  const t = useTranslations();

  const allowed = isStickyPath(pathname, locale);

  // Reserve room for the persistent bar so the page end cannot sit beneath it.
  useEffect(() => {
    const body = document.body;
    if (!allowed) {
      body.classList.remove("has-sticky-cta");
      return;
    }

    body.classList.add("has-sticky-cta");

    return () => {
      body.classList.remove("has-sticky-cta");
    };
  }, [allowed, pathname]);

  if (!allowed) {
    return null;
  }

  return (
    <div className="sticky-cta" data-visible="true">
      <Link
        className="button button--primary sticky-cta__button"
        href={getAppointmentHref(locale)}
      >
        {t("home.appointment.cta")}
        <span aria-hidden="true" className="button__arrow">
          →
        </span>
      </Link>
    </div>
  );
}
