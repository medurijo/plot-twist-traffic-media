// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 4.08, 7.52, 10.16, 11.92, 14.96, 16.72, 18.88, 22.56, 26.32, 28.24, 30.96], end: 33.04 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {cart0: 0.64, street0: 1.68, nobody: 2.64, bumped: 4.24, car1: 4.72, tiny: 6.08, scratch1: 6.48, hit: 7.52, fucking1: 8.32, run: 8.88, arrested: 10.48, cart3: 11.24, took: 12.4, off: 12.64, cuffed: 13.92, right: 14.96, neighbors: 15.56, yard: 16.0, cop6: 16.88, sprinted: 17.2, stop: 17.92, scooped: 18.88, now: 19.88, fucking2: 21.056, cart7: 21.36, too: 21.8, three: 22.56, men: 23.28, one8: 24.0, wobbly: 24.4, fucking3: 25.04, wheel: 25.52, straight: 26.32, police: 27.04, car9: 27.52, gave: 28.64, ticket: 29.2, scratch10: 30.0, quietly: 31.8, rolled11: 32.28, away: 32.6};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['A shopping cart rolled down his street. *Nobody pushing it.*',
  'It bumped his car. *One tiny scratch.*',
  'Hit and *F•CKING run!*',
  'So he *arrested the cart.*',
  'The cart took off. *With him cuffed to it.*',
  'Right through *the neighbor’s yard.*',
  'A cop sprinted in *to stop them.*',
  'Scooped. Now the cop was in the *F•CKING cart too!*',
  'Three grown men. *One wobbly F•CKING wheel!*',
  'Straight into *the police car.*',
  'The cop gave him a ticket. *For the scratch.*',
  'And the cart *quietly rolled away.*'];
