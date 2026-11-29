# Ali — personal site

Terminal-hero personal site. Cosmos-as-OS metaphor on the left (boot + live
dmesg), interactive terminal as the hero, editorial content below.

## Structure

```
site/
├── index.html
├── css/
│   ├── tokens.css     — design tokens, reset, base typography
│   ├── layout.css     — page layout + components (sidebar, terminal, palette, below-fold)
│   └── effects.css    — ambient glow, scanlines, keyframes
└── js/
    ├── data.js        — generated at build time (src/pages/js/data.js.ts); not in the repo
    ├── sidebar.js     — boot + dmesg stream engine
    ├── terminal.js    — command interpreter + prompt + chip-type animation
    ├── palette.js     — ⌘K fuzzy-search palette
    └── app.js         — init, keyboard, clock, scroll observers, below-fold
```

## Editing content

- **`src/data/site.ts`** — identity (name, job title, employer, location),
  profiles, career, contact, beliefs, whoami, boot lines and quips
- **`src/content/field-notes/<slug>.md`** — one Markdown file per essay; the
  frontmatter schema is in `src/content.config.ts`, body rules in `src/lib/posts.ts`

`/js/data.js` (the `DATA` and `PALETTE_GROUPS` globals the terminal, sidebar and
⌘K palette read) is generated from both by `src/pages/js/data.js.ts`.

## Terminal commands

The hero terminal accepts:

```
whoami      — identity key-values
projects    — project list with blurbs
writing     — essay list
beliefs     — short manifesto + questions
contact     — contact links
ls          — directory-style listing
help        — command list
clear       — clear the terminal
```

Single-letter aliases: `w p r b c l ?`. Tab completes. ↑↓ scrolls history.
⌘L clears.

## Keyboard shortcuts (whole page)

```
⌘K  / /     open the command palette
W/P/R/B/C/L chip-type the matching command into the hero terminal
?           run help
esc         close palette / dismiss
```

## Serving locally

Site files live in `public/`; Astro copies them to `dist/`, which is the only deployed directory.

```
npm ci
npm run build      # astro check + astro build + scripts/check-dist.ts
npm run preview    # wrangler dev: serves dist/ with Cloudflare's clean-URL rules
npm run parity     # dist/ vs the pre-migration site (commit c508b62)
npm run probe:local
```

## Deploying

Cloudflare Workers static assets from `dist/` (`wrangler.jsonc`). CI (`.github/workflows/ci.yml`)
runs build, parity and probe:local on every PR and on `main`.

## Design notes

- **Accent** is `#ff8a3c` (saturated amber). Used sparingly: command names,
  the pulsing status dot, hover states on essays, the gradient line at the
  top of the terminal, the palette glow.
- **Typography**: Space Grotesk for display, Inter for body, JetBrains Mono
  for terminal chrome and metadata.
- **Base** is a cool-tinted near-black (`#09090d`). All hairline borders at
  `#1b1b24`.
- **Ambient glow** is a large soft radial at the top-right (`effects.css`).
  The **scanline texture** is a repeating gradient at 2% opacity.

## Operations

Manual Cloudflare steps (not in code):

- **www redirect:** add a proxied `www` DNS record (e.g. `AAAA www 100::`), then a
  Single Redirect rule: `www.alizinsaz.com/*` -> `https://alizinsaz.com/${1}`, 301.
- **workers.dev:** the default URL stays enabled; `_headers` sends
  `X-Robots-Tag: noindex` on it. Confirm in Workers & Pages > Settings > Domains & Routes.
- **Bot Fight Mode:** review in Security > Bots. Free-plan Bot Fight Mode has been
  reported to challenge Googlebot; turn it off if search crawlers are blocked.
- **Probe after every deploy:** `node scripts/probe.ts https://alizinsaz.com`
  (locally: `npm run build && npm run probe:local`).
