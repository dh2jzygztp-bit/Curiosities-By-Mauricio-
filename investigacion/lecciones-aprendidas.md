# Lecciones aprendidas (errores reales de "¿Qué pasa si sueltas tu tortuga en un estanque?")

Estas reglas salen de quejas reales del dueño del canal. **Se leen y se comprueban ANTES de renderizar cualquier video nuevo.**
Cada regla tiene su comprobación; si no se puede comprobar, no se da por cumplida.

## 1. El protagonista (la tortuga / el objeto principal) manda
- **Siempre entero en pantalla, nítido y nunca cortado**: ni por el borde del cuadro, ni por un macro-zoom (`z_`, recortes), ni por una transición.
  - Prohibido recortar al héroe con zooms macro: si se quiere detalle, se acerca la CÁMARA hasta que quepa entero, no se recorta el sprite.
  - Excepción única: el entierro en el barro (`clipY`) — aun así el caparazón entero debe verse.
- **El héroe sale en casi todas las tomas** (en segundo plano si el foco es otro: Mauricio, la TV, el globo). Una toma sin héroe necesita razón.
- **Comprobación obligatoria:** `node tools/qa.js ../carpeta/video.js 0.1` → debe terminar en `QA PASS`. Después, mirar fotogramas reales en cada toma (inicio / mitad / final).
- El gancho (primeros 2 s) enseña el sujeto **completo y grande**, no una parte (nada de solo la cara).

## 2. Transiciones: solo cuando la acción terminó
- **Nunca cortar ni fundir durante una acción** (caída al agua, salpicadura, mordisco, salto). Regla de oro: **≥ 0,85 s** de remate visible (salpicadura + héroe nadando) antes de cambiar de toma.
- Ninguna acción clave en ±0,15 s del borde de una toma.
- Cortes secos solo en golpes de impacto; **fundidos cortos (≈0,2 s)** en cambios de escena o beats tranquilos. No encadenar muchos cortes seguidos sobre el mismo sujeto: cansa y "quema" al espectador.
- Cambio de frase = cambio de toma, pero el cambio debe esperar a que acabe el movimiento principal.

## 3. Agua
- **Nunca plana ni "de plástico"**: reflejo plano del entorno + ondas de varias frecuencias + fresnel + brillos del sol + anillos de ondas en cada salpicadura (`splash` / `rip`).
- Probar el agua con un still a contraluz y otro de cerca antes de renderizar.

## 4. Entorno (estanque y alrededores)
- **Frondoso y variado**: varias especies de árboles (frondosos, pinos, sauces, abedules), arbustos con bayas, juncos, nenúfares, flores, hierba, rocas, tronco con corteza. Nada de suelos vacíos.
- **Nítido y reconocible**: texturas con mipmaps y anisotropía, sprites en alta resolución (héroe 1600×2000), poca niebla/bloom/viñeta que ablande la imagen, fondo sin blur excesivo (`dof` bajo o nulo cuando haya un héroe a la vista).
- **Nada de superficies planas grises/blancas** (el "mantel / alfombra" fue un error): los objetos se apoyan en materiales reconocibles (el muelle de madera con tablones).
- Ningún billboard coplanar con otro (z-fighting = "rayado"): separar con un pequeño offset hacia la cámara.

## 5. Claridad de la historia
- Cada plano debe entenderse en < 1 s sin leer el guion: renacuajos/rana/huevos grandes y limpios, contraste claro con el fondo.
- Los objetos pequeños (moneda, plato, huevos) se encuadran enteros y a buen tamaño.

## 6. Proceso
1. Cambios de plantilla → 5–8 stills en tiempos críticos → ver reflejo/agua/follaje.
2. `qa.js` → corregir hasta PASS.
3. Contact sheet de todas las tomas (inicio/mitad/final) → revisar a ojo cada toma.
4. Comparar con los 6 videos de Rick (`investigacion/referencias`).
5. **Solo entonces** renderizar completo (en segundo plano), revisar el mp4 final (stills en los bordes de toma y en los t de las acciones: ~7 s en este video), volumen/loudness.
6. Commit y push al repo del proyecto **y** al de `animacion-estilo-rick`.
7. Si el dueño no pidió re-render de un video terminado, no se renderiza (CLAUDE.md).

## 7. Cómo lo resuelve la plantilla ahora (pond.js) — no hay que volver a hacerlo a mano
- **Encuadre protegido (`hero-safe framing`)**: en cada fotograma `pond.js` mide el héroe (tortuga no pintada y no `mini`) y los costados de Mauricio/cast. Si una cámara los cortaría, la cámara se aleja/desplaza lo justo (continuo, se lee como movimiento de cámara). Se desactiva por objeto con `fit:false` (solo en macro-ganchos donde el héroe va solo).
- **QA automático**: `node tools/qa.js ../carpeta/video.js 0.2` → `QA PASS` o lista de fotogramas con héroe fuera de cuadro / tapado por el escenario. Solo detecta ocultación por muelle/árboles/arbustos; el terreno y los juncos hay que mirarlos en los stills.
- **Cámara nunca bajo el terreno** (se sube sola a `altura del suelo + .5`), y hay una **zona libre de arbustos/flores/pasto** detrás del muelle, en el muelle y en el banco del nido (`noGo`), para que ninguna cámara quede metida en un arbusto.
- **Muelle largo** (z 9.4–19.6): las tomas bajas detrás de Mauricio ven madera, no un prado vacío. Un héroe en el agua pegado al borde del muelle queda TAPADO por el muelle: ponerlo a z ≤ 7,6 o subir la cámara (y ≥ 1,7).
- **Composición**: el encuadre vertical es estrecho (el ancho visible ≈ 0,2·distancia). Dos sujetos separados 3 m exigen ~6 m de cámara. Juntar los sujetos antes que alejar la cámara.
- **Aterrizaje del lanzamiento**: no caer sobre un nenúfar grande (queda "flotando"); elegir agua libre y dejar ≥ 0,95 s de remate (salpicadura + nado) antes de cortar.
- **Invierno**: el suelo nunca es una losa gris lisa → textura de nieve con motas; sin flores ni pasto verde tapando al héroe.
- **Flujo recomendado**: stills de inicio/mitad/final de cada toma en hojas de contacto (4 tomas × 3 fotos) → corregir → `qa.js` → render.

## 8. Brief de retención (v2 de la tortuga) — qué hace que un Short pase del grupo de prueba
Datos del canal: solo pasan de ~1.000 vistas los videos con **> 80 % de retención media**; los de 50–55 s retienen más que los de 63–76 s; el corte rápido no importa (menos cortes, más claros).
- **Fotograma 0 = acción**: el gancho es la acción ya empezada (la niña lanza la tortuga, el zoom sigue a la tortuga, salpicadura justo en la palabra "pond"). **UNA sola toma, sin cortes en los primeros 3 s, nunca un fotograma negro** (`noFade:true`).
- **"Wrong." = golpe**: corte duro a pantalla oscura + `hit`/`boom` + destello blanco de 0,14 s + media pausa de silencio (tomas de 1,3 s con `tint` oscuro, nada más).
- **Plano REVEAL a los 12–15 s** (el más importante): el gigante en colores + palabra enorme **HUGE** al centro + foto "HERS" (`photo`, 2D en pantalla) y, en la toma siguiente, la cámara sube y se abre: el estanque lleno de tortugas (`crowd`, 40 `mini`). Corte **en el golpe** (zoom `punch` + `hit`).
- **Primera persona**: Mauricio vuelve años después (gorra + prismáticos). La niña que la suelta es otro personaje (`girl`). Nada de narrar en tercera persona.
- **Subtítulos abajo** (y 1520, entre 1450 y 1600), blanco con borde negro, **palabra clave en rojo** (`captionStyle.red`). El héroe debe quedar por encima de y ≈ 75 % del cuadro para que el subtítulo no lo tape.
- **Lo más raro va al final** (el invierno / enterrada en el barro a los ~42 s) y **el último plano = el fotograma 0** (misma cámara, la niña con el brazo atrás y la tortuga en la mano) para que el Short haga bucle.
- **Pregunta del gancho respondida después de 15 s**; héroe casi siempre en pantalla; **un video por día**; a las 24 h revisar si > 80 %: si no, anotar qué falló.

### Errores técnicos de esta ronda (para no repetirlos)
- **La cámara que "sigue" al héroe NO puede pasar pegada a otro personaje** (su cara llenó la pantalla). Si el héroe vuela 5 m, poner la cámara DELANTE (sobre el agua, mirando al muelle): el héroe vuela hacia el lente y el personaje queda atrás.
- **Escala real de los props**: 1000 unidades de dibujo = 1,6 m · `s`. Una moneda con `s:.17` mide 7 cm (invisible). Monedas/platos/flechas `s .4–.6`; el ancho visible ≈ 0,43 × distancia de cámara → **todo el conjunto de una toma tiene que caber en ese ancho** (el ajuste automático solo protege al héroe, no a carteles/calendarios/niños).
- **Primer fotograma de cada worker**: los sprites nuevos se crean en ese fotograma y salía un "agujero" oscuro (blob+anillo). Solución ya integrada: `window.warmUp()` (build/stills/review/qa) renderiza una vez la mitad de cada toma antes de empezar.
- **Texto de carteles**: no fijar `size` si la línea es larga (se sale del cartel) → autoajuste por la línea más larga.
- **Plano de primavera / animal enterrado**: añadir su zona a `noGo` (el pasto/las flores de primer plano lo tapan).
- **Objetos en la mano** (tortuga, caja): callback `hold` del personaje (`hold:'turtle'|'box'`, `holdUntil`), así se mueve con el brazo; el objeto que sale volando es otro sprite con `until` igual al instante del lanzamiento.
- **Siluetas** (`sil:'#04070a'`, `silA/silTo`) para "algo enorme sale del tronco" sin cara; **`clipTo`** hace que una tortuga salga del barro.
- La foto "HERS" y las palabras enormes (`photo`, `big`) son **superposiciones 2D de pantalla**: siempre se ven, sin depender de la cámara 3D.

## 9. Correcciones del usuario sobre el borrador v2 (tortuga) — aplican a TODOS los videos nuevos
1. **La revelación debe SENTIRSE enorme.** Un "gigante" sin nada al lado se ve del mismo tamaño que las demás. Siempre poner un **objeto de comparación pegado** (plato, niña, moneda) y las tortugas nativas pequeñas visibles junto a la gigante (`nat` s .3–.4 vs `big` s 1.9, plato s 1.0 a su lado, todo DENTRO del encuadre). Escena siguiente ("no estaba sola"): **~2,5 s**, la cámara sube y se abre, **tortugas grandes en primer plano** (`fore`, con `fit:false`), golpe grave (`boom`+`hit`) al llegar y luego la cámara se queda **quieta** ≥ 0,9 s (la pausa de medio segundo la da la voz con `[pause]`). Un plano de estanque lleno con tortugas diminutas NO sirve.
2. **El "yo" debe verse en pantalla.** Si la voz dice "I went back…", Mauricio (gorra naranja = la misma del rescate) sale desde el primer fotograma de esa frase, **en el mismo muelle del primer plano**. Para que mire AL AGUA hay que poner la cámara del lado del agua mirando al muelle (el sprite siempre mira a la cámara). Con binoculares y, al final, bajándolos y señalando/asombrado ("algo grande se acerca" = anillos en el agua).
3. **"Wrong." (el giro) tiene que notarse**: corte duro a un plano **oscuro y rojizo** (`tint` ~.8 + `grade` rojo + `vig` .9), `hit`+`boom`, la palabra **grande y roja** (`'!Wrong.'` en captions) y **media pausa con la cámara quieta**. Nunca dejar el plano siguiente igual de claro que el anterior.
4. **Bucle perfecto**: el último plano es EXACTAMENTE el fotograma 0 (misma cámara, misma pose, el mismo objeto en el aire en la misma posición: con `at:99` el objeto volador se queda en su punto de partida). Un plano "parecido" no basta.
5. **Subtítulos sincronizados con la voz real, palabra a palabra**, no por frases estimadas. Sin reconocedor de voz instalable en la nube se usa `tools/align.py` (silencios + sílabas, DP) y `tools/caps.py` (trozos de 1–3 palabras con tiempos reales). Meta 50–55 s: si la voz sale larga (60 s) se acelera con `atempo` ×1,15 y se corrige la pausa que haga falta insertando silencio (`ffmpeg … atrim + anullsrc + concat`).
6. **Lista previa a subir** (usuario): revelación con objeto de comparación y estanque lleno ~2,5 s · Mauricio visible al decir "I went back" · "Wrong." con oscurecimiento, golpe y pausa · último plano = primer plano · subtítulos sincronizados con la voz real · 50–55 s · a las 24 h ¿> 80 % medio visto? si no, anotar qué falló.

### Errores técnicos de esta ronda
- **El auto-encuadre trata como "héroe" CUALQUIER tortuga que no sea `mini` ni `painted`**: 8 tortugas grandes de primer plano hicieron retroceder la cámara y encuadrar árboles. Solución: `fit:false` en las de relleno.
- Una cámara de arranque en la orilla (z > 5) ve arbustos/árboles de frente: mantener los arranques sobre el agua (z ≤ 4,6 en el estanque).
- El cruce (`in:'fade'`) empieza ~0,05 s ANTES del corte: el QA marca "héroe ausente" en la muestra anterior al corte; mover el corte unas centésimas o dejar la muestra limpia.
- Tomas con tiempo ≤ 1,3 s: acortar los efectos internos (calendario, pops) para que terminen antes del corte.
- Una moneda/objeto fuera de ±0,43·distancia/2 queda recortado por el borde: ensanchar la cámara, no mover la historia.


## 10. Cambios finales de la v2 (con voz real) + miniatura — aplican a TODOS los videos nuevos
1. **Arranque cerrado, no un paneo lejano.** Fotograma 0 = la tortuga YA en el aire y grande (~35–40 % del ancho) con la niña detrás; la cámara la **sigue** al subir y caer (un solo plano, sin cortes en 0–3 s). En la palabra clave ("pond") empujón de zoom ~15–20 % hacia el agua + splash grande (varios eventos `splash` con potencia media dibujan una columna visible; uno solo se ve chico) y después se abre despacio (zoom out) hasta la siguiente frase. El splash lleva `shake` + `rip` y se retiene el plano ≥ 0,85 s después.
2. **Escala real**: un galápago `s:1` mide ≈ 1,26 m de ancho (puntos del héroe 170–960 de 1000 unidades × 1,6 m). Para que la revelación llene ~60 % de la pantalla: `s ≈ 1,3` con la cámara a ~6,7 m y el plato (`s ≈ .75`) pegado y entero. `s 1.7–2.2` llenaba 75 % y recortaba el plato; además el auto-encuadre del héroe esconde el cambio (retrocede la cámara) — medir con una foto antes de renderizar.
3. **Comprobación con audífonos = números, no oído.** Desde la nube no se oye: se miden con `mix.py` (mismas fórmulas) las ventanas clave: (a) subtítulo "Wrong." = inicio de la palabra en `align.json` (±0,03 s); (b) el `big` HUGE cae ≤ 0,1 s antes de "Same turtle"; (c) hueco de voz tras "Wrong." (≈0,47 s) y tras "alone." (≈0,56 s) y el nivel TOTAL dentro del hueco; (d) música y efectos **en la banda de la voz (300–3400 Hz)** frente a la voz en tienda e invierno (música ≥ 28 dB y efectos ≥ 11 dB por debajo). Los golpes (`hit/boom`) son graves: en banda de voz quedan ≥ 22 dB bajo la voz aunque midan lo mismo en RMS total. Lo que NO se puede afirmar: que "suena bien". Siempre pedir al usuario la confirmación por oído.
4. **El hueco "audible" no es silencio total**: tras un golpe el `boom` tarda ~0,4 s en bajar ~8 dB; si el hueco de voz es de ≤ 0,6 s, el golpe lo ocupa. Si molesta, bajar la ganancia del `boom` de ese instante (solo audio: se vuelve a mezclar y mux, no hay que re-renderizar el video).
5. **Miniatura = fotogramas REALES del video**, nunca tortugas dibujadas aparte (el estilo no combina y se ve feo). Receta: `_nocap.js` (el mismo video con `captions: []`) → `tools/stills.js` de los instantes (estanque lleno ≈ 15,0 s, moneda ≈ 16,7 s) → `thumb_compose.js` (Playwright + canvas): fondo = el mismo fotograma desenfocado/oscurecido + viñeta verde + brillo naranja; **Anton** `#FFD21F` con contorno negro ~25 px a casi todo el ancho (TURTLE arriba / INVASION debajo, sin más texto); panel grande DESPUÉS + panel pequeño ANTES inclinado, ambos con marco blanco + contorno negro + sombra; flecha roja `#E5252A` con borde negro del ANTES al DESPUÉS; Mauricio del kit (`MAU.mauBust`, `expr:'shock'`, `pose:'cheeks'`, `cap:true`) con borde blanco abajo a la derecha **sin tapar caras de tortuga**. Versión B = una tortuga gigante enojada (render del mismo mundo 3D, `_thumbB_base.js`) con el estanque lleno detrás y la moneda en una esquina. Mirar siempre a tamaño de feed (~340 px de alto): texto y flecha deben leerse. Vertical 1080×1920 y horizontal 1280×720 con la misma composición; en horizontal el texto va a la izquierda y el panel grande a la derecha **sin pisar el texto** (ancho del texto ≈ 545 px si el panel empieza en x ≈ 645).
6. **Subida (acción del usuario, no hay acceso a YouTube desde aquí)**: título "What Happens If You Dump Your TURTLE in a Pond?"; un solo video ese día; borrar el anterior (2 vistas); a las 24 h revisar % medio visto y CTR (meta > 80 %).
7. **Retoques del usuario a la miniatura (ronda 2) — valen para toda miniatura**: (a) el panel ANTES debe ser ~30 % más grande y el recorte **muy cerrado** (moneda + tortuga llenan casi todo el cuadro): a tamaño de feed el panel chico se pierde; (b) **la punta de la flecha toca al personaje (caparazón o cara), nunca el agua/reflejo** debajo de él; (c) Mauricio ~15 % más grande, subido, con la **cara completa visible**: `pose:'cheeks'` pone las manos SOBRE la cara → usar `poseObj` con manos abiertas a los lados (`{w:[235,140], r:-.4, g:'open', f:true}`) y la gorra no tapa los ojos; (d) el héroe de la miniatura tiene que ser lo primero que se mira: el auto-encuadre lo limita a ~70 % del ancho, así que se amplía en 2D (×1,15) y se le pone un **resplandor suave** (`glow_mask.py`: máscara exacta = render del mismo plano con la tortuga como silueta plana `sil:'#00ff00'`, sin grade/bloom; el halo amarillo se dibuja solo FUERA de la tortuga). `fit:false` cambia la cámara (la tortuga se sale del cuadro): no usarlo para sacar la máscara. (e) Prueba final: reducir a **150 px de ancho** y comprobar que se lee "TURTLE INVASION" y se distingue la tortuga enojada; pedir al usuario CTR y % visto a las 24 h.
8. **Arreglar UN plano sin re-renderizar todo (20 min → ~3 min)**: `node tools/rerender.js <video.js> <fotogramaIni> <fotogramaFin> parche.mp4` (solo ese rango, 4 workers) y luego unir con el video terminado en fotogramas exactos: `ffmpeg -i final.mp4 -i parche.mp4 -filter_complex "[0:v]trim=end_frame=A,setpts=PTS-STARTPTS[a];[1:v]setpts=PTS-STARTPTS[b];[0:v]trim=start_frame=B,setpts=PTS-STARTPTS[c];[a][b][c]concat=n=3:v=1:a=0[v]" -map "[v]" -map 0:a -c:v libx264 -preset slow -crf 18 -c:a copy out.mp4` (el audio no cambia si no cambian los efectos). Los rangos deben empezar/terminar en cortes duros (sin fundido). NO usar `-c copy` + concat/raw H.264: pierde 2 fotogramas por empalme (B-frames). Resultado verificado: 1596 fotogramas, 53,2 s, −14,1 LUFS, pico −1,3 dBFS.
9. **Revelación con plato (corrección)**: el auto-encuadre desplaza la cámara, así que NO se puede calcular a ojo dónde cae el plato: con `s:1.3` el plato (x −1,12) salía recortado por el borde derecho. Medir con `tools/stills.js` y mover el plato hasta verlo ENTERO (final: tortuga `s:1.5` ≈ 56 % del ancho, plato `s:.6` en x −1,74, cámara x −2,07). Si hay que elegir, el plato entero gana sobre un 60 % exacto de la tortuga.

