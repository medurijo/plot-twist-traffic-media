// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.1, 2.955, 6.465, 10.9, 13.47, 15.905, 20.72, 23.395, 26.68, 31.48, 34.005, 37.425, 41.62], end: 44.275 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {doormat: 0.525, welcome: 1.75, neighbor1: 3.76, walked: 4.41, in1: 5.485, cop2: 7.27, then2b: 7.845, fucking1: 8.74, mailman: 9.695, whole3: 11.795, street3: 12.31, house4: 13.895, full: 14.835, flipped5: 16.665, mat5: 17.695, said5: 18.65, go5: 19.27, away5: 19.65, everyone: 20.72, fucking2: 21.37, left: 22.325, tried7: 24.245, inside: 25.52, couldnt: 27.06, own8: 28.985, fucking3: 29.41, house8: 30.365, tried9: 31.86, chimney9: 32.8, chimney10: 34.43, doormat10: 35.795, too10: 36.4, slept: 37.805, porch: 39.125, week: 40.55, flipped12: 42.38, mat12: 43.41, back12: 43.835};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His doormat said: *WELCOME.*',
  'So the neighbor *walked right in.*',
  'Then a cop. Then the *F•CKING mailman.*',
  'Then *the whole street.*',
  'His house was *full.*',
  'So he flipped the mat. It said: *GO AWAY.*',
  '*Everyone F•CKING left.*',
  'Then he tried *to go inside.*',
  'He couldn’t get into *his own F•CKING house.*',
  'He tried *the chimney.*',
  'The chimney had *a doormat too.*',
  'He slept on the porch. *For a week.*',
  'So he *flipped the mat back.*'];
