// Catálogo completo de servicios. Edita textos y funciones aquí.
// Lo usan la página de inicio (resumen) y servicios.html (detalle).
window.SERVICE_CATALOG = [
  {
    code: "IA",
    title: "Agentes de IA",
    description: "Asistentes que entienden tu negocio y actúan sobre tus sistemas, no solo responden preguntas.",
    features: [
      "Agentes que consultan el ERP y SQL Server en lenguaje natural («¿cuánto facturamos este mes por cliente?»)",
      "Lectura y registro automático de facturas, órdenes de compra y guías con OCR + IA",
      "Asistentes internos con búsqueda sobre manuales, políticas y procedimientos (RAG)",
      "Agentes que clasifican correos, crean tickets y disparan flujos de aprobación",
      "Copilotos en Microsoft Teams con Copilot Studio y Azure OpenAI",
      "Supervisión humana, registro de auditoría y control de costos por uso",
    ],
  },
  {
    code: "ERP",
    title: "ERP y procesos contables",
    description: "Conozco cómo fluye la información entre compras, ventas, inventario, tesorería y contabilidad.",
    features: [
      "Mapeo y rediseño de procesos de punta a punta",
      "Automatización del cierre contable y de las conciliaciones bancarias",
      "Cuentas por pagar y por cobrar con alertas de vencimiento",
      "Migración de datos y depuración de maestros: clientes, productos, plan de cuentas",
      "Estados financieros, flujo de caja y análisis por centro de costo",
      "Soporte funcional y capacitación de usuarios",
    ],
  },
  {
    code: "CRM",
    title: "CRM y ciclo comercial",
    description: "Que ventas y finanzas trabajen con los mismos datos, sin doble digitación.",
    features: [
      "Pipeline de ventas, cotizaciones y seguimiento de oportunidades",
      "Sincronización CRM ↔ ERP de clientes, pedidos y facturas",
      "Segmentación y scoring de clientes",
      "Tableros de embudo comercial y cumplimiento de metas",
    ],
  },
  {
    code: "AUT",
    title: "Automatización de procesos",
    description: "Las tareas repetitivas se ejecutan solas, con registro y alertas cuando algo falla.",
    features: [
      "Flujos con Power Automate: aprobaciones, notificaciones y carga de archivos",
      "Procesos ETL programados y desatendidos",
      "Generación y envío automático de reportes y documentos PDF/Excel",
      "Integración entre correo, SharePoint, Teams, ERP y bases de datos",
      "Alertas inteligentes por umbral: stock, margen, morosidad",
    ],
  },
  {
    code: "API",
    title: "Integraciones y APIs",
    description: "Conecto sistemas que no se hablan entre sí, de forma segura y monitoreada.",
    features: [
      "APIs REST que extraen datos del ERP y los cargan a SQL Server",
      "Webhooks y sincronización en tiempo casi real entre sistemas",
      "Servicios en Docker desplegados en Azure",
      "CI/CD, monitoreo, logs y gestión segura de credenciales",
    ],
  },
  {
    code: "SQL",
    title: "Bases de datos SQL Server",
    description: "Una base sólida y rápida sobre la que se construye todo lo demás.",
    features: [
      "Modelado dimensional para reporting",
      "Procedimientos almacenados, vistas y jobs programados",
      "Optimización de consultas e índices",
      "Respaldos, seguridad y permisos por rol",
    ],
  },
  {
    code: "BI",
    title: "Power BI y Microsoft Fabric",
    description: "Reportes que dirección entiende en 10 segundos y que se actualizan solos.",
    features: [
      "Tableros financieros, comerciales y operativos",
      "DAX avanzado, seguridad por fila y actualizaciones programadas",
      "Lakehouse, pipelines y modelos semánticos en Fabric",
      "Portales de reportes web desplegados en Docker sobre Azure",
    ],
  },
  {
    code: "APP",
    title: "Power Apps y sistemas a medida",
    description: "Aplicaciones de negocio hechas para tu proceso, no al revés.",
    features: [
      "Apps de aprobaciones, inventario, inspecciones y registros de campo",
      "Portales web a medida para clientes o sucursales",
      "Formularios conectados a SQL, Dataverse o SharePoint",
      "Roles, permisos y trazabilidad de cada cambio",
    ],
  },
];

window.ENGAGEMENT_MODELS = [
  { title: "Proyecto cerrado", description: "Alcance, plazo y entregables definidos desde el inicio. Ideal para un tablero, una integración o un agente concreto." },
  { title: "Bolsa de horas", description: "Horas que usas cuando las necesitas, para mejoras y nuevos reportes sin volver a negociar cada vez." },
  { title: "Soporte y mejora continua", description: "Acompañamiento mensual: monitoreo, ajustes y nuevas automatizaciones mientras tu negocio crece." },
];

window.TOOLBOX = [
  "Power BI", "Microsoft Fabric", "SQL Server", "Power Apps", "Power Automate", "Copilot Studio",
  "Azure OpenAI", "Azure", "Docker", "APIs REST", "Python", "Excel avanzado", "ERP", "CRM",
];
