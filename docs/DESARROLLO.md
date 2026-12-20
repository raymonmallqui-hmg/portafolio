# Portafolio freelance: sistemas, datos y reportes

Sitio estático (HTML + CSS + JS, sin compilación) publicado en **GitHub Pages**, con **Supabase** para los proyectos, los servicios y el formulario de contacto.

## Estructura

```
index.html                  Inicio
servicios.html              Servicios: agentes de IA, ERP, automatización, datos…
proyectos.html              Casos de estudio (desde Supabase)
contacto.html               Formulario por pasos / Agendar llamada
proyecto.html               Detalle de cada caso de estudio (proyecto.html?id=…)
labs.html                   Labs: lienzo infinito de experimentos que se arrastra
css/styles.css              Sistema de diseño (Geist, píldoras, azul cobalto)
css/motion.css              Animaciones, panel lateral, preguntas frecuentes, formulario por pasos
css/anim.css                Marcos de imagen (.ph) y animaciones con GSAP de cada vista
js/anim/                    Animaciones con GSAP: base.js, about.js, cases.js, services.js, labs.js, bubble.js (efecto burbuja del pie)
js/config.js                ← EDITA AQUÍ: marca, foto, resumen, redes, precios, testimonio, cierre del pie, métricas
js/catalog.js               ← EDITA AQUÍ: catálogo de servicios y funciones avanzadas
js/data.js                  Proyectos de respaldo si Supabase no responde
js/layout.js                Navegación, pie de página y utilidades compartidas
js/motion.js                Motor de animaciones: transiciones, textos, cursor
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

- **Marca:** `js/config.js` → `profile.brand` ("raymonmallqui.studio"; la parte antes del primer punto va en negrita).
- **Textos del hero:** `index.html`, `proyectos.html` y `servicios.html` (frase pequeña `.hero-note` y titular `h1`).
- **Foto, resumen y redes ("Quién soy"):** `js/config.js` → `profile.photo`, `profile.bio` (párrafos separados por una línea en blanco), `linkedin`, `github`, `instagram`, `whatsapp`, `email`.
- **Testimonio en Proyectos:** `js/config.js` → `testimonial`.
- **Cierre del pie de página ("¿Tienes un proyecto en mente?"):** `js/config.js` → `footerCta`.
- **Precios (Servicios → "Elige cómo trabajamos juntos"):** `js/config.js` → `pricing`. `monthly.tiers` son los dos planes del botón de arriba (nombre, precio y lista); `project.price` es el "Desde". Los precios actuales son de ejemplo.
- **Preguntas frecuentes:** `js/catalog.js` → `window.FAQ`.
- **Colores y tipografía:** variables al inicio de `css/styles.css`.
- **Imágenes propias:** colócalas en `assets/` y usa `image_url: "assets/mi-foto.jpg"`.

## Animaciones

Hay dos capas, y las dos respetan la opción del sistema "reducir movimiento":

- `js/motion.js` y `css/motion.css`: efectos generales, sin librerías.
- `js/anim/*.js` y `css/anim.css`: las animaciones de About, Case Studies, Services y Labs, hechas con **GSAP 3** (gratis, se carga desde jsDelivr; no hay que instalar nada).
- Servicios usa además **Three.js** (también desde jsDelivr, solo en esa página) para la cinta 3D que se disuelve en una malla y luego en anillos, elipses y la línea en arco. Si el navegador no tiene WebGL, la animación empieza directamente en los anillos. En celulares y con "reducir movimiento" se muestra la lista de servicios sin animación.
- `js/anim/bubble.js`: al pasar el mouse sobre la marca gigante del pie de página, una lente la deforma (filtro SVG de desplazamiento animado con GSAP).

El análisis detallado del video de referencia (About, Case Studies, Services y Labs) y la elección de tecnología están en [`ANIMACIONES-REFERENCIA.md`](ANIMACIONES-REFERENCIA.md).

| Atributo / clase | Efecto |
|---|---|
| `data-split` | El texto aparece palabra por palabra |
| `data-scrub` | El texto pasa de gris a negro según el scroll |
| `.blur-in` | La imagen entra desenfocada y se enfoca |
| `data-count` | El número cuenta hacia arriba |
| `data-cursor` | Muestra el círculo "↗" que sigue al mouse |

### Agregar tus imágenes a los marcos vacíos

Cada cuadro gris con un icono y una etiqueta ("Foto 3", "Captura 2"…) es un marco `.ph` con un atributo `data-src` vacío. Para llenarlo, pon la imagen en `assets/` y escribe su ruta en `data-src`. La animación sigue igual; solo cambia el contenido.

| Dónde | Qué editar |
|---|---|
| Inicio: imágenes que giran (12) | `index.html`, sección `.rotator`: `<figure class="ph rot-item" data-src="assets/…">` |
| Inicio: álbum con profundidad (16) | `index.html`, sección `.album`: cada `.album-item`. `--x` y `--y` son su posición; `near`, `mid` o `far` su capa |
| Inicio: foto principal que sale del álbum | `index.html`: `#thesis-visual` |
| Inicio y Servicios: tu foto grande ("Quién soy") y la miniatura de la FAQ | `js/config.js` → `profile.photo: "assets/yo.jpg"` |
| Casos de estudio | `image_url` de cada proyecto (Supabase o `js/data.js`). Las capturas del detalle ("Captura 1–8", "Antes/Después") están en `js/proyecto.js` |
| Servicios: línea en arco | `js/catalog.js` → `window.TIMELINE` (título y texto de cada punto) |
| Servicios: Estrategia / Diseño / Desarrollo | `js/catalog.js` → `window.SERVICE_GROUPS`: `image` reemplaza el objeto animado; `items` son los códigos del catálogo |
| Labs (~40 cuadros con etiqueta) | `js/config.js` → `labsImages: ["assets/labs/01.jpg", …]`, en orden: primero los 10 grandes, luego los medianos. Si hay menos fotos que cuadros, se repiten en orden |

Los textos en latín ("Lorem ipsum…") son de relleno: búscalos en `js/anim/base.js` (`LOREM`), `js/catalog.js`, `js/proyecto.js` y `js/proyectos.js`.
