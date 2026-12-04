"""Builds video.js for "The Hand That Wrote on the Wall" from the voice timings.

    python3 make_video.py        (from this folder)  ->  video.js

Every time below is in seconds of the voiceover (voice.mp3). Each shot gives its absolute start
`at`; times inside a shot (beats, hits, stampAt, ...) are written absolute too with A(...) and turned
into shot-relative times here, so a shot can be moved without re-doing its maths.
words.json holds the word-by-word timings of the voice (start, end, word).
"""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))
WORDS = json.load(open(os.path.join(HERE, 'words.json')))
TOTAL = 69.25


class A(float):
    """An absolute time inside a shot; converted to shot-relative time."""


def rel(v, at):
    if isinstance(v, A): return round(float(v) - at, 2)
    if isinstance(v, list): return [rel(x, at) for x in v]
    if isinstance(v, tuple): return [rel(x, at) for x in v]
    if isinstance(v, dict): return {k: rel(x, at) for k, x in v.items()}
    return v


# ---------------------------------------------------------------- captions (exact word timings)
def cap(i, j, txt):
    s, e = WORDS[i][0], WORDS[j][1]
    if WORDS[i][1] - WORDS[i][0] < 0.05: s = min(s, WORDS[i][1] - 0.35)
    return [round(s, 2), round(e, 2), txt]

CAPTIONS = [
    cap(0, 3, 'In the middle of'), cap(4, 6, "a *king's party*..."),
    cap(7, 9, 'a *hand* appeared.'),
    cap(10, 11, 'No *arm*.'), cap(12, 13, 'No *body*.'),
    cap(14, 16, 'Just *fingers* writing'), cap(17, 19, 'on the *wall*.'),
    cap(20, 24, 'And experts said this king...'), cap(25, 26, '*never* existed.'),
    cap(27, 27, '*Babylon*,'), cap(28, 29, '*539|fivehundredthirtynine* *BC*.'),
    cap(30, 32, "King *Belshazzar's* feast:"), cap(33, 34, '*1,000|onethousand* guests.'),
    cap(35, 40, 'They drink from the *gold cups*'), cap(41, 43, "of *God's temple*."),
    cap(44, 46, 'Then... the *fingers*.'), cap(47, 50, 'His *knees* knock together.'),
    cap(55, 60, 'Only *one man* can read it:'), cap(61, 61, '*Daniel*.'),
    cap(62, 67, '"You were weighed on the *scales*'), cap(68, 70, 'and found *wanting*.'),
    cap(71, 75, 'Your kingdom goes to the'), cap(76, 78, '*Medes and Persians*."'),
    cap(79, 81, 'That same *night*...'), cap(82, 84, 'Belshazzar was *killed*.'),
    cap(85, 88, "But here's the *twist*."),
    cap(89, 91, 'Outside the *Bible*,'), cap(92, 95, 'his name was *nowhere*.'),
    cap(96, 97, 'Critics said:'), cap(98, 99, '*made up*.'),
    cap(100, 102, 'Then, in *1854|eighteenfiftyfour*,'), cap(103, 107, '*clay cylinders* from *Ur* said:'),
    cap(108, 111, '"Belshazzar, my *eldest son*."'), cap(112, 115, 'Son of King *Nabonidus*!'),
    cap(116, 121, 'His father was away in *Arabia*.'), cap(122, 125, 'Belshazzar *ruled* for him.'),
    cap(126, 130, "That's why Daniel was offered"), cap(131, 132, '*third* ruler...'),
    cap(133, 136, 'Belshazzar was only *second*.'),
    cap(137, 140, 'Now you tell me:'), cap(141, 145, 'if a *hand* wrote one'), cap(146, 149, 'sentence about *YOUR* life...'), cap(150, 153, 'what would it *say*?'),
]

# ---------------------------------------------------------------- shots
PURPLE = {'type': 'sunburst', 'a': '#9B5DE5', 'b': '#7B2CBF', 'spin': .6}
RED = {'type': 'sunburst', 'a': '#FF6B6B', 'b': '#E03131', 'spin': .8}
GOLD = {'type': 'sunburst', 'a': '#FFD43B', 'b': '#FAB005', 'spin': .5}
BLUE = {'type': 'sunburst', 'a': '#7BD3F7', 'b': '#4DABF7', 'spin': .3}

guests_left = [
    {'who': 'noble2', 'x': 120, 'y': 1690, 's': 1.0, 'expr': 'merry', 'armR': 'up', 'hold': 'cup', 'bob': 8},
    {'who': 'lady1', 'x': 330, 'y': 1720, 's': .98, 'expr': 'haha', 'armL': 'wave', 'bob': 6, 'bobSpeed': 6},
]
guests_right = [
    {'who': 'noble1', 'x': 820, 'y': 1720, 's': 1.0, 'expr': 'haha', 'armL': 'up', 'holdL': True, 'hold': 'cup', 'bob': 7, 'flip': True},
    {'who': 'lady2', 'x': 1010, 'y': 1690, 's': .95, 'expr': 'merry', 'bob': 6, 'bobSpeed': 5.5, 'flip': True},
]
table = {'icon': 'table', 'x': 540, 'y': 1590, 's': 1.05}

S = []
def shot(start, /, **k): S.append((start, k))

# 1. HOOK: the feast in full swing, camera drifts up toward the blank plaster
shot(0.00, tpl='scene', bg={'type': 'palace', 'crowd': True}, push=0,
     cam=[[0, 1.12, 0, 150], [1.55, 1.12, 0, 110], [2.35, 1.3, 0, -330]],
     cast=guests_left + [{'who': 'belshazzar', 'x': 570, 'y': 1760, 's': 1.22, 'expr': 'merry', 'armR': 'up', 'hold': 'cup', 'bob': 5}] + guests_right,
     props=[table, {'icon': 'aura', 'x': 560, 'y': 560, 's': 1, 'at': A(1.75), 'back': True}], narr='suspicious', narrBeats=[[0, 'happy'], [A(1.5), 'suspicious'], [A(2.0), 'nervous']], capY=1250)
# 2. the hand appears
shot(2.40, tpl='scene', bg={'type': 'plaster'}, hits=[A(2.66)], flash=[A(2.62)], push=0,
     cam=[[0, 1.25, 0, -60], [1.4, 1.0, 0, 0]],
     props=[{'icon': 'ghosthand', 'x': 520, 'y': 820, 's': 2.3, 'at': A(2.55), 'sfx': 'whoosh', 'bob': 18}],
     narr='shock', capY=1330)
# 3-4. reaction punches
shot(3.90, tpl='react', **{'in': 'flash'}, expr='shock', word='NO ARM?!', bg=PURPLE, capY=1600)
shot(4.95, tpl='react', expr='scream', word='NO BODY?!', bg=RED, headY=950, capY=1600, beats=[[0, 'scream', 'cheeks']])
# 5. the fingers write MENE, camera follows the hand
shot(6.05, tpl='scene', **{'in': 'zoom'}, bg={'type': 'plaster'}, push=0,
     cam=[[0, 1.45, -390, -40], [A(6.4), 1.45, -390, -40], [A(8.3), 1.45, 190, -40], [A(8.34), 1.0, 0, 0, 0, 'snap']],
     props=[{'write': 'MENE', 'x': 500, 'y': 900, 'size': 250, 'at': A(6.08), 'writeAt': A(6.4), 'dur': 1.9, 'ls': 10}],
     narr='wow', narrBeats=[[0, 'wow'], [A(8.34), 'shock']], capY=1330)
# 6. "experts said this king never existed"
shot(8.95, tpl='think', **{'in': 'whip'}, icon='crown', text='KING BELSHAZZAR?', cross=A(10.56) - 8.95,
     beats=[[0, 'think', 'chin'], [A(10.56), 'suspicious', 'chin'], [A(11.3), 'deadpan', 'facepalm']], capY=1730)
# 7. Babylon, 539 BC
shot(12.30, tpl='title', **{'in': 'zoom'}, bg={'type': 'cityNight'}, lines=['BABYLON', '539 BC'], at=.25, stagger=1.0,
     beats=[[0, 'wow', 'cheeks'], [A(13.4), 'starstruck', 'pointUp']], capY=1230)
# 8. King Belshazzar's feast: one thousand guests (close on the king, then the camera pulls out)
shot(15.55, tpl='scene', **{'in': 'slide'}, bg={'type': 'palace', 'crowd': True}, push=0,
     cam=[[0, 1.5, 30, 120], [A(17.3), 1.5, 30, 120], [A(17.95), 1.0, 0, 60]],
     cast=guests_left + [{'who': 'belshazzar', 'x': 570, 'y': 1760, 's': 1.22, 'expr': 'proud', 'armR': 'up', 'hold': 'cup',
                          'beats': [[0, 'proud', 'down', 'up'], [A(16.7), 'merry', 'wave', 'up']]}] + guests_right,
     props=[table], name="KING BELSHAZZAR", nameAt=.3, word='1,000 GUESTS!', wordAt=A(17.48) - 15.55, wordY=330,
     narr='happy', narrBeats=[[0, 'happy'], [A(17.5), 'starstruck']], capY=1460)
# 9. he drinks from the temple's gold cups (close-up)
shot(19.00, tpl='scene', bg={'type': 'palace', 'lamps': True}, push=.1,
     cam=[[0, 1.0, 0, 0], [1.6, 1.08, 0, -40]],
     cast=[{'who': 'belshazzar', 'x': 540, 'y': 2110, 's': 2.45, 'expr': 'merry', 'hold': 'cup', 'holdS': .5, 'armsFront': True,
            'beats': [[0, 'merry', 'down', 'chin'], [A(20.05), 'haha', 'down', [1.05, -1.55]]]}],
     narr='angry', narrBeats=[[0, 'suspicious'], [A(21.0), 'angry']], capY=1560)
# 10. the cups were taken from Jerusalem
shot(20.75, tpl='map', **{'in': 'whip'}, bg={'type': 'mideast'}, waves=False, lands=False, title='STOLEN FROM JERUSALEM', titleY=250,
     pins=[[260, 760, 'JERUSALEM'], [660, 930, 'BABYLON', '#FFB01F']], pinAt=.05, route=[[260, 700], [430, 560], [640, 860]], routeAt=.2, routeDur=1.0,
     traveler='cup', travelerScale=.45, beats=[[0, 'talk', 'pointUp'], [A(21.1), 'angry', 'fists']], capY=1260)
# 11. then the fingers again: the hall freezes
shot(22.25, tpl='scene', **{'in': 'flash'}, bg={'type': 'palace', 'writing': ['MENE'], 'py': 470, 'dark': .25, 'fear': True}, push=0,
     cam=[[0, 1.3, 0, 330], [1.2, 1.15, 0, -120]],
     cast=[{'who': 'noble2', 'x': 150, 'y': 1760, 's': 1.05, 'expr': 'terror', 'look': [0, -1], 'shake': 3, 'armL': 'up', 'armR': 'up'},
           {'who': 'lady1', 'x': 380, 'y': 1780, 's': 1.0, 'expr': 'scared', 'look': [0, -1], 'armR': 'chin'},
           {'who': 'noble1', 'x': 690, 'y': 1780, 's': 1.05, 'expr': 'terror', 'look': [0, -1], 'shake': 3, 'armR': 'fwd'},
           {'who': 'lady2', 'x': 930, 'y': 1760, 's': 1.0, 'expr': 'scared', 'look': [0, -1], 'armL': 'chin', 'armR': 'chin'}],
     props=[{'write': 'MENE', 'x': 560, 'y': 640, 'size': 132, 'at': A(22.45), 'dur': 1.1, 'handScale': .7}, table],
     narr='nervous', capY=1460)
# 12. the king turns pale; camera snaps down to his knocking knees
shot(23.75, tpl='scene', bg={'type': 'palace', 'writing': ['MENE', 'MENE'], 'dark': .2, 'fear': True}, push=0,
     cam=[[0, 1.55, 0, 90], [A(24.33), 1.55, 0, 90], [A(24.35), 1.7, 0, 560, 0, 'snap']],
     cast=[{'who': 'belshazzar', 'x': 540, 'y': 1700, 's': 1.45, 'expr': 'terror', 'sweat': True, 'shake': 2, 'knock': True, 'look': [.3, -.8],
            'armL': 'fist', 'armR': 'chin'}],
     props=[{'icon': 'cup', 'x': 660, 'y': 1150, 's': .5, 'to': [760, 1690], 'moveAt': A(24.9), 'moveDur': .45, 'ease': 'in', 'rot': 1.2}],
     narr='scream', narrBeats=[[0, 'shock'], [A(24.4), 'scream']], capY=1720)
# 13. MENE MENE TEKEL UPHARSIN
shot(25.90, tpl='title', **{'in': 'flash'}, bg={'type': 'plaster', 'lampstand': True}, lines=['MENE', 'MENE', 'TEKEL', 'UPHARSIN'],
     at=.14, stagger=.86, y=420, step=200, edge='#F2C14E', size=140, beats=[[0, 'shock', 'cheeks'], [A(28.6), 'scream', 'cheeks']])
# 14. no wise man can read it
shot(29.60, tpl='scene', **{'in': 'slide'}, bg={'type': 'palace', 'writing': ['MENE', 'MENE', 'TEKEL', 'UPHARSIN'], 'writeSize': 100, 'py': 610, 'dark': .1}, push=.05,
     cam=[[0, 1.0, 0, 40], [2.1, 1.08, 0, 90]],
     cast=[{'who': 'magus1', 'x': 210, 'y': 1780, 's': 1.05, 'expr': 'huh', 'armL': 'fwd', 'armR': 'fwd', 'badge': {'icon': 'question', 'at': .25}},
           {'who': 'magus2', 'x': 470, 'y': 1800, 's': 1.05, 'expr': 'uhoh', 'armR': 'chin', 'badge': {'icon': 'question', 'at': .45}},
           {'who': 'noble3', 'x': 720, 'y': 1780, 's': 1.05, 'expr': 'no', 'armL': 'fwd', 'armR': 'fwd', 'badge': {'icon': 'question', 'at': .65}},
           {'who': 'belshazzar', 'x': 950, 'y': 1760, 's': 1.05, 'expr': 'angry', 'armR': 'pointHi', 'shout': True, 'flip': True}],
     word='ONLY ONE MAN...', wordAt=A(30.0) - 29.6, wordY=1000, narr='think', narrBeats=[[0, 'think'], [A(30.4), 'suspicious']], capY=1560)
# 15. Daniel walks in and reads it
shot(31.80, tpl='scene', **{'in': 'iris'}, bg={'type': 'palace', 'writing': ['MENE', 'MENE', 'TEKEL', 'UPHARSIN'], 'writeSize': 100, 'py': 610}, push=0,
     cam=[[0, 1.0, 0, 40], [A(32.7), 1.0, 0, 40], [A(32.72), 1.45, -110, 200, 0, 'snap'], [A(33.9), 1.5, -110, 180]],
     cast=[{'who': 'daniel', 'x': 120, 'y': 1800, 's': 1.3, 'to': [380, 1800], 'moveAt': 0, 'moveDur': .8, 'expr': 'wise', 'talk': True,
            'beats': [[0, 'wise', 'down', 'down'], [A(32.6), 'calm', 'down', 'pointHi']], 'badge': {'icon': 'book', 'at': A(32.2)}},
           {'who': 'belshazzar', 'x': 900, 'y': 1780, 's': 1.1, 'expr': 'scared', 'flip': True, 'look': [-1, 0], 'sweat': True}],
     name='DANIEL', nameAt=A(31.95) - 31.8, nameY=165, narr='happy', narrBeats=[[0, 'happy'], [A(32.7), 'wow']], capY=1590)
# 16. weighed and found wanting
shot(33.90, tpl='nope', **{'in': 'whip'}, claim='KING BELSHAZZAR', icon='scales', stamp='WANTING!', stampAt=A(34.88) - 33.9,
     bg={'type': 'dots', 'color': '#5B2C83', 'dot': 'rgba(0,0,0,.18)'}, capY=1060)
# 17. your kingdom goes to the Medes and Persians
shot(35.60, tpl='versus', **{'in': 'zoom'}, bg={'type': 'sunburst', 'a': '#FFD43B', 'b': '#FAB005', 'spin': .6},
     a={'label': 'BABYLON', 'icon': 'char', 'iconOpt': {'who': 'belshazzar', 'expr': 'scared', 'bg': '#F3E6FF'}, 'color': '#6B2D90'},
     b={'label': 'MEDO-PERSIA', 'icon': 'char', 'iconOpt': {'who': 'persian1', 'expr': 'stern', 'bg': '#FFF3D6'}, 'color': '#C92A2A'},
     mauX=960, scale=.8, beats=[[0, 'wow', 'shrug'], [A(37.0), 'shock', 'cheeks']], capY=1200)
# 18. that same night: the Persians come in
shot(38.45, tpl='scene', **{'in': 'slide'}, bg={'type': 'cityNight', 'army': True}, push=0,
     cam=[[0, 1.2, -170, 90], [1.6, 1.2, 160, 90]],
     cast=[{'who': 'persian1', 'x': -80, 'y': 1820, 's': 1.15, 'to': [300, 1820], 'moveAt': 0, 'moveDur': 1.4, 'expr': 'stern', 'hold': 'spear', 'armR': 'fist'},
           {'who': 'persian2', 'x': 260, 'y': 1880, 's': 1.2, 'to': [640, 1880], 'moveAt': 0, 'moveDur': 1.4, 'expr': 'determined', 'hold': 'torch', 'armR': 'up'},
           {'who': 'persian1', 'x': 640, 'y': 1840, 's': 1.15, 'to': [1020, 1840], 'moveAt': 0, 'moveDur': 1.4, 'expr': 'determined', 'hold': 'spear', 'armR': 'fist'}],
     narr='nervous', capY=330)
# 19. Belshazzar was killed: the crown hits the floor
shot(40.05, tpl='scene', bg={'type': 'palace', 'throne': True, 'plaster': False, 'dark': .55, 'lamps': True}, push=.08,
     cam=[[0, 1.0, 0, 0], [1.6, 1.12, 0, 160]],
     props=[{'icon': 'crown', 'x': 540, 'y': 760, 's': .9, 'to': [600, 1520], 'moveAt': .15, 'moveDur': .5, 'ease': 'in', 'rot': .4, 'at': 0},
            {'icon': 'cup', 'x': 420, 'y': 1610, 's': .55, 'rot': 1.6, 'opt': {'empty': True}}],
     cast=[{'who': 'persian2', 'x': 930, 'y': 1820, 's': 1.15, 'expr': 'stern', 'hold': 'spear', 'armR': 'fist', 'flip': True, 'to': [870, 1820], 'moveAt': 0, 'moveDur': .6}],
     stamp='THE END', stampAt=A(40.86) - 40.05, stampY=1000, stampSize=190, tint='rgba(40,0,0,.2)',
     narr='sad', capY=1760)
# 20. plot twist
shot(41.70, tpl='react', **{'in': 'flash'}, expr='wow', word='PLOT TWIST!', bg=GOLD, capY=1600,
     beats=[[0, 'wow', 'idle'], [A(42.3), 'smug', 'pointUp']])
# 21. no record outside the Bible
shot(43.20, tpl='board', **{'in': 'slide'}, lines=['BABYLON KING LISTS:', 'NABONIDUS ... YES', 'BELSHAZZAR = ???'], underline=2,
     lineAt=.2, stagger=.75, beats=[[0, 'talk'], [A(45.2), 'suspicious']], capY=1390)
# 22. critics: made up
shot(46.15, tpl='nope', **{'in': 'whip'}, claim='BELSHAZZAR', icon='crown', stamp='MADE UP?', stampAt=A(47.1) - 46.15, stampColor='#868E96',
     bg={'type': 'dots', 'color': '#495057', 'dot': 'rgba(0,0,0,.18)'}, capY=1060)
# 23. 1854
shot(47.95, tpl='year', **{'in': 'zoom'}, bg={'type': 'desert', 'trench': False}, frm=1800, to=1854, plain=True, roll=1.5,
     icon='cylinder', iconOpt={'glow': True}, label='RUINS OF UR', mauX=820, beats=[[0, 'wow', 'pointUp'], [A(49.5), 'starstruck', 'pointUp']], capY=1230)
# 24. the dig: the cylinder comes out of the sand
shot(50.00, tpl='scene', **{'in': 'iris'}, bg={'type': 'desert'}, push=.06,
     cam=[[0, 1.0, 0, 60], [1.5, 1.15, 40, 140]],
     cast=[{'who': 'explorer', 'x': 380, 'y': 1720, 's': 1.2, 'expr': 'wow', 'armR': [2.2, .35], 'hold': 'cylinder', 'holdS': .62, 'armsFront': True, 'armL': 'fwd', 'bob': 10, 'bobSpeed': 7},
           {'who': 'mauricio', 'x': 820, 'y': 1760, 's': 1.15, 'expr': 'starstruck', 'armR': 'point', 'flip': True}],
     props=[{'icon': 'shovel', 'x': 600, 'y': 1600, 's': .7, 'rot': .5, 'back': True}],
     narrator=False, capY=330)
# 25. "Belshazzar, my eldest son"
shot(51.55, tpl='frame', **{'in': 'zoom'}, icon='cylinder', iconOpt={'glow': True}, label='NABONIDUS CYLINDER', innerBg={'type': 'dots', 'color': '#3B2A1A'},
     beats=[[0, 'wow', 'presentLeft'], [A(52.96), 'starstruck', 'presentLeft']], capY=1290)
# 26. REAL!
shot(54.30, tpl='nope', **{'in': 'flash'}, claim='BELSHAZZAR: MADE UP?', icon='crown', stamp='REAL!', stampAt=A(54.62) - 54.3, stampColor='#2FB344',
     bg={'type': 'dots', 'color': '#2B8A3E', 'dot': 'rgba(0,0,0,.18)'}, capY=1060)
# 27. his father was away in Arabia
shot(55.90, tpl='map', **{'in': 'whip'}, bg={'type': 'mideast'}, waves=False, lands=False, title='DAD GONE TO ARABIA', titleY=250,
     pins=[[660, 900, 'BABYLON', '#FFB01F'], [330, 1300, 'TEMA']], pinAt=.05, route=[[660, 860], [520, 1080], [340, 1250]], routeAt=.25, routeDur=1.1,
     traveler='crown', travelerScale=.4, beats=[[0, 'talk', 'pointLeft'], [A(57.1), 'wow', 'pointLeft']], capY=430)
# 28. Belshazzar ruled for him
shot(57.85, tpl='scene', **{'in': 'slide'}, bg={'type': 'palace', 'throne': True, 'plaster': False}, push=.06,
     cam=[[0, 1.25, 0, 180], [1.6, 1.05, 0, 80]],
     cast=[{'who': 'noble1', 'x': 150, 'y': 1800, 's': 1.0, 'expr': 'happy', 'lean': .25, 'armL': 'fwd', 'armR': 'fwd'},
           {'who': 'belshazzar', 'x': 540, 'y': 1760, 's': 1.3, 'expr': 'proud', 'armR': 'point', 'armL': 'hips'},
           {'who': 'noble2', 'x': 930, 'y': 1800, 's': 1.0, 'expr': 'happy', 'lean': -.25, 'armL': 'fwd', 'armR': 'fwd', 'flip': True}],
     name='ACTING KING', nameAt=.25, nameY=300, narr='smug', capY=1560)
# 29. the podium: 1 Nabonidus, 2 Belshazzar, 3 Daniel
shot(59.50, tpl='scene', **{'in': 'iris'}, bg={'type': 'palace', 'plaster': False, 'lamps': True}, push=.04,
     cam=[[0, 1.12, -20, 240], [2.8, 1.16, -20, 225]],
     props=[{'icon': 'podium', 'x': 540, 'y': 1800, 's': 1.0, 'back': True}],
     cast=[{'who': 'nabonidus', 'x': 540, 'y': 1500, 's': .95, 'expr': 'proud', 'at': .1, 'label': 'NABONIDUS'},
           {'who': 'belshazzar', 'x': 240, 'y': 1590, 's': .95, 'expr': 'proud', 'at': .4, 'label': 'BELSHAZZAR'},
           {'who': 'daniel', 'x': 840, 'y': 1660, 's': .95, 'expr': 'wise', 'at': A(61.1) - 59.5, 'label': 'DANIEL', 'badge': {'icon': 'scroll', 'at': A(61.3) - 59.5}}],
     name='WHO RULED BABYLON?', nameAt=.1, nameY=280, nameSize=90, narrY=570, narr='happy', narrBeats=[[0, 'talk'], [A(61.1), 'wow']], capY=470)
# 30. only second
shot(62.30, tpl='react', **{'in': 'flash'}, expr='laugh', word='ONLY #2!', bg=GOLD, capY=1600)
# 31. now you tell me
shot(63.95, tpl='talk', **{'in': 'whip'}, bg=BLUE, side='left', scale=1.9, icon='handicon', iconAt=.15, iconPos=[830, 420], iconScale=.85,
     beats=[[0, 'talk', 'pointUp'], [A(64.6), 'wink', 'thumbs']], capY=1330)
# 32. the question
shot(65.15, tpl='outro', **{'in': 'zoom'}, question='If a hand wrote ONE sentence about your life... what would it say?',
     options=[['LEGEND', '#2FB344'], ['FOUND WANTING', '#E03131']], cta='WRITE IT IN THE COMMENTS!',
     scale=1.7, beats=[[0, 'happy', 'wave'], [A(66.4), 'talk', 'present'], [A(68.25), 'wink', 'thumbs']], capY=1240)

# ---------------------------------------------------------------- sound design (on top of the kit's automatic cues)
SFX = [
    [0.0, 'murmur', .9, 2.5], [0.0, 'lyre', .8, 2.4],
    [2.45, 'drone', .9, 6.5], [6.4, 'scrape', 1, 1.9],
    [15.5, 'murmur', .8, 3.5], [15.5, 'lyre', .7, 3.4], [19.4, 'cup', .8],
    [22.3, 'drone', 1, 3.6], [22.45, 'scrape', 1, 1.1], [22.3, 'gasp', .9],
    [24.38, 'knock', 1], [24.52, 'knock', 1], [24.66, 'knock', 1], [24.8, 'knock', 1], [25.36, 'cup', 1],
    [26.0, 'drone', .8, 3.5],
    [38.4, 'wind', .9, 1.7], [38.5, 'march', .9, 1.5],
    [40.25, 'thud', 1], [40.7, 'drone', .7, 1.0],
    [49.45, 'twinkle', .9], [50.3, 'twinkle', .9], [51.7, 'twinkle', .8],
    [61.1, 'twinkle', .7],
]

out_shots = []
for idx, (at, k) in enumerate(S):
    end = S[idx + 1][0] if idx + 1 < len(S) else TOTAL
    k = rel(k, at)
    if 'frm' in k: k['from'] = k.pop('frm')
    out_shots.append({'tpl': k.pop('tpl'), 'dur': round(end - at, 2), **k})

cfg = {
    'title': 'The Hand That Wrote on the Wall',
    'voice': 'voice.mp3', 'env': 'voice_env.js', 'total': TOTAL, 'noBlur': True, 'noBlurWhip': 'streaks',
    'captions': CAPTIONS, 'sfx': SFX, 'shots': out_shots,
}
lines = ['// The Hand That Wrote on the Wall (Daniel 5, 539 BC). Made with Mauricio New Plantels.',
         '// GENERATED by make_video.py from the voice timings (words.json): edit make_video.py and run it again.',
         '// Preview: open ../Mauricio-New-Plantels/player.html?v=../hand-on-the-wall/video.js',
         '// Build:   cd ../Mauricio-New-Plantels && node tools/build.js ../hand-on-the-wall/video.js',
         'VIDEO({']
for key in ['title', 'voice', 'env', 'total', 'noBlur', 'noBlurWhip']:
    lines.append(f'  {key}: {json.dumps(cfg[key])},')
lines.append('  captions: [')
lines += [f'    {json.dumps(c)},' for c in CAPTIONS]
lines.append('  ],')
lines.append('  sfx: ' + json.dumps(SFX) + ',')
lines.append('  shots: [')
for i, s in enumerate(out_shots):
    lines.append(f'    // {i + 1}')
    lines.append('    ' + json.dumps(s, ensure_ascii=False) + ',')
lines.append('  ],')
lines.append('});')
open(os.path.join(HERE, 'video.js'), 'w').write('\n'.join(lines) + '\n')
print(f'video.js: {len(out_shots)} shots, {TOTAL} s, {len(CAPTIONS)} caption lines')
