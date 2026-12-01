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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, WD.fucking4, T_LAND, T_NBL, T_FRZ, T_HIT, T_FALL + .3]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 20; } return 0; })();
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore();
  for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,240,${.5 + .5 * Math.sin(t * 3 + k)})`; g2.fillRect(hsh(k, 21) * W, hsh(k, 22) * 600, 4, 4); } }
function frost(t, a) { if (a <= 0) return; g2.save(); const gr = g2.createRadialGradient(540, 960, 520, 540, 960, 1150); gr.addColorStop(0, 'rgba(220,240,255,0)'); gr.addColorStop(1, `rgba(220,240,255,${.32 * a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore(); }
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t; const i = ph(t);
  const nf = nightF(t); if (nf > 0) night(t, .5 * nf); if (i >= 9 && i <= 12) frost(t, i === 9 ? clamp((t - T_FRZ) / .4) : 1); rays(t, i === 13 ? clamp((t - WD.morning + .2) / .3) * (1 - clamp((t - pend(13) + .3) / .3)) : 0);
  if (t >= P[14] && t < NEND) { comic(t, P[14] + .15, .9, 'NOPE', 760, 520, '#9ad4ff', .05, 110); comic(t, WD.fucking4, .7, 'GRRR', 300, 560, '#ff5a4a', -.05, 130); }
  comic(tl, .5, 1.1, 'ice.', 760, 1080, '#9ad4ff', .05, 90); comic(tl, WD.sidewalk0 + .2, .7, 'grrr', 300, 1080, '#fff', -.05, 80);
  comic(t, T_SL, .6, 'WHOOP', 540, 520, '#fff', -.05, 130); comic(t, T_LAND, .7, 'THUD', 760, 1060, '#fff', .05, 130); comic(t, WD.fucking1 + .05, .8, 'ONE TIME!', 540, 520, '#ff5a4a', .04, 110);
  comic(t, T_SK0 + .05, .9, 'shake shake', 540, 1060, '#fff', .04, 80); comic(t, T_SK0 + .4, .7, '3 grains', 760, 520, '#fff', -.05, 70);
  comic(t, T_SAK0, .9, 'A LITTLE', 540, 500, '#ffd23a', -.05, 120);
  comic(t, P[4] + .1, .8, 'blah blah', 300, 1060, '#fff', -.05, 80); comic(t, T_NBS + .05, .7, 'WHEE', 540, 520, '#fff', .05, 130); comic(t, T_NBL, .8, 'CRUNCH', 540, 560, '#fff', -.05, 120);
  comic(t, T_F0 + .1, .8, 'FWOOSH', 300, 560, '#ffb04a', -.05, 120); comic(t, T_BIG + .05, 1.0, 'FWOOOOOSH', 540, 480, '#ff7a2a', .04, 130);
  comic(t, T_PUD + .2, .9, 'splosh', 760, 1060, '#9ad4ff', .05, 90); comic(t, P[6] + 1.2, .9, 'quack', 300, 1060, '#ffd23a', -.05, 90);
  comic(t, P[7] + .15, .9, 'ZOOOOM', 540, 540, '#ffd23a', .05, 140); comic(t, T_COP + .02, .6, 'SPLASH', 760, 520, '#9ad4ff', .05, 120); comic(t, T_COP + .5, .9, 'blah blah', 300, 1060, '#fff', -.05, 90);
  comic(t, P[8] + .5, 1.0, 'brrr', 540, 1060, '#9ad4ff', .05, 110);
  comic(t, T_FRZ, .8, 'KRRRK', 540, 520, '#dff4ff', -.05, 140); comic(t, T_FRZ + .5, .8, 'stuck', 760, 1060, '#fff', .05, 90);
  comic(t, P[10] + .2, 1.0, 'WHEEEE', 540, 520, '#ffd23a', .05, 130); comic(t, T_FALL + .3, .7, 'BONK', 760, 1060, '#fff', .05, 120);
  comic(t, P[11] + .3, 1.0, 'graceful', 540, 1060, '#fff', -.04, 90); sparkle(t, P[11] + .1, pend(11) - P[11], [[300, 700, 50], [800, 620, 40], [640, 900, 34], [420, 1020, 30]]);
  comic(t, T_PUSH, .7, 'HUP', 300, 560, '#fff', -.05, 110); comic(t, T_PUSH + .4, 1.0, 'SWEEP SWEEP', 540, 1060, '#fff', .04, 90); comic(t, T_HIT, 1.0, 'STRIKE!', 540, 520, '#ffd23a', -.05, 150);
  comic(t, WD.morning, 1.0, 'MORNING', 540, 420, '#ffd23a', .05, 110); comic(t, T_THAW + .45, .8, 'drip', 760, 1060, '#9ad4ff', .05, 90); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['wind', .05], ['step', P[1] + .05], ['step', P[1] + .2], ['whoosh', T_SL], ['yelp', T_SL + .05], ['thud', T_LAND], ['splat', T_LAND + .02], ['sting', WD.fucking1], ['dizzy', WD.time + .2],
  ['jar', T_SK0 + .1], ['jar', T_SK0 + .35], ['jar', T_SK0 + .6], ['rumble', T_SAK0 + .1], ['whoosh', T_SAK0 + .1], ['splat', T_SAK0 + .5],
  ['step', P[4] + .2], ['step', P[4] + .5], ['blabla', P[4] + .1], ['whoosh', T_NBS], ['scream', T_NBS + .1], ['crash', T_NBL],
  ['launch', T_F0], ['fire', T_F0, 2.6], ['burst', T_F0 + .1], ['sting', WD.fucking2], ['boom', T_BIG + .05], ['launch', T_BIG],
  ['splash', T_PUD], ['squish', P[6] + 1.1],
  ['run', P[7]], ['whoosh', P[7] + .2], ['splash', P[7] + .4], ['splash', P[7] + .9], ['skid', T_COP - .15], ['splash', T_COP], ['blabla', T_COP + .3],
  ['night', P[8] + .05], ['wind', P[8] + .4],
  ['jar', T_FRZ - .05], ['crash', T_FRZ], ['creak', T_FRZ + .3],
  ['skid', P[10] + .3], ['spin', P[10] + .6], ['honk', P[10] + 1.0], ['sting', WD.fucking3], ['thud', T_FALL + .3],
  ['spin', P[11] + .2], ['ding', P[11] + .9],
  ['hop', T_PUSH], ['skid', T_PUSH + .1], ['spray', T_PUSH + .4, 1.0], ['crash', T_HIT], ['clank', T_HIT + .1], ['fanfare', T_HIT + .3],
  ['crow', WD.morning - .1], ['birds', WD.morning + .3], ['pop', T_THAW + .4], ['run', T_THAW + .65],
  ['ding', P[14] + .1], ['sting', WD.fucking4],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
