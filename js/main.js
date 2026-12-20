// Página de inicio (Sobre mí)
(async function () {
  "use strict";
  const { profile, esc, safeUrl, observeReveals, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);
  const cfg = window.App.cfg;

  $("#metric-list").innerHTML = (cfg.metrics || [])
    .map((m) => `<div class="reveal"><dt data-count>${esc(m.value)}</dt><dd>${esc(m.label)}</dd></div>`)
    .join("");

  // Quién soy: foto, resumen y redes (js/config.js → profile).
  const photo = $("#me-photo");
  if (photo && profile.photo) photo.dataset.src = profile.photo;
  $("#me-bio").innerHTML = String(profile.bio || "").split(/\n\s*\n/).filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join("");
  const links = [
    ["LinkedIn", profile.linkedin], ["GitHub", profile.github], ["Instagram", profile.instagram],
    ["WhatsApp", profile.whatsapp && "https://wa.me/" + String(profile.whatsapp).replace(/\D/g, "")],
    ["Email", profile.email && "mailto:" + profile.email],
  ];
  $("#me-links").innerHTML = links
    .map(([l, h]) => { const u = h && safeUrl(h); return u ? `<li><a href="${esc(u)}" ${u.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener"'}>${esc(l)}</a></li>` : ""; })
    .join("");

  // Proyectos seleccionados: hasta 4, el primero grande y centrado.
  const projects = await loadProjects();
  $("#project-count").textContent = `[${projects.length}]`;
  const top = projects.slice(0, 4);
  $("#projects").innerHTML = top.length
    ? window.Cases.flow(top.map((p) => ({ p })))
    : `<p class="muted">Pronto agregaré proyectos aquí.</p>`;

  window.Anim?.hydrate();
  observeReveals();
  window.Motion.refresh();
  window.ScrollTrigger?.refresh();
})();
