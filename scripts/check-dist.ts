// Post-build checks on dist/ (run by `npm run build`). Exits non-zero listing every failure.
// Usage: node scripts/check-dist.ts [outDir]; outDir defaults to dist (test-publish.ts checks its own build dir).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, sep } from "node:path";
import { XMLParser } from "fast-xml-parser";
import { SyntaxValidator } from "fast-xml-validator";
import { parse, type HTMLElement } from "node-html-parser";

const DIST = process.argv[2] ?? "dist";
const ORIGIN = "https://alizinsaz.com";
// @id of the Blog node on /field-notes/, which every post's BlogPosting isPartOf.
const BLOG_ID = `${ORIGIN}/field-notes/#blog`;
// Identity strings the home page and /about must carry in static HTML (what AI crawlers that do not run JS read).
// The employer is work history: it must reach crawlers via the /about Career list, never via a heading.
const HOME_IDENTITY = ["Ali Zinsaz", "Vancouver"];
const ABOUT_IDENTITY = ["Ali Zinsaz", "Vancouver", "Rescale"];
// Heading surfaces (title, Open Graph and Twitter titles, h1, hero identity lines, and the home and /about meta
// descriptions) name no employer and no job title. The employer and roles live in Career rows and JSON-LD only.
const HEADING_BANNED = /\bRescale\b|\bCTO\b|\bCEO\b|\bfounder\b|\bSenior AI Engineer\b/i;
const PERSON_ID = `${ORIGIN}/#person`;
// Slug-immutability contract (committed, so the build needs no git history): every path listed
// there must stay a page in dist/ or get a 301 in public/_redirects.
const REGISTRY = "scripts/published-urls.txt";
// Top-level dist/ entries we deploy. Anything else (notably _astro/, i.e. bundled JS/CSS) fails.
const TOP_LEVEL = new Set([
  "404.html",
  "about.html",
  "_headers",
  "_redirects",
  "a93f3236a0b597f895029fe9771fa69f.txt", // IndexNow key file; must match KEY in scripts/indexnow.ts
  "apple-touch-icon.png",
  "css",
  "favicon-144.png",
  "favicon-96.png",
  "favicon.ico",
  "favicon.svg",
  "feed.xml",
  "field-notes",
  "images", // public/images/: og_image cards and in-body images of field notes
  "index.html",
  "js",
  "llms-full.txt",
  "llms.txt",
  "making",
  "og",
  "og-default.png",
  "robots.txt",
  "simulations",
  "site.webmanifest",
  "sitemap.xml",
  "work",
]);
const TEXT_EXTENSIONS = new Set([".html", ".xml", ".txt", ".md", ".webmanifest"]);

const failures = new Set<string>();
const fail = (msg: string): void => {
  failures.add(msg);
};
const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const now = Date.now();
const checkDate = (where: string, value: string): void => {
  const time = Date.parse(value);
  if (Number.isNaN(time)) fail(`${where}: unparseable date "${value}"`);
  else if (time > now) fail(`${where}: date "${value}" is in the future`);
};

const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
type Size = { width: number; height: number };
const sizeLabel = ({ width, height }: Size): string => `${width}x${height}`;
// Pixel size of a PNG (its IHDR chunk), or of every image in an ICO (its directory; 0 means 256);
// undefined for any other file.
const rasterSizes = (
  file: string,
): { type: "png" | "ico"; sizes: Size[] } | undefined => {
  const data = readFileSync(join(DIST, file));
  if (data.length >= 24 && data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return {
      type: "png",
      sizes: [{ width: data.readUInt32BE(16), height: data.readUInt32BE(20) }],
    };
  }
  if (data.length >= 6 && data.readUInt16LE(0) === 0 && data.readUInt16LE(2) === 1) {
    return {
      type: "ico",
      sizes: Array.from({ length: data.readUInt16LE(4) }, (_, i) => ({
        width: data.readUInt8(6 + 16 * i) || 256,
        height: data.readUInt8(7 + 16 * i) || 256,
      })),
    };
  }
  return undefined;
};

// ── Allow-list ──
for (const entry of readdirSync(DIST)) {
  if (entry === "_astro") {
    fail(
      `${DIST}/_astro: Astro bundled a script or style; serve public/js and public/css via <script is:inline src> / plain <link>`,
    );
  } else if (!TOP_LEVEL.has(entry)) {
    fail(
      `${DIST}/${entry}: not on the top-level allow-list in scripts/check-dist.ts`,
    );
  }
}

const files = new Set(
  readdirSync(DIST, { recursive: true, encoding: "utf8" })
    .filter((path) => statSync(join(DIST, path)).isFile())
    .map((path) => path.split(sep).join("/")),
);
const htmlFiles = [...files].filter((path) => path.endsWith(".html")).sort();
// A field note's page: field-notes/<slug>.html.
const isPost = (file: string): boolean =>
  /^field-notes\/[^/]+\.html$/.test(file) && file !== "field-notes/index.html";

// URL path a page is served at under Cloudflare auto-trailing-slash.
const urlOf = (file: string): string =>
  file === "index.html"
    ? "/"
    : file.endsWith("/index.html")
      ? `/${file.slice(0, -"index.html".length)}`
      : `/${file.slice(0, -".html".length)}`;

// File served with a 200 for a URL path under auto-trailing-slash, or an error describing why not.
const resolvePath = (
  pathname: string,
): { file: string } | { error: string } => {
  const path = decodeURIComponent(pathname).slice(1);
  if (pathname.endsWith(".html"))
    return { error: "is an internal .html URL; link the extensionless URL" };
  if (pathname.endsWith("/")) {
    if (files.has(`${path}index.html`)) return { file: `${path}index.html` };
    if (files.has(`${path.slice(0, -1)}.html`))
      return { error: `redirects to ${pathname.slice(0, -1)}` };
    return { error: "does not exist" };
  }
  if (files.has(path)) return { file: path };
  if (files.has(`${path}.html`)) return { file: `${path}.html` };
  if (files.has(`${path}/index.html`))
    return { error: `redirects to ${pathname}/` };
  return { error: "does not exist" };
};

const pages = new Map<string, HTMLElement>(
  htmlFiles.map((file) => [
    file,
    parse(readFileSync(join(DIST, file), "utf8"), {
      blockTextElements: { script: true, style: true },
    }),
  ]),
);
const idsOf = new Map(
  [...pages].map(([file, root]) => [
    file,
    new Set(
      root
        .querySelectorAll("[id], a[name]")
        .map((el) => el.getAttribute("id") ?? el.getAttribute("name")),
    ),
  ]),
);

let references = 0;
// Pages whose canonical is on another site (posts first published elsewhere): left out of the sitemap.
const offSitePages = new Set<string>();
// og:image of each post page, to check that every post has its own card.
const postImages = new Map<string, string>();
// Fragments are checked for href/src links only: JSON-LD @id IRIs such as https://alizinsaz.com/#person are identifiers, not anchors.
const checkReference = (
  where: string,
  base: string,
  value: string,
  isLink: boolean,
): void => {
  const url = new URL(value, base);
  if (url.origin !== ORIGIN) return;
  references++;
  const resolved = resolvePath(url.pathname);
  if ("error" in resolved) {
    fail(`${where}: ${value} ${resolved.error}`);
    return;
  }
  const fragment = decodeURIComponent(url.hash.slice(1));
  if (isLink && fragment && !idsOf.get(resolved.file)?.has(fragment)) {
    fail(`${where}: ${value} has no #${fragment} target in ${resolved.file}`);
  }
};

// ── Per page: JSON-LD, canonical, internal links, dates ──
for (const [file, root] of pages) {
  const pageUrl = ORIGIN + urlOf(file);
  // Top-level JSON-LD nodes: each block's @graph entries, or the block itself.
  const nodes: Record<string, unknown>[] = [];

  for (const [index, block] of root
    .querySelectorAll('script[type="application/ld+json"]')
    .entries()) {
    const where = `${file} JSON-LD #${index + 1}`;
    let data: unknown;
    try {
      data = JSON.parse(block.rawText);
    } catch (error) {
      fail(
        `${where}: invalid JSON (${error instanceof Error ? error.message : String(error)})`,
      );
      continue;
    }
    for (const item of Array.isArray(data) ? data : [data]) {
      if (!isRecord(item) || !("@context" in item))
        fail(`${where}: missing @context`);
      else if (Array.isArray(item["@graph"]))
        nodes.push(...item["@graph"].filter(isRecord));
      else nodes.push(item);
    }
    const walk = (node: unknown): void => {
      if (Array.isArray(node)) node.forEach(walk);
      else if (isRecord(node)) {
        for (const [key, value] of Object.entries(node)) {
          // Beta, and limited to US-English news on Google Assistant devices.
          if (key === "speakable") fail(`${where}: has "speakable"; leave it out`);
          if (/^date[A-Z]|[a-z]Date$/.test(key) && typeof value === "string")
            checkDate(`${where} ${key}`, value);
          else walk(value);
        }
      }
    };
    walk(data);
  }

  if (file !== "404.html") {
    const canonicals = root
      .querySelectorAll('link[rel="canonical"]')
      .map((el) => el.getAttribute("href"));
    const ogUrls = root
      .querySelectorAll('meta[property="og:url"]')
      .map((el) => el.getAttribute("content"));
    // The page's own URL, or an https URL on another site for a post first published elsewhere (frontmatter `canonical`).
    const canonical = canonicals[0] ?? "";
    const offSite =
      URL.canParse(canonical) &&
      new URL(canonical).protocol === "https:" &&
      new URL(canonical).origin !== ORIGIN;
    if (offSite) offSitePages.add(pageUrl);
    if (canonicals.length !== 1)
      fail(`${file}: expected exactly 1 canonical, found ${canonicals.length}`);
    else if (canonical !== pageUrl && !offSite)
      fail(
        `${file}: canonical "${canonical}" should be "${pageUrl}" (or an https URL on another site)`,
      );
    if (ogUrls.length !== 1 || ogUrls[0] !== canonical) {
      fail(
        `${file}: og:url ${JSON.stringify(ogUrls)} should be exactly ["${canonical}"] (equal to canonical)`,
      );
    }
  }

  // Every page's meta description is 50–160 characters: search results cut longer ones. (Posts' 110–160 is in the
  // schema; this guards every page.)
  const descriptions = root
    .querySelectorAll('meta[name="description"]')
    .map((el) => [...(el.getAttribute("content") ?? "")].length);
  const [descriptionLength] = descriptions;
  if (descriptions.length !== 1 || descriptionLength === undefined)
    fail(`${file}: expected 1 <meta name="description">, found ${descriptions.length}`);
  else if (descriptionLength < 50 || descriptionLength > 160)
    fail(`${file}: meta description is ${descriptionLength} characters; it must be 50–160`);

  // Share image: a PNG in dist whose pixels match og:image:width/height, also the Twitter image. Each post has
  // its own 1200×630 card.
  const metaContent = (selector: string): string | undefined =>
    root.querySelector(selector)?.getAttribute("content");
  const ogImage = metaContent('meta[property="og:image"]');
  const declared = `${metaContent('meta[property="og:image:width"]')}x${metaContent('meta[property="og:image:height"]')}`;
  if (ogImage !== undefined) {
    const url = new URL(ogImage, pageUrl);
    const resolved = url.origin === ORIGIN ? resolvePath(url.pathname) : undefined;
    const raster =
      resolved !== undefined && "file" in resolved ? rasterSizes(resolved.file) : undefined;
    const [size] = raster?.type === "png" ? raster.sizes : [];
    if (size === undefined) fail(`${file}: og:image ${ogImage} is not a PNG in dist`);
    else if (sizeLabel(size) !== declared)
      fail(`${file}: og:image ${ogImage} is ${sizeLabel(size)}, og:image:width/height say ${declared}`);
    if (metaContent('meta[name="twitter:image"]') !== ogImage)
      fail(`${file}: twitter:image should equal og:image ${ogImage}`);
  }
  if (isPost(file)) {
    const other = ogImage === undefined ? undefined : postImages.get(ogImage);
    if (ogImage === undefined || declared !== "1200x630")
      fail(`${file}: a post needs a 1200x630 og:image`);
    else if (other !== undefined)
      fail(`${file}: og:image ${ogImage} is also ${other}'s; each post needs its own card`);
    else postImages.set(ogImage, file);
  }
  if (
    !root
      .querySelectorAll('meta[name="robots"]')
      .some((el) => /\bmax-image-preview:large\b/.test(el.getAttribute("content") ?? ""))
  )
    fail(`${file}: missing <meta name="robots" content="max-image-preview:large">`);

  // A post is one BlogPosting with a headline, both dates, an author and its og:image, in the /field-notes/ Blog.
  if (isPost(file)) {
    const postings = nodes.filter((node) => node["@type"] === "BlogPosting");
    const [posting] = postings;
    if (postings.length !== 1 || posting === undefined)
      fail(`${file}: expected 1 BlogPosting in JSON-LD, found ${postings.length}`);
    else {
      for (const key of ["headline", "datePublished", "dateModified", "image"]) {
        if (typeof posting[key] !== "string" || posting[key] === "")
          fail(`${file}: BlogPosting has no ${key}`);
      }
      // Google wants the structured dates visible on the page.
      const times = new Set(
        root.querySelectorAll("time[datetime]").map((el) => el.getAttribute("datetime")),
      );
      for (const key of ["datePublished", "dateModified"]) {
        const value = posting[key];
        if (typeof value === "string" && !times.has(value))
          fail(`${file}: BlogPosting ${key} "${value}" has no visible <time datetime="${value}">`);
      }
      const by = posting["author"];
      if (!isRecord(by) || typeof by["name"] !== "string")
        fail(`${file}: BlogPosting has no author name`);
      if (posting["image"] !== ogImage)
        fail(`${file}: BlogPosting image should be the og:image ${ogImage}`);
      const partOf = posting["isPartOf"];
      if (!isRecord(partOf) || partOf["@id"] !== BLOG_ID)
        fail(`${file}: BlogPosting should be isPartOf {"@id": "${BLOG_ID}"}`);
    }
  }
  if (isPost(file)) {
    const mdLinks = root
      .querySelectorAll('link[rel="alternate"][type="text/markdown"]')
      .map((el) => new URL(el.getAttribute("href") ?? "", pageUrl).pathname);
    if (!mdLinks.includes(`${urlOf(file)}.md`))
      fail(`${file}: missing <link rel="alternate" type="text/markdown" href="${urlOf(file)}.md">`);
    if (!files.has(file.replace(/\.html$/, ".md")))
      fail(`${file}: its Markdown alternate ${file.replace(/\.html$/, ".md")} is not in dist`);
    if (!root.querySelector('.pg-article-meta a[rel="author"][href="/about"]'))
      fail(`${file}: no byline link <a rel="author" href="/about"> in .pg-article-meta`);
  }
  const headings = [
    ["<title>", root.querySelector("title")?.textContent],
    ["og:title", metaContent('meta[property="og:title"]')],
    ["twitter:title", metaContent('meta[name="twitter:title"]')],
    ...root
      .querySelectorAll("h1, .hero-id, .pg-hero-id")
      .map((el) => [el.tagName === "H1" ? "h1" : `.${el.classList.value[0] ?? ""}`, el.textContent] as const),
    ...(file === "index.html" || file === "about.html"
      ? [["meta description", metaContent('meta[name="description"]')] as const]
      : []),
  ] as const;
  for (const [where, text] of headings) {
    const banned = text?.match(HEADING_BANNED);
    if (banned) fail(`${file}: ${where} names "${banned[0]}"; employer and titles belong in work history, not headings`);
  }
  const identity = file === "index.html" ? HOME_IDENTITY : file === "about.html" ? ABOUT_IDENTITY : [];
  const bodyText = root.querySelector("body")?.textContent ?? "";
  for (const word of identity)
    if (!bodyText.includes(word)) fail(`${file}: static HTML lacks "${word}"`);
  if (file === "index.html") {
    const venturesFounded = nodes.filter(
      (node) =>
        node["@type"] === "Organization" &&
        isRecord(node["founder"]) &&
        node["founder"]["@id"] === PERSON_ID,
    );
    if (venturesFounded.length !== 2)
      fail(`${file}: expected 2 Organizations with founder {"@id": "${PERSON_ID}"}, found ${venturesFounded.length}`);
  }
  if (file === "about.html") {
    const profiles = nodes.filter((node) => node["@type"] === "ProfilePage");
    const [profile] = profiles;
    const entity = profile?.["mainEntity"];
    if (profiles.length !== 1 || !isRecord(entity) || entity["@id"] !== PERSON_ID)
      fail(`${file}: expected 1 ProfilePage with mainEntity {"@id": "${PERSON_ID}"}`);
    for (const key of ["dateCreated", "dateModified"])
      if (typeof profile?.[key] !== "string") fail(`${file}: ProfilePage has no ${key}`);
  }
  // Person.image and the /about <img> both follow site.headshot: a real photo, or neither.
  if (file === "index.html" || file === "about.html") {
    const person = nodes.find((node) => node["@id"] === PERSON_ID);
    const img = root.querySelector(".pg-headshot");
    if (person !== undefined && "image" in person && file === "about.html" && img === null)
      fail(`${file}: Person has an image but the page renders no headshot <img>`);
    if (file === "about.html" && img !== null && !(img.getAttribute("width") && img.getAttribute("height")))
      fail(`${file}: headshot <img> needs width and height`);
  }
  if (file === "field-notes/index.html") {
    const blogs = nodes.filter((node) => node["@type"] === "Blog");
    if (blogs.length !== 1 || blogs[0]?.["@id"] !== BLOG_ID)
      fail(`${file}: expected 1 Blog with "@id": "${BLOG_ID}"`);
  }

  // RSS autodiscovery on every page.
  if (
    !root
      .querySelectorAll('link[rel="alternate"][type="application/rss+xml"]')
      .some((el) => new URL(el.getAttribute("href") ?? "", pageUrl).href === `${ORIGIN}/feed.xml`)
  )
    fail(`${file}: missing <link rel="alternate" type="application/rss+xml" href="/feed.xml">`);

  // Raster icons: `sizes` matches the pixels, and Google Search (which ignores SVG) finds a square PNG or ICO
  // image whose side is a multiple of 48. An unresolvable href is reported by the link check below.
  let searchIcon = false;
  for (const icon of root.querySelectorAll('link[rel="icon"]')) {
    const href = icon.getAttribute("href") ?? "";
    const resolved = resolvePath(new URL(href, pageUrl).pathname);
    const raster = "file" in resolved ? rasterSizes(resolved.file) : undefined;
    if (raster === undefined) continue;
    const declared = (icon.getAttribute("sizes") ?? "").split(/\s+/).filter(Boolean).sort();
    const actual = raster.sizes.map(sizeLabel).sort();
    if (declared.join(" ") !== actual.join(" "))
      fail(`${file}: icon ${href} declares sizes="${declared.join(" ")}" but has ${actual.join(" ")}`);
    if (raster.sizes.some(({ width, height }) => width === height && width % 48 === 0))
      searchIcon = true;
  }
  if (!searchIcon)
    fail(`${file}: no PNG or ICO <link rel="icon"> with a square size that is a multiple of 48 px`);

  for (const el of root.querySelectorAll("[href], [src]")) {
    for (const attr of ["href", "src"]) {
      const value = el.getAttribute(attr);
      if (value !== undefined)
        checkReference(`${file} ${attr}`, pageUrl, value, true);
    }
  }

  for (const el of root.querySelectorAll("time[datetime]"))
    checkDate(`${file} <time>`, el.getAttribute("datetime") ?? "");
  for (const el of root.querySelectorAll('meta[property$="_time"]')) {
    checkDate(
      `${file} ${el.getAttribute("property")}`,
      el.getAttribute("content") ?? "",
    );
  }
}

// ── Absolute alizinsaz.com URLs in every text file (JSON-LD, meta, feed, llms, post .md, robots, manifest) ──
// HTML and XML escape quotes and brackets in text and attribute values (feed.xml's content:encoded is escaped HTML), so
// those files are swept decoded, where `"`, `<` and `>` end a URL again. One pass decodes one level, as a parser does
// (`&amp;quot;` becomes `&quot;`). `&` also ends a URL: decoded content:encoded HTML may still hold its own `&amp;`.
const ENTITIES = { quot: '"', apos: "'", lt: "<", gt: ">", amp: "&" } as const;
const decodeEntities = (text: string): string =>
  text.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|quot|apos|lt|gt|amp);/g, (_, entity: string) =>
    entity.startsWith("#x")
      ? String.fromCodePoint(Number.parseInt(entity.slice(2), 16))
      : entity.startsWith("#")
        ? String.fromCodePoint(Number(entity.slice(1)))
        : ENTITIES[entity as keyof typeof ENTITIES],
  );
for (const file of [...files].filter((path) =>
  TEXT_EXTENSIONS.has(extname(path)),
)) {
  const raw = readFileSync(join(DIST, file), "utf8");
  const text = [".html", ".xml"].includes(extname(file)) ? decodeEntities(raw) : raw;
  for (const [match] of text.matchAll(
    /https:\/\/alizinsaz\.com[^\s"'<>()[\]\\`&]*/g,
  )) {
    checkReference(file, ORIGIN, match.replace(/[.,;:!?]+$/, ""), false);
  }
}

// ── XML: well-formed sitemap and feed; sitemap locs equal the HTML pages ──
const xmlParser = new XMLParser({
  parseTagValue: false,
  isArray: (_name, jpath) =>
    jpath === "urlset.url" || jpath === "rss.channel.item",
});
// XMLParser accepts malformed input, so well-formedness comes from the validator, which throws on the first error.
// Its typings declare a ValidationError class that the package does not export at runtime, hence no instanceof.
const readXml = (where: string, xml: string): unknown => {
  try {
    SyntaxValidator.validate(xml, { multipleRoots: false });
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    const line = "line" in error ? ` at line ${String(error.line)}` : "";
    fail(`${where}: malformed XML${line}: ${error.message}`);
    return undefined;
  }
  return xmlParser.parse(xml);
};
type SitemapEntry = { loc: string; lastmod: string | undefined };
const sitemapEntries = (where: string, xml: string): SitemapEntry[] => {
  const doc = readXml(where, xml);
  const urlset = isRecord(doc) ? doc["urlset"] : undefined;
  const urls = isRecord(urlset) ? urlset["url"] : undefined;
  if (!Array.isArray(urls)) {
    fail(`${where}: no <urlset><url> entries`);
    return [];
  }
  const entries: SitemapEntry[] = [];
  for (const url of urls) {
    const loc = isRecord(url) ? url["loc"] : undefined;
    const lastmod = isRecord(url) ? url["lastmod"] : undefined;
    if (typeof loc === "string") {
      entries.push({
        loc,
        lastmod: typeof lastmod === "string" ? lastmod : undefined,
      });
    } else fail(`${where}: <url> without <loc>`);
  }
  return entries;
};

const sitemap = sitemapEntries(
  "sitemap.xml",
  readFileSync(join(DIST, "sitemap.xml"), "utf8"),
);
const locs = new Set(sitemap.map((entry) => entry.loc));
if (locs.size !== sitemap.length) fail("sitemap.xml: duplicate <loc> entries");
for (const entry of sitemap) {
  if (entry.lastmod !== undefined)
    checkDate(`sitemap.xml ${entry.loc} lastmod`, entry.lastmod);
}
const pageUrls = new Set(
  htmlFiles
    .filter((file) => file !== "404.html")
    .map((file) => ORIGIN + urlOf(file))
    .filter((url) => !offSitePages.has(url)),
);
for (const url of pageUrls)
  if (!locs.has(url)) fail(`sitemap.xml: missing page ${url}`);
for (const loc of locs) {
  if (offSitePages.has(loc))
    fail(`sitemap.xml: ${loc} has an off-site canonical; leave it out`);
  else if (!pageUrls.has(loc))
    fail(`sitemap.xml: ${loc} is not an HTML page in dist`);
}

const feed = readXml("feed.xml", readFileSync(join(DIST, "feed.xml"), "utf8"));
const rss = isRecord(feed) ? feed["rss"] : undefined;
const channel = isRecord(rss) ? rss["channel"] : undefined;
if (!isRecord(channel)) fail("feed.xml: no <rss><channel>");
else {
  if (typeof channel["lastBuildDate"] === "string")
    checkDate("feed.xml lastBuildDate", channel["lastBuildDate"]);
  if (channel["link"] !== `${ORIGIN}/field-notes/`)
    fail(`feed.xml: channel <link> ${String(channel["link"])} should be ${ORIGIN}/field-notes/`);

  // RSS 2.0 caps the channel image at 144 wide and 400 high; its absolute URL must be a PNG in dist of the
  // declared size.
  const image = channel["image"];
  const imageUrl = isRecord(image) ? image["url"] : undefined;
  const declared = isRecord(image) ? `${String(image["width"])}x${String(image["height"])}` : "";
  const imageLocation =
    typeof imageUrl === "string" && URL.canParse(imageUrl) ? new URL(imageUrl) : undefined;
  const resolved =
    imageLocation?.origin === ORIGIN ? resolvePath(imageLocation.pathname) : undefined;
  const raster =
    resolved !== undefined && "file" in resolved ? rasterSizes(resolved.file) : undefined;
  const [size] = raster?.type === "png" ? raster.sizes : [];
  if (size === undefined) fail(`feed.xml: channel <image> ${String(imageUrl)} is not the absolute URL of a PNG in dist`);
  else if (sizeLabel(size) !== declared)
    fail(`feed.xml: channel <image> is ${sizeLabel(size)}, its <width>/<height> say ${declared}`);
  else if (size.width > 144 || size.height > 400)
    fail(`feed.xml: channel <image> is ${sizeLabel(size)}; RSS allows at most 144x400`);

  // One item per post page, each with its permalink as guid and the full post as content:encoded.
  const items = Array.isArray(channel["item"]) ? channel["item"] : [];
  const postCount = htmlFiles.filter(isPost).length;
  if (items.length !== postCount)
    fail(`feed.xml: ${items.length} items, but ${postCount} post pages`);
  for (const item of items) {
    const where = `feed.xml ${isRecord(item) ? String(item["link"]) : "<item>"}`;
    if (isRecord(item) && typeof item["pubDate"] === "string") {
      checkDate(`${where} pubDate`, item["pubDate"]);
    } else fail(`${where}: no <pubDate>`);
    if (!isRecord(item)) continue;
    const link = item["link"];
    const page =
      typeof link === "string" && URL.canParse(link) && new URL(link).origin === ORIGIN
        ? resolvePath(new URL(link).pathname)
        : undefined;
    if (page === undefined || !("file" in page) || !isPost(page.file))
      fail(`${where}: <link> is not a post page`);
    if (item["guid"] !== link) fail(`${where}: <guid> should be the permalink`);
    const content = item["content:encoded"];
    if (typeof content !== "string" || content.trim() === "")
      fail(`${where}: no content:encoded`);
  }
}

// ── Slug guard: every registered URL is still a page, or is 301-redirected to one ──
const significantLines = (text: string): string[] =>
  text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"));
const registry = significantLines(readFileSync(REGISTRY, "utf8"));
if (registry.length === 0) fail(`${REGISTRY}: no URLs`);
// Cloudflare _redirects lines: `/from /to [status]`; the status defaults to 302.
const redirects = new Map(
  significantLines(
    files.has("_redirects")
      ? readFileSync(join(DIST, "_redirects"), "utf8")
      : "",
  ).map((line) => {
    const [from = "", to = "", status = "302"] = line.split(/\s+/);
    return [from, { to, status }];
  }),
);
for (const path of registry) {
  const resolved = resolvePath(new URL(path, ORIGIN).pathname);
  if ("file" in resolved && resolved.file.endsWith(".html")) continue;
  const redirect = redirects.get(path);
  if (redirect === undefined) {
    fail(
      `slug guard: ${path} (in ${REGISTRY}) is not a page in dist and has no 301 in public/_redirects`,
    );
  } else if (redirect.status !== "301") {
    fail(
      `slug guard: public/_redirects sends ${path} with ${redirect.status}; a published URL needs a 301`,
    );
  } else {
    const target = new URL(redirect.to, ORIGIN);
    const landing = resolvePath(target.pathname);
    if (target.origin === ORIGIN && "error" in landing) {
      fail(
        `slug guard: ${path} redirects to ${redirect.to}, which ${landing.error}`,
      );
    }
  }
}

// ── robots.txt: one `User-agent: *` group (under RFC 9309 a named group would hide its rules from that bot) ──
const robots = significantLines(readFileSync(join(DIST, "robots.txt"), "utf8"));
const userAgents = robots.filter((line) => /^user-agent:/i.test(line));
if (userAgents.length !== 1 || !/^user-agent:\s*\*$/i.test(userAgents[0] ?? ""))
  fail(
    `robots.txt: expected a single "User-agent: *" group, found ${JSON.stringify(userAgents)}`,
  );
if (!robots.includes("Content-Signal: search=yes, ai-input=yes, ai-train=yes"))
  fail('robots.txt: missing "Content-Signal: search=yes, ai-input=yes, ai-train=yes"');
if (!robots.includes("Allow: /")) fail('robots.txt: missing "Allow: /"');
if (!robots.includes(`Sitemap: ${ORIGIN}/sitemap.xml`))
  fail(`robots.txt: missing "Sitemap: ${ORIGIN}/sitemap.xml"`);

if (failures.size > 0) {
  console.error(
    `check-dist FAILED (${failures.size}):\n${[...failures].map((f) => `  - ${f}`).join("\n")}`,
  );
  process.exit(1);
}
console.log(
  `check-dist OK: ${files.size} files, ${pages.size} pages, ${references} internal references, ${registry.length} registered URLs`,
);
