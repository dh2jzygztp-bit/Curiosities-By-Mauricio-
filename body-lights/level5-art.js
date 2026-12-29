// The face of level 5: the good half and the torn paper come from the vidIQ picture (thumb-eyes/level5-*.webp, cut with cut-level5.py); the skull, its fire and its claws are drawn here.
// Runs in the page. EVIL(good, options, paper) gives a canvas of 1536x1536. Options: claw 1 = the bony fingers that pull his face open · dim 1 = a dark forehead, for the burning number · scared 1 = the good half screams (needs level5-blank.webp)
window.EVIL = (left, O = {}, paper) => { const S = 1536, TAU = Math.PI*2, OL = '#070405', cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.lineJoin = c.lineCap = 'round'; c.imageSmoothingQuality = 'high';
  const P = s => new Path2D(s), lg = (x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(([a, k]) => g.addColorStop(a, k)); return g; }, rg = (x, y, r0, r1, st) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); st.forEach(([a, k]) => g.addColorStop(a, k)); return g; };
  const inside = (clip, fn) => { c.save(); c.clip(clip); fn(); c.restore(); }, blur = (px, fn) => { c.save(); c.filter = `blur(${px}px)`; fn(); c.restore(); }, line = (p, w, col = OL) => { c.lineWidth = w; c.strokeStyle = col; c.stroke(p); };
  // a crease: thick in the middle and thin at the ends
  const crease = (p0, p1, p2, w, col = '#170806') => { c.fillStyle = col; for (let i = 0; i <= 90; i++){ const t = i/90, u = 1 - t, x = u*u*p0[0] + 2*u*t*p1[0] + t*t*p2[0], y = u*u*p0[1] + 2*u*t*p1[1] + t*t*p2[1]; c.beginPath(); c.arc(x, y, Math.max(1.2, w/2*Math.pow(Math.sin(Math.PI*(.04 + .92*t)), .7)), 0, TAU); c.fill(); } };
  let sd = 11; const rnd = () => (sd = (sd*16807) % 2147483647)/2147483647;
  const EDGE = (() => { const v = document.createElement('canvas'); v.width = v.height = S; const q = v.getContext('2d', { willReadFrequently: true }); q.drawImage(left, 0, 0); const d = q.getImageData(0, 0, S, S).data, e = []; for (let y = 0; y < S; y++){ let x = S - 1; while (x > 0 && d[(y*S + x)*4 + 3] < 128) x--; e.push([x - 6, y]); } return e; });
  // ---- the good half, terrified: a tiny pupil that looks at the claws, a high brow and a scream that goes on under the paper
  const scared = () => { c.save(); c.beginPath(); EDGE().forEach(([x, y]) => c.lineTo(x, y)); c.lineTo(0, S); c.lineTo(0, 0); c.closePath(); c.clip(); const MO = P('M840 1092 C760 1082 660 1090 618 1128 C588 1160 602 1222 662 1252 C716 1276 780 1272 840 1268 Z'); c.fillStyle = '#12060A'; c.fill(MO); inside(MO, () => { c.fillStyle = '#E2566E'; c.beginPath(); c.ellipse(770, 1290, 120, 62, -.1, 0, TAU); c.fill(); line(P('M660 1246 C700 1220 760 1222 830 1236'), 8, '#8E1F38'); c.fillStyle = '#FFFFFF'; c.fill(P('M600 1060 L850 1060 L850 1126 C780 1118 700 1122 622 1150 Z')); for (const x of [676, 732, 790]) line(P(`M${x} 1070 L${x - 2} 1136`), 7); }); line(MO, 19);
    c.save(); c.beginPath(); c.arc(475, 919, 150, 0, TAU); c.clip(); c.restore(); c.fillStyle = OL; c.beginPath(); c.arc(462, 902, 33, 0, TAU); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(474, 890, 11, 0, TAU); c.fill();
    crease([334, 742], [396, 640], [560, 640], 27, OL);
    blur(22, () => { c.save(); c.clip(P('M600 1000 L860 1000 L860 1320 L600 1320 Z')); line(P('M800 1020 L742 1062 L800 1180 L744 1254 L772 1330'), 40, 'rgba(0,0,0,.42)'); c.restore(); }); c.drawImage(paper, 0, 0); c.restore(); };
  // ---- behind him: black, with a red fire close to him
  c.fillStyle = '#060000'; c.fillRect(0, 0, S, S); c.fillStyle = rg(1090, 780, 60, 860, [[0, '#FF2A06'], [.5, '#D80E04'], [.66, '#7A0402'], [.84, '#240000'], [1, '#060000']]); c.fillRect(0, 0, S, S);
  blur(38, () => { for (let i = 0; i < 26; i++){ const a = -1.55 + 3.1*i/25, r = 640 + 170*rnd(), x = 1080 + Math.cos(a)*r*.8, y = 740 + Math.sin(a)*r; c.fillStyle = `rgba(4,0,0,${.4 + .45*rnd()})`; c.beginPath(); c.ellipse(x, y, 60 + 90*rnd(), 40 + 60*rnd(), a, 0, TAU); c.fill(); } });
  // ---- shapes
  const SK = P('M700 150 C930 118 1158 205 1282 392 C1352 498 1388 600 1374 684 C1368 722 1350 750 1346 796 C1342 826 1360 850 1354 900 C1346 950 1290 984 1262 1034 C1244 1066 1236 1092 1212 1108 C1130 1118 1000 1126 700 1126 Z');
  const JAW = P('M1218 1010 C1286 1016 1306 1070 1302 1130 C1300 1190 1296 1236 1276 1284 C1250 1346 1200 1410 1132 1456 C1060 1506 930 1524 700 1524 L700 1396 C900 1404 1010 1388 1084 1336 C1152 1286 1190 1196 1192 1096 Z');
  const MOUTH = P('M700 1090 L1216 1080 C1214 1200 1170 1310 1092 1366 C1010 1420 900 1424 700 1420 Z');
  const SOC = P('M868 872 C934 806 1080 732 1284 694 C1322 764 1306 872 1238 932 C1164 990 1030 996 946 954 C898 930 872 904 868 872 Z');
  const NOSE = P('M700 890 L806 884 C842 914 880 974 906 1034 C914 1060 892 1076 866 1062 C846 1050 826 1034 804 1034 C780 1034 760 1042 700 1048 Z');
  // ---- the light of the fire round him
  for (const [w, col, bl] of [[100, 'rgba(255,40,0,.85)', 46], [44, 'rgba(255,110,20,.95)', 16]]) blur(bl, () => { line(SK, w, col); line(JAW, w, col); });
  // ---- his jacket
  const JK = P('M1060 1330 C1200 1350 1390 1410 1560 1560 L700 1560 L700 1330 Z'), JE = P('M1060 1330 C1200 1350 1390 1410 1560 1560'); c.fillStyle = lg(1100, 1300, 1400, 1536, [[0, '#06130E'], [1, '#10382A']]); c.fill(JK); line(JK, 28); inside(JK, () => blur(5, () => { c.translate(-4, 18); line(JE, 9, 'rgba(255,60,16,.9)'); }));
  // ---- the lower jaw, open
  c.fillStyle = '#050102'; c.fill(MOUTH); inside(MOUTH, () => { c.fillStyle = rg(830, 1300, 10, 300, [[0, 'rgba(230,30,6,.85)'], [.4, 'rgba(120,4,2,.7)'], [1, 'rgba(40,0,0,0)']]); c.fillRect(600, 1000, 800, 600); });
  c.fillStyle = lg(1300, 1050, 860, 1520, [[0, '#4A3330'], [.45, '#A8926F'], [1, '#D8C69A']]); c.fill(JAW); inside(JAW, () => { blur(20, () => { line(P('M1192 1096 C1190 1196 1152 1286 1084 1336 C1010 1388 900 1404 700 1396'), 56, 'rgba(24,6,8,.9)'); c.fillStyle = 'rgba(20,6,8,.85)'; c.beginPath(); c.ellipse(1246, 1056, 86, 120, 0, 0, TAU); c.fill(); }); blur(7, () => line(P('M1302 1130 C1300 1190 1296 1236 1276 1284 C1250 1346 1200 1410 1132 1456 C1060 1506 930 1524 700 1524'), 30, 'rgba(255,58,8,.95)')); }); line(JAW, 24);
  // ---- teeth: [x0, x1, y0, y1, length, lean]
  const fang = (x0, x1, y0, y1, len, lean, up) => { const k = up ? -1 : 1, w = x1 - x0, tx = (x0 + x1)/2 + lean, ty = (y0 + y1)/2 + k*len, sh = P(`M${x0} ${y0 - k*16} C${x0 - w*.10} ${y0 + k*len*.42} ${tx - w*.18} ${ty - k*len*.26} ${tx} ${ty} C${tx + w*.16} ${ty - k*len*.26} ${x1 + w*.10} ${y1 + k*len*.42} ${x1} ${y1 - k*16} Z`); c.fillStyle = lg(0, y0, 0, ty, [[0, '#9A7A4C'], [.24, '#F1E4C2'], [.6, '#FFFDF2'], [1, '#FFFFFF']]); c.fill(sh); inside(sh, () => blur(6, () => { c.fillStyle = 'rgba(70,26,12,.6)'; c.fill(P(`M${x1 + 10} ${y1 - k*30} L${x1 + 10} ${ty} L${tx + 2} ${ty} C${tx + w*.16} ${ty - k*len*.4} ${x1 - w*.2} ${y1 + k*len*.3} ${x1 - w*.3} ${y1 - k*30} Z`)); })); line(sh, 13); };
  for (const T of [[1112, 1160, 1300, 1250, 66, 6], [1050, 1112, 1346, 1306, 92, 4], [962, 1048, 1384, 1352, 104, 0], [878, 962, 1398, 1386, 176, 2], [800, 878, 1402, 1400, 104, -2], [722, 800, 1402, 1402, 96, 0]]) fang(...T, true);
  // ---- the skull
  c.fillStyle = O.dim ? lg(840, 170, 1140, 1120, [[0, '#3A2A2A'], [.3, '#75614F'], [.5, '#CDBB91'], [.66, '#F3E7C4'], [1, '#C2AC7E']]) : lg(840, 170, 1140, 1120, [[0, '#5B4840'], [.28, '#A79677'], [.6, '#EFE2BC'], [1, '#C2AC7E']]); c.fill(SK);
  inside(SK, () => { blur(50, () => { c.fillStyle = 'rgba(16,4,8,.92)'; c.fill(P('M1090 100 C1320 240 1480 560 1450 760 L1310 740 C1330 610 1262 440 1120 330 C1000 240 860 214 700 240 L700 60 Z')); });
    blur(24, () => { c.fillStyle = 'rgba(24,6,10,.92)'; c.beginPath(); c.ellipse(1378, 780, 58, 80, 0, 0, TAU); c.fill(); c.fill(P('M1000 1078 C1100 1072 1200 1036 1270 976 L1330 1010 L1230 1130 L980 1130 Z')); });
    // the ridge of the brow: a shade over it and light on it
    blur(16, () => { line(P('M800 800 C900 770 960 700 1060 650 C1160 602 1270 566 1400 566'), 30, 'rgba(40,16,14,.72)'); line(P('M870 836 C950 772 1050 706 1150 668 C1230 638 1300 626 1366 632'), 34, 'rgba(255,248,220,.85)'); });
    blur(12, () => line(P('M948 1016 C1060 1054 1180 1030 1262 972 C1300 944 1336 922 1366 908'), 28, 'rgba(255,246,214,.85)'));
    // the fire on his edge
    blur(8, () => line(P('M930 160 C1110 190 1226 308 1282 392 C1352 498 1388 600 1374 684 C1368 722 1350 750 1346 796 C1342 826 1360 850 1354 900 C1346 950 1290 984 1262 1034'), 34, 'rgba(255,58,8,.95)')); });
  line(SK, 27);
  // ---- upper fangs
  for (const T of [[1160, 1206, 1096, 1088, 62, 2], [1098, 1160, 1100, 1096, 88, 4], [1040, 1098, 1102, 1100, 104, 2], [946, 1040, 1104, 1102, 214, 6], [862, 946, 1106, 1104, 104, 2], [776, 862, 1106, 1106, 128, 0]]) fang(...T, false);
  crease([680, 1100], [1000, 1104], [1226, 1076], 18, OL);
  // ---- the nose and the eye
  c.fillStyle = '#050102'; c.fill(NOSE); line(NOSE, 12);
  c.fillStyle = '#030001'; c.fill(SOC); const ex = O.ex ?? 1080, ey = O.ey ?? 862; inside(SOC, () => { c.fillStyle = rg(ex, ey, 4, 190, [[0, 'rgba(255,70,10,.95)'], [.24, 'rgba(255,26,4,.72)'], [.62, 'rgba(110,2,0,.4)'], [1, 'rgba(40,0,0,0)']]); c.fillRect(800, 600, 640, 460); }); line(SOC, 15);
  c.save(); c.shadowColor = '#FF2A00'; c.shadowBlur = 60; c.fillStyle = rg(ex, ey, 0, 62, [[0, '#FFFFFF'], [.26, '#FFF6B0'], [.46, '#FFB61E'], [.74, 'rgba(255,70,8,.95)'], [1, 'rgba(255,40,0,0)']]); for (let k = 0; k < 2; k++){ c.beginPath(); c.arc(ex, ey, 62, 0, TAU); c.fill(); } c.restore();
  // ---- the edge of the angry brow, over the eye
  c.fillStyle = OL; c.fill(P('M776 868 C840 914 884 908 910 880 C980 820 1070 770 1170 738 C1250 712 1320 700 1356 716 C1336 684 1250 676 1160 704 C1050 738 950 800 888 856 C860 880 820 878 776 850 Z'));
  // ---- the frown
  crease([884, 612], [876, 700], [806, 762], 17); crease([950, 590], [936, 650], [886, 700], 13);
  // ---- cracks
  for (const [d, w] of [...(O.dim ? [] : [['M1190 262 L1150 330 L1186 384 L1126 452 L1152 520', 11], ['M1186 384 L1248 404 L1272 452', 9], ['M1150 330 L1096 322', 7]]), ['M1296 930 L1244 966 L1226 1010', 9], ['M1180 1420 L1150 1370 L1172 1334', 9]]) line(P(d), w, '#1A0806');
    // ---- the paper throws its shadow, then the paper and the good half
  c.save(); c.shadowColor = 'rgba(0,0,0,.95)'; c.shadowBlur = 46; c.shadowOffsetX = 22; c.drawImage(left, 0, 0); c.restore(); c.drawImage(left, 0, 0);
  if (O.scared) scared();
  // ---- bony fingers that pull the paper open: [root, knuckle, joint, tip of the nail], width
  const bonef = (a, b2, w) => { const dx = b2[0] - a[0], dy = b2[1] - a[1], L = Math.hypot(dx, dy), an = Math.atan2(dy, dx); c.save(); c.translate(a[0], a[1]); c.rotate(an); const sh = P(`M${-w*.12} ${-w*.52} C${L*.18} ${-w*.62} ${L*.26} ${-w*.32} ${L*.5} ${-w*.32} C${L*.74} ${-w*.32} ${L*.82} ${-w*.6} ${L + w*.1} ${-w*.5} C${L + w*.42} ${-w*.3} ${L + w*.42} ${w*.3} ${L + w*.1} ${w*.5} C${L*.82} ${w*.6} ${L*.74} ${w*.32} ${L*.5} ${w*.32} C${L*.26} ${w*.32} ${L*.18} ${w*.62} ${-w*.12} ${w*.52} C${-w*.46} ${w*.3} ${-w*.46} ${-w*.3} ${-w*.12} ${-w*.52} Z`);
    c.fillStyle = lg(0, -w*.6, 0, w*.6, [[0, '#FFF8DC'], [.5, '#E3D2A4'], [1, '#8E7350']]); c.fill(sh); line(sh, 13); c.restore(); };
  const nail = (a, tip, w) => { const dx = tip[0] - a[0], dy = tip[1] - a[1], L = Math.hypot(dx, dy); c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(dy, dx)); const sh = P(`M0 ${-w*.5} C${L*.5} ${-w*.62} ${L*.86} ${-w*.1} ${L} ${w*.34} C${L*.7} ${w*.2} ${L*.4} ${w*.5} 0 ${w*.5} C${-w*.3} ${w*.2} ${-w*.3} ${-w*.2} 0 ${-w*.5} Z`); c.fillStyle = lg(0, -w*.5, 0, w*.5, [[0, '#5A4650'], [1, '#120A10']]); c.fill(sh); line(sh, 11); c.restore(); };
  const CLAW = O.claw ? [[[852, 470], [748, 470], [664, 506], [570, 588], 78], [[846, 592], [730, 596], [632, 644], [536, 742], 86], [[838, 716], [722, 728], [628, 782], [548, 884], 84], [[842, 832], [742, 852], [660, 904], [600, 1000], 74]] : [];
  for (const [r, k, j, t, w] of CLAW){ c.save(); c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 26; c.shadowOffsetY = 16; c.shadowOffsetX = -6; c.lineWidth = w; c.strokeStyle = 'rgba(0,0,0,.5)'; c.beginPath(); c.moveTo(...r); c.lineTo(...k); c.lineTo(...j); c.stroke(); c.restore(); nail(j, t, w*.86); bonef(k, j, w*.9); bonef(r, k, w); }
  return cv; };
