// The site's entity graph, shared by the home page and /about: the Person, the ventures he founded, and the bio.
// Everything derives from src/data/site.ts. The employer and job titles are work history here (worksFor, jobTitle,
// the last bio paragraph), never the lead: `lede` names neither.
import type { Organization, Person } from "schema-dts";
import { careerYears, site, type CareerEntry } from "../data/site";

export const cap = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const personId = `${site.origin}/#person`;

// Ventures still running (founder or co-founder entries with no end). Each is an Organization founded by the Person.
export const ventureEntries: readonly CareerEntry[] = site.career.filter(
  (entry) => entry.relation !== "employment" && entry.end === undefined,
);
const past = site.career.filter((entry) => entry.end !== undefined);
const { employer } = site;

// The /about lede, the Person description and the llms.txt summary: it names no employer and no title.
export const lede = `${site.name} is based in ${site.location.city}. He works in software and AI engineering, builds things after hours, and writes about physics and philosophy.`;

// Short bio, third person: the /about copy and the About of llms.txt and llms-full.txt. The lede leads; the employer
// comes last, as work history.
export const bio: readonly string[] = [
  lede,
  ventureEntries
    .map(
      (entry) =>
        `He ${entry.relation === "co-founder" ? "co-founded" : "founded"} ${entry.name} in ${entry.start}. ${entry.blurb}`,
    )
    .join(" "),
  `${cap(employer.role)} at ${employer.name} since ${employer.start}. ${employer.blurb} Previously ${new Intl.ListFormat("en").format(past.map((entry) => `${entry.role} at ${entry.name} (${careerYears(entry)})`))}.`,
];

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
  description: lede,
  // Structured work history: the current role and employer.
  jobTitle: site.jobTitle,
  email: site.contacts.email,
  homeLocation: { "@type": "Place", name: site.location.full },
  // Current employment only. The ventures are founded, not worked for; past employers are career history.
  worksFor: {
    "@type": "Organization",
    name: employer.name,
    url: employer.url,
  },
  knowsAbout: site.knowsAbout,
  knowsLanguage: ["en", "fa"],
  sameAs: Object.values(site.profiles),
};
