// Generated /llms-full.txt: an About section from site.ts, then every published field note, newest first,
// as its Markdown source (lede as a blockquote, then the body) for direct LLM ingestion.
import type { APIRoute } from "astro";
import { careerYears, site } from "../data/site";
import { getPosts, monthLabel, postHref } from "../lib/posts";

const cap = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const ventures = site.career.filter(
    (entry) => entry.relation === "founder" && entry.end === undefined,
  );
  const past = site.career.filter((entry) => entry.end !== undefined);
  const about = [
    `${site.name} is a physics-and-engineering builder based in ${site.location.full}.`,
    `${site.jobTitle} at ${site.employer.name}. ${site.employer.blurb}`,
    ...ventures.map(
      (entry) => `${cap(entry.role)} of ${entry.name}. ${entry.blurb}`,
    ),
    ...(past.length === 0
      ? []
      : [
          `Previously ${new Intl.ListFormat("en").format(past.map((entry) => `${entry.role} at ${entry.name} (${careerYears(entry)})`))}.`,
        ]),
  ];
  const essays = posts.map((post) => {
    const { data } = post;
    if (post.body === undefined)
      throw new Error(`${post.id}: body was not retained`);
    const tags = data.tags.map((tag) => `#${tag}`).join(" ");
    return `# ${data.shortTitle ?? data.title}

**Published:** ${monthLabel(data.date)} · **${data.tags.length === 1 ? "Tag" : "Tags"}:** ${tags} · **URL:** ${site.origin}${postHref(post)}

> ${data.lede}

${post.body.trim()}`;
  });

  const text = `# ${site.name} — Full Content Archive

> Concatenated content of ${new URL(site.origin).host} — every published essay,
> formatted as plain markdown for direct LLM ingestion.
>
> Canonical site: ${site.origin}/
> Author: ${site.name}

---

## About

${about.join("\n")}

Trained in physics and engineering, working at the intersection of AI systems,
quantitative modelling, and the philosophical questions that come with both.

---

# Field notes

Working drafts of ideas I'm still figuring out — essays on philosophy, AI,
physics, and cosmology. Listed newest first.

---

${essays.join("\n\n---\n\n")}
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
