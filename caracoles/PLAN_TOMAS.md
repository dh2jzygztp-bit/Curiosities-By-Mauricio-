# Caracoles: plan de tomas (para aprobar antes de renderizar)

Voz: toma B (`voice_take_b.mp3`), silencios recortados y 1.18× → `voice.mp3`, **54.2 s**.
Tiempos de cada palabra en `words.json`.

## Reglas (copiadas del goldfish)

- 1080×1920, 30 fps, `noBlur: true`, `fade: false` (loop), viñeta .18, grano .03.
- Captions 80 px, palabra clave en rojo, `capY` ≤ 1450 para no tapar caras.
- Música "Sneaky Snitch" (Kevin MacLeod), vol .19, duck .35, attack .15, release .9, sin cortes.
- Pocos efectos de sonido suaves, en segundos desde el inicio de cada toma.
- Mauricio (`mauricio.js` del kit) narra **dentro** de las escenas, nunca en un círculo.
- Fondos llenos y en movimiento: palmeras, hibiscos, flamencos de jardín, aspersor, mariposas, pájaros, nubes, autos de los 60.
- Una marca que identifica al caracol (un corazón rosa en la concha), igual que la mancha de corazón del goldfish.
- Transiciones: ~45 % corte, ~30 % whip, flash e iris en los golpes.

## Comparación de tiempos con el goldfish

| Momento | Goldfish | Caracoles |
|---|---|---|
| Fin de la frase gancho | 2.78 | 2.7 |
| "Happy ending, right?" (cartel THE END) | 4.18 | 3.84 |
| "Wrong." | 5.42 | 4.92 |
| "Something huge…" | 9.30 | 7.80 |
| Revelación ("football" / "banana") | 14.62 | ~15.0 |
| "How?" | 15.48 | 15.56 |
| "buffet" | 21.62 | 18.96 |
| "And it wasn't alone" / "But there is a problem" | 24.42 | 21.80 |
| "And the weirdest twist?" | 42.02 | 38.98 |
| Última palabra | 53.70 | 54.22 |

## Tomas (41, media 1.32 s)

| # | Toma | Seg. | Voz | Qué se ve | Cámara / transición | Sonido |
|---|---|---|---|---|---|---|
| 1 | sn_hook | 0.00–1.25 | "She left one tiny" | Jardín de Miami 1966. La niña ya está a media sacudida del FRASCO en el cuadro 0; el caracol sale disparado girando. | Plano medio → **crash zoom** que sube con el caracol en el aire, líneas de velocidad | whoosh, pop |
| 2 | sn_fly | 1.25–2.95 | "pet snail in her garden." | Plano abierto: el caracol cae en arco y rebota en una hoja de hibisco; puff de tierra en "garden". | Corte, cámara se acerca lento | boing, pop |
| 3 | sn_free | 2.95–3.80 | "Set it free!" | Macro: el caracol se endereza, saca las antenas, sonríe, corazón. | Flash | whoosh, heart |
| 4 | sn_happy | 3.80–4.92 | "Happy ending, right?" | Atardecer dorado: Mauricio (vecino) pulgar arriba, la niña saluda. **Cae el cartel "THE END"**. | Whip | sparkle, pop |
| 5 | sn_wrong | 4.92–5.72 | "Wrong." | Todo se congela en gris, el cartel cae, sello rojo **WRONG.**, a Mauricio se le borra la sonrisa. | Corte | stamp |
| 6 | sn_later | 5.72–6.90 | "Seven years later," | Time-lapse: calendario 1966→1973, el jardín se llena de maleza, la pintura envejece. Cartel "7 YEARS LATER". | Whip | whoosh, twinkle |
| 7 | sn_call | 6.90–7.80 | "her neighbors called me." | Mauricio inspector (gorra y uniforme) contesta un teléfono de disco; pantalla partida con la vecina gritando. | Iris | phone ring, pop |
| 8 | sn_crunch | 7.80–9.00 | "Something huge crunched" | De noche, linterna. Primer plano de la bota que pisa: **CRUNCH**. | Corte, punch zoom en "crunched" | crunch, rumble |
| 9 | sn_boot | 9.00–10.24 | "under my boot." | Ángulo bajo: levanta la bota, mira abajo, sombra enorme. | Whip, zoom lento hacia la sombra | sting |
| 10 | sn_same | 10.24–11.30 | "Same little snail." | Primer plano de la concha: **el mismo corazón rosa**. | Flash | pop |
| 11 | sn_hers | 11.30–12.08 | "Her snail." | El caracol gira las antenas hacia la cámara; es ENORME bajo la linterna. | Corte, push-in | sting |
| 12 | sn_18000 | 12.08–13.90 | "Now eighteen thousand." | Zoom out rápido: la casa y el jardín CUBIERTOS de caracoles; contador sube a **18,000**. | Whip, crash zoom out | boom, ticks |
| 13 | sn_banana | 13.90–15.56 | "Each one as long as a banana." | Mauricio pone un plátano al lado de un caracol: mismo largo; cinta métrica. | Corte, punch en "banana" | pop, ding |
| 14 | sn_how | 15.56–15.98 | "How?" | Mauricio rascándose la cabeza, gran "?" | Corte, punch | pop |
| 15 | sn_miami | 15.98–17.60 | "In Miami, nothing hunts them." | Miami soleada llena (palmeras, autos, playa). Pájaros y ratas pasan de largo del caracol. | Iris | whoosh |
| 16 | sn_nocold | 17.60–18.96 | "No cold, no enemies." | Termómetro al rojo con sol; tarjetas con nieve y depredador tachadas con X roja. | Corte | stamp ×2 |
| 17 | sn_buffet | 18.96–20.22 | "It's an all-you-can-eat buffet." | El jardín como buffet: letrero neón "ALL YOU CAN EAT", el caracol con babero. | Whip | ding |
| 18 | sn_grow | 20.22–21.80 | "And they just keep growing." | El caracol crece junto a la cinta métrica; Mauricio retrocede. | Corte, zoom out | pop ×3 |
| 19 | sn_problem | 21.80–23.00 | "But there is a problem." | Mauricio serio, luz roja de alarma, palabra **PROBLEM**. | Corte, punch zoom | sting |
| 20 | sn_both | 23.00–25.32 | "Every snail is both male and female." | Caracol con los símbolos ♂ y ♀ que se juntan sobre su concha. | Whip | pop, twinkle |
| 21 | sn_eggs | 25.32–27.34 | "One can lay twelve hundred eggs." | Huevos como perlas saliendo en cascada; contador **1,200**. | Corte | pops |
| 22 | sn_again | 27.34–28.54 | "Again and again." | Los montones de huevos se clonan en cuadrícula: pop, pop, pop. | Corte | pop ×3 |
| 23 | sn_eat | 28.54–29.90 | "They eat everything." | Los caracoles devoran el jardín: las plantas desaparecen. | Flash | chomp |
| 24 | sn_walls | 29.90–31.50 | "They gnaw your walls" | Caracoles sobre la pared de estuco de la casa, mordiendo; Mauricio mira horrorizado. | Whip | crunch |
| 25 | sn_dust | 31.50–32.52 | "until the stucco turns to dust." | La pared se desmorona en una nube de polvo; Mauricio tose. | Corte | rumble |
| 26 | sn_brain | 32.52–34.36 | "Some even carry a brain parasite." | Mauricio con las manos en la cabeza, dibujo de cerebro con un gusanito caricaturesco, cartel "DON'T TOUCH". | Corte, zoom lento | sting |
| 27 | sn_war | 34.36–36.14 | "So Florida declared war." | Mapa de Florida, sello **WAR**, inspectores marchando con baldes y pinzas. | Iris | stamp, boom |
| 28 | sn_ten | 36.14–36.94 | "Ten years." | Calendario que pasa 10 hojas. | Corte | whoosh |
| 29 | sn_million | 36.94–38.24 | "One million dollars." | Pila de billetes que crece; contador **$1,000,000**. | Whip | ding |
| 30 | sn_worked | 38.24–38.98 | "And it worked." | Cartel "VICTORY", confeti, Mauricio celebra. | Corte | sparkle |
| 31 | sn_twist | 38.98–40.06 | "And the weirdest twist?" | Mauricio se inclina hacia la cámara, luz baja. | Whip, push-in | whoosh, sting |
| 32 | sn_2011 | 40.06–41.04 | "In twenty eleven," | El año rueda de 1975 a **2011**. | Flash | ticks |
| 33 | sn_back | 41.04–42.12 | "they came back." | Un caracol con corazón rosa asoma detrás de una maceta en un jardín moderno; Mauricio boquiabierto. | Corte, punch | stamp |
| 34 | sn_168k | 42.12–44.28 | "One hundred sixty-eight thousand snails." | Contador hasta **168,000**; enjambre sobre el skyline de Miami. | Corte, zoom out | boom, ticks |
| 35 | sn_23m | 44.28–45.98 | "Twenty-three million dollars." | La torre de billetes de 2011 empequeñece a la pila de $1M. **$23,000,000**. | Whip | ding, boom |
| 36 | sn_last | 45.98–47.30 | "One last thing." | Mauricio levanta un dedo y guiña. | Corte | pop |
| 37 | sn_store | 47.30–49.34 | "A snail can store sperm for two years." | El caracol guarda corazones en una cajita fuerte "SAVED FOR LATER"; calendario de 2 años. Sin nada explícito. | Whip | twinkle, ding |
| 38 | sn_lonely | 49.34–51.88 | "So even one lonely snail can start an invasion." | Un caracol solo en el jardín → corte a un ejército de caracoles marchando con bandera. | Corte, zoom out | boom |
| 39 | sn_asked | 51.88–53.30 | "So if she had asked me, I'd have said," | Vuelta a 1966: Mauricio agachado junto a la niña con el frasco. | Iris | whoosh |
| 40 | sn_jar | 53.30–54.22 | "keep the JAR." | Le devuelve el frasco con el caracol adentro; ella lo abraza; corazones. | Corte | pop, heart |
| 41 | sn_loop | 54.22–54.60 | (sin voz) | La niña levantando el frasco, un instante antes del cuadro 0: el video hace loop. | Corte | — |

## Personajes y escenarios nuevos

- **El caracol** (`P.snail`): cualquier tamaño, expresiones (feliz, wow, masticando, malvado, triste), antenas que se mueven, corazón rosa en la concha.
- **La niña** de 1966 (se reutiliza la del goldfish con ropa de los 60) y su **frasco**.
- **Mauricio**: vecino en 1966, inspector en 1973 (gorra, uniforme, linterna), inspector en 2011.
- **Vecinos**, **inspectores** con baldes y pinzas.
- **Sets:** jardín de Miami 1966 (casa de estuco pastel, palmeras, hibiscos, flamenco de plástico, aspersor), el mismo jardín de noche en 1973 lleno de maleza, oficina con teléfono de disco, macro bajo las hojas, mapa de Florida, Miami 2011, fondo de papel para cifras.
