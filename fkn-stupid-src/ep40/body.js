// ===================== EP40 scene: THE GARDEN HOSE =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
scene.children.forEach(n => { if (n.p && Math.abs(n.p[0]) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children) n.children.forEach(c => { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; }); });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
const segAt = (n, a, b, w) => { const d = sub(b, a); const l = Math.hypot(d[0], d[1], d[2]) || .001; n.visible = true; n.p = lerp3(a, b, .5); n.r = [-Math.asin(clamp(d[1] / l, -1, 1)), Math.atan2(d[0], d[2]), 0]; n.s = [w, w, l * 1.08]; };
// ---------- places ----------
const SPG = [2.3, .55, -6.93], FLW = [0.3, 0, -3.3], H0 = [0.55, 0, -4.55], COPF = [2.9, 0, -5.7];
// spigot on the facade
const SPN = new Node(null, null, SPG); SPN.add(cyl('#9aa0a8', [0, 0, .08], [.06, .1, .06], { spec: .7 }, [Math.PI / 2, 0, 0])); SPN.add(cyl('#d8483c', [0, .12, .1], [.1, .025, .1], { out: .01 })); SPN.add(cyl('#9aa0a8', [0, -.08, .16], [.05, .08, .05], { spec: .7 })); scene.add(SPN);
// ---------- flower ----------
const FL = new Node(null, null, FLW); const STEM = new Node(null, null, [0, 0, 0]); FL.add(STEM);
STEM.add(cyl('#3f9a48', [0, .35, 0], [.035, .35, .035], { out: .01 })); STEM.add(B('#3f9a48', [.12, .3, 0], [.22, .04, .1], { out: .01 })); STEM.add(B('#3f9a48', [-.12, .45, 0], [.22, .04, .1], { out: .01 }));
const BLOOM = new Node(null, null, [0, .72, 0]); STEM.add(BLOOM); for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; BLOOM.add(B('#e8405a', [Math.cos(a) * .13, Math.sin(a) * .13, 0], [.14, .14, .05], { out: .008 })); } BLOOM.add(cyl('#ffd23a', [0, 0, .02], [.08, .03, .08], { out: .008 }, [Math.PI / 2, 0, 0]));
FL.add(cyl('#6b4a36', [0, .02, 0], [.45, .03, .45], { out: .01 })); FL.s = [1.6, 1.6, 1.6]; scene.add(FL);
const flower = (sq = 0, droop = 0, look = 0) => { FL.s = [1.6 * (1 + sq * .8), 1.6 * (1 - sq * .93), 1.6 * (1 + sq * .8)]; STEM.r = [droop * 1.2, look, 0]; BLOOM.r = [-.25 + droop * .9, 0, 0]; };
// ---------- nozzle + hose ----------
const NZ = new Node(null, null, [0, 0, 0]); NZ.add(B('#2f8a3a', [0, 0, .05], [.13, .13, .3], { out: .01 })); NZ.add(B('#f0c44a', [0, 0, .25], [.09, .09, .12], { out: .01 })); NZ.add(B('#2f8a3a', [0, -.12, -.02], [.08, .2, .08], { out: .01 })); scene.add(NZ);
const nozAt = (p, d) => { d = norm(d); NZ.visible = true; NZ.p = p; NZ.r = [-Math.asin(clamp(d[1], -1, 1)), Math.atan2(d[0], d[2]), 0]; return A3(p, [d[0] * .32, d[1] * .32, d[2] * .32]); };
const HN = 34; const HOSE = []; for (let k = 0; k < HN; k++) { const n = new Node('box', { c: hex('#3aa04a'), out: .012, spec: .3 }, [0, 0, 0], [.1, .1, .3]); n.visible = false; scene.add(n); HOSE.push(n); }
const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u; return [0, 1, 2].map(i => .5 * (2 * p1[i] + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u3)); };
// bulge: [center 0..1 along the hose, amount]
function hose(pts, bul = [0, 0]) { const n = pts.length - 1; const P_ = [pts[0], ...pts, pts[n]]; const q = []; for (let k = 0; k <= HN; k++) { const s = k / HN * n; const j = Math.min(n - 1, Math.floor(s)); q.push(cr(P_[j], P_[j + 1], P_[j + 2], P_[j + 3], s - j)); }
  for (let k = 0; k < HN; k++) { const f = (k + .5) / HN; const b = bul[1] * Math.exp(-Math.pow((f - bul[0]) / .11, 2)); segAt(HOSE[k], q[k], q[k + 1], .1 * (1 + b)); if (q[k][1] < .06 && q[k + 1][1] < .06) HOSE[k].p[1] = Math.max(HOSE[k].p[1], .05 * (1 + b)); } }
const HOSE_A = [SPG[0], .5, SPG[2] + .2], HOSE_B = [SPG[0] + .1, .05, SPG[2] + .5];
// ---------- water jet ----------
const JN = 22; const JET = []; for (let k = 0; k < JN; k++) { const n = new Node('box', { c: hex('#a8dcf6'), a: .72, em: .2, out: 0, spec: .7, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.2, .2, .3]); n.visible = false; scene.add(n); JET.push(n); }
const DRP = []; for (let k = 0; k < 30; k++) { const n = new Node('box', { c: hex('#cfeefc'), a: .8, em: .2, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.12, .12, .12]); n.visible = false; scene.add(n); DRP.push(n); }
function jet(t, o, e, h = 0, w = .2, splash = 1) { const q = []; for (let k = 0; k <= JN; k++) { const s = k / JN; const p = lerp3(o, e, s); p[1] += h * 4 * s * (1 - s); q.push(p); }
  for (let k = 0; k < JN; k++) { segAt(JET[k], q[k], q[k + 1], w * (.75 + .5 * (k / JN)) * (1 + .18 * Math.sin(t * 45 + k * 1.7))); }
  if (splash) for (let k = 0; k < DRP.length; k++) { const d = DRP[k]; const f = (t * 2.2 + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283; const r = 1.3 * f * (.4 + hsh(k, 3)) * splash; d.visible = true; d.p = [e[0] + Math.cos(a) * r, e[1] + f * 1.6 - f * f * 2.6, e[2] + Math.sin(a) * r]; d.mat.a = .8 * (1 - f); } return e; }
const drip = (t, o, t0) => { const d = t - t0; if (d < 0 || d > .7) return; const q = DRP[0]; q.visible = true; q.p = [o[0], o[1] - d * d * 6, o[2]]; q.mat.a = .9; q.s = [.09, .13, .09]; };
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const MUG = new Node(null, null, [0, -.12, .1]); MUG.add(cyl('#f4f1e8', [0, 0, 0], [.09, .1, .09], { out: .01 })); MUG.add(cyl('#4a2a18', [0, .095, 0], [.075, .01, .075], { out: 0 })); NB.armR.end.add(MUG);
const PEOPLE = [hero, cop, NB];
const NBP = [8.2, 0, -4.4];
const S0E = [3.4, 4.1, 5.0]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- poses ----------
const holdPose = (h, t, sq = 0) => { pose_(h, { sR: [-1.05, 0, -.15], eR: [-.35 - sq * Math.abs(Math.sin(t * 30)) * .3, 0, 0], sL: [.1, 0, .45], eL: [-.4, 0, 0] }); };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const copStand = (t, chew = 1, yw = yawCam(COPF) - .2) => { cop.root.visible = true; cop.root.p = COPF.slice(); cop.root.r = [0, yw, 0]; DON.visible = true; const c = Math.sin(t * 9) * chew; pose_(cop, { sR: [-1.85 + c * .12, 0, .15], eR: [-1.25, 0, 0], sL: [.1, 0, .35] }); setFace(cop, c > .3 ? 'talk' : 'closed'); cop.body.p = [0, Math.abs(Math.sin(t * 2)) * .03, 0]; };
const hand = h => wp(h.armR.end, [0, -.12, 0]);
const ground = (x, z) => [x, .05, z];
// hose control points with the cop standing on it
const hoseLaid = endP => [HOSE_A, HOSE_B, ground(COPF[0], COPF[2] - .15), ground(COPF[0], COPF[2] + .15), ground(1.9, -4.9), ground(1.0, -4.9), endP];
// ---------- timing ----------
const T_SQ = WD.flower0, T_DRIP = WD.out1 - .25;
const T_BITE = WD.fucking1 - .05, T_WAVE = WD.asked, T_ZIP = WD.move - .05;
const T_RUSH = P[6] + .05, T_HIT = WD.hit, T_WALL = WD.hit + .45, T_SLIDE = WD.face;
const T_SPR = WD.sprayed, T_GRAB = WD.grabbed + .1, T_RISE = WD.hands - .1;
const T_DRY = WD.ran, T_FALL = WD.out11 + .25, T_LAND = WD.landed + .15;
const T_UP = WD.flower12 + .2, T_PICK = WD.water13 - .2, T_SW = NEND - .05;
// ---------- loop intro: watering the flower, nothing comes out, cop on the hose in the back ----------
function intro(t) { const h = hero; h.root.p = H0.slice(); h.root.r = [0, yawOf(H0, FLW) * .5 + yawCam(H0) * .5, 0]; holdPose(h, t, clamp((t - T_SQ + .3) / .3)); flower(); copStand(t);
  late.push(() => { const hp = hand(h); nozAt(hp, sub([FLW[0], 1.2, FLW[2]], hp)); hose(hoseLaid(A3(hp, [0, -.05, 0]))); });
  h.head.r = [.3, 0, 0]; return t > T_SQ ? 'squint' : 'grin'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); JET.forEach(j => j.visible = false); DRP.forEach(d => { d.visible = false; d.s = [.12, .12, .12]; }); HOSE.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; NZ.visible = false; flower(); NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, yawOf(NBP, [2, 0, 2]), 0]; MUG.visible = true; setFace(NB, 'neutral'); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const nbIdle = t => { pose_(NB, { sR: [-1.2 + Math.sin(t * 1.5) * .3, 0, .1], eR: [-1.4, 0, 0] }); setFace(NB, Math.sin(t * 1.5) > .6 ? 'closed' : 'neutral'); };
// free (crazy) nozzle path
const wild = t => [1.3 + 2.0 * Math.sin(t * 3.1), 1.5 + .9 * Math.sin(t * 4.3 + 1), -4.3 + 1.2 * Math.sin(t * 2.3)];
const wildD = t => [Math.cos(t * 5.2), .25 * Math.sin(t * 3.7), Math.sin(t * 5.2)];
const flyPos = (t) => { const d = t - P[10], C = [1.0, 0, -3.8]; const ang = d * 2.6, k = Math.min(1, d / .8); return [C[0] + Math.sin(ang) * 2.8 * k, 3.2 + Math.min(1, d / 1.2) * 6.3 + Math.sin(d * 5) * .4, C[2] + Math.cos(ang) * 1.6 * k - .3]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; if (i < 7 || i > 8) nbIdle(t);
  if (i === 0) face = intro(t);
  // L1: squeezes harder, shakes it: one sad drop
  if (i === 1) { h.root.p = H0.slice(); h.root.r = [0, yawOf(H0, FLW) * .5 + yawCam(H0) * .5, 0]; holdPose(h, t, 1); flower(); copStand(t); const sh = t > WD.nothing ? Math.sin(t * 38) * .35 : 0; h.body.r = [0, 0, sh * .3]; face = 'squint';
    late.push(() => { const hp = hand(h); const e = nozAt(hp, [sh * .6, -.7, .7]); hose(hoseLaid(A3(hp, [0, -.05, 0]))); drip(t, e, T_DRIP); }); if (t > T_DRIP + .5) face = 'half'; }
  // L2: turns the nozzle to his face and looks inside
  if (i === 2) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) - .25, 0]; flower(); copStand(t); const u = eio(clamp((t - P[2]) / .5));
    pose_(h, { sR: [-1.05 - u * .6, 0, -.15 + u * .35], eR: [-.35 - u * 1.2, 0, 0], sL: [.1, 0, .45] }); h.head.r = [.15 * u, 0, 0]; face = u > .8 ? 'wide' : 'squint';
    late.push(() => { const hp = hand(h); const eye = wp(h.head, [-.1, .55, .3]); const d = u > .5 ? sub(eye, hp) : [0, -.7, .7]; nozAt(hp, d); hose(hoseLaid(A3(hp, [0, -.05, 0]))); }); }
  // L3-L5: the cop is standing on the hose; the hose balloons behind his boot
  if (i >= 3 && i <= 5) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) - .25, 0]; flower(); pose_(h, { sR: [-1.65, 0, .2], eR: [-1.55, 0, 0], sL: [.1, 0, .45] }); face = 'wide';
    const bal = Math.min(3.6, .6 + clamp((t - P[3]) / (P[5] - P[3])) * 3.0) + Math.sin(t * 14) * .15;
    if (i === 4) { h.head.r = [0, .7, 0]; face = 'squint'; }
    if (i === 5) { h.head.r = [0, .7, 0]; if (t > T_WAVE) { pose_(h, { sL: [-2.4 + Math.sin(t * 22) * .4, 0, .5], eL: [-.4, 0, 0] }); face = 'talksq'; } }
    let copGone = false;
    if (i < 5 || t < T_ZIP) { copStand(t, i === 4 ? 1 : .4, i === 4 ? yawOf(COPF, [7.6, 0, 0.6]) : i < 5 ? yawOf(COPF, [-1, 0, 2]) : yawCam(COPF) - .2); if (i === 4 && t > T_BITE) { setFace(cop, 'grin'); pose_(cop, { sR: [-2.0, 0, .2], eR: [-1.5, 0, 0] }); burst(T_BITE + .05, t, wp(cop.head, [0, .5, .3]), [.85, .6, .35], 0, 8, .5, 1); }
      if (i === 3 && t > WD.it3) { pose_(cop, { sL: [-2.3 + Math.sin(t * 16) * .3, 0, .4], eL: [-.3, 0, 0] }); setFace(cop, 'grin'); }
      if (i === 5) { setFace(cop, 'squint'); cop.head.r = [0, -.6, 0]; } }
    else { const u = (t - T_ZIP) / .45; copGone = true; if (u < 1) { cop.root.visible = true; DON.visible = true; const p = zipTo(cop, COPF, [16, 0, -1.9], u, 120); zipFx(t, p, [1, 0, .3]); setFace(cop, 'grin'); } }
    late.push(() => { const hp = hand(h); const eye = wp(h.head, [-.1, .55, .3]); nozAt(hp, sub(eye, hp)); const pts = hoseLaid(A3(hp, [0, -.05, 0])); hose(pts, copGone ? [.3 + clamp((t - T_ZIP) / 1.6) * .26, 3.6] : [.13, bal]); }); }
  // L6: the balloon races down the hose... SPLOOSH: right in the face, he flies into his house wall
  if (i === 6) { flower(); const WALL = [H0[0], 0, -6.62];
    if (t < T_HIT) { h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) - .25, 0]; pose_(h, { sR: [-1.65, 0, .2], eR: [-1.55, 0, 0], sL: [.1, 0, .45] }); h.head.r = [0, .4 * (1 - clamp((t - T_RUSH) / .3)), 0]; face = 'wide';
      late.push(() => { const hp = hand(h); const eye = wp(h.head, [-.1, .55, .3]); nozAt(hp, sub(eye, hp)); const b = clamp((t - T_RUSH) / (T_HIT - T_RUSH)); hose(hoseLaid(A3(hp, [0, -.05, 0])), [.56 + b * .42, 3.6 * (1 - b * .4)]); }); }
    else { const u = clamp((t - T_HIT) / (T_WALL - T_HIT)); const slide = clamp((t - T_SLIDE) / .5); const hy = u < 1 ? Math.sin(u * Math.PI) * 1.6 + u * 1.1 : 1.1 * (1 - eio(slide));
      h.root.p = [H0[0], hy, lerp(H0[2], WALL[2], eout(u))]; h.root.r = [-.15 * u, yawCam(H0) - .25 * (1 - u), 0]; h.wob = .7; face = u < 1 ? 'scream' : (slide > 0 ? 'dizzy' : 'closed');
      pose_(h, u < 1 ? { sL: [-2.6, 0, .7], sR: [-2.6, 0, -.7], eL: [-.3, 0, 0], eR: [-.3, 0, 0] } : { sL: [-.2, 0, 1.4], sR: [-.2, 0, -1.4], eL: [0, 0, 0], eR: [0, 0, 0] }); h.lL.r = [0, 0, -.35]; h.lR.r = [0, 0, .35]; if (slide >= 1) sitPose(h);
      h.hat.p = A3(HAT0, [0, Math.min(1.5, (t - T_HIT) * 5), -Math.min(1, (t - T_HIT) * 2)]); h.hat.r = [0, 0, -.32 + (t - T_HIT) * 9]; if (u >= 1) { h.hat.p = A3(HAT0, [0, .3 * (1 - slide), 0]); h.hat.r = [0, 0, -.32]; }
      const n = clamp((t - T_HIT) / .4); const NP = [lerp(.75, 1.0, n), lerp(2.45, .12, n * n), lerp(-4.25, -4.2, n)];
      late.push(() => { const tgt = wp(h.body, [0, 1.0 + (slide > 0 ? -.3 : 0), 0]); const d = sub(tgt, NP); const e = nozAt(NP, d); jet(t, e, A3(tgt, [0, 0, .25]), .25, .24, 1); hose(hoseLaid(A3(NP, [0, -.05, 0])), [.98, .6]); }); burst(T_HIT, t, A3(H0, [0, 2.6, .3]), [.75, .9, 1], 0, 12, 1.0, 1.6); } }
  // L7: the hose goes crazy (whips around spraying), he sits soaked against the wall
  if (i === 7) { flower(); h.root.p = [H0[0], 0, -6.62]; h.root.r = [0, yawCam([H0[0], 0, -6.62]), 0]; sitPose(h); pose_(h, { sL: [-.2, 0, 1.2], sR: [-.2, 0, -1.2] }); face = Math.sin(t * 6) > 0 ? 'wide' : 'worry'; h.head.r = [0, Math.sin(t * 5) * .5, 0];
    const NP = wild(t); late.push(() => { const e = nozAt(NP, wildD(t)); const d = norm(wildD(t)); jet(t, e, A3(e, [d[0] * 4.5, d[1] * 4.5 - 1.4, d[2] * 4.5]), .5, .22, .8); hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(1.6, -4.8), A3(NP, [0, -.5, 0]), NP]); }); }
  // L8: the jet catches the neighbor and blasts him over his own house
  if (i === 8) { flower(); h.root.p = [H0[0], 0, -6.62]; h.root.r = [0, yawCam([H0[0], 0, -6.62]) + .6, 0]; sitPose(h); pose_(h, { sL: [-.2, 0, 1.2], sR: [-.2, 0, -1.2] }); face = 'wide'; h.head.r = [0, .7, 0];
    const NP = [3.2 + Math.sin(t * 4) * .3, 1.6 + Math.sin(t * 5) * .2, -4.2]; const fly = clamp((t - T_SPR - .2) / 2.0);
    NB.root.p = fly > 0 ? arc(NBP, [10.2, 3.2, -16], eio(fly), 13) : NBP.slice(); if (fly > 0) { NB.root.r = [-1.0 - fly * 6, yawOf(NBP, [10, 0, -16]), 0]; setFace(NB, 'scream'); pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); NB.wob = .6; MUG.visible = fly < .2; }
    else { NB.root.r = [0, yawOf(NBP, NP), 0]; nbIdle(t); if (t > T_SPR - .5) { setFace(NB, 'wide'); pose_(NB, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9] }); } }
    late.push(() => { const ai = clamp((t - P[8]) / (T_SPR - P[8])); const tg = wp(NB.body, [0, .8, 0]); const wd = wildD(t); const d = fly > 0 ? sub(tg, NP) : lerp3(wd, sub(tg, NP), eio(ai)); const e = nozAt(NP, d);
      const len = 4 + ai * 2.2; const dn = norm(d); jet(t, e, fly > 0 ? tg : A3(e, [dn[0] * len, dn[1] * len - .6, dn[2] * len]), .4, .26, 1); hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(2.8, -4.8), A3(NP, [-.4, -.5, 0]), NP]); }); }
  // L9: he dives at the hose and grabs it with both hands; the jet points down and lifts him
  if (i === 9) { flower(); const NP = [1.6 + Math.sin(t * 4) * .4, 1.2 + Math.sin(t * 5) * .2, -4.4]; const S = [H0[0], 0, -6.62], G = [1.6, 0, -4.4];
    if (t < T_GRAB) { const u = clamp((t - P[9]) / (T_GRAB - P[9])); h.root.p = arc(S, A3(G, [0, .9, 0]), eio(u), 1.4); h.root.r = [1.4 * u, yawOf(S, G), 0]; pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25] }); face = 'scream'; h.wob = .6;
      late.push(() => { const e = nozAt(NP, wildD(t)); const d = norm(wildD(t)); jet(t, e, A3(e, [d[0] * 4, d[1] * 4 - 1.2, d[2] * 4]), .4, .22, .8); hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(2.2, -4.8), A3(NP, [0, -.5, 0]), NP]); }); }
    else { const r = clamp((t - T_RISE) / (pend(9) - T_RISE)); const y = r * r * 3.2; h.root.p = [G[0], y, G[2]]; h.root.r = [0, yawCam(G), 0]; pose_(h, { sL: [-1.2, 0, .25], sR: [-1.2, 0, -.25], eL: [-.9, 0, 0], eR: [-.9, 0, 0] }); h.lL.r = [Math.sin(t * 20) * .5 * (y > .1), 0, -.2]; h.lR.r = [-Math.sin(t * 20) * .5 * (y > .1), 0, .2]; face = y > .1 ? 'wide' : 'squint'; h.wob = .5;
      late.push(() => { const hp = lerp3(wp(h.armR.end), wp(h.armL.end), .5); const e = nozAt(hp, [0, -1, .08]); jet(t, e, [e[0], .05, e[2] + .2], 0, .26, 1); hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(2.2, -4.6), A3(hp, [.3, -.6, 0]), hp]); }); burst(T_GRAB, t, [G[0], .2, G[2]], [.75, .9, 1], 0, 8, .8, 1.2); } }
  // L10: jet-pack ride high over the yard; L11: the water runs out, he hangs in the air, then drops
  if (i === 10 || i === 11) { flower(); const d = t - P[10]; let pos;
    if (i === 10) pos = flyPos(t); else { const k = eio(clamp((t - P[11]) / .6)); pos = lerp3(flyPos(P[11]), [FLW[0], 9.8, FLW[2]], k); if (t > T_FALL) pos[1] = 9.8 - Math.pow(t - T_FALL, 2) * 14; }
    h.root.p = pos; h.root.r = i === 10 ? [Math.sin(d * 3) * .2, yawCam(pos) + Math.sin(d * 4) * .5, Math.sin(d * 2.3) * .25] : [0, yawCam(pos, [2.5, 6.5, 4.0]), 0]; h.wob = .55;
    pose_(h, { sL: [-1.2, 0, .25], sR: [-1.2, 0, -.25], eL: [-.9, 0, 0], eR: [-.9, 0, 0] }); h.lL.r = [Math.sin(t * 20) * .6, 0, -.3]; h.lR.r = [-Math.sin(t * 20) * .6, 0, .3];
    if (i === 10) { face = t > WD.fucking3 - .1 ? (Math.sin(t * 18) > 0 ? 'scream' : 'grin') : 'wideup'; if (t > WD.fucking3 - .1) h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - WD.fucking3) * 5)) * .7, 0]); }
    else { const out = clamp((t - T_DRY) / (T_FALL - T_DRY - .1)); face = out < .3 ? 'wide' : (t > T_FALL ? 'scream' : 'half'); if (t > T_FALL - .4 && t < T_FALL) face = 'worry'; if (out >= 1) { h.lL.r = [0, 0, -.2]; h.lR.r = [0, 0, .2]; } if (t > T_FALL) { pose_(h, { sL: [-2.9, 0, .6], sR: [-2.9, 0, -.6] }); h.hat.p = A3(HAT0, [0, Math.min(1.2, (t - T_FALL) * 3), 0]); } }
    const wl = i === 10 ? 1 : 1 - clamp((t - T_DRY) / (T_FALL - T_DRY - .15));
    late.push(() => { const hp = lerp3(wp(h.armR.end), wp(h.armL.end), .5); const e = nozAt(hp, [0, -1, .08]); if (wl > .02) { const bot = wl > .99 ? .05 : e[1] - (e[1] - .05) * wl; jet(t, e, [e[0], bot, e[2] + .3], 0, .28 * Math.max(.3, wl), wl > .99 ? 1 : 0); } else if (t < T_FALL) drip(t, e, T_FALL - .55);
      hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(2.0, -4.4), A3(hp, [.6, -2.5, 0]), A3(hp, [.2, -.7, 0]), hp]); }); }
  // L12: lands right on the flower: SPLAT
  if (i === 12) { const LND = [FLW[0], 0, FLW[2] - .1]; if (t < T_LAND) { const y = Math.max(0, 9.8 - Math.pow(t - T_FALL, 2) * 14); h.root.p = [LND[0], y, LND[2]]; h.root.r = [0, yawCam(LND), 0]; pose_(h, { sL: [-2.9, 0, .6], sR: [-2.9, 0, -.6] }); face = 'scream'; flower(); h.hat.p = A3(HAT0, [0, 1.2, 0]); h.wob = .6; }
    else { const d = t - T_LAND; h.root.p = [LND[0], 0, LND[2]]; h.root.r = [0, yawCam(LND), 0]; sitPose(h); const sq = clamp(d / .15); h.root.s = [1 + .3 * (1 - sq), 1 - .3 * (1 - sq), 1 + .3 * (1 - sq)]; pose_(h, { sL: [-.2, 0, 1.2], sR: [-.2, 0, -1.2] }); face = 'dizzy'; flower(1, 0);
      burst(T_LAND, t, [LND[0], .2, LND[2]], [.8, .76, .7], 0, 16, 1.8, 1.2); h.hat.p = A3(HAT0, [0, Math.max(0, 1.2 - d * 4), 0]);
      if (t > T_UP) { const u = clamp((t - T_UP) / .35); h.root.s = [1, 1, 1]; resetPose(h); h.root.p = [LND[0] + u * .9, 0, LND[2] - u * .5]; h.root.r = [0, yawCam(LND) - .4, 0]; h.head.r = [.5, .5, 0]; face = 'worry'; if (u < 1) walkPose(h, t, 9, .6); } }
    late.push(() => { const NP = t < T_LAND ? lerp3(wp(h.armR.end), wp(h.armL.end), .5) : [1.4, .12, -3.9]; nozAt(NP, t < T_LAND ? [0, -1, .08] : [1, -.1, .4]); hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(2.0, -4.4), t < T_LAND ? A3(NP, [.6, -2.5, 0]) : ground(1.6, -4.1), NP]); }); }
  // L13: the flat flower slowly peels up, droops; he picks up the hose again, the cop zips back onto it
  if (i === 13) { if (t >= T_SW) face = intro(t - T_END);
    else { const H1 = [FLW[0] + .9, 0, FLW[2] - .6]; const pk = clamp((t - P[13]) / (T_PICK - P[13])); const pr = eback(clamp((t - T_PICK) / .4)); flower(t < T_PICK ? 1 - eio(pk) : 0, t < T_PICK ? .8 * pk : .8 * (1 - pr));
      if (t < T_PICK) { h.root.p = H1.slice(); h.root.r = [0, yawCam(H1) - .4, 0]; h.head.r = [.5, .5, 0]; face = 'worry'; pose_(h, { sL: [-.1, 0, .3], sR: [-.1, 0, -.3] });
        late.push(() => { nozAt([1.4, .12, -3.9], [1, -.1, .4]); hose([HOSE_A, HOSE_B, ground(2.6, -5.6), ground(2.0, -4.4), ground(1.6, -4.1), [1.4, .12, -3.9]]); }); }
      else { const u = eio(clamp((t - T_PICK) / .45)); h.root.p = lerp3(H1, H0, u); h.root.r = [0, lerp(yawCam(H1) - .4, yawOf(H0, FLW) * .5 + yawCam(H0) * .5, u), 0]; if (u < 1) walkPose(h, t, 9, .5 * (1 - u)); holdPose(h, t, 0); h.head.r = [.3, 0, 0]; face = 'grin';
        late.push(() => { const hp = hand(h); nozAt(hp, sub([FLW[0], 1.2, FLW[2]], hp)); hose(hoseLaid(A3(hp, [0, -.05, 0]))); }); }
      const cu = (t - P[13] - .5) / .5; if (cu >= 0 && cu < 1) { cop.root.visible = true; DON.visible = true; const p = zipTo(cop, [-16, 0, -1.9], COPF, cu, 120); zipFx(t, p, [1, 0, -.3]); setFace(cop, 'grin'); } else if (cu >= 1) { copStand(t); burst(P[13] + 1.0, t, [COPF[0], .2, COPF[2]], [.8, .76, .7], 0, 8, .6, .8); } } }
  setFace(h, face); }
