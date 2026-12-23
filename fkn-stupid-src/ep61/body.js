// ===================== EP61 scene: SECRET SANTA =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.p[0] > 12.5 && n.p[0] < 14.5 && z > 1 && z < 2) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
scene.children.forEach(n => { if (n.p && n.p[0] > -10.4 && n.p[0] < -8.0 && n.p[2] > -2.3 && n.p[2] < -1.5) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.02]; };
const BX = (c, p, s, r, o = {}) => new Node('box', Object.assign({ c: hex(c), out: .01, spec: .1, rim: .05 }, o), p, s, r);
const kpath = (pts, u) => { const n = pts.length - 1; const f = clamp(u) * n; const k = Math.min(n - 1, Math.floor(f)); return lerp3(pts[k], pts[k + 1], f - k); };
// ---------- places ----------
const HP = [-0.6, 0, -4.5], CP = [1.5, 0, -4.4], BXG = [0.45, 0, -3.85];
const S0E = [0.6, 3.8, 4.2], S0T = [-0.4, 1.6, -4.5]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- present ----------
const PR = new Node(null, null, [0, 0, 0]); scene.add(PR);
const PRB = new Node(null, null, [0, 0, 0]); PR.add(PRB);
PRB.add(BX('#e3263a', [0, .3, 0], [.68, .6, .68], null, { spec: .3 })); PRB.add(BX('#ffd23a', [0, .3, 0], [.7, .6, .14], null, { spec: .6 })); PRB.add(BX('#ffd23a', [0, .3, 0], [.14, .6, .7], null, { spec: .6 }));
const PRG = BX('#fff2a0', [0, .58, 0], [.6, .04, .6], null, { em: 1, out: 0, noShadow: 1 }); PRB.add(PRG);
const PRL = new Node(null, null, [0, .6, 0]); PR.add(PRL); PRL.add(BX('#e3263a', [0, .06, 0], [.76, .13, .76], null, { spec: .3 })); PRL.add(BX('#ffd23a', [0, .065, 0], [.78, .14, .15], null, { spec: .6 })); PRL.add(BX('#ffd23a', [0, .065, 0], [.15, .14, .78], null, { spec: .6 }));
for (const sg of [-1, 1]) PRL.add(new Node('ball', { c: hex('#ffd23a'), out: .01, spec: .6 }, [sg * .13, .1, 0], [.26, .2, .16], [0, 0, sg * .6]));
PRL.add(new Node('ball', { c: hex('#ffd23a'), out: .01, spec: .6 }, [0, .12, 0], [.12, .12, .12]));
// ---------- slip of paper ----------
const SLIP = new Node(null, null, [0, -.12, .1]); SLIP.add(BX('#fbf8f2', [0, 0, 0], [.32, .24, .02], null, { out: .005 })); for (const y of [.05, -.01, -.07]) SLIP.add(BX('#2a2a30', [0, y, .012], [.22, .025, .005], null, { out: 0 })); hero.armR.end.add(SLIP);
const SLIPF = new Node(null, null, [0, 0, 0]); SLIPF.add(BX('#fbf8f2', [0, 0, 0], [.32, .24, .02], null, { out: .005 })); scene.add(SLIPF);
// ---------- confetti ----------
const CONF = []; for (let k = 0; k < 60; k++) { const n = BX(['#e3263a', '#ffd23a', '#3fb24a', '#3a7be0', '#f08aa8', '#ffffff'][k % 6], [0, 0, 0], [.14, .14, .02], null, { out: 0, noShadow: 1, em: .3 }); n.visible = false; scene.add(n); CONF.push(n); }
function confetti(t, t0, c, n0, n1, up = 4, life = 2.2) { const d = t - t0; if (d < 0 || d > life) return; for (let k = n0; k < n1; k++) { const q = CONF[k]; q.visible = true; const a = hsh(k, 1) * 6.283, v = .8 + hsh(k, 2) * 1.6, u = up * (.6 + hsh(k, 3) * .6);
  q.p = [c[0] + Math.cos(a) * v * d, c[1] + u * d - 3.2 * d * d + Math.sin(d * 6 + k) * .1, c[2] + Math.sin(a) * v * d]; if (q.p[1] < .02) q.p[1] = .02; q.r = [d * 7 + k, d * 5, d * 3]; } }
// ---------- people ----------
const PEOPLE = [hero, cop];
const WHS = new Node(null, null, [0, -.1, .08]); WHS.add(BX('#c8c8d0', [0, 0, 0], [.08, .08, .2], null, { spec: .9 })); cop.armL.end.add(WHS);
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const panic = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 25) * .3, 0, 1.1], sR: [-2.3 - Math.sin(t * 25) * .3, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.wob = .5; };
const sitG = (m, p, yaw) => { m.root.visible = true; m.root.p = p; m.root.r = [0, yaw, 0]; sitPose(m); m.body.p = [0, -.72, 0]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
const holdP = m => { const y = m.root.r[1]; return A3(m.root.p, [Math.sin(y) * .62, 1.12 + m.body.p[1], Math.cos(y) * .62]); };
const holdPose = m => pose_(m, { sL: [-1.05, 0, .32], sR: [-1.05, 0, -.32], eL: [-.55, 0, 0], eR: [-.55, 0, 0] });
const readPose = m => pose_(m, { sR: [-1.0, 0, -.3], eR: [-.75, 0, 0], sL: [-.2, 0, .3] });
function carry(m) { holdPose(m); PR.visible = true; PR.p = holdP(m); PR.r = [0, m.root.r[1], 0]; }
const point = (m, t) => pose_(m, { sR: [-1.6, 0, -.2], eR: [-.1, 0, 0], sL: [-.3 + Math.sin(t * 14) * .2, 0, .5], eL: [-1.2, 0, 0] });
const yH = () => yawOf(HP, CP) - .7, yC = () => yawOf(CP, HP) + .7;
// ---------- timing ----------
const T_DROP = WD.present1 + .05, T_HIDE = WD.hid, T_SPIN = WD.himself2 - .1, T_FOUND = WD.found, T_JOY = WD.fucking2 - .1;
const T_COPIN = P[4] + .05, T_COPST = WD.sprinted + .5, T_GIVE = WD.gave5 + .2, T_GAVE = WD.gave7, T_LID = WD.opened + .1;
const COPPATH = [[-15, 0, .5], [-1.4, 0, .5], [-1.4, 0, -2.8], CP];
// ---------- loop intro: reading the slip that was in the box; the cop takes the empty box and leaves ----------
const T_UP = -3.0, T_COPOUT = -1.45;
function intro(tt) { const h = hero; let face = 'neutral';
  if (tt < T_UP) { const sH = [-0.4, 0, -4.2]; sitG(h, sH, yawCam(sH) + .5); PR.visible = true; PR.p = BXG.slice(); PR.r = [0, .3, 0]; PRL.visible = false; PRG.mat.em = .6;
    const sC = [1.4, 0, -4.1]; sitG(cop, sC, yawCam(sC) - .5); setFace(cop, 'wide'); pose_(cop, { sL: [-.5, 0, .4], sR: [-.5, 0, -.4] });
    if (tt < -3.6) { pose_(h, { sR: [-1.3, 0, -.6], eR: [-.3, 0, 0] }); face = 'wide'; } else { readPose(h); SLIP.visible = true; face = 'wide'; } return face; }
  SLIP.visible = true; const d = tt - T_UP; const u = clamp(d / .3); h.root.p = lerp3([-0.4, 0, -4.2], HP, u); h.root.r = [0, yawCam(HP) + .2, 0]; readPose(h); h.head.r = [.25, 0, 0]; face = tt > -2.3 ? 'squint' : 'wide';
  if (u < 1) h.body.p = [0, -.72 * (1 - u), 0];
  if (tt < T_COPOUT) { cop.root.visible = true; const cpp = [0.6, 0, -4.9]; const cu = clamp(d / .35); cop.root.p = lerp3([1.4, 0, -4.1], cpp, cu); cop.root.r = [0, yawOf(cpp, HP) + .4, 0]; if (cu < 1) cop.body.p = [0, -.72 * (1 - cu), 0]; cop.head.r = [.35, 0, 0];
    setFace(cop, tt > -2.0 ? 'squint' : 'wide'); PR.visible = true; PR.p = BXG.slice(); PR.r = [0, .3, 0]; PRL.visible = false; PRG.mat.em = .4;
    if (tt > -2.0) pose_(cop, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }); }
  else if (tt < -.75) { const v = (tt - T_COPOUT) / (-.75 - T_COPOUT); const path = [[0.6, 0, -4.9], BXG, [-1.4, 0, -2.8], [-1.4, 0, .5], [-15, 0, .5]]; cop.root.visible = true; const q = kpath(path, v); const s = Math.min(3, Math.floor(v * 4));
    cop.root.p = q; cop.root.r = [0, yawOf(path[s], path[s + 1]), 0]; wheelRun(cop, tt, 90, .7); setFace(cop, 'closed'); if (v > .25) { PR.visible = true; PRL.visible = false; PR.p = holdP(cop); PR.r = [0, cop.root.r[1], 0]; holdPose(cop); } else { PR.visible = true; PR.p = BXG.slice(); PRL.visible = false; }
    late.push(() => stream(tt, A3(q, [0, 1.3, 0]), sub(path[s], path[s + 1]), 3.0, 0, 14, .8, 2.5, .5)); }
  return face; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; CONF.forEach(n => n.visible = false);
  PR.visible = false; PR.s = [1, 1, 1]; PR.r = [0, 0, 0]; PRL.visible = true; PRL.p = [0, .6, 0]; PRL.r = [0, 0, 0]; PRG.mat.em = 0; SLIP.visible = false; SLIPF.visible = false; WHS.visible = false; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function copStand(face = 'neutral') { cop.root.visible = true; cop.root.p = CP.slice(); cop.root.r = [0, yC(), 0]; setFace(cop, face); }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0 && t < P[0] + .01) face = intro(t);
  // L0: reads the slip: it's his own name. FUCKING: rage hop, slip flaps
  if (i === 0 && t >= P[0] + .01) { SLIP.visible = true; h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .2, 0]; readPose(h); h.head.r = [.25, 0, 0]; face = t > WD.drew + .3 ? 'wide' : 'squint';
    if (t > WD.fucking1 - .1) { const d = t - WD.fucking1 + .1; const hop = Math.abs(Math.sin(d * 9)) * (d < 1.2 ? 1 : 0); h.root.p = A3(HP, [0, hop * .6, 0]); pose_(h, { sR: [-2.0 + Math.sin(t * 30) * .3, 0, -.6], eR: [-.3, 0, 0], sL: [-.4, 0, 1.0] }); h.head.r = [0, 0, 0]; face = 'scream'; h.wob = .5;
      const hu = clamp(d / 1.1); hero.hat.p = [HAT0[0], HAT0[1] + Math.sin(hu * Math.PI) * 2.3, HAT0[2]]; hero.hat.r = [0, hu * 12, -.32]; } }
  // L1: present drops from the sky into his arms
  if (i === 1) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) + .2, 0];
    if (t < T_DROP) { const u = clamp((t - P[1] - .2) / (T_DROP - P[1] - .2)); h.head.r = [-.45, 0, 0]; holdPose(h); face = u > .1 ? 'wideup' : 'grin'; PR.visible = true; const hp = holdP(h); PR.p = A3(hp, [0, 12 * (1 - u * u), 0]); PR.r = [t * 3, t * 2, 0]; }
    else { const d = t - T_DROP; carry(h); const sq = Math.exp(-d * 6) * Math.sin(d * 30) * .3; PR.s = [1 + sq * .6, 1 - sq, 1 + sq * .6]; h.body.p = [0, -Math.exp(-d * 8) * .25, 0]; PR.p = holdP(h); face = 'grin'; } }
  // L2: hides it behind his back... from himself: spins around trying to see it
  if (i === 2) { h.root.p = HP.slice(); let yaw = yawCam(HP) + .2;
    if (t < T_HIDE + .3) { carry(h); face = 'squint'; }
    else { if (t > T_SPIN) yaw += (t - T_SPIN) * 9; h.root.r = [0, yaw, 0]; pose_(h, { sL: [.7, 0, .25], sR: [.7, 0, -.25], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); face = t > T_SPIN ? 'wide' : 'squint'; h.head.r = [0, t > T_SPIN ? 0 : Math.sin(t * 10) * .5, 0];
      PR.visible = true; PR.p = A3(h.root.p, [-Math.sin(yaw) * .5, .9, -Math.cos(yaw) * .5]); PR.r = [0, yaw, 0]; if (t > T_SPIN) late.push(() => stream(t, A3(h.root.p, [0, 1.4, 0]), [Math.cos(yaw), 0, -Math.sin(yaw)], 1.2, 0, 10, .9, 2, .4)); }
    h.root.r = [0, yaw, 0]; }
  // L3: found it: stops, the present drops out behind him; turns, joy jump: FUCKING surprise!, confetti
  if (i === 3) { h.root.p = HP.slice(); const y0 = yawCam(HP) + .2; const gp = A3(HP, [.8, 0, .55]);
    if (t < T_FOUND) { const yaw = y0 + (t - T_SPIN) * 9 * Math.max(0, 1 - (t - P[3]) / (T_FOUND - P[3])); h.root.r = [0, yaw, 0]; pose_(h, { sL: [.7, 0, .25], sR: [.7, 0, -.25] }); face = 'dizzy'; PR.visible = true; PR.p = A3(HP, [-Math.sin(yaw) * .5, .9, -Math.cos(yaw) * .5]); PR.r = [0, yaw, 0]; }
    else if (t < T_JOY) { const d = t - T_FOUND; h.root.r = [0, y0 + .5, 0]; PR.visible = true; const u = clamp(d / .3); PR.p = A3(lerp3(A3(HP, [0, .9, -.5]), gp, u), [0, 0, 0]); PR.p[1] = lerp(.9, 0, u * u); PR.r = [0, u * 2, 0]; face = d > .4 ? 'wide' : 'dizzy'; pose_(h, { sL: [-.4, 0, .6], sR: [-.4, 0, -.6] }); h.head.r = [.3, -.4, 0]; }
    else { const d = t - T_JOY; const u = clamp(d / .25); h.root.p = lerp3(HP, A3(gp, [-.5, 0, -.1]), u); h.root.r = [0, y0, 0]; const hop = Math.abs(Math.sin(d * 7)) * (d < 1.5 ? 1 : .2); h.root.p = A3(h.root.p, [0, hop * .9, 0]);
      pose_(h, { sL: [-2.25, 0, 1.15], sR: [-2.25, 0, -1.15], eL: [0, 0, 0], eR: [0, 0, 0] }); h.wob = .15; face = 'scream'; PR.visible = true; PR.p = A3(h.root.p, [0, 3.2 + Math.abs(Math.sin(d * 5.5)) * .9, 0]); PR.r = [0, y0 + Math.sin(t * 9) * .3, 0]; confetti(t, T_JOY + .05, A3(h.root.p, [0, 2.8, 0]), 0, 60, 4.5, 2.5); } }
  // L4: the cop sprints in through the gate, TWEET, points: fraud
  if (i === 4) { h.root.p = HP.slice(); h.root.r = [0, yH(), 0]; carry(h); face = t > T_COPST ? 'worry' : 'grin'; cop.root.visible = true; WHS.visible = true;
    if (t < T_COPST) { const u = clamp((t - T_COPIN) / (T_COPST - T_COPIN)); const q = kpath(COPPATH, u); const s = Math.min(2, Math.floor(u * 3)); cop.root.p = q; cop.root.r = [0, yawOf(COPPATH[s], COPPATH[s + 1]), 0]; wheelRun(cop, t, 90, .7); setFace(cop, 'squint'); late.push(() => stream(t, A3(q, [0, 1.3, 0]), sub(COPPATH[s], COPPATH[s + 1]), 3.5, 0, 16, .8, 2.5, .5)); if (t < T_COPIN) cop.root.visible = false; }
    else { copStand('talksq'); const d = t - T_COPST; if (d < .7) pose_(cop, { sL: [-2.0, 0, .2], eL: [-1.8, 0, 0], sR: [-.3, 0, -.4] }); else { point(cop, t); WHS.visible = false; setFace(cop, Math.sin(t * 14) > 0 ? 'talksq' : 'squint'); } cop.root.p = A3(CP, [0, Math.abs(Math.sin(d * 6)) * (d < .5 ? .3 : 0), 0]); } }
  // L5: he hands the present to the cop; cop melts (aww)
  if (i === 5) { const hp2 = lerp3(HP, [0.1, 0, -4.45], clamp((t - P[5]) / .4)); h.root.p = hp2; h.root.r = [0, yawOf(hp2, CP) - .95, 0]; copStand('neutral');
    if (t < T_GIVE) { carry(h); const u = clamp((t - P[5] - .3) / (T_GIVE - P[5] - .3)); PR.p = lerp3(holdP(h), holdP(cop), u * .5); face = 'grin'; pose_(cop, { sL: [-.3, 0, .4], sR: [-.3, 0, -.4] }); setFace(cop, 'squint'); }
    else { carry(cop); pose_(h, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); face = 'grin'; setFace(cop, 'grin'); cop.head.r = [0, 0, Math.sin(t * 4) * .15]; cop.body.r = [0, 0, Math.sin(t * 4) * .06]; } }
  // L6: BRIBING AN OFFICER: cop rage hop with the present
  if (i === 6) { h.root.p = [0.1, 0, -4.45]; h.root.r = [0, yawOf(h.root.p, CP) - .95, 0]; pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); face = 'wide'; copStand('scream'); const d = t - P[6]; cop.root.p = A3(CP, [0, Math.abs(Math.sin(d * 9)) * .55, 0]); carry(cop); PR.p = A3(holdP(cop), [0, Math.sin(t * 25) * .05, 0]); cop.wob = .5; }
  // L7: the cop shoves it back
  if (i === 7) { h.root.p = [0.1, 0, -4.45]; h.root.r = [0, yawOf(h.root.p, CP) - .95, 0]; copStand('squint');
    if (t < T_GAVE) { carry(cop); const u = clamp((t - P[7]) / (T_GAVE - P[7])); PR.p = lerp3(holdP(cop), holdP(h), u * u); pose_(cop, { sL: [-1.3, 0, .3], sR: [-1.3, 0, -.3], eL: [-.1, 0, 0], eR: [-.1, 0, 0] }); face = 'wide'; pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); }
    else { carry(h); face = 'grin'; h.body.p = [0, -Math.exp(-(t - T_GAVE) * 8) * .2, 0]; PR.p = holdP(h); pose_(cop, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9], eL: [-1.6, 0, 0], eR: [-1.6, 0, 0] }); setFace(cop, 'grin'); } }
  // L8: BRIBING A CIVILIAN: he points at the cop; cop hands up
  if (i === 8) { h.root.p = [0.1, 0, -4.45]; h.root.r = [0, yawOf(h.root.p, CP) - .95, 0]; copStand('wide'); PR.visible = true; PR.p = A3(h.root.p, [-.5, 0, .3]); PR.r = [0, .4, 0];
    point(h, t); face = Math.sin(t * 14) > 0 ? 'talksq' : 'squint'; h.body.p = [0, Math.abs(Math.sin(t * 7)) * .1, 0]; pose_(cop, { sL: [-2.3, 0, 1.0], sR: [-2.3, 0, -1.0], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); cop.body.r = [-.15, 0, 0]; cop.wob = .4; }
  // L9: passing it back and forth all night, faster and faster
  if (i === 9) { const A = [-0.6, 0, -4.4], Bc = [1.6, 0, -4.3]; h.root.p = A; h.root.r = [0, yawOf(A, Bc) - .6, 0]; cop.root.visible = true; cop.root.p = Bc; cop.root.r = [0, yawOf(Bc, A) + .6, 0];
    holdPose(h); holdPose(cop); const d = t - P[9]; const ph_ = d * (1.6 + d * .55); const k = Math.floor(ph_), f = ph_ - k; const from = k % 2 ? cop : hero, to = k % 2 ? hero : cop; PR.visible = true; PR.p = arc(holdP(from), holdP(to), f, .7 + .2 * Math.sin(k)); PR.r = [f * 4 + k, f * 3, 0];
    const tired = clamp((t - WD.fucking3 + .3) / 1.2); face = tired > .5 ? 'half' : (f < .5 ? 'grin' : 'squint'); setFace(cop, tired > .5 ? 'half' : (f < .5 ? 'squint' : 'grin')); h.wob = cop.wob = .35;
    if (t > WD.fucking3 - .1 && t < WD.fucking3 + .6) { face = 'scream'; setFace(cop, 'scream'); } h.body.r = [tired * .15, 0, 0]; cop.body.r = [tired * .15, 0, 0]; }
  // L10: Christmas morning: they sit, open it together: lid pops, glow, confetti
  if (i === 10) { const sH = [-0.4, 0, -4.2], sC = [1.4, 0, -4.1]; sitG(h, sH, yawCam(sH) + .5); sitG(cop, sC, yawCam(sC) - .5); PR.visible = true; PR.p = BXG.slice(); PR.r = [0, .3, 0];
    if (t < T_LID) { face = 'half'; setFace(cop, 'half'); pose_(h, { sR: [-1.1, 0, -.7], eR: [-.2, 0, 0] }); pose_(cop, { sL: [-1.1, 0, .7], eL: [-.2, 0, 0] }); h.head.r = [Math.sin(t * 2) * .1 + .1, 0, 0]; }
    else { const d = t - T_LID; PRL.p = [0, .6 + d * 6 - d * d * 4, 0]; PRL.r = [d * 8, d * 3, 0]; if (PRL.p[1] < .6 && d > .5) PRL.visible = false; PRG.mat.em = 1; confetti(t, T_LID, A3(BXG, [0, .7, 0]), 0, 60, 5, 2.4);
      face = 'wide'; setFace(cop, 'wide'); pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); pose_(cop, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); h.body.r = [-.2, 0, 0]; cop.body.r = [-.2, 0, 0]; } }
  if (i === 11) face = intro(t - T_END);
  setFace(h, face); }
