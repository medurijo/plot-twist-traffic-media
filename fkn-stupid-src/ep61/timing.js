// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.32, 4.64, 6.427, 8.48, 11.84, 14.56, 16.48, 17.92, 19.6, 20.96, 24.756, 27.12], end: 30.24 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {drew: 2.04, fucking1: 3.107, name0: 3.6, bought: 4.92, present1: 6.053, hid: 6.56, himself2: 7.36, found: 9.16, fucking2: 10.32, surprise: 10.72, sprinted: 12.32, fraud: 13.72, gave5: 14.84, cop5: 16.08, bribing6: 16.48, officer: 17.04, gave7: 18.56, back7: 19.2, bribing8: 19.6, civilian: 20.08, passed: 21.24, forth: 22.08, fucking3: 23.2, night: 23.68, morning: 24.88, opened: 25.76, together: 26.16, slip: 28.187, own11: 29.28, name11: 29.6};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['Secret Santa. *He drew his own F•CKING name.*',
  'So he bought himself *a present.*',
  'And hid it. *From himself.*',
  'Then he found it. *What a F•CKING surprise!*',
  'The cop sprinted in. *That’s fraud.*',
  'So he gave the present *to the cop.*',
  'Bribing *an officer.*',
  'So the cop *gave it back.*',
  'Bribing *a civilian.*',
  'They passed it back and forth. *All F•CKING night.*',
  'Christmas morning, *they opened it together.*',
  'Inside was a slip. *With his own name.*'];
