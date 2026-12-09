# Caracoles de Miami: miniaturas (Short)

Dos miniaturas verticales (1080×1920) en el estilo de las miniaturas del goldfish, con los modelos del video final (Mauricio inspector, caracol con corazón, frasco).

- `miniatura.png`: "18,000 SNAILS". Un campo verde oscuro con degradado radial (centro más oscuro), un resplandor rojo #D40000 detrás de todo el caracol, y luz roja de borde desde abajo a la izquierda sobre la concha (el resto de la figura en sombra). Caracol de borde a borde: cola contra el borde inferior, dientes a ~8% del borde derecho, antena a 25 px del texto. Sin frasco, sin Mauricio, sin caracoles de fondo.
- `miniatura_75.png`: lo mismo con el caracol al 75% del ancho (810 px) y centrado. El brief pedía 75% y a la vez borde a borde, que no caben juntos; esta es la lectura literal del 75%.
- `miniatura_b.png`: "1 SNAIL? → 18,000!". Es la receta de "3 SECONDS? WRONG!": afirmación tachada y palabra gigante amarilla.

Los modelos viven en la rama `claude/dreamy-rubin-rqi6tn` (`caracoles/chars.js`, `sets.js`, `base.js`). Para regenerar:

1. Copia `thumb_shots.js` y `thumb_video.js` a la carpeta `caracoles/` de esa rama, y aplica `chars_thumb.patch` (añade a `P.snail` las opciones `eyeS`, ojos más grandes, y `heartCol`, color del corazón): `git apply chars_thumb.patch` desde la raíz.
2. Desde `Mauricio-New-Plantels/`: `node tools/stills.js ../caracoles/thumb_video.js out/thumb 0.5 1.5` (0.5 = la A, 1.5 = la B).

Posición del caracol en `sn_thumbA`: `x, y, s, rot` = 600, 1525, 1.94, -0.9 (la de 75%: 596, 1429, 1.72, -0.9, con `hx, hy` = 540, 1223 para el halo). Se pueden probar otros valores sin editar el archivo con `window.SNP = {x, y, s, rot, hx, hy, hr}` (y `window.NOSNAIL = 1` renderiza el fondo sin el caracol, útil para medir su caja).
