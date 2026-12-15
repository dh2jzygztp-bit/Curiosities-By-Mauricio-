# Tortuga de Fernandina: guion y plan (en espera)

En espera: se eligió primero `../wood-frog/`. El guion queda listo para más adelante.

El primer video hecho con la regla del primer segundo (ver `../Mauricio-New-Plantels/ESTILO_ILUSTRADO.md`, "Resultados reales").

## Guion para ElevenLabs v4

Está en `narration.txt`, listo para pegar. Son 138 palabras, igual que Greenland (137 palabras, 45,8 s), así que debería durar unos 46 s.

## Los primeros 2 segundos (la regla)

Frase: *"This tortoise was supposed to be extinct for over a century."*

El fotograma 0 ya muestra la afirmación: una tortuga viva saliendo de un mundo de lava, con el contador del tiempo corriendo.

- **Luz:** mediodía en Galápagos, cielo azul claro, mar turquesa, arbusto verde-amarillo. Lava negra solo como contraste, no de fondo entero. El volcán de Fernandina humea al fondo con un brillo naranja.
- **Acción desde el instante 0:**
  - La tortuga ya está a mitad de paso, saliendo del arbusto hacia la cámara.
  - Las ramas se mueven y levanta polvo al pisar.
  - Zoom fuerte hacia su cara durante el primer 1,5 s, como en Greenland.
- **Número:** un contador dorado que corre de 1906 a 2019. Es el único texto en la imagen (regla HB).
- **Comprobación antes de renderizar:** `node tools/hook.js ../fernandina-tortoise/video.js`. Tiene que dar luz ≥ 110, contraste ≥ 50 y movimiento ≥ 25. Greenland dio 67 / 38 / 10.

## Escenas (una nueva cada 3,5–4,5 s, algo cambiando dentro cada 1–2 s)

| # | Frase | Imagen | Número |
|---|---|---|---|
| 1 | This tortoise was supposed to be extinct… | Gancho de arriba | 1906 → 2019 |
| 2 | In 1906, explorers found one… live volcano | Goleta antigua en la costa de Fernandina, exploradores con un macho enorme; la cámara sube al volcán | 1906 |
| 3 | Just one. After that, nobody ever found another. | El macho solo; la cámara se aleja hasta la isla vacía | 1 |
| 4 | Lava kept covering the island… | Erupción; ríos de lava cubren la isla, años que pasan | +100 |
| 5 | Then, in 2019, rangers spotted a female… | Guardaparques con prismáticos; parche verde rodeado de lava negra; aparece la hembra | 2019 |
| 6 | But was she really the same tortoise? | Mauricio con "?" y la tortuga desenfocada detrás | — |
| 7 | In 2022, scientists compared her DNA… | Laboratorio: ADN del caparazón de 1906 y de la hembra deslizándose uno hacia el otro | 2022 |
| 8 | They matched. Same species… | Las dos hebras encajan; mapa de Galápagos con las otras tortugas apagadas | — |
| 9 | She's likely over fifty, but tiny… | La hembra junto a la silueta del macho gigante | 50+ |
| 10 | Tracks and droppings from two or three more | Huellas en ceniza volcánica que se pierden en la lava | 2–3 |
| 11 | If one is a male, would you go looking for him? | Mauricio con prismáticos; el último fotograma es igual al primero (bucle) | — |

## Título y miniatura (borrador)

- **Título:** This tortoise was "extinct" for over 100 years… then rangers found one in the lava
- **Miniatura:** "NOT EXTINCT!" en amarillo de borde a borde. Debajo, tortuga cómic con párpados a media asta sobre lava, volcán humeando y una lupa con una hebra de ADN. Escena luminosa, como pide la regla.

## Datos verificados y matices

- **El macho de 1906:** la especie (*Chelonoidis phantasticus*) solo se conocía por un macho que recogió Rollo Beck en una expedición de la California Academy of Sciences en 1906. No se encontró ningún otro.
- **Fernanda:** la encontraron en 2019, en un parche aislado de vegetación separado por varias coladas de lava. Ahora vive en el Centro de Tortugas del Parque Nacional Galápagos.
- **El ADN:** un estudio de 2022 en *Communications Biology* comparó su genoma con el del macho de 1906. Son parientes entre sí y distintos de todas las demás tortugas de Galápagos, así que la especie no está extinta.
- **La edad:** probablemente bien más de 50 años, pero pequeña; quizá la poca vegetación frenó su crecimiento. Es una estimación: di "likely".
- **Otras tortugas:** en expediciones posteriores hallaron huellas y excrementos de al menos 2 o 3 tortugas más. No están confirmadas como animales vivos: di "tracks and droppings", no "they found more tortoises".
- **No digas:**
  - "112 años exactos": el intervalo es de 1906 a 2019, así que di "over a century".
  - Que ya hay un programa de cría: depende de encontrar un macho.

## Fuentes

- Newcastle University: https://www.ncl.ac.uk/press/articles/latest/2022/06/galapagosgianttortoise/
- Princeton: https://www.princeton.edu/news/2022/06/09/fantastic-giant-tortoise-believed-extinct-confirmed-alive-galapagos
- Yale: https://news.yale.edu/2022/06/09/discovery-lonely-tortoise-doubles-known-members-galapagos-species
- Estudio (Jensen et al., Communications Biology, 2022): https://link.springer.com/10.1038/s42003-022-03483-w
