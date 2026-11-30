// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.44, 5.92, 8.88, 11.04, 12.88, 14.88, 16.56, 20.0, 23.16, 25.28, 26.96, 31.28, 34.48, 36.68], end: 39.44 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {red0: 0.8, took0: 2.04, step0: 2.56, fucking1: 4.064, jay: 4.64, stepped: 6.24, back2: 6.72, still: 7.52, red2: 8.0, took3: 9.2, crosswalk3: 9.6, with3: 10.08, now: 11.04, cross4: 11.68, anywhere: 12.08, even5: 12.88, neighbors: 13.64, yard: 14.08, cop6: 15.04, sprinting: 15.68, stealing: 16.56, crosswalk7: 17.24, fucking2: 18.4, theft: 19.04, ran8: 20.32, laying: 21.04, stripes8: 21.44, way: 22.4, every: 23.36, car9: 23.84, stop: 24.44, police: 25.68, car10: 26.0, ranout: 27.44, stripes11: 28.0, middle: 29.12, fucking3: 29.744, road: 30.32, lay: 31.6, down: 31.84, became: 32.48, last: 33.12, stripe: 33.52, put: 35.04, crosswalk13: 35.36, back13: 35.84, exactly: 36.68, where: 37.04, waited: 38.24, green: 38.8};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['The light was red. *He took one step.*',
  'That’s *F•CKING jaywalking.*',
  'So he stepped back. *Still on red.*',
  'So he *took the crosswalk* with him.',
  'Now he could *cross anywhere.*',
  'Even through *the neighbor’s yard.*',
  'A cop *came sprinting.*',
  'Stealing a crosswalk? That’s *F•CKING theft.*',
  'So he ran. *Laying stripes the whole way.*',
  'And every car *had to stop for him.*',
  'Even *the police car.*',
  'Then he ran out of stripes. In the middle of the *F•CKING road.*',
  'So he lay down and *became the last stripe.*',
  'Then he *put the crosswalk back.*',
  'Exactly where it was. *And waited for green.*'];
