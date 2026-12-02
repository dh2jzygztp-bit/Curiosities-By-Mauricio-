# La Tregua de Navidad (1914): guion para ElevenLabs v4

**Duración:** unos 50 a 52 s (139 palabras en ES y 147 en EN, al ritmo del short de Arkhipov).
**Narrador:** Mauricio. **Formato:** short vertical, personajes 2D en un mundo 3D (parallax 2.5D).
**Estructura:** gancho → contexto → giro 1 (canciones) → giro 2 (nadie dispara) → clímax (fútbol) → giro final (lo prohíben) → pregunta.

Pega **solo el bloque de código** en ElevenLabs. Los mismos textos están en `voz_es.txt` y `voz_en.txt`, y `tools/voice_sync.py` los lee para sincronizar las bocas.

---

## Versión en español (pegar tal cual)

```text
[surprised] Esto suena inventado... pero pasó de verdad.

[dramatic] En plena guerra, dos ejércitos enemigos dejaron de dispararse... para jugar al fútbol.

[pause]

[serious] Nochebuena de mil novecientos catorce. Bélgica.

[calm] Británicos y alemanes, a cien metros. En medio: tierra de nadie... y silencio.

[curious] De pronto, del lado alemán, se encienden velas en arbolitos de Navidad.

[warm] Y alguien empieza a cantar... Noche de paz.

[surprised] ¡Y los británicos responden con sus propios villancicos!

[pause]

[hopeful] Al amanecer, un soldado sale de la trinchera. Sin arma.

[tense] Y nadie dispara.

[happy] Se dan la mano. Cambian chocolate, cigarrillos... y alguien saca un balón.

[excited] Partidos en el barro, con gorras como porterías. Dicen que los alemanes ganaron tres a dos.

[pause]

[sad] Pero los generales lo prohibieron... y la guerra siguió casi cuatro años más.

[pause]

[curious] Ahora dime tú: si hubieras estado en esa trinchera... ¿habrías sido el primero en salir... sin tu arma?
```

## English version (for the channel, same structure and timing)

```text
[surprised] This sounds made up... but it really happened.

[dramatic] In the middle of a war, two enemy armies stopped shooting... to play football.

[pause]

[serious] Christmas Eve, nineteen fourteen. Belgium.

[calm] British and Germans, a hundred yards apart. In between: no man's land... and silence.

[curious] Suddenly, on the German side, candles light up on tiny Christmas trees.

[warm] And someone starts singing... Silent Night.

[surprised] And the British answer with carols of their own!

[pause]

[hopeful] At dawn, one soldier climbs out of the trench. Unarmed.

[tense] And nobody shoots.

[happy] They shake hands. They trade chocolate, cigarettes... and someone brings out a ball.

[excited] Matches in the mud, with caps for goalposts. They say the Germans won three to two.

[pause]

[sad] But the generals banned it... and the war went on for almost four more years.

[pause]

[curious] Now you tell me: if you'd been in that trench... would you have been the first to climb out... without your rifle?
```

---

## El gancho

Usa el patrón de shorts de historia que más se repite ahora: **"Esto suena inventado... pero pasó de verdad"**, seguido de un **contraste imposible** ("enemigos... para jugar al fútbol"). En los primeros 3 segundos plantea una duda que solo se resuelve si el espectador se queda.

Si quieres hacer pruebas A/B, cambia solo la primera línea:

- `[surprised] En mil novecientos catorce, una guerra se detuvo... por un balón.`
- `[dramatic] Nadie te contó esto en el colegio... y es la historia más increíble de la Primera Guerra Mundial.`

## Datos (verificados y con matices)

- **24–25 de diciembre de 1914**, frente occidental, sobre todo en Flandes (Bélgica), cerca de Ypres.
- Los alemanes pusieron velas en árboles de Navidad sobre los parapetos y cantaron *Stille Nacht*. Los británicos respondieron con villancicos.
- Hubo intercambios de regalos (tabaco, chocolate, botones, comida) y en algunos tramos se enterró juntos a los muertos.
- Hay varios testimonios de partidos improvisados. El **3 a 2** viene de una carta alemana y no está confirmado: por eso el guion dice "**dicen que**".
- Los mandos lo prohibieron y en los años siguientes no se repitió a esa escala. La guerra duró hasta **noviembre de 1918** ("casi cuatro años más").
