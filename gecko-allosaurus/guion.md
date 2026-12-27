# Gecko → Allosaurus

Tema elegido por el usuario el 22 dic 2026 ("que se transforme en allosaurus"). La mascota la eligió Claude: un gecko, porque ya parece un mini dinosaurio. **Estado: guion escrito, a la espera de la voz.**

## Qué cambia respecto al periquito

- **Arranque como el del gato** (81,3 % se quedaron, frente al 66,4 % del periquito): la mascota en casa y la sorpresa antes del primer segundo.
- **46–51 s** y 4 problemas, en vez de 68 s y 5.
- 2D plano, casillas de problemas con check, apodos y la música del usuario: igual que en la v2 del periquito.
- El nombre *Allosaurus* no sale hasta el segundo ~39. Antes es "this" y "your dinosaur".

## Guion para ElevenLabs (Liam, v4)

Está en `narration.txt`: 174 palabras. Al ritmo del gato (3,44 palabras/s) son ~50,6 s. Si la toma pasa de 51 s, se acelera con `atempo`.

| Segundo aprox. | Frase | Qué se ve |
|---|---|---|
| 0–3,8 | If your gecko had to hunt a stegosaurus… it would turn into this. | El gecko en la alfombra del salón. A los ~0,75 s cae un estegosaurio (sonido `drop`). En "this", el Allosaurus ya formado aparece al lado |
| 3,8–12,5 | Problem one: … GIANT MODE | Se encienden las 4 casillas. Estegosaurio = rinoceronte en una balanza. El gecko crece a saltos, sello "×30,000". Check. La barriga arrastra por el suelo |
| 12,5–21,8 | roller skates … SEESAW | Un camión sobre patines. Se pone de pie en dos patas; la cola se equilibra como un balancín. Barra al 50 % |
| 21,8–29,7 | toothpick … STEAK KNIVES | Un filete y un palillo. Los dientes salen con filo de sierra; uno se rompe y sale otro |
| 29,7–38,7 | axe … GUILLOTINE | Un hacha quieta. La boca se abre, comparada con la de un T. rex; la cabeza cae de golpe. El estegosaurio responde con la cola |
| 38,7–47,4 | And that really happened … | Aparece el nombre. Mauricio con el hueso de la cola; la púa encaja en el agujero |
| 47,4–50,6 | So next time your gecko… remember. | Un gecko casero mira fijo a cámara. **Bucle** con la primera frase |

## Datos comprobados (22 dic 2026)

- **Hueso de la cola:** vértebra de Allosaurus UMNH 10781, de la cantera Cleveland-Lloyd (Utah). Una púa de estegosaurio encaja en el agujero y los bordes tienen hueso remodelado: sobrevivió un tiempo. Carpenter, Sanders, McWhinney y Wood, 2005, *The Carnivorous Dinosaurs*. Es la explicación propuesta por los autores.
- **Boca:** Allosaurus 79–92°, T. rex 63,5–80° según la prensa. Lautenschlager, 2015, *Royal Society Open Science*. En pantalla, no poner un número exacto sin mirar el artículo.
- **Mordida débil y cráneo muy fuerte:** 805–2.148 N, y la idea del golpe de cabeza como un hacha. Rayfield y otros, 2001, *Nature*. La idea del hacha está discutida (Antón y otros, 2003).
- **Peso del estegosaurio:** Sophie, un adulto joven casi completo, pesaba ~1.600 kg; el Museo de Historia Natural de Londres lo compara con un rinoceronte pequeño (Brassey, Maidment y Barrett, 2015, *Biology Letters*). El primer borrador decía "elephant" y se cambió a "rhino".
- **Allosaurus:** ~8,5 m de media (9,7 m los mayores); el peso varía mucho según el estudio, de ~1 a 2,7 t.
- **Dientes:** un recambio cada ~100 días. D'Emic y otros, 2019, *PLoS ONE*.

## A tener en cuenta

- "×30,000" sale de un Allosaurus de ~1,7 t y un gecko leopardo de ~60 g. El peso del gecko es de memoria.
- Un gecko no es antepasado ni pariente cercano del Allosaurus. Decirlo en la descripción ("this is a what if"), como en el periquito.

## Resultados (captura de Studio del 27 dic, 5 días después de publicarlo)

80,3 % se quedaron · 0:33 de media · 66,6 % visto (de 0:50). Página pública, el mismo día: 3.386 vistas.

Curva, leída de la gráfica (±1 punto; empieza por encima de 100 % por los que lo ven otra vez):

| s 0 | 1 | 2 | 4 | 7 | 8 | 10 | 17 | 33 | 48 | 49 |
|---|---|---|---|---|---|---|---|---|---|---|
| 140 | 126 | 118 | 112 | 84 | 80 | 75 | 67 | 57 | 48 | 39 |

- **La caída grande va del segundo 4 al 7 (−28 puntos).** Es justo el plano `a2P1` (4,29–7,19): "Problem one: a stegosaurus weighs as much as a rhino". Un dato quieto detrás de la apertura.
- La avispa, el pulpo y la pitón pierden ~30 puntos entre los segundos 4 y 9 (`RETENCION.md`): es el mismo sitio en todos.
- Del 10 al 48 solo pierde 27 puntos en 38 s: los cambios, las comparaciones y la historia real aguantan.
