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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_DROP, T_LID]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function flash(t, t0, dur, a0) { const d = t - t0; if (d < 0 || d > dur) return; g2.fillStyle = `rgba(255,240,200,${a0 * (1 - d / dur)})`; g2.fillRect(0, 0, W, H); }
function fx2d(t) { const tl = t >= P[11] ? t - T_END : t; const i = ph(t);
  night(t, i === 9 ? clamp((t - P[9] - .3) / 1.5) * .55 : 0); rays(t, i === 10 ? .9 : (i === 11 ? .6 * clamp((-1.0 - tl) / 1.5) : 0));
  card(tl, WD.drew + .1, 1.9, 'SECRET SANTA', 'ME?!'); comic(tl, WD.fucking1, 1.0, 'WHAT?!', 540, 1600, '#ff5040', .05, 150);
  card(tl, -2.4, 1.7, 'SECRET SANTA', 'ME?!'); comic(tl, -1.45, .6, 'ZOOM', 760, 1600, '#ffd23a', .05, 110); comic(tl, -2.0, .6, 'hm.', 300, 1080, '#fff', -.05, 100);
  comic(t, WD.bought, .8, '$$$', 760, 1080, '#3fb24a', .06, 140); comic(t, T_DROP, .8, 'BOING', 540, 470, '#ffd23a', -.06, 150);
  comic(t, T_HIDE + .3, .8, 'shhh...', 760, 1080, '#fff', .05, 100); comic(t, T_SPIN + .1, 1.3, 'where is it?!', 540, 470, '#fff', -.05, 100);
  comic(t, T_FOUND + .3, .8, 'oh?', 760, 1080, '#fff', .05, 110); comic(t, T_JOY, 1.3, 'SURPRISE!!!', 540, 1600, '#ffd23a', .04, 140);
  comic(t, T_COPIN + .2, .6, 'ZOOM', 300, 1600, '#ffd23a', -.05, 110); comic(t, T_COPST, .8, 'TWEEEET', 760, 1080, '#fff', .05, 120);
  comic(t, T_GIVE + .2, 1.0, 'aww...', 760, 1600, '#f08aa8', .05, 120); comic(t, P[6] + .9, .5, '!!!', 760, 1600, '#ff5040', .05, 140);
  comic(t, T_GAVE, .7, 'SHOVE', 300, 1600, '#fff', -.05, 120); comic(t, P[8] + .7, .6, 'J’ACCUSE!', 540, 1600, '#fff', .04, 110);
  comic(t, P[9] + .3, .5, 'yours', 300, 1080, '#fff', -.05, 100); comic(t, P[9] + .95, .5, 'yours', 760, 1080, '#fff', .05, 100); comic(t, P[9] + 1.5, .45, 'yours', 300, 1080, '#fff', -.05, 100); comic(t, P[9] + 1.95, .4, 'YOURS', 760, 1080, '#fff', .05, 110);
  card(t, WD.fucking3 + .1, 1.4, 'LATER', '3:00 AM');
  card(t, P[10] + .05, 1.4, 'DEC 25', 'MORNING'); flash(t, T_LID, .3, .6); comic(t, T_LID, 1.0, 'POP!', 540, 1600, '#ffd23a', .04, 150); comic(t, T_LID + .8, 1.0, 'ooooh...', 760, 1080, '#fff', .05, 100); }
function rain2d(t, a) { if (a <= 0) return; g2.save(); g2.strokeStyle = `rgba(200,225,255,${.35 * a})`; g2.lineWidth = 3; for (let k = 0; k < 90; k++) { const x = ((hsh(k, 1) * W + t * 60) % W + W) % W, y = ((hsh(k, 2) * H + t * (900 + hsh(k, 3) * 500)) % H + H) % H; g2.beginPath(); g2.moveTo(x, y); g2.lineTo(x - 8, y + 40); g2.stroke(); } g2.restore(); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[8], P[10]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['paper', .3], ['paper', WD.drew], ['sting', WD.fucking1], ['scream', WD.fucking1 + .05], ['hop', WD.fucking1 + .1], ['thud', WD.fucking1 + .45], ['hop', WD.fucking1 + .5], ['thud', WD.fucking1 + .8],
  ['ring', WD.bought], ['whoosh', T_DROP - .6], ['boing', T_DROP], ['thud', T_DROP],
  ['squeak', T_HIDE + .2], ['spin', T_SPIN], ['whoosh', T_SPIN + .2], ['whoosh', T_SPIN + .8], ['dizzy', T_FOUND], ['thud', T_FOUND + .3], ['ding', T_FOUND + .45],
  ['sting', WD.fucking2], ['fanfare', T_JOY + .05], ['pop', T_JOY + .05], ['burst', T_JOY + .1], ['hop', T_JOY + .2], ['hop', T_JOY + .65],
  ['run', T_COPIN], ['whoosh', T_COPIN + .05], ['skid', T_COPST - .1], ['whistle', T_COPST + .05], ['blabla', T_COPST + .8],
  ['step', P[5] + .1], ['step', P[5] + .35], ['paper', T_GIVE], ['chime2', T_GIVE + .2],
  ['scream', P[6] + .1], ['hop', P[6] + .2], ['thud', P[6] + .5], ['hop', P[6] + .55], ['thud', P[6] + .85], ['hop', P[6] + .9],
  ['whoosh', P[7] + .2], ['thud', T_GAVE], ['punch', T_GAVE], ['blabla', P[8] + .2], ['yelp', P[8] + .4],
  ['whoosh', P[9] + .2], ['whoosh', P[9] + .75], ['whoosh', P[9] + 1.25], ['whoosh', P[9] + 1.65], ['whoosh', P[9] + 2.0], ['whoosh', P[9] + 2.35], ['whoosh', P[9] + 2.65], ['whoosh', P[9] + 2.95], ['whoosh', P[9] + 3.25], ['whoosh', P[9] + 3.5], ['night', P[9] + .5], ['crickets', P[9] + 1.2, 2.4], ['sting', WD.fucking3],
  ['birds', P[10] + .05], ['chime2', P[10] + .1], ['paper', T_LID - .2], ['pop', T_LID], ['boing', T_LID + .02], ['burst', T_LID + .05], ['fanfare', T_LID + .15],
  ['paper', P[11] + .5], ['groan', P[11] + 1.6], ['run', T_END - 1.45], ['whoosh', T_END - 1.4]];
window.renderAt = renderAt; window.ready = true;
