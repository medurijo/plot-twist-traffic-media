// ===================== EP41 scene: THE DOORBELL CAMERA =====================
const HAT0 = hero.hat.p.slice();
for (const [k, v] of Object.entries({ grin: { m: 'grin' }, scream: { e: 'wide', m: 'open' }, dizzy: { e: 'closed', m: 'o' }, wideup: { e: 'wide', m: 'o', ly: -1.3 }, worry: { brow: -1.2, m: 'frown', lx: .4 } })) faceTex('cop2_' + k, LAY.cop2, v);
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
HN.children.forEach(c => { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; });
function mkDoor(hx) { const hn = scene.children.find(n => n.p && Math.abs(n.p[0] - hx) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3); hn.children[2].visible = false;
  scene.add(B('#141218', [hx - 1.5, 1.05, -6.985], [1.06, 2.06, .02], { out: 0 })); const pv = new Node(null, null, [hx - 2.05, 0, -6.96]); pv.add(B('#6b4a36', [.55, 1.05, 0], [1.1, 2.1, .06], { out: .01 })); pv.add(B('#f0c44a', [.92, 1.0, .05], [.08, .08, .06], { out: 0 })); scene.add(pv);
  const wr = new Node(null, null, [.55, 1.62, .05]); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; wr.add(B(k % 3 ? '#2f7a3a' : '#3f9a48', [Math.cos(a) * .2, Math.sin(a) * .2, 0], [.13, .13, .07], { out: 0 })); } wr.add(B('#d8302c', [0, -.22, .03], [.12, .1, .05], { out: 0 })); pv.add(wr);
  return { pv }; }
const HDR = mkDoor(0);
// ---------- the doorbell camera ----------
const DCP = [-0.62, 1.45, -6.93];
const mkCam = () => { const n = new Node(null, null, DCP.slice()); n.add(B('#2a2c34', [0, 0, .07], [.34, .46, .14], { out: .012, spec: .4 })); n.add(cyl('#0c0c10', [0, .08, .15], [.11, .03, .11], { spec: 1, out: .006 }, [Math.PI / 2, 0, 0]));
  n.add(cyl('#3a3c48', [0, .08, .145], [.135, .02, .135], { spec: .6, out: 0 }, [Math.PI / 2, 0, 0])); const led = new Node('cyl', { c: [.4, .75, 1], em: 1, out: 0, noShadow: 1 }, [0, -.13, .145], [.07, .02, .07], [Math.PI / 2, 0, 0]); n.add(led); n.led = led; n.add(B('#f4f1e8', [0, -.13, .15], [.04, .04, .01], { out: 0 })); scene.add(n); return n; };
const DCAM = mkCam(); const POVE = A3(DCP, [0, .08, .3]);
const setLed = (t, rec) => { DCAM.led.mat.c = rec ? [1, .2, .15] : [.4, .75, 1]; DCAM.led.mat.em = rec ? (Math.sin(t * 16) > 0 ? 1 : .3) : .8 + .2 * Math.sin(t * 3); };
const PCS = []; for (let k = 0; k < 10; k++) { const n = B(k % 3 ? '#2a2c34' : '#0c0c10', [0, 0, 0], [.1 + hsh(k, 1) * .1, .08 + hsh(k, 2) * .1, .05], { out: .006 }); n.visible = false; scene.add(n); PCS.push(n); }
const shatter = (t, t0) => { const d = t - t0; if (d < 0) return; for (let k = 0; k < PCS.length; k++) { const q = PCS[k]; const a = hsh(k, 3) * 3.1 - 1.55; const v = 2 + hsh(k, 4) * 3; q.visible = true; const y = DCP[1] + d * (2 + hsh(k, 5) * 3) - d * d * 9.8 * .5; q.p = [DCP[0] + Math.sin(a) * v * Math.min(d, .5) * 1.2, Math.max(.04, y), DCP[2] + .2 + Math.cos(a) * Math.abs(v) * Math.min(d, .55)]; q.r = [d * 9 * (y > .05), d * 7 * (y > .05), 0]; } };
const BOX = new Node(null, null, [0, 0, 0]); BOX.add(B('#b08a5a', [0, .3, 0], [.8, .6, .6], { out: .012 })); BOX.add(B('#d8c08a', [0, .3, .31], [.14, .6, .01], { out: 0 })); BOX.add(B('#d8c08a', [0, .61, 0], [.8, .01, .14], { out: 0 })); scene.add(BOX);
// ---------- cuffs ----------
function mkCuff() { const o = { a: new Node('cyl', { c: hex('#b9bcc4'), out: .006, spec: .9, rim: .4 }, [0, 0, 0], [.16, .03, .16]), b: new Node('cyl', { c: hex('#b9bcc4'), out: .006, spec: .9, rim: .4 }, [0, 0, 0], [.16, .03, .16]), ch: B('#8a8e96', [0, 0, 0], [.03, .03, .2], { out: 0, spec: .9 }) }; scene.add(o.a, o.b, o.ch); return o; }
const CF = [0, 1, 2, 3, 4, 5, 6].map(mkCuff);
function setCuff(c, a, b) { c.a.visible = c.b.visible = c.ch.visible = true; c.a.p = a; c.b.p = b; const m = lerp3(a, b, .5), d = sub(b, a), l = Math.hypot(d[0], d[1], d[2]); c.ch.p = m; c.ch.s = [.03, .03, Math.max(.05, l)]; c.ch.r = [-Math.asin(clamp(d[1] / Math.max(l, 1e-4), -1, 1)), Math.atan2(d[0], d[2]), 0]; }
const hnd = (m, s) => wp(s < 0 ? m.armL.end : m.armR.end, [0, -.06, 0]);
const cuffedFront = m => pose_(m, { sL: [-.75, 0, -.42], sR: [-.75, 0, .42], eL: [-.7, 0, 0], eR: [-.7, 0, 0] });
const cuffMe = (c, m) => late.push(() => setCuff(c, hnd(m, -1), hnd(m, 1)));
// ---------- people ----------
const cop2 = man({ id: 'cop2', shape: 'wide', neck: .28, seed: 4, skin: SK.hero, shirt: '#3d5a80', pants: '#2b3a55', shoe: '#1d1d22', cap: '#2b3a55', badge: 1 }); scene.add(cop2.root);
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#e8b48f', pants: '#f4f1e8', shoe: '#e8b48f', hair: '#6b4a36' }); scene.add(NB.root);
const TWL = B('#f4f1e8', [0, .98, 0], [.66, .5, .44], { c2: hex('#9ad0e8'), pat: 5, ps: 6, out: .015 }); NB.body.add(TWL);
const MM = man({ id: 'pilot', shape: 'disc', seed: 3, skin: '#f0cdb4', shirt: '#3a5a9a', stripe: '#ffd23a', pants: '#2a3a5a', shoe: '#1b1b20', cap: '#3a5a9a' }); scene.add(MM.root);
const PEOPLE = [hero, cop, cop2, NB, MM];
// ---------- places ----------
const H0 = [-0.15, 0, -4.3]; const S0E = [3.6, 3.4, 1.8]; const yawCam = (p, e = S0E) => yawOf(p, e);
const HP = [0.25, 0, -5.75], CP1 = [-2.35, 0, -5.65], CP2 = [-3.6, 0, -4.9];
const IN_PATH = [[16, 0, 0.3], [-1.4, 0, 0.2], [-1.45, 0, -3.2]];
// ---------- poses ----------
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const viewPhone = m => { pose_(m, { sR: [-1.25, 0, -.25], eR: [-1.2, 0, 0] }); m.phone.visible = true; m.head.r = [.35, 0, 0]; };
const salute = m => pose_(m, { sR: [-2.2, 0, -1.0], eR: [-2.3, 0, 0] });
const creep = (m, t, sp = 5) => { walkPose(m, t, sp, .7); m.body.p = [0, -.35, 0]; m.body.r = [.3, 0, 0]; m.lL.k = m.lR.k = .9; pose_(m, { sL: [-1.1, 0, .5], sR: [-1.1, 0, -.5], eL: [-1.5, 0, 0], eR: [-1.5, 0, 0] }); m.head.r = [-.45, Math.sin(t * 4) * .6, 0]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const zipPath = (m, pts, u, sp = 80) => { const n = pts.length - 1; const s = clamp(u) * n; const k = Math.min(n - 1, Math.floor(s)); const p = zipTo(m, pts[k], pts[k + 1], s - k, sp); return [p, sub(pts[k + 1], pts[k])]; };
const walkPath = (m, pts, u, t, sp = 9) => { const n = pts.length - 1; const s = clamp(u) * n; const k = Math.min(n - 1, Math.floor(s)); m.root.p = lerp3(pts[k], pts[k + 1], s - k); m.root.r = [0, yawOf(pts[k], pts[k + 1]), 0]; walkPose(m, t, sp, .9); return m.root.p; };
const arrive = (m, t, t0, dur, dest) => { const u = (t - t0) / dur; m.root.visible = true; if (u < 1) { const [p, d] = zipPath(m, [...IN_PATH, dest], u, 110); zipFx(t, p, d); return false; } m.root.p = dest.slice(); return true; };
const face2 = (m, f) => setFace(m, m === cop2 && !['neutral', 'wide', 'squint', 'talk', 'talksq', 'closed'].includes(f) ? f : f);
// ring of everybody, cuffed hand to hand
const RC = [1.7, 0, -3.9], RING = [hero, cop, cop2, NB, MM];
function ring(t, spin, rad = 1.25, keep = 5) { const n = RING.length; for (let k = 0; k < keep; k++) { const m = RING[k]; m.root.visible = true; const a = spin + k / n * 6.283; m.root.p = [RC[0] + Math.sin(a) * rad, Math.abs(Math.sin(t * 9 + k)) * .12, RC[2] + Math.cos(a) * rad]; m.root.r = [0, a, 0];
    pose_(m, { sL: [-.15, 0, 1.25], sR: [-.15, 0, -1.25], eL: [-.15, 0, 0], eR: [-.15, 0, 0] }); m.wob = .5; m.lL.r = [Math.sin(t * 14 + k) * .4, 0, -.15]; m.lR.r = [-Math.sin(t * 14 + k) * .4, 0, .15]; }
  late.push(() => { for (let k = 0; k < n; k++) setCuff(CF[k], hnd(RING[k], 1), hnd(RING[(k + 1) % n], -1)); }); }
// ---------- timing ----------
const T_PEEK = WD.fucking1 - .35, T_CALL = WD.called2 - .2;
const T_CIN = WD.cop3 - .2, T_CSTOP = WD.there + .2, T_LOOK = WD.looked - .05, T_CUFF1 = WD.arrested6 + .1;
const T_REC1 = WD.caught7 - .3, T_CALL2 = WD.called8 - .2, T_C2IN = WD.second9 - .15, T_C2STOP = WD.zipped + .35, T_CUFF2 = WD.cuffed;
const T_CHAOS = P[11] + .05, T_RING = WD.arrested11 + .1, T_SNAP = P[12] + .1, T_BONK = WD.smashed + .15, T_STOMP = WD.fucking3 - .05;
const T_DROP = WD.bought - .25, T_NEW = WD.better, T_SW = NEND - .05;
// ---------- loop intro: on the path, watching the doorbell cam on his phone ----------
function intro(t) { const h = hero; h.root.p = H0.slice(); h.root.r = [0, yawCam(H0) - .25, 0]; viewPhone(h); const lk = clamp((t - WD.suspicious) / .25); h.head.r = [.35 * (1 - lk), 0, 0]; h.body.p = [0, Math.abs(Math.sin(t * 2.2)) * .03, 0]; return t > WD.suspicious ? 'wide' : 'neutral'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; m.phone.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); DON.visible = true; pcar.root.visible = false; CF.forEach(c => { c.a.visible = c.b.visible = c.ch.visible = false; }); PCS.forEach(p => p.visible = false); BOX.visible = false; DCAM.visible = true; DCAM.s = [1, 1, 1]; setLed(0, 0); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const watch = (h, p) => { const y = yawOf(h.root.p, p) - h.root.r[1]; h.head.r = [h.head.r[0], clamp(y, -1.1, 1.1), 0]; };
const copAt = (m, p, t, f = 'neutral') => { m.root.visible = true; m.root.p = p.slice(); m.root.r = [0, yawCam(p) + (p[0] < -1 ? .35 : -.35), 0]; setFace(m, m === cop2 && ['grin', 'scream', 'dizzy', 'worry', 'wideup'].includes(f) ? f : f); };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; setLed(t, 0);
  if (i === 0) face = intro(t);
  // L1: he creeps onto his own porch to catch the creep; pops up right in front of the lens
  if (i === 1) { setLed(t, 1); const A = [-1.4, 0, -1.0], B_ = [-0.9, 0, -4.9], C = [-0.62, 0, -5.25];
    if (t < T_PEEK) { const u = clamp((t - P[1]) / (T_PEEK - P[1])); h.root.p = lerp3(A, B_, u); h.root.r = [0, yawOf(A, B_) + Math.sin(t * 3) * .4, 0]; creep(h, t); face = 'squint'; }
    else { const u = eout(clamp((t - T_PEEK) / .25)); h.root.p = lerp3(B_, C, u); h.root.r = [0, Math.PI, 0]; h.body.p = [0, -.85 * u, 0]; h.body.r = [.1, 0, 0]; pose_(h, { sL: [-1.6, 0, .3], sR: [-1.6, 0, -.3], eL: [-1.2, 0, 0], eR: [-1.2, 0, 0] }); h.lL.k = h.lR.k = 1.2; face = t > WD.porch ? 'squint' : 'wide'; h.head.r = [-.1, Math.sin(t * 3) * .15, 0]; } }
  // L2: whisper-calls the cops from the porch
  if (i === 2) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; phonePose(h); h.body.r = [.15, 0, 0]; h.head.r = [0, Math.sin(t * 4) * .5, 0]; face = Math.sin(t * 13) > 0 ? 'talksq' : 'squint'; }
  // L3: the cop is there in one second (zip, skid, salute)
  if (i === 3) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; phonePose(h); face = 'wide';
    if (t > T_CIN) { const ok = arrive(cop, t, T_CIN, T_CSTOP - T_CIN, CP1); setFace(cop, 'squint'); watch(h, cop.root.p); if (ok) { copAt(cop, CP1, t, 'grin'); salute(cop); DON.visible = false; burst(T_CSTOP, t, [CP1[0], .2, CP1[2]], [.8, .76, .7], 0, 10, .8, .8); } } }
  // L4: the cop watches the video on his phone
  if (i === 4) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, CP1) + .9, 0]; pose_(h, { sR: [-1.4, 0, .5], eR: [-.4, 0, 0] }); h.phone.visible = true; face = 'neutral';
    copAt(cop, CP1, t); cop.root.r = [0, yawOf(CP1, HP) - .5, 0]; cop.body.r = [.25, 0, 0]; cop.head.r = [.3, .3, 0]; setFace(cop, 'squint'); pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0] }); }
  // L5: he looks at him (double take); hero sweats with a nervous grin
  if (i === 5) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, CP1) + .9, 0]; pose_(h, { sR: [-1.4, 0, .5], eR: [-.4, 0, 0] }); h.phone.visible = true; face = t > T_LOOK + .2 ? 'grin' : 'neutral';
    copAt(cop, CP1, t); cop.root.r = [0, yawOf(CP1, HP) - .5, 0]; pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0] }); const d = t - T_LOOK; const ph_ = d < 0 ? 0 : d < .35 ? 1 : d < .6 ? 0 : 1;
    cop.head.r = ph_ ? [0, .5, 0] : [.3, .3, 0]; cop.body.r = ph_ ? [0, 0, 0] : [.25, 0, 0]; setFace(cop, ph_ ? (d > .6 ? 'squint' : 'wide') : 'squint'); if (d > .6) h.body.p = [0, Math.sin(t * 40) * .02, 0]; }
  // L6: and arrests him (CRIME #1)
  if (i === 6) { const u = clamp((t - P[6]) / (T_CUFF1 - P[6])); h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; face = t > T_CUFF1 ? 'worry' : 'wide';
    if (t > T_CUFF1 - .15) { cuffedFront(h); cuffMe(CF[0], h); } else pose_(h, { sL: [-1.5, 0, -.1], sR: [-1.5, 0, .1] });
    const CQ = [HP[0] - .95, 0, HP[2] + .35]; copAt(cop, lerp3(CP1, CQ, eio(u)), t, 'squint'); cop.root.r = [0, yawOf(CQ, HP), 0]; if (u < 1) walkPose(cop, t, 14, .8); pose_(cop, { sL: [-1.4, 0, .1], sR: [-1.4, 0, -.1] }); if (t > T_CUFF1) { cop.root.r = [0, yawCam(CQ) - .2, 0]; resetPose(cop); cop.root.p = CQ.slice(); cop.root.r = [0, yawCam(CQ) - .3, 0]; setFace(cop, 'grin'); pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0] }); } }
  // L7: the camera catches the COP sneaking past the lens with his donut
  if (i === 7) { const rec = t < T_REC1 + .6; setLed(t, rec); h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; cuffedFront(h); cuffMe(CF[0], h); face = 'squint';
    const A = [-2.6, 0, -4.3], B_ = [0.5, 0, -4.6]; const u = clamp((t - P[7]) / (T_REC1 - P[7] + .3)); copAt(cop, lerp3(A, B_, u), t, 'squint'); cop.root.r = [0, Math.PI / 2 + Math.sin(t * 3) * .5, 0]; if (u < 1) creep(cop, t); cop.head.r = [-.2, -1.0 + Math.sin(t * 3) * .4, 0];
    if (t > T_REC1 + .6) { h.phone.visible = true; pose_(h, { sL: [-1.1, 0, -.4], sR: [-1.1, 0, .4], eL: [-1.0, 0, 0], eR: [-1.0, 0, 0] }); h.head.r = [.4, 0, 0]; face = 'wide'; resetPose(cop); copAt(cop, B_, t, 'grin'); cop.root.r = [0, yawCam(B_) + .5, 0]; pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0] }); late.push(() => setCuff(CF[0], hnd(h, -1), hnd(h, 1))); } }
  // L8: calls the cops on the cop (cuffed, screaming)
  if (i === 8) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; h.phone.visible = true; pose_(h, { sR: [-.4, 0, .85], eR: [-.4, 0, 2.2], sL: [-.4, 0, -.2], eL: [-2.0, 0, 0] }); cuffMe(CF[0], h); face = Math.sin(t * 13) > 0 ? 'talksq' : 'squint';
    if (t > WD.fucking2 - .1) { face = 'scream'; h.root.p = A3(HP, [0, Math.abs(Math.sin((t - WD.fucking2) * 10)) * .5, 0]); h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - WD.fucking2) * 6)) * .4, 0]); }
    const B_ = [-1.3, 0, -5.4]; copAt(cop, B_, t, 'wide'); cop.root.r = [0, yawOf(B_, HP) - .6, 0]; pose_(cop, { sL: [-1.3, 0, -.6], eL: [-1.4, 0, 0], sR: [-1.9, 0, .1], eR: [-1.3, 0, 0] }); if (t > WD.fucking2) setFace(cop, 'squint'); }
  // L9: a second cop zips in and cuffs the first one (CRIME #2)
  if (i === 9) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; cuffedFront(h); cuffMe(CF[0], h); face = 'grin';
    const B_ = [-1.3, 0, -5.4]; copAt(cop, B_, t, 'wide'); cop.root.r = [0, yawCam(B_) + .3, 0]; const C2 = [-2.5, 0, -4.9];
    if (t > T_C2IN) { const ok = arrive(cop2, t, T_C2IN, T_C2STOP - T_C2IN, C2); setFace(cop2, 'squint'); watch(cop, cop2.root.p); if (ok) { copAt(cop2, C2, t); cop2.root.r = [0, yawOf(C2, B_), 0]; setFace(cop2, 'squint'); burst(T_C2STOP, t, [C2[0], .2, C2[2]], [.8, .76, .7], 0, 10, .8, .8); pose_(cop2, { sL: [-1.4, 0, .1], sR: [-1.4, 0, -.1] }); } }
    if (t > T_CUFF2) { cuffedFront(cop); cuffMe(CF[1], cop); setFace(cop, 'worry'); cop2.root.r = [0, yawCam(C2) - .3, 0]; resetPose(cop2); cop2.root.p = C2.slice(); cop2.root.r = [0, yawCam(C2) - .3, 0]; setFace(cop2, 'grin'); salute(cop2); DON.visible = false; } else pose_(cop, { sR: [-1.9, 0, .1], eR: [-1.3, 0, 0] }); }
  // L10: the camera catches cop #2 peeking right into the lens
  if (i === 10) { setLed(t, 1); h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; cuffedFront(h); cuffMe(CF[0], h); face = 'squint'; const B_ = [-1.3, 0, -5.4]; copAt(cop, B_, t, 'worry'); cop.root.r = [0, yawCam(B_) + .3, 0]; cuffedFront(cop); cuffMe(CF[1], cop); DON.visible = false;
    const C2 = [-2.5, 0, -4.9], C3 = [-0.62, 0, -5.15]; const u = eio(clamp((t - P[10]) / .7)); copAt(cop2, lerp3(C2, C3, u), t); cop2.root.r = [0, u < 1 ? yawOf(C2, C3) : Math.PI, 0]; if (u < 1) walkPose(cop2, t, 10, .6); cop2.body.r = [.1 * u, 0, 0]; cop2.body.p = [0, -1.0 * u, 0]; cop2.lL.k = cop2.lR.k = 1.3 * u; setFace(cop2, u >= 1 ? 'wide' : 'squint'); if (u >= 1) { pose_(cop2, { sR: [-1.8, 0, -.2], eR: [-1.0 + Math.abs(Math.sin(t * 16)) * .4, 0, 0] }); cop2.head.r = [-.2, Math.sin(t * 5) * .2, 0]; } }
  // L11: everybody arrests everybody: zip chaos, then a ring of five cuffed hand to hand
  if (i === 11) { face = 'scream'; if (t < T_RING) { const k = (t - T_CHAOS) / (T_RING - T_CHAOS); for (let j = 0; j < RING.length; j++) { const m = RING[j]; m.root.visible = true; const a = t * 7 + j * 1.26; const p = [RC[0] + Math.sin(a) * (1.2 + hsh(j, 2) * 1.2), 0, RC[2] + Math.cos(a * 1.3) * (.8 + hsh(j, 3) * .6)]; m.root.p = p; m.root.r = [0, a + 1.57, 0]; wheelRun(m, t + j, 60, .6); if (j > 0) setFace(m, 'scream'); if (j >= 3 && k < .25) { m.root.p = lerp3(j === 3 ? [9, 0, -4.5] : [-10, 0, -4.5], p, k / .25); } }
      if (Math.floor(t * 10) % 2) burst(Math.floor(t * 5) / 5, t, A3(RC, [0, .3, 0]), [.85, .8, .72], 0, 16, 2.2, 1.4); DON.visible = false; }
    else { ring(t, (t - T_RING) * 1.2); for (const m of RING) if (m !== hero) setFace(m, m === cop2 ? 'worry' : 'worry'); setFace(cop, 'wide'); face = 'worry'; DON.visible = false; burst(T_RING, t, A3(RC, [0, .3, 0]), [.85, .8, .72], 0, 16, 1.6, 1.2); } }
  // L12: SNAP: he breaks out, headbutts the camera to pieces, stomps on them
  if (i === 12) { DON.visible = false; const sp = (T_RING - P[11]) * 0 + (P[12] - T_RING) * 1.2 + (t - P[12]) * .4; ring(t, sp, 1.25, 5); for (const m of RING) if (m !== hero) setFace(m, m === cop2 ? 'worry' : 'wide');
    const st = ((sp) % 6.283); const HS = [RC[0] + Math.sin(sp) * 1.25, 0, RC[2] + Math.cos(sp) * 1.25]; const HB = [-0.62, 0, -6.05];
    if (t > T_SNAP) { CF[0].a.visible = CF[0].b.visible = CF[0].ch.visible = false; CF[4].a.visible = false; late.push(() => { CF[0].a.visible = CF[0].b.visible = CF[0].ch.visible = false; CF[4].a.visible = CF[4].b.visible = CF[4].ch.visible = false; });
      resetPose(h); const u = clamp((t - T_SNAP) / (T_BONK - T_SNAP - .1)); h.root.p = lerp3(HS, HB, eio(u)); h.root.r = [0, Math.PI, 0]; face = 'squint'; if (u < 1) runPose(h, t, 22);
      if (t > T_BONK - .12 && t < T_BONK + .25) { h.body.r = [.75 * Math.sin(clamp((t - T_BONK + .12) / .37) * Math.PI), 0, 0]; }
      if (t > T_BONK) { DCAM.visible = false; shatter(t, T_BONK); burst(T_BONK, t, DCP, [.3, .3, .35], 0, 10, .6, 1); }
      if (t > T_STOMP) { h.root.r = [0, yawCam(HB) - .3, 0]; h.root.p = A3([-0.55, 0, -5.6], [0, Math.abs(Math.sin((t - T_STOMP) * 11)) * .55, 0]); rage(h, t); face = Math.sin(t * 20) > 0 ? 'scream' : 'squint'; h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - T_STOMP) * 6)) * .4, 0]); } } }
  // L13: a new (better) camera drops from the sky; everybody zips off still cuffed; back to his spot with the phone
  if (i === 13) { DON.visible = false; if (t >= T_SW) face = intro(t - T_END);
    else { DCAM.visible = t > T_NEW; if (t > T_NEW) DCAM.s = [1, 1, 1].map(v => v * eback(clamp((t - T_NEW) / .3))); shatter(t, t < T_NEW ? T_BONK : 1e9); if (t < T_NEW) PCS.forEach((q, k) => { q.visible = true; q.p[1] = .04; });
      const dz = clamp((t - T_DROP) / .3); if (t > T_DROP - .3 && t < T_NEW + .1) { BOX.visible = true; BOX.p = [-1.4 + .4, Math.max(0, 9 * (1 - dz)) + (t > T_DROP ? Math.abs(Math.sin((t - T_DROP) * 12)) * .3 * Math.max(0, 1 - (t - T_DROP) * 3) : 0), -5.7]; BOX.r = [0, .3, 0]; }
      if (t >= T_NEW) { burst(T_NEW, t, DCP, [1, .95, .7], 0, 10, .5, .8); }
      const go = clamp((t - P[13] - .1) / .7); if (go < 1) { for (let k = 1; k < RING.length; k++) { const m = RING[k]; m.root.visible = true; const p = lerp3(A3(RC, [Math.sin(k) * 1.2, 0, Math.cos(k) * 1.2]), [16 + k * .9, 0, -3.9 + k * .2], go); m.root.p = p; m.root.r = [0, Math.PI / 2, 0]; wheelRun(m, t + k, 80, .6); setFace(m, m === cop2 ? 'scream' : 'scream'); }
        late.push(() => { for (let k = 1; k < 4; k++) setCuff(CF[k], hnd(RING[k], 1), hnd(RING[k + 1], -1)); }); zipFx(t, RING[2].root.p, [1, 0, 0]); }
      const u = clamp((t - WD.better - .1) / Math.max(.3, T_SW - WD.better - .45)); const S = [-0.55, 0, -5.6]; h.root.p = lerp3(S, H0, eio(u)); h.root.r = [0, u < 1 ? yawOf(S, H0) * (1 - u) + (yawCam(H0) - .25) * u : yawCam(H0) - .25, 0]; if (u > 0 && u < 1) walkPose(h, t, 9, .7 * (1 - u)); face = t > T_NEW ? 'grin' : 'wide'; if (u >= .6) viewPhone(h);
      if (t < WD.better) { h.root.r = [0, yawCam(S) - .4, 0]; h.head.r = [-.6, 0, 0]; face = 'wideup'; } } }
  setFace(h, face); }
