// Field notes as the site sees them: every entry checked against the body rules the schema cannot express,
// drafts dropped from production builds, newest first.
import { getCollection, type CollectionEntry } from "astro:content";
import type { BlogPosting } from "schema-dts";
import { SLUG } from "../content.config";
import { site } from "../data/site";
import { simulations } from "../data/simulations";
import { ogCardProblems, type CardText } from "./images";

export type Post = CollectionEntry<"field-notes">;

// An HTML tag or comment; markdown autolinks (<https://…>, <a@b.c>) do not match.
const RAW_HTML = /<\/?[A-Za-z][A-Za-z0-9-]*(?:\s[^>]*)?\/?>|<!--/;
// Code is the one place markup is legitimate text.
const CODE = /```[\s\S]*?```|`[^`\n]*`/g;
// A site-relative Markdown link or image target ("](/…"), or code, which is left alone.
const SITE_LINK = new RegExp(`(${CODE.source})|\\]\\(/(?!/)`, "g");

export const postHref = (post: Post): string => `/field-notes/${post.id}`;

export async function getPosts(): Promise<Post[]> {
  const all = await getCollection("field-notes");
  const byId = new Map(all.map((post) => [post.id, post]));
  const now = Date.now();
  const errors: string[] = [];
  const employer = new RegExp(`\\b${RegExp.escape(site.employer.name)}\\b`, "i");

  for (const post of all) {
    const { data } = post;
    const where = `src/content/field-notes/${post.id}.md`;
    const published = data.status === "published";
    if (post.body === undefined)
      throw new Error(`${where}: body was not retained`);

    if (!SLUG.test(post.id)) {
      errors.push(
        `${where}: slug "${post.id}" must be kebab-case (rename the file)`,
      );
    }
    if (RAW_HTML.test(post.body.replace(CODE, ""))) {
      errors.push(`${where}: body contains raw HTML; use Markdown only`);
    }
    const prose = [
      data.title,
      data.description,
      data.summary,
      data.lede,
      post.body,
    ].join("\n");
    if (employer.test(prose) && !data.employer_cleared) {
      errors.push(
        `${where}: employer_cleared must be true when the post mentions ${site.employer.name}`,
      );
    }
    if (published) {
      for (const field of ["date", "updated", "reviewed_at"] as const) {
        const value = data[field];
        if (value !== undefined && Date.parse(value) > now) {
          errors.push(
            `${where}: ${field} "${value}" is in the future; a published post cannot be`,
          );
        }
      }
    }
    // The generated share card can only draw what its fonts cover; a post with its own og_image has no generated card.
    if (data.og_image === undefined) {
      for (const problem of ogCardProblems(ogCardOf(post))) {
        errors.push(
          `${where}: share card: ${problem}; set og_image to a 1200×630 PNG in public/images/, or rephrase`,
        );
      }
    }
    // PRD-03: every essay links at least two related pages (essays or simulations) beyond prev/next.
    if (published && data.related.length + data.sims.length < 2) {
      errors.push(
        `${where}: a published post needs at least 2 related field notes or sims (related + sims)`,
      );
    }
    for (const slug of data.related) {
      const target = byId.get(slug);
      if (slug === post.id) {
        errors.push(`${where}: related lists the post itself`);
      } else if (target === undefined) {
        errors.push(`${where}: related "${slug}" is not a field note`);
      } else if (published && target.data.status !== "published") {
        errors.push(
          `${where}: related "${slug}" is a draft; a published post can only relate to published posts`,
        );
      }
    }
  }
  // A note's first sim is embedded under its lede and is that sim's canonical pair; simulations.ts `note` says the
  // same from the sim's side. The two must agree.
  for (const sim of simulations) {
    const note = "note" in sim ? byId.get(sim.note) : undefined;
    if ("note" in sim && note === undefined)
      errors.push(`src/data/simulations.ts: ${sim.slug}'s note "${sim.note}" is not a field note`);
    else if (note !== undefined && note.data.sims[0] !== sim.slug)
      errors.push(
        `src/content/field-notes/${note.id}.md: is ${sim.slug}'s note in simulations.ts, so its first sim must be "${sim.slug}"`,
      );
  }
  for (const post of all) {
    const [first] = post.data.sims;
    const sim = simulations.find((entry) => entry.slug === first);
    if (sim !== undefined && (!("note" in sim) || sim.note !== post.id))
      errors.push(
        `src/content/field-notes/${post.id}.md: its first sim "${first}" is embedded as its pair, so set note: "${post.id}" on ${first} in src/data/simulations.ts`,
      );
  }
  // PRD-02 rate limit: at most 2 published posts in any rolling 7 days, by `date`. Each run of 3 or more posts that
  // fit in 7 days is reported once, by its longest stretch.
  const WEEK_MS = 7 * 24 * 60 * 60 * 1000;
  const byDate = all
    .filter((post) => post.data.status === "published")
    .toSorted((a, b) => Date.parse(a.data.date) - Date.parse(b.data.date));
  let reportedUntil = -1;
  for (const [i, first] of byDate.entries()) {
    const start = Date.parse(first.data.date);
    const end = byDate.findLastIndex(
      (post) => Date.parse(post.data.date) - start < WEEK_MS,
    );
    if (end - i + 1 > 2 && end > reportedUntil) {
      const names = byDate
        .slice(i, end + 1)
        .map((post) => `src/content/field-notes/${post.id}.md (${post.data.date})`);
      errors.push(
        `rate limit: at most 2 published posts in any 7 days, but ${names.length} fall within 7 days: ${names.join(", ")}`,
      );
      reportedUntil = end;
    }
  }
  if (errors.length > 0) {
    throw new Error(
      `field notes failed validation:\n${errors.map((e) => `  - ${e}`).join("\n")}`,
    );
  }

  const visible = import.meta.env.PROD
    ? all.filter((post) => post.data.status === "published")
    : all;
  return visible.toSorted(
    (a, b) => Date.parse(b.data.date) - Date.parse(a.data.date),
  );
}

// "2026-04-01" or "2026-04-01T09:00:00-08:00" → "2026.04", the author's local year and month.
export const monthLabel = (date: string): string =>
  date.slice(0, 7).replace("-", ".");

// "2026-04-01" or "2026-04-01T09:00:00-08:00" → "2026.04.01", the author's local day.
export const dayLabel = (date: string): string =>
  date.slice(0, 10).replaceAll("-", ".");

// Site path of the post's 1200×630 share card: its og_image, else the card src/pages/og/[slug].png.ts generates.
export const ogImageOf = (post: Post): string =>
  post.data.og_image ?? `/og/${post.id}.png`;

// The text of a post's generated share card.
export const ogCardOf = (post: Post): CardText => ({
  title: post.data.title,
  date: dayLabel(post.data.date),
  tags: post.data.tags,
  author: site.name,
  host: new URL(site.origin).host,
  path: "/field-notes",
});

// The latest of ISO dates or datetimes, returned as written. An empty list throws, so a page with nothing
// to date it by fails the build instead of getting a made-up date.
export const latest = (dates: readonly string[]): string => {
  const [first, ...rest] = dates;
  if (first === undefined) throw new Error("latest(): no dates given");
  return rest.reduce((a, b) => (Date.parse(b) > Date.parse(a) ? b : a), first);
};

// The body as HTML: the content layer renders the Markdown when it syncs.
export const bodyHtml = (post: Post): string => {
  if (post.rendered === undefined)
    throw new Error(`src/content/field-notes/${post.id}.md: no rendered HTML`);
  return post.rendered.html;
};

// The site's Person, whose full node is on the home page, as a post's author and publisher.
export const author = {
  "@type": "Person",
  "@id": `${site.origin}/#person`,
  name: site.name,
  url: `${site.origin}/`,
} as const;

// The BlogPosting fields a post's page and the /field-notes/ Blog's blogPost list share. The @id joins a list
// entry to the full node on the post's page.
export const blogPostingOf = (post: Post) => {
  const url = `${site.origin}${postHref(post)}`;
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    headline: post.data.title,
    url,
    datePublished: post.data.date,
    dateModified: post.data.updated ?? post.data.date,
    author,
    publisher: author,
    image: `${site.origin}${ogImageOf(post)}`,
  } as const satisfies BlogPosting;
};

// The visible AI-disclosure line (PRD-02), on the post page and in its Markdown; none when ai_assistance is "none".
export const disclosureOf = (post: Post): string | undefined => {
  const { ai_assistance, author } = post.data;
  if (ai_assistance === "none") return undefined;
  return ai_assistance === "editing"
    ? `Edited with AI assistance; written and reviewed by ${author}.`
    : `Drafted with AI assistance; edited and reviewed by ${author}.`;
};

// The post as Markdown for LLM ingestion: heading, one metadata line, the lede as a blockquote, the body with
// site-relative links made absolute (it is read away from the site), then the AI-disclosure line if any.
// The per-post /field-notes/<slug>.md and each entry of /llms-full.txt are this text.
export const markdownOf = (post: Post): string => {
  const { data } = post;
  if (post.body === undefined)
    throw new Error(`${post.id}: body was not retained`);
  const tags = data.tags.map((tag) => `#${tag}`).join(" ");
  const body = post.body
    .trim()
    .replace(SITE_LINK, (_, code: string | undefined) => code ?? `](${site.origin}/`);
  const disclosure = disclosureOf(post);
  return `# ${data.shortTitle ?? data.title}

**Author:** ${data.author} · **Published:** ${monthLabel(data.date)} · **${data.tags.length === 1 ? "Tag" : "Tags"}:** ${tags} · **URL:** ${site.origin}${postHref(post)}

> ${data.lede}

${body}
${disclosure === undefined ? "" : `\n_${disclosure}_\n`}`;
};
