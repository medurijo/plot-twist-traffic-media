// ===================== EP54 scene: THE SNOW GLOBE =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
R.mesh('mound', Geo.lathe([[.5, 0], [.46, .3], [.36, .62], [.2, .88], [1e-4, 1]], 22));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
// ---------- places ----------
const HP = [-0.8, 0, -1.0], GP = [0.5, 0, -0.4], CPS = [1.7, 0, -0.7], LANDC = [2.3, 0, -4.7], NBL = [9.5, 0, -4.7], NWIN = [9.6, 2.3, -6.75];
const S0E = [2.5, 3.6, 8.0], S0T = [-0.4, 1.7, -1.6]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- snow cover ----------
const SNM = o => Object.assign({ c: hex('#eef2f8'), out: 0, spec: .15, rim: .12, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, o || {});
const SNY = new Node('box', SNM(), [0, 0, -4.85], [90, .1, 4.5]); scene.add(SNY);
const SNS = new Node('box', SNM(), [0, 0, -0.3], [90, .1, 4.2]); scene.add(SNS);
const SNR = new Node('box', SNM(), [0, 0, 7], [90, .1, 10]); scene.add(SNR);
const SNF = new Node('box', SNM(), [0, 0, 22], [90, .1, 18]); scene.add(SNF);
let ROOFS = null, HOUSE0 = null; // HOUSES is defined later (upgrade.js) -> lazy
const roofs = () => ROOFS || (ROOFS = HOUSES.map(hn => { const r = hn.children[1]; return { n: r, c: r.mat.c.slice(), c2: (r.mat.c2 || r.mat.c).slice() }; }));
const MOUNDS = [LANDC, NBL].map(p => { const n = new Node('mound', SNM({ pat: 0 }), [p[0], -.05, p[2]], [2.0, 1.1, 2.0]); scene.add(n); return n; });
function snowCover(a) { const h = .02 + a * .26; SNY.visible = SNS.visible = SNR.visible = SNF.visible = a > .01;
  SNY.p = [0, -.06 + h / 2, -4.85]; SNY.s = [90, h, 4.5]; SNS.p = [0, h / 2 - .01, -.3]; SNS.s = [90, h, 4.2]; SNR.p = [0, -.02 + h * .3, 7]; SNR.s = [90, h * .6, 10]; SNF.p = [0, -.06 + h / 2, 22]; SNF.s = [90, h, 18];
  const w = [.95, .97, 1]; roofs().forEach(r => { r.n.mat.c = lerp3(r.c, w, clamp(a * 1.2) * .85); r.n.mat.c2 = lerp3(r.c2, [.86, .9, .96], clamp(a * 1.2) * .85); });
  MOUNDS.forEach(m => m.visible = a > .5); }
// ---------- falling snowflakes ----------
const FLK = []; for (let k = 0; k < 170; k++) { const n = BX('#ffffff', [0, 0, 0], [.07, .07, .07], null, { em: .55, out: 0, noShadow: 1, noRecv: 1 }); n.visible = false; scene.add(n); FLK.push(n); }
function flakes(t, amt, wind = 0, c = [1, 0, -1], dir = 1) { const n = Math.floor(clamp(amt / 2.5) * FLK.length); FLK.forEach((q, k) => { if (k >= n) { q.visible = false; return; } q.visible = true;
    const sp = .9 + hsh(k, 3) * .8 + wind * .6; const f = ((t * sp * .16 + hsh(k, 1)) % 1); const y = dir > 0 ? 9 - f * 9.5 : -.3 + f * 14;
    const x = c[0] + ((hsh(k, 2) - .5) * 22 + wind * f * 8 + Math.sin(t * 2 + k) * .3), z = c[2] + (hsh(k, 4) - .5) * 14; q.p = [x, y, z]; q.r = [t * 3 + k, t * 2 + k, 0]; const s = .06 + hsh(k, 5) * .05; q.s = [s, s, s]; }); }
// ---------- the snow globe ----------
const GLB = new Node(null, null, [0, 0, 0]);
GLB.add(new Node('cyl', { c: hex('#7a4a2e'), out: .01, spec: .3, rim: .1 }, [0, -.36, 0], [.46, .07, .46]));
GLB.add(new Node('cyl', { c: hex('#d8b040'), out: 0, spec: .6 }, [0, -.3, 0], [.4, .02, .4]));
const GIN = new Node(null, null, [0, 0, 0]); GLB.add(GIN);
GIN.add(new Node('cyl', { c: hex('#eef2f8'), out: 0, spec: .1 }, [0, -.27, 0], [.42, .02, .42]));
GIN.add(BX('#c98f7a', [-.03, -.18, -.02], [.17, .14, .12], null, { out: .004 })); GIN.add(BX('#8a4a3c', [-.03, -.09, -.02], [.14, .14, .12], [0, 0, .785], { out: .004 }));
GIN.add(BX('#f4f1e8', [-.05, -.075, -.02], [.13, .02, .13], [0, 0, .785], { out: 0 }));
GIN.add(BX('#ffe080', [.0, -.18, .045], [.04, .04, .01], null, { em: 1, out: 0 })); GIN.add(BX('#6b4a36', [-.07, -.2, .045], [.04, .08, .01], null, { out: 0 }));
for (let k = 0; k < 6; k++) GIN.add(BX('#f1ece0', [-.18 + k * .07, -.23, .12], [.015, .06, .015], null, { out: 0 }));
GIN.add(BX('#2a6a3a', [.13, -.2, -.02], [.06, .12, .06], null, { out: 0 }));
const GFL = []; for (let k = 0; k < 14; k++) { const n = BX('#ffffff', [0, 0, 0], [.025, .025, .025], null, { em: .8, out: 0, noShadow: 1 }); GIN.add(n); GFL.push(n); }
const GLASS = new Node('ball', { c: hex('#cfe6f4'), a: .28, out: .008, spec: 1.2, rim: .5, noShadow: 1 }, [0, -.3, 0], [.62, .62, .62]); GLB.add(GLASS);
const GLINT = BX('#ffffff', [-.1, .12, .2], [.07, .12, .01], [0, 0, .5], { em: 1, a: .55, out: 0, noShadow: 1 }); GLB.add(GLINT);
scene.add(GLB);
function globe(p, yaw, flip = 0, swirl = 0, t = 0) { GLB.visible = true; GLB.p = p; GLB.r = [flip * Math.PI, yaw, 0]; GLB.s = [1.5, 1.5, 1.5]; GFL.forEach((n, k) => { const a = t * (2 + swirl * 6) + k * 1.3; const r = .08 + .12 * hsh(k, 2);
    const yy = swirl > .05 ? -.05 + Math.sin(a * .7 + k) * .15 : -.26 + (k % 3) * .006; n.p = [Math.cos(a) * r * (swirl > .05 ? 1 : 1.4), yy, Math.sin(a) * r * .8]; }); }
const handsMid = (h, up = .2) => { const a = wp(h.armL.end), b = wp(h.armR.end); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + up, (a[2] + b[2]) / 2]; };
const SHARDS = []; for (let k = 0; k < 18; k++) { const n = BX('#cfe6f4', [0, 0, 0], [.12, .02, .09], null, { a: .6, spec: 1.2, out: 0, noShadow: 1 }); n.visible = false; scene.add(n); SHARDS.push(n); }
function shatter(t, t0, c) { const d = t - t0; if (d < 0 || d > 1.6) return; SHARDS.forEach((n, k) => { const a = hsh(k, 1) * 6.283, v = 1.2 + hsh(k, 2) * 2.2; n.visible = true; const dd = Math.min(d, .55);
    n.p = [c[0] + Math.cos(a) * v * dd, Math.max(.03, c[1] + (2.5 + hsh(k, 3) * 2) * dd - 9 * dd * dd), c[2] + Math.sin(a) * v * dd]; n.r = [dd * 8 * hsh(k, 4), a, dd * 6]; }); }
// ---------- tumbleweed ----------
const TW = new Node(null, null, [0, 0, 0]); for (let k = 0; k < 9; k++) TW.add(BX('#a8844e', [0, 0, 0], [.75, .05, .05], [hsh(k, 1) * 3, hsh(k, 2) * 3, hsh(k, 3) * 3], { out: .004 })); TW.add(new Node('ball', { c: hex('#9a7a48'), a: .5, out: 0 }, [0, -.3, 0], [.55, .55, .55])); scene.add(TW);
// ---------- neighbor's car at the curb ----------
const NCAR = car({ body: '#d8483c', stripe: '#f4f1e8' }); NCAR.l1.visible = NCAR.l2.visible = false; NCAR.root.p = [8.2, 0, 3.1]; NCAR.root.r = [0, Math.PI / 2, 0]; scene.add(NCAR.root);
// mailbox nodes (hop + fly)
const MBX = scene.children.filter(n => n.p && n.p[0] > 5.2 && n.p[0] < 6.1 && n.p[2] > -2.3 && n.p[2] < -1.5 && n.visible !== false).map(n => ({ n, p: n.p.slice(), r: (n.r || [0, 0, 0]).slice() }));
const mbx = (dy, rz = 0) => MBX.forEach(o => { o.n.p = [o.p[0] + Math.sin(rz) * (o.p[1] + dy) * .3, o.p[1] + dy, o.p[2]]; o.n.r = [o.r[0], o.r[1], o.r[2] + rz]; });
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const PEOPLE = [hero, cop, NB];
let NWI = null; const nwi = () => { if (NWI === null) { NWI = -1; WINS.forEach((w, j) => { const p = wp(w); if (Math.abs(p[0] - 9.6) < .3 && p[2] > -7.3 && p[2] < -6.5) NWI = j; }); } return NWI; };
// ---------- poses ----------
const holdG = (h, k = 1) => pose_(h, { sL: [-.75 * k, 0, -.34], eL: [-.55 * k, 0, 0], sR: [-.75 * k, 0, .34], eR: [-.55 * k, 0, 0] });
const sad = h => { pose_(h, { sL: [.05, 0, .12], sR: [.05, 0, -.12], eL: [-.1, 0, 0], eR: [-.1, 0, 0] }); h.body.r = [.18, 0, 0]; h.head.r = [.35, 0, 0]; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const crouch = (h, u) => { h.body.p = [0, -.55 * u, 0]; h.body.r = [.6 * u, 0, 0]; h.lL.r = [-1.0 * u, 0, -.1]; h.lR.r = [-1.0 * u, 0, .1]; h.lL.k = h.lR.k = 1.6 * u; };
const legsUp = (m, p, t, yaw = 0) => { m.root.visible = true; m.root.p = A3(p, [0, 2.05, 0]); m.root.r = [Math.PI, yaw, 0]; const a = t * 11; m.lL.r = [Math.sin(a) * .5, 0, -.25]; m.lR.r = [-Math.sin(a) * .5, 0, .25]; m.sL.r = [0, 0, .1]; m.sR.r = [0, 0, -.1]; m.wob = .4; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
// ---------- timing ----------
const T_SIGH = WD.again + .1, T_SEE = P[1] + .3, T_PICK = WD.found + .55, T_SHK1 = WD.shake + .05, T_SNOW = WD.fucking1 - .05, T_MORE = WD.more - .1, T_MAR = WD.fucking2 - .1;
const T_NBF = WD.fell6 - .15, T_NBL = WD.window + .15, T_SLIP = WD.stop - .25, T_FLIP = WD.upside - .1, T_UP = WD.fell9 - .15, T_BACK = WD.back - .3, T_DOWN = P[10] + .9, T_SLIPG = WD.slipped - .05, T_SMASH = P[13] + .12, T_GONE = WD.snow13 + .05;
const snowA = t => { const i = ph(t); if (i < 3) return 0; if (i === 3) return t < T_SNOW ? 0 : .18 * clamp((t - T_SNOW) / (pend(3) - T_SNOW)); if (i === 4) return lerp(.18, .6, clamp((t - T_MORE) / (pend(4) - T_MORE)));
  if (i === 5) return lerp(.6, 1, clamp((t - T_MAR) / 1.0)); if (i === 13) return t < T_GONE ? 1 : 0; return 1; };
const flakeA = t => { const i = ph(t); if (i < 3) return 0; if (i === 3) return t < T_SNOW ? 0 : 1.2; if (i === 4) return 1.6; if (i === 5) return t > T_MAR ? 2.5 : 1.8; if (i === 6) return 2.5; if (i === 7) return 1.6; if (i === 13) return t < T_GONE ? .8 : 0; return 1.0; };
const shakeA = t => { const i = ph(t); if (i === 2) { const d = t - T_SHK1; return d > 0 && d < .5 ? .35 * (1 - d / .5) : 0; } if (i === 4) return t > T_MORE ? .3 : 0; if (i === 5) return t > T_MAR ? 1 : .35; if (i === 6) return 1; if (i === 7) return Math.max(.15, 1 - (t - P[7]) / 1.0); return 0; };
const upY = d => d <= 0 ? 0 : d * d * 7 + d * 2.5; const HMAX = upY(P[10] - T_UP);
const fallY = t => { const u = clamp((t - P[10]) / (T_DOWN - P[10])); return HMAX * (1 - u * u); };
// ---------- shaking houses ----------
function wobble(t, a) { if (!HOUSE0) HOUSE0 = HOUSES.map(h => ({ p: h.p.slice(), r: (h.r || [0, 0, 0]).slice() }));
  HOUSES.forEach((h, k) => { h.r = [HOUSE0[k].r[0], HOUSE0[k].r[1], Math.sin(t * 23 + k * 1.7) * .035 * a]; h.p = [HOUSE0[k].p[0] + Math.sin(t * 31 + k) * .06 * a, HOUSE0[k].p[1] + Math.abs(Math.sin(t * 19 + k)) * .12 * a, HOUSE0[k].p[2]]; }); }
// ---------- loop intro: sad hero on the green sidewalk, a tumbleweed rolls past ----------
function intro(t) { const h = hero; h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .15, 0]; sad(h); h.body.r = [.18 + Math.sin(t * 1.5) * .03, 0, 0];
  const u = (t + 1.3) / 5.2; TW.visible = true; TW.p = [lerp(-9, 9, u), .32 + Math.abs(Math.sin(t * 5)) * .35, 0.5]; TW.r = [0, 0, -t * 6];
  if (t > T_SIGH && t < T_SIGH + .6) { h.body.r = [.3, 0, 0]; }
  return t > T_SIGH ? 'half' : 'worry'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; GLB.visible = false; TW.visible = false; SHARDS.forEach(n => n.visible = false);
  NCAR.root.p = [8.2, 0, 3.1]; NCAR.root.r = [0, Math.PI / 2, 0]; mbx(0, 0); if (cop.cap) cop.cap.visible = true; GLASS.visible = true; GLINT.visible = true; GIN.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const holdGlobe = (h, t, flip = 0, swirl = 0, up = .36) => late.push(() => globe(handsMid(h, up), h.root.r[1], flip, swirl, t));
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  const sa = snowA(t); snowCover(sa); const fa = flakeA(t); const sk = shakeA(t); wobble(t, sk); const fc = [1, 0, -1];
  if (i >= 3 && i !== 9) flakes(t, fa, i >= 5 && i <= 6 ? 3 : 0, fc, 1); else if (i === 9) flakes(t, t > T_UP ? 1.4 : 1, 0, fc, t > T_UP ? -1 : 1); else FLK.forEach(q => q.visible = false);
  if (sk > 0) { mbx(Math.abs(Math.sin(t * 17)) * .25 * sk, Math.sin(t * 13) * .15 * sk); NCAR.root.p = [8.2, Math.abs(Math.sin(t * 15)) * .2 * sk, 3.1]; NCAR.root.r = [Math.sin(t * 11) * .05 * sk, Math.PI / 2, Math.sin(t * 13) * .04 * sk]; }
  if (i >= 7 && i <= 13 && !(i === 9 && t > T_UP) && !(i === 10 && t < T_DOWN)) legsUp(NB, NBL, t, -.4);
  if (i >= 11 || (i === 10 && t >= T_DOWN)) legsUp(cop, LANDC, t + 1.3, .3);
  if (i >= 6 && nwi() >= 0) { WINS[NWI].mat.em = 0; WINS[NWI].mat.c = [.12, .1, .14]; }
  if (i === 0) face = intro(t);
  // L1: a snow globe sparkles on the sidewalk; he walks over, crouches, picks it up and stares into it
  const HPG = A3(GP, [-.75, 0, -.2]);
  if (i === 1) { const st = HP, hp = HPG; const yaw = yawOf(hp, [GP[0], 0, GP[2] + .4]);
    if (t < T_SEE + .3) { h.root.p = st.slice(); h.root.r = [0, yawCam(st) + .15, 0]; sad(h); face = t > T_SEE ? 'wide' : 'half'; globe(A3(GP, [0, .55, 0]), .4, 0, 0, t); }
    else if (t < T_PICK - .35) { const u = clamp((t - T_SEE - .3) / .45); h.root.p = lerp3(st, hp, u); h.root.r = [0, yaw, 0]; walkPose(h, t, 9, .8); face = 'wide'; globe(A3(GP, [0, .55, 0]), .4, 0, 0, t); }
    else if (t < T_PICK + .25) { const u = Math.sin(clamp((t - T_PICK + .35) / .6) * Math.PI); h.root.p = hp; h.root.r = [0, yaw, 0]; crouch(h, u); holdG(h, .6 + .4 * u); face = 'grin';
      if (t < T_PICK) globe(A3(GP, [0, .55, 0]), .4, 0, 0, t); else holdGlobe(h, t, 0, 0, .34); }
    else { h.root.p = hp; h.root.r = [0, lerp(yaw, yawOf(hp, [1.6, 2.6, 3.8]), clamp((t - T_PICK - .25) / .3)), 0]; holdG(h); h.head.r = [.12, 0, 0]; holdGlobe(h, t); face = t > WD.own ? 'wide' : 'grin'; } }
  // L2: one tiny shake: the globe jiggles, the tiny snow swirls, the street trembles a bit
  if (i === 2) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [2.6, 2.8, 4.6]), 0]; holdG(h); const d = t - T_SHK1; const sh = d > 0 && d < .35 ? Math.sin(d * 60) * .25 : 0; h.sL.r[0] += sh; h.sR.r[0] += sh; holdGlobe(h, t, 0, d > 0 ? 1 : 0);
    face = d > .4 ? 'squint' : 'grin'; h.head.r = [.1, 0, 0]; if (d > .5) { h.head.r = [-.3, .3, 0]; face = 'up'; } }
  // L3: it starts FUCKING snowing: he looks up, then jumps for joy, still holding the globe up
  if (i === 3) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [3.2, 2.2, 8.5]), 0];
    if (t < T_SNOW + .3) { holdG(h); holdGlobe(h, t, 0, .6); h.head.r = [-.45, 0, 0]; face = t > T_SNOW ? 'wideup' : 'up'; }
    else { pose_(h, { sL: [-2.3, 0, 1.1], sR: [-2.4, 0, -1.0], eL: [-.3, 0, 0], eR: [-.2, 0, 0] }); h.root.p = A3(HPG, [0, Math.abs(Math.sin((t - T_SNOW) * 9)) * .6, 0]); h.wob = .45; face = 'grinup';
      late.push(() => globe(A3(wp(h.armR.end), [0, .55, 0]), h.root.r[1], 0, .8, t)); } }
  // L4: a little more snow: shakes it again, the lawns + roofs go white
  if (i === 4) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [-3.5, 3.4, 7.0]) + .2, 0]; holdG(h); const s = t > T_MORE ? Math.sin(t * 30) * .3 : 0; h.sL.r[0] += s; h.sR.r[0] += s; h.body.p = [0, Math.abs(s) * .2, 0]; holdGlobe(h, t, 0, 1); face = 'grin'; }
  // L5: shakes it like a FUCKING maraca: arms blur, the whole world shakes, blizzard
  if (i === 5) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [3.0, 3.0, 6.5]), 0]; const m = t > T_MAR; const a = t * (m ? 44 : 26); pose_(h, { sL: [-1.0 + Math.sin(a) * (m ? .7 : .3), 0, -.34], sR: [-1.0 + Math.sin(a) * (m ? .7 : .3), 0, .34], eL: [-.6, 0, 0], eR: [-.6, 0, 0] });
    h.body.p = [0, Math.abs(Math.sin(a)) * (m ? .35 : .12), 0]; h.body.r = [0, Math.sin(a * .5) * .2, Math.sin(a * .7) * .1]; h.wob = m ? .6 : .3; holdGlobe(h, t, 0, 1.5); face = m ? (Math.sin(t * 8) > 0 ? 'scream' : 'grin') : 'grin';
    if (m) hero.hat.p = [HAT0[0], HAT0[1] + Math.abs(Math.sin(a)) * .25, HAT0[2]]; }
  // L6: the whole street shakes; the neighbor tumbles out of his window head-first into a snow mound
  const shaker = (t, amp = 1) => { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [2.6, 3.0, 6.5]), 0]; const a = t * 44; pose_(h, { sL: [-1.0 + Math.sin(a) * .7 * amp, 0, -.34], sR: [-1.0 + Math.sin(a) * .7 * amp, 0, .34], eL: [-.6, 0, 0], eR: [-.6, 0, 0] });
    h.body.p = [0, Math.abs(Math.sin(a)) * .35 * amp, 0]; h.wob = .6 * amp; holdGlobe(h, t, 0, 1.5 * amp); return Math.sin(t * 8) > 0 ? 'scream' : 'grin'; };
  if (i === 6) { face = shaker(t);
    if (t > T_NBF) { NB.root.visible = true; const u = clamp((t - T_NBF) / (T_NBL - T_NBF)); if (u < 1) { NB.root.p = arc(NWIN, A3(NBL, [0, 2.05, 0]), eio(u), 1.4); NB.root.r = [Math.PI * eio(u) + (1 - u) * .3, -.4, 0]; panic(NB, t); setFace(NB, 'scream'); }
      else { legsUp(NB, NBL, t, -.4); burst(T_NBL, t, A3(NBL, [0, 1.0, 0]), [.95, .96, 1], 0, 12, 1.6, 1.4); } }
    else { NB.root.visible = t > WD.neighbor - .2; NB.root.p = A3(NWIN, [0, -1.0, -.25]); NB.root.r = [0, 0, 0]; panic(NB, t); setFace(NB, 'scream'); } }
  // L7: the cop sprints in along the sidewalk, slips on the snow, slides in on his back, pops up: STOP!
  if (i === 7) { face = shaker(t, Math.max(.25, 1 - (t - P[7]) / 1.0)); const a0 = [15, 0, -0.3];
    cop.root.visible = true;
    if (t < T_SLIP) { const u = clamp((t - P[7]) / (T_SLIP - P[7])); const p = zipTo(cop, a0, [4.2, 0, -0.5], u, 85); late.push(() => stream(t, A3(p, [.6, 1.3, 0]), [1, 0, 0], 4, 0, 16, .8, 2.5, .5)); setFace(cop, 'squint'); }
    else { const d = t - T_SLIP; const u = clamp(d / .5); const p = lerp3([4.2, 0, -0.5], CPS, eout(u)); if (d < .7) { cop.root.p = A3(p, [0, .25 + Math.sin(clamp(d / .3) * Math.PI) * .6, 0]); cop.root.r = [-Math.PI / 2 * clamp(d / .2), -Math.PI / 2, 0]; panic(cop, t); setFace(cop, 'scream'); burst(T_SLIP, t, A3(p, [0, .2, 0]), [.95, .96, 1], 0, 8, 1.2, 1.0); }
      else { cop.root.p = CPS.slice(); cop.root.r = [0, yawOf(CPS, HPG) + .5, 0]; pose_(cop, { sR: [-1.7, 0, -.1], eR: [0, 0, 0], sL: [-.3, 0, .5] }); setFace(cop, 'talksq'); cop.body.p = [0, Math.abs(Math.sin(t * 9)) * .08, 0]; } } }
  // L8: so he turns it upside down (smirks at the cop); the cop keeps yelling
  if (i === 8) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [0.6, 2.8, 5.2]) + .2, 0]; holdG(h); const fl = clamp((t - T_FLIP) / .45); holdGlobe(h, t, eio(fl), .4); face = fl > 0 ? 'grin' : 'half'; h.head.r = [0, -.25 * fl, 0];
    cop.root.visible = true; cop.root.p = CPS.slice(); cop.root.r = [0, yawOf(CPS, HPG) + .5, 0]; pose_(cop, { sR: [-1.7, 0, -.1], eR: [0, 0, 0], sL: [-.3, 0, .5] }); setFace(cop, fl > .6 ? 'wide' : 'talksq'); }
  // L9: everybody falls into the FUCKING sky: cop, neighbor, car, mailbox, tumbleweed, his hat. He just stands there holding it.
  if (i === 9) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [2.0, 1.0, 8.5]), 0]; holdG(h); holdGlobe(h, t, 1, .3); const d = t - T_UP; face = d > 0 ? 'wideup' : 'grin'; if (d > 0) h.head.r = [-.5, 0, 0];
    cop.root.visible = true; if (d <= 0) { cop.root.p = CPS.slice(); cop.root.r = [0, yawOf(CPS, HPG) + .5, 0]; setFace(cop, 'wide'); pose_(cop, { sR: [-1.7, 0, -.1] }); }
    else { cop.root.p = A3(CPS, [Math.sin(d * 3) * .5, upY(d), 0]); cop.root.r = [d * 3, 0, d * 2]; panic(cop, t); setFace(cop, 'scream'); hero.hat.p = [HAT0[0], HAT0[1] + upY(d * 1.1), HAT0[2]]; hero.hat.r = [0, d * 6, -.32];
      NB.root.visible = true; NB.root.p = A3(NBL, [0, 2.05 + upY(d * .95), 0]); NB.root.r = [Math.PI + d * 2, -.4, 0]; panic(NB, t); setFace(NB, 'scream');
      NCAR.root.p = [8.2, upY(d * .85), 3.1]; NCAR.root.r = [d * .8, Math.PI / 2, d * .5]; mbx(upY(d * .9), d * 2);
      TW.visible = true; TW.p = [-2.5, .3 + upY(d), 1.0]; TW.r = [0, 0, d * 5]; } }
  // L10: he turns it back: everything rains down; the cop lands head-first in his lawn, the hat lands back on his head
  if (i === 10) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [3.0, 4.0, 9.0]), 0]; holdG(h); const fl = 1 - clamp((t - T_BACK) / .35); holdGlobe(h, t, eio(fl), .3); const y = fallY(t); const u = clamp((t - P[10]) / (T_DOWN - P[10]));
    face = t < T_DOWN ? 'wideup' : 'grin'; if (t < T_DOWN) h.head.r = [-.5, 0, 0];
    if (t < T_DOWN) { cop.root.visible = true; cop.root.p = A3(lerp3(CPS, LANDC, u), [0, y + 2.05 * u, 0]); cop.root.r = [Math.PI * u, .3, 0]; panic(cop, t); setFace(cop, 'scream');
      NB.root.visible = true; NB.root.p = A3(NBL, [0, 2.05 + y, 0]); NB.root.r = [Math.PI, -.4, 0]; panic(NB, t); setFace(NB, 'scream'); hero.hat.p = [HAT0[0], HAT0[1] + y * .7, HAT0[2]]; hero.hat.r = [0, u * 9, -.32];
      NCAR.root.p = [8.2, y * .85, 3.1]; NCAR.root.r = [(1 - u) * .8, Math.PI / 2, (1 - u) * .5]; mbx(y * .9, (1 - u) * 2); }
    else { const d = t - T_DOWN; burst(T_DOWN, t, A3(LANDC, [0, 1.0, 0]), [.95, .96, 1], 0, 16, 2.0, 1.4); if (d < .25) NCAR.root.p = [8.2, .15 * Math.sin(d / .25 * Math.PI), 3.1]; } }
  // L11: perfect white Christmas: calm, he hugs the globe, legs sticking out of two mounds
  if (i === 11) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [4.0, 6.0, 11.5]), 0]; holdG(h, .8); h.body.r = [0, 0, Math.sin(t * 2) * .05]; holdGlobe(h, t, 0, .2, .36); face = t > WD.white ? 'grin' : 'closed'; }
  // L12: the globe slips (slow motion), he lunges
  if (i === 12) { h.root.p = HPG; h.root.r = [0, yawOf(HPG, [2.2, 2.6, 4.8]), 0];
    if (t < T_SLIPG) { holdG(h, .8); holdGlobe(h, t, 0, .2, .36); face = 'grin'; }
    else { const d = t - T_SLIPG; const lu = clamp(d / .4); pose_(h, { sL: [-1.4 - lu * .6, 0, .9], sR: [-1.4 - lu * .6, 0, -.9], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.body.r = [.4 * lu, 0, 0]; face = 'scream';
      const gy = Math.max(.6, 2.1 - d * d * 1.4 - d * .3); const yw = h.root.r[1]; const gp = A3(HPG, [Math.sin(yw) * .55, 0, Math.cos(yw) * .55]); globe([gp[0], gy, gp[2]], yw, d * .4, .5, t); } }
  // L13: SMASH: glass shards, splash -> all the snow is gone at once; cop legs sticking out of the green lawn
  if (i === 13) { const yw = yawOf(HPG, [2.6, 3.4, 7.0]); const gp = A3(HPG, [Math.sin(yw) * .55, 0, Math.cos(yw) * .55]); h.root.p = HPG; h.root.r = [0, yw, 0];
    if (t < T_SMASH) { globe(A3(gp, [0, .6 + (T_SMASH - t) * 2, 0]), yw, .2, .5, t); face = 'scream'; pose_(h, { sL: [-2.0, 0, .9], sR: [-2.0, 0, -.9] }); h.body.r = [.4, 0, 0]; }
    else { shatter(t, T_SMASH, A3(gp, [0, .1, 0])); burst(T_SMASH, t, A3(gp, [0, .2, 0]), [.75, .88, 1], 0, 12, 1.4, 1.2); kneel(h); pose_(h, { sL: [-.6, 0, .4], sR: [-.6, 0, -.4], eL: [-.8, 0, 0], eR: [-.8, 0, 0] }); h.head.r = [.5, 0, 0]; face = t > T_GONE ? 'half' : 'wide';
      globe(A3(gp, [0, .12, 0]), yw + .4, .45, 0, t); GLASS.visible = false; GLINT.visible = false; if (t < T_GONE) GIN.visible = true; } }
  setFace(h, face); }
