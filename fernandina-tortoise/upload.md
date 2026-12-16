# Tortuga de Fernandina: datos para subir

Video: `out/fernandina-tortoise_with_music.mp4` (50,9 s). Sin música: `out/fernandina-tortoise.mp4`.

Miniatura: `thumbnail.png` (1080×1920). La generó vidIQ (`vidiq_generate_thumbnail`, vertical, 22 créditos) y está ampliada desde 720×1280. Es la que elegiste.

- "NOT EXTINCT" en amarillo de borde a borde arriba. Debajo, la tortuga de frente mirando a cámara, con cara seria, sobre un parche verde entre lava negra.
- Detrás, el volcán en erupción con ríos de lava. Abajo a la derecha, una colada de lava que le ilumina un lado. Así se ve lo que está en juego.
- Es más realista que el molde cómic de la rana; mismo texto y misma idea.

Otras versiones, por si quieres compararlas:

- `thumbnail_v2.png`: la cómic con la cabeza girada a cámara y la lava a sus pies. Se genera con `S.tThumb` en `../Mauricio-New-Plantels/tortoise-art.js`:

  ```bash
  cd Mauricio-New-Plantels && node tools/thumb.js ../fernandina-tortoise/video.js ../fernandina-tortoise/thumbnail_v2.png tThumb
  ```

- `thumbnail_v1.png`: la primera versión cómic, de perfil y sin lava cerca.

## Título (60 caracteres)

Gone for over 100 years… then rangers found her on a volcano

- Abre con la sorpresa ("Gone for over 100 years"), así que no se corta en el teléfono.
- No repite la miniatura ("NOT EXTINCT"); se suman: la miniatura dice que la especie sigue viva y el título, que estuvo perdida más de un siglo y dónde apareció.
- Lo que promete llega enseguida: "supposed to be extinct for over a century" se oye en el segundo 0–3, y "rangers found her… on a live volcano", en el 8–12.

### Alternativas

- Her species was known from one dead male… until 2019 (52 caracteres; adelanta el giro del segundo 3–8)
- Only 2 of her kind were ever found. One is in a museum (54 caracteres; adelanta el segundo acto)

## Descripción (pegar tal cual, sin hashtags, como HB)

Fernanda was found in 2019 on Fernandina, the most active volcano in the Galápagos. In 2022, scientists matched her DNA with the only other one ever found: a male collected in 1906, still kept at the California Academy of Sciences. She's likely over 50 but small, maybe because her patch of the volcano has so little food. Rangers have found tracks and droppings from two or three more, but no other tortoise has been confirmed yet. If one is a male, would you go looking for him?

Source: Jensen et al., Communications Biology (2022)

## Lo que NO hay que decir

- "The last of her kind" o "the last one": hay huellas y excrementos de 2 o 3 más.
- "Extinct for exactly 113 years": entre 1906 y 2019 hubo indicios (excrementos en 1964, un avistamiento sin confirmar en 2009). Di "over a century" o "gone for over 100 years".
- "They found more tortoises": solo huellas y excrementos, ningún animal confirmado.
- Que tiene más de 100 años: la estimación es "probablemente más de 50".
- Que ya hay un programa de cría: depende de encontrar un macho.

## Datos comprobados el 16 dic 2026 (los tres que faltaban)

- **El macho de 1906 sigue en el museo:** es el holotipo, recogido por Rollo Beck en 1906 y guardado en la California Academy of Sciences (CAS 8101). Es el único ejemplar de museo de la especie.
- **Ningún otro ejemplar confirmado:** las búsquedas en Fernandina no han encontrado pareja para Fernanda (Galápagos Conservancy, verano de 2025). Se han hallado huellas y excrementos de al menos 2 o 3 tortugas más. Fernanda vive en el centro de crianza del Parque Nacional Galápagos, en Santa Cruz.
- **"And the lava keeps coming":** Fernandina es el volcán más activo de Galápagos y en las últimas décadas ha entrado en erupción más o menos cada cuatro años (NASA). En noviembre de 2025 el Instituto Geofísico registró un sismo de magnitud 4,3 y un enjambre sísmico, con "alta probabilidad" de un nuevo episodio eruptivo.

## Fuentes

- Estudio (Jensen et al., Communications Biology, 2022): https://link.springer.com/10.1038/s42003-022-03483-w
- Princeton: https://www.princeton.edu/news/2022/06/09/fantastic-giant-tortoise-believed-extinct-confirmed-alive-galapagos
- Yale: https://news.yale.edu/2022/06/09/discovery-lonely-tortoise-doubles-known-members-galapagos-species
- Wikipedia (holotipo CAS 8101): https://en.wikipedia.org/wiki/Fernandina_Island_Gal%C3%A1pagos_tortoise
- Galápagos Conservancy, Galápagos Post (verano de 2025): https://www.galapagos.org/wp-content/uploads/2025/10/galapagos-post-summer-2025.pdf
- NASA Earth Observatory: https://science.nasa.gov/earth/earth-observatory/an-eruption-for-galapagos-iguanas-152538
- El Diario (Instituto Geofísico, 17 nov 2025): https://www.eldiario.ec/ecuador/ig-reporta-incremento-de-actividad-en-el-volcan-fernandina-y-posible-inicio-de-proceso-eruptivo-17112025/
