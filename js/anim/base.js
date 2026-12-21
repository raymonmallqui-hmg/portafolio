// ─────────────────────────────────────────────────────────────
// Base compartida de las animaciones con GSAP.
//  · Registra los plugins de GSAP que la página haya cargado.
//  · Cuadros vacíos (.ph): si data-src tiene una ruta, muestra la imagen.
//    <figure class="ph" data-src="assets/foto.jpg" style="--ar: 4/3">…</figure>
// ─────────────────────────────────────────────────────────────
(function () {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (window.App && window.App.safeUrl ? window.App.safeUrl(u) : null);

  if (window.gsap) {
    const plugins = [window.ScrollTrigger, window.Draggable, window.InertiaPlugin].filter(Boolean);
    if (plugins.length) gsap.registerPlugin(...plugins);
  }

  // Inserta la <img> en cada cuadro que tenga data-src.
  function hydrate(root = document) {
    root.querySelectorAll(".ph[data-src]").forEach((el) => {
      const src = (el.dataset.src || "").trim();
      if (!src || el.dataset.loaded === src) return;
      // Acepta rutas del sitio (assets/…) y URLs completas http(s), como las
      // públicas de Supabase Storage. Rechaza javascript:, data:, mailto:, etc.
      const url = safeUrl(src);
      if (!url || !/^https?:/i.test(url)) return;
      el.querySelector(":scope > img")?.remove();
      const img = document.createElement("img");
      img.src = url;
      img.alt = el.dataset.alt || el.querySelector(".ph-label")?.textContent || "";
      img.loading = "lazy";
      img.decoding = "async";
      el.prepend(img);
      el.classList.add("has-img");
      el.dataset.loaded = src;
    });
  }

  // HTML de un cuadro vacío.
  function ph({ label = "", src = "", ar = "", cls = "", attrs = "" } = {}) {
    const style = ar ? ` style="--ar: ${esc(ar)}"` : "";
    return `<figure class="ph ${esc(cls)}" data-src="${esc(src || "")}"${style} ${attrs}>` +
      (label ? `<span class="ph-label">${esc(label)}</span>` : "") + `</figure>`;
  }

  // Texto de relleno: reemplázalo por tu contenido.
  const LOREM = [
    "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus, posuere velit aliquet.",
    "Curabitur blandit tempus porttitor. Nullam quis risus eget urna mollis ornare vel eu leo. Donec ullamcorper nulla non metus auctor fringilla.",
    "Vestibulum id ligula porta felis euismod semper. Maecenas faucibus mollis interdum. Cras mattis consectetur purus sit amet fermentum.",
    "Aenean lacinia bibendum nulla sed consectetur. Etiam porta sem malesuada magna mollis euismod. Sed posuere consectetur est at lobortis.",
  ];

  window.Anim = { reduce, esc, hydrate, ph, LOREM };
  hydrate();
})();
