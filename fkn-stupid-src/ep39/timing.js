// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.04, 6.4, 8.32, 10.32, 12.72, 15.76, 17.56, 20.0, 22.4, 25.307, 27.64, 30.48, 31.96], end: 33.36 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {parked0: 0.36, front0: 1.2, hydrant0: 2.0, one1: 3.04, fucking1: 3.587, minute: 4.08, ticket1: 5.36, moved: 7.08, hydrant2: 7.48, cop3: 8.48, went: 8.8, space3: 9.2, put4: 10.48, next4: 11.24, police4: 11.64, car4: 12.0, now5: 12.72, fucking2: 13.904, illegally: 14.347, parked5: 14.96, gave: 16.28, ticket6: 16.853, came7: 17.92, down7: 18.48, very: 19.04, wet: 19.28, pushed: 20.16, onto: 20.96, geyser: 21.44, now9: 22.4, car9: 22.96, fucking3: 23.68, space9: 25.096, whole10: 25.48, street10: 25.68, lake: 26.8, swam: 28.08, put11: 28.96, back11: 29.68, car12: 30.76, came12: 31.0, down12: 31.44, right13: 31.96, front13: 32.32, hydrant13: 32.76};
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
