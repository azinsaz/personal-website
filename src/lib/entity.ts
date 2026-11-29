// The site's entity graph, shared by the home page and /about: the Person, the ventures he founded, and the bio.
// Everything derives from src/data/site.ts.
import type { Organization, Person } from "schema-dts";
import { careerYears, site, type CareerEntry } from "../data/site";

export const cap = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const personId = `${site.origin}/#person`;
const role = `${site.jobTitle} at ${site.employer.name}`;

// Ventures still running (founder entries with no end). Each is an Organization founded by the Person.
const ventureEntries: readonly CareerEntry[] = site.career.filter(
  (entry) => entry.relation === "founder" && entry.end === undefined,
);
// The ventures in one phrase for descriptions: "co-founder & CTO of ProPilot, founder & CEO of Eigen FinTech".
export const venturesPhrase = ventureEntries
  .map((entry) => `${entry.role} of ${entry.name}`)
  .join(", ");
// Shorter, each role's first title only ("co-founder of ProPilot, founder of Eigen FinTech"): for the home meta
// description, which check-dist holds to 160 characters.
export const venturesShortPhrase = ventureEntries
  .map((entry) => `${entry.role.replace(/ & .*$/, "")} of ${entry.name}`)
  .join(", ");
const past = site.career.filter((entry) => entry.end !== undefined);

export const ventures: Organization[] = ventureEntries.map((entry) => ({
  "@type": "Organization",
  "@id": `${site.origin}/#${entry.name.toLowerCase().replace(/\s+/g, "-")}`,
  name: entry.name,
  url: entry.url,
  description: entry.blurb,
  founder: { "@id": personId },
}));

export const person: Person = {
  "@type": "Person",
  "@id": personId,
  name: site.name,
  givenName: site.givenName,
  familyName: site.familyName,
  url: `${site.origin}/`,
  // Only once there is a real headshot; the text-only share card is not a picture of the person.
  ...(site.headshot === undefined
    ? {}
    : { image: new URL(site.headshot.src, site.origin).href }),
  description: `${role}, based in ${site.location.city}. Physics-and-engineering builder; ${venturesPhrase}. Writes essays on philosophy, AI, physics, and cosmology.`,
  jobTitle: site.jobTitle,
  email: site.contacts.email,
  homeLocation: { "@type": "Place", name: site.location.full },
  // Current employment only. The ventures are founded, not worked for; past employers are career history.
  worksFor: {
    "@type": "Organization",
    name: site.employer.name,
    url: site.employer.url,
  },
  knowsAbout: site.knowsAbout,
  knowsLanguage: ["en", "fa"],
  sameAs: [
    site.profiles.github,
    site.profiles.gitlab,
    site.profiles.x,
    site.profiles.linkedin,
    site.profiles.instagram,
  ],
};

// Short bio, third person: the /about copy and the About of llms.txt and llms-full.txt.
export const bio: readonly string[] = [
  `${site.name} is a physics-and-engineering builder based in ${site.location.full}. ${role}. ${site.employer.blurb}`,
  ventureEntries
    .map((entry) => `${cap(entry.role)} of ${entry.name}. ${entry.blurb}`)
    .join(" "),
  `Previously ${new Intl.ListFormat("en").format(past.map((entry) => `${entry.role} at ${entry.name} (${careerYears(entry)})`))}. Writes essays on philosophy, AI, physics, and cosmology.`,
];
