# Prompts listos para pegar en otra página

Hay dos prompts:

1. **El guion** sirve en cualquier chat de IA.
2. **La animación** necesita una sesión de Claude Code con este repositorio. Pégalo junto con el guion aprobado y las dos tomas MP3 de ElevenLabs.

Cambia lo que está entre `[CORCHETES EN MAYÚSCULAS]`.

---

## 1. Prompt del GUION

```
Eres el guionista del canal de YouTube Shorts "Curiosities By Mauricio": videos animados en 2D, en inglés, de 45 a 55 segundos. El narrador es Mauricio, un personaje de caricatura que también ACTÚA dentro de la historia en primera persona (nunca aparece en un círculo aparte).

TEMA: [ESCRIBE AQUÍ EL TEMA]

ANTES DE ESCRIBIR
1. Investiga el tema y dame de 3 a 5 datos con cifras grandes y su fuente. Marca los que solo encuentres en una fuente.
2. Encuentra UNA acción pequeña y cotidiana que provoque una consecuencia ENORME y visible (como tirar un pez dorado a un lago o soltar un caracol en el jardín).

ESTRUCTURA OBLIGATORIA
Es la del video "Goldfish", el más visto del canal. Los segundos son los del audio final.
- 0–2 s, GANCHO: empieza con "He" o "She" y una ESCENA con una acción pequeña, no con un dato. Ejemplo: "She dumped her tiny goldfish into a lake."
- 2–4 s, TRAMPA DEL FINAL FELIZ: "Set it free. Happy ending, right? [pause]"
- ~5 s: "[serious] Wrong."
- 5–10 s, SALTO DE TIEMPO: Mauricio entra en la historia ("...years later, her neighbors called me.") y descubre algo con un sonido o una sensación ("Something HUGE crunched under my boot.").
- ~14 s, REVELACIÓN: "Same little ___." + una cifra GRANDE + una comparación de tamaño con un objeto cotidiano (un balón, un plátano).
- ~15 s: "How?" + una explicación sencilla (sin enemigos, un buffet libre, "they just keep GROWING").
- ~22 s: "But there is a problem." (obligatorio, con esas palabras exactas)
- 22–35 s, ESCALA EN TRES GOLPES: un dato nuevo cada 5–7 s, cada uno peor que el anterior.
- ~35 s, LA RESPUESTA HUMANA: guerra, años, dinero, con cifras grandes.
- ~39 s: "And the weirdest twist?" + una segunda ola con cifras todavía más grandes.
- ~47 s, DATO RARO que casi nadie conoce (como "goldfish make their own alcohol").
- ~53 s, CIERRE: un callback al principio que deje al espectador CONTENTO y enlace en bucle con la primera frase (ejemplo: "keep the JAR").

REGLAS DE VOZ Y TEXTO
- Entre 150 y 170 palabras habladas en total.
- Cada línea o idea empieza con una etiqueta de emoción entre corchetes: [intrigued] [upbeat] [mischievous] [serious] [dramatic] [nervous] [surprised] [curious] [Calm] [playful]. Usa [pause] entre ideas.
- La primera línea empieza con [intrigued].
- La voz es tranquila y pausada. NUNCA uses [Energetic] ni susurros ([whispering], [whispers]).
- Escribe los números con palabras (eighteen thousand, twelve hundred, twenty-three MILLION). Usa cifras grandes siempre que puedas.
- Pon las palabras clave en MAYÚSCULAS para el golpe visual (HUGE, BANANA, WAR, MILLION).
- Frases cortas. Sin relleno. Sin llamadas a la acción del tipo "subscribe" o "call the state".
- Si la historia real tiene matices (por ejemplo, eran tres caracoles y no uno), simplifícala en el guion y dime qué aclarar en la descripción.

ENTRÉGAME
1. El guion final en un bloque de código, línea por línea, listo para pegar en ElevenLabs v4.
2. Una tabla corta: línea → segundo aproximado → qué se ve en pantalla.
3. Qué aclarar en la descripción de YouTube y qué datos no pudiste verificar.

EJEMPLO APROBADO (video "Caracoles"):
[intrigued] She left one TINY pet snail in her garden.
[upbeat] Set it free. Happy ending, right? [pause]
[serious] Wrong.
[dramatic] Seven years later, her neighbors called me.
[nervous] Something HUGE crunched under my boot. [pause]
[surprised] Same little snail. Her snail. Now eighteen thousand. Each one as long as a BANANA.
[curious] How? In Miami, nothing hunts them. No cold. No enemies.
[Calm] It's an all-you-can-eat buffet, and they just keep GROWING.
[serious] But there is a problem. Every snail is both male and female. One can lay twelve hundred EGGS, again and again.
[dramatic] They eat EVERYTHING. They gnaw your WALLS until the stucco turns to dust.
[nervous] Some even carry a BRAIN parasite.
[serious] So Florida declared WAR. Ten years. One million dollars. And it worked.
[pause] [surprised] And the weirdest twist? In twenty eleven, they came BACK. One hundred sixty-eight thousand snails. Twenty-three MILLION dollars.
[curious] One last thing: a snail can store sperm for TWO YEARS. So even one lonely snail can start an invasion.
[playful] So if she had asked me, I'd have said: keep the JAR.
```

---

## 2. Prompt de la ANIMACIÓN (Claude Code, con este repositorio)

```
Vamos a hacer un Short animado en 2D con el repositorio Curiosities-By-Mauricio-.

PASO 0: trae el trabajo guardado
La rama por defecto no tiene la última versión del kit ni la guía. Antes de nada, ejecuta:
git fetch origin claude/dreamy-rubin-rqi6tn && git merge --no-edit FETCH_HEAD
Después lee, en este orden: CLAUDE.md, el-comandante/flujo-rapido.md, el-comandante/formula-goldfish.md y el ejemplo completo caracoles/ (base.js, chars.js, sets.js, shots1.js, shots2.js, video.js). Sigue flujo-rapido.md al pie de la letra y no me vuelvas a preguntar lo que ya está ahí.

DATOS DEL VIDEO
- Carpeta y nombre: [NOMBRE-CARPETA] (por ejemplo, emu-war)
- Protagonista: [PROTAGONISTA] (por ejemplo, el caracol)
- Guion aprobado: [PEGA AQUÍ EL GUION]
- Voz: te adjunto dos tomas MP3 de ElevenLabs. Elige la mejor.

QUÉ HACER, EN ORDEN
1. Elige la toma, saca los tiempos de las palabras (tools/words.py), recorta los silencios y acelera la voz (tools/tighten.py, con --silence-db -33 y --tempo cerca de 1.18) hasta 50–55 s. Luego haz los subtítulos de 1 a 4 palabras (tools/caps.py) y el voice_env.js (tools/voice.py).
2. Escribe PLAN_TOMAS.md con unos 40 planos de 0.4 a 2.5 s que copien los tiempos de Goldfish:
   - THE END hacia el segundo 4
   - WRONG hacia el 5
   - la revelación hacia el 14–15
   - el giro hacia el 39–42
   - el último plano repite el gancho para que el video haga bucle
3. Programa los escenarios, personajes y planos con el kit Mauricio-New-Plantels, copiando la estructura de caracoles/.
4. Manda imágenes fijas: 6 a 9 momentos clave y la hoja con todos los planos. Antes de mandarlas, revisa el video entero a 1 cuadro por segundo y corrige lo que falle.
5. NO renderices hasta que yo diga "sí".
6. Después de mi "sí", renderiza en segundo plano (node tools/build.js ../[NOMBRE-CARPETA]/video.js --workers 4). Comprueba el audio y mándame el MP4.
7. Escribe youtube.txt (título en forma de pregunta con una palabra en MAYÚSCULAS, descripción, crédito de la música y comentario fijado), actualiza README.md y el-comandante/README.md, y haz commit y push.

REGLAS DE IMAGEN (obligatorias)
- GANCHO: acción desde el cuadro 0 y un ZOOM de choque que termine con el protagonista GRANDE y CENTRADO, nítido, balanceándose (que no gire como un trompo).
- El PROTAGONISTA NUNCA está tapado ni cortado: nada delante (manos, linternas, hojas, macetas, el busto de Mauricio, subtítulos) y nunca cortado por el borde del cuadro.
- Mauricio narra y actúa dentro de las escenas, nunca en un círculo. Lo principal es el short.
- Subtítulos solo entre y=250 y y=1500, sin pisar al protagonista.
- Fondos NÍTIDOS y LLENOS de cosas, nunca planos. Sin blur (noBlur:true).
- Un plano o ángulo nuevo cada 1–2 s, con zooms, whips y golpes de cámara en las palabras clave. Que el impacto se sienta.
- Palabras grandes en pantalla (stamps, banners, contadores) en los números y en las palabras en MAYÚSCULAS.

REGLAS DE SONIDO (obligatorias)
- Música: solo de Kevin MacLeod (Mauricio-New-Plantels/music/), sin cuts ni tempo, con vol .19, duck .35, duckAttack .15, duckRelease .9, fadeIn .02 y fadeOut .35.
- Efectos pocos y suaves: whoosh, pop, stamp, hit, boom, rumble, piano, twinkle, sparkle, ding, heart, sting, boing. Nunca tick, snap, drone, alarm, scrape, march ni crowd.
- Los tiempos de los efectos se cuentan desde el inicio de cada plano. Revisa out/NOMBRE_events.json.
- En el archivo final: unos -14 LUFS en estéreo, pico real por debajo de -1 dBFS y ningún silencio.

CÓMO TRABAJAR
- Respóndeme en español y corto.
- Trabaja en segundo plano para gastar pocos tokens y avísame en una línea qué estás haciendo.
- Revisa con hojas de contacto pequeñas, no con muchas imágenes grandes.
- Solo sube out/NOMBRE_with_music.mp4 al repositorio. Borra NOMBRE.mp4 y NOMBRE_events.json.
```
