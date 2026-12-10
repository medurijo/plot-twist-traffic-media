// ===================== EP49 scene: THE CAROLERS =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
R.mesh('ball', Geo.lathe(Array.from({ length: 15 }, (_, k) => { const a = -Math.PI / 2 + Math.PI * k / 14; return [Math.max(1e-4, Math.cos(a) * .5), Math.sin(a) * .5 + .5]; }), 24));
R.mesh('cone', Geo.lathe([[1e-4, 0], [.5, 0], [.5, .02], [.03, 1], [1e-4, 1]], 24));
R.mesh('horn', Geo.lathe([[.12, 0], [.14, 0], [.5, 1], [.44, 1]], 24));
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
(function hideHedge(n, d) { for (const c of n.children || []) { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; if (d < 3) hideHedge(c, d + 1); } })(scene, 0);
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- hero front door ----------
const HN = scene.children.find(n => n.p && Math.abs(n.p[0]) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3);
function mkDoor(hx) { const hn = scene.children.find(n => n.p && Math.abs(n.p[0] - hx) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3); hn.children[2].visible = false;
  scene.add(B('#141218', [hx - 1.5, 1.05, -6.985], [1.06, 2.06, .02], { out: 0 })); const pv = new Node(null, null, [hx - 2.05, 0, -6.96]); pv.add(B('#6b4a36', [.55, 1.05, 0], [1.1, 2.1, .06], { out: .01 })); pv.add(B('#f0c44a', [.92, 1.0, .05], [.08, .08, .06], { out: 0 })); scene.add(pv);
  const wr = new Node(null, null, [.55, 1.62, .05]); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; wr.add(B(k % 3 ? '#2f7a3a' : '#3f9a48', [Math.cos(a) * .2, Math.sin(a) * .2, 0], [.13, .13, .07], { out: 0 })); } wr.add(B('#d8302c', [0, -.22, .03], [.12, .1, .05], { out: 0 })); pv.add(wr);
  return { pv }; }
const HDR = mkDoor(0);
const setDoor = (d, a) => { d.pv.r = [0, a * 1.55, 0]; };
// neighbor house (x 9.0) window that explodes
const HN2 = scene.children.find(n => n.p && Math.abs(n.p[0] - 9.0) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3);
const NWIN = HN2.children.filter(n => WINS.includes(n) && Math.abs(n.p[0] - .6) < .01);
const NHOLE = B('#1a1620', [9.6, 2.3, -6.975], [.96, 1.06, .02], { out: 0 }); scene.add(NHOLE);
const nWin = broken => { NWIN.forEach(w => w.visible = !broken); NHOLE.visible = broken; };
const SHARD = []; for (let k = 0; k < 18; k++) { const n = new Node('box', { c: hex('#cfe8f4'), a: .8, em: .2, out: .004, spec: .9 }, [0, 0, 0], [.18, .14, .02]); n.visible = false; scene.add(n); SHARD.push(n); }
const shards = (t, t0) => { const d = t - t0; if (d < 0 || d > 1.4) return; SHARD.forEach((q, k) => { q.visible = true; const vx = (hsh(k, 1) - .5) * 4, vy = 1 + hsh(k, 2) * 3, vz = 2 + hsh(k, 3) * 4; q.p = [9.6 + vx * d, Math.max(.05, 2.3 + vy * d - 4.9 * d * d), -6.9 + vz * d]; q.r = [d * 9 + k, d * 7, k]; }); };
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#e8b48f', pants: '#f4f1e8', shoe: '#e8b48f', hair: '#6b4a36' }); scene.add(NB.root);
const TWL = B('#f4f1e8', [0, .98, 0], [.66, .5, .44], { c2: hex('#9ad0e8'), pat: 5, ps: 6, out: .015 }); NB.body.add(TWL);
const TBR = new Node(null, null, [0, -.1, .08]); TBR.add(B('#4aa8e8', [0, 0, .1], [.04, .04, .26], { out: .004 })); TBR.add(B('#ffffff', [0, .03, .22], [.05, .04, .06], { out: 0 })); NB.armR.end.add(TBR);
const FOAM = B('#ffffff', [0, .27, .27], [.2, .08, .05], { out: .004 }); NB.head.add(FOAM);
const CDEF = [['nb', 'box', '#d8a070', '#2f7a3a', '#3a3a44'], ['pilot', 'disc', '#c89070', '#b02a2a', '#5a4a3a'], ['nb', 'can', '#f0cdb4', '#3a5a9a', '#3a3a6a'],
  ['pilot', 'wide', '#8a5a3a', '#e8c040', '#2a2a30'], ['nb', 'disc', '#e8b48f', '#d870b0', '#4a4a54'], ['pilot', 'box', '#f0cdb4', '#70d0c0', '#5a3a2a'], ['nb', 'wide', '#c89070', '#f08a5a', '#2a3a4a'],
  ['pilot', 'can', '#e8b48f', '#8a6aa8', '#3a3a44'], ['nb', 'box', '#c89070', '#3f9a48', '#2a2a30'], ['pilot', 'disc', '#f0cdb4', '#e8603a', '#3a3a6a'], ['nb', 'can', '#8a5a3a', '#f4f1e8', '#4a4a54'], ['pilot', 'wide', '#e8b48f', '#d8302c', '#2a3a4a']];
const SHAT = []; const BOOK = [];
const CAR = CDEF.map(([id, shape, skin, shirt, pants], k) => { const m = man({ id, shape, seed: 30 + k, skin, shirt, pants, shoe: '#2a2a30', hair: k % 3 === 1 ? '#3a2a1a' : undefined }); scene.add(m.root);
  const hd = shape === 'disc' ? .16 : shape === 'wide' ? .44 : shape === 'can' ? .5 : .36, hw = shape === 'disc' ? .76 : shape === 'wide' ? .76 : shape === 'can' ? .5 : .36;
  const sh = new Node(null, null, [0, m.capY - .02, shape === 'disc' ? -.08 : 0]); sh.add(cyl('#f4f1e8', [0, .03, 0], [hw + .1, .06, Math.max(hd, .3) + .1], { out: .01 })); const tip = new Node(null, null, [0, .06, 0], null, [0, 0, -.45]); tip.add(new Node('cone', { c: hex('#d8302c'), out: .01 }, [0, 0, 0], [Math.min(hw, .5) * .95, .6, Math.min(hw, .5) * .95])); tip.add(new Node('ball', { c: hex('#f4f1e8'), out: .01 }, [0, .55, 0], [.18, .18, .18])); sh.add(tip); m.head.add(sh); SHAT.push(sh);
  m.body.add(B(k % 2 ? '#3f9a48' : '#f4f1e8', [0, 1.74, .02], [.62, .14, .4], { out: .01 }));
  const bk = new Node(null, null, [0, 0, 0]); bk.add(B('#b02a2a', [0, 0, 0], [.42, .3, .05], { out: .008 })); bk.add(B('#f4f1e8', [0, 0, .028], [.38, .26, .01], { out: 0 })); scene.add(bk); BOOK.push(bk); return m; });
const PEOPLE = [hero, cop, NB, ...CAR];
{ const bk = new Node(null, null, [0, 0, 0]); bk.add(B('#2f5a35', [0, 0, 0], [.42, .3, .05], { out: .008 })); bk.add(B('#f4f1e8', [0, 0, .028], [.38, .26, .01], { out: 0 })); scene.add(bk); BOOK.push(bk); }
// megaphone + sound rings + tape bundle + mug + riser
const MEG = new Node(null, null, [0, 0, 0]); MEG.add(new Node('horn', { c: hex('#f4f1e8'), out: .012, spec: .4 }, [0, 0, 0], [1.0, .9, 1.0], [Math.PI / 2, 0, 0])); MEG.add(cyl('#d8302c', [0, 0, .02], [.3, .08, .3], { out: .01 }, [Math.PI / 2, 0, 0])); MEG.add(B('#2a2a30', [0, -.15, .1], [.08, .25, .1], { out: .01 })); scene.add(MEG);
const RING = []; for (let r = 0; r < 4; r++) { const ring = []; for (let k = 0; k < 18; k++) { const n = new Node('box', { c: [1, 1, 1], em: .8, a: .7, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.14, .14, .14]); n.visible = false; scene.add(n); ring.push(n); } RING.push(ring); }
const rings = (t, t0, o, dir, len, n = 4, sp = 1.4) => { const d = norm(dir); const p1 = norm(cross(d, [0, 1, 0])), p2 = cross(p1, d); for (let r = 0; r < n; r++) { const f = ((t - t0) * sp + r / n) % 1; if (t < t0) continue; const c = A3(o, [d[0] * len * f, d[1] * len * f, d[2] * len * f]); const rad = .3 + f * 1.8; RING[r].forEach((q, k) => { const a = k / 18 * 6.283; q.visible = true; q.p = A3(c, [(p1[0] * Math.cos(a) + p2[0] * Math.sin(a)) * rad, (p1[1] * Math.cos(a) + p2[1] * Math.sin(a)) * rad, (p1[2] * Math.cos(a) + p2[2] * Math.sin(a)) * rad]); q.mat.a = .7 * (1 - f); q.s = [.14, .14, .14]; }); } };
const TAPE = []; for (let r = 0; r < 4; r++) { const ring = []; for (let k = 0; k < 40; k++) { const n = new Node('box', { c: hex('#ffd23a'), out: .006, spec: .2 }, [0, 0, 0], [.42, .22, .04]); n.visible = false; scene.add(n); ring.push(n); } TAPE.push(ring); }
const tapeRing = (r, c, y, rx, rz, f = 1) => TAPE[r].forEach((q, k) => { if (k / 40 > f) return; const a = k / 40 * 6.283; q.visible = true; q.p = [c[0] + Math.cos(a) * rx, y, c[2] + Math.sin(a) * rz]; q.r = [0, -a + Math.PI / 2, 0]; });
const MUG = new Node(null, null, [0, -.12, .1]); MUG.add(cyl('#d8302c', [0, 0, 0], [.2, .12, .2], { out: .01 })); MUG.add(cyl('#5a3020', [0, .11, 0], [.17, .01, .17], { out: 0 })); MUG.add(B('#f4f1e8', [0, .14, 0], [.12, .05, .12], { out: 0 })); hero.armR.end.add(MUG);
const RIS = B('#6b4a36', [1.5, .22, -5.75], [4.3, .45, .9], { out: .012 }); scene.add(RIS);
const BIRD = new Node(null, null, [0, 0, 0]); BIRD.add(B('#e8403a', [0, .1, 0], [.22, .18, .28], { out: .01 })); BIRD.add(B('#f0a030', [0, .12, .18], [.06, .05, .1], { out: 0 })); BIRD.add(B('#1b1b20', [.07, .16, .1], [.03, .03, .02], { out: 0 })); BIRD.add(B('#1b1b20', [-.07, .16, .1], [.03, .03, .02], { out: 0 })); scene.add(BIRD);
// ---------- places ----------
const HDP = [-1.5, 0, -6.35], S0E = [-1.2, 5.8, 6.0]; const yawCam = (p, e = S0E) => yawOf(p, e);
const POS = [[0.2, 0, -3.9], [1.2, 0, -3.9], [2.2, 0, -3.9], [-0.3, 0, -4.8], [0.6, 0, -4.8], [1.5, 0, -4.8], [2.4, 0, -4.8], [3.3, 0, -4.8], [0.15, .45, -5.7], [1.05, .45, -5.7], [1.95, .45, -5.7], [2.85, .45, -5.7]];
const COPC = [3.2, 0, -3.9], CG = [1.5, 0, -4.8];
const posOf = (k, cmp = 0) => { const p = POS[k]; return [lerp(p[0], CG[0] + (p[0] - CG[0]) * .42, cmp), lerp(p[1], p[1] * .5, cmp), lerp(p[2], CG[2] + (p[2] - CG[2]) * .45, cmp)]; };
// ---------- poses ----------
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const proud = h => pose_(h, { sL: [.1, 0, .9], eL: [-1.6, 0, 0], sR: [.1, 0, -.9], eR: [-1.6, 0, 0] });
const point = (h, t) => { pose_(h, { sR: [-1.6, 0, -.1], eR: [0, 0, 0], sL: [-.3 + Math.sin(t * 20) * .3, 0, .9], eL: [-1.2, 0, 0] }); h.wob = .35; };
const belt = (h, t) => { pose_(h, { sL: [-.6 + Math.sin(t * 9) * .2, 0, 1.5], sR: [-.6 - Math.sin(t * 9) * .2, 0, -1.5], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); h.body.r = [-.25, 0, Math.sin(t * 6) * .08]; h.head.r = [-.35, 0, 0]; h.wob = .4; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
// a caroler singing (sync = 1: all in harmony)
const sing = (m, k, t, amp = 1, sync = 0) => { const ph_ = sync ? t * 4 : t * (3.4 + hsh(k, 1) * 1.6) + k * 1.7; pose_(m, { sL: [-1.15, 0, .25], eL: [-.9, 0, 0], sR: [-1.15, 0, -.25], eR: [-.9, 0, 0] }); m.body.r = [-.05, 0, Math.sin(ph_) * .1 * amp]; m.head.r = [-.15, 0, Math.sin(ph_ + .5) * .15 * amp]; m.body.p = [0, Math.abs(Math.sin(ph_)) * .06 * amp, 0];
  setFace(m, (sync ? Math.sin(t * 8) : Math.sin(t * 7 + k * 2)) > -.2 ? 'scream' : 'talk'); late.push(() => { const b = BOOK[k]; b.visible = true; b.p = A3(lerp3(wp(m.armL.end), wp(m.armR.end), .5), [0, .05, 0]); b.r = [-.5, m.root.r[1], 0]; }); };
const carYaw = p => yawCam(p) - .55;
// ---------- timing ----------
const T_OPEN = WD.door0 - .25, T_LOUD = WD.louder - .05, T_ZIN = P[4] + .1, T_ZIN1 = WD.choir4 + .3, T_MEG = WD.megaphone - .05;
const T_BLAST = P[6] + .1, T_EXP = WD.exploded, T_ARR = WD.stop7 - .15, T_JOIN = P[8] + .2, T_BIRD = P[9] + .2;
const T_ZIP0 = WD.arrested - .1, T_ZIP1 = WD.choir10 + .3, T_NEXT = P[12] + .05, T_BACK = WD.next + .2, T_SW = NEND - .05;
const nightF = t => { const i = ph(t); if (i === 11) return clamp((t - P[11]) / .4); if (i === 12) return 1 - clamp((t - P[12] - .3) / .6); return 0; };
// ---------- loop intro: three carolers sing at his closed door; he opens it ----------
function trio(t, amp = 1) { for (let k = 0; k < 3; k++) { const m = CAR[k]; m.root.visible = true; const p = POS[k]; m.root.p = p.slice(); m.root.r = [0, carYaw(p), 0]; sing(m, k, t, amp); } }
function intro(t) { const h = hero; trio(t); setDoor(HDR, clamp((t - T_OPEN) / .3)); h.root.visible = t > T_OPEN + .05; h.root.p = HDP.slice(); h.root.r = [0, yawCam(HDP) + .45, 0]; pose_(h, { sR: [-1.3, 0, -.4], eR: [-1.2, 0, 0], sL: [.1, 0, .5] }); return 'squint'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; MEG.visible = false; MUG.visible = false; BIRD.visible = false; RIS.visible = false;
  RING.forEach(r => r.forEach(q => q.visible = false)); TAPE.forEach(r => r.forEach(q => q.visible = false)); BOOK.forEach(b => b.visible = false); SHARD.forEach(s => s.visible = false); SHAT.forEach((s, k) => { s.visible = true; s.p = SHY[k].slice(); s.r = [0, 0, 0]; });
  setDoor(HDR, 0); nWin(false); TBR.visible = true; FOAM.visible = true; }
const SHY = SHAT.map(s => s.p.slice());
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
// the full choir standing in place (n = how many)
function choir(t, n, amp = 1, sync = 0, lean = 0) { if (n > 3) RIS.visible = true; for (let k = 0; k < n; k++) { const m = CAR[k]; m.root.visible = true; const p = POS[k]; m.root.p = p.slice(); m.root.r = [0, carYaw(p), 0]; sing(m, k, t, amp, sync); if (lean) { m.body.r = [-lean * (.8 + .4 * hsh(k, 4)), 0, Math.sin(t * 30 + k) * .1 * lean]; setFace(m, 'scream'); m.wob = .5; } } }
const hatFly = (k, t, t0) => { const d = t - t0; if (d < 0) return; const s = SHAT[k]; if (d > 1.2) { s.visible = false; return; } s.p = A3(SHY[k], [0, d * 2.2, -d * 3.0]); s.r = [-d * 8, d * 3, 0]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  // L1: that's disturbing the FUCKING peace: points, then rage hops in the doorway
  if (i === 1) { trio(t); setDoor(HDR, 1); h.root.p = HDP.slice(); h.root.r = [0, yawCam(HDP) + .45, 0]; if (t < WD.fucking1 - .1) { point(h, t); face = Math.sin(t * 15) > 0 ? 'talksq' : 'squint'; } else { h.root.p = A3(HDP, [0, Math.abs(Math.sin(t * 12)) * .5, 0]); rage(h, t); face = Math.sin(t * 24) > 0 ? 'scream' : 'squint'; } }
  // L2/L3: he sings back; LOUDER: their hats blow off, they lean back
  if (i === 2 || i === 3) { setDoor(HDR, 1); const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .55, 0]; belt(h, t); face = Math.sin(t * 9) > -.3 ? 'scream' : 'talk';
    if (i === 2) trio(t, .5); else { const l = clamp((t - T_LOUD) / .2); trio(t, .3); for (let k = 0; k < 3; k++) { const m = CAR[k]; m.body.r = [-.6 * l, 0, Math.sin(t * 30 + k) * .12 * l]; setFace(m, 'wide'); m.wob = .5; hatFly(k, t, T_LOUD + k * .06); }
      h.root.p = A3(hp, [0, Math.abs(Math.sin(t * 14)) * .15 * l, 0]); pose_(h, { sL: [-1.4, 0, 1.6], sR: [-1.4, 0, -1.6] }); late.push(() => rings(t, T_LOUD, wp(h.head, [0, .5, .3]), sub(POS[1], hp), 4.2, 3, 1.8)); } }
  // L4: they brought a bigger choir: nine more zip in onto the riser and rows
  if (i === 4) { setDoor(HDR, 1); const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .4, 0]; pose_(h, { sL: [-.3, 0, .7], sR: [-.3, 0, -.7] }); face = 'wide'; RIS.visible = true;
    for (let k = 0; k < 3; k++) { SHAT[k].visible = false; }
    choir(t, 3); for (let k = 3; k < 12; k++) { const t0 = T_ZIN + (k - 3) * (T_ZIN1 - T_ZIN) / 9, m = CAR[k]; if (t < t0) continue; const u = (t - t0) / .4; const p = POS[k]; if (u < 1) { m.root.visible = true; const q = zipTo(m, [p[0] + 14, 0, -2.0], p, u, 100); m.root.p[1] = p[1] * clamp(u * 2 - 1); zipFx(t, q, [-1, 0, -.2]); setFace(m, 'grin'); } else { m.root.visible = true; m.root.p = p.slice(); m.root.r = [0, carYaw(p), 0]; sing(m, k, t); } } }
  // L5: he brought a FUCKING megaphone (pops into his hand)
  if (i === 5) { setDoor(HDR, 1); choir(t, 12); for (let k = 0; k < 3; k++) SHAT[k].visible = false; const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .45, 0];
    if (t < T_MEG) { pose_(h, { sL: [-.3, 0, .7], sR: [-.3, 0, -.7] }); face = 'squint'; if (t > WD.fucking2 - .1) { rage(h, t); face = 'scream'; } }
    else { const u = eback(clamp((t - T_MEG) / .3)); pose_(h, { sR: [-1.5, 0, -.05], eR: [-.1, 0, 0], sL: [-.2, 0, .6] }); face = 'grin'; late.push(() => { MEG.visible = true; const hp2 = wp(h.armR.end, [0, -.1, 0]); const fw = norm(sub(POS[5], hp)); MEG.p = A3(hp2, [fw[0] * .05, .05, fw[2] * .05]); MEG.r = [0, yawOf(hp, POS[5]), 0]; MEG.s = [u * 1.2, u * 1.2, u * 1.2]; }); } }
  // L6: BLAST: the choir bends back, hats fly; the neighbor's window explodes, neighbor flies out
  if (i === 6) { setDoor(HDR, 1); const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .45, 0]; pose_(h, { sR: [-1.5, 0, -.05], eR: [-.1, 0, 0], sL: [-1.4, 0, 1.4] }); h.body.r = [-.2, 0, Math.sin(t * 40) * .05]; face = 'scream';
    const l = clamp((t - T_BLAST) / .25); choir(t, 12, .3, 0, l * .7); for (let k = 3; k < 12; k++) hatFly(k, t, T_BLAST + .1 + k * .04); for (let k = 0; k < 3; k++) SHAT[k].visible = false;
    late.push(() => { MEG.visible = true; const hp2 = wp(h.armR.end, [0, -.1, 0]); MEG.p = A3(hp2, [0, .05, 0]); MEG.r = [0, yawOf(hp, POS[5]), 0]; MEG.s = [1.2, 1.2, 1.2]; const mo = wp(MEG, [0, 0, .9]); rings(t, T_BLAST, mo, sub([9.6, 2.3, -6.9], mo), 11.5, 4, 1.1); });
    nWin(t > T_EXP); shards(t, T_EXP); NB.root.visible = true; const d = t - T_EXP;
    if (d < 0) { NB.root.p = [9.6, .85, -7.6]; NB.root.r = [0, 0, 0]; NB.body.r = [.6, 0, 0]; pose_(NB, { sR: [-1.9 + Math.sin(t * 30) * .15, 0, .25], eR: [-1.6, Math.sin(t * 30) * .4, 0] }); setFace(NB, 'closed'); NB.root.visible = false; }
    else { const u = clamp(d / .9); NB.root.p = arc([9.6, 1.6, -7.2], [10.6, 0, -2.6], u, 1.8); NB.root.r = [Math.PI / 2 * Math.min(1, u * 1.4) + u * 2, .3, 0]; pose_(NB, { sL: [-2.8, 0, .6], sR: [-2.8, 0, -.6] }); NB.wob = .6; setFace(NB, 'scream'); } }
  // L7: the cop sprints in and stops between them: TWEET, hands up
  if (i >= 7 && i <= 10) { setDoor(HDR, 1); nWin(true); for (let k = 0; k < 12; k++) SHAT[k].visible = false; }
  if (i === 7) { choir(t, 12, 1); const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .45, 0]; pose_(h, { sR: [-1.5, 0, -.05], eR: [-.1, 0, 0], sL: [-.2, 0, .6] }); face = 'squint'; late.push(() => { MEG.visible = true; MEG.p = wp(h.armR.end, [0, -.05, 0]); MEG.r = [0, yawOf(hp, POS[5]), 0]; MEG.s = [1.2, 1.2, 1.2]; });
    cop.root.visible = true; const A = [-16, 0, .3], G1 = [-1.4, 0, .3], C = [-0.4, 0, -4.1]; const ta = P[7] + (T_ARR - P[7]) * .65;
    if (t < ta) { const u = clamp((t - P[7]) / (ta - P[7])); const p = zipTo(cop, A, G1, u, 90); zipFx(t, p, [1, 0, 0]); setFace(cop, 'squint'); }
    else if (t < T_ARR) { const u = clamp((t - ta) / (T_ARR - ta)); cop.root.p = arc(G1, C, u, 1.2); cop.root.r = [0, yawOf(G1, C), 0]; pose_(cop, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); setFace(cop, 'grin'); }
    else { cop.root.p = C; cop.root.r = [0, yawCam(C), 0]; pose_(cop, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1], eL: [-.2, 0, 0], eR: [-.2, 0, 0] }); setFace(cop, Math.sin(t * 18) > 0 ? 'scream' : 'squint'); cop.body.p = [0, Math.abs(Math.sin(t * 10)) * .12, 0]; cop.wob = .35; for (let k = 0; k < 12; k++) { CAR[k].body.r = [0, 0, 0]; setFace(CAR[k], 'wide'); } } }
  // L8/L9: the cop joins the choir and sings; in harmony (all sway in sync, a bird lands on his cap and sings too)
  if (i === 8 || i === 9) { const sync = i === 9; choir(t, 12, 1, sync); const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .45, 0]; pose_(h, { sR: [-.2, 0, -.3], sL: [-.2, 0, .3] }); face = i === 9 ? 'half' : 'squint'; late.push(() => { MEG.visible = true; MEG.p = wp(h.armR.end, [0, -.05, 0]); MEG.r = [-1.2, yawOf(hp, POS[5]), 0]; MEG.s = [1.2, 1.2, 1.2]; });
    cop.root.visible = true; const C = [-0.4, 0, -4.1]; const u = clamp((t - P[8]) / .5); cop.root.p = lerp3(C, COPC, i === 8 ? eio(u) : 1); if (i === 8 && u < 1) { cop.root.r = [0, yawOf(C, COPC), 0]; walkPose(cop, t, 12, .8); setFace(cop, 'grin'); } else { cop.root.r = [0, carYaw(COPC), 0]; sing(cop, 12, t, 1.2, sync); setFace(cop, Math.sin(t * 8) > -.2 ? 'scream' : 'closed'); }
    if (i === 9) { const bu = clamp((t - T_BIRD) / .5); late.push(() => { BIRD.visible = true; const top = wp(cop.head, [0, cop.capY + .18, 0]); BIRD.p = bu < 1 ? arc([6, 5, -2], top, eio(bu), 1) : A3(top, [0, Math.abs(Math.sin(t * 8)) * .06, 0]); BIRD.r = [0, carYaw(COPC), 0]; }); } }
  // L10: he zips around the whole FUCKING choir wrapping them in police tape (CRIME #3)
  if (i === 10) { const cmp = eio(clamp((t - T_ZIP0) / .6)); RIS.visible = cmp < .5; for (let k = 0; k < 12; k++) { const m = CAR[k]; m.root.visible = true; const p = posOf(k, cmp); m.root.p = p; m.root.r = [0, carYaw(POS[k]), 0]; if (t < T_ZIP0) sing(m, k, t, 1, 1); else { setFace(m, 'scream'); pose_(m, { sL: [-.1, 0, .15], sR: [-.1, 0, -.15] }); m.body.r = [0, 0, Math.sin(t * 20 + k) * .08]; m.wob = .3; } }
    cop.root.visible = true; cop.root.p = lerp3(COPC, A3(CG, [(COPC[0] - CG[0]) * .42, 0, (COPC[2] - CG[2]) * .45]), cmp); cop.root.r = [0, carYaw(COPC), 0]; if (t < T_ZIP0) { sing(cop, 12, t, 1.2, 1); } else { setFace(cop, 'scream'); pose_(cop, { sL: [-.1, 0, .15], sR: [-.1, 0, -.15] }); }
    const zu = (t - T_ZIP0) / (T_ZIP1 - T_ZIP0); const RX = 2.1, RZ = 1.5;
    if (zu < 0) { const hp = [-1.2, 0, -5.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .45, 0]; pose_(h, { sR: [-.2, 0, -.3], sL: [-.2, 0, .3] }); face = 'half'; }
    else if (zu < 1) { const a = zu * 6.283 * 3.2 + Math.PI; const p = [CG[0] + Math.cos(a) * (RX + .5), 0, CG[2] + Math.sin(a) * (RZ + .5)]; h.root.p = p; h.root.r = [0, Math.atan2(-Math.sin(a), Math.cos(a)) + Math.PI, 0]; wheelRun(h, t, 90, .7); face = 'squint'; zipFx(t, p, [-Math.sin(a), 0, Math.cos(a)]); }
    else { const hp = [CG[0] - RX - .8, 0, CG[2] + 1.6]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .3, 0]; proud(h); face = 'grin'; }
    for (let r = 0; r < 4; r++) { const f = clamp(zu * 3.2 - r * .75); if (f > 0) tapeRing(r, CG, .7 + r * .45, RX, RZ, f); } }
  // L11: silent night: the wrapped choir hums silently; he sits on his step with cocoa
  if (i === 11) { setDoor(HDR, 1); nWin(true); for (let k = 0; k < 12; k++) { SHAT[k].visible = false; const m = CAR[k]; m.root.visible = true; m.root.p = posOf(k, 1); m.root.r = [0, carYaw(POS[k]), 0]; pose_(m, { sL: [-.1, 0, .15], sR: [-.1, 0, -.15] }); setFace(m, Math.sin(t * 2 + k) > .6 ? 'closed' : 'worry'); m.body.r = [0, 0, Math.sin(t * 2 + k) * .03]; }
    cop.root.visible = true; cop.root.p = A3(CG, [(COPC[0] - CG[0]) * .42, 0, (COPC[2] - CG[2]) * .45]); cop.root.r = [0, carYaw(COPC), 0]; setFace(cop, 'worry'); pose_(cop, { sL: [-.1, 0, .15], sR: [-.1, 0, -.15] });
    for (let r = 0; r < 4; r++) tapeRing(r, CG, .7 + r * .45, 2.1, 1.5, 1);
    const hp = [-1.5, 0, -6.0]; h.root.p = hp; h.root.r = [0, yawCam(hp) + .2, 0]; sitPose(h); h.body.p = [0, -.43 + .18, 0]; MUG.visible = true; pose_(h, { sR: [-1.2 + (Math.sin(t * 2) > .3 ? -.4 : 0), 0, -.2], eR: [-1.5, 0, 0], sL: [-.5, 0, .3], eL: [-1.2, 0, 0] }); face = Math.sin(t * 2) > .3 ? 'closed' : 'grin'; }
  // L12: the next night: door shut, three carolers zip back in and start singing (-> intro)
  if (i === 12) { if (t >= T_SW) face = intro(t - T_END);
    else { h.root.visible = false; setDoor(HDR, 0); for (let k = 0; k < 3; k++) { const m = CAR[k]; const t0 = T_BACK + k * .2; const p = POS[k]; if (t < t0) continue; const u = (t - t0) / .4; m.root.visible = true; if (u < 1) { const q = zipTo(m, [p[0] - 14, 0, -2.4], p, u, 100); zipFx(t, q, [1, 0, -.1]); setFace(m, 'grin'); } else { m.root.p = p.slice(); m.root.r = [0, carYaw(p), 0]; sing(m, k, t); } } } }
  setFace(h, face); }
