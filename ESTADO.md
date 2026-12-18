# Estado del canal y próximos pasos (actualizado 18 dic 2026)

Nota para retomar en una sesión nueva: qué se hizo, dónde está, qué se aprendió y qué falta.
Todo esto está en la rama principal del repositorio (`claude/eloquent-gates-y8wkqp`), que se puso al día con `claude/charming-ptolemy-lnpxa0` el 17 dic 2026.

## Cómo trabajamos

- Responder siempre en español.
- El usuario graba las voces en ElevenLabs (voz Liam) a partir del guion; Claude no cambia ni imita la voz.
- No usar herramientas de vidIQ que cuesten créditos sin preguntar (quedan pocos).
- Cada video: carpeta propia con `video.js`, hecho con `Mauricio-New-Plantels/` (ver `CLAUDE.md`). Las miniaturas se hacen con el arte del propio video (`tools/thumb.js`).
- Antes de renderizar: `node tools/hook.js ../VIDEO/video.js` tiene que decir "Gancho OK".

## Videos

| Carpeta | Estado | Dónde está lo importante |
|---|---|---|
| `fernandina-tortoise/` | Terminado | `guion.md` |
| `burmese-python/` | Publicado. Curva de retención analizada (61,2 % se quedaron; la gran caída es entre los segundos 4 y 9) | `guion.md`, sección "Resultados: curva de retención" |
| `octopus-mother/` | v3 publicado ("Why this octopus eats her own arms", miniatura del usuario "HER BRAIN KILLS HER"). Métricas de las primeras 3 h anotadas | `guion.md`, sección "Resultados"; `upload.md` |
| `jewel-wasp/` | Publicado con el título "She Walks A Roach Like A Dog Before Burying It Alive" (no el de `upload.md`). 721 vistas el 18 dic. Video de terror, sin música, solo efectos; miniatura del usuario "ZOMBIE ROACH" | `out/jewel-wasp.mp4`, `thumbnail.jpg`, `upload.md`, `guion.md` |
| `toxoplasma-rat/` | Guion listo (169 palabras, ~52 s), el primero con las reglas de `RETENCION.md`. Tema elegido por el usuario. Falta que grabe la voz | `guion.md`, `narration.txt` |

## Reglas aprendidas (las que más pesan)

- **Lo más importante ahora: `RETENCION.md` (18 dic 2026).** 29 de 33 Shorts se quedan en la prueba de ~1.000 vistas; solo pasan los que se ven al 80 % o más, y todos los que pasaron tratan de algo del espectador. Ahí están las 18 tácticas del video de Learn By Leo y las 9 reglas nuevas del guion: tema del espectador, antagonista antes del segundo 10, una duda abierta siempre, no contar el final antes del último tercio, escalada hacia el espectador, cambio de música en el giro, más energía en la voz, 48–55 s y de todo en los primeros 30 s.
- Las reglas del estilo ilustrado y los datos reales del canal: `Mauricio-New-Plantels/ESTILO_ILUSTRADO.md`.
- Las 4 reglas que salieron de la curva de la pitón (`burmese-python/guion.md`):
  1. La segunda frase sigue la imagen y la historia del gancho.
  2. Mauricio no aparece antes del segundo 10.
  3. Nunca dos frases seguidas que solo expliquen.
  4. Lo que más retiene va al principio.
- Zoom fuerte en cada tramo donde la gente se va: 4–9, 9–15, 15–22, 22–29, 29–35, 35–42, 42–49 s.
- El último fotograma igual al primero (bucle).
- Barra de progreso naranja y amarilla abajo en todo el video, para que se vea cuánto falta (idea del usuario, 18 dic 2026): `progressBar:true` en el `video.js`.
- Fotograma 0 con luz ≥ 110, contraste ≥ 50 y ya en movimiento (`tools/hook.js`).
- Golpe de sonido en el fotograma 0, como el whoosh de los videos de El Comandante. En `tools/mix.py` existe el sonido `intro` (no se tapa con la voz); para videos de terror hay además fall, buzz, sting, heart, crunch, squish, scrape, kick, creep, night y drone (ver `Mauricio-New-Plantels/README.md`).

## Pendiente

- Cuando el usuario mande la curva de retención del pulpo: analizarla igual que la de la pitón y anotarla en `octopus-mother/guion.md`.
- Cuando suba la avispa: pedir sus métricas (vistas, "se quedaron para mirar", curva) y compararla con la pitón y el pulpo para ver si el estilo oscuro de terror retiene mejor.
- Pedir las métricas de la avispa en Studio (se quedaron para mirar, % medio visto, curva) y anotarlas en `jewel-wasp/guion.md` y en la tabla de `RETENCION.md`.
- Siguiente video: el parásito de la rata y el gato (`toxoplasma-rat/`), elegido por el usuario el 18 dic. Cuando mande la voz: arte nuevo (`toxo-art.js`), `video.js` y render.
- Para producirlo: añadir a `tools/mix.py` una segunda pista de música que entre en un segundo dado (regla 6 de `RETENCION.md`).
