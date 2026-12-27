# Prueba en 3D con Blender (22 dic 2026)

Idea del usuario: probar un video en 3D para ver cómo le va en **TikTok**. No sustituye al estilo 2D de los Shorts de YouTube.

- `allo3d.py`: el Allosaurus del video del gecko, modelado con código (elipsoides fundidos con *voxel remesh*), con contorno, tres tonos de luz, sombras y niebla. El cuerpo se dobla con una cadena de articulaciones (`JT`, `pose`), y la cabeza y la mandíbula giran aparte (`HEAD`, `JAW`).
- `shots_test.py`: las tres tomas de la prueba de 4,3 s (GUILLOTINE, la mirada, ALLOSAURUS).

- `lib3d.py`: la biblioteca que usa el video entero (materiales de dibujo, contornos, esqueletos, gecko, Allosaurus/T. rex, estegosaurio, rinoceronte, nubes de polvo).

**Video completo de ejemplo:** `gecko-allosaurus-3d/` (27 dic 2026). Pasos:

1. `scene.py`: escenarios, objetos y las tomas, con los tiempos de cada palabra (`alt.json`). Probar tomas sueltas en pequeño: `python scene.py CARPETA 270x480 3 1.7,6.0,9.6`.
2. `render.sh PYTHON open` y `render.sh PYTHON rest`: todas las imágenes. **Blender se cae solo cada 50–100 imágenes** (segmentation fault); este script lo reanuda. Con dos procesos a la vez (`rest` y `back`) van unas 18 imágenes por minuto en lugar de 12.
3. `allo3d-scenes.js` (en el kit) pone encima contador, casillas, etiquetas; `video.js` lleva subtítulos y sonidos.
4. `node build3d.js audio` y `finish.sh PYTHON`: los dos MP4 en `out/`.

**A 60 fps y 1080×1920 de verdad (lo que pidió el usuario):** `finish60.sh PYTHON` hace todo: las 2.953 imágenes (`render60.sh`) y los dos MP4 `…_60fps…`. Detalles:

- Cada imagen se dibuja una vez a 1620×2880 y se reduce a 1080×1920. Sale más nítida que con varias muestras a 1080 y tarda la mitad.
- Con tres procesos a la vez van unas 25 imágenes por minuto: **unas 2 horas para 49 s**. Una tarea en segundo plano se corta a las 2 horas; basta con volver a lanzar `finish60.sh`, que sigue donde se quedó. No lanzar dos a la vez.
- A tamaño completo y 60 fps se notan cosas que antes no: las líneas pintadas (papel de pared, tablas) no deben dar sombra, porque salen puntitos que parpadean; las bolas de polvo necesitan 48 segmentos; y el grano del kit se quita con `grain: false` en `video.js`.

Lo que se aprendió: mirar siempre una hoja de fotogramas seguidos, no solo fotos sueltas (ahí se ven objetos que asoman antes de tiempo o tapan lo importante); para que se note que algo crece, la cámara debe seguirlo con 0,2 s de retraso.

## Instalar Blender en una sesión nueva

Blender es un paquete de Python de 428 MB (`bpy`, para Python 3.13). No hace falta tarjeta gráfica, pero sí el controlador por software:

```bash
apt-get update && apt-get install -y --no-install-recommends mesa-vulkan-drivers libegl1 libegl-mesa0 libgl1-mesa-dri
```

```bash
uv venv --python 3.13 v2 && uv pip install --python v2/bin/python bpy==5.3.1
```

La descarga de `bpy` se frena después de unos 20 MB por conexión. Si va lenta, bajar el archivo de PyPI en trozos de 15 MB (`curl -r`), unirlos y comprobar el sha256.

## Tiempos medidos (4 núcleos, sin tarjeta gráfica)

- 720×1280, 6 muestras: unos 5 s por fotograma.
- Un video de 49 s a 15 dibujos por segundo son unos 740 fotogramas: alrededor de 1 hora de render.
