// ===================== EP51 scene: THE CHRISTMAS TREE ON THE CAR ROOF =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
R.mesh('tcone', Geo.lathe([[.5, 0], [1e-4, 1]], 18));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.p[0] > 12.5 && n.p[0] < 14.5 && z > 1 && z < 2) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.02]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
const BL = (c, p, s, o = {}) => new Node('ball', Object.assign({ c: hex(c), out: .012, spec: .5, rim: .1 }, o), p, s);
// ---------- places ----------
const CZ = 3.3, CX0 = 1.2, ROOFY = 1.38, H0 = [-1.75, 0, 3.7], COPST = [19.5, 0, CZ], X_BRK = 11.3;
const S0E = [2.8, 5.0, 12.6], S0T = [-0.3, 1.6, 3.0]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- hero's car ----------
const HCAR = car({ body: '#3f7ad0', stripe: '#f4f1e8' }); HCAR.l1.visible = false; HCAR.l2.visible = false; scene.add(HCAR.root); HCAR.root.r = [0, Math.PI / 2, 0];
const HDL = BX('#d8d8dc', [.97, .75, .35], [.06, .08, .32], null, { spec: .8 }); HCAR.root.add(HDL); // road-side door handle (car-local +x -> world -z? see carW)
const carW = (cx, l) => [cx + l[2], l[1], CZ - l[0]];
// rope loops around car + tree (car-local)
const LOOPS = []; for (let k = 0; k < 16; k++) { const lz = -1.9 + k * 3.8 / 15; const g = new Node(null, null, [0, 0, lz], [1, 1, 1], [hsh(k, 3) * .14 - .07, 0, hsh(k, 4) * .1 - .05]);
  g.add(BX('#c9a560', [0, 2.62, 0], [2.06, .05, .05], null, { out: .004 })); for (const sx of [-1.02, 1.02]) g.add(BX('#c9a560', [sx, 1.42, 0], [.05, 2.42, .05], null, { out: .006 })); HCAR.root.add(g); LOOPS.push(g); }
const KNOT1 = new Node(null, null, [0, 0, -.2]); KNOT1.add(BX('#c9a560', [0, 2.62, 0], [2.0, .07, .07], null, { out: .006 })); for (const sx of [-1.0, 1.0]) KNOT1.add(BX('#c9a560', [sx, 1.9, 0], [.07, 1.4, .07], null, { out: .006 }));
KNOT1.add(BX('#c9a560', [-.12, 2.72, 0], [.24, .12, .1], [0, 0, .5], { out: .006 })); KNOT1.add(BX('#c9a560', [.12, 2.72, 0], [.24, .12, .1], [0, 0, -.5], { out: .006 })); HCAR.root.add(KNOT1);
// ---------- the tree (pivot at trunk bottom, built upright, scale .5) ----------
const TRW = new Node(null, null, [0, 0, 0]); scene.add(TRW); const TR = new Node(null, null, [0, 0, 0], [.5, .5, .5]); TRW.add(TR);
const TRUNK = new Node('cyl', { c: hex('#6b4a36'), out: .01 }, [0, .35, 0], [.24, .4, .24]); TR.add(TRUNK);
const CONES = [[.45, 2.7, 1.8], [1.45, 2.2, 1.7], [2.35, 1.6, 1.6], [3.15, 1.0, 1.3]]; CONES.forEach(([y, r, h], k) => TR.add(new Node('tcone', { c: hex(k % 2 ? '#2f7a45' : '#2a6e3e'), out: .012, spec: .05 }, [0, y, 0], [r, h, r])));
const STAR = new Node(null, null, [0, 0, 0]); STAR.add(BX('#ffd23a', [0, 0, 0], [.34, .34, .1], [0, 0, .785], { em: .9, spec: .8 })); STAR.add(BX('#ffd23a', [0, 0, 0], [.34, .34, .1], [0, 0, 0], { em: .9, spec: .8 })); scene.add(STAR);
const surf = (k, f, a, out = .04) => { const [y, w, h] = CONES[k]; const r = w / 2 * (1 - f) + out; return [Math.cos(a) * r, y + f * h, Math.sin(a) * r]; };
const ORN = []; const ORNC = ['#e3263a', '#ffd23a', '#3b8bff', '#f4f1e8', '#c040e0', '#ff7a1a'];
for (let k = 0; k < 22; k++) { const ck = k % 4, f = .2 + hsh(k, 1) * .45, a = k * 2.4; const n = BL(ORNC[k % 6], A3(surf(ck, f, a, .02), [0, -.12, 0]), [.26, .26, .26], { spec: .9, em: .15 }); TR.add(n); ORN.push(n); }
const LIG = []; for (let k = 0; k < 34; k++) { const u = k / 33; const yy = .5 + u * 3.6; let ck = 0; for (let j = 0; j < 4; j++) if (yy >= CONES[j][0]) ck = j; const f = clamp((yy - CONES[ck][0]) / CONES[ck][1 + 1]); const n = BX(['#ff5a5a', '#ffe070', '#70b8ff', '#80ff90'][k % 4], surf(ck, Math.min(.9, f), u * 6.283 * 3.2, .05), [.13, .13, .13], null, { em: 1, out: 0 }); TR.add(n); LIG.push(n); }
// tree placement modes
function treeOnCar(cx, wob = 0, t = 0) { TRW.visible = true; TRUNK.visible = true; TRW.p = carW(cx, [0, ROOFY + .7, -1.35]); TRW.r = [Math.sin(t * 9) * wob, 0, -Math.PI / 2 + Math.sin(t * 7) * wob * .5]; return TRW.p; }
const TS = .7; function treeStand(p, sq = 1) { TRW.visible = true; TRUNK.visible = false; TRW.p = A3(p, [0, 1.05, 0]); TRW.r = [0, 0, 0]; TR.s = [TS * (2 - sq), TS * sq, TS * (2 - sq)]; }
const starTopStand = p => A3(p, [0, 1.05 + 4.55 * .7, 0]);
const starOnCarTip = cx => carW(cx, [0, ROOFY + .7, -1.35 + 4.55 * .5]);
// ---------- props ----------
const TIX = BX('#f4f1e8', [0, .55, .28], [.6, .38, .02], null, { out: .004 }); hero.head.add(TIX);
const PAD = BX('#f4f1e8', [0, -.15, .12], [.28, .36, .04], [-.5, 0, 0], { out: .004 }); cop.armL.end.add(PAD);
const WHEEL = new Node(null, null, [0, 0, 0]); WHEEL.add(new Node('cyl', { c: hex('#1b1b20'), out: .01, spec: .4 }, [0, 0, 0], [.34, .035, .34])); WHEEL.add(new Node('cyl', { c: hex('#3f7ad0'), out: 0 }, [0, .01, 0], [.27, .036, .27])); WHEEL.add(BX('#1b1b20', [0, .02, 0], [.6, .05, .07], null, { out: 0 })); scene.add(WHEEL);
const PEOPLE = [hero, cop];
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const tie = (h, t) => { pose_(h, { sL: [-1.5 + Math.sin(t * 16) * .35, 0, .3], sR: [-1.5 - Math.sin(t * 16) * .35, 0, -.3], eL: [-.7 + Math.sin(t * 16) * .3, 0, 0], eR: [-.7, 0, 0] }); h.body.r = [.2, 0, Math.sin(t * 8) * .05]; h.wob = .3; };
const carry = h => pose_(h, { sL: [-2.3, 0, .45], sR: [-2.3, 0, -.45], eL: [-.5, 0, 0], eR: [-.5, 0, 0] });
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
// ---------- timing ----------
const T_TOSS = .25, T_TLAND = .75, T_KNOT = WD.roof0 - .3;
const T_PAT = WD.fucking1 - .05;
const T_CARR = WD.unsecured - .2, T_TIX = WD.load - .05;
const T_Z0 = P[3] + .3, T_Z1 = pend(3) - .3;
const T_YANK = WD.doors - .2, T_FLOP = WD.open + .1;
const T_HOPR = P[5] + .15, T_SIT = P[5] + .55, T_GO = Math.max(WD.drove + .1, T_SIT + .1);
const T_COPIN = P[6] + .1, T_COPST = WD.stop6 + .1;
const T_BRK = WD.fucking2 - .05, T_HFLY = T_BRK + .05;
const T_LAUNCH = WD.flew - .1, T_TLAND2 = WD.landed + .1;
const T_STAR = WD.star - .2, T_STARL = WD.top10 + .1;
const T_D0 = P[11] + .2, T_D1 = pend(11) - .2;
const T_GLOW = WD.fucking3 - .1, T_SW = NEND - .05;
const carX = t => { const i = ph(t); if (i < 5) return CX0; if (i === 5) { const u = clamp((t - T_GO) / (pend(5) - T_GO)); return CX0 + 4.5 * u * u; }
  if (i === 6) { const u = clamp((t - P[6]) / (pend(6) - P[6])); return CX0 + 4.5 + 4.3 * u; } const x7 = CX0 + 8.8; if (i === 7) { const u = clamp((t - P[7]) / (T_BRK - P[7])); return t < T_BRK ? x7 + (X_BRK - x7) * u : X_BRK; } return X_BRK; };
const carWob = t => { const i = ph(t); if (i === 5 || i === 6 || (i === 7 && t < T_BRK)) return Math.sin(t * 3.2) * .12; return 0; };
// ---------- loop intro: he carries a tree to his car, tosses it on the roof, ties ONE knot ----------
function intro(t) { const h = hero; const cx = CX0; placeCar(cx, 0); let f = 'neutral';
  if (t < T_TOSS) { const u = clamp((t + 3.0) / (T_TOSS + 3.0)); const A = [-4.4, 0, 1.3]; const p = lerp3(A, H0, eio(u)); h.root.p = p; h.root.r = [0, yawOf(A, H0) - .6, 0]; walkPose(h, t, 9, .8 * (1 - u * u)); carry(h); f = 'grin';
    TRW.visible = true; TRUNK.visible = true; late.push(() => { const m = lerp3(wp(h.armL.end), wp(h.armR.end), .5); TRW.p = A3(m, [-1.2, .1, 0]); TRW.r = [0, 0, -Math.PI / 2]; }); STAR.visible = false; }
  else { h.root.p = H0.slice(); h.root.r = [0, 1.0, 0]; const u = clamp((t - T_TOSS) / (T_TLAND - T_TOSS));
    if (u < 1) { carry(h); f = 'grin'; TRW.visible = true; TRUNK.visible = true; const a = A3(H0, [.5, 2.9, 0]), b = carW(cx, [0, ROOFY + .7, -1.35]); TRW.p = arc(a, b, eio(u), 1.2); TRW.r = [0, 0, -Math.PI / 2]; }
    else { treeOnCar(cx); if (t < T_KNOT) { tie(h, t); f = 'squint'; } else { proud(h); f = 'grin'; } }
    KNOT1.visible = t > T_KNOT; }
  if (STAR.visible !== false) { } return f; }
function placeCar(cx, hop = 0, sq = 1) { HCAR.root.p = [cx, hop, CZ]; HCAR.root.s = [2 - sq, sq, 2 - sq]; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; TIX.visible = false; PAD.visible = false; WHEEL.visible = false;
  LOOPS.forEach(l => l.visible = false); KNOT1.visible = false; TRW.visible = false; TR.s = [.5, .5, .5]; STAR.visible = false; STAR.s = [1, 1, 1]; ORN.forEach(o => o.visible = false); LIG.forEach(l => l.visible = false); placeCar(CX0); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const starAt = (p, t, spin = 0) => { STAR.visible = true; STAR.p = p; STAR.r = [0, spin ? t * 9 : Math.sin(t * 2) * .2, 0]; };
const CAMT = [14.2, 3.8, -1.4]; const HP_T = [21.1, 0, 1.75]; const copInTree = (t, dance = 0) => { cop.root.visible = true; cop.root.p = COPST.slice(); cop.root.r = [0, yawOf(COPST, CAMT), 0]; cop.lL.r = [Math.sin(t * 12) * .35 * dance, 0, -.12]; cop.lR.r = [-Math.sin(t * 12) * .35 * dance, 0, .12]; cop.root.p[1] = Math.abs(Math.sin(t * 12)) * .12 * dance; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; const cx = carX(t); placeCar(cx);
  if (i === 0) face = intro(t);
  // L1: one knot, he pats it; FUCKING: proud thumbs, tree wobbles on the single rope
  if (i === 1) { treeOnCar(cx, t > T_PAT ? .06 * Math.exp(-(t - T_PAT) * 2) : 0, t); KNOT1.visible = true; h.root.p = H0.slice(); h.root.r = [0, 1.0, 0];
    if (t < T_PAT) { proud(h); face = 'grin'; h.head.r = [0, -.3, 0]; } else { pose_(h, { sR: [-2.2, 0, -.3], eR: [-.3, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); h.body.p = [0, Math.abs(Math.sin((t - T_PAT) * 10)) * .2 * Math.exp(-(t - T_PAT) * 2), 0]; face = Math.sin(t * 20) > -.3 ? 'grin' : 'squint'; } }
  // L2: cop zips in, points at the wobbling tree, writes a ticket and slaps it on his face
  if (i === 2) { const wb = .07 + .05 * Math.sin(t * 3); treeOnCar(cx, wb, t); KNOT1.visible = true; h.root.p = H0.slice(); h.root.r = [0, 1.0, 0]; proud(h); face = t > T_TIX ? 'half' : 'neutral';
    cop.root.visible = true; const A = [-16, 0, 1.4], G = [-3.4, 0, 2.2];
    if (t < T_CARR) { const u = clamp((t - P[2]) / (T_CARR - P[2] - .3)); const p = zipTo(cop, A, G, u, 90); if (u < 1) zipFx(t, p, [1, 0, 0]); else { cop.root.r = [0, yawOf(G, [1.2, 2, CZ]), 0]; resetPose(cop); pose_(cop, { sR: [-1.7, 0, -.2], eR: [0, 0, 0] }); } setFace(cop, 'squint'); }
    else { cop.root.p = G; cop.root.r = [0, yawOf(G, H0) + .5, 0]; PAD.visible = t < T_TIX; if (t < T_TIX) { pose_(cop, { sL: [-1.2, 0, .2], eL: [-1.2, 0, 0], sR: [-1.3 + Math.sin(t * 30) * .15, 0, -.1], eR: [-1.3, 0, 0] }); setFace(cop, 'squint'); } else { pose_(cop, { sR: [-1.5, 0, -.6], eR: [-.2, 0, 0] }); setFace(cop, 'grin'); } }
    TIX.visible = t > T_TIX; if (t > T_TIX && t < T_TIX + .15) h.root.s = [1.08, .92, 1.08]; }
  // L3: zips around the car 16 times: rope loops wrap car + tree
  if (i === 3) { treeOnCar(cx); KNOT1.visible = true; const u = clamp((t - T_Z0) / (T_Z1 - T_Z0)); const n = Math.floor(u * 16 + .001);
    LOOPS.forEach((l, k) => l.visible = k < n);
    if (t < T_Z0 || u >= 1) { const hp = u >= 1 ? [-1.75, 0, 4.4] : H0; h.root.p = hp.slice(); h.root.r = [0, u >= 1 ? yawCam(hp) - .4 : 1.0, 0]; proud(h); face = u >= 1 ? 'grin' : 'squint'; TIX.visible = t < T_Z0; }
    else { const a = u * 16 * 6.283; const p = [cx + Math.cos(a) * 3.1, 0, CZ + Math.sin(a) * 1.8]; h.root.p = p; h.root.r = [0, Math.atan2(-Math.sin(a) * 3.1, Math.cos(a) * 1.8) + Math.PI, 0]; wheelRun(h, t, 60, .5); face = 'squint'; zipFx(t, p, [-Math.sin(a), 0, Math.cos(a)]); }
    cop.root.visible = true; cop.root.p = [-3.4, 0, 2.2]; cop.root.r = [0, yawOf([-3.4, 0, 2.2], [cx, 0, CZ]), 0]; setFace(cop, u > .3 ? 'wide' : 'squint'); cop.body.r = [0, Math.sin(t * 20) * .3 * (u > 0 && u < 1 ? 1 : 0), 0]; }
  // L4: yanks the road-side door handle; nope; arm stretches; flies back onto his butt
  if (i >= 4) LOOPS.forEach(l => l.visible = true);
  if (i === 4) { treeOnCar(cx); KNOT1.visible = true; const hp = carW(cx, [1.85, 0, .35]); hp[1] = 0;
    if (t < T_FLOP) { const y = clamp((t - T_YANK) / .2); h.root.p = A3(hp, [0, 0, -.25 * Math.max(0, Math.sin((t - T_YANK) * 18)) * (t > T_YANK ? 1 : 0)]); h.root.r = [0, 1.0, 0]; pose_(h, { sR: [-1.45, 0, .45], eR: [0, 0, 0], sL: [-1.4, 0, -.2], eL: [-.2, 0, 0] }); h.body.r = [-.35 * y, 0, 0]; h.lL.r = [-.5 * y, 0, 0]; face = t > T_YANK ? (Math.sin(t * 22) > 0 ? 'scream' : 'squint') : 'squint'; }
    else { const d = t - T_FLOP; const u = clamp(d / .4); h.root.p = arc(hp, A3(hp, [0, 0, -1.4]), u, .6); h.root.r = [0, 1.0 + Math.PI * 2 * u, 0]; if (u >= 1) { sitPose(h); pose_(h, { sL: [-.2, 0, 1.2], sR: [-.2, 0, -1.2] }); face = 'dizzy'; } else { panic(h, t); face = 'scream'; } h.wob = .4; }
    cop.root.visible = true; cop.root.p = [-3.4, 0, 2.2]; cop.root.r = [0, yawOf([-3.4, 0, 2.2], [cx, 0, CZ]), 0]; setFace(cop, 'half'); }
  // L5-L7a: he drives from the roof with a steering wheel; car rolls along the road
  const onRoof = (t) => { h.root.p = carW(cx, [0, 1.62, -.5]); h.root.r = [0, Math.PI / 2 + Math.sin(t * 3.2) * .1, 0]; sitPose(h); h.lL.r = [-1.2, 0, -.35]; h.lR.r = [-1.2, 0, .35]; pose_(h, { sL: [-1.25, 0, .4], sR: [-1.25, 0, -.4], eL: [-.6, 0, 0], eR: [-.6, 0, 0] });
    late.push(() => { WHEEL.visible = true; const m = lerp3(wp(h.armL.end), wp(h.armR.end), .5); WHEEL.p = A3(m, [.1, .05, 0]); WHEEL.r = [0, Math.PI / 2, -1.2 + Math.sin(t * 3.2) * .7]; }); };
  if (i === 5) { treeOnCar(cx, carWob(t) * .2, t); KNOT1.visible = true;
    if (t < T_SIT) { const hp = carW(cx, [1.85, 0, .35]); hp[1] = 0; const u = clamp((t - T_HOPR) / (T_SIT - T_HOPR)); h.root.p = arc(A3(hp, [0, 0, -1.4]), carW(cx, [0, 1.62, -.5]), eio(u), 1.6); h.root.r = [0, Math.PI / 2, 0]; pose_(h, { sL: [-2.6, 0, .6], sR: [-2.6, 0, -.6] }); face = 'squint'; }
    else { onRoof(t); face = t > T_GO ? 'grin' : 'squint'; } }
  if (i === 6 || i === 7) { treeOnCar(cx, carWob(t) * .2, t); KNOT1.visible = true; }
  if (i === 6) { onRoof(t); face = t > T_COPST ? 'wide' : 'grin'; cop.root.visible = true; const A = [-14, 0, 5.6], G = A3(COPST, [0, 0, 0]);
    if (t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const p = zipTo(cop, A, G, eio(u), 95); zipFx(t, p, [1, 0, 0]); setFace(cop, 'squint'); }
    else { cop.root.p = G; cop.root.r = [0, -Math.PI / 2 + .5, 0]; pose_(cop, { sR: [-1.6, 0, -.3], eR: [0, 0, 0], sL: [-.2, 0, .5] }); setFace(cop, Math.sin(t * 16) > 0 ? 'scream' : 'squint'); cop.body.p = [0, Math.abs(Math.sin(t * 10)) * .1, 0]; } }
  // L7: FUCKING brakes: car stops dead; he slams forward onto the hood (face down); tree still up there
  const copStop = (t) => { cop.root.visible = true; cop.root.p = COPST.slice(); cop.root.r = [0, -Math.PI / 2 + .5, 0]; pose_(cop, { sR: [-1.6, 0, -.3], eR: [0, 0, 0], sL: [-.2, 0, .5] }); setFace(cop, 'squint'); };
  if (i === 7) { copStop(t);
    if (t < T_BRK) { onRoof(t); face = 'grin'; }
    else { const d = t - T_BRK; placeCar(cx, 0, 1 - .12 * Math.exp(-d * 6) * Math.cos(d * 25)); const u = clamp(d / .35); const a = carW(cx, [0, 1.62, -.5]), b = carW(cx, [0, .95, 1.4]);
      if (u < 1) { h.root.p = arc(a, b, u, .6); h.root.r = [Math.PI / 2 * u, Math.PI / 2, 0]; pose_(h, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); face = 'scream'; }
      else { h.root.p = b; h.root.r = [Math.PI / 2, Math.PI / 2, 0]; pose_(h, { sL: [-2.8, 0, 1.0], sR: [-2.8, 0, -1.0] }); h.lL.r = [Math.sin(t * 14) * .3, 0, 0]; h.lR.r = [-Math.sin(t * 14) * .3, 0, 0]; face = 'squint'; }
      h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(clamp(d / .7) * Math.PI)) * 1.0, 0]); h.hat.r = [0, 0, -.32 + d * 6 * (d < .7)]; } }
  // L8-L9: the tree launches like a rocket (rope snaps), arcs over the street and lands trunk-first on the cop
  if (i >= 8) { HCAR.root.p = [X_BRK, 0, CZ]; }
  if (i === 8 || i === 9) { const b = carW(X_BRK, [0, .95, 1.4]); h.root.p = b; h.root.r = [Math.PI / 2, Math.PI / 2, 0]; pose_(h, { sL: [-2.8, 0, 1.0], sR: [-2.8, 0, -1.0] }); face = 'squint';
    if (i === 9 || t > T_LAUNCH + .4) { h.root.r = [Math.PI / 2 - .5, Math.PI / 2, 0]; h.head.r = [-.6, 0, 0]; face = 'wide'; }
    const u = clamp((t - T_LAUNCH) / (T_TLAND2 - T_LAUNCH)); const a = carW(X_BRK, [0, ROOFY + .7, -1.35]), e = A3(COPST, [0, 1.05, 0]);
    if (t < T_LAUNCH) { treeOnCar(X_BRK, .04, t); copStop(t); }
    else if (u < 1) { TRW.visible = true; TRUNK.visible = true; TRW.p = arc(a, e, u, 7.5); TRW.r = [0, 0, -Math.PI / 2 - u * 1.5 * Math.PI]; TR.s = [lerp(.5, TS, u), lerp(.5, TS, u), lerp(.5, TS, u)]; LOOPS.forEach(l => l.visible = false);
      late.push(() => { const tp = wp(TR, [0, -.3, 0]); const dd = norm(sub(arc(a, e, Math.max(0, u - .05), 7.5), arc(a, e, u, 7.5))); stream(t, tp, dd, 3.5, 0, 24, .4, 3.0, .7); burst(T_LAUNCH, t, a, [.9, .85, .8], 0, 10, 2.0, .8); });
      starAt(arc(A3(a, [2.3, 0, 0]), A3(e, [0, 7, 0]), u, 9), t, 1); copStop(t); cop.head.r = [-.7, 0, 0]; setFace(cop, 'wideup'); if (u > .6) { panic(cop, t); setFace(cop, 'scream'); } }
    else { treeStand(COPST, 1 - .25 * Math.exp(-(t - T_TLAND2) * 7) * Math.cos((t - T_TLAND2) * 30)); copInTree(t, 0); cop.lL.r = [Math.sin(t * 25) * .5, 0, -.12]; cop.lR.r = [-Math.sin(t * 25) * .5, 0, .12]; starAt(A3(COPST, [0, 8, 0]), t, 1); }
    if (u >= 1) LOOPS.forEach(l => l.visible = false); else if (t >= T_LAUNCH) LOOPS.forEach(l => l.visible = false); }
  // L10: perfectly straight; the star drops onto the top: TING
  if (i >= 10) LOOPS.forEach(l => l.visible = false);
  if (i >= 10 && i <= 12) { treeStand(COPST); copInTree(t, i === 12 ? 1 : 0); }
  if (i === 10) { h.root.p = HP_T.slice(); h.root.r = [0, yawOf(HP_T, CAMT) - .6, 0]; proud(h); face = t > T_STARL ? 'grin' : 'squint'; h.head.r = [-.2, 0, 0];
    const u = clamp((t - T_STAR) / (T_STARL - T_STAR)); starAt(lerp3(A3(COPST, [0, 8, 0]), starTopStand(COPST), eio(u)), t, u < 1 ? 1 : 0); if (t > T_STARL && t < T_STARL + .2) STAR.s = [1.4, 1.4, 1.4]; }
  // L11: he zips around the tree hanging ornaments + lights
  if (i === 11) { starAt(starTopStand(COPST), t); const u = clamp((t - T_D0) / (T_D1 - T_D0)); ORN.forEach((o, k) => o.visible = k < u * 22); LIG.forEach((l, k) => l.visible = k < u * 34);
    if (u > 0 && u < 1) { const a = u * 7 * 6.283; const p = [COPST[0] + Math.cos(a) * 2.3, 0, COPST[2] + Math.sin(a) * 2.3]; h.root.p = p; h.root.r = [0, Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI, 0]; wheelRun(h, t, 60, .5); face = 'grin'; zipFx(t, p, [-Math.sin(a), 0, Math.cos(a)]); }
    else { const hp = HP_T; h.root.p = hp.slice(); h.root.r = [0, yawOf(hp, CAMT) - .3, 0]; proud(h); face = 'grin'; } }
  // L12: Merry FUCKING Christmas: lights glow, he presents it, the cop's legs tap along
  if (i === 12) { starAt(starTopStand(COPST), t); ORN.forEach(o => o.visible = true); LIG.forEach((l, k) => { l.visible = true; l.mat.em = (Math.sin(t * 6 + k * 1.3) > 0 || t > T_GLOW) ? 1 : .2; }); STAR.s = t > T_GLOW ? [1.3 + .1 * Math.sin(t * 8), 1.3 + .1 * Math.sin(t * 8), 1.3] : [1, 1, 1];
    const hp = HP_T; h.root.p = hp.slice(); h.root.r = [0, yawOf(hp, CAMT) - .2, 0];
    if (t < T_GLOW) { proud(h); face = 'grin'; } else { pose_(h, { sL: [-.6, 0, 1.4], sR: [-.6, 0, -1.4], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.root.p = A3(hp, [0, Math.abs(Math.sin((t - T_GLOW) * 9)) * .25, 0]); face = Math.sin(t * 18) > -.2 ? 'scream' : 'grin'; h.wob = .4; } }
  if (i === 13) face = intro(t - T_END);
  setFace(h, face); }
