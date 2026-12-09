# Guion ElevenLabs — "You Are Warren Buffett" (3D) v2

Voz: **Adam – Radio Announcer** · Modelo: **v4** · Stability **74** · Similarity **85** (igual que la tortuga v2) · duración meta **46–52 s**: si sale más larga, sube un poco la velocidad.

Arco de la voz: intriga en el gancho → nostalgia de niño → orgullo → asombro con los billones → secreto en voz baja → seco y gracioso en "Nope." → cálido al regalar su fortuna → triste en su muerte → reflexivo al final.

Pausas: solo **una** `[pause]`, tras "Nope." (el plano oscuro y rojo con el golpe, como "Wrong." en la tortuga). En el resto del texto no hay pausas: entre frases no debe haber silencios de más de 0,25 s.

Los números van escritos en letras para que no los lea mal ("nineteen thirty", no "one thousand nine hundred thirty"). Las etiquetas no se leen en voz alta y no cambian los subtítulos.

```
[intrigued] Ninety-nine percent of your wealth comes after you turn fifty. [confident] You are Warren Buffett. [nostalgic] It's nineteen thirty. You're born in Omaha, Nebraska. [excited] At eleven, you buy your first stock. [playful] You deliver newspapers and save every dollar. [dramatic] In nineteen sixty-five you buy a dying textile mill: Berkshire Hathaway. [amazed] And it makes you billions. [mischievous] Your secret? [whispers] Patience. [confident] Buy great companies and hold forever. [curious] A mansion? [serious] Nope. [pause] [playful] The same house since nineteen fifty-eight. Breakfast? A three-dollar McDonald's. [hopeful] And you promise to give away almost everything. [serious] At the end of twenty twenty-five, you hand Berkshire to Greg Abel. [sad] In December twenty twenty-six, you pass away at ninety-six. [dramatic] The Oracle of Omaha. [amazed] Worth a hundred fifty-eight billion dollars. [thoughtful] Rich is a number. [curious] What will you be remembered for?
```

## Voz usada
Segunda toma de Adam – Radio Announcer (v4, Stability 50, Similarity 75; 50,6 s): `voice_raw.mp3`. Con las pausas recortadas a 0,22 s y 0,45 s tras "Nope." queda en 49,3 s (`voice.mp3`). La primera toma duraba 51,9 s y tenía más pausas largas.

## Cuando tengas otra voz
Guárdala como `buffett-3d/voice_raw.mp3` y avísame. Yo hago el resto:
1. Alineo las palabras con `tools/align.py`, recorto las pausas con `tools/tighten.py` y pongo los tiempos reales de cada frase en `REAL` (`video.js`). Los cortes y los subtítulos se mueven solos.
2. Compruebo lo medible: el subtítulo grande "Nope." empieza junto con la palabra, la pausa después de "Nope." dura ≈ 0,5 s, y ningún otro hueco pasa de 0,25 s.
3. Renderizo el MP4 final con voz, fondo de reloj y efectos, a −14 LUFS.
