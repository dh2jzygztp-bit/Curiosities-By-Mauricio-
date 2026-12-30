# Never Clean Your Ears Before a Haircut (Short en 3D, con Blender)

**Por qué este tema:** es un error que hace casi todo el mundo, y de los que medimos el 30 dic es el que mejor va en canales como el nuestro: 7 de 20 pasaron de 10.000 (`../ESTADO.md`, "Evaluación del canal"). Con "stop cleaning your ears" pasan 3 de 5; con "cotton swab eardrum", 5 de 11.

**Es el primero de los cinco Shorts en 3D con contorno** (el usuario eligió "Hisopo en 3D" el 30 dic y pidió hacerlo con Blender). Si ninguno de los cinco pasa de 5.000 vistas a los tres días, la idea era mala y se cambia.

**Estado (30 dic):** guion escrito y comprobado ("Guion OK"), Mauricio en 3D hecho y el primer plano animado. Falta que el usuario grabe la voz (ElevenLabs, Liam).

**La historia en una frase:** te limpias los oídos para que el barbero no vea la cera, el hisopo la empuja, el agua del lavado la hincha, te quedas sordo justo cuando te pregunta algo, dices que sí con la cabeza… y sales calvo.

## La cadena de preguntas (`../RETENCION.md`, sección 12)

| Pregunta | Se abre | Se responde |
|---|---|---|
| 1. ¿Cómo puede dejarte calvo limpiarte los oídos? | "You cleaned your ears... and now you're bald." (0) | "You smiled... and you nodded." (25,6) |
| 2. ¿Adónde se fue el resto de la cera? | "But that was just the crumbs." (8,4) | "Every twist packed the wax in…" (13,5) |
| 3. ¿Qué pasó cuando te lavaron el pelo? | "You could still hear... until he washed your hair." (16,4) | "The wax drank the water, swelled…" (19) |
| 4. ¿Qué te preguntó el barbero? | "Right then, he asked you a question." (21,9) | "I asked: same as mine?" (47,8) |
| 5. ¿Por qué le dijiste que sí? | "You smiled... and you nodded." (25,6) | "And you nodded... because this morning..." (49,3) |
| 6. Si no es con otro hisopo, ¿cómo se destapa? | "…reaching for another swab." (27,1) | "So a doctor vacuums it out." (40,3) |
| 7. ¿Cómo iba a salir sola la cera? | "And that wax was already leaving." (32,9) | "The skin in there crawls outward…" (34,6) |
| 8. ¿Por qué te dejó justo así? | "You march back, and ask the barber why." (43,5) | "I asked: same as mine?" (47,8) |

`questions.txt` guarda la cadena y `python3 tools/script.py ../haircut-ears/narration.txt --story 27` la comprueba.

## Guion para ElevenLabs

Está en `narration.txt` (177 palabras, unos 51 s).

## Las reglas (`../RETENCION.md`, sección 8)

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | La máquina ya te ha rapado media cabeza |
| 2. La primera frase habla de ti y te pasa algo | "You cleaned your ears... and now you're bald." |
| 3. Un plano por frase, sin pregunta final | 28 frases, todas se pueden actuar; acaba en bucle |
| 4. El tema | Limpiarse los oídos con un hisopo: lo hace casi todo el mundo |
| 5. La cadena de preguntas | Ocho, sin un solo hueco |
| El inicio más simple | Una persona, una máquina, un fondo liso |

**El giro:** el barbero es calvo. Su cabeza no puede salir en pantalla antes del segundo 45,8: hasta entonces, solo manos, bata y bigote.

## Lo que cuentan los demás, y qué hacemos nosotros

Leídos sus títulos y descripciones (las voces no se oyen desde aquí). Ninguno une el hisopo con la barbería.

| Idea | En el nuestro |
|---|---|
| "Empuja la cera más adentro" | Una sola frase, y con imagen propia: se carga como un cañón |
| "La piel es una cinta transportadora" y "masticar ayuda" | Sin cinta ni masticar: la piel "se arrastra, tan rápido como te crecen las uñas" |
| "Un golpe rompe el tímpano" | No se rompe nada; solo se dice qué hay detrás del tapón |
| Los 34 niños al día, el aceite de oliva, el inventor del bastoncillo, el tapón de la ballena | Fuera |
| El algodón que se queda dentro | Fuera |

**Comprobación (30 dic):** contra 19 videos del tema, ni una frase de 5 palabras seguidas en común.

## Los planos (borrador)

Estilo tranquilo: cada plano sigue su frase con una sola acción, lo principal grande y delante, el fondo con detalles pero quieto.

| Segundo | Frase | Qué pasa en pantalla |
|---|---|---|
| 0,0 | You cleaned your ears... and now you're bald. | Fotograma 0: media cabeza rapada, la máquina empuja el tupé; en "bald" cae el resto y te quedas mirando |
| 2,3 | You didn't want the barber to see what's in there. | Esa mañana, delante del espejo: te estiras la oreja y asoma algo amarillo |
| 5,2 | So you grabbed a cotton swab. | Sacas el hisopo del bote como una espada |
| 6,9 | It came out yellow. | La punta amarilla, enorme, delante de tu cara |
| 8,1 | Perfect. | Sonrisa de anuncio |
| 8,4 | But that was just the crumbs. | Unas miguitas en el algodón; la cámara entra en la oreja |
| 10,1 | The rest went the other way. | Dentro, la bola de cera rueda hacia el fondo |
| 11,8 | Your ear is a dead end. | El túnel se acaba: al final, el tímpano |
| 13,5 | Every twist packed the wax in, like loading a cannon. | El hisopo carga la bola en un cañón, a golpes |
| 16,4 | You could still hear... until he washed your hair. | La música pasa por una rendija; en "washed" cae el agua |
| 19,0 | The wax drank the water, swelled, and plugged your ear. | La bola bebe, se hincha y encaja: silencio |
| 21,9 | Right then, he asked you a question. | Solo el bigote moviéndose: "wah, wah, wah" |
| 23,9 | So you did what everybody does. | Tu cara de no haber oído nada |
| 25,6 | You smiled... and you nodded. | Sonríes, dices que sí; detrás se enciende la máquina |
| 27,1 | Now you're home, bald, still plugged, reaching for another swab. | En casa, calvo, la mano va al bote |
| 30,0 | Don't. | La mano se congela |
| 30,3 | Behind that plug is your eardrum. | El tapón visto de lado y, detrás, el tímpano |
| 32,0 | Thin as paper. | Tiembla como una hoja |
| 32,9 | And that wax was already leaving. | La bola de cera sale andando con una maleta |
| 34,6 | The skin in there crawls outward, as fast as your nails grow, taking it along. | El suelo del túnel la lleva hacia la luz |
| 38,9 | You kept pushing it back. | Llega el hisopo y la devuelve al fondo |
| 40,3 | So a doctor vacuums it out. | Una doctora con una aspiradora diminuta |
| 42,1 | Pop. | La bola sale volando |
| 42,4 | You can hear again. | Vuelven los sonidos; te brillan los ojos |
| 43,5 | You march back, and ask the barber why. | Entras calvo y furioso; del barbero solo se ve la espalda |
| 45,8 | He points at his own bald head. | La cámara sube: es calvo, y le brilla la cabeza |
| 47,8 | "I asked: same as mine?" | Su carcajada |
| 49,3 | And you nodded... because this morning... | Tú diciendo que sí, con todo tu pelo; vuelve la máquina |
| (bucle) | | Media cabeza rapada: el fotograma 0 |

## Datos

Casi todas las páginas se han leído solo en los resúmenes del buscador (30 dic).

- **El hisopo empuja:** es "más un desatascador que un cepillo" ([Houston Methodist](https://www.houstonmethodist.org/blog/articles/2026/jul/better-ways-to-clean-your-ears-than-using-cotton-swabs/)) y la cera acaba apretada contra el tímpano ([Harvard Health](https://www.health.harvard.edu/a_to_z/wax-blockage-of-the-ear-canal-a-to-z)).
- **El agua la hincha y tapa el oído: el dato más flojo.** Lo dicen empresas de audífonos ([Miracle-Ear](https://www.miracle-ear.com/hearing-diseases/ear-conditions/water-in-ear), [Amplifon](https://www.amplifon.com/ca/diseases-and-hearing-loss/ear-conditions/water-in-ear)); no encontramos un estudio médico que lo mida.
- **"You could still hear":** con el oído medio tapado (40–80 %) se pierden solo 10–17 dB en los agudos ([Roeser y otros, 2005](https://www.thieme-connect.com/products/ejournals/abstract/10.3766/jaaa.16.9.10)). Por eso no dice "lo oías todo".
- **El tímpano, fino como el papel:** 0,04–0,12 mm en el centro, y una hoja tiene más o menos 0,1 mm (medidas citadas en el estudio de [Van der Jeught y otros, 2013](https://link.springer.com/doi/10.1007/s10162-013-0394-z) y los que lo siguen).
- **La piel se arrastra hacia fuera** entre 0,04 y 0,2 mm al día ([Journal of Laryngology & Otology](https://www.cambridge.org/core/product/7C3A88C73C6905D65EE87282CCD76B14)); las uñas crecen 0,10–0,12 mm al día ([PubMed](https://pubmed.ncbi.nlm.nih.gov/19744178/)).
- **La aspiradora:** se llama microsucción y dura 15–20 minutos ([Bupa](https://www.bupa.co.uk/health/payg/gp-services/earwax-removal/microsuction), [Nuffield Health](https://www.nuffieldhealth.com/hospitals/chester/treatments/microsuction-earwax-removal)).
- **Se vuelve a oír:** casi siempre del todo ([MedlinePlus](https://medlineplus.gov/ency/article/000979.htm)); mejora el 83 % ([UCL](https://discovery.ucl.ac.uk/10164454/1/90.full.pdf)).
- **La barbería es inventada:** no es una noticia; es la historia con la que se cuentan los datos.

## Cómo se hace en 3D

`scene.py` tiene los planos, uno por nombre. Uno suelto, repartido en dos procesos:

```bash
python3 scene.py bald /ruta/fuera/del/repo --size 720x1280 --spp 8 --part 0/2
```

Cómo instalar Blender, qué trae el Mauricio en 3D y los tiempos: `../Mauricio-New-Plantels/blender3d/README.md`.
