// Generated /llms-full.txt: the About bio from site.ts, then every published field note, newest first,
// as its Markdown source (lede as a blockquote, then the body) for direct LLM ingestion.
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { bio } from "../lib/entity";
import { getPosts, markdownOf } from "../lib/posts";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const essays = posts.map((post) => markdownOf(post).trimEnd());

  const text = `# ${site.name} — Full Content Archive

> Concatenated content of ${new URL(site.origin).host} — every published essay,
> formatted as plain markdown for direct LLM ingestion.
>
> Canonical site: ${site.origin}/
> Author: ${site.name}

---

## About

${bio.join("\n")}

Trained in physics and engineering, working at the intersection of AI systems,
quantitative modelling, and the philosophical questions that come with both.
Full profile: ${site.origin}/about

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
