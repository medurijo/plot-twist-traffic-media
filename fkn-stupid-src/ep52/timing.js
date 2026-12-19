// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.04, 5.76, 6.96, 8.88, 10.32, 12.16, 14.16, 15.973, 18.48, 20.0, 22.96, 25.76], end: 28.32 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {sweater0: 0.72, loose: 1.76, thread0: 2.08, tiny: 3.36, fucking1: 4.147, thread1: 4.64, pulled2: 6.16, sleeve: 7.52, off: 8.16, pulled4: 9.2, harder: 9.56, over5: 11.04, fence: 11.44, neighbors: 12.96, sweater6: 13.28, cop7: 14.24, sprinted: 14.56, stop7: 15.28, caught: 16.32, fucking2: 16.96, thread8: 17.44, night: 19.36, ball: 20.4, bigger: 21.44, house10: 22.4, rolled: 23.44, fucking3: 24.16, street: 24.64, knitted: 26.08, brand: 27.12, sweater12: 27.68};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His Christmas sweater had *one loose thread.*',
  'One tiny, *F•CKING thread.*',
  'So he *pulled it.*',
  'And the whole sleeve *came off.*',
  'So he *pulled harder.*',
  'The thread went *over the fence.*',
  'Right into *the neighbor’s sweater.*',
  'A cop sprinted in *to stop him.*',
  'And got caught in the *F•CKING thread.*',
  'He pulled *all night.*',
  'Until the ball of yarn was *bigger than his house.*',
  'Then it rolled down the *F•CKING street.*',
  'So he knitted himself *a brand new sweater.*'];
