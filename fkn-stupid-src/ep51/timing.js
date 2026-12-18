// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.1, 4.75, 7.67, 11.285, 15.42, 18.46, 21.7, 25.59, 29.315, 33.07, 36.4, 39.77, 42.765, 45.53], end: 48.7 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {tied0: 0.48, tree0: 1.98, roof0: 3.68, fucking1: 5.645, knot: 6.6, cop2: 8.005, zipped: 8.43, unsecured: 9.52, load: 10.215, tied3: 12.045, better: 14.26, doors: 16.27, open: 17.39, drove: 19.22, roof5: 20.63, sprinted: 22.55, ahead: 23.2, stop6: 24.095, hit: 26.35, fucking2: 27.2, brakes: 28.155, flew: 30.21, rocket: 31.91, landed: 33.495, cop9: 35.375, straight: 37.095, star: 37.895, top10: 38.745, decorated: 40.53, anyway: 41.605, merry: 42.765, fucking3: 43.28, christmas12: 44.235, went: 46.38, buy: 47.23, another: 47.655, tree13: 48.26};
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
