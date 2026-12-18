-- ════════════════════════════════════════════════════════════
-- Esquema del portafolio. Ejecútalo en Supabase → SQL Editor.
-- Es idempotente: puedes volver a ejecutarlo sin romper nada.
-- ════════════════════════════════════════════════════════════

-- ── Servicios ───────────────────────────────────────────────
create table if not exists public.services (
  id          bigint generated always as identity primary key,
  code        text not null,
  title       text not null,
  description text not null,
  sort_order  int  not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ── Proyectos ───────────────────────────────────────────────
create table if not exists public.projects (
  id          bigint generated always as identity primary key,
  title       text not null,
  category    text not null,
  summary     text not null,
  result      text,
  tags        text[] not null default '{}',
  image_url   text,
  link_url    text,
  visual      text not null default 'bars' check (visual in ('bars','nodes','layers','flow','sync','agent')),
  featured    boolean not null default false,
  sort_order  int  not null default 0,
  published   boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ── Mensajes de contacto ────────────────────────────────────
create table if not exists public.contact_messages (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company     text check (company is null or char_length(company) <= 160),
  service     text check (service is null or char_length(service) <= 80),
  message     text not null check (char_length(message) between 1 and 4000),
  handled     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- ── Row Level Security ──────────────────────────────────────
alter table public.services         enable row level security;
alter table public.projects         enable row level security;
alter table public.contact_messages enable row level security;

-- Cualquiera puede LEER servicios y proyectos publicados.
drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services
  for select to anon, authenticated using (published = true);

drop policy if exists "public read projects" on public.projects;
create policy "public read projects" on public.projects
  for select to anon, authenticated using (published = true);

-- Cualquiera puede ENVIAR un mensaje, pero nadie anónimo puede leerlos.
-- Tú los lees desde el panel de Supabase (Table Editor), que ignora RLS.
drop policy if exists "public insert contact" on public.contact_messages;
create policy "public insert contact" on public.contact_messages
  for insert to anon, authenticated with check (handled = false);

-- Sin políticas de update/delete: solo tú, desde el panel, puedes modificar datos.

-- ── SEED (datos de ejemplo: edítalos con tus proyectos reales) ─
insert into public.services (code, title, description, sort_order)
select * from (values
  ('BI',  'Reportes Power BI',        'Tableros financieros, comerciales y operativos conectados a SQL Server, con modelo estrella, DAX y seguridad por fila.', 1),
  ('API', 'Integración con ERP',      'APIs que extraen pedidos, facturas, inventario y asientos contables del ERP y los cargan automáticamente a SQL.', 2),
  ('SQL', 'Bases de datos SQL Server','Modelado, procedimientos almacenados, vistas para reporting y optimización de consultas lentas.', 3),
  ('AZ',  'Docker en Azure',          'Servicios y portales de reportes web en contenedores, desplegados en Azure con CI/CD y monitoreo.', 4),
  ('FB',  'Microsoft Fabric',         'Lakehouse, pipelines y modelos semánticos en Fabric para escalar tu analítica sin servidores propios.', 5),
  ('PA',  'Power Apps',               'Apps de negocio para aprobaciones, registros y flujos internos, integradas con Power Automate.', 6)
) as v(code, title, description, sort_order)
where not exists (select 1 from public.services);

insert into public.projects (title, category, summary, result, tags, visual, featured, sort_order)
select * from (values
  ('Del ERP al tablero financiero en tiempo casi real', 'Power BI',
   'Pipeline completo: una API extrae ventas, cuentas por cobrar y asientos contables del ERP, los carga en SQL Server cada hora y alimenta un tablero Power BI para dirección.',
   'Cierre mensual 3 días más rápido', array['ERP','API','SQL Server','Power BI','DAX'], 'bars', true, 1),
  ('Portal de reportes web desplegado en Azure', 'Docker · Azure',
   'Aplicación web en contenedores Docker sobre Azure que publica reportes operativos para sucursales, con autenticación y actualizaciones automáticas.',
   '+120 usuarios en sucursales', array['Docker','Azure','API REST','SQL'], 'nodes', false, 2),
  ('Lakehouse contable en Microsoft Fabric', 'Microsoft Fabric',
   'Migración de reportes de Excel a un lakehouse en Fabric con pipelines diarios y un modelo semántico único para finanzas.',
   'Una sola fuente de verdad', array['Fabric','Lakehouse','Pipelines','Power BI'], 'layers', false, 3),
  ('App de aprobación de gastos', 'Power Apps',
   'Power App con flujos de Power Automate para solicitar, aprobar y registrar gastos, sincronizada con el módulo contable del ERP.',
   'Aprobaciones de 5 días a 1', array['Power Apps','Power Automate','ERP'], 'flow', false, 4),
  ('Integración CRM ↔ ERP para el ciclo comercial', 'ERP · CRM',
   'Sincronización de clientes, cotizaciones y pedidos entre CRM y ERP para que ventas y contabilidad trabajen con los mismos datos.',
   'Cero doble digitación', array['CRM','ERP','API','SQL Server'], 'sync', false, 5)
) as v(title, category, summary, result, tags, visual, featured, sort_order)
where not exists (select 1 from public.projects);
