// Página de servicios
(function () {
  "use strict";
  const { cfg, esc, observeReveals } = window.App;
  const $ = (s) => document.querySelector(s);

  document.querySelectorAll('[data-config="availability"]').forEach((el) => (el.textContent = cfg.availability || ""));

  $("#toolbox").innerHTML = (window.TOOLBOX || []).map((t) => `<li>${esc(t)}</li>`).join("");

  $("#catalog").innerHTML = (window.SERVICE_CATALOG || [])
    .map((s, i) => `<article class="card catalog-item reveal" id="${esc(s.code.toLowerCase())}">
        <div class="catalog-head">
          <span class="icon">${esc(s.code)}</span>
          <span class="catalog-index">${String(i + 1).padStart(2, "0")}</span>
        </div>
        <h3>${esc(s.title)}</h3>
        <p>${esc(s.description)}</p>
        <ul class="features">${s.features.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>
      </article>`)
    .join("");

  $("#engagement").innerHTML = (window.ENGAGEMENT_MODELS || [])
    .map((m, i) => `<article class="card service reveal">
        <span class="icon">${String(i + 1).padStart(2, "0")}</span>
        <h3>${esc(m.title)}</h3><p>${esc(m.description)}</p>
      </article>`)
    .join("");

  // ── Pipeline visual that follows the scroll ───────────────
  const nodes = [
    ["ERP · CRM", "dark"], ["API", "light"], ["SQL Server", "light"], ["Power BI · Apps", "light"], ["Agente IA", "blue"],
  ];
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

  // Jump to #anchor after content renders
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  observeReveals();
})();
