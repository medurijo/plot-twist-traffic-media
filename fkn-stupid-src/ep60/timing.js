// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.8, 5.12, 8.08, 10.72, 12.32, 13.76, 15.28, 17.92, 19.68, 23.2, 26.6], end: 27.92 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {perfect: 1.6, fell: 4.0, off: 4.24, fucking1: 6.0, gumdrop2: 6.8, glued: 8.36, icing3: 9.68, much: 11.2, icing4: 11.44, roof: 12.52, caved: 12.72, built6: 14.24, bigger: 14.44, giant: 15.6, fucking2: 16.304, gumdrop7: 16.72, neighbor: 18.24, bite: 19.04, cop9: 20.08, whole: 21.24, fucking3: 21.667, street: 22.16, ate: 23.44, everything: 23.76, except: 25.04, gumdrop10: 25.52, built11: 26.88, new: 27.2};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His gingerbread house *was perfect.*',
  'Then one gumdrop *fell off.*',
  'One. *F•CKING.* Gumdrop!',
  'So he glued it back. *With icing.*',
  'Way too *much icing.*',
  'The roof *caved in.*',
  'So he built *a bigger one.*',
  'With a giant *F•CKING gumdrop!*',
  'Then the neighbor *took a bite.*',
  'Then the cop. Then the *whole F•CKING street!*',
  'They ate everything. *Except one gumdrop.*',
  'So he built *a new house.*'];
