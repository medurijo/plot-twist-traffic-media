// ---------- timeline (word-exact from ElevenLabs transcript, ep4 take1) ----------
const TIM = window.TIM || { L: [0.08, 3.12, 6.08, 7.84, 10.08, 11.52, 13.12, 14.56, 16.88, 19.92, 22.88, 24.72, 27.2, 29.6], end: 30.72 };
const NOFF = .15; const P = TIM.L.map(x => x + NOFF); const NEND = TIM.end + NOFF; const TAIL = 1.2; const T_END = NEND + TAIL;
const WD = {doorbell: 0.36, camera0: 0.72, saw: 1.12, suspicious: 1.44, man: 2.16, creeping: 3.12, fucking1: 4.32, porch: 5.176, called2: 6.44, cops2: 6.72, cop3: 8.0, there: 8.4, one3: 8.96, second3: 9.2, watched: 10.28, video: 10.76, looked: 12.16, him5: 12.48, arrested6: 13.28, him6: 13.76, camera7: 15.2, caught7: 15.68, cop7: 16.08, called8: 17.28, fucking2: 18.32, cop8: 19.24, second9: 20.24, zipped: 20.8, cuffed: 21.56, first: 22.04, camera10: 23.2, caught10: 23.44, too: 23.92, everybody: 24.96, arrested11: 25.6, everybody2: 24.96, smashed: 27.44, fucking3: 28.144, camera12: 29.072, bought: 29.76, better: 30.12, one13: 30.32};
for (const k in WD) WD[k] += NOFF;
const ph = t => { let i = 0; for (let k = 0; k < P.length; k++) if (t >= P[k]) i = k; return i; }; const pend = i => P[i + 1] ?? NEND; const pu = (t, i) => clamp((t - P[i]) / (pend(i) - P[i])); const at = (i, f) => P[i] + (pend(i) - P[i]) * f;
const CAPS = ['His doorbell camera saw *a suspicious man.*',
  'Creeping around his *F•CKING porch.*',
  'So he *called the cops.*',
  'The cop was there *in one second.*',
  'He *watched the video.*',
  'Then he *looked at him.*',
  'And *arrested him.*',
  'Then the camera *caught the cop.*',
  'So he called the cops *on the F•CKING cop.*',
  'A second cop zipped in and *cuffed the first one.*',
  'The camera *caught him too.*',
  'So *everybody arrested everybody.*',
  'He smashed the *F•CKING camera.*',
  'And bought *a better one.*'];
