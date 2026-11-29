// Generated /feed.xml: RSS 2.0 of the published field notes, newest first, one item per post with its
// meta description. Items link relative paths; with trailingSlash: false they resolve to the extensionless
// post URLs (no trailing slash), and the channel <link> is the site root.
import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { getPosts, latest, postHref } from "../lib/posts";

export const GET: APIRoute = async (context) => {
  const posts = await getPosts();
  const title = `${site.name} — Field Notes`;
  const editor = `${site.contacts.email} (${site.name})`;
  // The channel's content last changed when its most recently written or edited post did.
  const lastChange = latest(
    posts.map((post) => post.data.updated ?? post.data.date),
  );

  return rss({
    title,
    description:
      "Essays on philosophy, AI, physics, and cosmology. Working drafts of ideas I'm still figuring out.",
    site: site.origin,
    trailingSlash: false,
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: [
      `<atom:link href="${site.origin}/feed.xml" rel="self" type="application/rss+xml"/>`,
      "<language>en</language>",
      `<lastBuildDate>${new Date(lastChange).toUTCString()}</lastBuildDate>`,
      `<managingEditor>${editor}</managingEditor>`,
      `<webMaster>${editor}</webMaster>`,
      `<generator>${context.generator}</generator>`,
      `<image><url>${site.origin}${site.ogImage}</url><title>${title}</title><link>${site.origin}/field-notes/</link><width>1200</width><height>630</height></image>`,
    ].join(""),
    items: posts.map((post) => ({
      title: post.data.title,
      link: postHref(post),
      pubDate: new Date(post.data.date),
      description: post.data.description,
      categories: post.data.tags,
      author: editor,
    })),
  });
};
