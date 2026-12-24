"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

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
  const [visibility, setVisibility] = useState({ pathname, visible: true });
  const visible = visibility.pathname === pathname ? visibility.visible : true;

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

  // Keep the reading area clear while the visitor scrolls down. Bring the
  // appointment action back when they scroll up, and show it again at the top.
  useEffect(() => {
    if (!allowed) {
      return;
    }

    let previousY = window.scrollY;
    let lastDirectionChangeY = previousY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - previousY;

      if (currentY <= 8) {
        setVisibility({ pathname, visible: true });
        lastDirectionChangeY = currentY;
      } else if (Math.abs(delta) >= 6) {
        const scrollingUp = delta < 0;
        const passedDirectionThreshold = Math.abs(currentY - lastDirectionChangeY) >= 12;

        if (passedDirectionThreshold) {
          setVisibility({ pathname, visible: scrollingUp });
          lastDirectionChangeY = currentY;
        }
      }

      previousY = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [allowed, pathname]);

  if (!allowed) {
    return null;
  }

  return (
    <div className="sticky-cta" data-visible={visible}>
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
