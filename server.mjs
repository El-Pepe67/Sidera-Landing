/* ==========================================================================
   Sidera — servidor del sitio y backend del formulario de contacto.
   Sin dependencias. Node 18+.

   - Sirve los archivos estáticos del proyecto.
   - POST /api/contact valida, guarda el lead en data/leads.ndjson y, si hay
     RESEND_API_KEY, envía un aviso por correo con Resend.
   - Con JavaScript responde JSON y la página redirige a /gracias/ o
     /en/thank-you/; sin JavaScript responde 303 a la misma página.

   Variables de entorno (todas opcionales):
     PORT (3000), HOST (0.0.0.0), DATA_DIR (./data)
     RESEND_API_KEY, CONTACT_TO (hola@sidera.studio),
     CONTACT_FROM (Sidera Web <web@sidera.studio>)
   ========================================================================== */
import http from "node:http";
import path from "node:path";
import { createReadStream } from "node:fs";
import { appendFile, mkdir, readFile, stat } from "node:fs/promises";
import { brotliCompressSync, gzipSync, constants as zlib } from "node:zlib";
import { randomUUID } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || "0.0.0.0";
const DATA_DIR = path.resolve(process.env.DATA_DIR || path.join(ROOT, "data"));
const LEADS_FILE = path.join(DATA_DIR, "leads.ndjson");
const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const CONTACT_TO = process.env.CONTACT_TO || "hola@sidera.studio";
const CONTACT_FROM = process.env.CONTACT_FROM || "Sidera Web <web@sidera.studio>";

const MAX_BODY = 16 * 1024;
const RATE_MAX = 5;
const RATE_WINDOW = 10 * 60 * 1000;
const THANKS = { es: "/gracias/", en: "/en/thank-you/" };
const HOME = { es: "/", en: "/en/" };

// Archivos y carpetas que no se sirven en público
const BLOCKED = new Set(["data", "docs", "shots", "backup", "node_modules", "server.mjs", "package.json", "package-lock.json", "README.md"]);
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".map": "application/json; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

const COPY = {
  es: {
    errName: "Escribe tu nombre.",
    errEmail: "Escribe un email válido, como ada@empresa.com.",
    errService: "Elige qué necesitas.",
    errMessage: "Cuéntanos un poco más (mínimo 10 caracteres).",
    rate: "Has enviado varios mensajes seguidos. Espera unos minutos e inténtalo de nuevo.",
    bad: "No se pudo enviar el mensaje. Inténtalo de nuevo.",
    subject: (l) => `Nuevo contacto web: ${l.servicio} — ${l.nombre}`,
    fields: [
      ["Nombre", "nombre"], ["Email", "email"], ["Empresa", "empresa"],
      ["Servicio", "servicio"], ["Presupuesto orientativo", "presupuesto"], ["Idioma", "lang"],
    ],
  },
  en: {
    errName: "Enter your name.",
    errEmail: "Enter a valid email, such as ada@company.com.",
    errService: "Choose what you need.",
    errMessage: "Tell us a bit more (at least 10 characters).",
    rate: "You have sent several messages in a row. Wait a few minutes and try again.",
    bad: "We could not send your message. Please try again.",
    subject: (l) => `New website enquiry: ${l.servicio} — ${l.nombre}`,
    fields: [
      ["Name", "nombre"], ["Email", "email"], ["Company", "empresa"],
      ["Service", "servicio"], ["Indicative budget", "presupuesto"], ["Language", "lang"],
    ],
  },
};

const clean = (value, max) => String(value == null ? "" : value).replace(/\r\n/g, "\n").trim().slice(0, max);

function validate(body) {
  const lang = body.lang === "en" ? "en" : "es";
  const text = COPY[lang];
  const lead = {
    lang,
    nombre: clean(body.nombre, 100),
    email: clean(body.email, 254),
    empresa: clean(body.empresa, 120),
    servicio: clean(body.servicio, 80),
    presupuesto: clean(body.presupuesto, 80),
    mensaje: clean(body.mensaje, 5000),
  };
  const errors = {};
  if (lead.nombre.length < 2) errors.nombre = text.errName;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(lead.email)) errors.email = text.errEmail;
  if (lead.servicio.length < 1) errors.servicio = text.errService;
  if (lead.mensaje.length < 10) errors.mensaje = text.errMessage;
  return { lead, errors, lang };
}

/* ---------- Límite de envíos por IP (en memoria) ---------- */
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < RATE_WINDOW);
  if (list.length >= RATE_MAX) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 2000) {
    for (const [key, times] of hits) {
      if (!times.some((t) => now - t < RATE_WINDOW)) hits.delete(key);
    }
  }
  return false;
}

/* ---------- Lectura del cuerpo ---------- */
function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size <= MAX_BODY) chunks.push(chunk);
    });
    req.on("end", () => {
      if (size > MAX_BODY) reject(Object.assign(new Error("too_large"), { status: 413 }));
      else resolve(Buffer.concat(chunks).toString("utf8"));
    });
    req.on("error", reject);
  });
}

/* ---------- Guardado y aviso por correo ---------- */
async function saveLead(lead) {
  const record = { id: randomUUID(), receivedAt: new Date().toISOString(), ...lead };
  await mkdir(DATA_DIR, { recursive: true, mode: 0o700 });
  await appendFile(LEADS_FILE, JSON.stringify(record) + "\n", { mode: 0o600 });
  return record;
}

async function notify(lead) {
  if (!RESEND_API_KEY) return;
  const text = COPY[lead.lang];
  const body = text.fields
    .map(([label, key]) => `${label}: ${lead[key] || "—"}`)
    .concat(["", lead.mensaje])
    .join("\n");
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM,
        to: [CONTACT_TO],
        reply_to: lead.email,
        subject: text.subject(lead),
        text: body,
      }),
    });
    if (!res.ok) console.error(`[contact] Resend respondió ${res.status}`);
  } catch (err) {
    // El lead ya está guardado: un fallo de correo no debe perderlo
    console.error(`[contact] No se pudo avisar por correo: ${err.message}`);
  }
}

/* ---------- POST /api/contact ---------- */
async function handleContact(req, res) {
  const wantsJson = String(req.headers.accept || "").includes("application/json");
  const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() || req.socket.remoteAddress || "unknown";
  const sendJson = (status, payload) => {
    res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
    res.end(JSON.stringify(payload));
  };

  let body;
  try {
    const raw = await readBody(req);
    const type = String(req.headers["content-type"] || "");
    if (type.includes("application/json")) body = JSON.parse(raw || "{}");
    else if (type.includes("application/x-www-form-urlencoded")) body = Object.fromEntries(new URLSearchParams(raw));
    else return sendJson(415, { ok: false, message: COPY.es.bad });
  } catch (err) {
    const status = err.status || 400;
    return sendJson(status, { ok: false, message: status === 413 ? "too_large" : "bad_request" });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) body = {};

  const { lead, errors, lang } = validate(body);

  // Trampa antispam: se responde como si se hubiera enviado, pero se descarta
  if (clean(body.website, 200)) {
    if (wantsJson) return sendJson(200, { ok: true, redirect: THANKS[lang] });
    res.writeHead(303, { Location: THANKS[lang] });
    return res.end();
  }

  if (rateLimited(ip)) {
    if (wantsJson) return sendJson(429, { ok: false, message: COPY[lang].rate });
    res.writeHead(303, { Location: `${HOME[lang]}?error=rate#contacto` });
    return res.end();
  }

  if (Object.keys(errors).length) {
    if (wantsJson) return sendJson(422, { ok: false, errors, message: COPY[lang].bad });
    res.writeHead(303, { Location: `${HOME[lang]}?error=1#contacto` });
    return res.end();
  }

  try {
    await saveLead(lead);
  } catch (err) {
    console.error(`[contact] No se pudo guardar el lead: ${err.message}`);
    if (wantsJson) return sendJson(500, { ok: false, message: COPY[lang].bad });
    res.writeHead(303, { Location: `${HOME[lang]}?error=1#contacto` });
    return res.end();
  }

  await notify(lead);

  if (wantsJson) return sendJson(200, { ok: true, redirect: THANKS[lang] });
  res.writeHead(303, { Location: THANKS[lang] });
  res.end();
}

/* ---------- Archivos estáticos ---------- */
// Tipos que se comprimen al vuelo (una vez por versión de archivo)
const COMPRESSIBLE = new Set([".html", ".css", ".js", ".mjs", ".json", ".xml", ".txt", ".svg"]);
const encodedCache = new Map();

async function encodeFile(file, info) {
  const cached = encodedCache.get(file);
  if (cached && cached.mtimeMs === info.mtimeMs && cached.size === info.size) return cached;
  const raw = await readFile(file);
  const entry = {
    mtimeMs: info.mtimeMs,
    size: info.size,
    br: brotliCompressSync(raw, {
      params: {
        [zlib.BROTLI_PARAM_QUALITY]: 9,
        [zlib.BROTLI_PARAM_MODE]: zlib.BROTLI_MODE_TEXT,
      },
    }),
    gzip: gzipSync(raw, { level: 9 }),
  };
  encodedCache.set(file, entry);
  return entry;
}

function isBlocked(relative) {
  const segments = relative.split(path.sep);
  return segments.some((s) => s.startsWith(".")) || BLOCKED.has(segments[0]);
}

async function serveStatic(req, res, pathname) {
  let decoded;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    res.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Bad request");
  }
  const target = path.resolve(ROOT, "." + decoded);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) {
    res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Forbidden");
  }
  const relative = path.relative(ROOT, target);
  if (relative && isBlocked(relative)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Not found");
  }

  let file = target;
  try {
    let info = await stat(file);
    if (info.isDirectory()) {
      if (!pathname.endsWith("/")) {
        res.writeHead(308, { Location: pathname + "/" });
        return res.end();
      }
      file = path.join(file, "index.html");
      info = await stat(file);
    }
    if (!info.isFile()) throw new Error("not_file");

    const ext = path.extname(file).toLowerCase();
    const isFontOrImage = ext === ".woff2" || ext === ".png" || ext === ".jpg" || ext === ".svg" || ext === ".ico";
    const cacheControl = isFontOrImage ? "public, max-age=604800" : "no-cache";
    const etag = `W/"${info.size.toString(16)}-${Math.floor(info.mtimeMs).toString(16)}"`;
    const headers = {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "Cache-Control": cacheControl,
      ETag: etag,
      Vary: "Accept-Encoding",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "strict-origin-when-cross-origin",
    };
    if (req.headers["if-none-match"] === etag) {
      res.writeHead(304, headers);
      return res.end();
    }

    let body = null;
    if (COMPRESSIBLE.has(ext) && info.size > 400) {
      const accept = String(req.headers["accept-encoding"] || "");
      if (accept.includes("br") || accept.includes("gzip")) {
        try {
          const entry = await encodeFile(file, info);
          if (accept.includes("br")) {
            body = entry.br;
            headers["Content-Encoding"] = "br";
          } else {
            body = entry.gzip;
            headers["Content-Encoding"] = "gzip";
          }
        } catch {
          body = null;
        }
      }
    }

    headers["Content-Length"] = body ? body.length : info.size;
    res.writeHead(200, headers);
    if (req.method === "HEAD") return res.end();
    if (body) res.end(body);
    else createReadStream(file).pipe(res);
  } catch {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  const pathname = url.pathname;

  if (pathname === "/api/contact") {
    if (req.method !== "POST") {
      res.writeHead(405, { Allow: "POST", "Content-Type": "text/plain; charset=utf-8" });
      return res.end("Method not allowed");
    }
    handleContact(req, res).catch((err) => {
      console.error("[contact] Error inesperado:", err);
      if (!res.headersSent) res.writeHead(500, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify({ ok: false, message: "server_error" }));
    });
    return;
  }

  if (req.method !== "GET" && req.method !== "HEAD") {
    res.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
    return res.end("Method not allowed");
  }
  serveStatic(req, res, pathname);
});

server.listen(PORT, HOST, () => {
  console.log(`Sidera en http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
  console.log(`Leads: ${LEADS_FILE} · Correo: ${RESEND_API_KEY ? "Resend" : "desactivado (sin RESEND_API_KEY)"}`);
});
