// Generated /llms.txt (https://llmstxt.org/): a Markdown index of the site for LLMs, built from site.ts,
// simulations.ts, and the field-notes collection (each post's `summary`).
import type { APIRoute } from "astro";
import { careerYears, site } from "../data/site";
import { simHref, simulations } from "../data/simulations";
import { cap, lede, ventureEntries } from "../lib/entity";
import { getPosts, postHref } from "../lib/posts";

export const GET: APIRoute = async () => {
  const posts = await getPosts();

  const text = `# ${site.name}

> ${lede}
> I build things worth making, and wonder about things worth knowing.

Personal site at ${site.origin}: a portfolio of software, AI, and things made at the bench,
live physics simulations, and field notes on philosophy, AI, physics, and cosmology.
Based in ${site.location.full}.

The site has three main sections: live interactive simulations, field notes (essays),
and about (work, career, and a shell you can type into). Pages are static HTML built
from Markdown with Astro; the simulations and the /about shell are hand-written
JavaScript.

## About

- [Home](${site.origin}/): a live simulation and the doors to work, simulations, and field notes
- [About](${site.origin}/about): ${lede} A shell you can type into, work, career, and calibrated guesses.
- [Contact](mailto:${site.contacts.email})
- [GitHub](${site.profiles.github})
- [LinkedIn](${site.profiles.linkedin})

## Work

Software and AI, on [/about](${site.origin}/about#work).

${ventureEntries.map((entry) => `- [${entry.name}](${entry.story === undefined ? entry.url : `${site.origin}/work/${entry.story}`}): ${entry.relation === "co-founder" ? "co-founded" : "founded"} ${entry.start}. ${entry.blurb} Site: ${entry.url}`).join("\n")}
${site.projects.filter((project) => project.kind === "software").map((project) => `- ${project.name} (side project, ${project.year}): ${project.summary}`).join("\n")}

## Making

CAD, 3D printing and AI, on [/about](${site.origin}/about#making).

${site.projects.filter((project) => project.kind === "making").map((project) => `- ${project.name} (${project.year}): ${project.summary}`).join("\n")}

## Field notes (essays)

Long-form writing on philosophy, AI, physics, and cosmology. Each essay is a
working draft of an idea I'm still figuring out, not a finished position.

${posts.map((post) => `- [${post.data.title}](${site.origin}${postHref(post)}): ${post.data.summary} (${post.data.date.slice(0, 7)}, ${post.data.tags.join(", ")}) · [markdown](${site.origin}${postHref(post)}.md)`).join("\n")}

## Simulations

Live, interactive renderings of physics and math equations. Drag the sliders;
the math reacts. Each page has the equation, the physical story, and the moment
it broke my brain the first time I met it.

${simulations.map((sim) => `- [${sim.title}](${site.origin}${simHref(sim.slug)}): ${sim.description}`).join("\n")}

## Calibrated guesses (held loosely, revised often)

${site.beliefs.map((belief) => `- **${belief.title}**: ${belief.body}`).join("\n")}

## Career

Work history, newest first.

${site.career.map((entry) => `- ${entry.name}: ${entry === site.employer ? site.jobTitle : cap(entry.role)}, ${careerYears(entry)}. ${entry.blurb}`).join("\n")}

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
