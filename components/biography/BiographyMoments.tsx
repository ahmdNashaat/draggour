import { BiographyMomentsRail } from "@/components/biography/BiographyMomentsRail";
import type { Locale } from "@/content/site";
import type { BiographyMoments } from "@/content/biography";

/** The practice-and-teaching photo rail; an absent or empty set renders nothing. */
export function BiographyMoments({ moments, locale, placeholder }: Readonly<{ moments: BiographyMoments | undefined; locale: Locale; placeholder?: boolean }>) {
  if (!moments || moments.moments.length === 0) return null;

  return (
    <section className="content-section bio-moments" aria-labelledby="bio-moments-title">
      <div className="site-container">
        {placeholder ? (
          <p className="bio-moments__placeholder" dir="ltr" lang="en">Placeholder: sample photos and captions, not real content.</p>
        ) : null}
        <h2 id="bio-moments-title">{moments.title}</h2>
        {moments.intro ? <p className="bio-moments__intro">{moments.intro}</p> : null}
        <BiographyMomentsRail locale={locale} moments={moments.moments} title={moments.title} />
      </div>
    </section>
  );
}
