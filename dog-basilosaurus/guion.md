# Perro → Basilosaurus

"If your dog had to hunt sharks… it would turn into a Basilosaurus."

Tema elegido por el usuario el 27 dic 2026 entre tres opciones (las otras: gallina → T. rex y rana → Beelzebufo). **Estado: video hecho entero en 3D el 27 dic (48,6 s), a la espera del visto bueno del usuario. Datos para subir en `upload.md`.**

## Cómo quedó

- **Todo en 3D**, por pedido del usuario ("lo quiero en 3d solamente"). Motor propio con sombreado de dibujo: `toon3d.js`, `basilo3d-art.js`, `basilo3d-sets.js` y `basilo3d-scenes.js` en el kit. Mauricio es su dibujo de siempre (`MAU.mauBust`) puesto dentro de la escena 3D. La versión 2D que se había empezado se descartó.
- **Voz:** segunda toma de ElevenLabs (`voice_raw.mp3`), porque dice todo el guion y solo hizo falta acelerarla un 5 %.
- **Tiempos reales:** gancho 0–4,1 s · problema 1 hasta 10,7 · problema 2 hasta 19,9 · problema 3 hasta 26,5 · problema 4 hasta 35,5 · parte real 35,5–46 · mirada a cámara y bucle 46–48,6.
- **De los dos videos de @CapaOcultaYT que mandó el usuario** se copió la forma de contar, sin usar imágenes suyas: animal entero y centrado con la cámara girando despacio, la parte que cambia en verde lima, el fantasma verde de la forma final encima del perro, la flecha que mide, "CHOMP!" y "CRUNCH!", la barra al 50 % y el enemigo que huye al final.
- **Gancho (cambiado el 27 dic a petición del usuario: "quiero que el inicio sea el perro mordiendo al tiburón con un buen zoom que retenga"):** el fotograma 0 es ya la mordida: el tiburón enorme delante y, detrás, el perro con su cola en la boca. A los 0,2 s cierra la boca ("CHOMP!") y la cámara entra de golpe hasta los dientes; a los 0,85 s, segundo zoom a los ojos; en "sharks" (1,4 s), tirón atrás: el tiburón ni lo nota ("?"). Control: luz 153, contraste 53, movimiento 51 ("Gancho OK"); el arranque anterior (el tiburón cayendo) tenía 38. En "remember" el tiburón cae y el perro le salta a la cola: el último fotograma es el primero.

## Por qué este tema

- **Repite la fórmula que funciona:** "What if your ___ had to hunt ___?". El 27 dic, el gato lleva 3.766 vistas y el gecko 3.386 (en 5 días). El periquito (1.140) y el pez dorado (378) salieron con "From X to Y".
- **El perro no se ha usado en el canal.** En @CapaOcultaYT, "¿Y si tu perro acabara siendo el chupacabras?" pasó del millón. En contra: su "¿Y si tu perro quisiera cazar pingüinos?" se quedó en 29K.
- **El final no se adivina:** nadie espera que un perro acabe en una ballena.

## Guion para ElevenLabs (Liam, v4)

Está en `narration.txt`: 179 palabras. Al ritmo del gecko (174 palabras en 49 s) son ~50,4 s, dentro de los 46–51 s. Si la toma pasa de 51 s, se acelera con `atempo`.

*(Tiempos estimados antes de grabar la voz; los reales están en "Cómo quedó".)*

| Segundo aprox. | Frase | Qué se ve | Duda que queda abierta |
|---|---|---|---|
| 0–3,7 | If your dog had to hunt sharks… it would turn into a Basilosaurus. | El perro en el salón. A los 0,75 s cae un tiburón (sonido `drop`). El perro le muerde la cola y no pasa nada. En "Basilosaurus", la forma final entera y el nombre en grande | ¿Cómo llega un perro a eso? |
| 3,7–12,1 | Problem one … LIMO MODE | Se encienden las 4 casillas. Balanza: tiburón contra 30 perros. El perro se alarga a saltos junto a una pista de bolos, "18 M". Check. Chapotea sin avanzar | ¿Cómo nada con ese cuerpo? |
| 12,1–21,4 | cruise ship with spoons … PROPELLER | El perro nada y, en un círculo arriba, un crucero remado con cucharas. Las patas se vuelven aletas; la cola saca la suya. Barra al 50 % | ¿Cómo respira? |
| 21,4–27,6 | soup nose first … SNORKEL | El perro con la nariz bajo el agua y, en el círculo, él mismo con la nariz en la sopa. Primer plano del hocico: la nariz sube | ¿Y si el tiburón muerde? |
| 27,6–35,2 | boxing a chainsaw … BEAR TRAP | El tiburón le muerde la cola y, en el círculo, un guante contra una motosierra. Los dientes crecen y la boca se cierra de golpe. El tiburón huye con un "!" | ¿Existió de verdad? |
| 35,2–47,3 | What if I told you it was real? … the size of a dog | "KING LIZARD" en un cartel y sello en "whale". Mauricio en la excavación con el esqueleto; los tiburones en la barriga; las patitas de atrás; el animal de cuatro patas a la orilla | |
| 47,3–50,4 | So next time your dog… remember. | El perro mira fijo a cámara. **Bucle** con la primera frase | |

- **El nombre va en la primera frase (lo pidió el usuario el 27 dic),** como en las referencias de `FORMATO_CAPAOCULTA.md`. El gato y el gecko no lo decían hasta el segundo ~35–39: comparar "se quedaron para mirar" con ellos.
- **La sorpresa que queda guardada es que era una ballena** (segundo ~39): el nombre suena a reptil y significa "rey lagarto". No decir "whale" antes, ni en el título ni en la miniatura.
- **El tiburón del principio vuelve y pierde** ("Now the shark runs"), como en las referencias (`FORMATO_CAPAOCULTA.md`).
- **Mauricio no sale antes del segundo 10:** entra en la parte real.
- **3D, animal entero y centrado,** con casillas, la parte que cambia en verde lima y la música del usuario.
- **Circulito en vez de la barra de abajo** (pedido y aprobado por el usuario, 27 dic): `progressCircle: true` del kit. Un solo sitio, abajo a la derecha (centro x 705, y 1486, radio 125), y una sola secuencia del primer fotograma al último: una bolita, dos agujas que giran, cada vez que se juntan las bolitas se multiplican, al final se pone rojo y explota en "remember". No taparlo: los botones de YouTube empiezan en x ≈ 880 y el nombre del canal en y ≈ 1645 (medido en su grabación). **Dejar libre esa zona al componer:** animal y rótulos por encima de y ≈ 1320, o a la izquierda de x ≈ 540.
- **Pañuelo azul con lunares en el perro (era rojo hasta el 27 dic), y no se lo quita nunca:** sigue puesto en el Basilosaurus. Es lo que hace el chupacabras de CapaOculta para que se vea que sigue siendo *tu* perro.
- **Zoom caótico y rebobinado:** se decide cuando el usuario mande la curva del gecko. Si la curva cae ahí, se quita.

## Lo aprendido de los ejemplos (27 dic 2026)

El usuario mandó tres grabaciones: el circulito de bolitas de @twistcubed (Reel, 322 mil me gusta) y dos Shorts de @CapaOcultaYT.

| | Perro → chupacabras (~1 millón) | Rinoceronte → triceratops (96K) |
|---|---|---|
| Nombre de la forma final | Dicho a los 4,2 s | Dicho a los 4,3 s |
| "Primer problema" | 4,4 s | 4,5 s |
| "Ya parece medio…" | ~34–36 s, "50 %" | ~38 s, barra al 50 % |
| "¿Y si te digo que…?" | 67 s: 1995, Puerto Rico; en Texas eran coyotes con sarna | 60 s: 1887, Denver; lo confundieron con un bisonte |
| Duración | ~92 s | ~87 s |

- **Los dos repiten la fórmula** de `FORMATO_CAPAOCULTA.md` (fotograma final con ◄◄, fantasma verde lima, apodos).
- **Pañuelo rojo del perro:** se queda en toda la transformación. El rinoceronte no lleva nada parecido.
- **La parte real cuenta una confusión** (coyotes tomados por monstruos, un triceratops tomado por bisonte). La nuestra también: una ballena tomada por reptil.
- **Los iconos en círculo llevan un borde que se va llenando** como un reloj mientras están en pantalla.
- **El circulito de @twistcubed** empieza con una bolita, se multiplica, a partir del segundo ~23 el círculo se deforma y a los ~41 s explota. Engancha porque se ve que no va a aguantar.

## Datos comprobados (27 dic 2026)

- **"Thirty dogs":** Oceana da 1.500–2.400 libras (680–1.090 kg) para un tiburón blanco medio. Con un perro de 30 kg, son 23–36 perros.
- **"As long as a bowling lane":** una pista mide 18,3 m desde la línea de falta (de memoria). *B. cetoides* medía unos 17–20 m y *B. isis* unos 15–18 m.
- **Aletas y cola:** las patas de delante eran aletas para dirigir. La aleta de la cola era probablemente pequeña y nadaba ondulando casi todo el cuerpo. **No dibujar una cola enorme de ballena azul.**
- **"Its name means king lizard":** Richard Harlan lo llamó así en 1834 porque al principio se creyó que era un reptil. Encyclopedia of Alabama.
- **Nariz:** ya estaba más atrás en el hocico, pero todavía por delante de los ojos. Por eso el guion dice "slide up its snout" y no "to the top of its head".
- **Mordida:** al menos 16.400 N, la mayor estimada para un mamífero en ese estudio. Snively, Fahlke y Welsh, 2015, *PLoS ONE*. Es una estimación con un modelo del cráneo de *B. isis*. "Skull-crushing": hay marcas de mordida en cráneos de *Dorudon* jóvenes, otra ballena.
- **"Sharks in its belly":** restos dentro de las costillas de un *B. cetoides* de Misisipi, con peces y tiburones de hasta unos 50 cm. Eran tiburones pequeños.
- **"Tiny back legs":** Gingerich, Smith y Simons, 1990, *Science*. Tenía pies con dedos y no servían para caminar en tierra.
- **"A four-legged animal the size of a dog":** *Pakicetus*, hace unos 50 millones de años, en lo que hoy es Pakistán. Unas fuentes lo comparan con un perro grande o un lobo; el museo de Londres, con una cabra.

## A tener en cuenta (para la descripción)

- Es un "what if": un perro no se convertiría en *Basilosaurus*, y las ballenas **no vienen de los perros**. Sus parientes vivos más cercanos son los hipopótamos.
- El tiburón blanco grande es del "what if"; no hay pruebas de que *Basilosaurus* los cazara.
- Los tiburones de la barriga son de *B. cetoides*; las patas mejor conservadas y la mordida son de *B. isis*.

## Título

"What if your dog had to hunt sharks?" (36 caracteres). No nombra la ballena ni el Basilosaurus.

## Comparación con las referencias (27 dic 2026, antes de subirlo)

Misma medición en todos (zona central, 10 fotogramas/s). "Saltos" = cortes o golpes de cámara grandes.

| Video | Vistas públicas | Dura | Movimiento medio | Un salto cada | Movimiento 0–0,5 s | Contraste foto 0 | Palabras/s |
|---|---|---|---|---|---|---|---|
| Capa Oculta, perro → chupacabras | 1 M | 91,7 s | 22 | 1,7 s | 27 | 29 | 3,6 |
| Capa Oculta, rinoceronte → triceratops | 96 K | 86,3 s | 22 | 2,5 s | 49 | 49 | 3,6 |
| Gato (81,3 % se quedaron) | 3,7 K | 50,1 s | 29 | 1,4 s | 40 | 51 | 3,4 |
| Gecko | 3,3 K | 49,2 s | 32 | 1,0 s | 38 | 50 | 3,5 |
| Periquito (66,4 % se quedaron) | 1,1 K | 67,2 s | 20 | 1,7 s | 44 | 46 | 3,4 |
| Pez dorado v3 (3D) | 378 | 62,3 s | 25 | 1,3 s | 38 | 57 | 3,4 |
| **Perro** | sin publicar | 48,6 s | **38** | **0,8 s** | **62** | **58** | 3,7 |

- **El control del gancho no predice vistas:** el perro de 1 M no lo pasaría (contraste 29) y el pez dorado sí (378 vistas). Sirve para no arrancar oscuro o quieto, nada más.
- **Es el video más cargado de los siete:** ~11 lugares distintos en 48,6 s, contra 2 en cada uno de Capa Oculta. Ellos meten las comparaciones en un círculo pequeño y el animal nunca sale de la pantalla; aquí el barco, la sopa y la motosierra ocupan toda la pantalla.
- **La historia acaba en el 34,8** (el tiburón huye) y quedan 13,5 s. En el gato la curva cae a partir de los 34 s. Capa Oculta hace volver al enemigo en los últimos 4 s.
- **Parecido:** perro color caramelo con pañuelo rojo, igual que el suyo.

### Los dos arreglos (27 dic, aprobados por el usuario: "Hacer los dos arreglos")

1. **Las comparaciones van en un círculo** (`bubble()` en `basilo3d-scenes.js`): el barco, la sopa y la motosierra ya no tapan la pantalla; el perro sigue en su escena, más abajo, y mira hacia el círculo. La pista de bolos se queda entera porque el perro está encima y se mide con ella.
2. **Pañuelo azul** (`C.band` en `basilo3d-art.js`; se probaron amarillo, azul, morado y verde). El azul es el que más resalta contra el naranja. Miniatura rehecha.
- **Fallo corregido:** en la versión con el arranque nuevo faltaban los sonidos de la aparición del Basilosaurus (2,3–3,5 s); un comentario en `gen.js` los había dejado fuera.
- **Medido después:** lugares distintos, de ~11 a ~8. En las tres comparaciones la imagen cambia un 28 % menos (17,0 → 12,2). En el video entero casi no se nota: un salto cada 0,8 s, igual que antes (64 → 61), porque el resto son los cortes entre escenas y el arranque.

## Resultados (27 dic, primeras horas)

- Publicado el 27 dic con la miniatura WRONG DOG (id `rkUT9SengAM`). Datos del usuario, unas pocas horas después: **1.100 vistas, 65 % se quedaron, 0:37 de 0:48,6 (~76 % visto)**.
- **Comparar con el gato a la misma edad, no con su dato final.** El gato, a las 3,7 h: 629 vistas, 70,2 % y ~70 % visto; días después, 81,3 % y 80,2 %. O sea: el perro lleva más vistas y más parte vista, pero 5 puntos menos de "se quedaron".
- La barra vuelve a ser la naranja por decisión del usuario. Con un solo video no se puede saber si la bolita ayudó o no.
- Falta: las mismas cifras y la curva a las 48 h (29 dic). Mirar si hay caída hacia el segundo 35.
