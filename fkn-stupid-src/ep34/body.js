// ===================== EP34 scene: THE ICICLE =====================
const HAT0 = hero.hat.p.slice();
R.mesh('mound', Geo.lathe([[1e-4, 0], [.5, 0], [.47, .1], [.4, .3], [.29, .58], [.16, .84], [.05, .97], [1e-4, 1]], 28));
R.mesh('icl', Geo.lathe([[1e-4, 0], [.5, 0], [.44, .2], [.3, .5], [.15, .78], [.05, .95], [1e-4, 1]], 14));
lamp.visible = false; HYD.forEach(n => n.visible = false);
const SNOW = { c: hex('#f2f5fb'), out: .008, spec: .3, rim: .3 };
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
const SNOWG = new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1, c2: hex('#e2e8f2'), pat: 6, ps: 2.5 }, [4, -.02, -5.0], [60, .08, 4.7]); scene.add(SNOWG);
const SNOWG2 = new Node('box', { c: hex('#eef2f8'), out: 0, spec: .15, rim: .1 }, [4, -.03, 21], [60, .08, 14]); scene.add(SNOWG2);
const setPole = (n, a, b, w = .05) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const L = Math.hypot(...d) || 1e-3; n.visible = true; n.p = lerp3(a, b, .5); n.s = [w, w, L]; n.r = [-Math.asin(clamp(d[1] / L, -1, 1)), Math.atan2(d[0], d[2]), 0]; };
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- house, gutter, roof snow ----------
const HOUSE = scene.children.find(n => n.p && Math.abs(n.p[0]) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3);
const HBODY = HOUSE.children[0], HB_C = HBODY.mat.c.slice(); let HFAC = null, HFAC_C = null;
const RSN = (x0) => { const n = new Node('box', SNOW, [x0, 5.24 + .707 * .2, -8.27 + .707 * .2], [6.7, .26, 3.55], [Math.PI / 4, 0, 0]); scene.add(n); return n; };
scene.children.filter(n => n.p && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3 && Math.abs(n.p[0]) > .01).forEach(h => RSN(h.p[0]));
const ROOFS = RSN(0); const RS0 = ROOFS.p.slice(); const DSL = [0, -.707, .707];
const GUT = B('#9aa3ad', [0, 3.9, -6.8], [6.5, .16, .22], { out: .01, spec: .5 }); scene.add(GUT);
const GX0 = -3.0, NIC = 30, IC = [], ICL = []; const ICM = { c: hex('#cdeeff'), a: .82, spec: .95, rim: .75, em: .18, out: .006, noShadow: 1 };
for (let k = 0; k < NIC; k++) { const n = new Node('icl', Object.assign({}, ICM), [GX0 + k * .207, 3.84, -6.8], [.2, 1, .2], [Math.PI, 0, 0]); n.visible = false; scene.add(n); IC.push(n); ICL.push(.45 + hsh(k, 1) * .95); }
const K1 = 16, K2 = [12, 20]; ICL[K1] = 1.15; ICL[12] = 1.0; ICL[20] = 1.05; ICL[7] = 1.3; ICL[10] = 1.0;
const ICX = k => GX0 + k * .207;
const setIc = (k, len, w = 1) => { const n = IC[k]; if (len <= .01) { n.visible = false; return; } n.visible = true; n.p = [ICX(k), 3.84, -6.8]; n.s = [.21 * w * clamp(len / .5, .4, 1), len, .21 * w * clamp(len / .5, .4, 1)]; n.r = [Math.PI, 0, 0]; };
const FALL = new Node('icl', Object.assign({}, ICM), [0, 0, 0], [.21, 1.15, .21]); scene.add(FALL);
const SPR = new Node('icl', Object.assign({}, ICM), [0, 0, 0], [.42, 2.1, .42]); scene.add(SPR);
const DROP = new Node('mound', { c: hex('#cdeeff'), a: .85, spec: .95, rim: .7, em: .2, out: .004, noShadow: 1 }); scene.add(DROP);
const NOSE = new Node('icl', Object.assign({}, ICM), [.08, .5, .2], [.09, .4, .09], [Math.PI, 0, 0]); hero.head.add(NOSE);
// broom (long, extends the right arm)
const BRM = new Node(); BRM.add(new Node('cyl', { c: hex('#c98a4a'), out: .008 }, [0, -.85, 0], [.06, .85, .06])); BRM.add(B('#e3263a', [0, -1.75, 0], [.5, .28, .16], { out: .01 })); BRM.add(B('#2a2a30', [0, -1.94, 0], [.5, .12, .14], { out: 0 })); hero.armR.end.add(BRM);
// handheld thermostat
const THS = new Node(null, null, [0, -.12, .12]); THS.add(B('#f4f1e8', [0, 0, 0], [.42, .5, .12], { out: .012 })); THS.add(new Node('cyl', { c: hex('#e3263a'), out: .008 }, [0, .03, .07], [.26, .04, .26], [Math.PI / 2, 0, 0])); THS.add(B('#1b1b20', [0, .1, .1], [.03, .12, .02], { out: 0 })); THS.add(B('#3a3842', [0, -.19, .065], [.3, .07, .01], { out: 0 })); hero.armR.end.add(THS);
const TNG = B('#e0506a', [0, 0, 0], [.1, .1, 1], { out: .01 }); scene.add(TNG);
const MND = new Node('mound', SNOW); scene.add(MND);
const IB = new Node('box', { c: hex('#bfe8ff'), a: .45, spec: .95, rim: .7, em: .08, out: .012, noShadow: 1 }); scene.add(IB);
const SMK = []; for (let k = 0; k < 8; k++) { const n = new Node('box', { c: [.55, .55, .6], a: .6, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.5, .5, .5]); n.visible = false; scene.add(n); SMK.push(n); }
const CHIM = [1.9, 6.5, -10.1];
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const shiver = (m, t) => { m.body.p = [Math.sin(t * 60) * .04, 0, 0]; pose_(m, { sL: [-.6, 0, -.5], eL: [-1.9, 0, 0], sR: [-.6, 0, .5], eR: [-1.9, 0, 0] }); m.wob = .05; };
// ---------- timing ----------
const IYAW = 1.05; const H0 = [0.6, 0, -4.4], HB = [0.75, 0, -5.4], CP = [-1.0, 0, -4.5], MC = [-.15, 0, -4.5];
const T_POKE = WD.off2, T_BONK = WD.broom + .15, T_G1 = WD.two, T_G2 = WD.two + .3;
const T_W = [WD.whacked, WD.whacked + .4, WD.gutter4];
const T_SP0 = WD.icicles5 - .05, T_SPR = WD.icicles5 + .3;
const T_CA = WD.help - .1, T_JMP = WD.licked - .1, T_STK = WD.licked + .12;
const T_HOT = WD.heat - .1, T_DROP = WD.melted + .2;
const T_OFF = P[11] + .55, T_HIT = WD.onto + .05;
const T_SHAT = WD.fucking3, T_ZOOM = P[13] + .25, T_FRZ = WD.froze;
const heatF = t => { const i = ph(t); if (i === 8) return clamp((t - T_HOT) / 1.0); if (i === 9) return 1; if (i === 10 || i === 11) return 1 - clamp((t - P[10]) / 2.5); return 0; };
const nightF = t => { const i = ph(t); if (i === 12) return clamp((t - P[12]) / .5); if (i === 13) return 1 - clamp((t - P[13]) / .6); return 0; };
// main icicle length through the loop (grows back after the drop freezes)
const growLen = tAbs => tAbs < T_FRZ ? 0 : ICL[K1] * eout(clamp((tAbs - T_FRZ) / (T_END - T_FRZ)));
// ---------- loop intro: hero stares up at one icicle ----------
function intro(t) { const h = hero; h.root.p = H0.slice(); h.root.r = [0, IYAW, 0]; h.head.r = [-.55, -.2, 0]; pose_(h, { sL: [0, 0, .15], sR: [0, 0, -.15] });
  setIc(K1, t < 0 ? growLen(t + T_END) : ICL[K1]); let f = Math.sin(t * 2.2) > .93 ? 'closed' : 'up'; if (t > WD.gutter0 + .2) { f = 'squint'; h.head.r = [-.45, .3, 0]; } return f; }
function hideAll() { for (const m of [hero, cop]) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); IC.forEach(n => n.visible = false); FALL.visible = false; SPR.visible = false; DROP.visible = false; NOSE.visible = false; BRM.visible = false; THS.visible = false; TNG.visible = false;
  MND.visible = false; MND.mat.c = SNOW.c.slice(); IB.visible = false; SMK.forEach(n => n.visible = false); DON.visible = false; pcar.root.visible = false; GUT.p = [0, 3.9, -6.8]; ROOFS.visible = true; ROOFS.p = RS0.slice(); ROOFS.r = [Math.PI / 4, 0, 0];
  if (!HFAC) { HFAC = HOUSE.children.find(n => n.mat && (n.mat.tex === 'siding' || n.mat.tex === 'brick')); if (HFAC) HFAC_C = HFAC.mat.c.slice(); } }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); heatLook(t); return L; }
function heatLook(t) { const k = heatF(t); HBODY.mat.c = lerp3(HB_C, [1, .42, .25], k * .75); if (HFAC) HFAC.mat.c = lerp3(HFAC_C, [1, .42, .25], k * .75);
  if (k > 0) { for (let j = 0; j < SMK.length; j++) { const q = SMK[j]; const f = (t * 1.3 + j / SMK.length) % 1; q.visible = true; q.p = [CHIM[0] + Math.sin(j * 2.1 + t) * .3 * f, CHIM[1] + f * 3.2, CHIM[2] + f * .8]; const s = (.4 + f * 1.3) * k; q.s = [s, s, s]; q.mat.a = .6 * (1 - f) * k; q.mat.c = [.5, .5, .55]; } } }
const icRow = (t, n, len = 1) => { for (let k = 0; k < NIC; k++) if (n(k)) setIc(k, ICL[k] * len); };
function cascade(t) { const u = clamp((t - WD.thirty) / .55); for (let k = 0; k < NIC; k++) { const kk = Math.abs(k - K1); const s = clamp(u * 1.4 - kk / NIC * 1.4 + .1); if (k === 7 && t > T_SP0) continue; setIc(k, ICL[k] * eback(s)); } }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  // persistent icicles by phase
  if (i === 1 || (i === 2 && t < T_POKE)) setIc(K1, ICL[K1]);
  if (i === 3) { setIc(K2[0], ICL[K2[0]] * eback(clamp((t - T_G1) / .25))); setIc(K2[1], ICL[K2[1]] * eback(clamp((t - T_G2) / .25))); }
  if (i === 4) { setIc(K2[0], ICL[K2[0]]); setIc(K2[1], ICL[K2[1]]); }
  if (i === 5) cascade(t);
  if (i >= 6 && i <= 8) icRow(t, k => k !== 7);
  if (i === 9) { const m = 1 - clamp((t - P[9]) / .9); icRow(t, k => k !== 7, m); if (m > 0) for (let k = 0; k < 8; k++) { const q = puffs[k]; const f = (t * 2.2 + hsh(k, 3)) % 1; q.visible = true; const kx = Math.floor(hsh(k, 5) * NIC); q.p = [ICX(kx), 3.84 - ICL[kx] * m - f * 3.4, -6.8]; q.s = [.07, .12, .07]; q.mat.c = [.75, .9, 1]; q.mat.a = .8; } }
  if (i === 0) face = intro(t);
  // L1: One. FUCKING icicle! (one finger, then rage jump)
  if (i === 1) { h.root.p = H0.slice(); const yc = yawOf(H0, [3.4, 0, 3.2]); h.root.r = [0, yc, 0];
    if (t < WD.fucking1 - .08) { pose_(h, { sR: [-2.6, 0, -.25], eR: [-.1, 0, 0] }); face = 'squint'; h.head.r = [0, 0, .12]; }
    else { h.root.p = A3(H0, [0, Math.abs(Math.sin(t * 12)) * .7, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2: pokes it with a long broom, it falls and bonks him on the head
  if (i === 2) { BRM.visible = true; const by = t < T_BONK ? Math.PI : yawOf(HB, [7.0, 0, -3.4]); h.root.p = HB.slice(); h.root.r = [0, by, 0];
    if (t < T_POKE) { const a = Math.sin(t * 22) * .12; pose_(h, { sR: [-2.75 + a, 0, -.15], eR: [-.05, 0, 0], sL: [-2.4, 0, .2], eL: [-.6, 0, 0] }); h.head.r = [-.6, 0, 0]; face = 'squint'; setIc(K1, ICL[K1]); }
    else if (t < T_BONK) { pose_(h, { sR: [-2.75, 0, -.15], eR: [-.05, 0, 0], sL: [-.3, 0, .5] }); h.head.r = [-.6, 0, 0]; face = 'wideup'; FALL.visible = true; const u = clamp((t - T_POKE) / (T_BONK - T_POKE)); FALL.p = [lerp(ICX(K1), HB[0], u), lerp(3.84, 3.25, u * u), lerp(-6.8, HB[2] - .1, u)]; FALL.r = [Math.PI + u * .4, 0, 0]; FALL.s = [.21, 1.15, .21]; }
    else { const d = t - T_BONK; pose_(h, { sR: [-.3, 0, -.6], sL: [-.3, 0, .6] }); h.wob = .5; face = 'dizzy'; h.body.r = [0, 0, Math.sin(d * 9) * .18]; if (d < .45) { FALL.visible = true; FALL.p = [HB[0] + d * 2.2, 3.25 + d * 3 - d * d * 14, HB[2] + d * 1.5]; FALL.r = [Math.PI + d * 14, d * 5, 0]; FALL.s = [.21, 1.15, .21]; } burst(T_BONK + .4, t, A3(HB, [1.0, .1, .7]), [.85, .95, 1], 0, 10, 1.2, .7); } }
  // L3: two grew back (pop pop) -> jaw drop
  if (i === 3) { h.root.p = H0.slice(); h.root.r = [0, IYAW, 0]; h.head.r = [-.6, 0, 0]; BRM.visible = true; pose_(h, { sR: [-.2, 0, -.2], sL: [-.3, 0, .5] }); face = t > T_G1 + .1 ? 'wideup' : 'halfup'; if (t > T_G2 + .1) h.body.p = [0, -.15, 0]; }
  // L4: whacks the whole gutter with the broom (3 swings), gutter wobbles
  if (i === 4) { BRM.visible = true; h.root.p = HB.slice(); h.root.r = [0, Math.PI + .5, 0]; let sw = -1; T_W.forEach((tw, j) => { if (t > tw - .15) sw = j; }); const ph_ = sw < 0 ? 0 : clamp((t - T_W[sw] + .15) / .3);
    const side = sw % 2 ? 1 : -1; pose_(h, { sR: [-2.7, 0, -.2 + side * (1 - ph_) * .9 - side * ph_ * .5], eR: [0, 0, 0], sL: [-1.4, 0, .4] }); h.body.r = [0, side * (.5 - ph_), 0]; h.head.r = [-.5, 0, 0]; face = sw < 0 ? 'squint' : 'talksq'; h.wob = .4;
    if (sw >= 0) { const d = t - T_W[sw]; GUT.p = [Math.sin(d * 50) * Math.exp(-d * 6) * .12, 3.9 + Math.sin(d * 37) * Math.exp(-d * 6) * .06, -6.8]; burst(T_W[sw], t, [ICX(14 + sw * 3), 3.9, -6.6], [.95, .97, 1], sw * 4, sw * 4 + 4, .6, -.4); } }
  // L5: thirty FUCKING icicles; a giant one spears the snow between his feet (hat pops)
  if (i === 5) { h.root.p = H0.slice(); BRM.visible = true; h.root.r = [0, yawOf(H0, [3.0, 0, -1.0]) + .4, 0]; h.head.r = [-.4, 0, 0];
    if (t < T_SPR) { pose_(h, { sR: [-.2, 0, -.2], sL: [-.3, 0, .6] }); face = t > WD.fucking2 - .1 ? 'scream' : 'wideup'; if (t > WD.fucking2 - .1) h.body.r = [0, 0, Math.sin(t * 30) * .08]; }
    else { const d = t - T_SPR; h.root.p = A3(H0, [0, Math.max(0, Math.sin(Math.min(d, .5) / .5 * Math.PI)) * 1.1, 0]); pose_(h, { sL: [-2.8, 0, .7], sR: [-2.8, 0, -.7] }); h.lL.r = [-.5, 0, -.4]; h.lR.r = [-.5, 0, .4]; face = 'scream'; h.wob = .6; BRM.visible = false;
      hero.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(Math.min(d, .6) / .6 * Math.PI)) * .9, 0]); burst(T_SPR, t, A3(H0, [0, .1, .3]), [.95, .97, 1], 0, 12, 1.4, .8); }
    if (t > T_SP0) { SPR.visible = true; const u = clamp((t - T_SP0) / (T_SPR - T_SP0)); SPR.p = [lerp(ICX(7), H0[0] + .05, u), lerp(3.84, 1.6, u * u), lerp(-6.8, H0[2] + .35, u)]; SPR.r = [Math.PI + .35 * u, 0, 0]; } }
  // L6: the cop sprints in along the sidewalk, through the gate, into the yard
  if (i === 6 || i === 7 || i === 8 || i === 9) { cop.root.visible = true; DON.visible = true; }
  if (i === 6) { h.root.p = H0.slice(); h.root.r = [0, yawOf(H0, [-6, 0, 0]), 0]; pose_(h, { sR: [-.2, 0, -.2], sL: [-.3, 0, .5] }); face = 'wide';
    if (t < T_CA) { const u = clamp((t - P[6]) / (T_CA - P[6])); const p = u < .65 ? [lerp(-16, -1.4, u / .65), 0, .3] : lerp3([-1.4, 0, .3], CP, (u - .65) / .35); cop.root.p = p; cop.root.r = [0, u < .65 ? Math.PI / 2 : yawOf([-1.4, 0, .3], CP), 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); if (u < .65) { late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p); } }
    else { cop.root.p = CP.slice(); cop.root.r = [0, yawOf(CP, [3, 0, 2.5]), 0]; pose_(cop, { sR: [-2.4, 0, -.9], eR: [-1.9, 0, 0] }); setFace(cop, 'grin'); cop.root.p[1] = Math.max(0, Math.sin((t - T_CA) * 12)) * .15; } }
  // L7: licks one and gets stuck: hangs by the tongue, legs kicking
  const LIK = [ICX(10), 0, -5.85], tipY = 3.84 - ICL[10];
  if (i === 7) { h.root.p = [1.6, 0, -4.4]; h.root.r = [0, yawOf([1.6, 0, -4.4], [-3.6, 0, -1.4]), 0]; face = t > T_STK ? 'wide' : 'neutral'; pose_(h, { sR: [-.2, 0, -.2], sL: [-.3, 0, .5] }); if (t > T_STK + .4) { pose_(h, { sR: [-2.0, 0, .9], eR: [-1.8, 0, 0] }); face = 'closed'; }
    if (t < T_JMP) { const u = clamp((t - P[7]) / (T_JMP - P[7])); cop.root.p = lerp3(CP, [LIK[0], 0, LIK[2]], eio(u)); cop.root.r = [0, 0, 0]; walkPose(cop, t, 16, .8); setFace(cop, 'grin'); cop.head.r = [-.3 * u, 0, 0]; }
    else { const u = clamp((t - T_JMP) / .25); const hang = .5; cop.root.p = [LIK[0], u < 1 ? Math.sin(u * Math.PI * .5) * hang : hang + Math.sin((t - T_JMP) * 9) * .05, LIK[2]]; cop.root.r = [0, -.25, 0]; cop.head.r = [-.35, 0, 0];
      pose_(cop, { sL: [-.6 + Math.sin(t * 20) * .7, 0, .7], sR: [-.6 - Math.sin(t * 20) * .7, 0, -.7] }); cop.lL.r = [Math.sin(t * 24) * .8, 0, -.1]; cop.lR.r = [-Math.sin(t * 24) * .8, 0, .1]; cop.wob = .5; setFace(cop, t > T_STK ? 'scream' : 'talk');
      late.push(() => { const m = wp(cop.head, [0, .14, .24]); setPole(TNG, m, [ICX(10), tipY + .1, -6.8], .13); }); } }
  // L8: cranks the handheld thermostat to 100; the house glows, the chimney smokes
  if (i === 8 || i === 9) { const hang = i === 8 || t < T_DROP; if (hang) { cop.root.p = [LIK[0], .5 + Math.sin(t * 9) * .05, LIK[2]]; cop.root.r = [0, -.25, 0]; cop.head.r = [-.35, 0, 0]; pose_(cop, { sL: [-.6 + Math.sin(t * 20) * .7, 0, .7], sR: [-.6 - Math.sin(t * 20) * .7, 0, -.7] }); cop.lL.r = [Math.sin(t * 24) * .8, 0, -.1]; cop.lR.r = [-Math.sin(t * 24) * .8, 0, .1]; cop.wob = .5; setFace(cop, i === 9 ? 'wide' : 'squint');
      const tl = i === 9 ? 1 - clamp((t - P[9]) / .9) : 1; late.push(() => { const m = wp(cop.head, [0, .14, .24]); setPole(TNG, m, [ICX(10), 3.84 - ICL[10] * Math.max(tl, .05) + .1, -6.8], .13); }); }
    else { const d = t - T_DROP; cop.root.p = [LIK[0], Math.max(0, .5 - d * d * 30), LIK[2]]; if (d > .2) { sitPose(cop); setFace(cop, 'dizzy'); } else setFace(cop, 'scream'); cop.root.r = [0, yawOf(LIK, [5, 0, 1]), 0]; if (d > .18 && d < .9) burst(T_DROP + .18, t, A3(LIK, [0, .1, 0]), [.95, .97, 1], 8, 16, 1.2, .6); } }
  if (i === 8) { h.root.p = [1.9, 0, -4.3]; h.root.r = [0, yawOf([1.9, 0, -4.3], [7.0, 0, 3.6]), 0]; THS.visible = true; pose_(h, { sR: [-1.3, 0, .35], eR: [-.9, 0, 0], sL: [-1.2, 0, -.2], eL: [-1.0, 0, 0] }); face = t > T_HOT ? 'grin' : 'squint';
    if (t > T_HOT && t < WD.hundred + .4) { h.sL.r = [-1.2 + Math.sin(t * 40) * .25, 0, -.2]; h.wob = .3; } if (t > WD.hundred) h.body.p = [0, Math.abs(Math.sin(t * 9)) * .12, 0]; }
  // L9: everything melts, the cop drops on his butt
  if (i === 9) { h.root.p = [1.9, 0, -4.3]; h.root.r = [0, yawOf([1.9, 0, -4.3], [5.0, 0, .5]), 0]; proud(h); face = 'grin'; }
  // L10: the roof snow starts creeping; both look up
  if (i === 10 || (i === 11 && t < T_HIT)) { cop.root.visible = true; DON.visible = true; const cpp = [-.95, 0, -4.7]; cop.root.p = cpp; cop.root.r = [0, Math.PI - .2, 0]; cop.head.r = [-.6, 0, 0]; setFace(cop, 'wideup'); pose_(cop, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] });
    h.root.p = [.6, 0, -4.6]; h.root.r = [0, Math.PI + .2, 0]; h.head.r = [-.6, 0, 0]; face = 'wideup'; pose_(h, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] });
    if (i === 10) { const s = .35 * clamp((t - WD.snow10) / 1.0); ROOFS.p = A3(RS0, DSL.map(v => v * s)); ROOFS.r = [Math.PI / 4, 0, Math.sin(t * 40) * .004]; if (t > WD.roof) { face = 'wideup'; h.body.r = [0, 0, Math.sin(t * 30) * .05]; } } }
  // L11: all of it slides off and lands on them
  if (i === 11) { if (t < T_HIT) { if (t < T_OFF) { ROOFS.p = A3(RS0, DSL.map(v => v * (.35 + .15 * clamp((t - P[11]) / .4)))); ROOFS.r = [Math.PI / 4, 0, Math.sin(t * 40) * .006]; }
      else { const u = clamp((t - T_OFF) / (T_HIT - T_OFF)); const slide = .5 + 3.4 * clamp(u * 2.2); let p = A3(RS0, DSL.map(v => v * slide)); if (u > .45) { const v = (u - .45) / .55; p = lerp3(p, [-.15, 1.4, -4.6], eio(v)); } ROOFS.p = p; ROOFS.r = [Math.PI / 4 * (1 - eout(clamp((u - .45) / .55))), 0, 0]; face = 'scream'; setFace(cop, 'scream'); h.head.r = [-.3, 0, 0]; } }
    else { ROOFS.visible = false; const d = t - T_HIT; MND.visible = true; MND.p = MC.slice(); MND.s = [3.4 * (1 + Math.exp(-d * 8) * .2), 3.0 * (1 - Math.exp(-d * 8) * .2), 3.4 * (1 + Math.exp(-d * 8) * .2)]; burst(T_HIT, t, A3(MC, [0, 1.6, 0]), [.95, .97, 1], 0, 16, 3.0, 1.6);
      h.root.p = [MC[0] + .05, .45, MC[2]]; h.root.r = [0, yawOf(MC, [4.5, 0, 1.2]), 0]; face = 'closed'; cop.root.visible = true; DON.visible = true; cop.root.p = [MC[0] - .55, 0, MC[2] + .2]; cop.root.r = [0, yawOf(MC, [4.5, 0, 1.2]), 0]; pose_(cop, { sR: [-.4, 0, -2.6], eR: [-.3, 0, 0] }); cop.wob = .2; } }
  // L12: night: the mound freezes solid, then SHATTERS; hero shivering with an icicle nose, cop frozen in an ice block
  if (i === 12) { const nf = clamp((t - P[12]) / .6); if (t < T_SHAT) { MND.visible = true; MND.p = MC.slice(); MND.s = [3.4, 3.0, 3.4]; MND.mat.c = lerp3(SNOW.c, hex('#bfe0f5'), nf); h.root.p = [MC[0] + .05, .45, MC[2]]; h.root.r = [0, yawOf(MC, [4.5, 0, 1.2]), 0]; face = 'closed';
      cop.root.visible = true; DON.visible = true; cop.root.p = [MC[0] - .55, 0, MC[2] + .2]; cop.root.r = [0, yawOf(MC, [4.5, 0, 1.2]), 0]; pose_(cop, { sR: [-.4, 0, -2.6], eR: [-.3, 0, 0] }); cop.wob = 0; }
    else { const d = t - T_SHAT; burst(T_SHAT, t, A3(MC, [0, 1.4, 0]), [.8, .92, 1], 0, 16, 3.4, 2.0); h.root.p = [.7, 0, -4.4]; h.root.r = [0, yawOf([.7, 0, -4.4], [4.0, 0, 1.0]), 0]; shiver(h, t); NOSE.visible = true; face = Math.sin(t * 40) > 0 ? 'squint' : 'talksq';
      cop.root.visible = true; DON.visible = true; const cpp = [-1.2, 0, -4.4]; cop.root.p = cpp; cop.root.r = [0, yawOf(cpp, [4.0, 0, 1.0]), 0]; pose_(cop, { sR: [-.4, 0, -2.6], eR: [-.3, 0, 0] }); cop.wob = 0; setFace(cop, 'wide'); IB.visible = true; IB.p = A3(cpp, [0, 1.5, 0]); IB.s = [1.5, 3.1, 1.2].map(v => v * eback(clamp(d / .25))); IB.r = [0, cop.root.r[1], 0]; } }
  // L13: dawn: cop thaws and zooms off; one drop on the gutter freezes; hero stares up again (loop)
  if (i === 13) { const hp = [.7, 0, -4.4]; if (t < T_ZOOM) { h.root.p = hp; h.root.r = [0, yawOf(hp, [4.0, 0, 1.0]), 0]; shiver(h, t); NOSE.visible = true; face = 'squint'; cop.root.visible = true; DON.visible = true; IB.visible = true; const g = 1 - clamp((t - P[13]) / .25); IB.p = [-1.2, 1.5 * g, -4.4]; IB.s = [1.5 * (.6 + .4 * g), 3.1 * g, 1.2 * (.6 + .4 * g)]; cop.root.p = [-1.2, 0, -4.4]; cop.root.r = [0, yawOf([-1.2, 0, -4.4], [4, 0, 1]), 0]; setFace(cop, 'worry'); }
    else { const u = clamp((t - T_ZOOM) / .5); if (u < 1) { cop.root.visible = true; DON.visible = true; cop.root.p = [lerp(-1.2, -1.4, u), 0, lerp(-4.4, .3, u)]; if (u > .5) cop.root.p = [lerp(-1.4, -14, (u - .5) * 2), 0, .3]; cop.root.r = [0, u > .5 ? -Math.PI / 2 : 0, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); }
      const k = clamp((t - T_ZOOM - .2) / .5); h.root.p = lerp3(hp, H0, eio(k)); h.root.r = [0, lerp(yawOf(hp, [4, 0, 1]), IYAW, eio(k)), 0]; h.head.r = [-.55 * eio(k), -.2 * eio(k), 0]; face = k < 1 ? 'neutral' : 'up'; pose_(h, { sL: [0, 0, .15], sR: [0, 0, -.15] });
      if (t < T_FRZ) { const dg = clamp((t - WD.drop + .3) / .5); DROP.visible = true; DROP.p = [ICX(K1), 3.86 - .12 * dg, -6.8]; DROP.s = [.12 * dg, .2 * dg, .12 * dg]; DROP.r = [Math.PI, 0, 0]; }
      else setIc(K1, Math.max(.06, growLen(t))); } }
  setFace(h, face); }
