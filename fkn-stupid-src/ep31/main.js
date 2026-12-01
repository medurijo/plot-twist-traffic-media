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
// ===================== EP31 scene: THE PARKING CHAIR =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
const HOUSE = scene.children.find(n => n.p && Math.abs(n.p[0]) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3);
const HZ0 = -9.5, HZ1 = 4.6;
const setPole = (n, a, b, w = .05) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d) || 1e-3; n.visible = true; n.p = lerp3(a, b, .5); n.s = [w, w, L]; n.r = [-Math.asin(clamp(d[1] / L, -1, 1)), Math.atan2(d[0], d[2]), 0]; };
// ---------- props ----------
const mkChair = () => { const c = new Node(); const W_ = '#c8442e'; c.add(B(W_, [0, .48, 0], [.5, .06, .5])); for (const [x, z] of [[-.21, -.21], [.21, -.21], [-.21, .21], [.21, .21]]) c.add(B(W_, [x, .23, z], [.05, .46, .05], { out: .01 })); c.add(B(W_, [0, .82, -.23], [.5, .3, .05])); for (const x of [-.21, .21]) c.add(B(W_, [x, .66, -.23], [.05, .36, .05], { out: .01 })); return c; };
const CHAIR = mkChair(); scene.add(CHAIR); const CHAIR2 = mkChair(); hero.armR.end.add(CHAIR2); CHAIR2.p = [0, -.2, .3]; CHAIR2.r = [-1.4, 0, 0];
const CHP = [-.2, 0, 3.4], SPOT = [0, 0, 3.4];
const COUCH = new Node(); const CG = '#4f8a5b'; COUCH.add(B(CG, [0, .3, 0], [2.2, .4, .9])); COUCH.add(B(CG, [0, .72, -.36], [2.2, .7, .22])); for (const x of [-1.02, 1.02]) COUCH.add(B('#3f7a4b', [x, .55, 0], [.22, .55, .9])); COUCH.add(B('#e6d58a', [-.5, .55, -.15], [.5, .3, .15], { out: .01 }, [.3, 0, .2])); for (const x of [-.9, .9]) COUCH.add(B('#2a2a30', [x, .05, 0], [.1, .1, .7], { out: 0 })); scene.add(COUCH);
const FRIDGE = new Node(); FRIDGE.add(B('#f4f4f0', [0, .95, 0], [.85, 1.9, .75], { spec: .4 })); FRIDGE.add(B('#c8ccd6', [-.3, 1.3, .39], [.05, .5, .05], { spec: .9, out: 0 })); FRIDGE.add(B('#c8ccd6', [-.3, .55, .39], [.05, .35, .05], { spec: .9, out: 0 })); FRIDGE.add(B('#1b1b20', [0, 1.02, .38], [.84, .02, .01], { out: 0 }));
for (const [x, y, c] of [[.15, 1.55, '#e3263a'], [.25, 1.3, '#3f6fb5'], [.05, .7, '#ffd23a']]) FRIDGE.add(B(c, [x, y, .385], [.1, .1, .02], { out: 0 })); scene.add(FRIDGE);
const ROCK = new Node(); const RW = '#8a5a3a'; ROCK.add(B(RW, [0, .45, 0], [.7, .07, .6])); ROCK.add(B(RW, [0, .95, -.3], [.7, .9, .07])); for (const x of [-.33, .33]) { ROCK.add(B(RW, [x, .22, 0], [.06, .45, .06])); ROCK.add(B(RW, [x, .04, 0], [.06, .06, 1.1], { out: .01 })); } scene.add(ROCK);
const GMA = man({ id: 'med', shape: 'disc', seed: 9, skin: '#f3d6c2', shirt: '#b07ab0', stripe: '#9a64a0', pants: '#5a4a6a', shoe: '#2a2a30', hair: '#e2e2e6' }); scene.add(GMA.root);
const YARN = B('#e3263a', [0, .1, .2], [.22, .22, .22], { out: .02 }); GMA.armR.end.add(YARN); const NDL = B('#c8ccd6', [0, -.05, .1], [.02, .02, .45], { spec: .9, out: 0 }, [0, .5, 0]); GMA.armL.end.add(NDL);
const TIX = new Node(null, null, [0, .36, .12]); TIX.add(B('#fff6c8', [0, 0, 0], [.34, .44, .01], { out: .004 })); TIX.add(B('#e3263a', [0, .14, .006], [.26, .04, .005], { out: 0 })); for (let k = 0; k < 3; k++) TIX.add(B('#1b1b20', [0, .02 - k * .08, .006], [.24, .02, .005], { out: 0 })); GMA.head.add(TIX);
const ROPE = new Node('box', { c: hex('#d8c08a'), out: .006 }); scene.add(ROPE); const ROPE2 = new Node('box', { c: hex('#d8c08a'), out: .006 }); scene.add(ROPE2);
const NCAR = car({ body: '#3f6fb5', stripe: '#f4f1e8' }); NCAR.l1.visible = NCAR.l2.visible = false; scene.add(NCAR.root);
const HCAR = car({ body: '#d8483c', stripe: '#f4f1e8' }); HCAR.l1.visible = HCAR.l2.visible = false; HCAR.root.children[1].visible = false; HCAR.root.children[2].visible = false; scene.add(HCAR.root);
HCAR.root.add(B('#2a2a30', [0, .9, .5], [1.6, .05, .6], { out: 0 })); HCAR.root.add(B('#9fd0e8', [0, 1.05, .9], [1.5, .35, .04], { out: 0 }, [-.3, 0, 0]));
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [-.5, 0, -.3], eR: [-.6, 0, 0] });
const cross_ = h => pose_(h, { sL: [-1.3, 0, -.5], eL: [-1.7, 0, 0], sR: [-1.3, 0, .5], eR: [-1.7, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const point = (h, t) => { pose_(h, { sR: [-1.6, 0, -.1], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const beckon = (h, t) => { const a = Math.sin(t * 14); pose_(h, { sL: [-1.5, 0, .4], eL: [-1.4 + a * .8, 0, 0], sR: [-1.5, 0, -.4], eR: [-1.4 + a * .8, 0, 0] }); };
const drive = (m, t) => { sitPose(m); const a = Math.sin(t * 8); pose_(m, { sL: [-1.25, 0, .15 + a * .2], sR: [-1.25, 0, -.15 + a * .2], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); };
// ---------- positions / timing ----------
const S0E = [6.0, 5.0, 11.5]; const yawCam = p => yawOf(p, S0E);
const HP0 = [-1.7, 0, 1.4];
const T_GRAB = WD.moved + .02, T_TOSS = T_GRAB + .45, CHL = [8.5, 0, 6.8];
const NBC = [2.95, 0, 2.2];
const T_LIFT1 = WD.threw + .05, T_THR = WD.car3 + .05, T_L3 = WD.lawn + .12, NCL = [9.6, 1.42, -5.6], HP3 = [0, 0, 1.55];
const NBY = [7.0, 0, -4.4];
const DOOR = [-1.5, 1.4, -6.5];
const T_CO = WD.couch + .05, T_FR = WD.fridge + .1, T_GM = WD.grandma6 + .15;
const T_CA = WD.sprinted + .35, COPA = [1.4, 0, 5.2], T_TIX = WD.ticketed + .12;
const T_H0 = WD.parked + .05, T_H1 = WD.house8 + .25, HPS = [-4.6, 0, 8.4];
const COPR = [9.0, 0, 4.6], ANCH = [3.05, 1.3, 4.6], T_SNAP = WD.snapped + .02;
const T_STOP = WD.home - .05, CARS = [-6.3, 0, 4.4];
const T_PB0 = WD.moved13, T_PB1 = WD.back + .15;
const T_IN = P[14] + .3, T_OUT = P[14] + .45, T_PLACE = NEND - .35;
const houseZ = t => { const i = ph(t); if (i < 8) return HZ0; if (i === 8) return lerp(HZ0, HZ1, eio(clamp((t - T_H0) / (T_H1 - T_H0)))); if (i <= 12) return HZ1; if (i === 13) return lerp(HZ1, HZ0, eio(clamp((t - T_PB0) / (T_PB1 - T_PB0)))); return HZ0; };
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// stack: base = bottom center of the couch
function stackAt(t, base, lvl, rock = true) { COUCH.visible = true; COUCH.p = base.slice(); COUCH.r = [0, 0, 0];
  if (lvl >= 2) { FRIDGE.visible = true; FRIDGE.p = A3(base, [.1, .5, -.05]); FRIDGE.r = [0, 0, 0]; }
  if (lvl >= 3) { const rp = A3(base, [.1, 2.4, 0]); ROCK.visible = true; ROCK.p = rp; const a = rock ? Math.sin(t * 3) * .12 : 0; ROCK.r = [a, 0, 0]; gmaSit(t, A3(rp, [0, .45 + .43 - .52, .05]), a); } }
function gmaSit(t, p, a = 0) { GMA.root.visible = true; GMA.root.p = p.slice(); GMA.root.r = [a, 0, 0]; sitPose(GMA); const k = Math.sin(t * 16); pose_(GMA, { sL: [-.9 + k * .15, 0, .2], eL: [-1.1, 0, 0], sR: [-.9 - k * .15, 0, -.2], eR: [-1.1, 0, 0] }); YARN.visible = true; NDL.visible = true; GMA.wob = .1; setFace(GMA, 'neutral'); }
// ---------- loop intro: hero proud on the sidewalk next to his chair in the spot ----------
function intro(t) { const h = hero; h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; cross_(h); CHAIR.visible = true; CHAIR.p = CHP.slice(); CHAIR.r = [0, 0, 0]; let f = 'grin';
  if (t > .4 && t < P[1]) { h.head.r = [0, Math.sin(t * 2) * .2, 0]; if (t > WD.chair0 - .1) { f = 'grin'; h.body.p = [0, Math.abs(Math.sin(t * 9)) * .05, 0]; } }
  return f; }
function hideAll() { for (const m of [hero, cop, NB, GMA]) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); CHAIR.visible = false; CHAIR2.visible = false; COUCH.visible = false; FRIDGE.visible = false; ROCK.visible = false; YARN.visible = false; NDL.visible = false; TIX.visible = false;
  ROPE.visible = false; ROPE2.visible = false; NCAR.root.visible = false; HCAR.root.visible = false; DON.visible = false; NB.phone.visible = false; pcar.root.visible = false;
  HOUSE.p = [0, 0, HZ0]; FAIRY.forEach(f => { if (Math.abs(f.p[2] + 6.86) < .01) f.visible = true; }); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB, GMA]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB, GMA]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function nbYard(t, scared = true) { NB.root.visible = true; NB.root.p = NBY.slice(); NB.root.r = [0, yawOf(NBY, [0, 0, 6]), 0]; pose_(NB, { sL: [-2.6, 0, .4], eL: [-1.6, 0, 0], sR: [-2.6, 0, -.4], eR: [-1.6, 0, 0] }); setFace(NB, scared ? 'worry' : 'wide'); NB.wob = .3; }
function ncarLawn() { NCAR.root.visible = true; NCAR.root.p = NCL.slice(); NCAR.root.r = [0, .4, Math.PI]; }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  const hz = houseZ(t); HOUSE.p = [0, 0, hz]; if (hz > HZ0 + .01) FAIRY.forEach(f => { if (Math.abs(f.p[2] + 6.86) < .01) f.visible = false; });
  if (i >= 4 && i <= 13) ncarLawn();
  if (i >= 4 && i <= 12) nbYard(t, i < 8);
  if (i === 0) face = intro(t);
  // L1: neighbor walks up, grabs the chair, tosses it over his shoulder
  if (i === 1) { h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; cross_(h); face = 'grin'; NB.root.visible = true; CHAIR.visible = true;
    if (t < T_GRAB) { const u = clamp((t - P[1]) / (T_GRAB - P[1])); NB.root.p = lerp3([7.5, 0, 2.6], [.65, 0, 3.0], u); NB.root.r = [0, -Math.PI / 2, 0]; walkPose(NB, t, 9, .7); setFace(NB, 'neutral'); CHAIR.p = CHP.slice(); }
    else if (t < T_TOSS) { const u = clamp((t - T_GRAB) / (T_TOSS - T_GRAB)); NB.root.p = [.65, 0, 3.0]; NB.root.r = [0, -Math.PI / 2, 0]; pose_(NB, { sL: [-2.2 - u * .6, 0, .3], sR: [-2.2 - u * .6, 0, -.3], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); setFace(NB, 'grin');
      late.push(() => { CHAIR.p = A3(wp(NB.head, [0, .9, 0]), [0, -.5, 0]); CHAIR.r = [0, 0, u * 1.5]; }); face = 'wide'; }
    else { const d = t - T_TOSS, u = clamp(d / .7); NB.root.p = [.65, 0, 3.0]; NB.root.r = [0, yawOf([.65, 0, 3], S0E), 0]; pose_(NB, { sL: [-.3, 0, .3], sR: [-.3, 0, -.3] }); setFace(NB, 'grin'); NB.body.r = [0, 0, Math.sin(t * 6) * .05];
      CHAIR.p = u < 1 ? arc([.6, 3.2, 3.0], CHL, u, 2.5) : CHL.slice(); CHAIR.r = u < 1 ? [u * 9, u * 4, u * 7] : [0, .6, Math.PI / 2]; if (u >= 1) burst(T_TOSS + .7, t, A3(CHL, [0, .3, 0]), [.85, .8, .72], 0, 10, 1.0, 1.0);
      face = t > WD.fucking1 - .1 ? (Math.sin(t * 22) > 0 ? 'scream' : 'squint') : 'wide'; if (t > WD.fucking1 - .1) { rage(h, t); h.root.r = [0, yawOf(HP0, [-6.8, 3.8, 8.4]), 0]; h.root.p = A3(HP0, [0, Math.abs(Math.sin(t * 16)) * .45, 0]); } else { pose_(h, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); } } }
  // L2: the neighbor's car is now in the spot; neighbor leans on it, whistling. That's theft (CRIME #1)
  if (i === 2) { NCAR.root.visible = true; NCAR.root.p = SPOT.slice(); NCAR.root.r = [0, Math.PI / 2, 0]; CHAIR.visible = true; CHAIR.p = CHL.slice(); CHAIR.r = [0, .6, Math.PI / 2];
    NB.root.visible = true; NB.root.p = NBC.slice(); NB.root.r = [0, yawOf(NBC, S0E), 0]; cross_(NB); NB.body.r = [0, 0, -.12]; setFace(NB, 'grin'); NB.head.r = [0, Math.sin(t * 3) * .2, .1];
    h.root.p = HP0.slice(); h.root.r = [0, yawOf(HP0, NBC) * .5 + yawCam(HP0) * .5, 0]; point(h, t); face = Math.sin(t * 14) > 0 ? 'talksq' : 'squint'; h.root.p = A3(HP0, [0, Math.abs(Math.sin(t * 9)) * .15, 0]); }
  // L3: throws the car onto the neighbor's lawn
  if (i === 3) { CHAIR.visible = true; CHAIR.p = CHL.slice(); CHAIR.r = [0, .6, Math.PI / 2]; NCAR.root.visible = true; h.root.p = HP3.slice(); h.root.r = [0, yawCam(HP3) * .6, 0]; NB.root.visible = true; NB.root.p = NBC.slice(); NB.root.r = [0, yawOf(NBC, S0E), 0];
    if (t < T_LIFT1) { const u = eout(clamp((t - P[3] - .05) / (T_LIFT1 - P[3] - .05))); NCAR.root.p = lerp3(SPOT, [0, 3.3, 2.1], u); NCAR.root.r = [Math.sin(t * 30) * .03 * u, Math.PI / 2, 0]; pose_(h, { sL: [-2.8 * u - .2, 0, .4], sR: [-2.8 * u - .2, 0, -.4], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = 'squint'; h.body.p = [0, -.1 * u, 0]; h.wob = .5; cross_(NB); setFace(NB, 'wide'); }
    else if (t < T_THR) { NCAR.root.p = [0, 3.3 + Math.sin(t * 30) * .05, 2.1]; NCAR.root.r = [0, Math.PI / 2, Math.sin(t * 25) * .05]; pose_(h, { sL: [-3.0, 0, .4], sR: [-3.0, 0, -.4], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = 'squint'; h.root.p = A3(HP3, [Math.sin(t * 40) * .05, 0, 0]); pose_(NB, { sL: [-2.6, 0, .4], sR: [-2.6, 0, -.4] }); setFace(NB, 'scream'); }
    else { const u = clamp((t - T_THR) / (T_L3 - T_THR)); if (u < 1) { NCAR.root.p = arc([0, 3.3, 2.1], NCL, u, 5.5); NCAR.root.r = [u * 1.2, Math.PI / 2 - u * (Math.PI / 2 - .4) , u * Math.PI]; } else { ncarLawn(); burst(T_L3, t, A3(NCL, [0, -.6, 0]), [.6, .55, .45], 0, 16, 2.4, 1.8); }
      pose_(h, { sR: [-2.4, 0, -.6], sL: [-1.2, 0, .9] }); face = 'grin'; pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); setFace(NB, 'scream'); NB.root.p = A3(NBC, [Math.min(2.5, (t - T_THR) * 4), Math.abs(Math.sin(t * 14)) * .3, -Math.min(2, (t - T_THR) * 3)]); NB.root.r = [0, .8, 0]; runPose(NB, t, 26); } }
  // L4-L6: couch, fridge, grandma fly out of the house door and stack up in the spot
  if (i >= 4 && i <= 7) { const fly = (t0, dur, node, dst, h_) => { const u = clamp((t - (t0 - dur)) / dur); node.visible = true; node.p = arc(DOOR, dst, u, h_); node.r = [0, (1 - u) * 6, (1 - u) * 3]; return u; };
    const lvl = t >= T_GM ? 3 : t >= T_FR ? 2 : t >= T_CO ? 1 : 0;
    if (lvl >= 1) stackAt(t, SPOT, lvl, true); if (lvl >= 3 && i === 7 && t > T_TIX) { TIX.visible = true; setFace(GMA, 'squint'); }
    if (t < T_CO && t > T_CO - .7) fly(T_CO, .7, COUCH, SPOT, 4.5); if (t < T_FR && t > T_FR - .6) fly(T_FR, .6, FRIDGE, A3(SPOT, [.1, .5, -.05]), 5.0);
    if (t < T_GM && t > T_GM - .6) { const u = fly(T_GM, .6, ROCK, A3(SPOT, [.1, 2.4, 0]), 5.0); gmaSit(t, A3(ROCK.p, [0, .36, .05])); GMA.root.r = ROCK.r.slice(); }
    for (const t0 of [T_CO, T_FR, T_GM]) burst(t0, t, A3(SPOT, [0, .4, 1]), [.85, .8, .72], 0, 12, 1.6, 1.0);
    if (i <= 6) { h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; const just = [T_CO, T_FR, T_GM].some(t0 => t > t0 && t < t0 + .5); if (just) { proud(h); face = 'grin'; h.root.p = A3(HP0, [0, Math.abs(Math.sin(t * 12)) * .3, 0]); } else { point(h, t); h.sR.r = [-2.2, 0, -.6]; face = 'talk'; } } }
  // L7: the cop sprints in, leaps up and tickets grandma (CRIME #2)
  if (i === 7) { h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; face = 'wide'; pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); cop.root.visible = true; DON.visible = true;
    if (t < T_CA) { const u = clamp((t - P[7]) / (T_CA - P[7])); cop.root.p = [lerp(-24, COPA[0], u), 0, lerp(6, COPA[2], u)]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p); }
    else if (t < T_TIX + .45) { const u = clamp((t - T_CA) / (T_TIX + .45 - T_CA)); const up = Math.sin(u * Math.PI); cop.root.p = [lerp(COPA[0], 1.45, u), up * 2.5, lerp(COPA[2], 3.75, u)]; cop.root.r = [0, -Math.PI / 2 - .4, 0]; pose_(cop, { sR: [-2.9 + (t > T_TIX ? 1.2 : 0), 0, -.2], sL: [-.6, 0, .9] }); cop.lL.r = [-1.0, 0, 0]; cop.lR.r = [.4, 0, 0]; setFace(cop, 'squint'); cop.wob = .4; }
    else { const p = [2.5, 0, 4.9]; cop.root.p = p; cop.root.r = [0, yawOf(p, S0E) - .4, 0]; pose_(cop, { sR: [-1.0, 0, -.2], eR: [-1.2, 0, 0], sL: [-1.1, 0, .3], eL: [-1.4, 0, 0] }); setFace(cop, 'grin'); burst(T_TIX + .45, t, [2.5, .1, 4.9], [.85, .8, .72], 0, 10, 1.0, .8); face = 'scream'; rage(h, t); } }
  // L8: parks the whole FUCKING house in the spot (stack boings onto the roof) (CRIME #3)
  if (i >= 8 && i <= 13) { const top = [0, 6.35, hz + .1]; const hit = i === 8 ? hz + 2.5 > SPOT[2] - .5 : true;
    if (!hit) stackAt(t, SPOT, 3, true); else { stackAt(t, top, 3, true); const tb = i === 8 ? T_H0 + (T_H1 - T_H0) * .72 : -9; if (i === 8 && t < tb + .4) { const s = eback(clamp((t - tb) / .35)); COUCH.p = A3(top, [0, (1 - s) * -2.5, 0]); } if (i === 8) burst(tb, t, A3(top, [0, .5, 0]), [.85, .8, .72], 0, 10, 1.4, 1.2); }
    TIX.visible = true; }
  if (i === 8) { h.root.p = HPS.slice(); h.root.r = [0, yawOf(HPS, [0, 0, 0]), 0]; beckon(h, t); face = Math.sin(t * 8) > 0 ? 'talk' : 'grin';
    if (t > T_H1) { h.root.r = [0, yawOf(HPS, [10, 5, 14]), 0]; proud(h); face = 'grin'; }
    cop.root.visible = true; DON.visible = true; const cd = clamp((t - (T_H0 + .55)) / .5); cop.root.p = [lerp(2.5, 5.2, cd), Math.sin(cd * Math.PI) * 1.3, lerp(4.9, 7.4, cd)]; cop.root.r = [cd > 0 && cd < 1 ? -cd * 1.2 : 0, cd > .5 ? yawOf([4.8, 0, 6], [0, 2, 6]) : 0, 0]; setFace(cop, cd > 0 ? 'scream' : 'grin'); if (cd > 0 && cd < 1) pose_(cop, { sL: [-2.8, 0, .5], sR: [-2.8, 0, -.5] }); if (cd >= 1) pose_(cop, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] });
    if (t < T_H1) burst(Math.floor(t * 5) / 5, t, [lerp(-2, 2, hsh(Math.floor(t * 5), 2)), .2, hz + 2.6], [.75, .7, .62], 0, 12, 1.4, 1.0); }
  // L9: the cop tries to tow it (rope around his waist, running in place)
  if (i >= 9 && i <= 10) { h.root.p = [-4.6, 0, 1.2]; h.root.r = [0, yawCam([-4.6, 0, 1.2]), 0]; cross_(h); face = 'grin'; }
  if (i === 9) { cop.root.visible = true; DON.visible = true; cop.root.p = COPR.slice(); cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 60, .9); cop.body.p = [0, .3, 0]; setFace(cop, Math.sin(t * 6) > 0 ? 'squint' : 'scream'); dust(t, A3(COPR, [.6, 0, 0]), 8, 16);
    late.push(() => setPole(ROPE, ANCH, wp(cop.body, [0, 1.15, -.2]), .06)); }
  // L10: the rope snaps: the cop slingshots down the street
  if (i === 10) { const d = t - T_SNAP; cop.root.visible = true; DON.visible = true;
    if (d < 0) { cop.root.p = COPR.slice(); cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 70, 1.0); cop.body.p = [0, .3, 0]; setFace(cop, 'scream'); late.push(() => setPole(ROPE, ANCH, wp(cop.body, [0, 1.15, -.2]), .06)); }
    else { cop.root.p = [COPR[0] + d * 22, 1.2 + d * 6 - d * d * 3, COPR[2] + d * 2]; cop.root.r = [d * 8, Math.PI / 2, d * 3]; pose_(cop, { sL: [-2.9, 0, .8], sR: [-2.9, 0, -.8] }); cop.lL.r = [-1.5, 0, -.4]; cop.lR.r = [-1.5, 0, .4]; setFace(cop, 'scream'); cop.wob = .6; late.push(() => stream(t, A3(cop.root.p, [-.8, 1.0, 0]), [-1, 0, -.15], 6, 0, 20, 1.0, 2.5, .6));
      const dr = clamp(d / .3); setPole(ROPE, ANCH, [ANCH[0] + 1.6 - dr * 1.0, ANCH[1] - dr * 1.1, ANCH[2] + dr * .3], .06); face = 'wide'; h.head.r = [0, .6, 0]; } }
  // L11: next day he drives home: his house is in his spot (screeching stop)
  if (i >= 11 && i <= 13) { HCAR.root.visible = true; HCAR.root.r = [0, Math.PI / 2, 0]; HCAR.root.p = CARS.slice(); }
  if (i === 11) { const u = clamp((t - P[11]) / (T_STOP - P[11])); HCAR.root.p = [lerp(-30, CARS[0], eout(u)), 0, CARS[2]]; HCAR.root.r = [u >= 1 ? -.08 * Math.exp(-(t - T_STOP) * 6) * Math.cos((t - T_STOP) * 20) : 0, Math.PI / 2, 0];
    late.push(() => { h.root.p = wp(HCAR.root, [0, .35, -.2]); }); h.root.r = [0, Math.PI / 2, 0]; drive(h, t); face = u < .85 ? 'grin' : 'wide'; if (u >= 1) { face = 'wide'; burst(T_STOP, t, A3(CARS, [2.3, .2, 0]), [.75, .72, .68], 0, 12, 1.2, .8); } }
  // L12: no FUCKING spot: he stands up in the car raging and honking; grandma waves from the roof
  if (i === 12) { late.push(() => { h.root.p = wp(HCAR.root, [0, .6, -.2]); }); h.root.r = [0, yawOf(CARS, [-7.5, 4.8, 9.5]) + .3, 0];
    if (t < WD.fucking3 - .1) { face = 'wide'; pose_(h, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); } else { rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; late.push(() => { h.root.p = A3(wp(HCAR.root, [0, .6, -.2]), [0, Math.abs(Math.sin(t * 16)) * .4, 0]); }); }
    late.push(() => { GMA.sR.r = [-2.7, 0, -.4 + Math.sin(t * 12) * .4]; }); pose_(GMA, { sR: [-2.7, 0, -.4 + Math.sin(t * 12) * .4] }); }
  // L13: he moves the house back (back against the wall, legs pumping)
  if (i === 13) { const hp = [-.6, 0, hz + 2.95];
    if (t < T_PB0) { const u = clamp((t - P[13]) / (T_PB0 - P[13])); h.root.p = lerp3(A3(CARS, [1.4, 0, 1.4]), hp, u); h.root.r = [0, yawOf(h.root.p, hp), 0]; walkPose(h, t, 12, .8); face = 'squint'; }
    else { h.root.p = hp; h.root.r = [0, 0, 0]; walkPose(h, t, 26, 1.1); h.body.r = [-.3, 0, Math.sin(t * 26) * .06]; pose_(h, { sL: [.6, 0, .5], sR: [.6, 0, -.5], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = Math.sin(t * 10) > 0 ? 'squint' : 'talksq'; h.wob = .45; if (t < T_PB1) dust(t, A3(hp, [0, 0, .2]), 8, 16); else { h.body.r = [0, 0, 0]; proud(h); face = 'grin'; } } }
  // L14: goes to get a chair (turbo: into the house, out with a chair, places it in the spot) -> loop
  if (i === 14) { const d0 = [-1.5, 0, -6.5]; CHAIR.visible = false;
    if (t < T_IN) { const u = clamp((t - P[14]) / (T_IN - P[14])); h.root.p = lerp3([-.6, 0, -6.55], d0, u); h.root.r = [0, Math.PI, 0]; runPose(h, t, 30); face = 'grin'; }
    else if (t < T_OUT) { h.root.visible = false; }
    else if (t < T_PLACE) { const u = clamp((t - T_OUT) / (T_PLACE - T_OUT)); h.root.p = lerp3(d0, A3(CHP, [-.8, 0, -.4]), eio(u)); h.root.r = [0, yawOf(d0, CHP), 0]; runPose(h, t, 34); CHAIR2.visible = true; pose_(h, { sR: [-1.4, 0, -.2], eR: [-.4, 0, 0] }); face = 'grin'; late.push(() => stream(t, A3(h.root.p, [0, 1.3, -.5]), [0, 0, -1], 4, 0, 16, .8, 2.5, .5)); }
    else { const u = clamp((t - T_PLACE) / .3); face = intro(t); CHAIR.visible = true; CHAIR.p = A3(CHP, [0, (1 - eout(u)) * .6, 0]); h.root.p = lerp3(A3(CHP, [-.8, 0, -.4]), HP0, eout(u)); if (u < 1) proud(h); burst(T_PLACE + .15, t, A3(CHP, [0, .1, 0]), [.85, .8, .72], 0, 8, .8, .6); } }
  setFace(h, face); }
