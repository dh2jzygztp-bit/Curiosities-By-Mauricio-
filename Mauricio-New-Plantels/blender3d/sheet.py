#!/usr/bin/env python3
"""The sheet of Mauricio's faces in 3D (docs/sheet_expr_3d.jpg).

    python3 sheet.py DIR --part 0/2 & python3 sheet.py DIR --part 1/2 & wait     # draws every face of ../faces.js in DIR (4 min)
    python3 sheet.py DIR --only sleep,confused                                  # only those
    python3 sheet.py DIR --join ../docs/sheet_expr_3d.jpg                       # puts them together, with their names
"""
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); a = sys.argv[1:]; opt = lambda k, d=None: a[a.index(k)+1] if k in a else d; D = a[0]; os.makedirs(D, exist_ok=True)
NAMES = {'scream': 'Grito', 'shock': 'Shock', 'wow': 'Asombro', 'laugh': 'Risa', 'happy': 'Feliz', 'talk': 'Hablando', 'neutral': 'Normal', 'calm': 'Tranquilo', 'sad': 'Triste', 'cry': 'Llanto', 'angry': 'Molesto', 'rage': 'Furia', 'evil': 'Malvado', 'smug': 'Presumido', 'wink': 'Guiño', 'love': 'Enamorado',
         'starstruck': 'Fascinado', 'think': 'Pensando', 'confused': 'Confundido', 'huh': '¿Ah?', 'suspicious': 'Sospecha', 'determined': 'Decidido', 'innocent': 'Inocente', 'oops': 'Ups', 'nervous': 'Nervioso', 'pain': 'Dolor', 'disgust': 'Asco', 'dizzy': 'Mareado', 'dead': 'Muerto', 'tired': 'Cansado', 'sleep': 'Dormido', 'deadpan': 'Sin gracia'}
TURN = {'laugh': -14, 'smug': 14, 'think': -16, 'suspicious': 16, 'wink': 14, 'huh': -18, 'innocent': -16, 'nervous': 14, 'pain': 14, 'confused': 10, 'happy': -10}
NOD = {'sad': 6, 'evil': 9, 'rage': 4, 'innocent': -4}; TILT = {'laugh': -6, 'confused': -8, 'huh': 8, 'sleep': 10, 'dizzy': 7, 'dead': 8, 'wink': 5}; SHIFT = {'sleep': -.30, 'confused': .16}   # to leave room for the letters

if '--join' in a:
    from PIL import Image, ImageDraw, ImageFont
    f = ImageFont.truetype(os.path.join(HERE, '..', 'fonts', 'Baloo2-ExtraBold.ttf'), 46); g, w, h, b = 10, 440, 456, 64; S = Image.new('RGB', (4*w+5*g, 8*(h+b)+9*g), '#241A14'); d = ImageDraw.Draw(S)
    for i, (e, t) in enumerate(NAMES.items()): x, y = g+(i % 4)*(w+g), g+(i//4)*(h+b+g); S.paste(Image.open(os.path.join(D, e+'.png')).convert('RGB').resize((w, 493), Image.LANCZOS).crop((0, 0, w, h)), (x, y)); d.rectangle((x, y+h, x+w-1, y+h+b-1), fill='#FFFFFF'); d.text((x+w/2, y+h+b/2-2), t, font=f, fill='#17120F', anchor='mm')
    S.save(opt('--join'), quality=88); print(S.size); sys.exit()

from mau3d import *
i, n = map(int, opt('--part', '0/1').split('/')); pick = opt('--only'); pick = pick.split(',') if pick else list(NAMES); W = int(opt('--width', '440'))
S = reset('CYCLES', W, round(W*1.12), int(opt('--spp', '16'))); S.render.threads_mode = 'FIXED'; S.render.threads = max(1, 4//n); world('#E4ECFF', .75); bg = cyc('#F2B632', 5, -1); m = Mau(body=False)
light('key', (-4.5, -6, 9.5), (0, 0, 4.9), 640, 3.2, '#FFF3E0'); light('fill', (6, -5, 5), (0, 0, 4.8), 120, 5, '#CFE0FF'); light('rim', (3.5, 4.0, 8.5), (0, 0, 5.2), 420, 2.2); light('rim2', (-4, 4, 6), (0, 0, 5.1), 160, 2, '#FFE2B8'); light('wall', (0, -3, 16), (0, 5, 5), 1500, 9)
only([bpy.data.objects['wall']], [o for o in bpy.data.objects if o.name.startswith('mau')]); only([bpy.data.objects[k] for k in ('key', 'fill', 'rim', 'rim2')], [bg]); camera((0, -13, 5.24), (.05, 0, 5.24), 101)
for e in pick[i::n]: m.neck.location = (SHIFT.get(e, 0), 0, 3.95); m.pose(e, turn=TURN.get(e, 0), nod=NOD.get(e, 0), tilt=TILT.get(e, 0)); print(e, '%.1f s' % render(os.path.join(D, e+'.png')), flush=True)
