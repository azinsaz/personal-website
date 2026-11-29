// Generated /og/<slug>.png: each post's 1200×630 share card (title, date, tags, author), its og:image and
// BlogPosting image unless the post sets og_image. Index and simulation pages keep /og-default.png.
import type { APIRoute, GetStaticPaths } from "astro";
import { site } from "../../data/site";
import { ogCard } from "../../lib/images";
import { dayLabel, getPosts, type Post } from "../../lib/posts";

export const getStaticPaths = (async () =>
  (await getPosts()).map((post) => ({
    params: { slug: post.id },
    props: { post },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props: { post } }) =>
  new Response(
    await ogCard({
      title: post.data.title,
      date: dayLabel(post.data.date),
      tags: post.data.tags,
      author: site.name,
      host: new URL(site.origin).host,
      path: "/field-notes",
    }),
    { headers: { "Content-Type": "image/png" } },
  );
