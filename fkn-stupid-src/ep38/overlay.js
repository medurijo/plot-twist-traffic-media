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
function rays(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; g2.translate(980, 120); for (let k = 0; k < 12; k++) { g2.rotate(Math.PI * 2 / 12); g2.fillStyle = `rgba(255,236,170,${.13 * a * (.6 + .4 * Math.sin(t * 3 + k))})`; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(1500, -90); g2.lineTo(1500, 90); g2.closePath(); g2.fill(); }
  const gr = g2.createRadialGradient(0, 0, 10, 0, 0, 520); gr.addColorStop(0, `rgba(255,250,220,${.9 * a})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 0, 520, 0, 6.283); g2.fill(); g2.restore(); }
function card(t, t0, dur, l1, l2) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 340); g2.rotate(-.05); g2.scale(s, s); g2.fillStyle = '#f4f1e8'; g2.fillRect(-260, -150, 520, 300); g2.strokeStyle = '#1b1b20'; g2.lineWidth = 10; g2.strokeRect(-260, -150, 520, 300);
  g2.fillStyle = '#e3263a'; g2.fillRect(-260, -150, 520, 80); g2.fillStyle = '#fff'; g2.font = '900 54px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l1, 0, -110); g2.fillStyle = '#1b1b20'; g2.font = '900 92px "Inter Display"'; g2.fillText(l2, 0, 40); g2.restore(); }
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.globalAlpha = Math.min(1, a / .5); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore(); }
function counter(t, t0, t1, n) { if (t < t0 || t > t1 + .5) return; const v = Math.min(n, 1 + Math.floor((t - t0) / (t1 - t0) * n)); const s = 1 + .15 * Math.abs(Math.sin(t * 30)); g2.save(); g2.translate(800, 1100); g2.rotate(.08); g2.scale(s, s); g2.font = '900 150px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = 30; g2.strokeStyle = '#1b1b20'; g2.strokeText('x' + v, 0, 0); g2.fillStyle = '#ffd23a'; g2.fillText('x' + v, 0, 0); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_BONK, T_LAND, T_DIVE]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function zz(t, t0, t1) { if (t < t0 || t > t1) return; for (let k = 0; k < 3; k++) { const f = ((t - t0) * .8 + k / 3) % 1; g2.save(); g2.globalAlpha = Math.sin(f * Math.PI); g2.font = `900 ${70 + f * 50}px "Inter Display"`; g2.fillStyle = '#fff'; g2.strokeStyle = '#1b1b20'; g2.lineWidth = 14; g2.textAlign = 'center'; g2.strokeText('z', 640 + f * 160, 820 - f * 260); g2.fillText('z', 640 + f * 160, 820 - f * 260); g2.restore(); } }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, WD.welcome, 1.0, 'WELCOME!', 540, 470, '#ffd23a', -.05, 130);
  comic(t, WD.walked, .8, 'hi.', 760, 560, '#fff', .05, 110); comic(t, T_NBIN - .4, .7, 'creak', 300, 600, '#fff', -.05, 90);
  comic(t, T_COPIN - .3, .5, 'ZIP', 300, 560, '#fff', -.05, 120); comic(t, T_BONK, .7, 'BONK!', 760, 520, '#ffd23a', .06, 140);
  comic(t, T_ST0 + .1, 1.2, 'ZIPZIPZIPZIP', 540, 470, '#fff', -.05, 90); counter(t, T_ST0, T_ST1 - .3, 47);
  comic(t, P[4] + .2, 1.0, 'SQUEEEEZE', 540, 470, '#ffd23a', .05, 110); comic(t, WD.full, .8, 'AAAH!', 300, 1080, '#fff', -.05, 110);
  comic(t, T_FL1 + .1, .5, 'FLIP', 760, 560, '#fff', .05, 120); comic(t, WD.go5 - .05, 1.1, 'GO AWAY.', 540, 470, '#ff5a4a', -.05, 140);
  comic(t, T_OUT + .1, .9, 'WHOOOSH', 540, 470, '#fff', .05, 120); comic(t, T_DIVE + .1, .7, 'AAAAH!', 760, 1080, '#ffd23a', .06, 110);
  comic(t, T_STOP + .3, .7, 'oh.', 760, 560, '#fff', .05, 110); comic(t, T_STOP + .9, .8, 'ok.', 300, 560, '#fff', -.05, 110);
  comic(t, T_RAGE + .2, .9, 'MY HOUSE!', 540, 470, '#ffd23a', -.05, 120);
  comic(t, T_JUMP + .05, .5, 'BOING', 300, 560, '#fff', -.05, 120); comic(t, T_DIVE2 + .2, .6, 'ploop', 760, 560, '#fff', .05, 100);
  comic(t, T_SHOOT, .8, 'FWOOMP', 540, 470, '#ffd23a', .05, 140); comic(t, T_SHOOT + .5, 1.0, 'GO AWAY.', 760, 1080, '#ff5a4a', .06, 100); comic(t, T_LAND + .05, .6, 'CRUNCH', 300, 600, '#fff', -.05, 120);
  if (i === 11) { const u = (t - P[11]) * 2.2; const a = .55 * (.5 + .5 * Math.sin(u * Math.PI)); night(t, a); zz(t, P[11], pend(11)); card(t, WD.week - .2, pend(11) - WD.week + .1, 'DAY', '7'); }
  comic(t, T_FL2 + .1, .5, 'FLIP', 760, 560, '#fff', .05, 120); comic(t, T_FL2 + .55, .9, 'WELCOME.', 540, 470, '#ffd23a', -.05, 130); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['ding', WD.welcome], ['step', P[1] + .3], ['step', P[1] + .8], ['step', P[1] + 1.3], ['creak', T_NBIN - .9], ['slurp', WD.walked],
  ['whoosh', T_COPIN - .35], ['run', T_MM], ['whoosh', T_BONK - .2], ['sting', WD.fucking1], ['bonk', T_BONK], ['dizzy', T_BONK + .15], ['whoosh', T_MMIN + .3],
  ...Array.from({ length: 12 }, (_, k) => ['whoosh', T_ST0 + k * (T_ST1 - T_ST0) / 12]), ['spin', T_ST0 + .3],
  ['groan', P[4] + .05], ['scream', P[4] + .3], ['creak', P[4] + .8], ['scream', WD.full],
  ['paper', T_FL1], ['whoosh', T_FL1 + .1], ['thud', T_FL1 + .5], ['ding', WD.go5],
  ['sting', WD.fucking2], ['whoosh', T_OUT], ['whoosh', T_OUT + .4], ['whoosh', T_OUT + .8], ['scream', T_DIVE], ['glass', T_DIVE + .05], ['launch', T_DIVE - .2], ['thud', T_DIVE + .6],
  ['step', P[7] + .2], ['step', P[7] + .6], ['step', T_STOP - .3], ['ding', T_STOP + .3], ['step', T_STOP + 1.1], ['step', T_STOP + 1.5],
  ['sting', WD.fucking3], ['scream', T_RAGE + .1], ['hop', T_RAGE + .3], ['hop', T_RAGE + .6],
  ['boing', T_JUMP], ['thud', T_JUMP + .55], ['whoosh', T_DIVE2], ['pop', T_DIVE2 + .4],
  ['rumble', T_SHOOT - .3], ['boom', T_SHOOT], ['launch', T_SHOOT + .05], ['scream', T_SHOOT + .2], ['crash', T_LAND],
  ['crickets', P[11] + .1, 2.0], ['snore', P[11] + .4], ['whoosh', WD.porch], ['snore', WD.porch + .8], ['night', P[11] + .2],
  ['paper', T_FL2], ['whoosh', T_FL2 + .1], ['pop', T_FL2 + .3], ['thud', T_FL2 + .5], ['fanfare', T_FL2 + .6],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
