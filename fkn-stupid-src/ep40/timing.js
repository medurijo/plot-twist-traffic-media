// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 2.96, 4.56, 6.4, 8.12, 10.48, 12.16, 15.2, 16.96, 19.36, 21.2, 23.68, 25.627, 27.68], end: 29.52 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {water0: 0.72, flower0: 1.84, nothing: 3.12, out1: 3.76, looked: 4.88, hose2: 5.4, cop3: 6.56, standing: 7.04, it3: 7.6, eating: 8.12, fucking1: 8.944, donut: 9.656, asked: 10.8, move: 11.48, water6: 12.4, hit: 12.64, fucking2: 13.74, face: 15.032, hose7: 15.4, crazy: 16.08, sprayed: 17.2, neighbor: 17.76, over: 18.0, house8: 18.92, grabbed: 19.52, both: 20.28, hands: 20.48, now10: 21.2, fucking3: 22.0, flying: 22.56, water11: 24.4, ran: 24.64, out11: 24.88, landed: 25.8, flower12: 27.04, really: 28.16, needed: 28.48, water13: 28.96};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['He wanted to water *one little flower.*',
  'But *nothing* came out.',
  'So he *looked into the hose.*',
  'A cop was *standing on it.*',
  'Eating a *F•CKING donut.*',
  'So he *asked him to move.*',
  'The water hit him right in the *F•CKING face.*',
  'The hose *went crazy.*',
  'It sprayed the neighbor *over his own house.*',
  'He grabbed it *with both hands.*',
  'Now he was *F•CKING flying.*',
  'Then the water *ran out.*',
  'He landed *right on the flower.*',
  'Now it really needed *some water.*'];
