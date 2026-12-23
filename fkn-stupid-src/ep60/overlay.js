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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, T_GDROP, WD.fucking3, T_CAVE, T_SQUISH]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * (t0 === T_GDROP ? 30 : 18); } return 0; })();
function flash(t, t0, dur, a0) { const d = t - t0; if (d < 0 || d > dur) return; g2.fillStyle = `rgba(255,240,200,${a0 * (1 - d / dur)})`; g2.fillRect(0, 0, W, H); }
function fx2d(t) { const tl = t >= P[11] ? t - T_END : t; const i = ph(t);
  comic(tl, -1.9, .7, 'ZOOM', 300, 1600, '#ffd23a', -.05, 110); comic(tl, -.72, .6, 'BOOP', 760, 1080, '#ff5040', .06, 120); sparkle(tl, WD.perfect - .3, 1.3, [[640, 900, 70], [480, 820, 50], [760, 1010, 40]]); comic(tl, WD.perfect, 1.1, 'perfect.', 300, 470, '#fff', -.05, 110);
  comic(t, P[1] + .4, .9, 'wobble...', 760, 1080, '#fff', .05, 90); comic(t, T_FALL + .5, .5, 'plip', 760, 1600, '#fff', -.05, 100); comic(t, T_FALL + .9, .7, 'plop.', 300, 1600, '#fff', .05, 100);
  comic(t, WD.fucking1, .9, 'ONE!!!', 540, 470, '#ff5040', -.06, 170);
  comic(t, T_GRAB - .2, .5, 'ZIP', 760, 1600, '#ffd23a', .05, 110); comic(t, T_PLACE + .25, .6, 'click.', 300, 1080, '#fff', -.05, 100); comic(t, T_SQ + .1, 1.2, 'squish...', 760, 470, '#fff', .05, 90);
  comic(t, P[4] + .2, 1.5, 'SQUIIIIRT', 540, 470, '#fff', -.05, 150);
  comic(t, T_CAVE, .9, 'CRUNCH', 540, 470, '#ffd23a', -.06, 170);
  comic(t, P[6] + .1, 1.2, 'ZOOM ZOOM', 540, 1600, '#ffd23a', .04, 120); comic(t, pend(6) - .35, .5, 'TA-DA!', 300, 470, '#fff', -.05, 120);
  comic(t, P[7] + .2, .9, 'whistle...', 760, 1080, '#fff', .05, 90); flash(t, T_GDROP, .25, .5); comic(t, T_GDROP, 1.2, 'BOIIING', 540, 470, '#ffd23a', -.06, 170);
  comic(t, T_NBIN + .05, .5, 'ZOOM', 760, 1600, '#ffd23a', .05, 110); comic(t, WD.bite, .7, 'CHOMP', 540, 470, '#fff', -.06, 140); comic(t, WD.bite + .6, .6, 'munch', 760, 1080, '#fff', .05, 90);
  comic(t, T_COPST + .1, .7, 'CHOMP', 300, 470, '#fff', -.06, 140); comic(t, T_CRST, 1.3, 'CHOMP CHOMP CHOMP', 540, 470, '#ffd23a', -.05, 100); comic(t, T_CRST + .6, 1.0, 'nom nom nom', 760, 1600, '#fff', .05, 90);
  comic(t, T_GONE - .2, .8, 'BUUURP', 540, 470, '#fff', -.06, 140); comic(t, WD.except, .6, 'boing', 760, 1080, '#ff5040', .05, 100); comic(t, T_SQUISH, .9, 'SQUISH', 540, 1600, '#ffd23a', .05, 150); }
function rain2d(t, a) { if (a <= 0) return; g2.save(); g2.strokeStyle = `rgba(200,225,255,${.35 * a})`; g2.lineWidth = 3; for (let k = 0; k < 90; k++) { const x = ((hsh(k, 1) * W + t * 60) % W + W) % W, y = ((hsh(k, 2) * H + t * (900 + hsh(k, 3) * 500)) % H + H) % H; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x - 8, y + 40); g2.stroke(); } g2.restore(); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[8], P[10]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['run', .02], ['whoosh', .05], ['pop', .1], ['pop', .55], ['pop', 1.0], ['boing', .4], ['chime2', WD.perfect - .3],
  ['squeak', P[1] + .5], ['squeak', P[1] + .8], ['whoosh', T_FALL], ['pop', T_FALL + .55], ['boing', T_FALL + .6], ['pop', T_FALL + 1.0],
  ['hop', P[2] + .05], ['thud', P[2] + .37], ['hop', P[2] + .42], ['thud', P[2] + .74], ['sting', WD.fucking1], ['hop', P[2] + .8], ['thud', P[2] + 1.11], ['scream', WD.fucking1 + .05], ['hop', P[2] + 1.17], ['thud', P[2] + 1.48], ['thud', P[2] + 1.85], ['thud', P[2] + 2.22],
  ['run', P[3]], ['whoosh', P[3] + .05], ['whoosh', T_GRAB + .05], ['clank', T_PLACE + .25], ['squish', T_SQ + .1], ['spray', T_SQ + .2, 1.0],
  ['spray', P[4], 1.5], ['squish', P[4] + .3], ['squish', P[4] + .8], ['squish', P[4] + 1.2], ['groan', P[4] + .9],
  ['creak', P[5] + .1], ['crash', T_CAVE], ['squish', T_CAVE + .02], ['scream', T_CAVE + .1],
  ['run', P[6]], ['whoosh', P[6] + .05], ['hammer', P[6] + .3], ['pop', P[6] + .45], ['hammer', P[6] + .55], ['pop', P[6] + .75], ['hammer', P[6] + .85], ['pop', P[6] + 1.05], ['fanfare', pend(6) - .4],
  ['whoosh', P[7] + .3], ['launch', T_GDROP - .5], ['boing', T_GDROP], ['thud', T_GDROP], ['sting', WD.fucking2], ['scream', T_GDROP + .1],
  ['run', T_NBIN], ['whoosh', T_NBIN + .05], ['skid', T_NBST - .1], ['chomp', WD.bite], ['chomp', WD.bite + .55], ['chomp', WD.bite + 1.1],
  ['run', T_COPIN], ['whoosh', T_COPIN + .05], ['skid', T_COPST - .1], ['chomp', T_COPST + .1], ['chomp', T_COPST + .6], ['chomp', T_COPST + 1.1],
  ['run', T_CRIN], ['whoosh', T_CRIN + .05], ['whoosh', T_CRIN + .15], ['sting', WD.fucking3], ['scream', WD.fucking3 + .05], ['chomp', T_CRST + .05], ['chomp', T_CRST + .25], ['chomp', T_CRST + .5], ['chomp', T_CRST + .7], ['chomp', T_CRST + .95], ['chomp', T_CRST + 1.15],
  ['chomp', P[10] + .1], ['chomp', P[10] + .4], ['chomp', P[10] + .7], ['chomp', P[10] + 1.0], ['burp', T_GONE - .2], ['burp', T_GONE + .3], ['boing', WD.except], ['rumble', T_ROLL], ['squish', T_SQUISH], ['splat', T_SQUISH + .02],
  ['run', P[11] + .1], ['whoosh', P[11] + .15], ['pop', T_END - 2.2], ['pop', T_END - 1.65], ['pop', T_END - 1.2], ['boing', T_END - .7]];
window.renderAt = renderAt; window.ready = true;
