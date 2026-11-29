// Publish test (CI and `npm run test:publish`): proves a realistic post goes through the whole pipeline.
//   1. A variant of the fixture whose title the share card cannot draw (φ, no og_image) must fail the build with the
//      share-card error.
//   2. The fixture post (tests/fixtures/publish/) and its image are copied into the site, the full build runs (astro
//      check, astro build, check-dist), and the post must be on every surface: its page, the home list, /field-notes/,
//      the sitemap, the feed, llms.txt, llms-full.txt, /js/data.js and its .md.
// Both builds go to their own output dir (OUT), never dist/, so a deploy of dist/ can never ship the fixture. The copied
// files and OUT are always removed (also on Ctrl-C), so the working tree and dist/ end as they started.
import { spawn } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";

const SLUG = "fixture-publish-check";
const FIXTURE = "tests/fixtures/publish";
const POST = `src/content/field-notes/${SLUG}.md`;
const IMAGES = "public/images";
const IMAGE = `${IMAGES}/${SLUG}.png`;
const ORIGIN = "https://alizinsaz.com";
const UNDRAWABLE_TITLE = "Fixture: why φ breaks the card";
// Build output of this test (gitignored), inside the project so the prerender chunks resolve node_modules.
const OUT = ".test-publish-dist";

// Never overwrite (and then delete) a real file.
for (const path of [POST, IMAGE])
  if (existsSync(path))
    throw new Error(
      `${path} already exists; move it away before running the publish test`,
    );
const createdImages = !existsSync(IMAGES);
const cleanup = (): void => {
  rmSync(POST, { force: true });
  rmSync(IMAGE, { force: true });
  if (createdImages && existsSync(IMAGES)) rmdirSync(IMAGES);
  rmSync(OUT, { recursive: true, force: true });
};
for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    cleanup();
    process.exit(130);
  });
}

const run = (
  command: string,
  args: readonly string[],
): Promise<{ code: number | null; output: string }> =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (output += chunk.toString()));
    child.once("error", reject);
    child.once("close", (code) => resolve({ code, output }));
  });
// `npm run build` (astro check && astro build && check-dist), with OUT as the output dir instead of dist/.
const build = async (): Promise<{ code: number | null; output: string }> => {
  let output = "";
  for (const [command, ...args] of [
    ["node_modules/.bin/astro", "check"],
    ["node_modules/.bin/astro", "build", "--outDir", OUT],
    [process.execPath, "scripts/check-dist.ts", OUT],
  ] as const) {
    const step = await run(command, args);
    output += step.output;
    if (step.code !== 0) return { code: step.code, output };
  }
  return { code: 0, output };
};
const tail = (output: string): string =>
  output.trimEnd().split("\n").slice(-40).join("\n");

const failures: string[] = [];
const expectIn = (file: string, ...needles: string[]): void => {
  const path = `${OUT}/${file}`;
  if (!existsSync(path)) {
    failures.push(`${path}: missing`);
    return;
  }
  const text = readFileSync(path, "utf8");
  for (const needle of needles)
    if (!text.includes(needle)) failures.push(`${path}: lacks ${needle}`);
};

const source = readFileSync(`${FIXTURE}/${SLUG}.md`, "utf8");
const title = /^title: "(.+)"$/m.exec(source)?.[1];
if (title === undefined)
  throw new Error(`${FIXTURE}/${SLUG}.md: no quoted title line`);
rmSync(OUT, { recursive: true, force: true }); // left over from a killed run
try {
  // 1. Undrawable title, no og_image: the build must fail with the share-card error for this file.
  const undrawable = source
    .replace(/^title: .*$/m, `title: "${UNDRAWABLE_TITLE}"`)
    .replace(/^og_image: .*\n/m, "");
  if (
    !undrawable.includes(UNDRAWABLE_TITLE) ||
    undrawable.includes("og_image:")
  )
    throw new Error(
      `${FIXTURE}/${SLUG}.md: could not derive the undrawable-title variant`,
    );
  writeFileSync(POST, undrawable);
  const negative = await build();
  const expected = `${POST}: share card: title "${UNDRAWABLE_TITLE}" has φ U+03C6`;
  if (negative.code === 0)
    failures.push(
      `a title with φ and no og_image built; expected "${expected}…"`,
    );
  else if (!negative.output.includes(expected))
    failures.push(
      `the φ title failed the build, but not with "${expected}…":\n${tail(negative.output)}`,
    );
  else
    console.log(
      `test:publish: φ title without og_image fails the build as expected`,
    );

  // 2. The fixture post with its og_image and in-body image: builds green and reaches every surface.
  copyFileSync(`${FIXTURE}/${SLUG}.md`, POST);
  mkdirSync(IMAGES, { recursive: true });
  copyFileSync(`${FIXTURE}/${SLUG}.png`, IMAGE);
  const positive = await build();
  if (positive.code !== 0)
    failures.push(
      `the fixture post failed the build:\n${tail(positive.output)}`,
    );
  else {
    const href = `/field-notes/${SLUG}`;
    expectIn(
      `field-notes/${SLUG}.html`,
      `>${title}</h1>`,
      `<meta property="og:image" content="${ORIGIN}/images/${SLUG}.png"`,
      `href="/field-notes/cosmic-ocean"`,
      `src="/images/${SLUG}.png"`,
      "Edited with AI assistance",
    );
    expectIn("index.html", `href="${href}"`);
    expectIn("field-notes/index.html", `href="${href}"`);
    expectIn("sitemap.xml", `<loc>${ORIGIN}${href}</loc>`);
    expectIn("feed.xml", `<link>${ORIGIN}${href}</link>`);
    expectIn("llms.txt", `(${ORIGIN}${href})`);
    expectIn("llms-full.txt", `**URL:** ${ORIGIN}${href}`);
    expectIn("js/data.js", `"href": "${href}"`);
    expectIn(
      `field-notes/${SLUG}.md`,
      `](${ORIGIN}/field-notes/cosmic-ocean)`,
      `](${ORIGIN}/images/${SLUG}.png)`,
      "_Edited with AI assistance",
    );
    if (!existsSync(`${OUT}/images/${SLUG}.png`))
      failures.push(`${OUT}/images/${SLUG}.png: missing`);
    if (existsSync(`${OUT}/og/${SLUG}.png`))
      failures.push(
        `${OUT}/og/${SLUG}.png: generated, but the post sets og_image`,
      );
  }
} finally {
  cleanup();
}

if (failures.length > 0) {
  console.error(
    `test:publish FAILED (${failures.length}):\n${failures.map((f) => `  - ${f}`).join("\n")}`,
  );
  process.exitCode = 1;
} else {
  console.log(
    `test:publish OK: ${SLUG} built and is on its page, the home list, /field-notes/, sitemap, feed, llms.txt, llms-full.txt, data.js and .md (built in ${OUT}/, now removed; dist/ untouched)`,
  );
}
