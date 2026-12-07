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
function letter2d(t, t0, dur) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .2)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 330); g2.rotate(-.04 + Math.sin(t * 2) * .01); g2.scale(s * .82, s * .82);
  g2.fillStyle = 'rgba(0,0,0,.25)'; g2.fillRect(-262, -192, 540, 400); g2.fillStyle = '#fbf7ec'; g2.fillRect(-270, -200, 540, 400); g2.strokeStyle = '#1b1b20'; g2.lineWidth = 9; g2.strokeRect(-270, -200, 540, 400);
  g2.strokeStyle = 'rgba(60,90,160,.25)'; g2.lineWidth = 3; for (let y = -110; y < 190; y += 52) { g2.beginPath(); g2.moveTo(-240, y + 26); g2.lineTo(240, y + 26); g2.stroke(); }
  g2.fillStyle = '#1b1b20'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = 'italic 700 44px "Inter Display"'; g2.fillText('Dear resident,', -60, -140);
  g2.font = '900 66px "Inter Display"'; g2.fillText('PLEASE CHECK', 0, -30); g2.fillText('YOUR MAILBOX.', 0, 50); g2.font = 'italic 700 36px "Inter Display"'; g2.fillText('— the mailman', 110, 140);
  g2.fillStyle = '#e3263a'; g2.fillRect(170, -180, 76, 84); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_SLAM, T_LANDNB, T_BURP]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, T_OPEN + .1, .7, 'creak', 760, 560, '#fff', .05, 100);
  comic(t, T_MOTH + .2, .9, 'flutter', 300, 560, '#fff', -.05, 100); comic(t, WD.empty + .2, .8, '...', 760, 560, '#fff', .05, 140);
  night(t, i === 2 ? .55 * clamp((t - T_NIGHT) / .4) : (i === 3 ? .55 * (1 - clamp((t - T_DAY) / .3)) : 0));
  card(t, T_NIGHT + .2, .7, 'WAITING', '11 PM'); card(t, T_NIGHT + .95, .7, 'WAITING', '3 AM'); card(t, T_NIGHT + 1.7, .9, 'WAITING', '5:59 AM'); card(t, T_DAY, 1.0, 'FINALLY', '6:00 AM');
  comic(t, T_ZIP + .3, .5, 'ZOOM', 760, 520, '#fff', .05, 130); comic(t, T_ZIP + .7, .8, 'spin spin', 300, 1080, '#fff', -.05, 90);
  comic(t, T_FILL + .1, 1.0, 'STUFF STUFF', 540, 470, '#fff', -.04, 110); comic(t, WD.instead - .1, .9, 'YAY MAIL!', 760, 1080, '#ffd23a', .05, 100);
  comic(t, T_YANK, .7, 'YOINK', 540, 470, '#ffd23a', -.05, 150); comic(t, T_SLAM, .6, 'THUNK', 760, 560, '#fff', .05, 130);
  comic(t, T_FLIP + .05, .8, 'HUP!', 300, 520, '#fff', -.05, 120); comic(t, T_FLIP + .9, .7, 'hmph.', 760, 1080, '#fff', .05, 100);
  comic(t, T_LANDNB, .7, 'BONK', 760, 520, '#ffd23a', .05, 140);
  comic(t, T_FLAGIN + .1, 1.0, 'I AM MAILBOX', 540, 470, '#fff', -.04, 100); comic(t, T_FLAG + .05, .6, 'ding!', 760, 520, '#ffd23a', .05, 110);
  comic(t, T_STUFF + .2, 1.0, 'STUFF STUFF STUFF', 540, 470, '#fff', -.04, 90);
  comic(t, WD.pizza, .8, 'PIZZA!', 300, 520, '#ff6a3a', -.06, 130); comic(t, WD.coupons, .8, '50% OFF', 780, 600, '#9be36b', .06, 120); comic(t, T_COPIN2, .7, 'GULP', 540, 470, '#ffd23a', -.04, 140);
  comic(t, T_BURP, .9, 'BUUURP', 540, 470, '#9be36b', -.05, 150); comic(t, T_BURP + .4, .8, 'AAAAH', 300, 300, '#fff', -.05, 100);
  sparkle(t, T_HAND - .2, 1.6, [[440, 760, 70], [650, 700, 55], [560, 900, 60], [380, 620, 40]]);
  letter2d(t, T_READ + .15, T_SW - T_READ - .2); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .3], ['creak', T_OPEN], ['flap', T_MOTH + .1], ['flap', T_MOTH + .5], ['sting', WD.fucking1], ['blabla', WD.fucking1 + .2], ['crickets', T_NIGHT + .2, 2.2], ['tick', T_NIGHT + .9], ['tick', T_NIGHT + 1.6],
  ['ding', T_DAY], ['birds', T_DAY + .1], ['whoosh', T_ZIP + .2], ['skid', T_ZIP + .3], ['spin', T_ZIP + .35],
  ['paper', T_FILL], ['paper', T_FILL + .4], ['paper', T_FILL + .8], ['paper', T_FILL + 1.2], ['ding', T_FILL + .25],
  ['stretch', T_GRAB + .1], ['groan', T_GRAB + .1], ['pop', T_YANK], ['burst', T_YANK], ['run', T_RUN], ['thud', T_SLAM], ['slam', T_SLAM],
  ['whoosh', T_MMJ + .2], ['whoosh', T_FLIP], ['hop', T_FLIP], ['skid', T_FLIP + .5],
  ['sting', WD.fucking2], ['pop', T_TOSS + .1], ['whoosh', T_TOSS + .15], ['bonk', T_LANDNB], ['boing', T_STIFF], ['pop', T_FLAGIN], ['stretch', T_MOUTH], ['ding', T_FLAG], ['boing', T_FLAG + .05],
  ['whoosh', T_MMIN], ['skid', T_MMIN + .3], ['paper', T_STUFF], ['paper', T_STUFF + .3], ['paper', T_STUFF + .6], ['paper', T_STUFF + .9], ['paper', T_STUFF + 1.2], ['paper', T_STUFF + 1.5], ['paper', WD.pizza + .1], ['paper', WD.coupons + .1],
  ['whoosh', T_COPIN], ['scream', T_COPIN2 - .1], ['gulp', T_COPIN2 + .25],
  ['burp', T_BURP], ['burst', T_BURP], ['launch', T_BURP + .05], ['scream', T_BURP + .1], ['sting', WD.fucking3], ['ding', T_HAND], ['paper', WD.letter],
  ['whoosh', T_READ + .05], ['paper', T_READ + .15], ['creak', T_SW + .2]];
window.renderAt = renderAt; window.ready = true;
