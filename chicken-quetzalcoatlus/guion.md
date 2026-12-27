# Gallina → Quetzalcoatlus (27 dic 2026)

**Estado: video terminado el 27 dic (`out/chicken-quetzalcoatlus.mp4`, 49,3 s, voz y efectos, sin música). Datos para subir en `upload.md`.** Tema aprobado por el usuario ("Hacer la gallina"). El guion está en `narration.txt` (178 palabras).

- **Voz:** Liam (ElevenLabs v4). De las dos tomas se usó la segunda (57,4 s, `voice_raw.mp3`): dice todo el guion. Se recortaron 4,4 s de pausas y se aceleró 1,08× → `voice.mp3`, 49,1 s. En `words.json`, "T-Rex" es una sola palabra.
- **Gancho OK:** luz 166, contraste 50 (justo en el mínimo), movimiento 45.

**Título:** `What if your chicken had to hunt dinosaurs?` La misma fórmula que el gato y el gecko, los dos con más vistas de los últimos.

**Por qué este tema:** el espectador espera un T. rex, sale otro monstruo y la última frase lo remata: el Quetzalcoatlus no era un dinosaurio, pero la gallina sí. "Gallina → T. rex" está muy repetido en inglés; en las dos búsquedas del 27 dic (25 resultados cada una) ningún título lleva una gallina a un Quetzalcoatlus.

**Lo que dice el estudio completo** (`FORMATO_CAPAOCULTA.md`, sección 11): las aves son su mejor grupo con varios videos (mediana 173K), "cazar" rinde el doble que el resto y las historias reales de los grandes tratan de una confusión. En contra: gallo → ave del terror solo tiene 33K (un día) y nuestro periquito → ave del terror, 1,1K. El ave sola no basta; lo fuerte aquí es el monstruo y el giro.

**Ojo:** el monstruo y el orden de los cambios (crecer, alas, cuatro patas, pico) son los de su cigüeña (786K). Lo nuestro es la mascota, las comparaciones, los apodos, el giro final, los dibujos y el idioma.

## Lo mejor de cada uno, y dónde va

| De | Qué cogemos | Dónde |
|---|---|---|
| Perro → chupacabras (1M) | Un solo lugar, la comparación en un círculo pequeño y "ya parece medio…" | Todo el video: un claro del bosque con helechos y un arroyo |
| Cachalote → leviatán (1M) | El final: ahora huyen de él | El T. rex vuelve y se queda sin gallina |
| Cigüeña → quetzalcoatlus (786K) | La forma final en el fotograma 0 y el rebobinado; "no es un dinosaurio" | Arranque y última frase |
| Iguana → mosasaurio (468K) | El enemigo del principio vuelve al final | T. rex en el segundo ~4 y en el ~42 |
| Gallina → velocirraptor (237K) | La mascota: la gallina | — |
| Lagartija → dragón (233K) | Comparaciones de casa que hacen gracia | Nugget, servilletas, vestido de novia, lata de patatas |
| Rinoceronte → triceratops (99K) | Una historia real con una confusión | El hueso de 1971 y "no era un dinosaurio" |
| Cerdo → cerdo del infierno | La parte cambiada se queda con el color del animal final | A mitad del video, media gallina ya es Quetzalcoatlus |

## Plano a plano (como está hecho)

| Segundo | Escena | Qué se ve |
|---|---|---|
| 0–4,2 | `q3Open` | Fotograma 0: el Quetzalcoatlus con una **cría de dinosaurio colgando del pico**. ◄◄ y la gallina, grande. En "dinosaurs", el T. rex asoma detrás. En su nombre, el Quetzalcoatlus vuela por encima y el T. rex se asusta |
| 4,2–7,1 | `q3Nugget` | **Persecución:** la gallina corre y el T. rex le tira tres mordiscos ("one", "rex", "chicken"). Círculo: un nugget con cresta. Es el hueco donde el gecko perdió 28 puntos |
| 7,1–11,7 | `q3Grow`, `q3Spurt`, `q3Heavy` | Crece en tres saltos junto a una jirafa, mira al T. rex a los ojos y este recula; corre, aletea y se cae |
| 11,7–18,6 | `q3Napkin`, `q3Wings`, `q3Glider`, `q3Half` | Círculo: dos servilletas. Las alas se estiran junto a una avioneta. Vuela. Barra del 50 % |
| 18,6–25,9 | `q3Drag`, `q3Dress`, `q3Fold`, `q3Drive` | Arrastra las alas y tropieza. Círculo: corriendo con vestido de novia. Las dobla, anda a cuatro patas y galopa hacia la cámara |
| 25,9–33,5 | `q3Hide`, `q3Can`, `q3Beak`, `q3Chop` | La cría se esconde. Círculo: la mano en la lata. El pico crece y la saca por la cola, sin sangre |
| 33,5–41,3 | `q3Real`, `q3Texas`, `q3Bone`, `q3Flew` | Primer plano del pico. Texas, "1971", el hueso y su agujero; el fantasma lima gigante sobre el estudiante |
| 41,3–44,8 | `q3Back`, `q3Jump` | Vuelve el T. rex. Un salto, "SNAP!" al aire y "?" |
| 44,8–49,3 | `q3Land`, `q3Hen` | Aterriza en el plano del fotograma 0 y dice que no con la cabeza: "DINOSAUR ✗". Se convierte en la gallina: "DINOSAUR ✓". Misma cámara que el fotograma 0: bucle |

**Ajustes:** 3D simple; `progressBar: {h: 22, y: 1822}` (la barra naranja del gecko, pedido del usuario; sin `progressCircle`). La gallina lleva un pañuelo azul y conserva la cresta roja en todas las formas: se ve siempre que es "tu gallina". La parte que cambia se pone lima y se queda con el color del Quetzalcoatlus. Bruma en el bosque para que los personajes resalten.

**Música (decidido por el usuario el 27 dic: "La pongo en Shorts"):** quiere "Everything in Its Right Place" (Radiohead). Tiene derechos: no se descarga ni se mezcla aquí. **Render final sin `--music`** y se entrega `out/chicken-quetzalcoatlus.mp4` (voz y efectos); él añade la canción con el selector de sonidos de Shorts. Si no aparece o dura menos que el video, la canción de siempre.

## Datos

- **Hallazgo:** Douglas Lawson, estudiante de 22 años, Big Bend (Texas), 1971. El hueso era largo y hueco. Se publicó en *Science* en 1975. [National Park Service](https://www.nps.gov/bibe/learn/nature/pterosaur.htm), [Universidad de Texas](https://www.jsg.utexas.edu/txvp/collections/the-texas-pterosaur/).
- **Tamaño:** 10–11 m de punta a punta (una Cessna 172 mide ~11 m, de memoria) y ~230 kg; otra estimación llega a ~540 kg. "Tan alto como una jirafa": [National Geographic](https://www.nationalgeographic.com/science/article/searching-for-the-backstory-of-airborne-giants).
- **Salto:** unos 2,4 m hacia arriba para despegar (Padian y otros, 2021). [Universidad de Texas](https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/). Otros creen que saltaba con las cuatro patas: no decir con cuáles.
- **Crías de dinosaurio:** es una idea de Witton y Naish (2008), no algo probado. Otros lo ven como una garza que pescaba. [Artículo](https://pmc.ncbi.nlm.nih.gov/articles/PMC2386974). Decirlo en la descripción.
- **A cuatro patas:** apoyaba las manos, pero empujaba sobre todo con las patas de atrás (Padian 2021).
- **T. rex en Texas:** solo hay restos dudosos en la misma formación. El video es un "¿y si…?", así que no se dice que vivieran juntos.
- **La gallina es un dinosaurio y el pterosaurio no:** [Museo de Historia Natural de Utah](https://nhmu.utah.edu/articles/why-arent-pterosaurs-dinosaurs), [AMNH](https://www.amnh.org/explore/news-blogs/what-is-a-pterosaur).
- En la descripción: una gallina no se convertiría en un Quetzalcoatlus ni desciende de él.

## Resultados

**27 dic, 32 min después de publicarlo:** 44 vistas, 35 % se quedaron (dato del usuario). Con tan pocas vistas el valor real puede estar entre ~23 % y ~50 %: bajo en cualquier caso, pero provisional.

Los primeros 3 s comparados con los otros tres "What if your ___ had to hunt ___?" (son hipótesis, no están probadas):

| | Gato (81,3 %) y gecko (80,3 %) | Perro (65 % en las primeras horas) | Gallina (35 % a los 32 min) |
|---|---|---|---|
| Lugar | El salón de casa | El salón de casa | Un bosque |
| Fotograma 0 | La mascota y un gigante que **cae del techo** | El perro mordiendo un tiburón | Un animal que casi nadie conoce, con otro colgando |
| Segundo 0–1 | Una sola imagen que se entiende | Un zoom a la mordida | Tres imágenes: monstruo, rebobinado y gallina quieta |
| Peligro en pantalla | Desde el fotograma 0 | Desde el fotograma 0 | Desde el segundo ~1,2 |
| El monstruo final | Se guarda hasta el segundo ~2,5–3 | Se guarda (fantasma en el 2,3) | Se enseña ya en el fotograma 0 |

"Gancho OK" solo mide luz, contraste y movimiento: no sabe si la imagen se entiende.

**Arreglo propuesto, sin hacer (falta el sí del usuario):** la gallina en el salón y el T. rex cayendo del techo desde el fotograma 0, sin monstruo ni rebobinado. Misma voz.
