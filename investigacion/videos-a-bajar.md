# 8 videos elegidos para estudiar (Ricks Clips)

Elegidos de la lista real de vistas (`datos/ricksclips_shorts.txt`). Mezclo temas distintos para ver qué se repite.

| # | ID | Vistas | Título |
|---|----|--------|--------|
| 1 | VS1Z_Q-Klt8 | 36 M | The Ancient Jar That Warned an Empire |
| 2 | 7xS87iActkU | 33 M | Why Perfect Railroads Don't Work |
| 3 | 0m6G8pDtzNs | 19 M | The Job Nobody Wants in Japan |
| 4 | Mz72MuPgnGY | 17 M | Why Sailors Carried Storm Oil |
| 5 | eQR3pgMiUF0 | 16 M | The Window That Breaks Japan's Gambling Law |
| 6 | PL-Yro2meY4 | 16 M | Your Brain's Secret Idea Zone |
| 7 | R-mWVMM-LAs | 1,8 M | Why Samurai Feared The Flying Thunder (contraste: mucho menos) |
| 8 | fRiuArwaa5E | 159 mil | The Spike Effect (contraste: reciente, pocas vistas) |

## Cómo bajarlos en tu computadora (copia y pega)
```bash
pip install yt-dlp
yt-dlp -f "bv*[height<=720]+ba/b[height<=720]" --merge-output-format mp4 -o "%(id)s.mp4" \
  https://www.youtube.com/watch?v=VS1Z_Q-Klt8 https://www.youtube.com/watch?v=7xS87iActkU \
  https://www.youtube.com/watch?v=0m6G8pDtzNs https://www.youtube.com/watch?v=Mz72MuPgnGY \
  https://www.youtube.com/watch?v=eQR3pgMiUF0 https://www.youtube.com/watch?v=PL-Yro2meY4 \
  https://www.youtube.com/watch?v=R-mWVMM-LAs https://www.youtube.com/watch?v=fRiuArwaa5E
```
Luego súbelos a `investigacion/videos/` del repositorio (commit y push a la rama `claude/dreamy-allen-4lyjt9`).
