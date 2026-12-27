# Gallina → Quetzalcoatlus: datos para subir

**Video para subir: `out/chicken-quetzalcoatlus.mp4`** (49,3 s, voz y efectos, **sin música**: el usuario añade la canción desde los sonidos de Shorts).

## Título (43 caracteres)

What if your chicken had to hunt dinosaurs?

- La misma fórmula que el gato, el gecko y el perro.
- No escribir "Quetzalcoatlus" en el título. Que no era un dinosaurio es el remate del final: no contarlo en el título ni en la miniatura.

## Descripción (pegar tal cual, sin hashtags)

Four problems, four fixes, and your chicken ends up as tall as a giraffe: Quetzalcoatlus, one of the biggest animals that ever flew.

This is a "what if": your chicken would not really turn into one, and chickens do not come from it. The colors, the red comb, the scarf and the T. rex chase are artistic.

What is real:
• Quetzalcoatlus lived about 68 million years ago, at the end of the age of dinosaurs. Its wings were about 10 to 11 meters (33 to 36 feet) from tip to tip, close to a small plane.
• Standing up, it was about as tall as a giraffe.
• In 1971, Douglas Lawson, a graduate student, found the first bones in Big Bend National Park, Texas. They were long, hollow wing bones.
• It had a long beak with no teeth.
• On the ground it folded its wings and also leaned on its hands.
• A 2021 study says it leaped about 8 feet (2.4 meters) into the air to take off. Scientists still debate whether it pushed off with two legs or four.
• Hunting baby dinosaurs is one idea from a 2008 study, not something proven. Other scientists think it fed near water, like a heron.
• There is no proof that it ever faced a T. rex.
• Pterosaurs like Quetzalcoatlus were not dinosaurs. They were close cousins. Birds are living dinosaurs, so your chicken really is one.

Sources: Lawson, Science (1975); Witton & Naish, PLoS ONE (2008); Padian et al., Journal of Vertebrate Paleontology (2021); National Park Service; The University of Texas at Austin; American Museum of Natural History; Natural History Museum of Utah

## Miniatura

**Recomendada: `thumbnail.jpg`** (1080×1920), "WRONG CHICKEN": la gallina enojada y el T. rex detrás, la misma idea que "WRONG DOG". No enseña al Quetzalcoatlus.

La otra, por si el usuario la prefiere: `thumbnail_quetzalcoatlus.jpg` (el primer fotograma del video con las mismas palabras).

```bash
cd Mauricio-New-Plantels && node tools/thumb.js ../chicken-quetzalcoatlus/video.js ../chicken-quetzalcoatlus/thumbnail.png q3ThumbRex   # o q3ThumbTxt, q3Thumb
```

## Comentario fijado

Which upgrade would you give your chicken: the growth spurt, the hang glider, the four-wheel drive or the chopsticks? 👇

## Música

La pone el usuario en Shorts ("Everything in Its Right Place", Radiohead), con la canción más o menos al 20–25 % para que se entienda la voz. Si no aparece o dura menos que el video, mezclar la de siempre con `--music ../parakeet-terror-bird/music_user.mp3 --music-vol 0.68`.

## Render

```bash
cd Mauricio-New-Plantels && node ../chicken-quetzalcoatlus/gen.js && node tools/build.js ../chicken-quetzalcoatlus/video.js --name chicken-quetzalcoatlus --workers 4
```

El archivo final va a −14 LUFS (`volume=2dB` + `alimiter`) y comprimido con `-crf 23` (41 MB).
