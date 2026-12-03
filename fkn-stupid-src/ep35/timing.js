// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.24, 3.12, 5.92, 9.12, 10.8, 14.16, 16.0, 18.32, 20.24, 21.76, 23.28, 25.2, 27.2, 28.96], end: 29.76 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {rang0: 0.64, doorbell0: 1.24, ran0: 2.16, rang1: 3.44, doorbell1: 4.24, ran1: 4.96, ring: 5.92, run2: 6.4, fucking1: 7.44, harass: 7.76, rang3: 9.68, back3: 10.08, rang4: 10.96, fifty: 11.96, fucking2: 12.64, times: 13.04, called: 14.72, cops5: 15.04, cop6: 16.16, sprinted: 16.48, rang6: 17.36, bell: 17.76, ran7: 18.48, out7: 19.2, habit: 19.8, chased8: 20.6, cop8: 21.04, chased9: 22.36, around: 23.28, around2: 23.92, block: 24.68, three: 25.2, fucking3: 25.856, days: 26.16, finally: 27.44, home: 28.24, and13: 28.96, then: 29.28};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['Someone rang his doorbell *and ran.*',
  'So he rang the neighbor’s doorbell *and ran.*',
  'Ring and run? That’s *F•CKING harassment!*',
  'The neighbor *rang back.*',
  'He rang back. *Fifty F•CKING times!*',
  'The neighbor *called the cops.*',
  'A cop sprinted in, *rang the bell,*',
  'and ran. *Out of habit.*',
  'So he *chased the cop.*',
  'The neighbor *chased him.*',
  'Around and around *the block.*',
  'Three *F•CKING days later,*',
  'he finally *made it home.*',
  'And then...'];
