# Pitón de Birmania en Florida: guion y plan

Siguiente video, después de la tortuga de Fernandina (16 dic 2026). Versión 2: misma base que la v1, con más cosas que despiertan curiosidad en cada tramo. La voz no nombra Florida ni los Everglades: a la gente no le importa el lugar, le importa la serpiente.

## Por qué este tema

- **El patrón que ganó:** el goldfish de 40K (75,4 % se quedaron a mirar) era una mascota que alguien suelta y que termina en desastre. Arranca una historia entre los segundos 4 y 9 y tiene un segundo acto que sube la apuesta.
- **Los temas que más rinden en el canal:** de los últimos videos, los que más vistas sacaron son de invasiones o experimentos: el caracol (1.623), los ratones (1.503) y el tiburón (1.436).
- **Zooms anatómicos:** la mandíbula que se abre más que la cabeza, el ciervo dentro y el corazón que crece. Es lo que pediste para la tortuga, y aquí cada zoom cae en un tramo donde la gente se iría.

## Lo que nos enseñó la tortuga (no lo perdemos)

| Video | Se quedaron para mirar | Duración promedio | Parte vista |
|---|---|---|---|
| Rana | 59,1 % | 0:29 de 0:57 | ~51 % |
| Tiburón | 60,3 % | 0:26 de 0:46 | ~57 % |
| Tortuga | **49,7 %** | **0:36 de 0:51** | **~71 %** |

- **Lo que funcionó y se queda igual:**
  - Un zoom fuerte en cada tramo.
  - Cada frase se ve en pantalla.
  - Un giro entre los segundos 3 y 9.
  - Un segundo acto hacia el segundo 24.
  - Una pregunta final que vuelve a la primera frase.
  - Con eso, la gente que se queda ve el 71 % del video.
- **Lo que falló:** el primer segundo. La mitad pasó el video antes de verlo: la tortuga se veía de lejos y la palabra fuerte llegaba en el 1,4.
- **Regla nueva:** en el fotograma 0 tiene que verse ya lo increíble (aquí, el ciervo dentro de la serpiente), y la sorpresa se tiene que oír antes del segundo 1,5.

## Qué sube la retención en la v2

En cada tramo donde la gente se iría pasa algo nuevo: una pregunta, un número que choca, un mito que se rompe o un giro. Nunca dos frases seguidas de solo contexto.

| Tramo | Qué engancha a la gente | Zoom |
|---|---|---|
| 0–3 | El ciervo **ya se ve** dentro de la serpiente; "heavier than itself" | Rayos X al bulto |
| 3–9 | **Giro:** "right now, tens of thousands of them are on the loose" (no es una, son miles, y sueltas). **Pregunta:** "how does a whole deer fit inside?" | Vista aérea del pantano lleno de siluetas |
| 9–15 | **Mito roto:** "Its jaw doesn't unhinge" (casi todos creen que sí) | Cráneo en rayos X, la barbilla se separa |
| 15–22 | **Escala:** de un cervatillo a un ciervo adulto de 77 lb. **Número:** el corazón +40 % | La boca se abre; corazón latiendo |
| 22–29 | **Segundo acto:** "none of these pythons should be here", y fue culpa de mascotas (el patrón del goldfish) | Globo terráqueo: de Asia al pantano, sin nombres |
| 29–35 | **Daño con número:** mapaches −99 %, y "And rabbits?" deja la pregunta en el aire | Fila de mapaches que desaparece |
| 35–42 | **Bucle abierto:** "So humans got creative" (¿cómo?). Les pagan **por pie**. Pitones **espías** | Cinta métrica con monedas; antena en el macho |
| 42–49 | **Remate:** **conejos robot** como cebo, justo después de que los conejos desaparecieran | Conejo robot en rayos X: motor y calefactor |
| 49–52 | "Would you hunt one…?" vuelve a la primera frase (bucle) | El último fotograma es igual al primero |

- **Por qué el final es más fuerte:** en la v1, los segundos 40–50 eran "Florida paga cazadores". Ahora son tres datos raros seguidos: pagan por pie, pitones espías y conejos robot. El conejo robot además cierra el hilo de los conejos que desaparecieron. Es lo que más se comenta y comparte.
- **Lo que quité para hacer sitio:** "Opossums, too", "They come from Asia" (el globo ya lo muestra) y algunas palabras de relleno.
- **Lo que quité porque no engancha:** los nombres de lugar. "Loose in Florida" pasó a "on the loose", "in the Everglades" a "into the wild" y "Florida got creative" a "humans got creative".

## Las reglas de esta versión

1. **Fotograma 0 = la imagen más fuerte:** la cara de la pitón de frente, mirando a cámara, y el ciervo dentro de su cuerpo en rayos X. Luz de día: tiene que pasar `tools/hook.js` (luz ≥ 110, contraste ≥ 50, movimiento ≥ 25).
2. **La sorpresa en el primer segundo:** "This snake swallowed a deer…" se oye en ~1,2 s.
3. **Del segundo 3 al 9, un giro y una pregunta.** Nunca "qué es y dónde vive".
4. **Un zoom anatómico fuerte en cada tramo:** 4–9, 9–15, 15–22, 22–29, 29–35, 35–42, 42–49.
5. **Algo nuevo cada ~6 s:** una pregunta, un número, un mito roto o un giro.
6. **Un bucle abierto que se paga:** "So humans got creative" abre "¿cómo?" y lo contestan los tres datos raros. "And rabbits?" se cierra con los conejos robot.
7. **Un segundo acto hacia el segundo 23** que sube la apuesta: "none of these pythons should be here".
8. **Sin matices en la voz** ("likely", "about"): van a la descripción.
9. **Sin nombres de lugar en la voz ni texto de lugar en pantalla.** El pantano se ve, pero no se nombra. El lugar va en la descripción, donde sirve para que sea exacto.

## Guion para ElevenLabs v4

Está en `narration.txt`, listo para pegar. Son 163 palabras. Al ritmo de la tortuga dura **~52 s**, dentro de los 46–55 s.

| Segundo aprox. | Frase | Qué hace |
|---|---|---|
| 0–2,6 | This snake swallowed a deer heavier than itself. | Gancho: la sorpresa se ve y se oye ya |
| 2,6–6,4 | And right now, tens of thousands of them are on the loose. | **Giro**: no es una, son miles, ahora mismo y sueltas |
| 6,4–9 | But how does a whole deer fit inside? | **Pregunta** que se contesta enseguida |
| 9–13,4 | Its jaw doesn't unhinge. Its chin splits in two, held together by stretchy skin. | **Mito roto** y zoom a la mandíbula |
| 13,4–16,3 | So its mouth opens wider than its own head. | El dato visual |
| 16,3–19,5 | They caught a fifteen-footer swallowing a full-grown deer. Seventy-seven pounds. | Escala: ahora un ciervo adulto |
| 19,5–23,3 | In three days, its heart grows forty percent bigger to digest it. | Zoom al corazón |
| 23,3–25,9 | But none of these pythons should be here. | **Segundo acto** |
| 25,9–30,6 | In the eighties, a few pet pythons escaped, or were set free, into the wild. | El origen (como el goldfish) |
| 30,6–32,3 | And they never stopped eating. | Puente con tensión |
| 32,3–34,1 | Raccoon sightings dropped ninety-nine percent. | El daño, con número |
| 34,1–36,7 | And rabbits? Scientists couldn't find a single one. | Golpe y hilo que se cierra después |
| 36,7–38,2 | So humans got creative. | **Bucle abierto**: ¿cómo? |
| 38,2–40,2 | Hunters get paid by the foot. | Dato raro 1 |
| 40,2–43,7 | Scientists turn male pythons into spies that lead them to females. | Dato raro 2 |
| 43,7–46,3 | And now, they're testing robot rabbits as bait. | Dato raro 3, que cierra lo de los conejos |
| 46,3–49,2 | Over twenty-three thousand caught, and it's still not enough. | Misterio abierto |
| 49,2–52,4 | Would you hunt one, knowing it can swallow a deer whole? | Pregunta final y bucle a la primera frase |

Después de grabar, mide la toma: si pasa de 55 s, acelérala con `atempo` como la tortuga.

## Los primeros 2 segundos

- **Fotograma 0:**
  - Mediodía en los Everglades: cielo azul, agua y juncos verde-amarillo.
  - La pitón en primer plano, con la cabeza de frente mirando a cámara. Se ven la pupila vertical y las fosetas del labio.
  - Detrás de la cabeza, el cuerpo hinchado con la forma del ciervo y una ventana de rayos X que deja ver su esqueleto dentro.
  - Ya hay movimiento: la lengua sale, el agua brilla y las líneas de velocidad empiezan.
- **0–1,2 s:** zoom fuerte hacia el bulto del ciervo; los rayos X se encienden en "deer".
- **1,2–2,6 s:** en "heavier than itself", una balanza dorada con el ciervo bajando. El número del plano es "111 %", el único texto de la imagen (regla HB).
- **Comprobación antes de renderizar:** `node tools/hook.js ../burmese-python/video.js`.

## Escenas (un zoom anatómico por tramo)

| Segundos | Frase | Imagen | Número |
|---|---|---|---|
| 0–2,6 | This snake swallowed a deer… | Gancho de arriba | 111 % |
| 2,6–6,4 | …tens of thousands of them are on the loose | Zoom hacia atrás a vista aérea del pantano: aparecen decenas de siluetas de pitones entre los juncos y el agua (sin mapa ni nombres) | 10.000s |
| 6,4–9 | But how does a whole deer fit inside? | Mauricio con "?" junto a la serpiente y el ciervo, a la misma escala | — |
| 9–13,4 | Its jaw doesn't unhinge… | **Zoom al cráneo en rayos X:** una "X" roja sobre la mandíbula dislocada; luego las dos mitades se separan en la barbilla y la piel elástica brilla entre ellas | — |
| 13,4–16,3 | …wider than its own head | La boca se abre; un contorno dorado muestra que es más ancha que la cabeza | — |
| 16,3–19,5 | …a full-grown deer. Seventy-seven pounds. | Biólogos con linterna; la silueta del ciervo adulto entra por la boca | 77 lb |
| 19,5–23,3 | …its heart grows forty percent… | **Zoom al corazón** dentro del cuerpo: late y crece | +40 % |
| 23,3–25,9 | But none of these pythons should be here. | Zoom hacia atrás: globo terráqueo, línea punteada de Asia hasta el pantano (sin nombres en pantalla) | — |
| 25,9–30,6 | …pet pythons escaped… into the wild | Una caja de mascota abierta en la orilla del pantano; la cría se mete en el agua | 1980s |
| 30,6–32,3 | And they never stopped eating. | La serpiente crece entre cortes rápidos | — |
| 32,3–34,1 | Raccoon sightings dropped ninety-nine percent. | Una fila de mapaches que se vuelven ceniza; queda uno | −99 % |
| 34,1–36,7 | And rabbits?… | Hierba vacía, zoom a una madriguera vacía | 0 |
| 36,7–38,2 | So humans got creative. | Mauricio abre una caja de herramientas que brilla | — |
| 38,2–40,2 | Hunters get paid by the foot. | La pitón estirada sobre una cinta métrica; cae una moneda por cada pie | $25/ft |
| 40,2–43,7 | …male pythons into spies… | **Zoom al macho:** transmisor en rayos X con ondas de radio; línea punteada hasta una hembra grande enrollada | — |
| 43,7–46,3 | …robot rabbits as bait. | **Conejo robot en rayos X:** engranajes y un calefactor rojo; una cámara vigila el corral; la pitón se acerca. Repite los rayos X del gancho | — |
| 46,3–49,2 | Over twenty-three thousand caught… | Contador dorado sube; vista aérea del pantano: las siluetas siguen ahí | 23.000+ |
| 49,2–52,4 | Would you hunt one…? | Mauricio con linterna; el último fotograma es igual al primero (bucle) | — |

## Título y miniatura (borrador)

- **Título:** This snake swallowed a deer heavier than itself (47 caracteres)
  - Alternativa: Scientists built robot rabbits to catch this snake
  - Alternativa: People get paid to hunt this snake… here's why
- **Miniatura:** "DEER INSIDE" en amarillo de borde a borde. Debajo, la cara de la pitón de frente y su cuerpo hinchado con el esqueleto del ciervo en rayos X. Escena luminosa de los Everglades.

## Descripción (borrador, sin hashtags)

Aquí sí se nombra Florida: la descripción es donde va el lugar exacto, y además ayuda a que te encuentren en las búsquedas.

In 2015, biologists in Florida found an 11-foot Burmese python that had swallowed a fawn weighing 35 pounds, more than the snake itself (31.5 pounds). In 2022 another one, nearly 15 feet long, was caught swallowing a 77-pound deer. Florida has removed more than 23,000 pythons since 2000. Hunters get paid by the foot, scientists track "scout" pythons to find females, and University of Florida researchers are testing robot rabbits as bait. Would you hunt one?

Source: Dorcas et al., PNAS (2012)

## Resultados: curva de retención (Studio, 16–17 dic 2026)

Se quedaron para mirar: 61,2 %. Duración promedio: 0:30 de 0:54 (57 %). Casi todo el público es nuevo y no suscrito. La exportación de Studio da la retención segundo a segundo:

| Tramo | Lo que se oye | Retención | Pierde |
|---|---|---|---|
| 0–4 | "This snake swallowed a deer heavier than itself" | 122 → 107 % | 15 (normal: más de 100 % = gente que lo vuelve a ver) |
| 4–10 | "tens of thousands of them are on the loose. But how does a whole deer fit inside? Its jaw doesn't unhinge" | 107 → 73 % | **34, la peor caída** |
| 10–22 | la barbilla, la boca, el de 15 pies, 77 lb | 73 → 54 % | 19 (1,6 por segundo) |
| 22–30 | el corazón +40 %, "none of these pythons should be here", los años 80 | 54 → 46 % | 8 |
| 30–51 | mapaches, conejos, pago por pie, espías, conejos robot, 23.000 | 46 → 37 % | 9 (0,45 por segundo) |
| 51–54 | la pregunta final | 37 → 30 % | normal |

- **La regla "giro + pregunta entre los segundos 3 y 9" no lo arregló.** Del segundo 4 al 9 perdió 31 puntos. La rana perdió 38, el tiburón 35 y el goldfish 14.
- **Lo peor fue entre los segundos 5 y 7 (−7,5 por segundo):** "of them are on the loose / But how".
  - En 3 segundos la voz cambia de tema dos veces: del ciervo a la invasión, y de vuelta al ciervo.
  - La pantalla también cambia: de la serpiente con el ciervo a un pantano visto desde arriba, y después a Mauricio pensando.
  - El goldfish, en cambio, sigue con la misma historia ("Happy ending, right? Wrong.").
- **El segundo acto aguanta como el goldfish:** del segundo 30 al 51 perdió solo 9 puntos; el goldfish perdió 11 del 30 al 50. La invasión y los trucos de los humanos son la parte fuerte. Explicar la anatomía (segundos 10–22) es la parte floja.
- **Caídas pequeñas:**
  - "skin. So" (segundo 13, −2,7): la voz repite la misma idea con otras palabras ("its mouth opens wider than its own head").
  - "77" (segundo 19, −2,2): 3 s dentro de una escena de 4,9 s.
  - "a few pet pythons" (segundo 28, −2,4): la historia de cómo llegaron.
- **Los que vuelven al canal** (unas 40 personas, muestra pequeña) aguantan mucho más: 83 % en el segundo 10, frente al 72 % de los nuevos.

### Reglas que salen de esta curva

1. **La segunda frase sigue con la misma imagen y la misma historia del gancho.** Nada de cambiar de tema antes del segundo 10. Si el video tiene dos temas, el segundo va en el segundo acto (hacia el segundo 25).
2. **Mauricio no sale antes del segundo 10:** el animal se queda en pantalla.
3. **Nunca dos frases seguidas que solo explican cómo funciona algo.** Cada una termina en una consecuencia o en un número. Tampoco se repite una idea con otras palabras.
4. **Lo que mejor aguanta (el daño, los humanos, lo raro) va antes**, no al final.

## Datos verificados y matices

- **"A deer heavier than itself":** en abril de 2015, en el Parque Estatal Collier-Seminole, la Conservancy of Southwest Florida halló una pitón hembra de 11 pies (14,29 kg, 31,5 lb) que había tragado un cervatillo de ciervo de cola blanca de 15,88 kg (35 lb). El cervatillo pesaba un 111 % de lo que pesaba la serpiente. Se publicó en *Herpetological Review* en marzo de 2018.
- **"A fifteen-footer… a full-grown deer. Seventy-seven pounds":** en diciembre de 2022, cerca de Naples, una hembra de 14,8 pies (4,5 m) y 52,3 kg (115 lb) tragaba un ciervo adulto de 76,9 lb. Era el 93 % de su apertura máxima de boca. Se publicó en *Reptiles & Amphibians* en 2024. En la voz se dice "fifteen-footer" redondeando 14,8.
- **"Right now, tens of thousands of them are on the loose":** se refiere al sur de Florida. USGS estima que la población es "del orden de decenas de miles" y que parece que crece. Es una estimación, porque contarlas es muy difícil.
- **La mandíbula:** las serpientes no se dislocan la mandíbula. Las dos mitades de la mandíbula inferior no están fusionadas en la barbilla y las une piel elástica. Un tejido elástico entre el cráneo y la mandíbula deja abrir la boca mucho más que el ancho del cráneo (Jayne, Universidad de Cincinnati, 2022). Las pitones más grandes del estudio de 2024 tenían una apertura máxima de 26 cm.
- **El corazón:** la masa del corazón de la pitón crece un 40 % en 48–72 h después de una comida grande. Lo causan ácidos grasos en la sangre (Riquelme et al., *Science*, 2011).
- **El origen:** según USGS, la población empezó con unas pocas pitones mascota que se escaparon o fueron liberadas en el sur del Parque Nacional Everglades, a principios de los 80. En 2000 se confirmó que se reproducían allí. Entre 1975 y 2018 entraron más de 180.000 pitones de Birmania a EE. UU. por el comercio de mascotas (FWS). En la voz se dice "into the wild" en lugar de "in the Everglades".
- **Mapaches y conejos:** en recorridos por carretera de 2003–2011, los avistamientos de mapaches bajaron un 99,3 %, los de zarigüeyas un 98,9 % y los de linces rojos un 87,5 %. No se vio ningún conejo (Dorcas et al., *PNAS*, 2012). El estudio es una correlación, aunque los autores descartaron enfermedades y cambios de hábitat. "Couldn't find a single one" se refiere a esos recorridos.
- **"Paid by the foot":** el South Florida Water Management District paga a sus cazadores designados por hora ($14, $20 o $30 según la zona, en la página actual). Además paga **$50 por pitones de hasta 4 pies y $25 por cada pie más**, y $200 por cada nido activo. FWC tiene un programa parecido. Solo cobran los agentes designados, no cualquiera.
- **"Spies":** la Conservancy of Southwest Florida lo hace desde 2013, junto a UF/IFAS y USGS. Les ponen con cirugía un transmisor de radio a pitones macho y las sueltan. En la temporada de cría (noviembre–abril), los machos buscan hembras, y los biólogos los siguen hasta ellas y retiran las hembras grandes con sus huevos. Llevan más de 40.000 libras de pitones retiradas. En la voz se dice "scientists": no es un programa del estado.
- **"Robot rabbits":** investigadores de la Universidad de Florida (Robert McCleery) y el South Florida Water Management District. Son conejos de peluche con motor y un pequeño calefactor que imitan el movimiento y el calor de un conejo de pantano. Funcionan con energía solar, en corrales vigilados por cámara. La prueba empezó en julio de 2025 y los resultados son preliminares. En la voz se dice "testing", que es exacto.
- **"Over twenty-three thousand caught":** más de 23.000 desde 2000 según FWC, y más de 23.500 hasta abril de 2025.
- **"And it's still not enough":** USGS dice que erradicarlas de todo el paisaje no es posible con las herramientas que existen.
- **No digas:**
  - "Unhinges its jaw" o "se disloca la mandíbula": es un mito.
  - Que el huracán Andrew (1992) las liberó: es una teoría popular y está en duda.
  - Que comen personas: no hay casos de pitones salvajes en Florida que hayan matado a alguien.
  - Un número exacto de pitones en Florida.
  - Que el corazón "se duplica".
  - Cuántos conejos robot hay: unas fuentes dicen 40 y otras 120.
  - Que los conejos robot ya funcionan: todavía es una prueba.
  - Que cualquiera puede cobrar por cazarlas: solo los agentes designados.

## Fuentes

- Cervatillo del 111 % (Conservancy of Southwest Florida, 2015): https://www.cbsnews.com/miami/news/python-eats-deer-southwest-florida
- Ciervo de 77 lb y apertura de boca (Universidad de Cincinnati, 2024): https://www.uc.edu/news/articles/2024/10/n21286654.html
- Mandíbula y piel elástica (Jayne, 2022): https://www.uc.edu/news/articles/2022/09/uc-study-explains-how-burmese-pythons-can-eat-deer-other-big-prey.html
- Corazón +40 % (Riquelme et al., *Science*, 2011): https://pmc.ncbi.nlm.nih.gov/articles/PMC3383835
- Mamíferos (Dorcas et al., *PNAS*, 2012): https://pubs.usgs.gov/publication/70004570
- Población y origen (USGS): https://www.usgs.gov/faqs/how-many-burmese-pythons-inhabit-southern-florida
- USGS, pitones en el sur de Florida: https://www.usgs.gov/centers/wetland-and-aquatic-research-center/science/invasive-burmese-pythons-southern-florida
- Comercio de mascotas (FWS): https://www.fws.gov/project/managing-burmese-pythons-florida
- Pitones retiradas (FWC): https://myfwc.com/news/all-news/gov-python-removal-1025/
- Pago por pie (SFWMD): https://sfwmd.gov/pythonprogram
- Pitones espía (UF/IFAS): https://blogs.ifas.ufl.edu/news/2024/04/02/whats-next-for-uf-ifas-scientists-on-the-burmese-python-telemetry-scout-project/
- Pitones espía (Conservancy, CBS Miami): https://www.cbsnews.com/miami/news/python-removal-program-southwest-florida
- Conejos robot (Florida Museum): https://www.floridamuseum.ufl.edu/earth-systems/blog/environmental-tech-robotic-rabbits
- Conejos robot (Smithsonian): https://www.smithsonianmag.com/smart-news/robo-bunnies-are-the-newest-weapon-in-the-fight-against-invasive-burmese-pythons-in-florida-180987018/
