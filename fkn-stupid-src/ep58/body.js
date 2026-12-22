// ===================== EP58 scene: THE CHRISTMAS TURKEY =====================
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
// ---------- places ----------
const TKP = [0.1, 0, -4.6], OV0 = [1.7, 0, -4.6], HPU = [-1.6, 0, -4.55], HLAND = [-2.9, 0, -3.9], OVG = [1.7, 0, -3.55], HST = [-1.95, 0, -4.55];
const NWIN = [9.6, 2.3, -6.75], NBP = [2.75, 0, -4.1], COPP = [-2.5, 0, -4.15], CLAND = [-2.7, 0, 0.1], HS = [-0.9, 0, -3.5], OUTL = [-0.7, .45, -6.98];
const NBW = [9.6, .75, -7.2];
const NBD = [7.6, 0, -6.35], NROOF = [9.4, 5.35, -8.35];
const S0E = [4.7, 4.4, 4.7], S0T = [0.1, 1.3, -4.6]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- turkey ----------
const RAW = hex('#f0bea6'), COOK = hex('#c2742c'), HOT = [1, .42, .16];
const TK = new Node(null, null, TKP.slice()); scene.add(TK);
TK.add(new Node('cyl', { c: hex('#c9ccd4'), out: .01, spec: .9, rim: .2 }, [0, .02, 0], [2.3, .04, 1.8]));
const TKB = new Node(null, null, [0, .06, 0]); TK.add(TKB);
const TMAT = { c: RAW.slice(), out: .012, spec: .35, rim: .12 };
TKB.add(new Node('ball', TMAT, [0, 0, 0], [1.7, 1.15, 1.35]));
for (const sz of [-1, 1]) { TKB.add(new Node('ball', TMAT, [-.1, .45, sz * .62], [.62, .38, .3])); const d = new Node(null, null, [.62, .5, sz * .34], null, [0, 0, -.85]);
  d.add(new Node('ball', TMAT, [0, 0, 0], [.42, .62, .42])); d.add(BX('#f4f0e4', [0, .62, 0], [.08, .3, .08])); d.add(new Node('ball', { c: hex('#f4f0e4'), out: .01 }, [0, .74, 0], [.17, .17, .17])); TKB.add(d); }
const CAV = BX('#2a1610', [-.84, .5, 0], [.06, .42, .5], null, { out: 0 }); TKB.add(CAV);
const OVC = new Node(null, null, [-.86, .5, 0]); OVC.add(BX('#e8e8ec', [-.12, 0, 0], [.3, .5, .56])); OVC.add(BX('#1b1b20', [-.28, .1, .12], [.04, .08, .08])); OVC.add(BX('#1b1b20', [-.28, .1, -.12], [.04, .08, .08])); TKB.add(OVC);
const TNODES = []; (function f(n) { for (const c of n.children) { if (c.mesh === 'ball' && Math.abs(c.mat.c[0] - RAW[0]) < .01 && Math.abs(c.mat.c[2] - RAW[2]) < .01) TNODES.push(c); f(c); } })(TKB);
const turkeyLook = (cook, heat) => { const c = lerp3(lerp3(RAW, COOK, clamp(cook)), HOT, clamp(heat) * .7); TNODES.forEach(n => { n.mat.c = c.slice(); n.mat.em = clamp(heat) * .75; }); };
// ---------- oven ----------
const OVN = new Node(null, null, OV0.slice(), null, [0, -Math.PI / 2, 0]); scene.add(OVN);
OVN.add(BX('#ececf0', [0, .55, 0], [1.0, 1.0, .86])); OVN.add(BX('#1b1b20', [0, 1.06, 0], [1.0, .04, .86])); OVN.add(BX('#d8d8de', [0, 1.3, -.4], [1.0, .5, .08]));
for (const [x, z] of [[-.25, -.18], [.25, -.18], [-.25, .2], [.25, .2]]) OVN.add(new Node('cyl', { c: hex('#3a3a42'), out: .005 }, [x, 1.09, z], [.3, .02, .3]));
for (let k = 0; k < 4; k++) OVN.add(new Node('cyl', { c: hex('#2a2a30'), out: .005 }, [-.36 + k * .24, 1.3, -.35], [.09, .03, .09], [Math.PI / 2, 0, 0]));
OVN.add(BX('#151318', [0, .6, .4], [.84, .72, .06], null, { out: 0 }));
const OGLOW = BX('#ff9a3a', [0, .6, .37], [.8, .66, .02], null, { em: 1, out: 0, noShadow: 1 }); OVN.add(OGLOW);
const ODOOR = new Node(null, null, [0, .2, .44]); ODOOR.add(BX('#ececf0', [0, .38, .03], [.9, .76, .06])); ODOOR.add(BX('#2a2a34', [0, .42, .065], [.6, .4, .01], null, { out: 0, spec: .9 })); ODOOR.add(BX('#a8a8b0', [0, .7, .12], [.6, .05, .05], null, { spec: .9 })); OVN.add(ODOOR);
// ---------- cord, smell, fork, drumsticks, chunks ----------
const CORD = []; for (let k = 0; k < 10; k++) { const n = BX('#1b1b20', [0, 0, 0], [.04, .04, .4], null, { out: 0 }); n.visible = false; scene.add(n); CORD.push(n); }
scene.add(BX('#f4f1e8', [OUTL[0], OUTL[1], OUTL[2] + .02], [.18, .26, .04], null, { out: .005 }));
function cord(a, b) { const N = CORD.length; let pr = a; for (let k = 1; k <= N; k++) { const u = k / N; const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * .35, lerp(a[2], b[2], u)]; p[1] = Math.max(.03, p[1]); segAt(CORD[k - 1], pr, p, .045); pr = p; } }
const SML = []; for (let k = 0; k < 22; k++) { const n = BX('#ffd9a0', [0, 0, 0], [.16, .16, .16], null, { em: .7, a: .55, out: 0, noShadow: 1, noRecv: 1 }); n.visible = false; scene.add(n); SML.push(n); }
function smell(t, a, b, al = 1) { SML.forEach((q, k) => { const u = ((k / SML.length) + t * .35) % 1; const h = Math.sin(u * Math.PI) * 2.2; q.visible = true;
  q.p = [lerp(a[0], b[0], u) + Math.sin(u * 14 + t * 3) * .25, lerp(a[1], b[1], u) + h + Math.cos(u * 11 + t * 4) * .2, lerp(a[2], b[2], u) + Math.sin(u * 9 + t * 2) * .3]; q.r = [t * 2 + k, t * 3, 0]; const s = (.12 + .1 * Math.sin(u * Math.PI)) * al; q.s = [s, s, s]; q.mat.a = .55 * Math.sin(u * Math.PI); }); }
const mkFork = () => { const f = new Node(null, null, [0, -.1, .06]); f.add(BX('#c8c8d0', [0, 0, 0], [.04, .5, .04], null, { spec: .9 })); f.add(BX('#c8c8d0', [0, .27, 0], [.16, .04, .03], null, { spec: .9 })); for (const x of [-.06, 0, .06]) f.add(BX('#c8c8d0', [x, .38, 0], [.025, .2, .025], null, { spec: .9 })); return f; };
const FORKC = mkFork(); cop.armR.end.add(FORKC); const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const FORKN = mkFork(); NB.armR.end.add(FORKN);
const mkDS = () => { const d = new Node(null, null, [0, 0, 0]); d.add(new Node('ball', { c: COOK.slice(), out: .01, spec: .35 }, [0, -.3, 0], [.4, .6, .4])); d.add(BX('#f4f0e4', [0, .32, 0], [.08, .3, .08])); d.add(new Node('ball', { c: hex('#f4f0e4'), out: .01 }, [0, .44, 0], [.17, .17, .17])); return d; };
const DSC = mkDS(); cop.armR.end.add(DSC); DSC.p = [0, -.15, .12]; DSC.r = [-1.2, 0, 0]; DSC.s = [.8, .8, .8]; const DSN = mkDS(); NB.armR.end.add(DSN); DSN.p = [0, -.15, .12]; DSN.r = [-1.2, 0, 0]; DSN.s = [.8, .8, .8];
const DSF = [mkDS(), mkDS()]; DSF.forEach(d => scene.add(d));
const BONE = new Node(null, null, [0, -.14, .08]); BONE.add(BX('#f4f0e4', [0, 0, 0], [.06, .34, .06])); for (const y of [-.18, .18]) for (const x of [-.04, .04]) BONE.add(new Node('ball', { c: hex('#f4f0e4'), out: .008 }, [x, y, 0], [.09, .09, .09])); hero.armR.end.add(BONE);
const CHK = []; for (let k = 0; k < 18; k++) { const n = new Node('ball', { c: COOK.map(v => v * (.85 + hsh(k, 7) * .3)), out: .01, spec: .3 }, [0, 0, 0], [.32, .26, .3]); n.visible = false; scene.add(n); CHK.push(n); }
const CHKL = CHK.map((_, k) => { const a = hsh(k, 1) * 6.283, r = 1.4 + hsh(k, 2) * 3.6; return [TKP[0] + Math.cos(a) * r, .1, TKP[2] + Math.sin(a) * r * .7 + 1.0]; });
const FWX = []; for (let k = 0; k < 110; k++) { const n = BX('#fff', [0, 0, 0], [.1, .1, .1], null, { em: 1, out: 0, noShadow: 1, noRecv: 1 }); n.visible = false; scene.add(n); FWX.push(n); }
function fwBurst(t, t0, c, rad, n0, n1, col, life = 1.3, sz = .12) { const d = t - t0; if (d < 0 || d > life) return; for (let k = n0; k < n1; k++) { const q = FWX[k]; q.visible = true; const a = hsh(k, 1) * 6.283, b = Math.acos(2 * hsh(k, 2) - 1); const r = rad * (1 - Math.exp(-d * 4)) * (.85 + hsh(k, 3) * .3);
    q.p = [c[0] + Math.sin(b) * Math.cos(a) * r, c[1] + Math.cos(b) * r - d * d * rad * .25, c[2] + Math.sin(b) * Math.sin(a) * r]; q.mat.c = col || [1, .35 + hsh(k, 4) * .5, .1]; const s = sz * (1 - d / life) * (Math.sin(t * 40 + k) > -.6 ? 1 : .3); q.s = [s, s, s]; } }
function steam(t, c, col, n0, n1, h = 2.2, al = .6) { for (let k = n0; k < n1; k++) { const q = puffs[k]; const f = (t * .9 + hsh(k, 1)) % 1; q.visible = true; q.p = [c[0] + (hsh(k, 2) - .5) * 1.0 + Math.sin(t * 3 + k) * .15 * f, c[1] + f * h, c[2] + (hsh(k, 3) - .5) * .8]; q.mat.c = col; q.mat.a = al * Math.sin(f * Math.PI); const s = .16 + f * .45; q.s = [s, s, s]; } }
// ---------- people ----------
const PEOPLE = [hero, cop, NB];
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const zombie = (m, t, sp = 9) => { walkPose(m, t, sp, .6); pose_(m, { sL: [-1.45 + Math.sin(t * 7) * .1, 0, .15], sR: [-1.45 - Math.sin(t * 7) * .1, 0, -.15], eL: [-.1, 0, 0], eR: [-.1, 0, 0] }); m.wob = .4; };
const sitG = (m, p, yaw) => { m.root.visible = true; m.root.p = p; m.root.r = [0, yaw, 0]; sitPose(m); m.body.p = [0, -.72, 0]; };
const pushP = (h, t) => { walkPose(h, t, 22, 1.0); pose_(h, { sL: [-1.45, 0, .3], sR: [-1.45, 0, -.3], eL: [-.25, 0, 0], eR: [-.25, 0, 0] }); h.body.r = [.42, 0, 0]; h.body.p = [0, Math.abs(Math.sin(t * 22)) * .06, 0]; h.wob = .45; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
const nbWin = (fc = 'neutral') => { NB.root.visible = true; NB.root.p = NBD.slice(); NB.root.r = [0, yawCam(NBD) - .5, 0]; setFace(NB, fc); };
const nbRoof = (fc = 'neutral') => { sitG(NB, NROOF, yawOf(NROOF, [5.0, 0, 2.0])); NB.body.p = [0, -.6, 0]; setFace(NB, fc); };
// ---------- timing ----------
const T_SPR = WD.fucking1 - .05, T_FLY = .75, T_GRABO = WD.put + .1, T_STUFF = WD.turkey2 + .05, T_HOT = WD.fucking2 - .1, T_FLOAT = WD.smelled + .1, T_COPIN = P[6] + .05, T_COPST = WD.cop6 + .55;
const T_NO = WD.no, T_JUMP = WD.fucking3 - .3, T_BOOM = WD.exploded + .05, T_DSC = P[10] + .3, T_DSN = P[10] + .45, T_HLAND = P[10] + .75;
const tkScale = t => t < T_STUFF ? 1 : 1 + .3 * eback(clamp((t - T_STUFF) / .35));
// ---------- loop intro: a bigger turkey drops from the sky, he pushes it into the oven ----------
const T_DROP = -1.35;
function intro(tt) { const h = hero; TK.visible = true; TK.p = TKP.slice(); ODOOR.r = [Math.PI / 2 * .92, 0, 0];
  if (tt < T_DROP) { const u = clamp((tt + 2.45) / (T_DROP + 2.45)); TK.p = A3(TKP, [0, 14 * (1 - u * u), 0]); TK.r = [0, 0, (1 - u) * .8]; h.root.p = HPU.slice(); h.root.r = [0, yawCam(HPU) - .4, 0]; h.head.r = [-.45, 0, 0]; proud(h); return 'wideup'; }
  TK.r = [0, 0, 0];
  if (tt < -.25) { const d = tt - T_DROP; const sq = Math.exp(-d * 6) * Math.sin(d * 28) * .35; TK.s = [1 + sq * .6, 1 - sq, 1 + sq * .6]; h.root.p = HPU.slice(); const u = clamp((tt + .7) / .45);
    h.root.r = [0, lerp(yawCam(HPU) - .4, Math.PI / 2, u), 0]; if (u > 0 && u < 1) walkPose(h, tt, 14, .8); else pose_(h, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9] }); return u > 0 ? 'squint' : 'wide'; }
  const s = Math.sin(tt * 9); TK.s = [1 - .1 - .05 * s, 1 + .07 + .04 * s, 1 + .05]; TK.p = A3(TKP, [.12 + .04 * s, 0, 0]);
  h.root.p = A3(HPU, [.12 + .04 * s, 0, 0]); h.root.r = [0, Math.PI / 2, 0]; pushP(h, tt); return 'squint'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; CORD.forEach(n => n.visible = false); SML.forEach(n => n.visible = false); FWX.forEach(n => n.visible = false); CHK.forEach(n => n.visible = false);
  TK.visible = true; TK.p = TKP.slice(); TK.s = [1, 1, 1]; TK.r = [0, 0, 0]; TKB.visible = true; OVC.visible = false; CAV.visible = true; turkeyLook(0, 0);
  OVN.visible = true; OVN.p = OV0.slice(); OVN.r = [0, -Math.PI / 2, 0]; OVN.s = [1, 1, 1]; ODOOR.r = [0, 0, 0]; OGLOW.mat.em = .9;
  FORKC.visible = FORKN.visible = false; DSC.visible = DSN.visible = false; DSF.forEach(d => d.visible = false); BONE.visible = false; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const cavP = () => { const s = TK.s[0]; return [TK.p[0] - .9 * s, .55 * s, TK.p[2]]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  if (i === 11) face = intro(t - T_END);
  // L1: way too FUCKING big: the turkey springs back, launches him; he lands on his butt (hat flies)
  if (i === 1) { ODOOR.r = [Math.PI / 2 * .92, 0, 0];
    if (t < T_SPR) { intro(t); face = 'scream'; }
    else { const d = t - T_SPR; const sq = Math.exp(-d * 5) * Math.sin(d * 30) * .3; TK.s = [1 + sq * .7, 1 - sq, 1 + sq * .7]; TK.p = A3(TKP, [-Math.exp(-d * 4) * .3, 0, 0]); ODOOR.r = [Math.PI / 2 * .92 - Math.exp(-d * 5) * Math.abs(Math.sin(d * 25)) * .5, 0, 0];
      const u = clamp(d / T_FLY); if (u < 1) { h.root.p = arc(HPU, HLAND, u, 2.2); h.root.r = [-u * 6.283, yawCam(HLAND) - .3, 0]; panic(h, t); face = 'scream'; }
      else { sitG(h, HLAND, yawCam(HLAND) - .3); pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); face = 'dizzy'; }
      const hu = clamp(d / 1.1); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(hu * Math.PI) * 2.5, HAT0[2]]; hero.hat.r = [0, hu * 12, -.32]; } }
  // L2: he lifts the oven over his head and rams it into the turkey (turkey inflates, cord plugged in)
  if (i === 2) { const tA = T_GRABO, tB = T_STUFF - .35;
    if (t < tA) { const u = clamp((t - P[2]) / (tA - P[2])); if (u < .25) { sitG(h, HLAND, yawCam(HLAND) - .3); face = 'dizzy'; } else { const p = zipTo(h, HLAND, OVG, (u - .25) / .75); face = 'squint'; late.push(() => stream(t, A3(p, [0, 1.3, 0]), sub(HLAND, OVG), 2.5, 0, 12, .6, 2.5, .45)); } }
    else if (t < tB) { const u = clamp((t - tA) / (tB - tA)); const up = clamp(u / .25); const p = lerp3(OVG, HST, clamp((u - .25) / .75)); h.root.p = p; h.root.r = [0, u < .25 ? yawCam(OVG) : yawOf(OVG, HST), 0];
      if (u > .25) walkPose(h, t, 16, .8); pose_(h, { sL: [-2.3, 0, .55], sR: [-2.3, 0, -.55], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.wob = .3; face = 'grin';
      OVN.p = A3(p, [0, lerp(0, 3.0, up), 0]); OVN.r = [0, h.root.r[1] + Math.PI, 0]; ODOOR.r = [0, 0, 0]; }
    else { const u = clamp((t - tB) / .35); h.root.p = lerp3(HST, A3(HST, [.25, 0, 0]), u); h.root.r = [0, Math.PI / 2, 0]; pose_(h, { sL: [-2.3 + u * .9, 0, .5], sR: [-2.3 + u * .9, 0, -.5], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.body.r = [u * .35, 0, 0];
      const a = A3(HST, [0, 3.0, 0]), b = cavP(); OVN.visible = u < 1; OVN.p = lerp3(a, A3(b, [.2, -.5, 0]), u * u); OVN.r = [0, -Math.PI / 2, -u * 1.2]; OVN.s = [1 - u * .55, 1 - u * .55, 1 - u * .55]; face = t > T_STUFF ? 'grin' : 'squint';
      if (t > T_STUFF) { OVC.visible = true; burst(T_STUFF, t, cavP(), [.9, .85, .8], 0, 10, .8, 1.0); } }
    TK.s = [tkScale(t), tkScale(t), tkScale(t)]; if (t > T_STUFF) late.push(() => cord(wp(OVC, [-.3, 0, 0]), OUTL)); }
  if (i >= 3 && i <= 9) { OVN.visible = false; OVC.visible = true; const s = 1.3; TK.s = [s, s, s]; late.push(() => cord(wp(OVC, [-.3, 0, 0]), OUTL)); }
  // L3: it cooks from the inside: raw -> golden, steam; he squats and watches
  if (i === 3) { const u = pu(t, 3); turkeyLook(u, 0); TK.s = [1.3 + Math.sin(t * 5) * .02, 1.3 - Math.sin(t * 5) * .02, 1.3]; steam(t, A3(TKP, [0, 1.6, 0]), [.95, .95, .97], 0, 12, 2.4, .55 * u);
    const p = [-1.7, 0, -3.5]; sitG(h, p, yawCam(p) - .1); pose_(h, { sL: [-.9, 0, .3], sR: [-.9, 0, -.3], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0] }); face = u > .55 ? 'grin' : 'neutral'; }
  // L4: and it got FUCKING hot: glows red, shakes, smoke + sparks; he jumps, hat blasts off
  if (i === 4) { const ht = clamp((t - T_HOT + .3) / .5); turkeyLook(1, ht); const sh = ht * .06; TK.p = A3(TKP, [Math.sin(t * 50) * sh, 0, Math.cos(t * 43) * sh]);
    steam(t, A3(TKP, [0, 1.6, 0]), ht > .3 ? [.25, .23, .25] : [.95, .95, .97], 0, 14, 3.0, .7); for (const t0 of [T_HOT, T_HOT + .4, T_HOT + .8, T_HOT + 1.2]) fwBurst(t, t0, A3(TKP, [0, 1.4, 0]), 1.1, 0, 40, null, .6, .1);
    const p = [-1.7, 0, -3.5]; if (t < T_HOT) { sitG(h, p, yawCam(p) - .1); pose_(h, { sL: [-.9, 0, .3], sR: [-.9, 0, -.3], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0] }); face = 'wide'; }
    else { const d = t - T_HOT; const p2 = lerp3(p, [-2.4, 0, -3.1], clamp(d / .3)); h.root.p = A3(p2, [0, Math.abs(Math.sin(d * 9)) * .9, 0]); h.root.r = [0, yawCam(p2), 0]; panic(h, t); face = 'scream';
      const hu = clamp(d / 1.6); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(hu * Math.PI) * 3.2, HAT0[2]]; hero.hat.r = [hu * 10, hu * 6, -.32]; } }
  // L5-L6: the smell drifts to the neighbor's window; he floats out nose first; the cop zips in, overshoots, comes back
  if (i >= 5 && i <= 9) turkeyLook(1, .35 + .1 * Math.sin(t * 6));
  if (i === 5 || i === 6) { late.push(() => smell(t, A3(TKP, [0, 1.6, 0]), A3(NBD, [0, 2.2, .3]))); steam(t, A3(TKP, [0, 1.6, 0]), [.95, .95, .97], 0, 8, 2.2, .4);
    const p = [-1.9, 0, -3.3]; h.root.p = p; h.root.r = [0, yawCam(p) + .2, 0]; proud(h); face = 'grin';
    const fu = clamp((t - T_FLOAT) / (P[7] - .1 - T_FLOAT)); if (t < T_FLOAT) { nbWin(t > WD.smelled - .2 ? 'closed' : 'neutral'); NB.head.r = [-.3 + Math.sin(t * 12) * .08, 0, 0]; NB.root.p = A3(NBD, [0, t > WD.smelled - .2 ? Math.abs(Math.sin(t * 8)) * .15 : 0, 0]); }
    else { NB.root.visible = true; const a = A3(NBD, [0, 1.0, 0]); const q = [lerp(a[0], NBP[0], eio(fu)), lerp(a[1], 0, fu * fu) + Math.sin(fu * Math.PI) * 1.2 + Math.sin(t * 5) * .12, lerp(a[2], NBP[2], eio(fu))];
      NB.root.p = q; const lay = fu < .85 ? 1 : 1 - (fu - .85) / .15; NB.root.r = [lay * 1.35, yawOf(a, NBP), 0]; pose_(NB, { sL: [-1.6, 0, .2], sR: [-1.6, 0, -.2], eL: [0, 0, 0], eR: [0, 0, 0] }); NB.lL.r = [Math.sin(t * 6) * .3, 0, 0]; NB.lR.r = [-Math.sin(t * 6) * .3, 0, 0]; NB.wob = .5; setFace(NB, 'closed'); }
    if (i === 6) { cop.root.visible = true; const CP = [[-15, 0, .5], [3.5, 0, .5], [-1.4, 0, .45], [-1.45, 0, -2.8], COPP];
      if (t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const q = kpath(CP, u); const k = Math.min(3, Math.floor(u * 4)); cop.root.p = q; cop.root.r = [0, yawOf(CP[k], CP[k + 1]), 0]; wheelRun(cop, t, 90, .7); setFace(cop, 'closed');
        late.push(() => stream(t, A3(q, [0, 1.3, 0]), sub(CP[k], CP[k + 1]), 3.5, 0, 16, .8, 2.5, .5)); }
      else { cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, TKP), 0]; cop.head.r = [-.3, 0, 0]; setFace(cop, 'closed'); pose_(cop, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); } } }
  // L7: everybody wants a bite: zombie walk with forks; he guards behind the turkey
  if (i === 7) { const u = pu(t, 7); cop.root.visible = true; FORKC.visible = FORKN.visible = true;
    const cp = lerp3(COPP, [-1.35, 0, -4.15], u), np = lerp3(NBP, [1.55, 0, -4.1], u); cop.root.p = cp; cop.root.r = [0, yawOf(cp, TKP) + .5, 0]; zombie(cop, t); cop.root.p = cp; setFace(cop, 'grin');
    NB.root.visible = true; NB.root.p = np; NB.root.r = [0, yawOf(np, TKP) - .5, 0]; zombie(NB, t + 1); NB.root.p = np; setFace(NB, 'grin');
    const hp = [0.1, 0, -6.0]; const hz = Math.min(1, (t - P[7]) / .35); h.root.p = lerp3([-1.9, 0, -3.3], hp, eio(hz)); h.root.r = [0, hz < 1 ? yawOf([-1.9, 0, -3.3], hp) : yawCam(hp), 0]; if (hz < 1) wheelRun(h, t, 40, .6); else pose_(h, { sL: [-.6, 0, 1.25], sR: [-.6, 0, -1.25], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); face = 'squint'; }
  // L8: "no." finger wag; FUCKING mine: jumps on top of the turkey, the shout blows them onto their butts
  if (i === 8) { cop.root.visible = NB.root.visible = true; FORKC.visible = FORKN.visible = true; const cp = [-1.35, 0, -4.15], np = [1.55, 0, -4.1]; const hp = [0.1, 0, -6.0];
    if (t < T_JUMP) { h.root.p = hp; h.root.r = [0, yawCam(hp), 0]; if (t > T_NO - .1) { pose_(h, { sR: [-2.1, 0, -.35], eR: [-.6, Math.sin(t * 22) * .6, 0], sL: [-.2, 0, .4] }); h.head.r = [0, Math.sin(t * 22) * .25, 0]; face = 'squint'; } else { pose_(h, { sL: [-.6, 0, 1.25], sR: [-.6, 0, -1.25] }); face = 'squint'; }
      cop.root.r = [0, yawOf(cp, TKP) + .5, 0]; zombie(cop, t); cop.root.p = cp; NB.root.r = [0, yawOf(np, TKP) - .5, 0]; zombie(NB, t + 1); NB.root.p = np; setFace(cop, 'grin'); setFace(NB, 'grin'); }
    else { const d = t - T_JUMP; const top = A3(TKP, [0, 1.42, 0]); const u = clamp(d / .3); h.root.p = arc(hp, top, u, 1.2); h.root.r = [0, yawCam(top), 0];
      pose_(h, { sL: [-.5 + Math.sin(t * 30) * .3, 0, 1.3], sR: [-.5 - Math.sin(t * 30) * .3, 0, -1.3], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.wob = .55; face = 'scream';
      const k = eio(clamp((d - .25) / .3)); const cp2 = lerp3(cp, [-2.3, 0, -3.9], k), np2 = lerp3(np, [2.55, 0, -3.9], k);
      sitG(cop, cp2, yawOf(cp2, TKP) + .5); sitG(NB, np2, yawOf(np2, TKP) - .5); for (const m of [cop, NB]) { m.body.r = [-.35 * k, 0, 0]; pose_(m, { sL: [-.8, 0, .9], sR: [-.8, 0, -.9] }); } setFace(cop, 'wide'); setFace(NB, 'wide');
      if (k < 1) { cop.root.p = A3(cop.root.p, [0, Math.sin(k * Math.PI) * .6, 0]); NB.root.p = A3(NB.root.p, [0, Math.sin(k * Math.PI) * .6, 0]); } } }
  // L9: it shakes... KABOOM: everybody flies, turkey chunks + oven fly
  if (i === 9) { const top = A3(TKP, [0, 1.42, 0]); FORKC.visible = FORKN.visible = true;
    if (t < T_BOOM) { const sh = clamp((t - P[9]) / (T_BOOM - P[9])); turkeyLook(1, .4 + sh * .6); const a = sh * .1; TK.p = A3(TKP, [Math.sin(t * 60) * a, 0, Math.cos(t * 47) * a]); TK.s = [1.3 + sh * .25, 1.3 + sh * .25, 1.3 + sh * .25];
      h.root.p = A3(top, [0, sh * .35, 0]); h.root.r = [0, yawCam(top), 0]; h.head.r = [.4, 0, 0]; pose_(h, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9] }); face = 'worry'; h.body.r = [Math.sin(t * 50) * a, 0, 0];
      const cp2 = [-2.3, 0, -3.9], np2 = [2.55, 0, -3.9]; sitG(cop, cp2, yawOf(cp2, TKP) + .5); sitG(NB, np2, yawOf(np2, TKP) - .5); setFace(cop, 'wide'); setFace(NB, 'wide'); for (const m of [cop, NB]) pose_(m, { sL: [-.8, 0, .9], sR: [-.8, 0, -.9] }); }
    else { const d = t - T_BOOM; TK.visible = false; burst(T_BOOM, t, A3(TKP, [0, 1.0, 0]), [.28, .25, .26], 0, 16, 2.2, 2.0); fwBurst(t, T_BOOM, A3(TKP, [0, 1.0, 0]), 3.2, 0, 110, null, 1.1, .22);
      CHK.forEach((q, k) => { const u = clamp(d / (1.2 + hsh(k, 3) * .6)); q.visible = true; q.p = arc(A3(TKP, [0, .8, 0]), CHKL[k], u, 5 + hsh(k, 4) * 4); q.r = [d * 9 + k, d * 7, 0]; });
      DSF.forEach((q, k) => { q.visible = true; q.p = A3(TKP, [k ? .6 : -.6, 1.0 + d * 9, 0]); q.r = [d * 12, d * 5, k]; });
      OVN.visible = true; OVN.p = A3(TKP, [0, .5 + d * 8 - d * d * 2, 0]); OVN.r = [d * 7, d * 4, d * 3]; ODOOR.r = [Math.abs(Math.sin(d * 14)) * 1.3, 0, 0]; OGLOW.mat.em = 0;
      h.root.p = A3(top, [0, d * 11, 0]); h.root.r = [d * 9, 0, d * 4]; panic(h, t); face = 'scream'; hero.hat.p = [HAT0[0], HAT0[1] + d * 3, HAT0[2]]; hero.hat.r = [d * 10, 0, 0];
      const cu = clamp(d / .95); cop.root.visible = true; cop.root.p = arc([-2.3, 0, -3.9], CLAND, cu, 3.5); cop.root.r = [-cu * 6.283, yawCam(CLAND), 0]; panic(cop, t); setFace(cop, 'scream');
      const nu = clamp(d / 1.05); NB.root.visible = true; NB.root.p = arc([2.55, 0, -3.9], NROOF, nu, 3.0); NB.root.r = [nu * 6.283, yawOf([2.55, 0, -3.9], NWIN), 0]; panic(NB, t); setFace(NB, 'scream');
      if (cu >= 1) { sitG(cop, CLAND, yawCam(CLAND) - .2); setFace(cop, 'dizzy'); } if (nu >= 1) { nbRoof('dizzy'); pose_(NB, { sL: [-.5, 0, .4], sR: [-.5, 0, -.4] }); } } }
  // L10: turkey everywhere: chunks lie around, drumsticks land in their hands, he falls from the sky with only a bone, oven lands upside down
  if (i === 10) { const d = t - P[10]; TK.visible = true; TKB.visible = false; OVN.visible = true; const ou = clamp((d + .3) / .5); OVN.r = [Math.PI, .4, 0]; OGLOW.mat.em = 0;
    OVN.p = A3(TKP, [0, 1.1 + 8 * (1 - ou * ou), 0]); if (ou >= 1) steam(t, A3(TKP, [0, 1.2, 0]), [.3, .28, .3], 0, 10, 2.0, .5);
    CHK.forEach((q, k) => { q.visible = true; q.p = CHKL[k].slice(); const f = clamp((d + hsh(k, 5) * .4) / .6); if (f < 1) q.p[1] = 6 * (1 - f * f); q.r = [k, k * 2, 0]; });
    sitG(cop, CLAND, yawCam(CLAND) - .2); const cu = clamp((t - T_DSC + .45) / .45); if (t < T_DSC) { setFace(cop, 'dizzy'); pose_(cop, { sR: [-1.6, 0, -.3], eR: [0, 0, 0] }); late.push(() => { DSF[0].visible = true; DSF[0].p = arc(A3(TKP, [-.6, 9, 0]), wp(cop.armR.end), cu, 0); DSF[0].r = [d * 12, d * 5, 0]; }); }
    else { DSC.visible = true; const c = Math.sin((t - T_DSC) * 14); pose_(cop, { sR: [-.7 + c * .35, 0, -.55], eR: [-1.5, 0, 0] }); setFace(cop, c > 0 ? 'grin' : 'closed'); }
    nbRoof('dizzy'); const nu = clamp((t - T_DSN + .5) / .5); if (t < T_DSN) { pose_(NB, { sR: [-1.6, 0, -.3], eR: [0, 0, 0] }); late.push(() => { DSF[1].visible = true; DSF[1].p = arc(A3(TKP, [.6, 9, 0]), wp(NB.armR.end), nu, 0); DSF[1].r = [d * 11, d * 4, 1]; }); }
    else { DSN.visible = true; const c = Math.sin((t - T_DSN) * 13); pose_(NB, { sR: [-.7 + c * .35, 0, -.55], eR: [-1.5, 0, 0], sL: [-.5, 0, .4] }); setFace(NB, c > 0 ? 'grin' : 'closed'); }
    if (t < T_HLAND) { const u = clamp((t - P[10]) / (T_HLAND - P[10])); h.root.p = A3(HS, [0, 9 * (1 - u * u), 0]); h.root.r = [0, yawCam(HS), u * 4]; panic(h, t); face = 'scream'; hero.hat.visible = false; }
    else { const dd = t - T_HLAND; sitG(h, HS, yawCam(HS) - .15); h.body.p = [0, -.72 - Math.exp(-dd * 8) * .2, 0]; BONE.visible = true; pose_(h, { sR: [-1.5, 0, -.35], eR: [-.6, 0, 0], sL: [-.3, 0, .6] }); face = dd > .5 ? 'half' : 'dizzy';
      burst(T_HLAND, t, HS, [.8, .76, .7], 0, 10, 1.2, .8); const hu = clamp((dd - .1) / .5); hero.hat.p = [HAT0[0], HAT0[1] + 5 * (1 - hu * hu), HAT0[2]]; } }
  setFace(h, face); }
