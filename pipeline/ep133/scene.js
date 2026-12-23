// CHAIN REACTION #2 "The sneeze" (meta.fmt = "chain", RUNBOOK 2c). Christmas Eve.
// a man on the tram sneezes -> his Santa hat flies out of the window -> lands on a traffic light, the red light looks like Santa ->
// every driver stops to take a photo -> 3 km jam -> a bored lorry driver honks a tune -> the whole jam honks along -> wakes the
// town hall bell (ding dong) -> wakes the old volcano -> it sneezes confetti over the town -> one flake drifts back, rides the hat
// back into the tram -> onto his nose (loop to frame 0: the flake on his nose, "ah... ah...").
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, smooth,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, plane, asphaltMat,
  project, YEL, RED, pill, floatText, start, aoPass, SKY,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid, instanced
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI;
let gt = 0;

// ================= times =================
const tSnz = WT('hook1', 'sneeze'), tAchoo = WT('s1', 'Achoo') + 0.24, tPop = tAchoo + 0.04, tHatW = WT('s1', 'hat'), tFlew = WT('s1', 'flew');
const tLand = WT('s2', 'Right') + 0.16, tRedW = WT('s2', 'red'), tSantaW = WT('s2', 'Santa');
const tEvery = WT('s3', 'every'), tStopW = WT('s3', 'stopped'), tPhoto = WT('s3', 'photo'), tTo = WT('s3', 'To');
const tJam = WT('s4', 'jam'), tThree = WT('s4', 'Three');
const tBored = WT('s5', 'bored'), tHonk = WT('s5', 'honked') + 0.05;
const tWhole = WT('s6', 'whole'), tAlong = WT('s6', 'along'), tChorus = tAlong + 0.42;
const tBellW = WT('s7', 'woke'), tDing = WT('s7', 'Ding'), tDong = WT('s7', 'dong');
const tVolW = WT('s8', 'woke'), tVolc = WT('s8', 'volcano');
const tVS = WT('s9', 'sneezed') + 0.12, tAh = WT('s9', 'volcano'), tConf = WT('s9', 'Confetti'), tAll = WT('s9', 'all'), tTown = WT('s9', 'town');
const tBut = WT('s10', 'But'), tDrift = WT('s10', 'drifted'), tWay = WT('s10', 'way');
const tInto = WT('s11', 'Into'), tTram = WT('s11', 'tram') + 0.02, tRight = WT('s11', 'Right'), tNose = WT('s11', 'nose') + 0.06;
const tOnHat = tWay + 0.12, tOff = tOnHat + 0.3, tBack = tTram;        // flake lands on the hat on the signal, the hat flies back with it
const tSlide = tRight + 0.25;                                          // flake leaves the pompom and flutters down to the nose
const tM0 = tRight - 0.08;                                             // last shot (= first shot) starts
const LT = t => (t >= tNose - 0.5 ? t - TOTAL : t);                     // loop time (everything that must match frame 0)
const tRain = tConf - 0.35;

// ================= helpers =================
function kf(keys, t) { // Catmull-Rom through [t, x, y, z] keys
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
const basic = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c, toneMapped: false }, o));
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
// generic cartoon eye: local +z = gaze; lid c: 0 open .. 1 closed
function makeEye(r, lidM, irisC = '#3b6fd8', rim = null) {
  const e = new THREE.Group(); if (rim) { const rm = new THREE.Mesh(new THREE.SphereGeometry(r * 1.16, 24, 16), STD(rim, { roughness: 0.9 })); rm.scale.z = 0.55; rm.position.z = -r * 0.12; e.add(rm); } const w = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), whiteM); w.scale.z = 0.75; e.add(w);
  const ir = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 18, 12), STD(irisC, { roughness: 0.3 })); ir.position.z = r * 0.55; ir.scale.z = 0.45; e.add(ir);
  const p = new THREE.Mesh(new THREE.SphereGeometry(r * 0.3, 14, 10), blackM); p.position.z = r * 0.68; p.scale.z = 0.4; e.add(p);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 8, 6), basic('#ffffff')); hl.position.set(r * 0.16, r * 0.18, r * 0.82); e.add(hl);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.06, 24, 12, 0, PI * 2, 0, PI / 2), lidM); lid.scale.z = 0.8; e.add(lid);
  e.userData = { w, ir, p, hl, lid, r }; e.traverse(o => { o.castShadow = false; });
  e.setLid = c => { lid.rotation.x = lerp(-0.62 * PI, 0.5 * PI, clamp(c)); lid.visible = c > 0.02; };
  e.setLook = (x, y) => { for (const [o, k] of [[ir, 0.55], [p, 0.68], [hl, 0.82]]) { const base = o === hl ? [r * 0.16, r * 0.18] : [0, 0]; o.position.set(base[0] + x * r * 0.45, base[1] + y * r * 0.45, r * k * Math.sqrt(Math.max(0.2, 1 - (x * x + y * y) * 0.3))); } };
  e.setLid(0); return e;
}

// ================= ground, roads =================
const snowT = canvasTex(512, 512, (g, w, h) => { const R = rng(4); g.fillStyle = '#f1f5fa'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 225 + R() * 30 | 0; g.fillStyle = `rgba(${v - 12},${v - 4},${v},0.5)`; g.beginPath(); g.arc(R() * w, R() * h, 1 + R() * 3, 0, 7); g.fill(); } }, true);
{ const g = new THREE.PlaneGeometry(6000, 7000, 120, 140); g.rotateX(-PI / 2); g.translate(-300, 0, 1500); const p = g.attributes.position, uv = g.attributes.uv, C = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); const n = 0.5 + 0.5 * Math.sin(x * 0.011 + Math.sin(z * 0.007) * 2) * Math.sin(z * 0.013 + 1.3); const k = 0.9 + 0.1 * n; C.push(k * 0.97, k * 0.985, k); uv.setXY(i, x / 16, z / 16);
    const far = Math.max(0, Math.hypot(x, z - 600) - 900); p.setY(i, -0.06 + far * 0.02 * (0.5 + 0.5 * Math.sin(x * 0.004) * Math.cos(z * 0.003))); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, STD('#ffffff', { map: snowT, vertexColors: true, roughness: 0.92 })); m.receiveShadow = true; scene.add(m); }
const paveT = canvasTex(256, 256, (g, w, h) => { const R = rng(9); g.fillStyle = '#c9c4bc'; g.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 185 + R() * 35 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 10})`; g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); } g.fillStyle = 'rgba(255,255,255,0.55)'; for (let i = 0; i < 40; i++) g.fillRect(R() * w, R() * h, 10 + R() * 20, 3); }, true);
const paveM = L('#ffffff', { map: paveT }), kerbM = L('#b8b3aa');
plane(-4.4, 4.4, -60, 3400, asphaltMat, 0.0, 9); plane(-90, 140, -7.6, 1.0, asphaltMat, 0.004, 9);
for (const [x0, x1, z0, z1] of [[4.4, 140, 1.0, 4.4], [4.4, 7.6, 4.4, 260], [-90, -4.4, 1.0, 4.4], [-7.6, -4.4, 4.4, 260], [-90, -4.4, -10.8, -7.6], [4.4, 140, -10.8, -7.6], [-7.6, -4.4, -60, -10.8], [4.4, 7.6, -60, -10.8]]) plane(x0, x1, z0, z1, paveM, 0.13, 3);
plane(-17, -7.6, 4.4, 26, paveM, 0.135, 3); // town hall square
{ const lm = L('#f3f3ef', ofs(4)); for (let z = 8; z < 3380; z += 7) plane(-0.08, 0.08, z, z + 3.5, lm, 0.02, 4); plane(-4.2, -0.1, 5.15, 5.55, lm, 0.02, 4);
  for (let x = -3.6; x < 4; x += 1.2) plane(x, x + 0.6, 1.6, 3.9, lm, 0.02, 4); // zebra across the main street
  const rail = STD('#9aa0a8', { metalness: 0.9, roughness: 0.3 }); for (const z of [-3.72, -2.28]) plane(-90, 140, z - 0.05, z + 0.05, rail, 0.03, 4); }

// ================= houses (snowy roofs, fairy lights) =================
const HOUSE_COL = ['#f3e3c3', '#e9b48a', '#f6d77a', '#cfe0d0', '#e7c1c8', '#c9d6ea', '#f1efe8', '#e8cfa8'];
const houseTex = []; for (let v = 0; v < 8; v++) houseTex.push(canvasTex(256, 384, (g, w, h) => {
  g.fillStyle = HOUSE_COL[v]; g.fillRect(0, 0, w, h); const Y = m => h - m / 12 * h, X = m => m / 8 * w; const R = rng(v + 3);
  const wc = ['#ffd58a', '#ffcf7a', '#ffe0a6'][v % 3], sh = ['#2f7d4f', '#7a3b2a', '#3d5e9a', '#e0e0e0'][v % 4];
  for (const fy of [6.6, 9.4]) for (const fx of [1.4, 4.0, 6.6]) { g.fillStyle = '#fff'; g.fillRect(X(fx - 0.62), Y(fy + 1.05), X(1.24), Y(0) - Y(1.65)); g.fillStyle = R() < 0.6 ? wc : '#3a5a7a'; g.fillRect(X(fx - 0.5), Y(fy + 0.95), X(1.0), Y(0) - Y(1.45));
    g.fillStyle = sh; g.fillRect(X(fx - 0.95), Y(fy + 0.95), X(0.3), Y(0) - Y(1.45)); g.fillRect(X(fx + 0.65), Y(fy + 0.95), X(0.3), Y(0) - Y(1.45));
    g.fillStyle = '#f7f9fc'; g.fillRect(X(fx - 0.7), Y(fy - 0.12), X(1.4), Y(0) - Y(0.18)); }
  g.fillStyle = '#5b3a24'; g.fillRect(X(3.4), Y(5.3), X(1.2), Y(0) - Y(2.3)); g.fillStyle = '#2f7d4f'; g.beginPath(); g.arc(X(4), Y(4.2), 13, 0, 7); g.fill(); g.strokeStyle = '#e2453c'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#ffd58a'; g.fillRect(X(0.9), Y(4.9), X(1.4), Y(0) - Y(1.2)); g.fillRect(X(5.7), Y(4.9), X(1.4), Y(0) - Y(1.2)); }));
const wallPlain = HOUSE_COL.map(c => L(c)), snowRoofM = L('#f6f8fb'), roofEdgeM = L('#a5523a');
const gableGeo = (() => { const s = new THREE.Shape(); s.moveTo(-4.4, 0); s.lineTo(4.4, 0); s.lineTo(0, 3.2); s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); return g; })();
const BULBS = [], BULBC = ['#ff3b30', '#ffd60a', '#39d353', '#2f7bff', '#ff9f0a'];
function house(x, z, face, baseY, v, depth = 9, len = 8, lights = true) { // face: +1 facade looks +x, -1 -x, +2 +z, -2 -z
  const g = grp(); g.position.set(x, baseY, z); g.rotation.y = face === 1 ? PI / 2 : face === -1 ? -PI / 2 : face === 2 ? 0 : PI;
  const mats = [wallPlain[v], wallPlain[v], wallPlain[v], wallPlain[v], L('#ffffff', { map: houseTex[v] }), wallPlain[v]];
  const b = new THREE.Mesh(new THREE.BoxGeometry(len, 12, depth), mats); b.position.y = 6; b.castShadow = b.receiveShadow = true; g.add(b);
  const r = new THREE.Mesh(gableGeo, snowRoofM); r.scale.set(depth / 8 + 0.06, 1 + (v % 3) * 0.2, len + 0.4); r.rotation.y = PI / 2; r.position.y = 12; r.castShadow = true; g.add(r);
  const e = new THREE.Mesh(new THREE.BoxGeometry(len + 0.5, 0.25, depth + 0.7), roofEdgeM); e.position.y = 12; g.add(e);
  if (lights) { g.updateMatrixWorld(true); for (let i = 0; i < 16; i++) { const lx = -len / 2 + 0.3 + i * (len - 0.6) / 15; const sag = 0.25 * Math.sin(((i % 5) / 4) * PI); const p = V3(lx, 11.6 - sag, depth / 2 + 0.12).applyMatrix4(g.matrixWorld); BULBS.push([p.x, p.y, p.z, BULBC[(i + v) % 5]]); } }
  return g;
}
{ let k = 0;
  for (let z = 10; z < 200; z += 8.4) { house(12, z + 4.2, -1, -3.2, (k * 3 + 1) % 8); k++; }
  for (let z = 30; z < 200; z += 8.4) { house(-12, z + 4.2, 1, -3.2, (k * 5 + 2) % 8); k++; }
  for (let x = 20; x < 130; x += 8.4) { house(x + 4.2, 9.2, -2, -3.2, (k * 3) % 8); k++; }
  for (let x = -88; x < 130; x += 8.4) { if (Math.abs(x + 4.2) < 14) continue; house(x + 4.2, -15.3, 2, -3.2, (k * 7 + 1) % 8); k++; }
  for (let z = -60; z < -20; z += 8.4) for (const s of [-1, 1]) { house(s * 12, z + 4.2, -s, -3.2, (k++) % 8); }
  for (let x = -90; x < -35; x += 8.4) { house(x + 4.2, 9.2, -2, -3.2, (k++) % 8); } }
// fairy-light bulbs
{ const m = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ toneMapped: false }), BULBS.length + 200); m.frustumCulled = false; scene.add(m); m.userData.noAO = true; BULBS.forEach((b, i) => { m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(b[0], b[1], b[2])); m.setColorAt(i, new THREE.Color(b[3])); }); m.count = BULBS.length; globalThis.__bulbs = m; }

// ================= town hall (bell tower) + Christmas tree =================
const TH = V3(-24, 0, 15); const TWX = -18.5; const BELL_P = V3(TWX, 22.4, 15);
{ const stone = L('#e8dcc4'), stone2 = L('#d8c9ad'), roofT = L('#6c4a3a'), snowR = L('#f6f8fb');
  const thT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#e8dcc4'; g.fillRect(0, 0, w, h); for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const x = 30 + i * 80, y = 60 + r * 150; g.fillStyle = '#fff'; g.fillRect(x - 4, y - 4, 48, 98); g.fillStyle = '#ffd58a'; g.beginPath(); g.roundRect(x, y, 40, 90, [20, 20, 0, 0]); g.fill(); }
    g.fillStyle = '#7a1e1e'; g.fillRect(200, 300, 112, 84); g.fillStyle = '#5a3a22'; g.beginPath(); g.roundRect(222, 310, 68, 74, [34, 34, 0, 0]); g.fill(); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(14, 13, 20), [L('#ffffff', { map: thT }), stone, stone, stone, stone, stone]); b.position.set(TH.x, 6.5, TH.z); b.castShadow = b.receiveShadow = true; scene.add(b);
  const r = new THREE.Mesh(gableGeo, snowR); r.scale.set(14 / 8 + 0.1, 1.3, 20.4); r.position.set(TH.x, 13, TH.z); r.castShadow = true; scene.add(r);
  // tower on the front (x TWX), 6 x 6
  const tw = add(new THREE.BoxGeometry(6, 20.5, 6), stone2, TWX, 10.25, TH.z, scene);
  const clockT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#f7f1e3'; g.beginPath(); g.arc(128, 128, 120, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#2a2a2a'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; g.fillStyle = '#2a2a2a'; g.fillRect(128 + Math.cos(a) * 95 - 5, 128 + Math.sin(a) * 95 - 5, 10, 10); } g.lineWidth = 10; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 50); g.moveTo(128, 128); g.lineTo(178, 150); g.stroke(); });
  const ck = new THREE.Mesh(new THREE.CircleGeometry(1.9, 40), L('#ffffff', { map: clockT })); ck.position.set((TWX + 3.02), 16.6, TH.z); ck.rotation.y = PI / 2; scene.add(ck);
  add(new THREE.BoxGeometry(6.6, 0.6, 6.6), stone, TWX, 20.6, TH.z, scene); // belfry floor
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(new THREE.BoxGeometry(0.9, 5.4, 0.9), stone2, TWX + sx * 2.65, 23.6, TH.z + sz * 2.65, scene);
  add(new THREE.BoxGeometry(6.6, 0.7, 6.6), stone, TWX, 26.5, TH.z, scene);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(4.7, 7.5, 4), roofT); sp.position.set(TWX, 30.6, TH.z); sp.rotation.y = PI / 4; sp.castShadow = true; scene.add(sp);
  const sp2 = new THREE.Mesh(new THREE.ConeGeometry(4.75, 2.5, 4), snowR); sp2.position.set(TWX, 28.1, TH.z); sp2.rotation.y = PI / 4; scene.add(sp2);
  add(new THREE.SphereGeometry(0.3, 12, 8), STD('#ffcf3a', { metalness: 0.9, roughness: 0.3 }), TWX, 34.5, TH.z, scene);
  const yoke = add(new THREE.BoxGeometry(0.4, 0.4, 5.4), STD('#5a3a22'), TWX, 25.3, TH.z, scene); }
// the bell (with a face, looks +x)
const BELL = grp(); BELL.position.set(TWX, 25.1, TH.z); const BELLB = grp(BELL);
const bronzeM = STD('#c08a2e', { metalness: 0.75, roughness: 0.32 });
{ const prof = [[0.01, 0], [0.55, -0.05], [0.8, -0.3], [0.88, -0.8], [0.98, -1.5], [1.25, -2.15], [1.5, -2.5], [1.52, -2.62], [1.3, -2.6], [1.0, -2.45]].map(([r, y]) => new THREE.Vector2(r, y));
  const bm = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), Object.assign(bronzeM.clone(), { side: THREE.DoubleSide })); bm.castShadow = true; BELLB.add(bm);
  add(new THREE.TorusGeometry(0.2, 0.07, 8, 16), bronzeM, 0, 0.05, 0, BELLB); const cl = add(new THREE.SphereGeometry(0.3, 14, 10), STD('#6b4a1e', { metalness: 0.6, roughness: 0.4 }), 0, -2.35, 0, BELLB); BELL.userData.clapper = cl; }
const bellEyes = [-1, 1].map(s => { const e = makeEye(0.3, bronzeM, '#2f7d4f'); e.position.set(1.0, -1.15, s * 0.36); e.rotation.y = PI / 2; BELLB.add(e); return e; });
const bellMouth = add(new THREE.SphereGeometry(0.17, 14, 10), STD('#3a1208', { roughness: 0.6 }), 1.3, -1.95, 0, BELLB); bellMouth.scale.set(0.3, 1, 1.5);
const bellSmile = add(new THREE.TorusGeometry(0.2, 0.04, 6, 16, PI), mouthM, 1.2, -1.75, 0, BELLB); bellSmile.rotation.set(0, PI / 2, PI);
const bellBrows = [-1, 1].map(s => { const b = add(new THREE.BoxGeometry(0.06, 0.06, 0.34), STD('#5a3a10'), 1.05, -0.73, s * 0.36, BELLB); return b; });
// Christmas tree on the town hall square
{ const T = grp(); T.position.set(-12, 0.13, 21); const gm = STD('#2f7a3e', { roughness: 0.8 });
  add(new THREE.CylinderGeometry(0.3, 0.4, 1.6, 8), STD('#6d4a2b'), 0, 0.8, 0, T); for (let i = 0; i < 5; i++) { const c = add(new THREE.ConeGeometry(3.2 - i * 0.55, 2.6, 14), gm, 0, 2.2 + i * 1.55, 0, T); const sn = add(new THREE.ConeGeometry(3.25 - i * 0.55, 0.5, 14), L('#f6f8fb'), 0, 2.2 + i * 1.55 + 1.05, 0, T); sn.scale.set(0.55, 1, 0.55); }
  const st = add(new THREE.OctahedronGeometry(0.55, 0), basic('#ffd60a'), 0, 10.2, 0, T); st.scale.set(1, 1.3, 0.4);
  for (let i = 0; i < 46; i++) { const y = 1.6 + i * 0.18, r = 3.1 * (1 - (y - 1.4) / 9) + 0.1, a = i * 2.4; BULBS.push([-12 + Math.cos(a) * r, 0.13 + y, 21 + Math.sin(a) * r, BULBC[i % 5]]); } }
{ const m = globalThis.__bulbs; BULBS.forEach((b, i) => { m.setMatrixAt(i, new THREE.Matrix4().makeTranslation(b[0], b[1], b[2])); m.setColorAt(i, new THREE.Color(b[3])); }); m.count = BULBS.length; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }

// countryside: snowy pines
{ const list = []; const R = rng(77); for (let i = 0; i < 900; i++) { const x = (R() - 0.5) * 2400, z = -300 + R() * 3800; if (Math.abs(x) < 26 && z > -80) continue; if (Math.abs(x) < 140 && z < 230) continue; if (Math.hypot(x + 900, z - 250) < 820) continue; const s = 1.4 + R() * 1.6; list.push([x, 0, z, R() * 6, s, s * (0.9 + R() * 0.5), s]); }
  for (let z = 210; z < 3300; z += 23) for (const s of [-1, 1]) list.push([s * (10 + hash(z) * 6), 0, z + hash(z + s) * 10, z, 1.2, 1.3, 1.2]);
  instanced(new THREE.CylinderGeometry(0.2, 0.28, 1.4, 5).translate(0, 0.7, 0), L('#6d4a2b'), list);
  instanced(new THREE.ConeGeometry(1.5, 3.4, 7).translate(0, 2.7, 0), L('#2f6b3e'), list);
  instanced(new THREE.ConeGeometry(0.95, 1.6, 7).translate(0, 4.0, 0), L('#f2f5f9'), list); }

// ================= volcano with a face =================
const VC = V3(-900, 0, 250); const VH = 440;
const VU = V3(0 - VC.x, 0, 0 - VC.z).normalize(), VP = V3(-VU.z, 0, VU.x); // towards the town / sideways
const VOL = grp(); VOL.position.copy(VC);
const vR = y => { const prof = [[0, 820], [60, 620], [150, 455], [250, 330], [340, 225], [410, 165], [440, 145]]; for (let i = 0; i < prof.length - 1; i++) if (y <= prof[i + 1][0]) return lerp(prof[i][1], prof[i + 1][1], (y - prof[i][0]) / (prof[i + 1][0] - prof[i][0])); return 145; };
{ const prof = []; for (let y = 0; y <= 440; y += 10) prof.push(new THREE.Vector2(vR(y), y)); prof.push(new THREE.Vector2(120, 436)); prof.push(new THREE.Vector2(70, 400)); prof.push(new THREE.Vector2(0.1, 395));
  const g = new THREE.LatheGeometry(prof, 90); const p = g.attributes.position, C = [];
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const a = Math.atan2(z, x); const n = Math.sin(a * 7 + y * 0.02) * 0.5 + Math.sin(a * 13 - y * 0.05) * 0.5;
    const rr = 1 + 0.035 * Math.sin(a * 9 + y * 0.03) * (y > 20 ? 1 : 0); p.setX(i, x * rr); p.setZ(i, z * rr);
    const snow = smooth((y - 255 - 30 * n) / 40); const rock = [0.42, 0.36, 0.33]; const k = 0.85 + 0.15 * n; C.push(lerp(rock[0] * k, 0.96, snow), lerp(rock[1] * k, 0.97, snow), lerp(rock[2] * k, 1.0, snow)); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, STD('#ffffff', { vertexColors: true, roughness: 0.9 })); m.receiveShadow = true; m.userData.noAO = true; VOL.add(m); }
const volFace = grp(VOL); volFace.userData.noAO = true; VOL.updateMatrixWorld(true);
const VEH = 235; // eye height
const vEyes = [-1, 1].map(s => { const y = VEH, r = vR(y); const e = makeEye(46, STD('#9a9088', { roughness: 0.9 }), '#3a7fc0', '#3a2c26'); e.position.copy(VU.clone().multiplyScalar(r - 14).add(VP.clone().multiplyScalar(s * 78))).setY(y); volFace.add(e); e.lookAt(e.position.clone().add(VU).add(V3(0, 0.05, 0)).add(VC)); e.scale.setScalar(1); return e; });
const vNose = new THREE.Mesh(new THREE.SphereGeometry(34, 20, 14), STD('#7a6458', { roughness: 0.9 })); vNose.position.copy(VU.clone().multiplyScalar(vR(185) + 8)).setY(185); volFace.add(vNose);
const vMouth = new THREE.Mesh(new THREE.SphereGeometry(40, 20, 14), mouthM); vMouth.position.copy(VU.clone().multiplyScalar(vR(130) - 6)).setY(130); vMouth.lookAt(vMouth.position.clone().add(VU).add(VC)); vMouth.scale.set(1.5, 0.35, 0.3); volFace.add(vMouth);
const vBrows = [-1, 1].map(s => { const b = new THREE.Mesh(new THREE.BoxGeometry(80, 12, 12), STD('#4a3a32')); b.position.copy(VU.clone().multiplyScalar(vR(300) - 2).add(VP.clone().multiplyScalar(s * 78))).setY(298); b.lookAt(b.position.clone().add(VU).add(VC)); volFace.add(b); return b; });
volFace.traverse(o => o.userData.noAO = true);

// ================= tram =================
const TRAM = grp(); TRAM.position.set(14, 0, -3);  // long axis x, front at local -x (world x 6.5), +z side faces the corner
const tramRed = STD('#c8282e', { roughness: 0.45 }), tramCream = STD('#f3ead6', { roughness: 0.5 }), tramGrey = STD('#6b7077', { roughness: 0.5 }), seatM = STD('#2f4f7a', { roughness: 0.7 }), floorM = STD('#5a4a3e', { roughness: 0.8 });
const WIN_C = [-4.4, -2.6, -0.8, 1.0, 2.8, 4.6], WIN_W = 1.5, WY0 = 1.25, WY1 = 2.3, TL2 = 7.5, TZ = 1.25;
const frostT = canvasTex(256, 192, (g, w, h) => { g.fillStyle = 'rgba(225,236,246,0.9)'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 4; for (let k = 0; k < 4; k++) { const cx = 30 + k * 62, cy = 50 + (k % 2) * 80; for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * 22, cy + Math.sin(a) * 22); g.stroke(); } } g.fillStyle = 'rgba(200,40,46,0.85)'; g.font = '900 26px Inter'; g.textAlign = 'center'; g.fillText('MERRY XMAS', w / 2, h - 18); });
{ for (const side of [-1, 1]) { const zw = side * TZ; const th = 0.08;
    add(new THREE.BoxGeometry(2 * TL2, WY0 - 0.42, th), tramRed, 0, (0.42 + WY0) / 2, zw, TRAM);
    add(new THREE.BoxGeometry(2 * TL2, 3.3 - WY1, th), tramCream, 0, (WY1 + 3.3) / 2, zw, TRAM);
    const xs = [-TL2, ...WIN_C.flatMap(c => [c - WIN_W / 2, c + WIN_W / 2]), TL2]; for (let i = 0; i < xs.length; i += 2) { const a = xs[i], b = xs[i + 1]; if (b - a > 0.01) add(new THREE.BoxGeometry(b - a, WY1 - WY0, th), tramCream, (a + b) / 2, (WY0 + WY1) / 2, zw, TRAM); }
    add(new THREE.BoxGeometry(2 * TL2 + 0.02, 0.12, th + 0.03), STD('#f2c230'), 0, WY0 - 0.08, zw, TRAM);
    for (const c of WIN_C) { if (side > 0 && c === -4.4) continue; const gl = new THREE.Mesh(new THREE.PlaneGeometry(WIN_W, WY1 - WY0), side > 0 ? STD('#9fc4dc', { transparent: true, opacity: 0.28, roughness: 0.05, depthWrite: false }) : L('#ffffff', { map: frostT, transparent: true }));
      gl.position.set(c, (WY0 + WY1) / 2, zw + side * 0.005); if (side < 0) gl.rotation.y = 0; gl.userData.noAO = true; TRAM.add(gl); } }
  add(new THREE.BoxGeometry(2 * TL2, 0.1, 2 * TZ), floorM, 0, 0.42, 0, TRAM); add(new THREE.BoxGeometry(2 * TL2 + 0.3, 0.16, 2 * TZ + 0.2), tramGrey, 0, 3.36, 0, TRAM);
  add(new THREE.BoxGeometry(2 * TL2 - 0.4, 0.4, 2 * TZ), STD('#3a3d42'), 0, 0.2, 0, TRAM);
  for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.1, 2.9, 2 * TZ), tramRed, s * TL2, 1.88, 0, TRAM); }
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 1.1), STD('#1d2a38', { roughness: 0.05, metalness: 0.8 })); ws.position.set(-TL2 - 0.06, 2.2, 0); ws.rotation.y = -PI / 2; TRAM.add(ws);
  const sign = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffb020'; g.font = '900 40px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('7  MARKET', w / 2, h / 2); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.35), basic('#ffffff', { map: sign })); sg.position.set(-TL2 - 0.07, 3.0, 0); sg.rotation.y = -PI / 2; TRAM.add(sg);
  const wr = add(new THREE.TorusGeometry(0.32, 0.1, 8, 20), STD('#2f7a3e', { roughness: 0.8 }), -TL2 - 0.12, 1.25, 0, TRAM); wr.rotation.y = PI / 2; add(new THREE.SphereGeometry(0.09, 8, 6), STD('#d0102a'), -TL2 - 0.2, 0.95, 0, TRAM);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.12, 10, 8), STD('#fffbe8', { emissive: '#fff3b0', emissiveIntensity: 0.6 }), -TL2 - 0.06, 0.75, s * 0.8, TRAM);
  // pantograph
  const pm = STD('#2a2c30'); add(new THREE.BoxGeometry(1.2, 0.2, 1.2), pm, 0, 3.55, 0, TRAM); const a1 = add(new THREE.CylinderGeometry(0.03, 0.03, 1.4), pm, 0.3, 4.15, 0, TRAM); a1.rotation.z = 0.9; const a2 = add(new THREE.CylinderGeometry(0.03, 0.03, 1.4), pm, -0.1, 4.75, 0, TRAM); a2.rotation.z = -0.9; add(new THREE.BoxGeometry(0.1, 0.06, 1.6), pm, 0.3, 5.3, 0, TRAM);
  // seats: benches facing -x
  for (const c of WIN_C) for (const s of [-1, 1]) { const sz = s * 0.68; add(new THREE.BoxGeometry(0.5, 0.12, 0.95), seatM, c + 0.15, 0.95, sz, TRAM); if (!(c === -4.4 && s > 0)) add(new THREE.BoxGeometry(0.1, 0.65, 0.95), seatM, c + 0.42, 1.3, sz, TRAM); add(new THREE.BoxGeometry(0.4, 0.45, 0.8), STD('#30343c'), c + 0.15, 0.7, sz, TRAM); }
  // ceiling light strip + grab rail
  const lt = new THREE.Mesh(new THREE.BoxGeometry(2 * TL2 - 0.6, 0.05, 0.3), basic('#fff1cf')); lt.position.set(0, 3.22, 0); TRAM.add(lt);
  const rail = add(new THREE.CylinderGeometry(0.025, 0.025, 2 * TL2 - 0.6, 8), STD('#d8dce2', { metalness: 0.9, roughness: 0.3 }), 0, 2.85, 0.45, TRAM); rail.rotation.z = PI / 2;
  // garland along the inside ceiling
  for (let i = 0; i < 40; i++) { const x = -TL2 + 0.4 + i * (2 * TL2 - 0.8) / 39; const b = add(new THREE.SphereGeometry(0.06, 6, 5), basic(BULBC[i % 5]), x, 3.05 - 0.06 * Math.abs(Math.sin(i * 0.8)), 1.12, TRAM, false); } }
const tramLight = new THREE.PointLight('#ffdcae', 5, 7, 1.4); tramLight.position.set(14 - 4.4, 2.75, -2.6); scene.add(tramLight);

// ================= people =================
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.scarf) { const sc = add(new THREE.TorusGeometry(0.2, 0.08, 8, 18), STD(o.scarf, { roughness: 0.9 }), 0, 1.25, 0.02, torsoG); sc.rotation.x = PI / 2; const t2 = add(new THREE.BoxGeometry(0.14, 0.4, 0.06), STD(o.scarf, { roughness: 0.9 }), 0.1, 1.02, 0.25, torsoG); t2.rotation.z = 0.15; }
  if (o.buttons) for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.03, 8, 6), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.68 + i * 0.14, 0.255, torsoG);
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); const nose = add(new THREE.SphereGeometry(0.062, 12, 10), STD(o.noseC || o.skin, { roughness: 0.5 }), 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e); e.userData.p = p;
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.hairStyle === 'bun') add(new THREE.SphereGeometry(0.16, 14, 10), hairM, 0, 0.36, -0.14, head);
  if (o.glasses) for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.1, 0.014, 6, 20), blackM, s * 0.125, 0.06, 0.335, head);
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.beanie) { const c = STD(o.beanie, { roughness: 0.9 }); add(new THREE.SphereGeometry(0.365, 22, 12, 0, PI * 2, 0, PI * 0.42), c, 0, 0.05, -0.02, head); add(new THREE.SphereGeometry(0.1, 12, 10), whiteM, 0, 0.45, -0.02, head); }
  if (o.phone) { const ph = new THREE.Group(); ph.position.set(0, -0.56, 0.05); arms[1].add(ph); add(new THREE.BoxGeometry(0.09, 0.17, 0.02), STD('#1c1c22', { roughness: 0.3 }), 0, 0, 0, ph); g.userData.phone = ph; }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, nose, s: o.s || 1, seed: o.seed || 0 });
}
function pose(u, o) { // pos, yaw, sit, walk, armL/armR [raise, forward], mood, squint, nod, look, headRoll, squash, noLegs
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk; u.legs.forEach(l => l.visible = !o.noLegs);
  const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const bl = blinkLid(gt, u.seed, 2.9); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.38 * sh, sqn = clamp(o.squint || 0);
  u.eyes.forEach(e => { e.scale.set(es, es * Math.max(0.06, 1 - 0.92 * Math.max(bl * (1 - sh) * (1 - sqn), sqn)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; if (o.lookE) e.userData.p.position.set(o.lookE[0] * 0.03, o.lookE[1] * 0.03, 0.045); else e.userData.p.position.set(0, 0, 0.045); });
  u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.07 * sh - 0.03 * sqn; b.rotation.z = (i ? -1 : 1) * (o.mood === 'sorry' ? 0.45 : sqn > 0.3 ? -0.25 : 0.05); });
  const ohm = o.ohm != null ? o.ohm : sh; u.smile.visible = ohm < 0.05 && o.mood !== 'sorry'; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * ohm, 0.5 + 1.0 * ohm, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0); u.nose.scale.setScalar(1 + (o.noseW || 0));
}
// the man on the tram (+ the Santa hat as its own object)
const MAN = makePerson({ skin: SKIN[1], shirt: '#2f6b4f', pants: '#30343c', hair: '#8a5a32', brow: '#6a4020', hairStyle: 'short', scarf: '#e2453c', seed: 5, noseC: '#f2b49a' });
const MAN_P = V3(14 - 4.4 + 0.18, 0.5, -3 + 0.68);
const HAT = grp(); const HATB = grp(HAT); const hatRed = STD('#d4202a', { roughness: 0.75 }), furM = STD('#fbfbf8', { roughness: 0.95 });
{ add(new THREE.TorusGeometry(0.29, 0.085, 10, 26), furM, 0, 0, 0, HATB).rotation.x = PI / 2;
  const c1 = add(new THREE.CylinderGeometry(0.17, 0.29, 0.26, 22), hatRed, 0, 0.14, 0, HATB); const c2 = add(new THREE.CylinderGeometry(0.06, 0.17, 0.26, 18), hatRed, 0.07, 0.36, 0, HATB); c2.rotation.z = -0.55; const c3 = add(new THREE.CylinderGeometry(0.02, 0.07, 0.22, 14), hatRed, 0.22, 0.44, 0, HATB); c3.rotation.z = -1.35;
  const pp = add(new THREE.SphereGeometry(0.085, 14, 10), furM, 0.35, 0.43, 0, HATB); HAT.userData.pom = pp; }
const PASS = makePerson({ skin: SKIN[4], shirt: '#8e4ec6', pants: '#30343c', hair: '#c9c9cf', hairStyle: 'bun', glasses: true, seed: 17 }); // granny dozing across the aisle
const PASS_P = V3(14 - 0.8 + 0.18, 0.5, -3 - 0.68);

// ================= traffic light (the red lamp becomes Santa) =================
const SIG = grp(); SIG.position.set(4.9, 0, 3.95); const SIG_TOP = V3(4.9, 4.2, 3.95);
const sigM = STD('#2b2d31', { roughness: 0.5 });
{ add(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 10), STD('#5a5f66', { metalness: 0.6, roughness: 0.4 }), 0, 1.6, 0, SIG); add(new THREE.BoxGeometry(0.5, 1.22, 0.32), sigM, 0, 3.58, 0, SIG); add(new THREE.BoxGeometry(0.66, 1.4, 0.04), STD('#1a1b1e'), 0, 3.58, -0.18, SIG);
  for (const y of [3.96, 3.58, 3.2]) { const v = add(new THREE.CylinderGeometry(0.2, 0.2, 0.22, 16, 1, true, -PI / 2, PI), sigM, 0, y + 0.02, 0.24, SIG); v.rotation.x = PI / 2; v.material = sigM.clone(); v.material.side = THREE.DoubleSide; } }
const redCan = document.createElement('canvas'); redCan.width = redCan.height = 256; const rg = redCan.getContext('2d'); const redTex = new THREE.CanvasTexture(redCan); redTex.colorSpace = THREE.SRGBColorSpace;
const REDL = new THREE.Mesh(new THREE.CircleGeometry(0.17, 40), basic('#ffffff', { map: redTex })); REDL.position.set(0, 3.96, 0.165); SIG.add(REDL); REDL.userData.noAO = true;
const YELL = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), STD('#5a4a10', { roughness: 0.3 })); YELL.position.set(0, 3.58, 0.165); SIG.add(YELL);
const GRNL = new THREE.Mesh(new THREE.CircleGeometry(0.17, 32), STD('#103a1a', { roughness: 0.3 })); GRNL.position.set(0, 3.2, 0.165); SIG.add(GRNL);
const redHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,80,60,0.9)'); gr.addColorStop(1, 'rgba(255,40,20,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.35 }));
redHalo.position.set(4.9, 3.96, 4.2); redHalo.scale.setScalar(0.8); scene.add(redHalo);
let _faceK = -1;
function drawRed(face, t) { // face 0..1 (Santa), eyes open amount, wink
  const g = rg, w = 256, c = 128; const k = Math.round(face * 20) + Math.round(t * 30) * (face > 0 ? 1 : 0); if (k === _faceK) return; _faceK = k;
  const gr = g.createRadialGradient(c - 30, c - 40, 10, c, c, 128); gr.addColorStop(0, '#ff8a70'); gr.addColorStop(0.5, '#ff2a1a'); gr.addColorStop(1, '#b00a08'); g.fillStyle = gr; g.fillRect(0, 0, w, w);
  if (face > 0) { g.save(); g.globalAlpha = face;
    const op = ramp(t, tRedW + 0.15, tRedW + 0.3) * (1 - win(t, tSantaW + 0.45, tSantaW + 0.7, 0.06) * 0) , wink = win(t, tSantaW + 0.35, tSantaW + 0.75, 0.08);
    g.fillStyle = '#fff6f0'; g.beginPath(); g.moveTo(10, 150); g.quadraticCurveTo(c, 330, 246, 150); g.quadraticCurveTo(210, 200, c, 196); g.quadraticCurveTo(46, 200, 10, 150); g.fill(); // beard
    g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(c - 40, 160, 44, 20, 0.25, 0, 7); g.ellipse(c + 40, 160, 44, 20, -0.25, 0, 7); g.fill(); // moustache
    g.fillStyle = '#ffb3a0'; g.beginPath(); g.arc(c - 74, 128, 20, 0, 7); g.arc(c + 74, 128, 20, 0, 7); g.fill(); // cheeks
    for (const s of [-1, 1]) { const ex = c + s * 44, ey = 92; const o = s > 0 ? op * (1 - wink) : op; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(ex, ey, 26, 30 * Math.max(0.08, o), 0, 0, 7); g.fill();
      if (o > 0.3) { g.fillStyle = '#16161a'; g.beginPath(); g.arc(ex + 3, ey + 4, 14 * o, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(ex + 8, ey - 3, 5, 0, 7); g.fill(); }
      else { g.strokeStyle = '#3a0a08'; g.lineWidth = 7; g.beginPath(); g.arc(ex, ey, 20, 0.15 * PI, 0.85 * PI); g.stroke(); }
      g.fillStyle = '#ffffff'; g.fillRect(ex - 26, 48, 52, 12); }
    g.fillStyle = '#7a1010'; g.beginPath(); g.ellipse(c, 190, 22, 14 + 8 * win(t, tSantaW - 0.1, tSantaW + 0.3, 0.1), 0, 0, PI); g.fill();
    g.restore(); }
  redTex.needsUpdate = true;
}
drawRed(0, 0);

// ================= the queue / the jam =================
const LANE_X = -2.1; const CAR_COL = ['#2f7bff', '#ffc400', '#22a06b', '#e2453c', '#ffffff', '#8e4ec6', '#ff8a3d', '#5ec8e5', '#3a3d44', '#d94f8a'];
const NEAR = []; { let z = 7.4; for (let i = 0; i < 14; i++) { if (i === 8) { NEAR.push({ lorry: true, z: z + 3.6 }); z += 13.2; continue; } NEAR.push({ z, c: CAR_COL[i % CAR_COL.length] }); z += 6.1; } }
const tStop0 = tEvery - 0.1;
NEAR.forEach((n, i) => { n.ts = tStop0 + 0.17 * i + (n.lorry ? 0 : 0); if (n.lorry) return; n.g = makeCar(n.c); n.g.position.set(LANE_X, 0, n.z); });
const nearX = (n, t) => { const d = n.ts - t; if (d <= 0) return n.z; const v = 11; const T = 1.0; return d < T ? n.z + v * d * d / (2 * T) : n.z + v * (d - T / 2); };
// sunroof photographers (cars 0..5)
const SNAP = [0, 1, 2, 3, 4, 6].map((ci, k) => { const n = NEAR[ci]; const u = makePerson({ skin: SKIN[(k * 2 + 1) % 6], shirt: ['#e2453c', '#ffd60a', '#2f7bff', '#ffffff', '#ff8fb1', '#22a06b'][k], pants: '#30343c', hair: ['#3a2a1c', '#d9b45a', '#1c1c22', '#7d7f86', '#8a5a32', '#2a1d14'][k], hairStyle: k % 3 === 1 ? 'bun' : k === 3 ? 'bald' : 'short', beanie: k % 2 ? null : ['#e2453c', '#2f7bff', '#ffd60a'][k / 2 | 0], glasses: k === 4, tache: k === 3, phone: true, seed: 40 + k });
  return { u, n, ci, k, tUp: n.ts + 0.35 + 0.08 * k, fl: [tTo - 0.25 + 0.21 * k, tPhoto + 0.05 + 0.17 * ((k * 3) % 6), tPhoto + 0.55 + 0.13 * k].filter(x => x < S('s3').end + 0.35) }; });
const FLASH = SNAP.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: redHalo.material.map, color: '#ffffff', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.userData.noAO = true; scene.add(s); return s; });
const flashTex = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(230,240,255,0.7)'); gr.addColorStop(1, 'rgba(200,220,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
FLASH.forEach(f => { f.material.map = flashTex; });
// lorry
const LOR = grp(); const LN = NEAR[8]; LOR.position.set(LANE_X, 0, LN.z);
const LORB = grp(LOR);
{ const cabM = STD('#2f6fd8', { roughness: 0.4 }), trailM = STD('#f2f2ee', { roughness: 0.6 }), dark = STD('#26282c'); const z0 = -6.1; // cab front at local z -6.1, faces -z
  add(new THREE.BoxGeometry(2.5, 0.12, 2.4), dark, 0, 1.2, z0 + 1.2, LORB); add(new THREE.BoxGeometry(2.5, 0.15, 2.4), cabM, 0, 3.6, z0 + 1.2, LORB);
  add(new THREE.BoxGeometry(2.5, 2.45, 0.12), cabM, 0, 2.4, z0 + 2.35, LORB); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.1, 0.9, 2.4), cabM, s * 1.22, 1.65, z0 + 1.2, LORB); add(new THREE.BoxGeometry(0.1, 1.5, 0.5), cabM, s * 1.22, 2.85, z0 + 2.1, LORB); }
  add(new THREE.BoxGeometry(2.5, 0.95, 0.12), cabM, 0, 1.68, z0 + 0.0, LORB); add(new THREE.BoxGeometry(2.5, 0.25, 0.12), cabM, 0, 3.48, z0, LORB);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.2), STD('#9fc4dc', { transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); ws.position.set(0, 2.75, z0 - 0.01); ws.rotation.y = PI; ws.userData.noAO = true; LORB.add(ws);
  const gr = add(new THREE.BoxGeometry(1.6, 0.6, 0.08), STD('#c9ced6', { metalness: 0.8, roughness: 0.3 }), 0, 1.0, z0 - 0.05, LORB);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.16, 12, 8), STD('#fffbe8', { emissive: '#fff3b0', emissiveIntensity: 0.6 }), s * 0.95, 0.95, z0 - 0.05, LORB);
  add(new THREE.BoxGeometry(2.5, 3.0, 9.6), trailM, 0, 2.6, z0 + 2.6 + 4.9, LORB); add(new THREE.BoxGeometry(2.3, 0.4, 12), dark, 0, 0.75, z0 + 6, LORB);
  const lt = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f6fd8'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('XMAS TREES', w / 2, h / 2); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(8.4, 2.1), L('#ffffff', { map: lt })); p.position.set(s * 1.26, 2.7, z0 + 7.5); p.rotation.y = s * PI / 2; LORB.add(p); }
  for (const z of [z0 + 1.0, z0 + 8.5, z0 + 10]) for (const s of [-1, 1]) { const w = add(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), dark, s * 1.15, 0.5, z, LOR); w.rotation.z = PI / 2; }
  const wh = add(new THREE.TorusGeometry(0.22, 0.03, 6, 18), dark, -0.55, 1.95, z0 + 0.45, LORB); wh.rotation.x = -0.5; LOR.userData.wheel = wh; }
const DRV = makePerson({ skin: SKIN[2], shirt: '#e2453c', pants: '#30343c', hair: '#3a2a1c', brow: '#2a1d14', tache: true, beanie: '#2f6b3e', seed: 9, fat: 1.15 });
// far jam: instanced simple cars
const FAR = []; { const R = rng(12); for (let z = 104; z < 3330; z += 6.0 + R() * 0.8) FAR.push({ z, c: CAR_COL[(R() * CAR_COL.length) | 0], ph: R() * 6 }); }
const farBody = new THREE.InstancedMesh(new THREE.BoxGeometry(1.85, 0.75, 4.2), STD('#ffffff', { roughness: 0.4, metalness: 0.2 }), FAR.length);
const farCab = new THREE.InstancedMesh(new THREE.BoxGeometry(1.6, 0.6, 2.2), STD('#26303c', { roughness: 0.1, metalness: 0.7 }), FAR.length);
const farTail = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.16, 0.06), basic('#ff2a1a'), FAR.length);
[farBody, farCab, farTail].forEach(m => { m.frustumCulled = false; m.castShadow = m !== farTail; m.receiveShadow = true; scene.add(m); }); farTail.userData.noAO = true;
FAR.forEach((f, i) => farBody.setColorAt(i, new THREE.Color(f.c)));
const _M = new THREE.Matrix4();
function farUpdate(t, bounce) { FAR.forEach((f, i) => { const b = bounce ? bounce(f, i) : 0; _M.makeTranslation(LANE_X, 0.5 + b, f.z); farBody.setMatrixAt(i, _M); _M.makeTranslation(LANE_X, 1.2 + b, f.z + 0.25); farCab.setMatrixAt(i, _M); _M.makeTranslation(LANE_X, 0.75 + b, f.z + 2.12); farTail.setMatrixAt(i, _M); });
  farBody.instanceMatrix.needsUpdate = farCab.instanceMatrix.needsUpdate = farTail.instanceMatrix.needsUpdate = true; }
farUpdate(0); let farBounced = false;

// ================= particles: confetti (instanced quads) + points (far burst, sneeze spray) =================
const CONF_N = 3600; const CONFC = ['#ff3b30', '#ffd60a', '#39d353', '#2f7bff', '#ff5ea8', '#5ee0ff', '#ff9f0a', '#ffffff', '#c084fc'];
const CONF = []; { const R = rng(55); for (let i = 0; i < CONF_N; i++) CONF.push({ x: -30 + R() * 64, z: -16 + R() * 70, y0: 7 + R() * 24, v: 2.0 + R() * 1.6, dl: R() * 1.2, ph: R() * 6, w: 1.5 + R() * 2.5, c: CONFC[i % CONFC.length], sp: (R() - 0.5) * 8, s: 0.8 + R() * 0.6 }); }
const confM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.24), new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.5, metalness: 0.2, emissive: '#222222' }), CONF_N); confM.frustumCulled = false; confM.userData.noAO = true; scene.add(confM);
CONF.forEach((c, i) => confM.setColorAt(i, new THREE.Color(c.c)));
const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = V3(0, 0, 0), _s = V3(1, 1, 1);
function confUpdate(t, vis) { confM.visible = vis && t > tRain; if (!confM.visible) return; const u0 = t - tRain;
  CONF.forEach((c, i) => { const u = Math.max(0, u0 - c.dl); let y = c.y0 + 18 * Math.exp(-u * 3) - c.v * u; const ground = 0.15 + 0.02 * (i % 7); let rx = c.ph + u * c.w, rz = c.ph * 2 + u * c.w * 0.7; if (y < ground) { y = ground; rx = PI / 2; rz = c.ph; }
    _e.set(rx, c.ph + u * 0.5, rz); _q.setFromEuler(_e); _v.set(c.x + Math.sin(u * 1.3 + c.ph) * 0.9 + c.sp * (1 - Math.exp(-u)), y, c.z + Math.cos(u * 1.1 + c.ph) * 0.9); confM.setMatrixAt(i, _M.compose(_v, _q, _s.set(c.s, c.s, c.s))); });
  confM.instanceMatrix.needsUpdate = true; }
const PT_N = 9000; const ptPos = new Float32Array(PT_N * 3), ptCol = new Float32Array(PT_N * 4), ptSize = new Float32Array(PT_N);
const ptGeo = new THREE.BufferGeometry(); ptGeo.setAttribute('position', new THREE.BufferAttribute(ptPos, 3)); ptGeo.setAttribute('acol', new THREE.BufferAttribute(ptCol, 4)); ptGeo.setAttribute('size', new THREE.BufferAttribute(ptSize, 1));
const ptMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false,
  vertexShader: 'attribute float size; attribute vec4 acol; varying vec4 vC; void main(){ vC = acol; vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_PointSize = clamp(size * 960.0 / max(0.1, -mv.z), 0.0, 120.0); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying vec4 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = max(abs(d.x), abs(d.y)) * 2.0; if (r > 1.0) discard; gl_FragColor = vec4(vC.rgb * 1.25, vC.a); }' });
const PTS = new THREE.Points(ptGeo, ptMat); PTS.frustumCulled = false; PTS.renderOrder = 5; scene.add(PTS);
let ptK = 0; const _pc = new THREE.Color();
function pt(p, col, a, size) { if (ptK >= PT_N || a <= 0.01) return; ptPos[ptK * 3] = p.x; ptPos[ptK * 3 + 1] = p.y; ptPos[ptK * 3 + 2] = p.z; _pc.set(col); ptCol[ptK * 4] = _pc.r; ptCol[ptK * 4 + 1] = _pc.g; ptCol[ptK * 4 + 2] = _pc.b; ptCol[ptK * 4 + 3] = a; ptSize[ptK] = size; ptK++; }
const VBURST = []; { const R = rng(66); for (let i = 0; i < 4200; i++) { const a = R() * 2 * PI, sp = Math.sqrt(R()); VBURST.push({ d: V3(Math.cos(a) * sp, 0, Math.sin(a) * sp), up: 140 + R() * 260, out: 60 + R() * 260, dl: R() * 0.35, c: CONFC[i % CONFC.length], s: 20 + R() * 16 }); } }
const CRATER = VC.clone().add(V3(0, 440, 0));
// the golden flake
const FLK = new THREE.Mesh(new THREE.PlaneGeometry(0.085, 0.06), new THREE.MeshStandardMaterial({ color: '#ffcf3a', side: THREE.DoubleSide, metalness: 0.6, roughness: 0.25, emissive: '#8a5a00', emissiveIntensity: 0.6 })); FLK.userData.noAO = true; scene.add(FLK);
const FLKG = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,230,120,1)'); gr.addColorStop(0.35, 'rgba(255,200,60,0.55)'); gr.addColorStop(1, 'rgba(255,180,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); FLKG.userData.noAO = true; scene.add(FLKG);

// ================= bursts =================
const BURSTS = makeBursts([
  { p: [MAN_P.x, 1.6, -1.6], t0: tAchoo, n: 14, col: '#ffffff', size: 0.12, spread: 0.35, up: 0.1, life: 0.5, op: 0.55 },
  { p: [SIG_TOP.x, SIG_TOP.y + 0.1, SIG_TOP.z], t0: tLand, n: 8, col: '#ffffff', size: 0.12, spread: 0.3, up: 0.3, life: 0.5, op: 0.8 },
  { p: [CRATER.x, CRATER.y + 10, CRATER.z], t0: tVS, n: 26, col: '#ffffff', size: 90, spread: 160, up: 160, life: 2.2, op: 0.7 },
  { p: [TWX, 23.2, TH.z], t0: tDing, n: 10, col: '#e9dcc0', size: 0.6, spread: 2.5, up: 0.5, life: 0.8, op: 0.5 },
]);

// ================= sky + light =================
const DAY = new THREE.Color('#a9cdef'), WARM = new THREE.Color('#f6c59a');
const SUN0 = sun.intensity, HEMI0 = hemi.intensity;
function mood(w = 0) { SKY.copy(DAY).lerp(WARM, w); scene.background = SKY; sun.intensity = SUN0; sun.color.set('#ffd9b0'); hemi.intensity = HEMI0; hemi.color.set('#e8f0ff'); }

// ================= shots =================
const shot = (a, b, f) => ({ a, b, f });
const C0P = V3(MAN_P.x + 0.1, 1.72, 2.35), C0L = V3(MAN_P.x - 0.02, 1.62, -2.2);
const CAM0 = () => ({ p: C0P, l: C0L, fov: 30, near: 0.04, far: 400, sun: [40, 55, 110], ao: 0.12, foc: [C0P.distanceTo(C0L) - 0.3, 0.5] });
let HATP = V3(0, 0, 0), FLKP = V3(0, 0, 0);
const SH = [
  shot(-1, tFlew - 0.18, CAM0),
  shot(tFlew - 0.18, tLand - 0.3, t => ({ p: V3(2.2, 3.0, 12.5), l: V3(9.2, 2.0, -1.4).lerp(V3(5.4, 4.2, 3.4), smooth((t - tFlew) / (tLand - tFlew))), fov: 38, near: 0.1, far: 900, sun: [40, 55, 110], ao: 0.5, foc: [8, 0.2] })),
  shot(tLand - 0.3, S('s3').start - 0.05, t => { const u = smooth((t - tLand) / 3.4); return { p: V3(5.55, 4.05, lerp(8.6, 7.4, u)), l: V3(4.9, 3.85, 3.95), fov: 30, near: 0.1, far: 900, sun: [30, 50, 100], ao: 0.3, foc: [lerp(4.7, 3.5, u), 0.5] }; }),
  shot(S('s3').start - 0.05, S('s4').start - 0.1, t => ({ p: V3(3.3, 3.7, 4.7), l: V3(-2.2, 1.9, 17), fov: 40, near: 0.1, far: 1500, sun: [-60, 60, -60], ao: 0.6, foc: [12, 0.2] })),
  shot(S('s4').start - 0.1, S('s5').start - 0.08, t => { const u = smooth((t - (S('s4').start - 0.1)) / (S('s5').start - S('s4').start)); const p = kf([[0, 6, 7, -4], [0.5, 18, 60, -50], [1, 28, 140, -120]], u); return { p, l: V3(-2, 0, lerp(30, 900, ease(u))), fov: lerp(50, 36, u), near: 0.3, far: 6000, sun: [-60, 60, -60], ao: 1.0, foc: [10, 0], fogFar: 1 }; }),
  shot(S('s5').start - 0.08, S('s6').start - 0.08, t => { const u = smooth((t - S('s5').start) / 3.4); return { p: V3(-5.7, 3.3, lerp(45.6, 46.4, u)), l: V3(-2.6, 2.6, LN.z - 4.9), fov: 36, near: 0.1, far: 1500, sun: [-30, 50, -90], ao: 0.4, foc: [5.8, 0.35] }; }),
  shot(S('s6').start - 0.08, S('s7').start - 0.08, t => { const u = smooth((t - S('s6').start) / 3.6); return { p: V3(2.2, lerp(13, 17, u), lerp(30, 22, u)), l: V3(-2, 1, lerp(95, 110, u)), fov: 46, near: 0.3, far: 3000, sun: [-60, 60, -60], ao: 1.0, foc: [10, 0], fogFar: 0.6 }; }),
  shot(S('s7').start - 0.08, S('s8').start - 0.1, t => { const u = smooth((t - S('s7').start) / 3); return { p: V3(lerp(-3.4, -4.6, u), 23.2, TH.z + 0.4), l: V3(TWX, 23.4, TH.z), fov: 36, near: 0.2, far: 2000, sun: [70, 40, 30], ao: 0.6, foc: [13, 0.25] }; }),
  shot(S('s8').start - 0.1, tAh - 0.05, t => { const u = smooth((t - S('s8').start) / 3); return { p: V3(lerp(70, 64, u), 13, lerp(-22, -20, u)), l: V3(-900, 250, 250), fov: lerp(54, 50, u), near: 0.3, far: 6000, sun: [60, 50, -20], ao: 0.6, foc: [10, 0], fogFar: 1, vol: true }; }),
  shot(tAh - 0.05, tConf - 0.08, t => ({ p: V3(10, 8, -6), l: VC.clone().add(VU.clone().multiplyScalar(260)).setY(370), fov: 36, near: 1, far: 6000, sun: [60, 50, -20], ao: 0, foc: [10, 0], fogFar: 1, vol: true })),
  shot(tConf - 0.08, tBut - 0.06, t => { const u = smooth((t - tConf) / 2.4); return { p: V3(-4.4, lerp(2.2, 2.6, u), lerp(1.2, 0.6, u)), l: V3(-1.6, lerp(3.4, 4.6, u), 24), fov: 46, near: 0.1, far: 2000, sun: [-60, 60, -60], ao: 0.6, foc: [9, 0.2], conf: true }; }),
  shot(tBut - 0.06, tOff + 0.12, t => { const u = smooth((t - tBut) / (tOnHat - tBut)); const p = V3(lerp(6.0, 6.25, u), lerp(3.4, 4.1, u), lerp(9.6, 7.6, u)); const l = FLKP.clone().lerp(SIG_HAT_P.clone().add(V3(0.15, 0.25, 0)), smooth((t - tOnHat + 1.1) / 1.0)); return { p, l, fov: 42, near: 0.04, far: 2000, sun: [-30, 60, 60], ao: 0.3, foc: [p.distanceTo(l), 0.3], conf: true }; }),
  shot(tOff + 0.12, tM0, t => ({ p: V3(8.8, 2.6, 5.0), l: V3(9.45, 2.0, -1.75), fov: 31, near: 0.1, far: 900, sun: [40, 55, 110], ao: 0.4, foc: [7.4, 0.3] })),
  shot(tM0, 99, CAM0),
];
const shotAt = t => SH.find(s => t >= s.a && t < s.b) || SH[SH.length - 1];
let aoR = -1;
function applyShot(c, t, shake) {
  const ph = 2 * PI * t / TOTAL; const drift = V3(Math.sin(ph * 3) * 0.02, Math.sin(ph * 5) * 0.015, 0).multiplyScalar(Math.min(4, c.p.distanceTo(c.l)) * 0.3);
  camera.position.copy(c.p).add(drift).add(V3(shake * Math.sin(t * 61), shake * Math.sin(t * 47 + 1), shake * Math.sin(t * 53 + 2))); camera.lookAt(c.l);
  camera.fov = c.fov; camera.near = c.near; camera.far = c.far; camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  const tgt = c.vol ? V3(-20, 0, 10) : c.l; sun.position.copy(tgt).add(V3(...c.sun)); sun.target.position.copy(tgt); sun.target.updateMatrixWorld();
  const sc = c.vol ? 70 : Math.max(8, Math.min(85, c.p.distanceTo(c.l) * 1.6)); Object.assign(sun.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc }); sun.shadow.camera.updateProjectionMatrix();
  if (aoPass && c.ao !== aoR) { aoR = c.ao; aoPass.enabled = c.ao > 0; if (c.ao > 0) aoPass.updateGtaoMaterial({ radius: c.ao, thickness: Math.max(0.2, c.ao * 1.4) }); }
}

// ================= motion of the hat + flake =================
function headPose() { MAN.g.updateMatrixWorld(true); const hp = MAN.head.getWorldPosition(V3(0, 0, 0)); const q = MAN.head.getWorldQuaternion(new THREE.Quaternion()); return { hp, q }; }
let HAT_ON = null; // world pose of the hat when worn: computed per frame from the head
function hatWorn() { const { hp, q } = headPose(); const p = V3(0, 0.25, -0.04).applyQuaternion(q).add(hp); return { p, q: q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.18, 0.5, 0.12))) }; }
const SIG_HAT_P = V3(SIG_TOP.x + 0.03, SIG_TOP.y + 0.11, SIG_TOP.z + 0.02), SIG_HAT_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.12, 2.3, -0.16));
function hatPose(t) { const lt = LT(t);
  if (lt < tPop) return hatWorn();
  if (lt < tFlew) { const w = hatWorn(); const u = lt - tPop; const up = 0.42 * easeOut(clamp(u / 0.25)) + 0.05 * Math.sin(u * 7); const p = w.p.clone().add(V3(0.03 * Math.sin(u * 5), up, 0.02 * Math.cos(u * 4))); const q = w.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25 * Math.sin(u * 6), u * 3.2, 0.25 * Math.cos(u * 5)))); return { p, q }; }
  if (lt < tLand) { const w = hatWorn(); const p0 = w.p.clone().add(V3(0.03 * Math.sin((tFlew - tPop) * 5), 0.42 + 0.05 * Math.sin((tFlew - tPop) * 7), 0)); const u = (lt - tFlew) / (tLand - tFlew);
    const p = kf([[0, p0.x, p0.y, p0.z], [0.18, MAN_P.x - 0.1, 2.02, -1.55], [0.5, 7.9, 3.9, 0.9], [0.82, 5.4, 4.95, 3.4], [1, SIG_HAT_P.x, SIG_HAT_P.y, SIG_HAT_P.z]], u);
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.9 * Math.sin(u * 9), 2.3 * u + u * 7, 0.6 * Math.sin(u * 7))); q.slerp(SIG_HAT_Q, smooth((u - 0.75) / 0.25)); return { p, q }; }
  if (t < tOff) { const u = t - tLand; const b = u < 0.5 ? 0.06 * Math.exp(-u * 8) * Math.abs(Math.sin(u * 22)) : 0; return { p: SIG_HAT_P.clone().add(V3(0, b, 0)), q: SIG_HAT_Q.clone(), sq: 1 - 0.25 * Math.exp(-u * 9) * Math.abs(Math.cos(u * 20)) }; }
  // flies back (with the flake) into the tram, onto his head
  const w = hatWorn(); const u = clamp((t - tOff) / (tBack - tOff));
  const p = kf([[0, SIG_HAT_P.x, SIG_HAT_P.y, SIG_HAT_P.z], [0.25, 5.8, 5.0, 3.2], [0.6, 8.0, 3.2, 0.2], [0.85, MAN_P.x - 0.05, 2.25, -1.55], [1, w.p.x, w.p.y, w.p.z]], u);
  const q = SIG_HAT_Q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.7 * Math.sin(u * 8), u * 9, 0.5 * Math.sin(u * 6)))); q.slerp(w.q, smooth((u - 0.7) / 0.3)); return { p, q };
}
function pomWorld() { HAT.updateMatrixWorld(true); return HAT.userData.pom.getWorldPosition(V3(0, 0, 0)).add(V3(0, 0.085, 0)); }
function nosePt() { MAN.g.updateMatrixWorld(true); return MAN.nose.getWorldPosition(V3(0, 0, 0)).add(V3(0.025, 0.05, 0.06).applyQuaternion(MAN.head.getWorldQuaternion(new THREE.Quaternion()))); }
const FL_A = V3(1.0, 11, 15);
function flakePos(t) { // world position (before tOnHat / after tSlide); in between it rides the hat
  if (t >= tNose) return 'nose'; if (t >= tSlide) return 'slide'; if (t >= tOnHat) return 'pom';
  if (t < tBut - 0.3) return t < tAchoo ? 'nose' : null;
  { const u = clamp((t - (tBut - 0.3)) / (tOnHat - tBut + 0.3)); const p = kf([[0, FL_A.x, FL_A.y, FL_A.z], [0.35, 2.4, 7.5, 11], [0.7, 4.0, 5.4, 6.6], [1, POM_ON.x, POM_ON.y, POM_ON.z]], ease(u)); p.x += 0.6 * Math.sin(u * 11) * (1 - u); p.z += 0.4 * Math.cos(u * 9) * (1 - u); return p; }
}

let POM_ON = V3(0, 0, 0); { const hp = hatPose(tOnHat); HAT.position.copy(hp.p); HAT.quaternion.copy(hp.q); POM_ON = pomWorld(); }
// ================= update =================
let SCR = {};
function update(t) {
  gt = t; ptK = 0; const lt = LT(t);
  // man: tickle -> ACHOO -> shock, hat gone -> hat back -> tickle again
  const tk = lt < tAchoo ? smooth((lt - (tNose - TOTAL)) / (tAchoo - (tNose - TOTAL))) : 0; const ach = lt >= tAchoo ? Math.exp(-(lt - tAchoo) * 5) : 0;
  const pre = lt < tAchoo ? Math.pow(tk, 1.5) : 0; const after = lt >= tAchoo && lt < tM0 - TOTAL + TOTAL; // (always true after the sneeze until the loop)
  const shockU = lt > tPop + 0.12 && t < tBack ? 1 : 0; const lookUp = lt > tPop && lt < tFlew + 0.6 ? 1 : 0; const grab = win(lt, tFlew - 0.15, tFlew + 0.7, 0.15);
  const happy = t > tBack + 0.15 && t < tNose - 0.05;
  pose(MAN, { pos: MAN_P, yaw: -PI / 2 + 0.72, sit: 1, look: 0.78 - 0.08 * pre, nod: -0.32 * pre + 0.42 * ach - 0.35 * lookUp * (1 - ach), headRoll: 0.06 * pre,
    mood: shockU ? 'shock' : 'happy', squint: pre * 0.95, ohm: pre > 0.05 ? 0.35 + 0.65 * pre : ach > 0.3 ? 0.6 : shockU ? 1 : 0, noseW: 0.25 * pre * (0.6 + 0.4 * Math.sin(lt * 23)) + 0.3 * ach, lookE: lookUp ? [0, 1] : null,
    armR: [0.18 + 2.1 * grab, 0.4 + 0.5 * grab], armL: [0.12, 0.55], squash: 1 - 0.12 * ach + 0.03 * pre });
  pose(PASS, { pos: PASS_P, yaw: -PI / 2, sit: 1, mood: 'happy', squint: 1, nod: 0.25 + 0.04 * Math.sin(2 * PI * 2 * t / TOTAL), armR: [0.1, 0.6], armL: [0.1, 0.6] });
  // hat
  const hp = hatPose(t); HAT.position.copy(hp.p); HAT.quaternion.copy(hp.q); HATB.scale.set(1 / Math.sqrt(hp.sq || 1), hp.sq || 1, 1 / Math.sqrt(hp.sq || 1)); HATP = hp.p;
  // flake
  const fp = flakePos(t); FLK.visible = fp !== null;
  if (fp === 'nose') { const np = nosePt(); FLK.position.copy(np); FLK.quaternion.copy(MAN.head.getWorldQuaternion(new THREE.Quaternion())).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.25, 0.3, 0.5))); }
  else if (fp === 'pom') { FLK.position.copy(pomWorld()); FLK.rotation.set(-PI / 2 + 0.3, 0.4, 0.2); }
  else if (fp === 'slide') { const u = clamp((t - tSlide) / (tNose - tSlide)); const p0 = pomWorld(), p1 = nosePt(); const p = p0.clone().lerp(p1, ease(u)); p.x += 0.05 * Math.sin(u * PI * 3) * (1 - u); p.y += 0.06 * Math.sin(u * PI); FLK.position.copy(p); FLK.rotation.set(-1.2 + u * 0.5 + 0.5 * Math.sin(u * 12) * (1 - u), 0.4 + u * 3, 0.4); }
  else if (fp) { FLK.position.copy(fp); FLK.rotation.set(t * 5.3, t * 3.1, t * 4.2); }
  FLKP = FLK.position.clone(); FLKG.position.copy(FLKP); const gl_ = fp && fp.isVector3 ? 1 : 0; FLKG.visible = gl_ > 0; FLKG.scale.setScalar(0.45 + 0.08 * Math.sin(t * 9)); FLKG.material.opacity = 0.85;
  // traffic light face
  const hatOn = t >= tLand && t < tOff; const face = hatOn ? ramp(t, tRedW - 0.15, tRedW + 0.15) : 0; drawRed(face, t);
  redHalo.material.opacity = 0.28 + 0.1 * face;
  // queue
  NEAR.forEach((n, i) => { if (n.lorry) return; const z = nearX(n, t); n.g.visible = t > n.ts - 1.6; n.g.position.set(LANE_X, 0, z); const dz = n.ts - t; n.g.userData.bodyG.rotation.set(dz < 0 && dz > -0.6 ? 0.05 * Math.sin(-dz * 12) * Math.exp(dz * 4) : 0, 0, 0); n.g.userData.wheels.forEach(w => w.rotation.x = -(z - n.z) / 0.34); n.g.userData.tl.emissiveIntensity = t > n.ts - 0.8 ? 2.6 : 0.35; });
  const hornBeat = t > tChorus - 0.1 && t < S('s7').start ? 1 : 0; const beatY = (k) => hornBeat ? 0.09 * Math.max(0, Math.sin(PI * ((t - tChorus) / 0.25 + k))) : 0;
  NEAR.forEach((n, i) => { if (!n.lorry && hornBeat) n.g.position.y = beatY(i * 0.37); });
  SNAP.forEach((s, k) => { const n = s.n; const z = nearX(n, t); const up = ramp(t, s.tUp, s.tUp + 0.35); const cheer = t > tConf - 0.1 ? 1 : 0; const pk = s.fl.reduce((a, f) => Math.max(a, win(t, f - 0.15, f + 0.25, 0.08)), 0);
    const by = n.g.position.y;
    pose(s.u, { vis: up > 0.01, pos: V3(LANE_X - 0.1, 0.55 + 0.85 * back(up) + by, z + 0.15), yaw: Math.atan2(4.9 - LANE_X, 3.95 - z) + (k % 2 ? 0.25 : -0.25), noLegs: true, armR: cheer ? [2.6 + 0.2 * Math.sin(t * 9 + k), 0.2] : [0.5 + 0.3 * pk, 1.75 + 0.25 * pk], armL: cheer ? [2.6 + 0.2 * Math.sin(t * 9 + k + 1), 0.2] : [0.25, 0.5], mood: cheer ? 'shock' : 'happy', nod: cheer ? -0.25 : -0.15, look: -0.15 });
    s.u.g.updateMatrixWorld(true); const pp = s.u.phone.getWorldPosition(V3(0, 0, 0)); FLASH[k].position.copy(pp); const fa = s.fl.reduce((a, f) => Math.max(a, t > f && t < f + 0.18 ? 1 - (t - f) / 0.18 : 0), 0); FLASH[k].material.opacity = fa * 0.95; FLASH[k].scale.setScalar(0.4 + 1.6 * fa); FLASH[k].visible = fa > 0; });
  // lorry + driver
  { const ld = LN.z; const honk = t > tHonk - 0.05 && t < tHonk + 1.9 ? 1 : 0; const chor = t > tChorus - 0.1 && t < S('s7').start ? 1 : 0; const bored = t < tHonk - 0.05;
    const bob = hornBeat ? beatY(2.2) : 0; LOR.position.y = bob;
    pose(DRV, { pos: V3(LANE_X - 0.55, 1.45 + bob, ld - 6.1 + 1.15), yaw: PI, sit: 1, mood: 'happy', squint: bored ? 0.62 : 0, ohm: bored ? (win(t, tBored - 0.1, tBored + 0.8, 0.2) * 0.5) : (honk || chor) ? 0.6 + 0.3 * Math.sin(t * 25) : 0, nod: bored ? 0.15 : -0.05, headRoll: bored ? 0.22 : 0.1 * Math.sin(t * 8),
      armL: bored ? [0.35, 1.65] : [0.3, 1.2], armR: honk ? [0.05, 1.05 - 0.08 * Math.abs(Math.sin(t * 25))] : chor ? [2.4 + 0.3 * Math.sin(t * 12.5), 0.3] : [0.1, 0.9] }); }
  // far jam bounce (only while honking)
  if (hornBeat) { farUpdate(t, (f, i) => 0.09 * Math.max(0, Math.sin(PI * ((t - tChorus) / 0.25 + f.ph)))); farBounced = true; } else if (farBounced) { farUpdate(t); farBounced = false; }
  // bell
  { const awake = t > tBellW; const sh = awake ? win(t, tBellW, tDing + 0.2, 0.08) : 0; const sw = t > tDing ? 0.42 * Math.sin((t - tDing) * PI / (tDong - tDing)) * Math.exp(-(t - tDing) * 0.5) : 0;
    BELL.rotation.x = sw; BELLB.scale.set(1 + 0.08 * sh, 1 - 0.1 * win(t, tBellW, tBellW + 0.25, 0.08), 1 + 0.08 * sh);
    BELL.userData.clapper.position.z = -Math.sin(sw * 2.5) * 0.7;
    bellEyes.forEach((e, i) => { const c = !awake ? 1 : lerp(1, 0, ramp(t, tBellW, tBellW + 0.12)); e.setLid(Math.max(c, t > tDing - 0.05 && t < tDing + 0.2 ? 0.8 : 0)); e.scale.setScalar(1 + 0.4 * sh); e.setLook(0, 0); });
    bellMouth.visible = awake; bellMouth.scale.set(0.3, 0.8 + 0.7 * sh, 1.5); bellSmile.visible = !awake; bellBrows.forEach(b => { b.position.y = -0.73 + 0.08 * sh; }); }
  // volcano
  { const awake = t > tVolW; const shock = awake ? win(t, tVolW + 0.05, tAh - 0.1, 0.15) : 0; const ah = win(t, tAh - 0.05, tVS, 0.2); const atch = t > tVS ? Math.exp(-(t - tVS) * 3) : 0;
    vEyes.forEach((e, i) => { e.setLid(!awake ? 1 : Math.max(lerp(1, 0, ramp(t, tVolW, tVolW + 0.25)), t < tVS ? 0.78 * ramp(t, tAh, tAh + 0.3) : 0, t >= tVS && t < tVS + 0.5 ? 1 : 0)); e.scale.setScalar(1 + 0.35 * shock); });
    VOL.scale.set(1 + 0.04 * atch, 1 + 0.06 * ah - 0.1 * atch, 1 + 0.04 * atch); vMouth.scale.set(1.5, 0.35 + 0.6 * shock + 0.5 * ah + 0.8 * atch, 0.3); vNose.scale.setScalar(1 + 0.25 * ah * (0.6 + 0.4 * Math.sin(t * 18)));
    vBrows.forEach((b, i) => { b.position.y = 298 + 25 * shock - 15 * ah; }); }
  // particles: far confetti burst from the crater
  if (t > tVS - 0.05 && t < tBut + 0.5) for (let i = 0; i < VBURST.length; i++) { const b = VBURST[i]; const u = t - tVS - b.dl; if (u < 0) continue; const k = 1 - Math.exp(-u * 1.1);
    const p = CRATER.clone().add(V3(b.d.x * b.out * k + VU.x * 260 * k * k, b.up * k - 25 * u * u, b.d.z * b.out * k + VU.z * 260 * k * k)); pt(p, b.c, clamp(1.2 - u * 0.25), b.s); }
  ptGeo.attributes.position.needsUpdate = ptGeo.attributes.acol.needsUpdate = ptGeo.attributes.size.needsUpdate = true; ptGeo.setDrawRange(0, ptK); PTS.visible = ptK > 0;
  BURSTS.update(t);
  // camera
  const s = shotAt(t); const c = s.f(t);
  confUpdate(t, !!c.conf);
  mood(c.vol ? 0.25 : 0.12);
  scene.fog.near = c.fogFar ? 900 + 1200 * c.fogFar : 380; scene.fog.far = c.fogFar ? 2600 + 4000 * c.fogFar : 1150;
  let shake = shakeAt(t, tAchoo, 0.012, 0.35) + shakeAt(t, tDing, 0.08, 0.5) + shakeAt(t, tDong, 0.06, 0.5) + shakeAt(t, tVS, 0.35, 0.9) + (c.vol ? shakeAt(t, tVolW, 0.06, 0.6) : 0);
  let fp2 = punch(t, tAchoo, 0.12, 0.35) * punch(t, tLand, 0.1, 0.35) * punch(t, tRedW + 0.2, 0.08, 0.4) * punch(t, tThree, 0.06, 0.4) * punch(t, tHonk, 0.08, 0.3) * punch(t, tBellW, 0.1, 0.35) * punch(t, tDing, 0.06, 0.3) * punch(t, tVolW, 0.06, 0.4) * punch(t, tVS, 0.14, 0.5) * punch(t, tBack, 0.06, 0.3);
  c.fov *= fp2; applyShot(c, t, shake);
  setFocus(c.foc[0], c.foc[1]);
  SCR = { man: project(MAN.head.getWorldPosition(V3(0, 0, 0))), sig: project(SIG_TOP.clone()), lorry: project(V3(LANE_X, 3.3, LN.z - 6)), bell: project(V3(TWX, 24.5, TH.z)), vol: project(VC.clone().add(V3(0, 470, 0))), crater: project(CRATER.clone()), hat: project(HATP.clone()),
    cars: Array.from({ length: 16 }, (_, i) => project(V3(LANE_X, 2.5, (FAR[i * 2] || FAR[0]).z))), near: NEAR.filter(n => !n.lorry).map(n => project(V3(LANE_X, 2.6, n.z))) };
}

// ================= HUD =================
function hud(t) {
  const F = (txt, x, y, a, b, size, col = YEL, rot = 0) => floatText(txt, x, y, t, a, b, size, col, rot);
  const lt = LT(t);
  // "ah... ah..." during the tickle (end of the video + start)
  if (lt < tAchoo - 0.05 && lt > tNose - TOTAL + 0.15) { const k = smooth((lt - (tNose - TOTAL)) / (tAchoo - (tNose - TOTAL))); ctx.save(); ctx.globalAlpha = 0.95; ctx.font = `900 ${70 + 50 * k}px Inter`; ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.textAlign = 'center';
    const txt = lt < 0.6 ? 'ah...' : lt < 1.8 ? 'ah... AH...' : 'AAAH...'; const x = W / 2 - 40 + 6 * Math.sin(t * 30) * k, y = 620; ctx.strokeText(txt, x, y); ctx.fillText(txt, x, y); ctx.restore(); }
  F('ACHOO!', W / 2, 640, tAchoo - 0.06, tAchoo + 0.95, 170, YEL, -0.08);
  F('MY HAT!', W / 2 + 120, 760, tPop + 0.5, tFlew - 0.2, 100, '#ffffff', 0.08);
  F('WHOOSH', W / 2, 620, tFlew, tLand - 0.4, 100, '#ffffff', -0.05);
  F('PLOP!', W / 2 - 160, 620, tLand, tLand + 0.8, 120, YEL, -0.08);
  F('HO HO HO!', W / 2, 620, tSantaW + 0.05, S('s2').end + 0.35, 120, '#ffffff', 0.06);
  for (const [i, s] of SNAP.entries()) for (const f of s.fl) { if (t > f && t < f + 0.5 && i % 2 === (f > tPhoto ? 1 : 0)) { const p = project(FLASH[i].position.clone()); if (p.ok) F('CLICK!', clamp(p.x, 180, W - 180), Math.max(520, p.y - 120), f, f + 0.5, 70, '#ffffff', (i % 2 ? 0.1 : -0.1)); } }
  F('3 KM', W / 2, 700, tThree - 0.05, S('s4').end + 0.4, 200, YEL, -0.05);
  F('SIGH...', W / 2 + 140, 600, tBored, tHonk - 0.15, 90, '#ffffff', 0.06);
  if (t > tHonk && t < S('s6').start) { for (let k = 0; k < 6; k++) { const t0 = tHonk + k * 0.25, ph = clamp((t - t0) / 1.3); if (t < t0 || ph >= 1) continue; ctx.save(); ctx.globalAlpha = Math.sin(PI * ph); ctx.font = `900 ${110}px DejaVu Sans, sans-serif`; ctx.fillStyle = [YEL, '#ffffff', '#ff5ea8'][k % 3]; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.textAlign = 'center';
    const x = W / 2 - 220 + k * 90 + 30 * Math.sin(ph * 6 + k), y = 700 - 260 * ph; ctx.strokeText(k % 2 ? '♫' : '♪', x, y); ctx.fillText(k % 2 ? '♫' : '♪', x, y); ctx.restore(); } }
  F('HONK HONK!', W / 2, 620, tHonk + 0.1, tHonk + 1.3, 110, YEL, -0.06);
  if (t > tChorus - 0.2 && t < S('s7').start) SCR.cars.concat(SCR.near).forEach((p, k) => { if (!p.ok) return; const ph = ((t - tChorus) * 0.9 + hash(k) ) % 1; ctx.save(); ctx.globalAlpha = Math.sin(PI * ph) * 0.95; ctx.font = `900 ${70}px DejaVu Sans, sans-serif`; ctx.fillStyle = [YEL, '#ffffff', '#ff5ea8', '#5ee0ff'][k % 4]; ctx.strokeStyle = '#000'; ctx.lineWidth = 6; ctx.textAlign = 'center'; const x = clamp(p.x, 80, W - 80) + 20 * Math.sin(ph * 7), y = Math.max(480, p.y) - 220 * ph; ctx.strokeText('♪', x, y); ctx.fillText('♪', x, y); ctx.restore(); });
  F('EVERYBODY!', W / 2, 600, tWhole - 0.05, tChorus - 0.1, 110, '#ffffff', 0.05);
  if (t > S('s7').start - 0.1 && t < tBellW) { const b = SCR.bell; if (b.ok) for (let k = 0; k < 3; k++) { const ph = (t * 0.7 + k / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(PI * ph) * 0.9; ctx.font = `900 ${50 + 30 * ph}px Inter`; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.textAlign = 'center'; const x = clamp(b.x, 160, W - 160) + 70 * ph, y = Math.min(b.y, 900) - 160 * ph; ctx.strokeText('z', x, y); ctx.fillText('z', x, y); ctx.restore(); } }
  F('?!', W / 2 + 180, 600, tBellW + 0.05, tDing - 0.1, 140, YEL, 0.1);
  F('DING!', W / 2 - 150, 620, tDing, tDing + 0.8, 150, YEL, -0.1);
  F('DONG!', W / 2 + 150, 700, tDong, tDong + 0.9, 150, '#ffffff', 0.1);
  if (t > S('s8').start - 0.1 && t < tVolW) { const b = SCR.vol; if (b.ok) for (let k = 0; k < 3; k++) { const ph = (t * 0.6 + k / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(PI * ph) * 0.9; ctx.font = `900 ${60 + 40 * ph}px Inter`; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.textAlign = 'center'; const x = clamp(b.x, 160, W - 160) + 80 * ph, y = clamp(b.y, 560, 900) - 160 * ph; ctx.strokeText('Z', x, y); ctx.fillText('Z', x, y); ctx.restore(); } }
  F('HUH?!', W / 2, 600, tVolW + 0.1, tAh - 0.2, 130, YEL, -0.06);
  F('AAAH...', W / 2, 600, tAh, tVS - 0.05, 120, '#ffffff', 0.05);
  F('ACHOOO!!!', W / 2, 640, tVS - 0.05, tVS + 1.0, 140, YEL, -0.08);
  F('CONFETTI!', W / 2, 620, tConf, tBut - 0.2, 130, '#ffffff', 0.06);
  F('PLOP.', W / 2 + 120, 640, tBack, tBack + 0.8, 110, YEL, 0.08);
  if (t > tBut && t < tOnHat - 0.1) { const p = project(FLKP.clone()); if (p.ok) { const a = win(t, tBut, tOnHat - 0.1, 0.2); ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = YEL; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(p.x, p.y, 62 + 6 * Math.sin(t * 10), 0, 7); ctx.stroke(); ctx.font = '900 56px Inter'; ctx.fillStyle = YEL; ctx.strokeStyle = '#000'; ctx.lineWidth = 8; ctx.textAlign = 'center'; const ty = p.y + (p.y > 900 ? -100 : 125); ctx.strokeText('THIS ONE', p.x, ty); ctx.fillText('THIS ONE', p.x, ty); ctx.restore(); } }
  speedLines(t, tAchoo, tAchoo + 0.5, 0.6, W / 2, H * 0.5);
  speedLines(t, tVS, tVS + 0.8, 0.8, W / 2, H * 0.45);
  speedLines(t, tBut + 0.2, tOnHat - 0.3, 0.5, W / 2, H * 0.5);
}
window.dbg = { MAN, HAT, SIG, TRAM, BELL, VOL, SH, NEAR };
start(update, hud);
