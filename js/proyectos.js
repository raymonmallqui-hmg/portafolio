// Página de proyectos: flujo editorial que alterna tarjetas anchas y pares.
(async function () {
  "use strict";
  const { cfg, esc, safeUrl, observeReveals, visual, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));
  $("#toolbox").innerHTML = (window.TOOLBOX || []).map((t) => `<li>${esc(t)}</li>`).join("");

  const all = await loadProjects();
  let active = "Todos";

  function card(p, wide) {
    const img = p.image_url && safeUrl(p.image_url);
    const link = p.link_url && safeUrl(p.link_url);
    return `<article class="case reveal ${wide ? "wide" : ""}">
      <div class="case-visual">${img ? `<img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy" />` : visual(p.visual)}</div>
      <div class="case-meta">
        <div>
          <span class="project-cat">${esc((p.tags || [])[0] || p.category)}</span>
          <h3>${esc(p.title)}</h3>
          <p>${esc(p.summary)}</p>
          ${p.result ? `<p class="result">↗ ${esc(p.result)}</p>` : ""}
        </div>
        <div class="case-side">
          <span class="badge">${esc(p.category)}</span>
          ${link ? `<a class="btn btn-dark" href="${esc(link)}" target="_blank" rel="noopener">Caso de estudio</a>` : ""}
        </div>
      </div>
    </article>`;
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
      if (wide || i === list.length - 1) { html += card(list[i], true); i += 1; }
      else { html += `<div class="case-pair">${card(list[i], false)}${card(list[i + 1], false)}</div>`; i += 2; }
      wide = !wide;
      if (i === 1 && list.length > 2 && active === "Todos") html += principle();
    }
    $("#stream").innerHTML = html;
    observeReveals();
  }

  function principle() {
    return `<aside class="card breakout reveal">
      <span class="badge">Cómo pienso</span>
      <p class="quote">Primero entiendo el proceso del negocio. Después elijo la herramienta.
        Así cada reporte, integración o agente resuelve algo que de verdad importa.</p>
      <p class="muted"><span data-profile="name">${esc((cfg.profile || {}).name || "Tu Nombre")}</span> · Consultor freelance</p>
    </aside>`;
  }

  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    active = b.dataset.cat;
    render();
  });
  render();
})();
