// Página de proyectos: lista centrada y escalonada, con tu testimonio intercalado.
(async function () {
  "use strict";
  const { cfg, profile, esc, observeReveals, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);
  const all = await loadProjects();

  // Testimonio propio (js/config.js → testimonial). La foto es la de profile.photo.
  const t = cfg.testimonial || {};
  const testimonial = `<aside class="case-quote reveal">
      <span class="badge">Testimonio</span>
      <p class="quote">${esc(t.quote || "")}</p>
      <div class="quote-by">
        <figure class="ph" data-src="${esc(profile.photo || "")}"></figure>
        <div><strong>${esc(t.name || profile.name || "")}</strong><small>${esc(t.role || "")}</small></div>
      </div>
    </aside>`;
  // Tarjeta de relleno para un proyecto que aún no publicas ({AR} = proporción que asigna la lista).
  const comingSoon = `<div class="case case-soon reveal">
      <figure class="ph case-visual blur-in" data-src="" style="--ar: {AR}"><span class="ph-label">Imagen del proyecto</span></figure>
      <span class="soon-pill">Próximamente</span>
      <div class="case-meta"><div><span class="project-cat">Cliente de ejemplo</span><h3>Lorem ipsum dolor sit amet, consectetur adipiscing</h3></div></div>
    </div>`;

  if (!all.length) { $("#stream").innerHTML = `<p class="muted">Pronto agregaré proyectos aquí.</p>`; return; }
  const items = all.map((p) => ({ p }));
  items.splice(Math.min(3, items.length), 0, { solo: true, html: testimonial });
  items.push({ html: comingSoon });
  $("#stream").innerHTML = window.Cases.flow(items);

  window.Anim?.hydrate($("#stream"));
  observeReveals();
  window.Motion.refresh($("#stream"));
  window.ScrollTrigger?.refresh();
})();
