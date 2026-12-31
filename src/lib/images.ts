// Build-time raster images: the site's default and per-post 1200×630 Open Graph cards and the PNG/ICO favicons.
// satori lays out an element tree into an SVG (text as paths, so no system fonts are involved),
// resvg rasterizes it. satori reads woff but not woff2, hence the @fontsource .woff files.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { inflateSync } from "node:zlib";
import { Resvg } from "@resvg/resvg-js";
import satori, { type Font } from "satori";

// The element tree satori lays out: the shape React.createElement returns, inline styles only.
// (satori/jsx's createElement types do not nest under strict TypeScript.) An element with more than
// one child needs display: flex.
type Element = {
  type: "div" | "span";
  props: { style: Record<string, string | number>; children: Child[] };
};
type Child = Element | string;
const h = (
  type: Element["type"],
  style: Element["props"]["style"],
  ...children: Child[]
): Element => ({ type, props: { style, children } });

// Codepoints a WOFF 1.0 font maps to a glyph: the Unicode subtables (formats 4 and 12) of its cmap table.
// satori finds glyphs the same way and draws an empty box for a codepoint no loaded font maps.
const codepointsOf = (file: string, woff: Buffer): Set<number> => {
  if (woff.toString("latin1", 0, 4) !== "wOFF")
    throw new Error(`${file}: not a WOFF 1.0 font`);
  let cmap: Buffer | undefined;
  // Table directory: 20-byte entries after the 44-byte header; a table shorter than its original size is zlib data.
  for (let i = 0; i < woff.readUInt16BE(12); i++) {
    const entry = 44 + 20 * i;
    if (woff.toString("latin1", entry, entry + 4) !== "cmap") continue;
    const offset = woff.readUInt32BE(entry + 4);
    const length = woff.readUInt32BE(entry + 8);
    const table = woff.subarray(offset, offset + length);
    cmap = length < woff.readUInt32BE(entry + 12) ? inflateSync(table) : table;
  }
  if (cmap === undefined) throw new Error(`${file}: no cmap table`);
  const covered = new Set<number>();
  for (let i = 0; i < cmap.readUInt16BE(2); i++) {
    const platform = cmap.readUInt16BE(4 + 8 * i);
    const encoding = cmap.readUInt16BE(6 + 8 * i);
    // Unicode platform, or Windows Unicode (BMP or full repertoire).
    if (platform !== 0 && !(platform === 3 && (encoding === 1 || encoding === 10)))
      continue;
    const at = cmap.readUInt32BE(8 + 8 * i);
    const format = cmap.readUInt16BE(at);
    if (format === 4) {
      // Segments of endCode[], (pad), startCode[], idDelta[], idRangeOffset[]; glyph 0 is "missing".
      const segments = cmap.readUInt16BE(at + 6) / 2;
      const ends = at + 14;
      const starts = ends + 2 * segments + 2;
      const deltas = starts + 2 * segments;
      const rangeOffsets = deltas + 2 * segments;
      for (let s = 0; s < segments; s++) {
        const start = cmap.readUInt16BE(starts + 2 * s);
        const end = cmap.readUInt16BE(ends + 2 * s);
        const delta = cmap.readUInt16BE(deltas + 2 * s);
        const rangeOffset = cmap.readUInt16BE(rangeOffsets + 2 * s);
        for (let c = start; c <= end && c !== 0xffff; c++) {
          const index =
            rangeOffset === 0
              ? c
              : cmap.readUInt16BE(rangeOffsets + 2 * s + rangeOffset + 2 * (c - start));
          if ((rangeOffset === 0 || index !== 0) && ((index + delta) & 0xffff) !== 0)
            covered.add(c);
        }
      }
    } else if (format === 12) {
      // Groups of (startCharCode, endCharCode, startGlyphID).
      for (let g = 0; g < cmap.readUInt32BE(at + 12); g++) {
        const group = at + 16 + 12 * g;
        const first = cmap.readUInt32BE(group);
        const startGlyph = cmap.readUInt32BE(group + 8);
        for (let c = first; c <= cmap.readUInt32BE(group + 4); c++)
          if (startGlyph + c - first !== 0) covered.add(c);
      }
    }
  }
  return covered;
};

const require = createRequire(import.meta.url);
// A face (family and weight) as satori fonts, Latin plus Latin Extended so accented text ("Schrödinger", "Søren") keeps
// its glyphs, with the codepoints those files map. @fontsource has no Greek or math subset for Fraunces; text outside
// the loaded subsets fails the build (ogCardProblems) instead of rendering as empty boxes.
type Face = { label: string; fonts: Font[]; codepoints: Set<number> };
const SUBSETS = ["latin", "latin-ext"] as const;
const face = (
  pkg: "fraunces" | "geist-mono",
  name: string,
  weight: 400 | 500 | 700,
  style: "normal" | "italic" = "normal",
): Face => {
  const fonts: Font[] = [];
  const codepoints = new Set<number>();
  for (const subset of SUBSETS) {
    const file = require.resolve(
      `@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-${style}.woff`,
    );
    const data = readFileSync(file);
    fonts.push({ name, weight, style, data });
    for (const codepoint of codepointsOf(file, data)) codepoints.add(codepoint);
  }
  return { label: `${name} ${weight} ${style} (${SUBSETS.join(", ")})`, fonts, codepoints };
};
const serif = face("fraunces", "Fraunces", 400);
const serifItalic = face("fraunces", "Fraunces", 400, "italic");
const serifMedium = face("fraunces", "Fraunces", 500);
const mono = face("geist-mono", "Geist Mono", 400);
const monoBold = face("geist-mono", "Geist Mono", 700);
const fonts: Font[] = [serif, serifItalic, serifMedium, mono, monoBold].flatMap(
  (entry) => entry.fonts,
);

// The characters of `text` that `face` cannot draw, as "φ U+03C6".
const missingGlyphs = (text: string, face: Face): string[] => {
  const missing = new Set<string>();
  for (const char of text) {
    const codepoint = char.codePointAt(0);
    if (codepoint !== undefined && !face.codepoints.has(codepoint))
      missing.add(`${char} U+${codepoint.toString(16).toUpperCase().padStart(4, "0")}`);
  }
  return [...missing];
};

// Palette from public/css/tokens.css.
const VOID = "#09090d";
const PHOTON = "#f2f2ee";
const MOONLIGHT = "#8d8d93";
const HORIZON = "#1b1b24";
const ACCENT = "#ff8a3c";
const ACCENT_TEXT = "#ffb37a";

// satori lays the tree out at its design size; resvg scales the vector result to `width` pixels.
const png = async (
  element: Element,
  design: { width: number; height: number },
  width: number,
): Promise<Uint8Array<ArrayBuffer>> => {
  const svg = await satori(element, { ...design, fonts });
  const rendered = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
    font: { loadSystemFonts: false },
  }).render();
  return new Uint8Array(rendered.asPng());
};

export type CardText = {
  title: string;
  // Display date, e.g. "2026.04.01".
  date: string;
  tags: readonly string[];
  author: string;
  host: string;
  // Terminal path after "ali@localhost ~", e.g. "/field-notes".
  path: string;
};

// Every text ogCard draws, by field, that its face cannot draw (it would render as empty boxes); empty when the card is
// drawable. The faces are ogCard's: Geist Mono 400 for the path, host, date and tags, Fraunces 400 for the title and
// 500 for the author.
export const ogCardProblems = (card: CardText): string[] =>
  (
    [
      ["path", `ali@localhost ~${card.path}`, mono],
      ["host", card.host, mono],
      ["title", card.title, serif],
      ["author", card.author, serifMedium],
      ["date", card.date, mono],
      ["tags", card.tags.map((tag) => `#${tag}`).join(" "), mono],
    ] as const
  ).flatMap(([field, text, face]) => {
    const missing = missingGlyphs(text, face);
    return missing.length === 0
      ? []
      : [`${field} "${text}" has ${missing.join(", ")}, which ${face.label} cannot draw`];
  });

// The share-card frame both cards use: a terminal path and the host over a rule, the title in Fraunces, then the
// author over a mono meta row (Geist Mono), and an amber dash.
const shareCard = (frame: {
  path: string;
  host: string;
  title: Child;
  titleSize: number;
  author: string;
  meta: Child[];
}): Promise<Uint8Array<ArrayBuffer>> =>
  png(
    h(
      "div",
      {
        width: 1200,
        height: 630,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        padding: "40px 64px 48px",
        backgroundColor: VOID,
        backgroundImage:
          "radial-gradient(circle at 100% 0%, rgba(255, 138, 60, 0.16), rgba(9, 9, 13, 0) 55%)",
        color: PHOTON,
        fontFamily: "Fraunces",
      },
      h(
        "div",
        {
          display: "flex",
          justifyContent: "space-between",
          paddingBottom: 28,
          borderBottom: `1px solid ${HORIZON}`,
          fontFamily: "Geist Mono",
          fontSize: 20,
          color: MOONLIGHT,
        },
        h("span", {}, `ali@localhost ~${frame.path}`),
        h("span", {}, frame.host),
      ),
      h(
        "div",
        {
          flexGrow: 1,
          display: "flex",
          alignItems: "center",
          fontSize: frame.titleSize,
          lineHeight: 1.12,
          letterSpacing: "-0.01em",
          textWrap: "balance",
        },
        frame.title,
      ),
      h(
        "div",
        {
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
        },
        h(
          "div",
          { display: "flex", flexDirection: "column", gap: 12 },
          h("span", { fontSize: 32, fontWeight: 500 }, frame.author),
          h(
            "div",
            {
              display: "flex",
              gap: 18,
              fontFamily: "Geist Mono",
              fontSize: 20,
              color: MOONLIGHT,
            },
            ...frame.meta,
          ),
        ),
        h("div", {
          width: 64,
          height: 4,
          marginBottom: 10,
          backgroundColor: ACCENT,
        }),
      ),
    ),
    { width: 1200, height: 630 },
    1200,
  );

// A post's share card: its title, then the author over the date and tags.
export const ogCard = (post: CardText): Promise<Uint8Array<ArrayBuffer>> => {
  const problems = ogCardProblems(post);
  if (problems.length > 0)
    throw new Error(`share card: ${problems.join("; ")}`);
  return shareCard({
    path: post.path,
    host: post.host,
    title: post.title,
    titleSize: post.title.length > 40 ? 68 : 84,
    author: post.author,
    meta: [
      h("span", {}, post.date),
      ...post.tags.map((tag) => h("span", { color: ACCENT_TEXT }, `#${tag}`)),
    ],
  });
};

// The site's default share card (/og-default.png): the home page's one-liner, with the accents of its h1 in
// src/pages/index.astro, over the name and the city. Names no title and no employer.
export const defaultCard = (who: {
  name: string;
  place: string;
  host: string;
}): Promise<Uint8Array<ArrayBuffer>> => {
  const accent = (text: string): Element =>
    h("span", { fontStyle: "italic", color: ACCENT }, text);
  const line = (...parts: Child[]): Element =>
    h("div", { display: "flex", whiteSpace: "pre" }, ...parts);
  return shareCard({
    path: " /",
    host: who.host,
    title: h(
      "div",
      { display: "flex", flexDirection: "column" },
      line("I build things ", accent("worth making"), ","),
      line("and wonder about things"),
      line(accent("worth knowing"), "."),
    ),
    titleSize: 80,
    author: who.name,
    meta: [h("span", {}, who.place)],
  });
};

// public/favicon.svg as a raster: the amber ">_" on a rounded void square, laid out on the SVG's 32-unit grid
// (font-size 16 at x 3, baseline 23; corner radius 6). Geist Mono bold stands in for the SVG's generic monospace.
export const faviconPng = (size: number): Promise<Uint8Array<ArrayBuffer>> =>
  png(
    h(
      "div",
      {
        width: 32,
        height: 32,
        display: "flex",
        backgroundColor: VOID,
        borderRadius: 6,
      },
      h(
        "span",
        {
          position: "absolute",
          left: 3,
          top: 10,
          fontFamily: "Geist Mono",
          fontWeight: 700,
          fontSize: 16,
          lineHeight: 1,
          color: ACCENT,
        },
        ">_",
      ),
    ),
    { width: 32, height: 32 },
    size,
  );

// A multi-size favicon.ico: one PNG-encoded faviconPng per size (the Vista+ ICO form).
// Layout: ICONDIR (6 bytes), one 16-byte ICONDIRENTRY per image, then the PNG data.
export const faviconIco = async (
  sizes: readonly number[],
): Promise<Uint8Array<ArrayBuffer>> => {
  const images = await Promise.all(
    sizes.map(async (size) => {
      if (!Number.isInteger(size) || size < 1 || size > 256)
        throw new Error(`favicon.ico: size ${size} is not an integer in 1–256`);
      return { size, data: await faviconPng(size) };
    }),
  );
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  for (const [i, { size, data }] of images.entries()) {
    const entry = 6 + 16 * i;
    header.writeUInt8(size % 256, entry); // width; 0 means 256
    header.writeUInt8(size % 256, entry + 1); // height
    header.writeUInt8(0, entry + 2); // no palette
    header.writeUInt8(0, entry + 3); // reserved
    header.writeUInt16LE(1, entry + 4); // colour planes
    header.writeUInt16LE(32, entry + 6); // bits per pixel
    header.writeUInt32LE(data.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += data.length;
  }
  return new Uint8Array(
    Buffer.concat([header, ...images.map((image) => image.data)]),
  );
};
