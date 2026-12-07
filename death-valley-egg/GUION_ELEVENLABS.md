# Guion para ElevenLabs — "The Egg in Death Valley" (prueba de 10 s)

**Pega solo este texto** (inglés, como el canal):

```
Death Valley once hit 134 degrees. So I cracked an egg on the ground. Ten seconds later... breakfast.
```

**Cómo debe sonar (según los 6 videos analizados):**
- Voz masculina, **seca y sarcástica**, "documental deadpan", dicción **rápida y continua** (≈2,5 palabras por segundo).
- **Sin pausas largas.** Todo el audio debe durar **9,5–10 s**; si sale de 11 s, sube la velocidad (Speed ~1.1) en lugar de recortar.
- Baja el tono al final de cada frase y **carga la última palabra**: "…degrees." / "…ground." / "…breakfast." (esta última, seca, casi susurrada, con medio segundo de silencio antes).
- Ajustes sugeridos en ElevenLabs: Stability ~35–45 %, Style ~20–30 %, Speaker boost activado.

**Guárdalo como** `death-valley-egg/voice.mp3` (en el repositorio) y avísame. Yo hago el resto:
1. `python3 tools/voice.py ../death-valley-egg/voice.mp3 ../death-valley-egg/voice_env.js` (mueve la boca de Mauricio con tu voz y da los tiempos exactos de cada frase).
2. Ajusto los tiempos de las letras y de los cortes a tu audio.
3. Renderizo el MP4 final con voz + efectos.
