// CHAIN REACTION #1 "The spoon" (meta.fmt = "chain", RUNBOOK 2c).
// spoon falls -> wakes the dog -> dog trips the waiter, the cake flies -> splat on a pigeon -> 500 pigeons take off -> they lift the hot-air
// balloon too early -> its rope hooks the ice-cream van -> the van rolls down the hill, across the main road -> into the fireworks shop ->
// boom, rockets at the moon -> the moon is made of cheese -> one crumb falls all the way down -> plop, onto the spoon (loop to frame 0).
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, smooth,
  scene, camera, ctx, canvasTex, L, STD, makeCar, makeWheel, sun, hemi, plane, box, grassTex, asphaltMat,
  project, YEL, GREEN, RED, BLUE, pill, floatText, start, rr, aoPass, GFXOPT, SKY,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid, placeCar, instanced
} from '../common.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI;
let gt = 0;


// ================= times =================
const tSpoonFall = WT('hook1', 'spoon') + 0.22, tClink = WT('s1', 'Clink') - 0.03, tWoke = WT('s1', 'woke'), tDogW = WT('s1', 'dog');
const tTrip = WT('s2', 'tripped') + 0.08, tCakeOff = tTrip + 0.32, tSplat = WT('s3', 'Splat') + 0.02, tPig = WT('s3', 'pigeon');
const tTook = WT('s4', 'took'), tLift = WT('s5', 'lifted'), tSnap = tLift + 0.45, tEarly = WT('s5', 'Way'), tRopeOut = tEarly - 0.25;
const tHook = WT('s6', 'hooked') + 0.05, tVan = WT('s6', 'van'), tRoll = WT('s7', 'rolled'), tFaster = WT('s7', 'Faster'), tAcross = WT('s7', 'Across');
const tStraight = WT('s8', 'Straight'), tCrash = WT('s8', 'shop') + 0.03, tBoom = WT('s9', 'Boom'), tRock = WT('s9', 'rockets'), tMoonW = WT('s9', 'moon');
const tTurns = WT('s10', 'Turns'), tReally = WT('s10', 'really'), tCheese = WT('s10', 'cheese');
const tCrumb = WT('s11', 'crumb'), tFell = WT('s11', 'fell'), tAllW = WT('s11', 'All'), tDown = WT('s11', 'down');
const tPlop = WT('s12', 'Plop') + 0.02, tOnSpoon = WT('s12', 'spoon') + 0.05;
const tM0 = tDown + 0.45;                     // last shot (= first shot) starts
const LT = t => (t >= tM0 - 1 ? t - TOTAL : t); // loop time: the end of the video continues into t = 0
// ================= small helpers =================
function kf(keys, t) { // Catmull-Rom through [t, x, y, z] keys (time-parametrised)
  if (t <= keys[0][0]) return V3(keys[0][1], keys[0][2], keys[0][3]); const n = keys.length; if (t >= keys[n - 1][0]) return V3(keys[n - 1][1], keys[n - 1][2], keys[n - 1][3]);
  let i = 0; while (keys[i + 1][0] < t) i++; const a = keys[i], b = keys[i + 1], p0 = keys[Math.max(0, i - 1)], p3 = keys[Math.min(n - 1, i + 2)];
  const u = (t - a[0]) / (b[0] - a[0]), h = b[0] - a[0]; const out = [];
  for (let c = 1; c <= 3; c++) { const m0 = (b[c] - p0[c]) / Math.max(1e-6, b[0] - p0[0]) * h, m1 = (p3[c] - a[c]) / Math.max(1e-6, p3[0] - a[0]) * h;
    const u2 = u * u, u3 = u2 * u; out.push((2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * m1); }
  return V3(...out);
}
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const add = (geo, m, x, y, z, p, cast = true) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = cast; q.receiveShadow = true; p.add(q); return q; };
const grp = (p = scene) => { const g = new THREE.Group(); p.add(g); return g; };

// ================= terrain: plaza (y 0) -> hill street -> main road (y -14) -> lane to the fireworks shop =================
const spl = (x, k = 3) => k * Math.log1p(Math.exp(x / k));
const Z1 = 22, Z2 = 122, DROP = 14;
const HG = z => -DROP / (Z2 - Z1) * (spl(z - Z1) - spl(z - Z2));
const dHG = z => (HG(z + 0.5) - HG(z - 0.5));

const ZR = 132; // main road centre (z 127..137), lanes z 129.6 (+x) / 134.4 (-x)
// ---- ice-cream van motion (needed early: the shop sits where the van stops) ----
const VZ0 = 9.5, VHALF = 2.75;
const tY0 = tHook + 0.18, tRel = tVan + 0.12, DTV = 1 / 240;
function vanTable(a) { const T = [], Z = []; let z = VZ0, v = 0; for (let t = 0; t <= TOTAL + 1; t += DTV) {
  let vv; if (t < tY0) vv = 0; else if (t < tRel) vv = 3.0 * smooth((t - tY0) / 0.45); else vv = 3.0 + a * (t - tRel);
  vv = Math.min(vv, 44); T.push(t); Z.push(z); z += vv * DTV; } return Z; }
let VA = 6; { let lo = 1, hi = 20; for (let i = 0; i < 40; i++) { VA = (lo + hi) / 2; const Z = vanTable(VA); const zc = Z[Math.round((tAcross + 0.55) / DTV)]; if (zc < ZR) lo = VA; else hi = VA; } }
const VZT = vanTable(VA); const vanZraw = t => { const k = clamp(t / DTV, 0, VZT.length - 2), i = Math.floor(k); return lerp(VZT[i], VZT[i + 1], k - i); };
const ZS = vanZraw(tCrash) + VHALF + 0.2; // fireworks shop facade (faces -z)
const vanZ = t => t < tCrash ? vanZraw(t) : ZS - VHALF + 0.9 * easeOut(clamp((t - tCrash) / 0.12)); // nose ends ~1.1 m inside the shop window
console.warn('van accel', VA.toFixed(2), 'shop z', ZS.toFixed(1), 'v at crash', ((vanZraw(tCrash) - vanZraw(tCrash - 0.1)) * 10).toFixed(1));
// ZR moved up
// (z 127..137), lanes z 129.6 (+x) / 134.4 (-x)
{ // ground
  const xs = [], zs = []; for (let x = -800; x <= 800; x += 20) xs.push(x);
  for (let z = -600; z < -40; z += 20) zs.push(z); for (let z = -40; z < 150; z += 2) zs.push(z); for (let z = 150; z <= 2000; z += 20) zs.push(z);
  const P = [], U = [], I = [], C = []; const mn = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.013 + Math.sin(z * 0.011) * 2) * Math.sin(z * 0.017 + 1.3);
  for (let j = 0; j < zs.length; j++) for (let i = 0; i < xs.length; i++) { const x = xs[i], z = zs[j]; P.push(x, HG(z) - 0.05, z); U.push(x / 18, z / 18); const k = 0.82 + 0.25 * mn(x, z); C.push(k, k, k * 0.95); }
  for (let j = 0; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) { const a = j * xs.length + i, b = a + 1, c = a + xs.length, d = c + 1; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, L('#86c050', { map: grassTex, vertexColors: true })); m.receiveShadow = true; scene.add(m);
}
function ribbon(x0, x1, z0, z1, mat, dy = 0, step = 1, uvs = 8) { // strip across x, following HG along z
  const P = [], U = [], I = []; const n = Math.ceil((z1 - z0) / step);
  for (let k = 0; k <= n; k++) { const z = z0 + (z1 - z0) * k / n; for (const x of [x0, x1]) { P.push(x, HG(z) + dy, z); U.push(x / uvs, z / uvs); } }
  for (let k = 0; k < n; k++) { const a = 2 * k; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; scene.add(m); return m;
}
const cobT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#b9ad9c'; g.fillRect(0, 0, w, h);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const ox = (y % 2) * 16; const v = 150 + R() * 70 | 0; g.fillStyle = `rgb(${v + 12},${v + 4},${v - 10})`; g.beginPath(); g.roundRect(x * 32 + ox - 15, y * 32 + 2, 29, 28, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.roundRect(x * 32 + ox - 13, y * 32 + 4, 22, 8, 4); g.fill(); } }, true);
const cobM = L('#ffffff', { map: cobT }), paveM = L('#d2ccc2', { map: cobT }), kerbM = L('#b8b3aa');
plane(-30, 30, -26, 14, cobM, 0.02, 4);
ribbon(-4.3, 4.3, 14, 127, asphaltMat, 0.0, 1, 9); ribbon(-7.2, -4.3, 14, 127, paveM, 0.13, 1, 3); ribbon(4.3, 7.2, 14, 127, paveM, 0.13, 1, 3);
const zLaneEnd = ZS + 60; // the lane after the main road (shop near its end, computed below)
plane(-4.3, 4.3, 137, zLaneEnd, asphaltMat, -14 + 0.0, 9); plane(-7.2, -4.3, 137, zLaneEnd, paveM, -14 + 0.13, 3); plane(4.3, 7.2, 137, zLaneEnd, paveM, -14 + 0.13, 3);
plane(-500, 500, 127, 137, asphaltMat, -14 + 0.005, 9); plane(-500, -7.2, 124.5, 127, paveM, -14 + 0.13, 3); plane(7.2, 500, 124.5, 127, paveM, -14 + 0.13, 3);
plane(-500, -7.2, 137, 139.5, paveM, -14 + 0.13, 3); plane(7.2, 500, 137, 139.5, paveM, -14 + 0.13, 3);
{ const lm = L('#f3f3ef', ofs(4)); for (let x = -490; x < 490; x += 6) plane(x, x + 3, ZR - 0.08, ZR + 0.08, lm, -14 + 0.03, 4); for (const z of [127.4, 136.6]) plane(-500, 500, z - 0.07, z + 0.07, lm, -14 + 0.03, 4);
  for (const z of [127.6, 128.4, 129.2, 130.0, 130.8, 131.6]) {} // (zebra left out: keeps the crossing clean)
  const yl = L('#f2c230', ofs(4)); for (const x of [-4.05, 4.05]) ribbon(x - 0.07, x + 0.07, 16, 126, yl, 0.03, 2, 4); }

// ================= houses =================
const HOUSE_COL = ['#f3e3c3', '#e9b48a', '#f6d77a', '#cfe0d0', '#e7c1c8', '#c9d6ea', '#f1efe8', '#e8cfa8'], ROOF_COL = ['#b5452f', '#8e3b2a', '#5d5f66', '#a5523a'];
const houseTex = []; for (let v = 0; v < 8; v++) houseTex.push(canvasTex(256, 384, (g, w, h) => { // 8 m wide x 12 m high facade (3 m under ground)
  g.fillStyle = HOUSE_COL[v]; g.fillRect(0, 0, w, h); const Y = m => h - m / 12 * h, X = m => m / 8 * w; const R = rng(v + 3);
  g.fillStyle = 'rgba(0,0,0,0.06)'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * h, 3, 3);
  const wc = ['#2f4f6f', '#3a5a7a', '#28465f'][v % 3], sh = ['#2f7d4f', '#7a3b2a', '#3d5e9a', '#e0e0e0'][v % 4];
  for (const fy of [6.6, 9.4]) for (const fx of [1.4, 4.0, 6.6]) { g.fillStyle = '#fff'; g.fillRect(X(fx - 0.62), Y(fy + 1.05), X(1.24), Y(0) - Y(1.65)); g.fillStyle = wc; g.fillRect(X(fx - 0.5), Y(fy + 0.95), X(1.0), Y(0) - Y(1.45));
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(X(fx - 0.45), Y(fy + 0.9), X(0.3), Y(0) - Y(0.6)); g.fillStyle = sh; g.fillRect(X(fx - 0.95), Y(fy + 0.95), X(0.3), Y(0) - Y(1.45)); g.fillRect(X(fx + 0.65), Y(fy + 0.95), X(0.3), Y(0) - Y(1.45));
    if ((fx + fy * 3 + v) % 3 < 1) { g.fillStyle = '#7a5232'; g.fillRect(X(fx - 0.7), Y(fy - 0.15), X(1.4), Y(0) - Y(0.25)); for (let k = 0; k < 5; k++) { g.fillStyle = ['#e2453c', '#ffd60a', '#ff8fb1'][k % 3]; g.beginPath(); g.arc(X(fx - 0.55 + k * 0.28), Y(fy + 0.05), 4, 0, 7); g.fill(); } } }
  g.fillStyle = '#5b3a24'; g.fillRect(X(3.4), Y(5.3), X(1.2), Y(0) - Y(2.3)); g.fillStyle = '#f2e9d8'; g.fillRect(X(0.8), Y(5.0), X(1.6), Y(0) - Y(1.4)); g.fillRect(X(5.6), Y(5.0), X(1.6), Y(0) - Y(1.4)); g.fillStyle = wc; g.fillRect(X(0.9), Y(4.9), X(1.4), Y(0) - Y(1.2)); g.fillRect(X(5.7), Y(4.9), X(1.4), Y(0) - Y(1.2));
  g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, Y(12), w, 6); }));
const wallPlain = HOUSE_COL.map(c => L(c)), roofM = ROOF_COL.map(c => L(c));
const gableGeo = (() => { const s = new THREE.Shape(); s.moveTo(-4.4, 0); s.lineTo(4.4, 0); s.lineTo(0, 3.2); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
function house(x, z, face, baseY, v, depth = 9, len = 8) { // face: +1 = facade looks +x, -1 = -x, +2 = +z, -2 = -z ; facade width 8 (len)
  const g = grp(); g.position.set(x, baseY, z); g.rotation.y = face === 1 ? PI / 2 : face === -1 ? -PI / 2 : face === 2 ? 0 : PI; // local +z = facade normal
  const mats = [wallPlain[v], wallPlain[v], wallPlain[v], wallPlain[v], L('#ffffff', { map: houseTex[v] }), wallPlain[v]];
  const b = new THREE.Mesh(new THREE.BoxGeometry(len, 12, depth), mats); b.position.y = 6; b.castShadow = b.receiveShadow = true; g.add(b);
  const r = new THREE.Mesh(gableGeo, roofM[v % 4]); r.scale.set(depth / 8 + 0.06, 1 + (v % 3) * 0.2, len + 0.4); r.rotation.y = PI / 2; r.position.y = 12; r.castShadow = true; g.add(r);
  return g;
}
{ // street rows: facades face the street
  let k = 0; for (let z = 18; z < 110; z += 8.4) { for (const s of [-1, 1]) { const zc = z + 4.2; const by = HG(zc + 4.2) - 3.2 - hash(k) * 0.8; house(s * 12.0, zc, -s, by, (k * 3 + (s > 0 ? 1 : 0)) % 8); k++; } }
  for (let z = 152; z < ZS - 14; z += 8.4) for (const s of [-1, 1]) { house(s * 12.0, z + 4.2, -s, -14 - 3.2 - hash(k) * 0.6, (k * 5 + 2) % 8); k++; }
  // plaza: west and east rows, buildings round the main road
  for (let z = -14; z < 12; z += 8.4) { house(-34, z + 4.2, 1, -3.2, (k++) % 8); house(34, z + 4.2, -1, -3.2, (k++) % 8); }
  for (let x = -130; x < 120; x += 8.4) { if (Math.abs(x + 4.2) < 17) continue; house(x + 4.2, 123.5 - 4.5, 2, -14 - 3.2, (k++) % 8); }
  for (let x = -130; x < 120; x += 8.4) { if (Math.abs(x + 4.2) < 17) continue; house(x + 4.2, 140.5 + 4.5, -2, -14 - 3.2, (k++) % 8); }
}
{ // trees: street + around town
  const list = []; const R = rng(77);
  for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 900, z = -100 + R() * 1500; if (Math.abs(x) < 60 && z > -40 && z < 520) continue; list.push([x, HG(z), z, R() * 6, 1.2 + R(), 1.2 + R(), 1.2 + R()]); }
  for (let z = 30; z < 120; z += 17) for (const s of [-1, 1]) list.push([s * 6.3, HG(z) + 0.1, z + (s > 0 ? 8 : 0), z, 0.75, 0.8, 0.75]);
  const tr = instanced(new THREE.CylinderGeometry(0.18, 0.26, 2.4, 6).translate(0, 1.2, 0), L('#6d4a2b'), list);
  const cr = instanced(new THREE.IcosahedronGeometry(1.7, 1).translate(0, 3.6, 0), L('#4e9a36'), list);
}

// ================= café =================
const cafT = canvasTex(1024, 512, (g, w, h) => { // 24 x 12 m facade
  const X = m => m / 24 * w, Y = m => h - m / 12 * h; g.fillStyle = '#f4e6cf'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2c5e4a'; g.fillRect(0, Y(3.8), w, Y(0) - Y(3.8)); // green shop front
  for (let i = 0; i < 6; i++) { const x0 = 1.2 + i * 3.8; g.fillStyle = '#f7e9c8'; g.fillRect(X(x0), Y(3.2), X(2.9), Y(0.5) - Y(3.2)); g.fillStyle = '#ffd9a0'; g.fillRect(X(x0 + 0.12), Y(3.1), X(2.66), Y(0.6) - Y(3.1));
    g.fillStyle = 'rgba(120,70,30,0.35)'; for (let k = 0; k < 4; k++) g.fillRect(X(x0 + 0.2 + k * 0.7), Y(1.6), X(0.4), Y(0.6) - Y(1.6)); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(X(x0 + 0.2), Y(3.0), X(0.5), Y(1.8) - Y(3.0)); }
  g.fillStyle = '#5a3a22'; g.fillRect(X(11.1), Y(3.0), X(1.8), Y(0) - Y(3.0));
  for (const fy of [6.4, 9.2]) for (let i = 0; i < 7; i++) { const fx = 1.9 + i * 3.35; g.fillStyle = '#fff'; g.fillRect(X(fx - 0.7), Y(fy + 1.1), X(1.4), Y(0) - Y(1.8)); g.fillStyle = '#365877'; g.fillRect(X(fx - 0.58), Y(fy + 1.0), X(1.16), Y(0) - Y(1.6));
    g.fillStyle = '#7a5232'; g.fillRect(X(fx - 0.8), Y(fy - 0.2), X(1.6), Y(0) - Y(0.25)); for (let k = 0; k < 5; k++) { g.fillStyle = ['#e2453c', '#ffd60a', '#ff8fb1'][k % 3]; g.beginPath(); g.arc(X(fx - 0.6 + k * 0.3), Y(fy + 0.02), 5, 0, 7); g.fill(); } }
  g.fillStyle = '#1f3d31'; g.beginPath(); g.roundRect(X(7), Y(5.15), X(10), Y(0) - Y(1.1), 12); g.fill(); g.fillStyle = '#ffd36b'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CAFÉ LUNA ☾', X(12), Y(4.6), X(9.4));
});
{ const g = grp(); g.position.set(0, 0, -21); const mats = [L('#f4e6cf'), L('#f4e6cf'), L('#d9c9b0'), L('#f4e6cf'), L('#ffffff', { map: cafT }), L('#f4e6cf')];
  const b = new THREE.Mesh(new THREE.BoxGeometry(24, 12, 10), mats); b.position.y = 6; b.castShadow = b.receiveShadow = true; g.add(b);
  const rf = new THREE.Mesh(gableGeo, roofM[0]); rf.scale.set(10.6 / 8, 1.1, 24.6); rf.rotation.y = PI / 2; rf.position.y = 12; rf.castShadow = true; g.add(rf);
  for (const x of [-20, 20]) house(x, -21, 2, 0, x < 0 ? 3 : 6, 10, 16); }
const awnT = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#d8343a'; g.fillRect(i * 32, 0, 32, h); } g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(0, h - 8, w, 8); });
{ const a = new THREE.Mesh(new THREE.PlaneGeometry(22, 3.2), L('#ffffff', { map: awnT, side: THREE.DoubleSide })); a.position.set(0, 3.55, -14.4); a.rotation.x = -PI / 2 + 0.42; a.castShadow = true; scene.add(a);
  const va = new THREE.Mesh(new THREE.PlaneGeometry(22, 0.45), L('#ffffff', { map: awnT, side: THREE.DoubleSide })); va.position.set(0, 2.72, -12.93); va.castShadow = true; scene.add(va); }
const woodM = STD('#8a5a36', { roughness: 0.7 }), ironM = STD('#2b2d31', { roughness: 0.4, metalness: 0.6 }), tableTopM = STD('#f2efe8', { roughness: 0.35 });
const TABLES = [[0, -8], [-3.2, -10.6], [3.4, -10.8], [-6.2, -8.4], [6.4, -8.2], [-8.8, -11.2], [8.9, -11.4]];
const tableGroups = [];
for (const [x, z] of TABLES) { const t = grp(); t.position.set(x, 0, z); tableGroups.push(t);
  const top = add(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 36), tableTopM, 0, 0.745, 0, t); t.userData.top = top;
  add(new THREE.CylinderGeometry(0.025, 0.03, 0.72, 10), ironM, 0, 0.37, 0, t); add(new THREE.CylinderGeometry(0.22, 0.24, 0.025, 20), ironM, 0, 0.013, 0, t);
  for (const a of (x === 0 && z === -8 ? [2.6, 2.6 + PI] : [0.9, 0.9 + PI])) { const c = grp(t); c.position.set(Math.cos(a) * 0.68, 0, Math.sin(a) * 0.68); c.rotation.y = -a - PI / 2;
    add(new THREE.BoxGeometry(0.42, 0.04, 0.42), woodM, 0, 0.46, 0, c); add(new THREE.BoxGeometry(0.42, 0.42, 0.04), woodM, 0, 0.7, -0.2, c);
    for (const sx of [-0.18, 0.18]) for (const sz of [-0.18, 0.18]) add(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 6), ironM, sx, 0.23, sz, c); } }
// hero table props: cup + saucer, sugar bowl, little vase
const TB = tableGroups[0]; const TOPY = 0.7625;
const cupM = STD('#ffffff', { roughness: 0.2 }), coffeeM = STD('#4a2a16', { roughness: 0.2 });
{ add(new THREE.CylinderGeometry(0.075, 0.07, 0.012, 24), cupM, -0.12, TOPY + 0.006, 0.08, TB); const cup = add(new THREE.CylinderGeometry(0.045, 0.034, 0.07, 24, 1, true), cupM, -0.12, TOPY + 0.047, 0.08, TB); cup.material = cupM.clone(); cup.material.side = THREE.DoubleSide;
  add(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 18), cupM, -0.12, TOPY + 0.014, 0.08, TB); add(new THREE.CylinderGeometry(0.042, 0.042, 0.004, 20), coffeeM, -0.12, TOPY + 0.072, 0.08, TB);
  const hd = add(new THREE.TorusGeometry(0.022, 0.006, 6, 14), cupM, -0.172, TOPY + 0.05, 0.08, TB); hd.rotation.y = PI / 2;
  add(new THREE.CylinderGeometry(0.04, 0.034, 0.05, 18), STD('#3a7fc0', { roughness: 0.3 }), 0.16, TOPY + 0.025, -0.12, TB);
  add(new THREE.CylinderGeometry(0.02, 0.028, 0.12, 14), STD('#d9ecf2', { roughness: 0.1, transparent: true, opacity: 0.7 }), -0.05, TOPY + 0.06, -0.2, TB);
  for (let i = 0; i < 3; i++) { add(new THREE.CylinderGeometry(0.003, 0.003, 0.16, 4), STD('#3f8a3a'), -0.05 + (i - 1) * 0.01, TOPY + 0.17, -0.2, TB); add(new THREE.SphereGeometry(0.022, 10, 8), STD(['#e2453c', '#ffd60a', '#ff8fb1'][i]), -0.05 + (i - 1) * 0.03, TOPY + 0.25 + i * 0.01, -0.2, TB); } }
// the spoon: pivot on the table edge (handle points +z, over the edge)
const PIV = V3(0.05, TOPY + 0.004, -8 + 0.415);
const SPOON = grp(); const spoonM = STD('#dfe3e8', { metalness: 1, roughness: 0.15 });
{ const bowl = add(new THREE.SphereGeometry(0.03, 18, 10), spoonM, 0, 0.004, -0.085, SPOON); bowl.scale.set(0.75, 0.22, 1.05); const hdl = add(new THREE.BoxGeometry(0.014, 0.004, 0.13), spoonM, 0, 0.006, 0.0, SPOON); const tip = add(new THREE.SphereGeometry(0.011, 10, 6), spoonM, 0, 0.006, 0.065, SPOON); tip.scale.set(1, 0.35, 1.2); }
const CRUMB = new THREE.Mesh((() => { let g = new THREE.IcosahedronGeometry(1, 2); g.deleteAttribute('normal'); g.deleteAttribute('uv'); g = mergeVertices(g); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const f = 1 + 0.22 * Math.sin(x * 4.1 + y * 2.3) * Math.cos(z * 3.7 - x) - (Math.hypot(x - 0.5, y - 0.5, z - 0.4) < 0.45 ? 0.25 : 0); p.setXYZ(i, x * f, y * f * 0.8, z * f); } g.computeVertexNormals(); return g; })(), STD('#ffc73a', { roughness: 0.6, emissive: '#5a3a00', emissiveIntensity: 0.2 }));
CRUMB.castShadow = true; scene.add(CRUMB);
function spoonPose(t) { // returns {pos, rx, flip} of the spoon; pure function of the loop time
  const lt = LT(t); const tw0 = tOnSpoon - TOTAL;
  if (lt < tw0) return { p: PIV.clone(), a: 0, ry: 0 };
  if (lt < tSpoonFall) { const u = lt - tw0, A = 0.05 + 0.22 * clamp(u / (tSpoonFall - tw0)); return { p: PIV.clone(), a: A * (0.5 + 0.5 * Math.sin(u * 13 - PI / 2)) + 0.02, ry: 0 }; }
  const u = lt - tSpoonFall, tf = tClink - tSpoonFall; // tip off the edge and fall to the floor
  if (u < tf) { const k = u / tf; const p = PIV.clone().add(V3(0.02 * k, -0.5 * 9.8 * Math.max(0, u - 0.08) ** 2, 0.06 * k)); p.y = Math.max(0.012, p.y); return { p, a: 0.3 + (2 * PI - 0.3) * easeIn(k), ry: 0.4 * k }; }
  const v = u - tf, b = Math.max(0, 0.05 * Math.exp(-v * 6) * Math.abs(Math.sin(v * 18)));
  return { p: V3(PIV.x + 0.02, 0.012 + b, PIV.z + 0.06), a: 2 * PI + 0.0, ry: 0.4 };
}
function crumbPose(t) { // little cheese crumb: falls into the last shot, hops onto the spoon handle, rides it (pure function of t)
  const lt = LT(t);
  if (lt < tPlop - TOTAL - 0.35) return null;
  const land = V3(0.17, TOPY + 0.012, -7.76), onH = V3(0.05, TOPY + 0.018, -8 + 0.415 + 0.06);
  if (lt < tPlop - TOTAL) { const u = (lt - (tPlop - TOTAL - 0.35)) / 0.35; return land.clone().add(V3(0.08 * (1 - u), 2.2 * (1 - u * u), -0.05 * (1 - u))); }
  if (lt < tOnSpoon - TOTAL) { const u = (lt - (tPlop - TOTAL)) / (tOnSpoon - TOTAL - (tPlop - TOTAL)); const hops = 2; const ph = u * hops, k = Math.floor(ph), f = ph - k; const amp = [0.06, 0.035][Math.min(1, k)];
    const p = land.clone().lerp(onH, ease(u)); p.y = lerp(land.y, onH.y, u) + amp * 4 * f * (1 - f) * (1 - 0.3 * u); return p; }
  return 'spoon';
}

// ================= people =================

const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
const ticketT = canvasTex(256, 128, (g, w, h) => { g.fillStyle = '#ff9a2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#ff9a2e'; g.fillRect(10, 10, w - 20, 34); g.fillStyle = '#111'; g.font = '900 46px Inter'; g.textAlign = 'center'; g.fillText('TRAIN', w / 2, 96); });
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75, map: o.map || null }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.tie) { add(new THREE.BoxGeometry(0.16, 0.3, 0.03), whiteM, 0, 0.98, 0.235, torsoG); add(new THREE.BoxGeometry(0.07, 0.34, 0.04), STD(o.tie), 0, 0.93, 0.25, torsoG); }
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
  if (o.glasses) for (const s of [-1, 1]) { const q = add(new THREE.TorusGeometry(0.1, 0.014, 6, 20), blackM, s * 0.125, 0.06, 0.335, head); }
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.sunhat) { const c = STD('#e9cf8e', { roughness: 0.9 }); add(new THREE.CylinderGeometry(0.5, 0.52, 0.04, 28), c, 0, 0.22, 0, head); add(new THREE.CylinderGeometry(0.26, 0.31, 0.24, 24), c, 0, 0.34, 0, head); add(new THREE.CylinderGeometry(0.315, 0.32, 0.07, 24), STD('#e2453c'), 0, 0.26, 0, head); }
  if (o.beanie) { const c = STD(o.beanie, { roughness: 0.9 }); const q = add(new THREE.SphereGeometry(0.365, 22, 12, 0, PI * 2, 0, PI * 0.42), c, 0, 0.05, -0.02, head); add(new THREE.SphereGeometry(0.1, 12, 10), whiteM, 0, 0.45, -0.02, head); }
  if (o.chef) { add(new THREE.CylinderGeometry(0.3, 0.29, 0.22, 22), whiteM, 0, 0.32, 0, head); const q = add(new THREE.SphereGeometry(0.37, 20, 12), whiteM, 0, 0.5, 0, head); q.scale.y = 0.6; }
  if (o.camera) { add(new THREE.BoxGeometry(0.24, 0.16, 0.12), blackM, 0, 0.82, 0.32, torsoG); const q = add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 14), STD('#888'), 0, 0.82, 0.42, torsoG); q.rotation.x = PI / 2; }
  if (o.pack) { const q = add(new THREE.CapsuleGeometry(0.22, 0.25, 6, 14), STD(o.pack), 0, 0.88, -0.34, torsoG); }
  if (o.bag) { const bg = new THREE.Group(); bg.position.set(0, -0.5, 0); arms[0].add(bg); const [bw, bh, bd] = o.bagS || [0.16, 0.4, 0.5]; add(new THREE.BoxGeometry(bw, bh, bd), STD(o.bag, { roughness: 0.5 }), 0, -bh / 2 - 0.06, 0, bg); const hn = add(new THREE.TorusGeometry(0.09, 0.02, 6, 14, PI), blackM, 0, -0.06, 0, bg); hn.rotation.y = PI / 2; for (const z of [-1, 1]) add(new THREE.BoxGeometry(bw + 0.015, bh, 0.04), STD('#e9d9b0'), 0, -bh / 2 - 0.06, z * bd * 0.28, bg); g.userData.bagG = bg; }
  if (o.plant) { const bg = new THREE.Group(); bg.position.set(0.3, 0.78, 0.38); torsoG.add(bg); add(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 16), STD('#d0693a'), 0, 0, 0, bg); for (let i = 0; i < 9; i++) { const lf = add(new THREE.SphereGeometry(0.2, 8, 6), STD(i % 2 ? '#3f9a35' : '#57b544', { roughness: 0.7 }), Math.cos(i * 2.4) * 0.13, 0.36 + (i % 3) * 0.16, Math.sin(i * 2.4) * 0.13, bg); lf.scale.set(0.28, 1.1, 0.6); lf.rotation.set(Math.sin(i * 2.4) * 0.6, i, -Math.cos(i * 2.4) * 0.6); } }
  const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), new THREE.MeshBasicMaterial({ map: ticketT, side: THREE.DoubleSide, toneMapped: false })); tick.position.set(0, -0.62, 0); tick.rotation.z = PI; arms[1].add(tick); const tick2 = tick.clone(); arms[0].add(tick2);
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, tick, tick2, s: o.s || 1, seed: o.seed || 0 });
}
const wrap = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
function pose(u, o) { // o: pos, yaw, sit 0..1, walk phase or null, armL/armR [z-raise, forward], mood, win, tilt, roll, vis, ticket
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk + (o.kick || 0); u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk - (o.kick || 0); if (o.walk != null) u.body.position.y += 0.05 * Math.abs(Math.cos(o.walk));
  const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const w = !!o.win, wl = w && o.win < 0; u.legs.forEach(l => l.visible = !w); if (u.bagG) u.bagG.visible = !w; u.tick.visible = !!o.ticket && (!w || wl); u.tick2.visible = !!o.ticket && w && !wl; if (u.crate) u.crate.visible = !!o.crate;
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.38 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.07 * sh; b.rotation.z = (i ? -1 : 1) * (o.mood === 'sorry' ? 0.45 : 0.05); });
  u.smile.visible = !sh && o.mood !== 'sorry'; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * sh, sh ? 1.5 : 0.5, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}


const WAITER = makePerson({ skin: SKIN[0], shirt: '#ffffff', pants: '#1c1c22', tie: '#1c1c22', hair: '#2a1d14', brow: '#2a1d14', tache: true, hairStyle: 'short', seed: 3, s: 1.0 });
{ const ap = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.03), STD('#1c1c22', { roughness: 0.8 })); ap.position.set(0, 0.5, 0.25); WAITER.torsoG.add(ap); }
const GUESTS = [
  [makePerson({ skin: SKIN[2], shirt: '#2f7bff', pants: '#30343c', hair: '#3a2a1c', hairStyle: 'long', seed: 11 }), -3.2 + 0.68 * Math.cos(0.9 + PI), -10.6 + 0.68 * Math.sin(0.9 + PI)],
  [makePerson({ skin: SKIN[4], shirt: '#e2453c', pants: '#30343c', hair: '#d9b45a', hairStyle: 'bun', glasses: true, seed: 12 }), 3.4 + 0.68 * Math.cos(0.9 + PI), -10.8 + 0.68 * Math.sin(0.9 + PI)],
  [makePerson({ skin: SKIN[1], shirt: '#ffd60a', pants: '#30343c', hair: '#7d7f86', hairStyle: 'bald', tache: true, seed: 13, fat: 1.15 }), -6.2 + 0.68 * Math.cos(0.9 + PI), -8.4 + 0.68 * Math.sin(0.9 + PI)],
  [makePerson({ skin: SKIN[3], shirt: '#8e4ec6', pants: '#30343c', hair: '#1c1c22', hairStyle: 'short', seed: 14 }), 6.4 + 0.68 * Math.cos(0.9 + PI), -8.2 + 0.68 * Math.sin(0.9 + PI)]];
const OWNER = makePerson({ skin: SKIN[0], shirt: '#e2453c', pants: '#2a2f3a', hair: '#1c1c22', brow: '#1c1c22', tache: true, hairStyle: 'short', glasses: true, seed: 21, fat: 1.2 });
const PILOT = makePerson({ skin: SKIN[5], shirt: '#2f6b3a', pants: '#30343c', hair: '#3a2a1c', beanie: '#e2453c', seed: 31 });
// tray + cake
const TRAY = grp(); add(new THREE.CylinderGeometry(0.2, 0.2, 0.015, 28), STD('#c9ced6', { metalness: 0.9, roughness: 0.25 }), 0, 0, 0, TRAY);
const CAKE = grp(); { const sponge = STD('#f2b6c8', { roughness: 0.7 }), cream = STD('#fffaf0', { roughness: 0.45 }), cherry = STD('#d0102a', { roughness: 0.2 });
  add(new THREE.CylinderGeometry(0.14, 0.14, 0.07, 28), sponge, 0, 0.035, 0, CAKE); add(new THREE.CylinderGeometry(0.143, 0.143, 0.018, 28), cream, 0, 0.044, 0, CAKE);
  add(new THREE.CylinderGeometry(0.145, 0.145, 0.03, 28), cream, 0, 0.085, 0, CAKE);
  for (let i = 0; i < 8; i++) { const d = add(new THREE.SphereGeometry(0.028, 12, 8), cream, Math.cos(i * PI / 4) * 0.11, 0.105, Math.sin(i * PI / 4) * 0.11, CAKE); d.scale.y = 0.8; }
  add(new THREE.SphereGeometry(0.03, 14, 10), cherry, 0, 0.13, 0, CAKE); const st = add(new THREE.CylinderGeometry(0.003, 0.003, 0.05, 4), STD('#3f6a2a'), 0.008, 0.165, 0, CAKE); st.rotation.z = -0.3; }
// cream splat ring (appears on the pigeon)
const SPLAT = grp(); { const cream = STD('#fffaf0', { roughness: 0.45 }); for (let i = 0; i < 9; i++) { const d = add(new THREE.SphereGeometry(0.035, 10, 8), cream, Math.cos(i * 0.7) * 0.12, -0.02 - (i % 3) * 0.03, Math.sin(i * 0.7) * 0.12, SPLAT); d.scale.set(1, 1.6, 1); } }

// ================= dog =================
const DOG = grp(); DOG.scale.setScalar(0.85); const DB = grp(DOG); // DOG at the floor, faces +x; DB = body (squash/jump)
const furM = STD('#d9a35f', { roughness: 0.85 }), fur2 = STD('#a8733c', { roughness: 0.85 }), noseM = STD('#1a1a1e', { roughness: 0.3 });
const dogParts = {};
{ const bd = add(new THREE.CapsuleGeometry(0.16, 0.36, 8, 16), furM, 0, 0.3, 0, DB); bd.rotation.z = PI / 2; bd.scale.set(1, 1, 0.92);
  const hd = grp(DB); hd.position.set(0.34, 0.42, 0); dogParts.head = hd;
  add(new THREE.SphereGeometry(0.15, 20, 14), furM, 0, 0, 0, hd); const sn = add(new THREE.SphereGeometry(0.09, 16, 10), STD('#efd2a8', { roughness: 0.8 }), 0.13, -0.04, 0, hd); sn.scale.set(1.2, 0.8, 1);
  add(new THREE.SphereGeometry(0.035, 12, 8), noseM, 0.235, -0.01, 0, hd);
  const eyes = []; for (const s of [-1, 1]) { const e = grp(hd); e.position.set(0.1, 0.05, s * 0.075); const w = add(new THREE.SphereGeometry(0.045, 14, 10), whiteM, 0, 0, 0, e); const p = add(new THREE.SphereGeometry(0.022, 12, 8), blackM, 0.024, 0, 0, e); p.scale.x = 0.6; const hl = add(new THREE.SphereGeometry(0.007, 6, 4), STD('#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.5 }), 0.04, 0.012, 0.006, e);
    const lid = add(new THREE.SphereGeometry(0.049, 14, 10, 0, PI * 2, 0, PI / 2), fur2, 0, 0, 0, e); lid.rotation.z = -PI / 2 + 0.05; e.userData = { w, p, lid, hl }; eyes.push(e); }
  dogParts.eyes = eyes;
  const ears = []; for (const s of [-1, 1]) { const ep = grp(hd); ep.position.set(-0.02, 0.1, s * 0.11); const ea = add(new THREE.SphereGeometry(0.07, 12, 8), fur2, 0, -0.08, s * 0.02, ep); ea.scale.set(0.6, 1.4, 0.35); ears.push(ep); } dogParts.ears = ears;
  const legs = []; for (const [x, z] of [[0.2, -0.09], [0.2, 0.09], [-0.2, -0.09], [-0.2, 0.09]]) { const lp = grp(DB); lp.position.set(x, 0.24, z); const lg = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), furM, 0, -0.12, 0, lp); const pw = add(new THREE.SphereGeometry(0.05, 10, 8), STD('#efd2a8'), 0.02, -0.23, 0, lp); pw.scale.set(1.3, 0.6, 1); legs.push(lp); } dogParts.legs = legs;
  const tl = grp(DB); tl.position.set(-0.33, 0.36, 0); const tg = add(new THREE.CapsuleGeometry(0.03, 0.16, 4, 8), fur2, -0.06, 0.06, 0, tl); tg.rotation.z = 0.9; dogParts.tail = tl;
  const col = add(new THREE.TorusGeometry(0.105, 0.018, 8, 20), STD('#e2453c'), -0.1, -0.07, 0, hd); col.rotation.y = PI / 2; col.rotation.x = 0.0; col.rotation.z = 0.3; }
const DOGPATH = [[tWoke + 0.55, 0.05, -8.0], [tWoke + 0.85, 0.55, -7.2], [tTrip, 1.55, -5.6], [tTrip + 0.5, 2.7, -4.2], [tTrip + 1.6, 5.5, -0.5], [tTrip + 3.5, 11, 6]];
function dogUpdate(t) {
  const lt = LT(t); const awake = lt > tWoke; const sh = awake ? ramp(lt, tWoke, tWoke + 0.12) : 0;
  let pos, yaw = -1.0, run = 0, y = 0, sq = 1, pitch = 0;
  if (lt < tWoke + 0.55) { pos = V3(0.05, 0, -8.0);
    const j = clamp((lt - tWoke - 0.12) / 0.4); if (lt > tWoke + 0.12) { y = 0.14 * Math.sin(PI * Math.min(1, j * 1.6)) * (j < 0.62 ? 1 : 0); sq = j < 0.08 ? 0.75 : 1 + 0.18 * Math.sin(PI * j); }
    if (!awake) { const br = 0.02 * Math.sin(lt * 2 * PI / (TOTAL / 16)); sq = 1 + br; } }
  else { const k = DOGPATH; let p = kf(k.map(a => [a[0], a[1], 0, a[2]]), lt), p2 = kf(k.map(a => [a[0], a[1], 0, a[2]]), lt + 0.05); pos = p; yaw = Math.atan2(-(p2.z - p.z), p2.x - p.x); run = 1; y = 0.08 * Math.abs(Math.sin(lt * 16)); }
  DOG.position.copy(pos); DOG.rotation.y = yaw; DB.position.y = y; DB.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq));
  const sleep = !awake; DB.position.y += sleep ? -0.16 : 0; DB.rotation.z = sleep ? 0 : pitch;
  dogParts.legs.forEach((l, i) => { l.rotation.z = sleep ? (i < 2 ? 1.35 : -1.35) : run ? Math.sin(lt * 16 + (i % 2 ? 0 : PI) + (i < 2 ? 0 : 0.7)) * 0.9 : (y > 0.05 ? (i < 2 ? 0.6 : -0.6) : 0); });
  dogParts.head.position.set(sleep ? 0.38 : 0.34, sleep ? 0.27 : 0.45, 0); dogParts.head.rotation.z = sleep ? -0.15 : run ? 0.1 : 0.25 * sh;
  const es = 1 + 0.55 * sh * (run ? 0.6 : 1); dogParts.eyes.forEach(e => { e.scale.setScalar(es); e.userData.lid.rotation.z = sleep ? -PI / 2 + 0.05 : -PI / 2 - 1.5; e.userData.p.position.x = 0.024; e.userData.hl.visible = !sleep; });
  dogParts.ears.forEach((e, i) => { e.rotation.x = (i ? -1 : 1) * (sleep ? 0.9 : 0.25 + 0.9 * sh * (run ? 0.3 + 0.2 * Math.sin(lt * 16) : 1)); e.rotation.z = sleep ? 0.3 : -0.4 * sh; });
  dogParts.tail.rotation.y = run ? Math.sin(lt * 22) * 0.6 : 0; dogParts.tail.rotation.z = sleep ? -0.6 : 0.2;
}
function bumpTable(t) { const u = t - (tWoke + 0.28); return (u > 0 && u < 0.5) ? 0.05 * Math.exp(-u * 9) * Math.abs(Math.cos(u * 30)) : 0; }

// ================= pigeons =================
const NP = 500; const HPG = V3(-3.4, 0, 4.0); // hero pigeon spot
const pigM = { body: STD('#8f96a3', { roughness: 0.8 }), head: STD('#7c8494', { roughness: 0.8 }), neck: STD('#5c8f78', { roughness: 0.35, metalness: 0.4 }), wing: STD('#9aa1ad', { roughness: 0.8 }), dark: STD('#454a54', { roughness: 0.8 }), beak: STD('#2a2a2e'), foot: STD('#e27b86') };
const PG = []; { const R = rng(31); while (PG.length < NP) { const a = R() * 2 * PI, r = Math.sqrt(R()) * 7.5; const x = -6 + Math.cos(a) * r * 0.9, z = 3.5 + Math.sin(a) * r * 0.85;
  if (Math.hypot(x - HPG.x, z - HPG.z) < 1.5) continue; if (z > HPG.z && Math.abs(x - HPG.x - (z - HPG.z) * 0.3) < 1.3) continue; if (x > -1.6) continue; PG.push({ g: V3(x, 0, z), yaw: R() * 2 * PI, ph: R() * 10, to: tTook - 0.08 + R() * 0.42, o: V3((R() - 0.5) * 8.5, 0.3 + R() * 4.6, (R() - 0.5) * 8.5), sc: 0.9 + R() * 0.25, k: R() }); } }
// swarm offsets around the basket must not cover the basket front (camera side +z): push them sideways / below
{ const cd = V3(4.5, 0, 7.5).normalize(), pr = V3(cd.z, 0, -cd.x); PG.forEach(p => { const a = p.o.x * cd.x + p.o.z * cd.z, b = p.o.x * pr.x + p.o.z * pr.z; if (a > -1.0 && Math.abs(b) < 2.3 && p.o.y < 3.6) { const nb = Math.sign(b || 1) * (2.3 + Math.abs(b) * 0.6); p.o.x += pr.x * (nb - b); p.o.z += pr.z * (nb - b); } }); }
const PARTS = {
  body: [new THREE.SphereGeometry(1, 10, 8), pigM.body, (m) => m.makeTranslation(0, 0.15, -0.02).multiply(new THREE.Matrix4().makeScale(0.1, 0.095, 0.16))],
  head: [new THREE.SphereGeometry(1, 8, 6), pigM.head, (m) => m.makeTranslation(0, 0.27, 0.11).multiply(new THREE.Matrix4().makeScale(0.06, 0.06, 0.065))],
  neck: [new THREE.SphereGeometry(1, 8, 6), pigM.neck, (m) => m.makeTranslation(0, 0.21, 0.075).multiply(new THREE.Matrix4().makeScale(0.07, 0.065, 0.07))],
  beak: [new THREE.ConeGeometry(1, 1, 5).rotateX(PI / 2), pigM.beak, (m) => m.makeTranslation(0, 0.262, 0.18).multiply(new THREE.Matrix4().makeScale(0.014, 0.012, 0.045))],
  tail: [new THREE.BoxGeometry(1, 1, 1), pigM.dark, (m) => m.makeTranslation(0, 0.14, -0.2).multiply(new THREE.Matrix4().makeRotationX(-0.25)).multiply(new THREE.Matrix4().makeScale(0.11, 0.02, 0.12))] };
const pigIM = {}; for (const [k, [geo, mat]] of Object.entries(PARTS)) { const m = new THREE.InstancedMesh(geo, mat, NP); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); pigIM[k] = m; }
const wingGeo = new THREE.SphereGeometry(1, 10, 6); const wingIM = [0, 1].map(() => { const m = new THREE.InstancedMesh(wingGeo, pigM.wing, NP); m.castShadow = true; m.frustumCulled = false; scene.add(m); return m; });
const partLocal = {}; for (const [k, [, , f]] of Object.entries(PARTS)) partLocal[k] = f(new THREE.Matrix4());
const _M = new THREE.Matrix4(), _M2 = new THREE.Matrix4(), _Q = new THREE.Quaternion(), _E = new THREE.Euler(), _S = V3(1, 1, 1), _P = V3(0, 0, 0);
function wingMat(side, flap, fold) { // side -1/1
  if (fold > 0.5) return new THREE.Matrix4().makeTranslation(side * 0.085, 0.165, -0.04).multiply(new THREE.Matrix4().makeRotationY(side * 0.08)).multiply(new THREE.Matrix4().makeScale(0.035, 0.075, 0.15));
  return new THREE.Matrix4().makeTranslation(side * 0.06, 0.19, 0.0).multiply(new THREE.Matrix4().makeRotationZ(side * flap)).multiply(new THREE.Matrix4().makeTranslation(side * 0.19, 0, -0.02)).multiply(new THREE.Matrix4().makeScale(0.2, 0.018, 0.1));
}
function pigeonState(p, t, B) { // returns {pos, yaw, pitch, fly, flap}
  if (t < p.to) { const pk = Math.max(0, Math.sin(t * 2.3 + p.ph)) ** 8; return { pos: p.g, yaw: p.yaw + 0.3 * Math.sin(t * 0.7 + p.ph), pitch: 0.55 * pk, fly: 0, flap: 0 }; }
  const tar = B.clone().add(p.o); const u = clamp((t - p.to) / (1.3 + 0.9 * p.k));
  const c1 = p.g.clone().add(V3(0, 3.5 + 2 * p.k, 0)); const e = easeOut(u); const a = p.g.clone().lerp(c1, e), b = c1.clone().lerp(tar, e); const pos = a.lerp(b, e);
  const flut = V3(Math.sin(t * 3 + p.ph) * 0.35, Math.sin(t * 4.3 + p.ph * 2) * 0.3, Math.cos(t * 3.4 + p.ph) * 0.35).multiplyScalar(u);
  pos.add(flut); const d = tar.clone().sub(p.g); const yaw = u < 1 ? Math.atan2(d.x, d.z) : Math.atan2(-B.x + pos.x, -B.z + pos.z) + PI;
  return { pos, yaw, pitch: -0.6 * (1 - u) - 0.15, fly: 1, flap: 0.9 * Math.sin(t * (28 + 6 * p.k) + p.ph * 3) };
}
// hero pigeon (big eyes, gets the cake)
const HP = grp(); const HPB = grp(HP);
const hpEyes = [];
{ const b = add(new THREE.SphereGeometry(1, 20, 14), pigM.body, 0, 0.15, -0.02, HPB); b.scale.set(0.1, 0.095, 0.16); const hd = grp(HPB); hd.position.set(0, 0.27, 0.11); HP.userData.head = hd;
  const h = add(new THREE.SphereGeometry(0.065, 18, 12), pigM.head, 0, 0, 0, hd); const nk = add(new THREE.SphereGeometry(1, 14, 10), pigM.neck, 0, -0.06, -0.035, hd); nk.scale.set(0.07, 0.065, 0.07);
  const bk = add(new THREE.ConeGeometry(0.014, 0.05, 8), pigM.beak, 0, -0.008, 0.075, hd); bk.rotation.x = PI / 2; add(new THREE.SphereGeometry(0.012, 8, 6), whiteM, 0, 0.006, 0.058, hd);
  for (const s of [-1, 1]) { const e = grp(hd); e.position.set(s * 0.042, 0.018, 0.035); add(new THREE.SphereGeometry(0.026, 14, 10), whiteM, 0, 0, 0, e); const ir = add(new THREE.SphereGeometry(0.017, 12, 8), STD('#ff8c1a', { roughness: 0.3 }), s * 0.006, 0, 0.012, e); add(new THREE.SphereGeometry(0.009, 10, 6), blackM, s * 0.008, 0, 0.022, e); hpEyes.push(e); }
  for (const s of [-1, 1]) { const bar = add(new THREE.BoxGeometry(0.01, 0.02, 0.06), pigM.dark, s * 0.118, 0.16, -0.08, HPB); }
  const tl = add(new THREE.BoxGeometry(0.11, 0.02, 0.12), pigM.dark, 0, 0.14, -0.2, HPB); tl.rotation.x = -0.25;
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.008, 0.008, 0.07, 5), pigM.foot, s * 0.03, 0.035, 0.0, HPB);
  HP.position.copy(HPG); HP.rotation.y = 0.35; HP.scale.setScalar(1.15); }
const HPWING = [0, 1].map(s => { const m = new THREE.Mesh(wingGeo, pigM.wing); m.castShadow = true; HPB.add(m); return m; });


// ================= hot-air balloon =================
const BAL = grp(); const ENV = grp(BAL);
const goreT = canvasTex(1024, 64, (g, w, h) => { const cols = ['#e2453c', '#ffd60a', '#2f7bff', '#ffffff', '#ff8a3d', '#2fb36a']; for (let i = 0; i < 12; i++) { g.fillStyle = cols[i % 6]; g.fillRect(i * w / 12, 0, w / 12 + 1, h); } g.fillStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 12; i++) g.fillRect(i * w / 12, 0, 3, h); });
{ const prof = [[0.85, 3.2], [1.5, 4.1], [3.1, 5.9], [4.7, 7.8], [5.7, 9.5], [6.05, 11], [5.85, 12.6], [5.05, 14.2], [3.6, 15.6], [1.8, 16.4], [0.01, 16.7]].map(([r, y]) => new THREE.Vector2(r, y));
  const eg = new THREE.LatheGeometry(prof, 36); const em = new THREE.Mesh(eg, STD('#ffffff', { map: goreT, roughness: 0.55, side: THREE.DoubleSide })); em.castShadow = true; em.receiveShadow = true; ENV.add(em);
  const wick = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9a6a35'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 16) for (let x = 0; x < w; x += 16) { g.fillStyle = (x / 16 + y / 16) % 2 ? '#b98547' : '#7d5428'; g.fillRect(x + 1, y + 1, 14, 14); } }, true);
  const bm = STD('#ffffff', { map: wick, roughness: 0.9 }); add(new THREE.BoxGeometry(1.3, 1.1, 1.3), bm, 0, 0.55, 0, BAL);
  const rim = STD('#4a2e18', { roughness: 0.7 }); for (const [x, z, w, d] of [[0, 0.66, 1.42, 0.12], [0, -0.66, 1.42, 0.12], [0.66, 0, 0.12, 1.42], [-0.66, 0, 0.12, 1.42]]) add(new THREE.BoxGeometry(w, 0.12, d), rim, x, 1.12, z, BAL);
  const rp = STD('#d8c8a8', { roughness: 0.9 }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const a = V3(sx * 0.6, 1.15, sz * 0.6), b = V3(sx * 0.62, 3.25, sz * 0.62); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, a.distanceTo(b), 5), rp); c.position.copy(a).add(b).multiplyScalar(0.5); c.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); BAL.add(c); }
  add(new THREE.CylinderGeometry(0.22, 0.28, 0.35, 12), STD('#9aa0a8', { metalness: 0.8, roughness: 0.3 }), 0, 2.45, 0, BAL); }
const STAKE = V3(-15.5, 0, 6.2); { add(new THREE.CylinderGeometry(0.08, 0.1, 0.6, 8), woodM, STAKE.x, 0.3, STAKE.z, scene); }
const TETHER = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1, 5), STD('#d8c8a8', { roughness: 0.9 })); TETHER.castShadow = true; scene.add(TETHER);
const ROPE = new THREE.Mesh(new THREE.BufferGeometry(), STD('#d8c8a8', { roughness: 0.9 })); ROPE.castShadow = true; scene.add(ROPE);
const HOOK = grp(); { const hm = STD('#8a9098', { metalness: 0.9, roughness: 0.3 }); add(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), hm, 0, -0.35, 0, HOOK); for (let i = 0; i < 3; i++) { const p = grp(HOOK); p.rotation.y = i * 2 * PI / 3; const a = add(new THREE.TorusGeometry(0.28, 0.05, 6, 12, PI * 0.9), hm, 0.28, -0.7, 0, p); a.rotation.z = PI * 1.0; } }
const BKEYS = () => { const c = coneTip(tHook); return [[0, -15, 0, 3], [tLift, -15, 0, 3], [tLift + 0.9, -14.7, 3.6, 3.3], [tEarly, -12.4, 10.5, 4.2], [tHook - 1.0, -4.4, 17.6, 7.2], [tHook, c.x - 0.6, c.y + 15.8, c.z - 0.6], [tHook + 0.7, 0.1, 22.8, vanZraw(tHook + 0.7) + 1.6], [tRel, 0.3, 24.8, vanZraw(tRel) + 2.2], [tRel + 3, 1.5, 33, vanZraw(tRel) + 14], [TOTAL + 1, 8, 75, 80]]; };
let BK = null; const Bp = t => kf(BK, t);
const ROPE_L = 17.5;
function ropeEnd(t, top) { // free-hanging end with lag (pure function of t)
  const v = Bp(t + 0.05).sub(Bp(t - 0.05)).multiplyScalar(10); const L = ROPE_L * ramp(t, tRopeOut, tRopeOut + 0.7);
  return top.clone().add(V3(-v.x * 0.35 + 0.6 * Math.sin(t * 1.7), -L, -v.z * 0.35 + 0.5 * Math.cos(t * 1.3))); }
function ropePts(t) {
  const top = Bp(t).add(V3(0, 0.02, 0)); const L = ROPE_L * ramp(t, tRopeOut, tRopeOut + 0.7); if (L < 0.2) return null;
  let end = ropeEnd(t, top); const ct = coneTip(t); let taut = 0;
  if (t > tHook - 0.6 && t < tHook) end.lerp(ct, smooth((t - (tHook - 0.6)) / 0.6));
  else if (t >= tHook && t < tRel) { end = ct; taut = 1; }
  else if (t >= tRel && t < tRel + 0.7) { end = ct.clone().lerp(ropeEnd(t, top), smooth((t - tRel) / 0.7)); taut = 1 - smooth((t - tRel) / 0.7); }
  const pts = []; const n = 24; const D = top.distanceTo(end); const sag = Math.max(0, ROPE_L - D) * 0.45 * (1 - taut) + 0.3 * (1 - taut);
  for (let i = 0; i <= n; i++) { const u = i / n; const p = top.clone().lerp(end, u); p.y -= sag * 4 * u * (1 - u) * 0; const sw = V3(Math.sin(u * 3 + t * 2) * 0.25 * (1 - taut), 0, 0); p.add(sw.multiplyScalar(u)); pts.push(p); }
  return { pts, end, top };
}

// ================= ice-cream van =================
const VAN = grp(); const VB = grp(VAN); const vanWheels = [];
const vanSideT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#fff7fb'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff8fb1'; g.fillRect(0, h * 0.68, w, h * 0.32); g.fillStyle = '#8fe0c8'; g.fillRect(0, h * 0.62, w, h * 0.07);
  g.fillStyle = '#e2306a'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ICE CREAM', w * 0.5, h * 0.36, w * 0.8);
  for (const x of [0.08, 0.92]) { g.fillStyle = '#e6a95a'; g.beginPath(); g.moveTo(w * x - 26, h * 0.32); g.lineTo(w * x + 26, h * 0.32); g.lineTo(w * x, h * 0.6); g.closePath(); g.fill(); g.fillStyle = '#ffb3cf'; g.beginPath(); g.arc(w * x, h * 0.27, 28, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w * x - 8, h * 0.2, 18, 0, 7); g.fill(); } });
{ const bodyM = STD('#fff7fb', { roughness: 0.35 }), sideM = STD('#ffffff', { map: vanSideT, roughness: 0.4 }), glassM = STD('#1d2a38', { roughness: 0.05, metalness: 0.8 }), trimM = STD('#2a2c30');
  const main = new THREE.Mesh(new THREE.BoxGeometry(2.25, 2.35, 4.0), [sideM, sideM, bodyM, bodyM, bodyM, bodyM]); main.position.set(0, 0.45 + 1.175, -0.65); main.castShadow = main.receiveShadow = true; VB.add(main);
  const cab = add(new THREE.BoxGeometry(2.2, 1.35, 1.3), bodyM, 0, 0.45 + 0.675, 2.0, VB); const cabTop = add(new THREE.BoxGeometry(2.2, 0.9, 0.7), bodyM, 0, 1.8 + 0.4, 1.7, VB);
  const ws = add(new THREE.BoxGeometry(2.0, 0.05, 1.05), glassM, 0, 2.12, 2.3, VB); ws.rotation.x = -0.9;
  for (const s of [-1, 1]) { const sw = add(new THREE.BoxGeometry(0.03, 0.6, 0.9), glassM, s * 1.11, 1.65, 1.9, VB); }
  add(new THREE.BoxGeometry(2.3, 0.3, 0.2), trimM, 0, 0.55, 2.7, VB); add(new THREE.BoxGeometry(2.3, 0.3, 0.2), trimM, 0, 0.55, -2.7, VB);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.13, 12, 8), STD('#fffbe8', { emissive: '#fff3b0', emissiveIntensity: 0.5 }), s * 0.75, 1.0, 2.66, VB);
  const win_ = add(new THREE.BoxGeometry(0.04, 0.85, 1.7), STD('#3a2a2a'), 1.13, 2.05, -0.7, VB); const awn = add(new THREE.BoxGeometry(0.6, 0.04, 1.9), STD('#ffffff', { map: awnT }), 1.4, 2.62, -0.7, VB); awn.rotation.z = -0.35;
  const coneM = STD('#e2a85a', { roughness: 0.8 }); const cn = add(new THREE.ConeGeometry(0.55, 1.4, 20), coneM, 0, 2.8 + 0.7, -0.6, VB); cn.rotation.x = PI;
  add(new THREE.SphereGeometry(0.62, 20, 14), STD('#ffb3cf', { roughness: 0.6 }), 0, 4.25, -0.6, VB); add(new THREE.SphereGeometry(0.5, 20, 14), STD('#fff4e0', { roughness: 0.6 }), 0.05, 4.85, -0.6, VB); add(new THREE.SphereGeometry(0.17, 14, 10), STD('#d0102a', { roughness: 0.2 }), 0.05, 5.42, -0.6, VB);
  for (const [x, z] of [[-1.02, 1.75], [1.02, 1.75], [-1.02, -1.75], [1.02, -1.75]]) { const w = makeWheel(0.42, 0.3); w.position.set(x, 0.42, z); VAN.add(w); vanWheels.push(w); } }
const CONE_TIP_L = V3(0.05, 5.25, -0.6);
function vanPose(t) { const z = vanZ(t); const yf = HG(z + 1.75), yb = HG(z - 1.75); return { z, y: (yf + yb) / 2, pitch: Math.atan((yb - yf) / 3.5) }; }
function coneTip(t) { const p = vanPose(t); const v = CONE_TIP_L.clone().applyEuler(new THREE.Euler(p.pitch, 0, 0)); return V3(0, p.y, p.z).add(v); }
BK = BKEYS();

// ================= main road cars =================
const CARS = [{ c: '#2f7bff', z: 129.6, dir: 1, stop: -7.0, v: 13, tb: tAcross - 0.15 }, { c: '#ffc400', z: 129.6, dir: 1, stop: -13.6, v: 13, tb: tAcross - 0.05 },
  { c: '#e2453c', z: 134.4, dir: -1, stop: 7.0, v: 12, tb: tAcross - 0.1 }, { c: '#22a06b', z: 134.4, dir: -1, stop: 13.8, v: 12, tb: tAcross + 0.05 }];
CARS.forEach(c => { c.g = makeCar(c.c); c.T = 0.8; c.D = c.v * c.T / 2; c.xb = c.stop - c.dir * c.D; });
function carX(c, t) { if (t < c.tb) return c.xb - c.dir * c.v * (c.tb - t); const u = Math.min(t - c.tb, c.T); return c.xb + c.dir * (c.v * u - 0.5 * c.v / c.T * u * u); }

// ================= fireworks shop =================
const SHOP = grp(); SHOP.position.set(0, -14, ZS);
const shopT = canvasTex(1024, 512, (g, w, h) => drawShop(g, w, h, false)), shopT2 = canvasTex(1024, 512, (g, w, h) => drawShop(g, w, h, true));
function drawShop(g, w, h, broken) { const X = m => (m + 8) / 16 * w, Y = m => h - m / 8 * h;
  g.fillStyle = '#2b2350'; g.fillRect(0, 0, w, h); for (let i = 0; i < 60; i++) { g.fillStyle = ['#ffd60a', '#ff5ea8', '#5ee0ff'][i % 3]; const x = hash(i) * w, y = hash(i + 9) * h * 0.25; g.beginPath(); g.arc(x, y + 4, 3, 0, 7); g.fill(); }
  g.fillStyle = '#e2453c'; g.fillRect(0, Y(7.4), w, Y(5.3) - Y(7.4)); g.fillStyle = '#ffd60a'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#7a1010'; g.strokeText('FIREWORKS', w / 2, Y(6.33), w * 0.94); g.fillText('FIREWORKS', w / 2, Y(6.33), w * 0.94);
  g.fillStyle = '#ffd9a0'; g.fillRect(X(-6.6), Y(4.7), X(4.3) - X(-6.6), Y(0.7) - Y(4.7));
  if (!broken) { for (let r = 0; r < 3; r++) for (let i = 0; i < 9; i++) { const x = X(-6.1 + i * 1.18), y = Y(1.2 + r * 1.15); const c = ['#e2453c', '#2f7bff', '#2fb36a', '#ff8a3d', '#a855f7'][(i + r) % 5]; g.fillStyle = c; g.fillRect(x - 9, y - 70, 18, 70); g.fillStyle = '#ffd60a'; g.beginPath(); g.moveTo(x - 12, y - 70); g.lineTo(x + 12, y - 70); g.lineTo(x, y - 95); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(X(-6.4), Y(4.5), 40, Y(1.0) - Y(4.5)); g.fillStyle = '#ffd60a'; g.beginPath(); g.arc(X(2.8), Y(3.8), 52, 0, 7); g.fill(); g.fillStyle = '#e2453c'; g.font = '900 38px Inter'; g.fillText('SALE', X(2.8), Y(3.8)); }
  else { g.fillStyle = '#14101e'; g.fillRect(X(-6.6), Y(4.7), X(4.3) - X(-6.6), Y(0.7) - Y(4.7)); g.strokeStyle = '#d8eefa'; g.lineWidth = 6; for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; g.beginPath(); g.moveTo(X(-1.2), Y(2.4)); g.lineTo(X(-1.2) + Math.cos(a) * 300, Y(2.4) + Math.sin(a) * 200); g.stroke(); } }
  g.fillStyle = '#5a3a22'; g.fillRect(X(5.0), Y(3.2), X(7.0) - X(5.0), Y(0) - Y(3.2)); g.fillStyle = '#ffd60a'; g.beginPath(); g.arc(X(6.6), Y(1.6), 6, 0, 7); g.fill(); }
const shopFacadeM = L('#ffffff', { map: shopT });
{ const b = new THREE.Mesh(new THREE.BoxGeometry(16, 8, 12), [L('#3a3266'), L('#3a3266'), L('#2a2448'), L('#2a2448'), L('#3a3266'), shopFacadeM]); b.position.set(0, 4, 6); b.castShadow = b.receiveShadow = true; SHOP.add(b); }
const ROOF = grp(SHOP); { add(new THREE.BoxGeometry(16.6, 0.5, 12.6), STD('#e2453c', { roughness: 0.6 }), 0, 0, 0, ROOF); for (const x of [-6, 0, 6]) { const c = add(new THREE.ConeGeometry(0.5, 1.6, 12), STD('#ffd60a'), x, 1.05, -5.4, ROOF); } }
for (const s of [-1, 1]) house(s * 14.5, ZS + 4.5, -2, -14 - 3.2, s > 0 ? 2 : 5, 9, 12);

// ================= sparkle points (rocket trails, firework bursts, fizz) =================
const PT_N = 14000; const ptPos = new Float32Array(PT_N * 3), ptCol = new Float32Array(PT_N * 4), ptSize = new Float32Array(PT_N);
const ptGeo = new THREE.BufferGeometry(); ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3)); ptGeo.setAttribute('acol', new THREE.BufferAttribute(ptCol, 4)); ptGeo.setAttribute('size', new THREE.BufferAttribute(ptSize, 1));
const ptMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  vertexShader: 'attribute float size; attribute vec4 acol; varying vec4 vC; void main(){ vC = acol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(size * 960.0 / max(0.1, -mv.z), 0.0, 160.0); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying vec4 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = length(d) * 2.0; if (r > 1.0) discard; float a = pow(1.0 - r, 1.6); vec3 c = mix(vC.rgb, vec3(1.0), smoothstep(0.3, 0.0, r) * 0.45); gl_FragColor = vec4(c * 1.6, vC.a * a); }' });
const PTS = new THREE.Points(ptGeo, ptMat); PTS.frustumCulled = false; PTS.renderOrder = 5; scene.add(PTS);
let ptK = 0; const _pc = new THREE.Color();
function pt(p, col, a, size) { if (ptK >= PT_N || a <= 0.01) return; ptPos[ptK * 3] = p.x; ptPos[ptK * 3 + 1] = p.y; ptPos[ptK * 3 + 2] = p.z; _pc.set(col); ptCol[ptK * 4] = _pc.r; ptCol[ptK * 4 + 1] = _pc.g; ptCol[ptK * 4 + 2] = _pc.b; ptCol[ptK * 4 + 3] = a; ptSize[ptK] = size; ptK++; }
const FWC = ['#ff3b30', '#ffd60a', '#39ff4a', '#2f7bff', '#ff5ea8', '#5ee0ff', '#ff9f0a', '#ffffff'];

// ================= the moon (made of cheese) =================
const MR = 160, MC = V3(0, 620, ZS + 1400);
const moonCan = document.createElement('canvas'); moonCan.width = moonCan.height = 1024; const mg = moonCan.getContext('2d');
const moonTex = new THREE.CanvasTexture(moonCan); moonTex.colorSpace = THREE.SRGBColorSpace;
const MOON = new THREE.Mesh(new THREE.SphereGeometry(MR, 48, 32), new THREE.MeshBasicMaterial({ map: moonTex, fog: false, toneMapped: false, transparent: true }));
{ const g = MOON.geometry, p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / (2 * MR), 0.5 + p.getY(i) / (2 * MR)); }
MOON.position.copy(MC); MOON.userData.noAO = true; scene.add(MOON);
const CRATERS = Array.from({ length: 26 }, (_, i) => [hash(i * 3) * 2 - 1, hash(i * 3 + 1) * 2 - 1, 0.04 + 0.11 * hash(i * 3 + 2) ** 2]).filter(c => Math.hypot(c[0], c[1]) < 0.85);
const HOLES = Array.from({ length: 34 }, (_, i) => [hash(i * 5 + 100) * 2 - 1, hash(i * 5 + 101) * 2 - 1, 0.035 + 0.1 * hash(i * 5 + 102) ** 1.5]).filter(c => Math.hypot(c[0], c[1]) < 0.88 && !(Math.abs(c[1] - 0.2) < 0.2 && Math.abs(Math.abs(c[0]) - 0.32) < 0.22));
const ROCK = []; { const R = rng(91); for (let i = 0; i < 150; i++) { const tl = tBoom + 0.06 + 0.6 * R() ** 1.4; const st = V3((R() - 0.5) * 11, -14 + 8.6, ZS + 1.5 + R() * 9);
  let dx, dy; do { dx = (R() * 2 - 1) * 0.8; dy = (R() * 2 - 1) * 0.8; } while (dx * dx + dy * dy > 0.64);
  const tg = MC.clone().add(V3(-dx * MR, dy * MR, -Math.sqrt(MR * MR - (dx * MR) ** 2 - (dy * MR) ** 2) * 0.98)); const ta = tMoonW - 0.3 + 0.55 * R();
  ROCK.push({ tl, st, tg, ta, dx, dy, c: FWC[i % FWC.length], w: (R() - 0.5) * 2, ph: R() * 6 }); } }
const rockPos = (r, t) => { const u = clamp((t - r.tl) / (r.ta - r.tl)); const s = Math.pow(u, 1.55); const p = r.st.clone().lerp(r.tg, s); p.x += r.w * 40 * Math.sin(PI * s) * (1 - s) + 1.2 * Math.sin(t * 9 + r.ph) * (1 - s); p.y += 30 * Math.sin(PI * s) * (1 - s); return p; };
const tCrust = tTurns + 0.3;
function drawMoon(t) {
  const W2 = 1024, cx = 512, cy = 512, R = 508; const g = mg; g.fillStyle = '#e49a12'; g.fillRect(0, 0, W2, W2);
  const cheese = () => { const gr = g.createRadialGradient(cx - 150, cy - 170, 60, cx, cy, R); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(0.6, '#ffd23f'); gr.addColorStop(1, '#e49a12'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
    for (const [x, y, r] of HOLES) { const X = cx + x * R, Y = cy - y * R, rr_ = r * R; const hg = g.createRadialGradient(X + rr_ * 0.25, Y + rr_ * 0.3, rr_ * 0.1, X, Y, rr_); hg.addColorStop(0, '#b86a00'); hg.addColorStop(0.8, '#d98a10'); hg.addColorStop(1, '#f6c030'); g.fillStyle = hg; g.beginPath(); g.ellipse(X, Y, rr_, rr_ * 0.9, 0.3, 0, 7); g.fill(); g.fillStyle = 'rgba(255,250,200,0.6)'; g.beginPath(); g.ellipse(X - rr_ * 0.3, Y - rr_ * 0.45, rr_ * 0.5, rr_ * 0.16, -0.2, 0, 7); g.fill(); } };
  cheese();
  const ca = 1 - smooth((t - tCrust) / 0.3); if (ca > 0) { // grey crust with holes punched by the rockets
    const c2 = moonCrust(); const cg = c2.getContext('2d'); cg.globalCompositeOperation = 'source-over'; cg.clearRect(0, 0, W2, W2); cg.drawImage(crustBase, 0, 0);
    cg.globalCompositeOperation = 'destination-out'; for (const r of ROCK) { const u = (t - r.ta) / 0.35; if (u <= 0) continue; const rad = (22 + 26 * hash(r.ph * 100 | 0)) * easeOut(clamp(u)); cg.beginPath(); cg.arc(cx - r.dx * R, cy - r.dy * R, rad, 0, 7); cg.fill(); }
    g.save(); g.globalAlpha = ca; g.drawImage(c2, 0, 0); g.restore(); }
  moonTex.needsUpdate = true;
}
let _crustC = null; const moonCrust = () => _crustC || (_crustC = Object.assign(document.createElement('canvas'), { width: 1024, height: 1024 }));
const crustBase = (() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); const cx = 512, cy = 512, R = 508;
  g.fillStyle = '#a9acb6'; g.fillRect(0, 0, 1024, 1024); const gr = g.createRadialGradient(cx - 150, cy - 170, 60, cx, cy, R); gr.addColorStop(0, '#fbfbf6'); gr.addColorStop(0.65, '#d9dade'); gr.addColorStop(1, '#a9acb6'); g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  for (const [x, y, r] of CRATERS) { const X = cx + x * R, Y = cy - y * R, rr_ = r * R; g.fillStyle = 'rgba(120,124,136,0.45)'; g.beginPath(); g.arc(X, Y, rr_, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = rr_ * 0.18; g.beginPath(); g.arc(X - rr_ * 0.05, Y - rr_ * 0.05, rr_ * 0.92, 3.3, 5.6); g.stroke(); }
  for (const [x, y, r] of [[-0.3, 0.25, 0.28], [0.2, -0.25, 0.22], [0.35, 0.3, 0.16]]) { g.fillStyle = 'rgba(140,144,156,0.35)'; g.beginPath(); g.ellipse(cx + x * R, cy - y * R, r * R, r * R * 0.8, 0.4, 0, 7); g.fill(); }
  return c; })();
// moon face (appears with the cheese): big eyes, lids, mouth
const MF = grp(); MF.position.copy(MC); const mfEyes = [];
const mBasic = c => new THREE.MeshBasicMaterial({ color: c, fog: false, toneMapped: false });
const zOn = (x, y) => -Math.sqrt(Math.max(0, MR * MR - x * x - y * y));
for (const s of [-1, 1]) { const x = s * 0.31 * MR, y = 0.2 * MR; const e = grp(MF); e.position.set(x, y, zOn(x, y) + 6);
  const w = new THREE.Mesh(new THREE.SphereGeometry(0.2 * MR, 24, 16), mBasic('#ffffff')); w.scale.set(1, 1.15, 0.45); e.add(w);
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.095 * MR, 18, 12), mBasic('#17171c')); p.position.z = -0.075 * MR; p.scale.z = 0.4; e.add(p);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.03 * MR, 10, 8), mBasic('#ffffff')); hl.position.set(0.03 * MR, 0.04 * MR, -0.11 * MR); e.add(hl);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.205 * MR, 24, 16, 0, PI * 2, 0, PI / 2), mBasic('#f1b62a')); lid.scale.set(1, 1.15, 0.47); e.add(lid);
  const ln = new THREE.Mesh(new THREE.TorusGeometry(0.2 * MR, 0.012 * MR, 6, 24, PI), mBasic('#8a5200')); ln.rotation.z = PI; ln.position.z = -0.095 * MR; ln.scale.set(1, 0.6, 1); e.add(ln);
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.26 * MR, 0.04 * MR, 0.04 * MR), mBasic('#8a5200')); br.position.set(0, 0.3 * MR, -0.05 * MR); e.add(br);
  e.userData = { w, p, hl, lid, ln, br, s }; mfEyes.push(e); }
const MOUTH = new THREE.Mesh(new THREE.SphereGeometry(0.11 * MR, 20, 14), mBasic('#6a2a10')); MOUTH.position.set(0, -0.3 * MR, zOn(0, -0.3 * MR) + 4); MOUTH.scale.set(1, 1.3, 0.3); MF.add(MOUTH);
const SMILE = new THREE.Mesh(new THREE.TorusGeometry(0.16 * MR, 0.025 * MR, 8, 24, PI), mBasic('#6a2a10')); SMILE.rotation.z = PI; SMILE.position.set(0, -0.22 * MR, zOn(0, -0.25 * MR) + 4); MF.add(SMILE);
MF.traverse(o => { o.userData.noAO = true; });
function moonFace(t) {
  const vis = t > tCrust + 0.05; MF.visible = vis; if (!vis) return;
  const open = ramp(t, tReally - 0.1, tReally + 0.08), shock = ramp(t, tCheese - 0.2, tCheese) * (1 - ramp(t, tCheese + 0.55, tCheese + 0.8)), wink = win(t, tCheese + 0.6, tCheese + 1.15, 0.12);
  mfEyes.forEach(e => { const u = e.userData; const closed = 1 - open; const wk = u.s > 0 ? wink : 0; const c = Math.max(closed, wk);
    u.lid.visible = c > 0.02; u.lid.rotation.x = lerp(1.9, -PI / 2, c); u.ln.visible = c > 0.95 && wk > 0.5;
    const es = 1 + 0.3 * shock; e.scale.setScalar(es); u.p.position.x = u.s * -0.01 * MR + 0.03 * MR * Math.sin(t * 2); u.br.position.y = (0.3 + 0.07 * shock) * MR; u.br.rotation.z = u.s * (0.15 - 0.3 * shock); });
  MOUTH.visible = t < tCheese + 0.62; MOUTH.scale.set(1 + 0.3 * shock, 1.3 + 0.6 * shock + 0.3 * open, 0.3); SMILE.visible = !MOUTH.visible;
}
// the crumb that falls from the moon
const BIGC = new THREE.Mesh(CRUMB.geometry, CRUMB.material); BIGC.castShadow = false; scene.add(BIGC);
const CR0 = MC.clone().add(V3(0.18 * MR, -0.955 * MR, -0.22 * MR)); const CR_END = V3(0.15, 7, -7.72);
function bigCrumbPos(t) { // pops off, then falls with acceleration towards the café
  if (t < tCrumb - 0.05) return { p: CR0.clone(), s: 9 };
  const u0 = t - (tCrumb - 0.05); if (t < tFell) { return { p: CR0.clone().add(V3(2 * u0, -14 * u0 * u0 - 3 * u0, -3 * u0)), s: 9 }; }
  const p1 = CR0.clone().add(V3(2 * (tFell - tCrumb + 0.05), -14 * (tFell - tCrumb + 0.05) ** 2 - 3 * (tFell - tCrumb + 0.05), -3 * (tFell - tCrumb + 0.05)));
  const u = clamp((t - tFell) / (tM0 - 0.05 - tFell)); const s_ = Math.pow(u, 2.1); const p = p1.clone().lerp(CR_END, s_); const alt = clamp((p.y - 8) / 500);
  return { p, s: 0.08 + 8.9 * Math.pow(alt, 1.1) };
}


// ================= bursts =================
const BURSTS = makeBursts([
  { p: [PIV.x + 0.02, 0.05, PIV.z + 0.06], t0: tClink, n: 6, col: '#e8e2d6', size: 0.08, spread: 0.15, up: 0.05, life: 0.5 },
  { p: [HPG.x, 0.45, HPG.z], t0: tSplat, n: 16, col: '#fffaf0', size: 0.09, spread: 0.35, up: 0.25, life: 0.6, grav: 0.6, op: 0.95 },
  { p: [-6, 0.4, 3.5], t0: tTook + 0.05, n: 40, col: '#b8bcc6', size: 0.25, spread: 6, up: 2.5, life: 1.4, op: 0.6 },
  { p: [0, -12.6, ZS - 0.6], t0: tCrash, n: 30, col: '#dfeaf2', size: 0.5, spread: 4, up: 2.5, life: 0.9, grav: 3, op: 0.9 },
  { p: [0, -12.8, ZS - 1], t0: tCrash + 0.02, n: 24, col: '#a49a8c', size: 3.2, spread: 5, up: 3, life: 1.6, op: 0.6 },
  { p: [0, -7, ZS + 6], t0: tBoom, n: 40, col: '#ffd08a', size: 7, spread: 10, up: 10, life: 1.0, op: 0.8 },
  { p: [0, -6, ZS + 6], t0: tBoom + 0.1, n: 36, col: '#6d6670', size: 9, spread: 14, up: 16, life: 2.6, op: 0.55 },
  { p: [MC.x, MC.y, MC.z - MR * 0.7], t0: tCrust, n: 30, col: '#9a9ca6', size: 34, spread: 230, up: 90, life: 1.1, grav: 40, op: 0.75 },
]);
const shopGlow = new THREE.PointLight('#ff9a3c', 0, 40, 1.2); scene.add(shopGlow);

// ================= person poses =================
function waiterUpdate(t) {
  const lt = LT(t);
  if (lt < tTrip) { pose(WAITER, { pos: V3(1.6 + (tTrip - lt) * 1.35, 0, -5.6), yaw: -PI / 2, walk: lt * 7.6, armR: [0.12, 1.3], mood: 'happy' }); }
  else { const u = lt - tTrip, k = easeIn(clamp(u / 0.6)), land = u > 0.6 ? 0.06 * Math.exp(-(u - 0.6) * 8) * Math.abs(Math.sin((u - 0.6) * 20)) : 0;
    pose(WAITER, { pos: V3(1.6 - 0.55 * smooth(u / 0.6), land, -5.6), yaw: -PI / 2, tilt: 1.42 * k, walk: null, armR: [0.4, 1.3 + 1.6 * k], armL: [0.4, 1.0 + 1.8 * k], kick: -0.6 * smooth(u / 0.3), mood: 'shock', nod: -0.5 * k }); }
  WAITER.g.updateMatrixWorld(true);
  const hp = WAITER.arms[1].userData.hand.getWorldPosition(V3(0, 0, 0)); TRAY.position.copy(hp).add(V3(0, 0.07, 0)); TRAY.rotation.set(0, 0, lt > tTrip ? -0.6 * smooth((lt - tTrip) / 0.5) : 0);
}
let C0 = null, C1 = null;
function cakeUpdate(t) {
  if (t < tCakeOff) { CAKE.position.copy(TRAY.position).add(V3(0, 0.008, 0)); CAKE.rotation.set(0, 0, 0); CAKE.scale.setScalar(1); SPLAT.visible = false; return; }
  if (t < tSplat) { const T = tSplat - tCakeOff, u = t - tCakeOff; const vy = (C1.y - C0.y + 4.9 * T * T) / T; CAKE.position.set(lerp(C0.x, C1.x, u / T), C0.y + vy * u - 4.9 * u * u, lerp(C0.z, C1.z, u / T)); CAKE.rotation.set(2 * PI * u / T, 0, 0.4 * Math.sin(u * 3)); CAKE.scale.setScalar(1); SPLAT.visible = false; return; }
  HP.userData.head.updateWorldMatrix(true, false); const hw = HP.userData.head.getWorldPosition(V3(0, 0, 0)); const sq = 1 - 0.35 * Math.exp(-(t - tSplat) * 7) * Math.abs(Math.cos((t - tSplat) * 18));
  const yb = HP.rotation.y; CAKE.position.copy(hw).add(V3(-Math.sin(yb) * 0.07, 0.065, -Math.cos(yb) * 0.07)); CAKE.rotation.set(-0.35, yb, 0.18, 'YXZ'); CAKE.scale.set(0.8, 0.62 * sq, 0.8); SPLAT.visible = true; SPLAT.position.copy(hw).add(V3(-Math.sin(yb) * 0.05, 0.05, -Math.cos(yb) * 0.05)); SPLAT.rotation.y = HP.rotation.y;
}
const HPstate = { g: HPG, to: tTook + 0.04, o: V3(2.3, 1.7, 2.4), k: 0.35, ph: 1.3 };
function heroPigeon(t, B) {
  const shock = t > tSplat ? ramp(t, tSplat + 0.25, tSplat + 0.4) : 0; const hit = t > tSplat ? Math.exp(-(t - tSplat) * 6) : 0;
  let st; if (t < tTook + 0.04) { const pk = t < tSplat ? Math.max(0, Math.sin(t * 2.1)) ** 8 : 0; st = { pos: HPG, yaw: 0.35, pitch: 0.55 * pk, fly: 0, flap: 0 }; } else { st = pigeonState(HPstate, t, B); }
  HP.position.copy(st.pos); HP.rotation.set(st.pitch, st.yaw, 0, 'YXZ'); HPB.scale.set(1 + 0.25 * hit, 1 - 0.3 * hit, 1 + 0.25 * hit);
  const es = 1 + 0.9 * shock; hpEyes.forEach(e => e.scale.setScalar(es * (1 - 0.9 * (t < tSplat ? blinkLid(t, 7, 2.2) : 0))));
  HP.userData.head.rotation.x = t > tSplat && t < tTook ? -0.15 : 0;
  HPWING.forEach((m, i) => { const s = i ? 1 : -1; m.matrixAutoUpdate = false; m.matrix.copy(wingMat(s, st.flap, st.fly ? 0 : 1)); m.visible = true; });
}
function pigeons(t, B) {
  for (let i = 0; i < NP; i++) { const p = PG[i]; const st = pigeonState(p, t, B);
    _E.set(st.pitch, st.yaw, 0, 'YXZ'); _Q.setFromEuler(_E); _M.compose(st.pos, _Q, _S.set(p.sc, p.sc, p.sc));
    for (const k in pigIM) { _M2.multiplyMatrices(_M, partLocal[k]); pigIM[k].setMatrixAt(i, _M2); }
    for (let s = 0; s < 2; s++) { _M2.multiplyMatrices(_M, wingMat(s ? 1 : -1, st.flap, st.fly ? 0 : 1)); wingIM[s].setMatrixAt(i, _M2); } }
  for (const k in pigIM) pigIM[k].instanceMatrix.needsUpdate = true; wingIM.forEach(m => m.instanceMatrix.needsUpdate = true);
}
const OWNER_P = V3(-4.2, -14 + 0.13, ZS - 1.4);
function ownerUpdate(t) {
  const sh = ramp(t, tStraight + 0.1, tStraight + 0.3); const j = clamp((t - (tCrash - 0.42)) / 0.4); const x = lerp(OWNER_P.x, OWNER_P.x - 2.4, smooth(j)); const y = OWNER_P.y + 0.7 * Math.sin(PI * j);
  pose(OWNER, { pos: V3(x, y, OWNER_P.z), yaw: PI + 0.25 * sh, armR: [0.3 + 2.3 * sh, 0.2], armL: [0.3 + 2.3 * sh, 0.2], mood: sh > 0.5 ? 'shock' : 'happy', squash: 1 + 0.12 * Math.sin(PI * j) });
}
function guests(t) {
  GUESTS.forEach(([u, x, z], i) => { const tc = TABLES[[1, 2, 3, 4][i]]; const yaw = Math.atan2(tc[0] - x, tc[1] - z); const ph = 2 * PI * t / TOTAL;
    const sh = win(t, tTrip + 0.15 + i * 0.05, tTrip + 2.6, 0.2) + win(t, tTook - 0.1, tTook + 1.6, 0.2); const look = sh > 0 ? (i % 2 ? 0.8 : -0.8) * sh : 0;
    pose(u, { pos: V3(x, 0.08, z), yaw, sit: 1, armR: [0.15, 0.9 + 0.35 * Math.sin(ph * 4 + i)], armL: [0.15, 0.6], mood: sh > 0.5 ? 'shock' : 'happy', look: look + 0.15 * Math.sin(ph * 3 + i * 2) }); });
}
function pilotUpdate(t, B) { const sh = ramp(t, tLift - 0.05, tLift + 0.1); pose(PILOT, { pos: B.clone().add(V3(0, 0.22, -0.05)), yaw: 0.2, armR: [0.3 + 2.4 * sh, 0.3], armL: [0.3 + 2.4 * sh, 0.3], mood: sh > 0.5 ? 'shock' : 'happy', squash: 1 }); PILOT.legs.forEach(l => l.visible = false); }

// ================= sky + light moods =================
const DAY = new THREE.Color('#9ccbf0'), SUNSET = new THREE.Color('#f4a578'), DUSK = new THREE.Color('#2e3b74');
const SUN0 = sun.intensity, HEMI0 = hemi.intensity;
function mood(k, sunset = 0) { // k: 0 day .. 1 dusk
  SKY.copy(DAY).lerp(SUNSET, sunset * (1 - k)).lerp(DUSK, k); scene.background = SKY;
  sun.intensity = SUN0 * lerp(1, 0.32, k) * lerp(1, 0.8, sunset); sun.color.set('#ffd9a8').lerp(new THREE.Color('#ff9a5c'), Math.max(k, sunset * 0.6));
  hemi.intensity = HEMI0 * lerp(1, 0.5, k); hemi.color.set('#e4efff').lerp(new THREE.Color('#7f8fd0'), k);
  MOON.material.color.set('#ffffff').lerp(new THREE.Color('#c8d6ee'), 1 - Math.max(k, 0.25)); MOON.material.opacity = lerp(0.75, 1, Math.max(k, sunset));
}

// ================= shots =================
const A_P = V3(0.3, 0.97, -6.92), A_L = V3(0.03, 0.765, -7.64);
const SUN_C = [60, 70, 95], SUN_DOWN = [-55, 60, -95];
const shot = (a, b, f) => ({ a, b, f });
const lerpV = (A, B, u) => A.clone().lerp(B, u);
let VANP = null, Bcur = V3(0, 0, 0);
const SH = [
  shot(-1, tSpoonFall + 0.16, t => ({ p: A_P, l: A_L, fov: 34, near: 0.04, far: 400, sun: SUN_C, ao: 0.12, foc: [A_P.distanceTo(A_L), 0.55] })),
  shot(tSpoonFall + 0.16, tWoke + 0.98, t => { const dl = DOG.position.clone().add(V3(0, 0.25, 0)); const l0 = V3(0.2, 0.24, -7.68); const u = smooth((t - (tWoke + 0.45)) / 0.5);
    return { p: V3(1.6, 0.42, -6.0), l: l0.lerp(dl, u), fov: 40, near: 0.04, far: 400, sun: SUN_C, ao: 0.15, foc: [2.4, 0.4] }; }),
  shot(tWoke + 0.98, tCakeOff + 0.42, t => ({ p: V3(-3.4, 1.65, -2.2), l: V3(0.9, 0.85, -5.5), fov: 50, near: 0.1, far: 900, sun: SUN_C, ao: 0.5, foc: [4.2, 0.35] })),
  shot(tCakeOff + 0.42, tSplat - 0.17, t => { const c = CAKE.position.clone(); const p = c.clone().add(V3(-2.1, -1.0, 2.4)); p.y = Math.max(0.6, p.y); return { p, l: c, fov: 46, near: 0.05, far: 900, sun: SUN_C, ao: 0.4, foc: [p.distanceTo(c), 0.3] }; }),
  shot(tSplat - 0.17, S('s4').start - 0.05, t => ({ p: V3(-2.98, 0.66, 5.3), l: V3(-3.38, 0.3, 4.02), fov: 34, near: 0.03, far: 400, sun: SUN_C, ao: 0.12, foc: [1.36, 0.55] })),
  shot(S('s4').start - 0.05, S('s5').start - 0.12, t => { const u = smooth((t - tTook) / 1.6); return { p: V3(-2.4, 0.7, 13.2), l: lerpV(V3(-6.5, 1.2, 3.2), V3(-12.5, 6.5, 3), u), fov: 46, near: 0.2, far: 1500, sun: SUN_C, ao: 0.9, foc: [10, 0] }; }),
  shot(S('s5').start - 0.12, S('s6').start - 0.07, t => { const B = Bcur; return { p: V3(-10.5 + 0.2 * B.y, 1.7 + 0.35 * Math.max(0, B.y - 2), 10.5 + 0.25 * B.y), l: B.clone().add(V3(0, 1.6 + 0.12 * B.y, 0)), fov: 52, near: 0.2, far: 1500, sun: SUN_C, ao: 1.0, foc: [10, 0] }; }),
  shot(S('s6').start - 0.07, tRoll - 0.62, t => { const vz = vanZ(t); return { p: V3(8.2, 4.4, 2.0 + 0.4 * (vz - VZ0)), l: V3(0, 3.6, vz + 0.8), fov: 54, near: 0.2, far: 1500, sun: SUN_C, ao: 1.0, foc: [10, 0] }; }),
  shot(tRoll - 0.62, tAcross - 0.28, t => { const v = VANP; return { p: V3(2.2, v.y + 3.6, v.z - 10.5), l: V3(0.6, v.y + 0.6, v.z + 14), fov: 54, near: 0.3, far: 2500, sun: SUN_DOWN, ao: 1.2, foc: [10, 0] }; }),
  shot(tAcross - 0.28, tStraight - 0.15, t => { const v = VANP; return { p: V3(3.2, -8.8, 168), l: V3(0, -12.0, 118), fov: 46, near: 0.2, far: 2500, sun: SUN_DOWN, ao: 1.2, foc: [10, 0] }; }),
  shot(tStraight - 0.15, tStraight + 0.85, t => { const v = VANP; return { p: V3(2.6, -13.0, ZS - 24), l: V3(-0.3, -12.4, v.z), fov: 32, near: 0.2, far: 2500, sun: SUN_DOWN, ao: 1.2, foc: [10, 0], sunset: 0.3 }; }),
  shot(tStraight + 0.85, tCrash - 0.3, t => ({ p: V3(-2.6, -12.0, ZS - 6.6), l: V3(-4.4, -11.95, ZS - 1.4), fov: 42, near: 0.1, far: 2500, sun: SUN_DOWN, ao: 0.6, foc: [4.1, 0.35], sunset: 0.45 })),
  shot(tCrash - 0.3, tBoom - 0.05, t => ({ p: V3(12.5, -11.4, ZS - 17), l: V3(-0.5, -11.0, ZS), fov: 50, near: 0.3, far: 2500, sun: SUN_DOWN, ao: 1.2, foc: [10, 0], sunset: 0.65 })),
  shot(tBoom - 0.05, tMoonW - 0.55, t => { const p = V3(0, -10.5, ZS - 62); const el = 0.27; return { p, l: p.clone().add(V3(0, Math.sin(el) * 100, Math.cos(el) * 100)), fov: 48, near: 0.5, far: 4000, sun: SUN_DOWN, ao: 1.2, foc: [10, 0], dusk: 1 }; }),
  shot(tMoonW - 0.55, tTurns - 0.02, t => ({ p: MC.clone().add(V3(0, -210, -1450)), l: MC.clone().add(V3(0, -40, 0)), fov: 30, near: 5, far: 4000, sun: SUN_DOWN, ao: 0, foc: [10, 0], dusk: 1 })),
  shot(tTurns - 0.02, S('s11').start - 0.06, t => { const u = smooth((t - tTurns) / 3.5); return { p: MC.clone().add(V3(0, -40, lerp(-760, -680, u))), l: MC.clone().add(V3(0, 8, 0)), fov: 30, near: 5, far: 4000, sun: SUN_DOWN, ao: 0, foc: [10, 0], dusk: 1 }; }),
  shot(S('s11').start - 0.06, tFell + 0.22, t => ({ p: MC.clone().add(V3(120, -300, -470)), l: CR0.clone().add(V3(0, -20, 0)), fov: 34, near: 5, far: 4000, sun: SUN_DOWN, ao: 0, foc: [10, 0], dusk: 1 })),
  shot(tFell + 0.22, tM0, t => { const c = bigCrumbPos(t); const d = CR_END.clone().sub(c.p).normalize(); const s = c.s; const p = c.p.clone().addScaledVector(d, -6.5 * s).add(V3(1.6 * s, 2.6 * s, 0)); const alt = clamp((c.p.y - 8) / 450);
    return { p, l: c.p.clone().addScaledVector(d, 10 * s), fov: 50, near: Math.max(0.03, 0.4 * s), far: 4000, sun: SUN_C, ao: 0, foc: [10, 0], dusk: smooth(alt * 1.4) }; }),
  shot(tM0, 99, t => ({ p: A_P, l: A_L, fov: 34, near: 0.04, far: 400, sun: SUN_C, ao: 0.12, foc: [A_P.distanceTo(A_L), 0.55] })),
];
const shotAt = t => SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1];
let aoR = -1;
function applyShot(c, t, shake) {
  const ph = 2 * PI * t / TOTAL; const drift = V3(Math.sin(ph * 3) * 0.02, Math.sin(ph * 5) * 0.015, 0).multiplyScalar(c.p.distanceTo(c.l) * 0.3);
  camera.position.copy(c.p).add(drift).add(V3(shake * Math.sin(t * 61), shake * Math.sin(t * 47 + 1), shake * Math.sin(t * 53 + 2))); camera.lookAt(c.l);
  camera.fov = c.fov; camera.near = c.near; camera.far = c.far; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  sun.position.copy(c.l).add(V3(...c.sun)); sun.target.position.copy(c.l); sun.target.updateMatrixWorld();
  const sc = Math.max(8, Math.min(85, c.p.distanceTo(c.l) * 1.6)); Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc }); sun.shadow.camera.updateProjectionMatrix();
  if (aoPass && c.ao !== aoR) { aoR = c.ao; aoPass.enabled = c.ao > 0; if (c.ao > 0) aoPass.updateGtaoMaterial({ radius: c.ao, thickness: Math.max(0.2, c.ao * 1.4) }); }
}

// ================= update =================
let SCR = {};
function update(t) {
  gt = t; ptK = 0;
  const B = Bp(t); Bcur = B;
  // café
  const bt = bumpTable(t); TB.position.y = bt; tableGroups[0].rotation.z = bt * 0.6;
  const sp = spoonPose(t); SPOON.position.copy(sp.p).add(V3(0, bt, 0)); SPOON.rotation.set(sp.a, sp.ry, 0, 'YXZ');
  const cp = crumbPose(t); if (cp === null) CRUMB.visible = false; else { CRUMB.visible = true; CRUMB.scale.setScalar(0.017);
    if (cp === 'spoon') { SPOON.updateMatrixWorld(true); CRUMB.position.copy(V3(0, 0.014, 0.058).applyMatrix4(SPOON.matrixWorld)); } else CRUMB.position.copy(cp); CRUMB.rotation.set(0.4, t * 0.0 + 0.7, 0.2); }
  dogUpdate(t); waiterUpdate(t); cakeUpdate(t); guests(t);
  heroPigeon(t, B); pigeons(t, B);
  // balloon
  BAL.position.copy(B); BAL.rotation.y = 0.3 + 0.15 * smooth((t - tLift) / 4); ENV.rotation.z = 0.04 * Math.sin(t * 1.3) * ramp(t, tLift, tLift + 1); pilotUpdate(t, B);
  if (t < tSnap) { const a = B.clone().add(V3(-0.6, 0.1, 0.6)), b = STAKE.clone().add(V3(0, 0.5, 0)); TETHER.visible = true; TETHER.position.copy(a).add(b).multiplyScalar(0.5); TETHER.scale.set(1, a.distanceTo(b), 1); TETHER.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); } else TETHER.visible = false;
  const rp = ropePts(t); if (rp) { ROPE.visible = HOOK.visible = true; ROPE.geometry.dispose(); ROPE.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rp.pts), 40, 0.045, 5, false); HOOK.position.copy(rp.end).add(V3(0, 0.65, 0)); HOOK.rotation.set(0, t * 0.5, 0); } else { ROPE.visible = HOOK.visible = false; }
  // van
  const vp = vanPose(t); VANP = vp; VAN.position.set(0, vp.y, vp.z); VAN.rotation.set(vp.pitch, 0, 0); const vz = vp.z; vanWheels.forEach(w => w.rotation.x = (vz - VZ0) / 0.42);
  const speed = (vanZ(t + 0.02) - vanZ(t - 0.02)) / 0.04; VB.position.y = t > tRel && t < tCrash ? 0.03 * Math.sin(t * 40) * clamp(speed / 30) : 0; VB.rotation.z = t > tRel && t < tCrash ? 0.02 * Math.sin(t * 23) * clamp(speed / 25) : 0;
  if (t >= tCrash) { const u = t - tCrash; VB.rotation.x = -0.12 * Math.exp(-u * 5) * Math.cos(u * 14); }
  // cars on the main road
  CARS.forEach(c => { const x = carX(c, t); c.g.position.set(x, -14, c.z); const br = t > c.tb ? Math.exp(-(t - c.tb - c.T) * 4) : 0; const dive = t > c.tb && t < c.tb + c.T ? 0.05 : t > c.tb ? -0.04 * Math.exp(-(t - c.tb - c.T) * 5) * Math.cos((t - c.tb - c.T) * 14) : 0;
    c.g.rotation.set(0, c.dir > 0 ? -PI / 2 : PI / 2, 0); c.g.userData.bodyG.rotation.set(dive, 0, 0); c.g.userData.wheels.forEach(w => w.rotation.x = -x * c.dir / 0.34); c.g.userData.tl.emissiveIntensity = t > c.tb && t < c.tb + 2.5 ? 2.5 : 0.35; });
  // shop
  shopFacadeM.map = t > tCrash ? shopT2 : shopT; const ru = t - tBoom; if (ru > 0) { ROOF.position.set(2 * ru, 8.25 + 34 * ru - 9 * ru * ru, -4 * ru); ROOF.rotation.set(-0.9 * ru, 0.3 * ru, 0.6 * ru); ROOF.visible = ru < 2.8; } else { ROOF.position.set(0, 8.25, 6); ROOF.rotation.set(0, 0, 0); ROOF.visible = true; }
  ownerUpdate(t); shopGlow.position.set(0, -11, ZS - 2.5); shopGlow.intensity = t > tCrash ? (t < tBoom ? 40 + 30 * Math.sin(t * 37) : 120 * Math.exp(-(t - tBoom) * 1.2) + 30) : 0;
  // sparkles: fizz out of the broken window, rockets + trails, bursts on the moon
  if (t > tCrash + 0.1 && t < tBoom + 0.3) for (let i = 0; i < 60; i++) { const ph = (t * (1.4 + hash(i)) + hash(i + 3)) % 1; const d = V3((hash(i + 5) - 0.5) * 2, hash(i + 6) * 1.2 + 0.2, -0.6 - hash(i + 7)).normalize();
    pt(V3(-1.2, -11.6, ZS - 0.3).addScaledVector(d, ph * 5).add(V3(0, -2 * ph * ph, 0)), FWC[i % FWC.length], 1 - ph, 0.22); }
  for (const r of ROCK) { if (t < r.tl || t > r.ta + 1.3) continue;
    if (t < r.ta) { const s = Math.pow(clamp((t - r.tl) / (r.ta - r.tl)), 1.55); const sz = 2.2 + 15 * s; const fa = 1 - 0.5 * s; for (let k = 0; k < 40; k++) { const tk = t - k * 0.012; if (tk < r.tl) break; const a = (1 - k / 40); pt(rockPos(r, tk), k < 3 ? '#fff6c0' : r.c, Math.min(1, a * 1.3) * fa, sz * (k < 3 ? 2.2 : 1) * (0.45 + 0.55 * a)); } }
    else { const u = (t - r.ta) / 1.2; for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI + r.ph, b = hash(k + r.ph * 50) * 2 - 1; const d = V3(Math.cos(a) * Math.sqrt(1 - b * b), Math.sin(a) * Math.sqrt(1 - b * b), b * 0.4 - 0.6);
      pt(r.tg.clone().addScaledVector(d, 46 * easeOut(clamp(u * 1.6))).add(V3(0, -18 * u * u, 0)), k % 3 ? r.c : '#ffffff', (1 - u) * 0.95, 9 * (1 - 0.4 * u)); } } }
  ptGeo.attributes.position.needsUpdate = ptGeo.attributes.acol.needsUpdate = ptGeo.attributes.size.needsUpdate = true; ptGeo.setDrawRange(0, ptK); PTS.visible = ptK > 0;
  // moon
  if (t > tMoonW - 0.6) { drawMoon(t); drawMoon.done = false; } else if (!drawMoon.done) { drawMoon(0); drawMoon.done = true; } moonFace(t);
  const bc = bigCrumbPos(t); BIGC.position.copy(bc.p); BIGC.scale.setScalar(bc.s); BIGC.rotation.set(t * 3, t * 2, 0.4); BIGC.visible = t > tCrumb - 0.4 && t < tM0;
  BURSTS.update(t);
  // camera + mood
  const s = shotAt(t); const c = s.f(t);
  mood(c.dusk || 0, c.sunset || 0); { const hi = s === SH[17] ? clamp((camera.position.y - 20) / 400) : 0; scene.fog.near = 380 + hi * 900; scene.fog.far = 1150 + hi * 3000; }
  let shake = shakeAt(t, tCrash, 0.35, 0.7) + shakeAt(t, tBoom, 0.5, 0.9) + shakeAt(t, tWoke + 0.3, 0.012, 0.3) + shakeAt(t, tSplat, 0.01, 0.3) + (s === SH[8] ? 0.03 * clamp(speed / 30) : 0) + (s === SH[14] ? shakeAt(t, tMoonW - 0.1, 6, 0.8) : 0);
  let fp = punch(t, tClink, 0.08, 0.3) * punch(t, tSplat, 0.12, 0.35) * punch(t, tTook, 0.06, 0.4) * punch(t, tCrash, 0.14, 0.4) * punch(t, tBoom, 0.12, 0.5) * punch(t, tCheese, 0.1, 0.4) * punch(t, tPlop, 0.06, 0.3);
  c.fov *= fp; applyShot(c, t, shake);
  setFocus(c.foc[0], c.foc[1]);
  SCR = { dog: project(DOG.position.clone().add(V3(0.2, 0.55, 0.2))), pig: project(HPG.clone().add(V3(0, 0.6, 0))), van: project(VAN.position.clone().add(V3(0, 3, 0))), moon: project(MC.clone()), shop: project(V3(0, -8, ZS)) };
}
// init-time values that need a posed scene
{ waiterUpdate(tCakeOff); C0 = TRAY.position.clone().add(V3(0, 0.008, 0)); heroPigeon(tSplat - 0.01, Bp(0)); HP.updateMatrixWorld(true); C1 = HP.userData.head.getWorldPosition(V3(0, 0, 0)).add(V3(0, 0.06, 0)); }

// ================= HUD =================
function hud(t) {
  const F = (txt, x, y, a, b, size, col = YEL, rot = 0) => floatText(txt, x, y, t, a, b, size, col, rot);
  if (t < tWoke) { const d = SCR.dog; if (d.ok && t > tSpoonFall + 0.2) for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(PI * ph) * 0.9; ctx.font = `900 ${40 + 30 * ph}px Inter`; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.textAlign = 'center'; const x = clamp(d.x, 160, W - 160) + 60 * ph, y = Math.min(d.y, 1000) - 140 * ph - 40; ctx.strokeText('z', x, y); ctx.fillText('z', x, y); ctx.restore(); } }
  F('CLINK!', W / 2 - 120, 760, tClink, tClink + 0.8, 120, YEL, -0.1);
  F('WOOF?!', W / 2 + 140, 620, tWoke + 0.1, tWoke + 0.95, 110, '#ffffff', 0.08);
  F('OOPS!', W / 2 + 100, 600, tTrip + 0.08, tCakeOff + 0.42, 130, YEL, 0.08);
  F('SPLAT!', W / 2, 640, tSplat, tSplat + 0.95, 150, '#ffffff', -0.08);
  F('COO?!', W / 2 + 150, 820, tPig + 0.05, S('s3').end + 0.3, 100, YEL, 0.1);
  F('FLAP FLAP FLAP', W / 2, 620, tTook - 0.05, tTook + 1.3, 96, '#ffffff', -0.05);
  F('TOO EARLY!', W / 2, 640, tEarly - 0.05, S('s5').end + 0.25, 110, YEL, -0.06);
  F('HOOKED!', W / 2 - 60, 600, tHook, tHook + 1.0, 120, YEL, -0.08);
  F('NO BRAKES', W / 2, 620, tRoll + 0.25, tFaster - 0.1, 104, '#ffffff', -0.05);
  F('FASTER!', W / 2 + 60, 620, tFaster - 0.05, tAcross - 0.3, 130, YEL, 0.07);
  F('BEEP BEEP!', W / 2, 620, tAcross + 0.15, tAcross + 1.2, 110, '#ffffff', -0.06);
  F('CRASH!', W / 2, 640, tCrash, tCrash + 0.9, 160, YEL, -0.08);
  F('BOOM!', W / 2, 1460, tBoom, tBoom + 1.0, 190, YEL, 0.06);
  F('10,000 ROCKETS', W / 2, 1400, tRock - 0.05, tMoonW - 0.6, 84, '#ffffff', -0.04);
  F('OUCH!', W / 2 + 120, 1420, tMoonW + 0.05, tTurns - 0.1, 120, YEL, 0.1);
  F('CHEESE?!', W / 2, 1580, tCheese - 0.05, S('s10').end + 0.4, 140, YEL, -0.07);
  F('PLOP.', W / 2 + 80, 620, tPlop, tPlop + 0.9, 110, '#ffffff', 0.06);
  speedLines(t, tFaster - 0.05, tAcross - 0.3, 0.8, W / 2, H * 0.5);
  speedLines(t, tFell + 0.3, tM0 - 0.1, 1.0, W / 2, H * 0.55);
}
window.dbg = { DOG, WAITER, HP, VAN, BAL, MOON, ZS, SH };
start(update, hud);

