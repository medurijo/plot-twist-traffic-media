// ===================== EP32 scene: CHRISTMAS LIGHTS =====================
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5]; }), 24));
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.03, 1], [1e-4, 1]], 24));
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
const setPole = (n, a, b, w = .05) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d) || 1e-3; n.visible = true; n.p = lerp3(a, b, .5); n.s = [w, w, L]; n.r = [-Math.asin(clamp(d[1] / L, -1, 1)), Math.atan2(d[0], d[2]), 0]; };
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- eave string (FAIRY on the hero's eaves) ----------
let EAVE = null, FENCEL, EAVE_C, FEN_C; const BAD = 13;
function initF() { if (EAVE) return; EAVE = FAIRY.filter(f => Math.abs(f.p[2] + 6.86) < .01); FENCEL = FAIRY.filter(f => Math.abs(f.p[2] + 6.86) >= .01); EAVE_C = EAVE.map(f => f.mat.c.slice()); FEN_C = FENCEL.map(f => f.mat.c.slice()); }
// ---------- bulb pool for the wraps ----------
const BC = [[1, .25, .2], [1, .85, .25], [.3, .7, 1], [.3, 1, .4], [1, .45, .8]];
const BUL = []; for (let k = 0; k < 330; k++) { const n = new Node('box', { c: BC[k % 5].slice(), em: .2, out: 0, noShadow: 1 }, [0, -50, 0], [.13, .16, .13]); n.visible = false; scene.add(n); BUL.push(n); }
let LIT = 0, TT = 0; // LIT 0 = unlit, 2 = super bright
function setBulb(k, p) { const n = BUL[k]; n.visible = true; n.p = p; const c = BC[k % 5]; const on = LIT > 0;
  n.mat.c = on ? c.slice() : c.map(v => v * .45); n.mat.em = on ? 1 : .08; const s = on ? 1.5 : 1.25; n.s = [.14 * s, .17 * s, .14 * s]; }
// house rows: facade (z=-6.93) + roof slope
const HROWS = [[.95, -6.93], [1.65, -6.93], [3.25, -6.93], [4.55, -7.46], [5.25, -8.16], [5.95, -8.86]];
const NH = 25, H0 = 0;
function houseWrap(u) { HROWS.forEach(([y, z], r) => { const f = clamp(u * HROWS.length - r); for (let j = 0; j < NH; j++) { const jj = r % 2 ? NH - 1 - j : j; if (j / NH >= f) continue; const x = -3.05 + jj * 6.1 / (NH - 1); setBulb(H0 + r * NH + jj, [x, y - Math.abs(Math.sin(jj * .9)) * .1, z]); } }); }
function houseZip(u) { const r = Math.min(HROWS.length - 1, Math.floor(u * HROWS.length)); const f = clamp(u * HROWS.length - r); const x = r % 2 ? lerp(3.05, -3.05, f) : lerp(-3.05, 3.05, f); return [x, Math.max(0, HROWS[r][0] - 2.1), -6.2]; }
// helix around an axis
function helix(n0, n, A, Bp, r0, r1, turns, u) { const d = [Bp[0] - A[0], Bp[1] - A[1], Bp[2] - A[2]]; const L = Math.hypot(...d); const ax = d.map(v => v / L); const p1 = norm(cross(ax, Math.abs(ax[1]) > .9 ? [1, 0, 0] : [0, 1, 0])); const p2 = cross(ax, p1);
  for (let k = 0; k < n; k++) { const f = k / (n - 1); if (f > u) break; const a = f * turns * 6.283, r = lerp(r0, r1, f); setBulb(n0 + k, [A[0] + d[0] * f + (p1[0] * Math.cos(a) + p2[0] * Math.sin(a)) * r, A[1] + d[1] * f + (p1[1] * Math.cos(a) + p2[1] * Math.sin(a)) * r, A[2] + d[2] * f + (p1[2] * Math.cos(a) + p2[2] * Math.sin(a)) * r]); } }
const T0B = 150, NT = 75, NB0 = 225, NNB = 50, CB0 = 275, NCB = 55;
// ---------- christmas tree ----------
const XT = [4.75, 0, -4.6]; const TREE = new Node(); TREE.p = XT.slice(); scene.add(TREE);
TREE.add(new Node('cyl', M('#6b4a36', { out: .01 }), [0, .3, 0], [.3, .6, .3]));
for (const [y, r, h] of [[.45, 2.7, 1.8], [1.45, 2.2, 1.7], [2.35, 1.6, 1.6], [3.15, 1.0, 1.3]]) TREE.add(new Node('cone', { c: hex('#2f7a45'), out: .012, spec: .05 }, [0, y, 0], [r, h, r]));
const STAR = new Node('box', { c: [1, .85, .3], em: .9, out: .01 }, [0, 4.55, 0], [.32, .32, .1], [0, 0, .785]); TREE.add(STAR);
// ---------- neighbor ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const NBP = [7.6, 0, -4.0];
// ---------- cardboard boxes ----------
texC('lbl', 256, 160, (x, w, h) => { x.fillStyle = '#c9965a'; x.fillRect(0, 0, w, h); x.fillStyle = '#1b1b20'; x.font = '900 64px Inter Display, sans-serif'; x.textAlign = 'center'; x.fillText('LIGHTS', w / 2, 92); const cs = ['#e3263a', '#ffd23a', '#3f9ae0', '#4fc060'];
  for (let k = 0; k < 9; k++) { x.fillStyle = cs[k % 4]; x.beginPath(); x.arc(28 + k * 25, 128, 9, 0, 6.283); x.fill(); } });
const BOXES = []; const PILE = [-3.4, 0, -4.6];
const BOXP = [[0, 0, 0, .1], [1.05, 0, .1, -.15], [-.1, 0, 1.0, .25], [.5, .95, .45, -.1], [1.2, 0, 1.1, .05], [.55, 1.9, .5, .3]];
for (let k = 0; k < 6; k++) { const b = new Node(); b.add(B('#c9965a', [0, .48, 0], [1.0, .95, 1.0], { out: .012 })); b.add(B('#b07e46', [0, .96, 0], [1.02, .03, .22], { out: 0 })); b.add(new Node('quad', { c: [1, 1, 1], tex: 'lbl', spec: 0, rim: 0, out: 0 }, [0, .5, .505], [.9, .56, 1])); b.visible = false; scene.add(b); BOXES.push(b); }
// ---------- plug & socket, cables ----------
const PLUG = new Node(null, null, [0, -.18, .12]); PLUG.add(B('#f4f4f0', [0, 0, 0], [.22, .3, .22])); for (const x of [-.05, .05]) PLUG.add(B('#d8c08a', [x, 0, .17], [.03, .03, .14], { spec: .9, out: 0 })); hero.armR.end.add(PLUG);
const SOCK = new Node(null, null, [0, -.18, .12]); SOCK.add(B('#f4f4f0', [0, 0, 0], [.3, .34, .26])); SOCK.add(B('#1b1b20', [0, 0, .135], [.16, .1, .01], { out: 0 })); hero.armL.end.add(SOCK);
const CAB1 = new Node('box', { c: hex('#2f5a35'), out: .005 }); scene.add(CAB1); const CAB2 = new Node('box', { c: hex('#2a2a30'), out: .005 }); scene.add(CAB2);
// ---------- plane ----------
const PLANE = new Node(); scene.add(PLANE); const PB = new Node(); PLANE.add(PB);
PB.add(new Node('cyl', { c: hex('#f4f4f0'), out: .012, spec: .4 }, [0, 0, 0], [1.15, 6.6, 1.15], [0, 0, Math.PI / 2]));
PB.add(new Node('ball', { c: hex('#f4f4f0'), out: .012, spec: .4 }, [3.3, 0, 0], [1.9, 1.15, 1.15]));
PB.add(new Node('ball', { c: hex('#f4f4f0'), out: .012, spec: .4 }, [-3.3, .1, 0], [1.6, 1.0, 1.0]));
PB.add(B('#3f6fb5', [0, -.18, 0], [6.6, .14, 1.17], { out: 0 }));
PB.add(B('#d8dce6', [.3, -.25, 0], [1.6, .12, 7.2], { spec: .3 }));
PB.add(B('#e3263a', [-3.5, .95, 0], [1.1, 1.6, .12])); PB.add(B('#d8dce6', [-3.5, .2, 0], [.8, .1, 2.6]));
for (let k = 0; k < 9; k++) for (const z of [-.57, .57]) PB.add(B('#22304a', [-2.2 + k * .5, .2, z], [.22, .22, .02], { out: 0 }));
PB.add(B('#22304a', [3.75, .25, 0], [.3, .25, .7], { out: 0 }, [0, 0, -.5]));
for (const [x, z] of [[2.4, 0], [-.2, -.7], [-.2, .7]]) { PB.add(B('#2a2a30', [x, -.75, z], [.08, .5, .08], { out: 0 })); PB.add(new Node('cyl', { c: hex('#1b1b20'), out: .01 }, [x, -1.0, z], [.36, .16, .36], [Math.PI / 2, 0, 0])); }
const PBEA = new Node('box', { c: [1, .15, .1], em: 1, out: 0, noShadow: 1 }, [-3.5, 1.8, 0], [.16, .16, .16]); PB.add(PBEA);
const PLL = new Node('box', { c: [1, .95, .7], em: 1, out: 0, noShadow: 1 }, [3.9, -.35, 0], [.2, .2, .3]); PB.add(PLL);
const RIDGE = 6.47, PLY = RIDGE + 1.05;
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const cross_ = h => pose_(h, { sL: [-1.3, 0, -.5], eL: [-1.7, 0, 0], sR: [-1.3, 0, .5], eR: [-1.7, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const pinned = m => pose_(m, { sL: [0, 0, .08], sR: [0, 0, -.08], eL: [0, 0, 0], eR: [0, 0, 0], lL: [0, 0, .03], lR: [0, 0, -.03] });
// ---------- positions / timing ----------
const S0E = [4.5, 4.4, 7.5]; const yawCam = p => yawOf(p, S0E);
const HP0 = [1.2, 0, -4.0], BULBP = [-3 + BAD * .24, 3.95, -6.86];
const T_POP = -.55, T_SCREW = WD.swapped + .1, T_DIE = WD.died + .05;
const T_BX = [0, 1, 2, 3, 4, 5].map(k => WD.bought - .1 + k * .2);
const T_TOP = P[6] + .55, NBYAW = yawOf(NBP, [3.5, 3.4, 4.0]);
const COPA = [1.6, 0, -.4], T_CA = WD.sprinted + .3;
const HPL = [.9, 0, -4.3], T_PLUG = WD.in9 - .05;
const T_LAND = WD.landed + .1, PX0 = -1.8, PX1 = .9;
const T_FUSE = WD.blew + .02, T_DARK = WD.town - .1;
const T_STR0 = P[13] + .45, T_STR1 = pend(13) - .1, T_ON = WD.little + .05;
// ---------- wraps state over time ----------
function wraps(t, i) {
  if (i >= 4 && i <= 12) houseWrap(i === 4 ? clamp((t - P[4] - .1) / (pend(4) - P[4] - .15)) : 1);
  if (i >= 5 && i <= 12) helix(T0B, NT, A3(XT, [0, .5, 0]), A3(XT, [0, 4.35, 0]), 1.32, .12, 6, i === 5 ? clamp((t - P[5]) / (pend(5) - P[5] - .05)) : 1);
  if (i >= 6 && i <= 12) nbWrap(t, i === 6 ? clamp((t - P[6] - .03) / .45) : 1);
  if (i >= 8 && i <= 13) copWrap(t, i, i === 8 ? clamp((t - WD.wrapped8 - .1) / 1.1) : 1); }
function nbWrap(t, u) { NB.root.visible = true; const fall = eback(clamp((t - T_TOP) / .3)); NB.root.p = NBP.slice(); NB.root.r = [-fall * 1.5708, NBYAW, 0]; pinned(NB); NB.wob = .02; setFace(NB, t > T_TOP ? 'dizzy' : u > .6 ? 'wide' : 'worry');
  if (u > 0) late.push(() => { const A = wp(NB.root, [0, .05, 0]), Bp = wp(NB.root, [0, 2.95, 0]); helix(NB0, NNB, A, Bp, .6, .58, 8, u); }); if (fall > .9 && t < T_TOP + .9) burst(T_TOP + .4, t, A3(NBP, [0, .2, -1.4]), [.85, .8, .72], 0, 8, 1.2, .6); }
function copWrap(t, i, u) { cop.root.visible = true; const hop = i >= 9 ? Math.abs(Math.sin(t * 7)) * .5 : 0; let p = A3(COPA, [0, hop, 0]);
  if (i === 13) { const k = clamp((t - P[13]) / (pend(13) - P[13])); p = [lerp(-14, 16, k), Math.abs(Math.sin(t * 8)) * .7, 1.2]; cop.root.r = [0, Math.PI / 2, 0]; } else cop.root.r = [0, yawOf(COPA, [3.0, 3.6, 7.5]), 0];
  cop.root.p = p; pinned(cop); cop.wob = .05; setFace(cop, i === 8 && u < 1 ? 'scream' : (Math.sin(t * 2) > 0 ? 'wide' : 'squint'));
  late.push(() => { const A = wp(cop.root, [0, .05, 0]), Bp = wp(cop.root, [0, 3.0, 0]); helix(CB0, NCB, A, Bp, .66, .62, 8, u); }); }
// eave string: n bulbs hung, dead index, all-off flag
function eaveSet(t, n, dead = -1, off = false) { EAVE.forEach((f, j) => { f.visible = j < n; const on = !off && j !== dead; f.mat.c = on ? EAVE_C[j].slice() : [.25, .25, .28]; f.mat.em = on ? .7 + .3 * Math.sin(t * 3 + j * 1.7) : 0; f.s = LIT > 1 && on ? [.13, .15, .13] : [.08, .1, .08]; }); }
// ---------- loop intro: proud hero, eave string lit, one bulb pops out ----------
function intro(t) { const h = hero; h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; proud(h); let f = 'grin';
  eaveSet(t, EAVE.length, t >= T_POP ? BAD : -1);
  if (t >= T_POP && t < T_POP + .4) burst(T_POP, t, A3(BULBP, [0, 0, .1]), [1, .95, .7], 0, 5, .4, .2);
  if (t > WD.bulb0 - .1) { h.head.r = [-.25, -.15, 0]; f = 'up'; }
  if (t > WD.out0 - .05) { f = 'squint'; pose_(h, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); h.body.r = [-.1, 0, 0]; }
  return f; }
function hideAll() { initF(); for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); BUL.forEach(b => b.visible = false); BOXES.forEach(b => b.visible = false);
  PLUG.visible = false; SOCK.visible = false; CAB1.visible = false; CAB2.visible = false; PLANE.visible = false; DON.visible = false; NB.phone.visible = false; pcar.root.visible = false; STAR.mat.em = .9;
  EAVE.forEach(f => f.visible = true); FENCEL.forEach((f, j) => { f.visible = true; f.mat.c = FEN_C[j].slice(); }); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function boxesAt(t) { BOXES.forEach((b, k) => { const tb = T_BX[k]; if (t < tb - .45) return; b.visible = true; const [dx, dy, dz, ry] = BOXP[k]; const dst = A3(PILE, [dx, dy, dz]); const u = clamp((t - (tb - .45)) / .45);
    b.p = u < 1 ? [dst[0] + (1 - u) * 1.5, dst[1] + (1 - u * u) * 9, dst[2]] : dst; b.r = [0, ry + (1 - u) * 3, (1 - u) * .6]; if (u >= 1) { const sq = Math.exp(-(t - tb) * 9) * Math.sin((t - tb) * 30) * .15; b.s = [1 + sq, 1 - sq, 1 + sq]; } else b.s = [1, 1, 1]; burst(tb, t, A3(dst, [0, .1, .5]), [.85, .8, .72], 0, 6, .9, .5); }); }
function core(t) { late = []; TT = t; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  LIT = 0; if (i >= 9 && i <= 11) { LIT = t >= T_PLUG ? 2 : 0; if (i === 11 && t >= T_FUSE - .4) LIT = t >= T_FUSE ? 0 : (Math.sin(t * 70) > 0 ? 2 : 0); }
  const dark = i === 12 || (i === 11 && t >= T_FUSE);
  if (dark && (i === 11 || t > T_DARK - .3)) FENCEL.forEach(f => { f.mat.em = 0; f.mat.c = [.3, .3, .32]; });
  if (i === 12 && t > T_DARK) WINS.forEach(w => { w.mat.em = 0; w.mat.c = [.32, .38, .48]; });
  if (dark) STAR.mat.em = 0; if (LIT > 1) STAR.mat.em = 1;
  if (i === 1) eaveSet(t, 26, BAD); else if (i === 2) eaveSet(t, 26, t < T_SCREW ? BAD : -1, t >= T_DIE); else if (i >= 3 && i <= 8) eaveSet(t, 26, -1, true);
  else if (i >= 9 && i <= 12) eaveSet(t, 26, -1, LIT === 0); else if (i === 13) eaveSet(t, Math.floor(26 * clamp((t - T_STR0) / (T_STR1 - T_STR0))), -1, true); else if (i === 14) eaveSet(t, 26, -1, t < T_ON);
  if (i >= 3 && i <= 12) boxesAt(t);
  wraps(t, i);
  if (i === 0) face = intro(t);
  // L1: one FUCKING bulb: rage-jumping, pointing up
  if (i === 1) { h.root.p = HP0.slice(); h.root.r = [0, yawOf(HP0, [3.6, 1.5, 3.2]), 0];
    if (t < WD.fucking1 - .12) { face = 'squint'; pose_(h, { sR: [-2.4, 0, -.75], eR: [0, 0, 0], sL: [-.2, 0, .5] }); h.head.r = [-.2, 0, 0]; }
    else { const j = Math.abs(Math.sin((t - WD.fucking1) * 9)); h.root.p = A3(HP0, [0, j * .8, 0]); rage(h, t); if (t > WD.bulb1 - .05) pose_(h, { sR: [-2.4, 0, -.8], eR: [0, 0, 0] }); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2: jumps up, screws in a new bulb -> the whole string dies
  if (i === 2) { const hp = [BULBP[0], 0, -6.0];
    if (t < T_SCREW - .35) { const u = clamp((t - P[2]) / (T_SCREW - .35 - P[2])); h.root.p = lerp3(HP0, hp, eio(u)); h.root.r = [0, yawOf(HP0, hp), 0]; runPose(h, t, 22); face = 'squint'; }
    else if (t < T_DIE + .1) { const u = clamp((t - (T_SCREW - .35)) / .3); h.root.p = A3(hp, [0, Math.sin(Math.min(1, u) * Math.PI / 2) * 1.35, 0]); h.root.r = [0, Math.PI + .5, 0]; pose_(h, { sR: [-2.9, 0, -.15], eR: [0, 0, 0], sL: [-.3, 0, .9] }); face = t > T_SCREW ? 'grin' : 'squint';
      h.lL.r = [-.5, 0, 0]; h.lR.r = [.3, 0, 0]; }
    else { const d = t - T_DIE - .1; h.root.p = A3(hp, [0, Math.max(0, 1.35 - d * d * 30), 0]); h.root.r = [0, yawOf(hp, [5.5, 3.6, 4.0]), 0]; pose_(h, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); face = d < .4 ? 'wide' : 'half'; }
    if (t > T_DIE && t < T_DIE + .6) burst(T_DIE, t, [0, 4.1, -6.6], [.4, .4, .45], 0, 10, 2.2, .5); }
  // L3: boxes of lights rain down around him
  if (i === 3) { const hp = [-1.6, 0, -3.4]; h.root.p = hp; h.root.r = [0, yawOf(hp, [3.0, 7.0, 8.0]), 0];
    if (t < T_BX[0]) { pose_(h, { sL: [-2.5, 0, .6], sR: [-2.5, 0, -.6] }); face = 'wideup'; h.head.r = [-.3, 0, 0]; } else { proud(h); face = 'grin'; h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 10)) * .15, 0]); if (t > T_BX[5] - .1) pose_(h, { sL: [-2.8, 0, .7], sR: [-2.8, 0, -.7] }); } }
  // L4: zips across the facade wrapping the house
  if (i === 4) { const u = clamp((t - P[4] - .1) / (pend(4) - P[4] - .15)); const p = houseZip(u); h.root.p = p; const r = Math.min(HROWS.length - 1, Math.floor(u * HROWS.length)); h.root.r = [0, r % 2 ? -Math.PI / 2 : Math.PI / 2, 0];
    runPose(h, t, 34); pose_(h, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); face = 'grin'; late.push(() => stream(t, A3(h.root.p, [r % 2 ? .6 : -.6, 1.4, .2]), [r % 2 ? 1 : -1, 0, 0], 4, 0, 18, .7, 2.5, .5)); }
  // L5: spirals up around the tree
  if (i === 5) { const u = clamp((t - P[5]) / (pend(5) - P[5] - .05)); const a = u * 6 * 6.283, r = lerp(1.32, .12, u) + .75; h.root.p = [XT[0] + Math.cos(a) * r, Math.max(0, .5 + u * 3.85 - 2.2), XT[2] - Math.sin(a) * r];
    h.root.r = [0, a + Math.PI, 0]; runPose(h, t, 34); face = 'grin'; if (u >= .99) { h.root.p = A3(XT, [0, 4.75, 0]); proud(h); h.root.r = [0, yawOf(XT, [9, 3.6, 4.5]), 0]; } }
  // L6: circles the neighbor -> cocoon, he topples like a plank
  if (i === 6) { const u = clamp((t - P[6] - .03) / .45); if (u < 1) { const a = u * 8 * 6.283; h.root.p = [NBP[0] + Math.cos(a) * 1.3, 0, NBP[2] + Math.sin(a) * 1.3]; h.root.r = [0, -a, 0]; runPose(h, t, 34); late.push(() => stream(t, A3(NBP, [0, 1.4, 0]), [Math.cos(-a), 0, Math.sin(-a)], 1.5, 0, 12, 1.2, 2.5, .45)); }
    else { const hp = A3(NBP, [-1.5, 0, -1.3]); h.root.p = hp; h.root.r = [0, yawOf(hp, [3.5, 3.4, 4.0]), 0]; proud(h); face = 'grin'; } }
  // L7: the cop sprints in to complain
  if (i === 7) { const hp = [1.6, 0, -4.0]; h.root.p = hp; h.root.r = [0, yawOf(hp, COPA) * .5 + yawOf(hp, [4.0, 4.0, 7.5]) * .5, 0]; cross_(h); face = 'grin'; cop.root.visible = true; DON.visible = true;
    if (t < T_CA) { const u = clamp((t - P[7]) / (T_CA - P[7])); cop.root.p = [lerp(-26, COPA[0], u), 0, lerp(.8, COPA[2], u)]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p); }
    else { cop.root.p = COPA.slice(); cop.root.r = [0, yawOf(COPA, [4.0, 4.0, 7.5]) - .45, 0]; argue(cop, t, 1); setFace(cop, Math.sin(t * 16) > 0 ? 'talk' : 'squint'); cop.sR.r = [-1.5, 0, -.2]; cop.eR.r = [-.3 + Math.sin(t * 25) * .4, 0, 0]; if (t < T_CA + .25) { cop.root.p = A3(COPA, [-(T_CA + .25 - t) * 2, 0, 0]); cop.body.r = [-.4, 0, 0]; } } }
  // L8: wraps the FUCKING cop (circles him at turbo)
  if (i === 8) { const u = clamp((t - WD.wrapped8 - .1) / 1.1);
    if (t < WD.wrapped8 + .1) { const k = clamp((t - P[8]) / (WD.wrapped8 + .1 - P[8])); h.root.p = arc([1.6, 0, -4.0], A3(COPA, [0, 0, -1.3]), k, 1.6); h.root.r = [0, 0, 0]; runPose(h, t, 26); face = 'grin'; cop.root.visible = true; DON.visible = true; argue(cop, t, 1); setFace(cop, 'talk'); }
    else if (u < 1) { const a = u * 8 * 6.283; h.root.p = [COPA[0] + Math.sin(a) * 1.35, 0, COPA[2] - Math.cos(a) * 1.35]; h.root.r = [0, a + Math.PI / 2, 0]; runPose(h, t, 34); face = t > WD.fucking2 - .1 ? 'scream' : 'grin';
      late.push(() => stream(t, A3(COPA, [0, 1.4, 0]), [Math.cos(a), 0, Math.sin(a)], 1.5, 0, 12, 1.3, 2.5, .45)); }
    else { const hp = A3(COPA, [-1.7, 0, -.4]); h.root.p = hp; h.root.r = [0, yawOf(hp, [-3.0, 4.6, 7.5]), 0]; proud(h); face = 'grin'; } }
  // L9-11: plug + socket in his hands, cables to the house
  if (i >= 9 && i <= 11) { h.root.p = HPL.slice(); h.root.r = [0, yawOf(HPL, [-2.6, 3.2, 3.6]), 0]; PLUG.visible = true; SOCK.visible = true; const gap = i === 9 ? 1 - eio(clamp((t - (T_PLUG - .5)) / .5)) : 0;
    pose_(h, { sR: [-1.35, 0, .25 - gap * .6], eR: [-.25, 0, 0], sL: [-1.35, 0, -.25 + gap * .6], eL: [-.25, 0, 0] }); face = i === 9 ? (t < T_PLUG ? 'squint' : 'grin') : 'wideup';
    late.push(() => { setPole(CAB1, wp(hero.armR.end, [0, -.2, .1]), [-2.8, .05, -6.9], .06); setPole(CAB2, wp(hero.armL.end, [0, -.2, .1]), [3.2, .05, -6.9], .06); }); }
  if (i === 9 && t > T_PLUG) { h.root.p = A3(HPL, [0, Math.abs(Math.sin(t * 10)) * .25, 0]); burst(T_PLUG, t, A3(HPL, [0, 1.6, .9]), [1, .95, .6], 0, 8, .8, .6); }
  if (i === 10) { h.head.r = [-.4, 0, 0]; face = t < T_LAND ? 'wideup' : 'wide'; }
  // L10-12: plane lands on the roof
  if (i >= 10 && i <= 12) { PLANE.visible = true; PBEA.mat.em = Math.sin(t * 9) > 0 ? 1 : 0; PLL.mat.em = dark ? (Math.sin(t * 9) > 0 ? 1 : .2) : 1;
    if (i === 10 && t < T_LAND) { const u = clamp((t - P[10]) / (T_LAND - P[10])); PLANE.p = [lerp(-34, PX0, u), lerp(PLY + 16, PLY, eout(u) * .3 + u * .7), -9.5]; PLANE.r = [0, 0, lerp(-.18, .12, u)]; }
    else if (i === 10) { const d = t - T_LAND, u = clamp(d / .8); PLANE.p = [lerp(PX0, PX1, eout(u)), PLY + Math.max(0, Math.sin(d * 14) * .2 * Math.exp(-d * 5)), -9.5]; PLANE.r = [0, 0, .12 * Math.exp(-d * 6)]; if (u < 1) burst(Math.floor(t * 8) / 8, t, [PLANE.p[0] - 1, RIDGE + .1, -9.5], [1, .8, .4], 0, 10, 1.4, 1.2); }
    else { PLANE.p = [PX1, PLY, -9.5]; PLANE.r = [0, 0, 0]; } }
  // L11: the fuse blows: sparks at his hands, dizzy, smoke, hat pops
  if (i === 11) { if (t >= T_FUSE) { face = 'dizzy'; burst(T_FUSE, t, A3(HPL, [0, 1.6, .9]), [1, .9, .4], 0, 12, 1.4, 1.0); burst(T_FUSE + .2, t, A3(HPL, [0, 3.2, 0]), [.3, .3, .32], 12, 16, 1.0, 1.4); h.wob = .6; h.body.r = [Math.sin(t * 12) * .15, 0, Math.sin(t * 9) * .1];
      const d = t - T_FUSE; hero.hat.p = A3(HAT0, [0, Math.max(0, d * 6 - d * d * 14), 0]); hero.hat.r = [0, d * 10, -.32]; } else { face = 'wide'; h.head.r = [-.2, 0, 0]; } }
  // L12: the whole town goes dark (wide); he rages in the dark
  if (i === 12) { h.root.p = HPL.slice(); h.root.r = [0, yawOf(HPL, [12, 11, 16]), 0]; if (t < WD.fucking3 - .15) { face = 'dizzy'; pose_(h, { sL: [-.3, 0, .4], sR: [-.3, 0, -.4] }); } else { rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.p = A3(HPL, [0, Math.abs(Math.sin(t * 14)) * .5, 0]); } }
  // L13: NEXT YEAR: hangs one simple string along the eaves (wrapped cop hops by in the background)
  if (i === 13) { if (t < T_STR0) { const u = clamp((t - P[13]) / (T_STR0 - P[13])); const hp = [-3.1, 0, -6.1]; h.root.p = lerp3(HP0, hp, eio(u)); h.root.r = [0, yawOf(HP0, hp), 0]; runPose(h, t, 22); face = 'grin'; }
    else { const u = clamp((t - T_STR0) / (T_STR1 - T_STR0)); h.root.p = [lerp(-3.1, 3.1, u), Math.abs(Math.sin(t * 9)) * 1.4, -6.1]; h.root.r = [0, Math.PI / 2, 0]; pose_(h, { sL: [-2.8, 0, .3], sR: [-2.8, 0, -.3], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.lL.r = [-.6, 0, 0]; h.lR.r = [.4, 0, 0]; face = 'grin'; h.head.r = [0, -.6, 0]; } }
  // L14: back to his spot, the little string lights up -> loop
  if (i === 14) { const u = clamp((t - P[14]) / .5); const hp0 = [3.1, 0, -6.1]; h.root.p = lerp3(hp0, HP0, eio(u)); h.root.r = [0, u < 1 ? yawOf(hp0, HP0) : yawCam(HP0), 0]; if (u < 1) { runPose(h, t, 24); face = 'grin'; } else { proud(h); face = t > T_ON ? 'grin' : 'neutral'; if (t > T_ON - .1 && t < T_ON + .5) h.root.p = A3(HP0, [0, Math.abs(Math.sin((t - T_ON) * 9)) * .3, 0]); } }
  setFace(h, face); }
