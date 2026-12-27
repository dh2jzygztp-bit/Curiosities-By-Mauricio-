# Gato → T. rex (27 dic 2026)

**Estado (27 dic): video terminado, listo para subir** (`out/trex-cat_with_music.mp4`; ver `upload.md`). El usuario pidió hacer dinosaurios también, con la receta del gato, y que el T. rex fuera rojo.

**Título:** `What if your cat had to hunt a triceratops?` (una presa concreta, como "bison" y "a stegosaurus"; "dinosaurs" ya lo usó la gallina).

**Receta fija:** la de `../homotherium-cat/guion.md`. Triceratops cayendo del techo desde el fotograma 0, "this" con el fantasma verde, 4 casillas, historia real, bucle. 2D con dibujos nuevos: el gato de `cathunt-art.js` y el T. rex, el triceratops y el Nanotyrannus de `trex2d-art.js`. Escenas en `trex2d-scenes.js` (prefijo `tc`).

## Datos

- **"Two thousand cats" y "fifteen hundred times heavier":** Triceratops 10.000 kg y Tyrannosaurus 7.000 kg, [Museo de Historia Natural de Londres](https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html); un gato, ~4,5 kg (2.200 y 1.550).
- **"Better than a hawk":** campo binocular de hasta 55°, más ancho que el de un halcón actual (Stevens, 2006). Es un modelo hecho con cabezas esculpidas. [Universidad de Oregón](https://ix.cs.uoregon.edu/~kent/paleontology/binocularVision/index.html).
- **"A bite that crushes bone":** 8.500–34.500 N en un estudio y 35.000–57.000 N en otro. [Live Science](https://www.livescience.com/59134-tyrannosaurus-rex-bite-could-pulverize-bones.html). Dientes de hasta 20 cm (mismo museo), como una banana.
- **Brazos pequeños:** brazos cortos y cráneos grandes van juntos en estos dinosaurios, pero no se sabe la causa. [Universidad de California](https://www.universityofcalifornia.edu/news/why-t-rex-has-tiny-arms). Decirlo en la descripción.
- **La historia real:** los "Dueling Dinosaurs" de Montana. En octubre de 2025, un estudio en *Nature* concluyó que el tiranosaurio era un *Nanotyrannus* adulto, de unos 20 años, y no un T. rex joven. [NC State](https://www.eurekalert.org/news-releases/1103512). Algunos expertos no están convencidos del todo ([National Geographic](https://www.nationalgeographic.com/science/article/nanotyrannus-t-rex-dueling-dinosaur-fossil-debate)). El guion dice "buried right next to", no "peleando".
- Para la descripción: en Montana hay un cuerno de Triceratops arrancado de un mordisco de T. rex y curado: ese sobrevivió ([Florida Museum](https://www.floridamuseum.ufl.edu/fossilproject/blog/featured-fossil-triceratops-vs-tyrannosaurus)). Un gato no se convertiría en un T. rex ni es pariente suyo.

## Voz

Liam, ElevenLabs v4: la segunda de las dos tomas (`voice_raw.mp3`, 60,2 s). La primera tiene un ruido en "shrink...". Pausas recortadas y velocidad ×1,10, más un hueco de 0,15 s después de "cat" para el golpe: `voice.mp3`, 50,4 s. Tiempos de cada palabra: `words.json`.
