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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, T_SPR, WD.fucking2, T_HOT, WD.fucking3, T_JUMP + .3, T_BOOM, T_HLAND]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * (t0 === T_BOOM ? 34 : 18); } return 0; })();
function flash(t, t0, dur, a0) { const d = t - t0; if (d < 0 || d > dur) return; g2.fillStyle = `rgba(255,240,200,${a0 * (1 - d / dur)})`; g2.fillRect(0, 0, W, H); }
function heat(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'soft-light'; g2.fillStyle = `rgba(255,90,30,${.45 * a})`; g2.fillRect(0, 0, W, H); g2.restore(); }
function fx2d(t) { const tl = t >= P[11] ? t - T_END : t; const i = ph(t);
  comic(tl, -1.4, .8, 'BOING', 540, 470, '#ffd23a', -.05, 140); comic(tl, .3, 2.4, 'nnnnngh!', 300, 1600, '#fff', -.04, 100); comic(tl, -2.4, 1.0, 'XXL', 760, 1080, '#ff5040', .08, 110);
  comic(t, T_SPR, .9, 'BOIIING', 540, 470, '#ffd23a', -.06, 150); comic(t, T_SPR + .75, .7, 'THUD', 300, 1600, '#fff', -.05, 120);
  comic(t, T_GRABO + .1, .9, 'hnnf!', 760, 1080, '#fff', .05, 100); comic(t, T_STUFF, .9, 'SHLORP', 540, 1600, '#ffd23a', .04, 130);
  comic(t, P[3] + .3, 1.2, 'sizzle...', 760, 1080, '#fff', .05, 90); comic(t, pend(3) - .5, .5, 'DING!', 300, 470, '#ffd23a', -.05, 130);
  heat(t, i === 4 ? clamp((t - T_HOT + .3) / .5) : 0); comic(t, T_HOT, 1.2, 'HISSSSS', 540, 470, '#ff5040', -.05, 140);
  comic(t, WD.smelled, 1.2, 'sniff sniff', 760, 1600, '#fff', .05, 90); comic(t, T_COPIN + .15, .6, 'ZOOM', 300, 1600, '#ffd23a', -.05, 110); comic(t, T_COPST, .7, 'sniff.', 760, 1080, '#fff', .05, 90);
  comic(t, P[7] + .3, 1.2, 'nom nom?', 540, 470, '#fff', -.04, 100); comic(t, T_NO, .7, 'no.', 760, 1080, '#fff', .05, 110); comic(t, T_JUMP + .3, 1.2, 'MINE!!!', 540, 1600, '#ff5040', .04, 160);
  comic(t, P[9] + .2, .9, 'rumble...', 300, 1080, '#fff', -.05, 90); flash(t, T_BOOM, .35, .8); comic(t, T_BOOM, 1.1, 'KABOOM', 540, 470, '#ffd23a', -.06, 190);
  comic(t, T_DSC, .7, 'CHOMP', 760, 1080, '#fff', -.05, 110); comic(t, T_HLAND, .7, 'THUD', 760, 1600, '#fff', .05, 120); comic(t, T_HLAND + .4, .6, 'bone.', 300, 1600, '#fff', -.05, 100); }
function rain2d(t, a) { if (a <= 0) return; g2.save(); g2.strokeStyle = `rgba(200,225,255,${.35 * a})`; g2.lineWidth = 3; for (let k = 0; k < 90; k++) { const x = ((hsh(k, 1) * W + t * 60) % W + W) % W, y = ((hsh(k, 2) * H + t * (900 + hsh(k, 3) * 500)) % H + H) % H; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x - 8, y + 40); g2.stroke(); } g2.restore(); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[8], P[10]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .2], ['stretch', .4], ['stretch', 1.4], ['groan', .8], ['groan', 2.0], ['creak', 1.2],
  ['sting', WD.fucking1], ['boing', T_SPR], ['whoosh', T_SPR + .05], ['scream', T_SPR + .1], ['thud', T_SPR + T_FLY], ['dizzy', T_SPR + T_FLY + .2],
  ['run', T_GRABO - .3], ['whoosh', T_GRABO - .25], ['groan', T_GRABO + .1], ['step', T_GRABO + .4], ['step', T_GRABO + .7], ['squish', T_STUFF], ['splat', T_STUFF + .02], ['boing', T_STUFF + .05],
  ['fire', P[3] + .1, 2.0, .5], ['ding', pend(3) - .5],
  ['fire', P[4], 2.0, 1.0], ['sting', WD.fucking2], ['spray', T_HOT, 1.3], ['scream', T_HOT + .05], ['pop', T_HOT + .4], ['pop', T_HOT + .8], ['pop', T_HOT + 1.2],
  ['slurp', WD.smelled], ['whoosh', T_FLOAT], ['run', T_COPIN], ['whoosh', T_COPIN + .05], ['skid', T_COPIN + .4], ['skid', T_COPST - .1], ['slurp', T_COPST + .1],
  ['step', P[7] + .3], ['step', P[7] + .7], ['step', P[7] + 1.1], ['groan', P[7] + .4],
  ['boing', T_JUMP + .3], ['sting', WD.fucking3], ['scream', T_JUMP + .3], ['whoosh', T_JUMP + .35], ['thud', T_JUMP + .7],
  ['rumble', P[9]], ['shake', P[9] + .1, 1.0], ['boom', T_BOOM], ['crash', T_BOOM + .01], ['burst', T_BOOM + .02], ['scream', T_BOOM + .1], ['whoosh', T_BOOM + .1], ['thud', T_BOOM + .95], ['glass', T_BOOM + 1.0],
  ['thud', P[10] + .15], ['clank', P[10] + .2], ['chomp', T_DSC], ['chomp', T_DSC + .45], ['chomp', T_DSN + .1], ['thud', T_HLAND], ['dizzy', T_HLAND + .2], ['boing', T_HLAND + .6],
  ['whoosh', P[11] + .1], ['boing', T_END - 1.35], ['thud', T_END - 1.35]];
window.renderAt = renderAt; window.ready = true;
