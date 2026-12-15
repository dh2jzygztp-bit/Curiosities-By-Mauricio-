# Qué hacen los Shorts de Historias Bestiales (analizado de 4 grabaciones de pantalla, transcritas)

- Voz: 2.4-2.8 palabras/s, plana y constante (-14.8 LUFS, rango casi nulo), pausas < 0.5 s. 110-145 palabras en 47-51 s. Sin etiquetas ni dramatismo.
- Gancho (0-6 s): UNA frase que dice la afirmación más fuerte entera (spoiler primero) y la imagen del sujeto ya está en el primer fotograma. Subtítulo de una palabra desde 0.0 s.
- Una pregunta abierta hacia los 10 s ("¿Y ella por qué se deja?", "¿Cómo se salvaron ellos?") y luego una cadena causal (porque / así que / hasta que), con un número nuevo cada ~5 s.
- Escalada a mitad ("Hasta que fueron a por el rey del pantano").
- Imagen nueva cada ~1.5-2.5 s, cada frase tiene su dibujo (mapa/globo, cifra "100" con ojos, regla "1,8 m", silueta contra el atardecer).
- Final: sin CTA ni despedida. Último golpe de historia que repite el gancho ("…flotando juntos en el pantano", "…sigue aquí", "…el corazón más antiguo que se conoce").
- Miniaturas: fondo verde-azulado uniforme, personaje caricaturizado saturado, 2-4 palabras en amarillo/blanco con contorno negro y signos ¡!, cifras grandes ("800 HIJOS!", "36 METROS!").
- Interacción (4 videos): ~1-4K likes, 143-571 guardados (muchos), solo 7-49 comentarios: la gente guarda y comparte, no comenta.

## Miniaturas HB (cuadrícula de ~60 Shorts, grabación de pantalla)
- Siempre el mismo molde: **fondo verde-azulado plano** (con hojas/escena apenas más oscuras), **texto amarillo gigante arriba** (condensado, mayúsculas, contorno negro grueso + sombra, 1-3 palabras, en 1-2 líneas, ocupa ~35 % superior) y **un solo animal estilo cómic abajo** (contorno negro grueso, colores planos saturados, ojos con párpados y cejas = actitud: engreído, aburrido, asustado).
- El texto es la afirmación más sorprendente, no el tema: "¡SEGUÍA VIVO!", "¡CRÍAS EN SU BOCA!", "¡NO SON CIEGOS!", "¡36 METROS!", "¡NO ES BLANCO!", "¡SE COMIÓ A TODOS!", "¡QUEDABAN 18!". Con cifra cuando hay (36 METROS, 28.000 AÑOS, 51 KAKAPOS, 1975).
- Detalle extra frecuente: **círculo-lupa con aro amarillo + flecha** que muestra el giro (corazón dentro de la tortuga, polen en la abeja, ADN), mini-etiquetas blancas ("90 AÑOS DESPUÉS", "1975"), calendario/reloj para tiempos.
- Cero presentador, cero logos; el vistas en la esquina es de YouTube, no del arte.
- Implementación en el kit: `S.thumb` en `sloth-art.js` (`thumbText`, `outlined`, `leaf`) y `node tools/thumb.js <video.js> out.png [escena]`.
