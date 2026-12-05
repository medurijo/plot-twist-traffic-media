// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.1, 4.84, 8.94, 11.845, 14.66, 19.355, 23.865, 27.015, 30.45, 34.34, 38.49, 42.425, 47.075, 49.465], end: 52.255 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {parked0: 0.48, front0: 1.935, hydrant0: 3.635, one1: 4.84, fucking1: 5.265, minute: 6.22, ticket1: 7.78, moved: 9.7, hydrant2: 10.64, cop3: 12.27, went: 12.695, space3: 13.545, put4: 15.04, next4: 16.495, police4: 17.77, car4: 18.33, now5: 19.355, fucking2: 21.055, illegally: 22.01, parked5: 22.705, gave: 24.625, ticket6: 25.855, came7: 27.865, down7: 28.335, very: 28.955, wet: 29.425, pushed: 30.875, onto: 32.285, geyser: 33.18, now9: 34.34, car9: 35.19, fucking3: 36.42, space9: 37.375, whole10: 38.915, street10: 39.43, lake: 41.355, swam: 43.185, put11: 44.55, back11: 46.005, car12: 47.5, came12: 47.925, down12: 48.395, right13: 49.465, front13: 50.36, hydrant13: 51.68};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He parked right in front of *a fire hydrant.*',
  'One *F•CKING minute* later: *a ticket.*',
  'So he *moved the hydrant.*',
  'The cop *went to space.*',
  'He put the hydrant *next to the police car.*',
  'Now the cop was *F•CKING illegally parked.*',
  'So he *gave him a ticket.*',
  'The cop came down. *Very wet.*',
  'And pushed his car *onto the geyser.*',
  'Now his car was in *F•CKING space.*',
  'The whole street *turned into a lake.*',
  'So he swam over and *put the hydrant back.*',
  'His car *came down.*',
  'Right in front of *the hydrant.*'];
