// Generated /feed.xml: RSS 2.0 of the published field notes, newest first. Each item has the meta description
// and the whole post (lede, then body) as content:encoded; its link and guid are the post's permalink.
import rss from "@astrojs/rss";
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { bodyHtml, getPosts, latest, postHref } from "../lib/posts";

// Escapes text for XML (customData) and for the HTML of content:encoded.
const escape = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

export const GET: APIRoute = async (context) => {
  const posts = await getPosts();
  const title = `${site.name} — Field Notes`;
  const link = `${site.origin}/field-notes/`;
  const editor = `${site.contacts.email} (${site.name})`;
  // The channel's content last changed when its most recently written or edited post did.
  const lastChange = latest(
    posts.map((post) => post.data.updated ?? post.data.date),
  );

  return rss({
    title,
    description:
      "Essays on philosophy, AI, physics, and cosmology. Working drafts of ideas I'm still figuring out.",
    // The channel <link>. Item links are absolute, so the library keeps them exactly (no trailing slash).
    site: link,
    xmlns: { atom: "http://www.w3.org/2005/Atom" },
    customData: [
      `<atom:link href="${escape(`${site.origin}/feed.xml`)}" rel="self" type="application/rss+xml"/>`,
      "<language>en</language>",
      `<lastBuildDate>${escape(new Date(lastChange).toUTCString())}</lastBuildDate>`,
      `<managingEditor>${escape(editor)}</managingEditor>`,
      `<webMaster>${escape(editor)}</webMaster>`,
      `<generator>${escape(context.generator)}</generator>`,
      // RSS caps the channel image at 144×400; the 144 px favicon fits. Its title and link repeat the channel's.
      `<image><url>${escape(`${site.origin}/favicon-144.png`)}</url><title>${escape(title)}</title><link>${escape(link)}</link><width>144</width><height>144</height></image>`,
    ].join(""),
    items: posts.map((post) => ({
      title: post.data.title,
      link: `${site.origin}${postHref(post)}`,
      pubDate: new Date(post.data.date),
      description: post.data.description,
      // Site-relative links and images become absolute: feed readers resolve them inconsistently.
      content: `<p>${escape(post.data.lede)}</p>\n${bodyHtml(post).replace(/(href|src)="\/(?!\/)/g, `$1="${site.origin}/`)}`,
      categories: post.data.tags,
      author: editor,
    })),
  });
};
