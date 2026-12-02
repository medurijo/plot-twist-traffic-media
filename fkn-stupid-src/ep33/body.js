// ===================== EP33 scene: THE SNOW ANGEL =====================
const HAT0 = hero.hat.p.slice();
R.mesh('mound', Geo.lathe([[1e-4, 0], [.5, 0], [.47, .1], [.4, .3], [.29, .58], [.16, .84], [.05, .97], [1e-4, 1]], 28));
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
// ---------- angel imprint texture ----------
function angelDraw(x, w, h, bg) { x.fillStyle = bg; x.fillRect(0, 0, w, h); const cx = w / 2; x.fillStyle = '#a9bcdc'; x.strokeStyle = '#7f96c0'; x.lineWidth = 7;
  const shape = () => { x.beginPath(); x.arc(cx, 44, 30, 0, 6.283); x.moveTo(cx - 34, 84);
    x.quadraticCurveTo(cx - 70, 30, cx - 118, 52); x.quadraticCurveTo(cx - 126, 120, cx - 40, 150); x.lineTo(cx - 92, 248); x.lineTo(cx + 92, 248); x.lineTo(cx + 40, 150); x.quadraticCurveTo(cx + 126, 120, cx + 118, 52); x.quadraticCurveTo(cx + 70, 30, cx + 34, 84); x.closePath(); };
  shape(); x.fill(); x.stroke(); x.fillStyle = '#93a9d0'; x.beginPath(); x.ellipse(cx, 150, 26, 70, 0, 0, 6.283); x.fill();
  x.strokeStyle = 'rgba(150,165,195,.6)'; x.lineWidth = 3; for (let k = 0; k < 5; k++) { x.beginPath(); x.arc(cx - 40, 120, 30 + k * 16, Math.PI * .95, Math.PI * 1.35); x.stroke(); x.beginPath(); x.arc(cx + 40, 120, 30 + k * 16, -Math.PI * .35, Math.PI * .05); x.stroke(); } }
texC('angel', 256, 256, (x, w, h) => angelDraw(x, w, h, '#eef2f8'));
texC('angelS', 256, 256, (x, w, h) => angelDraw(x, w, h, '#f4f7fc'));
const FLAT = [-Math.PI / 2, 0, 0];
const ANG = [9.4, 0, -3.2], AC = [9.4, .03, -4.6], CANG = [12.7, 0, -3.2], CAC = [12.7, .035, -4.6];
const IMP = new Node('quad', { c: [1, 1, 1], tex: 'angel', spec: 0, rim: 0, out: 0, noShadow: 1 }, AC, [3.3, 3.3, 1], FLAT); scene.add(IMP);
const IMP2 = new Node('quad', { c: [1, 1, 1], tex: 'angel', spec: 0, rim: 0, out: 0, noShadow: 1 }, CAC, [3.3, 3.3, 1], FLAT); scene.add(IMP2);
const HOLE = new Node(); HOLE.p = AC.slice(); scene.add(HOLE); HOLE.add(new Node('quad', { c: hex('#6b9a50'), spec: 0, rim: 0, out: 0, noShadow: 1 }, [0, .005, 0], [3.2, 3.2, 1], FLAT));
for (const [x, z, sx, sz] of [[0, -1.65, 3.4, .12], [0, 1.65, 3.4, .12], [-1.65, 0, .12, 3.4], [1.65, 0, .12, 3.4]]) HOLE.add(B('#d6deec', [x, .06, z], [sx, .16, sz], { out: .01 }));
const SLAB = new Node(); scene.add(SLAB); SLAB.add(new Node('box', SNOW, [0, 0, 0], [3.2, .32, 3.2])); SLAB.add(new Node('quad', { c: [1, 1, 1], tex: 'angelS', spec: 0, rim: 0, out: 0 }, [0, .165, 0], [3.1, 3.1, 1], FLAT));
const MND = new Node('mound', SNOW); scene.add(MND);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const NDOOR = [7.5, 0, -6.4], NBH = [6.5, 0, -4.1], HY = [1.6, 0, -4.4];
function mkCuff() { const o = { a: new Node('cyl', { c: hex('#b9bcc4'), out: .006, spec: .9, rim: .4 }, [0, 0, 0], [.16, .03, .16]), b: new Node('cyl', { c: hex('#b9bcc4'), out: .006, spec: .9, rim: .4 }, [0, 0, 0], [.16, .03, .16]), ch: B('#8a8e96', [0, 0, 0], [.03, .03, .2], { out: 0, spec: .9 }) }; scene.add(o.a, o.b, o.ch); return o; }
function setCuff(c, a, b) { c.a.visible = c.b.visible = c.ch.visible = true; c.a.p = a; c.b.p = b; const m = lerp3(a, b, .5), d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]); c.ch.p = m; c.ch.s = [.03, .03, Math.max(.05, l)]; c.ch.r = [-Math.asin(clamp(d[1] / Math.max(l, 1e-4), -1, 1)), Math.atan2(d[0], d[2]), 0]; }
const CU1 = mkCuff(), CU2 = mkCuff();
const mkBeard = (m, z) => { const n = new Node(null, null, [0, .08, z]); n.add(B('#7a6450', [0, -.5, 0], [.34, 1, .2], { out: .01 })); m.head.add(n); return n; };
const HBRD = mkBeard(hero, .32), CBRD = mkBeard(cop, .5);
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const point = (h, t) => { pose_(h, { sR: [-1.6, 0, -.1], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const flap = (m, t, sp = 9, amt = 1) => { const a = (Math.sin(t * sp) * .5 + .5) * amt; pose_(m, { sL: [0, 0, .2 + a * 2.5], sR: [0, 0, -.2 - a * 2.5], eL: [0, 0, 0], eR: [0, 0, 0], lL: [0, 0, -.05 - a * .55], lR: [0, 0, .05 + a * .55] }); m.wob = .3; };
const lie = (m, p, yaw = 0) => { m.root.p = p.slice(); m.root.r = [-Math.PI / 2, yaw, 0]; };
const handsFront = m => pose_(m, { sL: [-.7, 0, -.35], eL: [-.4, 0, 0], sR: [-.7, 0, .35], eR: [-.4, 0, 0] });
// ---------- timing ----------
const S0E = [10.8, 6.4, 1.6]; const yawCam = p => yawOf(p, S0E);
const T_CUT = WD.out2 + .05, T_LIFT = WD.carried - .05, T_HOME = WD.home2 + .3;
const T_THR = WD.threw + .05, T_HIT = WD.right + .05;
const T_CA = WD.slipped7 - .45, T_SLIP = WD.slipped7 + .05, T_FLAT = T_SLIP + .45, COPRUN = [11.0, 0, .3];
const T_C1 = WD.cop10 - .1, T_C2 = WD.back11 - .1;
const T_WALK = P[13], T_SL = WD.slipped13 + .02, T_LAND = NEND - .12;
// ---------- loop intro: lying in the neighbor's snow, flapping; the imprint grows ----------
function intro(t) { const h = hero; lie(h, ANG, 0); const amt = clamp((t + 1.2) / .8); flap(h, t, 9, amt); IMP.visible = true; const g = clamp((t + .9) / 2.6); IMP.s = [3.3 * (.35 + .65 * g), 3.3, 1]; IMP.mat.c = [1, 1, 1];
  let f = Math.sin(t * 4) > 0 ? 'grin' : 'closed'; if (t > WD.lawn0) { f = 'grin'; } return f; }
function hideAll() { for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); IMP.visible = false; IMP2.visible = false; HOLE.visible = false; SLAB.visible = false; MND.visible = false; DON.visible = false; pcar.root.visible = false; NB.phone.visible = false;
  for (const c of [CU1, CU2]) c.a.visible = c.b.visible = c.ch.visible = false; HBRD.visible = false; CBRD.visible = false; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function buried(t, talk = false) { MND.visible = true; MND.p = NBH.slice(); MND.s = [2.9, 2.15, 2.9]; NB.root.visible = true; NB.root.p = A3(NBH, [0, -.15, 0]); NB.root.r = [0, yawOf(NBH, [5.5, 3.8, 3.5]), 0]; pose_(NB, { sL: [0, 0, .1], sR: [0, 0, -.1] }); NB.wob = .1; setFace(NB, talk ? (Math.sin(t * 15) > 0 ? 'talk' : 'squint') : 'dizzy'); }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  // persistent props by phase
  if (i >= 1 && i <= 1) { IMP.visible = true; IMP.s = [3.3, 3.3, 1]; }
  if (i === 2 && t < T_CUT + .25) { IMP.visible = true; IMP.s = [3.3, 3.3, 1]; }
  if (i >= 2 && i <= 11 && !(i === 2 && t < T_CUT + .25)) HOLE.visible = true;
  if (i >= 5 && i <= 11 && !(i === 5 && t < T_HIT)) buried(t, i === 6);
  if (i >= 8 && i <= 11) { IMP2.visible = true; IMP2.s = [3.3 * (i === 8 ? .35 + .65 * clamp((t - P[8]) / (pend(8) - P[8])) : 1), 3.3, 1]; }
  if (i === 0) face = intro(t);
  // L1: neighbor bursts out of his door pointing; the hero sits up -> FUCKING trespassing (CRIME #1)
  if (i === 1) { lie(h, ANG, 0); NB.root.visible = true; NB.root.p = NDOOR.slice(); NB.root.r = [0, yawOf(NDOOR, [6.0, 4.2, 3.6]), 0]; point(NB, t); NB.sR.r = [-1.5, 0, -.5]; setFace(NB, Math.sin(t * 16) > 0 ? 'scream' : 'squint'); NB.root.p = A3(NDOOR, [0, Math.abs(Math.sin(t * 10)) * .2, 0]);
    if (t < WD.lying + .2) { flap(h, t, 9); face = 'grin'; } else if (t < WD.fucking1 - .1) { h.root.r = [-Math.PI / 2 * (1 - eout(clamp((t - WD.lying - .2) / .3))) , 0, 0]; h.root.p = ANG.slice(); face = 'wide'; pose_(h, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); h.root.r[1] = yawOf(ANG, [6, 4.2, 3.6]) * eout(clamp((t - WD.lying - .2) / .3)); }
    else { h.root.r = [0, yawOf(ANG, [6, 4.2, 3.6]), 0]; h.root.p = A3(ANG, [0, Math.abs(Math.sin(t * 12)) * .6, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2: runs around the angel (cutting), lifts the slab and carries it home
  if (i === 2) { if (t < T_CUT) { const u = clamp((t - P[2]) / (T_CUT - P[2])); const per = u * 4 % 4, s = Math.floor(per), f = per - s; const c = [[-1, 1], [1, 1], [1, -1], [-1, -1], [-1, 1]]; const a = c[s], b = c[s + 1];
      const p = [AC[0] + lerp(a[0], b[0], f) * 1.9, 0, AC[2] + lerp(a[1], b[1], f) * 1.9]; h.root.p = p; h.root.r = [0, Math.atan2(b[0] - a[0], b[1] - a[1]), 0]; runPose(h, t, 34); pose_(h, { sR: [-1.2, 0, -.2], eR: [-.6, 0, 0] }); face = 'squint'; late.push(() => stream(t, A3(p, [0, .3, 0]), [-(b[0] - a[0]), 0, -(b[1] - a[1])], 2, 0, 14, .4, 2.5, .5));
      if (u > .05) burst(Math.floor(t * 10) / 10, t, A3(p, [0, .1, 0]), [.95, .97, 1], 0, 8, .9, .5); }
    else { SLAB.visible = true; const lift = eout(clamp((t - T_LIFT) / .3)); const hp = t < T_LIFT + .3 ? A3(AC, [0, 0, 1.9]) : lerp3(A3(AC, [0, 0, 1.9]), HY, eio(clamp((t - T_LIFT - .3) / (T_HOME - T_LIFT - .3)))); hp[1] = 0;
      h.root.p = hp; h.root.r = [0, t < T_LIFT + .3 ? Math.PI : -Math.PI / 2, 0]; if (t < T_LIFT) { pose_(h, { sL: [-1.4, 0, .3], sR: [-1.4, 0, -.3] }); h.body.r = [.4, 0, 0]; face = 'squint'; SLAB.p = A3(AC, [0, .14, 0]); SLAB.r = [0, 0, 0]; }
      else { pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25], eL: [-.15, 0, 0], eR: [-.15, 0, 0] }); if (t > T_LIFT + .3) walkPose(h, t, 14, .8), pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25] }); face = t > T_LIFT + .3 ? 'grin' : 'squint'; h.wob = .35;
        const top = A3(h.root.p, [0, 3.35 + Math.sin(t * 14) * .04, 0]); SLAB.p = lerp3(A3(AC, [0, .14, 0]), top, lift); SLAB.r = [(.6 + Math.sin(t * 7) * .05) * lift, 0, Math.sin(t * 5) * .06 * lift]; }
      if (t > T_CUT && t < T_CUT + .5) burst(T_CUT, t, A3(AC, [0, .3, 0]), [.95, .97, 1], 0, 14, 2.4, .8); } }
  // L3: neighbor points at the hole: taking someone's snow? Theft (CRIME #2)
  if (i === 3) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, [4.0, 4.4, 6.0]) - .2, 0]; pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25], eL: [-.15, 0, 0], eR: [-.15, 0, 0] }); SLAB.visible = true; late.push(() => { SLAB.p = A3(HY, [0, 3.35, 0]); SLAB.r = [.7, 0, Math.sin(t * 5) * .04]; });
    face = t < WD.theft - .1 ? 'neutral' : 'wide'; if (t > WD.theft - .1) h.body.p = [0, Math.abs(Math.sin(t * 14)) * .15, 0];
    NB.root.visible = true; NB.root.p = NBH.slice(); NB.root.r = [0, yawOf(NBH, HY) * .5 + yawOf(NBH, [4, 4.4, 6]) * .5, 0]; point(NB, t); setFace(NB, Math.sin(t * 15) > 0 ? 'scream' : 'squint'); NB.root.p = A3(NBH, [0, Math.abs(Math.sin(t * 9)) * .2, 0]); }
  // L4: throws it back (spinning arc)
  if (i === 4 || (i === 5 && t < T_HIT)) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, NBH), 0]; SLAB.visible = true;
    if (t < T_THR) { pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25] }); h.body.r = [-.35, 0, 0]; face = 'squint'; late.push(() => { SLAB.p = A3(HY, [-.3, 3.3, 0]); SLAB.r = [0, 0, .2]; }); }
    else { const u = clamp((t - T_THR) / (T_HIT - T_THR)); SLAB.p = arc(A3(HY, [0, 3.3, 0]), A3(NBH, [0, 2.3, 0]), u, 3.0); SLAB.r = [u * 8, u * 2, u * 3]; pose_(h, { sL: [-1.6, 0, .4], sR: [-1.6, 0, -.4] }); h.body.r = [.35, 0, 0]; face = 'grin'; }
    NB.root.visible = true; NB.root.p = NBH.slice(); NB.root.r = [0, yawOf(NBH, HY), 0]; if (t < T_THR) { point(NB, t); setFace(NB, 'squint'); } else { pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); setFace(NB, 'scream'); NB.wob = .4; } }
  // L5: splat: the neighbor is buried up to the head
  if (i === 5 && t >= T_HIT) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, [5.5, 3.8, 3.5]), 0]; proud(h); face = 'grin'; const d = t - T_HIT; MND.s = [2.9 * (1 + Math.exp(-d * 8) * .2), 2.15 * (1 - Math.exp(-d * 8) * .2), 2.9 * (1 + Math.exp(-d * 8) * .2)]; burst(T_HIT, t, A3(NBH, [0, 1.2, 0]), [.95, .97, 1], 0, 16, 2.8, 1.6); }
  // L6: the neighbor calls the cops (phone arm sticks out of the mound)
  if (i === 6) { h.root.p = HY.slice(); h.root.r = [0, yawOf(HY, [4.2, 3, 2.8]), 0]; proud(h); face = 'grin'; NB.phone.visible = true; pose_(NB, { sR: [-2.9, 0, -.25], eR: [-1.2, 0, 0] }); NB.sR.r = [-2.6, 0, .4]; NB.eR.r = [-1.9, 0, 0]; }
  // L7: the cop sprints in along the sidewalk, hops the fence and slips
  if (i === 7) { cop.root.visible = true; DON.visible = true;
    if (t < T_CA) { const u = clamp((t - P[7]) / (T_CA - P[7])); cop.root.p = [lerp(-14, COPRUN[0], u), 0, COPRUN[2]]; cop.root.r = [0, Math.PI / 2, 0]; wheelRun(cop, t, 80, .75); setFace(cop, 'squint'); late.push(() => stream(t, A3(cop.root.p, [-.5, 1.3, 0]), [-1, 0, 0], 5, 0, 20, .9, 2.5, .55)); dust(t, cop.root.p); }
    else if (t < T_SLIP) { const u = clamp((t - T_CA) / (T_SLIP - T_CA)); cop.root.p = arc(COPRUN, A3(CANG, [0, 0, .2]), u, 1.6); cop.root.r = [0, yawOf(COPRUN, CANG), 0]; pose_(cop, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); cop.lL.r = [-1.2, 0, 0]; cop.lR.r = [.6, 0, 0]; setFace(cop, 'grin'); }
    else { const u = clamp((t - T_SLIP) / (T_FLAT - T_SLIP)); cop.root.p = [CANG[0], Math.sin(u * Math.PI) * 1.4, CANG[2]]; cop.root.r = [-Math.PI / 2 * eout(u), Math.PI * (1 - u), 0]; pose_(cop, { sL: [-2.8, 0, .9], sR: [-2.8, 0, -.9] }); cop.lL.r = [-1.6 * (1 - u), 0, -.3]; cop.lR.r = [-1.2 * (1 - u), 0, .3]; setFace(cop, 'scream'); cop.wob = .6; if (u >= 1) { lie(cop, CANG, 0); burst(T_FLAT, t, A3(CAC, [0, .2, 0]), [.95, .97, 1], 0, 12, 2.4, .8); } } }
  // L8: the cop makes a FUCKING snow angel
  if (i === 8) { cop.root.visible = true; DON.visible = true; lie(cop, CANG, 0); flap(cop, t, 12); setFace(cop, t > WD.fucking2 - .1 ? (Math.sin(t * 8) > 0 ? 'grin' : 'closed') : 'dizzy');
    h.root.p = [8.2, 0, -1.0]; h.root.r = [0, yawOf([8.2, 0, -1], CANG), 0]; pose_(h, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); face = 'wide'; }
  // L9: on the neighbor's lawn: the hero points from the sidewalk (CRIME #3)
  if (i === 9) { cop.root.visible = true; DON.visible = true; lie(cop, CANG, 0); flap(cop, t, 6, .5); setFace(cop, 'grin'); const hp = [10.8, 0, -1.2]; h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 9)) * .3, 0]); h.root.r = [0, yawOf(hp, [9.6, 7.4, 6.8]) + .6, 0]; point(h, t); face = Math.sin(t * 15) > 0 ? 'talksq' : 'squint'; }
  // L10: he arrests the cop (cuffs)
  if (i === 10 || i === 11) { cop.root.visible = true; DON.visible = true; const cp = A3(CANG, [0, 0, -.6]); cop.root.p = cp; cop.root.r = [0, yawOf(cp, [11.2, 3.6, 4.6]) + .5, 0]; handsFront(cop);
    const hp = [11.2, 0, -2.6]; h.root.p = hp; h.root.r = [0, yawOf(hp, cp) * .5 + yawOf(hp, [11.2, 3.6, 4.6]) * .5, 0]; }
  if (i === 10) { if (t < T_C1) { const u = clamp((t - P[10]) / (T_C1 - P[10])); cop.root.r[0] = -Math.PI / 2 * (1 - eout(u)); cop.root.p = u < 1 ? lerp3(CANG, cop.root.p, eout(u)) : cop.root.p; setFace(cop, 'wide'); h.root.p = arc([10.8, 0, -1.2], [11.2, 0, -2.6], u, 1.2); pose_(h, { sL: [-1.4, 0, .3], sR: [-1.4, 0, -.3] }); face = 'squint'; }
    else { late.push(() => setCuff(CU1, wp(cop.armL.end, [0, -.05, 0]), wp(cop.armR.end, [0, -.05, 0]))); setFace(cop, Math.sin(t * 6) > 0 ? 'worry' : 'squint'); proud(h); face = 'grin'; } }
  // L11: the cop arrests him back (cuffs the hero's wrist to his own)
  if (i === 11) { late.push(() => setCuff(CU1, wp(cop.armL.end, [0, -.05, 0]), wp(cop.armR.end, [0, -.05, 0])));
    if (t < T_C2) { proud(h); face = 'grin'; setFace(cop, 'squint'); cop.body.r = [0, Math.sin(t * 10) * .2, 0]; }
    else { pose_(h, { sR: [-.9, 0, -.2], eR: [-.4, 0, 0], sL: [-.3, 0, .6] }); face = Math.sin(t * 14) > 0 ? 'scream' : 'squint'; setFace(cop, 'grin'); pose_(cop, { sR: [-.9, 0, .1] }); late.push(() => setCuff(CU2, wp(hero.armR.end, [0, -.05, 0]), wp(cop.armR.end, [0, -.08, 0]))); h.root.p = A3(h.root.p, [0, Math.abs(Math.sin(t * 14)) * .2, 0]); } }
  // L12: SIX FUCKING MONTHS LATER: both still sitting on the curb, cuffed together, beards to the ground
  if (i === 12) { const sp = [4.4, 0, 1.55], cpp = [5.7, 0, 1.55]; h.root.p = sp; cop.root.visible = true; DON.visible = true; cop.root.p = cpp; h.root.r = [0, yawOf(sp, [5.6, 3.0, 9.0]), 0]; cop.root.r = [0, yawOf(cpp, [5.6, 3.0, 9.0]), 0]; 
    const g = .35 + 1.25 * clamp((t - P[12]) / (pend(12) - P[12])); HBRD.visible = true; CBRD.visible = true; HBRD.s = [1, g, 1]; CBRD.s = [1, g, 1]; pose_(h, { sR: [-.5, 0, .3], eR: [-.6, 0, 0], sL: [-.2, 0, .3] }); pose_(cop, { sL: [-.5, 0, -.3], eL: [-.6, 0, 0], sR: [-.2, 0, -.3] });
    face = t > WD.fucking3 - .1 && t < WD.months + .1 ? 'scream' : 'half'; setFace(cop, 'half'); late.push(() => setCuff(CU2, wp(hero.armR.end, [0, -.05, 0]), wp(cop.armL.end, [0, -.05, 0]))); if (t > WD.fucking3 - .1 && t < WD.months + .1) h.body.r = [0, 0, Math.sin(t * 20) * .1]; }
  // L13: walks home, slips on the ice, flies over the fence onto the neighbor's lawn -> loop
  if (i === 13) { const w0 = [4.6, 0, .3], w1 = [8.4, 0, .3];
    if (t < T_SL) { const u = clamp((t - P[13]) / (T_SL - P[13])); h.root.p = lerp3(w0, w1, u); h.root.r = [0, Math.PI / 2, 0]; walkPose(h, t, 11, .8); face = 'neutral'; h.head.r = [0, .3, 0]; }
    else if (t < T_LAND) { const u = clamp((t - T_SL) / (T_LAND - T_SL)); h.root.p = arc(w1, ANG, u, 2.4); h.root.r = [-Math.PI / 2 * eout(u), Math.PI / 2 * (1 - u), 0]; pose_(h, { sL: [-2.8, 0, .8], sR: [-2.8, 0, -.8] }); h.lL.r = [-1.5 * (1 - u), 0, -.3]; h.lR.r = [-1.1 * (1 - u), 0, .3]; face = 'scream'; h.wob = .6; if (u < .3) burst(T_SL, t, A3(w1, [0, .1, 0]), [.9, .95, 1], 0, 6, .6, .3); }
    else { face = intro(t - T_END); burst(T_LAND, t, A3(AC, [0, .2, 0]), [.95, .97, 1], 0, 12, 2.4, .8); } }
  setFace(h, face); }
