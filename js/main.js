// Página de inicio
(async function () {
  "use strict";
  const { cfg, esc, safeUrl, observeReveals, visual, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));

  $("#metric-list").innerHTML = (cfg.metrics || [])
    .map((m) => `<div class="reveal"><dt>${esc(m.value)}</dt><dd>${esc(m.label)}</dd></div>`)
    .join("");

  $("#services").innerHTML = (window.SERVICE_CATALOG || [])
    .map((s) => `<a class="card service reveal" href="servicios.html#${esc(s.code.toLowerCase())}">
        <span class="icon">${esc(s.code)}</span>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.description)}</p>
      </a>`)
    .join("");

  const projects = await loadProjects();
  $("#project-count").textContent = `[${projects.length}]`;
  const top = projects.slice(0, 3);
  $("#projects").innerHTML = top.length
    ? top.map((p, i) => projectCard(p, i === 0)).join("")
    : `<p class="muted">Pronto agregaré proyectos aquí.</p>`;
  observeReveals();

  function projectCard(p, wide) {
    const img = p.image_url && safeUrl(p.image_url);
    const link = p.link_url && safeUrl(p.link_url);
    return `<article class="card project reveal ${wide ? "featured" : ""}">
      <div class="project-visual">${img ? `<img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy" />` : visual(p.visual)}</div>
      <div class="project-body">
        <span class="project-cat">${esc(p.category)}</span>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        <div class="tags">${(p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
        <div class="project-foot">
          ${p.result ? `<span class="result">↗ ${esc(p.result)}</span>` : "<span></span>"}
          ${link ? `<a class="btn btn-dark" href="${esc(link)}" target="_blank" rel="noopener">Caso de estudio</a>` : ""}
        </div>
      </div>
    </article>`;
  }
})();
