// Episode 122 (classic format, LOOK2): heavy snow, a little level crossing in the countryside - then a horn: a snow-plough train clears the tracks, and the road, and scoops your car up onto its blade.
// wrong: floor it, drive off the blade -> wheels spin, the snow piles up, the blade throws you with the snow -> over the forest, plop into Santa's sleigh -> the reindeer panic and take off, without Santa: next stop, the North Pole.
// right: engine off, handbrake, hazards -> you're part of the train, enjoy the ride -> thick snow, your hazards light the way, the driver sees a school bus stuck on the tracks -> he brakes just in time, hello kids -> at the station the blade sets you down, the driver's present: your very own snow plough, toot toot.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, plane, box, instanced,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: track along x (train runs to +x, train-local x = 0 is the back of the blade = loco front), road along z at x = 0 (hero drives to -z).

// ---------------- timing ----------------
const tLevel = WT('hook1', 'level'), tHalf = WT('hook1', 'halfway');
const tHorn = WT('hook2', 'horn'), tSP = WT('hook2', 'snowplough'), tClears = WT('hook2', 'clears'), tRoad = WT('hook2', 'road'), tScoops = WT('hook2', 'scoops'), tOnto = WT('hook2', 'onto'), tBladeH = WT('hook2', 'blade'), tWhat = WT('hook2', 'what');
const tFloor = WT('wrong1', 'floor'), tDrive = WT('wrong1', 'drive');
const tWheels = WT('wrong2', 'wheels'), tSnowP = WT('wrong2', 'snow'), tPiles = WT('wrong2', 'piles'), tAnd2 = WT('wrong2', 'and'), tThrows = WT('wrong2', 'throws'), tWhoosh = WT('wrong2', 'whoosh');
const tOver = WT('wrong3', 'over'), tForest = WT('wrong3', 'forest'), tPlop = WT('wrong3', 'plop'), tInto = WT('wrong3', 'into'), tSleigh = WT('wrong3', 'sleigh'), tRein = WT('wrong3', 'reindeer'), tPanic = WT('wrong3', 'panic'), tTake = WT('wrong3', 'take'), tWithout = WT('wrong3', 'without'), tNext = WT('wrong3', 'next'), tPole = WT('wrong3', 'pole');
const tEngine = WT('right2', 'engine'), tHB = WT('right2', 'handbrake'), tHaz = WT('right2', 'hazards');
const tPart = WT('right3', 'part'), tEnjoy = WT('right3', 'enjoy');
const tThick = WT('right4', 'thick'), tLight = WT('right4', 'light'), tAnd4 = WT('right4', 'and'), tDriver = WT('right4', 'driver'), tSees = WT('right4', 'sees'), tSchool = WT('right4', 'school'), tStuck = WT('right4', 'stuck');
const tBrakes = WT('right5', 'brakes'), tTime = WT('right5', 'time'), tHello = WT('right5', 'hello'), tKids = WT('right5', 'kids');
const tStation = WT('right6', 'station'), tSets = WT('right6', 'sets'), tDown = WT('right6', 'down'), tDrv6 = WT('right6', "driver's"), tPres = WT('right6', 'present'), tOwn = WT('right6', 'own'), tSnow6 = WT('right6', 'snow'), tPlough = WT('right6', 'plough'), tToot1 = WT('right6', 'toot', 0), tToot2 = WT('right6', 'toot', 1);
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const R3 = S('right3').start - 0.15, R4 = S('right4').start - 0.15, R5 = S('right5').start - 0.15, R6 = S('right6').start - 0.15, R7 = S('right7').start - 0.25;
const isRight = t => t > tRew0 + 0.5;
const SHY = 0.3, SHX = 2.1, ZC = -0.3; // shelf top height, car centre on the shelf (train-local x), car z on the crossing

// ---------------- monotone keys ----------------
function mono(keys) { const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (T[i + 1] - T[i]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (T[i + 1] < t) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m[i + 1]; }; }

// ---------------- train motion (pure functions of t) ----------------
const DT = 0.005, NT = Math.ceil((TOTAL + 1) / DT) + 2;
const tAtt = tScoops + 0.1; // car centre reaches the shelf centre
const vW = t => 14 - 2 * ramp(t, tAtt - 0.3, tAtt + 0.9);
const XWt = new Float32Array(NT); for (let i = 1; i < NT; i++) XWt[i] = XWt[i - 1] + vW((i - 0.5) * DT) * DT;
const tab = (A, t) => { const u = clamp(t / DT, 0, NT - 1.001), i = Math.floor(u); return lerp(A[i], A[i + 1], u - i); };
const XW0 = -SHX - tab(XWt, tAtt); const XW = t => tab(XWt, t) + XW0;
const tBrk = tBrakes - 0.05, tStopR = tTime + 0.1;
const vR = t => t < tBrk ? 12 : 12 * (1 - ease(clamp((t - tBrk) / (tStopR - tBrk))));
const XRt = new Float32Array(NT); for (let i = 1; i < NT; i++) { const tt = (i - 0.5) * DT; XRt[i] = XRt[i - 1] + (tt > tRew1 ? vR(tt) : 0) * DT; }
const XR0 = XW(REW_TARGET) - tab(XRt, tRew1); const XR = t => tab(XRt, Math.max(t, tRew1)) + XR0;
const XSTOP = XR(TOTAL); const XS = Math.round((XSTOP + 4.3 + 0.75 + 1.3) * 100) / 100; // bus centre x (station crossing)
const vNow = (t, right) => right ? (t > tRew1 ? vR(t) : 12) : vW(t);
const Xn = (t, right) => right ? XR(t) : XW(t);
console.warn('XW(REW)', XW(REW_TARGET).toFixed(1), 'XS', XS, 'XW(throw)', XW(tThrows).toFixed(1));

// ---------------- world ----------------
scene.background = new THREE.Color('#8197b6'); scene.fog = new THREE.Fog(new THREE.Color('#cdd7e4'), 40, 560);
hemi.groundColor = new THREE.Color('#c8d3e2');
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
function rrC(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
const snowT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f1f5fa'; g.fillRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 1100; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '178,198,224' : '255,255,255'},${0.05 + R() * 0.12})`; const x = R() * w, y = R() * h; g.beginPath(); g.ellipse(x, y, 6 + R() * 40, 2 + R() * 9, R() * 3, 0, 7); g.fill(); } }, true);
const snowM = L('#ffffff', { map: snowT });
{ const m = plane(-1500, 1500, -1500, 1500, snowM, 0, 100); m.receiveShadow = true; scene.add(m); }
// packed-snow roads (crossing + station forecourt) with tyre tracks
const roadT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#d9e1ea'; g.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(255,255,255,${0.1 + R() * 0.25})`; g.beginPath(); g.ellipse(R() * w, R() * h, 4 + R() * 30, 2 + R() * 6, R() * 3, 0, 7); g.fill(); }
  for (const x of [0.22, 0.38, 0.62, 0.78]) { g.fillStyle = 'rgba(120,138,160,0.35)'; g.fillRect(x * w - 13, 0, 26, h); } }, true);
const roadM = L('#ffffff', { map: roadT, ...ofs(2) });
const rp = (x0, x1, z0, z1, rep = 9) => { const m = plane(x0, x1, z0, z1, roadM, 0.015, 1); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) === 0 ? 0 : 1, (uv.getY(i)) * (z1 - z0) / rep); scene.add(m); return m; };
rp(-3.6, 3.6, -400, 400);
// track: ballast, sleepers, rails (cleared behind the plough, buried under a snow layer in front)
const balT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#7d766e'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4200; i++) { const v = 90 + R() * 100; g.fillStyle = `rgb(${v + 6},${v},${v - 6})`; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 6, 3 + R() * 4, R() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.35)'; for (let i = 0; i < 700; i++) g.fillRect(R() * w, R() * h, 3 + R() * 10, 2 + R() * 4); }, true);
{ const m = plane(-1500, 3000, -2.1, 2.1, L('#ffffff', { map: balT, ...ofs(1) }), 0.02, 4); scene.add(m); }
const railM = STD('#9aa1aa', { metalness: 0.8, roughness: 0.3 });
{ const sl = []; for (let x = -1200; x < 2600; x += 0.7) sl.push([x, 0.08, 0, 0]); const m = instanced(new THREE.BoxGeometry(0.26, 0.12, 2.5), L('#5f4c3c'), sl, false); m.frustumCulled = false;
  for (const s of [-0.72, 0.72]) box(3800, 0.16, 0.09, railM, 700, 0.22, s, false, true); }
// snow layer on the track ahead of the plough: segments split at the two road crossings
const snowLayM = L('#ffffff', { map: snowT });
const SEG = [[-1200, -3.6], [3.6, 0], [0, 2600]].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), snowLayM); m.receiveShadow = true; m.castShadow = false; scene.add(m); return m; });
function setLayer(x0, xs) { const lims = [[-1200, -3.6], [3.6, xs - 7.2], [xs + 3.8, 2600]]; SEG.forEach((m, i) => { const a = Math.max(lims[i][0], x0), b = lims[i][1]; if (b - a < 0.05) { m.visible = false; return; } m.visible = true; m.scale.set(b - a, 0.36, 4.6); m.position.set((a + b) / 2, 0.18, 0); }); }
// snow banks along the cleared track (the plough throws snow aside): low mounds that appear behind the blade
const bankM = STD('#f6f9fd', { roughness: 0.95 }); const BANKS = [[-1, 0], [1, 0], [-1, 1], [1, 1]].map(([s, k]) => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), bankM); m.castShadow = false; m.receiveShadow = true; scene.add(m); m.userData.s = s; m.userData.k = k; return m; });
function setBanks(x1, xs) { BANKS.forEach(m => { const a = m.userData.k ? 3.6 : -1200, b = Math.min(x1, m.userData.k ? xs - 7.2 : -3.6); m.visible = b - a > 1; if (!m.visible) return; m.scale.set(b - a, 0.55, 1.6); m.position.set((a + b) / 2, 0.2, m.userData.s * 3.6); }); }
// crossbuck signs at the crossing
const poleM = STD('#e8ecef', { roughness: 0.5 }), dkM = STD('#33383f', { roughness: 0.7 }), stM = STD('#a9afb8', { metalness: 0.7, roughness: 0.35 });
const xbT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e11d2e'; for (let i = 0; i < 6; i++) g.fillRect(i * 96 + 20, 0, 48, h); g.strokeStyle = '#e11d2e'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); });
function crossbuck(x, z, ry) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); ad(cyl(0.06, 3.2, 10), poleM, 0, 1.6, 0, g); for (const a of [0.6, -0.6]) { const b = ad(new THREE.BoxGeometry(1.5, 0.2, 0.04), L('#fff', { map: xbT }), 0, 2.75, 0.07, g, false); b.rotation.z = a; } const lb = ad(new THREE.BoxGeometry(0.9, 0.34, 0.14), dkM, 0, 2.05, 0.05, g, false); return g; }
crossbuck(-4.6, 3.4, 0); crossbuck(4.6, -3.4, PI);
// snowy pines: forest band between the track and the hill, plus scattered woods
const TREES = []; { const R = rng(4848); const ok = (x, z) => Math.abs(z) > 16 && !(Math.abs(x) < 34 && Math.abs(z) < 48) && !(x > XS - 16 && x < XS + 60 && z > -45 && z < 30);
  const hillD = (x, z) => ((x - 160) / 36) ** 2 + ((z + 84) / 30) ** 2;
  for (let i = 0; i < 2600; i++) { const x = 60 + R() * 220, z = -12 - R() * 50; if (ok(x, z) && hillD(x, z) > 1.1) TREES.push([x, z, 1.0 + R() * 0.9, R()]); }
  while (TREES.length < 5200) { const a = R() * PI * 2, r = 30 + R() * 520, x = Math.cos(a) * r + 120, z = Math.sin(a) * r; if (ok(x, z) && hillD(x, z) > 1.3 && (z > 14 || z < -64 || x < 50 || x > 300)) TREES.push([x, z, 1.0 + R() * 1.0, R()]); }
  const n = TREES.length; const coneI = new THREE.InstancedMesh(new THREE.ConeGeometry(1.9, 4.0, 7), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n * 3); const trk = new THREE.InstancedMesh(cyl(0.18, 1.4, 5, 0.26), L('#5d3f25'), n);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
  TREES.forEach(([x, z, s, r], i) => { _m.compose(V3(x, 0.7 * s, z), _q.identity(), V3(s, s, s)); trk.setMatrixAt(i, _m); _e.set(0, r * 6, 0); _q.setFromEuler(_e); for (let k = 0; k < 3; k++) { const sc = s * (1 - k * 0.24); _m.compose(V3(x, s * (2.4 + k * 1.55), z), _q, V3(sc, sc * 0.85, sc)); coneI.setMatrixAt(i * 3 + k, _m); coneI.setColorAt(i * 3 + k, _c.set(k === 2 ? '#eef4fa' : (k === 1 ? '#5a8a66' : '#2c5a3a'))); } });
  coneI.castShadow = true; trk.castShadow = false; scene.add(coneI); scene.add(trk); coneI.frustumCulled = trk.frustumCulled = false; }
// the hill with the sleigh (wrong branch)
const XL = 160, ZL = -84, HL_ = 10;
const hillY = (x, z) => HL_ * Math.sqrt(Math.max(0, 1 - ((x - XL) / 36) ** 2 - ((z - ZL) / 30) ** 2));
{ const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24, 0, PI * 2, 0, HP), snowM); m.scale.set(36, HL_, 30); m.position.set(XL, 0, ZL); m.receiveShadow = true; m.castShadow = true; scene.add(m); }
// distant white hills
{ const hg = new THREE.SphereGeometry(1, 32, 10, 0, PI * 2, 0, HP); const hl = []; const RH = rng(9); for (let k = 0; k < 30; k++) { const a = k / 30 * PI * 2 + RH() * 0.1, r = 700 + RH() * 200; hl.push([120 + Math.cos(a) * r, -2, Math.sin(a) * r, 0, 110 + RH() * 120, 40 + RH() * 60, 110 + RH() * 120]); } const hm = instanced(hg, L('#e5edf5'), hl, false); hm.frustumCulled = false; scene.add(hm); }
// farmhouse with lit windows near the crossing
{ const g = new THREE.Group(); g.position.set(-26, 0, -30); g.rotation.y = 0.4; scene.add(g); ad(new THREE.BoxGeometry(8, 4.5, 6), L('#c9563c'), 0, 2.25, 0, g); const sh = new THREE.Shape(); sh.moveTo(-4.6, 0); sh.lineTo(4.6, 0); sh.lineTo(0, 3.2); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: 6.8, bevelEnabled: false }); rg.translate(0, 0, -3.4); ad(rg, L('#f4f8fc'), 0, 4.5, 0, g);
  for (const x of [-2.2, 2.2]) ad(new THREE.PlaneGeometry(1.2, 1.3), new THREE.MeshBasicMaterial({ color: '#ffcf7a', toneMapped: false }), x, 2.4, 3.02, g, false); ad(cyl(0.3, 1.6, 10), L('#7a3a2a'), 2.4, 7, 0, g); }

// ---------------- station set (right branch): bus stuck on the tracks, platform, little station house ----------------
const STN = new THREE.Group(); scene.add(STN); STN.position.x = XS;
rp(XS - 7.2, XS + 3.8, -300, 6);
{ const pm = L('#c9c4ba'), edge = L('#f2c230'); ad(new THREE.BoxGeometry(44, 0.85, 4.4), [pm, pm, snowM, pm, pm, pm], 27, 0.42, 5.5, STN); ad(new THREE.BoxGeometry(44, 0.03, 0.35), edge, 27, 0.86, 3.5, STN, false);
  const hg = new THREE.Group(); hg.position.set(22, 0.85, 10.6); STN.add(hg); ad(new THREE.BoxGeometry(12, 4.2, 5), L('#e8d6b4'), 0, 2.1, 0, hg); const sh = new THREE.Shape(); sh.moveTo(-6.8, 0); sh.lineTo(6.8, 0); sh.lineTo(0, 2.6); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: 5.8, bevelEnabled: false }); rg.translate(0, 0, -2.9); ad(rg, L('#f4f8fc'), 0, 4.2, 0, hg);
  for (const x of [-3.6, 0, 3.6]) ad(new THREE.PlaneGeometry(1.4, 1.6), new THREE.MeshBasicMaterial({ color: '#ffd38a', toneMapped: false }), x, 2.2, -2.52, hg, false);
  const sT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1c4e8a'; rrC(g, 0, 0, w, h, 28); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; rrC(g, 12, 12, w - 24, h - 24, 20); g.stroke(); g.fillStyle = '#fff'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('HOLLY HILL', w / 2, h / 2 + 6, w - 60); });
  for (const x of [8, 40]) { const s = new THREE.Group(); s.position.set(x, 0.85, 7.2); STN.add(s); for (const q of [-1.3, 1.3]) ad(cyl(0.06, 2.8, 8), stM, q, 1.4, 0, s); const p = ad(new THREE.PlaneGeometry(3.2, 0.8), L('#fff', { map: sT }), 0, 2.6, -0.05, s, false); p.rotation.y = PI; }
  // lamps with warm light
  for (const x of [14, 30]) { ad(cyl(0.07, 4.4, 8), dkM, x, 0.85 + 2.2, 7.0, STN); ad(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffd58a', toneMapped: false }), x, 0.85 + 4.4, 6.7, STN, false); }
  // Christmas tree with lights on the platform
  const tg = new THREE.Group(); tg.position.set(9, 0.85, 5.8); STN.add(tg); for (let k = 0; k < 4; k++) ad(new THREE.ConeGeometry(1.5 - k * 0.3, 1.6, 10), L('#2f6e3f'), 0, 0.9 + k * 0.9, 0, tg); const cols = ['#ff3b30', '#ffd60a', '#2f7bff', '#ffffff']; for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 0.5 + i * 0.13, r = 1.35 - y * 0.28; ad(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: cols[i % 4], toneMapped: false }), Math.cos(a) * r, y, Math.sin(a) * r, tg, false); }
  ad(new THREE.OctahedronGeometry(0.28), new THREE.MeshBasicMaterial({ color: '#ffd60a', toneMapped: false }), 0, 4.45, 0, tg, false); }
const stLamp = new THREE.PointLight('#ffc77a', 0, 40, 1.2); stLamp.position.set(XS + 6, 6, -2); scene.add(stLamp);
// the school bus (stuck across the tracks, nose to -z), kids at the windows on the -x side
const BUS = new THREE.Group(); BUS.position.set(XS, 0, 0.5); scene.add(BUS);
const kidsT = (wave) => canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#f2b51c'; g.fillRect(0, 0, w, h); const sk = ['#f1c7a0', '#8a5638', '#e6b088', '#f3d0b0', '#c58a5e', '#f0c49c', '#a86a44']; const hair = ['#3a2a1c', '#111', '#e0b040', '#b5512a', '#2a1a10', '#6a3a1c', '#111'];
  for (let i = 0; i < 7; i++) { const x = 18 + i * 144, cx = x + 62; g.fillStyle = '#26313f'; g.fillRect(x, 10, 124, 108); g.fillStyle = '#3a4a5e'; g.fillRect(x + 8, 16, 30, 96);
    g.fillStyle = hair[i]; g.beginPath(); g.arc(cx, 66, 34, PI, 0); g.fill(); g.fillStyle = sk[i]; g.beginPath(); g.arc(cx, 72, 30, 0, PI * 2); g.fill();
    g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 11, 66, wave ? 8 : 7, 0, 7); g.fill(); } g.fillStyle = '#111'; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 11, 67, 3.5, 0, 7); g.fill(); }
    g.strokeStyle = '#7a2b22'; g.lineWidth = 4; g.beginPath(); if (wave) { g.fillStyle = '#7a2b22'; g.arc(cx, 82, 10, 0, PI); g.fill(); } else g.arc(cx, 80, 9, 0.2, PI - 0.2); g.stroke();
    if (wave) { g.fillStyle = sk[i]; const hx = cx + (i % 2 ? 36 : -36); g.beginPath(); g.ellipse(hx, 40, 11, 15, i % 2 ? 0.3 : -0.3, 0, 7); g.fill(); g.fillRect(hx - 5, 50, 10, 40); } } });
const KT0 = kidsT(false), KT1 = kidsT(true);
let busWin; { const yb = STD('#f2b51c', { roughness: 0.45 }), blk = STD('#1b1b1d', { roughness: 0.6 });
  ad(new THREE.BoxGeometry(2.5, 2.4, 9.6), yb, 0, 1.75, 0.6, BUS); ad(new THREE.BoxGeometry(2.4, 1.3, 1.8), yb, 0, 1.2, -5.0, BUS); ad(new THREE.BoxGeometry(2.52, 0.12, 9.62), blk, 0, 1.45, 0.6, BUS, false); ad(new THREE.BoxGeometry(2.3, 0.2, 9.3), STD('#f7f7f2'), 0, 3.0, 0.6, BUS);
  for (const s of [-1, 1]) for (const z of [-4.6, 3.6]) { const w = ad(cyl(0.5, 0.36, 18), blk, s * 1.15, 0.5, z, BUS); w.rotation.z = HP; }
  busWin = ad(new THREE.PlaneGeometry(9.0, 1.1), STD('#fff', { map: KT0, roughness: 0.4 }), -1.265, 2.25, 0.8, BUS, false); busWin.rotation.y = -HP;
  const w2 = ad(new THREE.PlaneGeometry(9.0, 1.1), STD('#fff', { map: KT0, roughness: 0.4 }), 1.265, 2.25, 0.8, BUS, false); w2.rotation.y = HP; BUS.userData.w2 = w2;
  const sT = canvasTex(512, 96, (g, w, h) => { g.fillStyle = '#f2b51c'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SCHOOL BUS', w / 2, h / 2 + 4, w - 30); });
  const st = ad(new THREE.PlaneGeometry(2.3, 0.42), L('#fff', { map: sT }), 0, 2.72, -4.22, BUS, false); st.rotation.y = PI; ad(new THREE.BoxGeometry(2.2, 0.85, 0.06), STD('#26313f', { roughness: 0.1 }), 0, 2.15, -4.21, BUS, false);
  for (const s of [-1, 1]) ad(new THREE.SphereGeometry(0.14, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff6d0', toneMapped: false }), s * 0.85, 1.25, -5.92, BUS, false);
  // snowdrift around the wheels (stuck)
  for (const z of [-4.6, 3.6]) for (const s of [-1, 1]) { const d = ad(new THREE.SphereGeometry(1, 16, 10), STD('#f6f9fd', { roughness: 0.95 }), s * 1.3, 0.05, z, BUS, false); d.scale.set(0.9, 0.55, 1.3); } }

// ---------------- the snow-plough loco (TR group, origin = train-local 0 at rail level) ----------------
const TR = new THREE.Group(); scene.add(TR);
const redM = STD('#c81e24', { roughness: 0.42 }), ylM = STD('#f2c230', { roughness: 0.45 }), grM = STD('#5d636b', { roughness: 0.6 }), glassM = STD('#9fc0d8', { roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.28, depthWrite: false });
const whG = cyl(0.45, 0.16, 22); whG.rotateX(HP);
// underframe + bogies
ad(new THREE.BoxGeometry(16.4, 0.45, 2.7), dkM, -8.5, 1.15, 0, TR); for (const bx of [-3.6, -13.4]) { ad(new THREE.BoxGeometry(3.4, 0.5, 2.0), dkM, bx, 0.75, 0, TR); for (const a of [-0.95, 0.95]) for (const z of [-0.72, 0.72]) ad(whG, stM, bx + a, 0.62, z, TR); }
ad(new THREE.BoxGeometry(0.35, 0.6, 2.8), dkM, -0.45, 1.05, 0, TR); // buffer beam
// long hood (x -16.4 .. -4.8) and the cab (x -4.8 .. -1.6), low nose (x -1.6 .. -0.5)
const hood = ad(new THREE.BoxGeometry(11.6, 2.5, 2.4), redM, -10.6, 2.6, 0, TR); ad(new THREE.BoxGeometry(11.62, 0.28, 2.42), ylM, -10.6, 1.65, 0, TR, false); ad(new THREE.BoxGeometry(11.4, 0.2, 2.1), grM, -10.6, 3.95, 0, TR);
for (let i = 0; i < 6; i++) ad(new THREE.BoxGeometry(1.0, 0.9, 0.04), grM, -14.8 + i * 1.6, 2.7, 1.22, TR, false), ad(new THREE.BoxGeometry(1.0, 0.9, 0.04), grM, -14.8 + i * 1.6, 2.7, -1.22, TR, false);
ad(new THREE.BoxGeometry(1.1, 1.3, 2.6), redM, -1.05, 2.0, 0, TR); ad(new THREE.BoxGeometry(1.12, 0.28, 2.62), ylM, -1.05, 1.65, 0, TR, false);
const CAB = new THREE.Group(); CAB.position.set(-3.2, 1.4, 0); TR.add(CAB); { const w = 3.2, d = 2.9, h = 3.3; // hollow cab (local x -1.6..1.6)
  ad(new THREE.BoxGeometry(w, 0.1, d), dkM, 0, 0.05, 0, CAB); ad(new THREE.BoxGeometry(w + 0.1, 0.18, d + 0.1), redM, 0, h, 0, CAB);
  ad(new THREE.BoxGeometry(0.12, 1.55, d), redM, 1.6, 0.78, 0, CAB); ad(new THREE.BoxGeometry(0.12, 0.35, d), redM, 1.6, h - 0.18, 0, CAB); for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.12, 1.5, 0.22), redM, 1.6, 2.3, s * (d / 2 - 0.11), CAB);
  ad(new THREE.BoxGeometry(0.12, h, d), redM, -1.6, h / 2, 0, CAB);
  for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(w, 1.55, 0.12), redM, 0, 0.78, s * d / 2, CAB); ad(new THREE.BoxGeometry(w, 0.35, 0.12), redM, 0, h - 0.18, s * d / 2, CAB); ad(new THREE.BoxGeometry(0.9, 1.5, 0.12), redM, -1.15, 2.3, s * d / 2, CAB); ad(new THREE.BoxGeometry(0.4, 1.5, 0.12), redM, 1.4, 2.3, s * d / 2, CAB); }
  ad(new THREE.BoxGeometry(w + 0.12, 0.28, d + 0.12), ylM, 0, 0.26, 0, CAB, false);
  const gl = ad(new THREE.PlaneGeometry(d - 0.44, 1.5), glassM, 1.62, 2.3, 0, CAB, false); gl.rotation.y = HP; gl.userData.noAO = true;
  const gl2 = ad(new THREE.PlaneGeometry(1.9, 1.5), glassM, -0.25, 2.3, 1.46, CAB, false); gl2.userData.noAO = true;
  ad(new THREE.BoxGeometry(0.8, 0.9, 1.0), grM, 0.9, 0.55, 0.6, CAB); // console
  // big headlights + top light
  for (const s of [-1, 1]) ad(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 18), new THREE.MeshBasicMaterial({ color: '#fffbe6', toneMapped: false }), 1.67, 0.8, s * 0.95, CAB, false).rotation.z = HP;
  ad(new THREE.CylinderGeometry(0.22, 0.22, 0.12, 18), new THREE.MeshBasicMaterial({ color: '#fffbe6', toneMapped: false }), 1.67, h + 0.3, 0, CAB, false).rotation.z = HP; ad(new THREE.BoxGeometry(0.4, 0.5, 0.6), redM, 1.5, h + 0.3, 0, CAB);
  const wipers = []; for (const s of [-1, 1]) { const wp = new THREE.Group(); wp.position.set(1.7, 1.62, s * 0.62); CAB.add(wp); ad(new THREE.BoxGeometry(0.03, 1.2, 0.05), dkM, 0, 0.6, 0, wp, false); wipers.push(wp); } CAB.userData.wipers = wipers; }
const nameT = canvasTex(1536, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 140px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#6a0b10'; g.strokeText('SNOWBUSTER', w / 2, h / 2 + 6, w - 40); g.fillStyle = '#ffffff'; g.fillText('SNOWBUSTER', w / 2, h / 2 + 6, w - 40); });
for (const s of [-1, 1]) { const m = ad(new THREE.PlaneGeometry(8.4, 1.05), STD('#fff', { map: nameT, transparent: true, roughness: 0.5 }), -10.6, 2.95, s * 1.215, TR, false); if (s < 0) m.rotation.y = PI; }
ad(cyl(0.22, 0.8, 12), dkM, -9, 4.3, 0, TR); ad(new THREE.SphereGeometry(0.2, 12, 8), new THREE.MeshBasicMaterial({ color: '#ff8a00', toneMapped: false }), -4.4, 4.95, 0, TR, false); const BEAC = TR.children[TR.children.length - 1];
const HORN = ad(new THREE.ConeGeometry(0.16, 0.6, 12, 1, true), STD('#d9dde3', { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }), -2.2, 4.95, 0.6, TR, false); HORN.rotation.z = -HP;
// the blade: curved mould board + flat shelf + lip (BLD group, train-local x = 0 .. 4.3)
const BLD = new THREE.Group(); TR.add(BLD);
{ const sh = new THREE.Shape(); const prof = []; for (let i = 0; i <= 16; i++) { const u = i / 16; prof.push([0.25 + 1.15 * u * u, 0.2 + 3.1 * u]); } sh.moveTo(prof[0][0], prof[0][1]); prof.forEach(p => sh.lineTo(p[0], p[1])); for (let i = 16; i >= 0; i--) sh.lineTo(prof[i][0] - 0.16, prof[i][1] + 0.02); sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 6.4, bevelEnabled: false }); g.translate(0, 0, -3.2); ad(g, ylM, 0, 0, 0, BLD);
  const chev = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#f2c230'; c.fillRect(0, 0, w, h); c.fillStyle = '#16181c'; for (let i = -2; i < 20; i++) { c.beginPath(); c.moveTo(i * 64, h); c.lineTo(i * 64 + 32, h); c.lineTo(i * 64 + 64, 0); c.lineTo(i * 64 + 32, 0); c.fill(); } });
  const top = ad(new THREE.BoxGeometry(0.3, 0.32, 6.5), [L('#fff', { map: chev }), L('#fff', { map: chev }), ylM, ylM, ylM, ylM], 1.35, 3.28, 0, BLD, false); top.material[0].map.repeat.set(1, 1);
  const shelf = ad(new THREE.BoxGeometry(3.4, 0.16, 6.4), [stM, stM, STD('#55595f', { roughness: 0.7 }), dkM, stM, stM], 2.1, SHY - 0.08, 0, BLD); for (const s of [-1, 1]) ad(new THREE.BoxGeometry(3.4, 0.03, 0.25), ylM, 2.1, SHY + 0.01, s * 3.05, BLD, false);
  const lip = ad(new THREE.BoxGeometry(0.8, 0.1, 6.4), stM, 4.15, 0.17, 0, BLD); lip.rotation.z = -0.32;
  for (const s of [-1, 1]) { const a = ad(new THREE.BoxGeometry(1.0, 0.3, 0.3), dkM, -0.05, 1.2, s * 1.0, BLD); a.rotation.z = 0.5; } }
// snow bow-wave in front of the blade (pushed snow)
const BOW = new THREE.Group(); BLD.add(BOW); { const R = rng(31); for (let i = 0; i < 12; i++) { const m = ad(new THREE.SphereGeometry(1, 14, 8), STD('#f8fbff', { roughness: 0.95 }), 4.7 + R() * 0.8, 0.1, -3.1 + i * 0.56, BOW, false); m.scale.set(0.9 + R() * 0.5, 0.55 + R() * 0.35, 0.6 + R() * 0.3); } }
// driver (sits in the cab, faces +x)
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.trim) { const b = add(new THREE.BoxGeometry(0.1, 0.62, 0.05), whiteM, 0, 0.8, 0.25 * (o.fat || 1), torsoG); const bl = add(cyl(0.33 * (o.fat || 1), 0.12, 20), blackM, 0, 0.62, 0, torsoG); bl.scale.z = 0.85; add(new THREE.BoxGeometry(0.16, 0.13, 0.05), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.62, 0.29 * (o.fat || 1), torsoG); }
  if (o.vest) { const v = add(new THREE.CapsuleGeometry(0.3, 0.3, 6, 16), STD('#ff8a1a', { roughness: 0.7 }), 0, 0.86, 0, torsoG); v.scale.set(1.08, 0.95, 0.9); for (const y of [0.72, 0.95]) { const s = add(cyl(0.312, 0.05, 20), STD('#e8eef0', { roughness: 0.3, metalness: 0.4 }), 0, y, 0, torsoG); s.scale.z = 0.88; } }
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), o.vest ? STD('#ff8a1a', { roughness: 0.7 }) : sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), o.gloves ? STD(o.gloves) : sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); const nose = add(new THREE.SphereGeometry(o.bignose ? 0.075 : 0.055, 10, 8), o.rednose ? STD('#e98f86') : sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.05, 0.18, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.beard) { const bd = add(new THREE.SphereGeometry(0.3, 18, 14), STD('#f6f6f8', { roughness: 0.95 }), 0, -0.25, 0.12, head); bd.scale.set(1.1, 1.05, 0.8); smile.position.set(0, -0.1, 0.36); oh.position.set(0, -0.13, 0.37); }
  if (o.cap) { const c = STD(o.cap, { roughness: 0.6 }); add(new THREE.CylinderGeometry(0.34, 0.36, 0.2, 24), c, 0, 0.26, -0.02, head); const pk = add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20, 1, false, 0, PI), STD('#111'), 0, 0.17, 0.22, head); pk.rotation.y = -HP; pk.scale.set(1.3, 1, 1.2); add(new THREE.BoxGeometry(0.16, 0.06, 0.02), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.28, 0.35, head); }
  if (o.santa) { const c = STD('#c8102e', { roughness: 0.85 }); const hat = new THREE.Group(); hat.position.set(0, 0.2, -0.02); head.add(hat); add(cyl(0.37, 0.16, 22), whiteM, 0, 0.02, 0, hat); const cn = add(new THREE.ConeGeometry(0.33, 0.7, 20), c, 0, 0.4, -0.06, hat); cn.rotation.x = -0.45; add(new THREE.SphereGeometry(0.11, 12, 10), whiteM, 0, 0.62, -0.38, hat); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) {
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk; if (o.walk != null) u.body.position.y += 0.05 * Math.abs(Math.cos(o.walk));
  u.body.rotation.x = o.lean || 0;
  const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.45 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.08 * sh; b.rotation.z = (i ? -1 : 1) * (o.mood === 'squint' ? -0.3 : 0.05); });
  u.smile.visible = !sh && o.mood !== 'squint'; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * sh, sh ? 1.5 : 0.5, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}
const DRV = makePerson({ skin: SKIN[0], shirt: '#1e2a44', pants: '#1e2a44', hair: '#7a5a3c', brow: '#5a4030', tache: true, vest: true, cap: '#1e2a44', seed: 7, s: 1.0, gloves: '#2a2a30' });
// Santa (wrong branch): red coat, white trim, beard, cocoa mug
const SANTA = makePerson({ skin: SKIN[1], shirt: '#c8102e', pants: '#c8102e', hair: '#f2f2f4', brow: '#e8e8ee', beard: true, santa: true, trim: true, fat: 1.35, seed: 9, s: 1.15, shoes: '#111', gloves: '#111', rednose: true, bignose: true });
const MUG = new THREE.Group(); SANTA.arms[1].add(MUG); MUG.position.set(0, -0.5, 0.12); { ad(cyl(0.1, 0.2, 16), STD('#2f7bff'), 0, 0, 0, MUG); ad(cyl(0.085, 0.02, 16), STD('#6b3a1e'), 0, 0.095, 0, MUG, false); const hd = ad(new THREE.TorusGeometry(0.06, 0.018, 6, 12), STD('#2f7bff'), 0.11, 0, 0, MUG); }

// ---------------- the sleigh + reindeer (wrong branch). SLG origin = runner base centre, front = +x ----------------
const SLG = new THREE.Group(); scene.add(SLG);
const sRed = STD('#b3121e', { roughness: 0.35, metalness: 0.1 }), gold = STD('#e0b040', { metalness: 0.85, roughness: 0.3 });
{ const sh = new THREE.Shape(); sh.moveTo(-3.3, 0.55); sh.lineTo(2.6, 0.55); sh.quadraticCurveTo(3.6, 0.6, 3.7, 1.5); sh.quadraticCurveTo(3.75, 2.4, 3.2, 2.5); sh.quadraticCurveTo(2.7, 2.5, 2.8, 2.1); sh.quadraticCurveTo(2.7, 1.5, 1.6, 1.45); sh.lineTo(-1.6, 1.45); sh.quadraticCurveTo(-2.6, 1.5, -2.9, 2.3); sh.lineTo(-3.4, 2.3); sh.quadraticCurveTo(-3.55, 1.2, -3.3, 0.55);
  for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(sh, { depth: 0.14, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); g.translate(0, 0, -0.07); ad(g, sRed, 0, 0, s * 1.38, SLG); }
  ad(new THREE.BoxGeometry(6.6, 0.12, 2.7), STD('#5a1018'), -0.25, 0.62, 0, SLG); ad(new THREE.BoxGeometry(0.14, 1.6, 2.7), sRed, -3.28, 1.4, 0, SLG); ad(new THREE.BoxGeometry(0.14, 1.0, 2.7), sRed, 3.45, 1.1, 0, SLG);
  ad(new THREE.BoxGeometry(1.0, 0.45, 2.6), STD('#2f6e3f', { roughness: 0.8 }), -2.7, 0.92, 0, SLG); // seat cushion
  for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(5.4, 0.06, 0.06), gold, -0.2, 1.48, s * 1.47, SLG, false);
    const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; const x = -3.4 + 7.4 * u; let y = 0.08; if (x > 2.8) { const a = (x - 2.8) / 1.2; y = 0.08 + 1.3 * a * a; } pts.push(V3(Math.min(x, 3.75), y, s * 1.2)); } pts.push(V3(3.4, 1.55, s * 1.2));
    const c = new THREE.CatmullRomCurve3(pts); ad(new THREE.TubeGeometry(c, 40, 0.08, 8, false), gold, 0, 0, 0, SLG); for (const x of [-2.4, 0, 2.2]) ad(cyl(0.05, 0.5, 8), gold, x, 0.33, s * 1.2, SLG); } }
const DEER = [];
const brM = STD('#8a5a36', { roughness: 0.8 }), bellyM = STD('#d8b892', { roughness: 0.85 }), antM = STD('#e6d2a8', { roughness: 0.7 }), hoofM = STD('#2a1c12'), harM = STD('#b3121e', { roughness: 0.5 });
function makeDeer(seed) { const g = new THREE.Group(); SLG.add(g); const bd = new THREE.Group(); g.add(bd);
  const b = ad(new THREE.CapsuleGeometry(0.42, 1.2, 8, 16), brM, 0, 1.35, 0, bd); b.rotation.z = HP; const bl = ad(new THREE.CapsuleGeometry(0.34, 1.0, 8, 14), bellyM, 0, 1.2, 0, bd); bl.rotation.z = HP; bl.scale.set(1, 1, 0.9);
  ad(cyl(0.45, 0.16, 18), harM, 0.35, 1.35, 0, bd).rotation.z = HP; for (const s of [-1, 1]) ad(new THREE.SphereGeometry(0.09, 10, 8), gold, 0.35, 1.0, s * 0.42, bd, false);
  const tail = ad(new THREE.SphereGeometry(0.14, 10, 8), STD('#f4f0e8'), -1.0, 1.5, 0, bd);
  const legs = []; for (const [x, s] of [[0.6, -1], [0.6, 1], [-0.6, -1], [-0.6, 1]]) { const l = new THREE.Group(); l.position.set(x, 1.15, s * 0.24); bd.add(l); ad(cyl(0.09, 1.0, 8, 0.065), brM, 0, -0.5, 0, l); ad(cyl(0.07, 0.12, 8), hoofM, 0, -1.02, 0, l); legs.push(l); }
  const nk = new THREE.Group(); nk.position.set(0.8, 1.55, 0); bd.add(nk); const n = ad(cyl(0.2, 0.9, 12, 0.26), brM, 0.2, 0.35, 0, nk); n.rotation.z = -0.5;
  const hd = new THREE.Group(); hd.position.set(0.45, 0.85, 0); nk.add(hd); const h = ad(new THREE.SphereGeometry(0.28, 16, 12), brM, 0, 0, 0, hd); h.scale.set(1.25, 0.95, 0.9); const mz = ad(new THREE.SphereGeometry(0.17, 12, 10), bellyM, 0.32, -0.08, 0, hd); mz.scale.set(1.1, 0.85, 0.95); ad(new THREE.SphereGeometry(0.07, 10, 8), STD('#2a1c12'), 0.48, -0.03, 0, hd);
  const eyes = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(0.12, 0.08, s * 0.2); hd.add(e); const w = ad(new THREE.SphereGeometry(0.085, 12, 10), whiteM, 0, 0, 0, e); const p = ad(new THREE.SphereGeometry(0.045, 10, 8), blackM, 0.045, 0, s * 0.03, e); eyes.push(e); const ear = ad(new THREE.ConeGeometry(0.07, 0.24, 8), brM, -0.12, 0.2, s * 0.22, hd); ear.rotation.x = s * 1.0; }
  for (const s of [-1, 1]) { const a = new THREE.Group(); a.position.set(-0.05, 0.22, s * 0.12); hd.add(a); const m1 = ad(cyl(0.035, 0.6, 6, 0.045), antM, 0, 0.3, 0, a); a.rotation.set(s * 0.5, 0, 0.35); for (const [y, r] of [[0.25, 0.9], [0.45, -0.8], [0.58, 0.7]]) { const br = ad(cyl(0.025, 0.28, 6, 0.032), antM, 0.06, y, 0, a); br.position.y = y; br.rotation.z = r; br.position.x = Math.sin(r) * -0.12; } }
  g.scale.setScalar(1.15); return { g, bd, legs, nk, hd, eyes, seed }; }
for (let i = 0; i < 4; i++) { const d = makeDeer(i); d.g.position.set(5.3 + Math.floor(i / 2) * 2.9, 0, (i % 2 ? 1 : -1) * 0.85); DEER.push(d); }
const REINS = DEER.map(() => ad(cyl(0.025, 1, 6), STD('#3a2a1c'), 0, 0, 0, SLG, false));

// ---------------- hero ----------------
const hero = makeCar('#2f6fe0'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.55, metalness: 0.15, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const HZS = [[-0.82, 0.78, -2.45], [0.82, 0.78, -2.45], [-0.82, 0.86, 2.4], [0.82, 0.86, 2.4], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.7, HB, 0.9); s.position.set(...p); return s; });
const HZL = new THREE.PointLight('#ff9a1a', 0, 30, 1.3); scene.add(HZL);
const PUF = []; for (let i = 0; i < 10; i++) PUF.push(spr('#f4f8fc', 0.5, scene, 0.7));
// the mini snow plough (gift): red blade with a yellow stripe and a bow, mounted on the front bumper
const MINI = new THREE.Group(); scene.add(MINI); { const sh = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const u = i / 10; const p = [-0.16 * u * u, 0.62 * u]; i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]); } for (let i = 10; i >= 0; i--) { const u = i / 10; sh.lineTo(-0.16 * u * u + 0.07, 0.62 * u); } sh.closePath();
  const g = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: false }); g.translate(0, 0, -1.1); const b = ad(g, STD('#d81e24', { roughness: 0.4 }), 0, 0, 0, MINI); b.rotation.y = HP;
  ad(new THREE.BoxGeometry(2.2, 0.1, 0.04), ylM, 0, 0.42, -0.1, MINI, false); for (const s of [-1, 1]) { const a = ad(new THREE.BoxGeometry(0.08, 0.08, 0.5), dkM, s * 0.5, 0.28, 0.22, MINI); }
  const bow = new THREE.Group(); bow.position.set(0, 0.7, -0.05); MINI.add(bow); for (const s of [-1, 1]) { const l = ad(new THREE.TorusGeometry(0.12, 0.045, 6, 14), STD('#ffd60a'), s * 0.12, 0, 0, bow); l.scale.set(1.2, 0.8, 0.6); } ad(new THREE.SphereGeometry(0.06, 10, 8), STD('#ffd60a'), 0, 0, 0, bow); }
// cleared strip behind the car (mini plough) on the forecourt
const STRIP = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), L('#c9d3df', ofs(3))); STRIP.rotation.x = -HP; STRIP.position.y = 0.02; scene.add(STRIP);
const FRESH = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 60), L('#ffffff', { map: snowT, ...ofs(2) })); FRESH.rotation.x = -HP; FRESH.position.set(XS - 3.95, 0.018, -38); scene.add(FRESH); // fresh snow ahead on the forecourt lane

// ---------------- moon + sky (wrong branch end) ----------------
const MOON = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#fff4d6', toneMapped: false, fog: false })); scene.add(MOON); MOON.userData.noAO = true;
const MOONH = spr('#fff1cc', 1, scene, 0.35, true); MOONH.material.fog = false;

// ---------------- particles: snowfall around the camera, blade fountains, loco lights ----------------
const flakeT = canvasTex(32, 32, (g) => { const gr = g.createRadialGradient(16, 16, 1, 16, 16, 15); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); });
const NF = 14000, FB = 46; const fBase = new Float32Array(NF * 4); { const R = rng(77); for (let i = 0; i < NF; i++) { fBase[i * 4] = R() * FB; fBase[i * 4 + 1] = R() * FB; fBase[i * 4 + 2] = R() * FB; fBase[i * 4 + 3] = R(); } }
const fGeo = new THREE.BufferGeometry(); fGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NF * 3), 3));
const FLAKES = new THREE.Points(fGeo, new THREE.PointsMaterial({ map: flakeT, size: 0.18, sizeAttenuation: true, transparent: true, depthWrite: false, opacity: 0.9, color: '#ffffff' })); FLAKES.frustumCulled = false; scene.add(FLAKES);
const md = (a, m) => ((a % m) + m) % m;
function updFlakes(cp, t, dens, wind) { const P = fGeo.attributes.position.array; const n = Math.floor(NF * dens);
  for (let i = 0; i < n; i++) { const k = fBase[i * 4 + 3]; const fall = (1.6 + k * 1.2) * t, dx = wind * t * (0.8 + k * 0.4) + 0.4 * Math.sin(t * (0.7 + k) + k * 30);
    P[i * 3] = cp.x - FB / 2 + md(fBase[i * 4] + dx - cp.x, FB); P[i * 3 + 1] = cp.y - FB / 2 + md(fBase[i * 4 + 1] - fall - cp.y, FB); P[i * 3 + 2] = cp.z - FB / 2 + md(fBase[i * 4 + 2] + 0.3 * Math.cos(t * 0.9 + k * 20) - cp.z, FB); }
  fGeo.setDrawRange(0, n); fGeo.attributes.position.needsUpdate = true; }
const FOUNT = []; for (let i = 0; i < 70; i++) FOUNT.push(spr('#f6faff', 1, scene, 0.85));
const HLS = [-0.95, 0.95, 0].map((z, i) => { const s = spr('#fff6d6', i === 2 ? 2.2 : 2.6, scene, 0.9, true); s.material.fog = false; return s; });
const BEAM = new THREE.PointLight('#fff2d0', 0, 45, 1.2); scene.add(BEAM);
const HSTM = []; for (let i = 0; i < 6; i++) HSTM.push(spr('#ffffff', 0.5, scene, 0));
const SPARK = []; for (let i = 0; i < 16; i++) SPARK.push(spr('#ffb347', 0.25, scene, 0.9, true));

// ---------------- bursts ----------------
let PLOPP = V3(); // set at init below
const BLIST = [
  { p: [0, 1.0, ZC], t0: tAtt - 0.15, n: 24, col: '#f2f7ff', size: 1.4, spread: 4, up: 2.4, life: 1.0, op: 0.8 },
  { p: [0, 0, 0], t0: tThrows, n: 34, col: '#f6faff', size: 1.8, spread: 5, up: 4, life: 1.3, op: 0.85 },
  { p: [0, 0, 0], t0: tPlop, n: 30, col: '#f6faff', size: 1.4, spread: 4, up: 2.6, life: 1.1, op: 0.85 },
  { p: [0, 0, 0], t0: tTake + 0.1, n: 26, col: '#f6faff', size: 1.4, spread: 5, up: 1.6, life: 1.2, op: 0.75 },
  { p: [0, 0, 0], t0: tSets + 0.35, n: 18, col: '#f6faff', size: 0.9, spread: 3, up: 1.2, life: 0.9, op: 0.8 },
  { p: [0, 0, 0], t0: tSnow6 + 0.05, n: 22, col: '#ffd60a', size: 0.3, spread: 1.8, up: 1.8, life: 1.0, op: 1 },
]; const BURSTS = makeBursts(BLIST);

// ---------------- hero motion ----------------
const ZH = mono([[0, 26], [tHalf, 1.6], [tHorn + 0.2, ZC], [tHorn + 2, ZC]]);
const tLip = (() => { let lo = 0, hi = tAtt; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (XW(m) + 4.3 < -0.95) lo = m; else hi = m; } return lo; })();
// wrong: wheelspin creep, climb the pile, launch
const tPile0 = tSnowP - 0.1, tPile1 = tAnd2 + 0.1, tLaunch = tThrows + 0.05;
const zW = t => ZC - 0.5 * ramp(t, tFloor + 0.3, tPile0) - 0.9 * ramp(t, tPile0, tPile1);
const PILE = new THREE.Group(); scene.add(PILE); { const R = rng(55); for (let i = 0; i < 7; i++) { const m = ad(new THREE.SphereGeometry(1, 16, 10), STD('#f8fbff', { roughness: 0.95 }), (R() - 0.5) * 2.2, 0, (R() - 0.5) * 0.8, PILE, false); m.scale.set(0.8 + R() * 0.5, 0.7 + R() * 0.4, 0.7 + R() * 0.3); } }
// sleigh pose (world) and seat
const SL0 = V3(XL - 2, hillY(XL - 2, ZL + 2) - 0.25, ZL + 2), SLYAW = -0.35; // sleigh faces +x rotated a little towards the camera side
const slFly = t => { const u = Math.max(0, t - tTake - 0.1); return V3(14 * u + 3.2 * u * u, 1.6 * u + 2.4 * u * u, -1.5 * u); };
const slPos = t => SL0.clone().add(slFly(t));
const slPitch = t => 0.3 * ramp(t, tTake, tTake + 1.2) - 0.12 * ramp(t, tTake + 2, tTake + 4);
const SEAT = V3(-0.3, 1.0, 0);
function sleighM(t) { SLG.position.copy(slPos(t)); SLG.rotation.set(0, SLYAW, 0); SLG.rotateZ(slPitch(t)); SLG.updateMatrixWorld(true); return SLG.matrixWorld; }
const P1 = (() => { const m = sleighM(tPlop); return SEAT.clone().applyMatrix4(m); })();
const P0 = V3(XW(tLaunch) + SHX, SHY + 0.55, zW(tLaunch) - 1.0);
// right: set down + drive off + wait + drive to the camera
const tSet0 = tSets - 0.1, tSet1 = tDown + 0.2, tOff1 = tDrv6 + 0.2;
BLIST[1].p = [P0.x, P0.y, P0.z]; BLIST[2].p = [P1.x, P1.y + 0.5, P1.z]; BLIST[3].p = [SL0.x + 3, SL0.y + 0.4, SL0.z]; BLIST[4].p = [XSTOP + SHX, 0.2, ZC]; BLIST[5].p = [XSTOP + SHX, 0.8, -7.2 - 2.6];
const zR = mono([[tSet1, ZC], [tSet1 + 0.25, ZC - 0.3], [tOff1, -7.2], [tToot1 - 0.1, -7.2], [tToot1 + 0.9, -8.6], [TOTAL, -22]]);

// ---------------- camera ----------------
let HPOS = V3(), XT = 0, SLP = V3();
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const Hh = (p, l, fov = 44) => () => [HPOS.clone().add(V3(...p)), HPOS.clone().add(V3(...l)), fov];
const T = (p, l, fov = 44) => () => [V3(XT + p[0], p[1], p[2]), V3(XT + l[0], l[1], l[2]), fov];
const HL = (p, fov = 44, dy = 0.8) => () => [V3(...p), HPOS.clone().add(V3(0, dy, 0)), fov];
const SLc = (p, l, fov = 44) => () => [SLP.clone().add(V3(...p)), SLP.clone().add(V3(...l)), fov];
const ST = (p, l, fov = 44) => A([XS + p[0], p[1], p[2]], [XS + l[0], l[1], l[2]], fov);
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const XLs = XL - 2, ZLs = ZL + 2, YLs = SL0.y;
const SANTAP = V3(XLs - 6.2, hillY(XLs - 6.2, ZLs + 3.6) - 0.05, ZLs + 3.6);
const SCAM = (() => { const sl = slPos(tWithout + 0.6); const d = SANTAP.clone().sub(sl); d.y = 0; d.normalize(); const side = V3(-d.z, 0, d.x); return SANTAP.clone().addScaledVector(d, 7.5).addScaledVector(side, 2.2).add(V3(0, 1.4, 0)); })();
const SLOOK = (() => { const sl = slPos(tWithout + 0.6); return SANTAP.clone().lerp(sl, 0.1).add(V3(0, 2.0, 0)); })();
const SYAW_C = Math.atan2(SCAM.x - SANTAP.x, SCAM.z - SANTAP.z);
const camKeys = [
  [0.0, Hh([-2.6, 6.2, 14], [0, 0.4, -12], 44)], [tLevel + 0.2, Hh([-2.4, 5.8, 13], [0, 0.4, -12], 44)],
  ...cut(tLevel + 0.24, HL([-17, 2.6, 3.5], 40, 0.9)), [tHorn - 0.35, HL([-16.4, 2.5, 3.0], 40, 0.9)],
  ...cut(tHorn - 0.3, A([3.0, 2.2, -9.5], [-60, 2.2, 0], 34)), [tSP - 0.12, A([2.8, 2.2, -9.2], [-60, 2.4, 0], 34)],
  ...cut(tSP - 0.08, T([17, 3.6, -13.5], [-1, 2.4, 0], 40)), [tClears - 0.3, T([16, 3.5, -12.8], [-1, 2.4, 0], 40)],
  ...cut(tClears - 0.26, A([3.5, 1.3, 7.5], [-30, 1.4, 0], 36)), [tRoad - 0.24, A([3.5, 1.3, 7.3], [-25, 1.6, 0], 36)],
  ...cut(tRoad - 0.2, A([4.0, 2.8, 10.5], [-1.6, 1.2, -0.5], 44)), [tScoops - 0.3, A([3.8, 2.7, 10.1], [-1.8, 1.2, -0.5], 44)],
  ...cut(tScoops - 0.26, A([-4, 6.5, 26], [2, 1.0, 0], 44)), [tOnto + 0.3, A([2, 6.5, 25], [8, 1.0, 0], 44)],
  ...cut(tOnto + 0.34, Hh([3.4, 2.6, -9.8], [-0.6, 2.0, 0], 42)), [S('wrong1').start - 0.1, Hh([3.2, 2.5, -9.3], [-0.6, 2.0, 0], 42)],
  [tDrive - 0.2, Hh([3.0, 2.0, -8.4], [-0.6, 1.1, 0], 42)], ...cut(tDrive - 0.16, Hh([-1.5, 2.8, -10.5], [0.6, 0.9, 0], 44)), [tPile0 - 0.1, Hh([-1.3, 2.7, -10.2], [0.6, 0.9, 0], 44)],
  ...cut(tPile0 - 0.06, Hh([8.5, 3.0, -7.5], [0, 1.0, -1.5], 40)), [tThrows - 0.05, Hh([8.2, 3.0, -7.2], [0, 1.0, -1.5], 40)],
  ...cut(tThrows - 0.01, () => [V3(P0.x - 30, 7, 24), HPOS.clone().add(V3(0, 0.6, 0)), 42]), [tWhoosh - 0.3, () => [V3(P0.x - 30, 7, 24), HPOS.clone().add(V3(0, 0.6, 0)), 30]], ...cut(tWhoosh - 0.26, Hh([-9, -1.5, 12], [1.5, 0.5, -3], 44)), [tOver - 0.06, Hh([-8.6, -1.2, 11.5], [1.5, 0.5, -3], 44)],
  ...cut(tOver - 0.02, Hh([-3, 9, 12], [1, -5, -10], 46)), [tPlop - 0.5, Hh([-3, 9, 12], [1, -5, -10], 46)], [tPlop - 0.06, () => [V3(XLs - 14, YLs + 6, ZLs + 20), V3(XLs - 1, YLs + 1.5, ZLs + 1), 42]],
  [tRein - 0.2, A([XLs - 13, YLs + 5, ZLs + 19], [XLs - 1, YLs + 1.5, ZLs + 1], 42)],
  ...cut(tRein - 0.16, A([XLs + 15, YLs + 3.2, ZLs + 13], [XLs + 6.4, YLs + 1.7, ZLs + 2.3], 40)), [tTake - 0.1, A([XLs + 14.6, YLs + 3.2, ZLs + 12.6], [XLs + 6.4, YLs + 1.8, ZLs + 2.3], 40)],
  ...cut(tTake - 0.06, () => [V3(XLs - 6, YLs + 4, ZLs + 26), SLP.clone().add(V3(3, 1.5, 0)), 44]), [tWithout - 0.06, () => [V3(XLs - 6, YLs + 4.5, ZLs + 26), SLP.clone().add(V3(3, 1.5, 0)), 44]],
  ...cut(tWithout - 0.02, () => [SCAM.clone(), SLOOK.clone(), 44]), [tNext - 0.24, () => [SCAM.clone().add(V3(0, 0, -0.4)), SLOOK.clone(), 44]],
  ...cut(tNext - 0.2, () => [V3(XLs - 6, YLs + 2, ZLs + 10), SLP.clone().add(V3(4, 1, 0)), 30]), [tRew0, () => [V3(XLs - 6, YLs + 2, ZLs + 10), SLP.clone().add(V3(4, 1, 0)), 26]],
  ...cut(tRew1, Hh([3.4, 2.6, -9.8], [-0.6, 2.0, 0], 42)), [tHB - 0.06, Hh([3.0, 2.0, -8.6], [-0.6, 1.1, 0], 42)],
  ...cut(tHB - 0.02, Hh([5.5, 3.0, 6.5], [-0.4, 1.0, -0.5], 40)), [R3 - 0.04, Hh([5.2, 2.9, 6.2], [-0.4, 1.0, -0.5], 40)],
  ...cut(R3, T([14, 7.5, 24], [-3, 1.8, 0], 42)), [tEnjoy - 0.1, T([8, 6.5, 23.5], [-3, 1.8, 0], 42)],
  ...cut(tEnjoy - 0.06, T([13, 2.3, -5.5], [1.5, 1.3, 0], 38)), [R4 - 0.04, T([12.4, 2.3, -5.3], [1.5, 1.3, 0], 38)],
  ...cut(R4, T([13.5, 3.2, 4.0], [0.5, 1.8, 0], 42)), [tAnd4 - 0.1, T([12.5, 3.0, 3.6], [0.5, 1.8, 0], 42)],
  ...cut(tAnd4 - 0.06, T([4.6, 3.8, -1.2], [-2.6, 3.45, 0.3], 30)), [tSchool - 0.3, T([4.3, 3.78, -1.2], [-2.6, 3.45, 0.3], 30)],
  ...cut(tSchool - 0.26, T([1.1, 4.0, 0.9], [40, 1.4, 0.5], 30)), [R5 - 0.04, T([1.4, 4.0, 0.9], [40, 1.4, 0.5], 30)],
  ...cut(R5, ST([-6.5, 2.6, -15.5], [-4.5, 1.2, 0], 44)), [tHello - 0.1, ST([-6.5, 2.5, -15], [-4.5, 1.2, 0], 44)],
  ...cut(tHello - 0.06, ST([-5.5, 3.2, -7.5], [-1.3, 2.1, 1.0], 42)), [R6 - 0.04, ST([-5.4, 3.2, -7.2], [-1.3, 2.1, 1.0], 42)],
  ...cut(R6, ST([-3.5, 4.5, -20], [-5.5, 1.0, -2], 44)), [tDrv6 - 0.1, ST([-3.5, 4.4, -19.5], [-5.5, 1.0, -3], 44)],
  ...cut(tDrv6 - 0.06, ST([-1.0, 2.4, -15], [-6.0, 2.4, -3.5], 42)), [tToot1 - 0.2, ST([-1.0, 2.3, -15.4], [-5.6, 2.0, -4.5], 42)],
  ...cut(tToot1 - 0.16, ST([-1.6, 2.7, -21], [-4.6, 2.3, -6], 38)), [tOutro, ST([-1.8, 2.6, -26.5], [-4.4, 2.2, -11], 38)], [TOTAL, ST([-2.0, 2.5, -32], [-4.2, 2.1, -18], 38)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------- update ----------------
let screen = {}; const HW_ = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld); const TW = (x, y, z) => V3(XT + x, y, z);
const HEMI0 = hemi.intensity, SUN0 = sun.intensity; const BG0 = new THREE.Color('#8197b6'), BGN = new THREE.Color('#33496e'), BGB = new THREE.Color('#5f7088'), FOG0 = new THREE.Color('#cdd7e4');
function update(t) {
  gt = t; const right = isRight(t); const wrongEnd = !right && t > tLaunch;
  // train
  const X = Xn(t, right); XT = X; const v = vNow(t, right); const moving = v > 0.5;
  const drop = right ? -0.27 * ease(clamp((t - tSet0) / (tSet1 - tSet0))) : 0;
  TR.position.set(X, 0, 0); BLD.position.y = drop; TR.updateMatrixWorld(true);
  setLayer(X + 4.6, XS); setBanks(X + 3.0, XS); BOW.visible = moving; BOW.children.forEach((m, i) => { m.position.y = 0.1 + 0.08 * Math.sin(t * 9 + i * 1.7); });
  CAB.userData.wipers.forEach((w, i) => w.rotation.x = (i ? -1 : 1) * (0.2 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.5))));
  BEAC.material.color.set(Math.sin(t * 9) > 0 ? '#ff9a1a' : '#5a2a00');
  // station visibility (right branch only); bus kids
  STN.visible = true; BUS.visible = right; stLamp.intensity = right ? 60 : 0;
  const wave = right && t > tHello - 0.1; busWin.material.map = wave && Math.sin(t * 9) > -0.3 ? KT1 : KT0; BUS.userData.w2.material.map = busWin.material.map;
  // sleigh + Santa visibility
  SLG.visible = !right; SANTA.g.visible = !right; MUG.visible = !right;
  // hero
  let hp = V3(), yaw = 0, pitch = 0, roll = 0, sq = 1;
  if (t < tLip && !right) { hp.set(0, 0, ZH(t)); }
  else if (!right && t < tAtt) { const k = clamp((X + 5.25) / (5.25 - SHX)); hp.set(Math.max(0, X + SHX), SHY * smoothK(k), ZC); pitch = 0; roll = -0.08 * Math.sin(PI * k); }
  else if (!right && t < tLaunch) { const z = zW(t); const climb = ramp(t, tPile0, tPile1); hp.set(X + SHX, SHY + 0.5 * climb, z); pitch = 0.32 * climb; roll = 0.03 * Math.sin(t * 13) * ramp(t, tFloor + 0.2, tFloor + 0.6); }
  else if (!right && t < tPlop) { const u = clamp((t - tLaunch) / (tPlop - tLaunch)); hp.copy(P0).lerp(P1, u); hp.y += 46 * 4 * u * (1 - u) * (u < 0.5 ? 1 : 1); yaw = lerp(0, SLYAW - HP, ease(u)); pitch = 0.32 * (1 - u) - 0.25 * Math.sin(PI * u); roll = 2 * PI * ease(u); }
  else if (!right) { const m = sleighM(t); hp.copy(SEAT).applyMatrix4(m); yaw = SLYAW - HP; pitch = 0; const ls = shakeAt(t, tPlop, 1, 0.45); sq = 1 - 0.2 * ls; }
  else { // right branch
    if (t < tSet1) { hp.set(X + SHX, SHY + drop, ZC); }
    else { hp.set(X + SHX, Math.max(0, SHY + drop), zR(t)); }
  }
  hero.position.copy(hp);
  if (!right && t >= tPlop) { SLG.updateMatrixWorld(true); const q = new THREE.Quaternion().setFromRotationMatrix(SLG.matrixWorld); hero.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -HP, 0))); }
  else hero.rotation.set(pitch, yaw, roll, 'YXZ');
  HB.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  const spinW = !right && t > tFloor + 0.1 && t < tLaunch; HB.position.y = (t < tHorn && !right) ? 0.008 * Math.sin(t * 40) : (spinW ? 0.03 * Math.sin(t * 37) : 0);
  hero.updateMatrixWorld(true); HPOS.copy(hero.position);
  const wheelD = right ? (t > tSet1 ? -(zR(t) - ZC) : 0) : (t < tLip ? -(ZH(t) - 26) : 0); hero.userData.wheels.forEach(w => w.rotation.x = -wheelD / 0.34 - (spinW ? (t - tFloor) * 45 : 0));
  { const k = !right ? ramp(t, tPile0 - 0.3, tPile1) * (t < tLaunch + 0.15 ? 1 : 0) : 0; PILE.visible = k > 0.01; if (PILE.visible) { PILE.position.set(X + SHX, SHY, -3.0); PILE.scale.set(1, 0.3 + 0.9 * k, 0.6 + 0.6 * k); } }
  // sleigh, reindeer
  if (!right) { sleighM(t); SLP.copy(SLG.position);
    const panic = ramp(t, tPanic - 0.15, tPanic + 0.1), fly = t > tTake;
    DEER.forEach((d, i) => { const ph = t * 11 + i * 1.3; const jump = panic * Math.max(0, Math.sin(t * 9 + i * 1.9)) * 0.35 * (fly ? 0 : 1); d.g.position.y = jump; const gal = fly ? 1 : panic * 0.6;
      d.legs.forEach((l, k) => l.rotation.z = gal * 0.7 * Math.sin(ph + (k < 2 ? 0 : PI * 0.6) + (k % 2) * 0.4) + (fly ? (k < 2 ? 0.5 : -0.5) * 0.6 : 0));
      d.bd.rotation.z = fly ? 0.08 * Math.sin(ph) : 0.04 * panic * Math.sin(ph);
      d.nk.rotation.z = -0.15 + 0.35 * panic; d.hd.rotation.z = -0.2 * panic; const es = 1 + 0.6 * panic * (1 - ramp(t, tWithout, tWithout + 1)); d.eyes.forEach(e => e.scale.setScalar(es * (1 - 0.9 * blinkLid(t, i + 3) * (1 - panic))));
      const chest = V3(0.95, 1.4, 0).multiplyScalar(1.15).add(d.g.position); const front = V3(3.45, 1.45, d.g.position.z * 0.6); const r = REINS[i]; r.position.copy(chest).add(front).multiplyScalar(0.5); r.scale.set(1, chest.distanceTo(front), 1); r.quaternion.setFromUnitVectors(V3(0, 1, 0), front.clone().sub(chest).normalize()); });
    // Santa: next to the sleigh, sipping cocoa; drops jaw when the car lands; waves/shouts as it flies off
    const sp = SANTAP.clone(); const shock = t > tPlop - 0.1; const gone = t > tTake + 0.3;
    pose(SANTA, { pos: sp, yaw: gone ? SYAW_C : (shock ? -0.2 : -0.6), mood: shock ? 'shock' : 'happy', armR: shock ? [0.5, 0.9 + 0.2 * Math.sin(t * 2)] : [0.35, 1.25 + 0.25 * Math.sin(t * 1.3)], armL: gone ? [2.5 + 0.35 * Math.sin(t * 10), 0.5] : (shock ? [0.9, 0.4] : [0.2, 0.1]), nod: gone ? -0.3 : (shock ? -0.05 : 0.05), look: gone ? 0 : (shock ? 0.5 : 0) }); }
  // driver in the cab (+x facing), leans out of the -z side window for the present
  { const lean = right ? ramp(t, tDrv6 - 0.5, tDrv6) * (1 - ramp(t, tToot1, tToot1 + 0.8)) : 0; const seat = TW(-2.75, 2.35, 0.3); const out = TW(-2.5, 2.1, -1.2);
    const p = seat.clone().lerp(out, lean); const sees = right && t > tSees - 0.15 && t < tBrakes + 0.6; const squint = right && t > tThick && t < tSees - 0.15;
    const thr = right ? clamp((t - (tOwn - 0.7)) / 0.4) : 0;
    const o = { pos: p, yaw: lerp(HP, PI, lean), sit: 1 - 0.6 * lean, mood: sees || (!right && t > tHorn + 1 && t < tLaunch + 1) ? 'shock' : (squint ? 'squint' : 'happy'), armL: [0.3, 1.2], armR: [0.3, 1.2], lean: sees ? 0.18 : 0, nod: squint ? 0.1 : 0 };
    if (right && t > tHello - 0.2 && t < R6) { o.armR = [2.4 + 0.3 * Math.sin(t * 10), 0.3]; o.mood = 'happy'; }
    if (lean > 0.3) { o.armR = [0.6 + 1.9 * Math.sin(PI * Math.min(1, thr * 0.8 + 0.2)), 1.1 - 0.6 * thr]; o.armL = [2.3 + 0.3 * Math.sin(t * 9) * ramp(t, tSnow6, tSnow6 + 0.2), 0.3]; }
    if (right && t > tToot1 - 0.3) { o.armL = [0.3, 1.0]; o.armR = [0.3, 1.0]; }
    pose(DRV, o); }
  // the mini plough: held by the driver, thrown, lands on the front bumper
  { const tA = tOwn - 0.3, tB = tSnow6 + 0.02; DRV.arms[1].updateMatrixWorld(true); const hand = DRV.arms[1].localToWorld(V3(0, -0.6, 0.1)); const bump = HW_(0, 0.12, -2.62);
    MINI.visible = right && t > tPres - 0.05; if (MINI.visible) { const k0 = back(clamp((t - tPres + 0.05) / 0.3));
      if (t < tA) { MINI.position.copy(hand); MINI.rotation.set(0, -HP, 0.2); MINI.scale.setScalar(0.45 * Math.max(0.01, k0)); }
      else if (t < tB) { const u = (t - tA) / (tB - tA); MINI.position.copy(hand).lerp(bump, u); MINI.position.y += 3.2 * Math.sin(PI * u); MINI.rotation.set(0, lerp(-HP, PI, u), u * PI * 2); MINI.scale.setScalar(lerp(0.45, 1, u)); }
      else { const ls = shakeAt(t, tB, 1, 0.4); MINI.position.copy(bump); MINI.quaternion.copy(hero.quaternion); MINI.scale.set(1 + 0.2 * ls, 1 - 0.25 * ls, 1); } } }
  STRIP.visible = right && t > tToot1; if (STRIP.visible) { const z0 = -7.2 - 2.6, z1 = hero.position.z - 2.6; STRIP.scale.set(1.9, Math.max(0.01, z0 - z1), 1); STRIP.position.set(XS - 3.95, 0.022, (z0 + z1) / 2); }
  FRESH.visible = right;
  // camera
  const cc = cam(t);
  // snow / fog / sky
  const bliz = right ? ramp(t, tThick - 0.4, tThick + 0.4) * (1 - ramp(t, tBrakes + 0.4, R6)) : 0; const moonShot = !right && t > tNext - 0.2;
  scene.fog.near = closeDrvF(t) ? 14 : lerp(40, 4, bliz); scene.fog.far = lerp(560, 85, bliz) * (moonShot ? 3 : 1); scene.background.copy(BG0).lerp(BGB, bliz).lerp(BGN, moonShot ? 1 : 0.0);
  hemi.intensity = HEMI0 * (moonShot ? 0.7 : 1) * lerp(1, 0.6, bliz); sun.intensity = SUN0 * 0.6 * lerp(1, 0.25, bliz);
  updFlakes(cc.p, t, moonShot ? 0.25 : lerp(0.55, 1, bliz), lerp(0.8, 5, bliz));
  FLAKES.material.size = moonShot ? 0.1 : 0.18;
  // moon
  MOON.visible = MOONH.visible = moonShot; if (moonShot) { const c0 = V3(XLs - 6, YLs + 2, ZLs + 10), tgt = slPos(tPole + 0.4).add(V3(4, 1, 0)); const d = tgt.sub(c0).normalize(); const mp = c0.clone().addScaledVector(d, 1400); MOON.position.copy(mp); MOON.scale.setScalar(52); MOON.lookAt(c0); MOONH.position.copy(mp).addScaledVector(d, 5); MOONH.scale.setScalar(260); }
  // hazards (right) + hazard light on the snow
  const hz = right && t > tHaz && ((t - tHaz) % 0.8) < 0.45; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 2.5 : 0;
  HZL.intensity = hz ? lerp(14, 60, bliz) : 0; HZL.position.copy(HW_(2.5, 1.2, 0)); HZL.distance = 40;
  hero.userData.hl.emissiveIntensity = right && t > tEngine && t < tSet1 ? 0.2 : 0.6; hero.userData.tl.emissiveIntensity = 0.4;
  // loco lights + beam
  CAB.updateMatrixWorld(true); [V3(1.75, 0.8, -0.95), V3(1.75, 0.8, 0.95), V3(1.75, 3.6, 0)].forEach((p, i) => { HLS[i].position.copy(CAB.localToWorld(p.clone())); HLS[i].material.opacity = 0.85 * clamp((HLS[i].position.distanceTo(cc.p) - 6) / 8); }); BEAM.position.copy(TW(6, 3, 0)); BEAM.intensity = 25 + 30 * bliz;
  // wheel-spin snow puffs (wrong), set-down puffs, mini-plough snow (right)
  PUF.forEach((s, i) => { const a = (t * 2.6 + i / 10) % 1; let on = false; if (spinW) { on = true; const side = i % 2 ? 0.85 : -0.85; s.position.copy(HW_(side, 0.25 + a * 0.8, 1.5 + a * 2.0)); }
    else if (right && t > tToot1 && hero.position.z < -8) { on = true; const sg = i % 2 ? 1 : -1; s.position.copy(HW_(sg * (1.2 + 0.9 * a), 0.2 + a * 0.5, -2.7 + 0.8 * a)); }
    s.visible = on; if (on) { const k = spinW ? 1 : 0.6; s.scale.setScalar((0.4 + a * 1.2) * k); s.material.opacity = 0.75 * (1 - a) * k; } });
  // blade snow fountains: world-space particles emitted from the top edge, only while moving in snow
  const fOn = moving && X > -1000; FOUNT.forEach((s, i) => { const life = 1.25, a = ((t * 1.1 + i / FOUNT.length) % 1), t0 = t - a * life; const sg = i % 2 ? 1 : -1, r = hash(i * 7), r2 = hash(i * 13);
    const xe = Xn(Math.max(t0, right ? tRew1 : 0), right) + 1.2; const ze = sg * (0.6 + r * 2.4); const age = a * life; const vz = sg * (5 + r2 * 4), vy = 6 + r * 3;
    s.visible = fOn && !(Math.abs(xe) < 4.5 && age < 0.3); if (!s.visible) return; s.position.set(xe + age * 2.5, 3.3 + vy * age - 6 * age * age, ze + vz * age); const sc = 0.9 + a * 2.6; s.scale.setScalar(sc);
    s.material.opacity = 0.8 * (1 - a) * Math.min(1, a * 8) * clamp((s.position.distanceTo(cc.p) - 7) / 10); });
  // horn steam (diesel horn puffs) + brake sparks
  const hornOn = (!right && t > tHorn - 0.1 && t < tHorn + 1.1) || (right && ((t > tSchool + 0.15 && t < tSchool + 1.1) || (t > tToot1 && t < tToot1 + 0.4) || (t > tToot2 && t < tToot2 + 0.5)));
  HSTM.forEach((s, i) => { const a = (t * 2.4 + i / 6) % 1; s.visible = hornOn; if (hornOn) { s.position.copy(TW(-1.8 + a * 1.6, 5.0 + a * 1.4, 0.6)); s.scale.setScalar(0.4 + a * 1.2); s.material.opacity = 0.7 * (1 - a); } });
  const brk = right && t > tBrk && t < tStopR + 0.1; SPARK.forEach((s, i) => { s.visible = brk; if (!brk) return; const a = (t * 4 + i / 16) % 1, sg = i % 2 ? 1 : -1, bx = i % 4 < 2 ? -3.6 : -13.4; s.position.copy(TW(bx + 1.0 - a * 1.5, 0.3 + a * 0.6 * hash(i), sg * (0.8 + a * 0.5))); s.material.opacity = 0.9 * (1 - a); });
  // bursts (positions set per frame)
  BURSTS.update(t);
  // camera apply
  camera.fov = cc.fov * (right ? punch(t, tStopR - 0.1, 0.05) * punch(t, tSnow6 + 0.05, 0.06) * punch(t, tPassed + 0.1, 0.06) : punch(t, tHorn, 0.06) * punch(t, tAtt, 0.08) * punch(t, tThrows, 0.06) * punch(t, tPlop, 0.08) * punch(t, tPanic, 0.05)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tStopR - 0.1, 0.14, 0.5) + shakeAt(t, tDown + 0.1, 0.06, 0.4) + (t > R3 && t < tBrk && bliz < 0.5 ? 0.015 : 0) : shakeAt(t, tHorn, 0.08, 0.8) + shakeAt(t, tAtt - 0.1, 0.2, 0.5) + (spinW ? 0.03 : 0) + shakeAt(t, tThrows, 0.2, 0.5) + shakeAt(t, tPlop, 0.25, 0.5) + shakeAt(t, tTake + 0.1, 0.1, 0.6);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.08 * Math.sin(phs) + sk * Math.sin(t * 61), 0.05 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const closeDrv = right && t > tAnd4 - 0.06 && t < tSchool - 0.26; if (closeDrv) setFocus(cc.p.distanceTo(DRV.head.getWorldPosition(V3())), 0.5); else setFocus(10, 0);
  DRV.head.updateMatrixWorld(true); SANTA.head.updateMatrixWorld(true);
  screen = { drv: project(DRV.head.getWorldPosition(V3()).add(V3(0, 0.9, 0))), santa: project(SANTA.head.getWorldPosition(V3()).add(V3(0, 1.1, 0))), car: project(HW_(0, 2.0, 0)), bus: project(V3(XS - 1.3, 3.4, 0.8)) };
}
const closeDrvF = t => isRight(t) && t > tAnd4 - 0.06 && t < tSchool - 0.26;
const smoothK = u => { u = clamp(u); return u * u * (3 - 2 * u); };
// burst positions (depend on geometry computed above)
{ const b = BURSTS; }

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
    floatText('HOOONK!', W / 2, 620, t, tHorn - 0.05, tSP - 0.1, 120, YEL, -0.06);
    P_('SNOW-PLOUGH TRAIN', RED, tSP - 0.05, tScoops - 0.3, 56, iconWarn);
    floatText('SCOOP!', W / 2 + 60, 640, t, tAtt - 0.15, tOnto + 0.3, 130, '#ffffff', 0.06);
    P_('YOU: ON THE BLADE', RED, tOnto + 0.34, S('wrong1').start - 0.1, 54, iconWarn);
    floatText('VROOM!', W / 2 - 120, 640, t, tFloor, tDrive + 0.2, 120, YEL, -0.08); floatText('WHEELSPIN!', W / 2 + 80, 780, t, tWheels, tPile0, 90, '#ffffff', 0.05);
    P_('SNOW RAMP', RED, tPiles - 0.05, tThrows - 0.05, 56, iconWarn);
    floatText('WHOOSH!', W / 2, 640, t, tThrows + 0.05, tOver - 0.1, 130, '#ffffff', -0.05);
    floatText('PLOP!', W / 2, 620, t, tPlop, tRein - 0.2, 140, YEL, 0.05);
    bubble('HO HO... OH NO!', screen.santa, tPlop + 0.35, tRein - 0.2, 50);
    floatText('PANIC!', W / 2 - 100, 650, t, tPanic - 0.05, tTake - 0.1, 120, '#ffffff', -0.06);
    bubble('COME BACK!', screen.santa, tWithout - 0.02, tNext - 0.24, 54);
    P_('NEXT STOP: NORTH POLE', RED, tNext - 0.05, tRew0, 52, iconX);
  }
  if (right && t < tOutro) {
    P_('ENGINE OFF', GREEN, tEngine - 0.05, tHB - 0.06, 58, iconCheck); P_('HANDBRAKE ON', GREEN, tHB, tHaz - 0.06, 58, iconCheck); P_('HAZARDS ON', GREEN, tHaz, R3, 58, iconCheck);
    P_('PASSENGER NOW', GREEN, tPart - 0.05, R4, 58, iconCheck);
    P_('VISIBILITY: ZERO', RED, tThick - 0.05, tLight - 0.06, 56, iconWarn); P_('YOUR HAZARDS LIGHT THE WAY', GREEN, tLight, tAnd4 - 0.06, 46, iconCheck);
    P_('BUS ON THE TRACKS!', RED, tSchool - 0.2, R5, 54, iconWarn);
    floatText('SCREECH!', W / 2, 640, t, tBrakes, tTime + 0.3, 120, YEL, -0.05);
    P_('STOPPED IN TIME', GREEN, tTime - 0.05, tHello - 0.1, 56, iconCheck);
    bubble('HELLO!', screen.bus, tHello - 0.06, R6, 64);
    P_('SET DOWN SAFELY', GREEN, tSets, tDrv6 - 0.1, 56, iconCheck);
    bubble('THANK YOU!', screen.drv, tDrv6 - 0.02, tOwn - 0.3, 56);
    P_('NEW: MINI SNOW PLOUGH', GREEN, tSnow6 + 0.05, R7, 50, iconHeart);
    floatText('TOOT!', W / 2 - 160, 600, t, tToot1, tToot2 + 0.5, 110, YEL, -0.08); floatText('TOOT!', W / 2 + 160, 680, t, tToot2, R7 + 0.2, 110, YEL, 0.08);
  }
}
start(update, hud);
