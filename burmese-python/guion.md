# Pitón de Birmania en Florida: guion y plan

Siguiente video, después de la tortuga de Fernandina (16 dic 2026).

## Por qué este tema

- **El patrón que ganó:** el goldfish de 40K (75,4 % se quedaron a mirar) era una mascota que alguien suelta y que termina en desastre. Arranca una historia entre los segundos 4 y 9 y tiene un segundo acto que sube la apuesta.
- **Los temas que más rinden en el canal:** de los últimos videos, los que más vistas sacaron son de invasiones o experimentos: el caracol (1.623), los ratones (1.503) y el tiburón (1.436).
- **Zooms anatómicos:** la mandíbula que se abre más que la cabeza, el ciervo dentro y el corazón que crece. Es lo que pediste para la tortuga, y aquí cada zoom cae en un tramo donde la gente se iría.

## Lo que nos enseñó la tortuga (4 h después de publicarla)

| Video | Se quedaron para mirar | Duración promedio | Parte vista |
|---|---|---|---|
| Rana | 59,1 % | 0:29 de 0:57 | ~51 % |
| Tiburón | 60,3 % | 0:26 de 0:46 | ~57 % |
| Tortuga | **49,7 %** | **0:36 de 0:51** | **~71 %** |

- **Del segundo 4 al final, funcionó:** con un zoom en cada tramo y cada frase mostrada, la gente que se queda ve el 71 % del video.
- **El primer segundo falló:** la mitad pasó el video antes de verlo. En ese segundo se veía una tortuga de lejos y se oía "This tortoise was…". La palabra "extinct" llegaba en el 1,4 y el zoom a la cara en el 2,1.
- **Regla nueva:** en el fotograma 0 tiene que verse ya lo increíble (aquí, el ciervo dentro de la serpiente), y la sorpresa se tiene que oír antes del segundo 1,5.

## Las reglas de esta versión

1. **Fotograma 0 = la imagen más fuerte:** la cara de la pitón de frente, mirando a cámara, y el bulto del ciervo dentro de su cuerpo con ventana de rayos X. Luz de día: tiene que pasar `tools/hook.js` (luz ≥ 110, contraste ≥ 50, movimiento ≥ 25).
2. **La sorpresa en el primer segundo:** "This snake swallowed a deer…" se oye en ~1,2 s.
3. **Del segundo 3 al 9, un giro y una pregunta:** "tens of thousands… loose in Florida" y "But how…?". Nunca "qué es y dónde vive".
4. **Un zoom anatómico fuerte en cada tramo:** 4–9, 9–15, 15–22, 22–29, 29–35, 35–42, 42–49.
5. **Un segundo acto hacia el segundo 25 que sube la apuesta:** "none of these pythons should be here".
6. **Sin matices en la voz** ("likely", "about"): van a la descripción.

## Guion para ElevenLabs v4

Está en `narration.txt`, listo para pegar. Son 158 palabras. Al ritmo de la tortuga (pausas de ~0,3 s, acelerada un 5 %) dura **~50 s**, dentro de los 46–55 s.

| Segundo aprox. | Frase | Qué hace |
|---|---|---|
| 0–2,5 | This snake swallowed a deer heavier than itself. | Gancho: la sorpresa se ve y se oye ya |
| 2,5–5,7 | And tens of thousands of them are loose in Florida. | **Giro**: no es una serpiente, son miles, y cerca de gente |
| 5,7–9,5 | But how does a snake eat something bigger than its own body? | **Pregunta** que se contesta enseguida |
| 9,5–14 | Its jaw doesn't unhinge. Its chin splits in two, held together by stretchy skin. | Zoom anatómico: la mandíbula |
| 14–16,8 | So its mouth opens wider than its own head. | El dato visual |
| 16,8–21 | Biologists even caught a fifteen-foot one swallowing a seventy-seven-pound deer. | Prueba real |
| 21–25,4 | Then, in three days, its heart grows forty percent bigger, just to digest it. | Zoom anatómico: el corazón |
| 25,4–29 | But none of these pythons should be here. They come from Asia. | **Segundo acto**: la apuesta sube |
| 29–34 | In the nineteen-eighties, a few pet pythons escaped, or were set free, in the Everglades. | El origen (como el goldfish) |
| 34–35,5 | And they just kept eating. | Puente |
| 35,5–38 | Raccoon sightings dropped ninety-nine percent. Opossums, too. | El daño, con número |
| 38–40,6 | And rabbits? Scientists couldn't find a single one. | Golpe |
| 40,6–45 | So Florida pays hunters to catch them. More than twenty-three thousand pythons removed. | La respuesta humana |
| 45–46,6 | And it's still not enough. | Misterio abierto |
| 46,6–50 | Would you hunt one, knowing it can swallow a deer whole? | Pregunta final y bucle a la primera frase |

Después de grabar, mide la toma: si pasa de 55 s, acelérala con `atempo` como la tortuga.

## Los primeros 2 segundos

- **Fotograma 0:**
  - Mediodía en los Everglades: cielo azul, agua y juncos verde-amarillo.
  - La pitón en primer plano, con la cabeza de frente mirando a cámara. Se ven la pupila vertical y las fosetas del labio.
  - Detrás de la cabeza, el cuerpo hinchado con la forma del ciervo y una ventana de rayos X que deja ver su esqueleto dentro.
  - Ya hay movimiento: la lengua sale, el agua brilla y las líneas de velocidad empiezan.
- **0–1,2 s:** zoom fuerte hacia el bulto del ciervo; los rayos X se encienden en "deer".
- **1,2–2,5 s:** en "heavier than itself", una balanza dorada con el ciervo bajando. El número del plano es "111 %", el único texto de la imagen (regla HB).
- **Comprobación antes de renderizar:** `node tools/hook.js ../burmese-python/video.js`.

## Escenas (un zoom anatómico por tramo)

| Segundos | Frase | Imagen | Número |
|---|---|---|---|
| 0–2,5 | This snake swallowed a deer… | Gancho de arriba | 111 % |
| 2,5–5,7 | …tens of thousands… loose in Florida | Zoom hacia atrás a vista aérea: el mapa del sur de Florida se llena de puntos | 10.000s |
| 5,7–9,5 | But how…? | Mauricio con "?" junto a la serpiente y el ciervo, a la misma escala | — |
| 9,5–14 | Its jaw doesn't unhinge… | **Zoom al cráneo en rayos X:** las dos mitades de la mandíbula se separan en la barbilla y la piel elástica brilla entre ellas | — |
| 14–16,8 | …wider than its own head | La boca se abre; un contorno dorado muestra que es más ancha que la cabeza | — |
| 16,8–21 | …a seventy-seven-pound deer | Biólogos midiendo; la silueta del ciervo entra por la boca | 77 lb |
| 21–25,4 | …its heart grows forty percent… | **Zoom al corazón** dentro del cuerpo: late y crece | +40 % |
| 25,4–29 | …They come from Asia. | Zoom hacia atrás: globo terráqueo, línea punteada de Asia a Florida | — |
| 29–34 | …pet pythons escaped… in the Everglades | Una caja de mascota abierta en la orilla; la cría se mete en el agua | 1980s |
| 34–35,5 | And they just kept eating. | La serpiente crece entre cortes rápidos | — |
| 35,5–38 | Raccoon sightings dropped ninety-nine percent… | Una fila de mapaches que se vuelven ceniza; queda uno | −99 % |
| 38–40,6 | And rabbits?… | Hierba vacía, zoom a una madriguera vacía | 0 |
| 40,6–45 | …Florida pays hunters… | Cazadores de noche con linterna; contador dorado | 23.000+ |
| 45–46,6 | And it's still not enough. | Vista aérea: los puntos del mapa siguen ahí | — |
| 46,6–50 | Would you hunt one…? | Mauricio con linterna; el último fotograma es igual al primero (bucle) | — |

## Título y miniatura (borrador)

- **Título:** This snake swallowed a deer heavier than itself… in Florida (58 caracteres)
  - Alternativa: Florida pays people to hunt this snake… here's why
- **Miniatura:** "DEER INSIDE" en amarillo de borde a borde. Debajo, la cara de la pitón de frente y su cuerpo hinchado con el esqueleto del ciervo en rayos X. Escena luminosa de los Everglades.

## Descripción (borrador, sin hashtags)

In 2015, biologists in Florida found an 11-foot Burmese python that had swallowed a fawn weighing 35 pounds, more than the snake itself (31.5 pounds). In 2022 another one, nearly 15 feet long, was caught swallowing a 77-pound deer. Florida has removed more than 23,000 pythons since 2000, and they're still there. Would you hunt one?

Source: Dorcas et al., PNAS (2012)

## Datos verificados y matices

- **"A deer heavier than itself":** en abril de 2015, en el Parque Estatal Collier-Seminole, la Conservancy of Southwest Florida halló una pitón hembra de 11 pies (14,29 kg, 31,5 lb) que había tragado un cervatillo de ciervo de cola blanca de 15,88 kg (35 lb). El cervatillo pesaba un 111 % de lo que pesaba la serpiente. Se publicó en *Herpetological Review* en marzo de 2018.
- **"A fifteen-foot one… a seventy-seven-pound deer":** en diciembre de 2022, cerca de Naples, una hembra de 14,8 pies (4,5 m) y 52,3 kg (115 lb) tragaba un ciervo adulto de 76,9 lb. Era el 93 % de su apertura máxima de boca. Se publicó en *Reptiles & Amphibians* en 2024. En la voz se dice "fifteen-foot" redondeando 14,8; si prefieres exacto, di "almost fifteen-foot".
- **"Tens of thousands… loose in Florida":** USGS estima que la población es "del orden de decenas de miles" y que parece que crece. Es una estimación, porque contarlas es muy difícil.
- **La mandíbula:** las serpientes no se dislocan la mandíbula. Las dos mitades de la mandíbula inferior no están fusionadas en la barbilla y las une piel elástica. Un tejido elástico entre el cráneo y la mandíbula deja abrir la boca mucho más que el ancho del cráneo (Jayne, Universidad de Cincinnati, 2022). Las pitones más grandes del estudio de 2024 tenían una apertura máxima de 26 cm.
- **El corazón:** la masa del corazón de la pitón crece un 40 % en 48–72 h después de una comida grande. Lo causan ácidos grasos en la sangre (Riquelme et al., *Science*, 2011). Algunos medios dicen que "casi se duplica": no lo digas.
- **El origen:** según USGS, la población empezó con unas pocas pitones mascota que se escaparon o fueron liberadas en el sur del Parque Nacional Everglades, a principios de los 80. En 2000 se confirmó que se reproducían allí. Entre 1975 y 2018 entraron más de 180.000 pitones de Birmania a EE. UU. por el comercio de mascotas (FWS).
- **Mapaches, zarigüeyas y conejos:** en recorridos por carretera de 2003–2011, los avistamientos de mapaches bajaron un 99,3 %, los de zarigüeyas un 98,9 % y los de linces rojos un 87,5 %. No se vio ningún conejo (Dorcas et al., *PNAS*, 2012). El estudio es una correlación, aunque los autores descartaron enfermedades y cambios de hábitat. "Couldn't find a single one" se refiere a esos recorridos.
- **"More than twenty-three thousand removed":** más de 23.000 desde 2000 según FWC, y más de 23.500 hasta abril de 2025. Los cazadores pagados son contratistas de FWC y del South Florida Water Management District, unos 50 en cada programa.
- **"And it's still not enough":** USGS dice que erradicarlas de todo el paisaje no es posible con las herramientas que existen.
- **No digas:**
  - "Unhinges its jaw" o "se disloca la mandíbula": es un mito.
  - Que el huracán Andrew (1992) las liberó: es una teoría popular y está en duda.
  - Que comen personas: no hay casos de pitones salvajes en Florida que hayan matado a alguien.
  - Un número exacto de pitones en Florida.
  - Que el corazón "se duplica".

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
