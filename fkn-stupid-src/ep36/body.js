// ===================== EP36 scene: THE ADVENT CALENDAR =====================
const HAT0 = hero.hat.p.slice(); const TOR0 = hero.torso.s.slice();
lamp.visible = false; HYD.forEach(n => n.visible = false);
scene.children.forEach(n => { if (!n.p) return; const [x, , z] = n.p;
  if (n.children && n.children.length === 3 && z < -3 && z > -7 && Math.abs(x) < 26) n.visible = false;
  if (Math.abs(z + 3.5) < .01 && Math.abs(x) < 26 && n.s && n.s[1] >= .4) n.visible = false;
  if (Math.abs(z + 3.04) < .01 && Math.abs(x) < 26) n.visible = false;
  if (n.p[0] > 10.4 && n.p[0] < 14.0 && z > -2.15 && z < -1.5) n.visible = false; });
const arc = (a, b, u, h) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + Math.sin(u * Math.PI) * h, lerp(a[2], b[2], u)];
// ---------- doors that open (with wreaths) ----------
function mkDoor(hx) { const hn = scene.children.find(n => n.p && Math.abs(n.p[0] - hx) < .01 && Math.abs(n.p[2] + 9.5) < .01 && n.children.length > 3); hn.children[2].visible = false;
  scene.add(B('#141218', [hx - 1.5, 1.05, -6.985], [1.06, 2.06, .02], { out: 0 })); const pv = new Node(null, null, [hx - 2.05, 0, -6.96]); pv.add(B('#6b4a36', [.55, 1.05, 0], [1.1, 2.1, .06], { out: .01 })); pv.add(B('#f0c44a', [.92, 1.0, .05], [.08, .08, .06], { out: 0 })); scene.add(pv);
  const wr = new Node(null, null, [.55, 1.62, .05]); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.283; wr.add(B(k % 3 ? '#2f7a3a' : '#3f9a48', [Math.cos(a) * .2, Math.sin(a) * .2, 0], [.13, .13, .07], { out: 0 })); } wr.add(B('#d8302c', [0, -.22, .03], [.12, .1, .05], { out: 0 })); pv.add(wr);
  return { pv }; }
const HDR = mkDoor(0), NDR = mkDoor(9.0), CDR = mkDoor(16.4), WDR = mkDoor(-9.0);
const setDoor = (d, a) => { d.pv.r = [0, a * 1.55, 0]; };
// ---------- the advent calendar ----------
texC('calhdr', 256, 64, (x, w, h) => { x.fillStyle = '#b8202a'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffd23a'; x.font = '900 40px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('ADVENT', w / 2, h / 2 + 2);
  for (const sx of [22, 234]) { x.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 7 : 16, a = j * Math.PI / 5 - Math.PI / 2; x.lineTo(sx + Math.cos(a) * r, 32 + Math.sin(a) * r); } x.closePath(); x.fill(); } });
for (let n = 1; n <= 24; n++) texC('cd' + n, 64, 64, (x, w, h) => { x.fillStyle = '#f6ead0'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8a24a'; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = '#a3141e'; x.font = '900 36px "Inter Display"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(String(n), w / 2, h / 2 + 2); });
const CALP = [1.25, 0, -5.9], CALY = .4;
const EAS = new Node(null, null, CALP, null, [0, CALY, 0]); scene.add(EAS); for (const sx of [-.5, .5]) EAS.add(B('#6b4a36', [sx, .75, -.06], [.07, 1.5, .07], { out: .01 }));
const LEGB = B('#6b4a36', [0, .7, -.45], [.07, 1.45, .07], { out: .01 }); LEGB.r = [.3, 0, 0]; EAS.add(LEGB);
const BRD = new Node(null, null, [0, 0, 0]); scene.add(BRD);
BRD.add(B('#b8202a', [0, 0, 0], [1.3, 1.75, .06], { out: .012 })); BRD.add(new Node('quad', { c: [1, 1, 1], tex: 'calhdr', spec: 0, rim: 0, out: 0 }, [0, .73, .032], [1.2, .28, 1]));
const ORD = [7, 15, 1, 20, 11, 3, 24, 9, 18, 2, 13, 5, 22, 16, 8, 19, 4, 12, 23, 6, 14, 10, 21, 17];
const DPV = [], DCH = []; ORD.forEach((n, k) => { const cx = -.45 + (k % 4) * .3, cy = .45 - Math.floor(k / 4) * .21;
  BRD.add(B('#2a1810', [cx, cy, .031], [.22, .17, .01], { out: 0 })); const ch = B('#6b3a1e', [cx, cy, .04], [.13, .1, .025], { out: .005 }); BRD.add(ch); DCH[n] = ch;
  const pv = new Node(null, null, [cx - .12, cy, .045]); pv.add(B('#f6ead0', [.12, 0, 0], [.24, .19, .015], { out: .004 })); pv.add(new Node('quad', { c: [1, 1, 1], tex: 'cd' + n, spec: 0, rim: 0, out: 0 }, [.12, 0, .009], [.22, .17, 1])); BRD.add(pv); DPV[n] = pv; });
const BRD_HOME = () => { BRD.p = [CALP[0], 1.35, CALP[2] + .02]; BRD.r = [-.08, CALY, 0]; BRD.s = [1, 1, 1]; };
const doorW = n => wp(DPV[n], [.12, 0, .05]);
// flying chocolates
const FCH = []; for (let k = 0; k < 24; k++) { const n = B('#6b3a1e', [0, 0, 0], [.13, .1, .04], { out: .005 }); n.visible = false; scene.add(n); FCH.push(n); }
const HCH = B('#6b3a1e', [0, -.12, .1], [.1, .08, .03], { out: .004 }); hero.armL.end.add(HCH);
// donuts
const mkDon = par => { const d = new Node(null, null, [0, -.12, .1]); d.add(new Node('cyl', { c: hex('#c98a4a'), out: .01 }, [0, 0, 0], [.3, .09, .3], [1.5708, 0, 0])); d.add(new Node('cyl', { c: hex('#f08aa8'), out: 0 }, [0, 0, .03], [.27, .05, .27], [1.5708, 0, 0])); d.add(new Node('cyl', { c: hex('#1b1b20'), out: 0 }, [0, 0, .045], [.09, .06, .09], [1.5708, 0, 0])); par.add(d); return d; };
const HDON = mkDon(hero.armR.end);
// box with the new calendar
const BOX = new Node(null, null, [0, 0, 0]); BOX.add(B('#b08a5a', [0, .45, 0], [1.4, .9, .5], { out: .012 })); BOX.add(B('#d8c08a', [0, .45, .26], [.3, .9, .01], { out: 0 })); BOX.add(B('#d8302c', [0, .91, 0], [1.42, .05, .1], { out: 0 })); scene.add(BOX);
// ---------- people ----------
const NB = man({ id: 'nb', shape: 'can', seed: 7, skin: '#e8b48f', shirt: '#e8b48f', pants: '#f4f1e8', shoe: '#e8b48f', hair: '#6b4a36' }); scene.add(NB.root);
const TWL = B('#f4f1e8', [0, .98, 0], [.66, .5, .44], { c2: hex('#9ad0e8'), pat: 5, ps: 6, out: .015 }); NB.body.add(TWL);
const TBR = new Node(null, null, [0, -.1, .08]); TBR.add(B('#4aa8e8', [0, 0, .1], [.04, .04, .26], { out: .004 })); TBR.add(B('#ffffff', [0, .03, .22], [.05, .04, .06], { out: 0 })); NB.armR.end.add(TBR);
const FOAM = B('#ffffff', [0, .27, .27], [.2, .08, .05], { out: .004 }); NB.head.add(FOAM);
const P2 = man({ id: 'pilot', shape: 'disc', seed: 3, skin: '#f0cdb4', shirt: '#e8a8c8', stripe: '#d898b8', pants: '#5a4a6a', shoe: '#f4f1e8' }); scene.add(P2.root);
const P3 = man({ id: 'nb', shape: 'can', seed: 11, skin: '#c89070', shirt: '#7ab0d8', pants: '#3a3a44', shoe: '#2a2a30' }); scene.add(P3.root);
const PEOPLE = [hero, cop, NB, P2, P3];
const H0 = [0.35, 0, -5.5];
const HDP = [-1.3, 0, -6.3], ND = [7.7, 0, -6.3], CD = [15.1, 0, -6.3], WD_ = [-10.3, 0, -6.3];
const HIN = [-1.5, 0, -7.6], NIN = [7.5, 0, -7.6], CIN = [14.9, 0, -7.6], WIN = [-10.5, 0, -7.6];
const LANE = -5.0, SW = .3;
// ---------- poses ----------
const rage = (h, t) => { pose_(h, { sL: [-.4 + Math.sin(t * 30) * .5, 0, 1.3], sR: [-.4 - Math.sin(t * 30) * .5, 0, -1.3], eL: [-.5, 0, 0], eR: [-.5, 0, 0] }); h.wob = .55; };
const reachCal = (h, k = 1) => pose_(h, { sL: [-.9 * k, 0, 1.15 * k], eL: [-.35 * k, 0, 0] });
const oath = h => pose_(h, { sR: [-2.5, 0, -.25], eR: [-.2, 0, 0], sL: [-.6, 0, .15], eL: [-1.6, 0, 0] });
const lookAround = (m, t) => { m.head.r = [0, Math.sin(t * 7) * .8, 0]; };
function zipTo(m, a, b, u, sp = 80) { const p = lerp3(a, b, clamp(u)); m.root.p = p; m.root.r = [0, yawOf(a, b), 0]; wheelRun(m, u * 10, sp, .7); return p; }
function zipFx(t, p, dir) { const d = norm(dir); late.push(() => stream(t, A3(p, [-d[0] * .5, 1.3, -d[2] * .5]), [-d[0], 0, -d[2]], 4, 0, 16, .8, 2.5, .5)); }
const zipPath = (m, pts, u, sp = 80) => { const n = pts.length - 1; const s = clamp(u) * n; const k = Math.min(n - 1, Math.floor(s)); const p = zipTo(m, pts[k], pts[k + 1], s - k, sp); return [p, sub(pts[k + 1], pts[k])]; };
// ---------- timing ----------
const T_O1 = WD.one0 - .15, T_O2 = WD.two - .15, T_3A = WD.all3 - .1, T_3B = WD.doors3 + .3;
const T_NZ = WD.opened5 - .2, T_NOP = WD.door5 - .2, T_SCR = WD.towel + .1, T_SLAM = pend(6) - .35;
const T_CZ = P[7] + .05, T_COP = WD.cop7 - .3, T_YOINK = WD.close + .05;
const T_EAT = WD.eating13, T_CRAM = WD.fucking3 - .2;
const T_BOX = WD.bought - .1, T_OPEN = WD.new15 + .25, T_HANG = WD.new15 + .75, T_SW = WD.swore - .15;
const door3 = ORD.filter(n => n > 2).sort((a, b) => a - b); const T3 = n => T_3A + (n - 3) / 21 * (T_3B - T_3A);
const openAt = n => n === 1 ? T_O1 : n === 2 ? T_O2 : T3(n);
function calState(t, fresh) { for (let n = 1; n <= 24; n++) { const o = fresh ? 0 : eout(clamp((t - openAt(n)) / .18)); DPV[n].r = [0, -o * 1.9, 0]; DCH[n].visible = fresh || t < openAt(n) + .15; } }
// ---------- loop intro (also the tail of L15 with negative t) ----------
function intro(t) { const h = hero; BRD_HOME(); calState(t, t < 0); h.root.p = H0.slice(); h.root.r = [0, CALY, 0]; let face = 'neutral';
  if (t < -.5) { oath(h); face = 'closed'; h.head.r = [-.15, 0, 0]; }
  else if (t < T_O1 - .55) { const u = clamp((t + .5) / .5); pose_(h, { sR: [-2.5 * (1 - u), 0, -.25], eR: [-.2 * (1 - u), 0, 0] }); h.head.r = [0, Math.sin(t * 1.5) * .15 + .2, 0]; }
  else if (t < T_O1) { reachCal(h, clamp((t - T_O1 + .55) / .45)); h.head.r = [0, .55, 0]; face = 'squint'; }
  else { const u = clamp((t - T_O1 - .25) / .5); reachCal(h, 1 - u); h.head.r = [0, .55 * (1 - u), 0]; face = u > .6 ? 'wide' : 'squint'; if (u > .3) pose_(h, { sL: [-1.5 * u, 0, .3 + .8 * (1 - u)], eL: [-1.1 * u, 0, 0] }); if (t > T_O1 + .2) { DCH[1].visible = false; HCH.visible = true; } }
  return face; }
function hideAll() { for (const m of PEOPLE) { resetPose(m); m.root.visible = false; m.root.s = [1, 1, 1]; } hero.root.visible = true; hero.hat.visible = true; hero.hat.p = HAT0.slice(); hero.hat.r = [0, 0, -.32]; hero.torso.s = TOR0.slice(); cop.head.s = [1, 1, 1];
  puffs.forEach(p => p.visible = false); STRK.forEach(s => s.visible = false); FCH.forEach(f => f.visible = false); DON.visible = false; HDON.visible = false; HCH.visible = false; BOX.visible = false; pcar.root.visible = false; NB.phone.visible = false; BRD.visible = true; EAS.visible = true; BRD_HOME();
  for (const d of [HDR, NDR, CDR, WDR]) setDoor(d, 0); TBR.visible = true; FOAM.visible = true; }
function stage(t) { const L = lighting(t); skyUpdate(t, L); lookUpdate(t, L); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); core(t); for (const m of PEOPLE) if (m.root.visible) applyNoodle(m, t); late.forEach(f => f()); return L; }
const bloat = (h, k) => { h.torso.s = [TOR0[0] * (1 + .7 * k), TOR0[1] * (1 + .1 * k), TOR0[2] * (1 + .9 * k)]; };
function core(t) { late = []; const i = ph(t); hideAll(); const h = hero; let face = 'neutral';
  if (i === 0) face = intro(t);
  // L1: one tiny chocolate (holds it up, eats it)
  if (i === 1) { calState(t); h.root.p = H0.slice(); h.root.r = [0, CALY, 0]; const te = WD.choc1 + .45;
    if (t < te) { HCH.visible = true; pose_(h, { sL: [-1.5, 0, .3], eL: [-1.1, 0, 0] }); h.head.r = [.15, 0, 0]; face = t < WD.tiny + .2 ? 'squint' : 'wide'; }
    else { const u = clamp((t - te) / .25); pose_(h, { sL: [-1.5 - u * .9, 0, .3 - u * .3], eL: [-1.1 - u * .5, 0, 0] }); HCH.visible = u < .8; face = u < 1 ? 'talk' : (Math.sin(t * 14) > 0 ? 'grin' : 'closed'); } }
  // L2: door two
  if (i === 2) { calState(t); h.root.p = H0.slice(); h.root.r = [0, CALY, 0]; if (t < T_O2 + .3) { reachCal(h, clamp((t - P[2]) / .3)); face = 'squint'; h.head.r = [0, .5, 0]; } else { const u = clamp((t - T_O2 - .3) / .3); pose_(h, { sL: [-.9 - u * 1.5, 0, 1.1 - u * .8], eL: [-.35 - u * 1.2, 0, 0] }); face = u < 1 ? 'talk' : 'grin'; if (t > T_O2 + .45) h.body.p = [0, Math.abs(Math.sin(t * 9)) * .12, 0]; } }
  // L3: all twenty-four: doors flap open, chocolates stream into his mouth, he bloats
  if (i === 3) { calState(t); h.root.p = H0.slice(); h.root.r = [0, CALY, 0];
    if (t < T_3B + .2) { reachCal(h, 1); h.sL.r = [-.9 + Math.sin(t * 40) * .35, Math.sin(t * 33) * .2, 1.1 + Math.sin(t * 27) * .3]; h.wob = .5; face = Math.sin(t * 30) > 0 ? 'talk' : 'grin'; h.head.r = [0, .35 + Math.sin(t * 20) * .15, 0]; }
    else { pose_(h, { sL: [.2, 0, .9], sR: [.2, 0, -.9], eL: [-.4, 0, 0], eR: [-.4, 0, 0] }); face = 'closed'; h.body.r = [-.15, 0, Math.sin(t * 4) * .1]; }
    bloat(h, eout(clamp((t - T_3A) / (T_3B - T_3A + .3))));
    if (t > WD.fucking1 - .1) { h.root.p = A3(H0, [0, Math.abs(Math.sin(t * 10)) * .25, 0]); }
    late.push(() => { const M = wp(h.head, [0, .33, .15]); door3.forEach((n, k) => { const d = t - T3(n) - .05; if (d < 0 || d > .3) return; const f = FCH[k]; f.visible = true; f.p = arc(doorW(n), M, d / .3, .5); f.r = [d * 20, d * 15, 0]; }); }); }
  // L4: twenty-three days to go: sits in front of the empty calendar, bloated, sad
  if (i === 4) { calState(t); h.root.p = [0.5, -.45, -4.7]; h.root.r = [0, CALY - .2, 0]; sitPose(h); bloat(h, 1 - clamp((t - P[4]) / 3) * .6); pose_(h, { sL: [-.3, 0, .3], sR: [-.3, 0, -.3], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); h.body.r = [.1, 0, 0]; h.head.r = [-.1, 0, 0]; face = 'worry'; h.wob = .15; }
  // L5: zips to the neighbor's door and opens it
  if (i === 5) { calState(t); if (t < T_NZ) { h.root.p = H0.slice(); h.root.r = [0, Math.PI / 2, 0]; face = 'grin'; h.head.r = [0, -.4, 0]; bloat(h, .4); }
    else if (t < T_NOP) { const p = zipTo(h, H0, [6.3, 0, -6.1], (t - T_NZ) / (T_NOP - T_NZ)); zipFx(t, p, [1, 0, 0]); dust(t, p); face = 'grin'; }
    else { h.root.p = [6.3, 0, -6.1]; h.root.r = [0, 2.0, 0]; const u = eout(clamp((t - T_NOP) / .25)); setDoor(NDR, u); pose_(h, { sR: [-1.3 + u * .4, 0, -.2], eR: [-.3, 0, 0] }); face = 'grin'; if (u > .6) { NB.root.visible = true; NB.root.p = [7.5, 0, -6.6]; NB.root.r = [0, -.25, 0]; setFace(NB, 'closed'); pose_(NB, { sR: [-1.9 + Math.sin(t * 30) * .15, 0, .25], eR: [-1.6, Math.sin(t * 30) * .4, 0] }); } } }
  // L6: no chocolate: the neighbor in a towel, brushing his teeth -> screams, slams the door
  if (i === 6) { calState(t); h.root.p = [6.2, 0, -5.9]; h.root.r = [0, 1.0, 0]; h.head.r = [0, .45, 0]; face = t < T_SCR ? 'squint' : 'wide';
    const o = t < T_SLAM ? 1 : 1 - clamp((t - T_SLAM) / .12); NB.root.visible = o > .05; setDoor(NDR, o); NB.root.p = [7.5, 0, t < T_SLAM ? -6.6 : -6.6 - clamp((t - T_SLAM) / .1) * .8]; NB.root.r = [0, .6, 0];
    if (t < T_SCR) { pose_(NB, { sR: [-1.9 + Math.sin(t * 30) * .15, 0, .25], eR: [-1.6, Math.sin(t * 30) * .4, 0] }); setFace(NB, 'closed'); NB.head.r = [0, Math.sin(t * 6) * .1, 0]; }
    else { setFace(NB, 'scream'); rage(NB, t); NB.root.p = A3(NB.root.p, [0, Math.abs(Math.sin(t * 13)) * .35, 0]); h.body.r = [-.25, 0, 0]; pose_(h, { sL: [-.3, 0, .9], sR: [-.3, 0, -.9] }); }
    if (t > T_SLAM + .1) { face = 'closed'; h.hat.p = A3(HAT0, [0, Math.max(0, Math.sin((t - T_SLAM - .1) * 8)) * .4, 0]); } }
  // L7: next door: the cop, eating a donut
  if (i === 7) { calState(t); if (t < T_COP) { const u = (t - T_CZ) / (T_COP - T_CZ); const p = zipTo(h, [6.2, 0, -5.9], [13.6, 0, -6.1], u); zipFx(t, p, [1, 0, 0]); dust(t, p); face = 'grin'; }
    else { h.root.p = [13.6, 0, -6.1]; h.root.r = [0, 1.1, 0]; h.head.r = [0, .5, 0]; const u = eout(clamp((t - T_COP) / .25)); setDoor(CDR, u); pose_(h, { sR: [-1.3 + u * .4, 0, -.2], eR: [-.3, 0, 0] }); face = 'wide'; }
    if (t > T_COP + .1) { cop.root.visible = true; DON.visible = true; cop.root.p = [14.9, 0, -6.7]; cop.root.r = [0, .45, 0]; const c = Math.sin(t * 16); pose_(cop, { sR: [-1.8 + c * .15, 0, .1], eR: [-1.2, 0, 0] }); setFace(cop, c > 0 ? 'talk' : 'closed'); cop.body.r = [0, 0, Math.sin(t * 5) * .05]; } }
  // L8: close enough: yoink, gulp
  if (i === 8) { calState(t); setDoor(CDR, 1); h.root.p = [13.6, 0, -6.1]; cop.root.visible = true; cop.root.p = [14.9, 0, -6.7]; cop.root.r = [0, .45, 0];
    if (t < T_YOINK) { h.root.r = [0, 1.1, 0]; h.head.r = [0, .5, 0]; DON.visible = true; pose_(cop, { sR: [-1.8, 0, .1], eR: [-1.2, 0, 0] }); setFace(cop, 'talk'); face = 'squint'; pose_(h, { sR: [-1.2, 0, -.1] }); }
    else { const u = clamp((t - T_YOINK) / .2); pose_(cop, { sR: [-1.4, 0, .1], eR: [-.4, 0, 0] }); setFace(cop, 'wide'); HDON.visible = t < T_YOINK + .45; h.root.r = [0, 1.1 - u * .6, 0]; pose_(h, { sR: [-1.2 - u * 1.4, 0, -.1], eR: [-1.2 * u, 0, 0] }); face = t < T_YOINK + .45 ? 'talk' : 'grin'; if (t > T_YOINK + .45) bloat(h, .35); } }
  // L9: the cop chases him at light speed (overshoots, comes back)
  if (i === 9) { setDoor(CDR, 1); calState(t); const u = clamp((t - P[9]) / (pend(9) - P[9])); const [hp, hd] = zipPath(h, [[13.6, 0, -6.1], [13, 0, SW], [2, 0, SW]], u, 70); zipFx(t, hp, hd); dust(t, hp); face = 'scream'; bloat(h, .35);
    cop.root.visible = true; const cu = clamp((t - P[9] - .25) / (pend(9) - P[9] - .25)); const [cp, cd] = zipPath(cop, [[14.9, 0, -6.7], [14, 0, SW + .4], [-14, 0, SW + .4], [4, 0, SW + .4]], cu, 120); zipFx(t, cp, cd); dust(t, cp); setFace(cop, 'squint'); cop.wob = .5; }
  // L10: hides behind a door (house -7.4), the cop zooms past in the yard
  if (i === 10) { calState(t); const ta = P[10] + .45, tb = WD.street + .1;
    if (t < ta) { const p = zipTo(h, [-3, 0, LANE], [WD_[0] + .2, 0, -6.4], (t - P[10]) / .45); zipFx(t, p, [-1, 0, 0]); dust(t, p); face = 'scream'; setDoor(WDR, clamp((t - ta + .15) / .15)); }
    else if (t < tb) { const u = clamp((t - ta) / .2); h.root.p = lerp3([WD_[0] + .2, 0, -6.4], WIN, u); h.root.r = [0, Math.PI, 0]; setDoor(WDR, 1 - clamp((t - ta - .2) / .15)); h.root.visible = u < 1; face = 'scream'; }
    else { setDoor(WDR, .35); h.root.p = [-10.35, 0, -7.05]; h.root.r = [0, .2, 0]; face = 'squint'; lookAround(h, t); }
    const cu = (t - ta - .1) / .6; if (cu > 0 && cu < 1) { cop.root.visible = true; const p = zipTo(cop, [4, 0, LANE], [-20, 0, LANE], cu, 120); zipFx(t, p, [-1, 0, 0]); dust(t, p); setFace(cop, 'squint'); }
    const cu2 = (t - tb - .15) / .6; if (cu2 > 0 && cu2 < 1) { cop.root.visible = true; const p = zipTo(cop, [-20, 0, LANE + .6], [6, 0, LANE + .6], cu2, 120); zipFx(t, p, [1, 0, 0]); dust(t, p); setFace(cop, 'squint'); } }
  // L11: every door, every screaming neighbor: doors flap, screamers, hero + cop zip along the yards
  if (i === 11) { calState(t); const sc = (m, d, IN, OUT, ph0) => { const o = Math.abs(Math.sin((t - P[11]) * 7 + ph0)); setDoor(d, o); m.root.visible = true; m.root.p = lerp3(IN, A3(OUT, [0, 0, -.1]), Math.min(1, o * 1.3)); m.root.r = [0, 0, 0]; setFace(m, 'scream'); rage(m, t + ph0); m.root.p = A3(m.root.p, [0, Math.abs(Math.sin(t * 12 + ph0)) * .3, 0]); };
    sc(P3, CDR, CIN, CD, 0); sc(NB, NDR, NIN, ND, 1.3); sc(P2, WDR, WIN, WD_, 2.1); TBR.visible = false; FOAM.visible = false;
    const n = (t - P[11]) * 1.4; const k = Math.floor(n), f = n - k; const A = [17, 0, LANE], Bp = [5, 0, LANE]; const a = k % 2 ? Bp : A, b = k % 2 ? A : Bp;
    const hp = zipTo(h, a, b, eio(f), 110); zipFx(t, hp, sub(b, a)); face = 'scream'; const cf = clamp(f - .12); const cp = zipTo(cop, a, b, eio(cf), 120); cop.root.p = A3(cp, [0, 0, -.6]); cop.root.visible = true; zipFx(t, cop.root.p, sub(b, a)); setFace(cop, 'squint'); }
  // L12: the last door was his own: he zips home, opens it with a grin
  if (i === 12) { calState(t); const ta = P[12] + .55; if (t < ta) { const [p, pd] = zipPath(h, [[10, 0, -4.2], [-0.2, 0, -4.5], [HDP[0] + .8, 0, -6.0]], (t - P[12]) / .55); zipFx(t, p, pd); dust(t, p); face = 'scream'; }
    else { h.root.p = [HDP[0] + .8, 0, -6.0]; h.root.r = [0, Math.PI - .5, 0]; const u = eout(clamp((t - ta - .3) / .3)); pose_(h, { sR: [-1.3, 0, -.2] }); face = 'grin'; if (t > ta + .3) setDoor(HDR, u); h.body.r = [0, -.4, 0]; } }
  // L13/L14: inside: the cop, eating the advent calendar; then crams the whole thing in
  if (i === 13 || i === 14) { setDoor(HDR, 1); cop.root.visible = true; cop.root.p = [-1.5, 0, -6.95]; cop.root.r = [0, .3, 0];
    const chew = Math.sin(t * 18); pose_(cop, { sL: [-1.25, 0, .35], sR: [-1.25, 0, -.35], eL: [-.7, 0, 0], eR: [-.7, 0, 0] });
    const cram = eio(clamp((t - T_CRAM) / .7)); const bite = i === 13 ? clamp((t - T_EAT) / (pend(13) - T_EAT)) * .35 : .35 + cram * .65;
    late.push(() => { const M = wp(cop.head, [0, .3, .2]); const hand = wp(cop.armL.end, [0, -.05, 0]), hand2 = wp(cop.armR.end, [0, -.05, 0]); const mid = lerp3(hand, hand2, .5); const k = 1 - bite; const p = lerp3(A3(mid, [0, -.2, .32]), M, i === 14 ? cram : 0);
      BRD.p = p; BRD.r = [-.25, .3, Math.sin(t * 9) * .08]; BRD.s = [Math.max(.02, k * .6), Math.max(.02, k * .6), .6]; BRD.visible = k > .05; });
    for (let n = 1; n <= 24; n++) { DPV[n].r = [0, -1.9, 0]; DCH[n].visible = false; }
    setFace(cop, i === 14 && t > T_CRAM + .8 ? 'grin' : chew > 0 ? 'talk' : 'closed'); const pf = i === 14 ? eout(clamp((t - T_CRAM - .4) / .4)) : 0; cop.head.s = [1 + pf * .35, 1, 1 + pf * .5];
    h.root.p = [-0.1, 0, -5.7]; h.root.r = [0, .35, 0]; h.head.r = [0, -1.0, 0]; bloat(h, .2);
    if (i === 13) { face = t < WD.cop13 ? 'grin' : 'wide'; pose_(h, { sR: [-1.5, 0, .6], eR: [0, 0, 0], sL: [-.3, 0, .6] }); h.body.r = [-.15, 0, 0]; if (t > WD.cop13 && t < WD.cop13 + .35) h.root.p = A3(h.root.p, [0, Math.sin((t - WD.cop13) / .35 * Math.PI) * .7, 0]); }
    else { face = 'scream'; rage(h, t); h.head.r = [0, -.6, 0]; h.root.p = A3(h.root.p, [0, Math.abs(Math.sin(t * 11)) * .5, 0]); } }
  // L15: cop zooms off (full), a box drops, new calendar on the easel; then the oath (intro with negative t)
  if (i === 15) { if (t >= T_SW) { face = intro(t - T_END); }
    else { setDoor(HDR, 1 - clamp((t - P[15] - .6) / .2)); const cu = (t - P[15]) / .55; if (cu < 1) { cop.root.visible = true; cop.head.s = [1.35, 1, 1.5]; const [cp, cd] = zipPath(cop, [[-1.5, 0, -6.95], [-1.4, 0, SW], [-18, 0, SW]], cu, 100); zipFx(t, cp, cd); dust(t, cp); setFace(cop, 'grin'); }
      h.root.p = [0.3, 0, -5.3]; h.root.r = [0, CALY, 0]; face = 'squint'; BRD.visible = t > T_OPEN; calState(t, true);
      if (t > T_BOX) { BOX.visible = t < T_OPEN + .1; const u = clamp((t - T_BOX) / .3); BOX.p = [CALP[0], (1 - u * u) * 7 + (u >= 1 ? Math.abs(Math.sin((t - T_BOX - .3) * 14)) * .25 * Math.max(0, 1 - (t - T_BOX - .3) * 3) : 0), CALP[2] + .5]; BOX.r = [0, CALY, 0]; face = u < 1 ? 'wideup' : 'grin'; }
      if (t > T_OPEN) { burst(T_OPEN, t, [CALP[0], .7, CALP[2] + .5], [.75, .62, .45], 0, 10, 1.2, 1.2); const u = eout(clamp((t - T_OPEN) / .4)); BRD.p = [CALP[0], lerp(.6, 1.35, u), CALP[2] + .02]; face = 'grin'; pose_(h, { sL: [-.3, 0, 1.0], sR: [-.3, 0, -1.0], eL: [-.6, 0, 0], eR: [-.6, 0, 0] }); h.body.p = [0, Math.abs(Math.sin(t * 9)) * .15, 0]; }
      h.root.p = lerp3([0.3, 0, -5.3], H0, clamp((t - T_HANG) / .4)); } }
  setFace(h, face); }
