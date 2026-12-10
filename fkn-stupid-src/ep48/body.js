// ===================== EP48 scene: THE SPRINKLER =====================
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
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.08]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
// ---------- places ----------
const SPG = [2.3, .55, -6.93], SP0 = [1.7, 0, -4.5], DS = [-1.0, 0, -4.0], H0 = [0.3, 0, -2.9], NBP = [7.5, 0, -6.3], CP = [0.6, 0, -3.1], HOV = [0.3, 4.6, -4.5], SPIG = [2.75, 0, -6.35];
const S0E = [3.0, 5.6, 5.6]; const yawCam = (p, e = S0E) => yawOf(p, e);
// spigot with a turnable handle
const SPN = new Node(null, null, SPG); SPN.add(cyl('#9aa0a8', [0, 0, .08], [.06, .1, .06], { spec: .7 }, [Math.PI / 2, 0, 0])); SPN.add(cyl('#9aa0a8', [0, -.08, .16], [.05, .08, .05], { spec: .7 })); scene.add(SPN);
const HND = new Node(null, null, [0, .12, .1]); SPN.add(HND); HND.add(cyl('#d8483c', [0, 0, 0], [.16, .03, .16], { out: .01 })); HND.add(B('#d8483c', [0, .03, 0], [.3, .05, .06], { out: .01 }));
// ---------- lawn decals: wet circle + the dry spot ----------
const WET = cyl('#2f6a2c', [SP0[0], .012, SP0[2]], [5.6, .006, 5.6], { a: .45, out: 0, noShadow: 1 }); scene.add(WET);
const DRY = new Node(null, null, DS.slice()); scene.add(DRY); DRY.add(cyl('#b08a4e', [0, .025, 0], [1.3, .01, 1.3], { out: 0 })); DRY.add(cyl('#9a7440', [.15, .03, -.1], [.7, .01, .55], { out: 0 }));
for (let k = 0; k < 7; k++) { const a = k * .9; DRY.add(BX('#c9a560', [Math.cos(a) * .38, .08, Math.sin(a) * .38], [.03, .14, .03], [0, 0, .5 * (hsh(k, 2) - .5)], { out: 0 })); }
// island column (lake scenes)
const ISL = cyl('#7a5a36', [0, 0, 0], [1.3, 1, 1.3], { out: .01 }); scene.add(ISL);
// cactus that pops up on the dry spot
const CAC = new Node(null, null, [0, 0, 0]); CAC.add(cyl('#3f8a3a', [0, .3, 0], [.16, .3, .16], { out: .012 })); CAC.add(B('#3f8a3a', [.13, .32, 0], [.18, .08, .08], { out: .01 })); CAC.add(B('#3f8a3a', [.2, .42, 0], [.08, .2, .08], { out: .01 })); CAC.add(B('#3f8a3a', [-.12, .4, 0], [.16, .08, .08], { out: .01 })); CAC.add(B('#3f8a3a', [-.18, .5, 0], [.08, .18, .08], { out: .01 })); CAC.add(B('#ff6fa8', [0, .62, 0], [.1, .06, .1], { out: .008 })); scene.add(CAC);
const cactus = (base, s) => { CAC.visible = s > .01; CAC.p = base; CAC.s = [s * 1.5, s * 1.5, s * 1.5]; };
// tumbleweed
const TW = new Node(null, null, [0, 0, 0]); TW.add(new Node('ball', { c: hex('#a8844e'), a: .85, out: .01 }, [0, -.25, 0], [.5, .5, .5])); for (let k = 0; k < 6; k++) TW.add(BX('#7a5a30', [0, 0, 0], [.04, .04, .6], [k * .5, k * 1.1, 0], { out: 0 })); scene.add(TW);
// ---------- the sprinkler ----------
const SPK = new Node(null, null, SP0.slice()); scene.add(SPK);
SPK.add(cyl('#2f6a35', [0, .03, 0], [.42, .03, .42], { out: .01 })); SPK.add(cyl('#9aa0a8', [0, .2, 0], [.06, .17, .06], { spec: .7 }));
const SH = new Node(null, null, [0, .4, 0]); SPK.add(SH); SH.add(cyl('#e8c23a', [0, 0, 0], [.16, .07, .16], { out: .01, spec: .4 }));
SH.add(BX('#e8c23a', [.17, .07, 0], [.3, .07, .07], [0, 0, .45])); SH.add(BX('#d8483c', [.33, .15, 0], [.06, .1, .12], [0, 0, .45])); SH.add(BX('#9aa0a8', [-.12, .1, 0], [.04, .2, .04], [0, 0, -.3], { spec: .7 }));
const SCL = 1.7; SPK.s = [SCL, SCL, SCL];
const HAT2 = new Node(null, null, [0, 0, 0]); HAT2.add(new Node('cyl', { c: hex('#2a2a30'), out: 0, spec: .2, rim: .12 }, [0, 0, 0], [.4, .035, .4])); HAT2.add(new Node('cyl', { c: hex('#2a2a30'), out: 0, spec: .2, rim: .12 }, [0, .2, 0], [.22, .2, .22])); HAT2.add(new Node('cyl', { c: hex('#d8302c'), out: 0 }, [0, .06, 0], [.226, .045, .226])); scene.add(HAT2);
const tipOf = () => wp(SH, [.36, .17, 0]);
// ---------- hose ----------
const HN = 34; const HOSE = []; for (let k = 0; k < HN; k++) { const n = new Node('box', { c: hex('#3aa04a'), out: .012, spec: .3 }, [0, 0, 0], [.1, .1, .3]); n.visible = false; scene.add(n); HOSE.push(n); }
const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u; return [0, 1, 2].map(i => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u3)); };
function hose(pts, bul = [0, 0]) { const n = pts.length - 1; const P_ = [pts[0], ...pts, pts[n]]; const q = []; for (let k = 0; k <= HN; k++) { const s = k / HN * n; const j = Math.min(n - 1, Math.floor(s)); q.push(cr(P_[j], P_[j + 1], P_[j + 2], P_[j + 3], s - j)); }
  for (let k = 0; k < HN; k++) { const f = (k + .5) / HN; const b = bul[1] * Math.exp(-Math.pow((f - bul[0]) / .11, 2)); segAt(HOSE[k], q[k], q[k + 1], .1 * (1 + b)); if (q[k][1] < .06 && q[k + 1][1] < .06) HOSE[k].p[1] = Math.max(HOSE[k].p[1], .05 * (1 + b)); } }
const HOSE_A = [SPG[0], .5, SPG[2] + .2], HOSE_B = [SPG[0] + .1, .05, SPG[2] + .5];
const ground = (x, z) => [x, .05, z];
const hoseTo = (p, bul) => { const e = [p[0] + .45, Math.max(.05, p[1] + .05), p[2] - .1]; const m = lerp3(HOSE_B, e, .5); hose([HOSE_A, HOSE_B, ground(m[0] + .3, m[2] - .3), e], bul); };
// ---------- water jets (5 pools) ----------
const mkPool = n => Array.from({ length: n }, () => { const q = new Node('box', { c: hex('#a8dcf6'), a: .72, em: .2, out: 0, spec: .7, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.2, .2, .3]); q.visible = false; scene.add(q); return q; });
const JP = [0, 1, 2, 3, 4].map(() => mkPool(16));
const DRP = []; for (let k = 0; k < 60; k++) { const n = new Node('box', { c: hex('#cfeefc'), a: .8, em: .2, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.12, .12, .12]); n.visible = false; scene.add(n); DRP.push(n); }
function jetN(j, t, o, e, h = 0, w = .16, splash = 1, d0 = 0, d1 = 12) { const pool = JP[j], N = pool.length; const q = []; for (let k = 0; k <= N; k++) { const s = k / N; const p = lerp3(o, e, s); p[1] += h * 4 * s * (1 - s); q.push(p); }
  for (let k = 0; k < N; k++) segAt(pool[k], q[k], q[k + 1], w * (.7 + .6 * (k / N)) * (1 + .18 * Math.sin(t * 45 + k * 1.7 + j)));
  if (splash) for (let k = d0; k < d1; k++) { const d = DRP[k]; const f = (t * 2.2 + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283; const r = 1.0 * f * (.4 + hsh(k, 3)) * splash; d.visible = true; d.p = [e[0] + Math.cos(a) * r, Math.max(.03, e[1] + f * 1.4 - f * f * 2.4), e[2] + Math.sin(a) * r]; d.mat.a = .8 * (1 - f); } return e; }
// jet from the sprinkler head at yaw a, landing at ground radius R
const spray = (j, t, a, R, h = 1.0, d0 = 0, d1 = 12, w = .16) => { SH.r = [0, a, 0]; const o = tipOf(); const c = SPK.p; const e = [c[0] + Math.cos(a) * R, .04, c[2] - Math.sin(a) * R]; return jetN(j, t, o, e, h, w, 1, d0, d1); };
const dirA = (from, to) => Math.atan2(-(to[2] - from[2]), to[0] - from[0]);
const A0 = 1.2, spinA = tt => tt * 2.3 + A0; const aDS = dirA(SP0, DS);
const homeR = a => { let d = ((a - aDS) % 6.283 + 9.42) % 6.283 - 3.14; return 2.75 + 1.9 * Math.exp(-Math.pow(d / .32, 2)); };
// ---------- lake ----------
const LAKE = new Node('box', { c: hex('#3f8ad0'), a: .66, em: .05, spec: .9, out: 0, noShadow: 1 }, [0, 0, -4.8], [8.2, 1, 4.3]); scene.add(LAKE);
const lakeAt = lv => { LAKE.visible = lv > .02; LAKE.p = [0, lv / 2 - .05, -4.8]; LAKE.s = [8.2, lv + .1, 4.3]; };
const DUCK = new Node(null, null, [0, 0, 0]); DUCK.add(B('#ffd23a', [0, .25, 0], [.7, .45, .5], { out: .015 })); DUCK.add(B('#ffd23a', [.3, .65, 0], [.34, .34, .34], { out: .015 })); DUCK.add(B('#f07a2a', [.53, .62, 0], [.16, .08, .16], { out: .01 })); DUCK.add(B('#1b1b20', [.4, .72, .12], [.05, .05, .02], { out: 0 })); DUCK.add(B('#1b1b20', [.4, .72, -.12], [.05, .05, .02], { out: 0 })); DUCK.s = [1.1, 1.1, 1.1]; scene.add(DUCK);
const swim = (m, t, lv, p, yaw, go = 1) => { m.root.p = [p[0], lv - 1.05, p[2]]; m.root.r = [1.15 * go, yaw, 0]; const a = t * 9; pose_(m, { sL: [-1.5 + Math.sin(a) * 1.6 * go, 0, .3], sR: [-1.5 - Math.sin(a) * 1.6 * go, 0, -.3], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); m.lL.r = [Math.sin(a * 1.3) * .5, 0, -.1]; m.lR.r = [-Math.sin(a * 1.3) * .5, 0, .1]; m.head.r = [-.9 * go, 0, 0]; m.wob = .3; };
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const MUG = new Node(null, null, [0, -.12, .1]); MUG.add(cyl('#f4f1e8', [0, 0, 0], [.18, .1, .18], { out: .01 })); MUG.add(cyl('#4a2a18', [0, .095, 0], [.15, .01, .15], { out: 0 })); NB.armR.end.add(MUG);
const PEOPLE = [hero, cop, NB];
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const point = (h, t) => { pose_(h, { sR: [-1.6, 0, -.1], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const carry = h => pose_(h, { sL: [-2.3, 0, .45], sR: [-2.3, 0, -.45], eL: [-.5, 0, 0], eR: [-.5, 0, 0] });
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const nbIdle = t => { NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, yawOf(NBP, [2, 0, 1]), 0]; MUG.visible = true; pose_(NB, { sR: [-1.2 + Math.sin(t * 1.5) * .3, 0, .1], eR: [-1.4, 0, 0] }); setFace(NB, Math.sin(t * 1.5) > .6 ? 'closed' : 'neutral'); };
// ---------- timing ----------
const T_HOP = WD.spot0 - .25, T_CAC = WD.fucking1 - .05;
const T_GRAB = P[2] + .45, T_BACK = WD.sprinkler2 + .1, T_PLANT = pend(2) - .2;
const T_FACE = WD.again + .05;
const T_NBH = WD.neighbor5 + .1;
const T_LIFT = WD.took - .1, T_HATF = WD.fucking2 - .05;
const T_ARR = WD.stop7 - .2, T_BL = WD.washed - .05, T_RD = T_BL + .55;
const T_LV = WD.lake + .2, T_CLIMB = WD.still11 - .05, T_SPL = WD.dry11 + .35, T_RAGE = WD.fucking3 - .1;
const T_DESC = WD.sprinkler12 - .1, T_TOUCH = WD.landed + .12, T_HATB = T_TOUCH + .45, T_WALK = WD.lawn12 - .4, T_SW = NEND - .05;
const nightF = t => { const i = ph(t); if (i < 9 || i > 12) return 0; if (i === 12) return 1 - clamp((t - P[12]) / .7); return clamp((t - P[9]) / 1.0); };
const lakeLv = t => { const i = ph(t); if (i === 9) return .95 * eio(clamp((t - P[9] - .2) / (T_LV - P[9] - .2))); if (i === 10 || i === 11) return .95; if (i === 12) return .95 * (1 - eio(clamp((t - P[12] - .2) / (WD.gone + .2 - P[12] - .2)))); return 0; };
// ---------- loop intro: hero admires his sprinkler; the jet hops over the dry spot ----------
function heroIdle(t, h) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) - .35, 0]; proud(h); h.body.r = [0, 0, Math.sin(t * 4) * .05]; h.head.r = [0, -.35 + Math.sin(t * 2) * .1, 0]; }
function intro(t) { const h = hero; heroIdle(t, h); let f = 'grin';
  SPK.visible = true; SPK.p = SP0.slice(); const a = spinA(t); late.push(() => { spray(0, t, a, homeR(a), 1.0 + .9 * (homeR(a) - 2.75)); hoseTo(SP0); });
  if (t > T_HOP) { h.head.r = [.15, -.9, 0]; f = 'squint'; if (t > WD.lawn0 - .1) { point(h, t); h.root.r = [0, yawCam(H0) - .75, 0]; f = 'talksq'; } }
  return f; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); JP.forEach(pl => pl.forEach(j => j.visible = false)); DRP.forEach(d => { d.visible = false; d.s = [.12, .12, .12]; }); HOSE.forEach(s => s.visible = false);
  DON.visible = false; pcar.root.visible = false; MUG.visible = false; SPK.visible = true; SPK.p = SP0.slice(); SPK.r = [0, 0, 0]; SPK.s = [SCL, SCL, SCL]; SH.r = [0, 0, 0]; HAT2.visible = false; HND.r = [0, 0, 0];
  CAC.visible = false; CAC.r = [0, 0, 0]; TW.visible = false; ISL.visible = false; DRY.p = DS.slice(); lakeAt(0); DUCK.visible = false; WET.visible = true; nbIdle(0); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const hatOnSpk = (t) => late.push(() => { HAT2.visible = true; HAT2.p = wp(SH, [0, .07, 0]); HAT2.r = [0, t * 9, 0]; HAT2.s = [1.25, 1.25, 1.25]; });
const rotor = (t, sp = 14, len = 3.2, drop = 2.4, n = 4, d = 1) => { SH.r = [0, t * sp, 0]; const c = wp(SH, [0, .1, 0]); for (let k = 0; k < n; k++) { const a = t * sp + k * 6.283 / n; const o = A3(c, [Math.cos(a) * .45, .05, -Math.sin(a) * .45]); jetN(k, t, o, A3(c, [Math.cos(a) * len, -drop, -Math.sin(a) * len]), .25, drop > 4 ? .1 : .15, d, k * 12, k * 12 + 12); } };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; nbIdle(t);
  if (i === 0) face = intro(t);
  // L1: kneels at the dry spot; a tumbleweed rolls through; at FUCKING a cactus pops up -> rage hop
  if (i === 1) { const hp = [-0.05, 0, -3.35]; h.root.p = hp; h.root.r = [0, yawOf(hp, DS) + .75, 0]; const a = spinA(t); late.push(() => { spray(0, t, a, homeR(a), 1.0 + .9 * (homeR(a) - 2.75)); hoseTo(SP0); });
    const tw = clamp((t - P[1]) / (T_CAC - P[1])); if (tw > 0 && tw < 1) { TW.visible = true; TW.p = [lerp(-4.5, 1.5, tw), .28 + Math.abs(Math.sin(tw * 14)) * .25, DS[2] + .3]; TW.r = [0, 0, -tw * 22]; }
    if (t < T_CAC) { h.body.p = [0, -.55, 0]; h.lL.r = [-1.3, 0, -.2]; h.lR.r = [-.2, 0, .2]; h.lL.k = 1.5; h.body.r = [.35, 0, 0]; h.head.r = [.3, 0, 0]; pose_(h, { sR: [-1.0, 0, -.2], eR: [-.4, 0, 0], sL: [-.3, 0, .5] }); face = t < WD.little ? 'half' : 'squint'; }
    else { h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 12)) * .55, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.r = [0, yawCam(hp) - .2, 0]; cactus(A3(DS, [.1, .02, .1]), eback(clamp((t - T_CAC) / .3))); } }
  // L2: zips to the sprinkler, yanks it out, zips back and slams it onto the spot
  if (i === 2) { const A = [-0.05, 0, -3.35], G = A3(SP0, [-.75, 0, .35]), D = A3(DS, [.75, 0, .35]); let carried = false;
    if (t < T_GRAB) { const u = clamp((t - P[2]) / (T_GRAB - P[2])); const p = zipTo(h, A, G, u, 70); zipFx(t, p, sub(G, A)); face = 'squint'; }
    else if (t < T_BACK) { h.root.p = G; h.root.r = [0, yawOf(G, SP0), 0]; const u = clamp((t - T_GRAB) / .3); carry(h); h.body.r = [-.2 * (1 - u), 0, 0]; face = 'grin'; carried = true; burst(T_GRAB, t, SP0, [.55, .42, .3], 0, 8, .6, .6); }
    else if (t < T_PLANT) { const u = clamp((t - T_BACK) / (T_PLANT - T_BACK)); const p = zipTo(h, G, D, eio(u), 70); carry(h); zipFx(t, p, sub(D, G)); face = 'squint'; carried = true; }
    else { h.root.p = D; h.root.r = [0, yawOf(D, DS) + .5, 0]; proud(h); face = 'grin'; SPK.p = DS.slice(); SPK.s = [SCL * 1.15, SCL * .8, SCL * 1.15]; if (t > T_PLANT + .1) SPK.s = [SCL, SCL, SCL]; burst(T_PLANT, t, DS, [.7, .55, .35], 0, 12, 1.2, .6); }
    if (carried) late.push(() => { SPK.p = A3(lerp3(wp(h.armL.end), wp(h.armR.end), .5), [0, -.15, 0]); SPK.r = [0, 0, Math.sin(t * 20) * .1]; hoseTo(SPK.p); }); else late.push(() => hoseTo(SPK.p)); }
  // L3: sprays all around the spot, the spot stays dry; the jet swings right into his face
  if (i === 3) { SPK.p = DS.slice(); const D = A3(DS, [.75, 0, .35]); h.root.p = D.slice(); h.root.r = [0, yawOf(D, DS) + .5, 0]; const fp = wp(h.head, [0, .6, .2]); const aF = dirA(DS, D);
    const a = aF - (WD.again - t) * 3.2; const hit = t > T_FACE - .1;
    if (!hit) { proud(h); face = t > WD.missed3 ? 'squint' : 'grin'; h.head.r = [.35, 0, 0]; late.push(() => { spray(0, t, a, 2.6, 1.0); hoseTo(SPK.p); }); }
    else { const d = t - T_FACE; const u = clamp(d / .35); h.root.p = A3(D, [Math.cos(aF) * u * .6, Math.sin(u * Math.PI) * .5, -Math.sin(aF) * u * .6]); h.root.r = [-.5 * u, yawOf(D, DS) + .5, 0]; pose_(h, { sL: [-2.4, 0, .9], sR: [-2.4, 0, -.9] }); h.wob = .6; face = u < 1 ? 'scream' : 'dizzy';
      if (u >= 1) { h.root.r = [0, yawCam(D) - .2, 0]; sitPose(h); pose_(h, { sL: [-.2, 0, 1.2], sR: [-.2, 0, -1.2] }); h.wob = .3; }
      h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(clamp(d / .8) * Math.PI)) * 1.2, 0]); h.hat.r = [0, 0, -.32 + (d < .8 ? d * 9 : 0)];
      late.push(() => { const a2 = aF + Math.max(0, d - .3) * 2.5; SH.r = [0, a2, 0]; const o = tipOf(); if (d < .3) jetN(0, t, o, wp(h.head, [0, .5, .25]), .2, .2, 1, 0, 14); else spray(0, t, a2, 2.6, 1.0); hoseTo(SPK.p); }); burst(T_FACE, t, A3(fp, [0, .1, 0]), [.75, .9, 1], 0, 10, 1.0, 1.0); } }
  // L4: he cranks the spigot to MAX; the sprinkler goes crazy
  if (i === 4) { SPK.p = DS.slice(); h.root.p = SPIG.slice(); h.root.r = [0, 2.25, 0]; const cr_ = t > WD.turned - .1; const ph_ = t * 18;
    pose_(h, { sR: [-1.45 + (cr_ ? Math.sin(ph_) * .25 : 0), 0, .55 + (cr_ ? Math.cos(ph_) * .25 : 0)], eR: [-.25, 0, 0], sL: [-1.45 + (cr_ ? Math.sin(ph_ + 3) * .25 : 0), 0, -.1], eL: [-.3, 0, 0] }); h.body.r = [.1, 0, cr_ ? Math.sin(ph_) * .08 : 0]; face = cr_ ? (Math.sin(t * 20) > 0 ? 'grin' : 'squint') : 'squint';
    if (cr_) HND.r = [0, (t - WD.turned) * 18, 0]; const pw = clamp((t - WD.turned) / (pend(4) - WD.turned));
    const a = spinA(t) * (1 + pw * 2.2) + pw * 6; const R = 2.6 + pw * 3.2; SPK.p = A3(DS, [Math.sin(t * 60) * .04 * pw, Math.abs(Math.sin(t * 40)) * .08 * pw, 0]);
    late.push(() => { spray(0, t, a, R, 1.0 + pw * 1.6, 0, 14, .16 + pw * .08); hoseTo(SPK.p, [.35 + pw * .55, 1.5 + pw * 1.5]); }); }
  // L5: the max jet sweeps the street: blasts the neighbor off his porch, over his own house
  if (i === 5) { SPK.p = A3(DS, [Math.sin(t * 60) * .05, Math.abs(Math.sin(t * 40)) * .1, 0]); const hp = [2.4, 0, -5.7]; h.root.p = hp; h.root.r = [0, yawCam(hp), 0]; h.body.p = [0, -.6, 0]; h.lL.k = h.lR.k = 1.3; h.lL.r = h.lR.r = [-.7, 0, 0]; pose_(h, { sL: [-2.6, 0, .4], sR: [-2.6, 0, -.4], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }); face = 'wide'; h.body.r = [0, 0, Math.sin(t * 30) * .06];
    const aN = dirA(DS, NBP); const a = aN - (T_NBH - t) * 4.5; const fly = clamp((t - T_NBH) / 1.6);
    if (fly > 0) { NB.root.p = arc(NBP, [9.6, 2.5, -16], eio(fly), 12); NB.root.r = [-1.0 - fly * 6, yawOf(NBP, [10, 0, -16]), 0]; setFace(NB, 'scream'); pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); NB.wob = .6; MUG.visible = fly < .15; }
    else if (t > T_NBH - .6) { setFace(NB, 'wide'); pose_(NB, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9] }); }
    late.push(() => { const tg = wp(NB.body, [0, .8, 0]); if (fly > 0 && fly < .5) { SH.r = [0, dirA(DS, tg), 0]; jetN(0, t, tipOf(), tg, .8, .26, 1, 0, 14); } else spray(0, t, fly > 0 ? a + (t - T_NBH) * 2 : a, 9.2, 2.6, 0, 14, .24); hoseTo(SPK.p, [.85, 3]); }); }
  // L6: it takes off like a FUCKING helicopter; his hat flies off and lands on top of it
  if (i === 6) { const lf = eio(clamp((t - T_LIFT) / (pend(6) - T_LIFT))); SPK.p = [lerp(DS[0], HOV[0], lf), Math.abs(Math.sin(t * 40)) * .08 * (1 - lf) + lf * HOV[1], lerp(DS[2], HOV[2], lf)]; SPK.r = [Math.sin(t * 7) * .12 * lf, 0, Math.sin(t * 5) * .12 * lf];
    const hp = [2.4, 0, -5.7]; h.root.p = hp; h.root.r = [0, yawOf(hp, SPK.p) - .7, 0]; h.head.r = [-.55, 0, 0]; face = t > T_HATF ? 'scream' : 'wideup'; if (t > T_HATF) panic(h, t); else pose_(h, { sL: [-.3, 0, .8], sR: [-.3, 0, -.8] });
    if (t > T_HATF) { const u = clamp((t - T_HATF) / .7); hero.hat.visible = false; if (u < 1) late.push(() => { HAT2.visible = true; HAT2.p = arc(wp(h.head, [.1, 1.25, 0]), wp(SH, [0, .07, 0]), eio(u), 1.2); HAT2.r = [u * 9, u * 6, u * 4]; HAT2.s = [1.25, 1.25, 1.25]; }); else hatOnSpk(t); }
    late.push(() => { if (t < T_LIFT) spray(0, t, spinA(t) * 3.2, 5.8, 2.6, 0, 14, .24); else rotor(t, 9 + lf * 16, 2.2 + lf * 1.4, .4 + lf * 3.4, 4, 1); const lo = [DS[0] + .8, .08, DS[2] - .4]; hose([HOSE_A, HOSE_B, ground(1.6, -5.4), ground(.2, -4.6), lo]); if (t > T_LIFT) jetN(4, t, lo, A3(lo, [.6 + Math.sin(t * 9) * .4, .02, .9 + Math.cos(t * 7) * .3]), .5, .1, 0); }); }
  // shared: hovering sprinkler L7..L11
  if (i >= 7 && i <= 11) { SPK.p = A3(HOV, [Math.sin(t * 1.3) * .5, Math.sin(t * 2.1) * .25 + (i >= 9 ? 2.0 : 0), Math.cos(t * 1.1) * .3]); SPK.r = [Math.sin(t * 3) * .1, 0, Math.sin(t * 2.4) * .1]; hatOnSpk(t); hero.hat.visible = false;
    const lo = [DS[0] + .8, .08, DS[2] - .4]; if (i <= 8) late.push(() => hose([HOSE_A, HOSE_B, ground(1.6, -5.4), ground(.2, -4.6), lo])); }
  // L7: the cop sprints in, stops in the yard: TWEET, points up
  if (i === 7) { const hp = [2.4, 0, -5.7]; h.root.p = hp; h.root.r = [0, yawCam(hp) - .3, 0]; panic(h, t); face = 'wide'; late.push(() => rotor(t, 25, 3.6, 3.8));
    cop.root.visible = true; const A = [-15, 0, .2], G1 = [-1.4, 0, .2]; const ta = P[7] + (T_ARR - P[7]) * .7;
    if (t < ta) { const u = clamp((t - P[7]) / (ta - P[7])); const p = zipTo(cop, A, G1, u, 90); zipFx(t, p, [1, 0, 0]); setFace(cop, 'squint'); }
    else if (t < T_ARR) { const u = clamp((t - ta) / (T_ARR - ta)); cop.root.p = arc(G1, CP, u, 1.2); cop.root.r = [0, yawOf(G1, CP), 0]; pose_(cop, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); cop.lL.r = [-1.2, 0, 0]; cop.lR.r = [.6, 0, 0]; setFace(cop, 'grin'); }
    else { cop.root.p = CP.slice(); cop.root.r = [0, yawCam(CP) - .3, 0]; pose_(cop, { sR: [-2.5, 0, -.3], eR: [0, 0, 0], sL: [-1.5, 0, .2], eL: [-1.6, 0, 0] }); setFace(cop, Math.sin(t * 18) > 0 ? 'scream' : 'squint'); cop.head.r = [-.4, 0, 0]; cop.body.p = [0, Math.abs(Math.sin(t * 10)) * .12, 0]; cop.wob = .35; } }
  // L8: the jet washes the cop out of the yard and down the street
  if (i === 8) { const hp = [2.4, 0, -5.7]; h.root.p = hp; h.root.r = [0, yawOf(hp, [0, 0, 6]), 0]; panic(h, t); face = 'scream'; cop.root.visible = true; let cp_;
    if (t < T_BL) { cp_ = CP.slice(); cop.root.p = cp_; cop.root.r = [0, yawCam(CP) - .3, 0]; pose_(cop, { sR: [-2.5, 0, -.3], sL: [-1.5, 0, .2], eL: [-1.6, 0, 0] }); setFace(cop, 'wide'); cop.head.r = [-.4, 0, 0]; }
    else if (t < T_RD) { const u = clamp((t - T_BL) / (T_RD - T_BL)); cp_ = arc(CP, [1.6, .2, 5.0], u, 2.5); cop.root.p = cp_; cop.root.r = [-Math.PI / 2 * u - u * 3, Math.PI / 2, 0]; pose_(cop, { sL: [-2.8, 0, .7], sR: [-2.8, 0, -.7] }); cop.wob = .6; setFace(cop, 'scream'); }
    else { const u = clamp((t - T_RD) / (pend(8) - T_RD)); cp_ = [1.6 + u * u * 34 + u * 6, .2, 5.0]; cop.root.p = cp_; cop.root.r = [-Math.PI / 2, -Math.PI / 2 + Math.sin(t * 6) * .4, 0]; pose_(cop, { sL: [-2.8 + Math.sin(t * 25) * .4, 0, .7], sR: [-2.8 - Math.sin(t * 25) * .4, 0, -.7] }); cop.lL.r = [Math.sin(t * 22) * .5, 0, 0]; cop.lR.r = [-Math.sin(t * 22) * .5, 0, 0]; cop.wob = .6; setFace(cop, 'scream');
      burst(Math.floor(t * 6) / 6, t, [cp_[0] - .5, .2, 5.0], [.75, .9, 1], 0, 10, 1.0, .8); }
    late.push(() => { if (t < T_BL - .25) rotor(t, 25, 3.6, 3.8); else { const c = wp(SH, [0, .1, 0]); const tg = wp(cop.body, [0, .5, 0]); SH.r = [0, dirA(c, tg), 0]; const far = Math.hypot(tg[0] - c[0], tg[2] - c[2]); const e = far > 14 ? lerp3(c, tg, 14 / far) : tg; if (far > 14) e[1] = .1; jetN(0, t, A3(c, [0, -.1, 0]), e, .6, .3, 1, 0, 14); } }); }
  // L9-L11: overnight the yard fills up: a lake; the island; it keeps raining from the hovering sprinkler
  if (i >= 9 && i <= 11) { const lv = lakeLv(t); lakeAt(lv); ISL.visible = lv > .05; ISL.p = [DS[0], (lv + .07) / 2, DS[2]]; ISL.s = [1.3, (lv + .07) / 2, 1.3]; DRY.p = [DS[0], lv + .05, DS[2]]; WET.visible = false; late.push(() => rotor(t, 6, 2.6, 4.6, 4, .6));
    DUCK.visible = lv > .3; DUCK.p = [1.8 + Math.sin(t * .7) * .8, lv - .28, -3.6 + Math.cos(t * .6) * .4]; DUCK.r = [0, 2.2 + Math.sin(t * 1.5) * .3, Math.sin(t * 2) * .08]; }
  if (i === 9) { const lv = lakeLv(t); const p = [1.2 + Math.sin(t * .9) * .6, 0, -4.6]; if (lv < .55) { h.root.p = [p[0], 0, p[2]]; h.root.r = [0, yawCam(p), 0]; panic(h, t); face = 'worry'; } else { swim(h, t, lv, p, yawCam(p) - .4, .6); face = 'worry'; } }
  // L10: except one spot: a dry little island with a cactus; he swims toward it
  if (i === 10) { const lv = .95; const u = clamp((t - P[10]) / (pend(10) - P[10])); swim(h, t, lv, lerp3([1.4, 0, -4.4], [DS[0] + 1.25, 0, DS[2] + .2], u), -Math.PI / 2 - .3, 1); face = 'squint'; cactus(A3(DS, [.1, lv + .07, .1]), 1); CAC.r = [0, Math.sin(t * 2) * .1, 0]; }
  // L11: climbs onto the island, splashes water on the spot: POOF, still dry. Still FUCKING dry -> rage
  if (i === 11) { const lv = .95, top = lv + .07; const SPOT = [DS[0] + .15, top, DS[2] + .1]; cactus(A3(DS, [-.3, top, -.25]), 1);
    if (t < T_CLIMB + .45) { const u = clamp((t - T_CLIMB) / .45); h.root.p = arc([DS[0] + 1.25, lv - 1.05, DS[2] + .2], SPOT, eio(u), .6); h.root.r = [1.1 * (1 - u), -Math.PI / 2 + .6, 0]; pose_(h, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); face = 'squint'; }
    else if (t < T_RAGE) { h.root.p = SPOT; h.root.r = [0, yawCam(SPOT) - .2, 0]; const sp = t < T_SPL; if (sp) { const u = clamp((t - T_CLIMB - .45) / (T_SPL - T_CLIMB - .45)); h.body.r = [.7 * Math.sin(u * Math.PI), 0, 0]; pose_(h, { sL: [-.9 - u * .8, 0, -.3], sR: [-.9 - u * .8, 0, .3], eL: [-.8, 0, 0], eR: [-.8, 0, 0] }); face = 'squint'; }
      else { const d = t - T_SPL; pose_(h, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); face = d < .9 ? 'half' : 'squint'; burst(T_SPL + .05, t, A3(SPOT, [0, .1, .2]), [.92, .92, .95], 0, 14, 1.2, 1.4);
        if (d < .35) late.push(() => { for (let k = 48; k < 60; k++) { const q = DRP[k]; const f = d / .35; q.visible = true; q.p = A3(SPOT, [Math.cos(k) * .4 * f, .9 - f * .85 + Math.sin(k * 3) * .1, .4 + Math.sin(k) * .4 * f]); q.mat.a = .8; } }); } }
    else { h.root.p = A3(SPOT, [0, Math.abs(Math.sin(t * 12)) * .55, 0]); h.root.r = [0, yawCam(SPOT) - .2, 0]; rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L12: by morning the water drains; the sprinkler descends and lands back on the lawn, the hat drops onto his head
  if (i === 12) { const lv = lakeLv(t); lakeAt(lv); ISL.visible = lv > .05; ISL.p = [DS[0], (lv + .07) / 2, DS[2]]; ISL.s = [1.3, (lv + .07) / 2, 1.3]; DRY.p = [DS[0], lv > .05 ? lv + .05 : 0, DS[2]]; WET.visible = lv < .05;
    DUCK.visible = t < WD.gone + .3; DUCK.p = [1.8 - clamp((t - P[12]) / 2) * .5, Math.max(0, lv - .28), -3.6]; DUCK.r = [0, 2.2, 0];
    if (t >= T_SW) face = intro(t - T_END);
    else { const SPOT = [DS[0] + .15, lv > .05 ? lv + .07 : 0, DS[2] + .1];
      if (t < T_WALK) { h.root.p = SPOT; h.root.r = [0, yawCam(SPOT) - .2, 0]; pose_(h, { sL: [.05, 0, .25], sR: [.05, 0, -.25] }); h.body.r = [.15, 0, 0]; face = t > T_DESC ? 'up' : 'half'; if (t > T_DESC) h.head.r = [-.5, -.4, 0]; hero.hat.visible = t > T_HATB; if (t > T_HATB && t < T_HATB + .25) h.root.s = [1.1, .9, 1.1]; }
      else { const u = eio(clamp((t - T_WALK) / (T_SW - T_WALK - .05))); h.root.p = lerp3([SPOT[0], 0, SPOT[2]], H0, u); h.root.r = [0, lerp(yawCam(SPOT) - .2, yawCam(H0) - .35, u), 0]; if (u < 1) walkPose(h, t, 9, .6 * (1 - u)); proud(h); face = 'grin'; }
      const ds = clamp((t - T_DESC) / (T_TOUCH - T_DESC)); const hi = A3(HOV, [0, 2.0, 0]);
      if (t < T_DESC) { SPK.p = A3(hi, [Math.sin(t * 1.3) * .5, Math.sin(t * 2.1) * .25, 0]); late.push(() => rotor(t, 6, 2.6, 4.6, 4, .6)); }
      else if (t < T_TOUCH) { SPK.p = lerp3(A3(hi, [Math.sin(T_DESC * 1.3) * .5, 0, 0]), SP0, eio(ds)); SPK.r = [0, 0, Math.sin(t * 6) * .1 * (1 - ds)]; late.push(() => rotor(t, 6 * (1 - ds) + 2, 2.6 * (1 - ds) + .5, 4.6 * (1 - ds) + .2, 4, 0)); }
      else { SPK.p = SP0.slice(); const d = t - T_TOUCH; if (d < .2) SPK.s = [SCL * 1.15, SCL * .8, SCL * 1.15]; burst(T_TOUCH, t, SP0, [.7, .55, .35], 0, 10, 1.0, .5); if (d > .35) { const a = spinA(t - T_END); late.push(() => spray(0, t, a, homeR(a), 1.0 + .9 * (homeR(a) - 2.75))); } }
      if (t < T_HATB) { if (t < T_TOUCH) hatOnSpk(t); else { const u = clamp((t - T_TOUCH) / (T_HATB - T_TOUCH)); late.push(() => { HAT2.visible = true; HAT2.s = [1.25, 1.25, 1.25]; HAT2.p = arc(wp(SH, [0, .07, 0]), wp(h.head, [.1, 1.2, 0]), eio(u), 1.6); HAT2.r = [0, u * 8, u * 6.283]; }); } }
      const rc = clamp((t - T_TOUCH - .2) / .5); const lo = [DS[0] + .8, .08, DS[2] - .4]; late.push(() => { if (rc <= 0) hose([HOSE_A, HOSE_B, ground(1.6, -5.4), ground(.2, -4.6), lo]); else { const e = lerp3(lo, [SP0[0] + .45, .05, SP0[2] - .1], eback(rc)); hose([HOSE_A, HOSE_B, ground(lerp(1.6, 2.575, rc), lerp(-5.4, -5.815, rc)), e]); } }); } }
  setFace(h, face); }
