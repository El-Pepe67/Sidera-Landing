/* ==========================================================================
   Sidera — shader del hero (módulo diferido, sin dependencias).
   Se descarga solo cuando el navegador está libre y el usuario no pide
   movimiento reducido.

   Niveles adaptativos:
     high    escritorio con recursos: 4 octavas, estelas, hasta 1,25 DPR
     medium  tablet o equipo medio:   3 octavas, estelas, hasta 1,0 DPR
     low     móvil o equipo limitado: 2 octavas, sin estelas, hasta 0,75 DPR
     static  render por software o sin GPU: un solo fotograma fijo y parada
   Además, un DPR dinámico reduce la resolución de dibujo si los fotogramas
   se alargan. Sin WebGL o con movimiento reducido, el hero usa su degradado
   CSS (el lienzo se oculta).
   ========================================================================== */

const LEVELS = {
  high: { octMain: 4, norm: "1.0333", streaks: true, fps: 60, maxScale: 1.25, budget: 1.4e6 },
  medium: { octMain: 3, norm: "1.1190", streaks: true, fps: 40, maxScale: 1.0, budget: 0.8e6 },
  low: { octMain: 2, norm: "1.2917", streaks: false, fps: 30, maxScale: 0.75, budget: 0.35e6 },
  static: { octMain: 3, norm: "1.1190", streaks: false, fps: 1, maxScale: 0.6, budget: 0.25e6 },
};

const VERT = `
  attribute vec2 a_pos;
  void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
  precision highp float;
  uniform vec2 u_res;
  uniform float u_time;
  uniform vec2 u_mouse;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }
  // Deformación del dominio: 2 octavas bastan y la normalización mantiene
  // el mismo rango que el fbm completo (0,96875 = 0,5 + 0,25 + 0,125 + 0,0625 + 0,03125)
  float fbmWarp(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 2; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v * 1.2917;
  }
  // Capas principales: el número de octavas depende del nivel gráfico y se
  // normaliza para conservar los umbrales de color originales
  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < OCT_MAIN; i++) {
      v += a * noise(p);
      p = rot * p * 2.03;
      a *= 0.5;
    }
    return v * NORM_MAIN;
  }

  void main() {
    vec2 uv = (gl_FragCoord.xy * 2.0 - u_res) / u_res.y;
    float t = u_time * 0.055;

    // Campo de flujo: dos capas de ruido deformadas entre sí
    vec2 q = vec2(
      fbmWarp(uv * 0.85 + vec2(0.0, t)),
      fbmWarp(uv * 0.85 + vec2(5.2, -t))
    );
    vec2 r = vec2(
      fbmWarp(uv * 1.05 + q * 1.7 + vec2(1.7, t * 1.25)),
      fbmWarp(uv * 1.05 + q * 1.7 + vec2(9.2, t * 1.05))
    );
    float f = fbm(uv * 1.2 + r * 1.55);
    float f2 = fbm(uv * 0.68 - r * 1.15 + vec2(t * 0.7, 0.0));

    // Cintas de luz (el fbm se concentra cerca de 0,5: se contrasta antes de colorear)
    float band = smoothstep(0.40, 0.62, f);
    float band2 = smoothstep(0.42, 0.64, f2);
    float halo = smoothstep(0.34, 0.56, f);

    vec3 col = vec3(0.0);
    col += vec3(0.16, 0.22, 1.00) * halo * 0.30;                                         // iris (halo)
    col += vec3(0.22, 0.30, 1.00) * band * 0.55;                                         // iris
    col += vec3(0.52, 0.30, 1.00) * band * band2 * 0.70;                                 // violeta
    col += vec3(0.16, 0.84, 0.68) * smoothstep(0.26, 0.62, band * band2) * 0.75;          // menta

    // Estelas diagonales: sensación de velocidad (solo en niveles alto y medio)
    #ifdef STREAKS
    vec2 suv = vec2(uv.x * 0.5 + uv.y * 0.32 + t * 2.4, uv.y * 2.6 - uv.x * 1.5);
    float streak = smoothstep(0.78, 0.97, noise(suv * 3.0));
    col += vec3(0.52, 0.6, 1.0) * streak * smoothstep(-0.4, 0.9, uv.x) * 0.30;
    #endif

    // Luz que sigue al cursor (suave)
    vec2 d = uv - u_mouse;
    col += vec3(0.30, 0.38, 1.0) * exp(-dot(d, d) * 1.7) * 0.32;

    // Relleno frío arriba a la izquierda y profundidad radial
    col += vec3(0.04, 0.07, 0.20) * smoothstep(1.9, 0.2, length(uv - vec2(-0.55, 0.85))) * 0.75;
    col *= 0.22 + 0.78 * smoothstep(2.2, 0.2, length((uv - vec2(0.35, 0.15)) * vec2(0.78, 1.0)));
    // La mitad izquierda queda oscura: protege el contraste del titular
    col *= 0.14 + 0.86 * smoothstep(-0.55, 0.75, uv.x);

    // Degradado inferior hacia el fondo de la página
    vec2 uvN = gl_FragCoord.xy / u_res;
    col *= smoothstep(0.0, 0.3, uvN.y) * 0.82 + 0.18;

    // Grano fino para evitar bandas
    col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.014;

    gl_FragColor = vec4(max(col, 0.0), 1.0);
  }
`;

const CONTEXT_ATTRS = {
  antialias: false,
  alpha: false,
  depth: false,
  stencil: false,
  powerPreference: "low-power",
  preserveDrawingBuffer: false,
};

export function startHeroShader(original, hero) {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const info = { level: "high", webgl: "probing", software: false, scale: 0, width: 0, height: 0, fps: 0, dprSteps: 0 };
  window.sideraGraphics = info;

  if (reduceMotion.matches) {
    original.hidden = true;
    info.webgl = "reduced-motion";
    return;
  }

  // 1. Contexto WebGL. Primero se pide un contexto sin "caídas graves de
  // rendimiento" (los render por software lo rechazan). Si falla, se prueba
  // un contexto normal solo para pintar un fotograma fijo.
  const probe = (caveat) => {
    const c = document.createElement("canvas");
    c.id = original.id;
    c.className = original.className;
    c.setAttribute("aria-hidden", "true");
    const opts = caveat ? { ...CONTEXT_ATTRS, failIfMajorPerformanceCaveat: true } : CONTEXT_ATTRS;
    const gl = c.getContext("webgl", opts) || c.getContext("experimental-webgl", opts);
    return gl ? { canvas: c, gl } : null;
  };
  let made = probe(true);
  let software = false;
  if (!made) {
    made = probe(false);
    software = true;
  }
  if (!made) {
    original.hidden = true;
    info.webgl = "unsupported";
    return;
  }
  const canvas = made.canvas;
  const gl = made.gl;
  // Algunos entornos no marcan el render por software como caída grave de
  // rendimiento: se mira el nombre del renderizador para no animar en CPU.
  const dbg = gl.getExtension("WEBGL_debug_renderer_info");
  const renderer = dbg ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)) : "";
  if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(renderer)) software = true;
  info.renderer = renderer.replace(/^ANGLE \(/, "").replace(/\)$/, "").slice(0, 90);
  original.replaceWith(canvas);
  info.software = software;
  info.webgl = software ? "software" : "hardware";

  // 2. Nivel gráfico según dispositivo
  const smallMq = window.matchMedia("(max-width: 767px)");
  const midMq = window.matchMedia("(max-width: 1023px)");
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  const level = software
    ? "static"
    : smallMq.matches || mem <= 2 || cores <= 2
      ? "low"
      : midMq.matches || mem <= 4 || cores <= 4
        ? "medium"
        : "high";
  const cfg = LEVELS[level];
  info.level = level;

  const prefix = `#define OCT_MAIN ${cfg.octMain}\n#define NORM_MAIN ${cfg.norm}\n${cfg.streaks ? "#define STREAKS\n" : ""}`;

  let program = null;
  let uniforms = {};
  let rafId = 0;
  let running = false;
  let visible = true;
  let lastRender = 0;
  let prevFrame = 0;
  let firstFrame = true;
  let dyn = 1;
  let dprSteps = 0;
  let acc = 0;
  let accFrames = 0;
  let fpsTime = 0;
  let fpsFrames = 0;
  const minFrame = 1000 / cfg.fps - 1;
  const mouse = { x: 0.6, y: 0.35, tx: 0.6, ty: 0.35 };
  const startTime = performance.now();

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const resize = () => {
    const rect = canvas.getBoundingClientRect();
    const area = Math.max(1, rect.width * rect.height);
    const dprCap = Math.min(window.devicePixelRatio || 1, cfg.maxScale);
    const scale = Math.max(0.3, Math.min(dprCap, Math.sqrt(cfg.budget / area)) * dyn);
    const w = Math.max(1, Math.round(rect.width * scale));
    const h = Math.max(1, Math.round(rect.height * scale));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
    info.scale = +scale.toFixed(2);
    info.width = w;
    info.height = h;
  };

  const render = (now) => {
    resize();
    mouse.x += (mouse.tx - mouse.x) * 0.035;
    mouse.y += (mouse.ty - mouse.y) * 0.035;
    const aspect = canvas.width / Math.max(1, canvas.height);
    gl.uniform2f(uniforms.u_res, canvas.width, canvas.height);
    gl.uniform1f(uniforms.u_time, (now - startTime) / 1000);
    gl.uniform2f(uniforms.u_mouse, mouse.x * aspect, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (firstFrame) {
      firstFrame = false;
      canvas.classList.add("is-ready");
    }
  };

  // DPR dinámico: si la media de fotogramas supera 26 ms (menos de ~38 fps),
  // se reduce la resolución de dibujo hasta dos veces (mínimo 50 %).
  const adapt = (dt) => {
    acc += dt;
    accFrames++;
    if (acc < 1200 || accFrames < 12) return;
    const avg = acc / accFrames;
    acc = 0;
    accFrames = 0;
    if (avg > 26 && dprSteps < 2 && dyn > 0.51) {
      dyn = Math.max(0.5, dyn * 0.8);
      dprSteps++;
      info.dprSteps = dprSteps;
      resize();
    }
  };

  const frame = (now) => {
    if (!running) return;
    rafId = requestAnimationFrame(frame);
    if (now - lastRender < minFrame) return;
    const dt = prevFrame ? now - prevFrame : 16.7;
    prevFrame = now;
    lastRender = now;
    render(now);
    if (level === "static") {
      running = false;
      return;
    }
    fpsFrames++;
    fpsTime += dt;
    if (fpsTime >= 1000) {
      info.fps = Math.round((fpsFrames * 1000) / fpsTime);
      fpsFrames = 0;
      fpsTime = 0;
    }
    adapt(dt);
  };

  const start = () => {
    if (running || !program || !visible || document.hidden || reduceMotion.matches) return;
    if (level === "static" && !firstFrame) return; // un solo fotograma
    running = true;
    prevFrame = 0;
    lastRender = 0;
    rafId = requestAnimationFrame(frame);
  };
  const stop = () => {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  };

  const initGL = () => {
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, prefix + FRAG);
    if (!vs || !fs) {
      canvas.hidden = true;
      info.webgl = "shader-error";
      return;
    }
    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.hidden = true;
      info.webgl = "link-error";
      return;
    }
    gl.useProgram(program);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uniforms = {
      u_res: gl.getUniformLocation(program, "u_res"),
      u_time: gl.getUniformLocation(program, "u_time"),
      u_mouse: gl.getUniformLocation(program, "u_mouse"),
    };
    canvas.hidden = false;
    start();
  };

  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    stop();
    canvas.hidden = true;
    info.webgl = "context-lost";
  });
  canvas.addEventListener("webglcontextrestored", () => {
    canvas.hidden = false;
    info.webgl = "hardware";
    initGL();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        visible = entries[0].isIntersecting;
        if (visible) start();
        else stop();
      },
      { threshold: 0.02 }
    ).observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  if (level !== "static") {
    // El cursor solo mueve la luz en el hero
    hero.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      const aspect = r.width / Math.max(1, r.height);
      mouse.tx = ((e.clientX - r.left) / r.width * 2 - 1) * aspect;
      mouse.ty = -((e.clientY - r.top) / r.height * 2 - 1);
    }, { passive: true });
  }

  let resizeRaf = 0;
  window.addEventListener("resize", () => {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(() => {
      resizeRaf = 0;
      if (level === "static") {
        if (!canvas.hidden) render(performance.now());
      } else if (running) {
        resize();
      }
    });
  }, { passive: true });

  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) {
      stop();
      canvas.hidden = true;
      info.webgl = "reduced-motion";
    } else {
      canvas.hidden = false;
      firstFrame = true;
      initGL();
    }
  });

  initGL();
}
