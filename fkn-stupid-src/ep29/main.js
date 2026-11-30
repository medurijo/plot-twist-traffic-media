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
// ===================== EP29 scene: JAYWALKING (he steals the crosswalk) =====================
const HAT0 = hero.hat.p.slice();
for (const [k, v] of Object.entries({ grin: { m: 'grin' }, scream: { e: 'wide', m: 'open' }, dizzy: { e: 'closed', m: 'o' }, wide: { e: 'wide', m: 'o' }, worry: { brow: -1.2, m: 'frown', lx: .4 } })) faceTex('cop2_' + k, LAY.cop2, v);
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false; });
// ---------- pedestrian light ----------
function pedTex(name, green) { texC(name, 128, 256, (x, w, h) => { x.fillStyle = '#16161a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#3a3a40'; x.lineWidth = 6; x.strokeRect(3, 3, w - 6, h - 6); x.strokeRect(3, 128, w - 6, 3);
  const man_ = (cy, col, walk) => { x.fillStyle = col; x.beginPath(); x.arc(64, cy - 38, 12, 0, 6.283); x.fill(); x.lineWidth = 14; x.lineCap = 'round'; x.strokeStyle = col; x.beginPath(); x.moveTo(64, cy - 20); x.lineTo(64, cy + 12); x.stroke();
    x.lineWidth = 10; x.beginPath(); if (walk) { x.moveTo(64, cy + 12); x.lineTo(46, cy + 44); x.moveTo(64, cy + 12); x.lineTo(84, cy + 42); x.moveTo(64, cy - 14); x.lineTo(44, cy + 4); x.moveTo(64, cy - 14); x.lineTo(86, cy); } else { x.moveTo(58, cy + 12); x.lineTo(56, cy + 46); x.moveTo(70, cy + 12); x.lineTo(72, cy + 46); x.moveTo(56, cy - 14); x.lineTo(50, cy + 14); x.moveTo(72, cy - 14); x.lineTo(78, cy + 14); } x.stroke(); };
  man_(70, green ? '#3a2020' : '#ff3b2e', false); man_(196, green ? '#5dff8a' : '#203a28', true); }); }
pedTex('pedR', false); pedTex('pedG', true);
const PL = new Node(); PL.p = [13.55, 0, 1.45]; PL.add(B('#3d3f4a', [0, 1.5, 0], [.12, 3.0, .12], { out: .02 })); PL.add(B('#2a2b32', [0, 2.45, 0], [.42, .74, .34], { out: .02 }));
const pedF = new Node('quad', { c: [1, 1, 1], tex: 'pedR', em: .85, spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 2.45, .172], [.36, .68, 1]); PL.add(pedF);
const pedB = new Node('quad', { c: [1, 1, 1], tex: 'pedR', em: .85, spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 2.45, -.172], [.36, .68, 1], [0, Math.PI, 0]); PL.add(pedB);
PL.add(B('#2a2b32', [0, 2.86, .1], [.46, .06, .3], { out: 0 })); PL.add(B('#e2b23c', [0, 1.15, .07], [.2, .28, .16], { out: .02 })); PL.add(B('#1b1b20', [0, 1.17, .16], [.08, .08, .02], { out: 0 })); scene.add(PL);
const PL2 = new Node(); PL2.p = [10.6, 0, 12.4]; PL2.add(B('#3d3f4a', [0, 1.5, 0], [.12, 3.0, .12], { out: .02 })); PL2.add(B('#2a2b32', [0, 2.45, 0], [.42, .74, .34], { out: .02 }));
const pedF2 = new Node('quad', { c: [1, 1, 1], tex: 'pedR', em: .85, spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, 2.45, -.172], [.36, .68, 1], [0, Math.PI, 0]); PL2.add(pedF2); scene.add(PL2);
const glowN = new Node('box', { c: [1, .3, .25], em: 1, a: .22, out: 0, noShadow: 1, noRecv: 1 }, [0, 2.45, .22], [.75, 1.05, .02]); PL.add(glowN);
function setLight(g) { pedF.mat.tex = pedB.mat.tex = pedF2.mat.tex = g ? 'pedG' : 'pedR'; glowN.mat.c = g ? [.4, 1, .55] : [1, .3, .25]; }

setLight(false);
const cop2 = man({ id: 'cop2', shape: 'wide', neck: .28, seed: 4, skin: SK.hero, shirt: '#3d5a80', pants: '#2b3a55', shoe: '#1d1d22', cap: '#2b3a55', badge: 1 }); scene.add(cop2.root);
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const HOSE = new Node(null, null, [0, -.1, .05]); HOSE.add(B('#3fa05a', [0, 0, .15], [.08, .08, .34], { out: .01 })); HOSE.add(B('#e2b23c', [0, 0, .35], [.1, .1, .08], { out: .01 })); NB.armR.end.add(HOSE);
// ---------- cars ----------
function mkCar(col, top) { const c = car({ body: col, top: top || col }); c.l1.visible = c.l2.visible = false; for (const sx of [-.7, .7]) c.root.add(B('#fff1b8', [sx, .62, 2.16], [.32, .16, .04], { em: .8, out: 0 })); scene.add(c.root); return c; }
const CA = mkCar('#d8483c'), CB = mkCar('#3f6fb5'), CD = mkCar('#e2b23c'), CE = mkCar('#f4f1e8', '#8a8e96');
const ALLC = [CA, CB, CD, CE];
const EZ = 5.0, WZ = 8.9;
function carAt(c, x, z, dir, t = 0, shake = 0) { c.root.visible = true; c.root.p = [x, Math.abs(Math.sin(t * 40)) * .05 * shake, z]; c.root.r = [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, Math.sin(t * 30) * .03 * shake]; }
function setPcar(x, z, dir, t, siren = 1) { pcar.root.visible = true; pcar.root.p = [x, 0, z]; pcar.root.r = [0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0]; pcar.l1.visible = pcar.l2.visible = true; const s = Math.sin(t * 14) > 0; pcar.l1.mat.em = siren ? (s ? 1 : .2) : .25; pcar.l2.mat.em = siren ? (s ? .2 : 1) : .25; }
// stop with decel: from x0 to x1 over [t0, t1]
const stopX = (t, t0, t1, x0, x1) => t < t0 ? x0 - (x1 - x0) / (t1 - t0) * 1.6 * (t0 - t) : lerp(x0, x1, eout(clamp((t - t0) / (t1 - t0))));
// ---------- stripes ----------
const NS = 9; const STR = []; for (let k = 0; k < NS; k++) { const n = B('#ecebe4', [0, 0, 0], [2.6, .035, .5], { out: .006, spec: .2 }); scene.add(n); STR.push(n); }
const RD = k => [12, .02, 2.9 + k * 1.02];
const CARRY = new Node(null, null, [0, 1.22, .42]); hero.body.add(CARRY);
// zigzag escape path (laid as a crosswalk the whole way)
const PTH = [[10.0, 0, 1.6], [7.0, 0, 10.6], [3.0, 0, 3.2], [-1.0, 0, 10.6], [-6.5, 0, 5.0]];
const SEG = PTH.slice(1).map((b, j) => Math.hypot(b[0] - PTH[j][0], b[2] - PTH[j][2])); const PLEN = SEG.reduce((a, b) => a + b, 0);
function pathAt(s) { s = clamp(s) * PLEN; for (let j = 0; j < SEG.length; j++) { if (s <= SEG[j] || j === SEG.length - 1) { const u = clamp(s / SEG[j]); const a = PTH[j], b = PTH[j + 1]; return { p: lerp3(a, b, u), yaw: yawOf(a, b) }; } s -= SEG[j]; } }
const LAYF = k => (k + .5) / NS * .96;
// ---------- poses ----------
const carryPose = h => pose_(h, { sL: [-.85, 0, .2], sR: [-.85, 0, -.2], eL: [-.9, 0, 0], eR: [-.9, 0, 0] });
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-2.6 + Math.sin(t * 30) * .4, 0, .7], sR: [-2.6 - Math.sin(t * 30) * .4, 0, -.7], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const point = (m, k = 1) => pose_(m, { sR: [-1.55, 0, -.3 * k], eR: [0, 0, 0] });
const waitPose = (h, t) => { pose_(h, { sL: [.05, 0, .12], sR: [.05, 0, -.12] }); const a = Math.max(0, Math.sin(t * 9)); h.lR.r = [-.25 * a, 0, 0]; h.lR.k = .3 * a; h.body.r = [0, 0, Math.sin(t * 1.5) * .03]; };
// ---------- timing ----------
const HP = [12, 0, 1.25], ST1 = [12, 0, 2.45];
const T_STEP = WD.step0 - .05, T_W1 = WD.fucking1 + .05, T_BACK = WD.back2 - .15, T_W2 = WD.still + .2;
const T_PEEL = P[3] + .3, peelT = k => T_PEEL + k * .13;
const L4A = [5.0, 0, 1.4], L4B = [5.0, 0, 7.6], T_L4A = P[4] + .1, T_L4B = pend(4) - .05;
const L5A = [6.2, 0, -6.4], L5B = [11.4, 0, -3.3], T_L5A = P[5] + .05, T_L5B = pend(5) - .1, NBP = [7.4, 0, -4.1];
const COPS = [7.0, 0, -.9], HST = [9.3, 0, -.9], T_COP = WD.sprinting + .45;
const T_RUN0 = P[8] + .25, T_RUN1 = pend(10) - .15; const runS = t => clamp((t - T_RUN0) / (T_RUN1 - T_RUN0));
const T_CA0 = P[9] - .2, T_CA1 = WD.stop + .1, T_CB0 = P[9] + .2, T_CB1 = WD.stop + .3;
const T_PC0 = P[10] - .1, T_PC1 = WD.car10 - .1, T_FLY = T_PC1 + .02;
const E = PTH[4], T_LIE = WD.down - .1, T_CD1 = WD.became + .05, T_BACK13 = P[13] + .2;
const cop2Land = [10.6, 1.45, WZ];
function stripes(t, i, hc) { // hc: carry list target (hero carries)
  const st = []; const tl = t;
  for (let k = 0; k < NS; k++) { let s = { mode: 'road', p: RD(k), yaw: 0 };
    if (i === 3) { const d = t - peelT(k); if (d > 0) s = d < .3 ? { mode: 'fly', u: d / .3, from: RD(k), yaw0: 0 } : { mode: 'carry' }; }
    else if (i >= 4 && i <= 7) s = { mode: 'carry' };
    if (i === 4 || i === 5) { const ks = i === 4 ? [5, 6, 7, 8] : [4, 5, 6, 7, 8]; const j = ks.indexOf(k); const [A, Bq, t0, t1] = i === 4 ? [L4A, L4B, T_L4A, T_L4B] : [L5A, L5B, T_L5A, T_L5B];
      if (j >= 0) { const u = clamp((t - t0) / (t1 - t0)), f = (j + 1) / (ks.length + 1); const pos = A3(lerp3(A, Bq, f), [0, .02, 0]), yaw = yawOf(A, Bq) + Math.PI / 2 - Math.PI / 2;
        if (u > f - .16 && u < f + .14) { const v = clamp((u - f + .16) / .08); s = v < 1 ? { mode: 'fly', u: v, to: pos, yaw1: yaw } : { mode: 'laid', p: pos, yaw: yaw }; } } }
    if (i >= 8 && i <= 12) { const f = LAYF(k), u = i <= 10 ? runS(t) : 1; if (u > f - .035) { const q = pathAt(f); const pos = A3(q.p, [0, .02, 0]); const v = clamp((u - f + .035) / .025); s = v < 1 ? { mode: 'fly', u: v, to: pos, yaw1: q.yaw + Math.PI / 2 } : { mode: 'laid', p: pos, yaw: q.yaw + Math.PI / 2 }; } else s = { mode: 'carry' }; }
    if (i === 13) { const q = pathAt(LAYF(k)); const d = t - (T_BACK13 + k * .12); s = d < 0 ? { mode: 'laid', p: A3(q.p, [0, .02, 0]), yaw: q.yaw + Math.PI / 2 } : d < .45 ? { mode: 'arc', a: A3(q.p, [0, .02, 0]), b: RD(k), u: d / .45, y0: q.yaw + Math.PI / 2 } : s; }
    st.push(s); }
  return st; }
function applyStripes(t, st, h) { const carried = st.map((s, k) => s.mode === 'carry' || s.mode === 'fly' ? k : -1).filter(k => k >= 0 && (st[k].mode === 'carry'));
  st.forEach((s, k) => { const n = STR[k]; n.visible = true; n.r = [0, 0, 0];
    const slot = j => wp(CARRY, [0, j * .045, 0]); const hy = h.root.r[1];
    if (s.mode === 'road' || s.mode === 'laid') { n.p = s.p; n.r = [0, s.yaw, 0]; }
    else if (s.mode === 'carry') { n.p = slot(carried.indexOf(k)); n.r = [0, hy, 0]; }
    else if (s.mode === 'fly') { const from = s.from || slot(carried.length), to = s.to || slot(carried.length); const u = s.u; n.p = A3(lerp3(from, to, u), [0, Math.sin(u * Math.PI) * 1.6, 0]); n.r = [u * 6.283 * (s.from ? 1 : 0), lerp(s.yaw0 ?? hy, s.yaw1 ?? hy, u), 0]; }
    else if (s.mode === 'arc') { n.p = A3(lerp3(s.a, s.b, eio(s.u)), [0, Math.sin(s.u * Math.PI) * 5, 0]); n.r = [s.u * 12.566, lerp(s.y0, 0, s.u), 0]; } }); return carried.length; }
// ---------- loop intro: L14 tail + L0 = waits at the red light, one step ----------
function intro(t) { const h = hero; let f = 'neutral'; h.root.p = HP.slice(); h.root.r = [0, 0, 0]; waitPose(h, t); f = Math.sin(t * .9) > .85 ? 'closed' : 'neutral'; h.head.r = [0, Math.sin(t * .7) * .1, 0];
  if (t > WD.red0 - .1 && t < T_STEP - .3) { f = 'squint'; }
  if (t >= T_STEP - .3) { const u = clamp((t - T_STEP + .3) / .3); h.root.p = lerp3(HP, ST1, eout(u)); walkPose(h, t, 8, .5 * (1 - u)); pose_(h, { sL: [.05, 0, .12], sR: [.05, 0, -.12] }); f = 'grin'; h.lL.r = [0, 0, 0]; h.lR.r = [0, 0, 0]; }
  return f; }
function hideAll() { for (const m of [hero, cop, cop2, NB]) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false);
  DON.visible = false; HOSE.visible = false; pcar.root.visible = false; ALLC.forEach(c => c.root.visible = false); setLight(false); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, cop2, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, cop2, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function passCar(c, t, tc, xc, z, dir, sp = 26) { const x = xc + (t - tc) * sp * dir; if (Math.abs(x - 12) < 45) carAt(c, x, z, dir, t); }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0 || i === 14) face = intro(i === 14 ? t - T_END : t);
  if (i === 14 && t < P[14] + .6) { const u = clamp((t - P[14]) / .6); h.root.p = lerp3([12, 0, -.4], HP, eout(u)); h.root.r = [0, 0, 0]; if (u < 1) runPose(h, t, 22); face = 'grin'; }
  // L1: frozen on the first stripe, car whooshes past his nose
  if (i === 1) { h.root.p = ST1.slice(); h.root.r = [0, 0, 0]; face = 'wide'; pose_(h, { sL: [-.4, 0, .9], sR: [-.4, 0, -.9], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.lR.r = [-.7, 0, 0]; h.lR.k = .5; h.body.r = [-.12, 0, 0]; h.wob = .25;
    if (t > T_W1 - .1 && t < T_W1 + .4) { h.body.r = [-.3, 0, 0]; h.hat.p = A3(HAT0, [0, .25, -.2]); } if (t > WD.jay) { face = Math.sin(t * 22) > 0 ? 'wide' : 'worry'; h.root.p = A3(ST1, [Math.sin(t * 50) * .03, 0, 0]); }
    passCar(CA, t, T_W1, 12, EZ, 1, 30); if (Math.abs(t - T_W1) < .3) late.push(() => stream(t, [12, 1.2, EZ - 1.2], [1, 0, 0], 4, 0, 16, .6, 2.5, .5)); }
  // L2: steps back — still red (CRIME #2)
  if (i === 2) { const u = clamp((t - T_BACK) / .35); h.root.p = lerp3(ST1, HP, eio(u)); h.root.r = [0, 0, 0]; if (u > 0 && u < 1) { h.lL.r = [.4 * Math.sin(u * Math.PI), 0, 0]; } pose_(h, { sL: [-.4, 0, .9], sR: [-.4, 0, -.9] }); face = u < 1 ? 'worry' : 'neutral';
    if (t > WD.still - .1) { face = Math.sin(t * 6) > 0 ? 'squint' : 'neutral'; h.head.r = [-.2, .35, 0]; point(h, -1); h.root.r = [0, .2, 0]; }
    passCar(CB, t, T_W2, 12, WZ, -1, 30); }
  // L3: peels off the crosswalk like tape
  if (i === 3) { h.root.p = [12.3, 0, 1.5]; h.root.r = [0, -.15, 0]; const d = t - T_PEEL;
    if (d < 0) { pose_(h, { sL: [-.9, 0, .2], sR: [-.9, 0, -.2] }); h.body.r = [.6, 0, 0]; face = 'squint'; }
    else if (d < 1.3) { const a = Math.sin(t * 30); pose_(h, { sL: [-1.6 + a * .5, 0, .3], sR: [-1.6 - a * .5, 0, -.3], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); h.body.r = [-.2, 0, 0]; face = 'talksq'; h.wob = .4; }
    else { carryPose(h); face = 'grin'; } }
  // L4: crosses anywhere (lays stripes across the road, a car skids to a stop)
  if (i === 4) { const u = clamp((t - T_L4A) / (T_L4B - T_L4A)); h.root.p = lerp3(L4A, L4B, u); h.root.r = [0, 0, 0]; if (u < 1) walkPose(h, t, 9, .8); carryPose(h); face = 'grin'; h.head.r = [0, -.4, 0];
    const cx = stopX(t, P[4] + .2, P[4] + .9, -24, 1.4); carAt(CB, cx, EZ, 1, t, t > P[4] + .7 && t < P[4] + 1.0 ? 1 : 0); if (t > P[4] + .7) burst(P[4] + .75, t, [3.0, .2, EZ], [.85, .85, .85], 0, 8, .8, .5); }
  // L5: through the neighbor's yard (neighbor stops watering and waits)
  if (i === 5) { const u = clamp((t - T_L5A) / (T_L5B - T_L5A)); h.root.p = lerp3(L5A, L5B, u); h.root.r = [0, yawOf(L5A, L5B), 0]; if (u < 1) walkPose(h, t, 9, .8); carryPose(h); face = 'grin';
    NB.root.visible = true; NB.root.p = NBP.slice(); HOSE.visible = true; const near = u > .3 && u < .75; NB.root.r = [0, near ? yawOf(NBP, h.root.p) : -1.9, 0]; pose_(NB, { sR: [-1.2, 0, -.2], eR: [-.2, 0, 0] }); setFace(NB, near ? 'wide' : 'neutral');
    if (!near) late.push(() => stream(t, wp(NB.armR.end, [0, -.1, .4]), [-.8, -.3, -.3], 2.5, 0, 14, .25, .8, .45)); else { NB.body.r = [.5, 0, 0]; pose_(NB, { sL: [.2, 0, .3] }); } }
  // L6: a cop came sprinting
  if (i >= 6 && i <= 7) { h.root.p = HST.slice(); h.root.r = [0, -Math.PI / 2 + .9, 0]; carryPose(h); face = 'neutral'; cop.root.visible = true; DON.visible = true; }
  if (i === 6) { if (t < T_COP) { const u = clamp((t - P[6]) / (T_COP - P[6])); cop.root.p = [lerp(-24, COPS[0], u), 0, COPS[2]]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p, 8, 16); face = 'neutral'; }
    else { const d = t - T_COP; cop.root.p = COPS.slice(); cop.root.r = [-.25 * Math.exp(-d * 6) * Math.cos(d * 20), Math.PI / 2, 0]; setFace(cop, 'squint'); burst(T_COP, t, COPS, [.85, .8, .72], 0, 8, .8, .5); face = 'wide'; } }
  // L7: stealing a crosswalk? FUCKING theft (CRIME #3)
  if (i === 7) { cop.root.p = COPS.slice(); cop.root.r = [0, Math.PI / 2 - .3, 0]; if (t < WD.fucking2 - .1) { point(cop); setFace(cop, Math.sin(t * 14) > 0 ? 'talksq' : 'squint'); face = 'neutral'; h.head.r = [0, .3, 0]; }
    else { argue(cop, t, 1.3); setFace(cop, Math.sin(t * 18) > 0 ? 'talksq' : 'scream'); cop.root.p = A3(COPS, [0, Math.abs(Math.sin(t * 14)) * .25, 0]); face = 'grin'; } }
  // L8-L10: runs, laying stripes the whole way; the cop chases on the stripes
  if (i >= 8 && i <= 10) { const u = runS(t); const q = pathAt(u); h.root.p = t < T_RUN0 ? HST.slice() : q.p; h.root.r = [0, t < T_RUN0 ? -Math.PI / 2 + .9 : q.yaw, 0]; if (t >= T_RUN0) { runPose(h, t, 24); } carryPose(h); face = Math.sin(t * 5) > 0 ? 'grin' : 'talk';
    const throwK = Math.floor((u + .035) / (.96 / NS)); if (t >= T_RUN0 && (u * NS / .96 - throwK) < .3 && throwK < NS) pose_(h, { sR: [-1.9, 0, -.3], eR: [-.2, 0, 0] });
    cop.root.visible = true; DON.visible = true; const uc = clamp(u - .09); const qc = pathAt(uc); cop.root.p = t < T_RUN0 + .25 ? COPS.slice() : qc.p; cop.root.r = [0, t < T_RUN0 + .25 ? Math.PI / 2 : qc.yaw, 0]; if (t >= T_RUN0 + .25) wheelRun(cop, t, 60, .6); setFace(cop, 'squint');
    late.push(() => stream(t, A3(h.root.p, [0, 1.3, 0]), [-Math.sin(q.yaw), 0, -Math.cos(q.yaw)], 3, 0, 12, .7, 2, .4)); dust(t, h.root.p, 8, 16); }
  // traffic stopping for him
  if (i >= 9 && i <= 12) { const sa = i === 9 ? stopX(t, T_CA0, T_CA1, -30, -.6) : -.6; carAt(CA, sa, EZ, 1, t, i === 9 && t > T_CA1 - .3 && t < T_CA1 + .2 ? 1 : 0); if (i === 9 && t > T_CA1 - .35) burst(T_CA1 - .3, t, [sa - 1.6, .2, EZ], [.85, .85, .85], 0, 8, .8, .5);
    const sb = i === 9 ? stopX(t, T_CB0, T_CB1, 30, 10.6) : 10.6; const bump = i === 10 && t > T_PC1 && t < T_PC1 + .3 ? 1 : 0; carAt(CB, sb - bump * .35 * Math.exp(-(t - T_PC1) * 8), WZ, -1, t, i === 9 && t > T_CB1 - .3 && t < T_CB1 + .2 ? 1 : bump); if (i === 9 && t > T_CB1 - .35) burst(T_CB1 - .3, t, [sb + 1.6, .2, WZ], [.85, .85, .85], 8, 16, .8, .5); }
  if (i >= 10 && i <= 12) { const px = i === 10 ? stopX(t, T_PC0, T_PC1, 34, 15.0) : 15.0; setPcar(px, WZ, -1, t, 1);
    cop2.root.visible = true; const d = t - T_FLY; if (i === 10 && d < 0) cop2.root.visible = false; else if (i === 10 && d < .7) { const u = d / .7, a = [px - .4, 1.2, WZ]; cop2.root.p = [lerp(a[0], cop2Land[0], u), lerp(a[1], cop2Land[1], u) + Math.sin(u * Math.PI) * 2.6, WZ]; cop2.root.r = [u * 9, -Math.PI / 2, u * 2]; pose_(cop2, { sL: [-2.9, 0, .8], sR: [-2.9, 0, -.8] }); cop2.wob = .6; setFace(cop2, 'scream'); }
    else { cop2.root.p = A3(cop2Land, [0, .12, 0]); cop2.root.r = [Math.PI / 2, -Math.PI / 2 + .3, 0]; pose_(cop2, { sL: [-2.9, 0, .5], sR: [-2.9, 0, -.5] }); setFace(cop2, 'dizzy'); cop2.wob = .3; } }
  // L11: out of stripes in the middle of the FUCKING road
  if (i >= 11 && i <= 12) { cop.root.visible = true; DON.visible = true; const qc = pathAt(.88); cop.root.p = qc.p; cop.root.r = [0, qc.yaw, 0]; pose_(cop, { sL: [-.9, 0, .2], sR: [-.9, 0, -.2], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); cop.body.r = [.7, 0, 0]; cop.body.p = [0, -.25 + Math.sin(t * 9) * .04, 0]; setFace(cop, 'dizzy'); DON.visible = true; }
  if (i === 11) { h.root.p = E.slice(); const tw = WD.ranout + .2; h.root.r = [0, t < tw ? pathAt(.99).yaw : yawOf(E, [-1.2, 4.2, 1.2]), 0]; face = t < WD.stripes11 ? 'grin' : 'wide'; pose_(h, { sL: [-.7, 0, .3], sR: [-.7, 0, -.3], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); if (t > WD.stripes11) { pose_(h, { sL: [-.3, 0, 1.1], sR: [-.3, 0, -1.1], eL: [0, 0, 0], eR: [0, 0, 0] }); h.head.r = [0, Math.sin(t * 6) * .4, 0]; }
    if (t > WD.fucking3 - .1) { face = Math.sin(t * 24) > 0 ? 'scream' : 'wide'; h.root.p = A3(E, [0, Math.abs(Math.sin(t * 16)) * .3, 0]); pose_(h, { sL: [-1.6 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-1.6 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .55; }
    carAt(CD, lerp(-44, -20, clamp((t - P[11]) / (pend(11) - P[11]))), EZ, 1, t); }
  // L12: lies down and becomes the last stripe; the car stops right in front of him
  if (i === 12) { const cx = stopX(t, WD.lay, T_CD1, -20, -9.4); carAt(CD, cx, EZ, 1, t, t > T_CD1 - .3 && t < T_CD1 + .2 ? 1 : 0); if (t > T_CD1 - .35) burst(T_CD1 - .3, t, [cx - 1.6, .2, EZ], [.85, .85, .85], 0, 8, .8, .5);
    if (t < T_LIE) { h.root.p = E.slice(); h.root.r = [0, yawOf(E, [-1.2, 4.2, 1.2]), 0]; face = 'squint'; }
    else { const u = clamp((t - T_LIE) / .25); h.root.p = [E[0] + .05, .1 * u, E[2] + 1.3 * u]; h.root.r = [-Math.PI / 2 * u, Math.PI, 0]; pose_(h, { sL: [-2.95, 0, .1], sR: [-2.95, 0, -.1], eL: [0, 0, 0], eR: [0, 0, 0] }); h.lL.r = [0, 0, -.05]; h.lR.r = [0, 0, .05]; face = t > T_CD1 + .3 ? 'grin' : 'closed'; h.wob = .1;
      if (t > T_CD1 + .3) pose_(h, { sR: [-1.6, 0, -1.2], eR: [-1.5, 0, 0] }); } }
  // L13: puts the crosswalk back (stripes fly home)
  if (i === 13) { const u = clamp((t - P[13] - .1) / 1.6); h.root.p = lerp3([4.0, 0, -1.0], [12, 0, -.4], eio(u)); h.root.r = [0, Math.PI / 2, 0]; runPose(h, t, 24); pose_(h, { sR: [-2.6, 0, -.4 + Math.sin(t * 20) * .3], eR: [0, 0, 0] }); face = 'grin'; late.push(() => stream(t, A3(h.root.p, [-.4, 1.3, 0]), [-1, 0, 0], 3, 0, 12, .7, 2, .4));
    if (u >= 1) { h.root.r = [0, 0, 0]; proud(h); } }
  const st = stripes(t, i); applyStripes(t, st, h);
  setFace(h, face); }
