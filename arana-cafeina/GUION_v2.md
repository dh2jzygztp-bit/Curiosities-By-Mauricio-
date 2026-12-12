# They Gave a Spider Caffeine… — guion v2 (para un video v4) · propuesta tras la revisión de vidIQ

**Estado:** solo el texto. El video v3 **no se vuelve a renderizar** hasta que grabes la voz nueva (regla del proyecto: no se rehace un video terminado sin que lo pidas).
**Duración estimada:** ≈ 54,5 s con la voz a ×1,2 (`align.py --tempo 1.2`) · 155 palabras · 28 frases · tres preguntas ancla (≈ 28 / 34 / 45 s).
**Origen:** el análisis de vidIQ que pegaste («esto me lo dio vidiq») + tus reglas de siempre (≤ 55 s, energía y pocas pausas, preguntas en los segundos 29 / 35 / 45, Mauricio en pantalla, último plano = cuadro 0 para el bucle).

## 1) Qué tomé de vidIQ y qué no

| Lo que dice o propone vidIQ | Qué hice | Por qué |
|---|---|---|
| Abrir con un dato que el título no da (la araña como instrumento de medida: «NASA needed a cheap way to test drugs. They used spiders.») | **Sí** (frases 1–2) | El título y la miniatura ya dicen «cafeína + araña»; lo nuevo es el 1995 y el motivo (una prueba barata). |
| Quitar «right? Wrong.» (cuarta vez que se usa la plantilla) | **Sí** | Ya no hay «More energy. More focus. A better web, right? Wrong.». |
| Quitar «Their lab called me / I stepped inside / I went back» (el esqueleto del pez dorado) | **Sí** | Mauricio **sigue saliendo en pantalla** (observa, reacciona, señala), pero la voz ya no narra sus entradas. |
| Llevar el resultado de la cafeína al s 3–6 y usar las otras drogas como comparación | **Sí, a medias** | La tela rota con cafeína sale en el s 5–8. **No** digo todavía que fue peor que la speed: eso queda para tu pregunta del s 28–30; si se adelanta, esa pregunta pierde el suspense. |
| «One dose of caffeine. One night.» | **Sin «One night»** | No lo puedo verificar. Queda «A dose of caffeine.». |
| «It scored worse than speed» en el s 6–10 | **Movido al s 30** | Por lo mismo. En el s 9 solo queda la mini-pregunta «Where would caffeine rank?», que abre el hueco que se cierra en el s 30. |
| «Peter Witt spent years trying to make spiders weave by day» | **Corregido** | Fue el zoólogo H. M. Peters quien pidió cambiar el horario; Witt (farmacólogo) probó estimulantes; el horario no cambió y las telas salieron anormales. Ver §5. |
| «a tiny dose of LSD made her web more perfect than before» | **Corregido** | Witt midió **regularidad**: «more regular», y es de Witt, no de la NASA. |
| «the drug that ruins the web isn't the scariest one» | **Cambiado** | «Scariest» es un juicio que no puedo sostener. Lo que sí dicen los resúmenes de la NASA es que la cafeína dio la tela más desorganizada; queda «The worst one is in your cup.». |
| «Good thing Charlotte never tried espresso» | **Fuera** | Chiste de EE. UU. (ya lo marqué como la línea más floja). El «Relax, you're not a spider» queda para la descripción, que ya lo dice. |
| «How many coffees have you had today? Tell me the number.» con contador en pantalla, sin «like y suscríbete» | **Sí** | Es una pregunta que se responde con una cifra; se quitó «Comment below, and like for more!». |
| Una sola duda grande por video | **No** | Tu requisito es explícito: tres preguntas, en los segundos 29, 35 y 45. vidIQ no lo conocía. |

## 2) Texto para ElevenLabs

Graba a velocidad normal; yo lo acelero ×1,2 con `align.py --tempo 1.2` (o pon *Speed 1,2* si tu ElevenLabs lo tiene). Sin música ni efectos; exporta mp3.

### 2a) Con etiquetas de audio (las mismas que la vez anterior; si una se lee en voz alta, bórrala)

```
[excited, fast-paced] In nineteen ninety-five, NASA needed a cheap way to test drugs. They used spiders. [dramatic] A dose of caffeine. Her perfect wheel fell apart.

[energetic] Four drugs. [curious] Where would caffeine rank? [energetic] A web is perfect geometry. So a computer can score the damage. The more toxic the drug, the more broken the web.

[energetic] Normally, she spins a perfect wheel. On marijuana, she quit halfway. On speed, she left giant holes. On a sedative, she fell asleep mid-web. Three broken webs.

[curious, fast] But was caffeine worse than speed? [dramatic] Yes. NASA's computer ranked it dead last: just a few random threads.

[curious, fast] But was NASA the first? [energetic] No. In nineteen forty-eight, a zoologist wanted spiders to weave at a decent hour. Peter Witt gave them stimulants. The webs came out wrong.

[curious, fast] Did any drug help her? [surprised] Yes. Witt's tiny LSD doses made her web more regular.

[amused] The worst one is in your cup.

[upbeat, fast] How many coffees today? Tell me the number.
```

### 2b) Sin etiquetas (por si tu versión de ElevenLabs no las acepta)

```
In nineteen ninety-five, NASA needed a cheap way to test drugs. They used spiders. A dose of caffeine. Her perfect wheel fell apart. Four drugs. Where would caffeine rank? A web is perfect geometry. So a computer can score the damage. The more toxic the drug, the more broken the web. Normally, she spins a perfect wheel. On marijuana, she quit halfway. On speed, she left giant holes. On a sedative, she fell asleep mid-web. Three broken webs. But was caffeine worse than speed? Yes. NASA's computer ranked it dead last: just a few random threads. But was NASA the first? No. In nineteen forty-eight, a zoologist wanted spiders to weave at a decent hour. Peter Witt gave them stimulants. The webs came out wrong. Did any drug help her? Yes. Witt's tiny LSD doses made her web more regular. The worst one is in your cup. How many coffees today? Tell me the number.
```

Una frase por línea para el alineador: `units_v2.txt` (28 líneas; no toca `units.txt`, que es la del video v3).

## 3) Las tres preguntas ancla (tu requisito)

| s (estimado) | pregunta | por qué retiene | se responde en |
|---|---|---|---|
| **≈ 28–30** | *But was caffeine worse than speed?* | La speed dejó «huecos gigantes»: ¿el café, peor que una anfetamina? Es la comparación que contradice la intuición. | s 30–34: «Yes. NASA's computer ranked it dead last: just a few random threads.» (sello WORST) |
| **≈ 34–36** | *But was NASA the first?* | Cambia de tema con una pregunta de sí/no que el espectador no puede contestar solo; abre el flashback. | s 36–44: «No. In nineteen forty-eight…» (el zoólogo, Witt, telas anormales) |
| **≈ 44–46** | *Did any drug help her?* | Tras cuatro desastres, ¿alguna ayudó? Es el giro. | s 46–49: «Yes. Witt's tiny LSD doses made her web more regular.» |

Además hay una **mini-pregunta de gancho** («Where would caffeine rank?», s ≈ 9) que no cuenta como ancla: abre la duda de cuánto peor fue la cafeína y se cierra en el s 30.

## 4) Mapa de tiempos estimado

Estimador calibrado con la voz real del video v3 (`align.json`, 33 frases, ya acelerada ×1,2): una frase dura ≈ 0,018 + 0,198 s × sílabas y entre frases hay ≈ 0,43 s. Con esa voz el estimador acertó las tres preguntas con −0,1 / −1,1 / −0,9 s de error (las frases de la segunda mitad salieron más tarde de lo calculado). **Espera, pues, ≈ +0,2 / +1 / +0,9 s en las tres preguntas y un total de 54,5–55 s.** Se mide con tu audio real (`align.py`) y se ajusta con silencios.

| # | ≈ inicio (s) | frase |
|---|---|---|
| 1 |  0.0 | In nineteen ninety-five, NASA needed a cheap way to test drugs. |
| 2 |  4.0 | They used spiders. |
| 3 |  5.2 | A dose of caffeine. |
| 4 |  6.7 | Her perfect wheel fell apart. |
| 5 |  8.5 | Four drugs. |
| 6 |  9.3 | Where would caffeine rank? *(mini-pregunta, no es ancla)* |
| 7 | 10.8 | A web is perfect geometry. |
| 8 | 12.8 | So a computer can score the damage. |
| 9 | 15.2 | The more toxic the drug, the more broken the web. |
| 10 | 18.0 | Normally, she spins a perfect wheel. |
| 11 | 20.3 | On marijuana, she quit halfway. |
| 12 | 22.5 | On speed, she left giant holes. |
| 13 | 24.3 | On a sedative, she fell asleep mid-web. |
| 14 | 26.9 | Three broken webs. |
| 15 | 28.2 | But was caffeine worse than speed? **← PREGUNTA ANCLA 1** |
| 16 | 30.0 | Yes. |
| 17 | 30.6 | NASA's computer ranked it dead last: just a few random threads. |
| 18 | 34.0 | But was NASA the first? **← PREGUNTA ANCLA 2** |
| 19 | 35.7 | No. |
| 20 | 36.3 | In nineteen forty-eight, a zoologist wanted spiders to weave at a decent hour. |
| 21 | 41.1 | Peter Witt gave them stimulants. |
| 22 | 43.1 | The webs came out wrong. |
| 23 | 44.6 | Did any drug help her? **← PREGUNTA ANCLA 3** |
| 24 | 46.2 | Yes. |
| 25 | 46.8 | Witt's tiny LSD doses made her web more regular. |
| 26 | 49.8 | The worst one is in your cup. |
| 27 | 51.7 | How many coffees today? |
| 28 | 53.5 | Tell me the number. (fin ≈ 54,5 s) |

## 5) Verificación de datos (búsqueda web del 12-dic-2026; no pude abrir el informe original de la NASA)

| Frase | Respaldo | Estado |
|---|---|---|
| 1–2 «NASA needed a cheap way to test drugs. They used spiders.» | NASA Tech Brief «Using Spider-Web Patterns To Determine Toxicity» (Noever, Cronise, Relwani; Marshall Space Flight Center; abril de 1995; NTRS 19950065352). Propuesto como cribado barato de toxicidad, con arañas de jardín europeas. | Registro NTRS confirmado; el propósito, en resúmenes secundarios |
| 3–4 «A dose of caffeine. Her perfect wheel fell apart.» | Resúmenes: la cafeína dio de las telas más distorsionadas (radios desiguales; más irregular con dosis mayores). | Secundario |
| 5 «Four drugs» | Marihuana, benzedrina (anfetamina, «speed»), hidrato de cloral (sedante) y cafeína. | Secundario (la lista exacta no está confirmada en la fuente original) |
| 7–9 «perfect geometry / a computer can score the damage / the more toxic…» | El informe analizaba el patrón de la tela con estadística/ordenador como cribado de toxicidad: a más toxicidad, más desorganización. | Secundario |
| 11–13 marihuana, speed, sedante | Resúmenes: marihuana → tela a medias; benzedrina → tela «más grande y menos estructurada» / con huecos; hidrato de cloral → tela incompleta. | **Secundario y simplificado**: «quit halfway» y «fell asleep» son licencias narrativas (hay quien dice que la marihuana fue de las que menos alteró la estructura) |
| 15–17 «worse than speed… dead last» | ACSH y el resumen citado en un blog: la tela con cafeína fue peor que la de benzedrina. | Secundario; el informe no es un artículo revisado por pares y no publicó dosis |
| 18–22 1948 | El zoólogo H. M. Peters (Tübingen), molesto porque sus arañas tejían de madrugada (≈ 2–5 h), pidió al farmacólogo Peter Witt un estimulante que cambiara el horario. **El horario no cambió y las telas salieron anormales.** Primer informe: Peters y Witt, 1949. | Varias fuentes (Wikipedia «Effect of psychoactive drugs on animals», Vice, MedCity News, la reseña de Witt «The Story of the Drug Web»). **Las fuentes no coinciden en qué droga fue** (anfetamina, dextroanfetamina, cafeína, estricnina, morfina, mescalina…) → el guion dice solo «stimulants». En las fuentes de esta búsqueda no aparece «de día», sino «un horario más conveniente» → el guion dice «a decent hour». |
| 23–25 LSD | En el trabajo posterior de Witt todas las drogas redujeron la regularidad de la tela, salvo dosis muy pequeñas de LSD (≈ 0,1–0,3 µg), que la aumentó. | Resumen de Witt en Wikipedia. Un relato dice que el LSD «no provocó efecto alguno», por eso va atribuido a Witt y la descripción lo aclara |
| 26 «The worst one is in your cup» | Figurado: «the worst» = la tela más desorganizada de las cuatro. | — |

Fuentes que aparecieron en la búsqueda (leí los resúmenes del buscador; no abrí las páginas): [Wikipedia: Effect of psychoactive drugs on animals](https://en.wikipedia.org/wiki/Effect_of_psychoactive_drugs_on_animals) · [Vice: Have Scientists Learned Anything from Giving Drugs to Spiders?](https://www.vice.com/en/article/have-scientists-learned-anything-from-giving-drugs-to-spiders-1029/) · [Springer: The Story of the Drug Web (Witt)](https://link.springer.com/chapter/10.1007/978-3-642-85479-8_1) · [MedCity News: Spiders on speed](https://medcitynews.com/2014/07/wow-week-spiders-speed/) · [ACSH: Starbucks and Spider Webs](https://www.acsh.org/news/2017/05/19/starbucks-and-spider-webs-11288).

**Ojo con el video v3 que ya tienes:** dice «Peter Witt wanted spiders to weave by day». Es impreciso (lo pidió Peters, y las fuentes dicen «un horario más conveniente», no «de día») y «A tiny dose of LSD made her web more perfect» es licencia narrativa (Witt midió regularidad). No es grave para un Short, pero este guion v2 lo deja correcto. La descripción de YouTube ya está corregida.

## 6) Qué haría falta para el video v4 (no se hace hasta que tú lo pidas)

1. **Tu voz nueva** (`voice.mp3`) con el texto de arriba → `align.py --tempo 1.2` → `caps.py` → `voice.py` → rehacer `video.js` (≈ 30 tomas) con el kit `Mauricio-New-Plantels` → `review.js`, `probe.js`, `qa.js` → render a 60 fps (≈ 32 min; el master v3 pesa ≈ 65 MB y no se sube al repositorio).
2. **Imagen propuesta por frase** (todo con piezas que ya existen en el kit salvo el contador):

| Frases | s | Imagen |
|---|---|---|
| 1–2 | 0–5 | Cuadro 0 = la araña tejiendo (el bucle apunta a él) + Mauricio con cara + rótulo «NASA · 1995». |
| 3–4 | 5–8 | La gota de cafeína cae sobre la araña; la tela perfecta se deshace en hilos al azar. |
| 5–6 | 8.5–10 | Cuatro iconos (hoja, pastilla, pastilla azul, taza) con un «?» sobre la cafeína. |
| 7–9 | 11–17.5 | Tela perfecta con rejilla de medición; un marcador de «daño» sube mientras la tela se rompe más. |
| 10–14 | 18–27.5 | Una tela por droga con su nombre (marihuana cian · speed naranja · sedante violeta), ≤ 2,5 s cada una; «Three broken webs» = las tres lado a lado. |
| 15–17 | 28–34 | «?» + sello YES + la tela de cafeína con el sello WORST. |
| 18–22 | 34–44 | «1995» rebobina a «1948» en sepia: el zoólogo con el reloj en las 2 AM, Witt con el cuentagotas, telas torcidas. |
| 23–25 | 44.5–49.5 | Cuentagotas dorado sobre una tela casi perfecta; marcas de «más regular». |
| 26 | 50–51.5 | Taza humeante junto a la tela destruida. |
| 27–28 | 51.5–54.5 | Contador de cafés en pantalla («☕ ?»); la última toma es el cuadro 0 (bucle). |

3. **El contador de cafés es el único elemento nuevo**: habría que añadirlo al kit y documentarlo en `docs/ESTILO-3D-RICK.md` antes de usarlo.
4. **Sin símbolo radiactivo** en la araña del video (la miniatura E ya no lo lleva): `mark:false`, opción nueva del kit. Los colores neón se quedan. Tú pediste «colores radiactivos»; el trébol era un añadido mío.

## 7) Si al grabar no cuadra

- **Una pregunta cae ≥ 0,7 s antes de su segundo** (28,2 → 29, 34 → 35, 44,6 → 45): insertar 0,5–0,6 s de silencio justo antes con ffmpeg y volver a alinear (es el método que ya describía el guion v1).
- **Pasa de 55 s:** (a) `align.py --tempo 1.25` en vez de 1,2 (≈ 4 % más rápido; las preguntas se adelantan ≈ 1,5 s y se compensan con silencio); (b) quitar «Normally, she spins a perfect wheel.» (−2,1 s; mueve la pregunta 1 a ≈ 26 s, hay que rellenar con silencio o con «Three broken webs.» alargado); (c) acortar la última línea a «How many coffees today? Tell me.».
- **ElevenLabs lee una etiqueta en voz alta:** borrarla y regrabar solo esa frase.

## 8) Decisiones que necesito de ti

1. ¿Grabas la voz con este guion (video v4) o te quedas con el v3? Cuesta una grabación nueva y reconstruir el video (≈ 32 min de render); el v3 sigue siendo válido.
2. ¿Mantengo tus **tres preguntas** (mi recomendación) o pasas a la «una sola duda grande» de vidIQ?
3. ¿Quito también el **símbolo radiactivo** de la araña del video v4?
4. ¿Te gusta el remate **«The worst one is in your cup.»** frente al de Charlotte?
