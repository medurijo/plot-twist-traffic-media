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
function snow2d(t, a = 1) { for (let k = 0; k < 110; k++) { const sp = 70 + hsh(k, 3) * 110, x = ((hsh(k, 1) * W + Math.sin(t * 1.3 + k) * 40) % W + W) % W, y = ((hsh(k, 2) * H + t * sp) % H + H) % H, r = 2.5 + hsh(k, 4) * 5; g2.fillStyle = `rgba(255,255,255,${(.45 + .4 * hsh(k, 5)) * a})`; g2.beginPath(); g2.arc(x, y, r, 0, 6.283); g2.fill(); } }
function rays(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; g2.translate(980, 120); for (let k = 0; k < 12; k++) { g2.rotate(Math.PI * 2 / 12); g2.fillStyle = `rgba(255,236,170,${.13 * a * (.6 + .4 * Math.sin(t * 3 + k))})`; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(1500, -90); g2.lineTo(1500, 90); g2.closePath(); g2.fill(); }
  const gr = g2.createRadialGradient(0, 0, 10, 0, 0, 520); gr.addColorStop(0, `rgba(255,250,220,${.9 * a})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 0, 520, 0, 6.283); g2.fill(); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_L3, T_CO, T_FR, T_GM, T_H1, T_SNAP, T_STOP]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore();
  for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,240,${.5 + .5 * Math.sin(t * 3 + k)})`; g2.fillRect(hsh(k, 21) * W, hsh(k, 22) * 600, 4, 4); } }
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t; const i = ph(t);
  if (t >= P[14] && t < NEND) { comic(t, P[14] + .05, .6, 'ZOOM', 540, 520, '#ffd23a', .05, 130); comic(t, T_PLACE + .1, .7, 'mine.', 760, 1060, '#fff', .05, 90); }
  comic(tl, .4, 1.2, 'RESERVED', 540, 1080, '#fff', -.04, 90); comic(tl, WD.chair0, .8, 'mine.', 760, 520, '#ffd23a', .05, 100);
  comic(t, T_GRAB, .5, 'hup', 760, 520, '#fff', .05, 90); comic(t, T_TOSS + .05, .8, 'YOINK', 540, 520, '#fff', -.05, 130); comic(t, T_TOSS + .7, .6, 'CLATTER', 760, 1060, '#fff', .05, 90);
  comic(t, P[2] + .1, 1.0, '~whistle~', 760, 1080, '#fff', .05, 80);
  comic(t, P[3] + .3, .8, 'HNNNG', 300, 560, '#fff', -.05, 110); comic(t, T_THR, .7, 'YEET', 540, 520, '#ffd23a', .05, 150); comic(t, T_L3, .8, 'CRUNCH', 540, 600, '#fff', -.05, 130);
  comic(t, T_CO - .55, .5, 'YEET', 300, 560, '#fff', -.05, 100); comic(t, T_CO, .6, 'WHUMP', 760, 1060, '#fff', .05, 120); comic(t, T_FR, .6, 'CLUNK', 760, 1060, '#fff', .05, 120); comic(t, T_GM, .7, 'creak', 760, 1060, '#fff', .05, 100); comic(t, T_GM + .4, .8, 'knit knit', 300, 520, '#f08aa8', -.05, 90);
  comic(t, P[7] + .15, .9, 'ZOOOOM', 540, 1060, '#ffd23a', .05, 140); comic(t, T_TIX, .6, 'SLAP', 760, 560, '#fff', .05, 130);
  comic(t, T_H0 + .2, 1.0, 'come on...', 300, 1060, '#fff', -.05, 90); comic(t, T_H0 + 1.0, .7, 'a bit more', 760, 1060, '#fff', .05, 80); comic(t, T_H1 - .05, .6, 'BOING', 540, 480, '#ffd23a', .05, 120);
  comic(t, P[9] + .2, 1.0, 'HNNNNG', 540, 1060, '#fff', -.04, 110); comic(t, T_SNAP, .6, 'SNAP', 540, 520, '#fff', .05, 160); comic(t, T_SNAP + .3, .9, 'aaaaaa', 760, 1060, '#fff', .05, 90);
  comic(t, P[11] + .02, 1.1, 'NEXT DAY', 540, 420, '#ffd23a', -.04, 110); comic(t, T_STOP - .2, .7, 'SKRRRT', 760, 1060, '#fff', .05, 110);
  comic(t, WD.fucking3 + .05, .8, 'HONK HONK', 540, 520, '#ffd23a', .05, 120); comic(t, P[12] + .3, .8, 'hi dear', 760, 1060, '#f08aa8', .05, 80);
  comic(t, T_PB0 + .1, 1.0, 'PUSH PUSH', 540, 1060, '#fff', .04, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['wind', .05], ['ding', WD.chair0], ['step', P[1] + .3], ['step', P[1] + .6], ['hop', T_GRAB], ['whoosh', T_TOSS], ['clank', T_TOSS + .7], ['sting', WD.fucking1],
  ['birds', P[2] + .1], ['blabla', P[2] + .5],
  ['stretch', P[3] + .2], ['groan', P[3] + .3], ['whoosh', T_THR], ['crash', T_L3], ['scream', T_THR + .1], ['honk', T_L3 + .3],
  ['whoosh', T_CO - .6], ['thud', T_CO], ['whoosh', T_FR - .5], ['clank', T_FR], ['whoosh', T_GM - .5], ['creak', T_GM], ['creak', T_GM + .5],
  ['run', P[7]], ['whoosh', P[7] + .2], ['hop', T_CA], ['slap', T_TIX], ['thud', T_TIX + .45], ['paper', T_TIX + .1],
  ['rumble', T_H0], ['rumble', T_H0 + .6], ['creak', T_H0 + .3], ['sting', WD.fucking2], ['boing', T_H0 + (T_H1 - T_H0) * .72], ['thud', T_H1], ['yelp', T_H0 + .6],
  ['run', P[9]], ['groan', P[9] + .2], ['stretch', P[9] + .6], ['thwap', T_SNAP], ['launch', T_SNAP], ['scream', T_SNAP + .1], ['crash', T_SNAP + 1.0],
  ['engine', P[11], 1.4], ['skid', T_STOP - .35], ['thud', T_STOP], ['honk', WD.fucking3], ['honk', WD.fucking3 + .3], ['honk', WD.fucking3 + .6], ['sting', WD.fucking3],
  ['step', P[13] + .1], ['step', P[13] + .3], ['rumble', T_PB0], ['rumble', T_PB0 + .5], ['thud', T_PB1],
  ['whoosh', P[14] + .05], ['slam', T_IN], ['whoosh', T_OUT], ['thud', T_PLACE + .1], ['ding', T_PLACE + .2],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
