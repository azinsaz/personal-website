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
  // The sim's canonical field note, linked from its page and its gallery card. That note must list this sim first in
  // `sims`, which embeds it under the note's lede (getPosts checks). Drafts are not linked in production (no page).
  note?: string;
};

export const simulations = [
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
    note: "game-theory-os",
  },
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
    note: "rocks-that-think",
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
    note: "cosmic-ocean",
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
    note: "joy-of-finding-out",
  },
  {
    slug: "black-hole",
    title: "Black hole",
    description:
      "Parallel light around a Schwarzschild black hole. Rays bend, skim the photon sphere, or fall in. The shadow is what never comes back.",
    eq: "b = 3√3 M",
    blurb:
      "Null geodesics around a Schwarzschild black hole. Some rays bend and escape, some orbit the photon sphere, and the rest make the shadow.",
    keywords: ["physics", "relativity", "interactive", "simulation"],
    updated: "2026-12-02",
    note: "black-hole",
  },
  {
    slug: "galaxies",
    title: "Galaxy collision",
    description:
      "Two disk galaxies on a collision course. Newtonian N-body, leapfrog in time. The tidal tails are gravity, not a painted spiral.",
    eq: "a = Gm / (r²+ε²)",
    blurb:
      "Two disks of stars and a softened Newtonian force. Tidal tails grow because the orbits cannot all stay circular. Nothing here is drawn by hand.",
    keywords: ["physics", "gravity", "interactive", "simulation"],
    updated: "2026-12-02",
    note: "galaxy-collision",
  },
  {
    slug: "maxwell",
    title: "Maxwell's demon",
    description:
      "A box of hard disks and a door with a preference. Gas entropy falls while the demon is on. Its memory is the part the second law keeps.",
    eq: "S = −k Σ p ln p",
    blurb:
      "Elastic hard disks in a box. A door that sorts fast from slow makes the gas look like it beat the second law, until you count the demon's memory.",
    keywords: ["physics", "thermodynamics", "interactive", "simulation"],
    updated: "2026-12-02",
    note: "maxwells-demon",
  },
  {
    slug: "pendulum",
    title: "Double pendulum",
    description:
      "Two joints and a chaotic trail. Drag a bob or change gravity. Deterministic motion, integrated with classical Runge-Kutta, that will not repeat.",
    eq: "L(θ, θ̇)",
    blurb:
      "One pendulum keeps time. Hang a second bob from the first and the path forgets where it started. Drag it. The energy on the readout is the integrator's report card.",
    keywords: ["math", "physics", "chaos", "interactive", "simulation"],
    updated: "2026-12-02",
    note: "double-pendulum",
  },
] as const satisfies readonly Simulation[];

export type SimSlug = (typeof simulations)[number]["slug"];

// The home page opens on this sim, above the fold, with this caption. One constant, so there is only ever one hero.
export const heroSim = {
  slug: "pendulum",
  caption: "Double pendulum. Two joints, no noise, and a path that never repeats.",
} as const satisfies { slug: SimSlug; caption: string };

export const simHref = (slug: SimSlug): string => `/simulations/${slug}`;
