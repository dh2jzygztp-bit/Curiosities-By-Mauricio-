# Gecko → Allosaurus: datos para subir

**Video para subir: `out/gecko-allosaurus_with_music.mp4`** (49,2 s, con la música del usuario). `out/gecko-allosaurus.mp4` es la misma versión sin música.

## Título (45 caracteres)

What if your gecko had to hunt a stegosaurus?

- Es la primera frase del video convertida en pregunta, igual que el del gato ("What if your cat had to hunt bison?").
- No dice "Allosaurus": el nombre sale a los ~39 s y el final no se adivina. "From gecko to ALLOSAURUS" lo contaría, como pasó con el perico.

## Descripción (pegar tal cual, sin hashtags)

This is a "what if": your gecko would not evolve into an Allosaurus, and geckos are not its relatives. Allosaurus was a large meat-eating dinosaur of the Late Jurassic, about 150 million years ago, and it lived alongside Stegosaurus in what is now the western United States. The "thirty thousand times heavier" is approximate: it compares a leopard gecko with an average adult Allosaurus, whose weight varies a lot between studies. The stegosaurus weight comes from "Sophie", a nearly complete young adult of about 1.6 tonnes, close to a small rhino. Allosaurus had serrated teeth that were replaced roughly every 100 days. Its estimated bite was weak for its size, but its skull was very strong, so some scientists think it struck with its upper jaw like a hatchet; that idea is still debated. Its jaws could probably open wider than those of a T. rex. The tail bone is real: an Allosaurus vertebra from the Cleveland-Lloyd quarry in Utah has a hole that a Stegosaurus tail spike fits, and the bone around it had started to heal. The colors, the crests and the fight scenes are artistic.

Sources: Carpenter et al., The Carnivorous Dinosaurs (2005); Lautenschlager, Royal Society Open Science (2015); Rayfield et al., Nature (2001); D'Emic et al., PLoS ONE (2019); Brassey et al., Biology Letters (2015)

## Miniatura

`thumbnail.jpg` (1080×1920). Mismo estilo que la del periquito: letra Luckiest Guy, cabeza enorme, gecko pequeño en círculo rojo con flecha. Dice "30,000x BIGGER GECKO", como la del gato ("60x BIGGER CAT"), y no nombra al Allosaurus. El 30,000 es de peso, no de largo.

```bash
cd Mauricio-New-Plantels && node tools/thumb.js ../gecko-allosaurus/video.js ../gecko-allosaurus/thumbnail.png a2Thumb
```

## Comentario fijado

Which fix would you give your pet: giant mode, the seesaw, the steak knives or the guillotine? 👇

## Render

```bash
cd Mauricio-New-Plantels && node tools/build.js ../gecko-allosaurus/video.js --name gecko-allosaurus --workers 4 --music ../parakeet-terror-bird/music_user.mp3 --music-vol 0.68
```

Después se lleva a −14 LUFS con `volume` + `alimiter` y se une al video con `-c:v copy`.

Música: la canción del usuario (`parakeet-terror-bird/music_user.mp3`), unos 6 dB por debajo de la voz. Si pide crédito o licencia, añádelo a la descripción.
