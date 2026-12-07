// ===================== EP43 scene: THE BRANCH =====================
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
// ---------- places ----------
const XF0 = 4.5, XF1 = 8.9, TRP = [6.3, 0, -4.8], BY = 3.3;
const HI = [2.7, 0, -3.5], NBC = [8.05, 0, -3.4];
const S0E = [0.6, 4.2, 5.8]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- side fence ----------
const FN = new Node(null, null, [XF0, 0, -4.75]); for (let k = 0; k < 12; k++) FN.add(B('#f1ece0', [0, .55, -2.05 + k * .373], [.05, 1.1, .17], { out: .012 }));
for (const y of [.35, .85]) FN.add(B('#e2d8c4', [-.05, y, 0], [.05, .09, 4.3], { out: .01 })); for (const z of [-2.1, 0, 2.1]) FN.add(B('#e2d8c4', [0, .6, z], [.14, 1.2, .14], { out: .012 })); scene.add(FN);
// ---------- tree with the branch ----------
const TR = new Node(null, null, TRP); TR.add(B('#7a5238', [0, 2.7, 0], [.55, 5.4, .55], { out: .012 })); TR.add(B('#6fae5e', [0, 6.1, 0], [2.6, 2.2, 2.6], { out: .01 })); TR.add(B('#5c9a54', [.3, 7.4, -.2], [1.8, 1.4, 1.8], { out: .01 })); TR.add(B('#7fbd68', [-.6, 5.6, .7], [1.2, 1.0, 1.2], { out: .01 }));
TR.add(B('#7a5238', [(XF0 - TRP[0] - .28) / 2, BY, 0], [TRP[0] - XF0 - .28 + .05, .22, .22], { out: .012 })); scene.add(TR);
const BRO = new Node(null, null, [XF0, BY, TRP[2]]); BRO.add(B('#7a5238', [-1.25, 0, 0], [2.5, .2, .2], { out: .012 })); BRO.add(B('#7a5238', [-1.6, .3, .25], [.12, .6, .12], { out: .01 }, [.5, 0, .3]));
for (const [x, y, z, s] of [[-2.2, .45, 0, 1.1], [-1.4, .4, .25, .8], [-2.7, .25, -.3, .75], [-.8, .3, -.2, .6]]) BRO.add(B(['#6fae5e', '#5c9a54', '#7fbd68'][Math.floor(Math.abs(x * 3)) % 3], [x, y, z], [s, s * .7, s], { out: .01 }));
scene.add(BRO);
// nest + bird
const NEST = new Node(null, null, [0, 0, 0]); for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283; NEST.add(B('#8a6a3a', [Math.cos(a) * .2, .06, Math.sin(a) * .2], [.14, .12, .1], { out: .006 }, [0, -a, 0])); }
const BIRD = new Node(null, null, [0, .14, 0]); BIRD.add(B('#ffd23a', [0, .12, 0], [.2, .2, .26], { out: .01 })); BIRD.add(B('#ffd23a', [0, .3, .06], [.15, .15, .15], { out: .01 })); BIRD.add(B('#f08a2a', [0, .29, .17], [.05, .05, .08], { out: 0 })); BIRD.add(B('#1b1b20', [.07, .33, .12], [.025, .04, .02], { out: 0 })); BIRD.add(B('#1b1b20', [-.07, .33, .12], [.025, .04, .02], { out: 0 })); NEST.add(BIRD); scene.add(NEST);
// tape bands, saw, tape roll
const TAPE1 = cyl('#c8ccd2', [XF0 - .05, BY, TRP[2]], [.34, .12, .34], { out: .01, spec: .6 }, [0, 0, Math.PI / 2]); scene.add(TAPE1);
const TAPE2 = cyl('#c8ccd2', [0, .7, 0], [.72, .2, .72], { out: .01, spec: .6 }); TR.add(TAPE2);
const SAW = new Node(null, null, [0, 0, 0]); SAW.add(B('#c8ccd2', [0, 0, .45], [.03, .16, .7], { out: .006, spec: .7 })); SAW.add(B('#d8483c', [0, -.02, .02], [.08, .14, .2], { out: .01 })); for (let k = 0; k < 9; k++) SAW.add(B('#9aa0a8', [0, -.09, .15 + k * .075], [.03, .03, .03], { out: 0 }, [.785, 0, 0])); scene.add(SAW);
const ROLL = cyl('#c8ccd2', [0, 0, 0], [.22, .05, .22], { out: .01, spec: .6 }); scene.add(ROLL);
// lawn chair
const CHAIR = new Node(null, null, NBC); CHAIR.add(B('#2f8a9a', [0, .45, .05], [.6, .07, .55], { out: .01, c2: hex('#f4f1e8'), pat: 5, ps: 4 })); CHAIR.add(B('#2f8a9a', [0, .85, -.25], [.6, .75, .07], { out: .01, c2: hex('#f4f1e8'), pat: 5, ps: 4 }, [-.25, 0, 0]));
for (const x of [-.28, .28]) { CHAIR.add(B('#c8ccd2', [x, .22, .25], [.04, .45, .04], { out: 0 })); CHAIR.add(B('#c8ccd2', [x, .22, -.2], [.04, .45, .04], { out: 0 })); CHAIR.add(B('#c8ccd2', [x, .62, .05], [.04, .04, .5], { out: 0 })); } scene.add(CHAIR);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#f08a5a', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const MUG = new Node(null, null, [0, -.12, .1]); MUG.add(cyl('#f4f1e8', [0, 0, 0], [.09, .1, .09], { out: .01 })); MUG.add(cyl('#4a2a18', [0, .095, 0], [.075, .01, .075], { out: 0 })); NB.armL.end.add(MUG);
const SHADE = B('#1b1b20', [0, .62, .27], [.5, .1, .03], { out: 0 }); NB.head.add(SHADE);
const PEOPLE = [hero, cop, NB];
// ---------- helpers ----------
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const hips = h => pose_(h, { sL: [.25, 0, .75], eL: [-1.5, 0, 0], sR: [.25, 0, -.75], eR: [-1.5, 0, 0] });
const hand = m => wp(m.armR.end, [0, -.1, 0]);
const sawAt = (m, t, dir = [0, 0, 1]) => { late.push(() => { SAW.visible = true; SAW.p = hand(m); SAW.r = [0, Math.atan2(dir[0], dir[2]), 0]; }); };
const nbSit = (t, f = 'neutral') => { NB.root.visible = true; NB.root.p = NBC.slice(); NB.root.r = [0, yawOf(NBC, [5, 0, 4]), 0]; sitPose(NB); NB.body.p = [0, -.43 + .03, 0]; const s = Math.sin(t * 1.2); pose_(NB, { sL: [-1.0 - (s > .85 ? .9 : 0), 0, .2], eL: [-1.5, 0, 0], sR: [-.2, 0, -.3] }); setFace(NB, s > .85 ? 'sip' : f); };
const branchFlip = f => { BRO.r = [Math.PI * f, 0, 0]; };
const nestOnBranch = () => { late.push(() => { NEST.visible = true; NEST.p = wp(BRO, [-2.0, .12, .05]); NEST.r = [0, 0, 0]; }); };
const nestOnHat = (h) => { late.push(() => { NEST.visible = true; NEST.p = wp(h.hat, [0, .16, 0]); NEST.r = [0, h.root.r[1], 0]; }); };
// ---------- timing ----------
const T_SAW1 = WD.sawed - .25, T_CUT = WD.off + .05, T_TAPE = WD.taped4, T_ON = WD.on4, T_FLIPV = WD.upside;
const T_RIP = WD.moved6 + .1, T_FUP = WD.fucking2 - .1, T_FDOWN = WD.fence6 + .2;
const T_CALL = WD.called - .1, T_COP = WD.sprinted - .2, T_UP = WD.ran - .1, T_SIT = WD.tree10 + .2;
const T_SAW2 = WD.cut - .1, T_TIMBER = WD.fucking3 - .05, T_HIT = T_TIMBER + .85, T_COPL = T_HIT + .9;
const T_MADE = WD.made, T_TAPE2 = WD.taped13, T_RISE = WD.up13 - .1, T_FBACK = WD.moved13, T_SW = NEND - .05;
const fenceX = t => { if (t < T_FUP) return XF0; if (t < T_FDOWN) return lerp(XF0, XF1, eio(clamp((t - T_FUP - .25) / (T_FDOWN - T_FUP - .45)))); if (t < T_FBACK) return XF1; return lerp(XF1, XF0, eio(clamp((t - T_FBACK) / .35))); };
const treeAng = t => { if (t < T_TIMBER) return 0; if (t < T_RISE) { const u = clamp((t - T_TIMBER) / .85); return 1.36 * u * u + (u >= 1 ? Math.sin((t - T_HIT) * 30) * .02 * Math.max(0, 1 - (t - T_HIT) * 3) : 0); } return 1.36 * (1 - eback(clamp((t - T_RISE) / .45))); };
const seat = () => wp(TR, [-.95, BY + .12 - .5, 0]);
// ---------- loop intro: stares up at the branch ----------
function intro(t) { const h = hero; h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) + .45, 0]; hips(h); h.head.r = [-.45, .2, 0]; nestOnBranch(); BIRD.r = [0, Math.sin(t * 2) * .5, 0]; return Math.sin(t * 1.7) > .9 ? 'closed' : 'up'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; m.body.p = [0, 0, 0]; m.body.r = [0, 0, 0]; if (m.phone) m.phone.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; pcar.root.s = [1, 1, 1]; NEST.visible = false; SAW.visible = false; ROLL.visible = false; TAPE1.visible = false; TAPE2.visible = false;
  FN.p = [XF0, 0, -4.75]; FN.r = [0, 0, 0]; TR.r = [0, 0, 0]; BRO.visible = true; BRO.p = [XF0, BY, TRP[2]]; branchFlip(0); MUG.visible = true; SHADE.visible = true; setFace(cop, 'neutral'); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (t < T_SW) { if (i < 9 || i > 9) nbSit(t, i >= 8 ? 'wide' : 'neutral'); FN.p[0] = fenceX(t); TR.r = [treeAng(t), 0, 0];
    if (i >= 4) { branchFlip(1); BRO.p = [XF0, BY, TRP[2]]; } if (i >= 4 && (t > T_ON || i > 4)) TAPE1.visible = true; if (i === 13 && t > T_TAPE2) TAPE2.visible = true;
    if (i >= 2 && !(i === 2 && t < T_CUT + .5)) nestOnHat(h); else nestOnBranch(); if (i >= 10) { pcar.root.visible = true; pcar.root.p = [6.6, 0, 3.4]; pcar.root.r = [0, Math.PI / 2, 0]; const on = Math.sin(t * 14) > 0; pcar.l1.mat.em = on ? 1 : .2; pcar.l2.mat.em = on ? .2 : 1; } }
  if (i >= 4 && i < 11) { /* tape stays */ }
  if (i === 0) face = intro(t);
  // L1: points at the branch. trespassing!
  if (i === 1) { h.root.p = HI.slice(); h.root.r = [0, yawCam(HI) + .3, 0]; face = 'squint';
    if (t < WD.fucking1 - .15) { pose_(h, { sR: [-2.3, 0, -.6], eR: [-.1, 0, 0], sL: [.2, 0, .6] }); h.head.r = [-.3, .2, 0]; }
    else { argue(h, t, 1.1); face = 'scream'; h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 12)) * .3, 0]); if (t > WD.trespassing1) { pose_(h, { sR: [-2.3, 0, -.6], eR: [-.1, 0, 0], sL: [.25, 0, .75], eL: [-1.5, 0, 0] }); face = 'squint'; h.body.r = [0, 0, 0]; h.body.p = [0, 0, 0]; } } }
  // L2: hops up and saws it off; it falls on him, nest lands on his hat
  if (i === 2) { const HS = [3.75, 0, -4.1]; h.root.p = HS.slice(); h.root.r = [0, yawCam(HS) + .5, 0]; face = 'squint';
    if (t < T_CUT) { const sw = t > T_SAW1; h.body.p = [0, sw ? Math.abs(Math.sin(t * 12)) * .5 : 0, 0]; pose_(h, { sR: [-2.75 + (sw ? Math.sin(t * 30) * .25 : 0), 0, -.3], eR: [-.2, 0, 0], sL: [-2.6, 0, .5] }); h.head.r = [-.4, 0, 0]; face = 'squint'; if (sw) { sawAt(h, t, [1, 0, 0]); burst(T_SAW1, t, [XF0, BY, TRP[2]], [.85, .7, .45], 0, 8, .3, -.5); burst(T_SAW1 + .5, t, [XF0, BY, TRP[2]], [.85, .7, .45], 8, 16, .3, -.5); } }
    else { const d = t - T_CUT; const fall = clamp(d / .35); BRO.p = [XF0, BY - fall * fall * 1.6, TRP[2]]; BRO.r = [0, 0, -fall * .35]; face = d < .35 ? 'wide' : 'dizzy'; pose_(h, { sL: [-.3, 0, 1.0], sR: [-.3, 0, -1.0] }); h.body.r = [0, 0, Math.sin(d * 18) * .1 * Math.max(0, 1 - d)];
      if (d > .35) { BRO.p = [XF0 + .3, .25, TRP[2] + .6]; BRO.r = [0, .3, -.06]; burst(T_CUT + .35, t, [3.0, .3, -4.0], [.8, .76, .7], 0, 12, 1, 1); h.root.s = d < .55 ? [1.15, .85, 1.15] : [1, 1, 1]; } } }
  // L3: looks at the branch on the ground. vandalism.
  if (i === 3) { const HS = [3.75, 0, -4.1]; h.root.p = HS.slice(); h.root.r = [0, yawCam(HS, [6.4, 3.6, 3.2]) - .2, 0]; BRO.p = [XF0 + .3, .25, TRP[2] + .6]; BRO.r = [0, .3, -.06]; face = t > WD.vandalism ? 'worry' : 'half'; pose_(h, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] }); h.head.r = [.35, -.3, 0]; BIRD.r = [0, Math.sin(t * 9) * .6, 0]; }
  // L4: tapes it back on (upside down)
  if (i === 4) { const HS = [3.75, 0, -4.1]; h.root.p = HS.slice(); h.root.r = [0, yawCam(HS, [1.2, 3.6, 3.4]) + .4, 0];
    if (t < T_ON) { const u = clamp((t - P[4]) / (T_ON - P[4])); BRO.p = lerp3([XF0 + .3, .25, TRP[2] + .6], [XF0, BY, TRP[2]], eio(u)); branchFlip(eio(u)); h.body.p = [0, Math.sin(u * Math.PI) * 1.2, 0]; pose_(h, { sL: [-2.8, 0, .4], sR: [-2.8, 0, -.4] }); face = 'squint'; }
    else { const w = t < T_ON + .7; pose_(h, { sR: [-2.6 + (w ? Math.sin(t * 25) * .4 : 0), 0, -.4], eR: [-.4, 0, 0], sL: [-2.5, 0, .5] }); h.body.p = [0, w ? .5 + Math.abs(Math.sin(t * 12)) * .3 : 0, 0]; face = t > WD.down4 ? 'grin' : 'squint'; if (w) late.push(() => { ROLL.visible = true; ROLL.p = hand(h); ROLL.r = [t * 20, 0, 1.57]; }); if (t > T_FLIPV) { hips(h); h.body.p = [0, 0, 0]; h.head.r = [-.35, 0, 0]; } } }
  // L5: still trespassing (leaves dangle in his face)
  if (i === 5) { const HS = [3.55, 0, -4.35]; h.root.p = HS.slice(); h.root.r = [0, yawCam(HS, [2.6, 2.6, 2.4]) + .2, 0]; pose_(h, { sR: [-2.2, 0, -.2], eR: [-1.6, 0, 0], sL: [.2, 0, .5] }); face = 'half'; h.head.r = [.1, 0, 0]; BRO.r = [Math.PI, 0, Math.sin(t * 2) * .04]; }
  // L6: rips the whole fence out and carries it past the tree
  if (i === 6) { const lift = t < T_FUP ? 0 : (t < T_FDOWN - .2 ? clamp((t - T_FUP) / .25) : 1 - clamp((t - T_FDOWN + .2) / .2)); FN.p[1] = lift * 2.3; FN.r = [0, 0, Math.sin(t * 7) * .05 * lift];
    if (t < T_FUP) { const HS = [XF0 - .6, 0, -4.4]; h.root.p = HS; h.root.r = [0, yawCam(HS, [5.2, 6, 6.6]) - .4, 0]; pose_(h, { sL: [-1.2, 0, -.2], sR: [-1.2, 0, .2] }); h.body.r = [.3, 0, Math.sin(t * 40) * .04 * (t > T_RIP)]; face = 'squint'; FN.p[1] = (t > T_RIP) ? Math.abs(Math.sin(t * 40)) * .05 : 0; }
    else { const x = FN.p[0]; const HS = [x - .05, 0, -4.4]; h.root.p = HS; h.root.r = [0, yawCam(HS, [5.2, 6, 6.6]), 0]; if (lift >= 1 && t < T_FDOWN - .2) walkPose(h, t, 14, .7); pose_(h, { sL: [-2.9, 0, .25], sR: [-2.9, 0, -.25] }); face = t < T_FUP + .4 ? 'scream' : 'grin'; if (t > T_FDOWN) { hips(h); burst(T_FDOWN, t, [XF1, .2, -4.75], [.8, .76, .7], 0, 14, 1.4, 1); } }
    if (t > T_FUP + .3 && t < T_FDOWN) { setFace(NB, 'wideup'); NB.head.r = [-.4, 0, 0]; } }
  // L7: now the tree is on his side
  if (i === 7) { const HS = [5.7, 0, -4.2]; h.root.p = HS; h.root.r = [0, yawCam(HS, [3.6, 3.4, 3.4]), 0]; pose_(h, { sR: [-1.5, 0, -.9], eR: [-.6 + Math.sin(t * 12) * .3, 0, 0], sL: [.25, 0, .75], eL: [-1.5, 0, 0] }); face = 'grin'; h.body.p = [0, Math.abs(Math.sin(t * 6)) * .06, 0]; }
  // L8: and so was the neighbor (double take)
  if (i === 8) { const HS = [5.7, 0, -4.2]; h.root.p = HS; const turn = clamp((t - WD.neighbor8 + .3) / .2); h.root.r = [0, lerp(yawCam(HS, [9.6, 3.4, 2.6]) - .3, yawOf(HS, NBC), turn * .6), 0]; hips(h); face = t > WD.neighbor8 ? 'wide' : 'grin'; NB.head.r = [0, -.5 * turn, 0];
    if (t > WD.neighbor8 + .3) { pose_(NB, { sR: [-2.5 + Math.sin(t * 10) * .3, 0, -.5], eR: [-.3, 0, 0] }); setFace(NB, 'grin'); } }
  // L9: neighbor calls the cops
  if (i === 9) { NB.root.visible = true; NB.root.p = NBC.slice(); NB.root.r = [0, yawOf(NBC, [9.2, 3, 1]) - .4, 0]; sitPose(NB); NB.body.p = [0, -.4, 0]; NB.phone.visible = true; phonePose(NB); setFace(NB, Math.sin(t * 14) > 0 ? 'talk' : 'neutral'); NB.body.r = [0, 0, Math.sin(t * 9) * .05];
    const HS = [5.7, 0, -4.2]; h.root.p = HS; h.root.r = [0, yawOf(HS, NBC) * .6 + yawCam(HS, [9.2, 3, 1]) * .4, 0]; face = 'wide'; pose_(h, { sL: [-.6, 0, .7], sR: [-.6, 0, -.7] }); }
  // L10: the cop sprints in so fast he runs right up the trunk, sits on the stub with a donut
  if (i === 10) { const HS = [4.2, 0, -2.9]; h.root.p = HS; h.root.r = [0, yawCam(HS, [6, 3.6, 4.6]) - .3, 0]; face = 'wide'; hips(h); cop.root.visible = true; DON.visible = true;
    const A_ = [6.6, 0, 1.8], B_ = [6.3, 0, -4.2];
    if (t < T_UP) { const u = clamp((t - T_COP) / (T_UP - T_COP)); if (u <= 0) { cop.root.p = A_; cop.root.r = [0, Math.PI, 0]; runPose(cop, t, 20); } else { const p = zipTo(cop, A_, B_, u, 110); zipFx(t, p, sub(B_, A_)); if (u > .5 && u < .75) p[1] = Math.sin((u - .5) / .25 * Math.PI) * 1.3; } setFace(cop, 'grin'); }
    else if (t < T_SIT) { const u = clamp((t - T_UP) / (T_SIT - T_UP)); cop.root.p = [B_[0] - .1, u * 3.0, B_[2] + .1]; cop.root.r = [0, 0, 0]; wheelRun(cop, t, 60, .2); setFace(cop, 'grin'); late.push(() => stream(t, A3(cop.root.p, [0, .2, 0]), [0, -1, 0], 3, 0, 12, .5, 2, .45)); }
    else { late.push(() => { cop.root.p = seat(); }); cop.root.r = [0, -.4, 0]; sitPose(cop); pose_(cop, { sR: [-1.9 + Math.sin(t * 9) * .12, 0, .15], eR: [-1.25, 0, 0], sL: [.1, 0, .35] }); setFace(cop, Math.sin(t * 9) > .3 ? 'talk' : 'closed'); cop.lL.r = [-1.5 + Math.sin(t * 6) * .3, 0, -.12]; cop.lR.r = [-1.5 - Math.sin(t * 6) * .3, 0, .12]; } }
  // L11: saws down the whole tree. TIMBER onto the police car; cop catapults into the neighbor's lap
  if (i === 11) { cop.root.visible = true; DON.visible = true; const ang = treeAng(t);
    if (t < T_TIMBER) { const HS = [7.05, 0, -4.0]; h.root.p = HS; h.root.r = [0, yawOf(HS, TRP) * .5 + yawCam(HS, [16, 5, -.5]) * .5, 0]; h.body.r = [.35, 0, 0]; pose_(h, { sR: [-1.2 + Math.sin(t * 30) * .3, 0, -.2], eR: [-.3, 0, 0], sL: [-.6, 0, .3] }); face = 'squint'; sawAt(h, t, [-1, 0, -.4]); burst(T_SAW2, t, [6.6, .6, -4.5], [.85, .7, .45], 0, 8, .4, .4); burst(T_SAW2 + .5, t, [6.6, .6, -4.5], [.85, .7, .45], 8, 16, .4, .4); }
    else { const u = clamp((t - T_TIMBER) / .5); const HS = lerp3([7.05, 0, -4.0], [8.9, 0, -1.4], eio(u)); h.root.p = HS; h.root.r = [0, u < 1 ? yawOf([7.05, 0, -4.0], [8.9, 0, -1.4]) : yawCam(HS, [16, 5, -.5]), 0]; if (u < 1) runPose(h, t, 24); else { pose_(h, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); } face = t > T_HIT ? 'wide' : 'scream'; }
    if (t < T_HIT) { late.push(() => { cop.root.p = seat(); }); cop.root.r = [ang, -.4, 0]; sitPose(cop); setFace(cop, t > T_TIMBER ? 'scream' : 'closed'); pose_(cop, t > T_TIMBER ? { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] } : { sR: [-1.9, 0, .15], eR: [-1.25, 0, 0], sL: [.1, 0, .35] }); }
    else { const d = t - T_HIT; const f = clamp(d / .9); const s0 = [6.3 - .95, .9, -1.5]; cop.root.p = f < 1 ? arc(s0, [NBC[0], .45, NBC[2] + .15], f, 4.5) : [NBC[0], .45, NBC[2] + .15]; cop.root.r = f < 1 ? [-f * 8, 0, 0] : [0, yawOf(NBC, [5, 0, 4]), 0]; setFace(cop, f < 1 ? 'scream' : 'dizzy'); if (f < 1) pose_(cop, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); else sitPose(cop); cop.wob = .5;
      pcar.root.s = [1, d < .15 ? 1 - d / .15 * .45 : .55, 1]; burst(T_HIT, t, [6.6, 1.4, 2.6], [.5, .8, .45], 0, 16, 2.2, 1.6); if (f >= 1) { setFace(NB, 'dizzy'); NB.body.p = [0, -.55, 0]; } } }
  // L12: the cop makes him put everything back
  if (i === 12) { pcar.root.s = [1, .55, 1]; const CP = [2.9, 0, -1.7], HS = [4.1, 0, -2.8]; cop.root.visible = true; DON.visible = true; cop.root.p = CP; cop.root.r = [0, yawOf(CP, HS) * .5 + yawCam(CP, [0.4, 3.6, 4.2]) * .5, 0]; argue(cop, t, .9); pose_(cop, { sR: [-1.6, 0, -.5], eR: [0, 0, 0] }); setFace(cop, Math.sin(t * 12) > 0 ? 'talksq' : 'squint');
    h.root.p = HS; h.root.r = [0, yawOf(HS, CP) * .5 + yawCam(HS, [0.4, 3.6, 4.2]) * .5, 0]; pose_(h, { sL: [-.2, 0, .3], sR: [-.2, 0, -.3] }); face = 'worry'; h.head.r = [.2, 0, 0]; setFace(NB, 'dizzy'); }
  // L13: turbo: tapes the tree back up, the car pops back, the fence flies back
  if (i === 13) { if (t >= T_SW) { face = intro(t - T_END); nbSit(t); }
    else { pcar.root.s = [1, t < T_RISE ? .55 : lerp(.55, 1, eback(clamp((t - T_RISE) / .3))), 1]; const CP = [2.9, 0, -1.7]; cop.root.visible = true; DON.visible = true; cop.root.p = CP; cop.root.r = [0, yawCam(CP, [0.6, 4.8, 5.6]) + .5, 0]; setFace(cop, t > T_RISE ? 'neutral' : 'squint'); pose_(cop, { sL: [.25, 0, .75], eL: [-1.5, 0, 0], sR: [.25, 0, -.75], eR: [-1.5, 0, 0] });
      if (t < T_RISE) { const a = (t - P[13]) * 14; const p = [TRP[0] + Math.cos(a) * 1.1, 0, TRP[2] + 4.0 + Math.sin(a) * .6]; h.root.p = p; h.root.r = [0, a + 1.57, 0]; wheelRun(h, t, 90, .6); face = 'grin'; late.push(() => { ROLL.visible = true; ROLL.p = hand(h); ROLL.r = [t * 20, 0, 1.57]; }); zipFx(t, p, [Math.cos(a + 1.57), 0, Math.sin(a + 1.57)]); }
      else if (t < T_FBACK) { const HS = [5.2, 0, -3.5]; h.root.p = HS; h.root.r = [0, yawCam(HS, [0.6, 4.8, 5.6]), 0]; pose_(h, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); h.body.p = [0, Math.max(0, Math.sin((t - T_RISE) * 9)) * .5, 0]; face = 'grin'; }
      else { const u = clamp((t - T_FBACK) / .35); const HS = lerp3([5.2, 0, -3.5], HI, eio(clamp((t - T_FBACK - .35) / .5))); h.root.p = HS; h.root.r = [0, yawCam(HS) + .45, 0]; hips(h); face = 'grin'; if (t > T_FBACK + .9) { h.head.r = [-.45, .2, 0]; face = 'up'; } burst(T_FBACK + .35, t, [XF0, .2, -4.75], [.8, .76, .7], 0, 12, 1.2, 1); } } }
  setFace(h, face); }
