/* ==========================================================================
   Sidera — interacciones, shader WebGL del hero y validación del formulario.
   Sin dependencias. Todo se desactiva o simplifica con prefers-reduced-motion.
   ========================================================================== */
(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  // URL absoluta de este script: base para cargar shader.min.js también desde /en/
  const SCRIPT_BASE = document.currentScript ? document.currentScript.src : window.location.href;
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));
  const LANG = (document.documentElement.lang || "es").slice(0, 2) === "en" ? "en" : "es";
  const NUM = new Intl.NumberFormat(LANG === "en" ? "en-GB" : "es-ES", { maximumFractionDigits: 0 });
  const track = (name, params) => {
    if (typeof window.sideraTrack === "function") window.sideraTrack(name, params || {});
  };

  /* Textos que genera el JavaScript (el HTML estático ya viene traducido) */
  const T = {
    es: {
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      errName: "Escribe tu nombre.",
      errEmail: "Escribe un email válido, como ada@empresa.com.",
      errService: "Elige qué necesitas.",
      errMessage: "Cuéntanos un poco más (mínimo 10 caracteres).",
      sending: "Enviando tu mensaje…",
      spam: "No se pudo enviar. Revisa los datos e inténtalo de nuevo.",
      sendError: "No se pudo enviar el mensaje. Inténtalo de nuevo en unos minutos.",
      network: "No hay conexión con el servidor. Revisa tu conexión e inténtalo de nuevo.",
      railWork: "Proyectos: desliza horizontalmente",
      railQuotes: "Testimonios: desliza horizontalmente",
      pending: "En espera",
      running: "En curso",
      done: "Listo",
      run: "Ejecutar flujo",
      runningBtn: "Ejecutando…",
      rerun: "Ejecutar de nuevo",
      flowDone: "Listo en <strong>0,4 s</strong> · 0 tareas manuales",
      flows: {
        lead: [
          ["Entra un lead", "Formulario web o email"],
          ["Se enriquece", "Datos de empresa y encaje"],
          ["Se decide", "Regla: tamaño y sector"],
          ["Llega al CRM", "Asignado y con aviso"]
        ],
        ticket: [
          ["Se abre una incidencia", "Email, formulario o chat"],
          ["Se clasifica", "Tipo, urgencia y cliente"],
          ["Se actúa", "Respuesta o tarea asignada"],
          ["Se avisa", "Email al responsable"]
        ],
        invoice: [
          ["Llega una factura", "Buzón o carpeta compartida"],
          ["Se leen los datos", "Proveedor, importe y fecha"],
          ["Se valida", "Contra pedido y presupuesto"],
          ["Se registra", "Contabilidad y archivo"]
        ]
      }
    },
    en: {
      openMenu: "Open menu",
      closeMenu: "Close menu",
      errName: "Enter your name.",
      errEmail: "Enter a valid email, such as ada@company.com.",
      errService: "Choose what you need.",
      errMessage: "Tell us a bit more (at least 10 characters).",
      sending: "Sending your message…",
      spam: "We could not send it. Check the details and try again.",
      sendError: "We could not send your message. Please try again in a few minutes.",
      network: "No connection to the server. Check your connection and try again.",
      railWork: "Projects: scroll horizontally",
      railQuotes: "Testimonials: scroll horizontally",
      pending: "Waiting",
      running: "Running",
      done: "Done",
      run: "Run workflow",
      runningBtn: "Running…",
      rerun: "Run again",
      flowDone: "Done in <strong>0.4 s</strong> · 0 manual tasks",
      flows: {
        lead: [
          ["A lead arrives", "Web form or email"],
          ["Enriched", "Company data and fit"],
          ["Decision made", "Rule: size and sector"],
          ["Reaches the CRM", "Assigned, with an alert"]
        ],
        ticket: [
          ["A ticket is opened", "Email, form or chat"],
          ["Classified", "Type, urgency and customer"],
          ["Action taken", "Reply or assigned task"],
          ["Owner notified", "Email to the right person"]
        ],
        invoice: [
          ["An invoice arrives", "Inbox or shared folder"],
          ["Data extracted", "Vendor, amount and date"],
          ["Validated", "Against order and budget"],
          ["Recorded", "Accounting and archive"]
        ]
      }
    }
  }[LANG];

  /* ---------------------------------------------------------------------
     1. Header: estado al hacer scroll + menú móvil
     --------------------------------------------------------------------- */
  const header = $(".site-header");
  const nav = $(".nav");
  const navToggle = $(".nav-toggle");
  const navLinks = $("#nav-links");
  const navScrim = $("#nav-scrim");
  const navMq = window.matchMedia("(max-width: 900px)");
  let lastY = window.scrollY;
  let scrimTimer = 0;

  let headerRaf = 0;
  const onScrollHeader = () => {
    if (headerRaf) return;
    headerRaf = requestAnimationFrame(() => {
      headerRaf = 0;
      const y = window.scrollY;
      header.classList.toggle("is-scrolled", y > 24);
      // El header se aparta al bajar y vuelve al subir (solo en móvil/tablet)
      const menuOpen = nav.classList.contains("is-open");
      if (navMq.matches && !menuOpen) {
        header.classList.toggle("is-hidden", y > lastY && y > 170);
      } else {
        header.classList.remove("is-hidden");
      }
      lastY = y;
    });
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  const isMenuOpen = () => nav.classList.contains("is-open");

  const openNav = () => {
    clearTimeout(scrimTimer);
    nav.classList.add("is-open");
    navToggle.setAttribute("aria-expanded", "true");
    navToggle.setAttribute("aria-label", T.closeMenu);
    navScrim.hidden = false;
    requestAnimationFrame(() => navScrim.classList.add("is-visible"));
    document.body.classList.add("nav-open");
    header.classList.remove("is-hidden");
    // El panel pasa de hidden a visible con transición: se espera a que sea enfocable
    setTimeout(() => {
      if (!isMenuOpen()) return;
      const first = navLinks.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    }, 80);
  };

  const closeNav = (restoreFocus = false) => {
    if (!isMenuOpen()) return;
    nav.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", T.openMenu);
    navScrim.classList.remove("is-visible");
    document.body.classList.remove("nav-open");
    scrimTimer = setTimeout(() => { navScrim.hidden = true; }, 360);
    if (restoreFocus) navToggle.focus();
  };

  navToggle.addEventListener("click", () => {
    if (isMenuOpen()) closeNav(true);
    else openNav();
  });
  navLinks.addEventListener("click", (e) => {
    if (e.target.closest("a")) closeNav();
  });
  navScrim.addEventListener("click", () => closeNav(true));

  document.addEventListener("keydown", (e) => {
    if (!isMenuOpen()) return;
    if (e.key === "Escape") {
      e.preventDefault();
      closeNav(true);
      return;
    }
    if (e.key !== "Tab") return;
    // Foco atrapado dentro del menú y su botón
    const items = $$("a[href], button", nav).filter((el) => el.offsetParent !== null && !el.hidden);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || !nav.contains(document.activeElement))) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  // Si se pasa a escritorio con el menú abierto, se cierra y se libera el scroll
  navMq.addEventListener("change", (e) => {
    if (!e.matches) closeNav();
    else if (isMenuOpen()) closeNav();
  });

  /* Enlaces ancla: con content-visibility:auto las secciones aún no pintadas
     usan una altura estimada (820 px). Al saltar a un ancla, el navegador
     puede quedarse corto o largo; cuando el destino ya está maquetado se
     recoloca en su sitio exacto. */
  let hashFixUntil = 0;
  const fixHashTarget = () => {
    if (performance.now() > hashFixUntil) return;
    const id = location.hash.slice(1);
    if (!id) return;
    const target = document.getElementById(decodeURIComponent(id));
    if (!target) return;
    const top = target.getBoundingClientRect().top + window.scrollY;
    if (Math.abs(window.scrollY - top) > 2) window.scrollTo({ top, behavior: "auto" });
  };
  const scheduleHashFix = () => {
    hashFixUntil = performance.now() + 1800;
    [700, 1300, 1750].forEach((ms) => setTimeout(fixHashTarget, ms));
  };
  window.addEventListener("hashchange", scheduleHashFix);
  window.addEventListener("scrollend", fixHashTarget);
  document.addEventListener("click", (e) => {
    if (e.target.closest('a[href^="#"]')) scheduleHashFix();
  });
  if (location.hash) window.addEventListener("load", scheduleHashFix);

  /* Enlace activo según la sección visible */
  const navAnchors = $$("a[href^='#']", navLinks).filter((a) => !a.closest(".nav-menu-cta") && !a.closest(".nav-menu-mail"));
  const sectionById = new Map(
    navAnchors
      .map((a) => [a.getAttribute("href").slice(1), a])
      .filter(([id]) => document.getElementById(id))
  );
  if ("IntersectionObserver" in window && sectionById.size) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navAnchors.forEach((a) => a.removeAttribute("aria-current"));
          const link = sectionById.get(entry.target.id);
          if (link) link.setAttribute("aria-current", "true");
        });
      },
      { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
    );
    sectionById.forEach((_, id) => sectionObserver.observe(document.getElementById(id)));
  }

  /* ---------------------------------------------------------------------
     2. Animaciones de entrada al hacer scroll
     --------------------------------------------------------------------- */
  const revealEls = $$(".reveal");
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-in"));
  } else {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains("reveal"));
          const i = Math.max(0, siblings.indexOf(el));
          el.style.setProperty("--d", `${Math.min(i, 5) * 80}ms`);
          el.classList.add("is-in");
          obs.unobserve(el);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  /* ---------------------------------------------------------------------
     3. Contadores de métricas
     --------------------------------------------------------------------- */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || "0", 10);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const fmt = (v) => prefix + v.toFixed(decimals).replace(".", LANG === "en" ? "." : ",") + suffix;
    if (reduceMotion.matches) {
      el.textContent = fmt(target);
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(target * eased);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (reduceMotion.matches || !("IntersectionObserver" in window)) {
    counters.forEach(runCounter);
  } else {
    const cio = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => cio.observe(el));
  }

  /* ---------------------------------------------------------------------
     4. Brillo que sigue al cursor en las tarjetas
     --------------------------------------------------------------------- */
  // Solo con ratón: en táctil el brillo seguiría al dedo y forzaría repintados
  $$(".card").forEach((card) => {
    let raf = 0;
    let px = 0;
    let py = 0;
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      px = e.clientX - r.left;
      py = e.clientY - r.top;
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        card.style.setProperty("--mx", `${px}px`);
        card.style.setProperty("--my", `${py}px`);
      });
    });
  });

  /* ---------------------------------------------------------------------
     4b. Raíles táctiles (proyectos y testimonios): foco por teclado y
     etiqueta accesible solo cuando de verdad hay desplazamiento horizontal
     --------------------------------------------------------------------- */
  const railMq = window.matchMedia("(max-width: 767px)");
  const rails = $$(".work-grid, .quotes");
  const syncRails = () => {
    rails.forEach((rail) => {
      if (railMq.matches) {
        rail.setAttribute("tabindex", "0");
        rail.setAttribute("role", "group");
        rail.setAttribute("aria-label", rail.classList.contains("work-grid") ? T.railWork : T.railQuotes);
      } else {
        rail.removeAttribute("tabindex");
        rail.removeAttribute("role");
        rail.removeAttribute("aria-label");
      }
    });
  };
  syncRails();
  railMq.addEventListener("change", syncRails);

  /* ---------------------------------------------------------------------
     5. Progreso de la línea del método
     --------------------------------------------------------------------- */
  const steps = $$(".step");
  let stepsRaf = 0;
  const updateSteps = () => {
    stepsRaf = 0;
    const vh = window.innerHeight;
    const focus = vh * 0.58;
    steps.forEach((step) => {
      const r = step.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (focus - r.top) / Math.max(1, r.height)));
      step.style.setProperty("--progress", `${(p * 100).toFixed(1)}%`);
      step.classList.toggle("is-active", p > 0.15);
    });
  };
  const onStepsScroll = () => {
    if (!stepsRaf) stepsRaf = requestAnimationFrame(updateSteps);
  };
  updateSteps();
  window.addEventListener("scroll", onStepsScroll, { passive: true });
  window.addEventListener("resize", onStepsScroll, { passive: true });

  /* ---------------------------------------------------------------------
     6. Formulario de contacto: validación accesible + envío a /api/contact
     --------------------------------------------------------------------- */
  const form = $("#contact-form");
  const status = $("#form-status");
  const submitBtn = $("button[type='submit']", form);
  const rules = {
    nombre: (v) => (v.trim().length >= 2 ? "" : T.errName),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : T.errEmail),
    servicio: (v) => (v ? "" : T.errService),
    mensaje: (v) => (v.trim().length >= 10 ? "" : T.errMessage),
  };
  const formLoadedAt = performance.now();
  const setStatus = (text, isError = false) => {
    status.textContent = text;
    status.classList.toggle("is-error", isError);
  };

  const setFieldError = (field, message) => {
    const errorEl = $(`#e-${field.name}`);
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (errorEl) errorEl.textContent = message || "";
    return !message;
  };

  const validateField = (field) => {
    const rule = rules[field.name];
    if (!rule) return true;
    return setFieldError(field, rule(field.value));
  };

  $$("input, select, textarea", form).forEach((field) => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") validateField(field);
    });
  });

  // Vuelta desde el servidor sin JavaScript o con error: /?error=1#contacto
  if (new URLSearchParams(window.location.search).has("error")) setStatus(T.sendError, true);

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    setStatus("");
    const fields = $$("input, select, textarea", form).filter((f) => f.name !== "website");
    let firstInvalid = null;
    fields.forEach((field) => {
      if (!validateField(field) && !firstInvalid) firstInvalid = field;
    });
    if (firstInvalid) {
      firstInvalid.focus();
      track("form_error", { reason: "validation" });
      return;
    }
    const data = new FormData(form);
    // Antispam en el navegador: campo trampa oculto + tiempo mínimo de cumplimentación
    const honeypot = String(data.get("website") || "").trim();
    if (honeypot || performance.now() - formLoadedAt < 2000) {
      setStatus(T.spam, true);
      track("form_error", { reason: "spam_guard" });
      return;
    }
    submitBtn.disabled = true;
    setStatus(T.sending);
    let res;
    let json = {};
    try {
      res = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
        body: new URLSearchParams(data).toString(),
      });
      json = await res.json().catch(() => ({}));
    } catch (err) {
      submitBtn.disabled = false;
      setStatus(T.network, true);
      track("form_error", { reason: "network" });
      return;
    }
    submitBtn.disabled = false;
    if (res.ok && json.ok) {
      track("form_submit", { service: String(data.get("servicio")) });
      window.location.assign(json.redirect || (LANG === "en" ? "/en/thank-you/" : "/gracias/"));
      return;
    }
    let serverInvalid = null;
    if (json.errors) {
      Object.keys(json.errors).forEach((name) => {
        const field = form.elements[name];
        if (field && field.setAttribute) {
          setFieldError(field, json.errors[name]);
          if (!serverInvalid) serverInvalid = field;
        }
      });
    }
    if (serverInvalid) serverInvalid.focus();
    setStatus(json.message || T.sendError, true);
    track("form_error", { reason: res.status === 429 ? "rate_limit" : "server" });
  });

  /* ---------------------------------------------------------------------
     6b. Demo de automatización (flujo ilustrativo)
     --------------------------------------------------------------------- */
  const flowList = $("#flow-steps");
  if (flowList) {
    const scenarios = $$(".scenario");
    const runBtn = $("#flow-run");
    const flowResult = $("#flow-result");
    let scenario = "lead";
    let flowTimers = [];
    let flowRunning = false;

    const stateLabel = (s) => (s === "done" ? T.done : s === "running" ? T.running : T.pending);

    const paintFlow = (states) => {
      flowList.innerHTML = T.flows[scenario].map(([title, detail], i) => {
        const st = states[i] || "pending";
        return `<li class="flow-step" data-state="${st}"><span class="fs-idx" aria-hidden="true">${i + 1}</span><span class="fs-body"><span class="fs-title">${title}</span><span class="fs-detail">${detail}</span></span><span class="fs-state">${stateLabel(st)}</span></li>`;
      }).join("");
    };

    const stopFlow = () => {
      flowTimers.forEach(clearTimeout);
      flowTimers = [];
      flowRunning = false;
    };

    const resetFlow = () => {
      stopFlow();
      paintFlow([]);
      flowResult.textContent = "";
      runBtn.textContent = T.run;
      runBtn.removeAttribute("aria-busy");
    };

    const runFlow = () => {
      if (flowRunning) return;
      stopFlow();
      flowResult.textContent = "";
      // El botón sigue enfocado y pulsable (el guard flowRunning ignora clics
      // repetidos): deshabilitarlo devolvería el foco al inicio de la página.
      runBtn.textContent = T.runningBtn;
      runBtn.setAttribute("aria-busy", "true");
      const steps = T.flows[scenario].length;
      track("demo_run", { scenario });
      if (reduceMotion.matches) {
        paintFlow(Array(steps).fill("done"));
        flowResult.innerHTML = T.flowDone;
        runBtn.removeAttribute("aria-busy");
        runBtn.textContent = T.rerun;
        return;
      }
      flowRunning = true;
      const states = [];
      const stepDelay = 460;
      for (let i = 0; i < steps; i++) {
        flowTimers.push(setTimeout(() => {
          states[i] = "running";
          paintFlow(states);
        }, i * stepDelay));
        flowTimers.push(setTimeout(() => {
          states[i] = "done";
          paintFlow(states);
          if (i === steps - 1) {
            flowRunning = false;
            runBtn.removeAttribute("aria-busy");
            runBtn.textContent = T.rerun;
            flowResult.innerHTML = T.flowDone;
          }
        }, i * stepDelay + stepDelay - 80));
      }
    };

    scenarios.forEach((btn) => {
      btn.addEventListener("click", () => {
        scenario = btn.dataset.scenario;
        scenarios.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
        resetFlow();
      });
    });
    runBtn.addEventListener("click", runFlow);
    resetFlow();
  }

  /* ---------------------------------------------------------------------
     6c. Calculadora orientativa de ahorro (solo con datos del usuario;
     no calcula precios ni presupuestos de la agencia)
     --------------------------------------------------------------------- */
  const calcHours = $("#calc-hours");
  if (calcHours) {
    const calcCost = $("#calc-cost");
    const calcAuto = $("#calc-auto");
    const calcAutoOut = $("#calc-auto-out");
    const calcHoursOut = $("#calc-hours-out");
    const calcEurOut = $("#calc-eur-out");
    const clamp = (v, min, max) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

    const updateCalc = () => {
      const hours = clamp(parseFloat(calcHours.value), 1, 60);
      const cost = clamp(parseFloat(calcCost.value), 10, 200);
      const auto = parseFloat(calcAuto.value);
      const savedHours = hours * 4.33 * (auto / 100);
      const savedYear = savedHours * 12 * cost;
      calcAutoOut.textContent = `${auto} %`;
      calcHoursOut.textContent = `≈ ${NUM.format(Math.round(savedHours))} h`;
      calcEurOut.textContent = LANG === "en"
        ? `≈ $${NUM.format(Math.round(savedYear))}`
        : `≈ ${NUM.format(Math.round(savedYear))} $`;
    };
    calcAuto.addEventListener("input", updateCalc);
    [calcHours, calcCost].forEach((input) => input.addEventListener("input", updateCalc));
    [calcHours, calcCost, calcAuto].forEach((input) => input.addEventListener("change", () => {
      updateCalc();
      track("calculator_change", {});
    }));
    updateCalc();
  }

  /* ---------------------------------------------------------------------
     6d. Consentimiento de cookies y capa de medición
     window.sideraTrack(nombre, datos) encola eventos en window.dataLayer
     solo si el usuario ha aceptado. Para conectar GA4, Plausible u otro:
     define window.sideraAnalyticsSink = (evento) => { ... } antes de cargar
     este script. Sin sumidero no se envía nada a ningún servidor.
     --------------------------------------------------------------------- */
  (() => {
    const KEY = "sidera-consent-v1";
    const banner = $("#consent");
    window.dataLayer = window.dataLayer || [];
    let consent = null;
    try { consent = window.localStorage.getItem(KEY); } catch (e) { consent = null; }

    window.sideraTrack = (event, params) => {
      if (consent !== "granted") return;
      const payload = Object.assign({ event, page_language: LANG, page_path: window.location.pathname }, params || {});
      window.dataLayer.push(payload);
      if (typeof window.sideraAnalyticsSink === "function") {
        try { window.sideraAnalyticsSink(payload); } catch (e) { /* el sumidero no debe romper la página */ }
      }
    };

    const setConsent = (value) => {
      consent = value === "granted" ? "granted" : "denied";
      try { window.localStorage.setItem(KEY, consent); } catch (e) { /* modo privado */ }
      if (banner) banner.hidden = true;
      window.sideraTrack("consent_update", { choice: consent });
    };

    if (banner) {
      if (consent !== "granted" && consent !== "denied") banner.hidden = false;
      banner.addEventListener("click", (e) => {
        const btn = e.target.closest("[data-consent]");
        if (btn) setConsent(btn.dataset.consent);
      });
    }
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-consent-open]")) {
        if (banner) {
          banner.hidden = false;
          const b = banner.querySelector("[data-consent]");
          if (b) b.focus();
        }
      }
    });

    // Clics en CTA y en el selector de idioma (sin datos personales)
    document.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      if (link.closest(".lang-switch")) {
        window.sideraTrack("language_switch", { to: link.getAttribute("hreflang") || "" });
        return;
      }
      if (link.matches(".btn-primary, .btn-ghost, .contact-mail, .btn-block")) {
        const section = link.closest("section");
        window.sideraTrack("cta_click", {
          location: section ? section.id : (link.closest(".site-footer") ? "footer" : "nav"),
          label: (link.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60),
        });
      }
    });
  })();

  /* ---------------------------------------------------------------------
     7. Shader WebGL del hero (carga diferida y división de código)
     El módulo shader.min.js solo se descarga cuando el navegador está libre
     y el usuario no pide movimiento reducido. Si no hay WebGL o el módulo
     falla, se oculta el lienzo y queda el degradado CSS del hero.
     --------------------------------------------------------------------- */
  const canvas = $("#gl");
  const hero = $(".hero");
  if (canvas && hero) {
    const bootShader = () => {
      if (reduceMotion.matches) { canvas.hidden = true; return; }
      import(new URL("shader.min.js", SCRIPT_BASE).href)
        .then((mod) => mod.startHeroShader(canvas, hero))
        .catch(() => { canvas.hidden = true; });
    };
    const scheduleShader = () => {
      const delay = window.matchMedia("(max-width: 767px)").matches ? 1600 : 600;
      setTimeout(() => {
        if ("requestIdleCallback" in window) requestIdleCallback(bootShader, { timeout: 900 });
        else bootShader();
      }, delay);
    };
    if (document.readyState === "complete") scheduleShader();
    else window.addEventListener("load", scheduleShader, { once: true });
  }
})();
