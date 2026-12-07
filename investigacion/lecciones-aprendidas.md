# Lecciones aprendidas (errores reales de "¿Qué pasa si sueltas tu tortuga en un estanque?")

Estas reglas salen de quejas reales del dueño del canal. **Se leen y se comprueban ANTES de renderizar cualquier video nuevo.**
Cada regla tiene su comprobación; si no se puede comprobar, no se da por cumplida.

## 1. El protagonista (la tortuga / el objeto principal) manda
- **Siempre entero en pantalla, nítido y nunca cortado**: ni por el borde del cuadro, ni por un macro-zoom (`z_`, recortes), ni por una transición.
  - Prohibido recortar al héroe con zooms macro: si se quiere detalle, se acerca la CÁMARA hasta que quepa entero, no se recorta el sprite.
  - Excepción única: el entierro en el barro (`clipY`) — aun así el caparazón entero debe verse.
- **El héroe sale en casi todas las tomas** (en segundo plano si el foco es otro: Mauricio, la TV, el globo). Una toma sin héroe necesita razón.
- **Comprobación obligatoria:** `node tools/qa.js ../carpeta/video.js 0.1` → debe terminar en `QA PASS`. Después, mirar fotogramas reales en cada toma (inicio / mitad / final).
- El gancho (primeros 2 s) enseña el sujeto **completo y grande**, no una parte (nada de solo la cara).

## 2. Transiciones: solo cuando la acción terminó
- **Nunca cortar ni fundir durante una acción** (caída al agua, salpicadura, mordisco, salto). Regla de oro: **≥ 0,85 s** de remate visible (salpicadura + héroe nadando) antes de cambiar de toma.
- Ninguna acción clave en ±0,15 s del borde de una toma.
- Cortes secos solo en golpes de impacto; **fundidos cortos (≈0,2 s)** en cambios de escena o beats tranquilos. No encadenar muchos cortes seguidos sobre el mismo sujeto: cansa y "quema" al espectador.
- Cambio de frase = cambio de toma, pero el cambio debe esperar a que acabe el movimiento principal.

## 3. Agua
- **Nunca plana ni "de plástico"**: reflejo plano del entorno + ondas de varias frecuencias + fresnel + brillos del sol + anillos de ondas en cada salpicadura (`splash` / `rip`).
- Probar el agua con un still a contraluz y otro de cerca antes de renderizar.

## 4. Entorno (estanque y alrededores)
- **Frondoso y variado**: varias especies de árboles (frondosos, pinos, sauces, abedules), arbustos con bayas, juncos, nenúfares, flores, hierba, rocas, tronco con corteza. Nada de suelos vacíos.
- **Nítido y reconocible**: texturas con mipmaps y anisotropía, sprites en alta resolución (héroe 1600×2000), poca niebla/bloom/viñeta que ablande la imagen, fondo sin blur excesivo (`dof` bajo o nulo cuando haya un héroe a la vista).
- **Nada de superficies planas grises/blancas** (el "mantel / alfombra" fue un error): los objetos se apoyan en materiales reconocibles (el muelle de madera con tablones).
- Ningún billboard coplanar con otro (z-fighting = "rayado"): separar con un pequeño offset hacia la cámara.

## 5. Claridad de la historia
- Cada plano debe entenderse en < 1 s sin leer el guion: renacuajos/rana/huevos grandes y limpios, contraste claro con el fondo.
- Los objetos pequeños (moneda, plato, huevos) se encuadran enteros y a buen tamaño.

## 6. Proceso
1. Cambios de plantilla → 5–8 stills en tiempos críticos → ver reflejo/agua/follaje.
2. `qa.js` → corregir hasta PASS.
3. Contact sheet de todas las tomas (inicio/mitad/final) → revisar a ojo cada toma.
4. Comparar con los 6 videos de Rick (`investigacion/referencias`).
5. **Solo entonces** renderizar completo (en segundo plano), revisar el mp4 final (stills en los bordes de toma y en los t de las acciones: ~7 s en este video), volumen/loudness.
6. Commit y push al repo del proyecto **y** al de `animacion-estilo-rick`.
7. Si el dueño no pidió re-render de un video terminado, no se renderiza (CLAUDE.md).

## 7. Cómo lo resuelve la plantilla ahora (pond.js) — no hay que volver a hacerlo a mano
- **Encuadre protegido (`hero-safe framing`)**: en cada fotograma `pond.js` mide el héroe (tortuga no pintada y no `mini`) y los costados de Mauricio/cast. Si una cámara los cortaría, la cámara se aleja/desplaza lo justo (continuo, se lee como movimiento de cámara). Se desactiva por objeto con `fit:false` (solo en macro-ganchos donde el héroe va solo).
- **QA automático**: `node tools/qa.js ../carpeta/video.js 0.2` → `QA PASS` o lista de fotogramas con héroe fuera de cuadro / tapado por el escenario. Solo detecta ocultación por muelle/árboles/arbustos; el terreno y los juncos hay que mirarlos en los stills.
- **Cámara nunca bajo el terreno** (se sube sola a `altura del suelo + .5`), y hay una **zona libre de arbustos/flores/pasto** detrás del muelle, en el muelle y en el banco del nido (`noGo`), para que ninguna cámara quede metida en un arbusto.
- **Muelle largo** (z 9.4–19.6): las tomas bajas detrás de Mauricio ven madera, no un prado vacío. Un héroe en el agua pegado al borde del muelle queda TAPADO por el muelle: ponerlo a z ≤ 7,6 o subir la cámara (y ≥ 1,7).
- **Composición**: el encuadre vertical es estrecho (el ancho visible ≈ 0,2·distancia). Dos sujetos separados 3 m exigen ~6 m de cámara. Juntar los sujetos antes que alejar la cámara.
- **Aterrizaje del lanzamiento**: no caer sobre un nenúfar grande (queda "flotando"); elegir agua libre y dejar ≥ 0,95 s de remate (salpicadura + nado) antes de cortar.
- **Invierno**: el suelo nunca es una losa gris lisa → textura de nieve con motas; sin flores ni pasto verde tapando al héroe.
- **Flujo recomendado**: stills de inicio/mitad/final de cada toma en hojas de contacto (4 tomas × 3 fotos) → corregir → `qa.js` → render.
