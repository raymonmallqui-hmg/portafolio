-- ════════════════════════════════════════════════════════════
-- Migración 004: imágenes del Laboratorio (labs.html).
-- Ejecútala en Supabase → SQL Editor DESPUÉS de schema.sql, 002 y 003.
-- Es idempotente: puedes volver a ejecutarla sin romper nada.
--
-- Cada fila es una foto del lienzo del Laboratorio. La página lee las
-- filas publicadas ordenadas por sort_order: las primeras van en los
-- cuadros grandes y, si hay menos fotos que cuadros, se repiten en orden.
-- Si la tabla está vacía o Supabase no responde, la página usa
-- labsImages de js/config.js.
-- ════════════════════════════════════════════════════════════

-- ── 1. Tabla ────────────────────────────────────────────────
create table if not exists public.lab_images (
  -- Número único que Supabase asigna solo.
  id          bigint generated always as identity primary key,
  -- Dirección de la foto. Puede ser la URL pública de Supabase Storage
  -- (https://TU-PROYECTO.supabase.co/storage/v1/object/public/labs/foto.jpg)
  -- o una ruta del sitio (assets/rot-01.jpeg).
  image_url   text not null
              check (char_length(image_url) <= 1000
                     and image_url ~* '^(https?://|/?assets/)'),
  -- Nombre corto de la foto (opcional). Se usa como texto alternativo.
  title       text check (title is null or char_length(title) <= 160),
  -- Orden en el lienzo: el número más bajo va primero (cuadros grandes).
  sort_order  int  not null default 0,
  -- Desmárcalo para ocultar una foto sin borrarla.
  published   boolean not null default true,
  -- Fecha en que se agregó la fila.
  created_at  timestamptz not null default now()
);

-- Índice para que la consulta de la página (publicadas, por orden) sea rápida.
create index if not exists lab_images_published_order_idx
  on public.lab_images (published, sort_order, id);

-- ── 2. Seguridad (Row Level Security) ───────────────────────
-- Igual que en projects: con RLS activo, nadie puede leer ni escribir
-- salvo lo que permita una política.
alter table public.lab_images enable row level security;

-- Cualquiera puede LEER las fotos publicadas (published = true).
drop policy if exists "public read lab images" on public.lab_images;
create policy "public read lab images" on public.lab_images
  for select to anon, authenticated using (published = true);

-- No hay políticas de insert, update ni delete: solo tú puedes agregar,
-- cambiar o borrar fotos desde el panel de Supabase (Table Editor),
-- que no está sujeto a RLS.

-- ── 3. Ejemplo (opcional) ───────────────────────────────────
-- Para cargar varias fotos de una vez, quita los "--" de las líneas de
-- abajo, cambia las URLs por las tuyas y ejecuta solo ese bloque.
--
-- insert into public.lab_images (image_url, title, sort_order) values
--   ('https://TU-PROYECTO.supabase.co/storage/v1/object/public/labs/01.jpg', 'Equipo en planta', 1),
--   ('https://TU-PROYECTO.supabase.co/storage/v1/object/public/labs/02.jpg', 'Taller de Power BI', 2);
