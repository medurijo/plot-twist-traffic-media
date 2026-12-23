// ===================== EP60 scene: THE GINGERBREAD HOUSE =====================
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
R.mesh('gdrop', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .12], [.44, .5], [.3, .82], [.12, .98], [1e-4, 1]], 28));
for (const who of ['med', 'med2', 'cop2']) for (const [k, v] of Object.entries({ grin: { m: 'grin' }, scream: { e: 'wide', m: 'open' }, dizzy: { e: 'closed', m: 'o' }, wideup: { e: 'wide', m: 'o', ly: -1.3 } })) faceTex(who + '_' + k, LAY[who], v);
// ---------- places ----------
const TBL = [0.3, 0, -4.4], TOPY = 1.15, SM = .2, SHP = [0.3, TOPY + .04, -4.4];
const HP = [-0.35, 0, -5.45], GBC = [0, 0, -5.3], HPG = [-3.5, 0, -3.15];
const NBD = [7.6, 0, -6.35];
const S0E = [3.7, 3.8, 3.4], S0T = [0.0, 1.5, -4.7]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- table ----------
const TAB = new Node(null, null, TBL.slice()); scene.add(TAB);
const TTOP = BX('#a8763e', [0, TOPY - .04, 0], [1.7, .08, 1.15]); TAB.add(TTOP); TAB.add(BX('#f4f1e8', [0, TOPY + .002, 0], [1.5, .01, .95], null, { c2: hex('#e3263a'), pat: 5, ps: 6, out: 0 }));
const TLEG = []; for (const [x, z] of [[-.75, -.48], [.75, -.48], [-.75, .48], [.75, .48]]) { const l = BX('#7a5230', [x, TOPY / 2 - .04, z], [.08, TOPY - .08, .08]); TAB.add(l); TLEG.push(l); }
// ---------- gingerbread house (local: 4 wide, 3 deep, ridge y 3.9) ----------
const GBR = new Node(null, null, [0, 0, 0]); scene.add(GBR);
const GB = new Node(null, null, [0, 0, 0]); GBR.add(GB);
const GBW = new Node(null, null, [0, 0, 0]); GB.add(GBW); const GBRF = new Node(null, null, [0, 0, 0]); GB.add(GBRF); const GBDC = new Node(null, null, [0, 0, 0]); GB.add(GBDC);
const GING = '#b8692c', GING2 = '#8c4a1c', ICE = '#fbf8f2';
GBW.add(BX(GING, [0, 1.2, 0], [4, 2.4, 3], null, { c2: hex(GING2), pat: 6, ps: 4, spec: .15 }));
GBW.add(BX(GING, [0, 2.4, 0], [2.0, 2.0, 2.9], [0, 0, Math.PI / 4]));
GBW.add(BX('#5a2c10', [0, .75, 1.52], [.8, 1.5, .06])); GBW.add(BX(ICE, [0, 1.52, 1.55], [1.0, .1, .06])); for (const x of [-.45, .45]) GBW.add(BX(ICE, [x, .75, 1.55], [.1, 1.5, .06]));
GBW.add(new Node('ball', { c: hex('#ffd23a'), out: .01, em: .3 }, [.24, .7, 1.56], [.12, .12, .08]));
for (const x of [-1.35, 1.35]) { GBW.add(BX('#ffcf6a', [x, 1.45, 1.52], [.75, .7, .04], null, { em: .85, out: 0 })); GBW.add(BX(ICE, [x, 1.45, 1.555], [.08, .78, .04])); GBW.add(BX(ICE, [x, 1.45, 1.555], [.8, .08, .04])); GBW.add(BX(ICE, [x, 1.05, 1.56], [.9, .1, .08])); }
for (const z of [-.7, .7]) { GBW.add(BX('#ffcf6a', [2.02, 1.45, z], [.04, .7, .7], null, { em: .85, out: 0 })); GBW.add(BX('#ffcf6a', [-2.02, 1.45, z], [.04, .7, .7], null, { em: .85, out: 0 })); }
for (let k = 0; k < 9; k++) GBW.add(BX(ICE, [-1.9 + k * .475, .12, 1.53], [.3, .08, .05]));
const RA = .72, RL = 2.85;
for (const sg of [-1, 1]) { const sl = new Node(null, null, [sg * Math.cos(RA) * RL / 2, 3.9 - Math.sin(RA) * RL / 2, 0], null, [0, 0, -sg * RA]); sl.add(BX('#7a3c16', [0, 0, 0], [RL, .2, 3.5], null, { c2: hex('#5e2c10'), pat: 6, ps: 5 }));
  sl.add(BX(ICE, [0, .13, 0], [RL, .06, 3.55], null, { a: 1, c2: hex('#e9e4da'), pat: 6, ps: 5, out: 0 })); for (let k = 0; k < 7; k++) { const d = BX(ICE, [-sg * RL / 2 + sg * .02, -.18, -1.5 + k * .5], [.14, .28 + (k % 2) * .14, .14]); sl.add(d); }
  for (let k = 0; k < 6; k++) sl.add(new Node('ball', { c: hex(['#e3263a', '#3fb24a', '#ffd23a', '#3a7be0', '#f08aa8', '#ffffff'][k]), out: .01, spec: .6 }, [-RL * .3 + k * 0, .12, -1.45 + k * .58], [.26, .22, .26]));
  GBRF.add(sl); }
GBRF.add(BX(ICE, [0, 3.88, 0], [.28, .22, 3.6]));
for (const [x, z] of [[-2.05, 1.55], [2.05, 1.55]]) { GBDC.add(new Node('cyl', { c: hex('#e3263a'), c2: hex('#ffffff'), pat: 5, ps: 7, out: .01 }, [x, 0, z], [.22, 2.3, .22])); const hk = new Node(null, null, [x - Math.sign(x) * .22, 2.3, z]); hk.add(new Node('cyl', { c: hex('#e3263a'), out: .01 }, [0, 0, 0], [.22, .45, .22], [0, 0, Math.sign(x) * 1.2])); GBDC.add(hk); }
for (const sg of [-1, 1]) for (let k = 0; k < 5; k++) GBDC.add(new Node('ball', { c: hex(['#e3263a', '#3fb24a', '#ffd23a', '#3a7be0', '#f08aa8'][(k + (sg > 0 ? 2 : 0)) % 5]), out: .01, spec: .6 }, [sg * (2.05), .3 + k * .45, -1.5], [.22, .22, .22]));
const GD = new Node('gdrop', { c: hex('#e3263a'), out: .012, spec: .9, rim: .25 }, [0, 3.86, 0], [1.6, 1.4, 1.6]); GB.add(GD);
// bites (dark holes) on the giant house: [eaterIdx, local pos, side]
const BITES = []; const mkBite = (p, side) => { const n = new Node('ball', { c: hex('#4a240c'), out: 0, spec: 0 }, p, side ? [.26, .5, .62] : [.62, .5, .26]); n.visible = false; GB.add(n); BITES.push(n); return n; };
// ---------- gumdrops ----------
const GDF = new Node('gdrop', { c: hex('#e3263a'), out: .01, spec: .9, rim: .25 }, [0, 0, 0], [.32, .28, .32]); scene.add(GDF);
const GDB = new Node(null, null, [0, 0, 0]); GDB.add(new Node('gdrop', { c: hex('#e3263a'), out: .012, spec: .9, rim: .25 }, [0, 0, 0], [1.9, 1.7, 1.9])); for (let k = 0; k < 14; k++) { const a = hsh(k, 1) * 6.283, y = .2 + hsh(k, 2) * 1.2; const r = .95 * (1 - y / 1.9) ; GDB.add(BX('#ffffff', [Math.sin(a) * r, y, Math.cos(a) * r], [.06, .06, .06], null, { em: .4, out: 0 })); } scene.add(GDB);
// ---------- icing bag, stream, blob ----------
const BAGN = new Node(null, null, [0, -.06, .05]); BAGN.add(new Node('cone', { c: hex('#f4f1e8'), out: .01, spec: .3 }, [0, 0, 0], [.32, .5, .32], [Math.PI, 0, 0])); BAGN.add(BX('#e3263a', [0, .02, 0], [.3, .06, .3])); hero.armR.end.add(BAGN);
const ISTR = []; for (let k = 0; k < 10; k++) { const n = BX(ICE, [0, 0, 0], [.05, .05, .3], null, { out: 0 }); n.visible = false; scene.add(n); ISTR.push(n); }
function istream(a, b, w) { const N = ISTR.length; let pr = a; for (let k = 1; k <= N; k++) { const u = k / N; const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * .12, lerp(a[2], b[2], u)]; segAt(ISTR[k - 1], pr, p, w); pr = p; } }
const ICB = new Node('ball', { c: hex(ICE), out: .012, spec: .4, rim: .15 }, [0, 0, 0], [.1, .1, .1]); scene.add(ICB);
const DRIP = []; for (let k = 0; k < 8; k++) { const n = BX(ICE, [0, 0, 0], [.12, .3, .12], null, { spec: .4 }); n.visible = false; scene.add(n); DRIP.push(n); }
const DRIPX = [[-.7, .58], [-.2, .58], [.35, .58], [.75, .3], [.75, -.2], [-.75, .1], [.1, -.58], [-.5, -.58]];
// ---------- crumbs ----------
const CRM = []; for (let k = 0; k < 48; k++) { const n = BX(k % 3 ? GING : GING2, [0, 0, 0], [.09, .07, .09], null, { out: 0, noShadow: 1 }); n.visible = false; scene.add(n); CRM.push(n); }
function crumbs(t, pos, n0, n1, dir = [0, 0, 1], sp = 1) { for (let k = n0; k < n1; k++) { const q = CRM[k]; const f = (t * 1.8 * sp + hsh(k, 1)) % 1; q.visible = true; const a = hsh(k, 2) * 6.283;
  q.p = [pos[0] + dir[0] * f * 1.2 + Math.cos(a) * f * .7, pos[1] + f * 1.1 - f * f * 2.6, pos[2] + dir[2] * f * 1.2 + Math.sin(a) * f * .7]; q.r = [f * 9 + k, f * 7, 0]; const s = 1.3 - f * .5; q.s = [.09 * s, .07 * s, .09 * s]; } }
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const CR = [man({ id: 'med', shape: 'disc', seed: 11, skin: SK.med, shirt: '#3fa36a', pants: '#2a2a30', shoe: '#1b1b20' }), man({ id: 'med2', shape: 'box', seed: 12, skin: SK.med2, shirt: '#c04a7a', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#2a2a30' }),
  man({ id: 'pilot', shape: 'can', seed: 13, skin: '#e8b48f', shirt: '#e07a2a', pants: '#2b3a55', shoe: '#1d1d22', hair: '#c8a050' }), man({ id: 'cop2', shape: 'wide', seed: 14, skin: SK.hero, shirt: '#8a5ac0', pants: '#2a2a30', shoe: '#1b1b20', hair: '#3a2a20' })];
CR.forEach(m => { scene.add(m.root); const h = new Node(null, null, [0, m.capY - .02, 0], null, [-.15, 0, .15]); h.add(new Node('cone', { c: hex('#e3263a'), out: .01 }, [0, 0, 0], [.46, .55, .46])); h.add(new Node('cyl', { c: hex('#fbf8f2'), out: .005 }, [0, -.04, 0], [.5, .1, .5])); h.add(new Node('ball', { c: hex('#fbf8f2'), out: .005 }, [0, .5, 0], [.14, .14, .14])); m.head.add(h); });
const PEOPLE = [hero, cop, NB, ...CR];
// eaters: [man, spot, yaw, side, bite local pos list, start time key]
const EAT = [[NB, [2.6, 0, -4.4], -Math.PI / 2], [cop, [-2.6, 0, -4.3], Math.PI / 2], [CR[0], [-1.2, 0, -3.3], Math.PI], [CR[1], [1.25, 0, -3.3], Math.PI], [CR[2], [2.6, 0, -5.9], -Math.PI / 2], [CR[3], [-2.6, 0, -5.9], Math.PI / 2]];
const BITEL = EAT.map(([m, sp, yaw], j) => [0, 1, 2].map(k => { const side = Math.abs(Math.sin(yaw)) > .5; const lx = sp[0] - GBC[0], lz = sp[2] - GBC[2]; const y = 2.0 - k * .38 + (k === 1 ? .1 : 0);
  return side ? mkBite([Math.sign(lx) * 2.0, y - .25, lz + (k - 1) * .4], 1) : mkBite([lx + (k - 1) * .45, y - .25, 1.5], 0); }));
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const sitG = (m, p, yaw) => { m.root.visible = true; m.root.p = p; m.root.r = [0, yaw, 0]; sitPose(m); m.body.p = [0, -.72, 0]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
const chomp = (m, t, k = 0) => { const c = Math.sin(t * 16 + k); m.head.r = [.25 + c * .18, 0, 0]; m.body.r = [.22, 0, 0]; pose_(m, { sL: [-1.3, 0, .35], sR: [-1.3, 0, -.35], eL: [-.9, 0, 0], eR: [-.9, 0, 0] }); setFace(m, c > 0 ? 'talk' : 'closed'); m.wob = .3; };
const ridgeW = () => wp(GB, [0, 3.86, 0]);
// ---------- timing ----------
const T_FALL = WD.fell, T_GRAB = P[3] + .3, T_PLACE = P[3] + .85, T_SQ = WD.icing3 - .2, T_CAVE = WD.caved, T_GDROP = WD.fucking2 + .12;
const T_NBIN = P[8] + .08, T_NBST = P[8] + .55, T_COPIN = P[9] + .05, T_COPST = WD.cop9 + .3, T_CRIN = WD.whole - .1, T_CRST = WD.whole + .35;
const T_GONE = WD.except - .1, T_ROLL = WD.gumdrop10 + .1, T_SQUISH = T_ROLL + .45;
const BITE_T = [[WD.bite, WD.bite + .55, WD.bite + 1.1], [T_COPST + .1, T_COPST + .6, T_COPST + 1.1], [T_CRST + .05, T_CRST + .5, T_CRST + .95], [T_CRST + .15, T_CRST + .6, T_CRST + 1.05], [T_CRST + .25, T_CRST + .7, T_CRST + 1.15], [T_CRST + .3, T_CRST + .8, T_CRST + 1.25]];
const EIN = [[T_NBIN, T_NBST, NBD], [T_COPIN, T_COPST, null], [T_CRIN, T_CRST, [-6, 0, 0.6]], [T_CRIN + .05, T_CRST + .05, [7, 0, 0.6]], [T_CRIN + .1, T_CRST + .1, [9, 0, -5.5]], [T_CRIN + .12, T_CRST + .12, [-9, 0, -5.0]]];
const COPPATH = [[-15, 0, .5], [-1.4, 0, .5], [-1.4, 0, -2.8], [-2.6, 0, -4.3]];
// ---------- house helpers ----------
function smallHouse(parts = 3, sq = 1) { GBR.visible = true; GBR.p = SHP.slice(); GBR.r = [0, 0, 0]; GBR.s = [SM, SM * sq, SM]; GBW.visible = parts >= 1; GBRF.visible = parts >= 2; GBDC.visible = parts >= 3; }
function giant(s = 1, sy = 1) { GBR.visible = true; GBR.p = GBC.slice(); GBR.r = [0, 0, 0]; GBR.s = [s, s * sy, s]; GD.visible = false; }
// ---------- loop intro: he zips around the table and builds the house ----------
function intro(tt) { const h = hero; TAB.visible = true;
  if (tt < -.45) { const u = clamp((tt + 2.45) / 2.0); const parts = u < .12 ? 0 : u < .4 ? 1 : u < .62 ? 2 : 3; smallHouse(parts); GD.visible = tt > -.75;
    const st = [.12, .4, .62].reduce((a, v) => u > v ? v : a, 0); const pop = u > .12 ? 1 + .25 * Math.exp(-(u - st) * 25) * Math.sin((u - st) * 60) : 1; GBR.s = [SM * pop, SM * pop, SM * pop];
    if (tt > -.75) { const g = clamp((tt + .75) / .15); GD.p = [0, 3.86 + (1 - g) * 4, 0]; } else GD.p = [0, 3.86, 0];
    const a = u * 6.283 * 2.2 + 1.2; const p = [TBL[0] + Math.cos(a) * 1.5, 0, TBL[2] + Math.sin(a) * 1.05]; h.root.p = p; h.root.r = [0, -a, 0]; wheelRun(h, tt, 70, .7); late.push(() => stream(tt, A3(p, [0, 1.3, 0]), [Math.sin(a), 0, -Math.cos(a)], 2.0, 0, 12, .6, 2.5, .45)); return 'grin'; }
  smallHouse(3); GD.p = [0, 3.86, 0]; const d = tt + .45; h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .25, 0]; proud(h); h.body.p = [0, Math.max(0, Math.sin(clamp(d / .3) * Math.PI)) * .25, 0]; return 'grin'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; CRM.forEach(n => n.visible = false); ISTR.forEach(n => n.visible = false); DRIP.forEach(n => n.visible = false); BITES.forEach(n => n.visible = false);
  TAB.visible = true; TAB.p = TBL.slice(); TTOP.p = [0, TOPY - .04, 0]; smallHouse(3); GD.visible = true; GD.p = [0, 3.86, 0]; GD.r = [0, 0, 0]; GDF.visible = false; GDB.visible = false; GDB.r = [0, 0, 0]; GDB.s = [1, 1, 1]; BAGN.visible = false; ICB.visible = false; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const GDG = [2.05, 0, -4.15];  // where the small gumdrop ends on the ground
function gdFall(t) { const d = t - T_FALL; const r0 = [SHP[0], SHP[1] + 3.86 * SM, SHP[2]], e = [SHP[0] + 2.1 * SM, SHP[1] + 2.0 * SM, SHP[2] + .1], tb = [.95, TOPY + .02, -4.25], g1 = [1.6, 0, -4.2];
  if (d < .3) return { p: lerp3(r0, e, d / .3), r: d * 6 }; if (d < .55) { const u = (d - .3) / .25; return { p: [lerp(e[0], tb[0], u), lerp(e[1], tb[1], u * u), lerp(e[2], tb[2], u)], r: d * 8 }; }
  if (d < .9) { const u = (d - .55) / .35; return { p: arc(tb, g1, u, .5), r: d * 10 }; } const u = clamp((d - .9) / .5); const p = lerp3(g1, GDG, eio(u)); p[1] = Math.abs(Math.sin(u * Math.PI * 2)) * .15 * (1 - u); return { p, r: 3 + u * 4 }; }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  if (i === 11) face = intro(t - T_END);
  // L1: the gumdrop wobbles, slides off the roof, bounces off the table onto the lawn
  if (i === 1) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .25, 0]; proud(h); face = 'grin';
    if (t < T_FALL) { const w = clamp((t - P[1] - .3) / .8); GD.r = [0, 0, Math.sin(t * 22) * .25 * w]; if (w > .3) { face = 'neutral'; h.head.r = [0, .3, 0]; } }
    else { GD.visible = false; GDF.visible = true; const g = gdFall(t); GDF.p = g.p; GDF.r = [0, 0, -g.r]; face = t > WD.off - .1 ? 'wide' : 'neutral'; pose_(h, { sL: [-.4, 0, .5], sR: [-.4, 0, -.5] }); h.head.r = [.3, .5, 0]; } }
  // L2: rage hop, the table shakes, hat pops
  if (i === 2) { GD.visible = false; GDF.visible = true; GDF.p = GDG.slice(); GDF.r = [0, 0, -7];
    const d = t - P[2]; const hop = Math.abs(Math.sin(d * 8.5)); h.root.p = A3(HP, [0, hop * .7, 0]); h.root.r = [0, yawCam(HP) - .15, 0]; pose_(h, { sL: [-.35 + hop * .5, 0, 1.0], sR: [-.35 + hop * .5, 0, -1.0], eL: [-.9, 0, 0], eR: [-.9, 0, 0] }); h.wob = .45;
    face = t > WD.fucking1 - .1 ? 'scream' : 'squint'; const ld = Math.exp(-((d * 8.5) % Math.PI) * 2.5); GBR.p = A3(SHP, [0, ld * .06, 0]); GDF.p = A3(GDG, [0, ld * .1, 0]);
    if (t > WD.fucking1 - .05) { const hu = clamp((t - WD.fucking1 + .05) / 1.2); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(hu * Math.PI) * 2.2, HAT0[2]]; hero.hat.r = [0, hu * 12, -.32]; } }
  // L3: zip, grab the gumdrop, put it back, glue it with the icing bag
  if (i === 3) { const A = HP, Bp = [1.6, 0, -4.15];
    if (t < T_GRAB) { GD.visible = false; GDF.visible = true; GDF.p = GDG.slice(); GDF.r = [0, 0, -7]; const p = zipTo(h, A, Bp, (t - P[3]) / (T_GRAB - P[3])); face = 'squint'; late.push(() => stream(t, A3(p, [0, 1.3, 0]), sub(A, Bp), 2.0, 0, 12, .6, 2.5, .45)); }
    else if (t < T_PLACE) { GD.visible = false; GDF.visible = true; const u = (t - T_GRAB) / (T_PLACE - T_GRAB); const p = zipTo(h, Bp, A, u); h.root.r = [0, yawOf(Bp, A), 0]; pose_(h, { sR: [-2.3, 0, -.4], eR: [-.2, 0, 0] }); face = 'squint'; late.push(() => { GDF.p = A3(wp(h.armR.end), [0, .15, 0]); GDF.r = [0, 0, 0]; }); }
    else { const u = clamp((t - T_PLACE) / .3); h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .25, 0];
      if (t < T_PLACE + .35) { GD.visible = u >= 1; GDF.visible = u < 1; pose_(h, { sR: [-1.4, 0, -.2], eR: [-.5, 0, 0] }); late.push(() => { GDF.p = lerp3(A3(wp(h.armR.end), [0, .15, 0]), [SHP[0], SHP[1] + 3.86 * SM, SHP[2]], u); }); face = 'squint'; }
      else { BAGN.visible = true; const sq = t > T_SQ; pose_(h, { sR: [-1.25 + (sq ? Math.sin(t * 20) * .05 : 0), 0, -.15], eR: [-.6, 0, 0], sL: [-.3, 0, .5] }); face = sq ? 'grin' : 'neutral';
        if (sq) { const g = clamp((t - T_SQ) / 1.2); ICB.visible = true; const rw = SHP[1] + 3.86 * SM; const s = .08 + g * .22; ICB.p = [SHP[0], rw - .02, SHP[2]]; ICB.s = [s, s * .7, s]; late.push(() => istream(wp(BAGN, [0, -.5, 0]), [SHP[0], rw + s * .5, SHP[2]], .05)); } } } }
  // L4: way too much icing: the blob swells over the house, drips off the table
  if (i === 4) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .25, 0]; BAGN.visible = true; const g = eio(clamp((t - P[4] + .1) / (pend(4) - P[4]))); const sh = Math.sin(t * 30);
    pose_(h, { sR: [-1.25 + sh * .08, 0, -.15], eR: [-.6, 0, 0], sL: [-1.2, 0, .3], eL: [-.8, 0, 0] }); h.body.r = [sh * .04, 0, sh * .05]; h.wob = .4; face = g > .6 ? 'wide' : 'grin'; BAGN.s = [1 + sh * .1, 1 - sh * .08, 1 + sh * .1];
    ICB.visible = true; const rw = SHP[1] + 3.86 * SM; const sx = lerp(.3, 1.8, g), sy = lerp(.22, .95, g); const by = lerp(rw - .05, TOPY - .02, Math.min(1, g * 1.4)); ICB.p = [SHP[0], by, SHP[2]]; ICB.s = [sx * (1 + sh * .02), sy, sx * .8];
    late.push(() => istream(wp(BAGN, [0, -.5, 0]), [SHP[0] - .1, by + sy * .85, SHP[2] - .1], .05 + g * .07));
    DRIP.forEach((n, k) => { const f = clamp((g - .45 - k * .04) / .4); if (f <= 0) return; n.visible = true; const L_ = .1 + f * (.5 + hsh(k, 3) * .5); n.p = [TBL[0] + DRIPX[k][0], TOPY - L_ / 2, TBL[2] + DRIPX[k][1]]; n.s = [.12, L_, .12]; }); }
  // L5: the roof caves in: everything squashes flat, crumbs fly
  if (i === 5) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .25, 0]; ICB.visible = true; const by = TOPY - .02;
    let sq = 1; if (t < T_CAVE) { const w = Math.sin(t * 40) * .03; ICB.p = [SHP[0] + w, by, SHP[2]]; ICB.s = [1.8, .95, 1.44]; pose_(h, { sL: [-.4, 0, .6], sR: [-.4, 0, -.6] }); face = 'worry'; }
    else { const d = t - T_CAVE; sq = lerp(1, .28, eback(clamp(d / .2))); ICB.p = [SHP[0], by, SHP[2]]; ICB.s = [1.8 * (1 + (1 - sq) * .3), .95 * sq, 1.44 * (1 + (1 - sq) * .3)]; TTOP.p = [0, TOPY - .04 - Math.exp(-d * 9) * Math.abs(Math.sin(d * 30)) * .08, 0];
      burst(T_CAVE, t, [SHP[0], TOPY + .4, SHP[2]], hex(GING).map(v => v), 0, 14, 1.4, 1.2); pose_(h, { sL: [-2.6, 0, .9], sR: [-2.6, 0, -.9], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }); face = 'scream'; h.wob = .4; }
    smallHouse(3, sq); GD.s = [1.6, 1.4 * Math.max(.5, sq), 1.6];
    DRIP.forEach((n, k) => { n.visible = true; const L_ = .1 + (.5 + hsh(k, 3) * .5); n.p = [TBL[0] + DRIPX[k][0], TOPY - L_ / 2, TBL[2] + DRIPX[k][1]]; n.s = [.12, L_, .12]; }); }
  // L6: he zips around the yard and builds a giant one
  if (i === 6) { TAB.visible = false; const u = clamp((t - P[6] - .05) / (pend(6) - P[6] - .35)); const st = [0, .3, .55, .8];
    const stp = st.reduce((a, v) => u >= v ? v : a, 0); const lvl = st.indexOf(stp); const sz = [.35, .6, .85, 1][lvl]; const pop = 1 + .18 * Math.exp(-(u - stp) * 18) * Math.sin((u - stp) * 50);
    giant(sz * pop); GBW.visible = true; GBRF.visible = lvl >= 1; GBDC.visible = lvl >= 2;
    if (u < 1) { const a = u * 6.283 * 2.4; const p = [GBC[0] + Math.cos(a) * 3.1, 0, GBC[2] + Math.sin(a) * 2.0]; h.root.p = p; h.root.r = [0, -a, 0]; wheelRun(h, t, 75, .75); face = 'grin'; late.push(() => stream(t, A3(p, [0, 1.3, 0]), [Math.sin(a), 0, -Math.cos(a)], 2.2, 0, 14, .7, 2.5, .45)); burst(P[6] + .1, t, GBC, [.85, .8, .72], 0, 12, 2.2, 1.2); }
    else { h.root.p = HPG.slice(); h.root.r = [0, yawCam(HPG, [5.5, 6.5, 8]), 0]; proud(h); face = 'grin'; } }
  // L7: a giant gumdrop drops from the sky onto the roof: BOING
  if (i === 7) { TAB.visible = false; let sy = 1; const d = t - T_GDROP; GDB.visible = true;
    if (d < 0) { const u = clamp((t - P[7]) / (T_GDROP - P[7])); GDB.p = A3(GBC, [0, 3.86 + 18 * (1 - u * u), 0]); GDB.r = [0, t * 2, (1 - u) * .6]; h.root.p = HPG.slice(); h.root.r = [0, yawCam(HPG) + .3, 0]; h.head.r = [-.55, 0, 0]; proud(h); face = 'wideup'; }
    else { const sq = Math.exp(-d * 4) * Math.sin(d * 24); sy = 1 - sq * .12; GDB.p = A3(GBC, [0, 3.86 * sy, 0]); GDB.s = [1 + sq * .25, 1 - sq * .3, 1 + sq * .25];
      const hop = Math.abs(Math.sin(d * 9)) * (d < 1.4 ? 1 : 0); h.root.p = A3(HPG, [0, hop * .6, 0]); h.root.r = [0, yawCam(HPG) + .3, 0]; pose_(h, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; face = 'scream';
      const hu = clamp(d / 1.3); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(hu * Math.PI) * 3.0, HAT0[2]]; hero.hat.r = [hu * 8, hu * 10, -.32]; }
    giant(1, sy); GBW.visible = GBRF.visible = GBDC.visible = true; }
  // L8-L10: the eating
  if (i >= 8 && i <= 10) { TAB.visible = false; GDB.visible = true; giant(1); GBW.visible = GBRF.visible = GBDC.visible = true; let gs = 1;
    if (i === 10) gs = Math.max(0, 1 - eio(clamp((t - P[10] - .1) / (T_GONE - P[10] - .1))));
    if (gs > .02) { giant(gs); GDB.p = A3(GBC, [0, 3.86 * gs, 0]); } else { GBR.visible = false; GDB.p = GBC.slice(); }
    EAT.forEach(([m, sp, yaw], j) => { const [t0, t1, from] = EIN[j]; if (t < t0) return; m.root.visible = true; const k = j;
      if (t < t1) { const u = (t - t0) / (t1 - t0); let p; if (j === 1) { p = kpath(COPPATH, u); const s = Math.min(2, Math.floor(u * 3)); m.root.p = p; m.root.r = [0, yawOf(COPPATH[s], COPPATH[s + 1]), 0]; wheelRun(m, t, 90, .7); late.push(() => stream(t, A3(p, [0, 1.3, 0]), sub(COPPATH[s], COPPATH[s + 1]), 3.2, 12, 26, .8, 2.5, .5)); }
        else { p = zipTo(m, from, sp, u, 90); if (j >= 2) late.push(() => stream(t, A3(p, [0, 1.3, 0]), sub(from, sp), 2.5, 26 + (j - 2) * 3, 29 + (j - 2) * 3, .7, 2.5, .45)); else late.push(() => stream(t, A3(p, [0, 1.3, 0]), sub(from, sp), 3.0, 0, 12, .8, 2.5, .5)); }
        setFace(m, 'grin'); return; }
      const sat = i === 10 && t > P[10] + .4 + j * .12; const sp2 = lerp3(sp, GBC, (1 - gs) * .45);
      if (sat) { sitG(m, sp2, yaw + Math.PI + (j % 2 ? .5 : -.5)); m.root.r = [0, yawCam(sp2) + (j % 2 ? .5 : -.5), 0]; pose_(m, { sL: [-.6, 0, .5], sR: [-.6, 0, -.5], eL: [-1.2, 0, 0], eR: [-1.2, 0, 0] }); setFace(m, Math.sin(t * 4 + j) > 0 ? 'grin' : 'closed'); m.body.p = [0, -.72 + Math.abs(Math.sin(t * 3 + j)) * .03, 0];
        if (j === 1 && t > T_SQUISH) { m.root.s = [1.35, .1, 1.35]; setFace(m, 'dizzy'); } return; }
      m.root.p = sp2; m.root.r = [0, yaw, 0]; chomp(m, t, j);
      BITE_T[j].forEach((bt, b) => { if (t > bt && gs > .02) BITEL[j][b].visible = true; });
      if (gs > .05 && t > BITE_T[j][0]) crumbs(t, A3(wp(m.head, [0, .3, .4]), [0, 0, 0]), j * 8, j * 8 + 8, [Math.sin(yaw + Math.PI), 0, Math.cos(yaw + Math.PI)], 1.2); });
    if (i === 8) { h.root.p = HPG.slice(); h.root.r = [0, yawCam(HPG, [6.5, 4.2, 3.5]), 0]; if (t > WD.bite) { face = 'wide'; pose_(h, { sL: [-.6, 0, .8], sR: [-.6, 0, -.8] }); } else { proud(h); face = 'grin'; } }
    if (i === 9) { h.root.p = HPG.slice(); h.root.r = [0, yawCam(HPG, [0, 6.5, 7.5]), 0]; if (t > WD.fucking3 - .1) { panic(h, t); face = 'scream'; h.root.p = A3(HPG, [0, Math.abs(Math.sin(t * 9)) * .4, 0]); } else { pose_(h, { sL: [-.6, 0, .8], sR: [-.6, 0, -.8] }); face = 'wide'; } }
    if (i === 10) { const HP10 = [2.3, 0, -3.1]; h.root.p = HP10; h.root.r = [0, yawCam(HP10, [3.5, 5, 5.5]), 0]; pose_(h, { sL: [-.4, 0, .5], sR: [-.4, 0, -.5] }); face = t > WD.except ? 'squint' : 'wide';
      if (gs <= .02) { const d = t - T_GONE; let p = GBC.slice(), rz = 0; const ex = WD.except; if (t > ex && t < T_ROLL) { const u = (t - ex) / (T_ROLL - ex); p = A3(GBC, [0, Math.sin(u * Math.PI) * 1.2, 0]); }
        if (t >= T_ROLL) { const u = clamp((t - T_ROLL) / .75); const tgt = [-4.6, 0, -4.4]; p = lerp3(GBC, tgt, eio(u)); rz = (p[0] - GBC[0]) / -.95; p[1] = Math.abs(Math.sin(rz)) * .55; }
        const sq = Math.exp(-Math.max(0, d) * 6) * Math.sin(Math.max(0, d) * 26); GDB.p = p; GDB.r = [0, 0, rz]; GDB.s = [1 + sq * .2, 1 - sq * .25, 1 + sq * .2]; if (t > T_SQUISH) face = 'grin'; } } }
  setFace(h, face); }
