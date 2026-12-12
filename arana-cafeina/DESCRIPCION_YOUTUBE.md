# They Gave a Spider Caffeine… and Its Web Fell Apart — publicación (v3 = v2 con gancho nuevo: 60 fps · araña radiactiva · Mauricio con cara y una gota de cafeína en los primeros 4 s)

## Título (sin spoiler, ≤60)
**Her Web Looked Perfect. Then They Gave Her Coffee.** (50)

Alternativas:
1. What Happens When a Spider Drinks Coffee? (42)
2. NASA Drugged Spiders. The Worst Web Was Caffeine. (50)

## Descripción (EN)
In 1995, NASA fed spiders four different drugs and measured the webs they built. Marijuana, speed, a sedative… and plain caffeine. One of them ruined the web far worse than the others.

Mauricio goes back to the lab to find out why — and whether any drug ever helped her.

Comment below which drug YOU think wrecked the web the most, and like for more!

#shorts #spider #caffeine #science #curiosities #animation

## Miniaturas v2 (fotogramas REALES del kit, sin subtítulos)
Salen de una escena 3D dedicada, `_thumb.js` (la misma araña neón, el mismo patio tóxico y el mismo Mauricio del vídeo), renderizada con `tools/stills.js`. Solo se añaden encima el título, la viñeta y la tarjeta horizontal (`thumbs.py`). Nada está dibujado aparte.

`thumbs/thumb_{A,B,C}_{v,h}.{png,jpg}` — **v** = 1080×1920 (Shorts) · **h** = 1280×720 (tarjeta 9:16 centrada + copia agrandada y oscurecida a los lados, como Historias Bestiales). Todos pesan < 2 MB. Título en **amarillo** (Anton `#FFD21F`, borde negro grueso y sombra dura).
- **A (la principal):** la araña neón **confundida** (ojos desiguales, tres «?» y gota de sudor), gigante, en medio de una **red desastrosa** (tres telarañas rotas apiladas: hilos al azar de la cafeína + los agujeros de la speed; las de atrás van DETRÁS de la araña para que su cara quede limpia). «SPIDER ON / CAFFEINE!».
- **B:** la misma araña arriba a la derecha y Mauricio con las manos en la cabeza abajo a la izquierda (la cara humana que atrae el clic). «HER WEB / FELL APART!».
- **C:** araña mareada (ojos en espiral) + taza de café roja con vapor (la causa) + granos cayendo, sobre la red arruinada. «WORST WEB / EVER!».

Cómo regenerarlas:
```bash
cd Mauricio-New-Plantels && node tools/stills.js ../arana-cafeina/_thumb.js /tmp/thb 1 3 5 --png   # t001.00.png, t003.00.png, t005.00.png
# renombrar a A.png, B.png, C.png y luego:
python3 -I ../arana-cafeina/thumbs.py /tmp/thb ../arana-cafeina/thumbs
```

## Evaluación de las miniaturas de Historias Bestiales (referencia)
**Muestra y límite honesto:** el orden «Populares» del canal no se puede leer sin la API privada de YouTube (no la usé). Analicé los **6 Shorts con más vistas entre los 48 más recientes visibles en la página pública de Shorts** (no son «los 5 más vistos de toda la historia del canal»): caracol «concha de hierro» (202 mil), tuátara padre a los 111 años (102 mil), serpiente de 13 m (75 mil), ballenas con patas (63 mil), elefanta casi dos años (63 mil) y tiburón que camina (60 mil).

Lo que se repite en TODAS:
1. **Tarjeta vertical 9:16** (≈405×720 dentro de 1280×720) con una copia agrandada y oscurecida del mismo dibujo a los lados.
2. **Título arriba, en mayúsculas condensadas muy pesadas con borde negro grueso**, en español con «¡…!», **2 líneas y ≤ 4 palabras**. La línea 1 va en crema/blanco y **la línea 2 en amarillo (≈ #F8C810–#F8D000) con la palabra o la cifra clave** («111 AÑOS», «13 METROS», «CON PATAS», «CAMINAN»).
3. **Un solo personaje ilustrado, grande, con cara clara de «ya lo he visto todo»** (párpados caídos, aburrido o escéptico) en 5 de las 6 (la de las ballenas es un esqueleto con una flecha). Nunca varios personajes compitiendo.
4. **Una sola «prueba» visual que demuestra el dato**: los huevos, la vértebra gigante, el montón de calendarios con el bebé en una nube de pensamiento, una flecha amarilla sobre las patas del esqueleto.
5. **Paleta complementaria**: cielo/agua verde-azulado oscuro (donde se lee el título) frente a suelo ocre/amarillo.
6. Su propio Short de la araña con cafeína sigue el patrón: araña de ojos saltones con la lengua fuera, red enredada, taza humeante, fondo verde-azulado, título «¡ARAÑA CON CAFEÍNA!»; el del LSD: gotero con flecha sobre una red perfecta.

Cómo lo apliqué (y en qué me aparto a propósito):
- Mismo recurso de **título amarillo muy pesado con borde negro, 2 líneas cortas con «!»**. Las dos líneas van en amarillo (lo pediste) en vez de crema + amarillo.
- **Un solo héroe enorme con expresión clara**: la araña confundida (A y C). En B va Mauricio además, porque la cara humana también funciona.
- **Una sola prueba**: la red desastrosa (A), Mauricio (B) o la taza (C). Nada más.
- **Complementarios**: cielo morado con hilos verde ácido y título amarillo, para que destaque sobre una paleta tan neón.
- **Tarjeta horizontal igual que la suya** (9:16 centrada + copia oscurecida a los lados).
- Me aparto en el estilo: es el 3D de «Rick» del canal (no su dibujo a mano) y el título va en inglés porque el Short es en inglés.

## Línea más débil del guion
"Did any drug help her?" / "Yes!" — el giro del LSD (≈44–45 s) es la línea que menos se apoya en un dato concreto; conviene reforzarla con una cifra si se vuelve a grabar.
