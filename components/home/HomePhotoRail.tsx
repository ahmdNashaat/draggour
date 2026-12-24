"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import type { BiographyMoments } from "@/content/biography";
import type { Locale } from "@/content/site";

export function HomePhotoRail({ moments, locale }: Readonly<{ moments: BiographyMoments | undefined; locale: Locale }>) {
  const [selectedPhoto, setSelectedPhoto] = useState<BiographyMoments["moments"][number] | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedPhoto && !dialog.open) dialog.showModal();
    if (!selectedPhoto && dialog.open) dialog.close();
  }, [selectedPhoto]);

  if (!moments || moments.moments.length === 0) return null;

  return (
    <section className="content-section home-photo-rail" aria-label={moments.title}>
      <div className="site-container">
        <div className="home-photo-rail__track">
          {[false, true].map((isDuplicate) => (
            <ul
              aria-hidden={isDuplicate ? true : undefined}
              aria-label={isDuplicate ? undefined : moments.title}
              className="home-photo-rail__group"
              key={String(isDuplicate)}
              role="list"
            >
              {moments.moments.map((moment) => (
                <li key={moment.src}>
                  <button
                    aria-label={isDuplicate ? undefined : moment.alt}
                    className="home-photo-rail__item"
                    tabIndex={isDuplicate ? -1 : undefined}
                    type="button"
                    onClick={() => setSelectedPhoto(moment)}
                  >
                    <Image
                      alt={isDuplicate ? "" : moment.alt}
                      height={moment.height}
                      loading="lazy"
                      sizes="(min-width: 1280px) 30vw, (min-width: 640px) 46vw, 82vw"
                      src={moment.src}
                      style={{ objectFit: moment.height > moment.width ? "contain" : "cover" }}
                      width={moment.width}
                    />
                  </button>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
      <dialog
        aria-label={locale === "ar" ? "عرض الصورة" : "Photo viewer"}
        className="home-photo-lightbox"
        ref={dialogRef}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close();
        }}
        onClose={() => setSelectedPhoto(null)}
      >
        {selectedPhoto ? (
          <div
            className="home-photo-lightbox__content"
            onClick={(event) => {
              if (event.target === event.currentTarget) dialogRef.current?.close();
            }}
          >
            <button
              aria-label={locale === "ar" ? "إغلاق الصورة" : "Close image"}
              className="home-photo-lightbox__close"
              type="button"
              onClick={() => dialogRef.current?.close()}
            >
              <span aria-hidden="true">×</span>
            </button>
            <Image
              alt={selectedPhoto.alt}
              height={selectedPhoto.height}
              priority
              sizes="92vw"
              src={selectedPhoto.src}
              style={{ objectFit: "contain" }}
              width={selectedPhoto.width}
            />
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
