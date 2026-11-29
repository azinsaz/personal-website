// Build-time raster images: the PNG/ICO favicons.
// satori lays out an element tree into an SVG (text as paths, so no system fonts are involved),
// resvg rasterizes it. satori reads woff but not woff2, hence the @fontsource .woff files.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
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

const require = createRequire(import.meta.url);
// Latin plus Latin Extended for each face, so accented text ("Schrödinger", "Søren") keeps its glyphs.
const face = (
  pkg: "geist-mono",
  name: string,
  weight: 700,
): Font[] =>
  ["latin", "latin-ext"].map((subset) => ({
    name,
    weight,
    style: "normal",
    data: readFileSync(
      require.resolve(
        `@fontsource/${pkg}/files/${pkg}-${subset}-${weight}-normal.woff`,
      ),
    ),
  }));
const fonts: Font[] = [...face("geist-mono", "Geist Mono", 700)];

// Palette from public/css/tokens.css.
const VOID = "#09090d";
const ACCENT = "#ff8a3c";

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
