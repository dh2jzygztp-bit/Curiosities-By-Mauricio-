# The Christmas Truce, 1914 — short 2D en un mundo 3D

Vertical 1080×1920, 30 fps, 57 s. Narrador: Mauricio (burbuja abajo a la izquierda; al final aparece de cuerpo entero).

- `index.html`: toda la animación. Tiene una cámara 3D real (órbitas, barridos rápidos, grúas y giros), personajes 2D sobre un mundo con perspectiva, iluminación por escena (noche, amanecer, día, gris y anochecer), nieve en tres capas y **cero blur**.
- `toon.js`: personajes con las bocas mejoradas (Mauricio con gorro navideño, soldados británicos y alemanes de 1914 y un general), además de objetos que sostienen en la mano: balón, chocolate, tabaco, pudding, vela y abeto.
- `tools/voice_sync.py`: alinea palabra a palabra la voz con el guion (con faster-whisper). Genera `voice_env.js` (bocas) y `timeline.js/json` (subtítulos, expresiones y cortes de escena).
- `tools/sfx.py`: banda sonora procedural con villancicos de dominio público (*Stille Nacht*, *O Come All Ye Faithful* y *O Tannenbaum*), reverb y ducking bajo la voz, más efectos sincronizados a palabras concretas.
- `build.sh`: compilación completa → `out/christmas_truce_1914.mp4` (−14 LUFS).

Para otra voz: sustituye `voice.mp3`, borra `timeline.json` y ejecuta `./build.sh`. Las escenas se recolocan solas en los cortes reales entre frases.
