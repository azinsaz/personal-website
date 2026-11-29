// Migration parity: every URL in the pre-migration sitemap must render the same title, meta description,
// canonical, body text and element structure from dist/ as it did at the baseline commit. Usage: npm run parity (after build)
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { runInNewContext } from "node:vm";
import { parse, type HTMLElement } from "node-html-parser";

const BASELINE = "c508b62";
const DIST = "dist";

const FIELDS = ["title", "description", "canonical", "text", "structure"] as const;
type Field = (typeof FIELDS)[number];
// Lists the baseline rendered only in the browser, from js/data.js.
const LISTS = ["#below-work", "#below-essays", "#postlist"] as const;
type ListId = (typeof LISTS)[number];
type AllowedDiff =
  // Replace `from` with `to` in the baseline value of `field` before comparing.
  | {
      kind: "replace";
      url: string;
      field: Field;
      from: string;
      to: string;
      reason: string;
    }
  // The list container is still empty in dist HTML and filled in the browser from dist/js/data.js.
  | { kind: "client-rendered"; url: string; list: ListId; reason: string };

const UNCHANGED_PAGE =
  "public/ still serves the pre-migration page, whose script fills this list in the browser from js/data.js";
const ALLOWED: readonly AllowedDiff[] = [
  {
    kind: "client-rendered",
    url: "/",
    list: "#below-work",
    reason: UNCHANGED_PAGE,
  },
  {
    kind: "client-rendered",
    url: "/",
    list: "#below-essays",
    reason: UNCHANGED_PAGE,
  },
  {
    kind: "replace",
    url: "/field-notes/joy-of-finding-out",
    field: "title",
    from: "The Joy of Finding Things Out — Ali Zinsaz",
    to: "The Joy of Finding Things Out (and the burden of automating them) — Ali Zinsaz",
    reason:
      "<title> now uses the post's full title like every other post; the h1 keeps shortTitle",
  },
  {
    kind: "replace",
    url: "/field-notes/algorithmic-anxiety",
    field: "description",
    from: "leap of faith required to commit",
    to: "leap of faith needed to commit",
    reason:
      "description trimmed from 162 to 160 chars to meet the 110–160 schema rule (metadata, not essay text)",
  },
];

type Essay = {
  date: string;
  title: string;
  tag: string;
  href: string;
  // Only the baseline's #postlist template read it; the generated data.js no longer emits it.
  excerpt: string | undefined;
};
type Project = {
  slug: string;
  year: string;
  role: string;
  href: string;
  external: boolean;
};
type SiteData = { essays: Essay[]; projects: Project[] };

// Templates copied verbatim from the baseline: js/app.js (#below-*) and field-notes/index.html (#postlist).
const TEMPLATES: Record<ListId, (DATA: SiteData) => string> = {
  "#below-essays": (DATA) =>
    DATA.essays
      .map(
        (e) => `
      <a class="essay" href="/${e.href || "field-notes/"}">
        <span class="essay-d">${e.date}</span>
        <span class="essay-t">${e.title}</span>
        <span class="essay-tag">#${e.tag}</span>
      </a>`,
      )
      .join(""),
  "#below-work": (DATA) =>
    DATA.projects
      .map(
        (p) => `
      <a class="work" href="${p.href || "#projects"}" ${p.external ? 'target="_blank" rel="noopener noreferrer"' : ""}>
        <span class="work-slug">${p.slug}</span>
        <span class="work-role">${p.role}</span>
        <span class="work-year">${p.year}</span>
      </a>`,
      )
      .join(""),
  "#postlist": (DATA) =>
    DATA.essays
      .map(
        (e) => `
        <a class="pg-postcard" href="${e.href.replace("field-notes/", "")}" data-tag="${e.tag}">
          <div class="pg-postcard-meta">
            <time datetime="${e.date.replace(".", "-")}-01">${e.date}</time>
            <span class="tag">#${e.tag}</span>
          </div>
          <h2 class="pg-postcard-h">${e.title}</h2>
          <p class="pg-postcard-excerpt">${e.excerpt || ""}</p>
          <span class="pg-postcard-arrow">read →</span>
        </a>
      `,
      )
      .join(""),
};

const gitShow = (path: string): string => {
  try {
    return execFileSync("git", ["show", `${BASELINE}:${path}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch (cause) {
    throw new Error(
      `cannot read ${path} at ${BASELINE}; parity needs full git history (CI: fetch-depth: 0)`,
      { cause },
    );
  }
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Evaluate a classic-script js/data.js in a sandbox and check the fields the list templates read.
const loadData = (source: string, where: string): SiteData => {
  const json: unknown = runInNewContext(
    `${source}\n;JSON.stringify({ essays: DATA.essays, projects: DATA.projects })`,
    {},
    { filename: where },
  );
  if (typeof json !== "string")
    throw new Error(`${where}: DATA did not serialize`);
  const data: unknown = JSON.parse(json);
  const records = (key: string): Record<string, unknown>[] => {
    const list = isRecord(data) ? data[key] : undefined;
    if (!Array.isArray(list))
      throw new Error(`${where}: DATA.${key} is not an array`);
    return list.map((item: unknown, index) => {
      if (!isRecord(item))
        throw new Error(`${where}: DATA.${key}[${index}] is not an object`);
      return item;
    });
  };
  const text = (
    record: Record<string, unknown>,
    key: string,
    at: string,
  ): string => {
    const value = record[key];
    if (typeof value !== "string")
      throw new Error(`${where}: DATA.${at}.${key} is not a string`);
    return value;
  };
  return {
    essays: records("essays").map((e, i) => ({
      date: text(e, "date", `essays[${i}]`),
      title: text(e, "title", `essays[${i}]`),
      tag: text(e, "tag", `essays[${i}]`),
      href: text(e, "href", `essays[${i}]`),
      excerpt:
        e["excerpt"] === undefined
          ? undefined
          : text(e, "excerpt", `essays[${i}]`),
    })),
    projects: records("projects").map((p, i) => ({
      slug: text(p, "slug", `projects[${i}]`),
      year: text(p, "year", `projects[${i}]`),
      role: text(p, "role", `projects[${i}]`),
      href: text(p, "href", `projects[${i}]`),
      external: p["external"] === true,
    })),
  };
};

const parseHtml = (html: string): HTMLElement =>
  parse(html, { blockTextElements: { script: true, style: true } });

// Title, canonical, body text and an element signature (tag, sorted classes, inline style), scripts removed.
const snapshot = (root: HTMLElement): Record<Field, string> => {
  const body = root.querySelector("body");
  if (body === null) throw new Error("page has no <body>");
  for (const el of body.querySelectorAll("script, style")) el.remove();
  const lines: string[] = [];
  const walk = (el: HTMLElement, depth: number): void => {
    const classes = el.classList.value
      .toSorted()
      .map((c) => `.${c}`)
      .join("");
    const style = el.getAttribute("style")?.replace(/\s+/g, " ").trim();
    lines.push(
      `${"  ".repeat(depth)}${el.rawTagName.toLowerCase()}${classes}${style ? `[style="${style}"]` : ""}`,
    );
    for (const child of el.children) walk(child, depth + 1);
  };
  walk(body, 0);
  return {
    title: (root.querySelector("title")?.text ?? "")
      .replace(/\s+/g, " ")
      .trim(),
    description:
      root.querySelector('meta[name="description"]')?.getAttribute("content") ??
      "",
    canonical:
      root.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "",
    text: body.text.replace(/\s+/g, " ").trim(),
    structure: lines.join("\n"),
  };
};

const describeDiff = (
  field: Field,
  expected: string,
  actual: string,
): string => {
  if (field === "structure") {
    const a = expected.split("\n");
    const b = actual.split("\n");
    let i = 0;
    while (a[i] === b[i]) i++;
    return `element #${i + 1} differs\n      expected: ${a[i]?.trim() ?? "(end)"}\n      dist:     ${b[i]?.trim() ?? "(end)"}`;
  }
  if (field === "text") {
    let i = 0;
    while (expected[i] === actual[i]) i++;
    const start = Math.max(0, i - 40);
    return `diverges at char ${i}\n      expected: …${expected.slice(start, i + 60)}…\n      dist:     …${actual.slice(start, i + 60)}…`;
  }
  return `expected "${expected}", dist "${actual}"`;
};

const failures: string[] = [];
const used = new Set<AllowedDiff>();
const urls = [
  ...gitShow("sitemap.xml").matchAll(
    /<loc>https:\/\/alizinsaz\.com([^<]*)<\/loc>/g,
  ),
].map((m) => m[1] ?? "");
if (urls.length === 0) throw new Error(`${BASELINE}:sitemap.xml has no URLs`);
for (const allowed of ALLOWED) {
  if (!urls.includes(allowed.url)) {
    failures.push(
      `allowed diff for ${allowed.url}: URL is not in the ${BASELINE} sitemap`,
    );
  }
}
const baselineData = loadData(gitShow("js/data.js"), `${BASELINE}:js/data.js`);
const distData = ALLOWED.some((a) => a.kind === "client-rendered")
  ? loadData(readFileSync(join(DIST, "js/data.js"), "utf8"), "dist/js/data.js")
  : undefined;

for (const url of urls) {
  const file = url.endsWith("/")
    ? `${url.slice(1)}index.html`
    : `${url.slice(1)}.html`;
  const distFile = join(DIST, file);
  if (!existsSync(distFile)) {
    failures.push(`${url}: ${distFile} is missing`);
    continue;
  }
  const baselineRoot = parseHtml(gitShow(file));
  const distRoot = parseHtml(readFileSync(distFile, "utf8"));

  for (const list of LISTS) {
    const baselineList = baselineRoot.querySelector(list);
    if (baselineList === null) continue;
    // The baseline page always replaced this container's content in the browser (innerHTML).
    baselineList.set_content(TEMPLATES[list](baselineData));
    const distList = distRoot.querySelector(list);
    const allowance = ALLOWED.find(
      (a) => a.kind === "client-rendered" && a.url === url && a.list === list,
    );
    if (distList === null) {
      failures.push(`${url} ${list}: container missing in dist`);
    } else if (distList.innerHTML.trim() === "") {
      if (allowance && distData) {
        used.add(allowance);
        distList.set_content(TEMPLATES[list](distData));
      } else {
        failures.push(
          `${url} ${list}: empty in dist HTML (lists must render at build time)`,
        );
      }
    }
  }

  const expected = snapshot(baselineRoot);
  const actual = snapshot(distRoot);
  for (const allowed of ALLOWED) {
    if (allowed.kind !== "replace" || allowed.url !== url) continue;
    if (!expected[allowed.field].includes(allowed.from)) continue;
    used.add(allowed);
    expected[allowed.field] = expected[allowed.field].replace(
      allowed.from,
      allowed.to,
    );
  }
  for (const field of FIELDS) {
    if (expected[field] !== actual[field]) {
      failures.push(
        `${url} ${field}: ${describeDiff(field, expected[field], actual[field])}`,
      );
    }
  }
}

for (const allowed of ALLOWED) {
  const target =
    allowed.kind === "replace"
      ? `${allowed.field} "${allowed.from}"`
      : allowed.list;
  if (!used.has(allowed) && urls.includes(allowed.url)) {
    failures.push(
      `allowed diff ${allowed.url} ${target} no longer applies; remove it (stale)`,
    );
  }
}

if (failures.length > 0) {
  console.error(
    `parity FAILED (${failures.length}):\n${failures.map((f) => `  - ${f}`).join("\n")}`,
  );
  process.exit(1);
}
console.log(
  `parity OK: ${urls.length} URLs match ${BASELINE} (${FIELDS.join(", ")}); ${used.size} allowed diffs:`,
);
for (const allowed of used) {
  const target = allowed.kind === "replace" ? allowed.field : allowed.list;
  console.log(`  - ${allowed.url} ${target}: ${allowed.reason}`);
}
