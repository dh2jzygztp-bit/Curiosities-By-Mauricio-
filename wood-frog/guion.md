# Rana de bosque congelada: guion y plan

El primer video hecho con la regla del primer segundo (ver `../Mauricio-New-Plantels/ESTILO_ILUSTRADO.md`, "Resultados reales").

## Guion para ElevenLabs v4

Está en `narration.txt`, listo para pegar. Son 150 palabras; al ritmo de Greenland (3 palabras/s) dura unos 50 s.

## Los primeros 2 segundos (la regla)

Frase: *"This frog freezes solid every winter… and comes back to life."*

El fotograma 0 ya muestra la afirmación: una rana atrapada en hielo que se está despertando.

- **Luz:** la nieve hace casi todo el trabajo.
  - Mañana de sol en un bosque de abedules de Alaska: nieve blanca, cielo azul claro y luz dorada desde una esquina.
  - La rana, marrón cálido, va en un bloque de hielo claro sobre hojas doradas.
- **Acción desde el instante 0:**
  - El hielo ya se está agrietando y saltan esquirlas.
  - Cae nieve en primer plano.
  - Su corazón brilla y late una vez.
  - Zoom fuerte hacia su cara durante el primer 1,5 s, como en Greenland.
- **Número:** un termómetro que baja a −16 °C. Es el único texto en la imagen (regla HB).
- **Comprobación antes de renderizar:** `node tools/hook.js ../wood-frog/video.js`. Tiene que dar luz ≥ 110, contraste ≥ 50 y movimiento ≥ 25. Greenland dio 67 / 38 / 10.

## Escenas (una nueva cada 3,5–4,5 s, algo cambiando dentro cada 1–2 s)

| # | Frase | Imagen | Número |
|---|---|---|---|
| 1 | This frog freezes solid… | Gancho de arriba | −16 °C |
| 2 | It's the wood frog… under leaves and snow | Bosque de Alaska en otoño, dorado; la rana salta a la hojarasca. La vista se corta en sección y la nieve la cubre | — |
| 3 | Ice spreads… two thirds… heart stops | Rana en rayos X: el hielo avanza por el cuerpo, un medidor se llena; el pulso se aplana | 2/3 |
| 4 | So why doesn't it die? | Mauricio con "?" y la rana congelada desenfocada detrás | — |
| 5 | Its liver floods its body with sugar… | Dentro del cuerpo: el hígado brilla, el azúcar entra en las células; las células siguen redondas mientras el hielo queda fuera | — |
| 6 | Survived below minus sixteen | Termómetro que baja, la escarcha cubre la pantalla | −16 °C |
| 7 | Freeze and thaw ten to fifteen times | Días y noches pasando rápido; la rana se congela y descongela con un contador | 1 → 15 |
| 8 | For months: no heartbeat | Invierno acelerado: la nieve se acumula, aurora boreal, el pulso plano | meses |
| 9 | In spring, it thaws from the inside out… | Deshielo con sol: se enciende el corazón, luego el cerebro, luego las patas; la rana salta | — |
| 10 | Scientists still don't know what restarts its heart | Primer plano del corazón con una chispa; siluetas de científicos mirando | — |
| 11 | If you could freeze yourself all winter, would you? | Mauricio dentro de un cubo de hielo con el pulgar arriba; el último fotograma es igual al primero (bucle) | — |

## Título y miniatura (borrador)

- **Título:** This frog freezes solid every winter… and comes back to life. Repite la primera frase, como hicimos con Greenland.
- **Miniatura:** "FROZEN SOLID!" en amarillo de borde a borde. Debajo, una rana cómic con párpados a media asta dentro de un bloque de hielo sobre la nieve, y una lupa sobre su corazón con un rayo de pulso. Escena luminosa.

## Datos verificados y matices

- **Hielo:** se congela cerca de dos tercios del agua de su cuerpo; las fuentes dan entre ~65 % y 70 %. "Freezes solid" es la forma común de decirlo y el guion lo aclara.
- **El corazón:** se le para mientras está congelada y vuelve a latir al descongelarse. En laboratorio, el hielo se derrite en unos 20 min y el corazón tarda otros 20–30 min.
- **El orden al despertar:** se descongela de dentro hacia fuera. Primero el corazón, luego el cerebro y al final las patas (NPS).
- **El azúcar:** el hígado libera mucha glucosa, que entra en las células, retiene el agua y evita que se deshidraten. No digas "antifreeze" literal.
- **La temperatura:** las ranas de Alaska sobrevivieron a congelaciones por debajo de −16 °C; las de Ohio, solo a −4 / −6 °C. No la presentes como límite absoluto: las fuentes no coinciden en el mínimo.
- **Octubre:** en Alaska se congelan y descongelan 10–15 veces a principios de octubre y luego quedan congeladas el resto del invierno (Larson et al. 2014).
- **Lo que no se sabe:** cómo se reactiva el corazón (NPS).
- **No digas:**
  - "Alaskan tree frog": ese animal no existe (Snopes).
  - Que las personas podrían hacerlo: hoy no es posible.

## Fuentes

- Larson et al., J Exp Biol 2014: https://pubmed.ncbi.nlm.nih.gov/24737762/
- Universidad de Alaska Fairbanks: https://uaf.edu/news/archives/news-archives-2010-2021/alaska-frogs.php
- National Park Service (Gates of the Arctic): https://www.nps.gov/gaar/learn/nature/wood-frog-page-2.htm
- National Geographic (tiempos del deshielo, Kenneth Storey): https://www.nationalgeographic.com/animals/article/animals-freeze-then-thaw-explained
- PBS NOVA, entrevista a Jon Costanzo: https://www.pbs.org/wgbh/nova/article/costanzo-cryobiology/
- Snopes: https://www.snopes.com/fact-check/frogsicles/
