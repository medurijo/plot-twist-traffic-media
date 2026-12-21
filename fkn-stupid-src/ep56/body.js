// ===================== EP56 scene: THE FROZEN WINDSHIELD =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.p[0] > 12.5 && n.p[0] < 14.5 && z > 1 && z < 2) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
scene.children.forEach(n => { if (n.p && n.p[0] > -10.4 && n.p[0] < -8.0 && n.p[2] > -2.3 && n.p[2] < -1.5) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.02]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
let POWER = 1;
// ---------- frost on lawns/roofs (light winter look) ----------
const SNM = o => Object.assign({ c: hex('#eef2f8'), out: 0, spec: .15, rim: .12, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, o || {});
const SNY = new Node('box', SNM(), [0, .03, -4.85], [90, .08, 4.5]); scene.add(SNY);
let ROOFS = null; const roofs = () => ROOFS || (ROOFS = HOUSES.map(hn => { const r = hn.children[1]; r.mat.c = lerp3(r.mat.c, [.95, .97, 1], .7); r.mat.c2 = lerp3(r.mat.c2 || r.mat.c, [.86, .9, .96], .7); return r; }));
// ---------- places ----------
const CX0 = 1.2, CZ = 3.3; const WS = [CX0 + 1.0, 1.12, CZ];
const HP = [2.6, 0, 1.75], HP2 = [4.15, 0, 1.75], HP3 = [3.5, 0, 1.25], COPP = [5.5, 0, 0.55], PST = [-1.1, .04, 1.0], HOUSEPLUG = [-0.6, .55, -6.95];
const S0E = [10.0, 4.6, 6.8], S0T = [2.0, 1.4, 2.6]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- hero's car with frost, peephole, ice cube ----------
const HCAR = car({ body: '#3f7ad0', stripe: '#f4f1e8' }); HCAR.l1.visible = false; HCAR.l2.visible = false; scene.add(HCAR.root); HCAR.root.r = [0, Math.PI / 2, 0]; HCAR.root.p = [CX0, 0, CZ];
const FROST = BX('#eaf4fb', [0, 1.12, .985], [1.56, .44, .03], null, { em: .35, spec: .6, rim: .5, out: .004, c2: hex('#ffffff'), pat: 6, ps: 9 }); HCAR.root.add(FROST);
const HOLE = new Node('cyl', { c: hex('#3a5f7a'), out: 0, spec: .9, rim: .3 }, [.15, 1.14, 1.005], [.12, .01, .12], [Math.PI / 2, 0, 0]); HCAR.root.add(HOLE);
const GLINT = [0, 1, 2].map(k => { const n = BX('#ffffff', [-.4 + k * .4, 1.18 - k * .04, 1.0], [.05, .3, .01], [0, 0, .6], { em: 1, out: 0, noShadow: 1 }); HCAR.root.add(n); return n; });
const IB = new Node('box', { c: hex('#bfe8ff'), a: .5, spec: .95, rim: .7, em: .1, out: .012, noShadow: 1 }, [0, 1.0, -.05], [2.6, 2.3, 5.1]); HCAR.root.add(IB);
const ICL = []; for (let k = 0; k < 8; k++) { const n = new Node('cone', { c: hex('#d8f2ff'), a: .7, spec: .9, rim: .6, em: .1, out: 0 }, [-1.05 + (k % 2) * 2.1, 2.08, -2.1 + Math.floor(k / 2) * 1.4], [.34, .55 + (k % 3) * .2, .34], [0, 0, (k % 2 ? -.3 : .3)]); HCAR.root.add(n); ICL.push(n); }
const PUD = new Node('cyl', { c: hex('#7fb8e0'), a: .75, spec: 1, rim: .4, out: 0, noShadow: 1 }, [CX0, .02, CZ], [6, .02, 4]); scene.add(PUD);
// ---------- props ----------
const SCRP = new Node(null, null, [0, 0, 0]); SCRP.add(BX('#e2b23c', [0, -.22, .04], [.07, .36, .07])); const BLADE = BX('#3fa0d8', [0, -.46, .04], [.34, .1, .04]); SCRP.add(BLADE); hero.armR.end.add(SCRP);
const mkKettle = () => { const k = new Node(null, null, [0, 0, 0]); k.add(new Node('cyl', { c: hex('#d8302c'), spec: .7, rim: .2, out: .01 }, [0, 0, 0], [.34, .15, .34])); k.add(new Node('cyl', { c: hex('#9aa0aa'), spec: 1, out: .005 }, [0, .16, 0], [.2, .03, .2]));
  k.add(BX('#1b1b20', [0, .27, 0], [.06, .08, .3])); k.add(BX('#d8302c', [0, .08, .22], [.06, .06, .2], [-.7, 0, 0])); return k; };
const KET = mkKettle(); hero.armR.end.add(KET); KET.p = [0, -.12, -.32]; KET.r = [Math.PI / 2, 0, 0];
const KETW = mkKettle(); scene.add(KETW);
const mkHammer = () => { const h = new Node(null, null, [0, 0, 0]); h.add(BX('#8a5a3a', [0, 0, 0], [.07, .6, .07])); h.add(BX('#5a5e66', [0, .3, 0], [.12, .12, .32], null, { spec: .9 })); return h; };
const HAM = mkHammer(); hero.armR.end.add(HAM); HAM.p = [0, -.32, .05]; HAM.r = [Math.PI, 0, 0];
const HAMF = mkHammer(); scene.add(HAMF);
const mkDryer = () => { const d = new Node(null, null, [0, 0, 0]); d.add(new Node('cyl', { c: hex('#ee6fa8'), spec: .5, rim: .2, out: .01 }, [0, 0, 0], [.22, .16, .22], [Math.PI / 2, 0, 0]));
  d.add(new Node('cyl', { c: hex('#2a2a30'), out: .01 }, [0, 0, .22], [.13, .08, .13], [Math.PI / 2, 0, 0])); d.add(new Node('cyl', { c: hex('#f4f1e8'), out: 0 }, [0, 0, -.165], [.18, .01, .18], [Math.PI / 2, 0, 0]));
  d.add(BX('#ee6fa8', [0, -.2, -.04], [.08, .3, .09], [.25, 0, 0])); return d; };
const HDR = mkDryer(); hero.armR.end.add(HDR); HDR.p = [0, -.12, .12]; HDR.r = [Math.PI / 2, 0, 0]; HDR.s = [1.5, 1.5, 1.5];
const STANDS = [[-0.6, 1.35], [0.7, 1.3], [2.0, 1.3], [4.35, 2.4], [4.4, 3.6], [3.2, 5.4], [1.8, 5.45], [0.4, 5.45], [-1.9, 3.3]].map(([x, z]) => { const s = new Node(null, null, [x, 0, z]); s.add(new Node('cyl', { c: hex('#2a2a30'), out: .01 }, [0, .03, 0], [.5, .03, .5])); s.add(BX('#9aa0aa', [0, .7, 0], [.05, 1.4, .05], null, { spec: .8 }));
  const d = mkDryer(); d.p = [0, 1.55, 0]; d.s = [1.6, 1.6, 1.6]; s.add(d); s.d = d; scene.add(s); return s; });
const STRIP = BX('#f4f1e8', PST, [.6, .08, .16]); scene.add(STRIP);
const CORD = []; for (let k = 0; k < 40; k++) { const n = BX('#1b1b20', [0, 0, 0], [.035, .035, 1], null, { out: 0, noShadow: 1 }); n.visible = false; scene.add(n); CORD.push(n); }
let cordN = 0; const cord = pts => { for (let k = 0; k < pts.length - 1; k++) { if (cordN >= CORD.length) return; segAt(CORD[cordN++], pts[k], pts[k + 1], .035); } };
const WAT = []; for (let k = 0; k < 16; k++) { const n = new Node('box', { c: hex('#9fd8f4'), a: .75, spec: 1, rim: .4, em: .15, out: 0, noShadow: 1 }, [0, 0, 0], [.1, .1, .3]); n.visible = false; scene.add(n); WAT.push(n); }
const waterArc = (a, b, fr, ice) => { const n = WAT.length; for (let k = 0; k < n - 1; k++) { const u0 = k / (n - 1), u1 = (k + 1) / (n - 1); if (u1 > fr) { WAT[k].visible = false; continue; }
    const p0 = arc(a, b, u0, .35), p1 = arc(a, b, u1, .35); segAt(WAT[k], p0, p1, ice ? .14 : .09); WAT[k].mat.c = ice ? hex('#d8f2ff') : hex('#9fd8f4'); WAT[k].mat.em = ice ? .25 : .15; } WAT[n - 1].visible = false; };
const STRC = (c, n0, n1) => { for (let k = n0; k < n1; k++) STRK[k].mat.c = c; };
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const PEOPLE = [hero, cop, NB];
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const cheer = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 18) * .25, 0, 1.1], sR: [-2.3 - Math.sin(t * 18) * .25, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .45; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
// ---------- timing ----------
const T_TAP = WD.thin + .05, T_HOLE = WD.tiny, T_POUR = WD.poured, T_FRZ = WD.fucking2 - .08, T_SLIP = WD.cube - .05;
const T_HIT = P[4] + .75, T_BNC = WD.bounced - .05, T_PLUG = WD.plugged, T_TEN = WD.ten - .05, T_POW = WD.out + .05;
const T_COPIN = P[8] + .05, T_COPST = WD.yell - .25, T_HOT = WD.hot9 - .1, T_MELT = WD.melted - .05, T_PWR = WD.finally + .05;
const scrapeA = t => t < P[1] ? 0 : t < WD.hour ? 0 : 1;
// ---------- loop intro: frosted windshield, he stares at it with his scraper ----------
const frostIn = tt => tt < -2.6 ? 0 : clamp((tt + 2.6) / 2.0);
function intro(t) { const h = hero; h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, WS) + .35, 0]; SCRP.visible = true; FROST.s = [1.56, .44 * eio(frostIn(t)), .03]; FROST.visible = frostIn(t) > .01; HOLE.visible = false;
  const tap = t - T_TAP; if (tap > 0 && tap < .5) { pose_(h, { sR: [-1.55 + Math.sin(clamp(tap / .25) * Math.PI) * .25, 0, -.15], eR: [-.2, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); }
  else pose_(h, { sR: [-.5, 0, -.25], eR: [-.6, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); h.head.r = [0, -.15, 0];
  if (t < -.3) return frostIn(t) > .3 ? 'wide' : 'neutral'; return t > WD.ice0 ? 'half' : 'squint'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; WAT.forEach(w => w.visible = false); CORD.forEach(c => c.visible = false); cordN = 0;
  pcar.root.visible = false; HCAR.root.p = [CX0, 0, CZ]; FROST.visible = true; FROST.s = [1.56, .44, .03]; HOLE.visible = false; HOLE.s = [.12, .01, .12]; GLINT.forEach(g => g.visible = false);
  IB.visible = false; IB.s = [2.6, 2.3, 5.1]; IB.p = [0, 1.0, -.05]; ICL.forEach(c => c.visible = false); PUD.visible = false; SCRP.visible = false; BLADE.s = [.34, .1, .04]; KET.visible = false; KETW.visible = false; HAM.visible = false; HAMF.visible = false; HDR.visible = false;
  STANDS.forEach(s => { s.visible = false; s.s = [1, 1, 1]; s.d.r = [0, 0, 0]; }); STRIP.visible = false; POWER = 1; roofs(); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const CUBEC = [CX0, 1.0, CZ]; const KP = A3(HP2, [-.55, 1.45, .75]), KSP = A3(KP, [-.32, .14, .12]);
const aimStand = (s, tgt) => { const p = A3(s.p, [0, 1.55, 0]); const d = sub(tgt, p); s.d.r = [-Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(d[0], d[2]) - (s.r ? s.r[1] : 0), 0]; return p; };
const nozzle = s => { const p = A3(s.p, [0, 1.55, 0]); const d = norm(sub(CUBEC, p)); return [A3(p, d.map(v => v * .5)), d]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  if (i === 11) face = intro(t - T_END);
  // L1: scrape scrape scrape for an hour; the blade wears down; a tiny peephole; rage hop
  if (i === 1) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, WS) + .1, 0]; SCRP.visible = true; const fast = t < WD.fucking1 - .2;
    const sc = Math.sin(t * (fast ? 34 : 6)); pose_(h, { sR: [-1.45 + sc * .18, 0, -.25 + sc * .25], eR: [-.25, 0, 0], sL: [-.4, 0, .5], eL: [-.8, 0, 0] }); h.body.r = [.12, 0, sc * .05]; h.wob = .3;
    BLADE.s = [.34 * (1 - .75 * clamp((t - P[1]) / (WD.tiny - P[1]))), .1, .04]; HOLE.visible = t > T_HOLE - .1; HOLE.s = [.12, .01, .12];
    face = fast ? 'squint' : 'scream'; if (t > WD.fucking1 - .1) { h.root.p = A3(HP, [0, Math.abs(Math.sin(t * 10)) * .45, 0]); rage(h, t); h.root.r = [0, yawCam(HP) - .3, 0]; } }
  // L2: he pours a kettle of hot water over the windshield (steam)
  if (i === 2) { h.root.p = HP2.slice(); h.root.r = [0, yawOf(HP2, WS) + .2, 0]; HOLE.visible = true; KET.visible = true; const pu = clamp((t - T_POUR) / .35);
    pose_(h, { sR: [-1.25 - pu * .25, 0, -.1], eR: [-.2, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); KET.r = [Math.PI / 2 + pu * .6, 0, 0]; face = 'grin';
    if (t > T_POUR) late.push(() => { const sp = wp(KET, [0, .14, .34]); waterArc(sp, [WS[0] + .05, WS[1] + .15, WS[2] - .2], clamp((t - T_POUR) / .3), false); burst(T_POUR + .3, t, [WS[0] + .2, 1.3, WS[2]], [.95, .95, 1], 0, 10, 1.2, 1.4); }); }
  // L3: KRRK - the whole car freezes into an ice cube; the water arc freezes with the kettle; he yanks, the handle snaps, butt flop
  if (i === 3) { HOLE.visible = true; const fz = clamp((t - T_FRZ) / .3);
    if (t < T_FRZ) { h.root.p = HP2.slice(); h.root.r = [0, yawOf(HP2, WS) + .2, 0]; KET.visible = true; pose_(h, { sR: [-1.5, 0, -.1], eR: [-.2, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); face = 'grin';
      late.push(() => { const sp = wp(KET, [0, .14, .34]); waterArc(sp, [WS[0] + .05, WS[1] + .15, WS[2] - .2], 1, false); }); }
    else { IB.visible = true; IB.s = [2.6, 2.3, 5.1].map(v => v * eback(fz)); ICL.forEach(c => c.visible = fz >= 1); 
      if (t < T_SLIP) { h.root.p = A3(HP2, [Math.sin(t * 40) * .03, 0, 0]); h.root.r = [0, yawOf(HP2, WS) + .2, 0]; KET.visible = true; pose_(h, { sR: [-1.5, 0, -.1], eR: [-.2, 0, 0], sL: [-1.5, 0, .2], eL: [-.2, 0, 0] }); h.body.r = [-.35 + Math.sin(t * 30) * .08, 0, 0]; h.wob = .5; face = 'scream';
        late.push(() => { const sp = wp(KET, [0, .14, .34]); waterArc(sp, [WS[0] + .05, WS[1] + .15, WS[2] - .2], 1, true); }); }
      else { const d = t - T_SLIP; const fp = A3(HP2, [.9, 0, -.6]); const u = clamp(d / .35); h.root.p = arc(HP2, fp, u, .6); h.root.r = [0, yawCam(fp) - .2, 0]; sitPose(h); h.body.p = [0, -.78, 0]; pose_(h, { sL: [-1.3, 0, .9], sR: [-1.3, 0, -.9], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = u < 1 ? 'scream' : 'dizzy';
        KETW.visible = true; KETW.p = KP; KETW.r = [0, -1.2, 0]; late.push(() => waterArc(KSP, [WS[0] + .05, WS[1] + .15, WS[2] - .2], 1, true)); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(clamp(d / .6) * Math.PI) * 1.0, HAT0[2]]; }
      burst(T_FRZ, t, [CX0 + 1.5, 1.5, CZ - 1], [.9, .97, 1], 0, 14, 2.2, 1.2); } }
  const cube = i >= 4 && i <= 9; if (cube) { IB.visible = true; ICL.forEach(c => c.visible = true); HOLE.visible = true; const kw = i <= 8 || (i === 9 && t < T_MELT); KETW.visible = kw; KETW.p = KP; KETW.r = [0, -1.2, 0]; if (kw) late.push(() => waterArc(KSP, [WS[0] + .05, WS[1] + .15, WS[2] - .2], 1, true)); }
  // L4: hammer: TINK, he vibrates; the hammer bounces back, BONKs his head, flies off over the fence (crash)
  if (i === 4) { const hp = [4.6, 0, 2.3]; h.root.p = hp; h.root.r = [0, yawOf(hp, [CX0 + 2.6, 1, CZ]) + .45, 0];
    if (t < T_BNC) { HAM.visible = true; const sw = clamp((t - (T_HIT - .3)) / .3); const vib = t > T_HIT ? Math.exp(-(t - T_HIT) * 3) : 0;
      pose_(h, { sR: [-2.7 + eio(sw) * 1.45 + Math.sin(t * 60) * vib * .2, 0, -.2], eR: [-.2, 0, 0], sL: [-.2 + Math.sin(t * 60) * vib * .5, 0, .9], eL: [-.5, 0, 0] }); h.body.r = [Math.sin(t * 70) * vib * .12, 0, Math.sin(t * 55) * vib * .15]; h.wob = .1 + vib * .9; face = t > T_HIT ? 'wide' : 'squint'; }
    else { const d = t - T_BNC; pose_(h, { sR: [-1.0, 0, -.2], eR: [-.4, 0, 0], sL: [-.2, 0, .9], eL: [-.5, 0, 0] }); HAMF.visible = true; const head = A3(hp, [0, 3.1, 0]);
      if (d < .35) { const u = d / .35; HAMF.p = arc(A3(hp, [-.6, 1.3, .6]), head, u, 1.6); HAMF.r = [u * 9, 0, 0]; face = 'wide'; }
      else { const u = clamp((d - .35) / .8); HAMF.p = arc(head, [12, 4.5, -6], u, 2.5); HAMF.r = [u * 14, u * 4, 0]; face = 'dizzy'; hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(clamp((d - .35) / .7) * Math.PI) * 1.2, HAT0[2]]; hero.hat.r = [0, 0, -.32 + (d - .35) * 8]; h.body.r = [0, 0, Math.sin(t * 9) * .12]; h.wob = .5; } } }
  // L5: he plugs in one hair dryer (long cord to the house) and blows at the cube: one drip
  const dryCord = (pts) => late.push(() => cord(pts));
  if (i >= 5 && i <= 10) { STRIP.visible = true; dryCord([PST, [-1.4, .04, -1.0], [-1.45, .04, -2.5], [-1.0, .04, -5.0], [-0.6, .04, -6.9], HOUSEPLUG]); }
  if (i === 5 || i === 6 || i === 7) { h.root.p = HP3.slice(); const tg = [CX0 + 2.6, 1.1, CZ - .6]; h.root.r = [0, yawOf(HP3, tg) + .35, 0]; HDR.visible = true;
    pose_(h, { sR: [-1.45 + Math.sin(t * 9) * .05, 0, .15], eR: [-.1, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); face = i === 7 && t > T_POW ? 'half' : 'grin';
    late.push(() => { const a = wp(HDR, [0, 0, .3]); const b = wp(HDR, [0, 0, -.3]); cord([b, A3(b, [-.3, -1.2, -.2]), [b[0] - 1.0, .04, b[2] - .3], PST]); if (POWER > .5) { stream(t, a, sub(tg, a), 1.6, 0, 10, .25, 1.6, .5); STRC([1, .7, .4], 0, 10); } }); }
  // L6: TEN hair dryers on stands pop up around the cube, cords everywhere
  if (i === 6 || i === 7) { STANDS.forEach((s, k) => { const ap = clamp((t - T_TEN - k * .1) / .2); if (i === 6 && ap <= 0) return; s.visible = true; s.s = i === 6 ? [1, 1, 1].map(v => v * eback(ap)) : [1, 1, 1]; aimStand(s, CUBEC);
      if (i === 7 && t > T_POW) s.d.r = [s.d.r[0] + .7 * clamp((t - T_POW) / .4), s.d.r[1], 0];
      late.push(() => { cord([A3(s.p, [0, .04, 0]), [lerp(s.p[0], PST[0], .5), .04, lerp(s.p[2], PST[2], .5) + (k % 2 ? .3 : -.3)], PST]); if (POWER > .5 && (i === 6 && ap >= 1 || i === 7)) { const [o, d] = nozzle(s); const n0 = 10 + (k % 3) * 10; stream(t, o, d, 1.6, n0, n0 + 10, .2, 1.6, .45); STRC([1, .7, .4], n0, n0 + 10); } }); }); }
  if (i === 7 && t > T_POW) { POWER = 0; burst(T_POW, t, A3(PST, [0, .2, 0]), [.2, .2, .22], 0, 12, .8, 1.4); }
  if (i >= 8 && i <= 9) { POWER = 0; STANDS.forEach(s => { s.visible = true; aimStand(s, CUBEC); s.d.r = [s.d.r[0] + .7, s.d.r[1], 0]; }); }
  // L8: the cop sprints in and starts yelling
  if (i === 8 || i === 9) { cop.root.visible = true; HDR.visible = true; h.root.p = HP3.slice(); h.root.r = [0, yawOf(HP3, COPP) - .55, 0]; pose_(h, { sR: [-.4, 0, -.2], eR: [-.6, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); face = 'worry';
    late.push(() => { const b = wp(HDR, [0, 0, -.3]); cord([b, A3(b, [-.3, -1.2, -.2]), [b[0] - 1.0, .04, b[2] - .3], PST]); });
    if (i === 8 && t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const p = zipTo(cop, [14, 0, .6], COPP, u, 90); late.push(() => stream(t, A3(p, [.6, 1.3, 0]), [1, 0, 0], 4, 0, 16, .8, 2.5, .5)); STRC([1, 1, 1], 0, 16); setFace(cop, 'squint'); }
    else { cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, HP3) + .35, 0]; argue(cop, t, i === 9 ? 1.4 : 1, 3); setFace(cop, Math.sin(t * 14) > 0 ? 'scream' : 'talksq'); } }
  // L9: so much hot air: a steaming blast from the cop's mouth; hero bends back in the gale, hat flies; the cube melts -> SPLOOSH
  if (i === 9) { const hot = t > T_HOT; if (hot) { const mo = wp(cop.head, [0, .25, .3]); const tg = [CX0 + 1.8, 1.2, CZ - .9]; late.push(() => { stream(t, mo, sub(tg, mo), 4.2, 0, 30, 1.0, 2.2, .8); STRC([1, .78, .55], 0, 30); });
      h.body.r = [-.35 + Math.sin(t * 25) * .05, 0, 0]; h.wob = .7; face = 'squint'; hero.hat.p = [HAT0[0] - (t - T_HOT) * 3, HAT0[1] + (t - T_HOT) * 2.5, HAT0[2]]; hero.hat.r = [0, 0, -.32 + (t - T_HOT) * 10]; if (t - T_HOT > 1.0) hero.hat.visible = false; }
    const mu = clamp((t - T_HOT - .3) / (T_MELT - T_HOT - .3)); if (t < T_MELT) { IB.s = [2.6 - mu * .3, 2.3 * (1 - mu * .35), 5.1 - mu * .3]; IB.p = [0, 1.0 - mu * .4, -.05]; burst(T_HOT + .5, t, [CX0 + 1.5, 2.0, CZ - .5], [.95, .95, 1], 0, 8, 1.4, 1.6); }
    else { const d = t - T_MELT; IB.visible = false; ICL.forEach(c => c.visible = false); FROST.visible = false; HOLE.visible = false; PUD.visible = true; const g = eback(clamp(d / .4)); PUD.s = [3 + g * 5.5, .02, 3 + g * 3.5]; PUD.p = [CX0, .02 + Math.max(0, .4 - d) * .5, CZ - .6];
      burst(T_MELT, t, [CX0 + 1, 1.0, CZ], [.62, .82, .95], 0, 16, 2.6, 1.0); } }
  // L10: clear windshield - he cheers, the cop drips in the puddle; the power comes back on
  if (i === 10) { PUD.visible = true; PUD.s = [8.5, .02, 6.5]; PUD.p = [CX0, .02, CZ - .6]; FROST.visible = false; GLINT.forEach(g => g.visible = true); HDR.visible = false;
        POWER = t > T_PWR ? 1 : 0; const hp = [2.7, 0, 1.6]; h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 8)) * .5, 0]); h.root.r = [0, yawCam(hp) - .25, 0]; cheer(h, t); face = 'grin'; hero.hat.visible = true;
    cop.root.visible = true; cop.root.p = COPP.slice(); cop.root.r = [0, yawCam(COPP) - .6, 0]; proud(cop); setFace(cop, 'half'); cop.body.p = [0, 0, 0];
    burst(P[10], t, A3(COPP, [0, 2.5, 0]), [.62, .82, .95], 0, 6, .4, -1.5);  }
  setFace(h, face); }
