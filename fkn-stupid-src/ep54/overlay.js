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
const bigShake = t => signShake(t) + shakeA(t) * 10 + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_NBL, T_DOWN, T_SMASH]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function flash(t, t0, dur, a0) { const d = t - t0; if (d < 0 || d > dur) return; g2.fillStyle = `rgba(255,240,200,${a0 * (1 - d / dur)})`; g2.fillRect(0, 0, W, H); }
function snow2d(t, a, wind = 0, dir = 1) { if (a <= 0) return; g2.save(); g2.fillStyle = `rgba(255,255,255,${Math.min(.9, .55 * a)})`; const n = Math.floor(60 + 90 * Math.min(1, a / 2.5));
  for (let k = 0; k < n; k++) { const sp = 120 + hsh(k, 3) * 160; const x = ((hsh(k, 1) * W + t * (30 + wind * 700) + Math.sin(t * 1.5 + k) * 30) % W + W) % W, y = ((hsh(k, 2) * H + dir * t * sp) % H + H) % H; g2.beginPath(); g2.arc(x, y, 3 + hsh(k, 4) * 6, 0, 6.283); g2.fill(); } g2.restore(); }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, T_SIGH + .1, 1.0, 'sigh.', 760, 1080, '#fff', .05, 100);
  comic(t, T_SEE, .7, '!', 760, 520, '#ffd23a', .05, 160); sparkle(t, P[1], 1.4, [[560, 1250, 46], [640, 1330, 30], [470, 1300, 26]]); comic(t, WD.own + .2, 1.2, 'ooh...', 300, 1080, '#fff', -.05, 100);
  comic(t, T_SHK1, .7, 'shake', 760, 1080, '#ffd23a', .05, 100);
  comic(t, T_SNOW + .1, 1.2, 'SNOW!!!', 540, 480, '#fff', -.05, 150);
  comic(t, T_MORE + .1, 1.0, 'shake shake', 760, 1080, '#ffd23a', .05, 90);
  comic(t, T_MAR + .1, 1.4, 'SHAKA SHAKA', 540, 470, '#ffd23a', -.06, 130);
  comic(t, P[6] + .2, 1.0, 'RUMBLE', 300, 1080, '#fff', -.05, 110); comic(t, T_NBF + .1, .8, 'AAAH', 760, 520, '#fff', .05, 120); comic(t, T_NBL, .7, 'FLUMP', 540, 1080, '#fff', -.05, 130);
  comic(t, P[7] + .1, .6, 'ZOOOM', 540, 1080, '#ffd23a', .05, 120); comic(t, T_SLIP + .05, .7, 'WHOOPS', 760, 520, '#fff', .05, 110); comic(t, T_SLIP + .8, .9, 'STOP!', 760, 1080, '#ffd23a', .05, 120);
  comic(t, T_FLIP + .3, .9, 'heh.', 300, 640, '#fff', -.05, 110);
  comic(t, T_UP + .1, 1.4, 'WHEEEE', 540, 470, '#fff', .05, 140);
  comic(t, T_DOWN, .7, 'THUD', 540, 470, '#fff', -.05, 150); comic(t, T_DOWN + .1, .6, 'BOOP', 300, 1080, '#ffd23a', -.05, 110);
  sparkle(t, P[11], 2.0, [[220, 700, 50], [860, 620, 44], [540, 520, 36], [700, 860, 30], [380, 820, 28]]);
  comic(t, T_SLIPG + .05, .9, 'NOOO', 760, 520, '#fff', .05, 130);
  comic(t, T_SMASH, .8, 'SMASH', 540, 470, '#9fd8f4', -.06, 160); comic(t, T_GONE + .1, 1.2, 'poof.', 300, 1080, '#fff', -.05, 110);
  if (i === 9 && t > T_UP) snow2d(t, 1.4, 0, -1); else snow2d(t, flakeA(t), i >= 5 && i <= 6 ? 1 : 0, 1); }
function rain2d(t, a) { if (a <= 0) return; g2.save(); g2.strokeStyle = `rgba(200,225,255,${.35 * a})`; g2.lineWidth = 3; for (let k = 0; k < 90; k++) { const x = ((hsh(k, 1) * W + t * 60) % W + W) % W, y = ((hsh(k, 2) * H + t * (900 + hsh(k, 3) * 500)) % H + H) % H; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x - 8, y + 40); g2.stroke(); } g2.restore(); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['crickets', .2, 2.0], ['wind', .5], ['groan', T_SIGH],
  ['ding', T_SEE], ['chime2', P[1] + .3], ['pop', T_PICK], ['chime2', WD.own],
  ['shake', T_SHK1, .35], ['rumble', T_SHK1 + .1],
  ['sting', WD.fucking1], ['chime2', T_SNOW + .1], ['fanfare', T_SNOW + .5], ['hop', T_SNOW + .45], ['hop', T_SNOW + .8],
  ['shake', T_MORE, Math.max(.4, pend(4) - T_MORE)], ['wind', T_MORE],
  ['sting', WD.fucking2], ['shake', T_MAR, 2.5], ['rumble', T_MAR], ['rumble', T_MAR + .6], ['wind', T_MAR + .2],
  ['shake', P[6], 2.6], ['rumble', P[6] + .2], ['rumble', P[6] + .8], ['glass', T_NBF], ['scream', T_NBF + .1], ['thud', T_NBL],
  ['run', P[7]], ['whoosh', P[7] + .1], ['skid', T_SLIP], ['thud', T_SLIP + .3], ['whistle', T_SLIP + .75], ['blabla', T_SLIP + .9],
  ['creak', T_FLIP + .05], ['whoosh', T_FLIP + .2],
  ['sting', WD.fucking3], ['launch', T_UP], ['scream', T_UP + .1], ['wind', T_UP + .1], ['yelp', T_UP + .4],
  ['whoosh', P[10] + .1], ['slam', T_DOWN], ['crash', T_DOWN + .03], ['boing', T_DOWN + .1],
  ['chime2', P[11] + .1], ['bell', P[11] + .9],
  ['whoosh', T_SLIPG], ['scream', T_SLIPG + .1], ['glass', T_SMASH], ['splash', T_SMASH + .02], ['pop', T_GONE], ['crickets', T_GONE + .2, 1.0]];
window.renderAt = renderAt; window.ready = true;
