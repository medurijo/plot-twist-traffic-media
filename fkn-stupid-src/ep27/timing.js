// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.84, 7.68, 11.04, 13.12, 14.48, 16.56, 19.04, 21.28, 24.56, 26.64, 27.92, 29.92, 33.04, 35.2], end: 37.6 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {sign: 0.64, lawn0: 1.12, keep: 2.08, grass0: 2.64, realized: 4.16, door: 5.72, behind: 6.2, walking2: 7.68, fucking1: 9.187, trespassing2: 10.027, vaulted: 11.64, over3: 12.28, one4: 13.12, short: 13.6, arrested5: 15.12, himself5: 15.52, cop6: 16.72, sprinting: 17.28, across: 17.84, arrested7: 19.68, too: 20.48, partner: 21.84, parked: 22.32, fucking2: 23.2, grass8: 24.067, rolled: 25.04, whole: 25.76, everyone: 26.96, kicked: 28.16, neighbors: 28.8, yard: 29.36, nograss: 30.16, fucking3: 31.347, trespassing12: 32.107, planted: 33.48, new: 34.32, walking14: 35.2, backwards: 35.6, without: 36.32, stepping: 36.72};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He put a sign on his lawn. *Keep off the grass.*',
  'Then he realized... his front door was *behind the grass.*',
  'Walking on it? That’s *F•CKING trespassing.*',
  'So he *pole-vaulted* over it.',
  '*One inch short.*',
  'So he *arrested himself.*',
  'A cop came sprinting *across the lawn.*',
  'So the cop *arrested himself too.*',
  'Then his partner parked on the *F•CKING grass.*',
  'So he rolled up *the whole lawn.*',
  'With *everyone on it.*',
  'And kicked it *into the neighbor’s yard.*',
  'No grass. *No F•CKING trespassing.*',
  'So he planted a *brand new lawn.*',
  'Walking backwards. *Without stepping on it.*'];
