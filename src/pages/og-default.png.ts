// Generated /og-default.png: the site's default 1200×630 share card (index, about, simulation and work pages), drawn
// from src/data/site.ts so it never states a title or employer the identity no longer has.
import type { APIRoute } from "astro";
import { site } from "../data/site";
import { defaultCard } from "../lib/images";

export const GET: APIRoute = async () =>
  new Response(
    await defaultCard({
      name: site.name,
      place: site.location.city,
      host: new URL(site.origin).host,
    }),
    { headers: { "Content-Type": "image/png" } },
  );
