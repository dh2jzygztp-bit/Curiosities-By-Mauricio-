# Perro → Basilosaurus: datos para subir

**Video para subir: `out/dog-basilosaurus_with_music.mp4`** (48,6 s, con la música del usuario). `out/dog-basilosaurus.mp4` es la misma versión sin música.

## Título (36 caracteres)

What if your dog had to hunt sharks?

- La misma fórmula que el gato y el gecko, los dos que más han subido.
- No escribir "whale" ni "Basilosaurus" en el título ni en la miniatura. El nombre se dice en el segundo 3, pero que era una ballena se guarda hasta el segundo ~39.

## Descripción (pegar tal cual, sin hashtags)

Four problems, four fixes, and your dog ends up as a 60-foot sea monster that really existed: Basilosaurus.

This is a "what if": your dog would not really evolve into one. The colors, the bandana and the fight scenes are artistic.

What is real:
• Basilosaurus lived in the sea roughly 41 to 34 million years ago. The largest species (B. cetoides) was about 17 to 20 meters long.
• "Thirty dogs" compares an average great white shark (about 680 to 1,090 kg) with a 30 kg dog.
• Its bite was at least 16,400 newtons, estimated from a model of the skull. It is one of the strongest ever estimated for a mammal.
• Fish and small sharks, up to about 50 cm long, were found inside the ribs of a Basilosaurus from Mississippi. There is no proof that it hunted great white sharks.
• Its name means "king lizard" because the first bones, described by Richard Harlan in 1834, were thought to belong to a reptile. It was actually a whale.
• Its nostrils were already partway up the snout, but not yet on top of the head like in modern whales.
• Its tiny back legs had real feet and toes, but it could not walk on them.
• The four-legged animal at the end is Pakicetus, one of the earliest known relatives of whales, about 50 million years old. Whales do not come from dogs: their closest living relatives are hippos.

Sources: Snively, Fahlke & Welsh, PLoS ONE (2015); Voss et al., PLoS ONE (2019); Gingerich, Smith & Simons, Science (1990); Swift & Barnes (1996); Encyclopedia of Alabama; Oceana

## Miniatura

`thumbnail.jpg` (1080×1920): "60-FOOT DOG / EATS SHARKS", con la cabeza del Basilosaurus, el tiburón huyendo y el perro normal en el círculo rojo con flecha. 60 pies = 18,3 m, lo que mide la pista de bolos del video.

Al usuario le gustó el primer fotograma del video como miniatura (27 dic). Dos versiones, sin el circulito: `thumbnail_wrong_dog.jpg` (con "WRONG DOG", la recomendada) y `thumbnail_primer_frame.jpg` (sin texto). Escenas `b3ThumbBiteTxt` y `b3ThumbBite`.

```bash
cd Mauricio-New-Plantels && node tools/thumb.js ../dog-basilosaurus/video.js ../dog-basilosaurus/thumbnail.png b3Thumb
```

## Comentario fijado

Which upgrade would you give your dog: limo mode, the propeller, the snorkel or the bear trap? 👇

## Render

```bash
cd Mauricio-New-Plantels && node ../dog-basilosaurus/gen.js && node tools/build.js ../dog-basilosaurus/video.js --name dog-basilosaurus --workers 4 --music ../parakeet-terror-bird/music_user.mp3 --music-vol 0.68
```

El archivo final va a −14 LUFS (`volume` + `alimiter`) y comprimido con `-crf 23` (44 MB).

Música: la canción del usuario (`parakeet-terror-bird/music_user.mp3`), por debajo de la voz. Si pide crédito o licencia, añádelo a la descripción.
