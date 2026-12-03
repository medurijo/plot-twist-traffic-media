// ===================== EP35 scene: THE DOORBELL =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- doors that open ----------
function mkDoor(hx) { const hn = scene.children.find(n => n.p && Math.abs(n.p[0] - hx) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3); hn.children[2].visible = false;
  scene.add(B('#141218', [hx - 1.5, 1.05, -6.985], [1.06, 2.06, .02], { out: 0 })); const pv = new Node(null, null, [hx - 2.05, 0, -6.96]); pv.add(B('#6b4a36', [.55, 1.05, 0], [1.1, 2.1, .06], { out: .01 })); pv.add(B('#f0c44a', [.92, 1.0, .05], [.08, .08, .06], { out: 0 })); scene.add(pv);
  const bell = B('#f4f1e8', [hx - .78, 1.3, -6.95], [.14, .2, .05], { out: .006 }); scene.add(bell); const btn = B('#ffd23a', [hx - .78, 1.3, -6.92], [.07, .07, .03], { out: 0, em: .6 }); scene.add(btn); return { pv, bell: [hx - .78, 1.3, -6.92], btn }; }
const HDR = mkDoor(0), NDR = mkDoor(9.0);
const setDoor = (d, a) => { d.pv.r = [0, a * 1.55, 0]; };
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#8a6aa8', stripe: '#7a5a98', pants: '#3a3a44', shoe: '#e9e4d4', hair: '#6b4a36' }); scene.add(NB.root);
const HDP = [-1.3, 0, -6.3], ND = [7.7, 0, -6.3], HIN = [-1.5, 0, -7.6], NIN = [7.5, 0, -7.6];
const LANE = -5.4, SW = .3;
// ---------- poses ----------
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const point = (h, t) => { pose_(h, { sR: [-1.6, 0, -.1], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const press = (m, t, t0) => { const d = t - t0; const k = d > 0 && d < .35 ? Math.sin(d / .35 * Math.PI) : 0; pose_(m, { sR: [-1.5 - k * .1, 0, .15], eR: [-.2 + k * .1, 0, 0] }); m.body.r = [.12 * k, 0, 0]; };
const whistle = (h, t) => { pose_(h, { sL: [.5, 0, .3], eL: [-1.6, 0, 0], sR: [.5, 0, -.3], eR: [-1.6, 0, 0] }); h.body.r = [0, Math.sin(t * 4) * .15, Math.sin(t * 4) * .05]; };
const lookAround = (m, t) => { m.head.r = [0, Math.sin(t * 7) * .8, 0]; };
// runner along a polyline with stream + dust
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
// ---------- timing ----------
const T_CB = WD.rang0 + .12, T_CGO = WD.rang0 + .4, T_HO = WD.ran0 - .05;
const T_H1 = P[1] + .1, T_H1A = WD.doorbell1 - .1, T_B1 = WD.doorbell1 + .05, T_H1B = WD.ran1 + .05, T_DIVE = WD.ran1 + .45;
const T_NO = P[2] + .1;
const T_N3A = P[3] + .05, T_B3 = WD.rang3 + .1, T_N3B = WD.back3 + .05, T_N3C = WD.back3 + .5;
const T_Z0 = WD.rang4 - .1, T_Z1 = WD.times + .5;
const T_CIN = WD.rang6 - .25, T_B6 = WD.bell - .1, T_CRUN = WD.ran7 - .05, T_HOUT = WD.habit;
const T_HOME = WD.home - .1;
// cop pre-roll at the start of the loop (L13 -> L0): sprints in along the lane from the left
function copRing(t) { if (t < T_CB - .05) { const u = clamp((t + 1.2) / (T_CB - .05 + 1.2)); cop.root.visible = true; DON.visible = true; const p = zipTo(cop, [-15, 0, LANE], [-1.1, 0, LANE], u); zipFx(t, p, [1, 0, 0]); dust(t, p); setFace(cop, 'squint'); }
  else if (t < T_CGO) { cop.root.visible = true; DON.visible = true; cop.root.p = [-1.0, 0, -6.2]; cop.root.r = [0, Math.PI, 0]; press(cop, t, T_CB - .05); setFace(cop, 'grin'); }
  else if (t < T_CGO + .7) { const u = (t - T_CGO) / .7; cop.root.visible = true; DON.visible = true; const p = zipTo(cop, [-1.0, 0, -6.0], [-16, 0, LANE], u); zipFx(t, p, [-1, 0, 0]); dust(t, p); setFace(cop, 'grin'); } }
// ---------- loop intro ----------
function intro(t) { const h = hero; copRing(t); setDoor(HDR, 0); h.root.visible = false;
  if (t > T_HO) { const u = eout(clamp((t - T_HO) / .25)); setDoor(HDR, u); h.root.visible = true; h.root.p = lerp3(HIN, HDP, u); h.root.r = [0, 0, 0]; lookAround(h, t); pose_(h, { sL: [-.2, 0, .4], sR: [-.2, 0, -.4] }); return 'squint'; } return 'neutral'; }
function hideAll() { for (const m of [hero, cop, NB]) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; NB.phone.visible = false; setDoor(HDR, 0); setDoor(NDR, 0); HDR.btn.mat.em = .6; NDR.btn.mat.em = .6; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of [hero, cop, NB]) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const nbDoor = (t, open, face = 'squint') => { NB.root.visible = true; setDoor(NDR, open); NB.root.p = lerp3(NIN, ND, open); NB.root.r = [0, 0, 0]; setFace(NB, face); };
const inHedge = (t) => { const h = hero; h.root.p = [1.3, 1.95, -6.5]; h.root.r = [Math.PI, Math.PI, 0]; h.lL.r = [Math.sin(t * 22) * .6, 0, -.25]; h.lR.r = [-Math.sin(t * 22) * .6, 0, .25]; h.wob = .5; hero.hat.visible = false; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  // L1: hero zips to the neighbor's door, rings, zips back and dives into his hedge
  if (i === 1) { if (t < T_H1) { h.root.p = HDP.slice(); h.root.r = [0, Math.PI / 2, 0]; face = 'grin'; setDoor(HDR, 1 - clamp((t - P[1]) / .2)); }
    else if (t < T_H1A) { const p = zipTo(h, HDP, [ND[0] - .2, 0, -6.2], (t - T_H1) / (T_H1A - T_H1)); zipFx(t, p, [1, 0, 0]); dust(t, p); face = 'grin'; }
    else if (t < T_H1B) { h.root.p = [ND[0] - .2, 0, -6.2]; h.root.r = [0, Math.PI, 0]; press(h, t, T_B1 - .1); face = t > T_B1 ? 'grin' : 'squint'; if (t > T_B1 && t < T_B1 + .3) NDR.btn.mat.em = 1.5; }
    else if (t < T_DIVE) { const u = (t - T_H1B) / (T_DIVE - T_H1B); const p = zipTo(h, [ND[0] - .2, 0, -6.2], [2.6, 0, -5.8], u); zipFx(t, p, [-1, 0, 0]); dust(t, p); face = 'scream'; }
    else if (t < T_DIVE + .25) { const u = (t - T_DIVE) / .25; h.root.p = arc([2.6, 0, -5.8], [1.3, 1.95, -6.5], u, 1.0); h.root.r = [Math.PI * u, Math.PI, 0]; pose_(h, { sL: [-2.9, 0, .2], sR: [-2.9, 0, -.2] }); face = 'scream'; }
    else { inHedge(t); burst(T_DIVE + .25, t, [1.3, .8, -6.4], [.4, .75, .35], 0, 10, 1.2, .8); } }
  // L2: the neighbor opens, looks around (harassment!), hero's legs kicking out of the hedge
  if (i === 2) { inHedge(t); const o = eout(clamp((t - T_NO) / .25)); nbDoor(t, o, t > WD.fucking1 - .1 ? (Math.sin(t * 16) > 0 ? 'scream' : 'squint') : 'squint'); lookAround(NB, t); if (t > WD.fucking1 - .1) { rage(NB, t); NB.root.p = A3(NB.root.p, [0, Math.abs(Math.sin(t * 12)) * .4, 0]); } }
  // L3: the neighbor zips over, rings back, zips home; hero pops out of the hedge
  if (i === 3) { if (t < T_N3A + .05) { inHedge(t); } else { const u = clamp((t - T_N3A - .05) / .3); h.root.p = arc([1.3, 0, -6.5], [1.6, 0, -5.0], u, 1.2); h.root.r = [0, yawOf([1.6, 0, -5], [-1.3, 0, -6.3]), 0]; face = u < 1 ? 'scream' : 'wide'; pose_(h, { sL: [-.3, 0, .6], sR: [-.3, 0, -.6] }); if (u >= 1) lookAround(h, t); }
    NB.root.visible = true; if (t < T_N3A) { nbDoor(t, 1); }
    else if (t < T_B3 - .1) { const p = zipTo(NB, ND, [HDP[0] + .2, 0, -6.2], (t - T_N3A) / (T_B3 - .1 - T_N3A)); zipFx(t, p, [-1, 0, 0]); dust(t, p); setFace(NB, 'grin'); setDoor(NDR, 1); }
    else if (t < T_N3B) { NB.root.p = [HDP[0] + .2, 0, -6.2]; NB.root.r = [0, Math.PI, 0]; press(NB, t, T_B3 - .1); setFace(NB, 'grin'); setDoor(NDR, 1); if (t > T_B3 && t < T_B3 + .3) HDR.btn.mat.em = 1.5; }
    else if (t < T_N3C) { const p = zipTo(NB, [HDP[0] + .2, 0, -6.2], NIN, (t - T_N3B) / (T_N3C - T_N3B)); zipFx(t, p, [1, 0, 0]); dust(t, p); setFace(NB, 'grin'); setDoor(NDR, 1); }
    else { NB.root.visible = false; setDoor(NDR, 1 - eout(clamp((t - T_N3C) / .15))); } }
  // L4: FIFTY times: hero is a blur between the two doors, the neighbor's door flaps open/shut, neighbor dizzy
  if (i === 4) { if (t < T_Z0) { h.root.p = [1.6, 0, -5.0]; h.root.r = [0, yawOf([1.6, 0, -5], ND), 0]; face = 'squint'; pose_(h, { sR: [-2.6, 0, -.3] }); }
    else if (t < T_Z1) { const n = (t - T_Z0) * 16; const k = Math.floor(n), f = n - k; const A = [HDP[0] + .3, 0, -6.0], Bp = [ND[0] - .3, 0, -6.0]; const a = k % 2 ? Bp : A, b = k % 2 ? A : Bp; const p = zipTo(h, a, b, eio(f), 120); zipFx(t, p, sub(b, a)); dust(t, p); face = 'grin'; h.wob = .6;
      const o = Math.abs(Math.sin(t * 20)); nbDoor(t, o, Math.sin(t * 15) > 0 ? 'dizzy' : 'wide'); NB.root.r = [0, Math.sin(t * 25) * .8, 0]; NB.wob = .6; if (k % 2) NDR.btn.mat.em = 1.5; }
    else { h.root.p = HDP.slice(); h.root.r = [0, yawOf(HDP, [4.4, 0, 2]), 0]; whistle(h, t); face = 'grin'; nbDoor(t, 1, 'dizzy'); NB.root.r = [0, Math.sin(t * 6) * .5, Math.sin(t * 5) * .1]; NB.wob = .5; } }
  // L5: neighbor phones the cops in his doorway, hero whistles innocently
  if (i === 5) { h.root.p = HDP.slice(); h.root.r = [0, yawOf(HDP, [4.4, 0, 2]), 0]; whistle(h, t); face = Math.sin(t * 3) > 0 ? 'grin' : 'closed'; nbDoor(t, 1, Math.sin(t * 15) > 0 ? 'talksq' : 'squint'); phonePose(NB); NB.root.r = [0, yawOf(ND, [4, 0, 2]), 0]; NB.root.p = A3(ND, [0, Math.abs(Math.sin(t * 9)) * .15, 0]); }
  // L6: the cop sprints in (sidewalk -> path -> door) and rings; the hero ducked inside
  if (i === 6 || i === 7) { cop.root.visible = true; DON.visible = true; NB.root.visible = true; nbDoor(t, 1, 'squint'); NB.root.r = [0, yawOf(ND, [-1, 0, -5.5]), 0]; pose_(NB, { sR: [-1.5, 0, -.2], eR: [0, 0, 0] }); }
  if (i === 6) { if (t < P[6] + .2) { h.root.p = lerp3(HDP, HIN, clamp((t - P[6]) / .2)); h.root.r = [0, Math.PI, 0]; setDoor(HDR, 1); } else { h.root.visible = false; setDoor(HDR, 1 - clamp((t - P[6] - .2) / .15)); }
    if (t < T_CIN) { const u = clamp((t - P[6]) / (T_CIN - P[6])); let p; if (u < .55) { p = zipTo(cop, [-16, 0, SW], [-1.4, 0, SW], u / .55); zipFx(t, p, [1, 0, 0]); } else { p = zipTo(cop, [-1.4, 0, SW], [-1.0, 0, -6.2], (u - .55) / .45); zipFx(t, p, [0, 0, -1]); } dust(t, p); setFace(cop, 'squint'); }
    else { cop.root.p = [-1.0, 0, -6.2]; cop.root.r = [0, Math.PI, 0]; press(cop, t, T_B6); setFace(cop, 'neutral'); if (t > T_B6 + .1 && t < T_B6 + .4) HDR.btn.mat.em = 1.5; if (t > T_B6 + .35) { cop.root.r = [0, Math.PI + Math.sin(t * 12) * .3, 0]; setFace(cop, 'wide'); } } }
  // L7: ... and RUNS (out of habit). The hero opens: nobody
  if (i === 7) { if (t < T_CRUN) { cop.root.p = [-1.0, 0, -6.2]; cop.root.r = [0, Math.PI / 2 + .6, 0]; setFace(cop, 'wide'); cop.body.r = [.3, 0, 0]; pose_(cop, { sL: [-1.2, 0, .3], sR: [-1.2, 0, -.3] }); }
    else { const u = (t - T_CRUN) / .9; if (u < 1) { const p = u < .3 ? zipTo(cop, [-1.0, 0, -6.2], [-1.4, 0, SW], u / .3) : zipTo(cop, [-1.4, 0, SW], [-18, 0, SW], (u - .3) / .7); zipFx(t, p, u < .3 ? [0, 0, 1] : [-1, 0, 0]); dust(t, p); setFace(cop, 'grin'); } else cop.root.visible = false; }
    h.root.visible = false; if (t > T_HOUT - .2) { const u = eout(clamp((t - T_HOUT + .2) / .25)); setDoor(HDR, u); h.root.visible = true; h.root.p = lerp3(HIN, HDP, u); h.root.r = [0, 0, 0]; lookAround(h, t); face = 'squint'; } }
  // L8: he chases the cop (out the gate, down the sidewalk)
  if (i === 8) { setDoor(HDR, 1); NB.root.visible = true; nbDoor(t, 1, 'wide'); NB.root.r = [0, yawOf(ND, [-2, 0, 0]), 0];
    const u = clamp((t - P[8]) / (pend(8) - P[8])); const p = u < .3 ? zipTo(h, HDP, [-1.4, 0, SW], u / .3) : zipTo(h, [-1.4, 0, SW], [16, 0, SW], (u - .3) / .7); zipFx(t, p, u < .3 ? [0, 0, 1] : [1, 0, 0]); dust(t, p); face = 'squint';
    cop.root.visible = true; DON.visible = true; const cp = zipTo(cop, [-10, 0, SW], [24, 0, SW], u); zipFx(t, cp, [1, 0, 0]); setFace(cop, 'grin'); }
  // L9: the neighbor chases him
  if (i === 9) { const u = clamp((t - P[9]) / (pend(9) - P[9])); NB.root.visible = true; const np = u < .3 ? zipTo(NB, ND, [7.6, 0, SW], u / .3) : zipTo(NB, [7.6, 0, SW], [20, 0, SW], (u - .3) / .7); zipFx(t, np, u < .3 ? [0, 0, 1] : [1, 0, 0]); dust(t, np); setFace(NB, 'scream'); point(NB, t);
    setDoor(NDR, 1); setDoor(HDR, 1); const hp = zipTo(h, [3, 0, SW], [26, 0, SW], u); zipFx(t, hp, [1, 0, 0]); face = 'squint'; }
  // L10: around and around the block (laps, day/night flicker in 2D)
  if (i === 10 || i === 11) { setDoor(HDR, 1); setDoor(NDR, 1); const slow = i === 11 ? .45 : 1; const lap = 3.2;
    const runners = [[cop, 0], [h, 1.0], [NB, 1.9]]; runners.forEach(([m, off]) => { m.root.visible = true; const tt = t - off * (i === 11 ? .45 : .25); const per = i === 11 ? 1.9 : 1.0, X = i === 11 ? 7.5 : 22; const u = ((tt - P[10]) / per % 1 + 1) % 1; const p = zipTo(m, [-X, 0, SW + off * .25], [X, 0, SW + off * .25], u, i === 11 ? 30 : 80); if (i === 10) zipFx(t, p, [1, 0, 0]); m.wob = i === 11 ? .7 : .35; if (i === 11) { m.body.r = [.6, 0, Math.sin(t * 6 + off) * .15]; } });
    DON.visible = true; setFace(cop, i === 11 ? 'dizzy' : 'grin'); setFace(NB, i === 11 ? 'dizzy' : 'scream'); face = i === 11 ? 'half' : 'squint'; }
  // L12: he finally makes it home (staggers up his path, door shuts); the others keep running past
  if (i === 12) { const u = clamp((t - P[12]) / (T_HOME - P[12])); setDoor(NDR, 1); if (u < 1) { const p = u < .25 ? lerp3([-4, 0, SW], [-1.4, 0, SW], u / .25) : lerp3([-1.4, 0, SW], HDP, (u - .25) / .75); h.root.p = p; h.root.r = [0, u < .25 ? Math.PI / 2 : Math.PI, 0]; walkPose(h, t, 8, .6); h.body.r = [.5, 0, Math.sin(t * 5) * .2]; h.wob = .7; face = 'half'; setDoor(HDR, 1); }
    else { const v = clamp((t - T_HOME) / .5); h.root.p = lerp3(HDP, HIN, v); h.root.r = [0, Math.PI, 0]; face = 'half'; setDoor(HDR, 1 - clamp((t - T_HOME - .4) / .2)); if (v >= 1) h.root.visible = false; }
    [[cop, 0], [NB, .5]].forEach(([m, off]) => { m.root.visible = true; const uu = clamp((t - P[12] - off) / 1.0); if (uu <= 0 || uu >= 1) { m.root.visible = false; return; } const p = zipTo(m, [-20, 0, SW + off * .5], [22, 0, SW + off * .5], uu, 40); m.body.r = [.6, 0, 0]; m.wob = .7; }); DON.visible = true; setFace(cop, 'dizzy'); setFace(NB, 'dizzy'); }
  // L13: and then... (quiet porch, door shut)
  if (i === 13) { h.root.visible = false; setDoor(NDR, 1); }
  setFace(h, face); }
