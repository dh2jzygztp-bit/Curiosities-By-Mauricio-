# Sansón y los filisteos — short de 60 s (Curiosities By Mauricio)

- `guion_elevenlabs.txt` — guion listo para pegar en ElevenLabs (181 palabras ≈ 60 s).
- Plantilla general: [`../_archive/PLANTILLA_SHORT_MAURICIO.md`](../_archive/PLANTILLA_SHORT_MAURICIO.md) (old template, archived).

## Guion por planos (vertical 1080×1920, 2D en mundo 3D)

| # | ≈ Tiempo | Voz | Plano (parallax 2.5D) | Mauricio |
|---|---|---|---|---|
| 1 | 0–5 s | [curious] ¿Sabías que un hombre venció a mil soldados… [mischievously] …un corte de pelo. | Desierto nocturno; una quijada gira en primer plano, tijeras hacen *snip* con un mechón cayendo. Título "MIL VS UNO". | Pantalla completa, `wow` → `trust`, puntero |
| 2 | 5–12 s | [calm] Hace tres mil años… Ahí estaba su fuerza. | Mapa de Israel con soldados filisteos (cascos de plumas) marchando; bebé Sansón y pelo creciendo en timelapse. | Círculo de narrador, `talk` con libro |
| 3 | 12–17 s | [impressed] Despedazó a un león… | Viñedo, león saltando, Sansón lo sujeta — polvo dorado. | `wow` |
| 4 | 17–22 s | Y cuando lo rodearon… [whispers] y cayeron mil hombres. | Plano cenital: anillo de soldados; la cámara empuja; caen como fichas de dominó. Contador "1000". | `uhoh` |
| 5 | 22–28 s | [suspicious] …Dalila. Cada jefe filisteo… | Tienda iluminada con velas; cinco jefes en sombra dejan sacos de plata. Texto "1100 × 5". | `think` |
| 6 | 28–33 s | [playful] Tres veces… [sighs] A la cuarta… | Tres viñetas rápidas (cuerdas nuevas, sogas, telar) que se rompen; la cuarta, Sansón susurra al oído. | `trust` → `ohno` |
| 7 | 33–38 s | [sad] Mientras dormía… en Gaza. | Tijeras, mechones cayendo en cámara lenta; fundido a la cárcel: rueda de molino, cadenas, luz azul. | `sad` |
| 8 | 38–41 s | [mysterious] Pero el cabello… volvió a crecer. | Primer plano del pelo creciendo; un rayo de luz entra por la ventana. Golpe de sonido. | `uhoh` → `determined` |
| 9 | 41–46 s | [serious] En la fiesta de su dios… | Templo enorme con multitud en el techo (capas de parallax), Sansón pequeño entre las dos columnas. | `determined` |
| 10 | 46–49 s | [whispers] …tocó las dos columnas… [shouting] ¡y empujó…! | Manos en las columnas, temblor de cámara, grietas. Corte seco. | `blown` |
| 11 | 49–55 s | [solemn] El templo se derrumbó… | Derrumbe en cámara lenta con polvo; silencio; polvo asentándose. | `calm` |
| 12 | 55–60 s | [curious] Ahora dime tú… | Mauricio a pantalla completa; a cada lado un icono: ✂️ "EL CABELLO" vs 💔 "LA CONFIANZA". | `huh` → `trust`, puntero |

Personajes nuevos a añadir en `toon.js` siguiendo las reglas de la hoja de modelo (contorno 4–5 px, cabeza ≈ 1/3): `sanson` (pelo largo con siete trenzas, túnica marrón), `dalila` (velo morado), `filisteo` (casco de plumas, armadura de bronce).

## Pasos para producir

```bash
cp ../arkhipov-short/{toon.js,build.sh} . && cp -r ../arkhipov-short/{tools,fonts} .
```

```bash
python3 tools/lipsync.py voice.mp3 voice_env.js --phrases out/phrases.json
```

Luego sigue la sección 5 de la plantilla (tiempos de `CAP_SRC`, `SCENES`, `NARR`).
