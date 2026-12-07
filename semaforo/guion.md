# ¿Por qué el semáforo es rojo, amarillo y verde?

Short vertical 2D (1080×1920), **máximo 1:30**. Se hace con el kit `Mauricio-New-Plantels/`.

- **Voz:** Mauricio, tranquila y lenta. Sin susurros: se usa `[softly]` para los momentos de tensión.
- **Mauricio en la historia:** aparece dentro de cada escena, de cuerpo completo (`cast: mauricio`), como un viajero en el tiempo. **No** sale en el círculo de la esquina (`narrator:false` en todos los `scene`).
- **Texto para ElevenLabs:** está en `narration.txt`, ya con las etiquetas (unas 210 palabras).
- **Ajustes sugeridos en ElevenLabs:** velocidad 0.9, estabilidad media‑baja. Si el audio pasa de 1:30, recorta primero la línea de Cleveland (escena 12).

## Estilo tomado del video de referencia (¿Por qué los ríos hacen curvas?)

1. **La pregunta va en el primer segundo, con una contradicción.** El de los ríos dice "¿por qué hacen curvas, si el agua siempre busca el camino corto?". Aquí es "¿por qué rojo, amarillo y verde… si el primero explotó?".
2. **Un titular arriba que cambia cada 3–6 s.** Son dos líneas de 2–4 palabras en blanco con borde negro, y la palabra clave va en **rojo** (en el kit, `*estrellas*`).
3. **Etiquetas de dato.** Son cajitas negras con letra tipo máquina de escribir y una línea que señala la cosa, por ejemplo `10 DIC 1868 · WESTMINSTER`. Hacen que el video se sienta verificado.
4. **Un solo mundo en miniatura.** Todo pasa en una maqueta de la calle sobre una mesa, y la cámara se mueve por ella sin cortes bruscos. Las épocas cambian dentro del mismo escenario.
5. **Una comparación cotidiana.** En el de los ríos es la taza de té. Aquí es **el atardecer**: el rojo es la luz que más lejos viaja por el aire.
6. **Un dato de hoy hacia el final:** cuánto dura el amarillo. Luego cierra repitiendo la idea del inicio.

---

## Escenas

| # | Tiempo aprox. | Voz | Titular (rojo = *así*) | Imagen y etiqueta |
|---|---|---|---|---|
| 1 | 0:00–0:05 | ¿Por qué el semáforo es rojo, amarillo y verde... si el primero del mundo... explotó? | ¿POR QUÉ *ROJO*? → EL PRIMERO *EXPLOTÓ* | Frame 1 sin intro: el semáforo moderno en la maqueta. La cámara baja y, en su lugar, aparece la columna de gas de 1868 con la llama temblando. Mauricio la mira, de espaldas. |
| 2 | 0:05–0:09 | Londres, 1868. Los carruajes atropellan gente casi a diario. | LONDRES, *1868* | Calle con niebla y el Big Ben al fondo. Caballos negros salen de la niebla; Mauricio se hace a un lado justo a tiempo. `WESTMINSTER · 1868` |
| 3 | 0:09–0:14 | Un ingeniero de trenes, John Peake Knight, copia las señales de las vías. | IDEA DE *TRENES* | Knight junto a una vía, con la linterna roja que le ilumina la cara desde abajo. `JOHN PEAKE KNIGHT · INGENIERO FERROVIARIO` |
| 4 | 0:14–0:19 | Y en las vías, el rojo ya significaba "alto". ¿Por qué rojo? | ROJO = *ALTO* → ¿POR QUÉ *ROJO*? | Señal de tren que baja su brazo, con la luz roja. Mauricio ladea la cabeza. |
| 5 | 0:19–0:25 | Por lo mismo que el atardecer es rojo: es la luz que más lejos viaja por el aire. | COMO EL *ATARDECER* | **La comparación:** atardecer sobre la maqueta. Rayos azules se dispersan y el rojo atraviesa la niebla hasta el fondo. `LUZ ROJA · SE DISPERSA MENOS` |
| 6 | 0:25–0:31 | Levanta una columna de hierro de seis metros... y de noche, la ilumina con gas. | *6 m* DE HIERRO | Contrapicado: la columna se alza como una torre y sus brazos se mueven como patas de araña. Mauricio, chiquito a sus pies. `10 DIC 1868 · PARLIAMENT SQUARE` |
| 7 | 0:31–0:33 | Gas. | *GAS* | Corte a negro con solo la llama. Un instante de silencio. |
| 8 | 0:33–0:40 | Pero por dentro, el gas se escapa... y el 2 de enero de 1869... explota. | SE *ESCAPA*… → ¡*BOOM*! | Corte transversal: el gas sube por dentro y un cuervo en la punta ladea la cabeza. **Golpe** en "explota": flash, shake y ¡BOOM! fuerte. Los caballos se encabritan. Mauricio queda tiznado, con el pelo humeando pero **completo**. `2 ENE 1869` |
| 9 | 0:40–0:45 | El policía queda herido. Y Londres no lo intenta de nuevo en casi sesenta años. | CASI *60 AÑOS* | El policía tirado, con la cara tiznada y el casco chamuscado (el pelo se ve). Contador `year` de 1869 a 1926. |
| 10 | 0:45–0:53 | Pero en los trenes, el verde no significaba "avanza"... significaba "precaución". "Avanza" era blanco. | VERDE = *CUIDADO* → BLANCO = *AVANZA* | Tres linternas ferroviarias en fila (roja, verde y blanca) con su etiqueta cada una. `SEÑALES FERROVIARIAS · SIGLO XIX` |
| 11 | 0:53–0:59 | Y una luz blanca... se confunde con cualquier farol. Así que el verde ocupó su lugar. | ¿CUÁL ES *CUÁL*? → EL VERDE *GANA* | La vía nocturna se llena de faroles blancos y la luz de la señal se pierde entre ellos. Luego el verde se desliza a su lugar con un "clic". |
| 12 | 0:59–1:04 | En 1914, Cleveland enciende los primeros semáforos eléctricos: rojo y verde. | AHORA *ELÉCTRICO* | La misma esquina de la maqueta cambia de época: llegan autos antiguos y se encienden rojo y verde con un zumbido. `CLEVELAND · 5 AGO 1914` |
| 13 | 1:04–1:13 | ¿Y el amarillo? En 1920, un policía de Detroit, William Potts, nota que nadie alcanza a frenar... y agrega una luz en medio. | ¿Y EL *AMARILLO*? → LA LUZ DE *EN MEDIO* | Un auto derrapa frente a Potts, que sonríe de lado y enrosca un foco ámbar en medio. Se enciende como un ojo. `DETROIT · 1920` |
| 14 | 1:13–1:19 | Hoy, ese amarillo dura de tres a seis segundos... según la velocidad de la calle. | *3 A 6* SEGUNDOS | **El dato de hoy:** el semáforo moderno con un contador que baja de 6 a 3, y velocímetros al lado. Mauricio mira su reloj. |
| 15 | 1:19–1:25 | Rojo, amarillo y verde. Tres colores que salieron de trenes... errores... y una explosión. | TRENES, ERRORES Y UNA *EXPLOSIÓN* | La cámara se aleja de la maqueta completa: la vía, los faroles y la columna quemada, hasta llegar al semáforo moderno (cierre que repite la escena 1). El cuervo aterriza encima. |
| 16 | 1:25–1:30 | ¿Tú frenas en el amarillo... o aceleras? | ¿*FRENAS* O *ACELERAS*? | `outro`: botones FRENO 🟥 / ACELERO 🟩. Mauricio, con una sonrisa traviesa. |

---

## Personajes (diseñar aparte, todos con pelo)

Estilo: recortes 2D del kit, con sombras duras e iluminación desde abajo (rojo/gas) para que se vean inquietantes. **Nadie calvo:** el pelo debe asomarse siempre, aunque lleven sombrero o casco.

1. **Policía de Londres, 1868 (el "bobby").** Casco alto de custodio azul oscuro con insignia, levita azul de cuello alto con botones metálicos y guantes blancos. Patillas largas y pelo oscuro y grasoso que sale por debajo del casco, más un bigote fino. Es delgado, con ojeras hundidas y una sonrisa torcida, como si disfrutara mover la palanca. Expresiones: sonrisa sádica, sorpresa, tiznado.
2. **John Peake Knight, ingeniero ferroviario.** Moda de ingeniero victoriano: chaleco, levita larga, corbatín y reloj de cadena. Pelo abundante peinado hacia atrás y patillas gruesas (mutton chops). Siempre iluminado por su linterna roja desde abajo, con mirada fría y calculadora. *No hay retratos suyos muy conocidos, así que el diseño se basa en la moda de la época.*
3. **Caballos de carruaje.** Negros, pesados, con crines largas y despeinadas. Ojos con mucho blanco, espuma en la boca y vapor saliendo de los ollares. Aparecen desde la niebla como sombras con ojos.
4. **El cuervo.** Plumas negras con brillo azulado y ojos rojos que reflejan la llama. Mueve la cabeza a trompicones. Es el "testigo" que conecta 1868 con el final.
5. **William Potts, policía de Detroit, 1920.** Gorra de plato, uniforme azul con placa y bigote. Pelo corto pero visible a los lados. Sonrisa de lado, como si supiera algo que tú no.
6. **Mauricio.** El de siempre (`MAU.mauFull`), dentro de la escena. En la explosión, su pelo humea y se despeina, pero **no se quema**.

**Utilería principal:** la columna de 1868 (hierro, unos 6 m, brazos de semáforo y lámpara de gas con cristal rojo y verde), linternas ferroviarias (roja, verde y blanca), el semáforo eléctrico de 1914, el foco ámbar y el semáforo moderno.

---

## Datos verificados (para no inventar)

- El semáforo se instaló el 10 de diciembre de 1868 frente al Parlamento de Londres. Lo diseñó el ingeniero ferroviario John Peake Knight y lo manejaba un policía.
- Explotó por una fuga de gas el 2 de enero de 1869, **menos de un mes después**, e hirió al policía.
- En los ferrocarriles antiguos: rojo = alto, verde = precaución y blanco = vía libre. El blanco se cambió por verde porque se confundía con otras luces.
- El rojo se ve de lejos porque es la luz que menos se dispersa en el aire; por eso el atardecer se ve rojo.
- Cleveland, 5 de agosto de 1914: semáforo eléctrico rojo y verde (con un timbre).
- Detroit, 1920: William Potts crea el semáforo de tres colores con ámbar.
- Hoy el amarillo dura de 3 a 6 segundos, según la velocidad de la calle (recomendación de ingeniería de tránsito; varía por país).
- Londres volvió a usar semáforos en los años veinte (1926), unos 58 años después.
