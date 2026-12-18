# Si tu gato tuviera que cazar bisontes: guion y plan (v1)

El usuario eligió este tema el 18 dic 2026, después de mandar dos Shorts de ejemplo de @CapaOcultaYT ("¿Y si tu caimán quisiera cazar dinosaurios?", 143K vistas en 6 días, y "¿Y si tu hipopótamo no saliera nunca del agua?"). Pidió dos cosas: **mejorar los segundos 4 a 9** y **empezar con un sonido fuerte de algo cayendo**, como el de esos ejemplos.

## Qué tomamos de los ejemplos (el formato, no el contenido)

- **Hablan del animal del espectador:** "¿Y si **tu** caimán…?". Es lo que tienen los 4 Shorts del canal que pasaron de 1.000 vistas (tu pez, tus ojos, tu tortuga).
- **El final se promete en el segundo 1:** "acabaría convertido en…", con un fantasma verde translúcido del animal final encima del actual.
- **En el segundo 4 ya empieza la cadena:** "Primer problema: … Así que …". Cada problema tiene un cambio del cuerpo que se ve en pantalla. El espectador sabe hacia dónde va (el fantasma) y ve cómo se acerca. Por eso no se va entre los segundos 4 y 9, que es donde nosotros perdemos ~30 puntos (`../RETENCION.md`).
- **El sonido del principio:** un silbido que baja de agudo a grave (algo que cae) desde el primer fotograma, con la voz encima casi enseguida.

## Guion para ElevenLabs

Está en `narration.txt`, listo para pegar con la voz de Liam. Son **172 palabras**: al ritmo del pulpo (3,27 palabras/s) dura **~52 s**, dentro de los 48–55 s. Si la toma pasa de 55 s, se acelera con `atempo`.

| Segundo aprox. | Frase | Qué se ve | Duda que queda abierta |
|---|---|---|---|
| 0–3,7 | If your cat had to hunt bison, it would turn into this. | Un bisonte cae del cielo junto a un gato (el golpe del sonido). En "this", el fantasma verde de un dientes de sable aparece encima del gato | ¿En qué? ¿Cómo? |
| 3,7–9,8 | Problem one: a bison weighs as much as two hundred cats. So your cat grows up to sixty times heavier. | Ver "Los segundos 4 a 9" | ¿Basta con eso? |
| 9,8–15,9 | Problem two: a bison fights back. So its arm bones get thicker than any cat alive, to wrestle it down. | El bisonte patea; los brazos del gato engordan; rayos X del hueso | ¿Y cómo lo mata? |
| 15,9–25,1 | Problem three: that neck is way too thick to bite. So its fangs grow as long as a pencil, and its jaw opens nearly twice as wide as a lion's. | Cuello enorme; los colmillos crecen junto a un lápiz; la boca se abre con un arco al lado de la de un león | ¿Ya está? |
| 25,1–34,6 | Problem four: fangs that long can snap. So its bite is weak, just a third of a lion's. It pins the bison first, then makes one precise bite to the throat. | Un colmillo se raja (¡CRAC!); medidor de mordida 1/3; lo sujeta con los brazos | ¿Existe de verdad? |
| 34,6–44,6 | And this isn't made up. This is Smilodon, your cat's distant cousin. It hunted where Los Angeles is now, and more than two thousand of their skulls came out of its tar pits. | El fantasma se vuelve real. **Entra Mauricio** con una calavera. Mapa de Los Ángeles; pozo de brea; pila de calaveras "2.000" | ¿Solo los gatos? |
| 44,6–49,2 | Weirder still, nature built saber teeth at least five separate times. Even in a marsupial. | 5 siluetas con dientes de sable, la última con bolsa de marsupial | Queda abierta (comentarios) |
| 49,2–52,6 | So next time your cat stares at you like that, remember… | Un gato casero mira fijo a cámara; Mauricio lo mira de reojo | **Bucle** al fotograma 0: "If your cat had to hunt bison…" |

- **El bucle:** la última frase ("remember…") termina en la primera ("If your cat had to hunt bison, it would turn into this."). El último plano vuelve a dibujar el fotograma 0, como en la rata.
- **El nombre *Smilodon* no sale hasta el segundo 35:** antes es "this", el fantasma. Así la duda "¿en qué se convierte?" dura medio video.
- **Mauricio no sale antes del segundo 10** (regla de la pitón): entra en el 35, en el cambio de "hipótesis" a "es real".
- **Una sola idea por frase y un problema cada 6–9 s,** con un número que aparece en pantalla en cada uno: 200, ×60, el lápiz, 2×, 1/3, 2.000, 5.

## Los segundos 4 a 9 (lo que pidió el usuario)

En la avispa, la pitón y el pulpo se pierden ~30 puntos entre los segundos 4 y 9 (6 puntos por segundo, el triple que en el resto del video). Este tramo es "Problem one" entero, y en pantalla cambia algo cada segundo:

| Segundo | Palabra | Qué pasa |
|---|---|---|
| 3,7 | "Problem one" | Arriba se ven **4 casillas vacías** (los 4 problemas) y la primera se enciende con un golpe. El espectador sabe cuánto falta y que el video avanza |
| 4,5 | "a bison weighs" | Zoom rápido al bisonte, que bufa y escarba |
| 5,5 | "two hundred cats" | La silueta del bisonte se llena de gatitos que aparecen a toda velocidad, con un contador de 0 a 200 y ticks que se aceleran |
| 7,3 | "So your cat grows" | El gato crece a saltos (pop, pop, pop) dentro de su fantasma verde. La cámara se aleja para que quepa |
| 8,8 | "sixty times heavier" | Sello "×60". El gato ya llena una parte del fantasma; la casilla 1 queda marcada ✓ |

Además: el fantasma del dientes de sable **no sale de pantalla** en todo el primer minuto. Cada problema rellena una parte (cuerpo, brazos, colmillos, mandíbula), como una barra de progreso dentro del dibujo.

## El sonido del principio

Es un efecto nuevo del kit, **`drop`** (en `Mauricio-New-Plantels/tools/mix.py`; no usa grabaciones, se sintetiza). Primero suena un silbido de caída fuerte y grave desde el fotograma 0: un tono que baja de 1.700 a 260 Hz, con el aire alrededor y un rugido grave que crece al acercarse. Luego cae algo pesado: un golpe grave saturado, un chasquido, un crujido, un segundo golpe más pequeño al asentarse, restos que rebotan y un retumbo largo. Dura unos 3 s. Suena por encima de la voz y la música, sin bajar con ellas.
- **v2 (18 dic):** el usuario lo pidió más grave y más largo. Antes el silbido bajaba de 2.700 a 620 Hz, caía a los 0,42 s y el golpe duraba ~1,7 s.

- Va en `sfx:[[0,'drop',1.0,0.75]]`: el último número es el segundo en que cae (0,75 s; si se quiere más corto, se baja ese número). El bisonte toca el suelo en ese mismo fotograma, con polvo y la cámara temblando.
- Está ajustado para que el golpe se oiga **más fuerte que el silbido también en el altavoz del móvil**, no solo con auriculares.
- Muestra para escucharlo: `demo_sonido_inicio.mp3`.
- **Aprobado por el usuario (v2, 18 dic):** se usa para empezar todos los videos, con algo que cae en el fotograma 0.

## Escenas y sonido (hecho en la v1)

- **Escenas:** 25 planos en `Mauricio-New-Plantels/smilo-art.js` (`sFall` … `sStare`, más `sLoop` y `sThumb`), cada uno con su palabra de `words.json`. Un solo gato dibujado (`felid`) que se transforma poco a poco en *Smilodon*: en cada problema crece una parte (tamaño, brazos, colmillos, mandíbula) dentro del fantasma verde.
- **Fotograma 0:** un bisonte cae girando en el salón encima del gato y aterriza a los 0,75 s, con polvo, una grieta y la cámara temblando. Prueba del gancho: luz 175, contraste 59, movimiento 28 (el pez dorado: 133 / 58 / 38).
- **Segundos 4–9:** se hizo casi como el plan, con un cambio en "two hundred cats": en vez de llenar la silueta del bisonte, hay una **balanza**. El bisonte está en un platillo, y en el otro caen gatitos mientras el contador sube de 0 a 200. Luego el gato crece a saltos dentro del fantasma, con el sello "×60".
- **Las 4 casillas** de arriba se encienden en "one / two / three / four" y se marcan ✓ al resolver cada problema. Se van en "And this isn't made up".
- **Solo números en pantalla:** 200, ×60, 2×, 1/3, 2,000, 5.
- **El final:** Mauricio con su gato en brazos y el fantasma detrás. El último fotograma vuelve al primero (bucle).
- **Música:** *Run Amok* (Kevin MacLeod, CC BY 4.0) durante los cuatro problemas, hasta 33,95 s. *Five Armies* (Kevin MacLeod, CC BY 4.0) entra en "This is Smilodon" (34,22 s), más épica. Las pistas recortadas están en `music_a.mp3` y `music_b.mp3`; el crédito va en `upload.md`.

Render:

```bash
cd Mauricio-New-Plantels && node tools/build.js ../sabertooth-cat/video.js --music ../sabertooth-cat/music_a.mp3 --music-vol 0.48 --music-end 33.95 --music2 ../sabertooth-cat/music_b.mp3 --music2-at 34.22 --music2-vol 0.45
```

Los volúmenes son más altos que en Toxoplasma (0,2) porque `mix.py` iguala cada pista por su pico, no por su volumen medio, y estas dos tienen picos altos. Con 0,48 y 0,45 la música queda unos 13 dB por debajo de la voz, como en Toxoplasma. Con 0,17 y 0,11 (el primer intento) casi no se oía.

## Datos verificados y matices

- **Es una hipótesis, como en los ejemplos.** Tu gato no evolucionaría hasta un *Smilodon* ni es su antepasado. Son primos lejanos dentro de la familia de los félidos, y eso es lo que dice el guion ("your cat's distant cousin").
- **"200 cats":** un bisonte macho pesa ~900 kg y un gato casero ~4,5 kg.
- **"Up to sixty times heavier":** *S. fatalis* (el de Los Ángeles) pesaba unos 160–280 kg; 280 / 4,5 ≈ 62. *S. populator* (Sudamérica) llegaba a 436 kg según Guinness, pero no lo usamos.
- **"Arm bones thicker than any cat alive":** según Meachen-Samuels y Van Valkenburgh (2010), el húmero de *Smilodon* tiene la pared del hueso más gruesa que el de cualquier félido actual, y también que el del león americano. Lo interpretan como que sujetaba a la presa con los brazos.
- **"Fangs as long as a pencil":** los de *S. fatalis* medían ~18 cm (7 pulgadas); un lápiz mide ~17,5–19 cm. Los 28 cm son de *S. populator* (Guinness).
- **"Jaw opens nearly twice as wide as a lion's":** las estimaciones van de 110° a 120° (algún modelo da 90°), y la del león es 65–70°. Por eso en pantalla va "2×", no un número de grados.
- **"A third of a lion's":** McHenry y otros (PNAS, 2007): la mordida por músculos de la mandíbula era un tercio de la de un león del mismo tamaño. La presa se sujetaba primero y la mordida iba al cuello.
- **"Fangs that long can snap":** los colmillos largos y aplanados resistían peor la flexión; esa es la razón más citada para que sujetara a la presa antes de morder.
- **"More than two thousand of their skulls":** el Florida Museum dice que en los pozos de brea de La Brea (Los Ángeles) se han encontrado más de 2.000 cráneos. Science News habla de 166.000 huesos de unos 3.000 individuos.
- **"At least five separate times. Even in a marsupial":** los dientes de sable evolucionaron por separado en al menos 5 linajes de mamíferos, marsupiales incluidos (*Thylacosmilus*). Lo dice Janis y otros (PeerJ, 2020); el mismo estudio cree que *Thylacosmilus* quizá no mataba con los colmillos, pero los tenía. Estrictamente, *Thylacosmilus* era un esparasodonte, pariente cercano de los marsupiales actuales; se le llama "marsupial dientes de sable" de forma informal. Va explicado en la descripción.
- **Bisontes como presa:** los isótopos de La Brea apuntan a bisontes y caballos. Otro estudio (2019) dice que también cazaba en bosques. "If your cat had to hunt bison" es la hipótesis del video, no una afirmación.

## Título y miniatura

- **Título elegido:** "What if your cat had to hunt bison?" (ver `upload.md`).
- **Miniatura:** borrador en `thumbnail_v1.png`: el gato casero con el fantasma verde del dientes de sable detrás y "×60".

## Resultados (v1, publicado el 18 dic 2026 hacia las 18:30)

Primeras ~3,7 horas (hasta las 22:18), 629 vistas interesadas. Miniatura del usuario, no la del borrador: el fantasma verde con colmillos, el gato naranja rugiendo, Mauricio asustado abajo a la izquierda y "60x BIGGER CAT".

| Video | Se quedaron para mirar | Duración promedio | Parte vista |
|---|---|---|---|
| Tortuga | 49,7 % | 0:36 de 0:51 | ~71 % |
| Pitón (2 días) | 61,2 % | 0:30 de 0:54 | 57 % |
| Pulpo v3 (3 h, 591 vistas) | 68,5 % | 0:32 de 0:48 | ~67 % |
| Rata v1 (5 h, 537 vistas) | ~50 % (leído de la barra) | 0:34 de 0:50 | ~69 % |
| **Gato v1 (3,7 h, 629 vistas)** | **70,2 %** | **0:35 de 0:50** | **~70 %** |
| Goldfish (40K, referencia) | 75,4 % | | 82 % |

- **"Se quedaron para mirar" 70,2 %:** el mejor desde el goldfish. Son 20 puntos más que la rata y 2 más que el pulpo. Esto se decide en el primer segundo: el bisonte grande que cae con el sonido `drop`, "If your cat" (el tema es del espectador desde la segunda palabra) y la miniatura. Es un solo video, así que no se puede saber cuál de las tres cosas pesó más. Pero el arranque nuevo no hizo daño, y sigue siendo la regla para empezar los videos.
- **La parte vista (~70 %) casi no cambió:** la rata tenía ~69 %. Para pasar la prueba hace falta ~80 %. Si las casillas, la balanza y el ×60 arreglaron los segundos 4–9, la gente se está yendo en otro tramo. Lo dirá la curva de retención.
- **13 me gusta (2,1 %) y 0 veces compartido.**
- **Vistas:** subieron de golpe hacia las 19:40 y se aplanaron cerca de 630, como las otras (la rata, cerca de 540). A las 22:43 había 631 (solo 2 más en 25 minutos) y 70,1 % se quedaron. Es la prueba inicial. Falta ver si YouTube lo empuja en las próximas 24–48 h.
- **Después (dato del usuario):** se quedó en ~1.000 vistas, con un 4,8 % de clics en la miniatura. Ese porcentaje solo cuenta donde se ve la miniatura (canal, búsqueda, sugeridos). En el feed de Shorts no hay miniatura, y ahí deciden "se quedaron" y la parte vista. Falta mirar en Studio qué parte de las vistas vino del feed (Fuentes de tráfico).
- **Metas del usuario (18 dic): 0:45 de duración promedio y 80 % que se quedan para mirar.**
  - 0:45 en un video de 50 s es un 90 % visto. Es lo que hizo el goldfish en segundos: el 82 % de 0:55 da unos 0:45.
  - 80 % que se quedan es más que el goldfish (75,4 %). Esto se decide en el fotograma 0 y en la primera palabra.
- **Hipótesis para el 80 %:** en el feed no se ve la miniatura, solo el fotograma 0. Hoy ese fotograma tiene el bisonte en el aire y el gato pequeño y cortado en la esquina, y el subtítulo dice "IF", que no significa nada. Lo que se ve el primer segundo debería funcionar como miniatura: el animal del espectador grande y centrado, el fantasma verde de la forma final ya detrás (la promesa) y algo cayendo. La primera palabra debería ser el animal ("Your cat…"). Los dos que más se quedaron (gato 70,2 %, pulpo 71,1 %) eran los más claros en el primer segundo.
- **Hipótesis de por qué se quedó en 0:35:** la historia termina en el segundo 32 y el video sigue 18 s más. La cuarta casilla se marca ✓ a los 31,8 s y en pantalla ya no queda ningún problema: las casillas le dicen al espectador que se acabó. Después vienen 18 s de datos extra (Los Ángeles, los pozos de brea, 5 veces, el marsupial), sin nada en juego. Es el 36 % del video. Si la curva cae fuerte justo después del segundo 32, se confirma.
- **Pendiente:** la curva de retención (Studio tarda hasta 2 días). Comparar el tramo de 4 a 9 s con el de la pitón, la avispa y el pulpo (pierden ~30 puntos ahí) y buscar dónde está ahora la caída más grande.

## Fuentes

- Meachen-Samuels y Van Valkenburgh 2010 (PLoS ONE), húmero: https://pmc.ncbi.nlm.nih.gov/articles/PMC2896400
- McHenry y otros 2007 (PNAS), mordida: https://www.nationalgeographic.com/science/article/sabre-toothed-cats-had-weak-bites
- Florida Museum, *Smilodon fatalis* (peso, 2.000 cráneos): https://www.floridamuseum.ufl.edu/florida-vertebrate-fossils/species/smilodon-fatalis/
- Science News, 166.000 huesos y ~3.000 individuos: https://www.sciencenews.org/article/saber-toothed-cats-smilodon?tgt=nr
- Guinness, el dientes de sable más grande (28 cm, 436 kg): https://guinnessworldrecords.com/world-records/93329-largest-sabre-toothed-cat
- Apertura de la mandíbula (110° según algunos autores): https://phys.org/news/2022-12-smilodon-saber-teeth.pdf
- Janis y otros 2020 (PeerJ): al menos 5 linajes de mamíferos con dientes de sable, y el caso de *Thylacosmilus*: https://peerj.com/articles/9346
