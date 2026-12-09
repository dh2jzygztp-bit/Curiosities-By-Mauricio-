# La fórmula Goldfish: por qué le fue 20 veces mejor y cómo repetirlo

*Goldfish* (*Why Do Goldfish Get HUGE in Lakes?*) llegó a **33.8K vistas**. *Blue Eyes* va en **6.6K**. Todos los demás se quedaron entre **900 y 1,550**. Este documento usa los **datos reales de YouTube Studio** (del 1 al 7 de diciembre de 2026, en [`datos/`](datos/)) más el análisis de cada video con ffmpeg, y saca las reglas para los próximos.

---

## 0. Lo que dicen los datos de YouTube Studio (lo más importante)

### 0.1 La regla del 80%

| Video | Duración | % medio visto | Vistas | CTR miniatura | Subs |
|---|---|---|---|---|---|
| **Ocean Sizes** | 54 s | **101%** | 1,313 (subido el 7 dic., datos incompletos) | 1.58% | 3 |
| **Blue Eyes** | 51 s | **82.6%** | **6,575** (1 solo día de datos) | 1.40% | 4 |
| **Goldfish** | 55 s | **82.1%** | **33,814** | **6.07%** | **112** |
| Hand on the Wall | 70 s | 72.2% | 1,273 | 0.69% | 0 |
| Gustloff | 58 s | 68.9% | 1,274 | 0.93% | 2 |
| No Pain | 70 s | 67.6% | 1,501 | 0.42% | 2 |
| Lake Peigneur | 70 s | 66.5% | 1,546 | 1.39% | 0 |
| Orca vs Shark | 50 s | 64.9% | 1,269 | 1.07% | 3 |
| Yamaguchi | 71 s | 61.3% | 1,432 | 0.86% | 2 |
| Laika | 65 s | 60.8% | 1,404 | 1.41% | 3 |
| Samson | 76 s | 60.8% | 1,411 | 1.13% | 1 |
| Arkhipov | 64 s | 58.0% | 903 | 7.77% (103 impr.) | 0 |
| Christmas Ban | 72 s | 57.7% | 965 | 1.03% | 2 |
| Hummingbird | 50 s | 57.4% | 1,227 | 1.17% | 0 |
| Antwerp | 74 s | 50.9% | 1,213 | 0.11% | 1 |
| Swallow | 63 s | 47.3% | 1,433 | 0.77% | 1 |
| Cobra | 51 s | sin datos todavía | | | |

(Onion Tears y Semáforo no entran en esta comparación.)

**Conclusión:** los dos únicos videos que salieron de las ~1,000 vistas son **los únicos que pasaron del 80% medio visto**. Todos los demás están entre 47% y 72%, y todos se quedaron en 900–1,550.

### 0.2 Cómo funciona: el grupo de prueba

En la gráfica diaria, todos los videos tienen la misma forma: **~1,000–1,500 vistas el primer día y después casi nada** (por ejemplo, Lake: 1,453 → 58 → 14; Swallow: 1,280 → 48 → 32). Eso es el grupo de prueba de Shorts: YouTube le enseña el video a ~1,000 personas y solo lo sigue empujando si lo ven casi entero.

- *Goldfish* sacó **29,878 vistas el primer día** y 3,936 el segundo: pasó la prueba.
- *Blue Eyes* sacó 6,575 en su primer día: también la pasó.
- Los demás **no se estancaron después: nunca pasaron la prueba.**

**Meta para cada video: más de 80% medio visto.** Por debajo de ~75%, el video se queda en ~1K.

### 0.3 Qué tienen en común los que pasan del 80%

1. **Duran 50–55 s.** De los videos de 63–76 s, ninguno pasó del 72%.
2. **El tema trata del espectador** (su pez, sus ojos, "más pequeño que tu uña"). *Hummingbird* (57%) y *Orca* (65%) tienen la misma duración, el mismo estilo y la misma voz, pero el tema es lejano.
3. **La pregunta se resuelve tarde, o es una cuenta regresiva.** *Goldfish* revela el pez gigante a los 14.6 s y guarda el dato más raro (el alcohol) para los 47 s. *Ocean Sizes* hace esperar hasta el #6 (la ballena llega a los 37 s) y pasa del 100%: la gente lo ve completo y lo repite. *Hummingbird* responde "asleep" a los 8 s y se cae al 57%.
4. **El fotograma 0 ya muestra lo que dice la voz,** sin fotograma negro. Ocho videos viejos empiezan en negro (brillo 16 de 255): Antwerp, Arkhipov, Christmas Ban, Hand, Lake, Samson, Swallow y Tregua.

**Lo que NO influye:** el ritmo de cortes. *Goldfish* corta 0.29 veces por segundo, uno de los más lentos. *Cobra* corta 0.87, *No Pain* 0.67 y *Laika* 0.66. Cortar más rápido no sube la retención.

### 0.4 Goldfish contra Blue Eyes: retienen igual, ¿por qué 34K contra 7K?

- **El tiempo:** *Blue Eyes* solo tiene 1 día en este reporte y todavía puede crecer.
- **Los clics:** el CTR de la miniatura es **6.07% contra 1.40%**. *Goldfish* recibió **25,278 impresiones** fuera del feed (búsqueda, explorar, sugeridos); *Blue Eyes*, 2,076. La miniatura de antes y después (pecera → monstruo) y el título con pregunta funcionan.
- **El título publicado:** *Blue Eyes* salió como "Why blue eyes are so rare?", que es más débil que el planeado ("Why Do Blue Eyes Have ZERO Blue in Them?"). **Hay que cambiarlo.**
- **Los suscriptores:** *Goldfish* ganó 112 (3.3 por cada 1,000 vistas) y *Blue Eyes* 4. Una historia con personaje y consecuencia ("¡quiero más de esto!") convierte más que una explicación.

### 0.5 Publicar menos por día

Se subieron **5 videos el 2 de diciembre** y 4 el 5 de diciembre. Varios Shorts del mismo canal el mismo día compiten por el mismo grupo de prueba. Mejor **1 al día como máximo**, y que cada uno cumpla la regla del 80%.

### 0.6 Lo que falta medir

- **"Stayed to watch" / "Viewed vs. swiped away"** de cada video (está en la analítica de cada video, no en el export). El 76% que se vio para *Goldfish* probablemente es este dato. Con él se confirma qué tanto pesa el primer segundo.
- **Ocean Sizes:** con 101% visto es la mejor señal del canal. Revisar sus vistas a las 48 h para confirmar la regla del 80%.
- **Cobra:** revisar su % visto cuando haya datos.

---

## 1. Qué tiene *Goldfish* que los otros no tienen

| # | Factor | *Goldfish* | Los demás |
|---|---|---|---|
| 1 | **El tema le pasa a cualquiera** | Casi todo el mundo tuvo un pez dorado, o conoce a alguien que "lo liberó". El espectador **se ve en la historia**. | Guerras, la Biblia, robos, submarinos, 1647: interesantes, pero lejanos. Solo atraen a quien ya le gusta la historia. |
| 2 | **Una acción pequeña con una consecuencia enorme y visible** | Tirar un pez de 5 cm → un pez del tamaño de un balón que se vuelve plaga. | La mayoría cuenta una tragedia grande desde el principio (bombas, naufragios, guerra). Sin el contraste "pequeño → enorme". |
| 3 | **Un antes y después que se entiende sin leer** | Pecera chiquita → flecha → pez monstruo. Se entiende en medio segundo, hasta con el sonido apagado. | Las miniaturas viejas necesitan leer texto o saber de historia ("MENE MENE TEKEL", "1647", "WORSE THAN THE TITANIC?"). |
| 4 | **Da para discutir** | Todos tienen una opinión: "la gente que suelta mascotas…", "yo lo hice", "¿y las tortugas?". Eso trae comentarios, y los comentarios traen más alcance. | Las tragedias históricas generan respeto, no discusión. |
| 5 | **Rompe una creencia popular** | "Los peces dorados son chiquitos" → no, crecen sin parar. El "Happy ending, right? / Wrong." golpea una idea que **todos tienen**. | El "Wrong." de *Yamaguchi* o *Laika* rompe una idea que nadie tenía. |
| 6 | **Para toda la familia** | Sin muertes, sin guerra, sin sangre. Sirve para niños, adultos y cualquier país. | *Yamaguchi*, *Laika*, *Gustloff*, *No Pain*, *Samson* y *Hand on the Wall* tienen muerte en el centro, y YouTube les da menos público. |
| 7 | **Mauricio vive la historia en primera persona** | "I went fishing in that same lake… Something huge pulled my line." Él es el pescador. | En los viejos narra desde una esquina (círculo) o explica desde fuera. |
| 8 | **Corto y sin relleno** | 54 s y 181 palabras. Cada frase avanza. | Los viejos duran 57–75 s, y *Samson*, *Christmas Ban* y *Antwerp* pasan de 70 s. |
| 9 | **El fotograma 1 ya es acción** | La niña lanza la pecera en el fotograma 0, el zoom sube con el pez y la frase empieza ya. | *Hand*, *Antwerp*, *Lake* y *Christmas Ban* **empiezan con un fotograma negro**. *Gustloff* abre con un plano quieto y texto pequeño. |
| 10 | **Un solo mundo que sigue** | Casi todo pasa en el mismo lago (dock, debajo del agua, estaciones). Hay 38 planos, pero los cambios de color son pocos (13 cortes fuertes medidos), así que es fácil de seguir. | *No Pain* y *Yamaguchi* cambian de set cada 1.7–2 s, y *Arkhipov* tiene planos de 12 s. |
| 11 | **El título es una pregunta de curiosidad, sin nombres raros** | *Why Do Goldfish Get HUGE in Lakes?*: palabras de todos los días, una palabra en MAYÚSCULAS, y la respuesta no se adivina. | Nombres propios que nadie busca (Belshazzar, Yamaguchi, Lake Peigneur, Gustloff) o frases sin pregunta. |
| 12 | **El final se repite en bucle** | El último plano es el impulso de la niña justo antes del primero. Las repeticiones cuentan como vistas. | Los viejos terminan con "Now you tell me…" y un corte. |

**En una frase:** *Goldfish* es **algo cotidiano que todos han hecho o visto, con una consecuencia enorme que nadie esperaba, mostrada como un antes y después visual**. Los otros videos son buenas historias, pero **lejanas**: el espectador tiene que interesarse por un tema antes de quedarse a verlo.

### 1.1 Lo que confirma *Blue Eyes* (6.6K)

*Blue Eyes* y *Hummingbird* se hicieron después de *Goldfish*, con **la misma forma**: unos 50 s, fotograma 0 con acción, zoom, bucle, Mauricio dentro de la historia, la misma voz, sin muertes y una miniatura saturada. Aun así *Blue Eyes* sacó 5 veces más que *Hummingbird* (y 82.6% visto contra 57.4%). La diferencia está en el tema:

| | *Goldfish* (33.8K, 82% visto) | *Blue Eyes* (6.6K, 83% visto) | *Hummingbird* (1.2K, 57% visto) |
|---|---|---|---|
| ¿Le pasa al espectador? | **Sí:** tuvo un pez o conoce a alguien que lo soltó | **Sí:** todos tienen ojos, y se pregunta "¿y los míos?" | **No:** casi nadie ve un colibrí dormido |
| ¿Rompe algo que todos creen? | **Sí:** "los peces dorados son chiquitos" | **Sí:** "los ojos azules son azules" | A medias: nadie tenía una idea sobre eso |
| ¿Consecuencia enorme y visible? | **Sí:** chiquito → monstruo, y plaga | **No:** el giro es una explicación de física de la luz | A medias: frío → vivo |
| ¿Da para comentar? | **Sí:** "¿soltarías tu pez?" | **Sí:** "¿de qué color son TUS ojos?" | Poco |

**Conclusiones:**
1. **La forma sola no basta.** *Hummingbird* tenía todo lo de *Goldfish* menos el tema, y se quedó en ~1K.
2. **El tema tiene que tratar del espectador** (su cuerpo, su casa, su mascota, lo que hace) **y romper algo que todos creen.** Con eso solo ya se multiplica por 5 (*Blue Eyes*).
3. **La consecuencia enorme y visible** (pequeño → gigante) ayuda a separar 6.6K de 33.8K. *Blue Eyes* no la tiene; *Goldfish* sí. Los datos de Studio muestran que las dos retienen igual (82–83%), así que esa diferencia se nota sobre todo en el **CTR de la miniatura (6.07% contra 1.40%)** y en los **suscriptores (112 contra 4)**, más el día extra que lleva *Goldfish* publicado.
4. **Que el espectador pueda contestar sobre sí mismo** ("¿de qué color son TUS ojos?") ayuda a los comentarios. Pon esa pregunta en el guion y en el comentario fijado.

---

## 2. Comparación uno por uno

Vistas: *Goldfish* tiene 33.8K. Las cifras exactas de cada video están en la sección 0.

| Video | Tema | Primera frase | Duración | Qué le faltó frente a *Goldfish* |
|---|---|---|---|---|
| **Arkhipov** | Un oficial soviético evita la guerra nuclear (1962) | Historia de submarino | 63 s | Tema lejano y nombre desconocido. Planos de 12 s (casi sin cortes). Sin antes y después visual. Mauricio narra desde fuera. |
| **Gustloff** | El naufragio más mortal (1945) | "The worst shipwreck in history wasn't the Titanic" | 57 s | Abre con un plano quieto y texto pequeño. Tragedia con 9,000 muertos: nada que comentar. Necesita conocer el Titanic para que importe. |
| **Samson** | Sansón y Dalila | "Did you know one man defeated…" | **75 s** | El más largo. "Did you know" es un gancho débil. Tema bíblico de nicho. Mauricio de la versión vieja. Muerte al final. |
| **Christmas Ban** | Inglaterra prohibió la Navidad (1647) | "Did you know England once cancelled Christmas…" | 71 s | Fotograma negro al inicio. "Did you know". Ritmo lento (un corte cada 6 s). Fechas y política. |
| **Christmas Truce** | Fútbol en la tregua de 1914 | "This sounds made up… but it really happened." | 57 s | La primera frase no dice nada concreto. Mauricio en una esquina. Guerra. |
| **Lake Peigneur** | Un taladro se traga un lago (1980) | "One hole…" | 70 s | **Es el más parecido a *Goldfish*** (acción pequeña → consecuencia enorme), pero empieza en negro, el ritmo es lento (un corte cada 3.5 s), Mauricio va en un círculo y dura 70 s. |
| **Antwerp** | Robo de diamantes y un sándwich (2003) | "They beat ten layers of security… and got caught by a sandwich." | 73 s | Buen contraste (sándwich contra bóveda), pero empieza en negro, dura 73 s y es un crimen que no le pasa al espectador. |
| **Swallow** | Por qué no puedes respirar y tragar a la vez | Pregunta del cuerpo | 62 s | Cotidiano, pero sin historia ni personaje: es una explicación de anatomía. Sin consecuencia visual sorprendente. Estilo 3D distinto. |
| **Hand on the Wall** | Daniel 5, la escritura en la pared | "[whispers] In the middle of a king's party…" | 69 s | Fotograma negro. Empieza susurrando (lento). Nicho bíblico. Nombres difíciles. Muerte. |
| **No Pain** | Un niño que no sentía dolor | "What would YOUR life be like if you couldn't feel pain?" | 70 s | Buen gancho con "you", pero el niño muere, es largo y cambia de set cada 1.7 s (cansa). Mauricio con la mano en la cara al inicio, sin acción. |
| **Yamaguchi** | Sobrevivió a dos bombas atómicas | "What would YOU do if you survived an atomic bomb…" | 71 s | Guerra y bombas. Largo. Además, en este render todos los efectos suenan juntos al inicio (ruido en el segundo 1). |
| **Laika** | La perra que mandaron al espacio | "He launched a dog into space, with no way back?" | 65 s | Gancho fuerte, pero es triste (la perra muere): la gente lo evita o lo pasa. |
| **Hummingbird** (1.2K, 57% visto) | El colibrí casi muere cada noche | "She was hanging upside down from my feeder." | 49 s | Copia la estructura de *Goldfish*, pero al colibrí casi nadie lo ve en persona. Falta el "yo hice esto": no hay acción del espectador ni consecuencia que cause él. |
| **Blue Eyes** (**6.6K**, 83% visto, el segundo mejor) | Los ojos azules no tienen azul | "She was born with bright blue eyes." | 50 s | **Le funcionó:** trata del espectador (sus ojos), rompe algo que todos creen y da para comentar ("¿y los tuyos?"). **Le faltó:** una consecuencia enorme y visible; el giro es una explicación de física, no un cambio que impacte. |
| **Orca vs Shark** | Una orca caza a un tiburón blanco (1997) | "12 feet of teeth…" | 50 s | Visualmente fuerte, pero es "animal contra animal", un tema muy explotado, y no hay nada que el espectador haya hecho. |

**El patrón:** los dos únicos videos por encima de 1.5K (*Goldfish* y *Blue Eyes*) tratan **de algo que el espectador tiene o hace**, y rompen una creencia que todos tienen. *Hummingbird* copió la forma de *Goldfish* sin eso, y se quedó en 1.2K (57% visto). El salto de 6.6K a 33.8K lo da **la acción pequeña con una consecuencia enorme y visible**.

> **Ojo:** *Hummingbird* y *Orca* se subieron el 5 de diciembre, el mismo día que *Goldfish*. Con 57% y 65% visto no pasaron la prueba, así que es poco probable que despeguen.

---

## 3. La fórmula para los próximos videos

### 3.1 Elegir el tema (lo más importante)

Un tema solo pasa si cumple **las 4**. La 1 y la 3 llevaron a *Blue Eyes* a 6.6K; sumar la 2 y la 4 llevó a *Goldfish* a 33.8K:

1. **Cotidiano:** el espectador lo hizo, lo tiene en casa o lo ve cada semana (una mascota, comida, el baño, su cuerpo, un objeto de la casa).
2. **Acción pequeña → consecuencia enorme:** algo inocente desata algo gigante, peligroso o absurdo.
3. **Rompe una creencia popular:** hay un "Happy ending, right? → Wrong." que golpea algo que **todos** creen.
4. **Antes y después dibujable:** se puede contar en una miniatura sin texto (chiquito → gigante, limpio → plaga, 1 → millones).

Bonus: que dé para opinar (¿quién tiene la culpa? ¿tú lo harías?) y que sea para toda la familia (sin muerte en el centro).

Y la regla que ya estaba en `README.md`: **comprueba que el tema ya tenga Shorts virales** (outliers de 500K+ vistas en canales pequeños).

### 3.2 Temas que encajan (por comprobar outliers antes)

| Tema | Acción pequeña | Consecuencia enorme |
|---|---|---|
| **Los conejos de Australia** (1859) | Un hombre suelta 24 conejos para cazar | 200 millones de conejos y la cerca más larga del mundo |
| **Las pitones de Florida** | La gente suelta su mascota cuando crece | Serpientes de 5 m que se comen a los venados de los Everglades |
| **Las tortugas de orejas rojas** | Sueltas tu tortuguita en el estanque | Una de las peores especies invasoras del mundo |
| **El sapo de caña de Australia** (1935) | Traen 102 sapos para comer escarabajos | Más de 200 millones de sapos venenosos; ni tocaron a los escarabajos |
| **No le des pan a los patos** | Darles pan en el parque | "Ala de ángel": se cree que la dieta de pan hace que el ala crezca torcida y ya no puedan volar |
| **¿Qué pasa si te tragas un chicle?** | Tragar un chicle | El mito de los 7 años contra lo que pasa de verdad (hubo un niño con una bola de chicles) |
| **La Guerra de los Emús** (`emu-war/`, el guion ya está) | Unos soldados con ametralladoras contra unos pájaros | Ganaron los emús. Es divertido y para toda la familia. **Le falta la voz.** |

Para los temas de animales, la fórmula del título es *What Happens If You ___?* o *Why Do ___ Get HUGE in ___?*.

### 3.3 Guion (copia la estructura de `goldfish/narration_elevenlabs.txt`)

1. **[intrigued]** Una acción cotidiana con un pronombre: *"She dumped her tiny goldfish into a lake."*
2. **[mischievous]** La creencia popular: *"Happy ending, right?"*
3. **[serious]** *"Wrong."*
4. **[dramatic]** Mauricio vuelve **en primera persona** y ve la consecuencia: *"A few years later, I went fishing…"*
5. **[surprised]** La revelación visual: *"Now the size of a football."*
6. **[curious]/[excited]** El "How?" con una comparación sencilla (*all-you-can-eat buffet*).
7. **[dramatic]/[serious]** Escala: no es uno, son miles, y un dato real con lugar y fecha (Minnesota, 2021).
8. **[surprised]** *"And the weirdest twist?"* Un dato extra absurdo (alcohol bajo el hielo).
9. **[hopeful]** Qué hacer tú (*"Give it to a pet store. Never a lake."*).
10. **[playful]** Vuelta al principio (*"keep the bowl"*) y "Now you know".

- **170–190 palabras**, para unos **50–55 s** una vez acelerada la voz. No pases de 60 s.
- Voz: **"Adam – Radio Announcer"** (estabilidad 74, similitud 85, v4), como en *Goldfish*.
- Nada de "Did you know", "This sounds made up" ni de empezar susurrando.

### 3.4 Video

- **Fotograma 0 = acción** con el personaje y la frase empezando. **Nunca un fotograma negro** ni un fundido.
- **Zoom fuerte en los 2 primeros segundos** que siga al objeto de la acción (el pez volando).
- **Un mundo principal** (como el lago) visto desde muchos ángulos (encima, debajo, estaciones, otro lugar), en vez de un set nuevo cada 1.5 s. Planos de 1–2 s, pero dentro del mismo mundo.
- **Mauricio dentro de la historia** como el que descubre la consecuencia (pescador, doctor, vecino), nunca en un círculo.
- **El momento de la revelación** (el pez gigante) a los 5–7 s, con una pausa y un golpe visual.
- **Bucle:** el último plano es el instante justo antes del primero.
- Música de Kevin MacLeod sin cortes (*Sneaky Snitch* para temas ligeros), efectos suaves y bien repartidos.

### 3.5 Miniatura (copia `goldfish/thumbnail.js`)

- **2 palabras** que digan la transformación: *MONSTER FISH*.
- **El antes y el después en la imagen:** lo pequeño (la pecera) → flecha roja → lo gigante (el pez con dientes).
- **Colores saturados** (verde neón + naranja), siluetas amenazantes al fondo y Mauricio en shock delante.
- Se tiene que entender **sin leer**.

### 3.6 Título, descripción y comentario

- Título: una pregunta con palabras de todos los días y **una** palabra en MAYÚSCULAS: *Why Do Goldfish Get HUGE in Lakes?*. Sin nombres propios raros.
- Primera línea de la descripción: la mini historia con suspenso (*She dumped her tiny goldfish in a lake… Years later, it came back the size of a football.*).
- Comentario fijado: una pregunta de sí o no que divida (*Would YOU set your goldfish free in a lake?*) más un dato curioso.

---

## 4. Checklist antes de producir

- [ ] ¿El espectador hizo o podría hacer la acción del gancho?
- [ ] ¿Hay un "¿verdad? → Wrong." contra algo que **todos** creen?
- [ ] ¿La miniatura se entiende sin texto (antes → después)?
- [ ] ¿Ya hay Shorts de 500K+ sobre el tema en canales pequeños?
- [ ] ¿Sin muerte en el centro de la historia?
- [ ] ¿170–190 palabras y menos de 60 s?
- [ ] ¿El fotograma 0 es acción, sin negro?
- [ ] ¿Mauricio descubre la consecuencia en primera persona?
- [ ] ¿El final hace bucle con el inicio?
- [ ] ¿La pregunta del gancho se responde **después de los 15 s** (o es una cuenta regresiva)?
- [ ] ¿El título publicado es el mismo que preparamos?
- [ ] ¿Es el único video que se sube ese día?
- [ ] Después de 24 h: ¿más de **80% medio visto**? Si no, anota qué falló antes de hacer el siguiente.

---

## 5. Cómo confirmar la fórmula

Ya tenemos dos éxitos (*Goldfish* y *Blue Eyes*) y la regla del 80% (sección 0). Para afinarla:

1. **Anota de cada video** en YouTube Studio: vistas a las 48 h y a los 7 días, **"Viewed vs. swiped away"** (el % que se queda) y el **% medio visto**. Exporta el archivo de Studio a [`datos/`](datos/) cada semana. Si *Goldfish* tiene un "viewed" mucho más alto, el gancho y el tema son la clave. Si es parecido, fue la miniatura o el título.
2. **Los próximos 3 videos** siguen la fórmula completa (sección 3), con temas de la tabla 3.2.
3. **Ya hay una pista:** *Hummingbird* tenía la forma completa sin un tema del espectador y se quedó en 1.2K (57% visto), mientras que *Blue Eyes*, con tema del espectador, llegó a 6.6K (83% visto). Es una señal fuerte de que el tema es la clave.
4. **Uno de control:** un tema histórico lejano con todo lo demás igual (duración, ritmo, bucle). Si se queda en ~1K y los otros suben, el tema es la clave.

---

## 6. Caso *Tortuga en el estanque* (8 de diciembre de 2026): primer video hecho con la fórmula y la regla del 80%

La v1 salió con 2 vistas y se borró. La v2 se rehízo con el guion de la fórmula (carpeta `../tortuga-estanque/`). **Primer dato (9 dic 2026, ~600 vistas): duración media de visualización 0:31 de 54 s = ~57% medio visto** (interpreté "0.31" como 0:31). Falta el CTR y la curva de retención.

### 6.1 Goldfish contra Tortuga v2 (medido con ffmpeg)

| | *Goldfish* | *Tortuga v2* |
|---|---|---|
| Duración | 54.4 s | 53.2 s |
| Palabras y ritmo | 165, 3.07 por seg | ~169, ~3.2 por seg |
| Cortes | 16 (0.29 por seg) | 19 (0.36 por seg) |
| Primer corte | después de 3 s | 3.8 s |
| "Wrong." | ~5.4 s | ~5 s |
| Revelación | 14.6 s | 11–14 s |
| Giro final | 42.6 s | ~40 s |
| Bucle (similitud primer y último plano) | 0.49 | 0.66 |
| Tema | un pez que casi todos tuvieron | una tortuga (menos común) |
| % medio visto | **82.1%** | **~57%** (0:31 de 54 s, ~600 vistas, 9 dic) |

### 6.2 Dónde Goldfish gana (aprendizajes para los próximos videos)
1. **La revelación se entiende sin audio.** Goldfish pone un rótulo gigante "FOOTBALL SIZE!", el pez enorme y un balón de fútbol al lado con un "=", y Mauricio con la boca abierta. En la tortuga, el plato es un óvalo diminuto y la tortuga se ve del mismo tamaño que antes. **Regla: la comparación de tamaño tiene que verse (objeto real, grande, al lado), no solo decirse.**
2. **El personaje llena la pantalla desde el fotograma 0** (la niña ocupa ~60% del alto; el fondo no compite).
3. **El "Wrong." es un sello rojo** estampado sobre una escena en blanco y negro. Más gráfico que oscurecer la pantalla.
4. **El tema.** El pez dorado lo tuvo casi todo el mundo; ventaja que no se arregla editando.

### 6.3 Qué se hizo bien en la tortuga
Estanque invadido de tortugas, Mauricio en primera persona (con binoculares), "Wrong." con oscurecimiento y pausa, zoom de seguimiento al inicio con splash, bucle fuerte (0.66), miniatura con el estanque lleno y la tortuga enojada con resplandor.

### 6.4 Lo que se aprendió al producirlo
- Un video sin voz todavía se puede revisar con los fotogramas, pero la sincronía de subtítulos y voz se comprueba con audífonos.
- Para la miniatura hay que usar **fotogramas y personajes reales del video**, no dibujos aparte (la primera versión con tortugas dibujadas no combinaba y se descartó).
- Panel "antes" pequeño en la miniatura = ilegible en el feed: acercar el recorte y hacerlo grande.

### 6.5 Lectura del dato y pendiente
Con la misma estructura que Goldfish, la tortuga quedó en ~57%, muy por debajo del 80%: **la estructura sola no basta; pesan el gancho de los primeros 3 s, la revelación visible y el tema.** Una media de 31 s es compatible con que ~45% se vaya en los primeros 3 s y el resto vea casi todo, o con una caída lenta: hace falta la curva de retención y "Viewed vs. swiped away" para saber cuál.

Pendiente de medir: % medio visto, CTR, vistas a las 48 h y "Stayed to watch" de la tortuga. Si pasa del 80% visto con un tema menos universal, la estructura sola funciona; si se queda por debajo del 70%, el tema pesa más de lo que creemos.
