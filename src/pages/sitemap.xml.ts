// Generated /sitemap.xml: every page but the 404, each with the date its content last changed.
// A post: updated ?? date. A simulation: its `updated`. An index: its newest child. Home: the later of
// site.updated and the newest post. scripts/check-dist.ts checks the <loc> set equals the built pages.
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { simHref, simulations } from "../data/simulations";
import { getPosts, postHref } from "../lib/posts";

export const GET: APIRoute = async () => {
  const posts = await getPosts();
  const latest = (dates: readonly string[]): string => {
    const [first, ...rest] = dates;
    if (first === undefined)
      throw new Error("sitemap: an index page has no children to date it by");
    return rest.reduce(
      (a, b) => (Date.parse(b) > Date.parse(a) ? b : a),
      first,
    );
  };
  const postEntries = posts.map((post) => ({
    path: postHref(post),
    lastmod: post.data.updated ?? post.data.date,
  }));
  const simEntries = simulations.map((sim) => ({
    path: simHref(sim.slug),
    lastmod: sim.updated,
  }));
  const postDates = postEntries.map((entry) => entry.lastmod);
  const entries = [
    { path: "/", lastmod: latest([site.updated, ...postDates]) },
    { path: "/field-notes/", lastmod: latest(postDates) },
    {
      path: "/simulations/",
      lastmod: latest(simEntries.map((entry) => entry.lastmod)),
    },
    ...postEntries,
    ...simEntries,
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
