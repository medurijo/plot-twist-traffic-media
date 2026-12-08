// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.2, 5.28, 7.44, 11.36, 13.84, 16.16, 19.36, 22.16, 25.88, 28.44, 30.08, 32.52, 33.92], end: 36.4 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {book0: 0.88, overdue: 2.0, fine: 3.36, ten1: 4.12, cents1: 4.32, not: 5.64, have: 5.84, cents2: 6.6, changed: 7.76, date3: 8.6, fucking1: 9.664, crayon: 10.213, box4: 12.08, saw: 12.44, everything: 12.8, whistled: 14.0, police: 15.12, zipped: 16.64, speed: 17.52, shushed: 18.36, stuffed: 19.72, cop7: 20.32, slot: 21.28, late: 22.16, cop8: 23.12, forty: 23.76, fucking2: 24.307, years: 25.12, ran: 26.2, box9: 27.04, hopped: 27.28, swallowed: 28.64, whole: 29.2, burped: 30.68, both: 31.2, out11: 31.76, along: 32.52, book12: 33.12, new: 33.92, date13: 34.32, fucking3: 34.96, yesterday: 35.52};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His library book was *one day overdue.*',
  'The fine was *ten cents.*',
  'He did *not have ten cents.*',
  'So he changed the due date. *With a F•CKING crayon.*',
  'The book return box *saw everything.*',
  'It whistled for *the library police.*',
  'A cop zipped in at full speed, *and shushed him.*',
  'So he stuffed the cop *into the return slot.*',
  'Late fee for a cop? *Forty F•CKING years.*',
  'He ran. *The box hopped after him.*',
  'And *swallowed him whole.*',
  'Then it *burped them both back out.*',
  'Along with *his book.*',
  'New due date: *F•CKING yesterday.*'];
