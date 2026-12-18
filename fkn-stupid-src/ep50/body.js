// ===================== EP50 scene: THE INFLATABLE SANTA =====================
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
const BL = (c, p, s, o = {}) => new Node('ball', Object.assign({ c: hex(c), out: .012, spec: .35, rim: .1 }, o), p, s);
// ---------- places ----------
const HS = [2.4, 0, -4.4], NS = [6.6, 0, -4.4], H0 = [0.7, 0, -2.9], NBP = [8.0, 0, -3.4], HB = [-1.9, 0, -1.3], ROOFP = [8.3, 6.0, -9.5];
const CP = [3.0, 0, 0.6], SLAND = [3.0, 0, 1.35], RA_L = [1.5, 6.47, 0], LIFT = 6.0, FP = [1.5, 6.47 + LIFT + 5.0, -9.5];
const S0E = [2.9, 4.6, 9.4], S0T = [3.4, 1.9, -4.2]; const yawCam = (p, e = S0E) => yawOf(p, e);
const HOUSE = scene.children.find(n => n.p && Math.abs(n.p[0]) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3);
const BIG = 3.0;
// ---------- inflatable Santa ----------
function mkSanta() { const root = new Node(null, null, [0, 0, 0]); const sb = new Node(null, null, [0, 0, 0]); root.add(sb);
  for (const sx of [-.38, .38]) sb.add(BX('#1b1b20', [sx, .16, .12], [.42, .32, .62], null, { spec: .5 }));
  sb.add(BL('#d8302c', [0, .22, 0], [1.7, 1.9, 1.5])); sb.add(BL('#f4f1e8', [0, .62, .42], [1.05, 1.15, .62]));
  sb.add(new Node('cyl', { c: hex('#1b1b20'), out: .008, spec: .5 }, [0, 1.0, 0], [.87, .09, .77])); sb.add(BX('#ffd23a', [0, 1.0, .78], [.34, .26, .06], null, { spec: .8, em: .2 }));
  sb.add(BL('#f2c3a0', [0, 1.92, 0], [1.0, .95, .95])); sb.add(BL('#f4f1e8', [0, 1.72, .26], [1.08, .82, .72])); sb.add(BL('#f4f1e8', [0, 2.2, .4], [.62, .2, .22]));
  sb.add(BL('#e86a5a', [0, 2.28, .44], [.22, .22, .2])); for (const sx of [-.19, .19]) { sb.add(BX('#1b1b20', [sx, 2.52, .43], [.1, .14, .04], null, { out: 0 })); sb.add(BL('#f08aa8', [sx * 1.55, 2.27, .36], [.18, .12, .08], { out: 0 })); }
  const hat = new Node(null, null, [0, 2.74, 0], [1, 1, 1], [0, 0, -.28]); sb.add(hat); hat.add(new Node('cyl', { c: hex('#f4f1e8'), out: .01 }, [0, .03, 0], [.52, .09, .52])); hat.add(new Node('cone', { c: hex('#d8302c'), out: .012, spec: .3 }, [0, .08, 0], [.95, .95, .95]));
  const top = new Node(null, null, [0, 1.1, 0]); hat.add(top); top.add(BL('#f4f1e8', [0, -.12, 0], [.26, .26, .26]));
  const arm = sx => { const a = new Node(null, null, [sx * .78, 1.72, .05]); a.add(new Node('cyl', { c: hex('#d8302c'), out: .012, spec: .3 }, [0, -.42, 0], [.17, .62, .17])); a.add(BL('#f4f1e8', [0, -.92, 0], [.3, .24, .3])); a.add(BL('#3a3a44', [0, -1.12, 0], [.28, .28, .28])); sb.add(a); return a; };
  const al = arm(1), ar = arm(-1); scene.add(root); return { root, sb, al, ar, top, hat }; }
const HSA = mkSanta(), NSA = mkSanta();
function santa(S, p, k, t, wave = 1, seed = 0) { S.root.visible = true; S.root.p = p; S.root.s = [k, k, k]; S.root.r = [0, 0, 0]; S.sb.p = [0, 0, 0]; S.sb.s = [1, 1, 1]; S.sb.r = [Math.sin(t * 1.7 + seed) * .03, 0, Math.sin(t * 2.1 + seed) * .05];
  S.al.r = [0, 0, .35 + wave * (.5 + Math.sin(t * 5 + seed) * .45)]; S.ar.r = [0, 0, -.25 - Math.sin(t * 2 + seed) * .12]; S.hat.r = [0, 0, -.28 + Math.sin(t * 3 + seed) * .06]; }
const topOf = S => wp(S.top, [0, .02, 0]);
// ---------- pumps + hoses ----------
function mkPump() { const n = new Node(null, null, [0, 0, 0]); n.add(BX('#2a6ad0', [0, .08, 0], [.5, .16, .32])); n.add(BX('#e8c23a', [.05, .24, 0], [.36, .14, .28])); scene.add(n); return n; }
const PMP = mkPump(), NPMP = mkPump(); const PH = [], NPH = [];
for (let k = 0; k < 2; k++) { const a = BX('#1b1b20', [0, 0, 0], [.06, .06, 1]); scene.add(a); PH.push(a); const b = BX('#1b1b20', [0, 0, 0], [.06, .06, 1]); scene.add(b); NPH.push(b); }
const PMP_P = [1.25, 0, -3.5], NPMP_P = [7.75, 0, -3.15];
function pumpHose(segs, pp, sp) { const a = A3(pp, [0, .1, 0]), b = A3(sp, [0, .05, .6]); const m = [lerp(a[0], b[0], .5), .05, lerp(a[2], b[2], .5) + .3]; segAt(segs[0], a, m, .06); segAt(segs[1], m, b, .06); }
// ---------- leaf blower on the hero ----------
const BLP = new Node(null, null, [0, 1.25, -.42]); hero.body.add(BLP); BLP.add(BX('#e05a24', [0, 0, 0], [.6, .7, .36])); BLP.add(BX('#2a2a30', [0, -.1, -.2], [.44, .44, .1])); BLP.add(cyl('#9aa0a8', [.22, .3, 0], [.05, .08, .05], { spec: .7 }));
const TUBE = BX('#e05a24', [0, 0, 0], [.16, .16, 1.3]); scene.add(TUBE); const TCORD = BX('#2a2a30', [0, 0, 0], [.07, .07, 1]); scene.add(TCORD);
const tubeAim = (h) => { const hand = wp(h.armR.end); const yaw = h.root.r[1] + .25; const d = [Math.sin(yaw), -.12, Math.cos(yaw)]; const tip = A3(hand, [d[0] * 1.2, d[1] * 1.2, d[2] * 1.2]); segAt(TUBE, A3(hand, [-d[0] * .2, -d[1] * .2, -d[2] * .2]), tip, .17); segAt(TCORD, wp(BLP, [.2, -.2, 0]), hand, .07); return { tip, d }; };
// ---------- level line + gap marker (L1) ----------
const LVL = BX('#ffd23a', [0, 0, 0], [1, .05, .05], null, { em: .6, out: 0 }); scene.add(LVL); const GAP = BX('#ff4030', [0, 0, 0], [.09, 1, .09], null, { em: .6, out: 0 }); scene.add(GAP);
// ---------- rope ----------
const ROPE = []; for (let k = 0; k < 8; k++) { const n = BX('#c9a560', [0, 0, 0], [.07, .07, 1], null, { out: .006 }); scene.add(n); ROPE.push(n); }
const KNOT = BX('#c9a560', [0, 0, 0], [.3, .2, .3]); scene.add(KNOT);
function rope(a, b, sag = 0, wig = 0, t = 0) { const q = []; for (let k = 0; k <= 8; k++) { const u = k / 8; const p = lerp3(a, b, u); p[1] -= Math.sin(u * Math.PI) * sag; p[0] += Math.sin(u * Math.PI) * Math.sin(t * 6 + u * 5) * wig; q.push(p); } for (let k = 0; k < 8; k++) segAt(ROPE[k], q[k], q[k + 1], .08); return q; }
const ropePt = (a, b, u, sag = 0) => { const p = lerp3(a, b, u); p[1] -= Math.sin(u * Math.PI) * sag; return p; };
// ---------- pigeon ----------
const PIG = new Node(null, null, [0, 0, 0]); PIG.add(BL('#8a8f9a', [0, 0, 0], [.42, .34, .62])); PIG.add(BL('#6a7f8a', [0, .24, .2], [.26, .26, .26])); PIG.add(BX('#e8a43a', [0, .34, .36], [.06, .05, .12], null, { out: 0 }));
for (const sx of [-.07, .07]) PIG.add(BX('#1b1b20', [sx, .4, .3], [.04, .05, .03], null, { out: 0 })); PIG.add(BX('#5a5f6a', [0, .12, -.36], [.22, .05, .2], null, { out: 0 }));
const PW = [-1, 1].map(sx => { const w = new Node(null, null, [sx * .18, .2, 0]); w.add(BX('#7a7f8a', [sx * .25, 0, 0], [.5, .05, .32], null, { out: .006 })); PIG.add(w); return w; }); scene.add(PIG); PIG.s = [1.3, 1.3, 1.3];
// ---------- flat rug Santa ----------
const RUG = new Node(null, null, [0, 0, 0]); RUG.add(BX('#d8302c', [0, 0, 0], [1.7, .06, 2.2], null, { out: .006 })); RUG.add(BX('#f4f1e8', [0, .02, .55], [1.1, .06, .7], null, { out: 0 })); RUG.add(BX('#f2c3a0', [0, .03, 1.0], [.7, .06, .4], null, { out: 0 })); RUG.add(BX('#d8302c', [.2, .02, 1.45], [.5, .06, .5], null, { out: 0 })); scene.add(RUG);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const MUG = new Node(null, null, [0, -.12, .1]); MUG.add(cyl('#f4f1e8', [0, 0, 0], [.18, .1, .18], { out: .01 })); MUG.add(cyl('#4a2a18', [0, .095, 0], [.15, .01, .15], { out: 0 })); NB.armR.end.add(MUG);
const PEOPLE = [hero, cop, NB];
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const point = (h, t) => { pose_(h, { sR: [-2.2, 0, -.2], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const blowPose = (h, t) => { pose_(h, { sR: [-1.25, 0, -.15], eR: [-.2, 0, 0], sL: [-1.1, 0, .35], eL: [-.9, 0, 0] }); h.body.r = [.12, 0, Math.sin(t * 40) * .03]; h.body.p = [0, Math.abs(Math.sin(t * 40)) * .03, 0]; };
const pumpPose = (m, t, sp = 9) => { const s = Math.sin(t * sp); m.lR.r = [-.9 - .5 * Math.max(0, s), 0, .1]; m.lR.k = 1.0 + .6 * Math.max(0, s); m.body.p = [0, .12 * Math.max(0, s), 0]; pose_(m, { sL: [-.5, 0, .9], sR: [-.5, 0, -.9], eL: [-.8, 0, 0], eR: [-.8, 0, 0] }); m.wob = .3; };
const hang = (h, t) => { pose_(h, { sR: [-2.95, 0, -.15], eR: [0, 0, 0], sL: [-1.6 + Math.sin(t * 14) * .7, 0, 1.2], eL: [-.4, 0, 0] }); h.lL.r = [Math.sin(t * 13) * .7, 0, -.15]; h.lR.r = [-Math.sin(t * 13) * .7, 0, .15]; h.wob = .55; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const nbIdle = t => { NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, yawOf(NBP, S0E) - .5, 0]; MUG.visible = true; proud(NB); pose_(NB, { sR: [-1.2 + Math.sin(t * 1.5) * .3, 0, .1], eR: [-1.4, 0, 0] }); setFace(NB, Math.sin(t * 1.5) > .6 ? 'closed' : 'grin'); };
const nbRoof = t => { NB.root.visible = true; NB.root.p = ROOFP.slice(); NB.root.r = [0, -.35, 0]; sitPose(NB); NB.lL.r = [-1.3, 0, -.3]; NB.lR.r = [-1.3, 0, .3]; MUG.visible = true; pose_(NB, { sR: [-1.3 + Math.sin(t * 1.5) * .2, 0, .1], eR: [-1.4, 0, 0], sL: [-.2, 0, .5] }); setFace(NB, 'half'); };
// ---------- timing ----------
const T_MEAS = WD.fucking1 - .9, T_RAGE1 = WD.fucking1 - .05;
const T_P0 = P[2] + .35, T_P1 = pend(2) - .2, T_N0 = P[3] + .3, T_N1 = pend(3) - .25;
const T_BZ = P[4] + .4, T_BON = WD.blower + .1, T_BIG = WD.house5 + .2;
const T_WIND = WD.belly - .1, T_BUMP = WD.bumped + .05, T_ROOF = T_BUMP + 1.1;
const T_ARR = WD.complain - .15;
const T_HOP = WD.sat - .35, T_LAND = WD.sat + .3;
const T_UP = WD.started - .1, T_GRAB = WD.fucking2 - .1;
const T_TAUT = WD.tied - .1;
const T_PIGL = WD.top11 + .1, T_PECK = WD.peck + .05;
const T_POP = WD.fucking3 - .05;
const T_FALL = P[13] + .05, T_BOOM = WD.down13 + .1, T_RUG = T_BOOM + .6, T_COPUP = WD.spot13 - .3, T_SW = NEND - .05;
const nightF = t => 0;
const stepG = (t, t0, t1, n) => { const u = clamp((t - t0) / (t1 - t0)) * n; const f = Math.floor(u); return (Math.min(n, f) + (f < n ? eback(clamp((u - f) / .35)) : 0)) / n; };
const hsK = t => { const i = ph(t); if (i <= 1) return .9; if (i === 2) return lerp(.9, 1.2, stepG(t, T_P0, T_P1, 3)); if (i === 3) return 1.2; if (i === 4) return lerp(1.2, 2.0, eio(clamp((t - T_BON) / (pend(4) - T_BON)))); if (i === 5) return lerp(2.0, BIG, eio(clamp((t - P[5]) / (T_BIG - P[5])))); return BIG; };
const nsK = t => { const i = ph(t); if (i <= 2) return 1.0; if (i === 3) return lerp(1.0, 1.5, stepG(t, T_N0, T_N1, 3)); return 1.5; };
// ---------- loop intro: two Santas, the neighbor's a bit taller; hero squints at it ----------
function intro(t) { const h = hero; h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) + .55, 0]; proud(h); h.head.r = [.05, .45 + Math.sin(t * 2) * .05, 0]; h.body.r = [0, 0, Math.sin(t * 3) * .04];
  santa(HSA, HS.slice(), .9, t, .4, 0); santa(NSA, NS.slice(), 1.0, t, 1, 2); nbIdle(t); PMP.visible = true; PMP.p = PMP_P.slice(); pumpHose(PH, PMP_P, HS);
  let f = 'neutral'; if (t > WD.santa0 - .4) f = 'squint'; if (t > -1.4 && t < -.2) f = 'half'; return f; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; MUG.visible = false; BLP.visible = false; TUBE.visible = false; TCORD.visible = false;
  [HSA, NSA].forEach(S => S.root.visible = false); PMP.visible = false; NPMP.visible = false; PMP.s = [1, 1, 1]; NPMP.s = [1, 1, 1]; PH.concat(NPH).forEach(n => n.visible = false); LVL.visible = false; GAP.visible = false; ROPE.forEach(n => n.visible = false); KNOT.visible = false;
  PIG.visible = false; RUG.visible = false; HOUSE.p = [0, 0, -9.5]; FAIRY.forEach(f => { if (Math.abs(f.p[2] + 6.86) < .01) f.visible = true; }); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const lift = t => { const i = ph(t); if (i < 10 || i > 13) return 0; if (i === 10) return LIFT * eio(clamp((t - T_TAUT) / (pend(10) - T_TAUT))); if (i === 13) { const u = clamp((t - T_FALL) / (T_BOOM - T_FALL)); return LIFT * (1 - u * u); } return LIFT; };
const floatP = t => { const i = ph(t); const bob = [Math.sin(t * 1.3) * .4, Math.sin(t * 2.0) * .3, Math.cos(t * 1.1) * .3];
  if (i === 9) { const u = eio(clamp((t - T_UP) / (pend(9) - T_UP))); return A3([SLAND[0], u * 7, lerp(SLAND[2], -3.0, u)], bob.map(v => v * u)); }
  if (i === 10) { const u = eio(clamp((t - P[10]) / (pend(10) - P[10]))); return A3(lerp3([SLAND[0], 7, -3.0], FP, u), bob); } return A3(FP, bob); };
const ANC = () => A3(HOUSE.p, RA_L);
const fairyOff = () => FAIRY.forEach(f => { if (Math.abs(f.p[2] + 6.86) < .01) f.visible = false; });
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; nbIdle(t); const hk = hsK(t), nk = nsK(t);
  if (i >= 1 && i <= 5) { santa(HSA, HS.slice(), hk, t, i >= 4 ? .2 : .4, 0); santa(NSA, NS.slice(), nk, t, 1, 2); PMP.visible = true; PMP.p = PMP_P.slice(); pumpHose(PH, PMP_P, HS); NPMP.visible = i >= 3; NPMP.p = NPMP_P.slice(); if (i >= 3) pumpHose(NPH, NPMP_P, NS); }
  if (i === 0) face = intro(t);
  // L1: he stands on tiptoe, a level line from his Santa's hat to the neighbor's shows the gap; FUCKING -> rage hop
  if (i === 1) { const hp = [0.9, 0, -3.1]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .7, 0];
    const tH = topOf(HSA), tN = topOf(NSA); const u = clamp((t - P[1] - .2) / .5); if (u > 0) { LVL.visible = true; const x1 = lerp(tH[0], tN[0] + .4, u); LVL.p = [(tH[0] - .3 + x1) / 2, tH[1], tN[2] + .3]; LVL.s = [x1 - tH[0] + .3, .05, .05]; }
    if (t > T_MEAS) { GAP.visible = true; const g = eback(clamp((t - T_MEAS) / .3)); GAP.p = [tN[0] + .45, (tH[1] + tN[1]) / 2, tN[2] + .3]; GAP.s = [.09, Math.max(.01, (tN[1] - tH[1]) * g), .09]; }
    if (t < T_RAGE1) { point(h, t); h.body.p = [0, .15, 0]; h.lL.r = h.lR.r = [.15, 0, 0]; h.head.r = [-.3, .5, 0]; face = 'squint'; }
    else { h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 12)) * .55, 0]); h.root.r = [0, yawCam(hp) + .3, 0]; rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2: stomps the foot pump, his Santa boings bigger (3 pumps)
  if (i === 2) { const hp = A3(PMP_P, [-.55, 0, .25]); h.root.p = hp; h.root.r = [0, yawCam(hp) + .35, 0]; if (t > T_P0) { pumpPose(h, t - T_P0, 11); face = Math.sin((t - T_P0) * 11) > 0 ? 'grin' : 'squint'; PMP.s = [1, 1 - .3 * Math.max(0, Math.sin((t - T_P0) * 11)), 1]; } else { proud(h); face = 'squint'; } h.head.r = [-.2, .3, 0]; }
  // L3: the neighbor zips to his own pump and pumps back; his Santa boings taller
  if (i === 3) { const hp = [0.9, 0, -3.1]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .8, 0]; proud(h); h.head.r = [-.25, .3, 0]; face = t > T_N0 + .3 ? 'worry' : 'grin';
    const np = A3(NPMP_P, [.55, 0, .2]); if (t < T_N0) { const u = clamp((t - P[3]) / (T_N0 - P[3])); const p = zipTo(NB, NBP, np, u, 80); zipFx(t, p, sub(np, NBP)); MUG.visible = false; setFace(NB, 'squint'); }
    else { NB.root.p = np; NB.root.r = [0, yawOf(np, S0E) - .6, 0]; pumpPose(NB, t - T_N0, 12); MUG.visible = false; setFace(NB, Math.sin((t - T_N0) * 12) > 0 ? 'grin' : 'squint'); NPMP.s = [1, 1 - .3 * Math.max(0, Math.sin((t - T_N0) * 12)), 1]; } }
  // L4+: the hero with the backpack leaf blower at the gate, blasting his Santa
  if (i >= 4 && i <= 8) { BLP.visible = true; }
  if (i === 4) { const A = [0.9, 0, -3.1]; if (t < T_BZ) { const u = clamp((t - P[4]) / (T_BZ - P[4])); const p = zipTo(h, A, HB, u, 80); zipFx(t, p, sub(HB, A)); face = 'squint'; BLP.visible = u > .5; }
    else { h.root.p = HB.slice(); h.root.r = [0, yawOf(HB, HS) - .25, 0]; blowPose(h, t); face = t > T_BON ? (Math.sin(t * 16) > 0 ? 'grin' : 'squint') : 'grin'; const on = t > T_BON - .3;
      late.push(() => { const a = tubeAim(h); if (on) stream(t, a.tip, sub(A3(HS, [0, .8, 1.6]), a.tip), 3.2, 0, 22, .45, 2.2, .6); }); }
    NB.root.p = A3(NPMP_P, [.55, 0, .2]); NB.root.r = [0, yawOf(NB.root.p, HS), 0]; proud(NB); setFace(NB, t > T_BON + .3 ? 'wide' : 'squint'); MUG.visible = false; }
  if (i === 5) { h.root.p = HB.slice(); h.root.r = [0, yawOf(HB, HS) - .25, 0]; blowPose(h, t); face = Math.sin(t * 14) > 0 ? 'grin' : 'wide'; late.push(() => { const a = tubeAim(h); stream(t, a.tip, sub(A3(HS, [-.5, 1.2, 2.0]), a.tip), 3.0, 0, 22, .5, 2.4, .6); });
    NB.root.p = A3(NPMP_P, [.55, 0, .2]); NB.root.r = [0, yawOf(NB.root.p, S0E) - .3, 0]; panic(NB, t); NB.head.r = [-.5, 0, 0]; setFace(NB, 'wideup'); MUG.visible = false; }
  // L6-L8: giant Santa; L6 its belly lurches right and bumps the neighbor onto his own roof; neighbor's Santa squashed
  if (i >= 6 && i <= 8) { const S = HSA; let p = HS.slice(); if (i === 6) { const w = clamp((t - T_WIND) / (T_BUMP - T_WIND)), b = clamp((t - T_BUMP) / .25), r = clamp((t - T_BUMP - .25) / .8);
      const dx = t < T_BUMP ? -1.0 * Math.sin(w * Math.PI / 2) : (t < T_BUMP + .25 ? lerp(-1.0, 1.9, eio(b)) : lerp(1.9, 0, eio(r)) + Math.sin(r * 12) * .25 * (1 - r)); p = A3(HS, [dx, 0, 0]); }
    if (i === 8) { const u = clamp((t - T_HOP) / (T_LAND - T_HOP)); p = t < T_HOP ? HS.slice() : arc(HS, SLAND, eio(u), 5.0); }
    santa(S, p, BIG, t, .25, 0); if (i === 6 && t > T_BUMP - .05 && t < T_BUMP + .3) S.sb.s = [1.12, .9, 1.0];
    if (i === 8 && t > T_HOP - .3 && t < T_HOP) S.sb.s = [1.1, .85, 1.1]; if (i === 8 && t >= T_LAND) { const d = t - T_LAND; const w_ = Math.exp(-d * 5) * Math.cos(d * 20); S.sb.s = [1 + .18 * w_, 1 - .2 * w_, 1 + .18 * w_]; }
    if (i === 8 && t > T_HOP && t < T_LAND) S.sb.s = [.92, 1.12, .92];
    const sq = i > 6 || t > T_BUMP + .1; santa(NSA, NS.slice(), 1.5, t, sq ? 0 : 1, 2); if (sq) { const d = i > 6 ? 5 : t - T_BUMP - .1; NSA.root.s = [1.5 * (1.5 - .2 * Math.exp(-d * 6)), 1.5 * .14, 1.5 * 1.4]; NSA.root.p = A3(NS, [.3, 0, 0]); }
    h.root.p = HB.slice(); h.root.r = [0, yawOf(HB, HS) - .25, 0]; blowPose(h, t); late.push(() => tubeAim(h));
    if (i === 6) { face = t > T_BUMP ? 'wide' : 'grin'; const fl = clamp((t - T_BUMP) / (T_ROOF - T_BUMP));
      if (fl <= 0) { NB.root.p = A3(NPMP_P, [.55, 0, .2]); NB.root.r = [0, yawOf(NB.root.p, S0E) - .3, 0]; panic(NB, t); setFace(NB, 'wideup'); MUG.visible = false; }
      else if (fl < 1) { NB.root.p = arc(A3(NPMP_P, [.55, 0, .2]), ROOFP, eio(fl), 4.5); NB.root.r = [-fl * 6.283, -.35, 0]; pose_(NB, { sL: [-2.6, 0, .9], sR: [-2.6, 0, -.9] }); NB.wob = .6; setFace(NB, 'scream'); MUG.visible = false; }
      else { nbRoof(t); MUG.visible = t > T_ROOF + .5; if (t < T_ROOF + .2) NB.root.s = [1.1, .85, 1.1]; } } else nbRoof(t); }
  // L7: the cop sprints in along the sidewalk, stops, TWEET, points at the giant Santa
  if (i === 7) { face = 'wide'; cop.root.visible = true; const A = [-16, 0, CP[2]], G = CP.slice();
    if (t < T_ARR) { const u = clamp((t - P[7]) / (T_ARR - P[7])); const p = zipTo(cop, A, G, u, 90); zipFx(t, p, [1, 0, 0]); setFace(cop, 'squint'); }
    else { cop.root.p = G; cop.root.r = [0, yawOf(G, S0E) + .9, 0]; pose_(cop, { sR: [-2.3, 0, -.3], eR: [0, 0, 0], sL: [-1.5, 0, .2], eL: [-1.6, 0, 0] }); setFace(cop, Math.sin(t * 18) > 0 ? 'scream' : 'squint'); cop.head.r = [-.35, 0, 0]; cop.body.p = [0, Math.abs(Math.sin(t * 10)) * .12, 0]; cop.wob = .35; } }
  // L8: Santa hops over the fence and sits on him: only his kicking legs stick out
  if (i === 8) { face = t > T_LAND ? 'grin' : 'wide'; cop.root.visible = true;
    if (t < T_LAND - .05) { cop.root.p = CP.slice(); cop.root.r = [0, yawOf(CP, HS) + .3, 0]; cop.head.r = [-.6, 0, 0]; panic(cop, t); setFace(cop, 'wideup'); }
    else { cop.root.p = [SLAND[0] + .2, .12, SLAND[2] + 2.55]; cop.root.r = [-Math.PI / 2, 0, 0]; cop.lL.r = [Math.sin(t * 22) * .6, 0, -.2]; cop.lR.r = [-Math.sin(t * 22) * .6, 0, .2]; cop.wob = .5; } }
  // L9-L12: the Santa floats; flat cop on the road; neighbor stays on his roof
  if (i >= 9 && i <= 12) { if (i < 12 || t < T_POP) santa(HSA, floatP(t), BIG, t, .25, 0); nbRoof(t); cop.root.visible = true; cop.root.p = [SLAND[0] + .2, .03, SLAND[2] + 2.55]; cop.root.r = [-Math.PI / 2, 0, 0]; cop.root.s = [1.25, 1.25, .12]; setFace(cop, 'dizzy'); }
  if (i === 9) { const sb = HSA.root.p; const a = A3(sb, [0, .3, 0]), b = ANC(); KNOT.visible = true; KNOT.p = b; const sag = lerp(1.5, .3, clamp((t - T_UP) / 1.5));
    late.push(() => rope(a, b, sag, .15, t)); const gp = ropePt(a, b, .62, sag);
    if (t < T_GRAB) { const hp = [1.8, 0, -1.6]; h.root.p = hp; h.root.r = [0, yawCam(hp), 0]; h.head.r = [-.6, 0, 0]; panic(h, t); face = 'wideup'; }
    else { h.root.p = A3(gp, [0, -2.95, 0]); if (h.root.p[1] < 0) h.root.p[1] = 0; h.root.r = [0, yawCam(gp) - .2, 0]; hang(h, t); face = 'scream'; }
    if (t < T_UP + .25) HSA.sb.s = [1.05, .95, 1.05]; }
  // L10: the rope goes taut: the house lifts off its spot, the hero dangling in between
  if (i === 10) { const lf = lift(t); HOUSE.p = [0, lf, -9.5]; if (lf > .01) fairyOff();
    const a = A3(HSA.root.p, [0, .3, 0]), b = ANC(); KNOT.visible = true; KNOT.p = b; const sag = t < T_TAUT ? .4 : .05; late.push(() => rope(a, b, sag, t < T_TAUT ? .1 : .02, t));
    const gp = ropePt(a, b, .62, sag); h.root.p = A3(gp, [0, -2.95, 0]); h.root.r = [0, yawCam(gp, [7.5, 5, 14]) - .2, 0]; hang(h, t); face = t > T_TAUT + .3 ? 'wide' : 'scream';
    if (lf > .05) burst(T_TAUT, t, [0, .2, -7.2], [.55, .62, .3], 0, 14, 3.0, .8); }
  if (i === 11 || i === 12) { HOUSE.p = [0, lift(t), -9.5]; fairyOff(); }
  // L11: a pigeon flies in and lands on the hat's pompom; one little peck
  if (i === 11) { const a = A3(HSA.root.p, [0, .3, 0]), b = ANC(); KNOT.visible = true; KNOT.p = b; late.push(() => rope(a, b, .05, .02, t)); const gp = ropePt(a, b, .62, .05); h.root.p = A3(gp, [0, -2.95, 0]); h.root.r = [0, yawCam(gp, [7.5, 5, 14]) - .2, 0]; hang(h, t); h.wob = .3; face = 'half';
    late.push(() => { const tp = topOf(HSA); PIG.visible = true; const u = clamp((t - P[11]) / (T_PIGL - P[11]));
      if (u < 1) { PIG.p = arc(A3(tp, [9, 2, 4]), A3(tp, [0, .25, 0]), eio(u), 1.5); PIG.r = [0, yawOf(A3(tp, [9, 2, 4]), tp), 0]; PW.forEach((w, k) => w.r = [0, 0, (k ? -1 : 1) * Math.sin(t * 40) * .9]); }
      else { PIG.p = A3(tp, [0, .25, 0]); const pk = clamp((t - T_PECK) / .25); PIG.r = [Math.sin(pk * Math.PI) * .9, -2.2 + Math.sin(t * 2) * .2, 0]; PW.forEach((w, k) => w.r = [0, 0, (k ? -1 : 1) * 1.2]); } }); }
  // L12: PFFFT: the Santa shoots around the sky deflating; rope snaps; house + hero hang in the air for a beat
  if (i === 12) { h.root.p = A3(ropePt(A3(FP, [0, .3, 0]), ANC(), .62, .05), [0, -2.95, 0]); h.root.r = [0, yawCam(h.root.p, [9, 12, 18]), 0]; face = t > T_POP ? 'wide' : 'half';
    if (t < T_POP) { const a = A3(HSA.root.p, [0, .3, 0]), b = ANC(); KNOT.visible = true; KNOT.p = b; late.push(() => rope(a, b, .05, .02, t)); hang(h, t); h.wob = .3;
      late.push(() => { const tp = topOf(HSA); PIG.visible = true; PIG.p = A3(tp, [0, .25, 0]); PIG.r = [0, -2.2, 0]; PW.forEach((w, k) => w.r = [0, 0, (k ? -1 : 1) * 1.2]); }); }
    else { const d = t - T_POP; const u = clamp(d / (pend(12) - T_POP)); const k = lerp(BIG, .45, u); const am = clamp((d - .25) / .6); const p = A3(FP, [Math.sin(d * 7) * 7 * am, d * 3 * am + Math.sin(d * 11) * 2.5 * am, (Math.cos(d * 9) * 5 + 2) * am]);
      santa(HSA, p, k, t, 0, 0); HSA.root.r = [d * 9 * am + Math.sin(d * 40) * .15 * (1 - am), d * 13 * am, d * 7 * am + Math.sin(d * 33) * .15 * (1 - am)]; HSA.sb.s = [1 - .25 * u, 1 - .3 * u, 1 - .25 * u]; late.push(() => { const tp = wp(HSA.root, [0, 0, 0]); const dd = norm([Math.cos(d * 7), -1, -Math.sin(d * 9)]); stream(t, tp, dd, 4 * k, 0, 24, .6 * k, 3.0, .7); });
      pose_(h, { sR: [-2.95, 0, -.15], eR: [0, 0, 0], sL: [-2.3, 0, 1.1] }); h.lL.r = [-.3, 0, -.3]; h.lR.r = [.3, 0, .3]; h.wob = .2; KNOT.visible = true; KNOT.p = ANC(); late.push(() => segAt(ROPE[0], A3(wp(h.armR.end), [0, .3, 0]), A3(wp(h.armR.end), [.3, -1.6, .2]), .08));
      late.push(() => { const tp = A3(FP, [0, 12, 0]); PIG.visible = true; PIG.p = A3(tp, [Math.sin(t * 3) * .8, -1 + d * 1.5, 0]); PIG.r = [0, -2.2, 0]; PW.forEach((w, k2) => w.r = [0, 0, (k2 ? -1 : 1) * Math.sin(t * 40) * .9]); }); } }
  // L13: house drops back down BOOM; the hero thuds onto the lawn; the flat Santa flutters down onto him; the flat cop peels up and zooms off
  if (i === 13) { const lf = lift(t); HOUSE.p = [0, lf, -9.5]; if (lf > .01) fairyOff(); nbRoof(t); if (t > T_BOOM) { NB.root.p = A3(ROOFP, [0, Math.abs(Math.sin((t - T_BOOM) * 14)) * .3 * Math.exp(-(t - T_BOOM) * 3), 0]); setFace(NB, 'wide'); }
    const top = A3(ropePt(A3(FP, [0, .3, 0]), A3([0, LIFT, -9.5], RA_L), .62, .05), [0, -2.95, 0]); const LP = [0.9, 0, -2.4]; const u = clamp((t - T_FALL) / (T_BOOM - T_FALL + .05));
    if (u < 1) { h.root.p = lerp3(top, LP, u); h.root.p[1] = lerp(top[1], 0, u * u); h.root.r = [0, yawCam(LP, [5.5, 4.2, 9.5]), 0]; panic(h, t); face = 'scream'; }
    else { const d = t - T_BOOM; h.root.p = LP; h.root.r = [0, yawCam(LP, [5.5, 4.2, 9.5]), 0]; sitPose(h); pose_(h, { sL: [-.2, 0, 1.2], sR: [-.2, 0, -1.2] }); h.wob = .3; face = 'dizzy'; if (d < .2) h.root.s = [1.2, .7, 1.2]; }
    if (t > T_BOOM) burst(T_BOOM, t, [0, .3, -6.8], [.6, .5, .38], 0, 16, 4.5, 1.2);
    if (t > T_BOOM - .8) { RUG.visible = true; const r = clamp((t - (T_BOOM - .8)) / (T_RUG - T_BOOM + .8)); const hp = A3(LP, [1.3, .03, 1.0]); RUG.p = lerp3(A3(LP, [-1.5, 9, 0]), hp, eio(r)); RUG.p[0] += Math.sin(r * 9) * 1.2 * (1 - r); RUG.r = [Math.sin(r * 8) * .5 * (1 - r), .4 + .3 * r, Math.sin(r * 7) * .6 * (1 - r)]; RUG.s = [1.1, 1, 1.1]; }
    cop.root.visible = true; const cp = [SLAND[0] + .2, .03, SLAND[2] + 2.55];
    if (t < T_COPUP) { cop.root.p = cp; cop.root.r = [-Math.PI / 2, 0, 0]; cop.root.s = [1.25, 1.25, .12]; setFace(cop, 'dizzy'); }
    else if (t < T_COPUP + .35) { const v = eback(clamp((t - T_COPUP) / .35)); cop.root.p = [cp[0], 0, cp[2] - 2.3 * v]; cop.root.r = [-Math.PI / 2 * (1 - v), 0, 0]; cop.root.s = [lerp(1.25, 1, v), lerp(1.25, 1, v), lerp(.12, 1, v)]; setFace(cop, 'wide'); }
    else { const u2 = clamp((t - T_COPUP - .35) / .6); const p = zipTo(cop, [cp[0], 0, cp[2] - 2.3], [26, 0, cp[2] - 2.3], u2, 90); zipFx(t, p, [1, 0, 0]); setFace(cop, 'scream'); } }
  if (i === 14) face = intro(t - T_END);
  setFace(h, face); }
