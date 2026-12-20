// Página de servicios
(async function () {
  "use strict";
  const { cfg, esc, profile, observeReveals, loadProjects } = window.App;
  const $ = (s) => document.querySelector(s);
  const catalog = window.SERVICE_CATALOG || [];

  // ── Panel lateral de cada servicio ──────────────────────
  // Se abre desde los botones "+ Servicio" de las tarjetas Estrategia /
  // Diseño / Desarrollo, o con un enlace directo: servicios.html#ia
  const drawer = $("#drawer");
  let lastFocus = null;
  // Ilustración de líneas que se dibuja al abrir el panel (ver css/anim.css).
  const orbitArt = (code) => `<svg viewBox="0 0 400 225" aria-hidden="true">
      <ellipse class="draw" pathLength="1" cx="200" cy="112" rx="150" ry="52" fill="none" stroke="#19171b" stroke-opacity=".35"/>
      <ellipse class="draw d2" pathLength="1" cx="200" cy="112" rx="120" ry="70" fill="none" stroke="#19171b" stroke-opacity=".25" transform="rotate(-18 200 112)"/>
      <path class="draw d3" pathLength="1" d="M70 150 C 120 150, 130 120, 165 118 S 215 95, 240 92 S 290 70, 318 70" fill="none" stroke="#1935d9" stroke-width="2" stroke-linecap="round"/>
      <circle class="pop" cx="70" cy="150" r="4" fill="#19171b"/>
      <circle class="pop" cx="318" cy="70" r="14" fill="#fff" stroke="#19171b" stroke-opacity=".35"/>
      <circle class="pop" cx="318" cy="70" r="7" fill="none" stroke="#1935d9" stroke-width="2"/>
      <text x="200" y="200" text-anchor="middle" font-family="Geist,sans-serif" font-size="13" font-weight="600" fill="#1935d9">${esc(code)}</text>
    </svg>`;

  function openDrawer(i) {
    const s = catalog[i];
    if (!s) return;
    lastFocus = document.activeElement;
    $("#drawer-title").textContent = s.title;
    $("#drawer-desc").textContent = s.description;
    $("#drawer-body").innerHTML = `
      <div class="drawer-art">${orbitArt(s.code)}</div>
      <h3>Cómo funciona</h3><p>${esc(s.how || "")}</p>
      <h3>El resultado</h3><p>${esc(s.outcome || "")}</p>
      <h3>Qué obtienes</h3>
      <ul class="checklist">${s.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      <div class="drawer-cta">
        <a class="btn btn-primary btn-lg" href="contacto.html?modo=llamada">Agendar llamada</a>
        <p class="fine">Una llamada de 30 minutos sin costo para revisar tu caso.</p>
      </div>`;
    document.body.classList.add("drawer-open");
    drawer.setAttribute("aria-hidden", "false");
    history.replaceState(null, "", "#" + s.code.toLowerCase());
    setTimeout(() => $("#drawer-close").focus(), 50);
  }
  function closeDrawer() {
    document.body.classList.remove("drawer-open");
    drawer.setAttribute("aria-hidden", "true");
    history.replaceState(null, "", location.pathname + location.search);
    lastFocus?.focus?.();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-open-service]");
    if (!b) return;
    const i = catalog.findIndex((s) => s.code === b.dataset.openService);
    if (i >= 0) openDrawer(i);
  });
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#drawer-backdrop").addEventListener("click", closeDrawer);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("drawer-open")) closeDrawer(); });

  // ── Precios (js/config.js → pricing) ────────────────────
  const pr = cfg.pricing || {};
  const money = (n) => (typeof n === "number" ? n.toLocaleString("es-PE") : esc(n)) + " " + esc(pr.currency || "USD");
  const checks = (list) => `<ul class="price-feats">${(list || []).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>`;
  const m = pr.monthly, pj = pr.project;
  if (m || pj) {
    $("#pricing").innerHTML = `
      ${m ? `<article class="price-card popular">
        <div class="price-flag">${esc(m.popular || "El más elegido")}</div>
        <div class="price-body">
          <h3>${esc(m.title)}</h3><p>${esc(m.text)}</p>
          ${(m.tiers || []).length > 1 ? `<div class="price-toggle" role="tablist">${m.tiers.map((t, i) =>
            `<button type="button" role="tab" aria-selected="${i === 0}" data-tier="${i}">${esc(t.name)}</button>`).join("")}<span class="knob" aria-hidden="true"></span></div>` : ""}
          <div class="price-tier">${checks(m.tiers?.[0]?.features)}</div>
          <div class="price-foot"><div><small>${esc(m.label)}</small><strong class="price-amount">${money(m.tiers?.[0]?.price ?? "")}</strong></div>
            <a class="btn btn-primary" href="contacto.html">${esc(m.button || "Hablemos")}</a></div>
        </div>
      </article>` : ""}
      ${pj ? `<article class="price-card">
        <div class="price-body">
          <h3>${esc(pj.title)}</h3><p>${esc(pj.text)}</p>
          ${checks(pj.features)}
          <div class="price-foot"><div><small>${esc(pj.label)}</small><strong>${money(pj.price)}</strong></div>
            <a class="btn btn-primary" href="contacto.html">${esc(pj.button || "Hablemos")}</a></div>
        </div>
      </article>` : ""}`;
    const card = $("#pricing .price-card.popular");
    card?.querySelector(".price-toggle")?.addEventListener("click", (e) => {
      const b = e.target.closest("[data-tier]");
      if (!b) return;
      const i = Number(b.dataset.tier), t = m.tiers[i];
      card.querySelectorAll("[data-tier]").forEach((x) => x.setAttribute("aria-selected", String(x === b)));
      card.querySelector(".price-toggle").style.setProperty("--i", i);
      const tier = card.querySelector(".price-tier"), amount = card.querySelector(".price-amount");
      const swap = () => { tier.innerHTML = checks(t.features); amount.textContent = money(t.price); };
      if (window.gsap && !window.Anim?.reduce) {
        gsap.to([tier, amount], { opacity: 0, y: 6, duration: 0.18, onComplete: () => { swap(); gsap.to([tier, amount], { opacity: 1, y: 0, duration: 0.3 }); } });
      } else swap();
    });
  }

  // ── Preguntas frecuentes (js/catalog.js → FAQ) ──────────
  $("#faq-avatars").innerHTML = `<figure class="ph faq-avatar" data-src="${esc(profile.photo || "")}"><span class="ph-label">Foto</span></figure>`;
  $("#faq").innerHTML = (window.FAQ || [])
    .map((f, i) => `<li class="faq-item">
        <button class="faq-q" aria-expanded="false" aria-controls="faq-a-${i}" id="faq-q-${i}"><em>${String(i + 1).padStart(2, "0")}</em><span>${esc(f.q)}</span><span class="pm" aria-hidden="true"></span></button>
        <div class="faq-a" id="faq-a-${i}" role="region" aria-labelledby="faq-q-${i}"><div><p>${esc(f.a)}</p></div></div>
      </li>`)
    .join("");
  $("#faq").addEventListener("click", (e) => {
    const q = e.target.closest(".faq-q");
    if (!q) return;
    const item = q.parentElement;
    const open = !item.classList.contains("open");
    $("#faq").querySelectorAll(".faq-item.open").forEach((x) => { x.classList.remove("open"); x.firstElementChild.setAttribute("aria-expanded", "false"); });
    item.classList.toggle("open", open);
    q.setAttribute("aria-expanded", String(open));
  });

  // Enlace directo: servicios.html#ia abre ese servicio.
  const hashIdx = catalog.findIndex((s) => "#" + s.code.toLowerCase() === location.hash);
  if (hashIdx >= 0) setTimeout(() => openDrawer(hashIdx), 500);

  observeReveals();
  window.Motion.refresh();

  // ── Proyectos seleccionados ─────────────────────────────
  const projects = await loadProjects();
  $("#project-count").textContent = `[${projects.length}]`;
  const top = projects.slice(0, 3);
  $("#svc-projects").innerHTML = top.length
    ? window.Cases.flow(top.map((p) => ({ p })))
    : `<p class="muted">Pronto agregaré proyectos aquí.</p>`;
  window.Anim?.hydrate();
  observeReveals();
  window.Motion.refresh();
  window.ScrollTrigger?.refresh();
})();
