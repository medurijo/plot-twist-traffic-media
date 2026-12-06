// Episode 93: mountain pass in winter. A snow plough as big as a house comes the other way and throws a wall of snow
// right over your car (buried in a snow pile).
// wrong: dig out and floor it -> wheels spin, you slide off the edge, roll down the mountain as a growing snowball,
//        into the ski village: bonk -> the kids give it a head, a carrot and a hat: you're a snowman
// right: stay calm, engine off, hazards -> the snow pile blinks orange -> the plough driver sees it, stops, switches the
//        blower to reverse: slurp, the snow flies back into the chute -> the last puff builds a little snowman on your
//        roof -> he clears the whole pass for you, snowman co-pilot on the roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, applyCam, blink, hemi, sun, makeWheel,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass,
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
const sm01 = u => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------------- timing ----------------
const tMount = WT('hook1', 'mountain'), tFresh = WT('hook1', 'Fresh'), tYou = WT('hook1', 'You');
const tThen = WT('hook2', 'Then'), tPlough = WT('hook2', 'plough'), tBend = WT('hook2', 'bend'), tAs = WT('hook2', 'As'), tHouse = WT('hook2', 'house'),
  tAnd = WT('hook2', 'And'), tThrows = WT('hook2', 'throws'), tWall = WT('hook2', 'wall'), tRightW = WT('hook2', 'right'), tCar = WT('hook2', 'car'), tWhat = WT('hook2', 'What');
const tDig = WT('wrong1', 'dig'), tFloor = WT('wrong1', 'floor'), tFull = WT('wrong1', 'Full'), tThrottle = WT('wrong1', 'throttle');
const tBad = WT('wrong2', 'Bad'), tSpin = WT('wrong2', 'spin'), tSlide = WT('wrong2', 'slide'), tEdge = WT('wrong2', 'edge'), tStart = WT('wrong2', 'start'),
  tRoll = WT('wrong2', 'roll'), tDown = WT('wrong2', 'Down'), tBig1 = WT('wrong2', 'Bigger', 0), tBig2 = WT('wrong2', 'Bigger', 1);
const tGiant = WT('wrong3', 'giant'), tStraight = WT('wrong3', 'Straight'), tVillage = WT('wrong3', 'village'), tBonk = WT('wrong3', 'Bonk'), tKids = WT('wrong3', 'kids'),
  tHead = WT('wrong3', 'head'), tCarrot = WT('wrong3', 'carrot'), tHat = WT('wrong3', 'hat'), tNow = WT('wrong3', 'Now'), tSnowman = WT('wrong3', 'snowman');
const tStay = WT('right2', 'Stay'), tEngine = WT('right2', 'Engine'), tHaz = WT('right2', 'Hazard');
const tDriver = WT('right3', 'driver'), tSees = WT('right3', 'sees'), tPile = WT('right3', 'pile'), tBlink = WT('right3', 'blinking'),
  tOr1 = WT('right3', 'Orange', 0), tOr2 = WT('right3', 'Orange', 1), tOr3 = WT('right3', 'Orange', 2);
const tStopsR = WT('right4', 'stops'), tSwitch = WT('right4', 'Switches'), tReverse = WT('right4', 'reverse'), tGently = WT('right4', 'gently'), tSlurp = WT('right4', 'slurp');
const tFree = WT('right5', 'free'), tPuff = WT('right5', 'puff'), tBuilds = WT('right5', 'builds'), tSnowman2 = WT('right5', 'snowman'), tRoof = WT('right5', 'roof');
const t6 = S('right6').start, tClears = WT('right6', 'clears'), tTop = WT('right6', 'top'), tCo = WT('right6', 'co');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world ----------------
scene.background = new THREE.Color('#8fc2ec');
scene.fog = new THREE.Fog(new THREE.Color('#d8e6f3'), 160, 1300);
hemi.groundColor = new THREE.Color('#c9d7e8');
const FLOOR = -78;
const smax = (a, b, k) => k * Math.log(Math.exp(a / k) + Math.exp(b / k));
function HG(x, z) {
  if (x < -5.5) { const d = -5.5 - x; const base = d < 34 ? 1.7 * d : 57.8 + (d - 34) * 0.45; return base + (d > 2 ? 1.6 * Math.sin(x * 0.31 + z * 0.13) * Math.sin(z * 0.21 + 1) : 0); }
  if (x <= 7.5) return 0;
  const s = x - 7.5; let y = -0.52 * (s - 2 * (1 - Math.exp(-s / 2)));
  y = smax(y, FLOOR, 3.5);
  return y + 0.7 * Math.sin(x * 0.13 + 1) * Math.sin(z * 0.11) * clamp((s - 5) / 8) * clamp((y - FLOOR) / 8);
}
// terrain heightfield
{ const X0 = -170, X1 = 340, Z0 = -470, Z1 = 300, NX = 255, NZ = 256;
  const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); g.rotateX(-PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = g.attributes.position, col = []; const snowC = new THREE.Color('#f3f7fc'), rockC = new THREE.Color('#7d8189'), rock2 = new THREE.Color('#9a9da3');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setY(i, HG(x, z) - (x > -5.5 && x < 7.5 ? 0.05 : 0)); }
  g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const ny = nr.getY(i), x = p.getX(i), z = p.getZ(i); const steep = clamp((0.78 - ny) / 0.2); const patch = hash((Math.floor(x / 3) * 7919 + Math.floor(z / 3) * 104729) | 0);
    const c = (patch < 0.55 ? rockC : rock2).clone().lerp(snowC, 1 - steep * (patch < 0.8 ? 1 : 0.4)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; m.castShadow = true; scene.add(m);
  plane(-2000, 2000, -2000, 2000, L('#eef3f9'), FLOOR - 0.6, 30); }
// road with packed snow edges
const roadT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5b5f66'; c.fillRect(0, 0, w, h); const R = rng(3);
  for (let i = 0; i < 6000; i++) { const v = 78 + R() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 5})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); }
  for (const x0 of [0, w]) { const gr = c.createLinearGradient(x0, 0, x0 === 0 ? 34 : w - 34, 0); gr.addColorStop(0, 'rgba(240,245,252,1)'); gr.addColorStop(1, 'rgba(240,245,252,0)'); c.fillStyle = gr; c.fillRect(x0 === 0 ? 0 : w - 34, 0, 34, h); }
  for (const x of [w * 0.5]) { c.fillStyle = 'rgba(235,240,248,0.75)'; c.fillRect(x - 3, 0, 6, h * 0.45); }
  for (const x of [w * 0.28, w * 0.72]) { c.fillStyle = 'rgba(230,236,245,0.35)'; c.fillRect(x - 12, 0, 24, h); }
  for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(240,245,252,${0.3 + R() * 0.5})`; c.fillRect(R() * w, R() * h, 2 + R() * 5, 1 + R() * 3); } }, true);
roadT.offset.x = 0.5;
plane(-4.2, 4.2, -470, 300, L('#ffffff', { map: roadT }), 0.04, 8.4);
// snow banks
{ const list = []; const R = rng(931); for (let z = -460; z < 290; z += 1.6) { list.push([-5.3 + R() * 0.3, 0.05, z, R() * 3, 1.0 + R() * 0.4, 0.55 + R() * 0.35, 1.6 + R() * 0.8]);
    if (Math.abs(z) > 7) list.push([5.6 + R() * 0.3, 0.02, z, R() * 3, 0.8 + R() * 0.3, 0.35 + R() * 0.25, 1.5 + R() * 0.8]); }
  const g = new THREE.SphereGeometry(1, 10, 7); const m = new THREE.InstancedMesh(g, STD('#f4f8fd', { roughness: 0.95 }), list.length);
  list.forEach((d, i) => { _e.set(0, d[3], 0); _q.setFromEuler(_e); _m.compose(V3(d[0], d[1], d[2]), _q, V3(d[4], d[5], d[6])); m.setMatrixAt(i, _m); });
  m.receiveShadow = true; scene.add(m); }
// guard posts on the valley edge
{ const list = [], refl = []; for (let z = -460; z < 290; z += 9) { if (Math.abs(z) < 9) continue; list.push([6.9, 0.55, z]); refl.push([6.9, 0.85, z - 0.08]); }
  const pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.16, 1.1, 0.16), STD('#f2f2f2'), list.length); const rm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.17, 0.12, 0.04), STD('#d11', { emissive: '#600' }), list.length);
  list.forEach((d, i) => { _m.makeTranslation(...d); pm.setMatrixAt(i, _m); _m.makeTranslation(...refl[i]); rm.setMatrixAt(i, _m); }); pm.castShadow = true; scene.add(pm); scene.add(rm); }
// avalanche gallery up the road (roof on pillars, valley side open)
{ const con = STD('#b9b6ae', { roughness: 0.9 }), snow = STD('#f4f8fd', { roughness: 0.95 });
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.9, 30), con); roof.position.set(0.5, 9.6, -185); roof.castShadow = roof.receiveShadow = true; scene.add(roof);
  const sn = new THREE.Mesh(new THREE.BoxGeometry(14.3, 0.8, 30.3), snow); sn.position.set(0.5, 10.4, -185); sn.castShadow = true; scene.add(sn);
  for (let z = -199; z <= -171; z += 5.6) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.8, 9.2, 0.8), con); p.position.set(6.6, 4.6, z); p.castShadow = p.receiveShadow = true; scene.add(p); } }
// pass sign
{ const sT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#7a4a22'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24);
    c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 74px Inter'; c.fillText('SNOWPEAK PASS', w / 2, 112, w - 50); c.font = '800 64px Inter'; c.fillText('2154 m', w / 2, 196); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.5), STD('#fff', { map: sT })); s.position.set(-6.2, 2.6, 14); s.rotation.y = 0.35; scene.add(s);
  for (const dx of [-1.1, 1.1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.6, 8), STD('#888')); p.position.set(-6.2 + dx * Math.cos(0.35), 1.3, 14 - dx * Math.sin(0.35) - 0.05); scene.add(p); } }
// distant mountains
{ const R = rng(77); for (let i = 0; i < 22; i++) { const a = R() * PI * 2, d = 650 + R() * 500, x = Math.cos(a) * d + 100, z = Math.sin(a) * d, hgt = 260 + R() * 330, rad = 180 + R() * 160;
    const g = new THREE.ConeGeometry(rad, hgt, 9, 6); const p = g.attributes.position, col = [];
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k) / hgt + 0.5; p.setX(k, p.getX(k) * (1 + 0.12 * Math.sin(k * 1.7))); p.setZ(k, p.getZ(k) * (1 + 0.12 * Math.cos(k * 2.3)));
      const c = new THREE.Color('#8794a8').lerp(new THREE.Color('#f4f8fd'), yy > 0.55 - 0.1 * Math.sin(k) ? 1 : 0.15); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false })); m.position.set(x, FLOOR + hgt / 2 - 30, z); scene.add(m); } }
// snowy pines (keep the snowball corridor free)
const zPath = x => -8 * clamp((x - 8) / 165);
{ const R = rng(4848), pts = [];
  while (pts.length < 1300) { const x = -160 + R() * 480, z = -460 + R() * 740; if (x > -9 && x < 11) continue; if (x > 8 && x < 200 && Math.abs(z - zPath(x)) < 16) continue; if (x > 8 && x < 45 && z > 25 && z < 110) continue;
    if (x > 150 && x < 232 && z > -62 && z < 50) continue; if (x < -9 && x > -60 && R() < 0.6) continue; pts.push([x, z, 0.8 + R() * 1.0, R()]); }
  const n = pts.length; const cone = new THREE.InstancedMesh(new THREE.ConeGeometry(1.9, 4.0, 7), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n * 3);
  const trk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.26, 1.4, 5), L('#5d3f25'), n);
  pts.forEach(([x, z, s, r], i) => { const y = HG(x, z); _m.compose(V3(x, y + 0.7 * s, z), _q.identity(), V3(s, s, s)); trk.setMatrixAt(i, _m); _e.set(0, r * 6, 0); _q.setFromEuler(_e);
    for (let k = 0; k < 3; k++) { const sc = s * (1 - k * 0.24); _m.compose(V3(x, y + s * (2.4 + k * 1.55), z), _q, V3(sc, sc * 0.85, sc)); cone.setMatrixAt(i * 3 + k, _m); cone.setColorAt(i * 3 + k, _c.set(k === 2 ? '#eef4fa' : (k === 1 ? '#5f8c6a' : '#2f5d3a'))); } });
  cone.castShadow = true; cone.receiveShadow = true; trk.castShadow = true; scene.add(cone); scene.add(trk); }
// ski village on the valley floor
const VC = V3(176, FLOOR, -8);   // where the snowball stops
{ const wood = STD('#8a5530', { roughness: 0.85 }), plaster = STD('#f1ebe0', { roughness: 0.9 }), snow = STD('#f6f9fd', { roughness: 0.95 });
  const winM = STD('#ffe1a0', { emissive: '#ffb84d', emissiveIntensity: 0.6 });
  const HS = [[205, -34], [210, -6], [204, 22], [182, 40], [182, -52], [228, 12], [230, -40], [158, 44], [156, -58], [236, -14]];
  HS.forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, FLOOR, z); g.rotation.y = Math.atan2(VC.x - x, VC.z - z); scene.add(g);
    const lo = new THREE.Mesh(new THREE.BoxGeometry(10, 3.2, 8), plaster); lo.position.y = 1.6; g.add(lo);
    const up = new THREE.Mesh(new THREE.BoxGeometry(10, 3.0, 8), wood); up.position.y = 4.7; g.add(up);
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.6, 9.6, 3, 1), snow); rf.rotation.z = PI / 2; rf.rotation.y = PI / 2; rf.scale.set(1, 1, 0.42); rf.position.y = 8.6; g.add(rf);
    for (const s of [-2.6, 0, 2.6]) for (const y of [1.7, 4.8]) { if (s === 0 && y < 2) continue; const w = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.2), winM); w.position.set(s, y, 4.02); g.add(w); }
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 2.3), wood); door.position.set(0, 1.15, 4.02); g.add(door);
    const bal = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.9, 0.3), wood); bal.position.set(0, 3.7, 4.3); g.add(bal);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); });
  const sT = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#7a4a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKI VILLAGE', w / 2, h / 2 + 4, w - 30); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.9), STD('#fff', { map: sT })); s.position.set(209.5, FLOOR + 10.6, -6); s.rotation.y = -PI / 2; scene.add(s); }

// ---------------- sprites / particles ----------------
const blobT = canvasTex(64, 64, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const puffT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.55, 'rgba(236,242,250,0.95)'); g.addColorStop(0.8, 'rgba(200,214,232,0.6)'); g.addColorStop(1, 'rgba(200,214,232,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const POOL = Array.from({ length: 260 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: '#f2f6fc', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0;
function puff(p, size, op) { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); }
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const HAZ = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ff9a1a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return s; });
// falling snow
const NSN = 1800; const snowGeo = new THREE.BufferGeometry(); const snowPos = new Float32Array(NSN * 3); snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
const snowPts = new THREE.Points(snowGeo, new THREE.PointsMaterial({ map: blobT, size: 0.14, transparent: true, depthWrite: false, color: '#ffffff', fog: false })); snowPts.frustumCulled = false; scene.add(snowPts);

// ---------------- snow plough "SNOWZILLA" ----------------
const PS = 1.7;
const PLG = new THREE.Group(); scene.add(PLG); const PL = new THREE.Group(); PL.scale.setScalar(PS); PLG.add(PL);
const orM = STD('#ff7a00', { roughness: 0.42, metalness: 0.2 }), dkM = STD('#2b2f35', { roughness: 0.55, metalness: 0.3 }), stM = STD('#a7adb5', { metalness: 0.75, roughness: 0.3 });
const padd = (geo, mat, x, y, z, p = PL) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
padd(new THREE.BoxGeometry(2.3, 0.5, 7.2), dkM, 0, 1.05, -0.9);
const PWH = [];
for (const z of [1.6, -3.0]) for (const s of [-1, 1]) { const w = makeWheel(0.62, 0.5); w.position.set(s * 1.05, 0.62, z); PL.add(w); PWH.push(w); padd(new THREE.BoxGeometry(0.6, 0.12, 1.5), orM, s * 1.08, 1.36, z); }
padd(new THREE.BoxGeometry(2.4, 1.7, 3.6), orM, 0, 2.2, -2.6);
const labT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#ff7a00'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b1b1b'; c.fillRect(0, h - 46, w, 46); c.fillStyle = '#fff'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SNOWZILLA', w / 2, h / 2 - 18, w - 40); });
for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.9), STD('#fff', { map: labT })); lp.position.set(s * 1.215, 2.3, -2.6); lp.rotation.y = s * PI / 2; PL.add(lp); }
// cab (hollow so the driver shows)
padd(new THREE.BoxGeometry(2.4, 0.2, 2.0), dkM, 0, 1.4, 1.0);
padd(new THREE.BoxGeometry(2.4, 2.0, 0.12), orM, 0, 2.4, 0.06);
padd(new THREE.BoxGeometry(2.5, 0.16, 2.2), orM, 0, 3.45, 1.0);
for (const x of [-1.15, 1.15]) for (const z of [0.12, 1.95]) padd(new THREE.BoxGeometry(0.12, 1.95, 0.12), orM, x, 2.45, z);
padd(new THREE.BoxGeometry(2.4, 0.7, 0.15), dkM, 0, 1.85, 1.95);
for (const x of [-1.17, 1.17]) padd(new THREE.BoxGeometry(0.08, 0.75, 1.9), orM, x, 1.9, 1.0);
{ const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.25), new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide })); gl.position.set(0, 2.85, 2.0); gl.userData.noAO = true; PL.add(gl); }
padd(new THREE.BoxGeometry(2.2, 0.9, 1.2), orM, 0, 1.75, 2.6);
padd(new THREE.BoxGeometry(1.6, 0.5, 0.05), dkM, 0, 1.75, 3.21);
for (const x of [-0.75, 0.75]) padd(new THREE.BoxGeometry(0.35, 0.22, 0.06), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }), x, 2.05, 3.22);
// side mirror on the valley (+x) side
padd(new THREE.BoxGeometry(0.5, 0.05, 0.05), dkM, 1.4, 3.0, 1.95); padd(new THREE.BoxGeometry(0.08, 0.5, 0.32), dkM, 1.62, 2.9, 1.95);
// beacons
const BEAC = [-0.8, 0.8].map(x => padd(new THREE.SphereGeometry(0.17, 12, 8, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9100', toneMapped: false }), x, 3.53, 1.0));
// front blower housing + auger
padd(new THREE.BoxGeometry(3.4, 0.12, 1.3), orM, 0, 1.72, 3.95); padd(new THREE.BoxGeometry(3.4, 0.1, 1.3), orM, 0, 0.2, 3.95);
for (const x of [-1.65, 1.65]) padd(new THREE.BoxGeometry(0.12, 1.6, 1.3), orM, x, 0.95, 3.95);
padd(new THREE.BoxGeometry(3.4, 1.6, 0.1), dkM, 0, 0.95, 3.35);
{ const stT = canvasTex(256, 32, (c, w, h) => { for (let x = -32; x < w + 32; x += 32) { c.fillStyle = '#e11d2e'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 16, 0); c.lineTo(x + 16 + h, h); c.lineTo(x + h, h); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 16, 0); c.lineTo(x + 32, 0); c.lineTo(x + 32 + h, h); c.lineTo(x + 16 + h, h); c.fill(); } }, true); stT.repeat.set(3, 1);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.22), L('#fff', { map: stT })); sp.position.set(0, 1.72, 4.61); PL.add(sp); }
const AUG = new THREE.Group(); AUG.position.set(0, 0.95, 4.0); PL.add(AUG);
{ const augT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#5c636b'; c.fillRect(0, 0, w, h); c.lineWidth = 26; for (let k = -8; k < 12; k++) { c.strokeStyle = '#d5dbe2'; c.beginPath(); c.moveTo(w / 2 + k * 48, 0); c.lineTo(w / 2 + k * 48 + (k < 2 ? -1 : 1) * 0, h); c.stroke(); } }, true);
  for (const s of [-1, 1]) { const tx = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a5057'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e3e8ee'; c.lineWidth = 34; for (let k = -3; k < 6; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64 + s * 128, h); c.stroke(); } }, true); tx.repeat.set(1, 2);
    const cy = padd(new THREE.CylinderGeometry(0.55, 0.55, 1.55, 24), STD('#fff', { map: tx, roughness: 0.4, metalness: 0.5 }), s * 0.8, 0, 0, AUG); cy.rotation.z = PI / 2; } }
// chute (rotatable)
const CHG = new THREE.Group(); CHG.position.set(0, 1.7, 3.7); PL.add(CHG);
padd(new THREE.CylinderGeometry(0.33, 0.38, 2.3, 16), orM, 0, 1.15, 0, CHG);
padd(new THREE.BoxGeometry(1.3, 0.55, 0.75), orM, 0.45, 2.45, 0, CHG);
const lip = padd(new THREE.BoxGeometry(0.6, 0.08, 0.8), orM, 1.2, 2.6, 0, CHG); lip.rotation.z = 0.35;
const OUTLET = V3(1.25, 2.45, 0);
// driver (left-hand drive, +x side), faces +z
const DRV = new THREE.Group(); DRV.position.set(0.55, 1.55, 1.05); PL.add(DRV);
const DHEAD = new THREE.Group(); DHEAD.position.y = 1.15; DRV.add(DHEAD);
const skinM = STD('#f0c39d', { roughness: 0.7 }), coalM = STD('#1b1b1f', { roughness: 0.6 });
const DEYES = [];
{ padd(new THREE.CylinderGeometry(0.32, 0.38, 0.9, 14), STD('#1e88e5', { roughness: 0.6 }), 0, 0.45, 0, DRV);
  padd(new THREE.SphereGeometry(0.3, 22, 16), skinM, 0, 0, 0, DHEAD);
  padd(new THREE.SphereGeometry(0.315, 20, 10, 0, PI * 2, 0, PI * 0.45), STD('#e53935', { roughness: 0.8 }), 0, 0.04, 0, DHEAD);
  padd(new THREE.SphereGeometry(0.11, 12, 8), STD('#fff', { roughness: 0.9 }), 0, 0.36, 0, DHEAD);
  padd(new THREE.TorusGeometry(0.29, 0.045, 8, 24), STD('#fff', { roughness: 0.9 }), 0, 0.08, 0, DHEAD).rotation.x = PI / 2;
  padd(new THREE.SphereGeometry(0.07, 10, 8), STD('#e8a882'), 0, -0.04, 0.3, DHEAD);
  const mu = padd(new THREE.BoxGeometry(0.26, 0.06, 0.06), STD('#5d4037'), 0, -0.12, 0.28, DHEAD); mu.rotation.z = 0;
  for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 0.11, 0.04, 0.25); DHEAD.add(g); padd(new THREE.SphereGeometry(0.075, 12, 10), STD('#fff'), 0, 0, 0, g); padd(new THREE.SphereGeometry(0.038, 10, 8), coalM, 0, 0, 0.055, g); DEYES.push(g); }
  for (const s of [-1, 1]) { const a = padd(new THREE.CylinderGeometry(0.08, 0.07, 0.6, 8), STD('#1e88e5'), s * 0.3, 0.55, 0.3, DRV); a.rotation.x = PI / 2.4; padd(new THREE.SphereGeometry(0.09, 10, 8), STD('#333'), s * 0.26, 0.42, 0.58, DRV); } }
const steerW = padd(new THREE.TorusGeometry(0.26, 0.035, 8, 24), dkM, 0.55, 2.0, 1.6); steerW.rotation.x = -PI / 2 + 0.6;

// ---------------- hero, mound/snowball ----------------
const hero = makeCar('#e53935');
const AER = new THREE.Group(); hero.userData.bodyG.add(AER);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 1.3, 5), STD('#26282c')); a.position.set(0.45, 2.2, 0.75); AER.add(a);
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), STD('#ff3b30', { emissive: '#600' })); b.position.set(0.45, 2.86, 0.75); AER.add(b); }
hero.traverse(o => { if (o.isMesh) o.castShadow = true; });
const ballT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#f6f9fd'; c.fillRect(0, 0, w, h); const R = rng(51);
  for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(140,168,205,${0.07 + R() * 0.13})`; c.beginPath(); c.ellipse(R() * w, R() * h, 6 + R() * 20, 4 + R() * 12, R() * 3, 0, 7); c.fill(); }
  for (let i = 0; i < 40; i++) { c.fillStyle = R() < 0.5 ? 'rgba(90,80,70,0.55)' : 'rgba(60,110,70,0.5)'; c.fillRect(R() * w, R() * h, 3 + R() * 6, 2 + R() * 3); } });
const BALLM = STD('#ffffff', { map: ballT, roughness: 0.95, emissive: '#ff6a00', emissiveIntensity: 0 });
const ballGeo = new THREE.SphereGeometry(1, 56, 36); { const p = ballGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const k = 1 + 0.045 * Math.sin(5 * x + 1) * Math.sin(4 * y + 2) * Math.sin(6 * z) + 0.02 * Math.sin(13 * x + 9 * z); p.setXYZ(i, x * k, y * k, z * k); } ballGeo.computeVertexNormals(); }
const BALL = new THREE.Group(); scene.add(BALL); const ROLL = new THREE.Group(); BALL.add(ROLL);
const BMESH = new THREE.Mesh(ballGeo, BALLM); BMESH.castShadow = BMESH.receiveShadow = true; ROLL.add(BMESH);
// wrong ending: snowman head, carrot, hat, scarf
const SMH = new THREE.Group(); scene.add(SMH);
{ const hm = new THREE.Mesh(ballGeo, STD('#ffffff', { map: ballT, roughness: 0.95 })); hm.scale.setScalar(2.5); hm.castShadow = hm.receiveShadow = true; SMH.add(hm);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 10), coalM); e.position.set(s * 0.85, 0.55, 2.3); SMH.add(e); }
  for (let i = 0; i < 5; i++) { const a = -0.55 + i * 0.275; const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), coalM); e.position.set(Math.sin(a) * 1.25, -0.75 - Math.cos(a * 1.3) * 0.25 + 0.25, 2.25); SMH.add(e); } }
const CARROT = new THREE.Mesh(new THREE.ConeGeometry(0.42, 2.4, 14), STD('#ff7a1a', { roughness: 0.55 })); CARROT.castShadow = true; scene.add(CARROT);
const HAT = new THREE.Group(); scene.add(HAT);
{ const hm = STD('#1d1d22', { roughness: 0.5 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 2.1, 24), hm); c.position.y = 1.05; HAT.add(c);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.16, 28), hm); HAT.add(b); const band = new THREE.Mesh(new THREE.CylinderGeometry(1.37, 1.37, 0.35, 24), STD('#c62828')); band.position.y = 0.35; HAT.add(band);
  HAT.traverse(o => o.isMesh && (o.castShadow = true)); }
const SCARF = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.42, 10, 30), STD('#2e7d32', { roughness: 0.8 })); SCARF.rotation.x = PI / 2; SCARF.castShadow = true; scene.add(SCARF);
// kids
function kid(jacket, hatc) {
  const g = new THREE.Group(); const jm = STD(jacket, { roughness: 0.7 });
  for (const x of [-0.11, 0.11]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.5, 8), STD('#263238')); l.position.set(x, 0.25, 0); g.add(l); }
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.23, 0.35, 4, 10), jm); b.position.y = 0.78; g.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), skinM); hd.position.y = 1.28; g.add(hd);
  const ht = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 8, 0, PI * 2, 0, PI / 2), STD(hatc)); ht.position.y = 1.32; g.add(ht);
  const pp = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), STD('#fff')); pp.position.y = 1.55; g.add(pp);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), coalM); e.position.set(s * 0.07, 1.3, 0.18); g.add(e); }
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.26, 0.98, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.45, 8), jm); a.position.y = -0.22; p.add(a); return p; });
  g.userData.arms = arms; g.scale.setScalar(1.6); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
const KIDS = [kid('#e53935', '#1e88e5'), kid('#fbc02d', '#e53935'), kid('#1e88e5', '#7cb342')];
const KPOS = [[164, -14], [166, -12.5], [168, -11]];
KIDS.forEach((k, i) => { k.position.set(KPOS[i][0], FLOOR, KPOS[i][1]); k.rotation.y = Math.atan2(VC.x - KPOS[i][0], VC.z - KPOS[i][1]); });
// right ending: little snowman on your roof
const SMR = new THREE.Group(); hero.userData.bodyG.add(SMR); SMR.position.set(0, 1.6, 0.25);
let SMR_ARM;
{ const sm = STD('#ffffff', { map: ballT, roughness: 0.95 });
  [[0.3, 0.27], [0.22, 0.7], [0.16, 1.02]].forEach(([r, y]) => { const b = new THREE.Mesh(ballGeo, sm); b.scale.setScalar(r); b.position.y = y; b.castShadow = true; SMR.add(b); });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 6), coalM); e.position.set(s * 0.055, 1.06, -0.145); SMR.add(e); }
  const n = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.18, 8), STD('#ff7a1a')); n.rotation.x = -PI / 2; n.position.set(0, 1.01, -0.22); SMR.add(n);
  const sc = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.045, 8, 20), STD('#e53935')); sc.rotation.x = PI / 2; sc.position.y = 0.88; SMR.add(sc);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.03), STD('#e53935')); tail.position.set(0.12, 0.76, -0.12); tail.rotation.z = 0.3; SMR.add(tail);
  const hatS = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8, 0, PI * 2, 0, PI / 2), STD('#1e88e5')); hatS.position.y = 1.1; SMR.add(hatS);
  const pp = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#fff')); pp.position.y = 1.27; SMR.add(pp);
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.2, 0.72, 0); SMR.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.38, 5), STD('#6b4a2e')); a.position.y = 0.19; p.add(a); p.rotation.z = -s * 1.0; if (s > 0) SMR_ARM = p; } }
// clearing: fresh snow layer up the road (ending)
const COVER = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.26, 1), STD('#f4f8fd', { roughness: 0.95 })); COVER.receiveShadow = true; scene.add(COVER);

// ---------------- motion ----------------
const zHook = mono([[0, 30], [tThrows, 1.4], [tWall + 0.4, 0]]);
const pzPre = mono([[0, -130], [tPlough, -60], [tBend, -44], [tAs, -36], [tHouse, -26], [tAnd, -17], [tThrows, -12], [tWall, -9.5], [tCar + 0.2, -3], [tWhat, -1], [REW_TARGET, 2]]);
const pzW = mono([[REW_TARGET, 2], [tRew0, 70]]);
const pzR = mono([[tRew1, 2], [tDriver, 8], [tStopsR, 15], [tStopsR + 0.4, 15.5]]);
const PX = -2.1;
const growM = mono([[tThrows - 0.1, 0], [tWall, 0.35], [tRightW, 0.75], [tCar + 0.3, 1]]);
const slideX = mono([[tSlide - 0.1, 1.9], [tEdge + 0.15, 7.6]]);
const morph = mono([[tEdge + 0.05, 0], [tStart + 0.1, 1]]);
const BX = mono([[tStart + 0.1, 9.0], [tDown, 15], [tBig1, 30], [tBig2, 47], [tGiant, 66], [tStraight, 100], [tVillage, 145], [tBonk - 0.05, VC.x - 2.0], [tBonk + 0.45, VC.x]]);
const BR = mono([[tStart, 2.5], [tBig1, 2.8], [tBig2, 3.2], [tGiant, 3.6], [tVillage, 3.95], [tBonk, 4.0]]);
// integrated roll angle (pure function of t), scaled so the car ends upright
const ROLLT = []; { let a = 0; for (let t = tStart; t <= tBonk + 0.6; t += 1 / 120) { ROLLT.push(a); a += (BX(t + 1 / 120) - BX(t)) / BR(t); } }
const ROLLF = (2 * PI * Math.round(ROLLT[ROLLT.length - 1] / (2 * PI))) / ROLLT[ROLLT.length - 1];
const rollAng = t => { if (t <= tStart) return 0; const k = clamp((t - tStart) * 120, 0, ROLLT.length - 1); const i = Math.floor(k); return lerp(ROLLT[i], ROLLT[Math.min(i + 1, ROLLT.length - 1)], k - i) * ROLLF; };
const shrinkR = mono([[tSlurp - 0.35, 0], [tSlurp + 0.5, 0.22], [tFree - 0.1, 1]]);
const chuteR = mono([[tSwitch, 0], [tReverse + 0.2, 1]]);
const pzE = t => -26 - 6.2 * (t - t6);

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(1.9, 0, 30), PLP = V3(PX, 0, -130), BP = V3(1.9, 0, 0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const PC = (off, look, fov = 40) => t => [V3(PLP.x + off[0], off[1], PLP.z + off[2]), V3(PLP.x + look[0], look[1], PLP.z + look[2]), fov];
const BC = (off, look, fov = 40) => t => [BP.clone().add(V3(...off)), BP.clone().add(V3(...look)), fov];
const LB = (p, fh = 26) => t => { const P = V3(...p); const d = P.distanceTo(BP); return [P, BP.clone(), clamp(2 * Math.atan(fh / d) * 180 / PI, 12, 46)]; };
const LP = (p, l, fov) => t => [V3(...p), V3(PLP.x + l[0], l[1], PLP.z + l[2]), fov];
const camKeys = [
  // hook
  [0.0, Ac([16, 13, 72], [-1, 2.0, 24], 42)],
  [tYou - 0.3, Ac([15, 12, 64], [-1, 1.8, 16], 42)],
  ...cut(tYou - 0.25, HC([-1.3, 2.6, 9.5], [0, 1.3, -12], 42)),
  [tThen - 0.3, HC([-1.3, 2.6, 9.0], [0, 1.3, -12], 42)],
  ...cut(tThen - 0.25, HC([0.9, 2.6, 7.5], [-2.5, 4.0, -70], 22)),
  [tAs - 0.3, HC([0.9, 2.6, 7.5], [-2.5, 4.2, -45], 26)],
  ...cut(tAs - 0.25, LP([3.4, 0.8, -5.5], [0, 5.0, 2], 50)),
  [tAnd - 0.3, LP([3.6, 0.8, -5.0], [0, 5.5, 4], 54)],
  ...cut(tAnd - 0.25, Ac([5.0, 6.5, 21], [-0.3, 3.0, -3], 44)),
  [tWhat - 0.3, Ac([5.0, 6.2, 19], [0.2, 2.6, -2], 44)],
  ...cut(tWhat - 0.25, Ac([9.0, 4.4, -10.5], [1.9, 1.3, 0.5], 40)),
  [S('hook2').end + 0.6, Ac([8.6, 4.2, -10.0], [1.9, 1.3, 0.5], 40)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([10.5, 3.6, -11], [1.9, 1.2, 0.5], 40)),
  [tFull - 0.2, Ac([10.0, 3.4, -10.5], [1.9, 1.2, 0.5], 40)],
  ...cut(tFull - 0.15, Ac([8.5, 2.6, 11.5], [1.9, 1.0, 1.5], 42)),
  [tBad - 0.1, Ac([8.3, 2.6, 11.0], [1.9, 1.0, 1.5], 42)],
  ...cut(tBad - 0.05, Ac([7.5, 2.2, 9.5], [2.0, 1.0, 0], 42)),
  [tSlide - 0.2, Ac([7.3, 2.2, 9.2], [2.0, 1.0, 0], 42)],
  ...cut(tSlide - 0.15, Ac([-7.5, 7.0, 9.5], [5.5, -1.0, -1], 42)),
  [tStart + 0.2, Ac([-7.5, 7.5, 9.0], [7.5, -2.0, -2], 42)],
  ...cut(tStart + 0.25, LB([2.0, 11.0, 12.0], 9)),
  [tBig2 + 0.2, LB([2.0, 11.5, 12.0], 13)],
  ...cut(tGiant - 0.15, BC([-17, 10.5, -7], [9, -3.0, 0.5], 44)),
  [tStraight - 0.3, BC([-17, 10.5, -7], [9, -3.0, 0.5], 44)],
  ...cut(tStraight - 0.25, LB([196, FLOOR + 6.5, 16], 14)),
  [tBonk + 0.6, LB([196, FLOOR + 6.5, 16], 12)],
  ...cut(tKids - 0.25, Ac([150, FLOOR + 11, -32], [175, FLOOR + 7.5, -7], 40)),
  [tNow - 0.3, Ac([151, FLOOR + 11, -31], [175, FLOOR + 7.5, -7], 40)],
  ...cut(tNow - 0.25, Ac([158, FLOOR + 7.5, -24], [175, FLOOR + 6.5, -8], 40)),
  [tRew0, Ac([158.5, FLOOR + 7.5, -23.5], [175, FLOOR + 6.5, -8], 40)],
  // right
  ...cut(tRew1, Ac([7.5, 2.8, -7.5], [1.9, 1.0, 0.5], 42)),
  [tHaz - 0.2, Ac([7.0, 2.6, -7.0], [1.9, 1.0, 0.5], 42)],
  ...cut(tHaz - 0.15, Ac([5.0, 1.5, -5.0], [1.9, 0.9, 0.3], 44)),
  [S('right2').end + 0.3, Ac([4.8, 1.5, -4.8], [1.9, 0.9, 0.3], 44)],
  ...cut(tDriver - 0.15, PC([3.5, 6.2, 10], [0.95, 4.75, 1.8], 30)),
  [tBlink - 0.3, PC([3.5, 6.2, 10], [0.95, 4.75, 1.8], 30)],
  ...cut(tBlink - 0.25, Ac([2.2, 5.8, 14.5], [1.9, 0.9, 0], 26)),
  [tOr3 - 0.15, Ac([2.2, 5.8, 14.5], [1.9, 0.9, 0], 23)],
  ...cut(tOr3 - 0.1, PC([3.0, 5.6, 8.2], [0.95, 4.75, 1.8], 28)),
  [S('right3').end + 0.3, PC([3.0, 5.6, 8.2], [0.95, 4.75, 1.8], 28)],
  ...cut(tStopsR - 0.25, Ac([6.5, 5.0, -15], [-1.0, 3.5, 12], 40)),
  [tGently - 0.2, Ac([6.3, 5.2, -14.5], [-1.0, 3.8, 12], 40)],
  [tFree - 0.3, Ac([6.0, 4.8, -13.5], [0.5, 2.5, 6], 40)],
  ...cut(tFree - 0.25, HC([4.0, 2.0, -6.0], [0, 1.0, 0.5], 44)),
  [tPuff - 0.3, HC([4.2, 2.2, -6.5], [-0.5, 1.6, 2], 44)],
  ...cut(tBuilds - 0.1, HC([2.6, 2.6, -4.4], [0, 1.95, 0.3], 40)),
  [t6 - 0.05, HC([2.5, 2.5, -4.2], [0, 1.95, 0.3], 40)],
  ...cut(t6, PC([-2.0, 10, -34], [1.5, 1.5, 10], 40)),
  [tTop - 0.2, PC([-2.0, 10, -36], [1.5, 1.5, 12], 40)],
  ...cut(tTop - 0.15, HC([-3.6, 2.4, -7.5], [0, 1.6, 0], 42)),
  [tExam - 0.3, HC([-3.4, 2.3, -7.2], [0, 1.6, 0], 42)],
  [TOTAL, HC([-3.0, 2.6, -8.5], [0, 1.5, 0], 42)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- streams ----------------
const qb = (A, C, B, u) => V3((1 - u) ** 2 * A.x + 2 * u * (1 - u) * C.x + u * u * B.x, (1 - u) ** 2 * A.y + 2 * u * (1 - u) * C.y + u * u * B.y, (1 - u) ** 2 * A.z + 2 * u * (1 - u) * C.z + u * u * B.z);
function stream(t, A, B, hgt, amt, n = 70, spread = 1.4, rate = 1.6, rev = false, s0 = 0.5, s1 = 1.6) {
  if (amt <= 0.01) return; const C = A.clone().lerp(B, 0.5); C.y = Math.max(A.y, B.y) + hgt;
  const side = B.clone().sub(A); side.y = 0; side.normalize(); const perp = V3(-side.z, 0, side.x);
  for (let i = 0; i < n; i++) { let ph = (t * rate + i / n + hash(i) * 0.02) % 1; if (rev) ph = 1 - ph; const p = qb(A, C, B, ph);
    const sp = (rev ? (1 - ph) : ph) * spread; p.addScaledVector(perp, (hash(i + 7) - 0.5) * 2 * sp).add(V3(0, (hash(i + 11) - 0.5) * sp * 0.6, 0));
    puff(p, lerp(s0, s1, rev ? 1 - ph : ph) * (0.8 + hash(i + 3) * 0.5), amt * 0.95 * Math.min(1, ph * 8, (1 - ph) * 8)); }
}

// ---------------- update ----------------
let screen = {};
const MOUND = V3(2.2, 2.4, 3.2);
function update(t) {
  const right = isRight(t), ending = right && t >= t6; poolI = 0;
  // ---- plough ----
  let pz, px = PX, ph = 0;
  if (t < REW_TARGET + 0.001) pz = pzPre(t); else if (!right) pz = pzW(t); else pz = pzR(t);
  if (ending) { pz = pzE(t); px = 0; ph = PI; }
  PLG.position.set(px, 0, pz); PLG.rotation.y = ph; PLP = V3(px, 0, pz);
  const pmov = ending || Math.abs((t < REW_TARGET ? pzPre(t + 0.05) : !right ? pzW(t + 0.05) : pzR(t + 0.05)) - pz) > 0.01;
  PWH.forEach(w => w.rotation.x = (ending ? -1 : 1) * pz / (0.62 * PS));
  PL.position.y = pmov ? 0.02 * Math.sin(t * 29) : 0;
  BEAC.forEach((b, i) => b.material.color.set(Math.floor(t * 3 + i * 0.5) % 2 ? '#ff9100' : '#ffe0a0'));
  const blowing = (t > tThrows - 0.25 && t < tCar + 0.5 && t < REW_TARGET + 0.1) || ending;
  AUG.rotation.x = (blowing || (right && t > tGently - 0.3 && t < tFree + 0.6)) ? -t * 9 : 0;
  CHG.rotation.y = ending ? PI : (right && t > tSwitch - 0.1) ? 1.39 * chuteR(t) : 0;
  // driver
  const look = right && t > tSees - 0.2 && t < tStopsR + 0.5; DHEAD.rotation.y = look ? 0.9 * ramp(t, tSees - 0.2, tSees + 0.3) : 0;
  const eyes = right && !ending ? 1 + 0.25 * win(t, tOr1 - 0.05, tOr1 + 0.4, 0.08) + 0.4 * win(t, tOr2 - 0.05, tOr2 + 0.4, 0.08) + 0.6 * ramp(t, tOr3 - 0.05, tOr3 + 0.1) * (1 - ramp(t, tStopsR + 0.3, tStopsR + 0.8)) : 1;
  DEYES.forEach(e => e.scale.setScalar(eyes));
  // ---- hero / mound / ball ----
  const H0 = { x: 1.9, z: 0 };
  let carVis = true; BALL.visible = true; ROLL.rotation.set(0, 0, 0);
  let mz = 0, mx = 1.9, my = 0, msc = V3(0.001, 0.001, 0.001);
  hero.rotation.set(0, 0, 0); hero.userData.bodyG.rotation.set(0, 0, 0); hero.userData.bodyG.position.set(0, 0, 0);
  if (t < REW_TARGET + 0.001 || (right && t < tFree + 0.2) || (!right && t < tSlide)) {
    const hz = t < tWall + 0.4 ? zHook(t) : 0; hero.position.set(1.9, 0, hz); HP = V3(1.9, 0, hz);
    const wsp = t < tWall + 0.4 ? -hz / 0.34 : 0; hero.userData.wheels.forEach(w => w.rotation.x = wsp);
    let g = t < tThrows - 0.1 ? 0 : growM(t);
    if (right && t > tSlurp - 0.6) g *= 1 - shrinkR(t);
    msc = MOUND.clone().multiplyScalar(Math.max(0.001, g)); msc.y = MOUND.y * Math.max(0.001, g);
    if (!right && t > tFloor && t < tSlide) { mx += 0.06 * Math.sin(t * 37) * ramp(t, tFloor, tFull); mz = 0.08 * Math.sin(t * 29); }
  } else if (!right) {
    if (t < tEdge + 0.05) { mx = slideX(t); msc = MOUND.clone(); HP = V3(mx, 0, 0); carVis = false; hero.position.set(mx, 0, 0); }
    else { const u = morph(t); const R = BR(t); const bx = t < tStart + 0.1 ? lerp(slideX(t), 9.0, u) : BX(t); const bz = zPath(bx);
      let by = HG(bx, bz) + R; const bdt = t - tBonk; if (bdt > -0.05 && bdt < 0.55) by += 1.6 * Math.sin(PI * clamp((bdt + 0.05) / 0.6));
      mx = lerp(slideX(t), bx, u); mz = lerp(0, bz, u); my = lerp(0, by, u);
      msc = MOUND.clone().lerp(V3(R, R, R), u); ROLL.rotation.z = -rollAng(t);
      BP = V3(mx, my, mz); HP = BP.clone();
      carVis = u > 0.5; }
  } else {
    // right: free car, then the ending drive
    let hx = 1.9, hz = 0; if (ending) { hz = pzE(t) + 21; hx = 0.6; }
    hero.position.set(hx, 0, hz); HP = V3(hx, 0, hz);
    hero.userData.wheels.forEach(w => w.rotation.x = -hz / 0.34);
    if (t < tFree + 0.6) { const k = ramp(t, tFree - 0.3, tFree + 0.4); hero.userData.bodyG.position.y = 0.06 * Math.sin(PI * k * 3) * (1 - k); }
  }
  AER.visible = t > tThrows && !(right && t > tFree + 0.3) && !(!right && t > tEdge);
  BALL.position.set(mx, my, mz); BMESH.scale.copy(msc); BALL.visible = msc.y > 0.01;
  const inBall = !right && t >= tEdge + 0.05 && t < tRew0 + 0.5;
  scene.updateMatrixWorld();
  if (inBall) { const R = BR(t); const M = ROLL.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(0, -0.78, -(Math.max(0, R - 1.2)))); M.decompose(hero.position, hero.quaternion, _s); hero.scale.set(1, 1, 1); hero.visible = carVis; }
  else { hero.quaternion.identity(); hero.visible = carVis; }
  // hazard glow (right: through the snow)
  const hz = right && t > tHaz - 0.05 && t < tFree + 0.8; const on = Math.floor((t - tHaz) * 2.6) % 2 === 0 && t > tHaz;
  blink(hero, t, hz, hz); BALLM.emissiveIntensity = hz && on && BALL.visible ? 0.32 : 0;
  HAZ.forEach((s, i) => { const x = i % 2 ? 1 : -1, zz = i < 2 ? -1 : 1; const sc = Math.max(0.3, msc.z / MOUND.z);
    s.position.set(mx + x * 0.9 * Math.max(0.42, msc.x / MOUND.x), 0.8, mz + zz * Math.max(2.3, 2.85 * sc)); s.scale.setScalar(hz && on ? 2.6 : 0.01); s.material.opacity = hz && on ? 1.0 : 0; });
  // roof snowman
  SMR.visible = right && t > tBuilds - 0.05; if (SMR.visible) { const k = back(clamp((t - tBuilds + 0.05) / 0.5)); SMR.scale.setScalar(Math.max(0.01, k)); SMR_ARM.rotation.z = -1.0 + (ending || t > tRoof ? 0.6 * Math.sin(t * 7) : 0); SMR.rotation.y = ending ? 0.25 * Math.sin(t * 1.3) : 0; }
  // wrong ending: head, carrot, hat, scarf
  const wEnd = !right && t > tHead - 0.6 && t < tRew0 + 0.5;
  const top = V3(VC.x, FLOOR + 8.0, VC.z), face = Math.atan2(152 - VC.x, -30 - VC.z);
  SMH.visible = wEnd; if (wEnd) { const u = clamp((t - (tHead - 0.6)) / 0.6); const y = top.y + 2.1 + 14 * (1 - easeIn(u)) + (u >= 1 ? 0.35 * Math.max(0, Math.sin(PI * clamp((t - tHead) / 0.35))) : 0); SMH.position.set(top.x, y, top.z); SMH.rotation.set(0, face, 0); }
  SCARF.visible = wEnd && t > tHead + 0.1; SCARF.position.set(top.x, top.y + 0.1, top.z); SCARF.scale.setScalar(SCARF.visible ? back(clamp((t - tHead - 0.1) / 0.4)) : 0.01);
  CARROT.visible = wEnd && t > tCarrot - 0.1; if (CARROT.visible) { SMH.updateMatrixWorld(); const k = back(clamp((t - tCarrot + 0.1) / 0.35)); const M = SMH.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.05, 2.4 + 1.1 * k)).multiply(new THREE.Matrix4().makeRotationX(PI / 2)); M.decompose(CARROT.position, CARROT.quaternion, _s); CARROT.scale.set(k, k, k); }
  HAT.visible = wEnd && t > tHat - 0.45; if (HAT.visible) { const u = clamp((t - (tHat - 0.45)) / 0.45); HAT.position.set(top.x, SMH.position.y + 2.1 + 10 * (1 - easeIn(u)), top.z); HAT.rotation.set(-0.12, face, 0.1); }
  KIDS.forEach((k, i) => { const cheer = !right && t > tHead - 0.3 && t < tRew0 + 0.5; const j = cheer ? Math.abs(Math.sin(t * 6 + i * 1.3)) : 0;
    k.position.y = FLOOR + 0.35 * j; k.userData.arms.forEach((a, s) => a.rotation.z = cheer ? (s ? 1 : -1) * (2.6 + 0.3 * Math.sin(t * 9 + i)) : (s ? 1 : -1) * 0.15); });
  // ---- snow streams / puffs ----
  scene.updateMatrixWorld();
  const outW = CHG.localToWorld(OUTLET.clone());
  if (blowing && !ending) { const amt = win(t, tThrows - 0.25, tCar + 0.5, 0.2); stream(t, outW, V3(2.4, 1.6, (hash(Math.floor(t * 3)) - 0.5) * 1.2), 3.6, amt, 140, 1.5, 1.7, false, 0.7, 2.1); }
  if (ending) { const tgt = outW.clone().add(V3(16, -9, 2)); stream(t, outW, tgt, 3.5, 1, 80, 2.2, 1.4, false, 0.7, 2.4);
    for (let k = 0; k < 10; k++) { const ph = (t * 2 + k / 10) % 1; puff(PL.localToWorld(V3((hash(k) - 0.5) * 3.2, 0.5, 4.7 + ph * 0.8)).setY(0.4 + ph * 1.6), 1.0 + ph, 0.6 * (1 - ph)); } }
  if (right && !ending && t > tGently - 0.15 && t < tFree + 0.4) { const amt = win(t, tGently - 0.15, tFree + 0.4, 0.2); stream(t, V3(1.9, 1.3 * (1 - 0.6 * shrinkR(t)), 0), outW, 4.5, amt, 110, 1.3, 1.3, false, 1.6, 0.5); }
  if (right && !ending && t > tPuff - 0.25 && t < tBuilds + 0.3) { const u = clamp((t - tPuff + 0.25) / (tBuilds + 0.05 - tPuff + 0.25)); const p = qb(outW, outW.clone().lerp(V3(1.9, 1.8, 0.25), 0.5).add(V3(0, 4, 0)), V3(1.9, 2.0, 0.25), u);
    for (let k = 0; k < 8; k++) puff(p.clone().add(V3((hash(k) - 0.5) * 0.8, (hash(k + 1) - 0.5) * 0.8, (hash(k + 2) - 0.5) * 0.8)), 0.8, 0.95 * (1 - ramp(t, tBuilds, tBuilds + 0.3))); }
  if (!right && t > tFloor && t < tEdge + 0.3) { const amt = ramp(t, tFloor, tFull) * (1 - ramp(t, tEdge, tEdge + 0.3)); for (let k = 0; k < 18; k++) { const ph = (t * 2.4 + k / 18) % 1; puff(V3(mx + (hash(k) - 0.5) * 2, 0.4 + ph * 2.2 - ph * ph * 1.5, mz + 3.0 + ph * 4.5), 0.5 + ph * 1.2, amt * 0.9 * (1 - ph)); } }
  if (!right && t > tStart && t < tBonk + 0.8) { const R = BR(t); for (let k = 0; k < 12; k++) { const ph = (t * 2.5 + k / 12) % 1; puff(V3(mx - R * 0.5 - ph * 3, my - R + 0.4 + ph * 1.8, mz + (hash(k) - 0.5) * R * 1.6), 0.6 + R * 0.4 * ph, 0.7 * (1 - ph)); } }
  { const d = t - tBonk; if (!right && d > -0.05 && d < 0.9) for (let k = 0; k < 24; k++) { const ph = clamp(d * 1.5 - hash(k + 50) * 0.15); const dir = V3(hash(k + 13) - 0.5, hash(k + 15) * 0.5 + 0.1, hash(k + 17) - 0.5).normalize(); puff(V3(mx, FLOOR + 1, mz).addScaledVector(dir, 4 + ph * 4), 1 + ph * 2, 0.85 * (1 - ph)); } }
  { const d = t - tHead; if (!right && d > -0.05 && d < 0.8) for (let k = 0; k < 18; k++) { const ph = clamp(d * 1.6 - hash(k + 80) * 0.15); const dir = V3(hash(k + 23) - 0.5, hash(k + 25) * 0.3, hash(k + 27) - 0.5).normalize(); puff(top.clone().addScaledVector(dir, 2.6 + ph * 2.5), 0.9 + ph * 1.6, 0.8 * (1 - ph)); } }
  { const d = t - tFree; if (right && !ending && d > -0.2 && d < 0.8) for (let k = 0; k < 14; k++) { const ph = clamp((d + 0.2) * 1.4 - hash(k + 90) * 0.1); const dir = V3(hash(k + 33) - 0.5, hash(k + 35) * 0.4 + 0.2, hash(k + 37) - 0.5).normalize(); puff(V3(1.9, 0.9, 0).addScaledVector(dir, 1.6 + ph * 1.5), 0.5 + ph, 0.6 * (1 - ph)); } }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- clearing cover ----
  COVER.visible = ending; if (ending) { const zf = pz - 4.5 * PS; COVER.scale.set(1, 1, Math.max(0.1, zf + 470)); COVER.position.set(0, 0.13, (zf - 470) / 2); }
  // falling snow
  const cpos = cam(t).p;
  for (let i = 0; i < NSN; i++) { const bx = (hash(i * 3) - 0.5) * 46, bz = (hash(i * 3 + 1) - 0.5) * 46, by = hash(i * 3 + 2) * 18; let y = (by - 1.0 * t) % 18; if (y < 0) y += 18;
    snowPos[i * 3] = cpos.x + bx + 0.4 * Math.sin(t * 0.8 + i); snowPos[i * 3 + 1] = cpos.y - 6 + y; snowPos[i * 3 + 2] = cpos.z + bz + 0.4 * Math.cos(t * 0.7 + i * 1.3); }
  snowGeo.attributes.position.needsUpdate = true;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && t > tFloor && t < tSlide) ? 0.04 : (!right && Math.abs(t - tBonk - 0.1) < 0.3) ? 0.15 : (t > tThrows && t < tCar && t < REW_TARGET) ? 0.03 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(V3(HP.x, 1.2, HP.z)), mound: project(V3(mx, 2.6, mz)), drv: project(DHEAD.localToWorld(V3(0, 0.45, 0))), ball: project(BP.clone().add(V3(0, BR(t) + 0.5, 0))), roof: project(hero.localToWorld(V3(0, 2.9, 0.25))), top: project(V3(VC.x, FLOOR + 14, VC.z)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
const ORG = '#ff8a00';
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('MOUNTAIN PASS · WINTER', '#1565c0', tMount - 0.1, S('hook1').end + 0.2, 48); }
  if (!right) {
    P_('SNOW PLOUGH', '#e65100', tPlough - 0.1, tAs - 0.25, 56, iconWarn);
    P_('AS BIG AS A HOUSE', '#e65100', tAs - 0.2, tAnd - 0.25, 52, iconWarn);
    P_('A WALL OF SNOW!', '#e65100', tThrows - 0.1, tWhat - 0.25, 54, iconWarn);
    floatText('FWOOOSH!', W / 2 + 120, 700, t, tThrows - 0.05, tThrows + 1.1, 104, YEL, 0.08);
    P_('DIG OUT & FLOOR IT!', RED, tDig - 0.1, tBad - 0.15, 52);
    floatText('VROOOM!', W / 2 - 100, 760, t, tThrottle - 0.05, tThrottle + 0.9, 100, YEL, -0.08);
    P_('THE WHEELS SPIN', RED, tSpin - 0.15, tSlide - 0.15, 52);
    P_('OFF THE EDGE!', RED, tSlide - 0.1, tStart - 0.05, 58);
    P_('BIGGER...', RED, tBig1 - 0.1, tBig2 - 0.1, 60);
    P_('...AND BIGGER!', RED, tBig2 - 0.05, tGiant - 0.1, 60);
    P_('GIANT SNOWBALL', RED, tGiant - 0.1, tBonk - 0.15, 56);
    floatText('BONK!', W / 2, 720, t, tBonk - 0.03, tBonk + 0.9, 150, YEL, -0.08);
    P_('+ HEAD  + CARROT  + HAT', RED, tHead - 0.1, tNow - 0.15, 46);
    P_('NOW YOU\'RE A SNOWMAN', RED, tNow - 0.1, tRew0 - 0.05, 50);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tEngine - 0.15, 60, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHaz - 0.15, 60, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, S('right2').end + 0.3, 54, iconCheck);
    P_('A BLINKING PILE OF SNOW?', '#e65100', tBlink - 0.15, tOr1 - 0.1, 44);
    floatText('ORANGE.', W / 2 - 170, 690, t, tOr1 - 0.05, tOr1 + 0.75, 96, ORG, -0.1);
    floatText('ORANGE.', W / 2 + 160, 810, t, tOr2 - 0.05, tOr2 + 0.75, 96, ORG, 0.08);
    floatText('ORANGE!', W / 2, 930, t, tOr3 - 0.05, tOr3 + 0.85, 110, ORG, -0.04);
    bubble('?!', screen.drv, tOr3 + 0.1, S('right3').end + 0.3, 70);
    P_('HE STOPS', GREEN, tStopsR - 0.1, tSwitch - 0.15, 60, iconCheck);
    P_('SNOW BLOWER: REVERSE', GREEN, tSwitch - 0.1, tGently - 0.1, 50, iconCheck);
    floatText('SLUUURP!', W / 2, 760, t, tSlurp - 0.05, tSlurp + 1.1, 124, YEL, -0.06);
    P_('FREE!', GREEN, tFree - 0.1, tPuff - 0.2, 64, iconCheck);
    P_('A LITTLE SNOWMAN ON YOUR ROOF', GREEN, tBuilds - 0.1, t6 - 0.1, 42, iconHeart);
    P_('HE CLEARS THE WHOLE PASS', GREEN, tClears - 0.1, tTop + 0.4, 46, iconCheck);
    P_('SNOWMAN CO-PILOT', GREEN, tCo - 0.2, tExam - 0.2, 54, iconHeart);
  }
}
window.dbg = { hero, BALL, PLG, HG, times: { tThrows, tCar, tWhat, REW_TARGET, tStart, tBonk, tRew0, tRew1, t6, tFree } };
console.warn('times', JSON.stringify(window.dbg.times));
start(update, hud);
