// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.72, 5.76, 7.36, 8.8, 10.8, 12.24, 14.16, 15.28, 18.24, 20.8, 24.0, 26.64, 28.4, 31.744], end: 34.0 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {hit0: 0.72, snowball0: 1.6, assault: 3.0, fucking1: 4.256, weapon: 4.64, threw: 6.04, back2: 6.64, right3: 7.36, face3: 7.96, built4: 9.36, fort4: 9.92, built5: 10.96, bigger: 11.28, fort5: 11.6, fucking2: 12.627, cannon: 13.04, first: 14.16, shot: 14.48, recoil: 15.48, launched: 16.0, own: 16.96, wall: 17.28, cop9: 18.48, sprinted: 18.72, stop: 19.64, war: 20.0, stood: 21.04, middle: 21.68, both: 22.48, fired: 23.12, cop11: 24.24, fucking3: 25.04, snowman: 25.44, gave: 26.8, carrot: 27.2, nose: 27.56, peace: 29.24, shook: 29.84, hands: 30.2, fence: 30.76, neighbor14: 31.92, more: 32.88, snowball14: 33.2};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His neighbor hit him *with one snowball.*',
  'That’s assault. *With a F•CKING weapon!*',
  'So he *threw one back.*',
  '*Right in the face.*',
  'The neighbor built *a snow fort.*',
  'He built *a bigger fort.*',
  '*With a F•CKING cannon!*',
  '*First shot.*',
  'The recoil launched him *into his own wall.*',
  'A cop sprinted in *to stop the war.*',
  'He stood right in the middle. *Both sides fired.*',
  'The cop became *a F•CKING snowman.*',
  'They gave him *a carrot nose.*',
  'Then they made peace, *and shook hands over the fence.*',
  'But the neighbor had *one more snowball.*'];
