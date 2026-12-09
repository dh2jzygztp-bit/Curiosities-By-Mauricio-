# Caracoles de Miami: miniaturas (Short)

Dos miniaturas verticales (1080×1920) en el estilo de las miniaturas del goldfish, con los modelos del video final (Mauricio inspector, caracol con corazón, frasco).

- `miniatura.png`: **la elegida** ("18,000 SNAILS"). Verde claro con degradado radial, el caracol monstruo inclinado hacia arriba llenando el centro (cola abajo a la izquierda, dientes a la derecha), corazón rojo, y un halo rojo concentrado detrás de la cabeza y la concha. Código: `thumb_shots.js` (`x, y, s, rot` = 450, 1600, 1.78, -0.46).
- `miniatura_oscura.png` y `miniatura_oscura_75.png`: rediseño con fondo verde oscuro, resplandor rojo #D40000 detrás de todo el caracol y luz roja de borde desde abajo a la izquierda (la de 75% mide 810 px de ancho). No se eligieron. Código: `thumb_shots_oscura.js` (para renderizarlas, cambia el nombre en `include` de `thumb_video.js`).
- `miniatura_b.png`: "1 SNAIL? → 18,000!". Es la receta de "3 SECONDS? WRONG!": afirmación tachada y palabra gigante amarilla.

Los modelos viven en la rama `claude/dreamy-rubin-rqi6tn` (`caracoles/chars.js`, `sets.js`, `base.js`). Para regenerar:

1. Copia `thumb_shots.js` y `thumb_video.js` a la carpeta `caracoles/` de esa rama, y aplica `chars_thumb.patch` (añade a `P.snail` las opciones `eyeS`, ojos más grandes, y `heartCol`, color del corazón): `git apply chars_thumb.patch` desde la raíz.
2. Desde `Mauricio-New-Plantels/`: `node tools/stills.js ../caracoles/thumb_video.js out/thumb 0.5 1.5` (0.5 = la A, 1.5 = la B).

En `thumb_shots_oscura.js` la posición se puede probar sin editar el archivo con `window.SNP = {x, y, s, rot, hx, hy, hr}` (y `window.NOSNAIL = 1` renderiza el fondo sin el caracol, para medir su caja).
