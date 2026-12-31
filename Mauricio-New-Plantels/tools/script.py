#!/usr/bin/env python3
"""Check a script BEFORE recording the voice (rules: ../RETENCION.md, section 8).

    python3 tools/script.py ../VIDEO/narration.txt [--story N]
    python3 tools/script.py ../VIDEO/narration.txt --long        a long video (8 to 9 minutes) instead of a Short
    python3 tools/script.py ../VIDEO/narration.txt --seconds 46  the length the user asked for (within 1.5 s), at the voice speed we use since
                                                                 the haircut Short (177 words = 54.1 s, close to Zack D. Films)

--story N  the number of the last sentence in which something still happens (see the printed list). What comes after it is
           the "tail": the sentences that only explain.

The chain of questions (the user's rule, 29 Dec 2026: there is always a question, it gets its answer, and before that
answer the next question is already open). Write it in questions.txt, next to narration.txt, one question per line:

    1  3   What is blowing that bubble?        opened by sentence 1, answered by sentence 3

It cannot tell a good story from a bad one: it only catches what is easy to forget.
"""
import os, sys, re

args = [a for k, a in enumerate(sys.argv) if k and not a.startswith('--') and sys.argv[k-1] not in ('--story', '--seconds')]
story = int(sys.argv[sys.argv.index('--story') + 1]) if '--story' in sys.argv else None
want = float(sys.argv[sys.argv.index('--seconds') + 1]) if '--seconds' in sys.argv else None
raw = open(args[0]).read(); tags = re.findall(r'\[([^\]]+)\]', raw)
text = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', ' ', raw).replace('…', '... ')).strip()
S = [s for s in re.split(r'(?:(?<=[.?!])|(?<=[.?!]"))\s+(?="?[A-Z])', text) if s]
wc = lambda s: len([q for q in s.split() if re.search(r'\w', q)])
YOU = re.compile(r"\b(you|your|yours|yourself|you're|you've|you'll)\b", re.I)
LONG = '--long' in sys.argv; args = [a for a in args if a != '--long']
RATE = 3.1 if LONG else 3.27 if want else 3.47                                  # Shorts: the finished voices (170 words = 49 s). Long: the raw takes, with room to breathe
total = sum(map(wc, S)); sec = total/RATE
clock = lambda t: f'{int(t//60)}:{t%60:04.1f}' if LONG else f'{t:4.1f} s'
bad = 0
def say(ok, msg):
    global bad; bad += not ok; print(('OK      ' if ok else 'REVISAR ') + msg)
print(f'{total} palabras, unos {sec:.0f} s' + (f' ({int(sec//60)}:{sec%60:02.0f})' if LONG else '')); t = 0
for i, s in enumerate(S): print(f'{i+1:2d}  {clock(t/RATE)}  {s}'); t += wc(s)
print()
if LONG: say(480 <= sec <= 545, f'duración: {int(sec//60)}:{sec%60:02.0f} (de 8:00 a 9:00)')
elif want: say(abs(sec - want) <= 1.5, f'duración: {sec:.1f} s (se pidieron {want:g}: unas {want*RATE:.0f} palabras)')
else: say(sec <= 51.5, f'duración: {sec:.0f} s (hasta 51 s)')
first = S[0]; say(bool(YOU.search(first)), 'la primera frase habla del espectador (you / your)' + ('' if re.match(r"\W*you\b", first, re.I) else ': mejor todavía si empieza por "You…" y le pasa algo a él'))
say(wc(first) <= 14, f'la primera frase es corta: {wc(first)} palabras (hasta 14)')
last = re.sub(r'"[^"]*"', '', ' '.join(S[-2:])); say('?' not in last and not re.search(r'\b(comment|subscribe|follow|let me know|would you)\b', last, re.I), 'el final no pregunta ni pide nada (la pregunta va en el comentario fijado)')
long = [i + 1 for i, s in enumerate(S) if wc(s) > 22]; say(not long, 'ninguna frase pasa de 22 palabras' + (f': partir la {", ".join(map(str, long))}' if long else ''))
calm = sum(q in ('serious', 'calm') for q in tags); say(calm*4 <= max(1, len(tags)), f'como mucho 1 de cada 4 frases con [serious] o [calm]: {calm} de {len(tags)}')
if LONG:                                                      # where a long video goes flat: too many sentences in a row that are not about the viewer
    run = best = 0; at = 0
    for i, s in enumerate(S):
        run = 0 if YOU.search(s) else run + 1
        if run > best: best, at = run, i
    say(best <= 14, f'el tramo más largo sin hablar de "you": {best} frases, de la {at - best + 2} a la {at + 1} (hasta 14)')

# the chain of questions: the viewer must never have everything answered before the end
path = os.path.join(os.path.dirname(os.path.abspath(args[0])), 'questions.txt'); n = len(S)
start = [sum(map(wc, S[:i]))/RATE for i in range(n + 1)]       # when each sentence starts
if not os.path.exists(path): say(False, 'falta questions.txt al lado del guion: qué frase abre cada pregunta y cuál la responde')
else:
    lines = [l.split(None, 2) for l in open(path) if l.strip() and not l.lstrip().startswith('#')]
    Q = sorted((int(a), int(b), q.strip()) for a, b, q in lines)
    print(f'\nPreguntas: {len(Q)} (█ abierta, ✓ respondida)')
    for a, b, q in Q: print(f'  {a:2d} → {b:2d}  ' + ''.join('✓' if i == b else '█' if a <= i < b else '·' for i in range(1, n + 1)) + f'  {q}')
    print()
    wrong = [q for a, b, q in Q if not 1 <= a < b <= n]; say(not wrong, 'cada pregunta se abre y se responde más adelante' + (f': revisar {"; ".join(wrong)}' if wrong else ''))
    say(Q[0][0] == 1, 'la primera se abre en la primera frase')
    end = max(b for _, b, _ in Q)
    alone = [f'la frase {b} responde "{q}" y no deja otra abierta' for a, b, q in Q if b != end and not any(x < b < y for x, y, _ in Q)]
    say(not alone, 'antes de responder una, la siguiente ya está abierta' + (': ' + '; '.join(alone) if alone else ''))
    say(end >= n - 1, f'la última se responde al final: frase {end} de {n}')
    opens = sorted({a for a, _, _ in Q}) + [end]; gap, at = max((start[y - 1] - start[x - 1], x) for x, y in zip(opens, opens[1:])); most = 60 if LONG else 12
    say(gap <= most, f'lo más que tarda en abrirse otra: {gap:.0f} s, desde la frase {at} (hasta {most} s)')
if story: tail = 1 - sum(map(wc, S[:story]))/total; say(tail <= .28, f'lo que queda después de la historia: {100*tail:.0f} % (hasta 28 %)')
print(f'\nFrases con "you": {sum(bool(YOU.search(s)) for s in S)} de {len(S)}. A mano: ¿el fotograma 0 enseña lo que sale mal? ¿Lo ha vivido el espectador? ¿Se puede actuar cada frase?')
print('Guion OK.' if not bad else f'{bad} por revisar.')
