// Episode 125 (classic format, LOOK2): Sunday drive, a little level crossing - then clunk: the points switch, the crossing turns and your car is on the rails. Behind you: the express.
// wrong: floor it, outrun the train -> it's faster, clunk, coupled: you're the front of the train -> through the station, the stationmaster whistles -> the buffers, boing, into the clock tower -> every hour: honk, honk (station cuckoo).
// right: stop, hazards, wave to the signal box -> the signalman sees you, pulls the big lever -> the points switch again, onto the siding, the express rushes past -> the last window opens: ticket please, click, valid -> back to the road, the signalman's present: your very own green signal.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, makeLandscape, plane, box, asphaltTex, instanced, edgeTufts,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: main line along x (the express runs to -x), road along z (hero drives to -z). Crossing turntable ("the points") at the origin.
// Train-local x = 0 is the loco nose, the train extends to +x behind it. World x = TX(t) + local.

// ---------------- timing ----------------
const tLevel = WT('hook1', 'level'), tOff = WT('hook1', 'off');
const tClunk = WT('hook2', 'clunk'), tPoints = WT('hook2', 'points'), tSwitch = WT('hook2', 'switch'), tYoure = WT('hook2', "you're"), tRails = WT('hook2', 'rails'), tAndH = WT('hook2', 'and'), tBehind = WT('hook2', 'behind'), tExpress = WT('hook2', 'express'), tWhat = WT('hook2', 'what');
const tFloor = WT('wrong1', 'floor'), tOutrun = WT('wrong1', 'outrun');
const tFaster2 = WT('wrong2', 'faster', 1), tClunkW = WT('wrong2', 'clunk'), tCoupled = WT('wrong2', 'coupled'), tNow = WT('wrong2', 'now'), tFront = WT('wrong2', 'front');
const tThrough = WT('wrong3', 'through'), tSM = WT('wrong3', 'stationmaster'), tWhistles = WT('wrong3', 'whistles'), tBuffers = WT('wrong3', 'buffers'), tBoing = WT('wrong3', 'boing'), tInto = WT('wrong3', 'into'), tTower = WT('wrong3', 'tower'), tEvery = WT('wrong3', 'every'), tHonk1 = WT('wrong3', 'honk', 0), tHonk2 = WT('wrong3', 'honk', 1);
const tStop = WT('right2', 'stop'), tHaz = WT('right2', 'hazards'), tWave = WT('right2', 'wave');
const tSees = WT('right3', 'sees'), tGrabs = WT('right3', 'grabs'), tLever = WT('right3', 'lever'), tClunkR = WT('right3', 'clunk');
const tSwitchR = WT('right4', 'switch'), tOnto = WT('right4', 'onto'), tSiding = WT('right4', 'siding'), tAnd4 = WT('right4', 'and'), tRushes = WT('right4', 'rushes');
const tLast = WT('right5', 'last'), tOpens = WT('right5', 'opens'), tTicket = WT('right5', 'ticket'), tClick = WT('right5', 'click'), tValid = WT('right5', 'valid');
const tBack = WT('right6', 'back'), tRoad6 = WT('right6', 'road'), tSigM = WT('right6', "signalman's"), tPres = WT('right6', 'present'), tOwn = WT('right6', 'own'), tGreen = WT('right6', 'green');
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const R3 = S('right3').start - 0.15, R4 = S('right4').start - 0.15, R5 = S('right5').start - 0.15, R6 = S('right6').start - 0.12, R7 = S('right7').start - 0.25;
const isRight = t => t > tRew0 + 0.5;
console.warn('T', JSON.stringify({ tClunk, tSwitch, tRails, tExpress, tFloor, tCoupled, tWhistles, tBoing, tTower, tHonk1, tHonk2, tStop, tWave, tSees, tClunkR, tSwitchR, tRushes, tTicket, tClick, tValid, tBack, tGreen, TOTAL }));

// ---------------- monotone keys ----------------
function mono(keys) { const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (T[i + 1] - T[i]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (T[i + 1] < t) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m[i + 1]; }; }

// ---------------- motion plan ----------------
const SA = 0.244, DS = V3(-Math.cos(SA), 0, Math.sin(SA)); // siding direction (14 deg off the main line, to +z)
const SSTOP = 13; // car stop on the siding
const ZH = mono([[0, 36], [tLevel, 17], [tOff - 0.1, 13.2], [tClunk - 0.15, 0], [tClunk + 1, 0]]);
const thH = t => HP * ease((t - (tPoints - 0.15)) / (tRails - 0.05 - (tPoints - 0.15)));
// wrong: car x on the rails, coupling, push, buffers
const VPUSH = 32;
const XWm = mono([[tFloor, 0], [tFaster2, -28], [tClunkW, -75]]);
const carXW = t => t < tClunkW ? XWm(t) : -75 - VPUSH * (t - tClunkW);
const tB = tBoing; const XB = carXW(tB); const BUFX = XB - 2.25 - 0.3; // buffer face
const TOWX = BUFX - 7.6; // tower front face
const CPL = 2.75; const TXh0 = mono([[0, 300], [tBehind - 0.5, 170], [tWhat, 100], [tFloor, 84]]); const GAPM = mono([[tFloor, 84], [tFaster2, 40], [tClunkW, CPL]]);
const TXh = t => t < tFloor ? TXh0(t) : carXW(t) + GAPM(t);
const TXW = t => t < tClunkW ? TXh(t) : (t < tB ? carXW(t) + CPL : carXW(tB) + CPL - 2.4 * easeOut((t - tB) / 0.45));
// right: train waits at the red signal, rushes past, stops with the last window beside the car
const INSPX = 85; // inspector, train-local x
const CARS = DS.clone().multiplyScalar(SSTOP);
const TICKW = V3(), TICKP = V3(); // filled at init (world pos of the ticket while the car is parked on the siding)
let TXSTOP = -98;
const SIGX = 80;
const tGo = tSwitchR + 0.3;
let TXR = null;
function buildTXR() { TXR = mono([[tRew1, TXh(REW_TARGET)], [tRew1 + 2.8, SIGX - 3], [tGo, SIGX - 3], [tRushes - 0.2, 0], [tOpens - 0.55, TXSTOP], [tValid + 0.35, TXSTOP], [tRoad6 + 1.0, TXSTOP - 70], [TOTAL + 1, TXSTOP - 600]]); }
const thR = mono([[tRew1, HP], [tSwitchR - 0.1, HP], [tSwitchR + 0.45, HP + SA], [tSiding + 0.75, HP + SA], [tSiding + 1.15, HP], [tBack - 0.45, HP], [tBack - 0.05, HP + SA], [tRoad6 + 0.55, HP + SA], [tRoad6 + 1.45, 0]]);
const sR = mono([[tOnto - 0.05, 0], [tSiding + 0.7, SSTOP], [tBack, SSTOP], [tRoad6 + 0.5, 0]]);
const zR = mono([[tRoad6 + 1.5, 0], [tOwn + 0.6, -11.5], [TOTAL, -11.5]]);
const tOffPlate = tSiding + 0.75;

// ---------------- world ----------------
scene.background = new THREE.Color('#8fcbf5');
const BX = -9, BZ = -11; // signal box (front window faces +x)
const STX0 = -275, STX1 = -165; // station platform
makeLandscape({ avoid: (x, z) => (Math.abs(z) < 15 && x > -340 && x < 950) || Math.abs(x) < 13 || (x < -140 && x > -360 && Math.abs(z) < 45) || (x > -40 && x < 5 && z > -5 && z < 25), fieldAvoid: (x, z, w, d) => Math.abs(z) < d / 2 + 16 || Math.abs(x) < w / 2 + 14 || (x < -130 && x > -370 && Math.abs(z) < d / 2 + 46), seed: 125, trees: 1500, near: [0, 0, 300, 200] });
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const gp = (...a) => { const m = plane(...a); scene.add(m); return m; };
const asM = L('#ffffff', { map: asphaltTex, emissive: '#2c2f33', emissiveIntensity: 1, ...ofs(2) }), wl = L('#ffffff', ofs(4));
const balT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#9a8f82'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 95 + R() * 110; g.fillStyle = `rgb(${v + 8},${v},${v - 10})`; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 6, 3 + R() * 4, R() * 3, 0, 7); g.fill(); } }, true);
const balM = L('#ffffff', { map: balT, ...ofs(1) });
const railM = STD('#b4bac2', { metalness: 0.8, roughness: 0.28 }), sleeperM = L('#6b5440');
const RPR = 4.8; // turntable radius
// main line ballast + sleepers + rails (gap at the turntable)
gp(BUFX - 1, 950, -2.3, 2.3, balM, 0.05, 5);
{ const sl = []; for (let x = BUFX; x < 950; x += 0.75) if (Math.abs(x) > RPR + 0.2) sl.push([x, 0.12, 0, 0]); const m = instanced(new THREE.BoxGeometry(0.28, 0.14, 2.6), sleeperM, sl, false); m.frustumCulled = false;
  for (const s of [-0.72, 0.72]) { const a = (BUFX + (-RPR)) / 2, la = -RPR - BUFX; box(la, 0.16, 0.09, railM, a, 0.27, s, false, true); box(950 - RPR, 0.16, 0.09, railM, (950 + RPR) / 2, 0.27, s, false, true); } }
// siding: from the turntable rim along DS, buffer at the end
const SID = new THREE.Group(); scene.add(SID); SID.rotation.y = HP + SA; // local -z = DS
{ const L0 = RPR + 0.1, L1 = 24; ad(new THREE.PlaneGeometry(4.4, L1 - L0), balM, 0, 0.055, -(L0 + L1) / 2, SID, false).rotation.x = -HP;
  for (let s = L0 + 0.3; s < L1; s += 0.75) ad(new THREE.BoxGeometry(2.6, 0.14, 0.28), sleeperM, 0, 0.12, -s, SID, false);
  for (const q of [-0.72, 0.72]) ad(new THREE.BoxGeometry(0.09, 0.16, L1 - L0), railM, q, 0.27, -(L0 + L1) / 2, SID, false);
  const bf = new THREE.Group(); bf.position.set(0, 0, -L1 - 0.2); SID.add(bf); ad(new THREE.BoxGeometry(2.6, 0.5, 0.4), STD('#d8282f'), 0, 1.0, 0, bf); for (const q of [-0.8, 0.8]) { ad(new THREE.BoxGeometry(0.3, 1.0, 0.3), STD('#2f3237'), q, 0.5, 0.2, bf); ad(cyl(0.22, 0.25, 16), STD('#e8e8e8'), q, 1.0, -0.3, bf).rotation.x = HP; } }
// road (gap at the turntable) + markings
gp(-3.6, 3.6, RPR - 0.3, 400, asM, 0.035, 9); gp(-3.6, 3.6, -400, -RPR + 0.3, asM, 0.035, 9);
for (const [z0, z1] of [[RPR + 2, 400], [-400, -RPR - 2]]) { for (let z = z0; z < z1; z += 9) gp(-0.08, 0.08, z, Math.min(z1, z + 4.5), wl, 0.045, 4); for (const x of [-3.3, 3.3]) gp(x - 0.07, x + 0.07, z0, z1, wl, 0.045, 4); }
edgeTufts(-3.6, 3.6, 7, 200, 900, 11); edgeTufts(-3.6, 3.6, -200, -7, 900, 12);
// the turntable ("the points"): asphalt disc with tram-style rails along its local road axis, steel rim
const TT = new THREE.Group(); scene.add(TT);
{ const top = new THREE.Mesh(new THREE.CircleGeometry(RPR, 64), L('#ffffff', { map: asphaltTex, emissive: '#2c2f33', emissiveIntensity: 1 })); top.rotation.x = -HP; top.position.y = 0.1; top.receiveShadow = true; TT.add(top);
  const pit = ad(cyl(RPR + 0.25, 0.2, 64), STD('#55595f', { roughness: 0.6 }), 0, 0.0, 0, scene, false);
  const rim = ad(new THREE.TorusGeometry(RPR, 0.09, 8, 96), STD('#c9ced5', { metalness: 0.8, roughness: 0.3 }), 0, 0.11, 0, TT, false); rim.rotation.x = HP;
  for (const q of [-0.72, 0.72]) ad(new THREE.BoxGeometry(0.09, 0.05, 2 * Math.sqrt(RPR * RPR - q * q) - 0.1), railM, q, 0.12, 0, TT, false);
  const hz = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#ffd60a'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181c'; for (let i = -2; i < 20; i++) { g.beginPath(); g.moveTo(i * 48, h); g.lineTo(i * 48 + 24, h); g.lineTo(i * 48 + 48, 0); g.lineTo(i * 48 + 24, 0); g.fill(); } });
  const ring = new THREE.Mesh(new THREE.RingGeometry(RPR - 0.32, RPR - 0.12, 96, 1), L('#ffffff', { map: hz, ...ofs(3) })); ring.rotation.x = -HP; ring.position.y = 0.105; TT.add(ring);
 }
// crossbucks + barrier posts (arms up)
const xbT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e11d2e'; for (let i = 0; i < 6; i++) g.fillRect(i * 96 + 20, 0, 48, h); g.strokeStyle = '#e11d2e'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); });
const poleM = STD('#e8ecef', { roughness: 0.5 }), dkM = STD('#33383f', { roughness: 0.7 });
function crossbuck(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); ad(cyl(0.06, 3.2, 10), poleM, 0, 1.6, 0, g); for (const a of [0.6, -0.6]) { const b = ad(new THREE.BoxGeometry(1.5, 0.2, 0.04), L('#fff', { map: xbT }), 0, 2.75, 0.07, g, false); b.rotation.z = a; } return g; }
crossbuck(4.6, 6.4, 0); crossbuck(-4.6, -6.4, PI);
const ARMS = []; for (const s of [1, -1]) { const P = new THREE.Group(); P.position.set(s * 4.4, 1.0, s * 7.2); scene.add(P); ad(new THREE.BoxGeometry(0.5, 1.0, 0.5), STD('#e8ecef'), 0, -0.5, 0, P); const A = new THREE.Group(); P.add(A); ad(new THREE.BoxGeometry(6.4, 0.16, 0.12), L('#fff', { map: xbT }), -s * 3.2, 0, 0, A, false); A.rotation.z = s * 1.45; A.userData.s = s; ARMS.push(A); }
// main signal for the express (x = SIGX, -z side)
const SIG = new THREE.Group(); SIG.position.set(SIGX, 0, -3.2); scene.add(SIG);
const lampRed = new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }), lampGreen = new THREE.MeshBasicMaterial({ color: '#22ff66', toneMapped: false }), lampOff = new THREE.MeshBasicMaterial({ color: '#2a2d31' });
{ ad(cyl(0.12, 5.2, 10), dkM, 0, 2.6, 0, SIG); ad(new THREE.BoxGeometry(0.5, 1.2, 0.6), STD('#1b1d20'), 0, 5.3, 0, SIG); }
const SIGR = ad(new THREE.CircleGeometry(0.17, 20), lampRed, 0.26, 5.6, 0, SIG, false), SIGG = ad(new THREE.CircleGeometry(0.17, 20), lampGreen, 0.26, 5.05, 0, SIG, false); SIGR.rotation.y = SIGG.rotation.y = HP;
// telegraph poles along the line
{ const pl = []; for (let x = -290; x < 900; x += 34) if (Math.abs(x) > 20) pl.push([x, 4.0, -6.8, 0]); const a = instanced(cyl(0.13, 8, 8, 0.17), L('#7a5a3c'), pl, true); a.frustumCulled = false; }

// ---------------- the signal box (front window faces +x) ----------------
const BOXG = new THREE.Group(); BOXG.position.set(BX, 0, BZ); scene.add(BOXG);
const brick = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b5553b'; g.fillRect(0, 0, w, h); for (let r = 0; r < 32; r++) for (let c = 0; c < 9; c++) { const R = hash(r * 31 + c); g.fillStyle = `rgb(${165 + R * 40},${72 + R * 22},${50 + R * 15})`; g.fillRect(c * 60 + (r % 2) * 30 - 30, r * 16, 56, 13); } }, true);
const brickM = L('#ffffff', { map: brick }), creamM = STD('#efe6cf', { roughness: 0.7 }), greenM = STD('#2f6b46', { roughness: 0.6 }), glassBox = STD('#cfe6f4', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.16, depthWrite: false });
{ const bw = 4.2, bd = 5.4; ad(new THREE.BoxGeometry(bw, 3.0, bd), brickM, 0, 1.5, 0, BOXG); // ground floor
  ad(new THREE.BoxGeometry(bw + 0.2, 0.18, bd + 0.2), creamM, 0, 3.05, 0, BOXG); // floor slab
  ad(new THREE.BoxGeometry(0.2, 2.7, bd), creamM, -bw / 2 + 0.1, 4.45, 0, BOXG); // back wall
  for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(bw, 1.0, 0.16), greenM, 0, 3.6, s * (bd / 2 - 0.08), BOXG); ad(new THREE.BoxGeometry(bw, 0.4, 0.16), greenM, 0, 5.6, s * (bd / 2 - 0.08), BOXG); }
  ad(new THREE.BoxGeometry(0.16, 0.9, bd), greenM, bw / 2 - 0.08, 3.55, 0, BOXG); ad(new THREE.BoxGeometry(0.16, 0.35, bd), greenM, bw / 2 - 0.08, 5.65, 0, BOXG);
  for (const z of [-bd / 2 + 0.08, -0.9, 0.9, bd / 2 - 0.08]) ad(new THREE.BoxGeometry(0.14, 1.5, 0.12), greenM, bw / 2 - 0.08, 4.75, z, BOXG, false);
  const gl = ad(new THREE.PlaneGeometry(bd - 0.2, 1.5), glassBox, bw / 2 - 0.02, 4.75, 0, BOXG, false); gl.rotation.y = HP; gl.userData.noAO = true;
  // hip roof
  const rf = ad(new THREE.ConeGeometry(4.0, 1.7, 4), STD('#4a4f57', { roughness: 0.75 }), 0, 6.65, 0, BOXG); rf.rotation.y = PI / 4; rf.scale.set(0.82, 1, 1.05);
  // name board under the window
  const nT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1c2b4a'; g.lineWidth = 12; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#1c2b4a'; g.font = '900 100px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SIGNAL BOX', w / 2, h / 2 + 4, w - 60); });
  const nb = ad(new THREE.PlaneGeometry(3.2, 0.5), L('#fff', { map: nT }), bw / 2 + 0.01, 2.5, 0, BOXG, false); nb.rotation.y = HP;
  // stairs at the side
  for (let i = 0; i < 10; i++) ad(new THREE.BoxGeometry(0.3, 0.12, 1.0), creamM, -bw / 2 + 0.4 + i * 0.36, 0.3 * i + 0.15, bd / 2 + 0.6, BOXG, false);
  // interior lamp
  const il = new THREE.PointLight('#fff1d6', 9, 7, 1.2); il.position.set(0.3, 5.2, 0); BOXG.add(il); }
// lever frame (inside, along z near the window)
const LEVERS = [];
{ const cols = ['#d8282f', '#d8282f', '#f2c230', '#2f6fd8', '#1b1b1d', '#d8282f']; ad(new THREE.BoxGeometry(0.6, 0.25, 4.4), STD('#3a3f46'), 1.0, 3.25, 0, BOXG);
  cols.forEach((c, i) => { const z = [-2.5, -2.15, -1.8, -1.45, 0.45, -1.1][i]; const big = i === 4; const p = new THREE.Group(); p.position.set(1.0, 3.35, z); BOXG.add(p); const len = big ? 1.55 : 1.05; ad(cyl(0.05, len, 8), STD(big ? '#d8282f' : c, { roughness: 0.4 }), 0, len / 2, 0, p); ad(new THREE.BoxGeometry(0.14, 0.12, 0.14), STD('#e8e8e8', { metalness: 0.7, roughness: 0.3 }), 0, len, 0, p); if (big) { ad(new THREE.SphereGeometry(0.11, 12, 10), STD('#ffffff'), 0, len + 0.05, 0, p); } p.rotation.z = 0.35; LEVERS.push(p); }); }
const BIGL = LEVERS[4];

// ---------------- station + terminus with clock tower (wrong branch) ----------------
{ const pm = L('#c9c4ba'), edge = L('#f2c230'); const len = STX1 - STX0, cx = (STX0 + STX1) / 2;
  ad(new THREE.BoxGeometry(len, 0.9, 5.4), pm, cx, 0.45, 5.0); ad(new THREE.BoxGeometry(len, 0.03, 0.35), edge, cx, 0.92, 2.6, scene, false);
  const sT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1c4e8a'; rr2(g, 0, 0, w, h, 28); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; rr2(g, 12, 12, w - 24, h - 24, 20); g.stroke(); g.fillStyle = '#fff'; g.font = '900 110px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TERMINUS', w / 2, h / 2 + 6, w - 60); });
  for (const x of [STX0 + 12, STX0 + 52, STX1 - 14]) { const s = new THREE.Group(); s.position.set(x, 0.9, 6.9); scene.add(s); for (const q of [-1.3, 1.3]) ad(cyl(0.06, 2.8, 8), STD('#a9afb8', { metalness: 0.6 }), q, 1.4, 0, s); const p = ad(new THREE.PlaneGeometry(3.2, 0.8), L('#fff', { map: sT }), 0, 2.6, -0.05, s, false); p.rotation.y = PI; }
  for (let x = STX0 + 6; x < STX1; x += 18) { ad(cyl(0.07, 4.2, 8), dkM, x, 3.0, 7.2); ad(new THREE.SphereGeometry(0.26, 12, 10), STD('#fff4d0', { emissive: '#ffe7a0', emissiveIntensity: 0.6 }), x, 5.15, 7.0, scene, false); }
  for (const x of [STX0 + 25, STX0 + 70]) { ad(new THREE.BoxGeometry(2.2, 0.12, 0.6), STD('#7a4f2a'), x, 1.45, 6.5); ad(new THREE.BoxGeometry(2.2, 0.6, 0.1), STD('#7a4f2a'), x, 1.8, 6.8); } }
function rr2(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
// track buffer stop at BUFX
{ const g = new THREE.Group(); g.position.set(BUFX, 0, 0); scene.add(g); ad(new THREE.BoxGeometry(0.45, 0.55, 2.8), STD('#d8282f'), -0.2, 1.05, 0, g); ad(new THREE.BoxGeometry(0.47, 0.12, 2.82), STD('#ffffff'), -0.2, 1.05, 0, g, false);
  for (const q of [-0.85, 0.85]) { ad(cyl(0.24, 0.3, 16), STD('#e8e8e8', { metalness: 0.5 }), 0.15, 1.05, q, g).rotation.z = HP; const st = ad(new THREE.BoxGeometry(1.6, 0.18, 0.18), dkM, -0.8, 0.6, q, g); st.rotation.z = -0.55; } }
// terminus hall + clock tower (front face at TOWX)
const TOWG = new THREE.Group(); TOWG.position.set(TOWX, 0, 0); scene.add(TOWG);
const stoneM = STD('#e8dcc4', { roughness: 0.85 }), roofM = STD('#5a6470', { roughness: 0.7 });
{ ad(new THREE.BoxGeometry(22, 8, 30), brickM, -11, 4, 0, TOWG); ad(new THREE.BoxGeometry(22.4, 0.6, 30.4), stoneM, -11, 8.2, 0, TOWG);
  for (const z of [-11, -5.5, 5.5, 11]) { const wi = ad(new THREE.PlaneGeometry(2.2, 3.4), STD('#2c3e55', { roughness: 0.2, metalness: 0.4 }), 0.02, 3.6, z, TOWG, false); wi.rotation.y = HP; }
  ad(new THREE.BoxGeometry(8, 26, 8), brickM, -4, 13, 0, TOWG); ad(new THREE.BoxGeometry(8.6, 0.6, 8.6), stoneM, -4, 26.2, 0, TOWG); const r = ad(new THREE.ConeGeometry(6.2, 4.6, 4), roofM, -4, 28.8, 0, TOWG); r.rotation.y = PI / 4;
  const hb = ad(new THREE.PlaneGeometry(3.4, 2.6), new THREE.MeshBasicMaterial({ color: '#0d0f12' }), 0.03, 13.5, 0, TOWG, false); hb.rotation.y = HP; // the cuckoo hole
  const fr = ad(new THREE.BoxGeometry(0.3, 3.0, 3.8), stoneM, 0.05, 13.5, 0, TOWG, false); fr.scale.set(1, 1, 1); fr.visible = false; }
const SHUT = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0.06, 13.5, s * 1.7); TOWG.add(p); ad(new THREE.BoxGeometry(0.1, 2.6, 1.7), STD('#2f6b46', { roughness: 0.6 }), 0.05, 0, -s * 0.85, p); ad(new THREE.BoxGeometry(0.12, 0.2, 1.4), STD('#ffd60a'), 0.07, 0.6, -s * 0.85, p, false); p.userData.s = s; return p; });
const CLK = new THREE.Group(); CLK.position.set(0.06, 19.8, 0); CLK.rotation.y = HP; TOWG.add(CLK);
const HANDM = new THREE.Group(), HANDH = new THREE.Group();
{ const fT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(256, 256, 250, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = '#1c2b4a'; g.stroke(); g.fillStyle = '#1c2b4a'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = 1; i <= 12; i++) { const a = i / 12 * PI * 2; g.fillText(String(i), 256 + Math.sin(a) * 190, 256 - Math.cos(a) * 190); } });
  ad(new THREE.CircleGeometry(2.6, 48), L('#fff', { map: fT }), 0, 0, 0.01, CLK, false); ad(new THREE.TorusGeometry(2.62, 0.16, 8, 48), stoneM, 0, 0, 0.02, CLK, false);
  CLK.add(HANDM); CLK.add(HANDH); ad(new THREE.BoxGeometry(0.16, 2.0, 0.05), STD('#1c2b4a'), 0, 0.9, 0.06, HANDM, false); ad(new THREE.BoxGeometry(0.22, 1.3, 0.05), STD('#1c2b4a'), 0, 0.55, 0.09, HANDH, false); ad(cyl(0.2, 0.1, 16), STD('#1c2b4a'), 0, 0, 0.1, CLK, false).rotation.x = HP; }

// ---------------- the express (TR group, faces -x) ----------------
const TR = new THREE.Group(); scene.add(TR);
const tBlue = STD('#1f4fa3', { roughness: 0.42 }), tWhite = STD('#f4f6f8', { roughness: 0.45 }), tYel = STD('#ffd21f', { roughness: 0.45 }), tDark = STD('#2a2e34', { roughness: 0.7 }), stM = STD('#9aa2ac', { metalness: 0.6, roughness: 0.35 });
const tGlass = STD('#10161f', { roughness: 0.05, metalness: 0.6 });
const whG = cyl(0.42, 0.14, 22); whG.rotateX(HP);
const DK = 1.2;
function bogies(x0, len, p) { for (const bx of [x0 + 3, x0 + len - 3]) { ad(new THREE.BoxGeometry(3.0, 0.45, 2.0), tDark, bx, 0.72, 0, p); for (const a of [-0.9, 0.9]) for (const z of [-0.72, 0.72]) ad(whG, stM, bx + a, 0.52, z, p); } ad(new THREE.BoxGeometry(len - 0.4, 0.3, 2.7), tDark, x0 + len / 2, DK - 0.1, 0, p); }
// loco: side profile extruded across z
{ const sh = new THREE.Shape(); sh.moveTo(0, DK); sh.lineTo(0, 1.9); sh.quadraticCurveTo(0.15, 2.6, 0.9, 3.15); sh.quadraticCurveTo(1.9, 3.95, 3.6, 4.1); sh.lineTo(20, 4.1); sh.lineTo(20, DK); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 2.9, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 2 }); g.translate(0, 0, -1.45);
  // white body with a blue stripe: use vertex-free approach -> two meshes: blue body + white band boxes
  ad(g, tBlue, 0, 0, 0, TR);
  ad(new THREE.BoxGeometry(17.0, 0.5, 3.02), tWhite, 11.4, 2.2, 0, TR, false); ad(new THREE.BoxGeometry(17.0, 0.14, 3.04), tYel, 11.4, 1.85, 0, TR, false);
  // yellow nose cap
  const ns = new THREE.Shape(); ns.moveTo(-0.02, DK); ns.lineTo(-0.02, 1.9); ns.quadraticCurveTo(0.1, 2.35, 0.45, 2.7); ns.lineTo(1.4, 2.7); ns.lineTo(1.4, DK); ns.closePath();
  const ng = new THREE.ExtrudeGeometry(ns, { depth: 3.04, bevelEnabled: false }); ng.translate(0, 0, -1.52); ad(ng, tYel, -0.04, 0, 0, TR, false);
  // windscreen on the slope
  const p = V3(1.55, 3.42, 0), n = V3(-0.62, 0.78, 0).normalize(); const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.35), tGlass); ws.position.copy(p).addScaledVector(n, 0.1); ws.lookAt(ws.position.clone().add(n)); TR.add(ws);
  // side windows (cab) + name
  for (const s of [-1, 1]) { const w = ad(new THREE.PlaneGeometry(1.6, 0.9), tGlass, 3.6, 3.15, s * 1.54, TR, false); if (s < 0) w.rotation.y = PI; }
  const nT = canvasTex(1024, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'italic 900 100px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1f4fa3'; g.fillText('EXPRESS', w / 2, h / 2 + 4, w - 40); });
  for (const s of [-1, 1]) { const m = ad(new THREE.PlaneGeometry(6, 0.75), STD('#fff', { map: nT, transparent: true }), 12, 2.2, s * 1.52, TR, false); if (s < 0) m.rotation.y = PI; }
  bogies(0.5, 19, TR); }
const TRHL = [-0.85, 0.85].map(z => ad(new THREE.CircleGeometry(0.2, 18), new THREE.MeshBasicMaterial({ color: '#fffbe6', toneMapped: false }), -0.06, 1.75, z, TR, false)); TRHL.forEach(m => m.rotation.y = -HP);
// passenger coaches with faces at the windows
const facesT = (wave) => canvasTex(2048, 128, (g, w, h) => { g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h); const sk = ['#f1c7a0', '#8a5638', '#e6b088', '#f3d0b0', '#c58a5e', '#f0c49c', '#a86a44']; const hair = ['#3a2a1c', '#111', '#e0b040', '#b5512a', '#2a1a10', '#6a3a1c', '#9a9a9a'];
  for (let i = 0; i < 12; i++) { const x = 14 + i * 170, cx = x + 72; g.fillStyle = '#1d2733'; rr2(g, x, 10, 146, 108, 16); g.fill(); if (i % 3 === 2) continue; const k = (i * 5) % 7;
    g.fillStyle = hair[k]; g.beginPath(); g.arc(cx, 66, 32, PI, 0); g.fill(); g.fillStyle = sk[k]; g.beginPath(); g.arc(cx, 72, 28, 0, PI * 2); g.fill();
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 10, 66, 8, 0, 7); g.fill(); } g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 10, 67, 3.5, 0, 7); g.fill(); }
    g.strokeStyle = '#7a2b22'; g.lineWidth = 4; g.beginPath(); g.arc(cx, 80, 9, 0.2, PI - 0.2); g.stroke();
    if (wave) { g.fillStyle = sk[k]; const hx = cx + (i % 2 ? 34 : -34); g.beginPath(); g.ellipse(hx, 38, 10, 14, i % 2 ? 0.3 : -0.3, 0, 7); g.fill(); g.fillRect(hx - 5, 48, 10, 40); } } });
const FT0 = facesT(false), FT1 = facesT(true);
const COACH = [], winMs = [];
for (let k = 0; k < 3; k++) { const x0 = 20.8 + k * 22.8, len = 22; const g = new THREE.Group(); TR.add(g);
  ad(new THREE.BoxGeometry(len, 2.9, 2.9), tWhite, x0 + len / 2, DK + 1.45, 0, g); ad(new THREE.BoxGeometry(len, 0.5, 2.92), tBlue, x0 + len / 2, DK + 0.4, 0, g, false); ad(new THREE.BoxGeometry(len, 0.1, 2.93), tYel, x0 + len / 2, DK + 0.72, 0, g, false);
  const r = ad(cyl(1.6, len, 24), STD('#c9ced5', { roughness: 0.6 }), x0 + len / 2, DK + 2.9, 0, g); r.rotation.z = HP; r.scale.set(0.24, 1, 0.9);
  for (const s of [-1, 1]) { const m = STD('#ffffff', { map: FT0, roughness: 0.35 }); winMs.push(m); const w = ad(new THREE.PlaneGeometry(len - 1.4, 0.95), m, x0 + len / 2, DK + 1.95, s * 1.462, g, false); if (s < 0) w.rotation.y = PI; }
  ad(new THREE.BoxGeometry(0.9, 2.6, 2.4), tDark, x0 - 0.45, DK + 1.4, 0, g, false); bogies(x0, len, g); COACH.push(g); }
// inspector's open window (last coach, +z side) + sliding pane
const WIN_X = INSPX, WIN_Y = DK + 1.95;
const HOLE = ad(new THREE.PlaneGeometry(1.4, 0.95), new THREE.MeshBasicMaterial({ color: '#141a22' }), WIN_X, WIN_Y, 1.466, TR, false);
const PANE = ad(new THREE.PlaneGeometry(1.4, 0.95), STD('#9fc0d8', { roughness: 0.05, metalness: 0.3 }), WIN_X, WIN_Y, 1.47, TR, false);
const TAILL = ad(new THREE.CircleGeometry(0.16, 16), new THREE.MeshBasicMaterial({ color: '#ff2020', toneMapped: false }), 88.42, 1.9, 0, TR, false); TAILL.rotation.y = HP;

// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.vest) { const v = add(new THREE.CapsuleGeometry(0.3, 0.3, 6, 16), STD(o.vest, { roughness: 0.7 }), 0, 0.86, 0, torsoG); v.scale.set(1.08 * (o.fat || 1), 0.95, 0.9 * (o.fat || 1)); for (const y of [0.74, 0.9, 1.04]) add(new THREE.SphereGeometry(0.03, 8, 6), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, y, 0.27 * (o.fat || 1), torsoG); }
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), o.gloves ? STD(o.gloves) : sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); add(new THREE.SphereGeometry(o.bignose ? 0.075 : 0.055, 10, 8), o.rednose ? STD('#e98f86') : sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.055, 0.22, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.cap) { const c = STD(o.cap, { roughness: 0.6 }); add(new THREE.CylinderGeometry(0.34, 0.36, 0.2, 24), c, 0, 0.26, -0.02, head); const pk = add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20, 1, false, 0, PI), STD('#111'), 0, 0.17, 0.22, head); pk.rotation.y = -HP; pk.scale.set(1.3, 1, 1.2); add(new THREE.BoxGeometry(0.16, 0.06, 0.02), STD(o.badge || '#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.28, 0.35, head); if (o.band) add(new THREE.CylinderGeometry(0.352, 0.362, 0.06, 24), STD(o.band), 0, 0.2, -0.02, head); }
  let whistle = null; if (o.whistle) { whistle = new THREE.Group(); whistle.position.set(0, -0.14, 0.33); head.add(whistle); add(cyl(0.035, 0.16, 10), STD('#d9dde3', { metalness: 0.9, roughness: 0.2 }), 0, 0, 0.06, whistle).rotation.x = HP; add(new THREE.SphereGeometry(0.06, 12, 10), STD('#d9dde3', { metalness: 0.9, roughness: 0.2 }), 0, -0.02, 0.15, whistle); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, whistle, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) {
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk;
  u.body.rotation.x = o.lean || 0;
  const aL = o.armL || [0.18, 0], aR = o.armR || [0.18, 0]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]); u.arms[0].scale.y = o.stretchL || 1; u.arms[1].scale.y = o.stretchR || 1;
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.5 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.08 * sh; b.rotation.z = (i ? -1 : 1) * (o.mood === 'stern' ? -0.3 : 0.05); });
  u.smile.visible = !sh && o.mood !== 'stern' && !o.blow; u.oh.visible = !u.smile.visible; u.oh.scale.set(o.blow ? 0.5 : 0.8 + 0.5 * sh, o.blow ? 0.5 : (sh ? 1.5 : 0.5), 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0); if (u.whistle) u.whistle.visible = !!o.blow;
}
const SIGM = makePerson({ skin: SKIN[0], shirt: '#f2efe6', pants: '#26303f', hair: '#8a8a8a', brow: '#6a6a6a', tache: true, vest: '#5a2f1c', cap: '#26303f', seed: 3, s: 1.0, bignose: true });
const STM = makePerson({ skin: SKIN[2], shirt: '#1c2b4a', pants: '#1c2b4a', hair: '#3a2a1c', brow: '#3a2a1c', cap: '#c8102e', band: '#ffcf3a', whistle: true, fat: 1.25, seed: 5, s: 1.1, tache: true });
const INSP = makePerson({ skin: SKIN[1], shirt: '#1f4fa3', pants: '#1f4fa3', hair: '#b5512a', brow: '#8a3a1c', cap: '#1f4fa3', badge: '#ffd21f', seed: 8, s: 1.0, gloves: '#f4f4f4' });
const PUNCH = new THREE.Group(); INSP.arms[1].add(PUNCH); PUNCH.position.set(0, -0.52, 0.05); { ad(new THREE.BoxGeometry(0.06, 0.2, 0.06), STD('#d9dde3', { metalness: 0.9, roughness: 0.2 }), 0, -0.1, 0, PUNCH); ad(new THREE.BoxGeometry(0.06, 0.2, 0.06), STD('#d9dde3', { metalness: 0.9, roughness: 0.2 }), 0, -0.1, 0.1, PUNCH); }

// ---------------- hero ----------------
const hero = makeCar('#ff7a1a'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.5, metalness: 0.1, roughness: 0.4, clearcoat: 0.55, clearcoatRoughness: 0.2 });
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const HZS = [[-0.82, 0.78, -2.45], [0.82, 0.78, -2.45], [-0.82, 0.86, 2.4], [0.82, 0.86, 2.4], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.7, HB, 0.9); s.position.set(...p); return s; });
// driver's waving arm out of the right window + the parking ticket
const ARM = new THREE.Group(); HB.add(ARM); ARM.position.set(0.78, 1.12, -0.45); { ad(new THREE.CapsuleGeometry(0.07, 0.42, 4, 10), STD('#2f6fd8', { roughness: 0.7 }), 0, 0.26, 0, ARM); ad(new THREE.SphereGeometry(0.1, 12, 10), STD(SKIN[4]), 0, 0.56, 0, ARM); }
const tickT = (ok) => canvasTex(512, 320, (g, w, h) => { g.fillStyle = '#fffef6'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff7a1a'; g.fillRect(0, 0, w, 70); g.fillStyle = '#fff'; g.font = '900 52px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TICKET', w / 2, 38);
  g.fillStyle = '#26303f'; g.font = '700 36px Inter'; g.fillText('PARKING - 1 HOUR', w / 2, 120); g.fillText('ADMIT: 1 CAR', w / 2, 170);
  if (ok) { g.fillStyle = '#26303f'; g.beginPath(); g.arc(420, 250, 22, 0, 7); g.fill(); g.save(); g.translate(200, 250); g.rotate(-0.12); g.strokeStyle = '#16a34a'; g.lineWidth = 10; g.strokeRect(-130, -42, 260, 84); g.fillStyle = '#16a34a'; g.font = '900 62px Inter'; g.fillText('VALID', 0, 4); g.restore(); } });
const TK0 = tickT(false), TK1 = tickT(true);
const TICK = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.31), new THREE.MeshStandardMaterial({ map: TK0, roughness: 0.6, side: THREE.DoubleSide })); scene.add(TICK); TICK.userData.noAO = true;
// the present: a little green signal on the roof
const MINI = new THREE.Group(); scene.add(MINI);
const MG = new THREE.MeshBasicMaterial({ color: '#22ff66', toneMapped: false }), MR = new THREE.MeshBasicMaterial({ color: '#5a1010' });
{ ad(new THREE.BoxGeometry(0.5, 0.06, 0.5), dkM, 0, 0.03, 0, MINI); ad(cyl(0.04, 0.8, 8), dkM, 0, 0.45, 0, MINI); ad(new THREE.BoxGeometry(0.3, 0.6, 0.24), STD('#1b1d20'), 0, 1.05, 0, MINI);
  const r = ad(new THREE.CircleGeometry(0.09, 16), MR, 0, 1.2, -0.125, MINI, false), g = ad(new THREE.CircleGeometry(0.09, 16), MG, 0, 0.92, -0.125, MINI, false); r.rotation.y = g.rotation.y = PI; MINI.userData.g = g;
  const g2 = ad(new THREE.CircleGeometry(0.09, 16), MG, 0, 0.92, 0.125, MINI, false); MINI.userData.g2 = g2;
  const bow = new THREE.Group(); bow.position.set(0, 0.55, 0.06); MINI.add(bow); for (const s of [-1, 1]) { const l = ad(new THREE.TorusGeometry(0.09, 0.035, 6, 14), STD('#e11d2e'), s * 0.09, 0, 0, bow); l.scale.set(1.2, 0.8, 0.6); } }
const MGH = spr('#3dff7a', 0.5, MINI, 0.0, true); MGH.position.set(0, 0.92, -0.2);
// train lamps, sparks, speed streaks
const HLS = [-0.85, 0.85].map(() => { const s = spr('#fff6d6', 2.2, scene, 0.85, true); s.material.fog = false; return s; });
const SPARK = []; for (let i = 0; i < 16; i++) SPARK.push(spr('#ffb347', 0.25, scene, 0.9, true));
const DUST = []; for (let i = 0; i < 10; i++) DUST.push(spr('#e9e1d2', 0.6, scene, 0.6));

// ---------------- bursts ----------------
const BLIST = [
  { p: [0, 0.3, 0], t0: tClunk, n: 16, col: '#d8d2c4', size: 0.9, spread: 3, up: 1.0, life: 0.9, op: 0.6 },
  { p: [0, 1, 0], t0: tClunkW, n: 18, col: '#ffd9a0', size: 0.8, spread: 1.8, up: 1.2, life: 0.8, op: 0.8 },
  { p: [BUFX, 1.2, 0], t0: tB, n: 26, col: '#e6dccb', size: 1.4, spread: 3.5, up: 2.4, life: 1.1, op: 0.8 },
  { p: [TOWX + 0.5, 13.5, 0], t0: tTower - 0.05, n: 24, col: '#d9b99a', size: 1.2, spread: 3, up: 1.5, life: 1.0, op: 0.8 },
  { p: [0, 0, 0], t0: tGreen - 0.05, n: 22, col: '#3dff7a', size: 0.32, spread: 1.6, up: 1.6, life: 1.0, op: 1 },
]; const BURSTS = makeBursts(BLIST);

// ---------------- hero pose functions ----------------
const tLaunch = tB, tLand = tTower - 0.05;
const P0 = V3(XB, 0.0, 0), P1 = V3(TOWX - 1.2, 12.7, 0);
const CUCK_IN = TOWX - 2.9, CUCK_OUT = TOWX - 0.95;
function cuckX(t) { // car centre x in the tower: lands half out, slides in, pops out on each honk
  const k1 = ramp(t, tLand + 0.15, tEvery + 0.1); let x = lerp(P1.x, CUCK_IN, k1);
  const pop = (a, b) => back(clamp((t - a) / 0.22)) * (1 - ease(clamp((t - b) / 0.2)));
  x += (CUCK_OUT - CUCK_IN) * Math.max(pop(tHonk1 - 0.12, tHonk1 + 0.3), pop(tHonk2 - 0.12, 99)); return x; }
// car pose on the siding / turntable (right branch)
function heroRight(t) { const s = sR(t), th = thR(t); if (t > tRoad6 + 1.45) return { p: V3(0, 0, zR(t)), yaw: 0 };
  if (s > 0.02 || (t > tOnto && t < tBack + 0.2)) return { p: DS.clone().multiplyScalar(s), yaw: HP + SA }; return { p: V3(0, 0, 0), yaw: th }; }

// ---------------- camera ----------------
let HPOS = V3(), XT = 0;
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const Hh = (p, l, fov = 44) => () => [HPOS.clone().add(V3(...p)), HPOS.clone().add(V3(...l)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const SMX = carXW(tWhistles) + 0.2; // stationmaster position (car passes him on 'whistles')
const tStn = tThrough - 0.05, tSMc = tSM - 0.25, tBufc = tBuffers - 0.2, tArc = tBoing + 0.12, tClk = tEvery - 0.1;
const camKeys = [
  [0.0, Hh([1.8, 2.6, 9.5], [0, 1.0, -8], 44)], [tLevel - 0.15, Hh([1.6, 2.5, 9.0], [0, 1.0, -8], 44)],
  ...cut(tLevel - 0.1, A([13, 7.5, 33], [-1.5, 1.0, 4], 38)), [tOff - 0.25, A([12, 7.0, 31], [-1.5, 1.0, 3], 38)],
  ...cut(tOff - 0.2, Hh([2.3, 2.5, 8.8], [0, 0.9, -6], 44)), [tClunk - 0.12, Hh([2.2, 2.4, 8.4], [0, 0.9, -6], 44)],
  ...cut(tClunk - 0.08, A([7.2, 1.5, 6.6], [0.3, 0.5, 0.4], 40)), [tPoints - 0.3, A([7.0, 1.5, 6.4], [0.3, 0.55, 0.4], 40)],
  ...cut(tPoints - 0.26, A([6, 17.5, 11], [0, 0, 0.2], 40)), [tYoure - 0.12, A([5.5, 17, 10.5], [0, 0, 0.2], 40)],
  ...cut(tYoure - 0.08, A([-14, 1.5, 0.35], [0, 1.0, 0], 34)), [tAndH - 0.12, A([-13, 1.45, 0.35], [0, 1.0, 0], 34)],
  ...cut(tAndH - 0.08, A([-32, 3.3, 1.3], [60, 1.7, -0.3], 14)), [S('wrong1').start - 0.12, A([-31, 3.3, 1.3], [60, 1.8, -0.3], 13)],
  ...cut(S('wrong1').start - 0.08, Hh([-10.5, 1.8, 2.6], [0, 1.1, 0], 38)), [tOutrun - 0.1, Hh([-9.5, 1.7, 2.4], [0, 1.1, 0], 38)], [S('wrong2').start - 0.12, Hh([-9.0, 1.7, 2.2], [0, 1.1, 0], 36)],
  ...cut(S('wrong2').start - 0.08, Hh([-15, 1.9, 1.3], [8, 1.7, 0], 28)), [tClunkW - 0.16, Hh([-14, 1.9, 1.3], [8, 1.7, 0], 28)],
  ...cut(tClunkW - 0.12, Hh([1.2, 2.4, 9.8], [2.6, 1.3, 0], 40)), [tNow - 0.12, Hh([1.0, 2.4, 9.4], [2.6, 1.3, 0], 40)],
  ...cut(tNow - 0.08, Hh([-24, 5.0, 5.2], [9, 2.0, 0], 40)), [S('wrong3').start - 0.12, Hh([-22, 4.6, 5.0], [9, 2.0, 0], 40)],
  ...cut(tStn, A([STX1 - 72, 2.5, 4.4], [STX1 - 10, 1.6, 0], 34)), [tSMc - 0.04, A([STX1 - 72, 2.5, 4.4], [STX1 - 10, 1.6, 0], 34)],
  ...cut(tSMc, A([SMX - 4.6, 2.5, 7.8], [SMX + 0.1, 2.1, 3.2], 38)), [tBufc - 0.04, A([SMX - 4.2, 2.4, 7.6], [SMX + 0.1, 2.1, 3.2], 38)],
  ...cut(tBufc, A([BUFX - 1.5, 2.6, 9.5], [BUFX + 15, 1.4, 0], 38)), [tArc - 0.04, A([BUFX - 1.5, 2.6, 9.5], [BUFX + 15, 1.4, 0], 38)],
  ...cut(tArc, A([BUFX + 30, 8, 36], [TOWX - 2, 10, 0], 42)), [tClk - 0.04, A([BUFX + 29, 8, 35], [TOWX - 2, 10, 0], 42)],
  ...cut(tClk, A([TOWX + 17, 14.2, 3.5], [TOWX, 15.4, 0], 38)), [tRew0, A([TOWX + 15.5, 14.2, 3.2], [TOWX, 15.4, 0], 38)],
  ...cut(tRew1, Hh([-8.5, 2.6, 5.2], [0, 1.0, 0], 40)), [tWave - 0.12, Hh([-8.0, 2.5, 5.0], [0, 1.0, 0], 40)],
  ...cut(tWave - 0.08, A([6.5, 3.3, 7.5], [BX, 3.6, BZ], 40)), [R3 - 0.04, A([6.0, 3.3, 7.0], [BX, 3.6, BZ], 40)],
  ...cut(R3, A([BX + 5.4, 5.25, BZ - 3.3], [BX + 0.2, 4.55, BZ - 0.3], 34)), [tGrabs - 0.3, A([BX + 5.1, 5.2, BZ - 3.1], [BX + 0.2, 4.55, BZ - 0.3], 34)],
  ...cut(tGrabs - 0.26, A([BX + 5.6, 5.2, BZ - 3.4], [BX + 0.5, 4.25, BZ + 0.05], 38)), [R4 - 0.04, A([BX + 5.4, 5.2, BZ - 3.3], [BX + 0.5, 4.25, BZ + 0.05], 38)],
  ...cut(R4, A([3, 19, 15], [0, 0, 0.5], 40)), [tOnto - 0.1, A([2, 19, 15], [-1, 0, 0.8], 40)], [tAnd4 - 0.12, A([-6, 19, 16], [-10, 0, 2.6], 40)],
  ...cut(tAnd4 - 0.08, A([-22, 2.2, 10], [-11.5, 1.4, 2.6], 36)), [R5 - 0.04, A([-21.5, 2.2, 9.8], [-11.5, 1.4, 2.6], 36)],
  ...cut(R5, () => [V3(-4.6, 2.9, 1.78), TICKW.clone().add(V3(0, 0.45, -0.25)), 40]), [tClick - 0.25, () => [V3(-5.2, 2.85, 1.78), TICKW.clone().add(V3(0, 0.45, -0.25)), 40]],
  ...cut(tClick - 0.2, () => [TICKW.clone().add(V3(2.6, 1.7, -0.12)), TICKP.clone().add(V3(0, -0.1, 0)), 27]), [R6 - 0.04, () => [TICKW.clone().add(V3(2.5, 1.65, -0.12)), TICKP.clone().add(V3(0, -0.1, 0)), 26]],
  ...cut(R6, A([12, 10, 18], [-5, 0.5, 0], 40)), [tSigM - 0.3, A([11, 9.5, 17], [-4, 0.5, -1], 40)],
  ...cut(tSigM - 0.26, A([17.5, 3.6, -15.5], [-5, 2.5, -10.8], 36)), [TOTAL, A([16, 3.5, -15.2], [-5, 2.5, -10.8], 36)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------- init: ticket position on the siding + train stop ----------------
function placeHero(p, yaw) { hero.position.copy(p); hero.rotation.set(0, yaw, 0); hero.updateMatrixWorld(true); }
const TICK_L = V3(1.28, 1.28, -0.5);
placeHero(CARS, HP + SA); TICKW.copy(TICK_L).applyMatrix4(hero.matrixWorld); TXSTOP = TICKW.x - WIN_X - 0.05; buildTXR();
console.warn('TXSTOP', TXSTOP.toFixed(2), 'BUFX', BUFX.toFixed(1), 'TXR(REW)', TXh(REW_TARGET).toFixed(1), 'SMX', SMX.toFixed(1));

// ---------------- update ----------------
let screen = {}; const HW_ = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld); const TW = (x, y, z) => V3(XT + x, y, z);
const LOOKSIG = Math.atan2(-BX, -BZ); // signal box -> crossing yaw
function update(t) {
  gt = t; const right = isRight(t);
  // train
  const X = right ? TXR(t) : TXW(t); XT = X; TR.position.set(X, 0, 0); TR.updateMatrixWorld(true);
  const vT = right ? (TXR(t - 0.02) - TXR(t + 0.02)) / 0.04 : (TXW(t - 0.02) - TXW(t + 0.02)) / 0.04;
  TR.visible = X < 700; winMs.forEach(m => m.map = right && t > tOpens && t < tRoad6 + 0.8 && Math.sin(t * 8) > -0.2 ? FT1 : FT0);
  const winOpen = right ? ramp(t, tOpens - 0.35, tOpens) * (1 - ramp(t, tValid + 0.25, tValid + 0.55)) : 0; PANE.position.y = WIN_Y - 0.97 * winOpen; PANE.visible = winOpen < 0.98; HOLE.visible = winOpen > 0.02;
  // signal: red while the express waits (right), green otherwise
  const red = right && t < tGo; SIGR.material = red ? lampRed : lampOff; SIGG.material = red ? lampOff : lampGreen;
  // barriers: up in the hook/wrong (broken!), down while the express passes (right)
  const down = right ? ramp(t, tOnto, tOnto + 0.8) * (1 - ramp(t, tBack + 0.1, tBack + 0.9)) : 0; ARMS.forEach(A => A.rotation.z = A.userData.s * 1.45 * (1 - down));
  // hero
  let hp = V3(), yaw = 0, pitch = 0, roll = 0, sq = 1, wheelD = 0; let th = 0;
  if (!right) {
    if (t < tFloor) { const z = ZH(t); hp.set(0, 0, z); th = t < tPoints ? 0 : thH(t); yaw = th; wheelD = 36 - z; const jolt = shakeAt(t, tClunk, 1, 0.45); sq = 1 - 0.12 * jolt; }
    else if (t < tLaunch) { hp.set(carXW(t), 0, 0); yaw = HP; th = HP; wheelD = -carXW(t); if (t > tClunkW) { const j = shakeAt(t, tClunkW, 1, 0.4); sq = 1 - 0.2 * j; } }
    else if (t < tLand) { const u = clamp((t - tLaunch) / (tLand - tLaunch)); hp.copy(P0).lerp(P1, u); hp.y += 9 * 4 * u * (1 - u); yaw = HP + PI * ease(u); roll = -2 * PI * ease(u); pitch = 0.2 * Math.sin(PI * u); th = HP; wheelD = -XB; }
    else { hp.set(cuckX(t), P1.y, 0); yaw = -HP; th = HP; const ls = shakeAt(t, tHonk1 - 0.1, 1, 0.35) + shakeAt(t, tHonk2 - 0.1, 1, 0.35) + shakeAt(t, tLand, 1, 0.4); sq = 1 - 0.16 * Math.min(1, ls); }
  } else { const r = heroRight(t); hp.copy(r.p); yaw = r.yaw; th = thR(t); wheelD = t > tRoad6 + 1.45 ? -zR(t) : (r.p.length() * (sR(t + 0.01) < sR(t) ? -1 : 1)); }
  TT.rotation.y = th;
  hero.position.copy(hp); hero.rotation.set(pitch, yaw, roll, 'YXZ'); HB.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  HB.position.y = (!right && t < tClunk) ? 0.008 * Math.sin(t * 40) : 0;
  hero.updateMatrixWorld(true); HPOS.copy(hero.position);
  const spinW = !right && t > tFloor && t < tFloor + 0.9; hero.userData.wheels.forEach(w => w.rotation.x = -wheelD / 0.34 - (spinW ? (t - tFloor) * 40 : 0));
  // waving arm (right2-3), ticket arm (right5)
  const waving = right && t > tWave - 0.1 && t < tClunkR; const holding = right && t > tLast && t < R6 + 0.05;
  ARM.visible = waving || holding; if (waving) { ARM.rotation.set(0.15, 0, -1.0 - 0.35 * Math.sin(t * 11)); ARM.position.set(0.78, 1.12, -0.45); } else if (holding) { ARM.rotation.set(0.0, 0, -1.25); ARM.position.set(0.78, 1.0, -0.5); }
  TICK.visible = holding; if (holding) { TICK.position.copy(HW_(TICK_L.x, TICK_L.y, TICK_L.z)); TICK.quaternion.copy(hero.quaternion); TICK.rotateY(0.6); TICK.rotateX(-0.75); TICK.translateX(0.24); TICK.translateY(0.04); TICKP.copy(TICK.position); TICK.material.map = t > tClick + 0.05 ? TK1 : TK0; const pk = shakeAt(t, tClick, 1, 0.3); TICK.scale.setScalar(1 + 0.12 * pk); }
  // the green signal present (pops onto the roof)
  MINI.visible = right && t > tOwn - 0.15; if (MINI.visible) { const k = back(clamp((t - (tOwn - 0.15)) / 0.35)); MINI.position.copy(HW_(0, 1.47, 0.35)); MINI.quaternion.copy(hero.quaternion); MINI.scale.setScalar(Math.max(0.01, k)); const on = t > tGreen; MINI.userData.g.material = on ? MG : MR; MINI.userData.g2.material = on ? MG : MR; MGH.material.opacity = on ? 0.55 : 0; }
  BLIST[4].p = [hero.position.x, 2.6, hero.position.z + 0.35];
  // hazards
  const hz = right && t > tHaz && t < R5 && ((t - tHaz) % 0.8) < 0.45; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 2.5 : 0;
  // signalman: watches, sees (shock), grabs the big lever, pulls on 'clunk', later waves
  { const p = V3(BX + 0.25, 3.14, BZ - 0.3); const sees = right && t > tSees - 0.1; const grab = right ? ramp(t, tGrabs - 0.15, tGrabs + 0.35) : 0; const pull = right ? ramp(t, tClunkR - 0.35, tClunkR) * (1 - ramp(t, tSwitchR + 0.6, tSwitchR + 1.4)) : 0;
    const waveEnd = right && t > tSigM - 0.3;
    const o = { pos: p, yaw: HP - 0.3, mood: sees && t < tGrabs + 0.2 ? 'shock' : 'happy', armL: [0.15, 0.25], armR: [0.15, 0.2], look: 0, nod: 0 };
    if (!right) { o.armR = [0.2, 0.9]; o.mood = t > tExpress && t < tRew0 ? 'shock' : 'happy'; }
    if (right && t < tSees) { o.look = 0.2; o.nod = 0.05; o.armR = [0.25, 1.15]; o.armL = [0.25, 1.15]; } // reading the paper pose
    if (grab > 0) { o.armR = [lerp(0.15, 0.55, grab), lerp(0.2, 1.25 - 0.75 * pull, grab)]; o.lean = 0.2 * grab - 0.15 * pull; o.mood = pull > 0.5 ? 'stern' : o.mood; }
    if (waveEnd) { o.armL = [2.5 + 0.35 * Math.sin(t * 10), 0.3]; o.armR = [0.15, 0.2]; o.mood = 'happy'; o.yaw = HP + 0.6; o.lean = 0; }
    pose(SIGM, o);
    BIGL.rotation.z = 0.35 - 0.95 * (right ? pull : 0); }
  // stationmaster on the platform: blows his whistle as the car rushes past (wrong only)
  { const vis = !right && t > tThrough - 1 && t < tBuffers + 1; const blow = t > tWhistles - 0.35 && t < tWhistles + 0.9; const shocked = t > tWhistles + 0.15;
    pose(STM, { vis, pos: V3(SMX, 0.9, 3.25), yaw: -0.35, mood: shocked ? 'shock' : 'stern', blow: blow && !shocked, armR: blow ? [0.4, 1.35] : [0.2, 0.1], armL: shocked ? [2.2 + 0.4 * Math.sin(t * 14), 0.4] : [0.2, 0.1], nod: blow ? -0.08 : 0, look: shocked ? -0.6 : 0, squash: 1 + 0.06 * shakeAt(t, tWhistles - 0.3, 1, 0.5) }); }
  // inspector leaning out of the last window (right5)
  { const out = right ? ramp(t, tOpens - 0.1, tOpens + 0.35) * (1 - ramp(t, tValid + 0.1, tValid + 0.45)) : 0; INSP.g.visible = out > 0.01;
    if (INSP.g.visible) { const base = TW(WIN_X + 0.05, DK - 0.05, 0.75 + 0.15 * out); const reach = ramp(t, tTicket - 0.1, tTicket + 0.4); const clk = shakeAt(t, tClick - 0.02, 1, 0.3);
      pose(INSP, { pos: base, yaw: 0, tilt: 0.12 + 0.48 * out, mood: t > tValid ? 'happy' : (t > tTicket - 0.1 ? 'stern' : 'happy'), armR: [0.35, lerp(0.4, 1.75, reach)], stretchR: 1 + 0.55 * reach, armL: t > tValid ? [2.4 + 0.3 * Math.sin(t * 9), 0.2] : [0.3, 0.6], nod: -0.25 * out, squash: 1 - 0.05 * clk }); } }
  // camera
  const cc = cam(t);
  // train headlights, brake sparks, dust
  [V3(-0.1, 1.75, -0.85), V3(-0.1, 1.75, 0.85)].forEach((p, i) => { const w = TW(p.x, p.y, p.z); HLS[i].position.copy(w); HLS[i].visible = TR.visible; HLS[i].material.opacity = 0.85 * clamp((w.distanceTo(cc.p) - 6) / 8); });
  const brk = right ? (t > tRushes + 0.3 && t < tOpens - 0.4) : (t > tB && t < tB + 0.6); SPARK.forEach((s, i) => { s.visible = brk; if (!brk) return; const a = (t * 4 + i / 16) % 1, sg = i % 2 ? 1 : -1, bx = [3.5, 16.5, 24, 40][i % 4]; s.position.copy(TW(bx + 1.0 + a * 1.5, 0.3 + a * 0.6 * hash(i), sg * (0.8 + a * 0.5))); s.material.opacity = 0.9 * (1 - a); });
  const dOn = spinW; DUST.forEach((s, i) => { const a = (t * 2.6 + i / 10) % 1; s.visible = dOn; if (!dOn) return; const sg = i % 2 ? 0.85 : -0.85; s.position.copy(HW_(sg, 0.25 + a * 0.6, 1.5 + a * 2.0)); s.scale.setScalar(0.4 + a * 1.2); s.material.opacity = 0.6 * (1 - a); });
  // shutters + clock hands
  { const open = !right ? Math.max(ramp(t, tLand - 0.5, tLand - 0.2) * (1 - ramp(t, tEvery - 0.1, tEvery + 0.2)), ramp(t, tHonk1 - 0.3, tHonk1 - 0.12) * (1 - ramp(t, tHonk1 + 0.3, tHonk1 + 0.45)), ramp(t, tHonk2 - 0.3, tHonk2 - 0.12)) : 0;
    SHUT.forEach(p => p.rotation.y = -p.userData.s * 1.5 * open);
    const spin = !right ? ramp(t, tEvery - 0.05, tHonk1 - 0.15) : 0; const m = -(0.6 + 2 * PI * 0.92 * spin) * 1 + (spin >= 1 ? 0 : 0); HANDM.rotation.z = -(PI * 2 * (0.66 + 0.34 * spin)); HANDH.rotation.z = -(PI * 2 * (11 / 12 + spin / 12)); }
  BURSTS.update(t);
  // camera apply
  const fovK = right ? punch(t, tClunkR, 0.06) * punch(t, tRushes + 0.1, 0.05) * punch(t, tClick, 0.06) * punch(t, tGreen, 0.05) * punch(t, tPassed + 0.1, 0.06) : punch(t, tClunk, 0.06) * punch(t, tExpress, 0.05) * punch(t, tClunkW, 0.08) * punch(t, tWhistles, 0.06) * punch(t, tB, 0.08) * punch(t, tHonk1, 0.06) * punch(t, tHonk2, 0.06);
  camera.fov = cc.fov * fovK; camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tClunkR, 0.08, 0.5) + shakeAt(t, tRushes, 0.1, 0.8) : shakeAt(t, tClunk, 0.12, 0.6) + shakeAt(t, tClunkW, 0.2, 0.5) + (t > tNow && t < tB && t < tSMc ? 0.03 : 0) + shakeAt(t, tB, 0.25, 0.6) + shakeAt(t, tLand, 0.15, 0.5);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.06 * Math.sin(phs) + sk * Math.sin(t * 61), 0.04 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const closeS = right && t > R3 && t < R4; const closeT = right && t > tClick - 0.2 && t < R6;
  if (closeS) setFocus(cc.p.distanceTo(SIGM.head.getWorldPosition(V3())), 0.45); else if (closeT) setFocus(cc.p.distanceTo(TICKW), 0.4); else setFocus(10, 0);
  SIGM.head.updateMatrixWorld(true); INSP.head.updateMatrixWorld(true); STM.head.updateMatrixWorld(true);
  screen = { sig: project(SIGM.head.getWorldPosition(V3()).add(V3(0, 0.7, 0))), insp: project(INSP.head.getWorldPosition(V3()).add(V3(0, 0.6, 0))), stm: project(STM.head.getWorldPosition(V3()).add(V3(0, 0.8, 0))), car: project(HW_(0, 2.0, 0)), tick: project(TICKW.clone().add(V3(0, 0.4, 0))) };
  void vT;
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
    floatText('CLUNK!', W / 2, 640, t, tClunk - 0.05, tPoints - 0.3, 130, YEL, -0.06);
    P_('THE POINTS SWITCH', RED, tPoints - 0.2, tYoure - 0.1, 54, iconWarn);
    P_('YOU: ON THE RAILS', RED, tYoure, tAndH - 0.1, 56, iconWarn);
    floatText('TOOOOOT!', W / 2, 640, t, tExpress - 0.15, tWhat, 120, YEL, 0.05);
    P_('THE EXPRESS', RED, tExpress - 0.1, S('wrong1').start - 0.1, 58, iconWarn);
    floatText('VROOM!', W / 2 - 110, 640, t, tFloor, tOutrun + 0.4, 120, YEL, -0.08);
    floatText('CLUNK!', W / 2, 620, t, tClunkW - 0.05, tCoupled + 0.1, 130, YEL, 0.06);
    P_('COUPLED', RED, tCoupled - 0.05, tNow - 0.1, 58, iconX);
    P_('YOU: THE FRONT OF THE TRAIN', RED, tNow, S('wrong3').start - 0.1, 44, iconWarn);
    floatText('TWEEEET!', W / 2, 600, t, tWhistles - 0.1, tBufc - 0.05, 110, '#ffffff', -0.05);
    floatText('BOING!', W / 2, 620, t, tB, tInto + 0.3, 140, YEL, 0.06);
    floatText('HONK!', W / 2 - 150, 600, t, tHonk1 - 0.05, tHonk1 + 0.6, 120, YEL, -0.08); floatText('HONK!', W / 2 + 150, 660, t, tHonk2 - 0.05, tRew0, 120, YEL, 0.08);
    P_('NEW: STATION CUCKOO', RED, tHonk1 + 0.2, tRew0, 52, iconX, 1530);
  }
  if (right && t < tOutro) {
    P_('STOP', GREEN, tStop - 0.05, tHaz - 0.06, 60, iconCheck); P_('HAZARDS ON', GREEN, tHaz, tWave - 0.06, 58, iconCheck); P_('WAVE TO THE SIGNAL BOX', GREEN, tWave, R3, 48, iconCheck);
    bubble('OH!', screen.sig, tSees, tGrabs - 0.3, 64);
    floatText('CLUNK!', W / 2, 640, t, tClunkR - 0.05, R4, 130, YEL, -0.06);
    P_('POINTS: TO THE SIDING', GREEN, tSwitchR - 0.1, tAnd4 - 0.1, 50, iconCheck);
    floatText('WHOOOSH!', W / 2, 640, t, tRushes - 0.05, R5, 120, '#ffffff', -0.05);
    bubble('TICKET, PLEASE!', screen.insp, tTicket - 0.05, tClick - 0.2, 52);
    floatText('CLICK!', W / 2 + 140, 620, t, tClick - 0.05, tValid + 0.2, 110, YEL, 0.08);
    P_('VALID', GREEN, tValid - 0.05, R6, 62, iconCheck);
    bubble('THANK YOU!', screen.sig, tSigM - 0.2, tOwn - 0.2, 54);
    P_('NEW: YOUR OWN GREEN SIGNAL', GREEN, tGreen - 0.1, R7, 44, iconHeart);
  }
}
start(update, hud);
