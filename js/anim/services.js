// ─────────────────────────────────────────────────────────────
// Servicios (servicios.html)
//  1. Línea de tiempo: la sección se fija en pantalla; las órbitas se
//     aplanan en una línea ondulada que avanza en horizontal con el scroll
//     y marca cada servicio. Al final la línea vuelve a ser órbitas con un
//     mensaje y un botón.
//  2. Estrategia / Diseño / Desarrollo: tarjetas que entran desenfocadas y
//     un objeto de relleno en movimiento continuo (cubo, cápsulas, bandeja).
// Datos editables: window.TIMELINE y window.SERVICE_GROUPS en js/catalog.js.
// Detalle de la referencia: docs/ANIMACIONES-REFERENCIA.md, sección 3.
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger) return;
  const { reduce, esc, hydrate } = window.Anim;
  const NS = "http://www.w3.org/2000/svg";
  // El scroll suave del navegador interfiere con las secciones fijadas.
  document.documentElement.style.scrollBehavior = "auto";

  // ── 1. Línea de tiempo ──────────────────────────────────
  const sec = document.getElementById("tl");
  if (sec) {
    const pin = sec.querySelector(".tl-pin");
    const track = sec.querySelector(".tl-track");
    const lineSvg = sec.querySelector(".tl-line");
    const orbitsSvg = sec.querySelector(".tl-orbits");
    const list = sec.querySelector(".tl-nodes");
    const data = window.TIMELINE || [];
    list.innerHTML = data.map((n) => `<li class="tl-node">
        <span class="dot" aria-hidden="true"></span><span class="seg" aria-hidden="true"></span>
        <h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>
      </li>`).join("");
    const nodes = [...list.children];

    const gradient = (id, w, x0 = 0) => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="0" x2="${x0 + w}" y2="0">
        <stop offset="0" stop-color="#e04bb5"/><stop offset=".35" stop-color="#f29a73"/>
        <stop offset=".7" stop-color="#a887f0"/><stop offset="1" stop-color="#3d5be0"/></linearGradient></defs>`;

    gsap.matchMedia().add({
      full: "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
      simple: "(max-width: 760px), (prefers-reduced-motion: reduce)",
    }, (ctx) => {
      if (ctx.conditions.simple) {
        sec.classList.add("static");
        return () => sec.classList.remove("static");
      }

      const W = pin.clientWidth, H = pin.clientHeight;
      const lineY = H * 0.52;
      const gap = gsap.utils.clamp(300, 420, W * 0.26);
      const xs = nodes.map((_, i) => W * 0.6 + i * gap);
      const trackW = xs[xs.length - 1] + W * 0.8;
      const distance = trackW - W;
      const wave = (x, ph) => lineY + 16 * Math.sin(x / 900 * Math.PI * 2 + ph) + 7 * Math.sin(x / 340 * Math.PI * 2 - ph * 1.6);

      // Línea larga dentro de la pista que se desplaza.
      lineSvg.setAttribute("width", trackW);
      lineSvg.setAttribute("height", H);
      lineSvg.innerHTML = gradient("tl-grad", trackW) + `<path fill="none" stroke="url(#tl-grad)" stroke-width="1.6" stroke-linecap="round"/>`;
      const path = lineSvg.querySelector("path");
      track.style.width = trackW + "px";

      // Órbitas fijas al centro de la pantalla.
      orbitsSvg.setAttribute("width", W);
      orbitsSvg.setAttribute("height", H);
      // Las elipses están centradas en (0,0) dentro de un grupo trasladado,
      // así giran sobre su propio centro sin depender de getBBox.
      orbitsSvg.innerHTML = gradient("tl-orb", W, -W / 2) + `<g transform="translate(${W / 2} ${lineY})">` + [0, 1, 2].map(() =>
        `<ellipse cx="0" cy="0" rx="${W * 0.44}" ry="0" stroke="url(#tl-orb)"/>`).join("") + "</g>";
      const ellipses = [...orbitsSvg.querySelectorAll("ellipse")];
      // GSAP anima estos objetos y update() los escribe en el SVG.
      const orb = [0, 1, 2].map(() => ({ ry: 0, rot: 0, o: 1 }));
      const end = sec.querySelector(".tl-end");

      const update = () => {
        const tx = gsap.getProperty(track, "x");
        const ph = tl.progress() * 6;
        let d = "";
        for (let x = 0; x <= trackW; x += 12) d += (x ? "L" : "M") + x + " " + wave(x, ph).toFixed(1);
        path.setAttribute("d", d);
        ellipses.forEach((e, i) => {
          e.setAttribute("ry", Math.max(0, orb[i].ry).toFixed(1));
          e.setAttribute("transform", `rotate(${orb[i].rot.toFixed(2)})`);
          e.style.opacity = orb[i].o;
        });
        let active = -1;
        xs.forEach((x, i) => { if (x + tx < W * 0.68) active = i; });
        nodes.forEach((li, i) => {
          const sx = xs[i] + tx;
          li.style.transform = `translate(${xs[i]}px, ${wave(xs[i], ph)}px)`;
          li.classList.toggle("on", i === active);
          // Los que salen por la izquierda se desvanecen; los que vienen, tenues.
          li.style.opacity = sx < W * 0.04 ? 0 : sx > W * 0.8 ? 0.45 : 1;
        });
      };

      const D = (distance / W) * 1.4; // duración relativa del recorrido
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: update,
        scrollTrigger: {
          trigger: sec, pin, start: "top top", end: () => "+=" + Math.round(distance + H * 1.8),
          scrub: 0.8, invalidateOnRefresh: true,
        },
      });
      // Entrada: las órbitas se aplanan hasta volverse la línea.
      tl.fromTo(orb, { ry: (i) => H * [0.3, 0.22, 0.14][i], rot: (i) => [-14, 20, 6][i] },
        { ry: 0, rot: 0, duration: 1, ease: "power2.inOut" }, 0)
        .fromTo(lineSvg, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.8)
        .fromTo(orbitsSvg, { opacity: 1 }, { opacity: 0, duration: 0.15 }, 0.95)
        .fromTo(list, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.85)
        // Recorrido horizontal por los servicios.
        .fromTo(track, { x: 0 }, { x: -distance, duration: D }, 1)
        // Salida: la línea vuelve a ser dos órbitas con el mensaje al centro.
        .to([lineSvg, list], { opacity: 0, duration: 0.25 }, 1 + D)
        .to(orbitsSvg, { opacity: 1, duration: 0.2 }, 1 + D)
        .to(orb[0], { ry: H * 0.3, rot: -6, duration: 1.1, ease: "power2.inOut" }, 1 + D)
        .to(orb[1], { ry: H * 0.3, rot: -24, duration: 1.1, ease: "power2.inOut" }, 1 + D)
        .to(orb[2], { o: 0, duration: 0.3 }, 1 + D)
        .fromTo(end, { opacity: 0, scale: 0.94 }, { opacity: 1, scale: 1, duration: 0.5 }, 1.6 + D)
        .to({}, { duration: 0.4 });
      update();

      return () => { gsap.set([track, lineSvg, orbitsSvg, end, list, ...nodes], { clearProps: "all" }); };
    });
  }

  // ── 2. Estrategia / Diseño / Desarrollo ────────────────
  const host = document.getElementById("svc-cards");
  if (host) {
    const catalog = window.SERVICE_CATALOG || [];
    const groups = window.SERVICE_GROUPS || [];
    const objects = {
      cube: () => `<div class="obj obj-cube">${Array.from({ length: 8 }, () => `<div class="mini">${"<i></i>".repeat(6)}</div>`).join("")}<span class="core"></span></div>`,
      pill: () => `<div class="obj obj-pill"><span class="cap a"></span><span class="cap b"></span></div>`,
      tray: () => `<div class="obj"><div class="obj-tray"><span class="base"></span><span class="bar"></span><span class="bar"></span><span class="bar"></span></div></div>`,
    };
    let n = 0;
    host.innerHTML = groups.map((g, gi) => `<article class="svc-card ${gi % 2 ? "flip" : ""}">
        <div class="svc-card-text">
          <h3>${esc(g.title)}</h3>
          <p>${esc(g.text)}</p>
          <ul class="svc-items">${(g.items || []).map((code) => {
            const s = catalog.find((x) => x.code === code);
            if (!s) return "";
            n += 1;
            return `<li><button type="button" data-open-service="${esc(code)}" aria-haspopup="dialog">+ ${esc(s.title)} <span>${String(n).padStart(2, "0")}</span></button></li>`;
          }).join("")}</ul>
        </div>
        <figure class="ph svc-card-visual no-sheen" data-src="${esc(g.image || "")}" data-obj="${esc(g.obj)}">
          <div class="obj-wrap">${(objects[g.obj] || objects.cube)()}<span class="obj-shadow"></span></div>
          <span class="ph-label">Imagen o animación</span>
        </figure>
      </article>`).join("");
    hydrate(host);
    window.Motion?.refresh(host);

    host.querySelectorAll(".svc-card").forEach((card) => {
      const fig = card.querySelector(".svc-card-visual");
      const wrap = card.querySelector(".obj-wrap");
      const kind = fig.dataset.obj;
      const loops = [];

      if (kind === "cube") {
        const cube = card.querySelector(".obj-cube");
        const minis = [...cube.querySelectorAll(".mini")];
        const dirs = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => [x, y, z])));
        gsap.set(wrap, { perspective: 800 });
        gsap.set(cube, { rotationX: -22, rotationY: 30 });
        minis.forEach((m, i) => gsap.set(m, { x: dirs[i][0] * 30, y: dirs[i][1] * 30, z: dirs[i][2] * 30 }));
        loops.push(gsap.to(cube, { rotationY: "+=360", duration: 14, repeat: -1, ease: "none", paused: true }));
        // El cubo se desarma y se vuelve a armar.
        const ex = gsap.timeline({ repeat: -1, repeatDelay: 0.6, yoyo: true, paused: true, defaults: { duration: 1.3, ease: "power3.inOut" } });
        minis.forEach((m, i) => ex.to(m, { x: dirs[i][0] * 66, y: dirs[i][1] * 66, z: dirs[i][2] * 66, rotationX: gsap.utils.random(-40, 40), rotationY: gsap.utils.random(-40, 40) }, i * 0.03));
        ex.fromTo(cube.querySelector(".core"), { scale: 0.5 }, { scale: 1.15 }, 0);
        loops.push(ex);
      } else if (kind === "pill") {
        const [a, b] = card.querySelectorAll(".cap");
        gsap.set(a, { rotation: -35, x: -18 });
        gsap.set(b, { rotation: 50, x: 44, y: 30 });
        loops.push(gsap.to(a, { rotation: "+=360", duration: 9, repeat: -1, ease: "none", paused: true }));
        loops.push(gsap.to(b, { rotation: "-=360", duration: 12, repeat: -1, ease: "none", paused: true }));
      } else {
        const tray = card.querySelector(".obj-tray");
        loops.push(gsap.fromTo(tray, { rotationX: 58, rotationZ: 45 }, { rotationZ: 405, duration: 20, repeat: -1, ease: "none", paused: true }));
      }
      // Flotación común y sombra que acompaña.
      const obj = card.querySelector(".obj");
      loops.push(gsap.to(obj, { y: -16, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true }));
      loops.push(gsap.to(card.querySelector(".obj-shadow"), { scaleX: 0.8, opacity: 0.7, duration: 2.2, repeat: -1, yoyo: true, ease: "sine.inOut", paused: true }));

      if (reduce) return;
      // Solo se animan mientras la tarjeta está en pantalla.
      ScrollTrigger.create({
        trigger: card, start: "top bottom", end: "bottom top",
        onToggle: (self) => loops.forEach((l) => (self.isActive ? l.play() : l.pause())),
      });
      // Entrada: sube desenfocada y un poco más pequeña, y se enfoca.
      gsap.fromTo(card, { y: 90, scale: 0.94, filter: "blur(12px)", opacity: 0.4 }, {
        y: 0, scale: 1, filter: "blur(0px)", opacity: 1, ease: "none",
        scrollTrigger: { trigger: card, start: "top 98%", end: "top 55%", scrub: 0.6 },
      });
      // El objeto se desplaza un poco con el scroll (parallax).
      gsap.fromTo(wrap, { y: 40 }, { y: -40, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }
})();
