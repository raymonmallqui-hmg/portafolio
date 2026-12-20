-- ════════════════════════════════════════════════════════════
-- Migración 003: campos para la página de detalle de cada proyecto
-- (proyecto.html?id=…). Ejecútala DESPUÉS de schema.sql y 002.
-- Es idempotente. Los párrafos se separan con una línea en blanco.
-- ════════════════════════════════════════════════════════════

alter table public.projects add column if not exists industry  text;
alter table public.projects add column if not exists timeframe text;
alter table public.projects add column if not exists overview  text;
alter table public.projects add column if not exists challenge text;
alter table public.projects add column if not exists impact    text;

-- Textos de ejemplo para los proyectos de muestra (solo si aún están vacíos).
-- Reemplázalos por los de tus proyectos reales desde Table Editor → projects.

update public.projects set
  industry = coalesce(industry, 'Distribución'),
  timeframe = coalesce(timeframe, '8 semanas'),
  overview = coalesce(overview, 'La dirección financiera dependía de reportes en Excel armados a mano cada fin de mes. Cada cifra pasaba por varias personas antes de llegar a la gerencia.

Construí una cadena automática: una API extrae la información del ERP cada hora, la modela en SQL Server y la publica en un tablero de Power BI con seguridad por área.'),
  challenge = coalesce(challenge, 'Los datos del ERP estaban repartidos en decenas de tablas con nombres técnicos, y contabilidad y ventas usaban definiciones distintas para la misma métrica.

Había que unificar criterios sin frenar la operación diaria.'),
  impact = coalesce(impact, 'El cierre mensual se redujo en 3 días y la gerencia revisa ventas, cobranzas y márgenes con datos de la última hora.

El equipo de finanzas dejó de consolidar Excel y ahora dedica ese tiempo al análisis.')
where title = 'Del ERP al tablero financiero en tiempo casi real';

update public.projects set
  industry = coalesce(industry, 'Retail'),
  timeframe = coalesce(timeframe, '6 semanas'),
  overview = coalesce(overview, 'Las sucursales necesitaban ver sus indicadores sin licencias adicionales ni instalar nada.

Desarrollé un portal web en contenedores Docker, desplegado en Azure, que consume la base SQL y muestra reportes por sucursal.'),
  challenge = coalesce(challenge, 'Cada sucursal debía ver solo su información, con tiempos de carga bajos y sin depender de la red interna.'),
  impact = coalesce(impact, 'Más de 120 usuarios consultan sus reportes a diario. Las actualizaciones del portal se publican automáticamente con CI/CD.')
where title = 'Portal de reportes web desplegado en Azure';

update public.projects set
  industry = coalesce(industry, 'Servicios'),
  timeframe = coalesce(timeframe, '10 semanas'),
  overview = coalesce(overview, 'Finanzas tenía más de 30 archivos Excel interconectados para sus reportes mensuales.

Los migré a un lakehouse en Microsoft Fabric con pipelines diarios y un modelo semántico único.'),
  challenge = coalesce(challenge, 'Mantener los mismos resultados que los Excel históricos mientras se cambiaba toda la base técnica.'),
  impact = coalesce(impact, 'Una sola fuente de verdad para toda el área financiera, con reportes que se actualizan solos cada mañana.')
where title = 'Lakehouse contable en Microsoft Fabric';

update public.projects set
  industry = coalesce(industry, 'Manufactura'),
  timeframe = coalesce(timeframe, '4 semanas'),
  overview = coalesce(overview, 'Las solicitudes de gasto circulaban por correo y en papel, sin trazabilidad.

Creé una Power App con flujos de aprobación por monto y área, que registra el gasto aprobado en el ERP.'),
  challenge = coalesce(challenge, 'Respetar la política de aprobaciones existente y que el registro contable fuera automático y correcto.'),
  impact = coalesce(impact, 'Las aprobaciones bajaron de 5 días a 1 y cada gasto queda auditado de punta a punta.')
where title = 'App de aprobación de gastos';

update public.projects set
  industry = coalesce(industry, 'Comercial B2B'),
  timeframe = coalesce(timeframe, '6 semanas'),
  overview = coalesce(overview, 'Ventas registraba pedidos en el CRM y contabilidad los volvía a digitar en el ERP.

Construí una integración por API que sincroniza clientes, cotizaciones, pedidos y facturas en ambos sentidos.'),
  challenge = coalesce(challenge, 'Evitar duplicados y resolver conflictos cuando un mismo cliente se editaba en los dos sistemas.'),
  impact = coalesce(impact, 'Cero doble digitación y un ciclo comercial visible de la cotización a la cobranza.')
where title = 'Integración CRM ↔ ERP para el ciclo comercial';

update public.projects set
  industry = coalesce(industry, 'Distribución'),
  timeframe = coalesce(timeframe, '5 semanas'),
  overview = coalesce(overview, 'Gerentes y vendedores pedían a TI reportes puntuales varias veces por semana.

Desarrollé un agente en Teams que entiende preguntas en lenguaje natural, consulta SQL Server y el ERP, y responde con cifras y tablas.'),
  challenge = coalesce(challenge, 'Que el agente respetara los permisos de cada usuario, no inventara cifras y dejara registro de cada consulta.'),
  impact = coalesce(impact, 'Respuestas en segundos sin pasar por TI, con auditoría completa y costos de uso controlados.')
where title = 'Agente que responde preguntas sobre el ERP en lenguaje natural';
