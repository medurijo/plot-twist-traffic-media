// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.28, 6.96, 8.48, 10.16, 11.92, 13.76, 18.0, 20.24, 23.04, 25.12, 27.28, 29.28, 31.44, 33.126, 35.44], end: 37.6 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {leaf0: 1.76, one1: 3.28, single: 4.24, fucking1: 5.12, leaf1: 5.92, trimmed2: 7.32, off: 7.6, lower: 9.72, trimmed4: 10.52, side4: 11.12, middle: 12.36, tall: 12.96, kept: 14.04, tiny: 15.76, fucking2: 16.387, cube: 16.96, stormed: 18.56, complain: 19.28, hair: 20.72, strand: 21.52, out8: 22.56, sprinted: 23.52, stop: 24.36, donut: 25.48, round: 26.2, enough: 26.4, noticed: 27.84, head: 28.56, three: 29.28, fucking3: 29.827, corners: 30.32, snip: 31.44, perfect1: 33.126, everything14: 33.36, overnight: 35.44, grew: 36.8, back: 37.04};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His neighbor’s hedge had *one leaf sticking out.*',
  'One. Single. *F•CKING. Leaf.*',
  'So he *trimmed it off.*',
  'Now that side *was lower.*',
  'So he trimmed *the other side.*',
  'Now the middle *was too tall.*',
  'He kept trimming until it was *one tiny F•CKING cube.*',
  'The neighbor *stormed out to complain.*',
  'But his hair had *one strand sticking out.*',
  'A cop sprinted in *to stop him.*',
  'His donut *wasn’t round enough.*',
  'Then he noticed *his own head.*',
  'Three *F•CKING corners.*',
  '*Snip.*',
  'Perfect. *Everything was perfect.*',
  'Overnight, *everything grew back.*'];
