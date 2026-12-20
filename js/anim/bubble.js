// ─────────────────────────────────────────────────────────────
// Efecto burbuja sobre la marca gigante del pie de página.
// Al pasar el mouse, una burbuja sigue al cursor y deforma las letras
// como una gota de agua (filtro SVG feDisplacementMap). GSAP suaviza
// el movimiento y la aparición; sin GSAP usa una interpolación simple.
// No se activa en pantallas táctiles ni con "reducir movimiento".
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";
  const wrap = document.getElementById("watermark");
  if (!wrap) return;
  if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const svg = wrap.querySelector("svg");
  const img = svg.querySelector("#wm-map");
  const disp = svg.querySelector("#wm-disp");
  const ring = svg.querySelector("#wm-ring");
  const R = 125; // radio de la burbuja en unidades del SVG (el texto mide 1600 de ancho)

  // Mapa de desplazamiento: dentro del círculo, cada punto toma el color de un
  // punto más cercano al centro (r² en vez de r) → efecto lupa / gota.
  const N = 160;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  const data = ctx.createImageData(N, N);
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const nx = (x + 0.5) / (N / 2) - 1, ny = (y + 0.5) / (N / 2) - 1;
      const r = Math.hypot(nx, ny);
      let dx = 0, dy = 0;
      if (r < 1 && r > 0) {
        const o = -r * (1 - r) * Math.pow(1 - r, 0.35); // cuánto se acerca al centro
        dx = o * (nx / r); dy = o * (ny / r);
      }
      const i = (y * N + x) * 4;
      data.data[i] = Math.round((0.5 + dx) * 255);
      data.data[i + 1] = Math.round((0.5 + dy) * 255);
      data.data[i + 2] = 128;
      data.data[i + 3] = r < 1 ? 255 : 0;
    }
  }
  ctx.putImageData(data, 0, 0);
  const url = cv.toDataURL();
  img.setAttribute("href", url);
  img.setAttributeNS("http://www.w3.org/1999/xlink", "xlink:href", url);
  img.setAttribute("width", 2 * R);
  img.setAttribute("height", 2 * R);

  // Estado animado: posición y fuerza de la burbuja.
  const s = { x: -400, y: -400, k: 0 };
  const draw = () => {
    img.setAttribute("x", (s.x - R).toFixed(1));
    img.setAttribute("y", (s.y - R).toFixed(1));
    disp.setAttribute("scale", (s.k * R * 1.7).toFixed(1));
    ring.setAttribute("cx", s.x.toFixed(1));
    ring.setAttribute("cy", s.y.toFixed(1));
    ring.setAttribute("r", (R * (0.6 + 0.4 * s.k)).toFixed(1));
    ring.style.opacity = (s.k * 0.9).toFixed(2);
  };

  const toUser = (e) => {
    const pt = svg.createSVGPoint();
    pt.x = e.clientX; pt.y = e.clientY;
    return pt.matrixTransform(svg.getScreenCTM().inverse());
  };

  let moveX, moveY, power;
  if (window.gsap) {
    moveX = gsap.quickTo(s, "x", { duration: 0.55, ease: "power3.out", onUpdate: draw });
    moveY = gsap.quickTo(s, "y", { duration: 0.55, ease: "power3.out", onUpdate: draw });
    power = (k) => gsap.to(s, { k, duration: k ? 0.6 : 0.45, ease: k ? "back.out(2)" : "power2.out", overwrite: "auto", onUpdate: draw });
  } else {
    const target = { x: s.x, y: s.y, k: 0 };
    const tick = () => {
      s.x += (target.x - s.x) * 0.18; s.y += (target.y - s.y) * 0.18; s.k += (target.k - s.k) * 0.12;
      draw(); requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    moveX = (v) => (target.x = v); moveY = (v) => (target.y = v); power = (k) => (target.k = k);
  }

  wrap.addEventListener("pointerenter", (e) => {
    const p = toUser(e);
    s.x = p.x; s.y = p.y; // aparece donde entra el cursor
    if (window.gsap) { moveX(p.x, p.x); moveY(p.y, p.y); }
    power(1);
  });
  wrap.addEventListener("pointermove", (e) => { const p = toUser(e); moveX(p.x); moveY(p.y); });
  wrap.addEventListener("pointerleave", () => power(0));
  draw();
})();
