// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.44, 5.84, 7.36, 10.08, 14.08, 15.76, 18.64, 20.56, 22.4, 24.24, 25.92, 27.76, 30.142], end: 33.04 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {found0: 0.24, firework0: 0.88, year0: 2.48, lit1: 3.6, nothing: 4.56, looked: 6.12, inside: 6.32, then3: 7.6, fucking1: 8.32, boom: 8.96, cop4: 10.24, zipped: 10.56, fireworks4: 11.6, illegal: 13.12, made: 14.64, new5: 14.96, year5: 15.12, whole: 15.96, fucking2: 16.307, street: 16.72, party: 17.88, took: 19.04, away: 19.84, put: 20.84, back: 21.48, pocket: 21.64, still: 22.4, fucking3: 23.027, lit9: 23.44, went10: 24.72, space: 25.04, best: 25.92, show: 26.72, ever: 27.04, came: 27.92, down: 28.48, wrote: 28.853, ticket: 29.36, home: 30.56, found13: 31.52, more: 32.0, firework13: 32.32};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He found one firework *left over from last year.*',
  'He lit it. *Nothing happened.*',
  'So he *looked inside.*',
  'And then... *F•CKING BOOM!*',
  'A cop zipped in. Fireworks before New Year? *Illegal.*',
  'So he just *made it New Year.*',
  'The whole *F•CKING street* came out to party.',
  'The cop took *the firework away.*',
  'And put it in *his back pocket.*',
  'Still *F•CKING lit!*',
  'The cop *went to space.*',
  'Best firework *show ever.*',
  'He came back down and *wrote him a ticket.*',
  'So he went home. *And found one more firework.*'];
