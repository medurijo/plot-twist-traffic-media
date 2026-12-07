// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.24, 3.04, 6.48, 9.32, 11.84, 14.48, 16.987, 19.64, 21.44, 24.32, 26.44, 29.0, 31.72, 35.12], end: 37.68 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {checked0: 1.56, mailbox0: 1.92, every1: 3.28, fucking1: 4.867, empty: 5.707, waited: 6.8, all: 8.0, night: 8.4, six: 9.52, mailman3: 10.16, zipped: 10.72, past: 11.04, filled: 12.0, neighbors: 12.4, instead: 13.36, ripped: 14.84, out5: 15.84, ground: 16.24, planted: 17.12, right6: 17.76, way: 18.8, mailman7: 19.76, jumped: 20.32, over: 20.64, fucking2: 21.907, became: 22.768, mailbox8: 23.52, mouth: 24.32, open: 24.64, flag: 25.44, up9: 25.68, stuffed: 27.12, full: 27.76, flyers: 28.08, pizza: 29.0, coupons: 29.92, one11: 30.8, cop11: 31.04, finally: 32.04, real: 33.04, fucking3: 33.667, letter: 34.528, said: 35.28, please: 36.16, mailbox13: 37.04};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['Every day, he *checked his mailbox.*',
  'And every day, it was *F•CKING empty.*',
  'So he waited next to it, *all night.*',
  'At six, the mailman *zipped past.*',
  'And filled the *neighbor’s mailbox instead.*',
  'So he *ripped his mailbox* out of the ground.',
  'And planted it right *in the mailman’s way.*',
  'The mailman *jumped over it.*',
  'So he F•CKING *became the mailbox.*',
  '*Mouth open. Flag up.*',
  'The mailman stuffed him *full of flyers.*',
  'Pizza menus. Coupons. *One cop.*',
  'And finally, one real *F•CKING letter.*',
  'It said: *please check your mailbox.*'];
