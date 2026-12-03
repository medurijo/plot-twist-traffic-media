// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.24, 2.8, 5.264, 7.12, 8.4, 10.16, 12.16, 14.0, 15.96, 18.16, 19.48, 21.04, 23.12, 25.84], end: 27.6 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {icicle0: 0.56, gutter0: 1.68, one1: 2.8, fucking1: 3.6, icicle1: 4.16, knocked: 5.32, off2: 5.68, broom: 6.16, two: 7.12, back3: 7.6, whacked: 8.76, gutter4: 9.48, thirty: 10.16, fucking2: 10.72, icicles5: 11.12, cop6: 12.32, help: 13.44, licked: 14.0, stuck: 15.12, turned: 16.24, heat: 16.64, hundred: 17.16, melted: 18.64, snow10: 19.88, roof: 20.4, all11: 21.04, onto: 21.92, him11: 22.24, night: 23.36, fucking3: 24.24, cold: 24.8, drop: 26.32, froze: 26.8};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['One icicle hung *from his gutter.*',
  'One. *F•CKING icicle!*',
  'He knocked it off *with a broom.*',
  'Two *grew back.*',
  'So he whacked *the whole gutter.*',
  'Thirty *F•CKING icicles!*',
  'A cop sprinted in *to help,*',
  'licked one, *and got stuck.*',
  'So he turned the heat up *to a hundred.*',
  'Everything *melted.*',
  'Even the snow *on the roof.*',
  'All of it. *Onto him.*',
  'That night it got *F•CKING cold again.*',
  'And one drop *froze.*'];
