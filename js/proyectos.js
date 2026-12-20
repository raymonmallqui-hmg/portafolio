// Página de proyectos: flujo editorial que alterna tarjetas anchas y pares.
(async function () {
  "use strict";
  const { cfg, esc, observeReveals, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));
  $("#toolbox").innerHTML = (window.TOOLBOX || []).map((t) => `<li>${esc(t)}</li>`).join("");

  const all = await loadProjects();
  let active = "Todos";

  // Bloques de relleno intercalados en la lista (cámbialos por tu contenido).
  const L = (window.Anim && window.Anim.LOREM) || [""];
  function testimonial() {
    return `<aside class="case-quote reveal">
      <span class="badge">Testimonio</span>
      <p class="quote">${esc(L[0])}</p>
      <div class="quote-by">
        <figure class="ph" data-src=""></figure>
        <div><strong>Nombre Apellido</strong><small>Cargo · Empresa de ejemplo</small></div>
      </div>
    </aside>`;
  }
  function comingSoon(wide, ar) {
    return `<div class="case case-soon reveal ${wide ? "wide" : ""} ${ar === "3/4" ? "tall" : ""}">
      <figure class="ph case-visual blur-in" data-src="" style="--ar: ${ar}"><span class="ph-label">Imagen del proyecto</span></figure>
      <span class="soon-pill">Próximamente</span>
      <div class="case-meta"><div><span class="project-cat">Cliente de ejemplo</span><h3>Lorem ipsum dolor sit amet, consectetur adipiscing</h3></div></div>
    </div>`;
  }

  function render() {
    const cats = ["Todos", ...new Set(all.map((p) => p.category).filter(Boolean))];
    $("#filters").innerHTML = cats
      .map((c) => `<button class="filter" role="tab" aria-selected="${c === active}" data-cat="${esc(c)}">${esc(c)}</button>`)
      .join("");

    const list = active === "Todos" ? all : all.filter((p) => p.category === active);
    if (!list.length) { $("#stream").innerHTML = `<p class="muted">Pronto agregaré proyectos aquí.</p>`; return; }

    // Zigzag: una tarjeta ancha y luego un par desfasado en altura, que alterna
    // tarjetas horizontales y verticales. En "Todos" se intercalan el testimonio
    // y una tarjeta "Próximamente".
    const items = list.map((p) => ({ p }));
    if (active === "Todos") {
      items.splice(Math.min(3, items.length), 0, { quote: true });
      items.push({ soon: true });
    }
    const one = (it, wide, ar) => it.quote ? testimonial() : it.soon ? comingSoon(wide, ar) : window.Cases.card(it.p, wide, ar);
    // Filas: ancha, par, par, ancha, par, par… (el testimonio nunca va a lo ancho).
    let html = "", i = 0, row = 0, pair = 0;
    while (i < items.length) {
      const left = items.length - i;
      const wide = (row % 3 === 0 && !items[i].quote) || left === 1;
      if (wide) {
        html += one(items[i], true, "2/1"); i += 1;
      } else {
        const flip = pair % 2 === 1;
        const ars = flip ? ["3/4", "16/10"] : ["16/10", "3/4"];
        html += `<div class="case-pair ${flip ? "flip" : ""}">${one(items[i], false, ars[0])}${one(items[i + 1], false, ars[1])}</div>`;
        i += 2; pair += 1;
      }
      row += 1;
    }
    $("#stream").innerHTML = html;
    window.Anim?.hydrate($("#stream"));
    observeReveals();
    window.Motion.refresh($("#stream"));
    window.ScrollTrigger?.refresh();
  }

  $("#filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    active = b.dataset.cat;
    render();
  });
  render();
})();
