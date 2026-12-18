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
    name: "Tu Nombre",
    brand: "tu.marca",
    email: "tu-correo@ejemplo.com",
    linkedin: "https://www.linkedin.com/in/tu-usuario",
    github: "https://github.com/tu-usuario",
    whatsapp: "", // ej: "51999999999" (solo dígitos, con código de país)
  },

  metrics: [
    { value: "8+", label: "Años trabajando con ERP, CRM y procesos contables" },
    { value: "40+", label: "Reportes Power BI en producción" },
    { value: "15", label: "Integraciones API → SQL Server automatizadas" },
    { value: "24/7", label: "Servicios desplegados en Docker sobre Azure" },
  ],
};
