// Generated /favicon-96.png and /favicon-144.png: public/favicon.svg as PNG. 96 px is the <link rel="icon">
// for search engines (a multiple of 48); 144 px is also the RSS channel <image> (RSS caps it at 144 wide).
import type { APIRoute, GetStaticPaths } from "astro";
import { faviconPng } from "../lib/images";

export const getStaticPaths = (() =>
  [96, 144].map((size) => ({
    params: { size: String(size) },
    props: { size },
  }))) satisfies GetStaticPaths;

export const GET: APIRoute<{ size: number }> = async ({ props }) =>
  new Response(await faviconPng(props.size), {
    headers: { "Content-Type": "image/png" },
  });
