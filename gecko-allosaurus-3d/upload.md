# Versión 3D para TikTok

Video: `out/gecko-allosaurus-3d_60fps_with_music.mp4`, 1080×1920 a 60 fps (misma voz, música, sonidos y duración que el de YouTube; imagen hecha entera en 3D con Blender).

**Al subirlo:** en la pantalla de publicar, abrir "Más opciones" y activar "Subir en HD"; si no, TikTok lo comprime más.

**Versión sin música** (para poner un sonido de TikTok): `ffmpeg -i out/gecko-allosaurus-3d_60fps_with_music.mp4 -i out/voz_y_efectos.m4a -map 0:v -map 1:a -c copy sin_musica.mp4`

**Descripción para TikTok:**

What if your gecko had to hunt a stegosaurus? 🦎➡️🦖 It would need to grow 30,000 times heavier, stand up on two legs, and slam its head down like a guillotine. And the wildest part: this animal was REAL. #allosaurus #dinosaurs #gecko #whatif #3danimation

**Comentario fijado:**

Which pet should I transform next? 👇
