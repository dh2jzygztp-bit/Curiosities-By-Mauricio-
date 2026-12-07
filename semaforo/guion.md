# ¿Por qué el semáforo es rojo, amarillo y verde?

Short vertical 2D (1080×1920), **máximo 1:30**. Se hace con el kit `Mauricio-New-Plantels/`.

- **Voz:** Mauricio, tranquila y lenta, suave (`[softly]`) en los momentos de tensión, sin susurros.
- **Mauricio en la historia:** aparece dentro de cada escena, de cuerpo completo (`cast: mauricio`), caminando por el Londres de 1868 como un viajero en el tiempo. **No** sale en el círculo de la esquina (`narrator:false` en todos los `scene`).
- **Texto para ElevenLabs:** está en `narration.txt`, ya con las etiquetas.
- **Ajustes sugeridos en ElevenLabs:** velocidad 0.9, estabilidad media‑baja (para que las etiquetas se noten). Si el audio pasa de 1:30, recorta primero la línea de Cleveland (escena 11).

---

## Escenas (voz + imagen)

| # | Tiempo aprox. | Voz | Imagen |
|---|---|---|---|
| 1 | 0:00–0:03 | [softly] Este semáforo... está a punto de explotar. | **Frame 1 sin intro:** primerísimo plano de la lámpara de gas siseando, una llama roja que tiembla y una fuga de gas visible (humo verdoso). Zoom lento hacia la llama. SFX: siseo + tic‑tac. Texto: "1868". |
| 2 | 0:03–0:07 | Y el policía que lo maneja... no tiene ni idea. | Paneo hacia abajo: el policía jala la palanca, sonríe torcido mientras la llama crece sobre su cabeza. Mauricio, a su lado, mira la llama y luego a cámara, serio. |
| 3 | 0:07–0:13 | Londres, 1868. Frente al Parlamento, los carruajes atropellan gente casi a diario. | Calle con niebla y el Big Ben al fondo. Caballos negros salen de la niebla a toda velocidad; Mauricio se hace a un lado justo a tiempo. Sello: "WESTMINSTER". |
| 4 | 0:13–0:20 | Un ingeniero de trenes, John Peake Knight, copia lo que ya funcionaba en las vías: rojo... para detenerse. | Knight frente a una vía de tren nocturna, con una linterna roja que le ilumina la cara desde abajo. Banner con su nombre. |
| 5 | 0:20–0:26 | ¿Por qué rojo? Porque se ve desde muy lejos... y tu cerebro ya lo asocia con peligro. | Mauricio "think": la luz roja atraviesa la niebla y las demás se apagan. Íconos: ⚠️ y una gota roja. |
| 6 | 0:26–0:31 | Levanta una columna de hierro de seis metros... y de noche, la ilumina con gas. | Contrapicado: la columna se eleva como una torre, con brazos de semáforo que se mueven como patas de araña. Mauricio, chiquito a sus pies. |
| 7 | 0:31–0:33 | [softly] Gas. | Corte seco a negro con solo la llama. Silencio total un instante. |
| 8 | 0:33–0:39 | Por dentro, el gas se va escapando... y el 2 de enero de 1869... | Corte transversal de la columna: el gas sube por dentro. Un cuervo en la punta ladea la cabeza. Texto de calendario: "2 ENE 1869". |
| 9 | 0:39–0:41 | ...explota. | **Golpe:** flash blanco, shake, ¡BOOM! (SFX fuerte, aunque la voz siga bajita). El cuervo sale volando y los caballos se encabritan. Mauricio cubierto de hollín, con el pelo humeando pero **completo**. |
| 10 | 0:41–0:46 | El policía queda herido. Y Londres no lo vuelve a intentar en casi sesenta años. | El policía tirado, con la cara tiznada y la gorra chamuscada (el pelo se ve). Contador `year` que corre de 1869 a 1926. |
| 11 | 0:46–0:57 | Pero en las vías había otro problema. El verde significaba "precaución"... y el blanco, "avanza". Y el blanco se confundía con cualquier farol. | Vía nocturna con faroles blancos por todas partes; un tren avanza confundido. Tarjeta "nope": BLANCO = AVANZA con el sello "CONFUSO". |
| 12 | 0:57–1:00 | Así que el verde se quedó con su lugar. | El verde se desliza al lugar del blanco con un "clic". Mauricio asiente. |
| 13 | 1:00–1:05 | En 1914, Cleveland prende los primeros semáforos eléctricos: rojo y verde. | Esquina de Cleveland con autos antiguos. Se encienden rojo y verde con un zumbido eléctrico. Texto "1914". |
| 14 | 1:05–1:15 | ¿Y el amarillo? En 1920, un policía de Detroit, William Potts, nota que nadie alcanza a frenar... y agrega la luz de en medio. | Un auto derrapa frente a Potts, que entrecierra los ojos, sonríe de lado y enrosca un foco ámbar en medio. El amarillo se enciende como un ojo. |
| 15 | 1:15–1:21 | Tres colores... nacidos de trenes, errores... y una explosión. | Tres "flashbacks" rápidos: el tren, el farol blanco y la explosión. Termina en el semáforo moderno. |
| 16 | 1:21–1:26 | Así que la próxima vez que un rojo tarde demasiado... agradece que ya no sea de gas. | Mauricio en un cruce moderno, esperando. El rojo parpadea y él da un pasito atrás, nervioso. |
| 17 | 1:26–1:30 | ¿Tú frenas en el amarillo... o aceleras? | `outro`: botones FRENO 🟥 / ACELERO 🟩. El cuervo aterriza encima del semáforo moderno. |

---

## Personajes (diseñar aparte, todos con pelo)

Estilo: recortes 2D del kit, con sombras duras e iluminación desde abajo (rojo/gas) para que se vean inquietantes. **Nadie calvo:** el pelo debe asomarse siempre, aunque lleven sombrero o casco.

1. **Policía de Londres, 1868 (el "bobby").** Casco alto de custodio azul oscuro con insignia, levita azul de cuello alto con botones metálicos y guantes blancos. Patillas largas y pelo oscuro y grasoso que sale por debajo del casco, más un bigote fino. Es delgado, con ojeras hundidas y una sonrisa torcida, como si disfrutara mover la palanca. Expresiones: sonrisa sádica, sorpresa, tiznado.
2. **John Peake Knight, ingeniero ferroviario.** Moda de ingeniero victoriano: chaleco, levita larga, corbatín y reloj de cadena. Pelo abundante peinado hacia atrás y patillas gruesas (mutton chops). Siempre iluminado por su linterna roja desde abajo, con mirada fría y calculadora. *No hay retratos suyos muy conocidos, así que el diseño se basa en la moda de la época.*
3. **Caballos de carruaje.** Negros, pesados, con crines largas y despeinadas. Ojos con mucho blanco, espuma en la boca y vapor saliendo de los ollares. Aparecen desde la niebla como sombras con ojos.
4. **El cuervo.** Plumas negras con brillo azulado y ojos rojos que reflejan la llama. Mueve la cabeza a trompicones. Es el "testigo" que conecta 1868 con el final.
5. **William Potts, policía de Detroit, 1920.** Gorra de plato, uniforme azul con placa y bigote. Pelo corto pero visible a los lados. Sonrisa de lado, como si supiera algo que tú no.
6. **Mauricio.** El de siempre (`MAU.mauFull`), dentro de la escena. En la explosión, su pelo humea y se despeina, pero **no se quema**.

**Utilería principal:** la columna de 1868 (hierro, unos 6 m, brazos de semáforo y lámpara de gas con cristal rojo y verde), una linterna ferroviaria, el semáforo eléctrico de 1914 y el foco ámbar.

---

## Datos verificados (para no inventar)

- El semáforo se instaló el 10 de diciembre de 1868 frente al Parlamento de Londres. Lo diseñó el ingeniero ferroviario John Peake Knight y lo manejaba un policía.
- Explotó por una fuga de gas el 2 de enero de 1869, **menos de un mes después**, e hirió al policía.
- En los ferrocarriles antiguos: rojo = alto, verde = precaución y blanco = vía libre. El blanco se cambió por verde porque se confundía con otras luces.
- Cleveland, 5 de agosto de 1914: semáforo eléctrico rojo y verde (con un timbre).
- Detroit, 1920: William Potts crea el semáforo de tres colores con ámbar.
- Londres volvió a usar semáforos en los años veinte (1926), unos 58 años después.
