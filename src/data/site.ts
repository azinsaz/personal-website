// Single source of truth for identity. Pages, JSON-LD and the generated /js/data.js read from here,
// so a job or city change is an edit in this file only.

export type CareerEntry = {
  name: string;
  // A venture (founder or co-founder, no end) is an Organization the Person founded; employment is work history.
  relation: "employment" | "founder" | "co-founder";
  role: string;
  start: number;
  end?: number;
  url: string;
  blurb: string;
  // The long write-up at /work/<story> (src/content/work/<story>.md), linked from the /about card.
  story?: string;
};

// Side projects (software) and things made with CAD and a 3D printer (making), listed on /about after the ventures.
// No link until the code is public. An image is a render or photo of the real thing, never stock.
export type Project = {
  name: string;
  kind: "software" | "making";
  year: number;
  summary: string;
  image?: { src: string; width: number; height: number; alt: string };
};

export type Headshot = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

const rescale: CareerEntry = {
  name: "Rescale",
  relation: "employment",
  role: "senior AI engineer",
  start: 2026,
  url: "https://rescale.com",
  blurb:
    "AI for Rescale's digital engineering platform: HPC, modeling and simulation, built for the AI era.",
};

// Newest first; this order is the Career list and the terminal's `projects` order.
const career: readonly CareerEntry[] = [
  rescale,
  {
    name: "Propilot",
    relation: "co-founder",
    role: "co-founder & CTO",
    start: 2025,
    url: "https://propilot.tech",
    story: "propilot",
    blurb:
      "AI property manager for small operators. It does the prep on leasing, screening, inspections and maintenance; the operator makes the call.",
  },
  {
    name: "Eigen FinTech",
    relation: "founder",
    role: "founder & CEO",
    start: 2021,
    url: "https://eigenfintech.com",
    story: "eigen",
    // A fund: public copy covers what it is and the engineering, never returns, AUM, strategy logic or an offer.
    blurb: "Algorithmic quantitative trading firm. Systematic strategies, researched and run live on a platform built in-house.",
  },
  {
    name: "Autodesk",
    relation: "employment",
    role: "software developer",
    start: 2024,
    end: 2026,
    url: "https://autodesk.com",
    blurb:
      "Multi-AI-Agent automation frameworks. FastMCP pipelines, agentic CI/CD, LLM observability.",
  },
  {
    name: "Spark Microsystems",
    relation: "employment",
    role: "software developer",
    start: 2021,
    end: 2024,
    url: "https://sparkmicro.com",
    blurb:
      "DevOps and QA automation for ultra-low-power wireless semiconductor company.",
  },
];

const location = {
  city: "Vancouver",
  full: "Vancouver, British Columbia, Canada",
};

const givenName = "Ali";
const familyName = "Zinsaz";
const name = `${givenName} ${familyName}`;

export const site: {
  origin: string;
  // Default 1200×630 social card (site-absolute path).
  ogImage: string;
  // First publish of the identity pages (ISO date); /about's ProfilePage dateCreated.
  created: string;
  // Last edit of the identity the home page shows (ISO date). The home sitemap lastmod is the later of this and the newest post.
  updated: string;
  name: string;
  givenName: string;
  familyName: string;
  // Work history only: the Person schema's jobTitle/worksFor, the Career list, the terminal's `projects` and the
  // llms.txt Career section. Never in a hero, heading, <title> or Open Graph title (scripts/check-dist.ts enforces it).
  jobTitle: string;
  employer: CareerEntry;
  location: typeof location;
  profiles: Record<
    "github" | "gitlab" | "x" | "linkedin" | "instagram",
    string
  >;
  career: readonly CareerEntry[];
  projects: readonly Project[];
  // Discord is a direct-message link (its user page shows no public profile), so it is not a JSON-LD sameAs.
  contacts: { email: string; discord: string; note: string };
  beliefs: readonly { title: string; body: string }[];
  whoami: readonly { k: string; v: string; acc?: true }[];
  knowsAbout: readonly string[];
  headshot?: Headshot;
} = {
  origin: "https://alizinsaz.com",
  ogImage: "/og-default.png",
  created: "2026-11-29",
  updated: "2026-12-02",
  name,
  givenName,
  familyName,
  jobTitle: "Senior AI Engineer",
  employer: rescale,
  location,
  // Each is a rel=me link in the footer and on /about, and the Person's JSON-LD sameAs, in this order.
  profiles: {
    github: "https://github.com/azinsaz",
    gitlab: "https://gitlab.com/azinsaz",
    x: "https://x.com/azinsaz",
    linkedin: "https://www.linkedin.com/in/ali-zinsaz/",
    instagram: "https://www.instagram.com/ali_zinsaz",
  },
  career,
  projects: [
    {
      name: "terra-gpt",
      kind: "software",
      year: 2025,
      summary:
        "A side project for asking questions about any place on Earth. An orchestrator agent routes each question to a data agent or a vision agent, each behind its own MCP server, with pluggable LLM providers (OpenAI, Anthropic, Google, xAI, Ollama). The orchestrator and shared core are built; wiring in satellite imagery from Sentinel, Landsat and MODIS through Google Earth Engine was the next phase. FastAPI backend; React, TypeScript and Vite frontend with a map.",
    },
    {
      name: "Blueprintron",
      kind: "software",
      year: 2025,
      summary:
        "A side project for construction material takeoff: upload a blueprint PDF, pick the materials, get quantities back. The PDF goes to the OpenAI Responses API with a strict prompt that returns a tab-separated summary plus a JSON audit of every calculation: the steps, the source snippet, and a confidence score per line that stays low whenever something is assumed. Streamlit UI, a CLI, and Docker.",
    },
    {
      name: "Gridfinity tool drawers",
      kind: "making",
      year: 2026,
      summary:
        "A modular storage system for a tool chest on the 42 mm Gridfinity grid: baseplates split into pieces that fit the print bed, custom bins modeled in SolidCraft, and two-colour labels for every hardware and cable drawer. A small Python generator lays out each label's text and icon, writes a SolidCraft batch file for it, and renders a preview sheet. Printed on a Bambu Lab X2D, with AI in the loop from design to CAD scripting.",
      image: {
        src: "/images/making/gridfinity-cable-labels.png",
        width: 1200,
        height: 690,
        alt: "Render of thirteen cable-drawer labels for HDMI, DisplayPort, USB, MagSafe, power and audio cables, each with an icon and bold lettering.",
      },
    },
  ],
  contacts: {
    email: "azinsaz@gmail.com",
    discord: "https://discord.com/users/710936839640449075",
    note: 'Replies within 72h for real things. Cold outreach about physics, cosmology, or "the weird idea you had in the shower" jumps the queue.',
  },
  beliefs: [
    {
      title: "Agnostic Autonomy",
      body: "Nationalism is an outdated protocol; borders are violent fictions. I don't know if a prime mover exists, but I am certain the universe has no designated jurisdictions. Code transcends geography; so should human movement.",
    },
    {
      title: "Optimistic Nihilism",
      body: "The cosmos owes us no meaning, and it is wildly liberating to compile our own. Memento mori isn't morbid; it is the ultimate compiler warning. We are briefly coherent stardust building things that won't last, which is precisely why we must build them beautifully.",
    },
    {
      title: "Scientific Rigor",
      body: "Science and art are identical projects running on different hardware: both attempt to compress the infinite universe into a format humans can hold. But a model is never the territory. We measure rigorously, knowing our tools are small.",
    },
    {
      title: "Calibrated Humility",
      body: 'Certainty is a cognitive vulnerability. Ideology is simply a frozen answer to a question that must remain open. I do not believe in believing. "I don\'t know" is the highest-resolution map of reality we possess.',
    },
    {
      title: "Automation as Sovereignty",
      body: "Eliminating toil is a moral imperative, not a productivity hack. Machines exist to handle the deterministic, freeing consciousness to experience the absurd. We automate the repetitive to reclaim the only finite resource we have: time.",
    },
  ],
  whoami: [
    { k: "name", v: name, acc: true },
    {
      k: "makes",
      v: "software & AI · CAD & 3D prints · physics simulations",
      acc: true,
    },
    {
      k: "training",
      v: "physics & engineering; kept both, regretted neither",
    },
    {
      k: "doing",
      v: "building autonomous AI systems, quantitative models, and striving for systemic autonomy",
    },
    {
      k: "curious",
      v: "cosmology · epistemology · AI alignment · global pacifism",
    },
    {
      k: "believes",
      v: "we are briefly coherent stardust. the universe owes us no meaning, so we must compile our own.",
    },
    {
      k: "home",
      v: `${location.city} (for now) · Earth (temporarily) · universe (permanently)`,
      acc: true,
    },
  ],
  knowsAbout: [
    "physics",
    "quantum mechanics",
    "artificial intelligence",
    "machine learning",
    "large language models",
    "retrieval-augmented generation",
    "quantitative trading",
    "philosophy",
    "cosmology",
    "game theory",
    "automation",
    "computer-aided design",
    "3D printing",
  ],
};

// Display year range: "2026–now" while ongoing, "2024–2026" once ended.
export const careerYears = (entry: CareerEntry): string =>
  `${entry.start}–${entry.end ?? "now"}`;
