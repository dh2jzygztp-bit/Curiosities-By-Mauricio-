# Qué hacen los Shorts de Historias Bestiales (analizado de 4 grabaciones de pantalla, transcritas)

- Voz: 2.4-2.8 palabras/s, plana y constante (-14.8 LUFS, rango casi nulo), pausas < 0.5 s. 110-145 palabras en 47-51 s. Sin etiquetas ni dramatismo.
- Gancho (0-6 s): UNA frase que dice la afirmación más fuerte entera (spoiler primero) y la imagen del sujeto ya está en el primer fotograma. Subtítulo de una palabra desde 0.0 s.
- Una pregunta abierta hacia los 10 s ("¿Y ella por qué se deja?", "¿Cómo se salvaron ellos?") y luego una cadena causal (porque / así que / hasta que), con un número nuevo cada ~5 s.
- Escalada a mitad ("Hasta que fueron a por el rey del pantano").
- Montaje (medido segundo a segundo en 2 videos de ~50 s: 11 y 14 escenas): **una escena nueva cada ~3,5-4,5 s**, pero dentro de cada escena cambia algo cada 1-2 s (la cámara viaja, aparece un objeto, algo se transforma: la roca se vuelve transparente y deja ver el pez, la lata se oxida, un contador sube). Algunas escenas duran hasta ~8 s con cámara continua. Cada frase tiene su dibujo (mapa/globo, cifra "100" con ojos, regla "1,8 m", silueta contra el atardecer).
- Transiciones: corte seco o fundido sobre el mismo objeto (el pez en rayos X se convierte en el pez real en el mismo sitio). Nada de destellos, barridos ni desenfoques.
- Dentro del video los animales son realistas (sin contorno negro ni cara), con desenfoque de profundidad y una luz cálida desde una esquina en casi todos los planos. El estilo cómic con contorno es solo de la miniatura.
- Texto dentro del dibujo: solo cifras ("+1 hora", "1 año", un contador de años, "80"). Las palabras las lleva el subtítulo, que va a ~66 % de la altura (y≈1260 en 1080×1920).
- Audio: sin música; hay silencio real entre frases.
- Final: sin CTA ni despedida. Último golpe de historia que repite el gancho ("…flotando juntos en el pantano", "…sigue aquí", "…el corazón más antiguo que se conoce"), y la última imagen es la misma que la primera, así el Short se repite sin que se note.
- Miniaturas: escena cómic completa en tonos verde-azulado, personaje caricaturizado saturado, 2-4 palabras en amarillo/blanco con contorno negro y signos ¡!, cifras grandes ("800 HIJOS!", "36 METROS!").
- Interacción (4 videos): ~1-4K likes, 143-571 guardados (muchos), solo 7-49 comentarios: la gente guarda y comparte, no comenta.

## Miniaturas HB (cuadrícula de ~60 Shorts, grabación de pantalla)
- Siempre el mismo molde: **escena cómic completa en tonos verde-azulado** (selva, volcán, cueva, mar, con su suelo, rocas y luz; no es un fondo plano), **texto amarillo gigante arriba** (condensado, mayúsculas, contorno negro grueso + sombra, 1-3 palabras, en 1-2 líneas, ocupa ~35 % superior) y **un solo animal estilo cómic abajo** (contorno negro grueso, colores planos saturados, ojos con párpados y cejas = actitud: engreído, aburrido, asustado; lo más común son **párpados a media asta**, cara de "ya lo he visto todo", y sombreado a rayas de tinta).
- El texto es la afirmación más sorprendente, no el tema: "¡SEGUÍA VIVO!", "¡CRÍAS EN SU BOCA!", "¡NO SON CIEGOS!", "¡36 METROS!", "¡NO ES BLANCO!", "¡SE COMIÓ A TODOS!", "¡QUEDABAN 18!". Con cifra cuando hay (36 METROS, 28.000 AÑOS, 51 KAKAPOS, 1975).
- Detalle extra frecuente: **círculo-lupa con aro amarillo + flecha** que muestra el giro (corazón dentro de la tortuga, polen en la abeja, ADN), mini-etiquetas blancas ("90 AÑOS DESPUÉS", "1975"), calendario/reloj para tiempos.
- Cero presentador, cero logos; el vistas en la esquina es de YouTube, no del arte.
- Implementación en el kit: `S.thumb` en `sloth-art.js` (`thumbText`, `outlined`, `leaf`) y `node tools/thumb.js <video.js> out.png [escena]`.
- Ejemplo más cercano a HB: `S.gThumb` en `greenland-art.js` (escena submarina completa, animal-pegatina con `lid` para el párpado, lupa con flecha, `thumbText` de borde a borde).
- Título y descripción: ver `../greenland-shark/upload.md` (fórmula HB: "[Hicieron X + contexto]… y [resultado]"; la descripción añade un dato nuevo + la fuente, sin hashtags).
