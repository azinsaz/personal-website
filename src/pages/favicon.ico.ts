// Generated /favicon.ico: public/favicon.svg rasterized at 16, 32 and 48 px. Google Search does not read SVG
// favicons and wants a multiple of 48 px; browsers keep the SVG.
import type { APIRoute } from "astro";
import { faviconIco } from "../lib/images";

export const GET: APIRoute = async () =>
  new Response(await faviconIco([16, 32, 48]), {
    headers: { "Content-Type": "image/x-icon" },
  });
