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
// ===================== EP30 scene: THE ICE PATCH =====================
const HAT0 = hero.hat.p.slice();
R.mesh('mound', Geo.lathe([[1e-4, 0], [.5, 0], [.47, .1], [.4, .3], [.29, .58], [.16, .84], [.05, .97], [1e-4, 1]], 28));
lamp.visible = false; HYD.forEach(n => n.visible = false);
// scenery: hide yard trees + hero bush (keep the neighbor's bush at x 9.1 for the landing)
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4 && Math.abs(x - 9.1) > .1 && Math.abs(x - 9.4) > .1) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 6) n.visible = false; });
scene.children.forEach(n => { if (n.p && n.p[0] > 10.4 && n.p[0] < 11.3 && n.p[2] > -2.05 && n.p[2] < -1.55) n.visible = false; });
// frost on the grass (winter)
scene.add(new Node('box', { c: hex('#dfe8ee'), out: 0, spec: .2, rim: .1, a: .55, noShadow: 1 }, [4, -.035, -5.0], [60, .02, 4.7]));
// ---------- props ----------
const ICEM = { c: hex('#d8f2ff'), spec: .95, rim: .6, em: .12, out: .006 };
const ICE0 = [2.0, 0, -.25];
const ICE = new Node('cyl', ICEM, [ICE0[0], .012, ICE0[2]], [2.3, .02, 1.6]); scene.add(ICE);
for (let k = 0; k < 5; k++) ICE.add(new Node('box', { c: [1, 1, 1], em: .8, out: 0, noShadow: 1 }, [(hsh(k, 3) - .5) * .7, .6, (hsh(k, 4) - .5) * .6], [.18, .2, .02], [0, hsh(k, 5) * 3, 0]));
const PUD = new Node('box', { c: hex('#5d93c8'), a: .6, spec: .95, rim: .5, out: 0, noShadow: 1 }, [2, .02, -.3], [16, .03, 4.0]); scene.add(PUD);
const RINK = new Node('box', Object.assign({}, ICEM, { out: 0, noShadow: 1, a: .9 }), [0, .03, 7], [80, .03, 9.9]); scene.add(RINK);
const SALTM = { c: hex('#f4f4f2'), out: .008, spec: .2, rim: .3, c2: hex('#e2e2e6'), pat: 6, ps: 4 };
const SM = new Node('mound', SALTM); scene.add(SM);
const setM = (m, p, s, g) => { m.visible = g > .01; m.p = p.slice(); const q = Math.max(.05, Math.pow(g, .35)); m.s = [s[0] * q, s[1] * g, s[2] * q]; };
// salt shaker in hand
const SHK = new Node(null, null, [0, -.1, .06]); SHK.add(new Node('cyl', { c: hex('#f4f4f2'), out: .01, spec: .5 }, [0, 0, 0], [.1, .09, .1])); SHK.add(new Node('cyl', { c: hex('#c8ccd6'), out: 0, spec: .9 }, [0, .1, 0], [.1, .02, .1])); hero.armR.end.add(SHK);
const GR = []; for (let k = 0; k < 3; k++) { const n = new Node('box', { c: [1, 1, 1], out: 0, em: .5, noShadow: 1 }, [0, 0, 0], [.035, .035, .035]); scene.add(n); GR.push(n); }
// salt sack (world prop held overhead)
texC('saltbag', 256, 256, (x, w, h) => { x.fillStyle = '#f4f4f2'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a6fd8'; x.fillRect(0, 70, w, 116); x.font = '900 86px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText('SALT', w / 2, 118); x.font = '800 24px "Inter Display"'; x.fillText('EXTRA LARGE', w / 2, 168); x.fillStyle = '#d8302c'; x.fillRect(0, 210, w, 20); });
const SACK = new Node(); SACK.add(B('#f4f4f2', [0, 0, 0], [1.1, 1.5, .6], { out: .012, spec: .1 })); SACK.add(new Node('quad', { c: [1, 1, 1], tex: 'saltbag', spec: 0, rim: 0, out: 0 }, [0, 0, .305], [1.05, 1.4, 1])); scene.add(SACK);
// flamethrower: tank on the back + gun in the right hand
const TANK = new Node(null, null, [0, 1.4, -.3]); TANK.add(new Node('cyl', { c: hex('#d8302c'), out: .012, spec: .6 }, [-.13, 0, 0], [.22, .38, .22])); TANK.add(new Node('cyl', { c: hex('#d8302c'), out: .012, spec: .6 }, [.13, 0, 0], [.22, .38, .22])); TANK.add(B('#2a2a30', [0, .05, .02], [.5, .08, .26], { out: 0 })); hero.body.add(TANK);
const GUN = new Node(null, null, [0, -.1, .1]); GUN.add(B('#3a3a40', [0, 0, .25], [.12, .14, .7], { spec: .5 })); GUN.add(new Node('cyl', { c: hex('#8a8e96'), out: 0, spec: .9 }, [0, .02, .68], [.09, .1, .09], [1.5708, 0, 0])); GUN.add(B('#ffd23a', [0, -.12, .1], [.06, .16, .06], { out: 0 }));
const NOZ = new Node(null, null, [0, .02, .8]); GUN.add(NOZ); hero.armR.end.add(GUN);
const FLM = []; for (let k = 0; k < 36; k++) { const n = new Node('box', { c: [1, .6, .2], em: 1, a: .85, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.2, .2, .2]); n.visible = false; scene.add(n); FLM.push(n); }
function flame(t, o, d, len, n1 = 36, rad = .5) { d = norm(d); const p1 = norm(cross(d, [0, 1, 0])), p2 = cross(p1, d);
  for (let k = 0; k < n1; k++) { const q = FLM[k]; const f = (t * 3.2 + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283, r = rad * f * (.3 + hsh(k, 3)); q.visible = true;
    q.p = [o[0] + d[0] * len * f + (p1[0] * Math.cos(a) + p2[0] * Math.sin(a)) * r, o[1] + d[1] * len * f + (p1[1] * Math.cos(a) + p2[1] * Math.sin(a)) * r + f * f * .6, o[2] + d[2] * len * f + (p1[2] * Math.cos(a) + p2[2] * Math.sin(a)) * r];
    q.mat.c = f < .25 ? [1, .95, .5] : f < .6 ? [1, .58, .16] : [.95, .28, .1]; q.mat.a = .9 * (1 - f * .7); const s = .12 + f * .5 * (rad + .3); q.s = [s, s, s]; q.r = [t * 7 + k, k, 0]; } }
// rubber duck
const DUCK = new Node(); DUCK.add(B('#ffd23a', [0, .12, 0], [.32, .22, .42], { spec: .4 })); DUCK.add(B('#ffd23a', [0, .32, .14], [.2, .2, .2], { spec: .4 })); DUCK.add(B('#f07a2a', [0, .3, .28], [.1, .05, .1], { out: 0 })); DUCK.add(B('#1b1b20', [.08, .36, .22], [.03, .04, .02], { out: 0 })); DUCK.add(B('#1b1b20', [-.08, .36, .22], [.03, .04, .02], { out: 0 })); scene.add(DUCK);
// ice block (around the cop)
const IB = new Node('box', { c: hex('#bfe8ff'), a: .45, spec: .95, rim: .7, em: .08, out: .012, noShadow: 1 }); scene.add(IB);
// skates + broom
const BLADES = []; for (const lg of [hero.legL, hero.legR]) { const b = new Node(); b.add(B('#c8ccd6', [0, -.07, .07], [.05, .08, .46], { spec: .95, out: .01 })); b.add(B('#2a2a30', [0, -.03, -.08], [.05, .05, .04], { out: 0 })); b.add(B('#2a2a30', [0, -.03, .22], [.05, .05, .04], { out: 0 })); lg.end.add(b); BLADES.push(b); }
const BRM = new Node(null, null, [0, -.1, .05]); BRM.add(new Node('cyl', { c: hex('#c98a4a'), out: .008 }, [0, -.2, .4], [.05, .8, .05], [1.2, 0, 0])); BRM.add(B('#e3263a', [0, -.6, 1.15], [.5, .1, .22], { out: .01 }, [1.2, 0, 0])); BRM.add(B('#2a2a30', [0, -.66, 1.2], [.48, .06, .18], { out: 0 }, [1.2, 0, 0])); hero.armR.end.add(BRM);
// spinning car
const SCAR = car({ body: '#3f9c94', stripe: '#f4f1e8' }); SCAR.l1.visible = SCAR.l2.visible = false; scene.add(SCAR.root);
// neighbor
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
// bins (head.js moved them to x 12.6 / 13.4)
const BINS = scene.children.filter(n => n.p && n.p[0] > 12.0 && n.p[0] < 14.0 && n.p[2] > -2.1 && n.p[2] < -1.5).map((n, k) => ({ n, p0: n.p.slice(), r0: (n.r || [0, 0, 0]).slice(), k }));
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [-.5, 0, -.3], eR: [-.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const shiver = (m, t, a = 1) => { m.root.p = A3(m.root.p, [Math.sin(t * 70) * .03 * a, 0, 0]); pose_(m, { sL: [-.6, 0, -.5], sR: [-.6, 0, .5], eL: [-1.9, 0, 0], eR: [-1.9, 0, 0] }); m.body.r = [.05, 0, Math.sin(t * 60) * .04 * a]; };
const aim = (h) => pose_(h, { sR: [-1.25, 0, -.05], eR: [-.15, 0, 0], sL: [-1.1, 0, .35], eL: [-.7, 0, 0] });
// ---------- key positions / timing ----------
const HI = [2.0, 0, -1.9]; const S0E = [6.5, 4.4, 8.0];
const yawCam = p => yawOf(p, S0E);
const T_SL = WD.slipped + .02, T_LAND = T_SL + .5;
const T_SK0 = WD.salted + .05, T_SAK0 = WD.little + .05, T_SM1 = pend(3) - .1;
const NBA = [-6.5, 0, -.25], T_NBS = WD.slipped4 + .05, T_NBT = T_NBS + .35, T_NBL = WD.salt4 + .35, NBL = [9.25, 2.15, -3.5];
const T_F0 = WD.melted + .1, T_BIG = WD.fucking2 - .05, T_MELT = WD.flame + .3;
const T_PUD = P[6] + .05;
const COPP = [4.5, 0, .1], T_COP = WD.complain - .2;
const T_FRZ = WD.froze + .1;
const T_FALL = WD.fucking3 - .05;
const T_PUSH = WD.played + .05, T_HIT = WD.cop12 + .15, BLK0 = [4.5, 0, .1], BLK1 = [12.3, 0, -1.25];
const T_THAW = WD.melted13 + .05;
const T_RAGE = WD.fucking4 - .08, T_CALM = WD.patch + .35;
const nightF = t => { const i = ph(t); if (i < 8 || i > 13) return 0; if (i === 13) return 1 - clamp((t - P[13]) / .6); return clamp((t - P[8]) / 1.3); };
const iced = t => t >= T_FRZ && t < T_THAW + .4;
function pudAt(t) { const i = ph(t); if (i < 6) return; if (i >= 14) return; let w = 16, a = 1;
  if (i === 6) w = lerp(2.2, 16, eout(clamp((t - T_PUD) / .7)));
  PUD.visible = true; PUD.s = [w, .03, 4.0]; const fr = iced(t); PUD.mat.c = fr ? hex('#d4f0ff') : hex('#5d93c8'); PUD.mat.a = fr ? .88 : .6; PUD.mat.em = fr ? .12 : 0;
  if (i === 13) { a = 1 - clamp((t - T_THAW) / .4); if (a <= 0) PUD.visible = false; PUD.s = [w, .03 * a, 4.0 * Math.max(.05, a)]; }
  if (t >= T_FRZ && t < T_THAW + .4) { RINK.visible = true; const g = i === 9 ? eout(clamp((t - T_FRZ) / .5)) : i === 13 ? 1 - clamp((t - T_THAW) / .4) : 1; RINK.s = [80, .03, 9.9 * Math.max(.02, g)]; RINK.p = [0, .03, 2.1 + 4.95 * Math.max(.02, g)]; if (g <= .02) RINK.visible = false; } }
function copBlock(t, p, frozenPose = true) { cop.root.visible = true; cop.root.p = p.slice(); cop.root.r = [0, yawOf(p, [HI[0], 0, HI[2]]) + .5, 0]; argue(cop, T_FRZ - .02, 1.2); cop.wob = 0; setFace(cop, 'wide');
  IB.visible = true; IB.p = A3(p, [0, 1.55, 0]); IB.s = [1.45, 3.15, 1.15]; IB.r = [0, cop.root.r[1], 0]; }
// ---------- loop intro: hero behind the ice patch, glaring at it ----------
function intro(t) { const h = hero; h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) * .5, 0]; ICE.visible = true; pose_(h, { sL: [.15, 0, .55], sR: [.15, 0, -.55], eL: [-1.4, 0, 0], eR: [-1.4, 0, 0] });
  h.head.r = [.32, 0, 0]; h.body.r = [.12, 0, 0]; let f = 'squint';
  if (t > .3 && t < P[1] - .05) { const s = Math.sin(t * 3); h.head.r = [.32, s * .15, 0]; if (t > WD.ice0 && t < WD.ice0 + .5) f = 'half'; }
  return f; }
function hideAll() { for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); FLM.forEach(f => f.visible = false); STRK.forEach(s => s.visible = false); GR.forEach(g => g.visible = false);
  ICE.visible = false; PUD.visible = false; RINK.visible = false; SM.visible = false; SHK.visible = false; SACK.visible = false; TANK.visible = false; GUN.visible = false; DUCK.visible = false; IB.visible = false;
  BLADES.forEach(b => b.visible = false); BRM.visible = false; SCAR.root.visible = false; DON.visible = false; NB.phone.visible = false; pcar.root.visible = false;
  BINS.forEach(b => { b.n.p = b.p0.slice(); b.n.r = b.r0.slice(); }); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function nbBush(t) { NB.root.visible = true; NB.root.p = NBL.slice(); NB.root.r = [Math.PI, .4, .1]; const a2 = Math.sin(t * 9); NB.lL.r = [-.3 + a2 * .5, 0, -.35]; NB.lR.r = [-.3 - a2 * .5, 0, .35]; NB.wob = .45; setFace(NB, 'worry'); }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i >= 5 && i <= 12) nbBush(t);
  if (i === 0) face = intro(t);
  // L1: walks onto the ice, slips (airborne, horizontal), lands flat; FUCKING -> flails
  if (i === 1) { ICE.visible = true;
    if (t < T_SL) { const u = clamp((t - P[1]) / (T_SL - P[1])); h.root.p = [HI[0], 0, lerp(HI[2], -.35, u)]; h.root.r = [0, 0, 0]; walkPose(h, t, 10, .7); face = 'neutral'; }
    else if (t < T_LAND) { const u = clamp((t - T_SL) / (T_LAND - T_SL)); const up = u < .25 ? eout(u / .25) : u < .7 ? 1 : 1 - Math.pow((u - .7) / .3, 2); h.root.p = [HI[0], up * 1.5, -.35 + u * .3]; h.root.r = [-Math.PI / 2 * eout(clamp(u / .3)), 0, Math.sin(u * 9) * .08];
      pose_(h, { sL: [-2.6, 0, 1.2], sR: [-2.6, 0, -1.2], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.lL.r = [-.5, 0, -.3]; h.lR.r = [-.2, 0, .3]; face = 'scream'; h.wob = .6; late.push(() => { h.hat.p = A3(HAT0, [0, .3 + up * .6, 0]); }); }
    else { const d = t - T_LAND; h.root.p = [HI[0], .05, -.05]; h.root.r = [-Math.PI / 2, 0, 0]; burst(T_LAND, t, [HI[0], .3, -1.4], [.95, .97, 1], 0, 10, 1.2, .8);
      if (t > WD.fucking1 - .08 && t < WD.time + .2) { const a = Math.sin(t * 32); pose_(h, { sL: [-1.6 + a * .9, 0, 1.0], sR: [-1.6 - a * .9, 0, -1.0] }); h.lL.r = [-.8 - a * .6, 0, -.2]; h.lR.r = [-.8 + a * .6, 0, .2]; h.wob = .6; face = 'scream'; h.root.p[1] = .05 + Math.abs(a) * .12; }
      else { pose_(h, { sL: [-.2, 0, 1.3], sR: [-.2, 0, -1.3] }); face = d < .3 ? 'closed' : 'dizzy'; h.head.r = [0, Math.sin(t * 6) * .25, 0]; }
      late.push(() => { const hb = clamp(d / .45); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(hb * Math.PI)) * 1.1, 0]); h.hat.r = [hb * 6.28, 0, -.32]; }); } }
  // L2: salts it with a tiny shaker (three grains)
  if (i === 2) { ICE.visible = true; h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) * .4, 0]; SHK.visible = true; face = 'squint'; h.head.r = [.3, 0, 0];
    const s = t > T_SK0 ? Math.sin((t - T_SK0) * 26) : 0; pose_(h, { sR: [-1.15 + s * .25, 0, -.1], eR: [-.4 + s * .2, 0, 0], sL: [.1, 0, .4], eL: [-1.6, 0, 0] });
    late.push(() => { const o = wp(SHK, [0, .12, 0]); GR.forEach((g, k) => { const t0 = T_SK0 + .1 + k * .25; const d = t - t0; if (d < 0) return; g.visible = true; g.p = [o[0] + (hsh(k, 2) - .5) * .1, Math.max(.03, o[1] - d * d * 5 - d), o[2] + (hsh(k, 3) - .5) * .1]; }); }); }
  // L3: ... with a little more salt (giant sack, mound)
  if (i === 3) { ICE.visible = t < T_SM1; h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) * .4, 0]; face = t > T_SAK0 ? 'grin' : 'neutral';
    pose_(h, { sL: [-2.75, 0, .45], sR: [-2.75, 0, -.45], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.r = [-.1, 0, 0];
    const tip = clamp((t - T_SAK0) / .3); late.push(() => { SACK.visible = true; SACK.p = wp(h.head, [0, 1.45, .25 + tip * .2]); SACK.r = [tip * 2.2, yawCam(HI) * .4, 0]; if (tip > .5) { const o = wp(h.head, [0, 1.0, 1.0]); stream(t, o, [0, -1, .25], o[1], 0, 40, .45, 1.6, .9); } });
    setM(SM, ICE0, [3.0, 1.9, 2.4], eout(clamp((t - T_SAK0 - .1) / (T_SM1 - T_SAK0 - .1)))); }
  // L4: the neighbor walks onto the salt mound, launches over the fence into his bush
  if (i === 4) { setM(SM, ICE0, [3.0, 1.9, 2.4], 1); h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) * .4, 0]; proud(h); face = 'grin'; NB.root.visible = true;
    if (t < T_NBS) { const u = clamp((t - P[4]) / (T_NBS - P[4])); NB.root.p = lerp3(NBA, [.6, 0, -.25], u); NB.root.r = [0, Math.PI / 2, 0]; walkPose(NB, t, 9, .7); phonePose(NB); setFace(NB, 'talk'); }
    else if (t < T_NBT) { const u = clamp((t - T_NBS) / (T_NBT - T_NBS)); NB.root.p = [lerp(.6, 2.1, u), 1.9 * Math.sin(u * Math.PI / 2), -.25]; NB.root.r = [-.6 * u, Math.PI / 2, 0]; pose_(NB, { sL: [-2.6, 0, .8], sR: [-2.6, 0, -.8] }); NB.lL.r = [-1.2, 0, 0]; NB.lR.r = [.5, 0, 0]; setFace(NB, 'wide'); NB.wob = .5; face = 'wide'; }
    else if (t < T_NBL) { const u = clamp((t - T_NBT) / (T_NBL - T_NBT)); NB.root.p = [lerp(2.1, NBL[0], u), lerp(1.9, NBL[1], u) + Math.sin(u * Math.PI) * 4.2, lerp(-.25, NBL[2], u)]; NB.root.r = [u * Math.PI * 3, Math.PI / 2 - u * 1.2, u * 1.5]; pose_(NB, { sL: [-2.9, 0, .9], sR: [-2.9, 0, -.9] }); setFace(NB, 'scream'); NB.wob = .7; face = 'wide'; h.head.r = [0, .6, 0]; }
    else { nbBush(t); burst(T_NBL, t, [NBL[0], 1.2, NBL[2]], [.45, .75, .35], 0, 12, 1.2, 1.4); face = 'grin'; } }
  // L5: melts it all with a FUCKING flamethrower
  if (i === 5) { ICE.visible = t < T_MELT; ICE.s = [2.3 * (1 - clamp((t - T_F0) / (T_MELT - T_F0)) * .6), .02, 1.6]; h.root.p = HI.slice(); h.root.r = [0, 0, 0]; TANK.visible = true; GUN.visible = true; aim(h); face = 'squint';
    const g = 1 - clamp((t - T_F0) / (T_MELT - T_F0)); setM(SM, ICE0, [3.0, 1.9, 2.4], g);
    if (t > T_F0) { const big = t > T_BIG; face = big ? (Math.sin(t * 20) > 0 ? 'scream' : 'squint') : 'squint'; if (big) { h.root.p = A3(HI, [Math.sin(t * 50) * .05, 0, -Math.min(.6, (t - T_BIG) * .8)]); h.body.r = [-.15, 0, Math.sin(t * 40) * .05]; late.push(() => { h.hat.p = A3(HAT0, [0, .25 + Math.sin(t * 40) * .05, -.1]); }); }
      late.push(() => { const o = wp(NOZ); flame(t, o, [0, -.32, 1], big ? 5.2 : 2.6, 36, big ? 1.1 : .45); });
      if (g > .05) burst(Math.floor(t * 4) / 4, t, A3(ICE0, [0, 1.0 * g + .3, 0]), [.92, .92, .95], 0, 12, 1.0, 2.0); } }
  // L6: the whole sidewalk is a puddle (rubber duck floats by)
  if (i === 6) { h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) * .4, 0]; TANK.visible = true; GUN.visible = true; proud(h); face = t < T_PUD + .7 ? 'neutral' : 'wide'; h.head.r = [.35, 0, 0];
    burst(T_PUD, t, A3(ICE0, [0, .3, 0]), [.7, .85, 1], 0, 12, 2.2, 1.2); }
  if (i >= 6 && i <= 12) { DUCK.visible = true; const tx = Math.min(t, T_FRZ); DUCK.p = [lerp(-4, 9, clamp((tx - P[6]) / 7)), .03 + (iced(t) ? 0 : Math.sin(t * 4) * .03), .9]; DUCK.r = [0, Math.PI / 2 + Math.sin(tx * 2) * .3, iced(t) ? .15 : Math.sin(t * 3) * .1]; }
  pudAt(t);
  // L7: the cop sprints in through the puddle (huge splashes) to complain
  if (i >= 7 && i <= 8) { h.root.p = HI.slice(); TANK.visible = true; GUN.visible = true; }
  if (i === 7) { cop.root.visible = true; DON.visible = true; h.root.r = [0, yawOf(HI, COPP) * .6, 0]; proud(h); face = 'neutral';
    if (t < T_COP) { const u = clamp((t - P[7]) / (T_COP - P[7])); cop.root.p = [lerp(-24, COPP[0], u), 0, lerp(.7, COPP[2], u)]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); burst(Math.floor(t * 6) / 6, t, A3(cop.root.p, [0, .2, 0]), [.7, .85, 1], 0, 12, 1.0, 2.6); }
    else { const d = t - T_COP; cop.root.p = COPP.slice(); cop.root.r = [-.25 * Math.exp(-d * 6) * Math.cos(d * 20), yawOf(COPP, HI), 0]; argue(cop, t, 1.2); setFace(cop, Math.sin(t * 18) > 0 ? 'talksq' : 'squint'); burst(T_COP, t, A3(HI, [0, 1.6, .2]), [.7, .85, 1], 0, 14, 1.6, 1.8); face = d < .3 ? 'closed' : 'squint'; h.head.r = [0, .5, 0]; } }
  // L8: the sun goes down: everybody shivers
  if (i === 8) { cop.root.visible = true; DON.visible = true; cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, HI), 0]; const s = clamp((t - P[8]) / 1.0);
    if (s < .5) { argue(cop, t, 1.2 * (1 - s)); setFace(cop, 'talksq'); } else { shiver(cop, t, s); setFace(cop, 'worry'); }
    h.root.r = [0, yawOf(HI, COPP) * .5, 0]; shiver(h, t, s); face = 'worry'; }
  // L9: everything freezes (cop in an ice block, hero's feet stuck)
  if (i === 9) { h.root.p = HI.slice(); TANK.visible = true; GUN.visible = true; h.root.r = [0, yawCam(HI) * .4, 0];
    if (t < T_FRZ) { cop.root.visible = true; cop.root.p = COPP.slice(); cop.root.r = [0, yawOf(COPP, HI), 0]; shiver(cop, t); setFace(cop, 'worry'); shiver(h, t); face = 'worry'; }
    else { copBlock(t, COPP); IB.s = IB.s.map(v => v * eback(clamp((t - T_FRZ) / .25))); burst(T_FRZ, t, A3(COPP, [0, 1.6, 0]), [.9, .97, 1], 0, 14, 1.6, 1.2);
      const a = Math.sin(t * 9); h.body.r = [a * .35, 0, 0]; pose_(h, { sL: [-1.4 - a * .8, 0, .5], sR: [-1.4 + a * .8, 0, -.5] }); h.wob = .45; face = 'scream'; } }
  // L10: one giant FUCKING ice rink (car spins past, hero can't stand)
  if (i >= 10 && i <= 11) copBlock(t, COPP);
  if (i === 10) { SCAR.root.visible = true; const u = clamp((t - P[10]) / (T_FALL - P[10])); SCAR.root.p = [lerp(-14, 16, u), 0, 6.6 + Math.sin(u * 6) * 1.0]; SCAR.root.r = [0, t * 7, 0];
    h.root.p = [HI[0], 0, -.6]; h.root.r = [0, yawCam(HI) * .3, 0];
    if (t < T_FALL) { wheelRun(h, t, 34, -.1); h.body.p = [0, .05, 0]; h.root.p = A3(h.root.p, [Math.sin(t * 7) * .3, 0, 0]); face = 'scream'; }
    else { const d = t - T_FALL; const u2 = clamp(d / .3); h.root.p = [HI[0], Math.sin(u2 * Math.PI) * .6, -.4]; h.root.r = [-Math.PI / 2 * eout(u2), 0, 0]; burst(T_FALL + .3, t, [HI[0], .2, -1.5], [.95, .97, 1], 0, 10, 1.2, .8);
      if (d > .3) { const a = Math.sin(t * 32); pose_(h, { sL: [-1.6 + a * .9, 0, 1.0], sR: [-1.6 - a * .9, 0, -1.0] }); h.lL.r = [-.8 - a * .6, 0, -.2]; h.lR.r = [-.8 + a * .6, 0, .2]; h.wob = .6; face = Math.sin(t * 20) > 0 ? 'scream' : 'squint'; } else face = 'wide';
      late.push(() => { const hb = clamp(d / .5); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(hb * Math.PI)) * 1.0, 0]); }); } }
  // L11: puts on skates: pirouette
  if (i === 11) { BLADES.forEach(b => b.visible = true); const d = t - P[11]; const c = [HI[0] - .2, 0, -.3];
    h.root.p = A3(c, [Math.sin(d * 3) * .6, .06, Math.cos(d * 3) * .3]); h.root.r = [0, d * d * 14, 0]; pose_(h, { sL: [-1.2, 0, 1.45], sR: [-1.2, 0, -1.45], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.lR.r = [-1.1, 0, .25]; h.lR.k = .2; h.body.r = [.12, 0, 0]; face = 'grin'; h.wob = .25;
    late.push(() => { h.hat.r = [0, 0, -.32 - Math.min(.5, d * .3)]; }); }
  // L12: curling with the cop (pushes the block, sweeps like mad, STRIKE into the bins)
  if (i === 12) { BLADES.forEach(b => b.visible = true); const sl = clamp((t - T_PUSH) / (T_HIT - T_PUSH)); const bp = t < T_PUSH ? BLK0 : t < T_HIT ? lerp3(BLK0, BLK1, sl) : BLK1;
    copBlock(t, bp); if (t > T_HIT) { const d = t - T_HIT; IB.r = [0, cop.root.r[1] + Math.sin(d * 30) * Math.exp(-d * 5) * .1, 0]; setFace(cop, 'dizzy'); }
    if (t < T_PUSH) { h.root.p = A3(BLK0, [-1.1, .06, -.1]); h.root.r = [0, Math.PI / 2, 0]; pose_(h, { sL: [-1.5, 0, .2], sR: [-1.5, 0, -.2] }); h.body.r = [.45, 0, 0]; face = 'squint'; }
    else { BRM.visible = true; const hx = t < T_HIT ? bp[0] + .9 : BLK1[0] - 1.6; h.root.p = [hx, .06, (t < T_HIT ? bp[2] : BLK1[2]) + 1.25]; h.root.r = [0, Math.PI / 2 + .6, 0]; const a = Math.sin(t * 40);
      if (t < T_HIT) { pose_(h, { sR: [-.9 + a * .5, 0, -.2], eR: [-.4, 0, 0], sL: [-1.0 + a * .5, 0, .3], eL: [-.8, 0, 0] }); h.body.r = [.5, 0, a * .08]; face = Math.sin(t * 10) > 0 ? 'squint' : 'talksq'; h.lR.r = [-.5, 0, .2]; }
      else { pose_(h, { sR: [-2.8, 0, -.3], sL: [-2.8, 0, .3], eR: [0, 0, 0], eL: [0, 0, 0] }); BRM.visible = true; face = 'grin'; h.root.p[1] = .06 + Math.abs(Math.sin((t - T_HIT) * 10)) * .4; } }
    if (t > T_HIT) { const d = Math.min(t - T_HIT, 1.1); BINS.forEach(b => { const vx = 2 + hsh(b.k, 1) * 3, vy = 5 + hsh(b.k, 2) * 3, vz = (hsh(b.k, 3) - .5) * 3; b.n.p = [b.p0[0] + vx * d, Math.max(b.p0[1] * .4, b.p0[1] + vy * d - 4.9 * d * d), b.p0[2] + vz * d]; b.n.r = [d * 6 * hsh(b.k, 4), d * 3, d * 8 * (hsh(b.k, 5) - .5)]; }); burst(T_HIT, t, [12.8, 1.0, -1.6], [.8, .9, 1], 0, 16, 2.0, 2.2); } }
  // L13: by morning it all melts (cop pops out of the dripping block and zooms off)
  if (i === 13) { BINS.forEach(b => { const d = 1.1, vx = 2 + hsh(b.k, 1) * 3, vy = 5 + hsh(b.k, 2) * 3, vz = (hsh(b.k, 3) - .5) * 3; b.n.p = [b.p0[0] + vx * d, Math.max(b.p0[1] * .4, b.p0[1] + vy * d - 4.9 * d * d), b.p0[2] + vz * d]; b.n.r = [d * 6 * hsh(b.k, 4), d * 3, d * 8 * (hsh(b.k, 5) - .5)]; });
    h.root.p = [BLK1[0] - 2.4, 0, BLK1[2] + 1.4]; h.root.r = [0, yawOf(h.root.p, [12.0, 4.6, 8.0]), 0]; proud(h); BRM.visible = true; face = 'grin';
    const g = 1 - clamp((t - T_THAW) / .4); if (g > 0) { copBlock(t, BLK1); IB.s = [1.45 * (.6 + .4 * g), 3.15 * g, 1.15 * (.6 + .4 * g)]; IB.p = A3(BLK1, [0, 1.55 * g, 0]); setFace(cop, 'worry'); }
    else { const d = t - T_THAW - .4; cop.root.visible = true; DON.visible = true; if (d < .25) { cop.root.p = BLK1.slice(); cop.root.r = [0, Math.PI / 2, 0]; setFace(cop, 'wide'); cop.root.p[1] = Math.sin(d / .25 * Math.PI) * .5; } else { cop.root.p = [BLK1[0] + (d - .25) * 26, 0, BLK1[2] + 1.2]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'scream'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); } face = 'wide'; } }
  // L14: except one FUCKING patch (same spot) -> rage -> back to glaring (loop)
  if (i === 14) { face = intro(t); ICE.visible = true; const g = eback(clamp((t - P[14] - .05) / .3)); ICE.s = [2.3 * g, .02, 1.6 * g];
    if (t < T_RAGE) { face = t < P[14] + .5 ? 'wide' : 'squint'; if (t < P[14] + .5) h.head.r = [.3, 0, 0]; }
    else if (t < T_CALM) { rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.p = A3(HI, [0, Math.abs(Math.sin(t * 16)) * .5, 0]); h.head.r = [.1, 0, 0]; } }
  setFace(h, face); }
