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
// ===================== EP26 scene: THE SNOWMAN =====================
const HAT0 = hero.hat.p.slice();
R.mesh('mound', Geo.lathe([[1e-4, 0], [.5, 0], [.47, .1], [.4, .3], [.29, .58], [.16, .84], [.05, .97], [1e-4, 1]], 28));
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), .5 + Math.sin(a) * .5]; }), 28));
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
lamp.visible = false; HYD.forEach(n => n.visible = false);
const SNOW = { c: hex('#f2f5fb'), out: .008, spec: .3, rim: .3 };
// scenery: hide yard trees + bushes (+ their flowers)
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false; });
// snow on the yards + across the street
const SNOWG = new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, [4, -.02, -5.0], [60, .08, 4.7]); scene.add(SNOWG);
const SNOWG2 = new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1 }, [4, -.03, 21], [60, .08, 14]); scene.add(SNOWG2);
const SPATCH = new Node('cyl', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1 }, [5.6, -.01, -4.6], [2.2, .06, 2.2]); scene.add(SPATCH);
// ---------- snowmen ----------
function mkSM(n, o = {}) { const S = { root: new Node(), balls: [] }; scene.add(S.root);
  for (let k = 0; k < n; k++) { const b = new Node('ball', SNOW); S.root.add(b); S.balls.push(b); }
  const F = new Node(); S.root.add(F); S.face = F;
  for (const sx of [-.13, .13]) F.add(B('#1b1b20', [sx, .12, .46], [.08, .08, .05], { out: 0 }));
  F.add(new Node('cone', { c: hex('#f07a2a'), out: .01, spec: .2 }, [0, .02, .45], [.11, .42, .11], [Math.PI / 2, 0, 0]));
  for (let k = 0; k < 5; k++) F.add(B('#1b1b20', [-.16 + k * .08, -.14 - Math.sin(k / 4 * Math.PI) * .05, .45], [.045, .045, .04], { out: 0 }));
  if (o.hat) { const h = new Node(null, null, [.04, .44, 0], null, [0, 0, -.25]); h.add(new Node('cyl', { c: hex('#2a2a30'), out: 0, spec: .2 }, [0, 0, 0], [.5, .04, .5])); h.add(new Node('cyl', { c: hex('#2a2a30'), out: 0, spec: .2 }, [0, .02, 0], [.3, .26, .3])); h.add(new Node('cyl', { c: hex('#d8302c'), out: 0 }, [0, .03, 0], [.306, .06, .306])); F.add(h); S.hat = h; }
  S.arms = []; for (const sg of [-1, 1]) { const a = new Node(); a.add(B('#6b4a30', [sg * .5, 0, 0], [1.0, .05, .05], { out: .01 })); a.add(B('#6b4a30', [sg * .85, .12, 0], [.3, .04, .04], { out: .01 }, [0, 0, sg * .8])); S.root.add(a); S.arms.push(a); }
  S.btn = []; for (let k = 0; k < 3; k++) { const b = B('#1b1b20', [0, 0, 0], [.07, .07, .05], { out: 0 }); S.root.add(b); S.btn.push(b); }
  if (o.scarf) { S.scarf = new Node('cyl', { c: hex(o.scarf), c2: hex('#f4f1e8'), pat: 5, ps: 6, out: .01 }, [0, 0, 0], [1, .12, 1]); S.root.add(S.scarf); S.tail = B(o.scarf, [0, 0, 0], [.14, .4, .05]); S.root.add(S.tail); }
  return S; }
function stackC(ds) { const c = []; let b = 0; for (const d of ds) { c.push(b + d / 2); b += d * .86; } return c; }
const HS = mkSM(13, { hat: 1 }), NS = mkSM(2, { scarf: '#d8483c' });
const HSP = [2.6, 0, -4.6], NSP = [5.6, 0, -4.6];
const DH = [1.1, .75, .6, ...Array(10).fill(.5)], DN = [1.15, .8];
function setSM(S, p, ds, t, o = {}) { S.root.visible = true; S.root.p = p.slice(); S.root.r = [0, o.yaw || 0, 0]; const m = o.melt || 0; S.root.s = [1 + .45 * m, Math.max(.03, 1 - .97 * m), 1 + .45 * m];
  const c = stackC(ds); S.balls.forEach((b, k) => { b.visible = k < ds.length; if (!b.visible) return; const d = ds[k]; const sw = k >= 2 ? Math.sin(t * 2.6 + k * .35) * .028 * Math.pow(k - 1, 1.25) * (o.wob ?? 1) : 0; b.p = [sw, c[k] - d / 2, 0]; b.s = [d, d, d]; b.r = [0, 0, 0]; b._c = [sw, c[k], 0]; });
  const top = o.top ?? ds.length - 1; S.face.visible = !o.noFace && top >= 0; if (top >= 0) { const d = ds[top]; S.face.p = S.balls[top]._c.slice(); S.face.s = [d, d, d]; S.face.r = [0, 0, 0]; }
  const d0 = ds[0], c0 = c[0]; S.arms.forEach((a, j) => { a.visible = !o.noArms; const sg = j ? 1 : -1; a.p = [sg * d0 * .42, c0 + d0 * .22, 0]; a.r = [0, 0, sg * (.55 + Math.sin(t * 3 + j) * .04)]; });
  S.btn.forEach((b, k) => { b.visible = !o.noArms; b.p = [0, c0 + d0 * (.28 - k * .18), d0 * .48 - Math.abs(.28 - k * .18) * d0 * .25]; });
  if (S.scarf) { const d1 = ds[1]; S.scarf.p = [0, c[0] + d0 / 2 - .02, 0]; S.scarf.s = [d1 * 1.02, .14, d1 * 1.02]; S.tail.p = [d1 * .28, c[0] + d0 / 2 - .2, d1 * .45]; S.tail.r = [0, 0, .25 + Math.sin(t * 4) * .1]; }
  if (S.hat) S.hat.visible = !o.noHat; }
// traffic cone
const CONE = new Node(); CONE.add(new Node('cone', { c: hex('#f07a2a'), out: .01, spec: .2 }, [0, .03, 0], [.46, .72, .46])); CONE.add(new Node('cyl', { c: hex('#f4f4f0'), out: 0 }, [0, .36, 0], [.29, .1, .29])); CONE.add(B('#e0602a', [0, .015, 0], [.56, .05, .56])); scene.add(CONE);
// ladder (pivot at base)
const LAD = new Node(); for (const sx of [-.32, .32]) LAD.add(B('#c9a06a', [sx, 4.0, 0], [.09, 8.0, .09], { out: .012 })); for (let k = 0; k < 19; k++) LAD.add(B('#b08a58', [0, .4 + k * .4, 0], [.64, .06, .07], { out: .01 })); scene.add(LAD);
// giant snowball (pivot at center), specks show the rolling
const BIGP = new Node(); BIGP.add(new Node('ball', SNOW, [0, -.5, 0], [1, 1, 1])); for (let k = 0; k < 14; k++) { const a = hsh(k, 7) * 6.283, b = (hsh(k, 8) - .5) * 2.6; const v = [Math.cos(b) * Math.cos(a) * .495, Math.sin(b) * .495, Math.cos(b) * Math.sin(a) * .495];
  BIGP.add(B(['#6b4a30', '#4f8a3c', '#d98a3a', '#7a7e86'][k % 4], v, [.05, .02, .03], { out: 0 }, [hsh(k, 9) * 3, hsh(k, 10) * 3, 0])); } scene.add(BIGP);
const BX0 = -13, BXF = .25, BZ = -4.4;
// water puddles
const WAT = { c: hex('#9cc4e4'), out: 0, spec: .9, rim: .5, a: .85, noShadow: 1 };
const PUD1 = new Node('cyl', WAT, [HSP[0], .0, HSP[2]], [1, .02, 1]), PUD2 = new Node('cyl', WAT, [BXF, .0, BZ], [1, .02, 1]); scene.add(PUD1, PUD2);
// carrot nose for the hero (L10)
const HNOSE = new Node('cone', { c: hex('#f07a2a'), out: .01 }, [.06, .44, .1], [.1, .38, .1], [Math.PI / 2, 0, 0]); hero.head.add(HNOSE);
const BAND = B('#f4f1e8', [0, .3, 0], [.6, .12, .5], { out: .01 });
// neighbor
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root); NB.head.add(BAND);
const NBP = [7.0, 0, -3.9], HP = [1.25, 0, -3.8], NHOUSE = scene.children.find(n => n.p && Math.abs(n.p[0] - 9.0) < .01 && Math.abs(n.p[2] + 9.5) < .01);
const NWIN = NHOUSE.children.find(c => c.p && Math.abs(c.p[0] - .6) < .01 && Math.abs(c.p[1] - 2.3) < .01 && c.s && c.s[0] === 1);
const WHOLE = new Node('quad', { c: hex('#1a1622'), out: 0, spec: 0, rim: 0 }, [9.6, 2.3, -6.93], [1.0, 1.1, 1]); scene.add(WHOLE);
const SHARD = []; for (let k = 0; k < 10; k++) { const s = B('#cfe8f4', [0, 0, 0], [.12, .16, .02], { out: 0, em: .3 }); s.visible = false; scene.add(s); SHARD.push(s); }
const WINP = [9.6, 2.0, -6.2];
// ---------- poses ----------
function lookUp(m, k = 1) { m.head.r = [-.45 * k, 0, 0]; }
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const carry = h => pose_(h, { sL: [-2.6, 0, .35], sR: [-2.6, 0, -.35], eL: [-.6, 0, 0], eR: [-.6, 0, 0] });
const tpose = (h, t) => pose_(h, { sL: [0, 0, 1.45 + Math.sin(t * 6) * .08], sR: [0, 0, -1.45 - Math.sin(t * 6) * .08], eL: [0, 0, .1], eR: [0, 0, -.1] });
const rage = (h, t) => { pose_(h, { sL: [-2.6 + Math.sin(t * 30) * .4, 0, .7], sR: [-2.6 - Math.sin(t * 30) * .4, 0, -.7], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const climb = (m, t) => { const a = Math.sin(t * 14); pose_(m, { sL: [-2.6 + a * .4, 0, .2], sR: [-2.6 - a * .4, 0, -.2], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); m.lL.r = [-.6 - a * .5, 0, 0]; m.lR.r = [-.6 + a * .5, 0, 0]; m.lL.k = m.lR.k = .8; };
// ---------- timing ----------
const T_H1 = WD.head1 + .05, T_CONE = WD.cone + .05, T_STK0 = WD.ten - .15, T_STK1 = pend(3) - .35, T_TIP = WD.fell - .1, T_WIN = WD.window + .05, T_COP = WD.check - .25;
const T_OVER = WD.cop8 + .1, T_TOP = WD.became - .1, T_MELT0 = WD.fucking3 - .25, T_MELT1 = WD.melted + .7;
const stkT = k => lerp(T_STK0, T_STK1, k / 9);
const ballX = t => { const u = clamp((t - P[7] - .15) / (T_OVER + .9 - P[7] - .15)); return lerp(BX0, BXF, 1 - Math.pow(1 - u, 1.6)); };
const ballD = t => lerp(.5, 3.2, clamp((ballX(t) - BX0) / (BXF - BX0)));
const CP = [-1.2, 0, -4.2];
const ROT0 = -(CP[0] - BX0) / Math.max(ballD(T_OVER) / 2, .4) * .9;
const TOPC = stackC(DH)[11] + DH[11] / 2 - .04, HT = A3(HSP, [-.05, TOPC, 0]);
const swayTop = t => Math.sin(t * 2.6 + 11 * .35) * .028 * Math.pow(10, 1.25);
// ---------- loop intro (line 14 = new snowman; line 0 = one inch taller) ----------
const TI0 = P[14] - T_END;
function intro(t) { const h = hero; let f = 'neutral';
  NB.root.visible = true; setSM(NS, NSP, DN, t); CONE.visible = false;
  if (t < 0) {
    const b0 = TI0 + .45, b1 = TI0 + 1.15, b2 = -.7; const ds = []; if (t > b0) ds.push(DH[0] * eback(clamp((t - b0) / .2))); if (t > b1) ds.push(DH[1] * eback(clamp((t - b1) / .2))); if (ds.length) setSM(HS, HSP, ds, t, { noFace: ds.length < 2, noArms: ds.length < 2, noHat: ds.length < 2 });
    if (t < b2) { const a = (t - TI0) * 13; h.root.p = [HSP[0] + Math.cos(a) * 1.3, 0, HSP[2] + Math.sin(a) * 1.0]; h.root.r = [0, -a + Math.PI, 0]; wheelRun(h, t, 50, .4); f = 'grin'; late.push(() => stream(t, A3(h.root.p, [0, 1.2, 0]), [-Math.sin(-a + Math.PI), 0, -Math.cos(-a + Math.PI)], 2, 0, 12, .6, 2, .4)); if (t > b0 - .2 && t < b0 + .5) burst(b0, t, A3(HSP, [0, .4, 0]), [1, 1, 1], 0, 8, .8, 1.4); if (t > b1 - .1 && t < b1 + .5) burst(b1, t, A3(HSP, [0, 1.2, 0]), [1, 1, 1], 8, 16, .7, 1.4); }
    else { const u = clamp((t - b2) / .35); h.root.p = lerp3(A3(HSP, [-1.3, 0, .5]), HP, eout(u)); h.root.r = [0, .45, 0]; proud(h); f = 'grin'; }
    const u = clamp((t - TI0 - .3) / (-.4 - TI0 - .3)); NB.root.p = lerp3([7.5, 0, -6.6], NBP, u); NB.root.r = [0, u < 1 ? yawOf([7.5, 0, -6.6], NBP) : -.5, 0]; if (u < 1) walkPose(NB, t, 10, .7); else proud(NB); setFace(NB, 'neutral');
    const tc = TI0 + .9; if (t > tc - .6 && t < tc + .6) { cop.root.visible = true; DON.visible = true; const x = lerp(-6, 20, (t - tc + .6) / 1.2); cop.root.p = [x, 0, -1.0]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'grin'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 4, 20, 34, .8, 2.5, .5)); }
    if (t < tc) { CONE.visible = true; CONE.p = wp(NS.face, [0, .38, 0]); CONE.r = [0, 0, 0]; } else if (t < tc + .6) { CONE.visible = true; CONE.p = wp(cop.armL.end, [0, .1, 0]); CONE.r = [0, 0, .4]; } }
  else { setSM(HS, HSP, DH.slice(0, 2), t); h.root.p = HP.slice(); h.root.r = [0, .45, 0]; proud(h); f = 'neutral'; NB.root.p = NBP.slice(); NB.root.r = [0, -.5, 0]; proud(NB); setFace(NB, Math.sin(t * 2) > .7 ? 'closed' : 'grin');
    if (t > WD.snowman0 + .2) { NB.sR.r = [-1.6 + Math.sin(t * 10) * .15, 0, -.9]; NB.eR.r = [-.3, 0, 0]; }
    if (t > WD.fucking1 - .1) { rage(h, t); f = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; h.root.p = A3(HP, [0, Math.abs(Math.sin(t * 18)) * .35, 0]); h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 18)) * .1, 0]); }
    if (t > WD.inch0 + .2) { f = 'squint'; h.root.p = HP.slice(); h.wob = .06; pose_(h, { sR: [-1.6, 0, -.5], eR: [0, 0, 0], sL: [.1, 0, .9], eL: [-1.6, 0, 0] }); h.head.r = [0, .3, 0]; } }
  return f; }
function hideAll() { for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; puffs.forEach(p => { p.visible = false; }); STRK.forEach(s => { s.visible = false; s.mat.c = [1, 1, 1]; });
  HS.root.visible = NS.root.visible = false; CONE.visible = false; CONE.s = [1, 1, 1]; LAD.visible = false; LAD.s = [1, 1, 1]; BIGP.visible = false; PUD1.visible = PUD2.visible = false; HNOSE.visible = false; BAND.visible = false; DON.visible = false; pcar.root.visible = false;
  NWIN.visible = true; WHOLE.visible = false; SHARD.forEach(s => s.visible = false); SNOWG.visible = true; SNOWG.p = [4, -.02, -5.0]; SPATCH.visible = true; }
function nbInWindow(t, kick = 1) { NB.root.visible = true; NB.root.p = [9.6, 2.05, -6.15]; NB.root.r = [Math.PI / 2, Math.PI, 0]; const a = Math.sin(t * 18) * kick; NB.lL.r = [-.3 + a * .6, 0, -.2]; NB.lR.r = [-.3 - a * .6, 0, .2]; NB.wob = .4; }
function brokenWin() { NWIN.visible = false; WHOLE.visible = true; }
function flatCop(g, yOff) { const sc = .72, hh = 1.35 * sc, rot = g.rot - ROT0 + Math.PI; cop.root.visible = true; cop.root.s = [sc, sc, .2]; cop.root.p = [g.x + hh * Math.sin(rot), (yOff ?? g.r) - hh * Math.cos(rot), BZ + g.r + .06]; cop.root.r = [0, 0, rot];
  pose_(cop, { sL: [0, 0, 1.2], sR: [0, 0, -1.2], eL: [0, 0, 0], eR: [0, 0, 0] }); cop.lL.r = [0, 0, -.4]; cop.lR.r = [0, 0, .4]; cop.wob = .25; setFace(cop, 'dizzy'); }
function setBig(t) { const x = ballX(t), d = ballD(t), r = d / 2; BIGP.visible = true; BIGP.p = [x, r, BZ]; BIGP.s = [d, d, d]; const rot = -(x - BX0) / Math.max(r, .4) * .9; BIGP.r = [0, 0, rot]; return { x, d, r, rot }; }
function stage(t) { late = []; const i = ph(t); hideAll(); const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  if (i >= 1 && i <= 3) { NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, -.5, 0]; proud(NB); setFace(NB, 'grin'); setSM(NS, NSP, DN, t); h.root.p = HP.slice(); h.root.r = [0, .45, 0]; }
  // L1: second head
  if (i === 1) { const tt = T_H1 - .45; if (t < tt) { setSM(HS, HSP, DH.slice(0, 2), t); const u = clamp((t - P[1]) / .3); carry(h); face = 'squint'; const bh = wp(h.body, [0, 3.05, 0]); late.push(() => { const b = HS.balls[2]; b.visible = true; b.p = sub(A3(bh, [0, -.3, 0]), HSP); b.s = [.6, .6, .6].map(v => v * Math.max(.01, eback(u))); }); }
    else if (t < T_H1) { setSM(HS, HSP, DH.slice(0, 2), t); const u = (t - tt) / .45; h.root.p = [lerp(HP[0], HSP[0] - .9, u), Math.sin(u * Math.PI) * 1.6, lerp(HP[2], HSP[2] + .4, u)]; carry(h); face = 'grin'; const c = stackC(DH.slice(0, 3)); const b = HS.balls[2]; b.visible = true; const s0 = wp(h.body, [0, 3.0, 0]); b.p = sub(lerp3(A3(s0, [0, -.3, 0]), A3(HSP, [0, c[2] - .3, 0]), u * u), HSP); b.s = [.6, .6, .6]; }
    else { const d = t - T_H1; setSM(HS, HSP, DH.slice(0, 3), t); const sq = Math.exp(-d * 7) * Math.sin(d * 30) * .15; HS.balls[2].s = [.6 * (1 + sq), .6 * (1 - sq), .6 * (1 + sq)]; h.root.p = A3(HSP, [-1.1, 0, .6]); h.root.r = [0, .5, 0]; proud(h); face = 'grin'; burst(T_H1, t, A3(HSP, [0, 2.1, 0]), [1, 1, 1], 0, 10, .6, 1.2); setFace(NB, d > .4 ? 'squint' : 'wide'); } }
  // L2: the neighbor adds a traffic cone
  if (i === 2) { setSM(HS, HSP, DH.slice(0, 3), t); h.root.p = A3(HSP, [-1.1, 0, .6]); h.root.r = [0, .5, 0]; proud(h); face = 'grin'; const tj = T_CONE - .5;
    if (t < tj) { NB.root.p = NBP.slice(); pose_(NB, { sR: [-2.8, 0, -.3], eR: [0, 0, 0] }); CONE.visible = true; late.push(() => { CONE.p = wp(NB.armR.end, [0, .05, 0]); }); setFace(NB, 'squint'); }
    else if (t < T_CONE) { const u = (t - tj) / .5; NB.root.p = [lerp(NBP[0], NSP[0] + .9, u), Math.sin(u * Math.PI) * 1.8, lerp(NBP[2], NSP[2] + .5, u)]; NB.root.r = [0, -.9, 0]; pose_(NB, { sR: [-2.8, 0, -.3], sL: [-2.8, 0, .3] }); setFace(NB, 'grin'); CONE.visible = true; const a = wp(NB.root, [.3, 3.2, 0]), b = wp(NS.face, [0, .38, 0]); CONE.p = lerp3(a, b, u * u); CONE.r = [0, 0, (1 - u) * .8]; }
    else { const d = t - T_CONE; NB.root.p = A3(NSP, [.95, 0, .5]); NB.root.r = [0, -.4, 0]; proud(NB); setFace(NB, 'grin'); CONE.visible = true; CONE.p = wp(NS.face, [0, .38, 0]); const sq = Math.exp(-d * 8) * Math.sin(d * 30) * .2; CONE.s = [1 + sq, 1 - sq, 1 + sq]; burst(T_CONE, t, A3(NSP, [0, 1.9, 0]), [1, 1, 1], 0, 8, .5, 1);
      face = d > .3 ? 'squint' : 'wide'; if (d > .3) { rage(h, t); h.root.p = A3(HSP, [-1.1, Math.abs(Math.sin(t * 18)) * .2, .6]); } } }
  // L3: ten more heads, turbo
  if (i === 3) { let n = 3; for (let k = 0; k < 10; k++) if (t > stkT(k) - .22) n = 4 + k; setSM(HS, HSP, DH.slice(0, n), t, { top: 2 }); const c = stackC(DH);
    for (let k = 0; k < 10; k++) { const tl = stkT(k), u = clamp((t - (tl - .22)) / .22); if (u > 0 && u < 1) { const b = HS.balls[3 + k]; const a = wp(h.body, [0, 2.9, 0]); const e = A3(HSP, [0, c[3 + k], 0]); const w = [lerp(a[0], e[0], u), lerp(a[1], e[1], u) + Math.sin(u * Math.PI) * 1.2, lerp(a[2], e[2], u)]; b.p = sub(A3(w, [0, -.25, 0]), HSP); } }
    h.root.p = A3(HSP, [-1.1, 0, .9]); h.root.r = [0, .4, 0]; face = 'grin'; setSM(NS, NSP, DN, t);
    if (t > T_STK0 - .3 && t < T_STK1) { const a = Math.sin(t * 40); pose_(h, { sL: [-2.6 + a * .6, 0, .3], sR: [-2.6 - a * .6, 0, -.3], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.wob = .6; h.root.p = A3(h.root.p, [0, Math.abs(Math.sin(t * 20)) * .15, 0]); face = Math.sin(t * 15) > 0 ? 'grin' : 'squint'; }
    else if (t >= T_STK1) { proud(h); lookUp(h, .8); face = 'grinup'; } setFace(NB, t > stkT(4) ? 'wideup' : 'squint'); if (t > stkT(4)) lookUp(NB, .8);
    if (t > T_STK1) { const u = clamp((t - T_STK1) / .15); HS.face.p = lerp3(HS.balls[2]._c, HS.balls[12]._c, u); const s = lerp(.6, .5, u); HS.face.s = [s, s, s]; } }
  if (i >= 4 && i <= 9) setSM(HS, HSP, DH, t);
  if (i >= 10 && i <= 11) setSM(HS, HSP, DH.slice(0, 12), t, { top: -1 });
  // L4: the neighbor got a ladder
  const LB = [6.1, 0, -5.3];
  if (i >= 4 && i <= 13) setSM(NS, NSP, DN, t);
  if (i === 4) { h.root.p = A3(HSP, [-1.1, 0, .9]); h.root.r = [0, .4, 0]; proud(h); face = 'grin'; LAD.visible = true; const up = eback(clamp((t - P[4] - .05) / .3)); LAD.p = LB.slice(); LAD.s = [1, Math.max(.01, up), 1]; LAD.r = [Math.sin(t * 5) * .03, 0, Math.sin(t * 3.3) * .03];
    NB.root.visible = true; const u = clamp((t - P[4] - .35) / (pend(4) - P[4] - .35)); NB.root.p = [LB[0], u * 5.6, LB[2] + .35]; NB.root.r = [0, Math.PI, 0]; if (u < 1) climb(NB, t); else pose_(NB, { sL: [-2.6, 0, .2], sR: [-2.8, 0, -.4] }); setFace(NB, 'squint'); }
  // L5: falls off, into his own window
  if (i === 5) { h.root.p = A3(HSP, [-1.1, 0, .9]); h.root.r = [0, .4, 0]; LAD.visible = true; LAD.p = LB.slice(); NB.root.visible = true; proud(h);
    const tip = clamp((t - T_TIP) / .55); const ang = tip * tip * .95; LAD.r = [-ang + Math.sin(t * 9) * .05 * (1 - tip), 0, Math.sin(t * 7) * .06 * (1 - tip)];
    if (t < T_TIP + .3) { NB.root.p = A3(LB, [0, 5.6 * Math.cos(ang), .35 - 5.6 * Math.sin(ang)]); NB.root.r = [-ang, Math.PI, 0]; pose_(NB, { sL: [-2.8, 0, .8 + Math.sin(t * 25) * .5], sR: [-2.8, 0, -.8 - Math.sin(t * 25) * .5] }); NB.wob = .6; setFace(NB, t > T_TIP ? 'scream' : 'worry'); face = t > T_TIP ? 'wideup' : 'grinup'; lookUp(h, .7); }
    else if (t < T_WIN) { const u = clamp((t - T_TIP - .3) / (T_WIN - T_TIP - .3)); const a = A3(LB, [0, 5.6 * Math.cos(ang), .35 - 5.6 * Math.sin(ang)]); NB.root.p = [lerp(a[0], WINP[0], u), lerp(a[1], WINP[1], u) + Math.sin(u * Math.PI) * 1.5, lerp(a[2], WINP[2], u)]; NB.root.r = [u * 5, Math.PI - u * 1.2, u * 2]; pose_(NB, { sL: [-2.9, 0, .8], sR: [-2.9, 0, -.8] }); NB.lL.r = [-1.0, 0, 0]; NB.lR.r = [.6, 0, 0]; NB.wob = .6; setFace(NB, 'scream'); face = 'wide'; }
    else { brokenWin(); nbInWindow(t); burst(T_WIN, t, [9.6, 2.3, -6.6], [.85, .95, 1], 0, 16, 1.0, 1.4); const d = t - T_WIN; SHARD.forEach((s, k) => { if (d < 1) { s.visible = true; s.p = [9.6 + (hsh(k, 1) - .5) * (1 + d * 3), 2.3 + (hsh(k, 2) - .5) * .8 + d * 1.5 - d * d * 4, -6.8 + d * hsh(k, 4) * 2]; s.r = [d * 9, d * 7, d * 5]; } }); face = Math.sin(t * 3) > .3 ? 'closed' : 'grin'; pose_(h, { sL: [-1.4, 0, .3], eL: [-1.8, 0, 0] }); } }
  if (i >= 6 && i <= 13) { brokenWin(); LAD.visible = true; LAD.p = LB.slice(); LAD.r = [-.95, 0, 0]; if (i <= 12) nbInWindow(t, .6); }
  // L6: a cop came running (jumps through the gate into the yard)
  if (i === 6) { h.root.p = A3(HSP, [-1.1, 0, .9]); h.root.r = [0, .1, 0]; proud(h); face = 'grin'; cop.root.visible = true; DON.visible = true; const ta = T_COP - .5;
    if (t < ta) { const u = clamp((t - P[6]) / (ta - P[6])); cop.root.p = [lerp(-24, -1.4, u), 0, -1.0]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p, 8, 16); }
    else if (t < T_COP) { const u = (t - ta) / .5; cop.root.p = [lerp(-1.4, CP[0], u), Math.sin(u * Math.PI) * 1.4, lerp(-1.0, CP[2], u)]; cop.root.r = [0, Math.PI, 0]; pose_(cop, { sL: [-2.8, 0, .5], sR: [-2.8, 0, -.5] }); cop.lL.r = [-1.0, 0, 0]; cop.lR.r = [.5, 0, 0]; setFace(cop, 'wide'); }
    else { const d = t - T_COP; cop.root.p = CP.slice(); cop.root.r = [-.25 * Math.exp(-d * 6) * Math.cos(d * 20), .35, 0]; lookUp(cop, 1); setFace(cop, 'wideup'); pose_(cop, { sR: [-1.3, 0, -.2], eR: [-1.0, 0, 0] }); burst(T_COP, t, CP, [1, 1, 1], 0, 8, .8, .5); } }
  // L7-L8: the giant snowball rolls over the cop
  if (i >= 7 && i <= 8) { const g = setBig(t); const hx = g.x - g.r - .45; h.root.p = [hx, 0, BZ + .2]; h.root.r = [0, Math.PI / 2, 0]; runPose(h, t, 22); pose_(h, { sL: [-1.6, 0, .2], sR: [-1.6, 0, -.2], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.r = [.6, 0, 0]; face = 'squint'; burst(Math.floor(t * 4) / 4, t, [g.x - g.r * .7, .1, BZ + .6], [1, 1, 1], 0, 6, .5, .6);
    cop.root.visible = true;
    if (t < T_OVER) { cop.root.p = CP.slice(); cop.root.r = [0, i === 8 ? -.9 : .35, 0]; DON.visible = true; if (i === 8) { setFace(cop, 'scream'); pose_(cop, { sL: [-2.8, 0, .7], sR: [-2.8, 0, -.7] }); cop.wob = .6; cop.root.p = A3(CP, [n1(t * 40) * .05, 0, 0]); } else { lookUp(cop, 1); setFace(cop, 'wideup'); pose_(cop, { sR: [-1.3, 0, -.2], eR: [-1.0, 0, 0] }); } }
    else { flatCop(g); if (t < T_OVER + .5) burst(T_OVER, t, [CP[0], 1, BZ + 1], [1, 1, 1], 6, 16, 1.2, 1.2); } }
  // L9: too heavy to lift
  if (i === 9) { const g = setBig(t); flatCop(g); const tl = P[9] + .3; const hp = [g.x - g.r - .05, 0, BZ + .75]; h.root.p = hp; h.root.r = [0, .75, 0]; const s = Math.sin(t * 45);
    if (t > tl) { pose_(h, { sL: [-1.3, 0, .1], sR: [-1.0, 0, -.5], eL: [-.4, 0, 0], eR: [-.2, 0, 0] }); h.body.p = [0, -.35 + s * .03, 0]; h.lL.r = [-.6, 0, -.3]; h.lR.r = [-.6, 0, .3]; h.lL.k = h.lR.k = 1.0; h.body.r = [.2, 0, 0]; face = t > WD.fucking2 - .1 ? (s > 0 ? 'scream' : 'squint') : 'squint'; h.root.p = A3(hp, [s * .03, 0, 0]);
      const lift = t > WD.fucking2 - .1 ? Math.max(0, Math.sin((t - WD.fucking2) * 9)) * .12 * Math.exp(-(t - WD.fucking2) * 1.5) : 0; BIGP.p = A3(BIGP.p, [0, lift, 0]); cop.root.p = A3(cop.root.p, [0, lift, 0]); } else { proud(h); face = 'grin'; } }
  // L10: climbs up and becomes the head
  if (i >= 10 && i <= 11) { const g = setBig(T_OVER + 2); flatCop(g); }
  if (i === 10) { const t1 = P[10] + .45, t2 = t1 + .5, t3 = T_TOP; const p0 = [BXF - 1.65, 0, BZ + .75], p1 = [BXF, 3.15, BZ]; const c12 = stackC(DH)[12];
    if (t < t1) { h.root.p = p0; h.root.r = [0, .75, 0]; kneel(h); face = 'squint'; }
    else if (t < t2) { const u = (t - t1) / (t2 - t1); h.root.p = [lerp(p0[0], p1[0], u), lerp(0, p1[1], u) + Math.sin(u * Math.PI) * 1.4, lerp(p0[2], p1[2], u)]; h.root.r = [0, .5, 0]; carry(h); h.lL.r = [-1.1, 0, 0]; h.lR.r = [.5, 0, 0]; face = 'grin'; }
    else if (t < t3) { const u = (t - t2) / (t3 - t2); h.root.p = [lerp(p1[0], HT[0], u), lerp(p1[1], HT[1], u) + Math.sin(u * Math.PI) * 2.2, lerp(p1[2], HT[2], u)]; h.root.r = [0, .5 - u * .5, u * 6.283]; carry(h); face = 'grin'; }
    else { const d = t - t3; h.root.p = A3(HT, [swayTop(t), 0, 0]); h.root.r = [0, 0, Math.sin(t * 2.6) * .05]; tpose(h, t); face = 'grin'; HNOSE.visible = d > .25; if (d < .5) burst(t3, t, A3(HT, [0, .2, 0]), [1, 1, 1], 0, 8, .5, 1); }
    const b = HS.balls[12]; b.visible = true; b.s = [.5, .5, .5];
    if (t < t3) { b.p = [0, c12 - .25, 0]; HS.face.visible = true; HS.face.p = [0, c12, 0]; HS.face.s = [.5, .5, .5]; }
    else { const d = t - t3; b.p = [d * 3.5, c12 - .25 + d * 2.5 - d * d * 4.9, d * 1.5]; HS.face.visible = true; HS.face.p = A3(b.p, [0, .25, 0]); HS.face.r = [d * 8, 0, d * 5]; if (b.p[1] < 0) { b.visible = false; HS.face.visible = false; } } }
  // L11: the sun came out
  if (i === 11) { h.root.p = A3(HT, [swayTop(t), 0, 0]); h.root.r = [0, 0, Math.sin(t * 2.6) * .05]; HNOSE.visible = true; const ts = WD.sun - .05;
    if (t < ts) { tpose(h, t); face = 'grin'; } else { pose_(h, { sR: [-2.3, 0, -1.0], eR: [-1.6, 0, 0], sL: [0, 0, 1.4] }); face = 'squint'; h.head.r = [-.2, 0, 0]; h.body.p = [0, Math.max(0, Math.sin((t - ts) * 10)) * .05, 0]; } }
  // L12: everything melted
  if (i === 12) { const m = clamp((t - T_MELT0) / (T_MELT1 - T_MELT0)); const mm = eio(m);
    setSM(HS, HSP, DH.slice(0, 12), t, { top: -1, melt: mm, wob: 1 - mm }); const g = setBig(T_OVER + 2); BIGP.s = [g.d * (1 + .5 * mm), g.d * Math.max(.03, 1 - .97 * mm), g.d * (1 + .5 * mm)]; BIGP.p = [g.x, g.r * Math.max(.03, 1 - .97 * mm), BZ];
    PUD1.visible = PUD2.visible = m > .2; PUD1.s = [2.6 * clamp(m * 1.3), .02, 2.6 * clamp(m * 1.3)]; PUD2.s = [4.6 * clamp(m * 1.3), .02, 3.6 * clamp(m * 1.3)]; SNOWG.p = [4, -.02 - .09 * mm, -5.0]; SNOWG.visible = mm < 1;
    const ty = (stackC(DH)[11] + .25) * Math.max(.03, 1 - .97 * mm) - .04; const land = m >= 1; h.root.p = [HSP[0] - .05, Math.max(0, ty), HSP[2]]; HNOSE.visible = m < .6; face = m > 0 ? (Math.sin(t * 22) > 0 ? 'scream' : 'wide') : 'squint'; pose_(h, { sL: [-2.7, 0, .7], sR: [-2.7, 0, -.7] }); h.wob = .5; h.body.r = [0, 0, Math.sin(t * 9) * .15 * (1 - m)];
    if (land) { face = 'dizzy'; sitPose(h); h.root.p = A3(HSP, [-.05, 0, .3]); pose_(h, { sL: [-.2, 0, .9], sR: [-.2, 0, -.9] }); h.hat.p = A3(HAT0, [.08, -.06, 0]); h.hat.r = [0, 0, -.8]; burst(T_MELT1, t, A3(HSP, [0, .2, .3]), [.75, .88, 1], 0, 10, 1.2, 1.6); }
    const tc = T_MELT0 + .55; if (t < tc) { flatCop(g, BIGP.p[1]); }
    else { cop.root.visible = true; const d = t - tc; const pu = Math.max(.14, eback(clamp(d / .25))); cop.root.s = [Math.max(.72, pu), Math.max(.72, pu), pu]; const run = clamp((d - .45) / .8); cop.root.p = [lerp(BXF, 22, run * run), 0, lerp(BZ + 1.8, -1.0, clamp(run * 4))]; cop.root.r = [0, run > 0 ? Math.PI / 2 : .2, 0]; if (run > 0) { wheelRun(cop, t, 80, .75); setFace(cop, 'scream'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); } else { setFace(cop, 'wide'); pose_(cop, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); } } }
  // L13: except the neighbor's snowman (he peeks out of the window, bandaged)
  if (i === 13) { SNOWG.visible = false; PUD1.visible = PUD2.visible = true; PUD1.s = [2.6, .02, 2.6]; PUD2.s = [4.6, .02, 3.6]; h.root.p = A3(HSP, [-.05, 0, .3]); h.root.r = [0, .6, 0]; sitPose(h); pose_(h, { sL: [-.2, 0, .9], sR: [-.2, 0, -.9] }); h.hat.p = A3(HAT0, [.08, -.06, 0]); h.hat.r = [0, 0, -.8]; face = t > WD.snowman13 ? 'squint' : 'dizzy'; h.head.r = [0, .4, 0];
    NB.root.visible = true; NB.root.p = [9.6, .45, -7.08]; NB.root.r = [0, 0, 0]; BAND.visible = true; setFace(NB, Math.sin(t * 6) > 0 ? 'grin' : 'closed'); pose_(NB, { sR: [-2.6, 0, -.3 + Math.sin(t * 14) * .3], eR: [-.3, 0, 0] }); }
  if (i >= 3 && i <= 13) { CONE.visible = true; CONE.p = wp(NS.face, [0, .38, 0]); }
  if (i === 14) face = intro(t - T_END);
  setFace(h, face); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
