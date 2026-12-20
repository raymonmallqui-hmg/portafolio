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
    brand: "raymonmallqui",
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

  // Imágenes opcionales para la nube animada del inicio (fotos tuyas o capturas de tus
  // reportes). Ponlas en assets/ y escribe aquí sus rutas: ["assets/foto1.jpg", …].
  // Si está vacío, se usan ilustraciones generadas.
  cloudImages: [],

  // Imágenes de la página Labs (labs.html). Cada ruta llena un cuadro del lienzo,
  // en orden, empezando por los cuadros grandes (los cercanos). Si hay menos
  // rutas que cuadros, el resto queda como marco vacío. Ej: ["assets/labs/01.jpg", …].
  labsImages: [],

  metrics: [
    { value: "8+", label: "Años trabajando con ERP, CRM y procesos contables" },
    { value: "40+", label: "Reportes Power BI en producción" },
    { value: "15", label: "Integraciones API → SQL Server automatizadas" },
    { value: "24/7", label: "Servicios desplegados en Docker sobre Azure" },
  ],
};
