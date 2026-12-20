// Página de contacto: mensaje o reserva de llamada.
(function () {
  "use strict";
  const { cfg, profile, sb, esc } = window.App;
  const $ = (s, r = document) => r.querySelector(s);
  const booking = Object.assign(
    { days: [1, 2, 3, 4, 5], slots: ["09:00", "10:00", "11:00", "15:00", "16:00", "17:00"], hostUtcOffset: "-05:00", daysAhead: 30, minHoursNotice: 12, durationMin: 30 },
    cfg.booking || {}
  );

  // ── Tabs ──────────────────────────────────────────────────
  const tabs = { msg: $("#tab-msg"), call: $("#tab-call") };
  function show(mode) {
    for (const [k, btn] of Object.entries(tabs)) {
      const on = k === mode;
      btn.setAttribute("aria-selected", on);
      $("#" + btn.getAttribute("aria-controls")).hidden = !on;
    }
    const url = new URL(location.href);
    if (mode === "call") url.searchParams.set("modo", "llamada"); else url.searchParams.delete("modo");
    history.replaceState(null, "", url);
    if (mode === "call") loadMonth();
  }
  tabs.msg.addEventListener("click", () => show("msg"));
  tabs.call.addEventListener("click", () => show("call"));

  // ── Message wizard ────────────────────────────────────────
  function setStatus(form, text, kind) {
    const el = $(".form-status", form);
    el.className = "form-status" + (kind ? " " + kind : "");
    el.textContent = text;
  }

  const wiz = $("#wizard");
  const state = { intent: "", services: [], start: "" };
  const INTENTS = [
    "Tengo un proyecto con un objetivo claro",
    "Quiero soporte y mejora continua",
    "Aún no estoy seguro de qué necesito",
    "Solo quiero agendar una llamada",
  ];
  const STARTS = ["Lo antes posible", "En el próximo mes", "En 2 o 3 meses", "Solo estoy explorando"];
  const TOTAL = 4;
  let step = 1;

  const progress = (n) => `<div class="wiz-progress" aria-hidden="true">${Array.from({ length: TOTAL }, (_, i) => `<i class="${i < n ? "on" : ""}"></i>`).join("")}</div>`;
  const optList = (items, name) => `<div class="wiz-options">${items.map((t) =>
    `<button type="button" class="wiz-opt" data-${name}="${esc(t)}">${esc(t)}<span class="arrow">→</span></button>`).join("")}</div>`;

  function render(dir) {
    const cls = "wiz-step" + (dir === "back" ? " back" : "");
    if (step === 1) {
      wiz.innerHTML = `<div class="${cls}">${progress(1)}<h2>¿Cómo te puedo ayudar?</h2>${optList(INTENTS, "intent")}</div>`;
    } else if (step === 2) {
      wiz.innerHTML = `<div class="${cls}">${progress(2)}<h2>¿Qué necesitas? <span class="muted small">(elige uno o varios)</span></h2>
        <div class="wiz-options">${(window.SERVICE_CATALOG || []).map((s) => `
          <label class="wiz-check"><input type="checkbox" value="${esc(s.title)}" ${state.services.includes(s.title) ? "checked" : ""}/>
            <span><strong>${esc(s.title)}</strong><small>${esc(s.description)}</small></span></label>`).join("")}
          <label class="wiz-check"><input type="checkbox" value="Otro" ${state.services.includes("Otro") ? "checked" : ""}/>
            <span><strong>Otro</strong><small>Cuéntamelo en el mensaje</small></span></label>
        </div>
        <div class="wiz-nav"><button type="button" class="btn btn-ghost" data-back>Atrás</button>
          <button type="button" class="btn btn-primary" data-next2>Continuar</button></div>
        <p class="form-status" role="status" aria-live="polite"></p></div>`;
    } else if (step === 3) {
      wiz.innerHTML = `<div class="${cls}">${progress(3)}<h2>¿Cuándo quieres empezar?</h2>${optList(STARTS, "start")}
        <div class="wiz-nav"><button type="button" class="btn btn-ghost" data-back>Atrás</button></div></div>`;
    } else if (step === 4) {
      wiz.innerHTML = `<form class="${cls}" id="contact-form" novalidate>${progress(4)}<h2>Un poco sobre ti</h2>
        <div class="form card" style="padding:24px">
          <div class="form-row">
            <label>Tu nombre<input name="name" required maxlength="120" autocomplete="name" placeholder="Nombre y apellido" /></label>
            <label>Empresa <span class="muted">(opcional)</span><input name="company" maxlength="160" autocomplete="organization" /></label>
          </div>
          <label>Email de trabajo<input name="email" type="email" required maxlength="200" autocomplete="email" placeholder="tu@empresa.com" /></label>
          <label>Sitio web <span class="muted">(opcional)</span><input name="web" maxlength="200" placeholder="empresa.com" /></label>
          <label>Cuéntame un poco más<textarea name="message" rows="4" required maxlength="3000" placeholder="¿Qué proceso, sistema o reporte quieres mejorar?"></textarea></label>
          <input type="text" name="website" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" />
        </div>
        <div class="wiz-nav"><button type="button" class="btn btn-ghost" data-back>Atrás</button>
          <button class="btn btn-primary" type="submit">Enviar mensaje</button></div>
        <p class="form-status" role="status" aria-live="polite"></p></form>`;
      $("#contact-form").addEventListener("submit", submit);
    } else {
      wiz.innerHTML = `<div class="${cls} wiz-done">
        <div class="avatar" aria-hidden="true">✓</div>
        <h2>¡Gracias! Recibí tu mensaje.</h2>
        <p class="muted">Te responderé en menos de 48 horas con una primera propuesta.</p>
        <div class="hero-actions center"><a class="btn btn-ghost" href="index.html">Volver al inicio</a></div></div>`;
    }
    const first = wiz.querySelector("button, input");
    if (dir && first) first.focus({ preventScroll: true });
  }

  wiz.addEventListener("click", (e) => {
    const t = e.target.closest("button");
    if (!t) return;
    if (t.dataset.intent) {
      state.intent = t.dataset.intent;
      if (state.intent === INTENTS[3]) { show("call"); return; }
      step = 2; render("next");
    } else if ("next2" in t.dataset) {
      state.services = [...wiz.querySelectorAll("input[type=checkbox]:checked")].map((c) => c.value);
      if (!state.services.length) { setStatus(wiz.firstElementChild, "Elige al menos una opción.", "err"); return; }
      step = 3; render("next");
    } else if (t.dataset.start) {
      state.start = t.dataset.start; step = 4; render("next");
    } else if ("back" in t.dataset) {
      step = Math.max(1, step - 1); render("back");
    }
  });

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form));
    if (d.website) return;
    if (!form.checkValidity()) { setStatus(form, "Revisa nombre, email y mensaje.", "err"); form.reportValidity(); return; }
    const details = [
      d.message.trim(), "",
      "— Tipo: " + state.intent,
      "— Servicios: " + state.services.join(", "),
      "— Inicio: " + state.start,
      d.web ? "— Web: " + d.web.trim() : "",
    ].filter((x) => x !== null).join("\n").slice(0, 4000);
    const payload = {
      name: d.name.trim(), email: d.email.trim(), company: d.company?.trim() || null,
      service: state.services.join(", ").slice(0, 80) || null, message: details,
    };
    if (!sb) {
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Proyecto: " + (payload.service || "consulta"))}&body=${encodeURIComponent(details + "\n\n" + payload.name + "\n" + payload.email)}`;
      return;
    }
    const btn = $("button[type=submit]", form);
    btn.disabled = true; setStatus(form, "Enviando…");
    const { error } = await sb.from("contact_messages").insert(payload);
    btn.disabled = false;
    if (error) { console.error(error); setStatus(form, "No se pudo enviar. Escríbeme a " + (profile.email || "mi correo") + ".", "err"); }
    else { step = 5; render("next"); }
  }
  render();

  // ── Booking ───────────────────────────────────────────────
  const initials = (profile.name || "Tu Nombre").split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  $("#host-initials").textContent = initials;
  $("#host-meta").textContent = `${booking.durationMin} min · Videollamada`;
  $("#tz").textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;

  const today = new Date(); today.setHours(0, 0, 0, 0);
  const lastDay = new Date(today); lastDay.setDate(lastDay.getDate() + booking.daysAhead);
  let viewMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let selectedDate = null;   // "YYYY-MM-DD" (host calendar date)
  let selectedSlot = null;   // Date
  let fmt24 = true;
  let booked = new Set();    // ISO strings of booked slot starts

  const pad = (n) => String(n).padStart(2, "0");
  const ymd = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const slotDate = (dateStr, hhmm) => new Date(`${dateStr}T${hhmm}:00${booking.hostUtcOffset}`);
  const fmtTime = (d) => d.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit", hour12: !fmt24 });
  const isBookableDay = (d) => d >= today && d <= lastDay && booking.days.includes(d.getDay());

  function availableSlots(dateStr) {
    const minStart = Date.now() + booking.minHoursNotice * 3600e3;
    return booking.slots
      .map((h) => slotDate(dateStr, h))
      .filter((d) => d.getTime() >= minStart && !booked.has(d.toISOString()));
  }

  async function loadMonth() {
    if (sb) {
      const from = new Date(Math.max(viewMonth, today));
      const to = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1);
      const { data, error } = await sb.rpc("booked_slots", { from_ts: from.toISOString(), to_ts: to.toISOString() });
      if (error) console.warn("Supabase:", error);
      booked = new Set((data || []).map((r) => new Date(typeof r === "string" ? r : r.booked_slots ?? r.slot_start).toISOString()));
    }
    renderCalendar();
    renderSlots();
  }

  function renderCalendar() {
    const title = viewMonth.toLocaleDateString("es", { month: "long", year: "numeric" });
    $("#cal-title").textContent = title.charAt(0).toUpperCase() + title.slice(1);
    $("#cal-prev").disabled = viewMonth <= new Date(today.getFullYear(), today.getMonth(), 1);
    $("#cal-next").disabled = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1) > lastDay;

    const heads = ["LUN", "MAR", "MIÉ", "JUE", "VIE", "SÁB", "DOM"].map((d) => `<span class="cal-dow">${d}</span>`).join("");
    const first = new Date(viewMonth);
    const offset = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 0).getDate();
    let cells = "";
    for (let i = 0; i < offset; i++) cells += `<span></span>`;
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(viewMonth.getFullYear(), viewMonth.getMonth(), day);
      const ds = ymd(d);
      const ok = isBookableDay(d) && availableSlots(ds).length > 0;
      const cls = ["cal-day", ok ? "avail" : "", ds === selectedDate ? "sel" : "", ds === ymd(today) ? "today" : ""].join(" ");
      cells += `<button class="${cls}" data-date="${ds}" ${ok ? "" : "disabled"} aria-label="${d.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" })}">${day}</button>`;
    }
    $("#cal-grid").innerHTML = heads + cells;
  }

  function renderSlots() {
    if (!selectedDate) { $("#slots-title").textContent = "Elige un día"; $("#slots").innerHTML = `<p class="small muted">Los días disponibles aparecen resaltados.</p>`; return; }
    const d = new Date(selectedDate + "T12:00:00");
    $("#slots-title").textContent = d.toLocaleDateString("es", { weekday: "short", day: "numeric" });
    const list = availableSlots(selectedDate);
    $("#slots").innerHTML = list.length
      ? list.map((s) => `<button class="slot ${selectedSlot && s.getTime() === selectedSlot.getTime() ? "sel" : ""}" data-ts="${s.toISOString()}">${fmtTime(s)}</button>`).join("")
      : `<p class="small muted">No quedan horarios este día.</p>`;
  }

  $("#cal-grid").addEventListener("click", (e) => {
    const b = e.target.closest(".cal-day.avail");
    if (!b) return;
    selectedDate = b.dataset.date; selectedSlot = null;
    $("#booking-form").hidden = true;
    renderCalendar(); renderSlots();
  });
  $("#cal-prev").addEventListener("click", () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() - 1, 1); loadMonth(); });
  $("#cal-next").addEventListener("click", () => { viewMonth = new Date(viewMonth.getFullYear(), viewMonth.getMonth() + 1, 1); loadMonth(); });
  document.querySelectorAll("[data-fmt]").forEach((b) => b.addEventListener("click", () => {
    fmt24 = b.dataset.fmt === "24";
    document.querySelectorAll("[data-fmt]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    renderSlots(); updateSummary();
  }));

  function updateSummary() {
    if (!selectedSlot) return;
    $("#booking-summary").innerHTML = `<strong>${esc(selectedSlot.toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" }))}</strong> · ${esc(fmtTime(selectedSlot))} (${booking.durationMin} min)`;
  }

  $("#slots").addEventListener("click", (e) => {
    const b = e.target.closest(".slot");
    if (!b) return;
    selectedSlot = new Date(b.dataset.ts);
    renderSlots(); updateSummary();
    const form = $("#booking-form");
    form.hidden = false;
    setStatus(form, "");
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  });

  $("#booking-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form));
    if (d.website || !selectedSlot) return;
    if (!form.checkValidity()) { setStatus(form, "Revisa nombre y email.", "err"); form.reportValidity(); return; }
    const payload = { slot_start: selectedSlot.toISOString(), name: d.name.trim(), email: d.email.trim(), company: d.company?.trim() || null, topic: d.topic?.trim() || null };

    if (!sb) {
      const when = `${selectedSlot.toLocaleString("es")} (${$("#tz").textContent})`;
      location.href = `mailto:${profile.email}?subject=${encodeURIComponent("Llamada: " + when)}&body=${encodeURIComponent((payload.topic || "") + "\n\n— " + payload.name + "\n" + payload.email)}`;
      return;
    }
    const btn = $("button[type=submit]", form);
    btn.disabled = true; setStatus(form, "Reservando…");
    const { error } = await sb.from("call_bookings").insert(payload);
    btn.disabled = false;
    if (error) {
      console.error(error);
      const taken = error.code === "23505";
      setStatus(form, taken ? "Ese horario acaba de ocuparse. Elige otro, por favor." : "No se pudo reservar. Escríbeme a " + (profile.email || "mi correo") + ".", "err");
      if (taken) { selectedSlot = null; loadMonth(); }
    } else {
      booked.add(payload.slot_start);
      form.reset();
      setStatus(form, `¡Listo! Reservé tu llamada para el ${selectedSlot.toLocaleString("es", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hour12: !fmt24 })}. Te enviaré el enlace por correo.`, "ok");
      selectedSlot = null; renderCalendar(); renderSlots();
    }
  });

  window.Motion.refresh();
  // Initial mode
  show(new URLSearchParams(location.search).get("modo") === "llamada" ? "call" : "msg");
})();
