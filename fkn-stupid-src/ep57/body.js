// ===================== EP57 scene: SANTA IN THE CHIMNEY =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
R.mesh('mound', Geo.lathe([[.5, 0], [.46, .3], [.36, .62], [.2, .88], [1e-4, 1]], 22));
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
const CH = [1.9, 7.33, -8.6]; const roofY = z => 4 + (-7.03 - z);
const HP = [-0.6, 0, -4.4], SL = [1.5, 0, -4.3], SACKY = [-1.1, 0, -4.9], COPP = [-2.4, 0, -4.0], HP2 = [-0.2, 0, -4.1];
const LAD0 = [3.4, 0, -6.35], LADT = [3.4, 4.25, -7.15];
const S0E = [6.6, 4.9, 6.4], S0T = [0.9, 3.7, -5.5]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- chimney + ladder + mound ----------
const CHN = new Node(null, null, [CH[0], 0, CH[2]]); CHN.add(BX('#9a6a52', [0, 6.2, 0], [.85, 2.0, .85], null, { c2: hex('#7a4a3a'), pat: 6, ps: 4 })); CHN.add(BX('#6b4a3a', [0, 7.25, 0], [1.0, .14, 1.0])); CHN.add(BX('#141218', [0, 7.33, 0], [.6, .04, .6], null, { out: 0 }));
CHN.add(BX('#f4f8fc', [0, 7.36, .38], [1.02, .08, .24], null, { out: 0 })); scene.add(CHN);
const LAD = new Node(null, null, LAD0); for (const sx of [-.32, .32]) LAD.add(BX('#c9a06a', [sx, 2.25, 0], [.09, 4.5, .09])); for (let k = 0; k < 11; k++) LAD.add(BX('#b08a58', [0, .4 + k * .4, 0], [.64, .06, .07])); LAD.r = [-.18, 0, 0]; scene.add(LAD);
const MND = new Node('mound', SNM({ pat: 0 }), [SL[0], -.05, SL[2]], [1.9, .7, 1.9]); scene.add(MND);
// ---------- Santa ----------
LAY.santa = Object.assign({}, LAY.cop2, { bg: '#f2c4aa', stache: [232, 220, 150] });
for (const [k, v] of Object.entries({ neutral: {}, wide: { e: 'wide', m: 'o' }, squint: { e: 'squint', m: 'frown', brow: 1 }, talk: { m: 'open' }, grin: { m: 'grin' }, scream: { e: 'wide', m: 'open' }, dizzy: { e: 'closed', m: 'o' }, half: { e: 'half' }, closed: { e: 'closed' } })) faceTex('santa_' + k, LAY.santa, v);
const SAN = man({ id: 'santa', shape: 'wide', seed: 5, skin: '#f2c4aa', shirt: '#d8302c', pants: '#d8302c', shoe: '#1b1b20' }); scene.add(SAN.root);
SAN.body.add(new Node('ball', { c: hex('#d8302c'), out: .01, spec: .15, rim: .1 }, [0, .82, .12], [.9, .95, .78])); SAN.body.add(BX('#1b1b20', [0, 1.18, .2], [.82, .14, .62])); SAN.body.add(BX('#e8c040', [0, 1.18, .52], [.2, .17, .03], null, { spec: .8 }));
SAN.body.add(BX('#f4f1e8', [0, 1.38, .19], [.1, .62, .02])); for (const sg of [-1, 1]) SAN.body.add(BX('#f4f1e8', [sg * .15, .97, 0], [.18, .08, .2]));
SAN.head.add(BX('#f4f1e8', [0, -.02, .26], [.82, .34, .14], null, { c2: hex('#e4e8ee'), pat: 6, ps: 6 })); SAN.head.add(BX('#f4f1e8', [0, -.2, .24], [.5, .2, .1]));
const SHAT = new Node(null, null, [0, SAN.capY - .02, 0]); SHAT.add(new Node('cyl', { c: hex('#f4f1e8'), out: .01 }, [0, .04, 0], [.88, .1, .54])); const STIP = new Node(null, null, [0, .08, 0], null, [0, 0, -.4]);
STIP.add(new Node('cone', { c: hex('#d8302c'), out: .01 }, [0, 0, 0], [.46, .7, .46])); STIP.add(new Node('ball', { c: hex('#f4f1e8'), out: .01 }, [0, .66, 0], [.18, .18, .18])); SHAT.add(STIP); SAN.head.add(SHAT);
const mkSack = () => { const s = new Node(null, null, [0, 0, 0]); s.add(new Node('ball', { c: hex('#8a5a3a'), out: .01, spec: .05, c2: hex('#7a4c30'), pat: 6, ps: 3 }, [0, 0, 0], [1.2, 1.3, 1.2])); s.add(new Node('cyl', { c: hex('#d8302c'), out: .01 }, [0, 1.28, 0], [.2, .08, .2])); s.add(new Node('cone', { c: hex('#8a5a3a'), out: .01 }, [0, 1.3, 0], [.4, .3, .4])); return s; };
const SACK = mkSack(); scene.add(SACK);
const mkGift = () => { const g = new Node(null, null, [0, 0, 0]); g.add(BX('#2f9a5a', [0, 0, 0], [.5, .4, .5])); g.add(BX('#ffd23a', [0, 0, 0], [.52, .42, .1], null, { out: 0 })); g.add(BX('#ffd23a', [0, 0, 0], [.1, .42, .52], null, { out: 0 }));
  const lid = new Node(null, null, [0, .2, 0]); lid.add(BX('#2f9a5a', [0, .04, 0], [.56, .1, .56])); lid.add(BX('#ffd23a', [0, .1, 0], [.25, .14, .1], null, { out: 0 })); g.add(lid); g.lid = lid; g.add(BX('#f4f1e8', [.28, .05, .1], [.02, .16, .22], null, { out: .004 })); return g; };
const GIFT = mkGift(); hero.armR.end.add(GIFT); GIFT.p = [0, -.32, .08];
const GIFTW = mkGift(); scene.add(GIFTW);
const COAL = new Node('ball', { c: hex('#26242a'), out: .01, spec: .6, rim: .2 }, [0, -.2, .08], [.32, .3, .3]); hero.armR.end.add(COAL);
const LIST = BX('#f4f1e8', [0, -.6, .05], [.4, 1.2, .02], null, { out: .004, c2: hex('#b8b0a0'), pat: 5, ps: 14 }); SAN.armL.end.add(LIST);
const PAPER = []; for (let k = 0; k < 12; k++) { const n = BX(['#2f9a5a', '#ffd23a', '#d8302c'][k % 3], [0, 0, 0], [.22, .02, .18], null, { out: 0, noShadow: 1 }); n.visible = false; scene.add(n); PAPER.push(n); }
const CUFF = BX('#9aa0aa', [0, 0, 0], [.04, .04, 1], null, { spec: 1, out: .003 }); scene.add(CUFF);
const CUFFR = [0, 1].map(() => { const n = new Node('cyl', { c: hex('#9aa0aa'), spec: 1, out: .003 }, [0, 0, 0], [.16, .03, .16]); scene.add(n); return n; });
const cuffs = (a, b) => { segAt(CUFF, a, b, .035); CUFFR[0].visible = CUFFR[1].visible = true; CUFFR[0].p = a; CUFFR[1].p = b; };
// ---------- people ----------
const PEOPLE = [hero, cop, SAN];
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const pointUp = (h, t) => { pose_(h, { sR: [-2.4, 0, -.9], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const climb = (m, t) => { const a = t * 22; pose_(m, { sL: [-2.3 + Math.sin(a) * .5, 0, .3], sR: [-2.3 - Math.sin(a) * .5, 0, -.3], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); m.lL.r = [-.8 - Math.sin(a) * .6, 0, 0]; m.lR.r = [-.8 + Math.sin(a) * .6, 0, 0]; m.lL.k = m.lR.k = .8; m.wob = .3; };
const legsUp = (m, p, t, yaw = 0, kick = 1) => { m.root.visible = true; m.root.p = A3(p, [0, 2.05, 0]); m.root.r = [Math.PI, yaw, 0]; const a = t * 11; m.lL.r = [Math.sin(a) * .5 * kick, 0, -.25]; m.lR.r = [-Math.sin(a) * .5 * kick, 0, .25]; m.sL.r = [0, 0, .1]; m.sR.r = [0, 0, -.1]; m.wob = .4; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
// in the chimney, head first: only the legs stick out (out = metres of leg above the rim)
const inChim = (t, out, kick = 1, st = 1) => { SAN.root.visible = true; SAN.root.p = [CH[0], CH[1] + out, CH[2]]; SAN.root.r = [Math.PI, .4, 0]; SAN.root.s = [1, st, 1]; const a = t * 12; SAN.lL.r = [Math.sin(a) * .5 * kick, 0, -.3]; SAN.lR.r = [-Math.sin(a) * .5 * kick, 0, .3]; SAN.wob = .45; };
// ---------- timing ----------
const T_BIG = WD.fucking1 - .1, T_LAD = WD.climbed - .1, T_GRAB = WD.pulled - .1, T_POP = WD.popped, T_LAND = WD.cork + .15, T_CUFF = WD.arrested5 + .1;
const T_DIG = WD.searched, T_OUTG = WD.present - .15, T_OPEN = WD.opened + .05, T_COAL = WD.coal8 - .05, T_LIST = WD.lump, T_COPIN = P[9] + .05, T_COPST = WD.sprinted + .65, T_HCUFF = WD.arrested10 + .1;
// ---------- loop intro: Santa climbs the ladder, walks to the chimney, dives in head first ----------
const SANPATH = [A3(LAD0, [0, 0, .7]), LAD0, LADT, [2.9, roofY(-7.6) + .05, -7.6], [CH[0] + .2, roofY(-7.95) + .05, -7.95]];
function santaIntro(tt) { if (tt < -.75) { const u = clamp((tt + 3.3) / 2.5); const p = kpath(SANPATH, u); SAN.root.visible = true; SAN.root.p = p; const k = Math.min(3, Math.floor(u * 4));
    SAN.root.r = [0, k < 2 ? Math.PI : yawOf(SANPATH[k], SANPATH[k + 1]), 0]; if (k === 1) climb(SAN, tt); else walkPose(SAN, tt, 14, .9); setFace(SAN, 'grin'); SACK.p = A3(p, [.4, 1.6, -.5]); SACK.s = [.8, .8, .8]; return; }
  if (tt < -.25) { const u = (tt + .75) / .5; SAN.root.visible = true; SAN.root.p = arc([CH[0] + .2, roofY(-7.95) + .05, -7.95], [CH[0], CH[1] + 1.4, CH[2]], u, 1.0); SAN.root.r = [u * Math.PI, .4, 0]; pose_(SAN, { sL: [-2.6, 0, .3], sR: [-2.6, 0, -.3] }); setFace(SAN, 'grin'); return; }
  inChim(tt, 1.4 - clamp((tt + .25) / 4) * .35, 1); }
function intro(t) { const h = hero; h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .5, 0]; h.head.r = [-.5, 0, 0]; proud(h); santaIntro(t); return t > WD.chimney ? 'wideup' : 'up'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; CUFF.visible = false; CUFFR.forEach(n => n.visible = false); PAPER.forEach(n => n.visible = false);
  pcar.root.visible = false; SACK.visible = true; SACK.p = [3.0, roofY(-8.6) - .1, -8.6]; SACK.s = [1, 1, 1]; SACK.r = [0, 0, 0]; GIFT.visible = false; GIFT.lid.p = [0, .2, 0]; GIFT.lid.r = [0, 0, 0]; GIFTW.visible = false; COAL.visible = false; LIST.visible = false; LIST.s = [.4, 1.2, .02]; LIST.p = [0, -.6, .05];
  SHAT.visible = true; SHAT.p = [0, SAN.capY - .02, 0]; SHAT.r = [0, 0, 0]; roofs(); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); flakes(t, [1, 0, -2]); return L; }
const sitSnow = (m, p, yaw) => { m.root.visible = true; m.root.p = p; m.root.r = [0, yaw, 0]; sitPose(m); m.body.p = [0, -.62, 0]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  if (i === 11) face = intro(t - T_END);
  // L1: the giant sack: Santa (legs out) tugs it; at FUCKING it puffs up huge
  if (i === 1) { inChim(t, 1.05, 1.4); const g = 1 + eback(clamp((t - T_BIG) / .3)) * .9; SACK.s = [g, g, g]; SACK.r = [0, 0, Math.sin(t * 6) * .06]; SACK.p = [3.0 + (g - 1) * 1.45, roofY(-8.6) - .1, -8.6];
    h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .5, 0]; h.head.r = [-.5, 0, 0]; proud(h); face = t > T_BIG ? 'wideup' : 'up'; }
  // L2: that's breaking and entering: he points up, rage hop
  if (i === 2) { inChim(t, .95, 1.2); SACK.s = [1.9, 1.9, 1.9]; SACK.p = [4.3, roofY(-8.6) - .1, -8.6]; h.root.p = A3(HP, [0, t > WD.entering ? Math.abs(Math.sin(t * 10)) * .4 : 0, 0]); h.root.r = [0, yawCam(HP) - .2, 0];
    if (t > WD.entering) { rage(h, t); face = 'scream'; } else { pointUp(h, t); face = 'squint'; } }
  // L3: zips up the ladder onto the ridge behind the chimney, grabs the boots and pulls (legs stretch)
  const HPATH = [HP, LAD0, LADT, [2.6, roofY(-7.9), -7.9], [CH[0] + .1, 6.25, -9.45]];
  if (i === 3) { SACK.s = [1.9, 1.9, 1.9]; SACK.p = [4.3, roofY(-8.6) - .1, -8.6]; const u = clamp((t - T_LAD) / (T_GRAB - T_LAD));
    if (t < T_GRAB) { inChim(t, .9, 1.2); const p = kpath(HPATH, u); h.root.p = p; const k = Math.min(3, Math.floor(u * 4)); h.root.r = [0, k === 1 ? Math.PI : yawOf(HPATH[k], HPATH[k + 1]), 0]; if (k === 1) climb(h, t); else wheelRun(h, t, 40, .6); face = 'squint'; late.push(() => stream(t, A3(p, [0, 1.3, 0]), [0, -.3, 1], 2.5, 0, 12, .6, 2.5, .45)); }
    else { const pu = clamp((t - T_GRAB) / (pend(3) - T_GRAB)); inChim(t, .9 + pu * .35, .4, 1 + pu * .25); h.root.p = [CH[0] + .1, 6.25, -9.45]; h.root.r = [0, 0, 0]; pose_(h, { sL: [-2.2, 0, .25], sR: [-2.2, 0, -.25], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.body.r = [-.3 - pu * .15 + Math.sin(t * 30) * .05, 0, 0]; h.wob = .5; face = 'squint'; } }
  // L4: POP! Santa shoots out like a cork (soot cloud), flies into the yard head-first; he tumbles backwards off the ridge; the sack falls on Santa
  if (i === 4) { SACK.s = [1.9, 1.9, 1.9]; SACK.p = [4.3, roofY(-8.6) - .1, -8.6];
    if (t < T_POP) { inChim(t, 1.25, .4, 1.25); h.root.p = [CH[0] + .1, 6.25, -9.45]; pose_(h, { sL: [-2.2, 0, .25], sR: [-2.2, 0, -.25] }); h.body.r = [-.5 + Math.sin(t * 30) * .06, 0, 0]; h.wob = .6; face = 'scream'; }
    else { const d = t - T_POP; const u = clamp(d / (T_LAND - T_POP)); burst(T_POP, t, [CH[0], CH[1] + .4, CH[2]], [.18, .17, .2], 0, 16, 1.6, 2.2);
      if (u < 1) { SAN.root.visible = true; SAN.root.p = arc([CH[0], CH[1] + .3, CH[2]], A3(SL, [0, 2.05, 0]), u, 4.5); SAN.root.r = [Math.PI + u * 4 * Math.PI, .4, 0]; panic(SAN, t); setFace(SAN, 'scream'); SHAT.p = [0, SAN.capY + .2 + u * .5, 0]; }
      else { legsUp(SAN, SL, t, .4); }
      const v = clamp(d / .9); h.root.p = arc([CH[0] + .1, 6.25, -9.45], [CH[0] + .6, 3.2, -11.5], v, 1.2); h.root.r = [-v * 5, 0, 0]; panic(h, t); face = 'scream'; h.root.visible = v < 1;
      const sv = clamp((d - 1.2) / .6); if (sv > 0) { SACK.p = arc([4.3, roofY(-8.6) - .1, -8.6], SACKY, sv, 2.0); SACK.r = [sv * 5, 0, sv * 3]; SACK.s = [1.9 - sv * .4, 1.9 - sv * .4, 1.9 - sv * .4]; } } }
  // L5: he arrests Santa (sitting dizzy in the snow) - cuffs
  if (i >= 5) { SACK.p = SACKY.slice(); SACK.s = [1.5, 1.5, 1.5]; SACK.r = [0, 0, .1]; }
  if (i === 5) { const u = clamp((t - P[5]) / .4); if (t < P[5] + .4) { legsUp(SAN, SL, t, .4); } else { sitSnow(SAN, A3(SL, [0, 0, .35]), yawCam(SL) - .5); setFace(SAN, 'dizzy'); pose_(SAN, { sL: [-.6, 0, .6], sR: [-1.0, 0, -.5], eR: [-.3, 0, 0] }); }
    const p = lerp3([1.5, 0, -6.6], HP2, eio(u)); h.root.p = p; h.root.r = [0, u < 1 ? yawOf([1.5, 0, -6.6], HP2) : yawCam(HP2) + .3, 0]; if (u < 1) wheelRun(h, t, 40, .6); else { pose_(h, { sL: [-1.0, 0, -.4], eL: [-.3, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] }); }
    face = t > T_CUFF ? 'grin' : 'squint'; if (t > T_CUFF) late.push(() => cuffs(wp(h.armL.end), wp(SAN.armR.end))); }
  const sanSit = (fc = 'half') => { sitSnow(SAN, A3(SL, [0, 0, .35]), yawCam(SL) - .5); setFace(SAN, fc); pose_(SAN, { sL: [-.6, 0, .6], sR: [-1.0, 0, -.5], eR: [-.3, 0, 0] }); };
  // L6: searches the giant sack: digs, the sack deflates; ONE present with his name on it
  if (i === 6) { sanSit('half'); h.root.p = [-0.25, 0, -4.15]; h.root.r = [0, yawOf([-0.25, 0, -4.15], SACKY) + .9, 0]; late.push(() => cuffs(wp(h.armL.end), wp(SAN.armR.end)));
    if (t < T_OUTG) { const dg = Math.sin(t * 26); pose_(h, { sR: [-1.2 + dg * .4, 0, -.2 + dg * .2], eR: [-.4, 0, 0], sL: [-.6, 0, .6], eL: [-.4, 0, 0] }); h.body.r = [.35, 0, 0]; face = 'squint'; SACK.r = [Math.sin(t * 14) * .08, 0, .1 + Math.sin(t * 11) * .08]; }
    else { const u = clamp((t - T_OUTG) / .3); SACK.s = [1.5, 1.5 * (1 - .7 * u), 1.5]; GIFT.visible = true; pose_(h, { sR: [-2.3, 0, -.9], eR: [-.2, 0, 0], sL: [-.6, 0, .6], eL: [-.4, 0, 0] }); face = t > WD.name - .1 ? 'wide' : 'grin'; h.root.r = [0, yawCam(HP2) + .2, 0]; } }
  if (i >= 7) SACK.s = [1.5, .45, 1.5];
  // L7: opens it: lid flies, paper confetti (CRIME #2)
  if (i === 7) { sanSit(t > T_OPEN ? 'wide' : 'half'); const p = [-0.25, 0, -4.15]; h.root.p = p; h.root.r = [0, yawCam(p) + .2, 0]; late.push(() => cuffs(wp(h.armL.end), wp(SAN.armR.end)));
    GIFT.visible = true; pose_(h, { sR: [-1.45, 0, -.3], eR: [-.3, 0, 0], sL: [-1.2, 0, .5], eL: [-.4, 0, 0] }); face = 'grin';
    if (t > T_OPEN) { const d = t - T_OPEN; GIFT.lid.p = [0, .2 + d * 3.2 - d * d * 3, d * 1.2]; GIFT.lid.r = [d * 8, 0, d * 3]; face = 'wide';
      late.push(() => { const o = wp(GIFT, [0, .3, 0]); PAPER.forEach((q, k) => { const a = hsh(k, 1) * 6.283, f = clamp(d / 1.4); q.visible = d < 2.2; q.p = [o[0] + Math.cos(a) * f * 1.6, o[1] + f * 2.2 - f * f * 2.8 + .1, o[2] + Math.sin(a) * f * 1.6]; q.r = [d * 7 + k, d * 5, k]; }); }); } }
  // L8: COAL. A lump of FUCKING coal: he holds it up and screams; Santa unrolls the NAUGHTY list
  if (i === 8) { sanSit('grin'); const p = [-0.25, 0, -4.15]; h.root.p = A3(p, [0, t > WD.fucking3 - .1 ? Math.abs(Math.sin(t * 10)) * .4 : 0, 0]); h.root.r = [0, yawCam(p) + .2, 0]; late.push(() => cuffs(wp(h.armL.end), wp(SAN.armR.end)));
    COAL.visible = true; pose_(h, { sR: [-2.3, 0, -1.15], eR: [-.2, 0, 0], sL: [-.8, 0, .6], eL: [-.4, 0, 0] }); face = t > WD.fucking3 - .1 ? 'scream' : 'wide'; if (t > WD.fucking3 - .1) h.wob = .5;
    GIFTW.visible = true; GIFTW.p = [.5, .2, -3.4]; GIFTW.r = [0, .7, .3]; GIFTW.lid.visible = false;
    if (t > T_LIST) { const u = eio(clamp((t - T_LIST) / .6)); LIST.visible = true; LIST.s = [.4, .3 + u * 1.9, .02]; LIST.p = [0, -.15 - u * .95, .05]; pose_(SAN, { sL: [-1.6, 0, .4], eL: [0, 0, 0] }); } }
  // L9-L10: the cop sprints in through the gate and arrests HIM; Santa is free again
  const COPPATH = [[9, 0, .6], [-1.4, 0, .4], [-1.45, 0, -2.6], COPP];
  if (i >= 9) { GIFTW.visible = true; GIFTW.p = [.5, .2, -3.4]; GIFTW.r = [0, .7, .3]; GIFTW.lid.visible = false; }
  if (i === 9 || i === 10) { const p = [-0.25, 0, -4.15]; h.root.p = p; COAL.visible = true; cop.root.visible = true;
    if (i === 9) { sanSit('grin'); pose_(SAN, { sL: [-1.6, 0, .4], eL: [0, 0, 0] }); LIST.visible = true; LIST.s = [.4, 2.2, .02]; LIST.p = [0, -1.1, .05]; late.push(() => cuffs(wp(h.armL.end), wp(SAN.armR.end)));
      h.root.r = [0, yawCam(p) + .2, 0]; pose_(h, { sR: [-2.3, 0, -1.15], eR: [-.2, 0, 0], sL: [-.8, 0, .6], eL: [-.4, 0, 0] }); face = 'wide';
      if (t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const q = kpath(COPPATH, u); const k = Math.min(2, Math.floor(u * 3)); cop.root.p = q; cop.root.r = [0, yawOf(COPPATH[k], COPPATH[k + 1]), 0]; wheelRun(cop, t, 90, .7); setFace(cop, 'squint');
        late.push(() => stream(t, A3(q, [0, 1.3, 0]), sub(COPPATH[k], COPPATH[k + 1]), 3.5, 0, 16, .8, 2.5, .5)); }
      else { cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, p) + .6, 0]; pose_(cop, { sR: [-1.6, 0, -.2], eR: [0, 0, 0] }); setFace(cop, 'squint'); } }
    else { const su = clamp((t - P[10]) / .5); SAN.root.visible = true; const sp = A3(SL, [0, 0, .35]); SAN.root.p = sp; SAN.root.r = [0, yawCam(SL) - .5, 0]; if (su < 1) { sitPose(SAN); SAN.body.p = [0, -.62 * (1 - su), 0]; } proud(SAN); setFace(SAN, 'grin');
      cop.root.p = A3(COPP, [.9, 0, 0]); cop.root.r = [0, yawOf(cop.root.p, p) + .55, 0]; pose_(cop, { sL: [-1.1, 0, .3], eL: [-.3, 0, 0], sR: [-.3 + Math.sin(t * 9) * .2, 0, -.5], eR: [-.8, 0, 0] }); setFace(cop, t > WD.assaulting ? 'talksq' : 'squint');
      h.root.r = [0, yawCam(p) - .1, 0]; pose_(h, { sR: [-.9, 0, -.4], eR: [-.4, 0, 0], sL: [-1.0, 0, .3], eL: [-.3, 0, 0] }); face = t > T_HCUFF ? 'half' : 'worry'; if (t > T_HCUFF) late.push(() => cuffs(wp(h.armL.end), wp(cop.armL.end))); } }
  setFace(h, face); }
