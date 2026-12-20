// ─────────────────────────────────────────────────────────────
// Servicios (servicios.html)
//  1. Animación con el scroll: cinta 3D (Three.js) que se disuelve en una
//     malla, anillos que se ordenan en dos elipses, zoom a una línea en arco
//     que recorre los servicios y cierre con dos elipses de color.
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

  // ── 1. Cinta 3D → órbitas → línea en arco ─────────────
  // Fases (unidades de la línea de tiempo de GSAP, ligada al scroll):
  //   0.0–2.0  la cinta (Three.js) gira y se disuelve en una malla blanca
  //   1.8–2.9  la malla se borra y aparecen anillos finos grises
  //   2.9–3.7  los anillos se ordenan en dos elipses
  //   3.7–4.4  zoom: la elipse se vuelve una línea en arco
  //   4.4–…    la línea avanza por los servicios (window.TIMELINE)
  //   final    dos elipses de color con un mensaje y un botón
  const sec = document.getElementById("tl");
  if (sec) {
    const pin = sec.querySelector(".tl-pin");
    const canvas = sec.querySelector(".tl-ribbon");
    const orbitsSvg = sec.querySelector(".tl-orbits");
    const lineSvg = sec.querySelector(".tl-line");
    const list = sec.querySelector(".tl-nodes");
    const end = sec.querySelector(".tl-end");
    const data = window.TIMELINE || [];
    list.innerHTML = data.map((n) => `<li class="tl-node">
        <span class="dot" aria-hidden="true"></span>
        <h3>${esc(n.title)}</h3><p>${esc(n.text)}</p>
      </li>`).join("");
    const nodes = [...list.children];
    const lerp = gsap.utils.interpolate;

    // ── Cinta en Three.js (se carga solo en esta página) ──
    const rib = { dis: 0, erase: 0, spin: 0, tilt: 0 };
    let three = null; // { renderer, scene, camera, mesh, uni }
    let glFailed = false;
    const loadRibbon = () => import("https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js").then((T) => {
      const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      const scene = new T.Scene();
      const camera = new T.PerspectiveCamera(32, 1, 0.1, 100);
      camera.position.set(0, 0, 7.4);
      // Banda de Möbius: un giro de media vuelta a lo largo del anillo.
      // Cinta retorcida (bucle infinito): el anillo está acostado (plano XZ)
      // y la cinta da una vuelta completa sobre sí misma. Al frente y atrás
      // queda de canto y se ve el cruce delgado del centro; en los extremos
      // izquierdo y derecho queda de pie y se ve ancha, como en el render.
      const U = 420, V = 36, R = 1.75, w = 0.78;
      const pos = [], uv = [], idx = [];
      for (let j = 0; j <= V; j++) {
        const v = (j / V) * 2 - 1;
        for (let i = 0; i <= U; i++) {
          const u = (i / U) * Math.PI * 2;
          const c = Math.cos(u), s2 = Math.sin(u);
          const rx = Math.sin(u), rz = Math.cos(u); // dirección hacia afuera
          const off = v * w;
          pos.push((R + off * c) * rx, off * s2, (R + off * c) * rz);
          uv.push(i / U, j / V);
        }
      }
      for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) {
        const a = j * (U + 1) + i, b = a + U + 1;
        idx.push(a, b, a + 1, b, b + 1, a + 1);
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
      geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const uni = { uDis: { value: 0 }, uErase: { value: 0 } };
      const mat = new T.ShaderMaterial({
        uniforms: uni, side: T.DoubleSide, transparent: true,
        vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vV; varying vec3 vNo; varying vec3 vR;
          void main(){ vUv = uv; vP = position; vN = normalize(normalMatrix * normal);
            vNo = normal; float a = uv.x * 6.2831853; vR = vec3(sin(a), 0.0, cos(a));
            vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }`,
        fragmentShader: `uniform float uDis; uniform float uErase;
          varying vec2 vUv; varying vec3 vN; varying vec3 vP; varying vec3 vV; varying vec3 vNo; varying vec3 vR;
          float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float noise(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
            return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
                       mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }
          float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * noise(p); p *= 2.03; a *= 0.5; } return s; }
          vec3 band(float u){
            vec3 c1 = vec3(0.98, 0.52, 0.10), c2 = vec3(0.94, 0.24, 0.72), c3 = vec3(0.63, 0.52, 0.99);
            float t = fract(u) * 3.0;
            return t < 1.0 ? mix(c1, c2, t) : t < 2.0 ? mix(c2, c3, t - 1.0) : mix(c3, c1, t - 2.0); }
          void main(){
            vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n;
            vec3 v = normalize(vV);
            vec3 L = normalize(vec3(0.35, 0.8, 0.7));
            float diff = max(dot(n, L), 0.0);
            float fres = pow(1.0 - abs(dot(n, v)), 2.0);
            float spec = pow(max(dot(reflect(-L, n), v), 0.0), 28.0);
            // Cara "cálida": naranja (izquierda) → coral (frente) → magenta (derecha).
            // Cara "fría": lavanda azulado. Así se ve el render de referencia.
            float x = vUv.x;
            vec3 orange = vec3(0.93, 0.47, 0.07), coral = vec3(0.97, 0.55, 0.52);
            vec3 magenta = vec3(0.86, 0.22, 0.70), pinkLav = vec3(0.90, 0.55, 0.86);
            vec3 warm = x < 0.25 ? mix(coral, magenta, x / 0.25)
                      : x < 0.5 ? mix(magenta, pinkLav, (x - 0.25) / 0.25)
                      : x < 0.75 ? mix(pinkLav, orange, (x - 0.5) / 0.25)
                      : mix(orange, coral, (x - 0.75) / 0.25);
            // Cara interior: lavanda azulado a la izquierda, rosa magenta a la derecha.
            vec3 cool = mix(vec3(0.64, 0.64, 0.99), vec3(0.93, 0.40, 0.80), smoothstep(-0.2, 0.7, sin(x * 6.2832)));
            // La cara que mira hacia afuera del anillo (o hacia arriba) es cálida;
            // la de adentro, fría. Se calcula con la normal que mira a la cámara,
            // así el color es continuo aunque la cinta de Möbius tenga una sola cara.
            vec3 nf = normalize(gl_FrontFacing ? vNo : -vNo);
            float warmness = smoothstep(-0.45, 0.45, dot(nf, vR) + 0.55 * nf.y);
            vec3 base = mix(cool, warm, warmness);
            // Luz suave de estudio: difusa envolvente, brillos anchos y borde claro.
            float wrap = dot(n, L) * 0.5 + 0.5;
            vec3 H = normalize(L + v);
            float nh = max(dot(n, H), 0.0);
            vec3 L2 = normalize(vec3(-0.7, 0.2, 0.6));
            float nh2 = max(dot(n, normalize(L2 + v)), 0.0);
            vec3 col = base * (0.58 + 0.5 * wrap);
            col += vec3(1.0, 0.93, 0.92) * (pow(nh, 70.0) * 0.55 + pow(nh, 9.0) * 0.16 + pow(nh2, 40.0) * 0.3);
            col = mix(col, vec3(1.0, 0.86, 0.88), pow(1.0 - abs(dot(n, v)), 3.0) * 0.35);
            // Bordes de la cinta un poco más claros: sugieren grosor.
            float rim = smoothstep(0.93, 1.0, abs(vUv.y * 2.0 - 1.0));
            col = mix(col, vec3(1.0, 0.88, 0.86), rim * 0.45);
            col = clamp(col, 0.0, 1.0);
            // Malla blanca: líneas finas según las coordenadas de la cinta.
            vec2 gv = vec2(vUv.x * 150.0, vUv.y * 9.0);
            vec2 gd = abs(fract(gv - 0.5) - 0.5) / fwidth(gv);
            float ln = 1.0 - min(min(gd.x, gd.y), 1.0);
            vec3 white = vec3(0.975) * (0.86 + 0.14 * diff) - ln * 0.13;
            // Disolución con ruido: color → malla, con borde de color intenso.
            float n1 = fbm(vP * 1.7 + 3.1);
            float d = uDis * 1.25 - 0.12;
            float edge = 1.0 - smoothstep(0.0, 0.12, n1 - d);
            vec3 c = n1 < d ? white : mix(col, base * 1.08, edge * 0.8);
            // Borrado final: la malla desaparece con bordes de color.
            float n2 = fbm(vP * 1.4 + 7.3);
            float e = uErase * 1.25 - 0.12;
            if (n2 < e) discard;
            float e2 = 1.0 - smoothstep(0.0, 0.045, n2 - e);
            c = mix(c, band(vUv.x + 0.33), e2 * step(0.001, uErase));
            gl_FragColor = vec4(c, 1.0); }`,
      });
      const mesh = new T.Mesh(geo, mat);
      mesh.scale.set(1.12, 1, 1);
      scene.add(mesh);
      three = { renderer, scene, camera, mesh, uni };
      resize();
      redraw();
    });

    let W = 0, H = 0;
    let redraw = () => {};
    const resize = () => {
      W = pin.clientWidth; H = pin.clientHeight;
      if (three) {
        three.renderer.setSize(W, H, false);
        three.camera.aspect = W / H;
        // En pantallas angostas la cinta se aleja para que quepa.
        three.camera.position.z = W / H < 1.2 ? 10.5 : 7.4;
        three.camera.updateProjectionMatrix();
      }
    };

    const gradient = (id, x1, x2, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="0" x2="${x2}" y2="0">${stops
      .map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;

    gsap.matchMedia().add({
      full: "(min-width: 761px) and (prefers-reduced-motion: no-preference)",
      simple: "(max-width: 760px), (prefers-reduced-motion: reduce)",
    }, (ctx) => {
      if (ctx.conditions.simple) {
        sec.classList.add("static");
        return () => sec.classList.remove("static");
      }
      resize();
      const cx = W / 2, cy = H * 0.5;

      // Anillos: 7 elipses finas que luego se ordenan en 2.
      const RINGS = [
        [0.30, 0.17, -8], [0.27, 0.24, 24], [0.25, 0.30, -32], [0.31, 0.12, 4],
        [0.24, 0.27, 40], [0.29, 0.20, -18], [0.26, 0.15, 12],
      ].map(([rx, ry, rot], i) => ({ rx: rx * W, ry: ry * H, rot, i }));
      const TWO = [{ rx: 0.37 * W, ry: 0.19 * H, rot: -8 }, { rx: 0.25 * W, ry: 0.35 * H, rot: -34 }];
      orbitsSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      orbitsSvg.innerHTML = `<defs>
          ${gradient("tl-endA", -W * 0.3, W * 0.3, [[0, "#e04bb5"], [0.5, "#c77de8"], [1, "#5d6cf0"]])}
          ${gradient("tl-endB", -W * 0.2, W * 0.2, [[0, "#f29a73"], [1, "#b9b6c2"]])}
        </defs>
        <g class="rings">${RINGS.map(() => `<ellipse pathLength="1" stroke-dasharray="1 1"/>`).join("")}</g>
        <g class="end-rings"><ellipse stroke="url(#tl-endA)"/><ellipse stroke="url(#tl-endB)"/></g>`;
      const ringEls = [...orbitsSvg.querySelectorAll(".rings ellipse")];
      const ringsG = orbitsSvg.querySelector(".rings");
      const endEls = [...orbitsSvg.querySelectorAll(".end-rings ellipse")];
      const endG = orbitsSvg.querySelector(".end-rings");

      // Línea en arco: parte de un círculo enorme, fija en pantalla.
      const markX = W * 0.3;
      const arcR = W * 2.4, arcCx = W * 0.56, arcCy = cy + arcR;
      const arcY = (x) => arcCy - Math.sqrt(Math.max(0, arcR * arcR - (x - arcCx) ** 2));
      let d = "";
      for (let x = -40; x <= W + 40; x += 16) d += (d ? "L" : "M") + x + " " + arcY(x).toFixed(1);
      lineSvg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      lineSvg.innerHTML = `<defs>
          ${gradient("tl-grad", 0, markX, [[0, "#e04bb5"], [0.5, "#f29a73"], [1, "#a887f0"]])}
          <clipPath id="tl-past"><rect x="-50" y="0" width="${markX + 50}" height="${H}"/></clipPath>
          <clipPath id="tl-next"><rect x="${markX}" y="0" width="${W + 50}" height="${H}"/></clipPath>
        </defs>
        <path d="${d}" fill="none" stroke="#dcdbe2" stroke-width="1.3" clip-path="url(#tl-next)"/>
        <path d="${d}" fill="none" stroke="url(#tl-grad)" stroke-width="1.6" clip-path="url(#tl-past)"/>
        <path class="tl-seg" fill="none" stroke="#4a55e8" stroke-width="2.2" stroke-linecap="round"/>
        <circle class="tl-mark" cx="${markX}" cy="${arcY(markX)}" r="3.6" fill="#3d4fe0"/>`;
      const seg = lineSvg.querySelector(".tl-seg");

      const gap = gsap.utils.clamp(260, 380, W * 0.24);
      const st = { draw: 0, conv: 0, zoom: 0, line: 0, prog: -0.6, endv: 0 };

      const update = () => {
        // Cinta
        if (three) {
          const { mesh, uni, renderer, scene, camera } = three;
          const on = rib.erase < 1;
          canvas.style.visibility = on ? "visible" : "hidden";
          if (on) {
            uni.uDis.value = rib.dis; uni.uErase.value = rib.erase;
            // Vista desde un poco arriba; con el scroll gira despacio y se inclina.
            mesh.rotation.set(0.22 + rib.tilt * 0.35, -0.14 + rib.spin * 0.5, -0.05 + rib.spin * 0.05);
            renderer.render(scene, camera);
          }
        }
        // Anillos: se dibujan, se ordenan en dos y hacen zoom.
        const draw = glFailed ? 1 : st.draw;
        ringEls.forEach((e, i) => {
          const r = RINGS[i], t = TWO[i % 2];
          const k = st.conv;
          e.setAttribute("rx", lerp(r.rx, t.rx, k).toFixed(1));
          e.setAttribute("ry", lerp(r.ry, t.ry, k).toFixed(1));
          e.setAttribute("transform", `translate(${cx} ${cy}) rotate(${lerp(r.rot, t.rot, k).toFixed(2)})`);
          e.style.strokeDashoffset = (1 - gsap.utils.clamp(0, 1, draw * 1.4 - i * 0.06)).toFixed(3);
          e.style.opacity = i < 2 ? 1 : 1 - k;
        });
        const z = 1 + st.zoom * st.zoom * 7;
        ringsG.setAttribute("transform", `translate(${cx} ${cy}) scale(${z.toFixed(3)}) translate(${-cx} ${-cy})`);
        ringsG.style.opacity = (draw > 0 ? 1 : 0) * (1 - gsap.utils.clamp(0, 1, (st.zoom - 0.55) / 0.45));
        // Línea y servicios
        lineSvg.style.opacity = st.line;
        list.style.opacity = st.line;
        const p = st.prog;
        let active = -1;
        nodes.forEach((li, i) => {
          const x = markX + (i - p) * gap - 6;
          if (x <= markX + 1) active = i;
          li._x = x;
        });
        nodes.forEach((li, i) => {
          const x = li._x;
          li.style.transform = `translate(${x.toFixed(1)}px, ${arcY(x).toFixed(1)}px)`;
          const state = i === active ? "on" : i < active ? "past" : "next";
          li.dataset.state = state;
          const dist = Math.abs(i - p);
          li.style.opacity = state === "on" ? 1 : state === "past" ? Math.max(0, 0.6 - (active - i) * 0.4) : Math.max(0, 0.75 - (dist - 1) * 0.18);
          li.style.filter = state === "on" ? "none" : `blur(${state === "past" ? 2.5 : Math.min(2, dist * 0.5).toFixed(1)}px)`;
        });
        // Segmento azul entre el servicio activo y el punto de avance.
        if (active >= 0) {
          const x0 = nodes[active]._x;
          let sd = "";
          for (let x = x0; x <= markX; x += 6) sd += (sd ? "L" : "M") + x.toFixed(1) + " " + arcY(x).toFixed(1);
          seg.setAttribute("d", sd + `L${markX} ${arcY(markX).toFixed(1)}`);
        } else seg.setAttribute("d", "");
        // Cierre: dos elipses de color con el mensaje.
        const ev = st.endv, s = lerp(2.6, 1, ev);
        endEls.forEach((e, i) => {
          const t = i ? { rx: 0.21 * W, ry: 0.36 * H, rot: -32 } : { rx: 0.32 * W, ry: 0.23 * H, rot: -10 };
          e.setAttribute("rx", (t.rx * s).toFixed(1));
          e.setAttribute("ry", (t.ry * s).toFixed(1));
          e.setAttribute("transform", `translate(${cx} ${cy}) rotate(${t.rot})`);
        });
        endG.style.opacity = ev;
      };

      const D = Math.max(3, nodes.length * 0.55);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        onUpdate: update,
        scrollTrigger: {
          trigger: sec, pin, start: "top top", end: () => "+=" + Math.round(H * 0.75 * (6.8 + D)),
          scrub: 0.8, invalidateOnRefresh: true,
        },
      });
      tl.to(rib, { spin: 1, duration: 2.9 }, 0)
        .to(rib, { tilt: 1, duration: 1.6, ease: "power1.inOut" }, 1.3)
        .to(rib, { dis: 1, duration: 1.6 }, 0.4)
        .to(rib, { erase: 1, duration: 1.1, ease: "power1.in" }, 1.8)
        .to(st, { draw: 1, duration: 1.0, ease: "power1.out" }, 2.0)
        .to(st, { conv: 1, duration: 0.8, ease: "power2.inOut" }, 2.9)
        .to(st, { zoom: 1, duration: 0.8, ease: "power2.in" }, 3.7)
        .to(st, { line: 1, duration: 0.3 }, 4.2)
        .to(st, { prog: nodes.length - 0.4, duration: D }, 4.4)
        .to(st, { line: 0, duration: 0.3 }, 4.4 + D)
        .to(st, { endv: 1, duration: 0.8, ease: "power2.out" }, 4.5 + D)
        .fromTo(end, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4 }, 5.0 + D)
        .to({}, { duration: 0.6 });
      redraw = update;
      if (!three && !glFailed) loadRibbon().catch(() => { glFailed = true; canvas.style.display = "none"; redraw(); });
      update();
      const onResize = () => { resize(); update(); };
      addEventListener("resize", onResize);
      return () => {
        removeEventListener("resize", onResize);
        redraw = () => {};
        gsap.set([end, list, lineSvg, ...nodes], { clearProps: "all" });
      };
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
