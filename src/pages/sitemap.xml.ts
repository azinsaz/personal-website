// Generated /sitemap.xml: every page but the 404 and posts canonical elsewhere, each with the date its content
// last changed.
// A post: updated ?? date. A simulation or work entry: its `updated`. An index: its newest child (work and making:
// or their own copy, if later). Home: the later of site.updated and the newest post. scripts/check-dist.ts checks the <loc> set equals the built pages it expects.
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { simHref, simulations } from "../data/simulations";
import { getPosts, latest, postHref } from "../lib/posts";
import { getWork, shelfUpdated, workHref } from "../lib/work";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const software = await getWork("software");
  const making = await getWork("making");
  // A post first published elsewhere (canonical on another site) belongs in that site's sitemap, not here.
  const postEntries = posts
    .filter(
      (post) =>
        post.data.canonical === undefined ||
        new URL(post.data.canonical).origin === site.origin,
    )
    .map((post) => ({
      path: postHref(post),
      lastmod: post.data.updated ?? post.data.date,
    }));
  const simEntries = simulations.map((sim) => ({
    path: simHref(sim.slug),
    lastmod: sim.updated,
  }));
  // The indexes list every post, so every post dates them.
  const postDates = posts.map((post) => post.data.updated ?? post.data.date);
  const entries = [
    { path: "/", lastmod: latest([site.updated, ...postDates]) },
    { path: "/field-notes/", lastmod: latest(postDates) },
    {
      path: "/simulations/",
      lastmod: latest(simEntries.map((entry) => entry.lastmod)),
    },
    { path: "/about", lastmod: site.updated },
    { path: "/work/", lastmod: shelfUpdated("software", software) },
    { path: "/making/", lastmod: shelfUpdated("making", making) },
    ...postEntries,
    ...simEntries,
    ...[...software, ...making].map((entry) => ({
      path: workHref(entry),
      lastmod: entry.data.updated,
    })),
  ];

  const urls = entries.map(
    (entry) =>
      `  <url>\n    <loc>${site.origin}${entry.path}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n  </url>\n`,
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("")}</urlset>\n`,
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
