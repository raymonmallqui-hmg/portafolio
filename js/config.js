// ─────────────────────────────────────────────────────────────
// Configuración del sitio. Edita estos valores.
// ─────────────────────────────────────────────────────────────
window.SITE_CONFIG = {
  // Supabase: Project Settings → API.
  // La "anon / publishable key" es pública por diseño (la protege RLS).
  // NUNCA pongas aquí la "service_role" key.
  supabaseUrl: "",      // ej: "https://abcdefgh.supabase.co"
  supabaseAnonKey: "",  // ej: "eyJhbGciOi..." o "sb_publishable_..."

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
