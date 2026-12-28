# La cucaracha en el oído (guion escrito el 27 dic 2026)

**Estado (28 dic):** aprobado por el usuario ("vamos entonces"). Los 24 planos, los sonidos, la miniatura y los textos (`upload.md`) están hechos con tiempos provisionales. **Falta solo la voz.** Es **una prueba** al lado de la fórmula del gato, no un cambio de rumbo.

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
| 2 | 2,3 | Except... water doesn't have legs. | Sacude la cabeza para sacar el agua; en "legs" asoma la cara de la cucaracha y mira a la cámara |
| 3 | 3,7 | Last night, a cockroach climbed onto your pillow. | De noche. La cucaracha escala la almohada como una montaña; la cámara sube con ella |
| 4 | 6,1 | To a roach, your earwax smells like cheese. | Lo ve ella: la oreja es una quesería con letrero de neón, y el olor la levanta por el aire |
| 5 | 8,4 | So it squeezed in. | Desde dentro del oído: la luz de la entrada se tapa mientras se mete a presión |
| 6 | 9,5 | Dark, warm, tight... the perfect bedroom. | Un golpe por palabra: apaga la lámpara, se tapa con la manta, se pone el gorro de dormir |
| 7 | 11,2 | Until it got stuck. | Intenta darse la vuelta y no cabe; las paredes se abomban |
| 8 | 12,4 | Now it's kicking. | Por fuera: la cabeza de Mauricio salta con cada patada |
| 9 | 13,3 | And the wall it's kicking... is your eardrum. | El tímpano es un tambor de verdad: bum, bum, ondas por toda la pantalla |
| 10 | 15,6 | So you grab a cotton swab. | Lo desenvaina como una espada, con brillo |
| 11 | 17,3 | Big mistake. | Desde dentro: el bastoncillo llega como un tren por el túnel |
| 12 | 17,9 | You just pushed it deeper. | La cucaracha, aplastada de cara contra el tímpano como contra un cristal |
| 13 | 19,3 | Your doctor says: it's just water, use a hair dryer. | El médico mira con la linterna; dentro, la cucaracha levanta un cartel de "WATER" |
| 14 | 22,2 | And all weekend... that water keeps wiggling. | Viernes, sábado y domingo arrancados del calendario; Mauricio con el secador y el pelo cada vez peor |
| 15 | 24,2 | Then it stops. | Silencio. Solo un latido y la cámara acercándose a la oreja |
| 16 | 25,1 | Because you just cooked a cockroach... inside your own head. | Dentro es un horno con luz naranja. "Ding". La cucaracha, asada en un plato con perejil |
| 17 | 28,0 | And this isn't made up. | Unas pinzas entran en la oreja y tiran |
| 18 | 29,4 | It happened to a man in New Zealand, and he got lucky. | Globo que gira hasta Nueva Zelanda; la cucaracha sale con un "pop" (no se dibuja al hombre real) |
| 19 | 32,9 | In nineteen eighty-five, one patient had a roach in EACH ear. | Hospital de los 80. Asoma una por la izquierda y, en "EACH", otra por la derecha |
| 20 | 36,0 | So the doctors ran an experiment. | Dos médicos con gafas y un marcador como de boxeo: OIL contra SPRAY |
| 21 | 37,8 | Oil in one: it died in there. | Glug, glug: se hunde con el pulgar arriba |
| 22 | 39,8 | Numbing spray in the other: it shot out, ran across the floor... and an intern stepped on it. | Sale como un cohete, la cámara la persigue por el suelo y cae un zapato |
| 23 | 45,0 | So next time your ear feels weird... relax. | Mauricio se mete en la cama, aliviado |
| 24 | 47,3 | It's probably just water. | Cae una gota de la oreja. Detrás de la almohada suben dos antenas → fotograma 0 |

## Datos

- **El hombre de Nueva Zelanda** (Auckland, enero de 2022). Nadó en una piscina, se despertó con el oído tapado, le dijeron que era agua y que lo secara con un secador, y además le dieron antibióticos. El domingo dejó de moverse. El lunes, una especialista miró y dijo que creía que tenía un insecto en el oído; lo sacó en unos cinco minutos. Él mismo contó que había estado "doing a boil-up of that cockroach" con el secador. [Global News](https://globalnews.ca/news/8508678/cockroach-found-ear-new-zealand-man), [UPI](https://www.upi.com/Odd_News/2022/01/13/New-Zealand-man-had-cockroach-trapped-in-ear-for-3-days/2461642098580/), [Yahoo](https://au.news.yahoo.com/new-zealand-man-has-cockroach-pulled-from-ear-three-days-060001030.html), [NZ Herald](https://www.nzherald.co.nz/nz/auckland-mans-horror-after-cockroach-found-in-ear-blocked-for-three-days/PJBEADMKEX67P54QHDLYODS5TY/). Otra versión dice que el médico pensó que eran células muertas. El guion no lo nombra ni lo dibuja.
- **Lo que el guion mezcla:** lo del bastoncillo no consta en su historia. Es lo que hace mucha gente, contado en "you". Por eso "It happened to a man in New Zealand" va justo después del secador, que sí es suyo.
- **"Your earwax smells like cheese":** las bacterias de la cera sueltan ácidos grasos volátiles, como el queso, la cerveza y el pan, y eso atrae a las cucarachas (Coby Schal, entomólogo de la Universidad Estatal de Carolina del Norte). [National Geographic](https://www.nationalgeographic.com/science/article/roach-in-nose-ear-insects-science), [SF Chronicle](https://www.sfchronicle.com/weird/article/Cockroaches-ears-Florida-stuck-palmetto-12973341.php).
- **"You just pushed it deeper":** la Clínica Mayo avisa de que hurgar con bastoncillos puede empujar el objeto más adentro. [Clínica Mayo](https://www.mayoclinic.org/first-aid/first-aid/basics/art-20056709), [MedlinePlus](https://medlineplus.gov/ency/article/000052.htm).
- **El experimento de 1985:** carta de O'Toole, Paris, Stewart y Martinez, "Removing cockroaches from the auditory canal: controlled trial", *New England Journal of Medicine*, 1985;312:1197. Un paciente con una cucaracha en cada oído: aceite mineral en uno (murió dentro y costó sacarla) y lidocaína en el otro (salió disparada, intentó huir por el suelo y un interno la pisó). [Ficha](https://www.unboundmedicine.com/medline/citation/3982486/Removing_cockroaches_from_the_auditory_canal:_controlled_trial_), [Weird Universe](https://www.weirduniverse.net/blog/comments/remove_cockroach_from_ear), [The Straight Dope](https://www.straightdope.com/21342252/why-do-we-have-wax-in-our-ears-do-roaches-ever-crawl-in-there). No pude abrir la carta original, solo textos que la citan. Unos dicen Pittsburgh y otros Nueva Orleans: el guion no dice la ciudad.
- **No usar:** "el insecto más común en los oídos" y "no puede darse la vuelta porque tiene púas": no encontré una fuente seria.
- **Cuidado:** es un tema de salud. La descripción tiene que decir qué hacer: no meter nada, no calentarlo e ir al médico.

## Cuando llegue la voz

`words.json` tiene ahora tiempos **inventados** (calculados por el número de sílabas) para poder dibujar. Con las dos tomas de ElevenLabs:

1. Escuchar las dos con whisper, comprobar que dicen las 168 palabras y elegir la mejor. Recortar las pausas y, si hace falta, acelerar un poco (`atempo`): el video tiene que quedar entre 46 y 51 s. La voz no se toca de ninguna otra forma.
2. Guardar `voice.mp3` y los tiempos reales de cada palabra en `words.json`; `python3 tools/voice.py ../ear-roach/voice.mp3 ../ear-roach/voice_env.js` hace la boca.
3. `node gen.js` recoloca los 25 planos, los 223 sonidos y los subtítulos: todo cuelga de las palabras.
4. `node tools/hook.js ../ear-roach/video.js`: "Gancho OK". Mirar una hoja de fotogramas de todo el video.
5. Render con `--music ../parakeet-terror-bird/music_user.mp3 --music-vol 0.68` y sin música; volumen final −14 LUFS; `tools/pace.py`.

Los textos para subir y la miniatura están en `upload.md`.

## Los siguientes de esta línea, si funciona (datos sin comprobar del todo)

1. **El ruido dentro de tu pared:** oyes un crujido, das unos golpecitos y son avispas. Tapar el agujero es el error: pueden acabar mordiendo el yeso hasta entrar en la casa ([Penn State](https://extension.psu.edu/german-yellowjackets)).
2. **Las hormigas de tu cocina:** les echas insecticida y la colonia se parte en varias ([Universidad de California](https://ipm.ucanr.edu/TOOLS/ANTKEY/pharbio.html), hormiga faraón).
