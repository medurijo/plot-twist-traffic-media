// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.8, 6.8, 8.64, 10.4, 12.64, 15.36, 18.4, 20.56, 22.24, 24.64, 26.96, 30.04, 31.76, 34.8], end: 36 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {neighbor0: 0.32, inflatable: 1.2, santa0: 1.84, fucking1: 4, foot: 4.64, taller: 5.267, pumped2: 7.12, little2: 7.84, pumped3: 9.2, back3: 9.52, hooked: 10.72, blower: 11.68, bigger: 13.88, house5: 14.84, belly: 15.68, bumped: 16.08, roof: 17.6, cop7: 18.64, sprinted: 18.88, complain: 19.6, sat: 21.04, him8: 21.52, started: 22.64, fucking2: 23.26, float: 23.76, rope: 24.88, tied: 25.48, house10: 26.2, pigeon: 27.12, top11: 28.12, little11: 29.04, peck: 29.36, fucking3: 30.467, popped: 30.92, dropped: 32.24, down13: 32.96, spot13: 34.08, next: 35.08, christmas: 35.28};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His neighbor put up *an inflatable Santa.*',
  'Exactly one *F•CKING foot taller* than his.',
  'So he pumped his *up a little.*',
  '*The neighbor pumped back.*',
  'So he hooked his *to the leaf blower.*',
  'Now his Santa was *bigger than the house.*',
  'Its belly bumped the neighbor *onto his own roof.*',
  'A cop sprinted in *to complain.*',
  '*Santa sat on him.*',
  'Then it started to *F•CKING float.*',
  'And the rope was *tied to his house.*',
  'A pigeon landed on top. *One little peck.*',
  'And it *F•CKING popped!*',
  'The house dropped back down, *right on its spot.*',
  '*And the next Christmas...*'];
