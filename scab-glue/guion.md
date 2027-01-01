# How Picking A Scab Glued You To Your Bed 😨 (Short en 3D, con Blender)

**Estado:** publicado el 1 ene 2027 a las 00:44 UTC (`gtj52XEm8jo`). Gancho OK (luz 160, contraste 65, movimiento 36), movimiento 17,3 y ningún medio segundo quieto y el transcriptor oye todas las palabras. Segundo de los cinco Shorts en 3D con contorno, el mismo estilo de `../haircut-ears/`.

**Duración: 46 segundos, pedido del usuario** ("lo quiero de 46 segundos"): 150 palabras a la velocidad de voz del corte de pelo (177 palabras = 54,1 s).

**Por qué este tema** (medido el 31 dic): arrancarse una costra es el mejor que hemos medido (14 de 32 pasaron de 10.000). Y la misma semana pegan los videos de algo pegado a la herida: "Why Your Bandage Won't Come Off" 770.000, "Bandage stuck to your child's cut?" 753.000 y "Did your mom rip your bandage off?" 226.000. Ninguno une las dos cosas ni lo cuenta con la cama.

**La historia en una frase:** te arrancas la costra en la cama, tu sangre pasa la noche fabricando pegamento, amaneces con la sábana pegada a la rodilla… y por la noche vuelve a picarte.

**Cambio respecto a la opción que vio el usuario:** le ofrecí salir volando como un globo que se desinfla. Eso no pasa de verdad y la primera pregunta se quedaba sin respuesta. Amanecer pegado a la sábana sí pasa, le pasa a "tú" y el final causa el principio.

## Guion para ElevenLabs

En `narration.txt`. Se comprueba con:

```bash
cd Mauricio-New-Plantels && python3 tools/script.py ../scab-glue/narration.txt --story 21 --seconds 46
```

## Las reglas

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Estás sentado en la cama tirando de la sábana con las dos manos; la sábana no se suelta y el pegamento se estira en hilos hasta la rodilla |
| 2. La primera frase habla de ti y te pasa algo | "You picked your scab... and now you're glued to your bed." |
| 3. Un plano por frase, sin pregunta final | 28 frases cortas; acaba en bucle |
| 4. El tema | Arrancarse una costra: lo hace casi todo el mundo |
| 5. La cadena de preguntas | Nueve (`questions.txt`); la de la picazón se abre en la segunda frase y se responde en la penúltima |
| El inicio más simple | Una persona, un tirón, una cama y una pared lisa |

**El bucle:** te saltas la vaselina porque llegas tarde → vuelve la costra → vuelve a picar → levantas una esquina → "You picked your scab... and now you're glued to your bed."

## Los planos (31, con los tiempos de la voz)

Estilo tranquilo: cada plano sigue su frase con una sola acción, lo principal grande y delante, el fondo con detalles pero quieto. El nombre es el de `scene.py`.

| Segundo | Plano | Frase | Qué pasa en pantalla |
|---|---|---|---|
| 0,0 | `hook` | You picked your scab... and now you're glued to your bed. | Fotograma 0: gritas y tiras de la sábana con las dos manos; entre la sábana y la rodilla se estiran hilos de pegamento. La cámara se mete en los hilos; en "bed" se te escapa y vuelas contra el cabecero |
| 3,4 | `itch` | Last night, your knee itched. | De noche, dando cabezadas; la costra (un personaje con cara) abre los ojos, te hace cosquillas y se ríe |
| 5,2 | `lift` | So you lifted one corner. | Tu uña le levanta la esquina; la costra abre un ojo y se espanta |
| 6,7 | `one` | Just one. | Nos lo juras con un dedo en alto; la costra no te cree |
| 7,5 | `off` | It all came off. | La costra sale volando hacia la cámara |
| 8,8 | `bled` | It bled a little. | Una gota se asoma por el hueco y saluda |
| 9,8 | `asleep` | You fell asleep. | Te subes la sábana y te duermes |
| 11,0 | `awake` | Your blood didn't. | Dos ojos en la oscuridad; clic: la lámpara del casco |
| 12,1 | `stir` | It stayed up all night, … | La gota remueve un caldero mientras vuelan las agujas del reloj |
| 13,4 | `pour` | … making glue to plug the hole. | Vuelca el caldero y el hueco se llena |
| 14,9 | `real` | Real glue. | Un bote de pegamento más grande que ella cae a su lado |
| 16,0 | `lifted` | Surgeons use the same stuff in face-lifts. | Dos toques de pegamento en las sienes (ella los sigue con la mirada), él la aplasta y, ¡zas!, la cara para arriba |
| 18,4 | `holds` | Yours is holding a bed sheet. | Tu pegamento, con cara de pocos amigos, agarrando la sábana |
| 19,9 | `late` | And you're late. | El despertador salta delante de ti y se te ponen los pelos de punta |
| 20,8 | `pull` | So you grab it, and pull... | De lado: tres tirones y los hilos cada vez más largos |
| 22,3 | `stop` | Stop! | Todo se congela; del pegamento sale un piececito con calcetín |
| 23,2 | `eyes` | Something else is stuck in there. | Ojos que se abren en la oscuridad, de dos en dos |
| 24,6 | `snore` | While you snored, … | Roncando bajo la sábana |
| 25,5 | `tiptoe` | … new skin was tiptoeing across the hole. | Las células nuevas cruzan de puntillas, en calcetines, y una pide silencio |
| 27,9 | `stuck` | Now it's glued to the sheet, too. | Cuelgan de la sábana por la cabeza |
| 29,6 | `rip` | Rip it, and you start over. | La sábana se las lleva; el hueco queda vacío y la gota vuelve a ponerse el casco, agotada |
| 31,1 | `soak` | So soak it. | Una jarra de agua tibia encima |
| 31,9 | `soften` | Warm water softens the glue… | Al pegamento se le va el enfado, como en un jacuzzi |
| 33,5 | `free` | … and you're free. | La sábana sale volando |
| 34,3 | `grease` | Now grease it with petroleum jelly. | Un dedo de vaselina sobre la rodilla, y brilla |
| 36,0 | `race` | Skin heals faster without a crust. | Las células patinan por la vaselina y sacan a la costra de un empujón |
| 37,9 | `late2` | But you're late. | El despertador te cae en la cabeza |
| 38,8 | `skip` | You skip that part. | Sales corriendo; el bote se queda en la mesa |
| 39,8 | `back` | Tonight, the crust is back... and it itches. | Tarareas, tan tranquilo; la costra asoma por detrás de la rodilla, se acomoda como un gato y vuelve a las cosquillas |
| 42,4 | `under` | That's your skin healing. | Debajo, el hueco se va cerrando mientras las dos orillas de piel se acercan; se encuentran y se enamoran |
| 43,7 | `again` | So you lift... just one corner... | El dedo se acerca, la esquina se levanta; corte al fotograma 0 |

Poca sangre y de dibujos: gotas redondas con cara, nada de herida realista. **La piel de la rodilla no se estira** (la primera idea del gancho): en 3D no se entendía y parecía otra cosa; lo que se estira es el pegamento.

## Lo que cuentan los demás, y qué hacemos nosotros

Leídos títulos y descripciones de unos 60 videos (las voces no se oyen desde aquí).

| Idea | En el nuestro |
|---|---|
| La costra es un techo o una tapa, la red de hilos, las plaquetas | Fuera: aquí es pegamento |
| La piel nueva se arrastra desde los bordes | Cruza de puntillas mientras roncas, y acaba pegada a la sábana |
| Tejer la piel como un hilo; el edificio en obras | Fuera |
| Lavar, vaselina y venda | Una sola frase, y te la saltas: por eso vuelve la costra |
| El pegamento de la sangre en los estiramientos de cara | No lo dice ninguno |

**Comprobación (31 dic):** ni una frase de 5 palabras seguidas en común; de 4, solo "you picked your scab", que es el tema.

## Los datos y sus fuentes

Leídos en los extractos del buscador, no en las páginas completas.

| Dato | Fuente |
|---|---|
| La sangre fabrica un pegamento de verdad (fibrina) | [Cleveland Clinic](https://my.clevelandclinic.org/health/body/scab), [Mental Floss](https://www.mentalfloss.com/article/58673/what-are-scabs-made) |
| Los cirujanos usan lo mismo en los estiramientos de cara | Ficha de ARTISS, pegamento de fibrina hecho con plasma humano, aprobado para pegar injertos de piel y los colgajos de un estiramiento facial: [FDA](https://www.fda.gov/media/71723/download), [Drugs.com](https://drugs.com/newdrugs/baxter-announces-fda-approval-artiss-fibrin-sealant-face-lift-facial-rhytidectomy-procedures-2854.html) |
| La piel nueva avanza sobre el hueco desde los bordes | [Winter, 1962](https://www.doi.org/10.1038/193293A0) |
| Si arrancas lo que se pegó, te llevas la piel nueva | [Cleveland Clinic](https://my.clevelandclinic.org/health/body/scab), [Atraumatic dressings](https://www.hmpgloballearningnetwork.com/site/wmp/content/atraumatic-dressings) |
| El agua tibia lo ablanda y se suelta | [Alberta Health](https://myhealth.alberta.ca/Health/pages/conditions.aspx?hwid=tp22233spec), [Livestrong](https://www.livestrong.com/article/181535-how-to-remove-gauze-that-sticks-to-wounds/) |
| Con vaselina no se forma costra, y sin costra cura antes | [Academia Americana de Dermatología](https://www.aad.org/public/everyday-care/injured-skin/burns/wound-care-minimize-scars), [Winter, 1962](https://www.doi.org/10.1038/193293A0) |
| La picazón es parte de la curación | [Cleveland Clinic](https://my.clevelandclinic.org/health/body/scab) |

**Cuidado al dibujar y al hablar:** "softens", no "dissolves" (el agua no disuelve la fibrina). La piel nueva también sale de los folículos del pelo; por eso no decimos "only from the edges".

## Cómo se hizo en 3D

- **Voz:** la segunda de las dos tomas (`voice_raw.mp3`), con `python3 tools/take.py ../scab-glue/voice_raw.mp3 ../scab-glue --level 5 --comma .15 --stop .27 --tempo 1.01` y las pausas de `pauses.json`. 46,08 s.
- **Planos:** `scene.py` los 31, uno por nombre, cada uno con un zoom claro en la palabra fuerte; `props.py`, las cosas y los personajes. Los momentos salen de `words.json`. Lo que sirve para otros videos está en el kit: `blender3d/stage.py` (personajes bolita, zoom, tiempos) y `blender3d/cloth.py` (la sábana, calculada como tela de verdad: se dobla, cae y no se atraviesa a sí misma).
- **Montaje:** `gen.js` escribe `video.js` (planos, subtítulos y sonidos).

```bash
cd Mauricio-New-Plantels
python3 blender3d/render.py ../scab-glue/scene.py ../scab-glue/frames --fast
python3 ../scab-glue/scene.py --list --fps 60
node ../scab-glue/gen.js
python3 ../scab-glue/song.py "ES_Hide and Sneak - The Fly Guy Five.wav" /tmp/song_cut.wav
node tools/build.js ../scab-glue/video.js --name scab-glue --best --crf 16 --music /tmp/song_cut.wav --music-vol 0.95 --music-fade 0,0 --out /tmp/scab
```

**Antes de los dibujos definitivos, el video entero en chiquito** (270×480, 15 por segundo, unos 25 minutos): en movimiento aparecieron fallos que no se ven en imágenes sueltas (una cara que se estiraba sin parar, un trozo de boca que se quedaba en el cuello, la costra que faltaba en "Just one").

**Música:** "Hide and Sneak" (The Fly Guy Five, Epidemic Sound), **la misma del corte de pelo y cortada igual** (el usuario, 31 dic: "recordemos usar la misma musica", "inicia con otros tonos, usa epidemic sound lo mismo que hicimos"). **Es de pago: ni la canción ni un video que la lleve se suben al repositorio, que es público.** `song.py` usa los mismos trozos, en el mismo orden, a su velocidad y con el mismo volumen al principio; solo los silencios son de este video:

- Suena desde el primer instante y desde su primera nota. Los primeros 22 segundos son idénticos a los del corte de pelo. Hasta "bed" solo se oyen la voz y la canción, sin ningún efecto.
- Donde tenía que venir el siguiente golpe viene "Stop!" (22,3), y calla hasta los ojos en la oscuridad.
- De puntillas, seis golpes desde 1:03,6, un poco apagados. Donde tocaba el séptimo viene "Rip it".
- Su momento más grande (1:22,7) cae en "and you're free!" (33,5).
- Calla con el despertador, y de noche suena apagada, como de lejos.
- Acaba con los últimos compases antes de que vuelva su tema: al repetirse el video entra el tema, a tiempo.

La primera versión empezaba en 0:56,7 (su entrada más fuerte) e iba un 2 % más rápida para que un golpe cayera en "Stop!". **El usuario lo notó en cuanto oyó los tres primeros segundos.** Cuando un video repite canción, se repite también el corte.

**Miniatura:** `cover` en `scene.py` y las palabras en `cover.js` ("JUST A SCAB", como el "JUST A TRIM" del corte de pelo).
