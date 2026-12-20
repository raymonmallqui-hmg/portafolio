// Componentes compartidos: banda superior, navegación, pie de página,
// cliente de Supabase, utilidades y animaciones de entrada.
(function () {
  "use strict";

  const cfg = window.SITE_CONFIG || {};
  const profile = cfg.profile || {};
  const page = document.body.dataset.page || "home";

  const esc = (v) =>
    String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => {
    try {
      const url = new URL(u, location.href);
      return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };

  const sb =
    cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase
      ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey)
      : null;

  // ── Header ────────────────────────────────────────────────
  const nav = [
    { id: "about", label: "Sobre mí", href: "index.html" },
    { id: "proyectos", label: "Proyectos", href: "proyectos.html" },
    { id: "servicios", label: "Servicios", href: "servicios.html" },
    { id: "labs", label: "Labs", href: "labs.html" },
    { id: "proceso", label: "Proceso", href: "index.html#proceso" },
  ];
  const header = document.getElementById("site-header");
  if (header) {
    header.innerHTML = `
      <a class="topbar" href="contacto.html?modo=llamada">
        <span>${esc(cfg.banner || "Disponible para nuevos proyectos: agenda una llamada de 30 minutos sin costo")}</span>
        <span class="topbar-pill">Agendar</span>
      </a>
      <div class="nav-wrap">
        <nav class="nav" aria-label="Principal">
          <a class="logo" href="index.html">
            <span class="logo-mark" aria-hidden="true"></span>
            <span>${esc(profile.brand || "tu.marca")}</span>
          </a>
          <div class="nav-right">
            <ul class="seg nav-links">
              ${nav.map((n, i) => `<li><a href="${n.href}" class="${n.id === page ? "active" : ""}" ${n.id === page ? 'aria-current="page"' : ""}>
                ${esc(n.label)}<sup>0${i + 1}</sup></a></li>`).join("")}
            </ul>
            <a class="btn btn-primary" href="contacto.html">Hablemos</a>
          </div>
        </nav>
      </div>`;
  }

  // ── Footer ────────────────────────────────────────────────
  const footer = document.getElementById("site-footer");
  if (footer) {
    const links = [];
    if (profile.email) links.push(["Email", "mailto:" + profile.email]);
    if (profile.linkedin) links.push(["LinkedIn", profile.linkedin]);
    if (profile.github) links.push(["GitHub", profile.github]);
    if (profile.whatsapp) links.push(["WhatsApp", "https://wa.me/" + String(profile.whatsapp).replace(/\D/g, "")]);
    footer.innerHTML = `
      <div class="container footer-grid">
        <div>
          <a class="logo" href="index.html"><span class="logo-mark" aria-hidden="true"></span><span>${esc(profile.brand || "tu.marca")}</span></a>
          <p class="muted footer-note">Sistemas, datos, automatización y agentes de IA para empresas que quieren decidir con información confiable.</p>
          ${profile.email ? `<a class="footer-mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>` : ""}
        </div>
        <ul class="footer-cols">
          <li><a href="proyectos.html">Proyectos ↗</a></li>
          <li><a href="servicios.html">Servicios ↗</a></li>
          <li><a href="labs.html">Labs ↗</a></li>
          <li><a href="contacto.html">Contacto ↗</a></li>
          ${links.map(([l, h]) => { const u = safeUrl(h); return u ? `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)} ↗</a></li>` : ""; }).join("")}
        </ul>
      </div>
      <div class="container footer-bottom">
        <span>© ${new Date().getFullYear()} ${esc(profile.name || "Tu Nombre")}</span>
        <span class="muted">Publicado en GitHub Pages · Datos en Supabase</span>
      </div>
      <div class="watermark" aria-hidden="true">${esc(profile.brand || "tu.marca")}</div>`;
  }

  // Fill [data-profile] placeholders
  document.querySelectorAll("[data-profile]").forEach((el) => {
    const v = profile[el.getAttribute("data-profile")];
    if (v) el.textContent = v;
  });

  // ── Reveal on scroll ──────────────────────────────────────
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      }), { threshold: 0.1 })
    : null;
  function observeReveals(root = document) {
    root.querySelectorAll(".reveal:not(.in)").forEach((el) => (io ? io.observe(el) : el.classList.add("in")));
  }

  // ── Generated project visuals ─────────────────────────────
  function visual(kind) {
    const blue = "#1935d9", ink = "#19171b", soft = "#c9cff5";
    const t = (x, y, s, fill, size = 13) => `<text x="${x}" y="${y}" fill="${fill}" font-size="${size}" text-anchor="middle" font-family="Geist,sans-serif">${s}</text>`;
    const wrap = (inner) =>
      `<svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true">${inner}</svg>`;
    switch (kind) {
      case "nodes":
        return wrap(`
          <rect x="40" y="82" width="90" height="60" rx="14" fill="${ink}"/>${t(85, 117, "Docker", "#fff")}
          <rect x="160" y="40" width="90" height="60" rx="14" fill="#fff"/>${t(205, 75, "API", ink)}
          <rect x="160" y="125" width="90" height="60" rx="14" fill="#fff"/>${t(205, 160, "SQL", ink)}
          <rect x="280" y="82" width="90" height="60" rx="14" fill="${blue}"/>${t(325, 117, "Azure", "#fff")}
          <path d="M130 112 L160 70 M130 112 L160 155 M250 70 L280 112 M250 155 L280 112" stroke="${blue}" stroke-width="2" fill="none" stroke-dasharray="4 4"/>`);
      case "layers":
        return wrap([0, 1, 2]
          .map((i) => `<rect x="${90 + i * 18}" y="${140 - i * 40}" width="200" height="56" rx="14" fill="${i === 2 ? blue : i === 1 ? "#fff" : ink}"/>`)
          .join("") + t(218, 93, "Modelo semántico", "#fff"));
      case "flow":
        return wrap(`
          <rect x="130" y="22" width="140" height="181" rx="22" fill="#fff"/>
          <rect x="148" y="46" width="104" height="14" rx="7" fill="${soft}"/>
          <rect x="148" y="72" width="80" height="10" rx="5" fill="#e5e5ea"/>
          <rect x="148" y="96" width="104" height="40" rx="10" fill="#f1f0f3"/>
          <rect x="148" y="152" width="104" height="30" rx="15" fill="${blue}"/>${t(200, 172, "Aprobar", "#fff", 12)}`);
      case "sync":
        return wrap(`
          <circle cx="120" cy="112" r="50" fill="#fff"/>${t(120, 117, "CRM", ink, 15)}
          <circle cx="280" cy="112" r="50" fill="${ink}"/>${t(280, 117, "ERP", "#fff", 15)}
          <path d="M175 98 H225 l-8 -8 M225 126 H175 l8 8" stroke="${blue}" stroke-width="3" fill="none" stroke-linecap="round"/>`);
      case "agent":
        return wrap(`
          <rect x="60" y="30" width="280" height="165" rx="20" fill="#fff"/>
          <rect x="80" y="52" width="170" height="30" rx="15" fill="#f1f0f3"/>${t(165, 72, "¿Ventas de marzo por cliente?", ink, 11)}
          <rect x="150" y="94" width="170" height="54" rx="15" fill="${blue}"/>${t(235, 116, "Consulté el ERP: top 3", "#fff", 11)}${t(235, 134, "clientes = 62% del total", "#fff", 11)}
          <circle cx="92" cy="165" r="10" fill="${ink}"/><rect x="110" y="158" width="120" height="14" rx="7" fill="${soft}"/>`);
      default: {
        const h = [60, 95, 75, 130, 110, 150, 125, 170];
        return wrap(
          `<rect x="30" y="22" width="340" height="181" rx="16" fill="#fff"/>` +
          h.map((v, i) => `<rect x="${60 + i * 38}" y="${188 - v}" width="22" height="${v}" rx="6" fill="${i === h.length - 1 ? blue : soft}"/>`).join("") +
          `<path d="M60 150 Q150 120 200 110 T340 50" stroke="${ink}" stroke-width="2" fill="none"/>`
        );
      }
    }
  }

  const BASE_COLS = "id,title,category,summary,result,tags,image_url,link_url,visual,featured";
  const CASE_COLS = BASE_COLS + ",industry,timeframe,overview,challenge,impact";
  async function loadProjects() {
    let projects = window.FALLBACK_PROJECTS || [];
    if (sb) {
      try {
        const q = (cols) => sb.from("projects").select(cols).eq("published", true)
          .order("featured", { ascending: false }).order("sort_order");
        let { data, error } = await q(CASE_COLS);
        if (error) ({ data, error } = await q(BASE_COLS)); // migración 003 aún no aplicada
        if (error) console.warn("Supabase:", error);
        else if (data) projects = data;
      } catch (err) { console.warn("Supabase no disponible, usando datos locales.", err); }
    }
    return projects;
  }

  const projectUrl = (p) => `proyecto.html?id=${encodeURIComponent(p.id)}`;

  // Shared case-study card (home + proyectos + related).
  // La imagen es un cuadro vacío (.ph); si el proyecto tiene image_url se muestra la foto.
  // ar: proporción del cuadro, p. ej. "16/10" (horizontal) o "3/4" (vertical).
  window.Cases = {
    card(p, wide, ar) {
      const img = p.image_url && safeUrl(p.image_url);
      const ratio = ar || (wide ? "2/1" : "4/3");
      const [rw, rh] = ratio.split("/").map(Number);
      const tall = rh > rw ? "tall" : "";
      return `<a class="case reveal ${wide ? "wide" : ""} ${tall}" href="${projectUrl(p)}" data-case-id="${esc(p.id)}">
        <figure class="ph case-visual blur-in" data-cursor data-src="${img ? esc(img) : ""}" style="--ar: ${esc(ratio)}">
          <span class="ph-label">Imagen del proyecto</span>
        </figure>
        <div class="case-meta">
          <div>
            <span class="project-cat">${esc(p.category)}</span>
            <h3>${esc(p.title)}</h3>
            ${wide ? `<p>${esc(p.summary)}</p>` : ""}
          </div>
          <div class="case-side"><span class="badge dark">${esc(p.industry || (p.tags || [])[0] || "")}</span></div>
        </div>
      </a>`;
    },
  };

  window.App = { cfg, profile, sb, esc, safeUrl, observeReveals, visual, loadProjects, projectUrl };

  document.querySelectorAll(".section > .h2, .section-head, .prose, .process li, .display-sm, .tile, .reveal-me")
    .forEach((el) => el.classList.add("reveal"));
  observeReveals();
})();
