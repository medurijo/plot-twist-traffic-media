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
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_DIVE + .25]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 18; } return 0; })();
function fx2d(t) { const tl = t >= NEND ? t - T_END : t; const i = ph(t);
  if (i === 10) { const a = .5 * Math.max(0, Math.sin((t - P[10]) * 9)); night(t, a); rays(t, Math.max(0, -Math.sin((t - P[10]) * 9)) * .7); }
  comic(tl, T_CB, .7, 'DING DONG', 760, 520, '#ffd23a', .05, 110); comic(tl, T_CGO + .05, .5, 'ZOOM', 300, 560, '#fff', -.05, 110); comic(tl, T_HO + .3, .8, '...nobody.', 540, 1080, '#fff', -.04, 90);
  comic(t, T_H1 + .05, .5, 'ZIP', 300, 560, '#fff', -.05, 120); comic(t, T_B1, .6, 'DING DONG', 760, 520, '#ffd23a', .05, 110); comic(t, T_DIVE + .25, .6, 'FWUMP', 540, 1080, '#fff', -.05, 120);
  comic(t, T_NO + .3, .9, 'HELLO??', 760, 1080, '#fff', .05, 100);
  comic(t, T_B3, .6, 'DING DONG', 300, 520, '#ffd23a', -.05, 110); comic(t, T_N3C + .05, .4, 'SLAM', 760, 600, '#fff', .05, 120);
  counter(t, T_Z0, T_Z1 - .3, 50); comic(t, T_Z0 + .1, 1.2, 'DINGDONGDINGDONG', 540, 470, '#ffd23a', -.05, 72);
  comic(t, P[5] + .1, 1.2, 'fweet fweet', 300, 1080, '#fff', -.05, 80); comic(t, WD.cops5, .9, 'HELLO POLICE?!', 760, 520, '#fff', .05, 70);
  comic(t, P[6] + .1, .8, 'ZOOOOM', 540, 470, '#ffd23a', .05, 140); comic(t, T_B6 + .1, .6, 'DING DONG', 760, 520, '#ffd23a', .05, 110); comic(t, T_B6 + .5, .5, '...', 300, 560, '#fff', -.05, 120);
  comic(t, T_CRUN + .05, .6, 'ZOOM', 300, 560, '#fff', -.05, 120); comic(t, T_HOUT + .1, .8, '...nobody.', 540, 1080, '#fff', -.04, 90);
  comic(t, P[8] + .1, .8, 'HEY!', 300, 560, '#fff', -.06, 130); comic(t, P[9] + .1, .8, 'HEY!!', 760, 560, '#fff', .06, 130);
  comic(t, P[10] + .3, 1.2, 'ZOOM ZOOM ZOOM', 540, 1080, '#ffd23a', -.04, 90);
  card(t, P[11] + .05, pend(11) - P[11] - .1, 'LATER', '3 DAYS'); comic(t, P[11] + .6, 1.2, 'huff... puff...', 540, 1080, '#fff', .04, 80);
  comic(t, T_HOME + .55, .5, 'click.', 760, 560, '#fff', .05, 100); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
const ZS = []; for (let k = 0; k < 12; k++) ZS.push(['whoosh', T_Z0 + k * .2]);
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['run', .05], ['doorbell', T_CB], ['whoosh', T_CGO], ['creak', T_HO], ['crickets', T_HO + .3, 1.2],
  ['whoosh', T_H1], ['doorbell', T_B1], ['whoosh', T_H1B], ['crash', T_DIVE + .25], ['creak', T_NO], ['sting', WD.fucking1], ['scream', WD.fucking1 + .05],
  ['whoosh', T_N3A], ['doorbell', T_B3], ['whoosh', T_N3B], ['slam', T_N3C + .1], ['pop', T_N3A + .05],
  ...ZS, ['doorbell', T_Z0 + .1], ['doorbell', T_Z0 + .5], ['doorbell', T_Z0 + .9], ['doorbell', T_Z0 + 1.3], ['doorbell', T_Z0 + 1.7], ['doorbell', T_Z0 + 2.1], ['sting', WD.fucking2], ['dizzy', T_Z1],
  ['dial', P[5] + .2], ['blabla', WD.cops5],
  ['run', P[6]], ['whoosh', P[6] + .2], ['slam', P[6] + .35], ['skid', T_CIN - .1], ['doorbell', T_B6], ['whoosh', T_CRUN], ['creak', T_HOUT - .2], ['crickets', T_HOUT, 1.0],
  ['run', P[8]], ['whoosh', P[8] + .1], ['run', P[9]], ['whoosh', P[9] + .1], ['whoosh', P[10] + .1], ['whoosh', P[10] + .5], ['whoosh', P[10] + 1.1], ['whoosh', P[10] + 1.5],
  ['sting', WD.fucking3], ['bell', P[11] + .05], ['step', P[12] + .3], ['step', P[12] + .7], ['step', P[12] + 1.1], ['creak', T_HOME], ['slam', T_HOME + .5], ['crickets', P[13], .8],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
