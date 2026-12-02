/* ─────────────────────────────────────────────────────
   experiments.js — runs each demo on experiments.html.

   Iterates over `.ex-stage[data-demo]`, instantiates the
   matching PhysicsDemos factory, builds sliders next to
   the stage, and animates each independently.
───────────────────────────────────────────────────── */

(function () {
  if (!window.PhysicsDemos || !window.PhysicsCanvas) return;
  const stages = document.querySelectorAll(".ex-stage[data-demo]");
  if (!stages.length) return;

  const instances = [];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let anim = null;

  function setup() {
    stages.forEach((stage) => {
      const id = stage.dataset.demo;
      const demo = window.PhysicsDemos.create(id);
      if (!demo) return;

      const canvas = stage.querySelector("canvas");
      const article = stage.closest(".ex");
      const ctrlHost = article
        ? article.querySelector(".ex-controls")
        : stage.parentElement &&
          stage.parentElement.querySelector(".ex-controls");
      const readout = stage.querySelector(".ex-readout");
      const nameEl = readout && readout.querySelector(".r-name");
      const metaEl = readout && readout.querySelector(".r-meta");

      canvas.setAttribute("role", "img");
      canvas.setAttribute("aria-label", `${demo.name}, live simulation`);
      if (nameEl) nameEl.textContent = demo.name;
      if (metaEl) metaEl.textContent = demo.meta();

      const r = window.PhysicsCanvas.setup(canvas);
      let ctx = r.ctx,
        W = r.W,
        H = r.H;
      let state = {};
      demo.init(ctx, W, H, state);
      let inst = null;

      const reinit = () => {
        state = {};
        demo.init(ctx, W, H, state);
        if (inst) inst.state = state;
      };

      if (ctrlHost) {
        window.PhysicsCanvas.buildSliders(ctrlHost, demo, (key) => {
          const structural =
            key === "reset" ||
            (id === "golden" && key === "count") ||
            (id === "lissajous" && (key === "aFreq" || key === "bFreq")) ||
            (demo.reinitKeys && demo.reinitKeys.indexOf(key) !== -1);
          if (structural) reinit();
          if (metaEl) metaEl.textContent = demo.meta();
          // A still canvas has no loop to pick the new parameter up, so repaint it.
          if (reduceMotion.matches && anim) anim.restart();
        });
      }

      inst = {
        demo,
        canvas,
        getCtx: () => ctx,
        getDims: () => ({ W, H }),
        state,
        metaEl,
        resize() {
          const r = window.PhysicsCanvas.setup(canvas);
          ctx = r.ctx;
          W = r.W;
          H = r.H;
          state = {};
          demo.init(ctx, W, H, state);
          this.state = state;
        },
      };
      instances.push(inst);
      if (typeof demo.pointer === "function") {
        demo.pointer(canvas, () => inst.state, () => ({ W, H, ctx }));
      }
    });
    anim = window.PhysicsCanvas.run(() => {
      for (const inst of instances) {
        const { W, H } = inst.getDims();
        inst.demo.tick(inst.getCtx(), W, H, inst.state);
        if (inst.metaEl) {
          const meta = inst.demo.meta();
          if (inst.metaEl.textContent !== meta) inst.metaEl.textContent = meta;
        }
      }
    }, instances.map((inst) => inst.canvas));
  }

  // Defer to next frame so flex layout has measured the canvases.
  requestAnimationFrame(setup);

  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() => {
      instances.forEach((i) => i.resize());
      if (anim) anim.restart();
    });
  });

  // Smooth scroll for in-page anchors (TOC links). The skip link keeps its native jump so focus lands on <main>.
  document.querySelectorAll('a[href^="#"]:not(.skip-link)').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({
        behavior: reduceMotion.matches ? "auto" : "smooth",
        block: "start",
      });
      history.replaceState(null, "", "#" + id);
    });
  });
})();
