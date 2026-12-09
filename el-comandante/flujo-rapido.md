# Flujo rápido: de la idea al video sin repetir explicaciones

Esta guía resume todo lo que el usuario ya pidió y aprobó con *Goldfish* y *Caracoles*. Léela al empezar cualquier video nuevo y síguela sin volver a preguntar. El ejemplo más reciente y completo es `caracoles/`.

## Cómo trabajar (para gastar pocos tokens)

- **Responde en español**, corto y claro. No repitas resúmenes largos.
- **Trabaja en segundo plano**: renders y stills con `run_in_background` o con bucles `until`. Da avisos de una línea mientras tanto.
- **No vuelvas a explicar** reglas que ya están aquí. Aplícalas.
- **Revisa con hojas de contacto chicas** (`ffmpeg ... tile=`) en vez de abrir muchas imágenes grandes.
- **Cuando termines**, haz commit y push a la rama del proyecto y borra `out/NAME.mp4` y `out/NAME_events.json`. Solo `out/NAME_with_music.mp4` va al repo, como en los otros videos.

## Pasos, en orden

1. **Guion** (ElevenLabs v4, 45–55 s, en inglés) con las reglas de abajo. El usuario lo aprueba.
2. **El usuario graba la voz** y sube dos tomas. Elige la mejor: la más corta y con las pausas más claras en los números.
3. **Tiempos de las palabras** con `tools/words.py`. Si la red bloquea Hugging Face, hay que permitir estos hosts y usar `HF_HUB_DISABLE_XET=1`:
   - `huggingface.co`
   - `cdn-lfs.huggingface.co`
   - `cas-bridge.xet.hf.co`
   - `cdn-lfs-us-1.hf.co`
   - `transfer.xethub.hf.co`
   - `cas-server.xethub.hf.co`
   - `us.aws.cdn.hf.co`
4. **Recortar silencios y acelerar** la voz PVC de ElevenLabs. Su ruido de fondo está cerca de -44 dB. Ejemplo de *Caracoles*, que bajó de 69 s a 54.7 s:
   ```
   python3 tools/tighten.py take.mp3 words_take.json voice.mp3 --silence-db -33 --tempo 1.18 --sentence .18 --comma .10 --word .05 --keep "wrong.=0.34" "how?=0.20"
   ```
   Después vuelve a correr `words.py` sobre `voice.mp3`, luego `caps.py` (subtítulos de 1–4 palabras) y `voice.py` (genera `voice_env.js`).
5. **Plan de planos** (`PLAN_TOMAS.md`) que copia los tiempos de *Goldfish*:

   | Momento | Goldfish | Caracoles |
   |---|---|---|
   | THE END | 4.2 s | 4.0 s |
   | WRONG | 5.4 s | 4.9 s |
   | Revelación | 14.6 s | 14.8 s |
   | "How?" | 15.5 s | 15.6 s |
   | Giro | 42 s | 39 s |
   | Final | 53.7 s | 54.2 s |

   Lleva unos 40 planos, de 0.4 a 2.5 s cada uno. El usuario aprueba el plan.
6. **Código**, en la carpeta del video:
   - `base.js`: copia de `goldfish/base.js`
   - `chars.js`: personajes y props
   - `sets.js`: escenarios
   - `shots1.js` y `shots2.js`: los planos
   - `video.js`: la configuración
7. **Stills para aprobar**: `node tools/stills.js ../VIDEO/video.js DIR` da un cuadro por plano y la hoja `sheet.jpg`. Con segundos al final da cuadros sueltos. Antes de mandarlas, haz un barrido de 1 cuadro por segundo (`$(seq 0.5 1 54.5)`) y corrige lo que falle. Manda 6–9 momentos clave más la hoja completa, y **no renderices sin el "sí" del usuario**.
8. **Render**, desde la carpeta del kit:
   ```
   node tools/build.js ../VIDEO/video.js --workers 4
   ```
   Tarda unos 10 min en segundo plano. Al empezar escribe `out/NAME_events.json`: revísalo ahí mismo. Si hace falta, se puede reemplazar ese archivo antes de que termine, porque la mezcla lo lee al final.
9. **Revisar el audio** del archivo final:
   - Volumen integrado de unos -14 LUFS, medido **en estéreo**. Si mides un solo canal, sale unos 3 dB más bajo (-17).
   - Pico real por debajo de -1 dBFS, medido en un canal.
   - `silencedetect` no encuentra huecos.
10. **Entregar** con `SendUserFile`. Después vienen `youtube.txt` (con el crédito de la música), la miniatura y el comentario fijado.

## Guion: lo que el usuario quiere

- **Abre con "He/She" y una ESCENA**, no un dato. Ejemplos: «She left one TINY pet snail in her garden.» y «He dumped his goldfish in a lake».
- **Voz tranquila y lenta** en el estilo de *Goldfish*. Usa una etiqueta de emoción entre cada idea: `[intrigued] [upbeat] [serious] [dramatic] [nervous] [surprised] [curious] [Calm] [playful] [pause]`. Nunca `[Energetic]` ni susurros.
- **Números escritos con palabras** (*eighteen thousand*), cifras GRANDES (al usuario le encantan) y palabras clave en MAYÚSCULAS (HUGE, BANANA, WAR, MILLION).
- **Siempre incluye "But there is a problem."**
- **Los 4 mecanismos:**
  1. Abrir con escena.
  2. La trampa del final feliz (THE END → *Wrong.*).
  3. Escalar en tres golpes, con un dato nuevo cada 5–7 s.
  4. Cerrar con un deber o un callback que deje al espectador **contento**.
- **Un dato raro al final**, como «they make their own alcohol» o «a snail can store sperm for two years». No uses un CTA del tipo «call the state».
- **Mauricio narra y también es un personaje de la historia.** Nunca aparece en un círculo.
- **Si la historia real tiene matices** (por ejemplo, eran 3 caracoles y no 1), simplifica en el guion y aclara en la descripción.

## Animación: reglas que el usuario ya pidió

- **El gancho:** acción desde el cuadro 0 y un zoom de choque que termina con el protagonista **grande y centrado**. Para centrar un punto `(px, py)` en pantalla `(sx, sy)` con zoom `z`, usa:
  ```
  cam.x = px - 540 - (sx - 540)/z
  cam.y = py - 960 - (sy - 960)/z
  ```
  La fórmula viene de `NP.layer`: `pantalla = 540 + z*(x - 540 - cam.x)`. Que el protagonista se balancee, pero que no gire como un trompo. El último plano repite el gancho para el bucle.
- **El protagonista nunca va tapado ni cortado.** Ningún personaje, mano, linterna, hoja, maceta o subtítulo encima del caracol, pez, etc., y nunca cortado por el borde del cuadro. Esto fue lo único que el usuario rechazó en *Caracoles*. Revisa sobre todo:
  - **Mauricio busto** (`S.mB`, `S.mBi`): la `y` es aproximadamente el centro de la cabeza. Con `y` de unos 1500–1650 se ven la cabeza y los hombros; con 1750 o más solo asoma la cabeza. Ponlo en una esquina libre, lejos de la cabeza del protagonista.
  - **No pongas el protagonista en las manos** de otro personaje si las manos lo tapan. Mejor en el suelo, a su lado.
  - **La expresión `chomp`** dibuja una hoja delante de la cara. Úsala solo si se sigue viendo la cara.
  - **Linternas y haces de luz:** que no pasen encima del protagonista.
- **Subtítulos** entre y=250 y y=1500. Abajo los tapa la interfaz de Shorts. Que no pisen al protagonista; ajusta `capY` por plano.
- **Fondos nítidos y llenos de cosas**, nunca planos. Sin blur (`noBlur:true`).
- **Un plano o ángulo nuevo cada 1–2 s**, con zooms, *whips* y golpes de cámara en las palabras clave para retener.
- **El short es lo principal.** Mauricio acompaña la historia.

## Sonido (ver también CLAUDE.md)

- **Música:** solo Kevin MacLeod (`Mauricio-New-Plantels/music/`). *Sneaky Snitch* va bien con el estilo *Goldfish*. Sin `cuts` ni `tempo`, con `vol .19`, `duck .35`, `duckAttack .15`, `duckRelease .9`, `fadeIn .02` y `fadeOut .35`. El crédito va en la descripción (ver `music/CREDITS.md`).
- **Efectos permitidos, solo suaves:** whoosh, pop, stamp, hit, boom, rumble, piano, twinkle, sparkle, ding, heart, sting, boing.
- **Efectos prohibidos:** tick, snap, drone, alarm, scrape, march, crowd y similares. Para contadores, usa un `pop` suave y un `ding`, nunca una ráfaga de ticks.
