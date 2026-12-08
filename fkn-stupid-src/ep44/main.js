// =====================================================================
//  EP24 "THE BIRD POOP"
// =====================================================================
const pose_ = (m, o) => { for (const k in o) m[k].r = o[k]; };
const A3 = (b, d) => [b[0] + d[0], b[1] + d[1], b[2] + d[2]];
const yawOf = (a, b) => Math.atan2(b[0] - a[0], b[2] - a[2]);
let late = [];
function pathTo(target) { const st = []; const dfs = n => { st.push(n); if (n === target) return true; for (const c of n.children) if (dfs(c)) return true; st.pop(); return false; }; dfs(scene); return st; }
function wp(target, off = [0, 0, 0]) { const ch = target._path || (target._path = pathTo(target)); let m = M4.ident(); for (const n of ch) m = M4.mul(m, M4.trs(n.p, n.r, n.s)); return [m[0] * off[0] + m[4] * off[1] + m[8] * off[2] + m[12], m[1] * off[0] + m[5] * off[1] + m[9] * off[2] + m[13], m[2] * off[0] + m[6] * off[1] + m[10] * off[2] + m[14]]; }
function argue(m, t, amt = 1, seed = 0) { const a = t * 17 + seed; m.sL.r = [-1.6 + Math.sin(a) * 1.2 * amt, 0, .4 + Math.sin(a * 1.3) * .6 * amt]; m.sR.r = [-1.6 + Math.sin(a + 2) * 1.2 * amt, 0, -.4 - Math.sin(a * 1.7) * .6 * amt]; m.eL.r = [-1.2 + Math.sin(a * 2.1) * .8, 0, 0]; m.eR.r = [-1.2 + Math.sin(a * 1.9 + 1) * .8, 0, 0];
  m.body.p = [0, Math.abs(Math.sin(a * .9)) * .18 * amt, 0]; m.body.r = [Math.sin(a * .7) * .2 * amt, Math.sin(a * .5) * .3 * amt, Math.sin(a * 1.1) * .12 * amt]; m.head.r = [Math.sin(a * 2.3) * .25, Math.sin(a * 1.6) * .35, 0]; m.wob = .3; }
const runPose = (h, t, sp = 26) => { walkPose(h, t, sp, 1.1); h.body.p = [0, Math.abs(Math.sin(t * sp)) * .14, 0]; h.body.r = [.25, 0, 0]; };
lamp.p = [-4.6, 0, 1.4]; scene.children.forEach(n => { if (n.p && n.p[0] > 5.2 && n.p[0] < 8.7 && n.p[2] > -2.3 && n.p[2] < -1.5) n.p = [n.p[0] + 5.2, n.p[1], n.p[2]]; });
scene.children.forEach(n => { if (!n.p) return; const z = n.p[2]; if (Math.abs(z - 10.9) < .01 && n.children && n.children.length > 3) n.visible = false; if (z > 14.7 && z < 16.3 && n.p[1] > 3) n.visible = false; if (Math.abs(n.p[0] - 12) < .01 && n.s && Math.abs(n.s[0] - 2.6) < .01) n.visible = false; if (Math.abs(n.p[0] + 1.6) < .01 && Math.abs(z - 6.3) < .01) n.visible = false; if (Math.abs(n.p[0] + 1.6) < .2 && Math.abs(z - 6.3) < .3) n.visible = false; });
let tod = t => ({ k: .42 }); let lighting = t => ({});
const wheelRun = (h, t, sp = 40, lean = .5) => { const a = t * sp; h.lL.r = [-(a % 6.283), 0, -.1]; h.lR.r = [-((a + 3.14) % 6.283), 0, .1]; h.lL.k = h.lR.k = .3; h.sL.r = [Math.sin(a * .5) * 1.4, 0, .3]; h.sR.r = [-Math.sin(a * .5) * 1.4, 0, -.3]; h.eL.r = h.eR.r = [-1.2, 0, 0];
  h.body.p = [0, .35 + Math.abs(Math.sin(a)) * .08, 0]; h.body.r = [lean, 0, Math.sin(a * .5) * .06]; h.wob = .35; };
const DON = new Node(null, null, [0, -.12, .1]); DON.add(new Node('cyl', { c: hex('#c98a4a'), out: .01 }, [0, 0, 0], [.3, .09, .3], [1.5708, 0, 0])); DON.add(new Node('cyl', { c: hex('#f08aa8'), out: 0 }, [0, 0, .03], [.27, .05, .27], [1.5708, 0, 0])); DON.add(new Node('cyl', { c: hex('#1b1b20'), out: 0 }, [0, 0, .045], [.09, .06, .09], [1.5708, 0, 0])); cop.armR.end.add(DON);
const STRK = []; for (let k = 0; k < 40; k++) { const n = new Node('box', { c: [1, 1, 1], em: .7, a: .5, out: 0, noShadow: 1, noRecv: 1 }, [0, 0, 0], [.035, .035, .75]); n.visible = false; scene.add(n); STRK.push(n); }
function stream(t, o, d, len, n0, n1, rad = .5, sp = 1, al = .55) { d = norm(d); const p1 = norm(cross(d, [0, 1, 0])), p2 = cross(p1, d); const yaw = Math.atan2(d[0], d[2]), pit = -Math.asin(clamp(d[1], -1, 1));
  for (let k = n0; k < n1; k++) { const q = STRK[k]; const f = (t * 2.4 * sp + hsh(k, 1)) % 1; const a = hsh(k, 2) * 6.283, r = rad * (.25 + f) * hsh(k, 3);
    q.visible = true; q.p = [o[0] + d[0] * len * f + (p1[0] * Math.cos(a) + p2[0] * Math.sin(a)) * r, o[1] + d[1] * len * f + (p1[1] * Math.cos(a) + p2[1] * Math.sin(a)) * r, o[2] + d[2] * len * f + (p1[2] * Math.cos(a) + p2[2] * Math.sin(a)) * r];
    q.r = [pit, yaw, 0]; q.mat.a = al * Math.sin(f * Math.PI); q.s = [.035, .035, .5 + .6 * sp]; } }
// dust trail behind runners (uses puffs n0..n1)
function dust(t, pos, n0 = 8, n1 = 16, col = [.85, .8, .72]) { for (let k = n0; k < n1; k++) { const q = puffs[k]; const f = (t * 3 + hsh(k, 1)) % 1; q.visible = true; q.p = [pos[0] - f * 2.2, .15 + f * .6, pos[2] + (hsh(k, 2) - .5) * .6]; q.mat.c = col; q.mat.a = .55 * (1 - f); q.s = [.25, .25, .25].map(v => v * (1 + f * 2)); } }
scene.children.forEach(n => { if (n.p && Math.abs(n.p[0] - 9.6) < .01 && n.p[2] > 1.4 && n.p[2] < 1.5) n.visible = false; });
const sitPose = m => { m.body.p = [0, -.43, 0]; m.lL.r = [-1.5, 0, -.12]; m.lR.r = [-1.5, 0, .12]; m.lL.k = m.lR.k = 1.4; };
// ===================== EP44 scene: THE HEDGE =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
scene.children.forEach(n => { if (n.p && (Math.abs(n.p[0]) < .01 || Math.abs(n.p[0] - 9.0) < .01) && Math.abs(n.p[2] + 9.5) < .01 && n.children) n.children.forEach(c => { if (c.s && Math.abs(c.s[0] - 2.3) < .01 && Math.abs(c.s[1] - .7) < .01) c.visible = false; }); });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- places ----------
const HX = 9.0, HZ = -4.5, H0 = 1.3, HL = .85, CUBE = .55;
const HB = [HX, 0, -5.75];                 // hero behind the hedge
const HP2 = [9.95, 0, -4.85], NBP = [8.0, 0, -4.7], CP = [11.25, 0, -4.35], NDOOR = [7.5, 0, -6.6];
const S0E = [9.7, 3.9, 4.6]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- hedge: 5 segments ----------
const HSEG = []; for (let k = 0; k < 5; k++) { const g = new Node(null, null, [HX + (k - 2) * .9, 0, HZ]); const main = B('#4f8f46', [0, .65, 0], [.94, 1.3, .95], { out: .01, c2: hex('#3f7a3a'), pat: 6, ps: 3 }); g.add(main);
  const bumps = []; for (let j = 0; j < 3; j++) { const b = B(['#5fa257', '#4a8a42', '#67ad5c'][(j + k) % 3], [0, 0, 0], [.32, .2, .32], { out: .008 }); g.add(b); bumps.push(b); } scene.add(g); HSEG.push({ g, main, bumps }); }
function setSeg(k, h, w = .94, d = .95) { const s = HSEG[k]; const vis = h > .02; s.g.visible = vis; if (!vis) return; s.main.p = [0, h / 2, 0]; s.main.s = [w, h, d];
  s.bumps.forEach((b, j) => { b.visible = w > .7; b.p = [(j - 1) * .3, h + .02, (j % 2 - .5) * .3]; }); }
// the one leaf
const LEAF = new Node(null, null, [0, 0, 0]); LEAF.add(B('#6b4a2a', [0, .35, 0], [.06, .7, .06], { out: .008 })); LEAF.add(B('#7ad04a', [.0, .95, .05], [.32, .32, .04], { out: .016, em: .15 }, [0, 0, .785])); LEAF.add(B('#4f9a30', [0, .95, .08], [.03, .42, .01], { out: 0 })); scene.add(LEAF);
// flying leaf chips
const LV = []; for (let k = 0; k < 40; k++) { const n = B(['#5fa257', '#7fbd68', '#4a8a42'][k % 3], [0, 0, 0], [.12, .05, .1], { out: 0, noShadow: 1 }); n.visible = false; scene.add(n); LV.push(n); }
function leafStorm(t, t0, dur, c, n0 = 0, n1 = 40, spread = 1.6) { const d = t - t0; if (d < 0 || d > dur + .8) return; for (let k = n0; k < n1; k++) { const st = t0 + hsh(k, 1) * dur, e = t - st; if (e < 0 || e > .8) continue; const q = LV[k]; q.visible = true;
  const a = hsh(k, 2) * 6.283, v = (1.2 + hsh(k, 3) * 2) * spread; q.p = [c[0] + Math.cos(a) * v * e, c[1] + (2.6 + hsh(k, 4) * 2) * e - 5 * e * e, c[2] + Math.sin(a) * v * e * .7]; q.r = [e * 9 + k, e * 7, e * 5]; } }
// hedge shears
const SHR = new Node(null, null, [0, 0, 0]); const BLA = new Node(null, null, [0, 0, 0]), BLB = new Node(null, null, [0, 0, 0]);
BLA.add(B('#c8ccd2', [0, 0, .42], [.07, .02, .62], { out: .006, spec: .8 })); BLA.add(B('#d8483c', [0, 0, -.22], [.07, .07, .4], { out: .01 }));
BLB.add(B('#c8ccd2', [0, .025, .42], [.07, .02, .62], { out: .006, spec: .8 })); BLB.add(B('#d8483c', [0, .025, -.22], [.07, .07, .4], { out: .01 }));
SHR.add(BLA); SHR.add(BLB); SHR.add(B('#2a2a30', [0, .012, 0], [.06, .06, .06], { out: 0 })); scene.add(SHR);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#f08a5a', stripe: '#f4f1e8', pants: '#3a3a44', shoe: '#2a2a30', hair: '#6b4a36' }); scene.add(NB.root);
const STRAND = new Node(null, null, [.08, .92, 0]); STRAND.add(B('#6b4a36', [0, .22, 0], [.035, .44, .035], { out: .006 })); STRAND.add(B('#6b4a36', [.05, .44, 0], [.1, .035, .035], { out: .006 }, [0, 0, .6])); NB.head.add(STRAND);
const HCUBE = B('#6b4a36', [0, 1.1, -.01], [.62, .5, .62], { out: .012 }); NB.head.add(HCUBE);
const DONC = new Node(null, null, [0, -.14, .12]); DONC.add(B('#c98a4a', [0, 0, 0], [.3, .3, .3], { out: .01 })); DONC.add(B('#f08aa8', [0, .16, 0], [.28, .05, .28], { out: 0 })); cop.armR.end.add(DONC);
// hero cube head
const TRIH = hero.head.children.filter(c => c !== hero.hat);
const HCB = new Node(null, null, [0, 0, 0]); HCB.add(B(SK.hero, [0, .36, 0], [.72, .72, .72], { out: .012 })); const HCF = new Node('quad', { c: hex(SK.hero), tex: 'hero_grin', spec: 0, rim: 0, out: 0 }, [0, .36, .362], [.72, .72, 1]); HCB.add(HCF);
for (const sg of [-1, 1]) HCB.add(B(SK.hero, [sg * .38, .32, 0], [.05, .14, .09], { out: .03 })); hero.head.add(HCB);
const CHIPS = []; for (let k = 0; k < 3; k++) { const n = new Node('tri', { c: hex('#e2ab88'), c2: hex(SK.hero), em: .85, out: 0 }, [0, 0, 0], [.22, .26, .2]); n.visible = false; scene.add(n); CHIPS.push(n); }
const PEOPLE = [hero, cop, NB];
// ---------- helpers ----------
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const hips = h => pose_(h, { sL: [.25, 0, .75], eL: [-1.5, 0, 0], sR: [.25, 0, -.75], eR: [-1.5, 0, 0] });
const holdShears = (h, open = 0, lift = 0) => { pose_(h, { sL: [-1.35 - lift, 0, .32], eL: [-.25, 0, 0], sR: [-1.35 - lift, 0, -.32], eR: [-.25, 0, 0] });
  late.push(() => { const a = wp(h.armL.end, [0, -.08, 0]), b = wp(h.armR.end, [0, -.08, 0]); SHR.visible = true; SHR.p = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]; SHR.r = [-lift * .9, h.root.r[1], 0]; BLA.r = [0, open, 0]; BLB.r = [0, -open, 0]; }); };
const snipOpen = (t, on) => on ? Math.abs(Math.sin(t * 22)) * .45 : .08;
const cubeHead = on => { TRIH.forEach(c => c.visible = !on); HCB.visible = on; if (on) { hero.hat.p = [0, .72, 0]; } };
// ---------- timing ----------
const T_CUT1 = WD.off + .05, T_CUT2 = WD.side4 + .05, F0 = WD.kept, F1 = WD.fucking2 - .05;
const T_NB = WD.stormed - .2, T_HAIR = WD.out8 + .15, T_COP = WD.sprinted - .2, T_JUMP = T_COP + .55, T_LAND = T_COP + 1.1, T_DON = WD.enough + .1;
const T_SNIP = WD.snip + .2, T_DARK = WD.overnight, T_GROW = WD.overnight + .75, T_GROWN = WD.grew + .25, T_LEAF = WD.back + .1, T_SW = NEND - .05;
const nightA = t => t < T_DARK ? 0 : (t < T_GROW ? clamp((t - T_DARK) / .45) * .62 : .62 * (1 - clamp((t - T_GROW - .35) / .5)));
function hedgeAt(t) { // returns [h0..h4, w2, d2]
  let H = [H0, H0, H0, H0, H0], w = .94, d = .95;
  if (t >= T_CUT1) { const u = clamp((t - T_CUT1) / .12); H[0] = H[1] = lerp(H0, HL, u); }
  if (t >= T_CUT2) { const u = clamp((t - T_CUT2) / .12); H[3] = H[4] = lerp(H0, HL, u); }
  if (t >= F0) { const u = Math.floor(clamp((t - F0) / (F1 - F0)) * 9) / 9; for (const k of [0, 1, 3, 4]) H[k] = HL * (1 - clamp(u * 1.25 - (k === 0 || k === 4 ? 0 : .1))); H[2] = lerp(H0, CUBE, u); w = lerp(.94, CUBE, u); d = lerp(.95, CUBE, u); }
  if (t >= T_GROW) { const u = eback(clamp((t - T_GROW) / (T_GROWN - T_GROW))); H = [0, 1, 2, 3, 4].map(k => k === 2 ? lerp(CUBE, H0, u) : H0 * clamp(u * 1.4 - Math.abs(k - 2) * .18)); w = lerp(CUBE, .94, clamp(u)); d = lerp(CUBE, .95, clamp(u)); }
  return { H, w, d }; }
function applyHedge(t) { const { H, w, d } = hedgeAt(t); for (let k = 0; k < 5; k++) setSeg(k, H[k], k === 2 ? w : .94, k === 2 ? d : .95); return H; }
const leafPos = H => [HX + .12, H[2], HZ + .05];
// ---------- loop intro: stares at the leaf over the hedge ----------
function intro(t) { const h = hero; h.root.p = HB.slice(); h.root.r = [0, yawCam(HB) - .15, 0]; hips(h); h.head.r = [.32, 0, 0]; h.body.r = [.08, 0, 0]; LEAF.visible = true; LEAF.p = leafPos([H0, H0, H0]); LEAF.r = [0, 0, Math.sin(t * 2.2) * .15];
  return Math.sin(t * 1.7) > .92 ? 'closed' : 'squint'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; m.body.p = [0, 0, 0]; m.body.r = [0, 0, 0]; if (m.phone) m.phone.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); LV.forEach(s => s.visible = false); CHIPS.forEach(s => s.visible = false); DON.visible = false; DONC.visible = false; pcar.root.visible = false; SHR.visible = false; LEAF.visible = false; LEAF.r = [0, 0, 0];
  STRAND.visible = true; HCUBE.visible = false; cubeHead(false); setFace(cop, 'neutral'); setFace(NB, 'neutral'); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral'; const tt = t >= T_SW ? t - T_END : t; const H = applyHedge(tt);
  if (i === 0 || t >= T_SW) face = intro(tt);
  // L1: one. single. FUCKING. leaf.
  if (i === 1) { h.root.p = HB.slice(); h.root.r = [0, yawCam(HB, [9.3, 3.0, 1.6]), 0]; LEAF.visible = true; LEAF.p = leafPos(H); LEAF.r = [0, 0, Math.sin(t * 2.2) * .15];
    if (t < WD.fucking1 - .1) { pose_(h, { sR: [-1.2, 0, -.2], eR: [-.2, 0, 0], sL: [.2, 0, .5] }); h.head.r = [.35, 0, 0]; face = t < WD.single ? 'squint' : 'half'; }
    else if (t < WD.leaf1) { argue(h, t, 1.2); face = 'scream'; h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 14)) * .35, 0]); }
    else { pose_(h, { sR: [-1.25, 0, -.15], eR: [-.1, 0, 0], sL: [.25, 0, .75], eL: [-1.5, 0, 0] }); h.head.r = [.4, 0, 0]; face = 'squint'; } }
  // L2: snip. the leaf flies off, and the left side drops
  if (i === 2) { h.root.p = HB.slice(); h.root.r = [0, yawCam(HB, [12.6, 3.4, .6]) * .5, 0]; holdShears(h, snipOpen(t, t > WD.trimmed2 - .1 && t < T_CUT1 + .1)); face = t < T_CUT1 ? 'squint' : (t < T_CUT1 + .5 ? 'grin' : 'wide'); h.head.r = [.25, 0, 0];
    if (t < T_CUT1) { LEAF.visible = true; LEAF.p = leafPos(H); } else { const d = t - T_CUT1; LEAF.visible = d < 1.2; LEAF.p = [HX + .12 + d * .8, H0 + d * 3 - d * d * 1.6, HZ + d * 1.4]; LEAF.r = [d * 7, d * 4, d * 11]; leafStorm(t, T_CUT1, .15, [HX - 1.35, HL + .2, HZ], 0, 14, 1); } }
  // L3: that side was lower
  if (i === 3) { h.root.p = HB.slice(); h.root.r = [0, yawCam(HB, [7.5, 2.8, 1.8]) - .25, 0]; holdShears(h, .06); h.head.r = [.2, 0, .3 * Math.min(1, (t - P[3]) * 2)]; face = t > WD.lower ? 'worry' : 'half'; }
  // L4: trims the other side
  if (i === 4) { const HS = [HX + 1.05, 0, -5.75]; const u = clamp((t - P[4]) / .45); h.root.p = lerp3(HB, HS, u); h.root.r = [0, yawCam(HS, [12.0, 3.6, 1.6]) * .5, 0]; if (u < 1) walkPose(h, t, 14, .6); holdShears(h, snipOpen(t, t > WD.trimmed4 - .1 && t < T_CUT2 + .1)); h.head.r = [.25, 0, 0]; face = t < T_CUT2 ? 'squint' : 'grin';
    leafStorm(t, T_CUT2, .15, [HX + 1.35, HL + .2, HZ], 14, 28, 1); }
  // L5: the middle is too tall (bird lands on it)
  if (i === 5) { const HS = [HX + 1.05, 0, -5.75]; h.root.p = HS; h.root.r = [0, yawCam(HS, [10.5, 2.8, 1.8]) - .6, 0]; holdShears(h, .06); h.head.r = [.15, -.3, -.35 * Math.min(1, (t - P[5]) * 2)]; face = t > WD.tall ? 'squint' : 'half'; }
  // L6: frenzy until one tiny cube
  if (i === 6) { if (t < F1) { const a = (t - F0) * 13; const HS = t < F0 ? [HX + 1.05, 0, -5.75] : [HX + Math.cos(a) * 1.6, 0, HZ + Math.sin(a) * 1.0]; h.root.p = HS; h.root.r = [0, t < F0 ? 0 : -a, 0]; holdShears(h, snipOpen(t, t > F0 - .2)); face = 'scream';
      if (t >= F0) { wheelRun(h, t, 60, .3); pose_(h, { sL: [-1.35, 0, .32], eL: [-.25, 0, 0], sR: [-1.35, 0, -.32], eR: [-.25, 0, 0] }); zipFx(t, HS, [-Math.sin(a), 0, Math.cos(a)]); leafStorm(t, F0, F1 - F0, [HX, .9, HZ], 0, 40, 1.3); } }
    else { const HS = HP2; h.root.p = HS; h.root.r = [0, yawCam(HS, [9.0, 3.2, .8]), 0]; holdShears(h, .06); face = 'grin'; h.body.p = [0, t < F1 + .3 ? (1 - (t - F1) / .3) * .5 : 0, 0]; h.root.s = t > F1 + .3 && t < F1 + .45 ? [1.1, .9, 1.1] : [1, 1, 1]; leafStorm(t, F1 - .3, .2, [HX, .6, HZ], 0, 16, .8); } }
  // L7: neighbor storms out of his house
  if (i >= 7 && i <= 14) { NB.root.visible = true; }
  if (i === 7) { h.root.p = HP2; h.root.r = [0, yawOf(HP2, NBP) * .5 + yawCam(HP2, [6.0, 3.4, 2.4]) * .5, 0]; holdShears(h, .06); face = t > WD.complain ? 'half' : 'grin';
    const u = clamp((t - T_NB) / .9); const p = lerp3(NDOOR, NBP, u); NB.root.p = p; NB.root.r = [0, u < 1 ? yawOf(NDOOR, NBP) : yawOf(NBP, HP2) * .6 + yawCam(NBP, [6.0, 3.4, 2.4]) * .4, 0];
    if (u < 1) { walkPose(NB, t, 18, 1.0); NB.body.r = [.2, 0, Math.sin(t * 18) * .12]; setFace(NB, 'squint'); if (Math.sin(t * 18) > .9) burst(t - .01, t, A3(p, [0, .05, 0]), [.8, .76, .7], 0, 3, .3, .3); }
    else { argue(NB, t, 1.2, 3); setFace(NB, Math.sin(t * 16) > 0 ? 'talksq' : 'scream'); } }
  // L8: his hair has one strand sticking out -> SNIP -> cube hair
  if (i === 8) { h.root.p = HP2; h.root.r = [0, yawOf(HP2, NBP) * .6 + yawCam(HP2, [8.8, 3.6, 1.6]) * .4, 0]; NB.root.p = NBP; NB.root.r = [0, yawOf(NBP, HP2) * .55 + yawCam(NBP, [8.8, 3.6, 1.6]) * .45, 0];
    if (t < T_HAIR - .35) { argue(NB, t, .7, 3); setFace(NB, Math.sin(t * 16) > 0 ? 'talksq' : 'squint'); holdShears(h, .06); face = t > WD.strand ? 'squint' : 'half'; h.head.r = [-.2, 0, 0]; STRAND.r = [Math.sin(t * 9) * .3, 0, Math.sin(t * 7) * .3]; }
    else { holdShears(h, snipOpen(t, t < T_HAIR + .2), .7); face = 'grin'; pose_(NB, { sL: [-.3, 0, .5], sR: [-.3, 0, -.5] }); setFace(NB, t > T_HAIR ? 'wideup' : 'wide'); if (t > T_HAIR) { STRAND.visible = false; HCUBE.visible = true; burst(T_HAIR, t, wp(NB.head, [0, 1.1, 0]), [.42, .29, .21], 0, 10, .5, 1); } } }
  if (i >= 9 && i <= 14) { STRAND.visible = false; HCUBE.visible = true; }
  // L9: cop sprints in, hurdles the fence
  if (i >= 9 && i <= 14) { cop.root.visible = true; }
  if (i === 9) { h.root.p = HP2; h.root.r = [0, yawOf(HP2, CP) * .5 + yawCam(HP2, [8.0, 3.8, 3.8]) * .5, 0]; holdShears(h, .06); face = 'wide'; NB.root.p = NBP; NB.root.r = [0, yawCam(NBP, [8.0, 3.8, 3.8]), 0]; setFace(NB, 'worry'); hips(NB); NB.head.r = [.1, -.4, 0];
    const A_ = [15.5, 0, 4.2], J0 = [11.6, 0, -1.6], J1 = [11.45, 0, -3.6]; DON.visible = true;
    if (t < T_COP) { cop.root.p = A_; cop.root.r = [0, yawOf(A_, J0), 0]; runPose(cop, t, 20); setFace(cop, 'squint'); }
    else if (t < T_JUMP) { const p = zipTo(cop, A_, J0, (t - T_COP) / (T_JUMP - T_COP), 110); zipFx(t, p, sub(J0, A_)); setFace(cop, 'scream'); }
    else if (t < T_LAND) { const u = (t - T_JUMP) / (T_LAND - T_JUMP); cop.root.p = arc(J0, J1, u, 1.6); cop.root.r = [-.3, yawOf(J0, J1), 0]; pose_(cop, { lL: [-1.4, 0, 0], lR: [.9, 0, 0], sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); cop.lL.k = 1.2; setFace(cop, 'wide'); }
    else { const u = clamp((t - T_LAND) / .3); cop.root.p = lerp3(J1, CP, eio(u)); cop.root.r = [0, yawOf(CP, HP2) * .6 + yawCam(CP, [8.0, 3.8, 3.8]) * .4, 0]; if (u < 1) { cop.body.r = [-.35, 0, 0]; burst(T_LAND, t, A3(CP, [0, .1, 0]), [.8, .76, .7], 0, 8, .6, .3); }
      pose_(cop, { sL: [-1.6, 0, .3], eL: [0, 0, 0], sR: [-.6, 0, -.4], eR: [-1.2, 0, 0] }); setFace(cop, t > WD.stop ? 'talksq' : 'squint'); } }
  // L10: his donut isn't round enough -> SNIP -> cube donut
  if (i === 10) { h.root.p = HP2; h.root.r = [0, yawOf(HP2, CP) * .7 + yawCam(HP2, [11.6, 3.2, .4]) * .3, 0]; NB.root.p = NBP; NB.root.r = [0, yawCam(NBP), 0]; hips(NB); setFace(NB, 'worry');
    cop.root.p = CP; cop.root.r = [0, yawOf(CP, HP2) * .5 + yawCam(CP, [11.6, 3.2, .4]) * .5, 0]; pose_(cop, { sR: [-1.1, 0, -.3], eR: [-1.0, 0, 0], sL: [-.3, 0, .4] });
    if (t < T_DON) { DON.visible = true; holdShears(h, snipOpen(t, t > T_DON - .4), .1); face = t > WD.round ? 'squint' : 'half'; setFace(cop, 'talk'); }
    else { DONC.visible = true; holdShears(h, .06); face = 'grin'; setFace(cop, t > T_DON + .3 ? 'worry' : 'wide'); cop.body.r = [0, 0, Math.sin(t * 20) * .04]; burst(T_DON, t, wp(cop.armR.end, [0, -.15, .1]), [.79, .54, .29], 0, 8, .4, .8); } }
  if (i >= 11 && i <= 14) { DONC.visible = true; }
  // L11-12: his own head in the neighbor's window
  if (i === 11 || i === 12) { const HS = [9.6, 0, -3.35]; const u = i === 11 ? clamp((t - P[11]) / .6) : 1; h.root.p = lerp3(HP2, HS, u); h.root.r = [0, Math.PI, 0]; if (u < 1) walkPose(h, t, 12, .5); holdShears(h, .06);
    NB.root.p = NBP; NB.root.r = [0, yawOf(NBP, HS), 0]; hips(NB); cop.root.p = CP; cop.root.r = [0, yawOf(CP, HS), 0]; setFace(cop, 'worry'); pose_(cop, { sR: [-.6, 0, -.3], eR: [-1.2, 0, 0] });
    if (i === 11) { face = t > WD.head ? 'wide' : 'neutral'; h.head.r = [0, t > WD.head ? Math.sin(t * 30) * .08 : 0, 0]; }
    else { face = t < WD.fucking3 - .1 ? 'squint' : 'scream'; if (t > WD.fucking3 - .1) { h.head.r = [0, Math.sin(t * 40) * .1, Math.sin(t * 33) * .06]; h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 14)) * .3, 0]); } } }
  // L13: SNIP. his own head becomes a cube
  if (i === 13) { const HS = [9.6, 0, -3.35]; h.root.p = HS; h.root.r = [0, yawCam(HS, [9.4, 3.0, 1.2]), 0]; NB.root.p = NBP; NB.root.r = [0, yawOf(NBP, HS), 0]; hips(NB); setFace(NB, 'wide'); cop.root.p = CP; cop.root.r = [0, yawOf(CP, HS), 0]; setFace(cop, 'wide');
    if (t < T_SNIP) { holdShears(h, snipOpen(t, t > T_SNIP - .3), 1.0); face = 'squint'; }
    else { cubeHead(true); holdShears(h, .06); face = 'grin'; const d = t - T_SNIP; h.root.s = d < .15 ? [1.08, .92, 1.08] : [1, 1, 1];
      CHIPS.forEach((c, k) => { if (d > 1.2) return; c.visible = true; const o = [[-.5, 2.2], [.5, 2.3], [.1, 2.9]][k]; c.p = [HS[0] + o[0] + o[0] * d * 2, o[1] + d * 2 - d * d * 4, HS[2] + d * 1.5]; c.r = [d * 8, d * 6 + k, d * 10]; if (c.p[1] < .1) c.p[1] = .1; }); } }
  // L14: everything perfect (stiff, all grinning)
  if (i === 14) { cubeHead(true); const HS = [9.6, 0, -3.35]; const NBp = [8.1, 0, -3.25], CPp = [11.1, 0, -3.2];
    h.root.p = HS; h.root.r = [0, yawCam(HS), 0]; face = 'grin'; pose_(h, { sL: [0, 0, .12], sR: [-.2, 0, -.5], eR: [-1.3, 0, 0] }); SHR.visible = false; h.body.p = [0, Math.abs(Math.sin(t * 3)) * .04, 0];
    NB.root.p = NBp; NB.root.r = [0, yawCam(NBp), 0]; setFace(NB, 'grin'); pose_(NB, { sL: [0, 0, .1], sR: [0, 0, -.1] });
    cop.root.p = CPp; cop.root.r = [0, yawCam(CPp), 0]; setFace(cop, Math.sin(t * 2) > .6 ? 'worry' : 'grin'); pose_(cop, { sR: [-.9, 0, -.2], eR: [-1.0, 0, 0], sL: [0, 0, .1] });
    for (const m of PEOPLE) m.wob = .02; }
  // L15: overnight, everything grows back
  if (i === 15 && t < T_SW) { const NBp = [8.1, 0, -3.25], CPp = [11.1, 0, -3.2], HS = [9.6, 0, -3.35];
    if (t < T_GROW) { cubeHead(true); h.root.p = HS; h.root.r = [0, yawCam(HS), 0]; face = 'closed'; h.body.r = [0, 0, .06]; NB.root.visible = true; NB.root.p = NBp; NB.root.r = [0, yawCam(NBp), 0]; setFace(NB, 'closed'); STRAND.visible = false; HCUBE.visible = true;
      cop.root.visible = true; cop.root.p = CPp; cop.root.r = [0, yawCam(CPp), 0]; setFace(cop, 'closed'); DONC.visible = true; for (const m of PEOPLE) m.wob = .02; face = 'closed'; }
    else { const d = t - T_GROW; const pop = d > .3; cubeHead(!pop); face = pop ? 'wide' : 'closed';
      if (d < .6) { NB.root.visible = true; NB.root.p = NBp; NB.root.r = [0, yawCam(NBp), 0]; STRAND.visible = d > .25; HCUBE.visible = d <= .25; setFace(NB, d > .25 ? 'wideup' : 'closed'); NB.root.s = d > .25 && d < .4 ? [1.1, .9, 1.1] : [1, 1, 1]; cop.root.visible = true; cop.root.p = CPp; cop.root.r = [0, yawCam(CPp), 0]; DON.visible = d > .35; DONC.visible = d <= .35; setFace(cop, d > .35 ? 'grin' : 'closed'); }
      else { const u = clamp((d - .6) / .3); NB.root.visible = u < 1; cop.root.visible = u < 1; if (u < 1) { const p1 = zipTo(NB, NBp, NDOOR, u, 110); zipFx(t, p1, sub(NDOOR, NBp)); const p2 = zipTo(cop, CPp, [16, 0, 4], u, 110); zipFx(t, p2, sub([16, 0, 4], CPp)); DON.visible = true; } }
      if (d < .7) { h.root.p = HS; h.root.r = [0, yawCam(HS), 0]; h.root.s = pop && d < .45 ? [1.12, .88, 1.12] : [1, 1, 1]; hips(h); }
      else { const u = clamp((d - .7) / .3); if (u < 1) { const p = zipTo(h, HS, HB, u, 100); zipFx(t, p, sub(HB, HS)); face = 'grin'; } else { face = intro(t); } }
      if (t > T_LEAF) { LEAF.visible = true; LEAF.p = leafPos(H); const e = t - T_LEAF; LEAF.s = [1, e < .35 ? eback(clamp(e / .35)) : 1, 1]; LEAF.r = [0, 0, Math.sin(e * 25) * .3 * Math.max(0, 1 - e * 2)]; } else LEAF.s = [1, 1, 1]; } }
  if (!(i === 15 && t > T_LEAF && t < T_SW)) LEAF.s = [1, 1, 1];
  setFace(h, face); HCF.mat.tex = 'hero_' + face; }
