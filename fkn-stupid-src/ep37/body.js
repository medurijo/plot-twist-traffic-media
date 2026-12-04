// ===================== EP37 scene: THE TRAFFIC CONE =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (x > 4.6 && x < 13.4 && Math.abs(z + 2.6) < .35) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- cones ----------
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.07, 1], [1e-4, 1]], 24));
const mkCone = () => { const c = new Node(); c.add(new Node('cone', { c: hex('#f07a2a'), out: .01, spec: .2 }, [0, .03, 0], [.46, .72, .46])); c.add(new Node('cyl', { c: hex('#f4f4f0'), out: 0 }, [0, .36, 0], [.29, .1, .29])); c.add(B('#e0602a', [0, .015, 0], [.56, .05, .56])); scene.add(c); return c; };
const NC = 104; const CONES = []; for (let k = 0; k < NC; k++) CONES.push(mkCone());
const SPOT = [0, 0, 3.4], CF = [3.15, 0, 3.4], CR = [-3.15, 0, 3.4];
const COPF = [-6.0, 0, .6], CCOP = [-5.15, 0, .6], WKP = [9.6, 0, 6.6], CWK = [8.75, 0, 6.6];
// the sea of cones: 0 front, 1 rear, 2 cop's, 3 worker's, 4.. scattered (some on the car)
const SEA = [CF, CR, CCOP, CWK]; for (let k = 4; k < NC; k++) { let p; if (k < 10) { p = [-1.6 + (k - 4) % 3 * 1.5, .9, 3.0 + Math.floor((k - 4) / 3) * .8]; } else { const gx = (k - 10) % 16, gz = Math.floor((k - 10) / 16); p = [-13 + gx * 2.0 + hsh(k, 1) * .9, 0, -1.6 + gz * 2.0 + hsh(k, 2) * .8]; if (Math.abs(p[0] - SPOT[0]) < 2.6 && Math.abs(p[2] - SPOT[2]) < 1.3) p[2] += 2.4; if (Math.hypot(p[0] - COPF[0], p[2] - COPF[2]) < 1.3) p[2] += 1.5; if (Math.hypot(p[0] - WKP[0], p[2] - WKP[2]) < 1.3) p[0] += 1.6; if (p[0] > -5 && p[0] < 1.5 && p[2] > 4.6 && p[2] < 10) p[0] += 7.5; } SEA.push(p); }
const DROPT = k => k < 4 ? 0 : WD.hundred - .3 + (k - 4) / (NC - 4) * 1.6;
// ---------- car ----------
const HCAR = car({ body: '#d8483c', stripe: '#f4f1e8' }); HCAR.l1.visible = HCAR.l2.visible = false; HCAR.root.children[1].visible = false; HCAR.root.children[2].visible = false; scene.add(HCAR.root);
HCAR.root.add(B('#2a2a30', [0, .9, .5], [1.6, .05, .6], { out: 0 })); HCAR.root.add(B('#9fd0e8', [0, 1.05, .9], [1.5, .35, .04], { out: 0 }, [-.3, 0, 0]));
// neighbor's garden: flower bed
const BED = new Node(null, null, [8.6, 0, -4.4]); BED.add(B('#6b4a36', [0, .08, 0], [3.2, .16, 1.6], { out: .01 })); const FLW = []; for (let k = 0; k < 18; k++) { const f = new Node(null, null, [-1.4 + (k % 6) * .56, .16, -.55 + Math.floor(k / 6) * .55]); f.add(B('#3f8a3a', [0, .2, 0], [.04, .4, .04], { out: 0 })); f.add(B(['#e3263a', '#ffd23a', '#e88ac8', '#f4f1e8'][k % 4], [0, .44, 0], [.16, .12, .16], { out: .006 })); BED.add(f); FLW.push(f); } scene.add(BED);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const HOSE = B('#3f9a48', [0, -.1, .25], [.06, .06, .5], { out: .004 }); NB.armR.end.add(HOSE);
const WK = man({ id: 'pilot', shape: 'disc', seed: 5, skin: '#e8b48f', shirt: '#f07a2a', stripe: '#f4e04a', pants: '#3a4a6a', shoe: '#2a2a30' }); scene.add(WK.root);
WK.head.add(new Node('cyl', { c: hex('#f4d02a'), out: .01, spec: .3 }, [0, .74, -.08], [.62, .12, .5])); WK.head.add(new Node('cyl', { c: hex('#f4d02a'), out: .01, spec: .3 }, [0, .8, -.08], [.46, .16, .36]));
const WSTK = new Node(null, null, [0, -.1, .3]); for (let k = 0; k < 4; k++) { const c = new Node(); c.add(new Node('cone', { c: hex('#f07a2a'), out: .01, spec: .2 }, [0, .03, 0], [.46, .72, .46])); c.add(new Node('cyl', { c: hex('#f4f4f0'), out: 0 }, [0, .36, 0], [.29, .1, .29])); c.p = [0, k * .12, 0]; WSTK.add(c); } WK.armL.end.add(WSTK); WSTK.r = [Math.PI, 0, 0];
const mkBeard = (m, z, y = .08) => { const n = new Node(null, null, [0, y, z]); n.add(B('#7a6450', [0, -.5, 0], [.34, 1, .2], { out: .01 })); m.head.add(n); return n; };
const HBRD = mkBeard(hero, .32), CBRD = mkBeard(cop, .5), WBRD = mkBeard(WK, .14, .3);
const PEOPLE = [hero, cop, NB, WK];
const HP0 = [-1.0, 0, 1.2];
const S0E = [6.0, 5.0, 11.5]; const yawCam = p => yawOf(p, S0E);
// ---------- poses ----------
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const salute = m => pose_(m, { sR: [-2.3, 0, -.9], eR: [-2.1, 0, 0], sL: [0, 0, .1] });
const drive = (m, t) => { sitPose(m); const a = Math.sin(t * 8); pose_(m, { sL: [-1.25, 0, .15 + a * .2], sR: [-1.25, 0, -.15 + a * .2], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); };
const frozen = (m, t, run = true) => { if (run) { m.lL.r = [-1.3, 0, -.1]; m.lR.r = [.7, 0, .1]; m.lL.k = 1.0; pose_(m, { sL: [-1.2, 0, .3], sR: [.8, 0, -.3], eL: [-1.2, 0, 0], eR: [-.3, 0, 0] }); m.body.r = [.3, 0, 0]; } m.root.p = A3(m.root.p, [Math.sin(t * 60) * .02, 0, 0]); m.wob = .02; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const setCar = (p, yaw, roll = 0) => { HCAR.root.visible = true; HCAR.root.p = p; HCAR.root.r = [roll, yaw, 0]; };
const inCar = (t, up = .35) => { late.push(() => { hero.root.p = wp(HCAR.root, [0, up, -.2]); hero.root.r = [0, HCAR.root.r[1], 0]; }); drive(hero, t); };
const coneAt = (k, p, r = [0, 0, 0], s = 1) => { const c = CONES[k]; c.visible = true; c.p = p.slice(); c.r = r; c.s = [s, s, s]; };
// path helper (car through the garden)
const GP = [[0, 0, 3.4], [4.2, 0, 1.0], [7.2, 0, -3.2], [10.2, 0, -4.4], [13.0, 0, -1.0], [15.2, 0, 2.6], [17.5, 0, 3.4]];
function pathAt(pts, u) { const n = pts.length - 1; const s = clamp(u) * n; const k = Math.min(n - 1, Math.floor(s)); const p = lerp3(pts[k], pts[k + 1], s - k); return [p, yawOf(pts[k], pts[k + 1])]; }
// ---------- timing ----------
const T_WIN = WD.someone - .3, T_DROP = WD.cone0, T_WOUT = WD.cone0 + .25;
const T_REACH = WD.cone1 - .2, T_FLINCH = WD.fucking1 - .15;
const T_D0 = P[2] + .2, T_D1 = pend(2) - .25, T_GARD = WD.garden - .05;
const T_W3 = WD.two - .4, T_DR3 = WD.two;
const T_LIFT = WD.carried - .1, T_UP = WD.car4 + .1, T_DOWN = pend(4) - .3, CARX = 6.6;
const T_CRUN = P[6] + .05, T_FRZ = WD.froze - .1;
const T_HZ = P[8] + .1, T_HZ1 = WD.cones8 + .1, T_PUT = WD.cone9, T_WFRZ = WD.him9;
const T_GUST = WD.wind, T_TIP = WD.over11 - .15, T_RUN = WD.ran - .2;
const T_GO = WD.drove13 - .2, T_BACK = WD.came - .1, T_PARK = WD.parked - .2, T_OUT = WD.parked + .15;
// ---------- loop intro ----------
function intro(t) { const h = hero; setCar(SPOT.slice(), Math.PI / 2); h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; let face = 'neutral'; pose_(h, { sL: [-.2, 0, .2], sR: [-.2, 0, -.2] });
  if (t < T_WIN) { h.head.r = [0, Math.sin(t * 1.3) * .2, 0]; }
  else if (t < T_DROP) { WK.root.visible = true; const p = zipTo(WK, [22, 0, 5.2], [CF[0] + .8, 0, CF[2] + .4], (t - T_WIN) / (T_DROP - T_WIN), 100); zipFx(t, p, [-1, 0, 0]); dust(t, p); setFace(WK, 'grin'); h.head.r = [0, .7, 0]; face = 'squint'; }
  else if (t < T_WOUT + .7) { WK.root.visible = true; const u = (t - T_WOUT) / .7; if (u < 0) { WK.root.p = [CF[0] + .8, 0, CF[2] + .4]; WK.root.r = [0, -Math.PI / 2, 0]; pose_(WK, { sR: [-1.2, 0, -.2] }); } else { const p = zipTo(WK, [CF[0] + .8, 0, CF[2] + .4], [24, 0, 7.2], u, 100); zipFx(t, p, [1, 0, -.1]); dust(t, p); } setFace(WK, 'grin'); h.head.r = [0, .7, 0]; face = 'wide'; }
  else { h.head.r = [0, .7, 0]; face = 'wide'; }
  if (t > T_DROP - .05) { const u = clamp((t - T_DROP + .05) / .2); coneAt(0, A3(CF, [0, (1 - eout(u)) * .5, 0])); }
  return face; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); CONES.forEach(c => { c.visible = false; c.s = [1, 1, 1]; }); HCAR.root.visible = false; DON.visible = false; NB.phone.visible = false; pcar.root.visible = false; HOSE.visible = false; WSTK.visible = false;
  for (const b of [HBRD, CBRD, WBRD]) { b.visible = false; b.s = [1, 1, 1]; } FLW.forEach(f => { f.visible = true; f.r = [0, 0, 0]; }); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const flattened = () => FLW.forEach((f, k) => { f.r = [1.4, k, 0]; });
const sea = (t, n1 = NC, skip = []) => { for (let k = 0; k < n1; k++) if (!skip.includes(k)) { const d = t - DROPT(k); if (d < 0) continue; const u = clamp(d / .25); coneAt(k, A3(SEA[k], [0, (1 - u * u) * 6, 0]), [0, k, (1 - u) * 2]); } };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i >= 3) flattened();
  if (i === 0) face = intro(t);
  // L1: reaches for the cone... stops an inch away. Tampering!
  if (i === 1) { setCar(SPOT.slice(), Math.PI / 2); coneAt(0, CF); const HP1 = [3.15, 0, 2.15]; const u = clamp((t - P[1]) / .4); h.root.p = lerp3(HP0, HP1, eout(u)); h.root.r = [0, 0, 0]; face = 'squint';
    if (u < 1) walkPose(h, t, 10, .6);
    else if (t < T_FLINCH) { const k = clamp((t - T_REACH) / .4); pose_(h, { sR: [-1.2 * k, 0, -.1], eR: [-.3 * k, 0, 0] }); h.root.r = [0, -.15, 0]; h.body.r = [.25 * k, 0, 0]; h.head.r = [.3 * k, 0, 0]; face = k > .6 ? 'wide' : 'squint'; h.sR.r = [h.sR.r[0] + Math.sin(t * 40) * .05 * k, 0, -.1]; }
    else { face = Math.sin(t * 22) > 0 ? 'scream' : 'squint'; rage(h, t); h.root.p = A3(HP1, [0, Math.abs(Math.sin(t * 14)) * .4, -Math.min(.8, (t - T_FLINCH) * 4)]); h.root.r = [0, yawCam(HP1), 0]; } }
  // L2: drives around it: through the neighbor's garden (CRIME #1); the neighbor gets launched into the passenger seat
  if (i === 2) { coneAt(0, CF); const u = t < T_GARD ? .45 * eio(clamp((t - T_D0) / (T_GARD - T_D0))) : .45 + .55 * clamp((t - T_GARD) / (T_D1 - T_GARD)); const [p, y] = pathAt(GP, u); setCar(p, y, Math.sin(t * 25) * .03 * (u > 0 && u < 1 ? 1 : 0)); inCar(t); face = u > .45 ? 'grin' : 'squint';
   
    if (t > T_GARD) { flattened(); burst(T_GARD, t, [8.8, .3, -4.2], [.45, .35, .25], 0, 16, 2.0, 1.6); }
    NB.root.visible = true; const NBG = [9.6, 0, -5.6]; const dn = t - T_GARD; if (dn < 0) { NB.root.p = NBG.slice(); NB.root.r = [0, -2.2, 0]; HOSE.visible = true; pose_(NB, { sR: [-1.3, 0, -.2] }); setFace(NB, 'neutral'); NB.head.r = [0, Math.sin(t * 2) * .2, 0]; if (dn > -.5) setFace(NB, 'wide'); }
    else if (dn < .65) { const v = dn / .65; NB.root.p = arc(NBG, wp(HCAR.root, [-.45, .3, -.3]), v, 3.5); NB.root.r = [v * 6.28, 0, v * 3]; setFace(NB, 'scream'); pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); NB.wob = .6; }
    else { late.push(() => { NB.root.p = wp(HCAR.root, [-.45, .3, -.3]); NB.root.r = [0, HCAR.root.r[1], 0]; }); sitPose(NB); setFace(NB, 'dizzy'); pose_(NB, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); } }
  // L3: next morning: two cones (worker zips in, drops the rear one)
  if (i === 3) { setCar(SPOT.slice(), Math.PI / 2); coneAt(0, CF); h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; face = 'squint'; pose_(h, { sL: [-.2, 0, .2], sR: [-.2, 0, -.2] });
    if (t < T_DR3) { WK.root.visible = true; const p = zipTo(WK, [-22, 0, 5.2], [CR[0] - .8, 0, CR[2] + .4], (t - T_W3) / (T_DR3 - T_W3), 100); if (t < T_W3) WK.root.visible = false; zipFx(t, p, [1, 0, 0]); dust(t, p); setFace(WK, 'grin'); }
    else { const u = clamp((t - T_DR3) / .2); coneAt(1, A3(CR, [0, (1 - eout(u)) * .5, 0])); const v = (t - T_DR3 - .25) / .7; if (v < 1) { WK.root.visible = true; const p = v < 0 ? [CR[0] - .8, 0, CR[2] + .4] : zipTo(WK, [CR[0] - .8, 0, CR[2] + .4], [-24, 0, 7.4], v, 100); if (v < 0) { WK.root.p = p; WK.root.r = [0, Math.PI / 2, 0]; } else zipFx(t, p, [-1, 0, 0]); setFace(WK, 'grin'); } face = 'wide'; h.head.r = [0, -.5, 0]; } }
  // L4: carries the car over them (CRIME #2)
  if (i === 4) { coneAt(0, CF); coneAt(1, CR); const hp0 = [0, 0, 1.6];
    if (t < T_UP) { const u = eout(clamp((t - T_LIFT) / (T_UP - T_LIFT))); h.root.p = lerp3(HP0, hp0, clamp((t - P[4]) / .2)); h.root.r = [0, yawCam(hp0) * .5, 0]; setCar(lerp3(SPOT, [0, 3.3, 2.1], u), Math.PI / 2, Math.sin(t * 30) * .03 * u); pose_(h, { sL: [-2.8 * u - .2, 0, .4], sR: [-2.8 * u - .2, 0, -.4], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); h.body.p = [0, -.1 * u, 0]; face = 'squint'; h.wob = .5; }
    else if (t < T_DOWN) { const u = clamp((t - T_UP) / (T_DOWN - T_UP)); const hp = lerp3(hp0, [CARX, 0, 1.6], u); h.root.p = hp; h.root.r = [0, Math.PI / 2, 0]; walkPose(h, t, 9, .7); pose_(h, { sL: [-3.0, 0, .4], sR: [-3.0, 0, -.4], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); setCar(A3(hp, [0, 3.3 + Math.sin(t * 9) * .08, .5]), Math.PI / 2, Math.sin(t * 7) * .06); face = 'grin'; h.head.r = [0, -.9, 0]; }
    else { const u = clamp((t - T_DOWN) / .2); h.root.p = [CARX, 0, 1.6]; h.root.r = [0, yawCam([CARX, 0, 1.6]), 0]; setCar([CARX, (1 - u) * 3.3, lerp(2.1, 3.4, u)], Math.PI / 2); if (u >= 1) { burst(T_DOWN + .2, t, [CARX, .2, 3.4], [.75, .72, .68], 0, 12, 1.4, .8); pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] }); face = 'grin'; } else { pose_(h, { sL: [-2.6, 0, .4], sR: [-2.6, 0, -.4] }); face = 'squint'; } } }
  // L5: next morning: a hundred FUCKING cones rain down everywhere
  if (i === 5) { setCar(SPOT.slice(), Math.PI / 2); sea(t, NC, [2, 3]); h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0), 0]; face = t < WD.hundred ? 'squint' : 'wide'; pose_(h, { sL: [-.2, 0, .2], sR: [-.2, 0, -.2] });
    if (t > WD.fucking2 - .1) { h.body.r = [-.2, 0, 0]; pose_(h, { sL: [-2.6, 0, .6], sR: [-2.6, 0, -.6] }); face = 'scream'; h.root.p = A3(HP0, [0, Math.abs(Math.sin(t * 12)) * .35, 0]); }
    for (let k = 4; k < NC; k += 9) burst(DROPT(k) + .25, t, A3(SEA[k], [0, .1, 0]), [.8, .76, .7], k % 16, k % 16 + 1, .5, .4); }
  if (i >= 6 && i <= 11) { setCar(SPOT.slice(), Math.PI / 2); sea(1e9, NC, i >= 6 && t < T_FRZ ? [2, 3] : i <= 8 ? [3] : []); }
  // L6: a cop sprints in to help... and froze
  if (i >= 6 && i <= 11) { cop.root.visible = true; DON.visible = true; }
  if (i === 6) { h.root.p = HP0.slice(); h.root.r = [0, yawOf(HP0, COPF), 0]; face = 'wide'; pose_(h, { sR: [-1.5, 0, -.2] });
    if (t < T_FRZ) { const u = clamp((t - T_CRUN) / (T_FRZ - T_CRUN)); const p = zipTo(cop, [-24, 0, COPF[2]], COPF, eout(u), 90); zipFx(t, p, [1, 0, 0]); dust(t, p); setFace(cop, 'squint'); }
    else { cop.root.p = COPF.slice(); cop.root.r = [0, Math.PI / 2, 0]; frozen(cop, t); setFace(cop, 'wide'); coneAt(2, CCOP); if (t < T_FRZ + .25) burst(T_FRZ, t, A3(COPF, [-.4, .1, 0]), [.85, .8, .72], 0, 10, 1.0, .6); } }
  // L7: a cone. rules are rules (cop salutes it, sweating; hero salutes too)
  if (i === 7) { cop.root.p = COPF.slice(); cop.root.r = [0, Math.PI / 2 + .55, 0]; if (t < WD.rules - .1) { frozen(cop, t); setFace(cop, 'wide'); } else { salute(cop); setFace(cop, 'squint'); cop.root.p = A3(COPF, [Math.sin(t * 50) * .015, 0, 0]); }
    h.root.p = [-4.4, 0, -.6]; h.root.r = [0, yawOf([-4.4, 0, -.6], [-1.6, 0, 5.4]), 0]; if (t > WD.rules2 - .1) { salute(h); face = 'squint'; } else { face = 'neutral'; h.head.r = [0, -.6, 0]; } }
  // L8: finds the guy with the cones (hops across the cone sea)
  if (i >= 8 && i <= 12) { WK.root.visible = true; WSTK.visible = i <= 9; }
  if (i >= 8 && i <= 11) { WK.root.p = WKP.slice(); WK.root.r = [0, -Math.PI / 2 + .5, 0]; pose_(WK, { sL: [-1.0, 0, .3], eL: [-1.4, 0, 0] }); setFace(WK, 'grin'); if (i === 8) WK.head.r = [0, Math.sin(t * 3) * .3, 0]; }
  if (i >= 7 && i <= 11) { cop.root.p = COPF.slice(); cop.root.r = [0, Math.PI / 2 + .55, 0]; if (i > 7) { salute(cop); setFace(cop, 'squint'); } }
  if (i === 8) { const u = clamp((t - T_HZ) / (T_HZ1 - T_HZ)); const a = [-4.4, 0, -.6], b = [CWK[0] - .9, 0, CWK[2] - .2]; const n = 4, s = u * n, k = Math.min(n - 1, Math.floor(s)); const pa = lerp3(a, b, k / n), pb = lerp3(a, b, (k + 1) / n);
    h.root.p = arc(pa, pb, s - k, 1.1); h.root.r = [0, yawOf(a, b), 0]; pose_(h, { sL: [-2.6, 0, .6], sR: [-2.6, 0, -.6] }); h.lL.r = [-1.2, 0, 0]; h.lR.r = [.5, 0, 0]; face = 'grin'; if (u >= 1) { h.root.p = b; resetPose(h); h.root.p = b; h.root.r = [0, Math.PI / 2, 0]; pose_(h, { sR: [-1.4, 0, -.2] }); face = 'squint'; } }
  // L9: puts a cone in front of him (CRIME #3); the worker freezes
  if (i === 9) { const b = [CWK[0] - .9, 0, CWK[2] - .2]; h.root.p = b; h.root.r = [0, Math.PI / 2, 0]; face = 'grin';
    if (t < T_PUT) { const k = clamp((t - P[9]) / .3); pose_(h, { sR: [-1.4, 0, -.2], eR: [-.3, 0, 0] }); late.push(() => coneAt(3, wp(hero.armR.end, [0, -.35, .1]))); h.body.r = [.2 * k, 0, 0]; }
    else { coneAt(3, A3(CWK, [0, (1 - clamp((t - T_PUT) / .15)) * .3, 0])); h.root.r = [0, yawOf(b, [4.2, 0, 12.2]), 0]; pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] }); }
    if (t > T_WFRZ) { WK.head.r = [0, 0, 0]; frozen(WK, t, false); pose_(WK, { sL: [-1.0, 0, .3], eL: [-1.4, 0, 0], sR: [-.5, 0, -.5] }); setFace(WK, 'wide'); } }
  // L10: nobody moved for three weeks: day/night, beards grow, pigeon-free stillness
  if (i >= 10 && i <= 11) { coneAt(3, CWK); h.root.p = [CWK[0] - .9, 0, CWK[2] - .2]; h.root.r = [0, -Math.PI / 2 + .3, 0]; coneAt(2, i === 11 && t > T_TIP ? CCOP : CCOP);
    pose_(WK, { sL: [-1.0, 0, .3], eL: [-1.4, 0, 0], sR: [-.5, 0, -.5] }); setFace(WK, i === 10 ? 'half' : 'wide'); frozen(WK, t, false); WSTK.visible = true;
    const g = i === 10 ? eio(clamp((t - P[10] - .3) / (pend(10) - P[10] - .6))) : 1; for (const b of [HBRD, CBRD, WBRD]) { b.visible = g > .02; b.s = [1, Math.max(.02, g * 1.1), 1]; }
    face = i === 10 ? 'half' : 'wide'; setFace(cop, i === 10 ? 'half' : 'squint'); h.head.r = [0, .3, 0]; }
  // L11: the wind blows one cone over (the cop's)
  if (i === 11) { late.push(() => stream(t, [-9, 1.2, .6], [1, 0, 0], 8, 0, 20, 1.6, 1.5, .5)); const u = clamp((t - T_TIP) / .35); coneAt(2, A3(CCOP, [u * .25, u > 0 ? Math.sin(u * Math.PI) * .2 + .2 * u : 0, 0]), [0, 0, -u * Math.PI / 2]);
    if (t > T_TIP + .3) { setFace(cop, 'wide'); cop.head.r = [.3, 0, 0]; pose_(cop, { sR: [-1.2, 0, -.2] }); } h.hat.r = [0, 0, -.32 + Math.sin(t * 9) * .15]; }
  // L12: everyone ran: cones fly back into the worker's stack, beards blow off
  if (i === 12) { setCar(SPOT.slice(), Math.PI / 2); const u = clamp((t - T_RUN) / .9);
    for (let k = 0; k < NC; k++) { const d = clamp(u * 1.6 - hsh(k, 7) * .6); if (d >= 1) continue; coneAt(k, arc(k === 2 ? A3(CCOP, [.25, .2, 0]) : SEA[k], [20, 3, 7], d, 3), [d * 8, k, d * 5]); }
    const wu = clamp((t - T_RUN - .1) / .8); WK.root.visible = wu < 1; WSTK.visible = true; const wp_ = zipTo(WK, WKP, [26, 0, 7], wu, 100); zipFx(t, wp_, [1, 0, 0]); setFace(WK, 'scream');
    const cu = clamp((t - T_RUN) / .6); cop.root.visible = cu < 1; DON.visible = true; const cp = zipTo(cop, COPF, [-26, 0, .6], cu, 120); zipFx(t, cp, [-1, 0, 0]); setFace(cop, 'scream');
    const hu = clamp((t - T_RUN - .2) / .5); const hp = zipTo(h, [CWK[0] - .9, 0, CWK[2] - .2], [-1.4, 0, 3.4], hu, 100); zipFx(t, hp, [-1, 0, -.3]); face = 'scream'; if (hu >= 1) { h.root.r = [0, Math.PI / 2, 0]; inCar(t); face = 'grin'; }
    if (t < T_RUN + .5) for (const [b, m] of [[HBRD, h], [CBRD, cop], [WBRD, WK]]) { b.visible = true; b.s = [1, 1.1, 1]; } }
  // L13: drives to work (zoom off +x), comes home (from -x), parks, gets out -> intro
  if (i === 13) { if (t >= T_OUT) face = intro(t - T_END);
    else { let p; if (t < T_GO) { p = SPOT.slice(); } else if (t < T_BACK) { const u = clamp((t - T_GO) / .5); p = [lerp(0, 40, u * u), 0, 3.4]; } else if (t < T_PARK) { const u = eout(clamp((t - T_BACK) / (T_PARK - T_BACK))); p = [lerp(-40, 0, u), 0, 3.4]; } else p = SPOT.slice();
      setCar(p, Math.PI / 2, t > T_PARK && t < T_PARK + .4 ? -.08 * Math.cos((t - T_PARK) * 20) * (1 - (t - T_PARK) / .4) : 0); if (Math.abs(p[0]) > 0.01 && Math.abs(p[0]) < 30) zipFx(t, A3(p, [0, -.5, 0]), [p[0] > 0 && t < T_BACK ? 1 : 1, 0, 0]);
      if (t < T_PARK + .15) { inCar(t); face = 'grin'; } else { const u = clamp((t - T_PARK - .15) / .2); h.root.p = arc([-.2, .35, 3.2], HP0, u, .9); h.root.r = [0, yawCam(HP0), 0]; face = 'grin'; } if (t > T_PARK) burst(T_PARK, t, [-1.8, .2, 3.4], [.75, .72, .68], 0, 10, 1.0, .6); } }
  setFace(h, face); }
