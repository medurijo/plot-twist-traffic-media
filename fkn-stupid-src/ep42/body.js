// ===================== EP42 scene: THE MAILBOX =====================
const HAT0 = hero.hat.p.slice(); const TOR0 = hero.torso.s.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- places ----------
const M0 = [-3.3, 0, -1.95], NM0 = [5.6, 0, -1.95], PL = [1.6, 0, -0.45], SWZ = -0.45;
const H0 = [M0[0] - 1.0, 0, M0[2] + .6];
const NBP = [4.7, 0, -1.15];
const S0E = [-1.0, 3.3, 5.4]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- mailboxes ----------
function mkMbx(col, col2) { const R0 = new Node(); R0.add(B('#6b4a36', [0, .55, 0], [.13, 1.1, .13], { out: .01 })); R0.add(B('#5a3c2c', [0, 1.04, 0], [.3, .06, .5], { out: .01 }));
  const BOX = new Node(null, null, [0, 1.24, 0]); R0.add(BOX);
  BOX.add(B(col, [0, 0, 0], [.4, .34, .66], { out: .014, spec: .35 })); BOX.add(cyl(col, [0, .17, 0], [.4, .33, .4], { out: .014, spec: .35 }, [Math.PI / 2, 0, 0]));
  BOX.add(B('#1b1b20', [0, .02, .325], [.33, .34, .01], { out: 0 }));
  const DOOR = new Node(null, null, [0, -.17, .335]); DOOR.add(B(col2, [0, .2, 0], [.42, .4, .03], { out: .01, spec: .3 })); DOOR.add(cyl(col2, [0, .4, 0], [.42, .02, .42], { out: .01 }, [Math.PI / 2, 0, 0])); DOOR.add(B('#e8e2d0', [0, .3, .03], [.09, .05, .04], { out: 0 })); BOX.add(DOOR);
  const FLAG = new Node(null, null, [.215, -.06, -.12]); FLAG.add(B('#e03a3a', [0, .2, 0], [.03, .42, .05], { out: .006 })); FLAG.add(B('#e03a3a', [0, .36, .11], [.03, .14, .2], { out: .006 })); BOX.add(FLAG);
  scene.add(R0); return { root: R0, BOX, DOOR, FLAG }; }
const MBS = 1.3; const MB = mkMbx('#2f6b4a', '#3a7d58'), NMB = mkMbx('#c8302c', '#d8443a');
const mbReset = () => { MB.root.visible = true; MB.root.p = M0.slice(); MB.root.r = [0, 0, 0]; MB.root.s = [MBS, MBS, MBS]; MB.BOX.p = [0, 1.24, 0]; MB.BOX.r = [0, 0, 0]; MB.BOX.s = [1, 1, 1]; MB.DOOR.r = [0, 0, 0]; MB.FLAG.r = [-Math.PI / 2, 0, 0];
  NMB.root.p = NM0.slice(); NMB.root.s = [MBS, MBS, MBS]; NMB.BOX.s = [1, 1, 1]; NMB.DOOR.r = [0, 0, 0]; NMB.FLAG.r = [-Math.PI / 2, 0, 0]; };
const doorOpen = (m, u) => { m.DOOR.r = [1.75 * clamp(u), 0, 0]; };
// hole where the mailbox was
const HOLE = new Node(null, null, M0); HOLE.add(cyl('#2a1d14', [0, .015, 0], [.42, .015, .42], { out: 0 })); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283; HOLE.add(B('#6b4a36', [Math.cos(a) * .32, .05, Math.sin(a) * .32], [.16, .1, .14], { out: .01 })); } scene.add(HOLE);
// letters / flyers / envelope
const LET = []; for (let k = 0; k < 18; k++) { const n = new Node(null, null, [0, 0, 0]); n.add(B('#f4f1e8', [0, 0, 0], [.3, .02, .2], { out: .006 })); n.add(B('#e3263a', [.09, .012, .05], [.06, .012, .06], { out: 0 })); n.visible = false; scene.add(n); LET.push(n); }
const FCOL = ['#ffd23a', '#f08aa8', '#7fd0f0', '#f4f1e8', '#9be36b', '#ff8a3a'];
const FLY = []; for (let k = 0; k < 34; k++) { const n = new Node('box', { c: hex(FCOL[k % 6]), out: .006, spec: .1 }, [0, 0, 0], [.34, .015, .24]); n.visible = false; scene.add(n); FLY.push(n); }
const ENV = new Node(null, null, [0, 0, 0]); ENV.add(B('#fbf7ec', [0, 0, 0], [.4, .26, .02], { out: .008 })); ENV.add(B('#e3263a', [.13, .07, .014], [.08, .08, .01], { out: 0 })); ENV.add(B('#d8483c', [0, 0, .014], [.1, .07, .01], { out: 0 })); ENV.visible = false; scene.add(ENV);
// moth
const MOTH = new Node(null, null, [0, 0, 0]); MOTH.add(B('#8a8070', [0, 0, 0], [.05, .05, .14], { out: .004 })); const MW1 = new Node(null, null, [0, 0, 0]), MW2 = new Node(null, null, [0, 0, 0]); MW1.add(B('#b8ad98', [.1, 0, 0], [.2, .01, .14], { out: .004 })); MW2.add(B('#b8ad98', [-.1, 0, 0], [.2, .01, .14], { out: .004 })); MOTH.add(MW1, MW2); MOTH.visible = false; scene.add(MOTH);
// flag on the hero's head
const HFL = new Node(null, null, [.4, .32, 0]); HFL.add(B('#e03a3a', [0, .22, 0], [.035, .44, .05], { out: .006 })); HFL.add(B('#e03a3a', [0, .38, .12], [.035, .15, .22], { out: .006 })); hero.head.add(HFL);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#7ab0d8', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const MM = man({ id: 'pilot', shape: 'disc', seed: 3, skin: '#f0cdb4', shirt: '#3a5a9a', stripe: '#ffd23a', pants: '#2a3a5a', shoe: '#1b1b20', cap: '#3a5a9a' }); scene.add(MM.root);
MM.body.add(B('#8a5a32', [.36, 1.08, .02], [.16, .42, .5], { out: .012 })); MM.body.add(B('#6b4426', [0, 1.45, 0], [.6, .06, .36], { out: .006 }, [0, 0, .7])); MM.body.add(B('#f4f1e8', [.45, 1.26, .02], [.04, .1, .3], { out: 0 }));
const PEOPLE = [hero, cop, NB, MM];
// ---------- poses / helpers ----------
const bloat = (h, k) => { h.torso.s = [TOR0[0] * (1 + .8 * k), TOR0[1] * (1 + .12 * k), TOR0[2] * (1 + 1.0 * k)]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const hips = h => pose_(h, { sL: [.25, 0, .75], eL: [-1.5, 0, 0], sR: [.25, 0, -.75], eR: [-1.5, 0, 0] });
const mouthP = () => wp(hero.head, [.07, .15, .14]);
const hand = m => wp(m.armR.end, [0, -.1, 0]);
const nbIdle = t => { pose_(NB, { sR: [-.3 + Math.sin(t * 1.5) * .1, 0, -.2], sL: [-.2, 0, .2] }); setFace(NB, Math.sin(t * 1.3) > .7 ? 'closed' : 'neutral'); };
const copRun = (t, a, b, u) => { cop.root.visible = true; DON.visible = true; const p = zipTo(cop, a, b, u, 110); zipFx(t, p, sub(b, a)); setFace(cop, 'grin'); return p; };
const peek = (h, t, u) => { h.root.p = H0.slice(); h.root.r = [0, yawOf(H0, M0) * .55 + yawCam(H0) * .45, 0]; h.body.r = [.32 * u, 0, 0]; h.head.r = [.15 * u, -.25 * u, 0]; pose_(h, { sR: [-1.2 * u - .1, 0, -.35 * u], eR: [-.5 * u, 0, 0], sL: [.1, 0, .3] }); };
// ---------- timing ----------
const T_OPEN = WD.checked0 + .05, T_MOTH = WD.empty - .1, T_NIGHT = P[2] + .15, T_DAY = WD.six - .05;
const T_ZIP = WD.zipped - .25, T_FILL = WD.filled, T_GRAB = WD.ripped, T_YANK = WD.out5 - .05;
const T_RUN = WD.planted - .25, T_SLAM = WD.right6 + .2, T_FLIP = WD.jumped - .1, T_MMJ = T_FLIP - .35;
const T_TOSS = WD.fucking2 - .05, T_LANDNB = T_TOSS + .75, T_STIFF = WD.became, T_FLAGIN = WD.mailbox8, T_MOUTH = WD.mouth + .05, T_FLAG = WD.flag + .05;
const T_MMIN = P[10] + .05, T_STUFF = WD.stuffed, T_COPIN = WD.cop11 - .55, T_COPIN2 = WD.cop11 + .05;
const T_BURP = WD.finally + .1, T_HAND = WD.fucking3 - .05, T_READ = WD.said, T_SW = NEND - .05;
const ZA = [-16, 0, SWZ], ZB = [16, 0, SWZ];
const MMS = [PL[0] - 1.2, 0, PL[2] + .5];
// ---------- loop intro: checks the mailbox ----------
function intro(t) { const h = hero; const u = eio(clamp((t - T_OPEN + .4) / .5)); peek(h, t, u); doorOpen(MB, clamp((t - T_OPEN) / .35)); return t > WD.mailbox0 ? 'half' : 'neutral'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; m.body.p = [0, 0, 0]; m.body.r = [0, 0, 0]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; hero.torso.s = TOR0.slice();
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); LET.forEach(l => l.visible = false); FLY.forEach(f => f.visible = false); ENV.visible = false; MOTH.visible = false; HFL.visible = false; HFL.r = [-1.5, 0, 0];
  DON.visible = false; pcar.root.visible = false; mbReset(); HOLE.visible = false; NB.root.visible = true; NB.root.p = NBP.slice(); NB.root.r = [0, yawOf(NBP, S0E), 0]; setFace(NB, 'neutral'); setFace(cop, 'neutral'); setFace(MM, 'grin'); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
// letters on the neighbor's lawn (overflow)
const letPile = (n) => { for (let k = 0; k < n; k++) { const l = LET[k]; l.visible = true; const a = hsh(k, 3) * 6.283, r = .45 + hsh(k, 4) * .7; l.p = [NM0[0] + Math.cos(a) * r, .02 + (k % 3) * .02, NM0[2] + .3 + Math.abs(Math.sin(a)) * r * .8]; l.r = [0, hsh(k, 5) * 6, 0]; } };
// NB with the mailbox stuck on his head, walking blind
const NBW0 = [4.6, 0, -0.9];
const nbBlind = (t) => { const d = t - T_LANDNB; const x = NBW0[0] + Math.sin(d * .9) * 1.3; NB.root.p = [x, 0, NBW0[2] + Math.sin(d * .5) * .3]; NB.root.r = [0, Math.cos(d * .9) > 0 ? 1.57 : -1.57, 0]; walkPose(NB, t, 7, .5); pose_(NB, { sL: [-1.5, 0, .1], sR: [-1.5, 0, -.1] }); NB.wob = .4; setFace(NB, 'wide');
  late.push(() => { MB.root.visible = true; const top = wp(NB.head, [0, .6, 0]); MB.root.p = sub(top, [0, -1.24, 0]); MB.root.p = [top[0], top[1] + 1.24 + .0, top[2]]; MB.root.r = [Math.PI, NB.root.r[1], 0]; MB.root.s = [1.4, 1.4, 1.4]; MB.root.p = [top[0], top[1] + 1.24 * 1.4, top[2]]; }); };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; if (i !== 4 && t < T_LANDNB) nbIdle(t);
  if (i >= 5 && t < T_SW) HOLE.visible = true;
  if (i >= 4 && i < 13) letPile(i === 4 ? Math.floor(clamp((t - T_FILL - .3) / 1.6) * 12) : 12);
  if (i === 0) face = intro(t);
  // L1: empty. a moth flutters out. he shouts into it.
  if (i === 1) { peek(h, t, 1); doorOpen(MB, 1); face = t > WD.fucking1 - .1 && t < WD.empty - .2 ? 'scream' : 'half';
    if (t > WD.fucking1 - .1 && t < WD.empty - .2) { argue(h, t, 1); h.root.p = H0.slice(); h.root.r = [0, yawOf(H0, M0) * .3 + yawCam(H0) * .7, 0]; h.body.r = [.15, 0, 0]; h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 12)) * .25, 0]); }
    const dm = t - T_MOTH; if (dm > 0) { MOTH.visible = true; MOTH.p = [M0[0] + Math.sin(dm * 5) * .4 + dm * .5, 1.3 + dm * 1.1, M0[2] + .4 + dm * .8]; MOTH.r = [0, dm * 3, 0]; MW1.r = [0, 0, Math.sin(t * 50) * .9]; MW2.r = [0, 0, -Math.sin(t * 50) * .9]; burst(T_MOTH, t, [M0[0], 1.3, M0[2] + .4], [.62, .6, .56], 0, 8, .4, .6); face = 'half'; h.head.r = [-.3, -.2, 0]; } }
  // L2: waits next to it all night (wide awake)
  if (i === 2) { const H2 = [M0[0] - .9, 0, M0[2] + .45]; h.root.p = H2; h.root.r = [0, yawCam(H2) + .2, 0]; hips(h); const n = clamp((t - T_NIGHT) / .4); face = n > .5 ? (Math.sin(t * 3) > .95 ? 'closed' : 'wide') : 'squint'; h.body.r = [0, 0, Math.sin(t * 1.3) * .03]; }
  // L3: six AM: the mailman zips past, the wind spins him
  if (i === 3) { const H2 = [M0[0] - .9, 0, M0[2] + .45]; h.root.p = H2; hips(h); let yw = yawCam(H2) + .2; face = 'wide';
    const u = (t - T_ZIP) / .7; if (u > 0 && u < 1) { MM.root.visible = true; const p = zipTo(MM, ZA, ZB, u, 120); zipFx(t, p, [1, 0, 0]); }
    const sp = t - (T_ZIP + .32); if (sp > 0) { yw += Math.min(sp, .7) * 26 * Math.max(0, 1 - sp / 1.2); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(Math.min(sp, .9) / .9 * Math.PI)) * 1.3, 0]); h.hat.r = [0, 0, -.32 + sp * 10 * (sp < .9)]; face = sp < .9 ? 'dizzy' : 'wide'; h.wob = .6; pose_(h, { sL: [-.2, 0, 1.4], sR: [-.2, 0, -1.4] }); if (sp > .9) { hips(h); face = 'squint'; } }
    h.root.r = [0, yw, 0]; }
  // L4: ...fills the NEIGHBOR's mailbox instead. neighbor cheers.
  if (i === 4) { const MP = [NM0[0] - .85, 0, NM0[2] + .55]; MM.root.visible = true; MM.root.p = MP; MM.root.r = [0, yawOf(MP, NM0) + .5, 0]; doorOpen(NMB, 1); const pump = Math.sin(t * 28); pose_(MM, { sR: [-1.4 + pump * .35, 0, -.1], eR: [-.2, 0, 0], sL: [-.4, 0, .3] }); setFace(MM, 'grin'); MM.body.p = [0, Math.abs(pump) * .04, 0];
    const fu = clamp((t - T_FILL) / 1.6); NMB.BOX.s = [1 + .25 * fu + .05 * Math.sin(t * 30) * fu, 1 + .3 * fu, 1 + .15 * fu]; NMB.FLAG.r = [-Math.PI / 2 * (1 - eback(clamp((t - T_FILL - .2) / .3))), 0, 0];
    late.push(() => { const hp = hand(MM); const door = wp(NMB.BOX, [0, 0, .4]); for (let k = 12; k < 18; k++) { const f = (t * 3 + hsh(k, 1)) % 1; const l = LET[k]; l.visible = t > T_FILL - .3; l.p = arc(hp, door, f, .25); l.r = [t * 6 + k, t * 4, 0]; } });
    NB.root.p = [NM0[0] + 1.15, 0, NM0[2] + .85]; NB.root.r = [0, yawCam(NB.root.p, [9.6, 3.4, 5.0]) - .3, 0]; pose_(NB, { sL: [-2.6 + Math.sin(t * 14) * .3, 0, .5], sR: [-2.6 - Math.sin(t * 14) * .3, 0, -.5] }); NB.body.p = [0, Math.abs(Math.sin(t * 9)) * .25, 0]; setFace(NB, 'grin');
    const H2 = [M0[0] - .9, 0, M0[2] + .45]; h.root.p = H2; h.root.r = [0, yawOf(H2, NM0), 0]; face = 'wide'; pose_(h, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); }
  // L5: rips his mailbox out of the ground
  if (i === 5) { const HG = [M0[0] - .65, 0, M0[2] + .45]; const u = clamp((t - T_GRAB) / .4); h.root.p = lerp3([M0[0] - .9, 0, M0[2] + .45], HG, u); h.root.r = [0, yawOf(HG, M0) * .5 + yawCam(HG) * .5, 0];
    if (t < T_YANK) { pose_(h, { sL: [-1.4, 0, -.3], sR: [-1.4, 0, .3], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.body.r = [.2 + Math.sin(t * 40) * .05, 0, 0]; h.body.p = [0, -.15, 0]; face = t > T_GRAB ? 'squint' : 'neutral'; MB.root.p = [M0[0] + Math.sin(t * 45) * .03 * (t > T_GRAB), 0, M0[2]]; HOLE.visible = false; }
    else { const y = eback(clamp((t - T_YANK) / .35)); pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = 'grin'; h.body.r = [-.1, 0, 0];
      MB.root.p = lerp3(M0, A3(HG, [0, 2.75, .05]), y); MB.root.r = [0, 0, Math.sin(t * 6) * .08]; burst(T_YANK, t, [M0[0], .2, M0[2]], [.45, .32, .22], 0, 16, 1.1, 2.4); } }
  // L6: carries it overhead and plants it in the middle of the sidewalk
  if (i === 6) { const A_ = [M0[0] - .65, 0, M0[2] + .45], B_ = [PL[0] - .9, 0, PL[2] - .3];
    if (t < T_SLAM) { const u = clamp((t - T_RUN) / (T_SLAM - .25 - T_RUN)); const p = lerp3(A_, B_, eio(u)); h.root.p = p; h.root.r = [0, u > 0 && u < 1 ? yawOf(A_, B_) : yawCam(p), 0]; if (u > 0 && u < 1) runPose(h, t, 24); pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); face = 'grin';
      const s = clamp((t - (T_SLAM - .25)) / .25); MB.root.p = lerp3(A3(p, [0, 2.75, .05]), PL, eio(s)); MB.root.r = [0, 0, Math.sin(t * 9) * .1 * (1 - s)]; }
    else { h.root.p = B_; h.root.r = [0, yawCam(B_) - .3, 0]; hips(h); face = 'grin'; MB.root.p = PL.slice(); const d = t - T_SLAM; MB.root.s = d < .2 ? [1 + .2 * (1 - d / .2), 1 - .2 * (1 - d / .2), 1 + .2 * (1 - d / .2)] : [1, 1, 1]; burst(T_SLAM, t, [PL[0], .15, PL[2]], [.6, .58, .55], 0, 12, .9, 1.2); h.body.p = [0, Math.abs(Math.sin(d * 6)) * .05, 0]; } }
  // L7: the mailman zips in and front-flips over it
  if (i === 7) { const B_ = [PL[0] - .9, 0, PL[2] - .3]; h.root.p = B_; hips(h); MB.root.p = PL.slice(); const u = (t - T_MMJ) / 1.2;
    if (u > 0 && u < 1) { MM.root.visible = true; const x = t < T_FLIP ? lerp(-14, PL[0] - 1.6, (t - T_MMJ) / .35) : (t < T_FLIP + .55 ? lerp(PL[0] - 1.6, PL[0] + 1.6, (t - T_FLIP) / .55) : lerp(PL[0] + 1.6, 16, (t - T_FLIP - .55) / .3)); MM.root.p = [x, 0, SWZ]; MM.root.r = [0, Math.PI / 2, 0]; const jf = clamp((x - (PL[0] - 1.6)) / 3.2);
      if (jf > 0 && jf < 1) { const a = jf * 6.283, hh = 1.25; MM.root.p[1] = Math.sin(jf * Math.PI) * 1.4; MM.body.r = [a, 0, 0]; MM.body.p = [0, hh - hh * Math.cos(a), -hh * Math.sin(a)]; pose_(MM, { sL: [-2.6, 0, .4], sR: [-2.6, 0, -.4] }); MM.lL.r = [-1.3, 0, 0]; MM.lR.r = [-1.3, 0, 0]; MM.lL.k = MM.lR.k = 1.6; }
      else { wheelRun(MM, u * 10, 120, .7); zipFx(t, MM.root.p, [1, 0, 0]); } }
    const look = clamp((t - T_MMJ) / 1.2); h.root.r = [0, yawCam(B_) - .3 + (look - .5) * 1.4 * (look > 0 && look < 1), 0]; face = t < T_MMJ + .4 ? 'grin' : (t < T_FLIP + .8 ? 'wide' : 'squint'); if (t > T_FLIP + .8) { pose_(h, { sL: [-.3, 0, .8], sR: [-.3, 0, -.8] }); h.body.r = [0, 0, Math.sin(t * 20) * .05]; } }
  // L8: rips the whole thing out, tosses it onto the neighbor's head, and becomes the mailbox
  if (i === 8) { const B_ = [PL[0] - .9, 0, PL[2] - .3];
    if (t < T_TOSS) { h.root.p = B_; h.root.r = [0, yawCam(B_) - .3, 0]; face = 'squint'; pose_(h, { sL: [-.3, 0, .8], sR: [-.3, 0, -.8] }); MB.root.p = PL.slice(); h.body.r = [0, 0, Math.sin(t * 20) * .06]; }
    else if (t < T_STIFF) { const u = clamp((t - T_TOSS) / .3); h.root.p = lerp3(B_, PL, eio(u)); h.root.r = [0, yawCam(PL, [4.8, 3.6, 5.8]), 0]; face = 'scream'; pose_(h, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); h.body.r = [-.15, 0, 0];
      const f = clamp((t - T_TOSS) / (T_LANDNB - T_TOSS)); const top = wp(NB.head, [0, .6, 0]); MB.root.p = arc(PL, [top[0], top[1] + 1.24 * 1.4, top[2]], f, 3.2); MB.root.r = [f * Math.PI, f * 3, 0]; MB.root.s = [1 + .4 * f, 1 + .4 * f, 1 + .4 * f];
      if (t > T_LANDNB) { MB.root.visible = false; } }
    else { h.root.p = PL.slice(); h.root.r = [0, yawCam(PL, [4.8, 3.4, 5.6]), 0]; const s = eback(clamp((t - T_STIFF) / .3)); pose_(h, { sL: [0, 0, .05], sR: [0, 0, -.05] }); h.wob = .02; face = 'neutral'; h.root.s = [1 - .04 * s, 1 + .05 * s, 1 - .04 * s];
      if (t > T_FLAGIN) { HFL.visible = true; HFL.r = [-1.5 * eout(clamp((t - T_FLAGIN) / .25)) - (1 - eout(clamp((t - T_FLAGIN) / .25))) * 0, 0, 0]; } }
    if (t > T_LANDNB) { nbBlind(t); burst(T_LANDNB, t, wp(NB.head, [0, .9, 0]), [.9, .85, .8], 0, 8, .5, 1); } }
  // L9: mouth open, flag up
  if (i === 9) { h.root.p = PL.slice(); h.root.r = [0, yawCam(PL, [4.8, 3.4, 5.6]), 0]; pose_(h, { sL: [0, 0, .05], sR: [0, 0, -.05] }); h.wob = .02; h.root.s = [.96, 1.05, .96]; HFL.visible = true;
    face = t > T_MOUTH ? 'scream' : 'neutral'; if (t > T_MOUTH) h.head.r = [-.12, 0, 0];
    const fu = eback(clamp((t - T_FLAG) / .3)); HFL.r = [-1.5 * (1 - fu), 0, 0]; nbBlind(t); }
  // L10-L11: stuffed full of flyers (and a cop)
  if (i === 10 || i === 11) { h.root.p = PL.slice(); h.root.r = [0, yawCam(PL, [4.4, 3.2, 5.0]) + .1, 0]; pose_(h, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] }); h.wob = .15; HFL.visible = true; HFL.r = [0, 0, 0]; face = 'scream'; h.head.r = [-.12, 0, 0]; nbBlind(t);
    const bl = clamp((t - T_STUFF) / (WD.cop11 - T_STUFF)) * .75 + clamp((t - T_COPIN2) / .3) * .25; bloat(h, bl);
    const u = (t - T_MMIN) / .35; if (i === 10 && u < 1) { MM.root.visible = true; const p = zipTo(MM, [-14, 0, SWZ + .6], MMS, Math.max(0, u), 110); zipFx(t, p, [1, 0, 0]); }
    else { MM.root.visible = true; MM.root.p = MMS.slice(); MM.root.r = [0, yawOf(MMS, PL) + .45, 0]; const pump = Math.sin(t * 30); pose_(MM, { sR: [-1.5 + pump * .4, 0, .1], eR: [-.3, 0, 0], sL: [-1.2 - pump * .4, 0, -.1], eL: [-.3, 0, 0] }); MM.body.p = [0, Math.abs(pump) * .05, 0]; }
    if (t > T_STUFF) late.push(() => { const hp = hand(MM), mp = mouthP(); for (let k = 0; k < 18; k++) { const f = (t * 2.6 + hsh(k, 1)) % 1; const q = FLY[k]; q.visible = true; q.p = arc(hp, mp, f, .35); q.r = [t * 7 + k, t * 5 + k, t * 3]; q.s = [.34 * (1 - f * .5), .015, .24 * (1 - f * .5)]; } });
    if (i === 11) { face = t > T_COPIN2 + .3 ? (Math.sin(t * 8) > 0 ? 'wide' : 'scream') : 'scream';
      if (t > T_COPIN && t < T_COPIN2) copRun(t, [16, 0, SWZ + .3], [PL[0] + 1.2, 0, PL[2] + .25], (t - T_COPIN) / (T_COPIN2 - T_COPIN));
      else if (t >= T_COPIN2) { cop.root.visible = true; const f = clamp((t - T_COPIN2) / .3); late.push(() => { const mp = mouthP(); const yh = h.root.r[1]; const fw = [Math.sin(yh), 0, Math.cos(yh)]; const sc = lerp(1, .3, f);
          const p1 = A3(mp, [fw[0] * (.5 + .5 * (1 - f)), .12, fw[2] * (.5 + .5 * (1 - f))]); cop.root.p = f < 1 ? lerp3([PL[0] + 1.2, 0, PL[2] + .25], p1, eio(f)) : p1; cop.root.s = [sc, sc, sc]; cop.root.r = [-Math.PI / 2 * f + .2 * f, yh, 0]; });
        pose_(cop, { sL: [-2.8, 0, .3], sR: [-2.8, 0, -.3] }); cop.lL.r = [Math.sin(t * 22) * .8, 0, -.2]; cop.lR.r = [-Math.sin(t * 22) * .8, 0, .2]; cop.wob = .5; setFace(cop, 'scream'); } } }
  // L12: BUUURP - cop + flyers shoot out. then the mailman hands him one real letter.
  if (i === 12) { h.root.p = PL.slice(); const yh = yawCam(PL, [4.4, 3.2, 5.0]) + .1; h.root.r = [0, yh, 0]; HFL.visible = true; HFL.r = [0, 0, 0]; nbBlind(t);
    const bu = clamp((t - T_BURP) / .35); bloat(h, 1 - eout(bu)); MM.root.visible = true; MM.root.p = MMS.slice(); MM.root.r = [0, yawOf(MMS, PL) + .45, 0];
    if (t < T_BURP) { face = 'wide'; bloat(h, 1 + Math.sin(t * 30) * .05); cop.root.visible = true; late.push(() => { const mp = mouthP(); const fw = [Math.sin(yh), 0, Math.cos(yh)]; cop.root.p = A3(mp, [fw[0] * .5, .12, fw[2] * .5]); cop.root.s = [.3, .3, .3]; cop.root.r = [-Math.PI / 2 + .2, yh, 0]; }); cop.lL.r = [Math.sin(t * 22) * .8, 0, -.2]; cop.lR.r = [-Math.sin(t * 22) * .8, 0, .2]; setFace(cop, 'scream'); pose_(MM, { sR: [-.3, 0, .2], sL: [-.3, 0, -.2] }); }
    else { const d = t - T_BURP; face = d < .6 ? 'scream' : (t > T_HAND ? 'grin' : 'dizzy'); h.body.r = [-.3 * Math.max(0, 1 - d * 2), 0, 0]; h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(Math.min(d, .6) / .6 * Math.PI)) * .8, 0]);
      if (d < 1.4) { cop.root.visible = true; cop.root.s = [lerp(.3, 1, clamp(d / .3)), lerp(.3, 1, clamp(d / .3)), lerp(.3, 1, clamp(d / .3))]; cop.root.p = arc(A3(PL, [0, 2.2, .3]), [-6, 0, 9], clamp(d / 1.4), 7); cop.root.r = [-d * 9, yh, 0]; pose_(cop, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); setFace(cop, 'scream'); cop.wob = .6; }
      for (let k = 0; k < 34; k++) { const q = FLY[k]; q.visible = true; const a = hsh(k, 2) * 6.283, sp = 1.2 + hsh(k, 3) * 2.4, dd = Math.min(d, 1.1); const y = Math.max(.02 + (k % 4) * .01, 2.25 + dd * (2.5 + hsh(k, 4) * 3) - dd * dd * 6.5); q.p = [PL[0] + Math.cos(a) * sp * dd, y, PL[2] + .3 + Math.abs(Math.sin(a)) * sp * dd * .9]; q.r = y > .05 ? [d * 8 + k, d * 6, 0] : [0, hsh(k, 6) * 6, 0]; }
      burst(T_BURP, t, A3(PL, [0, 2.3, .4]), [.9, .88, .8], 0, 10, .7, 1.2);
      // the real letter
      const ru = clamp((t - (WD.real - .1)) / (T_HAND - WD.real + .1)); pose_(MM, { sR: [-1.3 - .2 * ru, 0, .1], eR: [-.3, 0, 0], sL: [-.2, 0, -.2] }); setFace(MM, 'grin');
      if (t > WD.real - .2) { ENV.visible = true; late.push(() => { const mh = hand(MM), hh = hand(h); ENV.p = t < T_HAND ? mh : (t < WD.letter ? hh : A3(hh, [0, .02, 0])); ENV.r = [0, h.root.r[1], 0]; }); }
      if (t > T_HAND) pose_(h, { sR: [-1.4 - .8 * clamp((t - WD.letter) / .3), 0, -.4], eR: [-.4, 0, 0], sL: [-.4, 0, .5] }); else pose_(h, { sL: [-.2, 0, .5], sR: [-.6, 0, -.3] }); } }
  // L13: reads it: PLEASE CHECK YOUR MAILBOX. ...then: next morning, checks his mailbox.
  if (i === 13) { if (t >= T_SW) face = intro(t - T_END);
    else { h.root.p = PL.slice(); h.root.r = [0, yawCam(PL, [2.6, 3.0, 4.6]), 0]; nbBlind(t); MM.root.visible = t < T_READ + .4; if (MM.root.visible) { const u = clamp((t - T_READ) / .4); const p = zipTo(MM, MMS, [16, 0, SWZ + .6], u, 110); if (u > 0) zipFx(t, p, [1, 0, 0]); }
      for (let k = 0; k < 34; k++) { const q = FLY[k]; q.visible = true; const a = hsh(k, 2) * 6.283, sp = 1.2 + hsh(k, 3) * 2.4; q.p = [PL[0] + Math.cos(a) * sp * 1.1, .02 + (k % 4) * .01, PL[2] + .3 + Math.abs(Math.sin(a)) * sp * .99]; q.r = [0, hsh(k, 6) * 6, 0]; }
      pose_(h, { sR: [-1.5, 0, -.25], eR: [-.6, 0, 0], sL: [-1.5, 0, .25], eL: [-.6, 0, 0] }); face = t > WD.please ? 'squint' : 'neutral'; if (t > WD.mailbox13) { face = 'wide'; h.head.r = [0, -.5, 0]; } HFL.visible = true; HFL.r = [0, 0, 0];
      ENV.visible = true; late.push(() => { ENV.p = lerp3(hand(h), wp(h.armL.end, [0, -.1, 0]), .5); ENV.p[2] += .08; ENV.r = [-.3, h.root.r[1], 0]; }); } }
  setFace(h, face); }
