// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.16, 4.24, 7.36, 10.72, 12.96, 15.04, 18.4, 21.84, 24.48, 26.2, 28.24, 31.92, 34.56, 35.92], end: 39.6 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {morning0: 0.48, someone: 1.36, cone0: 2.52, car0: 3.28, moving: 4.24, cone1: 4.84, fucking1: 5.827, tamper: 6.24, drove2: 7.68, around: 8.0, through: 8.88, garden: 9.6, next3: 10.72, two: 11.76, cones3: 11.92, carried: 13.28, car4: 13.76, over4: 14.08, them: 14.32, next5: 15.04, hundred: 16.24, fucking2: 16.867, cones5: 17.28, cop6: 18.64, sprinted: 18.88, help: 19.76, froze: 20.72, cone7: 22.0, rules: 22.96, rules2: 23.44, found: 24.84, guy: 25.12, cones8: 25.6, put9: 26.32, cone9: 26.56, him9: 27.28, nobody: 28.24, three: 29.76, fucking3: 30.387, weeks: 30.88, wind: 32.4, blew: 32.88, over11: 33.68, everyone: 34.56, ran: 35.04, finally: 36.16, drove13: 36.64, work: 37.04, came: 37.84, home: 38.08, parked: 38.88};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['Every morning someone put a *traffic cone* in front of his car.',
  'Moving a cone? That’s *F•CKING tampering!*',
  'So he drove around it. *Through the neighbor’s garden.*',
  'Next morning: *two cones.*',
  'So he *carried the car* over them.',
  'Next morning: *a hundred F•CKING cones!*',
  'A cop sprinted in to help. *And froze.*',
  'A cone. *Rules are rules.*',
  'So he found *the guy with the cones,*',
  'and put a cone *in front of him.*',
  'Nobody moved. *For three F•CKING weeks.*',
  'Then the wind *blew one cone over.*',
  '*Everyone ran.*',
  'He finally drove to work. *Came home. Parked.*'];
