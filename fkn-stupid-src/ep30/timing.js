// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.24, 2.72, 6.0, 7.36, 9.12, 11.12, 14.64, 17.28, 19.84, 21.52, 23.36, 26.12, 27.627, 29.92, 31.96], end: 34.08 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {ice0: 1.04, sidewalk0: 1.72, slipped: 2.96, fucking1: 4.467, time: 4.96, salted: 6.44, little: 7.6, salt3: 8.16, neighbor: 9.4, slipped4: 9.68, salt4: 10.32, melted: 11.48, fucking2: 12.867, flame: 13.36, whole: 15.2, puddle: 16.507, cop7: 17.6, sprinting: 18.16, complain: 18.8, sun: 20.36, down: 20.88, everything: 21.76, froze: 22.32, giant: 23.84, fucking3: 24.48, rink: 25.36, skates: 26.8, played: 27.8, curling: 28.04, cop12: 29.04, morning: 30.08, melted13: 31.04, except: 31.96, fucking4: 32.867, patch: 33.36};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['One patch of ice *on his sidewalk.*',
  'He slipped. One *F•CKING time.*',
  'So he *salted it.*',
  'With a little *more salt.*',
  'The neighbor *slipped on the salt.*',
  'So he melted it all, with a *F•CKING flamethrower.*',
  'Now the whole sidewalk *was a puddle.*',
  'A cop came sprinting *to complain.*',
  'Then the sun *went down.*',
  'And everything *froze.*',
  'One giant *F•CKING ice rink.*',
  'So he put on *skates.*',
  'And played curling. *With the cop.*',
  'By morning, *it all melted.*',
  'Except one *F•CKING patch.*'];
