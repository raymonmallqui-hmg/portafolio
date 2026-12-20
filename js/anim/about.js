// ─────────────────────────────────────────────────────────────
// Sobre mí (index.html)
//  1. Imágenes rotativas: bucle por tiempo en 4 fases
//     anillo → pila → imagen única → pila → anillo → deriva con foco → …
//  2. Álbum de fotos: parallax en 3 capas guiado por el scroll; al final
//     una foto crece hasta su lugar junto al texto.
// Detalle de cada fase: docs/ANIMACIONES-REFERENCIA.md, sección 1.
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";
  if (!window.gsap || !window.ScrollTrigger) return;
  const { reduce } = window.Anim;

  // ── 1. Imágenes rotativas ────────────────────────────────
  const rotator = document.getElementById("rotator");
  if (rotator) {
    const stage = rotator.querySelector(".rotator-stage");
    const items = gsap.utils.toArray(".rot-item", rotator);
    const N = items.length;
    const RING = Math.min(8, N);
    const DRIFT_STEPS = 10;
    const rand = gsap.utils.random;
    let hero = 0; // índice de la imagen que ocupa el centro
    let next = 0; // siguiente imagen que entra en la deriva

    gsap.set(items, { xPercent: -50, yPercent: -50, x: 0, y: 0, scale: 0.3, autoAlpha: 0, "--blur": "0px" });

    const size = () => {
      const W = stage.clientWidth, H = stage.clientHeight, w = items[0].offsetWidth;
      return { W, H, w, R: Math.min(W, H) * 0.3, sThumb: Math.min(0.32, 150 / w) };
    };
    const ringMembers = () => Array.from({ length: RING }, (_, i) => items[(hero + i) % N]);

    // Fase A: anillo que gira en sentido horario y se abre.
    function ring() {
      const { R, sThumb } = size();
      const members = ringMembers();
      const others = items.filter((el) => !members.includes(el));
      const proxy = { r: 0.45, rot: -0.45 };
      const place = () => members.forEach((el, i) => {
        const a = (i / RING) * Math.PI * 2 - Math.PI / 2 + proxy.rot;
        gsap.set(el, { x: Math.cos(a) * R * proxy.r, y: Math.sin(a) * R * proxy.r });
      });
      const tl = gsap.timeline({ paused: true });
      tl.to(others, { autoAlpha: 0, scale: 0.25, "--blur": "8px", duration: 0.5, ease: "power2.in" }, 0);
      members.forEach((el, i) => {
        const a = (i / RING) * Math.PI * 2 - Math.PI / 2 + proxy.rot;
        tl.to(el, {
          x: Math.cos(a) * R * proxy.r, y: Math.sin(a) * R * proxy.r, scale: sThumb, rotation: 0,
          autoAlpha: 1, "--blur": "0px", zIndex: 4, duration: 0.55, ease: "power3.inOut",
        }, i * 0.02);
      });
      tl.to(proxy, { r: 1, rot: 0, duration: 1.0, ease: "power2.out", onUpdate: place }, 0.6);
      return tl;
    }

    // Fase B: las miniaturas se juntan al centro como un mazo y la principal crece.
    function stack() {
      const { sThumb } = size();
      const members = ringMembers();
      const tl = gsap.timeline({ paused: true });
      members.forEach((el, i) => {
        tl.to(el, {
          x: rand(-10, 10), y: rand(-10, 10), rotation: rand(-3, 3), scale: sThumb * 1.5,
          zIndex: i === 0 ? 10 : 4, duration: 0.45, ease: "power3.in",
        }, i * 0.015);
      });
      tl.to(members[0], { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.55, ease: "power3.out" }, ">-0.05");
      tl.to(members.slice(1), { autoAlpha: 0, duration: 0.2 }, "<0.3");
      return tl;
    }

    // Fase C: una sola imagen nítida que "respira".
    function single() {
      const tl = gsap.timeline({ paused: true });
      tl.to(items[hero], { scale: 1.015, duration: 0.75, yoyo: true, repeat: 1, ease: "sine.inOut" });
      return tl;
    }

    // Vuelve a formar la pila bajo la imagen principal.
    function restack() {
      const { sThumb } = size();
      const members = ringMembers();
      const tl = gsap.timeline({ paused: true });
      members.slice(1).forEach((el) => {
        gsap.set(el, { x: rand(-10, 10), y: rand(-10, 10), rotation: rand(-3, 3), scale: sThumb * 1.5 });
      });
      tl.to(members.slice(1), { autoAlpha: 1, duration: 0.15 }, 0);
      tl.to(members[0], { scale: sThumb * 1.5, rotation: rand(-3, 3), duration: 0.45, ease: "power3.in" }, 0);
      return tl;
    }

    // Fase D: 3 imágenes; la del centro nítida, las laterales desenfocadas.
    // Cada paso avanza de derecha a izquierda.
    function drift() {
      const { W, H, R } = size();
      const jit = () => rand(-0.04, 0.04) * H;
      const slot = {
        enter: () => ({ x: W * 0.62, y: -0.02 * H + jit(), scale: 0.6, "--blur": "14px", autoAlpha: 0, zIndex: 2 }),
        right: () => ({ x: W * 0.34, y: 0.1 * H + jit(), scale: 0.68, "--blur": "10px", autoAlpha: 1, zIndex: 3 }),
        center: () => ({ x: 0, y: -0.04 * H, scale: 0.9, "--blur": "0px", autoAlpha: 1, zIndex: 5, rotation: 0 }),
        left: () => ({ x: -W * 0.34, y: 0.14 * H + jit(), scale: 0.66, "--blur": "10px", autoAlpha: 1, zIndex: 3 }),
        exit: () => ({ x: -W * 0.6, y: 0.34 * H, scale: 0.58, "--blur": "14px", autoAlpha: 0, zIndex: 2 }),
      };
      const ease = "power2.inOut", d = 0.9, gap = 1.3;
      const members = ringMembers();
      let q = [members[RING - 1], members[0], members[1]]; // izquierda, centro, derecha
      next = (hero + 2) % N;
      const tl = gsap.timeline({ paused: true });
      // Del anillo a la deriva: las demás salen hacia afuera desenfocadas.
      members.filter((el) => !q.includes(el)).forEach((el) => {
        const x = gsap.getProperty(el, "x"), y = gsap.getProperty(el, "y");
        tl.to(el, { x: x * 1.8, y: y * 1.8, "--blur": "12px", autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 0);
      });
      tl.to(q[0], { ...slot.left(), rotation: 0, duration: d, ease }, 0.1);
      tl.to(q[1], { ...slot.center(), duration: d, ease }, 0.1);
      tl.to(q[2], { ...slot.right(), rotation: 0, duration: d, ease }, 0.1);
      for (let s = 1; s <= DRIFT_STEPS; s++) {
        const t = 0.1 + s * gap;
        next = (next + 1) % N;
        while (q.includes(items[next])) next = (next + 1) % N;
        const incoming = items[next];
        tl.set(incoming, { ...slot.enter(), rotation: 0 }, t - 0.01);
        tl.to(q[0], { ...slot.exit(), duration: d, ease }, t);
        tl.to(q[1], { ...slot.left(), duration: d, ease }, t);
        tl.to(q[2], { ...slot.center(), duration: d, ease }, t);
        tl.to(incoming, { ...slot.right(), duration: d, ease }, t);
        q = [q[1], q[2], incoming];
      }
      tl.call(() => { hero = items.indexOf(q[1]); });
      tl.to({}, { duration: 0.5 });
      return tl;
    }

    if (reduce) {
      // Sin movimiento: la composición final de la deriva, estática.
      const { W, H } = size();
      gsap.set(items, { autoAlpha: 0 });
      gsap.set(items[0], { autoAlpha: 1, x: 0, y: -0.04 * H, scale: 0.9, zIndex: 5 });
      gsap.set(items[1], { autoAlpha: 1, x: -W * 0.34, y: 0.14 * H, scale: 0.66, "--blur": "10px" });
      gsap.set(items[2], { autoAlpha: 1, x: W * 0.34, y: 0.1 * H, scale: 0.68, "--blur": "10px" });
    } else {
      const phases = [ring, stack, single, restack, ring, drift];
      let idx = 0, current = null, active = false;
      const go = () => {
        current = phases[idx]();
        idx = (idx + 1) % phases.length;
        current.eventCallback("onComplete", go);
        if (active) current.play();
      };
      // Solo se mueve mientras la sección está en pantalla.
      ScrollTrigger.create({
        trigger: rotator, start: "top bottom", end: "bottom top",
        onToggle: (self) => {
          active = self.isActive;
          if (!current) go();
          active ? current.play() : current.pause();
        },
      });
    }
  }

  // ── 2. Álbum de fotos ────────────────────────────────────
  const album = document.getElementById("album");
  if (album && !reduce) {
    const speed = { far: 0.35, mid: 0.8, near: 1.3 };
    gsap.utils.toArray(".album-item", album).forEach((el) => {
      const k = speed[["far", "mid", "near"].find((c) => el.classList.contains(c))] || 1;
      gsap.set(el, { xPercent: -50 });
      gsap.fromTo(el, { y: () => innerHeight * 0.45 * k }, {
        y: () => -innerHeight * 0.45 * k, ease: "none",
        scrollTrigger: { trigger: album, start: "top bottom", end: "bottom top", scrub: true, invalidateOnRefresh: true },
      });
    });

    // La foto principal sale del álbum: empieza pequeña arriba a la derecha y crece hasta su lugar.
    const thesis = document.getElementById("thesis-visual");
    if (thesis) {
      gsap.fromTo(thesis, { scale: 0.38, xPercent: 55, yPercent: -75 }, {
        scale: 1, xPercent: 0, yPercent: 0, ease: "power1.out",
        scrollTrigger: { trigger: thesis, start: "top bottom", end: "top 30%", scrub: 0.6 },
      });
    }
  }
})();
