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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_DIE, T_BX[5], T_PLUG, T_LAND, T_FUSE, T_TOP + .4]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore();
  for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,240,${.5 + .5 * Math.sin(t * 3 + k)})`; g2.fillRect(hsh(k, 21) * W, hsh(k, 22) * 600, 4, 4); } }
function glare(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; const gr = g2.createRadialGradient(540, 900, 50, 540, 900, 1200); gr.addColorStop(0, `rgba(255,250,225,${.55 * a})`); gr.addColorStop(1, `rgba(255,200,150,${.12 * a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore(); rays(t, a); }
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t; const i = ph(t);
  if (i >= 9 && i <= 11) { const on = t >= T_PLUG && !(i === 11 && t >= T_FUSE); const fl = i === 11 && t >= T_FUSE - .4 && t < T_FUSE ? (Math.sin(t * 70) > 0 ? 1 : 0) : 1; glare(t, on ? clamp((t - T_PLUG) / .15) * fl * (i === 9 ? 1 : .8) : 0); }
  if (i === 12) night(t, clamp((t - (T_DARK - .3)) / .35) * .6);
  if (tl < .3 && tl > -1) comic(tl, T_POP, .6, 'pop.', 640, 600, '#fff', .05, 80);
  comic(tl, WD.out0 + .1, .9, '...', 760, 560, '#fff', .05, 110);
  comic(t, WD.fucking1, .8, 'ONE.', 300, 560, '#fff', -.06, 120); comic(t, WD.bulb1 + .1, .8, 'BULB.', 760, 1060, '#ffd23a', .05, 120);
  comic(t, T_SCREW - .1, .6, 'squeak', 760, 560, '#fff', .05, 80); comic(t, T_SCREW + .1, .5, 'ding!', 300, 520, '#ffd23a', -.05, 90); comic(t, T_DIE, .9, 'fzzzt', 540, 560, '#fff', -.05, 120);
  T_BX.forEach((tb, k) => comic(t, tb, .3, 'THUD', [300, 760, 540, 300, 760, 540][k], [1060, 1080, 560, 600, 560, 1060][k], '#fff', k % 2 ? .05 : -.05, 100)); comic(t, T_BX[5] + .1, .55, 'BULK DEAL', 540, 1080, '#ffd23a', .04, 100);
  comic(t, P[4] + .1, .9, 'ZOOOM', 540, 470, '#ffd23a', .05, 130); comic(t, P[5] + .05, .7, 'WHEEE', 760, 560, '#fff', .05, 110); comic(t, T_TOP + .2, .55, 'TIMBER', 540, 1080, '#fff', -.05, 120);
  comic(t, P[7] + .15, .9, 'ZOOOOM', 540, 470, '#ffd23a', .05, 140); comic(t, T_CA + .4, 1.0, 'blah blah', 760, 560, '#fff', .05, 90);
  comic(t, WD.wrapped8 + .2, 1.0, 'WRAP WRAP WRAP', 540, 1080, '#ffd23a', -.04, 90); comic(t, pend(8) - .45, .5, 'mmmf', 760, 560, '#fff', .05, 90);
  comic(t, T_PLUG, .8, 'CLICK', 760, 560, '#fff', .05, 130);
  comic(t, T_LAND, .8, 'SKREEEE', 540, 520, '#fff', -.05, 130); comic(t, T_LAND + .9, .7, 'ding dong', 760, 1060, '#fff', .05, 80);
  comic(t, T_FUSE, .7, 'BZZZT', 540, 520, '#ffd23a', .05, 160); comic(t, T_FUSE + .3, .6, 'boom', 760, 1060, '#fff', .05, 100);
  comic(t, P[12] + .3, 1.2, 'blink', 760, 520, '#e3263a', .05, 70);
  comic(t, P[13] + .02, 1.1, 'NEXT YEAR', 540, 420, '#ffd23a', -.04, 110); comic(t, T_STR0 + .9, .9, 'boing boing', 760, 1060, '#fff', .05, 70);
  comic(t, T_ON, .7, 'ding', 760, 560, '#ffd23a', .05, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['bell', .05], ['pop', T_POP + T_END], ['ding', WD.bulb0], ['sting', WD.fucking1], ['thud', WD.fucking1 + .1], ['thud', WD.bulb1],
  ['step', P[2] + .2], ['hop', T_SCREW - .35], ['creak', T_SCREW - .1], ['ding', T_SCREW + .1], ['zap', T_DIE], ['groan', T_DIE + .5],
  ...T_BX.map(tb => ['thud', tb]), ['whoosh', T_BX[0] - .4], ['jingle', T_BX[5] + .1],
  ['whoosh', P[4] + .1], ['run', P[4] + .1], ['jingle', P[4] + .4], ['whoosh', P[5]], ['jingle', P[5] + .2], ['spin', P[6]], ['yelp', P[6] + .2], ['thud', T_TOP + .4],
  ['run', P[7]], ['whoosh', P[7] + .2], ['skid', T_CA - .1], ['blabla', T_CA + .3],
  ['spin', WD.wrapped8 + .1], ['sting', WD.fucking2], ['jingle', WD.wrapped8 + .5], ['jingle', pend(8) - .4],
  ['hop', P[9] + .2], ['ding', T_PLUG], ['zap', T_PLUG], ['jingle', T_PLUG + .1], ['boom', T_PLUG + .05],
  ['plane', P[10] + .1], ['plane', P[10] + .7], ['skid', T_LAND], ['crash', T_LAND], ['thud', T_LAND + .1], ['doorbell', T_LAND + .9],
  ['buzz', T_FUSE - .4, .4, 1.2], ['zap', T_FUSE], ['boom', T_FUSE + .05], ['pop', T_FUSE + .3],
  ['night', T_DARK - .2], ['sting', WD.fucking3], ['beep', P[12] + .3], ['beep', P[12] + 1.4],
  ['bell', P[13] + .05], ['hop', T_STR0 + .2], ['hop', T_STR0 + .55], ['hop', T_STR0 + .9], ['hop', T_STR0 + 1.25], ['boing', P[13] + .4],
  ['whoosh', P[14] + .05], ['ding', T_ON], ['jingle', T_ON + .05],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
