/* ─────────────────────────────────────────────────────
   experiments.js — the one mount for every live simulation:
   the sim page, the home hero and the field-note embed
   (src/components/SimEmbed.astro renders the markup).

   Binds each `.ex-stage[data-demo]`: instantiates the matching
   PhysicsDemos factory, builds sliders in the sibling
   `.ex-controls`, wires the pause button, and runs each canvas
   on its own loop (pauses off-screen, in a hidden tab, or when
   the reader presses pause; a settled still under reduced motion).
───────────────────────────────────────────────────── */

(function () {
  if (!window.PhysicsDemos || !window.PhysicsCanvas) return;
  const stages = document.querySelectorAll(".ex-stage[data-demo]");
  if (!stages.length) return;

  const instances = [];

  function mount(stage) {
    const id = stage.dataset.demo;
    const demo = window.PhysicsDemos.create(id);
    if (!demo) return;

    const canvas = stage.querySelector("canvas");
    const host = stage.closest(".sim-embed");
    const ctrlHost = host && host.querySelector(".ex-controls");
    const pauseBtn = stage.querySelector(".ex-pause");
    const nameEl = stage.querySelector(".ex-readout .r-name");
    const metaEl = stage.querySelector(".ex-readout .r-meta");

    // The accessible name carries the current parameters; it changes on input, not every frame.
    const label = () =>
      canvas.setAttribute(
        "aria-label",
        `${demo.name}, live simulation. ${demo.meta()}`,
      );
    canvas.setAttribute("role", "img");
    if (nameEl) nameEl.textContent = demo.name;
    if (metaEl) metaEl.textContent = demo.meta();
    label();

    let { ctx, W, H } = window.PhysicsCanvas.setup(canvas);
    let state = {};
    demo.init(ctx, W, H, state);
    const reinit = () => {
      state = {};
      demo.init(ctx, W, H, state);
    };

    const anim = window.PhysicsCanvas.run(() => {
      demo.tick(ctx, W, H, state);
      if (metaEl) {
        const meta = demo.meta();
        if (metaEl.textContent !== meta) metaEl.textContent = meta;
      }
    }, [canvas]);

    if (ctrlHost) {
      window.PhysicsCanvas.buildSliders(ctrlHost, demo, (key) => {
        const structural =
          key === "reset" ||
          (id === "golden" && key === "count") ||
          (id === "lissajous" && (key === "aFreq" || key === "bFreq")) ||
          (demo.reinitKeys && demo.reinitKeys.indexOf(key) !== -1);
        if (structural) reinit();
        if (metaEl) metaEl.textContent = demo.meta();
        label();
        // A still canvas (reduced motion, or paused) has no loop to pick the change up, so this repaints it.
        anim.restart();
      });
    }

    if (pauseBtn) {
      let paused = false;
      pauseBtn.hidden = false;
      pauseBtn.addEventListener("click", () => {
        paused = !paused;
        pauseBtn.textContent = paused ? "play" : "pause";
        pauseBtn.classList.toggle("is-paused", paused);
        anim.setPaused(paused);
      });
    }

    if (typeof demo.pointer === "function") {
      demo.pointer(
        canvas,
        () => state,
        () => ({ W, H, ctx }),
      );
    }

    instances.push({
      resize() {
        ({ ctx, W, H } = window.PhysicsCanvas.setup(canvas));
        reinit();
        anim.restart();
      },
    });
  }

  // Defer to the next frame so layout has measured the canvases.
  requestAnimationFrame(() => stages.forEach(mount));

  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    cancelAnimationFrame(resizeRaf);
    resizeRaf = requestAnimationFrame(() =>
      instances.forEach((inst) => inst.resize()),
    );
  });

  // Smooth scroll for in-page anchors (TOC links). The skip link keeps its native jump so focus lands on <main>.
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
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
