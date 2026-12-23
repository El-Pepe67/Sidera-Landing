# Auditoría de rendimiento de la landing de Sidera (23/12/2026)

Alcance: rendimiento real de la landing (`/`), shader WebGL del hero, carga, CPU, GPU, memoria, JavaScript, assets, animaciones, renderizado y responsive. Se conservó el branding (colores, tipografías, composición y calidad visual).

Copia recuperable del estado anterior a los cambios: `backup/pre-rendimiento-2026-12-23.tar.gz` (fuentes, HTML, CSS, JS, `server.mjs`, docs y sitemap; excluye `shots`, `fonts`, `data`, `.git` y `backup`). Restaurar con `tar xzf backup/pre-rendimiento-2026-12-23.tar.gz -C .`.

> Honestidad de las mediciones: el entorno es una máquina virtual sin GPU (Chromium usa SwiftShader, render por software). Las cifras de Lighthouse se tomaron con WebGL desactivado porque con WebGL por software la pestaña se bloquea. El coste del shader se midió aparte con Playwright. No se midió INP de campo ni FPS en una GPU real. Ver «Limitaciones».

---

## 1. Cómo se midió

- Servidor local `node server.mjs` en `http://127.0.0.1:3000` (el mismo que sirve el sitio).
- Lighthouse 13.9.1, modo móvil (emulación) y escritorio, con Chrome for Testing 159 (escritorio final) y Chromium 131 (`--headless=new --disable-gpu --disable-webgl`, necesario para que la pestaña no se caiga en este entorno).
- Playwright (Chromium headless) para: carga del shader con SwiftShader, niveles gráficos, `prefers-reduced-motion`, fallback sin WebGL, anclas, CLS con scroll real, overflow y capturas.
- Registro antes/después en `shots/rendimiento/` (capturas) y `docs/evolucion-proyecto.md`.

---

## 2. Hallazgos (con causa)

| # | Hallazgo | Evidencia | Causa |
| --- | --- | --- | --- |
| 1 | **Shader muy costoso en render por software; la pestaña se bloquea** | Con SwiftShader, el hero a 1440×900 tardaba 200–1.300 ms por fotograma (~1–5 fps); con WebGL activo, Lighthouse móvil no terminaba (TBT 65.860 ms y caída del renderizador). Sin WebGL: TBT 0 ms escritorio / 70–110 ms móvil. | El shader se dibujaba a 1440×1066×1,5 = 3,46 Mpx en escritorio y ×0,75 en móvil, con 6 llamadas `fbm` de 5 octavas (hasta 120 cálculos de ruido por píxel) y bucle continuo a 60 fps, sin presupuesto de píxeles ni detección de render por software. |
| 2 | **Shader dentro del bundle principal** | `main.min.js` antiguo: 19.018 B con GLSL y toda la lógica WebGL; se descargaba y parseaba siempre, también con `prefers-reduced-motion` o sin WebGL. | Sin división de código ni carga diferida del shader. |
| 3 | **Sin compresión ni caché HTTP** | `styles.min.css` 47,8 KB y `main.min.js` 19 KB enviados en claro; total 188 KB en escritorio; `Cache-Control: no-cache` sin ETag ni 304. TTFB 23 ms en la primera medición. | `server.mjs` servía archivos con `createReadStream` sin `zlib` ni validación condicional. |
| 4 | **Calidad gráfica fija por ancho** | Nivel único (`lowPower` = ancho ≤ 767 px): no tenía en cuenta memoria, núcleos, DPR real ni velocidad de fotograma; un equipo lento con pantalla grande recibía la calidad máxima. | Sin niveles adaptativos ni DPR dinámico. |
| 5 | **Enlaces ancla descolocados con `content-visibility:auto`** | Clic en «Demo» dejaba `#demo` a 311 px del borde superior; «Preguntas» lo dejaba a −409 px. | Las secciones no pintadas usan la altura estimada de `contain-intrinsic-size` (820 px), distinta de la real; al maquetarse tras el salto, la posición ya no coincide. Quitar `content-visibility` lo arreglaba, pero en Chromium 131 con render por software hacía caer la pestaña a 390 px, así que se conservó y se corrige la posición por JS. |
| 6 | **Trabajo por evento sin `requestAnimationFrame`** | `scroll` del header y `pointermove` de las tarjetas actualizaban clases y estilos en cada evento. | Sin limitar al fotograma. |
| 7 | **Fallback sin WebGL no explícito** | El lienzo quedaba visible si fallaba el shader o el contexto; el fondo CSS existía pero no había ruta declarada. | Sin detección de soporte ni de contexto perdido. |
| 8 | **Sin idioma en la etiqueta accesible de los raíles** (detectado en la revisión previa) | `aria-label` fijo en español en `/en/`. | Ya corregido antes de esta auditoría. |

Sin problemas en: imágenes (no se sirven imágenes; todo es CSS/SVG en línea), fuentes locales (2 woff2, 91 KB, `font-display: swap`, precarga, sin peticiones a terceros), CLS (0 en reposo y al recorrer la página con `window.scrollTo`), overflow horizontal (0 px en 320–1440 px).

---

## 3. Cambios realizados

### `shader.js` (nuevo) + `shader.min.js` (8,4 KB; 3,6 KB Brotli)

- **División de código y carga diferida**: `main.js` importa `shader.min.js` con `import()` solo cuando el navegador está libre (`load` + 600 ms en escritorio / 1600 ms en móvil + `requestIdleCallback`). Con `prefers-reduced-motion` no se descarga.
- **Niveles gráficos adaptativos** (`window.sideraGraphics` expone nivel, escala, tamaño y FPS para diagnóstico):

  | Nivel | Cuándo | Octavas principales | Estelas | DPR máx. | Presupuesto de píxeles | FPS |
  | --- | --- | --- | --- | --- | --- | --- |
  | `high` | Escritorio con recursos | 4 | Sí | 1,25 | 1,4 Mpx | 60 |
  | `medium` | Tablet (≤ 1023 px) o ≤ 4 GB / ≤ 4 núcleos | 3 | Sí | 1,0 | 0,8 Mpx | 40 |
  | `low` | Móvil (≤ 767 px) o ≤ 2 GB / ≤ 2 núcleos | 2 | No | 0,75 | 0,35 Mpx | 30 |
  | `static` | Render por software o sin GPU | 3 | No | 0,6 | 0,25 Mpx | 1 fotograma y parada |

- **DPR dinámico**: si la media de fotogramas supera 26 ms (menos de ~38 fps), la escala de dibujo baja un 20 % (mínimo 50 %, hasta dos pasos).
- **Shader optimizado sin cambiar el look**: la deformación del dominio pasa de `fbm` de 5 octavas a `fbmWarp` de 2 octavas; `fbm` principal baja a 4/3/2 octavas según nivel. Cada versión se normaliza (1,0333 / 1,1190 / 1,2917) para conservar el rango 0–0,96875 y los umbrales de color originales. Misma paleta y misma composición (luz iris/violeta/menta a la derecha, mitad izquierda oscura, grano y viñeta). Comparación visual: `shots/rendimiento/shader-antes.png` y `shader-despues.png`.
- **Detección de render por software**: `failIfMajorPerformanceCaveat` y nombre del renderizador (`swiftshader|llvmpipe|softpipe|software|basic render`). En ese caso se pinta **un solo fotograma** a baja resolución y se detiene el bucle (de 200–1.300 ms por fotograma a 0 ms de bucle; `fps: 0`).
- **Fallback**: sin contexto WebGL, error de compilación/enlace o contexto perdido → lienzo oculto y degradado CSS del hero. `webglcontextrestored` vuelve a inicializar.
- **Respeto a `prefers-reduced-motion`**: el módulo ni se descarga, el lienzo se oculta y los reveals quedan visibles; si la preferencia cambia en caliente, el módulo para y oculta el lienzo.
- Pausa fuera de pantalla (`IntersectionObserver`), al ocultar la pestaña y sin escuchar el ratón en modo `static`.

### `main.js` → `main.min.js` (de 19.018 B a 13.894 B; 9 KB Brotli)

- Bloque 7 sustituido por el cargador diferido del shader; fuera ~270 líneas de GLSL y WebGL del bundle inicial.
- `scroll` del header y `pointermove` de tarjetas limitados con `requestAnimationFrame`.
- Corrección de anclas con `content-visibility:auto`: al pulsar un enlace `#`, al cambiar el hash o al cargar con hash, se recoloca el destino cuando ya está maquetado (`scrollend` + temporizadores a 700/1300/1750 ms). Verificado: «Demo» y «Preguntas» quedan a 1 px y 0 px del borde superior (antes 311 px y −409 px), con CLS 0.

### `server.mjs` (sin dependencias)

- **Brotli y gzip** al vuelo para HTML, CSS, JS, XML, TXT y SVG, con caché en memoria por archivo + mtime. Tamaños reales: HTML 7,4 KB; CSS 10,1 KB (Brotli) / 5,4 KB (gzip); `shader.min.js` 3,6 KB; `main.min.js` 5,4 KB (gzip).
- **ETag** débil + `If-None-Match` → 304; `Vary: Accept-Encoding`.
- **Caché**: `no-cache` con revalidación para HTML/CSS/JS; `public, max-age=604800` para fuentes e imágenes.
- `backup/` añadido a las rutas bloqueadas (404), como `data/`, `docs/` y `shots/`.

### CSS (`styles.css` → `styles.min.css`, 47,7 KB; 10,1 KB Brotli)

- Se conservó `content-visibility:auto` + `contain-intrinsic-size` en las secciones bajo el primer pantallazo (el intento de quitarlo descolocaba las anclas y provocó caídas de pestaña en Chromium con render por software). La corrección de anclas está en JS.
- Sin cambios visuales: no se tocaron tokens, tipografías, componentes ni rejillas.

### Otros

- `docs/auditoria-rendimiento.md` (este archivo) y sección 11 en `docs/evolucion-proyecto.md`.
- `backup/pre-rendimiento-2026-12-23.tar.gz` (versión recuperable).
- `shots/rendimiento/`: capturas antes/después (escritorio, tablet 768 y móvil 390), comparación del shader y JSON de sondas.

---

## 4. Métricas antes / después

### Lighthouse 13.9.1 (servidor local, WebGL desactivado en el navegador de pruebas)

| | Perf | A11y | Buenas prácticas | SEO | FCP | LCP | TBT | CLS | Speed Index | TTFB | Peso |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Escritorio antes** (Chrome 131) | 100 | 100 | 100 | 100 | 0,3 s | 0,4 s | 0 ms | 0 | 0,4 s | 23 ms | 188 KB |
| **Escritorio después** (Chrome 159) | 100 | 100 | 100 | 100 | 0,2 s | 0,3 s | 0 ms | 0 | 0,5 s | 2 ms | 119 KB |
| **Móvil antes** (Chrome 131, solo perf.) | 99 | — | — | — | 1,1 s | 1,8 s | 70–110 ms | 0 | 1,3 s | ~0 ms | — |
| **Móvil después** (Chrome 131, solo perf.) | 98–100 | — | — | — | 0,8–1,2 s | 1,2–1,5 s | 60–180 ms | 0 | 1,1–1,3 s | 0–1 ms | 115 KB |

Notas obligadas:

- **Móvil**: Lighthouse se cae al final de la ejecución en este entorno (categorías accesibilidad/SEO/buenas prácticas y, a veces, la puntuación de rendimiento no se pueden completar). Las cifras móviles válidas son de ejecuciones con `--only-categories=performance`; la puntuación móvil osciló entre 98 y 100 y el TBT entre 60 y 180 ms según la ejecución. Las categorías de accesibilidad, buenas prácticas y SEO se validaron en escritorio (100/100/100) y con las pruebas funcionales.
- **TTFB**: la mejora de 23 ms a 2 ms mezcla servidor local y compresión; en producción dependerá del hosting y de la red.
- **Móvil «antes»** se midió con Chrome 131 y Lighthouse 12/13 el mismo día; **escritorio después** con Chrome 159. No son comparaciones de laboratorio perfectamente controladas.
- **INP**: no se pudo medir de forma fiable. La API Event Timing con render por software dio duraciones de 1,5–3 s en `pointerover` que reflejan el compositor por software, no la web. El proxy de laboratorio es el TBT (0 ms en escritorio, 60–180 ms en móvil). Medir INP de campo con `web-vitals` en dispositivos reales.

### Shader y GPU/CPU (Playwright, SwiftShader)

| | Antes | Después |
| --- | --- | --- |
| Fotograma del hero, 1440×900, render por software | 200–1.300 ms (~1–5 fps) | 1 fotograma fijo y bucle detenido (`fps: 0`; rAF medio de la página 73–111 ms por el compositor por software, no por el shader) |
| Resolución de dibujo (1440×900) | 2160×1599 (3,46 Mpx) | 581×430 en `static` (0,25 Mpx); 1375×1018 en `high` (1,40 Mpx) |
| Cálculos de ruido por píxel (máx.) | 120 (6 `fbm` × 5 octavas × 4 `hash`) | `high` 112 con estelas (96 en `fbm` + 16 en `fbmWarp`); `low` 56; `static` 80 |
| Niveles gráficos | 1 fijo por ancho | 4 (`high`, `medium`, `low`, `static`) + DPR dinámico |
| Bucle con la pestaña oculta o el hero fuera de pantalla | Se pausa | Se pausa |
| `prefers-reduced-motion` | Canvas oculto (shader ya descargado) | Sin descargar el shader; canvas oculto |

### Pruebas funcionales y de comportamiento (Playwright)

- **26/26** comprobaciones del shader y preferencias: `static` en software, módulo cargado en diferido, lienzo visible, bucle detenido, sin errores de consola; `reduced-motion` sin descargar `shader.min.js`, lienzo oculto, 0 reveals ocultos; sin WebGL → lienzo oculto, degradado CSS y `webgl: unsupported`; niveles `high`/`medium`/`low` compilan y pintan (con el renderizador forzado a tratarse como hardware); **DPR dinámico** redujo la escala de 0,99 a 0,63 en `medium` (2 pasos) y de 0,75 a 0,48 en `low`; presupuestos de píxeles respetados (1,40 Mpx en `high`, 0,19 Mpx en `low`).
- **16/16** comprobaciones del formulario y páginas de gracias tras los cambios (envío ES → `/gracias/`, EN → `/en/thank-you/`, validación vacía, demo, `aria-busy`, foco del botón). La parte final de esa prueba (redimensionar a 390 tras usar la demo) se cortó por una caída de pestaña del entorno; la carga a 390 px se comprobó aparte: sin overflow y con GL/fallback correctos.
- Anclas: «Demo» 1 px, «Preguntas» 0 px, CLS 0 en ambos casos (antes 311 px y −409 px).
- CLS con recorrido completo de la página: 0.
- Capturas revisadas: `despues-escritorio-hero.png`, `despues-escritorio-demo.png`, `despues-tablet-hero.png`, `despues-tablet-demo.png`, `despues-movil-hero.png`, `shader-antes.png`, `shader-despues.png`.

---

## 5. Archivos modificados y creados

| Archivo | Cambio |
| --- | --- |
| `shader.js`, `shader.min.js` | **Nuevos**. Shader diferido, niveles adaptativos, DPR dinámico, detección de software, fallback y reduced-motion. |
| `main.js`, `main.min.js` | Cargador diferido del shader; `rAF` en scroll/pointer; corrección de anclas con `content-visibility`. |
| `server.mjs` | Brotli/gzip con caché, ETag/304, `Vary`, cabeceras de caché, `backup/` bloqueado. |
| `styles.css`, `styles.min.css` | Regenerados (sin cambios visuales; se mantuvo `content-visibility`). |
| `docs/auditoria-rendimiento.md` | **Nuevo**. Este informe. |
| `docs/evolucion-proyecto.md` | Sección 11 con el resumen y enlace. |
| `backup/pre-rendimiento-2026-12-23.tar.gz` | **Nuevo**. Copia recuperable previa. |
| `shots/rendimiento/*` | **Nuevo**. Capturas antes/después, shader y JSON de sondas. |

No se cambió: `index.html`, `en/index.html`, páginas legales, `gracias/`, `en/thank-you/`, `sitemap.xml`, `robots.txt`, fuentes ni el contenido.

---

## 6. Limitaciones y lo que queda pendiente

1. **Sin GPU real**: `high`, `medium` y `low` se validaron compilando el GLSL y con el DPR dinámico en SwiftShader (forzando la detección de hardware). No hay FPS medidos en GPU integrada o dedicada, ni en móviles reales. Medir con Chrome Tracing / `chrome://gpu` en un portátil y un móvil de gama media.
2. **INP de campo** sin medir. Instrumentar con `web-vitals` (tras el consentimiento) y revisar percentil 75 en Search Console con datos reales.
3. **Lighthouse móvil inestable en esta VM**: la pestaña se cae al final (incluso con el código anterior). Repetir Lighthouse móvil y PageSpeed Insights sobre el dominio publicado.
4. **La comparación antes/después** de escritorio usa Chrome 131 (antes) y Chrome 159 (después); conviene repetir con el mismo navegador en el despliegue.
5. **Navegadores**: solo Chromium. No se probó Safari (WebGL y `content-visibility` con matices), Firefox ni dispositivos reales.
6. **Render por software**: en lugar de animar, pinta un fotograma fijo. En equipos con GPU muy antigua que marquen «caída grave de rendimiento» se verá el degradado CSS en vez del shader; es intencionado.
7. **Resend**: sigue sin probarse el aviso por correo (falta `RESEND_API_KEY`).
8. **`content-visibility`**: las alturas estimadas siguen siendo 820 px; la posición final de las anclas se corrige por JS. Si se añade contenido que cambie mucho las alturas, revisar la corrección.
