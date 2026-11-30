// =====================================================================
//  EP24 "THE BIRD POOP"
// =====================================================================
const pose_ = (m, o) => { for (const k in o) m[k].r = o[k]; };
const A3 = (b, d) => [b[0] + d[0], b[1] + d[1], b[2] + d[2]];
const yawOf = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
let late = [];
function pathTo(target) { const st = []; const dfs = n => { st.push(n); if (n === target) return true; for (const c of n.children) if (dfs(c)) return true; st.pop(); return false; }; dfs(scene); return st; }
function wp(target, off = [0, 0, 0]) { const ch = target._path || (target._path = pathTo(target)); let m = M4.ident(); for (const n of ch) m = M4.mul(m, M4.trs(n.p, n.r, n.s)); return [m[0] * off[0] + m[4] * off[1] + m[8] * off[2] + m[12], m[1] * off[0] + m[5] * off[1] + m[9] * off[2] + m[13], m[2] * off[0] + m[6] * off[1] + m[10] * off[2] + m[14]]; }
function argue(m, t, amt = 1, seed = 0) { const a = t * 17 + seed; m.sL.r = [-1.6 + Math.sin(a) * 1.2 * amt, 0, .4 + Math.sin(a * 1.3) * .6 * amt]; m.sR.r = [-1.6 + Math.sin(a + 2) * 1.2 * amt, 0, -.4 - Math.sin(a * 1.7) * .6 * amt]; m.eL.r = [-1.2 + Math.sin(a * 2.1) * .8, 0, 0]; m.eR.r = [-1.2 + Math.sin(a * 1.9 + 1) * .8, 0, 0];
  m.body.p = [0, Math.abs(Math.sin(a * .9)) * .18 * amt, 0]; m.body.r = [Math.sin(a * .7) * .2 * amt, Math.sin(a * .5) * .3 * amt, Math.sin(a * 1.1) * .12 * amt]; m.head.r = [Math.sin(a * 2.3) * .25, Math.sin(a * 1.6) * .35, 0]; m.wob = .3; }
const runPose = (h, t, sp = 26) => { walkPose(h, t, sp, 1.1); h.body.p = [0, Math.abs(Math.sin(t * sp)) * .14, 0]; h.body.r = [.25, 0, 0]; };
lamp.p = [-4.6, 0, 1.4]; scene.children.forEach(n => { if (n.p && n.p[0] > 5.2 && n.p[0] < 8.7 && n.p[2] > -2.3 && n.p[2] < -1.5) n.p = [n.p[0] + 5.2, n.p[1], n.p[2]]; });
scene.children.forEach(n => { if (!n.p) return; const z = n.p[2]; if (Math.abs(z - 10.9) < .01 && n.children && n.children.length > 3) n.visible = false; if (z > 14.7 && z < 16.3 && n.p[1] > 3) n.visible = false; if (Math.abs(n.p[0] - 12) < .01 && n.s && Math.abs(n.s[0] - 2.6) < .01) n.visible = false; if (Math.abs(n.p[0] + 1.6) < .01 && Math.abs(z - 6.3) < .01) n.visible = false; if (Math.abs(n.p[0] + 1.6) < .2 && Math.abs(z - 6.3) < .3) n.visible = false; });
let tod = t => ({ k: .42 }); let lighting = t => ({});
const wheelRun = (h, t, sp = 40, lean = .5) => { const a = t * sp; h.lL.r = [-(a % 6.283), 0, -.1]; h.lR.r = [-((a + 3.14) % 6.283), 0, .1]; h.lL.k = h.lR.k = .3; h.sL.r = [Math.sin(a * .5) * 1.4, 0, .3]; h.sR.r = [-Math.sin(a * .5) * 1.4, 0, -.3]; h.eL.r = h.eR.r = [-1.2, 0, 0];
  h.body.p = [0, .35 + Math.abs(Math.sin(a)) * .08, 0]; h.body.r = [lean, 0, Math.sin(a * .5) * .06]; h.wob = .35; };
const DON = new Node(null, null, [0, -.12, .1]); DON.add(new Node('cyl', { c: hex('#c98a4a'), out: .01 }, [0, 0, 0], [.3, .09, .3], [1.5708, 0, 0])); DON.add(new Node('cyl', { c: hex('#f08aa8'), out: 0 }, [0, 0, .03], [.27, .05, .27], [1.5708, 0, 0])); DON.add(new Node('cyl', { c: hex('#1b1b20'), out: 0 }, [0, 0, .045], [.09, .06, .09], [1.5708, 0, 0])); cop.armR.end.add(DON);
const STRK = []; for (let k = 0; k < 40; k++) { const n = new Node('box', { c: [1, 1, 1], em: .7, a: .5, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.035, .035, .75]); n.visible = false; scene.add(n); STRK.push(n); }
function stream(t, o, d, len, n0, n1, rad = .5, sp = 1, al = .55) { d = norm(d); const p1 = norm(cross(d, [0, 1, 0])), p2 = cross(p1, d); const yaw = Math.atan2(d[0], d[2]), pit = -Math.asin(clamp(d[1], -1, 1));
  for (let k = n0; k < n1; k++) { const q = STRK[k]; const f = (t * 2.4 * sp + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283, r = rad * (.25 + f) * hsh(k, 3);
    q.visible = true; q.p = [o[0] + d[0] * len * f + (p1[0] * Math.cos(a) + p2[0] * Math.sin(a)) * r, o[1] + d[1] * len * f + (p1[1] * Math.cos(a) + p2[1] * Math.sin(a)) * r, o[2] + d[2] * len * f + (p1[2] * Math.cos(a) + p2[2] * Math.sin(a)) * r];
    q.r = [pit, yaw, 0]; q.mat.a = al * Math.sin(f * Math.PI); q.s = [.035, .035, .5 + .6 * sp]; } }
// dust trail behind runners (uses puffs n0..n1)
function dust(t, pos, n0 = 8, n1 = 16, col = [.85, .8, .72]) { for (let k = n0; k < n1; k++) { const q = puffs[k]; const f = (t * 3 + hsh(k, 1)) % 1; q.visible = true; q.p = [pos[0] - f * 2.2, .15 + f * .6, pos[2] + (hsh(k, 2) - .5) * .6]; q.mat.c = col; q.mat.a = .55 * (1 - f); q.s = [.25, .25, .25].map(v => v * (1 + f * 2)); } }
scene.children.forEach(n => { if (n.p && Math.abs(n.p[0] - 9.6) < .01 && n.p[2] > 1.4 && n.p[2] < 1.5) n.visible = false; });
const sitPose = m => { m.body.p = [0, -.43, 0]; m.lL.r = [-1.5, 0, -.12]; m.lR.r = [-1.5, 0, .12]; m.lL.k = m.lR.k = 1.4; };
// ===================== EP28 scene: THE SNOW PLOW =====================
const HAT0 = hero.hat.p.slice();
R.mesh('mound', Geo.lathe([[1e-4, 0], [.5, 0], [.47, .1], [.4, .3], [.29, .58], [.16, .84], [.05, .97], [1e-4, 1]], 28));
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
lamp.visible = false; HYD.forEach(n => n.visible = false);
const SNOW = { c: hex('#f2f5fb'), out: .008, spec: .3, rim: .3 };
// scenery: hide yard trees + bushes (+ their flowers)
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false; });
// snow on the yards + across the street + curb banks
scene.add(new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, [4, -.02, -5.0], [60, .08, 4.7]));
scene.add(new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1 }, [4, -.03, 21], [60, .08, 14]));
for (const [x, z, s] of [[-14, 1.95, 1.0], [-10.5, 1.95, .8], [-8.2, 1.9, 1.2], [8.6, 1.95, 1.0], [11.5, 1.9, .9], [15, 1.95, 1.2], [-12, 12.4, 1.3], [-3, 12.4, 1.0], [6, 12.4, 1.4], [14, 12.4, 1.1]]) scene.add(new Node('mound', SNOW, [x, 0, z], [2.6 * s, .8 * s, 1.1 * s]));
const DSB = new Node('mound', SNOW, [-7.5, 0, 12.4], [3.4, 1.5, 2.4]); scene.add(DSB); // driver's landing bank
// ---------- hero car (front = +x) ----------
const CARP = [2.5, 0, 3.0], ROOF = [2.3, 1.38, 3.0];
const HCAR = car({ body: '#d8483c', top: '#c23a30', stripe: '#f4f1e8' }); scene.add(HCAR.root); HCAR.l1.visible = HCAR.l2.visible = false; HCAR.root.p = CARP.slice(); HCAR.root.r = [0, Math.PI / 2, 0];
for (const sx of [-.7, .7]) HCAR.root.add(B('#fff1b8', [sx, .62, 2.16], [.32, .16, .04], { em: .8, out: 0 }));
HCAR.root.add(B('#2a2a30', [.6, 1.95, 1.5], [.03, 1.15, .03], { out: 0 })); HCAR.root.add(B('#e3263a', [.6, 2.55, 1.5], [.12, .12, .12], { out: .01, em: .3 }));
// ---------- snow plow (front = +x, sidewalk side = -z) ----------
texC('plowsign', 512, 128, (x, w, h) => { x.fillStyle = '#f07a2a'; x.fillRect(0, 0, w, h); x.font = '900 66px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#8a3a10'; x.strokeText('CITY PLOW', w / 2, 50); x.fillStyle = '#fff'; x.fillText('CITY PLOW', w / 2, 50);
  x.font = '800 28px "Inter Display"'; x.fillStyle = '#1b1b20'; x.fillText('WE BURY EVERYTHING', w / 2, 104); });
const PLW = new Node(); scene.add(PLW); const pl = (c, p, s, o, r) => { const n = B(c, p, s, o); if (r) n.r = r; PLW.add(n); return n; };
const OR = '#f07a2a', OR2 = '#c85a1a';
pl('#3a3a40', [0, .62, 0], [6.2, .28, 2.0]);
pl(OR, [1.9, 1.2, 0], [1.7, .9, 2.3]); for (const x of [1.1, 2.7]) for (const z of [-1.1, 1.1]) pl('#2a2a30', [x, 2.45, z], [.1, 1.6, .1]);
pl(OR, [1.9, 3.3, 0], [1.8, .14, 2.4]); pl('#9fd0e8', [2.72, 2.4, 0], [.04, 1.2, 2.0], { spec: .9, out: 0 });
const PBEA = pl('#ff9a2a', [1.9, 3.5, 0], [.36, .26, .36], { em: .8, out: .01 });
pl(OR, [-1.3, 1.75, 0], [3.4, 1.9, 2.4]); pl(OR2, [-1.3, 2.72, 0], [3.5, .1, 2.5]); for (let k = 0; k < 6; k++) for (const z of [-1.21, 1.21]) pl(OR2, [-2.8 + k * .6, 1.75, z], [.08, 1.8, .04], { out: 0 });
for (const z of [-1.225, 1.225]) PLW.add(new Node('quad', { c: [1, 1, 1], tex: 'plowsign', spec: 0, rim: 0, out: 0 }, [-1.3, 1.9, z], [3.0, .75, 1], [0, z < 0 ? Math.PI : 0, 0]));
for (const z of [-.75, .75]) pl('#fff4c0', [2.76, 1.25, z], [.03, .22, .34], { em: .8, out: 0 }); pl('#2a2a30', [2.76, .95, 0], [.03, .3, 1.0], { out: 0 });
PLW.add(new Node('mound', SNOW, [-1.3, 2.75, 0], [3.0, .5, 2.0]));
for (const x of [-2.2, -1.0, 2.0]) for (const z of [-1.0, 1.0]) { const w = new Node(null, null, [x, .5, z]); w.add(new Node('cyl', { c: hex('#1d1d22'), out: .015 }, [0, 0, 0], [1.0, .2, 1.0], [1.5708, 0, 0])); w.add(new Node('cyl', { c: hex('#c8ccd6'), out: 0, spec: .8 }, [0, 0, z * .2], [.5, .02, .5], [1.5708, 0, 0])); PLW.add(w); }
const BLD = new Node(null, null, [3.55, 0, 0], null, [0, .4, 0]); PLW.add(BLD);
BLD.add(B('#f2c230', [0, .78, 0], [.22, 1.3, 3.6], { spec: .3 })); for (let k = 0; k < 6; k++) BLD.add(B('#1b1b20', [.12, .78, -1.5 + k * .6], [.02, 1.1, .2], { out: 0 }, [.6, 0, 0]));
for (const z of [-.6, .6]) pl('#2a2a30', [3.1, .75, z], [.9, .12, .12]);
const WAVE = new Node('mound', SNOW, [0, 0, 0], [1, 1, 1]); BLD.add(WAVE);
const SEATP = new Node(null, null, [1.75, .66, -.45]); PLW.add(SEATP);
const DRV = man({ id: 'pilot', shape: 'disc', seed: 7, skin: '#e8b48f', shirt: '#ff8a2a', stripe: '#ffd23a', pants: '#3a3a40', shoe: '#1d1d22', cap: '#ff8a2a', capBadge: '#ffd23a' }); scene.add(DRV.root);
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const NBM = new Node('mound', SNOW); scene.add(NBM); const NBP = [-2.4, 0, -1.35];
// mounds
const MC = new Node('mound', SNOW); scene.add(MC); const MC2 = new Node('mound', SNOW); scene.add(MC2);
const PM = new Node('mound', SNOW); scene.add(PM); const CM = new Node('mound', SNOW); scene.add(CM); const HM = new Node('mound', SNOW); scene.add(HM);
const GP = new Node('mound', { c: hex('#f2f5fb'), out: .006, spec: .3, rim: .3, c2: hex('#e4eaf4'), pat: 6, ps: 3 }); scene.add(GP); const GP2 = new Node('mound', SNOW); scene.add(GP2);
const GPC = [0.4, 0, 4.4], GPS = [8.4, 6.6, 7.0];
const HSN = new Node('mound', SNOW, [TAX * .78, .84, 0], [.6, .34, .32]); hero.head.add(HSN);
// shovel in hand
const SHV = new Node(null, null, [0, -.08, .05]); SHV.add(new Node('cyl', { c: hex('#8a5a3a'), out: .008 }, [0, -.3, .35], [.05, .7, .05], [1.1, 0, 0])); SHV.add(B('#8a8e96', [0, -.62, .96], [.3, .04, .36], { spec: .8, out: .008 }, [1.1, 0, 0]));
SHV.add(new Node('mound', SNOW, [0, -.6, .98], [.3, .12, .3], [1.1, 0, 0])); hero.armR.end.add(SHV);
const KEYS = new Node(null, null, [0, -.12, .1]); KEYS.add(B('#ffd23a', [0, 0, 0], [.12, .2, .03], { spec: .9, out: .01 })); KEYS.add(B('#c8ccd6', [0, -.16, 0], [.05, .14, .02], { spec: .9, out: 0 })); hero.armL.end.add(KEYS);
// traffic cone (swept up, ends on the cop's head)
const CONE = new Node(); CONE.add(new Node('cone', { c: hex('#f07a2a'), out: .01, spec: .2 }, [0, .03, 0], [.46, .72, .46])); CONE.add(new Node('cyl', { c: hex('#f4f4f0'), out: 0 }, [0, .36, 0], [.29, .1, .29])); CONE.add(B('#e0602a', [0, .015, 0], [.56, .05, .56])); scene.add(CONE);
// snow clumps
const CL = []; for (let k = 0; k < 44; k++) { const n = new Node('mound', SNOW, [0, 0, 0], [.3, .22, .3]); n.visible = false; scene.add(n); CL.push(n); }
function fling(t, t0, t1, a, b, n0, n1, rate = 2.2, h = 1.8, sz = .32, jit = .6) { if (t < t0 || t > t1) return; for (let k = n0; k < n1; k++) { const f = ((t - t0) * rate + hsh(k, 11)) % 1; const q = CL[k]; q.visible = true;
  const j = [(hsh(k, 12) - .5) * jit * 2, 0, (hsh(k, 13) - .5) * jit * 2]; q.p = [lerp(a[0], b[0], f) + j[0] * f, lerp(a[1], b[1], f) + h * 4 * f * (1 - f), lerp(a[2], b[2], f) + j[2] * f]; const s = sz * (.7 + hsh(k, 14) * .6); q.s = [s, s * .8, s]; q.r = [f * 6 + k, f * 4, 0]; } }
function snowPuff(t0, t, pos, n0 = 0, n1 = 12, sp = 1.4, up = 1.4) { burst(t0, t, pos, [.97, .98, 1], n0, n1, sp, up); }
const setM = (m, p, s, g) => { m.visible = g > .01; m.p = p.slice(); const q = Math.max(.05, Math.pow(g, .35)); m.s = [s[0] * q, s[1] * g, s[2] * q]; };
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [-.5, 0, -.3], eR: [-.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-2.6 + Math.sin(t * 30) * .4, 0, .7], sR: [-2.6 - Math.sin(t * 30) * .4, 0, -.7], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const dig = (h, t, sp = 26) => { const a = Math.sin(t * sp); pose_(h, { sR: [-1.0 + a * 1.1, 0, -.25], eR: [-.5 - a * .3, 0, 0], sL: [-1.1 + a * 1.0, 0, .35], eL: [-.8, 0, 0] }); h.body.r = [.35 + a * .25, 0, a * .06]; h.body.p = [0, -.06 + Math.abs(a) * .06, 0]; h.wob = .45; };
const drive = (m, t) => { sitPose(m); const a = Math.sin(t * 8); pose_(m, { sL: [-1.25, 0, .15 + a * .2], sR: [-1.25, 0, -.15 + a * .2], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); };
// ---------- timing ----------
const CX = CARP[0], PZ = 6.0, V = 14, BF = 3.55; const T_B0 = WD.buried0 + .05, T_B2 = WD.buried2 + .05;
const T_DUG = WD.fucking1 - .1, T_NB0 = P[1] + 1.2, T_NB1 = P[1] + 2.4;
const T_ST4 = WD.faster + .05, PX4 = -4.6; const T_PM0 = WD.faster + .15, T_PM1 = WD.itself + .2;
const T_COP = WD.complain - .15, COPP = [-1.5, 0, 2.5], T_CM0 = WD.buried7 - .3, T_CM1 = WD.too + .1;
const T_J0 = P[8] + .1, T_J1 = WD.stole + .05, T_POOF = WD.stole + .1, T_SEAT = T_POOF + .35;
const PX10 = 10.4, PZ10 = 5.6, T_ARR = WD.pile + .1, T_GP0 = WD.giant - .1, T_GP1 = WD.pile + .15;
const T_OUT = P[11] + .15, HSP = [6.2, 0, 1.4], T_AV = WD.car12 + .02, T_GIVE = WD.back - .1, T_REV = WD.back + .15;
const T_DIG14 = P[14] + .1, T_DONE = NEND - .55, HSW = [2.6, 0, 1.0];
const yawCam = p => yawOf(p, [7.2, 4.6, -1.9]);
function plowAt(x, z, yaw, w = .5, beacon = 1, t = 0) { PLW.visible = true; PLW.p = [x, 0, z]; PLW.r = [0, yaw, 0]; PBEA.mat.em = beacon ? (Math.sin(t * 12) > 0 ? 1 : .25) : .2;
  WAVE.visible = w > .02; WAVE.p = [.75 + .55 * w, 0, -.2]; WAVE.s = [1.3 * w, 1.0 * w, 3.4 * Math.min(1.6, .7 + w * .5)]; }
function seat(m, t, face = 'grin') { m.root.visible = true; m.root.p = wp(SEATP); m.root.r = [0, PLW.r[1] + Math.PI / 2, 0]; drive(m, t); setFace(m, face); }
const blendEnd = () => wp(BLD, [0, 1.0, -1.6]);
// ---------- loop intro (tail = proud next to his clean car; L0 = buried) ----------
function intro(t) { const h = hero; let f = 'grin'; h.root.p = HSW.slice(); h.root.r = [0, yawCam(HSW), 0]; proud(h); SHV.visible = true;
  const x = CX - BF + (t - T_B0) * V; if (x > -45 && x < 45) { plowAt(x, PZ, 0, .55, 1, t); seat(DRV, t, 'grin'); if (t > T_B0 - .6) DRV.sR.r = [-2.8, 0, -.4 + Math.sin(t * 14) * .3]; }
  if (t < 0) return f;
  if (t > WD.plow0 - .3 && t < T_B0) { f = 'neutral'; h.head.r = [0, -.3, 0]; }
  fling(t, T_B0 - .35, T_B0 + .3, A3(blendEnd(), [0, .2, 0]), A3(CARP, [0, 1.6, 0]), 0, 18, 3.0, 1.6, .38, .9);
  const g = clamp((t - T_B0) / .3); setM(MC, CARP, [5.3, 2.35, 3.0], g); setM(MC2, A3(CARP, [-.9, 1.2, .3]), [2.4, 1.3, 1.8], g);
  if (t > T_B0 + .05) { snowPuff(T_B0 + .05, t, A3(CARP, [0, 1.2, -1.2]), 0, 12, 1.8, 1.4); const d = t - T_B0 - .1; if (d > 0) { HSN.visible = true; f = d < .5 ? 'closed' : 'worry'; h.body.r = [-.15 * Math.exp(-d * 5), 0, 0]; hero.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(clamp(d / .5) * Math.PI)) * .6, 0]); pose_(h, { sL: [.3, 0, .5], sR: [-.3, 0, -.3] }); } }
  return f; }
function hideAll() { for (const m of [hero, cop, NB, DRV]) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; puffs.forEach(p => p.visible = false); CL.forEach(c => c.visible = false);
  for (const m of [MC, MC2, PM, CM, HM, GP, GP2, NBM]) m.visible = false; HSN.visible = false; SHV.visible = false; KEYS.visible = false; DON.visible = false; PLW.visible = false; WAVE.visible = false; NB.phone.visible = false;
  pcar.root.visible = false; HCAR.root.visible = true; HCAR.root.p = CARP.slice(); HCAR.root.r = [0, Math.PI / 2, 0]; CONE.visible = true; CONE.p = [14, 0, 6.2]; CONE.r = [0, 0, 0]; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB, DRV]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB, DRV]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function nbBuried(t, g = 1) { NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, .5, 0]; setFace(NB, Math.sin(t * 1.3) > .7 ? 'closed' : 'worry'); NB.head.r = [0, Math.sin(t * 2) * .2, 0]; setM(NBM, NBP, [1.6, 2.25, 1.6], g); }
function copBuried(t) { cop.root.visible = true; cop.root.p = COPP.slice(); cop.root.r = [0, .6, 0]; DON.visible = true; pose_(cop, { sR: [-.2, 0, -1.5 + Math.sin(t * 9) * .1], eR: [0, 0, 0] }); setFace(cop, 'worry'); setM(CM, COPP, [1.7, 2.45, 1.7], 1); }
const drvBank = (t) => { DRV.root.visible = true; DRV.root.p = [-7.5, 2.45, 12.4]; DRV.root.r = [Math.PI, .3, .12]; const a2 = Math.sin(t * 6); DRV.lL.r = [-.2 + a2 * .3, 0, -.3]; DRV.lR.r = [-.2 - a2 * .3, 0, .3]; DRV.wob = .4; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i >= 2 && i <= 13) nbBuried(t);
  if (i === 0) face = intro(t);
  // L1: digs out the car (two FUCKING hours); the thrown snow buries the neighbor walking by
  if (i === 1) { const dp = [5.4, 0, 1.25]; h.root.p = dp; h.root.r = [0, -.35, 0]; SHV.visible = true; const g = 1 - clamp((t - P[1] - .25) / (T_DUG - P[1] - .25));
    setM(MC, CARP, [5.3, 2.35, 3.0], g > .04 ? .62 + .38 * g : 0); setM(MC2, A3(CARP, [-.9, 1.2, .3]), [2.4, 1.3, 1.8], g * g);
    if (t < P[1] + .25) { HSN.visible = true; face = 'squint'; h.head.r = [0, Math.sin(t * 40) * .3, 0]; snowPuff(P[1], t, A3(dp, [0, 2.9, 0]), 0, 6, .6, .8); }
    else if (t < T_DUG) { dig(h, t, 28); face = Math.sin(t * 5) > 0 ? 'squint' : 'talksq'; h.root.p = A3(dp, [Math.sin(t * 3) * .5, 0, 0]); fling(t, P[1] + .25, T_DUG, A3(h.root.p, [0, 1.6, .5]), A3(NBP, [0, 1.6, 0]), 0, 22, 2.4, 4.0, .34, .7); }
    else { h.root.p = dp; face = t < WD.hours - .1 ? 'scream' : 'dizzy'; if (t < WD.hours - .1) { rage(h, t); h.root.p = A3(dp, [0, Math.abs(Math.sin(t * 16)) * .35, 0]); } else { proud(h); h.body.r = [Math.sin(t * 4) * .12, 0, Math.sin(t * 3) * .15]; h.wob = .3; } }
    NB.root.visible = true; if (t < T_NB1) { const u = clamp((t - P[1]) / (T_NB0 - P[1])); NB.root.p = [lerp(6.5, NBP[0], u), 0, NBP[2]]; NB.root.r = [0, u < 1 ? -Math.PI / 2 : .5, 0]; if (u < 1) walkPose(NB, t, 9, .7); NB.phone.visible = true; phonePose(NB); setFace(NB, t > T_NB0 ? 'wide' : 'talk'); setM(NBM, NBP, [1.6, 2.25, 1.6], clamp((t - T_NB0) / (T_NB1 - T_NB0))); if (t > T_NB0) pose_(NB, { sL: [-2.6, 0, .4], sR: [-2.6, 0, -.4] }); }
    else nbBuried(t); }
  // L2: next morning, he stretches on the car roof -> buried again (only the hat sticks out)
  if (i === 2) { h.root.p = ROOF.slice(); h.root.r = [0, yawCam(ROOF), 0]; face = 'closed'; pose_(h, { sL: [-2.9, 0, .3 + Math.sin(t * 2) * .1], sR: [-2.9, 0, -.3 - Math.sin(t * 2) * .1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.r = [-.12, 0, Math.sin(t * 2) * .08];
    const x = CX - BF + (t - T_B2) * V; if (x > -45 && x < 45) { plowAt(x, PZ, 0, .55, 1, t); seat(DRV, t, 'grin'); }
    fling(t, T_B2 - .35, T_B2 + .3, A3(blendEnd(), [0, .2, 0]), A3(CARP, [0, 2.6, 0]), 0, 20, 3.0, 2.2, .4, .9);
    const g = clamp((t - T_B2) / .3); setM(MC, A3(CARP, [-.15, 0, 0]), [5.6, 4.0, 3.4], g); setM(MC2, A3(CARP, [-1.4, 1.0, .4]), [3.0, 2.2, 2.4], g);
    if (t > T_B2) { snowPuff(T_B2, t, A3(ROOF, [0, 2.5, -.6]), 0, 12, 1.8, 1.4); face = 'wide'; pose_(h, { sL: [-.3, 0, .3], sR: [-.3, 0, -.3] }); const d = t - T_B2; if (d > .9) { const a = Math.sin(t * 20); late.push(() => { h.hat.r = [0, 0, -.32 + a * .15]; }); } } }
  // L3: waits all night on the roof (sitting, shovel upright, eyes twitching)
  if (i === 3) { h.root.p = A3(ROOF, [0, .02, 0]); h.root.r = [0, -Math.PI / 2 - .2, 0]; sitPose(h); SHV.visible = true; pose_(h, { sR: [-.9, 0, -1.0], eR: [-.3, 0, 0], sL: [.1, 0, .35], eL: [-.4, 0, 0] });
    const tw = (t * 1.7) % 1; face = tw < .12 ? 'half' : 'wide'; h.head.r = [0, Math.sin(t * 1.3) * .15, 0]; if (Math.sin(t * 23) > .95) h.head.r = [0, .2, .05]; h.body.r = [0, 0, Math.sin(t * 1.1) * .05]; }
  // L4: the plow comes, he shovels faster (snow duel)
  if (i === 4) { const u = clamp((t - P[4]) / (T_ST4 - P[4])); const x = lerp(-24, PX4, eout(u)); plowAt(x, PZ, 0, .55 + u * .4, 1, t); seat(DRV, t, u < 1 ? 'grin' : 'wide');
    h.root.p = ROOF.slice(); h.root.r = [0, -Math.PI / 2 - .35, 0]; SHV.visible = true; face = 'squint';
    if (t > WD.came4 - .2) { dig(h, t, t > WD.shoveled ? 46 : 26); face = Math.sin(t * 10) > 0 ? 'squint' : 'talksq'; fling(t, WD.came4, pend(4) + .1, A3(ROOF, [-.6, 2.6, 0]), [PX4 + 2.2, 3.2, PZ], 0, 26, t > WD.shoveled ? 4.2 : 2.4, 1.4, .36, .8); }
    fling(t, P[4] + .3, T_ST4, A3(blendEnd(), [0, .2, 0]), A3(blendEnd(), [-1.2, 1.6, -1.6]), 26, 34, 2.6, 1.0, .3, .5);
    setM(PM, [PX4 + .3, 0, PZ], [8.4, 5.0, 4.0], clamp((t - T_PM0) / (T_PM1 - T_PM0)) * .45); }
  // L5: the plow buried itself
  if (i >= 5 && i <= 8) { const g = i === 5 ? clamp((t - T_PM0) / (T_PM1 - T_PM0)) * .55 + .45 : 1; const gg = i === 8 ? 1 - clamp((t - T_POOF) / .15) : 1;
    plowAt(PX4, PZ, 0, .9, 1, t); setM(PM, [PX4 + .3, 0, PZ], [8.4, 5.0, 4.0], Math.min(g, 1) * gg); if (gg <= 0.02) PM.visible = false; }
  if (i === 5) { seat(DRV, t, 'wide'); h.root.p = ROOF.slice(); h.root.r = [0, -Math.PI / 2 - .35, 0]; SHV.visible = true;
    if (t < WD.itself - .1) { dig(h, t, 46); face = 'squint'; fling(t, P[5], WD.itself, A3(ROOF, [-.6, 2.6, 0]), [PX4 + 1.0, 4.0, PZ], 0, 26, 4.2, 1.4, .36, 1.0); }
    else { pose_(h, { sR: [-2.9, 0, -.3], eR: [0, 0, 0], sL: [.2, 0, .9], eL: [-1.6, 0, 0] }); face = 'grin'; h.root.p = A3(ROOF, [0, Math.max(0, Math.sin((t - WD.itself) * 9)) * .3, 0]); } }
  // L6: a cop sprints in to complain
  if (i >= 6 && i <= 7) { h.root.p = ROOF.slice(); SHV.visible = true; h.root.r = [0, yawOf(ROOF, [5.5, 4.4, 10]) - .9, 0]; proud(h); face = 'neutral'; }
  if (i === 6) { cop.root.visible = true; DON.visible = true; const tg = T_COP;
    if (t < tg) { const u = clamp((t - P[6]) / (tg - P[6])); cop.root.p = [lerp(26, COPP[0], u), 0, lerp(.9, COPP[2], u)]; cop.root.r = [0, -Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [.5, 1.3, 0]), [1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p, 8, 16, [.95, .96, 1]); }
    else { const d = t - tg; cop.root.p = COPP.slice(); cop.root.r = [-.25 * Math.exp(-d * 6) * Math.cos(d * 20), yawOf(COPP, ROOF), 0]; argue(cop, t, 1.2); setFace(cop, Math.sin(t * 18) > 0 ? 'talksq' : 'squint'); DON.visible = true; snowPuff(tg, t, COPP, 6, 14, .8, .5); face = 'wide'; h.head.r = [.3, 0, 0]; } }
  // L7: and got buried too
  if (i === 7) { cop.root.visible = true; DON.visible = true; cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, ROOF), 0]; const g = clamp((t - T_CM0) / (T_CM1 - T_CM0));
    if (g < .6) { argue(cop, t, 1.2); setFace(cop, 'talksq'); } else { pose_(cop, { sR: [-.2, 0, -1.5], eR: [0, 0, 0] }); setFace(cop, 'wide'); }
    setM(CM, COPP, [1.7, 2.45, 1.7], g); dig(h, t, 46); face = 'grin'; fling(t, P[7], T_CM1, A3(ROOF, [-.5, 2.6, -.2]), A3(COPP, [0, 1.8, 0]), 0, 22, 4.0, 1.2, .34, .5); }
  if (i >= 8 && i <= 9) copBuried(t);
  // L8: he steals the FUCKING plow (jumps onto the mound, POOF, the driver is launched into the snow bank)
  if (i === 8) { const top = [PX4 + 1.0, 4.2, PZ];
    if (t < T_J1) { const u = clamp((t - T_J0) / (T_J1 - T_J0)); h.root.p = [lerp(ROOF[0], top[0], u), lerp(ROOF[1], top[1], u) + Math.sin(u * Math.PI) * 2.4, lerp(ROOF[2], top[2], u)]; h.root.r = [-u * .6, -Math.PI / 2, 0]; pose_(h, { sL: [-2.8, 0, .5], sR: [-2.8, 0, -.5] }); h.lL.r = [-1.2 * u, 0, 0]; h.lR.r = [.4 * u, 0, 0]; face = 'grin'; SHV.visible = true; seat(DRV, t, 'neutral'); }
    else if (t < T_SEAT) { const u = clamp((t - T_POOF) / (T_SEAT - T_POOF)); const s = wp(SEATP); h.root.p = lerp3(top, s, u); h.root.r = [0, Math.PI, 0]; face = 'grin'; pose_(h, { sL: [-2.8, 0, .5], sR: [-2.8, 0, -.5] }); }
    else { seat(h, t, 'grin'); face = Math.sin(t * 20) > 0 && t > WD.fucking2 - .1 ? 'scream' : 'grin'; h.head.r = [0, 1.0, 0]; if (t > WD.fucking2 - .1) pose_(h, { sR: [-2.8, 0, -.3 + Math.sin(t * 25) * .3] }); }
    if (t > T_POOF - .02) { snowPuff(T_POOF, t, [PX4, 2.5, PZ], 0, 16, 3.0, 2.2); fling(t, T_POOF, T_POOF + .45, [PX4, 2.6, PZ], [PX4 - 2, .5, PZ + 5], 0, 30, 2.2, 3.0, .45, 3.5);
      const d = t - T_POOF, u = clamp(d / .8), a = wp(SEATP), L = [-7.5, 2.45, 12.4]; DRV.root.visible = true; if (u < 1) { DRV.root.p = [lerp(a[0], L[0], u), lerp(a[1], L[1], u) + Math.sin(u * Math.PI) * 3.4, lerp(a[2], L[2], u)]; DRV.root.r = [u * Math.PI * 3, .4, u * 2]; pose_(DRV, { sL: [-2.9, 0, .8], sR: [-2.9, 0, -.8] }); setFace(DRV, 'scream'); DRV.wob = .6; }
      else { drvBank(t); snowPuff(T_POOF + .8, t, [-7.5, 1.2, 12.4], 0, 10, 1.2, 1.2); } } }
  // L9: plows the whole street (wave grows, swallows the cone)
  if (i === 9) { const u = clamp((t - P[9]) / (pend(9) - P[9])); const x = lerp(PX4, 20, u); const w = .9 + u * 1.9; plowAt(x, PZ, 0, w, 1, t); seat(h, t, 'grin'); face = Math.sin(t * 8) > 0 ? 'grin' : 'talk'; drvBank(t);
    const bx = x + BF + .9 + .55 * w; if (bx > 13.4) { CONE.p = [bx + .2, 1.0 * w - .25, PZ - .2]; CONE.r = [Math.sin(t * 9) * .4, t * 4, .3]; }
    snowPuff(Math.floor(t * 6) / 6, t, [bx, .8 * w, PZ + 1.6], 0, 12, 1.6, 1.8); }
  // L10: into one giant pile (plow comes back, pushes everything onto his car)
  if (i >= 10 && i <= 12) { const g = i === 10 ? eback(clamp((t - T_GP0) / (T_GP1 - T_GP0))) : 1; setM(GP, GPC, GPS, g); setM(GP2, A3(GPC, [1.6, 1.8 * g, -.8]), [4.2, 3.4, 3.6], g * .9);
    if (g > .3) { cop.root.visible = true; const top = A3(GPC, [-.4, GPS[1] * g - 2.0, 0]); cop.root.p = top; cop.root.r = [0, -.4, 0]; DON.visible = true; pose_(cop, { sR: [-2.7, 0, -.4 + Math.sin(t * 12) * .4], eR: [0, 0, 0], sL: [-1.0, 0, .9] }); setFace(cop, i === 12 ? 'grin' : 'wide'); late.push(() => { CONE.p = wp(cop.head, [0, .45, 0]); CONE.r = [0, 0, .25]; }); }
    else if (i === 10) copBuried(t); }
  if (i === 10) { const u = clamp((t - P[10]) / (T_ARR - P[10])); const x = lerp(22, PX10, eout(u)), z = lerp(PZ, PZ10, u); const w = 2.8 * (1 - clamp((t - T_GP0) / (T_GP1 - T_GP0)) * .8); plowAt(x, z, Math.PI, w, 1, t); seat(h, t, 'grin'); face = 'grin'; drvBank(t);
    if (GP.visible) { snowPuff(T_GP0 + .1, t, A3(GPC, [2.5, 3.5, -1]), 0, 16, 3.5, 2.5); } else { const bx = x - BF - .9 - .55 * w; CONE.p = [bx, 1.0 * w - .25, z + .2]; CONE.r = [Math.sin(t * 9) * .4, t * 4, .3]; } }
  // L11: right on top of his car (only the front bumper + antenna peek out)
  if (i >= 11 && i <= 12) plowAt(PX10, PZ10, Math.PI, .4, 1, t);
  if (i === 11) { drvBank(t); const s = wp(SEATP); const u = clamp((t - T_OUT) / .9);
    if (t < T_OUT) { seat(h, t, 'grin'); face = 'grin'; }
    else { h.root.p = [lerp(s[0], HSP[0], u), lerp(s[1], 0, u) + (u < .3 ? Math.sin(u / .3 * Math.PI) * .9 : 0), lerp(s[2], HSP[2], u)]; h.root.r = [0, yawOf(s, HSP), 0]; if (u < 1) walkPose(h, t, 10, .8); proud(h); face = 'grin';
      if (t > WD.car11 - .15) { h.root.p = HSP.slice(); h.root.r = [0, yawOf(HSP, [11.6, 4.4, -1.9]) - .3, 0]; face = 'wide'; pose_(h, { sL: [-.5, 0, 1.25], sR: [-.5, 0, -1.25], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); h.head.r = [0, Math.sin(t * 30) * .08, 0]; } } }
  // L12: he buried his own FUCKING car (rage -> avalanche buries him to the neck)
  if (i === 12) { drvBank(t); h.root.p = HSP.slice(); h.root.r = [0, yawOf(HSP, [11.6, 4.4, -1.9]) - .3, 0];
    if (t < WD.fucking3 - .1) { face = 'wide'; pose_(h, { sL: [.2, 0, .25], sR: [.2, 0, -.25] }); h.wob = .3; }
    else if (t < T_AV) { rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.p = A3(HSP, [0, Math.abs(Math.sin(t * 16)) * .5, 0]); }
    else { const d = t - T_AV; setM(HM, A3(HSP, [0, 0, .1]), [1.7, 2.3, 1.7], clamp(d / .2)); fling(t, T_AV - .25, T_AV + .15, A3(GPC, [1.5, 5.0, -1.5]), A3(HSP, [0, 2.0, 0]), 0, 16, 4.0, .8, .5, .6); snowPuff(T_AV + .1, t, A3(HSP, [0, 2.0, 0]), 0, 12, 1.5, 1.2); face = d < .4 ? 'closed' : 'dizzy'; pose_(h, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] }); } }
  // L13: gives the plow back (driver staggers over, takes the keys, reverses away)
  if (i === 13) { setM(GP, GPC, GPS, 1); setM(GP2, A3(GPC, [1.6, 1.8, -.8]), [4.2, 3.4, 3.6], .9); cop.root.visible = true; DON.visible = true; cop.root.p = A3(GPC, [-.4, GPS[1] - 2.0, 0]); cop.root.r = [0, -.4, 0]; setFace(cop, 'neutral'); late.push(() => { CONE.p = wp(cop.head, [0, .45, 0]); CONE.r = [0, 0, .25]; });
    h.root.p = HSP.slice(); const dp = [8.4, 0, 1.6]; snowPuff(P[13] + .05, t, A3(HSP, [0, 1.2, 0]), 0, 12, 1.5, 1.4); h.root.r = [0, yawOf(HSP, dp), 0]; face = 'grin';
    if (t < T_GIVE) { pose_(h, { sL: [-1.5, 0, -.1], eL: [-.2, 0, 0] }); KEYS.visible = true; } else proud(h);
    if (t < T_REV) { plowAt(PX10, PZ10, Math.PI, .4, 0, t); DRV.root.visible = true; const u = clamp((t - P[13]) / (T_GIVE - P[13])); DRV.root.p = lerp3([10.5, 0, 0.6], dp, eout(u)); DRV.root.r = [0, yawOf(dp, HSP), 0]; if (u < 1) walkPose(DRV, t, 9, .6); setFace(DRV, u < 1 ? 'dizzy' : 'grin'); DRV.wob = .5; if (t > T_GIVE) pose_(DRV, { sR: [-2.7, 0, -.4] }); }
    else { const d = t - T_REV; plowAt(PX10 + d * d * 6 + d * 2, PZ10, Math.PI, .4, 1, t); seat(DRV, t, 'grin'); DRV.sR.r = [-2.8, 0, -.4 + Math.sin(t * 14) * .3]; } }
  // L14: digs his car out (turbo), the cop tumbles down and runs, the neighbor pops free
  if (i === 14) { const dpos = [5.9, 0, 1.6]; const g = 1 - clamp((t - T_DIG14) / (T_DONE - .3 - T_DIG14)); setM(GP, GPC, GPS, g); setM(GP2, A3(GPC, [1.6, 1.8 * g, -.8]), [4.2, 3.4, 3.6], g * .9); SHV.visible = true;
    const tn = P[14] + 1.0; if (t < tn) nbBuried(t, 1); else { const d = t - tn; if (d < 1.2) { NB.root.visible = true; NB.root.p = [NBP[0] - d * 9, Math.max(0, Math.sin(clamp(d / .4) * Math.PI)) * 1.6, NBP[2]]; NB.root.r = [0, -Math.PI / 2, 0]; runPose(NB, t, 30); setFace(NB, 'scream'); NB.wob = .5; snowPuff(tn, t, A3(NBP, [0, 1.4, 0]), 12, 16, 1.4, 1.4); } }
    const tc = T_DIG14 + (T_DONE - .3 - T_DIG14) * .55;
    if (t < tc) { cop.root.visible = true; DON.visible = true; cop.root.p = A3(GPC, [-.4, GPS[1] * g - 2.0, 0]); cop.root.r = [0, -.4, 0]; setFace(cop, 'wide'); pose_(cop, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); late.push(() => { CONE.p = wp(cop.head, [0, .45, 0]); CONE.r = [0, 0, .25]; }); }
    else { const d = t - tc; if (d < 1.0) { cop.root.visible = true; DON.visible = true; cop.root.p = [GPC[0] - 1 - d * 22, Math.max(0, 2.6 - d * 8), 1.0]; cop.root.r = [0, -Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'scream'); late.push(() => { CONE.p = wp(cop.head, [0, .45, 0]); CONE.r = [0, 0, .25]; }); } }
    if (t < T_DONE) { h.root.p = A3(dpos, [Math.sin(t * 4) * .4, 0, 0]); h.root.r = [0, -Math.PI / 2 + .9, 0]; dig(h, t, 46); face = Math.sin(t * 10) > 0 ? 'squint' : 'talksq'; fling(t, T_DIG14, T_DONE, A3(GPC, [2.6, 1.6, -1.2]), [9.5, .4, 7.5], 0, 34, 4.5, 2.6, .4, 2.0); }
    else { const u = clamp((t - T_DONE) / .4); h.root.p = lerp3(dpos, HSW, eio(u)); h.root.r = [0, u < 1 ? yawOf(dpos, HSW) : yawCam(HSW), 0]; if (u < 1) walkPose(h, t, 12, .8); proud(h); face = 'grin'; } }
  setFace(h, face); }
