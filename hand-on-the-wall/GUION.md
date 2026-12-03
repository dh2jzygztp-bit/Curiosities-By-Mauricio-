# The Hand That Wrote on the Wall: guion para ElevenLabs v4

**Duración:** unos 60–64 s (158 palabras en inglés; los shorts anteriores salieron a unas 2,4 palabras por segundo).
**Narrador:** Mauricio, con el rig nuevo de **Mauricio New Plantels** (`../Mauricio-New-Plantels/`). Nada del Mauricio viejo ni de `toon.js`.
**Estilo visual:** el del Emu War (`../Mauricio-New-Plantels/out/showreel.mp4`): animación 2D cut-out, Mauricio de busto con caras grandes, cambios de pose bruscos con rebote, punch zooms, transiciones whip/flash/zoom y subtítulos palabra por palabra con la palabra clave en rojo.
**Estructura:** gancho (la mano) → bucle abierto ("este rey nunca existió") → el banquete → las copas del templo → la mano escribe → Daniel lee → esa noche muere el rey → giro (los críticos decían que era inventado) → los cilindros de 1854 → por qué Daniel fue "el tercero" → pregunta.

Pega **solo el bloque de código** en ElevenLabs. El mismo texto está en `voz_en.txt` (y la referencia en español, en `voz_es.txt`).

---

## English version (MAIN: paste this one)

```text
[whispers] In the middle of a king's party... [pause] a hand appeared.

[tense] No arm. No body. [pause] Just fingers... writing on the wall.

[mysterious] And experts said this king... never existed.

[pause]

[calm] Babylon, five hundred thirty-nine B.C. King Belshazzar's feast: one thousand guests.

[mischievously] They drink from the gold cups of God's temple.

[scared] Then... the fingers. [pause] His knees knock together.

[slowly] Mene. Mene. Tekel. Upharsin.

[curious] Only one man can read it: [pause] Daniel.

[serious] "You were weighed on the scales... and found wanting. Your kingdom goes to the Medes and Persians."

[whispers] That same night... Belshazzar was killed.

[pause]

[mysterious] But here's the twist. [pause] Outside the Bible, his name was nowhere. [skeptical] Critics said: made up.

[excited] Then, in eighteen fifty-four, clay cylinders from Ur said: [pause] [surprised] "Belshazzar, my eldest son." [pause] Son of King Nabonidus!

[impressed] His father was away in Arabia. Belshazzar ruled for him. [pause] That's why Daniel was offered third ruler... [pause] Belshazzar was only second.

[curious] Now you tell me: [pause] if a hand wrote one sentence about YOUR life... [pause] what would it say?
```

**Consejos en ElevenLabs:** genera 3 o 4 tomas y quédate con la que mejor susurre el gancho. Si pasa de 64 s, sube la velocidad a 1.05 o quita *"They drink from the gold cups of God's temple."* (el mapa del plano 7 ya lo cuenta).

## Versión en español (referencia)

```text
[whispers] En plena fiesta de un rey... [pause] apareció una mano.

[tense] Sin brazo. Sin cuerpo. [pause] Solo dedos... escribiendo en la pared.

[mysterious] Y los expertos decían que este rey... nunca existió.

[pause]

[calm] Babilonia, quinientos treinta y nueve antes de Cristo. El banquete del rey Belsasar: mil invitados.

[mischievously] Beben en las copas de oro del templo de Dios.

[scared] Entonces... los dedos. [pause] Sus rodillas chocan una contra otra.

[slowly] Mene. Mene. Tekel. Uparsin.

[curious] Solo un hombre puede leerlo: [pause] Daniel.

[serious] «Fuiste pesado en balanza... y fuiste hallado falto. Tu reino es dado a los medos y a los persas.»

[whispers] Esa misma noche... Belsasar murió.

[pause]

[mysterious] Pero aquí viene el giro. [pause] Fuera de la Biblia, su nombre no aparecía. [skeptical] Los críticos decían: inventado.

[excited] Hasta que, en mil ochocientos cincuenta y cuatro, unos cilindros de barro de Ur decían: [pause] [surprised] «Belsasar, mi hijo mayor». [pause] ¡El hijo del rey Nabonido!

[impressed] Su padre estaba en Arabia. Belsasar gobernaba por él. [pause] Por eso a Daniel le ofreció ser el tercero en el reino... [pause] Belsasar solo era el segundo.

[curious] Ahora dime tú: [pause] si una mano escribiera una sola frase sobre TU vida... [pause] ¿qué diría?
```

---

## Plan visual con las plantillas del Emu (Mauricio New Plantels)

Cada fila es un plano de `video.js`. Los tiempos son aproximados: los exactos salen de `tools/voice.py` cuando tengas el `voice.mp3`. Igual que en el Emu: un plano nuevo cada 2–4 s, un cambio de cara o pose (`beats`) más o menos cada segundo, y un `react` justo después de cada dato sorprendente. Las palabras entre asteriscos van en **rojo** en los subtítulos.

| # | ≈ s | Voz | Plantilla y efectos |
|---|---|---|---|
| 1 | 0–2.6 | In the middle of a king's party… a *hand* appeared. | **`scene`** · Salón del banquete en penumbra (fondo `wall` ocre con `tint` oscuro) junto a un candelabro encendido. La **mano** sale de la oscuridad con `glow` dorado y `sfx:'whoosh'`, con `hits:[1.7]` cuando aparece. Mauricio en el badge de la esquina con `narr:'shock'`. |
| 2 | 2.6–4.4 | No arm. No *body*. | **`react`** · `in:'flash'` · `expr:'scream'` · `word:'NO BODY?!'` · sunburst rojo con speed lines. |
| 3 | 4.4–6.6 | Just fingers… *writing* on the wall. | **`scene`** · `in:'zoom'` · Primer plano del yeso: la mano escribe **MENE** letra a letra, con chispas (`sparkles`) y sonido de raspado. `narrator:false`. |
| 4 | 6.6–9.2 | And experts said this king… *never* existed. | **`think`** · `in:'whip'` · Nube con `icon:'crown'` y `text:'KING BELSHAZZAR?'`, tachada con `cross:1.5`. Beats: `think`/`chin` → 1.5 `suspicious`. |
| 5 | 9.2–11.0 | Babylon, *539 BC*. | **`title`** · `lines:['BABYLON', 'DANIEL 5', '539 BC']`: tres banners que golpean uno por uno, y el año queda en amarillo. Subtítulo: `539 BC\|five hundred thirty nine B C`. |
| 6 | 11.0–13.4 | King Belshazzar's feast: *one thousand* guests. | **`scene`** · `in:'slide'` · Belshazzar en el centro con corona levanta una copa (`armR:'up'`, `expr:'haha'`). Detrás, invitados en `dim` brindando. `name:'KING BELSHAZZAR'` y `word:'1,000 GUESTS'`. |
| 7 | 13.4–16.2 | They drink from the *gold cups* of God's temple. | **`map`** · `title:'JERUSALEM → BABYLON'` · Pins JERUSALEM y BABYLON, la flecha de ruta se dibuja y una **copa de oro** viaja por ella (`traveler`). Beats: `talk`/`pointUp` → 2.0 `angry`/`fists`. |
| 8 | 16.2–18.8 | Then… the fingers. His *knees* knock together. | **`scene`** · `in:'flash'` · Corte seco a silencio. Belshazzar con `expr:'ohno'`, `shake`, `sweat`; se le cae la copa (`to` + `ease:'in'` + `rot`). La mano brilla en la pared detrás (`back:true`). `hits:[0.4]`. Badge de Mauricio con `narr:'shock'`. |
| 9 | 18.8–21.8 | *Mene. Mene. Tekel. Upharsin.* | **`title`** · `bg:{type:'wall', color:'#C8A574'}` · `lines:['MENE', 'MENE', 'TEKEL', 'UPHARSIN']`: cada palabra golpea con punch zoom justo cuando se dice. |
| 10 | 21.8–24.2 | Only one man can read it: *Daniel*. | **`scene`** · `in:'iris'` · Daniel, anciano de barba blanca, entra caminando (`to`, `moveAt`) hacia un foco de luz (`glow` + `tint`). `name:'DANIEL'` y `badge:{icon:'book', at:1.2}`. |
| 11 | 24.2–27.6 | You were weighed on the scales… and found *wanting*. | **`nope`** · `claim:'KING BELSHAZZAR'` · `icon:'scales'` · `stamp:'FOUND WANTING!'`: el sello cae en "wanting" y Mauricio mueve el dedo. |
| 12 | 27.6–30.2 | Your kingdom goes to the *Medes and Persians*. | **`versus`** · `in:'whip'` · `a:{label:'BABYLON', icon:'crown', color:'#7048E8'}` contra `b:{label:'MEDES & PERSIANS', icon:'soldier', color:'#C92A2A'}`. |
| 13 | 30.2–32.8 | That same night… Belshazzar was *killed*. | **`scene`** · `in:'blur'` · Fondo `dark`. La corona cae y rueda por el suelo (`to`, `ease:'in'`, `rot`) junto a la copa derramada. `stamp:'THAT SAME NIGHT'`, `tint` oscuro, `narr:'sad'`, golpe seco. |
| 14 | 32.8–34.6 | But here's the *twist*. | **`react`** · `in:'flash'` · `expr:'shock'` · `word:'PLOT TWIST!'`. |
| 15 | 34.6–38.2 | Outside the Bible, his name was nowhere. Critics said: *made up*. | **`nope`** · `claim:'BELSHAZZAR'` · `icon:'crown'` · `stamp:'MADE UP?'` · `stampColor:'#868E96'` (gris). Beats: `suspicious` → `deadpan`. |
| 16 | 38.2–41.4 | Then, in *1854*, clay cylinders from Ur said: | **`year`** · `in:'blur'` · `from:1800, to:1854` · `icon:'cylinder'` · `label:'CLAY CYLINDERS FOUND AT UR'`. Subtítulo: `1854\|eighteen fifty four`. |
| 17 | 41.4–44.4 | "Belshazzar, my *eldest son*." | **`frame`** · `in:'zoom'` · El cilindro en un cuadro en la pared (`icon:'cylinder'`, o la foto real con `img`), con `label:'NABONIDUS CYLINDER'`. Beats: `shock` → `starstruck`. |
| 18 | 44.4–46.2 | Son of King *Nabonidus*! | **`nope`** · La misma tarjeta del plano 15 (`claim:'MADE UP?'`), ahora con `stamp:'REAL!'` y `stampColor:'#2FB344'` (verde). Es el callback del giro. |
| 19 | 46.2–49.4 | His father was away in *Arabia*. Belshazzar ruled for him. | **`map`** · `title:'BABYLON → ARABIA'` · Pins BABYLON y TEMA; la **corona** viaja hacia Arabia por la ruta. Beats: `talk`/`pointLeft` → `smug`/`thumbs`. |
| 20 | 49.4–53.6 | That's why Daniel was offered *third* ruler… | **`board`** · `in:'slide'` · Mauricio de cuerpo entero con el puntero frente a la pizarra: `lines:['WHO RULED BABYLON?', '1. NABONIDUS', '2. BELSHAZZAR', '3. DANIEL']`, con `bigLine:0` y `underline:3`. |
| 21 | 53.6–55.4 | Belshazzar was only *second*. | **`react`** · `expr:'laugh'` · `word:'ONLY #2!'` · sunburst amarillo. |
| 22 | 55.4–63 | Now you tell me: if a hand wrote one sentence about *YOUR* life… what would it say? | **`outro`** · `in:'zoom'` · `question:'If a hand wrote ONE sentence about your life… what would it say?'` · `options:[['LEGEND','#2FB344'], ['FOUND WANTING','#E03131']]` · `cta:'WRITE IT IN THE COMMENTS!'`. |

**Bucle:** el plano 22 termina con la mano brillando en la pared, igual que el plano 1, así que el short conecta consigo mismo al repetirse.

**Sonido** (la plantilla ya pone *whoosh*, *pop* e impacto en cada `in` y cada `hits`): murmullo de banquete y una lira suave en los planos 6–7, cortados en seco en el plano 8 para que el silencio asuste, raspado sobre yeso cuando escribe la mano, un dron grave en los planos 8–13 y un "ding" brillante con el sello REAL!. Sin música en el MP4, como dice la plantilla: añádela luego en la app.

### Piezas nuevas que hay que añadir al kit antes de renderizar

El kit todavía no tiene personajes ni iconos bíblicos. Esto es lo que falta, todo en el mismo estilo (contorno negro y colores planos):

- **`cast.js`:** `belshazzar` (túnica morada y dorada, corona, barba negra), `daniel` (anciano de barba blanca con túnica y manto) y `guest` (invitado con túnica simple, para el fondo).
- **Iconos en `fx.js`:** `hand` (mano pálida que flota, sin brazo, con brillo), `cup` (copa de oro), `scales` (balanza) y `cylinder` (cilindro de barro con escritura cuneiforme).
- **`scene`:** una opción `write` para que un texto aparezca letra a letra, como escrito a mano.
- **Opcional:** el fondo `palace`, de ladrillo azul vidriado con leones como la Puerta de Ishtar, para los planos 6–7.

---

## Fuentes y notas de precisión

- **Daniel 5:** el banquete para mil nobles y las copas de oro y plata del templo de Jerusalén (vv. 1–4). Los dedos escriben sobre el yeso de la pared, frente al candelabro (v. 5), y al rey le chocan las rodillas (v. 6). Se ofrece ser "el tercero en el reino" a quien lo lea (vv. 7, 16 y 29). MENE, MENE, TEKEL, UPHARSIN: contado, pesado y dividido, el reino dado a medos y persas (vv. 25–28). "Esa misma noche fue muerto Belsasar" (v. 30).
- **Mene / Upharsin / Peres:** en la pared pone UPHARSIN ("y divisiones"), y Daniel lo explica con la forma PERES, un juego de palabras con "persas". Por eso el guion dice *Upharsin* en la pared y "Medes and Persians" en la lectura.
- **Los cilindros de Nabonido:** J. E. Taylor encontró cuatro cilindros en los cimientos del zigurat de Ur en 1854. Incluyen una oración por Belsasar como hijo mayor de Nabonido. La palabra exacta ("primogénito" o "hijo mayor") está en parte reconstruida, así que el guion usa *eldest son*, la traducción más común.
- **"Experts said he never existed":** antes de 1854 ninguna fuente fuera de la Biblia daba su nombre, y los historiadores griegos llamaban al último rey Nabonido (Heródoto lo llama Labineto). Por eso algunos críticos del siglo XIX dudaban de que hubiera existido.
- **El segundo al mando:** Nabonido pasó unos diez años en el oasis de Tema (Arabia), y Belsasar gobernó Babilonia como regente, aunque nunca usó el título de rey. Así se explica que pudiera ofrecer solo el tercer puesto.
- **La muerte del rey:** la caída de Babilonia ante los persas es de octubre del 539 a. C. Que Belsasar muriera esa misma noche lo cuenta la Biblia; las fuentes cuneiformes no dicen cómo murió. Por eso el guion lo narra dentro de la historia de Daniel. La historia de Heródoto de los persas entrando por el cauce seco del río queda fuera porque los historiadores la discuten.

Referencias:
- https://www.biblegateway.com/passage/?search=Daniel%205&version=KJV
- https://en.wikipedia.org/wiki/Nabonidus_Cylinder
- https://oracc.museum.upenn.edu/ribo/babylon7/Q005430
- https://en.wikipedia.org/wiki/Belshazzar
- https://en.wikipedia.org/wiki/Fall_of_Babylon
- https://www.livius.org/sources/content/herodotus/cyrus-takes-babylon/

---

## Siguiente paso

1. Genera la voz en ElevenLabs con el bloque en inglés y guárdala aquí como `voice.mp3`.
2. Con la voz, se hace `video.js` con estos 22 planos y las piezas nuevas, se sincronizan los tiempos con `tools/voice.py` y se renderiza a `out/hand-on-the-wall.mp4` (ver `../Mauricio-New-Plantels/README.md`).
