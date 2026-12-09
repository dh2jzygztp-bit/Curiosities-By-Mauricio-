# Caracoles de Miami: miniaturas (Short)

Dos miniaturas verticales (1080×1920) en el estilo de las miniaturas del goldfish, con los modelos del video final (Mauricio inspector, caracol con corazón, frasco).

- `miniatura.png`: "18,000 SNAILS". Un sujeto, un texto, un color de alarma: el caracol monstruo (ojos grandes, boca feroz, corazón rojo) levantado hacia el espectador, con la cola a ~10% del borde izquierdo, los dientes a ~7,5% del derecho y la antena a 20 px del texto. Halo rojo saturado y concentrado detrás de la boca, y una sombra rojo oscuro en el borde inferior. Sin frasco, sin Mauricio, sin caracoles de fondo.
- `miniatura_b.png`: "1 SNAIL? → 18,000!". Es la receta de "3 SECONDS? WRONG!": afirmación tachada y palabra gigante amarilla.

Los modelos viven en la rama `claude/dreamy-rubin-rqi6tn` (`caracoles/chars.js`, `sets.js`, `base.js`). Para regenerar:

1. Copia `thumb_shots.js` y `thumb_video.js` a la carpeta `caracoles/` de esa rama, y aplica `chars_thumb.patch` (añade a `P.snail` las opciones `eyeS`, ojos más grandes, y `heartCol`, color del corazón): `git apply chars_thumb.patch` desde la raíz.
2. Desde `Mauricio-New-Plantels/`: `node tools/stills.js ../caracoles/thumb_video.js out/thumb 0.5 1.5` (0.5 = la A, 1.5 = la B).

Posición del caracol en `sn_thumbA`: `x, y, s, rot` = 566, 1460, 1.77, -0.75. Se pueden probar otros valores sin editar el archivo con `window.SNP = {x, y, s, rot}` (y `window.NOSNAIL = 1` renderiza el fondo sin el caracol, útil para medir su caja).
