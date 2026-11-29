// ---------- 2D overlay ----------
function comic(t, t0, dur, txt, x, y, col, rot = -.08, sz = 120) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .12)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(x, y); g2.rotate(rot + Math.sin(d * 30) * .03); g2.scale(s, s);
  g2.font = `900 ${sz}px "Inter Display"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = sz * .22; g2.strokeStyle = '#1b1b20'; g2.strokeText(txt, 0, 0); g2.fillStyle = col; g2.fillText(txt, 0, 0); g2.restore(); }
function badge(t, label, n, col = '#fff') { g2.save(); g2.translate(790, 300); g2.rotate(.05); g2.fillStyle = '#1b2a44'; g2.fillRect(-230, -95, 460, 190); g2.strokeStyle = '#ffd23a'; g2.lineWidth = 10; g2.strokeRect(-230, -95, 460, 190);
  g2.fillStyle = '#ffd23a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '800 40px "Inter Display"'; g2.fillText(label, 0, -48); g2.font = '900 104px "Inter Display"'; g2.fillStyle = col; g2.fillText(String(n), 0, 30); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_WIN, T_OVER, T_MELT1]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 20; } return 0; })();
function post(t, L, cam) { const v = g2.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,20,40,${.28 + L.k * .25})`); g2.fillStyle = v; g2.fillRect(0, 0, W, H);
  g2.save(); g2.globalCompositeOperation = 'soft-light'; const gr = g2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,150,110,.22)'); gr.addColorStop(1, 'rgba(90,80,160,.2)'); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore();
  const d = t - cam.st; if (d < .07 && cam.shot > 0) { g2.fillStyle = `rgba(255,255,255,${(1 - d / .07) * .16})`; g2.fillRect(0, 0, W, H); } }
function sparkle(t, t0, dur, pts) { const d = t - t0; if (d < 0 || d > dur) return; pts.forEach(([x, y, s], k) => { const a = Math.sin(clamp(d / dur) * Math.PI) * (.6 + .4 * Math.sin(t * 20 + k)); const r = s * a; g2.save(); g2.translate(x, y); g2.rotate(t * 2 + k); g2.fillStyle = '#fffbe0'; g2.beginPath();
  for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * .22 : r; const an = j * Math.PI / 4; g2.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g2.closePath(); g2.fill(); g2.restore(); }); }
function snow2d(t, a = 1) { for (let k = 0; k < 110; k++) { const sp = 70 + hsh(k, 3) * 110, x = ((hsh(k, 1) * W + Math.sin(t * 1.3 + k) * 40) % W + W) % W, y = ((hsh(k, 2) * H + t * sp) % H + H) % H, r = 2.5 + hsh(k, 4) * 5; g2.fillStyle = `rgba(255,255,255,${(.45 + .4 * hsh(k, 5)) * a})`; g2.beginPath(); g2.arc(x, y, r, 0, 6.283); g2.fill(); } }
function rays(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; g2.translate(980, 120); for (let k = 0; k < 12; k++) { g2.rotate(Math.PI * 2 / 12); g2.fillStyle = `rgba(255,236,170,${.13 * a * (.6 + .4 * Math.sin(t * 3 + k))})`; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(1500, -90); g2.lineTo(1500, 90); g2.closePath(); g2.fill(); }
  const gr = g2.createRadialGradient(0, 0, 10, 0, 0, 520); gr.addColorStop(0, `rgba(255,250,220,${.9 * a})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 0, 520, 0, 6.283); g2.fill(); g2.restore(); }
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t; const i = ph(t);
  if (i <= 10 || i === 14) snow2d(t, 1); rays(t, i === 11 ? clamp((t - WD.sun + .1) / .3) : i === 12 ? 1 - clamp((t - T_MELT1) / .6) : 0);
  if (t >= P[14] && t < NEND) { comic(t, P[14] + .05, 1.0, 'NEXT WINTER', 540, 420, '#fff', -.04, 90); comic(tl, TI0 + .95, .7, 'yoink', 760, 1080, '#ffd23a', .06, 90); comic(tl, TI0 + .5, .4, 'POOF', 400, 1060, '#fff', -.06, 90); comic(tl, TI0 + 1.2, .4, 'POOF', 640, 980, '#fff', .06, 90); }
  comic(tl, WD.inch0 - .05, 1.2, '+1 INCH', 720, 560, '#ffd23a', .06, 120); comic(tl, .5, .8, 'proud', 820, 1060, '#fff', .05, 70);
  comic(t, T_H1, .7, 'BOINK', 420, 560, '#fff', -.06, 130); comic(t, T_H1 + .25, .8, 'HA!', 760, 1080, '#ffd23a', .05, 110);
  comic(t, T_CONE, .7, '+CONE', 640, 560, '#ff8a3a', .05, 130);
  for (let k = 0; k < 10; k++) comic(t, stkT(k) - .02, .3, String(k + 1), k % 2 ? 760 : 320, 900 - k * 40, '#fff', (k % 2 ? .1 : -.1), 100);
  comic(t, T_STK1 + .1, .8, 'TALLER', 540, 520, '#ffd23a', -.05, 120);
  comic(t, P[4] + .5, .9, 'wobble', 300, 1060, '#fff', -.06, 80); comic(t, T_TIP + .15, .7, 'aaaaa', 700, 520, '#fff', .05, 100); comic(t, T_WIN, .7, 'CRASH', 540, 560, '#9ad4ff', -.05, 150);
  comic(t, P[6] + .2, .9, 'ZOOOOM', 540, 540, '#ffd23a', .05, 140); comic(t, WD.check + .1, .7, 'hm?', 760, 1060, '#fff', .05, 90);
  comic(t, P[7] + .5, .9, 'rumble', 330, 1080, '#fff', -.05, 90); comic(t, T_OVER, .7, 'SPLAT', 540, 560, '#fff', .05, 150);
  comic(t, P[9] + .4, 1.0, 'nnnngh', 540, 1080, '#fff', -.04, 100); comic(t, T_TOP + .25, 1.0, 'WINNER', 540, 520, '#ffd23a', .05, 140);
  comic(t, WD.out, .8, 'uh oh', 300, 1080, '#fff', -.05, 90); comic(t, T_MELT0 + .35, .8, 'drip', 760, 560, '#9ad4ff', .05, 90); comic(t, T_MELT1, .7, 'SPLOSH', 540, 1080, '#9ad4ff', -.05, 130);
  comic(t, WD.snowman13, 1.0, 'hehe', 820, 480, '#fff', .05, 90); sparkle(t, WD.except, 1.6, [[470, 900, 60], [640, 820, 80], [560, 1060, 50]]); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['wind', .05], ['sting', WD.fucking1], ['ding', WD.inch0], ['groan', WD.inch0 + .4],
  ['pop', P[1] + .1], ['hop', T_H1 - .45], ['whoosh', T_H1 - .3], ['boing', T_H1], ['thud', T_H1 + .02],
  ['hop', T_CONE - .5], ['boing', T_CONE], ['pop', T_CONE + .05], ['groan', T_CONE + .35],
  ...Array.from({ length: 10 }, (_, k) => ['pop', stkT(k)]), ['whoosh', T_STK0 - .2], ['fanfare', T_STK1 + .1],
  ['pop', P[4] + .05], ['creak', P[4] + .4], ['step', P[4] + .6], ['step', P[4] + .9], ['step', P[4] + 1.2], ['creak', T_TIP - .2], ['scream', T_TIP + .1], ['whoosh', T_TIP + .35], ['glass', T_WIN], ['crash', T_WIN + .05],
  ['run', P[6]], ['whoosh', P[6] + .2], ['hop', T_COP - .5], ['skid', T_COP - .1], ['thud', T_COP],
  ['rumble', P[7] + .2], ['run', P[7] + .3], ['run', P[7] + 1.3], ['scream', WD.over - .1], ['squish', T_OVER], ['thud', T_OVER + .05],
  ['stretch', P[9] + .4], ['groan', P[9] + .5], ['sting', WD.fucking2], ['thud', WD.fucking2 + .35],
  ['hop', P[10] + .45], ['hop', P[10] + .95], ['spin', P[10] + 1.0], ['fanfare', T_TOP + .1], ['pop', T_TOP + .3], ['thud', T_TOP + .7],
  ['ding', WD.sun], ['whoosh', WD.sun + .1], ['sting', WD.fucking3], ['squish', T_MELT0 + .2], ['scream', T_MELT0 + .3], ['splash', T_MELT1], ['pop', T_MELT0 + .55], ['run', T_MELT0 + 1.0], ['whoosh', T_MELT0 + 1.0],
  ['ding', WD.except], ['crow', WD.snowman13 + .3],
  ['wind', P[14]], ['pop', P[14] + T_END * 0 + (TI0 + .45 - TI0)], ['pop', P[14] + (1.15)], ['run', P[14] + .2], ['whoosh', P[14] + .9],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
