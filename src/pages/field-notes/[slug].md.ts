// /field-notes/<slug>.md: each published post as Markdown, the alternate its page links with
// <link rel="alternate" type="text/markdown">.
import type { APIRoute, GetStaticPaths } from "astro";
import { getPosts, markdownOf, type Post } from "../../lib/posts";

export const getStaticPaths = (async () => {
  const posts = await getPosts();
  return posts.map((post) => ({ params: { slug: post.id }, props: { post } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<{ post: Post }> = ({ props }) =>
  new Response(markdownOf(props.post), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
