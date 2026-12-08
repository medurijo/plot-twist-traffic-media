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
// ===================== EP45 scene: THE LIBRARY BOOK =====================
const HAT0 = hero.hat.p.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false;
  if (n.s && Math.abs(n.s[0] - .17) < .001 && Math.abs(n.s[2] - .06) < .001) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- places ----------
const BOXP = [2.5, 0, -1.7], HP = [0.3, 0, -0.45], SLOTY = 1.45, SWZ = -0.35;
const S0E = [1.1, 3.5, 6.4]; const yawCam = (p, e = S0E) => yawOf(p, e);
// ---------- book return box ----------
texC('bret', 512, 160, (x, w, h) => { x.fillStyle = '#2a4f9a'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = '900 64px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('BOOK RETURN', w / 2, 62); x.font = '700 30px "Inter Display"'; x.fillText('PUBLIC LIBRARY', w / 2, 122); });
texC('bookc', 256, 320, (x, w, h) => { x.fillStyle = '#c8302c'; x.fillRect(0, 0, w, h); x.strokeStyle = '#ffd23a'; x.lineWidth = 10; x.strokeRect(18, 18, w - 36, h - 36); x.fillStyle = '#ffd23a'; x.font = '900 44px "Inter Display"'; x.textAlign = 'center'; x.fillText('HOW TO', w / 2, 120); x.fillText('BE ON', w / 2, 170); x.fillText('TIME', w / 2, 220); });
const BX = new Node(null, null, BOXP); const BXB = new Node(null, null, [0, 0, 0]); BX.add(BXB);
BXB.add(B('#3a63b8', [0, 1.2, 0], [1.25, 1.5, 1.0], { out: .014, spec: .3 })); BXB.add(cyl('#3a63b8', [0, 1.95, 0], [1.0, .625, 1.0], { out: .014, spec: .3 }, [0, 0, Math.PI / 2]));
BXB.add(new Node('quad', { c: [1, 1, 1], tex: 'bret', spec: 0, rim: 0, out: 0 }, [0, .82, .503], [1.1, .34, 1]));
const SLOT = B('#141418', [0, SLOTY, .505], [.78, .12, .02], { out: 0 }); BXB.add(SLOT); const FLAP = new Node(null, null, [0, SLOTY + .06, .51]); FLAP.add(B('#d0d4da', [0, -.07, 0], [.8, .14, .03], { out: .006, spec: .7 })); BXB.add(FLAP);
const EYES = []; for (const sx of [-.28, .28]) { const e = new Node(null, null, [sx, 1.72, .505]); const wh = B('#ffffff', [0, 0, 0], [.3, .3, .03], { out: .01, em: .2 }); const pu = B('#141418', [0, 0, .02], [.12, .12, .02], { out: 0 }); const lid = B('#3a63b8', [0, .08, .035], [.33, .17, .03], { out: .006 }); e.add(wh); e.add(pu); e.add(lid); BXB.add(e); EYES.push({ e, pu, lid }); }
const LEGS = []; for (const [x, z] of [[-.5, -.38], [.5, -.38], [-.5, .38], [.5, .38]]) { const l = new Node(null, null, [x, .45, z]); l.add(B('#2a2a30', [0, -.22, 0], [.1, .45, .1], { out: .01 })); l.add(B('#2a2a30', [0, -.45, .06], [.18, .06, .26], { out: .01 })); BXB.add(l); LEGS.push(l); }
scene.add(BX);
function boxState(o) { BX.p = o.p || BOXP.slice(); BX.r = [0, o.yaw || 0, 0]; BXB.p = [0, o.hop || 0, 0]; const bl = o.bulge || 0; BXB.s = [1 + bl, 1 - bl * .5, 1 + bl]; BXB.r = [o.tilt || 0, 0, o.roll || 0];
  const m = o.mouth || 0; SLOT.s = [.78 + m * .1, .12 + m * .55, .02]; SLOT.p = [0, SLOTY - m * .27, .505]; FLAP.r = [m > .05 ? -1.5 : (o.flap || 0), 0, 0]; FLAP.visible = m < .5;
  const op = o.eyes || 0; EYES.forEach((E, k) => { E.lid.s = [.33, .17 + (1 - op) * .17, .03]; E.lid.p = [0, .08 - (1 - op) * .08, .035]; const lk = o.look || [0, 0]; E.pu.p = [lk[0] * .08, lk[1] * .08, .02]; E.pu.visible = op > .3; });
  LEGS.forEach((l, k) => l.r = [(o.hop || 0) > .05 ? (k < 2 ? -.5 : .5) : 0, 0, 0]); }
const slotW = () => wp(BXB, [0, SLOTY, .55]);
// ---------- props ----------
const BOOK = new Node(null, null, [0, 0, 0]); BOOK.add(B('#c8302c', [0, 0, 0], [.34, .44, .09], { out: .01 })); BOOK.add(B('#f4f1e8', [.02, 0, 0], [.32, .41, .07], { out: 0 })); BOOK.add(new Node('quad', { c: [1, 1, 1], tex: 'bookc', spec: 0, rim: 0, out: 0 }, [0, 0, .047], [.34, .44, 1])); scene.add(BOOK);
const CRAY = new Node(null, null, [0, 0, 0]); CRAY.add(cyl('#ff8a1a', [0, 0, .3], [.11, .3, .11], { out: .01 }, [Math.PI / 2, 0, 0])); CRAY.add(cyl('#1b1b20', [0, 0, .3], [.115, .05, .115], { out: 0 }, [Math.PI / 2, 0, 0])); CRAY.add(cyl('#ff8a1a', [0, 0, .66], [.06, .07, .06], { out: .006 }, [Math.PI / 2, 0, 0])); scene.add(CRAY);
const POCK = []; for (const sx of [-.3, .3]) { const p = B('#f4f1e8', [sx * 1.2, 1.0, .12], [.16, .24, .05], { out: .01 }); hero.body.add(p); POCK.push(p); }
const MOTH = new Node(null, null, [0, 0, 0]); MOTH.add(B('#8a8070', [0, 0, 0], [.05, .05, .14], { out: .004 })); const MW1 = new Node(null, null, [0, 0, 0]), MW2 = new Node(null, null, [0, 0, 0]); MW1.add(B('#b8ad98', [.1, 0, 0], [.2, .01, .14], { out: .004 })); MW2.add(B('#b8ad98', [-.1, 0, 0], [.2, .01, .14], { out: .004 })); MOTH.add(MW1, MW2); scene.add(MOTH);
const PAGES = []; for (let k = 0; k < 20; k++) { const n = B(['#f4f1e8', '#c8302c', '#3a63b8', '#2f8a5a'][k % 4], [0, 0, 0], [.26, .34, .06], { out: .008 }); n.visible = false; scene.add(n); PAGES.push(n); }
const CLEG = new Node(null, null, [0, 0, 0]); const CL = []; for (const sx of [-.13, .13]) { const l = new Node(null, null, [sx, 0, 0]); l.add(B('#2b3a55', [0, 0, .4], [.13, .13, .8], { out: .012 })); l.add(B('#1d1d22', [0, .07, .82], [.2, .3, .12], { out: .012 })); l.add(B('#3d5a80', [0, 0, .02], [.2, .2, .1], { out: .01 })); CLEG.add(l); CL.push(l); } scene.add(CLEG);
const PEOPLE = [hero, cop];
// ---------- helpers ----------
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const hips = h => pose_(h, { sL: [.25, 0, .75], eL: [-1.5, 0, 0], sR: [.25, 0, -.75], eR: [-1.5, 0, 0] });
const readPose = h => pose_(h, { sL: [-1.15, 0, .45], eL: [-.7, 0, 0], sR: [-.9, 0, -.3], eR: [-.6, 0, 0] });
const bookInHand = (h, open = 0) => late.push(() => { BOOK.visible = true; BOOK.p = wp(h.armL.end, [.05, -.08, .14]); BOOK.r = [-.35, h.root.r[1] + .35, 0]; });
const inSlot = (m, sc = .62, kick = 0, t = 0) => { m.root.visible = false; late.push(() => { const s = slotW(); CLEG.visible = true; CLEG.p = [s[0], s[1] - .02, s[2]]; CLEG.r = [0, BX.r[1], 0]; CL[0].r = [Math.sin(t * 22) * .45 * kick, -.15, 0]; CL[1].r = [-Math.sin(t * 22) * .45 * kick, .15, 0]; }); return; late.push(() => { const s = slotW(); const yw = BX.r[1]; m.root.p = [s[0] + Math.sin(yw) * .62 * sc / .62, s[1] - .1, s[2] + Math.cos(yw) * .62 * sc / .62]; }); m.root.r = [Math.PI / 2, BX.r[1] + Math.PI, 0]; m.root.s = [sc, sc, sc];
  m.lL.r = [Math.sin(t * 22) * .9 * kick, 0, -.45]; m.lR.r = [-Math.sin(t * 22) * .9 * kick, 0, .45]; m.lL.k = m.lR.k = .3; m.sL.r = [-2.9, 0, .2]; m.sR.r = [-2.9, 0, -.2]; };
const hopAt = (t, t0, rate = 2.6) => { const ph_ = (t - t0) * rate; return Math.abs(Math.sin(ph_ * Math.PI)) * .9; };
// ---------- timing ----------
const T_POCK = WD.not - .1, T_MOTH = WD.cents2 - .1, T_CRAY = WD.changed, T_SCRIB = WD.fucking1 - .15, T_EYES = WD.saw - .05, T_WHIS = WD.whistled - .05;
const T_COP = WD.zipped - .15, T_CSTOP = WD.speed + .05, T_SHH = WD.shushed - .05, T_GRAB = WD.stuffed - .2, T_IN = WD.slot - .1;
const T_RUN = WD.ran - .15, T_HOP = WD.hopped - .2, T_SWAL = WD.swallowed + .05, T_GONE = T_SWAL + .4, T_BACK = P[11], T_BURP = WD.burped, T_BOOK = WD.book12 - .15, T_YD = WD.fucking3 - .1, T_SW = NEND - .05;
const RUN0 = HP, RUN1 = [-6.6, 0, SWZ];
const runX = t => lerp(RUN0[0], RUN1[0], clamp((t - T_RUN) / (T_SWAL - T_RUN)));
const boxRunX = t => lerp(BOXP[0], -5.4, eio(clamp((t - T_HOP) / (T_SWAL - T_HOP - .05))));
// ---------- loop intro: stares at the book ----------
function intro(t) { const h = hero; h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .25, 0]; readPose(h); h.head.r = [.3, -.2, 0]; bookInHand(h); boxState({}); return Math.sin(t * 1.6) > .9 ? 'closed' : 'worry'; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; m.body.p = [0, 0, 0]; m.body.r = [0, 0, 0]; if (m.phone) m.phone.visible = false; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); PAGES.forEach(s => s.visible = false); DON.visible = false; pcar.root.visible = false; CLEG.visible = false; BOOK.visible = false; CRAY.visible = false; MOTH.visible = false; POCK.forEach(p => p.visible = false); BOOK.s = [1, 1, 1];
  boxState({}); setFace(cop, 'neutral'); }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0 || t >= T_SW) face = intro(t >= T_SW ? t - T_END : t);
  // L1: ten cents! (gasp)
  if (i === 1) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP, [0.8, 2.9, 3.4]) - .2, 0]; readPose(h); bookInHand(h); face = t > WD.ten1 ? 'scream' : 'worry'; if (t > WD.ten1) { h.body.r = [-.15, 0, 0]; h.hat.p = A3(HAT0, [0, clamp((t - WD.ten1) / .15) * .35, 0]); h.root.s = [1, 1 + Math.sin(t * 40) * .02, 1]; } }
  // L2: empty pockets, a moth flies out
  if (i === 2) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP, [1.0, 2.6, 3.6]), 0]; bookInHand(h); face = 'half';
    if (t > T_POCK) { POCK.forEach(p => p.visible = true); pose_(h, { sL: [-.15, 0, -.25], eL: [-.3, 0, 0], sR: [-.15, 0, .25], eR: [-.3, 0, 0] }); } else readPose(h);
    if (t > T_MOTH) { const d = t - T_MOTH; MOTH.visible = true; const p = wp(h.body, [.3, 1.05 + d * .9, .2 + d * .3]); MOTH.p = [p[0] + Math.sin(d * 7) * .25, p[1], p[2]]; MW1.r = [0, 0, Math.sin(t * 40) * .9]; MW2.r = [0, 0, -Math.sin(t * 40) * .9]; face = 'closed'; } }
  // L3: changes the due date with a giant crayon
  if (i === 3) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP, [0.4, 3.0, 3.2]) - .1, 0]; readPose(h); bookInHand(h); h.head.r = [.35, 0, 0]; face = 'squint';
    if (t > T_CRAY) { const sc = t > T_SCRIB && t < WD.crayon + .5; pose_(h, { sR: [-1.2 + (sc ? Math.sin(t * 45) * .25 : 0), 0, -.05 + (sc ? Math.cos(t * 38) * .2 : 0)], eR: [-.9, 0, 0] }); face = sc ? 'scream' : 'grin';
      late.push(() => { CRAY.visible = true; CRAY.p = wp(h.armR.end, [0, -.08, 0]); CRAY.r = [.35, h.root.r[1] - .6, 0]; }); if (sc) { h.body.p = [0, Math.abs(Math.sin(t * 30)) * .08, 0]; } } }
  // L4: the box opens its eyes
  if (i === 4) { h.root.p = HP.slice(); h.root.r = [0, yawCam(HP) - .2, 0]; readPose(h); bookInHand(h); face = 'grin'; h.head.r = [.3, 0, 0]; late.push(() => { CRAY.visible = true; CRAY.p = wp(h.armR.end, [0, -.08, 0]); CRAY.r = [.35, h.root.r[1] - .6, 0]; });
    const op = clamp((t - T_EYES) / .12); boxState({ eyes: op, look: [-1, -.3], tilt: op > 0 ? -.04 : 0 }); if (t > WD.everything + .3) { face = 'wide'; h.head.r = [0, .5, 0]; } }
  // L5: it whistles for the library police
  if (i === 5) { h.root.p = HP.slice(); h.root.r = [0, yawOf(HP, BOXP) * .5 + yawCam(HP, [2.9, 3.0, 4.6]) * .5, 0]; hips(h); bookInHand(h); face = 'worry';
    const w = t > T_WHIS && t < WD.police + .6; boxState({ eyes: 1, look: [w ? 0 : -1, w ? .8 : -.3], flap: w ? -.3 - Math.abs(Math.sin(t * 30)) * .4 : 0, hop: w ? Math.abs(Math.sin(t * 16)) * .08 : 0, bulge: w ? .06 : 0 }); }
  // L6: the cop zips in and shushes him (hat flies)
  if (i === 6) { const CA = [13, 0, SWZ], CB = [1.85, 0, -.25]; cop.root.visible = true; boxState({ eyes: 1, look: [-1, -.3] }); h.root.p = HP.slice(); bookInHand(h); hips(h);
    h.root.r = [0, yawOf(HP, CB) * .5 + yawCam(HP, [0.6, 3.2, 4.4]) * .5, 0]; face = t > T_SHH ? 'wide' : 'worry';
    if (t < T_COP) { cop.root.p = CA; cop.root.r = [0, -Math.PI / 2, 0]; runPose(cop, t, 20); }
    else if (t < T_CSTOP) { const p = zipTo(cop, CA, CB, (t - T_COP) / (T_CSTOP - T_COP), 110); zipFx(t, p, sub(CB, CA)); setFace(cop, 'squint'); }
    else { cop.root.p = CB; cop.root.r = [0, yawOf(CB, HP), 0]; setFace(cop, t > T_SHH ? 'talksq' : 'squint'); if (t < T_CSTOP + .2) burst(T_CSTOP, t, A3(CB, [.3, .1, 0]), [.8, .76, .7], 0, 6, .5, .3);
      if (t > T_SHH) { pose_(cop, { sR: [-1.1, 0, -.6], eR: [-2.1, 0, 0], sL: [.2, 0, .4] }); cop.body.r = [.15, 0, 0]; late.push(() => stream(t, wp(cop.head, [0, .25, .3]), sub(HP, CB), 1.8, 0, 14, .4, 2, .5)); const d = t - T_SHH; h.hat.p = A3(HAT0, [-d * .6, d * 1.6 - d * d, 0]); h.hat.r = [0, 0, -.32 - d * 6]; h.body.r = [-.2, 0, 0]; } } }
  // L7: stuffs the cop into the slot
  if (i >= 7 && i <= 9) { cop.root.visible = true; }
  if (i === 7) { const HS = [BOXP[0] - 1.15, 0, -.35]; h.root.p = HS; h.root.r = [0, yawOf(HS, BOXP) * .4 + yawCam(HS, [5.6, 3.4, 4.0]) * .6, 0]; bookInHand(h); boxState({ eyes: 1, look: [-.6, .2] });
    if (t < T_GRAB) { cop.root.p = [1.85, 0, -.25]; cop.root.r = [0, yawOf([1.85, 0, -.25], HS), 0]; pose_(cop, { sR: [-1.1, 0, -.6], eR: [-2.1, 0, 0] }); setFace(cop, 'talksq'); face = 'squint'; hips(h); }
    else if (t < T_IN) { const u = clamp((t - T_GRAB) / (T_IN - T_GRAB)); pose_(h, { sL: [-2.6, 0, .5], sR: [-2.6, 0, -.5] }); face = 'scream'; const a = wp(h.body, [0, 3.1, 0]), b = A3(slotW(), [0, 0, 1.0]);
      cop.root.p = lerp3(a, b, eio(u)); cop.root.r = [Math.PI / 2, Math.PI, 0]; cop.root.s = [lerp(1, .62, u), lerp(1, .62, u), lerp(1, .62, u)]; setFace(cop, 'scream'); pose_(cop, { sL: [-2.5, 0, .8], sR: [-2.5, 0, -.8] }); }
    else { inSlot(cop, .62, 1, t); boxState({ eyes: 1, look: [0, .5], bulge: t < T_IN + .25 ? .08 : 0, mouth: 0 }); face = 'grin'; hips(h); burst(T_IN, t, slotW(), [.8, .76, .7], 0, 6, .4, .5); } }
  // L8: late fee for a cop: 40 years
  if (i === 8) { const HS = [BOXP[0] - 1.15, 0, -.35]; h.root.p = HS; h.root.r = [0, yawCam(HS, [3.4, 3.3, 4.8]), 0]; bookInHand(h); boxState({ eyes: 1, look: [-1, -.2], roll: Math.sin(t * 8) * .02 }); inSlot(cop, .62, 1, t);
    face = t > WD.fucking2 - .1 ? 'scream' : 'worry'; if (t > WD.fucking2 - .1) { pose_(h, { sL: [-2.3, 0, 1.1], sR: [-2.3, 0, -1.1] }); h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 14)) * .35, 0]); } else hips(h); }
  // L9: he runs, the box hops after him (cop legs still kicking)
  if (i === 9) { const x = runX(t); const p = t < T_RUN ? [BOXP[0] - 1.15, 0, -.35] : [x, 0, SWZ]; h.root.p = p; h.root.r = [0, -Math.PI / 2 + .35, 0]; if (t >= T_RUN) runPose(h, t, 26); bookInHand(h); face = 'scream';
    const bx = t < T_HOP ? BOXP[0] : boxRunX(t); boxState({ p: [bx, 0, t < T_HOP ? BOXP[2] : lerp(BOXP[2], SWZ - .2, clamp((t - T_HOP) / .3))], yaw: t < T_HOP ? 0 : -Math.PI / 2 + .5, hop: t < T_HOP ? 0 : hopAt(t, T_HOP), eyes: 1, look: [-1, 0], mouth: 0 }); inSlot(cop, .62, 1, t); }
  // L10: swallowed whole
  if (i === 10) { const bx = boxRunX(t); const ty = clamp((t - T_HOP - .3) / .3); boxState({ p: [bx, 0, SWZ - .2], yaw: -Math.PI / 2 + .5, hop: t < T_SWAL ? hopAt(t, T_HOP) : 0, eyes: 1, look: [-1, 0], mouth: t > T_SWAL - .25 && t < T_GONE + .2 ? 1 : 0, bulge: t > T_GONE && t < T_GONE + .5 ? .15 * Math.sin((t - T_GONE) * 20) : 0 });
    if (t < T_SWAL) { h.root.p = [runX(t), 0, SWZ]; h.root.r = [0, -Math.PI / 2 + .35, 0]; runPose(h, t, 26); bookInHand(h); face = 'scream'; inSlot(cop, .62, 1, t); }
    else if (t < T_GONE) { const u = (t - T_SWAL) / (T_GONE - T_SWAL); const s0 = [RUN1[0], 0, SWZ]; late.push(() => { const s = slotW(); h.root.p = lerp3(s0, A3(s, [0, -.6, 0]), u * u); }); h.root.s = [1 - u * .7, 1 - u * .7, 1 - u * .7]; h.root.r = [-u * 1.2, Math.PI / 2, 0]; face = 'scream'; pose_(h, { sL: [-2.6, 0, .6], sR: [-2.6, 0, -.6] }); }
    else { h.root.visible = false; } }
  // L11: hops home, then BURP: both shot out
  if (i === 11) { const back = clamp((t - T_BACK) / (T_BURP - T_BACK - .1)); const bx = lerp(-5.4, BOXP[0], back), bz = lerp(SWZ - .2, BOXP[2], back);
    boxState({ p: [bx, 0, bz], yaw: back < 1 ? Math.PI / 2 - .5 : 0, hop: back < 1 ? hopAt(t, T_BACK, 3.2) : 0, eyes: t > T_BURP ? (t < T_BURP + .4 ? 0 : 1) : 1, look: [0, 0], mouth: t > T_BURP - .05 && t < T_BURP + .6 ? 1 : 0, bulge: back < 1 ? .1 : (t < T_BURP ? .15 : 0), tilt: t > T_BURP && t < T_BURP + .4 ? -.2 : 0 });
    if (t < T_BURP) { h.root.visible = false; cop.root.visible = false; }
    else { const d = t - T_BURP, f = clamp(d / .7); const s = A3(BOXP, [0, SLOTY, .6]); const HL = [0.6, 0, -.1], CL = [4.4, 0, -.2]; cop.root.visible = true;
      h.root.p = f < 1 ? arc(s, HL, f, 2.4) : HL; h.root.r = f < 1 ? [-f * 7, -.6, 0] : [0, yawCam(HL), 0]; face = f < 1 ? 'scream' : 'dizzy'; if (f < 1) pose_(h, { sL: [-2.6, 0, .8], sR: [-2.6, 0, -.8] }); else { h.root.s = d < .85 ? [1.15, .85, 1.15] : [1, 1, 1]; hips(h); h.wob = .4; }
      cop.root.p = f < 1 ? arc(s, CL, f, 2.0) : CL; cop.root.r = f < 1 ? [-f * 6, .5, 0] : [0, yawCam(CL), 0]; setFace(cop, f < 1 ? 'scream' : 'dizzy'); if (f >= 1) { sitPose(cop); cop.body.p = [0, -.85, 0]; cop.root.p = [CL[0], 0, CL[2]]; }
      PAGES.forEach((q, k) => { const e = d - hsh(k, 1) * .15; if (e < 0 || e > 1.2) return; q.visible = true; const a = hsh(k, 2) * 2.2 - 1.1 + 1.57; const v = 2 + hsh(k, 3) * 2.5; q.p = [s[0] + Math.cos(a) * v * e, Math.max(.05, s[1] + (2.5 + hsh(k, 4) * 2) * e - 5 * e * e), s[2] + Math.sin(a) * v * e * .6]; q.r = [e * 8 + k, e * 5, e * 7]; }); } }
  // L12: along with his book (BONK on the head, then in his hands)
  if (i === 12) { const HL = [0.6, 0, -.1], CL = [4.4, 0, -.2]; boxState({ eyes: 1, look: [-1, -.2], mouth: t > T_BOOK - .4 && t < T_BOOK ? .6 : 0 }); cop.root.visible = true; cop.root.p = CL; cop.root.r = [0, yawCam(CL), 0]; sitPose(cop); cop.body.p = [0, -.85, 0]; setFace(cop, 'dizzy');
    h.root.p = HL; h.root.r = [0, yawCam(HL), 0];
    if (t < T_BOOK) { const u = clamp((t - (T_BOOK - .55)) / .55); const s = A3(BOXP, [0, SLOTY, .6]); if (u > 0) late.push(() => { BOOK.visible = true; BOOK.p = arc(s, wp(h.head, [0, 1.1, 0]), u, 1.8); BOOK.r = [u * 12, u * 3, 0]; }); hips(h); face = 'dizzy'; }
    else if (t < T_BOOK + .45) { const d = t - T_BOOK; late.push(() => { BOOK.visible = true; BOOK.p = A3(wp(h.head, [0, 1.0, 0]), [0, -d * 1.2, .2]); BOOK.r = [1.4, 0, 0]; }); h.root.s = d < .15 ? [1.12, .86, 1.12] : [1, 1, 1]; face = 'dizzy'; pose_(h, { sL: [-1.4, 0, .4], sR: [-1.4, 0, -.4] }); }
    else { readPose(h); bookInHand(h); face = 'grin'; h.head.r = [.25, 0, 0]; } }
  // L13: new due date: yesterday
  if (i === 13 && t < T_SW) { const HL = [0.6, 0, -.1], CL = [4.4, 0, -.2]; boxState({ eyes: t > T_SW - .5 ? clamp((T_SW - t) / .3) : 1, look: [-1, -.2] }); h.root.p = lerp3(HL, HP, clamp((t - (T_SW - .5)) / .4)); h.root.r = [0, yawCam(h.root.p) - .25, 0]; readPose(h); bookInHand(h); h.head.r = [.3, -.2, 0];
    face = t < T_YD ? 'squint' : 'scream'; if (t > T_YD && t < T_SW - .4) { h.hat.p = A3(HAT0, [0, Math.abs(Math.sin(t * 14)) * .35, 0]); h.body.r = [-.1, 0, Math.sin(t * 30) * .05]; } else if (t >= T_SW - .4) face = 'worry';
    const u = clamp((t - (T_SW - .9)) / .4); cop.root.visible = u < 1; if (u <= 0) { cop.root.p = CL; cop.root.r = [0, yawCam(CL), 0]; sitPose(cop); cop.body.p = [0, -.85, 0]; setFace(cop, 'dizzy'); } else if (u < 1) { const p = zipTo(cop, CL, [14, 0, SWZ], u, 110); zipFx(t, p, [1, 0, 0]); } }
  setFace(h, face); }
