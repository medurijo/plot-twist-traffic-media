// ===================== EP46 scene: THE WRAPPING PAPER =====================
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5]; }), 24));
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- gift paper ----------
texC('gift', 256, 256, (x, w, h) => { x.fillStyle = '#d8302c'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.08)'; for (let k = -8; k < 16; k++) { x.save(); x.translate(k * 32, 0); x.rotate(.5); x.fillRect(0, -50, 12, 400); x.restore(); }
  for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) { const cx = c * 44 + (r % 2) * 22 + 10, cy = r * 44 + 18; x.fillStyle = (r + c) % 3 ? '#ffe9a8' : '#f4f1e8'; x.beginPath(); for (let j = 0; j < 10; j++) { const rr = j % 2 ? 4 : 10, a = j * Math.PI / 5 - Math.PI / 2; x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } x.closePath(); x.fill(); } });
const GOLD = '#ffcf3a', FLAT = [-Math.PI / 2, 0, 0];
function mkGift() { const g = { root: new Node(), bow: new Node(), fl: new Node(), fh: new Node() }; const r = g.root; scene.add(r);
  r.add(B('#c62a26', [0, .5, 0], [1, 1, 1], { out: .006 }));
  const q = (p, rr) => r.add(new Node('quad', { c: [1, 1, 1], tex: 'gift', spec: .1, rim: .05, out: 0 }, p, [1, 1, 1], rr));
  q([0, .5, .503], [0, 0, 0]); q([0, .5, -.503], [0, Math.PI, 0]); q([.503, .5, 0], [0, Math.PI / 2, 0]); q([-.503, .5, 0], [0, -Math.PI / 2, 0]); q([0, 1.003, 0], FLAT);
  r.add(B(GOLD, [0, .5, 0], [1.012, 1.012, .13], { out: 0, spec: .5 })); r.add(B(GOLD, [0, .5, 0], [.13, 1.012, 1.012], { out: 0, spec: .5 }));
  const b = g.bow; scene.add(b); b.add(B(GOLD, [-.2, .14, 0], [.38, .22, .12], { spec: .5 }, [0, 0, .55])); b.add(B(GOLD, [.2, .14, 0], [.38, .22, .12], { spec: .5 }, [0, 0, -.55])); b.add(B(GOLD, [0, .07, 0], [.15, .15, .15], { spec: .5 }));
  b.add(B(GOLD, [-.1, .02, .12], [.07, .03, .3], { out: 0 }, [0, .5, 0])); b.add(B(GOLD, [.1, .02, .12], [.07, .03, .3], { out: 0 }, [0, -.5, 0]));
  scene.add(g.fl); g.fl.add(g.fh); g.fh.add(new Node('box', { c: hex('#d8302c'), out: .006 }, [0, 0, .5], [.72, .02, .72], [0, Math.PI / 4, 0])); g.fh.add(new Node('quad', { c: [1, 1, 1], tex: 'gift', out: 0, spec: 0, rim: 0 }, [0, .012, .5], [.7, .7, 1], [-Math.PI / 2, 0, Math.PI / 4]));
  return g; }
function hideGift(g) { g.root.visible = g.bow.visible = g.fl.visible = false; }
// p = bottom centre, sz = [w,h,d], prog = wrap height 0..1, bow 0..1 (scale), pop = flap angle, cs = corner signs [sx, sz]
function setGift(g, p, sz, yaw, prog, bow = 1, pop = 0, cs = [1, 1], bowP = null, bowS = 1) { if (prog <= 0) { hideGift(g); return; } const [w, h, d] = sz; g.root.visible = true; g.root.p = p.slice(); g.root.r = [0, yaw, 0]; g.root.s = [w, Math.max(.001, h * prog), d];
  g.bow.visible = bow > .01; const bs = bowS * bow; g.bow.p = bowP || A3(p, [0, h * prog, 0]); g.bow.r = [0, yaw, 0]; g.bow.s = [bs, bs, bs];
  g.fl.visible = pop > .01; if (pop > .01) { const lx = cs[0] * w / 2, lz = cs[1] * d / 2; const c = Math.cos(yaw), s = Math.sin(yaw); const cp = [p[0] + lx * c + lz * s, p[1] + h * prog + .01, p[2] - lx * s + lz * c]; g.fl.p = cp; g.fl.r = [0, Math.atan2(cp[0] - p[0], cp[2] - p[2]), 0]; const fs = Math.min(w, d) * .5; g.fl.s = [fs, fs, fs]; g.fh.r = [-pop, 0, 0]; } }
const GT = mkGift(), G2 = mkGift(), GC = mkGift(), GK = mkGift(), GH = mkGift(), GM = mkGift(); const GIFTS = [GT, G2, GC, GK, GH, GM];
// ---------- props ----------
const TBP = [2.3, 0, -4.2], TBH = [2.3, 0, -5.05], TY = .95;
const TABLE = new Node(); TABLE.p = TBP.slice(); scene.add(TABLE); TABLE.add(B('#8a5a3a', [0, TY - .04, 0], [1.5, .08, .95])); for (const [x, z] of [[-.65, -.38], [.65, -.38], [-.65, .38], [.65, .38]]) TABLE.add(B('#6b4a36', [x, TY / 2 - .04, z], [.08, TY - .08, .08]));
TABLE.add(new Node('cyl', { c: hex('#d8302c'), out: .008 }, [-.45, TY + .09, .15], [.18, .38, .18], [0, 0, Math.PI / 2])); TABLE.add(B('#e8e4d8', [.5, TY + .04, .2], [.12, .08, .12])); TABLE.add(B('#c9965a', [.45, TY + .01, -.15], [.5, .02, .4], { out: 0 }, [0, .3, 0]));
const TINY = B('#c9965a', [0, 0, 0], [.4, .32, .4]); scene.add(TINY); const TINYP = A3(TBP, [.05, TY, 0]);
const BX2 = new Node(); scene.add(BX2); BX2.add(B('#c9965a', [0, .48, 0], [1.0, .95, 1.0])); BX2.add(B('#b07e46', [0, .955, 0], [1.02, .03, .22], { out: 0 }));
const G2P = [3.85, 0, -3.85], G2S = [1.0, .95, 1.0];
const HCAR = car({ body: '#3f7ad0', stripe: '#f4f1e8' }); scene.add(HCAR.root); const CARP = [6.2, 0, 3.3]; HCAR.root.p = CARP.slice(); HCAR.root.r = [0, Math.PI / 2, 0]; const GCS = [2.25, 1.75, 4.75];
const GHP = [0, 0, -9.45], GHS = [6.75, 7.15, 5.7];
const CHM = new Node(); scene.add(CHM); CHM.add(B('#a8483a', [0, .6, 0], [.75, 1.2, .75])); CHM.add(B('#6b6b70', [0, 1.25, 0], [.9, .12, .9]));
const ROLL = new Node('cyl', { c: hex('#d8302c'), out: .008 }, [0, -.14, .1], [.2, .42, .2], [0, 0, Math.PI / 2]); hero.armR.end.add(ROLL);
const HTRI = hero.head.children[0], HTC = HTRI.mat.c.slice(), HTC2 = HTRI.mat.c2 ? HTRI.mat.c2.slice() : null;
const HFL = []; { const V = [[-.39, .02], [.39, .02], [TAX * .78, .93]]; V.forEach(([x, y], k) => { const n = new Node(null, null, [x, y, 0]); const d = Math.atan2(y - .32, x - TAX * .26); n.add(new Node('box', { c: hex('#d8302c'), out: .008 }, [Math.cos(d) * .12, Math.sin(d) * .12, 0], [.26, .26, .05], [0, 0, Math.PI / 4])); n.add(new Node('quad', { c: [1, 1, 1], tex: 'gift', out: 0, spec: 0, rim: 0 }, [Math.cos(d) * .12, Math.sin(d) * .12, .03], [.25, .25, 1], [0, 0, Math.PI / 4])); hero.head.add(n); HFL.push(n); }); }
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const MUG = B('#f4f1e8', [0, 0, 0], [.14, .18, .14]); scene.add(MUG);
// confetti
const CONF = []; const CC = ['#d8302c', '#ffcf3a', '#f4f1e8', '#3fa45a']; for (let k = 0; k < 90; k++) { const n = new Node('box', { c: hex(CC[k % 4]), out: 0, noShadow: 1 }, [0, -5, 0], [.26, .03, .2]); n.visible = false; scene.add(n); CONF.push(n); }
function confetti(t0, t, pos, n0, n1, spread = 1, dur = 1.0) { const d = t - t0; if (d < 0 || d > dur) return; for (let k = n0; k < n1; k++) { const q = CONF[k]; q.visible = true; const a = k * 2.399, el = hsh(k, 3);
  const r = (.3 + d * 3.2 * (.4 + hsh(k, 1))) * spread; q.p = [pos[0] + Math.cos(a) * r, pos[1] + d * (3 + el * 4) * spread * .6 - d * d * 4.5, pos[2] + Math.sin(a) * r]; q.r = [t * 9 + k, t * 7 + k * 2, 0]; } }
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const cheer = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 20) * .2, 0, 1.1], sR: [-2.3 - Math.sin(t * 20) * .2, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.p = [0, Math.abs(Math.sin(t * 12)) * .25, 0]; h.wob = .4; };
const pinned = m => pose_(m, { sL: [0, 0, .08], sR: [0, 0, -.08], eL: [0, 0, 0], eR: [0, 0, 0], lL: [0, 0, .03], lR: [0, 0, -.03] });
const wrapHands = (h, t) => pose_(h, { sL: [-1.0 + Math.sin(t * 14) * .2, 0, -.35], eL: [-.5, 0, 0], sR: [-1.0 - Math.sin(t * 14) * .2, 0, .35], eR: [-.5, 0, 0] });
const sigh = h => { pose_(h, { sL: [.05, 0, .12], sR: [.05, 0, -.12], eL: [0, 0, 0], eR: [0, 0, 0] }); h.body.r = [.25, 0, 0]; h.head.r = [.35, 0, 0]; };
function zipAround(h, t, c, r, sp = 9, y = 0) { const a = t * sp; const p = [c[0] + Math.sin(a) * r, y, c[2] + Math.cos(a) * r]; h.root.p = p; h.root.r = [0, a + Math.PI / 2, 0]; runPose(h, t, 34); pose_(h, { sR: [-1.3, 0, -.3], eR: [-.3, 0, 0] }); late.push(() => { stream(t, A3(p, [0, 1.2, 0]), [-Math.cos(a), 0, Math.sin(a)], 1.8, 0, 16, .5, 2.5, .6); for (let k = 0; k < 16; k++) STRK[k].mat.c = k % 2 ? [1, .3, .25] : [1, .85, .35]; }); }
// ---------- timing ----------
const S0E = [3.3, 3.9, 3.0]; const yawCam = p => yawOf(p, S0E);
const T_W0 = .25, T_W1 = WD.present0 + .2, T_CP = WD.corner1 + .1, T_SL = WD.out1 + .05, T_CP2 = WD.fucking1 - .05;
const T_IN0 = WD.put, T_IN1 = WD.box2 + .1, T_G20 = WD.wrapped2 - .05, T_G21 = pend(2) - .15, T_C3 = WD.corner3;
const T_GC0 = P[4] + .05, T_GC1 = WD.car + .35, T_C5 = WD.corner5;
const T_CA = WD.ask - .1, CPP = [.3, 0, .7], HSW = [2.3, 0, 1.0];
const T_GK = WD.wrapped7 - .05, T_C7 = WD.corner7;
const T_GH0 = WD.wrapped8 - .1, T_GH1 = pend(8) - .1, T_C9 = WD.corner9 + .05;
const HW = [1.7, 0, -3.6], T_GM0 = WD.wrapped10, T_GM1 = WD.himself + .15;
const T_H1 = WD.three, T_H2 = WD.fucking3 - .05, T_H3 = WD.corners11 + .1;
const T_UN = WD.unwrapped + .05;
// ---------- intro: wrapping the tiny present on the table ----------
function intro(t) { const h = hero; h.root.p = TBH.slice(); h.root.r = [0, yawCam(TBH), 0]; wrapHands(h, t); ROLL.visible = t < T_W0 + .6; let f = 'neutral';
  const u = clamp((t - T_W0) / (T_W1 - T_W0)); TINY.visible = true; TINY.p = A3(TINYP, [0, .16, 0]); setGift(GT, TINYP, [.42, .34, .42], .2, u > 0 ? .05 + .95 * u : 0, eback(clamp((t - T_W1) / .3)), 0, [1, 1], null, .45);
  if (u > 0 && u < 1) { f = 'squint'; h.head.r = [.3, 0, 0]; } if (t > T_W1) { proud(h); f = 'grin'; } return f; }
function hideAll() { for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => { s.visible = false; s.mat.c = [1, 1, 1]; }); CONF.forEach(c => c.visible = false); GIFTS.forEach(hideGift); TINY.visible = false; BX2.visible = false; CHM.visible = false; ROLL.visible = false; MUG.visible = false;
  HTRI.mat.c = HTC.slice(); if (HTC2) HTRI.mat.c2 = HTC2.slice(); HFL.forEach(n => n.visible = false); DON.visible = false; pcar.root.visible = false; NB.phone.visible = false; HCAR.root.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function copGift(t, pop = 0) { cop.root.visible = true; const hop = Math.abs(Math.sin(t * 7)) * .45; cop.root.p = A3(CPP, [0, hop, 0]); cop.root.r = [0, yawOf(CPP, [1.3, 3.6, 6.5]), 0]; pinned(cop); cop.wob = .05;
  late.push(() => setGift(GK, A3(CPP, [0, hop, 0]), [1.05, 2.0, .95], cop.root.r[1], 1, 1, pop, [1, 1], wp(cop.head, [0, .6, 0]), .7)); }
function heroGift(t, prog, hop = 0) { late.push(() => setGift(GM, A3(HW, [0, hop, 0]), [1.05, 1.98, .92], hero.root.r[1], prog, prog >= 1 ? eback(clamp((t - T_GM1) / .3)) : 0, 0, [1, 1], wp(hero.hat, [0, .2, 0]), .6)); }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  // persistent wrapped things
  const un = i === 12 && t >= T_UN; const alive = i >= 1 && i <= 12 && !un;
  if (i >= 1 && i <= 13 && !(i === 2 && t > T_IN0)) { if (i <= 2) { TINY.visible = true; TINY.p = A3(TINYP, [0, .16, 0]); setGift(GT, TINYP, [.42, .34, .42], .2, 1, 1, 0, [1, 1], null, .45); } }
  if (i === 13 || un) { TINY.visible = true; TINY.p = A3(TINYP, [0, .16, 0]); }
  if (i === 2) { BX2.visible = true; BX2.p = G2P.slice(); BX2.r = [0, .15, 0]; }
  if (alive && (i > 2 || t > T_G20)) { const u = i === 2 ? clamp((t - T_G20) / (T_G21 - T_G20)) : 1; BX2.visible = true; BX2.p = G2P.slice(); BX2.r = [0, .15, 0]; setGift(G2, G2P, [1.03, .98, 1.03], .15, u > 0 ? .03 + .97 * u : 0, i > 2 ? 1 : eback(clamp((t - T_G21) / .3)), 0, [-1, 1]); }
  if (alive && i >= 4) { const u = i === 4 ? clamp((t - T_GC0) / (T_GC1 - T_GC0)) : 1; setGift(GC, CARP, GCS, Math.PI / 2, u > 0 ? .03 + .97 * u : 0, i > 4 ? 1 : eback(clamp((t - T_GC1) / .3)), 0, [1, 1], null, 2.2); }
  if (alive && i >= 8) { const u = i === 8 ? clamp((t - T_GH0) / (T_GH1 - T_GH0)) : 1; setGift(GH, GHP, GHS, 0, u > 0 ? .02 + .98 * u : 0, i > 8 ? 1 : eback(clamp((t - T_GH1) / .3)), 0, [1, 1], null, 4.5); }
  if (alive && i >= 9) { CHM.visible = true; const u = i === 9 ? eback(clamp((t - T_C9) / .3)) : 1; CHM.p = [1.6, GHP[1] + GHS[1] - 1.25 + u * 1.15, -8.9]; }
  if (alive && i >= 7 && !(i === 7 && t < T_GK)) copGift(t, i === 7 ? eback(clamp((t - T_C7) / .25)) * 1.1 : 1.1);
  if (i === 0) face = intro(t);
  // L1: a corner pops up; he slaps it down; it pops again -> rage
  if (i === 1) { h.root.p = TBH.slice(); h.root.r = [0, yawCam(TBH), 0]; let pop = 0;
    if (t < T_CP) { proud(h); face = 'grin'; } else if (t < T_SL) { pop = eback(clamp((t - T_CP) / .25)) * 1.1; proud(h); face = 'wide'; h.head.r = [.35, 0, 0]; }
    else if (t < T_CP2) { const d = t - T_SL; pop = d < .15 ? 1.1 * (1 - d / .15) : 0; pose_(h, { sR: [-1.0, 0, .1], eR: [-.4, 0, 0], sL: [-.3, 0, .5] }); h.body.r = [.35, 0, 0]; face = 'squint'; }
    else { pop = eback(clamp((t - T_CP2) / .2)) * 1.2; h.root.p = A3(TBH, [0, Math.abs(Math.sin(t * 12)) * .5, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; }
    setGift(GT, TINYP, [.42, .34, .42], .2, 1, 1, pop, [1, 1], null, .45); }
  // L2: the present hops into a bigger box; he zips around it wrapping
  if (i === 2) { if (t < T_IN0) { h.root.p = TBH.slice(); h.root.r = [0, yawCam(TBH), 0]; proud(h); face = 'squint'; }
    else if (t < T_IN1) { const u = clamp((t - T_IN0) / (T_IN1 - T_IN0)); h.root.p = TBH.slice(); h.root.r = [0, yawOf(TBH, G2P), 0]; pose_(h, { sR: [-1.5, 0, -.2], eR: [0, 0, 0] }); face = 'grin'; const p = arc(TINYP, A3(G2P, [0, .9, 0]), u, 1.4); setGift(GT, p, [.42, .34, .42], .2 + u * 6, 1, 1, 0, [1, 1], null, .45); }
    else if (t < T_G21) { zipAround(h, t, G2P, 1.2, 10); face = 'squint'; }
    else { const hp = [3.0, 0, -3.15]; h.root.p = hp; h.root.r = [0, yawOf(hp, [5, 3, 2]), 0]; proud(h); face = 'grin'; } }
  // L3: Corner. pops right into his eye
  if (i === 3) { const hp = [3.05, 0, -3.15]; h.root.p = hp; h.root.r = [0, yawOf(hp, [5, 3, 2]), 0]; const pop = eback(clamp((t - T_C3) / .2)) * 1.15; setGift(G2, G2P, [1.03, .98, 1.03], .15, 1, 1, pop, [-1, 1]);
    if (t < T_C3) { proud(h); face = 'grin'; } else { const d = t - T_C3; h.root.p = A3(hp, [-Math.min(d, .3) * 1.5, 0, Math.min(d, .3)]); pose_(h, { sL: [-2.0, 0, .2], eL: [-1.8, 0, 0], sR: [-.6, 0, -.8] }); h.body.r = [-.3, 0, Math.sin(t * 20) * .1]; face = 'squint'; burst(T_C3, t, wp(hero.head, [0, .5, .3]), [1, .95, .6], 0, 6, .5, .5); } }
  // L4: wraps his whole car
  if (i === 4) { if (t < T_GC1) { zipAround(h, t, CARP, 3.0, 7); face = 'squint'; } else { const hp = [3.6, 0, 5.0]; h.root.p = hp; h.root.r = [0, yawOf(hp, [1.8, 3.4, 10.8]) + .2, 0]; proud(h); face = 'grin'; } }
  // L5: Corner. (the car honks, the bow spins off)
  if (i === 5) { const hp = [3.6, 0, 5.0]; h.root.p = hp; h.root.r = [0, yawOf(hp, [1.8, 3.4, 10.8]) + .2, 0]; const pop = eback(clamp((t - T_C5) / .25)) * 1.15; setGift(GC, CARP, GCS, Math.PI / 2, 1, 1, pop, [-1, 1], null, 2.2);
    if (t > T_C5 + .3) { sigh(h); face = 'half'; } else { proud(h); face = 'grin'; } }
  // L6: the cop sprints in and argues
  if (i === 6) { h.root.p = HSW.slice(); h.root.r = [0, yawOf(HSW, CPP) + .7, 0]; cop.root.visible = true; DON.visible = true;
    if (t < T_CA) { const u = clamp((t - P[6]) / (T_CA - P[6])); cop.root.p = [lerp(-9, CPP[0], u), 0, CPP[2]]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p); proud(h); face = 'neutral'; }
    else { cop.root.p = CPP.slice(); cop.root.r = [0, yawOf(CPP, HSW) - .7, 0]; argue(cop, t, 1); setFace(cop, Math.sin(t * 16) > 0 ? 'scream' : 'talksq'); face = 'neutral'; proud(h); h.head.r = [0, Math.sin(t * 2) * .1, 0]; } }
  // L7: Wrapped. Corner.
  if (i === 7) { h.root.p = HSW.slice(); h.root.r = [0, yawOf(HSW, CPP) + .7, 0];
    if (t < T_GK) { cop.root.visible = true; cop.root.p = CPP.slice(); cop.root.r = [0, yawOf(CPP, HSW) - .7, 0]; argue(cop, t, 1); setFace(cop, 'talksq'); proud(h); face = 'squint'; }
    else if (t < T_GK + .35) { zipAround(h, t, CPP, 1.0, 14); copGift(t, 0); setFace(cop, 'scream'); }
    else { proud(h); face = 'grin'; setFace(cop, t > T_C7 ? 'scream' : 'wide'); } }
  // L8: wraps the whole FUCKING house (the neighbor watches, drops his mug)
  if (i === 8 || i === 9) { NB.root.visible = true; const np = [7.4, 0, -3.6]; NB.root.p = np; NB.root.r = [0, yawOf(np, [6.2, 3, 1.6]) - .15, 0]; NB.head.r = [-.2, 0, 0]; setFace(NB, 'wide'); pose_(NB, { sR: [-1.0, 0, -.2], eR: [-1.0, 0, 0] });
    if (t > WD.fucking2) { pose_(NB, { sR: [-.2, 0, -.2], eR: [0, 0, 0] }); const d = t - WD.fucking2; MUG.visible = true; MUG.p = A3(np, [.4, Math.max(.09, 1.3 - d * d * 9), .3]); } else late.push(() => { MUG.visible = true; MUG.p = wp(NB.armR.end, [0, -.12, .05]); }); }
  if (i === 8) { if (t < T_GH1) { const u = clamp((t - T_GH0) / (T_GH1 - T_GH0)); zipAround(h, t, A3(GHP, [0, 0, .3]), 4.4, 6, u * 6.5); face = 'squint'; h.root.p[1] = u * 6.5; } else { const hp = [2.6, 0, -4.2]; h.root.p = hp; h.root.r = [0, yawOf(hp, [2, 6, 9]), 0]; proud(h); face = 'grin'; } }
  // L9: Corner. -> the chimney rips through the top
  if (i === 9) { const hp = [2.6, 0, -4.2]; h.root.p = hp; h.root.r = [0, yawOf(hp, [2, 6, 9]), 0]; h.head.r = [-.5, 0, 0]; if (t > T_C9 + .3) { sigh(h); h.head.r = [-.2, 0, 0]; face = 'half'; } else { proud(h); face = 'up'; }
    confetti(T_C9, t, [1.6, GHS[1] + .2, -8.9], 0, 30, .7, .8); if (t > T_C9) burst(T_C9 + .2, t, [1.6, GHS[1] + 1.2, -8.9], [.55, .55, .6], 0, 8, .6, 1.2); }
  // L10: wraps himself (spins like a top)
  if (i === 10) { h.root.p = HW.slice(); const u = clamp((t - T_GM0) / (T_GM1 - T_GM0));
    if (t < T_GM0) { h.root.r = [0, yawCam(HW), 0]; proud(h); face = 'squint'; h.head.r = [.2, 0, 0]; }
    else if (u < 1) { h.root.r = [0, t * 30, 0]; pinned(h); face = 'grin'; heroGift(t, .03 + .97 * u); late.push(() => { stream(t, A3(HW, [0, 1.0, 0]), [0, 1, 0], 2.0, 0, 16, .8, 2.5, .6); for (let k = 0; k < 16; k++) STRK[k].mat.c = k % 2 ? [1, .3, .25] : [1, .85, .35]; }); }
    else { h.root.r = [0, yawCam(HW), 0]; pinned(h); face = 'grin'; heroGift(t, 1); } }
  // L11: his head had three FUCKING corners
  if (i === 11) { const hop = t > T_H2 ? Math.abs(Math.sin(t * 9)) * .45 : 0; h.root.p = A3(HW, [0, hop, 0]); h.root.r = [0, yawCam(HW), 0]; pinned(h); heroGift(t, 1, hop); HTRI.mat.c = hex('#d8302c'); if (HTC2) HTRI.mat.c2 = hex('#d8302c');
    [T_H1, T_H2, T_H3].forEach((t0, k) => { if (t > t0) { HFL[k].visible = true; const s = eback(clamp((t - t0) / .2)) * 1.7; HFL[k].s = [s, s, s]; } });
    if (t > T_H3) { hero.hat.p = A3(HAT0, [0, .25 + Math.abs(Math.sin(t * 9)) * .2, 0]); } face = t > T_H2 - .05 ? (Math.sin(t * 24) > 0 ? 'scream' : 'squint') : 'worry'; h.body.r = [0, 0, t > T_H2 ? Math.sin(t * 20) * .12 : 0]; }
  // L12: Christmas morning: everything bursts open
  if (i === 12) { if (!un) { h.root.p = HW.slice(); h.root.r = [0, yawCam(HW), 0]; pinned(h); heroGift(t, 1); HTRI.mat.c = hex('#d8302c'); if (HTC2) HTRI.mat.c2 = hex('#d8302c'); HFL.forEach(n => { n.visible = true; n.s = [1.7, 1.7, 1.7]; }); face = 'closed'; }
    else { const d = t - T_UN; h.root.p = A3(HW, [0, Math.max(0, Math.sin(clamp(d / .6) * Math.PI)) * 1.2, 0]); h.root.r = [0, yawCam(HW), 0]; cheer(h, t); face = 'grin';
      confetti(T_UN, t, [0, 6, -8], 0, 30, 2.2, 1.2); confetti(T_UN, t, A3(CARP, [0, 1.5, 0]), 30, 50, 1.2, 1.2); confetti(T_UN, t, A3(HW, [0, 1.6, 0]), 50, 66, .8, 1.0); confetti(T_UN, t, A3(G2P, [0, .8, 0]), 66, 76, .6, 1.0); confetti(T_UN, t, A3(CPP, [0, 1.6, 0]), 76, 90, .8, 1.0);
      cop.root.visible = true; DON.visible = true; const u = clamp((d - .15) / .9); cop.root.p = [lerp(CPP[0], 16, eio(u)), 0, CPP[2]]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'scream'); if (u > 0 && u < 1) late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 4, 16, 34, .9, 2.5, .55)); } }
  // L13: Except one tiny present (back at the table)
  if (i === 13) { const u = clamp((t - P[13]) / .9); const a = [1.9, 0, -3.9]; h.root.p = lerp3(a, TBH, eio(u)); h.root.r = [0, u < 1 ? yawOf(a, TBH) : yawCam(TBH), 0]; if (u < 1) walkPose(h, t, 12, .8); else { pose_(h, { sR: [-.9, 0, .2], eR: [-.6, 0, 0], sL: [-.3, 0, .5] }); h.head.r = [.35, 0, 0]; } face = 'half'; ROLL.visible = u >= 1; }
  setFace(h, face); }
