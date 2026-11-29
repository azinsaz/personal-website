// @ts-check
import { satteri } from "@astrojs/markdown-satteri";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://alizinsaz.com",
  output: "static",
  // Keep today's file layout: x.html is served at /x, dir/index.html at /dir/ (Cloudflare auto-trailing-slash).
  build: { format: "preserve" },
  trailingSlash: "ignore",
  // The v7 default ('jsx') strips inline whitespace and would change rendered text.
  compressHTML: false,
  // Sätteri is Astro 7's default Markdown processor; only smart punctuation is turned off (GFM stays on).
  // Same effect as the deprecated `markdown.smartypants: false`.
  markdown: { processor: satteri({ features: { smartPunctuation: false } }) },
});
