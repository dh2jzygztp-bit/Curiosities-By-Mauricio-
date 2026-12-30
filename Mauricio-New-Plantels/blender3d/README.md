# Mauricio en 3D, con Blender

El Mauricio de siempre (la misma cara, el mismo traje verde, el mismo tupé), modelado con código en Blender, con luz de verdad y contorno de tinta. Es el estilo de los cinco Shorts en 3D que eligió el usuario el 30 dic 2026. El primero es `../../haircut-ears/`: su `scene.py` es el modelo para los siguientes.

- **Las caras:** `../docs/sheet_expr_3d.jpg` (32). Salen de `../faces.js`, **la misma tabla que usa el Mauricio dibujado**: si se retoca una cara ahí, cambia en los dos.
- `mau3d.py`: el muñeco. `m = Mau()` lo crea y `m.pose('scream', turn=12, nod=-9, look=(-.7, 1.1), l={…}, r={…})` lo pone en cada fotograma.
  - Con otra paleta es otro personaje: `Mau('bar', skin='#E0A06C', hair='#3A2418', jacket='#FFFFFF', badge=False)` es el barbero.
  - `m.haircut('bald')` lo deja calvo; `m.haircut((x0, x1, yc))`, a medio rapar.
  - La marca de enojo sale en su sien izquierda; si la cara mira a la derecha queda tapada: `face=dict(vein='l')` la pasa a la otra.
  - Cada brazo: `dict(p=(x, y, z) de la muñeca, hand='open' | 'relax' | 'fist' | 'point' | 'pinch' | 'cup' | 'claw' | 'thumb' | 'peace', fwd=hacia dónde van los dedos, palm=hacia dónde mira la palma, elbow=hacia dónde se dobla, reach=1.5 si el brazo tiene que llegar más lejos)`.
- `b3.py`: las piezas para construir cualquier cosa. `put` crea un objeto con su contorno (`ink=.022`); `tube`, `ball`, `loft` y `slab` hacen las formas; `field` funde varias en una sola, como plastilina; `light`, `cyc` (fondo liso), `camera`, `render`.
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

La línea "CUEW initialization failed" que sale al renderizar no es un fallo. Si la descarga de `bpy` se frena, bajar el archivo de PyPI en trozos de 15 MB (`curl -r`), unirlos y comprobar el sha256.

## Hacer un plano

Cada plano es una función que coloca todo para el segundo `t` (mirar `bald` en `../../haircut-ears/scene.py`). Las formas suaves tardan en calcularse la primera vez y se guardan en la carpeta `$B3_CACHE` (fuera del repositorio). Primero, unos momentos sueltos en pequeño:

```bash
python3 scene.py bald /tmp/prueba --size 360x640 --spp 6 --at 0,.4,.8,1.2
```

Para ver varios planos de una vez, tres momentos de cada uno en una lámina (o los segundos que se digan):

```bash
python3 look.py ../../haircut-ears/scene.py /tmp/prueba.png bald peek sword:0,.5,1.1
```

Cuando se entiendan, todos los planos enteros. Si se corta, se vuelve a lanzar igual y sigue donde estaba:

```bash
python3 render.py ../../haircut-ears/scene.py ../../haircut-ears/frames
```

Y para revisar el movimiento, los fotogramas ya hechos en tiras:

```bash
python3 look.py --strip ../../haircut-ears/frames /tmp/tira.png bald nod
```

**Los tiempos salen de la voz:** `scene.py` lee `words.json` y cada plano dice `at(15, 'bald')` (el segundo del plano en que la frase 15 dice "bald"). Con otra toma de voz, los planos se ajustan solos. `python3 scene.py --list` escribe `shots.json` y `gen.js` arma el video con eso.

**Piezas ya hechas que sirven para otros videos** (`../../haircut-ears/props.py`): la bola de cera (`Wax`: cualquier bola con las 32 caras, brazos y piernas), el oído por dentro (`canal`, `drum`, `cutaway` para verlo de lado), hisopo, baño, frasco, ducha, espuma, agua, notas musicales, cañón, maleta, sombrero, doctora, aspiradora y manguera, uñas que crecen. En `scene.py`: silla, capa, máquina de cortar, barbero, brillos (`glint`), un puño que agarra un palo (`grab`), andar enfadado (`stride`).

## Meterlo en el video

`scene.py` guarda un JPG por dibujo (`frames/bald_0000.jpg`, `_0001.jpg`…; la carpeta `frames/` no se sube al repositorio). En `video.js`, la plantilla `seq` los pone uno detrás de otro, y encima van los subtítulos, la barra y los sonidos de siempre:

```js
VIDEO({vignette:.1, grain:0, shots:[ {tpl:'seq', pics:'frames/bald_', n:35, fps:15, dur:2.33, say:'…', sfx:[…]} ]});
```

Después, `node tools/hook.js` como con cualquier video. **Ojo con el arranque en 3D:** el primer plano daba 16 de movimiento (el mínimo es 25) aunque el pelo y la máquina se movían; con un acercamiento rápido de cámara en el primer medio segundo (de 72 a 81 mm) se arregló.

## Tiempos medidos (4 núcleos, sin tarjeta gráfica; Cycles con 8 muestras y limpieza de ruido)

| Tamaño | Cada fotograma |
|---|---|
| 360×640 | 2 s |
| 720×1280 | 9,4 s (cuatro procesos de un hilo a la vez, 37 s cada uno; con dos de dos hilos, 10 s) |
| 1080×1920 | 20 s |

Un Short de 51 segundos a 15 dibujos por segundo son unos 765 fotogramas: **unas 2 horas a 720×1280 y algo más de 4 a 1080×1920.** Hacerlo por planos, en segundo plano, y mirar cada plano al terminar.
