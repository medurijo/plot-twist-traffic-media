// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.72, 5.093, 7.8, 9.84, 11.6, 13.44, 15.467, 17.664, 19.84, 21.68, 24, 26, 28.08], end: 30.24 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {tied0: 0.24, tree0: 1.12, roof0: 2, fucking1: 3.587, knot: 4.04, cop2: 5.24, zipped: 5.44, unsecured: 6.4, load: 6.96, tied3: 8.213, better: 9.16, doors: 10.32, open: 10.96, drove: 11.96, roof5: 12.76, sprinted: 13.84, ahead: 14.36, stop6: 14.76, hit: 15.76, fucking2: 16.16, brakes: 16.64, flew: 18.16, rocket: 19.04, landed: 20.04, cop9: 20.96, straight: 22.16, star: 22.76, top10: 23.12, decorated: 24.52, anyway: 25.16, merry: 26, fucking3: 26.56, christmas12: 26.96, went: 28.88, buy: 29.2, another: 29.48, tree13: 29.84};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He tied a Christmas tree *to his car roof.*',
  'With one *F•CKING knot.*',
  'A cop zipped in. *Unsecured load.*',
  'So he tied it down *a little better.*',
  'Now the doors *wouldn’t open.*',
  'So he drove *from the roof.*',
  'The cop sprinted ahead *to stop him.*',
  'So he hit the *F•CKING brakes.*',
  'The tree flew off *like a rocket.*',
  'And landed *right on the cop.*',
  'Perfectly straight. *Star on top.*',
  'So he *decorated it anyway.*',
  'Merry *F•CKING Christmas.*',
  'Then he went to *buy another tree.*'];
