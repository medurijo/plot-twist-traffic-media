// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 4.72, 6.64, 8.32, 11.52, 14.8, 17.12, 20.44, 23.0, 24.0, 26.92, 29.76, 32.64, 34.48, 37.977, 40.0], end: 44.16 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {opened0: 1.84, one0: 2.72, calendar0: 3.76, tiny: 5.2, choc1: 5.6, opened2: 6.96, two: 7.56, all3: 8.8, fucking1: 10.0, doors3: 10.48, days4: 12.12, nothing: 13.28, open4: 13.92, opened5: 15.28, door5: 16.36, choc6: 17.28, neighbor6: 18.56, towel: 19.4, next7: 20.44, cop7: 21.28, donut: 22.2, close: 23.0, enough: 23.2, chased: 24.4, fucking2: 25.187, light: 25.6, speed: 25.92, hid: 27.36, street: 29.0, every11: 29.76, every11b: 30.92, screaming: 31.2, last: 32.84, own: 33.68, inside: 34.48, cop13: 35.52, eating13: 36.2, calendar13: 37.12, whole: 38.16, fucking3: 38.48, calendar14: 38.96, bought: 40.48, new15: 40.72, swore: 41.76, only: 42.48, one15: 43.28, door15: 43.6};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['On December 1st he opened *door number one*',
  '*One tiny chocolate.*',
  'So he opened *door two.*',
  'Then all *24 F•CKING doors!*',
  '23 days to go. *Nothing left to open.*',
  'So he opened *the neighbor’s front door.*',
  'No chocolate. Just the neighbor. *In a towel.*',
  'Next door: *a cop, eating a donut.*',
  '*Close enough.*',
  'The cop chased him at *F•CKING light speed!*',
  'So he hid behind *every door on the street.*',
  'Every door. *Every screaming neighbor.*',
  'The last door *was his own.*',
  'Inside: the cop. *Eating his advent calendar.*',
  'The whole *F•CKING calendar!*',
  'So he bought a new one. *And swore he’d only open one.*'];
