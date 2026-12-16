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
- El giro va en los segundos 3–9, justo después del gancho. Nunca una frase de "qué es y dónde vive" ahí: es donde Greenland y la rana perdieron más de un tercio de la gente (ver "Resultados reales").

## Cómo hacer uno nuevo
1. Carpeta `nombre/` junto al kit; copia `video.js` de `horse-v5/` y cambia guion, tiempos y escenas.
2. Añade escenas nuevas en `animals.js` (`scenes.miEscena = (c,t,lt,k) => {...}`) reusando `tealBg`, `horse`/otros animales, `tag`, `fgFrame`.
3. Revisa con `node tools/art.js <outdir> 1.5 escena1 escena2…` y comprueba el gancho con `node tools/hook.js ../nombre/video.js` (tiene que decir "Gancho OK"); luego `node tools/build.js ../nombre/video.js`.

## Límites conocidos
Animales algo rígidos (patas quietas, cuello en bloque); falta interacción entre dos personajes; sujeto más pequeño que en su estilo. Mejorar `animals.js`, no el estilo.

## Resultados reales (YouTube Studio y API de YouTube, actualizado el 16 dic 2026)

| Video | Vistas | Se quedaron para mirar | % visto | Pierde entre los segundos 4 y 9 | Luz del fotograma 0 |
|---|---|---|---|---|---|
| Goldfish | 40K | 75,4 % | 79,1 % (0:43 de 0:55) | unos 14 puntos | 133 |
| Greenland shark | 1,4K | 60,3 % | 57,0 % (0:26 de 0:46) | unos 35 puntos | 67 |
| Wood frog | 1,0K | 59,1 % | 52,3 % (0:29 de 0:57) | unos 38 puntos | 178 |
| Sloth | 1,1K | 47,3 % | 32 % | — | 0 (negro) |

Fuentes: "Se quedaron para mirar" y las curvas de Greenland y la rana, de YouTube Studio (leídas a ojo, ±2 puntos). El % visto del goldfish y su curva, de la API de YouTube (20 nov – 16 dic).

### Correcciones a la versión anterior de esta tabla
- El goldfish no tenía 51 % visto: tiene 79,1 % (y 82,1 % en el export de Studio del 1 al 7 dic: `el-comandante/formula-goldfish.md`, en la rama `claude/funny-heisenberg-xvc99w`).
- La mediana del canal no es 37 % visto, sino 63,7 % (26 videos, API, 20 nov – 16 dic). Greenland (57 %) y la rana (52,3 %) están en la mitad baja, no entre los mejores.

### Lo que dicen las curvas
- **La regla del 80 % se cumple.** Los 3 videos con más % visto son los 3 con más vistas: Blue Eyes (81,8 %, 8,1K), goldfish (79,1 %, 40K) y goldfish memoria (75,9 %, 3,7K). Los demás, entre 46 % y 72 %, se quedaron en 0,8–2,1K. La excepción es *Ocean sizes*: 93,7 % visto y solo 1,6K. Probablemente falló al deslizar; falta su "Se quedaron para mirar" para confirmarlo.
- **"0:29" y "0:26" son la duración promedio, no el punto donde se van.** En el segundo 29 no hay ningún precipicio.
- **Los primeros 4 segundos aguantan.** La rana pasa de 118 % a 109 % y Greenland de 121 % a 105 %.
- **La caída grande está entre los segundos 4 y 9**, justo después de la frase del gancho, cuando el guion presenta al animal:
  - Greenland: "A Greenland shark. Almost blind, drifting through freezing Arctic water." (escena de 4,6 s)
  - Rana: "It's the Alaskan wood frog. It doesn't dig deep. It just hides under leaves and snow." (escena de 4,4 s)
  - Goldfish, en los mismos segundos: "Happy ending, right? Wrong. A few years later, I went fishing in that same lake." (4 planos)
- **Greenland deja de caer cuando llega la pregunta** ("But how do you age a shark?", segundo 8).
- **Después del segundo 9, la rana y Greenland bajan alrededor de 1 punto por segundo.** El goldfish, del segundo 30 al 50, pierde solo 11 puntos: su segundo acto (la invasión, Minnesota, el alcohol) es donde gana a los Shorts de duración parecida.
- Curva del goldfish como referencia: 5 s 112 % · 10 s 101 % · 15 s 95 % · 20 s 84 % · 25 s 80 % · 29 s 75 % · 35 s 68 % · 40 s 66 % · 45 s 64 % · 50 s 62 %.

### Reglas
- **Fotograma 0:** luminoso (luz media ≥ 110), con contraste, con algo pasando, y mostrando ya la imagen de la afirmación. Se comprueba con `node tools/hook.js ../nombre/video.js`, que mide la luz y el contraste del fotograma 0 y el movimiento entre 0 y 0,5 s, y guarda una tira de los primeros 2 s en `../nombre/hook.png`.
  - Es necesaria, pero no basta: la rana la pasó (luz 178) y retuvo igual que Greenland sin ella (59,1 % contra 60,3 %). El sloth, con el fotograma 0 negro, fue el peor (47,3 %).
- **Segundos 3–9: un giro o una pregunta.** Nunca "qué es y dónde vive". El nombre del animal o el lugar van dentro de otra frase ("But how do you age a Greenland shark?").
- **Al menos 2 planos entre los segundos 3 y 9.** Nada de escenas de presentación de más de 3 s ahí.
- **Un segundo acto hacia el segundo 24 que sube la apuesta**, como el "And it wasn't alone" del goldfish. Nada de afinar el dato ("give or take 120", "than frogs frozen in a lab").
- **Sin matices en la voz** ("likely", "maybe", márgenes de error): van a la descripción.
- Primer guion hecho con estas reglas: `../fernandina-tortoise/` (v2).
