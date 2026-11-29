// =====================================================================
//  EP25 "THE WALLET"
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
// ===================== EP27 scene: KEEP OFF THE GRASS =====================
const HAT0 = hero.hat.p.slice();
for (const [k, v] of Object.entries({ grin: { m: 'grin' }, scream: { e: 'wide', m: 'open' }, dizzy: { e: 'closed', m: 'o' }, wideup: { e: 'wide', m: 'o', ly: -1.3 }, worry: { brow: -1.2, m: 'frown', lx: .4 } })) faceTex('cop2_' + k, LAY.cop2, v);
lamp.visible = false; HYD.forEach(n => n.visible = false);
// scenery: hide yard trees + bushes (+ flowers), the garden path, grass tufts inside the hero lawn
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (x > -4.2 && x < 4.2 && z < -2.75 && z > -6.6 && n.s && n.s[1] < .5 && !(n.children && n.children.length)) n.visible = false; });
const cop2 = man({ id: 'cop2', shape: 'wide', neck: .28, seed: 4, skin: SK.hero, shirt: '#3d5a80', pants: '#2b3a55', shoe: '#1d1d22', cap: '#2b3a55', badge: 1 }); scene.add(cop2.root);
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
// ---------- lawn + dirt ----------
const LX0 = -3.9, LX1 = 3.9, LZ0 = -6.45, LZ1 = -2.72, LZC = (LZ0 + LZ1) / 2, LD = LZ1 - LZ0;
const GRN = { c: hex('#7cc457'), c2: hex('#6ab34a'), pat: 5, ps: 9, out: .006, spec: .05, rim: .08 };
const LAWN = new Node('box', GRN, [0, 0, LZC], [7.8, .1, LD]); scene.add(LAWN);
const DIRT = new Node('box', { c: hex('#7a5236'), c2: hex('#6a4630'), pat: 6, ps: 2, out: 0, spec: .02 }, [0, -.015, LZC], [7.8, .07, LD]); scene.add(DIRT);
// tufts on the lawn (part of the lawn: rolled with it)
const TUFT = []; for (let k = 0; k < 40; k++) { const n = B(k % 5 ? '#5fae45' : '#f2d24a', [LX0 + .2 + hsh(k, 41) * 7.4, .12, LZ0 + .15 + hsh(k, 42) * (LD - .3)], [.08, .16 + hsh(k, 43) * .12, .05], { out: 0, noShadow: 1 }, [0, hsh(k, 44) * 3, 0]); scene.add(n); TUFT.push(n); }
// the roll (axis along z)
const ROLL = new Node(); ROLL.add(new Node('cyl', { c: hex('#74bb50'), c2: hex('#5a9e3e'), pat: 5, ps: 5, out: .01, spec: .05, rim: .1 }, [0, 0, 0], [1, LD / 2, 1], [Math.PI / 2, 0, 0]));
for (const sz of [-1, 1]) { ROLL.add(new Node('cyl', { c: hex('#7a5236'), out: 0 }, [0, 0, sz * (LD / 2 + .005)], [.96, .02, .96], [Math.PI / 2, 0, 0])); ROLL.add(new Node('cyl', { c: hex('#74bb50'), out: 0 }, [0, 0, sz * (LD / 2 + .01)], [.72, .02, .72], [Math.PI / 2, 0, 0])); ROLL.add(new Node('cyl', { c: hex('#7a5236'), out: 0 }, [0, 0, sz * (LD / 2 + .015)], [.46, .02, .46], [Math.PI / 2, 0, 0])); }
scene.add(ROLL);
// sign
texC('kotg', 256, 160, (x, w, h) => { x.fillStyle = '#f4f1e8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#2f6b3a'; x.lineWidth = 12; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#2f6b3a'; x.font = '900 46px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('KEEP OFF', w / 2, 56); x.fillText('THE GRASS', w / 2, 108); });
const SGN = new Node(); SGN.add(B('#8a5a3a', [0, .55, 0], [.08, 1.1, .08], { out: .01 })); SGN.add(B('#f4f1e8', [0, 1.05, -.01], [.98, .62, .05], { out: .012 })); SGN.add(new Node('quad', { c: [1, 1, 1], tex: 'kotg', spec: 0, rim: 0, out: 0 }, [0, 1.05, .018], [.92, .56, 1])); scene.add(SGN);
const SGP = [-1.45, 0, -3.05];
// pole for vaulting (held at its middle-ish)
const POLE = B('#d8b46a', [0, 0, 0], [.07, .07, 2.6], { out: .01, spec: .3 }); scene.add(POLE);
function setPole(a, b) { POLE.visible = true; const m = lerp3(a, b, .5), d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]); POLE.p = m; POLE.s = [.07, .07, l]; POLE.r = [-Math.asin(clamp(d[1] / Math.max(l, 1e-4), -1, 1)), Math.atan2(d[0], d[2]), 0]; }
const PB = [-1.2, .02, -2.45], PL_A = [-1.4, .05, -2.95], PL_B = [1.1, .05, -3.5];
// cuffs
function mkCuff() { const o = { a: new Node('cyl', { c: hex('#b9bcc4'), out: .006, spec: .9, rim: .4 }, [0, 0, 0], [.16, .03, .16]), b: new Node('cyl', { c: hex('#b9bcc4'), out: .006, spec: .9, rim: .4 }, [0, 0, 0], [.16, .03, .16]), ch: B('#8a8e96', [0, 0, 0], [.03, .03, .2], { out: 0, spec: .9 }) }; scene.add(o.a, o.b, o.ch); return o; }
const CF = [mkCuff(), mkCuff()];
function setCuff(c, a, b) { c.a.visible = c.b.visible = c.ch.visible = true; c.a.p = a; c.b.p = b; const m = lerp3(a, b, .5), d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]); c.ch.p = m; c.ch.s = [.03, .03, Math.max(.05, l)]; c.ch.r = [-Math.asin(clamp(d[1] / Math.max(l, 1e-4), -1, 1)), Math.atan2(d[0], d[2]), 0]; }
const hand = (m, s) => wp(s < 0 ? m.armL.end : m.armR.end, [0, -.06, 0]);
// open-top police car
const PSEAT = [B('#2a2a30', [0, .9, -.6], [1.6, .12, 2.2]), B('#2a2a30', [0, 1.2, -1.6], [1.6, .55, .12]), new Node('cyl', { c: hex('#1d1d22'), out: .01 }, [.42, 1.12, .55], [.36, .04, .36], [-.9, 0, 0])]; PSEAT.forEach(n => pcar.root.add(n));
const CSEAT = new Node(null, null, [.42, .44, -.1]); pcar.root.add(CSEAT);
function setPcar(p, yaw, t, siren = 0, rz = 0) { pcar.root.visible = true; pcar.root.p = p.slice(); pcar.root.r = [0, yaw, rz]; pcar.root.children[1].visible = false; PSEAT.forEach(n => n.visible = true); pcar.l1.p[1] = pcar.l2.p[1] = 1.0; const s = Math.sin(t * 14) > 0; pcar.l1.mat.em = siren ? (s ? 1 : .2) : .25; pcar.l2.mat.em = siren ? (s ? .2 : 1) : .25; }
// fence pickets hit by the car + flying planks
const PICK = scene.children.filter(n => n.p && Math.abs(n.p[2] + 2.6) < .01 && n.s && Math.abs(n.s[1] - .9) < .01 && n.p[0] > 2.6 && n.p[0] < 5.0);
const RAILS = scene.children.filter(n => n.p && Math.abs(n.p[2] + 2.62) < .01 && n.s && n.s[0] > 15 && n.visible !== false);
const PLK = []; for (let k = 0; k < 5; k++) { const n = B('#f1ece0', [0, 0, 0], [.14, .9, .06], { out: .02 }); n.visible = false; scene.add(n); PLK.push(n); }
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const cuffedFront = m => pose_(m, { sL: [-.75, 0, -.42], sR: [-.75, 0, .42], eL: [-.7, 0, 0], eR: [-.7, 0, 0] });
const wristsOut = m => pose_(m, { sL: [-1.45, 0, -.12], sR: [-1.45, 0, .12], eL: [-.2, 0, 0], eR: [-.2, 0, 0] });
const point = (m, k = 1) => pose_(m, { sR: [-1.55, 0, -.3 * k], eR: [0, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-2.6 + Math.sin(t * 30) * .4, 0, .7], sR: [-2.6 - Math.sin(t * 30) * .4, 0, -.7], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const throwSeed = (h, t) => { const a = Math.sin(t * 9); pose_(h, { sR: [-1.4 + a * .6, 0, -.3], eR: [-.3, 0, 0], sL: [-1.0, 0, .5], eL: [-1.4, 0, 0] }); };
// ---------- timing ----------
const T_SLAM = WD.sign + .12, T_RUN0 = P[3] + .1, T_PLANT = WD.over3 - .05, T_LAND = P[4] + .1, T_CUF1 = WD.himself5 - .05, T_COP = WD.across + .3, T_CUF2 = WD.too - .1;
const T_CAR0 = P[8] + .05, T_FENCE = WD.parked - .1, T_STOP = WD.fucking2 - .15, T_EJ = WD.parked + .05;
const T_R0 = P[9] + .45, T_R1 = pend(10) - .25, T_KICK = WD.kicked, T_KEND = WD.yard + .2;
const HDR = [-1.5, 0, -6.0], C1 = [-.2, 0, -5.4], C2 = [3.1, 0, -3.25], CARP = [1.5, 0, -4.6], CARY = Math.PI / 2 + .25, NBP = [8.6, 0, -4.2];
const rollX = t => t < T_R0 ? LX0 : t < T_R1 ? lerp(LX0, LX1, eio(clamp((t - T_R0) / (T_R1 - T_R0)))) : t < T_KICK ? LX1 : lerp(LX1, 9.8, eout(clamp((t - T_KICK) / (T_KEND - T_KICK))));
const rad = x => .12 + clamp((Math.min(x, LX1) - LX0) / (LX1 - LX0)) * 1.28;
const rollAng = t => { const x = rollX(t); return -(Math.min(x, LX1) - LX0) / .7 - Math.max(0, x - LX1) / rad(LX1); };
// walking backwards while planting (z of the hero) over L13 + intro
const TI0 = P[14] - T_END, PL0 = P[13] + .3, PL1 = TI0 + (P[14] - P[13]) * 0 - .9; // PL1 in intro time
const zPlant = tt => lerp(HDR[2] + .2, -1.65, clamp((tt - PL0) / (P[14] + 1.0 * (-.9 - TI0) - PL0 + .0001)));
function setLawn(xa, za) { // lawn covers x in [xa, LX1] and z in [LZ0, za]
  const w = Math.max(.001, LX1 - xa), d = Math.max(.001, za - LZ0); LAWN.visible = w > .02 && d > .02; LAWN.p = [(xa + LX1) / 2, 0, (LZ0 + za) / 2]; LAWN.s = [w, .1, d]; TUFT.forEach(n => n.visible = n.p[0] > xa && n.p[2] < za); }
// ---------- loop intro: L14 = walks backwards planting; L0 = puts up the sign ----------
function intro(t) { const h = hero; let f = 'neutral';
  if (t < -.9) { const tt = t + T_END; const z = zPlant(tt); h.root.p = [HDR[0] + .3, 0, z]; h.root.r = [0, Math.PI, 0]; walkPose(h, t, 8, .35); throwSeed(h, t); h.body.r = [-.08, 0, 0]; f = Math.sin(t * 3) > .6 ? 'closed' : 'grin'; setLawn(LX0, Math.min(LZ1, z - .35));
    burst(Math.floor(t * 5) / 5, t, [HDR[0] + .3, .3, z - .9], [.95, .85, .4], 0, 6, .6, 1.4); SGN.visible = true; SGN.p = [.9, .05, -1.0]; SGN.r = [-Math.PI / 2, .4, 0]; return f; }
  setLawn(LX0, LZ1); const HS0 = [.35, 0, -1.75];
  if (t < 0) { const u = clamp((t + .9) / .4); h.root.p = lerp3([HDR[0] + .3, 0, -1.65], HS0, u); h.root.r = [0, lerp(Math.PI, Math.PI * 2 - .5, eout(u)), 0]; proud(h); f = 'grin';
    if (t < -.35) { SGN.visible = true; SGN.p = [.9, .05, -1.0]; SGN.r = [-Math.PI / 2, .4, 0]; } else { const v = clamp((t + .35) / .3); pose_(h, { sL: [-1.2, 0, -.3], sR: [-1.2, 0, .3], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); h.body.r = [.4 * (1 - v), 0, 0]; SGN.visible = true; SGN.p = lerp3([.9, .05, -1.0], A3(SGP, [0, .55, .2]), v); SGN.r = [-Math.PI / 2 * (1 - v), .4 * (1 - v), 0]; } return f; }
  h.root.p = HS0.slice(); h.root.r = [0, -.5, 0]; SGN.visible = true;
  if (t < T_SLAM) { const v = clamp(t / (T_SLAM - .05)); SGN.p = A3(SGP, [0, .55 + Math.sin(v * Math.PI) * .5, .2 * (1 - v)]); pose_(h, { sL: [-2.2, 0, -.2], sR: [-2.2, 0, .2], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); f = 'squint'; }
  else { const d = t - T_SLAM; const sq = Math.exp(-d * 8) * Math.sin(d * 30) * .08; SGN.p = SGP.slice(); SGN.s = [1 + sq, 1 - sq, 1 + sq]; burst(T_SLAM, t, SGP, [.6, .8, .45], 0, 8, .5, .6); proud(h); f = 'grin';
    if (t > WD.keep - .1) { point(h); h.root.r = [0, -.7, 0]; f = Math.sin(t * 12) > 0 ? 'talk' : 'grin'; } }
  return f; }
function hideAll() { for (const m of [hero, cop, cop2, NB]) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false);
  CF.forEach(c => { c.a.visible = c.b.visible = c.ch.visible = false; }); DON.visible = false; pcar.root.visible = false; ROLL.visible = false; SGN.visible = false; SGN.s = [1, 1, 1]; SGN.r = [0, 0, 0]; POLE.visible = false; PLK.forEach(p => p.visible = false);
  PICK.forEach(p => p.visible = true); setLawn(LX0, LZ1); DIRT.visible = true; }
// roll contents (front-face stickers rotating with the roll)
function rollStuff(t, x, r, ang) { const c = [x, r, LZC]; const pol = (rr, a) => [x + Math.cos(a) * rr, r + Math.sin(a) * rr];
  if (x > SGP[0] - .3) { SGN.visible = true; const p = pol(.55 * r, ang + 1.0); SGN.p = [p[0], p[1], LZ1 + .05]; SGN.r = [0, 0, ang]; SGN.s = [.8, .8, .8]; }
  if (x > C1[0] - .3) { cop.root.visible = true; const p = pol(.5 * r, ang + 3.0); cop.root.p = [p[0], p[1] - .2, LZ1 + .85]; cop.root.r = [Math.PI / 2, Math.PI, 0]; const a = Math.sin(t * 18); cop.lL.r = [-.3 + a * .6, 0, -.25]; cop.lR.r = [-.3 - a * .6, 0, .25]; cop.wob = .4; }
  if (x > CARP[0] - 2.2) { const cr = Math.min(1, r / 1.4); pcar.root.visible = true; const h = .7 * cr; pcar.root.p = [x + h * Math.sin(ang), r - h * Math.cos(ang), LZC]; pcar.root.r = [0, 0, ang]; pcar.root.s = [cr, cr, 1]; pcar.root.children[1].visible = false; PSEAT.forEach(n => n.visible = true); const s = Math.sin(t * 14) > 0; pcar.l1.mat.em = s ? 1 : .2; pcar.l2.mat.em = s ? .2 : 1; }
  if (x > C2[0] - .3) { cop2.root.visible = true; const p = pol(.45 * r, ang + 4.6); cop2.root.p = [p[0], p[1] - .2, LZ1 - .9]; cop2.root.r = [-Math.PI / 2, 0, 0]; const a = Math.sin(t * 16); pose_(cop2, { sL: [-2.8 + a * .4, 0, .6], sR: [-2.8 - a * .4, 0, -.6] }); cop2.wob = .5; setFace(cop2, 'scream'); } }
function setRoll(t) { const x = rollX(t), r = rad(x), ang = rollAng(t); ROLL.visible = x > LX0 + .05; ROLL.p = [x, r, LZC]; ROLL.r = [0, 0, ang]; ROLL.s = [2 * r, 1, 2 * r]; setLawn(Math.min(x, LX1), LZ1); if (x >= LX1) LAWN.visible = false; rollStuff(t, x, r, ang); return { x, r, ang }; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, cop2, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, cop2, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i >= 1 && i <= 8) { SGN.visible = true; SGN.p = SGP.slice(); }
  if (i === 0) face = intro(t);
  // L1: he realized his door was behind the grass
  if (i === 1) { h.root.p = [.35, 0, -1.75]; const u = clamp((t - P[1] - .2) / .35); h.root.r = [0, lerp(-.7, -Math.PI + .25, eout(u)), 0]; proud(h); face = 'neutral';
    if (t > WD.door - .2) { face = 'wide'; pose_(h, { sL: [-2.7, 0, .5], sR: [-2.7, 0, -.5], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.body.p = [0, Math.abs(Math.sin(t * 9)) * .06, 0]; }
    if (t > WD.behind) { face = Math.sin(t * 20) > 0 ? 'wide' : 'worry'; h.head.r = [0, Math.sin(t * 7) * .5, 0]; } }
  // L2: walking on it? FUCKING trespassing
  if (i === 2) { h.root.p = [.35, 0, -1.75]; h.root.r = [0, Math.PI - .3, 0]; face = 'neutral'; const tf = WD.fucking1 - .1;
    if (t < tf) { const u = clamp((t - P[2]) / .6); h.lR.r = [-1.1 * eout(u), 0, 0]; h.lR.k = .4; pose_(h, { sL: [-.6, 0, .9], sR: [-.6, 0, -.9] }); h.body.r = [-.1, 0, 0]; face = 'worry'; h.wob = .3; }
    else { const d = t - tf; h.root.p = [.35 + Math.min(d, .25) * 1.2, Math.max(0, Math.sin(Math.min(d, .3) / .3 * Math.PI)) * .9, -1.75 + Math.min(d, .25) * 2]; rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.r = [0, Math.PI - .5, 0]; } }
  // L3: pole vault (from the road, over the fence, across the lawn)
  if (i === 3) { const tv = T_PLANT;
    if (t < tv) { const u = clamp((t - T_RUN0) / (tv - T_RUN0)); h.root.p = [-1.2, 0, lerp(4.5, -1.15, u * u)]; h.root.r = [0, Math.PI, 0]; if (t > T_RUN0) { runPose(h, t, 26); late.push(() => stream(t, A3(h.root.p, [0, 1.3, .3]), [0, 0, 1], 3, 0, 14, .7, 2, .45)); dust(t, h.root.p, 8, 16); } pose_(h, { sR: [-1.1, 0, -.1], eR: [-.4, 0, 0], sL: [-1.0, 0, .3], eL: [-.8, 0, 0] }); face = 'squint'; late.push(() => { const a = hand(h, 1); setPole(A3(a, [0, .1, .5]), A3(a, [0, -.6, -2.1])); }); }
    else { const u = clamp((t - tv) / (T_LAND - tv)); h.root.p = [-1.2, Math.sin(u * Math.PI) * 3.6 + u * .12, lerp(-1.15, -3.3, u)]; h.root.r = [u * u * Math.PI / 2 * .98, Math.PI, 0]; pose_(h, { sL: [-2.9, 0, .1], sR: [-2.9, 0, -.1], eL: [0, 0, 0], eR: [0, 0, 0] }); h.lL.r = [.3, 0, 0]; h.lR.r = [.5, 0, 0]; face = u > .5 ? 'wide' : 'grin';
      if (u < .45) late.push(() => setPole(PB, hand(h, 1))); else { const f = clamp((u - .45) / .4); setPole(PB, lerp3(A3(PB, [0, 2.6, 0]), A3(PB, [-.2, .05, -2.6]), f * f)); } } }
  // L4: one inch short (face-plant on the lawn, fingertips one inch from the step)
  if (i === 4) { const d = t - T_LAND; setPole(PB, A3(PB, [-.2, .05, -2.6]));
    if (d < 0) { h.root.p = [-1.2, .12, -3.3]; h.root.r = [Math.PI / 2 * .98, Math.PI, 0]; pose_(h, { sL: [-2.9, 0, .1], sR: [-2.9, 0, -.1] }); face = 'wide'; }
    else { const sl = Math.min(d, .2) / .2; h.root.p = [-1.2, .12, lerp(-3.3, -3.58, sl)]; h.root.r = [Math.PI / 2 - .02, Math.PI, 0]; pose_(h, { sL: [-2.95, 0, .12], sR: [-2.95, 0, -.12], eL: [0, 0, 0], eR: [0, 0, 0] }); h.lL.r = [0, 0, -.1]; h.lR.r = [0, 0, .1]; face = 'closed'; h.wob = .1; burst(T_LAND, t, [-1.2, .2, -5.2], [.6, .8, .45], 0, 12, 1.0, .9); } }
  // L5: arrested himself
  if (i === 5) { h.root.p = HDR.slice(); h.root.r = [0, .15, 0];
    if (t < T_CUF1) { wristsOut(h); face = Math.sin(t * 10) > 0 ? 'squint' : 'talksq'; h.root.p = A3(HDR, [0, Math.abs(Math.sin(t * 14)) * .2, 0]); }
    else { cuffedFront(h); face = 'grin'; late.push(() => setCuff(CF[0], hand(h, -1), hand(h, 1))); } }
  if (i >= 5 && i <= 10 && rollX(t) < PL_A[0] - .2) setPole(PL_A, PL_B);
  if (i >= 6 && i <= 8) { h.root.p = HDR.slice(); h.root.r = [0, .35, 0]; cuffedFront(h); face = 'grin'; late.push(() => setCuff(CF[0], hand(h, -1), hand(h, 1))); }
  // L6: the cop sprints across the lawn
  if (i === 6) { cop.root.visible = true; DON.visible = true; const tg = WD.sprinting + .1;
    if (t < tg) { const u = clamp((t - P[6]) / (tg - P[6])); cop.root.p = [lerp(-24, -1.4, u), 0, -1.0]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p, 8, 16); }
    else if (t < T_COP) { const u = clamp((t - tg) / (T_COP - tg)); cop.root.p = lerp3([-1.4, 0, -1.0], C1, u); cop.root.r = [0, Math.PI + .2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); burst(Math.floor(t * 6) / 6, t, A3(cop.root.p, [0, .1, .4]), [.5, .75, .4], 0, 6, .4, 1.2); }
    else { const d = t - T_COP; cop.root.p = C1.slice(); cop.root.r = [-.25 * Math.exp(-d * 6) * Math.cos(d * 20), lerp(Math.PI, .3, clamp(d / .3)), 0]; setFace(cop, 'squint'); pose_(cop, { sR: [-1.3, 0, -.2], eR: [-1.0, 0, 0] }); burst(T_COP, t, C1, [.5, .75, .4], 6, 14, .8, .5); face = 'wide'; point(h); } }
  // L7: the cop arrested himself too
  if (i >= 7 && i <= 8) { cop.root.visible = true; cop.root.p = C1.slice(); cop.root.r = [0, .3, 0]; }
  if (i === 7) { setFace(cop, 'squint'); if (t < T_CUF2) { cop.head.r = [.3, -.9, 0]; setFace(cop, t > P[7] + .4 ? 'wide' : 'squint'); wristsOut(cop); if (t > P[7] + .4) cop.root.p = A3(C1, [0, Math.abs(Math.sin(t * 14)) * .2, 0]); }
    else { cuffedFront(cop); setFace(cop, 'worry'); late.push(() => setCuff(CF[1], hand(cop, -1), hand(cop, 1))); } face = t > T_CUF2 ? 'grin' : 'neutral'; point(h, -1); }
  if (i === 8) { cuffedFront(cop); late.push(() => setCuff(CF[1], hand(cop, -1), hand(cop, 1))); setFace(cop, t > T_FENCE ? 'wide' : 'worry'); }
  // L8: the partner parks on the FUCKING grass
  const carPath = t => { const a = [16, 0, 5.2], b = [4.6, 0, -2.2], c = CARP; if (t < T_FENCE) { const u = clamp((t - T_CAR0) / (T_FENCE - T_CAR0)); return { p: lerp3(a, b, u), yaw: yawOf(a, b) }; } const u = clamp((t - T_FENCE) / (T_STOP - T_FENCE)); return { p: lerp3(b, c, eout(u)), yaw: lerp(yawOf(a, b), CARY + Math.PI, eout(u)) + Math.sin(u * Math.PI) * .4 }; };
  if (i === 8 || i === 9) { const cp = carPath(t); if (i === 8 || rollX(t) < CARP[0] - 2.2) { setPcar(cp.p, cp.yaw, t, 1, t > T_FENCE && t < T_STOP ? Math.sin(t * 30) * .04 : 0); if (t > T_FENCE - .1 && t < T_FENCE + .5) { const s = A3(cp.p, [0, .5, 0]); late.push(() => burst(T_FENCE, t, [4.2, .5, -2.6], [.95, .93, .88], 0, 10, 1.0, 1.0)); } } }
  if (i >= 8) { const cut = t > T_FENCE; PICK.forEach(p => p.visible = !cut); if (i === 8 && cut) { const d = t - T_FENCE; PLK.forEach((n, k) => { if (d < 1.2) { n.visible = true; n.p = [3.4 + k * .4 + d * (k - 2) * 2, .5 + d * 4 - d * d * 7, -2.6 - d * 2.5]; n.r = [d * 9 * (k % 2 ? 1 : -1), d * 5, d * 7]; } }); } }
  if (i === 8) { const cp = carPath(t); cop2.root.visible = true;
    if (t < T_EJ) { cop2.root.p = wp(CSEAT); cop2.root.r = pcar.root.r.slice(); sitPose(cop2); pose_(cop2, { sL: [-1.25, 0, .15], sR: [-1.25, 0, -.15], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); setFace(cop2, 'grin'); }
    else { const d = t - T_EJ, u = clamp(d / .7); const a = wp(CSEAT); if (u < 1) { cop2.root.p = [lerp(a[0], C2[0], u), lerp(a[1], 0, u) + Math.sin(u * Math.PI) * 2.6, lerp(a[2], C2[2], u)]; cop2.root.r = [u * 8, -1, u * 3]; pose_(cop2, { sL: [-2.9, 0, .8], sR: [-2.9, 0, -.8] }); cop2.wob = .6; setFace(cop2, 'scream'); }
      else { const e = d - .7; cop2.root.p = A3(C2, [0, .15, 0]); cop2.root.r = [-Math.PI / 2 + clamp((e - .4) / .3) * Math.PI / 2, .3, 0]; setFace(cop2, e > .7 ? 'grin' : 'dizzy'); if (e > .7) pose_(cop2, { sR: [-2.8, 0, -.3 + Math.sin(t * 14) * .3] }); burst(T_EJ + .7, t, C2, [.5, .75, .4], 0, 10, .9, .6); cop2.root.p = A3(C2, [0, 0, 0]); } }
    if (t > WD.fucking2 - .1) { rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.p = A3(HDR, [0, Math.abs(Math.sin(t * 18)) * .3, 0]); late.push(() => setCuff(CF[0], hand(h, -1), hand(h, 1))); } }
  // L9-L10: rolls up the whole lawn with everyone on it
  if (i === 9 || i === 10) { SGN.visible = false; if (t < T_R0 || rollX(t) < C1[0] - .3) { cop.root.visible = true; cop.root.p = C1.slice(); cop.root.r = [0, .3, 0]; cuffedFront(cop); setFace(cop, 'worry'); late.push(() => setCuff(CF[1], hand(cop, -1), hand(cop, 1))); }
    if (rollX(t) < SGP[0] - .3) { SGN.visible = true; SGN.p = SGP.slice(); }
    if (rollX(t) < C2[0] - .3) { cop2.root.visible = true; cop2.root.p = C2.slice(); cop2.root.r = [0, -.4, 0]; setFace(cop2, rollX(t) > 0 ? 'wide' : 'grin'); if (rollX(t) > 0) pose_(cop2, { sL: [-2.7, 0, .5], sR: [-2.7, 0, -.5] }); }
    if (rollX(t) < CARP[0] - 2.2) setPcar(CARP, CARY + Math.PI, t, 1);
    const g = setRoll(t);
    if (t < T_R0) { const u = clamp((t - P[9]) / (T_R0 - P[9])); h.root.p = lerp3(HDR, [LX0 - .45, 0, LZC + .3], eout(u)); h.root.r = [0, yawOf(HDR, [LX0 - .45, 0, LZC]), 0]; wheelRun(h, t, 60, .4); cuffedFront(h); face = 'grin'; }
    else { h.root.p = [g.x - g.r - .35, 0, LZC + .3]; h.root.r = [0, Math.PI / 2 - .5, 0]; runPose(h, t, 20); cuffedFront(h); h.body.r = [.55, 0, 0]; face = 'squint'; burst(Math.floor(t * 5) / 5, t, [g.x, .1, LZ1 + .2], [.6, .45, .3], 0, 6, .5, .8); }
    late.push(() => setCuff(CF[0], hand(h, -1), hand(h, 1)));
    if (i === 10 && t > T_R1) { h.root.p = [LX1 - rad(LX1) - .35, 0, LZC + .3]; h.root.r = [0, .3, 0]; proud(h); face = 'grin'; } }
  // L11: kicks it into the neighbor's yard (cuffs snap off), the neighbor log-runs on top
  if (i >= 11 && i <= 13) { setRoll(t); LAWN.visible = false; TUFT.forEach(n => n.visible = false); NB.root.visible = true; }
  if (i === 11) { const hp = [LX1 - rad(LX1) - .35, 0, LZC + .3]; h.root.p = hp; h.root.r = [0, Math.PI / 2 - .4, 0]; const tk = T_KICK - .2;
    if (t < tk) { proud(h); cuffedFront(h); face = 'squint'; late.push(() => setCuff(CF[0], hand(h, -1), hand(h, 1))); h.lR.r = [.6, 0, 0]; }
    else { const d = t - tk; h.lR.r = [-1.8 * Math.exp(-Math.max(0, d - .15) * 4), 0, 0]; h.body.r = [-.2, 0, 0]; face = 'scream'; pose_(h, { sL: [-2.6, 0, .6], sR: [-2.6, 0, -.6] }); if (d < .9) { const a = A3(hand(h, -1), [0, d * 3 - d * d * 4, 0]); late.push(() => setCuff(CF[0], a, A3(a, [.25, .1, 0]))); } }
    const rx = rollX(t), r = rad(LX1); if (rx < NBP[0] - r - .2) { NB.root.p = NBP.slice(); NB.root.r = [0, -1.0, 0]; setFace(NB, t > T_KICK + .1 ? 'wide' : 'neutral'); if (t > T_KICK + .1) pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); NB.root.p = A3(NBP, [0, t > T_KICK + .25 ? Math.sin(clamp((t - T_KICK - .25) / .35) * Math.PI) * 3.4 : 0, 0]); }
    else { NB.root.p = [rx, 2 * r, LZC]; NB.root.r = [0, -Math.PI / 2 + .5, 0]; runPose(NB, t, 30); setFace(NB, 'scream'); NB.wob = .5; } }
  if (i === 12 || i === 13) { const r = rad(LX1); NB.root.p = [rollX(t) + Math.sin(t * 3) * .15, 2 * r, LZC]; NB.root.r = [0, -Math.PI / 2 + .6, 0]; runPose(NB, t, 30); setFace(NB, Math.sin(t * 2) > 0 ? 'scream' : 'wide'); NB.wob = .5; ROLL.r = [0, 0, rollAng(t) + Math.sin(t * 3) * .2]; }
  // L12: no grass, no FUCKING trespassing (walks across the dirt to his door, stomping)
  if (i === 12) { const a = [LX1 - rad(LX1) - .35, 0, LZC + .3]; const u = clamp((t - P[12] - .1) / (WD.fucking3 - .2 - P[12])); h.root.p = lerp3(a, HDR, eio(u)); h.root.r = [0, u < 1 ? yawOf(a, HDR) : .2, 0]; if (u < 1) { walkPose(h, t, 10, .9); h.lL.k *= 1.5; } else proud(h); face = 'grin';
    if (t > WD.fucking3 - .1) { const s = Math.abs(Math.sin(t * 16)); h.root.p = A3(HDR, [0, s * .5, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'grin'; if (s < .2) burst(Math.floor(t * 5) / 5, t, HDR, [.6, .45, .3], 0, 8, .6, .8); } }
  // L13: plants a brand new lawn (walking backwards, facing the door)
  if (i === 13) { LAWN.visible = true; const z = zPlant(t); h.root.p = [HDR[0] + .3, 0, z]; h.root.r = [0, Math.PI, 0]; setLawn(LX0, Math.min(LZ1, z - .35)); TUFT.forEach(n => n.visible = n.p[2] < z - .35);
    if (t < PL0) { face = 'grin'; proud(h); } else { walkPose(h, t, 8, .35); throwSeed(h, t); h.body.r = [-.08, 0, 0]; face = Math.sin(t * 3) > .6 ? 'closed' : 'grin'; burst(Math.floor(t * 5) / 5, t, [HDR[0] + .3, .3, z - .9], [.95, .85, .4], 0, 6, .6, 1.4); } }
  if (i === 14) face = intro(t - T_END);
  setFace(h, face); }
