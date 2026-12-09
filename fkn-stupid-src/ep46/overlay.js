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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_C3, T_C9, T_UN]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore();
  for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,240,${.5 + .5 * Math.sin(t * 3 + k)})`; g2.fillRect(hsh(k, 21) * W, hsh(k, 22) * 600, 4, 4); } }
function glare(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'screen'; const gr = g2.createRadialGradient(540, 900, 50, 540, 900, 1200); gr.addColorStop(0, `rgba(255,250,225,${.55 * a})`); gr.addColorStop(1, `rgba(255,200,150,${.12 * a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore(); rays(t, a); }
function card(t, t0, dur, l1, l2) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 340); g2.rotate(-.05); g2.scale(s, s); g2.fillStyle = '#f4f1e8'; g2.fillRect(-260, -150, 520, 300); g2.strokeStyle = '#1b1b20'; g2.lineWidth = 10; g2.strokeRect(-260, -150, 520, 300);
  g2.fillStyle = '#e3263a'; g2.fillRect(-260, -150, 520, 80); g2.fillStyle = '#fff'; g2.font = '900 54px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l1, 0, -110); g2.fillStyle = '#1b1b20'; g2.font = '900 92px "Inter Display"'; g2.fillText(l2, 0, 40); g2.restore(); }
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  snow2d(t, .5);
  comic(tl, T_W0 + .1, 1.0, 'crinkle crinkle', 760, 520, '#fff', .05, 80); comic(tl, T_W1, .6, 'DONE', 300, 560, '#ffd23a', -.05, 110);
  comic(t, T_CP, .6, 'BOING', 760, 520, '#fff', .05, 120); comic(t, T_SL, .5, 'SLAP', 300, 520, '#fff', -.05, 120); comic(t, T_CP2, .6, 'BOING', 760, 520, '#ffd23a', .05, 140);
  comic(t, T_IN0 + .1, .6, 'hup', 760, 520, '#fff', .05, 100); comic(t, T_G20, .9, 'ZIP ZIP', 540, 480, '#ffd23a', -.05, 120);
  comic(t, T_C3, .7, 'POKE', 760, 540, '#fff', .05, 140); comic(t, T_C3 + .2, .6, 'OW', 300, 1080, '#ffd23a', -.05, 120);
  comic(t, T_GC0 + .1, 1.0, 'ZIIIIP', 540, 480, '#ffd23a', .05, 120); comic(t, T_C5 + .05, .7, 'HONK', 760, 540, '#fff', .05, 130);
  comic(t, P[6] + .1, .9, 'ZOOOOM', 540, 470, '#ffd23a', .05, 140); comic(t, T_CA + .1, 1.2, 'blah blah', 300, 520, '#fff', -.05, 90);
  comic(t, T_GK, .5, 'ZIP', 540, 480, '#ffd23a', .05, 140); comic(t, T_C7, .6, 'BOING', 760, 520, '#fff', .05, 120);
  comic(t, T_GH0 + .1, 1.2, 'ZIIIIIIP', 540, 420, '#ffd23a', -.05, 120); comic(t, WD.fucking2 + .2, .6, 'CLINK', 300, 1080, '#fff', -.05, 100);
  comic(t, T_C9 + .02, .7, 'RIIIP', 540, 460, '#fff', .05, 140);
  comic(t, T_GM0 + .1, 1.0, 'SPIN SPIN', 540, 470, '#ffd23a', -.05, 110);
  comic(t, T_H1, .5, 'RIP', 300, 520, '#fff', -.05, 110); comic(t, T_H2, .5, 'RIP', 760, 520, '#fff', .05, 120); comic(t, T_H3, .6, 'RIP', 540, 460, '#ffd23a', -.05, 140);
  if (i === 12) { const a = clamp((t - (T_UN - .6)) / .5); rays(t, a * .8); card(t, P[12] + .05, T_UN - P[12] - .1, 'DEC 25', 'MORNING'); }
  comic(t, T_UN, .8, 'POP!', 540, 1080, '#ffd23a', .05, 170); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['paper', T_W0 + .1], ['paper', T_W0 + .6], ['tape', T_W0 + 1.0], ['ding', T_W1], ['boing', T_CP], ['slap', T_SL], ['boing', T_CP2], ['sting', WD.fucking1], ['scream', WD.fucking1 + .05],
  ['hop', T_IN0 + .05], ['whoosh', T_G20], ['paper', T_G20 + .1], ['tape', T_G20 + .4], ['ding', T_G21], ['boing', T_C3], ['yelp', T_C3 + .05],
  ['whoosh', T_GC0], ['paper', T_GC0 + .2], ['tape', T_GC0 + .6], ['ding', T_GC1], ['boing', T_C5], ['honk', T_C5 + .1],
  ['run', P[6]], ['whoosh', P[6] + .2], ['blabla', T_CA + .05], ['whoosh', T_GK], ['paper', T_GK + .05], ['boing', T_C7], ['scream', T_C7 + .05],
  ['whoosh', T_GH0], ['paper', T_GH0 + .2], ['paper', T_GH0 + .8], ['tape', T_GH0 + 1.2], ['sting', WD.fucking2], ['glass', WD.fucking2 + .3], ['ding', T_GH1], ['paper', T_C9], ['boing', T_C9 + .05],
  ['spin', T_GM0], ['paper', T_GM0 + .2], ['ding', T_GM1], ['paper', T_H1], ['paper', T_H2], ['sting', WD.fucking3], ['paper', T_H3], ['pop', T_H3 + .05],
  ['bell', P[12] + .05], ['burst', T_UN], ['pop', T_UN + .02], ['fanfare', T_UN + .1], ['run', T_UN + .15], ['step', P[13] + .2], ['step', P[13] + .5], ['paper', NEND - .3],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
