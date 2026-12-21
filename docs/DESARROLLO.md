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
supabase/004_labs_imagenes.sql        Tabla lab_images: fotos del Laboratorio
.github/workflows/deploy.yml  Publicación automática en GitHub Pages
```

## 1. Ver el sitio en local

```bash
python3 -m http.server 8080
# abre http://localhost:8080
```

Sin Supabase configurado, el sitio funciona igual: usa `js/data.js` y el formulario abre tu cliente de correo.

## 2. Configurar Supabase

1. En **SQL Editor**, ejecuta en orden `supabase/schema.sql`, `supabase/002_agentes_y_reservas.sql`, `supabase/003_casos_de_estudio.sql` y `supabase/004_labs_imagenes.sql`.
2. Las claves **no están en el código**. Se guardan como secretos del repositorio en
   **Settings → Secrets and variables → Actions**:
   - `SUPABASE_URL`: por ejemplo `https://xxxx.supabase.co`
   - `SUPABASE_PUBLISHABLE_KEY`: `sb_publishable_...`

   Al publicar, la Action genera `js/env.js` con esos valores.
3. **Para probar en local**, copia `js/env.example.js` como `js/env.js` y rellénalo. Ese archivo está en `.gitignore` y no se sube.

> **Importante:** la clave *publishable* viaja al navegador de cada visitante (así funciona cualquier sitio estático), por lo que se puede ver en el sitio publicado.
> Lo que protege tus datos son las políticas **RLS**: los visitantes solo pueden leer proyectos, servicios y fotos del Laboratorio publicados, y **enviar** mensajes; nadie puede leer, editar ni borrar mensajes.
> **Nunca** uses la clave `service_role` / `sb_secret_...` en este sitio. La Action falla a propósito si detecta una.

**Editar proyectos:** usa *Table Editor → projects*. Pon `published = false` para ocultar un proyecto y `featured = true` para destacarlo a ancho completo. En `visual` puedes elegir `bars`, `nodes`, `layers`, `flow` o `sync`, o poner una imagen en `image_url`.

**Imagen de un proyecto:** en `image_url` puedes escribir una ruta del sitio (`assets/proyectos/erp.jpg`) o la URL pública completa de Supabase Storage (`https://xxxx.supabase.co/storage/v1/object/public/proyectos/erp.jpg`). Para la segunda, sigue los pasos de abajo con un bucket público llamado `proyectos`.

**Leer mensajes:** usa *Table Editor → contact_messages*.

**Llamadas agendadas:** usa *Table Editor → call_bookings*. Cambia `status` a `confirmada` cuando envíes el enlace, o a `cancelada` para liberar el horario. Los horarios disponibles y tu zona horaria se configuran en `js/config.js` → `booking`.

### Fotos del Laboratorio desde Supabase

La página `labs.html` lee las fotos de la tabla `lab_images`, así puedes cambiarlas sin tocar código.
- **Orden:** las filas publicadas se muestran ordenadas por `sort_order`. Las primeras van en los cuadros grandes y, si hay menos fotos que cuadros, se repiten en orden.
- **Respaldo:** si Supabase no está configurado, no responde en 6 segundos o la tabla está vacía, se usa `labsImages` de `js/config.js`.
- **Carga:** los cuadros se dibujan de inmediato y las fotos aparecen con un fundido cuando llegan.

1. **Aplica la migración 004.** En *SQL Editor → New query*, pega todo `supabase/004_labs_imagenes.sql` y pulsa *Run*. Crea la tabla `lab_images` con lectura pública solo de las filas publicadas. Puedes ejecutarla más de una vez sin problema.
2. **Crea el bucket.** En *Storage → New bucket*, escribe el nombre `labs`, activa **Public bucket** y pulsa *Create*. Público quiere decir que cualquiera puede **ver** las fotos con su URL; solo tú, con tu sesión en el panel, puedes subirlas o borrarlas.
3. **Sube las fotos.** Abre el bucket `labs`, pulsa *Upload files* y elige tus fotos. Usa nombres simples, sin espacios: `01.jpg`, `02.jpg`… Conviene que pesen menos de 300 KB, con unos 1200 px en el lado largo.
4. **Copia la URL pública.** Haz clic en cada foto y luego en *Get URL* (o *Copy URL*). Tiene esta forma: `https://xxxx.supabase.co/storage/v1/object/public/labs/01.jpg`.
5. **Agrega las filas.** En *Table Editor → lab_images*, pulsa *Insert → Insert row* y completa:
   - `image_url`: la URL que copiaste. También acepta una ruta del sitio, como `assets/rot-01.jpeg`.
   - `title`: opcional. Es el texto alternativo de la foto.
   - `sort_order`: 1, 2, 3… El número más bajo va primero, en los cuadros grandes.
   - `published`: déjalo marcado. Desmárcalo para ocultar una foto sin borrarla.

   Pulsa *Save*. No completes `id` ni `created_at`: se llenan solos.
6. **Revisa.** Recarga `labs.html`. Si ves las fotos de `js/config.js`, abre la consola del navegador (F12): un aviso "Supabase (lab_images)" indica qué falló. Por ejemplo, que la migración no está aplicada.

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
| Labs (~40 cuadros con etiqueta) | Supabase → tabla `lab_images` (ver "Fotos del Laboratorio desde Supabase"). Respaldo: `js/config.js` → `labsImages: ["assets/labs/01.jpg", …]`. En orden: primero los 10 grandes, luego los medianos. Si hay menos fotos que cuadros, se repiten en orden |

Los textos en latín ("Lorem ipsum…") son de relleno: búscalos en `js/anim/base.js` (`LOREM`), `js/catalog.js`, `js/proyecto.js` y `js/proyectos.js`.
