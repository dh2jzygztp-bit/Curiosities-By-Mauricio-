# La rata que camina hacia el gato: guion y plan (v1)

Primer guion con las reglas nuevas de `../RETENCION.md` (18 dic 2026): las tácticas del video de Learn By Leo aplicadas a lo que aprendimos del goldfish y de la curva de la pitón. El usuario eligió este tema entre los tres de `RETENCION.md` (sección 6) y pidió 48–55 s.

## Por qué este tema

- **Toca al espectador:** los gatos están en millones de casas, y el final baja a él: "And it might be in yours too" (segundo 4) y "So, is it in you? About one in three humans carry it." (segundo 25) Es lo que tienen los 4 Shorts que pasaron de 1.000 vistas (goldfish, ojos azules, memoria del goldfish y tortugas).
- **Tiene un antagonista con un objetivo** (táctica 4): el parásito "only wants one thing: to get inside a cat".
- **Horror de control mental,** como la avispa (la cucaracha zombi) y el pulpo (el interruptor en su cabeza). El pulpo dio el mejor "se quedaron para mirar" desde el goldfish (68,5 %).
- **Escalada hacia el espectador** (táctica 13): rata → gato → nutrias marinas → humanos → tú. Cada paso es más grande y más cercano.
- **Antes de producir:** comprobar que ya hay Shorts virales sobre *Toxoplasma* ("zombie rat parasite"). Con vidIQ cuesta créditos; también se puede buscar a mano en YouTube.

## Guion para ElevenLabs

Está en `narration.txt`, listo para pegar con la voz de Liam. Son **169 palabras**: al ritmo del pulpo (3,27 palabras/s) dura **~52 s**, dentro de los 48–55 s que pidió el usuario (el goldfish duró 55 s con 82 % visto). Después de grabar se mide la toma: si pasa de 55 s, se acelera con `atempo`.

Solo 2 de las 13 frases llevan [serious] (táctica 2: más energía). El gancho va [surprised], no susurrado (lo que se aprendió con la avispa).

**El espectador entra en el segundo 4** ("And it might be in yours too") y la duda se cierra en el 25 ("So, is it in you?"), justo después de que el gato se come a la rata. Es el punto más temprano donde cabe sin cortar la historia de la rata. Es la táctica 1 (lo más extraordinario primero: para el espectador, que el parásito pueda estar en su cerebro) con la 9 (un misterio que se presenta y vuelve después). Al cerrarse abre otra duda ("How?"), y el video sigue explicando cómo llegó hasta él.

| Segundo aprox. | Frase | Duda que queda abierta | Táctica |
|---|---|---|---|
| 0–3,1 | This rat is walking straight toward a cat. On purpose. | ¿Por qué lo hace? | 1 (lo extraordinario primero), 17 (contraintuitivo) |
| 3,1–7,6 | Something hiding in its brain is steering it. And it might be in yours too. | ¿Qué es? ¿Lo tengo yo? (se cierra en el 25) | 1, 9 (misterio), 10 (lo que está en juego). Sigue con la misma imagen (regla 1 de la pitón) |
| 7,6–11,6 | A parasite. And it only wants one thing: to get inside a cat. | ¿Por qué un gato? | 4 (antagonista con objetivo) |
| 11,6–15,0 | Because a cat's gut is the only place it can mate. | ¿Cómo lo consigue? | 3 (dato → duda → dato) |
| 15,0–20,2 | So it switches off the rat's fear of cat smell. Some rats are even drawn to it. | ¿La rata se salva? | 14 (lo que puede salir mal) |
| 20,2–22,9 | And it still fears everything else. Just not cats. | ¿La rata se salva? | 17 (contraintuitivo) |
| 22,9–25,4 | The cat eats the rat. The parasite wins. | ¿Y lo mío? | Fin del primer acto. **Cambia la música** (táctica 12) |
| 25,4–29,1 | So, is it in you? About one in three humans carry it. | ¿Cómo llegó a mí? | 9 (el misterio vuelve), 10 |
| 29,1–34,3 | How? The cat poops out millions of new ones. And they don't stay in the litter box. | ¿Adónde van? | 3 (pregunta → dato), 13 (escalada) |
| 34,3–40,4 | They get into soil and water, and rain carries them to the sea, where they've been killing California's sea otters. | ¿Tan grave es? | 13 (escalada) |
| 40,4–43,7 | California even passed a law to put warnings on cat litter. | ¿Y qué me hace a mí? | 13 (los humanos reaccionan, como el segundo acto de la pitón) |
| 43,7–48,3 | Most never feel a thing. Scientists are still finding out what it does to us. | Queda abierta (para los comentarios) | 3, 9 |
| 48,3–51,7 | So if a parasite were steering you… would you even notice? | Pregunta final; bucle al fotograma 0 | Bucle |

Comprobaciones de las reglas de `RETENCION.md`:
- El final de la rata no se cuenta antes de tiempo: no muere hasta el segundo 23. Lo que el parásito nos hace a nosotros queda abierto hasta el final.
- El antagonista aparece en el segundo 8.
- No hay ninguna frase de "qué es y dónde vive". El nombre *Toxoplasma* no sale en la voz: va en la descripción.
- Mauricio no sale antes del segundo 10: aparece en el 25, cuando la pregunta llega al espectador.

## Los primeros 4 segundos

- **Fotograma 0:** de noche en una cocina o un callejón, con luz cálida de una ventana (luz ≥ 110). Una rata gris camina decidida hacia un gato enorme que la mira. La rata ya da pasos y el gato mueve la cola.
- **0–1,5 s:** zoom fuerte a la cara de la rata en "rat": ojos vidriosos, tranquila.
- **1,5–3,1 s:** contraplano de la cara del gato en "On purpose"; las pupilas se le estrechan.
- **3,1–6,1 s:** lupa de rayos X sobre la cabeza de la rata: un brillo verde enfermizo dentro del cerebro (mismo estilo que los rayos X de `wasp-art.js`).
- Comprobación antes de renderizar: `node tools/hook.js ../toxoplasma-rat/video.js` tiene que decir "Gancho OK".

## Los primeros 30 segundos: todo lo que ponemos

En la pitón, la mitad de la gente se fue antes del segundo 30 (de 107 % a 46 %), y lo peor fue entre los segundos 4 y 10 (−34 puntos). El usuario pidió poner de todo en ese tramo. Esto es lo que lleva:

| # | Qué | Dónde | Táctica |
|---|---|---|---|
| 1 | **El espectador entra en el segundo 4** ("And it might be in yours too") y la respuesta llega en el 25 ("So, is it in you?") | Voz | 1, 9, 10 |
| 2 | **Una duda nueva cada 3–5 s** (columna "Duda que queda abierta" del guion) | Voz | 3 |
| 3 | **El peligro nunca sale de pantalla.** Cada plano que explica (rayos X, parásito, intestino) dura 3 s como máximo y vuelve a la rata, cada vez más cerca del gato | Montaje | 14, 15 |
| 4 | **Una barra de progreso abajo en todo el video** (idea del usuario): delgada, naranja y amarilla, se llena a la par del video para que se vea cuánto falta. Es `progressBar:true` en el `video.js`. La rata que se acerca al gato ya se ve en la propia imagen, así que no lleva una segunda barra | Imagen | 13 |
| 5 | **Un latido que se acelera** a medida que la rata se acerca, y que se corta de golpe cuando el gato salta | Sonido | 12, 14 |
| 6 | **Golpe de sonido en el fotograma 0** (`intro`) y música sigilosa que se corta en el segundo 22,9 | Sonido | 12 |
| 7 | **Al menos 3 planos entre los segundos 4 y 10,** cada uno con un zoom fuerte en su palabra clave ("steering", "yours", "parasite") | Montaje | Reglas de `ESTADO.md` |
| 8 | **Un plano nuevo cada 2–3 s** que cambia por dentro cada 1–2 s, como en la avispa | Montaje | `ESTILO_ILUSTRADO.md` |
| 9 | **Sin pausas en la voz:** ningún silencio de más de 0,3 s antes del segundo 30 (se recortan con `words.json`, como en la avispa) | Voz | 5 |
| 10 | **Mauricio aparece en el 25,** justo cuando la pregunta llega al espectador: es un cambio de imagen en el punto donde la pitón seguía perdiendo gente | Imagen | Regla 2 de la pitón (no antes del 10) |

## Escenas (borrador, se ajusta a la voz grabada)

**Hecho en la v1:** 28 planos en `Mauricio-New-Plantels/toxo-art.js` (escenas `tWalk` … `tAsk`, más `tLoop` y `tThumb`), cada uno con su palabra de `words.json`. Estilo limpio y plano: casa crema, rayos X azul marino, parásito verde neón. Cada palabra cambia algo en la imagen y la cámara nunca está quieta (zoom, golpe de zoom, giro, paneo). El fotograma 0 ya enseña a la rata caminando hacia el gato (táctica 1) y pasa la prueba del gancho: luz 179, contraste 53, movimiento 26. El último fotograma es el primero (bucle). La tabla de abajo es el plan original.


| Tiempo aprox. | Escena | Zoom fuerte |
|---|---|---|
| 0–3,1 | La rata camina hacia el gato (fotograma 0) | A la rata en "rat"; al gato en "purpose" |
| 3,1–7,6 | Rayos X: algo verde brilla dentro del cerebro de la rata; en "yours", el mismo brillo verde en la silueta de una cabeza humana | Al brillo en "steering"; a la cabeza en "yours" |
| 7,6–11,6 | El parásito de cerca: una media luna verde que se mueve entre neuronas; corte a la rata, más cerca del gato | Al parásito en "parasite" |
| 11,6–15,0 | Dentro del intestino del gato: los parásitos se juntan y salen huevos; corte a la rata, más cerca | En "mate" |
| 15,0–20,2 | Rayos X: la zona del miedo de la rata se apaga (rojo → gris); la rata huele orina de gato y se acerca contenta | En "switches off" y en "drawn" |
| 20,2–22,9 | La rata se asusta con una sombra, un ruido o un búho, pero sigue tranquila hacia el gato | En "Just not cats" |
| 22,9–25,4 | Sombra del gato que salta; corte a negro con un golpe | En "wins" |
| 25,4–29,1 | Mauricio con su gato en brazos se queda helado; rayos X de su cabeza con un brillo verde; "1/3" grande con filas de siluetas, una de cada tres brilla verde | A la cabeza de Mauricio en "you"; al número en "one in three" |
| 29,1–34,3 | Mauricio limpia el arenero; zoom al arenero: millones de puntitos verdes; luego un gato callejero en un jardín | Al arenero en "millions" |
| 34,3–40,4 | Los puntitos en la tierra de un huerto y en un charco; la lluvia los arrastra por una calle, un río y el mar; una nutria marina flota con un erizo en el pecho y los puntitos la rodean | A la nutria en "otters" |
| 40,4–43,7 | Una bolsa de arena para gatos con un sello de advertencia que cae encima | En "law" |
| 43,7–48,3 | Rayos X de una cabeza humana: puntitos verdes quietos; un signo de interrogación | En "still" |
| 48,3–51,7 | Mauricio pregunta mirando a cámara; vuelta al fotograma 0 (bucle) | — |

Solo números en pantalla ("1/3"); nada de palabras dibujadas.

## Música y sonido (táctica 12)

Hecho así en la v1 (`out/toxoplasma-rat_with_music.mp4`):

- **0–22,7 s:** *Sneaky Snitch* (Kevin MacLeod, CC BY 4.0), ligera y sigilosa mientras la rata se acerca. Golpe `intro` en el fotograma 0.
- **14,8–22,5 s:** un latido (`heart`) que se acelera desde el interruptor del miedo hasta el mordisco.
- **22,7 s ("eats"):** la música se corta en seco con el mordisco (`crunch` + `boom`) y la pantalla se va a negro en "rat".
- **23,5 s ("The parasite wins"):** entra *Investigations* (Kevin MacLeod, CC BY 4.0), más oscura y de misterio, hasta el final.
- Las dos pistas recortadas están en `music_a.mp3` y `music_b.mp3`. El crédito va en la descripción (`upload.md`).
- El kit ya mezcla dos pistas: `--music2 song.mp3 --music2-at 23.54`, con `--music-end 22.68` para dejar el mordisco sin música (ver `Mauricio-New-Plantels/README.md`).

Render:

```bash
cd Mauricio-New-Plantels && node tools/build.js ../toxoplasma-rat/video.js --music ../toxoplasma-rat/music_a.mp3 --music-vol 0.2 --music-end 22.68 --music2 ../toxoplasma-rat/music_b.mp3 --music2-at 23.54 --music2-vol 0.2
```

## Título y miniatura (ideas, se deciden después del video)

- **Título:** *Why this rat walks straight up to a cat*. Abre una pregunta y repite la primera frase del video.
- **Miniatura:** la rata nariz con nariz con una cara de gato enorme, el cerebro de la rata brillando verde, y 2 palabras: "ZOMBIE RAT" o "MIND CONTROL".
- **Comentario fijado:** "Cat owners: did you know this? 👇"

## Datos verificados y matices

- **"Something in its brain is steering it" y "it switches off the rat's fear of cat smell. Some rats are even drawn to it":** Berdoy, Webster y Macdonald, "Fatal attraction in rats infected with *Toxoplasma gondii*" (*Proceedings of the Royal Society B*, 2000). Las ratas sanas evitan el olor de gato; las infectadas dejan de evitarlo y algunas hasta se acercan. El cambio es muy específico: siguen teniendo miedo de los espacios abiertos. En 2011 se vio que el olor de gato activa en ellas zonas del cerebro relacionadas con la atracción sexual.
- **"And it still fears everything else. Just not cats":** el cambio es muy específico. Las ratas infectadas siguen teniendo miedo de los espacios abiertos, y las revisiones dicen que no cambian el olfato, el aprendizaje, el miedo condicionado, el rango social ni el éxito al aparearse. "Everything else" simplifica eso.
- **"And it might be in yours too":** es una posibilidad real para cualquier espectador: se estima que al menos un tercio de la humanidad lo tiene, y en las personas también forma quistes en el cerebro y los músculos. "Might" es exacto, no un matiz de más.
- **"Something hiding in its brain":** el parásito forma quistes en el cerebro de los roedores; los estudios citan el de 2000 como prueba de que entra en el cerebro.
- **"California even passed a law to put warnings on cat litter":** es la ley AB 2485 (ver abajo). Es exacto: la ley obliga a poner un aviso.
- **"On purpose" y "it only wants one thing":** es una dramatización. Que el parásito "manipule" a la rata para llegar al gato es la hipótesis más aceptada, no un hecho demostrado. Los experimentos usaron olor (orina) de gato en corrales, no gatos vivos.
- **"A cat's gut is the only place it can mate":** los felinos (gatos domésticos y sus parientes) son los únicos huéspedes definitivos: solo en su intestino se reproduce sexualmente. En otros animales (ratas, aves, ganado, humanos) se multiplica sin aparearse y forma quistes.
- **"The cat poops out millions of new ones":** según los CDC, los gatos pueden soltar millones de parásitos en las heces durante hasta 3 semanas después de infectarse. Normalmente solo los sueltan durante 1–3 semanas.
- **"They get into soil and water":** según los CDC, la gente se contagia sobre todo al tragar sin querer parásitos de heces de gato que están en la tierra, el agua o verduras sin lavar, o al comer carne poco cocida de animales infectados (que a su vez se infectaron así). Por eso la voz responde el "How?" con la tierra y el agua, no con el arenero de casa.
- **"Rain carries them to the sea, where they've been killing California's sea otters":** la Universidad de California en Davis (Shapiro et al., *Proceedings of the Royal Society B*) analizó más de 100 nutrias marinas del sur varadas entre 1998 y 2015. Rastreó las cepas que las mataban hasta gatos asilvestrados y un lince rojo de las cuencas cercanas. Los ooquistes de las heces llegan al mar con la lluvia.
- **La ley de California:** la ley AB 2485 (2006) añadió la sección 4501 al Código de Pesca y Caza. Desde el 1 de enero de 2007, la arena para gatos que se vende en California tiene que llevar un aviso. Una de las frases permitidas pide no tirarla al inodoro ni a las alcantarillas. No pude leer el texto completo para confirmar si todas las frases permitidas lo dicen.
- **"About one in three humans carry it":** varias revisiones estiman que infecta al menos a un tercio de la población mundial (UC Riverside: ~30 % se ha infectado alguna vez). Cambia mucho según el país (del 2 % al 90 %). En EE. UU., más de 40 millones de personas, según los CDC.
- **"Most never feel a thing":** en personas con el sistema inmune sano suele no dar síntomas y queda latente de por vida.
- **"Scientists are still finding out what it does to us":** se estudia si la infección latente tiene efectos sutiles en el cerebro o la conducta. Es una pregunta abierta.
- **No digas:**
  - Que te contagias por acariciar a tu gato o por dormir con él. La mayoría de las personas se infectan por carne poco cocida, verduras sin lavar, tierra o agua.
  - Que causa enfermedades mentales, accidentes de coche o "más riesgos": son correlaciones discutidas.
  - Que solo los gatos domésticos matan a las nutrias: las cepas venían de gatos asilvestrados y de un lince rojo.
  - Que todos los avisos de la arena dicen "don't flush" (no lo pude confirmar).
  - Que se reproduce "solo" en gatos sin matiz: sin aparearse, se multiplica en muchos animales.
- **Por confirmar antes de ponerlo en la descripción:** el consejo de los CDC a las embarazadas de no cambiar el arenero si es posible.

## Resultados (v1, publicado el 18 dic 2026 hacia las 12:00)

Primeras ~5 horas (hasta las 17:08), 537 vistas interesadas. Miniatura del usuario: cara de gato, rata con el cerebro verde marcado con círculo y flecha rojos, "ZOMBIE RAT".

| Video | Se quedaron para mirar | Duración promedio | Parte vista |
|---|---|---|---|
| Tortuga | 49,7 % | 0:36 de 0:51 | ~71 % |
| Pitón (2 días) | 61,2 % | 0:30 de 0:54 | 57 % |
| Pulpo v3 (3 h, 591 vistas) | 68,5 % | 0:32 de 0:48 | ~67 % |
| **Rata v1 (5 h, 537 vistas)** | **~50 % (leído de la barra, falta el número exacto)** | **0:34 de 0:50** | **~69 %** |
| Goldfish (40K, referencia) | 75,4 % | | 82 % |

- La parte vista (~69 %) está entre las mejores de los últimos videos, pero todavía lejos del 80 % que necesitan los que pasan la prueba.
- "Se quedaron para mirar" parece el punto débil: unos 18 puntos menos que el pulpo. Se decide en el primer segundo, con el fotograma 0 y "This rat". Hipótesis: el fotograma 0 es un plano general claro con la rata pequeña; el del pulpo era un primer plano. Se confirma con la curva de retención (si la caída grande está en los segundos 0–2).
- 12 me gusta (2,2 %) y 2 veces compartido (el pulpo: 0).
- Las vistas subieron de golpe hacia las 13:30 y se aplanaron cerca de 540: la prueba inicial. Falta ver si YouTube lo empuja en las próximas 24–48 h.
- Pendiente: el porcentaje exacto de "se quedaron para mirar" y la curva de retención (Studio tarda hasta 2 días).

## Fuentes

- Berdoy, Webster y Macdonald, "Fatal attraction…" (2000): https://pmc.ncbi.nlm.nih.gov/articles/PMC1690701
- El olor de gato activa zonas de atracción sexual (2011): https://pubmed.ncbi.nlm.nih.gov/21858053/
- Ciclo de vida, felinos como únicos huéspedes definitivos (CDC DPDx): https://www.cdc.gov/dpdx/toxoplasmosis/index.html
- Millones de parásitos en las heces, 40 millones en EE. UU. (CDC): https://www.cdc.gov/toxoplasmosis/about/index.html
- Cómo se contagia (CDC): https://www.cdc.gov/toxoplasmosis/causes/index.html
- ~30 % de la humanidad (UC Riverside): https://ehs.ucr.edu/toxoplasma
- Un tercio de la población mundial, latencia (revisión): https://pmc.ncbi.nlm.nih.gov/articles/PMC4157368
- Nutrias marinas y gatos (UC Davis): https://www.ucdavis.edu/news/whats-killing-sea-otters-scientists-pinpoint-parasite-strain
- National Geographic, nutrias y toxoplasmosis: https://www.nationalgeographic.com/animals/article/sea-otters-toxoplasmosis-parasites-california
- Ley AB 2485 (texto aprobado): https://www.defenders.org/sites/default/files/publications/ab_2485.pdf
