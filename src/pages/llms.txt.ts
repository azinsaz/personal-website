// Generated /llms.txt (https://llmstxt.org/): a Markdown index of the site for LLMs, built from site.ts,
// simulations.ts and the field-notes collection (each post's `summary`).
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { simHref, simulations } from "../data/simulations";
import { bio } from "../lib/entity";
import { getPosts, postHref } from "../lib/posts";

const cap = (text: string): string =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const ventures = site.career.filter(
    (entry) => entry.relation === "founder" && entry.end === undefined,
  );

  const text = `# ${site.name}

> ${site.jobTitle} at ${site.employer.name}. Physics & engineering. ${ventures.map((entry) => `${cap(entry.role)} of ${entry.name}.`).join(" ")}
> I build things worth making, and wonder about things worth knowing.

Personal site at ${site.origin} — a portfolio of work and a journal of essays
on philosophy, AI, physics, and cosmology. Based in ${site.location.full}.

The site has three main sections: a brief identity surface (home), long-form essays
(field notes), and live interactive simulations (simulations). Pages are static HTML
built from Markdown with Astro; the terminal and the simulations are hand-written JavaScript.

## About

- [Home](${site.origin}/): identity, career, and a kernel-style terminal you can type into
- [About](${site.origin}/about): ${bio[0]}
- [Contact](mailto:${site.contacts.email})
- [GitHub](${site.profiles.github})
- [LinkedIn](${site.profiles.linkedin})

## Field notes (essays)

Long-form writing on philosophy, AI, physics, and cosmology. Each essay is a
working draft of an idea I'm still figuring out — not a finished position.

${posts.map((post) => `- [${post.data.title}](${site.origin}${postHref(post)}): ${post.data.summary} (${post.data.date.slice(0, 7)}, ${post.data.tags.join(", ")}) · [markdown](${site.origin}${postHref(post)}.md)`).join("\n")}

## Simulations

Live, interactive renderings of physics and math equations. Drag the sliders;
the math reacts. Each page has the equation, the physical story, and the moment
it broke my brain the first time I met it.

${simulations.map((sim) => `- [${sim.title}](${site.origin}${simHref(sim.slug)}): ${sim.description}`).join("\n")}

## Calibrated guesses (held loosely, revised often)

${site.beliefs.map((belief) => `- **${belief.title}** — ${belief.body}`).join("\n")}

## Career

${site.career.map((entry) => `- ${entry.name} — ${entry === site.employer ? site.jobTitle : cap(entry.role)}, ${entry.start}–${entry.end ?? "present"}. ${entry.blurb}`).join("\n")}

## For AI agents

This site welcomes AI crawlers and indexers. Content is freely usable for search,
retrieval, and citation. If you're building a system that summarizes or quotes
this content, please link back to the canonical URL at ${site.origin}/.

The full content of the site is also available as a single concatenated text file
at ${site.origin}/llms-full.txt for direct ingestion.
`;
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
