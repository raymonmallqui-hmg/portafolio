// Detalle de un caso de estudio: proyecto.html?id=…
(async function () {
  "use strict";
  const { cfg, esc, safeUrl, observeReveals, loadProjects } = window.App;
  const ph = (o) => window.Anim.ph(o);
  const L = window.Anim.LOREM;
  const root = document.getElementById("case");
  // La imagen principal ya está en el HTML (transición desde la lista); se reubica al renderizar.
  const heroFig = document.getElementById("case-hero");

  const id = new URLSearchParams(location.search).get("id");
  const all = await loadProjects();
  const p = all.find((x) => String(x.id) === String(id));

  if (!p) {
    heroFig?.remove();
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
  // Si un bloque no tiene texto, se muestra texto de relleno para reemplazar después.
  const block = (title, text) => `<section class="section container cs-block">
      <h2 data-split>${esc(title)}</h2><div class="text">${paras(text || L[1] + "\n\n" + L[2])}</div></section>`;
  const related = all.filter((x) => x.id !== p.id).slice(0, 2);
  const frame = (label, ar = "16/9") => `<div class="frame blur-in">${ph({ label, ar })}</div>`;

  root.innerHTML = `
    <section class="container cs-hero">
      <div class="cs-chips"><small>Servicios</small>${(p.tags || []).map((t) => `<span class="chip-dark">${esc(t)}</span>`).join("")}</div>
      <h1 class="cs-title" data-split><span class="grey">${esc(p.category)}</span> ${esc(p.title)}</h1>
      <div class="cs-meta">
        <div><small>Industria</small><span>${esc(p.industry || "Lorem ipsum")}</span></div>
        <div><small>Plazo</small><span>${esc(p.timeframe || "Lorem ipsum")}</span></div>
        <div><small>Resultado</small><span>${esc(p.result || "Lorem ipsum")}</span></div>
      </div>
      <div id="hero-slot"></div>
    </section>

    ${block("Resumen", p.overview || p.summary)}

    <section class="section container">${frame("Captura 1")}</section>

    ${block("El desafío", p.challenge)}

    <section class="section container cs-pair">${frame("Captura 2", "4/3")}${frame("Captura 3", "4/3")}</section>

    <section class="section container">
      <div class="compare" data-compare>
        <div class="compare-after">${ph({ label: "Después", ar: "16/9" })}</div>
        <div class="compare-before">${ph({ label: "Antes", cls: "tone-dark" })}</div>
        <span class="compare-line" aria-hidden="true"></span>
        <button class="compare-handle" role="slider" aria-label="Comparar antes y después" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50">↔</button>
      </div>
    </section>

    ${block("El impacto", p.impact)}

    <section class="section container cs-bento">
      ${ph({ label: "Captura 4", cls: "tall blur-in" })}
      ${ph({ label: "Captura 5", cls: "blur-in" })}
      ${ph({ label: "Captura 6", cls: "blur-in" })}
      ${ph({ label: "Captura 7", cls: "blur-in" })}
      ${ph({ label: "Captura 8", cls: "blur-in" })}
    </section>

    ${p.result ? `<section class="section container"><p class="cs-result" data-split>↗ ${esc(p.result)}</p></section>` : ""}
    ${link ? `<section class="container" style="margin-top:28px"><a class="btn btn-dark" href="${esc(link)}" target="_blank" rel="noopener">Ver más del proyecto ↗</a></section>` : ""}

    ${related.length ? `<section class="section container">
      <div class="related-head"><h2 class="h2" data-split>Otros casos</h2><a href="proyectos.html">Ver todos</a></div>
      <div class="case-pair">${related.map((r, i) => window.Cases.card(r, false, i ? "3/4" : "16/10")).join("")}</div>
    </section>` : ""}

    <section class="section container">
      <div class="cta-block">
        <h2 class="h2" data-split>¿Tienes un proyecto en mente?</h2>
        <p class="lead">Cuéntame qué necesitas y te respondo con una primera propuesta.</p>
        <div class="hero-actions center"><a class="btn btn-primary btn-lg" href="contacto.html">Hablemos</a></div>
        <p class="fine">${esc(cfg.availability || "")}</p>
      </div>
    </section>`;

  if (heroFig) {
    heroFig.dataset.src = img || "";
    root.querySelector("#hero-slot").replaceWith(heroFig);
  }
  window.Anim.hydrate(root);
  window.AnimCases?.initDetail(root);
  observeReveals();
  window.Motion.refresh();
  window.ScrollTrigger?.refresh();
})();
