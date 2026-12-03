// Frontmatter schema for field notes (PRD-02 §3). Body rules (raw HTML, employer clearance, slugs,
// future dates, related links) are enforced in src/lib/posts.ts.
import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { simulations } from "./data/simulations";

const TAGS = [
  "ai",
  "engineering",
  "physics",
  "philosophy",
  "cosmology",
] as const;

export const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Quoted in YAML ("2026-04-01" or "2026-12-03T09:00:00-08:00"): unquoted YAML dates parse to Date objects and fail here.
const isoDate = z.union([z.iso.date(), z.iso.datetime({ offset: true })]);
const slug = z.string().regex(SLUG, "must be a kebab-case slug");
const unique = (values: readonly string[]): boolean =>
  new Set(values).size === values.length;
// Plain text that scripts also insert into HTML (terminal, ⌘K palette): no markup characters.
const text = z
  .string()
  .refine((value) => !/[<>]/.test(value), "must not contain < or >");

const fieldNotes = defineCollection({
  // The id is the file name as written, so posts.ts can reject a non-kebab-case slug instead of silently slugifying it.
  loader: glob({
    pattern: "*.md",
    base: "src/content/field-notes",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z
    .strictObject({
      title: text.min(1).max(70),
      // h1 when the full title is too long for it.
      shortTitle: text.min(1).optional(),
      // Label in the neighbours' prev/next links ("next: game theory →").
      navLabel: text.min(1),
      // Meta, Open Graph and feed description.
      description: text.min(110).max(160),
      // 1–2 sentences for cards and llms.txt.
      summary: text.min(1),
      lede: z.string().min(1),
      date: isoDate,
      // Only on substantive edits.
      updated: isoDate.optional(),
      status: z.enum(["draft", "published"]),
      // The first tag is the primary one, shown where a list has room for a single tag.
      tags: z
        .tuple([z.enum(TAGS)], z.enum(TAGS))
        .refine(unique, "tags must be unique"),
      // Humans only, never an AI byline.
      author: z.literal("Ali Zinsaz"),
      reviewed_by: z.string().min(1).optional(),
      reviewed_at: z.iso.date().optional(),
      ai_assistance: z.enum(["none", "editing", "drafting"]),
      // Must be true when the post mentions the employer (site.employer in src/data/site.ts).
      employer_cleared: z.boolean().default(false),
      // Slugs of other field notes, then of src/data/simulations.ts: the post's Related block, in this order.
      related: z.array(slug).default([]).refine(unique, "related must be unique"),
      sims: z
        .array(z.enum(simulations.map((sim) => sim.slug)))
        .default([])
        .refine(unique, "sims must be unique"),
      // JSON-LD `mentions`.
      mentions: z
        .array(
          z.strictObject({
            type: z.enum(["Person", "Thing"]),
            name: z.string().min(1),
            sameAs: z.url(),
          }),
        )
        .default([]),
      // Site-absolute path; the default OG image otherwise.
      og_image: z
        .string()
        .regex(/^\/\S+$/, "must be a site-absolute path")
        .optional(),
      // Only if the post was first published elsewhere: the https URL of the original.
      canonical: z
        .url({ protocol: /^https$/, error: "must be an https URL" })
        .optional(),
    })
    .superRefine((data, ctx) => {
      if (
        data.updated !== undefined &&
        Date.parse(data.updated) < Date.parse(data.date)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["updated"],
          message: `updated (${data.updated}) is before date (${data.date})`,
        });
      }
      // Calendar days: reviewed_at is a date; `date` may carry a time and offset, and its first 10 chars are the author's local day.
      if (
        data.reviewed_at !== undefined &&
        data.reviewed_at < data.date.slice(0, 10)
      ) {
        ctx.addIssue({
          code: "custom",
          path: ["reviewed_at"],
          message: `reviewed_at (${data.reviewed_at}) is before date (${data.date})`,
        });
      }
      if (data.status === "published") {
        for (const field of ["reviewed_by", "reviewed_at"] as const) {
          if (data[field] === undefined) {
            ctx.addIssue({
              code: "custom",
              path: [field],
              message: `${field} is required when status is published`,
            });
          }
        }
      }
    }),
});

// Work and making (/work/<slug>, /making/<slug>): only what can be said now. Body rules (raw HTML, employer, slugs,
// related note) are enforced in src/lib/work.ts.
const https = z.url({ protocol: /^https$/, error: "must be an https URL" });
const work = defineCollection({
  loader: glob({
    pattern: "*.md",
    base: "src/content/work",
    generateId: ({ entry }) => entry.replace(/\.md$/, ""),
  }),
  schema: z.strictObject({
    title: text.min(1).max(70),
    // Card text and the page lede.
    summary: text.min(1),
    // Meta and Open Graph description.
    description: text.min(50).max(160),
    // software: /work/ · making: /making/ (CAD and 3D printing).
    kind: z.enum(["software", "making"]),
    // Same draft/published pattern as field notes, without the review fields or the rate limit.
    status: z.enum(["draft", "published"]),
    // Position in its list, ascending.
    order: z.number().int(),
    // Year it started, when known.
    year: z.number().int().optional(),
    // Last content change: the sitemap lastmod.
    updated: isoDate,
    // True while the story or photos are missing: the page says so instead of inventing them.
    placeholder: z.boolean(),
    // Published photos, site-absolute; empty until provided. Never stock images.
    photos: z
      .array(
        z.strictObject({
          src: z.string().regex(/^\/\S+$/, "must be a site-absolute path"),
          alt: text.min(1),
        }),
      )
      .default([]),
    // Visitor-facing links: official sites, public demos.
    links: z.array(z.strictObject({ label: text.min(1), url: https })).default([]),
    // Source repository. Linked only once public: a private repo would 404 or ask visitors to sign in.
    repo: z.strictObject({ url: https, public: z.boolean() }).optional(),
    // A field note that pairs with this entry.
    relatedNote: slug.optional(),
  }),
});

export const collections = { "field-notes": fieldNotes, work };
