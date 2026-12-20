// ─────────────────────────────────────────────────────────────
// Motor de animaciones (sin dependencias).
//  · Transición entre páginas con la marca
//  · [data-split]  títulos que aparecen palabra por palabra
//  · [data-scrub]  párrafos que pasan de gris a tinta con el scroll
//  · .blur-in      imágenes que entran desenfocadas y se enfocan
//  · [data-count]  números que cuentan hacia arriba
//  · [data-cursor] círculo "↗" que sigue al mouse sobre tarjetas
//  · #cloud        nube de tarjetas 3D guiada por el scroll
//  · Indicador deslizante del menú y regla lateral tipo dock
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(pointer: fine)").matches;
  const brand = ((window.SITE_CONFIG || {}).profile || {}).brand || "";
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  // Scroll loop: one rAF for every scroll-driven effect.
  const onScroll = [];
  let ticking = false;
  function frame() { ticking = false; onScroll.forEach((fn) => fn()); }
  function request() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }
  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);

  // ── Page transition ───────────────────────────────────────
  const veil = document.createElement("div");
  veil.className = "veil";
  veil.setAttribute("aria-hidden", "true");
  veil.innerHTML = `<span class="veil-brand">${[...brand].map((c, i) => `<i style="--i:${i}">${c}</i>`).join("")}</span>`;
  document.body.appendChild(veil);
  // Llegada desde una tarjeta de proyecto con transición del navegador: sin velo.
  const fromCase = sessionStorage.getItem("vt-case") === "1";
  sessionStorage.removeItem("vt-case");
  if (reduce || fromCase || sessionStorage.getItem("veil-seen-" + location.pathname) === "1" && performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
    veil.classList.add("gone");
  } else {
    requestAnimationFrame(() => setTimeout(() => veil.classList.add("gone"), 650));
  }
  sessionStorage.setItem("veil-seen-" + location.pathname, "1");
  addEventListener("pageshow", (e) => {
    if (!e.persisted) return;
    veil.classList.remove("leaving"); veil.classList.add("gone");
    document.querySelectorAll(".case.leaving").forEach((c) => {
      c.classList.remove("leaving");
      const img = c.querySelector(".case-visual");
      if (img) img.style.viewTransitionName = "";
    });
  });

  document.addEventListener("click", (e) => {
    const a = e.target.closest("a[href]");
    if (!a || reduce || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self") return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/\.html$|\/$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / hash
    e.preventDefault();
    // Tarjeta de proyecto: el texto se desvanece y la imagen pasa a la página
    // del caso (View Transitions). Si el navegador no lo soporta, se usa el velo.
    const card = a.closest(".case");
    if (card && "onpagereveal" in window && /proyecto\.html$/.test(url.pathname)) {
      const img = card.querySelector(".case-visual");
      if (img) img.style.viewTransitionName = "case-hero";
      card.classList.add("leaving");
      sessionStorage.setItem("vt-case", "1");
      setTimeout(() => (location.href = url.href), 200);
      return;
    }
    veil.classList.remove("gone");
    veil.classList.add("leaving");
    setTimeout(() => (location.href = url.href), 520);
  });

  // ── Split words (reveal) ──────────────────────────────────
  function splitWords(el, cls) {
    if (el.dataset.splitDone) return el.querySelectorAll("." + cls);
    el.dataset.splitDone = "1";
    let i = 0;
    const walk = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((part) => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            const s = document.createElement("span");
            s.className = cls; s.style.setProperty("--i", i++); s.textContent = part;
            frag.appendChild(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && !n.classList.contains(cls)) walk(n);
      });
    };
    walk(el);
    return el.querySelectorAll("." + cls);
  }

  const revealIO = "IntersectionObserver" in window
    ? new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); revealIO.unobserve(en.target); }
      }), { threshold: 0.15 })
    : null;

  function initSplit(root = document) {
    root.querySelectorAll("[data-split]:not([data-split-done])").forEach((el) => {
      splitWords(el, "w");
      el.classList.add("splitw");
      revealIO ? revealIO.observe(el) : el.classList.add("in");
    });
  }

  // ── Scrub text (grey → ink as you scroll) ─────────────────
  const scrubs = [];
  function initScrub(root = document) {
    root.querySelectorAll("[data-scrub]:not([data-split-done])").forEach((el) => {
      const words = [...splitWords(el, "sw")];
      el.classList.add("scrub");
      scrubs.push({ el, words });
    });
    request();
  }
  onScroll.push(() => {
    const vh = innerHeight;
    scrubs.forEach(({ el, words }) => {
      const r = el.getBoundingClientRect();
      const p = reduce ? 1 : clamp((vh * 0.85 - r.top) / (vh * 0.85 - vh * 0.3 + r.height * 0.6));
      const n = Math.round(p * words.length);
      words.forEach((w, i) => w.classList.toggle("on", i < n));
    });
  });

  // ── Count up ──────────────────────────────────────────────
  function initCount(root = document) {
    root.querySelectorAll("[data-count]:not([data-counted])").forEach((el) => {
      el.dataset.counted = "1";
      const m = el.textContent.match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
      if (!m || reduce) return;
      const [, pre, num, post] = m;
      const target = parseFloat(num.replace(",", "."));
      el.textContent = pre + "0" + post;
      const io = new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(), dur = 1400;
        const step = (t) => {
          const k = ease(clamp((t - t0) / dur));
          el.textContent = pre + Math.round(target * k) + post;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, { threshold: 0.6 });
      io.observe(el);
    });
  }

  // ── Cursor follower ───────────────────────────────────────
  if (finePointer && !reduce) {
    const dot = document.createElement("div");
    dot.className = "cursor-dot";
    dot.setAttribute("aria-hidden", "true");
    dot.innerHTML = "<span>↗</span>";
    document.body.appendChild(dot);
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => {
      cx = lerp(cx, x, 0.22); cy = lerp(cy, y, 0.22);
      dot.style.transform = `translate(${cx}px, ${cy}px)`;
      raf = Math.abs(cx - x) + Math.abs(cy - y) > 0.3 ? requestAnimationFrame(loop) : 0;
    };
    addEventListener("pointermove", (e) => {
      x = e.clientX; y = e.clientY;
      if (!dot.classList.contains("show")) { cx = x; cy = y; }
      const over = e.target.closest && e.target.closest("[data-cursor]");
      dot.classList.toggle("show", !!over);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    document.addEventListener("pointerleave", () => dot.classList.remove("show"));
  }

  // ── Sliding nav indicator ─────────────────────────────────
  function initNavIndicator() {
    const list = document.querySelector(".nav-links");
    if (!list || list.querySelector(".seg-ind")) return;
    const ind = document.createElement("li");
    ind.className = "seg-ind";
    ind.setAttribute("aria-hidden", "true");
    list.prepend(ind);
    const active = list.querySelector("a.active");
    const moveTo = (a, instant) => {
      if (!a) { ind.style.opacity = 0; return; }
      const lr = list.getBoundingClientRect(), r = a.getBoundingClientRect();
      if (instant) ind.style.transition = "none";
      ind.style.opacity = 1;
      ind.style.width = r.width + "px";
      ind.style.transform = `translateX(${r.left - lr.left}px)`;
      if (instant) requestAnimationFrame(() => (ind.style.transition = ""));
    };
    list.querySelectorAll("a").forEach((a) => a.addEventListener("pointerenter", () => moveTo(a)));
    list.addEventListener("pointerleave", () => moveTo(active));
    addEventListener("resize", () => moveTo(active, true));
    document.fonts?.ready.then(() => moveTo(active, true));
    moveTo(active, true);
  }

  // ── Dock-style scroll ruler ───────────────────────────────
  function initRuler() {
    const ticks = 48;
    const ruler = document.createElement("div");
    ruler.className = "ruler";
    ruler.setAttribute("aria-hidden", "true");
    ruler.innerHTML = Array.from({ length: ticks }, () => "<i></i>").join("");
    document.body.appendChild(ruler);
    const items = [...ruler.children];
    onScroll.push(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const pos = (max > 0 ? scrollY / max : 0) * (ticks - 1);
      items.forEach((t, i) => {
        const d = Math.abs(i - pos);
        const k = clamp(1 - d / 4);
        t.style.width = 6 + k * k * 16 + "px";
        t.style.opacity = 0.3 + k * 0.7;
        t.classList.toggle("cur", d < 0.5);
      });
    });
    request();
  }

  // ── Floating card cloud (home) ────────────────────────────
  function initCloud() {
    const sec = document.getElementById("cloud");
    if (!sec) return;
    const stage = sec.querySelector(".cloud-stage");
    const title = sec.querySelector(".cloud-title");
    const cfg = window.SITE_CONFIG || {};
    const images = (cfg.cloudImages || []).filter(Boolean);
    const kinds = ["bars", "agent", "nodes", "layers", "flow", "sync"];
    const labels = ["Power BI", "Agente IA", "Docker · Azure", "Fabric", "Power Apps", "CRM ↔ ERP", "SQL Server", "API", "Power Automate", "ERP", "Copilot", "Excel avanzado"];
    const N = 12;
    // Fixed pseudo-random layout so every visit looks the same.
    let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const cards = Array.from({ length: N }, (_, i) => {
      const el = document.createElement("div");
      el.className = "cloud-card" + (i === 0 ? " hero-card" : "") + (i % 4 === 1 ? " dark" : "") + (i % 5 === 3 ? " blue" : "");
      const img = images[i % (images.length || 1)];
      el.innerHTML = img
        ? `<img src="${img}" alt="" loading="lazy" />`
        : (i % 3 === 2
            ? `<div class="cloud-label"><small>${String(i + 1).padStart(2, "0")}</small>${labels[i]}</div>`
            : window.App.visual(kinds[i % kinds.length]));
      stage.appendChild(el);
      const ang = (i / N) * Math.PI * 2 - Math.PI / 2;
      return {
        el,
        // scattered position (vw / vh from center), depth 0..1
        sx: (rnd() - 0.5) * 120, sy: (rnd() - 0.5) * 95, depth: rnd(),
        // ring position
        ang, rot: (rnd() - 0.5) * 10,
      };
    });
    // Hero card always starts near the center-front.
    Object.assign(cards[0], { sx: 4, sy: 6, depth: 0.95 });

    onScroll.push(() => {
      const r = sec.getBoundingClientRect();
      const total = sec.offsetHeight - innerHeight;
      const p = reduce ? 1 : clamp(-r.top / total);
      const vw = innerWidth / 100, vh = innerHeight / 100;
      const ringR = Math.min(innerWidth, innerHeight) * 0.26;
      const a = easeInOut(clamp(p / 0.45));          // scattered → ring
      const b = easeInOut(clamp((p - 0.45) / 0.25)); // ring tightens
      const c = easeInOut(clamp((p - 0.7) / 0.3));   // hero grows, others fade
      title.style.opacity = 1 - clamp(p / 0.25);
      title.style.transform = `translateY(${-p * 80}px)`;
      cards.forEach((k, i) => {
        const sx = k.sx * vw, sy = k.sy * vh;
        const rr = ringR * (1 - b * 0.35);
        const rx = Math.cos(k.ang + p * 0.6) * rr, ry = Math.sin(k.ang + p * 0.6) * rr;
        let x = lerp(sx, rx, a), y = lerp(sy, ry, a);
        let s = lerp(0.55 + k.depth * 0.75, 0.42 - b * 0.08, a);
        let blur = lerp((1 - k.depth) * 7, 0, a);
        let op = lerp(0.35 + k.depth * 0.65, 1, a);
        let rot = lerp(k.rot, 0, a);
        if (i === 0) {
          x = lerp(x, 0, c); y = lerp(y, 0, c); s = lerp(s, 1.7, c); blur = 0; op = 1;
        } else {
          op *= 1 - c; s *= 1 - c * 0.4;
          x = lerp(x, x * 1.6, c); y = lerp(y, y * 1.6, c);
        }
        k.el.style.transform = `translate(-50%, -50%) translate(${x}px, ${y}px) scale(${s}) rotate(${rot}deg)`;
        k.el.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "none";
        k.el.style.opacity = op.toFixed(3);
        k.el.style.zIndex = i === 0 ? 20 : Math.round(k.depth * 10);
      });
    });
    request();
  }

  // ── Public API ────────────────────────────────────────────
  function refresh(root = document) {
    initSplit(root);
    initScrub(root);
    initCount(root);
    root.querySelectorAll(".blur-in:not(.in)").forEach((el) => (revealIO ? revealIO.observe(el) : el.classList.add("in")));
    request();
  }
  window.Motion = { refresh, onScroll, request };

  initNavIndicator();
  initRuler();
  initCloud();
  refresh();
})();
