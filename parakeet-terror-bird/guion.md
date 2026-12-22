# Periquito → ave del terror (guion, 19 dic 2026)

"If your parakeet had to survive in prehistoric South America, it would turn into a terror bird."

Es el formato de `FORMATO_CAPAOCULTA.md` (secciones 7 y 8), con lo aprendido en la v3 del pez dorado. El usuario lo eligió el 19 dic.

## Lo que pidió el usuario (19 dic)

- **5 problemas** que guían el video, en vez de 4.
- **Pausa antes de cada apodo:** "…This is its HATCHET", como en los ejemplos.
- **Una frase de progreso:** "You already have sixty percent of your terror bird", con una barra al 60 %. Son 3 arreglos de 5.
- **La parte que cambia se pinta de naranja, no de verde lima.**
- **La transformación se tiene que ver mejor, con mejores ángulos de cámara.** El resultado final tiene que ser muy realista.
- **Periquito, ave del terror y ambiente realistas,** con variedad de animales prehistóricos.
- **Barra de progreso de abajo un poco más ancha y un poco más arriba.** Hay que hacerlo con una opción nueva del kit, para no cambiar los videos viejos.
- **Cada plano tiene que tener sentido y abrir una duda interesante.**

## Guion para ElevenLabs (voz Liam), v3 del guion (19 dic)

**`narration.txt`:** 230 palabras, unos 60–63 s después de editar. Se ajustó con tres Shorts más de CapaOculta (`FORMATO_CAPAOCULTA.md`, sección 9).

- **Pausa antes de "it would turn into"** (los puntos suspensivos), como en sus tres primeras frases.
- **El problema 1 dice "fits in your hand"** (ellos: "cabe en la mano"). El número exacto va en pantalla: 18 CM.
- **Un superlativo, como su "los dientes de morder más grandes que se conocen":** "the biggest bird skull ever".
- **Dudan donde hay que dudar:** "kicks that could break bones".
- **Lo real empieza con "What if I told you…" y una afirmación que sorprende:** que estas aves cazaban en Florida. Termina con un giro: el ave se llama como uno de los buzos (*Titanis walleri*, por Ben Waller).
- **Final:** "Now that saber-tooth comes back… and it's the one that runs." Es como su "el que da un paso atrás es el búfalo".

| # | Problema (subtítulo rojo) | Icono en un círculo ("It's like…") | El cambio | Número | Apodo |
|---|---|---|---|---|---|
| 1 | Cabe en la mano; aquí cazan dientes de sable | — ("It's a snack") | Todo el cuerpo crece | 18 CM → 2 M y una silueta de persona de 1,8 m | GROWTH SPURT |
| 2 | Ya no puede volar | Un avión con las ruedas atascadas | Las alas se encogen y las patas se alargan | 50 KM/H con un velocímetro | STILTS |
| 3 | El pico es para semillas | Un león delante de un plato de alpiste | La cabeza crece con un gancho | Regla de 70 CM pegada a la cabeza | MEAT HOOK (+ barra al 60 %) |
| 4 | Si mueve la cabeza de lado, se rompe | Un martillo de cristal que se agrieta | Rayos X del cráneo: las uniones se sueldan; golpea de arriba abajo con "¡TOC!" | — | HATCHET |
| 5 | Las presas grandes se defienden | Un guante de boxeo contra un caballo | Rayos X de la pata: hueso y músculo crecen; patada con "¡CRAC!" | — | BONE BREAKER |

## Plan de animación (lo que pidió el usuario + lo visto en las referencias)

1. **Resalte naranja, no lima.**
   - La parte que cambia se pone naranja mientras cambia (el periquito de las fotos del usuario ya tiene la frente naranja).
   - Cuando termina, **se queda con el color final del ave del terror**: gris y marrón con el cuello claro, como en las reconstrucciones que mandó el usuario.
   - Así el periquito verde se va volviendo ave del terror por partes. En "sixty percent", 3 de las 5 partes ya tienen el color final.
2. **El periquito es el perico frentinaranja** (*Eupsittula canicularis*) de las fotos del usuario:
   - verde con el pecho amarillento y la frente naranja;
   - corona azul y anillo amarillo alrededor del ojo;
   - pico claro y plumas de vuelo azules.
3. **Ave del terror según las reconstrucciones del usuario:**
   - pico enorme y ganchudo, gris oscuro;
   - cuello largo y claro, cuerpo marrón y gris con plumas;
   - alas pequeñas y patas largas con garras.

   Modelo con más detalle que el Dunkleosteus: plumas en capas, sombras suaves y ojo con brillo.
4. **Ambiente:** pradera sudamericana con hierba alta que se mueve, árboles sueltos y montañas con niebla.
   - Animales de su época: *Thylacosmilus* (dientes de sable), gliptodonte, perezoso gigante y *Macrauchenia*.
   - Los dinosaurios (huesos y siluetas) solo salen en "after the dinosaurs".
5. **Fantasma naranja del ave del terror sobre el periquito** en "it would turn into a terror bird", como hacen ellos.
6. **Rayos X** (azul transparente con hueso blanco) para el cráneo (arreglo 4) y la pata (arreglo 5).
7. **Cámara:**
   - 3/4 desde arriba o de perfil con el animal entero;
   - corte a primer plano solo de la parte que cambia;
   - un plano bajo para el ave final;
   - planos de 1–3 s.
8. **Barra de progreso de abajo más gruesa y un poco más arriba.** Será una opción nueva del kit (`progressBar:{h, y}`), para no cambiar los videos viejos.
9. **Final:** el periquito junto al ave del terror, para comparar el tamaño. Luego el dientes de sable vuelve, ve al ave, sale un "!" y huye.

## Datos verificados y matices (para la descripción)

- **Tamaño del periquito:** mide unos 18 cm.
- **Altura del ave del terror:** las más grandes pasaban de 2 m. *Kelenken* medía unos 2,1 m.
- **Cráneo:** el de *Kelenken* mide 71,6 cm, el más grande de cualquier ave conocida.
- **No volaban:** eran aves sin vuelo, con alas pequeñas.
- **50 km/h:** es la velocidad que calcula un modelo para *Patagornis* (Blanco y Jones, 2005), a partir de la fuerza del hueso de la pata. Es una estimación.
- **Patada que rompe huesos:** el mismo estudio calcula que *Mesembriornis* daba patadas de más de 2.000 N, suficientes para romper huesos. También es una estimación.
- **Cráneo rígido:** está estudiado en *Andalgalornis* con tomografías (Degrange y otros, 2010).
  - Casi todas las uniones flexibles del cráneo se volvieron vigas rígidas.
  - El cráneo era fuerte de arriba abajo y débil de lado.
  - Atacaba con varios golpes de hacha hacia abajo y se retiraba entre golpe y golpe.
- **Titanis walleri:** Ben Waller y Robert Allen lo encontraron buceando en el río Santa Fe (Florida), en 1961–62. Pierce Brodkorb le puso nombre en 1963, en honor a Waller. El primer fósil es un hueso de la pata.
- **Sus parientes vivos:**
  - Los más cercanos son las chuñas (seriemas).
  - Los loros están en la misma rama grande de aves (Australaves), así que el periquito es un primo lejano. No va en la voz; puede ir en la descripción.
- **El final con el dientes de sable es dramatizado.**
- **Titanis walleri** se llama así por Ben Waller, uno de los dos buzos (Brodkorb, 1963). Vivió en Florida y Texas.

## Fuentes

- Blanco y Jones 2005, Proc. R. Soc. B: https://pmc.ncbi.nlm.nih.gov/articles/PMC1559870
- Degrange y otros 2010, PLoS ONE: https://pmc.ncbi.nlm.nih.gov/articles/PMC2923598
- Florida Museum, Titanis walleri: https://www.floridamuseum.ufl.edu/florida-vertebrate-fossils/species/titanis-walleri/
- Kelenken: https://en.wikipedia.org/wiki/Kelenken

## Voz, animación y render (19 dic)

- **Voz:** Liam (ElevenLabs v4) leyó el guion tal cual (comprobado con Whisper). La toma dura 75,5 s; se recortaron pausas y se aceleró a 1,10× → `voice.mp3`, 66,2 s. Se añadió una pausa de 0,2 s antes de "This is its MEAT HOOK", porque Liam no paró ahí. Tiempos de cada palabra: `words.json` (alineación forzada).
- **`gen.js`** genera `video.js` desde `words.json`: los tiempos con nombre (`window.TBT`), 82 subtítulos (problemas en rojo; apodos grandes en blanco; "terror bird" grande en naranja), unos 200 efectos y 25 planos.
- **3D:** `Mauricio-New-Plantels/terror3d-art.js` (periquito frentinaranja → ave del terror, dientes de sable *Thylacosmilus*, gliptodonte, *Macrauchenia*, roedor, la pampa) y `terror3d-scenes.js` (las escenas).
  - La transformación se calcula según el tiempo (`stateAt`): el cuerpo crece a saltos en "grows / past / two / meters"; alas y patas en "wings / legs"; la cabeza a saltos en "head / grows / seventy / centimeters"; el cráneo se suelda en "fuses solid"; las patas engordan en "become weapons".
  - La parte que cambia brilla naranja desde el "So…" hasta el apodo; con el apodo toma el color del ave del terror y se queda así.
  - Las cámaras encuadran según el tamaño real del ave (`fitK`, `fullK`, `headK`): el ave final mide ~2,4 m.
  - Fotograma 0 = plano final (el ave grita, el dientes de sable huye), rebobinado; con más contraste para pasar `tools/hook.js` (luz 155, contraste 57, movimiento 49).
- **Render:**

```bash
cd Mauricio-New-Plantels && node tools/build.js ../parakeet-terror-bird/video.js --name parakeet-terror-bird --workers 4 --music ../parakeet-terror-bird/music_a.mp3 --music-vol 0.82 --music-end 50.7 --music2 ../parakeet-terror-bird/music_b.mp3 --music2-at 50.85 --music2-vol 0.84
```

- **Pendiente de medir:** la duración (67 s, más de los 56 s pedidos) puede bajar la retención. Si la curva cae antes de la parte real, la próxima vez recortar un problema o pedir a Liam un ritmo más rápido.

## Versión 2D (v2, 19 dic)

El usuario vio la v1 en 3D y dijo que "se ve horrible", que "no se entendía nada" y que "los otros animales no se entienden"; lo que sí le gustó fue el estilo del video del dientes de sable. La v2 rehace todas las tomas en 2D con la misma voz, el mismo texto y los mismos tiempos.

- **Dibujos:** `Mauricio-New-Plantels/terror2d-art.js`. El ave se dibuja de perfil con medidas que pasan del periquito (P0) al ave del terror (P1); cada medida depende de un arreglo (tamaño, alas, patas, cabeza, cráneo, patada) y cada parte cambia de color en su apodo. También tiene el caballo (Hippidion), el roedor, la mano, la roca, la silueta de persona y la pampa con los Andes.
- **Escenas:** `Mauricio-New-Plantels/terror2d-scenes.js` (`t2Open` … `t2End`), con la misma línea de tiempo de la transformación que la v1. El dientes de sable es `SMILOART.felid`.
- **Gancho:** solo el periquito cayendo del cielo entre nubes (cámara cerca, el periquito nítido), aterriza a los 0,95 s y en "terror bird" el ave del terror ya formada cae a su lado y lo mira. `hook.js`: luz 123, contraste 51, movimiento 34.
- **`gen.js --v2`** escribe `video_v2.js` con los mismos subtítulos y sonidos (sin la toma `tbTurn`, que ahora está dentro de `t2Open`).
- **Música:** al usuario no le convenció la de la v1 (*Volatile Reaction* → *Heroic Age*) y mandó la suya (`music_user.mp3`). Va de fondo todo el video a `--music-vol 0.68`: unos 6 dB por debajo de la voz (la canción está muy comprimida, así que a 1,0 quedaba solo 2,7 dB por debajo). Se mezcló sobre el video ya renderizado (`tools/mix.py` + ffmpeg, video copiado sin recodificar) y se llevó a −14 LUFS con limitador.
- **Casillas de problemas** (pedido del usuario): `slots()` en `terror2d-scenes.js`, en pantalla entre los iconos del móvil y los subtítulos (y = 168). Problema 1 en "Problem one" y del 2 al 5 en cada "but". El check llega en el apodo. En `gen.js` hay un `pop` al encenderse cada casilla y un `ding` en los checks que no tenían uno (MEAT HOOK, HATCHET).

## Resultados (capturas de Studio, 22 dic, 2 días después de publicar)

- Publicado el 20 dic como "From Parakeet to TERROR BIRD" (no con el título de `upload.md`), con la miniatura del usuario en inglés.
- 1.111 vistas públicas. **66,4 % se quedaron para mirar**, 0:48 de duración media, 70,6 % reproducido. La curva aún no se dibuja.
- Comparado con el gato (81,3 % / 0:40 / 80,2 %): el periquito retiene más tiempo, pero pierde más gente en el arranque. El fotograma 0 no tiene sorpresa (el ave del terror llega a los 4,2 s) y el video es 17 s más largo.
