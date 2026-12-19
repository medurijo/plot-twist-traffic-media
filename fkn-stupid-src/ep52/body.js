// ===================== EP52 scene: THE LOOSE THREAD (ugly Christmas sweater) =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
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
const BL = (c, p, s, o = {}) => new Node('ball', Object.assign({ c: hex(c), out: .012, spec: .35, rim: .1 }, o), p, s);
// ---------- places ----------
const H0 = [2.2, 0, -4.4], NBP = [7.0, 0, -4.6], CPS = [3.6, 0, -3.3];
const S0E = [3.5, 4.0, 6.8], S0T = [3.8, 1.6, -4.4]; const yawCam = (p, e = S0E) => yawOf(p, e);
const RED = '#c8263a', RED2 = '#f4f1e8', GRN = '#2f8a4a';
// ---------- side fence between the yards ----------
const FN = new Node(); scene.add(FN);
for (let k = 0; k <= 15; k++) FN.add(B('#f4f1e8', [4.4, .5, -2.75 - k * .27], [.09, 1.0, .12], { out: .01 }));
for (const y of [.35, .8]) FN.add(B('#e8e2d2', [4.4, y, -4.78], [.05, .1, 4.1], { out: .01 }));
// ---------- sweaters ----------
const SAVE = m => ({ tc: m.torso.mat.c.slice(), tp: m.torso.p.slice(), ts: m.torso.s.slice(), tpat: m.torso.mat.pat, tc2: m.torso.mat.c2, tps: m.torso.mat.ps,
  arm: [m.armL, m.armR].map(a => a.segs.map(s => ({ c: s.children[0].mat.c.slice(), pat: s.children[0].mat.pat, c2: s.children[0].mat.c2, ps: s.children[0].mat.ps }))),
  leg: [m.legL, m.legR].map(a => a.segs.map(s => ({ c: s.children[0].mat.c.slice(), pat: s.children[0].mat.pat, c2: s.children[0].mat.c2, ps: s.children[0].mat.ps }))) });
const ORIG = new Map();
const UNDERS = new Map();
function addUnder(m) { const u = B('#f4f1e8', [0, 1.36, 0], [.53, .8, .31], { spec: .05 }); m.body.add(u); UNDERS.set(m, u); for (const sx of [-.2, .2]) { const st = B('#f4f1e8', [sx, 1.73, 0], [.09, .1, .315], { out: 0 }); u.add(st); st.p = [sx / .53, .45, 0]; st.s = [.17, .12, 1.0]; } }
const setMat = (mat, c, pat, c2, ps) => { mat.c = c; mat.pat = pat; mat.c2 = c2; mat.ps = ps; };
// sweater(m, f, sl, sr, col, col2): f = torso amount left (1 full, 0 gone), sl/sr = sleeve amount left (from the shoulder)
function sweater(m, f, sl, sr, col, col2, ps = 8) { const o = ORIG.get(m); const sk = hex(m === cop ? SK.cop : m === hero ? SK.hero : '#e8b48f');
  m.torso.visible = f > .03; const H_ = .86 * f; m.torso.s = [.6, Math.max(.01, H_), .38]; m.torso.p = [0, 1.79 - H_ / 2, 0]; setMat(m.torso.mat, hex(col), 5, hex(col2), ps);
  [[m.armL, sl], [m.armR, sr]].forEach(([a, s]) => a.segs.forEach((sg, k) => { const mt = sg.children[0].mat; if (k < Math.round(5 * s)) setMat(mt, hex(col), 5, hex(col2), 3); else setMat(mt, sk, 0, sk, 1); })); }
function restore(m) { const o = ORIG.get(m); m.torso.visible = true; m.torso.p = o.tp.slice(); m.torso.s = o.ts.slice(); setMat(m.torso.mat, o.tc.slice(), o.tpat, o.tc2, o.tps);
  [m.armL, m.armR].forEach((a, j) => a.segs.forEach((sg, k) => { const q = o.arm[j][k]; setMat(sg.children[0].mat, q.c.slice(), q.pat, q.c2, q.ps); }));
  [m.legL, m.legR].forEach((a, j) => a.segs.forEach((sg, k) => { const q = o.leg[j][k]; setMat(sg.children[0].mat, q.c.slice(), q.pat, q.c2, q.ps); })); }
// cop: uniform shirt unravels (f), then heart-pink boxers + bare shins
const COPBADGE = cop.body.children.filter(c => c.s && ((Math.abs(c.s[0] - .11) < .001 && Math.abs(c.s[1] - .13) < .001) || (Math.abs(c.s[0] - .15) < .001 && Math.abs(c.s[1] - .12) < .001)));
function copStrip(f) { const o = ORIG.get(cop); cop.torso.visible = f > .03; const H_ = .82 * f; cop.torso.s = [.56, Math.max(.01, H_), .34]; cop.torso.p = [0, 1.77 - H_ / 2, 0]; COPBADGE.forEach(b => b.visible = f > .5);
  [cop.armL, cop.armR].forEach(a => a.segs.forEach((sg, k) => { if (k >= Math.round(5 * f)) setMat(sg.children[0].mat, hex(SK.cop), 0, hex(SK.cop), 1); }));
  if (f < .5) [cop.legL, cop.legR].forEach(a => a.segs.forEach((sg, k) => { if (k < 2) setMat(sg.children[0].mat, hex('#f08aa8'), 5, hex('#fff0f4'), 3); else setMat(sg.children[0].mat, hex(SK.cop), 0, hex(SK.cop), 1); })); }
// ---------- yarn ball ----------
const YB = new Node(null, null, [0, 0, 0]); const YBI = new Node(null, null, [0, 0, 0]); YB.add(YBI);
YBI.add(BL(RED, [0, -.5, 0], [1, 1, 1], { c2: hex('#a81c30'), pat: 5, ps: 14 }));
for (const [rx, rz] of [[.5, .2], [-.6, .9], [1.2, -.4], [.1, 1.5]]) YBI.add(BL('#a81c30', [0, -.5, 0], [1.03, .14, 1.03], { out: 0 })), YBI.children[YBI.children.length - 1].r = [rx, 0, rz];
scene.add(YB);
const ballAt = (c, R, rot = [0, 0, 0]) => { YB.visible = true; YB.p = c; YB.s = [R * 2, R * 2, R * 2]; YBI.r = rot; };
// ---------- thread (polyline pool) ----------
const THR = []; for (let k = 0; k < 48; k++) { const n = BX(RED, [0, 0, 0], [.05, .05, 1], null, { out: .004, spec: .05 }); n.visible = false; scene.add(n); THR.push(n); }
let thrN = 0;
function line(a, b, n = 6, sag = 0, wig = 0, t = 0, w = .055) { let pv = a; for (let k = 1; k <= n; k++) { const u = k / n; const p = lerp3(a, b, u); p[1] -= Math.sin(u * Math.PI) * sag; p[0] += Math.sin(u * Math.PI) * Math.sin(t * 9 + u * 6) * wig; p[2] += Math.sin(u * Math.PI) * Math.cos(t * 8 + u * 5) * wig; if (thrN < THR.length) segAt(THR[thrN++], pv, p, w); pv = p; } }
const cuffPt = (m, u) => lerp3(wp(m.armL.end, [0, .02, 0]), wp(m.armL.segs[0], [0, -.05, 0]), clamp(u));
// ---------- knitting needles ----------
const NDL = [0, 1].map(() => { const n = BX('#d8c28a', [0, 0, 0], [.035, .035, .7], null, { spec: .6 }); scene.add(n); return n; });
const MINI = BL(RED, [0, 0, 0], [.42, .42, .42], { c2: hex('#a81c30'), pat: 5, ps: 10 }); scene.add(MINI);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: GRN, stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const MUG = new Node(null, null, [0, -.12, .1]); MUG.add(cyl('#f4f1e8', [0, 0, 0], [.18, .1, .18], { out: .01 })); MUG.add(cyl('#4a2a18', [0, .095, 0], [.15, .01, .15], { out: 0 })); NB.armR.end.add(MUG);
const FMUG = new Node(null, null, [0, 0, 0]); FMUG.add(cyl('#f4f1e8', [0, 0, 0], [.18, .1, .18], { out: .01 })); scene.add(FMUG);
const PEOPLE = [hero, cop, NB];
[hero, cop, NB].forEach(m => { ORIG.set(m, SAVE(m)); addUnder(m); });
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const lookWrist = (h, t) => { pose_(h, { sL: [-1.1, 0, .5], eL: [-1.3, 0, 0], sR: [.1, 0, -.4], eR: [-.4, 0, 0] }); h.head.r = [.35, .3, 0]; h.body.r = [.08, 0, Math.sin(t * 2) * .03]; };
// pulling: left arm stretched out, right hand yanks the thread (sp = speed)
const pullPose = (h, t, sp = 9, amt = 1) => { const s = Math.sin(t * sp); pose_(h, { sL: [-1.3, 0, .6], eL: [-.2, 0, 0], sR: [-1.1 + s * .6 * amt, 0, -.25], eR: [-.9 - s * .5 * amt, 0, 0] }); h.body.r = [-.12 * amt, 0, s * .05]; h.wob = .3; };
// tug of war: both hands together in front, leaning back, heels dug in
const tugPose = (h, t, sp = 7) => { const s = Math.sin(t * sp); pose_(h, { sL: [-1.35 + s * .35, 0, -.25], eL: [-.5, 0, 0], sR: [-1.35 + s * .35, 0, .25], eR: [-.5, 0, 0] }); h.body.r = [-.42 + s * .08, 0, 0]; h.lL.r = [.55, 0, -.1]; h.lR.r = [.15, 0, .1]; h.body.p = [0, -.1, 0]; h.wob = .35; };
const shiver = (m, t) => { pose_(m, { sL: [-.6, 0, -.55], eL: [-2.2, 0, 0], sR: [-.6, 0, .55], eR: [-2.2, 0, 0] }); m.body.p = [Math.sin(t * 60) * .03, 0, 0]; m.wob = .2; };
const cover = (m, t) => { pose_(m, { sL: [-.35, 0, -.45], eL: [-.4, 0, 0], sR: [-.35, 0, .45], eR: [-.4, 0, 0] }); m.lL.r = [0, 0, .12]; m.lR.r = [0, 0, -.12]; m.body.p = [Math.sin(t * 50) * .02, 0, 0]; m.wob = .2; };
const knitPose = (h, t) => { const s = Math.sin(t * 40); pose_(h, { sL: [-1.0 + s * .15, 0, -.25], eL: [-1.2, 0, 0], sR: [-1.0 - s * .15, 0, .25], eR: [-1.2, 0, 0] }); h.head.r = [.35, 0, 0]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const nbIdle = t => { NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, yawOf(NBP, S0E) - .5, 0]; MUG.visible = true; proud(NB); pose_(NB, { sR: [-1.2 + Math.sin(t * 1.5) * .3, 0, .1], eR: [-1.4, 0, 0] }); setFace(NB, Math.sin(t * 1.5) > .6 ? 'closed' : 'grin'); sweater(NB, 1, 1, 1, GRN, '#f4f1e8', 7); };
// ---------- timing ----------
const T_RAGE = WD.fucking1 - .05, T_YANK = WD.pulled2 + .1, T_S0 = P[3] + .1, T_S1 = WD.off + .25, T_HARD = WD.harder - .1;
const T_N0 = P[6] + .25, T_N1 = pend(6) - .15, T_MUG = T_N0 + .3;
const T_ARR = WD.stop7 - .05, T_HOOK = WD.caught - .05, T_C1 = pend(8) - .3;
const T_ROLL = WD.rolled + .05, T_TURN = T_ROLL + .75, T_RE = pend(11) + .2, COPR = [6.0, 0, 5.4];
const T_KN = at(12, .62);
const RMAX = 4.6, BIGC = [-0.5, 0, -2.6], NIGHTC = [0.6, 0, -3.4], SMALLC = [1.2, 0, -3.5];
const nightA = t => { const i = ph(t); if (i === 9) return .6 * eio(clamp((t - P[9]) / .7)); if (i === 10) return .6 * (1 - clamp((t - P[10]) / .7)); return 0; };
const ballR = t => { const i = ph(t); if (i <= 2 || i === 12) return 0; if (i === 3) return .18 * clamp((t - T_S0) / (T_S1 - T_S0)); if (i <= 5) return lerp(.18, .32, clamp((t - P[4]) / (pend(5) - P[4]))); if (i <= 8) return lerp(.32, .55, clamp((t - P[6]) / (pend(8) - P[6])));
  if (i === 9) return lerp(.55, 2.6, eio(clamp((t - P[9]) / (pend(9) - P[9])))); if (i === 10) return lerp(2.6, RMAX, eio(clamp((t - P[10]) / ((pend(10) - P[10]) * .7)))); return RMAX; };
const ballC = t => { const i = ph(t); const R = ballR(t); if (i <= 8) return [SMALLC[0], R, SMALLC[2]]; if (i === 9) return [NIGHTC[0], R, NIGHTC[2]];
  if (i === 10) { const u = eio(clamp((t - P[10]) / ((pend(10) - P[10]) * .7))); return [lerp(NIGHTC[0], BIGC[0], u), R, lerp(NIGHTC[2], BIGC[2], u)]; }
  if (t < T_ROLL) return [BIGC[0], R, BIGC[2]]; if (t < T_TURN) { const u = (t - T_ROLL) / (T_TURN - T_ROLL); return [BIGC[0], R, lerp(BIGC[2], 7.2, u * u)]; }
  const u = (t - T_TURN) / (T_RE - T_TURN); return [BIGC[0] + u * 48, R, 7.2]; };
const ballRot = t => { const i = ph(t); if (i < 11 || t < T_ROLL) return [0, 0, 0]; const zt = Math.min(t, T_TURN); const dz = ballC(zt)[2] - BIGC[2]; const dx = t > T_TURN ? ballC(t)[0] - BIGC[0] : 0; return [dz / RMAX, 0, -dx / RMAX]; };
// ---------- loop intro: hero in his sweater, one loose thread dangling from the left cuff ----------
function intro(t) { const h = hero; h.root.p = H0.slice(); h.root.r = [0, yawOf(H0, [1.2, 3, 4]) + .3, 0]; lookWrist(h, t); sweater(h, 1, 1, 1, RED, RED2); nbIdle(t);
  late.push(() => { const a = cuffPt(h, 0); line(a, A3(a, [.04 + Math.sin(t * 4) * .05, -.32, .05]), 2, 0, 0, t, .05); });
  let f = 'neutral'; if (t > WD.loose - .3) f = 'squint'; if (t > -1.1 && t < -.3) f = 'grin'; return f; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; restore(m); } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; MUG.visible = false; FMUG.visible = false; YB.visible = false; YB.r = [0, 0, 0]; THR.forEach(n => n.visible = false); thrN = 0;
  NDL.forEach(n => n.visible = false); MINI.visible = false; COPBADGE.forEach(b => b.visible = true); if (cop.cap) cop.cap.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const FAR = [34, 1.4, -4.2];
function core(t) { late = []; thrN = 0; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; nbIdle(t);
  const R = ballR(t); if (R > .01) ballAt(ballC(t), R, ballRot(t));
  if (i === 0) face = intro(t);
  // L1: glares at the tiny thread; FUCKING -> rage hop
  if (i === 1) { sweater(h, 1, 1, 1, RED, RED2); late.push(() => { const a = cuffPt(h, 0); line(a, A3(a, [.04 + Math.sin(t * 4) * .05, -.32, .05]), 2, 0, 0, t, .05); });
    if (t < T_RAGE) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) + .35, 0]; lookWrist(h, t); h.head.r = [.3, .3, 0]; face = 'squint'; }
    else { h.root.p = A3(H0, [0, Math.abs(Math.sin(t * 12)) * .55, 0]); h.root.r = [0, yawCam(H0, [4.6, 3.4, 1.8]) + .1, 0]; rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2: YANK
  if (i === 2) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0, [0.2, 3.2, 2.2]) + .25, 0]; sweater(h, 1, 1, 1, RED, RED2);
    if (t < T_YANK) { lookWrist(h, t); pose_(h, { sR: [-1.1, 0, .3], eR: [-1.2, 0, 0] }); face = 'squint'; late.push(() => { const a = cuffPt(h, 0); segAt(THR[thrN++], a, wp(h.armR.end), .055); }); }
    else { pullPose(h, t, 0, 0); pose_(h, { sR: [-.9, 0, -.6], eR: [-.2, 0, 0] }); face = 'grin'; const d = t - T_YANK; sweater(h, 1, d < .2 ? .98 : .92, 1, RED, RED2); late.push(() => { const a = cuffPt(h, d < .2 ? 0 : .06), hn = wp(h.armR.end); line(a, hn, 3, .05, 0, t); line(hn, A3(hn, [0, -1.2, .2]), 3, 0, .05, t); }); } }
  // L3: hand over hand, the whole left sleeve unravels into a little ball at his feet
  if (i === 3) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0, [3.8, 3.0, 1.4]) - .15, 0]; const u = clamp((t - T_S0) / (T_S1 - T_S0)); sweater(h, 1, 1 - u, 1, RED, RED2);
    if (u < 1) { pullPose(h, t, 22); face = Math.sin(t * 22) > 0 ? 'grin' : 'squint'; } else { pose_(h, { sL: [-1.2, 0, .5], eL: [-.3, 0, 0], sR: [.1, 0, -.6] }); h.head.r = [.3, .45, 0]; face = 'wide'; }
    late.push(() => { const a = cuffPt(h, u), hn = wp(h.armR.end), bc = YB.p; line(a, hn, 3, .02, 0, t); line(hn, A3(bc, [0, R * .9, 0]), 3, .05, 0, t); });
    if (u > 0 && u < 1) burst(T_S0 + .4, t, cuffPt(h, u), [.8, .2, .25], 0, 6, .4, .5); }
  // L4: pulls harder: tug of war, the thread runs off to the right, taut
  if (i >= 4) sweater(h, 1, 0, 1, RED, RED2);
  if (i === 4) { h.root.p = H0.slice(); h.root.r = [0, -.85, 0]; tugPose(h, t, t > T_HARD ? 14 : 7); face = t > T_HARD ? 'scream' : 'squint'; if (t > T_HARD) h.root.p = A3(H0, [-.15 * Math.abs(Math.sin(t * 7)), 0, 0]);
    late.push(() => { const hn = lerp3(wp(h.armL.end), wp(h.armR.end), .5); line(hn, A3(NBP, [-.1, 1.15, .15]), 10, .02, .02, t); line(hn, A3(YB.p, [0, R * .9, 0]), 3, .1, 0, t); }); }
  // L5: follow the thread over the side fence
  if (i === 5) { h.root.p = H0.slice(); h.root.r = [0, -.85, 0]; tugPose(h, t, 10); face = 'squint';
    late.push(() => { const hn = lerp3(wp(h.armL.end), wp(h.armR.end), .5); line(hn, A3(NBP, [-.1, 1.15, .15]), 10, .02, .015, t); line(hn, A3(YB.p, [0, R * .9, 0]), 3, .1, 0, t); }); NB.head.r = [.2, -.4, 0]; setFace(NB, 'squint'); }
  // L6: the neighbor spins like a top, his sweater unravels, mug flies
  if (i === 6) { h.root.p = H0.slice(); h.root.r = [0, -.85, 0]; tugPose(h, t, 14); face = 'grin';
    const u = clamp((t - T_N0) / (T_N1 - T_N0)); if (u > 0) { NB.root.r = [0, yawOf(NBP, S0E) - .5 + eio(u) * 6.283 * 4, 0]; pose_(NB, { sL: [-.5, 0, 1.4], sR: [-.5, 0, -1.4], eL: [0, 0, 0], eR: [0, 0, 0] }); NB.wob = .5; NB.root.p = A3(NBP, [0, Math.abs(Math.sin(u * 20)) * .1, 0]); setFace(NB, 'scream'); MUG.visible = t < T_MUG; }
    if (u >= 1) { NB.root.r = [0, yawOf(NBP, S0E) - .3, 0]; cover(NB, t); setFace(NB, 'wide'); }
    sweater(NB, 1 - u, 1 - clamp(u * 1.4 - .3), 1 - clamp(u * 1.4 - .3), GRN, '#f4f1e8', 7);
    if (t > T_MUG) { FMUG.visible = true; const d = clamp((t - T_MUG) / 1.0); FMUG.p = arc(A3(NBP, [.3, 1.6, .3]), [10.5, 0.1, -2.2], d, 2.5); FMUG.r = [d * 12, 0, d * 9]; if (d >= 1) FMUG.r = [1.57, 0, 0]; }
    late.push(() => { const hn = lerp3(wp(h.armL.end), wp(h.armR.end), .5); const np = wp(NB.torso, [.3, -.5, .5]); line(hn, u >= 1 ? A3(np, [0, -.3, 0]) : np, 10, .02, .02, t); line(hn, A3(YB.p, [0, R * .9, 0]), 3, .1, 0, t); }); }
  if (i >= 7) { sweater(NB, 0, 0, 0, GRN, '#f4f1e8', 7); }
  if (i >= 7 && i <= 8) { NB.root.r = [0, yawOf(NBP, S0E) - .3, 0]; cover(NB, t); setFace(NB, 'worry'); FMUG.visible = true; FMUG.p = [10.5, .1, -2.2]; FMUG.r = [1.57, 0, 0]; }
  // L7: the cop sprints in along the sidewalk, hops the fence, TWEET
  if (i === 7) { h.root.p = H0.slice(); h.root.r = [0, -.85, 0]; tugPose(h, t, 8); face = 'squint'; cop.root.visible = true;
    const A = [-16, 0, .6], B1 = [3.8, 0, .6], G = CPS.slice(); const tA = P[7] + (T_ARR - P[7]) * .55;
    if (t < tA) { const p = zipTo(cop, A, B1, (t - P[7]) / (tA - P[7]), 90); zipFx(t, p, [1, 0, 0]); setFace(cop, 'squint'); }
    else if (t < T_ARR) { const u = (t - tA) / (T_ARR - tA); cop.root.p = arc(B1, G, u, 1.6); cop.root.r = [0, Math.PI, 0]; pose_(cop, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); cop.lL.r = [-1.2, 0, 0]; cop.lR.r = [.6, 0, 0]; setFace(cop, 'squint'); }
    else { cop.root.p = G; cop.root.r = [0, yawOf(G, [0.4, 3.8, 3.2]) - .4, 0]; pose_(cop, { sR: [-2.3, 0, -.3], eR: [0, 0, 0], sL: [-1.5, 0, .2], eL: [-1.6, 0, 0] }); setFace(cop, Math.sin(t * 18) > 0 ? 'scream' : 'squint'); cop.body.p = [0, Math.abs(Math.sin(t * 10)) * .12, 0]; cop.wob = .35; }
    late.push(() => { const hn = lerp3(wp(h.armL.end), wp(h.armR.end), .5); line(hn, A3(NBP, [-.1, 1.0, .15]), 10, .15, .01, t); line(hn, A3(YB.p, [0, R * .9, 0]), 3, .1, 0, t); }); }
  // L8: he yanks, the thread catches the cop: he spins, the uniform unravels, heart boxers
  if (i === 8) { h.root.p = H0.slice(); h.root.r = [0, -.85, 0]; tugPose(h, t, 15); face = t > WD.fucking2 - .1 && t < WD.fucking2 + .5 ? 'scream' : 'grin'; cop.root.visible = true; const G = [4.0, 0, -4.3];
    const u = clamp((t - T_HOOK) / (T_C1 - T_HOOK));
    if (t < T_HOOK) { const v = clamp((t - P[8]) / (T_HOOK - P[8])); cop.root.p = lerp3(CPS, G, v); cop.root.r = [0, Math.PI - .6, 0]; walkPose(cop, t, 14, .8); setFace(cop, 'squint'); }
    else if (u < 1) { cop.root.p = A3(G, [0, Math.abs(Math.sin(u * 24)) * .12, 0]); cop.root.r = [0, Math.PI - .6 + eio(u) * 6.283 * 5, 0]; pose_(cop, { sL: [-.5, 0, 1.4], sR: [-.5, 0, -1.4] }); cop.wob = .5; setFace(cop, 'scream'); copStrip(1 - u);
      if (cop.cap) { cop.cap.p = [0, cop.capY + Math.sin(u * Math.PI) * 1.4, 0]; cop.cap.r = [0, u * 9, 0]; } }
    else { cop.root.p = G; cop.root.r = [0, yawOf(G, [0.4, 3.8, 3.2]), 0]; copStrip(0); cover(cop, t); setFace(cop, 'wide'); }
    late.push(() => { const hn = lerp3(wp(h.armL.end), wp(h.armR.end), .5); if (t < T_HOOK) line(hn, A3(NBP, [-.1, 1.0, .15]), 10, .15, .01, t); else line(hn, u < 1 ? wp(cop.torso, [0, -.5, .5]) : A3(wp(cop.body), [0, 1.0, .2]), 8, .02, .02, t); line(hn, A3(YB.p, [0, R * .9, 0]), 3, .1, 0, t); }); }
  // after L8: cop in boxers + neighbor in undershirt, both cold
  if (i >= 9 && i <= 10) { cop.root.visible = true; const cp = [6.2, 0, .5]; cop.root.p = cp; cop.root.r = [0, yawOf(cp, [6.0, 4.5, 6.5]) + .3, 0]; copStrip(0); shiver(cop, t); setFace(cop, i === 10 ? 'wideup' : 'worry'); if (i === 10) cop.head.r = [-.5, 0, 0];
    NB.root.p = [8.0, 0, .3]; NB.root.r = [0, yawOf([8.0, 0, .3], [9.5, 5.5, 16]) - .4, 0]; shiver(NB, t + 1); setFace(NB, i === 10 ? 'wideup' : 'squint'); if (i === 10) NB.head.r = [-.5, 0, 0]; }
  // L9: night: pulls hand over hand at turbo speed, the ball grows
  if (i === 9) { const hp = [4.0, 0, -3.5]; h.root.p = hp; h.root.r = [0, yawOf(hp, [6.0, 4.5, 6.5]) - .9, 0]; pullPose(h, t, 30); pose_(h, { sL: [-1.4, 0, -.1] }); face = Math.sin(t * 30) > 0 ? 'squint' : 'grin'; h.head.r = [0, .4, 0];
    late.push(() => { const hn = wp(h.armR.end), hl = wp(h.armL.end); line(FAR, hl, 6, .3, .02, t); line(hl, hn, 1); line(hn, A3(YB.p, [0, R * 1.9, 0]), 4, .3, 0, t); }); }
  // L10: morning: the ball is bigger than the house, he stands on top still pulling
  if (i === 10) { const bc = YB.p; const top = [bc[0] + .4, bc[1] + R - .05, bc[2] + .6]; h.root.p = top; h.root.r = [0, yawOf(top, [9.5, 5.5, 16]) - .3, 0]; pullPose(h, t, 18); face = 'grin';
    late.push(() => { const hn = wp(h.armR.end), hl = wp(h.armL.end); line(A3(FAR, [0, 2, 0]), hl, 8, .6, .02, t); line(hl, hn, 1); }); }
  // L11: it rolls out onto the street and down the road, he log-runs on top, the cop gets flattened
  if (i === 11) { const bc = YB.p; NB.root.p = [8.2, 0, -.3]; NB.root.r = [0, yawOf([8.2, 0, -.3], [-9, 5, 3.5]), 0]; panic(NB, t); setFace(NB, 'scream'); NB.head.r = [-.2, 0, 0];
    const top = [bc[0], bc[1] + R - .05, bc[2]]; h.root.p = top; const rolling = t > T_ROLL; h.root.r = [0, rolling ? (t < T_TURN ? Math.PI : -Math.PI / 2) : yawOf(top, [-9, 5, 3.5]), 0];
    if (rolling) { runPose(h, t, 30); h.body.r = [-.15, 0, 0]; panic(h, t); h.lL.r = [Math.sin(t * 30) * 1.2, 0, 0]; h.lR.r = [-Math.sin(t * 30) * 1.2, 0, 0]; face = 'scream'; } else { pullPose(h, t, 18); face = 'grin'; }
    if (rolling && t < T_TURN + .4) burst(T_ROLL + .2, t, [BIGC[0], .6, -2.4], [.95, .93, .88], 0, 12, 3.0, 1.0);
    cop.root.visible = true; copStrip(0); const sq = bc[0] > COPR[0] - 2.2 && t > T_TURN;
    if (!sq) { cop.root.p = COPR.slice(); cop.root.r = [0, -Math.PI / 2 - .5, 0]; panic(cop, t); setFace(cop, 'scream'); cop.head.r = [-.3, 0, 0]; }
    else { cop.root.p = [COPR[0], .03, COPR[2] - 1.2]; cop.root.r = [-Math.PI / 2, 0, 0]; cop.root.s = [1.25, 1.25, .12]; setFace(cop, 'dizzy'); } }
  // L12: knits himself a new sweater at turbo speed on the lawn, then -> loop intro
  if (i === 12) { if (t < T_KN) { const hp = [2.0, 0, -4.3]; h.root.p = hp; h.root.r = [0, yawOf(hp, [4.4, 3.2, 2.6]), 0]; sitPose(h); knitPose(h, t); const u = clamp((t - P[12] - .15) / (T_KN - P[12] - .3));
      sweater(h, u, u > .7 ? (u - .7) / .3 : 0, u > .55 ? Math.min(1, (u - .55) / .3) : 0, RED, RED2); face = Math.sin(t * 20) > 0 ? 'squint' : 'grin';
      late.push(() => { const a = wp(h.armL.end), b = wp(h.armR.end); const c = lerp3(a, b, .5); segAt(NDL[0], A3(a, [0, -.1, -.1]), A3(c, [.15, .3, .25]), .035); segAt(NDL[1], A3(b, [0, -.1, -.1]), A3(c, [-.15, .3, .25]), .035);
        MINI.visible = true; MINI.p = A3(wp(h.body), [.35, .05, .55]); MINI.s = [.42, .42, .42].map(v => v * (1.1 - u * .7)); line(A3(MINI.p, [0, .2, 0]), c, 3, .08, .03, t, .04); zipFx(t, c, [1, 0, .3]); }); }
    else face = intro(t - T_END); }
  setFace(h, face); }
