// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.1, 4.215, 8.725, 12.345, 15.05, 19.23, 23.59, 28.555, 31.975, 34.32, 38.225, 42.36, 46.825, 49.745, 54.77], end: 56.755 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {neighbor0: 0.525, inflatable: 2.36, santa0: 3.1, fucking1: 5.245, foot: 6.2, taller: 6.67, pumped2: 9.485, little2: 11.185, pumped3: 13.42, back3: 13.98, hooked: 15.81, blower: 18.07, bigger: 21.02, house5: 22.475, belly: 24.015, bumped: 24.53, roof: 27.485, cop7: 28.89, sprinted: 29.315, complain: 30.725, sat: 32.49, him8: 33.295, started: 35.17, fucking2: 36.155, float: 37.11, rope: 39.075, tied: 39.97, house10: 41.245, pigeon: 42.695, top11: 44.195, little11: 45.195, peck: 45.755, fucking3: 47.63, popped: 48.585, dropped: 50.685, down13: 51.76, spot13: 53.7, next: 55.62, christmas: 56.09};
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
