# Portafolio freelance: sistemas, datos y reportes

Sitio estático (HTML + CSS + JS, sin compilación) publicado en **GitHub Pages**, con **Supabase** para los proyectos, los servicios y el formulario de contacto.

## Estructura

```
index.html                  Inicio
servicios.html              Servicios: agentes de IA, ERP, automatización, datos…
proyectos.html              Casos de estudio (desde Supabase)
contacto.html               Formulario por pasos / Agendar llamada
proyecto.html               Detalle de cada caso de estudio (proyecto.html?id=…)
css/styles.css              Sistema de diseño (Geist, píldoras, azul cobalto)
css/motion.css              Animaciones, panel lateral, preguntas frecuentes, formulario por pasos
js/config.js                ← EDITA AQUÍ: nombre, enlaces, métricas, horarios de llamadas
js/catalog.js               ← EDITA AQUÍ: catálogo de servicios y funciones avanzadas
js/data.js                  Proyectos de respaldo si Supabase no responde
js/layout.js                Navegación, pie de página y utilidades compartidas
js/motion.js                Motor de animaciones: transiciones, textos, nube de tarjetas, cursor
js/main.js, servicios.js, proyectos.js, contacto.js   Lógica de cada página
supabase/schema.sql         Tablas base, seguridad (RLS) y datos de ejemplo
supabase/002_agentes_y_reservas.sql   Reservas de llamadas + proyecto de agente IA
supabase/003_casos_de_estudio.sql     Campos del caso de estudio (resumen, desafío, impacto…)
.github/workflows/deploy.yml  Publicación automática en GitHub Pages
```

## 1. Ver el sitio en local

```bash
python3 -m http.server 8080
# abre http://localhost:8080
```

Sin Supabase configurado, el sitio funciona igual: usa `js/data.js` y el formulario abre tu cliente de correo.

## 2. Configurar Supabase

1. En **SQL Editor**, ejecuta en orden `supabase/schema.sql`, `supabase/002_agentes_y_reservas.sql` y `supabase/003_casos_de_estudio.sql`.
2. Las claves **no están en el código**. Se guardan como secretos del repositorio en
   **Settings → Secrets and variables → Actions**:
   - `SUPABASE_URL`: por ejemplo `https://xxxx.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_...`

   Al publicar, la Action genera `js/env.js` con esos valores.
3. **Para probar en local**, copia `js/env.example.js` como `js/env.js` y rellénalo. Ese archivo está en `.gitignore` y no se sube.

> **Importante:** la clave *publishable* viaja al navegador de cada visitante (así funciona cualquier sitio estático), por lo que se puede ver en el sitio publicado.
> Lo que protege tus datos son las políticas **RLS** de `schema.sql`: los visitantes solo pueden leer proyectos y servicios publicados y **enviar** mensajes; nadie puede leer, editar ni borrar mensajes.
> **Nunca** uses la clave `service_role` / `sb_secret_...` en este sitio. La Action falla a propósito si detecta una.

**Editar proyectos:** usa *Table Editor → projects*. Pon `published = false` para ocultar un proyecto y `featured = true` para destacarlo a ancho completo. En `visual` puedes elegir `bars`, `nodes`, `layers`, `flow` o `sync`, o poner una imagen en `image_url`.

**Leer mensajes:** usa *Table Editor → contact_messages*.

**Llamadas agendadas:** usa *Table Editor → call_bookings*. Cambia `status` a `confirmada` cuando envíes el enlace, o a `cancelada` para liberar el horario. Los horarios disponibles y tu zona horaria se configuran en `js/config.js` → `booking`.

## 3. Publicar en GitHub Pages

1. Sube el repositorio a GitHub, en la rama `main`.
2. En el repositorio, ve a **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada `push` a `main` publica el sitio en `https://<usuario>.github.io/<repositorio>/`.

Si el repositorio se llama `<usuario>.github.io`, la URL será `https://<usuario>.github.io/`.

## Personalización rápida

- **Textos del hero y "Sobre mí":** `index.html`.
- **Colores y tipografía:** variables al inicio de `css/styles.css`.
- **Imágenes propias:** colócalas en `assets/` y usa `image_url: "assets/mi-foto.jpg"`.

## Animaciones

Todas están en `js/motion.js` y `css/motion.css`, sin librerías externas, y respetan la opción del sistema "reducir movimiento".

El análisis detallado del video de referencia (About, Case Studies, Services y Labs) y la elección de tecnología están en [`ANIMACIONES-REFERENCIA.md`](ANIMACIONES-REFERENCIA.md).

| Atributo / clase | Efecto |
|---|---|
| `data-split` | El texto aparece palabra por palabra |
| `data-scrub` | El texto pasa de gris a negro según el scroll |
| `.blur-in` | La imagen entra desenfocada y se enfoca |
| `data-count` | El número cuenta hacia arriba |
| `data-cursor` | Muestra el círculo "↗" que sigue al mouse |
| `#cloud` | Nube de tarjetas del inicio (fotos propias en `config.js` → `cloudImages`) |
