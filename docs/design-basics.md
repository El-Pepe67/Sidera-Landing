# Design Basics — Fundamentos de diseño

Guía corta de los principios, elementos y reglas prácticas que se repiten en el diseño gráfico y web. Sirve como base teórica para leer y analizar las referencias de [referencias-diseno.md](./referencias-diseno.md). Para una versión de una página con la checklist y las 10 referencias clave, ver [guia-rapida.md](./guia-rapida.md). Para criterio de diseño premium (estilo Apple, superficies de cristal tipo Windows) y la lista de errores y malas prácticas a evitar, ver [diseno-premium.md](./diseno-premium.md).

> Fuentes: Figma Resource Library, Nielsen Norman Group, guías universitarias de Purdue y UC Berkeley, y guías de principios de diseño 2025–2026.

---

## 1. Elementos básicos

Los elementos son las piezas con las que se construye. Los principios son las reglas para organizarlas.

| Elemento | Qué es | Uso típico |
| --- | --- | --- |
| Línea | Conecta dos puntos; puede ser fina, gruesa, recta u orgánica | Separar, guiar la vista, crear ritmo |
| Forma | Área delimitada (círculo, cuadrado, orgánica) | Contenedores, iconos, fondos |
| Color | Tono, saturación y valor (luz/oscuridad) | Jerarquía, marca, estado, emoción |
| Tipografía | Elección de familias, tamaños, pesos y estilos | Leer, jerarquizar, dar carácter |
| Textura | Superficie visual o táctil | Profundidad, calidez, estilo |
| Espacio | Área vacía entre elementos | Agrupar, separar, dar respiro |
| Imagen | Foto, ilustración, 3D, vídeo | Narrativa, contexto, foco |
| Movimiento | Animación, transición, scroll | Guiar la atención, dar vida |

---

## 2. Principios de diseño

1. **Jerarquía visual** — Ordena lo que se lee primero, después y al final. Se logra con tamaño, peso, color, contraste, posición y espacio. Prueba: entrecierra los ojos; lo que aún destaca debe ser lo más importante.
2. **Contraste** — Diferencia elementos para que lo clave resalte y lo demás se lea. Puede ser de color, valor (claro/oscuro), tamaño, forma, tipografía o textura. Debe ser funcional, no solo decorativo.
3. **Alineación** — Usa pocos ejes (una columna, una retícula) para dar orden. Si los elementos no comparten borde, se ven descuidados.
4. **Proximidad** — Lo relacionado va cerca; lo distinto, lejos. Un título debe estar más cerca de su texto que del bloque siguiente.
5. **Repetición y consistencia** — Lo mismo se ve y se comporta igual en toda la página: botones, títulos, tarjetas, iconos y nombres de acciones.
6. **Espacio en blanco (espacio negativo)** — El vacío no es desperdicio: agrupa, separa y da énfasis. No tiene que ser blanco; es el área sin contenido.
7. **Equilibrio** — Distribuye el peso visual. Puede ser simétrico, asimétrico o radial. Una imagen pesada necesita contrapeso o ser el foco buscado.
8. **Proporción y escala** — Relación entre tamaños. Una escala tipográfica clara (p. ej. 12/14/16/20/24/32/48/64) evita tamaños arbitrarios.
9. **Movimiento y dirección** — El ojo sigue líneas, miradas y secuencias. El scroll y la animación deben guiar, no distraer.
10. **Unidad y variedad** — Un conjunto coherente, con suficiente variación para no aburrir. La unidad manda; la variedad da vida.
11. **Énfasis (foco)** — Un solo punto principal por pantalla. Si todo grita, nada destaca.

---

## 3. Tipografía

- **Dos familias como máximo**, y a menudo basta una. Combina con intención: una con carácter para títulos y una neutra para texto.
- **Texto de cuerpo** de unos 16 px o más, con interlineado (line-height) de ~1,4–1,6 y líneas de 50–75 caracteres.
- **Escala clara**: define niveles (H1, H2, H3, cuerpo, pie, botón) y respétalos. Un H2 debe verse distinto de un H3.
- **Peso y color** antes que subrayados y mayúsculas largas. Evita bloques completos en mayúsculas o cursivas.
- **Legibilidad**: cuida el contraste, el ancho de línea y el espaciado entre letras en tamaños grandes.
- **Recursos**: Typewolf (parejas de fuentes en sitios reales), Google Fonts, Fontshare (gratuitas), Fontpair.

---

## 4. Color

- **Paleta mínima**: un color de marca, un color de acento para acciones (botones, enlaces) y una gama de neutros (blancos, grises, negro) para texto y fondos.
- **Usa el acento con moderación** para que las llamadas a la acción sigan visibles.
- **Contraste mínimo (WCAG 2.2 nivel AA)**: 4,5:1 para texto normal y 3:1 para texto grande. Verifica con un medidor de contraste.
- **No uses solo color** para comunicar estado o error: añade texto o icono (accesibilidad para daltonismo).
- **Tono y temperatura**: cálidos (cercanía, apetito), fríos (tecnología, confianza), neutros (elegancia, calma). Define también estados (hover, activo, deshabilitado, error, éxito).
- **Recursos**: Coolors (paletas), Adobe Color, Realtime Colors (probar paletas en una web), Color Hunt.

---

## 5. Espaciado y retícula

- **Sistema de 8 px** (o 4 px): todos los márgenes y rellenos son múltiplos de 8. Da ritmo y coherencia.
- **Retícula**: columnas (12 es lo común en web), canal (gutter) y márgenes consistentes. En móvil suele bastar 1 columna.
- **Escala de espaciado**: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 px. Pocos valores, repetidos.
- **Aire generoso**: cuando dudes, da más espacio entre secciones que entre elementos de una misma sección. El espacio es jerarquía.
- **Agrupación**: usa proximidad y contraste de fondo en vez de bordes y líneas para separar secciones.

---

## 6. Layout (composición)

- **Hero**: una idea principal, un titular legible y una acción clara; la imagen o animación apoya, no compite.
- **Patrones de lectura**: en F (texto denso) o en Z (landing pages). Coloca lo importante donde nace la mirada.
- **Secciones con ritmo**: alterna bloques densos y ligeros; respeta un orden narrativo (problema → solución → prueba → acción).
- **Tarjetas**: misma estructura interna, mismo padding, misma alineación; evita mezclar tamaños de texto dentro de tarjetas equivalentes.
- **Responsive**: piensa primero en móvil; prueba que el texto no se corte y que los botones tengan un área táctil cómoda (≥ 44 px).
- **Estados vacíos, de carga y de error** también se diseñan: no son un extra.

---

## 7. Movimiento e interacción

- **Anima con propósito**: transiciones para explicar cambios (abrir un menú, filtrar, avanzar en un flujo), no para decorar.
- **Duración corta**: micro-interacciones de ~150–250 ms; transiciones de página, algo más. Usa curvas de aceleración suaves (ease-out).
- **Respeta `prefers-reduced-motion`**: ofrece una versión sin animaciones fuertes.
- **Hover, foco y activo**: todo elemento interactivo debe tener estados visibles. El foco de teclado no se elimina.
- **Scroll**: el efecto de scroll (parallax, sticky, reveal) debe mantener el contenido accesible y no secuestrar la rueda.

---

## 8. Accesibilidad (lo mínimo)

- Contraste de texto según WCAG (4,5:1 / 3:1).
- Texto alternativo en imágenes con contenido; decorativas con `alt=""`.
- Navegación con teclado y foco visible.
- No depender solo del color; etiquetas claras en formularios; mensajes de error descriptivos.
- Tamaño de texto legible y no bloquear el zoom.
- Recursos: WebAIM Contrast Checker, pautas WCAG 2.2, Lighthouse.

---

## 9. Checklist rápido de revisión

- [ ] ¿Se entiende en 3 segundos qué es la página y qué hacer?
- [ ] ¿Hay un solo foco principal en la primera pantalla?
- [ ] ¿Los títulos y el texto tienen una escala clara y consistente?
- [ ] ¿La paleta se limita a marca + acento + neutros?
- [ ] ¿El contraste pasa el mínimo AA?
- [ ] ¿Los márgenes y rellenos siguen el sistema de espaciado?
- [ ] ¿Los botones y enlaces parecen interactivos y tienen estados?
- [ ] ¿Funciona en móvil sin scroll horizontal ni texto cortado?
- [ ] ¿Las animaciones se pueden reducir y no estorban?
- [ ] ¿La página mantiene la misma voz visual en todas las secciones?

---

## 10. Cómo analizar una referencia

Al mirar un sitio premiado o una referencia, anota:

1. **Jerarquía**: ¿qué miraste primero? ¿Por qué (tamaño, color, posición)?
2. **Tipografía**: ¿cuántas familias? ¿Qué escala? ¿Cómo combina peso y color?
3. **Color**: ¿cuántos colores? ¿Cómo usa el acento?
4. **Layout**: ¿retícula visible? ¿columnas, tarjetas, asimetría?
5. **Espacio**: ¿es denso o aireado? ¿Dónde están los mayores silencios?
6. **Movimiento**: ¿qué se mueve, cuándo y para qué?
7. **Qué copiar y qué no**: separa la idea (estructura, ritmo, recurso) del acabado (colores, fuentes, animaciones concretas).
