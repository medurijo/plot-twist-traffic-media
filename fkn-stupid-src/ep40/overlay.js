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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_HIT, T_WALL, T_LAND]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, T_SQ + .1, .8, 'squeeze', 760, 520, '#fff', .05, 90);
  comic(t, T_DRIP + .3, .9, 'plip.', 300, 1080, '#9fd8f4', -.05, 110); comic(t, P[2] + .5, .9, 'hmm?', 760, 520, '#fff', .05, 110);
  comic(t, WD.it3 + .1, .8, 'hi.', 300, 560, '#fff', -.05, 110); comic(t, T_BITE, .7, 'CHOMP', 760, 520, '#ffd23a', .06, 140);
  comic(t, T_WAVE + .1, .8, 'move pls', 300, 560, '#fff', -.05, 100); comic(t, T_ZIP, .5, 'ZIP', 760, 520, '#fff', .05, 120);
  comic(t, T_RUSH, .5, 'blub blub', 300, 1080, '#9fd8f4', -.05, 90); comic(t, T_HIT, .8, 'SPLOOSH', 540, 470, '#9fd8f4', -.05, 150); comic(t, T_WALL, .6, 'SPLAT', 760, 600, '#fff', .05, 120);
  comic(t, P[7] + .2, 1.2, 'WHIP WHIP', 540, 470, '#fff', .04, 120);
  comic(t, T_SPR + .2, .9, 'FWOOOSH', 540, 470, '#9fd8f4', -.05, 130); comic(t, T_SPR + .8, 1.0, 'AAAAH', 760, 300, '#fff', .05, 100);
  comic(t, T_GRAB, .6, 'GOTCHA', 540, 470, '#ffd23a', .05, 120); comic(t, T_RISE + .2, .8, 'uh oh', 760, 1080, '#fff', -.05, 100);
  comic(t, P[10] + .2, .9, 'WHEEEE', 540, 470, '#fff', -.05, 130);
  comic(t, T_DRY + .1, .6, 'pfft.', 760, 560, '#fff', .05, 110); comic(t, T_FALL - .5, .5, '...', 540, 470, '#fff', 0, 140);
  comic(t, T_LAND, .7, 'SQUISH', 540, 470, '#ffd23a', .05, 150);
  comic(t, T_PICK + .1, .6, 'boing', 300, 1080, '#fff', -.05, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .3], ['creak', T_SQ], ['creak', WD.nothing], ['creak', WD.nothing + .4], ['pop', T_DRIP + .45], ['squish', P[2] + .3],
  ['chomp', P[3] + .3], ['chomp', P[3] + .9], ['stretch', P[3] + .5], ['sting', WD.fucking1], ['chomp', T_BITE + .05], ['stretch', P[4] + .6],
  ['blabla', T_WAVE], ['whoosh', T_ZIP], ['skid', T_ZIP + .05], ['rumble', T_RUSH], ['splash', T_HIT], ['spray', T_HIT, 2.6], ['splat', T_WALL], ['sting', WD.fucking2], ['scream', T_HIT + .05],
  ['spray', P[7], 1.8], ['whoosh', P[7] + .3], ['whoosh', P[7] + .9], ['spray', P[8], 2.3], ['launch', T_SPR + .2], ['scream', T_SPR + .3],
  ['whoosh', P[9]], ['splash', T_GRAB], ['spray', T_GRAB, 2.0], ['launch', T_RISE], ['spray', P[10], 2.4], ['sting', WD.fucking3], ['scream', WD.fucking3 + .1],
  ['spray', P[11], .6], ['pop', T_DRY + .1], ['crickets', T_DRY + .3, .9], ['whoosh', T_FALL], ['scream', T_FALL + .1], ['squish', T_LAND], ['thud', T_LAND],
  ['creak', P[13] + .3], ['whoosh', P[13] + .5], ['skid', P[13] + 1.0], ['boing', T_PICK + .05], ['ding', T_PICK + .4]];
window.renderAt = renderAt; window.ready = true;
