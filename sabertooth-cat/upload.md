# Gato dientes de sable (v1): datos para subir

Video para subir: `out/sabertooth-cat_with_music.mp4` (50,1 s). Lleva voz, efectos y dos canciones:

- *Run Amok* durante los cuatro problemas, hasta "And this isn't made up" (34,0 s).
- *Five Armies* desde "This is Smilodon" (34,2 s).

Las dos son de Kevin MacLeod con licencia CC BY 4.0: **hay que poner el crédito en la descripción** (ya está abajo).

`out/sabertooth-cat.mp4` es la misma versión sin música, por si prefieres poner una canción dentro de la app de YouTube.

Empieza con el sonido nuevo `drop` (silbido que cae y golpe fuerte): el bisonte cae en el salón en el fotograma 0 y aterriza a los 0,75 s, en la pausa después de "cat".

Barra de progreso naranja y amarilla abajo durante todo el video. Después de subirlo, mira en el móvil que la interfaz de YouTube no la tape.

Miniatura: `thumbnail_v1.png` es un borrador con el arte del video: el gato casero asustado, el fantasma verde del dientes de sable detrás y "×60". Se genera así:

```bash
cd Mauricio-New-Plantels && node tools/thumb.js ../sabertooth-cat/video.js ../sabertooth-cat/thumbnail_v1.png sThumb
```

## Título (34 caracteres)

What if your cat had to hunt bison?

- Es la primera frase del video convertida en pregunta ("If your cat had to hunt bison, it would turn into this"): quien hace clic oye en el segundo 0 lo que le prometió el título.
- Habla de *tu* gato, como los ejemplos de @CapaOcultaYT. No dice "Smilodon" ni "dientes de sable": eso se descubre en el segundo 34.

### Descartados

- Your cat, if dinner weighed a ton: más raro y menos claro en una línea.
- Why saber-toothed cats had weak bites: es un buen dato, pero cuenta solo el problema cuatro.

## Descripción (pegar tal cual, sin hashtags)

Los matices que la voz simplifica van aquí.

This is a "what if": your cat would not evolve into Smilodon, and it isn't its ancestor. They are distant cousins in the cat family. Smilodon fatalis, the saber-tooth of Los Angeles, weighed about 160–280 kg, up to roughly 60 times a 4.5 kg house cat. A big bison bull weighs around 900 kg. Its upper arm bones had thicker walls than those of any living cat (Meachen-Samuels & Van Valkenburgh, 2010), which suggests it held prey down with its forelimbs. Its fangs were about 18 cm long (the South American Smilodon populator had even longer ones), and estimates of its gape run from about 110° to 120°, against 65–70° for a lion. Its bite force from the jaw muscles was about a third of a similar-sized lion's (McHenry et al., 2007). Long, flat fangs bend and break easily, so the leading idea is that it pinned prey first and then bit the throat. Isotopes from La Brea point to bison and horses as prey, and another study suggests it also hunted in forests. More than 2,000 Smilodon skulls have come out of the La Brea Tar Pits. Saber teeth evolved independently at least five times in mammals (Janis et al., 2020). The "marsupial" one, Thylacosmilus, was strictly a sparassodont, a close relative of today's marsupials. Look at your cat again.

Sources: Meachen-Samuels & Van Valkenburgh, PLoS ONE (2010); McHenry et al., PNAS (2007); Florida Museum of Natural History, Smilodon fatalis; Janis et al., PeerJ (2020)

Music: "Run Amok" and "Five Armies" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (creativecommons.org/licenses/by/4.0/)

## Comentario fijado

Which problem surprised you most: 1, 2, 3 or 4? 👇

## Fuentes

Los enlaces y los datos verificados están en `guion.md` (secciones "Datos verificados y matices" y "Fuentes").
