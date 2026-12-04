// Episode 89: your car is filthy, so you drive into the car wash. The door closes behind you. Next to you: plates as big
// as your car. The car wash is a giant dishwasher.
// wrong: no time, press the strongest program: intensive 70° -> hot water everywhere, the spray arm spins you round and
//        round, bubbles up to the roof -> the door opens: spotless, but shrunk like a wool jumper: now it lives in the
//        cutlery basket, between the spoons
// right: park between the plates, nice and straight -> windows up, engine off, gentle program 30° quick wash -> warm water,
//        soft bubbles, you and the plates side by side like neighbours -> ding, door opens, sparkling clean and still the
//        same size -> as a bonus it smells of lemon
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, makeLandscape, blink, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, floatText, start, rr, aoPass,
  _m, _q, _v, _s, _c, _e
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
function mono(keys) {
  const n = keys.length, ts = keys.map(k => k[0]), vs = keys.map(k => k[1]), d = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  const m = [d[0]]; for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1]; let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * m[i + 1]; };
}

// ---------------- timing ----------------
const tFilthy = WT('hook1', 'filthy'), tSo = WT('hook1', 'So'), tWash = WT('hook1', 'wash');
const tDoor = WT('hook2', 'door'), tCloses = WT('hook2', 'closes'), tNext = WT('hook2', 'Next'), tPlates = WT('hook2', 'plates'), tPlates2 = WT('hook2', 'Plates', 1), tCarH = WT('hook2', 'car', 0),
  tThe2 = WT('hook2', 'The', 1), tGiant = WT('hook2', 'giant'), tDish = WT('hook2', 'dishwasher'), tWhat = WT('hook2', 'What');
const tNoTime = WT('wrong1', 'no'), tPress = WT('wrong1', 'Press'), tStrong = WT('wrong1', 'strongest'), tInt = WT('wrong1', 'Intensive'), tSev = WT('wrong1', 'seventy');
const tBad = WT('wrong2', 'Bad'), tHot = WT('wrong2', 'Hot'), tSpray = WT('wrong2', 'spray'), tSpins = WT('wrong2', 'spins'), tRound2 = WT('wrong2', 'round', 1), tBubbles = WT('wrong2', 'Bubbles'), tRoofW = WT('wrong2', 'roof');
const tThenW = WT('wrong3', 'Then'), tOpensW = WT('wrong3', 'opens'), tSpotless = WT('wrong3', 'spotless'), tShrunk = WT('wrong3', 'shrunk'), tLike = WT('wrong3', 'Like'), tWool = WT('wrong3', 'wool'),
  tNow = WT('wrong3', 'Now'), tCutlery = WT('wrong3', 'cutlery'), tBetween = WT('wrong3', 'between'), tSpoons = WT('wrong3', 'spoons');
const tPark = WT('right2', 'Park'), tStraight = WT('right2', 'straight'), tCarPark = WT('right2', 'car');
const tWindows = WT('right3', 'Windows'), tEngine = WT('right3', 'engine'), tChoose = WT('right3', 'choose'), tGentle = WT('right3', 'gentle'), tThirty = WT('right3', 'thirty'), tQuick = WT('right3', 'quick');
const tWarm = WT('right4', 'Warm'), tSoft = WT('right4', 'Soft'), tYouR = WT('right4', 'You'), tSide = WT('right4', 'side'), tNeigh = WT('right4', 'neighbours');
const tDing = WT('right5', 'Ding'), tOpensR = WT('right5', 'opens'), tSparkling = WT('right5', 'sparkling'), tStill = WT('right5', 'still'), tSize = WT('right5', 'size');
const tBonus = WT('right6', 'bonus'), tSmells = WT('right6', 'smells'), tLemon = WT('right6', 'lemon');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world ----------------
scene.background = new THREE.Color('#9fd0f2'); scene.fog.color.set('#d6e9f6');
const DW = 9, DD = 20, DH = 18, FLOOR = 0.4, RACKY = 1.0, DOORTOP = 0.75;   // inner half width, depth, height
const LANE = 3.4;
// forecourt
const forM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6a6d72'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = 88 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 3})`; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }, true), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
plane(-45, 45, -40, 90, forM, 0.04, 8);
const markM = L('#f5f5f5', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
{ // lane arrows + lines towards the wash
  plane(-4.2, -4.0, 21, 70, markM, 0.06, 4); plane(4.0, 4.2, 21, 70, markM, 0.06, 4);
  const at = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#f5f5f5'; c.beginPath(); c.moveTo(w / 2, 10); c.lineTo(w - 10, 110); c.lineTo(w * 0.68, 110); c.lineTo(w * 0.68, h - 10); c.lineTo(w * 0.32, h - 10); c.lineTo(w * 0.32, 110); c.lineTo(10, 110); c.closePath(); c.fill(); });
  for (const z of [32, 50]) { const g = new THREE.PlaneGeometry(1.6, 3.2); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: at, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.position.set(0, 0.07, z); scene.add(m); } }
makeLandscape({ avoid: (x, z) => x > -60 && x < 60 && z > -55 && z < 110, fieldAvoid: (x, z, w, d) => Math.abs(x) - w / 2 < 55 && Math.abs(z - 25) - d / 2 < 70, near: [0, 160, 200, 80], trees: 1500, seed: 8904 });

// ---- the appliance ----
const steelT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9ced3'; c.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const v = 185 + Math.random() * 50 | 0; c.strokeStyle = `rgba(${v},${v},${v + 4},0.5)`; c.lineWidth = 1; const y = Math.random() * h; c.beginPath(); c.moveTo(0, y); c.lineTo(w, y + (Math.random() - 0.5) * 2); c.stroke(); } }, true);
const steelOut = new THREE.MeshStandardMaterial({ color: '#e6e9ec', map: steelT, metalness: 0.55, roughness: 0.38 });
const whiteM = STD('#f3f4f2', { roughness: 0.5 });
const tubT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b9bfc5'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(0, y, w, 6); c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, y + 6, w, 3); } }, true);
tubT.repeat.set(4, 4);
const tubM = new THREE.MeshStandardMaterial({ color: '#dfe4e8', map: tubT, metalness: 0.45, roughness: 0.35 });
const DWG = new THREE.Group(); scene.add(DWG);
const addB = (w, h, d, mat, x, y, z, parent = DWG, cast = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; parent.add(m); return m; };
// side walls: white outside, tub steel inside (material array: +x,-x,+y,-y,+z,-z)
addB(0.6, DH + FLOOR + 0.6, DD + 0.6, [tubM, whiteM, whiteM, whiteM, whiteM, whiteM], -DW - 0.3, (DH + FLOOR + 0.6) / 2, -DD / 2 - 0.3);
addB(0.6, DH + FLOOR + 0.6, DD + 0.6, [whiteM, tubM, whiteM, whiteM, whiteM, whiteM], DW + 0.3, (DH + FLOOR + 0.6) / 2, -DD / 2 - 0.3);
addB(2 * DW, DH + FLOOR + 0.6, 0.6, [whiteM, whiteM, whiteM, whiteM, tubM, whiteM], 0, (DH + FLOOR + 0.6) / 2, -DD - 0.3);
addB(2 * DW + 1.2, 0.6, DD + 0.6, [whiteM, whiteM, L('#e9ebe8'), tubM, whiteM, whiteM], 0, DH + FLOOR + 0.3, -DD / 2 - 0.3);
addB(2 * DW, FLOOR, DD, tubM, 0, FLOOR / 2, -DD / 2);
addB(2 * DW + 1.2, 0.36, 0.5, L('#2a2c30'), 0, 0.18, 0.25);       // kick plate under the door
// interior lights (only matter when the door is closed)
const inL1 = new THREE.PointLight('#fff2dc', 260, 40, 1.1); inL1.position.set(0, 16, -7); scene.add(inL1);
const inL2 = new THREE.PointLight('#e8f2ff', 160, 36, 1.1); inL2.position.set(0, 7, -2.5); scene.add(inL2);
// door (pivot at the bottom front edge); inner face = local -z (becomes the top when open)
const DOORP = new THREE.Group(); DOORP.position.set(0, FLOOR, 0.35); DWG.add(DOORP);
const DOORH = DH + 0.6;
addB(2 * DW + 1.2, DOORH, 0.7, [steelOut, steelOut, steelOut, steelOut, steelOut, tubM], 0, DOORH / 2, 0, DOORP);
for (const x of [-7.6, 7.6]) addB(0.5, DOORH - 1.6, 0.16, STD('#9aa1a8', { metalness: 0.7, roughness: 0.3 }), x, DOORH / 2 - 0.5, -0.43, DOORP, false);
// handle
addB(10, 0.36, 0.36, STD('#aab1b8', { metalness: 0.85, roughness: 0.22 }), 0, DOORH - 2.4, 0.62, DOORP);
for (const x of [-4.8, 4.8]) addB(0.3, 0.3, 0.36, STD('#8d949b', { metalness: 0.8 }), x, DOORH - 2.4, 0.46, DOORP);
// control panel strip with display
const dispC = document.createElement('canvas'); dispC.width = 1024; dispC.height = 128; const dispT = new THREE.CanvasTexture(dispC); dispT.colorSpace = THREE.SRGBColorSpace; let dispKey = '';
function drawPanel(mode, tt) { const key = mode + (Math.floor(tt * 2) % 2); if (key === dispKey) return; dispKey = key; const c = dispC.getContext('2d'), w = 1024, h = 128;
  c.fillStyle = '#16191d'; c.fillRect(0, 0, w, h); c.fillStyle = '#c9ced3'; c.font = '800 44px Inter'; c.textAlign = 'left'; c.textBaseline = 'middle'; c.fillText('CAR WASH', 34, h / 2);
  const btn = [['INTENSIVE 70°', '#ff4b3a'], ['ECO 50°', '#ffc400'], ['QUICK 30°', '#38e07b']];
  btn.forEach(([s, col], i) => { const x = 300 + i * 170; const on = (mode === 'int' && i === 0) || (mode === 'quick' && i === 2); c.fillStyle = on ? col : '#2b3036'; c.beginPath(); c.arc(x, 46, 22, 0, PI * 2); c.fill(); c.fillStyle = on ? col : '#8a929b'; c.font = '800 22px Inter'; c.textAlign = 'center'; c.fillText(s, x, 96); });
  c.fillStyle = '#0a1a10'; c.fillRect(800, 18, 196, 92); c.fillStyle = mode === 'int' ? '#ff6a4a' : '#39ff8a'; c.font = '900 52px Inter'; c.textAlign = 'center';
  const txt = mode === 'int' ? '70°' : mode === 'quick' ? '30°' : mode === 'end' ? 'END' : mode === 'run' ? '0:45' : ((Math.floor(tt * 2) % 2) ? 'WASH' : '- -'); c.fillText(txt, 898, 66); dispT.needsUpdate = true; }
const panel = new THREE.Mesh(new THREE.PlaneGeometry(2 * DW + 0.4, 2.3), new THREE.MeshBasicMaterial({ map: dispT, toneMapped: false })); panel.position.set(0, DOORH - 1.0, 0.36); DOORP.add(panel);
// sign + kiosk
{ const st = canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 96px Inter'; c.fillText('CAR WASH', w / 2, 130, w - 60); c.fillStyle = '#ffd60a'; c.font = '900 120px Inter'; c.fillText('€ 5', w / 2, 270); });
  const g = new THREE.Group(); g.position.set(-15, 0, 26); g.rotation.y = 0.5; scene.add(g);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7, 10), STD('#8d949b', { metalness: 0.6 })); p.position.y = 3.5; p.castShadow = true; g.add(p);
  const b = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.3, 0.3), [L('#1565c0'), L('#1565c0'), L('#1565c0'), L('#1565c0'), L('#fff', { map: st }), L('#1565c0')]); b.position.y = 7.6; b.castShadow = true; g.add(b);
  const k = new THREE.Group(); k.position.set(24, 0, 6); scene.add(k);
  addB(10, 4, 8, L('#f2efe8'), 0, 2, 0, k); addB(10.6, 0.5, 8.6, L('#d84315'), 0, 4.2, 0, k); addB(3, 2.6, 0.1, STD('#7fb3d5', { roughness: 0.1, metalness: 0.4 }), -1.5, 1.6, 4.02, k, false);
  const ks = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#d84315'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 80px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHOP', w / 2, h / 2 + 4); });
  const kp = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), new THREE.MeshBasicMaterial({ map: ks })); kp.position.set(2.2, 3.4, 4.06); k.add(kp); }
// entry ramp onto the door
{ const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(3.2, 0); sh.lineTo(0, DOORTOP); sh.lineTo(0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 8, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(4, 0, 0);
  const m = new THREE.Mesh(g, L('#8a8d91')); m.position.set(0, 0, DOORH + 0.35); m.receiveShadow = m.castShadow = true; scene.add(m); }

// ---- car-wash fascia + rubber strip curtain inside the opening (hides the interior until the reveal) ----
{ const ft = canvasTex(1024, 640, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 170px Inter'; c.fillText('CAR WASH', w / 2, 250, w - 80);
    c.fillStyle = '#ffd60a'; c.font = '900 96px Inter'; c.fillText('SPARKLE  ✦  € 5', w / 2, 430, w - 80); for (let i = 0; i < 18; i++) { c.fillStyle = 'rgba(255,255,255,0.25)'; c.beginPath(); c.arc(60 + i * 53, 560, 16 + (i % 3) * 6, 0, PI * 2); c.fill(); } });
  const b = new THREE.Mesh(new THREE.BoxGeometry(2 * DW, DH + FLOOR - 7.0, 0.2), [L('#1565c0'), L('#1565c0'), L('#1565c0'), L('#1565c0'), L('#fff', { map: ft }), L('#1565c0')]); b.position.set(0, 7.0 + (DH + FLOOR - 7.0) / 2, -0.25); b.castShadow = true; scene.add(b); }
const STRIPS = [];
{ const sm = new THREE.MeshStandardMaterial({ color: '#2f7fd6', roughness: 0.5, side: THREE.DoubleSide });
  for (let i = 0; i < 12; i++) { const pv = new THREE.Group(); pv.position.set(-DW + 0.75 + i * 1.5, 7.0, -0.32); scene.add(pv); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 5.8), sm); m.position.y = -2.9; m.castShadow = true; pv.add(m); STRIPS.push(pv); } }

// ---- the rack (slides out on the door) ----
const RACK = new THREE.Group(); scene.add(RACK);
const wireM = STD('#d7dce1', { metalness: 0.5, roughness: 0.35 });
const RZ0 = -19, RZ1 = -1.2;
{ const rods = []; // [x,y,z, len, axis]
  for (let x = -8.5; x <= 8.51; x += 0.55) rods.push([x, RACKY - 0.05, (RZ0 + RZ1) / 2, RZ1 - RZ0, 'z']);
  for (let z = RZ0; z <= RZ1 + 0.01; z += 1.5) rods.push([0, RACKY - 0.13, z, 17.2, 'x']);
  // side walls (low) + back wall
  for (let z = RZ0; z <= RZ1 + 0.01; z += 0.9) for (const x of [-8.6, 8.6]) rods.push([x, RACKY + 1.0, z, 2.0, 'y']);
  for (let x = -8.6; x <= 8.61; x += 0.9) rods.push([x, RACKY + 1.0, RZ0, 2.0, 'y']);
  for (const x of [-8.6, 8.6]) for (const y of [RACKY + 1.0, RACKY + 2.0]) rods.push([x, y, (RZ0 + RZ1) / 2, RZ1 - RZ0, 'z']);
  for (const y of [RACKY + 1.0, RACKY + 2.0]) rods.push([0, y, RZ0, 17.2, 'x']);
  // front wall only outside the lane
  for (const s of [-1, 1]) { for (let x = LANE + 0.2; x <= 8.61; x += 0.9) rods.push([s * x, RACKY + 1.0, RZ1, 2.0, 'y']); for (const y of [RACKY + 1.0, RACKY + 2.0]) rods.push([s * (LANE + 0.2 + 8.6) / 2, y, RZ1, 8.6 - LANE - 0.2, 'x']); }
  // plate tines (rows of vertical rods between the plates)
  for (const s of [-1, 1]) for (let z = -5.0; z >= -18.0; z -= 1.6) for (const x of [3.9, 5.0, 7.0, 8.1]) rods.push([s * x, RACKY + 0.7, z - 0.8, 1.4, 'y']);
  const g = new THREE.CylinderGeometry(0.06, 0.06, 1, 6);
  const im = new THREE.InstancedMesh(g, wireM, rods.length);
  rods.forEach(([x, y, z, len, ax], i) => { _e.set(ax === 'z' ? PI / 2 : 0, 0, ax === 'x' ? PI / 2 : 0); _q.setFromEuler(_e); _m.compose(_v.set(x, y, z), _q, _s.set(1, len, 1)); im.setMatrixAt(i, _m); });
  im.castShadow = true; im.receiveShadow = true; RACK.add(im);
  // wheels
  for (const x of [-7.6, 7.6]) for (const z of [RZ0 + 0.8, -10, RZ1 - 0.8]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.2, 14), STD('#6b7178')); w.rotation.z = PI / 2; w.position.set(x, RACKY - 0.32, z); RACK.add(w); }
}
// plates (lathe profile), with a sauce stain decal each
const plateG = (() => { const pr = [[0, 0], [1.55, 0], [1.75, 0.08], [2.25, 0.3], [2.62, 0.42], [2.64, 0.5], [2.55, 0.52], [2.18, 0.4], [1.7, 0.16], [1.5, 0.1], [0, 0.1]].map(([x, y]) => new THREE.Vector2(x, y));
  const g = new THREE.LatheGeometry(pr, 48); g.rotateX(PI / 2); return g; })();
const plateM = STD('#fbfbf8', { roughness: 0.25 });
const rimM = STD('#2f63c9', { roughness: 0.3 });
const stainT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 9; i++) { const x = 70 + R() * 120, y = 70 + R() * 120, r = 14 + R() * 30; const g = c.createRadialGradient(x, y, 2, x, y, r); g.addColorStop(0, 'rgba(190,50,20,0.95)'); g.addColorStop(0.7, 'rgba(170,60,20,0.8)'); g.addColorStop(1, 'rgba(170,60,20,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
  c.fillStyle = 'rgba(240,200,60,0.9)'; for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(80 + R() * 100, 80 + R() * 100, 12, 7, R() * 3, 0, PI * 2); c.fill(); } });
const stainM = new THREE.MeshStandardMaterial({ map: stainT, transparent: true, depthWrite: false, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const PLATES = [];
for (const s of [-1, 1]) for (let k = 0; k < 9; k++) { const z = -5.0 - k * 1.6 - 0.8; if (s > 0 && z > -5) continue;
  const g = new THREE.Group(); g.position.set(s * 6.0, RACKY + 2.65, z); g.rotation.x = -0.1; RACK.add(g);
  const p = new THREE.Mesh(plateG, plateM); p.castShadow = true; p.receiveShadow = true; g.add(p);
  const rm = new THREE.Mesh(new THREE.TorusGeometry(2.38, 0.05, 6, 48), rimM); rm.position.z = 0.39; g.add(rm);
  const st = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), stainM); st.position.z = 0.115; st.rotation.z = k * 1.3; g.add(st);
  PLATES.push(g); }
// cutlery basket at the front right of the rack
const BASK = new THREE.Group(); BASK.position.set(6.1, RACKY, -2.4); RACK.add(BASK);
const gridT = canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#e8ecef'; c.lineWidth = 10; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 32, 0); c.lineTo(i * 32, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 32); c.lineTo(w, i * 32); c.stroke(); } }, true);
const BW_ = 4.4, BD = 2.6, BH = 2.0;
{ const mk = (w, h) => { const t = gridT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(w / 0.55, h / 0.55); return new THREE.MeshStandardMaterial({ color: '#e1e6ea', map: t, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.4, roughness: 0.4 }); };
  for (const [w, h, x, y, z, ry] of [[BW_, BH, 0, BH / 2, BD / 2, 0], [BW_, BH, 0, BH / 2, -BD / 2, 0], [BD, BH, BW_ / 2, BH / 2, 0, PI / 2], [BD, BH, -BW_ / 2, BH / 2, 0, PI / 2], [BW_, BH * 0.9, 0, BH * 0.45, 0, 0], [BD, BH * 0.9, -0.73, BH * 0.45, 0, PI / 2], [BD, BH * 0.9, 0.73, BH * 0.45, 0, PI / 2]]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mk(w, h)); m.position.set(x, y, z); m.rotation.y = ry; m.userData.noAO = true; BASK.add(m); }
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(BW_, BD), mk(BW_, BD)); fl.rotation.x = -PI / 2; fl.position.y = 0.05; fl.userData.noAO = true; BASK.add(fl);
  // handle bar
  
}
const cutM = STD('#d9dee3', { metalness: 0.9, roughness: 0.18 });
function spoon() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 0.1), cutM); h.position.y = 2.1; g.add(h);
  const b = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), cutM); b.scale.set(0.62, 0.95, 0.22); b.position.y = 4.95; g.add(b); g.traverse(o => o.isMesh && (o.castShadow = true)); return g; }
function fork() { const g = new THREE.Group(); const h = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 0.1), cutM); h.position.y = 2.1; g.add(h);
  const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.7, 0.1), cutM); p.position.y = 4.45; g.add(p);
  for (let i = 0; i < 4; i++) { const tn = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.5, 0.1), cutM); tn.position.set(-0.42 + i * 0.28, 5.5, 0); g.add(tn); } g.traverse(o => o.isMesh && (o.castShadow = true)); return g; }
for (const [f, x, z, ry, rz] of [[spoon, -1.5, 0.5, 0.3, 0.12], [fork, -1.45, -0.6, -0.2, -0.1], [spoon, 1.5, 0.55, -0.4, -0.14], [fork, 1.55, -0.5, 0.3, 0.1], [spoon, 0.0, -0.9, 0.1, 0.05]]) {
  const o = f(); o.position.set(x, 0.1, z); o.rotation.set(0, ry, rz); BASK.add(o); }
// tiny shrunk car (sits in the middle compartment)
const tiny = makeCar('#e53935'); scene.remove(tiny); BASK.add(tiny); tiny.scale.setScalar(0.3); tiny.position.set(0.0, BH + 0.03, 0.25); tiny.rotation.y = -0.5; tiny.visible = false;

// ---- upper rack with mugs + glasses (fixed) ----
const UPY = 11.0;
{ const rods = []; for (let x = -8.5; x <= 8.51; x += 0.7) rods.push([x, UPY, -10, 18, 'z']); for (let z = -19; z <= -1; z += 1.5) rods.push([0, UPY - 0.1, z, 17.2, 'x']);
  for (const x of [-8.6, 8.6]) for (let z = -19; z <= -1; z += 1.0) rods.push([x, UPY + 0.8, z, 1.6, 'y']);
  const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), wireM, rods.length);
  rods.forEach(([x, y, z, len, ax], i) => { _e.set(ax === 'z' ? PI / 2 : 0, 0, ax === 'x' ? PI / 2 : 0); _q.setFromEuler(_e); _m.compose(_v.set(x, y, z), _q, _s.set(1, len, 1)); im.setMatrixAt(i, _m); }); im.castShadow = true; scene.add(im);
  const mugCols = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#ff7043', '#8e24aa'];
  let k = 0; for (const x of [-6.5, -2.2, 2.2, 6.5]) for (const z of [-3.5, -8, -12.5, -17]) { const mug = new THREE.Group(); mug.position.set(x + (hash(k) - 0.5) * 0.6, UPY + 0.05, z); mug.rotation.set(0, hash(k + 3) * 6, 0.12 * (hash(k + 5) - 0.5)); scene.add(mug);
    if ((k % 3) === 2) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.85, 3.0, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#cfe8f5', transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 1.5; gl.userData.noAO = true; mug.add(gl); }
    else { const c = STD(mugCols[k % mugCols.length], { roughness: 0.35 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.3, 22), c); b.position.y = 1.15; b.castShadow = true; mug.add(b);
      const hd = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.16, 8, 16), c); hd.position.set(1.2, 1.15, 0); mug.add(hd); }
    k++; } }
// spray arms
const ARM = new THREE.Group(); ARM.position.set(0, FLOOR + 0.25, -10); scene.add(ARM);
const ARM2 = new THREE.Group(); ARM2.position.set(0, UPY - 0.55, -10); scene.add(ARM2);
for (const A of [ARM, ARM2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(15, 0.28, 0.8), STD('#b8bec4', { metalness: 0.5, roughness: 0.3 })); b.castShadow = true; A.add(b);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.5, 16), STD('#8d949b', { metalness: 0.6 })); A.add(hub); }
// water jets: thin streams from both arms
const jetM = new THREE.MeshBasicMaterial({ color: '#bfe8ff', transparent: true, opacity: 0, depthWrite: false });
const JETS = [];
for (let i = 0; i < 28; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.3, 1, 6, 1, true), jetM); m.userData.noAO = true; scene.add(m); JETS.push({ m, up: i < 16, r: ((i % 8) - 3.5) * 1.9, k: hash(i + 40) }); }
const DROPS = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(500 * 3), 3)), new THREE.PointsMaterial({ color: '#dff4ff', size: 0.12, transparent: true, opacity: 0, depthWrite: false }));
DROPS.frustumCulled = false; scene.add(DROPS);
// bubbles (instanced foam)
const NB = 700;
const bubM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.15, metalness: 0.0, transparent: true, opacity: 0.92, envMapIntensity: 1.4 });
const BUB = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 12, 8), bubM, NB); BUB.frustumCulled = false; BUB.userData.noAO = true; scene.add(BUB);
const bubD = Array.from({ length: NB }, (_, i) => ({ x: (hash(i) - 0.5) * 17, z: -1.6 - hash(i + 7) * 17.5, y: hash(i + 13), r: 0.25 + hash(i + 19) * 0.5, ph: hash(i + 23) * 6 }));
// steam sprites
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const STEAM = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#f4f6f8', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, k: hash(i + 101), j: hash(i + 131) }; });
// sparkles
const starT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 9 : 60; c.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } c.closePath(); c.fill(); const g = c.createRadialGradient(64, 64, 2, 64, 64, 30); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const SPARK = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, color: '#fffbe0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return { s, k: hash(i + 201), o: V3((hash(i + 211) - 0.5) * 2.2, 0.6 + hash(i + 221) * 1.3, (hash(i + 231) - 0.5) * 4.4) }; });
// lemon slices (right way bonus)
const lemT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffe14d'; c.beginPath(); c.arc(128, 128, 124, 0, PI * 2); c.fill(); c.fillStyle = '#fff6c4'; c.beginPath(); c.arc(128, 128, 104, 0, PI * 2); c.fill(); c.fillStyle = '#ffd31a';
  for (let i = 0; i < 9; i++) { const a0 = i * 2 * PI / 9 + 0.06, a1 = (i + 1) * 2 * PI / 9 - 0.06; c.beginPath(); c.moveTo(128 + Math.cos((a0 + a1) / 2) * 10, 128 + Math.sin((a0 + a1) / 2) * 10); c.arc(128, 128, 96, a0, a1); c.closePath(); c.fill(); } });
const LEM = Array.from({ length: 7 }, (_, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.7, 24), new THREE.MeshStandardMaterial({ map: lemT, side: THREE.DoubleSide, roughness: 0.4, emissive: '#5a4800', emissiveIntensity: 0.25 })); m.userData.noAO = true; scene.add(m); return { m, k: hash(i + 301), j: hash(i + 311) }; });

// ---------------- hero (muddy) ----------------
const hero = makeCar('#e53935');
const mudT = canvasTex(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const R = rng(31);
  for (let i = 0; i < 70; i++) { const x = R() * w, y = R() * h, r = 8 + R() * R() * 70; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(96,72,44,0.97)'); g.addColorStop(0.7, 'rgba(104,80,50,0.85)'); g.addColorStop(1, 'rgba(104,80,50,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); }
  for (let i = 0; i < 0; i++) { c.strokeStyle = 'rgba(66,44,22,0.85)'; c.lineWidth = 2 + R() * 5; const x = R() * w; c.beginPath(); c.moveTo(x, R() * h * 0.5); c.lineTo(x + (R() - 0.5) * 20, h * (0.6 + R() * 0.4)); c.stroke(); } }, true);
const mudM = new THREE.MeshStandardMaterial({ color: '#d8c8b0', map: mudT, transparent: true, opacity: 1, depthWrite: false, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
{ const bg = hero.userData.bodyG; for (const src of [bg.children[0], bg.children[2]]) { const g = src.geometry.clone(); const p = g.attributes.position, n = g.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
      if (ax >= ay && ax >= az) { u = p.getZ(i); v = p.getY(i); } else if (ay >= az) { u = p.getX(i); v = p.getZ(i); } else { u = p.getX(i); v = p.getY(i); }
      uv[i * 2] = u / 2.6; uv[i * 2 + 1] = v / 2.6; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); const m = new THREE.Mesh(g, mudM); m.userData.noAO = true; bg.add(m); } }
const glassMud = hero.userData.bodyG.children[1].material;

// ---------------- motion ----------------
const HZ = -10;
// hook drive-in
const hzIn = mono([[0, 34], [2.0, 20.5], [3.4, 6], [4.3, -3.5], [5.2, -9.4], [5.8, HZ]]);
const hxIn = mono([[0, 0], [3.8, 0], [5.0, 0.35], [5.8, 0.6]]);
const hhIn = mono([[0, 0], [4.2, 0], [5.8, 0.2]]);
// wrong: spin on the jets
const SP0 = tSpray - 0.1, SP1 = tBubbles + 0.6;
const spinA = (() => { const rate = mono([[SP0, 0], [tSpins, 5], [tRound2, 11], [tBubbles - 0.2, 11], [SP1, 0]]); const a = [0]; const dt = 1 / 120; let s = 0; for (let t = SP0; t <= SP1 + 0.1; t += dt) { s += rate(t) * dt; a.push(s); } return t => { const k = clamp((t - SP0) / dt, 0, a.length - 2), i = Math.floor(k); return lerp(a[i], a[i + 1], k - i); }; })();
// right: straighten into the slot
const RPZ = -11;
const rx = mono([[tPark - 0.1, 0.6], [tStraight + 0.4, 0]]), rz = mono([[tPark - 0.1, HZ], [tPark + 0.8, HZ + 0.6], [tStraight + 0.4, RPZ]]), rh = mono([[tPark - 0.1, 0.2], [tStraight + 0.2, 0]]);
const rOut = mono([[tSize + 0.5, 0], [tBonus - 0.2, 4], [tLemon + 0.3, 21], [tExam + 0.6, 26], [TOTAL, 27.5]]);
// door + rack
const doorA = t => { const right = isRight(t);
  if (t < tCloses) return PI / 2; if (t < tCloses + 0.95) return PI / 2 * (1 - easeIn(clamp((t - tCloses) / 0.95)));
  const o = right ? tDing + 0.05 : tThenW + 0.35; if (t < o) return 0; const u = clamp((t - o) / 0.7); return PI / 2 * easeIn(u) - (u >= 1 ? Math.abs(Math.sin((t - o - 0.7) * 16)) * Math.exp(-(t - o - 0.7) * 7) * 0.05 : 0); };
const rackOff = t => { const right = isRight(t); const o = right ? tDing + 1.05 : tOpensW + 0.55; return 16 * ease(clamp((t - o) / 1.25)); };
function heroPose(t) { const right = isRight(t);
  if (t < 5.8) { return { x: hxIn(t), z: hzIn(t), h: hhIn(t), y: 0, spin: 0 }; }
  if (!right) { const a = t > SP0 ? spinA(t) : 0; const lift = win(t, SP0 + 0.2, SP1, 0.5) * 0.55 + Math.sin(t * 17) * 0.05 * win(t, SP0 + 0.3, SP1 - 0.3, 0.3);
    const cx = lerp(0.6, 0, clamp((t - SP0) / 0.8)); return { x: cx, z: HZ, h: 0.2 + a, y: lift, spin: 1 }; }
  if (t < tPark - 0.1) return { x: 0.6, z: HZ, h: 0.2, y: 0 };
  const off = rackOff(t); return { x: rx(t), z: rz(t) + off + rOut(t), h: rh(t), y: 0 };
}
function carY(z, off) { if (z > DOORH + 0.35) return DOORTOP * (1 - clamp((z - DOORH - 0.35) / 3.2));
  const onRack = clamp(((RZ1 + off) - z) / 0.7 + 0.5); return lerp(z > 0.2 ? DOORTOP : DOORTOP, RACKY, smoothstep(onRack)); }
function smoothstep(u) { return u * u * (3 - 2 * u); }

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = { x: 0, y: 0, z: 0 };
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const BKW = () => V3(6.1, RACKY, -2.4 + 16);   // basket when the rack is out
const camKeys = [
  // hook
  [0.0, HC([-3.6, 1.7, -8.0], [0.2, 0.9, 0.5], 44)],
  [tSo - 0.3, HC([-3.4, 1.6, -7.4], [0.2, 0.9, 0.5], 44)],
  ...cut(tSo - 0.25, Ac([-9, 5.5, 50], [0, 5.5, 2], 44)),
  [tCloses - 0.35, Ac([-8.5, 5.5, 47], [0, 6.0, 0], 44)],
  ...cut(tCloses - 0.3, Ac([17, 6.5, 40], [0, 8.5, 0], 46)),
  [tNext - 0.3, Ac([16, 6.8, 38], [0, 8.8, 0], 46)],
  ...cut(tNext - 0.25, Ac([-2.0, 2.9, -3.2], [-0.6, 1.8, -11.5], 50)),
  [tPlates2 - 0.3, Ac([-2.0, 3.0, -3.6], [-0.6, 1.8, -11.5], 50)],
  ...cut(tPlates2 - 0.25, Ac([0, 8.0, -1.0], [0, 3.0, -14], 56)),
  [tThe2 - 0.3, Ac([0, 7.6, -1.3], [0, 3.0, -14], 56)],
  ...cut(tThe2 - 0.25, Ac([-5, 10, 56], [0, 9.5, 0], 40)),
  [tWhat - 0.3, Ac([-4, 10, 52], [0, 9.5, 0], 40)],
  ...cut(tWhat - 0.25, Ac([-1.8, 3.0, -17.2], [0.5, 1.4, -10], 48)),
  [S('hook2').end + 0.5, Ac([-1.8, 3.0, -17.0], [0.5, 1.4, -10], 48)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([0.4, 5.2, -2.0], [0.4, 1.2, -10.5], 48)),
  [tPress - 0.3, Ac([0.4, 5.0, -2.4], [0.4, 1.2, -10.5], 48)],
  ...cut(tPress - 0.25, Ac([-2.6, 3.4, -3.2], [0.4, 1.4, -10.5], 46)),
  [S('wrong1').end + 0.3, Ac([-2.5, 3.5, -3.6], [0.4, 1.4, -10.5], 46)],
  ...cut(tBad - 0.1, Ac([0, 7.4, -1.2], [0, 3.2, -13], 56)),
  [tSpray - 0.3, Ac([0, 7.2, -1.4], [0, 3.0, -13], 56)],
  ...cut(tSpray - 0.25, Ac([0.3, 10.2, -3.4], [0, 1.0, -10.2], 48)),
  [tBubbles - 0.3, Ac([0.3, 10.0, -3.8], [0, 1.0, -10.2], 48)],
  ...cut(tBubbles - 0.25, Ac([-2.2, 3.6, -3.6], [0, 1.8, -10.5], 50)),
  [S('wrong2').end + 0.3, Ac([-2.1, 3.7, -3.9], [0, 1.8, -10.5], 50)],
  ...cut(tThenW + 0.05, Ac([-12, 7.5, 40], [0, 4.0, 4], 44)),
  [tSpotless - 0.2, Ac([-10, 7.0, 37], [0, 3.0, 6], 44)],
  [tShrunk - 0.35, Ac([-2, 7.0, 27], [5.2, 2.6, 13.6], 42)],
  ...cut(tShrunk - 0.3, Ac([1.2, 8.0, 26], [6.1, 3.4, 13.7], 32)),
  [tLike - 0.2, Ac([1.6, 7.6, 25], [6.1, 3.4, 13.7], 32)],
  ...cut(tLike - 0.15, Ac([10.5, 5.2, 22.5], [6.1, 3.8, 13.7], 34)),
  [tNow - 0.2, Ac([10.2, 5.0, 22.0], [6.1, 3.8, 13.7], 34)],
  ...cut(tNow - 0.15, Ac([2.4, 4.6, 20.8], [5.8, 3.6, 14.0], 40)),
  [S('wrong3').end + 0.3, Ac([2.6, 4.6, 20.4], [5.8, 3.6, 14.0], 40)],
  [tRew0, Ac([2.7, 4.6, 20.3], [5.8, 3.6, 14.0], 40)],
  // right
  ...cut(tRew1, Ac([0, 8.0, -1.2], [0, 3.0, -14], 56)),
  ...cut(tPark - 0.15, Ac([0, 13.5, -3.0], [0, 0.6, -11.2], 50)),
  [tCarPark - 0.2, Ac([0, 13.0, -3.4], [0, 0.6, -11.2], 50)],
  ...cut(tWindows - 0.15, Ac([-2.0, 2.6, -16.8], [0.2, 1.5, -11], 46)),
  [tChoose - 0.3, Ac([-1.9, 2.7, -16.5], [0.2, 1.5, -11], 46)],
  ...cut(tChoose - 0.25, Ac([2.6, 4.0, -2.8], [-0.2, 1.2, -11.2], 46)),
  [S('right3').end + 0.3, Ac([2.5, 4.0, -3.2], [-0.2, 1.2, -11.2], 46)],
  ...cut(tWarm - 0.1, Ac([2.0, 3.6, -4.2], [-0.8, 1.6, -12], 50)),
  [tYouR - 0.3, Ac([2.0, 3.6, -4.6], [-0.8, 1.6, -12], 50)],
  ...cut(tYouR - 0.25, Ac([-2.5, 4.0, -4.6], [-1.4, 1.6, -13.5], 52)),
  [S('right4').end + 0.3, Ac([-2.4, 4.1, -5.0], [-1.4, 1.6, -13.5], 52)],
  ...cut(tDing - 0.15, Ac([-12, 7.5, 40], [0, 4.0, 4], 44)),
  [tSparkling - 0.4, Ac([-9, 6.0, 33], [0, 2.4, 6], 44)],
  ...cut(tSparkling - 0.35, Ac([-4.2, 3.2, 13.5], [0, 1.4, 5.0], 44)),
  [tBonus - 0.3, Ac([-4.0, 3.0, 14.5], [0, 1.4, 6.0], 44)],
  ...cut(tBonus - 0.25, HC([-4.2, 2.6, 11.5], [0, 1.2, -1], 44)),
  [tLemon + 0.4, HC([-4.6, 2.8, 12.5], [0, 1.3, -1], 44)],
  [tExam - 0.3, Ac([-6.0, 3.6, 46], [0, 2.2, 29], 44)],
  [TOTAL, Ac([-6.5, 4.4, 48], [-1.6, 2.6, 26], 44)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {}, whiteOut = 0;
function update(t) {
  const right = isRight(t);
  // ---- door / rack ----
  DOORP.rotation.x = doorA(t); const off = rackOff(t); RACK.position.z = off;
  const doorClosed = DOORP.rotation.x < 0.05;
  inL1.intensity = doorClosed ? 90 : 30; inL2.intensity = doorClosed ? 45 : 15;
  // panel display
  let mode = 'ready'; if (t > tCloses + 0.9) mode = 'ready';
  if (!right && t > tInt - 0.05) mode = 'int'; if (!right && t > tThenW) mode = 'end';
  if (right && t > tThirty - 0.05) mode = 'quick'; if (right && t > tDing - 0.1) mode = 'end';
  drawPanel(mode, t);
  // ---- hero ----
  const hp = heroPose(t); const ud = hero.userData;
  let y = carY(hp.z, off) + (hp.y || 0);
  placeCar(hero, { x: hp.x, z: hp.z, h: hp.h, y }); if (hp.spin) ud.prev = null;
  HP = { x: hp.x, y: 0, z: hp.z };
  scene.updateMatrixWorld();
  const c = cam(t);
  const camInside = c.p.z < -0.3 && Math.abs(c.p.x) < DW && c.p.y < DH;
  hero.visible = right || t < tThenW + 0.2;
  STRIPS.forEach(sp => { sp.visible = t < tCloses + 1.0 && !right; const dz = hp.z - (-0.3); const near = Math.abs(sp.position.x - hp.x) < 2.0; let a = 0;
    if (near && dz < 2.4 && dz > -4.6) a = -1.25 * Math.sin(PI * clamp((2.4 - dz) / 7.0)); sp.rotation.x = a; });
  tiny.visible = !right && t > tThenW + 0.2;
  // mud / cleanliness
  const clean = right ? ramp(t, tWarm, tNeigh + 0.5) : ramp(t, tHot, tRoofW);
  mudM.opacity = 1 - clean; stainM.opacity = 1 - clean;
  glassMud.color.set(clean > 0.9 ? '#1a2633' : '#3a3022').lerp(new THREE.Color('#1a2633'), clean);
  // ---- water ----
  const wW = !right ? win(t, tHot - 0.2, tThenW - 0.1, 0.3) : 0;
  const wR = right ? win(t, tWarm - 0.2, tDing - 0.3, 0.4) * 0.55 : 0;
  const water = Math.max(wW, wR);
  const armRate = !right ? 4.5 : 1.6;
  const armAng = t * armRate; ARM.rotation.y = armAng; ARM2.rotation.y = -armAng * 0.8;
  jetM.opacity = 0.75 * water;
  JETS.forEach(j => { j.m.visible = water > 0.02; if (!j.m.visible) return; const A = j.up ? ARM : ARM2; const a = j.up ? armAng : -armAng * 0.8;
    const x0 = Math.cos(a) * j.r, z0 = -10 - Math.sin(a) * j.r; const len = (j.up ? 7 : 7) * (0.8 + 0.25 * Math.sin(t * 13 + j.k * 9)) * (!right ? 1 : 0.6);
    const y0 = A.position.y; const dir = j.up ? 1 : -1; const tilt = (j.k - 0.5) * 0.4;
    j.m.position.set(x0 + tilt * len * 0.5, y0 + dir * len / 2, z0); j.m.scale.set(1, len, 1); j.m.rotation.set(0, 0, -tilt * dir); });
  { const pa = DROPS.geometry.attributes.position; for (let i = 0; i < 500; i++) { const ph = (t * (0.9 + hash(i) * 0.8) + hash(i + 3)) % 1; pa.setXYZ(i, (hash(i + 5) - 0.5) * 17, 1 + (1 - ph) * 15, -1 - hash(i + 9) * 18); }
    pa.needsUpdate = true; DROPS.material.opacity = 0.8 * water; DROPS.visible = water > 0.02 && camInside; }
  // ---- bubbles ----
  const bubLevel = !right ? lerp(0.35, 3.0, ramp(t, tBubbles - 0.4, tRoofW + 0.3)) * win(t, tHot, tThenW + 0.2, 0.4) : 1.35 * win(t, tSoft - 0.4, tDing - 0.3, 0.5);
  { let n = 0; for (let i = 0; i < NB; i++) { const d = bubD[i]; const yy = RACKY + d.y * bubLevel; const show = bubLevel > 0.12 && (right ? (i % 2 === 0) : (t > tBubbles - 0.3 || hash(i + 77) < 0.25));
      const r = show ? d.r * (right ? 0.75 : 1) * (0.85 + 0.15 * Math.sin(t * 3 + d.ph)) : 0.0001;
      _m.compose(_v.set(d.x + Math.sin(t * 0.8 + d.ph) * 0.2, yy, d.z + off), _q.identity(), _s.set(r, r, r)); BUB.setMatrixAt(i, _m); n++; }
    BUB.instanceMatrix.needsUpdate = true; BUB.visible = bubLevel > 0.12; }
  // ---- steam ----
  whiteOut = !right ? win(t, tRoofW + 0.15, tThenW + 0.35, 0.3) : 0;
  const steamOut = !right ? win(t, tThenW + 0.4, tShrunk + 0.4, 0.4) : win(t, tDing + 0.1, tSparkling, 0.3) * 0.5;
  STEAM.forEach((s, i) => { const ph = (t * 0.35 + s.k) % 1; s.s.position.set((s.j - 0.5) * 16, 3 + ph * 14 + s.k * 3, 2 + ph * 10); s.s.scale.setScalar(6 + ph * 8); s.s.material.opacity = 0.55 * steamOut * Math.sin(PI * ph); s.s.visible = steamOut > 0.01; });
  // ---- sparkles ----
  const spOn = right ? win(t, tSparkling - 0.2, TOTAL, 0.3) : win(t, tSpotless - 0.2, tRew0, 0.3);
  const tgt = right ? hero : tiny; const scl = right ? 1 : 0.3;
  SPARK.forEach(s => { const tw = Math.max(0, Math.sin(t * 5 + s.k * 20)); s.s.visible = spOn > 0.01; if (!s.s.visible) return; s.s.position.copy(tgt.localToWorld(s.o.clone())); s.s.scale.setScalar((0.5 + tw * 0.7) * scl); s.s.material.opacity = spOn * tw; });
  // ---- lemon ----
  const lOn = right ? win(t, tLemon - 0.5, TOTAL, 0.3) : 0;
  LEM.forEach((l, i) => { l.m.visible = lOn > 0.01; if (!l.m.visible) return; const ph = ((t - tLemon + 0.5) * 0.45 + l.k) % 1; const p = hero.localToWorld(V3((l.j - 0.5) * 2.0, 1.8 + ph * 3.2, (l.k - 0.5) * 3));
    l.m.position.copy(p); l.m.rotation.set(t * 1.3 + l.k * 5, t * 0.9 + l.j * 4, 0); l.m.scale.setScalar(lOn * Math.min(1, Math.sin(PI * ph) * 2.2)); });
  // ---- camera ----
  camera.fov = c.fov; camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();
  applyCam(c, t, (!right && t > tSpins && t < tBubbles + 0.4) ? 0.04 : 0); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(hero.localToWorld(V3(0, 2.0, 0))), tiny: project(tiny.localToWorld(V3(0, 1.6, 0))), tinyC: project(tiny.localToWorld(V3(0, 0.8, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
// dishwasher program card
function progCard(t, a, b, sel, tSel) { const f = win(t, a, b, 0.25); if (f <= 0) return; const k = back((t - a) / 0.4);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, 1520); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 20; ctx.fillStyle = 'rgba(20,23,28,0.94)'; rr(-470, -150, 940, 300, 34); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#c9ced3'; ctx.font = '800 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CHOOSE PROGRAM', 0, -100);
  const btn = [['INTENSIVE', '70°', '#ff4b3a'], ['ECO', '50°', '#ffc400'], ['QUICK', '30°', '#38e07b']];
  btn.forEach(([n, d, col], i) => { const x = -300 + i * 300, on = t > tSel && i === sel; const pr = on ? 1 - 0.12 * Math.exp(-(t - tSel) * 8) : 1;
    ctx.save(); ctx.translate(x, 30); ctx.scale(pr, pr); ctx.fillStyle = on ? col : '#2b3036'; rr(-130, -80, 260, 160, 26); ctx.fill();
    if (on) { ctx.lineWidth = 8; ctx.strokeStyle = '#fff'; rr(-130, -80, 260, 160, 26); ctx.stroke(); }
    ctx.fillStyle = on ? '#111' : '#d6dade'; ctx.font = '900 40px Inter'; ctx.fillText(n, 0, -26); ctx.font = '900 56px Inter'; ctx.fillText(d, 0, 34); ctx.restore(); });
  ctx.restore(); }
function parkBox(t, a, b) { const f = win(t, a, b, 0.25); if (f <= 0) return; const ok = t > tStraight + 0.3; const pts = [[-1.3, -2.7], [1.3, -2.7], [1.3, 2.7], [-1.3, 2.7]].map(([x, z]) => project(V3(x, RACKY + 0.05, RPZ + z)));
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 12; ctx.strokeStyle = ok ? '#39ff4a' : '#ffffff'; ctx.setLineDash(ok ? [] : [28, 20]); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke(); ctx.restore(); }
function thermo(t, a, b) { const f = win(t, a, b, 0.25); if (f <= 0) return; const k = back((t - a) / 0.35); const v = Math.round(lerp(20, 70, ramp(t, a, a + 1.2)));
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, 560); ctx.scale(k, k); ctx.fillStyle = 'rgba(12,14,20,0.86)'; rr(-200, -70, 400, 140, 30); ctx.fill(); ctx.fillStyle = v > 60 ? '#ff5252' : '#fff'; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${v}°C`, 0, 6); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (whiteOut > 0) { ctx.fillStyle = `rgba(246,248,250,${whiteOut})`; ctx.fillRect(0, 0, W, H); }
  if (!right) {
    P_('FILTHY CAR', '#6d4c2f', tFilthy - 0.15, tSo - 0.2, 56);
    P_('DOOR CLOSED', '#37474f', tCloses + 0.3, tNext - 0.2, 54);
    P_('PLATES AS BIG AS YOUR CAR', '#e65100', tPlates2 - 0.1, tThe2 - 0.25, 44, iconWarn);
    P_('CAR WASH = GIANT DISHWASHER', '#e65100', tGiant - 0.25, tWhat - 0.25, 42, iconWarn);
    P_('NO TIME!', RED, tNoTime - 0.1, tPress - 0.2, 60);
    progCard(t, tPress - 0.2, S('wrong1').end + 0.3, 0, tInt - 0.05);
    thermo(t, tHot - 0.15, tSpins - 0.2);
    floatText('SPLASH!', W / 2 - 150, 760, t, WT('wrong2', 'water') - 0.05, WT('wrong2', 'water') + 0.8, 110, '#7fd3ff', -0.1);
    floatText('WHEEE!', W / 2 + 120, 700, t, tSpins - 0.05, tSpins + 1.0, 120, YEL, 0.08);
    floatText('BUBBLES!', W / 2, 720, t, tBubbles - 0.05, tBubbles + 1.0, 110, '#fff', -0.06);
    P_('SPOTLESS', GREEN, tSpotless - 0.1, tShrunk - 0.3, 58, iconCheck);
    floatText('SHRUNK!', W / 2, 700, t, tShrunk - 0.05, tShrunk + 0.9, 140, RED, -0.08);
    P_('LIKE A WOOL JUMPER', RED, tLike - 0.1, tNow - 0.15, 54);
    P_('NEW HOME: CUTLERY BASKET', RED, tCutlery - 0.2, S('wrong3').end + 0.4, 44);
    bubble('help...', screen.tiny, tSpoons - 0.1, tRew0 - 0.1, 40);
  } else {
    P_('PARK BETWEEN THE PLATES', GREEN, tPark - 0.1, tStraight - 0.15, 46, iconCheck);
    P_('NICE AND STRAIGHT', GREEN, tStraight - 0.1, S('right2').end + 0.3, 54, iconCheck);
    parkBox(t, tPark, S('right2').end + 0.3);
    P_('WINDOWS UP', GREEN, tWindows - 0.1, tEngine - 0.15, 56, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tChoose - 0.2, 56, iconCheck);
    progCard(t, tChoose - 0.2, S('right3').end + 0.3, 2, tThirty - 0.05);
    P_('WARM WATER', GREEN, tWarm - 0.1, tSoft - 0.15, 56, iconCheck);
    P_('SOFT BUBBLES', GREEN, tSoft - 0.1, tYouR - 0.15, 56, iconCheck);
    P_('NEIGHBOURS', GREEN, tYouR - 0.1, S('right4').end + 0.3, 56, iconHeart);
    floatText('DING!', W / 2 + 120, 700, t, tDing - 0.02, tDing + 0.9, 140, YEL, 0.08);
    P_('SPARKLING CLEAN', GREEN, tSparkling - 0.1, tStill - 0.15, 54, iconCheck);
    P_('STILL THE SAME SIZE', GREEN, tStill - 0.1, S('right5').end + 0.3, 50, iconCheck);
    P_('BONUS: LEMON FRESH', '#d4a800', tSmells - 0.2, S('right6').end + 0.4, 50, iconHeart);
  }
}
window.dbg = { hero, heroPose, RACK, DOORP };
start(update, hud);
