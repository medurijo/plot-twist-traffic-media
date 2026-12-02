// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.96, 6.4, 9.28, 11.84, 13.2, 14.52, 16.16, 17.947, 20.0, 21.52, 23.08, 24.88, 26.944], end: 28.72 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {angel0: 1.04, lawn0: 1.92, lying: 2.96, fucking1: 4.72, tres: 5.12, cut: 6.72, out2: 7.44, carried: 8.0, home2: 8.56, taking: 9.28, snow3: 10.24, theft: 10.96, threw: 12.12, back4: 12.56, right: 13.2, neighbor5: 13.68, called: 15.08, cops: 15.36, cop7: 16.36, sprinted: 16.56, slipped7: 17.467, made8: 18.08, fucking2: 18.48, angel8: 19.28, lawn9: 20.64, arrested10: 21.76, cop10: 22.48, arrested11: 23.52, back11: 24.16, six: 24.88, fucking3: 25.427, months: 25.92, walked: 27.08, home13: 27.56, slipped13: 28.16};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He made a snow angel *on the neighbor’s lawn.*',
  'Lying on someone’s lawn? *F•CKING trespassing!*',
  'So he cut the angel out *and carried it home.*',
  'Taking someone’s snow? *Theft.*',
  'So he *threw it back.*',
  'Right on *the neighbor.*',
  'The neighbor *called the cops.*',
  'A cop sprinted in, *slipped,*',
  'and made a *F•CKING snow angel!*',
  'On the *neighbor’s lawn.*',
  'So he *arrested the cop.*',
  'The cop *arrested him back.*',
  'Six *F•CKING months later,*',
  'he walked home *and slipped.*'];
