# How A Hug Left Your Dog Hanging From Your Lip 😨 (Short en 3D, con Blender)

**Estado (1 ene 2027, 09:30 UTC):** terminado; falta que el usuario lo publique. Tercero de los cinco Shorts en 3D con contorno, el mismo estilo de `../haircut-ears/` y `../scab-glue/`. El usuario lo pidió ("Guion del abrazo"), lo paró un rato para ver cómo iba la costra y lo volvió a pedir en cuanto pasó de 7.000 ("dale si hazlo").

**Título de reserva:** `Why Your Dog Hates Your Hugs 😬`

**Duración:** 46 segundos, como la costra (150 palabras).

**Por qué este tema** (1 ene): esta semana pegan dos cosas por separado. El abrazo: "NEVER Hug Your Dog", 587.000 en 6 días. El gruñido: "Never punish your dog for growling", 654.000 en 6 días, y "NEVER yell at your older dog for growling at the puppy", 217.000 en 8. **De los 82 videos mirados, ninguno junta las dos:** el perro que muerde en el abrazo sin gruñir porque tú le quitaste el gruñido. Es lo mismo que se hizo con la costra (la costra y lo pegado a la herida).

**La historia en una frase:** abrazas a tu perro y te acaba colgado del labio; rebobinamos veinte segundos y te lo había pedido tres veces en su idioma… y la semana pasada, gruñendo.

## Guion para ElevenLabs

En `narration.txt`. Se comprueba con:

```bash
cd Mauricio-New-Plantels && python3 tools/script.py ../dog-hug/narration.txt --story 31 --seconds 46
```

## Las reglas

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Un perro salchicha cuelga de tu labio como una corbata; el labio, estirado como un chicle, y tus brazos todavía en posición de abrazo |
| 2. La primera frase habla de ti y te pasa algo | "You hugged your dog... and now he's hanging from your lip." |
| 3. Un plano por frase, sin pregunta final | 31 frases cortas; acaba en bucle |
| 4. El tema | Abrazar a tu perro: lo hace casi todo el que tiene uno |
| 5. La cadena de preguntas | Once (`questions.txt`); la del gruñido se abre en la segunda frase y se responde en la 24 |
| El inicio más simple | Tú, el perro colgado y una pared lisa |

**"Now you know."** La frase es idea del usuario, para que se acuerden del canal. Va justo cuando se resuelve el misterio y antes de la última escena, no al final: el final tiene que volver a empezar el video. Se repite en los siguientes.

**El bucle:** ya sabes cómo se hace, el perro te pide más caricias, tú entiendes "abrazo" y abres los brazos → "You hugged your dog... and now he's hanging from your lip."

## Los planos (33, con los tiempos de la voz)

Estilo tranquilo: una sola acción por frase, lo principal grande y delante, el fondo quieto, y **un zoom en la palabra fuerte**. El perro es un salchicha: cuerpo largo, patas cortas, orejas grandes. Cuelga, se estira y se balancea mejor que ningún otro, y el del éxito es un corgi.

| Segundo | Nombre en `scene.py` | Frase | Qué pasa en pantalla |
|---|---|---|---|
| 0,00 | `hook` | You hugged your dog... and now he's hanging from your lip. | Fotograma 0: el perro cuelga de tu labio y se balancea. Zoom al labio |
| 3,28 | `growl0` | He didn't even growl. | Desde su lado: dice que no con la cabeza, el labio se mueve con él, y te mira tan tranquilo |
| 4,59 | `rewind` | Rewind twenty seconds. | Todo va hacia atrás: el labio vuelve a su sitio y el perro, a tus brazos |
| 5,86 | `squeeze` | You squeeze him tight. | Lo aprietas como un muñeco de goma: se le saltan los ojos |
| 7,14 | `blink` | He starts blinking. | Parpadea cuatro veces, de frente |
| 8,36 | `excuse` | In dog language, that's "excuse me." | El mismo perro con pajarita, levantando una patita muy educado |
| 10,38 | `ears` | His ears go flat. | Las orejas suben y se aplastan hacia atrás de golpe |
| 11,66 | `beg` | "Please let go." | Patitas juntas, ojos de súplica |
| 12,71 | `away` | He looks the other way. | Te gira la cara; tú, con los labios de beso |
| 13,83 | `letgo` | "LET GO!" | Lo que diría si pudiera: a pleno pulmón, fondo rojo |
| 14,99 | `kiss` | So you turn his face back... and kiss his nose. | Dos dedos le giran el hocico y, ¡muac! |
| 17,59 | `stiff` | He stops moving. | Se queda tieso como una tabla. La canción se calla |
| 19,01 | `aww` | Aww, he loves it! | Mejilla con mejilla, tú con corazones en los ojos |
| 20,29 | `warning` | That was his last warning. | Zoom lento a su cara. Solo un corazón |
| 21,79 | `over` | All that... over a hug? | Tú, sin entender nada |
| 23,36 | `ape` | Well, you're an ape. | Clic: eres un mono con tu mismo tupé |
| 24,50 | `apes` | Apes hug their friends. | Dos monos abrazándose, con palmaditas |
| 25,77 | `arm` | To a dog, an arm over his shoulders | Tu brazo sube y le cae encima |
| 27,62 | `boss` | means "I'm the boss." | Tú, de rey: corona, capa y un pie… sobre nadie |
| 29,02 | `close` | And your lip was the closest thing to his teeth. | De perfil: tus labios dando besos al lado de sus dientes |
| 31,11 | `why` | But why didn't he growl first? | Con el labio hinchado y una tirita, se lo preguntas |
| 32,84 | `did` | He did. | El perro, gruñendo |
| 33,48 | `week` | Last week. | El calendario vuelve del 14 al 7 |
| 34,27 | `shut` | You told him to shut up. | Tú, enfadado, con el dedo en su nariz |
| 35,40 | `zip` | So he did. | El perro se cierra la boca con cremallera |
| 36,21 | `know` | Now you know. | Te tocas la sien con un dedo; el perro asiente |
| 37,08 | `scratch` | So this time, one scratch... and hands off. | Un dedo en alto ("una"), la caricia en el pecho y manos arriba, como en un atraco |
| 39,62 | `bump` | He bumps your hand. | Te levanta la mano con el hocico, dos veces |
| 40,51 | `more` | "More, please." | Lo que diría: con el plato en las patas |
| 41,47 | `point` | Scratches. | Te lanzas a abrazarlo y te para con la pata en la boca |
| 42,31 | `means` | He means scratches. | Se señala el pecho, toc, toc |
| 43,54 | `soft` | But he's so soft... | Le acaricias la cabeza y se te ponen los ojos de corazón; él ya sospecha |
| 44,85 | `arms` | you open your arms... | Tus brazos se abren y acaban en la misma postura del fotograma 0 |

Sin sangre ni herida: el labio es de goma.

## Lo que cuentan los demás, y qué hacemos nosotros

Leídos títulos y descripciones de 82 videos (las voces no se oyen desde aquí).

| Idea | En el nuestro |
|---|---|
| El éxito (587.000): cinco abrazos en un día; bosteza, se lame la nariz, aparta la cara, se pone tieso y por la noche gruñe | Un solo abrazo, rebobinado, y el perro no gruñe: ahí está el misterio |
| Bosteza, se lame los labios, el blanco del ojo | Fuera. Las tres señales más comunes del estudio de 2024: parpadeo, orejas planas, cara hacia otro lado |
| "Se siente atrapado" | Fuera. Un brazo por los hombros es "aquí mando yo" |
| Las 250 fotos y el 81 % | Fuera |
| El gruñido es la alarma de incendios y le quitas las pilas | Fuera. "You told him to shut up. So he did." |
| Tres segundos de caricia y parar; si se apoya en tus piernas, ese es su abrazo | Una frase: una caricia y manos fuera. Y la malinterpretas |

**Comprobación (1 ene):** ninguna frase de cuatro palabras seguidas en común con esos videos, ni con nuestros guiones anteriores.

## Los datos y sus fuentes

Leídos en los extractos del buscador, no en las páginas completas.

| Dato | Fuente |
|---|---|
| Parpadeo (81 %), cara hacia otro lado (68 %), orejas planas (60 %): las señales más comunes en los 80 videos de abrazos más vistos. Dos de cada tres perros dieron un mordisco o lo intentaron | Walsh y otros, Applied Animal Behaviour Science, 2024 ([ficha](https://research.unipd.it/handle/11577/3512184)); cifras en [Hola](https://www.hola.com/us/lifestyle/20250709843315/your-dog-probably-doesnt-like-being-hugged-science-says) y [Kinship](https://www.kinship.com/dog-behavior/dogs-dont-like-being-hugged-study-news) |
| Las señales empiezan unos 20 segundos antes de la mordida | [Scientific Reports, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5940802), 143 videos de mordidas |
| Quedarse quieto es un aviso de mordida | [VCA](https://vcahospitals.com/brentwood/know-your-pet/fear-vs-aggression), [escalera de la agresión](https://www.dvm360.com/view/handout-canine-ladder-aggression) |
| Los simios se abrazan; para un perro, una pata por encima de los hombros suele ser una muestra de rango | [Patricia McConnell](https://www.patriciamcconnell.com/?p=744), especialista en conducta animal; [Live Science](https://www.livescience.com/do-other-animals-hug.html) |
| Más de la mitad de las mordidas en la cara van a la nariz y los labios, casi siempre después de inclinarse sobre el perro o acercarle la cara | [Rezac, 2015](https://read.qxmd.com/read/26598785/human-behavior-preceding-dog-bites-to-the-face) |
| Si castigas el gruñido, el perro deja de avisar | [AKC](https://www.akc.org/expert-advice/training/why-dogs-growl-and-how-to-handle-it/), [Whole Dog Journal](https://www.whole-dog-journal.com/behavior/understand-why-your-dog-growls/) |
| Acariciar un momento, parar y ver si pide más (te busca la mano) | [Preventive Vet](https://www.preventivevet.com/dogs/does-your-dog-want-to-be-petted) |

**Cuidado al dibujar y al hablar:**

- No decir que los perros se regañan mordiéndose el hocico y que por eso va al labio: se buscó y no hay una fuente buena. Va al labio porque lo tenía delante.
- Lo de "I'm the boss" es la lectura de una especialista, no una ley. Algunos perros sí disfrutan los abrazos: decirlo en la descripción.
- Los 80 videos son los más vistos, no una muestra de todos los perros.

## Textos

- **Descripción:** Your dog says "let go" long before he bites. In 80 popular hug videos, two out of three dogs nipped or bit. / One scratch on the chest, then stop: if he nudges your hand, he wants more. Some dogs do like hugs, so let yours choose. And never punish a growl. / Sources: Applied Animal Behaviour Science (2024), Scientific Reports (2018), AKC, VCA
- **Comentario fijado:** be honest, has your dog ever given you the side eye mid hug 😭

## Cómo se hizo en 3D

- **Voz:** las dos tomas del usuario, frase a frase la que mejor se oye (`voice_raw.mp3`), con las pausas de `pauses.json`. 46,17 s.
- **Planos:** `scene.py` los 33, uno por nombre, cada uno con un zoom claro en la palabra fuerte; `props.py`, los lugares y las cosas (el labio que se estira, la cremallera, el calendario, los monos, la corona). Los momentos salen de `words.json`. El perro está en el kit, para otros videos: `blender3d/dog3d.py`.
- **Montaje:** `gen.js` escribe `video.js` (planos, subtítulos y sonidos).

```bash
cd Mauricio-New-Plantels
python3 blender3d/render.py ../dog-hug/scene.py ../dog-hug/frames --fast
python3 ../dog-hug/scene.py --list --fps 60
node ../dog-hug/gen.js
python3 ../dog-hug/song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
node tools/build.js ../dog-hug/video.js --name dog-hug --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0 --out /tmp/hug
```

**Antes de los dibujos definitivos, el video entero en chiquito** (360×640, 15 por segundo, 7 minutos). En movimiento salieron fallos que no se ven en imágenes sueltas:

- El gruñido no se veía: se mira desde su lado, para que se vean los dientes.
- Los parpadeos parecían ojos cerrados: cerrado .03 s y abierto el doble.
- El beso no se entendía: los labios salen hacia él y se ve su cara entera.
- El calendario enseñaba dos números a la vez.
- El perro visto de espaldas era una bola marrón: le cuelgan las orejas.
- "He means scratches" se quedaba quieto: asiente dos veces señalándose el pecho.

**Y ya montado, el comprobador de ritmo todavía encontró tres arranques casi quietos** ("So this time…", "To a dog…", "In dog language…"): la cámara esperaba a la palabra fuerte. Ahora se acerca despacio desde la primera imagen (`creep`, en `stage.py`) y el zoom fuerte sigue cayendo en su palabra. Solo se volvieron a dibujar esas 263 imágenes (`redo.py`, 15 minutos).

**Comprobaciones del video final:** gancho OK (luz 138, contraste 53, movimiento 36); movimiento medio 14,8 y ningún medio segundo quieto en las 23 frases; −14,0 LUFS, pico −1,5 dBFS; se oyen las 150 palabras con la canción puesta; los primeros 17,7 segundos de música, idénticos a los del corte de pelo; la copia del repositorio (`out/dog-hug.mp4`) no lleva la canción.

**Música:** "Hide and Sneak" (The Fly Guy Five, Epidemic Sound), **cortada igual que en el corte de pelo y la costra** (`song.py`): los primeros 17,7 segundos son idénticos. **Es de pago: ni la canción ni un video que la lleve se suben al repositorio, que es público.**

- Suena desde el primer instante y desde su primera nota. Los primeros tres segundos son solo la voz y la canción.
- Se calla cuando el perro se queda tieso ("He stops moving"): es su último aviso.
- Su gruñido ("He did") la corta, y la semana pasada se cuenta en silencio.
- Su momento más grande (1:22,7) cae en "one scratch". Cuando te para la patita ("Scratches. He means scratches"), calla otra vez.
- Acaba con los últimos compases antes de que vuelva su tema: al repetirse el video entra el tema, a tiempo.

**Miniatura:** `cover` en `scene.py` y las palabras en `cover.js` ("JUST A HUG", como "JUST A TRIM" y "JUST A SCAB").
