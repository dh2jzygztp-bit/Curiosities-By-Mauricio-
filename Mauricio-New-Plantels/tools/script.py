#!/usr/bin/env python3
"""Check a script BEFORE recording the voice (rules: ../RETENCION.md, section 8).

    python3 tools/script.py ../VIDEO/narration.txt [--story N]

--story N  the number of the last sentence in which something still happens (see the printed list). What comes after it is
           the "tail": the sentences that only explain.
It cannot tell a good story from a bad one: it only catches what is easy to forget.
"""
import sys, re

args = [a for k, a in enumerate(sys.argv) if k and not a.startswith('--') and sys.argv[k-1] != '--story']
story = int(sys.argv[sys.argv.index('--story') + 1]) if '--story' in sys.argv else None
raw = open(args[0]).read(); tags = re.findall(r'\[([^\]]+)\]', raw)
text = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', ' ', raw).replace('…', '... ')).strip()
S = [s for s in re.split(r'(?<=[.?!])\s+(?=[A-Z])', text) if s]
wc = lambda s: len([q for q in s.split() if re.search(r'\w', q)])
YOU = re.compile(r"\b(you|your|yours|yourself|you're|you've|you'll)\b", re.I)
total = sum(map(wc, S)); sec = total/3.47                      # the pace of the finished voices (170 words = 49 s)
bad = 0
def say(ok, msg):
    global bad; bad += not ok; print(('OK      ' if ok else 'REVISAR ') + msg)
print(f'{total} palabras, unos {sec:.0f} s'); t = 0
for i, s in enumerate(S): print(f'{i+1:2d}  {t/3.47:4.1f} s  {s}'); t += wc(s)
print()
say(sec <= 51.5, f'duración: {sec:.0f} s (hasta 51 s)')
first = S[0]; say(bool(YOU.search(first)), 'la primera frase habla del espectador (you / your)' + ('' if re.match(r"\W*you\b", first, re.I) else ': mejor todavía si empieza por "You…" y le pasa algo a él'))
say(wc(first) <= 14, f'la primera frase es corta: {wc(first)} palabras (hasta 14)')
last = ' '.join(S[-2:]); say('?' not in last and not re.search(r'\b(comment|subscribe|follow|let me know|would you)\b', last, re.I), 'el final no pregunta ni pide nada (la pregunta va en el comentario fijado)')
long = [i + 1 for i, s in enumerate(S) if wc(s) > 22]; say(not long, 'ninguna frase pasa de 22 palabras' + (f': partir la {", ".join(map(str, long))}' if long else ''))
calm = sum(q in ('serious', 'calm') for q in tags); say(calm*4 <= max(1, len(tags)), f'como mucho 1 de cada 4 frases con [serious] o [calm]: {calm} de {len(tags)}')
if story: tail = 1 - sum(map(wc, S[:story]))/total; say(tail <= .28, f'lo que queda después de la historia: {100*tail:.0f} % (hasta 28 %)')
print(f'\nFrases con "you": {sum(bool(YOU.search(s)) for s in S)} de {len(S)}. A mano: ¿el fotograma 0 enseña lo que sale mal? ¿Lo ha vivido el espectador? ¿Se puede actuar cada frase?')
print('Guion OK.' if not bad else f'{bad} por revisar.')
