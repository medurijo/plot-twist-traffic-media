// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.28, 6.8, 8.72, 11.44, 14.747, 17.12, 19.2, 21.707, 24.468, 26.32, 28.747], end: 29.76 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {built0: 0.36, snowman0: 0.64, beautiful: 1.92, cop1: 3.44, sprinted: 3.76, wheres: 4.88, fucking1: 5.584, permit1: 5.92, building: 6.8, permit2: 8.267, gave: 8.96, hat: 10.133, badge: 11.067, now: 11.44, cop4: 12.453, cops4: 13.08, permits4: 13.84, impersonating: 14.88, fucking5: 15.84, officer: 16.24, arrested: 17.6, snowman6: 18.36, put: 19.2, police: 19.68, heater: 20.64, on7: 20.96, melted: 21.84, fucking8: 23.12, evidence8: 23.52, destroying: 24.64, turned: 26.84, cop10: 27.28, snowman10: 27.92, built11: 28.88, new: 29.2};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He built a snowman. *A beautiful one.*',
  'A cop sprinted in. *Where’s the F•CKING permit?*',
  'Building *without a permit.*',
  'So he gave the snowman *a hat and a badge.*',
  'Now it was a cop. *Cops don’t need permits.*',
  'That’s impersonating *a F•CKING officer!*',
  'The cop *arrested the snowman.*',
  'Put it in the police car. *Heater on.*',
  'It melted. *All the F•CKING evidence!*',
  'That’s *destroying evidence.*',
  'So he turned the cop *into a snowman.*',
  'And built *a new one.*'];
