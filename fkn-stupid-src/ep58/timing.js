// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.2, 5.333, 7.84, 10.08, 12.16, 13.6, 14.88, 16.48, 19.36, 21.44, 23.12], end: 24.56 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {turkey0: 0.72, big0: 1.68, oven0: 2.24, fucking1: 3.907, big1: 4.32, put: 5.6, oven2: 5.92, inside2: 6.24, turkey2: 6.96, cooked: 8.0, inside3: 9.12, got: 10.4, fucking2: 10.8, hot: 11.2, neighbor: 12.32, smelled: 12.72, cop6: 14.0, everybody: 14.88, bite: 15.76, no: 16.96, fucking3: 18.016, mine: 18.32, oven9: 20.12, exploded: 20.44, everywhere: 22.0, bought: 23.4, bigger: 23.76};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['The Christmas turkey was *too big for the oven.*',
  'Way too *F•CKING big!*',
  'So he put the oven *inside the turkey.*',
  'It cooked. *From the inside.*',
  'And it got *F•CKING hot!*',
  'The neighbor *smelled it.*',
  'So did *the cop.*',
  'Everybody *wanted a bite.*',
  'He said no. *It’s F•CKING mine!*',
  'Then the oven *exploded.*',
  'Turkey *everywhere.*',
  'So he bought *a bigger turkey.*'];
