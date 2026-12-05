// ===================== EP38 scene: THE DOORMAT =====================
const HAT0 = hero.hat.p.slice(); const TOR0 = hero.torso.s.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
scene.children.forEach(n => { if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- hero front door ----------
const HN = scene.children.find(n => n.p && Math.abs(n.p[0]) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3);
function mkDoor(hx) { const hn = scene.children.find(n => n.p && Math.abs(n.p[0] - hx) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3); hn.children[2].visible = false;
  scene.add(B('#141218', [hx - 1.5, 1.05, -6.985], [1.06, 2.06, .02], { out: 0 })); const pv = new Node(null, null, [hx - 2.05, 0, -6.96]); pv.add(B('#6b4a36', [.55, 1.05, 0], [1.1, 2.1, .06], { out: .01 })); pv.add(B('#f0c44a', [.92, 1.0, .05], [.08, .08, .06], { out: 0 })); scene.add(pv);
  const wr = new Node(null, null, [.55, 1.62, .05]); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; wr.add(B(k % 3 ? '#2f7a3a' : '#3f9a48', [Math.cos(a) * .2, Math.sin(a) * .2, 0], [.13, .13, .07], { out: 0 })); } wr.add(B('#d8302c', [0, -.22, .03], [.12, .1, .05], { out: 0 })); pv.add(wr);
  return { pv }; }
const HDR = mkDoor(0);
const setDoor = (d, a) => { d.pv.r = [0, a * 1.55, 0]; };
// open windows (dark holes) for faces sticking out
const HWIN = HN.children.filter(n => WINS.includes(n)); const WHOLE = [.6, 2.1].map(wx => { const n = B('#1a1620', [wx, 2.3, -6.975], [.96, 1.06, .02], { out: 0 }); n.visible = false; scene.add(n); return n; });
const winOpen = o => { HWIN.forEach(w => w.visible = !o); WHOLE.forEach(w => w.visible = o); };
// ---------- the doormat ----------
const matTex = (name, txt, col) => texC(name, 256, 160, (x, w, h) => { x.fillStyle = '#a8773e'; x.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(${hsh(k, 1) > .5 ? '60,35,15' : '220,180,110'},${.15 + hsh(k, 2) * .2})`; x.fillRect(hsh(k, 3) * w, hsh(k, 4) * h, 2, 5); }
  x.strokeStyle = '#3a2412'; x.lineWidth = 8; x.strokeRect(10, 10, w - 20, h - 20); x.fillStyle = col; x.font = `900 ${txt.length > 7 ? 46 : 52}px "Inter Display"`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 3); });
matTex('matW', 'WELCOME', '#2a1608'); matTex('matG', 'GO AWAY', '#9a1810');
const mkMat = (sc = 1) => { const m = new Node(null, null, [0, 0, 0]); m.add(B('#7a5228', [0, 0, 0], [1.1 * sc, .035, .7 * sc], { out: .004 }));
  m.add(new Node('quad', { c: [1, 1, 1], tex: 'matW', spec: 0, rim: 0, out: 0 }, [0, .019, 0], [1.08 * sc, .68 * sc, 1], [-Math.PI / 2, 0, 0]));
  m.add(new Node('quad', { c: [1, 1, 1], tex: 'matG', spec: 0, rim: 0, out: 0 }, [0, -.019, 0], [1.08 * sc, .68 * sc, 1], [Math.PI / 2, 0, 0])); scene.add(m); return m; };
const MAT = mkMat(1), MAT2 = mkMat(.55); const MATP = [-1.5, .035, -6.0];
const matAt = (flip, lift = 0, p = MATP) => { MAT.p = [p[0], p[1] + lift, p[2]]; MAT.r = [flip * Math.PI, 0, 0]; };
// flip: 0 = WELCOME up, 1 = GO AWAY up
const flipAnim = (t, t0, from) => { const u = clamp((t - t0) / .5); const f = from + (from ? -1 : 1) * eio(u); matAt(f, Math.sin(u * Math.PI) * 1.3); };
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#e8b48f', pants: '#f4f1e8', shoe: '#e8b48f', hair: '#6b4a36' }); scene.add(NB.root);
const TWL = B('#f4f1e8', [0, .98, 0], [.66, .5, .44], { c2: hex('#9ad0e8'), pat: 5, ps: 6, out: .015 }); NB.body.add(TWL);
const TBR = new Node(null, null, [0, -.1, .08]); TBR.add(B('#4aa8e8', [0, 0, .1], [.04, .04, .26], { out: .004 })); TBR.add(B('#ffffff', [0, .03, .22], [.05, .04, .06], { out: 0 })); NB.armR.end.add(TBR);
const FOAM = B('#ffffff', [0, .27, .27], [.2, .08, .05], { out: .004 }); NB.head.add(FOAM);
const MM = man({ id: 'pilot', shape: 'disc', seed: 3, skin: '#f0cdb4', shirt: '#3a5a9a', stripe: '#ffd23a', pants: '#2a3a5a', shoe: '#1b1b20', cap: '#3a5a9a' }); scene.add(MM.root);
const PKG = new Node(null, null, [0, 0, 0]); PKG.add(B('#b08a5a', [0, 0, 0], [.55, .4, .45], { out: .012 })); PKG.add(B('#d8c08a', [0, 0, .23], [.12, .4, .01], { out: 0 })); scene.add(PKG);
const EX = [['nb', 'box', '#d8a070', '#e8603a', '#3a3a44'], ['pilot', 'disc', '#c89070', '#7ab0d8', '#5a4a3a'], ['nb', 'can', '#f0cdb4', '#a8d87a', '#3a3a6a'], ['pilot', 'wide', '#8a5a3a', '#e8c040', '#2a2a30'],
  ['nb', 'disc', '#e8b48f', '#d870b0', '#4a4a54'], ['pilot', 'box', '#f0cdb4', '#70d0c0', '#5a3a2a'], ['nb', 'wide', '#c89070', '#f08a5a', '#2a3a4a']].map(([id, shape, skin, shirt, pants], k) => {
  const m = man({ id, shape, seed: 20 + k, skin, shirt, pants, shoe: '#2a2a30', hair: k % 2 ? '#3a2a1a' : undefined }); scene.add(m.root); return m; });
const PEOPLE = [hero, cop, NB, MM, ...EX];
const HBRD = (() => { const n = new Node(null, null, [0, .08, .32]); n.add(B('#7a6450', [0, -.5, 0], [.34, 1, .2], { out: .01 })); hero.head.add(n); return n; })();
// ---------- places ----------
const H0 = [-0.2, 0, -5.55], HY0 = .55; const DOORF = [-1.5, 0, -6.1], DOORIN = [-1.5, 0, -7.7];
HN.children.forEach(c => { if (c.p && Math.abs(c.p[1] - 5.6) < .01) c.visible = false; });
const CHN = new Node(null, null, [1.9, 0, -8.6]); CHN.add(B('#9a6a52', [0, 6.2, 0], [.85, 2.0, .85], { out: .01 })); CHN.add(B('#6b4a3a', [0, 7.25, 0], [1.0, .14, 1.0], { out: .01 })); CHN.add(B('#141218', [0, 7.33, 0], [.6, .04, .6], { out: 0 })); scene.add(CHN);
const SW = .3, CHIM = [1.9, 7.3, -8.6], RIDGE = [0.9, 6.42, -9.5];
// ---------- poses ----------
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const proud = (h, t) => { pose_(h, { sL: [.15, 0, .55], sR: [.15, 0, -.55], eL: [-1.9, 0, 0], eR: [-1.9, 0, 0] }); h.body.r = [-.08, 0, 0]; h.head.r = [-.05, Math.sin(t * 1.3) * .12, 0]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const zipPath = (m, pts, u, sp = 80) => { const n = pts.length - 1; const s = clamp(u) * n; const k = Math.min(n - 1, Math.floor(s)); const p = zipTo(m, pts[k], pts[k + 1], s - k, sp); return [p, sub(pts[k + 1], pts[k])]; };
const walkPath = (m, pts, u, t, sp = 9) => { const n = pts.length - 1; const s = clamp(u) * n; const k = Math.min(n - 1, Math.floor(s)); m.root.p = lerp3(pts[k], pts[k + 1], s - k); m.root.r = [0, yawOf(pts[k], pts[k + 1]), 0]; walkPose(m, t, sp, .9); return m.root.p; };
const IN_PATH = [[-1.5, 0, -3.0], DOORF, DOORIN];
// someone entering: walks/zips along IN_PATH, vanishes inside
const enter = (m, t, t0, dur, zip) => { const u = (t - t0) / dur; if (u < 0 || u >= 1) return false; m.root.visible = true; if (zip) { const [p, d] = zipPath(m, IN_PATH, u, 90); zipFx(t, p, d); } else walkPath(m, IN_PATH, u, t, 11); m.root.visible = m.root.p[2] > -7.3; return true; };
const inHedge = (t) => { const h = hero; h.root.p = [1.3, 1.95, -6.5]; h.root.r = [Math.PI, Math.PI, 0]; h.lL.r = [Math.sin(t * 22) * .6, 0, -.25]; h.lR.r = [-Math.sin(t * 22) * .6, 0, .25]; h.wob = .5; hero.hat.visible = false; };
// ---------- timing ----------
const T_NBIN = WD.in1 + .1, T_COPIN = WD.cop2 - .3, T_MM = WD.then2b, T_BONK = WD.fucking1 + .1, T_MMIN = WD.mailman + .5;
const T_ST0 = WD.whole3 - .2, T_ST1 = pend(3) - .2;
const T_FL1 = WD.flipped5 + .15, T_OUT = WD.everyone - .1, T_DIVE = WD.fucking2 + .05;
const T_STOP = WD.inside - .25, T_RAGE = WD.fucking3 - .1, T_JUMP = WD.tried9 - .1, T_DIVE2 = WD.chimney9 + .25, T_SHOOT = P[10] + .35, T_LAND = WD.too10 - .1;
const T_FL2 = WD.flipped12 + .1, T_SW = Math.min(WD.back12 + .45, NEND - .05);
// ---------- loop intro (also the tail of L12 with negative t) ----------
function intro(t) { const h = hero; matAt(0); h.root.p = H0.slice(); h.root.r = [0, HY0, 0]; proud(h, t); h.body.p = [0, Math.abs(Math.sin(t * 2.2)) * .04, 0];
  const lk = clamp((t - WD.doormat + .1) / .3) * (1 - clamp((t - WD.welcome - .5) / .3)); h.head.r = [.35 * lk, -.9 * lk + Math.sin(t * 1.3) * .12 * (1 - lk), 0]; return t > WD.welcome && t < WD.welcome + .9 ? 'grin' : 'grin'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; hero.torso.s = TOR0.slice();
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = true; pcar.root.visible = false; NB.phone && (NB.phone.visible = false); PKG.visible = false; MAT2.visible = false; HBRD.visible = false; HBRD.s = [1, 1, 1];
  setDoor(HDR, 0); winOpen(false); HN.s = [1, 1, 1]; matAt(0); TBR.visible = true; FOAM.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const watch = (h, p) => { const y = yawOf(h.root.p, p) - h.root.r[1]; h.head.r = [0, clamp(y, -1.1, 1.1), 0]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  // L1: the neighbor in a towel strolls past him and walks right in
  if (i === 1) { h.root.p = H0.slice(); h.root.r = [0, HY0, 0]; const u = (t - P[1]) / (T_NBIN - P[1]); setDoor(HDR, clamp((t - T_NBIN + .9) / .3));
    if (u < 1) { NB.root.visible = true; const p = walkPath(NB, [[7.5, 0, -4.4], [-1.0, 0, -4.9], DOORF, DOORIN], u, t, 9); NB.root.visible = p[2] > -7.3; pose_(NB, { sR: [-1.9 + Math.sin(t * 30) * .15, 0, .25], eR: [-1.6, Math.sin(t * 30) * .4, 0] }); setFace(NB, 'closed'); watch(h, p); }
    face = u < .3 ? 'neutral' : 'wide'; if (u > .3) pose_(h, { sL: [-.3, 0, .7], sR: [-.3, 0, -.7] }); }
  // L2: a cop zips in; the mailman runs in, chucks the package at his head (BONK)
  if (i === 2) { h.root.p = H0.slice(); h.root.r = [0, HY0, 0]; setDoor(HDR, 1); face = 'wide'; pose_(h, { sL: [-.3, 0, .7], sR: [-.3, 0, -.7] });
    if (enter(cop, t, T_COPIN - .35, .7, true)) { setFace(cop, 'grin'); watch(h, cop.root.p); }
    if (t > T_MM && t < T_MMIN + .8) { MM.root.visible = true; const ta = T_BONK - .35;
      if (t < ta) { const u = (t - T_MM) / (ta - T_MM); walkPath(MM, [[-4.5, 0, SW], [-1.6, 0, -2.6], [-1.3, 0, -4.4]], u, t, 26); runPose(MM, t, 26); PKG.visible = true; PKG.p = wp(MM.armR.end, [0, -.15, .25]); setFace(MM, 'grin'); watch(h, MM.root.p); }
      else if (t < T_MMIN) { MM.root.p = [-1.3, 0, -4.4]; MM.root.r = [0, yawOf([-1.3, 0, -4.4], H0), 0]; const u = clamp((t - ta) / .2); pose_(MM, { sR: [-2.6 + u * 2.2, 0, -.2] }); setFace(MM, u < 1 ? 'squint' : 'grin');
        PKG.visible = true; const tf = ta + .2; PKG.p = t < tf ? wp(MM.armR.end, [0, -.15, .25]) : arc(wp(MM.armR.end, [0, -.15, .25]), wp(h.head, [0, .9, 0]), clamp((t - tf) / (T_BONK - tf)), .4); PKG.r = [t * 9, t * 5, 0];
        if (t > T_BONK) { const d = t - T_BONK; PKG.p = [H0[0] + d * 1.6, Math.max(.2, 3.0 + d * 4 - d * d * 22), H0[2] + d * 1.2]; face = 'dizzy'; h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin(d * 7)) * .5, 0]); h.body.r = [Math.sin(d * 20) * .12 * Math.max(0, 1 - d), 0, 0]; } }
      else { enter(MM, t, T_MMIN, .9, false); setFace(MM, 'grin'); face = 'dizzy'; PKG.visible = true; PKG.p = [H0[0] + 1.1, .2, H0[2] + .8]; PKG.r = [0, .4, 0]; } } }
  // L3: the whole street: a conga line zips in (x40), he spins watching them
  if (i === 3) { h.root.p = H0.slice(); setDoor(HDR, 1); PKG.visible = true; PKG.p = [H0[0] + 1.1, .2, H0[2] + .8]; PKG.r = [0, .4, 0];
    const n = EX.length + 1; const all = [...EX, NB]; const dur = .55, gap = (T_ST1 - T_ST0 - dur) / 34;
    for (let k = 0; k < 16; k++) { const m = all[k % n]; const t0 = T_ST0 + k * (T_ST1 - T_ST0 - dur) / 15; if (t >= t0 && t < t0 + dur) { m.root.visible = true; const [p, d] = zipPath(m, [[-13 + (k % 3), 0, -4.3 - (k % 2) * .5], [-2.6, 0, -5.4], DOORF, DOORIN], (t - t0) / dur, 100); zipFx(t, p, d); m.root.visible = p[2] > -7.3; setFace(m, k % 2 ? 'grin' : 'scream'); } }
    TBR.visible = false; FOAM.visible = false; h.root.r = [0, HY0 + (t - T_ST0) * 9 * clamp((t - T_ST0) / .5), 0]; face = 'dizzy'; h.wob = .4; pose_(h, { sL: [-.2, 0, 1.1], sR: [-.2, 0, -1.1] }); }
  // L4: house full: bulges, faces scream out of both windows, door rattles
  if (i === 4) { h.root.p = H0.slice(); h.root.r = [0, HY0 - .3, 0]; face = 'worry'; h.head.r = [-.2, .2, 0]; PKG.visible = true; PKG.p = [H0[0] + 1.1, .2, H0[2] + .8]; PKG.r = [0, .4, 0];
    const b = Math.sin(t * 14); HN.s = [1 + .03 * b, 1 + .04 * Math.abs(b), 1]; setDoor(HDR, .08 + .06 * Math.abs(Math.sin(t * 22))); winOpen(true);
    [[EX[0], .6], [EX[3], 2.1]].forEach(([m, wx], k) => { m.root.visible = true; m.root.p = [wx, .85, -7.6]; m.root.r = [0, 0, 0]; m.body.r = [.75 + Math.sin(t * 9 + k) * .1, 0, 0]; rage(m, t + k); setFace(m, 'scream'); });
    cop.root.visible = true; cop.root.p = [CHIM[0], CHIM[1] - 1.6 + Math.min(1, (t - P[4]) * 3) * .5, CHIM[2]]; cop.root.r = [0, -.2, 0]; setFace(cop, 'scream'); pose_(cop, { sL: [-2.8, 0, .4], sR: [-2.8, 0, -.4] }); cop.wob = .5; }
  // L5: he flips the mat: GO AWAY
  if (i === 5) { winOpen(true); HN.s = [1 + .03 * Math.sin(t * 14), 1 + .04 * Math.abs(Math.sin(t * 14)), 1]; setDoor(HDR, .08 + .06 * Math.abs(Math.sin(t * 22)));
    const kn = clamp((t - P[5]) / .3); h.root.p = lerp3(H0, [-0.55, 0, -5.75], kn); h.root.r = [0, -1.2, 0]; if (t < T_FL1 + .6) { kneel(h); pose_(h, { sL: [-1.2, 0, .3], sR: [-1.2, 0, -.3], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); }
    if (t > T_FL1 && t < T_FL1 + .5) { const u = clamp((t - T_FL1) / .5); pose_(h, { sL: [-1.2 - u * 1.6, 0, .3], sR: [-1.2 - u * 1.6, 0, -.3] }); }
    if (t < T_FL1) matAt(0); else flipAnim(t, T_FL1, 0); face = t < WD.said5 ? 'squint' : 'grin'; if (t > T_FL1 + .6) { proud(h, t); h.root.r = [0, -.3, 0]; } }
  // L6: everyone leaves: stream out of the door, guys fly out of the windows, cop dives out of the chimney
  if (i === 6) { matAt(1); winOpen(true); const all = [NB, ...EX, MM]; const T0 = T_OUT; h.root.p = [-0.55, 0, -5.75]; h.root.r = [0, -.3, 0];
    setDoor(HDR, t > T0 ? 1 : .1); face = t > T0 ? 'wide' : 'grin'; if (t > T0) { pose_(h, { sL: [-.3, 0, 1.0], sR: [-.3, 0, -1.0] }); h.body.r = [-.2, 0, 0]; }
    for (let k = 0; k < 18; k++) { const m = all[k % all.length]; const t0 = T0 + k * .09; if (t < t0 || t > t0 + .5) continue; const sd = k % 2 ? 1 : -1; m.root.visible = true; const [p, d] = zipPath(m, [DOORIN, [-1.5, 0, -6.0], [-1.5 + sd * 16, 0, -5.2 + hsh(k, 3) * 1.6]], (t - t0) / .5, 100); zipFx(t, p, d); m.root.visible = p[2] > -7.3; setFace(m, 'scream'); }
    [[EX[2], .6, 0], [EX[5], 2.1, .25]].forEach(([m, wx, dl]) => { const d = t - T_DIVE - dl; if (d < 0 || d > 1.0) return; m.root.visible = true; const u = clamp(d / .6); m.root.p = arc([wx, 2.0, -7.6], [wx + 1.5, .2, -3.2], u, 1.6); m.root.r = [Math.PI / 2 * Math.min(1, u * 1.5), Math.PI * .05, 0]; setFace(m, 'scream'); rage(m, t); });
    const dc = t - T_DIVE + .2; if (dc > 0 && dc < 1.2) { cop.root.visible = true; const u = clamp(dc / .9); cop.root.p = arc([CHIM[0], CHIM[1], CHIM[2]], [7.5, 0, -2.0], u, 3.5); cop.root.r = [u * 6, 0, 0]; setFace(cop, 'scream'); pose_(cop, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); } }
  // L7: he tries to go inside, stops at the mat, reads it, obeys: turns around and walks away
  if (i === 7) { matAt(1); setDoor(HDR, 1 - clamp((t - P[7]) / .25)); const ta = T_STOP;
    if (t < ta) { const u = (t - P[7]) / (ta - P[7]); walkPath(h, [[-0.55, 0, -5.0], [-1.5, 0, -5.45]], u, t, 9); face = 'grin'; }
    else if (t < ta + 1.0) { h.root.p = [-1.5, 0, -5.45]; h.root.r = [0, Math.PI, 0]; h.head.r = [.5, 0, 0]; face = 'squint'; if (t > ta + .55) { h.root.r = [0, Math.PI - clamp((t - ta - .55) / .3) * Math.PI, 0]; face = 'neutral'; h.head.r = [0, 0, 0]; } }
    else { const u = (t - ta - 1.0) / Math.max(.3, pend(7) - ta - 1.0); walkPath(h, [[-1.5, 0, -5.45], [-1.5, 0, -3.4]], u, t, 9); face = 'neutral'; } }
  // L8: can't get into his own house: rages on the path, jumps
  if (i === 8) { matAt(1); h.root.p = [-1.3, 0, -3.6]; h.root.r = [0, .35, 0]; if (t < T_RAGE) { face = 'squint'; h.head.r = [0, -.6, 0]; pose_(h, { sL: [-.3, 0, .4], sR: [-.3, 0, -.4] }); }
    else { face = 'scream'; rage(h, t); h.root.p = A3(h.root.p, [0, Math.abs(Math.sin((t - T_RAGE) * 11)) * .6, 0]); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - T_RAGE) * 6)) * .5, 0]); } }
  // L9: super-jump onto the roof, hops into the chimney
  if (i === 9) { matAt(1); const A = [-1.0, 0, -3.8]; if (t < T_JUMP) { h.root.p = A.slice(); h.root.r = [0, Math.PI - .4, 0]; kneel(h); face = 'squint'; }
    else if (t < T_JUMP + .55) { const u = (t - T_JUMP) / .55; h.root.p = arc(A, RIDGE, u, 3); h.root.r = [0, Math.PI - .4, 0]; pose_(h, { sL: [-2.8, 0, .3], sR: [-2.8, 0, -.3] }); face = 'wideup'; }
    else if (t < T_DIVE2) { h.root.p = RIDGE.slice(); h.root.r = [0, .4, 0]; face = 'grin'; proud(h, t); }
    else { const u = clamp((t - T_DIVE2) / .45); h.root.p = arc(RIDGE, [CHIM[0], CHIM[1] - 2.9, CHIM[2]], u, .9); h.root.r = [0, .4, 0]; pose_(h, { sL: [-2.9, 0, .2], sR: [-2.9, 0, -.2] }); face = 'grin'; h.root.visible = u < .95; } }
  // L10: shoots back out with a little GO AWAY mat, lands head-first in the hedge
  if (i === 10) { matAt(1); const d = t - T_SHOOT; if (d < 0) h.root.visible = false;
    else if (t < T_LAND) { const u = clamp(d / (T_LAND - T_SHOOT)); h.root.p = arc([CHIM[0], CHIM[1] - 1, CHIM[2]], [1.3, 1.95, -6.5], u, 2.2); h.root.r = [u * Math.PI, Math.PI * u, 0]; face = 'scream'; rage(h, t);
      burst(T_SHOOT, t, [CHIM[0], CHIM[1] + .3, CHIM[2]], [.2, .2, .22], 0, 12, 1.4, 2.5); MAT2.visible = true; MAT2.p = A3(arc([CHIM[0], CHIM[1], CHIM[2]], [1.8, 3.4, -6.0], u, 2.8), [0, 0, 0]); MAT2.r = [Math.PI - .3 + Math.sin(t * 8) * .3, t * 3, 0]; }
    else { inHedge(t); face = 'scream'; MAT2.visible = true; MAT2.p = [1.35, 2.35, -6.45]; MAT2.r = [Math.PI, .3, 0]; burst(T_LAND, t, [1.3, 1.2, -6.4], [.4, .7, .35], 0, 10, 1.2, 1.5); } }
  // L11: sleeps on the porch for a week (day/night flicker, beard grows, cop zips past)
  if (i === 11) { matAt(1); h.root.p = [0.1, -.43, -5.9]; h.root.r = [0, .25, 0]; sitPose(h); pose_(h, { sL: [.1, 0, .2], sR: [.1, 0, -.2], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); h.body.r = [.15, 0, Math.sin(t * 2) * .05]; h.head.r = [.3, 0, .25]; face = 'closed';
    const u = clamp((t - P[11]) / (pend(11) - P[11])); HBRD.visible = true; HBRD.s = [1, .15 + u * 1.0, 1]; h.wob = .1;
    const cu = (t - WD.porch) / .6; if (cu > 0 && cu < 1) { cop.root.visible = true; const p = zipTo(cop, [-16, 0, SW], [16, 0, SW], cu, 120); zipFx(t, p, [1, 0, 0]); setFace(cop, 'grin'); } }
  // L12: beard, kneels, flips it back to WELCOME, beard poofs off; then the proud intro pose
  if (i === 12) { if (t >= T_SW) face = intro(t - T_END);
    else { HBRD.visible = t < T_FL2 + .3; HBRD.s = [1, 1.15, 1]; h.root.p = [-0.55, 0, -5.75]; h.root.r = [0, -1.2, 0]; kneel(h); pose_(h, { sL: [-1.2, 0, .3], sR: [-1.2, 0, -.3], eL: [-.3, 0, 0], eR: [-.3, 0, 0] }); face = 'squint';
      if (t < T_FL2) matAt(1); else { flipAnim(t, T_FL2, 1); const u = clamp((t - T_FL2) / .5); pose_(h, { sL: [-1.2 - u * 1.6, 0, .3], sR: [-1.2 - u * 1.6, 0, -.3] }); face = 'grin'; }
      burst(T_FL2 + .3, t, wp(h.head, [0, .2, .4]), [.55, .45, .35], 0, 10, .8, 1.2);
      if (t > T_FL2 + .55) { const u = clamp((t - T_FL2 - .55) / Math.max(.2, T_SW - T_FL2 - .55)); resetPose(h); h.root.p = lerp3([-0.55, 0, -5.75], H0, u); h.root.r = [0, lerp(-1.2, HY0, u), 0]; proud(h, t); face = 'grin'; } } }
  setFace(h, face); }
