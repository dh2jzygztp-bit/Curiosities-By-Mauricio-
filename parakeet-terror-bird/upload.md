# Periquito → ave del terror: datos para subir

**Video para subir: `out/parakeet-terror-bird_v2_with_music.mp4` (67,2 s), la versión 2D.**

La versión 3D (`out/parakeet-terror-bird_with_music.mp4`) se descartó porque no se entendía. La v2 usa la misma voz, el mismo texto y los mismos tiempos, dibujada en 2D plano como el video del dientes de sable:

- Gancho simple: el periquito cae del cielo entre nubes, aterriza en su roca a los 0,95 s y, en "terror bird", el ave del terror ya formada cae a su lado y lo mira desde arriba. Comprobación: luz 123, contraste 51, movimiento 34 ("Gancho OK"). La tira está en `hook_v2.png`.
- Un solo protagonista por toma. El ave siempre se ve de perfil y entera, o la cámara se acerca a la parte que cambia (cabeza, patas, pie).
- **Las 5 casillas de problemas** arriba, como en el video del dientes de sable. Salen en "Problem one" con los números del 1 al 5 y se van encendiendo en naranja cuando llega cada problema ("Problem one" y luego cada "but"). Reciben un check verde en el apodo de su arreglo (GROWTH SPURT, STILTS, MEAT HOOK, HATCHET, BONE BREAKER), se van en "What if I told you" y vuelven, todas con check, en "fix by fix".
- Cinco problemas y cinco arreglos. Cada arreglo termina con una pausa y el apodo ("…This is its MEAT HOOK"), y el problema siguiente llega enseguida con "but".
- La parte que cambia brilla **naranja** mientras cambia y luego toma el color del ave del terror (marrón, cuello claro, pico gris oscuro). Durante un rato el ave es mitad periquito, mitad ave del terror.
- Contadores: 18 CM en la mano, 2,1 M al crecer, 0 → 50 KM/H corriendo, 70 CM de cabeza, barra al 60 %.
- Rayos X para el cráneo (los huesos se sueldan) y para la pata (los músculos se ponen rojos).
- Animales reconocibles: el dientes de sable es el mismo dibujo del video anterior; también salen un caballo sudamericano (Hippidion), un roedor y una silueta de T. rex.
- La barra de progreso de abajo es más ancha (22 px) y está más arriba. Después de subirlo, mira en el móvil que la interfaz de YouTube no la tape.

Música: la canción que mandó el usuario (`music_user.mp3`, "curiosidad_completa") durante todo el video, desde su segundo 0. Queda unos 6 dB por debajo de la voz y baja un poco más mientras se habla. Mezcla final: −14,2 LUFS, pico −1,6 dBFS. La v2 ya no usa las canciones de Kevin MacLeod, así que su crédito se quitó de la descripción. Si esta canción pide crédito o licencia, añádelo.

`out/parakeet-terror-bird_v2.mp4` es la misma versión sin música, por si prefieres poner una canción dentro de la app de YouTube.

**Miniatura para subir: `thumbnail.jpg`.** Es el diseño del usuario (`thumbnail_es.jpg`, en español) con el texto pasado a inglés: "TERROR BIRD" en amarillo y "YOUR PARAKEET" en blanco, en la fuente Luckiest Guy con contorno oscuro. Se borró el texto original y se rellenó con el cielo de alrededor. El borrador anterior (×12) es `thumbnail_v2.png`.

```bash
cd Mauricio-New-Plantels && node tools/thumb.js ../parakeet-terror-bird/video_v2.js ../parakeet-terror-bird/thumbnail_v2.png t2Thumb
```

## Título (66 caracteres)

What if your parakeet had to survive in prehistoric South America?

- Es la primera frase del video convertida en pregunta: quien hace clic oye en el segundo 0 lo que le prometió el título.
- No dice "terror bird": el nombre llega a los 4 s y el final no se adivina.

## Descripción (pegar tal cual, sin hashtags)

This is a "what if": your parakeet would not evolve into a terror bird, and it isn't its descendant. Terror birds (phorusrhacids) were flightless predators that lived in South America from about 60 million years ago, after the non-avian dinosaurs died out. Their closest living relatives are the seriemas; parrots sit in the same big branch of birds (Australaves), so your parakeet is a distant cousin. Pet parakeets are about 18–24 cm long. The saber-tooth in the video is drawn as a generic saber-toothed cat; the saber-toothed hunter that shared South America with terror birds for most of their history was Thylacosmilus, a relative of marsupials, not a true cat. Kelenken stood about 2 m tall and had the largest skull of any known bird, 71.6 cm long. The 50 km/h top speed comes from a model of Patagornis leg bones (Blanco & Jones, 2005), and the same study estimates that Mesembriornis could kick hard enough to break bones: both are estimates. CT scans of Andalgalornis (Degrange et al., 2010) show a rigid skull, strong up and down but weak sideways, which fits repeated hatchet-like strikes straight down. Titanis walleri was found by Ben Waller and Robert Allen while scuba diving in the Santa Fe River, Florida, in the early 1960s, and was named in 1963 by Pierce Brodkorb after Waller; it lived in Florida and Texas. The saber-tooth running away at the end is dramatized. Look at your parakeet again.

Sources: Blanco & Jones, Proc. R. Soc. B (2005); Degrange et al., PLoS ONE (2010); Florida Museum of Natural History, Titanis walleri; Brodkorb (1963)

## Comentario fijado

Which fix surprised you most: the stilts, the meat hook, the hatchet or the bone breaker? 👇

## Fuentes

Los enlaces y los datos verificados están en `guion.md` (secciones "Datos verificados" y "Fuentes").
