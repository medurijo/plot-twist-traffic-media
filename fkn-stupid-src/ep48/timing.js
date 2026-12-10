// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.04, 6.4, 8.08, 9.52, 11.36, 13.68, 16.48, 18.56, 20.56, 23.36, 24.96, 28.4], end: 32.56 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {missed0: 0.8, spot0: 1.52, lawn0: 2.16, dry1: 3.44, little: 4.16, fucking1: 4.864, spot1: 5.28, moved: 6.72, sprinkler2: 7.12, missed3: 8.24, again: 8.56, turned: 9.88, max: 10.48, blasted: 11.6, neighbor5: 12.16, porch: 12.88, took: 14.0, fucking2: 14.816, helicopter: 15.12, cop7: 16.64, sprinted: 16.96, stop7: 17.68, washed: 18.8, down8: 19.28, street: 19.6, overnight: 20.56, whole: 21.44, lake: 22.56, except: 23.36, spot10: 24.08, still11: 24.96, dry11: 25.28, stillB: 26.16, fucking3: 26.787, dryB: 27.28, morning: 28.56, water12: 29.4, gone: 30.0, sprinkler12: 30.72, landed: 31.24, lawn12: 32.04};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His sprinkler missed *one spot of his lawn.*',
  'One dry, little, *F•CKING spot.*',
  'So he *moved the sprinkler.*',
  '*It missed it again.*',
  'So he turned it *up to max.*',
  'It blasted the neighbor *off his porch.*',
  'Then it took off like a *F•CKING helicopter!*',
  'A cop sprinted in *to stop it.*',
  'It washed him *down the street.*',
  'Overnight, the whole yard *became a lake.*',
  '*Except one spot.*',
  'Still dry. *Still F•CKING dry.*',
  'By morning, the water was gone. *And the sprinkler landed back on the lawn.*'];
