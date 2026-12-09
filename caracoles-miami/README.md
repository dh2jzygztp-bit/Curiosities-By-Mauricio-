# Caracoles de Miami: miniaturas (Short)

Dos miniaturas verticales (1080×1920) en el estilo de las miniaturas del goldfish, con los modelos del video final (Mauricio inspector, caracol con corazón, frasco).

- `miniatura.png`: "18,000 SNAILS". Un sujeto, un texto, un color de alarma: el caracol monstruo (ojos grandes, boca feroz, corazón rojo) levantado hacia el espectador, llenando el centro del cuadro, con un halo rojo detrás y el texto amarillo arriba. Sin frasco, sin Mauricio, sin caracoles de fondo.
- `miniatura_b.png`: "1 SNAIL? → 18,000!". Es la receta de "3 SECONDS? WRONG!": afirmación tachada y palabra gigante amarilla.

Los modelos viven en la rama `claude/dreamy-rubin-rqi6tn` (`caracoles/chars.js`, `sets.js`, `base.js`). Para regenerar:

1. Copia `thumb_shots.js` y `thumb_video.js` a la carpeta `caracoles/` de esa rama, y aplica `chars_thumb.patch` (añade a `P.snail` las opciones `eyeS`, ojos más grandes, y `heartCol`, color del corazón): `git apply chars_thumb.patch` desde la raíz.
2. Desde `Mauricio-New-Plantels/`: `node tools/stills.js ../caracoles/thumb_video.js out/thumb 0.5 1.5` (0.5 = la A, 1.5 = la B).
