// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.16, 3.44, 7.76, 9.44, 12.24, 15.36, 17.04, 20.0, 21.92, 23.52, 25.2, 28.8, 31.68, 33.84], end: 36.64 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {branch: 0.4, tree0: 1.44, hung: 1.92, fence0: 2.6, onto: 3.44, property: 4.16, fucking1: 5.68, trespassing1: 6.608, sawed: 8.24, off: 8.64, sawing: 9.6, vandalism: 11.04, taped4: 12.72, on4: 13.36, upside: 14.12, down4: 14.48, still: 15.36, trespassing5: 15.76, moved6: 17.36, fucking2: 18.467, fence6: 19.032, tree7: 20.44, side: 21.2, so8: 22.08, neighbor8: 22.56, called: 24.0, cops9: 24.36, sprinted: 25.6, fast: 26.72, ran: 27.28, up10: 27.84, tree10: 28.08, cut: 29.12, down11: 29.36, fucking3: 30.307, tree11: 31.08, made: 32.08, put: 32.44, everything: 32.8, taped13: 34.16, tree13: 34.52, up13: 34.96, moved13: 35.56, fence13: 35.88, back13: 36.16};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['One branch of the neighbor’s tree *hung over his fence.*',
  'Onto his property. *That’s F•CKING trespassing.*',
  'So he *sawed it off.*',
  'But sawing someone’s tree *is vandalism.*',
  'So he taped it back on. *Upside down.*',
  '*Still trespassing.*',
  'So he moved the *whole F•CKING fence.*',
  'Now the tree was *on his side.*',
  'And so was *the neighbor.*',
  'The neighbor *called the cops.*',
  'The cop sprinted in so fast, *he ran right up the tree.*',
  'So he cut down the *whole F•CKING tree.*',
  'The cop made him *put everything back.*',
  'So he taped the tree back up, *and moved the fence back.*'];
