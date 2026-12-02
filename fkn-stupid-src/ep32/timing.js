// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.16, 2.96, 5.342, 8.24, 9.84, 11.147, 11.92, 12.88, 14.96, 17.68, 19.6, 22.48, 23.68, 26.453, 28.4], end: 30.08 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {bulb0: 0.48, out0: 2.08, fucking1: 3.52, bulb1: 4.16, swapped: 5.44, string2: 6.88, died: 7.36, bought: 8.533, lights3: 8.96, house: 10.68, tree: 11.52, neighbor: 12.08, sprinted: 13.36, complain: 14.08, wrapped8: 15.4, fucking2: 15.92, cop8: 16.52, plugged: 18.2, in9: 18.8, bright: 19.84, plane: 20.56, landed: 20.96, roof: 21.6, fuse: 22.64, blew: 23.04, fucking3: 24.227, town: 24.64, dark: 25.28, next: 26.453, simple: 27.44, little: 28.72, lights14: 29.44};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['One bulb on his Christmas lights *was out.*',
  'One. *F•CKING. Bulb!*',
  'He swapped it. *The whole string died.*',
  'So he bought *more lights.*',
  'He wrapped *the house.*',
  'The *tree.*',
  'The *neighbor.*',
  'A cop sprinted in *to complain.*',
  'So he wrapped the *F•CKING cop too!*',
  'Then he plugged *it all in.*',
  'So bright, a plane *landed on his roof.*',
  'The fuse *blew.*',
  'The whole *F•CKING town went dark!*',
  'Next year, *he went simple.*',
  'One little *string of lights.*'];
