// ---------- 2D overlay ----------
function comic(t, t0, dur, txt, x, y, col, rot = -.08, sz = 120) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .12)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(x, y); g2.rotate(rot + Math.sin(d * 30) * .03); g2.scale(s, s);
  g2.font = `900 ${sz}px "Inter Display"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = sz * .22; g2.strokeStyle = '#1b1b20'; g2.strokeText(txt, 0, 0); g2.fillStyle = col; g2.fillText(txt, 0, 0); g2.restore(); }
function badge(t, label, n, col = '#fff') { g2.save(); g2.translate(790, 300); g2.rotate(.05); g2.fillStyle = '#1b2a44'; g2.fillRect(-230, -95, 460, 190); g2.strokeStyle = '#ffd23a'; g2.lineWidth = 10; g2.strokeRect(-230, -95, 460, 190);
  g2.fillStyle = '#ffd23a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '800 40px "Inter Display"'; g2.fillText(label, 0, -48); g2.font = '900 104px "Inter Display"'; g2.fillStyle = col; g2.fillText(String(n), 0, 30); g2.restore(); }
function post(t, L, cam) { const v = g2.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,20,40,${.28 + L.k * .25})`); g2.fillStyle = v; g2.fillRect(0, 0, W, H);
  g2.save(); g2.globalCompositeOperation = 'soft-light'; const gr = g2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,150,110,.22)'); gr.addColorStop(1, 'rgba(90,80,160,.2)'); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore();
  const d = t - cam.st; if (d < .07 && cam.shot > 0) { g2.fillStyle = `rgba(255,255,255,${(1 - d / .07) * .16})`; g2.fillRect(0, 0, W, H); } }
function sparkle(t, t0, dur, pts) { const d = t - t0; if (d < 0 || d > dur) return; pts.forEach(([x, y, s], k) => { const a = Math.sin(clamp(d / dur) * Math.PI) * (.6 + .4 * Math.sin(t * 20 + k)); const r = s * a; g2.save(); g2.translate(x, y); g2.rotate(t * 2 + k); g2.fillStyle = '#fffbe0'; g2.beginPath();
  for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * .22 : r; const an = j * Math.PI / 4; g2.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g2.closePath(); g2.fill(); g2.restore(); }); }
function snow2d(t, a = 1) { for (let k = 0; k < 110; k++) { const sp = 70 + hsh(k, 3) * 110, x = ((hsh(k, 1) * W + Math.sin(t * 1.3 + k) * 40) % W + W) % W, y = ((hsh(k, 2) * H + t * sp) % H + H) % H, r = 2.5 + hsh(k, 4) * 5; g2.fillStyle = `rgba(255,255,255,${(.45 + .4 * hsh(k, 5)) * a})`; g2.beginPath(); g2.arc(x, y, r, 0, 6.283); g2.fill(); } }
function rays(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; g2.translate(980, 120); for (let k = 0; k < 12; k++) { g2.rotate(Math.PI * 2 / 12); g2.fillStyle = `rgba(255,236,170,${.13 * a * (.6 + .4 * Math.sin(t * 3 + k))})`; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(1500, -90); g2.lineTo(1500, 90); g2.closePath(); g2.fill(); }
  const gr = g2.createRadialGradient(0, 0, 10, 0, 0, 520); gr.addColorStop(0, `rgba(255,250,220,${.9 * a})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 0, 520, 0, 6.283); g2.fill(); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_W1, T_PC1, T_CD1]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 20; } return 0; })();
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t; const i = ph(t);
  comic(tl, WD.red0 + .1, .9, 'RED', 760, 560, '#ff5a4a', .05, 120); comic(tl, T_STEP, .7, 'step', 300, 1060, '#fff', -.05, 90);
  if (t >= P[14] && t < NEND) { comic(t, P[14] + .1, .6, 'ZIP', 300, 1060, '#fff', -.05, 100); comic(t, WD.exactly + .2, .8, 'perfect', 760, 1060, '#fff', .05, 80); comic(t, WD.green + .1, .9, 'still red', 540, 560, '#ff5a4a', .04, 100); }
  comic(t, T_W1, .5, 'VROOM', 540, 520, '#fff', -.05, 140); comic(t, WD.jay + .3, .8, 'gulp', 760, 1060, '#fff', .05, 90);
  comic(t, T_BACK, .5, 'hop', 300, 1060, '#fff', -.05, 90); comic(t, WD.red2 + .1, .8, 'STILL RED', 540, 560, '#ff5a4a', .05, 110);
  comic(t, T_PEEL, 1.1, 'RRRRRIP', 540, 520, '#fff', -.04, 130); comic(t, T_PEEL + 1.3, .8, 'mine', 760, 1060, '#ffd23a', .05, 90);
  comic(t, P[4] + .75, .7, 'SKRRT', 300, 560, '#fff', -.05, 120); comic(t, P[4] + 1.1, .7, 'thank you', 760, 1060, '#fff', .05, 80);
  comic(t, P[5] + .8, .9, 'after you', 300, 1060, '#fff', -.05, 80);
  comic(t, P[6] + .15, .9, 'ZOOOOM', 540, 540, '#ffd23a', .05, 140); comic(t, T_COP, .5, 'SKRRT', 300, 1060, '#fff', -.05, 110);
  comic(t, T_RUN0, .9, 'ZOOM', 760, 560, '#ffd23a', .05, 120); comic(t, P[8] + 1.4, .6, 'slap', 300, 1060, '#fff', -.05, 90); comic(t, P[8] + 2.3, .6, 'slap', 760, 1060, '#fff', .05, 90);
  comic(t, T_CA1 - .3, .7, 'SKRRT', 540, 520, '#fff', -.05, 130); comic(t, T_CB1 - .1, .7, 'HONK', 760, 1060, '#ffd23a', .05, 110);
  comic(t, T_PC1, .7, 'CRUNCH', 540, 520, '#fff', .05, 140); comic(t, T_FLY + .2, .7, 'aaaa', 760, 1060, '#fff', .05, 90);
  comic(t, WD.stripes11 + .05, .9, '...', 760, 560, '#fff', .05, 140); comic(t, WD.road + .1, 1.0, 'HONK HONK', 300, 1060, '#ffd23a', -.05, 100);
  comic(t, T_LIE + .1, .6, 'FLOP', 540, 520, '#fff', -.05, 130); comic(t, T_CD1 - .2, .6, 'SKRRT', 760, 1060, '#fff', .05, 110); comic(t, T_CD1 + .4, 1.0, 'stripe', 300, 560, '#ffd23a', -.05, 100);
  comic(t, P[13] + .3, 1.0, 'WHOOSH', 540, 520, '#fff', -.04, 120); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .1], ['beep', WD.red0], ['beep', WD.red0 + .5], ['step', T_STEP], ['whoosh', T_W1 - .25], ['engine', T_W1 - .6, 1.0], ['sting', WD.fucking1], ['gulp', WD.jay + .3],
  ['hop', T_BACK], ['step', T_BACK + .3], ['whoosh', T_W2 - .2], ['beep', WD.red2], ['beep', WD.red2 + .4],
  ['tape', T_PEEL], ['rollr', T_PEEL, 1.1], ['pop', T_PEEL + 1.25],
  ['step', P[4] + .3], ['skid', P[4] + .5], ['honk', P[4] + .9], ['slap', P[4] + .4], ['slap', P[4] + .8],
  ['slap', P[5] + .4], ['slap', P[5] + .9], ['step', P[5] + .5], ['step', P[5] + 1.1], ['spray', P[5], 1.2],
  ['run', P[6]], ['whoosh', P[6] + .2], ['skid', T_COP - .15], ['thud', T_COP], ['blabla', P[7] + .2], ['sting', WD.fucking2],
  ['run', T_RUN0], ['run', T_RUN0 + 1.0], ['run', T_RUN0 + 2.0], ['run', T_RUN0 + 3.0], ['run', T_RUN0 + 4.0], ...Array.from({ length: NS }, (_, k) => ['slap', T_RUN0 + LAYF(k) * (T_RUN1 - T_RUN0) - .1]),
  ['skid', T_CA1 - .5], ['skid', T_CB1 - .5], ['honk', T_CB1], ['siren', T_PC0], ['skid', T_PC1 - .4], ['crash', T_PC1], ['scream', T_FLY + .05], ['thud', T_FLY + .7],
  ['honk', WD.road], ['honk', WD.road + .6], ['sting', WD.fucking3], ['engine', P[11], 3.0],
  ['thud', T_LIE + .2], ['skid', T_CD1 - .5], ['ding', T_CD1 + .35],
  ...Array.from({ length: NS }, (_, k) => ['whoosh', T_BACK13 + k * .12]), ['thud', T_BACK13 + 1.4], ['run', P[13] + .1],
  ['step', P[14] + .3], ['beep', WD.waited], ['beep', WD.green], ['beep', WD.green + .4],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
