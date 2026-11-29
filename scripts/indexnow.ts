// Pings IndexNow (Bing, Yandex, Seznam, Naver) with sitemap URLs changed recently.
// Usage: node scripts/indexnow.ts [--days N] [--all] [--dry-run]   (run after `npm run build`)
// Workers Builds keeps no state between deploys, so "changed" means lastmod within the last N days
// (default 7); --all submits every sitemap URL. --dry-run prints the payload and sends nothing.
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";

const HOST = "alizinsaz.com";
// Public by design (IndexNow spec). Must match public/<KEY>.txt, whose body is exactly the key.
const KEY = "a93f3236a0b597f895029fe9771fa69f";
const ENDPOINT = "https://api.indexnow.org/indexnow";
const DAY_MS = 24 * 60 * 60 * 1000;

const { values } = parseArgs({
  options: {
    all: { type: "boolean", default: false },
    "dry-run": { type: "boolean", default: false },
    days: { type: "string", default: "7" },
  },
  strict: true,
  allowPositionals: false,
});
const days = Number(values.days);
if (!Number.isFinite(days) || days <= 0) {
  throw new Error(`--days must be a positive number, got "${values.days}"`);
}

const keyFile = readFileSync(`dist/${KEY}.txt`, "utf8").trim();
if (keyFile !== KEY) throw new Error(`dist/${KEY}.txt does not contain the key`);

const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const entries = [...sitemap.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)];
if (entries.length === 0) throw new Error("dist/sitemap.xml: no <url> entries with <lastmod>");

const cutoff = Date.now() - days * DAY_MS;
const urlList = entries
  .filter(([, , lastmod]) => {
    const time = Date.parse(lastmod ?? "");
    if (Number.isNaN(time)) throw new Error(`dist/sitemap.xml: unparseable lastmod "${lastmod}"`);
    return values.all || time >= cutoff;
  })
  .map(([, loc]) => loc ?? "");

const payload = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList };

if (urlList.length === 0) {
  console.log(`indexnow: no sitemap URLs with lastmod in the last ${days} days; nothing to submit`);
} else if (values["dry-run"]) {
  console.log(`indexnow dry run: would POST to ${ENDPOINT}\n${JSON.stringify(payload, null, 2)}`);
} else {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(payload),
  });
  // IndexNow answers 200 (accepted) or 202 (accepted, key validation pending).
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`indexnow: ${res.status} ${res.statusText}: ${await res.text()}`);
  }
  console.log(`indexnow: submitted ${urlList.length} URLs (${res.status})`);
}
