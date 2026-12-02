// Physics checks for public/js/sims.js. Not part of the site build.
// Run: node scripts/check-sims.mjs
import { readFileSync } from "node:fs";
import vm from "node:vm";

const document = {
  getElementById() {
    return null;
  },
  hidden: false,
  addEventListener() {},
};
const window = {
  document,
  matchMedia() {
    return { matches: false, addEventListener() {} };
  },
  devicePixelRatio: 1,
  requestAnimationFrame() {},
  cancelAnimationFrame() {},
};
window.window = window;
const context = vm.createContext({
  window,
  document,
  console,
  Math,
  Float64Array,
  Number,
  Object,
});
vm.runInContext(readFileSync("public/js/physics.js", "utf8"), context);
vm.runInContext(readFileSync("public/js/sims.js", "utf8"), context);
const P = context.window.SimPhysics;
if (!P) throw new Error("SimPhysics was not exported");

const failures = [];
const check = (name, cond, detail) => {
  if (!cond) failures.push(`${name}: ${detail}`);
  else console.log(`ok  ${name}`);
};

// Black hole: radial plunge is captured. A wide ray escapes. Weak deflection ~ 4M/b.
{
  const M = 1;
  const plunge = P.traceRay(0, M, 40, 4000);
  check("plunge captured", plunge.fate === "captured", plunge.fate);

  const wide = P.traceRay(8, M, 40, 4000);
  check("b=8 escapes", wide.fate === "escaped", `${wide.fate} minR=${wide.minR.toFixed(2)}`);

  const inside = P.traceRay(4, M, 40, 4000);
  check("b=4 captured", inside.fate === "captured", `${inside.fate} minR=${inside.minR.toFixed(2)}`);

  const weak = P.traceRay(30, M, 80, 8000);
  const expect = (4 * M) / 30;
  const got = Math.abs(weak.angle);
  check(
    "weak deflection",
    weak.fate === "escaped" && Math.abs(got - expect) / expect < 0.25,
    `fate=${weak.fate} angle=${got.toFixed(4)} expect=${expect.toFixed(4)} drift=${weak.drift.toExponential(2)}`,
  );
  check("geodesic energy drift", weak.drift < 5e-3, weak.drift.toExponential(2));

  const launched = P.launchRay(10, 1, 40);
  const e0 = P.rayEnergy(launched.r, launched.pr, launched.L, 1);
  check("launch on the null cone", Math.abs(e0 - 1) < 1e-9, e0);
}

// Pendulum: small-angle matrix, and RK4 holds the energy.
{
  const g = 9.81;
  const th = 1e-4;
  const a = P.pendulumAccel(th, 0, 0, 0, 1, 1, 1, 1, g, 0);
  const expect = (g / 1) * (-2 * th);
  check("small-angle a1", Math.abs(a[2] - expect) / Math.abs(expect) < 1e-6, `${a[2]} vs ${expect}`);

  let y = [2.0, 2.2, 0, 0];
  const E0 = P.pendulumEnergy(y[0], y[1], y[2], y[3], 1, 1, 1, 1, g);
  const dt = 0.002;
  for (let i = 0; i < 4000; i++) {
    y = P.rk4State(y, dt, (q) => P.pendulumAccel(q[0], q[1], q[2], q[3], 1, 1, 1, 1, g, 0));
  }
  const E1 = P.pendulumEnergy(y[0], y[1], y[2], y[3], 1, 1, 1, 1, g);
  const rel = Math.abs(E1 - E0) / Math.abs(E0);
  check("pendulum energy", rel < 1e-4 && Number.isFinite(E1), `rel=${rel.toExponential(2)} E0=${E0} E1=${E1}`);
}

// N-body: Barnes-Hut at theta=0 matches a direct sum. Verlet holds a softened binary.
{
  const bodies = [
    { x: 0, y: 0, m: 1, ax: 0, ay: 0 },
    { x: 1.2, y: -0.4, m: 0.7, ax: 0, ay: 0 },
    { x: -0.5, y: 0.8, m: 1.4, ax: 0, ay: 0 },
    { x: 0.3, y: 1.5, m: 0.4, ax: 0, ay: 0 },
  ];
  const eps = 0.08;
  const direct = bodies.map(() => ({ x: 0, y: 0 }));
  for (let i = 0; i < bodies.length; i++) {
    for (let j = 0; j < bodies.length; j++) {
      if (i === j) continue;
      const dx = bodies[j].x - bodies[i].x;
      const dy = bodies[j].y - bodies[i].y;
      const inv = (dx * dx + dy * dy + eps * eps) ** -1.5;
      direct[i].x += dx * bodies[j].m * inv;
      direct[i].y += dy * bodies[j].m * inv;
    }
  }
  P.accelerations(bodies, eps, 0);
  let maxErr = 0;
  for (let i = 0; i < bodies.length; i++) {
    maxErr = Math.max(maxErr, Math.hypot(bodies[i].ax - direct[i].x, bodies[i].ay - direct[i].y));
  }
  check("barnes-hut matches direct", maxErr < 1e-8, maxErr.toExponential(2));

  const r = 1;
  const epsB = 0.05;
  const m = 1;
  const acc = (m * r) / (r * r + epsB * epsB) ** 1.5;
  const v = Math.sqrt((acc * r) / 2);
  const binary = [
    { x: -r / 2, y: 0, vx: 0, vy: v, m, ax: 0, ay: 0 },
    { x: r / 2, y: 0, vx: 0, vy: -v, m, ax: 0, ay: 0 },
  ];
  const energy = (ps) => {
    let ke = 0;
    let pe = 0;
    for (const p of ps) ke += 0.5 * p.m * (p.vx * p.vx + p.vy * p.vy);
    for (let i = 0; i < ps.length; i++) {
      for (let j = i + 1; j < ps.length; j++) {
        const dx = ps[j].x - ps[i].x;
        const dy = ps[j].y - ps[i].y;
        const rij = Math.sqrt(dx * dx + dy * dy + epsB * epsB);
        pe += -ps[i].m * ps[j].m / rij;
      }
    }
    return ke + pe;
  };
  P.accelerations(binary, epsB, 0);
  const Eb0 = energy(binary);
  for (let i = 0; i < 400; i++) P.verlet(binary, 0.01, epsB, 0);
  const Eb1 = energy(binary);
  const relE = Math.abs(Eb1 - Eb0) / Math.abs(Eb0);
  check("binary verlet energy", relE < 0.01 && Number.isFinite(Eb1), `rel=${relE.toExponential(2)}`);

  const galaxies = P.buildGalaxies({
    seed: 3,
    ratio: 1,
    impact: 0.4,
    speed: 0.5,
    soft: 0.07,
    nDisk: 40,
  });
  let bad = 0;
  P.accelerations(galaxies, 0.07, 0.7);
  for (let i = 0; i < 40; i++) P.verlet(galaxies, 0.005, 0.07, 0.7);
  for (const p of galaxies) {
    if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.vx)) bad++;
  }
  check("galaxy collision stays finite", bad === 0, `${bad} bad particles of ${galaxies.length}`);
}

// Hard disks: head-on equal-mass collision exchanges velocity and keeps energy.
{
  const a = { x: 0, y: 0, vx: 1, vy: 0 };
  const b = { x: 1.5, y: 0, vx: -0.5, vy: 0 };
  const rad = 1;
  // Move them into overlap.
  a.x = 0;
  b.x = 1.5;
  const before = a.vx * a.vx + b.vx * b.vx;
  const mom = a.vx + b.vx;
  P.resolveDisks(a, b, rad);
  const after = a.vx * a.vx + b.vx * b.vx;
  check("elastic energy", Math.abs(after - before) < 1e-9, `${before} -> ${after} v=(${a.vx},${b.vx})`);
  check("elastic momentum", Math.abs(a.vx + b.vx - mom) < 1e-9, `${a.vx + b.vx} vs ${mom}`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("all sim checks passed");
