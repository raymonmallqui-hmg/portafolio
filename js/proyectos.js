// Página de proyectos: flujo editorial que alterna tarjetas anchas y pares.
(async function () {
  "use strict";
  const { cfg, esc, observeReveals, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));
  $("#toolbox").innerHTML = (window.TOOLBOX || []).map((t) => `<li>${esc(t)}</li>`).join("");

  const all = await loadProjects();
  let active = "Todos";

  function principle() {
    return `<aside class="card breakout reveal">
      <span class="badge">Cómo pienso</span>
      <p class="quote" data-scrub>Primero entiendo el proceso del negocio. Después elijo la herramienta.
        Así cada reporte, integración o agente resuelve algo que de verdad importa.</p>
      <p class="muted">${esc((cfg.profile || {}).name || "")} · Consultor freelance</p>
    </aside>`;
  }

  function render() {
    const cats = ["Todos", ...new Set(all.map((p) => p.category).filter(Boolean))];
    $("#filters").innerHTML = cats
      .map((c) => `<button class="filter" role="tab" aria-selected="${c === active}" data-cat="${esc(c)}">${esc(c)}</button>`)
      .join("");

    const list = active === "Todos" ? all : all.filter((p) => p.category === active);
    if (!list.length) { $("#stream").innerHTML = `<p class="muted">Pronto agregaré proyectos aquí.</p>`; return; }

    // Pattern: wide, pair, wide, pair…
    let html = "", i = 0, wide = true;
    while (i < list.length) {
      if (wide || i === list.length - 1) { html += window.Cases.card(list[i], true); i += 1; }
      else { html += `<div class="case-pair">${window.Cases.card(list[i], false)}${window.Cases.card(list[i + 1], false)}</div>`; i += 2; }
      wide = !wide;
      if (i === 1 && list.length > 2 && active === "Todos") html += principle();
    }
    $("#stream").innerHTML = html;
    observeReveals();
    window.Motion.refresh($("#stream"));
  }

  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    active = b.dataset.cat;
    render();
  });
  render();
})();
