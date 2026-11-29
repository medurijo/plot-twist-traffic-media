// ---------- 2D overlay ----------
function comic(t, t0, dur, txt, x, y, col, rot = -.08, sz = 120) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .12)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(x, y); g2.rotate(rot + Math.sin(d * 30) * .03); g2.scale(s, s);
  g2.font = `900 ${sz}px "Inter Display"`; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.lineJoin = 'round'; g2.lineWidth = sz * .22; g2.strokeStyle = '#1b1b20'; g2.strokeText(txt, 0, 0); g2.fillStyle = col; g2.fillText(txt, 0, 0); g2.restore(); }
function badge(t, label, n, col = '#fff') { g2.save(); g2.translate(790, 300); g2.rotate(.05); g2.fillStyle = '#1b2a44'; g2.fillRect(-230, -95, 460, 190); g2.strokeStyle = '#ffd23a'; g2.lineWidth = 10; g2.strokeRect(-230, -95, 460, 190);
  g2.fillStyle = '#ffd23a'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.font = '800 40px "Inter Display"'; g2.fillText(label, 0, -48); g2.font = '900 104px "Inter Display"'; g2.fillStyle = col; g2.fillText(String(n), 0, 30); g2.restore(); }
const bigShake = t => signShake(t) + (() => { for (const t0 of [WD.fucking1, WD.fucking2, WD.fucking3, T_LAND, T_STOP, T_KICK + .1]) { const d = t - t0; if (d >= 0 && d < .25) return (1 - d / .25) * 20; } return 0; })();
function post(t, L, cam) { const v = g2.createRadialGradient(540, 900, 500, 540, 960, 1250); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, `rgba(20,20,40,${.28 + L.k * .25})`); g2.fillStyle = v; g2.fillRect(0, 0, W, H);
  g2.save(); g2.globalCompositeOperation = 'soft-light'; const gr = g2.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,150,110,.22)'); gr.addColorStop(1, 'rgba(90,80,160,.2)'); g2.fillStyle = gr; g2.fillRect(0, 0, W, H); g2.restore();
  const i = ph(t); const sir = i === 8 ? .1 : 0;
  if (sir) { const red = Math.sin(t * 18) > 0; const sg = g2.createRadialGradient(red ? 0 : W, 960, 200, red ? 0 : W, 960, 1300); sg.addColorStop(0, red ? `rgba(255,40,50,${sir})` : `rgba(50,90,255,${sir})`); sg.addColorStop(1, 'rgba(0,0,0,0)'); g2.save(); g2.globalCompositeOperation = 'screen'; g2.fillStyle = sg; g2.fillRect(0, 0, W, H); g2.restore(); }
  const d = t - cam.st; if (d < .07 && cam.shot > 0) { g2.fillStyle = `rgba(255,255,255,${(1 - d / .07) * .16})`; g2.fillRect(0, 0, W, H); } }
function idcard(t, t0, dur) { const d = t - t0; if (d < 0 || d > dur) return; const s = eback(clamp(d / .2)) * (1 - clamp((d - dur + .15) / .15)); g2.save(); g2.translate(540, 760); g2.rotate(-.06 + Math.sin(d * 3) * .01); g2.scale(s, s);
  g2.fillStyle = 'rgba(0,0,0,.35)'; g2.fillRect(-372, -222, 760, 460); g2.fillStyle = '#e8eef6'; g2.fillRect(-380, -230, 760, 460); g2.fillStyle = '#3d5a80'; g2.fillRect(-380, -230, 760, 80);
  g2.fillStyle = '#fff'; g2.font = '900 52px "Inter Display"'; g2.textAlign = 'left'; g2.textBaseline = 'middle'; g2.fillText('ID CARD', -340, -190);
  g2.fillStyle = '#c9b89a'; g2.fillRect(-340, -120, 260, 310); g2.lineWidth = 7; g2.strokeStyle = '#1b1b20'; g2.lineJoin = 'round';
  g2.fillStyle = '#e2b23c'; g2.fillRect(-270, 110, 120, 80); g2.fillStyle = '#f0cdb4'; g2.beginPath(); g2.moveTo(-310, 110); g2.lineTo(-110, 110); g2.lineTo(-190, -80); g2.closePath(); g2.fill(); g2.stroke();
  g2.fillStyle = '#2a2a30'; g2.fillRect(-205, -120, 60, 44); g2.fillRect(-222, -82, 94, 10); g2.fillStyle = '#d8302c'; g2.fillRect(-205, -88, 60, 8);
  g2.lineWidth = 6; g2.fillStyle = '#fff'; g2.beginPath(); g2.arc(-232, 40, 22, 0, 6.283); g2.fill(); g2.stroke(); g2.beginPath(); g2.arc(-170, 30, 10, 0, 6.283); g2.fill(); g2.stroke(); g2.fillStyle = '#1b1b20'; g2.beginPath(); g2.arc(-232, 40, 6, 0, 6.283); g2.fill(); g2.beginPath(); g2.moveTo(-230, 85); g2.lineTo(-190, 82); g2.stroke();
  g2.fillStyle = '#1b1b20'; g2.font = '800 40px "Inter Display"'; g2.fillText('NAME:', -40, -90); g2.font = '900 56px "Inter Display"'; g2.fillText('HIM', -40, -30); g2.font = '800 36px "Inter Display"'; g2.fillText('HEAD: TRIANGLE', -40, 50); g2.fillText('HAT: YES', -40, 110); g2.fillText('IQ: 31', -40, 170);
  g2.save(); g2.translate(220, -40); g2.rotate(-.2); g2.strokeStyle = '#e3263a'; g2.lineWidth = 10; g2.strokeRect(-120, -50, 240, 100); g2.fillStyle = '#e3263a'; g2.font = '900 64px "Inter Display"'; g2.textAlign = 'center'; g2.fillText('HIS', 0, 4); g2.restore(); g2.restore(); }
function fx2d(t) { const tl = t >= P[14] ? t - T_END : t;
  comic(tl, T_SLAM, .6, 'THUNK', 760, 1080, '#fff', -.06, 110); comic(tl, WD.keep, 1.3, 'KEEP OFF!', 760, 560, '#7fe08a', .05, 110);
  if (t >= P[14] && t < NEND) { comic(t, P[14] + .2, 1.0, 'tiptoe', 760, 560, '#fff', .05, 90); comic(t, P[14] + 1.4, .8, 'sprinkle', 300, 1060, '#ffd23a', -.05, 80); }
  comic(t, WD.realized - .1, .8, '?', 760, 560, '#fff', .08, 160); comic(t, WD.door + .1, 1.0, 'DOOR', 540, 480, '#ffd23a', -.04, 110); comic(t, WD.behind + .3, .8, '!!!', 300, 560, '#ff5a4a', -.06, 140);
  comic(t, P[2] + .15, .9, 'step?', 760, 1060, '#fff', .05, 90); comic(t, WD.fucking1, 1.1, 'NO!!', 540, 560, '#ff5a4a', .05, 150);
  comic(t, T_RUN0 + .1, .8, 'ZOOM', 300, 1060, '#ffd23a', -.06, 110); comic(t, T_PLANT, .6, 'BOING', 540, 520, '#fff', .05, 130); comic(t, T_LAND, .7, 'FLOMP', 540, 560, '#fff', -.05, 140);
  comic(t, WD.short - .1, 1.2, '1 INCH', 760, 1060, '#ffd23a', .05, 110);
  comic(t, P[5] + .2, .9, 'arrest me', 540, 560, '#fff', -.04, 100); comic(t, T_CUF1 + .02, .6, 'CLICK', 300, 600, '#fff', .05, 110);
  comic(t, P[6] + .2, .9, 'ZOOOOM', 540, 540, '#ffd23a', .05, 140); comic(t, T_COP, .6, 'SKRRT', 300, 1060, '#fff', -.05, 110);
  comic(t, P[7] + .4, .8, 'oh no', 760, 560, '#fff', .05, 90); comic(t, T_CUF2 + .02, .6, 'CLICK', 300, 600, '#fff', .05, 110);
  comic(t, T_FENCE, .7, 'CRASH', 540, 520, '#fff', -.05, 150); comic(t, T_EJ + .1, .9, 'wheee', 760, 1060, '#fff', .05, 90);
  comic(t, T_R0 + .1, 1.0, 'ROLL ROLL', 540, 520, '#7fe08a', -.04, 110); comic(t, WD.everyone + .1, 1.0, 'HELP', 300, 560, '#fff', -.06, 110); comic(t, WD.everyone + .5, .8, 'WEE-OO', 760, 1060, '#ffd23a', .05, 100);
  comic(t, T_KICK + .05, .6, 'BOOT', 540, 520, '#fff', .05, 140); comic(t, T_KICK + .25, .6, 'CLINK', 300, 1060, '#9ad4ff', -.05, 100); comic(t, WD.yard + .1, 1.0, 'aaaaa', 760, 560, '#fff', .05, 100);
  comic(t, WD.nograss, 1.0, 'DIRT!', 760, 1060, '#c9a06a', .05, 110); comic(t, WD.fucking3 + .1, .9, 'STOMP STOMP', 540, 560, '#fff', -.04, 100);
  comic(t, WD.new, 1.0, 'NEW LAWN', 540, 520, '#7fe08a', -.04, 110); }
function renderAt(tr) { const t = Math.floor(tr * 30 + .001) / 30; if (t >= NEND) { drawFrame(t - T_END); return; } drawFrame(t); }
function drawFrame(t) { const L = stage(t); const cam = camAt(t); R.render(scene, { eye: cam.eye, target: cam.target, up: cam.up, fov: cam.fov, bg: L.bg }, { dir: L.dir, center: L.center, size: L.size, sun: L.sun, amb: L.amb, fogC: L.fogC, fogD: L.fogD });
  g2.setTransform(1, 0, 0, 1, 0, 0); g2.globalAlpha = 1; g2.globalCompositeOperation = 'source-over'; g2.imageSmoothingQuality = 'high'; const sh = SHOTS[cam.shot]; const shk = bigShake(t) + sh.shk * 10 * (1 + Math.sin(t * 3));
  g2.drawImage(glc, -30 + n1(t * 60) * shk, -54 + n1(t * 60 + 9) * shk, W + 60, H + 108); grade(t, L); post(t, L, cam); fx2d(t); sign(t); caption(t); }
window.SEGS = [P[3], P[6], P[9], P[12]]; window.T_INTRO = P[3]; window.T_OUT = NEND; window.T_END = T_END;
window.SFX = [...SHOTS.slice(1).filter(s => s.t < NEND - .05).map(s => ['cut', s.t]),
  ['birds', .1], ['thud', T_SLAM], ['ding', WD.keep], ['ding', WD.door + .1], ['sting', WD.behind + .2], ['step', P[2] + .3], ['sting', WD.fucking1], ['hop', WD.fucking1 + .05],
  ['run', T_RUN0], ['run', T_RUN0 + .9], ['whoosh', T_PLANT - .2], ['boing', T_PLANT], ['whoosh', T_PLANT + .3], ['thud', T_LAND], ['squish', T_LAND + .05], ['groan', T_LAND + .5],
  ['cuff', T_CUF1], ['run', P[6]], ['whoosh', P[6] + .3], ['skid', T_COP - .2], ['thud', T_COP], ['cuff', T_CUF2],
  ['siren', T_CAR0], ['engine', T_CAR0, 1.6], ['crash', T_FENCE], ['skid', T_FENCE + .1], ['scream', T_EJ + .05], ['thud', T_EJ + .7], ['sting', WD.fucking2],
  ['rollr', T_R0, T_R1 - T_R0], ['scream', WD.everyone], ['yelp', WD.everyone + .4],
  ['punch', T_KICK], ['whoosh', T_KICK + .05], ['clank', T_KICK + .25], ['rollr', T_KICK + .05, .9], ['scream', T_KICK + .3], ['thud', T_KEND],
  ['step', P[12] + .4], ['step', P[12] + .8], ['sting', WD.fucking3], ['thud', WD.fucking3 + .1], ['thud', WD.fucking3 + .3], ['thud', WD.fucking3 + .5],
  ['pop', P[13] + .4], ['pop', P[13] + .8], ['pop', P[13] + 1.2], ['ding', WD.new], ['pop', P[14] + .3], ['pop', P[14] + .8], ['pop', P[14] + 1.3], ['birds', P[14] + 1.6],
  ...SIGNS.map(([li, f]) => ['sign', at(li, f) + .12])];
window.renderAt = renderAt; window.ready = true;
