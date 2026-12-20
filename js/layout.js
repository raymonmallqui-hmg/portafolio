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
    { id: "labs", label: "Laboratorio", href: "labs.html" },
  ];
  // "raymonmallqui.studio" → <b>raymonmallqui</b>.studio
  const brandText = profile.brand || "tu.marca";
  const dot = brandText.indexOf(".");
  const brandHtml = dot > 0 ? `<b>${esc(brandText.slice(0, dot))}</b>${esc(brandText.slice(dot))}` : `<b>${esc(brandText)}</b>`;
  const header = document.getElementById("site-header");
  if (header) {
    header.innerHTML = `
      <a class="topbar" href="contacto.html?modo=llamada">
        <span>${esc(cfg.banner || "Disponible para nuevos proyectos: agenda una llamada de 30 minutos sin costo")}</span>
        <span class="topbar-pill">Agendar</span>
      </a>
      <div class="nav-wrap">
        <nav class="nav" aria-label="Principal">
          <a class="logo" href="index.html" aria-label="${esc(brandText)}: inicio">${brandHtml}</a>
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
  // Llamado a la acción (todas las páginas menos Contacto), resumen con IA,
  // correo, redes y la marca gigante con efecto burbuja (js/anim/bubble.js).
  const footer = document.getElementById("site-footer");
  if (footer) {
    const socials = [];
    if (profile.linkedin) socials.push(["LinkedIn", profile.linkedin]);
    if (profile.github) socials.push(["GitHub", profile.github]);
    if (profile.instagram) socials.push(["Instagram", profile.instagram]);
    if (profile.whatsapp) socials.push(["WhatsApp", "https://wa.me/" + String(profile.whatsapp).replace(/\D/g, "")]);
    const cta = cfg.footerCta || {};
    // Enlaces "Explora un resumen con IA": abren cada asistente con una pregunta sobre este sitio.
    const site = location.origin + location.pathname.replace(/[^/]*$/, "");
    const ask = encodeURIComponent(`Resume en pocas líneas qué ofrece ${site} (${profile.name || brandText}: ${profile.role || "sistemas, datos y automatización"}) y para qué tipo de empresa es.`);
    const ai = [
      ["ChatGPT", `https://chatgpt.com/?q=${ask}`, '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5v17M4.6 7.8l14.8 8.4M4.6 16.2l14.8-8.4"/>'],
      ["Claude", `https://claude.ai/new?q=${ask}`, '<path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4"/>'],
      ["Perplexity", `https://www.perplexity.ai/search?q=${ask}`, '<path d="M12 3v18M5 7h14v10H5zM5 7l7 5 7-5M5 17l7-5 7 5"/>'],
      ["Google IA", `https://www.google.com/search?udm=50&q=${ask}`, '<path d="M12 2.5c.6 5.2 4.3 8.9 9.5 9.5-5.2.6-8.9 4.3-9.5 9.5-.6-5.2-4.3-8.9-9.5-9.5 5.2-.6 8.9-4.3 9.5-9.5z"/>'],
      ["Grok", `https://grok.com/?q=${ask}`, '<circle cx="12" cy="12" r="7.5"/><path d="M5 19 19 5"/>'],
    ];
    footer.innerHTML = `
      ${page !== "contacto" ? `<section class="container foot-cta">
        <h2 data-split>${esc(cta.title || "¿Tienes un proyecto en mente?")}</h2>
        <p class="foot-sub">${esc(cta.text || "")}</p>
        <a class="btn btn-primary btn-lg" href="contacto.html">${esc(cta.button || "Hablemos")}</a>
        <p class="fine">${esc(cta.note || "")}</p>
      </section>` : ""}
      <div class="container foot-grid">
        <div class="foot-ai">
          <p>Explora un resumen con IA</p>
          <ul>${ai.map(([n, u, d]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener" aria-label="Resumir este sitio con ${esc(n)}" title="${esc(n)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg></a></li>`).join("")}</ul>
        </div>
        ${profile.email ? `<a class="foot-mail" href="mailto:${esc(profile.email)}">${esc(profile.email)}</a>` : "<span></span>"}
        <div class="foot-brand"><strong>${esc(brandText)}</strong><span>${esc(profile.tagline || "")}</span></div>
        <ul class="foot-social">${socials.map(([l, h]) => { const u = safeUrl(h); return u ? `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(l)}</a></li>` : ""; }).join("")}</ul>
      </div>
      <div class="container foot-bottom">
        <nav aria-label="Pie de página">${nav.map((n) => `<a href="${n.href}">${esc(n.label)}</a>`).join("")}<a href="contacto.html">Hablemos</a></nav>
        <span>© ${new Date().getFullYear()} ${esc(brandText)}. Hecho por una persona, acelerado con IA.</span>
      </div>
      <div class="watermark" id="watermark" aria-hidden="true">
        <svg viewBox="0 0 1600 250" preserveAspectRatio="xMidYMax meet">
          <defs>
            <filter id="wm-bubble" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" width="1600" height="250" color-interpolation-filters="sRGB">
              <feFlood flood-color="rgb(128,128,128)" result="neutral"/>
              <feImage id="wm-map" x="-400" y="-400" width="1" height="1" preserveAspectRatio="none" result="lens"/>
              <feMerge result="map"><feMergeNode in="neutral"/><feMergeNode in="lens"/></feMerge>
              <feDisplacementMap id="wm-disp" in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G"/>
            </filter>
          </defs>
          <text x="800" y="232" text-anchor="middle" font-size="236" filter="url(#wm-bubble)">${esc(brandText)}</text>
          <circle class="bubble-ring" id="wm-ring" cx="-400" cy="-400" r="0"/>
        </svg>
      </div>`;
  }

  // La marca gigante ocupa todo el ancho: el viewBox se ajusta al tamaño real del texto.
  const wm = document.querySelector("#watermark svg");
  if (wm) {
    const fit = () => {
      const t = wm.querySelector("text");
      const b = t.getBBox();
      if (!b.width) return;
      const pad = 20;
      wm.setAttribute("viewBox", `${b.x - pad} ${b.y + b.height * 0.12} ${b.width + pad * 2} ${b.height * 0.88}`);
      const f = wm.querySelector("filter");
      f.setAttribute("x", b.x - 200); f.setAttribute("y", b.y - 200);
      f.setAttribute("width", b.width + 400); f.setAttribute("height", b.height + 400);
    };
    fit();
    document.fonts?.ready.then(fit);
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
    // Lista centrada y escalonada como la referencia: grande centrada → par
    // (horizontal pequeña + vertical más abajo) → mediana centrada → par invertido…
    // items: [{ p: proyecto } | { html, ar? } | { html, solo: true } (bloque a ancho de texto, p. ej. testimonio)]
    flow(items) {
      const one = (it, ar) => it.html !== undefined ? it.html.replace("{AR}", ar) : this.card(it.p, false, ar);
      const pattern = ["lead", "duo", "mid", "duo flip"];
      let out = "", i = 0, k = 0;
      while (i < items.length) {
        const it = items[i];
        if (it.solo) { out += `<div class="flow-quote">${it.html}</div>`; i += 1; continue; }
        const kind = pattern[k % pattern.length]; k += 1;
        const next = items[i + 1];
        if (kind.startsWith("duo") && next && !next.solo) {
          const flip = kind.endsWith("flip");
          out += `<div class="flow-duo ${flip ? "flip" : ""}">${one(it, flip ? "3/4" : "16/10")}${one(next, flip ? "16/10" : "3/4")}</div>`;
          i += 2;
        } else {
          out += `<div class="flow-${kind === "mid" ? "mid" : "lead"}">${one(it, "16/9")}</div>`;
          i += 1;
        }
      }
      return `<div class="flow">${out}</div>`;
    },
  };

  window.App = { cfg, profile, brandText, sb, esc, safeUrl, observeReveals, visual, loadProjects, projectUrl };

  document.querySelectorAll(".section > .h2, .section-head, .prose, .process li, .display-sm, .tile, .reveal-me")
    .forEach((el) => el.classList.add("reveal"));
  observeReveals();
})();
