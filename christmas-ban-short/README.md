# England Banned Christmas — short animado 2D en mundo 3D (~60–65 s)

- **Vídeo final:** `out/england_banned_christmas.mp4` (1080×1920, 30 fps, ~71 s, −14 LUFS).
- **Guion de ElevenLabs:** `script_elevenlabs.txt`. Voz usada: `voice.mp3` (Daniel, v4).
- **Animación:** `index.html` (15 escenas, cámara 2.5D sin blur), `world.js` (pueblo Tudor, iglesia, catedral, farolillos, hoguera, nieve, mapa), `toon.js` (Mauricio + reparto de 1640: puritanos, vecinos, tendero, Carlos II, escocés).
- **Sonido:** `tools/sfx.py`, todo procedural: villancicos de dominio público (*God Rest Ye Merry Gentlemen*, *Deck the Hall*), jiga, gaita, multitud, cristales, sellos, mazo.
- **Reconstruir:** `./build.sh` (o `./build.sh stills 2 25 41` para revisar fotogramas). Abre `index.html` y haz clic para previsualizar con sonido.

## Ajustes recomendados en ElevenLabs
| Ajuste | Valor |
|---|---|
| Modelo | El más nuevo con *audio tags* (v3/v4) |
| Voz | Masculina, británica, cálida y narrativa (la misma en toda la serie) |
| Stability | **Creative / Natural** (≈ 0.35–0.5). "Robust" ignora las etiquetas |
| Similarity | 0.75 |
| Style exaggeration | 0.2–0.35 |
| Speaker boost | On |
| Formato de salida | MP3 44.1 kHz 192 kbps → guardar como `voice.mp3` en esta carpeta |

Genera 3–4 tomas y quédate con la que mejor clave el gancho (primeros 3 s).
Si dura más de 64 s, sube un poco la velocidad o quita la línea "No feasts. No church…".

## Verificación de datos (para fijar comentario si alguien discute)
- 1644: el Parlamento ordena que el 25 de diciembre sea día de ayuno.
- Junio de 1647: ordenanza que **abole la Navidad**, la Pascua y Pentecostés como fiestas.
- 25 dic 1647: **"Plum Pudding Riots" de Canterbury** — tiendas atacadas, acebo en las puertas, fútbol en las calles; los amotinados controlaron la ciudad semanas.
- Disturbios también en Londres, Norwich e Ipswich. En 1648 estalla el **levantamiento de Kent** (Segunda Guerra Civil).
- 1660: Restauración de Carlos II, las leyes de la época quedan anuladas y vuelve la Navidad.
- Escocia: el día de Navidad **no fue festivo oficial hasta 1958** (Boxing Day, 1974).
- Ojo: lo de "Cromwell prohibió los mince pies" es un **mito**; por eso el guion no lo dice. Si sale en comentarios, es buen material para otro short.

## Storyboard (estilo: personajes 2D recortados dentro de un mundo 3D con parallax, profundidad y cámara)
| # | Línea | Visual | Mauricio | Texto en pantalla |
|---|---|---|---|---|
| 1 | Did you know England once cancelled Christmas… and meant it? | Árbol de Navidad iluminado en una plaza 3D nevada; una mano con sello rojo cae y estampa **CANCELLED** — las luces se apagan de golpe | `wow` | **CHRISTMAS: CANCELLED** |
| 2 | No feasts. No church. No decorations. Nothing. | Tres golpes de cámara: pavo desaparece, puerta de iglesia se cierra, guirnalda cae. Cada golpe con "tachón" rojo | `trust` (pícaro) | Palabras tachadas una a una |
| 3 | It's the sixteen forties. Civil war… Puritans… | Travelling por Londres 1640s (casas con entramado, humo, picas a lo lejos). Puritano 2D de negro con sombrero alto en primer plano | `talk` | **1640s** |
| 4 | Too much drinking. Too much partying… it isn't in the Bible. | Puritano mirando con asco una taberna; luego abre una Biblia gigante 3D, hojea… nada | `think` → `huh` | |
| 5 | So in sixteen forty-seven, they banned it. Completely. | Parlamento: martillazo, pergamino "ORDINANCE" se despliega hacia cámara | `ohno` | **1647 — BANNED** |
| 6 | Churches shut. Shops open. Just another working day. | Calle gris; tendero triste abre persiana; reloj marca 25 DEC | `sad` | |
| 7 | But the people had other plans. | Silencio, zoom lento a una ventana; una rama de acebo asoma | `trust` (susurro) | |
| 8 | In Canterbury… smashed windows, holly… footballs! | Escena grande con 3 capas: multitud 2D, cristales rompiendo, acebo en puertas, balón cruzando cámara hacia el espectador | `blown` | **CANTERBURY, 1647** |
| 9 | They took control of the whole city. | Plano aéreo de la catedral de Canterbury con antorchas | `wow` | |
| 10 | Riots spread… Kent rose up… | Mapa 3D de Inglaterra inclinado; puntos rojos se encienden: London, Norwich, Ipswich, Kent | `uhoh` | Nombres en el mapa |
| 11 | Banned thirteen years… sixteen sixty… King came back… | Calendario pasando hojas 1647→1660; Carlos II 2D entra y las luces del árbol vuelven a encenderse | `relief` → `haha` | **13 YEARS** → **1660** |
| 12 | But here's the twist… Scotland… nineteen fifty-eight | Corte rápido: bandera escocesa, sello **1958** | `trust` → `blown` | **SCOTLAND: 1958** |
| 13 | Now you tell me… would you riot too? | Mauricio a pantalla completa con su puntero, en la plaza ya iluminada (cierre en bucle con la escena 1) | `huh` → `trust` | **WOULD YOU RIOT?** |

Título YouTube: **England Banned Christmas… So People Rioted 🎄** · Hashtags: `#shorts #history #britishhistory #christmas #didyouknow`
Publicar entre el 3 y el 10 de diciembre, 18:00–21:00 hora UK.
