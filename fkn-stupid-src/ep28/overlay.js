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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_B0, T_B2, T_POOF, T_GP0 + .3, T_AV]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 20; } return 0; })();
function clock(t, t0, dur, txt) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .12) / .12)); g2.save(); g2.translate(780, 520); g2.scale(s, s); g2.rotate(.05);
  g2.fillStyle = '#f4f1e8'; g2.strokeStyle = '#1b1b20'; g2.lineWidth = 12; g2.beginPath(); g2.arc(0, 0, 120, 0, 6.283); g2.fill(); g2.stroke(); g2.lineCap = 'round';
  const a = t * 9; g2.lineWidth = 12; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(Math.sin(a) * 85, -Math.cos(a) * 85); g2.stroke(); g2.lineWidth = 16; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(Math.sin(a / 12) * 55, -Math.cos(a / 12) * 55); g2.stroke();
  g2.font = '900 64px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineWidth = 14; g2.strokeText(txt, 0, 175); g2.fillStyle = '#ffd23a'; g2.fillText(txt, 0, 175); g2.restore(); }
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore();
  for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,240,${.5 + .5 * Math.sin(t * 3 + k)})`; g2.fillRect(hsh(k, 21) * W, hsh(k, 22) * 600, 4, 4); } }
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t; const i = ph(t);
  snow2d(t, i === 3 ? .9 : .55); if (i === 3) night(t, .45); rays(t, i === 14 ? clamp((t - WD.morning14 + .2) / .3) : 0);
  if (t >= P[14] && t < NEND) { comic(t, T_DIG14 + .1, .9, 'TURBO DIG', 540, 520, '#fff', -.04, 110); comic(t, P[14] + 1.05, .7, 'POP', 300, 1060, '#fff', -.06, 100); comic(t, WD.morning14, 1.0, 'MORNING!', 540, 420, '#ffd23a', .05, 110); }
  comic(tl, .4, 1.0, 'clean!', 780, 1080, '#fff', .05, 80); comic(tl, WD.plow0 - .1, .8, 'BEEP BEEP', 320, 560, '#ffd23a', -.06, 90); comic(tl, T_B0 + .02, .7, 'FWOOMP', 540, 520, '#fff', .05, 140); comic(tl, T_B0 + .6, .8, '...', 780, 1060, '#fff', .05, 120);
  comic(t, P[1] + .05, .5, 'brrr', 760, 1060, '#9ad4ff', .06, 90); clock(t, P[1] + .5, T_DUG - P[1] - .5, '2 HOURS'); comic(t, WD.fucking1, .9, 'HUFF', 300, 560, '#fff', -.05, 120); comic(t, T_NB0 + .2, .8, 'hey!', 300, 1060, '#fff', -.05, 90); comic(t, WD.hours + .1, .8, 'done.', 760, 1060, '#fff', .05, 90);
  comic(t, P[2] + .02, 1.1, 'NEXT MORNING', 540, 420, '#ffd23a', -.04, 100); comic(t, P[2] + .5, .7, 'yawn', 760, 1060, '#fff', .05, 90); comic(t, T_B2 + .02, .7, 'FWOOMP', 540, 520, '#fff', .05, 140); comic(t, T_B2 + .7, .8, 'mmmf', 300, 1060, '#fff', -.05, 90);
  clock(t, P[3] + .2, 1.0, '11 PM'); clock(t, P[3] + 1.25, .9, '3 AM'); clock(t, P[3] + 2.2, .85, '5:59'); comic(t, P[3] + .6, 1.6, 'zzZ', 260, 1080, '#9ad4ff', -.05, 80);
  comic(t, WD.came4 - .1, .8, 'BEEP BEEP', 320, 560, '#ffd23a', -.06, 90); comic(t, WD.shoveled, 1.0, 'SHOVEL SHOVEL', 540, 1060, '#fff', .04, 90);
  comic(t, WD.itself - .1, .8, 'FWOOMP', 540, 520, '#fff', .05, 140); comic(t, WD.itself + .4, .9, 'HA!', 760, 1060, '#ffd23a', .05, 120); comic(t, WD.itself + .5, .8, 'help', 300, 600, '#fff', -.06, 80);
  comic(t, P[6] + .15, .9, 'ZOOOOM', 540, 540, '#ffd23a', .05, 140); comic(t, T_COP + .1, .9, 'blah blah', 300, 1060, '#fff', -.05, 90);
  comic(t, WD.buried7 - .2, .7, 'SHOVEL', 760, 560, '#fff', .05, 100); comic(t, T_CM1 - .05, .8, 'mmmf', 300, 1060, '#fff', -.05, 90);
  comic(t, T_J0 + .1, .6, 'HUP', 300, 1060, '#fff', .05, 110); comic(t, T_POOF, .7, 'POOF', 540, 520, '#fff', -.05, 150); comic(t, T_POOF + .3, .9, 'aaaaa', 300, 1060, '#fff', -.05, 90); comic(t, WD.fucking2 + .05, .8, 'MINE', 760, 1060, '#ffd23a', .05, 110);
  comic(t, P[9] + .1, 1.1, 'PLOW PLOW', 540, 520, '#ffd23a', -.04, 110);
  comic(t, T_GP0 + .3, .9, 'FWOOMP', 540, 560, '#fff', .05, 150); comic(t, WD.pile + .05, .9, 'BIG', 760, 1060, '#ffd23a', .05, 120);
  comic(t, T_OUT + .3, .7, 'proud', 760, 1060, '#fff', .05, 80); comic(t, WD.car11 + .05, 1.0, '...my car?', 540, 520, '#fff', -.04, 100);
  comic(t, WD.fucking3, .7, 'NOOO', 540, 520, '#ff5a4a', .05, 150); comic(t, T_AV + .05, .7, 'FWUMP', 760, 1060, '#fff', .05, 120);
  comic(t, WD.gave, .8, 'keys', 760, 1060, '#ffd23a', .05, 90); comic(t, T_REV + .1, 1.0, 'BEEP BEEP BEEP', 540, 520, '#ffd23a', -.04, 90); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['wind', .05], ['engine', WD.plow0 - 1.0, 2.2], ['honk', WD.plow0 - .1], ['whoosh', T_B0 - .3], ['thud', T_B0], ['splat', T_B0 + .05], ['groan', T_B0 + .6],
  ['dig', P[1] + .3], ['dig', P[1] + 2.2], ['step', P[1] + .4], ['splat', T_NB1 - .3], ['yelp', T_NB0 + .2], ['sting', WD.fucking1], ['groan', WD.hours],
  ['crow', P[2] + .05], ['stretch', P[2] + .4], ['engine', T_B2 - 1.0, 1.8], ['whoosh', T_B2 - .3], ['thud', T_B2], ['splat', T_B2 + .05],
  ['night', P[3] + .05], ['tick', P[3] + .3], ['tick', P[3] + 1.3], ['tick', P[3] + 2.3], ['snore', P[3] + .9],
  ['engine', P[4], 2.2], ['honk', WD.came4 - .1], ['dig', WD.came4], ['dig', WD.shoveled], ['whoosh', WD.shoveled],
  ['dig', P[5]], ['thud', WD.itself - .1], ['splat', WD.itself], ['fanfare', WD.itself + .4],
  ['run', P[6]], ['whoosh', P[6] + .2], ['skid', T_COP - .15], ['thud', T_COP], ['blabla', T_COP + .1],
  ['dig', P[7]], ['splat', T_CM1 - .1],
  ['hop', T_J0], ['whoosh', T_J0 + .1], ['boom', T_POOF], ['scream', T_POOF + .1], ['thud', T_POOF + .8], ['sting', WD.fucking2], ['honk', WD.fucking2 + .1], ['honk', WD.fucking2 + .4],
  ['engine', P[9], 1.6], ['rumble', P[9] + .2], ['whoosh', P[9] + .5],
  ['engine', P[10], 1.3], ['rumble', T_GP0], ['boom', T_GP0 + .3], ['splat', T_GP0 + .35],
  ['hop', T_OUT], ['step', T_OUT + .3], ['step', T_OUT + .6], ['ding', WD.car11],
  ['sting', WD.fucking3], ['rumble', T_AV - .3], ['splat', T_AV], ['thud', T_AV + .05],
  ['pop', P[13] + .05], ['step', P[13] + .3], ['ding', T_GIVE], ['beep', T_REV], ['beep', T_REV + .4], ['beep', T_REV + .8], ['engine', T_REV, 1.2],
  ['dig', T_DIG14], ['dig', T_DIG14 + 1.9], ['pop', P[14] + 1.0], ['scream', P[14] + 1.05], ['whoosh', T_DONE - 1.0], ['crow', WD.morning14 - .1], ['birds', WD.morning14 + .3],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
