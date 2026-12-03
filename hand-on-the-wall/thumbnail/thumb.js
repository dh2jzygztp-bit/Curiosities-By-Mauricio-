// Thumbnail for "The Hand That Wrote on the Wall" (1080x1920, one still frame).
// Render: cd ../../Mauricio-New-Plantels && node tools/stills.js ../hand-on-the-wall/thumbnail/thumb.js ../hand-on-the-wall/thumbnail/out 2
VIDEO({
  title: 'Thumbnail', total: 3, noBlur: true, captions: false,
  shots: [
    {tpl: 'scene', dur: 3, push: 0,
     bg: {type: 'palace', writing: ['MENE', 'MENE', 'TEKEL', 'UPHARSIN'], writeSize: 118, py: 790, dark: .28, fear: true},
     cast: [{who: 'belshazzar', x: 540, y: 2600, s: 2.5, expr: 'horror', look: [.2, -1], sweat: true, armL: [2.45, .55], armR: [2.45, .55]}],
     props: [{icon: 'ghosthand', x: 870, y: 1010, s: 1.25, opt: {writing: true}}],
     fg: [{text: 'NO ARM.', x: 330, y: 210, size: 180, font: 'title', color: '#FFFFFF', rot: -.06},
          {text: 'NO BODY.', x: 650, y: 390, size: 180, font: 'title', color: '#FFE14D', rot: .04}],
     narr: 'shock', narrX: 165, narrY: 1215, narrR: 140},
  ],
});
