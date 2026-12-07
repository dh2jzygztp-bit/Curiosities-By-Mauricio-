# Hoja de reglas — estilo Ricks Clips (v2, basada en 6 Shorts analizados)

Detalle completo y dudas: `analisis-ricksclips.md`. Plantilla que las aplica: `Mauricio-New-Plantels/world.js`.

**Formato:** vertical 1080×1920, 30 fps, 45–70 s, **voz continua sin silencios (~2,5 palabras/s)**, sin música propia.

## Historia
1. **Gancho en la 1.ª frase:** ya en plena acción con una rareza concreta ("He drilled 82 holes into wood…"). Sin saludo ni título.
2. Un protagonista con un plan raro; los demás dudan con cara deadpan.
3. **Escalada** con *Then / But / Except / So* cada 8–12 s; aparece una amenaza.
4. **Explica el mecanismo con tomas macro** del objeto clave.
5. **Remate exagerado** (explosión, ola, terremoto) + **cara inexpresiva** o frase seca de 1–3 palabras. Corte seco, sin despedida.

## Cámara y montaje
- **Una toma nueva cada ~1,5–3 s** (≈30 tomas por minuto). Cambia siempre de ángulo y distancia: ancho → primer plano → macro.
- **Cámara siempre en movimiento:** dolly-in lento, grúa que baja, órbita, tilt, leve balanceo. El mundo se mueve; el personaje apenas.
- **Transición por defecto: fundido cruzado rápido (~0,25 s).** Barrido (whip) solo para acción.
- Contrapicado épico, macro con fondo desenfocado, cambio de toma al cambiar de frase.

## Personajes (2D en mundo 3D)
- Cabeza círculo blanco grande + contorno grueso + cara mínima (cejas expresivas). Palos finos de brazos/piernas + ropa pintada con detalles. **Un accesorio que lo identifica.**
- Son **carteles**: miran a cámara, proyectan sombra en el suelo y se tiñen con la luz de la escena.

## Mundo y luz
- 3D estilizado con materiales ricos, **paleta saturada y contraste alto**, **luz cálida vs fría**, hora dorada, contraluz con bloom, niebla en la distancia, nubes de dibujo, clima que cuenta la historia.

## Letras
- **1–3 palabras a la vez**, en el orden hablado, cambio cada ~0,5 s.
- Sans pesada (Inter Black), **blanca, contorno negro grueso + sombra, mayúscula normal (no TODO MAYÚSCULAS)**, con puntuación.
- Centradas, a **~64 % de la altura** (por debajo de la cara). Sin color de énfasis.

## Voz
- **Una sola voz** masculina seca y sarcástica, rápida, énfasis en la última palabra de cada frase.

## Lo que NO sé todavía (menos seguro)
- Retención y vistas por video (solo las ve el dueño del canal).
- Identidad exacta de la voz, y si hay música/efectos por palabra.
- Colores exactos (las grabaciones recomprimen). Duración exacta de tomas (estimada).
- Solo 6 de los 8 videos pedidos; "qué los hace virales" es hipótesis.

## Reglas añadidas tras la tortuga en el estanque (ver `lecciones-aprendidas.md`)
- **Protagonista siempre entero, nítido y nunca cortado** (ni por borde, ni por zoom macro, ni por transición). Comprobar con `tools/qa.js` antes de renderizar.
- **Transiciones solo cuando la acción terminó** (≥ 0,85 s de remate tras salpicaduras/impactos). Corte seco solo en impactos; fundido corto (~0,2 s) en beats tranquilos.
- **Agua con reflejos, ondas y anillos**; **entorno frondoso, variado y nítido**; sin superficies planas grises/blancas.
- Revisar a ojo fotogramas de cada toma (inicio/mitad/final) antes del render completo.
