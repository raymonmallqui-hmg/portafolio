# Portafolio freelance: sistemas, datos y reportes

Sitio estático (HTML + CSS + JS, sin compilación) publicado en **GitHub Pages**, con **Supabase** para los proyectos, los servicios y el formulario de contacto.

## Estructura

```
index.html                  Página principal
css/styles.css              Sistema de diseño (Geist, píldoras, azul cobalto)
js/config.js                ← EDITA AQUÍ: nombre, enlaces, métricas, claves de Supabase
js/data.js                  Datos de respaldo si Supabase no está configurado
js/main.js                  Lógica: carga de datos, filtros, formulario
supabase/schema.sql         Tablas, seguridad (RLS) y datos de ejemplo
.github/workflows/deploy.yml  Publicación automática en GitHub Pages
```

## 1. Ver el sitio en local

```bash
python3 -m http.server 8080
# abre http://localhost:8080
```

Sin Supabase configurado, el sitio funciona igual: usa `js/data.js` y el formulario abre tu cliente de correo.

## 2. Configurar Supabase

1. Crea un proyecto en https://supabase.com.
2. Ve a **SQL Editor**, pega el contenido de `supabase/schema.sql` y ejecútalo.
3. En **Project Settings → API**, copia la **Project URL** y la **anon / publishable key** en `js/config.js`.

> La *anon key* es pública por diseño: la protegen las políticas RLS del esquema (lectura pública de proyectos y solo inserción en mensajes).
> **Nunca** pongas la `service_role` key en este repositorio.

**Editar proyectos:** usa *Table Editor → projects*. Pon `published = false` para ocultar un proyecto y `featured = true` para destacarlo a ancho completo. En `visual` puedes elegir `bars`, `nodes`, `layers`, `flow` o `sync`, o poner una imagen en `image_url`.

**Leer mensajes:** usa *Table Editor → contact_messages*.

## 3. Publicar en GitHub Pages

1. Sube el repositorio a GitHub, en la rama `main`.
2. En el repositorio, ve a **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada `push` a `main` publica el sitio en `https://<usuario>.github.io/<repositorio>/`.

Si el repositorio se llama `<usuario>.github.io`, la URL será `https://<usuario>.github.io/`.

## Personalización rápida

- **Textos del hero y "Sobre mí":** `index.html`.
- **Colores y tipografía:** variables al inicio de `css/styles.css`.
- **Imágenes propias:** colócalas en `assets/` y usa `image_url: "assets/mi-foto.jpg"`.
