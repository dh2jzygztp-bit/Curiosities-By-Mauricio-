# Toxoplasma (v1): datos para subir

Video para subir: `out/toxoplasma-rat_with_music.mp4` (49,55 s). Lleva voz, efectos y dos canciones: *Sneaky Snitch* hasta que el gato muerde (22,7 s) y *Investigations* desde "The parasite wins" (23,5 s). Las dos son de Kevin MacLeod con licencia CC BY 4.0: **hay que poner el crédito en la descripción** (ya está abajo).

`out/toxoplasma-rat.mp4` es la misma versión sin música, por si prefieres poner una canción dentro de la app de YouTube.

Barra de progreso naranja y amarilla abajo durante todo el video (`progressBar:true`). Después de subirlo, mira en el móvil que la interfaz de YouTube no la tape; si la tapa, se sube con `progressBar:{y:…}` en `video.js`.

Miniatura: `thumbnail_v1.png` es un borrador hecho con el arte del video (la rata con el ojo verde delante de la cara del gato y "ZOMBIE RAT"). Se genera así:

```bash
cd Mauricio-New-Plantels && node tools/thumb.js ../toxoplasma-rat/video.js ../toxoplasma-rat/thumbnail_v1.png tThumb
```

## Título (39 caracteres)

Why this rat walks straight up to a cat

- Abre una pregunta y repite la primera frase del video ("This rat is walking straight toward a cat"): quien hace clic oye en el segundo 0 justo lo que le prometió el título.
- No dice "parásito" ni "Toxoplasma": eso se descubre en el segundo 7,7.

### Descartados

- This parasite might be in your brain: va directo al espectador, pero cuenta el giro antes de empezar.
- The parasite that makes rats love cats: afirma, no pregunta, y revela el final del primer acto.

## Descripción (pegar tal cual, sin hashtags)

Los matices que la voz simplifica van aquí.

Toxoplasma gondii can only reproduce sexually inside a cat's gut, wild or pet. In rats it settles in the brain. In a 2000 study by Berdoy and colleagues, infected rats stopped avoiding the smell of cat urine and some were even drawn to it, while their other fears stayed normal. An infected cat can shed millions of new oocysts in its feces for up to 3 weeks. They survive in soil and water, and runoff carries them to the coast, where Toxoplasma has killed many of California's sea otters. In 2006 California passed a law (AB 2485) requiring cat litter sold there to carry a warning label. Roughly a third of people worldwide carry the parasite (it varies a lot from country to country). Most never notice any symptoms, and what it does to human behavior is still being studied. You don't catch it from petting your cat. Would you notice?

Sources: Berdoy, Webster & Macdonald, Proc. R. Soc. B (2000); CDC, Toxoplasmosis; UC Davis Wildlife Health Center (Shapiro et al.)

Music: "Sneaky Snitch" and "Investigations" by Kevin MacLeod (incompetech.com), licensed under Creative Commons: By Attribution 4.0 (creativecommons.org/licenses/by/4.0/)

## Comentario fijado

Cat owners: did you know this? 👇

## Fuentes

Los enlaces y los datos verificados están en `guion.md` (secciones "Datos verificados y matices" y "Fuentes").
