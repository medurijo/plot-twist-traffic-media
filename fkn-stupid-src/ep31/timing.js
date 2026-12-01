// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.8, 5.52, 8.16, 10.56, 12.56, 13.68, 14.96, 17.6, 20.48, 21.92, 23.2, 24.88, 26.72, 28.347], end: 29.52 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {saved0: 0.36, spot0: 1.2, chair0: 1.84, neighbor: 3.08, moved: 3.4, fucking1: 3.92, chair1: 5.293, moving: 5.52, theft: 7.32, threw: 8.48, car3: 8.96, lawn: 9.8, saved4: 10.76, couch: 11.72, fridge: 12.96, grandma6: 14.16, cop7: 15.16, sprinted: 15.44, ticketed: 16.32, grandma7: 16.72, parked: 17.92, fucking2: 18.867, house8: 19.36, there: 19.76, tried: 20.88, tow: 21.24, rope: 22.04, snapped: 22.4, next: 23.2, came: 24.04, home: 24.48, fucking3: 25.36, spot12: 26.526, moved13: 27.08, back: 27.96, went: 28.48, get: 28.72, chair14: 29.173};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He saved his parking spot *with a chair.*',
  'The neighbor moved the *F•CKING chair.*',
  'Moving his chair? *That’s theft.*',
  'So he threw the car *on the neighbor’s lawn.*',
  'And saved the spot *with his couch.*',
  'Then his *fridge.*',
  'Then his *grandma.*',
  'A cop sprinted in and *ticketed grandma.*',
  'So he parked his whole *F•CKING house there.*',
  'The cop tried *to tow it.*',
  'The rope *snapped.*',
  'Next day, *he came home.*',
  'No *F•CKING spot.*',
  'So he moved *the house back.*',
  'And went to *get a chair.*'];
