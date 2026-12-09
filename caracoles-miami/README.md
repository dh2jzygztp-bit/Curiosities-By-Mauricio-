# Caracoles de Miami: miniatura (Short)

`miniatura.png` (1080×1920) usa los modelos del video final: Mauricio inspector, el caracol con corazón, la casa rosa y el jardín de noche.

Esos modelos viven en la rama `claude/dreamy-rubin-rqi6tn` (`caracoles/chars.js`, `sets.js`, `base.js`). Para regenerar:

1. Copia `thumb_shots.js` y `thumb_video.js` a la carpeta `caracoles/` de esa rama.
2. Desde `Mauricio-New-Plantels/`: `node tools/stills.js ../caracoles/thumb_video.js out/thumb 0.5`
