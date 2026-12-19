// Episode 119 (classic format, LOOK2): rush hour, stuck behind a tram - its back opens up like a garage, a ramp comes down, and it swallows your car.
// wrong: honk, reverse -> the door snaps shut halfway, your car sticks out like a tongue, the tram drives off -> you swing like a tail round the slalom tracks
//        through the market square: bins, a news stand, a hot dog cart -> parked at the depot between tram 7 and tram 8: you're tram number 7 1/2.
// right: engine off, window down, stamp your ticket -> sit back, the tram glides past the whole jam -> passengers wave, a boy hands you a pretzel ->
//        ding ding, your stop, ramp down, you roll out -> the conductor gives you your very own tram bell.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, makeLandscape, plane, box, asphaltTex, instanced, grassMat,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: main street along z, the tram drives to -z on the track at x = 0, jam lanes at x = +-4. Plaza set at x = PX, depot set at x = DX.

// ---------------- timing ----------------
const tTram = WT('hook1', 'tram');
const tThen = S('hook2').start, tOpens = WT('hook2', 'opens'), tGarage = WT('hook2', 'garage'), tRamp = WT('hook2', 'ramp'), tDown = WT('hook2', 'down'), tSwal = WT('hook2', 'swallows'), tCar = WT('hook2', 'car'), tWhat = WT('hook2', 'what'), tQ1 = S('wrong1').start - 0.1;
const tHonk = WT('wrong1', 'honk'), tRev = WT('wrong1', 'reverse'), tGet = WT('wrong1', 'get');
const tW2 = S('wrong2').start, tSnap = WT('wrong2', 'snaps'), tHalf = WT('wrong2', 'halfway'), tStuck = WT('wrong2', 'stuck'), tTongue = WT('wrong2', 'tongue'), tDrives = WT('wrong2', 'drives');
const tW3 = S('wrong3').start, tSwing = WT('wrong3', 'swing'), tBins = WT('wrong3', 'bins'), tNews = WT('wrong3', 'news'), tHot = WT('wrong3', 'hot'), tCart = WT('wrong3', 'cart'), tAndD = WT('wrong3', 'and'), tDepot = WT('wrong3', 'depot'), tYoure = WT('wrong3', "you're"), tSeven = WT('wrong3', 'seven'), tHalf2 = WT('wrong3', 'half');
const tProp = WT('right1', 'properly');
const tEng = WT('right2', 'engine'), tWin = WT('right2', 'window'), tStamp = WT('right2', 'stamp'), tTicket = WT('right2', 'ticket');
const tR3 = S('right3').start - 0.15, tSit = WT('right3', 'sit'), tGlides = WT('right3', 'glides'), tJam = WT('right3', 'jam');
const tR4 = S('right4').start - 0.15, tPass = WT('right4', 'passengers'), tWave = WT('right4', 'wave'), tBoy = WT('right4', 'boy'), tHands = WT('right4', 'hands'), tPretz = WT('right4', 'pretzel');
const tR5 = S('right5').start - 0.15, tDing = WT('right5', 'ding'), tStop = WT('right5', 'stop'), tRamp5 = WT('right5', 'ramp'), tComes5 = WT('right5', 'comes'), tRoll = WT('right5', 'roll');
const tR6 = S('right6').start - 0.15, tCond = WT('right6', 'conductor'), tGives = WT('right6', 'gives'), tBell = WT('right6', 'bell');
const tR7 = S('right7').start - 0.25, tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const isRight = t => t > tRew0 + 0.5;
const tPlaza = tW3 - 0.06, tDep = tAndD - 0.12; // set cuts (wrong branch)
const PX = 6000, DX = -6000;

// ---------------- tram geometry constants ----------------
const LS = 9, G = 0.7, FH = 0.38, TW = 2.65, HW = TW / 2, WB = 1.05, WTOP = 2.55, RT = 3.05, DOORT = 2.72, RL = 2.6;
const SF0 = 130; // main path s of the tram front at rest (path starts at z = +100) -> front z = -30
const DT = 0.005;
function table(t0, t1, v) { const n = Math.ceil((t1 - t0) / DT) + 2, Z = new Float32Array(n); for (let i = 1; i < n; i++) Z[i] = Z[i - 1] + v(t0 + (i - 0.5) * DT) * DT; return t => { const u = clamp((t - t0) / DT, 0, n - 1.001), i = Math.floor(u); return lerp(Z[i], Z[i + 1], u - i); }; }
const vW = t => 9 * ramp(t, tDrives - 0.1, tDrives + 1.6);
const DW = table(0, tRew0 + 1, vW);
const vR = t => 12.5 * ramp(t, tSit - 0.1, tGlides + 0.6) * (1 - ramp(t, tStop - 2.4, tStop + 0.25));
const DR = table(tRew1, TOTAL + 1, vR);
const sMain = t => SF0 + (isRight(t) ? DR(Math.max(t, tRew1)) : DW(Math.min(t, tRew0 + 0.5)));
const ZrOf = s => 100 - s + 3 * LS + 2 * G; // rear end z for a front s on the main path
const ZR_STOP = ZrOf(SF0 + DR(TOTAL));
console.warn('ZR_STOP', ZR_STOP.toFixed(1), 'Zr0', ZrOf(SF0).toFixed(1));

// ---------------- paths ----------------
function polyPath(pts) { const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, cum, len: cum[cum.length - 1] }; }
function pAt(P, s) { s = clamp(s, 0, P.len - 1e-4); let lo = 0, hi = P.cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P.cum[m] <= s) lo = m; else hi = m; } const a = P.pts[lo], b = P.pts[hi], u = (s - P.cum[lo]) / Math.max(1e-6, P.cum[hi] - P.cum[lo]); return [lerp(a[0], b[0], u), lerp(a[1], b[1], u)]; }
const MAIN = polyPath([[0, 100], [0, -700]]);
const SLX = 3.2, SLL = 21, SLZ0 = 20; // plaza slalom: amplitude, wavelength, start z (plaza-local)
const PLZ = (() => { const p = []; for (let z = 90; z >= -260; z -= 0.4) { const d = Math.max(0, SLZ0 - z); p.push([SLX * Math.sin(2 * PI * d / SLL) * ramp(d, 0, 10), z]); } return polyPath(p); })();
const sPlaza = t => 64 + 10.5 * (t - tPlaza);
function tramPose(P, sF, ox = 0) { // -> [{x, z, h}] per section (centre on the floor plane), plus joints
  const out = []; for (let k = 0; k < 3; k++) { const f = pAt(P, sF - k * (LS + G)), b = pAt(P, sF - k * (LS + G) - LS); out.push({ x: (f[0] + b[0]) / 2 + ox, z: (f[1] + b[1]) / 2, h: Math.atan2(-(f[0] - b[0]), -(f[1] - b[1])), f, b }); } return out; }

// ---------------- world: main street ----------------
scene.background = new THREE.Color('#8fcbf5');
const inWorld = new THREE.Group(); scene.add(inWorld); const n0 = scene.children.length;
makeLandscape({ avoid: (x, z) => Math.abs(x) < 70 || z < -560 || z > 430, fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 70, seed: 119, trees: 600, near: [0, -300, 140, 700] });
scene.children.slice(n0).forEach(o => inWorld.add(o));
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const gp = (...a) => { const m = plane(...a); inWorld.add(m); return m; };
const asM = L('#ffffff', { map: asphaltTex, emissive: '#2c2f33', emissiveIntensity: 1, ...ofs(2) }), wl = L('#ffffff', ofs(4)), yl = L('#ffd21f', ofs(4));
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const dkM = STD('#33383f', { roughness: 0.7 }), stM = STD('#a9afb8', { metalness: 0.8, roughness: 0.3 }), railM = STD('#c9ced6', { metalness: 0.9, roughness: 0.25, ...ofs(5) });
const paveT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#cfc8bb'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(90,80,70,0.35)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(0, i * 64); g.lineTo(w, i * 64); g.stroke(); g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64, h); g.stroke(); } }, true);
const paveM = L('#ffffff', { map: paveT, ...ofs(2) });
const Z0 = -560, Z1 = 420;
gp(-7, 7, Z0, Z1, asM, 0.03, 10);
for (const s of [-1, 1]) { gp(s > 0 ? 7 : -10.5, s > 0 ? 10.5 : -7, Z0, Z1, paveM, 0.16, 6); ad(new THREE.BoxGeometry(0.25, 0.16, Z1 - Z0), L('#b9b3a6'), s * 7.1, 0.08, (Z0 + Z1) / 2, inWorld, false);
  for (let z = Z0; z < Z1; z += 9) gp(s * 2.1 - 0.08, s * 2.1 + 0.08, z, z + 4.5, yl, 0.04, 4); }
for (const x of [-0.72, 0.72]) { gp(x - 0.05, x + 0.05, Z0, Z1, railM, 0.045, 4); gp(x - 0.11, x - 0.06, Z0, Z1, L('#2a2c30', ofs(4)), 0.04, 4); }
// town houses
const HC = ['#f2d6a2', '#e9a98b', '#c9dbe8', '#f4efe4', '#b9d3a8', '#e7c3d0', '#f0c27a', '#d7cbb8'];
const facT = HC.map((c, ci) => canvasTex(512, 1024, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); const R = rng(ci + 3); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(80,60,40,${R() * 0.05})`; g.fillRect(R() * w, R() * h, 2 + R() * 30, 2 + R() * 6); }
  g.fillStyle = '#2b3440'; g.fillRect(0, h - 170, w, 170); g.fillStyle = ['#c0392b', '#2e7d5b', '#2f6db0', '#d98c1a'][ci % 4]; g.fillRect(0, h - 200, w, 34);
  g.fillStyle = 'rgba(190,225,245,0.6)'; for (let k = 0; k < 3; k++) g.fillRect(30 + k * 160, h - 150, 130, 120);
  for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) { const x = 52 + k * 160, y = 90 + r * 190; g.fillStyle = '#f7f3ea'; g.fillRect(x - 10, y - 10, 108, 148); g.fillStyle = '#3d5163'; g.fillRect(x, y, 88, 128); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x + 8, y + 8, 30, 112); g.fillStyle = '#f7f3ea'; g.fillRect(x + 41, y, 6, 128); g.fillStyle = ['#7a4a2a', '#4a6a3a', '#5a5a6a'][ci % 3]; g.fillRect(x - 14, y + 128, 116, 12); } }));
const roofM = STD('#8a4a3a', { roughness: 0.8 }), roofM2 = STD('#5a5f68', { roughness: 0.8 });
function house(side, z0, w, h, ci) { const d = 10, x = side * (10.5 + d / 2); const fm = L('#ffffff', { map: facT[ci] }), sm = L(HC[ci]);
  const mats = side > 0 ? [sm, fm, sm, sm, sm, sm] : [fm, sm, sm, sm, sm, sm]; const m = new THREE.Mesh(new THREE.BoxGeometry(d, h, w), mats); m.position.set(x, h / 2, z0 + w / 2); m.castShadow = true; m.receiveShadow = true; inWorld.add(m);
  const fx = side * 10.5; fm.map.repeat.set(1, 1); // facade texture faces the street (x = 0)
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.3, 0); sh.lineTo(0, 3.2 + (ci % 3) * 0.6); sh.lineTo(d / 2 + 0.3, 0); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: w, bevelEnabled: false }); const r = new THREE.Mesh(rg, ci % 2 ? roofM : roofM2); r.position.set(x, h, z0); r.castShadow = true; inWorld.add(r); }
{ const R = rng(19); for (const side of [-1, 1]) { let z = Z0; while (z < Z1) { const w = 7 + R() * 4.5; house(side, z, w, 11 + R() * 6, Math.floor(R() * 8)); z += w; } } }
// overhead wire + span wires + poles
const WIRE = new THREE.Group(); inWorld.add(WIRE); const wireM = STD('#2a2c30', { roughness: 0.5 }); const WY = 5.7;
ad(new THREE.BoxGeometry(0.03, 0.03, Z1 - Z0), wireM, 0, WY, (Z0 + Z1) / 2, WIRE, false);
for (let z = Z0 + 10; z < Z1; z += 32) { ad(new THREE.BoxGeometry(19, 0.025, 0.025), wireM, 0, WY + 0.25, z, WIRE, false); for (const s of [-1, 1]) ad(cyl(0.11, 7.4, 10), STD('#4b5560', { metalness: 0.5 }), s * 9.6, 3.7, z, inWorld); }
// tram stop (right branch) at the stop position
const STOPG = new THREE.Group(); STOPG.position.z = ZR_STOP - 14; inWorld.add(STOPG);
{ ad(new THREE.BoxGeometry(1.5, 0.3, 30), L('#c8c2b6'), -2.55, 0.15, 0, STOPG); ad(new THREE.BoxGeometry(0.12, 0.31, 30), L('#ffffff'), -1.86, 0.155, 0, STOPG, false);
  const sh = new THREE.Group(); sh.position.set(-2.7, 0.3, -2); STOPG.add(sh); for (const z of [-1.8, 1.8]) ad(cyl(0.05, 2.4, 8), stM, -0.4, 1.2, z, sh); ad(new THREE.BoxGeometry(1.3, 0.1, 4.2), STD('#2f6db0'), -0.2, 2.45, 0, sh);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(4, 2.1), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.25, depthWrite: false })); gl.position.set(-0.45, 1.25, 0); gl.rotation.y = HP; gl.userData.noAO = true; sh.add(gl);
  const sgT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffd21f'; g.beginPath(); g.arc(w / 2, h / 2, 118, 0, PI * 2); g.fill(); g.strokeStyle = '#1b7a3a'; g.lineWidth = 16; g.stroke(); g.fillStyle = '#1b7a3a'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('H', w / 2, h / 2 + 8); });
  ad(cyl(0.05, 3.4, 8), stM, -2.0, 1.7, 6, STOPG); const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), L('#fff', { map: sgT, transparent: true })); sg.position.set(-2.0, 3.1, 6.06); STOPG.add(sg); }

// ---------------- tram ----------------
const YELT = '#ffc21a', yelM = STD(YELT, { roughness: 0.45 }), whM = STD('#f3f3ee', { roughness: 0.5 }), gryM = STD('#4a4f57', { roughness: 0.6 }), pilM = STD('#2c3037', { roughness: 0.5 }), seatM = STD('#2f6db0', { roughness: 0.7 }), floorM = STD('#5c636c', { roughness: 0.9 });
const glassM = new THREE.MeshStandardMaterial({ color: '#d4ecff', transparent: true, opacity: 0.2, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
const glassR = new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.07, roughness: 0.05, metalness: 0.0, depthWrite: false, side: THREE.DoubleSide });
const ledT = (txt) => canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb21a'; g.font = '900 92px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, w / 2, h / 2 + 4, w - 30); });
const ledM = txt => new THREE.MeshBasicMaterial({ map: ledT(txt), toneMapped: false });
const chevT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3e434a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd21f'; for (let i = 0; i < 6; i++) { const y = 40 + i * 80; g.beginPath(); g.moveTo(60, y + 50); g.lineTo(w / 2, y); g.lineTo(w - 60, y + 50); g.lineTo(w - 60, y + 74); g.lineTo(w / 2, y + 24); g.lineTo(60, y + 74); g.fill(); } });
const bayT = canvasTex(512, 1024, (g, w, h) => { g.fillStyle = '#5c636c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#ffd21f'; g.lineWidth = 16; g.strokeRect(40, 60, w - 80, h - 120); g.fillStyle = '#ffd21f'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.save(); g.translate(w / 2, h / 2); g.rotate(PI); g.fillText('CAR', 0, -80); g.fillText('BAY', 0, 40); g.restore(); });
const doorT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9dde2'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, y, w, 3); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, y + 4, w, 2); } }, true);
const ROOFS = [], PANTO = {};
function makeSection(kind) { // origin: centre of the section on the rail plane, front = -z
  const g = new THREE.Group(); scene.add(g); const roof = new THREE.Group(); g.add(roof); ROOFS.push(roof); const len = LS;
  ad(new THREE.BoxGeometry(TW, 0.14, len), floorM, 0, FH - 0.07, 0, g); ad(new THREE.BoxGeometry(TW - 0.1, FH - 0.2, len - 0.3), gryM, 0, 0.12 + (FH - 0.2) / 2, 0, g);
  if (kind === 'rear') { const bp = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.3, len - 0.6), L('#ffffff', { map: bayT, ...ofs(3) })); bp.rotation.x = -HP; bp.position.set(0, FH + 0.005, 0.2); bp.receiveShadow = true; g.add(bp); }
  for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(0.08, WB - FH, len), yelM, s * (HW - 0.04), (FH + WB) / 2, 0, g); ad(new THREE.BoxGeometry(0.085, 0.09, len), STD('#2f6db0'), s * (HW - 0.035), WB - 0.16, 0, g, false);
    ad(new THREE.BoxGeometry(0.08, RT - WTOP, len), whM, s * (HW - 0.04), (WTOP + RT) / 2, 0, g); ad(new THREE.BoxGeometry(0.09, 0.06, len), pilM, s * (HW - 0.04), WTOP, 0, g, false); ad(new THREE.BoxGeometry(0.09, 0.06, len), pilM, s * (HW - 0.04), WB, 0, g, false);
    for (let z = -len / 2 + 0.06; z <= len / 2; z += len / 6) ad(new THREE.BoxGeometry(0.1, WTOP - WB, 0.12), pilM, s * (HW - 0.04), (WB + WTOP) / 2, Math.min(z, len / 2 - 0.06), g, false);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(len, WTOP - WB), kind === 'rear' ? glassR : glassM); gl.position.set(s * (HW - 0.02), (WB + WTOP) / 2, 0); gl.rotation.y = s * HP; gl.userData.noAO = true; g.add(gl); }
  ad(new THREE.BoxGeometry(TW, 0.18, len), whM, 0, RT + 0.09, 0, roof); ad(new THREE.BoxGeometry(TW - 0.5, 0.12, len - 0.4), STD('#dcdcd4'), 0, RT + 0.22, 0, roof, false);
  if (kind === 'mid') { ad(new THREE.BoxGeometry(1.7, 0.45, 2.6), STD('#c9ccd0', { roughness: 0.5 }), 0, RT + 0.4, 2.6, roof); }
  // end walls with gangway openings (1.5 wide) where sections join
  const gang = z => { for (const s of [-1, 1]) ad(new THREE.BoxGeometry((TW - 1.5) / 2, RT - FH, 0.08), yelM, s * (0.75 + (TW - 1.5) / 4), (FH + RT) / 2, z, g); ad(new THREE.BoxGeometry(1.5, RT - 2.4, 0.08), yelM, 0, (2.4 + RT) / 2, z, g); };
  if (kind !== 'front') gang(-len / 2 + 0.04); if (kind !== 'rear') gang(len / 2 - 0.04);
  const U = { g, roof, kind };
  if (kind === 'front') { // nose with windscreen, driver
    const nz = -len / 2; ad(new THREE.BoxGeometry(TW, WB - FH + 0.1, 0.6), yelM, 0, (FH + WB) / 2 + 0.05, nz - 0.25, g); ad(new THREE.BoxGeometry(TW - 0.06, FH - 0.12, 0.6), gryM, 0, 0.12 + (FH - 0.12) / 2, nz - 0.25, g);
    const ws = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.12, 1.65), new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide })); ws.position.set(0, 1.85, nz - 0.32); ws.rotation.x = -0.32; ws.userData.noAO = true; g.add(ws);
    for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.12, 1.75, 0.12), pilM, s * (HW - 0.06), 1.85, nz - 0.32, g, false); ad(new THREE.BoxGeometry(TW, 0.42, 0.62), whM, 0, RT - 0.12, nz - 0.28, roof);
    const led = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.3), ledM('7  CITY')); led.position.set(0, RT - 0.12, nz - 0.6); led.rotation.y = PI; roof.add(led); led.rotation.y = 0; led.lookAt(0, RT - 0.12, nz - 10);
    for (const s of [-1, 1]) { const hl = ad(new THREE.BoxGeometry(0.34, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: '#fff8dc', toneMapped: false }), s * 0.95, 0.75, nz - 0.56, g, false); }
    ad(new THREE.BoxGeometry(0.6, 0.5, 0.6), seatM, 0, FH + 0.25, nz + 1.2, g); ad(new THREE.BoxGeometry(0.6, 0.8, 0.12), seatM, 0, FH + 0.8, nz + 1.5, g); ad(new THREE.BoxGeometry(1.2, 0.9, 0.5), gryM, 0, FH + 0.45, nz + 0.3, g);
    const fl = new THREE.PointLight('#fff2d8', 3, 7, 1.4); fl.position.set(0, 2.6, nz + 1.4); g.add(fl); }
  if (kind === 'mid') { // seats along both sides facing the rear; pantograph on the roof
    for (const s of [-1, 1]) for (const z of [-3.2, -0.9, 1.4]) { ad(new THREE.BoxGeometry(0.9, 0.45, 0.55), seatM, s * 0.75, FH + 0.23, z, g); ad(new THREE.BoxGeometry(0.9, 0.7, 0.12), seatM, s * 0.75, FH + 0.75, z - 0.26, g); }
    for (const z of [-2.0, 0.3, 2.6]) { const p = ad(cyl(0.025, RT - FH, 8), STD('#ffd21f', { metalness: 0.5, roughness: 0.3 }), 0, (FH + RT) / 2, z, g, false); }
    const pg = new THREE.Group(); pg.position.set(0, RT + 0.2, -1.0); roof.add(pg); ad(new THREE.BoxGeometry(0.9, 0.18, 0.7), gryM, 0, 0.09, 0, pg);
    const arm1 = ad(new THREE.BoxGeometry(0.07, 0.07, 1), dkM, 0, 0, 0, pg, false), arm2 = ad(new THREE.BoxGeometry(0.05, 0.05, 1), dkM, 0, 0, 0, pg, false), head = ad(new THREE.BoxGeometry(1.6, 0.06, 0.12), STD('#c9ced6', { metalness: 0.8, roughness: 0.3 }), 0, 0, 0, pg, false);
    Object.assign(PANTO, { pg, arm1, arm2, head });
    const fl = new THREE.PointLight('#fff2d8', 3.5, 9, 1.4); fl.position.set(0, 2.7, 0); g.add(fl); }
  if (kind === 'rear') { const rz = len / 2; // rear frame around the door opening (2.35 wide), roller door, ramp, LED
    for (const s of [-1, 1]) ad(new THREE.BoxGeometry((TW - 2.35) / 2, RT - FH, 0.12), yelM, s * (1.175 + (TW - 2.35) / 4), (FH + RT) / 2, rz - 0.06, g);
    ad(new THREE.BoxGeometry(TW, RT - DOORT, 0.12), whM, 0, (DOORT + RT) / 2, rz - 0.06, g); ad(new THREE.BoxGeometry(TW, 0.26, 0.14), yelM, 0, 0.25, rz - 0.06, g);
    for (const s of [-1, 1]) { const tl = ad(new THREE.BoxGeometry(0.16, 0.3, 0.05), new THREE.MeshStandardMaterial({ color: '#7a0000', emissive: '#ff1a10', emissiveIntensity: 0.6 }), s * (HW - 0.12), 0.8, rz + 0.01, g, false); }
    const led = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.24), ledM('7')); led.position.set(0, (DOORT + RT) / 2, rz + 0.005); g.add(led);
    const door = ad(new THREE.BoxGeometry(2.36, 1, 0.06), STD('#ffffff', { map: doorT, roughness: 0.5, metalness: 0.2 }), 0, 0, rz - 0.15, g); U.door = door;
    const rp = new THREE.Group(); rp.position.set(0, FH - 0.02, rz); g.add(rp); ad(new THREE.BoxGeometry(2.25, 0.07, RL), STD('#ffffff', { map: chevT, roughness: 0.6 }), 0, 0, RL / 2, rp); U.ramp = rp;
    const fl = new THREE.PointLight('#fff2d8', 4, 9, 1.4); fl.position.set(0, 2.6, -0.5); g.add(fl); U.light = fl; }
  g.traverse(o => { if (o.isMesh && (o.material === glassM || o.material === glassR)) o.castShadow = false; });
  return U;
}
const TS = ['front', 'mid', 'rear'].map(makeSection);
const BEL = [0, 1].map(() => { const g = new THREE.Group(); scene.add(g); const bt = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#3a3d42'; c.fillRect(0, 0, w, h); c.fillStyle = '#25272b'; for (let y = 0; y < h; y += 22) c.fillRect(0, y, w, 9); }, true); ad(new THREE.BoxGeometry(2.4, 2.6, G + 0.25), STD('#ffffff', { map: bt, roughness: 0.8 }), 0, FH + 1.3, 0, g); return g; });
function setPantograph(top) { // top = world height of the head above the rail plane
  const { pg, arm1, arm2, head } = PANTO; const y0 = RT + 0.2 + 0.18, H_ = Math.max(0.3, top - y0); const B = V3(0, 0.18, 0.7), Hd = V3(0, 0.18 + H_, 0); const d = B.distanceTo(Hd), L1 = 1.7, L2 = 1.7;
  const a = (L1 * L1 - L2 * L2 + d * d) / (2 * d), hh = Math.sqrt(Math.max(0, L1 * L1 - a * a)); const dir = Hd.clone().sub(B).normalize(), perp = V3(0, -dir.z, dir.y); if (perp.z < 0) perp.negate(); const K = B.clone().addScaledVector(dir, a).addScaledVector(perp, hh);
  const seg = (m, P, Q) => { m.position.copy(P).add(Q).multiplyScalar(0.5); m.scale.z = P.distanceTo(Q); m.lookAt(pg.localToWorld(Q.clone())); };
  pg.updateMatrixWorld(true); seg(arm1, B, K); seg(arm2, K, Hd); head.position.copy(Hd); head.rotation.set(0, 0, 0); }
function placeTram(poses, yOff = 0) { poses.forEach((p, k) => { const g = TS[k].g; g.position.set(p.x, yOff, p.z); g.rotation.set(0, p.h, 0); g.updateMatrixWorld(true); });
  for (let k = 0; k < 2; k++) { const a = poses[k].b, b = poses[k + 1].f; const ox = poses[k].x - (poses[k].f[0] + poses[k].b[0]) / 2; BEL[k].position.set((a[0] + b[0]) / 2 + ox, yOff, (a[1] + b[1]) / 2); BEL[k].rotation.y = (poses[k].h + poses[k + 1].h) / 2; } }
const doorSet = (o, bottomY = null) => { const d = TS[2].door; const bot = bottomY != null ? bottomY : lerp(FH, DOORT - 0.05, o); const h = Math.max(0.02, DOORT - bot); d.scale.y = h; d.position.y = DOORT - h / 2; d.visible = h > 0.03; };

// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.buttons) for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.03, 8, 6), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.68 + i * 0.14, 0.255, torsoG);
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); add(new THREE.SphereGeometry(0.055, 10, 8), sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.hairStyle === 'bun') add(new THREE.SphereGeometry(0.16, 14, 10), hairM, 0, 0.36, -0.14, head); if (o.hairStyle === 'long') { const q = add(new THREE.SphereGeometry(0.34, 18, 14), hairM, 0, -0.16, -0.12, head); q.scale.set(1.05, 1.2, 0.75); }
  if (o.glasses) for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.1, 0.014, 6, 20), blackM, s * 0.125, 0.06, 0.335, head);
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.beanie) { const c = STD(o.beanie, { roughness: 0.9 }); add(new THREE.SphereGeometry(0.365, 22, 12, 0, PI * 2, 0, PI * 0.42), c, 0, 0.05, -0.02, head); add(new THREE.SphereGeometry(0.1, 12, 10), whiteM, 0, 0.45, -0.02, head); }
  if (o.cap) { const c = STD(o.cap, { roughness: 0.6 }); add(new THREE.CylinderGeometry(0.33, 0.35, 0.2, 24), c, 0, 0.3, 0, head); add(new THREE.CylinderGeometry(0.4, 0.4, 0.04, 24), c, 0, 0.4, 0.02, head); const v = add(new THREE.BoxGeometry(0.42, 0.03, 0.2), blackM, 0, 0.21, 0.32, head); v.rotation.x = 0.25; add(new THREE.CylinderGeometry(0.34, 0.34, 0.05, 24), STD('#ffd21f', { metalness: 0.6, roughness: 0.3 }), 0, 0.23, 0, head); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) {
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk; if (o.walk != null) u.body.position.y += 0.05 * Math.abs(Math.cos(o.walk));
  const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.38 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.07 * sh; b.rotation.z = (i ? -1 : 1) * 0.05; });
  u.smile.visible = !sh; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * sh, sh ? 1.5 : 0.5, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}
const DRV = makePerson({ skin: SKIN[2], shirt: '#2f6db0', pants: '#2b3d55', hair: '#3a2a1c', cap: '#1e3a6a', seed: 5, tache: true }); TS[0].g.add(DRV.g);
const PAX = [
  { skin: SKIN[4], shirt: '#ffb01f', pants: '#2f4a70', hair: '#b5512a', hairStyle: 'long', seed: 31, x: -0.75, z: -3.2 }, { skin: SKIN[3], shirt: '#2fb36a', pants: '#39435a', hair: '#1c1c22', glasses: true, seed: 41, x: 0.75, z: -3.2 },
  { skin: SKIN[1], shirt: '#8e4ec6', pants: '#f1e6c8', hair: '#d9d9e0', brow: '#9a9aa2', hairStyle: 'bun', seed: 51, s: 0.95, x: -0.75, z: -0.9 }, { skin: SKIN[0], shirt: '#e2453c', pants: '#2b2b33', hair: '#2a1a10', seed: 61, x: 0.75, z: -0.9, beanie: '#2f9ad6' },
  { skin: SKIN[5], shirt: '#2f9ad6', pants: '#3a3a44', hair: '#e0b040', hairStyle: 'long', seed: 71, x: -0.75, z: 1.4 }, { skin: SKIN[3], shirt: '#ffffff', pants: '#2f4a70', hair: '#111', seed: 81, x: 0.75, z: 1.4, tache: true },
].map(o => { const u = makePerson(o); TS[1].g.add(u.g); u.px = o.x; u.pz = o.z; return u; });
const BOY = makePerson({ skin: SKIN[0], shirt: '#ff7a1a', pants: '#2f4a70', hair: '#c26a2a', seed: 91, s: 0.62 }); TS[1].g.add(BOY.g);
const CON = makePerson({ skin: SKIN[1], shirt: '#1e3a6a', pants: '#1e2a44', hair: '#5a3a22', cap: '#1e3a6a', seed: 13, buttons: true, fat: 1.1 }); TS[2].g.add(CON.g);
// pretzel in the boy's hand
const PRZ = new THREE.Group(); { const m = STD('#b5651d', { roughness: 0.55 }); for (const [x, y, r] of [[-0.07, 0.05, 0.075], [0.07, 0.05, 0.075], [0, -0.04, 0.11]]) { const q = ad(new THREE.TorusGeometry(r, 0.03, 8, 20), m, x, y, 0, PRZ); } for (let i = 0; i < 10; i++) ad(new THREE.BoxGeometry(0.018, 0.018, 0.018), whiteM, Math.cos(i * 2.3) * 0.1, Math.sin(i * 2.3) * 0.08, 0.03, PRZ, false); }
BOY.arms[1].add(PRZ); PRZ.position.set(0, -0.55, 0.08); PRZ.scale.setScalar(2.4);
// brass tram bell (the conductor's gift)
const BELL = new THREE.Group(); scene.add(BELL); { const brass = STD('#f2c443', { metalness: 0.35, roughness: 0.3, emissive: '#6a4400', emissiveIntensity: 0.35 }); const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push(new THREE.Vector2(0.04 + 0.17 * Math.pow(u, 1.6) + 0.03 * Math.sin(u * PI), 0.3 - 0.3 * u)); } const lg = new THREE.LatheGeometry(pts, 32); const b = ad(lg, brass, 0, 0.1, 0, BELL); ad(new THREE.SphereGeometry(0.045, 12, 10), brass, 0, 0.43, 0, BELL); ad(new THREE.BoxGeometry(0.06, 0.12, 0.06), STD('#3a3d42'), 0, 0.05, 0, BELL); ad(new THREE.BoxGeometry(0.28, 0.03, 0.18), STD('#3a3d42'), 0, 0.0, 0, BELL); ad(new THREE.SphereGeometry(0.05, 10, 8), STD('#555'), 0, 0.08, 0, BELL); }
BELL.scale.setScalar(1.8);

// ---------------- hero ----------------
const hero = makeCar('#d3101c'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.45, metalness: 0.05, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.25 }); hero.userData.body.color.set('#cf0f1b');
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const PUF = []; for (let i = 0; i < 6; i++) PUF.push(spr('#8a8682', 0.4, scene, 0.6));
// arm + ticket out of the driver window (right branch)
const ARM = new THREE.Group(); HB.add(ARM); ARM.position.set(-0.86, 1.02, 0.05); ARM.rotation.y = 0.8; { const sk = STD(SKIN[0], { roughness: 0.6 }); const a = ad(new THREE.CapsuleGeometry(0.06, 0.4, 4, 10), sk, 0, 0, 0, ARM); a.rotation.z = HP; a.position.x = -0.25; ad(new THREE.SphereGeometry(0.075, 10, 8), sk, -0.52, 0, 0, ARM); const sl = ad(new THREE.CapsuleGeometry(0.07, 0.15, 4, 10), STD('#2f9ad6'), 0, 0, 0, ARM); sl.rotation.z = HP; }
const TKT = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.012, 0.11), STD('#ffd21f', { roughness: 0.5 })); ARM.add(TKT); TKT.position.set(-0.6, 0.0, 0);
// validator on the bay's left wall (rear section local), at the driver window
const VAL = new THREE.Group(); TS[2].g.add(VAL); VAL.position.set(-HW + 0.1, FH, 1.55); { ad(new THREE.BoxGeometry(0.06, 1.25, 0.06), stM, 0, 0.62, 0, VAL); ad(new THREE.BoxGeometry(0.22, 0.42, 0.34), STD('#ffd21f', { roughness: 0.4 }), 0.08, 1.38, 0, VAL); ad(new THREE.BoxGeometry(0.03, 0.04, 0.2), blackM, 0.2, 1.48, 0, VAL, false); }
const VLED = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), new THREE.MeshBasicMaterial({ color: '#ff2b1a', toneMapped: false })); VLED.position.set(0.195, 1.3, 0); VLED.rotation.y = HP; VAL.add(VLED);
const VH = spr('#3aff5a', 0.5, VAL, 0, true); VH.position.set(0.25, 1.3, 0);
// depot extras: pantograph + LED sign for the car
const CPAN = new THREE.Group(); HB.add(CPAN); CPAN.position.set(0, 1.47, 0.2); const cpA = [], cpM = STD('#2a2c30'); { ad(new THREE.BoxGeometry(0.6, 0.08, 0.5), gryM, 0, 0.04, 0, CPAN); for (let i = 0; i < 2; i++) cpA.push(ad(new THREE.BoxGeometry(0.09, 0.09, 1), cpM, 0, 0, 0, CPAN, false)); cpA.push(ad(new THREE.BoxGeometry(1.3, 0.08, 0.14), STD('#c9ced6', { metalness: 0.8 }), 0, 0, 0, CPAN, false)); }
const CSIGN = new THREE.Group(); HB.add(CSIGN); CSIGN.position.set(0, 1.5, 1.05); { ad(new THREE.BoxGeometry(1.25, 0.42, 0.12), blackM, 0, 0.26, 0, CSIGN); ad(new THREE.BoxGeometry(0.05, 0.1, 0.05), blackM, 0, 0.02, 0, CSIGN); }
const CSL = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.34), new THREE.MeshBasicMaterial({ map: canvasTex(512, 160, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb21a'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7½', w / 2, h / 2 + 6); }), toneMapped: false })); CSL.position.set(0, 0.26, 0.065); CSIGN.add(CSL);
function setCarPanto(k) { const top = 0.12 + 2.3 * k, B = V3(0, 0.08, 0.35), Hd = V3(0, top, -0.05); const d = B.distanceTo(Hd), L1 = 1.3, a = d / 2, hh = Math.sqrt(Math.max(0, L1 * L1 - a * a)); const dir = Hd.clone().sub(B).normalize(), perp = V3(0, -dir.z, dir.y); if (perp.z < 0) perp.negate(); const K = B.clone().addScaledVector(dir, a).addScaledVector(perp, hh);
  const seg = (m, P, Q) => { m.position.copy(P).add(Q).multiplyScalar(0.5); m.scale.z = Math.max(0.01, P.distanceTo(Q)); m.lookAt(CPAN.localToWorld(Q.clone())); }; CPAN.updateMatrixWorld(true); seg(cpA[0], B, K); seg(cpA[1], K, Hd); cpA[2].position.copy(Hd); cpA[2].rotation.set(0, 0, 0); }

// ---------------- jam ----------------
const CC = ['#2f6fd0', '#f2f2ee', '#2d8a57', '#f0c030', '#8a94a0', '#1f2a3a', '#19a5b5', '#f2f2ee', '#7a4fa0', '#2d8a57', '#c9b48a', '#2f6fd0', '#8a94a0', '#f0c030'];
const JAM = []; { const R = rng(7); let k = 0; for (const lane of [4, -4]) { let z = lane > 0 ? -13 : 40; while (z > -330) { const nearStop = z > ZR_STOP - 34 && z < ZR_STOP + 20; if (!nearStop) { const c = makeCar(CC[k++ % CC.length]); c.position.set(lane + (R() - 0.5) * 0.3, 0, z); c.rotation.y = lane > 0 ? (R() - 0.5) * 0.06 : PI + (R() - 0.5) * 0.06; JAM.push(c); inWorld.add(c); } z -= 6.4 + R() * 1.6; } } }

// ---------------- plaza set (wrong branch) ----------------
const PL = new THREE.Group(); PL.position.x = PX; scene.add(PL);
{ const cobT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#bdb3a2'; g.fillRect(0, 0, w, h); const R = rng(5); for (let y = 0; y < h; y += 32) for (let x = (y / 32 % 2) * 16; x < w; x += 32) { g.fillStyle = `rgba(${120 + R() * 60},${110 + R() * 50},${95 + R() * 40},0.55)`; g.beginPath(); g.roundRect(x + 2, y + 2, 28, 28, 7); g.fill(); } }, true);
  const gm = plane(-700, 700, -700, 700, L('#ffffff', { map: cobT }), 0.0, 260); PL.add(gm);
  // rails along the slalom path
  const ribbon = (off, w, mat, y) => { const pos = [], idx = []; const P = PLZ; for (let i = 0; i < P.pts.length; i++) { const a = P.pts[Math.max(0, i - 1)], b = P.pts[Math.min(P.pts.length - 1, i + 1)]; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz); const nx = dz / l, nz = -dx / l; for (const s of [-1, 1]) pos.push(P.pts[i][0] + nx * (off + s * w / 2), y, P.pts[i][1] + nz * (off + s * w / 2)); if (i) { const q = (i - 1) * 2; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } } const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gg.setIndex(idx); gg.computeVertexNormals(); const m = new THREE.Mesh(gg, mat); m.receiveShadow = true; PL.add(m); };
  ribbon(0, 2.2, L('#9a9184', ofs(3)), 0.02); for (const o of [-0.72, 0.72]) ribbon(o, 0.1, STD('#c9ced6', { metalness: 0.9, roughness: 0.25, side: THREE.DoubleSide, ...ofs(5) }), 0.035);
  // buildings round the square
  const R = rng(23); for (let i = 0; i < 26; i++) { const side = i % 2 ? 1 : -1, z = 70 - Math.floor(i / 2) * 22, w = 12 + R() * 6, h = 12 + R() * 7, ci = Math.floor(R() * 8); const m = new THREE.Mesh(new THREE.BoxGeometry(12, h, w), side > 0 ? [L(HC[ci]), L('#fff', { map: facT[ci] }), L(HC[ci]), L(HC[ci]), L(HC[ci]), L(HC[ci])] : [L('#fff', { map: facT[ci] }), L(HC[ci]), L(HC[ci]), L(HC[ci]), L(HC[ci]), L(HC[ci])]); m.position.set(side * (30 + R() * 4), h / 2, z); m.castShadow = true; PL.add(m); }
  for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 12), [L(HC[i]), L(HC[i]), L(HC[i]), L(HC[i]), L('#fff', { map: facT[i + 2] }), L(HC[i])]); m.position.set(-24 + i * 16, 8, -300); PL.add(m); }
  // fountain + lamps
  const fo = new THREE.Group(); fo.position.set(-16, 0, -40); PL.add(fo); ad(cyl(3.4, 0.6, 32), L('#d8d2c4'), 0, 0.3, 0, fo); ad(cyl(3.0, 0.1, 32), STD('#5aa7d6', { roughness: 0.1 }), 0, 0.56, 0, fo, false); ad(cyl(0.3, 2.2, 14), L('#d8d2c4'), 0, 1.1, 0, fo); ad(cyl(1.1, 0.25, 22), L('#d8d2c4'), 0, 2.2, 0, fo);
  for (const [x, z] of [[-11, 30], [12, 10], [-11, -10], [12, -60], [-11, -80]]) { ad(cyl(0.08, 4.2, 10), STD('#2c3037'), x, 2.1, z, PL); ad(new THREE.SphereGeometry(0.28, 14, 10), STD('#fff6d8', { emissive: '#ffd890', emissiveIntensity: 0.6 }), x, 4.3, z, PL); } }
// props hit by the swinging car (placed at init from the car pose at the hit time)
const PROPS = [];
function binProp() { const g = new THREE.Group(); const c = STD('#2d8a57', { roughness: 0.6 }); for (let i = 0; i < 3; i++) { const b = new THREE.Group(); b.position.set((i - 1) * 0.85, 0, 0); g.add(b); ad(new THREE.BoxGeometry(0.7, 1.05, 0.75), c, 0, 0.53, 0, b); ad(new THREE.BoxGeometry(0.76, 0.08, 0.82), STD('#24704a'), 0, 1.09, 0, b); } return g; }
function kioskProp() { const g = new THREE.Group(); const c = STD('#2e6d4f', { roughness: 0.6 }); ad(new THREE.BoxGeometry(1.9, 2.2, 1.5), c, 0, 1.1, 0, g); ad(new THREE.BoxGeometry(2.3, 0.12, 1.9), STD('#1f4a36'), 0, 2.26, 0, g);
  const sT = canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#fff3c8'; q.fillRect(0, 0, w, h); q.fillStyle = '#c0392b'; q.font = '900 96px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('NEWS', w / 2, h / 2 + 6); });
  for (const r of [0, HP, PI, -HP]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.38), L('#fff', { map: sT })); s.position.set(Math.sin(r) * 0.96, 1.9, Math.cos(r) * 0.96); s.rotation.y = r; g.add(s); }
  for (let i = 0; i < 5; i++) ad(new THREE.BoxGeometry(0.34, 0.03, 0.45), STD('#f2f2ee'), -0.6 + i * 0.3, 0.95, 0.8, g, false); return g; }
function hotdogProp() { const g = new THREE.Group(); ad(new THREE.BoxGeometry(1.7, 0.95, 0.9), STD('#e8e8e8', { metalness: 0.6, roughness: 0.3 }), 0, 0.75, 0, g); for (const x of [-0.6, 0.6]) { const w = ad(cyl(0.26, 0.08, 16), dkM, x, 0.26, 0.48, g); w.rotation.x = HP; }
  ad(cyl(0.03, 1.6, 8), stM, 0, 2.0, 0, g); const um = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.55, 12, 1, true), new THREE.MeshStandardMaterial({ map: canvasTex(256, 64, (q, w, h) => { for (let i = 0; i < 12; i++) { q.fillStyle = i % 2 ? '#fff' : '#e2453c'; q.fillRect(i * w / 12, 0, w / 12, h); } }), side: THREE.DoubleSide })); um.position.y = 2.75; g.add(um);
  const sT = canvasTex(512, 128, (q, w, h) => { q.fillStyle = '#e2453c'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.font = '900 88px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('HOT DOGS', w / 2, h / 2 + 6); }); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.36), L('#fff', { map: sT })); p.position.set(0, 0.8, s * 0.46); if (s < 0) p.rotation.y = PI; g.add(p); } return g; }
const FLY = []; // small flying bits: newspapers / hot dogs / ketchup
// ---------------- depot set (wrong branch end) ----------------
const DP = new THREE.Group(); DP.position.x = DX; scene.add(DP);
{ const ct = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9d9a94'; g.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(60,55,50,${R() * 0.08})`; g.fillRect(R() * w, R() * h, 2 + R() * 14, 2 + R() * 4); } }, true);
  DP.add(plane(-700, 700, -700, 700, L('#ffffff', { map: ct }), 0.0, 200));
  for (const x of [-3.3, 0, 3.3]) for (const o of [-0.72, 0.72]) DP.add(plane(x + o - 0.05, x + o + 0.05, -40, 30, railM, 0.035, 4));
  const shed = STD('#8d4a3a', { roughness: 0.8 }); ad(new THREE.BoxGeometry(16, 8, 0.6), shed, 0, 4, -14, DP); for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.6, 8, 15), shed, s * 7.9, 4, -6.8, DP); ad(new THREE.BoxGeometry(16.8, 0.5, 15.6), STD('#5a5f68'), 0, 8.2, -6.8, DP);
  ad(new THREE.BoxGeometry(16.8, 1.6, 0.5), shed, 0, 7.2, 0.6, DP); for (const x of [-5.55, 5.55]) ad(new THREE.BoxGeometry(0.5, 6.6, 0.5), shed, x, 3.3, 0.6, DP);
  const sT = canvasTex(1024, 160, (q, w, h) => { q.fillStyle = '#f4efe4'; q.fillRect(0, 0, w, h); q.fillStyle = '#2f3540'; q.font = '900 110px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('TRAM DEPOT', w / 2, h / 2 + 6); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.95), L('#fff', { map: sT })); sg.position.set(0, 4.6, -13.65); DP.add(sg);
  const dl = new THREE.PointLight('#fff2d8', 6, 18, 1.2); dl.position.set(0, 5.5, 2); DP.add(dl);
  ad(new THREE.BoxGeometry(0.03, 0.03, 50), wireM, 0, WY, -10, DP, false); for (const x of [-3.3, 3.3]) ad(new THREE.BoxGeometry(0.03, 0.03, 50), wireM, x, WY, -10, DP, false); }
// two parked trams (one rear section each) with numbers 7 and 8
function rearOnly(num, x) { const g = new THREE.Group(); g.position.set(x, 0, -3.6); DP.add(g); ad(new THREE.BoxGeometry(TW, RT - FH, LS), yelM, 0, (FH + RT) / 2, 0, g); ad(new THREE.BoxGeometry(TW, 0.2, LS), whM, 0, RT + 0.1, 0, g); ad(new THREE.BoxGeometry(TW - 0.1, FH, LS - 0.3), gryM, 0, FH / 2, 0, g);
  for (const s of [-1, 1]) { const gl = new THREE.Mesh(new THREE.PlaneGeometry(LS, WTOP - WB), STD('#2a3a4a', { roughness: 0.1, metalness: 0.5 })); gl.position.set(s * (HW + 0.01), (WB + WTOP) / 2, 0); gl.rotation.y = s * HP; g.add(gl); ad(new THREE.BoxGeometry(0.03, 0.09, LS), STD('#2f6db0'), s * (HW + 0.01), WB - 0.16, 0, g, false); }
  const rg = new THREE.Mesh(new THREE.PlaneGeometry(TW - 0.4, 1.3), STD('#2a3a4a', { roughness: 0.1, metalness: 0.5 })); rg.position.set(0, 1.9, LS / 2 + 0.01); g.add(rg);
  const led = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.36), new THREE.MeshBasicMaterial({ map: canvasTex(256, 96, (q, w, h) => { q.fillStyle = '#111'; q.fillRect(0, 0, w, h); q.fillStyle = '#ffb21a'; q.font = '900 80px Inter'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(num, w / 2, h / 2 + 4); }), toneMapped: false })); led.position.set(-Math.sign(x) * 0.55, 2.85, LS / 2 + 0.02); g.add(led);
  for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.16, 0.3, 0.05), new THREE.MeshStandardMaterial({ color: '#7a0000', emissive: '#ff1a10', emissiveIntensity: 0.6 }), s * (HW - 0.12), 0.8, LS / 2 + 0.03, g, false);
  const pg = new THREE.Group(); pg.position.set(0, RT + 0.2, 0); g.add(pg); ad(new THREE.BoxGeometry(0.06, 0.06, 2.0), dkM, 0, 1.2, 0.3, pg, false).rotation.x = 1.0; ad(new THREE.BoxGeometry(1.4, 0.06, 0.1), stM, 0, WY - RT - 0.25, 0, pg, false); return g; }
rearOnly('7', -3.3); rearOnly('8', 3.3);

// ---------------- hero pose logic ----------------
// rel = car centre z minus the tram rear end z (car local +z = backwards). Rest 6.1, half in 0.4, tongue 1.3, fully in -3.4.
const REL0 = 6.1, RHALF = 0.4, RTONG = 1.3, RIN = -3.4, RANG_DOWN = Math.asin((FH - 0.02) / RL);
const rampY = (r, ang) => { // height of the surface under a point at rel r (ang = ramp rotation.x)
  if (r <= 0) return FH; const c = Math.cos(ang); if (c < 0.2) return 0; const lr = r / c; if (lr > RL) return 0; return Math.max(0, FH - 0.02 - lr * Math.sin(ang) + 0.035); };
function heroRel(t) { // main-street phases only
  if (!isRight(t)) { let r = lerp(REL0, RHALF, easeIn(clamp((t - tSwal + 0.05) / 0.75)) * 0.25 + 0.75 * ease(clamp((t - tSwal + 0.05) / 0.75)));
    if (t > tRev - 0.05) r = lerp(RHALF, 1.7, easeOut(clamp((t - tRev + 0.05) / 0.7))) + 0.25 * Math.sin((t - tGet) * 9) * ramp(t, tGet - 0.2, tGet + 0.2) * (1 - ramp(t, tSnap - 0.4, tSnap));
    if (t > tSnap - 0.05) r = lerp(1.7, RTONG, easeOut(clamp((t - tSnap + 0.05) / 0.25)));
    return r; }
  let r = lerp(RHALF, RIN, ease(clamp((t - tRew1 - 0.1) / 1.15)));
  if (t > tComes5) r = lerp(RIN, REL0 + 0.4, ease(clamp((t - tRoll + 0.35) / 1.4)));
  return r; }
const rampExt = t => { if (!isRight(t)) return ramp(t, tRamp - 0.15, tRamp + 0.3);
  return t > tStop ? ramp(t, tRamp5 - 0.1, tRamp5 + 0.25) : 1 - ramp(t, tRew1 + 1.55, tRew1 + 1.95); };
const rampAng = t => { if (!isRight(t)) { const dn = ramp(t, tRamp + 0.3, tDown + 0.15); const a = lerp(0, RANG_DOWN, dn); return t > tSnap ? lerp(RANG_DOWN, 0, easeOut(clamp((t - tSnap) / 0.3))) : a; }
  const up = ramp(t, tRew1 + 1.2, tRew1 + 1.55), dn = ramp(t, tRamp5 + 0.25, tComes5 + 0.45); return t > tStop ? lerp(0, RANG_DOWN, dn) : lerp(RANG_DOWN, 0, up); };
const doorOpen = t => { if (!isRight(t)) return ramp(t, tOpens - 0.12, tGarage + 0.35); const cl = ramp(t, tRew1 + 1.7, tRew1 + 2.5), op = ramp(t, tStop + 0.2, tRamp5 + 0.2); return t > tStop ? op : 1 - cl; };
// tongue yaw (relative to the rear section) in the wrong branch
const PHK = [[tSnap, 0], [tStuck - 0.1, 0], [tDrives + 0.6, 0.1], [tPlaza + 0.4, -0.12], [tSwing, 0.35], [tSwing + 0.65, -0.5], [tBins, 0.82], [tNews, -0.85], [tHot, 0.85], [tCart + 0.55, -0.35], [tCart + 1.2, 0.12], [tDep, 0]];
function phiAt(t) { if (t <= PHK[0][0]) return 0; for (let i = 1; i < PHK.length; i++) if (t < PHK[i][0]) { const a = PHK[i - 1], b = PHK[i]; return lerp(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))); } return 0; }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion();
function tramState(t) { // where the tram is: 'main' | 'plaza' | 'depot'
  const right = isRight(t); if (!right && t >= tDep) return { set: 'depot' }; if (!right && t >= tPlaza) return { set: 'plaza', poses: tramPose(PLZ, sPlaza(t), PX) }; return { set: 'main', poses: tramPose(MAIN, sMain(t)) }; }
function rearHinge(p) { const R = p[2]; const rx = R.x + Math.sin(R.h) * (LS / 2), rz = R.z + Math.cos(R.h) * (LS / 2); return { x: rx, z: rz, h: R.h }; } // rear end centre
function tonguePose(t, poses) { const hi = rearHinge(poses); const yaw = hi.h + phiAt(t) + (t > tStuck - 0.1 && t < tDrives + 0.3 ? 0.11 * Math.sin((t - tStuck) * 10) * ramp(t, tStuck - 0.1, tStuck + 0.2) : 0);
  return { x: hi.x + Math.sin(yaw) * RTONG, z: hi.z + Math.cos(yaw) * RTONG, h: yaw, y: FH + 0.015, pitch: (t > tTongue - 0.15 && t < tTongue + 0.7) ? 0.06 * Math.sin((t - tTongue) * 14) : 0 }; }
// prop placement from the car pose at its hit time
const HITS = [[tBins, binProp, 1], [tNews, kioskProp, -1], [tHot, hotdogProp, 1]];
HITS.forEach(([th, mk, sgn], i) => { const st = tramState(th), cp = tonguePose(th, st.poses); const g = mk(); scene.add(g); // car rear corner on the swing side
  const fx = Math.cos(cp.h), fz = -Math.sin(cp.h); // car local +x in world
  const cx = cp.x + Math.sin(cp.h) * 1.9 + fx * sgn * 1.05, cz = cp.z + Math.cos(cp.h) * 1.9 + fz * sgn * 1.05; const out = V3(fx * sgn, 0, fz * sgn);
  const bx = cx + out.x * (i === 0 ? 0.55 : i === 1 ? 1.1 : 0.7), bz = cz + out.z * (i === 0 ? 0.55 : i === 1 ? 1.1 : 0.7); g.position.set(bx, 0, bz); g.rotation.y = Math.atan2(out.x, out.z);
  PROPS.push({ g, th, out, base: V3(bx, 0, bz), ry: g.rotation.y, i }); });
{ const cols = [['#f2f2ee', 14, 0.34, 0.012, 0.45], ['#c9803a', 8, 0.32, 0.08, 0.08], ['#e2231a', 6, 0.25, 0.04, 0.25]]; PROPS.forEach((p, i) => { const [c, n, a, b, d] = cols[i === 0 ? 0 : i === 1 ? 0 : 1]; for (let k = 0; k < (i === 0 ? 6 : n); k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, d), STD(i === 2 && k % 3 === 2 ? '#e2231a' : (i === 0 ? '#5a5f68' : c))); m.castShadow = true; scene.add(m); FLY.push({ m, p, k, n: i === 0 ? 6 : n }); } }); }

// ---------------- bursts ----------------
const BURSTS = makeBursts([
  ...PROPS.map(p => ({ p: [p.base.x, 1.0, p.base.z], t0: p.th, n: 16, col: p.i === 2 ? '#ff5a3a' : '#f2e6c8', size: 0.7, spread: 2.4, up: 1.0, life: 0.7, op: 0.85 })),
  { p: [0, 1.2, 0], t0: -9, n: 1, col: '#fff', size: 0.1, spread: 0.1, up: 0, life: 0.1, op: 0 },
]);
const CONF = []; { const cols = ['#ff4a5a', '#ffd21f', '#2f9ad6', '#2fb36a', '#ffffff', '#ff7aa8']; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.userData.noAO = true; scene.add(m); CONF.push(m); } }

// ---------------- camera ----------------
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let ZRc = 0, HPc = V3(); // per-frame: tram rear end z (main street), hero position
const A = (p, l, fov = 46) => () => [V3(...p), V3(...l), fov];
const R_ = (p, l, fov = 46) => () => [V3(p[0], p[1], p[2] + ZRc), V3(l[0], l[1], l[2] + ZRc), fov]; // relative to the tram rear end (main street)
const DPc = (p, l, fov = 46) => A([p[0] + DX, p[1], p[2]], [l[0] + DX, l[1], l[2]], fov);
const PLc = (off, lk, fov = 46) => () => { const st = tramState(Math.max(gt, tPlaza)), hi = rearHinge(st.poses); return [V3(PX + (hi.x - PX) * 0.85 + off[0], off[1], hi.z + off[2]), V3(PX + (hi.x - PX) * 0.95 + lk[0], lk[1], hi.z + lk[2]), fov]; };
const Zr0 = ZrOf(SF0);
const BEH = [[2.6, 4.6, 11.5], [0, 1.4, -0.5], 46];
const TOP2 = [[-0.2, 10.5, -0.2], [-0.25, 0.5, -3.6], 46];
const IN4 = [[-0.8, 9.0, 0.2], [-0.45, 0.7, -11.5], 46];
const camKeys = [
  [0.0, R_([2.8, 9.4, 23], [0, 2.0, -9], 46)], [tThen - 0.14, R_([2.2, 8.0, 19.5], [0, 2.0, -9], 46)],
  ...cut(tThen - 0.1, R_([2.9, 3.3, 14.0], [0.1, 1.6, -1.2], 44)), [tSwal - 0.34, R_([2.7, 3.2, 13.0], [0.1, 1.5, -1.2], 44)],
  ...cut(tSwal - 0.3, R_([9.6, 3.8, 8.4], [0, 1.1, -1.0], 44)), [tWhat - 0.14, R_([9.3, 3.7, 8.0], [0, 1.1, -1.0], 44)],
  ...cut(tWhat - 0.1, R_(...BEH)), [tQ1, R_([2.5, 4.5, 11.2], BEH[1], 46)], [tW2 - 0.1, R_([2.3, 4.3, 10.6], BEH[1], 46)],
  ...cut(tW2 - 0.06, R_([7.6, 3.0, 7.4], [0, 1.4, 0.4], 44)), [tDrives - 0.34, R_([7.3, 2.9, 7.0], [0, 1.4, 0.4], 44)],
  ...cut(tDrives - 0.3, R_([0.6, 6.5, 15], [0, 1.3, -3], 46)), [tPlaza - 0.04, R_([0.6, 6.8, 16], [0, 1.3, -3], 46)],
  ...cut(tPlaza, PLc([0, 10.5, 21], [0, 0.6, -3], 52)), [tSwing, PLc([0, 10.0, 20], [0, 0.6, -3], 52)], [tDep - 0.04, PLc([0, 10.2, 20.5], [0, 0.6, -4], 52)],
  ...cut(tDep, DPc([0.8, 2.3, 14.5], [0, 1.9, -1], 44)), [tYoure - 0.1, DPc([0.7, 2.25, 13.6], [0, 2.0, -1], 44)], [tRew0, DPc([0.6, 2.2, 12.8], [0, 2.0, -1], 44)],
  ...cut(tRew1, R_(...BEH)), [tProp + 0.45, R_([2.4, 4.8, 11.0], BEH[1], 46)],
  ...cut(tProp + 0.5, R_(...TOP2)), [tR3 - 0.04, R_([-0.2, 10.2, -0.4], TOP2[1], 46)],
  ...cut(tR3, R_([6.6, 3.1, 12.5], [-1.0, 1.5, -8], 46)), [tGlides - 0.14, R_([6.3, 3.1, 11.8], [-1.0, 1.5, -8.5], 46)],
  ...cut(tGlides - 0.1, () => [V3(2.4, 9, ZR_STOP - 70), V3(0, 1.8, ZRc - 12), 11]), [tR4 - 0.04, () => [V3(2.4, 9, ZR_STOP - 70), V3(0, 1.8, ZRc - 12), 10]],
  ...cut(tR4, R_(...IN4)), [tBoy - 0.2, R_([-0.8, 8.9, 0.0], IN4[1], 46)], [tHands + 0.1, R_([-0.9, 8.2, 2.4], [-0.5, 0.7, -6.8], 46)], [tR5 - 0.04, R_([-0.9, 8.0, 2.2], [-0.5, 0.7, -6.8], 46)],
  ...cut(tR5, R_([7.4, 4.6, 18.5], [0, 1.3, 2.6], 46)), [tR6 - 0.04, R_([7.1, 4.4, 18.0], [0, 1.3, 3.0], 46)],
  ...cut(tR6, R_([1.3, 3.6, 16.0], [0, 1.6, 2.5], 44)), [tR7 - 0.04, R_([1.2, 3.5, 15.4], [0, 1.6, 2.5], 44)],
  ...cut(tR7, R_([2.1, 3.1, 14.6], [-0.1, 2.0, 2.6], 42)), [tOutro, R_([2.0, 3.05, 14.2], [-0.1, 2.0, 2.6], 42)], [TOTAL, R_([1.9, 3.0, 13.6], [-0.1, 2.0, 2.6], 42)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34 }); sun.shadow.camera.updateProjectionMatrix();
const BG0 = new THREE.Color('#8fcbf5');

// ---------------- update ----------------
let screen = {}; const HW_ = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
const dollA = t => isRight(t) && ((t > tProp + 0.46 && t < tR3) || (t > tR4 - 0.05 && t < tR5));
function update(t) {
  gt = t; const right = isRight(t), st = tramState(t), set = st.set;
  inWorld.visible = set === 'main'; PL.visible = set === 'plaza'; DP.visible = set === 'depot'; scene.background.copy(BG0);
  // tram
  const tramVis = set !== 'depot'; TS.forEach(s => s.g.visible = tramVis); BEL.forEach(b => b.visible = tramVis);
  if (tramVis) placeTram(st.poses);
  ZRc = set === 'main' ? ZrOf(sMain(t)) : 0;
  const doll = dollA(t); ROOFS.forEach(r => r.visible = !doll); WIRE.visible = !doll; if (doll) BEL.forEach(b => b.visible = false);
  if (tramVis) setPantograph(set === 'plaza' ? RT + 0.9 : WY - 0.03);
  const dO = doorOpen(t); if (!right && t > tSnap) doorSet(0, lerp(lerp(FH, DOORT - 0.05, dO), FH + 1.0, easeIn(clamp((t - tSnap + 0.08) / 0.18)))); else doorSet(dO);
  const ra = rampAng(t), re = rampExt(t); TS[2].ramp.rotation.x = ra; TS[2].ramp.position.set(0, FH - 0.02 - 0.1 * (1 - re), LS / 2 - RL * (1 - re)); TS[2].ramp.visible = tramVis;
  // hero
  hero.visible = true; let hp, hh = 0, hy = 0, pitch = 0, spin = 0, hx = 0;
  if (set === 'depot') { hp = V3(DX, 0, -2.0); hh = 0; }
  else if (!right && t > tSnap - 0.05 && set !== 'depot') { const cp = tonguePose(t, st.poses); const k = clamp((t - tSnap + 0.05) / 0.3); const r = heroRel(t); const yb = lerp((rampY(r - 1.38, ra) + rampY(r + 1.38, ra)) / 2, cp.y, k);
    hp = V3(cp.x, yb, cp.z); hh = cp.h; pitch = cp.pitch; if (set === 'main' && t < tDrives - 0.1) hp.z = ZRc + r; spin = -r / 0.34; }
  else { const r = heroRel(t); const yf = rampY(r - 1.38, ra), yr = rampY(r + 1.38, ra); hy = (yf + yr) / 2; pitch = Math.atan2(yf - yr, 2.76); hx = right ? 0.25 * ramp(r, -0.5, -3.0) : 0; if (right && t > tComes5) hx = 0.25 * (1 - ramp(r, -2.0, 1.5)); hp = V3(hx, hy, ZRc + r); spin = -r / 0.34; }
  hero.position.copy(hp); hero.rotation.set(pitch, hh, 0, 'YXZ'); hero.userData.wheels.forEach(w => w.rotation.x = spin);
  const hk = !right && t > tHonk - 0.05 && t < tRev - 0.1; const rv = !right && t > tRev - 0.05 && t < tSnap; const idle = (!right && t < tSnap) || (right && t < tEng) ? 0.008 * Math.sin(t * 40) : 0;
  HB.position.y = idle + (hk ? 0.06 * Math.abs(Math.sin((t - tHonk) * 15)) : 0) + (rv ? 0.025 * Math.sin((t - tRev) * 38) : 0); HB.rotation.set(rv ? -0.025 + 0.02 * Math.sin((t - tRev) * 22) : 0, 0, 0);
  hero.userData.hl.emissiveIntensity = right && t > tEng + 0.1 && t < tRoll - 0.6 ? 0.08 : 0.6; hero.userData.tl.emissiveIntensity = rv ? 1.6 : 0.35; hero.updateMatrixWorld(true);
  PUF.forEach((s, i) => { const smoke = rv || (right && t > tRew1 && t < tEng + 0.2); const a = (t * 2.4 + i / 6) % 1; s.visible = smoke && set === 'main'; if (s.visible) { s.position.copy(HW_(0.5, 0.35 + a * 0.6, 2.4 + a * 1.6)); s.scale.setScalar((rv ? 0.5 : 0.25) + a * (rv ? 1.2 : 0.5)); s.material.opacity = (rv ? 0.7 : 0.35) * (1 - a); } });
  // ticket arm (right branch, inside the bay)
  const armU = right ? ramp(t, tStamp - 0.55, tStamp - 0.1) * (1 - ramp(t, tTicket + 0.75, tTicket + 1.1)) : 0; ARM.visible = armU > 0.01; ARM.scale.set(Math.max(0.01, armU), 1, 1); const slot = right && t > tTicket + 0.05; TKT.position.x = -0.6 - (slot && t < tTicket + 0.4 ? 0.05 * Math.sin((t - tTicket) * 30) : 0);
  const gOn = right && t > tTicket + 0.2 && t < tR3 + 2; VLED.material.color.set(gOn ? '#2bff4a' : '#ff2b1a'); VH.material.opacity = gOn ? 0.55 : 0; VAL.visible = true;
  // depot extras
  CPAN.visible = set === 'depot'; CSIGN.visible = set === 'depot'; if (set === 'depot') { setCarPanto(back(clamp((t - tYoure + 0.15) / 0.5)) * 1.0); const k = back(clamp((t - tSeven + 0.1) / 0.4)); CSIGN.scale.set(1, Math.max(0.01, k), 1); CSL.material.color.setScalar(t > tHalf2 - 0.05 ? 1 : 0.0); CSL.material.color.set(t > tHalf2 - 0.05 ? '#ffffff' : '#222222'); }
  // people
  { const o = { pos: V3(0, FH + 0.62, -LS / 2 + 1.25), yaw: PI, sit: 1, armL: [0.25, 1.15], armR: [0.25, 1.15], mood: 'happy', nod: 0.08 }; if (!right && t > tDrives - 0.3 && t < tPlaza) o.armR = [0.6, 1.9]; pose(DRV, o); }
  PAX.forEach((u, i) => { const wv = right ? ramp(t, tPass - 0.1 + i * 0.06, tWave + i * 0.06) * (1 - ramp(t, tR5 - 0.4, tR5)) : 0; const sw = Math.sin(t * 9 + i * 1.7); const lean = !right && set === 'plaza' ? 0.25 * Math.sin(t * 2.2 + i) : 0;
    const shock = !right && set === 'plaza'; const side = u.px < 0 ? 1 : -1;
    pose(u, { pos: V3(u.px, FH + 0.57, u.pz), yaw: wv > 0.3 ? 0 : 0, sit: 1, armL: [0.25 + (side > 0 ? 2.4 * wv + 0.3 * sw * wv : 0.3 * wv), 0.6 + 0.6 * wv], armR: [0.25 + (side < 0 ? 2.4 * wv + 0.3 * sw * wv : 0.3 * wv), 0.6 + 0.6 * wv], mood: shock ? 'shock' : 'happy', roll: lean, look: wv * 0.2 * side }); });
  { // boy: waits at the back of the middle section, walks into the bay to the car window, hands the pretzel
    const wk = right ? clamp((t - (tBoy - 0.3)) / 1.0) : 0; const back_ = right ? ramp(t, tPretz + 0.9, tPretz + 1.6) : 0; const P0 = V3(-0.5, FH, 3.6), P1 = V3(-0.5, FH, 6.2), P2 = V3(-0.98, FH, LS + G + 0.35);
    let p = P0.clone().lerp(P1, ease(wk)); if (wk >= 1) p = P1.clone().lerp(P2, ease(clamp((t - tBoy - 0.7) / 0.5))); const walking = right && t > tBoy - 0.3 && t < tBoy + 1.2;
    const give = right ? ramp(t, tHands - 0.1, tPretz) * (1 - ramp(t, tPretz + 0.6, tPretz + 0.9)) : 0; pose(BOY, { pos: p, yaw: 0.0 + (give > 0 ? -0.9 * give : 0), walk: walking ? (t - tBoy) * 11 : null, armR: [0.3 + 0.5 * give, 0.2 + 1.2 * give], armL: [0.2, 0.0], mood: 'happy', look: 0.3 * give, vis: right || true });
    PRZ.visible = right ? t < tPretz + 0.65 : true; BOY.g.visible = set === 'main'; }
  { // conductor: steps into the doorway after the car has rolled out, throws the bell
    const vis = right && t > tRoll + 0.6; CON.g.visible = vis; if (vis) { const thr = ramp(t, tGives - 0.15, tGives + 0.35) * (1 - ramp(t, tBell + 0.2, tBell + 0.6)); const wave = ramp(t, tPassed - 0.4, tPassed); const wv = Math.sin(t * 9);
      pose(CON, { pos: V3(-0.35, FH, LS / 2 - 0.75), yaw: 0.15, armR: [0.35 + 1.6 * thr + (wave ? 2.3 * wave + 0.35 * wv * wave : 0), 0.6 + 1.0 * thr], armL: [0.2, 0.1], mood: 'happy', nod: 0.08 }); } }
  // bell
  BELL.visible = right && t > tGives - 0.2; if (BELL.visible) { CON.g.updateMatrixWorld(true); const hand = CON.arms[1].userData.hand.getWorldPosition(V3()); const roof = HW_(0, 1.47, 0.25); const u = clamp((t - (tBell - 0.4)) / 0.7); if (u <= 0) BELL.position.copy(hand).add(V3(0, 0.12, 0)); else { BELL.position.copy(hand).lerp(roof, easeOut(u)); BELL.position.y += 1.6 * Math.sin(PI * u); } BELL.rotation.set(0, hero.rotation.y, u < 1 ? 0.6 * Math.sin(u * 9) : 0.12 * Math.sin((t - tBell) * 18) * Math.exp(-(t - tBell - 0.3) * 2)); const sq = shakeAt(t, tBell + 0.3, 1, 0.45); BELL.scale.set(1.8 * (1 + 0.2 * sq), 1.8 * (1 - 0.25 * sq), 1.8 * (1 + 0.2 * sq)); }
  // props + flying bits (wrong branch, plaza)
  PROPS.forEach(p => { p.g.visible = set === 'plaza'; if (!p.g.visible) return; const a = t - p.th; if (a <= 0) { p.g.position.copy(p.base); p.g.rotation.set(0, p.ry, 0); return; } const v = [9, 6, 7][p.i]; const d = Math.min(a, 1.6);
    p.g.position.set(p.base.x + p.out.x * v * d * (1 - d * 0.25), Math.max(0, (p.i === 1 ? 2.5 : 4.5) * d - 9 * d * d) , p.base.z + p.out.z * v * d * (1 - d * 0.25) - 2 * d); p.g.rotation.set(Math.min(HP, a * 4) * (p.i === 1 ? 1 : 1.0), p.ry + a * (p.i === 0 ? 6 : 1.5), 0, 'YXZ'); if (p.i === 1) p.g.rotation.x = Math.min(HP * 0.95, easeOut(clamp(a / 0.6)) * HP); });
  FLY.forEach(f => { const a = t - f.p.th; f.m.visible = set === 'plaza' && a > 0 && a < 3.5; if (!f.m.visible) return; const r1 = hash(f.k * 7 + f.p.i * 31), r2 = hash(f.k * 13 + 5 + f.p.i), r3 = hash(f.k * 3 + 11 + f.p.i * 3); const side = V3(-f.p.out.z, 0, f.p.out.x);
    const sp = 4 + r1 * 5, up = 4 + r2 * 5; const flutter = f.p.i < 2 ? 1 : 0; f.m.position.set(f.p.base.x + (f.p.out.x * sp + side.x * (r3 - 0.5) * 6) * a, Math.max(0.05, 1.2 + up * a - (flutter ? 3.2 : 9.8) * a * a), f.p.base.z + (f.p.out.z * sp + side.z * (r3 - 0.5) * 6) * a); f.m.rotation.set(t * (3 + r1 * 6), t * (2 + r2 * 4), t * r3 * 5); });
  CONF.forEach((m, i) => { const a = t - (tBell + 0.3); m.visible = right && a > 0 && a < 3; if (m.visible) { const r = hash(i + 3), q = hash(i + 50); const R0 = HW_(0, 1.9, 0.25); m.position.set(R0.x + (r - 0.5) * 3 * Math.min(1, a * 2), R0.y + 2.4 * Math.min(1, a * 3) - 1.1 * a * a + 0.4, R0.z + (q - 0.5) * 3 * Math.min(1, a * 2)); m.rotation.set(t * 5 + i, t * 3 + i, 0); } });
  BURSTS.update(right ? -9 : t);
  // camera + light
  const cc = cam(t);
  camera.fov = cc.fov * (right ? punch(t, tTicket + 0.2, 0.06) * punch(t, tBell + 0.3, 0.07) * punch(t, tPassed + 0.1, 0.06) : punch(t, tCar, 0.08) * punch(t, tHonk, 0.05) * punch(t, tSnap + 0.1, 0.08) * punch(t, tBins, 0.06) * punch(t, tNews, 0.06) * punch(t, tHot, 0.06) * punch(t, tHalf2, 0.08)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tStop, 0.08, 0.5) : shakeAt(t, tCar, 0.12, 0.5) + shakeAt(t, tSnap + 0.1, 0.2, 0.5) + shakeAt(t, tBins, 0.15, 0.4) + shakeAt(t, tNews, 0.18, 0.4) + shakeAt(t, tHot, 0.15, 0.4);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.1 * Math.sin(phs) + sk * Math.sin(t * 61), 0.06 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  setFocus(10, 0);
  screen = { car: project(HW_(0, 2.0, 0)), boy: project(BOY.head.getWorldPosition(V3()).add(V3(0, 0.55, 0))), con: project(CON.head.getWorldPosition(V3()).add(V3(0, 0.8, 0))), val: project(VAL.localToWorld(V3(0, 1.9, 0))) };
}
// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 400) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 30, h + 460, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right && t < tRew0) {
    P_('RUSH HOUR', '#e65100', 0.5, tThen - 0.1, 56, iconWarn);
    floatText('CHOMP!', W / 2 + 120, 640, t, tCar - 0.05, tWhat - 0.2, 120, YEL, 0.08);
    P_('TRAM: HUNGRY', RED, tGarage - 0.1, tWhat - 0.14, 58, iconWarn);
    floatText('HONK!', W / 2 - 170, 600, t, tHonk, tRev + 0.2, 120, YEL, -0.09); floatText('VROOM!', W / 2 + 120, 720, t, tRev, tSnap - 0.4, 120, YEL, 0.05);
    floatText('CLUNK!', W / 2, 620, t, tSnap + 0.05, tHalf + 0.5, 130, YEL, -0.06); P_('YOUR CAR: A TONGUE', RED, tStuck, tDrives - 0.34, 54, iconWarn);
    floatText('DING DING!', W / 2, 600, t, tDrives, tPlaza - 0.08, 110, YEL, 0.05);
    floatText('CLANG!', W / 2 - 150, 620, t, tBins, tBins + 0.75, 120, YEL, -0.08); floatText('CRASH!', W / 2 + 150, 660, t, tNews, tNews + 0.8, 120, YEL, 0.08); floatText('SPLAT!', W / 2 - 100, 640, t, tHot + 0.08, tCart + 0.7, 130, '#ff5a3a', -0.06);
    P_('TRAM No. 7½', RED, tSeven - 0.05, tHalf2 + 0.5, 60); P_('OUT OF SERVICE', RED, tHalf2 + 0.55, tRew0, 58, iconX);
  }
  if (right && t < tOutro) {
    P_('ENGINE OFF', GREEN, tEng - 0.05, tWin - 0.06, 58, iconCheck); P_('WINDOW DOWN', GREEN, tWin, tStamp - 0.08, 58, iconCheck); P_('TICKET: STAMPED', GREEN, tTicket + 0.15, tR3 - 0.02, 56, iconCheck);
    floatText('DING!', W / 2 - 180, 760, t, tTicket + 0.2, tR3 - 0.1, 120, YEL, -0.08);
    P_('TRAM LANE: NO JAM', GREEN, tSit + 0.2, tR4 - 0.04, 54, iconCheck);
    P_('FANS: EVERYONE', GREEN, tPass, tBoy - 0.15, 56, iconHeart); P_('FREE PRETZEL', GREEN, tPretz - 0.1, tR5 - 0.05, 58, iconHeart); bubble('FOR YOU!', screen.boy, tHands, tPretz + 0.8, 54);
    floatText('DING DING!', W / 2, 620, t, tDing - 0.05, tStop + 0.3, 110, YEL, -0.05); P_('YOUR STOP', '#1565c0', tStop - 0.05, tRoll - 0.15, 58);
    P_('YOUR OWN TRAM BELL', GREEN, tBell + 0.25, tR7 - 0.03, 54, iconHeart); floatText('DING!', W / 2 + 150, 700, t, tBell + 0.3, tR7 - 0.1, 120, YEL, 0.08);
    speedLines(t, tGlides, tR4 - 0.2, 0.2, W / 2, H * 0.42);
  }
}
start(update, hud);
