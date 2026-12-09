// Wilhelm Gustloff (1945): every scene draws the same continuous story from world-cartoon.ts (one camera rail);
// the scenes only change the titles. Mauricio's mouth follows the voice (glSay, inside glStory).
CT.shots(
  ['hook', 'reveal', 'year', 'flee', 'built', 'aboard', 'lights', 'mistake', 'torpedoes', 'sinking', 'toll', 'compare', 'why', 'silence', 'ask'].map((id) => ({ id })),
  glInit,
  (t) => glStory(t, t),
);
