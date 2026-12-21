// ─────────────────────────────────────────────────────────────
// Configuración del sitio. Edita estos valores.
// ─────────────────────────────────────────────────────────────
window.SITE_CONFIG = {
  // Supabase: NO se escribe aquí. Se lee de js/env.js, que:
  //  · en producción lo genera la GitHub Action desde los secretos
  //    SUPABASE_URL y SUPABASE_PUBLISHABLE_KEY;
  //  · en local lo creas tú (está en .gitignore, nunca se sube).
  // NUNCA uses la "service_role" key en este sitio.
  supabaseUrl: (window.SUPABASE_ENV || {}).url || "",
  supabaseAnonKey: (window.SUPABASE_ENV || {}).key || "",

  profile: {
    name: "Raymon Mallqui",
    // Marca: lo que va antes del primer punto sale en negrita ("raymonmallqui" + ".studio").
    brand: "raymonmallqui.studio",
    role: "Consultor en sistemas, datos y automatización",
    // Foto grande de la sección "Quién soy" (inicio). Ej: "assets/raymon.jpg". Vacío = marco gris.
    photo: "assets/yo.jpeg",
    // Resumen que acompaña tu foto en el inicio. Separa párrafos con una línea en blanco.
    bio: "Llevo más de 8 años entre finanzas, operaciones y tecnología. Conecto ERP y CRM con SQL Server, Power BI, Fabric y Power Apps, y los pongo a trabajar con automatizaciones y agentes de IA.\n\nTrabajo directo contigo, sin intermediarios: entiendo el proceso, construyo la solución y la dejo documentada para tu equipo.",
    tagline: "Sistemas, datos y agentes de IA para empresas que quieren decidir con información confiable.",
    instagram: "", // ej: "https://www.instagram.com/tu-usuario"
    email: "tu-correo@ejemplo.com",
    linkedin: "https://www.linkedin.com/in/tu-usuario",
    github: "https://github.com/tu-usuario",
    whatsapp: "", // ej: "51999999999" (solo dígitos, con código de país)
  },

  // Banda azul superior y nota de disponibilidad bajo los botones de contacto.
  banner: "Disponible para nuevos proyectos: agenda una llamada de 30 minutos sin costo",
  availability: "Cupos limitados cada mes. Escríbeme para reservar el tuyo.",

  // Reserva de llamadas (página Contacto → Agendar llamada).
  booking: {
    hostUtcOffset: "-05:00",           // ← tu zona horaria (ej. Lima/Bogotá -05:00, CDMX -06:00, Madrid +01:00)
    days: [1, 2, 3, 4, 5],             // 0=domingo … 6=sábado
    slots: ["09:00", "10:00", "11:00", "15:00", "16:00", "17:00"], // en TU hora local
    durationMin: 30,
    daysAhead: 30,                     // hasta cuántos días adelante se puede reservar
    minHoursNotice: 12,                // anticipación mínima
  },


  // Imágenes de respaldo de la página Labs (labs.html). La página usa primero
  // la tabla lab_images de Supabase (supabase/004_labs_imagenes.sql); estas
  // rutas solo se usan si Supabase no responde o la tabla está vacía.
  // Cada ruta llena un cuadro del lienzo,
  // en orden, empezando por los cuadros grandes (los cercanos). Si hay menos
  // rutas que cuadros, se repiten en orden. Ej: ["assets/labs/01.jpg", …].
  labsImages: ["assets/rot-01.jpeg", "assets/rot-02.jpeg", "assets/rot-03.jpeg", "assets/rot-04.jpeg", "assets/rot-05.jpeg", "assets/rot-06.jpeg"],

  // Testimonio de la página Proyectos: tu propia voz, contando por qué empezaste.
  testimonial: {
    quote: "Empecé este estudio porque vi demasiadas empresas decidiendo con reportes armados a mano y sistemas que no se hablaban. Quise ser la persona que une el ERP, los datos y la automatización, de principio a fin.",
    role: "Fundador de raymonmallqui.studio",
  },

  // Pie de página: llamado a la acción que se repite en todas las páginas.
  footerCta: {
    title: "¿Tienes un proyecto en mente?",
    text: "Cuéntame qué sistema no te está dando respuestas y veamos cómo convertir tus datos en decisiones.",
    button: "Hablemos",
    note: "Llamada de 30 minutos para conocernos. Sin compromiso, solo una buena conversación.",
  },

  // Precios (página Servicios → "Elige cómo trabajamos juntos").
  // ← EDITA AQUÍ los montos, la moneda y lo que incluye cada plan.
  pricing: {
    currency: "USD",
    monthly: {
      title: "Acompañamiento mensual",
      popular: "El más elegido",
      text: "Un equipo de una persona, dedicado a tu negocio cada mes, con prioridades que puedes cambiar.",
      label: "Pago mensual fijo",
      button: "Hablemos",
      // Dos niveles: el botón de arriba de la tarjeta cambia entre ellos.
      tiers: [
        { name: "Esencial", price: 450, features: ["Reportes y tableros en Power BI", "Una línea de trabajo a la vez", "Reunión de avance cada 2 semanas", "Soporte por correo y WhatsApp", "Entregas en 3 a 5 días", "Cambios ilimitados"] },
        { name: "Completo", price: 890, features: ["Todo lo de Esencial", "Integraciones API → SQL Server", "Automatizaciones y agentes de IA", "Reunión de avance semanal", "Entregas en 2 a 3 días", "Prioridad en soporte"] },
      ],
    },
    project: {
      title: "Proyecto a medida",
      text: "Un proyecto con un objetivo claro: un tablero, una integración o un agente. Acordamos alcance, plazo y forma de pago.",
      label: "Desde",
      price: 1200,
      button: "Hablemos",
      features: ["Diagnóstico inicial incluido", "Una sola persona responsable de punta a punta", "Pago por hitos", "Precio cerrado o por horas", "Alcance y fechas definidos", "Entrega con documentación y capacitación"],
    },
  },

  metrics: [
    { value: "8+", label: "Años trabajando con ERP, CRM y procesos contables" },
    { value: "40+", label: "Reportes Power BI en producción" },
    { value: "15", label: "Integraciones API → SQL Server automatizadas" },
    { value: "24/7", label: "Servicios desplegados en Docker sobre Azure" },
  ],
};
