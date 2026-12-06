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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_BONK, T_CUFF1, T_DROP]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
// little drawings of the people for the camera feed
function fig(who, x, y, s, t) { g2.save(); g2.translate(x, y); g2.scale(s, s); g2.lineWidth = 6; g2.strokeStyle = '#1b1b20'; g2.lineJoin = 'round';
  const legs = () => { g2.beginPath(); g2.moveTo(-14, 60); g2.lineTo(-30, 120 + Math.sin(t * 8) * 6); g2.moveTo(14, 60); g2.lineTo(34, 118 - Math.sin(t * 8) * 6); g2.stroke(); };
  if (who === 'hero') { legs(); g2.fillStyle = '#e8a83a'; g2.fillRect(-30, -10, 60, 75); g2.strokeRect(-30, -10, 60, 75); g2.fillStyle = '#e9d6b4'; g2.beginPath(); g2.moveTo(-40, -10); g2.lineTo(30, -12); g2.lineTo(6, -110); g2.closePath(); g2.fill(); g2.stroke();
    g2.fillStyle = '#1b1b20'; g2.fillRect(-8, -150, 30, 36); g2.fillRect(-18, -118, 50, 8); g2.fillStyle = '#d8302c'; g2.fillRect(-8, -124, 30, 6); g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(-6, -45, 12, 0, 6.283); g2.fill(); g2.stroke(); g2.beginPath(); g2.arc(14, -42, 7, 0, 6.283); g2.fill(); g2.stroke();
    g2.beginPath(); g2.moveTo(-30, 10); g2.lineTo(-60, -30); g2.moveTo(30, 10); g2.lineTo(58, -28); g2.stroke(); }
  else { legs(); g2.fillStyle = '#3d5a80'; g2.fillRect(-32, -10, 64, 75); g2.strokeRect(-32, -10, 64, 75); g2.fillStyle = who === 'cop2' ? '#e9d6b4' : '#d8a070'; g2.fillRect(-48, -78, 96, 66); g2.strokeRect(-48, -78, 96, 66);
    g2.fillStyle = '#2b3a55'; g2.fillRect(-52, -98, 104, 22); g2.strokeRect(-52, -98, 104, 22); g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(-20, -50, 9, 0, 6.283); g2.fill(); g2.stroke(); g2.beginPath(); g2.arc(22, -52, who === 'cop2' ? 6 : 11, 0, 6.283); g2.fill(); g2.stroke();
    g2.fillStyle = '#1b1b20'; if (who === 'cop2') g2.fillRect(-26, -32, 52, 9); else { g2.beginPath(); g2.ellipse(0, -28, 20, 6, 0, 0, 6.283); g2.fill(); }
    g2.beginPath(); g2.moveTo(-32, 10); g2.lineTo(-64, 40); g2.moveTo(32, 10); g2.lineTo(60, -20); g2.stroke(); if (who === 'cop') { g2.fillStyle = '#f08aa8'; g2.beginPath(); g2.arc(64, -26, 16, 0, 6.283); g2.fill(); g2.stroke(); } }
  g2.restore(); }
function camfeed(t, t0, dur, who, cx = 800, cy = 420, cs = .68) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .2)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(cx, cy); g2.rotate(-.05 + Math.sin(d * 3) * .01); g2.scale(s * cs, s * cs);
  g2.fillStyle = 'rgba(0,0,0,.35)'; g2.fillRect(-222, -332, 460, 680); g2.fillStyle = '#1b1b20'; g2.beginPath(); g2.roundRect(-230, -340, 460, 680, 50); g2.fill();
  g2.save(); g2.beginPath(); g2.rect(-200, -270, 400, 540); g2.clip(); const gr = g2.createRadialGradient(0, 0, 40, 0, 0, 380); gr.addColorStop(0, '#8a9a8a'); gr.addColorStop(1, '#2a342e'); g2.fillStyle = gr; g2.fillRect(-200, -270, 400, 540);
  g2.fillStyle = '#5a6a5c'; g2.fillRect(-200, 120, 400, 150); g2.fillStyle = '#74867a'; g2.beginPath(); g2.moveTo(-60, 120); g2.lineTo(60, 120); g2.lineTo(120, 270); g2.lineTo(-120, 270); g2.fill();
  fig(who, Math.sin(d * 2) * 20, 60, 1.15, t); for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,255,${.05 + hsh(k, Math.floor(t * 20)) * .08})`; g2.fillRect(-200, -270 + hsh(k, Math.floor(t * 30) + 3) * 540, 400, 2); }
  g2.fillStyle = '#ffd23a'; g2.fillRect(-200, -270, 400, 52); g2.fillStyle = '#1b1b20'; g2.font = '900 34px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('MOTION DETECTED', 0, -243);
  if (Math.sin(t * 10) > 0) { g2.fillStyle = '#e3263a'; g2.beginPath(); g2.arc(-160, -185, 12, 0, 6.283); g2.fill(); } g2.fillStyle = '#fff'; g2.textAlign = 'left'; g2.font = '800 30px "Inter Display"'; g2.fillText('REC', -140, -184); g2.textAlign = 'right'; g2.fillText('FRONT DOOR', 186, 245); g2.restore(); g2.restore(); }
function pov(t, a = 1) { g2.save(); const v = g2.createRadialGradient(540, 900, 380, 540, 900, 1100); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(0,0,0,${.85 * a})`); g2.fillStyle = v; g2.fillRect(0, 0, W, H);
  g2.globalCompositeOperation = 'multiply'; g2.fillStyle = 'rgba(170,200,175,.6)'; g2.fillRect(0, 0, W, H); g2.globalCompositeOperation = 'source-over';
  for (let k = 0; k < 60; k++) { g2.fillStyle = `rgba(255,255,255,${.03 + hsh(k, Math.floor(t * 30)) * .05})`; g2.fillRect(0, hsh(k, Math.floor(t * 30) + 7) * H, W, 3); }
  if (Math.sin(t * 8) > 0) { g2.fillStyle = '#e3263a'; g2.beginPath(); g2.arc(110, 190, 22, 0, 6.283); g2.fill(); } g2.fillStyle = '#fff'; g2.font = '800 56px "Inter Display"'; g2.textBaseline = 'middle'; g2.textAlign = 'left'; g2.fillText('REC', 150, 192);
  g2.textAlign = 'right'; const sec = Math.floor(t * 10) / 10; g2.font = '700 44px "Inter Display"'; g2.fillText('FRONT DOOR  23:5' + Math.floor(sec % 10) + ':' + String(Math.floor(t * 30) % 60).padStart(2, '0'), 1020, 192);
  g2.strokeStyle = 'rgba(255,255,255,.7)'; g2.lineWidth = 6; for (const [x, y, sx, sy] of [[80, 280, 1, 1], [1000, 280, -1, 1], [80, 1480, 1, -1], [1000, 1480, -1, -1]]) { g2.beginPath(); g2.moveTo(x, y + sy * 70); g2.lineTo(x, y); g2.lineTo(x + sx * 70, y); g2.stroke(); } g2.restore(); }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  if (i === 1 || i === 10 || (i === 7 && t < T_REC1 + .6)) pov(t);
  camfeed(tl, WD.suspicious - .2, P[1] - WD.suspicious + .1, 'hero');
  comic(t, P[1] + .3, .9, 'tiptoe tiptoe', 540, 1600, '#fff', -.04, 80); comic(t, T_PEEK + .3, .8, '...hello?', 760, 1600, '#fff', .05, 90);
  comic(t, P[2] + .3, 1.0, 'psst. police?', 540, 470, '#fff', -.04, 80);
  comic(t, T_CIN, .5, 'ZIP', 300, 560, '#fff', -.05, 120); comic(t, T_CSTOP, .8, '0.9 SEC', 760, 520, '#ffd23a', .06, 120);
  camfeed(t, P[4] + .05, pend(4) - P[4], 'hero', 250, 420);
  comic(t, T_LOOK + .05, .35, '?', 760, 520, '#fff', .06, 160); comic(t, T_LOOK + .6, .7, '!!', 760, 520, '#ffd23a', .06, 170); comic(t, T_LOOK + .7, .8, 'heh.', 300, 1080, '#fff', -.05, 100);
  comic(t, T_CUFF1 - .1, .6, 'CLICK', 300, 1080, '#fff', -.05, 120);
  comic(t, P[7] + .3, 1.0, 'sneak sneak', 540, 1600, '#fff', .04, 80); camfeed(t, T_REC1 + .65, pend(7) - T_REC1 - .6, 'cop');
  comic(t, WD.fucking2 + .1, .9, 'HELLO 911?!', 540, 470, '#ffd23a', -.05, 110);
  comic(t, T_C2IN, .5, 'ZIP', 300, 560, '#fff', -.05, 120); comic(t, T_CUFF2, .6, 'CLICK', 760, 1080, '#fff', .05, 120);
  comic(t, P[10] + .7, .9, 'tap tap', 540, 1600, '#fff', -.04, 90); camfeed(t, WD.too - .1, pend(10) - WD.too + .1, 'cop2');
  comic(t, T_CHAOS + .1, .8, 'CLICK CLICK CLICK', 540, 470, '#fff', -.04, 80);
  comic(t, T_SNAP, .5, 'SNAP', 760, 520, '#fff', .06, 130); comic(t, T_BONK, .7, 'BONK', 540, 470, '#ffd23a', -.05, 150); comic(t, T_STOMP + .3, .8, 'stomp stomp', 300, 1080, '#fff', -.05, 90);
  comic(t, T_DROP + .05, .6, 'BOING', 300, 560, '#fff', -.05, 120); comic(t, T_NEW + .05, .9, '4K!', 760, 520, '#ffd23a', .06, 130);
  if (t > T_NEW) sparkle(t, T_NEW, .9, [[430, 760, 50], [560, 700, 36], [500, 860, 30]]); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['ding', WD.suspicious - .2], ['beep', WD.suspicious], ['beep', P[1] + .1], ['step', P[1] + .3], ['step', P[1] + .7], ['step', P[1] + 1.1], ['sting', WD.fucking1], ['camera', T_PEEK + .1],
  ['dial', T_CALL], ['blabla', P[2] + .4], ['whoosh', T_CIN], ['skid', T_CSTOP - .1], ['siren', T_CIN + .1],
  ['beep', P[4] + .1], ['blabla', P[4] + .4], ['ding', T_LOOK + .65], ['cuff', T_CUFF1 - .05],
  ['step', P[7] + .3], ['step', P[7] + .8], ['beep', T_REC1 + .2], ['beep', T_REC1 + .65], ['dial', T_CALL2], ['sting', WD.fucking2], ['scream', WD.fucking2 + .05],
  ['whoosh', T_C2IN], ['skid', T_C2STOP - .1], ['siren', T_C2IN + .1], ['cuff', T_CUFF2],
  ['beep', P[10] + .1], ['knock', P[10] + .75], ['knock', P[10] + 1.0], ['beep', WD.too],
  ['whoosh', T_CHAOS], ['cuff', T_CHAOS + .3], ['cuff', T_CHAOS + .6], ['cuff', T_CHAOS + .9], ['cuff', T_RING], ['fight', T_CHAOS + .1],
  ['clank', T_SNAP], ['whoosh', T_SNAP + .1], ['bonk', T_BONK], ['glass', T_BONK + .02], ['zap', T_BONK + .1], ['sting', WD.fucking3], ['thud', T_STOMP + .15], ['thud', T_STOMP + .45], ['thud', T_STOMP + .75],
  ['whoosh', T_DROP - .3], ['thud', T_DROP], ['boing', T_DROP + .05], ['whoosh', P[13] + .1], ['ding', T_NEW], ['fanfare', T_NEW + .1],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
