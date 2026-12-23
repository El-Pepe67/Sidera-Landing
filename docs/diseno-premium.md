# Diseño premium — Criterio Apple, cristal (glass) y errores a evitar

Guía de criterio para que una web se sienta cuidada y cara, no solo "bonita": qué hace que un diseño parezca premium, cómo aplicar los principios de Apple y de las superficies translúcidas de Windows (Acrylic/Mica, "glass"), y una lista amplia de errores y malas prácticas que bajan calidad y accesibilidad.

Acompaña a [design-basics.md](./design-basics.md) (teoría), [referencias-diseno.md](./referencias-diseno.md) (ejemplos y estilos) y [guia-rapida.md](./guia-rapida.md) (resumen de una página).

> Fuentes generales: Apple Human Interface Guidelines, Microsoft Fluent / Windows Design (Acrylic y Mica), Material Design, WCAG 2.2 y Core Web Vitals.

---

## 1. Qué hace que una web se sienta premium

Lo premium no es un color ni un efecto: es **contención + detalle + coherencia**. Diez señales concretas:

1. **Una sola idea por pantalla.** Un foco claro y jerarquía obvia; lo demás pasa a segundo plano.
2. **Tipografía con carácter y calma.** Una familia (dos como máximo), pesos usados con intención (regular + semibold suele bastar), escala consistente.
3. **Espacio generoso y rítmico.** Secciones con mucho aire (96–160 px en escritorio), rellenos constantes, nada pegado al borde.
4. **Paleta corta.** Neutros dominantes (85–90 %), un acento para acción, color de marca para identidad. La elegancia está en los neutros.
5. **Detalle invisible.** Esquinas concéntricas, iconos con el mismo grosor, imágenes bien recortadas, textos sin líneas huérfanas, alineación óptica.
6. **Movimiento que se siente físico.** Corto, suave, interrumpible, con curva de desaceleración; decora lo justo y explica cambios.
7. **Superficies con profundidad.** Capas claras (fondo, tarjeta, elemento elevado) con sombras y bordes sutiles; translucidez solo donde aporta (barras, menús, overlays).
8. **Producto terminado.** Estados vacíos, de carga y de error diseñados; formularios con validación clara; microcopy humano y breve.
9. **Accesibilidad sin excepciones.** Contraste real (medido sobre el fondo más desfavorable), foco visible, teclado, `prefers-reduced-motion`, táctil ≥ 44 px.
10. **Velocidad como parte del diseño.** Carga sin saltos: imágenes con dimensiones, fuentes con `swap`, animaciones solo sobre `transform` y `opacity`.

Prueba rápida: busca una captura del sitio en blanco y negro y a tamaño de miniatura. Si sigue teniendo orden, aire y un foco claro, la base es buena.

---

## 2. Criterio Apple (inspiración, no copia)

Apple no se copia con una fuente gris ni con un botón azul; se copia el **método**. Sus tres ideas base: **claridad** (texto legible, iconos precisos, decoración con significado), **deferencia** (la interfaz se aparta y el contenido manda) y **profundidad** (capas y movimiento comunican jerarquía, no adornan).

### Tipografía

- **Una familia** con varios pesos bien elegidos; sustituto libre de SF: Inter, Geist, Manrope o Figtree. No mezcles tres familias.
- **Escala amplia y decidida**: display 56–96 px, título 32–48, cuerpo 17–19, pie 13–14. Tracking ligeramente negativo en titulares grandes (−1 % a −2 %); interlineado 1,15–1,25 en títulos y 1,45–1,6 en cuerpo.
- **Peso para jerarquía**, no color: semibold + gris neutro es más elegante que negrita + azul.
- Ancho de texto de 55–70 caracteres; párrafos nunca centrados si superan 2–3 líneas.

### Espacio y composición

- Rejilla de 8 px; márgenes de sección amplios y constantes; ancho máximo de contenido 1.120–1.280 px.
- **Pocas columnas y mucho aire**: una idea por bloque, 1–3 elementos por tarjeta.
- **Alineación a la izquierda** en texto y bloques de contenido; centra solo titulares breves y secciones de una columna.
- **Radios concéntricos**: el radio hijo = radio padre − padding (p. ej. tarjeta de 24 con padding 16 → hijo de 8). Los radios pequeños (10–14 px) se ven más finos que los globos de 32 px. En Apple, las curvas continuas (*squircle*) se aproximan con `border-radius` grandes y padding coherente; no hace falta imitarlas exactamente.

### Superficies, barras y material translúcido

- El marco de la interfaz (el "chrome": barra superior, barras de herramientas, menús, hojas modales) usa **material translúcido**; el cuerpo de texto va siempre sobre fondo sólido.
- **Bordes de luz**: 1 px interior claro arriba (`inset 0 1px 0 rgba(255,255,255,.35)`) y sombra amplia y suave abajo. Da volumen sin línea dura.
- **Elevación fina y consistente**: pocos niveles de sombra, cada uno con su significado (reposo → hover → modal).
- **Modo oscuro diseñado**, no invertido: fondos `#0B0B0D`–`#16171A`, textos `#F5F5F7` y `#A1A1A6`, acentos ligeramente más claros; reduce la saturación del color de marca en fondos grandes.

### Movimiento

- Transiciones de 180–300 ms para controles; 300–500 ms para hojas y transiciones de página.
- Curvas de desaceleración fuertes en entrada (`cubic-bezier(.2,.7,.2,1)`), aceleración suave al salir. Nada de `linear` salvo barras de progreso.
- Los elementos entran desde su origen (un menú sale de su botón); el estado final es el contenido; **nunca bloquean la lectura**.
- Respeta `prefers-reduced-motion`: cambia la velocidad o desactiva las transiciones no esenciales, sin romper la funcionalidad.

### Detalle que suma

- Iconos de un mismo set, trazo 1,5–2 px, tamaño óptico coherente con el texto que acompañan.
- Botones con texto claro y verbo concreto ("Guardar cambios", no "Enviar"); altura 40–48 px, padding horizontal generoso.
- Imágenes con relación de aspecto fija y `object-fit: cover`; nunca estiradas; `alt` con contenido; art direction real (no recortes aleatorios de una foto).
- Microcopy en 2–3 ideas cortas por bloque; nada de párrafos de relleno.
- Estados: vacío, cargando (skeleton con las mismas medidas), error y éxito, todos con la misma voz visual.

### Lo que Apple no es

No es lujo de efectos: **es ausencia de ruido**. Si un degradado, una sombra o una animación no ayudan a entender o usar la página, sobran.

---

## 3. Criterio "glass" (Windows Acrylic/Mica y glassmorphism bien hecho)

Windows llama a su material translúcido **Acrylic** (desenfoque del fondo + tinte + textura de ruido + saturación) y **Mica** (fondo opaco que toma el tono del escritorio). En web, el equivalente es `backdrop-filter`, y mal usado es la causa número uno de webs con pinta de plantilla.

### Dónde sí y dónde no

| Sí | No |
| --- | --- |
| Barra de navegación pegada, menús, popovers, hojas modales, paneles laterales | Párrafos largos, tablas densas, formularios completos, contenido principal |
| Tarjetas sobre una foto o degradado rico | Tarjetas sobre fondo plano (se ven grises y sucias) |
| Cabecera sobre imagen con capa oscura de refuerzo | Capas de cristal dentro de otra capa de cristal (anidar 2+ desenfoques) |

### Receta usable (capas)

1. **Fondo con algo que desenfocar**: foto, degradado amplio o malla de color. Si el fondo es liso, el cristal no se nota.
2. **Tinte semitransparente** + desenfoque moderado (12–24 px) + saturación ligera (140–180 %):
   `background: rgba(255,255,255,.12); backdrop-filter: blur(20px) saturate(160%); -webkit-backdrop-filter: blur(20px) saturate(160%);`
3. **Borde de luz de 1 px** (`rgba(255,255,255,.25)` en oscuro, `.5` en claro) y **sombra amplia** para separar del fondo.
4. **Opacidad suficiente para texto**: si el panel lleva texto, usa `rgba` más alta (0,55–0,85) o una capa sólida interior; mide el contraste contra el fondo **más claro y más oscuro** que pueda quedar detrás, no contra el promedio.
5. **Fallback sólido**: `@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) { background: rgba(20,20,24,.92); }`. También útil si el usuario pide menos transparencia.
6. **Ruido sutil** (opcional, como Acrylic): imagen de grano al 2–4 % en `::after` con `pointer-events: none`. Rompe el aspecto plástico.
7. **Un solo borde de luz** por panel; dos o tres brillos convierten el diseño en un adorno.

### Rendimiento y accesibilidad del cristal

- `backdrop-filter` es caro: aplícalo a **barras y overlay pequeños**, no a secciones grandes que hacen scroll. No animes el cambio de tamaño de un panel con blur detrás (animar `transform`/`opacity` del panel, no `width`/`height`).
- **Contraste**: el fondo cambia al hacer scroll; si el texto puede quedar sobre una zona clara, oscurece el tinte o añade degradado de protección en la barra.
- **Reduce transparency**: en `@media (prefers-reduced-transparency: reduce)` (soportado en Safari; en otros, fallback por `@supports`) usa fondo sólido.
- **Color con moderación**: un solo acento; el cristal ya llama bastante la atención.

### Ajustes de familia Windows (Fluent)

- **Dos niveles**: Acrylic para superficies transitorias (menús, flyouts); Mica para el fondo de la ventana/barra (opaco, tono del wallpaper). En web: barra translúcida + una sola capa elevada.
- **Bordes de 1 px de bajo contraste** (`rgba(255,255,255,.06)`–`.10` en oscuro) y sombras en dos pasos (contacto corta + entorno amplia).
- **Reveal highlight** (brillo que sigue al cursor) solo en controles tipo barra; si se usa, que sea casi imperceptible y no se aplique a listas largas.
- **Tipografía**: Segoe UI Variable o sustituto (Inter); jerarquía por tamaño y peso; cuerpo 14–16 px en UI de escritorio y 16–18 en web.
- **Esquinas** de 4–8 px en escritorio (más sobrio) y 12–16 en móvil; no mezcles escalas.

---

## 4. Errores y malas prácticas a evitar

Tabla de revisión. Si un proyecto cae en 3 o más filas, la sensación premium desaparece aunque los efectos sean vistosos.

### Jerarquía y composición

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| Todo destaca: tres titulares grandes, cinco colores de acento, varios CTA | Nada se recuerda; el usuario no sabe dónde mirar | Un foco por pantalla; un acento y un CTA principal por bloque |
| Hero sin propuesta clara ("bienvenido a nuestra web") | El usuario no entiende en 3 segundos qué haces | Titular que diga qué resuelves + un botón con verbo concreto + prueba visual |
| Copiar el acabado de una referencia (colores, fuentes, animaciones) | Envejece rápido y se reconoce como copia | Copia la idea (estructura, ritmo, recurso) y adapta el acabado a tu marca |
| Mezclar dos pieles visuales (sección clara minimalista + bloque neón + footer oscuro sin transición) | Se lee como mosaico de plantillas | Define tokens (color, radio, sombra, tipografía) y úsalos en toda la página |
| Secciones todas iguales, sin ritmo | Aburrimiento y scroll ciego | Alterna bloques densos y ligeros; cambia la escala de un bloque clave |
| Texto a ancho completo en pantallas grandes | Líneas de 120+ caracteres ilegibles | Ancho máximo de 55–75 caracteres (`max-width: 65ch`) |

### Espaciado y layout

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| Márgenes y rellenos arbitrarios (13 px, 27 px, 40 px) | Se ve descuidado y el ritmo se rompe | Escala de 8 px y pocos valores repetidos |
| Contenido pegado a los bordes o al borde inferior de la foto | Se ve sin terminar | Padding consistente y aire alrededor de todo |
| Todo centrado, incluidos párrafos largos y formularios | Difícil de leer, aspecto amateur | Izquierda para texto; centra solo bloques breves |
| Anchos fijos en px o `100vw` sin `max-width` | Scroll horizontal en móvil | `width: 100%`, `max-width`, unidades relativas, prueba a 360 px |
| Rejilla que se rompe al añadir contenido | Tarjetas de alturas desiguales y saltos raros | Rejillas con `minmax()` y `gap`; evita alturas fijas en tarjetas con texto |
| Áreas táctiles pequeñas (< 44 px) o enlaces de una palabra | Errores de toque en móvil | 44–48 px de alto y padding alrededor del icono |

### Tipografía

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| Tres o más familias, o seis pesos de una | Ruido y carga innecesaria | 1–2 familias, 2–3 pesos por familia |
| Cuerpo de 12–14 px, interlineado 1,2, letra fina en gris claro | Cansancio visual y fallo de contraste | 16–18 px, interlineado 1,45–1,6, peso regular o medio |
| Bloques en mayúsculas, cursivas o con tracking amplio | Legibilidad y tono forzado | Mayúsculas solo en etiquetas cortas; peso y tamaño para jerarquía |
| Títulos gigantes que ocupan toda la primera pantalla sin decir nada | Empuja el contenido y no informa | Tamaño proporcional al mensaje; máximo 2–3 líneas |
| Texto colocado sobre fotos sin capa de protección | Contraste impredecible | Capa oscura/`gradient` o panel detrás; mide contraste |
| Texto justificado en web | Ríos y huecos | Alineación a la izquierda/`text-align: start` |
| Líneas huérfanas, guiones y títulos partidos sin control | Aspecto descuidado | `text-wrap: balance` en títulos, `pretty` en párrafos; revisa manual |
| Fuentes con FOIT o cambio brusco de métricas | Salto de layout (CLS) | `font-display: swap`, `size-adjust` o fuentes del sistema en el primer pintado |

### Color y superficies

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| Texto gris claro (`#999`) sobre blanco o `#555` sobre negro | No llega a 4,5:1 | Mide con WebAIM o axe; oscurece sobre claro (`#6B6B70`) o aclara sobre oscuro (`#A1A1A6`) hasta llegar a 4,5:1 |
| Cristal sobre fondo plano o translucidez anidada | Parece gris sucio o lechoso y pesa | Cristal solo sobre imagen/degradado; una capa por panel; fallback sólido |
| Sombras negras duras (`0 5px 10px black`) o sombra en todo | Sombra de 2010, suciedad visual | Sombras amplias y suaves con el color del fondo, un solo nivel por capa |
| Degradados neón en textos largos y fondos muy saturados | Fatiga, contraste insuficiente, pinta de plantilla | Saturación moderada, cambios de luminosidad suaves, texto en color sólido |
| Acento aplicado a todos los botones y enlaces a la vez | Nada parece prioritario | Acento solo en la acción principal; secundarios neutros |
| Modo oscuro hecho invirtiendo colores (blanco puro sobre negro puro) | Halación y cansancio | Neutros cálidos (#0D0D0F–#1A1B1E) y blancos rotos (#EDEDEF) |
| Solo color para estados (error, éxito, enlace) | Inaccesible para daltonismo y en impresión | Añade icono, texto o subrayado |

### Movimiento e interacción

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| Scroll hijacking o animaciones que bloquean la rueda/los gestos | Frustración y mala accesibilidad | Scroll nativo; usa `sticky` y `IntersectionObserver` para revelar |
| Animaciones lentas (600 ms+) en botones, menús y hovers | La interfaz se siente pesada | 150–250 ms en controles; 300–400 ms en paneles |
| Animar `width`, `height`, `top`, `left` o `filter` en bucles | Tirones y batería | Anima `transform` y `opacity`; `filter`/blur solo en piezas pequeñas |
| Parallax fuerte, zoom y desplazamientos en texto | Mareo y desenfoque | Movimiento sutil, solo en imágenes; respeta `prefers-reduced-motion` |
| Cursor personalizado que tapa o retrasa el clic | Estropea la usabilidad | Evítalo o limítalo a decoración sin interacción |
| Pantallas de carga largas con porcentaje falso | Retrasa el contenido y molesta | Carga real progresiva; esqueletos con medidas del contenido |
| Carruseles automáticos sin pausa ni controles | El usuario pierde el mensaje | Autoavance pausable, sin autoplay en contenido clave |
| Autoplay con sonido, vídeos pesados en móvil | Interrumpe y gasta datos | Sin sonido por defecto, `poster`, carga diferida y versión ligera |

### Formularios, estados y accesibilidad

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| Quitar el anillo de foco (`outline: none`) | Imposible navegar con teclado | Foco visible propio (`:focus-visible`) con contraste 3:1 |
| Solo estado `hover`; sin `active`, `focus`, `disabled` | El clic no da feedback y el teclado queda ciego | Diseña los cuatro estados de cada control |
| `placeholder` como única etiqueta | Desaparece al escribir y no lo leen los lectores de pantalla | Etiqueta `<label>` visible; placeholder como ejemplo |
| Errores solo por color, o un resumen lejos del campo | No se encuentra qué falló | Mensaje junto al campo, vinculado con `aria-describedby`, con texto e icono |
| Deshabilitar el botón de envío sin explicar | El usuario no sabe qué falta | Valida al salir del campo y explica el requisito |
| Tooltips solo con hover y sin teclado | Inaccesibles en táctil y teclado | Tooltip activable con foco y cierre con Escape |
| Iconos-botón sin nombre accesible | Lectores de pantalla anuncian "botón" | `aria-label` o texto visible |
| Sin estados vacío, de carga y de error | Pantallas en blanco o rotas | Diseña los tres estados con el mismo lenguaje visual |
| Avisos automáticos de cookies que tapan el contenido o no tienen "rechazar" | Molestia y problema legal | Banner no intrusivo, con aceptar y rechazar al mismo nivel |
| Textos `alt` ausentes o decorativos sin `alt=""` | Ruido en lectores de pantalla | Alt con contenido; vacío en decorativas |

### Contenido y rendimiento

| Error | Por qué duele | Qué hacer |
| --- | --- | --- |
| "Lorem ipsum" o textos de relleno en producción | Quita credibilidad | Contenido real antes de cerrar diseño |
| Repetir el mismo beneficio o cifra en cinco secciones | El usuario deja de leer | Cada bloque aporta información nueva; une lo repetido |
| Jerga interna y mensajes técnicos de error | Confunde | Lenguaje del usuario; error = qué pasó + cómo se arregla |
| Imágenes PNG de 4 MB, sin `srcset` ni dimensiones | Carga lenta y saltos de layout | WebP/AVIF, `srcset`, `width`/`height`, `loading="lazy"` fuera del primer pantallazo |
| Fuentes de iconos o librerías completas para usar 5 iconos | Peso y render bloqueado | SVG en línea o set con tree-shaking |
| Animaciones pesadas sin medir en móvil | Tirones y abandono | Prueba con CPU/red limitadas; presupuesto: LCP < 2,5 s, CLS < 0,1, INP < 200 ms |
| Añadir un efecto "porque está de moda" | Rompe la coherencia y la accesibilidad | Cada recurso debe tener una razón funcional o narrativa |
| Móvil como versión reducida (ocultar secciones con `display: none`) | Se pierde contenido o CTA clave | Diseña móvil primero con la misma jerarquía |

---

## 5. Checklist premium

- [ ] ¿Se entiende qué ofrece la página en 3 segundos y hay un solo CTA principal?
- [ ] ¿La tipografía usa 1–2 familias con una escala clara y cuerpo ≥ 16 px?
- [ ] ¿El espacio sigue una escala (8 px) y las secciones tienen aire constante?
- [ ] ¿La paleta es neutros + un acento, con estados definidos y modo oscuro no invertido?
- [ ] ¿Cada superficie translúcida tiene algo que desenfocar, contraste medido y fallback sólido?
- [ ] ¿Las sombras son suaves y coherentes; hay pocos niveles de elevación?
- [ ] ¿Las animaciones son cortas, con `transform`/`opacity`, y respetan `prefers-reduced-motion`?
- [ ] ¿Todos los controles tienen hover, foco visible, activo y deshabilitado?
- [ ] ¿Existen estados vacío, de carga y de error bien diseñados?
- [ ] ¿Cumple WCAG AA (contraste, teclado, etiquetas, alt) y los umbrales de Core Web Vitals?
- [ ] ¿Pasaste la tabla de errores de la sección 4 y no quedan filas marcadas?
