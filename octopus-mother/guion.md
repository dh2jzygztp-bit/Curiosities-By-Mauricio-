# El pulpo madre de los 53 meses: guion y plan

Siguiente video después de la pitón de Birmania (16 dic 2026). Es el primero escrito con las 5 reglas que salieron de las métricas de la pitón.

## Por qué este tema

- **Una sola pregunta abierta que dura:** "¿nacerán sus crías?" se abre en el segundo 12 y se contesta en el 22–24, igual que la tortuga ("¿es de la misma especie?", del 12 al 23). La tortuga es el video donde la gente vio más parte del video (~71 %).
- **Un récord animal del fondo del mar,** como el tiburón de Groenlandia (1.436 vistas).
- **Imágenes que se entienden al instante:** pulpo, huevos, crías, ojos dentro del huevo. Nada de ángulos raros.

## Lo que nos enseñó la pitón

| Video | Se quedaron para mirar | Duración promedio | Parte vista |
|---|---|---|---|
| Rana | 59,1 % | 0:29 de 0:57 | ~51 % |
| Tiburón | 60,3 % | 0:26 de 0:46 | ~57 % |
| Tortuga | 49,7 % | 0:36 de 0:51 | ~71 % |
| Pitón (primer día) | **60,8 %** | **0:30 de 0:54** | **57,0 %** |

- **Lo que funcionó y se queda:** el fotograma 0 con lo increíble ya a la vista, y la sorpresa oída antes del segundo 1,5. La pitón es la que mejor retuvo en el primer segundo de los cuatro.
- **Lo que falló:** entre los segundos 16 y 29 no quedaba ninguna pregunta abierta, el tema cambió a la historia de los años 80, y varias imágenes costaban de entender (el cráneo de lado, la mandíbula desde abajo, fondos negros largos). La duración promedio se quedó en 0:30.

## Las 5 reglas nuevas (además de las de la pitón)

1. **Siempre queda una pregunta abierta.** Antes de contestar una, se abre la siguiente.
2. **Hasta el segundo 10, solo se profundiza en el gancho.** Nada de cambiar de tema.
3. **Cada imagen se entiende en 1 segundo.** El zoom empieza en el animal real y se acerca sin cortes; se ve de frente o de lado. Fondos en penumbra azul, no negros.
4. **Nunca se repite la imagen del gancho antes del final.** La historia avanza: ella palidece, los huevos se vacían, aparece el jardín.
5. **Lo histórico va en una frase como máximo, y siempre después de un dato de hoy.** Aquí no hay ninguna frase histórica en la voz; 1977 solo sale en pantalla.

Siguen valiendo: un zoom anatómico por tramo, algo nuevo cada ~6 s, sin matices en la voz ("likely", "about"), y el último fotograma igual al primero (bucle).

## Guion para ElevenLabs v4

Está en `narration.txt`, listo para pegar. Son **150 palabras**. Al ritmo de la pitón (3,0 palabras/s) dura **~50 s**, dentro de los 46–55 s.

| Segundo aprox. | Frase | Qué hace |
|---|---|---|
| 0–3,6 | For four and a half years, this octopus guarded her eggs. | Gancho: "four and a half years" se oye antes del 1,5 |
| 3,6–5,6 | Longer than any animal ever recorded. | Récord |
| 5,6–8,3 | Almost a mile down, in the icy dark. | Profundiza el gancho: dónde |
| 8,3–11,9 | Crabs walked right up to her. Scientists never saw her eat. | Profundiza el gancho: el sacrificio |
| 11,9–13,9 | But would her babies ever hatch? | **Pregunta 1** (se contesta en el 22–24) |
| 13,9–17,9 | They came back eighteen times. She was always there, paler each time. | Tensión: el tiempo pasa y ella se apaga |
| 17,9–19,9 | Inside the eggs, tiny eyes appeared. | Zoom anatómico: el embrión |
| 19,9–21,9 | Then one day, she was gone. | **Pregunta 2** abierta antes de cerrar la 1: ¿dónde está? |
| 21,9–25,8 | Her eggs were empty. They'd hatched. The biggest octopus babies ever seen. | **Respuesta 1** |
| 25,8–30,5 | Right now, two miles down, six thousand mothers guard their eggs by warm springs. | **Segundo acto** con un dato de hoy |
| 30,5–33,8 | There, eggs hatch in under two years instead of five. | Número que choca |
| 33,8–36,4 | And every one of them will die. Why? | **Respuesta 2** y **pregunta 3** |
| 36,4–40,4 | Two tiny glands between their eyes tell their bodies to stop eating. | Zoom anatómico: las glándulas |
| 40,4–45,0 | Remove them, and a mother leaves her eggs, eats again, and lives for months. | **Respuesta 3** con giro |
| 45,0–49,7 | Would you give four and a half years, and your life, for your kids? | Pregunta final y bucle a la primera frase |

Después de grabar, mide la toma: si pasa de 55 s, acelérala con `atempo` como la tortuga.

## Los primeros 2 segundos

- **Fotograma 0:**
  - Primer plano del pulpo, morado pálido, abrazado a un racimo de huevos transparentes en forma de gota, pegados a una pared de roca.
  - Lo ilumina el foco del robot submarino: agua azul petróleo, no negra.
  - Dentro de los huevos ya se adivinan los pulpitos.
  - Número grande: **4.5 YEARS** (el único texto de la imagen).
  - Ya hay movimiento: ella ondula los brazos sobre los huevos, partículas cayendo en la luz.
- **0–1,5 s:** zoom fuerte hacia su ojo y los huevos.
- **Comprobación antes de renderizar:** `node tools/hook.js ../octopus-mother/video.js` (luz ≥ 110, contraste ≥ 50, movimiento ≥ 25).

## Escenas (un zoom anatómico por tramo)

| Segundos | Frase | Imagen | Número |
|---|---|---|---|
| 0–3,6 | For four and a half years… | Gancho de arriba | 4.5 YEARS |
| 3,6–5,6 | Longer than any animal… | Barra de tiempo: la suya cruza la pantalla; el récord anterior (14 meses) se queda corto | 53 vs 14 meses |
| 5,6–8,3 | Almost a mile down… | La cámara baja sin cortes por la pared del cañón, de la superficie hasta ella; un medidor de profundidad corre | 1.397 m |
| 8,3–11,9 | Crabs walked right up… | Un cangrejo camina hasta su brazo, ella no se mueve. Rayos X de su cuerpo: el estómago vacío. Mauricio pequeño en un rincón, sorprendido | — |
| 11,9–13,9 | But would her babies ever hatch? | Zoom a un huevo: una silueta diminuta dentro, con "?" | ? |
| 13,9–17,9 | They came back eighteen times… | El foco del robot se enciende una y otra vez; contador de visitas 1→18; su piel pierde color en cada visita (zoom a las células de color que se apagan) | 18 |
| 17,9–19,9 | Inside the eggs, tiny eyes appeared. | **Zoom anatómico:** dentro del huevo, el embrión con dos ojos oscuros y el saco de yema | — |
| 19,9–21,9 | Then one day, she was gone. | La misma pared de roca, vacía; el foco barre la roca buscándola | — |
| 21,9–25,8 | Her eggs were empty… biggest octopus babies… | Cápsulas rotas y vacías; las crías salen nadando. Comparación de tamaño con una cría de pulpo normal | ~160 |
| 25,8–30,5 | Right now, two miles down, six thousand mothers… | La cámara sigue bajando hasta el "jardín": miles de pulpos nacarados sobre la roca, el agua tibia temblando sobre las grietas | 6,000 |
| 30,5–33,8 | …under two years instead of five. | Dos relojes de arena: el del agua tibia se vacía rápido, el del agua fría casi no se mueve | <2 vs 5 años |
| 33,8–36,4 | And every one of them will die. Why? | Las madres del jardín se apagan una a una; Mauricio con "?" | — |
| 36,4–40,4 | Two tiny glands between their eyes… | **Zoom anatómico en rayos X** a la cabeza: el cerebro, y dos glándulas naranjas entre los ojos que mandan ondas al cuerpo; la boca se cierra | 2 |
| 40,4–45,0 | Remove them, and a mother leaves her eggs… | Las glándulas se apagan en gris; la madre suelta los huevos, atrapa un cangrejo y come; un calendario suma meses | 1977 |
| 45,0–49,7 | Would you give four and a half years…? | Mauricio con linterna frente a la pared de roca; el último fotograma es igual al primero (bucle) | — |

## Título y miniatura (borrador)

- **Título:** "This octopus guarded her eggs for 4.5 years" (43 caracteres).
- **Miniatura:** el pulpo abrazado a los huevos, con los pulpitos visibles dentro, y "4.5 YEARS" en amarillo grande.

## Datos verificados y matices

- **"Four and a half years" y "longer than any animal ever recorded":** una hembra de *Graneledone boreopacifica* empolló sus huevos desde mayo de 2007 hasta septiembre de 2011: **53 meses**. Es el periodo de empollar más largo conocido de cualquier animal. El récord anterior de un pulpo era de 14 meses (*Bathypolypus arcticus*, en laboratorio). Los 53 meses son el mínimo observado: no se sabe cuándo empezó exactamente (Robison, Seibel y Drazen, *PLOS ONE*, 2014).
- **"Almost a mile down":** estaba a 1.397 m (4.583 pies) en el cañón de Monterey, frente a California central. Una milla son 1.609 m.
- **"Crabs walked right up to her. Scientists never saw her eat":** el artículo dice que cangrejos litódidos y camarones estaban a menudo muy cerca de ella, y que no hay ninguna prueba de que las hembras coman mientras empollan.
- **"They came back eighteen times":** MBARI volvió al sitio 18 veces en esos cuatro años y medio.
- **"Paler each time":** su manto pasó de morado pálido a casi blanco.
- **"Tiny eyes appeared":** los ojos oscuros de los embriones se veían dentro de las cápsulas hacia el mes 43.
- **"Then one day, she was gone. Her eggs were empty":** en la visita de septiembre de 2011 ella ya no estaba, y en la roca quedaban los restos rotos de las cápsulas vacías. Por los videos calcularon que eran entre 155 y 165 huevos.
- **"The biggest octopus babies ever seen":** el artículo dice que sus crías son las más grandes y desarrolladas de todos los cefalópodos coleoideos conocidos (pulpos, calamares y sepias).
- **"Two miles down, six thousand mothers… by warm springs":** es el "Octopus Garden", a 3.200 m (1,99 millas) junto al monte submarino Davidson, frente a California central. Son pulpos perla (*Muusoctopus robustus*), otra especie. En 2018 se contaron más de 6.000; puede haber hasta 20.000. Anidan donde sale agua tibia de las grietas (Barry et al., *Science Advances*, 2023).
- **"Under two years instead of five":** allí los huevos tardan **1,8 años** de media. En el agua fría de alrededor (1,6 °C), los investigadores esperaban de 5 a 8 años, o más (MBARI). "Instead of five" se queda corto a propósito.
- **"Every one of them will die":** las madres dejan de comer, viven de sus reservas y mueren cuando los huevos nacen.
- **"Two tiny glands between their eyes":** son las glándulas ópticas. En 1977, Jerome Wodinsky se las quitó a hembras de pulpo de dos manchas del Caribe (*Octopus hummelincki*) que empollaban y ya no comían. Abandonaron los huevos, volvieron a comer, algunas se aparearon de nuevo y vivieron unos **5,75 meses más**. Wang y Ragsdale (Universidad de Chicago, 2018 y 2022) vieron que, después de poner los huevos, la glándula fabrica más hormonas esteroides y cambia cómo se produce el colesterol.
- **No digas:**
  - Que "nunca comió" como hecho: nadie la vio comer, que es lo que dice la voz.
  - Que le ofrecieron un cangrejo y lo rechazó, o que se le nublaron los ojos: no lo pude confirmar.
  - "160 babies" como número exacto: es una estimación de 155–165.
  - Que la madre de los 53 meses murió delante de las cámaras: solo se sabe que desapareció.
  - Que el jardín es de la misma especie que ella.
  - Que quitar las glándulas "duplica la vida": la cifra fiable es de unos meses.
  - Un número exacto de la temperatura de las grietas: las fuentes no coinciden.

## Fuentes

- Artículo original (Robison et al., *PLOS ONE*, 2014): https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0103437
- MBARI, el pulpo de 4 años y medio: https://www.mbari.org/news/deep-sea-octopus-broods-eggs-for-over-four-years-longer-than-any-known-animal/
- National Geographic: https://www.nationalgeographic.com/science/article/octopus-cares-for-her-eggs-for-53-months-then-dies
- Mongabay: https://news.mongabay.com/2014/07/the-worlds-best-mother-meet-the-octopus-that-guards-its-eggs-for-over-four-years/
- Octopus Garden (Barry et al., *Science Advances*, 2023): https://pmc.ncbi.nlm.nih.gov/articles/PMC10446498
- MBARI, el jardín de pulpos: https://annualreport.mbari.org/2023/story/revealing-the-secrets-of-a-deep-sea-octopus-nursery
- NPR, más de 6.000 pulpos: https://www.npr.org/transcripts/1195028955
- Glándula óptica, 5,75 meses más (*Journal of Experimental Biology*, 2018): https://cob.silverchair.com/jeb/article/221/19/jeb191726/33822/Signalling-cocktail-secures-octopus-mum-s-fate
- Universidad de Chicago, 2018: https://www.uchicagomedicine.org/forefront/biological-sciences-articles/the-grim-final-days-of-a-mother-octopus
- Universidad de Chicago, 2022: https://news.uchicago.edu/story/what-causes-octopus-death-spiral-new-study-points-changes-cholesterol-production
