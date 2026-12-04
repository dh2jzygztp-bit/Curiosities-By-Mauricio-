"""Acopla la voz de ElevenLabs con Mauricio (bocas + expresiones + subtitulos).

Uso:
  python3 tools/voice_sync.py voice.mp3 voz_en.txt

Genera:
  voice_env.js   -> window.VOICE_ENV  (apertura de boca 0..1 por frame a 30 fps; la lee
                    narrator() / toon(...{talk:k}) igual que en el short de Arkhipov)
  timeline.js    -> window.CAP_SRC (subtitulos), window.NARR (expresion de Mauricio por frase)
                    y window.SEGMENTS (inicio/fin real de cada frase, para cortar escenas)
  timeline.json  -> lo mismo, para tools/carols.py (musica y efectos en los tiempos reales)

Como funciona: el guion se parte en frases por sus etiquetas de emocion ([pause] no es frase).
En el audio se buscan los silencios; los N-1 silencios mas largos (en orden) son las fronteras
entre las N frases. Asi cada frase hereda su emocion -> expresion de toon.js automaticamente.
"""
import json, re, subprocess, sys
import numpy as np

FPS, SR = 30, 16000
# etiqueta ElevenLabs -> preset EXPR de toon.js
TAG2EXPR = {
    'surprised': 'wow', 'dramatic': 'determined', 'serious': 'calm', 'calm': 'calm',
    'curious': 'think', 'warm': 'happy', 'hopeful': 'relief', 'tense': 'uhoh',
    'happy': 'haha', 'excited': 'blown', 'sad': 'sad', 'upbeat': 'happy',
}
NUM_ES = {'mil novecientos catorce': '1914', 'cien': '100', 'tres a dos': '3-2', 'cuatro': '4'}
NUM_EN = {'nineteen fourteen': '1914', 'a hundred': '100', 'three to two': '3-2', 'four': '4'}


def load_audio(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).astype(np.float64)


def envelope(x):
    hop = SR // FPS
    n = len(x) // hop
    rms = np.sqrt(np.mean(x[:n * hop].reshape(n, hop) ** 2, axis=1))
    ref = np.percentile(rms[rms > 1e-4], 92) if np.any(rms > 1e-4) else 1.0
    e = np.clip(rms / ref, 0, 1)
    e[e < 0.12] = 0                                   # boca cerrada en silencios
    e = np.sqrt(e)                                    # vocales mas abiertas, consonantes visibles
    e = np.convolve(e, [0.25, 0.5, 0.25], mode='same')  # sin parpadeo de la boca
    return np.round(e / (e.max() + 1e-9), 3), rms


def segments_from_script(path):
    txt = open(path, encoding='utf-8').read()
    segs = []
    for m in re.finditer(r'\[([A-Za-z ]+)\]\s*([^\[]*)', txt):
        tag, line = m.group(1).strip().lower(), ' '.join(m.group(2).split())
        if tag != 'pause' and line:
            segs.append({'tag': tag, 'text': line, 'expr': TAG2EXPR.get(tag, 'talk')})
    return segs


def gaps(rms, thr_ratio=0.08, min_len=0.18):
    voiced = rms > thr_ratio * np.percentile(rms, 92)
    idx = np.flatnonzero(voiced)
    if not len(idx):
        sys.exit('audio sin voz')
    first, last = idx[0] / FPS, (idx[-1] + 1) / FPS
    out, i = [], idx[0]
    while i <= idx[-1]:
        if not voiced[i]:
            j = i
            while j <= idx[-1] and not voiced[j]:
                j += 1
            if (j - i) / FPS >= min_len:
                out.append((i / FPS, j / FPS))
            i = j
        else:
            i += 1
    return first, last, out


def caption(text, nums):
    """Texto para subtitulo: numeros en cifras, con la forma hablada para el reparto de tiempos."""
    for words, digits in nums.items():
        text = re.sub(r'\b' + words + r'\b', digits + '|' + words.replace(' ', ''), text, flags=re.I)
    return text


def norm(w):
    return re.sub(r"[^a-z0-9áéíóúñ']", '', w.lower())


def whisper_words(audio_path, lang):
    """Palabras con tiempos (faster-whisper). Devuelve None si no esta instalado."""
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return None
    a = load_audio(audio_path).astype(np.float32)
    m = WhisperModel('small.en' if lang == 'en' else 'small', device='cpu', compute_type='int8')
    segs, _ = m.transcribe(a, word_timestamps=True, beam_size=5, language=lang)
    return [[w.start, w.end, w.word.strip()] for s in segs for w in s.words]


def align(segs, ww, gaps_):
    """Alinea las palabras del guion con las de whisper; numeros y diferencias se interpolan."""
    import difflib
    toks = [(k, w) for k, s in enumerate(segs) for w in s['text'].split()]
    a = [norm(w) for _, w in toks]
    b = [norm(w[2]) for w in ww]
    t = [None] * len(toks)
    for blk in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
        for i in range(blk.size):
            t[blk.a + i] = [ww[blk.b + i][0], ww[blk.b + i][1]]
    known = [i for i, v in enumerate(t) if v]
    for i in range(len(t)):
        if t[i] is None:
            p = max([j for j in known if j < i], default=None)
            n = min([j for j in known if j > i], default=None)
            s0 = t[p][1] if p is not None else 0.0
            e0 = t[n][0] if n is not None else s0 + 0.4
            run = [j for j in range(len(t)) if (p is None or j > p) and (n is None or j < n)]
            k = run.index(i)
            d = (e0 - s0) / len(run)
            t[i] = [s0 + k * d, s0 + (k + 1) * d]
    # whisper a veces arranca la palabra antes de tiempo: si cae dentro de un silencio, se ajusta a su final
    for v in t:
        for g0, g1 in gaps_:
            if g0 - 0.05 <= v[0] < g1:
                v[0] = min(g1, v[1] - 0.08)
            elif v[0] < g1 < v[1] and g1 - max(v[0], g0) > 0.5 * (v[1] - v[0]):
                v[0] = g1
    for i, v in enumerate(t):   # palabras de duracion cero: se les da tiempo desde la anterior
        if v[1] - v[0] < 0.05:
            v[0] = max(t[i - 1][1] if i else 0.0, v[0] - 0.3)
    words = [[round(v[0], 2), round(v[1], 2), w, k] for (k, w), v in zip(toks, t)]
    for k, s in enumerate(segs):
        ws = [w for w in words if w[3] == k]
        s['s'], s['e'] = ws[0][0], ws[-1][1]
    return words


def main():
    audio, script = sys.argv[1], sys.argv[2]
    x = load_audio(audio)
    env, rms = envelope(x)
    segs = segments_from_script(script)
    first, last, gs = gaps(rms)
    lang = 'es' if re.search(r'[áéíóúñ¿¡]', open(script, encoding='utf-8').read()) else 'en'
    ww = whisper_words(audio, lang)
    words = align(segs, ww, gaps(rms, min_len=0.1)[2]) if ww else None
    need = len(segs) - 1
    if len(gs) < need:
        print(f'AVISO: {len(gs)} silencios para {len(segs)} frases; revisa el audio o une frases.')
    cut = sorted(sorted(gs, key=lambda g: g[1] - g[0], reverse=True)[:need])
    bounds = [first] + [v for g in cut for v in g] + [last]
    nums = NUM_ES if re.search(r'[áéíóúñ¿¡]', open(script, encoding='utf-8').read()) else NUM_EN
    for k, s in enumerate(segs):
        if not words:
            s['s'], s['e'] = round(bounds[2 * k], 2), round(bounds[2 * k + 1], 2)
        s['cap'] = caption(s['text'], nums)
    with open('voice_env.js', 'w') as f:
        f.write('window.VOICE_ENV=' + json.dumps(env.tolist()) + ';')
    cap = [[s['s'], s['e'], s['cap']] for s in segs]
    narr = [[max(0, round(s['s'] - 0.15, 2)), s['expr']] for s in segs]
    with open('timeline.js', 'w', encoding='utf-8') as f:
        f.write('window.CAP_SRC=' + json.dumps(cap, ensure_ascii=False) + ';\n')
        f.write('window.NARR=' + json.dumps(narr) + ';\n')
        f.write('window.SEGMENTS=' + json.dumps(segs, ensure_ascii=False) + ';\n')
        f.write('window.WORDS=' + json.dumps(words, ensure_ascii=False) + ';\n')
        f.write(f'window.TOTAL={round(len(x) / SR + 0.8, 2)};\n')
    json.dump({'total': round(len(x) / SR, 2), 'segments': segs, 'words': words}, open('timeline.json', 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    for k, s in enumerate(segs):
        print(f"{k:2d} {s['s']:6.2f}-{s['e']:6.2f} [{s['tag']:>9}] {s['expr']:<10} {s['text'][:60]}")
    print(f'duracion voz: {len(x) / SR:.2f}s  -> voice_env.js, timeline.js, timeline.json')


if __name__ == '__main__':
    main()
