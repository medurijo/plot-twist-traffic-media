// ===================== EP59 scene: THE SNOWMAN PERMIT =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.p[0] > 12.5 && n.p[0] < 14.5 && z > 1 && z < 2) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
scene.children.forEach(n => { if (n.p && n.p[0] > -10.4 && n.p[0] < -8.0 && n.p[2] > -2.3 && n.p[2] < -1.5) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.02]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
const kpath = (pts, u) => { const n = pts.length - 1; const f = clamp(u) * n; const k = Math.min(n - 1, Math.floor(f)); return lerp3(pts[k], pts[k + 1], f - k); };
// ---------- snow ----------
const SNM = o => Object.assign({ c: hex('#eef2f8'), out: 0, spec: .15, rim: .12, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, o || {});
for (const [z, d, y] of [[-4.85, 4.5, .1], [-0.3, 4.2, .06], [7, 10, .04], [22, 18, .1]]) scene.add(new Node('box', SNM(), [0, y / 2 - .02, z], [90, y, d]));
let ROOFS = null; const roofs = () => ROOFS || (ROOFS = HOUSES.map(hn => { const r = hn.children[1]; r.mat.c = lerp3(r.mat.c, [.95, .97, 1], .85); r.mat.c2 = lerp3(r.mat.c2 || r.mat.c, [.86, .9, .96], .85); return r; }));
const FLK = []; for (let k = 0; k < 120; k++) { const n = BX('#ffffff', [0, 0, 0], [.07, .07, .07], null, { em: .55, out: 0, noShadow: 1, noRecv: 1 }); scene.add(n); FLK.push(n); }
function flakes(t, c) { FLK.forEach((q, k) => { const sp = .9 + hsh(k, 3) * .8; const f = ((t * sp * .12 + hsh(k, 1)) % 1); q.visible = true; q.p = [c[0] + (hsh(k, 2) - .5) * 22 + Math.sin(t * 2 + k) * .3, 11 - f * 11.5, c[2] + (hsh(k, 4) - .5) * 16]; q.r = [t * 3 + k, t * 2 + k, 0]; const s = .06 + hsh(k, 5) * .05; q.s = [s, s, s]; }); }
// ---------- places ----------
const SMP = [0.4, 0, -4.6], HP = [2.2, 0, -4.15], HP2 = [1.75, 0, -4.85], COPP = [-1.7, 0, -3.95], CP2 = [-0.75, 0, -3.75];
const PC = [-6.0, 0, 3.1], CPS = [-3.4, 0, 0.6], HK = [-2.9, 0, 0.6], PUDP = [-5.4, .07, 1.75];
const S0E = [4.6, 4.4, 4.8], S0T = [0.5, 1.6, -4.4]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- snowman ----------
const SMAT = () => SNM({ pat: 0, spec: .25 });
const mkSM = () => { const s = new Node(null, null, [0, 0, 0]); const B0 = new Node('ball', SMAT(), [0, 0, 0], [1.5, 1.4, 1.5]), B1 = new Node('ball', SMAT(), [0, 1.15, 0], [1.1, 1.0, 1.1]), HD = new Node(null, null, [0, 2.0, 0]);
  HD.add(new Node('ball', SMAT(), [0, 0, 0], [.8, .78, .8])); for (const x of [-.14, .14]) HD.add(BX('#1b1b20', [x, .5, .36], [.09, .09, .05], null, { out: 0 })); for (let k = 0; k < 5; k++) HD.add(BX('#1b1b20', [-.16 + k * .08, .25 + Math.abs(k - 2) * .03, .36], [.05, .05, .04], null, { out: 0 }));
  const CAR = new Node(null, null, [0, .38, .36]); CAR.add(new Node('cone', { c: hex('#f07a22'), out: .008 }, [0, 0, 0], [.13, .42, .13], [Math.PI / 2, 0, 0])); HD.add(CAR);
  const CAP = new Node(null, null, [0, .72, 0], null, [-.15, 0, .12]); CAP.add(new Node('cyl', { c: hex('#2b3a55'), out: .01 }, [0, .12, 0], [.62, .12, .62])); CAP.add(BX('#1b1b20', [0, .02, .3], [.5, .04, .3])); CAP.add(BX('#e8c040', [0, .16, .3], [.12, .12, .03], null, { spec: .8 })); HD.add(CAP);
  const TIX = BX('#f4f1e8', [.05, .4, .41], [.36, .26, .02], null, { out: .004, c2: hex('#c8c0b0'), pat: 5, ps: 10 }, [0, 0, .2]); HD.add(TIX);
  const SCF = new Node('cyl', { c: hex('#d8302c'), out: .01 }, [0, 1.98, 0], [.78, .1, .78]); const SCT = BX('#d8302c', [.22, 1.7, .36], [.16, .5, .06], null, {}, [0, 0, .2]);
  const BDG = BX('#e8c040', [-.22, 1.6, .53], [.18, .2, .04], null, { spec: .9 }, [0, 0, .2]);
  const arm = sg => { const a = new Node(null, null, [sg * .5, 1.55, 0], null, [0, 0, sg * -1.0]); a.add(BX('#5a3a24', [0, .5, 0], [.06, 1.0, .06])); a.add(BX('#5a3a24', [sg * .1, .85, 0], [.05, .3, .05], null, {}, [0, 0, sg * -.6])); return a; };
  const AL = arm(1), AR = arm(-1); s.add(B0, B1, HD, SCF, SCT, BDG, AL, AR); Object.assign(s, { B0, B1, HD, CAR, CAP, TIX, BDG, AL, AR, balls: [B0, B1, HD.children[0]] }); return s; };
const SM = mkSM(); scene.add(SM);
function setSM(p, yaw, o = {}) { SM.visible = true; const k = o.k ?? 1, m = o.melt ?? 0; SM.p = p.slice(); SM.r = [0, yaw, o.tilt || 0]; SM.s = [k * (1 + m * .7), k * Math.max(.04, 1 - m * .97), k * (1 + m * .7)];
  const b0 = o.b0 ?? 1, b1 = o.b1 ?? 1; SM.B0.s = [1.5 * b0, 1.4 * b0, 1.5 * b0]; SM.B1.visible = b1 > .01; SM.B1.s = [1.1 * b1, 1.0 * b1, 1.1 * b1]; SM.B1.p = [0, 1.15 * b0, 0];
  SM.HD.visible = o.head !== false; SM.HD.p = [0, 2.0 + (o.hy || 0), 0]; SM.CAR.visible = !!o.carrot; SM.CAR.r = [o.droop || 0, 0, 0]; SM.CAP.visible = !!o.cap; SM.TIX.visible = !!o.tix; SM.BDG.visible = !!o.badge;
  SM.AL.visible = SM.AR.visible = b1 > .9; SM.AR.r = [0, 0, o.salute ? lerp(1.0, 2.6, o.salute) : 1.0]; SM.AL.r = [0, 0, -1.0 + (o.wave || 0)]; SM.children.forEach(c => { if (c.mesh === 'cyl' || (c.mat && c.mat.c[0] > .8 && c.mat.c[1] < .3)) c.visible = b1 > .9; }); }
// loose items (head ball held, flying cap, puddle stuff)
const HB = new Node('ball', SMAT(), [0, 0, 0], [.8, .78, .8]); scene.add(HB);
const CARH = new Node('cone', { c: hex('#f07a22'), out: .008 }, [0, -.1, .12], [.13, .42, .13], [Math.PI / 2, 0, 0]); hero.armR.end.add(CARH);
const CAPF = new Node(null, null, [0, 0, 0]); CAPF.add(new Node('cyl', { c: hex('#2b3a55'), out: .01 }, [0, .12, 0], [.62, .12, .62])); CAPF.add(BX('#1b1b20', [0, .02, .3], [.5, .04, .3])); CAPF.add(BX('#e8c040', [0, .16, .3], [.12, .12, .03], null, { spec: .8 })); scene.add(CAPF);
const CARF = new Node('cone', { c: hex('#f07a22'), out: .008 }, [0, 0, 0], [.13, .42, .13], [Math.PI / 2, 0, 0]); scene.add(CARF);
const TIXH = BX('#f4f1e8', [0, -.15, .1], [.36, .26, .02], null, { out: .004, c2: hex('#c8c0b0'), pat: 5, ps: 10 }); cop.armR.end.add(TIXH);
const PUD = new Node('cyl', { c: [.62, .8, .95], a: .75, spec: 1, rim: .3, out: 0, noShadow: 1 }, PUDP.slice(), [1, .02, 1]); scene.add(PUD);
const COALS = []; for (let k = 0; k < 4; k++) { const n = BX('#1b1b20', [0, 0, 0], [.1, .08, .1], null, { out: 0 }); scene.add(n); COALS.push(n); }
// cop-snowman
const CB0 = new Node('ball', SMAT(), [0, 0, 0], [1.8, 1.6, 1.8]), CB1 = new Node('ball', SMAT(), [0, 0, 0], [1.4, 1.2, 1.4]); scene.add(CB0); scene.add(CB1);
const CCAR = new Node('cone', { c: hex('#f07a22'), out: .008 }, [0, 0, 0], [.14, .45, .14]); scene.add(CCAR);
// police car, open top
const PSEAT = [B('#2a2a30', [0, .9, -.6], [1.6, .12, 2.2]), B('#2a2a30', [0, 1.2, -1.6], [1.6, .55, .12]), new Node('cyl', { c: hex('#1d1d22'), out: .01 }, [-.42, 1.12, .55], [.36, .04, .36], [-.9, 0, 0])]; PSEAT.forEach(n => pcar.root.add(n));
const CSEAT = new Node(null, null, [.42, .44, -.1]), CSEAT2 = new Node(null, null, [-.42, .44, -.1]); pcar.root.add(CSEAT); pcar.root.add(CSEAT2);
function setPcar(t, siren = 0) { pcar.root.visible = true; pcar.root.p = PC.slice(); pcar.root.r = [0, Math.PI / 2, 0]; pcar.root.children[1].visible = false; PSEAT.forEach(n => n.visible = true); pcar.l1.p[1] = pcar.l2.p[1] = 1.0; const s = Math.sin(t * 14) > 0; pcar.l1.mat.em = siren ? (s ? 1 : .2) : .25; pcar.l2.mat.em = siren ? (s ? .2 : 1) : .25; }
const CUFF = BX('#9aa0aa', [0, 0, 0], [.04, .04, 1], null, { spec: 1, out: .003 }); scene.add(CUFF);
const CUFFR = [0, 1].map(() => { const n = new Node('cyl', { c: hex('#9aa0aa'), spec: 1, out: .003 }, [0, 0, 0], [.16, .03, .16]); scene.add(n); return n; });
const cuffs = (a, b) => { segAt(CUFF, a, b, .035); CUFFR[0].visible = CUFFR[1].visible = true; CUFFR[0].p = a; CUFFR[1].p = b; };
function steam(t, c, col, n0, n1, h = 2.2, al = .6, w = 1.0) { for (let k = n0; k < n1; k++) { const q = puffs[k]; const f = (t * .9 + hsh(k, 1)) % 1; q.visible = true; q.p = [c[0] + (hsh(k, 2) - .5) * w + Math.sin(t * 3 + k) * .15 * f, c[1] + f * h, c[2] + (hsh(k, 3) - .5) * w]; q.mat.c = col; q.mat.a = al * Math.sin(f * Math.PI); const s = .14 + f * .35; q.s = [s, s, s]; } }
// ---------- people ----------
const PEOPLE = [hero, cop];
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const salute = h => pose_(h, { sR: [-1.25, 0, -1.25], eR: [-2.0, 0, 0], sL: [0, 0, .15] });
const sitG = (m, p, yaw) => { m.root.visible = true; m.root.p = p; m.root.r = [0, yaw, 0]; sitPose(m); };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
const smYaw = yawCam(SMP) - .25;
// ---------- timing ----------
const T_PLONK = WD.snowman0 + .1, T_BOOP = 1.45, T_COPIN = WD.cop1 - .1, T_COPST = WD.sprinted + .55, T_SLAP = P[2] + .45, T_HAT = WD.hat, T_BADGE = WD.badge, T_SAL = WD.now + .1, T_CSAL = WD.permits4,
  T_CUFF = WD.arrested + .25, T_DRAG = WD.snowman6 + .2, T_HEAT = WD.heater, T_MELT1 = WD.fucking8 - .1, T_HRUN = WD.fucking8 - .45, T_NOSE = WD.snowman10 + .25;
// ---------- loop intro: he builds the snowman (zips around it), plonks the head on, carrot BOOP ----------
function intro(tt) { const h = hero; let face = 'grin'; HB.visible = false;
  if (tt < -.35) { const g0 = clamp((tt + 2.25) / .9), g1 = clamp((tt + 1.3) / .8); setSM(SMP, smYaw, { b0: Math.max(.05, eio(g0)), b1: eio(g1), head: false });
    const a = tt * 9; const p = [SMP[0] + Math.cos(a) * 1.6, 0, SMP[2] + Math.sin(a) * 1.3]; h.root.p = p; h.root.r = [0, a + Math.PI, 0]; wheelRun(h, tt, 50, .6); face = 'squint';
    late.push(() => stream(tt, A3(p, [0, 1.3, 0]), [-Math.sin(a), 0, Math.cos(a)], 2.2, 0, 14, .7, 2.5, .45)); return face; }
  if (tt < T_PLONK) { setSM(SMP, smYaw, { head: false }); h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, SMP) + .5, 0]; pose_(h, { sL: [-2.3, 0, .55], sR: [-2.3, 0, -.55], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); face = 'grin';
    late.push(() => { HB.visible = true; HB.p = A3(lerp3(wp(hero.armL.end), wp(hero.armR.end), .5), [0, .05, 0]); }); return face; }
  const d = tt - T_PLONK; const hy = Math.exp(-d * 9) * Math.sin(d * 30) * .12; setSM(SMP, smYaw, { hy, carrot: tt > T_BOOP }); h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, SMP) + .5, 0];
  if (tt < T_BOOP) { CARH.visible = tt > T_PLONK + .3; pose_(h, { sR: [-1.5, 0, -.2], eR: [-.3, 0, 0] }); h.body.r = [.15, 0, 0]; face = 'squint'; }
  else { const u = clamp((tt - T_BOOP) / .4); h.root.p = lerp3(HP, A3(HP, [.5, 0, .3]), u); h.root.r = [0, yawCam(HP) - .2, 0]; proud(h); face = 'grin'; }
  return face; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; CUFF.visible = false; CUFFR.forEach(n => n.visible = false);
  SM.visible = false; HB.visible = false; CARH.visible = false; CAPF.visible = false; CARF.visible = false; TIXH.visible = false; PUD.visible = false; COALS.forEach(c => c.visible = false); CB0.visible = CB1.visible = CCAR.visible = false; roofs(); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); flakes(t, [-1, 0, -1]); return L; }
const copSnow = (p, t, hop = 0) => { const y = hop; CB0.visible = CB1.visible = true; CB0.s = [1.8, 1.6, 1.8]; CB1.s = [1.4, 1.2, 1.4]; CB0.p = A3(p, [0, y, 0]); CB1.p = A3(p, [0, y + 1.25, 0]); cop.root.visible = true; cop.root.p = A3(p, [0, y + .35, 0]); cop.root.r = [0, yawCam(p, [1.4, 0, 4.6]), 0]; pose_(cop, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] }); };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  if (i === 11) { face = intro(t - T_END); const tt = t - T_END; const u = clamp((tt + 2.4) / 1.6); if (u < 1) { const p = lerp3(CPS, [-11, 0, 0.6], u); copSnow(p, t, Math.abs(Math.sin(u * 18)) * .5); setFace(cop, 'worry'); late.push(() => { CCAR.visible = true; CCAR.p = wp(cop.head, [0, .3, .35]); CCAR.r = [Math.PI / 2, cop.root.r[1], 0]; }); } }
  const smBase = o => setSM(SMP, smYaw, Object.assign({ carrot: true }, o));
  // L1: the cop sprints in (overshoot via gate), WHERE'S THE FUCKING PERMIT: yells, his hat flies, snowman head jumps
  if (i === 1) { const fk = t > WD.fucking1 - .05; smBase({ hy: fk ? Math.max(0, Math.sin((t - WD.fucking1) * 12)) * .35 * Math.exp(-(t - WD.fucking1) * 3) : 0 });
    h.root.p = A3(HP, [.5, 0, .3]); h.root.r = [0, fk ? yawOf(HP, COPP) + .6 : yawCam(HP) - .2, 0]; if (fk) { pose_(h, { sL: [-.6, 0, 1.1], sR: [-.6, 0, -1.1] }); h.body.r = [-.3, 0, 0]; face = 'wide'; const hu = clamp((t - WD.fucking1) / 1.0); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(hu * Math.PI) * 2.0, HAT0[2]]; hero.hat.r = [0, hu * 10, -.32]; } else { proud(h); face = 'grin'; }
    cop.root.visible = true; const CP = [[-15, 0, .5], [-1.4, 0, .45], [-1.45, 0, -2.8], COPP];
    if (t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const q = kpath(CP, u); const k = Math.min(2, Math.floor(u * 3)); cop.root.p = q; cop.root.r = [0, yawOf(CP[k], CP[k + 1]), 0]; wheelRun(cop, t, 90, .7); setFace(cop, 'squint');
      late.push(() => stream(t, A3(q, [0, 1.3, 0]), sub(CP[k], CP[k + 1]), 3.5, 0, 16, .8, 2.5, .5)); }
    else { cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, HP) + .55, 0]; if (fk) { argue(cop, t, 1.3); setFace(cop, 'talksq'); } else { pose_(cop, { sR: [-1.6, 0, -.2], eR: [0, 0, 0] }); setFace(cop, 'squint'); } } }
  // L2: building without a permit: cop slaps a ticket on the snowman's face (CRIME #1)
  if (i === 2) { const u = clamp((t - P[2]) / .35); const cp = lerp3(COPP, CP2, eio(u)); cop.root.visible = true; cop.root.p = cp; cop.root.r = [0, yawOf(cp, SMP) + .35, 0]; smBase({ tix: t > T_SLAP });
    if (t < T_SLAP) { TIXH.visible = true; pose_(cop, { sR: [-1.2, 0, -.3], eR: [-.3, 0, 0] }); if (u < 1) walkPose(cop, t, 16, .8); setFace(cop, 'squint'); } else { pose_(cop, { sR: [-1.5 + Math.exp(-(t - T_SLAP) * 6) * .3, 0, .1], eR: [0, 0, 0] }); setFace(cop, 'squint'); }
    h.root.p = A3(HP, [.5, 0, .3]); h.root.r = [0, yawCam(HP) - .5, 0]; pose_(h, { sL: [-.4, 0, .6], sR: [-.9, 0, -.3], eR: [-1.6, 0, 0] }); face = t > T_SLAP ? 'wide' : 'worry'; }
  // L3: gives the snowman a hat (cop cap) and a badge
  if (i === 3) { cop.root.visible = true; cop.root.p = CP2.slice(); cop.root.r = [0, yawOf(CP2, SMP) + .35, 0]; pose_(cop, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] }); setFace(cop, 'squint');
    const u = clamp((t - P[3]) / .3); const p = lerp3(A3(HP, [.5, 0, .3]), HP2, eio(u)); h.root.p = p; h.root.r = [0, yawOf(p, SMP) + .35, 0]; if (u < 1) wheelRun(h, t, 40, .6);
    const capOn = t > T_HAT + .25; smBase({ tix: true, cap: capOn, badge: t > T_BADGE + .1 });
    if (!capOn) { const cu = clamp((t - T_HAT + .2) / .45); pose_(h, { sR: [-1.2 - cu * 1.0, 0, -.3], eR: [-.3, 0, 0] }); late.push(() => { CAPF.visible = true; const a = wp(hero.armR.end, [0, -.05, .1]); CAPF.p = cu > 0 ? arc(a, wp(SM.HD, [0, .72, 0]), cu, .6) : a; CAPF.r = [0, smYaw, 0]; }); face = 'grin'; }
    else if (t < T_BADGE + .1) { pose_(h, { sR: [-1.3, 0, -.4], eR: [-.4, 0, 0] }); face = 'grin'; } else { proud(h); face = 'grin'; } }
  // L4: now it's a cop: the snowman salutes, he salutes, the cop salutes too (confused)
  if (i === 4) { const su = clamp((t - T_SAL) / .3); smBase({ tix: true, cap: true, badge: true, salute: su }); h.root.p = HP2.slice(); h.root.r = [0, yawCam(HP2) - .3, 0]; if (su > 0) salute(h); else proud(h); face = 'grin';
    cop.root.visible = true; cop.root.p = CP2.slice(); cop.root.r = [0, yawOf(CP2, SMP) + .6, 0]; if (t > T_CSAL) { salute(cop); setFace(cop, 'wide'); } else { pose_(cop, { sR: [-2.3, 0, -.6], eR: [-1.8, 0, 0] }); cop.head.r = [0, 0, Math.sin(t * 4) * .2]; setFace(cop, 'worry'); } }
  // L5: that's impersonating a FUCKING officer: cop rage hop (CRIME #2)
  if (i === 5) { smBase({ tix: true, cap: true, badge: true, salute: 1 }); h.root.p = HP2.slice(); h.root.r = [0, yawCam(HP2) - .3, 0]; const fk = t > WD.fucking5 - .1; if (fk) { pose_(h, { sL: [-.6, 0, 1.1], sR: [-.6, 0, -1.1] }); face = 'wide'; } else { salute(h); face = 'grin'; }
    cop.root.visible = true; cop.root.p = A3(CP2, [0, fk ? Math.abs(Math.sin(t * 10)) * .5 : 0, 0]); cop.root.r = [0, yawOf(CP2, [-0.6, 0, 3.6]) - .3, 0]; argue(cop, t, fk ? 1.5 : .6); setFace(cop, fk ? 'talksq' : 'squint'); }
  // L6: the cop arrests the snowman: cuffs on its stick arm, carrot droops, he drags it toward the gate
  if (i === 6) { const du = clamp((t - T_DRAG) / (pend(6) - T_DRAG)); const sp = lerp3(SMP, A3(SMP, [-1.2, 0, .5]), eio(du)); setSM(sp, smYaw, { carrot: true, tix: true, cap: true, badge: true, droop: t > T_CUFF ? .8 : 0, tilt: du > 0 ? Math.sin(t * 9) * .08 : 0 });
    const cp = lerp3(CP2, A3(CP2, [-1.2, 0, .5]), eio(du)); cop.root.visible = true; cop.root.p = cp; cop.root.r = [0, du > 0 ? yawOf(SMP, cp) : yawOf(cp, SMP), 0]; if (du > 0) walkPose(cop, t, 12, .7); pose_(cop, { sL: [-1.3, 0, .2], eL: [-.2, 0, 0] }); setFace(cop, 'squint');
    if (t > T_CUFF) late.push(() => cuffs(wp(cop.armL.end), wp(SM.AL, [.1, .95, 0])));
    h.root.p = HP2.slice(); h.root.r = [0, yawCam(HP2) - .4, 0]; if (t > T_CUFF) { panic(h, t); face = 'scream'; } else { salute(h); face = 'grin'; } }
  // L7: in the police car, heater on: heat shimmer, the snowman sweats
  if (i >= 7 && i <= 10) setPcar(t, i >= 9 ? 1 : 0);
  const smSeat = (m) => { const p = A3(wp(CSEAT), [0, .5, 0]); setSM(p, Math.PI / 2, { k: .55, melt: m, carrot: m < .7, tix: m < .5, cap: m < .7, badge: m < .7, droop: .8 }); };
  const copSeat = () => { cop.root.visible = true; cop.root.p = wp(CSEAT2); cop.root.r = [0, Math.PI / 2, 0]; sitPose(cop); };
  if (i === 7) { smSeat(0); copSeat(); setFace(cop, 'grin'); if (t > T_HEAT - .2) { pose_(cop, { sR: [-1.4, 0, .3], eR: [-.2, 0, 0] }); } else pose_(cop, { sL: [-1.2, 0, .2], sR: [-1.2, 0, -.2] });
    if (t > T_HEAT) steam(t, A3(PC, [-.6, 1.0, 0]), [1, .55, .25], 0, 8, 1.8, .3, 1.6);
    h.root.visible = false; }
  // L8: it melts: puddle, cap/carrot/coal float; at FUCKING he runs in and screams
  if (i === 8) { const m = clamp((t - P[8]) / (T_MELT1 - P[8])); smSeat(m); if (m >= 1) SM.visible = false; copSeat(); pose_(cop, { sR: [-1.4, 0, .3], eR: [-.2, 0, 0] }); setFace(cop, m > .6 ? 'wide' : 'grin');
    steam(t, A3(PC, [-.6, 1.0, 0]), [1, .55, .25], 0, 8, 1.8, .3, 1.6); PUD.visible = true; const ps = .3 + m * 2.2; PUD.s = [ps, .02, ps * .8];
    if (m > .6) { CAPF.visible = true; CAPF.p = A3(PUDP, [.3, .02, .1]); CAPF.r = [0, .7, .15]; CARF.visible = true; CARF.p = A3(PUDP, [-.5, .06, -.1]); CARF.r = [Math.PI / 2, 2.2, 0]; COALS.forEach((c, k) => { c.visible = true; c.p = A3(PUDP, [-.2 + k * .25, .04, .35 - (k % 2) * .5]); }); }
    if (t < T_HRUN) h.root.visible = false; else { const u = clamp((t - T_HRUN) / .3); const p = zipTo(h, [2, 0, 0.5], HK, u); if (u >= 1) { h.root.r = [0, yawOf(HK, [-0.2, 0, -3.2]), 0]; resetPose(h); panic(h, t); h.body.p = [0, 0, 0]; h.body.r = [0, 0, 0]; h.root.p = A3(HK, [0, Math.abs(Math.sin(t * 9)) * .3, 0]); face = 'scream'; } else face = 'squint'; } }
  if (i === 9 || i === 10) { PUD.visible = true; PUD.s = [2.5, .02, 2.0]; CAPF.visible = true; CAPF.p = A3(PUDP, [.3, .02, .1]); CAPF.r = [0, .7, .15]; CARF.visible = true; CARF.p = A3(PUDP, [-.5, .06, -.1]); CARF.r = [Math.PI / 2, 2.2, 0]; COALS.forEach((c, k) => { c.visible = true; c.p = A3(PUDP, [-.2 + k * .25, .04, .35 - (k % 2) * .5]); }); }
  // L9: that's destroying evidence (CRIME #3): he points at the cop, the cop sweats
  if (i === 9) { copSeat(); setFace(cop, 'worry'); pose_(cop, { sL: [-1.2, 0, .2], sR: [-1.2, 0, -.2] }); steam(t, wp(cop.head, [0, .4, 0]), [.7, .85, 1], 0, 6, .8, .6, .5);
    h.root.p = HK.slice(); h.root.r = [0, yawOf(HK, [-0.2, 0, -3.2]) - .3, 0]; pose_(h, { sL: [-1.5, 0, 1.3], eL: [0, 0, 0], sR: [-.4, 0, -.8] }); h.body.r = [Math.sin(t * 20) * .05, 0, 0]; face = 'squint'; }
  // L10: he turns the cop into a snowman (zips around him, balls grow, carrot nose BOOP)
  if (i === 10) { const g = clamp((t - P[10] - .15) / (T_NOSE - P[10] - .4)); cop.root.visible = true; cop.root.p = CPS.slice(); cop.root.r = [0, yawCam(CPS, [1.4, 0, 4.6]), 0]; panic(cop, t); setFace(cop, 'scream');
    if (g > 0) { CB0.visible = CB1.visible = true; CB0.p = CPS.slice(); CB0.s = [1.8 * eio(g), 1.6 * eio(g), 1.8 * eio(g)]; const g1 = clamp(g * 1.6 - .6); CB1.visible = g1 > 0; CB1.p = A3(CPS, [0, 1.25 * eio(g), 0]); CB1.s = [1.4 * g1, 1.2 * g1, 1.4 * g1]; }
    if (g >= 1) { copSnow(CPS, t); setFace(cop, t > T_NOSE ? 'wide' : 'scream'); }
    if (t > T_NOSE) late.push(() => { CCAR.visible = true; CCAR.p = wp(cop.head, [0, .3, .35]); CCAR.r = [Math.PI / 2, cop.root.r[1], 0]; });
    if (g < 1) { const a = t * 12; const p = [CPS[0] + Math.cos(a) * 1.7, 0, CPS[2] + Math.sin(a) * 1.4]; h.root.p = p; h.root.r = [0, a + Math.PI, 0]; wheelRun(h, t, 50, .6); face = 'squint'; late.push(() => stream(t, A3(p, [0, 1.3, 0]), [-Math.sin(a), 0, Math.cos(a)], 2.2, 0, 14, .7, 2.5, .45)); }
    else { const p = A3(CPS, [-1.7, 0, .2]); h.root.p = p; h.root.r = [0, yawOf(p, CPS) + .3, 0]; if (t > T_NOSE) proud(h); else pose_(h, { sR: [-1.5, 0, -.2], eR: [-.2, 0, 0] }); face = 'grin'; CARH.visible = t < T_NOSE; } }
  setFace(h, face); }
