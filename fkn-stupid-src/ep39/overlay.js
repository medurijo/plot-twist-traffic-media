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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_BLAST, T_SPL, T_LAND]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function starsky(t, a) { if (a <= 0) return; g2.save(); g2.globalAlpha = a; g2.fillStyle = 'rgba(20,20,60,.55)'; g2.fillRect(0, 0, W, 700); for (let k = 0; k < 60; k++) { g2.fillStyle = `rgba(255,255,240,${.5 + .5 * Math.sin(t * 5 + k)})`; g2.fillRect(hsh(k, 1) * W, hsh(k, 2) * 650, 5, 5); } g2.restore(); }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, WD.hydrant0, .9, 'perfect.', 760, 520, '#fff', .05, 100);
  comic(t, T_CZ - .3, .5, 'ZIP', 300, 560, '#fff', -.05, 120); comic(t, WD.minute, .9, 'scribble scribble', 540, 470, '#fff', -.04, 70); comic(t, T_SLAP1, .6, 'SLAP!', 760, 520, '#ffd23a', .06, 130); comic(t, T_SIT + .3, .8, 'chomp', 300, 1080, '#fff', -.05, 100);
  comic(t, P[2] + .2, .9, 'tiptoe tiptoe', 540, 470, '#fff', .04, 80); comic(t, T_YANK, .6, 'YOINK!', 760, 520, '#ffd23a', .06, 130); comic(t, T_YANK + .3, .9, 'blub.', 300, 1080, '#fff', -.05, 100);
  comic(t, T_BLAST, 1.0, 'FWOOOOSH', 540, 470, '#fff', -.05, 140); if (i === 3) starsky(t, clamp((t - T_BLAST - .6) / .5)); comic(t, WD.space3, .9, 'BYE!', 760, 300, '#ffd23a', .08, 120);
  comic(t, T_SET + .2, .6, 'THUNK', 760, 560, '#fff', .05, 120); comic(t, WD.illegally, .9, 'ILLEGAL!', 540, 470, '#ffd23a', -.05, 130);
  comic(t, P[6] + .2, .9, 'scribble scribble', 540, 470, '#fff', -.04, 70); comic(t, T_SLAP2, .6, 'SLAP!', 760, 520, '#ffd23a', .06, 130);
  comic(t, T_FALL, .7, 'AAAAAAH', 540, 300, '#fff', .05, 110); comic(t, T_SPL, .8, 'SPLAT', 300, 560, '#9fd8f4', -.05, 140); comic(t, T_SHAKE + .1, .9, 'shake shake', 760, 1080, '#fff', .05, 90);
  comic(t, T_PUSH + .1, .8, 'hnnngh', 760, 560, '#fff', .05, 100); comic(t, T_LIFT, .8, 'FWOOOSH', 540, 470, '#fff', -.05, 130);
  if (i === 9 && t < WD.fucking3 - .15) starsky(t, clamp((t - P[9] - .5) / .6)); comic(t, WD.fucking3 + .1, 1.0, 'MY CAR!', 540, 470, '#ffd23a', -.05, 130);
  comic(t, P[10] + .3, 1.0, 'glug glug glug', 540, 470, '#fff', .04, 90); comic(t, WD.lake, .9, 'quack.', 760, 1080, '#ffd23a', .05, 100);
  comic(t, P[11] + .2, .9, 'splish splash', 540, 470, '#fff', -.04, 90); comic(t, T_PLUG + .1, .6, 'PLONK', 760, 560, '#fff', .05, 130); comic(t, T_DRAIN + .2, .8, 'SHHHLURP', 300, 1080, '#9fd8f4', -.05, 110);
  comic(t, T_LAND, .7, 'BOOM!', 540, 470, '#ffd23a', .05, 150); comic(t, T_LAND + .5, .6, 'boing', 760, 600, '#fff', .05, 100);
  comic(t, WD.hydrant13 - .2, .9, 'perfect.', 760, 520, '#fff', .05, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['ding', WD.hydrant0 - .1], ['whoosh', T_CZ - .4], ['sting', WD.fucking1], ['skid', T_CW], ['marker', WD.minute], ['slap', T_SLAP1], ['hop', T_SIT], ['chomp', T_SIT + .4], ['chomp', T_SIT + .8],
  ['step', P[2] + .2], ['step', P[2] + .6], ['step', P[2] + 1.0], ['pop', T_YANK + .05], ['splash', T_YANK + .2],
  ['rumble', P[3]], ['boom', T_BLAST], ['spray', T_BLAST, 2.4], ['launch', T_BLAST + .05], ['scream', T_BLAST + .1],
  ['spray', P[4], 1.8], ['step', P[4] + .4], ['step', P[4] + .8], ['step', P[4] + 1.2], ['thud', T_SET + .2],
  ['spray', P[5], 1.5], ['sting', WD.fucking2], ['hop', WD.fucking2 + .2], ['hop', WD.fucking2 + .5],
  ['marker', P[6] + .2], ['slap', T_SLAP2], ['spray', P[6], 1.5],
  ['scream', T_FALL], ['whoosh', T_SPL - .3], ['splat', T_SPL], ['splash', T_SPL + .02], ['spray', T_SHAKE, .9],
  ['whoosh', P[8]], ['groan', T_PUSH + .1], ['skid', T_PUSH + .2], ['launch', T_LIFT], ['spray', T_LIFT, 2.0],
  ['sting', WD.fucking3], ['scream', WD.fucking3 + .1], ['spray', P[9], 2.0],
  ['splash', P[10]], ['spray', P[10] + .2, 2.2], ['splash', P[10] + 1.2], ['squawk', WD.lake],
  ['splash', P[11] + .2], ['splash', P[11] + .8], ['splash', T_GRAB2], ['splash', T_GRAB2 + .6], ['clank', T_PLUG], ['slurp', T_DRAIN],
  ['whoosh', P[12] + .1], ['whoosh', T_LAND - .4], ['crash', T_LAND], ['boom', T_LAND + .02], ['boing', T_LAND + .35],
  ['fanfare', WD.hydrant13 - .1],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
