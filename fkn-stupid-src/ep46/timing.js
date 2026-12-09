// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.88, 7.173, 10.24, 11.2, 13.36, 14.24, 17.52, 19.2, 21.84, 22.72, 25.92, 28.8, 31.76], end: 33.68 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {wrap0: 0.8, tiny0: 1.44, present0: 1.84, corner1: 3.28, out1: 4.4, fucking1: 5.667, cornerB: 6.08, put: 7.44, bigger: 7.973, box2: 8.48, wrapped2: 9.08, that2: 9.28, corner3: 10.24, wrapped4: 11.52, car: 12.4, corner5: 13.36, cop6: 14.4, sprinted: 14.72, ask: 15.52, hell: 16.16, doing: 16.8, wrapped7: 17.52, corner7: 18.4, wrapped8: 19.64, fucking2: 20.48, house: 20.96, corner9: 21.84, wrapped10: 23.12, last: 23.52, himself: 24.88, head11: 26.16, three: 26.72, fucking3: 27.267, corners11: 27.68, christmas: 28.96, everything: 30.08, unwrapped: 30.88, except: 31.76, tiny13: 32.64, present13: 33.2};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He tried to wrap *one tiny present.*',
  'But one corner kept sticking out. *One F•CKING corner!*',
  'So he put it in a bigger box, *and wrapped that.*',
  '*Corner.*',
  'So he wrapped *his whole car.*',
  '*Corner.*',
  'A cop sprinted in to ask *what the hell he was doing.*',
  'Wrapped. *Corner.*',
  'So he wrapped *the whole F•CKING house!*',
  '*Corner.*',
  'So he wrapped the last thing left. *Himself.*',
  'His head had *three F•CKING corners.*',
  'On Christmas morning, *everything got unwrapped.*',
  'Except *one tiny present.*'];
