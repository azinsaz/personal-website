// Generated /og/<slug>.png: the 1200×630 share card (title, date, tags, author) of each post without og_image, its
// og:image and BlogPosting image. A post with og_image uses that file and gets no card. Index and simulation pages
// keep /og-default.png.
import type { APIRoute, GetStaticPaths } from "astro";
import { ogCard } from "../../lib/images";
import { getPosts, ogCardOf, type Post } from "../../lib/posts";

export const getStaticPaths = (async () =>
  (await getPosts())
    .filter((post) => post.data.og_image === undefined)
    .map((post) => ({
      params: { slug: post.id },
      props: { post },
    }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = async ({ props: { post } }) =>
  new Response(await ogCard(ogCardOf(post)), {
    headers: { "Content-Type": "image/png" },
  });
