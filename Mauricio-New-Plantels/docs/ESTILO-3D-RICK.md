# Estilo "3D Rick" (plantilla `pond`) — guía para todos los videos nuevos

Personajes planos 2D (carteles) dentro de un mundo 3D real, cámara siempre en movimiento, subtítulos de 1–3 palabras, una sola voz.
Nació con *"What happens if you dump your turtle in a pond?"* (`../tortuga-estanque/video.js`, 46,9 s) y es el estilo base para los videos que siguen.
Lee también `../investigacion/lecciones-aprendidas.md` (por qué existen las reglas de abajo).

## 1. Empezar un video
1. Carpeta nueva junto al kit: `../mi-video/` con `video.js` copiado de `videos/_template-3d.js`.
2. Voz: `voice.mp3` + `python3 tools/voice.py voice.mp3 voice_env.js`; los subtítulos (`captions`) con los tiempos reales de cada frase.
3. Vista previa: `player.html?v=../mi-video/video.js` · fotos: `node tools/stills.js ../mi-video/video.js out/st 1.5 7 12`.
4. **Revisión obligatoria antes de renderizar** (ver §5) y luego `node tools/build.js ../mi-video/video.js --workers 4` (≈15 min por 47 s: el agua con reflejo cuesta el doble).

## 2. Escenas y parámetros de una toma
```js
{tpl:'pond', dur:2.5, in:'cut'|'fade', scene:'pond'|'room'|'globe', room:'tv'|'shop', winter:true, snow:1,
 cam:[[t,[x,y,z],[lookx,looky,lookz],fov], ...],        // Catmull-Rom: siempre ≥2 claves, siempre en movimiento
 things:[ ... ], splash:[[t,x,y,z,potencia]], rip:[[t,x,z,amp]],
 punch:[t], shake:[t], sway:1, dof:{...}, bloom, grade:'rgba(...)', vig, sfx:[[t,'splash'|'whoosh'|'hit'|'pop'|'chomp'|'riser'|..., ganancia]]}
```
- **Mundo del estanque:** centro (0,0), orilla z≈12,6, la cámara mira hacia −z. Muelle de madera de x±2,7 y z 9,4–19,6 (superficie y=.14: lo que se apoya ahí lleva `base:.14–.15`). Tronco en (−2.2,−3.2), montículo del nido (−5.2,12.8), invierno (3.5,11.2). Nivel del agua −0.12.
- **Cosas (`things`)** — `t`: `mau`, `cast` (`who`:kid, kid2, rescuer, ranger…), `turtle` (`kind`: slider | painted | baby), `frog`, `tadpole`, `fish`, `eggs`, `jelly`, `coin`, `plate`, `calendar`, `pad`.
  Movimiento: `x,z,y,base,baseTo,s,sTo,sAt,sDur,flip,swim,to:[x,z],at,toDur,lin,arc,spin,tilt,at0,until`. Tortuga: `neck,mouth,chomp,brow,clipY`. `mini:true` = sprite pequeño de relleno (no cuenta como héroe).
- **Transición:** `cut` (por defecto, con asentado de zoom) o `fade` (0,2 s). Nunca mezclar un fundido con una acción en curso.

## 3. Protección automática del encuadre (`pond.js`)
Cada fotograma mide al **héroe** (tortuga no `painted` ni `mini`) y los costados de Mauricio/cast; si una cámara los cortaría, la aleja o la desplaza lo justo.
`fit:false` en una cosa la excluye (solo en macro-ganchos donde el héroe va solo).
Aun así: **la composición se diseña bien**, la protección solo es la red de seguridad.

## 4. Reglas de oro (todas salen de quejas reales)
1. **Héroe siempre entero, nítido, grande y en pantalla** (en casi todas las tomas, aunque sea de fondo). Nada de recortes macro (`z_`) ni cámaras que lo corten.
2. **Transiciones solo al terminar la acción**: caída, salpicadura, mordisco o salto necesitan ≥ 0,85 s de remate visible antes del corte. Corte seco solo en impactos; fundido de 0,2 s en beats tranquilos.
3. **Agua con reflejo, ondas y anillos** (`splash`/`rip` en cada impacto). Aterrizar en agua libre, no sobre un nenúfar.
4. **Entorno frondoso, variado y nítido**; ninguna superficie lisa gris/blanca (invierno = nieve con textura; muelle = madera).
5. **Ancho visible ≈ 0,2 × distancia** (cuadro vertical estrecho): dos sujetos separados 3 m piden ~6 m de cámara → juntar los sujetos antes que alejar.
6. **Tras el muelle** un héroe en el agua a z > 8,6 queda tapado por el borde: ponerlo a z ≤ 7,6 o subir la cámara (y ≥ 1,7).
7. No poner cámaras dentro de arbustos/árboles/terreno (hay zona libre `noGo` detrás del muelle y en el nido); la cámara ya se sube sola sobre el suelo.
8. No dos billboards coplanares (z-fighting); el kit ya los separa un poco hacia la cámara.
9. Gancho: sujeto completo y grande en el cuadro 1, zoom-out violento en < 1,3 s, sin cuadro negro inicial (`noFade:true`).
10. Subtítulos a ~64 % de altura (modo `ricks`): pueden tapar parte del héroe; que el héroe quede por encima o por debajo cuando se pueda.

## 5. Revisión antes de renderizar (≈10 min, evita un re-render de 15)
1. `node tools/review.js ../mi-video/video.js out/rev` → hojas con **inicio / mitad / final de cada toma** (4 tomas por hoja). Mirarlas todas.
2. `node tools/qa.js ../mi-video/video.js 0.2` → debe decir `QA PASS` (solo `hero missing` en el primer cuadro de una toma es aceptable; el terreno/juncos no se detectan: se ven en las hojas).
3. Comparar con los 6 Rick de `../investigacion/referencias/` (ritmo, zoom, cambio de plano por frase).
4. Tras el render: fotogramas a ±0,07 s de **cada** corte del mp4 y en cada acción (caída, mordisco) + `ffmpeg … ebur128` (objetivo ≈ −14 LUFS, pico < −1 dBFS).
5. Copiar kit y video a `animacion-estilo-rick` y subir.

## 6. Qué haríamos mejor la próxima vez
- Tortugas/animales bebé y los planos amplios con el héroe pequeño: dar escala mínima (≥ 12 % del ancho) o acercar la cámara.
- Tomas del nido: el prado liso se ve simple; añadir rocas, flores y juncos fuera de la zona libre.
- Que el QA detecte también terreno/juncos tapando al héroe.

## 7. Novedades del brief de retención (v2 de la tortuga)
Nuevo en el kit (todo en `cast.js`, `mauricio.js`, `pond.js`, `world.js`):
- **Personajes**: `{t:'cast', who:'girl'}` (niña de coletas y vestido rosa; brazos `throw`, `cock`, `cradle`, `hold`) · Mauricio con `cap:true` (gorra roja con "?") y `binos:'neck'|'eyes'` (brazos `scope`, `carry`) · `hold:'turtle'|'box'` (+`holdUntil`, `holdS`, `holdWiggle`, `holdRot`) pone un objeto en la mano del personaje.
- **Props** (things): `arrow` (`at`,`dur` crece), `sign` (`text` con `\n`, `col`, `fg`, `hl`, `bw`,`bh`,`at`), `photo`, `bags`, `box`, `tank`, `zzz`, `food` (`eatAt`), `sparkle`, `calendar`, `coin`, `plate`; `noBlob:true` quita la sombra.
- **Tortuga**: `sil:'#04070a'` (silueta; `silA`,`silTo`,`silAt`,`silDur`), `clipY` + `clipTo/clipAt/clipDur` (sale del barro), `chomp`, `brow`, `mouth`.
- **Toma**: `flash:[[t,dur,color]]` (destello), `big:[[t,dur,'HUGE']]` (palabra gigante roja al centro), `photo:{at,x,y,sc,rot,label}` (foto 2D en pantalla), `tint:'rgba(3,4,8,.95)'` (pantalla oscura).
- **Subtítulos** (`captionStyle:{mode:'ricks', y:1520, size:88, red:['tiny','wrong',...]}`): abajo, blanco con borde negro, palabras clave en rojo; una línea que empieza con `!` es una palabra enorme centrada.
- **Música**: `node tools/build.js ../v/video.js --music ../v/audio/cancion.mp3 --music-start 8 --music-vol 0.16` → `out/NAME_with_music.mp4` (Kevin MacLeod "Sneaky Snitch", CC BY 4.0: poner la atribución en la descripción).
- **Retiming con la voz real**: el `video.js` de la v2 define las anclas `A` (segundos de cada toma). Con el mp3: `python3 tools/voice.py ../v/voice.mp3 ../v/voice_env.js`, ajustar `A` y la lista de `captions` a las frases reales, descomentar `voice`/`env` y renderizar.
- **Plantilla de plan** (50–55 s): ver `investigacion/lecciones-aprendidas.md` §8 (fotograma 0 acción, "Wrong." oscuro, reveal 12–15 s, subtítulos rojos, lo más raro al final, último plano = fotograma 0).

## 9. Retiming con la voz real (receta que funciona, v2 de la tortuga)
1. Guion en `units.txt` (una frase por línea, en orden). `python3 tools/align.py voice.mp3 units.txt align.json` → inicio/fin de cada frase y de cada palabra (silencios + sílabas, sin descargar modelos). Con `--tempo 1.15 --save voice.mp3` acelera la voz (meta 50–55 s).
2. Si una pausa pedida (p. ej. media pausa tras el golpe) sale corta: insertar silencio con ffmpeg (`atrim` + `anullsrc` + `concat`) y volver a alinear.
3. `python3 tools/caps.py align.json --big 4 > caps.txt` → pegar en `captions: [...]` (`--big` = frases de una palabra grande roja `'!Wrong.'`). `python3 tools/voice.py voice.mp3 voice_env.js` → boca.
4. Tabla de anclas `A`: cada toma empieza ~0,08 s antes de su palabra; salpicaduras/golpes caen en la palabra (p. ej. splash en "pond"); ≥ 0,85 s de remate antes del corte; tomas ≤ 1,3 s con efectos cortos.
5. `qa.js` + `review.js` (mirar TODAS las hojas) + stills de lo nuevo; luego render con `--music … --music-vol 0.13`.

## 10. Arranque cerrado, escala de la revelación y miniatura (v2 final de la tortuga)
- **Arranque**: cámara cerrada que sigue al héroe en el aire (`cam` con 6–8 claves en 0–2,3 s, `fov` 46) + empujón (`fov` 38 y cámara hacia el agua) justo en la palabra clave + 3–4 eventos `splash` (potencia 1,1–1,7) + `shake`/`rip`; luego zoom-out hasta el siguiente corte. La niña con `fit:false` para que el auto-encuadre no retroceda por ella.
- **Escala**: `s:1` en un galápago ≈ 1,26 m; visible ≈ 0,43 × distancia de cámara. Revelación ≈ 60 % del ancho → `s≈1.3` a ~6,7 m con el plato (`s≈.75`) entero a su lado.
- **Miniatura**: `tortuga-estanque-v2/thumb_compose.js <carpeta-de-fotogramas> <salida>` (necesita `crowd.jpg`, `coin.jpg`, `baseB.png`, `baseBH.png`); los fotogramas se sacan de `_nocap.js` (video sin subtítulos). Ver lecciones §10.5.
