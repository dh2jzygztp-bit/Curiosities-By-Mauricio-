# Avispa joya: guion y plan (v1)

Siguiente video después del pulpo (17 dic 2026). Tema elegido por el usuario entre tres: avispa joya, sapo de caña y caracol zombi.

## Por qué este tema

- **El pulpo v3 funcionó con horror:** 68,5 % se quedaron a mirar en las primeras 3 horas, el mejor desde el goldfish. La avispa es horror puro: una amenaza en cada frase, y el enemigo se mete dentro de la víctima.
- **Es una sola historia de principio a fin:** la picadura, la correa, la tumba, la cría y la escapatoria. No hay que cambiar de tema en ningún momento. Es justo lo que falló en la pitón entre los segundos 4 y 10 (ver `burmese-python/guion.md`).
- **El segundo acto es un giro:** algunas cucarachas se defienden a patadas, y se salvan el 63 % de las veces. Se anuncia en el segundo 16 y se cumple en el 38, así que siempre hay una pregunta abierta.
- **A la gente las cucarachas le dan asco:** eso trae comentarios.

## Las reglas que aplica

De la curva de la pitón:
1. **La segunda frase sigue con la misma imagen y la misma historia del gancho.** Aquí: "And it can't stop. A wasp… stung it… right in its brain."
2. **Mauricio no sale antes del segundo 10.** Sale por primera vez en el 15,6.
3. **Nunca dos frases seguidas que solo explican.** Cada frase termina en algo que da miedo o en un número.
4. **Lo raro va pronto:** la correa con la antena mordida llega en el segundo 10.

Del pulpo:
- **Siempre queda una pregunta abierta:** ¿por qué camina a su tumba? (0–15) → ¿cómo se salvan algunas? (16–42) → ¿y tú qué harías? (47–50).
- Cada imagen se entiende en 1 segundo, un zoom fuerte por tramo, el gancho no se repite hasta el bucle y el último fotograma es igual al primero.

## Guion para ElevenLabs

Está en `narration.txt`, listo para pegar con la voz de Liam. Son **165 palabras**. Al ritmo del pulpo (3,27 palabras/s) dura **~50 s**.

| Segundo aprox. | Frase | Qué hace |
|---|---|---|
| 0–2,8 | This zombie cockroach is walking into its own grave. | **Gancho:** se ve desde el fotograma 0; "zombie" se oye antes del segundo 1 |
| 2,8–9,5 | And it can't stop. A wasp half its size stung it twice: once to freeze its legs, once right in its brain. | Profundiza el gancho; zoom al cerebro |
| 9,5–15,6 | Then she bit off its antennae, drank the blood, and now she walks it by the stump, like a dog. | La imagen más rara, pronto |
| 15,6–18,7 | Some roaches know how to escape her. This one didn't. | **Pregunta abierta:** ¿cómo se escapan? (se contesta en el 38) |
| 18,7–23,9 | She leads it into a hole, lays one egg on its leg, and seals it inside. Alive. | La tumba |
| 23,9–28,7 | Three days later, the egg hatches. The baby drinks its blood, then chews its way in. | **Segundo acto:** el horror sube |
| 28,7–32,7 | It even disinfects the roach from the inside, to keep its food clean. | Dato raro |
| 32,7–35,8 | Weeks later, a brand-new wasp crawls out of its body. | Cierra el ciclo |
| 35,8–37,9 | So how do the lucky ones escape? | Vuelve la pregunta |
| 37,9–42,5 | They see her coming, stand tall, and kick her in the head. Again and again. | **Respuesta:** acción |
| 42,5–47,1 | Adults that fight back escape sixty-three percent of the time. Young ones almost never do. | Número y contraste |
| 47,1–50,5 | If she came for you, would you kick, or follow her? | Pregunta final y bucle |

Después de grabar, mide la toma: si pasa de 55 s, se acelera con `atempo`.

## Los primeros 4 segundos

- **Fotograma 0:**
  - A ras de suelo, entre hojas secas y raíces, con luz cálida de atardecer desde una esquina.
  - La avispa, verde esmeralda metálico con las patas de atrás rojas, camina hacia atrás y tira de la cucaracha por el muñón de una antena.
  - La cucaracha, el doble de grande, marrón rojizo y brillante, la sigue con las patas rígidas.
  - Detrás de la avispa, un agujero negro en la tierra: la tumba.
  - Ya hay movimiento: la cucaracha da pasos, la avispa tira y cae polvo.
- **0–1,5 s:** zoom fuerte de las dos enteras al muñón de la antena en "zombie".
- **1,5–2,8 s:** el encuadre se va al agujero en "grave".
- **Comprobación antes de renderizar:** `node tools/hook.js ../jewel-wasp/video.js` (luz ≥ 110, contraste ≥ 50, movimiento ≥ 25).

## Escenas (borrador, se ajusta a la voz grabada)

| Tiempo aprox. | Frase | Escena | Zoom fuerte |
|---|---|---|---|
| 0–2,8 | This zombie cockroach… grave. | Fotograma 0 (arriba). | Al muñón en "zombie"; al agujero en "grave". |
| 2,8–4,2 | And it can't stop. | Primer plano de las patas de la cucaracha, que caminan solas. | A las patas en "stop". |
| 4,2–6,8 | A wasp half its size stung it twice: once to freeze its legs, | La avispa se lanza sobre ella; lupa de rayos X en el pecho: el aguijón entra y las patas delanteras se quedan quietas. | Al aguijón en "twice". |
| 6,8–9,5 | once right in its brain. | Rayos X de la cabeza de lado: el aguijón entra por el cuello, tantea y llega al cerebro, que se pone rojo. | Al cerebro en "brain". |
| 9,5–12,5 | Then she bit off its antennae, drank the blood, | Primer plano: las mandíbulas cortan la antena; gotas de sangre transparente amarillenta. | A las gotas en "blood". |
| 12,5–15,6 | and now she walks it by the stump, like a dog. | Plano lateral: la avispa pequeña delante, la cucaracha grande detrás, unidas por el muñón. | — |
| 15,6–18,7 | Some roaches know how to escape her. This one didn't. | Mauricio (piensa → se asusta); detrás, la silueta borrosa de una cucaracha que patea. | — |
| 18,7–23,9 | She leads it into a hole, lays one egg on its leg, and seals it inside. Alive. | Corte de la madriguera: la cucaracha entra; un huevo blanco en su pata; piedritas tapan la entrada; queda oscuro. | Al huevo en "egg"; a la entrada en "Alive". |
| 23,9–28,7 | Three days later, the egg hatches. The baby drinks its blood, then chews its way in. | "3"; la larva blanca chupa en la pata; rayos X: entra al abdomen. | A la larva en "chews". |
| 28,7–32,7 | It even disinfects the roach from the inside… | Rayos X: la larva suelta gotas y las bacterias desaparecen. | A las gotas en "disinfects". |
| 32,7–35,8 | Weeks later, a brand-new wasp crawls out of its body. | La cucaracha vacía se abre y sale una avispa nueva y brillante. | A la avispa en "crawls". |
| 35,8–37,9 | So how do the lucky ones escape? | Mauricio. | — |
| 37,9–42,5 | They see her coming, stand tall, and kick her in the head. | Una cucaracha se levanta sobre las patas y patea a la avispa en la cabeza; la avispa sale volando. | Al golpe en "kick". |
| 42,5–47,1 | Adults that fight back escape 63 %… Young ones almost never do. | "63%" grande; una cucaracha joven y pequeña no puede con ella. | Al número en "sixty-three". |
| 47,1–50,5 | If she came for you, would you kick, or follow her? | Mauricio, y vuelta al fotograma 0 (bucle). | — |

Solo números en pantalla ("3", "63%"); nada de palabras dibujadas.

## Título y miniatura (ideas, se deciden después del video)

- **Título:** "Why this cockroach follows the wasp that kills it" (abre una pregunta y repite el gancho).
- **Miniatura:** la avispa tirando de la cucaracha por la antena hacia el agujero, con 2 palabras: "ZOMBIE ROACH".

## Datos verificados y matices

- **La avispa:** *Ampulex compressa*, la avispa joya o avispa esmeralda de las cucarachas. Solo las hembras cazan, por eso la voz dice "she".
- **"Half its size":** la hembra mide unos 2 cm y la cucaracha americana unos 4 cm. Como es más pequeña, no la carga: la lleva caminando.
- **"Stung it twice: once to freeze its legs, once right in its brain":** el primer aguijonazo va al pecho y paraliza un momento las patas delanteras. El segundo entra por el cuello directo al cerebro. La avispa busca el cerebro tanteando con el aguijón, que distingue el tejido nervioso del resto.
- **"Zombie":** el veneno del cerebro lleva dopamina. La cucaracha se pasa unos 30 minutos limpiándose y después ya no camina por su cuenta: solo cuando la avispa tira de una antena.
- **"She bit off its antennae, drank the blood":** la avispa corta las antenas (las fuentes dicen la mitad, o la mayor parte) y bebe la hemolinfa (la "sangre" de los insectos) de los muñones.
- **"She leads it into a hole, lays one egg on its leg, and seals it inside":** pone un solo huevo en una pata y tapa la entrada con piedritas y restos. La cucaracha sigue viva.
- **"Three days later, the egg hatches. The baby drinks its blood, then chews its way in":** el huevo eclosiona en 2–3 días. La larva hace un agujero en la articulación de la pata, se alimenta de hemolinfa varios días y después entra en el abdomen. Allí se come los órganos y la cucaracha muere.
- **Lo que la voz NO dice a propósito:** muchos videos dicen que la larva "guarda los órganos vitales para el final". Un estudio de 2018 lo sugería, pero uno más reciente dice lo contrario: la larva come tan rápido que no le importa conservarlos. Por eso la voz no lo dice.
- **"It even disinfects the roach from the inside":** la larva cubre el interior de la cucaracha con un líquido antimicrobiano (sobre todo mellein y micromólido) que frena a las bacterias, en especial *Serratia marcescens* (Herzner et al., *PNAS*, 2013).
- **"Weeks later, a brand-new wasp crawls out of its body":** la larva hace un capullo dentro del cadáver. La avispa adulta sale unas 5 semanas después de la puesta (entre 40 y 60 días según la temperatura).
- **"They see her coming, stand tall, and kick her in the head":** Kenneth Catania filmó 55 peleas. Las cucarachas que detectan a la avispa se levantan sobre las patas y la patean en la cabeza con las patas traseras, que tienen espinas, una y otra vez (*Brain, Behavior and Evolution*, 2018).
- **"Adults that fight back escape sixty-three percent of the time. Young ones almost never do":** las adultas que se defendieron se salvaron el 63 % de las veces (no las picaron en 3 minutos). Las jóvenes casi siempre perdían.

## Fuentes

- Catania, "How Not to Be Turned into a Zombie", *Brain, Behavior and Evolution* (2018): https://karger.com/bbe/article/92/1-2/32/47275/How-Not-to-Be-Turned-into-a-Zombie
- Resumen de Catania (ScienceDaily): https://www.sciencedaily.com/releases/2018/10/181031080610.htm
- Antenas, correa y sangre (Scientific American): https://www.scientificamerican.com/article/the-epic-absurdly-complex-battle-between-a-zombie-maker-and-its-victim/
- Dos aguijonazos, dopamina y 30 minutos de limpieza: https://pmc.ncbi.nlm.nih.gov/articles/PMC7845449
- La larva no guarda los órganos vitales: https://pmc.ncbi.nlm.nih.gov/articles/PMC11878412
- La larva desinfecta a la cucaracha (Herzner et al., *PNAS*, 2013): https://epub.uni-regensburg.de/62889/
- Resumen en Nature: https://www.nature.com/articles/nature.2013.12154
- Ficha general: https://en.wikipedia.org/wiki/Emerald_cockroach_wasp
