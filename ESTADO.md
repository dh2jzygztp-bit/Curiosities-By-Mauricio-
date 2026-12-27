# Estado del canal y próximos pasos (actualizado 17 dic 2026)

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
| `jewel-wasp/` | v1 listo para subir: video de terror, sin música, solo efectos; miniatura del usuario "ZOMBIE ROACH" (la avispa picando la cabeza de la cucaracha); título "Why this cockroach walks into its own grave" | `out/jewel-wasp.mp4`, `thumbnail.jpg`, `upload.md`, `guion.md` |

## Reglas aprendidas (las que más pesan)

- Las reglas del estilo ilustrado y los datos reales del canal: `Mauricio-New-Plantels/ESTILO_ILUSTRADO.md`.
- **Skipeados y tiempo visto contra vistas:** `SKIPEADOS_VS_VISTAS.md` (27 dic 2026). Los 4 Shorts con 75 % o más de "se quedaron" pasan de 3.000 vistas; los otros 9 asentados no pasan de 1.500. El % visto también cuenta a partir del 75 %, pero menos; los segundos vistos, casi nada. Faltan "se quedaron" de 26 Shorts y el tiempo visto de 11.
- **Los 5 más vistos, del primer segundo al último:** `analisis-top5/README.md` (27 dic 2026). El arranque del gato es el que menos se skipea; el goldfish gana su ventaja entre los segundos 4 y 10, porque la historia sigue en vez de dar un dato.
- Las 4 reglas que salieron de la curva de la pitón (`burmese-python/guion.md`):
  1. La segunda frase sigue la imagen y la historia del gancho.
  2. Mauricio no aparece antes del segundo 10.
  3. Nunca dos frases seguidas que solo expliquen.
  4. Lo que más retiene va al principio.
- Zoom fuerte en cada tramo donde la gente se va: 4–9, 9–15, 15–22, 22–29, 29–35, 35–42, 42–49 s.
- El último fotograma igual al primero (bucle).
- Fotograma 0 con luz ≥ 110, contraste ≥ 50 y ya en movimiento (`tools/hook.js`).
- Golpe de sonido en el fotograma 0, como el whoosh de los videos de El Comandante. En `tools/mix.py` existe el sonido `intro` (no se tapa con la voz); para videos de terror hay además fall, buzz, sting, heart, crunch, squish, scrape, kick, creep, night y drone (ver `Mauricio-New-Plantels/README.md`).

## Pendiente

- Cuando el usuario mande la curva de retención del pulpo: analizarla igual que la de la pitón y anotarla en `octopus-mother/guion.md`.
- Cuando suba la avispa: pedir sus métricas (vistas, "se quedaron para mirar", curva) y compararla con la pitón y el pulpo para ver si el estilo oscuro de terror retiene mejor.
- Siguiente tema: proponer 3 opciones con la misma fórmula (gancho de terror, una pregunta abierta, giro al final).
