// Thumbnail for "The Hand That Wrote on the Wall" (1080x1920, one still frame).
// Render: cd ../../Mauricio-New-Plantels && node tools/stills.js ../hand-on-the-wall/thumbnail/thumb.js ../hand-on-the-wall/thumbnail/out 2
// Two words only, one colour, centred: DEATH / SENTENCE.
const WORD = {font: 'title', color: '#FFE14D', maxW: 960, strokeK: .2};
VIDEO({
  title: 'Thumbnail', total: 3, noBlur: true, captions: false,
  shots: [
    {tpl: 'scene', dur: 3, push: 0,
     bg: {type: 'palace', writing: ['MENE', 'MENE', 'TEKEL', 'UPHARSIN'], writeSize: 118, py: 845, dark: .28, fear: true},
     cast: [{who: 'belshazzar', x: 540, y: 2620, s: 2.5, expr: 'horror', look: [.2, -1], sweat: true, armL: [2.45, .55], armR: [2.45, .55]}],
     props: [{icon: 'ghosthand', x: 870, y: 1040, s: 1.25, opt: {writing: true}}],
     fg: [{icon: 'shade', x: 540, y: 300, opt: {w: 1400, h: 760, alpha: .8}},
          {text: 'DEATH', x: 540, y: 215, size: 250, ...WORD},
          {text: 'SENTENCE', x: 540, y: 440, size: 250, ...WORD}],
     narr: 'shock', narrX: 165, narrY: 1240, narrR: 140},
  ],
});
