# Why You Should Never Swallow Your Gum (Short)

**Por qué este tema:** es el segundo "Why" de la vida diaria (la línea que eligió el usuario el 29 dic). Se midió ese día contra el del pan con moho: "What Happens to Gum You Swallow?" lleva 665.000 vistas en 4 días en un canal de 205 suscriptores, y otros dos canales de 29 y 36 suscriptores van por 21.000 (3 días) y 10.000 (1 día). El grande del pan (579.000) ya tiene 21 días, y con "never cut the mold off" ningún canal chico de 7 llegó a ×5. **Ojo:** muchos del chicle se quedan en 1.200, así que el ángulo importa. Conviene subirlo antes del 31 de diciembre (menos de unos 6 días después del grande).

**Medido otra vez el 29 dic por la noche, con diez formas de decirlo:** el tema es más flojo de lo que parecía. Solo 5 de 54 canales chicos pasan de 10.000 (9 %) y el del medio saca lo normal suyo. El del oído y el bastoncillo va mucho mejor (12 de 36, 33 %). Se propuso al usuario cambiar el orden; está sin decidir (`../RETENCION.md`, sección 13).

**Estado:** guion escrito el 29 dic y comprobado ("Guion OK"). Falta la voz del usuario (ElevenLabs, Liam).

**La historia en una frase:** te tragas el chicle y sale mal, lo escupes y sale peor, así que te lo vuelves a tragar.

## La cadena de preguntas (regla nueva del usuario, 29 dic: `../RETENCION.md`, sección 12)

Es el primer guion escrito entero con ella. Siempre hay una abierta, y la siguiente se abre antes de que se responda la anterior.

| Pregunta | Se abre | Se responde |
|---|---|---|
| 1. ¿Qué está soplando ese globo? | "Your belly button just blew a bubble." | "It's the gum you swallowed in third grade." |
| 2. ¿Cómo va a salir de ahí? | "…wants out." (segundo 2) | "Gone in about two days." (segundo 22) |
| 3. ¿Por qué ruge, si no tienes hambre? | "Then your stomach growls…" (6) | "It's a broom." (17) |
| 4. ¿Por qué el estómago no puede con el chicle? | "So why not gum?" (11) | "Because it's rubber." (12) |
| 5. ¿Cuál es el límite? | "But that broom has a limit." (20) | "Doctors pulled it out like taffy." (36) |
| 6. ¿Qué tiene que ver tu cara con una valla? | "That's how your face ends up on a billboard." (28) | "Then they put the faces on billboards." (46) |
| 7. Entonces, ¿qué haces con el chicle? | "So you can't swallow it." (38) | "You swallow the evidence." (50), y eso hincha el globo del segundo 0 |

`questions.txt` guarda la cadena y `python3 tools/script.py ../gum-evidence/narration.txt --story 30` la comprueba.

## Guion para ElevenLabs

Está en `narration.txt` (176 palabras, unos 50 s).

## Las reglas (`../RETENCION.md`, sección 8)

| Regla | Cómo la cumple |
|---|---|
| 1. El fotograma 0 ya es el desastre | El globo rosa ya te está saliendo del ombligo |
| 2. La primera frase habla de ti y te pasa algo | "Your belly button just blew a bubble." |
| 3. Un plano por frase, sin pregunta final | 30 frases, todas se pueden actuar; acaba en bucle |
| 4. El tema | Le ha pasado a todo el mundo, y todo el mundo cree que se queda dentro siete años |
| 5. La cadena de preguntas | Siete, sin un solo hueco |
| El inicio más simple | Una persona, un globo, un fondo liso |

## Lo que cuentan los demás, y qué hacemos nosotros

Leídos 142 videos (títulos y descripciones; las voces no se oyen desde aquí), entre los de tragarse el chicle y los de los temas vecinos.

| Idea | Cuántos la cuentan | En el nuestro |
|---|---|---|
| "¿Se queda siete años?" y seguir un chicle por el cuerpo | 45 de 142, y todos los grandes | No se nombra. La duda sí está, porque es la que tiene todo el mundo: "third grade" (segundo 4) y "that's Tuesday" (24) |
| El niño de los 40 chicles (Ohio, 2023) | 10; el que más, 3.700 vistas | Fuera |
| El chicle de 5.700 años con ADN | 35; uno en 27.000 y los demás, de 1.800 para abajo | Fuera |
| El chicle iba a ser una llanta | 15, siempre como video aparte; ninguno lo une con tragárselo | Una frase: explica por qué el estómago no puede con él |
| El rugido es una escoba | Ninguno de los de tragarse el chicle | El nuestro |
| Las caras en las vallas de Hong Kong | Ninguno | El nuestro. Hay videos de una artista de Nueva York que hizo algo parecido |
| Un globo que sale del ombligo | Ninguno | El fotograma 0 |

**Comprobación:** ninguna frase de 5 palabras seguidas en común con esos videos, ni de 4 con nuestros 24 guiones anteriores.

## Los planos (borrador)

Como pidió el usuario el 29 dic: cada plano sigue su frase con una sola acción, lo principal grande y delante, el fondo dibujado pero quieto y en tonos suaves.

| Segundo | Frase | Qué pasa en pantalla |
|---|---|---|
| 0,0 | Your belly button just blew a bubble. | Fotograma 0: tú, con la camiseta levantada, mirando hacia abajo; del ombligo sale un globo rosa enorme |
| 2,0 | And whatever is blowing it... wants out. | El globo se desinfla y algo empuja la piel desde dentro |
| 4,0 | It's the gum you swallowed in third grade. | Tú de niño en el pupitre: gulp |
| 6,3 | Then your stomach growls... and you're not even hungry. | La barriga ruge y te tiembla la camiseta |
| 8,9 | It can melt a whole burger. | Dentro del estómago, una hamburguesa se derrite como un helado |
| 10,7 | So why not gum? | El chicle flota en el ácido, tan tranquilo |
| 11,8 | Because it's rubber. | Dos manos lo estiran y vuelve de golpe |
| 13,0 | The guy who invented it was trying to make tires. | El inventor empuja una carreta con una rueda rosa que se aplasta |
| 15,9 | And that growl? | Pegas la oreja a tu barriga |
| 16,7 | It's a broom. | Dentro, un conserje barre: cada escobazo es el rugido |
| 17,6 | Between meals, it sweeps out whatever you couldn't melt. | La escoba saca el chicle y un grano de maíz por la puerta |
| 19,9 | But that broom has a limit. | La escoba choca con algo rosa y enorme que no cabe en la pantalla |
| 21,6 | One piece? Gone in about two days. | Un chicle con maleta cruza la puerta; caen dos hojas del calendario |
| 23,6 | So that's not third grade in there... that's Tuesday. | El chicle de dentro lleva una etiqueta: TUESDAY. Tú escondes el paquete |
| 26,2 | And don't spit it out. | Vas a escupirlo en la acera y te quedas congelado |
| 27,7 | That's how your face ends up on a billboard. | Se enciende una valla gigante con tu cara |
| 30,3 | One boy found the limit. | Un niño muy orgulloso, vestido y de pie junto al orinal |
| 31,7 | His prize for using the potty was gum. | Le cuelgan un chicle como una medalla |
| 34,0 | He swallowed every piece. | Gulp, gulp, gulp |
| 35,2 | The broom quit. | El conserje mira la bola gigante, deja la escoba y se va |
| 36,0 | Doctors pulled it out like taffy. | Dos médicos tiran de una tira rosa larguísima que sale de detrás de una cortina; el niño, pulgar arriba |
| 37,8 | So you can't swallow it. | Tú, con el chicle entre dos dedos; la barriga dice que no |
| 39,2 | You can't spit it out. | Miras la acera: ahí está la valla |
| 40,6 | What's left? | Tú y el chicle se miran |
| 41,2 | In Hong Kong, they picked gum off the street and read the DNA. | Unas pinzas levantan un chicle de la calle y de él sale la hélice |
| 45,0 | Eyes... skin... freckles. | Una cabeza en blanco recibe cada cosa en su palabra |
| 45,8 | Then they put the faces on billboards. | La valla se enciende encima de la mancha de chicle |
| 47,8 | So you do the smart thing. | Miras a un lado y al otro |
| 49,6 | You swallow the evidence. | Gulp; la cámara baja a tu barriga y algo se mueve |
| (bucle) | | Sale el globo: el fotograma 0 |

## Textos

- **Título:** `Why You Should Never Swallow Your Gum`. De reserva: `What Happens to the Gum You Swallow` (es la forma que más sube ahora mismo).
- **Miniatura:** el globo del ombligo con "IT WANTS OUT".
- **Descripción:**

```
Real: one swallowed piece of gum is gone in about two days. Lots of it can stick together and block a kid's gut, so don't make it a habit. Wrap it in paper and bin it.

The Hong Kong faces were computer guesses made from DNA, not photos.

Sources: Cleveland Clinic, Mayo Clinic, Colorado State University (the growl), Pediatrics 1998 (the boy), South China Morning Post and TIME 2015 (the billboards), History.com (the tires)
```

- **Comentario fijado:** `The Hong Kong billboards were real (2015). So yeah... wrap it in paper 😅`

## Datos

Las páginas no se pueden abrir desde la nube: los datos salen de los resúmenes del buscador (29 dic).

- **Dos días:** un chicle tragado sale a las 40 horas, más o menos ([Cleveland Clinic](https://health.clevelandclinic.org/what-happens-when-you-swallow-gum/)). No se queda en el estómago ([Mayo Clinic](https://www.mayoclinic.org/digestive-system/expert-answers/faq-20058446)).
- **Es goma:** la lista de la FDA de lo que puede llevar la base del chicle incluye caucho natural, caucho de estireno-butadieno y caucho butílico ([21 CFR 172.615](https://codes.findlaw.com/cfr/title-21-food-and-drugs/cfr-sect-21-172-615/)). Los fabricantes no dicen cuál usan.
- **La llanta:** Thomas Adams probó a hacer caucho con el chicle que le consiguió el expresidente mexicano Santa Anna (llantas, botas); no funcionó y acabó vendiéndolo para mascar, hacia 1870 ([History.com](https://www.history.com/articles/chew-on-this-the-history-of-gum), [Smithsonian](https://www.smithsonianmag.com/legacy_blog/a-brief-history-of-chewing-gum/)). Las fechas cambian según quién lo cuente. Es el inventor del chicle *moderno*: mascar resina es mucho más viejo.
- **La escoba:** entre comidas, cada hora y media o dos horas, una onda recorre el estómago y el intestino y arrastra lo que no se digirió ([Universidad Estatal de Colorado](https://vivo.colostate.edu/hbooks/pathphys/digestion/stomach/mmcomplex.html)); la misma universidad dice que es la causa del rugido ([motilidad del intestino](https://vivo.colostate.edu/hbooks/pathphys/digestion/smallgut/motility.html)).
- **El niño:** tenía cuatro años y medio. De premio por ir al baño le daban dulces, sobre todo chicle; se tragaba de cinco a siete al día. Los médicos tuvieron que sacarle la masa, que era casi toda chicle y dejaba un rastro "como de caramelo estirado" ([Milov y otros, *Pediatrics*, 1998](https://pubmed.ncbi.nlm.nih.gov/9685468/); los detalles vienen de resúmenes del artículo). **Ya iba estreñido desde antes del chicle:** por eso el guion no dice que el chicle lo estriñó. Se dibuja vestido, sin nombre y sin burlarse de él.
- **Peligro real:** muy raro; hace falta mucho chicle, casi siempre en niños pequeños y con estreñimiento (Mayo Clinic).
- **Las vallas:** "The Face of Litter", Hong Kong, abril de 2015. Una campaña de limpieza recogió basura de la calle (chicles, colillas), un laboratorio leyó el ADN y sus caras aproximadas salieron en carteles y vallas digitales ([South China Morning Post](https://www.scmp.com/lifestyle/article/1804420/hong-kong-litterbugs-shamed-billboard-portraits-made-using-dna-trash), [TIME](https://time.com/3890499/hong-kong-littering-campaign)). El ADN da el color de los ojos, de la piel y del pelo, las pecas y una idea de la forma de la cara; la edad la pusieron a ojo. De las 27 caras, 3 eran de voluntarios.
