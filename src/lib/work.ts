// Work and making entries as the site sees them: every entry checked against the rules the schema cannot express,
// drafts dropped from production builds, in `order`. Mirrors getPosts in ./posts.ts.
import { getCollection, type CollectionEntry } from "astro:content";
import { SLUG } from "../content.config";
import { site } from "../data/site";
import { getPosts, latest } from "./posts";

export type WorkEntry = CollectionEntry<"work">;
export type Shelf = WorkEntry["data"]["kind"];

// An HTML tag or comment, outside code (as in ./posts.ts).
const RAW_HTML = /<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^>]*)?\/?>|<!--/;
const CODE = /```[\s\S]*?```|`[^`\n]*`/g;

// The URL section of each shelf.
export const shelfPath: Record<Shelf, string> = {
  software: "/work/",
  making: "/making/",
};
export const workHref = (entry: WorkEntry): string =>
  `${shelfPath[entry.data.kind]}${entry.id}`;

// The last change of each index page's own copy (ISO date). Its sitemap lastmod is the later of this and its newest entry.
const INDEX_UPDATED: Record<Shelf, string> = {
  software: "2026-12-02",
  making: "2026-12-02",
};

export async function getWork(kind: Shelf): Promise<WorkEntry[]> {
  const all = await getCollection("work");
  const published = new Set(
    (await getPosts())
      .filter((post) => post.data.status === "published")
      .map((post) => post.id),
  );
  const employer = new RegExp(
    `\\b${RegExp.escape(site.employer.name)}\\b`,
    "i",
  );
  const errors: string[] = [];

  for (const entry of all) {
    const { data } = entry;
    const where = `src/content/work/${entry.id}.md`;
    if (!SLUG.test(entry.id))
      errors.push(
        `${where}: slug "${entry.id}" must be kebab-case (rename the file)`,
      );
    const body = entry.body ?? "";
    if (RAW_HTML.test(body.replace(CODE, "")))
      errors.push(`${where}: body contains raw HTML; use Markdown only`);
    // The day job is work history on /about, not a work card.
    if (
      employer.test(
        [data.title, data.summary, data.description, body].join("\n"),
      )
    )
      errors.push(
        `${where}: mentions ${site.employer.name}; the employer stays in the /about Career list`,
      );
    if (!data.placeholder && body.trim() === "" && data.photos.length === 0)
      errors.push(
        `${where}: placeholder is false but there is no story or photo; keep placeholder: true`,
      );
    if (
      data.relatedNote !== undefined &&
      data.status === "published" &&
      !published.has(data.relatedNote)
    )
      errors.push(
        `${where}: relatedNote "${data.relatedNote}" is not a published field note`,
      );
  }
  if (errors.length > 0)
    throw new Error(
      `work entries failed validation:\n${errors.map((e) => `  - ${e}`).join("\n")}`,
    );

  return all
    .filter((entry) => entry.data.kind === kind)
    .filter(
      (entry) => !import.meta.env.PROD || entry.data.status === "published",
    )
    .toSorted((a, b) => a.data.order - b.data.order);
}

// Sitemap lastmod of a shelf's index page.
export const shelfUpdated = (
  kind: Shelf,
  entries: readonly WorkEntry[],
): string =>
  latest([INDEX_UPDATED[kind], ...entries.map((entry) => entry.data.updated)]);
