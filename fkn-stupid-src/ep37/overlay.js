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
function card(t, t0, dur, l1, l2) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 340); g2.rotate(-.05); g2.scale(s, s); g2.fillStyle = '#f4f1e8'; g2.fillRect(-260, -150, 520, 300); g2.strokeStyle = '#1b1b20'; g2.lineWidth = 10; g2.strokeRect(-260, -150, 520, 300);
  g2.fillStyle = '#e3263a'; g2.fillRect(-260, -150, 520, 80); g2.fillStyle = '#fff'; g2.font = '900 54px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(l1, 0, -110); g2.fillStyle = '#1b1b20'; g2.font = '900 92px "Inter Display"'; g2.fillText(l2, 0, 40); g2.restore(); }
function night(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'multiply'; g2.fillStyle = `rgba(70,80,150,${a})`; g2.fillRect(0, 0, W, H); g2.restore();
  g2.save(); g2.globalAlpha = Math.min(1, a / .5); g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_GARD, T_DOWN + .2, T_FRZ]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  if (i === 10) { const a = .5 * Math.max(0, Math.sin((t - P[10]) * 8)); night(t, a); }
  comic(tl, T_WIN + .1, .6, 'ZIP', 300, 560, '#fff', -.05, 120); comic(tl, T_DROP, .6, 'plonk.', 760, 1080, '#ffd23a', .05, 100);
  comic(t, T_REACH + .3, .7, '...', 760, 520, '#fff', .05, 140); comic(t, WD.tamper, .8, 'TAMPERING?!', 540, 1080, '#ffd23a', -.04, 100);
  comic(t, T_GARD, .6, 'CRUNCH', 760, 1080, '#fff', .05, 120); comic(t, T_GARD + .25, .7, 'AAAH!', 300, 560, '#fff', -.06, 120);
  comic(t, T_DR3, .6, 'plonk.', 300, 1080, '#ffd23a', -.05, 100);
  comic(t, T_LIFT + .2, .6, 'HNNNG', 300, 560, '#fff', -.05, 120); comic(t, T_DOWN + .2, .6, 'BOOM', 760, 1080, '#fff', .05, 130);
  comic(t, WD.hundred, 1.4, 'PLONK PLONK PLONK', 540, 1080, '#ffd23a', -.04, 80);
  comic(t, T_CRUN + .05, .7, 'ZOOOOM', 300, 520, '#ffd23a', -.05, 130); comic(t, T_FRZ, .7, 'SKRRRT', 760, 1080, '#fff', .05, 120);
  comic(t, WD.rules - .05, 1.2, '*salute*', 300, 560, '#fff', -.05, 100);
  comic(t, T_HZ + .05, .9, 'hop hop hop', 540, 470, '#fff', .05, 90); comic(t, T_PUT, .6, 'plonk.', 300, 1080, '#ffd23a', -.05, 110);
  card(t, P[10] + .1, pend(10) - P[10] - .2, 'LATER', '3 WEEKS');
  comic(t, T_GUST, .9, 'WHOOOSH', 540, 470, '#fff', -.05, 110); comic(t, T_TIP + .3, .6, 'tonk.', 760, 1080, '#ffd23a', .05, 110);
  comic(t, T_RUN + .05, 1.0, 'GO GO GO!', 540, 470, '#ffd23a', .05, 130);
  comic(t, T_GO + .1, .5, 'VROOM', 760, 520, '#fff', .05, 120); comic(t, T_BACK + .1, .6, 'VROOM', 300, 520, '#fff', -.05, 120); comic(t, T_PARK, .6, 'SKRRT', 760, 1080, '#fff', .05, 110); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
const PL = []; for (let k = 4; k < NC; k += 6) PL.push(['pop', DROPT(k) + .25]);
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['whoosh', T_WIN], ['thud', T_DROP], ['whoosh', T_WOUT],
  ['sting', WD.fucking1], ['scream', WD.fucking1 + .05],
  ['engine', T_D0, 2.6], ['skid', T_D0 + .3], ['crash', T_GARD], ['scream', T_GARD + .2], ['boing', T_GARD + .65],
  ['whoosh', T_W3], ['thud', T_DR3], ['whoosh', T_DR3 + .3],
  ['groan', T_LIFT + .1], ['step', T_UP + .2], ['step', T_UP + .6], ['step', T_UP + 1.0], ['crash', T_DOWN + .2],
  ...PL, ['sting', WD.fucking2],
  ['run', T_CRUN], ['whoosh', T_CRUN + .2], ['skid', T_FRZ - .05], ['gulp', WD.rules],
  ['boing', T_HZ + .1], ['boing', T_HZ + .4], ['boing', T_HZ + .7], ['boing', T_HZ + 1.0], ['thud', T_PUT],
  ['crickets', P[10] + .2, 1.6], ['sting', WD.fucking3], ['wind', T_GUST - .1, 1.6], ['bonk', T_TIP + .3],
  ['whoosh', T_RUN], ['whoosh', T_RUN + .2], ['whoosh', T_RUN + .4], ['fw', T_RUN + .1],
  ['engine', T_GO, .8], ['whoosh', T_GO + .1], ['whoosh', T_BACK], ['skid', T_PARK - .1], ['step', T_OUT + .2],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
