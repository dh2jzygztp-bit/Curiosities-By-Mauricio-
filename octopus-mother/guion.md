# El pulpo madre: guion y plan

Siguiente video después de la pitón de Birmania (16 dic 2026). Tres versiones:

- **v1 y v2 (17 dic 2026):** la historia de la madre que empolló 4 años y medio. La v2 se animó entera (47,2 s, commit `e612042`), pero no daba razón para verla completa.
- **v3 (17 dic 2026, esta):** la misma historia contada como terror real. Su propio cerebro le ordena morir.

## Por qué cambió todo (v3)

Lo que dijo Mauricio al ver la v2: "no hay razón para verlo, el primer segundo es insípido… el animal no es tenebroso o alarmante, no hay amenaza alguna" y "la gente simplemente dice ehh, para qué más conocimiento".

- **La v2 era una lista de datos.** Nadie se queda por un dato: se queda por miedo, asco o peligro, y para saber cómo acaba. La pitón funcionó porque era una amenaza.
- **La pregunta principal se cerraba a los 21 s** ("¿sobreviven sus bebés?") y después cambiaba de tema (el jardín de 6.000 madres). Eran 14 s sin nada abierto.
- **El 55 % del video era la misma imagen:** el pulpo de frente sobre los huevos, tierno, con cara de sueño, en una pared gris.
- **La v3:**
  - **El enemigo está dentro de ella:** una orden de su propio cerebro la mata. Eso es amenaza real, y es un dato verificado.
  - **El primer segundo alarma:** un pulpo pálido en la oscuridad se lleva su propio brazo a la boca.
  - **Una cadena de preguntas abiertas:** ¿qué la mata? (0–40 s) → ¿cuánto aguanta una madre? (14–33 s) → ¿por qué existe ese interruptor? (45–51 s). La teoría más perturbadora llega al final.
  - **La madre de los 4 años y medio** ya no es el gancho. Es la prueba de cuánto puede resistir una madre.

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
4. **Nunca se repite la imagen del gancho antes del final.** La v2 la repitió en más de la mitad del video y se notó. En la v3, el encuadre del gancho sale solo al principio y en el bucle.
5. **Lo histórico va en una frase como máximo, y siempre después de un dato de hoy.** En la v3 es "When scientists removed them…", y 1977 solo sale en pantalla.

Siguen valiendo: un zoom anatómico por tramo, algo nuevo cada ~6 s, sin matices en la voz ("likely", "about"), y el último fotograma igual al primero (bucle).

## Guion para ElevenLabs (v3)

Está en `narration.txt`, listo para pegar. Son **158 palabras**. Al ritmo de la pitón (3,0 palabras/s) dura **~53 s**, dentro de los 46–55 s.

| Segundo aprox. | Frase | Qué hace |
|---|---|---|
| 0–2,5 | This octopus is eating her own arms. | **Gancho:** se ve desde el fotograma 0 |
| 2,5–4,5 | And her own brain told her to. | **Amenaza 1:** el enemigo está dentro (se contesta en el 40) |
| 4,5–8,5 | The moment an octopus mom lays her eggs, a switch in her head turns on. | Profundiza el gancho (regla 2) |
| 8,5–14 | She stops eating. Some rip off their own skin. And by the time her babies hatch, she's dead. | La amenaza completa |
| 14–16 | So how long can a mother fight it? | **Pregunta 2** |
| 16–20 | Almost a mile down, one mom guarded her eggs for four and a half years. | La madre récord |
| 20–24 | Crabs walked right up to her. No one ever saw her eat. | Depredadores alrededor; ella no come |
| 24–26 | Each visit, she was paler. | Se apaga |
| 26–29 | Inside the eggs, tiny eyes appeared. | Zoom anatómico: el embrión |
| 29–33 | On the last visit, she was gone. Her eggs had hatched. | **Respuesta 2** |
| 33–36 | And that switch? Two tiny glands between her eyes. | **Respuesta 1** |
| 36–41 | When scientists removed them, mothers left their eggs, started eating, and lived for months. | Prueba con giro |
| 41–49 | So why would nature build a switch that kills the mom? One theory: so a starving mother doesn't eat her own babies. | **Pregunta 3** y la teoría que perturba |
| 49–53 | If you were her, would you take it out? | Pregunta final y bucle |

Después de grabar, mide la toma: si pasa de 55 s, acelérala con `atempo` como la tortuga.

## Los primeros 4 segundos

- **Fotograma 0:**
  - Primer plano de un pulpo pálido y verrugoso de perfil, enorme en el encuadre, recortado por la luz dura de un foco contra agua azul petróleo oscura.
  - Uno de sus brazos se curva hacia la boca; la punta está desgarrada.
  - Hay manchas de piel arrancada en el manto.
  - Dentro de su cabeza brillan dos glándulas naranjas, como una alarma.
  - El ojo tiene la pupila rajada y mira a cámara.
  - Ya hay movimiento: el brazo se acerca a la boca, laten las glándulas, caen partículas.
  - Sin número grande: la frase lo dice todo.
- **0–1,5 s:** zoom fuerte del cuerpo entero a la punta del brazo en la boca.
- **2,5–4,5 s ("her own brain told her to"):** zoom anatómico a su cabeza; las glándulas laten en rojo.
- **Comprobación antes de renderizar:** `node tools/hook.js ../octopus-mother/video.js` (luz ≥ 110, contraste ≥ 50, movimiento ≥ 25). El pulpo pálido y grande en el encuadre da la luz; el fondo puede ser oscuro.

## Escenas (v3 final, voz de 48,28 s)

Cada escena es un encuadre distinto. Hay un zoom fuerte en cada ventana donde la gente se iba antes.

| Tiempo | Frase | Escena | Zoom fuerte |
|---|---|---|---|
| 0–2,96 | This octopus is eating her own arms. | Fotograma 0: la madre pálida y rasgada con su propio brazo en el pico, con los huevos colgando encima. | Al pico en "eating"; anillo rojo en la punta mordida en "arms". |
| 2,96–5,26 | And her own brain told her to. | Lupa de rayos X sobre su cabeza: ojo, cerebro rosa y glándula. | Al cerebro en "brain"; la glándula se enciende en "told" y la orden baja naranja por los ocho brazos. |
| 5,26–9,40 | The moment an octopus mom lays her eggs, a switch in her head turns on. | Plano general de la cueva, ella aún sana; los cordones de huevos crecen del techo. | A su cabeza en "switch"; alarma roja en "on". |
| 9,40–12,36 | She stops eating. Some rip off their own skin. | Perfil: un cangrejo pasa bajo su pico y ella ni se mueve. | Al manto en "rip": se abren las heridas y se desprende la piel. |
| 12,36–15,06 | And by the time her babies hatch, she's dead. | Plano alto: los huevos revientan y las crías salen; ella se vuelve gris, los brazos caen y cierra el ojo. | A su ojo muerto en "dead". |
| 15,06–16,86 | So how long can a mother fight it? | Mauricio, con el ojo gigante de la madre de las profundidades detrás. | — |
| 16,86–21,68 | Almost a mile down, one mom guarded her eggs for four and a half years. | Bajada desde el barco hasta 1.397 m; el robot enciende los focos sobre la madre morada; los años pasan de 2007 a 2011. | Hacia ella en "four". |
| 21,68–24,68 | Crabs walked right up to her. No one ever saw her eat. | Plano bajo: cangrejos oscuros se acercan desde los dos lados; lupa de rayos X con el estómago vacío. | A la lupa en "No one"; el estómago se pone rojo en "eat". |
| 24,68–26,62 | Each visit, she was paler. | Primer plano: los focos se apagan y vuelven en las visitas 1, 6, 12 y 18, y ella está cada vez más blanca. | Lupa a la piel en "paler". |
| 26,62–29,00 | Inside the eggs, tiny eyes appeared. | Un huevo a contraluz: el embrión con sus manchas de color que laten. | A los ojos en "eyes": tienen la misma pupila rajada que su madre. |
| 29,00–32,36 | On the last visit, she was gone. Her eggs had hatched. | Oscuro; los focos parpadean sobre la pared vacía, con su contorno punteado y las cápsulas rotas. | Al hueco en "gone"; a las cápsulas en "eggs"; las crías nadan hacia la cámara en "hatched". |
| 32,36–35,66 | And that switch? Two tiny glands between her eyes. | Un escáner barre los rayos X de su cabeza vista de frente: el cerebro en forma de mariposa y las dos glándulas. | A las glándulas en "Two" ("2"); anillos en "glands"; los ojos se iluminan. |
| 35,66–36,98 | When scientists removed them, | "1977": dos pinzas arrancan las glándulas. | — |
| 36,98–40,48 | mothers left their eggs, started eating, and lived for months. | Ella deja los cordones, atrapa un cangrejo y se lo come; vuelve su color; "+5.75" (meses). | Al cangrejo en el pico. |
| 40,48–43,34 | So why would nature build a switch that kills the mom? | Mauricio, con la madre muerta y las crías detrás. | Destello rojo en "kills". |
| 43,34–46,70 | One theory: so a starving mother doesn't eat her own babies. | Contrapicado desde las crías: la madre hambrienta se cierne sobre ellas y un brazo baja hacia una. | Al brazo en "starving"; a la glándula en "doesn't" (el brazo se retira); las crías huyen en "babies". |
| 46,70–47,88 | If you were her, would you take it out? | Mauricio con unas pinzas y una glándula que brilla. | — |
| 47,88–48,28 | (fin de la pregunta) | Vuelve al fotograma 0 (bucle). | — |

"+5.75" son los 5,75 meses de más que vivieron las hembras de Wodinsky (1977).

## Título y miniatura (elegidos)

- **Título:** "Why this octopus eats her own arms" (elegido por el usuario). Abre una pregunta y repite la primera frase del video, así que lo que promete se cumple en los primeros segundos. El título y la miniatura dicen dos cosas distintas: el título, el horror; la miniatura, la causa.
- **Miniatura:** `thumbnail.jpg`, la del usuario: "HER BRAIN KILLS HER" con el pulpo metiéndose el brazo en la boca. La primera versión ("EATING HERSELF", hecha con el arte del video) está en `thumbnail_v1.png`.
- Descartados: "This Octopus Mom Eats Her Own Arms" (no abre ninguna pregunta), "Her own brain ordered her to die" y "Her brain has a switch that kills her after her eggs hatch" (repiten lo que dice la miniatura).

## Resultados (v3, publicado el 17 dic 2026)

Primeras 3 horas (18:39–21:36), 591 vistas interesadas:

| Video | Se quedaron para mirar | Duración promedio | Parte vista |
|---|---|---|---|
| Rana | 59,1 % | 0:29 de 0:57 | ~51 % |
| Tiburón | 60,3 % | 0:26 de 0:46 | ~57 % |
| Tortuga | 49,7 % | 0:36 de 0:51 | ~71 % |
| Pitón (2 días) | 61,2 % | 0:30 de 0:54 | 57 % |
| **Pulpo v3 (3 h)** | **68,5 %** | **0:32 de 0:48** | **~67 %** |
| Goldfish (40K, referencia) | 75,4 % | | |

- Es el mejor "se quedaron para mirar" desde el goldfish, y la segunda mejor parte vista después de la tortuga. Es el primero que mejora las dos cifras a la vez.
- 15 me gusta (2,5 %), 0 veces compartido. La pregunta final invita a comentar, no a compartir.
- Las vistas subieron rápido entre las 20:00 y las 21:00 y después se aplanaron cerca de 590. Es la primera tanda de prueba del feed.
- Pendiente: la curva de retención (Studio tarda hasta 2 días). Mirar sobre todo los segundos 4–9 y 22–35. Compararla con la pitón, que perdió 31 puntos entre los segundos 4 y 9 (ver `burmese-python/guion.md`). El pulpo sigue con el mismo animal en la segunda frase ("And her own brain told her to") y Mauricio no sale hasta el segundo 15; el único riesgo en ese tramo es que kLay dura 4,1 s (5,3–9,4).

## Datos verificados y matices

- **"This octopus is eating her own arms" y "Some rip off their own skin":** en laboratorio, algunas hembras de pulpo de dos manchas de California (*Octopus bimaculoides*) se arrancan trozos de piel y se comen las puntas de sus brazos mientras se consumen. El artículo lo llama "autocanibalismo de las puntas de los brazos o de las ventosas" (Wang y Ragsdale, *Journal of Experimental Biology*, 2018). No todas lo hacen.
- **"Her own brain told her to" y "a switch in her head":** la orden viene de las glándulas ópticas, en la cabeza, junto al cerebro y entre los ojos; funcionan parecido a la hipófisis humana. Después de poner los huevos, la glándula cambia cómo produce el colesterol y fabrica más hormonas esteroides (Wang et al., *Current Biology*, 2022). "The moment" simplifica: en el pulpo de dos manchas el declive llega unos días después de la puesta.
- **"She stops eating… by the time her babies hatch, she's dead":** es el "espiral de la muerte" de las madres pulpo (Universidad de Chicago).
- **"One theory: so a starving mother doesn't eat her own babies":** es una hipótesis que se ha propuesto porque los pulpos son muy caníbales. Nadie sabe para qué sirve el espiral; por eso la voz dice "one theory".
- **El pulpo del gancho y la madre récord son especies distintas.** La voz los separa: "This octopus…" y luego "one mom".
- **"One mom guarded her eggs for four and a half years":** una hembra de *Graneledone boreopacifica* empolló sus huevos desde mayo de 2007 hasta septiembre de 2011: **53 meses**. Es el periodo de empollar más largo conocido de cualquier animal. El récord anterior de un pulpo era de 14 meses (*Bathypolypus arcticus*, en laboratorio). Los 53 meses son el mínimo observado: no se sabe cuándo empezó exactamente (Robison, Seibel y Drazen, *PLOS ONE*, 2014).
- **"Almost a mile down":** estaba a 1.397 m (4.583 pies) en el cañón de Monterey, frente a California central. Una milla son 1.609 m.
- **"Crabs walked right up to her. No one ever saw her eat":** el artículo dice que cangrejos litódidos y camarones estaban a menudo muy cerca de ella, y que no hay ninguna prueba de que las hembras coman mientras empollan.
- **Las visitas:** MBARI volvió al sitio 18 veces en esos cuatro años y medio (sirve para el contador en pantalla).
- **"Each visit, she was paler":** su manto pasó de morado pálido a casi blanco.
- **"Tiny eyes appeared":** los ojos oscuros de los embriones se veían dentro de las cápsulas hacia el mes 43.
- **"On the last visit, she was gone. Her eggs had hatched":** en la visita de septiembre de 2011 ella ya no estaba, y en la roca quedaban los restos rotos de las cápsulas vacías. Por los videos calcularon que eran entre 155 y 165 huevos.
- **Sus crías (dato para la pantalla o la descripción):** el artículo dice que sus crías son las más grandes y desarrolladas de todos los cefalópodos coleoideos conocidos (pulpos, calamares y sepias).
- **El jardín de pulpos (ya no sale en la voz de la v3; sirve para la descripción):** es el "Octopus Garden", a 3.200 m (1,99 millas) junto al monte submarino Davidson, frente a California central. Son pulpos perla (*Muusoctopus robustus*), otra especie. En 2018 se contaron más de 6.000; puede haber hasta 20.000. Anidan donde sale agua tibia de las grietas (Barry et al., *Science Advances*, 2023).
  - Allí los huevos tardan **1,8 años** de media. En el agua fría de alrededor (1,6 °C), los investigadores esperaban de 5 a 8 años, o más (MBARI). Dato para la descripción.
- **"Two tiny glands between her eyes" y "When scientists removed them…":** son las glándulas ópticas. En 1977, Jerome Wodinsky se las quitó a hembras de pulpo de dos manchas del Caribe (*Octopus hummelincki*) que empollaban y ya no comían. Abandonaron los huevos, volvieron a comer, algunas se aparearon de nuevo y vivieron unos **5,75 meses más**. Wang y Ragsdale (Universidad de Chicago, 2018 y 2022) vieron que, después de poner los huevos, la glándula fabrica más hormonas esteroides y cambia cómo se produce el colesterol.
- **No digas:**
  - Que "nunca comió" como hecho: nadie la vio comer, que es lo que dice la voz.
  - Que le ofrecieron un cangrejo y lo rechazó, o que se le nublaron los ojos: no lo pude confirmar.
  - "160 babies" como número exacto: es una estimación de 155–165.
  - Que la madre de los 53 meses murió delante de las cámaras: solo se sabe que desapareció ("she was gone").
  - Que la madre récord se comió los brazos: eso se vio en otra especie, en laboratorio.
  - Que todas las madres se arrancan la piel: la voz dice "some".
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
- Live Science, el espiral de la muerte: https://www.livescience.com/63911-octopus-moms-death-spiral.html
- Smithsonian, por qué se autodestruyen: https://www.smithsonianmag.com/smart-news/scientists-figure-out-why-female-octopuses-self-destruct-after-laying-eggs-180980088/
- Universidad de Washington, 2022: https://washington.edu/news/2022/05/12/octopus-cholesterol
