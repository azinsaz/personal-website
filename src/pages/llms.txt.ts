// Generated /llms.txt (https://llmstxt.org/): a Markdown index of the site for LLMs, built from site.ts,
// simulations.ts, and the field-notes (each post's `summary`) and work collections.
import type { APIRoute } from "astro";
import { careerYears, site } from "../data/site";
import { simHref, simulations } from "../data/simulations";
import { cap, lede } from "../lib/entity";
import { getPosts, postHref } from "../lib/posts";
import { getWork, workHref, type WorkEntry } from "../lib/work";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const software = await getWork("software");
  const making = await getWork("making");
  // Repos stay out until public, as on the pages.
  const workLine = (entry: WorkEntry): string =>
    `- [${entry.data.title}](${site.origin}${workHref(entry)}): ${entry.data.summary}${entry.data.links.map((link) => ` · [${link.label}](${link.url})`).join("")}`;

  const text = `# ${site.name}

> ${lede}
> I build things worth making, and wonder about things worth knowing.

Personal site at ${site.origin}: a portfolio of software, AI, and things made at the bench,
live physics simulations, and field notes on philosophy, AI, physics, and cosmology.
Based in ${site.location.full}.

The site has four main sections: work (software and AI, and making: CAD and 3D
printing), live interactive simulations, field notes (essays), and about. Pages are
static HTML built from Markdown with Astro; the simulations and the /about shell are
hand-written JavaScript.

## About

- [Home](${site.origin}/): a live simulation and the doors to work, simulations, and field notes
- [About](${site.origin}/about): ${lede} Career, calibrated guesses, and a shell you can type into.
- [Contact](mailto:${site.contacts.email})
- [GitHub](${site.profiles.github})
- [LinkedIn](${site.profiles.linkedin})

## Work

Software and AI I have made, and the questions that came with them.

${software.map(workLine).join("\n")}

## Making

CAD and prints, often with a model in the loop.

${making.length === 0 ? "No projects published yet; objects and process photos will be added as they exist." : making.map(workLine).join("\n")}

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
