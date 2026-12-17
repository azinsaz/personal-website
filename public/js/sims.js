/* sims.js: black hole, galaxy collision, Maxwell's demon, double pendulum.
   Loaded after physics.js, which owns PhysicsDemos.register.
   Each demo is its own instance (closed-over params), same contract as physics.js.

   Integrators, in short:
     black-hole  classical 4th-order Runge-Kutta on the Schwarzschild null geodesic
     galaxies    velocity Verlet (kick-drift-kick) with Barnes-Hut forces
     maxwell     semi-implicit Euler plus iterative equal-mass elastic impulses
     pendulum    classical 4th-order Runge-Kutta on the Euler-Lagrange accelerations
   Geometry: G = c = 1 where a sim is relativistic or gravitational. */

(function () {
  if (!window.PhysicsDemos || typeof window.PhysicsDemos.register !== "function") {
    console.error("sims.js: load physics.js first");
    return;
  }

  const C_BG = "rgb(13, 13, 18)";
  const AMBER = "rgba(255, 179, 122, ALPHA)";
  const AMBER_DIM = "rgba(255, 138, 60, ALPHA)";
  const GREEN = "rgba(168, 239, 170, ALPHA)";
  const alpha = (template, a) => template.replace("ALPHA", a);
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

  // Lighter work on a phone-width screen or when the reader asked to save data (Save-Data).
  const lowBudget = () =>
    (typeof window.matchMedia === "function" &&
      window.matchMedia("(max-width: 800px)").matches) ||
    Boolean(window.navigator && window.navigator.connection && window.navigator.connection.saveData);

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function rand() {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function fillBg(ctx, W, H) {
    ctx.fillStyle = C_BG;
    ctx.fillRect(0, 0, W, H);
  }

  /* ── Black hole: Schwarzschild null geodesics ─────────
     State y = [r, φ, p_r], E = 1, L conserved.
     dr/dλ = p_r
     dφ/dλ = L / r²
     dp_r/dλ = (L² / r³) (1 − 3M/r)
     which is the affine form of (dr/dλ)² = E² − (L²/r²)(1 − 2M/r). */

  function rk4(y, h, f) {
    const k1 = f(y);
    const y2 = [y[0] + (k1[0] * h) / 2, y[1] + (k1[1] * h) / 2, y[2] + (k1[2] * h) / 2];
    const k2 = f(y2);
    const y3 = [y[0] + (k2[0] * h) / 2, y[1] + (k2[1] * h) / 2, y[2] + (k2[2] * h) / 2];
    const k3 = f(y3);
    const y4 = [y[0] + k3[0] * h, y[1] + k3[1] * h, y[2] + k3[2] * h];
    const k4 = f(y4);
    return [
      y[0] + ((k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]) * h) / 6,
      y[1] + ((k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]) * h) / 6,
      y[2] + ((k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]) * h) / 6,
    ];
  }

  function geodesicDeriv(y, L, M) {
    const r = y[0];
    const pr = y[2];
    const r2 = r * r;
    const dpr = ((L * L) / (r2 * r)) * (1 - (3 * M) / r);
    return [pr, L / r2, dpr];
  }

  // Horizontal ray in the coordinate chart, aimed +x, impact parameter b (signed),
  // starting at x = −D. Returns null if the start sits inside the photon region.
  function launchRay(b, M, D) {
    const x = -D;
    const y = b;
    const r = Math.hypot(x, y);
    if (r <= 2.2 * M) return null;
    const phi = Math.atan2(y, x);
    const s = Math.sin(phi);
    const c = Math.cos(phi);
    const inside = 1 - ((2 * M) / r) * s * s;
    if (inside <= 1e-6) return null;
    const k = 1 / Math.sqrt(inside);
    return { r, phi, pr: k * c, L: k * -s * r };
  }

  function rayEnergy(r, pr, L, M) {
    return pr * pr + ((L * L) / (r * r)) * (1 - (2 * M) / r);
  }

  function stepSize(r, M) {
    if (r < 8 * M) return 0.012 * M * clamp((r - 2 * M) / (3 * M), 0.18, 1);
    return clamp(0.045 * Math.sqrt(r * M), 0.02 * M, 0.12 * r * 0.15 + 0.04 * M);
  }

  // fate: "captured" | "orbit" | "escaped"
  function traceRay(b, M, D, maxSteps) {
    const launched = launchRay(b, M, D);
    if (!launched) return { fate: "captured", pts: [], minR: 0, angle: 0, L: 0, drift: 0 };
    let r = launched.r;
    let phi = launched.phi;
    let pr = launched.pr;
    const L = launched.L;
    const pts = [{ r, phi }];
    let minR = r;
    let drift = 0;
    let fate = "orbit";
    const limit = maxSteps || 1600;
    for (let n = 0; n < limit; n++) {
      const h = stepSize(r, M);
      const next = rk4([r, phi, pr], h, (y) => geodesicDeriv(y, L, M));
      r = next[0];
      phi = next[1];
      pr = next[2];
      if (!Number.isFinite(r) || r < 2.02 * M) {
        fate = "captured";
        break;
      }
      if (r < minR) minR = r;
      if ((n & 1) === 0) pts.push({ r, phi });
      const e = rayEnergy(r, pr, L, M);
      const err = Math.abs(e - 1);
      if (err > drift) drift = err;
      if (minR < launched.r * 0.98 && r > D * 0.92 && pr > 0) {
        fate = "escaped";
        pts.push({ r, phi });
        break;
      }
    }
    const dphi = L / (r * r);
    const dx = pr * Math.cos(phi) - Math.sin(phi) * (L / r);
    const dy = pr * Math.sin(phi) + Math.cos(phi) * (L / r);
    const angle = Math.atan2(dy, dx);
    return { fate, pts, minR, angle, L, drift, dphi };
  }

  function paintHole(ctx, W, H, s, zoom) {
    fillBg(ctx, W, H);
    const M = s.M;
    const scale = (zoom * Math.min(W, H) * 0.46) / 16;
    const cx = W * 0.52;
    const cy = H * 0.5;
    const xy = (r, phi) => [cx + scale * r * Math.cos(phi), cy - scale * r * Math.sin(phi)];
    const maxSeg = Math.min(W, H) * 0.2;

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.clip();

    const bCrit = 3 * Math.sqrt(3) * M;
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = alpha(AMBER_DIM, 0.28);
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(0, cy - scale * bCrit);
    ctx.lineTo(W, cy - scale * bCrit);
    ctx.moveTo(0, cy + scale * bCrit);
    ctx.lineTo(W, cy + scale * bCrit);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = alpha(AMBER, 0.45);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(cx, cy, scale * 3 * M, 0, Math.PI * 2);
    ctx.stroke();

    for (const ray of s.rays) {
      if (ray.pts.length < 2) continue;
      ctx.beginPath();
      let prev = null;
      for (let i = 0; i < ray.pts.length; i++) {
        const p = xy(ray.pts[i].r, ray.pts[i].phi);
        if (!prev || Math.hypot(p[0] - prev[0], p[1] - prev[1]) > maxSeg) ctx.moveTo(p[0], p[1]);
        else ctx.lineTo(p[0], p[1]);
        prev = p;
      }
      ctx.strokeStyle = ray.fate === "escaped" ? alpha(AMBER, 0.72) : alpha(GREEN, 0.4);
      ctx.lineWidth = ray.fate === "orbit" ? 1.3 : 1;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(2, scale * 2 * M), 0, Math.PI * 2);
    ctx.fillStyle = "rgb(5, 5, 8)";
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = alpha(AMBER, 0.85);
    ctx.stroke();

    ctx.fillStyle = alpha(AMBER, 0.55);
    ctx.font = "11px ui-monospace, monospace";
    ctx.fillText("2M", cx + scale * 2 * M + 6, cy - 6);
    ctx.fillText("3M", cx + scale * 3 * M + 6, cy + 14);
    ctx.restore();
  }

  function createBlackHole() {
    const params = { rays: 48, beam: 9, zoom: 1 };
    const defaults = { rays: 48, beam: 9, zoom: 1 };
    let read = "RK4 · Schwarzschild";
    return {
      id: "black-hole",
      name: "black hole",
      caption: "parallel light, bent. the shadow is the part that does not return.",
      params,
      defaults,
      reinitKeys: ["rays", "beam"],
      paramSchema: [
        { key: "rays", label: "rays", min: 16, max: 72, step: 2, fmt: (v) => v.toFixed(0) },
        { key: "beam", label: "beam width (M)", min: 6, max: 14, step: 0.1, fmt: (v) => v.toFixed(1) },
        { key: "zoom", label: "zoom", min: 0.7, max: 1.6, step: 0.05, fmt: (v) => v.toFixed(2) },
      ],
      meta() {
        return read;
      },
      init(ctx, W, H, s) {
        fillBg(ctx, W, H);
        const M = 1;
        const D = 14;
        const small = Math.min(W, H) < 220;
        const n = small ? Math.min(28, Math.round(params.rays)) : Math.round(params.rays);
        const beam = params.beam;
        const rays = [];
        let captured = 0;
        for (let i = 0; i < n; i++) {
          const b = n === 1 ? 0 : -beam + (2 * beam * i) / (n - 1);
          const ray = traceRay(b * M, M, D * M, small ? 900 : 1600);
          if (ray.fate === "captured" || ray.fate === "orbit") captured++;
          ray.b = b;
          ray.phase = i * 0.37;
          rays.push(ray);
        }
        s.rays = rays;
        s.M = M;
        s.t = 0;
        s.captured = captured;
        read = `RK4 · shadow |b| < ${(3 * Math.sqrt(3)).toFixed(2)}M · in ${captured}/${rays.length}`;
      },
      tick(ctx, W, H, s) {
        if (!s.rays) return;
        const zoom = params.zoom;
        const key = `${W}x${H}@${zoom.toFixed(2)}`;
        if (s.layerKey !== key) {
          const layer = document.createElement("canvas");
          layer.width = ctx.canvas.width;
          layer.height = ctx.canvas.height;
          const g = layer.getContext("2d");
          const dpr = W > 0 ? ctx.canvas.width / W : 1;
          g.setTransform(dpr, 0, 0, dpr, 0, 0);
          paintHole(g, W, H, s, zoom);
          s.layer = layer;
          s.layerKey = key;
        }
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.drawImage(s.layer, 0, 0);
        ctx.restore();

        const M = s.M;
        const scale = (zoom * Math.min(W, H) * 0.46) / 16;
        const cx = W * 0.52;
        const cy = H * 0.5;
        const xy = (r, phi) => [cx + scale * r * Math.cos(phi), cy - scale * r * Math.sin(phi)];
        s.t += 1;
        for (const ray of s.rays) {
          const n = ray.pts.length;
          if (n < 2) continue;
          const head = (s.t * 0.55 + ray.phase * n) % n;
          const i = Math.floor(head);
          const p = xy(ray.pts[i].r, ray.pts[i].phi);
          ctx.fillStyle = ray.fate === "escaped" ? alpha(AMBER, 0.95) : alpha(GREEN, 0.8);
          ctx.beginPath();
          ctx.arc(p[0], p[1], Math.max(1.2, scale * 0.12), 0, Math.PI * 2);
          ctx.fill();
        }
      },
    };
  }

  /* ── N-body galaxies ─────────────────────────────────
     Each galaxy is a softened point-mass core plus an exponential disk.
     Disk stars are set on circular orbits in the core's softened field, then
     every particle feels every other: Newtonian gravity with Plummer softening,
     Barnes-Hut at opening angle 0.7, advanced with velocity Verlet. */

  function makeNode(pool, x, y, w) {
    const n = pool.pop();
    if (n) {
      n.x = x;
      n.y = y;
      n.w = w;
      n.kids = null;
      n.body = null;
      n.extra = null;
      n.bodies = null;
      n.mass = 0;
      n.comx = 0;
      n.comy = 0;
      return n;
    }
    return { x, y, w, kids: null, body: null, extra: null, bodies: null, mass: 0, comx: 0, comy: 0 };
  }

  function insertBody(pool, node, p) {
    if (node.kids) {
      putBody(pool, node, p);
      return;
    }
    if (!node.body) {
      node.body = p;
      return;
    }
    if (node.w < 1e-5) {
      if (!node.extra) node.extra = [node.body];
      node.extra.push(p);
      node.body = null;
      return;
    }
    const old = node.body;
    node.body = null;
    node.kids = [null, null, null, null];
    putBody(pool, node, old);
    putBody(pool, node, p);
  }

  function putBody(pool, node, p) {
    const hw = node.w / 2;
    const i = (p.x >= node.x + hw ? 1 : 0) + (p.y >= node.y + hw ? 2 : 0);
    if (!node.kids[i]) {
      node.kids[i] = makeNode(pool, node.x + (i & 1 ? hw : 0), node.y + (i & 2 ? hw : 0), hw);
    }
    insertBody(pool, node.kids[i], p);
  }

  function finishNode(node) {
    if (!node) return;
    if (node.kids) {
      let m = 0;
      let x = 0;
      let y = 0;
      for (const k of node.kids) {
        if (!k) continue;
        finishNode(k);
        m += k.mass;
        x += k.comx * k.mass;
        y += k.comy * k.mass;
      }
      node.mass = m;
      node.comx = m ? x / m : 0;
      node.comy = m ? y / m : 0;
      return;
    }
    const list = node.extra ? node.extra.slice() : [];
    if (node.body) list.push(node.body);
    node.bodies = list;
    let m = 0;
    let x = 0;
    let y = 0;
    for (const b of list) {
      m += b.m;
      x += b.x * b.m;
      y += b.y * b.m;
    }
    node.mass = m;
    node.comx = m ? x / m : 0;
    node.comy = m ? y / m : 0;
  }

  function addForce(target, x, y, mass, eps2) {
    const dx = x - target.x;
    const dy = y - target.y;
    const r2 = dx * dx + dy * dy;
    const inv = Math.pow(r2 + eps2, -1.5);
    target.ax += dx * mass * inv;
    target.ay += dy * mass * inv;
  }

  function walkForce(node, b, theta2, eps2) {
    if (!node || node.mass === 0) return;
    if (!node.kids) {
      const list = node.bodies || [];
      for (const o of list) {
        if (o !== b) addForce(b, o.x, o.y, o.m, eps2);
      }
      return;
    }
    const dx = node.comx - b.x;
    const dy = node.comy - b.y;
    const r2 = dx * dx + dy * dy;
    const inside = b.x >= node.x && b.x < node.x + node.w && b.y >= node.y && b.y < node.y + node.w;
    if (!inside && node.w * node.w < theta2 * r2) {
      addForce(b, node.comx, node.comy, node.mass, eps2);
      return;
    }
    for (const k of node.kids) if (k) walkForce(k, b, theta2, eps2);
  }

  function accelerations(bodies, eps, theta) {
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    for (const p of bodies) {
      if (p.x < minX) minX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.x > maxX) maxX = p.x;
      if (p.y > maxY) maxY = p.y;
    }
    const w = Math.max(maxX - minX, maxY - minY, 1e-3) * 1.01;
    const pool = accelerations.pool || (accelerations.pool = []);
    const root = makeNode(pool, minX, minY, w);
    for (const p of bodies) insertBody(pool, root, p);
    finishNode(root);
    const theta2 = theta * theta;
    const eps2 = eps * eps;
    for (const p of bodies) {
      p.ax = 0;
      p.ay = 0;
      walkForce(root, p, theta2, eps2);
    }
    // Return every node allocated this call to the pool. makeNode pops, so push the tree back.
    reclaim(root, pool);
  }

  function reclaim(node, pool) {
    if (!node) return;
    if (node.kids) {
      for (const k of node.kids) reclaim(k, pool);
    }
    node.kids = null;
    node.extra = null;
    node.bodies = null;
    node.body = null;
    pool.push(node);
  }

  function buildGalaxies(spec) {
    const rand = mulberry32(spec.seed >>> 0);
    const bodies = [];
    const sep = 1.75;
    const yOff = spec.impact * 0.5;
    const Rd = 0.58;
    const add = (M, cx, cy, vx, vy, g) => {
      const core = 0.72 * M;
      bodies.push({
        x: cx, y: cy, vx, vy, ax: 0, ay: 0, m: core, g, disk: false, core: true,
      });
      const n = spec.nDisk;
      for (let i = 0; i < n; i++) {
        const R = -Rd * Math.log(Math.max(1e-4, rand()));
        const phi = rand() * Math.PI * 2;
        const x = R * Math.cos(phi);
        const y = R * Math.sin(phi) * 0.76;
        const r = Math.hypot(x, y) + 0.03;
        const vc = Math.sqrt((core * r * r) / Math.pow(r * r + spec.soft * spec.soft, 1.5));
        bodies.push({
          x: cx + x,
          y: cy + y,
          vx: vx + vc * (-y / r),
          vy: vy + vc * (x / r),
          ax: 0,
          ay: 0,
          m: (0.28 * M) / n,
          g,
          disk: true,
          core: false,
        });
      }
    };
    add(1, -sep, -yOff, spec.speed, 0, 0);
    add(spec.ratio, sep, yOff, -spec.speed, 0, 1);
    return bodies;
  }

  function verlet(bodies, dt, eps, theta) {
    for (const p of bodies) {
      p.vx += p.ax * dt * 0.5;
      p.vy += p.ay * dt * 0.5;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    accelerations(bodies, eps, theta);
    for (const p of bodies) {
      p.vx += p.ax * dt * 0.5;
      p.vy += p.ay * dt * 0.5;
    }
  }

  function createGalaxies() {
    const params = { ratio: 1, impact: 0.55, speed: 0.62, soft: 0.07 };
    const defaults = { ratio: 1, impact: 0.55, speed: 0.62, soft: 0.07 };
    let read = "Verlet · Barnes-Hut";
    return {
      id: "galaxies",
      name: "galaxy collision",
      caption: "two disks, Newtonian gravity, tails included.",
      params,
      defaults,
      reinitKeys: ["ratio", "impact", "speed"],
      paramSchema: [
        { key: "ratio", label: "mass ratio", min: 0.4, max: 2.4, step: 0.1, fmt: (v) => v.toFixed(1) },
        { key: "impact", label: "impact parameter", min: 0, max: 1.6, step: 0.05, fmt: (v) => v.toFixed(2) },
        { key: "speed", label: "approach speed", min: 0.25, max: 1.15, step: 0.05, fmt: (v) => v.toFixed(2) },
        { key: "soft", label: "softening", min: 0.04, max: 0.16, step: 0.01, fmt: (v) => v.toFixed(2) },
      ],
      meta() {
        return read;
      },
      init(ctx, W, H, s) {
        fillBg(ctx, W, H);
        const small = Math.min(W, H) < 220;
        const coarse = lowBudget();
        const nDisk = small ? 48 : coarse ? 70 : 110;
        const bodies = buildGalaxies({
          seed: 20261202 + Math.round(params.ratio * 10) * 17 + Math.round(params.impact * 100) + Math.round(params.speed * 50),
          ratio: params.ratio,
          impact: params.impact,
          speed: params.speed,
          soft: params.soft,
          nDisk,
        });
        accelerations(bodies, params.soft, 0.7);
        s.bodies = bodies;
        s.t = 0;
        read = `Verlet · N=${bodies.length} · θ=0.7`;
      },
      tick(ctx, W, H, s) {
        if (!s.bodies) return;
        const small = Math.min(W, H) < 220;
        const steps = small ? 1 : 2;
        const dt = 0.0045;
        for (let i = 0; i < steps; i++) verlet(s.bodies, dt, params.soft, 0.7);
        s.t += dt * steps;
        ctx.fillStyle = "rgba(13, 13, 18, 0.28)";
        ctx.fillRect(0, 0, W, H);
        let mx = 0;
        let my = 0;
        let mass = 0;
        for (const p of s.bodies) {
          mx += p.x * p.m;
          my += p.y * p.m;
          mass += p.m;
        }
        const gx = mx / mass;
        const gy = my / mass;
        const scale = Math.min(W * 0.11, H * 0.32);
        const dot = Math.max(1.05, Math.min(W, H) * 0.0046);
        for (const p of s.bodies) {
          const x = W / 2 + (p.x - gx) * scale;
          const y = H / 2 + (p.y - gy) * scale;
          if (x < -4 || y < -4 || x > W + 4 || y > H + 4) continue;
          ctx.fillStyle = p.g === 0 ? alpha(AMBER, p.core ? 1 : 0.88) : alpha(GREEN, p.core ? 1 : 0.88);
          ctx.beginPath();
          ctx.arc(x, y, p.core ? dot * 3.2 : dot * 1.25, 0, Math.PI * 2);
          ctx.fill();
        }
        read = `Verlet · N=${s.bodies.length} · t=${s.t.toFixed(2)}`;
      },
    };
  }

  /* ── Maxwell's demon ─────────────────────────────────
     Equal-mass hard disks. Free flight is semi-implicit Euler (here just a drift:
     no forces between collisions). Contact swaps the normal velocity, which is
     the elastic collision for equal masses, iterated a few times per substep. */

  function resolveDisks(a, b, rad) {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d2 = dx * dx + dy * dy;
    const min = rad * 2;
    if (d2 >= min * min || d2 < 1e-10) return false;
    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
    if (rel > 0) {
      a.vx -= rel * nx;
      a.vy -= rel * ny;
      b.vx += rel * nx;
      b.vy += rel * ny;
    }
    const overlap = min - d;
    a.x -= nx * overlap * 0.5;
    a.y -= ny * overlap * 0.5;
    b.x += nx * overlap * 0.5;
    b.y += ny * overlap * 0.5;
    return true;
  }

  function shannon(counts, total) {
    let S = 0;
    for (let i = 0; i < counts.length; i++) {
      if (counts[i] <= 0) continue;
      const p = counts[i] / total;
      S -= p * Math.log(p);
    }
    return S;
  }

  function createMaxwell() {
    const params = { count: 70, temp: 1, demon: 1, door: 0.22 };
    const defaults = { count: 70, temp: 1, demon: 1, door: 0.22 };
    let read = "Euler + elastic impulses";
    return {
      id: "maxwell",
      name: "maxwell's demon",
      caption: "the door has a preference. the memory is the cost.",
      params,
      defaults,
      reinitKeys: ["count", "temp"],
      paramSchema: [
        { key: "count", label: "particles", min: 24, max: 110, step: 2, fmt: (v) => v.toFixed(0) },
        { key: "temp", label: "temperature", min: 0.45, max: 1.8, step: 0.05, fmt: (v) => v.toFixed(2) },
        { key: "demon", label: "demon", min: 0, max: 1, step: 1, fmt: (v) => (v >= 0.5 ? "on" : "off") },
        { key: "door", label: "door", min: 0.08, max: 0.45, step: 0.01, fmt: (v) => v.toFixed(2) },
      ],
      meta() {
        return read;
      },
      init(ctx, W, H, s) {
        fillBg(ctx, W, H);
        const small = Math.min(W, H) < 220;
        const n = small ? Math.min(40, Math.round(params.count)) : Math.round(params.count);
        const box = { x: 16, y: 32, w: Math.max(20, W - 32), h: Math.max(20, H - 48) };
        const rad = clamp(Math.sqrt((box.w * box.h) / n) * 0.15, 2.1, 5.5);
        const rand = mulberry32(77 + n * 13 + Math.round(params.temp * 100));
        const sigma = params.temp * 1.35;
        const ps = [];
        for (let i = 0; i < n; i++) {
          const left = i < n / 2;
          const span = box.w / 2 - rad * 3;
          let x = 0;
          let y = 0;
          for (let attempt = 0; attempt < 30; attempt++) {
            x = (left ? box.x + rad + 1 : box.x + box.w / 2 + rad + 1) + rand() * span;
            y = box.y + rad + 1 + rand() * (box.h - rad * 2 - 2);
            let ok = true;
            for (const q of ps) {
              const dx = q.x - x;
              const dy = q.y - y;
              if (dx * dx + dy * dy < (rad * 2.1) * (rad * 2.1)) ok = false;
            }
            if (ok) break;
          }
          const u1 = Math.max(1e-8, rand());
          const u2 = rand();
          const mag = sigma * Math.sqrt(-2 * Math.log(u1));
          const ang = u2 * Math.PI * 2;
          ps.push({ x, y, vx: mag * Math.cos(ang), vy: mag * Math.sin(ang) });
        }
        s.ps = ps;
        s.box = box;
        s.rad = rad;
        s.bits = 0;
        s.vCut = sigma * 1.25;
        s.vScale = sigma;
        read = "Euler + elastic impulses · demon on";
      },
      tick(ctx, W, H, s) {
        if (!s.ps) return;
        const ps = s.ps;
        const box = s.box;
        const rad = s.rad;
        const dt = 0.45;
        const sub = 3;
        const mid = box.x + box.w / 2;
        const gap = params.door * box.h;
        const y0 = box.y + (box.h - gap) / 2;
        const y1 = y0 + gap;
        const demon = params.demon >= 0.5;
        for (let step = 0; step < sub; step++) {
          for (const p of ps) {
            p.px = p.x;
            p.py = p.y;
            p.x += p.vx * dt;
            p.y += p.vy * dt;
          }
          for (const p of ps) {
            const crossed = (p.px < mid && p.x >= mid) || (p.px >= mid && p.x < mid);
            if (!crossed) continue;
            const inDoor = p.y > y0 + rad && p.y < y1 - rad;
            let allow = inDoor;
            if (demon) {
              s.bits += 1;
              const speed = Math.hypot(p.vx, p.vy);
              const toRight = p.px < mid;
              allow = inDoor && (toRight ? speed > s.vCut : speed < s.vCut);
            }
            if (!allow) {
              if (p.px < mid) {
                p.x = mid - rad - 0.2;
                p.vx = -Math.abs(p.vx);
              } else {
                p.x = mid + rad + 0.2;
                p.vx = Math.abs(p.vx);
              }
            }
          }
          for (const p of ps) {
            if (p.x < box.x + rad) {
              p.x = box.x + rad;
              p.vx = Math.abs(p.vx);
            } else if (p.x > box.x + box.w - rad) {
              p.x = box.x + box.w - rad;
              p.vx = -Math.abs(p.vx);
            }
            if (p.y < box.y + rad) {
              p.y = box.y + rad;
              p.vy = Math.abs(p.vy);
            } else if (p.y > box.y + box.h - rad) {
              p.y = box.y + box.h - rad;
              p.vy = -Math.abs(p.vy);
            }
          }
          for (let pass = 0; pass < 3; pass++) {
            for (let i = 0; i < ps.length; i++) {
              for (let j = i + 1; j < ps.length; j++) resolveDisks(ps[i], ps[j], rad);
            }
          }
        }

        let eL = 0;
        let eR = 0;
        let nL = 0;
        let nR = 0;
        const bins = 5;
        const counts = new Float64Array(2 * bins);
        for (const p of ps) {
          const k = 0.5 * (p.vx * p.vx + p.vy * p.vy);
          const side = p.x < mid ? 0 : 1;
          if (side === 0) {
            eL += k;
            nL++;
          } else {
            eR += k;
            nR++;
          }
          const speed = Math.hypot(p.vx, p.vy);
          let b = Math.floor((speed / (s.vScale * 3.2)) * bins);
          if (b < 0) b = 0;
          if (b >= bins) b = bins - 1;
          counts[side * bins + b]++;
        }
        const S = shannon(counts, ps.length);
        const TL = nL ? eL / nL : 0;
        const TR = nR ? eR / nR : 0;
        const dT = TR - TL;
        read = `S=${S.toFixed(2)} · ΔT=${dT >= 0 ? "+" : ""}${dT.toFixed(2)} · bits=${s.bits} · ${demon ? "demon on" : "demon off"}`;

        fillBg(ctx, W, H);
        ctx.strokeStyle = alpha(AMBER_DIM, 0.45);
        ctx.lineWidth = 1;
        ctx.strokeRect(box.x, box.y, box.w, box.h);
        ctx.beginPath();
        ctx.moveTo(mid, box.y);
        ctx.lineTo(mid, y0);
        ctx.moveTo(mid, y1);
        ctx.lineTo(mid, box.y + box.h);
        ctx.strokeStyle = demon ? alpha(AMBER, 0.9) : alpha(GREEN, 0.55);
        ctx.stroke();

        for (const p of ps) {
          const speed = Math.hypot(p.vx, p.vy);
          const hot = clamp(speed / (s.vScale * 2.4), 0, 1);
          ctx.fillStyle = hot > 0.5 ? alpha(AMBER, 0.85) : alpha(GREEN, 0.8);
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
        }
      },
    };
  }

  /* ── Double pendulum ─────────────────────────────────
     θ measured from the downward vertical.
     (m1+m2) l1 θ1'' + m2 l2 cosδ θ2'' = −(m1+m2) g sin θ1 − m2 l2 ω2² sinδ
     l1 cosδ θ1'' + l2 θ2'' = −g sin θ2 + l1 ω1² sinδ
     with δ = θ1 − θ2. Solved as that 2×2 system, then classical RK4.
     Drag either bob. Energy is the Hamiltonian of the same Lagrangian. */

  function pendulumAccel(th1, th2, w1, w2, m1, m2, l1, l2, g, damp) {
    const d = th1 - th2;
    const c = Math.cos(d);
    const s = Math.sin(d);
    const A11 = (m1 + m2) * l1;
    const A12 = m2 * l2 * c;
    const B1 = -(m1 + m2) * g * Math.sin(th1) - m2 * l2 * w2 * w2 * s;
    const A21 = l1 * c;
    const A22 = l2;
    const B2 = -g * Math.sin(th2) + l1 * w1 * w1 * s;
    const det = A11 * A22 - A12 * A21;
    let a1 = (B1 * A22 - A12 * B2) / det;
    let a2 = (A11 * B2 - B1 * A21) / det;
    a1 -= damp * w1;
    a2 -= damp * w2;
    return [w1, w2, a1, a2];
  }

  function pendulumEnergy(th1, th2, w1, w2, m1, m2, l1, l2, g) {
    const d = th1 - th2;
    const ke =
      0.5 * (m1 + m2) * l1 * l1 * w1 * w1 +
      0.5 * m2 * l2 * l2 * w2 * w2 +
      m2 * l1 * l2 * w1 * w2 * Math.cos(d);
    const pe = -(m1 + m2) * g * l1 * Math.cos(th1) - m2 * g * l2 * Math.cos(th2);
    return ke + pe;
  }

  function rk4State(y, dt, f) {
    const k1 = f(y);
    const s2 = y.map((v, i) => v + (k1[i] * dt) / 2);
    const k2 = f(s2);
    const s3 = y.map((v, i) => v + (k2[i] * dt) / 2);
    const k3 = f(s3);
    const s4 = y.map((v, i) => v + k3[i] * dt);
    const k4 = f(s4);
    return y.map((v, i) => v + ((k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) * dt) / 6);
  }

  function pendLayout(W, H) {
    // Pivot at the center and arms short enough that a full rotation stays on the canvas.
    const arm = Math.min(W, H) * 0.2;
    return { px: W / 2, py: H * 0.5, l1: arm, l2: arm };
  }

  function bobPos(th1, th2, lay) {
    const x1 = lay.px + lay.l1 * Math.sin(th1);
    const y1 = lay.py + lay.l1 * Math.cos(th1);
    const x2 = x1 + lay.l2 * Math.sin(th2);
    const y2 = y1 + lay.l2 * Math.cos(th2);
    return { x1, y1, x2, y2 };
  }

  function angDiff(a, b) {
    let d = a - b;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    return d;
  }

  function solveIk(x, y, lay, prefer) {
    const dx = x - lay.px;
    const dy = y - lay.py;
    let dist = Math.hypot(dx, dy);
    const max = lay.l1 + lay.l2 - 1;
    const min = Math.abs(lay.l1 - lay.l2) + 1;
    dist = clamp(dist, min, max);
    const alpha = Math.atan2(dx, dy);
    const cosA = clamp((lay.l1 * lay.l1 + dist * dist - lay.l2 * lay.l2) / (2 * lay.l1 * dist), -1, 1);
    const a = Math.acos(cosA);
    const c1 = alpha + a;
    const c2 = alpha - a;
    const th1 = Math.abs(angDiff(c1, prefer)) <= Math.abs(angDiff(c2, prefer)) ? c1 : c2;
    const x1 = lay.px + lay.l1 * Math.sin(th1);
    const y1 = lay.py + lay.l1 * Math.cos(th1);
    const th2 = Math.atan2(x - x1, y - y1);
    return { th1, th2 };
  }

  function createPendulum() {
    const params = { g: 9.81, mass: 1, damp: 0 };
    const defaults = { g: 9.81, mass: 1, damp: 0 };
    const rest = { th1: 2.4, th2: 2.05 };
    let read = "RK4 · drag a bob";
    return {
      id: "pendulum",
      name: "double pendulum",
      caption: "deterministic, and still no good as a clock.",
      params,
      defaults,
      reinitKeys: [],
      paramSchema: [
        { key: "g", label: "gravity", min: 1, max: 22, step: 0.1, fmt: (v) => v.toFixed(1) },
        { key: "mass", label: "mass ratio m2/m1", min: 0.3, max: 3, step: 0.05, fmt: (v) => v.toFixed(2) },
        { key: "damp", label: "damping", min: 0, max: 0.35, step: 0.01, fmt: (v) => v.toFixed(2) },
      ],
      meta() {
        return read;
      },
      init(ctx, W, H, s) {
        fillBg(ctx, W, H);
        s.th1 = rest.th1;
        s.th2 = rest.th2;
        s.w1 = 0;
        s.w2 = 0;
        s.trail = [];
        s.hold = null;
        s.ready = true;
        const E = pendulumEnergy(s.th1, s.th2, 0, 0, 1, params.mass, 1, 1, params.g);
        read = `RK4 · E=${E.toFixed(3)} · drag a bob`;
      },
      tick(ctx, W, H, s) {
        if (!s.ready) return;
        const m1 = 1;
        const m2 = params.mass;
        const g = params.g;
        const damp = params.damp;
        if (!s.hold) {
          const dt = 0.004;
          let y = [s.th1, s.th2, s.w1, s.w2];
          for (let i = 0; i < 4; i++) {
            y = rk4State(y, dt, (q) => pendulumAccel(q[0], q[1], q[2], q[3], m1, m2, 1, 1, g, damp));
          }
          s.th1 = y[0];
          s.th2 = y[1];
          s.w1 = y[2];
          s.w2 = y[3];
        }
        const lay = pendLayout(W, H);
        const b = bobPos(s.th1, s.th2, lay);
        s.trail.push({ x: b.x2, y: b.y2 });
        if (s.trail.length > 420) s.trail.shift();
        const E = pendulumEnergy(s.th1, s.th2, s.w1, s.w2, m1, m2, 1, 1, g);
        read = s.hold ? `RK4 · held · E=${E.toFixed(3)}` : `RK4 · E=${E.toFixed(3)} · g=${g.toFixed(1)}`;

        fillBg(ctx, W, H);
        ctx.lineWidth = 1.2;
        for (let i = 1; i < s.trail.length; i++) {
          const al = i / s.trail.length;
          ctx.strokeStyle = alpha(AMBER, (0.15 + 0.7 * al).toFixed(3));
          ctx.beginPath();
          ctx.moveTo(s.trail[i - 1].x, s.trail[i - 1].y);
          ctx.lineTo(s.trail[i].x, s.trail[i].y);
          ctx.stroke();
        }
        ctx.strokeStyle = alpha(AMBER, 0.9);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(lay.px, lay.py);
        ctx.lineTo(b.x1, b.y1);
        ctx.lineTo(b.x2, b.y2);
        ctx.stroke();
        const r1 = 7 + m1;
        const r2 = 7 + Math.sqrt(m2) * 4;
        ctx.fillStyle = alpha(GREEN, 0.95);
        ctx.beginPath();
        ctx.arc(b.x1, b.y1, r1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = alpha(AMBER, 0.95);
        ctx.beginPath();
        ctx.arc(b.x2, b.y2, r2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "rgb(242, 242, 238)";
        ctx.beginPath();
        ctx.arc(lay.px, lay.py, 2.5, 0, Math.PI * 2);
        ctx.fill();
      },
      pointer(canvas, getState, getView) {
        const previous = canvas.style.touchAction;
        canvas.style.touchAction = "none";
        let active = false;
        const local = (ev) => {
          const rect = canvas.getBoundingClientRect();
          return { x: ev.clientX - rect.left, y: ev.clientY - rect.top };
        };
        const apply = (ev) => {
          const s = getState();
          const view = getView();
          if (!s || !s.ready || !view) return;
          const lay = pendLayout(view.W, view.H);
          const at = local(ev);
          if (s.hold === 1) {
            s.th1 = Math.atan2(at.x - lay.px, at.y - lay.py);
          } else {
            const solved = solveIk(at.x, at.y, lay, s.th1);
            s.th1 = solved.th1;
            s.th2 = solved.th2;
          }
          s.w1 = 0;
          s.w2 = 0;
        };
        const onDown = (ev) => {
          const s = getState();
          const view = getView();
          if (!s || !s.ready || !view) return;
          const lay = pendLayout(view.W, view.H);
          const b = bobPos(s.th1, s.th2, lay);
          const at = local(ev);
          const d1 = Math.hypot(at.x - b.x1, at.y - b.y1);
          const d2 = Math.hypot(at.x - b.x2, at.y - b.y2);
          const reach = 44;
          if (d1 > reach && d2 > reach) return;
          s.hold = d1 < d2 ? 1 : 2;
          active = true;
          canvas.setPointerCapture(ev.pointerId);
          apply(ev);
          ev.preventDefault();
        };
        const onMove = (ev) => {
          if (!active) return;
          apply(ev);
        };
        const onUp = () => {
          const s = getState();
          if (s) s.hold = null;
          active = false;
        };
        canvas.addEventListener("pointerdown", onDown);
        canvas.addEventListener("pointermove", onMove);
        canvas.addEventListener("pointerup", onUp);
        canvas.addEventListener("pointercancel", onUp);
        return () => {
          canvas.style.touchAction = previous;
          canvas.removeEventListener("pointerdown", onDown);
          canvas.removeEventListener("pointermove", onMove);
          canvas.removeEventListener("pointerup", onUp);
          canvas.removeEventListener("pointercancel", onUp);
        };
      },
    };
  }

  window.PhysicsDemos.register("black-hole", createBlackHole);
  window.PhysicsDemos.register("galaxies", createGalaxies);
  window.PhysicsDemos.register("maxwell", createMaxwell);
  window.PhysicsDemos.register("pendulum", createPendulum);

  window.SimPhysics = {
    traceRay,
    launchRay,
    rayEnergy,
    pendulumAccel,
    pendulumEnergy,
    rk4State,
    accelerations,
    verlet,
    buildGalaxies,
    resolveDisks,
  };
})();
