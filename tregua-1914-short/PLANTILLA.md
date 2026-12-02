# Plantilla "Curiosities By Mauricio": short 2D en un mundo 3D

Este documento sirve para la Tregua de Navidad de 1914 y para los próximos shorts. Reutiliza todo lo del short de Arkhipov: `../arkhipov-short/toon.js` (Mauricio y las **bocas mejoradas**: interior oscuro, lengua, dientes superiores cuando la boca se abre más de 0.55), el narrador en burbuja, el parallax 2.5D y el render determinista.

## 1. Voz en ElevenLabs (v4 / Eleven v3)

| Ajuste | Valor recomendado |
|---|---|
| Modelo | Eleven v3 (el que acepta etiquetas `[audio tags]`) |
| Voz | La misma de Mauricio que en Arkhipov, para que el canal sea reconocible |
| Stability | **Natural** (con Creative exagera las etiquetas; con Robust las ignora) |
| Texto | Pega `voz_es.txt` o `voz_en.txt` **entero, en un solo bloque** |
| Generaciones | Genera 3 o 4 tomas y quédate con la que tenga el gancho más rápido (menos de 3 s) |
| Exportar | MP3 44.1 kHz y guárdalo como `voice.mp3` |

Reglas del guion para que v4 suene bien (ya aplicadas):

- Una etiqueta de emoción en inglés **antes de cada idea**, más `[pause]` entre actos.
- Nunca `[Energetic]` ni `[Whispering]`. Usa `[excited]`, `[happy]`, `[surprised]`, `[curious]`, `[calm]`, `[serious]`, `[warm]`, `[hopeful]`, `[tense]`, `[sad]` y `[dramatic]`.
- **Números con palabras** ("mil novecientos catorce", "tres a dos"). Los subtítulos los vuelven a poner en cifras automáticamente.
- Los puntos suspensivos `...` crean microsuspenso y los signos `¡ !` dan subidas de energía.
- Frases de 4 a 15 palabras, una idea por línea. Así `voice_sync.py` encuentra los cortes.

## 2. Acoplar la voz con Mauricio (bocas, expresiones y subtítulos)

```bash
python3 tools/voice_sync.py voice.mp3 voz_es.txt
```

- Crea `voice_env.js`, con la apertura de boca frame a frame (30 fps) en el mismo formato `window.VOICE_ENV` que ya usa `narrator()`. La boca se cierra sola en los silencios y se suaviza para que no parpadee.
- Crea `timeline.js` y `timeline.json` con el inicio y el fin **reales** de cada frase, sacados de los silencios del audio.
- Asigna a cada frase la **expresión de Mauricio** según su etiqueta:

| Etiqueta | EXPR en toon.js | | Etiqueta | EXPR |
|---|---|---|---|---|
| surprised | `wow` | | hopeful | `relief` |
| dramatic | `determined` | | tense | `uhoh` |
| serious / calm | `calm` | | happy | `haha` |
| curious | `think` | | excited | `blown` |
| warm | `happy` | | sad | `sad` |

(Con `talk > 0.05`, `toon.js` cambia la boca de la expresión por la boca hablando. Cejas y ojos mantienen la emoción.)

- Genera `CAP_SRC`, con los subtítulos palabra a palabra en el formato del motor: `"1914|milnovecientoscatorce"` muestra la cifra pero reparte el tiempo según la palabra hablada.

Después:

```bash
python3 tools/carols.py voice.mp3 out/mix.wav
```

Este script mezcla voz, villancicos y efectos con ducking (la música baja sola cuando habla Mauricio).

## 3. Escenas (los tiempos salen de `timeline.json`; los de esta tabla son orientativos)

Las 13 frases son iguales en ES y EN, así que los índices sirven para los dos idiomas.

| # | Frase (índice) | Tiempo aprox. | Plano 2D en mundo 3D | Mauricio | Música / SFX |
|---|---|---|---|---|---|
| 1 | 0 "Esto suena inventado…" | 0.0–2.8 | **Mauricio de cuerpo entero** con el puntero en una trinchera nevada; la cámara hace dolly-in y sube la nieve en primer plano | `wow` + `pointHi` | viento + artillería lejana |
| 2 | 1 "…para jugar al fútbol" | 3.1–7.7 | Barrido de cámara sobre la tierra de nadie; un balón cae en el barro a cámara lenta al decir "fútbol" | burbuja aparece, `determined` | **patada al balón** en "fútbol" |
| 3 | 2 "Nochebuena de 1914" | 8.4–11.0 | Fecha a máquina de escribir + sello "FLANDES"; cielo nocturno con luna | `calm` | dron frío |
| 4 | 3 "Británicos y alemanes…" | 11.3–15.3 | Corte lateral 3D: dos trincheras a los lados, alambre en primer plano, niebla en tres capas | `calm` | viento |
| 5 | 4 "…se encienden velas" | 15.6–19.5 | Velas que se encienden una a una sobre el parapeto alemán, con bokeh cálido sobre la noche azul | `think` | entra **Noche de paz** (caja de música) |
| 6 | 5 "…Noche de paz" | 19.7–22.6 | Soldado alemán cantando (boca `talk`), notas musicales flotando hacia el lado británico | `happy` | se suma el coro (pad) |
| 7 | 6 "¡Los británicos responden!" | 22.8–25.5 | Contraplano: británicos asomando con caras de sorpresa y luego cantando | `wow` | armonía británica |
| 8 | 7 "Al amanecer…" | 26.2–29.3 | Amanecer rosado; una mano sale de la trinchera y luego el soldado entero, sin fusil | `relief` | pasos en el barro |
| 9 | 8 "Y nadie dispara." | 29.7–31.0 | **Zoom lento** a los cañones de los fusiles, que bajan uno a uno; la música se detiene | `uhoh` | **silencio + 2 latidos** |
| 10 | 9 "Se dan la mano…" | 31.3–34.7 | Apretón de manos en el centro, regalos que pasan de mano en mano, ¡el balón! | `haha` | arranca **O Tannenbaum** alegre |
| 11 | 10 "Partidos en el barro…" | 35.1–39.9 | Partido con cámara en órbita 3D, gorras como porterías, marcador de tiza "3-2" | `blown` | cascabeles, patadas, **ovación** en "3-2" |
| 12 | 11 "Pero los generales…" | 40.5–44.1 | **Corte seco**: el balón queda solo en el barro, cae la nieve, el humo vuelve a cubrir el campo | `sad` | explosión + Noche de paz lenta |
| 13 | 12 "Ahora dime tú…" | 44.9–51.0 | **Mauricio de cuerpo entero** junto al balón en la nieve, señalando a cámara; texto final "¿Saldrías tú?" | `think` → `trust` en la última palabra | final de Noche de paz |

Reglas visuales del canal: contorno negro en todo, la cabeza ocupa 1/3 de la altura del personaje, paleta fría (azul noche y gris barro) en la guerra y cálida (velas y amanecer) en la tregua. Los soldados pueden reutilizar los tipos `off` y `sailor` de `toon.js` cambiando colores (caqui británico `#8B7D4B`, gris campo alemán `#6E7464` y gorra `#4B4F45`).

## 4. Villancicos (dominio público y sintetizados, sin problemas de copyright)

- **Stille Nacht / Noche de paz** (1818): es la canción real de aquella noche. Va de la escena 5 a la 7 y otra vez al final.
- **O Tannenbaum** (popular alemana): en versión alegre con cascabeles durante el partido.
- Si prefieres grabaciones reales, usa solo grabaciones con licencia libre (por ejemplo, la biblioteca de audio de YouTube). La composición es libre, pero cada grabación tiene sus propios derechos.

## 5. Checklist para cualquier short nuevo

1. Guion: gancho de 3 s, de 4 a 6 giros y una pregunta final que dé para comentar (sí o no, ¿qué harías tú?).
2. Entre 130 y 145 palabras ≈ 50 s. Una etiqueta por idea y `[pause]` entre actos.
3. `voice.mp3` → `voice_sync.py` → `carols.py` (o tu propio script de SFX) → render.
4. Mauricio abre y cierra de cuerpo entero; en medio aparece en la burbuja con el libro.
5. Exporta a −14 LUFS, 1080×1920 y 30 fps (`build.sh` de Arkhipov).
