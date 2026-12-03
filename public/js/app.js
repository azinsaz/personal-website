/* ─────────────────────────────────────────────────────
   app.js — init and global keyboard
───────────────────────────────────────────────────── */

(function () {
  /* ── Global keyboard ───────────────────────────── */
  const CHIP_MAP = {
    w: "whoami",
    p: "projects",
    r: "writing",
    b: "beliefs",
    c: "contact",
    l: "ls",
  };

  document.addEventListener("keydown", (e) => {
    const isCmdK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
    if (isCmdK) {
      e.preventDefault();
      Palette.toggle();
      return;
    }

    // Inside palette — palette.js handles arrow/enter/esc
    if (Palette.isOpen()) return;

    // If focus is in an input/textarea (incl. terminal), only handle ⌘-commands
    const inInput =
      e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA";
    if (inInput) return;

    // '/' opens palette from anywhere (not inside a text field)
    if (e.key === "/" && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      Palette.open();
      return;
    }

    // Letter shortcuts → chip-type the command into the terminal
    const cmd = CHIP_MAP[e.key.toLowerCase()];
    if (cmd && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      const chip = document.querySelector(`.chip[data-cmd="${cmd}"]`);
      Terminal.chipType(cmd, chip);
    }

    // '?' or 'Shift+/' → help
    if (e.key === "?" && !e.metaKey && !e.ctrlKey) {
      e.preventDefault();
      const chip = document.querySelector(`.chip[data-cmd="help"]`);
      Terminal.chipType("help", chip);
    }
  });

  /* ── Top-bar search opens palette ──────────────── */
  document.getElementById("top-search").addEventListener("click", Palette.open);

  /* ── Init ───────────────────────────────────────── */
  Terminal.init();

  // Auto-run whoami early so the multi-facet identity surfaces fast for skim readers
  setTimeout(() => Terminal.rerunWhoami(), 350);
})();
