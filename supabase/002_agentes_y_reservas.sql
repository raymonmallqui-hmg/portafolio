-- ════════════════════════════════════════════════════════════
-- Migración 002: reservas de llamadas + proyecto de agente de IA.
-- Ejecútala en Supabase → SQL Editor DESPUÉS de schema.sql.
-- Es idempotente.
-- ════════════════════════════════════════════════════════════

-- ── Nuevo tipo de visual para proyectos ────────────────────
alter table public.projects drop constraint if exists projects_visual_check;
alter table public.projects add constraint projects_visual_check
  check (visual in ('bars','nodes','layers','flow','sync','agent'));

-- ── Reservas de llamadas ───────────────────────────────────
create table if not exists public.call_bookings (
  id          bigint generated always as identity primary key,
  slot_start  timestamptz not null,
  name        text not null check (char_length(name) between 1 and 120),
  email       text not null check (char_length(email) between 3 and 200 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  company     text check (company is null or char_length(company) <= 160),
  topic       text check (topic is null or char_length(topic) <= 1000),
  status      text not null default 'pendiente' check (status in ('pendiente','confirmada','cancelada')),
  created_at  timestamptz not null default now()
);

-- Un horario solo puede tener una reserva activa.
create unique index if not exists call_bookings_slot_unique
  on public.call_bookings (slot_start) where status <> 'cancelada';

alter table public.call_bookings enable row level security;

-- Los visitantes solo pueden CREAR reservas futuras (máx. 60 días) en estado pendiente.
-- No pueden leer, editar ni borrar reservas: tú las gestionas desde el panel.
drop policy if exists "public insert booking" on public.call_bookings;
create policy "public insert booking" on public.call_bookings
  for insert to anon, authenticated
  with check (status = 'pendiente' and slot_start > now() and slot_start < now() + interval '60 days');

-- Horarios ocupados: expone SOLO la fecha/hora, nunca los datos de quien reservó.
create or replace function public.booked_slots(from_ts timestamptz, to_ts timestamptz)
returns setof timestamptz
language sql
stable
security definer
set search_path = public
as $$
  select slot_start
  from public.call_bookings
  where status <> 'cancelada'
    and slot_start >= from_ts
    and slot_start <  least(to_ts, from_ts + interval '62 days')
  order by slot_start;
$$;

revoke all on function public.booked_slots(timestamptz, timestamptz) from public;
grant execute on function public.booked_slots(timestamptz, timestamptz) to anon, authenticated;

-- ── Proyecto de ejemplo: agente de IA ──────────────────────
insert into public.projects (title, category, summary, result, tags, visual, featured, sort_order)
select 'Agente que responde preguntas sobre el ERP en lenguaje natural', 'Agentes de IA',
  'Asistente en Teams que consulta SQL Server y el ERP para responder sobre ventas, cobranzas e inventario, con permisos por usuario y registro de cada consulta.',
  'Respuestas en segundos, sin pedir reportes a TI',
  array['Azure OpenAI','Copilot Studio','SQL Server','ERP'], 'agent', false, 6
where not exists (select 1 from public.projects where visual = 'agent');
