# Gallina → Quetzalcoatlus (propuesta, 27 dic 2026)

**Estado: propuesta de Claude, a la espera de que el usuario elija el tema y grabe la voz.** El guion está en `narration.txt`: 180 palabras. Al ritmo del perro (179 palabras en 48,3 s) son ~49 s.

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

## Plano a plano

| Segundo aprox. | Qué se ve |
|---|---|
| 0–3,5 | Fotograma 0: el Quetzalcoatlus de pie en el claro, mirando a cámara (igual que el último plano). ◄◄, y a los ~0,6 s la gallina grande y centrada. En "Quetzalcoatlus", el fantasma lima gigante detrás |
| 3,5–11 | El T. rex se agacha y la olisquea; círculo con un nugget. Crece por pasos, con una jirafa fantasma al lado |
| 11–20 | Corre, aletea y cae. Círculo: dos servilletas. Las plumas se vuelven piel y las alas se estiran; avioneta fantasma. Vuela. Barra del 50 % |
| 20–27 | Aterriza y tropieza con sus alas. Círculo: corriendo con vestido de novia. Las dobla y anda a cuatro patas |
| 27–33 | Una cría de dinosaurio se esconde en los helechos. Círculo: la mano en la lata de patatas. El pico se alarga y la saca, sin sangre |
| 33–41 | Texas, 1971: el estudiante y el hueso hueco, con el fantasma lima encima |
| 41–45 | Mismo claro: vuelve el T. rex, un salto y muerde el aire |
| 45–49 | El Quetzalcoatlus aterriza en el plano del fotograma 0. "DINOSAUR ✗". En "your chicken is", la gallina en su sitio: "DINOSAUR ✓". Bucle |

**Ajustes:** 3D simple, `progressBar: true` (barra naranja, pedido del usuario; sin `progressCircle`), un salto de imagen cada ~1,5–2 s (el perro: 0,8), arranque sin zoom violento. La gallina lleva un pañuelo azul y conserva la cresta roja en todas las formas, también de Quetzalcoatlus: se ve siempre que es "tu gallina". Círculos con `bubble()`.

## Datos

- **Hallazgo:** Douglas Lawson, estudiante de 22 años, Big Bend (Texas), 1971. El hueso era largo y hueco. Se publicó en *Science* en 1975. [National Park Service](https://www.nps.gov/bibe/learn/nature/pterosaur.htm), [Universidad de Texas](https://www.jsg.utexas.edu/txvp/collections/the-texas-pterosaur/).
- **Tamaño:** 10–11 m de punta a punta (una Cessna 172 mide ~11 m, de memoria) y ~230 kg; otra estimación llega a ~540 kg. "Tan alto como una jirafa": [National Geographic](https://www.nationalgeographic.com/science/article/searching-for-the-backstory-of-airborne-giants).
- **Salto:** unos 2,4 m hacia arriba para despegar (Padian y otros, 2021). [Universidad de Texas](https://www.jsg.utexas.edu/news/2021/12/worlds-largest-pterosaur-leaped-aloft-to-fly/). Otros creen que saltaba con las cuatro patas: no decir con cuáles.
- **Crías de dinosaurio:** es una idea de Witton y Naish (2008), no algo probado. Otros lo ven como una garza que pescaba. [Artículo](https://pmc.ncbi.nlm.nih.gov/articles/PMC2386974). Decirlo en la descripción.
- **A cuatro patas:** apoyaba las manos, pero empujaba sobre todo con las patas de atrás (Padian 2021).
- **T. rex en Texas:** solo hay restos dudosos en la misma formación. El video es un "¿y si…?", así que no se dice que vivieran juntos.
- **La gallina es un dinosaurio y el pterosaurio no:** [Museo de Historia Natural de Utah](https://nhmu.utah.edu/articles/why-arent-pterosaurs-dinosaurs), [AMNH](https://www.amnh.org/explore/news-blogs/what-is-a-pterosaur).
- En la descripción: una gallina no se convertiría en un Quetzalcoatlus ni desciende de él.
