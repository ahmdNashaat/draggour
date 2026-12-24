import Image from "next/image";
import { getTranslations } from "next-intl/server";

import { homeFeaturedMedia } from "@/content/home-featured-media";

export async function HomeFeaturedMedia({ locale }: Readonly<{ locale: "en" | "ar" }>) {
  const t = await getTranslations("home.media");

  return (
    <section className="home-featured-media" aria-labelledby="featured-media-title">
      <div className="site-container">
        <h2 className="home-featured-media__title" id="featured-media-title">
          {t("title")}
        </h2>
        <ul className="home-featured-media__grid">
          {homeFeaturedMedia.map((item) => (
            <li key={item.href}>
              <a className="home-featured-media__card" href={item.href} rel="noopener noreferrer" target="_blank">
                <span className="home-featured-media__image">
                  <Image
                    alt={item.alt[locale]}
                    height={item.height}
                    loading="lazy"
                    sizes="(min-width: 64rem) 31vw, (min-width: 40rem) 46vw, 82vw"
                    src={item.image}
                    width={item.width}
                  />
                </span>
                <span className="home-featured-media__details">
                  <span className="home-featured-media__source">{item.source}</span>
                  <span className="home-featured-media__item-title">{item.title[locale]}</span>
                  <span className="home-featured-media__action">{t("open")}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
