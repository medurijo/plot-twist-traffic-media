// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.4, 5.2, 6.64, 7.76, 9.52, 12.0, 14.24, 16.72, 18.72, 20.0, 22.88, 24.32], end: 26.16 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {carolers: 0.08, sang0: 0.68, door0: 1.52, disturbing: 2.8, fucking1: 3.6, peace: 4.08, sang2: 5.52, back2: 5.84, louder: 6.64, brought4: 7.973, bigger: 8.32, choir4: 8.64, brought5: 9.72, fucking2: 10.24, megaphone: 10.72, neighbors: 12.2, window: 12.68, exploded: 12.96, cop7: 14.4, sprinted: 14.72, stop7: 15.56, noise: 15.84, started: 17.28, singing: 17.707, too: 18.0, harmony: 18.88, arrested: 20.24, whole: 21.0, fucking3: 21.347, choir10: 21.76, silent: 22.88, night11: 23.36, next: 24.52, night12: 24.72, back12: 25.76};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['Carolers sang *outside his door.*',
  'That’s disturbing *the F•CKING peace!*',
  'So he *sang back.*',
  '*Louder.*',
  'They brought *a bigger choir.*',
  'He brought a *F•CKING megaphone!*',
  'The neighbor’s window *exploded.*',
  'A cop sprinted in *to stop the noise.*',
  'Then he started *singing too.*',
  '*In harmony.*',
  'So he arrested *the whole F•CKING choir.*',
  '*Silent night.*',
  'The next night, *they were back.*'];
