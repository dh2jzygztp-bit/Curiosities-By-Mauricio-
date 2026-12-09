# Caracoles de Miami: miniaturas (Short)

Dos miniaturas verticales (1080×1920) en el estilo de las miniaturas del goldfish, con los modelos del video final (Mauricio inspector, caracol con corazón, frasco).

- `miniatura.png`: "18,000 SNAILS". Fondo verde liso con degradado radial y nada más: el caracol gigante (ojos grandes, boca feroz con dientes grandes), un solo segundo foco (el frasco con el caracol chiquito y una flecha roja) y el texto. Sin Mauricio, sin caracoles de fondo. Es la receta de "MONSTER FISH", limpiada.
- `miniatura_b.png`: "1 SNAIL? → 18,000!". Es la receta de "3 SECONDS? WRONG!": afirmación tachada y palabra gigante amarilla.

Los modelos viven en la rama `claude/dreamy-rubin-rqi6tn` (`caracoles/chars.js`, `sets.js`, `base.js`). Para regenerar:

1. Copia `thumb_shots.js` y `thumb_video.js` a la carpeta `caracoles/` de esa rama, y aplica `chars_eyeS.patch` (añade la opción `eyeS` para agrandar los ojos del caracol): `git apply chars_eyeS.patch` desde la raíz.
2. Desde `Mauricio-New-Plantels/`: `node tools/stills.js ../caracoles/thumb_video.js out/thumb 0.5 1.5` (0.5 = la A, 1.5 = la B).
