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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_CUT + .35, T_HIT, T_FDOWN]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  comic(tl, .6, 1.0, 'tweet', 760, 520, '#ffd23a', .05, 100);
  comic(t, WD.property - .1, .8, 'MY AIR.', 300, 560, '#fff', -.05, 110);
  comic(t, T_SAW1 + .1, .8, 'zzt zzt', 760, 520, '#fff', .05, 100); comic(t, T_CUT + .35, .7, 'BONK', 540, 470, '#ffd23a', -.05, 150); comic(t, T_CUT + .9, .6, 'tweet?', 300, 1080, '#ffd23a', -.05, 90);
  comic(t, T_ON + .05, .7, 'RIIIP', 760, 1080, '#fff', .05, 100); comic(t, WD.down4 + .1, .7, 'perfect.', 300, 560, '#fff', -.05, 100);
  comic(t, WD.trespassing5 + .3, .7, 'sigh.', 760, 560, '#fff', .05, 110);
  comic(t, T_FUP, .6, 'YANK', 540, 470, '#ffd23a', -.05, 140); comic(t, T_FDOWN, .6, 'THUNK', 760, 560, '#fff', .05, 130);
  comic(t, WD.side - .2, .9, 'MINE.', 760, 520, '#ffd23a', .05, 120); comic(t, WD.neighbor8 + .4, .8, '...hi.', 300, 560, '#fff', -.05, 110);
  comic(t, T_CALL + .3, .9, 'yes police?', 540, 470, '#fff', -.04, 90);
  comic(t, T_COP + .3, .5, 'ZOOM', 760, 520, '#fff', .05, 130); comic(t, T_UP + .1, .6, 'ZOOM ZOOM', 300, 560, '#fff', -.05, 100); comic(t, T_SIT + .3, .8, 'chomp', 760, 560, '#ffd23a', .05, 100);
  comic(t, T_SAW2 + .1, .8, 'zzt zzt zzt', 300, 560, '#fff', -.05, 90); comic(t, T_TIMBER + .1, .8, 'TIMBER', 540, 470, '#ffd23a', -.05, 150); comic(t, T_HIT, .7, 'CRUNCH', 760, 1080, '#fff', .05, 130); comic(t, T_HIT + .5, .5, 'oof', 760, 1080, '#fff', -.05, 110);
  comic(t, T_MADE + .5, 1.1, 'PUT. IT. BACK.', 540, 1120, '#fff', -.04, 100);
  comic(t, T_TAPE2, .8, 'RIIIIIP', 760, 520, '#fff', .05, 110); comic(t, T_RISE + .05, .6, 'BOING', 300, 1080, '#ffd23a', -.05, 120); comic(t, T_FBACK + .35, .6, 'THUNK', 760, 560, '#fff', .05, 120); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]), ...SIGNS.map(s => ['sign', at(s[0], s[1])]),
  ['birds', .3], ['birds', 2.2], ['sting', WD.fucking1], ['blabla', WD.fucking1 + .1],
  ['snip', T_SAW1, .9], ['crash', T_CUT], ['bonk', T_CUT + .35], ['birds', T_CUT + .8],
  ['groan', WD.vandalism + .3], ['hop', P[4] + .2], ['tape', T_ON], ['tape', T_ON + .35], ['ding', WD.down4 + .1],
  ['creak', WD.still + .1], ['stretch', T_RIP], ['sting', WD.fucking2], ['pop', T_FUP], ['step', T_FUP + .6], ['step', T_FUP + .9], ['thud', T_FDOWN], ['slam', T_FDOWN],
  ['ding', WD.side - .2], ['slurp', P[8] + .2], ['dial', T_CALL], ['blabla', T_CALL + .4],
  ['siren', T_COP - .3], ['whoosh', T_COP + .1], ['skid', T_UP - .05], ['run', T_UP], ['chomp', T_SIT + .3],
  ['snip', T_SAW2, 1.0], ['sting', WD.fucking3], ['creak', T_TIMBER], ['whoosh', T_TIMBER + .3], ['crash', T_HIT], ['boom', T_HIT], ['scream', T_HIT + .05], ['launch', T_HIT + .05], ['thud', T_COPL],
  ['blabla', T_MADE], ['tape', T_TAPE2], ['tape', T_TAPE2 + .3], ['whoosh', T_TAPE2 + .1], ['boing', T_RISE], ['boing', T_RISE + .3], ['whoosh', T_FBACK], ['thud', T_FBACK + .35], ['birds', T_SW + .1]];
window.renderAt = renderAt; window.ready = true;
