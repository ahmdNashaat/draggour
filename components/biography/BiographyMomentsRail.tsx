"use client";

import Image from "next/image";
import { useRef } from "react";

import type { BiographyMoment } from "@/content/biography";
import type { Locale } from "@/content/site";

const IMAGE_SIZES = "(min-width: 1280px) 30vw, (min-width: 640px) 46vw, 84vw";

export function BiographyMomentsRail({
  locale,
  moments,
  title,
}: Readonly<{ locale: Locale; moments: readonly BiographyMoment[]; title: string }>) {
  const railRef = useRef<HTMLUListElement>(null);
  const isArabic = locale === "ar";

  function moveRail(direction: -1 | 1) {
    const rail = railRef.current;
    if (!rail) return;

    const distance = rail.clientWidth * 0.82;
    rail.scrollBy({
      left: direction * distance * (isArabic ? -1 : 1),
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }

  return (
    <div className="bio-moments__carousel">
      <div className="bio-moments__controls" role="group" aria-label={isArabic ? "التنقل بين الصور" : "Photo gallery controls"}>
        <button className="bio-moments__control" type="button" onClick={() => moveRail(-1)} aria-label={isArabic ? "الصور السابقة" : "Previous photos"}>
          <span aria-hidden="true">{isArabic ? "→" : "←"}</span>
        </button>
        <button className="bio-moments__control" type="button" onClick={() => moveRail(1)} aria-label={isArabic ? "الصور التالية" : "Next photos"}>
          <span aria-hidden="true">{isArabic ? "←" : "→"}</span>
        </button>
      </div>
      <ul
        ref={railRef}
        className="bio-moments__rail"
        dir={isArabic ? "rtl" : "ltr"}
        role="list"
        aria-label={title}
        tabIndex={0}
        data-count={moments.length}
      >
        {moments.map((moment, index) => (
          <li className="bio-moments__slide" key={`${index}-${moment.src}`}>
            <figure className="bio-moment">
              <div className="bio-moment__media">
                <Image
                  alt={moment.alt}
                  height={moment.height}
                  loading="lazy"
                  sizes={IMAGE_SIZES}
                  src={moment.src}
                  style={{ objectFit: moment.height > moment.width ? "contain" : "cover" }}
                  width={moment.width}
                />
              </div>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
