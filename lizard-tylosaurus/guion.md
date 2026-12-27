# Lagartija → Tylosaurus, el otro "T. rex" (guion escrito el 27 dic 2026)

**Estado:** video terminado el 27 dic (`out/`, título y descripción en `upload.md`). Va después de `../trex-cat/`: el usuario no quiere dos gatos seguidos, y los mamuts (`../homotherium-cat/`) quedan para otro día.

**Título:** `What if your lizard had to hunt a sea monster?` (46 caracteres)

**Por qué este tema:** el gecko, también una lagartija, es nuestro segundo mejor video de esta fórmula (3.387 vistas, 80,3 % se quedaron). El Tylosaurus es un mosasaurio, como el monstruo marino de Jurassic World, y de verdad era un lagarto. El remate empalma con el video del gato: en mayo de 2026 nombraron *Tylosaurus rex* a los más grandes, así que ahora hay dos "T. rex". No es gato, serpiente ni tortuga.

**Receta fija:** la de `../homotherium-cat/guion.md`. Plesiosaurio cayendo del techo desde el fotograma 0 (con una ola que inunda el salón), "this" con el fantasma verde, 4 casillas, historia real, bucle. En los segundos 4 a 7, donde se va la gente, no dejar el dato quieto: el plesiosaurio le tira mordiscos a la lagartija por el salón inundado mientras corre el contador. En "two T-Rexes", el T. rex rojo de `trex2d-art.js` y el Tylosaurus se miran mal. Al final, la lagartija en la bañera con un patito y el fantasma detrás. La mascota: un dragón barbudo, el lagarto más común en las casas.

El texto para ElevenLabs está en `narration.txt` (170 palabras sin contar las etiquetas).

## Voz

El usuario grabó dos tomas (ElevenLabs, Liam). Las dos dicen el guion completo y pronuncian bien "plesiosaur" y "Tylosaurus" (TÁI-lo-SO-rus). Se usó la primera (`voice_raw.mp3`, 58,0 s), que suena más fuerte y se entiende mejor. En `voice.mp3` solo se acortaron las pausas y se aceleró un 6 %, sin quitar palabras: 49,0 s. Hay un hueco de 0,17 s después de "lizard" para que se oiga la caída del monstruo.

## Versión 2 (27 dic): sin lo que solo explica

El video de referencia del usuario dice que se borren las frases que solo explican (`../RETENCION.md`, sección 8). En la versión 1, la historia acaba en el segundo 30 y quedan 19 s de explicación (39 %). La versión 2 quita "Weirder still, in twenty twenty-six, scientists gave the biggest ones their own name: Tylosaurus rex. So now... there are two T-Rexes." (7,5 s): dura 41,6 s y quedan 11,6 s (28 %). El dato pasa al comentario fijado. El resto de la voz es la misma toma, sin tocar.

- `node gen.js --v2` lee `words_v2.json` y escribe `video_v2.js`. Sin `--v2`, sale el `video.js` de siempre.
- El plesiosaurio de la barriga abre un ojo en "still": antes esa parte era un dibujo quieto.

## Cómo se hizo el video

- `gen.js` lee `words.json` (la hora de cada palabra) y escribe `video.js`. Las escenas (`ly…`) están en `../Mauricio-New-Plantels/tylo2d-scenes.js` y los dibujos en `tylo2d-art.js` y `tylo2d-sets.js`.
- La lagartija va siempre naranja hasta la revelación ("This is Tylosaurus"), donde toma los colores finales: lomo negro, barriga crema y manchas naranjas.
- Chistes visuales: el patito de goma, el balancín con lluvia de lagartijas, el pato que la adelanta, "luz roja, luz verde" con el plesiosaurio, el babero, el portero T. rex del Dino Club y los dos carteles de "MY NAME IS T. REX".

## Datos

- **"Five thousand lizards":** un Elasmosaurus de 10 m pesaba unos 2.200 kg, una cifra muy incierta ([A-Z Animals](https://a-z-animals.com/animals/elasmosaurus/)); un dragón barbudo adulto, 300–550 g ([Chewy](https://www.chewy.com/education/reptile-and-amphibian/bearded-dragon/how-big-can-a-bearded-dragon-get)). Con 450 g salen unos 4.900. Decir en la descripción que es aproximado.
- **"As long as a school bus":** el Tylosaurus rex más grande medía unos 13,2 m, 43 pies ([Universidad SMU](https://www.smu.edu/news/research/t-rex-in-the-ocean)).
- **"Paddles" y "a giant fin":** las patas eran aletas y la cola era larga y aplanada como la de un tiburón. La forma exacta de la aleta está en discusión: en otro mosasaurio, *Prognathodon*, se conserva en dos lóbulos (Lindgren, Kaddumi y Polcyn, *Nature Communications*, 2013, [resumen](https://ui.adsabs.harvard.edu/abs/2013NatCo...4.2423L)), pero en Tylosaurus no hay una prueba tan clara ([Scott Hartman](https://scott-hartman.squarespace.com/home/mosasaurs-teaching-the-controversy)). Por eso el guion no dice "como la de un tiburón".
- **"Its back turns black":** la piel fósil de un mosasaurio tenía pigmento oscuro (Lindgren y otros, *Nature*, 2014, [Universidad de Southampton](https://www.southampton.ac.uk/news/2014/01/09-fossil-pigments-reveal-colours-of-ancient-sea-monsters.page)). Que le sirviera para esconderse es una hipótesis, y la muestra es pequeña ([CBS](https://www.cbsnews.com/news/ancient-sea-monsters-were-black-study-finds)).
- **"A second set of teeth on the roof of its mouth":** los mosasaurios tenían una fila extra de dientes en el paladar para sujetar y tragar la presa. [Museo Americano de Historia Natural](https://www.amnh.org/explore/videos/dinosaurs-and-fossils/fossil-mosasaurus-research-video), [Museo Carnegie](https://carnegiemnh.org/jurassic-days-mighty-mosasaur/).
- **"It was a giant lizard":** los mosasaurios son del grupo de los lagartos y las serpientes. Un estudio con escáner los pone cerca de los varanos y no tan cerca de las serpientes ([Universidad de Utrecht](https://www.uu.nl/en/news/new-insights-into-the-evolution-and-paleoecology-of-mosasaurs-most-comprehensive-study-to-date)). Sigue en debate.
- **"In the middle of Kansas":** Charles Sternberg encontró en 1918, en el condado de Logan, un Tylosaurus con un plesiosaurio joven a medio digerir entre las costillas. Está expuesto en el Smithsonian. [Oceans of Kansas](https://oceansofkansas.com/Tylo-prey.html), [Smithsonian Magazine](https://www.smithsonianmag.com/science-nature/two-sea-monsters-for-the-price-of-one-48229988/).
- **"Tylosaurus rex":** Zietlow, Polcyn y Tykoski, *Bulletin of the American Museum of Natural History*, 21 de mayo de 2026. Durante años los más grandes estuvieron en los museos con el nombre de otra especie (*T. proriger*). El ejemplar de referencia se encontró en 1979 cerca de Dallas y está en el Museo Perot; el mayor, "Bunker", está en la Universidad de Kansas. [AMNH](https://www.amnh.org/explore/news-blogs/mosasaur-texas-t-rex), [National Geographic](https://www.nationalgeographic.com/science/article/tylosaurus-rex-mosasaur). El plesiosaurio de la barriga es de un *T. proriger*, no de un *T. rex*: el guion no los mezcla.

## Datos de reserva (descripción o comentario fijado)

- Otro Tylosaurus, de Dakota del Sur, tenía dentro un pez, un *Hesperornis* (un ave buceadora de unos 6 pies) y un mosasaurio más pequeño (Martin y Bjork, 1987, [Oceans of Kansas](https://oceansofkansas.com/Tylo-prey.html)).
- En 1794, las tropas francesas se llevaron de Maastricht el primer cráneo famoso de un mosasaurio. Sigue en París y los holandeses quieren que lo devuelvan ([DutchNews](https://www.dutchnews.nl/2023/12/give-us-back-our-dinosaur-skull-dutch-museum-tells-france/)). La historia de las 600 botellas de vino es casi seguro un adorno: no contarla como cierta.

## Alternativa, por si no convence

`What if your hamster had to hunt a dinosaur?`: en China apareció un mamífero del tamaño de un gato (*Repenomamus*) con los dientes clavados en las costillas de un dinosaurio tres veces más grande, los dos sepultados por un volcán ([CNN](https://www.cnn.com/2023/07/18/world/fossil-discovery-mammal-dinosaur-battle-scn)). El título es más loco, pero el animal final se parece a un tejón: impresiona menos.
