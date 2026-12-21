// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.92, 7.904, 9.587, 12.4, 14.952, 16.64, 21.013, 24.027, 26.32, 27.84, 30.48], end: 32.32 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {fat: 0.24, red: 1.04, climbing0: 2.04, chimney: 2.92, christmas: 4.48, big: 5.92, fucking1: 6.307, sack1: 6.88, breaking: 8.24, entering: 8.56, climbed: 9.84, pulled: 10.8, boots: 11.64, santa4: 12.4, popped: 12.8, fucking2: 13.653, cork: 14.08, arrested5: 15.04, santa5: 15.68, searched: 17.2, sack6: 17.72, present: 18.8, name: 20.0, opened: 21.2, four: 22.0, early: 22.56, coal8: 24.027, lump: 24.32, fucking3: 25.027, coal8b: 25.44, cop9: 26.48, sprinted: 26.8, arrested10: 28.0, assaulting: 29.04, santa10: 29.6, santa11: 30.72, back: 31.44, work: 31.76};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['A fat man in a red suit *was climbing into his chimney.*',
  'Right before Christmas. *With a big F•CKING sack!*',
  'That’s *breaking and entering.*',
  'So he climbed up and *pulled him out by the boots.*',
  'Santa popped out *like a F•CKING cork!*',
  'He *arrested Santa.*',
  'Then he searched the sack. One present. *With his name on it.*',
  'He opened it. *Four days early.*',
  'Coal. *A lump of F•CKING coal!*',
  'A cop *sprinted in.*',
  'And arrested him. *For assaulting Santa.*',
  'So Santa *got back to work.*'];
