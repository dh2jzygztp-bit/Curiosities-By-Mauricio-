# La cucaracha en el oído (guion escrito el 27 dic 2026)

**Estado (28 dic):** aprobado por el usuario ("vamos entonces"). **Video terminado** con la voz del usuario (49,2 s); la miniatura y los textos están en `upload.md`. Es **una prueba** al lado de la fórmula del gato, no un cambio de rumbo.

**Título:** `That's Not Water in Your Ear` (28 caracteres)

**Por qué este tema:** es el primer guion con los cuatro cambios del video de referencia (`../RETENCION.md`, sección 8). Todo el mundo ha sentido el oído tapado y ha pensado "es agua". Es un peligro dentro de tu propio cuerpo, montado sobre un error que comete cualquiera (pensar que es agua, meter un bastoncillo), y pasó de verdad. Nuestro único gran éxito, el pez dorado en los lagos (43K), tiene la misma forma: algo cotidiano, un error común y una consecuencia enorme.

| Cambio del video | Cómo lo cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | Primerísimo plano de la oreja con patas y antenas saliendo, pataleando. La voz dice "water": la imagen la contradice desde el primer instante |
| 2. La primera frase habla de ti | "You wake up with water in your ear." Algo que ya has sentido y no le diste importancia |
| 3. Nada quieto, cada frase su plano | 24 frases, 24 planos (tabla de abajo). Ninguna frase que solo explique: la parte real también es acción |
| 4. El tema | Tu cuerpo, tu cama, un error de todos |
| Extra: sin pregunta final | Acaba con la historia, en bucle: "It's probably just water." empalma con "You wake up with water in your ear." La pregunta va en el comentario fijado |

`python3 tools/script.py ../ear-roach/narration.txt --story 24` dice "Guion OK": 168 palabras, unos 48 s.

## Los 24 planos

Mauricio hace de "tú": es a quien le pasa, no el presentador. Por eso puede salir desde el fotograma 0 (la regla de "no antes del segundo 10" es para cuando explica).

| # | s | Frase | Qué pasa en pantalla |
|---|---|---|---|
| 1 | 0,0 | You wake up with water in your ear. | La oreja enorme, con seis patas y dos antenas pataleando y una gota que salta. Mauricio abre los ojos de golpe |
| 2 | 1,8 | Except... water doesn't have legs. | Sacude la cabeza para sacar el agua; en "legs" asoma la cara de la cucaracha y mira a la cámara |
| 3 | 4,0 | Last night, a cockroach climbed onto your pillow. | De noche. La cucaracha escala la almohada como una montaña; la cámara sube con ella |
| 4 | 6,5 | To a roach, your earwax smells like cheese. | Lo ve ella: la oreja es una quesería con letrero de neón, y el olor la levanta por el aire |
| 5 | 9,0 | So it squeezed in. | Desde dentro del oído: la luz de la entrada se tapa mientras se mete a presión |
| 6 | 10,4 | Dark, warm, tight... the perfect bedroom. | Un golpe por palabra: apaga la lámpara, se tapa con la manta, se pone el gorro de dormir |
| 7 | 13,3 | Until it got stuck. | Intenta darse la vuelta y no cabe; las paredes se abomban |
| 8 | 14,5 | Now it's kicking. | Por fuera: la cabeza de Mauricio salta con cada patada |
| 9 | 15,4 | And the wall it's kicking... is your eardrum. | El tímpano es un tambor de verdad: bum, bum, ondas por toda la pantalla |
| 10 | 17,5 | So you grab a cotton swab. | Lo desenvaina como una espada, con brillo |
| 11 | 18,9 | Big mistake. | Desde dentro: el bastoncillo llega como un tren por el túnel |
| 12 | 19,8 | You just pushed it deeper. | La cucaracha, aplastada de cara contra el tímpano como contra un cristal |
| 13 | 21,1 | Your doctor says: it's just water, use a hair dryer. | El médico mira con la linterna; dentro, la cucaracha levanta un cartel de "WATER" |
| 14 | 23,6 | And all weekend... that water keeps wiggling. | Viernes, sábado y domingo arrancados del calendario; Mauricio con el secador y el pelo cada vez peor |
| 15 | 26,1 | Then it stops. | Silencio. Solo un latido y la cámara acercándose a la oreja |
| 16 | 27,1 | Because you just cooked a cockroach... inside your own head. | Dentro es un horno con luz naranja. "Ding". La cucaracha, asada en un plato con perejil |
| 17 | 30,2 | And this isn't made up. | Unas pinzas entran en la oreja y tiran |
| 18 | 31,4 | It happened to a man in New Zealand, and he got lucky. | Globo que gira hasta Nueva Zelanda; la cucaracha sale con un "pop" (no se dibuja al hombre real) |
| 19 | 33,8 | In nineteen eighty-five, one patient had a roach in EACH ear. | Hospital de los 80. Asoma una por la izquierda y, en "EACH", otra por la derecha |
| 20 | 36,9 | So the doctors ran an experiment. | Dos médicos con gafas y un marcador como de boxeo: OIL contra SPRAY |
| 21 | 38,6 | Oil in one: it died in there. | Glug, glug: se hunde con el pulgar arriba |
| 22 | 40,4 | Numbing spray in the other: it shot out, ran across the floor... and an intern stepped on it. | Sale como un cohete, la cámara la persigue por el suelo y cae un zapato |
| 23 | 44,9 | So next time your ear feels weird... relax. | Mauricio se mete en la cama, aliviado |
| 24 | 47,3 | It's probably just water. | Cae una gota de la oreja. Detrás de la almohada suben dos antenas → fotograma 0 |

## Datos

- **El hombre de Nueva Zelanda** (Auckland, enero de 2022). Nadó en una piscina, se despertó con el oído tapado, le dijeron que era agua y que lo secara con un secador, y además le dieron antibióticos. El domingo dejó de moverse. El lunes, una especialista miró y dijo que creía que tenía un insecto en el oído; lo sacó en unos cinco minutos. Él mismo contó que había estado "doing a boil-up of that cockroach" con el secador. [Global News](https://globalnews.ca/news/8508678/cockroach-found-ear-new-zealand-man), [UPI](https://www.upi.com/Odd_News/2022/01/13/New-Zealand-man-had-cockroach-trapped-in-ear-for-3-days/2461642098580/), [Yahoo](https://au.news.yahoo.com/new-zealand-man-has-cockroach-pulled-from-ear-three-days-060001030.html), [NZ Herald](https://www.nzherald.co.nz/nz/auckland-mans-horror-after-cockroach-found-in-ear-blocked-for-three-days/PJBEADMKEX67P54QHDLYODS5TY/). Otra versión dice que el médico pensó que eran células muertas. El guion no lo nombra ni lo dibuja.
- **Lo que el guion mezcla:** lo del bastoncillo no consta en su historia. Es lo que hace mucha gente, contado en "you". Por eso "It happened to a man in New Zealand" va justo después del secador, que sí es suyo.
- **"Your earwax smells like cheese":** las bacterias de la cera sueltan ácidos grasos volátiles, como el queso, la cerveza y el pan, y eso atrae a las cucarachas (Coby Schal, entomólogo de la Universidad Estatal de Carolina del Norte). [National Geographic](https://www.nationalgeographic.com/science/article/roach-in-nose-ear-insects-science), [SF Chronicle](https://www.sfchronicle.com/weird/article/Cockroaches-ears-Florida-stuck-palmetto-12973341.php).
- **"You just pushed it deeper":** la Clínica Mayo avisa de que hurgar con bastoncillos puede empujar el objeto más adentro. [Clínica Mayo](https://www.mayoclinic.org/first-aid/first-aid/basics/art-20056709), [MedlinePlus](https://medlineplus.gov/ency/article/000052.htm).
- **El experimento de 1985:** carta de O'Toole, Paris, Stewart y Martinez, "Removing cockroaches from the auditory canal: controlled trial", *New England Journal of Medicine*, 1985;312:1197. Un paciente con una cucaracha en cada oído: aceite mineral en uno (murió dentro y costó sacarla) y lidocaína en el otro (salió disparada, intentó huir por el suelo y un interno la pisó). [Ficha](https://www.unboundmedicine.com/medline/citation/3982486/Removing_cockroaches_from_the_auditory_canal:_controlled_trial_), [Weird Universe](https://www.weirduniverse.net/blog/comments/remove_cockroach_from_ear), [The Straight Dope](https://www.straightdope.com/21342252/why-do-we-have-wax-in-our-ears-do-roaches-ever-crawl-in-there). No pude abrir la carta original, solo textos que la citan. Unos dicen Pittsburgh y otros Nueva Orleans: el guion no dice la ciudad.
- **No usar:** "el insecto más común en los oídos" y "no puede darse la vuelta porque tiene púas": no encontré una fuente seria.
- **Cuidado:** es un tema de salud. La descripción tiene que decir qué hacer: no meter nada, no calentarlo e ir al médico.

## La voz y el sonido

- **Toma elegida: la primera** (`voice_raw.mp3`, 55,2 s). La segunda dice lo mismo, pero es 4 s más lenta. Se recortaron la respiración del principio y 22 pausas, y va a ×1,06. La voz no se tocó de ninguna otra forma. "You" suena a las 0,07 s.
- **La canción se calla dos veces**: en "Then it stops." y desde el pisotón ("stepped on it") hasta el final. Así el susurro del final se oye solo, con grillos, y el bucle vuelve de golpe.
- **Ningún golpe encima de una palabra:** al mezclar, `tools/mix.py` avisa de las palabras que tapan los sonidos. De 24 quedaron 2, y se entienden.

Para rehacerlo, desde `Mauricio-New-Plantels/`:

```bash
python3 tools/take.py ../ear-roach/voice_raw.mp3 ../ear-roach --tempo 1.06 --start .47
```

```bash
(cd ../ear-roach && node gen.js) && node tools/hook.js ../ear-roach/video.js
```

```bash
node tools/build.js ../ear-roach/video.js --music ../parakeet-terror-bird/music_user.mp3 --music-vol 0.68 --music-gaps 26.1-27.1,44.1-49.2
```

`gen.js` coloca los 25 planos, los 219 sonidos y los subtítulos: todo cuelga de las palabras de `words.json`. El volumen final se sube después a −14 LUFS.

Los textos para subir y la miniatura están en `upload.md`.

## Los siguientes de esta línea, si funciona (datos sin comprobar del todo)

1. **El ruido dentro de tu pared:** oyes un crujido, das unos golpecitos y son avispas. Tapar el agujero es el error: pueden acabar mordiendo el yeso hasta entrar en la casa ([Penn State](https://extension.psu.edu/german-yellowjackets)).
2. **Las hormigas de tu cocina:** les echas insecticida y la colonia se parte en varias ([Universidad de California](https://ipm.ucanr.edu/TOOLS/ANTKEY/pharbio.html), hormiga faraón).
