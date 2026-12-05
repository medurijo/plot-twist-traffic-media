// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.72, 4.8, 8.4, 10.08, 11.52, 15.16, 17.36, 19.2, 22.16, 23.48, 25.6, 28.12], end: 29.76 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {doormat: 0.32, welcome: 1.6, neighbor1: 2.96, walked: 3.36, in1: 4.0, cop2: 5.24, then2b: 5.92, fucking1: 6.56, mailman: 7.28, whole3: 8.92, street3: 9.2, house4: 10.36, full: 10.8, flipped5: 11.88, mat5: 12.4, said5: 13.24, go5: 13.84, away5: 14.0, everyone: 15.16, fucking2: 15.747, left: 16.4, tried7: 17.72, inside: 18.44, couldnt: 19.36, own8: 20.2, fucking3: 20.56, house8: 21.547, tried9: 22.28, chimney9: 22.64, chimney10: 23.6, doormat10: 24.28, too10: 24.88, slept: 25.72, porch: 26.24, week: 27.28, flipped12: 28.44, mat12: 28.88, back12: 29.2};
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
