// Página de inicio
(async function () {
  "use strict";
  const { cfg, esc, observeReveals, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));

  $("#metric-list").innerHTML = (cfg.metrics || [])
    .map((m) => `<div class="reveal"><dt data-count>${esc(m.value)}</dt><dd>${esc(m.label)}</dd></div>`)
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
    ? window.Cases.card(top[0], true) + (top.length > 1 ? `<div class="case-pair">${top.slice(1).map((p) => window.Cases.card(p, false)).join("")}</div>` : "")
    : `<p class="muted">Pronto agregaré proyectos aquí.</p>`;

  window.Anim?.hydrate();
  observeReveals();
  window.Motion.refresh();
  window.ScrollTrigger?.refresh();
})();
