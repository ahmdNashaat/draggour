import { siteIdentity } from "../../content/site";
import { patientConditions } from "../../content/patient-conditions";

/**
 * Exact, doctor-approved external professional profiles for Person JSON-LD.
 * Keep this list aligned with public links rendered in Biography and Contact.
 */
export const personEntityConfig = {
  canonicalName: siteIdentity.name,
  localizedName: siteIdentity.localizedName,
  professionalTitles: siteIdentity.professionalTitle,
  knowsAbout: ["Interventional Neuroradiology"],
  conditions: patientConditions.map(({ slug, en }) => ({ name: en.title, slug })),
  // D-087: include every exact, currently published professional profile.
  // Do not add the pending YouTube destination or author-search results.
  approvedSameAs: [
    "https://www.linkedin.com/in/mohamed-aggour-1414a941",
    "https://orcid.org/0000-0001-5786-7279",
    "https://www.esmint.eu/executive-committee/mohamed-aggour/",
    "https://www.researchgate.net/profile/Mohamed-Aggour",
    "https://www.chc.be/Professionnels/Mohamed-AGGOUR",
    "https://x.com/Aggour",
  ] as const,
} as const;

export function buildPersonId(origin: URL): string {
  return new URL("/#person", origin).toString();
}
