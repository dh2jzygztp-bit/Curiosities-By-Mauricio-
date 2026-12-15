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
- Una escena nueva cada ~3–4 s que evoluciona por dentro (cámara propia con `camera()`, objetos que aparecen o se transforman cada 1–2 s, según los tiempos de la voz). Cortes secos y `in:'dissolve'` sobre el mismo objeto; sin flash/whip/blur. Ejemplo: `greenland-shark/` + `greenland-art.js`.
- Subtítulos de una palabra a ~66 % de la altura (y≈1260, como HB), blancas con sombra, palabras clave en dorado: `captionStyle:{one:true,y:1260,size:100,hot:'#FFC72C'}` y `*palabra*` en `captions`. Solo cifras dibujadas en la imagen, nunca etiquetas que repitan el subtítulo.
- Cierre: la pregunta de Mauricio y luego el mismo plano del fotograma 0 (`fadeOut:false`), para que el Short haga bucle.
- Estructura de guion (~24 s): gancho absurdo → giro "hasta que…" → mecanismo (qué pasa dentro) → consecuencia → dato fuerte → comparación con el espectador → pregunta final.

## Cómo hacer uno nuevo
1. Carpeta `nombre/` junto al kit; copia `video.js` de `horse-v5/` y cambia guion, tiempos y escenas.
2. Añade escenas nuevas en `animals.js` (`scenes.miEscena = (c,t,lt,k) => {...}`) reusando `tealBg`, `horse`/otros animales, `tag`, `fgFrame`.
3. Revisa con `node tools/art.js <outdir> 1.5 escena1 escena2…` y comprueba el gancho con `node tools/hook.js ../nombre/video.js` (tiene que decir "Gancho OK"); luego `node tools/build.js ../nombre/video.js`.

## Límites conocidos
Animales algo rígidos (patas quietas, cuello en bloque); falta interacción entre dos personajes; sujeto más pequeño que en su estilo. Mejorar `animals.js`, no el estilo.

## Resultados reales (YouTube Studio)
| Video | Se quedaron (no deslizaron) | % visto | Luz media del fotograma 0 |
|---|---|---|---|
| Goldfish (40K vistas) | 75,4 % | 51 % | 133 |
| Greenland shark (1.100 vistas) | 60 % | 57 % (26 s de 45,8) | 67 |
| Sloth | 47,3 % | 32 % | 0 (negro) |

- Mediana del canal: 37 % visto. El cuerpo del formato ilustrado funciona (Greenland es el 2.º mejor de 28).
- El fallo está en el primer segundo: los fotogramas 0-1 oscuros, con poco contraste y sin acción pierden gente al deslizar.
- Regla: el fotograma 0 tiene que ser luminoso (luz media ≥ 110), con contraste, con algo pasando, y mostrar ya la imagen de la afirmación (en Greenland, el barco de 1776 con el tiburón debajo llegaba en el segundo 1,55; debió ser el fotograma 0).
- Se comprueba con `node tools/hook.js ../nombre/video.js`: mide la luz y el contraste del fotograma 0 y el movimiento entre 0 y 0,5 s, y guarda una tira de los primeros 2 s en `../nombre/hook.png`.
