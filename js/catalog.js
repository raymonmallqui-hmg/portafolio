// Catálogo completo de servicios. Edita textos y funciones aquí.
// Lo usan la página de inicio (resumen) y servicios.html (detalle).
window.SERVICE_CATALOG = [
  {
    code: "IA",
    title: "Agentes de IA",
    description: "Asistentes que entienden tu negocio y actúan sobre tus sistemas, no solo responden preguntas.",
    how: "Empezamos identificando las preguntas y tareas que más tiempo consumen a tu equipo. Conecto el agente a tus fuentes (ERP, SQL Server, documentos) con permisos por usuario, defino qué puede hacer y qué no, y lo pruebo con casos reales antes de liberarlo.",
    outcome: "Un agente que tu equipo usa a diario en Teams o en la web, con respuestas verificables, auditoría de cada acción y un costo mensual predecible.",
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
    how: "Recorro contigo el proceso real: quién registra, quién aprueba, qué reportes salen. Detecto dónde se pierde tiempo o se duplica información y propongo cambios concretos en el ERP, en los procesos o con automatizaciones.",
    outcome: "Procesos documentados, cierres más rápidos y datos contables confiables para tomar decisiones.",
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
    how: "Defino con ventas y finanzas qué significa cada etapa del embudo, ordeno los datos del CRM y los conecto con el ERP para que pedidos, facturas y cobranzas se vean en un solo lugar.",
    outcome: "Un ciclo comercial visible de la cotización a la cobranza, sin doble digitación.",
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
    how: "Listamos las tareas repetitivas, medimos cuánto tiempo consumen y priorizamos las de mayor impacto. Cada automatización tiene registro, alertas y un responsable.",
    outcome: "Horas recuperadas cada semana y procesos que funcionan igual aunque cambie el equipo.",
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
    how: "Analizo las APIs y bases de datos de tus sistemas, diseño la integración con manejo de errores y reintentos, y la despliego en contenedores Docker sobre Azure con monitoreo.",
    outcome: "Sistemas conectados de forma segura, con información sincronizada y trazable.",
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
    how: "Reviso el modelo actual, las consultas lentas y los permisos. Propongo un modelo pensado para reporting y lo implemento con vistas, procedimientos y jobs documentados.",
    outcome: "Una base de datos rápida, segura y fácil de mantener, lista para crecer.",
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
    how: "Partimos de las decisiones que necesitas tomar, no de los gráficos. Diseño el modelo de datos, las medidas DAX y los tableros, y los publico con seguridad por fila y actualización automática.",
    outcome: "Tableros que dirección entiende al instante y que se actualizan solos.",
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
    how: "Diseño la app junto a quienes la van a usar, la construyo por entregas cortas y la conecto con tus datos existentes, con roles y permisos desde el primer día.",
    outcome: "Una aplicación hecha a la medida de tu proceso, adoptada por tu equipo.",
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

window.FAQ = [
  { q: "¿Cómo empezamos?", a: "Con una llamada de 30 minutos sin costo. Me cuentas tu proceso y tus sistemas, y en pocos días te envío una propuesta con alcance, plazos y entregables." },
  { q: "¿Trabajas con mi ERP o CRM?", a: "Trabajo con la información de cualquier ERP o CRM que permita acceso por API, base de datos o exportaciones. En el diagnóstico confirmamos la mejor forma de conectarlo." },
  { q: "¿Cuánto tarda un proyecto?", a: "Un tablero o una automatización puntual suele tomar de 2 a 4 semanas. Integraciones completas o agentes de IA, de 4 a 10 semanas. Siempre con entregas parciales que puedes ver." },
  { q: "¿Cómo cobras?", a: "Por proyecto cerrado, por bolsa de horas o con soporte mensual. Después del diagnóstico te doy un precio fijo para el alcance acordado, sin sorpresas." },
  { q: "¿Qué pasa con la seguridad de mis datos?", a: "Trabajo con accesos de mínimo privilegio, credenciales en bóvedas seguras y registros de auditoría. Los agentes de IA solo ven lo que cada usuario tiene permitido." },
  { q: "¿Capacitas a mi equipo?", a: "Sí. Cada entrega incluye documentación y sesiones de capacitación para que tu equipo pueda usar y mantener la solución sin depender de mí." },
  { q: "¿Qué es un agente de IA?", a: "Un asistente que entiende preguntas en lenguaje normal y responde o actúa usando la información de tu empresa: por ejemplo, \"¿cuánto vendimos ayer en Lima?\" o \"registra esta factura\"." },
  { q: "¿Qué es un tablero de Power BI?", a: "Una pantalla con tus indicadores clave que se actualiza sola. En lugar de armar reportes en Excel cada semana, abres el tablero y ves cómo va el negocio." },
];

// ── Línea de tiempo de Servicios (servicios.html) ─────────────
// Cada punto de la línea: título y una descripción corta (texto de relleno).
window.TIMELINE = [
  { title: "Agentes de IA", text: "Respuestas al instante sobre tus propios datos." },
  { title: "ERP y contabilidad", text: "Cierres más rápidos y sin planillas sueltas." },
  { title: "CRM", text: "Cada cliente y oportunidad en un solo lugar." },
  { title: "Automatización", text: "Las tareas repetitivas se hacen solas." },
  { title: "Integraciones y APIs", text: "Tus sistemas por fin se hablan entre sí." },
  { title: "SQL Server", text: "Una sola fuente de verdad para la empresa." },
  { title: "Power BI", text: "Tableros que se leen en un minuto." },
  { title: "Microsoft Fabric", text: "Datos listos para crecer contigo." },
  { title: "Power Apps", text: "Apps a medida para el día a día." },
  { title: "Docker y Azure", text: "Procesos que corren solos y con registro." },
  { title: "Capacitación", text: "Tu equipo usa y mantiene lo que construimos." },
  { title: "Soporte continuo", text: "Mejoras cada mes, sin empezar de cero." },
];

// ── Tarjetas Estrategia / Diseño / Desarrollo (servicios.html) ─
// items: códigos de SERVICE_CATALOG; al hacer clic se abre su panel lateral.
// obj: objeto animado de relleno ("cube", "pill" o "tray") hasta que pongas tu imagen en image.
window.SERVICE_GROUPS = [
  { title: "Estrategia", text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante venenatis dapibus, posuere velit aliquet. Curabitur blandit tempus porttitor.", items: ["ERP", "CRM", "IA"], obj: "cube", image: "" },
  { title: "Diseño", text: "Nullam quis risus eget urna mollis ornare vel eu leo. Donec ullamcorper nulla non metus auctor fringilla. Vestibulum id ligula porta felis euismod semper.", items: ["BI", "APP", "AUT"], obj: "pill", image: "" },
  { title: "Desarrollo", text: "Maecenas faucibus mollis interdum. Cras mattis consectetur purus sit amet fermentum. Aenean lacinia bibendum nulla sed consectetur.", items: ["API", "SQL"], obj: "tray", image: "" },
];
