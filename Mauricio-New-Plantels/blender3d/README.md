# Prueba en 3D con Blender (22 dic 2026)

Idea del usuario: probar un video en 3D para ver cómo le va en **TikTok**. No sustituye al estilo 2D de los Shorts de YouTube.

- `allo3d.py`: el Allosaurus del video del gecko, modelado con código (elipsoides fundidos con *voxel remesh*), con contorno, tres tonos de luz, sombras y niebla. El cuerpo se dobla con una cadena de articulaciones (`JT`, `pose`), y la cabeza y la mandíbula giran aparte (`HEAD`, `JAW`).
- `shots_test.py`: las tres tomas de la prueba de 4,3 s (GUILLOTINE, la mirada, ALLOSAURUS).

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
