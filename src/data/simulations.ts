// Simulation metadata, the single source for the /simulations/ cards, each sim page's head and prev/next,
// the sitemap, llms.txt and the field-notes `sims` field. Array order is the nav and card order.
// Each page's prose and canvas markup live in src/pages/simulations/<slug>.astro.

export type Simulation = {
  slug: string;
  title: string;
  // Meta, Open Graph, JSON-LD and llms.txt description.
  description: string;
  // Card equation and blurb on /simulations/.
  eq: string;
  blurb: string;
  // JSON-LD keywords.
  keywords: readonly string[];
  // Last content change (ISO date): the sitemap lastmod.
  updated: string;
};

export const simulations = [
  {
    slug: "higgs",
    title: "Higgs collision",
    description:
      "Interactive CMS event display at √s = 13 TeV. Charged particles spiral in a 3.8 T solenoid; drag the magnetic field slider and watch the curvature change.",
    eq: "pp → H → γγ",
    blurb:
      "CMS event display at √s = 13 TeV. Charged particles spiraling in a 3.8 T solenoid. The 125 GeV excess that took 50 years and 10,000 people to find.",
    keywords: ["physics", "interactive", "simulation"],
    updated: "2026-04-26",
  },
  {
    slug: "lorenz",
    title: "Lorenz attractor",
    description:
      "The strange attractor that started chaos theory. Three ODEs, completely deterministic, completely unforecastable.",
    eq: "dx/dt = σ(y−x)",
    blurb:
      "Three ordinary differential equations. Nothing hidden, nothing random, nothing quantum. And, in practice, completely unforecastable. The first chaos.",
    keywords: ["math", "physics", "interactive", "simulation"],
    updated: "2026-04-26",
  },
  {
    slug: "golden",
    title: "Golden spiral",
    description:
      "A logarithmic spiral with the golden ratio as its growth factor. The math is real. The cultural mythology is mostly post-hoc pattern matching.",
    eq: "φ = (1+√5)/2",
    blurb:
      'A logarithmic spiral with a famous growth factor. The math is real; the "nature loves φ" claim is mostly post-hoc pattern matching. But plants and shadows, yes.',
    keywords: ["math", "physics", "interactive", "simulation"],
    updated: "2026-04-26",
  },
  {
    slug: "gabriel",
    title: "Gabriel's horn",
    description:
      "Finite volume, infinite surface area. You can fill it with paint but cannot paint the inside of it. The shape that made calculus look like a magic trick.",
    eq: "V = π · A → ∞",
    blurb:
      'Finite volume. Infinite surface area. You can fill it with paint but you cannot paint the inside of it. The first time most students realize "infinite" comes in different sizes.',
    keywords: ["math", "physics", "interactive", "simulation"],
    updated: "2026-04-26",
  },
  {
    slug: "lissajous",
    title: "Lissajous figure",
    description:
      "Two perpendicular sine waves. Closed curves when the frequency ratio is rational. Pre-digital oscilloscope tuning, made interactive.",
    eq: "x = sin(at+δ), y = sin(bt)",
    blurb:
      "Two perpendicular sine waves. Closed when the frequency ratio is rational. Phase drift turns the math into a movie. Pre-digital oscilloscopes used these to tune signals by eye.",
    keywords: ["math", "physics", "interactive", "simulation"],
    updated: "2026-04-26",
  },
] as const satisfies readonly Simulation[];

export type SimSlug = (typeof simulations)[number]["slug"];

export const simHref = (slug: SimSlug): string => `/simulations/${slug}`;
