"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";

import type { Locale } from "@/content/site";

import { Logo, logoNameFor } from "@/components/site/Logo";

export type HeaderNavigationItem = Readonly<{
  id: string;
  href: string;
  label: string;
  isPrimaryAction?: boolean;
}>;

type HeaderProps = Readonly<{
  locale: Locale;
  homeLabel: string;
  navigation: readonly HeaderNavigationItem[];
  languageSwitcher: React.ReactNode;
  menuLabel: string;
  closeMenuLabel: string;
  navigationLabel: string;
}>;

export function Header({
  locale,
  homeLabel,
  navigation,
  languageSwitcher,
  menuLabel,
  closeMenuLabel,
  navigationLabel,
}: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen((prev) => {
          if (prev) {
            menuButtonRef.current?.focus();
            return false;
          }
          return prev;
        });
        return;
      }

      // While the menu is open, Tab cycles inside the header instead of
      // dropping focus behind the panel (UI/UX committee M5).
      if (event.key !== "Tab" || !isOpen) return;
      const root = headerRef.current;
      if (!root) return;
      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
      ).filter((element) => element.offsetParent !== null);
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      const active = document.activeElement;
      if (!(active instanceof HTMLElement) || !root.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }
      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, [isOpen]);

  // The mobile action bar steps aside while the menu owns the screen.
  useEffect(() => {
    document.body.classList.toggle("site-nav-open", isOpen);
    return () => document.body.classList.remove("site-nav-open");
  }, [isOpen]);

  useEffect(() => {
    let previousY = window.scrollY;
    let frame = 0;

    const handleScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const currentY = window.scrollY;
        const movement = currentY - previousY;
        previousY = currentY;

        if (
          currentY < 72 ||
          isOpen ||
          headerRef.current?.contains(document.activeElement)
        ) {
          setIsHidden(false);
        } else if (movement > 4) {
          setIsHidden(true);
        } else if (movement < -4) {
          setIsHidden(false);
        }
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [isOpen]);

  const homeHref = `/${locale}`;
  // The approved AGGOUR wordmark stays English in every locale (D-065).
  const wordmark = logoNameFor(locale);

  return (
    <header className={`site-header${isHidden ? " site-header--hidden" : ""}`} ref={headerRef}>
      <div className="site-container site-header__inner">
        <Link
          className="brand"
          href={homeHref}
          // Mirrors the visible wordmark, so the accessible name contains exactly
          // what is on screen; it also survives the wordmark being dropped on
          // narrow screens.
          aria-label={`${homeLabel} - ${wordmark}`}
          onClick={() => setIsOpen(false)}
        >
          <Logo name={wordmark} preload tone="color" variant="horizontal" />
        </Link>

        <nav
          aria-label={navigationLabel}
          className={`site-header__nav${isOpen ? " site-header__nav--open" : ""}`}
          id="primary-navigation"
        >
          <ul>
            {navigation.map((item, index) => {
              const isRoot = item.href === `/${locale}`;
              const isActive = isRoot ? pathname === item.href : pathname.startsWith(item.href);
              const linkClasses = [
                isActive ? "is-active" : "",
                item.isPrimaryAction ? "button button--primary site-header__nav-cta" : ""
              ].filter(Boolean).join(" ");
              
              return (
                <li key={item.id} className={item.isPrimaryAction ? "site-header__nav-item--cta" : ""}>
                  <Link 
                    ref={index === 0 ? firstLinkRef : undefined}
                    href={item.href} 
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive && !item.isPrimaryAction ? "page" : undefined}
                    className={linkClasses}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="site-header__tools">
          {languageSwitcher}
          <button
            ref={menuButtonRef}
            aria-controls="primary-navigation"
            aria-expanded={isOpen}
            className="menu-toggle"
            type="button"
            onClick={() => {
              setIsOpen((prev) => {
                if (!prev) {
                  setTimeout(() => firstLinkRef.current?.focus(), 50);
                  return true;
                }
                return false;
              });
            }}
          >
            <span className="sr-only">{isOpen ? closeMenuLabel : menuLabel}</span>
            <span aria-hidden="true" className="menu-toggle__lines" />
          </button>
        </div>
      </div>
    </header>
  );
}
