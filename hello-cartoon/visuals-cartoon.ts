// hello-cartoon: two shots in the square built in world-cartoon.ts.
CT.shots([
  { id: 'plaza', fn(t: number, u: number, s: Scene) {
    const st = HL.st!, wave = s.keys?.find((k) => k.id === 'wave')?.t ?? 1.8;
    const stop = wave - 0.3, walking = t < stop;
    const x = -2.2 + (Math.min(t, stop) - s.t0) * 1.4;   // walks in from the left, stops near the centre
    st.light('day', { view: [0.2, -1] });
    st.look([1.0 + u * 0.4, 1.7, 6.5 - u * 0.7], [0.1, 1.0, -4], 40, 3);
    st.person({ id: 1, who: CT.KID, at: [x, 0, -4], walk: walking ? [1, 0] : undefined,
      side: { mode: 'march', phase: CT.walkPhase(t, 1.2), expr: 'smile' },
      front: { mode: 'stand', expr: t > wave ? 'grin' : 'smile', wave: t > wave ? 0.5 + 0.5 * Math.sin((t - wave) * 9) : undefined } });
    st.person({ id: 2, who: CT.townsfolk(2), at: [2.0, 0, -7.5], front: { mode: 'stand', expr: t > wave + 0.2 ? 'smile_closed' : 'neutral', look: -1 } });
  } },
  { id: 'tarde', fn(t: number, u: number, s: Scene) {
    const st = HL.st!, laugh = s.keys?.find((k) => k.id === 'laugh')?.t ?? 4.3;
    st.light('golden', { view: [0.2, -1], az: 10, el: 8 });
    st.look([1.2, 1.25, 3.0 - u * 0.4], [0.3, 0.95, -2.6], 34, -4);
    st.dof(13, [0.3, 1.6, -2.6]);
    st.person({ id: 1, who: CT.KID, at: [0.3, 0, -2.6], front: { mode: 'stand', expr: t > laugh ? 'laugh' : 'grin', headTilt: t > laugh ? 4 : 0 } });
    if (t > laugh) st.effect('burst', [0.85, 1.75, -2.4], 0.8, CT.clamp01((t - laugh) / 0.5));
  } },
], hlInit, (t, u, shot, s) => shot.fn(t, u, s));
