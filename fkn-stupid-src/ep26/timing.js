// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 4.24, 6.96, 9.04, 11.44, 12.96, 15.92, 17.84, 20.64, 21.893, 24.72, 27.76, 29.36, 31.6, 33.36], end: 35.84 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {snowman0: 0.8, fucking1: 2.147, inch0: 2.8, taller: 3.2, gave: 4.52, second: 5.68, head1: 6.16, added: 7.44, cone: 8.56, stacked: 9.36, ten: 9.92, heads: 10.92, ladder: 12.24, fell: 13.2, into: 14.16, window: 14.96, cop6: 16.08, check: 17.4, rolled: 18.16, biggest: 18.72, history: 19.84, over: 20.88, cop8: 21.52, way: 22.4, fucking2: 23.12, lift: 24.32, climbed: 25.04, became: 25.92, himself: 26.72, sun: 28.44, out: 28.8, fucking3: 30.227, melted: 30.72, except: 31.6, snowman13: 32.48, built: 33.68, new: 34.0, one14: 34.8, shorter: 35.32};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['The neighbor’s snowman was one *F•CKING inch taller.*',
  'So he gave his snowman *a second head.*',
  'The neighbor added *a traffic cone.*',
  'So he stacked *ten more heads.*',
  'The neighbor *got a ladder.*',
  'And fell off. *Into his own window.*',
  'A cop came running *to check.*',
  'So he rolled the *biggest snowball in history.*',
  'Right *over the cop.*',
  'But it was way too *F•CKING heavy* to lift.',
  'So he climbed up and *became the head himself.*',
  'Then the *sun came out.*',
  'Everything *F•CKING melted.*',
  'Except *the neighbor’s snowman.*',
  'So he built a new one. *One inch shorter.*'];
