// hello-cartoon: a small cobbled square with houses and trees, built once.
const HL: { st?: ReturnType<typeof CT.stage> } = {};
const hlInit = (w: World) => {
  const st = HL.st = CT.stage(w, { light: 'day' });
  CT.ground(st, { kind: 'cobble', size: 200, tile: 6 });
  const b = CT.batch();
  // houses around the square, fronts facing the centre
  CT.house(b, -6, -14, { yaw: 0, w: 8, d: 7, h: 8.4, style: 0 });
  CT.house(b, 3, -14, { yaw: 0, w: 8, d: 7, h: 9.8, style: 1 });
  CT.house(b, 12, -13, { yaw: 0, w: 8, d: 7, h: 7, style: 2 });
  CT.house(b, -12, -4, { yaw: Math.PI / 2, w: 8, d: 7, h: 7, style: 3 });
  CT.house(b, 13, -3, { yaw: -Math.PI / 2, w: 8, d: 7, h: 8.4, style: 4 });
  CT.tree(b, -2.5, -11, { kind: 'round', h: 5.5, seed: 2 });
  CT.tree(b, 4.5, -8, { kind: 'cone', h: 6, seed: 5 });
  CT.tree(b, -7.5, -9, { kind: 'bush', h: 1.6, seed: 7 });
  CT.build(b, st);
  return st;
};
// test shots (core/world.ts): the square by day and at golden hour
CT.shots([
  { id: 'test-day', light: 'day' as const },
  { id: 'test-golden', light: 'golden' as const },
], hlInit, (t, u, shot) => {
  const st = HL.st!;
  st.light(shot.light, { view: [0.2, -1] });
  st.look([1.2, 1.7, 6 - u * 0.5], [0, 1.0, -4], 40, 3);
  st.person({ id: 1, who: CT.KID, at: [0, 0, -4], front: { mode: 'stand', expr: 'smile' } });
});
