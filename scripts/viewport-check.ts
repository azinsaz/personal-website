// Viewport matrix: every page in the built sitemap at 390, 768, 1280 and 1440px wide must not overflow horizontally.
// Dev script (not in CI or `npm run build`). Usage: npm run viewport (after npm run build)
//   - documentElement.scrollWidth <= clientWidth
//   - no visible element's box extends past the viewport width, except inside an intentionally scrollable or clipping
//     container (overflow-x auto/scroll/hidden/clip below <body>) and the elements in ALLOWED.
// Drives the system Chrome through puppeteer-core; set CHROME_PATH to use another binary.
import { existsSync, readFileSync } from "node:fs";
import puppeteer, { type Browser } from "puppeteer-core";
import { serveDist } from "./wrangler-server.ts";

const CHROME_PATH =
  process.env["CHROME_PATH"] ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const WIDTHS = [390, 768, 1280, 1440];
const HEIGHT = 900;
// Elements that may sit outside the viewport on purpose, each with its reason.
const ALLOWED: ReadonlyArray<{ selector: string; reason: string }> = [
  { selector: ".skip-link", reason: "parked at left:-9999px until it takes keyboard focus" },
];

if (!existsSync(CHROME_PATH))
  throw new Error(`Chrome not found at ${CHROME_PATH}; set CHROME_PATH`);

const sitemap = readFileSync("dist/sitemap.xml", "utf8");
const paths = [
  ...new Set([
    "/",
    ...[...sitemap.matchAll(/<loc>https:\/\/alizinsaz\.com([^<]*)<\/loc>/g)].map(
      (m) => m[1] ?? "",
    ),
  ]),
];
if (paths.length < 2) throw new Error("dist/sitemap.xml: no URLs found");

type Report = { scrollWidth: number; clientWidth: number; offenders: string[] };

const failures: string[] = [];
const server = await serveDist(true);
// Chrome launches inside the try, so wrangler is stopped even when the launch fails.
let browser: Browser | undefined;
try {
  browser = await puppeteer.launch({ executablePath: CHROME_PATH, headless: true });
  const page = await browser.newPage();
  // Every width loads each page fresh: a cached revisit answers 304, which is not ok().
  await page.setCacheEnabled(false);
  for (const width of WIDTHS) {
    await page.setViewport({ width, height: HEIGHT });
    for (const path of paths) {
      const res = await page.goto(server.base + path, { waitUntil: "load" });
      if (!res?.ok()) {
        failures.push(`${width}px ${path}: HTTP ${res?.status() ?? "no response"}`);
        continue;
      }
      // Equations are typeset by MathJax from the CDN; wait for them so their final width is measured.
      if (await page.$(".ex-eq")) await page.waitForSelector(".ex-eq mjx-container", { timeout: 20_000 });
      await new Promise((resolve) => setTimeout(resolve, 600)); // hero entrance, terminal boot
      const report = await page.evaluate((allowed: string[]): Report => {
        const root = document.documentElement;
        const vw = root.clientWidth;
        const offenders: string[] = [];
        const describe = (el: Element): string =>
          `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}${
            typeof el.className === "string" && el.className ? `.${el.className.trim().split(/\s+/).join(".")}` : ""
          }`;
        for (const el of document.body.querySelectorAll("*")) {
          if (allowed.some((s) => el.closest(s))) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1) continue; // sr-only, empty
          if (rect.right <= vw + 0.5 && rect.left >= -0.5) continue;
          const style = getComputedStyle(el);
          if (style.display === "none" || style.visibility === "hidden") continue;
          let contained = false;
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            if (/auto|scroll|hidden|clip/.test(getComputedStyle(a).overflowX)) {
              contained = true;
              break;
            }
          }
          if (!contained)
            offenders.push(`${describe(el)} [${Math.round(rect.left)}..${Math.round(rect.right)}]`);
        }
        return { scrollWidth: root.scrollWidth, clientWidth: vw, offenders };
      }, ALLOWED.map((a) => a.selector));
      if (report.scrollWidth > report.clientWidth)
        failures.push(`${width}px ${path}: scrollWidth ${report.scrollWidth} > clientWidth ${report.clientWidth}`);
      for (const offender of report.offenders.slice(0, 8))
        failures.push(`${width}px ${path}: ${offender} past viewport`);
    }
  }
} finally {
  await browser?.close();
  await server.stop();
}

if (failures.length > 0) {
  console.error(`viewport-check FAILED (${failures.length}):\n${failures.join("\n")}`);
  process.exitCode = 1;
} else {
  console.log(`viewport-check OK: ${paths.length} pages x ${WIDTHS.length} widths (${WIDTHS.join(", ")})`);
}
