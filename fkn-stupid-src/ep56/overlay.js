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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, T_FRZ, T_HIT, T_BNC + .35, WD.fucking3, T_MELT]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function flash(t, t0, dur, a0) { const d = t - t0; if (d < 0 || d > dur) return; g2.fillStyle = `rgba(255,240,200,${a0 * (1 - d / dur)})`; g2.fillRect(0, 0, W, H); }
const nightL = tl => tl > 0 ? 0 : tl < -3.3 ? 0 : tl < -2.6 ? (tl + 3.3) / .7 * .55 : tl < -1.4 ? .55 : clamp(-(tl + .3) / 1.1) * .55;
function fx2d(t) { const tl = t >= P[11] ? t - T_END : t; const i = ph(t);
  if (t >= T_POW && t < T_PWR) night(t, .42 * clamp((t - T_POW) / .25)); if (t >= P[11] || t < 0) night(t, nightL(tl));
  comic(tl, .5, 1.0, 'brrr...', 300, 1080, '#cfeaff', -.05, 90); comic(tl, T_TAP, .6, 'tink.', 760, 1080, '#fff', .05, 100); comic(tl, -2.3, 1.2, 'krrrk...', 760, 1080, '#cfeaff', .05, 90);
  card(t, P[1] + .15, 1.4, 'ONE HOUR LATER', '8:00 AM'); comic(t, WD.tiny + .1, .8, 'peep.', 760, 1080, '#fff', .05, 100); comic(t, WD.fucking1 + .1, .9, 'ARGH!', 300, 1600, '#ffd23a', -.05, 120);
  comic(t, T_POUR + .3, 1.0, 'tsssss', 760, 1600, '#fff', .05, 100);
  flash(t, T_FRZ, .25, .5); comic(t, T_FRZ, 1.0, 'KRRRRK!', 540, 470, '#9fd8f4', -.06, 160); comic(t, T_FRZ + .6, .8, 'yank yank', 300, 1600, '#fff', -.05, 100); comic(t, T_SLIP + .3, .7, 'THUD', 760, 1600, '#ffd23a', .05, 120);
  comic(t, T_HIT, .5, 'TINK', 760, 1080, '#fff', .05, 120); comic(t, T_HIT + .3, .8, 'BOIOIOING', 540, 1600, '#ffd23a', -.03, 100); comic(t, T_BNC + .35, .6, 'BONK', 300, 470, '#ff5040', -.05, 140); comic(t, T_BNC + .85, .8, 'crash!', 760, 1080, '#fff', .05, 90);
  comic(t, T_PLUG + .4, 1.2, 'vrrrrr...', 760, 1600, '#fff', .05, 90); comic(t, P[5] + 1.4, .7, 'drip.', 300, 1080, '#9fd8f4', -.05, 90);
  counter(t, T_TEN, T_TEN + .9, 10); comic(t, T_TEN + .4, 1.0, 'VRRRRRRRR', 540, 1600, '#ffd23a', .03, 110);
  comic(t, T_POW, .7, 'click.', 760, 1080, '#fff', .05, 110); comic(t, T_POW + .5, 1.0, 'BZZT', 300, 1600, '#ffd23a', -.05, 110);
  comic(t, T_COPST + .2, 1.6, 'BLA BLA BLA', 540, 1600, '#fff', .03, 110); comic(t, T_HOT, 1.3, 'HAAAAAAH', 540, 470, '#ffb070', -.05, 140);
  comic(t, T_MELT, .9, 'SPLOOSH', 540, 470, '#9fd8f4', -.05, 160); comic(t, P[10] + .2, 1.0, 'drip... drip...', 760, 1600, '#9fd8f4', .05, 80);
  sparkle(t, P[10], 1.6, [[430, 820, 70], [610, 760, 50], [520, 900, 40], [700, 860, 60]]); comic(t, P[10] + .3, 1.0, 'SHINY!', 300, 470, '#ffd23a', -.05, 120); comic(t, T_PWR, .7, 'click!', 760, 1080, '#fff', .05, 100); }
function rain2d(t, a) { if (a <= 0) return; g2.save(); g2.strokeStyle = `rgba(200,225,255,${.35 * a})`; g2.lineWidth = 3; for (let k = 0; k < 90; k++) { const x = ((hsh(k, 1) * W + t * 60) % W + W) % W, y = ((hsh(k, 2) * H + t * (900 + hsh(k, 3) * 500)) % H + H) % H; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x - 8, y + 40); g2.stroke(); } g2.restore(); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[8], P[10]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .2], ['ding', T_TAP],
  ['spray', P[1] + .1, 2.6], ['tick', P[1] + .3], ['pop', T_HOLE], ['sting', WD.fucking1], ['yelp', WD.fucking1 + .2],
  ['spray', T_POUR + .1, 1.3], ['splash', T_POUR + .2],
  ['zap', T_FRZ], ['glass', T_FRZ], ['boom', T_FRZ + .02], ['sting', WD.fucking2], ['stretch', T_FRZ + .6], ['stretch', T_FRZ + 1.0], ['thud', T_SLIP + .3], ['dizzy', T_SLIP + .5],
  ['whoosh', T_HIT - .3], ['clank', T_HIT], ['ding', T_HIT + .02], ['boing', T_HIT + .15], ['boing', T_BNC], ['bonk', T_BNC + .35], ['whoosh', T_BNC + .45], ['glass', T_BNC + .85],
  ['pop', T_PLUG], ['buzz', T_PLUG + .2, 3.4, 1.0], ['splat', P[5] + 1.4],
  ['pop', T_TEN], ['pop', T_TEN + .2], ['pop', T_TEN + .4], ['pop', T_TEN + .6], ['pop', T_TEN + .8], ['buzz', T_TEN + .2, T_POW - T_TEN - .2, 1.4], ['buzz', T_TEN + .3, T_POW - T_TEN - .3, .7],
  ['zap', T_POW], ['night', T_POW + .05], ['crickets', T_POW + .3, 1.6],
  ['run', T_COPIN], ['whoosh', T_COPIN + .1], ['blabla', T_COPST + .2], ['blabla', T_HOT - .4],
  ['wind', T_HOT], ['sting', WD.fucking3], ['spray', T_HOT + .4, T_MELT - T_HOT - .4], ['splash', T_MELT], ['boom', T_MELT + .02], ['splash', T_MELT + .2],
  ['chime2', P[10] + .1], ['pop', T_PWR], ['buzz', T_PWR + .05, .6, 1.0], ['fanfare', P[10] + .4],
  ['night', P[11] + .4], ['wind', P[11] + .5], ['glass', T_END - 2.3]];
window.renderAt = renderAt; window.ready = true;
