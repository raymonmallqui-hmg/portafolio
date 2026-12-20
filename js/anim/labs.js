// ─────────────────────────────────────────────────────────────
// Labs (labs.html): lienzo infinito que se arrastra.
//  · ~80 cuadros en 3 capas (lejana, media, cercana) con parallax.
//  · Arrastre con inercia (Draggable + InertiaPlugin), rueda del mouse
//    o trackpad. Sin bordes: lo que sale por un lado entra por el otro.
//  · Hover: el cuadro crece y pasa al frente (CSS).
//  · Clic: el cuadro crece hasta el centro (FLIP) y el fondo se desenfoca.
// Imágenes: SITE_CONFIG.labsImages en js/config.js (en orden: primero los
// cuadros cercanos, luego los medios; si hay menos que cuadros, se repiten).
// Sin imágenes se ve el marco vacío.
// Detalle de la referencia: docs/ANIMACIONES-REFERENCIA.md, sección 4.
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";
  const stage = document.getElementById("labs");
  const world = document.getElementById("labs-world");
  if (!stage || !world || !window.gsap) return;
  const { reduce, esc, hydrate } = window.Anim;
  const images = (window.SITE_CONFIG && window.SITE_CONFIG.labsImages) || [];

  // Capas: cantidad, ancho mínimo y máximo (px) y velocidad al arrastrar.
  const LAYERS = {
    far: { n: 40, min: 60, max: 110, speed: 0.5, z: 1 },
    mid: { n: 30, min: 120, max: 220, speed: 1, z: 2 },
    near: { n: 10, min: 260, max: 400, speed: 1.3, z: 3 },
  };
  const TINTS = [["#f1eff5", "#dcd9e4"], ["#f4ece9", "#e3d2cc"], ["#ece9f6", "#d3cdea"], ["#f3e9f0", "#e2cfdd"], ["#e9ecf3", "#cfd5e3"]];
  const RATIOS = [[4, 3], [3, 4], [1, 1], [16, 10], [4, 5], [3, 2]];

  // Aleatorio con semilla: el lienzo es igual en cada visita.
  let seed = 7;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // ── Crear los cuadros ───────────────────────────────────
  const cards = [];
  let imgIndex = 0, num = 0;
  ["near", "mid", "far"].forEach((layer) => {
    const L = LAYERS[layer];
    for (let i = 0; i < L.n; i++) {
      const [rw, rh] = RATIOS[Math.floor(rnd() * RATIOS.length)];
      const card = { layer, speed: L.speed, size: L.min + rnd() * (L.max - L.min), ar: rw / rh, u: 0, v: 0 };
      if (layer === "far") {
        card.el = document.createElement("div");
        card.el.className = "lab-card far";
        card.el.setAttribute("aria-hidden", "true");
        card.el.innerHTML = `<span class="ph no-sheen" style="--ar: ${rw}/${rh}"></span>`;
      } else {
        num += 1;
        const label = "Experimento " + String(num).padStart(2, "0");
        // Si hay menos imágenes que cuadros, se repiten en orden.
        const src = images.length ? images[imgIndex++ % images.length] : "";
        card.el = document.createElement("button");
        card.el.type = "button";
        card.el.className = "lab-card " + layer;
        card.el.setAttribute("aria-label", label + ": ampliar");
        card.el.innerHTML = `<span class="ph" data-src="${esc(src)}" style="--ar: ${rw}/${rh}"><span class="ph-label">${esc(label)}</span></span>`;
      }
      card.el.style.zIndex = L.z;
      // Tono del marco: varía entre cuadros (en el resto del sitio lo hace :nth-child).
      if (layer !== "far") {
        const [t1, t2] = TINTS[Math.floor(rnd() * TINTS.length)];
        card.el.firstElementChild.style.cssText += `;--t1:${t1};--t2:${t2}`;
      }
      cards.push(card);
    }
  });
  // Se agregan de lejos a cerca para que el orden del DOM coincida con la profundidad.
  cards.slice().reverse().forEach((c) => world.appendChild(c.el));
  hydrate(world);

  // Posición base de cada cuadro: rejilla con variación, por capa, dentro de
  // un "mosaico" que se repite. u y v van de 0 a 1 dentro de su celda.
  Object.keys(LAYERS).forEach((layer) => {
    const list = cards.filter((c) => c.layer === layer);
    const cols = Math.ceil(Math.sqrt(list.length * 1.6));
    const rows = Math.ceil(list.length / cols);
    const cells = Array.from({ length: cols * rows }, (_, i) => i).sort(() => rnd() - 0.5);
    list.forEach((c, i) => {
      const cell = cells[i];
      c.col = (cell % cols) / cols;
      c.row = Math.floor(cell / cols) / rows;
      c.cw = 1 / cols;
      c.rh = 1 / rows;
      c.u = rnd();
      c.v = rnd();
    });
  });

  // ── Medidas y dibujo ────────────────────────────────────
  let TW = 0, TH = 0, PAD = 0;
  const layout = () => {
    const vw = stage.clientWidth, vh = stage.clientHeight;
    const k = gsap.utils.clamp(0.55, 1, vw / 1280);
    PAD = LAYERS.near.max * k + 40;
    TW = Math.max(vw + PAD + 80, vw * 2);
    TH = Math.max(vh + PAD + 80, vh * 2);
    cards.forEach((c) => {
      c.w = c.size * k;
      c.h = c.w / c.ar;
      c.el.style.width = c.w + "px";
      c.bx = (c.col + c.u * c.cw) * TW - c.w * c.u;
      c.by = (c.row + c.v * c.rh) * TH - c.h * c.v;
    });
  };

  const proxy = document.createElement("div");
  const cam = () => ({ x: gsap.getProperty(proxy, "x"), y: gsap.getProperty(proxy, "y") });
  const render = () => {
    const { x, y } = cam();
    const wx = gsap.utils.wrap(-PAD, TW - PAD);
    const wy = gsap.utils.wrap(-PAD, TH - PAD);
    for (const c of cards) {
      c.sx = wx(c.bx + x * c.speed);
      c.sy = wy(c.by + y * c.speed);
      c.el.style.transform = `translate3d(${c.sx.toFixed(1)}px, ${c.sy.toFixed(1)}px, 0)`;
    }
  };
  layout();
  // Arranca un poco desplazado para que el centro no quede vacío.
  gsap.set(proxy, { x: -TW * 0.12, y: -TH * 0.1 });
  render();

  // ── Entrada escalonada desde el centro ──────────────────
  if (!reduce) {
    const cx = stage.clientWidth / 2, cy = stage.clientHeight / 2;
    const phs = cards.map((c) => c.el.firstElementChild);
    phs.forEach((p) => (p.style.transition = "none"));
    gsap.fromTo(phs, { opacity: 0, scale: 0.9 }, {
      opacity: 1, scale: 1, duration: 0.8, ease: "power3.out", delay: 0.35,
      stagger: (i) => Math.hypot(cards[i].sx + cards[i].w / 2 - cx, cards[i].sy + cards[i].h / 2 - cy) / 2600,
      onComplete: () => gsap.set(phs, { clearProps: "opacity,transform,transition" }),
    });
  }

  // ── Arrastre, inercia y rueda ───────────────────────────
  const hint = document.getElementById("labs-hint");
  const hideHint = () => hint && hint.classList.add("hide");
  let lastDrag = 0;
  const drag = window.Draggable ? Draggable.create(proxy, {
    type: "x,y",
    trigger: stage,
    inertia: !reduce && !!window.InertiaPlugin,
    minDuration: 0.3,
    maxDuration: 1.1,
    dragClickables: true,
    clickableTest: () => false,
    allowContextMenu: true,
    onPress() { stage.classList.add("dragging"); },
    onRelease() { stage.classList.remove("dragging"); },
    onDragStart: hideHint,
    onDrag: render,
    onDragEnd() { lastDrag = Date.now(); },
    onThrowUpdate: render,
  })[0] : null;

  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (modalOpen) return;
    hideHint();
    const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
    const dy = e.shiftKey && !e.deltaX ? 0 : e.deltaY;
    gsap.to(proxy, {
      x: "-=" + dx, y: "-=" + dy, duration: reduce ? 0 : 0.6, ease: "power3.out", overwrite: "auto",
      onUpdate() { render(); drag && drag.update(); },
    });
  }, { passive: false });

  // Teclado: flechas para moverse cuando el foco está en el lienzo.
  stage.addEventListener("keydown", (e) => {
    const step = e.shiftKey ? 320 : 120;
    const map = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
    if (!map[e.key] || modalOpen) return;
    e.preventDefault();
    gsap.to(proxy, { x: "+=" + map[e.key][0], y: "+=" + map[e.key][1], duration: reduce ? 0 : 0.5, ease: "power2.out", onUpdate() { render(); drag && drag.update(); } });
  });
  // Al recorrer los cuadros con Tab, el lienzo se mueve para mostrar el enfocado.
  world.addEventListener("focusin", (e) => {
    const c = cards.find((x) => x.el === e.target);
    if (!c) return;
    const vw = stage.clientWidth, vh = stage.clientHeight;
    if (c.sx >= 0 && c.sy >= 0 && c.sx + c.w <= vw && c.sy + c.h <= vh) return;
    stage.scrollLeft = stage.scrollTop = 0;
    const dx = (vw / 2 - (c.sx + c.w / 2)) / c.speed, dy = (vh / 2 - (c.sy + c.h / 2)) / c.speed;
    gsap.to(proxy, { x: "+=" + dx, y: "+=" + dy, duration: reduce ? 0 : 0.6, ease: "power2.out", onUpdate() { render(); drag && drag.update(); } });
  });

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { layout(); render(); }, 120);
  });

  // ── Modal con zoom (FLIP) ───────────────────────────────
  const modal = document.getElementById("labs-modal");
  const box = document.getElementById("labs-modal-box");
  const closeBtn = document.getElementById("labs-close");
  const backdrop = modal.querySelector(".labs-modal-backdrop");
  let modalOpen = false, current = null;

  // Escala y posición que llevan la caja (en su tamaño final) al rectángulo r.
  const fromRect = (r, dst) => ({ x: r.left - dst.left, y: r.top - dst.top, scale: r.width / dst.width });

  const open = (card) => {
    if (modalOpen) return;
    modalOpen = true;
    current = card;
    if (drag) drag.disable();
    const ph = card.el.firstElementChild;
    const r = ph.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    let w = Math.min(vw * 0.75, 1100), h = w / card.ar;
    if (h > vh * 0.78) { h = vh * 0.78; w = h * card.ar; }
    const dst = { left: (vw - w) / 2, top: (vh - h) / 2, width: w, height: h };
    box.innerHTML = "";
    const big = ph.cloneNode(true);
    big.style.transition = "none";
    big.style.transform = "none";
    box.appendChild(big);
    gsap.set(box, { left: dst.left, top: dst.top, width: w, height: h });
    card.el.style.visibility = "hidden";
    modal.classList.add("open");
    stage.setAttribute("aria-hidden", "true");
    const d = reduce ? 0 : 0.55;
    gsap.fromTo(box, fromRect(r, dst), { x: 0, y: 0, scale: 1, duration: d, ease: "power3.inOut" });
    gsap.to(backdrop, { opacity: 1, duration: d });
    gsap.to(closeBtn, { opacity: 1, duration: d * 0.6, delay: d * 0.5 });
    closeBtn.focus({ preventScroll: true });
  };

  const close = () => {
    if (!modalOpen || !current) return;
    const card = current;
    const r = card.el.firstElementChild.getBoundingClientRect();
    const dst = { left: gsap.getProperty(box, "left"), top: gsap.getProperty(box, "top"), width: box.offsetWidth };
    const d = reduce ? 0 : 0.5;
    gsap.to(closeBtn, { opacity: 0, duration: 0.15 });
    gsap.to(backdrop, { opacity: 0, duration: d });
    gsap.to(box, {
      ...fromRect(r, dst), duration: d, ease: "power3.inOut",
      onComplete() {
        card.el.style.visibility = "";
        modal.classList.remove("open");
        stage.removeAttribute("aria-hidden");
        gsap.set(box, { clearProps: "transform" });
        box.innerHTML = "";
        modalOpen = false;
        current = null;
        if (drag) drag.enable();
        card.el.focus({ preventScroll: true });
      },
    });
  };

  world.addEventListener("click", (e) => {
    const el = e.target.closest(".lab-card.mid, .lab-card.near");
    if (!el || Date.now() - lastDrag < 80 || (drag && drag.isThrowing)) return;
    const card = cards.find((c) => c.el === el);
    if (card) open(card);
  });
  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (!modalOpen) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    // El único control del diálogo es el botón Cerrar: el foco se queda ahí.
    if (e.key === "Tab") { e.preventDefault(); closeBtn.focus(); }
  });
})();
