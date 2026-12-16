// Episode 114 (classic format, LOOK2): seafront drive - one gondola drops off the big wheel, the wheel breaks loose and rolls straight at you.
// wrong: reverse, full throttle -> the wheel is faster, a gondola scoops you up, over the top, dropped into the giant ice-cream cone (flavour of the day: car).
// right: stop, handbrake, exactly in the middle -> the empty slot passes right over you (Buster Keaton) -> the wheel stops in the sea with the best view -> the missing gondola becomes your roof box.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, makeLandscape, plane, box, asphaltMat, roundedPath, pathAt,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI;
function mono(keys) { // monotone cubic through [t, v]
  const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) { const a = d[i - 1], b = d[i]; m.push(i === 0 || i === n - 1 ? 0 : a * b <= 0 ? 0 : 2 * a * b / (a + b)); }
  return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] < t) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; };
}
// ---------------- timing ----------------
const isRight = t => t > tRew0 + 0.5;
const tSeaW = WT('hook1', 'Sea'), tBig = WT('hook1', 'Big'), tPing = WT('hook2', 'ping'), tDrops = WT('hook2', 'drops'), tOff = WT('hook2', 'off'), tBreaks = WT('hook2', 'breaks'), tRolls = WT('hook2', 'rolls'), tWhat = WT('hook2', 'What');
const tQ1 = S('wrong1').start - 0.1, tRevs = WT('wrong1', 'Reverse'), tFull = WT('wrong1', 'Full'), tBut = S('wrong2').start, tClonk = WT('wrong2', 'Clonk') + 0.04, tScoops = WT('wrong2', 'scoops'), tOver = WT('wrong2', 'Over');
const tDropY = WT('wrong3', 'drops'), tCone = WT('wrong3', 'cone') + 0.1, tFlav = WT('wrong3', 'Flavour'), tCar = WT('wrong3', 'car');
const tStop = WT('right2', 'Stop'), tHand = WT('right2', 'Handbrake'), tLook = WT('right2', 'And'), tOne = WT('right2', 'one'), tSo = S('right3').start, tMove = WT('right3', 'move'), tPass = S('right3').end + 0.95;
const tNot = S('right4').start, t5 = S('right5').start, tSea = WT('right5', 'sea'), tStops = WT('right5', 'And'), tAgain = WT('right5', 'Another'), t6 = S('right6').start, tThat = WT('right6', 'That'), tYours = WT('right6', 'yours'), tExam = WT('right7', 'Exam'), tOutro = S('outro').start;

// ---------------- world: seafront (hero drives to -z, sea on the left = -x, town on the right = +x) ----------------
scene.background = new THREE.Color('#7fc4f4'); scene.fog.near = 340; scene.fog.far = 1250;
makeLandscape({ avoid: (x, z) => x < 46, fieldAvoid: (x, z, w, d) => x - w / 2 < 50, seed: 114, trees: 900, near: [160, -60, 160, 400] });
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const sandT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#f0dba4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { const v = R(); g.fillStyle = v < 0.5 ? 'rgba(205,175,115,0.35)' : 'rgba(255,246,215,0.45)'; g.fillRect(R() * w, R() * h, 2 + R() * 2, 2); }
  g.strokeStyle = 'rgba(190,160,100,0.28)'; g.lineWidth = 3; for (let i = 0; i < 22; i++) { const y = R() * h; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 6 * Math.sin(x / w * PI * 4 + i)); g.stroke(); } }, true);
plane(-40, -12, -900, 700, L('#ffffff', { map: sandT, ...ofs(2) }), 0.03, 12);
const seaT = canvasTex(1024, 1024, (g, w, h) => { const R = rng(17); g.fillStyle = '#2b9fcb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = R() * w, y = R() * h, l = 14 + R() * 50; g.strokeStyle = R() < 0.55 ? 'rgba(18,110,160,0.35)' : 'rgba(170,232,245,0.5)'; g.lineWidth = 2 + R() * 4; for (const oy of [0, -h, h]) { g.beginPath(); g.moveTo(x + oy * 0, y + oy); g.quadraticCurveTo(x + 7, y + oy + l / 2, x, y + oy + l); g.stroke(); } } }, true);
const seaM = STD('#ffffff', { map: seaT, roughness: 0.22, metalness: 0.1 });
plane(-1700, -36, -1700, 1700, seaM, 0.06, 34);
const foamT = canvasTex(256, 1024, (g, w, h) => { const R = rng(3); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 420; i++) { const y = R() * h, e = 120 + 45 * Math.sin(y / h * PI * 6) + 20 * Math.sin(y / h * PI * 14); for (const oy of [0, -h, h]) { g.beginPath(); g.arc(e - Math.pow(R(), 2) * 70, y + oy, 5 + R() * 13, 0, 7); g.fill(); } } }, true);
const FOAM = []; for (const [x, w] of [[-35, 8], [-46, 6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1600), new THREE.MeshLambertMaterial({ map: foamT.clone(), transparent: true, depthWrite: false, ...ofs(5) })); m.material.map.repeat.set(1, 30); m.material.map.needsUpdate = true; m.rotation.x = -PI / 2; m.position.set(x, 0.1, -100); m.userData.noAO = true; scene.add(m); FOAM.push(m); }
// promenade, road, pavements
const paveT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#d8c9b0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 214 + R() * 24 | 0; g.fillStyle = (i + j) % 2 ? `rgb(${v},${v - 12},${v - 34})` : `rgb(${v - 8},${v - 30},${v - 52})`; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } }, true);
const paveM = L('#ffffff', { map: paveT, ...ofs(3) });
plane(-12.5, -4.9, -900, 700, paveM, 0.05, 6); plane(4.9, 60, -135, 190, paveM, 0.04, 6);
plane(-4.9, 4.9, -900, 700, asphaltMat, 0.06, 9);
const markM = L('#ffffff', ofs(5)); for (const x of [-4.6, 4.6]) plane(x - 0.08, x + 0.08, -900, 700, markM, 0.075, 4);
for (const [a, b] of [[-5.15, -4.9], [4.9, 5.15]]) box(b - a, 0.14, 1600, L('#e9e4da'), (a + b) / 2, 0.05, -100, false);
const arT = canvasTex(128, 512, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(52, 190, 24, 310); g.beginPath(); g.moveTo(64, 10); g.lineTo(118, 200); g.lineTo(10, 200); g.fill(); });
for (const z of [-14, -44, 22, 62, 92]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 4.6), new THREE.MeshLambertMaterial({ map: arT, transparent: true, ...ofs(6) })); m.rotation.x = -PI / 2; m.position.set(0, 0.085, z); m.receiveShadow = true; scene.add(m); }
// palms (left promenade edge, gaps where the wheel crosses)
const palm = (x, z, s, r) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; g.scale.setScalar(s); scene.add(g); const tm_ = L('#9a7448'), lf = L('#3f9a3a', { side: THREE.DoubleSide }), lf2 = L('#57b544', { side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17 - i * 0.008, 0.22 - i * 0.008, 1.05, 9), tm_); m.position.set(0.05 * i * i * 0.5, 0.5 + i, 0); m.rotation.z = -0.05 * i; m.castShadow = true; g.add(m); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI, p = []; const sh = []; for (let j = 0; j <= 8; j++) { const u = j / 8, rr_ = 3.1 * u, y = 0.8 * Math.sin(u * 2.2) - 1.7 * u * u, w = 0.42 * Math.sin(PI * Math.min(1, u * 0.95 + 0.05)); sh.push([rr_, y, -w], [rr_, y + 0.16 * Math.sin(PI * u), 0], [rr_, y, w]); }
    const I = []; for (let j = 0; j < 8; j++) for (let q = 0; q < 2; q++) { const b = j * 3 + q; I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(sh.flat(), 3)); ge.setIndex(I); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, k % 2 ? lf : lf2); m.position.set(1.0, 7.1, 0); m.rotation.y = a; m.castShadow = true; g.add(m); } };
for (const z of [-200, -170, -140, -60, -32, 150, 176]) palm(-10.6, z, 0.95 + hash(z + 400) * 0.25, hash(z + 900) * 6);
// beach: parasols + towels + beach huts
for (let i = 0; i < 46; i++) { const z = -190 + i * 8.2 + hash(i) * 4, x = -17 - hash(i + 60) * 14; if (z > 24 && z < 66) continue; const col = ['#ff4f6d', '#ffd60a', '#2f9bff', '#ffffff', '#2fb36a'][i % 5]; const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.75, 10), L(col)); c.position.set(x, 2.3, z); c.rotation.z = 0.15; c.castShadow = true; scene.add(c); box(0.07, 2.3, 0.07, L('#ffffff'), x, 1.15, z, true); const tw = box(0.9, 0.04, 2.0, L(['#2f9bff', '#ff8a3d', '#ff4fa3'][i % 3]), x + 1.5, 0.08, z + 0.4); tw.rotation.y = 0.2; }
for (let i = 0; i < 9; i++) { const z = -120 + i * 4.2; if (z > 20) continue; box(2.6, 2.4, 3.0, L(['#ff8fa3', '#8fd6e8', '#ffe08a', '#a8e0a0'][i % 4]), -15.2, 1.2, z, true); const r = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 3.1, 3), L('#ffffff')); r.rotation.set(PI / 2, 0, 0); r.rotation.y = 0; r.scale.set(1, 1, 0.6); r.position.set(-15.2, 2.9, z); r.castShadow = true; scene.add(r); }
// sailing boats
for (const [x, z, c] of [[-120, -150, '#ff5a4d'], [-190, -40, '#ffffff'], [-150, 130, '#ffd60a'], [-260, 60, '#ffffff'], [-95, -260, '#ffffff']]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(1.5); g.rotation.y = 0.5 + hash(x + 999); scene.add(g); const hl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, 7, PI / 2, PI / 2), L('#f6f6f2')); hl.scale.set(1.5, 1.2, 5); hl.position.y = 1.1; g.add(hl); const sa = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [5, 0], [0, 11]].map(p => new THREE.Vector2(...p)))), L(c, { side: THREE.DoubleSide })); sa.rotation.y = -PI / 2; sa.position.set(0, 2, -0.6); g.add(sa); box(0.15, 12, 0.15, L('#8a6a4a'), 0, 6.8, -0.7, false, true, g); }
// town row on the right
const houseT = (col, seed) => canvasTex(512, 512, (g, w, h) => { const R = rng(seed); g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const x = 40 + i * 156, y = 34 + j * 165; if (j === 2) continue; g.fillStyle = '#ffffff'; g.fillRect(x - 8, y - 8, 106, 126); g.fillStyle = '#5d8fae'; g.fillRect(x, y, 90, 110); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(x + 10, y + 110); g.lineTo(x + 50, y); g.lineTo(x + 75, y); g.lineTo(x + 35, y + 110); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 42, y, 6, 110); g.fillRect(x, y + 50, 90, 6); g.fillStyle = ['#d8452f', '#e8559a', '#ffd60a'][(R() * 3) | 0]; g.fillRect(x - 6, y + 116, 102, 14); }
  g.fillStyle = ['#e2453c', '#1f8f8a', '#2f6bd8', '#e8892b'][seed % 4]; for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#ffffff' : ['#e2453c', '#1f8f8a', '#2f6bd8', '#e8892b'][seed % 4]; g.fillRect(k * 32, 352, 32, 38); } g.fillStyle = '#34495a'; g.fillRect(24, 396, 300, 100); g.fillStyle = 'rgba(255,240,190,0.75)'; g.fillRect(34, 404, 280, 84); g.fillStyle = '#7a4a2a'; g.fillRect(370, 392, 100, 120); });
{ const cols = ['#ffd9a0', '#ffb3a0', '#bfe3e6', '#fff0c4', '#f7c6d6', '#c9e6b8']; let z = -30, i = 0; const put = z0 => { for (let zz = z0[0]; zz < z0[1]; zz += 10.2, i++) { const hh = 8.5 + hash(i + 3) * 3.4; const m = box(10, hh, 10, [0, 1, 2, 3, 4, 5].map(f => f === 1 ? L('#ffffff', { map: houseT(cols[i % 6], i + 2) }) : L(cols[i % 6])), 18.5, hh / 2, zz, true); const r = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.0, 10.2, 3), L(['#c2492f', '#a8452f', '#7d5a4a'][i % 3])); r.rotation.set(PI / 2, PI / 2, 0); r.rotation.set(PI / 2, 0, 0); r.scale.set(1, 1, 0.55); r.position.set(18.5, hh + 1.6, zz); r.castShadow = true; scene.add(r); } }; put([-30, 92]); put([124, 180]); put([-240, -128]); }
for (const z of [-26, -8, 10, 28, 46, 64, 82]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.5, 0.8, 18), L('#f1ece2')); p.position.set(10.5, 0.4, z); p.castShadow = true; scene.add(p); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.55 * Math.sqrt(hash(i)); const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), L(['#ff5fa2', '#ffd60a', '#4fa336'][i % 3])); f.position.set(10.5 + r * Math.cos(a), 0.9 + hash(i + 4) * 0.2, z + r * Math.sin(a)); scene.add(f); } }

// ---------------- the giant ice-cream cone on the parlour ----------------
const CONE = V3(17, 0, 108), CY = 5.2, scoopY = CY + 10.6;
{ const m = box(13, CY, 15, L('#ffe3ec'), 18.5, CY / 2, 108, true); box(13.6, 0.5, 15.6, L('#ff6f9f'), 18.5, CY + 0.2, 108, true);
  const aw = canvasTex(512, 64, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#fff' : '#ff6f9f'; g.fillRect(i * 32, 0, 32, h); } }); const a = box(2.2, 0.14, 14, L('#ffffff', { map: (() => { const t = aw; t.rotation = PI / 2; t.center.set(0.5, 0.5); return t; })() }), 11.0, 3.4, 108, true); a.rotation.z = 0.35;
  for (const z of [103.5, 112.5]) box(0.1, 2.0, 4.5, L('#7fc9e0'), 11.95, 1.6, z); box(0.1, 2.5, 2, L('#d8688c'), 11.95, 1.25, 108);
  const wafT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e2a455'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b5752d'; g.lineWidth = 12; for (let i = -8; i < 17; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 512, 512); g.moveTo(i * 64, 512); g.lineTo(i * 64 + 512, 0); g.stroke(); } g.strokeStyle = 'rgba(255,226,160,0.7)'; g.lineWidth = 4; for (let i = -8; i < 17; i++) { g.beginPath(); g.moveTo(i * 64 + 9, 0); g.lineTo(i * 64 + 521, 512); g.stroke(); } }, true); wafT.repeat.set(3, 1.6);
  const co = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 0.7, 8.2, 40, 1), STD('#ffffff', { map: wafT, roughness: 0.7 })); co.position.set(CONE.x, CY + 4.3, CONE.z); co.castShadow = co.receiveShadow = true; scene.add(co);
  const rim_ = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.32, 12, 40), STD('#cf8f3f')); rim_.rotation.x = PI / 2; rim_.position.set(CONE.x, CY + 8.4, CONE.z); rim_.castShadow = true; scene.add(rim_); }
const SCOOP = new THREE.Group(); SCOOP.position.set(CONE.x, scoopY, CONE.z); scene.add(SCOOP);
{ const lump = (r, col, x, y, z) => { const g = new THREE.SphereGeometry(r, 48, 32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3(p.getX(i), p.getY(i), p.getZ(i)); const n = 1 + 0.035 * Math.sin(v.x * 2.3 + 1) * Math.sin(v.y * 3.1) + 0.03 * Math.sin(v.z * 4 + v.x * 2); p.setXYZ(i, v.x * n, v.y * n, v.z * n); } g.computeVertexNormals(); const m = new THREE.Mesh(g, STD(col, { roughness: 0.55 })); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; SCOOP.add(m); };
  lump(3.35, '#ff9fc0', 0, -0.4, 0); lump(2.2, '#fff3d6', 0, 2.5, 0.1); for (let i = 0; i < 13; i++) { const a = i / 13 * 2 * PI; lump(0.75 + hash(i) * 0.3, '#ff9fc0', 3.0 * Math.cos(a), -2.0, 3.0 * Math.sin(a)); }
  for (let i = 0; i < 60; i++) { const a = i * 2.4, e = 0.1 + hash(i) * 1.0; const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.28, 3, 6), STD(['#2f7bff', '#ffd60a', '#2fb36a', '#8e4ec6', '#ffffff'][i % 5])); m.position.set(3.38 * Math.cos(e) * Math.cos(a), -0.4 + 3.38 * Math.sin(e), 3.38 * Math.cos(e) * Math.sin(a)); m.rotation.set(i, i * 2, i * 3); SCOOP.add(m); } }
// sign: FLAVOUR OF THE DAY
function signTex(car) { return canvasTex(1024, 400, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.lineWidth = 22; g.strokeStyle = '#ff4f8b'; g.strokeRect(11, 11, w - 22, h - 22); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#c2185b'; g.font = '900 92px Inter'; g.fillText('FLAVOUR OF THE DAY', w / 2, 112, w - 80); g.font = '900 190px Inter'; g.fillStyle = car ? '#e11d2e' : '#8a5a2b'; g.fillText(car ? 'CAR' : 'CHOCOLATE', w / 2, 272, w - 90); }); }
const SIGNT = [signTex(false), signTex(true)]; const SIGN = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 3.75), new THREE.MeshBasicMaterial({ map: SIGNT[0] })); SIGN.position.set(11.6, CY + 2.3, 108); SIGN.rotation.y = -PI / 2; scene.add(SIGN); box(0.25, 3.95, 9.8, L('#c2185b'), 11.76, CY + 2.3, 108, true); for (const z of [104.5, 111.5]) box(0.2, 1, 0.2, L('#c2185b'), 11.9, CY + 0.4, z);
const CHERRY = new THREE.Group(); scene.add(CHERRY); { const c = new THREE.Mesh(new THREE.SphereGeometry(0.75, 24, 18), STD('#d3122b', { roughness: 0.15 })); c.castShadow = true; CHERRY.add(c); const st = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.06, 8, 20, 1.2), STD('#3f8a30')); st.position.set(-1.15, 0.7, 0); CHERRY.add(st); }

// ---------------- the big wheel ----------------
// WHL local frame: x = axle, +z = rolling direction. Slot i sits at angle a_i = AL0 + i*DA - phi (0 = bottom, PI/2 = front), so a forward roll (phi up) brings the front slots down.
const RR = 16.25, RP = 13.4, NG = 16, DA = 2 * PI / NG, HX = 3.9, Z0 = -92, X0 = 24, HBASE = 1.5;
const PW = roundedPath([[X0, Z0], [0, Z0], [0, 600]], 18), PR = roundedPath([[X0, Z0], [0, Z0], [0, 47], [-62, 47]], 18);
let S_H = 0; { let d = 1e9; for (let i = 0; i < PW.pts.length - 1; i++) if (PW.pts[i].x === 0 || Math.abs(PW.pts[i].x) < 1e-6) { S_H = PW.cum[i] - PW.pts[i].y; break; } } // path length at z = 0
const AL0 = S_H / RR, GC = 4, ZC = GC * DA * RR, S_C = S_H + ZC; // empty slot 0 at the bottom at z = 0; gondola GC at the bottom at z = ZC
const WHL = new THREE.Group(); WHL.rotation.order = 'YXZ'; scene.add(WHL); const ROT = new THREE.Group(); WHL.add(ROT);
const BULBS = [];
{ const white = STD('#ffffff', { roughness: 0.35, vertexColors: true }), steel = STD('#f7f3ea', { roughness: 0.4 }), teal = STD('#17a2a8', { roughness: 0.4 }), red = STD('#e8303f', { roughness: 0.35 });
  const cA = new THREE.Color('#e8303f'), cB = new THREE.Color('#fff7e8');
  const put = (geo, m, x, y = 0, z = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; ROT.add(q); return q; };
  for (const sx of [-1, 1]) { const g = new THREE.TorusGeometry(RR - 0.3, 0.3, 10, 128); g.rotateY(PI / 2); const col = []; const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = Math.floor((Math.atan2(p.getZ(i), p.getY(i)) + PI) / (2 * PI) * 32) % 2 ? cA : cB; col.push(k.r, k.g, k.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); put(g, white, sx * HX);
    for (const [r, w, m] of [[RP, 0.16, teal], [7.5, 0.12, teal]]) { const g2 = new THREE.TorusGeometry(r, w, 8, 96); g2.rotateY(PI / 2); put(g2, m, sx * HX); }
    const hub = new THREE.CylinderGeometry(1.5, 1.5, 0.5, 32); hub.rotateZ(PI / 2); put(hub, red, sx * HX); const hub2 = new THREE.CylinderGeometry(0.8, 0.8, 0.7, 24); hub2.rotateZ(PI / 2); put(hub2, STD('#ffd60a', { roughness: 0.3 }), sx * HX);
    const sp = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 8), steel, NG * 3), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0); let c = 0; const bar = (a, b, w) => { const d = b.clone().sub(a), l = d.length(); q.setFromUnitVectors(up, d.normalize()); m4.compose(a.clone().lerp(b, 0.5), q, V3(w, l, w)); sp.setMatrixAt(c++, m4); }; const at = (r, a) => V3(sx * HX, r * Math.cos(a), r * Math.sin(a));
    for (let i = 0; i < NG; i++) { const a = -(AL0 + i * DA) + PI; bar(at(1.2, a), at(RR - 0.3, a), 1.5); bar(at(7.5, a), at(RP, a + DA), 0.8); bar(at(7.5, a), at(RP, a - DA), 0.8); } sp.castShadow = true; sp.frustumCulled = false; ROT.add(sp);
    for (const par of [0, 1]) { const bm = new THREE.MeshBasicMaterial({ color: '#ffe27a', toneMapped: false }), b = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 8, 6), bm, 64); let n = 0; for (let i = par; i < 64; i += 2) { const a = i / 64 * 2 * PI; b.setMatrixAt(n++, m4.makeTranslation(sx * (HX + 0.3), (RR - 0.35) * Math.cos(a), (RR - 0.35) * Math.sin(a))); } for (let i = par; i < 32; i += 2) { const a = i / 32 * 2 * PI; b.setMatrixAt(n++, m4.makeTranslation(sx * (HX + 0.16), 7.5 * Math.cos(a), 7.5 * Math.sin(a))); } b.count = n; b.frustumCulled = false; b.userData.noAO = true; ROT.add(b); BULBS.push([bm, par]); } }
  const ax = new THREE.CylinderGeometry(0.45, 0.45, HX * 2 + 1.6, 20); ax.rotateZ(PI / 2); put(ax, steel, 0);
  for (let i = 0; i < NG; i++) { const a = AL0 + i * DA; const r = new THREE.CylinderGeometry(0.1, 0.1, HX * 2, 10); r.rotateZ(PI / 2); put(r, steel, 0, -RP * Math.cos(a), RP * Math.sin(a)); } }
// stand that stays behind
{ const bl = STD('#2f6bd8', { roughness: 0.4 }); const bar = (a, b, w) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, a.distanceTo(b), w), bl); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); m.castShadow = true; scene.add(m); };
  const hy = RR + HBASE; for (const s of [-1, 1]) { const z = Z0 + s * (HX + 1.35); for (const k of [-1, 1]) bar(V3(X0 + k * 8.5, 0, z + s * 1.2), V3(X0, hy - 0.2, z), 0.6); bar(V3(X0 - 4.6, hy * 0.45, z + s * 0.6), V3(X0 + 4.6, hy * 0.45, z + s * 0.6), 0.4); }
  box(14, 0.5, 5.6, L('#d8c9b0'), X0, 0.25, Z0, true);
  const t = canvasTex(1024, 220, (g, w, h) => { g.fillStyle = '#2f6bd8'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd60a'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE BIG WHEEL', w / 2, h / 2 + 8, w - 50); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.95), new THREE.MeshBasicMaterial({ map: t })); m.position.set(X0 + 1, 4.2, Z0 + HX + 3.0); scene.add(m); for (const k of [-1, 1]) box(0.2, 3.4, 0.2, bl, X0 + 1 + k * 4, 1.7, Z0 + HX + 2.9, true);
  for (const [x, z, c] of [[10, -66, '#ff6f9f'], [15, -60, '#2fb36a'], [34, -70, '#ffd60a']]) { box(3, 2.2, 2.6, L('#ffffff'), x, 1.1, z, true); const r = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.5, 4), L(c)); r.rotation.y = PI / 4; r.position.set(x, 2.95, z); r.castShadow = true; scene.add(r); } }
// gondolas
const GCOL = ['#ff3f9a', '#ff8a1f', '#ffd60a', '#3cc15e', '#19b5c9', '#2f7bff', '#8e4ec6', '#f0453a'];
function makeGondola(col) { const g = new THREE.Group(), m = STD(col, { roughness: 0.3 }), w = STD('#ffffff', { roughness: 0.35 }); const add = (geo, mat, x, y, z, p = g) => { const q = new THREE.Mesh(geo, mat); q.position.set(x, y, z); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
  const tub = new THREE.Shape(); const X = 1.55, Z = 1.05; const body = (r, h, y, mat) => { const s = new THREE.Shape(); const a = X, b = Z; s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b); s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); const gg = new THREE.ExtrudeGeometry(s, { depth: h, bevelEnabled: false, curveSegments: 10 }); gg.rotateX(-PI / 2); return add(gg, mat, 0, y, 0); };
  body(0.5, 0.82, -2.3, m); const tr = body(0.5, 0.12, -1.5, w); tr.scale.set(1.04, 1, 1.05); const st = body(0.5, 0.1, -2.02, w); st.scale.set(1.012, 1, 1.015); body(0.5, 0.02, -1.385, STD('#5a3a2a')).scale.set(0.93, 1, 0.9);
  const top = new THREE.Group(); g.add(top); for (const a of [-1, 1]) for (const b of [-1, 1]) add(new THREE.CylinderGeometry(0.045, 0.045, 1.5, 8), w, a * 1.35, -0.72, b * 0.85, top);
  const rf = add(new THREE.ConeGeometry(1.75, 0.55, 24), m, 0, 0.18, 0, top); rf.scale.set(1.1, 1, 0.78); const ed = add(new THREE.CylinderGeometry(1.75, 1.75, 0.12, 24), w, 0, -0.1, 0, top); ed.scale.set(1.1, 1, 0.78); add(new THREE.SphereGeometry(0.14, 12, 10), STD('#ffd60a'), 0, 0.5, 0, top); g.userData.top = top; return g; }
// passengers: one vertex-coloured mesh + two arms
function paint(geo, c) { const k = new THREE.Color(c), n = geo.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } geo.setAttribute('color', new THREE.BufferAttribute(a, 3)); return geo.index ? geo.toNonIndexed() : geo; }
const pasM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6 });
const PSK = ['#f1c7a0', '#e3ab80', '#8d5a3a', '#f6d6b8', '#c98e62'], PSH = ['#ffffff', '#2f7bff', '#ffd60a', '#e2453c', '#2fb36a', '#8e4ec6'], PHA = ['#3a2a1c', '#d9b45a', '#e7e7ec', '#1c1c22', '#b5512a'];
function passenger(i) { const sk = PSK[i % 5], sh = PSH[(i * 5 + 1) % 6], ha = PHA[(i * 3) % 5]; const P = []; const ad = (g, c, x, y, z, sx = 1, sy = 1, sz = 1) => { g.scale(sx, sy, sz); g.translate(x, y, z); P.push(paint(g, c)); };
  ad(new THREE.CapsuleGeometry(0.27, 0.35, 6, 14), sh, 0, 0.1, 0); ad(new THREE.SphereGeometry(0.34, 20, 14), sk, 0, 0.78, 0); ad(new THREE.SphereGeometry(0.365, 20, 10, 0, 2 * PI, 0, PI * 0.5), ha, 0, 0.84, -0.06); if (i % 2) ad(new THREE.SphereGeometry(0.3, 14, 10), ha, 0, 0.62, -0.16, 1.15, 1.2, 0.8);
  for (const s of [-1, 1]) { ad(new THREE.SphereGeometry(0.1, 12, 10), '#ffffff', s * 0.13, 0.84, 0.28, 1, 1.15, 0.6); ad(new THREE.SphereGeometry(0.05, 10, 8), '#111116', s * 0.13, 0.84, 0.335, 1, 1, 0.5); } ad(new THREE.SphereGeometry(0.09, 12, 8), '#7a2b22', 0, 0.64, 0.3, 1.1, 0.9, 0.4); ad(new THREE.SphereGeometry(0.05, 8, 6), sk, 0, 0.74, 0.35);
  const g = new THREE.Group(); const b = new THREE.Mesh(mergeGeometries(P.map(q => { q.deleteAttribute('uv'); return q; })), pasM); b.castShadow = true; g.add(b); const arms = [-1, 1].map(s => { const A = []; const u = new THREE.CapsuleGeometry(0.075, 0.42, 4, 8); u.translate(0, 0.25, 0); A.push(paint(u, sh)); const h = new THREE.SphereGeometry(0.1, 10, 8); h.translate(0, 0.56, 0); A.push(paint(h, sk)); const m = new THREE.Mesh(mergeGeometries(A), pasM); m.position.set(s * 0.27, 0.3, 0); m.castShadow = true; g.add(m); return m; }); g.userData.arms = arms; return g; }
const GON = []; let np = 0; for (let i = 0; i < NG; i++) { const g = makeGondola(i === 8 ? '#a4d53a' : GCOL[i % 8]); scene.add(g); g.rotation.order = 'YXZ'; const ps = []; if (i) for (const x of (i % 3 === 1 ? [0] : [-0.72, 0.72])) { const p = passenger(np++); p.position.set(x, -1.25, 0); p.userData.x = x; g.add(p); ps.push(p); } GON.push({ g, ps }); }
// teddy in the pink gondola
const TED = new THREE.Group(); { const br = STD('#a8682e', { roughness: 0.95 }), lt = STD('#e3b67c', { roughness: 0.95 }), bk = STD('#15151a', { roughness: 0.2 }); const ad = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const q = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), m); q.position.set(x, y, z); q.scale.set(sx, sy, sz); q.castShadow = true; TED.add(q); return q; };
  ad(0.5, br, 0, 0, 0, 1, 1.05, 0.9); ad(0.34, lt, 0, 0, 0.22, 1, 1, 0.8); ad(0.45, br, 0, 0.72, 0); ad(0.2, lt, 0, 0.62, 0.36, 1.1, 0.8, 0.8); ad(0.07, bk, 0, 0.7, 0.52); for (const s of [-1, 1]) { ad(0.17, br, s * 0.36, 1.08, 0); ad(0.1, lt, s * 0.36, 1.08, 0.11); ad(0.065, bk, s * 0.17, 0.82, 0.39); const a = ad(0.17, br, s * 0.58, 0.16, 0.16, 1, 1.7, 1); a.rotation.z = s * 0.9; } const bow = STD('#e11d2e'); for (const s of [-1, 1]) ad(0.14, bow, s * 0.14, 0.36, 0.4, 1.2, 0.8, 0.6); }
TED.position.set(0, -1.1, 0.1); GON[0].g.add(TED);

// ---------------- people: operator + ice-cream man ----------------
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
const strT = canvasTex(128, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e11d2e'; g.fillRect(i * 16, 0, 16, h); } }, true); strT.repeat.set(2, 1);
let gt = 0;
const OPR = makePerson({ skin: '#f1c7a0', shirt: '#ffffff', map: strT, pants: '#2b3a5a', hair: '#3a2a1c', sunhat: true, tache: true, seed: 4, s: 1.1 });
const CHEF = makePerson({ skin: '#e3ab80', shirt: '#ffffff', pants: '#ff6f9f', hair: '#3a2a1c', chef: true, tache: true, fat: 1.2, seed: 9, s: 1.5 });

// ---------------- hero ----------------
const hero = makeCar('#ffc400'); hero.rotation.order = 'YXZ'; const HB = hero.userData.bodyG; let HP = V3(0, 0, 0);

// ---------------- state ----------------
const tRel = tDropY - 0.1, SREL = S_C + 0.94 * PI * RR;
const sW = mono([[tBreaks + 0.32, 0], [tRolls, 9], [tWhat, 34], [tQ1, 60], [tBut + 0.1, 92], [tClonk, S_C], [tOver, S_C + 24], [tRel, SREL], [tRel + 1.0, SREL + 9], [tRel + 3, SREL + 16]]);
const sEnd = PR.len;
const sR = mono([[tRew1 - 0.3, 46], [tStop, 52], [tLook, 57], [tOne, 63], [tSo - 0.2, 74], [tSo + 1.2, 84], [tMove, 93], [tPass, S_H], [tPass + 0.7, S_H + 13], [tNot + 0.2, S_H + 24], [t5, S_H + 38], [tSea - 0.1, sEnd - 22], [tStops + 0.35, sEnd]]);
function wheel(t, right) { const s = right ? sR(t) : sW(t); const p = pathAt(right ? PR : PW, s); const h = Math.atan2(-Math.sin(p.h), -Math.cos(p.h)); // pathAt heading is for -z-facing cars
  const a = pathAt(right ? PR : PW, s + 0.8), b = pathAt(right ? PR : PW, s - 0.8); let dh = Math.atan2(a.x - p.x, a.z - p.z) - Math.atan2(p.x - b.x, p.z - b.z); if (!isFinite(dh)) dh = 0; 
  const pre = !right && t < tBreaks + 0.32; let y = 0, phi = s / RR; if (pre) { phi = -0.1 * Math.max(0, tBreaks - t); const u = t - tBreaks; y = u < 0 ? HBASE : HBASE * (1 - Math.min(1, (u / 0.3) ** 2)); } else if (!right && t < tRolls + 0.6) { const u = (t - tBreaks - 0.32) / 0.45; y = u < 1 ? 0.7 * 4 * u * (1 - u) : 0; }
  let sink = 0; if (right && p.x < -33) sink = -3.6 * ramp(-p.x, 33, 60); return { s, x: p.x, z: p.z, dir: pre ? -PI / 2 : dirAt(right ? PR : PW, s), y: y + sink, phi: phi + (right && t > tStops + 0.4 ? 0.10 * (t - tStops - 0.4) : 0), lean: leanAt(right ? PR : PW, s), pre }; }
const dirAt = (P, s) => { const a = pathAt(P, Math.max(0, s - 1.6)), b = pathAt(P, Math.min(P.len, s + 1.6)); return Math.atan2(b.x - a.x, b.z - a.z); };
const wrapA = a => { while (a > PI) a -= 2 * PI; while (a < -PI) a += 2 * PI; return a; };
const leanAt = (P, s) => { let m = 0; for (let k = -3; k <= 3; k++) m += wrapA(dirAt(P, s + k * 2 + 2) - dirAt(P, s + k * 2 - 2)); return clamp(m / 7 * 0.8, -0.2, 0.2); };
const slotA = (i, phi) => AL0 + i * DA - phi;
function setWheel(w) { WHL.rotation.set(0, w.dir, -w.lean); WHL.position.set(w.x - Math.sin(-w.lean) * 0, w.y + RR * Math.cos(w.lean), w.z); const rx = V3(Math.cos(w.dir), 0, -Math.sin(w.dir)); WHL.position.addScaledVector(rx, RR * Math.sin(w.lean)); ROT.rotation.x = w.phi; WHL.updateMatrixWorld(true); }
const slotW = (i, phi) => { const a = slotA(i, phi); return WHL.localToWorld(V3(0, -RP * Math.cos(a), RP * Math.sin(a))); };
const CONEP = V3(CONE.x, scoopY + 5.7, CONE.z);
const heroDrive = mono([[0, 62], [2.2, 34], [tBig + 0.6, 10], [tPing + 0.4, 0]]);
const heroRev = mono([[tFull - 0.1, 0], [tBut, 6], [tClonk, ZC]]);
let relP = null, relV = null;
function heroPose(t, right, w) { // {p, rx, rz, mode}
  if (right) return { p: V3(0, 0, 0), rx: 0, rz: 0 };
  if (t < tFull - 0.1) return { p: V3(0, 0, heroDrive(t)), rx: 0, rz: 0 };
  if (t < tClonk) return { p: V3(0, 0, heroRev(t)), rx: 0, rz: 0 };
  if (t < tRel) { const q = slotW(GC, w.phi); const u = ramp(t, tClonk, tClonk + 0.12); return { p: V3(0, 0, ZC).lerp(q.clone().add(V3(0, -1.72, 0)), u), rx: 0.16 * Math.sin((t - tClonk) * 7) * Math.exp(-(t - tClonk) * 0.6), rz: 0, car: true }; }
  if (!relP) { const a = wheel(tRel - 0.001, false); setWheel(a); relP = slotW(GC, a.phi).add(V3(0, -1.72, 0)); setWheel(w); }
  const u = clamp((t - tRel) / (tCone - tRel)); const c1 = relP.clone().add(V3(3, 11, 12)), e = CONEP; const p = V3(0, 0, 0).addScaledVector(relP, (1 - u) ** 2).addScaledVector(c1, 2 * u * (1 - u)).addScaledVector(e, u * u); const wob = t > tCone ? Math.exp(-(t - tCone) * 4) * Math.sin((t - tCone) * 20) : 0; p.y += 0.25 * wob;
  return { p, rx: -(2 * PI + 1.12) * Math.pow(u, 1.15) + 0.06 * wob, rz: 0.12 * u, fly: true }; }
const FALL = (() => { // pose of the loose pink gondola
  const g0 = V3(X0 - RP * Math.sin(AL0 - 2 * PI * Math.floor(AL0 / (2 * PI))), 0, 0); return g0; })();
const GREST = V3(11.6, 2.3, -78.5);

const BURSTS = makeBursts([
  ...[-5, 0, 5].map(x => ({ p: [X0 + x, 0.3, Z0 + 3], t0: tBreaks + 0.3, n: 12, col: '#e6dcc8', size: 3.5, spread: 5, up: 1.4, life: 1.3, op: 0.6 })),
  { p: [GREST.x + 2, 0.3, -84], t0: tOff + 0.1, n: 12, col: '#e6dcc8', size: 1.6, spread: 2.5, up: 0.8, life: 0.9, op: 0.6 },
  ...[0, 0.3, 0.6].map(d => ({ p: [0, 0.2, 2.2 + d * 6], t0: tFull + 0.05 + d, n: 8, col: '#e2ded6', size: 1.1, spread: 1.4, up: 0.6, life: 1.0, op: 0.5 })),
  { p: [0, 1.4, ZC], t0: tClonk, n: 22, col: '#fff3c8', size: 0.8, spread: 3.2, up: 2.4, life: 0.8, op: 0.9 },
  { p: [CONEP.x, CONEP.y - 1.4, CONEP.z], t0: tCone - 0.02, n: 34, col: '#ffa9c8', size: 1.3, spread: 5, up: 3.6, grav: 4, life: 1.2, op: 1 },
  ...[-1, 1].map(s => ({ p: [s * HX, 0.2, 0], t0: tPass - 0.05, n: 12, col: '#e0d8c8', size: 0.9, spread: 1.6, up: 0.6, life: 0.9, op: 0.5 })),
  ...[0, 0.18, 0.36].map(d => ({ p: [-41 - d * 34, 0.8, 47], t0: tSea - 0.25 + d, n: 34, col: '#ffffff', size: 4.6, spread: 8, up: 11, grav: 5, life: 1.7, op: 1 })),
  { p: [0, 1.9, 0], t0: tYours + 0.02, n: 18, col: '#fff2a8', size: 0.5, spread: 1.8, up: 0.8, life: 1.0, op: 1 },
]);
// water rings round the wheel in the sea
const RING = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, ...ofs(8) })); m.rotation.x = -PI / 2; m.position.set(-62, 0.14, 47); m.userData.noAO = true; scene.add(m); return m; });

// ---------------- camera ----------------
let WC = V3(0, 0, 0);
const A = (p, l, fov = 46) => () => [V3(...p), V3(...l), fov];
const Hc = (p, l, fov = 46) => () => [HP.clone().add(V3(...p)), HP.clone().add(V3(...l)), fov];
const Wz = (p, l, fov = 50) => () => [V3(p[0], p[1], WC.z + p[2]), V3(l[0], l[1], WC.z + l[2]), fov];
const LW = (p, dy, fov) => () => [V3(...p), WC.clone().setY(WC.y + dy), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  [0, Hc([1.5, 5.2, 13], [-5.5, 3.6, -16], 56)], [tSeaW + 0.5, Hc([0.5, 5.4, 13], [-6.5, 4.0, -16], 56)], [tBig + 0.35, Hc([-5, 5.2, 13], [4.2, 5.2, -22], 54)], [tPing - 0.12, Hc([-5, 5.2, 13], [5.0, 5.6, -22], 54)],
  ...cut(tPing - 0.08, A([6.5, 6.2, -69], [14.6, 6.4, -90], 46)), [tOff - 0.1, A([5.5, 5.4, -67], [12.8, 4.0, -86], 48)], [tBreaks - 0.25, A([5.0, 5.0, -65], [12.4, 3.6, -85], 50)],
  ...cut(tBreaks - 0.2, A([-5, 6, 21], [10.5, 10.5, -92], 45)), [tRolls, A([-5, 6, 21], [9, 10.5, -92], 46)], [tWhat - 0.1, A([-4, 5, 19], [1.2, 8.5, -70], 52)],
  ...cut(tWhat - 0.05, A([2.0, 2.6, 11], [0.2, 7.6, -34], 58)), [tQ1, A([1.7, 2.3, 10], [0.1, 8.4, -30], 60)],
  ...cut(tQ1 + 0.05, Hc([-2.4, 2.4, 10.5], [0.4, 4.6, -10], 58)), [tBut - 0.05, Hc([-2.6, 2.6, 11], [0.4, 5.8, -14], 60)],
  ...cut(tBut, A([-25, 7.5, 34], [0, 5.5, 12], 50)), [tClonk + 0.1, A([-24, 7, 31], [0, 4.5, 23], 50)],
  [tClonk + 0.75, Hc([-25, 4.5, 7], [0, 0.8, 2.5], 48)], [tRel + 0.22, Hc([-27, 3.5, 9], [0, -1.5, 4], 54)],
  ...cut(tRel + 0.24, A([3, 23, 139], [5, 24, 92], 52)), [tCone - 0.1, A([5, 22, 134], [12.5, 18.5, 106], 50)], [tFlav - 0.3, A([5, 22, 133], [13, 18.5, 106], 49)],
  ...cut(tFlav - 0.25, A([-18, 14, 101], [14, 16.0, 107.7], 48)), [tRew0, A([-16.5, 13.5, 102], [14, 15.8, 107.8], 47)],
  ...cut(tRew1, A([1.9, 3.2, 11], [0.1, 5.6, -16], 54)), [tLook - 0.1, A([1.7, 3.0, 10.4], [0.1, 5.6, -16], 54)],
  ...cut(tLook - 0.05, LW([-64, 13, -22], 4.2, 39)), [tSo - 0.15, LW([-56, 13, -14], 4.2, 41)],
  ...cut(tSo - 0.1, A([0.02, 17, 17], [0, 2, -7], 58)), [tMove - 0.6, A([0.02, 15, 15], [0, 2, -7], 60)],
  ...cut(tMove - 0.55, A([-17, 6.5, 15], [0, 6.0, -1.6], 60)), [tPass + 0.45, A([-15, 4.6, 12], [0, 4.2, 0], 56)], 
  ...cut(tPass + 0.55, A([3.0, 2.3, -9.2], [-0.7, 4.4, 4], 54)), [t5 - 0.15, A([2.7, 2.1, -8.6], [-0.7, 3.9, 4], 52)],
  ...cut(t5 - 0.1, LW([8.5, 7.5, -13], -4.5, 54)), [tStops - 0.15, LW([6.5, 9, -11], -4, 50)],
  ...cut(tStops - 0.1, A([-20, 6.0, -6], [-60, 12.2, 46], 44)), [t6 - 0.2, A([-22, 6.4, -2], [-61, 12.6, 46], 42)],
  ...cut(t6 - 0.15, A([8.9, 3.6, -6.7], [0.5, 3.2, 0.0], 52)), [tOutro - 0.1, A([8.6, 3.5, -6.4], [0.3, 3.35, 0.1], 52)], [TOTAL, A([11.5, 4.6, -8.6], [-1.5, 5.0, 0.8], 52)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------- update ----------------
let screen = {}; const PV = [];
function update(t) {
  gt = t; const right = isRight(t), w = wheel(t, right); setWheel(w); WC = WHL.position.clone();
  const h = heroPose(t, right, w); HP = h.p; hero.position.copy(h.p); hero.rotation.set(h.rx, 0, h.rz); hero.scale.setScalar(h.fly ? lerp(1, 1.3, ramp(t, tRel, tCone)) : 1); const gone = !right && t > tFlav - 0.25 && t < tRew0; WHL.visible = !gone;
  const rv = !right && t > tFull - 0.1 && t < tClonk, jit = rv ? 0.015 * Math.sin(t * 90) : 0; const brake = !right ? 0.05 * Math.sin(clamp((t - tPing - 0.1) / 0.6) * PI) : 0; HB.position.y = jit + 0.01 * Math.sin(t * 31) * (t < tPing && !right ? 1 : 0) - (right && t > tYours ? 0.09 * Math.exp(-(t - tYours) * 5) * Math.cos((t - tYours) * 20) : 0); HB.rotation.x = rv ? 0.03 : -brake;
  const spin = !right ? (t < tFull - 0.1 ? heroDrive(t) / 0.34 : t < tClonk ? heroRev(t) / 0.34 : ZC / 0.34 + (t - tClonk) * 9) : 0; hero.userData.wheels.forEach(q => q.rotation.x = spin);
  const hz = (right && t > tHand) && Math.floor(t * 2.6) % 2 === 0; hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 3 : 0; hero.userData.tl.emissiveIntensity = (right || (t > tPing && t < tFull)) ? 1.8 : 0.4;
  // gondolas
  const cp = cam(t).p; const scared = (!right && t > tBreaks) || (right && t < tStops), cheer = right && t >= tStops;
  for (let i = 0; i < NG; i++) { const G = GON[i]; const g = G.g; if (i === 0) continue; g.visible = WHL.visible; const p = slotW(i, w.phi); g.position.copy(p); const sw = (scared ? 0.10 : 0.03) * Math.sin(t * 5 + i * 1.7); g.rotation.set(sw, w.dir, 0); const carry = !right && i === GC && t > tClonk - 0.02 && t < tRew0; g.userData.top.visible = !carry;
    for (const [k, P] of G.ps.entries()) { const X = P.userData.x; if (carry && t < tRel) P.position.set(X * 0.75, -0.42, -1.55); else P.position.set(X, -1.25, 0); const wy = Math.atan2(cp.x - p.x, cp.z - p.z) - w.dir; const tw = wrapA(wy); P.rotation.set(0, clamp(tw, -1.9, 1.9), 0.08 * Math.sin(t * 6 + i + k)); const wv = Math.sin(t * (cheer ? 15 : 22) + i * 2 + k); P.userData.arms.forEach((a, q) => { const s = q ? -1 : 1; const up = scared || cheer ? 0.35 + 0.35 * wv * (cheer ? 1 : 0.6) : 2.6; a.rotation.z = s * up; }); if (cheer) P.position.y += 0.12 * Math.abs(Math.sin(t * 9 + i + k)); } }
  // the loose pink gondola
  { const g = GON[0].g; g.scale.setScalar(1); g.userData.top.visible = true; TED.rotation.y = 0;
    if (!right && t < tDrops) { const p = slotW(0, w.phi); g.position.copy(p); const loose = ramp(t, tPing, tPing + 0.1); g.rotation.set(loose * 0.28 * Math.sin((t - tPing) * 11) * Math.exp(-(t - tPing) * 0.8), w.dir, loose * 0.22); }
    else if (t < t6 - 0.15 || !right) { const a = wheel(Math.min(t, tDrops), false); const p0 = V3(X0 - RP * Math.sin(slotA(0, right ? 0 : a.phi)), HBASE + RR - RP * Math.cos(slotA(0, 0)), Z0); const td = right ? 99 : t - tDrops; const T1 = tOff + 0.1 - tDrops; let p;
      if (td < T1) { const u = td / T1; p = p0.clone().lerp(V3(13.0, 2.3, -84.6), u); p.y = lerp(p0.y, 2.3, u * u); g.rotation.set(0.5 * u, -PI / 2 + 0.6 * u, 0.22 + 0.2 * u); } else { const u = clamp((td - T1) / 0.5), v = clamp((td - T1 - 0.5) / 0.3); p = V3(13.0, 2.3, -84.6).lerp(GREST, (u + v * 0.0)); p.y = 2.3 + 1.5 * 4 * u * (1 - u) + 0.35 * 4 * v * (1 - v); g.rotation.set(0.5 * (1 - u), lerp(-PI / 2 + 0.6, 0.15, u), 0.42 * (1 - u) + 0.1 * Math.sin(v * PI)); }
      g.position.copy(p); }
    else { const u = clamp((t - (tYours - 0.75)) / 0.75), sc = 0.86; const a = OPP(t).add(V3(0, 3.98 + 0.05 * Math.sin(t * 9) * (1 - ramp(t, t6 + 0.9, t6 + 1.1)), 0)), b = carW(0, 1.58 + 2.3 * sc, 0.1); const p = a.lerp(b, ease(u)); p.y += 1.1 * 4 * u * (1 - u); g.position.copy(p); g.rotation.set(0, lerp(0.9, PI / 2, u), 0); const sq = t > tYours ? 0.16 * Math.exp(-(t - tYours) * 6) * Math.cos((t - tYours) * 22) : 0; g.scale.set(sc * (1 + sq * 0.5), sc * (1 - sq), sc * (1 + sq * 0.5)); g.position.y -= 2.3 * sc * sq; TED.rotation.y = 0.75; } }
  // operator
  { const on = right && t > tPass + 2.2; const gv = 1, dn = ramp(t, tYours + 0.15, tYours + 0.55); const cele = right && t > tExam; pose(OPR, { pos: OPP(t), walk: t < t6 + 1.0 ? (t - t6) * 13 : null, yaw: lerp(Math.atan2(-1.7, -3.1), 2.35 - 2 * PI, ramp(t, t6 + 0.8, t6 + 1.2)), vis: on && t > t6 - 0.2, mood: 'happy', look: -0.2, armL: cele ? [2.5 + 0.25 * Math.sin(t * 11), 0.2] : [lerp(lerp(0.5, 2.3, gv), 0.4, dn), lerp(0.9, 0.4, gv)], armR: cele ? [2.5 - 0.25 * Math.sin(t * 11), 0.2] : [lerp(lerp(0.5, 2.3, gv), 0.3, dn), lerp(0.9, 0.4, gv)] }); }
  // ice-cream man + cherry
  { const on = !right && t > tClonk; const th = ramp(t, tCar - 0.15, tCar + 0.15); pose(CHEF, { pos: V3(11.75, CY + 4.28, 104.4), yaw: t < tCar + 0.6 ? -0.95 : -1.4, vis: on, mood: t > tCone - 0.5 && t < tFlav ? 'shock' : 'happy', armL: t < tCar - 0.3 ? [0.3, 0.8] : [2.6, 0.1], armR: [2.5 + 0.2 * Math.sin(t * 8) * (t > tCar + 0.6 ? 1 : 0), 0.2], nod: -0.25 });
    CHEF.g.updateMatrixWorld(true); const hand = CHEF.arms[0].localToWorld(V3(0, -0.85, 0)); const top = hero.localToWorld(V3(0, 0.75, 2.75)); const u = clamp((t - tCar) / 0.5); CHERRY.visible = on && t > tFlav - 0.3; CHERRY.position.lerpVectors(hand, top, ease(u)); CHERRY.position.y += 2.4 * 4 * u * (1 - u); const sq = t > tCar + 0.5 ? 0.25 * Math.exp(-(t - tCar - 0.5) * 7) * Math.cos((t - tCar - 0.5) * 24) : 0; CHERRY.scale.set(1 + sq * 0.5, 1 - sq, 1 + sq * 0.5); }
  SIGN.material.map = SIGNT[!right && t > tCar - 0.08 ? 1 : 0]; const ss = !right ? 1 - 0.14 * Math.sin(clamp((t - tCone) / 0.5) * PI) : 1; SCOOP.scale.set(1 + (1 - ss) * 0.6, ss, 1 + (1 - ss) * 0.6);
  BULBS.forEach(([m, k]) => m.color.set((Math.floor(t * 4) % 2) === k ? '#fff0a0' : '#e09a28'));
  FOAM.forEach((m, i) => { m.position.x = [-35, -46][i] + 0.8 * Math.sin(t * 0.9 + i * 2); m.material.map.offset.y = i * 0.37; m.material.opacity = i ? 0.55 : 0.9; }); seaT.offset.x = 0.01 * Math.sin(t * 0.7); seaT.offset.y = t * 0.004;
  RING.forEach((m, i) => { const u = ((t - tStops) * 0.35 + i / 3) % 1; m.visible = right && t > tSea + 0.3; const r = 9 + 15 * ((u + 1) % 1); m.scale.set(r, r * 0.62, 1); m.material.opacity = 0.55 * (1 - ((u + 1) % 1)); });
  BURSTS.update(right || t < tRew0 ? t : -9);
  // camera
  const cc = cam(t), c = cc; camera.fov = cc.fov * (!right ? punch(t, tClonk - 0.03, 0.12) * punch(t, tCone - 0.03, 0.12) : punch(t, tPass - 0.15, 0.07, 0.5) * punch(t, tYours - 0.02, 0.07)); camera.updateProjectionMatrix();
  const far = clamp(camera.position.distanceTo(WC) / 60); const rum = !right ? (t > tRolls && t < tRel ? 0.03 : 0) : (t > tMove - 0.5 && t < tPass + 1.2 ? 0.05 : 0);
  const shake = rum + shakeAt(t, tBreaks + 0.3, 0.35, 0.6) * (right ? 0 : 1) + shakeAt(t, tClonk, 0.4, 0.5) * (right ? 0 : 1) + shakeAt(t, tCone, 0.3, 0.5) * (right ? 0 : 1) + shakeAt(t, tYours, 0.04, 0.3);
  const ph = t / TOTAL * PI * 2; camera.position.copy(c.p).add(V3(0.2 * Math.sin(ph * 3) + shake * Math.sin(t * 61), 0.12 * Math.sin(ph * 4) + shake * Math.sin(t * 47 + 1), shake * Math.sin(t * 53 + 2))); camera.lookAt(c.l);
  const sc = c.l.clone(); sc.y = 0; const wd = WC.clone().setY(0); if (camera.position.distanceTo(WC) < 130) sc.lerp(wd, sc.distanceTo(wd) > 50 ? 0 : 0.4); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld(); camera.updateMatrixWorld(true);
  if (right && t > t6 - 0.1 && t < tOutro - 0.1) setFocus(camera.position.distanceTo(V3(0.8, 1.8, 0)), 0.18); else setFocus(10, 0);
  screen = { gap: project(slotW(0, w.phi).add(V3(0, -0.9, 0))), gA: wrapA(slotA(0, w.phi)), wh: project(WC.clone()), car: project(HP.clone().add(V3(0, 1.8, 0))), top: project(WC.clone().add(V3(0, 4, 0))) };
}
const OPP = t => V3(4.15, 0.06, 2.2).lerp(V3(2.45, 0.06, -0.9), clamp((t - t6 + 0.25) / 1.25));
const carW = (x, y, z) => V3(x, y, z).add(HP).add(V3(0, HB.position.y, 0));

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 400) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46, ymin = 460) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 30, h + ymin, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function gapRing(a, b, r, label) { const f = win(gT, a, b, 0.2), p = screen.gap; if (f <= 0 || !p.ok) return; const k = back((gT - a) / 0.35) * (1 + 0.06 * Math.sin(gT * 10));
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 13; ctx.strokeStyle = '#000'; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, 7); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = YEL; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, 7); ctx.stroke();
  if (label) { ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 12; ctx.strokeStyle = '#000'; const y = p.y - r * k - 36, x = clamp(p.x, 130, W - 130); ctx.strokeText(label, x, y); ctx.fillStyle = YEL; ctx.fillText(label, x, y); } ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right && t < tRew0) {
    floatText('PING!', W / 2 - 120, 560, t, tPing - 0.02, tPing + 0.65, 130, YEL, -0.1); floatText('OOPS', W / 2 + 150, 1400, t, tOff + 0.12, tBreaks - 0.25, 90, '#ffffff', 0.06);
    floatText('CRACK!', W / 2, 520, t, tBreaks, tRolls - 0.1, 130, YEL, -0.07);
    P_('LOOSE: 1 BIG WHEEL', '#e65100', tRolls, tWhat - 0.12, 52, iconWarn);
    floatText('VROOOM!', W / 2, 560, t, tFull, tBut - 0.1, 120, YEL, -0.08);
    floatText('CLONK!', W / 2, 560, t, tClonk - 0.02, tClonk + 0.6, 150, YEL, -0.08);
    P_('GOING UP', RED, tScoops, tOver - 0.1, 58); P_('OVER THE TOP', RED, tOver - 0.05, tRel - 0.05, 58);
    floatText('SPLAT!', W / 2, 470, t, tCone - 0.02, tFlav - 0.1, 150, '#ffb3d0', -0.07);
  }
  if (right && t < tOutro) {
    P_('STOP', GREEN, tStop - 0.05, tHand - 0.05, 64, iconCheck); P_('HANDBRAKE ON', GREEN, tHand, tLook - 0.1, 58, iconCheck);
    P_('1 GONDOLA MISSING', GREEN, tOne - 0.05, tSo - 0.15, 54, iconCheck); gapRing(tLook + 0.25, tSo - 0.12, 80, 'GAP');
    P_('EXACTLY IN THE MIDDLE', GREEN, tSo + 0.2, tMove - 0.7, 50, iconCheck); P_("DON'T MOVE", GREEN, tMove - 0.45, tPass - 0.35, 60, iconWarn); gapRing(tMove - 0.5, tPass - 0.1, 96, 'GAP');
    floatText('WHOOOSH!', W / 2, 520, t, tPass - 0.1, tPass + 0.5, 130, YEL, -0.07);
    P_('SCRATCHES: 0', GREEN, tNot, t5 - 0.15, 60, iconCheck);
    floatText('SPLASH!', W / 2, 620, t, tSea + 0.1, tStops - 0.12, 130, '#bff0ff', -0.07);
    P_('BEST VIEW IN TOWN', GREEN, tStops + 0.4, tAgain - 0.1, 54, iconHeart); bubble('ANOTHER ROUND, PLEASE!', screen.top, tAgain - 0.05, t6 - 0.2, 56);
    P_('NEW: ROOF GONDOLA', GREEN, tYours - 0.05, tExam - 0.12, 54, iconHeart);
  }
  if (!right) speedLines(t, tOver - 0.1, tRel, 0.5, W / 2, H * 0.45);
}
window.dbg = { WHL, GON, hero, S_H, AL0 };
start(update, hud);
