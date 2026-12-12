# PLAN DE TOMAS (v4) — They Gave a Spider Caffeine… (guion v2 + voz nueva de ElevenLabs)

Estado: **v4 = el guion v2 (`../arana-cafeina/GUION_v2.md`, 28 frases / 155 palabras) leído por la voz nueva** (ElevenLabs «Adam», toma A), con 35 tomas nuevas. Mismo mundo que la v3 (60 fps · araña neón en TODAS las tomas · patio y laboratorio tóxicos · Mauricio en primera persona con la gorra «?»), todo con el kit `Mauricio-New-Plantels` (escena `web`, ver `docs/ESTILO-3D-RICK.md` §12–§16). Código: `video.js`. La v3 sigue intacta en `../arana-cafeina/`.

## Qué cambió respecto a la v3
- **Guion y voz nuevos**: la estructura de vidIQ (gancho con la NASA en los primeros segundos, mini-pregunta «Where would caffeine rank?», demostración con el ordenador, tres webs rotas…) con **las tres preguntas ancla de siempre**: P1 «But was caffeine worse than speed?» (**28,83 s**), P2 «But was NASA the first?» (**35,46 s**), P3 «Did any drug help her?» (**45,02 s**), cada una seguida de su respuesta en una palabra gigante (Yes. 30,83 · No. 37,00 · Yes. 46,35). Remate: «The worst one is in your cup. How many coffees today? Tell me the number.» (sin «like y suscríbete»).
- **Sin símbolo radiactivo**: la araña ya no lleva el trébol (`mark:false`; el neón y el halo se quedan) y el laboratorio ya no lleva el trébol gigante en la pared del fondo (`toxic:{mural:false}`), siguiendo la crítica de vidIQ («el símbolo radiactivo no tiene sentido en un video de cafeína»).
- **Hechos corregidos** (ver `GUION_v2.md`): 1948 = un zoólogo pidió que las arañas tejieran a una hora decente (4 AM → 9 AM), Witt les dio estimulantes y las telas salieron mal; LSD en dosis pequeñas = tela más regular (Witt, no la NASA).
- **Mismo gancho que la v3** (fotograma 0 = la araña tejiendo; Mauricio con cara asoma al primer segundo), pero ahora dice «In nineteen ninety-five,» y a los 1,31 s corta al laboratorio de la NASA.
- **Último fotograma = fotograma 0** (bucle) y **sin subtítulo en el último fotograma** (el último subtítulo termina antes a propósito; ver ESTILO §16).

## Tomas (corte = inicio de la primera palabra − ~0,08 s; tiempos de palabra = marcas del reconocedor ajustadas a los huecos de energía)
| # | Tiempo (s) | Frase | Qué se ve |
|---|---|---|---|
| 1 | 0,00–1,31 | In nineteen ninety-five, | GANCHO: fotograma 0 (la araña tejiendo en el patio, granos y gotas en el aire); a 0,3 s la cámara se abre y Mauricio asoma bajo su tela |
| 2 | 1,31–2,78 | NASA needed a cheap way to | laboratorio: cartel «NASA · 1995» entero (`signFront`) + pared de 4 marcos, una araña neón por droga; empuje de cámara |
| 3 | 2,78–3,73 | test drugs. | vitrina de prueba con la araña + dinero, calavera y vial |
| 4 | 3,73–5,13 | They used spiders. | patio: Mauricio señala a la araña neón |
| 5 | 5,13–6,64 | A dose of caffeine. | cuentagotas sobre la araña; la gota cae y la alcanza en **5,84 s** (palabra «caffeine»): zoom, destello suave, salpicadura, chispas; la araña pasa a modo hiperactivo |
| 6 | 6,64–7,77 | Her perfect wheel | patio dorado: la rueda perfecta, la araña feliz, Mauricio sonríe |
| 7 | 7,77–8,61 | fell apart. | CORTE DURO rojo: la telaraña se rompe en **7,85 s** («fell»), hit + boom + sacudida; Mauricio en shock |
| 8 | 8,61–9,68 | Four drugs. | vitrina con la araña + cuatro viales que salen uno a uno; contador 0→4 |
| 9 | 9,68–11,07 | Where would caffeine rank? | mini-pregunta: Mauricio piensa, la araña en su vitrina, un «?» grande |
| 10 | 11,07–13,07 | A web is perfect geometry. | rueda perfecta de frente con contorno neón, araña feliz en el centro |
| 11 | 13,07–15,09 | So a computer can score the damage. | el ordenador del laboratorio: su pantalla «WEB DAMAGE» llena tres barras; la araña de prueba en una vitrina encima del monitor |
| 12 | 15,09–17,87 | The more toxic the drug, the more broken the web. | la telaraña se rompe mientras sube la barra TOXICITY; la araña se confunde |
| 13 | 17,87–20,17 | Normally, she spins a perfect wheel. | la rueda perfecta arriba, la araña grande feliz, Mauricio mira con asombro |
| 14 | 20,17–22,32 | On marijuana, she quit halfway. | media tela; araña cian bosteza y se va; Mauricio se encoge de hombros |
| 15 | 22,32–24,72 | On speed, she left giant holes. | araña naranja vibrando sobre una tela llena de agujeros, pastillas; Mauricio señala |
| 16 | 24,72–27,26 | On a sedative, she fell asleep mid-web. | unos hilos y una araña violeta dormida, zzz; Mauricio se ríe |
| 17 | 27,26–28,75 | Three broken webs. | la pared de marcos: tres telas rotas + la de cafeína intacta (el misterio); contador 0→3 «BROKEN WEBS» |
| 18 | 28,75–30,75 | **P1** But was caffeine worse than speed? | dos vitrinas (SPEED / CAFFEINE), ranking con «?», Mauricio piensa |
| 19 | 30,75–31,39 | **Yes.** | CORTE DURO rojo, la tela de cafeína en ruinas; palabra gigante roja |
| 20 | 31,39–33,78 | NASA's computer ranked it dead last: | el ranking se llena; el sello WORST cae en «last» (33,04 s) |
| 21 | 33,78–35,38 | just a few random threads. | primer plano del marco de CAFFEINE: la araña confundida entre el enredo |
| 22 | 35,38–36,92 | **P2** But was NASA the first? | Mauricio confundido; contador de años que retrocede (1995 → 1930) y termina en «?» |
| 23 | 36,92–37,45 | **No.** | CORTE DURO al laboratorio de 1948 (sepia); palabra gigante roja sobre el marco |
| 24 | 37,45–38,70 | In nineteen forty-eight, | laboratorio de 1948: contador 1900 → 1948, la araña en su marco |
| 25 | 38,70–40,54 | a zoologist wanted spiders to weave | el científico, el reloj de pared a las 4:05 y un rótulo «4 AM / SPIDERS WEAVE AT» |
| 26 | 40,54–41,73 | at a decent hour. | CORTE a una mañana luminosa en el jardín normal: reloj a las 9:00, «9 AM / A DECENT HOUR», la araña feliz, Mauricio (rompe la racha de tomas en la misma sala) |
| 27 | 41,73–43,54 | Peter Witt gave them stimulants. | el científico con un cuentagotas, pastillas en el aire, la araña naranja vibrando |
| 28 | 43,54–44,94 | The webs came out wrong. | la tela rota, la araña mareada, sello WRONG; el científico triste |
| 29 | 44,94–46,27 | **P3** Did any drug help her? | cuatro viales + Mauricio pensando, la araña en su vitrina arriba |
| 30 | 46,27–46,90 | **Yes.** | CORTE DURO dorado, destello; Mauricio celebra; palabra gigante roja |
| 31 | 46,90–48,54 | Witt's tiny LSD doses | un cuentagotas sobre la araña dorada; las gotas de ámbar caen sobre ella mientras se dice «LSD» (47,7–48,1 s) |
| 32 | 48,54–50,18 | made her web more regular. | la tela se repara y brilla, chispas; Mauricio asombrado |
| 33 | 50,18–51,86 | The worst one is in your cup. | sello WORST, la araña vibrando sobre una taza humeante; Mauricio con su taza |
| 34 | 51,86–53,05 | How many coffees today? | vitrina + Mauricio con un café; el contador cuenta 0-1-2-3 y termina en «?» («COFFEES TODAY») |
| 35 | 53,05–54,16 | Tell me the number. | **BUCLE**: EXACTAMENTE el fotograma 0 (misma cámara, tela, araña, partículas) |

Mauricio sale en 21 de las 35 tomas (24 contando al científico de 1948: tomas 25, 27 y 28); la araña neón en las 35 (en las tomas 2, 17 y 21 es la de cada marco de la pared).

## Voz (cómo se llegó a ≤ 55 s con las preguntas en 29 / 35 / 45)
Receta completa en `build_voice.sh` y en ESTILO §16: toma A cruda (57,23 s, silencios de solo 0,2–0,35 s) → `align.py --tempo 1.04` → `tighten.py` recorta los silencios por tramos (A 0,20 · B 0,22/0,12/0,16 · C 0,20 con «No.» sin tocar · D 0,22) → +0,25 s de silencio final → `align.py` otra vez. Los parámetros salieron de una búsqueda en rejilla con las herramientas reales. Resultado: **54,20 s de archivo** (el video dura 54,16), P1 28,83 · P2 35,46 · P3 45,02, fin del habla 53,75. Comprobación: reconocedor sobre `voice.mp3` final = 154/154 palabras, difflib 1,0 (ninguna palabra recortada).

## Reglas que no se negocian (resumen)
- Cámara siempre en movimiento (≥ 2 claves por toma), 1 toma por frase. Nada de cortar durante un golpe.
- Héroe entero y nítido (`tools/qa.js` = **QA PASS**; `tools/probe.js`: auto-encuadre solo en la toma 1 [gancho, 2/13 muestras a paso .1, antes de que Mauricio salga a escena]; en ninguna otra), nada entre la lente y el héroe, cámara DENTRO del decorado, fondo distinto toma a toma (la racha de 1948 se rompe con el jardín luminoso).
- Mauricio en primera persona (rig `MAU`); `calhoun` = el científico. Datos por superposiciones (las barras del `rank` son ILUSTRATIVAS). Sin música en el master.
- Cada giro = corte duro + `hit`/`boom` + palabra roja gigante.

## Medidas del master (renderizado el 12-dic-2026; `tools/measure.py`, ffprobe y `ffmpeg` sobre `out/arana-cafeina-v4.mp4`)

| Qué | Resultado |
|---|---|
| Archivo | 1080×1920 · **60 fps reales** (3250 fotogramas) · H.264 High yuv420p · AAC 48 kHz estéreo · **54,167 s** (≤ 55 s) · 55,7 MB (no va a git por tamaño; sí la vista previa) |
| Render | `build.js --workers 4`, **1371 s** (22,9 min) |
| Cortes | 34 cortes; el peor llega **+13,3 ms** tarde (un fotograma = 16,7 ms; el límite habitual es ±70 ms); todos son cambios claros de imagen (salto de 19,9 a 142,6, ninguno suave) |
| Fluidez | 3147 pares de fotogramas consecutivos (sin contar cortes): media 1,95 · mediana 1,22 · mínimo 0,244 · **0 fotogramas repetidos** · pares/impares 1,954 / 1,950 (un video de 30 fps duplicado daría ≈ 0 en uno de los dos) |
| Bucle | fotograma 0 vs último: **2,59** (menor que un paso de movimiento, fotograma 0 vs 1 = 3,42); el último fotograma ya no lleva subtítulo |
| Sonido | **−14,6 LUFS** · LRA 2,3 LU · pico −1,4 dBFS |
| Voz ↔ mezcla | desfase **+0,0 ms** (mezcla y voz de 54,123 s); por tanto las preguntas ancla del master son las de la voz: **P1 28,83 · P2 35,46 · P3 45,02** (`align_words.json`); «Yes.» 30,83 · «No.» 37,00 · «Yes.» 46,35 · fin del habla 53,75 |
| Puertas previas | `qa.js` ×2 = **QA PASS** (el héroe siempre dentro del cuadro); `probe.js` sobre todo el video: auto-encuadre solo en la toma 1 (2/13 muestras, antes de que Mauricio entre en escena), 0 en las otras 34 tomas; regresión del kit: 10 fotogramas de `arana-cafeina/video.js` iguales (diferencia máxima 0) con el kit anterior y el modificado |
| Fotogramas del master vistos a mano | 0,00 (araña tejiendo) · 5,84 (la gota cae sobre la araña y aparece «caffeine.») · 7,85 («fell apart.», tela rota en rojo) · 28,83 · 35,46 · 37,00 («No.» gigante) · 45,02 · 54,15 (= fotograma 0 sin subtítulo) |

**No se puede comprobar desde la nube:** escuchar la voz y la mezcla (solo se midió: reconocedor 154/154 palabras; sin chasquidos, solo 2 transitorios leves de consonantes explosivas en 2,47 s y 32,88 s; pico < 0,83 sin recorte), cómo se ve en un teléfono real, ni el CTR o la retención. Eso lo tienes que ver tú al subirlo.
