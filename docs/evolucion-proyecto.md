# Evolución integral de Sidera — registro de fases y entrega final

Fecha de cierre: 22 de diciembre de 2026.
Proyecto: landing estática de Sidera (HTML + CSS + JS sin dependencias), rama `freebuff/807c67c721e25bd9dd4038f0`.
Referencia previa: [sistema-diseno.md](./sistema-diseno.md).

> Nota de honestidad: las pruebas de navegador se hicieron con Chromium headless (Playwright) sobre el servidor de vista previa y con Lighthouse 13.9.1 sobre un servidor local con Brotli. No se probó en dispositivos reales, Safari ni Firefox. Ver «Pruebas realizadas» y «Limitaciones».

---

## 1. Registro acumulativo de fases

| Fase | Estado | Resumen |
| --- | --- | --- |
| 01 Auditoría integral | APROBADA | Sitio estático sin framework ni dependencias; 1 HTML, 1 CSS, 1 JS, fuentes locales. Se detectaron: un solo idioma, sin demo interactiva, formulario solo con `mailto` y sin antispam, sin páginas legales, sin sitemap/robots, sins IDs de analítica y contenido de casos/testimonios/métricas sin marcar como provisional. |
| 02 Dirección de arte y design system | APROBADA | Tokens, componentes y breakpoints documentados en `docs/sistema-diseno.md`. No se alteró el branding (logotipo, paleta, tipografías, glass). Se añadieron estilos de selector de idioma, demo, calculadora, avisos provisionales, honeypot, banner de consentimiento y páginas legales. |
| 03 UX y arquitectura | APROBADA | Se añadió la demo (`#demo`) entre Método y Proyectos; kickers renumerados 01–08; nav: Servicios, Método, Demo, Proyectos, Preguntas + idioma + CTA. Testimonios permanece en página y pie. |
| 04 Hero y experiencia visual | APROBADA | Se conservó el hero WebGL, el titular y los CTA; se verificó en escritorio y móvil con el nuevo selector de idioma. |
| 05 Servicios y propuesta de valor | APROBADA | Bento de tres pilares revisado; sin funcionalidades inventadas. |
| 06 Experiencias interactivas | APROBADA | Demo de automatización (3 escenarios × 4 pasos) y calculadora orientativa de ahorro. No se implementaron tienda demo, portfolio interactivo ni comparador antes/después: menor prioridad comercial y requieren datos reales. |
| 07 Confianza y autoridad | APROBADA con limitaciones | Métricas, casos y testimonios existentes se marcaron como contenido provisional (`.provisional`). Sin clientes, cifras ni citas reales disponibles. |
| 08 Conversión y captación | APROBADA | Formulario con campos opcionales (empresa, presupuesto), honeypot + tiempo mínimo, validación traducida, eventos de conversión. El 23/12 se sustituyó el `mailto` por un backend propio (`POST /api/contact`) con página de gracias (ver sección 10). Sin CRM, WhatsApp ni agenda de reuniones (sin proveedor ni credenciales). |
| 09 Internacionalización | APROBADA | `index.html` (es) + `en/index.html` (en), más `privacidad.html` y `en/privacy.html`. Traducciones cuidadas, no literales. |
| 10 Responsive y mobile | APROBADA | Sin scroll horizontal en 320–1440 px. Se corrigió la cascada CSS que dejaba la demo en dos columnas en móvil. |
| 11 Motion design | APROBADA | Reveals, contadores, demo con estados; `prefers-reduced-motion` cubre canvas, reveals, scroll suave y demo instantánea. |
| 12 SEO internacional | APROBADA | Canonical, hreflang es/en/x-default, OG localizado, JSON-LD por idioma, sitemap multidioma, robots.txt, enlace descriptivo en el banner. |
| 13 Rendimiento, seguridad y accesibilidad | APROBADA | Lighthouse móvil y escritorio (ver tabla). Sin scripts de terceros por defecto. Desde el 23/12 el formulario tiene backend propio con validación, honeypot y límite por IP (sección 10). |
| 14 Analítica y mejora continua | BLOQUEADA (capa lista) | Consentimiento (`sidera-consent-v1`) y cola `window.dataLayer` con 7 eventos. Falta el proveedor/ID real. |
| 15 QA final y entrega | APROBADA con limitaciones | Ver secciones finales. |

---

## 2. Arquitectura implementada

```
/                         index.html (es)  → referencia styles.min.css, main.min.js, fonts/
/en/                      index.html (en)  → ../styles.min.css, ../main.min.js, ../fonts/
/gracias/                 página de gracias tras enviar el formulario (es, noindex)
/en/thank-you/            thank-you page (en, noindex)
/privacidad.html          legal (es)
/en/privacy.html          legal (en)
/server.mjs               servidor Node sin dependencias: estáticos + POST /api/contact
data/leads.ndjson         solicitudes guardadas (carpeta ignorada por git)
/styles.css               fuente de estilos (se minifica a styles.min.css)
/main.js                  fuente de comportamiento (se minifica a main.min.js)
/fonts/                   woff2 locales + OFL + README
/sitemap.xml              4 URLs con alternates hreflang
/robots.txt               Allow + Sitemap
/docs/                    documentación (este archivo, sistema-diseno.md y guías previas)
/shots/final/             capturas de la entrega
```

Sin build step obligatorio: los `.min` se regeneran con:

```bash
npx --yes esbuild styles.css --minify --legal-comments=none --outfile=styles.min.css
npx --yes esbuild main.js --minify --legal-comments=none --outfile=main.min.js
```

### `main.js` — orden de módulos

1. Utilidades (`$`, `$$`, `LANG`, `NUM`, `track`, textos `T` es/en).
2. Navegación y menú móvil (foco, Escape, `aria-current`).
3. Reveals y contadores.
4. Formulario (validación, honeypot, tiempo mínimo, envío a `/api/contact`, estado).
5. Shader WebGL del hero (calidad adaptativa, arranque diferido).
6. **6b** Demo de automatización · **6c** Calculadora · **6d** Consentimiento y capa de medición.

---

## 3. Componentes y funcionalidades nuevas

- **Selector ES/EN** en la barra (`.lang-switch`), accesible con `aria-current` y `hreflang`.
- **Sección `#demo`**:
  - Flujo automático con escenarios *Nuevo lead*, *Incidencia*, *Factura*; botón «Ejecutar flujo»; estados «En espera / En curso / Listo»; resultado «Listo en 0,4 s · 0 tareas manuales». No deshabilita el botón mientras corre (evita que el foco salte al skip link); ignora clics repetidos con un guard. Con `prefers-reduced-motion` se completa al instante.
  - Calculadora orientativa: horas/semana (1–60), coste/hora (10–200 $), % automatizable (20–80). Calcula horas ahorradas/mes (`horas × 4.33 × %`) y $/año (`× 12 × coste`) con formato por idioma. Nota explícita: no incluye licencias ni integraciones y no es una oferta. CTA «Estudiar mi caso».
- **Formulario**: honeypot `#f-website` + mínimo 2 s desde la carga; campos opcionales empresa y presupuesto; nota con enlace a la política; mensaje de error si salta el antispam; envío a `/api/contact` y página de gracias (sección 10).
- **Consentimiento**: banner `#consent` con Aceptar/Rechazar; persiste en `localStorage`; botón «Cookies» en el pie para reabrirlo; al rechazar no se encola ningún evento.
- **Analítica**: `window.dataLayer`, `window.sideraTrack` y punto de extensión `window.sideraAnalyticsSink`; eventos `consent_update`, `cta_click`, `language_switch`, `demo_run`, `calculator_change`, `form_submit`, `form_error`.
- **Legales**: privacidad ES/EN con sección `#cookies`; caja `.legal-box` para datos fiscales pendientes.
- **Contenido provisional** marcado con `.provisional` en métricas, proyectos y testimonios.

---

## 4. Pruebas realizadas (22/12/2026)

### Navegador — Chromium headless vía Playwright sobre vista previa (`/`, `/en/`, legales)

| Comprobación | Resultado |
| --- | --- |
| Carga ES y EN, sin errores de consola ni `pageerror` | OK |
| `lang`, `h1`, title, canonical y hreflang por idioma | OK (`es`→`/`, `en`→`/en/`, `x-default`→`/`) |
| Kickers 01–08 en ambos idiomas | OK |
| Anclas internas y enlaces locales (ES/EN), IDs duplicados, enlaces vacíos | 0 rotos, 0 duplicados, 0 vacíos |
| Demo: 3 escenarios, 4 pasos, estados finales, resultado, botón «Ejecutar de nuevo» | OK en ES y EN |
| Demo con teclado (Enter): foco permanece en el botón; segundo Enter durante la ejecución se ignora; `aria-busy` mientras corre | OK |
| Demo con `prefers-reduced-motion`: instantánea, canvas oculto, 35/35 reveals visibles | OK |
| Calculadora: valores iniciales 13 h / 3897 $; con 10 h, 40 $, 70 % → 30 h / 14.549 $; EN formatea `$3,897` | OK |
| Formulario vacío: 4 errores traducidos y foco en `#f-nombre` | OK |
| Formulario con honeypot relleno: mensaje de error y `form_error` | OK |
| Formulario válido (envío programático): estado «Abriendo tu correo…» / «Opening your email app…» y `form_submit` | OK (no se abrió un cliente de correo real) |
| Consentimiento: banner al entrar sin decisión; Aceptar guarda `granted`; Cookies reabre; Rechazar guarda `denied`; con `denied` no se encolan eventos; con `granted` sí | OK |
| Menú móvil ES/EN: etiqueta «Cerrar menú»/«Close menu», foco en el primer enlace, Escape cierra | OK |
| Selector ES/EN: navegación `/` ↔ `/en/` y `lang` correcto | OK |
| Overflow horizontal en 320, 360, 375, 390, 414, 430, 768, 1024 y 1440 px (ES y EN) | 0 px en todos |
| Demo en móvil: tarjetas a ancho completo, botón visible y pulsable | OK tras corregir la cascada CSS |
| Legales ES/EN: 200, título, `h1`, `#cookies`, ancho 780 px, sin overflow en 390/1440 | OK |
| `sitemap.xml` y `robots.txt` | 200 |

### Lighthouse 13.9.1 (servidor local con Brotli y caché; CPU sin GPU)

| Informe | Perf | A11y | Buenas prácticas | SEO | FCP | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Móvil ES (última ejecución) | 92 | 100 | 100 | 100 | 0,8 s | 1,6 s | 350 ms | 0 |
| Móvil ES (ejecuciones anteriores de la misma tarde) | 90–99 | 100 | 100 | 100 | 0,8–1,0 s | 1,5–1,7 s | 140–420 ms | 0 |
| Móvil EN | 90 | 100 | 100 | 100 | 0,9 s | 1,5 s | 420 ms | 0 |
| Escritorio ES | 100 | 100 | 100 | 100 | 0,3 s | 0,4 s | 0 ms | 0 |
| Escritorio EN | 100 | 100 | 100 | 100 | 0,3 s | 0,5 s | 0 ms | 0 |

- El TBT móvil varía bastante entre ejecuciones (140–420 ms) en el entorno headless con CPU limitada; no debe leerse como un valor de dispositivo real.
- Todas las categorías quedan sin auditorías fallidas con peso. La primera pasada dio SEO 92 por el enlace «Más información» del banner; se cambió a «Política de cookies y privacidad» / «Cookie and privacy policy».

### Capturas revisadas (`shots/final/`)

- `es-demo-1440.png` (demo en dos columnas), `es-demo-390.png` (demo apilada), `es-calc-390.png`, `es-hero-consent-1440.png` (hero + banner), `en-hero-1440.png`, `en-hero-390.png`, `es-consent-390.png`, `privacidad-1440.png`.

---

## 5. Problemas detectados y correcciones

1. **Demo en dos columnas en móvil**: los estilos móviles de `.lab`, `.consent` y footer se habían insertado antes de sus estilos base y la cascada los anulaba. → Se movieron a un bloque `@media (max-width: 767px)` al final de `styles.css`. Verificado: `grid-template-columns` = `335px` a 390 px y `625px 555px` a 1440 px.
2. **El foco saltaba al enlace «Saltar al contenido»** al pulsar «Ejecutar flujo»: deshabilitar el botón enfocado lo expulsaba. → Se eliminó `disabled`; el botón mantiene el foco, usa `aria-busy` y un guard interno ignora clics repetidos. Verificado con teclado.
3. **SEO 92 por texto de enlace genérico** en el banner de cookies. → Enlaces descriptivos. SEO 100 en las cuatro combinaciones.
4. **Falso negativo por caché en la vista previa**: el gateway de vista previa sirvió una copia antigua de `main.min.js` en una prueba intermedia. Se confirmó con recarga sin caché y con el servidor local.

---

## 6. Resultados de accesibilidad y rendimiento (resumen)

- **Accesibilidad**: Lighthouse 100 en ES/EN, móvil y escritorio; sin auditorías fallidas. Revisión manual: skip link, foco visible, menú móvil con foco atrapado y Escape, controles ≥ 44 px, errores con `aria-live`, demo y calculadora con regiones vivas, contraste del texto y del botón primario.
- **Rendimiento**: LCP 1,5–1,7 s en móvil emulado y 0,4–0,5 s en escritorio; CLS 0; JS 18,2 KB y CSS 46,7 KB minificados (Brotli en producción); fuentes locales con `display=swap` y preload; secciones inferiores con `content-visibility: auto`; shader con calidad reducida y arranque diferido en móvil.
- **Seguridad**: backend propio sin dependencias; honeypot y tiempo mínimo en el navegador, honeypot y límite de envíos por IP en el servidor, validación en ambos lados; los leads se guardan en `data/` (ignorado por git) con permisos restringidos y no se guarda la IP; sin `innerHTML` con datos del usuario (solo plantillas estáticas de la demo); sin secretos en el repositorio.

---

## 7. Estado SEO

- Implementado: títulos y descripciones por idioma, `canonical`, `hreflang` recíprocos, Open Graph localizado, JSON-LD `ProfessionalService` con `areaServed: Worldwide`, `knowsLanguage`, `knowsAbout` y `contactPoint`; jerarquía de encabezados; sitemap con alternates; robots.txt.
- Pendiente fuera del repositorio: publicar en el dominio real (`https://sidera.studio/`), verificar en Search Console/Bing, enviar el sitemap y sustituir el contenido provisional (los casos y testimonios ficticios no deben indexarse como reales).

---

## 8. Problemas pendientes y bloqueos

| Elemento | Estado | Qué falta |
| --- | --- | --- |
| Métricas, casos y testimonios | Provisional marcado | Datos y clientes reales con permiso |
| Datos fiscales de la política de privacidad | Provisional (`.legal-box`) | Razón social, NIF y domicilio; revisión legal |
| Envío real del formulario | Resuelto (backend propio, 23/12) | Desplegar `server.mjs` en un host Node y definir `RESEND_API_KEY` para recibir avisos por correo |
| WhatsApp y agenda de reuniones | No implementados | Número real / enlace de calendario |
| Analítica | Capa lista, sin proveedor | ID de GA4/Plausible/Matomo y definir `window.sideraAnalyticsSink` |
| Dominio y despliegue | No realizado | Hosting, DNS, HTTPS y comprobación de cabeceras |
| Pruebas en Safari/Firefox y dispositivos reales | No realizadas | Ejecutar en esos entornos |

---

## 9. Recomendaciones de evolución

1. Sustituir el límite de envíos en memoria por uno compartido (Redis o similar) si hay varias instancias del servidor, y valorar un captcha invisible si llega spam.
2. Activar analítica con un ID real detrás del consentimiento y revisar los embudos: clic en CTA por sección, uso de la demo, calculadora y envíos.
3. Incorporar 2–3 casos reales con datos verificables y fotografías propias; sustituir métricas de ejemplo.
4. Añadir una página de gracias (`/gracias/`, `/en/thank-you/`) con evento de conversión cuando exista backend.
5. Valorar una demo de tienda o comparador antes/después solo con datos reales que la respalden.
6. Presupuesto y equipo: considerar un panel de contenidos ligero (o JSON por idioma) si se prevé editar casos y FAQ con frecuencia.
7. Revisar las cabeceras de seguridad (CSP, HSTS) en el hosting definitivo.

---

## 10. Revisión con ojos nuevos y backend del formulario (23/12/2026)

### Simplificación

Se revisó todo el cambio previo y se retiró lo que no se usaba, sin tocar el diseño ni el comportamiento verificado:

- **Formulario**: fuera el código de `mailto` (construcción de asunto y cuerpo), la clase `is-sent` y su CSS. Lo sustituye el envío real a `/api/contact`.
- **CSS**: eliminados `.demo-result .fail` (sin uso), el bloque genérico `.linklike` duplicado (queda solo `.footer-nav .linklike` con las mismas propiedades) y los `style="margin-left:auto"` en línea de las páginas legales (pasa a `.nav > .lang-switch:last-child`).
- **Accesibilidad**: las etiquetas `aria-label` de los raíles de proyectos y testimonios estaban fijas en español; ahora se traducen (`T.railWork`, `T.railQuotes`).
- **Limpieza**: borrados `server.log` y `server.pid` de la raíz; añadido `.gitignore` (`data/`, `node_modules/`, `.env`).
- `styles.min.css` (47.668 B) y `main.min.js` (19.018 B) regenerados con esbuild.

### Backend (`server.mjs`)

Node 18+, sin dependencias. Sirve el sitio estático (`/`, `/en/`, `/gracias/`, `/en/thank-you/`, legales, fuentes, CSS y JS) y atiende `POST /api/contact`:

1. Acepta `application/x-www-form-urlencoded` (formulario sin JavaScript) o `application/json` (envío con `fetch`). Cuerpo máximo: 16 KB.
2. Valida en servidor (nombre, email, servicio, mensaje) con mensajes en el idioma de la página (`lang` oculto en el formulario).
3. Antispam: honeypot `website` (se descarta en silencio) y límite de 5 envíos por IP cada 10 minutos (en memoria; lee la primera IP de `X-Forwarded-For` si hay proxy).
4. Guarda cada lead en `data/leads.ndjson` (permisos 600, carpeta 700) con id y fecha. No guarda la IP.
5. Si existe `RESEND_API_KEY`, envía un aviso a `CONTACT_TO` (por defecto `hola@sidera.studio`) con `reply_to` del remitente. Un fallo de correo no pierde el lead.
6. Respuesta: con JavaScript, `200 {ok:true, redirect}` y la página navega a `/gracias/` o `/en/thank-you/`; errores `422 {errors}` o `429`; sin JavaScript, `303` a la página de gracias o de vuelta a `/?error=1#contacto`.
7. No sirve `server.mjs`, `data/`, `docs/`, `shots/`, archivos ocultos ni rutas fuera de la raíz. Cabeceras `X-Content-Type-Options: nosniff` y `Referrer-Policy`.

Arranque: `node server.mjs` (variables: `PORT`, `HOST`, `DATA_DIR`, `RESEND_API_KEY`, `CONTACT_TO`, `CONTACT_FROM`).

### Páginas de gracias

- `/gracias/` (es) y `/en/thank-you/` (en): reutilizan el estilo de las páginas legales, con cabecera, selector ES/EN, pasos siguientes, CTA de vuelta y `noindex,follow`. No están en el sitemap.
- Privacidad ES/EN actualizada: el formulario ya no abre el correo del usuario; el servidor guarda la solicitud y puede avisar con Resend.

### Pruebas realizadas (23/12/2026)

| Comprobación | Resultado |
| --- | --- |
| `node --check main.js` y `node --check server.mjs` | OK |
| Estáticos: `/`, `/en/`, `/gracias/`, `/en/thank-you/`, legales, sitemap, robots, CSS y JS → 200; `/gracias` y `/en` → 308 a la barra final | OK |
| Rutas bloqueadas (`/server.mjs`, `/data/leads.ndjson`, `/docs/...`, `/.gitignore`, traversal) | 404 |
| `POST /api/contact` inválido (JSON) → 422 con los 4 errores traducidos | OK |
| `POST /api/contact` válido (JSON, es) → 200 `{ok:true,redirect:"/gracias/"}` y lead guardado en `data/leads.ndjson` | OK |
| `POST /api/contact` válido sin JavaScript (urlencoded, en) → 303 a `/en/thank-you/` y lead guardado | OK |
| Honeypot relleno → 200 sin guardar; formulario inválido sin JS → 303 a `/en/?error=1#contacto` | OK |
| 6 envíos seguidos desde la misma IP → el sexto responde 429 | OK |
| Cuerpo > 16 KB → 413; tipo no admitido → 415; `GET /api/contact` → 405 | OK |
| Navegador (Chromium headless, Playwright, `127.0.0.1:3000`): ES vacío → 4 errores y foco en nombre; ES completo → navega a `/gracias/` con h1 y `noindex`; botón vuelve a `/` | OK |
| EN completo → navega a `/en/thank-you/` con h1 correcto; `?error=1` muestra el aviso de error | OK |
| Gracias ES/EN sin overflow horizontal a 390 y 1440 px; selector de idioma alineado a la derecha | OK |
| Demo tras el cambio: `aria-busy` mientras corre, 4 pasos en «Listo», foco en el botón | OK |
| Portada ES/EN a 390 px: sin overflow; raíl de proyectos con etiqueta traducida | OK |
| Sin errores de consola ni `pageerror` | OK |

No se probó el aviso por correo con Resend (no hay clave), ni un despliegue real con proxy o HTTPS, ni Safari/Firefox.

---

## 11. Auditoría de rendimiento y shader (23/12/2026)

Informe completo, causas y métricas antes/después: [auditoria-rendimiento.md](./auditoria-rendimiento.md). Copia recuperable previa: `backup/pre-rendimiento-2026-12-23.tar.gz`.

Resumen:

- El shader se separó a `shader.js` / `shader.min.js` y se carga en diferido con `import()` (con `prefers-reduced-motion` no se descarga). `main.min.js` baja de 19.018 B a 13.894 B.
- Cuatro niveles gráficos adaptativos (`high`, `medium`, `low`, `static`) con presupuesto de píxeles (1,4 / 0,8 / 0,35 / 0,25 Mpx), DPR dinámico (baja la escala si los fotogramas superan 26 ms), detección de render por software (un fotograma fijo y parada) y fallback al degradado CSS sin WebGL.
- GLSL optimizado sin cambiar la paleta ni la composición: deformación con 2 octavas normalizadas y 4/3/2 octavas principales según nivel.
- `server.mjs`: Brotli/gzip con caché, ETag/304, `Vary` y cabeceras de caché.
- `content-visibility` se conservó; las anclas se recolocan por JS al terminar el salto (antes «Demo» quedaba a 311 px y «Preguntas» a −409 px; ahora a 1 px y 0 px).
- Lighthouse escritorio: 100/100/100/100, FCP 0,2 s, LCP 0,3 s, TBT 0 ms, CLS 0, TTFB 2 ms, 119 KB (antes 0,3 s / 0,4 s / 0 ms / 0 / 23 ms / 188 KB). Móvil (solo rendimiento, con caída de pestaña al final en esta VM): 98–100, FCP 0,8–1,2 s, LCP 1,2–1,5 s, TBT 60–180 ms, CLS 0 (antes 99, 1,1 s, 1,8 s, 70–110 ms).
- Pruebas Playwright: 26/26 de shader, niveles, DPR dinámico, reduced-motion y fallback; 16/16 de formulario y gracias; CLS 0; capturas antes/después en `shots/rendimiento/`.
- No medido: FPS en GPU real, INP de campo, Safari/Firefox ni móviles reales. Lighthouse móvil no completa las categorías de accesibilidad/SEO en este entorno.
