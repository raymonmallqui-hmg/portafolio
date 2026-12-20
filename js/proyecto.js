// Detalle de un caso de estudio: proyecto.html?id=…
(async function () {
  "use strict";
  const { cfg, esc, safeUrl, observeReveals, visual, loadProjects } = window.App;
  const root = document.getElementById("case");

  const id = new URLSearchParams(location.search).get("id");
  const all = await loadProjects();
  const p = all.find((x) => String(x.id) === String(id));

  if (!p) {
    root.innerHTML = `<section class="container cs-hero">
      <h1 class="cs-title">No encontré este proyecto.</h1>
      <div class="hero-actions"><a class="btn btn-primary btn-lg" href="proyectos.html">Ver todos los proyectos</a></div>
    </section>`;
    window.Motion.refresh();
    return;
  }

  document.title = `raymonmallqui · ${p.title}`;
  const paras = (t) => String(t || "").split(/\n\s*\n/).filter(Boolean).map((x) => `<p data-scrub>${esc(x)}</p>`).join("");
  const img = p.image_url && safeUrl(p.image_url);
  const link = p.link_url && safeUrl(p.link_url);
  const block = (title, text) => text ? `<section class="section container cs-block">
      <h2 data-split>${esc(title)}</h2><div class="text">${paras(text)}</div></section>` : "";

  // Secondary visuals: the project's own plus two related kinds.
  const kinds = ["bars", "nodes", "layers", "flow", "sync", "agent"].filter((k) => k !== p.visual);
  const related = all.filter((x) => x.id !== p.id).slice(0, 2);

  root.innerHTML = `
    <section class="container cs-hero">
      <div class="cs-chips"><small>Servicios</small>${(p.tags || []).map((t) => `<span class="chip-dark">${esc(t)}</span>`).join("")}</div>
      <h1 class="cs-title" data-split><span class="grey">${esc(p.category)}</span> ${esc(p.title)}</h1>
      <div class="cs-meta reveal">
        ${p.industry ? `<div><small>Industria</small><span>${esc(p.industry)}</span></div>` : ""}
        ${p.timeframe ? `<div><small>Plazo</small><span>${esc(p.timeframe)}</span></div>` : ""}
        ${p.result ? `<div><small>Resultado</small><span>${esc(p.result)}</span></div>` : ""}
      </div>
      <div class="case-visual cs-visual blur-in">${img ? `<img src="${esc(img)}" alt="${esc(p.title)}" />` : visual(p.visual)}</div>
    </section>

    ${block("Resumen", p.overview || p.summary)}
    ${block("El desafío", p.challenge)}

    <section class="section container cs-gallery">
      ${kinds.slice(0, 3).map((k) => `<div class="case-visual blur-in">${visual(k)}</div>`).join("")}
    </section>

    ${block("El impacto", p.impact)}
    ${p.result ? `<section class="section container"><p class="cs-result" data-split>↗ ${esc(p.result)}</p></section>` : ""}
    ${link ? `<section class="container" style="margin-top:28px"><a class="btn btn-dark" href="${esc(link)}" target="_blank" rel="noopener">Ver más del proyecto ↗</a></section>` : ""}

    ${related.length ? `<section class="section container">
      <div class="related-head"><h2 class="h2" data-split>Otros casos</h2><a href="proyectos.html">Ver todos</a></div>
      <div class="case-pair">${related.map((r) => window.Cases.card(r, false)).join("")}</div>
    </section>` : ""}

    <section class="section container">
      <div class="cta-block">
        <h2 class="h2" data-split>¿Tienes un proyecto en mente?</h2>
        <p class="lead">Cuéntame qué necesitas y te respondo con una primera propuesta.</p>
        <div class="hero-actions center"><a class="btn btn-primary btn-lg" href="contacto.html">Hablemos</a></div>
        <p class="fine">${esc(cfg.availability || "")}</p>
      </div>
    </section>`;

  observeReveals();
  window.Motion.refresh();
})();
