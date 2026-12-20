// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.16, 3.52, 8.0, 10.08, 12.64, 14.16, 16.64, 20.4, 22.56, 24.32, 27.2, 28.56, 30.56, 32.08], end: 33.44 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {christmas0: 0.96, again: 2.08, found: 4.24, globe1: 4.88, own: 6.16, inside: 7.08, tiny: 8.88, shake: 9.28, started: 10.4, fucking1: 11.107, snowing: 11.6, more: 13.16, snow4: 13.36, shook5: 14.4, fucking2: 15.2, maraca: 15.64, whole: 16.88, shook6: 17.68, neighbor: 18.64, fell6: 19.12, window: 19.96, cop: 20.56, sprinted: 20.88, stop: 21.68, turned8: 22.92, upside: 23.2, down: 23.6, everybody: 24.48, fell9: 25.12, fucking3: 25.76, sky: 26.64, turned10: 27.36, back: 28.04, perfect: 28.56, white: 29.12, christmas11: 29.88, globe12: 30.88, slipped: 31.28, snow13: 32.32, gone: 32.88};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['No snow for Christmas. *Again.*',
  'Then he found a snow globe. *With his own street inside.*',
  'He gave it *one tiny shake.*',
  'And it started *F•CKING snowing!*',
  'A little *more snow.*',
  'He shook it like a *F•CKING maraca!*',
  'The whole street shook. *The neighbor fell out of his window.*',
  'A cop sprinted in *to stop him.*',
  'So he turned it *upside down.*',
  'And everybody fell into the *F•CKING sky!*',
  'He turned it *back.*',
  'Perfect *white Christmas.*',
  'Then the globe *slipped.*',
  'And the snow *was gone.*'];
