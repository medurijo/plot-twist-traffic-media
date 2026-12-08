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
function due(t, t0, dur, l2, scrib = 0, stamp = '') { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 360); g2.rotate(-.04); g2.scale(s, s);
  g2.fillStyle = '#f6eed8'; g2.fillRect(-250, -170, 500, 340); g2.strokeStyle = '#1b1b20'; g2.lineWidth = 9; g2.strokeRect(-250, -170, 500, 340); g2.fillStyle = '#2a4f9a'; g2.fillRect(-250, -170, 500, 70);
  g2.fillStyle = '#fff'; g2.font = '900 40px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText('LIBRARY · DATE DUE', 0, -135);
  g2.strokeStyle = 'rgba(42,79,154,.35)'; g2.lineWidth = 3; for (let y = -60; y < 160; y += 55) { g2.beginPath(); g2.moveTo(-220, y); g2.lineTo(220, y); g2.stroke(); }
  g2.fillStyle = '#7a2a2a'; g2.font = '900 72px "Inter Display"'; g2.fillText(l2, 0, -10);
  if (scrib > 0) { const n = Math.floor(scrib * 14); g2.strokeStyle = '#ff8a1a'; g2.lineWidth = 16; g2.lineCap = 'round'; g2.beginPath(); for (let k = 0; k < n; k++) { const x0 = -170 + k * 25; g2.moveTo(x0, -60); g2.lineTo(x0 + 40, 40); } g2.stroke();
    if (scrib >= 1) { g2.save(); g2.rotate(-.12); g2.fillStyle = '#ff8a1a'; g2.font = 'italic 900 80px "Inter Display"'; g2.fillText('DEC 3000', 0, 105); g2.restore(); } }
  if (stamp) { g2.save(); g2.rotate(-.18); g2.strokeStyle = '#e3263a'; g2.lineWidth = 10; g2.strokeRect(-215, 50, 430, 100); g2.fillStyle = '#e3263a'; g2.font = '900 64px "Inter Display"'; g2.fillText(stamp, 0, 102); g2.restore(); }
  g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, WD.ten1, T_IN, T_BURP, T_BOOK, T_SWAL + .3]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  due(tl, .5, 2.8, 'DEC 7'); comic(tl, 1.9, 1.0, 'TODAY: DEC 8', 540, 1080, '#fff', -.04, 80);
  comic(t, WD.ten1, 1.1, '$0.10', 540, 470, '#ffd23a', -.05, 170); comic(t, WD.ten1 + .3, .8, 'GASP', 760, 1080, '#fff', .05, 100);
  comic(t, T_MOTH + .2, .9, 'flutter', 760, 520, '#fff', .05, 90);
  due(t, P[3] + .1, pend(3) - P[3] - .3, 'DEC 7', clamp((t - T_SCRIB) / .8)); comic(t, T_SCRIB, .9, 'SCRIBBLE', 540, 1080, '#ff8a1a', -.04, 110);
  comic(t, T_EYES, .6, 'BLINK', 760, 1080, '#fff', .05, 110);
  comic(t, T_WHIS, 1.3, 'FWEEEEET', 540, 470, '#fff', -.04, 120);
  comic(t, T_COP + .1, .5, 'ZOOM', 760, 520, '#fff', .05, 130); comic(t, T_SHH, 1.1, 'SHHHHH', 540, 470, '#fff', -.04, 140);
  comic(t, T_IN, .6, 'SHLOOP', 760, 520, '#ffd23a', .05, 120); comic(t, T_IN + .5, .7, 'mmph!', 300, 560, '#fff', -.05, 100);
  card(t, WD.forty - .2, pend(8) - WD.forty + .1, 'LATE FEE', '40 YEARS');
  comic(t, T_HOP + .1, .5, 'BOING', 300, 560, '#fff', -.05, 110); comic(t, T_HOP + .6, .5, 'BOING', 760, 520, '#fff', .05, 110);
  comic(t, T_SWAL, .7, 'GULP', 540, 470, '#ffd23a', -.05, 150);
  comic(t, T_BACK + .1, .6, 'boing boing', 760, 520, '#fff', .05, 90); comic(t, T_BURP, .9, 'BUUURP', 540, 470, '#ffd23a', -.05, 150);
  comic(t, T_BOOK, .6, 'BONK', 760, 520, '#fff', .05, 140);
  due(t, WD.new - .1, T_SW - WD.new - .1, 'DEC 7', 0, 'YESTERDAY'); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]), ...SIGNS.map(s => ['sign', at(s[0], s[1])]),
  ['birds', .3], ['paper', .5], ['tick', 1.9], ['sting', WD.ten1], ['scream', WD.ten1 + .2],
  ['paper', T_POCK], ['flap', T_MOTH + .1], ['crickets', T_MOTH, 1.0],
  ['pop', T_CRAY], ['sting', WD.fucking1], ['marker', T_SCRIB], ['marker', T_SCRIB + .4], ['marker', T_SCRIB + .8], ['ding', WD.crayon + .3],
  ['boing', T_EYES], ['creak', WD.everything], ['bell', T_WHIS], ['buzz', T_WHIS, 1.1, 2.2],
  ['siren', T_COP - .4], ['whoosh', T_COP + .1], ['skid', T_CSTOP], ['spray', T_SHH, .9], ['whoosh', T_SHH + .1],
  ['stretch', T_GRAB], ['squish', T_IN], ['thud', T_IN + .05], ['blabla', T_IN + .5],
  ['sting', WD.fucking2], ['jail', WD.forty], ['groan', WD.years],
  ['run', T_RUN], ['hop', T_HOP], ['hop', T_HOP + .38], ['hop', T_HOP + .77], ['hop', T_HOP + 1.15], ['hop', T_HOP + 1.54], ['hop', T_HOP + 1.92],
  ['squish', T_SWAL], ['gulp', T_SWAL + .25], ['scream', T_SWAL - .1],
  ['hop', T_BACK + .1], ['hop', T_BACK + .4], ['hop', T_BACK + .7], ['burp', T_BURP], ['launch', T_BURP + .05], ['paper', T_BURP + .1], ['thud', T_BURP + .7], ['thud', T_BURP + .75], ['dizzy', T_BURP + .8],
  ['whoosh', T_BOOK - .5], ['bonk', T_BOOK],
  ['paper', WD.new], ['sting', WD.fucking3], ['sign', WD.date13 + .2], ['whoosh', T_SW - .8], ['birds', T_SW + .1]];
window.renderAt = renderAt; window.ready = true;
