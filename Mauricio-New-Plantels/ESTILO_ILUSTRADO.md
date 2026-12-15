# Estilo "ilustrado documental" (tipo Historias Bestiales)

Referencia: `horse-v5/` (video.js) + `animals.js` + `TPL.still` en `templates.js`.
Sin vidIQ: todo se dibuja en código (0 créditos). Solo se paga la voz si se usa vidIQ/ElevenLabs.

## Receta visual
- Capas vectoriales 2.5D: sujeto saturado sobre fondo oscuro/desaturado (teal, verde, marrón).
- Textura moteada sobre cada forma (`texPat`, `F`, `T`) + contorno oscuro fino (3–5 px). Manchas suaves sobre todo el cuadro (`smudge`, dentro de `grain`).
- Luz: rayos grandes (`rays`), brillo cálido de borde, polvo (`dust`), niebla (`fog`), viñeta (`vig`).
- Profundidad: bosque en 3 capas con parallax (`tealBg(..., true)`), hojas de primer plano (`fgFrame`), hojarasca (`litter`).
- Etiquetas y medidas (`tag`, `measure`), flechas, cruces, señal de prohibido: cada frase de la voz tiene su imagen.
- Los elementos entran escalonados (`pop2`, parámetro `p` de `tag`, `lt` = tiempo local del plano).
- Movimiento: sujeto vivo (cabeceo, respiración, masticar, balanceo), cámara lenta (`motion` in/out/left/right, `zoom`).

## Ritmo y montaje
- Un plano nuevo cada ~1.3–2.5 s (idealmente 1–2 s). Un plano `still` por cada idea de la voz.
- Subtítulos de una palabra, centrados abajo (y≈1400), blancas con sombra, palabras clave en dorado: `captionStyle:{one:true,y:1400,size:92,hot:'#F5C542'}` y `*palabra*` en `captions`.
- Cierre: Mauricio (kit nuevo) reacciona + `outro` con pregunta.
- Estructura de guion (~24 s): gancho absurdo → giro "hasta que…" → mecanismo (qué pasa dentro) → consecuencia → dato fuerte → comparación con el espectador → pregunta final.

## Cómo hacer uno nuevo
1. Carpeta `nombre/` junto al kit; copia `video.js` de `horse-v5/` y cambia guion, tiempos y escenas.
2. Añade escenas nuevas en `animals.js` (`scenes.miEscena = (c,t,lt,k) => {...}`) reusando `tealBg`, `horse`/otros animales, `tag`, `fgFrame`.
3. Revisa con `node tools/art.js <outdir> 1.5 escena1 escena2…` antes de renderizar; luego `node tools/build.js ../nombre/video.js`.

## Límites conocidos
Animales algo rígidos (patas quietas, cuello en bloque); falta interacción entre dos personajes; sujeto más pequeño que en su estilo. Mejorar `animals.js`, no el estilo.
