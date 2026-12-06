import { siteIdentity } from "../../content/site";
import { patientConditions } from "../../content/patient-conditions";

/**
 * Identity assertions allowed in Person JSON-LD. Relationships that are
 * awaiting doctor approval intentionally remain out of this public allowlist.
 */
export const personEntityConfig = {
  canonicalName: siteIdentity.name,
  localizedName: siteIdentity.localizedName,
  professionalTitles: siteIdentity.professionalTitle,
  knowsAbout: ["Interventional Neuroradiology"],
  conditions: patientConditions.map(({ slug, en }) => ({ name: en.title, slug })),
  // Approval pack G3/G4 and source-of-truth §16 gate external identity links.
  // TODO(person-schema): when the final YouTube channel URL replaces the
  // placeholder in content/learning-links.ts, add that exact URL here so the
  // Person JSON-LD `sameAs` carries it. The temporary URL must never land here.
  approvedSameAs: [] as readonly string[],
} as const;

export function buildPersonId(origin: URL): string {
  return new URL("/#person", origin).toString();
}
