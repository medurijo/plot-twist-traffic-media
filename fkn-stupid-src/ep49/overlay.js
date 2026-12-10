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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_LOUD, T_BLAST, T_EXP]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function zz(t, t0, t1) { if (t < t0 || t > t1) return; for (let k = 0; k < 3; k++) { const f = ((t - t0) * .8 + k / 3) % 1; g2.save(); g2.globalAlpha = Math.sin(f * Math.PI); g2.font = `900 ${70 + f * 50}px "Inter Display"`; g2.fillStyle = '#fff'; g2.strokeStyle = '#1b1b20'; g2.lineWidth = 14; g2.textAlign = 'center'; g2.strokeText('z', 640 + f * 160, 820 - f * 260); g2.fillText('z', 640 + f * 160, 820 - f * 260); g2.restore(); } }
function notes(t, a, n = 10, y0 = 700) { if (a <= 0) return; g2.save(); g2.font = '900 90px "Inter Display"'; g2.textAlign = 'center'; g2.lineWidth = 14; g2.strokeStyle = '#1b1b20'; for (let k = 0; k < n; k++) { const f = (t * .45 + hsh(k, 1)) % 1; const x = 140 + hsh(k, 2) * 800 + Math.sin(t * 3 + k) * 40, y = y0 - f * 520; g2.globalAlpha = a * Math.sin(f * Math.PI); g2.fillStyle = ['#ffd23a', '#fff', '#ff6f6f', '#7ad86a'][k % 4]; const c = k % 2 ? '\u266A' : '\u266B'; g2.strokeText(c, x, y); g2.fillText(c, x, y); } g2.restore(); }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t); const il = ph(tl);
  snow2d(t, .45 + nightF(t) * .4); const nf = nightF(t); if (nf > 0) night(t, .5 * nf);
  const singA = (il <= 1 || (il === 12 && tl > T_BACK + .4) || tl < 0) ? .8 : (i >= 4 && i <= 5) || (i >= 7 && i <= 9) || (i === 10 && t < T_ZIP0) ? 1 : 0; notes(tl, singA, i >= 4 && tl > 0 && i <= 10 ? 14 : 7);
  if (i === 2 || i === 3) notes(t + 7, 1, 8, 900);
  comic(tl, .3, .9, 'fa la la la la', 540, 470, '#fff', .05, 90); comic(tl, T_OPEN, .5, 'creak', 300, 1060, '#fff', -.05, 90);
  comic(t, WD.peace, .7, 'PEACE!', 760, 520, '#ffd23a', .05, 130);
  comic(t, WD.sang2, .9, 'LAAAAA', 540, 470, '#fff', -.05, 150); comic(t, T_LOUD, .9, 'LAAAAAAAAA', 540, 470, '#ff5040', .05, 130);
  comic(t, T_ZIN, 1.0, 'ZIP ZIP ZIP', 540, 470, '#ffd23a', .05, 120); counter(t, T_ZIN, T_ZIN1, 9);
  comic(t, T_MEG, .6, 'BOING', 300, 1060, '#fff', -.05, 130);
  comic(t, T_BLAST, .9, 'JINGLE BELLS!!!', 540, 470, '#ff5040', -.05, 110); comic(t, T_EXP, .7, 'KSSHHH', 760, 520, '#9fd8f4', .05, 140);
  comic(t, P[7] + .1, .7, 'ZOOOOM', 540, 470, '#ffd23a', .05, 130); comic(t, T_ARR + .1, .8, 'TWEEEET', 300, 1060, '#fff', -.05, 130);
  comic(t, WD.too + .1, .7, 'la la?', 760, 1060, '#fff', .05, 100); comic(t, WD.harmony, 1.0, 'AAAH-AAAH', 540, 470, '#ffd23a', -.04, 120);
  sparkle(t, WD.harmony, 1.1, [[220, 600, 50], [860, 560, 60], [540, 420, 40], [300, 900, 40], [800, 880, 45]]);
  comic(t, T_ZIP0, 1.1, 'ZIP ZIP ZIP', 540, 470, '#ffd23a', .05, 120);
  comic(t, P[11] + .3, 1.2, 'mmm mmm mmm', 760, 1060, '#fff', .05, 80); comic(t, WD.night11 + .3, .8, 'sip.', 300, 560, '#fff', -.05, 100);
  card(t, T_NEXT, 1.0, 'NEXT NIGHT', '6:00 PM'); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['bell', .2], ['bell', 1.4], ['creak', T_OPEN], ['sting', WD.fucking1], ['scream', WD.fucking1 + .05],
  ['blabla', P[2] + .1], ['scream', T_LOUD], ['wind', T_LOUD], ['whoosh', T_LOUD + .1],
  ['run', T_ZIN], ['whoosh', T_ZIN + .1], ['whoosh', T_ZIN + .5], ['whoosh', T_ZIN + .9], ['bell', T_ZIN1], ['sting', WD.fucking2], ['boing', T_MEG],
  ['boom', T_BLAST], ['wind', T_BLAST], ['scream', T_BLAST + .2], ['glass', T_EXP], ['crash', T_EXP], ['scream', T_EXP + .1], ['thud', T_EXP + .9],
  ['run', P[7]], ['whoosh', P[7] + .2], ['hop', T_ARR - .3], ['buzz', T_ARR + .1, .6, 2400], ['bell', P[8] + .3], ['bell', WD.harmony], ['ding', WD.harmony + .2], ['flap', T_BIRD],
  ['run', T_ZIP0], ['whoosh', T_ZIP0 + .1], ['tape', T_ZIP0 + .3], ['whoosh', T_ZIP0 + .6], ['tape', T_ZIP0 + .8], ['sting', WD.fucking3], ['ding', T_ZIP1],
  ['night', P[11]], ['crickets', P[11] + .3, 1.2], ['slurp', WD.night11 + .3], ['knock', T_NEXT + .1], ['whoosh', T_BACK], ['bell', T_BACK + .6]];
window.renderAt = renderAt; window.ready = true;
function snow2d(t, a = 1) { for (let k = 0; k < 110; k++) { const sp = 70 + hsh(k, 3) * 110, x = ((hsh(k, 1) * W + Math.sin(t * 1.3 + k) * 40) % W + W) % W, y = ((hsh(k, 2) * H + t * sp) % H + H) % H, r = 2.5 + hsh(k, 4) * 5; g2.fillStyle = `rgba(255,255,255,${(.45 + .4 * hsh(k, 5)) * a})`; g2.beginPath(); g2.arc(x, y, r, 0, 6.283); g2.fill(); } }
