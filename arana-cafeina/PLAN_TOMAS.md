# PLAN DE TOMAS — They Gave a Spider Caffeine… (borrador de trabajo, NO es una toma animada)

Estado: kit listo (escena `web`, ver `Mauricio-New-Plantels/docs/ESTILO-3D-RICK.md` §12 y `videos/_demo-web.js`). Falta la voz (`voice.mp3`).
Todo el plano se ajusta con la voz alineada (corte = inicio de palabra − ~0,08 s). Tiempos = estimación del `GUION.md`.

## Reglas que no se negocian (resumen)
- Cámara siempre en movimiento (≥2 claves por toma, la mayoría 6–8), 1 toma por frase (≈34–36 tomas, casi todas 1,3–2,5 s). Nada de cortar durante un golpe (≥0,85 s de "después").
- Héroe entero y nítido (≥12 % del ancho), nada entre la lente y el héroe, cámara DENTRO del decorado, fondos variados (jardín / laboratorio / escenario / laboratorio 1948). `fit:false` + cámara propia (`WEB.follow`) donde el encuadre es intencionado.
- Mauricio en primera persona (`MAU` rig, gorra con "?"); otros personajes de `cast.js` (`calhoun` = científico/zoólogo). Datos por superposiciones (counter, gauge, rank, meter, ovstamp). Sin música en el master.
- Cada giro = corte duro + `hit`/`boom` + pausa + palabra roja gigante. Sin NASA logo (solo texto). Las barras del `rank` son ILUSTRATIVAS: solo se enseña lo respaldado (cafeína peor que speed). Nada de cifras inventadas.
- No declarar `const MAU / CAST / WK` en `video.js` (usar `mauT`, `calT`, `mm`, `shot`…). Empezar desde `videos/_template-3d.js`.

## Tomas (u = unidad de `units.txt`)
| # | u | ≈ s | dónde | qué se ve | cámara / overlays / sfx |
|---|---|---|---|---|---|
| 1 | 1 | 0–3,9+ | jardín `dawn` | **FOTOGRAMA 0: la araña tejiendo** (espiral a medias), granos de café, gotas y vapor ya en el aire | `fit:false`, `WEB.follow` (n 16, lag .12), empujón de `fov` en "caffeine" (rojo), `whoosh`+`ding`; ≥3,9 s sin cortes |
| 2 | 2 | 3,6 | jardín dorado | "More energy.": araña `buzz` leve, chispas, brillo cálido | cámara más cerca, `riser` corto |
| 3 | 3 | 4,8 | jardín | "More focus.": primer plano de la cara (ojos `wide`), mirada fija | empuje lento, `tick` |
| 4 | 4 | 5,8 | jardín dorado | "A better web, right?": telaraña `lsd` perfecta con `glow`, araña `happy` | retroceso amplio, `ding` |
| 5 | 5 | 7,4 | `redvoid` | **"Wrong."**: corte duro, la red dorada se rompe (`brk` 0→1), palabra roja gigante | `boom`+`hit`, `flash`, `shake`, pausa |
| 6 | 6 | 7,8 | laboratorio `sepia`/`dim` | "NASA, nineteen ninety-five.": cartel `sign:'NASA · 1995'` (solo texto), counter 1995 | empuje, `stamp`/`tick` |
| 7 | 7 | 9,7 | laboratorio | "cheap toxin test": iconos `money` + `skull`, vial | `pop` ×2 |
| 8 | 8 | 11,7 | `bluevoid` | "more toxic → more broken": web `brk` 0→1 con `meter` TOXICITY llenándose | `riser`, `crack`/`twang` |
| 9 | 9 | 14,4 | escenario/jardín | Mauricio con teléfono (`hold:'phone'`) "Their lab called me." | `ring` |
| 10 | 10 | 15,6 | laboratorio | "I stepped inside.": Mauricio entra (plano abierto) | `whoosh`, pasos |
| 11 | 11 | 16,8 | laboratorio | "Four drugs.": 4 viales en fila (MARIJUANA/SPEED/SEDATIVE/CAFFEINE), counter 4 | `pop` ×4 |
| 12 | 12 | 17,6 | laboratorio | **REVELACIÓN "Four ruined webs.":** la cámara sube sobre la pared de 4 marcos, counter 4 enorme | `hit`, `riser`, ≥ 60 % del ancho |
| 13 | 13 | 18,8 | laboratorio | "How bad?": Mauricio en primer plano (`ohno`) con los marcos detrás | `riser` |
| 14 | 14 | 19,6 | `bluevoid` | "perfect wheel": rueda `normal` perfecta, araña en el centro, etiqueta NORMAL | `ding` |
| 15 | 15 | 21,8 | jardín | "On marijuana, she quit halfway.": `kind:'marijuana'`, la araña se va con `zzz`/bostezo | `squeak` |
| 16 | 16 | 23,9 | jardín/void | "speed… giant holes.": `kind:'speed'`, agujeros, araña `buzz` | `pop` ×3 |
| 17 | 17 | 25,7 | jardín | "a sedative… asleep.": `kind:'sedative'`, araña `sleep` + `zzz` | `snore` |
| 18 | 18 | **27,9** | laboratorio/monitor | **Q1** "But was caffeine worse than speed?": `rank` SPEED vs CAFFEINE con "?" y Mauricio `think` | `riser`; cubre el s 29 |
| 19 | 19 | 29,7 | negro/laboratorio | "Yes." corte duro | `hit`, flash |
| 20 | 20 | 30,3 | monitor + marco CAFFEINE | "NASA's computer ranked it worst: just a few random threads." → `ovstamp` WORST (col blanco/amarillo) | `stamp`; pausa ~0,5 s tras "threads" para centrar Q2 en 35 s |
| 21 | 21 | **33,4** | laboratorio | **Q2** "So why drug a spider?": la araña mirando un cuentagotas / Mauricio `huh`, "?" | cámara en movimiento |
| 22 | 22 | 35,1 | laboratorio 1948 `sepia` | "Nineteen forty-eight." counter 1948, reloj | `tick` |
| 23 | 23 | 36,3 | 1948 | "A zoologist wanted spiders to weave by day.": `calhoun`, reloj a las 4 AM | `tick` |
| 24 | 24 | 39,0 | 1948 | "Peter Witt tried drugs.": cuentagotas sobre la red del marco "1948" | `pop`/gota |
| 25 | 25 | 40,4 | 1948 | "It failed.": sello FAILED (rojo) + red rota | `stamp`, `hit` |
| 26 | 26 | 41,2 | laboratorio frío | "I went back.": Mauricio vuelve (luz `dim`) | `wind` |
| 27 | 27 | 42,2 | laboratorio vacío | "Silence.": plano fijo-lento, sin sonido | **sin sfx** |
| 28 | 28 | 42,9 | laboratorio | "She kept trying.": la araña teje sola, `tired`, detalle irónico | `tick` único |
| 29 | 29 | **43,9** | laboratorio | **Q3** "Did any drug help her?": los 4 viales + "?" + Mauricio `think` | `riser`; cubre el s 45 |
| 30 | 30 | 45,6 | escenario dorado | "Yes." corte duro, destello | `hit`, flash |
| 31 | 31 | 46,2 | jardín dorado | **Dato más raro:** gota de LSD (cuentagotas) → la red se vuelve perfecta (`brk`→0, `glow`), araña `happy` | `ding`, `riser`, chispas |
| 32 | 32 | 49,x | jardín | Remate: "Good thing Charlotte never tried espresso." — araña con taza de espresso, red con letras garabateadas | `buzz`, retroceso |
| 33 | 33 | 52,x | laboratorio/jardín | "How many coffees did you drink today?": Mauricio con taza (`hold:'cup'`) | `ding` |
| 34 | 34 | 53–56 | jardín | **ÚLTIMA TOMA = fotograma 0 exacto** (bucle) bajo "Comment below, and like for more." | el último fotograma debe coincidir con el de t=0 |

Las tres preguntas ancla (por petición del dueño): **s 29 / 35 / 45** → con la voz alineada, si Q1/Q2/Q3 no cubren esos segundos ±0,7 s, inserto silencio con ffmpeg (p. ej. tras "random threads." para Q2) y re-alineo.

## Al llegar `voice.mp3` (en `arana-cafeina/`)
1. `tools/align.py voice.mp3 units.txt align.json` (+ `--tempo 1.2 --save` si no va a ×1,2) → medir Q1/Q2/Q3 → ajustar pausas si hace falta.
2. `tools/caps.py align.json --big 5` ("Wrong." = unidad 5) · `tools/voice.py voice.mp3 voice_env.js`.
3. `video.js` desde `videos/_template-3d.js` (tomas críticas primero: 1, 5, 12, 20, 34), `_nocap.js` con `captions: []` (para miniaturas).
4. Puertas: `tools/review.js` (todas las hojas, ≥2 rondas) → `tools/qa.js ../arana-cafeina/video.js 0.2` PASS → `tools/stills.js` de fotograma 0, revelación, giros, final y bucle.
5. Render `tools/build.js ../arana-cafeina/video.js --workers 4` (~15 min, en segundo plano), mediciones (ffprobe, fotogramas ±0,07 s de cada corte, loudness ≈ −14 LUFS / TP < −1 dBFS, sincronía voz↔mezcla, último = primer fotograma), `_preview` 720×1280.
6. Miniaturas A/B/C desde fotogramas REALES (`thumb_compose.js` como en `ratones-universo-25`), `DESCRIPCION_YOUTUBE.md`, lecciones, commit con rutas explícitas (sin el .mp4 maestro), sin PR.
