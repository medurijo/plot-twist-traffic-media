// ---------- 2D overlay ----------
function comic(t, t0, dur, txt, x, y, col, rot = -.08, sz = 120) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .12)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(x, y); g2.rotate(rot + Math.sin(d * 30) * .03); g2.scale(s, s);
  g2.font = `900 ${sz}px "Inter Display"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = sz * .22; g2.strokeStyle = '#1b1b20'; g2.strokeText(txt, 0, 0); g2.fillStyle = col; g2.fillText(txt, 0, 0); g2.restore(); }
function badge(t, label, n, col = '#fff') { g2.save(); g2.translate(790, 300); g2.rotate(.05); g2.fillStyle = '#1b2a44'; g2.fillRect(-230, -95, 460, 190); g2.strokeStyle = '#ffd23a'; g2.lineWidth = 10; g2.strokeRect(-230, -95, 460, 190);
  g2.fillStyle = '#ffd23a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '800 40px "Inter Display"'; g2.fillText(label, 0, -48); g2.font = '900 104px "Inter Display"'; g2.fillStyle = col; g2.fillText(String(n), 0, 30); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_H1, T_FHIT, T_WALL, T_SHOT]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function post(t, L, cam) { const v = g2.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,20,40,${.28 + L.k * .25})`); g2.fillStyle = v; g2.fillRect(0, 0, W, H);
  g2.save(); g2.globalCompositeOperation = 'soft-light'; const gr = g2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,150,110,.22)'); gr.addColorStop(1, 'rgba(90,80,160,.2)'); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore();
  const d = t - cam.st; if (d < .07 && cam.shot > 0) { g2.fillStyle = `rgba(255,255,255,${(1 - d / .07) * .16})`; g2.fillRect(0, 0, W, H); } }
function sparkle(t, t0, dur, pts) { const d = t - t0; if (d < 0 || d > dur) return; pts.forEach(([x, y, s], k) => { const a = Math.sin(clamp(d / dur) * Math.PI) * (.6 + .4 * Math.sin(t * 20 + k)); const r = s * a; g2.save(); g2.translate(x, y); g2.rotate(t * 2 + k); g2.fillStyle = '#fffbe0'; g2.beginPath();
  for (let j = 0; j < 8; j++) { const rr = j % 2 ? r * .22 : r; const an = j * Math.PI / 4; g2.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g2.closePath(); g2.fill(); g2.restore(); }); }
function snow2d(t, a = 1) { for (let k = 0; k < 110; k++) { const sp = 70 + hsh(k, 3) * 110, x = ((hsh(k, 1) * W + Math.sin(t * 1.3 + k) * 40) % W + W) % W, y = ((hsh(k, 2) * H + t * sp) % H + H) % H, r = 2.5 + hsh(k, 4) * 5; g2.fillStyle = `rgba(255,255,255,${(.45 + .4 * hsh(k, 5)) * a})`; g2.beginPath(); g2.arc(x, y, r, 0, 6.283); g2.fill(); } }
function rays(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; g2.translate(980, 120); for (let k = 0; k < 12; k++) { g2.rotate(Math.PI * 2 / 12); g2.fillStyle = `rgba(255,236,170,${.13 * a * (.6 + .4 * Math.sin(t * 3 + k))})`; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(1500, -90); g2.lineTo(1500, 90); g2.closePath(); g2.fill(); }
  const gr = g2.createRadialGradient(0, 0, 10, 0, 0, 520); gr.addColorStop(0, `rgba(255,250,220,${.9 * a})`); gr.addColorStop(1, 'rgba(255,220,150,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 0, 520, 0, 6.283); g2.fill(); g2.restore(); }
function card(t, t0, dur, l1, l2) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 340); g2.rotate(-.05); g2.scale(s, s); g2.fillStyle = '#f4f1e8'; g2.fillRect(-260, -150, 520, 300); g2.strokeStyle = '#1b1b20'; g2.lineWidth = 10; g2.strokeRect(-260, -150, 520, 300);
  g2.fillStyle = '#e3263a'; g2.fillRect(-260, -150, 520, 80); g2.fillStyle = '#fff'; g2.font = '900 54px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l1, 0, -110); g2.fillStyle = '#1b1b20'; g2.font = '900 92px "Inter Display"'; g2.fillText(l2, 0, 40); g2.restore(); }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  snow2d(t, .8);
  comic(tl, -.6, .9, 'hehehe', 760, 520, '#fff', .05, 90); comic(tl, T_H0, .7, 'SPLAT', 300, 560, '#fff', -.05, 140);
  comic(t, WD.weapon, .8, 'WEAPON!', 540, 520, '#ffd23a', -.05, 120);
  comic(t, P[2] + .1, .8, 'pack pack', 760, 560, '#fff', .05, 90); comic(t, T_THR, .5, 'YEET', 300, 520, '#ffd23a', -.05, 140); comic(t, T_H1, .55, 'SPLAT', 700, 1080, '#fff', .05, 150);
  comic(t, P[4] + .2, .9, 'ZIP ZIP', 540, 520, '#ffd23a', .05, 120); comic(t, P[5] + .1, .9, 'ZIP ZIP ZIP', 540, 520, '#ffd23a', -.05, 110); comic(t, T_FH1, .6, 'TA-DA', 300, 560, '#fff', -.05, 110);
  comic(t, T_CAN, .7, 'BOING', 760, 560, '#fff', .05, 130);
  comic(t, T_SHOT, .7, 'BOOM', 300, 520, '#ffd23a', -.05, 170); comic(t, T_FHIT, .6, 'KAPOW', 760, 560, '#fff', .05, 130);
  comic(t, P[8] + .05, .8, 'WHEEEE', 760, 460, '#fff', .05, 110); comic(t, T_WALL, .7, 'SPLAT', 300, 560, '#fff', -.05, 150);
  comic(t, P[9] + .1, .9, 'ZOOOOM', 540, 470, '#ffd23a', .05, 140); comic(t, WD.stop + .2, .9, 'TWEEEET', 540, 480, '#fff', -.05, 130);
  comic(t, T_F + .05, 1.5, 'POW POW POW', 540, 480, '#ffd23a', .05, 110);
  comic(t, T_POPS, .7, 'POOF', 760, 560, '#fff', .05, 140);
  comic(t, T_NOSE, .6, 'BOOP', 300, 560, '#ffd23a', -.05, 140);
  comic(t, WD.shook, 1.0, 'shake shake', 540, 500, '#fff', .05, 90);
  comic(t, WD.more + .1, .9, 'hehehe', 300, 520, '#fff', -.05, 90); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['wind', .05], ['whoosh', T_REL], ['splat', T_H0], ['thud', T_H0], ['blabla', P[1] + .3], ['sting', WD.fucking1], ['scream', WD.fucking1 + .05],
  ['squish', P[2] + .2], ['squish', P[2] + .6], ['whoosh', T_THR], ['splat', T_H1], ['thud', T_H1 + .3], ['yelp', T_H1 + .05],
  ['run', P[4] + .1], ['whoosh', P[4] + .2], ['dig', P[4] + .5], ['run', P[5] + .1], ['whoosh', P[5] + .2], ['dig', P[5] + .5], ['ding', T_FH1],
  ['sting', WD.fucking2], ['boing', T_CAN], ['boom', T_SHOT], ['launch', T_SHOT + .05], ['crash', T_FHIT], ['thud', T_FHIT + .4], ['scream', T_SHOT + .3], ['splat', T_WALL], ['thud', T_WALL],
  ['run', P[9]], ['whoosh', P[9] + .2], ['hop', T_CA], ['buzz', WD.stop + .2, .6, 2400],
  ['boom', T_F], ['boom', T_F + .5], ['boom', T_F + 1.0], ['boom', T_F + 1.5], ['splat', T_F + .35], ['splat', T_F + .6], ['splat', T_F + .85], ['splat', T_F + 1.1], ['splat', T_F + 1.35], ['splat', T_F + 1.6], ['scream', T_F + .2],
  ['sting', WD.fucking3], ['pop', T_POPS], ['boing', T_POPS + .05], ['step', P[12] + .2], ['step', P[12] + .5], ['pop', T_NOSE], ['ding', T_NOSE + .1],
  ['bell', WD.shook], ['squish', WD.more],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
