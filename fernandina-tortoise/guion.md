# Tortuga de Fernandina: guion y plan (v2)

Siguiente video. La v2 (16 dic 2026) reescribe el guion con lo que mostraron las curvas de retención de la rana y del tiburón en YouTube Studio.

## Por qué cambió: la gente se va entre los segundos 4 y 9

El "0:29" de la rana es la duración promedio, no el punto donde la gente se va. Las curvas de Studio muestran la caída fuerte mucho antes:

| Video | Segundo 4 | Segundo 9 | Pierde entre los segundos 4 y 9 | Se quedaron para mirar |
|---|---|---|---|---|
| Rana | 109 % | 71 % | unos 38 puntos | 59,1 % |
| Tiburón | 105 % | 70 % | unos 35 puntos | 60,3 % |
| Goldfish (40K) | 116 % | 102 % | unos 14 puntos | 75,4 % |

(Rana y tiburón leídos a ojo de las capturas de Studio, ±2 puntos; goldfish, de la API de YouTube.)

- **Lo que se oye entre los segundos 4 y 9:**
  - Tiburón: "A Greenland shark. Almost blind, drifting through freezing Arctic water."
  - Rana: "It's the Alaskan wood frog. It doesn't dig deep. It just hides under leaves and snow."
  - Goldfish: "Happy ending, right? Wrong. A few years later, I went fishing in that same lake."
- Rana y tiburón se paran a presentar al animal y dónde vive, en una escena larga (4,4–4,6 s). El goldfish contradice y arranca una historia, en 4 planos.
- El tiburón deja de caer justo cuando llega la pregunta ("But how do you age a shark?", segundo 8).
- Los primeros 4 segundos ya aguantan en los dos. La regla del primer fotograma no cambió "Se quedaron para mirar" (rana 59,1 % con la regla, tiburón 60,3 % sin ella). Lo que falla es la segunda frase.
- Después del segundo 9, los dos bajan alrededor de 1 punto por segundo, sin precipicios. El goldfish, del segundo 30 al 50, pierde solo 11 puntos: su segundo acto (la invasión, Minnesota, el alcohol) es donde gana.

La v1 de este guion tenía el mismo problema: su segunda frase era "In 1906, explorers found one giant tortoise on Fernandina, an island that's basically a live volcano" (fecha, lugar y descripción).

## Las reglas de esta versión

1. **Del segundo 3 al 9, un giro o una pregunta.** Nunca "qué es y dónde vive". El nombre o el lugar van dentro de otra frase.
2. **Al menos 2 planos entre los segundos 3 y 9.** Nada de escenas de presentación de más de 3 s ahí.
3. **Un segundo acto hacia el segundo 24 que sube la apuesta** (como "And it wasn't alone" del goldfish), no que afina el dato.
4. **Sin matices en la voz** ("likely", "maybe", márgenes): van a la descripción.

## Guion para ElevenLabs v4

Está en `narration.txt`, listo para pegar. Son 159 palabras, para un Short de **46–55 s**:

| Ritmo de la voz | Duración estimada |
|---|---|
| Como la rana (pausas de ~0,3 s, acelerada a ~3,9 palabras/s) | ~49,5 s |
| Como el goldfish de 40K | ~53 s |
| Como Greenland, sin acelerar | ~58 s: se pasa. Acelera la voz como en la rana |

Las estimaciones salen de las palabras por segundo reales de esos tres videos, contando pausas y bucle. Después de grabar, mide la toma: si pasa de 55 s, acelérala con `atempo` como la rana.

| Segundo aprox. (ritmo rana) | Frase | Qué hace |
|---|---|---|
| 0–3 | This tortoise was supposed to be extinct for over a century. | Gancho (se queda como estaba) |
| 3–8 | Her whole species was known from just one tortoise. A dead male, in a museum. | **Giro**: si solo había uno y está muerto, ¿quién es ella? |
| 8–12 | Then, in 2019, rangers found her. Hiding on a live volcano. | El hallazgo |
| 12–17 | But was she really the same species? The only other one died in 1906. | **Pregunta** que se contesta en el 23 |
| 17–23 | Scientists compared her DNA with that old male's. If they didn't match, she was just a lost tortoise from another island. | Suspense: qué se pierde si no coincide |
| 23–27 | They matched. Same species. Different from every other tortoise in the Galápagos. | La respuesta |
| 27–37 | So now we know of exactly two. One is in a museum. The other is her. And she's a female. Without a male, her species ends with her. And the lava keeps coming. | **Segundo acto**: la apuesta sube |
| 37–46 | But rangers found tracks. And droppings… Nobody knows yet if one of them is a male. | Esperanza y misterio abierto |
| 46–49,5 | If you could search that volcano, would you go looking for him? | Pregunta final y bucle |

Fuera de la voz (van a la descripción): "she's likely over fifty, but tiny, maybe because she barely had food" y "lava kept covering the island".

## Los primeros 2 segundos

Frase: *"This tortoise was supposed to be extinct for over a century."*

El fotograma 0 ya muestra la afirmación: una tortuga viva saliendo de un mundo de lava, con el contador del tiempo corriendo.

- **Luz:** mediodía en Galápagos, cielo azul claro, mar turquesa, arbusto verde-amarillo. Lava negra solo como contraste, no de fondo entero. El volcán de Fernandina humea al fondo con un brillo naranja.
- **Acción desde el instante 0:**
  - La tortuga ya está a mitad de paso, saliendo del arbusto hacia la cámara.
  - Las ramas se mueven y levanta polvo al pisar.
  - Zoom fuerte hacia su cara durante el primer 1,5 s, como en Greenland.
- **Número:** un contador dorado que corre de 1906 a 2019. Es el único texto en la imagen (regla HB).
- **Comprobación antes de renderizar:** `node tools/hook.js ../fernandina-tortoise/video.js`. Tiene que dar luz ≥ 110, contraste ≥ 50 y movimiento ≥ 25.

## Escenas (una nueva cada 3–4 s, algo cambiando dentro cada 1–2 s)

| # | Frase | Imagen | Número |
|---|---|---|---|
| 1 | This tortoise was supposed to be extinct… | Gancho de arriba | 1906 → 2019 |
| 2 | Her whole species was known from just one tortoise. | Corte seco: la tortuga viva desaparece y queda su silueta vacía; zoom hacia atrás | 1 |
| 3 | A dead male, in a museum. | Vitrina de museo con el macho disecado y una etiqueta antigua; polvo cayendo | 1906 |
| 4 | Then, in 2019, rangers found her. Hiding on a live volcano. | Guardaparques con prismáticos; parche verde rodeado de lava negra; aparece la hembra | 2019 |
| 5 | But was she really the same species? The only other one died in 1906. | Mauricio con "?"; a un lado la vitrina, al otro la hembra | 1906 |
| 6 | Scientists compared her DNA with that old male's. | Laboratorio: dos hebras de ADN, una de la vitrina y otra de la hembra, deslizándose una hacia la otra | — |
| 7 | If they didn't match, she was just a lost tortoise from another island. | Las hebras se frenan antes de tocarse; mapa de Galápagos con una flecha punteada desde otra isla | — |
| 8 | They matched. Same species… | Las dos hebras encajan; las otras tortugas del mapa se apagan | — |
| 9 | So now we know of exactly two. One is in a museum. The other is her. | Dos siluetas: la del museo, gris; la de ella, a color | 2 |
| 10 | And she's a female. Without a male, her species ends with her. | Ella sola en el parche verde; un reloj de arena | — |
| 11 | And the lava keeps coming. | Una colada de lava naranja avanza hacia su parche verde | — |
| 12 | But rangers found tracks. And droppings… | Huellas en ceniza volcánica que se pierden hacia el volcán | 2–3 |
| 13 | Nobody knows yet if one of them is a male. | Siluetas con "?" escondidas entre la lava | ? |
| 14 | If you could search that volcano, would you go looking for him? | Mauricio con prismáticos; el último fotograma es igual al primero (bucle) | — |

Entre los segundos 3 y 9 hay 2 escenas (2 y 3) más el principio de la 4.

## Título y miniatura (borrador)

- **Título:** This tortoise was "extinct" for over 100 years… then rangers found one in the lava
- **Miniatura:** "NOT EXTINCT!" en amarillo de borde a borde. Debajo, tortuga cómic con párpados a media asta sobre lava, volcán humeando y una lupa con una hebra de ADN. Escena luminosa, como pide la regla.

## Descripción (borrador, sin hashtags)

For over a century, her species was known from one male collected in 1906. She's likely over 50, but small, maybe because her patch of the volcano has so little food. Rangers have found tracks and droppings from at least two or three more. If one is a male, would you go looking for him?

Source: Jensen et al., Communications Biology (2022)

## Datos verificados y matices

- **El macho de 1906:** la especie (*Chelonoidis phantasticus*) solo se conocía por un macho que recogió Rollo Beck en una expedición de la California Academy of Sciences en 1906. No se encontró ningún otro.
- **"A dead male, in a museum", "died in 1906" y "One is in a museum":** se apoyan en que Beck lo recogió como ejemplar para el museo de la Academia. **Comprobar en las fuentes antes de grabar** que el ejemplar sigue en la colección de la California Academy of Sciences. Si no se puede confirmar, decir "One male, found in 1906", "The only other one was found in 1906" y "One was found in 1906".
- **"If they didn't match, she was just a lost tortoise from another island":** es una condición. Si su ADN no coincidía con el del macho, sería de otra especie, y todas las demás especies de Galápagos viven en otras islas. No digas que alguien la llevó a Fernandina.
- **"And the lava keeps coming":** Fernandina es un volcán activo, y la v1 ya decía que la lava fue cubriendo la isla. **Comprobar** que sigue con erupciones recientes antes de grabar; si no, decir "And that volcano is still alive".
- **Fernanda:** la encontraron en 2019, en un parche aislado de vegetación separado por varias coladas de lava. Ahora vive en el Centro de Tortugas del Parque Nacional Galápagos.
- **El ADN:** un estudio de 2022 en *Communications Biology* comparó su genoma con el del macho de 1906. Son parientes entre sí y distintos de todas las demás tortugas de Galápagos, así que la especie no está extinta.
- **"Exactly two":** son los dos únicos ejemplares conocidos (Yale: el hallazgo "duplica" los miembros conocidos de la especie).
- **"Without a male, her species ends with her":** es una condición, no una predicción. Cuadra con lo que ya decía este guion: no hay programa de cría porque depende de encontrar un macho.
- **La edad:** probablemente bien más de 50 años, pero pequeña; quizá la poca vegetación frenó su crecimiento. Es una estimación: va en la descripción con "likely".
- **Otras tortugas:** en expediciones posteriores hallaron huellas y excrementos de al menos 2 o 3 tortugas más. No están confirmadas como animales vivos: di "tracks and droppings", no "they found more tortoises".
- **"Nobody knows yet if one of them is a male":** **comprobar antes de grabar** que siga sin confirmarse ningún otro ejemplar. Si ya se encontró alguno, el final cambia.
- **No digas:**
  - "112 años exactos": el intervalo es de 1906 a 2019, así que di "over a century".
  - Que ya hay un programa de cría: depende de encontrar un macho.

## Fuentes

- Newcastle University: https://www.ncl.ac.uk/press/articles/latest/2022/06/galapagosgianttortoise/
- Princeton: https://www.princeton.edu/news/2022/06/09/fantastic-giant-tortoise-believed-extinct-confirmed-alive-galapagos
- Yale: https://news.yale.edu/2022/06/09/discovery-lonely-tortoise-doubles-known-members-galapagos-species
- Estudio (Jensen et al., Communications Biology, 2022): https://link.springer.com/10.1038/s42003-022-03483-w
