(function () {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const profile = cfg.profile || {};
  const $ = (sel) => document.querySelector(sel);

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const safeUrl = (u) => {
    try {
      const url = new URL(u, location.href);
      return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };

  // ── Supabase client (optional) ─────────────────────────────
  const sb =
    cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase
      ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey)
      : null;

  // ── Profile ────────────────────────────────────────────────
  document.querySelectorAll("[data-profile]").forEach((el) => {
    const key = el.getAttribute("data-profile");
    if (profile[key]) el.textContent = profile[key];
  });
  $("#year").textContent = new Date().getFullYear();

  const links = [];
  if (profile.email) links.push(["Email", "mailto:" + profile.email]);
  if (profile.linkedin) links.push(["LinkedIn", profile.linkedin]);
  if (profile.github) links.push(["GitHub", profile.github]);
  if (profile.whatsapp) links.push(["WhatsApp", "https://wa.me/" + String(profile.whatsapp).replace(/\D/g, "")]);
  $("#contact-links").innerHTML = links
    .map(([label, href]) => {
      const u = safeUrl(href);
      return u ? `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(label)} ↗</a></li>` : "";
    })
    .join("");

  // ── Metrics ────────────────────────────────────────────────
  $("#metric-list").innerHTML = (cfg.metrics || [])
    .map((m) => `<div class="reveal"><dt>${esc(m.value)}</dt><dd>${esc(m.label)}</dd></div>`)
    .join("");

  // ── Visuals (generated SVG when there is no image) ─────────
  function visual(kind) {
    const blue = "#1935d9", ink = "#19171b", soft = "#c9cff5";
    const wrap = (inner) =>
      `<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" role="img" aria-hidden="true">
        <defs><radialGradient id="g" cx="20%" cy="0%" r="100%"><stop offset="0" stop-color="#e3e6ff"/><stop offset="1" stop-color="#f1f0f3"/></radialGradient></defs>
        <rect width="400" height="225" fill="url(#g)"/>${inner}</svg>`;
    switch (kind) {
      case "nodes":
        return wrap(`
          <rect x="40" y="70" width="90" height="60" rx="14" fill="${ink}"/><text x="85" y="105" fill="#fff" font-size="13" text-anchor="middle" font-family="Geist,sans-serif">Docker</text>
          <rect x="160" y="40" width="90" height="60" rx="14" fill="#fff"/><text x="205" y="75" fill="${ink}" font-size="13" text-anchor="middle" font-family="Geist,sans-serif">API</text>
          <rect x="160" y="125" width="90" height="60" rx="14" fill="#fff"/><text x="205" y="160" fill="${ink}" font-size="13" text-anchor="middle" font-family="Geist,sans-serif">SQL</text>
          <rect x="280" y="80" width="90" height="60" rx="14" fill="${blue}"/><text x="325" y="115" fill="#fff" font-size="13" text-anchor="middle" font-family="Geist,sans-serif">Azure</text>
          <path d="M130 100 L160 70 M130 100 L160 155 M250 70 L280 110 M250 155 L280 110" stroke="${blue}" stroke-width="2" fill="none" stroke-dasharray="4 4"/>`);
      case "layers":
        return wrap([0, 1, 2]
          .map((i) => `<rect x="${90 + i * 18}" y="${130 - i * 38}" width="200" height="56" rx="14" fill="${i === 2 ? blue : i === 1 ? "#fff" : ink}" opacity="${i === 1 ? 0.95 : 1}"/>`)
          .join("") +
          `<text x="200" y="88" fill="#fff" font-size="13" text-anchor="middle" font-family="Geist,sans-serif">Modelo semántico</text>`);
      case "flow":
        return wrap(`
          <rect x="130" y="25" width="140" height="175" rx="22" fill="#fff"/>
          <rect x="148" y="50" width="104" height="14" rx="7" fill="${soft}"/>
          <rect x="148" y="76" width="80" height="10" rx="5" fill="#e5e5ea"/>
          <rect x="148" y="100" width="104" height="36" rx="10" fill="#f1f0f3"/>
          <rect x="148" y="150" width="104" height="30" rx="15" fill="${blue}"/>
          <text x="200" y="170" fill="#fff" font-size="12" text-anchor="middle" font-family="Geist,sans-serif">Aprobar</text>`);
      case "sync":
        return wrap(`
          <circle cx="120" cy="112" r="50" fill="#fff"/><text x="120" y="117" fill="${ink}" font-size="15" text-anchor="middle" font-family="Geist,sans-serif">CRM</text>
          <circle cx="280" cy="112" r="50" fill="${ink}"/><text x="280" y="117" fill="#fff" font-size="15" text-anchor="middle" font-family="Geist,sans-serif">ERP</text>
          <path d="M175 98 H225 l-8 -8 M225 126 H175 l8 8" stroke="${blue}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
      default: {
        const h = [60, 95, 75, 130, 110, 150, 125, 170];
        return wrap(
          `<rect x="30" y="25" width="340" height="175" rx="16" fill="#fff"/>` +
          h.map((v, i) => `<rect x="${60 + i * 38}" y="${185 - v}" width="22" height="${v}" rx="6" fill="${i === h.length - 1 ? blue : soft}"/>`).join("") +
          `<path d="M60 150 Q150 120 200 110 T340 50" stroke="${ink}" stroke-width="2" fill="none"/>`
        );
      }
    }
  }

  // ── Services ───────────────────────────────────────────────
  function renderServices(list) {
    $("#services").innerHTML = list
      .map((s) => `<article class="card service reveal">
          <span class="icon">${esc(s.code)}</span>
          <h3>${esc(s.title)}</h3>
          <p>${esc(s.description)}</p>
        </article>`)
      .join("");
  }

  // ── Projects ───────────────────────────────────────────────
  let allProjects = [];
  let activeFilter = "Todos";

  function renderFilters() {
    const cats = ["Todos", ...new Set(allProjects.map((p) => p.category).filter(Boolean))];
    $("#filters").innerHTML = cats
      .map((c) => `<button class="filter" role="tab" aria-selected="${c === activeFilter}" data-cat="${esc(c)}">${esc(c)}</button>`)
      .join("");
  }

  function renderProjects() {
    const list = activeFilter === "Todos" ? allProjects : allProjects.filter((p) => p.category === activeFilter);
    $("#project-count").textContent = `[${allProjects.length}]`;
    if (!list.length) {
      $("#projects").innerHTML = `<p class="muted">Pronto agregaré proyectos aquí.</p>`;
      return;
    }
    $("#projects").innerHTML = list
      .map((p) => {
        const img = p.image_url && safeUrl(p.image_url);
        const link = p.link_url && safeUrl(p.link_url);
        const tags = (p.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join("");
        return `<article class="card project reveal ${p.featured && activeFilter === "Todos" ? "featured" : ""}">
          <div class="project-visual">${img ? `<img src="${esc(img)}" alt="${esc(p.title)}" loading="lazy" />` : visual(p.visual)}</div>
          <div class="project-body">
            <span class="project-cat">${esc(p.category)}</span>
            <h3>${esc(p.title)}</h3>
            <p>${esc(p.summary)}</p>
            <div class="tags">${tags}</div>
            <div class="project-foot">
              ${p.result ? `<span class="result">↗ ${esc(p.result)}</span>` : "<span></span>"}
              ${link ? `<a class="btn btn-dark" href="${esc(link)}" target="_blank" rel="noopener">Caso de estudio</a>` : ""}
            </div>
          </div>
        </article>`;
      })
      .join("");
    observeReveals();
  }

  $("#filters").addEventListener("click", (e) => {
    const btn = e.target.closest(".filter");
    if (!btn) return;
    activeFilter = btn.dataset.cat;
    renderFilters();
    renderProjects();
  });

  async function loadData() {
    let services = window.FALLBACK_SERVICES || [];
    let projects = window.FALLBACK_PROJECTS || [];
    if (sb) {
      try {
        const [s, p] = await Promise.all([
          sb.from("services").select("code,title,description").eq("published", true).order("sort_order"),
          sb.from("projects")
            .select("id,title,category,summary,result,tags,image_url,link_url,visual,featured")
            .eq("published", true)
            .order("featured", { ascending: false })
            .order("sort_order"),
        ]);
        if (!s.error && s.data?.length) services = s.data;
        if (!p.error && p.data) projects = p.data;
        if (s.error || p.error) console.warn("Supabase:", s.error || p.error);
      } catch (err) {
        console.warn("Supabase no disponible, usando datos locales.", err);
      }
    }
    renderServices(services);
    allProjects = projects;
    renderFilters();
    renderProjects();
    observeReveals();
  }

  // ── Contact form ───────────────────────────────────────────
  const form = $("#contact-form");
  const status = $("#form-status");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.className = "form-status";
    const data = Object.fromEntries(new FormData(form));
    if (data.website) return; // honeypot
    if (!form.checkValidity()) {
      status.textContent = "Revisa los campos obligatorios: nombre, email y mensaje.";
      status.classList.add("err");
      form.reportValidity();
      return;
    }
    const payload = {
      name: data.name.trim(),
      email: data.email.trim(),
      company: data.company?.trim() || null,
      service: data.service || null,
      message: data.message.trim(),
    };
    const btn = form.querySelector("button[type=submit]");

    if (!sb) {
      const subject = encodeURIComponent("Proyecto: " + (payload.service || "consulta"));
      const body = encodeURIComponent(`${payload.message}\n\n— ${payload.name}${payload.company ? " (" + payload.company + ")" : ""}\n${payload.email}`);
      location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`;
      return;
    }

    btn.disabled = true;
    status.textContent = "Enviando…";
    const { error } = await sb.from("contact_messages").insert(payload);
    btn.disabled = false;
    if (error) {
      console.error(error);
      status.textContent = "No se pudo enviar. Escríbeme directamente a " + (profile.email || "mi correo") + ".";
      status.classList.add("err");
    } else {
      form.reset();
      status.textContent = "¡Gracias! Te responderé en menos de 48 horas.";
      status.classList.add("ok");
    }
  });

  // ── Reveal on scroll ───────────────────────────────────────
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      }), { threshold: 0.12 })
    : null;
  function observeReveals() {
    document.querySelectorAll(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  }
  document.querySelectorAll(".section > .h2, .section-head, .prose, .process li, .display-sm, .tile").forEach((el) => el.classList.add("reveal"));

  loadData();
})();
