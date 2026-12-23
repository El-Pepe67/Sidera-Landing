# Sidera — landing

Landing estática de Sidera (estudio digital de webs, automatizaciones y e-commerce) con backend propio para el formulario de contacto. Sin framework y sin dependencias: HTML, CSS y JavaScript nativos, más un servidor Node (`server.mjs`).

- Español: `/` (`index.html`) · Inglés: `/en/` (`en/index.html`)
- Legal: `/privacidad.html` y `/en/privacy.html`
- Gracias: `/gracias/` y `/en/thank-you/` (noindex)
- Demo interactiva, calculadora orientativa (en dólares), formulario con antispam y consentimiento de cookies.

## Arranque rápido

Requisitos: Node.js 18 o superior (probado con Node 24) y, solo para regenerar los `.min`, `npx` (esbuild).

```bash
node server.mjs
# http://localhost:3000
```

Variables de entorno (todas opcionales):

| Variable | Por defecto | Uso |
| --- | --- | --- |
| `PORT` | `3000` | Puerto HTTP |
| `HOST` | `0.0.0.0` | Interfaz de escucha |
| `DATA_DIR` | `./data` | Carpeta de `leads.ndjson` |
| `RESEND_API_KEY` | vacío | Si está definida, envía un aviso por correo de cada solicitud (Resend) |
| `CONTACT_TO` | `hola@sidera.studio` | Destinatario del aviso |
| `CONTACT_FROM` | `Sidera Web <web@sidera.studio>` | Remitente verificado en Resend |

En producción, define las variables en el panel del hosting. No subas claves al repositorio.

## Estructura

```
index.html, en/index.html        portada ES / EN
privacidad.html, en/privacy.html política de privacidad y cookies
gracias/, en/thank-you/          páginas tras enviar el formulario (noindex)
styles.css  → styles.min.css     estilos (fuente y minificado)
main.js     → main.min.js        navegación, demo, calculadora, formulario, consentimiento
shader.js   → shader.min.js      shader WebGL del hero (carga diferida, niveles adaptativos)
fonts/                           Inter e Inter Tight (woff2, OFL 1.1)
server.mjs                       servidor estático + POST /api/contact
sitemap.xml, robots.txt          SEO
docs/                            documentación del proyecto
```

Carpetas ignoradas por git: `data/` (solicitudes guardadas), `backup/` (copia interna previa a los cambios de rendimiento), `shots/` (capturas locales de pruebas y de antes/después; las rutas a `shots/` en `docs/` remiten a esas capturas locales), `node_modules/`, `.env*`, registros.

## Servidor y API

`server.mjs` no usa dependencias externas:

- Sirve los estáticos con compresión Brotli/gzip en memoria, `ETag` + `304`, `Vary` y cabeceras de caché (`no-cache` para HTML/CSS/JS, 7 días para fuentes e imágenes).
- `POST /api/contact`: acepta `application/x-www-form-urlencoded` (sin JavaScript) o `application/json` (con `fetch`). Cuerpo máximo 16 KB.
  - Valida nombre, email, servicio y mensaje en el idioma de la página (`lang`).
  - Antispam: honeypot `website` (se descarta en silencio) y límite de 5 envíos por IP cada 10 minutos (en memoria).
  - Guarda cada solicitud en `data/leads.ndjson` (permisos 600; no guarda la IP).
  - Si existe `RESEND_API_KEY`, envía un aviso a `CONTACT_TO` con `reply_to` del remitente. Un fallo de correo no pierde la solicitud.
  - Respuestas: `200 {ok:true,redirect}` (la página navega a gracias), `422 {errors}`, `429`, `413`, `415` o `303` sin JavaScript.
- Bloquea con 404 `server.mjs`, `data/`, `docs/`, `shots/`, `backup/`, archivos ocultos y rutas fuera de la raíz. Añade `X-Content-Type-Options: nosniff` y `Referrer-Policy`.

## Compilar los minificados

No hay build obligatorio: el sitio usa los `.min` ya incluidos. Para regenerarlos tras editar las fuentes:

```bash
npx --yes esbuild styles.css --minify --legal-comments=none --outfile=styles.min.css
npx --yes esbuild main.js --minify --legal-comments=none --outfile=main.min.js
npx --yes esbuild shader.js --minify --format=esm --legal-comments=none --outfile=shader.min.js
```

## Detalles que conviene conocer

- **Shader del hero**: `main.js` carga `shader.min.js` con `import()` después de `load` y en tiempo libre; con `prefers-reduced-motion` no se descarga. Cuatro niveles (`high`, `medium`, `low`, `static`), DPR dinámico, detección de render por software (un fotograma fijo y parada) y fallback al degradado CSS si no hay WebGL.
- **Moneda**: la calculadora y los presupuestos muestran dólares (`$`). En español va pospuesto (`≈ 3897 $`); en inglés, delante (`≈ $3,897`). Los id `calc-eur-out` y `calc-cost` conservan su nombre histórico.
- **Anclas y `content-visibility:auto`**: las secciones inferiores usan `content-visibility:auto`; `main.js` recoloca el destino de los enlaces `#` cuando la sección ya está maquetada.
- **Consentimiento**: banner `#consent`, decisión en `localStorage` (`sidera-consent-v1`) y cola de eventos `window.dataLayer` con punto de extensión `window.sideraAnalyticsSink`. Sin proveedor de analítica conectado.
- **Contenido provisional**: métricas, casos y testimonios llevan la clase `.provisional`; los datos fiscales de la política están pendientes (`.legal-box`).
- **Sin secretos en el repo**: `.env`, `data/` y `backup/` están en `.gitignore`.

## Pruebas y estado

Las pruebas se hicieron con Chromium headless (Playwright) y Lighthouse 13.9.1 sobre el servidor local, sin GPU real. Resultados y limitaciones completos en [docs/auditoria-rendimiento.md](docs/auditoria-rendimiento.md) y [docs/evolucion-proyecto.md](docs/evolucion-proyecto.md):

- Formulario, antispam, honeypot, límite por IP, páginas de gracias y rutas bloqueadas: OK.
- Shader, niveles, DPR dinámico, `prefers-reduced-motion` y fallback: 26/26.
- Lighthouse escritorio: 100 en rendimiento, accesibilidad, buenas prácticas y SEO. Móvil (solo rendimiento): 98–100.
- Sin medir: FPS en GPU real, INP de campo, Safari/Firefox y dispositivos reales. Aviso por correo con Resend sin probar (falta la clave). Lighthouse móvil completo se cae al final en la máquina virtual de pruebas.

## Documentación

- [docs/evolucion-proyecto.md](docs/evolucion-proyecto.md) — fases, arquitectura, decisiones y pruebas.
- [docs/auditoria-rendimiento.md](docs/auditoria-rendimiento.md) — auditoría de rendimiento y shader, métricas antes/después.
- [docs/sistema-diseno.md](docs/sistema-diseno.md) — tokens, componentes y breakpoints.
- [docs/guia-rapida.md](docs/guia-rapida.md), [docs/design-basics.md](docs/design-basics.md), [docs/referencias-diseno.md](docs/referencias-diseno.md) y [docs/diseno-premium.md](docs/diseno-premium.md) — guías de diseño.

## Licencias

- Código del sitio: uso privado del proyecto Sidera.
- Fuentes en `fonts/`: Inter e Inter Tight, SIL OFL 1.1 (ver `fonts/OFL.txt`).
- Dominio previsto: `https://sidera.studio/` (aún sin desplegar).
