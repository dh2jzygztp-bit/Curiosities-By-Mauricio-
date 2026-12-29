# 8 Bugs That Crawl on You While You Sleep: datos para subir

Es el primer video largo del canal: horizontal, 1920 × 1080, 8:03. Se sube como video normal, no como Short.

Miniatura: `thumbnail.jpg` (el fotograma 0 con la araña más grande y **CLOSE YOUR MOUTH**). Se rehace con `node make-thumb.js`.

**Publicado el 29 dic 2026 a las 00:13 UTC** (`Mjq60wIo31E`). El usuario cambió el título a **"8 Bugs That WILL Crawl on You While You Sleep"**.

## Título propuesto (40 caracteres)

8 Bugs That Crawl on You While You Sleep

- La alternativa, si se queda pegado unos días: `There's a Spider on Your Lip (It's 4 AM)` (40 caracteres). Anotar la hora y las vistas antes y después del cambio.

## Descripción (pegar tal cual, sin hashtags)

One night. Eight bugs. One every hour. And you make a mistake with every single one of them.

The stories are real: the woman who still had a roach's head in her ear nine days later, the night the bugs got Charles Darwin, the doctor who lost steak because of a tick, and the student who grew a fly in his own head and got attached to it. And those eight spiders you swallow every year? Stay until 4 AM.

0:00 There's a spider on your lip
0:21 11 PM: The cockroach
1:05 Midnight: The mosquito
1:49 1 AM: The bed bugs
2:40 2 AM: The one already on your face
3:28 3 AM: The kissing bug
4:29 4 AM: The spider
5:30 5 AM: The tick
6:25 6 AM: The one inside you
7:24 7 AM: The ninth mistake

Please don't learn medicine from a cartoon. If something crawls into your ear, if a bite keeps growing, if you get a fever or a rash after a tick, or if you think a kissing bug got you, see a doctor. On a normal night, almost none of this happens. (Except the mites. Sorry about the mites.)

Fine print: spiders, ticks and mites aren't insects, we know. The itchy animals were mice. The mosquito that remembers your swat is Aedes aegypti. Bed bugs are older than T. rex, but they probably didn't bite dinosaurs. And catching the kissing bug's parasite inside the United States is rare.

Sources: CBS News; Live Science; KQED; NIH; Science (2025); University of Washington; CDC; University of Sheffield; EPA; Insurance Journal; PLOS ONE; University of Reading; UCSF; NPR; Charles Darwin, "The Voyage of the Beagle"; Texas A&M; WHO; Scientific American; Burke Museum; Snopes; The Scientist; Radiolab; Why Evolution Is True; Smithsonian; PeerJ

Music: made for this video.

## Comentario fijado

I've been sleeping with my mouth closed since I made this 😭 Which hour got you? (And yes, I know, spiders, ticks and mites aren't insects. Go tell them that at 4 AM.)

## Al subirlo

- **Público:** "No, no está hecho para niños". Es un dibujo, pero habla de bichos en el cuerpo y tiene sustos.
- **Capítulos:** YouTube los saca solo de la lista de la descripción. Tienen que empezar en 0:00 y quedar uno por línea.
- **Pantalla final (opcional):** un video en los últimos 5 segundos, **arriba a la derecha**. Ahí solo hay pared y mejilla; a la izquierda asoma la cucaracha, que es el chiste del final. El que mejor pega es "That's Not Water in Your Ear", porque el video acaba en tu oreja.
- **Desde los Shorts:** en la cucaracha y en la picadura de mosquito se puede poner este como "Video relacionado".
- **Miniatura:** si YouTube no deja poner una propia, pide verificar el teléfono del canal.

## Qué mirar después de subirlo

No hay ningún video largo del canal con qué compararlo: estos números son el punto de partida para el próximo.

- **El porcentaje de clics** (Impresiones → clics): dice si funcionan la miniatura y el título.
- **Los que siguen en el segundo 30:** dice si funciona el gancho. Ahí ya acabó la promesa y empezó la cucaracha.
- **La curva en cada cambio de hora** (0:21, 1:05, 1:49, 2:40, 3:28, 4:29, 5:30, 6:25, 7:24): si cae siempre ahí, los carteles de la hora sobran o son largos.
- **Las 4 AM (4:29):** es la promesa del gancho. Si la curva sube o se aplana ahí, la gente se quedó a esperarla.
- **No juzgarlo el primer día.** En un video largo las vistas suelen llegar poco a poco, por las sugerencias y la búsqueda.

## Los archivos

- **El que se sube es el que tiene música**, tal como se mandó por el chat (`eight-bugs-night_with_music.mp4`). También va la versión sin música, por si hace falta cambiarla.
- En `out/` está el mismo video partido en dos mitades (`..._part1.mp4` y `..._part2.mp4`), porque GitHub no acepta archivos de más de 100 MB. Es una copia de seguridad: no se pierde nada al juntarlas. Desde `out/`:

```bash
printf "file '%s'\n" "$PWD"/eight-bugs-night_with_music_part1.mp4 "$PWD"/eight-bugs-night_with_music_part2.mp4 > parts.txt && ffmpeg -f concat -safe 0 -i parts.txt -c copy eight-bugs-night_with_music.mp4
```

- La música es nuestra (`tools/music.py`, a partir de `music.json`), así que no hay reclamo de derechos.

## Fuentes

Los enlaces y los datos verificados están en `guion.md`, en "Datos".
