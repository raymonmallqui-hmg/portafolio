// Página de servicios
(function () {
  "use strict";
  const { cfg, esc, observeReveals } = window.App;
  const $ = (s) => document.querySelector(s);
  const catalog = window.SERVICE_CATALOG || [];

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));
  $("#toolbox").innerHTML = (window.TOOLBOX || []).map((t) => `<li>${esc(t)}</li>`).join("");

  // ── Catalog cards ─────────────────────────────────────────
  $("#catalog").innerHTML = catalog
    .map((s, i) => `<article class="card catalog-item reveal" id="${esc(s.code.toLowerCase())}" data-i="${i}" tabindex="0" role="button" aria-haspopup="dialog">
        <div class="catalog-head">
          <span class="icon">${esc(s.code)}</span>
          <span class="catalog-index">${String(i + 1).padStart(2, "0")}</span>
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.description)}</p>
        <ul class="features">${s.features.slice(0, 3).map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
        <span class="catalog-more">Ver detalle <span>+</span></span>
      </article>`)
    .join("");

  $("#engagement").innerHTML = (window.ENGAGEMENT_MODELS || [])
    .map((m, i) => `<article class="card service reveal">
        <span class="icon">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(m.title)}</h3><p>${esc(m.description)}</p>
      </article>`)
    .join("");

  // ── Drawer ────────────────────────────────────────────────
  const drawer = $("#drawer");
  let lastFocus = null;
  const orbitArt = (code) => `<svg viewBox="0 0 400 225" aria-hidden="true">
      <g class="orbit"><ellipse cx="200" cy="112" rx="150" ry="52" fill="none" stroke="#19171b" stroke-opacity=".35"/></g>
      <g class="orbit r"><ellipse cx="200" cy="112" rx="120" ry="70" fill="none" stroke="#19171b" stroke-opacity=".25" transform="rotate(-18 200 112)"/>
        <circle cx="320" cy="112" r="6" fill="#1935d9"/></g>
      <circle cx="200" cy="112" r="30" fill="#fff" stroke="#19171b" stroke-opacity=".2"/>
      <text x="200" y="117" text-anchor="middle" font-family="Geist,sans-serif" font-size="14" font-weight="600" fill="#1935d9">${esc(code)}</text>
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
  $("#catalog").addEventListener("click", (e) => {
    const card = e.target.closest(".catalog-item");
    if (card) openDrawer(Number(card.dataset.i));
  });
  $("#catalog").addEventListener("keydown", (e) => {
    const card = e.target.closest(".catalog-item");
    if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openDrawer(Number(card.dataset.i)); }
  });
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#drawer-backdrop").addEventListener("click", closeDrawer);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("drawer-open")) closeDrawer(); });

  // ── FAQ accordion ─────────────────────────────────────────
  $("#faq").innerHTML = (window.FAQ || [])
    .map((f, i) => `<li class="faq-item">
        <button class="faq-q" aria-expanded="false" aria-controls="faq-a-${i}" id="faq-q-${i}">${esc(f.q)}<span class="pm" aria-hidden="true">+</span></button>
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

  // ── Pipeline visual that follows the scroll ───────────────
  const nodes = [["ERP · CRM", "dark"], ["API", "light"], ["SQL Server", "light"], ["Power BI · Apps", "light"], ["Agente IA", "blue"]];
  const stage = $("#pipeline-stage");
  stage.innerHTML = nodes
    .map(([label, tone], i) => `<div class="pnode ${tone}" data-node="${i}"><span>${String(i + 1).padStart(2, "0")}</span>${esc(label)}</div>`)
    .join('<div class="plink" aria-hidden="true"></div>');
  const steps = [...document.querySelectorAll("#pipeline-steps li")];
  const setActive = (n) => {
    steps.forEach((li) => li.classList.toggle("active", Number(li.dataset.step) === n));
    stage.querySelectorAll(".pnode").forEach((el) => {
      const i = Number(el.dataset.node);
      el.classList.toggle("on", i <= n);
      el.classList.toggle("current", i === n);
    });
    stage.querySelectorAll(".plink").forEach((el, i) => el.classList.toggle("on", i < n));
  };
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) setActive(Number(en.target.dataset.step)); });
    }, { rootMargin: "-45% 0px -45% 0px" });
    steps.forEach((li) => io.observe(li));
  }
  setActive(0);

  // Deep link: servicios.html#ia opens that service.
  const hashIdx = catalog.findIndex((s) => "#" + s.code.toLowerCase() === location.hash);
  if (hashIdx >= 0) { $("#catalog").children[hashIdx].scrollIntoView({ block: "center" }); setTimeout(() => openDrawer(hashIdx), 700); }

  observeReveals();
  window.Motion.refresh();
})();
