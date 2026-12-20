// ─────────────────────────────────────────────────────────────
// Proyectos: página de detalle (proyecto.html)
//  · La imagen principal crece de 0,92 a 1 al entrar con el scroll.
//  · Los bloques de texto y las capturas suben suavemente.
//  · Comparador antes/después: se arrastra el asa (o se usan las flechas).
// La transición tarjeta → detalle está en js/motion.js y css/anim.css.
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";

  function initCompare(el) {
    const handle = el.querySelector(".compare-handle");
    let pos = 50;
    const set = (v) => {
      pos = Math.max(0, Math.min(100, v));
      el.style.setProperty("--pos", pos + "%");
      handle.setAttribute("aria-valuenow", String(Math.round(pos)));
    };
    const fromEvent = (e) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    let dragging = false;
    handle.addEventListener("pointerdown", (e) => { dragging = true; handle.setPointerCapture(e.pointerId); e.preventDefault(); });
    handle.addEventListener("pointermove", (e) => { if (dragging) fromEvent(e); });
    handle.addEventListener("pointerup", () => { dragging = false; });
    handle.addEventListener("pointercancel", () => { dragging = false; });
    // Clic en cualquier punto de la imagen también mueve la división.
    el.addEventListener("click", (e) => { if (e.target !== handle) fromEvent(e); });
    handle.addEventListener("keydown", (e) => {
      const step = e.shiftKey ? 10 : 2;
      if (e.key === "ArrowLeft") { set(pos - step); e.preventDefault(); }
      if (e.key === "ArrowRight") { set(pos + step); e.preventDefault(); }
      if (e.key === "Home") { set(0); e.preventDefault(); }
      if (e.key === "End") { set(100); e.preventDefault(); }
    });
    set(50);
    // Pequeña demostración al aparecer: la división se mueve sola una vez.
    if (window.gsap && window.ScrollTrigger && !window.Anim.reduce) {
      const proxy = { v: 50 };
      gsap.timeline({ scrollTrigger: { trigger: el, start: "top 70%", once: true } })
        .to(proxy, { v: 30, duration: 0.7, ease: "power2.inOut", onUpdate: () => !dragging && set(proxy.v) })
        .to(proxy, { v: 50, duration: 0.8, ease: "power2.inOut", onUpdate: () => !dragging && set(proxy.v) });
    }
  }

  function initDetail(root) {
    root.querySelectorAll("[data-compare]").forEach(initCompare);
    if (!window.gsap || !window.ScrollTrigger || window.Anim.reduce) return;
    const hero = root.querySelector("#case-hero");
    if (hero) {
      gsap.fromTo(hero, { scale: 0.92 }, {
        scale: 1, ease: "none",
        scrollTrigger: { trigger: hero, start: "top bottom", end: "top 25%", scrub: 0.5 },
      });
    }
    root.querySelectorAll(".cs-block").forEach((el) => {
      gsap.fromTo(el, { y: 60, opacity: 0, filter: "blur(10px)" }, {
        y: 0, opacity: 1, filter: "blur(0px)", duration: 1, ease: "power3.out", clearProps: "filter",
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
    });
  }

  window.AnimCases = { initDetail };
})();
