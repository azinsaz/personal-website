// Post-deploy probe. Usage: node scripts/probe.ts <baseUrl>
const base = process.argv[2]?.replace(/\/$/, "");
if (!base) {
  console.error("usage: node scripts/probe.ts <baseUrl>");
  process.exit(2);
}

const failures: string[] = [];
const check = (ok: boolean, msg: string): void => {
  if (!ok) failures.push(msg);
};
const get = (path: string): Promise<Response> =>
  fetch(base + path, { redirect: "manual" });

const privatePaths = [
  "/.git/HEAD",
  "/.git/config",
  "/.git/index",
  "/README.md",
  "/.gitignore",
  "/.assetsignore",
  "/wrangler.jsonc",
  "/package.json",
  "/astro.config.mjs",
  "/docs/prd/01-hosting-security.md",
  "/CLAUDE.md",
  "/scripts/probe.ts",
  "/.superpowers/x",
  "/node_modules/x",
  "/_headers",
  "/this-path-does-not-exist",
];
for (const path of privatePaths) {
  const res = await get(path);
  const body = await res.text();
  check(res.status === 404, `${path}: expected 404, got ${res.status}`);
  check(body.length > 0, `${path}: empty 404 body`);
}

const sitemapRes = await get("/sitemap.xml");
check(
  sitemapRes.status === 200,
  `/sitemap.xml: expected 200, got ${sitemapRes.status}`,
);
const sitemapPaths = [
  ...(await sitemapRes.text()).matchAll(
    /<loc>https:\/\/alizinsaz\.com([^<]*)<\/loc>/g,
  ),
].map((m) => m[1] ?? "");
check(sitemapPaths.length > 0, "sitemap.xml: no URLs found");
const pages = new Set(["/", "/field-notes/", "/simulations/", ...sitemapPaths]);
for (const path of pages) {
  const res = await get(path);
  check(res.status === 200, `${path}: expected 200, got ${res.status}`);
}

// Each sitemap post's share card: its og:image, the generated /og/<slug>.png or its own og_image.
const postPaths = sitemapPaths.filter((path) => /^\/field-notes\/[^/]+$/.test(path));
const cards: [string, RegExp][] = [];
for (const path of postPaths) {
  const html = await (await get(path)).text();
  const card = /<meta property="og:image" content="([^"]+)"/.exec(html)?.[1];
  if (card === undefined) failures.push(`${path}: no og:image`);
  else cards.push([new URL(card).pathname, /^image\/png/]);
}

// Files crawlers and feed readers fetch directly: 200 with a matching media type.
const assets: [string, RegExp][] = [
  ["/favicon.ico", /^image\/(x-icon|vnd\.microsoft\.icon)/],
  ["/favicon-96.png", /^image\/png/],
  ["/favicon-144.png", /^image\/png/],
  ["/feed.xml", /xml/],
  ["/robots.txt", /^text\/plain/],
  ["/llms.txt", /^text\/(plain|markdown)/],
  ["/llms-full.txt", /^text\/(plain|markdown)/],
  ...postPaths.map((path): [string, RegExp] => [`${path}.md`, /^text\/markdown/]),
  ...cards,
];
for (const [path, type] of assets) {
  const res = await get(path);
  const contentType = res.headers.get("content-type") ?? "";
  check(res.status === 200, `${path}: expected 200, got ${res.status}`);
  check(
    type.test(contentType),
    `${path}: unexpected Content-Type "${contentType}"`,
  );
}

// IndexNow key file: public by design; its body must be exactly the key (the file name).
const KEY = "a93f3236a0b597f895029fe9771fa69f";
const keyRes = await get(`/${KEY}.txt`);
check(keyRes.status === 200, `/${KEY}.txt: expected 200, got ${keyRes.status}`);
check((await keyRes.text()).trim() === KEY, `/${KEY}.txt: body is not the key`);

for (const [from, to] of [
  ["/field-notes/rocks-that-think.html", "/field-notes/rocks-that-think"],
] as const) {
  const res = await get(from);
  const location = res.headers.get("location") ?? "";
  check(res.status === 307, `${from}: expected 307, got ${res.status}`);
  check(
    new URL(location, base).pathname === to,
    `${from}: expected redirect to ${to}, got "${location}"`,
  );
}

const home = await get("/");
const expectedHeaders = {
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "strict-origin-when-cross-origin",
  "permissions-policy": "camera=(), microphone=(), geolocation=()",
};
for (const [name, value] of Object.entries(expectedHeaders)) {
  check(
    home.headers.get(name) === value,
    `/ header ${name}: expected "${value}", got "${home.headers.get(name)}"`,
  );
}

if (failures.length) {
  console.error(
    `probe FAILED (${failures.length}):\n` +
      failures.map((f) => `  - ${f}`).join("\n"),
  );
  process.exit(1);
}
console.log(
  `probe OK: ${privatePaths.length} 404s, ${pages.size} pages, ${assets.length} assets, redirect, headers`,
);
