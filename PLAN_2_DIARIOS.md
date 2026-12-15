# Plan: 2 Shorts por día con UN solo molde

Decisión: **2 videos diarios, mismo estilo de animación, miniaturas parecidas.**
Duración del primer ciclo: **14 días = 28 videos** (sin cambiar el molde a mitad).

## 1. Por qué (datos de YouTube Studio, 4–15 dic 2026)

- Goldfish: 39.975 views, "se quedaron para mirar" 75,4 %, CTR 6 %.
- Sloth: ~1.050 views, "se quedaron para mirar" 47,3 %. Cuadro 0 casi negro (se aclara en ~0,3 s) y primera frase de 19 palabras. Su ritmo de planos (~25 planos de 1,1–2,9 s) es parecido al de HB, así que el ritmo no es el defecto.
- Tortuga (2.063) y caracol (1.621): copiaron la estructura del goldfish, con el mismo volumen (-14 LUFS), ritmo y cortes, y no despegaron. La técnica no explica la diferencia; el tema o el empaque sí pueden.
- Hasta ahora cada video usó un estilo distinto (vector plano, 3D, ilustrado oscuro). Con el molde fijo se podrá comparar sin ruido.

## 2. El molde (no se cambia durante los 14 días)

**Animación:** estilo *El Comandante* de `goldfish/` y `caracoles/` (vector plano, colores saturados, Mauricio con `mauricio.js`, un mundo principal con parallax). Nada de 3D ni de estilo ilustrado oscuro.

**Estructura del guion (150–170 palabras, 50–55 s, ~2,8–3 palabras/s):**
1. Acción cotidiana con pronombre, frase de 8 palabras o menos, y el sujeto ya en el primer fotograma.
2. La creencia popular ("Happy ending, right?").
3. "Wrong." (pausa antes, plano de ~0,8 s).
4. Mauricio vive la consecuencia en primera persona; revelación entre los 13 y 15 s.
5. "How?" con una comparación cotidiana.
6. Escalada de 1 a miles, con un dato real (lugar y fecha).
7. Giro: "And the weirdest twist?"
8. Qué hacer + vuelta al principio, con el último plano que enlaza con el primero (bucle).

**Reglas de producción (todas se revisan antes de subir):**
- Fotograma 0 con imagen y color completos (brillo medio > 100). Nada de negro ni fundido de entrada.
- Subtítulo desde 0,0 s, una palabra clave en rojo, `capY` ≤ 1450.
- Una escena nueva cada ~3–4 s que cambia por dentro cada 1–2 s (cámara que viaja, algo que aparece o se transforma), como HB. Se cuenta en el `video.js`, no con detectores automáticos, que fallan con fondos parecidos.
- Volumen ~-14 LUFS, voz "Adam – Radio Announcer".
- Sin muerte, sin guerra, sin "Did you know", sin "This sounds made up".

**Miniatura (mismo molde en los 28):** 1080×1920, 2 palabras en amarillo `#FFE14D` con contorno negro grueso (la afirmación más sorprendente, con cifra si hay), un antes → después dibujado (chiquito → enorme) con flecha roja, personaje con actitud, fondo saturado de un solo color. Se entiende sin leer.

**Título:** pregunta con palabras de todos los días y una en MAYÚSCULAS (*Why Do ___ Get HUGE in ___?* / *What Happens If You ___?*). Sin emojis ni hashtags en el título.

## 3. Filtro de tema (los 4 deben cumplirse)

1. Cotidiano (el espectador lo hizo o lo tiene en casa).
2. Acción pequeña → consecuencia enorme y visible.
3. Rompe una creencia popular.
4. Antes y después dibujable en una miniatura.

Aviso: **conejos, tortuga y caracol cumplían estos criterios y no despegaron.** Por eso este ciclo es una prueba, no una garantía: se mide y se ajusta (sección 5).

## 4. Calendario

- 2 subidas por día, separadas al menos 8 horas (por ejemplo 12:00 y 20:00, hora de tu audiencia).
- Sin relleno: si un día no hay dos videos que pasen el checklist, se sube uno.
- Temas sin repetir ya publicados (goldfish, tortuga, caracol, conejos, blue eyes, sloth). Candidatos de `formula-goldfish.md` aún sin usar: pitones de Florida, sapo de caña, pan a los patos, chicle tragado, guerra de los emús (guion listo en `emu-war/`). Los 28 temas hay que elegirlos y revisar que tengan Shorts virales parecidos antes de producirlos.

## 5. Cómo se mide (cada día, en YouTube Studio)

| Métrica | Meta | Si falla |
|---|---|---|
| "Se quedaron para mirar" | ≥ 70 % (goldfish: 75 %) | Revisar el primer segundo y la primera frase |
| % promedio reproducido | ≥ 70 % | Revisar la parte central del guion |
| CTR | ≥ 3 % (goldfish: 6 %) | Revisar miniatura y título |
| Views a las 48 h | pasar de ~1.300 | Si 10 videos seguidos cumplen las otras metas y no pasan, el problema es el tema |

Revisión al día 7 (14 videos) y al día 14 (28). No se cambia el molde antes del día 7.
