// ===================== EP53 scene: THE LEFTOVER FIREWORK =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
R.mesh('cone', Geo.lathe([[.5, 0], [.35, .4], [.18, .75], [1e-4, 1]], 20));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.02]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
// ---------- places ----------
const HP = [0.6, 0, -0.9], FWP = [1.7, 0, -0.6], CP4 = [3.2, 0, -0.2], CALP = [-0.9, 0, -1.5], CPL = [2.5, 0, -0.3];
const S0E = [2.8, 3.6, 7.4], S0T = [1.0, 1.8, -1.0]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- the rocket ----------
const ROCK = new Node(null, null, [0, 0, 0]);
ROCK.add(cyl('#d8302c', [0, .45, 0], [.16, .22, .16], { out: .01, spec: .3 })); ROCK.add(cyl('#ffd23a', [0, .38, 0], [.165, .03, .165], { out: 0 })); ROCK.add(cyl('#ffd23a', [0, .54, 0], [.165, .03, .165], { out: 0 }));
ROCK.add(new Node('cone', { c: hex('#2a6ad0'), out: .01, spec: .3 }, [0, .67, 0], [.2, .22, .2])); ROCK.add(BX('#c9a560', [.09, .0, 0], [.025, .9, .025]));
const FUSE = BX('#3a3a44', [0, .19, 0], [.02, .1, .02], null, { out: 0 }); ROCK.add(FUSE); scene.add(ROCK);
const BOTTLE = new Node(null, null, [0, 0, 0]); BOTTLE.add(cyl('#3f8f5a', [0, .14, 0], [.2, .14, .2], { a: .75, spec: .8 })); BOTTLE.add(cyl('#3f8f5a', [0, .34, 0], [.08, .07, .08], { a: .75, spec: .8 })); scene.add(BOTTLE);
const SPK = []; for (let k = 0; k < 10; k++) { const n = BX('#ffd860', [0, 0, 0], [.05, .05, .05], null, { em: 1, out: 0, noShadow: 1 }); scene.add(n); SPK.push(n); }
function sparks(t, p, amt = 1) { SPK.forEach((n, k) => { const f = (t * 5 + hsh(k, 1)) % 1; n.visible = amt > 0; n.p = [p[0] + (hsh(k, 2) - .5) * .4 * f, p[1] + f * .25, p[2] + (hsh(k, 3) - .5) * .4 * f]; n.s = [.06, .06, .06].map(v => v * (1 - f) * amt + .01); n.mat.c = k % 2 ? [1, .85, .3] : [1, .5, .2]; }); }
const fuseTip = () => wp(FUSE, [0, .5, 0]);
const rockAt = (p, r = [0, 0, 0]) => { ROCK.visible = true; ROCK.p = p; ROCK.r = r; };
// ---------- match ----------
const MATCH = new Node(null, null, [0, -.12, .08]); MATCH.add(BX('#e8d8a8', [0, .1, 0], [.03, .22, .03])); MATCH.add(BX('#ff8a2a', [0, .25, 0], [.07, .1, .07], null, { em: 1, out: 0 })); hero.armR.end.add(MATCH);
// ---------- firework particle pool ----------
const FWX = []; for (let k = 0; k < 150; k++) { const n = BX('#fff', [0, 0, 0], [.1, .1, .1], null, { em: 1, out: 0, noShadow: 1, noRecv: 1 }); n.visible = false; scene.add(n); FWX.push(n); }
const FWC = [[1, .35, .35], [1, .85, .3], [.4, .8, 1], [.6, 1, .5], [1, .5, 1], [1, 1, 1]];
function fwBurst(t, t0, c, rad, n0, n1, col, life = 1.3, sz = .12) { const d = t - t0; if (d < 0 || d > life) return; for (let k = n0; k < n1; k++) { const q = FWX[k]; q.visible = true; const a = hsh(k, 1) * 6.283, b = Math.acos(2 * hsh(k, 2) - 1); const r = rad * (1 - Math.exp(-d * 4)) * (.85 + hsh(k, 3) * .3);
    q.p = [c[0] + Math.sin(b) * Math.cos(a) * r, c[1] + Math.cos(b) * r - d * d * rad * .25, c[2] + Math.sin(b) * Math.sin(a) * r]; q.mat.c = col === null ? FWC[k % 6] : col; const s = sz * (1 - d / life) * (Math.sin(t * 40 + k) > -.6 ? 1 : .3); q.s = [s, s, s]; } }
// ---------- confetti ----------
const CONF = []; for (let k = 0; k < 60; k++) { const n = BX('#fff', [0, 0, 0], [.16, .02, .1], null, { out: 0, em: .4, noShadow: 1 }); n.mat.c = FWC[k % 6]; n.visible = false; scene.add(n); CONF.push(n); }
function confetti(t, t0, c, w) { const d = t - t0; if (d < 0) return; CONF.forEach((n, k) => { n.visible = true; const y = 5.5 - ((d * (1.2 + hsh(k, 1)) + hsh(k, 2) * 5) % 5.5); n.p = [c[0] + (hsh(k, 3) - .5) * w + Math.sin(t * 2 + k) * .3, y, c[2] + (hsh(k, 4) - .5) * 3]; n.r = [t * 5 + k, t * 3 + k, 0]; }); }
// ---------- calendar on an easel ----------
texC('cal19', 256, 320, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e3263a'; x.fillRect(0, 0, w, 80); x.fillStyle = '#fff'; x.font = '900 40px sans-serif'; x.textAlign = 'center'; x.fillText('DECEMBER', w / 2, 54); x.fillStyle = '#1b1b20'; x.font = '900 170px sans-serif'; x.fillText('19', w / 2, 260); x.lineWidth = 10; x.strokeStyle = '#1b1b20'; x.strokeRect(5, 5, w - 10, h - 10); });
texC('cal31', 256, 320, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e3263a'; x.fillRect(0, 0, w, 80); x.fillStyle = '#fff'; x.font = '900 40px sans-serif'; x.textAlign = 'center'; x.fillText('DECEMBER', w / 2, 54); x.fillStyle = '#e3263a'; x.font = '900 170px sans-serif'; x.fillText('31', w / 2, 260); x.lineWidth = 10; x.strokeStyle = '#1b1b20'; x.strokeRect(5, 5, w - 10, h - 10);
  x.font = '900 30px sans-serif'; x.fillStyle = '#1b1b20'; x.fillText('NEW YEAR!', w / 2, 300); });
texC('calp', 256, 320, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.fillStyle = '#e3263a'; x.fillRect(0, 0, w, 80); x.fillStyle = '#1b1b20'; x.font = '900 150px sans-serif'; x.textAlign = 'center'; x.fillText('2' + 0, w / 2, 250); });
const CAL = new Node(null, null, [0, 0, 0]); CAL.add(BX('#8a5a3a', [-.45, .9, -.1], [.08, 1.9, .08], [.12, 0, 0])); CAL.add(BX('#8a5a3a', [.45, .9, -.1], [.08, 1.9, .08], [.12, 0, 0])); CAL.add(BX('#8a5a3a', [0, .9, -.45], [.08, 1.9, .08], [-.35, 0, 0]));
CAL.add(BX('#e8e2d2', [0, 1.55, -.02], [1.1, 1.35, .06])); const CALQ = new Node('quad', { c: [1, 1, 1], tex: 'cal19', spec: 0, rim: 0, out: 0 }, [0, 1.55, .02], [1.0, 1.25, 1]); CAL.add(CALQ); scene.add(CAL);
const PAGES = []; for (let k = 0; k < 8; k++) { const n = new Node('quad', { c: [1, 1, 1], tex: 'calp', spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 0, 0], [1.0, 1.25, 1]); n.visible = false; scene.add(n); PAGES.push(n); }
// ---------- ticket + pad ----------
const TIX = BX('#f4f1e8', [0, .55, .28], [.6, .38, .02], null, { out: .004 }); hero.head.add(TIX);
const PAD = new Node(null, null, [0, -.12, .08]); PAD.add(BX('#f4f1e8', [0, 0, 0], [.28, .36, .03])); cop.armL.end.add(PAD);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const EX1 = man({ id: 'pilot', shape: 'disc', seed: 11, skin: '#e8b48f', shirt: '#e05a8a', pants: '#2a2a40', shoe: '#2a2a30' }); scene.add(EX1.root);
const EX2 = man({ id: 'nb', shape: 'can', seed: 5, skin: '#c99a76', shirt: '#f0c44a', stripe: '#d89a2a', pants: '#4a3a5a', shoe: '#2a2a30', hair: '#2a2020' }); scene.add(EX2.root);
const PARTY = [NB, EX1, EX2];
const PHATS = PARTY.map((m, k) => { const n = new Node(null, null, [0, m.capY, 0], [1, 1, 1], [0, 0, .25]); n.add(new Node('cone', { c: hex(['#2a6ad0', '#ffd23a', '#e05a24'][k]), c2: hex('#f4f1e8'), pat: 5, ps: 4, out: .01 }, [0, 0, 0], [.34, .5, .34])); m.head.add(n); return n; });
const HHAT = new Node(null, null, [TAX * .78 + .02, .91, 0], [1, 1, 1], [0, 0, -.3]); HHAT.add(new Node('cone', { c: hex('#e05aa8'), c2: hex('#f4f1e8'), pat: 5, ps: 4, out: .01 }, [0, 0, 0], [.3, .45, .3])); hero.head.add(HHAT);
const HORNS = PARTY.map(m => { const n = cyl('#ffd23a', [0, .3, .6], [.06, .25, .06], { out: .01 }, [1.5708, 0, 0]); m.head.add(n); return n; });
const PEOPLE = [hero, cop, NB, EX1, EX2];
// ---------- soot ----------
const HTRI = hero.head.children[0], HTC = HTRI.mat.c.slice(), HTC2 = HTRI.mat.c2.slice(), HFC = hero.face.mat.c.slice();
const CHB = cop.head.children[0], CHC = CHB.mat.c.slice(), CFC = cop.face.mat.c.slice();
const soot = (on, cp = false) => { const k = .38; if (!cp) { HTRI.mat.c = on ? HTC.map(v => v * k) : HTC.slice(); HTRI.mat.c2 = on ? HTC2.map(v => v * k) : HTC2.slice(); hero.face.mat.c = on ? HFC.map(v => v * .45) : HFC.slice(); }
  else { CHB.mat.c = on ? CHC.map(v => v * k) : CHC.slice(); cop.face.mat.c = on ? CFC.map(v => v * .45) : CFC.slice(); } };
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const holdUp = (h, t) => { pose_(h, { sR: [-2.3, 0, -1.15], eR: [-.2, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); h.head.r = [-.35, -.2, 0]; };
const pointAt = (h, t) => { pose_(h, { sR: [-1.6, 0, -.2], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const dance = (m, t, sd = 0) => { const a = t * 9 + sd; pose_(m, { sL: [-2.3 + Math.sin(a) * .4, 0, 1.1], sR: [-2.3 + Math.cos(a) * .4, 0, -1.1], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); m.body.p = [0, Math.abs(Math.sin(a)) * .25, 0]; m.body.r = [0, Math.sin(a * .5) * .4, Math.sin(a) * .15]; m.lL.r = [Math.sin(a) * .5, 0, -.2]; m.lR.r = [-Math.sin(a) * .5, 0, .2]; m.wob = .4; };
const crouch = (h, u) => { h.body.p = [0, -.55 * u, 0]; h.body.r = [.6 * u, 0, 0]; h.lL.r = [-1.0 * u, 0, -.1]; h.lR.r = [-1.0 * u, 0, .1]; h.lL.k = h.lR.k = 1.6 * u; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
// ---------- timing ----------
const T_LIT = WD.lit1 + .05, T_DUD = WD.nothing - .1, T_BEND = WD.looked - .1, T_BOOM = WD.boom, T_ARR = WD.zipped + .45, T_CAL = P[5] + .25, T_RIP0 = WD.made + .05, T_RIP1 = WD.year5 + .25;
const T_PTY = WD.whole - .1, T_TAKE = WD.took + .1, T_POCK = WD.pocket - .1, T_LAUNCH = WD.space - .55, T_B1 = P[11] + .2, T_B2 = WD.show + .05, T_B3 = WD.ever + .1;
const T_LAND = WD.down + .05, T_TIX = WD.ticket + .05, T_INT = P[13] + .95;
const nightA = t => { const i = ph(t); if (i === 11) return .62; if (i === 10) return .62 * clamp((t - T_LAUNCH - .5) / .8); if (i === 12) return .62 * (1 - clamp((t - P[12]) / .5)); return 0; };
const partyOn = t => ph(t) >= 6 && ph(t) <= 12;
const PPOS = [[-2.2, 0, -1.8], [4.6, 0, -1.7], [5.8, 0, -.8]], PSRC = [[-10.5, 0, -2.0], [7.5, 0, -6.0], [16, 0, -1.0]];
// ---------- loop intro: walks home, finds a firework, picks it up, holds it up proudly ----------
function intro(t) { const h = hero; let f = 'neutral'; const spot = A3(HP, [.35, 0, .55]);
  if (t < -2.3) { const u = clamp((t + 3.3) / 1.0); h.root.p = lerp3([3.6, 0, -0.9], HP, u); h.root.r = [0, -Math.PI / 2 + .5, 0]; walkPose(h, t, 9, .8); rockAt(A3(spot, [0, .06, 0]), [Math.PI / 2, .6, 0]); f = 'neutral'; }
  else if (t < -1.7) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .2, 0]; h.head.r = [.45, 0, 0]; proud(h); rockAt(A3(spot, [0, .06, 0]), [Math.PI / 2, .6, 0]); f = 'wide'; }
  else if (t < -.5) { const u = Math.sin(clamp((t + 1.7) / 1.2) * Math.PI); h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .2, 0]; crouch(h, u); pose_(h, { sR: [-1.0 * u, 0, -.2], eR: [-.3, 0, 0] }); const up = t > -1.1;
    late.push(() => { if (up) rockAt(A3(wp(h.armR.end), [0, -.35, 0])); else rockAt(A3(spot, [0, .06, 0]), [Math.PI / 2, .6, 0]); }); f = 'grin'; }
  else { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .2, 0]; holdUp(h, t); h.body.r = [0, 0, Math.sin(t * 2) * .04]; late.push(() => rockAt(A3(wp(h.armR.end), [0, -.35, 0]))); f = t > WD.year0 ? 'grinup' : 'up'; }
  return f; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; ROCK.visible = false; BOTTLE.visible = false; SPK.forEach(n => n.visible = false); MATCH.visible = false;
  FWX.forEach(n => n.visible = false); CONF.forEach(n => n.visible = false); CAL.visible = false; CALQ.mat.tex = 'cal19'; PAGES.forEach(n => n.visible = false); TIX.visible = false; PAD.visible = false; FUSE.s = [.02, .1, .02]; CAL.s = [1, 1, 1];
  PHATS.forEach(n => n.visible = false); HORNS.forEach(n => n.visible = false); HHAT.visible = false; soot(false); soot(false, true); if (cop.cap) cop.cap.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const inBottle = () => { BOTTLE.visible = true; BOTTLE.p = FWP.slice(); rockAt(A3(FWP, [0, .2, 0])); };
function partiers(t, mode) { PARTY.forEach((m, k) => { m.root.visible = true; PHATS[k].visible = true; const tz = T_PTY + k * .18;
    if (mode === 'in' && t < tz + .5) { const u = clamp((t - tz) / .5); if (u <= 0) { m.root.visible = false; return; } const p = zipTo(m, PSRC[k], PPOS[k], u, 80); zipFx(t, p, sub(PPOS[k], PSRC[k])); return; }
    m.root.p = PPOS[k].slice(); if (mode === 'up') { m.root.r = [0, yawOf(PPOS[k], [2.0, 1.8, 8.0]), 0]; proud(m); m.head.r = [-.6, 0, 0]; setFace(m, 'wideup'); return; }
    m.root.r = [0, yawOf(PPOS[k], S0E) + (k - 1) * .3, 0]; dance(m, t, k * 2); HORNS[k].visible = true; HORNS[k].s = [.06, .25 + .12 * Math.max(0, Math.sin(t * 8 + k)), .06]; setFace(m, Math.sin(t * 6 + k) > 0 ? 'grin' : 'closed'); }); }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; if (i >= 3 && i <= 12) soot(true);
  if (i === 0) face = intro(t);
  // L1: puts it in a bottle, lights the fuse with a match; it fizzles out: nothing
  if (i === 1) { inBottle(); const hp = A3(FWP, [-.95, 0, -.05]); h.root.p = hp; h.root.r = [0, Math.PI / 2 - .35, 0];
    if (t < T_DUD) { MATCH.visible = true; pose_(h, { sR: [-1.3, 0, -.1], eR: [-.4, 0, 0], sL: [.1, 0, .6] }); h.body.r = [.35, 0, 0]; h.head.r = [.3, 0, 0]; face = 'grin'; if (t > T_LIT) late.push(() => sparks(t, fuseTip(), 1 - clamp((t - T_DUD + .3) / .3))); }
    else { proud(h); h.body.r = [0, 0, Math.sin(t * 3) * .05]; h.head.r = [.2, -.3, 0]; face = 'half'; if (t < T_DUD + .6) burst(T_DUD, t, A3(FWP, [0, .4, 0]), [.6, .6, .62], 0, 5, .2, .8); } }
  // L2: takes it out of the bottle and looks right into the bottom end, like a telescope
  const HY = yawOf(A3(FWP, [-.9, 0, 0]), [3.6, 2.4, 4.2]) + .75;
  const scope = (h, t) => { pose_(h, { sL: [-1.45, 0, -.35], eL: [-.7, 0, 0], sR: [-1.45, 0, .35], eR: [-.7, 0, 0] }); late.push(() => { const f = wp(h.head, [-.05, .5, .1]); const fw = [Math.sin(HY), 0, Math.cos(HY)]; rockAt(A3(f, [fw[0] * .02, -.19 * 0, fw[2] * .02]), [Math.PI / 2, HY, 0]); }); };
  if (i === 2) { BOTTLE.visible = true; BOTTLE.p = FWP.slice(); const hp = A3(FWP, [-.9, 0, 0]); h.root.p = hp; h.root.r = [0, HY, 0];
    if (t < T_BEND) { inBottle(); proud(h); h.head.r = [.3, .3, 0]; face = 'half'; } else { scope(h, t); h.head.r = [0, 0, 0]; face = 'squint'; } }
  // L3: "and then..." beat, BOOM out of the bottom end right into his face: hero blown flat on his back, hat flies, soot; the rocket boings back into the bottle
  if (i === 3) { const hp = A3(FWP, [-.9, 0, 0]); BOTTLE.visible = true; BOTTLE.p = FWP.slice();
    if (t < T_BOOM) { soot(false); h.root.p = hp; h.root.r = [0, HY, 0]; scope(h, t); face = 'squint'; if (t > WD.then3 + .2) late.push(() => sparks(t, fuseTip(), .7)); }
    else { const d = t - T_BOOM; const fc = A3(hp, [0, 2.4, 0]); fwBurst(t, T_BOOM, fc, 1.6, 0, 70, null, 1.0, .2); burst(T_BOOM, t, fc, [.3, .28, .3], 0, 16, 1.4, 1.2);
      const r = clamp(d / .9); if (r < 1) rockAt(arc(A3(fc, [.3, 0, .3]), A3(FWP, [0, .2, 0]), eio(r), 1.8), [r * 9, 0, r * 6]); else inBottle();
      const u = clamp(d / .45); const land = A3(hp, [-Math.sin(HY) * 1.6, 0, -Math.cos(HY) * 1.6]); h.root.p = arc(hp, land, eio(u), .8); h.root.r = [-Math.PI / 2 * eio(u), HY, 0]; if (u >= 1) { h.root.p = A3(land, [0, .15, 0]); }
      pose_(h, { sL: [-2.6, 0, .8], sR: [-2.6, 0, -.8] }); h.lL.r = [-.4, 0, -.3]; h.lR.r = [-.2, 0, .3]; h.wob = .4; face = u < 1 ? 'scream' : 'dizzy'; hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(clamp(d / 1.0) * Math.PI) * 2.0, HAT0[2]]; hero.hat.r = [0, d * 8, -.32];
      if (d > .3) late.push(() => { const hp2 = wp(h.head, [0, .9, 0]); puffs.slice(10, 16).forEach((q, k) => { const f = (t * 1.5 + k / 6) % 1; q.visible = true; q.p = A3(hp2, [Math.sin(k * 2) * .2, f * 1.0, 0]); q.mat.c = [.35, .33, .36]; q.mat.a = .6 * (1 - f); q.s = [.15, .15, .15].map(v => v * (1 + f * 2)); }); }); } }
  // L4: cop zips in, finger in the air: fireworks before New Year? Illegal.
  if (i === 4) { BOTTLE.visible = true; BOTTLE.p = FWP.slice(); const st = A3(A3(FWP, [-.9, 0, 0]), [-Math.sin(HY) * 1.6, .15, -Math.cos(HY) * 1.6]); cop.root.visible = true;
    const u = clamp((t - P[4]) / .8); h.root.p = lerp3(st, HP, u); h.root.p[1] = .15 * (1 - u); h.root.r = [-Math.PI / 2 * (1 - eio(u)), lerp(HY, yawOf(HP, CP4), u), 0]; if (u >= 1) { pose_(h, { sL: [-.2, 0, .9], sR: [-.2, 0, -.9] }); h.head.r = [0, 0, 0]; } face = u < 1 ? 'dizzy' : 'half';
    inBottle();
    if (t < T_ARR) { const v = clamp((t - P[4]) / (T_ARR - P[4])); const p = zipTo(cop, [-16, 0, CP4[2]], CP4, v, 90); zipFx(t, p, [1, 0, 0]); setFace(cop, 'squint'); }
    else { cop.root.p = CP4.slice(); cop.root.r = [0, yawOf(CP4, HP) + .55, 0]; PAD.visible = t > WD.illegal - .3; pose_(cop, { sR: [-2.4, 0, -.2], eR: [0, 0, 0], sL: [-1.2, 0, .2], eL: [-1.2, 0, 0] }); setFace(cop, Math.sin(t * 14) > 0 ? 'talksq' : 'squint'); cop.body.p = [0, Math.abs(Math.sin(t * 9)) * .08, 0]; cop.wob = .3; } }
  // L5: a giant calendar drops in; he rips the pages off: DEC 19 -> DEC 31
  if (i === 5) { inBottle(); CAL.visible = true; const dc = clamp((t - P[5]) / .25); CAL.p = A3(CALP, [0, (1 - dc) * 6, 0]); CAL.r = [0, .25, 0]; if (dc >= 1 && t < P[5] + .45) CAL.s = [1.1, .9, 1.1]; else CAL.s = [1, 1, 1];
    const hp = A3(CALP, [1.15, 0, .55]); h.root.p = hp; h.root.r = [0, yawOf(hp, [0.6, 3.0, 5.4]) - .55, 0]; const rp = clamp((t - T_RIP0) / (T_RIP1 - T_RIP0)); const np = Math.floor(rp * 8);
    if (t > T_RIP0 && rp < 1) { const s = Math.sin(t * 40); pose_(h, { sR: [-1.6 + s * .7, 0, .3 + s * .4], eR: [-.4, 0, 0], sL: [-.4, 0, .7] }); face = 'squint'; h.wob = .4; } else if (rp >= 1) { pose_(h, { sR: [-2.4, 0, -.9], sL: [-2.4, 0, .9], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = 'scream'; h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 10)) * .3, 0]); } else { proud(h); face = 'grin'; }
    CALQ.mat.tex = rp >= 1 ? 'cal31' : (rp > 0 ? 'calp' : 'cal19');
    PAGES.forEach((n, k) => { const t0 = T_RIP0 + (T_RIP1 - T_RIP0) * k / 8; const d = t - t0; if (d < 0 || d > 1.4) return; n.visible = true; const st = wp(CALQ, [0, 0, .02]); n.p = [st[0] + d * (1.5 + hsh(k, 1) * 2) * (k % 2 ? 1 : -.6), st[1] + d * 2.5 - d * d * 3, st[2] + d * 1.5]; n.r = [d * 6 + k, d * 4, d * 7]; });
    cop.root.visible = true; cop.root.p = CP4.slice(); cop.root.r = [0, yawOf(CP4, CALP) + .4, 0]; PAD.visible = true; pose_(cop, { sL: [-1.2, 0, .2], eL: [-1.2, 0, 0] }); setFace(cop, rp > 0 ? 'wide' : 'squint'); }
  if (i >= 6 && i <= 9) { CAL.visible = true; CAL.p = CALP.slice(); CAL.r = [0, .25, 0]; CALQ.mat.tex = 'cal31'; }
  // L6: the whole street zips out to party: hats, horns, confetti; the hero and the cop dance too
  if (i === 6) { BOTTLE.visible = true; BOTTLE.p = FWP.slice(); inBottle(); partiers(t, 'in'); if (t > T_PTY) confetti(t, T_PTY, [1.4, 0, -.8], 11);
    h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .1, 0]; if (t > T_PTY) { dance(h, t, 1); face = Math.sin(t * 6) > 0 ? 'grin' : 'closed'; } else { proud(h); face = 'grin'; }
    cop.root.visible = true; cop.root.p = CP4.slice(); cop.root.r = [0, yawCam(CP4) - .2, 0]; if (t > WD.party - .2) { dance(cop, t, 3); setFace(cop, 'grin'); } else { proud(cop); setFace(cop, 'squint'); } }
  // L7: the cop snaps out of it and yanks the firework out of the bottle
  if (i >= 7 && i <= 9) { partiers(t, 'dance'); confetti(t, T_PTY, [1.4, 0, -.8], 11); BOTTLE.visible = true; BOTTLE.p = FWP.slice(); }
  if (i === 7) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, [4.6, 3.2, 4.2]), 0]; cop.root.visible = true; const cp = A3(FWP, [.6, 0, .25]); const u = clamp((t - P[7]) / .35); cop.root.p = lerp3(CP4, cp, u); cop.root.r = [0, yawOf(cp, FWP) + .6, 0];
    if (t < T_TAKE) { inBottle(); dance(h, t, 1); face = 'grin'; proud(cop); setFace(cop, 'squint'); }
    else { pose_(cop, { sR: [-2.2, 0, -.3], eR: [-.2, 0, 0], sL: [-.2, 0, .6] }); setFace(cop, 'squint'); late.push(() => rockAt(A3(wp(cop.armR.end), [0, -.35, 0]))); proud(h); h.head.r = [-.1, .2, 0]; face = 'worry'; } }
  // L8: turns around and sticks it in his back pocket; the fuse is sparking
  if (i === 8) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, [4.0, 2.6, 4.6]) + .1, 0]; proud(h); face = t > T_POCK + .3 ? 'wide' : 'worry'; cop.root.visible = true; const cp = A3(FWP, [.6, 0, .25]); cop.root.p = cp; const u = clamp((t - P[8]) / .4); cop.root.r = [0, lerp(yawOf(cp, FWP) + .6, Math.PI - .2, u), 0];
    if (t < T_POCK) { pose_(cop, { sR: [-1.2, 0, -.3], eR: [-.6, 0, 0] }); late.push(() => rockAt(A3(wp(cop.armR.end), [0, -.35, 0]))); setFace(cop, 'squint'); }
    else { pose_(cop, { sR: [.4, 0, -.3], sL: [.1, 0, .4] }); setFace(cop, 'neutral'); late.push(() => { rockAt(wp(cop.body, [.14, .95, -.24]), [0, cop.root.r[1], 0]); sparks(t, fuseTip(), 1); }); } }
  // L9: still lit: the hero points, the fuse burns down, the cop strolls, whistling
  if (i === 9) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, [-0.8, 2.6, 4.2]) + .2, 0]; pointAt(h, t); face = 'scream'; h.root.p = A3(HP, [0, Math.abs(Math.sin(t * 10)) * .2, 0]);
    cop.root.visible = true; const cp = A3(FWP, [.6, 0, .25]); cop.root.p = cp; cop.root.r = [0, Math.PI - .2, 0]; pose_(cop, { sR: [.3, 0, -.3], sL: [.1, 0, .4] }); cop.body.r = [0, 0, Math.sin(t * 4) * .06]; setFace(cop, 'closed');
    late.push(() => { rockAt(wp(cop.body, [.14, .95, -.24]), [0, cop.root.r[1], 0]); FUSE.s = [.02, Math.max(.01, .1 * (1 - clamp((t - P[9]) / (pend(9) - P[9])))), .02]; sparks(t, fuseTip(), 1.3); }); }
  // L10: WHOOSH: the cop goes straight up into space on the rocket
  if (i === 10) { partiers(t, t > T_LAUNCH + .4 ? 'up' : 'dance'); BOTTLE.visible = true; BOTTLE.p = FWP.slice(); CAL.visible = true; CAL.p = CALP.slice(); CAL.r = [0, .25, 0]; CALQ.mat.tex = 'cal31';
    h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, [5.0, 1.8, 7.0]), 0]; face = t > T_LAUNCH ? 'wideup' : 'scream'; if (t > T_LAUNCH) { proud(h); h.head.r = [-.6, 0, 0]; } else pointAt(h, t);
    cop.root.visible = true; const cp = A3(FWP, [.6, 0, .25]); const d = Math.max(0, t - T_LAUNCH); cop.root.p = A3(cp, [Math.sin(d * 9) * .3 * Math.min(1, d), d * d * 14 + d * 3, 0]); cop.root.r = [0, Math.PI - .2 + d * 6, 0]; FUSE.s = [.02, .01, .02];
    if (d > 0) { pose_(cop, { sL: [-2.4, 0, 1.0], sR: [-2.4, 0, -1.0] }); cop.lL.r = [.3, 0, -.4]; cop.lR.r = [.3, 0, .4]; cop.wob = .6; setFace(cop, 'scream'); burst(T_LAUNCH, t, A3(cp, [0, .3, 0]), [.55, .52, .5], 0, 16, 1.5, .6); late.push(() => { const b = wp(cop.body, [0, .9, -.24]); rockAt(b, [0, cop.root.r[1], 0]); stream(t, b, [0, -1, 0], 3.5, 0, 24, .25, 3.0, .8); fwBurst(t, T_LAUNCH, b, .8, 100, 130, [1, .6, .2], .4, .1); }); }
    else { cop.root.r = [0, Math.PI - .2, 0]; pose_(cop, { sR: [.3, 0, -.3] }); setFace(cop, 'wide'); late.push(() => { rockAt(wp(cop.body, [.14, .95, -.24]), [0, cop.root.r[1], 0]); sparks(t, fuseTip(), 1.5); }); } }
  // L11: night sky: the best firework show ever; the street goes 'ooooh'; the last burst shows the tumbling cop
  if (i === 11) { partiers(t, 'up'); BOTTLE.visible = true; BOTTLE.p = FWP.slice(); h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, [2.0, 1.8, 8.0]), 0]; proud(h); h.head.r = [-.6, 0, 0]; face = 'grinup';
    fwBurst(t, T_B1, [-4, 20, -14], 8, 0, 50, null, 1.6, .8); fwBurst(t, T_B2, [7, 23, -16], 9, 50, 100, null, 1.6, .85); fwBurst(t, T_B3, [1.5, 18, -12], 10, 100, 150, null, 1.6, .9);
    if (t > T_B3) { cop.root.visible = true; const d = t - T_B3; cop.root.p = [1.5, 16 - d * 1.5, -12]; cop.root.r = [d * 4, 0, d * 3]; panic(cop, t); setFace(cop, 'dizzy'); soot(true, true); cop.root.s = [1.6, 1.6, 1.6]; } }
  // L12: the cop drops back down in front of him (BOOM, dust), sooty and smoking, writes a ticket and slaps it on his face
  if (i === 12) { partiers(t, 'up'); PARTY.forEach(m => { m.head.r = [0, 0, 0]; setFace(m, 'wide'); }); BOTTLE.visible = true; BOTTLE.p = FWP.slice(); h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, CPL) + .6, 0]; proud(h);
    face = t > T_TIX ? 'half' : (t > T_LAND ? 'wide' : 'wideup'); if (t < T_LAND) h.head.r = [-.6, 0, 0]; TIX.visible = t > T_TIX; cop.root.visible = true; soot(true, true);
    if (t < T_LAND) { const u = clamp((t - P[12]) / (T_LAND - P[12])); cop.root.p = A3(CPL, [0, 16 * (1 - u * u), 0]); cop.root.r = [0, yawOf(CPL, HP), 0]; panic(cop, t); setFace(cop, 'scream'); }
    else { const d = t - T_LAND; cop.root.p = CPL.slice(); cop.root.r = [0, yawOf(CPL, HP) + .5, 0]; if (d < .25) cop.root.s = [1.25, .7, 1.25]; burst(T_LAND, t, A3(CPL, [0, .2, 0]), [.7, .65, .55], 0, 10, 2.4, .6); PAD.visible = true; setFace(cop, 'squint');
      if (t < T_TIX - .15) pose_(cop, { sL: [-1.2, 0, .2], eL: [-1.2, 0, 0], sR: [-1.1 + Math.sin(t * 30) * .15, 0, .3], eR: [-1.3, 0, 0] }); else pose_(cop, { sR: [-1.6, 0, .1], eR: [0, 0, 0], sL: [-1.2, 0, .2], eL: [-1.2, 0, 0] });
      late.push(() => { const hp2 = wp(cop.head, [0, .6, 0]); puffs.slice(10, 16).forEach((q, k) => { const f = (t * 1.5 + k / 6) % 1; q.visible = true; q.p = A3(hp2, [Math.sin(k * 2) * .2, f * 1.0, 0]); q.mat.c = [.35, .33, .36]; q.mat.a = .6 * (1 - f); q.s = [.15, .15, .15].map(v => v * (1 + f * 2)); }); }); } }
  // L13: goes home, ticket on the face, still sooty -> loop intro (finds one more)
  if (i === 13) { if (t < T_INT) { soot(true); TIX.visible = true; const u = clamp((t - P[13]) / (T_INT - P[13])); h.root.p = lerp3(HP, [-1.4, 0, -2.0], u); h.root.r = [0, yawOf(HP, [-1.4, 0, -2.0]), 0]; walkPose(h, t, 8, .8); face = 'half';
      cop.root.visible = true; cop.root.p = CPL.slice(); cop.root.r = [0, yawOf(CPL, [5.5, 3.6, 6.5]), 0]; PAD.visible = true; proud(cop); soot(true, true); setFace(cop, 'squint'); }
    else face = intro(t - T_END); }
  setFace(h, face); }
