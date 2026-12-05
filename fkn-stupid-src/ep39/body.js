// ===================== EP39 scene: THE FIRE HYDRANT =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- hydrant (movable) ----------
const HYDN = new Node(null, null, [0, 0, 0]); HYDN.add(cyl('#d8483c', [0, .42, 0], [.2, .42, .2], { out: .02, spec: .3 })); HYDN.add(cyl('#d8483c', [0, .9, 0], [.15, .08, .15], { out: .02, spec: .3 })); HYDN.add(cyl('#f0c44a', [0, 1.0, 0], [.06, .05, .06], { out: .01 }));
for (const sx of [-1, 1]) HYDN.add(cyl('#d8483c', [sx * .24, .55, 0], [.08, .09, .08], { out: .02 }, [0, 0, Math.PI / 2])); HYDN.add(cyl('#f4f1e8', [0, .7, 0], [.215, .04, .215], { out: 0 })); HYDN.add(cyl('#b8382c', [0, .03, 0], [.26, .03, .26], { out: .01 })); scene.add(HYDN);
const HOLE = cyl('#141218', [0, .005, 0], [.2, .01, .2], { out: 0 }); scene.add(HOLE);
const HYDP = [0.3, 0, 1.3], HYD2 = [-5.9, 0, 1.3];
const hydAt = (p, r = [0, 0, 0]) => { HYDN.visible = true; HYDN.p = p.slice(); HYDN.r = r; };
// ---------- geyser ----------
const GN = 14; const GEY = []; for (let k = 0; k < GN; k++) { const n = new Node('cyl', { c: hex('#9fd8f4'), a: .72, em: .15, out: 0, spec: .6, noShadow: 1 }, [0, 0, 0], [.3, .5, .3]); n.visible = false; scene.add(n); GEY.push(n); }
const DRP = []; for (let k = 0; k < 36; k++) { const n = new Node('box', { c: hex('#cfeefc'), a: .8, em: .2, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.13, .13, .13]); n.visible = false; scene.add(n); DRP.push(n); }
function geyser(t, H, base = HYDP) { if (H <= .05) return [base[0], 0, base[2]]; for (let k = 0; k < GN; k++) { const g = GEY[k]; g.visible = true; const y = H * (k + .5) / GN; const sw = Math.sin(t * 3 + k * .4) * Math.min(1, y / 20) * .6; g.p = [base[0] + sw, y, base[2] + Math.cos(t * 2.3 + k * .5) * Math.min(1, y / 20) * .4]; const r = .36 + .07 * Math.sin(t * 25 + k * 2) + Math.min(.5, y * .012); g.s = [r, H / GN * .8, r]; }
  const top = [base[0] + Math.sin(t * 3 + GN * .4) * Math.min(1, H / 20) * .6, H, base[2]];
  for (let k = 0; k < DRP.length; k++) { const d = DRP[k]; const f = (t * 1.6 + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283; const r = 1.6 * f * (.5 + hsh(k, 3)); d.visible = true; const low = k < 12;
    const o = low ? [base[0], .15, base[2]] : top; d.p = [o[0] + Math.cos(a) * r, o[1] + f * (low ? 1.4 : 2) - f * f * (low ? 1.8 : 4), o[2] + Math.sin(a) * r]; d.mat.a = .8 * (1 - f); } return top; }
// ---------- lake ----------
const LAKE = new Node('box', { c: hex('#3f8ad0'), a: .62, em: .05, spec: .9, out: 0, noShadow: 1 }, [0, 0, 4], [90, 1, 22]); scene.add(LAKE);
const lakeAt = lv => { LAKE.visible = lv > .02; LAKE.p = [0, lv / 2 - .1, 4]; LAKE.s = [90, lv + .2, 22]; };
const DUCK = new Node(null, null, [0, 0, 0]); DUCK.add(B('#ffd23a', [0, .25, 0], [.7, .45, .5], { out: .015 })); DUCK.add(B('#ffd23a', [.3, .65, 0], [.34, .34, .34], { out: .015 })); DUCK.add(B('#f07a2a', [.53, .62, 0], [.16, .08, .16], { out: .01 })); DUCK.add(B('#1b1b20', [.4, .72, .12], [.05, .05, .02], { out: 0 })); DUCK.add(B('#1b1b20', [.4, .72, -.12], [.05, .05, .02], { out: 0 })); DUCK.s = [1.6, 1.6, 1.6]; scene.add(DUCK);
// ---------- cars ----------
const HCAR = car({ body: '#d8483c', stripe: '#f4f1e8' }); HCAR.l1.visible = HCAR.l2.visible = false; HCAR.root.children[1].visible = false; HCAR.root.children[2].visible = false; scene.add(HCAR.root);
HCAR.root.add(B('#2a2a30', [0, .9, .5], [1.6, .05, .6], { out: 0 })); HCAR.root.add(B('#9fd0e8', [0, 1.05, .9], [1.5, .35, .04], { out: 0 }, [-.3, 0, 0]));
const TIX1 = B('#f4f1e8', [.35, 1.08, .97], [.34, .24, .02], { out: .004 }); TIX1.r = [-.3, 0, 0]; HCAR.root.add(TIX1);
const TIX2 = B('#f4f1e8', [.35, 1.15, 1.0], [.34, .24, .02], { out: .004 }); pcar.root.add(TIX2);
const SPOT = [0, 0, 3.4], PCP = [-6.8, 0, 3.4];
const setCar = (p, yaw, roll = 0, pitch = 0) => { HCAR.root.visible = true; HCAR.root.p = p; HCAR.root.r = [pitch, yaw, roll]; };
const setP = (p, roll = 0) => { pcar.root.visible = true; pcar.root.p = p; pcar.root.r = [0, Math.PI / 2, roll]; };
// ---------- people ----------
const PAD = B('#f4f1e8', [0, -.1, .14], [.26, .34, .03], { out: .004 }); const PAD2 = B('#f4f1e8', [0, -.1, .14], [.26, .34, .03], { out: .004 }); hero.armL.end.add(PAD); cop.armL.end.add(PAD2);
const PEOPLE = [hero, cop];
const HP0 = [-1.7, 0, 0.5]; const S0E = [8.5, 3.6, 0.4]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- poses ----------
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const proud = (h, t) => { pose_(h, { sL: [.15, 0, .55], sR: [.15, 0, -.55], eL: [-1.9, 0, 0], eR: [-1.9, 0, 0] }); h.body.r = [-.08, 0, 0]; h.head.r = [-.05, Math.sin(t * 1.3) * .12, 0]; };
const write = (m, t) => { pose_(m, { sL: [-1.3, 0, .2], eL: [-.6, 0, 0], sR: [-1.2, 0, -.1], eR: [-1.0 + Math.sin(t * 30) * .25, 0, 0] }); m.head.r = [.35, 0, 0]; };
const overhead = m => pose_(m, { sL: [-2.9, 0, .35], sR: [-2.9, 0, -.35], eL: [-.3, 0, 0], eR: [-.3, 0, 0] });
const swim = (m, t, lv, p, yaw, go = 1) => { m.root.p = [p[0], lv - 1.05, p[2]]; m.root.r = [1.15 * go, yaw, 0]; const a = t * 9; pose_(m, { sL: [-1.5 + Math.sin(a) * 1.6 * go, 0, .3], sR: [-1.5 - Math.sin(a) * 1.6 * go, 0, -.3], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); m.lL.r = [Math.sin(a * 1.3) * .5, 0, -.1]; m.lR.r = [-Math.sin(a * 1.3) * .5, 0, .1]; m.head.r = [-.9 * go, 0, 0]; m.wob = .3; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
// ---------- timing ----------
const T_CZ = WD.fucking1 - .25, T_CW = WD.minute - .05, T_SLAP1 = WD.ticket1, T_SIT = pend(1) - .45;
const T_GRAB = WD.moved, T_YANK = WD.hydrant2 - .1, T_BLAST = P[3] + .15;
const T_SET = WD.car4 - .1, T_WR = WD.gave - .1, T_SLAP2 = WD.ticket6;
const T_FALL = WD.came7 - .2, T_SPL = WD.down7, T_SHAKE = WD.wet - .1;
const T_PUSH = Math.max(WD.pushed - .15, P[8] + .5), T_ON = WD.geyser - .2, T_LIFT = WD.geyser + .1;
const T_GRAB2 = WD.swam + .6, T_PLUG = WD.back11 - .1, T_DRAIN = T_PLUG + .2;
const T_LAND = WD.down12, T_SW = Math.min(WD.hydrant13 + .35, NEND - .05);
const GH = 34; // geyser height ("space")
// ---------- loop intro ----------
function intro(t) { const h = hero; setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); hydAt(HYDP); h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0) - .3, 0]; proud(h, t); h.body.p = [0, Math.abs(Math.sin(t * 2.2)) * .04, 0];
  const lk = clamp((t - WD.front0 + .2) / .3) * (1 - clamp((t - WD.hydrant0 - .6) / .3)); h.head.r = [.15 * lk, .9 * lk + Math.sin(t * 1.3) * .12 * (1 - lk), 0]; return 'grin'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); GEY.forEach(g => g.visible = false); DRP.forEach(d => d.visible = false); HCAR.root.visible = false; DON.visible = false; pcar.root.visible = false; HYDN.visible = false; HOLE.visible = false; lakeAt(0); DUCK.visible = false;
  TIX1.visible = false; TIX2.visible = false; PAD.visible = false; PAD2.visible = false; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const watch = (h, p) => { const y = yawOf(h.root.p, p) - h.root.r[1]; h.head.r = [0, clamp(y, -1.1, 1.1), 0]; };
const copSit = (t) => { cop.root.visible = true; cop.root.p = [HYDP[0], .5, HYDP[2]]; cop.root.r = [0, -1.2, 0]; sitPose(cop); DON.visible = true; const c = Math.sin(t * 14); pose_(cop, { sR: [-1.9 + c * .1, 0, .1], eR: [-1.3, 0, 0] }); setFace(cop, c > 0 ? 'talk' : 'closed'); };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  // L1: a cop zips in, writes, slaps a ticket on the windshield, then sits on the hydrant with a donut
  if (i === 1) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); hydAt(HYDP); h.root.p = HP0.slice(); h.root.r = [0, yawCam(HP0) - .3, 0]; face = 'neutral'; pose_(h, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] });
    const CW = [1.3, 0, 1.9];
    if (t > T_CZ - .4 && t < T_CW) { cop.root.visible = true; const p = zipTo(cop, [-14, 0, .2], CW, (t - T_CZ + .4) / (T_CW - T_CZ + .4), 110); zipFx(t, p, [1, 0, .1]); setFace(cop, 'squint'); watch(h, p); face = 'wide'; }
    else if (t >= T_CW && t < T_SIT) { cop.root.visible = true; cop.root.p = CW.slice(); cop.root.r = [0, .4, 0]; setFace(cop, 'squint'); face = 'wide'; watch(h, CW);
      if (t < T_SLAP1 - .2) { PAD2.visible = true; write(cop, t); } else { const u = clamp((t - T_SLAP1 + .2) / .2); pose_(cop, { sR: [-1.6 - u * .2, 0, -.3], eR: [-.2, 0, 0] }); cop.root.r = [0, .9, 0]; TIX1.visible = u >= 1; setFace(cop, 'grin'); } }
    else if (t >= T_SIT) { TIX1.visible = true; const u = clamp((t - T_SIT) / .3); if (u < 1) { cop.root.visible = true; cop.root.p = arc(CW, [HYDP[0], .5, HYDP[2]], u, .8); cop.root.r = [0, -1.2, 0]; setFace(cop, 'grin'); } else copSit(t); face = 'squint'; watch(h, HYDP); }
    if (t > T_SLAP1) TIX1.visible = true; }
  // L2: he sneaks up and yanks the hydrant out from under the sitting cop (CRIME #1)
  if (i === 2) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); TIX1.visible = true; HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]];
    const HG = [HYDP[0] - .75, 0, HYDP[2] - .25];
    if (t < T_GRAB) { const u = clamp((t - P[2]) / (T_GRAB - P[2])); h.root.p = lerp3(HP0, HG, u); h.root.r = [0, yawOf(HP0, HG), 0]; walkPose(h, t, 6, .5); h.body.r = [.35, 0, 0]; pose_(h, { sL: [-.6, 0, .6], sR: [-.6, 0, -.6] }); face = 'squint'; hydAt(HYDP); copSit(t); }
    else { h.root.p = HG.slice(); h.root.r = [0, yawOf(HG, HYDP), 0]; const lift = eout(clamp((t - T_YANK) / .3)); hydAt(lerp3(HYDP, A3(HG, [0, 2.75, 0]), lift), [0, 0, .25 * lift]);
      if (lift <= 0) { pose_(h, { sL: [-1.2, 0, .1], sR: [-1.2, 0, -.1] }); h.body.r = [.4, 0, 0]; face = 'squint'; h.body.p = [0, -.15 + Math.sin(t * 40) * .02, 0]; } else { overhead(h); face = 'grin'; h.root.r = [0, yawCam(HG) - .6, 0]; }
      copSit(t); if (lift > 0) { setFace(cop, 'wide'); cop.head.r = [.6, 0, 0]; DON.visible = true; } if (t > T_YANK + .1) burst(T_YANK + .1, t, [HYDP[0], .2, HYDP[2]], [.75, .9, 1], 0, 8, .5, 1.5); } }
  // L3: GEYSER: the cop rockets into space
  if (i === 3) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); TIX1.visible = true; const HG = [HYDP[0] - .75, 0, HYDP[2] - .25]; h.root.p = HG.slice(); h.root.r = [0, yawCam(HG) - .6, 0]; overhead(h); hydAt(A3(HG, [0, 2.75, 0]), [0, 0, .25]);
    if (t < T_BLAST) { copSit(t); setFace(cop, 'wide'); face = 'grin'; }
    else { const u = clamp((t - T_BLAST) / 1.0); const H = .4 + GH * eio(u) * 1.6; const top = geyser(t, H); cop.root.visible = true; cop.root.p = [top[0], top[1] - .3, top[2]]; cop.root.r = [0, -1.2 + (t - T_BLAST) * 3, 0]; sitPose(cop); setFace(cop, 'scream'); pose_(cop, { sL: [-2.8, 0, .5], sR: [-2.8, 0, -.5] }); cop.wob = .5; DON.visible = true;
      face = 'wideup'; h.head.r = [-.6, 0, 0]; h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - T_BLAST) * 6)) * .5, 0]); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; } }
  // L4: carries the hydrant overhead to the police car and plants it
  if (i === 4) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); TIX1.visible = true; geyser(t, GH * 1.6); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; const HG = [HYDP[0] - .75, 0, HYDP[2] - .25], HE = [HYD2[0] + .9, 0, HYD2[2] - .3];
    if (t < T_SET) { const u = clamp((t - P[4]) / (T_SET - P[4])); h.root.p = lerp3(HG, HE, u); h.root.r = [0, -Math.PI / 2, 0]; walkPose(h, t, 9, .8); overhead(h); late.push(() => { HYDN.p = wp(h.head, [0, .85, 0]); HYDN.r = [0, 0, Math.sin(t * 9) * .15]; }); HYDN.visible = true; face = 'grin'; }
    else { h.root.p = HE.slice(); h.root.r = [0, yawCam(HE) - .4, 0]; const u = clamp((t - T_SET) / .25); hydAt(A3(HYD2, [0, (1 - u) * 1.2, 0])); face = 'grin'; if (u >= 1) { proud(h, t); burst(T_SET + .25, t, [HYD2[0], .1, HYD2[2]], [.8, .76, .7], 0, 8, .8, .8); } } }
  // L5: now the COP is illegally parked: he points, bounces with joy
  if (i === 5) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); TIX1.visible = true; geyser(t, GH * 1.6); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; hydAt(HYD2); const HE = [HYD2[0] + 1.2, 0, HYD2[2] - .6];
    h.root.p = HE.slice(); h.root.r = [0, yawCam(HE) - .2, 0]; pose_(h, { sR: [-1.6, 0, -.9], eR: [0, 0, 0], sL: [.1, 0, .5], eL: [-1.9, 0, 0] }); face = t > WD.fucking2 - .1 ? 'scream' : 'grin';
    if (t > WD.fucking2 - .1) { h.root.p = A3(HE, [0, Math.abs(Math.sin((t - WD.fucking2) * 10)) * .55, 0]); rage(h, t); face = Math.sin(t * 20) > 0 ? 'grin' : 'scream'; } }
  // L6: writes the cop a ticket (CRIME #2)
  if (i === 6) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); TIX1.visible = true; geyser(t, GH * 1.6); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; hydAt(HYD2); const HW = [-4.9, 0, 2.0];
    h.root.p = HW.slice(); h.root.r = [0, yawCam(HW), 0];
    if (t < T_SLAP2 - .2) { PAD.visible = true; write(h, t); face = 'squint'; } else { const u = clamp((t - T_SLAP2 + .2) / .2); h.root.r = [0, -1.6, 0]; pose_(h, { sR: [-1.6 - u * .2, 0, -.3], eR: [-.2, 0, 0] }); TIX2.visible = u >= 1; face = 'grin'; if (t > T_SLAP2 + .4) { h.root.r = [0, yawCam(HW) - .3, 0]; proud(h, t); } } }
  // L7: the cop falls out of the sky, SPLAT, soaked, shakes himself like a dog
  if (i === 7) { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); TIX1.visible = true; TIX2.visible = true; geyser(t, GH * 1.6); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; hydAt(HYD2); const HW = [-4.9, 0, 2.0], CL = [-2.7, 0, 2.6];
    h.root.p = HW.slice(); h.root.r = [0, yawOf(HW, CL), 0]; face = t > T_SPL ? 'wide' : 'wideup'; h.head.r = t > T_SPL ? [0, 0, 0] : [-.6, 0, 0];
    cop.root.visible = true; DON.visible = true; if (t < T_SPL) { const u = clamp((t - T_FALL) / (T_SPL - T_FALL)); cop.root.p = A3(CL, [0, (1 - u * u) * 25, 0]); cop.root.r = [0, t * 8, 0]; setFace(cop, 'scream'); pose_(cop, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); cop.wob = .6; }
    else { cop.root.p = CL.slice(); cop.root.r = [0, yawOf(CL, HW) + .7, 0]; const sq = clamp((t - T_SPL) / .25); cop.root.s = [1 + (1 - sq) * .4, .6 + .4 * sq, 1 + (1 - sq) * .4]; burst(T_SPL, t, [CL[0], .2, CL[2]], [.75, .9, 1], 0, 16, 1.6, 2.2); setFace(cop, 'squint');
      if (t > T_SHAKE) { const d = t - T_SHAKE; cop.body.r = [0, Math.sin(d * 45) * .5 * Math.max(0, 1 - d * .8), Math.sin(d * 45) * .15]; cop.head.r = [0, Math.sin(d * 45 + 1) * .6 * Math.max(0, 1 - d * .8), 0]; cop.wob = .6; setFace(cop, 'closed'); for (let k = 12; k < 36; k++) { const q = DRP[k]; const f = (d * 2 + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283; q.visible = d < 1.2; q.p = [CL[0] + Math.cos(a) * f * 2, 1.4 + f * .8 - f * f * 2, CL[2] + Math.sin(a) * f * 2]; q.mat.a = .8 * (1 - f); } } } }
  // L8: the cop zips round and pushes his car sideways onto the geyser; it gets lifted
  if (i === 8) { setP(PCP.slice()); TIX2.visible = true; hydAt(HYD2); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; const HW = [-4.9, 0, 1.0];
    h.root.p = HW.slice(); h.root.r = [0, yawOf(HW, SPOT) + .4, 0]; face = 'wide'; cop.root.visible = true; DON.visible = false;
    const pu = clamp((t - T_PUSH) / (T_ON - T_PUSH)); const cz = lerp(SPOT[2], HYDP[2], eio(pu)); const lift = t > T_LIFT ? (t - T_LIFT) * (t - T_LIFT) * 5 + (t - T_LIFT) * 2 : 0;
    geyser(t, cz > HYDP[2] + 1.45 ? GH * 1.6 : .6 + lift); setCar([0, lift, cz], Math.PI / 2, 0, Math.sin(t * 7) * .05 * (lift > 0)); TIX1.visible = true;
    if (t < T_PUSH) { const p = zipTo(cop, [-2.7, 0, 2.6], [0, 0, 6.0], clamp((t - P[8]) / (T_PUSH - P[8])), 110); zipFx(t, p, [1, 0, 1]); setFace(cop, 'squint'); }
    else { cop.root.p = [0, 0, cz + 2.4]; cop.root.r = [0, Math.PI, 0]; walkPose(cop, t, 14, .9); cop.body.r = [.45, 0, 0]; pose_(cop, { sL: [-1.5, 0, .2], sR: [-1.5, 0, -.2] }); setFace(cop, 'grin'); if (pu >= 1) { cop.root.r = [0, yawCam([0, 0, cz + 2.4]), 0]; resetPose(cop); cop.root.p = [0, 0, cz + 2.4]; cop.root.r = [0, yawCam([0, 0, cz + 2.4]), 0]; pose_(cop, { sL: [.1, 0, .3], sR: [.1, 0, -.3] }); } }
    if (lift > 0) { face = 'scream'; rage(h, t); } }
  // L9: his car in space; he rages below, the cop salutes it with a donut
  if (i === 9) { setP(PCP.slice()); TIX2.visible = true; hydAt(HYD2); HOLE.visible = true; HOLE.p = [HYDP[0], .005, HYDP[2]]; const d = t - T_LIFT; const lift = Math.min(GH * 1.5, d * d * 1.6 + d * 2.5); const top = geyser(t, lift + .6); setCar([top[0] - .3, lift, HYDP[2]], Math.PI / 2 + d * .6, Math.sin(t * 2) * .2); TIX1.visible = true;
    const HW = [-1.2, 0, -0.4]; h.root.p = HW.slice(); h.root.r = [0, yawCam(HW, [5.5, 1.2, -2.0]), 0]; face = t > WD.fucking3 - .1 ? 'scream' : 'wideup'; h.head.r = [-.5, 0, 0];
    if (t > WD.fucking3 - .1) { rage(h, t); h.root.p = A3(HW, [0, Math.abs(Math.sin((t - WD.fucking3) * 11)) * .6, 0]); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - WD.fucking3) * 6)) * .5, 0]); }
    cop.root.visible = true; DON.visible = true; const CP = [-3.2, 0, -1.0]; cop.root.p = CP.slice(); cop.root.r = [0, yawOf(CP, [4.0, 2.4, -4.6]), 0]; pose_(cop, { sR: [-2.3, 0, -.9], eR: [-2.1, 0, 0] }); setFace(cop, 'grin'); cop.head.r = [-.5, 0, 0]; }
  // L10: the street becomes a lake: everyone floats
  if (i === 10) { const u = eout(clamp((t - P[10]) / (pend(10) - P[10] - .3))); const lv = .02 + 1.5 * u; lakeAt(lv); geyser(t, GH * 1.6); hydAt(HYD2); setP([PCP[0], Math.max(0, lv - .5) + Math.sin(t * 3) * .06 * u, PCP[2]], Math.sin(t * 2.2) * .06 * u); TIX2.visible = true;
    const HW = [-1.2, 0, -0.4]; if (lv < .8) { h.root.p = A3(HW, [0, Math.max(0, lv - .3), 0]); h.root.r = [0, yawCam(HW, [5.5, 1.2, -2.0]), 0]; face = 'worry'; pose_(h, { sL: [-.3, 0, .8], sR: [-.3, 0, -.8] }); }
    else { swim(h, t, lv, HW, .6, .3); h.root.r = [.2, .6, 0]; face = 'worry'; h.head.r = [0, 0, 0]; }
    cop.root.visible = true; DON.visible = true; const CP = [1.8, 0, -0.6]; cop.root.p = [CP[0] + u * .8, Math.max(0, lv - .45), CP[2] + u * 1.4]; cop.root.r = [lv > .8 ? -1.3 : 0, -1.0 + t * .3, 0]; pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0], sL: [-.2, 0, 1.2] }); setFace(cop, Math.sin(t * 14) > 0 ? 'talk' : 'closed');
    DUCK.visible = lv > .5; DUCK.p = [3.5 - u * 1.5, lv - .3, 4.8]; DUCK.r = [0, 2.5 + Math.sin(t * 1.5) * .3, Math.sin(t * 2) * .08]; }
  // L11: he swims to the hydrant, drags it back and plugs the hole (CRIME #3); the lake drains
  if (i === 11) { const dr = clamp((t - T_DRAIN) / .7); const lv = 1.52 * (1 - eio(dr)); lakeAt(lv); setP([PCP[0], Math.max(0, lv - .5) + Math.sin(t * 3) * .06 * (lv > .5), PCP[2]], Math.sin(t * 2.2) * .06 * (lv > .5)); TIX2.visible = true;
    DUCK.visible = true; DUCK.p = [2.0, Math.max(0, lv - .3), 4.8]; DUCK.r = [0, 2.5, 0];
    const HW = [-1.2, 0, -0.4], HA = [HYD2[0] + .9, 0, HYD2[2] - .2], HB = [HYDP[0] - .9, 0, HYDP[2] - .2];
    if (t < T_GRAB2) { const u = clamp((t - P[11]) / (T_GRAB2 - P[11])); swim(h, t, 1.52, lerp3(HW, HA, u), yawOf(HW, HA)); hydAt([HYD2[0], 0, HYD2[2]]); face = 'squint'; }
    else if (t < T_PLUG) { const u = clamp((t - T_GRAB2) / (T_PLUG - T_GRAB2)); swim(h, t, 1.52, lerp3(HA, HB, u), Math.PI / 2); late.push(() => { HYDN.p = A3(wp(h.armL.end, [0, 0, 0]), [0, -.6, 0]); HYDN.r = [0, 0, -1.2]; }); HYDN.visible = true; face = 'squint'; }
    else { const k = clamp((t - T_PLUG) / .2); h.root.p = HB.slice(); h.root.r = [0, Math.PI / 2, 0]; hydAt(A3(HYDP, [0, (1 - k) * .8, 0])); pose_(h, { sL: [-1.4 + k * .4, 0, .2], sR: [-1.4 + k * .4, 0, -.2] }); h.body.r = [.5 * (1 - dr), 0, 0]; face = 'grin'; if (dr >= 1) { h.root.r = [0, yawCam(HB), 0]; proud(h, t); } }
    if (t < T_PLUG + .1) geyser(t, t < T_PLUG ? GH * 1.6 : GH * 1.6 * (1 - (t - T_PLUG) / .1)); else burst(T_PLUG + .1, t, [HYDP[0], .3, HYDP[2]], [.75, .9, 1], 0, 10, .8, 1.2);
    cop.root.visible = true; DON.visible = true; const CP = [2.6, 0, 0.8]; cop.root.p = [CP[0], Math.max(0, lv - .45), CP[2]]; cop.root.r = [lv > .8 ? -1.3 : 0, .4, 0]; setFace(cop, lv > .8 ? 'closed' : 'wide'); pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0], sL: [-.2, 0, 1.2] }); }
  // L12: his car comes down: BOOM, back at the curb
  if (i === 12) { setP(PCP.slice()); TIX2.visible = true; hydAt(HYDP); const HB = [HYDP[0] - 1.9, 0, HYDP[2] - 1.3]; h.root.p = HB.slice(); h.root.r = [0, yawCam(HB), 0];
    if (t < T_LAND) { const u = clamp((t - P[12]) / (T_LAND - P[12])); setCar([SPOT[0], (1 - u * u) * 40, SPOT[2]], Math.PI / 2 + (1 - u) * 3, 0); face = 'wideup'; h.head.r = [-.6, .4, 0]; pose_(h, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9] }); }
    else { const d = t - T_LAND; setCar([SPOT[0], Math.abs(Math.sin(d * 9)) * .9 * Math.max(0, 1 - d * 1.6), SPOT[2]], Math.PI / 2, 0); burst(T_LAND, t, [SPOT[0], .2, SPOT[2]], [.8, .76, .7], 0, 16, 2.2, 1.4); face = 'wide'; h.root.p = A3(HB, [0, Math.max(0, Math.sin(d * 10)) * .3 * Math.max(0, 1 - d * 2), 0]); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(d * 7)) * .5, 0]); }
    TIX1.visible = true; const cu = (t - P[12] - .1) / .6; if (cu > 0 && cu < 1) { cop.root.visible = true; const p = zipTo(cop, [2.6, 0, 0.8], [20, 0, 0.6], cu, 120); zipFx(t, p, [1, 0, 0]); setFace(cop, 'grin'); DON.visible = true; } }
  // L13: right in front of the hydrant: he walks back to his spot, proud (-> loop)
  if (i === 13) { if (t >= T_SW) face = intro(t - T_END);
    else { setCar(SPOT.slice(), Math.PI / 2); setP(PCP.slice()); hydAt(HYDP); TIX2.visible = true; TIX1.visible = t < WD.front13; const HB = [HYDP[0] - 1.9, 0, HYDP[2] - 1.3]; const u = clamp((t - P[13]) / Math.max(.3, T_SW - P[13] - .2));
      h.root.p = lerp3(HB, HP0, eio(u)); h.root.r = [0, lerp(yawOf(HB, HP0), yawCam(HP0) - .3, clamp(u * 1.5 - .5)), 0]; if (u < 1) walkPose(h, t, 9, .7 * (1 - u)); proud(h, t); face = 'grin';
      if (t > WD.front13 - .1 && t < WD.front13 + .3) burst(WD.front13 - .1, t, [.75, 1.2, 3.4], [.95, .95, .9], 0, 6, .4, 1); } }
  setFace(h, face); }
