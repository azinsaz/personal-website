/* ─────────────────────────────────────────────────────
   palette.js — ⌘K command palette
   Fuzzy search across essays, projects, pages, actions.
───────────────────────────────────────────────────── */

const Palette = (() => {
  const overlay = document.getElementById("palette");
  const input   = document.getElementById("palette-input");
  const listEl  = document.getElementById("palette-list");
  const count   = document.getElementById("palette-count");

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let sel = 0;
  let filtered = [];
  let opener = null;   // element focused before open; gets focus back on close
  let inerted = [];    // everything outside the dialog while it is open

  // Modal: make the rest of the page inert. The overlay sits inside <main> on most pages,
  // so walk up from it and inert each ancestor's other children.
  function inertRest() {
    for (let node = overlay; node !== document.body; node = node.parentElement) {
      for (const sib of node.parentElement.children) {
        if (sib !== node && !sib.inert) {
          sib.inert = true;
          inerted.push(sib);
        }
      }
    }
  }

  function open() {
    if (isOpen()) return;
    opener = document.activeElement;
    inertRest();
    overlay.classList.add("on");
    input.setAttribute("aria-expanded", "true");
    input.value = "";
    filtered = [...DATA.paletteItems];
    sel = 0;
    render();
    input.focus();
  }
  function close() {
    if (!isOpen()) return;
    overlay.classList.remove("on");
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    inerted.forEach(el => { el.inert = false; });
    inerted = [];
    if (opener && opener.isConnected) opener.focus();
    opener = null;
  }
  function isOpen() {
    return overlay.classList.contains("on");
  }
  function toggle() { isOpen() ? close() : open(); }

  // Item text (post titles come from frontmatter) is inserted as text, never as markup.
  function escapeHTML(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  }

  function render() {
    if (!filtered.length) {
      listEl.innerHTML = `<div class="p-empty" role="option" aria-disabled="true" aria-selected="false">no matches · try a different word</div>`;
      count.textContent = "0";
      input.removeAttribute("aria-activedescendant");
      return;
    }
    const grouped = {};
    filtered.forEach((it, idx) => {
      (grouped[it.group] = grouped[it.group] || []).push({ it, idx });
    });
    let html = "";
    PALETTE_GROUPS.forEach((g, gi) => {
      if (!grouped[g]) return;
      html += `<div role="group" aria-labelledby="palette-group-${gi}"><div class="p-group" id="palette-group-${gi}">${g}</div>`;
      grouped[g].forEach(({ it, idx }) => {
        html += `
          <div class="p-row ${idx === sel ? 'sel' : ''}" id="palette-opt-${idx}" data-i="${idx}" role="option" aria-selected="${idx === sel}">
            <div class="icon" aria-hidden="true">${escapeHTML(it.icon)}</div>
            <div class="label">${escapeHTML(it.label)}</div>
            <div class="meta">${escapeHTML(it.meta)}</div>
          </div>`;
      });
      html += `</div>`;
    });
    listEl.innerHTML = html;
    count.textContent = filtered.length + " result" + (filtered.length === 1 ? "" : "s");
    listEl.querySelectorAll(".p-row").forEach(r => {
      r.addEventListener("mouseenter", () => { sel = +r.dataset.i; updateSel(); });
      r.addEventListener("click", () => selectItem());
    });
    input.setAttribute("aria-activedescendant", `palette-opt-${sel}`);
  }
  function updateSel() {
    listEl.querySelectorAll(".p-row").forEach(r => {
      const on = +r.dataset.i === sel;
      r.classList.toggle("sel", on);
      r.setAttribute("aria-selected", on ? "true" : "false");
      if (on) {
        input.setAttribute("aria-activedescendant", r.id);
        r.scrollIntoView({ block: "nearest" });
      }
    });
  }
  function selectItem() {
    const it = filtered[sel];
    close();
    if (!it) return;
    if (it.href.startsWith("#")) {
      const target = document.querySelector(it.href);
      if (target) target.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
      return;
    }
    const url = new URL(it.href, location.origin);
    if (url.protocol === "mailto:") window.open(url.href, "_self");
    else if (url.origin === location.origin) location.assign(url.href);
    else window.open(url.href, "_blank", "noopener,noreferrer");
  }

  function filter(q) {
    q = (q || "").trim().toLowerCase();
    filtered = !q ? [...DATA.paletteItems] :
      DATA.paletteItems.filter(it =>
        (it.label + " " + it.group + " " + it.meta).toLowerCase().includes(q)
      );
    sel = 0;
    render();
  }

  /* ── Wire ─────────────────────────────────────── */
  input.addEventListener("input", e => filter(e.target.value));

  // Keyboard inside palette: list navigation lives on the input (focus stays there; aria-activedescendant points at the row).
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(filtered.length - 1, sel + 1); updateSel(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); updateSel(); }
    else if (e.key === "Enter") { e.preventDefault(); selectItem(); }
  });

  // Dialog keys from anywhere inside the overlay: Esc closes, Tab and Shift+Tab cycle within it.
  // Esc stops here, so it closes only the palette and not what is under it (app.js collapses the kernel window on Esc).
  overlay.addEventListener("keydown", e => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (e.key !== "Tab") return;
    const focusable = overlay.querySelectorAll("input, button, a[href], [tabindex]:not([tabindex='-1'])");
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    // Focus on the dialog box itself (after a click on its padding) counts as outside the cycle.
    if (!Array.from(focusable).includes(active)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && active === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && active === last) { e.preventDefault(); first.focus(); }
  });

  // Click on overlay (outside palette) to dismiss
  overlay.addEventListener("click", e => {
    if (e.target === overlay) close();
  });

  return { open, close, toggle, isOpen };
})();
