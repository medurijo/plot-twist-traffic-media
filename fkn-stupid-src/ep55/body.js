// ===================== EP55 scene: THE SHOPPING CART =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.p[0] > 12.5 && n.p[0] < 14.5 && z > 1 && z < 2) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
scene.children.forEach(n => { if (n.p && n.p[0] > -10.4 && n.p[0] < -8.0 && n.p[2] > -2.3 && n.p[2] < -1.5) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.02]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
// ---------- places ----------
const CZ = 3.3, CX0 = 1.2, PCX = 13.0, HP = [-1.7, 0, 0.6], NBP = [-10.2, 0, -4.9], COPP = [-4.2, 0, 6.2];
const S0E = [7.8, 4.9, 13.2], S0T = [3.4, 1.0, 3.6]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- hero's car + police car ----------
const HCAR = car({ body: '#3f7ad0', stripe: '#f4f1e8' }); HCAR.l1.visible = false; HCAR.l2.visible = false; scene.add(HCAR.root); HCAR.root.r = [0, Math.PI / 2, 0]; HCAR.root.p = [CX0, 0, CZ];
const scratch = (par, z0) => { const g = new Node(null, null, [-.965, .66, z0]); for (let k = 0; k < 3; k++) g.add(BX('#f4f1e8', [0, k * .045 - .045, k * .03], [.012, .02, .42 - k * .08], [0, 0, 0], { em: .5, out: 0 })); g.r = [-.12, 0, 0]; par.add(g); return g; };
const SCR = scratch(HCAR.root, 1.1);
const PSCR = scratch(pcar.root, -1.3);
// ---------- the shopping cart (local, faces +z, handle at -z; scaled CS) ----------
const CS = 1.55; const CART = new Node(null, null, [0, 0, 0], [CS, CS, CS]); const CH = '#c8ccd4', CW = { spec: 1.0, rim: .2, out: .004 };
const wire = (p, s) => CART.add(BX(CH, p, s, null, CW));
for (const y of [.45, .65, .86]) { wire([-.29, y, .02], [.02, .02, .92]); wire([.29, y, .02], [.02, .02, .92]); wire([0, y, .47], [.6, .02, .02]); wire([0, y, -.44], [.6, .02, .02]); }
for (let k = 0; k <= 9; k++) { const z = -.44 + k * .1; wire([-.29, .655, z], [.015, .42, .015]); wire([.29, .655, z], [.015, .42, .015]); }
for (let k = 0; k <= 6; k++) { const x = -.28 + k * .093; wire([x, .655, .47], [.015, .42, .015]); wire([x, .655, -.44], [.015, .42, .015]); }
for (let k = 0; k <= 6; k++) wire([-.28 + k * .093, .45, .02], [.015, .015, .92]);
wire([0, .2, .0], [.5, .02, .8]); for (const x of [-.25, .25]) { wire([x, .3, -.42], [.03, .25, .03]); wire([x, .3, .44], [.03, .25, .03]); wire([x, .2, 0], [.03, .03, .9]); }
for (const x of [-.29, .29]) wire([x, .93, -.5], [.02, .16, .02]);
CART.add(BX('#d8302c', [0, 1.0, -.53], [.66, .06, .06], null, { spec: .4 })); const HANDLE = [0, 1.0, -.6];
CART.add(BX('#d8302c', [0, .86, .48], [.62, .05, .03], null, { spec: .4 }));
const WHL = []; for (const [x, z] of [[-.25, .44], [.25, .44], [-.25, -.42], [.25, -.42]]) { const w = new Node(null, null, [x, .07, z]); w.add(new Node('cyl', { c: hex('#1b1b20'), out: .01 }, [0, 0, 0], [.13, .025, .13], [0, 0, Math.PI / 2])); w.add(BX('#9aa0aa', [0, .06, 0], [.03, .1, .03], null, CW)); CART.add(w); WHL.push(w); }
scene.add(CART);
const cartW = (l) => wp(CART, l);
function cartAt(p, yaw, tilt = 0, roll = 0) { CART.visible = true; CART.p = p; CART.r = [tilt, yaw, roll]; }
const CUFF = BX('#9aa0aa', [0, 0, 0], [.04, .04, 1], null, { spec: 1, out: .003 }); scene.add(CUFF);
const CUFFR = [0, 1].map(() => { const n = new Node('cyl', { c: hex('#9aa0aa'), spec: 1, out: .003 }, [0, 0, 0], [.16, .03, .16]); scene.add(n); return n; });
const cuffs = (a, b) => { segAt(CUFF, a, b, .035); CUFFR[0].visible = CUFFR[1].visible = true; CUFFR[0].p = a; CUFFR[1].p = b; };
// ---------- lawn chair + mug + ticket ----------
const CHAIR = new Node(null, null, [0, 0, 0]); CHAIR.add(BX('#3f9c94', [0, .48, 0], [.75, .06, .7], null, { c2: hex('#f4f1e8'), pat: 5, ps: 6 })); CHAIR.add(BX('#3f9c94', [0, .95, -.38], [.75, .9, .06], [-.25, 0, 0], { c2: hex('#f4f1e8'), pat: 5, ps: 6 }));
for (const [x, z] of [[-.35, .3], [.35, .3], [-.35, -.3], [.35, -.3]]) CHAIR.add(BX('#9aa0aa', [x, .24, z], [.04, .48, .04], null, CW)); scene.add(CHAIR);
const MUG = new Node(null, null, [0, 0, 0]); MUG.add(new Node('cyl', { c: hex('#f4f1e8'), out: .01 }, [0, 0, 0], [.16, .09, .16])); MUG.add(new Node('cyl', { c: hex('#5a3a22'), out: 0 }, [0, .085, 0], [.13, .01, .13])); MUG.add(BX('#f4f1e8', [.1, 0, 0], [.04, .1, .03])); scene.add(MUG);
const TIX = BX('#f4f1e8', [0, .55, .28], [.6, .38, .02], null, { out: .004 }); hero.head.add(TIX);
const PAD = BX('#f4f1e8', [0, -.15, .12], [.28, .36, .04], [-.5, 0, 0], { out: .004 }); cop.armL.end.add(PAD);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const PEOPLE = [hero, cop, NB];
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const pointAt = (h, t) => { pose_(h, { sR: [-1.6, 0, -.2], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const sitIn = (m, t, wave = 0) => { sitPose(m); m.sL.r = [-.6 + Math.sin(t * 9) * .3 * wave, 0, .5]; m.sR.r = [-.6, 0, -.5]; m.wob = .3; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
// ---------- timing ----------
const T_BUMP = WD.bumped + .05, T_HRUN = WD.car1 + .15, T_HKNEEL = T_HRUN + .45, T_ARR = P[3] + .15, T_CUFF = WD.cart3 - .1, T_OFF = WD.off - .05;
const T_FENCE1 = P[5] + .05, T_SCOOPN = WD.yard - .05, T_COPIN = P[6] + .05, T_COPST = WD.stop - .2, T_SCOOPC = WD.scooped + .05, T_CLIMB = P[8] + .2;
const T_CRASH = WD.car9 - .05, T_TIX = WD.ticket - .05, T_POINT = WD.scratch10 - .1, T_LEAVE = P[11] + .2;
// ---------- cart path (keyframes t, x, z) ----------
const BUMP = [2.6, 0, 5.05], CA = [-3.4, 0, 5.6];
const KF = [[T_OFF, -3.4, 5.6], [T_OFF + .8, -6.2, 5.2], [T_OFF + 1.35, -7.5, 2.4], [T_OFF + 1.8, -8.0, -0.4], [T_FENCE1, -8.5, -2.6], [T_SCOOPN, NBP[0], NBP[2] + .2],
  [P[6] + .15, -12.0, -4.4], [P[6] + .6, -13.0, -2.6], [P[6] + 1.0, -12.6, 0.3], [P[6] + 1.5, -10.4, 4.6], [T_SCOOPC, COPP[0], COPP[2]], [P[8], 2.0, 6.4], [P[9], 8.6, 6.3], [T_CRASH, 10.6, 4.9], [T_CRASH + .45, 9.4, 5.7]];
function kfPos(t) { if (t <= KF[0][0]) return [KF[0][1], 0, KF[0][2]]; for (let k = 0; k < KF.length - 1; k++) { const a = KF[k], b = KF[k + 1]; if (t <= b[0]) { const u = (t - a[0]) / (b[0] - a[0]);
      const pa = KF[Math.max(0, k - 1)], pb = KF[Math.min(KF.length - 1, k + 2)]; const cr = (p0, p1, p2, p3) => .5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
      return [cr(pa[1], a[1], b[1], pb[1]), 0, cr(pa[2], a[2], b[2], pb[2])]; } } const l = KF[KF.length - 1]; return [l[1], 0, l[2]]; }
const fenceHop = z => { const d = Math.abs(z + 2.6); return d < 1.1 ? Math.cos(d / 1.1 * Math.PI / 2) * 1.35 : 0; };
function cartState(t) { const i = ph(t); let p = kfPos(t); if (i === 8) p = A3(p, [0, 0, Math.sin((t - P[8]) * 5) * .7]); const q = kfPos(t + .05); let q2 = i === 8 ? A3(q, [0, 0, Math.sin((t + .05 - P[8]) * 5) * .7]) : q;
  let yaw = yawOf(p, q2); if (Math.hypot(q2[0] - p[0], q2[2] - p[2]) < .002) yaw = -Math.PI / 2; if (t > T_CRASH) yaw = Math.PI / 2 - .5;
  const hop = (t > T_OFF + 1.3 && t < P[6] + 1.2) ? fenceHop(p[2]) : 0; const curb = Math.abs(p[2] - 1.9) < .4 ? .15 : 0; return { p: A3(p, [0, hop + curb, 0]), yaw, tilt: hop > 0 ? -.25 : 0 }; }
// hero dragged behind: dive pose, feet root behind the handle
function dragged(t, st) { const h = hero; const fw = [Math.sin(st.yaw), 0, Math.cos(st.yaw)]; const hd = cartW(HANDLE); const L = 3.05; h.root.p = [hd[0] - fw[0] * L, Math.max(.35, hd[1] - .45) + Math.sin(t * 13) * .12, hd[2] - fw[2] * L];
  h.root.r = [Math.PI / 2 - .05, st.yaw, 0]; h.body.r = [0, Math.PI, 0]; pose_(h, { sL: [-3.0, 0, .1], sR: [-2.7 + Math.sin(t * 20) * .4, 0, -.4], eL: [0, 0, 0], eR: [-.3, 0, 0] }); const a = t * 18; h.lL.r = [Math.sin(a) * .7, 0, -.3]; h.lR.r = [-Math.sin(a) * .7, 0, .3]; h.wob = .55;
  late.push(() => cuffs(wp(h.armL.end), cartW(HANDLE))); }
const seatW = l => cartW(l);
const inCart = (m, l, t, yaw, wave = 0) => { m.root.visible = true; late.push(() => { m.root.p = seatW(l); }); m.root.p = seatW(l); m.root.r = [0, yaw, 0]; sitIn(m, t, wave); };
// ---------- loop intro: the cart rolls in alone, squeaking; he watches from the sidewalk ----------
const IN0 = [15.5, 0, 8.2];
function intro(t) { const h = hero; const u = clamp((t + 1.6) / (T_BUMP + 1.6)); const p = lerp3(IN0, BUMP, u); cartAt(p, yawOf(IN0, BUMP) + Math.sin(t * 2.3) * .06);
  h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, p) * .5 + yawCam(HP) * .5, 0]; h.head.r = [0, .2, 0]; proud(h); return t > WD.nobody ? 'squint' : 'neutral'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; TIX.visible = false; PAD.visible = false; CUFF.visible = false; CUFFR.forEach(n => n.visible = false);
  pcar.root.visible = true; pcar.root.p = [PCX, 0, CZ]; pcar.root.r = [0, Math.PI / 2, 0]; pcar.l1.mat.em = .5; pcar.l2.mat.em = .5; HCAR.root.p = [CX0, 0, CZ]; SCR.visible = false; PSCR.visible = false;
  CHAIR.visible = true; CHAIR.p = NBP.slice(); CHAIR.r = [0, .3, 0]; MUG.visible = false; CART.visible = false; CART.s = [CS, CS, CS]; WHL[0].r = [0, 0, 0]; if (cop.cap) cop.cap.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const nbChair = (t, sip = 1) => { NB.root.visible = true; NB.root.p = A3(NBP, [0, .08, 0]); NB.root.r = [0, .3, 0]; sitPose(NB); pose_(NB, { sR: [-1.2 + Math.sin(t * 2) * .2 * sip, 0, -.3], eR: [-1.6, 0, 0] }); setFace(NB, 'closed'); MUG.visible = true; late.push(() => { MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; }); };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i >= 2) SCR.visible = true; if (i >= 10) PSCR.visible = true;
  if (i <= 4) nbChair(t);
  if (i === 0) face = intro(t);
  // L1: BUMP (tink) -> scratch; he zooms around the car and kneels at the scratch, horrified
  if (i === 1) { const bu = clamp((t - T_BUMP) / .3); cartAt(A3(BUMP, [Math.sin(bu * Math.PI) * .25, 0, Math.sin(bu * Math.PI) * .2]), yawOf(IN0, BUMP)); SCR.visible = t > T_BUMP;
    if (t < T_HRUN) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, BUMP), 0]; proud(h); face = t > T_BUMP ? 'wide' : 'squint'; }
    else if (t < T_HKNEEL) { const u = clamp((t - T_HRUN) / (T_HKNEEL - T_HRUN)); const a = [-1.7, 0, 4.95], b = [1.0, 0, 5.15]; const p = u < .55 ? lerp3(HP, a, u / .55) : lerp3(a, b, (u - .55) / .45); h.root.p = p; h.root.r = [0, u < .55 ? 0 : Math.PI / 2, 0]; wheelRun(h, t, 40, .6); face = 'scream'; late.push(() => stream(t, A3(p, [0, 1.3, 0]), u < .55 ? [0, 0, -1] : [-1, 0, 0], 3, 0, 14, .7, 2.5, .5)); }
    else { const kp = [1.0, 0, 5.2]; h.root.p = kp; h.root.r = [0, 1.45, 0]; kneel(h); pose_(h, { sL: [-.6, 0, .9], sR: [-1.2, 0, -.2], eL: [-1.2, 0, 0], eR: [-.4, 0, 0] }); h.head.r = [0, -.5, 0]; face = t > WD.scratch1 - .1 ? 'scream' : 'wide'; } }
  // L2: hit and FUCKING run: the cart slowly rolls away; he rage-hops and points after it
  if (i === 2) { const u = clamp((t - P[2] - .2) / (pend(2) - P[2])); const cp = lerp3(BUMP, CA, eio(u) * .85); cartAt(cp, -Math.PI / 2 + Math.sin(t * 3) * .05); const kp = [1.0, 0, 5.2];
    h.root.p = A3(kp, [0, t > WD.fucking1 - .1 ? Math.abs(Math.sin(t * 10)) * .5 : 0, 0]); h.root.r = [0, yawOf(kp, cp) + .7, 0]; if (t > WD.fucking1 - .1) { rage(h, t); face = 'scream'; } else { pointAt(h, t); face = 'squint'; } }
  const CAP = lerp3(BUMP, CA, .85);
  // L3: he dives at it and cuffs his wrist to the handle (CRIME #1)
  if (i === 3) { cartAt(CAP, -Math.PI / 2); const hd = cartW(HANDLE); const sp = [hd[0] + .7, 0, hd[2] + .45];
    if (t < T_ARR + .35) { const u = clamp((t - P[3]) / .5); const a = [1.0, 0, 5.2]; const p = lerp3(a, sp, eio(u)); h.root.p = A3(p, [0, Math.sin(u * Math.PI) * .9, 0]); h.root.r = [u < 1 ? Math.PI / 2 * Math.sin(u * Math.PI) : 0, yawOf(a, sp), 0]; pose_(h, { sL: [-2.8, 0, .2], sR: [-2.8, 0, -.2] }); face = 'scream'; }
    else { h.root.p = sp; h.root.r = [0, yawOf(sp, [-0.4, 3.4, 11.5]) - .3, 0]; pose_(h, { sL: [-1.1, 0, .2], eL: [-.3, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] }); face = t > T_CUFF ? 'grin' : 'squint'; if (t > T_CUFF) late.push(() => cuffs(wp(h.armL.end), cartW(HANDLE))); } }
  // L4: the cart takes off and drags him behind it, superman-style
  if (i === 4) { if (t < T_OFF) { cartAt(CAP, -Math.PI / 2); const hd = cartW(HANDLE); const sp = [hd[0] + .7, 0, hd[2] + .45]; h.root.p = sp; h.root.r = [0, yawOf(sp, [-0.4, 3.4, 11.5]) - .3, 0]; pose_(h, { sL: [-1.1, 0, .2], eL: [-.3, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] }); face = 'grin'; late.push(() => cuffs(wp(h.armL.end), cartW(HANDLE))); }
    else { const st = cartState(t); cartAt(st.p, st.yaw, st.tilt); dragged(t, st); face = 'scream'; hero.hat.r = [0, 0, -.32 + Math.sin(t * 20) * .3]; late.push(() => stream(t, A3(st.p, [0, 1.0, 0]), [-Math.sin(st.yaw), 0, -Math.cos(st.yaw)], 3.5, 0, 14, .8, 2.5, .45)); } }
  // L5: over the fence, through the neighbor's yard: the neighbor gets scooped into the basket (CRIME #2)
  if (i === 5 || i === 6 || (i === 7 && t < T_SCOOPC)) { const st = cartState(t); cartAt(st.p, st.yaw, st.tilt); dragged(t, st); face = 'scream'; late.push(() => stream(t, A3(st.p, [0, 1.0, 0]), [-Math.sin(st.yaw), 0, -Math.cos(st.yaw)], 3.5, 0, 14, .8, 2.5, .45));
    if (t < T_SCOOPN) nbChair(t, 0); else { const u = clamp((t - T_SCOOPN) / .25); if (u < 1) { NB.root.visible = true; NB.root.p = arc(A3(NBP, [0, .08, 0]), cartW([0, .45, .15]), u, 1.2); NB.root.r = [-u * 6, st.yaw, 0]; panic(NB, t); setFace(NB, 'scream'); }
      else { inCart(NB, [0, .45, .15], t, st.yaw); setFace(NB, 'wide'); pose_(NB, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); }
      const mu = clamp((t - T_SCOOPN) / .9); MUG.visible = true; MUG.p = arc(A3(NBP, [.2, 1.2, 0]), cartW([.1, .9, .15]), mu, 2.2); MUG.r = [mu * 9, 0, mu * 5]; if (mu >= 1) late.push(() => { MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; });
      const cu = clamp((t - T_SCOOPN) / .7); CHAIR.p = A3(NBP, [-cu * 1.2, Math.sin(cu * Math.PI) * 1.0, cu * .4]); CHAIR.r = [cu * 4, .3, cu * 3]; } }
  // L6: the cop sprints in, plants himself in the road, arms wide: TWEEET
  if ((i === 6 || i === 7) && t < T_SCOOPC) { cop.root.visible = true; if (t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const p = zipTo(cop, [8, 0, 6.6], COPP, u, 90); late.push(() => stream(t, A3(p, [.6, 1.3, 0]), [1, 0, 0], 4, 0, 16, .8, 2.5, .5)); setFace(cop, 'squint'); }
    else { cop.root.p = COPP.slice(); cop.root.r = [0, -Math.PI / 2 + .45, 0]; pose_(cop, { sL: [-1.5, 0, 1.3], sR: [-1.5, 0, -1.3], eL: [0, 0, 0], eR: [0, 0, 0] }); setFace(cop, t > T_SCOOPC - .5 ? 'scream' : 'talksq'); cop.body.p = [0, Math.abs(Math.sin(t * 9)) * .06, 0]; } }
  // L7: SCOOPED: the cop flips into the basket, on top of the neighbor (CRIME #3)
  if (i === 7 && t >= T_SCOOPC) { const st = cartState(t); cartAt(st.p, st.yaw, st.tilt); dragged(t, st); face = 'scream'; inCart(NB, [0, .45, .15], t, st.yaw, 1); setFace(NB, 'wide');
    late.push(() => { MUG.visible = true; MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; });
    const u = clamp((t - T_SCOOPC) / .35); if (u < 1) { cop.root.visible = true; cop.root.p = arc(COPP, cartW([0, .7, -.05]), u, 1.8); cop.root.r = [-u * 6.3, st.yaw, 0]; panic(cop, t); setFace(cop, 'scream'); }
    else { inCart(cop, [0, .62, -.28], t, st.yaw); pose_(cop, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); setFace(cop, Math.sin(t * 7) > 0 ? 'scream' : 'wide'); cop.wob = .5; } }
  // L8: three grown men: he climbs onto the back and rides it like a scooter; the wobbly wheel flaps, zigzag
  if (i === 8) { const st = cartState(t); cartAt(st.p, st.yaw, 0, Math.sin(t * 11) * .04); WHL[0].r = [0, Math.sin(t * 30) * .9, 0]; inCart(NB, [0, .45, .15], t, st.yaw, 1); setFace(NB, 'grin');
    late.push(() => { MUG.visible = true; MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; });
    inCart(cop, [0, .62, -.28], t, st.yaw); pose_(cop, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); setFace(cop, 'wide');
    if (t < T_CLIMB) dragged(t, st); else { h.root.p = cartW([0, .1, -.95]); late.push(() => { h.root.p = cartW([0, .1, -.95]); cuffs(wp(h.armL.end), cartW(HANDLE)); }); h.root.r = [0, st.yaw, 0]; pose_(h, { sL: [-1.3, 0, -.2], sR: [-1.3, 0, .2], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.r = [.2, 0, 0]; h.wob = .4; face = 'grin'; } }
  // L9: straight into the police car: CRASH, cop + hero fly over it, the neighbor stays in the basket
  if (i === 9) { const st = cartState(t); cartAt(st.p, st.yaw, 0, t < T_CRASH ? Math.sin(t * 11) * .04 : 0); WHL[0].r = [0, Math.sin(t * 30) * .9, 0]; inCart(NB, [0, .45, .15], t, st.yaw); setFace(NB, t > T_CRASH ? 'dizzy' : 'wide');
    late.push(() => { MUG.visible = true; MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; });
    if (t < T_CRASH) { inCart(cop, [0, .62, -.28], t, st.yaw); pose_(cop, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); setFace(cop, 'scream'); h.root.p = cartW([0, .1, -.95]); late.push(() => { h.root.p = cartW([0, .1, -.95]); cuffs(wp(h.armL.end), cartW(HANDLE)); }); h.root.r = [0, st.yaw, 0]; pose_(h, { sL: [-1.3, 0, -.2], sR: [-1.3, 0, .2] }); face = 'scream'; }
    else { const d = t - T_CRASH; burst(T_CRASH, t, [10.9, 1.0, 4.4], [.85, .82, .78], 0, 14, 1.8, 1.2); pcar.l1.mat.em = Math.sin(t * 20) > 0 ? 1 : .2; pcar.l2.mat.em = Math.sin(t * 20) > 0 ? .2 : 1; if (d < .3) pcar.root.p = [PCX, Math.sin(d / .3 * Math.PI) * .2, CZ];
      const u = clamp(d / .7); cop.root.visible = true; cop.root.p = arc([10.3, 1.4, 5.0], [PCX + .3, 1.65, CZ], u, 2.5); cop.root.r = [0, -1.2, 0]; if (u < 1) { cop.root.r = [u * 6, Math.PI / 2, 0]; panic(cop, t); setFace(cop, 'scream'); } else { sitPose(cop); setFace(cop, 'dizzy'); pose_(cop, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); }
      const v = clamp(d / .8); h.root.p = arc([10.0, .6, 5.3], [16.4, .25, 4.8], v, 3.0); h.root.r = v < 1 ? [v * 7, Math.PI / 2, 0] : [Math.PI / 2, Math.PI / 2 + .6, 0]; if (v < 1) panic(h, t); else pose_(h, { sL: [-2.9, 0, .4], sR: [-2.9, 0, -.4] }); face = v < 1 ? 'scream' : 'dizzy'; hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(clamp(d / 1.0) * Math.PI) * 1.4, HAT0[2]]; hero.hat.r = [0, d * 8, -.32]; } }
  // L10: the cop slides off the roof and slaps a ticket on his face, then points at the tiny scratch on the police car
  if (i >= 10) { const cp = A3(BUMP, [0, 0, 0]); const st = { p: [9.4, 0, 5.7], yaw: Math.PI / 2 - .5 }; if (i === 10) { cartAt(st.p, st.yaw); inCart(NB, [0, .45, .15], t, st.yaw); setFace(NB, 'dizzy'); late.push(() => { MUG.visible = true; MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; }); }
    pcar.l1.mat.em = Math.sin(t * 12) > 0 ? 1 : .2; pcar.l2.mat.em = Math.sin(t * 12) > 0 ? .2 : 1; }
  const HTP = [15.2, 0, 5.9], CTP = [13.3, 0, 5.6];
  if (i === 10) { cop.root.visible = true; const u = clamp((t - P[10]) / .4); cop.root.p = arc([PCX + .3, 1.65, CZ], CTP, u, .5); cop.root.r = [0, yawOf(CTP, HTP) + .5, 0]; PAD.visible = true; setFace(cop, 'squint');
    if (t < T_POINT) pose_(cop, { sL: [-1.2, 0, .2], eL: [-1.2, 0, 0], sR: [-1.1 + Math.sin(t * 30) * .15, 0, .3], eR: [-1.3, 0, 0] }); else { pose_(cop, { sR: [-1.5, 0, .9], eR: [0, 0, 0], sL: [-1.2, 0, .2], eL: [-1.2, 0, 0] }); setFace(cop, 'talksq'); }
    const hu = clamp((t - P[10]) / .5); h.root.p = lerp3([16.4, 0, 4.8], HTP, hu); h.root.r = [0, yawOf(HTP, CTP) + .9, 0]; proud(h); TIX.visible = t > T_TIX; face = t > T_POINT + .2 ? 'wide' : (t > T_TIX ? 'half' : 'dizzy'); }
  // L11: the cart (neighbor + mug inside, waving) quietly rolls away down the street; both watch it go
  if (i === 11) { const u = clamp((t - T_LEAVE) / (NEND - T_LEAVE + 1.2)); const p = lerp3([9.4, 0, 5.7], [3.0, 0, 7.6], u); const yw = -Math.PI / 2 - .3; cartAt(p, yw + Math.sin(t * 2.3) * .05); inCart(NB, [0, .45, .15], t, yw, 1); setFace(NB, 'grin');
    late.push(() => { MUG.visible = true; MUG.p = A3(wp(NB.armR.end), [0, .02, .08]); MUG.r = [0, 0, 0]; });
    cop.root.visible = true; cop.root.p = CTP.slice(); cop.root.r = [0, yawOf(CTP, p) + .3, 0]; PAD.visible = true; proud(cop); setFace(cop, 'neutral'); h.root.p = HTP.slice(); h.root.r = [0, yawOf(HTP, p) + .4, 0]; proud(h); TIX.visible = true; face = 'half'; }
  setFace(h, face); }
