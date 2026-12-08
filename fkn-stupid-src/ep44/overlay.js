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
function winFrame(t, a) { if (a <= 0) return; g2.save(); g2.globalAlpha = a; g2.fillStyle = 'rgba(190,215,235,.12)'; g2.fillRect(0, 0, W, H); g2.fillStyle = '#f4f1e8'; g2.strokeStyle = '#1b1b20'; g2.lineWidth = 6;
  for (const r of [[0, 0, 44, H], [W - 44, 0, 44, H], [0, 0, W, 50], [0, H - 60, W, 60], [150, 0, 24, H], [0, H * .3, W, 22]]) { g2.fillRect(...r); g2.strokeRect(...r); }
  g2.globalCompositeOperation = 'screen'; g2.fillStyle = 'rgba(255,255,255,.10)'; g2.beginPath(); g2.moveTo(150, 80); g2.lineTo(330, 80); g2.lineTo(120, 900); g2.lineTo(70, 900); g2.closePath(); g2.fill(); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_CUT1, T_SNIP, T_LAND]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, .9, 1.0, 'boing', 760, 520, '#7fd05a', .05, 100);
  comic(t, WD.one1, .55, 'ONE.', 300, 540, '#fff', -.05, 120); comic(t, WD.single, .6, 'SINGLE.', 760, 600, '#fff', .05, 110); comic(t, WD.leaf1, .8, 'LEAF.', 540, 480, '#7fd05a', -.04, 150);
  comic(t, WD.trimmed2, .5, 'snip', 760, 520, '#fff', .05, 100); comic(t, T_CUT1, .7, 'CHOMP', 300, 600, '#ffd23a', -.05, 130);
  comic(t, WD.lower + .2, .8, 'hm.', 760, 520, '#fff', .05, 110);
  comic(t, WD.trimmed4, .5, 'snip', 300, 520, '#fff', -.05, 100); comic(t, T_CUT2, .7, 'CHOMP', 760, 600, '#ffd23a', .05, 130);
  comic(t, WD.tall + .1, .8, 'hmmmm.', 300, 520, '#fff', -.05, 100);
  comic(t, F0 + .1, .9, 'SNIP SNIP SNIP', 540, 470, '#fff', -.04, 100); comic(t, F0 + 1.1, .8, 'SNIPSNIPSNIP', 540, 520, '#ffd23a', .04, 100); comic(t, F1 + .3, .9, 'perfect.', 760, 1080, '#fff', .05, 100);
  comic(t, WD.complain - .4, 1.0, 'MY HEDGE!!', 300, 520, '#fff', -.05, 110);
  comic(t, T_HAIR, .7, 'SNIP', 760, 480, '#ffd23a', .05, 130); comic(t, T_HAIR + .5, .6, 'better.', 300, 1080, '#fff', -.05, 90);
  comic(t, T_COP + .2, .5, 'ZOOM', 760, 520, '#fff', .05, 130); comic(t, WD.stop, .7, 'STOP!', 300, 520, '#fff', -.05, 130);
  comic(t, T_DON, .7, 'SNIP', 300, 520, '#ffd23a', -.05, 130); comic(t, T_DON + .45, .8, 'my donut...', 760, 1080, '#fff', .05, 90);
  if (i === 11 || i === 12) winFrame(t, 1);
  comic(t, WD.three - .05, .5, '1', 330, 380, '#ffd23a', -.1, 130); comic(t, WD.three + .2, .45, '2', 740, 400, '#ffd23a', .1, 130); comic(t, WD.three + .45, .9, '3', 560, 220, '#ffd23a', 0, 130);
  comic(t, T_SNIP, .7, 'snip.', 760, 500, '#fff', .05, 110);
  if (i === 14) sparkle(t, P[14], pend(14) - P[14], [[300, 900, 50], [760, 820, 60], [540, 1060, 40], [880, 1000, 45]]);
  comic(t, WD.perfect1 + .1, .8, 'ding', 760, 480, '#ffd23a', .05, 100);
  night(t, nightA(t)); comic(t, T_GROW + .3, .6, 'POP', 300, 520, '#fff', -.05, 120); comic(t, T_LEAF, .6, 'boing', 760, 520, '#7fd05a', .05, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .3], ['boing', .9], ['ding', WD.one1], ['ding', WD.single], ['sting', WD.fucking1], ['blabla', WD.fucking1 + .1], ['boing', WD.leaf1],
  ['snip', WD.trimmed2 - .1, .5], ['chomp', T_CUT1], ['whoosh', T_CUT1 + .1], ['groan', WD.lower + .1],
  ['step', P[4] + .1], ['step', P[4] + .3], ['snip', WD.trimmed4 - .1, .5], ['chomp', T_CUT2], ['birds', P[5] + .3], ['creak', WD.tall],
  ['snip', F0 - .1, F1 - F0], ['whoosh', F0 + .2], ['whoosh', F0 + .9], ['whoosh', F0 + 1.6], ['sting', WD.fucking2], ['ding', F1 + .2], ['pop', F1],
  ['step', T_NB + .2], ['step', T_NB + .45], ['step', T_NB + .7], ['slam', T_NB - .1], ['blabla', WD.complain - .4],
  ['snip', T_HAIR - .3, .4], ['pop', T_HAIR], ['ding', T_HAIR + .4],
  ['siren', T_COP - .4], ['whoosh', T_COP + .1], ['hop', T_JUMP], ['skid', T_LAND], ['thud', T_LAND],
  ['snip', T_DON - .35, .4], ['pop', T_DON], ['groan', T_DON + .4],
  ['ding', WD.head], ['sting', WD.fucking3], ['bonk', WD.three], ['bonk', WD.three + .25], ['bonk', WD.three + .5],
  ['snip', T_SNIP - .25, .3], ['pop', T_SNIP], ['ding', T_SNIP + .4],
  ['ding', WD.perfect1], ['birds', WD.perfect1 + .5], ['crickets', T_DARK + .1, 1.0], ['night', T_DARK],
  ['pop', T_GROW + .3], ['boing', T_GROW + .35], ['whoosh', T_GROW + .6], ['whoosh', T_GROW + .7], ['boing', T_LEAF], ['birds', T_SW + .1]];
window.renderAt = renderAt; window.ready = true;
