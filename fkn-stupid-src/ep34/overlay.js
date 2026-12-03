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
  g2.save(); g2.globalAlpha = a / .5; g2.fillStyle = 'rgba(255,250,220,.95)'; g2.beginPath(); g2.arc(200, 260, 70, 0, 6.283); g2.fill(); g2.fillStyle = 'rgba(60,70,130,1)'; g2.beginPath(); g2.arc(230, 245, 62, 0, 6.283); g2.fill(); g2.restore();
  for (let k = 0; k < 40; k++) { g2.fillStyle = `rgba(255,255,240,${(.5 + .5 * Math.sin(t * 3 + k)) * a / .5})`; g2.fillRect(hsh(k, 21) * W, hsh(k, 22) * 600, 4, 4); } }
function frost(t, a) { if (a <= 0) return; g2.save(); const gr = g2.createRadialGradient(540, 960, 520, 540, 960, 1150); gr.addColorStop(0, 'rgba(220,240,255,0)'); gr.addColorStop(1, `rgba(220,240,255,${.4 * a})`); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore(); }
function heat2d(t, a) { if (a <= 0) return; g2.save(); g2.globalCompositeOperation = 'soft-light'; g2.fillStyle = `rgba(255,90,30,${.35 * a})`; g2.fillRect(0, 0, W, H); g2.restore(); g2.save(); g2.strokeStyle = `rgba(255,220,180,${.18 * a})`; g2.lineWidth = 6;
  for (let k = 0; k < 9; k++) { const x0 = 80 + k * 115, y0 = ((900 - t * 260 + k * 170) % 1400 + 1400) % 1400 + 200; g2.beginPath(); for (let y = 0; y < 260; y += 10) g2.lineTo(x0 + Math.sin(y * .05 + t * 8 + k) * 14, y0 - y); g2.stroke(); } g2.restore(); }
function thermo(t, t0, dur) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .15)) * (1 - clamp((d - dur + .15) / .15)); const v = Math.round(lerp(21, 100, eio(clamp((d - .15) / (dur * .6))))); g2.save(); g2.translate(760, 430); g2.rotate(.06); g2.scale(s, s);
  g2.fillStyle = '#f4f1e8'; g2.beginPath(); g2.arc(0, 0, 190, 0, 6.283); g2.fill(); g2.lineWidth = 12; g2.strokeStyle = '#1b1b20'; g2.stroke(); g2.lineWidth = 22; g2.strokeStyle = v > 80 ? '#e3263a' : '#ff9a3a'; g2.beginPath(); g2.arc(0, 0, 150, Math.PI * .75, Math.PI * .75 + Math.PI * 1.5 * (v - 21) / 79); g2.stroke();
  g2.fillStyle = '#1b1b20'; g2.font = '900 120px "Inter Display"'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(v + '°', 0, 10); g2.font = '800 34px "Inter Display"'; g2.fillText('HEAT', 0, -95); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_BONK, T_SPR, T_HIT, T_W[0], T_W[1], T_W[2], T_DROP + .18]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  snow2d(t, .6 * (1 - nightF(t) * .3) * (1 - heatF(t)));
  const nf = nightF(t); if (nf > 0) night(t, .5 * nf); if (i === 12 && t > P[12]) frost(t, clamp((t - P[12]) / .5)); if (i === 13) frost(t, 1 - clamp((t - P[13]) / .6)); heat2d(t, heatF(t));
  comic(tl, WD.gutter0 + .3, .8, 'hmm.', 760, 560, '#fff', .05, 100);
  comic(t, WD.one1 - .05, .7, 'ONE.', 300, 520, '#fff', -.06, 130);
  comic(t, T_POKE, .5, 'poke', 760, 560, '#fff', .05, 90); comic(t, T_BONK, .7, 'BONK', 540, 520, '#ffd23a', -.05, 150);
  comic(t, T_G1, .5, 'POP', 360, 520, '#fff', -.05, 120); comic(t, T_G2, .5, 'POP', 720, 600, '#fff', .05, 120);
  T_W.forEach((tw, j) => comic(t, tw, .4, 'WHACK', [320, 760, 540][j], [520, 600, 480][j], j === 2 ? '#ffd23a' : '#fff', j % 2 ? .06 : -.06, 120));
  comic(t, WD.thirty + .05, .8, 'SHINK SHINK SHINK', 540, 470, '#fff', -.04, 80); comic(t, T_SPR, .6, 'THUNK', 540, 1080, '#ffd23a', .05, 140);
  comic(t, P[6] + .1, .9, 'ZOOOOM', 540, 470, '#ffd23a', .05, 140); comic(t, T_CA + .05, .6, 'I GOT THIS', 760, 560, '#fff', .05, 80);
  comic(t, WD.licked, .5, 'slurp', 760, 520, '#fff', .05, 100); comic(t, T_STK + .1, 1.0, 'AAAH!', 300, 560, '#fff', -.06, 130);
  thermo(t, WD.turned - .1, pend(8) - WD.turned - .05);
  comic(t, WD.melted - .1, .8, 'drip drip', 760, 560, '#fff', .05, 90); comic(t, T_DROP + .2, .5, 'FLUMP', 540, 1080, '#fff', -.05, 110);
  comic(t, WD.roof - .1, .9, 'creeeak', 540, 1080, '#fff', -.04, 100);
  comic(t, T_HIT, .8, 'WHUMPF', 540, 520, '#fff', -.05, 150);
  comic(t, T_SHAT, .6, 'CRACK', 540, 520, '#ffd23a', .05, 150); comic(t, T_SHAT + .5, 1.0, 'brrrrr', 760, 1080, '#fff', .05, 100);
  comic(t, T_ZOOM + .05, .5, 'ZOOM', 300, 560, '#ffd23a', -.05, 110); comic(t, T_FRZ, .6, 'tink.', 760, 560, '#fff', .05, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['wind', .05], ['sting', WD.fucking1], ['scream', WD.fucking1 + .05],
  ['whoosh', T_POKE - .2], ['clank', T_POKE], ['whoosh', T_POKE + .1], ['bonk', T_BONK], ['glass', T_BONK + .4], ['dizzy', T_BONK + .1],
  ['pop', T_G1], ['pop', T_G2], ['boing', T_G2 + .05],
  ['whoosh', T_W[0] - .12], ['clank', T_W[0]], ['whoosh', T_W[1] - .12], ['clank', T_W[1]], ['whoosh', T_W[2] - .12], ['clank', T_W[2]],
  ['sting', WD.fucking2], ['jar', WD.thirty], ['jar', WD.thirty + .12], ['jar', WD.thirty + .24], ['jar', WD.thirty + .36], ['whoosh', T_SP0], ['thud', T_SPR], ['yelp', T_SPR + .05],
  ['run', P[6]], ['whoosh', P[6] + .2], ['skid', T_CA - .2], ['hop', T_JMP], ['slurp', WD.licked + .05], ['scream', T_STK + .1],
  ['creak', WD.turned], ['buzz', WD.heat, 1.2, .25], ['fire', WD.hundred - .3, 2.4, .5], ['ding', WD.hundred + .4],
  ['splash', WD.melted - .1], ['thud', T_DROP + .18], ['rumble', WD.snow10], ['creak', WD.roof - .1], ['rumble', P[11] + .1], ['whoosh', T_OFF + .1], ['burst', T_HIT], ['thud', T_HIT + .05],
  ['wind', P[12] + .1], ['sting', WD.fucking3], ['glass', T_SHAT], ['crash', T_SHAT + .02], ['glass', P[13] + .1], ['run', T_ZOOM], ['whoosh', T_ZOOM + .1], ['ding', T_FRZ],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
