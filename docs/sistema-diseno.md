# Sistema de diseño — Sidera

Documento de referencia del sistema visual y técnico de la landing (ES/EN).
Fuente de verdad: `styles.css` (minificado en `styles.min.css`). Sin dependencias.

## 1. Marca y dirección creativa

- **Marca**: Sidera. Logotipo: anillo iris + punto menta (`brand-mark`). No se ha rediseñado.
- **Dirección**: 70 % tech premium comercial / 30 % futurismo inmersivo (shader WebGL en el hero, iluminación ambiental, partículas, microinteracciones). Los efectos nunca bloquean contenido, navegación ni rendimiento.
- **Tono**: directo, claro, orientado a negocio. Sin superlativos vacíos.

## 2. Tokens (`:root`)

| Grupo | Token | Valor | Uso |
| --- | --- | --- | --- |
| Fondo | `--bg` | `#05060A` | Fondo base |
| | `--bg-soft` | `#090B11` | Superficie alternativa |
| Texto | `--ink` | `#EEF0F4` | Títulos y texto principal |
| | `--ink-2` | `#B6BCC8` | Cuerpo secundario |
| | `--muted` | `#8B93A1` | Notas, metadatos, placeholders |
| Líneas | `--line` | `rgba(255,255,255,.09)` | Bordes y separadores |
| | `--line-strong` | `rgba(255,255,255,.18)` | Bordes activos, foco de superficies |
| Glass | `--glass` / `--glass-2` | `rgba(255,255,255,.045)` / `.07` | Superficies translúcidas |
| Marca | `--iris` | `#7C8CFF` | Acento primario, gradientes |
| | `--violet` | `#B18CFF` | Acento secundario |
| | `--mint` | `#7EF0D2` | Éxito, foco (`:focus-visible`), datos |
| Sombra | `--shadow` | `0 30px 80px -20px rgba(0,0,0,.65), 0 2px 6px rgba(0,0,0,.25)` | Elevación de tarjetas |
| Radios | `--r-sm` / `--r-md` / `--r-lg` | `12px` / `18px` / `26px` | Campos y chips / tarjetas pequeñas / tarjetas grandes |
| Movimiento | `--ease` | `cubic-bezier(.2,.7,.2,1)` | Transiciones y reveals |
| Tipografía | `--font-display` | Inter Tight, Inter, system-ui… | Títulos (peso 500, tracking negativo) |
| | `--font-body` | Inter, system-ui… | Cuerpo |
| Retícula | `--wrap` | `1200px` | Ancho máximo de contenido |
| | `--pad` | `clamp(20px, 4vw, 40px)` | Margen lateral fluido |
| | `--sec-y` | `clamp(88px, 12vw, 168px)` | Aire vertical por sección |

### Tipografía

- Fuentes variables **autoalojadas** (`fonts/inter-latin.woff2`, `fonts/inter-tight-latin.woff2`, subconjunto latino, licencia SIL OFL 1.1). Sin peticiones a terceros.
- Escala fluida con `clamp()`. El hero usa `clamp()` + `letter-spacing` negativo; el cuerpo base es 17 px (16 px en móvil para inputs y no bajar de 15 px en texto).
- Cifras tabulares (`font-variant-numeric: tabular-nums`) en métricas, contadores y calculadora.
- `text-wrap: balance`/`pretty` no se fuerza: los saltos se controlan con `.line` en el hero y `<br>` en títulos de sección.

## 3. Componentes base

| Componente | Clase(s) | Notas |
| --- | --- | --- |
| Contenedor | `.wrap`, `.wrap.narrow` | 1200 px / 780 px con margen fluido |
| Barra de navegación | `.nav.glass`, `.nav-links`, `.nav-toggle`, `.nav-scrim`, `.nav-cta` | Fija arriba; móvil ≤ 900 px con panel desplegable, foco atrapado, Escape y `aria-current` |
| Selector de idioma | `.lang-switch` | Píldora ES/EN, 36×36 px por enlace, `aria-current="true"` en el idioma activo; en móvil se alinea a la derecha antes del botón de menú |
| Botones | `.btn`, `.btn-primary`, `.btn-ghost`, `.btn-sm`, `.btn-block` | Altura mínima 44 px (54 px en el envío del formulario móvil); estados hover/active/focus-visible; `btn-primary` claro sobre oscuro |
| Superficie glass | `.glass`, `.card` | Borde `--line`, blur + saturación, brillo interior superior; se desactiva con `prefers-reduced-transparency` |
| Chips / etiquetas | `.chip`, `.eyebrow`, `.lab-tag`, `.kicker` | Kicker numerado 01–08 por sección |
| Reveal | `.reveal` → `.is-in` | IntersectionObserver; opacidad + desplazamiento; anulado con `prefers-reduced-motion` |
| Aviso provisional | `.provisional` | Borde discontinuo + icono «i»; marca datos de ejemplo que deben sustituirse |
| Tarjetas de proyecto / testimonio | `.work`, `.quote` | Rail horizontal en móvil (scroll-snap), rejilla en escritorio |
| FAQ | `.faq` + `<details>`/`<summary>` | Sin JS; `summary` ≥ 56 px de alto |
| Formulario | `.contact-form`, `.field`, `.error`, `.form-note`, `.opt`, `.form-status`, `.hp` | Validación en JS + `aria-describedby`, errores `aria-live`; honeypot `.hp` fuera de pantalla |
| Demo de automatización | `.lab`, `.lab-card`, `.scenarios`, `.scenario`, `.flow-steps`, `.flow-step[data-state]`, `.fs-*`, `.demo-result` | Tres escenarios; estados `pending`/`running`/`done` con texto y color |
| Calculadora orientativa | `.calc`, `.calc-row`, `.calc-field`, `.calc-range`, `.calc-out`, `.calc-note` | Solo datos del usuario; resultado con `aria-live`; nota explícita de que no es una oferta |
| Banner de cookies | `.consent`, `.consent-actions`, `[data-consent]`, `.linklike` | Fijo inferior, `hidden` hasta que hace falta; reabrible desde el pie |
| Páginas legales | `.legal-page`, `.back`, `.legal-meta`, `.legal-box`, `a.inline` | Ancho de lectura 780 px; `legal-box` para datos pendientes |

## 4. Rejilla y secciones

Orden definitivo de la landing (coincide en ES y EN):

1. Hero (`#top`, canvas WebGL + titular + CTA + señal de disponibilidad)
2. Métricas (`.metrics`) — contenido provisional marcado
3. Servicios (`#servicios`) — bento de 3 pilares: web, automatización, e-commerce
4. Método (`#metodo`) — 4 pasos
5. **Demo interactiva (`#demo`)** — flujo automático + calculadora orientativa (nueva)
6. Proyectos (`#proyectos`) — 3 casos de ejemplo marcados como provisionales
7. Por qué Sidera (`#porque`) — 4 diferenciadores
8. Testimonios (`#testimonios`) — 3 citas de ejemplo marcadas como provisionales
9. Preguntas (`#faq`)
10. Contacto (`#contacto`) — formulario + mailto
11. Pie (`.site-footer`) — navegación, Privacidad, botón Cookies

Navegación principal: Servicios · Método · Demo · Proyectos · Preguntas · selector ES/EN · CTA. Testimonios sigue en la página y en el pie.

## 5. Breakpoints

| Rango | Regla | Cambios principales |
| --- | --- | --- |
| Escritorio amplio | `> 1020px` | Rejillas de varias columnas, nav completa con CTA y selector de idioma |
| Tablet | `≤ 1020px` | Rejillas a 2 columnas / apilado parcial |
| Nav móvil/tablet | `≤ 900px` | Menú desplegable, `.nav-toggle` visible, `.nav-cta` oculta, `.lang-switch` visible |
| Móvil | `≤ 767px` | Una columna, rails con scroll-snap, demo y calculadora apiladas, banner de cookies a ancho completo, footer en 2 columnas |
| Ajustes de los componentes nuevos | `≤ 767px` (bloque final de `styles.css`) | Debe ir **después** de sus estilos base para no perder la cascada |

Verificado sin scroll horizontal real en 320, 360, 375, 390, 414, 430, 768, 1024 y 1440 px (ES y EN).

## 6. Movimiento

- Duraciones cortas (150–250 ms) con `--ease`; reveals al entrar en viewport; contadores animados con `Intl.NumberFormat` según idioma.
- Shader WebGL del hero: calidad reducida en móvil, arranque diferido (600 ms escritorio / 1600 ms móvil), fundido `.is-ready`, pausa con `visibilitychange`.
- Demo: 4 pasos de ~460 ms con estados; con `prefers-reduced-motion` se completa al instante.
- `prefers-reduced-motion`: sin scroll suave, sin canvas, reveals visibles, sin animaciones.
- `prefers-reduced-transparency`: sin `backdrop-filter`, fondos opacos.

## 7. Accesibilidad (objetivo WCAG 2.2 AA)

- Foco visible global (`:focus-visible` con `--mint`) y skip link.
- Menú móvil: `aria-expanded`, `aria-controls`, foco al primer enlace, trampa de foco y Escape.
- Controles táctiles ≥ 44 px (enlaces de nav, escenarios, botones, selector de idioma, `summary`, inputs del formulario).
- Errores del formulario con `aria-live="polite"` y foco en el primer campo inválido.
- Estados de la demo y resultados de la calculadora con regiones `aria-live`.
- Textos de enlace descriptivos (el enlace del banner de cookies nombra la política, no «Más información»).
- Contraste comprobado por axe/Lighthouse: 100 en accesibilidad (móvil y escritorio, ES y EN).

## 8. Internacionalización

- URLs independientes: `/` (es) y `/en/` (en); legales: `/privacidad.html` y `/en/privacy.html`.
- `lang`, `canonical`, `hreflang` (es, en, x-default), Open Graph localizado y JSON-LD por idioma.
- El JS lee `document.documentElement.lang` y de los textos generados por código.
- Formato numérico con `Intl.NumberFormat` (`es-ES` / `en-GB`): «1,1 s» / «1.1 s», «3897 €» / «€3,897».
- Sitemap con `xhtml:link` alternates y `robots.txt` con referencia al sitemap.

## 9. Analítica y consentimiento

- `localStorage["sidera-consent-v1"]`: `granted` o `denied`. El banner solo aparece si no hay decisión.
- `window.sideraTrack(nombre, datos)` encola en `window.dataLayer` **solo** si el consentimiento es `granted`.
- Eventos: `consent_update`, `cta_click`, `language_switch`, `demo_run`, `calculator_change`, `form_submit`, `form_error`.
- Para conectar un proveedor real: definir `window.sideraAnalyticsSink = (evento) => { … }` antes de cargar `main.min.js` (o cargar el script del proveedor dentro de ese sumidero). Sin sumidero no se envía nada a ningún servidor.
- No se recogen datos personales en los eventos (solo idioma, ruta, ubicación y etiqueta del CTA, escenario de la demo o servicio del formulario).
