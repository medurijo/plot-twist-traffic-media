// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.68, 7.76, 10.24, 13.36, 15.96, 18.24, 20.36, 21.92, 24.28, 25.84, 27.68, 29.28, 32.0, 33.64], end: 36.72 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {morning0: 0.4, plow0: 1.68, buried0: 2.08, car0: 2.64, dug: 4.0, two: 5.52, fucking1: 5.987, hours: 6.88, next: 7.76, buried2: 8.96, waited: 10.56, night: 11.28, shovel: 12.36, came4: 13.92, shoveled: 14.72, faster: 15.08, buried5: 16.72, itself: 17.04, cop6: 18.44, sprinting: 18.96, complain: 19.6, buried7: 20.72, too: 21.12, stole: 22.32, fucking2: 23.02, plow8: 23.582, plowed: 24.48, street: 25.2, giant: 26.56, pile: 26.96, top: 28.08, car11: 28.64, buried12: 29.56, fucking3: 30.627, car12: 31.12, gave: 32.32, back: 33.12, dug14: 33.813, out14: 34.48, just: 35.12, time: 35.68, morning14: 36.16};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['Every morning, the snow plow *buried his car.*',
  'So he dug it out. For two *F•CKING hours.*',
  'Next morning. *Buried again.*',
  'So he waited all night. *With a shovel.*',
  'The plow came. *He shoveled faster.*',
  'Until the plow *buried itself.*',
  'A cop came sprinting *to complain.*',
  'And got *buried too.*',
  'So he stole the *F•CKING plow.*',
  'And plowed *the whole street.*',
  'Into *one giant pile.*',
  'Right on top *of his car.*',
  'He buried his own *F•CKING car.*',
  'So he *gave the plow back.*',
  'And dug his car out. *Just in time for the morning.*'];
