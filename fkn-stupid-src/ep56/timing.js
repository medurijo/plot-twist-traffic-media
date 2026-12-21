// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 4.373, 8.72, 10.467, 14.053, 16.8, 18.827, 20.385, 22.48, 24.64, 28.16, 30.56], end: 33.04 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {frozen0: 1.12, thin: 2.64, ice0: 3.44, scraped: 4.48, hour: 5.2, tiny: 6.48, fucking1: 7.12, peephole: 7.68, poured: 9.16, hot2: 9.44, water: 9.6, whole3: 10.56, fucking2: 10.96, froze3: 11.76, cube: 13.28, hit: 14.12, hammer4: 15.68, bounced: 15.92, plugged: 17.24, dryer5: 17.92, ten: 18.96, dryers6: 19.44, power: 21.2, out: 21.76, cop8: 22.56, sprinted: 22.96, yell: 23.68, hot9: 25.2, fucking3: 25.68, air: 26.24, melted: 27.36, clear: 28.16, finally: 29.52, night: 30.8, fell: 31.12, froze11: 32.2, again: 32.48};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His windshield was frozen. *One thin layer of ice.*',
  'He scraped for an hour. *One tiny F•CKING peephole!*',
  'So he poured *hot water on it.*',
  'The whole *F•CKING car froze!* Into an ice cube.',
  'He hit it with a hammer. *The hammer bounced.*',
  'So he plugged in *a hair dryer.*',
  'Then *ten hair dryers.*',
  'The whole street’s *power went out.*',
  'A cop sprinted in *to yell at him.*',
  'So much hot *F•CKING air,* the ice melted.',
  'Clear windshield. *Finally.*',
  'Then night fell. *And it froze again.*'];
