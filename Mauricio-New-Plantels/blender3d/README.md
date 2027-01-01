# Mauricio en 3D, con Blender

El Mauricio de siempre (la misma cara, el mismo traje verde, el mismo tupé), modelado con código en Blender, con luz de verdad y contorno de tinta. Es el estilo de los cinco Shorts en 3D que eligió el usuario el 30 dic 2026. El primero es `../../haircut-ears/`, el segundo `../../scab-glue/` y el tercero `../../dog-hug/`. Los dos últimos usan las piezas comunes de `stage.py`: son el modelo para los siguientes.

- **Las caras:** `../docs/sheet_expr_3d.jpg` (32). Salen de `../faces.js`, **la misma tabla que usa el Mauricio dibujado**: si se retoca una cara ahí, cambia en los dos.
- `mau3d.py`: el muñeco. `m = Mau()` lo crea y `m.pose('scream', turn=12, nod=-9, look=(-.7, 1.1), l={…}, r={…})` lo pone en cada fotograma.
  - Con otra paleta es otro personaje: `Mau('bar', skin='#E0A06C', hair='#3A2418', jacket='#FFFFFF', badge=False)` es el barbero.
  - `m.haircut('bald')` lo deja calvo; `m.haircut((x0, x1, yc))`, a medio rapar.
  - La marca de enojo sale en su sien izquierda; si la cara mira a la derecha queda tapada: `face=dict(vein='l')` la pasa a la otra.
  - Cada brazo: `dict(p=(x, y, z) de la muñeca, hand='open' | 'relax' | 'fist' | 'point' | 'pinch' | 'cup' | 'claw' | 'thumb' | 'peace', fwd=hacia dónde van los dedos, palm=hacia dónde mira la palma, elbow=hacia dónde se dobla, reach=1.5 si el brazo tiene que llegar más lejos)`.
- `stage.py`: **lo que comparte el `scene.py` de todos los Shorts en 3D** (el modelo es `../../scab-glue/scene.py`). Con él, un video nuevo solo tiene que escribir sus planos.
  - `words(HERE, 28)` lee `words.json`; `at(5, 'perfect')` es el segundo del plano en que la frase 5 dice "perfect".
  - `Blob('drop', '#E0182D', foot='#FFF')`: una bolita con brazos, piernas y las 32 caras (gotas de sangre, piel nueva, costra, pegamento). `B.at(p, s, rot, sq=(aplastar), arms=(…), legs=(…), expr='scream', look=(0, .3))` la pone en su sitio; `facing(n)` la hace mirar hacia `n` y `ground=` apoya sus pies en un suelo que no es plano.
  - `grab` (un puño que agarra algo), `hinge`, `poke`, `drops` (gotitas), `lathe`, `box`, `corners` (formas), `spring` (rebote), `zoom`, `snap`.
  - `run([(nombre, segundo, NOMBRE_make, NOMBRE), …], total, luces, here=HERE)`: la línea de comandos de siempre (`--list`, `--fast`, `--at`, `--only`). `G['lit']` cambia las luces en un solo plano.
- `dog3d.py`: **el perro salchicha** (ejemplo: `../../dog-hug/`). `d = Dog(s=.58)`; `d.head(p, M, expr='calm', look=, jaw=, fang=, tongue=, smile=, ears=dict(back=, lift=))` usa **las mismas 32 caras que Mauricio**; `d.body(P)` es su espinazo (se dobla, cuelga, se aprieta o se queda tieso), `d.legs([…])` pone las cuatro patas y `d.tail(dirección, wag)` la cola. `sit(...)` en `dog-hug/props.py` lo sienta, y `Hold` en `dog-hug/scene.py` lo pone en tus brazos.
  - Un personaje pequeño al lado de uno grande necesita las líneas de la cara más gruesas: `m.lw = 1.6`. `face=dict(eyex=.2)` separa los ojos.
- `cloth.py`: **tela de verdad** (sábanas, capas, banderas). `sim(nombre, X0, pins, hits, T)` calcula cómo cae, se dobla y se deja tirar: `pins(t)` son los puntos agarrados y `hits(t)` lo que no puede atravesar (piernas, manos, colchón). `cloth(P[k])` da la pieza de ese cuadro. Unos 3 s de cálculo por segundo de video; queda guardado en `$B3_CACHE`, y **calcularlo antes de lanzar varios procesos a la vez**.
- `b3.py`: las piezas para construir cualquier cosa. `put` crea un objeto con su contorno (`ink=.022`); `tube`, `ball`, `loft` y `slab` hacen las formas; `field` funde varias en una sola, como plastilina; `light`, `cyc` (fondo liso), `camera`, `render`.
  - `dense` + `piping`: la línea de tinta, del mismo grosor, alrededor de una pieza plana (solapas, cuello de la camisa, un cartel).
- `fast.py` y `fast3d/`: **nuestro dibujante rápido** (ver más abajo). Hace los fotogramas definitivos: 1080×1920 a 60 por segundo.
- `sheet.py`: vuelve a dibujar la lámina de las caras.
- `allo3d.py`, `shots_test.py`, `prueba_3d.mp4`: la primera prueba con Blender (22 dic, el Allosaurus del gecko, pensada para TikTok).

**Medidas:** 1 = radio de la cabeza. x, a la derecha del que mira; y, hacia el fondo; z, hacia arriba. Mauricio mira hacia −y, con los pies en z=0 y la cabeza en z=4,95. `turn` + gira la cara a la derecha del que mira; `nod` − la baja (se ve la coronilla).

## Instalar Blender en una sesión nueva

Blender es un paquete de Python (`bpy`, unos 430 MB, para Python 3.13). No hace falta tarjeta gráfica:

```bash
pip install --break-system-packages bpy==5.3.1 scikit-image
```

```bash
apt-get update && apt-get install -y --no-install-recommends mesa-vulkan-drivers libegl1 libegl-mesa0 libgl1-mesa-dri
```

Y para el dibujante rápido (la primera vez se compila solo, en medio minuto, dentro de `$B3_CACHE`):

```bash
apt-get install -y --no-install-recommends libembree-dev ispc patchelf g++
```

La línea "CUEW initialization failed" que sale al renderizar no es un fallo. Si la descarga de `bpy` se frena, bajar el archivo de PyPI en trozos de 15 MB (`curl -r`), unirlos y comprobar el sha256.

## Hacer un plano

Cada plano es una función que coloca todo para el segundo `t` (mirar `bald` en `../../haircut-ears/scene.py`). Las formas suaves tardan en calcularse la primera vez y se guardan en la carpeta `$B3_CACHE` (fuera del repositorio). Primero, unos momentos sueltos en pequeño:

```bash
python3 scene.py bald /tmp/prueba --fast --size 270x480 --at 0,.4,.8,1.2
```

**Un zoom claro por plano, en la palabra fuerte** (el usuario pidió "más zooms" el 30 dic 2026): `zoom(k, z, p, at)` va al final de la función del plano, después de `camera()`. `k` va de 0 a 1 (cuánto lleva hecho), `z` es cuántas veces más grande, `p` el punto del espacio que se acerca y `at` dónde queda en la pantalla (.43 de alto, para no tapar los subtítulos). `ease(at(8, 'dead')-.12, at(8, 'dead')+.20, t)` es un zoom suave; `snap(t, at(8, 'dead'))`, uno con rebote. Si la palabra fuerte llega tarde, `creep(t, segundo, zoom)` acerca la cámara despacio desde la primera imagen hasta ese segundo y ahí entra el zoom fuerte: sin eso, el arranque del plano se queda quieto.

Para ver varios planos de una vez, tres momentos de cada uno en una lámina (o los segundos que se digan):

```bash
python3 look.py ../../haircut-ears/scene.py /tmp/prueba.png bald peek sword:0,.5,1.1
```

Cuando se entiendan, todos los planos enteros. Si se corta, se vuelve a lanzar igual y sigue donde estaba:

```bash
python3 render.py ../../haircut-ears/scene.py ../../haircut-ears/frames --fast
```

Eso hace 60 dibujos por segundo a 1080×1920. Sin `--fast` dibuja Cycles, a 15 por segundo y 720×1280: es la referencia para comparar cómo se ve algo nuevo.

Y para revisar el movimiento, los fotogramas ya hechos en tiras:

```bash
python3 look.py --strip ../../haircut-ears/frames /tmp/tira.png bald nod
```

**Los tiempos salen de la voz:** `scene.py` lee `words.json` y cada plano dice `at(15, 'bald')` (el segundo del plano en que la frase 15 dice "bald"). Con otra toma de voz, los planos se ajustan solos. `python3 scene.py --list --fps 60` escribe `shots.json` y `gen.js` arma el video con eso.

**Piezas ya hechas que sirven para otros videos** (`../../haircut-ears/props.py`): la bola de cera (`Wax`: cualquier bola con las 32 caras, brazos y piernas), el oído por dentro (`canal`, `drum`, `cutaway` para verlo de lado), hisopo, baño, frasco, ducha, espuma, agua, notas musicales, cañón, maleta, sombrero, doctora, aspiradora y manguera, uñas que crecen. En `scene.py`: silla, capa, máquina de cortar, barbero, brillos (`glint`), un puño que agarra un palo (`grab`), andar enfadado (`stride`).

**Repetir solo unos dibujos** de un plano ya terminado (los cambia cuando están todos; cada trozo, en un proceso):

```bash
python3 redo.py ../../scab-glue/scene.py ../../scab-glue/frames "stop 0-26" "stop 27-53" pull
```

**Lo que hay que mirar a tamaño real antes de dar un plano por bueno** (fallos que en las tiras pequeñas no se veían; costra, 31 dic 2026):

- **Las manos tocan lo que agarran.** Si el brazo no llega, la mano se queda flotando detrás: `stretch=True` en `Mau.arm`, y el brazo da de sí como goma.
- **Lo que entra de un salto pasa por delante de la tela**, no a través de ella: que venga del lado de la cámara (`late`, el despertador).
- **La piel que se estira hacia un lado se hunde por el otro**, y asoma lo de abajo con el borde roto: que resbale sobre la forma (`wound` en `scab-glue/props.py`).
- **Los bordes de la pantalla:** los signos que la cara lleva puestos (las "Z" de dormir) pueden asomar cortados. Se quitan con `face=dict(zzz=0)`.
- **El contorno nunca mide 0 exacto:** la tinta y la piel se pelean por los mismos puntos y salen motitas negras. Para que una parte no tenga línea, `.003` (labio estirado, `flap` en `dog-hug/props.py`).
- **Una mano blanca sobre una cabeza parece un gorro** si solo se ve el dorso: que se vean los dedos (`soft`).
- **Lo que pasa por delante de la cara:** el brazo que cruza la boca o el ojo estropea el gesto. Que el codo salga hacia fuera (`elbow=`).
- **Un parpadeo de verdad dura poco:** cerrado .03 s y abierto el doble. Si se encadenan muy juntos, parece que tiene los ojos cerrados (`blink`).
- **Dos números a la vez no se leen:** en el calendario, cada hoja tapa a la anterior antes de que se vea la siguiente (`calendar`).
- **Los primeros cinco dibujos y los últimos cinco de cada plano:** ahí aparece y desaparece casi todo.

## Meterlo en el video

`scene.py` guarda un JPG por dibujo (`frames/bald_0000.jpg`, `_0001.jpg`…; la carpeta `frames/` no se sube al repositorio). En `video.js`, la plantilla `seq` los pone uno detrás de otro, y encima van los subtítulos, la barra y los sonidos de siempre:

```js
VIDEO({fps:60, vignette:.1, grain:0, shots:[ {tpl:'seq', pics:'frames/bald_', n:140, fps:60, dur:2.33, say:'…', sfx:[…]} ]});
```

Con `fps: 60` arriba, el video entero (subtítulos y barra incluidos) sale a 60. El montaje final, con la mejor calidad: `node tools/build.js ../haircut-ears/video.js --name haircut-ears --best --crf 16`.

Después, `node tools/hook.js` como con cualquier video. **Ojo con el arranque en 3D:** el primer plano daba 16 de movimiento (el mínimo es 25) aunque el pelo y la máquina se movían; con un acercamiento rápido de cámara en el primer medio segundo (de 72 a 81 mm) se arregló.

## El dibujante rápido (`fast.py`)

Un Short a 60 por segundo son más de 3.200 dibujos: con Cycles, unas 18 horas a 1080×1920. `fast.py` lee la misma escena de Blender (las mismas formas, materiales, luces y cámara), la dibuja con nuestro propio programa (`fast3d/`: ISPC y Embree, con la limpieza de ruido de Blender) y tarda unos **8 segundos por dibujo con cuatro planos a la vez**.

- **Cómo lo consigue:** cada píxel recuerda la luz de los dibujos anteriores, así que basta una muestra nueva por píxel. Donde algo aparece, cambia de forma o le cambia la sombra, olvida y vuelve a empezar con más muestras.
- **Por eso cada plano se dibuja entero, en orden y en un solo proceso.** Si se corta, al seguir dibuja diez cuadros sin guardarlos para volver a coger memoria.
- **Lo que sabe hacer:** lo que usa `b3.py`: los materiales `mat`, `flat` e `inkmat`, luces de área cuadradas (`light`) y un mundo de un solo color. No sabe de cristal, humo, desenfoque ni texturas de imagen.
- **Al meter algo nuevo** (un material, un líquido, un cristal), comparar un cuadro con Cycles: `python3 scene.py PLANO /tmp/a --fast --at 1` y `python3 scene.py PLANO /tmp/b --spp 8 --at 1`.
- Si se cambia algo en `fast3d/`, compilar una vez antes de lanzar varios procesos: `bash fast3d/build.sh $B3_CACHE/fast3d`.

## Tiempos medidos (4 núcleos, sin tarjeta gráfica)

| Tamaño | Dibujante rápido | Cycles (8 muestras y limpieza de ruido) |
|---|---|---|
| 270×480 | 1 s | |
| 360×640 | | 2 s |
| 540×960 | 2 s | |
| 720×1280 | | 9,4 s (cuatro procesos de un hilo a la vez, 37 s cada uno) |
| 1080×1920 | 8 s | 20 s |

Un Short de 54 segundos a 60 dibujos por segundo son 3.262 fotogramas: **algo menos de dos horas a 1080×1920** en segundo plano (el de 46 segundos con tela, 2.781 en unas dos horas). Mirar cada plano al terminar.
