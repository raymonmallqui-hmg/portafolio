# Referencia de animaciones: análisis del video

Este documento describe, cuadro por cuadro, lo que se ve en el video de referencia (`pagina web v2.mp4`, sitio microdose.studio). Sirve de guía para reproducir **el comportamiento** de las animaciones en este portafolio, con contenido propio:

- **Fotos:** se sustituyen por **cuadros vacíos con movimiento**, a los que luego se les agregará la imagen.
- **Textos:** se sustituyen por **párrafos de relleno**, que luego se reescribirán.
- **Marca, logos, nombres y capturas** del sitio de referencia: **no se copian**.

> **Cómo se analizó:** el video dura 3 min 39 s, a 1912 × 1006 px y 30 fps. Primero se revisó un cuadro por segundo (219 cuadros) para ubicar cada vista. Después, los tramos con animación se revisaron a 3–6 cuadros por segundo. Los tiempos `mm:ss` son del video. Las medidas en px son estimadas para una pantalla de ~1900 px de ancho.

---

## Índice de tiempos del video

| Tramo | Vista | Qué ocurre |
|---|---|---|
| 00:00 – 00:04 | About | Hero con título grande y texto pequeño arriba a la derecha |
| 00:04 – 00:27 | About | **Carrusel de imágenes rotativas** (anillo → pila → deriva con foco) |
| 00:27 – 00:31 | About | Párrafos que pasan de gris a negro con el scroll |
| 00:31 – 00:35 | About | **Álbum de fotos** que sube en parallax; una foto crece y pasa a la sección siguiente |
| 00:35 – 00:39 | About | Bloque foto + texto; «Numbers that define us» con título fijo |
| 00:39 – 00:48 | About | Lista de casos, equipo, llamada a la acción y pie de página |
| 00:48 – 01:16 | Case Studies | Clic en un caso → transición → **página de detalle** |
| 01:16 – 01:33 | Case Studies | **Índice de casos**: tarjetas en zigzag, testimonio, logos |
| 01:33 – 01:55 | Case Studies | Otro detalle: **comparador antes/después** y galerías |
| 01:57 – 02:12 | Services | Hero, logos, **cinta 3D** que se disuelve en órbitas |
| 02:12 – 02:17 | Services | **Línea de tiempo horizontal** con 12 servicios |
| 02:17 – 02:18 | Services | Órbitas con texto y botón centrales |
| 02:18 – 02:58 | Services | **Estrategia / Diseño / Desarrollo**: tarjetas con objeto 3D en movimiento + panel lateral |
| 02:58 – 03:08 | Services | Precios y preguntas frecuentes |
| 03:08 – 03:26 | Labs | **Lienzo infinito arrastrable** con tarjetas y zoom a modal |
| 03:26 – 03:39 | Global | Modal «Get in touch» (formulario y agenda) |

---

## 0. Elementos globales (en todas las vistas)

Aparecen en todas las páginas del video. La mayoría **ya existe** en `js/motion.js` y `css/motion.css`.

| Elemento | Qué se ve | ¿Existe en el sitio? |
|---|---|---|
| Transición entre páginas | Fondo degradado vacío. El nombre de la marca aparece letra por letra en el centro (~0,6 s) y el velo se retira. | Sí (`veil`) |
| Barra de anuncio | Franja azul arriba con texto y botón «Read more». Desaparece al hacer scroll. | No |
| Menú tipo píldora | Píldora gris translúcida con 4 enlaces y botón azul. El enlace activo tiene un fondo blanco que se desliza al pasar el mouse. Cuando el contenido pasa por debajo, la píldora muestra un degradado oscuro en sus bordes para que el texto se siga leyendo. | Sí (indicador deslizante), sin el degradado |
| Regla lateral derecha | ~30 líneas horizontales finas. Las cercanas a la posición actual se alargan, como un *dock*, e indican el avance del scroll. | Sí (`initRuler`) |
| Fondo | Degradado de malla suave (rosa arriba a la izquierda, lila arriba a la derecha, durazno abajo) y una cuadrícula muy tenue. | Parcial |
| Títulos | Aparecen palabra por palabra, de gris claro a negro, como un barrido de izquierda a derecha (~0,8 s). | Sí (`data-split`) |
| Párrafos | Pasan de gris a negro según el avance del scroll. | Sí (`data-scrub`) |
| Imágenes | Entran desenfocadas, desplazadas ~40 px hacia abajo y con escala 0,96; se enfocan al entrar en pantalla. | Sí (`.blur-in`) |
| Cursor sobre tarjetas | Círculo gris translúcido de ~64 px con una flecha «↗» que sigue al mouse. | Sí (`data-cursor`) |
| Pie de página | Marca de agua gigante con el nombre del estudio, recortada en el borde inferior. | No |

---

## 1. About us

### 1.1 Hero (00:00 – 00:04)
- Texto pequeño gris de 2 líneas, alineado a la derecha, en la parte superior.
- Título grande de 3 líneas (~56 px, peso normal, interlineado ajustado), alineado a la izquierda, en la mitad inferior de la pantalla.
- Al hacer scroll, el título sube a velocidad normal y pasa por debajo del menú, que muestra el degradado oscuro.

### 1.2 Imágenes rotativas (00:04 – 00:27) ★ solicitada

Es un **bucle automático por tiempo**, no por scroll. Se reproduce mientras la sección está en pantalla. Tiene **4 fases** que se repiten:

**Fase A: anillo (≈1,0 s).** Ejemplos en el video: 00:05.5 – 00:06.0, 00:08.25 – 00:09.0, 00:22.5 – 00:23.0 y 00:25.25 – 00:26.0.
- 8 miniaturas de ~140 × 100 px forman un **círculo** de ~260 px de radio, centrado.
- El anillo **gira lento en sentido horario** (~20° en 0,75 s) y a la vez **se expande**: nace con radio pequeño y crece.
- Al final de la fase, las miniaturas más alejadas se desenfocan y se dispersan hacia los lados para dar paso a la fase D.

**Fase B: pila (≈0,25 – 0,5 s).** Ejemplos: 00:06.25, 00:07.75 – 00:08.0, 00:23.25 y 00:25.0.
- Las 8 miniaturas **convergen al centro** y quedan apiladas con pequeños desfases (±8 px) y rotaciones mínimas (±2°), como un mazo de cartas.
- La de arriba crece hasta ~480 × 340 px.

**Fase C: imagen única (≈1,5 s).** Ejemplos: 00:06.5 – 00:07.5 y 00:23.5 – 00:24.75.
- Una sola imagen, nítida y centrada, de ~480 × 340 px, con esquinas redondeadas de ~6 px.
- Respira apenas: escala de 1 a 1,01.
- Después vuelve a la **pila** (fase B) y se abre en **anillo** (fase A).

**Fase D: deriva con foco (≈13 s).** Ejemplos: 00:09.25 – 00:22.0 y 00:26.25 en adelante.
- Siempre hay **3 imágenes visibles**:
  - **Centro:** nítida, ~420 × 300 px, ligeramente arriba del centro.
  - **Izquierda abajo:** desenfocada (blur ~10 px), ~300 × 220 px.
  - **Derecha abajo o arriba:** desenfocada, ~300 × 220 px.
- Cada **~1,3 s** el conjunto avanza **de derecha a izquierda**:
  1. La imagen de la derecha se enfoca, crece y ocupa el centro.
  2. La del centro se desenfoca, se achica y baja a la izquierda.
  3. La de la izquierda sale por la esquina inferior izquierda con un desvanecido.
  4. Una nueva imagen entra desde fuera de la pantalla por la derecha, desenfocada.
- Las posiciones verticales varían un poco en cada paso (±40 px), así que el movimiento parece orgánico y no un carrusel rígido.
- Curva de animación suave de entrada y salida (*ease in-out*), ~0,9 s por transición.
- Tras ~10 pasos, las imágenes se recogen otra vez en **anillo**, y el ciclo reinicia.

**Adaptación pedida: sin fotos.** Cada imagen será un **cuadro vacío**:
- Fondo con un degradado muy suave y un borde de 1 px.
- Etiqueta pequeña («Foto 1», «Foto 2»…) que indica dónde irá cada imagen.
- Un atributo `data-src` vacío, para colocar la imagen después sin tocar el JavaScript.
- El movimiento, el desenfoque, la escala y el anillo funcionan igual con o sin foto.

### 1.3 Párrafos de gris a negro (00:27 – 00:31)
- Tres párrafos centrados en una columna de ~640 px.
- El primero entra en gris claro. A medida que se hace scroll, cada palabra pasa a negro en orden de lectura.
- La frase corta final («Every pixel matters.») se activa al último.
- Ya existe: `data-scrub`.

### 1.4 Álbum de fotos (00:31 – 00:35) ★ solicitada

Es una animación **por scroll**: no avanza sola.
- Aparecen **~16 fotos** dispersas por toda la pantalla, en **3 tamaños**, que simulan profundidad:

| Capa | Tamaño | Aspecto | Velocidad al hacer scroll |
|---|---|---|---|
| Lejana | ~50 × 40 px | Oscuras, desenfocadas (blur ~3 px), esquinas muy redondeadas | La más lenta (~0,6×) |
| Media | ~140 × 100 px | Nítidas, sin sombra | Normal (1×) |
| Cercana | ~210 × 150 px | Nítidas, con una sombra leve | La más rápida (~1,4×) |

- Todas suben con el scroll, cada capa a su propia velocidad (**parallax**). Por eso se cruzan entre sí y se ve un efecto 3D.
- Las posiciones están repartidas de forma irregular. No hay cuadrícula visible.
- **Transición a la sección siguiente** (00:34.3 – 00:35.3): una foto de la capa cercana **crece** de ~210 px a ~560 × 420 px y **baja hacia la izquierda** hasta su lugar en el bloque «foto + texto». Las demás siguen subiendo y salen por arriba.
- A la derecha de esa foto aparece el texto, de gris a negro.

**Adaptación pedida:** los 16 elementos serán cuadros vacíos sin fondo de imagen. Los de la capa lejana serán gris oscuro translúcido y los de las capas media y cercana tendrán un fondo claro con borde. Cada uno tendrá su `data-src` para la foto.

> El sitio ya tiene `#cloud` (nube de tarjetas 3D en la portada), con una lógica parecida. Se puede reutilizar su bucle de scroll.

### 1.5 Bloque foto + texto (00:35 – 00:37)
- Foto a la izquierda (~560 × 420 px). A la derecha, un texto mediano de 6 líneas y un párrafo pequeño gris debajo.
- La foto sigue moviéndose apenas (parallax de ~30 px) mientras el texto sube a velocidad normal.

### 1.6 «Numbers that define us» (00:37 – 00:39)
- Dos columnas. A la izquierda, el título queda **fijo** (*sticky*) mientras la columna derecha sube.
- A la derecha hay 4 filas: número grande a la izquierda y descripción pequeña a la derecha, separadas por líneas finas.
- Los números cuentan hacia arriba al aparecer. Ya existe: `data-count`.

### 1.7 Casos, equipo y cierre (00:39 – 00:48)
- Casos en **zigzag**: imagen grande, después 2 columnas desfasadas en altura y luego otra imagen grande. Cada imagen entra con `.blur-in`.
- Equipo: 2 retratos lado a lado, con nombre, bio y enlaces.
- Llamada a la acción centrada («Got a project in mind?»), botón azul, iconos y pie de página con la marca de agua.

---

## 2. Case Studies ★ solicitada

### 2.1 Índice de casos (01:16 – 01:33)

**Hero**
- Texto pequeño a la derecha y título grande de 3 líneas.
- El título se revela palabra por palabra, con un barrido de gris a negro. Se ve la palabra «fut…» a medio aparecer en 01:21.

**Lista en zigzag**
- **Fila 1:** una tarjeta grande (~1060 × 520 px) con la imagen arriba y, debajo:
  - el nombre del cliente en gris pequeño;
  - un título de 2 líneas;
  - una etiqueta tipo píldora oscura («Healthcare»).
- **Filas 2 en adelante:** 2 columnas **desfasadas en altura**. La izquierda empieza ~160 px más arriba que la derecha, y las tarjetas alternan formato:
  - horizontal (~420 × 240 px);
  - vertical (~310 × 410 px);
  - a veces, a lo ancho de la columna.
- **Testimonio intercalado:** en lugar de una tarjeta va un bloque con:
  - una etiqueta píldora («Testimonials»);
  - una cita de 4 líneas;
  - un avatar circular con nombre y cargo.
- **Tarjeta «próximamente»:** una tarjeta con una píldora borrosa (*glass*) encima de la imagen que dice «Coming soon».

**Hover y entrada**
- Al pasar el mouse por una imagen aparece el **cursor circular «↗»**. La imagen hace un zoom muy leve (1 → 1,03).
- Las tarjetas entran desenfocadas desde abajo, con `.blur-in`. Se ve claramente en 01:24, con las dos tarjetas grises borrosas.

**Muro de logos**
- 2 filas de logos grises al 40 % de opacidad.
- La fila superior se desvanece hacia arriba con una máscara de degradado.

**Adaptación pedida:**
- Textos de relleno: cliente «Cliente ejemplo», título de 2 líneas tipo *lorem*, etiqueta «Categoría».
- Las imágenes serán **cuadros vacíos** con la misma proporción que las del video: horizontal 16:9, vertical 3:4 y ancha 2:1.

### 2.2 Transición tarjeta → detalle (00:57 – 01:00)
1. Clic en la imagen: el **texto de la tarjeta desaparece** (~200 ms) y **la imagen se queda sola** en su lugar.
2. Aparece la página nueva. La imagen está en la misma posición y, **en ~400 ms, baja y se desvanece** mientras entra el hero del detalle.
3. Es una transición de **elemento compartido**.

**Cómo hacerlo:** con la **View Transitions API** entre documentos, usando la regla CSS `@view-transition { navigation: auto; }` y un `view-transition-name` en la imagen. Funciona sin librerías en Chrome, Edge y Safari reciente. En otros navegadores se usa el velo actual como respaldo.

### 2.3 Página de detalle (01:00 – 01:16 y 01:33 – 01:55)

**Hero**
- Fila de etiquetas píldora oscuras («Services: …»).
- Título grande de 4 líneas: el **nombre del cliente en gris** y el resto en negro. Se revela palabra por palabra.

**Fila de datos**
- 3 columnas: **Industria · Etapa · Periodo**. Cada una tiene una etiqueta gris pequeña y el valor debajo.
- Aparecen con un desvanecido de ~0,4 s, en cascada.

**Imagen principal**
- Ocupa todo el ancho del contenedor (~1060 × 580 px), con esquinas de ~16 px.
- Entra desde abajo; mientras sube, **crece de escala 0,92 a 1**.

**Bloques de texto (Overview, The challenge, The impact)**
- 2 columnas: título mediano a la izquierda y 2 párrafos a la derecha.
- Entran desenfocados (*blur-in*). En el video se ven borrosos mientras están en el tercio inferior de la pantalla.

**Galerías**
- **Marco grande:** un contenedor gris claro con degradado y esquinas de 16 px, con una captura centrada dentro. El marco es un **cuadro vacío con un cuadro interior**.
- **Par de 2 columnas:** dos marcos de ~420 × 330 px.
- **Bento de 3 × 2:** 6 marcos pequeños de tamaños mixtos.

**Comparador antes/después (01:44 – 01:48)**
- Dos versiones de la misma imagen superpuestas (oscura a la izquierda y clara a la derecha), con una línea vertical divisoria.
- La línea tiene un **asa circular** de ~40 px con el ícono «↔».
- Se arrastra con el mouse y la división sigue al cursor sin retraso.
- Con cuadros vacíos funciona igual: un lado gris oscuro y otro gris claro, cada uno con su etiqueta, «Antes» y «Después».

**Casos relacionados**
- Título «Related Case Studies» con un enlace «see all» a la derecha.
- 2 tarjetas debajo.

**Adaptación pedida:**
- Todos los títulos y párrafos serán texto de relleno.
- Todas las imágenes serán marcos vacíos con su `data-src`.

---

## 3. Services ★ solicitada

### 3.1 Hero (01:57 – 02:03)
- Píldora con un punto verde («Accepting new projects»).
- Título grande de 2 líneas, párrafo y botón azul.
- Fila de 7 logos grises, que aparecen en cascada de izquierda a derecha.

### 3.2 Cinta 3D → órbitas (02:03 – 02:12)
Es el objeto 3D de entrada, **antes** de la línea de tiempo. Se controla **con el scroll**:

| Tiempo | Qué se ve |
|---|---|
| 02:03 – 02:06 | Una **cinta de Möbius** satinada (degradado naranja → magenta → lila) sube desde abajo y gira lentamente sobre su eje. |
| 02:06 – 02:08 | El color **se borra en manchas**, como pintura que se disuelve, y queda una cinta **blanca con una malla tenue**. |
| 02:08 – 02:10 | La cinta blanca se **deshace en líneas**: aparecen 6–8 **elipses de alambre** (órbitas) desde sus bordes. Algunas manchas de color siguen brillando en los bordes. |
| 02:10 – 02:12 | Quedan solo las órbitas. Se cierran en 2 elipses y después se **aplanan en una sola línea horizontal**, que es la línea de tiempo. |

> Este efecto necesita WebGL (Three.js, Spline o un video). No lo pediste. Si lo quieres, la versión simple es: **elipses SVG** que se dibujan y se aplanan en la línea de tiempo, sin la cinta 3D.

### 3.3 Línea de tiempo horizontal (02:12 – 02:17) ★ la animación central

**Estructura**
- La sección se queda **fija en pantalla** (*pinned*). Mientras el usuario hace scroll hacia abajo, el contenido se desplaza **hacia la izquierda**: es un scroll horizontal guiado por el vertical.
- **La línea:**
  - Una sola línea de 1,5 px que cruza toda la pantalla, apenas **curva**, como una onda muy suave (~20 px de amplitud).
  - Tiene un **degradado de color**: magenta a la izquierda, naranja/durazno en el centro y lila/azul a la derecha.
  - Hacia el borde derecho se desvanece en blanco.
- **Los 12 nodos de servicio**, separados ~360 px entre sí:
  - Product Design
  - AI-Native Features
  - UX Research
  - Branding
  - Deck Design
  - Wireframing
  - Prototyping
  - Design Systems
  - Website Design
  - Launch Video
  - Web Development
  - Mobile App Development
- **Cada nodo** tiene:
  - un **círculo** pequeño hueco de 8 px sobre la línea;
  - el **título** (~15 px, negro) encima, alineado a la izquierda del círculo;
  - una **descripción** de 1 línea (~11 px, gris) debajo.

**Comportamiento durante el scroll**
- Se ven **2 o 3 nodos** a la vez.
- **Nodo activo** (el que está más a la derecha antes del borde):
  - Un **tramo azul/violeta** de ~60 px se dibuja sobre la línea, desde el círculo hacia la derecha.
  - Al final del tramo hay un punto sólido.
  - El título pasa de **gris claro a negro**.
- **Nodo que sale por la izquierda:** su texto se desvanece y la línea mantiene su color.
- **Nodo que entra por la derecha:** su texto aparece en gris tenue y se oscurece al acercarse.
- La línea **ondula un poco**: la curva se desplaza al compás del scroll, como si «respirara».
- El avance va **de un nodo a otro** cada ~0,5 s de scroll en el video. Es continuo, sin saltos.

**Salida (02:17 – 02:18)**
- Después del último nodo, la línea se **curva hacia arriba** y se cierra otra vez en **2 elipses grandes**: una horizontal y otra inclinada ~60°.
- En el centro aparece el texto «One senior team. From first decisions to the next release.» con un botón azul. Las elipses giran despacio.
- Con más scroll, las elipses suben y salen por arriba.

**Adaptación**
- Los 12 nodos serán tus servicios: ERP, CRM, Power BI, Fabric, SQL Server, APIs, agentes de IA y los demás.
- La descripción será texto de relleno, para cambiarla luego.

### 3.4 Estrategia, Diseño, Desarrollo con imagen en movimiento (02:18 – 02:58) ★ solicitada

**Título:** «Strategy, design, and development. Together from day one.» Son 2 líneas centradas, con revelado palabra por palabra.

**3 tarjetas grandes** (~1060 × 520 px, esquinas de 20 px, fondo gris claro), **alternadas**:

| # | Panel de texto (blanco, ~1/3 del ancho) | Panel de imagen (gris, ~2/3) | Objeto en movimiento |
|---|---|---|---|
| 1 | **A la izquierda** · Product Strategy | A la derecha | Un **cubo** de cubitos blancos y lilas que **se arma y se desarma**: los cubitos salen volando del centro y vuelven. Tiene un núcleo rosa/rojo. |
| 2 | **A la derecha** · Design | A la izquierda | Una **cápsula** (píldora) blanca y magenta que **gira** sobre sí misma y cambia de orientación. |
| 3 | **A la izquierda** · Development | A la derecha | Una **bandeja** isométrica con barras redondeadas que flota y gira despacio. |

**Panel de texto de cada tarjeta**
- Título.
- Párrafo de 5 líneas en gris.
- **Lista de 3 ítems** con «+ Nombre» a la izquierda y el número a la derecha (01–09, numeración continua entre las 3 tarjetas), separados por líneas finas.

**Entrada de cada tarjeta**
- Sube desde abajo **desenfocada y con escala 0,94**, y se enfoca al llegar. Se ve en 02:40.25 – 02:41.0.
- La anterior sigue subiendo con normalidad. No se apilan.

**El objeto 3D**
- Se mueve **en bucle continuo** (no depende del scroll), con una **sombra elíptica difusa** debajo que acompaña el movimiento.
- Además, al hacer scroll se mueve un poco en vertical (parallax).

**Hover sobre un ítem**
- El texto se oscurece y aparece el cursor de mano.

**Clic en un ítem → panel lateral** (02:20 – 02:24)
- El fondo se **desenfoca y se aclara** (*backdrop* blanco translúcido con blur de ~12 px).
- Desde la derecha entra un **panel** (~600 px de ancho, esquinas de 20 px) con:
  - título;
  - subtítulo gris;
  - botón «×»;
  - una **ilustración de líneas** que **se dibuja**: elipses y una curva que avanzan como un trazo (SVG `stroke-dashoffset`, ~1 s). Por ejemplo, una órbita con un punto que recorre un camino hasta un objetivo concéntrico.
- Debajo hay 3 bloques: «How it works», «The outcome» y «What you get», este último con una lista de viñetas circulares.
- Al final, un botón azul y una nota pequeña.
- El panel tiene **scroll propio**.
- Al cerrar, el panel vuelve a la derecha y el fondo recupera la nitidez.

**Adaptación pedida**
- Las 3 tarjetas serán **Estrategia, Diseño y Desarrollo**, o los nombres que prefieras.
- El panel de imagen será un **cuadro vacío** con un **objeto en movimiento de relleno**: una forma CSS simple, un cubo o una cápsula, que flota y gira en bucle. Así la animación se ve desde ya y luego se reemplaza por tu imagen, GIF, video o modelo 3D.
- El panel lateral y su ilustración de líneas en SVG se pueden incluir, también con texto de relleno.

### 3.5 Precios y preguntas frecuentes (02:58 – 03:08)

No lo pediste; se describe como referencia.

**Precios**
- 2 tarjetas.
- La destacada tiene un borde con degradado rosa a lila y la etiqueta «MOST POPULAR».
- Selector de 2 opciones con un indicador deslizante.
- Lista con marcas verdes.

**Preguntas frecuentes**
- A la izquierda: título fijo, avatares y un enlace.
- A la derecha: preguntas numeradas. El «+» rota a «×» y la respuesta se despliega con altura animada.
- El sitio ya tiene preguntas frecuentes en `css/motion.css`.

---

## 4. Labs ★ solicitada

### 4.1 Entrada (03:08 – 03:10)
- Aparece el velo con la marca y después el lienzo.
- Las tarjetas **aparecen escalonadas** desde el centro hacia afuera, con desvanecido y escala de 0,9 a 1.

### 4.2 Lienzo infinito arrastrable (03:10 – 03:26)

**Fondo y profundidad**
- El fondo es el degradado de malla, con la palabra **«Labs» gigante** (~200 px) en el centro al ~8 % de opacidad, detrás de todo.
- Hay **~80 tarjetas** repartidas en **3 capas de profundidad**:

| Capa | Cantidad aprox. | Tamaño | Aspecto | Velocidad al arrastrar |
|---|---|---|---|---|
| Lejana | 40 | 60–110 px | **Rectángulos grises translúcidos**, sin contenido, un poco desenfocados | 0,5× |
| Media | 30 | 120–220 px | Miniaturas nítidas, esquinas de 6 px | 1× |
| Cercana | 10 | 260–420 px | Tarjeta con **marco claro** (*padding* de ~12 px, fondo gris perla) y una sombra suave | 1,3× |

> Ojo: en el video, la capa lejana **ya son cuadros grises sin imagen**. Tu versión con solo cuadros se va a ver muy parecida.

**Arrastre**
- El cursor es una **mano** (`grab`) y cambia a `grabbing` mientras se arrastra.
- Al soltar, el lienzo sigue moviéndose por **inercia** (~0,6 s de frenado).
- Cada capa se desplaza a su propia velocidad (**parallax**).
- El lienzo **no tiene bordes**: las tarjetas que salen por un lado reaparecen por el otro.
- La rueda del mouse o el trackpad también desplazan el lienzo.

**Hover**
- La tarjeta bajo el cursor **crece** (escala ~1,1) y **pasa al frente**.
- Si es de la capa media, gana el marco claro y la sombra.

**Clic → zoom a modal** (03:19.5 – 03:21)
- La tarjeta **crece desde su posición** hasta el centro (~75 % del ancho de la pantalla). Es una animación *FLIP* de ~0,5 s con una curva suave.
- El resto del lienzo se **desenfoca y se aclara**. Arriba a la derecha aparece un «×».
- Al cerrar, la tarjeta **vuelve a su lugar** con la animación inversa.

**Adaptación pedida**
- Todas las tarjetas serán **cuadros**: los lejanos grises translúcidos, y los medios y cercanos con fondo claro, borde y etiqueta, cada uno con su `data-src`.
- Al agregar las imágenes, el arrastre, el parallax, el hover y el zoom siguen funcionando igual.
- El sitio no tiene página Labs: se crearía `labs.html`.

---

## 5. Modal «Get in touch» (03:26 – 03:39)

No lo pediste; se describe como referencia.

- Pantalla completa con fondo claro y degradados en la parte inferior. Logo arriba a la izquierda y «×» arriba a la derecha.
- Título «Get in touch» y un selector de 2 pestañas, «Send message» y «Book a call», con un indicador blanco deslizante.
- **Send message:** formulario por pasos con los botones «Back» y «Send message».
- **Book a call:** calendario incrustado de Cal.com, con días disponibles en gris, el día elegido en negro y una lista de horarios.
- El sitio ya tiene un equivalente en `contacto.html`, con pasos y reserva.

---

## 6. ¿Hace falta otro lenguaje? Qué tecnología usar

**No hace falta ningún lenguaje nuevo.** Todo lo que pediste se hace con **HTML + CSS + JavaScript**, lo mismo que ya usa el sitio. Además, el sitio sigue siendo estático y se publica igual en GitHub Pages, sin compilación.

### Opciones

| Opción | Qué es | Ventajas | Desventajas | Veredicto |
|---|---|---|---|---|
| **JavaScript propio** (como el `motion.js` actual) | Código a mano, sin librerías | Sin dependencias; ya hay un motor de scroll | El fijado y el scroll horizontal (Services), la inercia (Labs) y el FLIP llevan mucho código y hay que afinarlos a mano | Sirve para About y Case Studies |
| **GSAP** (por CDN) | Librería de animación en JavaScript, gratuita con todos sus *plugins* | `ScrollTrigger` resuelve el fijado y el scroll horizontal de la línea de tiempo; `Draggable` + `InertiaPlugin` hacen el lienzo de Labs; `Flip` hace el zoom a modal | Unos ~70 KB más | **Recomendada** para Services y Labs |
| **View Transitions API** | Función nativa del navegador | La transición tarjeta → detalle de Case Studies con muy poco CSS | No funciona en todos los navegadores (hay respaldo) | Recomendada para 2.2 |
| **Node.js + Vite / React + Motion** | Entorno de desarrollo con compilación | Componentes reutilizables y animaciones declarativas | Hay que **migrar todo el sitio** y agregar un paso de compilación al despliegue | **No hace falta** ahora |
| **Figma** (Smart Animate) | Prototipo interactivo | Sirve para **diseñar y probar** tiempos y posiciones antes de programar | **No exporta** código de scroll ni de arrastre utilizable | Sirve como boceto, no como solución |
| **Spline / Rive / Lottie** | Editores visuales de 3D o animación que exportan a la web | Ideales para los **objetos en movimiento** de Services (cubo, cápsula) y la cinta 3D | Archivos más pesados; es otra herramienta que aprender | Para cuando reemplaces los objetos de relleno |
| **Three.js** | 3D en WebGL | Única forma de hacer la cinta de Möbius tal cual | Complejo; no lo pediste | Opcional |

### Recomendación
1. **Mantener HTML/CSS/JS** y la estructura actual (`js/motion.js`, `css/motion.css`).
2. **Agregar GSAP por CDN**, igual que hoy se carga Supabase. Se usaría solo en Services (línea de tiempo fijada) y Labs (arrastre con inercia y zoom). No requiere Node ni compilación.
3. **About y Case Studies** se hacen con el motor propio, que ya tiene un bucle de scroll, `blur-in`, `split`, `scrub` y cursor, más la View Transitions API.
4. **Figma** es opcional y sirve para diseñar. **Spline o Rive** sirven para producir después los objetos en movimiento reales.

---

## 7. Plan para el código (siguiente paso)

| Vista pedida | Página del sitio | Archivos nuevos | Reutiliza |
|---|---|---|---|
| About: imágenes rotativas + álbum | `index.html` (sección «Sobre mí») | `js/anim/about.js`, estilos en `css/anim.css` | Bucle de scroll, `#cloud`, `data-scrub` |
| Case Studies: índice + detalle | `proyectos.html`, `proyecto.html` | `js/anim/cases.js` | `.blur-in`, `data-cursor`, `data-split` |
| Services: línea de tiempo + 3 tarjetas + panel | `servicios.html` | `js/anim/services.js` | `data-split`; GSAP ScrollTrigger |
| Labs: lienzo arrastrable | `labs.html` (nueva) + enlace en el menú | `js/anim/labs.js` | GSAP Draggable, Inertia y Flip |

**Convención para los cuadros vacíos.** Se usará el mismo componente en todas las vistas:

```html
<figure class="ph" data-src="" style="--ar: 4/3">
  <span class="ph-label">Foto 1</span>
</figure>
```

- `data-src`: aquí se pone la ruta de la imagen, por ejemplo `assets/about-1.jpg`. Al tener valor, el script inserta la `<img>` automáticamente y oculta la etiqueta.
- `--ar`: es la proporción del cuadro, para que no cambie el diseño al agregar la foto.

**Requisitos comunes:**
- Todas las animaciones respetarán la opción del sistema «reducir movimiento»: el contenido se muestra estático.
- Las animaciones por tiempo se pausan cuando la sección sale de pantalla (`IntersectionObserver`).
