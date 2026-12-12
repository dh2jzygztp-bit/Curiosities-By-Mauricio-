# They Gave a Spider Caffeine… — guion v1 (para ElevenLabs)

**Título del video (sin spoiler, provisional):** *They Gave a Spider CAFFEINE… You Won't Believe Her Web*
**Tema del dueño:** They Gave a Spider Caffeine… and Its Web Fell Apart · **Duración objetivo:** 54–56 s (voz a ×1,2) · **Palabras:** 160

## 1) Texto para pegar en ElevenLabs (inglés, sin etiquetas)

```
They gave a spider caffeine… and you wouldn't believe what she built. More energy. More focus. A better web, right? Wrong. NASA, nineteen ninety-five. They wanted a cheap toxin test. The more toxic the drug, the more broken the web. Their lab called me. I stepped inside. Four drugs. Four ruined webs. How bad? Normally, she spins a perfect wheel. On marijuana, she quit halfway. On speed, she left giant holes. On a sedative, she fell asleep. But was caffeine worse than speed? Yes. NASA's computer ranked it worst: just a few random threads. So why drug a spider? Nineteen forty-eight. A zoologist wanted spiders to weave by day. Peter Witt tried drugs. It failed. I went back. Silence. She kept trying. Did any drug help her? Yes. In Witt's tests, a tiny dose of LSD made her web more perfect. Good thing Charlotte never tried espresso. How many coffees did you drink today? Comment below, and like for more.
```

- Voz "Adam" (o la que prefieras). Si tu ElevenLabs tiene *Speed*, ponlo en **1.2**; si no, déjalo normal y yo lo acelero con `align.py --tempo 1.2`.
- Sin música ni efectos. Exporta mp3 y pásamelo como `voice.mp3`.
- Una frase por línea para el alineador: `units.txt` (34 frases; "Wrong." es la nº 5 → `caps.py --big 5`).

## 2) Las tres preguntas ancla (tu petición) — se corrigen con la voz real

| s | pregunta | por qué retiene | cuándo se responde |
|---|---|---|---|
| **≈29** | *But was caffeine worse than speed?* | comparación que contradice la intuición (¿el café peor que la anfetamina?) | ≈30–33 s: "Yes. NASA's computer ranked it worst: just a few random threads." + sello WORST |
| **≈35** | *So why drug a spider?* | curiosidad por el origen ("¿quién hace esto y para qué?"), abre el flashback de 1948 | ≈35–41 s: un zoólogo quería que tejieran de día; Witt probó drogas; fracasó |
| **≈45** | *Did any drug help her?* | giro: tras 4 desastres, ¿alguna ayudó? | ≈46–50 s: "Yes… a tiny dose of LSD made her web more perfect" (dato más raro, al final) |

Con la voz real mido en qué segundo cae cada una; si falta o sobra ≥ 0,7 s inserto silencio con ffmpeg (p. ej. una pausa de 0,5–0,6 s tras "random threads." para el golpe del sello) y vuelvo a alinear.

## 3) Mapa de tiempos estimado (calibrado con la voz del video modelo, error típico ±0,7 s)

| # | ≈ inicio (s) | frase |
|---|---|---|
| 1 |   0.0 | They gave a spider caffeine… and you wouldn't believe what she built. |
| 2 |   3.6 | More energy. |
| 3 |   4.8 | More focus. |
| 4 |   5.8 | A better web, right? |
| 5 |   7.4 | Wrong. |
| 6 |   7.8 | NASA, nineteen ninety-five. |
| 7 |   9.7 | They wanted a cheap toxin test. |
| 8 |  11.7 | The more toxic the drug, the more broken the web. |
| 9 |  14.4 | Their lab called me. |
| 10 |  15.6 | I stepped inside. |
| 11 |  16.8 | Four drugs. |
| 12 |  17.6 | Four ruined webs. |
| 13 |  18.8 | How bad? |
| 14 |  19.6 | Normally, she spins a perfect wheel. |
| 15 |  21.8 | On marijuana, she quit halfway. |
| 16 |  23.9 | On speed, she left giant holes. |
| 17 |  25.7 | On a sedative, she fell asleep. |
| 18 |  27.9 | But was caffeine worse than speed? **← PREGUNTA ANCLA** |
| 19 |  29.7 | Yes. |
| 20 |  30.3 | NASA's computer ranked it worst: just a few random threads. |
| 21 |  33.4 | So why drug a spider? **← PREGUNTA ANCLA** |
| 22 |  35.1 | Nineteen forty-eight. |
| 23 |  36.3 | A zoologist wanted spiders to weave by day. |
| 24 |  39.0 | Peter Witt tried drugs. |
| 25 |  40.4 | It failed. |
| 26 |  41.2 | I went back. |
| 27 |  42.2 | Silence. |
| 28 |  42.9 | She kept trying. |
| 29 |  43.9 | Did any drug help her? **← PREGUNTA ANCLA** |
| 30 |  45.6 | Yes. |
| 31 |  46.2 | In Witt's tests, a tiny dose of LSD made her web more perfect. |
| 32 |  49.9 | Good thing Charlotte never tried espresso. |
| 33 |  52.3 | How many coffees did you drink today? |
| 34 |  54.7 | Comment below, and like for more. |

## 4) Estructura (igual que el modelo)
gancho 0–4 s (araña tejiendo, "caffeine" = empujón de zoom) · expectativa 4–7 s ("More energy. More focus. A better web, right?") · **"Wrong."** 7,4 s · contexto 8–14 s (NASA 1995, prueba barata de toxicidad) · Mauricio en 1.ª persona 14–17 s · **revelación** 17–19 s (4 drogas, 4 telas rotas) · mecanismo y comparación 19–28 s (normal / marihuana / speed / sedante) · colapso 30–33 s (cafeína: sello WORST) · origen 1948 · "I went back. Silence." · lo más raro (LSD de Witt) · remate cultural · pregunta al público + "Comment below, and like for more." · último plano = fotograma 0 (bucle).

## 5) Decisiones que tomé donde faltaba dato (dímelas si prefieres otra cosa)
- **Dato más raro (al final):** la dosis diminuta de **LSD** que *mejoró* la tela (Peter Witt, años 1950). OJO: **no es de la NASA** (la NASA solo probó marihuana, benzedrina, cafeína e hidrato de cloral); por eso el guion dice "In Witt's tests" y la descripción lo aclara (Snopes desmintió que la foto viral del LSD fuera del estudio de la NASA).
- **Fotograma 0:** la araña de jardín *tejiendo* la telaraña en primer plano al amanecer (rocío en los hilos, hilo de seda saliendo de las hileras, gotas/granos de café en el aire desde el cuadro 1); una sola toma ≥ 3,9 s; el último plano la replica idéntica.
- **Referencia:** encontré los dos Shorts de Historias Bestiales (cafeína y LSD) y leí su transcripción. Copio el *método* (comparar 4 sustancias, cafeína al final) y los hechos verificados; el texto, la estructura de preguntas y el origen 1948 → LSD son propios.
- **"She":** una sola araña protagonista es una simplificación (cada sustancia usó arañas distintas); lo aclaro en las "Quick notes".

## 6) Verificación de datos (búsqueda web; no pude abrir el informe original de la NASA)
- NASA Tech Brief *"Using Spider-Web Patterns To Determine Toxicity"* (Noever, Cronise, Relwani; Marshall Space Flight Center; **abril 1995**; NTRS 19950065352). Arañas de jardín europeas (*Araneus diadematus*); marihuana, benzedrina (anfetamina), hidrato de cloral (sedante) y cafeína; análisis informático; propósito: cribado barato de toxicidad. **Cafeína = la tela más desorganizada, peor que benzedrina.** Dosis: la NASA no las publicó (el gráfico viral no las trae).
- Descripción por sustancia (resúmenes secundarios, coherentes entre sí): marihuana → empieza y abandona a medias; anfetamina → teje rápido y deja huecos enormes; sedante → se duerme antes de acabar; cafeína → unos pocos hilos al azar.
- Witt: farmacólogo suizo; **1948**; el zoólogo H. M. Peters quería que tejieran de día (tejen de madrugada, ~2–5 h); anfetamina en una gota de agua con azúcar; siguieron tejiendo de noche y peor. LSD en dosis muy pequeñas (≈0,1–0,3 µg) **aumentó** la regularidad (Wikipedia, resumen de Witt); los demás fármacos la redujeron.
- Réplica revisada por pares: Hesselberg & Vollrath 2004, *Physiology & Behavior* 82:519–529 (cafeína → tela más pequeña, radios más irregulares, más redonda).

## 7) La frase más floja
**"Good thing Charlotte never tried espresso."** — el chiste de *Charlotte's Web* puede no entenderse fuera de EE. UU. Alternativa segura: **"Relax. You're not a spider."** (también aclara que no es un consejo de salud). Segunda más floja: *"NASA's computer ranked it worst"* (el informe no es revisado por pares; está en las notas).

## 8) Siguiente paso
Cuando me pases `voice.mp3`: `align.py` → `caps.py --big 5` → `voice.py` → `video.js` (≈34 tomas, críticas primero) → `review.js` ×2 + `qa.js` → render.
