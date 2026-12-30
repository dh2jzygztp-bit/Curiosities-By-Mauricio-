# The 5 Levels of Body Warning Signs: datos para subir

Es el segundo video largo del canal: horizontal, 1920 × 1080, 8:23. Se sube como video normal, no como Short.

Miniatura: `thumbnail.jpg` (el puño con la vena a punto de reventar y **HALF OF YOU ARE HERE**). La eligió el usuario ("mejor el brazo si").

## Título (57 caracteres)

The 5 Levels of Body Warning Signs (Level 5 Is Invisible)

- El de reserva, si se queda pegado unos días: `The 5 Levels of Warning Signs Your Body Gives You` (49 caracteres). Anotar la hora y las vistas antes y después del cambio.

## Descripción (pegar tal cual, sin hashtags)

Your body has warning lights. Here's which ones to ignore, which ones mean run, and the one that never turns on.

0:00 Your eyes just turned yellow
0:28 Level 1: Ignore it
1:56 Level 2: Slow down
3:38 Level 3: Look closer
5:27 Level 4: Run
7:08 Level 5: The one that never turns on

This is a cartoon, not medical advice. If you're worried about something on your body, see a doctor. One high blood pressure reading isn't a diagnosis: check it again and show it to them.

Sources: Cleveland Clinic, CDC, NHS, Mayo Clinic, Harvard Health, National Eye Institute, Skin Cancer Foundation, Smithsonian, National Park Service, Sports Illustrated

Music: made for this video.

## Comentario fijado

Be honest, how many did you count? I got three, and I'm blaming the coffee 😭

## Al subirlo

- **Público:** "No, no está hecho para niños". Es un dibujo, pero habla de salud.
- **Capítulos:** YouTube los saca solo de la lista de la descripción. Tienen que empezar en 0:00 y quedar uno por línea.
- **Pantalla final (opcional):** un video en los últimos 5 segundos, **abajo a la izquierda**. Ahí solo está la ventana; en el centro la abuela se baja los lentes y a la derecha sale el teléfono, que son el chiste del final. El que mejor pega es "8 Bugs That WILL Crawl on You While You Sleep".
- **Desde los Shorts:** en el pedo, la picadura de mosquito y la cucaracha se puede poner este como "Video relacionado": son los tres del cuerpo.
- **La otra miniatura:** `thumbnail-skull.jpg` (la calavera) sirve para la prueba de miniaturas de YouTube, si el canal ya la tiene ("Probar y comparar").

## Qué mirar después de subirlo

Ahora sí hay con qué comparar: `../eight-bugs-night/` (los mismos ocho minutos, publicado el 29 dic).

- **El porcentaje de clics** (Impresiones → clics): dice si el molde de los niveles vende mejor que la lista de ocho bichos.
- **Los que siguen en el segundo 30:** dice si funciona el gancho. Ahí ya acabó la promesa y empezó el nivel 1.
- **La curva en cada cambio de nivel** (0:28, 1:56, 3:38, 5:27, 7:08): si cae siempre ahí, la entrada de los niveles sobra o es larga.
- **Los ojos amarillos (5:27):** es la pregunta de la primera frase. Si la curva se aplana antes de ese minuto, la gente se quedó a esperarla.
- **El nivel 5 (7:08):** es la promesa del título. Los que llegan ahí son los que vieron el video entero.
- **No juzgarlo el primer día.** En un video largo las vistas suelen llegar poco a poco, por las sugerencias y la búsqueda.

## Los archivos

- **El que se sube es el que tiene música**, tal como se mandó por el chat (`body-lights_with_music.mp4`).
- En `out/` está el mismo video partido en dos mitades (`..._part1.mp4` y `..._part2.mp4`), porque GitHub no acepta archivos de más de 100 MB. Es una copia de seguridad: no se pierde nada al juntarlas. Desde `out/`:

```bash
printf "file '%s'\n" "$PWD"/body-lights_with_music_part1.mp4 "$PWD"/body-lights_with_music_part2.mp4 > parts.txt && ffmpeg -f concat -safe 0 -i parts.txt -c copy body-lights_with_music.mp4
```

- La música es nuestra (`tools/music.py`, a partir de `music.json`), así que no hay reclamo de derechos.

## Fuentes

Los enlaces y los datos verificados están en `guion.md`, en "Datos".
