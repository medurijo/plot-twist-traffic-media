// ===================== EP47 scene: THE SNOWBALL =====================
const HAT0 = hero.hat.p.slice();
R.mesh('mound', Geo.lathe([[1e-4, 0], [.5, 0], [.47, .1], [.4, .3], [.29, .58], [.16, .84], [.05, .97], [1e-4, 1]], 28));
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.03, 1], [1e-4, 1]], 24));
lamp.visible = false; HYD.forEach(n => n.visible = false);
const SNOW = { c: hex('#f2f5fb'), out: .008, spec: .3, rim: .3 };
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
// hide the house front hedges (they hide people in the yard)
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const SNOWG = new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, [4, -.02, -5.0], [60, .08, 4.7]); scene.add(SNOWG);
const SNOWG2 = new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1 }, [4, -.03, 21], [60, .08, 14]); scene.add(SNOWG2);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- places ----------
const HY = [1.8, 0, -4.2], NBH = [7.0, 0, -4.2], CP = [4.4, 0, -3.5], HCN = [0.3, 0, -4.4], CANP = [1.15, 0, -4.0], WALLP = [0.4, 2.3, -6.7];
const HSH = [3.8, 0, -6.4], NSH = [5.0, 0, -6.4];
// ---------- side fence between the yards ----------
const FN = new Node(); scene.add(FN);
for (let k = 0; k <= 8; k++) FN.add(B('#f4f1e8', [4.4, .5, -4.7 - k * .27], [.09, 1.0, .12], { out: .01 }));
for (const y of [.35, .8]) FN.add(B('#e8e2d2', [4.4, y, -5.78], [.05, .1, 2.3], { out: .01 }));
FN.add(new Node('box', SNOW, [4.4, 1.02, -5.78], [.14, .06, 2.3]));
// ---------- forts ----------
const FTN = new Node(); FTN.p = [5.6, 0, -4.2]; scene.add(FTN);
FTN.add(new Node('box', SNOW, [0, .55, 0], [.55, 1.1, 2.2])); for (const z of [-.9, -.3, .3, .9]) FTN.add(new Node('box', SNOW, [0, 1.2, z], [.5, .26, .32]));
for (let k = 0; k < 6; k++) FTN.add(new Node('box', { c: hex('#dfe5ef'), out: 0 }, [.28, .2 + (k % 3) * .32, -.8 + (k >> 1) * .55 + (k % 2) * .2], [.02, .02, .4]));
const FTH = new Node(); FTH.p = [3.5, 0, -4.2]; scene.add(FTH);
FTH.add(new Node('box', SNOW, [0, .65, 0], [.8, 1.3, 2.7])); for (const z of [-.95, -.32, .32, .95]) FTH.add(new Node('box', SNOW, [0, 1.42, z], [.7, .3, .36]));
for (const z of [-1.3, 1.3]) { FTH.add(new Node('cyl', SNOW, [0, 1.1, z], [1.0, 1.1, 1.0])); for (let k = 0; k < 4; k++) FTH.add(new Node('box', SNOW, [Math.cos(k * 1.57) * .38, 2.32, z + Math.sin(k * 1.57) * .38], [.22, .26, .22])); }
const FLAG = new Node(null, null, [0, 2.2, 1.3]); FTH.add(FLAG); FLAG.add(B('#5a4a3a', [0, .6, 0], [.05, 1.2, .05], { out: .005 })); FLAG.add(B('#d8302c', [0, 1.0, -.3], [.03, .4, .6], { out: .006 }));
// ---------- cannon ----------
const CAN = new Node(); CAN.p = CANP.slice(); scene.add(CAN); const CANB = new Node(); CAN.add(CANB);
for (const z of [-.5, .5]) { CANB.add(new Node('cyl', { c: hex('#6b4a36'), out: .01 }, [0, .5, z], [1.0, .08, 1.0], [Math.PI / 2, 0, 0])); CANB.add(new Node('cyl', { c: hex('#2a2a30'), out: 0 }, [0, .5, z * 1.05], [.22, .1, .22], [Math.PI / 2, 0, 0])); }
CANB.add(B('#6b4a36', [0, .7, 0], [.9, .3, .75]));
const BAR = new Node(null, null, [0, 1.0, 0], null, [0, 0, .4]); CANB.add(BAR);
BAR.add(new Node('cyl', { c: hex('#2f5a35'), out: .012, spec: .5, rim: .3 }, [1.0, 0, 0], [.8, 1.25, .8], [0, 0, -Math.PI / 2]));
BAR.add(new Node('cyl', { c: hex('#d8302c'), out: .01, spec: .5 }, [2.2, 0, 0], [.95, .08, .95], [0, 0, -Math.PI / 2]));
BAR.add(new Node('cyl', { c: hex('#d8302c'), out: .01, spec: .5 }, [.1, 0, 0], [.9, .1, .9], [0, 0, -Math.PI / 2]));
BAR.add(new Node('cyl', { c: hex('#1b1b20'), out: 0 }, [2.26, 0, 0], [.55, .03, .55], [0, 0, -Math.PI / 2]));
BAR.add(new Node('ball', { c: hex('#2f5a35'), out: .012, spec: .5 }, [-.25, -.4, 0], [.8, .8, .8]));
// ---------- snowballs, splats, snowman bits ----------
const BALLS = []; for (let k = 0; k < 16; k++) { const n = new Node('ball', SNOW, [0, -5, 0], [.3, .3, .3]); n.visible = false; scene.add(n); BALLS.push(n); }
const BIG = new Node('ball', SNOW, [0, -5, 0], [.8, .8, .8]); scene.add(BIG);
const ballAt = (k, p, s = .3) => { const n = BALLS[k]; n.visible = true; n.p = [p[0], p[1] - s / 2, p[2]]; n.s = [s, s, s]; };
const SPL = new Node('ball', SNOW, [0, .3, .16], [.62, .5, .2]); hero.head.add(SPL);
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const NSPL = new Node('ball', SNOW, [0, .25, .22], [.5, .45, .2]); NB.head.add(NSPL);
const MND = new Node('mound', SNOW); scene.add(MND);
const SMB = new Node('ball', SNOW); scene.add(SMB); const SMM = new Node('ball', SNOW); scene.add(SMM);
const COAL = []; for (let k = 0; k < 3; k++) { const n = B('#1b1b20', [0, 0, 0], [.13, .13, .08], { out: 0 }); scene.add(n); COAL.push(n); }
const STK = []; for (let k = 0; k < 2; k++) { const n = new Node(); n.add(B('#5a3f2a', [0, 0, .5], [.07, .07, 1.0], { out: .005 })); n.add(B('#5a3f2a', [0, .15, .85], [.05, .05, .35], { out: .005 }, [-.7, 0, 0])); scene.add(n); STK.push(n); }
const CARROT = new Node('cone', { c: hex('#f07a22'), out: .008 }, [0, 0, 0], [.16, .5, .16]); scene.add(CARROT);
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const point = (h, t) => { pose_(h, { sR: [-1.6, 0, -.1], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const cheer = (h, t) => { pose_(h, { sL: [-2.3 + Math.sin(t * 20) * .2, 0, 1.1], sR: [-2.3 - Math.sin(t * 20) * .2, 0, -1.1], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.p = [0, Math.abs(Math.sin(t * 12)) * .25, 0]; h.wob = .4; };
const windup = (m, u) => { pose_(m, { sR: [lerp(-.3, 1.2, u), 0, -.5], eR: [-1.2 * u, 0, 0], sL: [-1.0 * u, 0, .5] }); m.body.r = [-.15 * u, -.4 * u, 0]; };
const follow = m => { pose_(m, { sR: [-1.9, 0, -.2], eR: [-.1, 0, 0], sL: [.3, 0, .5] }); m.body.r = [.3, .3, 0]; };
const behind = m => { pose_(m, { sL: [.9, 0, .25], eL: [-1.3, 0, 0] }); };
const crouchNB = () => { NB.root.p = [6.45, 0, -4.0]; NB.root.r = [0, -Math.PI / 2 + .6, 0]; NB.body.p = [0, -.45, 0]; NB.lL.k = NB.lR.k = 1.2; NB.lL.r = NB.lR.r = [-.6, 0, 0]; pose_(NB, { sL: [-1.6, 0, .4], sR: [-1.6, 0, -.4] }); };
// ---------- timing ----------
const S0E = [4.4, 5.0, 7.6]; const yawCam = p => yawOf(p, S0E);
const T_REL = WD.hit0 + .2, T_H0 = WD.snowball0 + .08, T_SHK = WD.assault - .15;
const T_THR = WD.back2 + .2, T_H1 = WD.face3 + .05;
const T_FN0 = P[4] + .15, T_FN1 = pend(4) - .25, T_FH0 = P[5] + .1, T_FH1 = WD.fort5 + .35, T_CAN = WD.cannon - .05;
const T_SHOT = WD.shot - .02, T_FHIT = T_SHOT + .42, T_WALL = WD.wall + .05;
const T_CA = WD.stop - .15, T_CL = T_CA + .45;
const T_F = WD.fired - .15, T_POPS = WD.fucking3 - .05, T_NOSE = WD.nose;
// ---------- the neighbor throws the first snowball (loop intro) ----------
const ballFrom = m => wp(m.armR.end, [0, -.12, 0]);
function heroIdle(t, h) { h.root.p = HY.slice(); h.root.r = [0, yawCam(HY) - .25, 0]; pose_(h, { sL: [.25, 0, .5], eL: [-1.8, 0, 0], sR: [.25, 0, -.5], eR: [-1.8, 0, 0] }); h.body.r = [0, 0, Math.sin(t * 4) * .05]; h.head.r = [0, Math.sin(t * 2) * .15, 0]; }
function intro(t) { const h = hero; heroIdle(t, h); let f = Math.sin(t * 5) > 0 ? 'grin' : 'closed';
  NB.root.visible = true; NB.root.p = NBH.slice(); NB.root.r = [0, yawOf(NBH, HY) + .45, 0];
  if (t < T_REL) { const u = clamp((t + .9) / (T_REL + .9)); if (u <= 0) pose_(NB, { sR: [.9, 0, -.25], eR: [-1.3, 0, 0] }); else windup(NB, eio(u)); setFace(NB, 'squint'); late.push(() => ballAt(0, ballFrom(NB))); }
  else if (t < T_H0) { const u = clamp((t - T_REL) / (T_H0 - T_REL)); follow(NB); setFace(NB, 'grin'); late.push(() => ballAt(0, arc(A3(NBH, [-.4, 2.3, .2]), wp(hero.head, [0, .45, .25]), u, 1.2))); }
  else { setFace(NB, Math.sin(t * 16) > 0 ? 'grin' : 'closed'); argue(NB, t, .5); NB.body.r = [-.2, 0, Math.sin(t * 20) * .1]; const d = t - T_H0; SPL.visible = true; h.body.r = [-.35 * Math.exp(-d * 4), 0, 0]; hero.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(clamp(d / .7) * Math.PI)) * .9, 0]); hero.hat.r = [0, 0, -.32 + (d < .7 ? d * 9 : 0)]; f = 'wide'; pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); burst(T_H0, t, wp(hero.head, [0, .5, .3]), [.95, .97, 1], 0, 10, 1.0, .6); }
  return f; }
function hideAll() { for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); BALLS.forEach(b => b.visible = false); BIG.visible = false; SPL.visible = false; NSPL.visible = false; MND.visible = false; SMB.visible = false; SMM.visible = false;
  COAL.forEach(c => c.visible = false); STK.forEach(c => c.visible = false); CARROT.visible = false; DON.visible = false; pcar.root.visible = false; NB.phone.visible = false;
  FTN.visible = false; FTH.visible = false; CAN.visible = false; FTN.s = [1, 1, 1]; FTN.r = [0, 0, 0]; FTH.s = [1, 1, 1]; CAN.s = [1, 1, 1]; CAN.p = CANP.slice(); CANB.r = [0, 0, 0]; FLAG.s = [1, 1, 1]; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function snowman(t) { const c = CP; SMB.visible = SMM.visible = true; const pop = eback(clamp((t - T_POPS) / .25)); const k = .85 + .15 * pop;
  SMB.p = [c[0], 0, c[2]]; SMB.s = [1.9 * k, 1.75 * k, 1.9 * k]; SMM.p = [c[0], 1.45 * k, c[2]]; SMM.s = [1.35 * k, 1.2 * k, 1.35 * k];
  cop.root.visible = true; cop.root.p = [c[0], .5 * k, c[2]]; cop.root.r = [0, .12, 0]; pose_(cop, { sL: [0, 0, .05], sR: [0, 0, -.05], eL: [0, 0, 0], eR: [0, 0, 0] }); cop.wob = .02;
  for (let j = 0; j < 3; j++) { COAL[j].visible = true; COAL[j].p = [c[0] + .08, (.55 + j * .4) * k + (j === 2 ? .45 : 0), c[2] + (j === 2 ? .62 : .93) * k]; }
  for (const [j, sg] of [[0, -1], [1, 1]]) { STK[j].visible = true; STK[j].p = [c[0] + sg * .55 * k, 2.0 * k, c[2]]; STK[j].r = [-.5 + Math.sin(t * 9 + j) * .12, sg * Math.PI / 2, 0]; } }
const carrotOn = () => late.push(() => { CARROT.visible = true; CARROT.p = wp(cop.head, [0, .2, .2]); CARROT.r = [Math.PI / 2, .12, 0]; });
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i >= 4 && i <= 14) { FTN.visible = true; if (i === 4) FTN.s = [1, Math.max(.001, eout(clamp((t - T_FN0) / (T_FN1 - T_FN0)))), 1]; if (i > 7 || (i === 7 && t >= T_FHIT)) { FTN.s = [1.15, .32, 1.1]; FTN.r = [0, 0, .12]; } }
  if (i >= 5 && i <= 14) { FTH.visible = true; if (i === 5) { FTH.s = [1, Math.max(.001, eout(clamp((t - T_FH0) / (T_FH1 - T_FH0)))), 1]; FLAG.s = [1, Math.max(.001, eback(clamp((t - T_FH1) / .3))), 1]; } }
  if (i >= 6 && i <= 14) { CAN.visible = true; if (i === 6) { const s = Math.max(.001, eback(clamp((t - T_CAN) / .35))); CAN.s = [s, s, s]; } }
  if (i === 0) face = intro(t);
  // L1: snow on the face -> shakes it off -> points: assault. FUCKING weapon (rage hop)
  if (i === 1) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, NBH) - .75, 0]; NB.root.visible = true; NB.root.p = NBH.slice(); NB.root.r = [0, yawOf(NBH, HY) + .45, 0]; argue(NB, t, .5); setFace(NB, Math.sin(t * 16) > 0 ? 'grin' : 'closed'); NB.body.r = [-.25, 0, Math.sin(t * 20) * .1];
    if (t < T_SHK) { SPL.visible = true; pose_(h, { sL: [-.4, 0, .7], sR: [-.4, 0, -.7] }); face = 'wide'; }
    else if (t < WD.fucking1 - .1) { h.head.r = [0, Math.sin(t * 40) * .4 * Math.exp(-(t - T_SHK) * 3), 0]; point(h, t); face = Math.sin(t * 15) > 0 ? 'talksq' : 'squint'; burst(T_SHK, t, wp(hero.head, [0, .5, .3]), [.95, .97, 1], 0, 10, 1.2, .5); }
    else { h.root.p = A3(HY, [0, Math.abs(Math.sin(t * 12)) * .55, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2: scoops snow, packs it, throws it back
  if (i === 2 || (i === 3 && t < T_H1)) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, NBH) - .55, 0];
    NB.root.visible = true; NB.root.p = NBH.slice(); NB.root.r = [0, yawOf(NBH, HY) + .45, 0]; argue(NB, t, .5); setFace(NB, Math.sin(t * 16) > 0 ? 'grin' : 'closed'); NB.body.r = [-.25, 0, Math.sin(t * 20) * .1];
    if (t < WD.threw) { h.body.r = [.85, 0, 0]; pose_(h, { sL: [-.9 + Math.sin(t * 25) * .2, 0, -.35], sR: [-.9 - Math.sin(t * 25) * .2, 0, .35], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); face = 'squint'; late.push(() => ballAt(1, lerp3(wp(hero.armL.end), wp(hero.armR.end), .5), .32)); }
    else if (t < T_THR) { windup(h, eout(clamp((t - WD.threw) / (T_THR - WD.threw)))); face = 'squint'; late.push(() => ballAt(1, ballFrom(hero), .32)); }
    else { const u = clamp((t - T_THR) / (T_H1 - T_THR)); follow(h); face = 'grin'; late.push(() => ballAt(1, arc(A3(HY, [.4, 2.3, .1]), wp(NB.head, [0, .45, .25]), u, 1.4), .32)); } }
  // L3: right in the face -> the neighbor flips backwards, legs up (CRIME #1)
  if (i === 3 && t >= T_H1) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, NBH) - .75, 0]; proud(h); face = 'grin'; const d = t - T_H1, u = eout(clamp(d / .35));
    NB.root.visible = true; NSPL.visible = true; NB.root.p = A3(NBH, [u * .6, Math.sin(clamp(d / .35) * Math.PI) * .6, 0]); NB.root.r = [-Math.PI / 2 * u, -Math.PI / 2, 0]; pose_(NB, { sL: [-2.6, 0, .8], sR: [-2.6, 0, -.8], lL: [-1.3 * u, 0, -.2], lR: [-1.1 * u, 0, .2] }); NB.wob = .5; setFace(NB, 'dizzy');
    NB.lL.r[0] += Math.sin(t * 25) * .3; NB.lR.r[0] -= Math.sin(t * 25) * .3; burst(T_H1, t, wp(NB.head, [0, .5, .3]), [.95, .97, 1], 0, 14, 1.4, .8); }
  // L4: the neighbor zips around building a snow fort
  if (i === 4) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, NBH) - .6, 0]; pose_(h, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] }); face = 'neutral'; NB.root.visible = true;
    if (t < T_FN1) { const z = -4.2 + Math.sin(t * 14) * 1.2; NB.root.p = [6.25, 0, z]; NB.root.r = [0, Math.cos(t * 14) > 0 ? 0 : Math.PI, 0]; runPose(NB, t, 34); pose_(NB, { sL: [-1.2, 0, .3], sR: [-1.2, 0, -.3] }); setFace(NB, 'squint'); late.push(() => stream(t, A3(NB.root.p, [0, 1.0, 0]), [0, 0, -Math.cos(t * 14)], 1.6, 0, 12, .4, 2.5, .5)); if (Math.floor(t * 8) % 2 === 0) burst(Math.floor(t * 8) / 8, t, [5.7, .5, z], [.95, .97, 1], 0, 6, .7, .5); }
    else { crouchNB(); setFace(NB, 'grin'); } }
  // L5/L6: the neighbor peeks over his fort
  if (i >= 5 && i <= 6) { NB.root.visible = true; crouchNB(); NB.body.p = [0, -.4, 0]; setFace(NB, i === 6 && t > T_CAN ? 'scream' : 'wide'); if (i === 6 && t > T_CAN) NB.body.r = [0, 0, Math.sin(t * 30) * .1]; }
  // L5: he zips around building a much bigger fort with towers + flag
  if (i === 5) { if (t < T_FH1) { const z = -4.2 + Math.sin(t * 13) * 1.6; h.root.p = [2.65, 0, z]; h.root.r = [0, Math.cos(t * 13) > 0 ? 0 : Math.PI, 0]; runPose(h, t, 34); pose_(h, { sL: [-1.2, 0, .3], sR: [-1.2, 0, -.3] }); face = 'squint'; late.push(() => stream(t, A3(hero.root.p, [0, 1.0, 0]), [0, 0, -Math.cos(t * 13)], 1.6, 0, 12, .4, 2.5, .5)); if (Math.floor(t * 8) % 2 === 0) burst(Math.floor(t * 8) / 8, t, [3.4, .5, z], [.95, .97, 1], 0, 6, .8, .5); }
    else { h.root.p = [2.3, 0, -2.9]; h.root.r = [0, yawOf([2.3, 0, -2.9], [9, 4, 4]), 0]; proud(h); face = 'grin'; } }
  // L6: a FUCKING cannon pops up
  if (i === 6) { const hp = [.35, 0, -3.1]; h.root.p = hp; h.root.r = [0, yawOf(hp, [5, 4, 6]) + .2, 0]; if (t < T_CAN) { proud(h); face = 'grin'; } else { cheer(h, t); face = Math.sin(t * 20) > 0 ? 'scream' : 'grin'; } }
  // L7/L8: first shot: the fort explodes, the neighbor flies; the recoil launches the hero into his own wall
  if (i === 7 || i === 8) { NB.root.visible = true;
    if (t < T_FHIT) { crouchNB(); setFace(NB, 'scream'); }
    else { const d = t - T_FHIT, u = clamp(d / .6); NB.root.p = arc([6.45, 0, -4.0], [8.2, 0, -4.4], u, 1.6); NB.root.r = [-Math.PI / 2 * eout(u), -Math.PI / 2, 0]; pose_(NB, { sL: [-2.6, 0, .9], sR: [-2.6, 0, -.9] }); NB.lL.r = [-1.2, 0, -.2]; NB.lR.r = [-.9, 0, .2]; NB.wob = .5; setFace(NB, 'dizzy'); NSPL.visible = true;
      burst(T_FHIT, t, [5.6, 1.0, -4.2], [.95, .97, 1], 0, 16, 3.2, 1.8); }
    if (t >= T_SHOT && t < T_FHIT) { BIG.visible = true; const u = clamp((t - T_SHOT) / (T_FHIT - T_SHOT)); late.push(() => { const m0 = wp(BAR, [2.3, 0, 0]); BIG.p = arc(m0, [5.6, .6, -4.2], u, .8); BIG.p[1] -= .4; }); }
    const rc = t >= T_SHOT ? Math.exp(-(t - T_SHOT) * 4) : 0; CAN.p = A3(CANP, [-rc * .9, 0, 0]); CANB.r = [0, 0, rc * .25];
    if (t < T_SHOT) { h.root.p = HCN.slice(); h.root.r = [0, yawOf(HCN, [5, 3, 5]), 0]; pose_(h, { sR: [-1.2, 0, -.3], eR: [-.3, 0, 0], sL: [-.4, 0, .6] }); face = 'grin'; }
    else if (t < T_WALL) { const u = clamp((t - T_SHOT) / (T_WALL - T_SHOT)); h.root.p = arc(HCN, WALLP, u, 6.5); h.root.r = [u * 9, Math.PI * .1, u * 3]; pose_(h, { sL: [-2.6, 0, .9], sR: [-2.6, 0, -.9] }); h.lL.r = [-.6, 0, -.4]; h.lR.r = [.4, 0, .4]; h.wob = .6; face = 'scream'; hero.hat.p = A3(HAT0, [0, .3, 0]);
      if (u < .2) burst(T_SHOT, t, A3(CANP, [2.4, 2.0, 0]), [.95, .95, .95], 0, 12, 1.4, .6); }
    else { const d = t - T_WALL, sl = clamp((d - .35) / 1.0); h.root.p = [WALLP[0], WALLP[1] * (1 - eio(sl)), WALLP[2]]; h.root.r = [0, 0, 0]; pose_(h, { sL: [-.2, 0, 2.2], sR: [-.2, 0, -2.2], eL: [0, 0, 0], eR: [0, 0, 0], lL: [0, 0, -.35], lR: [0, 0, .35] }); h.wob = .08; face = 'dizzy';
      h.root.s = [1 + .25 * Math.exp(-d * 8), 1 - .2 * Math.exp(-d * 8), .6]; if (sl >= 1) { h.root.s = [1, 1, 1]; h.body.p = [0, -.43, 0]; h.lL.r = [-1.5, 0, -.3]; h.lR.r = [-1.5, 0, .3]; h.lL.k = h.lR.k = 0; }
      burst(T_WALL, t, A3(WALLP, [0, 1.2, .3]), [.95, .97, 1], 0, 12, 1.6, .5); } }
  // L9: the cop sprints in along the sidewalk, hops the fence, stops between the forts: TWEET
  if (i >= 9) NB.root.visible = true;
  if (i === 9) { const hp = [.6, 0, -4.9]; h.root.p = hp; h.root.r = [0, yawOf(hp, [4, 3, 6]), 0]; face = 'dizzy'; h.body.r = [0, 0, Math.sin(t * 6) * .15]; h.head.r = [0, 0, Math.sin(t * 7) * .2];
    const np = [7.0, 0, -4.4]; NB.root.p = np; NB.root.r = [0, yawOf(np, [4, 3, 6]), 0]; setFace(NB, 'dizzy'); NB.body.r = [0, 0, -Math.sin(t * 6) * .15]; NSPL.visible = true; cop.root.visible = true;
    if (t < T_CA) { const u = clamp((t - P[9]) / (T_CA - P[9])); cop.root.p = [lerp(-14, 4.4, u), 0, .3]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p); }
    else if (t < T_CL) { const u = clamp((t - T_CA) / (T_CL - T_CA)); cop.root.p = arc([4.4, 0, .3], CP, u, 1.8); cop.root.r = [0, Math.PI, 0]; pose_(cop, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); cop.lL.r = [-1.2, 0, 0]; cop.lR.r = [.6, 0, 0]; setFace(cop, 'grin'); }
    else { cop.root.p = CP.slice(); cop.root.r = [0, 0, 0]; pose_(cop, { sL: [-.1, 0, 1.45], sR: [-.1, 0, -1.45], eL: [0, 0, 0], eR: [0, 0, 0] }); setFace(cop, Math.sin(t * 18) > 0 ? 'scream' : 'squint'); cop.body.p = [0, Math.abs(Math.sin(t * 10)) * .15, 0]; cop.wob = .35; } }
  // L10: he stands right in the middle; both sides fire
  if (i === 10) { cop.root.visible = true; cop.root.p = CP.slice(); cop.root.r = [0, 0, 0]; const u = clamp((t - T_F - .3) / (pend(10) - T_F - .3));
    if (t < T_F) { pose_(cop, { sL: [-.1, 0, 1.45], sR: [-.1, 0, -1.45], eL: [0, 0, 0], eR: [0, 0, 0] }); setFace(cop, 'grin'); cop.body.r = [-.1, 0, 0]; }
    else { pose_(cop, { sL: [-1.2 + Math.sin(t * 30) * .8, 0, 1.2], sR: [-1.2 - Math.sin(t * 30) * .8, 0, -1.2] }); cop.wob = .5; setFace(cop, 'scream'); cop.body.r = [0, Math.sin(t * 25) * .3, 0];
      if (u > 0) { MND.visible = true; MND.p = A3(CP, [0, -.05, 0]); MND.s = [2.0 * eout(u), 2.7 * u, 2.0 * eout(u)]; } }
    h.root.p = HCN.slice(); h.root.r = [0, yawOf(HCN, [5, 3, 5]), 0]; face = t > T_F ? 'scream' : 'squint'; pose_(h, { sR: [-1.2, 0, -.3], eR: [-.3, 0, 0], sL: [-.4, 0, .6] });
    const np = [6.6, 0, -4.4]; NB.root.p = np; NB.root.r = [0, yawOf(np, CP) + .5, 0]; setFace(NB, t > T_F ? 'scream' : 'squint');
    if (t >= T_F) { const ph_ = ((t - T_F) * 4) % 1; if (ph_ < .5) windup(NB, ph_ * 2); else follow(NB); NB.wob = .5;
      for (let k = 0; k < 8; k++) { const t0 = T_F + k * .25, uu = (t - t0) / .32; if (uu >= 0 && uu <= 1) late.push(() => ballAt(k, arc(A3(np, [-.3, 2.2, .1]), A3(CP, [.3, 1.2 + hsh(k, 1) * 1.2, .2]), uu, .6))); if (uu > 1 && uu < 1.8) burst(t0 + .32, t, A3(CP, [.4, 1.5, .3]), [.95, .97, 1], 0, 5, .6, .4); }
      for (let k = 0; k < 4; k++) { const t0 = T_F + k * .5, uu = (t - t0) / .3; if (uu >= 0 && uu <= 1) late.push(() => ballAt(8 + k, arc(wp(BAR, [2.3, 0, 0]), A3(CP, [-.3, 1.1 + hsh(k, 2), .1]), uu, .3), .6)); if (uu > 1 && uu < 1.6) burst(t0 + .3, t, A3(CP, [-.4, 1.3, .3]), [.95, .97, 1], 6, 14, 1.0, .6); }
      const rc = Math.exp(-(((t - T_F) * 2) % 1) * 6); CAN.p = A3(CANP, [-rc * .35, 0, 0]); } }
  // L11: the cop became a FUCKING snowman (CRIME #3)
  if (i >= 11) snowman(t);
  if (i === 11) { setFace(cop, t < T_POPS ? 'scream' : (Math.sin(t * 3) > 0 ? 'wide' : 'squint')); if (t < T_POPS) { MND.visible = true; MND.p = A3(CP, [0, -.05, 0]); MND.s = [2.0, 2.7, 2.0]; SMB.visible = SMM.visible = false; COAL.forEach(c => c.visible = false); STK.forEach(c => c.visible = false); } else burst(T_POPS, t, A3(CP, [0, 1.5, .3]), [.95, .97, 1], 0, 16, 2.4, 1.0);
    const hp = [2.2, 0, -2.9]; h.root.p = hp; h.root.r = [0, yawOf(hp, [4.4, 3.4, 6.6]), 0]; const np = [6.4, 0, -3.0]; NB.root.p = np; NB.root.r = [0, yawOf(np, [4.4, 3.4, 6.6]), 0];
    if (t > T_POPS) { cheer(h, t); cheer(NB, t + .3); face = 'grin'; setFace(NB, 'grin'); } else { proud(h); face = 'wide'; setFace(NB, 'wide'); } }
  // L12: they give him a carrot nose
  if (i === 12) { setFace(cop, t < T_NOSE ? 'worry' : 'squint'); const a = [6.3, 0, -2.75], b = [5.25, 0, -2.85]; const u = clamp((t - P[12]) / (T_NOSE - .25 - P[12]));
    h.root.p = lerp3(a, b, eio(u)); h.root.r = [0, yawOf(b, A3(CP, [0, 0, .3])) + .8, 0]; if (u < 1) walkPose(h, t, 12, .8); pose_(h, { sR: [-1.5, 0, -.1], eR: [-.2, 0, 0] }); face = t > T_NOSE ? 'grin' : 'squint';
    if (t < T_NOSE) late.push(() => { CARROT.visible = true; CARROT.p = wp(hero.armR.end, [0, -.12, 0]); CARROT.r = [Math.PI / 2, yawOf(b, CP) - .3, 0]; }); else carrotOn();
    const np = [6.9, 0, -3.8]; NB.root.p = np; NB.root.r = [0, yawOf(np, [3.8, 3.2, 6.2]), 0]; if (t > T_NOSE) { cheer(NB, t); setFace(NB, 'grin'); } else { proud(NB); setFace(NB, 'neutral'); } }
  // L13: peace: handshake over the fence (snowman cop's eyes dart)
  if (i === 13 || i === 14) { carrotOn(); setFace(cop, Math.sin(t * 3) > 0 ? 'wide' : 'squint'); cop.head.r = [0, Math.sin(t * 3) * .3, 0];
    h.root.p = HSH.slice(); h.root.r = [0, Math.PI / 2 - .55, 0]; NB.root.p = NSH.slice(); NB.root.r = [0, -Math.PI / 2 + .55, 0];
    const sh = t > WD.shook - .1 ? Math.sin(t * 22) * .18 : 0; pose_(h, { sR: [-1.35 + sh, 0, .35], eR: [-.15, 0, 0], sL: [.1, 0, .3] }); pose_(NB, { sR: [-1.35 - sh, 0, .35], eR: [-.15, 0, 0], sL: [.1, 0, .3] }); face = 'grin'; setFace(NB, 'grin'); }
  // L14: but the neighbor had one more snowball (behind his back)
  if (i === 14) { behind(NB); setFace(NB, t > WD.more - .1 ? 'squint' : 'grin'); late.push(() => ballAt(0, wp(NB.armL.end, [0, -.12, 0]))); }
  setFace(h, face); }
