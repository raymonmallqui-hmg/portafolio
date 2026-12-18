// Datos de respaldo: se muestran si Supabase no está configurado o no responde.
// Mantén estos datos en sincronía con supabase/schema.sql (sección SEED).

window.FALLBACK_SERVICES = [
  { code: "BI", title: "Reportes Power BI", description: "Tableros financieros, comerciales y operativos conectados a SQL Server, con modelo estrella, DAX y seguridad por fila." },
  { code: "API", title: "Integración con ERP", description: "APIs que extraen pedidos, facturas, inventario y asientos contables del ERP y los cargan automáticamente a SQL." },
  { code: "SQL", title: "Bases de datos SQL Server", description: "Modelado, procedimientos almacenados, vistas para reporting y optimización de consultas lentas." },
  { code: "AZ", title: "Docker en Azure", description: "Servicios y portales de reportes web en contenedores, desplegados en Azure con CI/CD y monitoreo." },
  { code: "FB", title: "Microsoft Fabric", description: "Lakehouse, pipelines y modelos semánticos en Fabric para escalar tu analítica sin servidores propios." },
  { code: "PA", title: "Power Apps", description: "Apps de negocio para aprobaciones, registros y flujos internos, integradas con Power Automate." },
];

window.FALLBACK_PROJECTS = [
  {
    id: 1, featured: true, category: "Power BI",
    title: "Del ERP al tablero financiero en tiempo casi real",
    summary: "Pipeline completo: una API extrae ventas, cuentas por cobrar y asientos contables del ERP, los carga en SQL Server cada hora y alimenta un tablero Power BI para dirección.",
    result: "Cierre mensual 3 días más rápido",
    tags: ["ERP", "API", "SQL Server", "Power BI", "DAX"],
    image_url: null, link_url: null, visual: "bars",
  },
  {
    id: 2, featured: false, category: "Docker · Azure",
    title: "Portal de reportes web desplegado en Azure",
    summary: "Aplicación web en contenedores Docker sobre Azure que publica reportes operativos para sucursales, con autenticación y actualizaciones automáticas.",
    result: "+120 usuarios en sucursales",
    tags: ["Docker", "Azure", "API REST", "SQL"],
    image_url: null, link_url: null, visual: "nodes",
  },
  {
    id: 3, featured: false, category: "Microsoft Fabric",
    title: "Lakehouse contable en Microsoft Fabric",
    summary: "Migración de reportes de Excel a un lakehouse en Fabric con pipelines diarios y un modelo semántico único para finanzas.",
    result: "Una sola fuente de verdad",
    tags: ["Fabric", "Lakehouse", "Pipelines", "Power BI"],
    image_url: null, link_url: null, visual: "layers",
  },
  {
    id: 4, featured: false, category: "Power Apps",
    title: "App de aprobación de gastos",
    summary: "Power App con flujos de Power Automate para solicitar, aprobar y registrar gastos, sincronizada con el módulo contable del ERP.",
    result: "Aprobaciones de 5 días a 1",
    tags: ["Power Apps", "Power Automate", "ERP"],
    image_url: null, link_url: null, visual: "flow",
  },
  {
    id: 5, featured: false, category: "ERP · CRM",
    title: "Integración CRM ↔ ERP para el ciclo comercial",
    summary: "Sincronización de clientes, cotizaciones y pedidos entre CRM y ERP para que ventas y contabilidad trabajen con los mismos datos.",
    result: "Cero doble digitación",
    tags: ["CRM", "ERP", "API", "SQL Server"],
    image_url: null, link_url: null, visual: "sync",
  },
];
