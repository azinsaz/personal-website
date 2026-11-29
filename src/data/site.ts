// Single source of truth for identity. Pages, JSON-LD and the generated /js/data.js read from here,
// so a job or city change is an edit in this file only.

export type CareerEntry = {
  name: string;
  relation: "employment" | "founder";
  role: string;
  start: number;
  end?: number;
  url: string;
  blurb: string;
};

export type Headshot = {
  src: string;
  width: number;
  height: number;
  alt: string;
};

// Kernel-log line: text plus a CSS class (ok, acc, mute or "").
export type LogLine = { t: string; c: "" | "ok" | "acc" | "mute" };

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
    name: "ProPilot",
    relation: "founder",
    role: "co-founder & CTO",
    start: 2025,
    url: "https://propilot.tech",
    blurb:
      "AI operating system for property management. Autonomous screening, compliance, communication.",
  },
  {
    name: "Eigen FinTech",
    relation: "founder",
    role: "founder & CEO",
    start: 2021,
    url: "https://eigenfintech.com",
    blurb:
      "Algorithmic quantitative trading platform. 26+ ML strategies. Built on 30 years of trading intuition.",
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
  latitude: 49.3,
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
  // Public-facing role line (hero label, home <title>, meta description, whoami). Deliberately names no
  // employer; jobTitle/employer stay in the Person schema, /about and the Career list.
  headline: string;
  jobTitle: string;
  employer: CareerEntry;
  location: typeof location;
  profiles: Record<"github" | "gitlab" | "x" | "linkedin" | "instagram", string> & {
    // A Discord user URL shows no name, so the handle is kept for display.
    discord: { url: string; handle: string };
  };
  career: readonly CareerEntry[];
  contacts: { email: string; note: string };
  beliefs: readonly { title: string; body: string }[];
  whoami: readonly { k: string; v: string; acc?: true }[];
  boot: readonly LogLine[];
  bootEasterEggs: readonly (readonly LogLine[])[];
  quips: readonly string[];
  knowsAbout: readonly string[];
  headshot?: Headshot;
} = {
  origin: "https://alizinsaz.com",
  ogImage: "/og-default.png",
  created: "2026-11-29",
  updated: "2026-11-29",
  name,
  givenName,
  familyName,
  headline: "AI Engineer & Founder",
  jobTitle: "Senior AI Engineer",
  employer: rescale,
  location,
  // All are rel=me links in the home footer. All but Discord are the Person's JSON-LD sameAs, in this order.
  profiles: {
    github: "https://github.com/azinsaz",
    gitlab: "https://gitlab.com/azinsaz",
    x: "https://x.com/azinsaz",
    linkedin: "https://www.linkedin.com/in/ali-zinsaz/",
    instagram: "https://www.instagram.com/ali_zinsaz",
    discord: { url: "https://discord.com/users/azinsaz", handle: "azinsaz" },
  },
  career,
  contacts: {
    email: "azinsaz@gmail.com",
    note: 'Replies within 72h for real things. Cold outreach about physics, cosmology, or "the weird idea you had in the shower" jumps the queue.',
  },
  beliefs: [
    {
      title: "Agnostic Autonomy",
      body: "Nationalism is an outdated protocol; borders are violent fictions. I don't know if a prime mover exists, but I am certain the universe has no designated jurisdictions. Code transcends geography — so should human movement.",
    },
    {
      title: "Optimistic Nihilism",
      body: "The cosmos owes us no meaning, and it is wildly liberating to compile our own. Memento mori isn't morbid; it is the ultimate compiler warning. We are briefly coherent stardust building things that won't last — which is precisely why we must build them beautifully.",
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
      k: "role",
      v: "ai engineer & founder",
      acc: true,
    },
    {
      k: "training",
      v: "physics & engineering — kept both, regretted neither",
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
  boot: [
    { t: "// cosmos bios · rev 13.8 · booted from tty/milky-way", c: "mute" },
    { t: "", c: "" },
    { t: "[    0.000012] probing spacetime curvature", c: "" },
    { t: "[    0.000047]   curvature ok · loading /universe", c: "ok" },
    { t: "[    0.000121] loading physics.ko", c: "" },
    { t: "[    0.000304]   general relativity             ok", c: "ok" },
    { t: "[    0.000587]   quantum field theory           ok", c: "ok" },
    { t: "[    0.001102] loading automation.ko", c: "" },
    { t: "[    0.001402]   multi-agent systems            ok", c: "ok" },
    { t: "[    0.001688]   llm observability              ok", c: "ok" },
    { t: "[    0.001888] loading fintech.ko", c: "" },
    { t: "[    0.002014]   eigen auto-traders             ok", c: "ok" },
    { t: "[    0.002200] loading proptech.ko", c: "" },
    { t: "[    0.002401]   propilot mvp                   ok", c: "ok" },
    { t: "[    0.002688] loading philosophy.ko", c: "" },
    { t: "[    0.003014]   agnostic autonomy              ok", c: "ok" },
    { t: "[    0.003501]   optimistic nihilism            ok", c: "ok" },
    { t: "[    0.003990]   free will                      ??", c: "acc" },
    { t: "[    0.004412]   (see: bugs section of man curious)", c: "mute" },
    { t: "[    0.005914] mounting ~/ventures (readonly)", c: "" },
    { t: "[    0.006388] starting d(a)emon: curiosity ... ok", c: "ok" },
    {
      t: `[    0.006902] network: ${location.latitude}° N / 13.8 Gyr from bang`,
      c: "",
    },
    { t: "[    0.007021] ready.", c: "ok" },
    { t: "", c: "" },
    { t: "last login: 13.8 Gyr ago, on tty/milky-way", c: "mute" },
  ],
  // Rare boot lines; sidebar.js splices one pair in on about 1 in 5 boots.
  bootEasterEggs: [
    [
      {
        t: "[    0.005450]   warning: observer effect detected in ~/inbox",
        c: "acc",
      },
      { t: "[    0.005523]   (collapsing wavefunction quietly)", c: "mute" },
    ],
    [
      { t: "[    0.005450]   kernel panic: reality divided by zero", c: "acc" },
      {
        t: "[    0.005541]   recovering · consensus narrative restored",
        c: "mute",
      },
    ],
    [
      { t: "[    0.005450]   anomaly: cat in box · state unread", c: "acc" },
      { t: "[    0.005516]   deferring to qm/copenhagen.ko", c: "mute" },
    ],
    [
      {
        t: "[    0.005450]   ntp drift: 42 ms behind the arrow of time",
        c: "acc",
      },
      { t: "[    0.005538]   (close enough · continuing)", c: "mute" },
    ],
    [
      {
        t: "[    0.005450]   heisenberg.ko: uncertain whether to load",
        c: "acc",
      },
      { t: "[    0.005541]   loaded anyway · observationally ok", c: "ok" },
    ],
  ],
  quips: [
    "curiosityd: still wondering",
    "gc: freed 0.03 MB of outdated beliefs",
    'cron: essay scheduled — due "when ready"',
    `net: ${location.latitude}°N · still receiving signal from the early universe`,
    "propilot.ko: 47 tenants screened overnight",
    "eigen.ko: signal generated · position held",
    "cosmology.ko: dark matter still missing",
    "d(a)emon curiosityd: new question queued",
    "mem: 2.7 GB of unfinished ideas",
    'thought: "what if time is just memory with vibes"',
    "idle: staring at the sky again",
    "rng: observed a strange coincidence — flagged",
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
  ],
};

// Display year range: "2026—" while ongoing, "2024–2026" once ended.
export const careerYears = (entry: CareerEntry): string =>
  entry.end === undefined ? `${entry.start}—` : `${entry.start}–${entry.end}`;
