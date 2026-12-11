// Episode 104: a short cut along the canal – the road goes straight through the lock. The gates close behind you,
// the water starts to rise, and your car starts to float.
// wrong: get out of here, full throttle -> wheels spin like a propeller, zoom round the lock, bonk bonk bonk: bumper boats
//        -> the lock keeper is not amused: fishes you out with a giant net and hangs you on the washing line to dry
// right: handbrake, engine off, windows up tight -> float up nice and slowly like a rubber duck in the bath -> the boy on
//        the narrowboat waves, you wave back with your wipers (little gloves) -> at the top the gate opens, float out, roll up
//        the slipway, back on the road -> the keeper waves his flag and tosses a rubber duck onto your roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, grassMat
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
const mono3 = keys => { const fx = mono(keys.map(k => [k[0], k[1]])), fz = mono(keys.map(k => [k[0], k[2]])), fh = mono(keys.map(k => [k[0], k[3]])); return t => ({ x: fx(t), z: fz(t), h: fh(t) }); };

// ---------------- timing ----------------
const tShort = WT('hook1', 'short'), tCanal = WT('hook1', 'canal'), tRoad = WT('hook1', 'road'), tLock = WT('hook1', 'lock');
const tThen = WT('hook2', 'Then'), tGates = WT('hook2', 'gates'), tBehind = WT('hook2', 'behind'), tWater = WT('hook2', 'water'), tRise = WT('hook2', 'rise'),
  tCar = WT('hook2', 'car'), tFloat = WT('hook2', 'float'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tWheels = WT('wrong2', 'wheels'), tSpin = WT('wrong2', 'spin'), tLike = WT('wrong2', 'like'), tProp = WT('wrong2', 'propeller'),
  tYou = WT('wrong2', 'You', 1), tZoom = WT('wrong2', 'zoom'), tRound = WT('wrong2', 'round'), tLock2 = WT('wrong2', 'lock'),
  tB1 = WT('wrong2', 'Bonk', 0), tB2 = WT('wrong2', 'Bonk', 1), tB3 = WT('wrong2', 'Bonk', 2), tBumper = WT('wrong2', 'Bumper');
const t3w = S('wrong3').start, tKeeperW = WT('wrong3', 'keeper'), tAmused = WT('wrong3', 'amused'), tFishes = WT('wrong3', 'fishes'), tNet = WT('wrong3', 'net'),
  tHangs = WT('wrong3', 'hangs'), tWashing = WT('wrong3', 'washing'), tDry = WT('wrong3', 'dry');
const tHand = WT('right2', 'Handbrake'), tEngine = WT('right2', 'Engine'), tWindows = WT('right2', 'Windows');
const t3 = S('right3').start, tFloats = WT('right3', 'floats'), tNice = WT('right3', 'nice'), tLike3 = WT('right3', 'Like'), tDuck3 = WT('right3', 'duck');
const t4 = S('right4').start, tBoy = WT('right4', 'boy'), tWaves4 = WT('right4', 'waves'), tYou4 = WT('right4', 'You', 1), tWipers = WT('right4', 'wipers');
const t5 = S('right5').start, tTop = WT('right5', 'top'), tGate5 = WT('right5', 'gate'), tOpens = WT('right5', 'opens'), tFloat5 = WT('right5', 'float'),
  tRoll = WT('right5', 'roll'), tSlip = WT('right5', 'slipway'), tBack = WT('right5', 'Back'), tRoad5 = WT('right5', 'road');
const t6 = S('right6').start, tFlag = WT('right6', 'flag'), tGives = WT('right6', 'gives'), tDuck6 = WT('right6', 'duck'), tRoof = WT('right6', 'roof');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world ----------------
const UPG = 4.6, LOWG = 0.3, UPW = 4.0, ROADY = 0.3, CHX = 5, ZU = -14, ZL = 14, MIT = 1.6, ZSTEP = 18;
const SLIP_Z0 = -28.5, SLIP_Z1 = -23.5, SLIP_X1 = -11.5, SLIP_Y0 = 3.0;
const zUg = x => ZU - MIT * (1 - Math.min(1, Math.abs(x) / CHX)), zLg = x => ZL - MIT * (1 - Math.min(1, Math.abs(x) / CHX));
scene.fog.near = 220; scene.fog.far = 950;
hemi.groundColor.set('#7d9a7a');
const grassL = L('#8fcf55', { map: grassMat.map });
// upper banks (y=UPG)
plane(-400, -CHX - 0.6, -400, SLIP_Z0, grassL, UPG, 18); plane(-400, SLIP_X1, SLIP_Z0, SLIP_Z1, grassL, UPG, 18); plane(-400, -CHX - 0.6, SLIP_Z1, ZSTEP, grassL, UPG, 18);
plane(CHX + 0.6, 400, -400, ZSTEP, grassL, UPG, 18);
// lower land (y=LOWG)
plane(-400, -CHX, ZSTEP, 400, grassL, LOWG, 18); plane(CHX, 400, ZSTEP, 400, grassL, LOWG, 18);
const stoneT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9b9183'; c.fillRect(0, 0, w, h); const R = rng(3); c.strokeStyle = '#7d7468'; c.lineWidth = 3;
  for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } }
  for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '60,55,50' : '200,195,185'},${0.08 + R() * 0.1})`; c.fillRect(R() * w, R() * h, 4 + R() * 10, 3 + R() * 6); } }, true);
function stoneBox(x0, x1, y0, y1, z0, z1, rep = 3) { const t = stoneT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.max(x1 - x0, z1 - z0) / rep, (y1 - y0) / rep);
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), L('#ffffff', { map: t })); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); m.receiveShadow = true; m.castShadow = false; scene.add(m); return m; }
const copeM = L('#d9d2c4');
function cope(x0, x1, z0, z1) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.16, z1 - z0), copeM); m.position.set((x0 + x1) / 2, UPG + 0.08, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); }
// chamber + upper canal walls
stoneBox(CHX, CHX + 0.6, -2, UPG, -400, ZSTEP, 3); cope(CHX - 0.05, CHX + 0.75, -400, ZSTEP);
stoneBox(-CHX - 0.6, -CHX, -2, UPG, SLIP_Z1, ZSTEP, 3); cope(-CHX - 0.75, -CHX + 0.05, SLIP_Z1, ZSTEP);
stoneBox(-CHX - 0.6, -CHX, -2, UPG, -400, SLIP_Z0, 3); cope(-CHX - 0.75, -CHX + 0.05, -400, SLIP_Z0);
// slipway side walls + ramp
stoneBox(SLIP_X1, -CHX, -2, UPG, SLIP_Z0 - 0.5, SLIP_Z0, 2); stoneBox(SLIP_X1, -CHX, -2, UPG, SLIP_Z1, SLIP_Z1 + 0.5, 2);
cope(SLIP_X1, -CHX + 0.05, SLIP_Z0 - 0.6, SLIP_Z0); cope(SLIP_X1, -CHX + 0.05, SLIP_Z1, SLIP_Z1 + 0.6);
const slipH = x => x >= -CHX ? SLIP_Y0 : x <= SLIP_X1 ? UPG : SLIP_Y0 + (UPG - SLIP_Y0) * (-CHX - x) / (-CHX - SLIP_X1);
{ const len = Math.hypot(-CHX - SLIP_X1, UPG - SLIP_Y0); const g = new THREE.BoxGeometry(len + 0.6, 0.5, SLIP_Z1 - SLIP_Z0);
  const cT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#b5ab98'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8f8676'; c.lineWidth = 4; for (let x = 0; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } }, true);
  cT.repeat.set(3, 1); const m = new THREE.Mesh(g, L('#ffffff', { map: cT })); m.rotation.z = -Math.atan2(UPG - SLIP_Y0, -CHX - SLIP_X1);
  m.position.set((SLIP_X1 - CHX) / 2, (UPG + SLIP_Y0) / 2 - 0.25, (SLIP_Z0 + SLIP_Z1) / 2); m.receiveShadow = true; scene.add(m);
  stoneBox(-CHX - 0.6, -CHX, -2, SLIP_Y0 - 0.3, SLIP_Z0, SLIP_Z1, 2); }
// retaining step between the upper bank and the lower land
stoneBox(-400, -CHX - 0.6, LOWG - 0.1, UPG, ZSTEP, ZSTEP + 0.6, 3); stoneBox(CHX + 0.6, 400, LOWG - 0.1, UPG, ZSTEP, ZSTEP + 0.6, 3);
stoneBox(CHX, CHX + 0.6, -2, UPG, ZSTEP, ZSTEP + 0.6, 2); stoneBox(-CHX - 0.6, -CHX, -2, UPG, ZSTEP, ZSTEP + 0.6, 2);
// floors
plane(-CHX, -0.8, ZU - 2, 400, L('#2c3d3a'), -1.5, 6);
plane(-CHX, CHX, -400, ZU - MIT, L('#2c3d3a'), 1.0, 6);
stoneBox(-CHX, CHX, -1.6, 1.0, ZU - MIT - 0.3, ZU + 0.2, 2); // upper sill
// the road: on the lower land and along the chamber floor
{ const rb = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.9, 400 - ZU), L('#6b6f73')); rb.position.set(2.1, ROADY - 0.95, (400 + ZU) / 2); rb.receiveShadow = true; scene.add(rb);
  plane(-0.8, 5, ZU + 0.2, 400, asphaltMat, ROADY + 0.01, 7);
  for (let z = ZU + 2; z < 400; z += 6) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), markMat); ln.rotation.x = -PI / 2; ln.position.set(0.5, ROADY + 0.03, z); scene.add(ln); }
  const ed = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 400 - ZU), markMat); ed.rotation.x = -PI / 2; ed.position.set(4.6, ROADY + 0.03, (400 + ZU) / 2); scene.add(ed); }
// upper road (after the slipway)
plane(-17, SLIP_X1, -400, SLIP_Z1, asphaltMat, UPG + 0.02, 7);
for (let z = -400; z < SLIP_Z1 - 3; z += 6) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), markMat); ln.rotation.x = -PI / 2; ln.position.set(-14.25, UPG + 0.04, z); scene.add(ln); }

// ---------------- water ----------------
const waterT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(7); for (let i = 0; i < 240; i++) { c.fillStyle = `rgba(190,225,240,${0.3 + R() * 0.5})`; c.fillRect(R() * w, R() * h, 8 + R() * 26, 2); } }, true);
waterT.repeat.set(3, 3);
const waterM = new THREE.MeshStandardMaterial({ color: '#3d9fcf', map: waterT, roughness: 0.25, metalness: 0.08, envMapIntensity: 0.6 });
function remapGrid(nx, nz, x0, x1, zf0, zf1) { const g = new THREE.PlaneGeometry(1, 1, nx, nz); g.rotateX(-PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) + 0.5, v = p.getZ(i) + 0.5; const x = lerp(x0, x1, u); const z = lerp(zf0(x), zf1(x), v); p.setXYZ(i, x, 0, z); uv.setXY(i, x / 9, z / 9); }
  g.computeVertexNormals(); return g; }
const CHG = remapGrid(24, 64, -CHX, CHX, zUg, zLg); const CHW = new THREE.Mesh(CHG, waterM); CHW.receiveShadow = true; scene.add(CHW);
const CH0 = CHG.attributes.position.array.slice();
const UPWM = new THREE.Mesh(remapGrid(30, 40, -14, CHX, () => -400, x => (x > -CHX ? zUg(x) : -14)), waterM); UPWM.position.y = UPW; UPWM.receiveShadow = true; scene.add(UPWM);
const LOWM = new THREE.Mesh(remapGrid(8, 40, -CHX, -0.8, zLg, () => 400), waterM); LOWM.position.y = 0.15; scene.add(LOWM);

// trees + hills
{ const R = rng(104); const pines = [], round = [];
  const ok = (x, z) => !(x > -24 && x < 26 && z > -70 && z < 40) && Math.abs(x - 2) > 9 && !(x > -20 && x < -6);
  for (let i = 0; i < 1500; i++) { const x = (R() - 0.5) * 700, z = (R() - 0.5) * 700; if (!ok(x, z)) continue; const y = z < ZSTEP ? UPG : LOWG; (R() < 0.55 ? pines : round).push([x, z, 0.9 + R() * 0.9, y]); }
  instanced(new THREE.ConeGeometry(2.0, 6, 7), L('#2f6e34', { flatShading: true }), pines.map(([x, z, s, y]) => [x, y + 3.4 * s, z, 0, s, s, s]));
  instanced(new THREE.CylinderGeometry(0.2, 0.28, 1.6, 6), L('#5d3f25'), pines.map(([x, z, s, y]) => [x, y + 0.6 * s, z, 0, s, s, s]), false);
  instanced(new THREE.IcosahedronGeometry(2.6, 1), L('#4f9a3a', { flatShading: true }), round.map(([x, z, s, y]) => [x, y + 3.0 * s, z, s * 2, s, s * 1.1, s]));
  const hillM = L('#5c8f4a', { flatShading: true }); const RH = rng(5);
  for (let i = 0; i < 18; i++) { const a = RH() * PI * 2; const r = 420 + RH() * 160; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), hillM);
    h.scale.set(110 + RH() * 80, 50 + RH() * 60, 90 + RH() * 50); h.position.set(Math.cos(a) * r, -10, Math.sin(a) * r); scene.add(h); }
  // a few close bushes/flowers along the banks
  const bush = []; for (let i = 0; i < 40; i++) { const side = i % 2 ? 1 : -1; const z = -60 + R() * 74; const x = side * (8 + R() * 4); if (side < 0 && z > SLIP_Z0 - 3 && z < SLIP_Z1 + 3) continue; if (side > 0 && z > -10 && z < 8) continue; bush.push([x, UPG + 0.5, z, R() * 3, 1 + R() * 0.5, 0.7, 1 + R() * 0.5]); }
  instanced(new THREE.IcosahedronGeometry(1, 1), L('#3f8f3a', { flatShading: true }), bush); }

// ---------------- gates ----------------
const woodM = STD('#4a3626', { roughness: 0.85 }), whiteM = STD('#f3f3f0', { roughness: 0.6 }), blackM = STD('#1e1e1e', { roughness: 0.6 });
const LEAF = CHX / Math.cos(Math.atan2(MIT, CHX)) + 0.05, A_CLOSED = Math.atan2(MIT, CHX);
function makeGate(zh, s, top) { // s=+1 right hinge (x=+CHX), leaf along local -x; s=-1 left hinge, leaf along local +x
  const piv = new THREE.Group(); piv.position.set(s * CHX, 0, zh); scene.add(piv);
  const hgt = top - (-1.6); const leaf = new THREE.Mesh(new THREE.BoxGeometry(LEAF, hgt, 0.4), woodM); leaf.position.set(-s * LEAF / 2, (top - 1.6) / 2, 0); leaf.castShadow = true; leaf.receiveShadow = true; piv.add(leaf);
  for (const y of [top - 0.15]) { const r = new THREE.Mesh(new THREE.BoxGeometry(LEAF, 0.3, 0.5), whiteM); r.position.set(-s * LEAF / 2, y, 0); piv.add(r); }
  for (let k = 1; k < 4; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.12, hgt - 0.3, 0.46), STD('#3a2a1d')); st.position.set(-s * LEAF * k / 4, (top - 1.6) / 2, 0); piv.add(st); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.42, 0.42), whiteM); beam.position.set(s * 2.4, UPG + 0.5, 0); beam.castShadow = true; piv.add(beam);
  const tip = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.44, 0.44), blackM); tip.position.set(s * 4.6, UPG + 0.5, 0); piv.add(tip);
  return piv; }
const LGATES = [makeGate(ZL, 1, UPG - 0.1), makeGate(ZL, -1, UPG - 0.1)];
const UGATES = [makeGate(ZU, 1, UPG + 0.1), makeGate(ZU, -1, UPG + 0.1)];
const setGate = (g, s, k) => { g.rotation.y = -s * lerp(PI / 2, A_CLOSED, k); }; // k=1 closed, 0 open (leaf along the wall, pointing -z)

// ---------------- props: bollards, ladders, cottage, washing line ----------------
{ for (const [x, z] of [[6.3, -8], [6.3, 10], [-6.3, -6], [-6.3, 10], [6.3, -30]]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.7, 12), blackM); b.position.set(x, UPG + 0.35, z); b.castShadow = true; scene.add(b); }
  for (const [s, z] of [[1, 6], [-1, -9]]) for (let y = -0.5; y < UPG; y += 0.45) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.7), blackM); r.position.set(s * (CHX - 0.06), y, z); scene.add(r); } }
const COT = new THREE.Group(); scene.add(COT); COT.position.set(17, UPG, -22);
{ const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = true; m.receiveShadow = true; COT.add(m); return m; };
  add(new THREE.BoxGeometry(6, 3.4, 8), STD('#f6efe0', { roughness: 0.9 }), 0, 1.7, 0);
  const rf = add(new THREE.CylinderGeometry(0.01, 4.6, 2.6, 4, 1), STD('#b5452f', { roughness: 0.8 }), 0, 4.7, 0, PI / 4); rf.scale.set(0.95, 1, 1.25);
  add(new THREE.BoxGeometry(0.8, 2.2, 0.8), STD('#a1887f'), 1.6, 5.2, 2);
  add(new THREE.BoxGeometry(0.08, 1.9, 1.0), STD('#1f6f8b'), -3.02, 0.95, 1.5);
  for (const z of [-2.2, -0.2, 3.2]) { add(new THREE.BoxGeometry(0.06, 0.9, 0.9), STD('#9ad0ea', { roughness: 0.1 }), -3.02, 2.1, z); add(new THREE.BoxGeometry(0.3, 0.25, 1.0), STD('#c62828'), -3.12, 1.55, z); }
  const sT = canvasTex(512, 110, (c, w, h) => { c.fillStyle = '#1f6f8b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 58px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOCK KEEPER', w / 2, h / 2 + 3, w - 30); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.7), STD('#fff', { map: sT })); sg.position.set(-3.06, 3.0, 1.5); sg.rotation.y = -PI / 2; COT.add(sg); }
// washing line on the keeper's lawn
const LINE_X = 12.5, LINE_Y = UPG + 6.0, LINE_Z0 = -9, LINE_Z1 = 7, HANG_Z = -2;
{ for (const z of [LINE_Z0, LINE_Z1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 6.3, 8), STD('#8d6e4f')); p.position.set(LINE_X, UPG + 3.1, z); p.castShadow = true; scene.add(p);
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 1.2), STD('#8d6e4f')); c.position.set(LINE_X, LINE_Y + 0.1, z); scene.add(c); }
  const pts = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pts.push(V3(LINE_X, LINE_Y - 0.25 * Math.sin(PI * u), lerp(LINE_Z0, LINE_Z1, u))); }
  const ln = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 5), STD('#eeeeee')); scene.add(ln);
  const cloth = (w, h, z, draw) => { const t = canvasTex(256, 256, draw); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), STD('#fff', { map: t, side: THREE.DoubleSide, roughness: 0.9, alphaTest: 0.5, transparent: false }));
    m.position.set(LINE_X, LINE_Y - 0.2 - h / 2, z); m.rotation.y = PI / 2; m.castShadow = true; m.userData.noAO = true; scene.add(m); return m; };
  cloth(1.6, 2.0, -6.6, (c, w, h) => { c.fillStyle = '#1565c0'; c.beginPath(); c.moveTo(40, 0); c.lineTo(216, 0); c.lineTo(256, 70); c.lineTo(210, 90); c.lineTo(205, 256); c.lineTo(51, 256); c.lineTo(46, 90); c.lineTo(0, 70); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (let i = 0; i < 4; i++) c.fillRect(124, 40 + i * 50, 8, 8); });
  cloth(0.9, 1.6, 2.6, (c, w, h) => { for (let y = 0; y < 256; y += 32) { c.fillStyle = (y / 32) % 2 ? '#e53935' : '#fff'; c.fillRect(60, y, 110, 32); } c.fillStyle = '#e53935'; c.beginPath(); c.ellipse(140, 220, 100, 36, 0, 0, PI * 2); c.fill(); });
  cloth(1.4, 1.8, 4.9, (c, w, h) => { c.fillStyle = '#fafafa'; c.fillRect(30, 0, 196, 110); c.fillRect(30, 100, 80, 156); c.fillRect(146, 100, 80, 156); c.fillStyle = '#e57373'; for (let i = 0; i < 12; i++) c.fillRect(40 + (i * 37) % 170, 10 + (i * 53) % 230, 14, 14); }); }

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person({ body = '#1e5aa8', hat = null, stache = false, scale = 1, hair = null }) {
  const g = new THREE.Group(); const arms = [];
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 10), STD(body)); b.position.y = 0.85; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.62; g.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const brows = []; for (const s of [-1, 1]) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), STD('#4e342e')); br.position.set(s * 0.1, 0.14, 0.26); hd.add(br); brows.push(br); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  if (stache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 4, 8), STD('#8d8d8d')); m.rotation.z = PI / 2; m.position.set(0, -0.055, 0.27); hd.add(m); }
  if (hair) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, PI * 2, 0, PI / 2), STD(hair)); hm.position.y = 0.03; hm.rotation.x = -0.25; hd.add(hm); }
  if (hat === 'cap') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.14, 16), STD('#1f3f6b')); c.position.y = 0.2; hd.add(c); const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), STD('#111')); br.position.set(0, 0.15, 0.28); hd.add(br); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.38, 1.25, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), b.material); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth, brows }; scene.add(g); return g;
}
const KEEP = person({ body: '#2e7d32', hat: 'cap', stache: true, scale: 1.15 });
// flag in the keeper's right hand (right branch)
const FLAG = new THREE.Group(); KEEP.userData.arms[1].add(FLAG); FLAG.position.set(0, -0.64, 0);
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), STD('#6d4c41')); st.position.y = 0.55; FLAG.add(st);
  const fT = canvasTex(128, 96, (c, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#fff' : '#e53935'; c.fillRect(x * 32, y * 24, 32, 24); } });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.5), STD('#fff', { map: fT, side: THREE.DoubleSide })); f.position.set(0.38, 1.0, 0); FLAG.add(f); FLAG.userData.cloth = f; }
// the net on a pole
const NET = new THREE.Group(); scene.add(NET);
const netT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#2f5d3a'; c.lineWidth = 7; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true);
netT.repeat.set(4, 2);
const NR = 2.7;
const HOOP = new THREE.Mesh(new THREE.TorusGeometry(NR, 0.09, 8, 40), STD('#ffb300')); HOOP.rotation.x = PI / 2; NET.add(HOOP);
const BAG = new THREE.Mesh(new THREE.CylinderGeometry(NR, 0.8, 2.8, 24, 1, true), STD('#fff', { map: netT, alphaTest: 0.4, side: THREE.DoubleSide })); BAG.position.y = -1.4; BAG.userData.noAO = true; NET.add(BAG);
const POLE = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), STD('#8d6e4f')); POLE.geometry.translate(0, 0.5, 0); scene.add(POLE); POLE.castShadow = true;
// narrowboat
const BOAT = new THREE.Group(); scene.add(BOAT); const BOAT_X = -2.95, BOAT_Z = 2;
{ const sh = new THREE.Shape(); sh.moveTo(-1.1, -6.3); sh.lineTo(1.1, -6.3); sh.lineTo(1.1, 4.4); sh.quadraticCurveTo(1.0, 5.9, 0, 6.6); sh.quadraticCurveTo(-1.0, 5.9, -1.1, 4.4); sh.closePath();
  const hullG = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: false }); hullG.rotateX(-PI / 2); hullG.translate(0, -0.7, 0);
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; BOAT.add(m); return m; };
  add(hullG, STD('#1b5e20', { roughness: 0.5 }), 0, 0, 0);
  const band = new THREE.ExtrudeGeometry(sh, { depth: 0.22, bevelEnabled: false }); band.rotateX(-PI / 2); band.scale(1.02, 1, 1.01); add(band, STD('#c62828'), 0, 0.33, 0);
  add(new THREE.BoxGeometry(1.9, 1.15, 8.2), STD('#2e7d32', { roughness: 0.5 }), 0, 1.07, 0.4);
  add(new THREE.BoxGeometry(2.0, 0.1, 8.4), STD('#ffca28'), 0, 1.68, 0.4);
  for (let z = -2.6; z <= 3.6; z += 1.55) for (const s of [-1, 1]) { const pw = add(new THREE.CircleGeometry(0.22, 16), STD('#bfe3f2', { roughness: 0.1, emissive: '#223', emissiveIntensity: 0.2 }), s * 0.96, 1.15, z); pw.rotation.y = s * PI / 2; }
  const nT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#2e7d32'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffca28'; c.font = 'italic 900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LOCK NESS', w / 2, h / 2 + 4, w - 30); });
  const nm = add(new THREE.PlaneGeometry(2.6, 0.62), STD('#fff', { map: nT }), 0.97, 0.72, 2.6); nm.rotation.y = PI / 2; nm.position.y = 0.36; nm.scale.y = 0.8;
  add(new THREE.CylinderGeometry(0.1, 0.12, 0.7, 8), STD('#222'), 0.4, 2.0, -2.5);
  for (const [z, c] of [[-1.2, '#e91e63'], [0.4, '#ffeb3b'], [2.0, '#ab47bc']]) { add(new THREE.CylinderGeometry(0.2, 0.16, 0.3, 10), STD('#c0703f'), -0.4, 1.88, z); add(new THREE.SphereGeometry(0.24, 10, 8), STD(c), -0.4, 2.12, z); }
  const til = add(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), STD('#8d6e4f'), 0, 1.0, 5.6); til.rotation.x = 1.2; }
const BOY = person({ body: '#ff7043', hair: '#5d4037', scale: 0.6 }); BOAT.add(BOY); BOY.position.set(0.15, 0.5, -4.4); BOY.rotation.y = PI / 2;
const SKIP = person({ body: '#5c6bc0', hat: 'cap', scale: 0.95 }); BOAT.add(SKIP); SKIP.position.set(0, 0.5, 5.0); SKIP.rotation.y = PI;
BOAT.traverse(o => { if (o.isMesh) o.castShadow = true; });

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const BG = hero.userData.bodyG;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
// wipers with little white gloves
const WN = V3(0, 0.645, -0.764).normalize(), WU = V3(0, 0.764, 0.645).normalize();
const wQ = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1, 0, 0), WU, WN));
const gloveM = STD('#fafafa', { roughness: 0.7 }), cuffM = STD('#ffb300');
const WIPERS = [-0.62, 0.08].map(x => { const base = new THREE.Group(); base.position.set(x, 1.0, -1.13).addScaledVector(WN, 0.09); base.quaternion.copy(wQ); BG.add(base);
  const arm = new THREE.Group(); base.add(arm);
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.035, 0.03), STD('#2b2b2b')); a.position.x = 0.33; arm.add(a);
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.02, 0.05), STD('#111')); blade.position.set(0.36, -0.02, -0.01); arm.add(blade);
  const glove = new THREE.Group(); glove.position.set(0.66, 0, 0.1); arm.add(glove);
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.26, 0.1), gloveM); palm.position.y = 0.04; glove.add(palm);
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.12), cuffM); cuff.position.y = -0.12; glove.add(cuff);
  for (let f = 0; f < 4; f++) { const fi = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.1, 4, 6), gloveM); fi.position.set(-0.075 + f * 0.05, 0.22, 0); glove.add(fi); }
  const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.08, 4, 6), gloveM); th.position.set(-0.13, 0.05, 0); th.rotation.z = 0.8; glove.add(th);
  glove.rotation.z = -PI / 2; glove.visible = false; base.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { arm, glove }; });
// giant clothes pegs (hanging on the line)
const PEGS = [];
for (const x of [-0.55, 0.55]) { const g = new THREE.Group(); hero.add(g); g.position.set(x, 0.75, 2.28);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 0.13), STD('#d7b48a', { roughness: 0.8 })); p.position.set(0, 0.35, s * 0.1); p.rotation.x = s * 0.08; g.add(p); }
  const sp = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), STD('#9e9e9e', { metalness: 0.7 })); sp.rotation.y = PI / 2; sp.position.y = 0.32; g.add(sp);
  g.visible = false; PEGS.push(g); }
// rubber duck (gift)
const DUCK = new THREE.Group(); scene.add(DUCK);
{ const yel = STD('#ffd600', { roughness: 0.35 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), yel); b.scale.set(0.85, 0.7, 1.15); b.position.y = 0.28; DUCK.add(b);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 10), yel); tail.rotation.x = -2.2; tail.position.set(0, 0.48, 0.45); DUCK.add(tail);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), yel); h.position.set(0, 0.74, -0.24); DUCK.add(h);
  const bk = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), STD('#ff6d00')); bk.scale.set(1.1, 0.45, 1.3); bk.position.set(0, 0.68, -0.5); DUCK.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD('#ffffff')); e.position.set(s * 0.12, 0.83, -0.42); DUCK.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), eyeM); p.position.set(s * 0.13, 0.84, -0.47); DUCK.add(p); }
  DUCK.traverse(o => o.isMesh && (o.castShadow = true)); DUCK.scale.setScalar(1.25); }
// puffs
const POOL = Array.from({ length: 150 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }
const PUDDLE = new THREE.Mesh(new THREE.CircleGeometry(1, 28), STD('#5aa9d6', { roughness: 0.1, transparent: true, opacity: 0.8, polygonOffset: true, polygonOffsetFactor: -2 })); PUDDLE.rotation.x = -PI / 2; PUDDLE.position.set(LINE_X, UPG + 0.02, HANG_Z - 0.6); PUDDLE.userData.noAO = true; scene.add(PUDDLE);

// ---------------- motion ----------------
const CAR_X = 2.2, CAR_Z = -1;
const LwH = t => 0.15 + 0.3 * Math.max(0, (t - (tWater - 0.25))) * ramp(t, tWater - 0.25, tWater + 0.5);
const LW_REW = LwH(REW);
const LwW = t => LW_REW + 0.045 * (t - REW);
const LwR = mono([[tRew1, LW_REW], [tFloats, LW_REW + 0.12], [S('right3').end, 2.6], [S('right4').end, 3.55], [tTop + 0.2, UPW], [TOTAL, UPW]]);
function Lw(t) { if (t < REW + 0.001) return LwH(t); return isRight(t) ? LwR(t) : LwW(t); }
const floatY = lw => Math.max(ROADY, lw - 0.55);
const heroZH = mono([[0, 72], [tLock, 13], [tGates - 0.1, 2.0], [tGates + 0.55, CAR_Z], [REW, CAR_Z]]);
const PW = mono3([[REW, CAR_X, CAR_Z, 0], [tFull, CAR_X, CAR_Z, 0], [tSpin, CAR_X, CAR_Z - 0.4, 0], [tLike, CAR_X, CAR_Z - 2.2, 0], [tYou, 2.3, -8.2, 0.05],
  [tZoom, 2.5, -9.8, 0.55], [tRound, 1.6, -11.2, PI / 2], [tLock2 + 0.05, 0.4, -10.0, PI * 0.9], [tLock2 + 0.4, 0.4, -6.5, PI],
  [tB1, -0.5, -3.2, PI - 0.35], [tB1 + 0.26, 1.4, -1.0, PI + 0.45], [tB2, 3.5, 1.6, PI + 0.55], [tB2 + 0.25, 2.6, 4.6, PI - 0.15],
  [tB3, 2.2, 10.5, PI], [tB3 + 0.3, 2.2, 8.2, PI + 0.7], [tBumper + 0.8, 2.3, 4.6, PI + 2.7], [t3w + 0.2, 2.4, 3.4, PI + 3.7], [t3w + 1.4, 2.4, 3.0, PI + 4.0], [tRew0, 2.4, 3.0, PI + 4.0]]);
const BONKS = [tB1, tB2, tB3];
// net: hoop centre keys (wrong3)
const tScoop = tNet - 0.55, tSwing = tNet + 0.6;
const NETK = [[REW, 6.4, 11.5, -2], [tFishes - 0.25, 6.4, 11.5, -2], [tScoop - 0.25, 2.6, 5.6, 2.6], [tScoop, 2.4, 3.3, 3.0], [tScoop + 0.45, 2.6, 6.2, 2.4], [tSwing, 4.5, 10.8, 1.0], [tHangs - 0.05, LINE_X, 12.4, HANG_Z], [tHangs + 0.12, LINE_X, 13.2, HANG_Z], [tHangs + 0.6, 7.5, 12.5, -2], [tRew0, 6.4, 11.5, -2]];
const NX = mono(NETK.map(k => [k[0], k[1]])), NY = mono(NETK.map(k => [k[0], k[2]])), NZ = mono(NETK.map(k => [k[0], k[3]]));
// right: float out + up the slipway
const PR = mono3([[tRew1, CAR_X, CAR_Z, 0], [tFloat5 - 0.2, CAR_X, CAR_Z, 0], [tFloat5 + 0.5, 1.7, -10.5, 0], [tRoll - 0.1, 0.4, -19.5, 0.45],
  [tSlip, -2.6, -25.6, PI / 2 * 0.95], [tSlip + 0.45, -6.8, -26.0, PI / 2], [tBack - 0.05, -10.6, -26.0, PI / 2], [tRoad5, -13.6, -28.6, 0.35], [t6 + 0.3, -14.1, -31.0, 0.0], [TOTAL, -14.1, -31.5, 0]]);
const KEEP_R = V3(-9.4, UPG, -24.2);

// ---------------- camera ----------------
let CARW = V3(0, 1, 0), LWNOW = 0;
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const AL = (p, l, fov = 40) => () => [V3(p[0], p[1] + LWNOW, p[2]), V3(l[0], l[1] + LWNOW, l[2]), fov]; // y relative to the chamber water
const CW = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, CW([4.5, 7.5, 19], [-1.5, 0.5, -22], 44)],
  [tRoad - 0.15, CW([4.5, 7.0, 17], [-1.5, 0.5, -22], 44)],
  ...cut(tRoad - 0.1, Ac([-20, 24, -40], [1, 1.5, 4], 42)),
  [tThen - 0.15, Ac([-19, 23, -38], [1, 1.5, 5], 42)],
  ...cut(tThen - 0.1, Ac([3.6, 7.8, -15.5], [2.0, 1.2, 9], 44)),
  [tWater - 0.15, Ac([3.4, 8.0, -15.0], [2.0, 1.2, 9], 44)],
  ...cut(tWater - 0.1, Ac([1.0, 9.5, 19], [0, 1.6, -11], 46)),
  [tCar - 0.15, Ac([1.0, 9.8, 18.5], [0, 2.0, -11], 46)],
  ...cut(tCar - 0.1, CW([2.6, 2.6, -10.0], [0, 0.4, 0], 42)),
  [S('wrong1').start + 0.5, CW([2.4, 2.6, -9.6], [0, 0.5, 0], 42)],
  // wrong
  [tFull - 0.05, CW([2.2, 2.6, -9.4], [0, 0.5, 0], 42)],
  ...cut(tBad - 0.1, CW([-3.0, 3.6, 12.0], [0, 0.4, -3], 42)),
  [tYou - 0.2, CW([-2.6, 3.8, 12.5], [0, 0.4, -3], 42)],
  ...cut(tYou - 0.15, AL([6.5, 21, 21], [0.2, 0, -2], 48)),
  [tB2, AL([6.5, 21.5, 23], [0.8, 0, 1.5], 48)],
  [tBumper + 0.6, AL([6.0, 21, 22], [0.8, 0, 1.5], 48)],
  ...cut(t3w - 0.1, AL([-2.4, 4.8, -7.0], [6.4, 3.2, -2], 38)),
  [tFishes - 0.2, AL([-2.2, 4.7, -6.8], [6.4, 3.2, -2], 38)],
  ...cut(tFishes - 0.15, Ac([-5.5, 12.5, 15.5], [6.5, 5.5, -1.5], 50)),
  [tHangs - 0.2, Ac([-5.0, 12.5, 15.0], [7.5, 6.5, -1.5], 50)],
  ...cut(tHangs - 0.1, Ac([1.8, 8.8, -6.2], [LINE_X, 7.8, HANG_Z], 44)),
  [tRew0, Ac([2.2, 8.7, -6.0], [LINE_X, 7.7, HANG_Z], 44)],
  // right
  ...cut(tRew1, CW([2.6, 2.6, -10.0], [0, 0.5, 0], 42)),
  [t3 - 0.1, CW([2.4, 2.6, -9.5], [0, 0.5, 0], 42)],
  ...cut(t3 - 0.05, CW([-1.5, 4.5, 10.5], [-1.0, 0.4, -2], 44)),
  [tLike3 - 0.15, CW([-1.5, 4.0, 10.0], [-1.0, 0.4, -2], 44)],
  ...cut(tLike3 - 0.1, CW([3.0, 1.3, -6.4], [0, 0.6, 0], 40)),
  [t4 - 0.1, CW([3.2, 1.4, -6.2], [0, 0.6, 0], 40)],
  ...cut(t4 - 0.05, AL([9.6, 6.2, 2.4], [-0.6, 0.6, -1.6], 40)),
  [tYou4 - 0.2, AL([9.2, 6.4, 2.0], [-0.6, 0.6, -1.6], 40)],
  ...cut(tYou4 - 0.15, CW([0.3, 2.0, -5.4], [0, 1.0, -0.6], 40)),
  [S('right4').end + 0.3, CW([0.3, 2.0, -5.2], [0, 1.0, -0.6], 40)],
  ...cut(t5 - 0.05, Ac([-3.5, 13.5, -40], [0.0, 4.0, -8], 44)),
  [tRoll - 0.2, Ac([-3.5, 12.5, -40], [-2.5, 4.0, -18], 44)],
  ...cut(tRoll - 0.15, Ac([-22, 8.6, -29], [-4.5, 4.0, -25.2], 40)),
  [tBack - 0.15, Ac([-21.5, 8.6, -29.5], [-6.5, 4.4, -25.6], 40)],
  ...cut(tBack - 0.1, CW([3.5, 2.6, -8.5], [0, 0.6, 0], 42)),
  [t6 - 0.1, CW([3.0, 2.6, -8.5], [0, 0.6, 0], 42)],
  ...cut(t6 - 0.05, Ac([-22, 10.5, -44], [-11.5, 5.6, -26.5], 42)),
  [tGives - 0.2, Ac([-21, 10.0, -43], [-11.5, 5.6, -26.5], 42)],
  [tRoof + 0.3, Ac([-20, 9.5, -42], [-13, 5.6, -29], 42)],
  ...cut(tExam - 0.25, CW([4.2, 2.8, -8.2], [0, 1.2, 0], 42)),
  [TOTAL, CW([5.6, 3.2, -7.4], [0, 1.2, 0], 42)],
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
const _cp = CHG.attributes.position.array;
const bonkK = t => BONKS.reduce((a, b) => a + (t > b ? Math.exp(-(t - b) * 3) * Math.sin((t - b) * 14) : 0), 0);
function update(t) {
  const right = isRight(t); poolI = 0;
  const lw = Lw(t); LWNOW = lw;
  // ---- water ----
  const churn = !right && t > tFull && t < tScoop + 0.3 && t > REW;
  for (let i = 0; i < _cp.length / 3; i++) { const x = CH0[i * 3], z = CH0[i * 3 + 2];
    let y = 0.05 * Math.sin(x * 0.9 + t * 1.8) + 0.04 * Math.sin(z * 0.6 - t * 1.4);
    if (lw < UPW - 0.05 && (t < REW || !right || t < tTop)) y += 0.12 * Math.exp(-(((z - ZU) / 3) ** 2)) * (0.6 + 0.4 * Math.sin(x * 2 + t * 9));
    if (churn) { const dx = x - CARW.x, dz = z - CARW.z; y += 0.18 * Math.exp(-(dx * dx + dz * dz) / 6) * Math.sin(Math.hypot(dx, dz) * 2.5 - t * 12); }
    _cp[i * 3 + 1] = y; }
  CHG.attributes.position.needsUpdate = true; CHG.computeVertexNormals(); CHW.position.y = lw;
  waterT.offset.set(t * 0.01, t * 0.015);
  // ---- gates ----
  const lk = t < REW + 0.001 ? ramp(t, tGates + 0.05, tBehind + 0.45) : 1;
  LGATES.forEach((g, i) => setGate(g, i ? -1 : 1, lk));
  const uk = right ? 1 - ramp(t, tGate5 - 0.05, tOpens + 0.6) : 1;
  UGATES.forEach((g, i) => setGate(g, i ? -1 : 1, uk));
  // ---- boat ----
  const bk = !right && t > REW ? bonkK(t) : 0; const shove = !right && t > tB1 && t > REW ? -0.35 * Math.exp(-(t - tB1) * 1.2) * Math.min(1, (t - tB1) * 8) : 0;
  BOAT.position.set(BOAT_X + shove, Math.max(-0.2, lw - 0.45) + 0.04 * Math.sin(t * 1.3), BOAT_Z); BOAT.rotation.set(0.01 * Math.sin(t * 0.9), 0, 0.02 * Math.sin(t * 1.1) - 0.08 * bk);
  // ---- hero ----
  let hp, inNet = false, hang = 0;
  const fl = clamp((lw - (ROADY + 0.55)) / 0.3);
  const bobY = fl * 0.06 * Math.sin(t * 2.1), bobR = fl * 0.045 * Math.sin(t * 1.7 + 0.6), bobP = fl * 0.035 * Math.sin(t * 1.3);
  if (t < REW + 0.001) hp = { x: CAR_X, z: heroZH(t), h: 0, y: floatY(lw) + bobY, roll: bobR, pitch: bobP };
  else if (!right) {
    const p = PW(t); const kick = BONKS.reduce((a, b) => a + (Math.abs(t - b) < 0.35 ? Math.exp(-(t - b) * 6) * (t > b ? 1 : 0) : 0), 0);
    hp = { x: p.x, z: p.z, h: p.h, y: floatY(lw) + bobY + 0.25 * kick * Math.abs(Math.sin((t) * 20)), roll: bobR + 0.12 * kick * Math.sin(t * 25), pitch: bobP - (t > tFull && t < tB3 + 0.5 ? 0.06 : 0) };
    if (t > tScoop) { inNet = true; }
  } else { const p = PR(t); let y = floatY(lw) + bobY, pitch = bobP, roll = bobR;
    if (p.x < -4.8) { const yr = slipH(p.x); const yy = Math.max(yr, y * (1 - ramp(p.x, -4.8, -6.0) * 0) ); y = Math.max(yr, floatY(lw) * (1 - ramp(-p.x, 4.8, 5.8)) + yr * ramp(-p.x, 4.8, 5.8));
      pitch = Math.atan((UPG - SLIP_Y0) / (-CHX - SLIP_X1)) * ramp(-p.x, 5.0, 6.0) * (1 - ramp(-p.x, 10.6, 12.0)); roll = bobR * (1 - ramp(-p.x, 4.8, 5.8)); y += 0; }
    hp = { x: p.x, z: p.z, h: p.h, y, roll, pitch }; }
  if (!inNet) placeCar(hero, hp);
  else { const H_ = V3(NX(t), NY(t), NZ(t)); const pw = PW(t);
    const att = ramp(t, tScoop - 0.05, tScoop + 0.25);
    const inP = V3(H_.x, H_.y - 1.75, H_.z);
    let P = V3(lerp(pw.x, inP.x, att), lerp(floatY(lw), inP.y, att), lerp(pw.z, inP.z, att));
    let rx = 0.1 * Math.sin(t * 3) * att, rz = 0.12 * Math.sin(t * 2.3) * att, ry = pw.h;
    hang = ramp(t, tHangs - 0.1, tHangs + 0.25);
    if (hang > 0) { // rear bumper on the line, nose down, side to the chamber
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0, 'YXZ'));
      const rearL = V3(0, 0.78, 2.28).applyQuaternion(q); const target = V3(LINE_X, LINE_Y - 0.26 + 0.02 * Math.sin(t * 2), HANG_Z);
      const Ph = target.clone().sub(rearL); const sw = 0.05 * Math.sin((t - tHangs) * 3.2) * Math.exp(-(t - tHangs) * 0.6);
      P.lerp(Ph, hang); ry = lerp(ry, Math.round(ry / (2 * PI)) * 2 * PI, hang); rx = lerp(rx, -PI / 2, hang); rz = lerp(rz, sw, hang); }
    hero.position.copy(P); hero.rotation.set(rx, ry, rz, 'YXZ'); hero.userData.prev = null; BG.rotation.set(0, 0, 0); BG.position.y = 0; }
  if (!right && t > tFull - 0.05 && t > REW && t < tB3 + 1.5) hero.userData.wheels.forEach(w => w.rotation.x = -(t - tFull) * 30);
  PEGS.forEach(p => { p.visible = hang > 0.5; p.scale.setScalar(Math.max(0.01, back((t - tHangs - 0.1) / 0.3))); });
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  // wipers
  const wv = right && t > tYou4 - 0.1 && t < tSlip; WIPERS.forEach((w, i) => { w.arm.rotation.z = wv ? 0.75 + 0.55 * Math.sin((t - tYou4) * 7 + i * 0.4) : 0.06; w.glove.visible = wv; w.glove.scale.setScalar(Math.max(0.01, back((t - tYou4 + 0.1) / 0.3))); w.glove.rotation.z = -PI / 2 + (wv ? 0.3 * Math.sin((t - tYou4) * 14) : 0); });
  // ---- net + pole + keeper ----
  const kpos = right ? KEEP_R : V3(6.45, UPG, -2);
  KEEP.position.copy(kpos); KEEP.rotation.y = right ? Math.atan2(-14.1 - KEEP_R.x, -29 - KEEP_R.z) : -PI / 2;
  const A = KEEP.userData.arms; const hd = KEEP.userData;
  NET.visible = POLE.visible = !right && t > REW && t < tHangs + 0.45;
  const grumpy = !right && t > tKeeperW - 0.3;
  hd.brows[0].rotation.z = grumpy ? -0.45 : 0; hd.brows[1].rotation.z = grumpy ? 0.45 : 0; hd.mouth.rotation.z = grumpy && t < tHangs + 0.3 ? 0 : PI; hd.mouth.position.y = grumpy && t < tHangs + 0.3 ? -0.15 : -0.1;
  FLAG.visible = right;
  if (!right) {
    const H_ = V3(NX(t), NY(t), NZ(t)); NET.position.copy(H_); NET.rotation.set(0, 0, 0);
    // hands on the hips while "not amused", else holding the pole up
    const hips = t > tKeeperW - 0.3 && t < tFishes - 0.3;
    A[1].rotation.set(0, 0, hips ? 0.7 : 2.4); A[0].rotation.set(0, 0, hips ? -0.7 : -0.25); KEEP.updateMatrixWorld(true);
    const hand = A[1].localToWorld(V3(0, -0.64, 0)); const d = H_.clone().sub(hand); const len = d.length();
    POLE.position.copy(hand); POLE.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); POLE.scale.set(1, Math.max(0.1, len - NR * 0.95), 1);
    if (hips) { POLE.visible = true; POLE.position.copy(kpos).add(V3(1.0, 0, 1.9)); POLE.quaternion.identity(); POLE.scale.set(1, 8.5, 1); NET.position.set(kpos.x + 1.0, kpos.y + 8.5 + NR * 0.95, kpos.z + 1.9); NET.rotation.set(PI / 2, 0, 0); }
    else if (t < tFishes - 0.13) { POLE.position.copy(kpos).add(V3(1.0, 0, 1.9)); POLE.quaternion.identity(); POLE.scale.set(1, 8.5, 1); NET.position.set(kpos.x + 1.0, kpos.y + 8.5 + NR * 0.95, kpos.z + 1.9); NET.rotation.set(PI / 2, 0, 0); }
  } else {
    const wave = t > tFlag - 0.6 && t < tGives - 0.2; const thr = ramp(t, tGives - 0.3, tGives + 0.1) * (1 - ramp(t, tGives + 0.3, tGives + 0.8));
    A[1].rotation.set(0, 0, wave ? 2.5 + 0.45 * Math.sin(t * 9) : 0.15 + 2.2 * thr); A[0].rotation.set(0, 0, -0.15);
    FLAG.userData.cloth.rotation.y = 0.4 * Math.sin(t * 8); FLAG.visible = t < tGives - 0.2 || t > tGives + 0.9;
    hd.mouth.scale.set(1, wave ? 1.8 : 1, 1); KEEP.updateMatrixWorld(true); }
  // ---- duck ----
  { const t0 = tGives - 0.05, t1 = tRoof - 0.05; DUCK.visible = right && t > t0 - 0.4;
    const roofP = hero.localToWorld(V3(0, 1.62, 0.35));
    if (DUCK.visible) { const hand = KEEP.userData.arms[0].localToWorld(V3(0, -0.7, 0));
      if (t < t0) { DUCK.position.copy(KEEP.localToWorld(V3(0, 1.0, 0.55))); DUCK.rotation.set(0, KEEP.rotation.y + PI, 0); DUCK.scale.setScalar(0.8); }
      else { const u = clamp((t - t0) / (t1 - t0)); const p = KEEP.localToWorld(V3(0, 1.0, 0.55)).lerp(roofP, ease(u)); p.y += 3.2 * Math.sin(PI * u); DUCK.position.copy(p); DUCK.rotation.set(0.3 * Math.sin(PI * u), lerp(KEEP.rotation.y + PI, hero.rotation.y + 2 * PI, u), 0); DUCK.scale.setScalar(lerp(0.8, 1.0, u) * (u >= 1 ? 1 + 0.25 * Math.max(0, 1 - (t - t1) / 0.3) * Math.sin((t - t1) * 30) : 1));
        if (u >= 1) { DUCK.position.copy(roofP); DUCK.quaternion.copy(hero.quaternion); } } } }
  // ---- boy + skipper ----
  { const A2 = BOY.userData.arms; const w = right && t > tBoy - 0.2 && t < t5; A2[1].rotation.z = w ? 2.6 + 0.45 * Math.sin(t * 9) : 0.15; A2[0].rotation.z = -0.15; BOY.userData.mouth.scale.set(1, w ? 1.8 : 1, 1);
    BOY.position.y = 0.5 + (w ? 0.08 * Math.abs(Math.sin(t * 5)) : 0);
    const A3 = SKIP.userData.arms; A3[0].rotation.z = -0.6; A3[1].rotation.z = 0.2; }
  // ---- spray / foam ----
  // inflow at the upper gate while filling
  if (lw < UPW - 0.08 && (t < REW + 0.001 ? t > tWater - 0.3 : true)) for (let n = 0; n < 18; n++) { const ph = (t * 0.9 + n / 18) % 1; const sx = (n % 2 ? 1 : -1) * (1.6 + (n % 3) * 0.9);
    puff(V3(sx + (hash(n) - 0.5) * 0.8, lw + 0.2 + 0.9 * Math.sin(PI * ph), zUg(sx) + 0.6 + ph * 5.5), 0.9 + ph * 1.6, 0.85 * (1 - ph), '#f4fbff'); }
  if (churn && !inNet) { const k = clamp((t - tFull) / 0.8) * (t > tSpin - 0.3 ? 1.4 : 0.7);
    for (let n = 0; n < 20; n++) { const ph = (t * 2.4 + n / 20) % 1; const side = n % 2 ? 1 : -1; const P = hero.localToWorld(V3(side * 0.85, 0.3 + ph * 1.5 * k, 1.5 + ph * 3.0 * k));
      P.y = Math.max(P.y, lw + 0.1); puff(P, 0.5 + ph * 1.3, 0.8 * (1 - ph) * clamp(k), '#eef8ff'); } }
  if (!right && t > REW) for (const b of BONKS) { const d = t - b; if (d > -0.02 && d < 0.8) for (let k = 0; k < 10; k++) { const ph = clamp(d * 1.6 - hash(k) * 0.1); const dir = V3(hash(k + 3) - 0.5, 0.7 + hash(k + 5), hash(k + 7) - 0.5).normalize();
      puff(CARW.clone().add(V3(0, -0.3, 0)).addScaledVector(dir, 1.0 + ph * 3), 1.0 + ph * 1.5, 0.8 * (1 - ph), '#ffffff'); } }
  // scoop splash + drips
  { const d = t - (tScoop + 0.05); if (!right && t > REW && d > -0.02 && d < 1.0) for (let k = 0; k < 16; k++) { const ph = clamp(d * 1.3 - hash(k + 20) * 0.12); const dir = V3(hash(k + 23) - 0.5, 0.6 + hash(k + 25), hash(k + 27) - 0.5).normalize();
      puff(V3(2.4, lw + 0.3, 3.0).addScaledVector(dir, 1.2 + ph * 4), 1.3 + ph * 2, 0.85 * (1 - ph), '#ffffff'); } }
  if (!right && t > tScoop + 0.3 && t > REW) { const nose = hang > 0.5 ? hero.localToWorld(V3(0, 0.6, -2.0)) : hero.localToWorld(V3(0, 0.1, 0));
    const ground = hang > 0.5 ? UPG + 0.05 : lw; for (let n = 0; n < 10; n++) { const ph = (t * 1.6 + n / 10) % 1; const P = nose.clone().add(V3((hash(n) - 0.5) * 1.2, 0, (hash(n + 9) - 0.5) * 1.6)); P.y = lerp(P.y, ground, ph * ph);
      puff(P, 0.28, 0.9 * (1 - ph * 0.5), '#7ec8f0'); } }
  PUDDLE.visible = !right && t > tHangs; PUDDLE.scale.setScalar(Math.max(0.01, 0.4 + 1.6 * clamp((t - tHangs) / 2.5)));
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && t > REW && BONKS.some(b => Math.abs(t - b - 0.05) < 0.15)) ? 0.08 : (t < REW && Math.abs(t - tBehind - 0.4) < 0.2) ? 0.05 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 1.4, 0))), keep: project(KEEP.localToWorld(V3(0, 2.3, 0))), boy: project(BOY.localToWorld(V3(0, 2.6, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 560, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('A SHORT CUT ALONG THE CANAL', '#0288d1', tShort - 0.1, tRoad - 0.2, 46); P_('THE ROAD GOES THROUGH THE LOCK', '#0288d1', tRoad - 0.1, S('hook1').end + 0.3, 44); }
  if (!right) {
    P_('GATES CLOSING BEHIND YOU', '#e65100', tGates - 0.1, tWater - 0.15, 48, iconWarn);
    P_('WATER RISING', RED, tWater - 0.1, tCar - 0.15, 56, iconWarn);
    P_('YOUR CAR: AFLOAT', RED, tCar - 0.1, S('hook2').end + 0.4, 56, iconWarn);
    P_('GET OUT OF HERE!', RED, tGet - 0.1, tFull - 0.1, 56);
    P_('FULL THROTTLE!', RED, tFull - 0.1, tBad - 0.15, 56);
    P_('WHEELS = PROPELLER', RED, tWheels - 0.1, tYou - 0.15, 52);
    P_('ZOOM ROUND THE LOCK', RED, tYou - 0.1, tB1 - 0.1, 50);
    floatText('BONK!', W / 2 - 170, 700, t, tB1 - 0.03, tB1 + 0.55, 120, YEL, -0.15);
    floatText('BONK!', W / 2 + 170, 820, t, tB2 - 0.03, tB2 + 0.55, 120, YEL, 0.12);
    floatText('BONK!', W / 2 - 60, 940, t, tB3 - 0.03, tB3 + 0.6, 130, YEL, -0.06);
    P_('BUMPER BOATS', RED, tBumper - 0.1, t3w - 0.1, 58);
    bubble('TSK. TSK. TSK.', screen.keep, tAmused - 0.3, tFishes - 0.15, 46);
    P_('THE LOCK KEEPER: NOT AMUSED', RED, tKeeperW - 0.1, tFishes - 0.15, 42);
    P_('FISHED OUT WITH A GIANT NET', RED, tFishes - 0.1, tHangs - 0.15, 42);
    P_('HUNG OUT TO DRY', RED, tHangs - 0.1, tDry + 0.15, 56);
    P_('DRYING TIME: 3 DAYS', RED, tDry + 0.15, tRew0 - 0.05, 54, iconWarn);
  } else {
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tEngine - 0.15, 56, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tWindows - 0.15, 56, iconCheck);
    P_('WINDOWS UP TIGHT', GREEN, tWindows - 0.1, t3 - 0.1, 54, iconCheck);
    P_('FLOAT UP, NICE AND SLOWLY', GREEN, tFloats - 0.15, tLike3 - 0.15, 46, iconCheck);
    P_('LIKE A RUBBER DUCK', GREEN, tLike3 - 0.1, t4 - 0.1, 54, iconHeart);
    bubble('HELLO, CAR!', screen.boy, tWaves4 - 0.3, tYou4 - 0.2, 46);
    P_('WAVE BACK WITH YOUR WIPERS', GREEN, tYou4 - 0.1, t5 - 0.1, 44, iconHeart);
    P_('THE GATE OPENS', GREEN, tGate5 - 0.1, tFloat5 - 0.15, 54, iconCheck);
    P_('UP THE SLIPWAY', GREEN, tRoll - 0.15, tBack - 0.15, 54, iconCheck);
    P_('BACK ON THE ROAD', GREEN, tBack - 0.1, t6 - 0.1, 54, iconCheck);
    bubble('WELL DONE!', screen.keep, tFlag - 0.4, tGives - 0.2, 46);
    P_('A RUBBER DUCK FOR YOUR ROOF', GREEN, tDuck6 - 0.3, tExam - 0.2, 44, iconHeart);
  }
}
window.dbg = { hero, BOAT, KEEP };
start(update, hud);
