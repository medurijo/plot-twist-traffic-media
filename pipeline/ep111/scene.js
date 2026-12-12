// Episode 106: The road to the mountain village ends at a little station: "Cars, please park here". You park on the
// platform – a bell rings, the platform tilts and starts to climb the mountain (car funicular).
// wrong: reverse, get off -> you roll off the back, down the rails like a sledge, faster and faster, into the buffer ->
//        the other wagon comes down: bonk, stuck on its nose -> up and down all day: the new counterweight
// right: handbrake, first gear, engine off, enjoy the view -> halfway the other wagon passes, hikers + a goat wave ->
//        at the top the platform levels out, ding -> the conductor yodels and gives your car an alpine hat with a feather
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, smooth, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, blink, hemi, sun, grassTex,
  project, ring, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass,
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
const tRoad = WT('hook1', 'road'), tEnds = WT('hook1', 'ends'), tStation = WT('hook1', 'station'), tSign = WT('hook1', 'sign'), tCars = WT('hook1', 'cars'), tHere = WT('hook1', 'here');
const tSo = WT('hook2', 'So'), tPark = WT('hook2', 'park'), tThenH = WT('hook2', 'Then'), tBell = WT('hook2', 'bell'), tPlatform = WT('hook2', 'platform'), tTilts = WT('hook2', 'tilts'),
  tStarts = WT('hook2', 'starts'), tClimb = WT('hook2', 'climb'), tStraight = WT('hook2', 'Straight'), tWhat = WT('hook2', 'What');
const tMost = WT('wrong1', 'Most'), tReverse = WT('wrong1', 'reverse');
const tBad = WT('wrong2', 'Bad'), tRoll = WT('wrong2', 'roll'), tBack = WT('wrong2', 'back'), tDown2 = WT('wrong2', 'down'), tSledge = WT('wrong2', 'sledge'), tFaster = WT('wrong2', 'Faster');
const tThen3 = WT('wrong3', 'Then'), tOther3 = WT('wrong3', 'other'), tBonk = WT('wrong3', 'Bonk'), tNow3 = WT('wrong3', 'Now'), tStuck = WT('wrong3', 'stuck'), tUp3 = WT('wrong3', 'Up'), tCounter = WT('wrong3', 'counterweight'), tYoure3 = WT('wrong3', "You're", 1);
const tHand = WT('right2', 'Handbrake'), tFirst = WT('right2', 'First'), tEngine = WT('right2', 'Engine');
const t3 = S('right3').start, tEnjoy = WT('right3', 'enjoy'), tView = WT('right3', 'view'), tEvery = WT('right3', 'every');
const t4 = S('right4').start, tOther4 = WT('right4', 'other'), tPasses = WT('right4', 'passes'), tFull = WT('right4', 'Full'), tThey = WT('right4', 'They'), tGoat = WT('right4', 'goat'), tWaves = WT('right4', 'waves');
const t5 = S('right5').start, tLevels = WT('right5', 'levels'), tDing = WT('right5', 'Ding');
const t6 = S('right6').start, tYodels = WT('right6', 'yodels'), tGives = WT('right6', 'gives'), tHat = WT('right6', 'hat'), tFeather = WT('right6', 'feather');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- track geometry ----------------
const A = 0.55, sA = Math.sin(A), cA = Math.cos(A), tA = Math.tan(A);
const PH = 3.55;                    // pivot height above the rail frame (perpendicular)
const S_BOT = 3.3, S_TOP = 196, S_SUM = S_BOT + S_TOP, S_MID = S_SUM / 2;
const YB = S_BOT * sA + 0.06 + PH * cA + 0.15;   // deck top when level at the bottom = loading platform height
const YP = S_TOP * sA + 0.06 + PH * cA + 0.15;   // deck top at the top = plateau height
const LOOPW = 2.3;
const loopB = s => smooth((s - 55) / 15) * (1 - smooth((s - 120) / 15));
const uOf = (s, side) => side * LOOPW * loopB(s);
const yawOf = (s, side) => -Math.atan((uOf(s + 0.5, side) - uOf(s - 0.5, side)) / cA);
const TP = (s, u = 0, h = 0) => V3(u, s * sA + h, -s * cA);
const NRM = V3(0, cA, sA);

// ---------------- world ----------------
scene.background = new THREE.Color('#8fc3ee');
scene.fog = new THREE.Fog(new THREE.Color('#d8e6f2'), 350, 1900);
hemi.groundColor = new THREE.Color('#9aa36a');
const zf = x => -0.003 * Math.max(0, Math.abs(x) - 14) ** 2;
function HG(x, z) {
  const zz = zf(x) - z; if (zz <= 0) return 0;
  const base = clamp(zz * tA, 0, YP);
  const ax = Math.abs(x);
  const bump = clamp((ax - 10) / 12) * clamp(base / 6) * (3.5 * Math.sin(x * 0.07 + 1.3) * Math.sin(z * 0.05) + 1.5 * Math.sin(x * 0.19) * Math.cos(z * 0.13 + 2));
  const beyond = zz - YP / tA; // metres beyond the plateau edge
  const extra = Math.max(0, beyond - 150) * 0.75 + 0.0045 * Math.max(0, ax - 85) ** 2 * clamp(beyond / 40);
  return base + bump * (beyond > 0 ? clamp(1 - beyond / 8) + clamp((beyond - 150) / 30) : 1) + extra;
}
{ const X0 = -560, X1 = 560, Z0 = -760, Z1 = 0, NX = 280, NZ = 190;
  const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); g.rotateX(-PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = g.attributes.position, col = [];
  for (let i = 0; i < p.count; i++) p.setY(i, HG(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); const nr = g.attributes.normal;
  const gr = new THREE.Color('#7f9d45'), gr2 = new THREE.Color('#a3a954'), rock = new THREE.Color('#8d8780'), snow = new THREE.Color('#f2f5fa'), dry = new THREE.Color('#b59a5a');
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), ny = nr.getY(i);
    const patch = hash((Math.floor(x / 9) * 7919 + Math.floor(z / 9) * 104729) | 0);
    const c = (patch < 0.5 ? gr : patch < 0.8 ? gr2 : dry).clone();
    c.lerp(rock, clamp((0.72 - ny) / 0.2) * 0.8 + clamp((y - 150) / 60) * 0.6);
    c.lerp(snow, clamp((y - 230) / 40));
    col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; scene.add(m); }
// valley floor
const valleyM = L('#93ad58', { map: grassTex });
plane(-1600, 1600, 0, 1600, valleyM, 0, 120);
// lake
{ const lm = STD('#4f90c4', { roughness: 0.15, metalness: 0.1 }); const g = new THREE.CircleGeometry(1, 48); g.rotateX(-PI / 2); const lk = new THREE.Mesh(g, lm); lk.scale.set(120, 1, 90); lk.position.set(-170, 0.06, 170); lk.receiveShadow = true; scene.add(lk); }
// valley road
{ const aT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5d6066'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 2500; i++) { const v = 80 + R() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(R() * w, R() * h, 2, 2); } }, true);
  plane(-3.4, 3.4, 49.5, 900, L('#ffffff', { map: aT, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0.03, 10);
  for (let z = 54; z < 600; z += 7) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), L('#f5f5f5', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); d.rotation.x = -PI / 2; d.position.set(0, 0.04, z); scene.add(d); } }
// distant mountains
{ const R = rng(91); for (let i = 0; i < 30; i++) { const a = R() * PI * 2, d = 800 + R() * 500, x = Math.cos(a) * d, z = Math.sin(a) * d - 250, hgt = 320 + R() * 420, rad = 200 + R() * 190;
    const g = new THREE.ConeGeometry(rad, hgt, 9, 6); const p = g.attributes.position, col = [];
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k) / hgt + 0.5; p.setX(k, p.getX(k) * (1 + 0.12 * Math.sin(k * 1.7))); p.setZ(k, p.getZ(k) * (1 + 0.12 * Math.cos(k * 2.3)));
      const c = new THREE.Color('#7f8ea3').lerp(new THREE.Color('#f4f8fd'), yy > 0.6 - 0.1 * Math.sin(k) ? 1 : 0.1); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false })); m.position.set(x, hgt / 2 - 60, z); scene.add(m); } }

// ---------------- the track ----------------
const concM = L('#b9b4aa');
{ // bed ribbon (covers both branches of the passing loop)
  const pos = [], idx = []; let n = 0;
  for (let s = -1; s <= 201; s += 1) { const ul = Math.min(uOf(s, -1), uOf(s, 1)) - 1.95, ur = Math.max(uOf(s, -1), uOf(s, 1)) + 1.95;
    const a = TP(s, ul, 0.06), b = TP(s, ur, 0.06); pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    if (n > 0) { const i = n * 2; idx.push(i - 2, i, i - 1, i - 1, i, i + 1); } n++; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: '#b5ab98', side: THREE.DoubleSide })); m.receiveShadow = true; scene.add(m); }
{ const sl = [], rl = [], cb = [];
  for (const side of [-1, 1]) for (let s = -0.5; s <= 199.6; s += 0.9) { const sep = Math.abs(uOf(s, 1) - uOf(s, -1)) > 0.2; if (side === 1 && !sep) continue; sl.push([s, side]); }
  const slM = new THREE.InstancedMesh(new THREE.BoxGeometry(2.3, 0.12, 0.26), L('#6d4c33'), sl.length);
  sl.forEach(([s, side], i) => { const p = TP(s, uOf(s, side), 0).addScaledVector(NRM, 0.14); _e.set(A, yawOf(s, side), 0, 'YXZ'); _q.setFromEuler(_e); _m.compose(p, _q, _s.set(1, 1, 1)); slM.setMatrixAt(i, _m); });
  slM.receiveShadow = true; scene.add(slM);
  for (const side of [-1, 1]) for (let s = -0.5; s < 199.5; s += 2) { const sep = Math.abs(uOf(s + 1, 1) - uOf(s + 1, -1)) > 0.05; if (side === 1 && !sep) continue; for (const r of [-0.75, 0.75]) rl.push([s, side, r]); cb.push([s, side]); }
  const rM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.14, 1), STD('#8a8f96', { metalness: 0.7, roughness: 0.35 }), rl.length);
  rl.forEach(([s, side, r], i) => { const a = TP(s, uOf(s, side) + r, 0).addScaledVector(NRM, 0.27), b = TP(s + 2, uOf(s + 2, side) + r, 0).addScaledVector(NRM, 0.27); const d = b.clone().sub(a);
    _q.setFromUnitVectors(V3(0, 0, 1), d.clone().normalize()); _m.compose(a.clone().addScaledVector(d, 0.5), _q, _s.set(1, 1, d.length() + 0.02)); rM.setMatrixAt(i, _m); });
  scene.add(rM);
  const cM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.035, 0.035, 1, 5), STD('#33363b', { metalness: 0.5 }), cb.length);
  cb.forEach(([s, side], i) => { const a = TP(s, uOf(s, side), 0).addScaledVector(NRM, 0.3), b = TP(s + 2, uOf(s + 2, side), 0).addScaledVector(NRM, 0.3); const d = b.clone().sub(a);
    _q.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); _m.compose(a.clone().addScaledVector(d, 0.5), _q, _s.set(1, d.length() + 0.02, 1)); cM.setMatrixAt(i, _m); });
  scene.add(cM);
  // buffer stop at the bottom
  const bf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 0.5), STD('#ffcc00')); bf.position.copy(TP(-0.3, 0, 0).addScaledVector(NRM, 0.7)); bf.rotation.x = A; bf.castShadow = true; scene.add(bf); }

// ---------------- stations ----------------
const stripeT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#ffcc00'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let x = -64; x < w + 64; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 24, 0); c.lineTo(x - 8, h); c.lineTo(x - 32, h); c.fill(); } });
function signTex(lines, bg = '#1b5e20', fg = '#fff', w = 1024, h = 400) { return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28);
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = lines.length; lines.forEach((l, i) => { c.font = `900 ${l[1]}px Inter`; c.fillText(l[0], w / 2, h * (i + 0.5) / n + 6, w - 70); }); }); }
const woodT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9a6a43'; c.fillRect(0, 0, w, h); c.strokeStyle = '#74492a'; c.lineWidth = 4; for (let y = 0; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true);
function chalet(x, y, z, w, d, hgt, roofCol = '#6d3b22', rotY = 0, parent = scene) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; parent.add(g);
  const wm = L('#ffffff', { map: woodT }); const white = L('#f3efe6');
  const lo = new THREE.Mesh(new THREE.BoxGeometry(w, hgt * 0.45, d), white); lo.position.y = hgt * 0.225; g.add(lo);
  const up = new THREE.Mesh(new THREE.BoxGeometry(w, hgt * 0.55, d), wm); up.position.y = hgt * 0.725; g.add(up);
  const shp = new THREE.Shape(); shp.moveTo(-w / 2 - 0.8, 0); shp.lineTo(0, w * 0.32); shp.lineTo(w / 2 + 0.8, 0); shp.lineTo(-w / 2 - 0.8, 0);
  const rg = new THREE.ExtrudeGeometry(shp, { depth: d + 1.4, bevelEnabled: false }); rg.translate(0, 0, -(d + 1.4) / 2); const rf = new THREE.Mesh(rg, L(roofCol)); rf.position.y = hgt; g.add(rf);
  const winT = canvasTex(64, 64, (c, ww, hh) => { c.fillStyle = '#3e2a1c'; c.fillRect(0, 0, ww, hh); c.fillStyle = '#cfe3f0'; c.fillRect(8, 8, 20, 20); c.fillRect(36, 8, 20, 20); c.fillRect(8, 36, 20, 20); c.fillRect(36, 36, 20, 20); });
  for (const s of [-1, 1]) for (const yy of [0.3, 0.72]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), L('#fff', { map: winT })); wn.position.set(s * w * 0.25, hgt * yy, d / 2 + 0.02); g.add(wn);
    const bx = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.25, 0.3), L('#7b4a2a')); bx.position.set(s * w * 0.25, hgt * yy - 0.6, d / 2 + 0.15); g.add(bx);
    for (let k = 0; k < 4; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 5), L(['#e53935', '#ff7043'][k % 2])); f.position.set(s * w * 0.25 - 0.45 + k * 0.3, hgt * yy - 0.42, d / 2 + 0.2); g.add(f); } }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
// bottom: loading platform + ramp
{ const pm = L('#c9c4ba');
  const pl = new THREE.Mesh(new THREE.BoxGeometry(10, YB, 14.4), pm); pl.position.set(0, YB / 2, 3.62 + 7.2); pl.castShadow = pl.receiveShadow = true; scene.add(pl);
  const topT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#6a6d72'; c.fillRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 2000; i++) { const v = 90 + R() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(R() * w, R() * h, 2, 2); } }, true);
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 14.4), L('#fff', { map: topT, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); tp.rotation.x = -PI / 2; tp.position.set(0, YB + 0.01, 10.82); tp.receiveShadow = true; scene.add(tp);
  const ed = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.35), L('#fff', { map: stripeT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); ed.rotation.x = -PI / 2; ed.position.set(0, YB + 0.02, 3.85); scene.add(ed);
  // ramp 18 -> 50
  const rl = Math.hypot(32, YB), ra = Math.atan2(YB, 32);
  const rp = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.4, rl), L('#fff', { map: topT })); rp.position.set(0, YB / 2 - 0.2, 34); rp.rotation.x = ra; rp.receiveShadow = true; scene.add(rp);
  const shp = new THREE.Shape(); shp.moveTo(0, 0); shp.lineTo(32, 0); shp.lineTo(0, YB); shp.lineTo(0, 0);
  for (const s of [-1, 1]) { const g = new THREE.ShapeGeometry(shp); const m = new THREE.Mesh(g, L('#bdb6aa', { side: THREE.DoubleSide })); m.rotation.y = -PI / 2; m.position.set(s * 3.4, 0, 18); scene.add(m); }
  // railings on the ramp + platform sides
  const rm = STD('#8d939b', { metalness: 0.6 });
  for (const s of [-1, 1]) { for (let z = 4.2; z <= 50; z += 2.2) { const y = z < 18 ? YB : YB * (50 - z) / 32; const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 5), rm); p.position.set(s * 3.3, y + 0.5, z); scene.add(p); }
    const a = V3(s * 3.3, YB + 1.0, 4.2), b = V3(s * 3.3, YB + 1.0, 18), c = V3(s * 3.3, 1.0, 50);
    for (const [p, q] of [[a, b], [b, c]]) { const d = q.clone().sub(p); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, d.length(), 6), rm); m.position.copy(p).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); scene.add(m); } }
}
// sign arch: CARS, PLEASE PARK HERE
{ const g = new THREE.Group(); g.position.set(0, YB, 5.2); scene.add(g);
  const pm = STD('#3e4a59', { metalness: 0.5 });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 4.6, 8), pm); p.position.set(s * 3.0, 2.3, 0); p.castShadow = true; g.add(p); }
  const t = signTex([['CARS, PLEASE', 150], ['PARK HERE  ↓', 150]], '#1565c0');
  const b = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.5, 0.12), [pm, pm, pm, pm, STD('#fff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.15 }), pm]); b.position.set(0, 4.2, 0); b.castShadow = true; g.add(b); }
// bottom station hut with the bell
const BELL = new THREE.Group();
{ const g = chalet(-5.2, YB, 12.5, 3.2, 3.6, 3.0, '#8e2b1e', PI / 2);
  const t = signTex([['MOUNTAIN RAILWAY', 120], ['FOR CARS', 120]], '#5d4037', '#ffe082', 1024, 320);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.0), STD('#fff', { map: t })); sg.position.set(0, 2.15, 1.85); g.add(sg);
  // bell frame on the gable
  const fm = L('#5d4037'); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), fm); p.position.set(s * 0.5, 4.5, 1.6); g.add(p); }
  const tb = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.18), fm); tb.position.set(0, 5.05, 1.6); g.add(tb);
  BELL.position.set(0, 4.98, 1.6); g.add(BELL);
  const bl = new THREE.Mesh(new THREE.LatheGeometry([V3(0.02, 0, 0), V3(0.22, -0.05, 0), V3(0.26, -0.3, 0), V3(0.36, -0.52, 0), V3(0.0, -0.52, 0)].map(v => new THREE.Vector2(v.x, v.y)), 16), STD('#d4a537', { metalness: 0.8, roughness: 0.3 })); bl.castShadow = true; BELL.add(bl); }
// top station: slab, hut + bell, sign
const BELL2 = new THREE.Group();
{ const sm = L('#c9c4ba');
  const sl = new THREE.Mesh(new THREE.BoxGeometry(16, 3, 18), sm); sl.position.set(0, YP - 1.5, -169.75 - 9); sl.castShadow = sl.receiveShadow = true; scene.add(sl);
  const ed = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 0.35), L('#fff', { map: stripeT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); ed.rotation.x = -PI / 2; ed.position.set(0, YP + 0.02, -169.95); scene.add(ed);
  const g = chalet(6.3, YP, -176, 3.2, 3.6, 3.0, '#8e2b1e', -PI / 2);
  const t = signTex([['ST. GIPFEL', 150], ['1650 m', 110]], '#5d4037', '#ffe082', 1024, 360);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.1), STD('#fff', { map: t })); sg.position.set(0, 2.15, 1.85); g.add(sg);
  const fm = L('#5d4037'); for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), fm); p.position.set(s * 0.5, 4.5, 1.6); g.add(p); }
  const tb = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.14, 0.18), fm); tb.position.set(0, 5.05, 1.6); g.add(tb);
  BELL2.position.set(0, 4.98, 1.6); g.add(BELL2);
  const bl = new THREE.Mesh(new THREE.LatheGeometry([V3(0.02, 0, 0), V3(0.22, -0.05, 0), V3(0.26, -0.3, 0), V3(0.36, -0.52, 0), V3(0.0, -0.52, 0)].map(v => new THREE.Vector2(v.x, v.y)), 16), STD('#d4a537', { metalness: 0.8, roughness: 0.3 })); BELL2.add(bl);
  // village road
  plane(-3, 3, -260, -187.7, L('#7d7f84'), YP + 0.02, 8); }
// village + church on the plateau
{ const H0 = YP;
  const spots = [[-18, -196, 0.1], [19, -199, -0.15], [-30, -214, 0.2], [28, -218, 0.05], [-14, -232, -0.1], [16, -238, 0.1], [-40, -240, 0.3], [40, -236, -0.2], [-26, -258, 0], [30, -262, 0.15], [4, -275, 0], [-50, -270, 0.2]];
  spots.forEach(([x, z, r], i) => chalet(x, HG(x, z) - 0.2, z, 7 + (i % 3), 6 + (i % 2) * 1.5, 5.5 + (i % 2), ['#6d3b22', '#7b3f2a', '#5d4037'][i % 3], r));
  const cg = new THREE.Group(); cg.position.set(-9, H0, -222); scene.add(cg);
  const wM = L('#f4f1ea');
  const nave = new THREE.Mesh(new THREE.BoxGeometry(9, 8, 16), wM); nave.position.set(0, 4, -4); cg.add(nave);
  const shp = new THREE.Shape(); shp.moveTo(-5.2, 0); shp.lineTo(0, 4.2); shp.lineTo(5.2, 0); shp.lineTo(-5.2, 0);
  const rg = new THREE.ExtrudeGeometry(shp, { depth: 17, bevelEnabled: false }); rg.translate(0, 0, -8.5); const rf = new THREE.Mesh(rg, L('#8e2b1e')); rf.position.set(0, 8, -4); cg.add(rf);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(4.6, 22, 4.6), wM); tw.position.set(0, 11, 5.6); cg.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(3.6, 11, 4), L('#2f7d5b')); sp.rotation.y = PI / 4; sp.position.set(0, 27.5, 5.6); cg.add(sp);
  const cr = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.6, 0.15), STD('#d4a537', { metalness: 0.8 })); cr.position.set(0, 33.7, 5.6); cg.add(cr);
  const cr2 = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.15, 0.15), STD('#d4a537', { metalness: 0.8 })); cr2.position.set(0, 34.0, 5.6); cg.add(cr2);
  const clT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2b3a'; c.beginPath(); c.arc(64, 64, 52, 0, PI * 2); c.fill(); c.strokeStyle = '#d4a537'; c.lineWidth = 6; c.beginPath(); c.moveTo(64, 64); c.lineTo(64, 26); c.moveTo(64, 64); c.lineTo(92, 70); c.stroke(); });
  for (const [x, z, ry] of [[0, 7.92, 0], [2.32, 5.6, PI / 2], [-2.32, 5.6, -PI / 2]]) { const cl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), L('#fff', { map: clT })); cl.position.set(x, 18.5, z); cl.rotation.y = ry; cg.add(cl); }
  cg.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
// valley village (part of the view)
{ const vs = [[28, 70], [40, 86], [26, 104], [52, 112], [36, 128], [-22, 92], [-34, 112], [60, 140], [24, 150], [-20, 140]];
  vs.forEach(([x, z], i) => chalet(x, 0, z, 7 + (i % 3), 6 + (i % 2) * 1.5, 5.5, ['#6d3b22', '#7b3f2a', '#5d4037'][i % 3], (hash(i) - 0.5) * 0.6)); }

// trees: pines + golden larches
{ const R = rng(5150), pts = [];
  const bad = (x, z) => { if (Math.abs(x) < 34 && z < 70 && z > -200) return true; if (z < -175 && z > -300 && Math.abs(x) < 70) return true; if (z > 20 && z < 170 && x > 15 && x < 70) return true;
    if (((x + 170) / 125) ** 2 + ((z - 170) / 95) ** 2 < 1) return true; if (z > 0 && Math.abs(x) < 10) return true; if (z > 0 && z < 160 && x < -15 && x > -45) return true; return false; };
  while (pts.length < 2600) { const x = -480 + R() * 960, z = -560 + R() * 900; if (bad(x, z)) continue; const y = z < 0 ? HG(x, z) : 0; if (y > 175) continue; if (z > 0 && R() < 0.6) continue; pts.push([x, y, z, 0.9 + R() * 0.9, R()]); }
  const cone = new THREE.ConeGeometry(1.9, 3.6, 6), trunk = new THREE.CylinderGeometry(0.22, 0.28, 1.6, 5);
  const tm = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), pts.length * 3);
  const trm = new THREE.InstancedMesh(trunk, L('#5d4037'), pts.length);
  pts.forEach(([x, y, z, s, r], i) => { const larch = r < 0.33; const col = larch ? ['#d9a12e', '#e0b13a', '#c98a24'][(r * 9 | 0) % 3] : ['#2e6b2a', '#357a30', '#28602a'][(r * 3 * 7 | 0) % 3];
    for (let k = 0; k < 3; k++) { _e.set(0, r * 6 + k, 0); _q.setFromEuler(_e); const sc = s * (1 - k * 0.24); _m.compose(_v.set(x, y + (2.2 + k * 1.7) * s, z), _q, _s.set(sc, sc, sc)); tm.setMatrixAt(i * 3 + k, _m); tm.setColorAt(i * 3 + k, _c.set(col)); }
    _m.compose(_v.set(x, y + 0.6 * s, z), _q.identity(), _s.set(s, s, s)); trm.setMatrixAt(i, _m); });
  tm.castShadow = true; tm.receiveShadow = true; scene.add(tm); scene.add(trm); }

// ---------------- people ----------------
const cyl = (r, a, b, mat, parent) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; parent.add(m); return m; };
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function head(hd, { cap = null, beard = false, beanie = null, hat = null }) {
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  const om = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), STD('#4a1010')); om.scale.set(1, 1.2, 0.4); om.position.set(0, -0.12, 0.255); om.visible = false; hd.add(om);
  if (beard) { const bd = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), STD('#8d6e63')); bd.scale.set(1, 0.8, 0.7); bd.position.set(0, -0.19, 0.1); hd.add(bd); const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), STD('#6d4c41')); st.rotation.z = PI / 2; st.position.set(0, -0.06, 0.27); hd.add(st); }
  if (cap) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.2, 16), STD(cap)); c.position.y = 0.2; hd.add(c); const v = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16, 1, false, -PI / 2, PI), STD('#111')); v.position.set(0, 0.12, 0.18); hd.add(v); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.302, 0.302, 0.05, 16), STD('#d4a537', { metalness: 0.6 })); b.position.y = 0.14; hd.add(b); }
  if (beanie) { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, PI * 2, 0, PI / 2), STD(beanie)); bn.position.y = 0.04; hd.add(bn); const pm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), STD('#ffffff')); pm.position.y = 0.36; hd.add(pm); }
  if (hat) { const br = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 18), STD(hat)); br.position.y = 0.16; hd.add(br); const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.27, 0.26, 16), STD(hat)); cr.position.y = 0.3; hd.add(cr); }
  return { mouth, om };
}
function person({ body = '#1e5aa8', legs = '#263238', scale = 1, pack = null, ...hopts }) {
  const g = new THREE.Group(); const arms = [];
  const bm = STD(body);
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.6, 4, 10), bm); b.position.y = 1.15; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.85; g.add(hd); const { mouth, om } = head(hd, hopts);
  for (const s of [-1, 1]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.7, 8), STD(legs)); lg.position.set(s * 0.16, 0.42, 0); g.add(lg);
    const bt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.36), STD('#4e342e')); bt.position.set(s * 0.16, 0.08, 0.06); g.add(bt); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.4, 1.5, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 8), bm); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  if (pack) { const pk = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.7, 0.32), STD(pack)); pk.position.set(0, 1.25, -0.4); g.add(pk); const rl = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.6, 8), STD('#455a64')); rl.rotation.z = PI / 2; rl.position.set(0, 1.68, -0.4); g.add(rl); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth, om }; return g;
}
function goat() {
  const g = new THREE.Group(); const wm = STD('#f1ede2', { roughness: 0.9 }), hm = STD('#7a6f62');
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.75, 4, 10), wm); body.rotation.x = PI / 2; body.position.set(0, 0.85, 0); g.add(body);
  const legs = [];
  for (const [x, z] of [[-0.17, 0.38], [0.17, 0.38], [-0.17, -0.38], [0.17, -0.38]]) { const p = new THREE.Group(); p.position.set(x, 0.75, z); g.add(p); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.72, 6), wm); l.position.y = -0.36; p.add(l); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.08, 6), STD('#3b3027')); hf.position.y = -0.73; p.add(hf); legs.push(p); }
  const nk = new THREE.Group(); nk.position.set(0, 1.0, 0.5); g.add(nk);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.5, 8), wm); neck.position.set(0, 0.18, 0.08); neck.rotation.x = 0.5; nk.add(neck);
  const hd = new THREE.Group(); hd.position.set(0, 0.45, 0.2); nk.add(hd);
  const sk = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), wm); sk.scale.set(0.9, 0.95, 1.2); hd.add(sk);
  const sn = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), wm); sn.scale.set(0.9, 0.8, 1.2); sn.position.set(0, -0.08, 0.2); hd.add(sn);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#d9a3a0')); nose.position.set(0, -0.06, 0.34); hd.add(nose);
  for (const s of [-1, 1]) { const ew = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), STD('#fff8d0')); ew.position.set(s * 0.12, 0.06, 0.13); hd.add(ew); const pu = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.025, 0.02), STD('#111')); pu.position.set(s * 0.14, 0.06, 0.19); pu.rotation.y = s * 0.5; hd.add(pu);
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), wm); ear.scale.set(1.2, 0.35, 0.5); ear.position.set(s * 0.22, 0.04, -0.02); ear.rotation.z = s * -0.4; hd.add(ear);
    const hn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.3, 6), hm); hn.position.set(s * 0.08, 0.24, -0.08); hn.rotation.x = -0.6; hd.add(hn); }
  const bd = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.2, 6), STD('#d8d2c2')); bd.rotation.x = PI; bd.position.set(0, -0.22, 0.2); hd.add(bd);
  const tl = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), wm); tl.position.set(0, 1.1, -0.55); tl.rotation.x = -0.8; g.add(tl);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { legs, hd, nk }; return g;
}

// ---------------- wagons ----------------
const deckT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7c8189'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9aa0a8'; c.lineWidth = 3; for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 8; x < w; x += 16) { c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x + 7, y + 10); c.stroke(); } }, true);
deckT.repeat.set(3, 7);
function makeWagon(col, num) {
  const root = new THREE.Group(); scene.add(root);
  const cm = STD(col, { roughness: 0.45, metalness: 0.2 }), dm = STD('#2b2f35', { metalness: 0.5 }), sm = STD('#8d939b', { metalness: 0.6, roughness: 0.35 });
  const add = (geo, mat, x, y, z, p = root) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  for (const x of [-0.75, 0.75]) for (const z of [-2.1, 2.1]) { const w = add(new THREE.CylinderGeometry(0.35, 0.35, 0.18, 14), dm, x, 0.56, z); w.rotation.z = PI / 2; }
  add(new THREE.BoxGeometry(2.6, 0.8, 5.6), cm, 0, 1.05, 0);
  const bmM = STD('#fff', { map: stripeT });
  for (const z of [-2.95, 2.95]) add(new THREE.BoxGeometry(2.4, 0.6, 0.3), bmM, 0, 1.0, z);
  // pedestal truss to the pivot
  add(new THREE.BoxGeometry(0.6, PH - 1.45, 0.6), sm, 0, 1.45 + (PH - 1.45) / 2, 0);
  for (const s of [-1, 1]) { cyl(0.08, V3(0, 1.45, s * 2.2), V3(0, PH - 0.2, 0), sm, root); cyl(0.08, V3(-0.9, 1.45, s * 2.2), V3(-0.25, PH - 0.2, 0), sm, root); cyl(0.08, V3(0.9, 1.45, s * 2.2), V3(0.25, PH - 0.2, 0), sm, root); }
  // number plate on the chassis sides
  const nT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.arc(64, 64, 58, 0, PI * 2); c.fill(); c.fillStyle = col; c.font = '900 96px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 64, 70); });
  for (const s of [-1, 1]) { const np = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), STD('#fff', { map: nT, transparent: true })); np.position.set(s * 1.31, 1.05, 0); np.rotation.y = s * PI / 2; root.add(np); }
  const PV = new THREE.Group(); PV.position.set(0, PH, 0); root.add(PV);
  const deck = add(new THREE.BoxGeometry(3.6, 0.3, 9), [cm, cm, STD('#fff', { map: deckT }), cm, cm, cm], 0, 0, 0, PV);
  for (const z of [-4.35, 4.35]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.3), L('#fff', { map: stripeT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); e.rotation.x = -PI / 2; e.position.set(0, 0.16, z); PV.add(e); }
  // low side railings
  for (const s of [-1, 1]) { for (let z = -4.2; z <= 4.21; z += 1.4) add(new THREE.CylinderGeometry(0.035, 0.035, 0.7, 5), sm, s * 1.72, 0.5, z, PV);
    const r = add(new THREE.CylinderGeometry(0.04, 0.04, 8.4, 6), sm, s * 1.72, 0.85, 0, PV); r.rotation.x = PI / 2; }
  // rams (updated per frame)
  const rams = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 8), STD('#c0c5cc', { metalness: 0.8, roughness: 0.25 })); m.castShadow = true; root.add(m); return m; });
  return { root, PV, rams };
}
const W1 = makeWagon('#d32f2f', 1), W2 = makeWagon('#1f6fd1', 2);
// control box + conductor on W1
{ const bx = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.1, 0.45), STD('#455a64')); bx.position.set(-1.25, 0.7, -4.15); bx.castShadow = true; W1.PV.add(bx);
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD(['#e53935', '#43a047', '#fdd835'][k])); b.position.set(-1.4 + k * 0.15, 1.27, -4.0); W1.PV.add(b); } }
function uprightSlot(W, x, z) { const g = new THREE.Group(); g.position.set(x, 0.15, z); W.PV.add(g); const y = new THREE.Group(); g.add(y); return { g, y }; }
const COND = person({ body: '#1d3b6b', legs: '#1d2733', cap: '#1d3b6b', beard: true });
const CS = uprightSlot(W1, -1.25, -3.55); CS.y.add(COND);
// hikers + goat on W2
const HIK = [];
[['#e64a19', '#5d4037', '#ef6c00', -0.9, -2.6], ['#00897b', '#37474f', '#fbc02d', 0.6, -1.4], ['#7b1fa2', '#263238', '#d32f2f', -0.9, 0.0], ['#fbc02d', '#3e2723', '#1976d2', 0.6, 1.3]].forEach(([b, l, bn, x, z], i) => {
  const p = person({ body: b, legs: l, pack: ['#2e7d32', '#c62828', '#1565c0', '#6d4c41'][i], beanie: i % 2 ? null : bn, hat: i % 2 ? '#3e5a2b' : null, scale: 0.95 });
  const sl = uprightSlot(W2, x, z); sl.y.add(p); sl.y.rotation.y = -PI / 2; HIK.push({ p, sl }); });
const GOAT = goat(); const GS = uprightSlot(W2, -0.95, 2.9); GS.y.add(GOAT); GS.y.rotation.y = -PI / 2;

// ---------------- alpine hat ----------------
const HAT = new THREE.Group(); scene.add(HAT);
{ const fm = STD('#3d6b35', { roughness: 0.95 });
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 24), fm); HAT.add(br);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 0.42, 20), fm); cr.position.y = 0.23; HAT.add(cr);
  const dent = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 8, 0, PI * 2, 0, PI / 2), fm); dent.scale.set(1, 0.35, 0.8); dent.position.y = 0.43; HAT.add(dent);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.405, 0.405, 0.09, 20), STD('#c62828')); bd.position.y = 0.08; HAT.add(bd);
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.quadraticCurveTo(0.16, 0.35, 0.05, 0.85); fs.quadraticCurveTo(-0.08, 0.4, 0, 0);
  const fT = canvasTex(64, 128, (c, w, h) => { const g = c.createLinearGradient(0, h, 0, 0); g.addColorStop(0, '#5d4037'); g.addColorStop(0.35, '#f5f5f5'); g.addColorStop(1, '#9e9e9e'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const fg = new THREE.ShapeGeometry(fs); { const p = fg.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push(p.getX(i) * 3 + 0.5, p.getY(i) / 0.85); fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }
  const fe = new THREE.Mesh(fg, STD('#fff', { map: fT, side: THREE.DoubleSide })); fe.position.set(0.32, 0.1, 0.12); fe.rotation.set(0, PI / 2, -0.35); fe.scale.setScalar(1.15); HAT.add(fe);
  const fe2 = fe.clone(); fe2.position.set(0.3, 0.1, -0.05); fe2.rotation.set(0, PI / 2 + 0.25, -0.5); fe2.scale.setScalar(0.8); HAT.add(fe2);
  HAT.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- hero ----------------
const hero = makeCar('#f4f1ea');
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const POOL = Array.from({ length: 110 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }
const SPK = Array.from({ length: 30 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffb340', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; scene.add(s); return s; });
const revM = new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const x of [-0.55, 0.55]) { const s = new THREE.Sprite(revM); s.scale.setScalar(0.55); s.position.set(x, 0.75, 2.3); hero.add(s); }

// ---------------- motion ----------------
// hook / wrong: wagon 1 position (accelerate from tStarts to V)
const V = 4.5, TACC = 1.6;
function s1H(t) { const d = t - tStarts; if (d <= 0) return S_BOT; if (d < TACC) return S_BOT + V * d * d / (2 * TACC); return S_BOT + V * (d - TACC / 2); }
const T_C3 = S('wrong3').start - 0.1;
const S_CB = 2.35;              // car centre at the buffer
const S_BONK = S_CB + 5.4;      // wagon 2 position when its lower bumper meets the car's nose
const s2W3 = mono([[T_C3, S_BONK + 13], [tBonk, S_BONK], [tBonk + 0.25, S_BONK + 0.25], [tUp3 - 0.1, S_BONK + 0.25], [tUp3 + 0.4, S_BONK + 22], [WT('wrong3', 'down', 0) + 0.2, S_BONK + 2], [WT('wrong3', 'up', 1) + 0.15, S_BONK + 2], [WT('wrong3', 'down', 1) + 0.1, S_BONK + 24], [tYoure3 + 0.1, S_BONK + 8], [tCounter, S_BONK + 9], [tRew0, S_BONK + 18]]);
// right: continue from REW, then cut to the passing loop, then to the top
const T_R4 = t4 - 0.1, T_R5 = t5 - 0.1;
const T_PASS = tThey - 0.15, VR4 = 3.6;
const s1Rtop = mono([[T_R5, S_TOP - 7.5], [tLevels - 0.35, S_TOP - 0.25], [tLevels - 0.1, S_TOP]]);
function s1(t) {
  if (!isRight(t)) { if (t >= T_C3) return S_SUM - s2W3(t); return s1H(t); }
  if (t < T_R4) return s1H(REW + (t - tRew1));
  if (t < T_R5) return S_MID + VR4 * (t - T_PASS);
  return s1Rtop(t);
}
function tilt(t) {
  if (!isRight(t)) return ramp(t, tTilts - 0.4, tTilts + 0.45);
  return 1 - ramp(t, tLevels - 0.15, tLevels + 0.55);
}
const _ro = new THREE.Vector3(), _rq = new THREE.Quaternion();
function setWagon(W, s, side, tl) {
  W.root.position.copy(TP(s, uOf(s, side), 0.06)); W.root.rotation.set(A, yawOf(s, side), 0, 'YXZ');
  W.PV.rotation.x = -(1 - tl) * A; W.root.updateMatrixWorld(true);
  W.rams.forEach((r, i) => { const z = i ? 2.0 : -2.0; const a = V3(0, 1.45, z); const b = W.PV.position.clone().add(V3(0, -0.15, z * 1.5).applyEuler(W.PV.rotation));
    const d = b.clone().sub(a); r.position.copy(a).addScaledVector(d, 0.5); r.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); r.scale.set(1, d.length(), 1); });
}
// hero arrival
const arrZ = mono([[0, 56], [3.6, 31], [5.9, 11], [7.0, 1.6], [tPark + 0.2, -0.0]]);
const ZC0 = 0.5;
const arrY = z => z >= 50 ? 0 : z >= 18 ? YB * (50 - z) / 32 : YB;
// wrong: reverse along the deck, tip off the back, slide down the rails
const zcW = mono([[tReverse - 0.05, ZC0], [tBad, 1.6], [tRoll + 0.05, 3.15]]);
const T_EDGE = tRoll + 0.05, T_LAND = tBack + 0.25, T_BOT = tFaster + 1.15;
const _tmpW = { root: new THREE.Group(), PV: new THREE.Group(), rams: [] }; _tmpW.root.add(_tmpW.PV); _tmpW.PV.position.set(0, PH, 0);
function deckPoint(s, side, tl, local) { setWagon(_tmpW, s, side, tl); return _tmpW.PV.localToWorld(local.clone()); }
const P_EDGE = deckPoint(s1(T_EDGE), -1, 1, V3(0, 0.15, 3.15));
const S_LAND = s1(T_LAND) - 6.4;
const P_LAND = TP(S_LAND, 0, 0).addScaledVector(NRM, 0.33);
function slideS(t) { const u = clamp((t - T_LAND) / (T_BOT - T_LAND)); if (t < T_BOT) return S_LAND - (S_LAND - S_CB) * Math.pow(u, 1.9);
  const d = t - T_BOT; return S_CB + 0.45 * Math.exp(-d * 5) * Math.sin(d * 14); }

// ---------------- camera ----------------
let CARW = V3(), S1 = S_BOT, S2 = S_TOP;
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const HC = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const W1C = (off, look, fov = 40) => () => [W1.root.localToWorld(V3(...off)), W1.root.localToWorld(V3(...look)), fov];
const W2C = (off, look, fov = 40) => () => [W2.root.localToWorld(V3(...off)), W2.root.localToWorld(V3(...look)), fov];
const SC = (ds, u, h, lds, lu, lh, fov = 44) => () => [TP(CS_ + ds, u, h), TP(CS_ + lds, lu, lh), fov];
let CS_ = 0; // car s on the track (wrong slide)
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, Ac([5, 6, 80], [0, 24, -80], 52)],
  [tSign - 0.15, Ac([4.5, 6, 75], [0, 24, -80], 52)],
  ...cut(tSign - 0.1, Ac([5.8, 7.0, 30], [0.8, 7.4, 4.5], 40)),
  [tSo - 0.15, Ac([5.4, 7.0, 27], [0.6, 7.0, 3.5], 40)],
  ...cut(tSo - 0.1, Ac([13, 10, 12], [0, 5.9, -0.8], 44)),
  [tPlatform - 0.15, Ac([12.5, 9.8, 11], [0, 5.9, -0.8], 44)],
  ...cut(tPlatform - 0.1, Ac([17, 6.8, -2.0], [0, 5.6, -1.8], 42)),
  [tStarts - 0.15, Ac([16.5, 6.8, -2.2], [0, 5.8, -2.2], 42)],
  ...cut(tStarts - 0.1, () => [V3(15, 11, 5), TP(S1 + 1, 0, 4.5), 40]),
  [tStraight - 0.15, () => [V3(15, 12, 4), TP(S1 + 1, 0, 5.5), 44]],
  ...cut(tStraight - 0.1, HC([62, 14, 4], [0, 0.6, -1.5], 25)),
  [tWhat - 0.15, HC([62, 15, 3], [0, 0.6, -1.5], 25)],
  ...cut(tWhat - 0.1, W1C([7.5, 7.0, 8.5], [0, 4.6, 0.3], 42)),
  [S('hook2').end + 0.6, W1C([7.2, 7.0, 8.0], [0, 4.6, 0.3], 42)],
  // wrong
  ...cut(S('wrong1').start - 0.1, W1C([6.5, 7.6, -8.5], [0, 4.6, 0.4], 42)),
  [tReverse - 0.2, W1C([6.3, 7.5, -8.2], [0, 4.6, 0.4], 42)],
  ...cut(tReverse - 0.15, W1C([10.5, 6.0, 2.0], [0, 4.4, 2.0], 46)),
  [tRoll - 0.4, W1C([10.3, 6.0, 2.4], [0, 4.4, 2.4], 46)],
  ...cut(tRoll - 0.35, W1C([4.0, 2.8, 17.5], [0, 3.2, 4.0], 50)),
  [T_LAND + 0.2, W1C([4.0, 2.8, 17.5], [0, 2.6, 6.0], 50)],
  ...cut(T_LAND + 0.25, () => [TP(CS_ - 13, 3.8, 5.0), TP(CS_ + 1, 0, 1.4), 46]),
  [tFaster - 0.15, () => [TP(CS_ - 13, 3.8, 5.0), TP(CS_ + 1, 0, 1.4), 46]],
  ...cut(tFaster - 0.1, Ac([13, 6.5, -1.5], [0, 4.5, -8.0], 48)),
  [T_C3 - 0.05, Ac([12.6, 6.3, -1.8], [0, 2.6, -5.0], 48)],
  ...cut(T_C3, Ac([9, 9, 9], [0, 4.5, -8], 54)),
  [tBonk - 0.1, Ac([8.8, 8.8, 8.6], [0, 4.2, -7.5], 54)],
  ...cut(tNow3 - 0.1, Ac([6.5, 5.2, 1.0], [0, 2.8, -3.6], 42)),
  [tUp3 - 0.15, Ac([6.3, 5.2, 0.8], [0, 2.8, -3.6], 42)],
  ...cut(tUp3 - 0.1, Ac([20, 15, 8], [0, 8, -12], 54)),
  [tYoure3 - 0.15, Ac([20, 15, 7.5], [0, 8, -12], 54)],
  ...cut(tYoure3 - 0.1, W2C([9.5, 5.5, 14], [0, 2.8, 3.5], 44)),
  [tRew0, W2C([9.2, 5.6, 13.5], [0, 2.8, 3.5], 44)],
  // right
  ...cut(tRew1, W1C([6.5, 7.6, -8.5], [0, 4.6, 0.4], 42)),
  [tHand - 0.15, W1C([6.3, 7.5, -8.2], [0, 4.6, 0.4], 42)],
  ...cut(tHand - 0.1, W1C([3.6, 6.4, -3.8], [0, 4.7, 0.2], 40)),
  [S('right2').end + 0.3, W1C([3.4, 6.3, -3.5], [0, 4.7, 0.2], 40)],
  ...cut(t3 - 0.05, W1C([2.4, 8.6, -9.5], [-8, 3.0, 30], 46)),
  [tView - 0.2, W1C([2.6, 9.6, -10.5], [-9, 3.0, 32], 46)],
  [T_R4 - 0.05, W1C([3.0, 12.5, -13], [-10, 3.0, 36], 48)],
  ...cut(T_R4, () => [TP(S_MID + 15, 9.5, 7.5), TP(S_MID - 1, 0, 3.0), 46]),
  [tThey - 0.15, () => [TP(S_MID + 14, 9.2, 7.5), TP(S_MID, 0, 3.0), 46]],
  ...cut(tThey - 0.1, W1C([-3.2, 9.0, -8.0], [3.2, 4.6, 0.8], 44)),
  [tGoat - 0.35, W1C([-3.0, 9.0, -7.6], [3.2, 4.6, 0.8], 44)],
  ...cut(tGoat - 0.3, W2C([-6.2, 6.6, 1.0], [-0.95, 4.4, 2.9], 38)),
  [T_R5 - 0.05, W2C([-6.0, 6.6, 1.3], [-0.95, 4.4, 2.9], 38)],
  ...cut(T_R5, () => [V3(-15, YP + 5, -157), W1.PV.localToWorld(V3(0, 1.0, -0.5)), 44]),
  [tDing + 0.5, () => [V3(-14.5, YP + 5, -157.5), W1.PV.localToWorld(V3(0, 1.0, -0.5)), 44]],
  ...cut(t6 - 0.05, Ac([-8.0, YP + 2.4, -168.4], [-1.25, YP + 1.8, -168.9], 34)),
  [tGives - 0.2, Ac([-7.8, YP + 2.4, -168.6], [-1.25, YP + 1.8, -168.9], 34)],
  ...cut(tGives - 0.15, Ac([-6.8, YP + 3.4, -172.5], [-0.2, YP + 1.2, -164.8], 40)),
  [tFeather - 0.25, Ac([-6.5, YP + 3.4, -172.2], [-0.2, YP + 1.2, -164.8], 40)],
  ...cut(tFeather - 0.2, Ac([-3.4, YP + 3.3, -168.6], [0, YP + 1.9, -164.6], 34)),
  [tExam - 0.15, Ac([-3.3, YP + 3.3, -168.4], [0, YP + 1.9, -164.6], 34)],
  ...cut(tExam - 0.1, Ac([2.6, YP + 3.8, -156.0], [-1.2, YP + 1.6, -185], 40)),
  [TOTAL, Ac([2.2, YP + 3.6, -157.5], [-1.2, YP + 1.8, -185], 40)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {};
function update(t) {
  const right = isRight(t); poolI = 0;
  S1 = s1(t); S2 = S_SUM - S1; const tl = tilt(t);
  setWagon(W1, S1, -1, tl); setWagon(W2, S2, 1, tl);
  // ---- hero ----
  let P = null, onDeck = false, wheelSpin = null;
  if (!right && t < tPark + 0.2) { const z = arrZ(t); const y = arrY(z); const pitch = z < 50 && z > 18 ? Math.atan2(YB, 32) * clamp((50 - z) / 1.2) * clamp((z - 18) / 1.2) : 0; P = { x: 0, y, z, h: 0, pitch }; }
  else if (right && t >= tPark + 0.2) onDeck = true;
  else if (!right) {
    if (t < T_EDGE) onDeck = true;
    else if (t < T_LAND) { const u = clamp((t - T_EDGE) / (T_LAND - T_EDGE)); const p = P_EDGE.clone().lerp(P_LAND, easeIn(u)); p.y += 0.6 * Math.sin(PI * u) * (1 - u);
      P = { x: p.x, y: p.y, z: p.z, h: 0, pitch: A + 0.55 * Math.sin(PI * Math.min(1, u * 1.15)) }; wheelSpin = 0; }
    else if (t < tBonk) { CS_ = slideS(t); const p = TP(CS_, 0, 0).addScaledVector(NRM, 0.33); P = { x: p.x, y: p.y, z: p.z, h: 0, pitch: A }; wheelSpin = (S_LAND - CS_) / 0.34; }
    else { CS_ = S2 - 5.4; const k = clamp((t - tBonk) / 0.25); const p = TP(CS_, 0, 0).addScaledVector(NRM, 0.33 + 0.35 * k); const wob = 0.05 * Math.sin(t * 9) * k;
      P = { x: p.x, y: p.y, z: p.z, h: 0, pitch: A - 0.08 * k, roll: wob }; wheelSpin = (S_LAND - S_CB) / 0.34 + (t - tBonk) * 6; }
  }
  if (onDeck) { const zc = !right ? zcW(t) : ZC0; const p = W1.PV.localToWorld(V3(0, 0.15, zc)); P = { x: p.x, y: p.y, z: p.z, h: yawOf(S1, -1), pitch: tl * A }; wheelSpin = (zc - ZC0) / 0.34; }
  placeCar(hero, P);
  if (wheelSpin !== null) { hero.userData.bodyG.rotation.set(0, 0, 0); hero.userData.bodyG.position.y = 0; hero.userData.wheels.forEach(w => w.rotation.x = wheelSpin); hero.userData.prev = null; }
  if (!right && t > tBonk && t < tBonk + 0.3) hero.userData.bodyG.scale.set(1, 1, 1 - 0.08 * Math.sin(PI * (t - tBonk) / 0.3)); else hero.userData.bodyG.scale.set(1, 1, 1);
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  blink(hero, t, false, false);
  revM.opacity = !right && t > tReverse - 0.1 && t < T_LAND ? 0.9 : 0;
  // ---- exhaust ----
  const engineOn = right ? t < tEngine + 0.1 : t < tRew0;
  if (engineOn && (right || t < T_EDGE)) for (let k = 0; k < 5; k++) { const ph = (t * 1.3 + k / 5) % 1; puff(hero.localToWorld(V3(0.5, 0.3 + ph * 0.5, 2.4 + ph * 1.2)), 0.25 + ph * 0.6, 0.35 * (1 - ph), '#cfcfcf'); }
  // ---- slide sparks + dust ----
  SPK.forEach(s => s.visible = false);
  if (!right && t > T_LAND && t < T_BOT + 0.3) { const sp = clamp((t - T_LAND) / 1.5); for (let k = 0; k < SPK.length; k++) { const ph = (t * 3 + k / SPK.length) % 1; const s = SPK[k]; s.visible = true; const side = k % 2 ? 1 : -1;
      s.position.copy(hero.localToWorld(V3(side * 0.75 + (hash(k) - 0.5) * 0.3, 0.1 + ph * 0.6 * hash(k + 3), 2.2 + ph * (1.5 + 2.5 * sp)))); s.scale.setScalar(0.12 + 0.18 * (1 - ph)); s.material.opacity = (0.4 + 0.6 * sp) * (1 - ph); }
    for (let k = 0; k < 8; k++) { const ph = (t * 2.2 + k / 8) % 1; puff(hero.localToWorld(V3((k % 2 ? 1 : -1) * 0.9, 0.2 + ph * 0.8, 2.0 + ph * 3)), 0.6 + ph * 1.4, 0.5 * (1 - ph) * clamp((t - T_LAND) / 0.6), '#d9cbb0'); } }
  if (!right && Math.abs(t - T_BOT) < 0.9 && t > T_BOT - 0.05) for (let k = 0; k < 10; k++) { const ph = clamp((t - T_BOT) * 1.4 - hash(k) * 0.15); const a = hash(k + 9) * PI * 2; puff(TP(S_CB - 2.3, Math.cos(a) * (1 + ph * 2), 0.5 + ph * 1.5), 0.8 + ph * 1.8, 0.7 * (1 - ph), '#e3d8c2'); }
  if (!right && t > tBonk - 0.05 && t < tBonk + 0.8) for (let k = 0; k < 10; k++) { const ph = clamp((t - tBonk) * 1.6 - hash(k) * 0.12); const a = hash(k + 19) * PI * 2; puff(hero.localToWorld(V3(Math.cos(a) * (1 + ph * 1.5), 0.8 + Math.sin(a) * (0.6 + ph), -2.4 - ph * 0.5)), 0.5 + ph * 1.3, 0.75 * (1 - ph), '#ffffff'); }
  // ---- bells ----
  BELL.rotation.z = !right ? 0.55 * Math.sin((t - tBell) * 13) * win(t, tBell - 0.1, tBell + 1.2, 0.1) : 0;
  BELL2.rotation.z = right ? 0.55 * Math.sin((t - tDing) * 13) * win(t, tDing - 0.1, tDing + 1.3, 0.1) : 0;
  // ---- people stand upright on the tilted decks ----
  for (const sl of [CS, GS, ...HIK.map(h => h.sl)]) sl.g.rotation.x = -tl * A;
  // conductor
  { const U = COND.userData, Ar = U.arms; let ry = 0, x = -1.25, z = -3.55;
    U.om.visible = false; U.mouth.visible = true;
    Ar[0].rotation.set(0, 0, -0.15); Ar[1].rotation.set(0, 0, 0.15);
    if (!right && t > tReverse && t < T_LAND + 0.8) { const w = Math.sin(t * 14); Ar[0].rotation.set(0, 0, -(2.5 + 0.35 * w)); Ar[1].rotation.set(0, 0, 2.5 - 0.35 * w); U.om.visible = true; U.mouth.visible = false; }
    if (right && t > t3 && t < t5) { Ar[1].rotation.set(-0.3, 0, 0.6); }
    if (right && t >= t6 - 0.1) { const yo = t < tGives - 0.1; ry = yo ? -PI / 2 + 0.2 : PI / 2 - 0.15;
      if (yo && t > tYodels - 0.35) { Ar[0].rotation.set(-2.35, 0, -0.55); Ar[1].rotation.set(-2.35, 0, 0.55); U.om.visible = true; U.mouth.visible = false; U.om.scale.set(1, 1.2 + 0.4 * Math.abs(Math.sin(t * 9)), 0.4); }
      const u = ease(clamp((t - tGives + 0.1) / 0.5)); x = lerp(-1.25, -1.35, u); z = lerp(-3.55, -2.2, u);
      if (!yo) { const lift = clamp((t - tGives) / 0.3) * (1 - clamp((t - tHat - 0.4) / 0.4)); Ar[1].rotation.set(-1.2 * lift - 0.2, 0, 0.3); Ar[0].rotation.set(-1.0 * lift, 0, -0.2); }
      if (t > tFeather + 0.3) { Ar[0].rotation.set(0, 0, -(2.6 + 0.3 * Math.sin(t * 8))); } }
    CS.g.position.set(x, 0.15, z); CS.y.rotation.y = ry; }
  // hikers + goat
  HIK.forEach(({ p }, i) => { const Ar = p.userData.arms; Ar[0].rotation.set(0, 0, -0.15); Ar[1].rotation.set(0, 0, 0.15); p.userData.om.visible = false; p.userData.mouth.visible = true;
    if (right && t > tThey - 0.15 && t < t5) { const w = Math.sin(t * 9 + i * 1.3); Ar[i % 2].rotation.set(0, 0, (i % 2 ? 1 : -1) * (2.55 + 0.35 * w)); }
    if (!right && t > tBonk - 0.1 && t < tRew0) { Ar[0].rotation.set(0, 0, -2.4); Ar[1].rotation.set(0, 0, 2.4); p.userData.om.visible = true; p.userData.mouth.visible = false; } });
  { const G = GOAT.userData; G.legs.forEach(l => l.rotation.set(0, 0, 0)); G.nk.rotation.x = 0; G.hd.rotation.set(0, 0, 0);
    if (right && t > tGoat - 0.2 && t < t5) { const w = Math.sin(t * 10); G.legs[0].rotation.set(-2.0, 0, -0.5 + 0.35 * w); G.hd.rotation.z = 0.15 * Math.sin(t * 5); }
    if (!right && t > tBonk && t < tRew0) G.hd.rotation.x = -0.3; }
  // ---- alpine hat ----
  HAT.visible = right && t > tGives - 0.05;
  if (HAT.visible) { const roof = hero.localToWorld(V3(0, 1.64, 0.2)); const hand = COND.localToWorld(V3(-0.4, 1.95, 0.35)); const v = clamp((t - tHat + 0.45) / 0.75);
    if (v <= 0) { HAT.position.copy(hand); HAT.quaternion.identity(); HAT.scale.setScalar(0.7); }
    else { const p = hand.clone().lerp(roof, ease(v)); p.y += 1.4 * Math.sin(PI * v); HAT.position.copy(p); HAT.quaternion.copy(hero.quaternion).premultiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), 0.4 + 2 * PI * (1 - ease(v)))); HAT.scale.setScalar(lerp(0.7, 1.0, v) * (v >= 1 ? 1 + 0.12 * Math.sin(PI * clamp((t - tHat - 0.3) / 0.3)) : 1)); } }
  // ---- camera ----
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 4500; camera.updateProjectionMatrix();
  const shake = (!right && Math.abs(t - tBonk) < 0.3) ? 0.09 : (!right && Math.abs(t - T_BOT) < 0.25) ? 0.05 : (!right && Math.abs(t - T_LAND) < 0.25) ? 0.06 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 1.0, 0))), cond: project(COND.localToWorld(V3(0, 2.4, 0))), hik: project(HIK[1].p.localToWorld(V3(0, 2.4, 0))), goat: project(GOAT.localToWorld(V3(0, 1.8, 0.5))), w2: project(W2.PV.localToWorld(V3(0, 2.5, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 540, H - 860);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < tSign) ring(CARW.clone(), 60, t, tRoad, tSign - 0.2);
  if (t < S('hook2').start) { P_('END OF THE ROAD', '#5d4037', tEnds - 0.1, tSign - 0.15, 54); P_('CARS, PLEASE PARK HERE', '#1565c0', tCars - 0.1, S('hook1').end + 0.3, 48); }
  if (!right) {
    floatText('DING DING!', W / 2 + 120, 700, t, tBell - 0.05, tPlatform - 0.1, 100, YEL, 0.08);
    P_('THE PLATFORM TILTS', RED, tPlatform - 0.1, tStarts - 0.15, 52, iconWarn);
    P_('CAR PARK: FUNICULAR', '#e65100', tStarts - 0.1, tStraight - 0.15, 52);
    P_('STRAIGHT UP!', RED, tStraight - 0.1, S('hook2').end + 0.4, 60);
    P_('REVERSE, GET OFF!', RED, tMost + 0.3, tBad - 0.15, 54);
    bubble('NOOO!', screen.cond, tReverse + 0.2, tRoll - 0.2, 54);
    P_('YOU ROLL OFF THE BACK', RED, tRoll - 0.1, tDown2 - 0.15, 50);
    P_('DOWN THE RAILS, LIKE A SLEDGE', RED, tDown2 - 0.1, tFaster - 0.15, 42);
    P_('FASTER AND FASTER', RED, tFaster - 0.1, S('wrong2').end + 0.3, 54);
    P_('THE OTHER WAGON', '#1565c0', tThen3 - 0.1, tBonk - 0.1, 56, iconWarn);
    floatText('BONK!', W / 2, 760, t, tBonk - 0.05, tNow3 + 0.2, 150, YEL, -0.08);
    P_('STUCK ON ITS NOSE', RED, tNow3 - 0.05, tUp3 - 0.15, 56);
    P_('UP AND DOWN. ALL DAY.', RED, tUp3 - 0.1, tYoure3 - 0.15, 54);
    P_("YOU'RE THE NEW COUNTERWEIGHT", '#111111', tYoure3 - 0.1, tRew0 - 0.05, 40);
  } else {
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tFirst - 0.15, 58, iconCheck);
    P_('FIRST GEAR', GREEN, tFirst - 0.1, tEngine - 0.15, 58, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, t3 - 0.1, 58, iconCheck);
    P_('ENJOY THE RIDE', GREEN, tEnjoy - 0.1, tView - 0.4, 58, iconHeart);
    P_('BETTER WITH EVERY METRE', GREEN, tView - 0.3, T_R4, 46, iconHeart);
    P_('THE OTHER WAGON PASSES', '#1565c0', tOther4 - 0.1, tThey - 0.15, 46);
    bubble('HELLO!', screen.hik, tThey - 0.05, tGoat - 0.35, 56);
    bubble('MEEEH!', screen.goat, tGoat - 0.1, T_R5 - 0.05, 56);
    P_('THE PLATFORM LEVELS OUT', GREEN, tLevels - 0.25, tDing - 0.1, 46, iconCheck);
    floatText('DING!', W / 2, 760, t, tDing - 0.05, t6 - 0.1, 140, YEL, -0.08);
    bubble('YODEL-AY-HEE-HOO!', screen.cond, tYodels - 0.3, tGives - 0.15, 44);
    P_('A LITTLE ALPINE HAT', GREEN, tHat - 0.3, tFeather - 0.15, 54, iconHeart);
    P_('WITH A FEATHER', GREEN, tFeather - 0.1, tExam - 0.2, 58, iconCheck);
  }
}
window.dbg = { hero, W1, W2, S_LAND, P_LAND, YB, YP };
start(update, hud);
