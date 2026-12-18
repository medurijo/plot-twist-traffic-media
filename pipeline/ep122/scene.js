// Episode 117 (classic format, LOOK2): coast road, grandpa naps in the roof tent of the camper in front - a gust, the tent takes off like a kite and its rope snags your bumper.
// wrong: brake hard -> rope tight, the kite pulls harder, wheels leave the road -> you're the kite's tail, loop the loop over the beach, down into the sandcastle contest: 10 / 10 / 10.
// right: don't brake, hold your speed, you're flying a kite -> a little left, a little right -> grandpa wakes up and waves -> slow down gently -> the kite glides back onto the camper roof, click -> grandpa throws you his nightcap.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, makeWheel, sun, makeLandscape, plane, box, asphaltMat,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconArrow, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
function mono(keys) { // monotone cubic through [t, v]
  const n = keys.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((keys[i + 1][1] - keys[i][1]) / (keys[i + 1][0] - keys[i][0]));
  for (let i = 0; i < n; i++) { const a = d[i - 1], b = d[i]; m.push(i === 0 || i === n - 1 ? 0 : a * b <= 0 ? 0 : 2 * a * b / (a + b)); }
  return t => { if (t <= keys[0][0]) return keys[0][1]; if (t >= keys[n - 1][0]) return keys[n - 1][1]; let i = 0; while (keys[i + 1][0] < t) i++; const h = keys[i + 1][0] - keys[i][0], u = (t - keys[i][0]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * keys[i][1] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * keys[i + 1][1] + (u3 - u2) * h * m[i + 1]; };
}
const bez = (a, b, c, u) => a.clone().multiplyScalar((1 - u) * (1 - u)).addScaledVector(b, 2 * u * (1 - u)).addScaledVector(c, u * u);

// ---------------- timing ----------------
const isRight = t => t > tRew0 + 0.5;
const EF = t => t >= tRew1 ? REW_TARGET + (t - tRew1) : t; // right branch continues from the end of the hook
const tNap = WT('hook1', 'Grandpa'), tGust = WT('hook2', 'gust'), tTake = WT('hook2', 'takes'), tKite = WT('hook2', 'kite'), tRope = WT('hook2', 'rope'), tSnag = WT('hook2', 'snags') + 0.2, tBump = WT('hook2', 'bumper'), tWhat = WT('hook2', 'What');
const tEasy = WT('wrong1', 'Easy'), tBrake = WT('wrong1', 'Brake'), tPull = WT('wrong1', 'pull'), tTight = WT('wrong2', 'tight'), tPulls = WT('wrong2', 'pulls'), tHarder = WT('wrong2', 'harder'), tWheels = WT('wrong2', 'wheels'), tLeave = WT('wrong2', 'leave');
const tTail = WT('wrong3', 'tail'), tLoop = WT('wrong3', 'Loop'), tBeach = WT('wrong3', 'beach'), tDown = WT('wrong3', 'down'), tSand = WT('wrong3', 'sandcastle'), tCont = WT('wrong3', 'contest'), tJudg = WT('wrong3', 'judges'), tTen = WT('wrong3', 'ten');
const tDont = WT('right2', 'Don'), tHold = WT('right2', 'Hold'), tFly = WT('right2', 'You'), tLeft = WT('right3', 'left'), tRgt = WT('right3', 'right'), tNice = WT('right3', 'Nice');
const tR4 = S('right4').start, tWakes = WT('right4', 'wakes'), tWaves = WT('right4', 'waves'), tBest = WT('right4', 'Best'), tR5 = S('right5').start, tSlow = WT('right5', 'slow'), tGent = WT('right5', 'Gently'), tBit = WT('right5', 'Bit');
const tR6 = S('right6').start, tGlide = WT('right6', 'glides'), tClick = WT('right6', 'Click'), tRoofW = WT('right6', 'roof'), tThrow = WT('right6', 'throws'), tCapW = WT('right6', 'nightcap'), tR7 = S('right7').start, tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const tLand = tCont - 0.05, tCapLand = tCapW + 0.55, tThrowGo = tThrow + 0.3;

// ---------------- motion ----------------
const V = 14, Z0 = 300, LX = 2.4;
const zStopW = Z0 - V * tBrake - 7;                  // wrong: hero stops here after braking
const eSlow = EF(tSlow - 0.25), eStop = EF(tClick - 0.2), DSL = eStop - eSlow; // right: slow down in eff time
const zStopR = Z0 - V * eSlow - V * DSL / 2;
function heroZ(t) { const r = isRight(t); if (!r) { if (t < tBrake) return Z0 - V * t; const u = clamp(t - tBrake); return Z0 - V * tBrake - 7 * (2 * u - u * u); }
  const e = EF(t); if (e < eSlow) return Z0 - V * e; const u = clamp((e - eSlow) / DSL); return Z0 - V * eSlow - V * DSL * (u - u * u / 2); }
const heroV = t => (heroZ(t - 0.02) - heroZ(t + 0.02)) / 0.04;
const DX = mono([[tLeft - 0.45, 0], [tLeft + 0.2, -1.25], [tRgt - 0.45, -1.25], [tRgt + 0.2, 1.0], [tNice - 0.1, 1.0], [tNice + 0.7, 0]]);
const heroX = t => LX + (isRight(t) ? DX(t) : 0);
// camper (gap in front of the hero; in the wrong branch it simply drives on)
const gapF = e => 14 + 20 * ramp(e, tTake, tTake + 4);
function camperZ(t) { const r = isRight(t), e = EF(t); if (!r) return (Z0 - V * t) - gapF(t); const g = lerp(gapF(e), 10.6, ramp(e, eSlow - 1.5, eStop)); return heroZ(t) - g; }
// kite relative to the hero while flying (hook + right)
const KX = t => isRight(t) ? 2.4 * DX(t - 0.4) : 0;
const KREL = t => { const d = isRight(t) ? ramp(t, tSlow - 0.2, tR6 + 0.3) : 0; return V3(KX(t) + 0.7 * Math.sin(0.8 * t), (12.3 + 0.45 * Math.sin(1.3 * t + 1)) * (1 - 0.3 * d), 5.8 - 2 * d); };
const ROOFREL = t => V3(LX + 0, 2.86, 0); // tent sits on the camper roof (camper-local)

// ---------------- world: coast road (hero drives to -z, sea on the left = -x, town on the right = +x) ----------------
scene.background = new THREE.Color('#7fc4f4'); scene.fog.near = 340; scene.fog.far = 1250;
makeLandscape({ avoid: (x, z) => x < 46, fieldAvoid: (x, z, w, d) => x - w / 2 < 50, seed: 117, trees: 900, near: [160, -60, 160, 400] });
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const sandT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#f0dba4'; g.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { const v = R(); g.fillStyle = v < 0.5 ? 'rgba(205,175,115,0.35)' : 'rgba(255,246,215,0.45)'; g.fillRect(R() * w, R() * h, 2 + R() * 2, 2); }
  g.strokeStyle = 'rgba(190,160,100,0.28)'; g.lineWidth = 3; for (let i = 0; i < 22; i++) { const y = R() * h; g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + 6 * Math.sin(x / w * PI * 4 + i)); g.stroke(); } }, true);
const sandM = L('#ffffff', { map: sandT, ...ofs(2) });
plane(-40, -12, -900, 700, sandM, 0.03, 12);
const seaT = canvasTex(1024, 1024, (g, w, h) => { const R = rng(17); g.fillStyle = '#2b9fcb'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const x = R() * w, y = R() * h, l = 14 + R() * 50; g.strokeStyle = R() < 0.55 ? 'rgba(18,110,160,0.35)' : 'rgba(170,232,245,0.5)'; g.lineWidth = 2 + R() * 4; for (const oy of [0, -h, h]) { g.beginPath(); g.moveTo(x, y + oy); g.quadraticCurveTo(x + 7, y + oy + l / 2, x, y + oy + l); g.stroke(); } } }, true);
plane(-1700, -36, -1700, 1700, STD('#ffffff', { map: seaT, roughness: 0.22, metalness: 0.1 }), 0.06, 34);
const foamT = canvasTex(256, 1024, (g, w, h) => { const R = rng(3); g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.95)'; for (let i = 0; i < 420; i++) { const y = R() * h, e = 120 + 45 * Math.sin(y / h * PI * 6) + 20 * Math.sin(y / h * PI * 14); for (const oy of [0, -h, h]) { g.beginPath(); g.arc(e - Math.pow(R(), 2) * 70, y + oy, 5 + R() * 13, 0, 7); g.fill(); } } }, true);
const FOAM = []; for (const [x, w] of [[-35, 8], [-46, 6]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1600), new THREE.MeshLambertMaterial({ map: foamT.clone(), transparent: true, depthWrite: false, ...ofs(5) })); m.material.map.repeat.set(1, 30); m.material.map.needsUpdate = true; m.rotation.x = -HP; m.position.set(x, 0.1, -100); m.userData.noAO = true; scene.add(m); FOAM.push(m); }
const paveT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#d8c9b0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const v = 214 + R() * 24 | 0; g.fillStyle = (i + j) % 2 ? `rgb(${v},${v - 12},${v - 34})` : `rgb(${v - 8},${v - 30},${v - 52})`; g.fillRect(i * 64 + 1, j * 64 + 1, 62, 62); } }, true);
const paveM = L('#ffffff', { map: paveT, ...ofs(3) });
plane(-12.5, -4.9, -900, 700, paveM, 0.05, 6); plane(4.9, 60, -900, 700, paveM, 0.04, 6);
plane(-4.9, 4.9, -900, 700, asphaltMat, 0.06, 9);
const markM = L('#ffffff', ofs(5)); for (const x of [-4.6, 4.6]) plane(x - 0.08, x + 0.08, -900, 700, markM, 0.075, 4);
for (let z = -890; z < 690; z += 9) plane(-0.08, 0.08, z, z + 4.5, markM, 0.075, 2);
for (const [a, b] of [[-5.15, -4.9], [4.9, 5.15]]) box(b - a, 0.14, 1600, L('#e9e4da'), (a + b) / 2, 0.05, -100, false);
// palms (sea side) + a few on the town side
const palm = (x, z, s, r, p = scene) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = r; g.scale.setScalar(s); p.add(g); const tm_ = L('#9a7448'), lf = L('#3f9a3a', { side: THREE.DoubleSide }), lf2 = L('#57b544', { side: THREE.DoubleSide });
  for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.17 - i * 0.008, 0.22 - i * 0.008, 1.05, 9), tm_); m.position.set(0.05 * i * i * 0.5, 0.5 + i, 0); m.rotation.z = -0.05 * i; m.castShadow = true; g.add(m); }
  for (let k = 0; k < 10; k++) { const a = k / 10 * 2 * PI, sh = []; for (let j = 0; j <= 8; j++) { const u = j / 8, rr_ = 3.1 * u, y = 0.8 * Math.sin(u * 2.2) - 1.7 * u * u, w = 0.42 * Math.sin(PI * Math.min(1, u * 0.95 + 0.05)); sh.push([rr_, y, -w], [rr_, y + 0.16 * Math.sin(PI * u), 0], [rr_, y, w]); }
    const I = []; for (let j = 0; j < 8; j++) for (let q = 0; q < 2; q++) { const b = j * 3 + q; I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(sh.flat(), 3)); ge.setIndex(I); ge.computeVertexNormals(); const m = new THREE.Mesh(ge, k % 2 ? lf : lf2); m.position.set(1.0, 7.1, 0); m.rotation.y = a; m.castShadow = true; g.add(m); }
  return g; };
// sandcastle contest area (wrong ending) around SCX/SCZ
const SCX = -24, SCZ = zStopW - 14, PALM = V3(-31.5, 0, zStopW - 4);
for (let z = -330; z < 360; z += 26) { if (Math.abs(z - SCZ) < 30) continue; palm(-10.6, z + hash(z + 7) * 8, 0.95 + hash(z + 400) * 0.25, hash(z + 900) * 6); }
palm(PALM.x, PALM.z, 1.05, 2.2);
for (let i = 0; i < 80; i++) { const z = -330 + i * 8.6 + hash(i) * 4, x = -17 - hash(i + 60) * 14; if (Math.abs(z - SCZ) < 34) continue; const col = ['#ff4f6d', '#ffd60a', '#2f9bff', '#ffffff', '#2fb36a'][i % 5]; const c = new THREE.Mesh(new THREE.ConeGeometry(1.5, 0.75, 10), L(col)); c.position.set(x, 2.3, z); c.rotation.z = 0.15; c.castShadow = true; scene.add(c); box(0.07, 2.3, 0.07, L('#ffffff'), x, 1.15, z, true); const tw = box(0.9, 0.04, 2.0, L(['#2f9bff', '#ff8a3d', '#ff4fa3'][i % 3]), x + 1.5, 0.08, z + 0.4); tw.rotation.y = 0.2; }
for (const [x, z, c] of [[-120, -150, '#ff5a4d'], [-190, -40, '#ffffff'], [-150, 130, '#ffd60a'], [-260, 60, '#ffffff'], [-95, -260, '#ffffff'], [-110, 40, '#ffffff'], [-140, 250, '#ff5a4d']]) { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(1.5); g.rotation.y = 0.5 + hash(x + 999); scene.add(g); const hl = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 8, 0, 7, PI / 2, PI / 2), L('#f6f6f2')); hl.scale.set(1.5, 1.2, 5); hl.position.y = 1.1; g.add(hl); const sa = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[0, 0], [5, 0], [0, 11]].map(p => new THREE.Vector2(...p)))), L(c, { side: THREE.DoubleSide })); sa.rotation.y = -PI / 2; sa.position.set(0, 2, -0.6); g.add(sa); box(0.15, 12, 0.15, L('#8a6a4a'), 0, 6.8, -0.7, false, true, g); }
// town row on the right
const houseT = (col, seed) => canvasTex(512, 512, (g, w, h) => { const R = rng(seed); g.fillStyle = col; g.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = 40 + i * 156, y = 34 + j * 165; g.fillStyle = '#ffffff'; g.fillRect(x - 8, y - 8, 106, 126); g.fillStyle = '#5d8fae'; g.fillRect(x, y, 90, 110); g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(x + 10, y + 110); g.lineTo(x + 50, y); g.lineTo(x + 75, y); g.lineTo(x + 35, y + 110); g.fill(); g.fillStyle = '#fff'; g.fillRect(x + 42, y, 6, 110); g.fillRect(x, y + 50, 90, 6); g.fillStyle = ['#d8452f', '#e8559a', '#ffd60a'][(R() * 3) | 0]; g.fillRect(x - 6, y + 116, 102, 14); }
  for (let k = 0; k < 16; k++) { g.fillStyle = k % 2 ? '#ffffff' : ['#e2453c', '#1f8f8a', '#2f6bd8', '#e8892b'][seed % 4]; g.fillRect(k * 32, 352, 32, 38); } g.fillStyle = '#34495a'; g.fillRect(24, 396, 300, 100); g.fillStyle = 'rgba(255,240,190,0.75)'; g.fillRect(34, 404, 280, 84); g.fillStyle = '#7a4a2a'; g.fillRect(370, 392, 100, 120); });
{ const cols = ['#ffd9a0', '#ffb3a0', '#bfe3e6', '#fff0c4', '#f7c6d6', '#c9e6b8']; const HT = cols.map((c, i) => houseT(c, i + 2)); let i = 0; for (let zz = -330; zz < 380; zz += 10.2, i++) { if (hash(i + 77) < 0.12) continue; const hh = 8.5 + hash(i + 3) * 3.4; box(10, hh, 10, [0, 1, 2, 3, 4, 5].map(f => f === 1 ? L('#ffffff', { map: HT[i % 6] }) : L(cols[i % 6])), 18.5, hh / 2, zz, true); const r = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.0, 10.2, 3), L(['#c2492f', '#a8452f', '#7d5a4a'][i % 3])); r.rotation.set(PI / 2, 0, 0); r.scale.set(1, 1, 0.55); r.position.set(18.5, hh + 1.6, zz); r.castShadow = true; scene.add(r); } }

// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
function makePerson(o) {
  const g = new THREE.Group(); (o.parent || scene).add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75, map: o.map || null }), tr = STD(o.pants, { roughness: 0.8, map: o.pmap || null });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.buttons) for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.03, 8, 6), STD(o.buttons), 0, 0.68 + i * 0.14, 0.255 * (o.fat || 1), torsoG);
  if (o.tie) { add(new THREE.BoxGeometry(0.16, 0.3, 0.03), whiteM, 0, 0.98, 0.235, torsoG); add(new THREE.BoxGeometry(0.07, 0.34, 0.04), STD(o.tie), 0, 0.93, 0.25, torsoG); }
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); const nose = add(new THREE.SphereGeometry(o.bignose ? 0.085 : 0.055, 10, 8), STD(o.bignose ? '#e89a80' : o.skin, { roughness: 0.6 }), 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.035, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  // closed-eye lid arcs (sleep)
  const lids = [-1, 1].map(s => { const q = add(new THREE.TorusGeometry(0.06, 0.016, 6, 14, PI), STD('#5a3a2a'), s * 0.125, 0.05, 0.315, head); q.rotation.z = PI; return q; });
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald' && o.hairStyle !== 'side') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.hairStyle === 'side') for (const s of [-1, 1]) { const q = add(new THREE.SphereGeometry(0.15, 12, 10), hairM, s * 0.3, 0.02, -0.06, head); q.scale.set(0.6, 1, 1.2); }
  if (o.hairStyle === 'bun') add(new THREE.SphereGeometry(0.16, 14, 10), hairM, 0, 0.36, -0.14, head); if (o.hairStyle === 'long') { const q = add(new THREE.SphereGeometry(0.34, 18, 14), hairM, 0, -0.16, -0.12, head); q.scale.set(1.05, 1.2, 0.75); }
  if (o.glasses) for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.1, 0.014, 6, 20), blackM, s * 0.125, 0.06, 0.335, head);
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8), STD(o.brow || '#5a4030'), 0, -0.12, 0.33, head); q.rotation.z = PI / 2; }
  if (o.sunhat) { const c = STD('#e9cf8e', { roughness: 0.9 }); add(new THREE.CylinderGeometry(0.5, 0.52, 0.04, 28), c, 0, 0.22, 0, head); add(new THREE.CylinderGeometry(0.26, 0.31, 0.24, 24), c, 0, 0.34, 0, head); add(new THREE.CylinderGeometry(0.315, 0.32, 0.07, 24), STD(o.band || '#e2453c'), 0, 0.26, 0, head); }
  if (o.beanie) { const c = STD(o.beanie, { roughness: 0.9 }); add(new THREE.SphereGeometry(0.365, 22, 12, 0, PI * 2, 0, PI * 0.42), c, 0, 0.05, -0.02, head); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, lids, smile, oh, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) { // o: pos, yaw, sit, walk, armL/armR [z-raise, forward], mood (happy|shock|sleep|yawn), win, tilt, roll, vis
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit + (o.hop || 0); const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk;
  const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  u.legs.forEach(l => l.visible = !o.win);
  const sl = o.mood === 'sleep', yw = o.mood === 'yawn', sh = o.mood === 'shock' ? 1 : 0, bl = blinkLid(gt, u.seed, 2.6), es = 1 + 0.38 * sh;
  u.eyes.forEach(e => { e.visible = !sl; e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)) * (yw ? 0.35 : 1), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.lids.forEach(l => l.visible = sl);
  u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.07 * sh - (sl ? 0.03 : 0); b.rotation.z = (i ? -1 : 1) * 0.05; });
  u.smile.visible = !sh && !yw && !sl; u.oh.visible = !u.smile.visible; u.oh.scale.set(yw ? 1.3 : 0.8 + 0.5 * sh, yw ? 2.0 : sh ? 1.5 : (sl ? 0.55 + 0.25 * Math.sin(gt * 3.3) : 0.5), 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}

// ---------------- camper van ----------------
const CAMP = new THREE.Group(); scene.add(CAMP);
const stripeT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#f6f1e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1aa39a'; g.fillRect(0, 150, w, 38); g.fillStyle = '#ff8a2a'; g.fillRect(0, 196, w, 16); g.fillStyle = '#1aa39a'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUNNY DAYS', w * 0.62, 92, 420); });
const crM = STD('#f6f1e4', { roughness: 0.45 }), crS = STD('#ffffff', { map: stripeT, roughness: 0.45 }), dkGl = STD('#4a6a84', { roughness: 0.1, metalness: 0.5 }), trimM = STD('#2a2c30', { roughness: 0.6 });
const cadd = (geo, m, x, y, z, p = CAMP) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
{ cadd(new THREE.BoxGeometry(2.36, 2.3, 4.8), [crS, crS, crM, crM, crM, crM], 0, 1.65, 0.9); // living box
  cadd(new THREE.BoxGeometry(2.3, 1.75, 1.7), crM, 0, 1.33, -2.35); cadd(new THREE.BoxGeometry(2.25, 0.85, 0.8), crM, 0, 0.88, -3.5); // cab + bonnet
  const ws = cadd(new THREE.PlaneGeometry(2.0, 0.85), dkGl, 0, 1.75, -3.21); ws.rotation.x = -0.25; ws.rotation.y = PI;
  for (const s of [-1, 1]) { const sw = cadd(new THREE.PlaneGeometry(1.1, 0.7), dkGl, s * 1.152, 1.68, -2.35); sw.rotation.y = s * HP; for (const z of [0.2, 2.1]) { const w = cadd(new THREE.PlaneGeometry(1.0, 0.55), dkGl, s * 1.185, 2.12, z); w.rotation.y = s * HP; } }
  cadd(new THREE.BoxGeometry(2.4, 0.3, 0.2), trimM, 0, 0.55, -3.92); for (const s of [-1, 1]) { const l = cadd(new THREE.CircleGeometry(0.15, 18), new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff3b0', emissiveIntensity: 0.5 }), s * 0.8, 0.95, -3.905); l.rotation.y = PI; }
  cadd(new THREE.BoxGeometry(2.4, 0.3, 0.2), trimM, 0, 0.55, 3.35); for (const s of [-1, 1]) cadd(new THREE.BoxGeometry(0.22, 0.4, 0.05), STD('#b00010', { emissive: '#ff1010', emissiveIntensity: 0.3 }), s * 1.0, 1.2, 3.32);
  const sp = makeWheel(0.4, 0.26); sp.rotation.y = HP; sp.position.set(0, 1.6, 3.45); CAMP.add(sp);
  for (const s of [-1, 1]) for (const z of [0.42 - 0.42, 2.1]) cadd(new THREE.BoxGeometry(0.06, 0.06, 2.6), STD('#c7ccd2', { metalness: 0.8, roughness: 0.3 }), s * 0.85, 2.84, 0.9).visible = z === 0;
}
const CWH = [[-1.05, -2.6], [1.05, -2.6], [-1.05, 2.3], [1.05, 2.3]].map(([x, z]) => { const w = makeWheel(0.42, 0.28); w.position.set(x, 0.42, z); CAMP.add(w); return w; });

// ---------------- roof tent (local: long axis z, door on +x, base bottom at y = 0) ----------------
const TENT = new THREE.Group(); scene.add(TENT); const TFL = new THREE.Group(); TENT.add(TFL); // TFL = fabric flap wobble
const fabT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#ffc21f'; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(160,100,0,0.16)'; g.fillRect(i * w / 6, 0, 5, h); } g.fillStyle = '#1aa39a'; g.fillRect(0, h - 46, w, 46); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(0, h - 52, w, 6); });
const fabM = STD('#ffffff', { map: fabT, roughness: 0.85, side: THREE.DoubleSide }), shellM = STD('#3b4148', { roughness: 0.5 });
{ cadd(new THREE.BoxGeometry(1.55, 0.2, 2.35), shellM, 0, 0.1, 0, TENT); cadd(new THREE.BoxGeometry(1.6, 0.05, 2.4), STD('#2a2e33'), 0, 0.005, 0, TENT);
  const sh = new THREE.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0.7, 0); sh.lineTo(0.7, 0.78); sh.quadraticCurveTo(0.6, 1.22, 0, 1.25); sh.quadraticCurveTo(-0.6, 1.22, -0.7, 0.78); sh.lineTo(-0.7, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -1.1);
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getZ(i) + 1.1) / 2.2 + (p.getX(i) > 0 ? 0 : 0.5), p.getY(i) / 1.25); // stripe at the bottom
  const f = cadd(g, fabM, 0, 0.2, 0, TFL); f.castShadow = true;
  // door on +x with rolled flap, mesh window on -x
  const dT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7a5434'; c.beginPath(); c.roundRect(20, 18, w - 40, h - 26, [70, 70, 8, 8]); c.fill(); c.strokeStyle = '#1aa39a'; c.lineWidth = 12; c.stroke(); });
  const dr = cadd(new THREE.PlaneGeometry(1.0, 0.82), new THREE.MeshLambertMaterial({ map: dT, transparent: true, ...ofs(3) }), 0.745, 0.62, -0.32, TFL); dr.rotation.y = HP; dr.castShadow = false;
  const roll = cadd(new THREE.CylinderGeometry(0.08, 0.08, 1.06, 12), STD('#ffb000', { roughness: 0.8 }), 0.78, 1.08, -0.32, TFL); roll.rotation.x = HP;
  const wT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#3a3a3a'; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 30); c.fill(); c.strokeStyle = 'rgba(200,200,200,0.4)'; c.lineWidth = 2; for (let x = 10; x < w; x += 10) { c.beginPath(); c.moveTo(x, 10); c.lineTo(x, h - 10); c.stroke(); } });
  const wi = cadd(new THREE.PlaneGeometry(1.0, 0.45), new THREE.MeshLambertMaterial({ map: wT, transparent: true, ...ofs(3) }), -0.745, 0.75, 0.25, TFL); wi.rotation.y = -HP;
  for (const z of [-1.1, 1.1]) for (const s of [-1, 1]) { const q = cadd(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), STD('#888'), s * 0.55, 0.65, z * 1.04, TFL); q.rotation.z = s * 0.3; }
}
// ladder hanging below the base (front-right corner) - swings in flight
const LAD = new THREE.Group(); LAD.position.set(0.45, 0.02, -0.7); TENT.add(LAD); { const lm = STD('#c9ced4', { metalness: 0.8, roughness: 0.3 }); for (const s of [-1, 1]) cadd(new THREE.BoxGeometry(0.05, 2.1, 0.05), lm, s * 0.2, -1.05, 0, LAD); for (let i = 0; i < 7; i++) cadd(new THREE.CylinderGeometry(0.022, 0.022, 0.4, 6), lm, 0, -0.18 - i * 0.29, 0, LAD).rotation.z = HP; }
// kite tail (bows) from the back of the tent
const BOWG = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, -0.32, 0.16, 0, -0.32, -0.16, 0, 0, 0, 0, 0.32, -0.16, 0, 0.32, 0.16, 0], 3)); g.computeVertexNormals(); return g; })();
const BOWS = ['#ff3b5c', '#2f9bff', '#2fb36a', '#ff8a2a', '#8e4ec6', '#ff3b5c', '#2f9bff'].map(c => { const m = new THREE.Mesh(BOWG, new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); m.scale.setScalar(1.25); m.userData.noAO = true; scene.add(m); return m; });
const TAILM = new THREE.MeshLambertMaterial({ color: '#ffffff' }); let TAILL = null;
// grandpa in the tent (striped pyjamas + nightcap)
const pyT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#bfe0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#3f7fd0'; for (let i = 0; i < 8; i += 2) g.fillRect(i * 16, 0, 16, h); }, true);
const GP = makePerson({ skin: SKIN[1], shirt: '#ffffff', map: pyT, pants: '#ffffff', pmap: pyT, hair: '#e8e8ee', brow: '#d0d0d8', hairStyle: 'side', tache: true, bignose: true, glasses: false, seed: 9, s: 0.8, parent: TFL });
const capT = canvasTex(128, 256, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e2263a'; g.fillRect(0, i * 32, w, 32); } });
function makeCap() { const g = new THREE.Group(); const c = cadd(new THREE.ConeGeometry(0.33, 0.62, 24, 6, true), STD('#ffffff', { map: capT, roughness: 0.85, side: THREE.DoubleSide }), 0, 0.31, 0, g); const p = c.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + 0.31; p.setZ(i, p.getZ(i) - 0.55 * (y / 0.62) ** 2); p.setY(i, p.getY(i) - 0.12 * (y / 0.62) ** 2); } c.geometry.computeVertexNormals(); cadd(new THREE.TorusGeometry(0.32, 0.06, 8, 24), STD('#ffffff', { roughness: 0.9 }), 0, 0.02, 0, g).rotation.x = HP; const b = cadd(new THREE.SphereGeometry(0.12, 14, 10), STD('#ffffff', { roughness: 0.9 }), 0, 0.5, -0.56, g); g.userData.bob = b; return g; }
const CAPH = makeCap(); CAPH.position.set(0, 0.2, -0.03); CAPH.rotation.set(-0.15, -HP, 0, 'YXZ'); GP.head.add(CAPH);
const CAPF = makeCap(); scene.add(CAPF); CAPF.scale.setScalar(0.8);

// ---------------- hero ----------------
const hero = makeCar('#d3101c'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.45, metalness: 0.05, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.25 }); hero.userData.body.color.set('#cf0f1b');
const HKP = new THREE.Group(); hero.add(HKP); HKP.position.set(0, 0.4, -2.38); { cadd(new THREE.TorusGeometry(0.09, 0.025, 8, 16), STD('#c9ced4', { metalness: 0.9, roughness: 0.25 }), 0, 0, 0, HKP).rotation.y = HP; } // rope hook point
const ROPEM = STD('#f4f1ea', { roughness: 0.8 }); let ROPE = null;
function setRope(a, b, sag) { const mid = a.clone().lerp(b, 0.5); mid.y -= sag; const curve = new THREE.QuadraticBezierCurve3(a, mid, b); const g = new THREE.TubeGeometry(curve, 40, 0.045, 6, false); if (ROPE) { ROPE.geometry.dispose(); ROPE.geometry = g; } else { ROPE = new THREE.Mesh(g, ROPEM); ROPE.castShadow = true; ROPE.userData.noAO = true; scene.add(ROPE); } }
setRope(V3(0, 0, 0), V3(0, 1, 0), 0);
function setTail(pts) { const curve = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(curve, 30, 0.02, 4, false); if (TAILL) { TAILL.geometry.dispose(); TAILL.geometry = g; } else { TAILL = new THREE.Mesh(g, TAILM); TAILL.userData.noAO = true; scene.add(TAILL); } }
setTail([V3(0, 0, 0), V3(0, 1, 0), V3(0, 2, 0)]);
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });

// ---------------- sandcastle contest (wrong ending) ----------------
const SC = new THREE.Group(); SC.position.set(SCX, 0, SCZ); scene.add(SC);
const wetT = canvasTex(256, 256, (g, w, h) => { const R = rng(8); g.fillStyle = '#e2c385'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = R() < 0.5 ? 'rgba(170,130,70,0.35)' : 'rgba(255,240,200,0.4)'; g.fillRect(R() * w, R() * h, 2, 2); } for (let y = 0; y < h; y += 32) { g.fillStyle = 'rgba(150,110,60,0.25)'; g.fillRect(0, y, w, 3); } }, true);
const scM = STD('#ffffff', { map: wetT, roughness: 0.95 });
const SCTOP = 6.2;
{ cadd(new THREE.CylinderGeometry(5.4, 5.9, 1.6, 40), scM, 0, 0.8, 0, SC); const mo = cadd(new THREE.RingGeometry(5.95, 7.1, 48), STD('#38b7e6', { roughness: 0.15, emissive: '#0e6f96', emissiveIntensity: 0.3, ...ofs(4) }), 0, 0.1, 0, SC); mo.rotation.x = -HP; mo.castShadow = false;
  cadd(new THREE.BoxGeometry(5.0, 2.6, 5.0), scM, 0, 2.9, 0, SC); cadd(new THREE.CylinderGeometry(1.35, 1.6, 2.2, 28), scM, 0, 5.1, 0, SC);
  const cren = (r, y, n, p) => { for (let i = 0; i < n; i++) { const a = i / n * 2 * PI; cadd(new THREE.BoxGeometry(0.42, 0.42, 0.42), scM, r * Math.cos(a), y, r * Math.sin(a), p).rotation.y = -a; } };
  for (const [x, z] of [[-2.6, -2.6], [2.6, -2.6], [-2.6, 2.6], [2.6, 2.6]]) { const g = new THREE.Group(); g.position.set(x, 0, z); SC.add(g); cadd(new THREE.CylinderGeometry(1.0, 1.15, 5.0, 24), scM, 0, 2.5, 0, g); cren(0.92, 5.2, 9, g); const fl = cadd(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 6), STD('#ffffff'), 0, 6.0, 0, g); const f = cadd(new THREE.PlaneGeometry(0.8, 0.5), L(['#ff3b5c', '#2f9bff', '#ffd60a', '#2fb36a'][(x > 0) + 2 * (z > 0)], { side: THREE.DoubleSide }), 0.4, 6.5, 0, g); }
  cren(2.4, 4.35, 0, SC); for (let i = 0; i < 4; i++) for (let k = 0; k < 5; k++) { const s = [[1, 0], [-1, 0], [0, 1], [0, -1]][i]; cadd(new THREE.BoxGeometry(0.42, 0.42, 0.42), scM, s[0] ? s[0] * 2.4 : -2 + k, 4.4, s[1] ? s[1] * 2.4 : -2 + k, SC); }
  const gate = cadd(new THREE.PlaneGeometry(1.4, 1.8), new THREE.MeshLambertMaterial({ color: '#6b4a2a', ...ofs(3) }), 0, 2.1, 2.52, SC); gate.castShadow = false;
  for (let i = 0; i < 14; i++) { const a = i * 0.45 + 0.3, r = 7.6 + hash(i) * 2; const s = cadd(new THREE.SphereGeometry(0.4 + hash(i + 3) * 0.3, 12, 8), STD(['#ff9ab0', '#ffffff', '#ffd27a'][i % 3], { roughness: 0.6 }), r * Math.cos(a), 0.1, r * Math.sin(a), SC); s.scale.y = 0.35; } }
// banner: SANDCASTLE CONTEST
const banT = canvasTex(1024, 220, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff3b5c'; for (let i = 0; i < 16; i++) { g.beginPath(); g.moveTo(i * 64, 0); g.lineTo(i * 64 + 32, 30); g.lineTo(i * 64 + 64, 0); g.fill(); } g.fillStyle = '#1565c0'; g.font = '900 104px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SANDCASTLE CONTEST', w / 2, 128, w - 60); });
const BAN = new THREE.Group(); BAN.position.set(SCX - 6.5, 0, SCZ + 7.5); BAN.rotation.y = 0.55; scene.add(BAN); { const m = cadd(new THREE.PlaneGeometry(7.2, 1.55), new THREE.MeshLambertMaterial({ map: banT }), 0, 3.6, 0, BAN); for (const s of [-1, 1]) cadd(new THREE.CylinderGeometry(0.07, 0.07, 4.4, 8), STD('#ffffff'), s * 3.65, 2.2, -0.02, BAN); }
// judges' table + judges + spectators
const JT = new THREE.Group(); JT.position.set(SCX + 7.5, 0, SCZ + 4.0); JT.rotation.y = 0.9; scene.add(JT);
{ cadd(new THREE.BoxGeometry(3.6, 0.08, 0.9), STD('#ffffff'), 0, 0.95, 0, JT); const cl = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1565c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffd60a'; g.font = '900 72px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JURY', w / 2, h / 2 + 4); }); cadd(new THREE.BoxGeometry(3.6, 0.85, 0.05), new THREE.MeshLambertMaterial({ map: cl }), 0, 0.5, 0.45, JT); }
const cardT = canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = '#111'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', w / 2, h / 2 + 8); });
const JUD = [{ skin: SKIN[0], shirt: '#ff6f61', pants: '#2f3b55', hair: '#5a3a22', sunhat: true, seed: 21, s: 1.0 }, { skin: SKIN[3], shirt: '#2fb36a', pants: '#f1e6c8', hair: '#1c1c22', glasses: true, seed: 31, s: 1.05 }, { skin: SKIN[4], shirt: '#ffd60a', pants: '#39435a', hair: '#b5512a', hairStyle: 'long', seed: 41, s: 0.95 }].map(o => makePerson({ ...o, parent: JT }));
const CARDS = JUD.map(() => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.58), new THREE.MeshBasicMaterial({ map: cardT, side: THREE.DoubleSide })); scene.add(m); return m; });
const SPEC = [{ skin: SKIN[2], shirt: '#2f9bff', pants: '#ffffff', hair: '#2a1c12', seed: 51 }, { skin: SKIN[5], shirt: '#ff4fa3', pants: '#2f3b55', hair: '#1c1c22', hairStyle: 'bun', seed: 61, s: 0.9 }, { skin: SKIN[0], shirt: '#ffffff', pants: '#2fb36a', hair: '#d9a441', seed: 71, s: 0.7 }].map(o => makePerson(o));

// ---------------- other traffic (oncoming lane) ----------------
const ONC = ['#2f6fd0', '#f2f2ee', '#2d8a57', '#f0c030', '#19a5b5', '#8a94a0'].map(c => makeCar(c));

// ---------------- states ----------------
const KWK = (() => { // wrong-branch kite path (world), from the braking point to the palm
  const h = V3(LX, 0, zStopW); const p = (x, y, z) => h.clone().add(V3(x, y, z));
  const C = V3(-17, 19.5, zStopW - 6), R = 5.5, lp = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * 2 * PI; lp.push(V3(C.x - i * 0.15, C.y - R * Math.cos(a), C.z - R * Math.sin(a))); }
  return { h, C, R, pts: [p(0, 12.3, 5.8), p(0, 14.0, 9.5), p(-1.5, 16.5, 11), p(-4, 18.5, 10)] };
})();
const tL0 = tLoop - 0.15, tL1 = tBeach + 0.55;
function loopPos(u) { const a = u * 2 * PI; return V3(KWK.C.x - u * 2, KWK.C.y - KWK.R * Math.cos(a), KWK.C.z - KWK.R * Math.sin(a)); }
const CASTLE_TOP = V3(SCX, SCTOP, SCZ), PALMTOP = V3(PALM.x + 0.6, 7.3, PALM.z);
function kiteWrong(t) { // world position of the kite after braking
  const P = KWK.pts; if (t < tTight) return V3(LX, 0, heroZ(t)).add(KREL(t)).lerp(P[1], ease((t - (tBrake + 0.5)) / (tTight - tBrake - 0.5)));
  if (t < tHarder + 0.3) return P[1].clone().lerp(P[2], ease((t - tTight) / (tHarder + 0.3 - tTight)));
  if (t < tLeave + 0.1) return P[2].clone().lerp(P[3], ease((t - tHarder - 0.3) / (tLeave + 0.1 - tHarder - 0.3)));
  const L0 = loopPos(0).add(V3(0, 0, 0)); if (t < tL0) return bez(P[3], V3(-9, 22, zStopW + 4), L0, ease((t - tLeave - 0.1) / (tL0 - tLeave - 0.1)));
  if (t < tL1) return loopPos(ease((t - tL0) / (tL1 - tL0)));
  const L1 = loopPos(1), A = CASTLE_TOP.clone().add(V3(1.5, 9, 3)); if (t < tLand) return bez(L1, V3(-21, 20, SCZ + 4), A, easeOut((t - tL1) / (tLand - tL1)));
  return bez(A, V3(PALM.x + 2, 12, PALM.z - 3), PALMTOP, ease((t - tLand) / 1.1));
}
const carHang = t => { const k = kiteWrong(t - 0.32), w = win(t, tL0 - 0.3, tL1 + 0.35, 0.35); const hang = kiteWrong(t).add(V3(0.3, -7.2, 1.2)); return hang.lerp(k, w * 0.85); };
const LANDP = CASTLE_TOP.clone().add(V3(0, 1.45, 0));

// ---------------- camera ----------------
const A = (p, l, fov = 48) => () => [V3(...p), V3(...l), fov];
const HC = (p, l, fov = 48) => t => { const h = V3(heroX(t), 0, heroZ(t)); return [h.clone().add(V3(...p)), h.add(V3(...l)), fov]; };
const HCx = (p, l, fov = 48) => t => { const h = V3(LX + 0.6 * (heroX(t) - LX), 0, heroZ(t)); return [h.clone().add(V3(...p)), h.add(V3(...l)), fov]; }; // damped x
const CC_ = (p, l, fov = 48) => t => { const c = V3(LX, 0, camperZ(t)); return [c.clone().add(V3(...p)), c.add(V3(...l)), fov]; };
const KC = (p, l, fov = 40) => t => { const k = kiteWorld(t); return [k.clone().add(V3(...p)), k.add(V3(...l)), fov]; };
const WS = V3(LX, 0, zStopW); const WA = (p, l, fov = 48) => A([p[0] + WS.x, p[1], p[2] + WS.z], [l[0] + WS.x, l[1], l[2] + WS.z], fov);
const LKW = (p, fov = 52) => t => { const m = kiteWrong(t).lerp(carHang(t), 0.55); return [V3(p[0] + LX, p[1], p[2] + zStopW), m, fov]; };
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const tH2 = S('hook2').start - 0.1, tQ1 = S('wrong1').start - 0.1;
const FRONT = [[-2.6, 3.4, -14.5], [0, 6.4, 3.5], 54];
const camKeys = [
  [0.0, HC([2.9, 3.4, 9.0], [-0.3, 2.5, -12], 50)], [tNap - 0.34, HC([2.6, 3.3, 7.6], [-0.2, 2.6, -12], 50)],
  ...cut(tNap - 0.3, CC_([5.0, 3.55, 1.5], [0.8, 3.5, -0.3], 34)), [tTake - 0.3, CC_([4.7, 3.5, 1.3], [0.8, 3.5, -0.3], 34)],
  ...cut(tTake - 0.26, HC([2.6, 2.6, 9.5], [-0.3, 6.0, -10], 56)), [tRope - 0.25, HC([2.4, 2.4, 9.0], [-0.2, 7.5, -4], 56)],
  ...cut(tRope - 0.21, HC([4.6, 1.9, -7.6], [0.1, 1.0, -2.2], 44)), [tBump + 0.4, HC([4.3, 1.8, -7.2], [0.1, 1.0, -2.2], 44)],
  ...cut(tBump + 0.44, HC(...FRONT)), [tQ1, HC([-3.0, 3.6, -16.5], FRONT[1], 52)],
  // wrong
  ...cut(tBrake - 0.25, HC([9.5, 2.6, -7], [0, 2.4, 1.0], 48)), [tPull + 0.2, HC([9.0, 2.6, -6], [0, 3.0, 1.5], 48)],
  ...cut(tPull + 0.24, WA([-3.2, 2.6, -17], [0, 7.5, 4], 52)), [tWheels - 0.1, WA([-3.2, 2.8, -16.5], [0, 8.5, 5], 52)], ...cut(tWheels - 0.06, LKW([-3.5, 6.5, -22], 54)), [tTail - 0.3, LKW([-3.5, 8, -22], 54)],
  ...cut(tTail - 0.26, A([9, 13, zStopW + 16], [-13, 18, zStopW - 6], 50)), [tL0 + 0.2, A([6, 15, zStopW + 10], [-16, 18, zStopW - 6], 46)], [tL1, A([6, 15, zStopW + 8], [-17, 17, zStopW - 6], 46)],
  ...cut(tL1 + 0.04, A([SCX + 17, 9, SCZ + 22], [SCX - 1, 6.5, SCZ], 50)), [tJudg - 0.4, A([SCX + 16, 8, SCZ + 20], [SCX - 1, 5.5, SCZ], 50)],
  ...cut(tJudg - 0.36, A([SCX + 14.5, 3.0, SCZ + 11.5], [SCX + 3.5, 4.6, SCZ + 0.5], 48)), [tRew0, A([SCX + 13.8, 2.9, SCZ + 10.8], [SCX + 3.3, 4.7, SCZ + 0.5], 48)],
  // right
  ...cut(tRew1, HC(...FRONT)), [tFly - 0.1, HC([-3.0, 3.6, -16.5], FRONT[1], 52)],
  ...cut(tFly - 0.06, HC([11, 4.5, 15], [0, 6.4, 1.5], 56)), [S('right3').start - 0.3, HC([10.5, 4.8, 14], [0, 6.6, 1.5], 56)],
  ...cut(S('right3').start - 0.26, HCx([0, 4.4, -17], [0, 6.8, 4], 52)), [tR4 - 0.24, HCx([0.5, 4.6, -16], [0, 7.0, 4], 52)],
  ...cut(tR4 - 0.2, KC([5.2, 0.9, -3.6], [0, 0.55, 0], 40)), [tR5 - 0.25, KC([4.8, 0.9, -3.3], [0, 0.55, 0], 40)],
  ...cut(tR5 - 0.21, HC([11.5, 5.0, 16], [0, 7.6, -1], 58)), [tR6 - 0.04, HC([11.0, 5.2, 15], [0, 7.2, -2], 58)],
  ...cut(tR6, CC_([3.8, 6.5, 23], [0, 4.6, 3], 52)), [tClick + 0.25, CC_([3.6, 6.0, 21.5], [0, 4.0, 2.5], 52)],
  ...cut(tClick + 0.29, CC_([6.0, 4.6, 4.2], [0, 3.6, 0.6], 44)), [tThrow - 0.04, CC_([5.6, 4.4, 3.8], [0, 3.6, 0.6], 44)],
  ...cut(tThrow, CC_([6.5, 4.2, 18.5], [0, 2.9, 5.0], 50)), [tCapLand + 0.3, CC_([6.2, 4.0, 18.0], [0, 2.6, 6.0], 50)],
  ...cut(tR7 - 0.2, HC([4.4, 2.0, -5.8], [0, 2.55, 0], 44)), [tOutro, HC([4.1, 2.0, -5.4], [0, 2.55, 0], 44)], [TOTAL, HC([3.6, 1.9, -4.8], [0, 2.55, 0], 44)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -32, right: 32, top: 32, bottom: -32 }); sun.shadow.camera.updateProjectionMatrix();

// kite world position + pose
function kiteState(t) { // returns {p, pitch, roll, mode}
  const r = isRight(t), e = r ? EF(t) : t, hp = V3(heroX(t), 0, heroZ(t));
  const roof = V3(LX, 2.86, camperZ(t));
  if (!r && t >= tBrake + 0.5) { const p = kiteWrong(t); const lp = t >= tL0 && t < tL1 ? ease((t - tL0) / (tL1 - tL0)) * 2 * PI : 0; const pal = ramp(t, tLand, tLand + 1.1);
    return { p, pitch: lerp(0.5 + 0.25 * ramp(t, tTight, tHarder) + lp, 1.25, pal), roll: lerp(0.15 * Math.sin(t * 2.3), 0.5, pal), mode: 'fly' }; }
  if (e < tTake - 0.05) return { p: roof, pitch: 0, roll: 0, mode: 'roof' };
  const fly = hp.clone().add(KREL(t));
  if (e < tSnag + 0.5) { const u = easeOut((e - tTake + 0.05) / (tSnag + 0.55 - tTake)); const p0 = roof, p1 = V3(LX - 1, 10.5, heroZ(t) - 7); return { p: bez(p0, p1, fly, u), pitch: 0.5 * u + 0.4 * Math.sin(u * PI), roll: 0.35 * Math.sin(u * PI * 2), mode: 'take' }; }
  if (!r) { if (t < tBrake + 0.5) return { p: fly, pitch: 0.5, roll: 0.12 * Math.sin(t * 1.7), mode: 'fly' }; }
  // right: landing back on the camper roof
  const g = ramp(t, tGlide - 0.6, tClick); if (g > 0) { const p1 = V3(LX - 0.5, 9.5, (heroZ(t) + camperZ(t)) / 2 + 3); const p = bez(fly, p1, roof, g); return { p, pitch: lerp(0.5, 0, g) + 0.18 * Math.sin(g * PI), roll: 0.1 * Math.sin(t * 1.7) * (1 - g), mode: g >= 1 ? 'roof' : 'fly' }; }
  return { p: fly, pitch: 0.5, roll: 0.12 * Math.sin(t * 1.7) - 0.25 * (DX(t - 0.15) - DX(t - 0.55)), mode: 'fly' };
}
const kiteWorld = t => kiteState(t).p;

const BURSTS = makeBursts([
  { p: [SCX, SCTOP + 0.3, SCZ], t0: tLand, n: 30, col: '#e8cc90', size: 1.4, spread: 4.2, up: 1.6, life: 1.1, op: 0.75 },
]);

// ---------------- update ----------------
let screen = {}; const HW = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
function update(t) {
  gt = t; const right = isRight(t), e = right ? EF(t) : t; const cc = cam(t);
  // hero
  const hx = heroX(t), hz = heroZ(t); let hq = null, hpos = V3(hx, 0, hz), lifted = false, planted = false;
  if (!right && t >= tWheels - 0.15) { lifted = true; const u = ramp(t, tWheels - 0.15, tLeave + 0.7); const hang = carHang(t); if (t >= tLand) { planted = true; hpos = LANDP.clone(); } else hpos = V3(hx, 0, hz).lerp(hang, u); }
  hero.position.copy(hpos);
  if (planted) { const k = shakeAt(t, tLand, 1, 0.7); hero.quaternion.setFromEuler(new THREE.Euler(-HP + 0.12 * k * Math.sin((t - tLand) * 22), 0.35, 0, 'YXZ')); hero.position.y += 0.9 + 1.2 * (1 - ramp(t, tLand, tLand + 0.18)); }
  else if (lifted) { const k = kiteWrong(t); const d = k.clone().sub(hpos).normalize(); const qa = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, -1), d); const u = ramp(t, tWheels - 0.15, tLeave + 0.4); const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.25 * ramp(t, tTight, tWheels), 0, 0)); hero.quaternion.copy(q0.slerp(qa, u * 0.8)); }
  else { const dxdt = right ? (DX(t + 0.03) - DX(t - 0.03)) / 0.06 : 0; const pitchUp = !right ? -0.2 * ramp(t, tTight - 0.3, tWheels - 0.2) + 0.06 * shakeAt(t, tBrake, 1, 0.8) : 0; hero.rotation.set(pitchUp, Math.atan2(-dxdt, Math.max(4, heroV(t))) * 1.6, 0, 'YXZ'); }
  const dist = Z0 - hz; hero.userData.wheels.forEach(w => w.rotation.x = -dist / 0.34 * (lifted ? 0.2 : 1));
  HB.position.y = 0.006 * Math.sin(t * 37); hero.updateMatrixWorld(true);
  const brk = !right && t > tBrake - 0.05 && !lifted; hero.userData.tl.emissiveIntensity = brk ? 2.2 : 0.35;
  // camper
  const cz = camperZ(t); CAMP.position.set(LX, 0, cz); CAMP.visible = !(lifted && cz < zStopW - 120); CWH.forEach(w => w.rotation.x = -(Z0 - cz) / 0.42); CAMP.children[0].position.y = 1.65 + 0.01 * Math.sin(t * 29);
  // kite
  const ks = kiteState(t); TENT.position.copy(ks.p); if (ks.mode === 'roof') TENT.position.copy(V3(LX, 2.86, cz));
  TENT.rotation.set(ks.pitch, 0, ks.roll, 'YXZ'); if (!right && t > tLand) TENT.rotation.y = 1.2 * ramp(t, tLand, tLand + 1.1);
  const gust = win(e, tGust - 0.1, tTake + 0.2, 0.3), fl = ks.mode === 'roof' ? 0.04 * gust * Math.sin(t * 31) : 0.03 * Math.sin(t * 9);
  TFL.scale.set(1 + fl, 1 - fl * 0.6, 1); TFL.position.y = ks.mode === 'take' ? 0.05 * Math.sin(t * 20) : 0;
  LAD.visible = ks.mode !== 'roof'; LAD.rotation.set(-ks.pitch + 0.25 * Math.sin(t * 2.6), 0, -ks.roll + 0.15 * Math.sin(t * 3.1));
  TENT.updateMatrixWorld(true);
  // tail of bows
  const tb = V3(0, 0.1, 1.2).applyMatrix4(TENT.matrixWorld), tailOn = ks.mode !== 'roof'; const tp = [];
  for (let i = 0; i <= BOWS.length; i++) { const k = i / BOWS.length; tp.push(tb.clone().add(V3(0.55 * Math.sin(t * 4.2 - i * 0.9) * k, -1.1 * i - 0.08 * i * i, 0.55 * i))); }
  TAILL.visible = tailOn; BOWS.forEach((b, i) => { b.visible = tailOn; b.position.copy(tp[i + 1]); b.rotation.set(0, 0.4 * Math.sin(t * 3 + i), 0.4 * Math.sin(t * 4.2 - i)); b.lookAt(cc.p); b.rotateZ(0.35 * Math.sin(t * 4 + i)); }); if (tailOn) setTail(tp);
  // rope (tent bridle -> rope end)
  const bri = V3(0, 0.02, -0.2).applyMatrix4(TENT.matrixWorld); let ropeEnd = null, sag = 0;
  if (e >= tTake && !(right && t > tClick + 0.1) && !(!right && t > tLand + 0.05)) {
    const hook = HKP.getWorldPosition(V3()); if (!right && t < tSnag) { const free = bri.clone().add(V3(0.6 * Math.sin(t * 5), -6.5, -1.5)); ropeEnd = free.lerp(hook, ease((t - tRope + 0.3) / (tSnag - tRope + 0.3))); } else if (right && e < tSnag) { const free = bri.clone().add(V3(0.6 * Math.sin(t * 5), -6.5, -1.5)); ropeEnd = free.lerp(hook, ease((e - tRope + 0.3) / (tSnag - tRope + 0.3))); } else ropeEnd = hook;
    const tight = !right ? ramp(t, tTight - 0.4, tTight) : 0; sag = lerp(1.1 + 0.25 * Math.sin(t * 2), 0.02, tight); if (right && t > tGlide - 0.6) sag = lerp(sag, 2.5, ramp(t, tGlide - 0.6, tClick));
  }
  ROPE.visible = !!ropeEnd; if (ropeEnd) setRope(ropeEnd, bri, sag);
  // grandpa
  { const awake = right && t > tWakes - 0.1; let o = { pos: V3(0.6, -0.08, -0.32), yaw: HP, sit: 1, win: 1, armL: [0.35, 1.35], armR: [0.35, 1.35], mood: 'sleep', nod: -0.02 + 0.05 * Math.sin(t * 1.6), headRoll: 0.15 };
    if (awake) { const y = t < tWakes + 0.55; o.mood = y ? 'yawn' : 'happy'; o.nod = y ? -0.25 : -0.05; o.headRoll = 0; o.armL = y ? [2.6, 0.3] : [0.35, 1.3]; o.armR = y ? [2.6, 0.3] : [0.35, 1.3]; if (t > tWaves - 0.15) o.armR = [2.3 + 0.35 * Math.sin((t - tWaves) * 11), 0.4]; if (t > tR5) o.armR = [0.35, 1.3];
      if (t > tR6 && t < tThrow - 0.1) o.armR = [0.35, 1.3]; if (t >= tThrow - 0.1) { const u = clamp((t - tThrow + 0.1) / 0.45); o.armR = [lerp(2.9, 1.2, u), lerp(-0.3, 1.2, u)]; o.look = 0.4; } if (t > tThrow + 0.6) o.armR = [2.3 + 0.35 * Math.sin(t * 10), 0.4]; }
    pose(GP, o); CAPH.visible = !(right && t > tThrowGo); CAPH.userData.bob.position.y = 0.5 + 0.04 * Math.sin(t * 7); CAPH.rotation.z = 0.25 * gust * Math.sin(t * 23); }
  // flying nightcap (right)
  CAPF.visible = right && t > tThrowGo; if (CAPF.visible) { const a = V3(0.85, 1.4, -0.32).applyMatrix4(TENT.matrixWorld), b = HW(0.15, 1.42, 0.25); const u = clamp((t - tThrowGo) / (tCapLand - tThrowGo)); const m = a.clone().lerp(b, 0.5).add(V3(0, 3.2, 0)); CAPF.position.copy(bez(a, m, b, u)); const k = shakeAt(t, tCapLand, 1, 0.6); CAPF.rotation.set(u < 1 ? u * 4 * PI : -0.15 + 0.12 * k * Math.sin((t - tCapLand) * 16), 0.3, u < 1 ? 0.3 : 0.08 * Math.sin(t * 3)); CAPF.scale.setScalar(u < 1 ? 1.1 : 1.35 * (1 + 0.15 * k * Math.sin((t - tCapLand) * 18))); CAPF.userData.bob.position.y = 0.5 + 0.05 * Math.sin(t * 6); }
  // judges + spectators (wrong ending)
  const endW = !right && t > tL1; JT.visible = SC.visible = BAN.visible = true;
  JUD.forEach((u, i) => { const up = endW && t > tTen - 0.3 + i * 0.12; const hop = up ? 0.05 * Math.abs(Math.sin((t - tTen) * 7 + i)) : 0; pose(u, { pos: V3(-1.15 + i * 1.15, 0, -0.55), yaw: 0, sit: 1, hop, armR: up ? [2.75, 0.25] : [0.3, 1.1], armL: [0.3, 1.0], mood: up ? 'happy' : (endW && t > tLand ? 'shock' : 'happy'), nod: -0.05 });
    const c = CARDS[i]; c.visible = up; if (up) { JT.updateMatrixWorld(true); const hw = u.arms[1].userData.hand.getWorldPosition(V3()); c.position.copy(hw).add(V3(0, 0.36, 0)); c.lookAt(cc.p); c.scale.setScalar(back(clamp((t - tTen + 0.3 - i * 0.12) / 0.3))); } });
  SPEC.forEach((u, i) => { const cheer = endW && t > tLand + 0.3; const w = Math.sin(t * 9 + i * 2); pose(u, { pos: V3(SCX + [9.5, 10.6, 8.8][i], cheer ? 0.12 * Math.abs(w) : 0, SCZ + [-1.5, -0.2, 1.4][i]), yaw: -1.6 + i * 0.3, armL: cheer ? [2.4 + 0.3 * w, 0.2] : [0.2, 0.1], armR: cheer ? [2.4 - 0.3 * w, 0.2] : [0.2, 0.1], mood: cheer ? 'shock' : 'happy' }); });
  // oncoming traffic
  ONC.forEach((c, i) => { const z = hz - 260 + ((t * 14 * 2 + i * 70) % 420); c.position.set(-2.4, 0, z); c.rotation.y = PI; c.visible = !lifted && !right; });
  BURSTS.update(!right && t < tRew0 ? t : -9);
  FOAM.forEach((m, i) => { m.position.x = [-35, -46][i] + 0.8 * Math.sin(t * 0.9 + i * 2); }); seaT.offset.y = t * 0.004;
  // camera + light
  camera.fov = cc.fov * (right ? punch(t, tClick, 0.06) * punch(t, tPassed + 0.1, 0.05) : punch(t, tSnag, 0.07) * punch(t, tLand, 0.08) * punch(t, tLeave, 0.05)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tClick, 0.08, 0.4) : shakeAt(t, tSnag, 0.12, 0.4) + shakeAt(t, tLand, 0.25, 0.5) + shakeAt(t, tBrake, 0.1, 0.5);
  const ph = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.15 * Math.sin(ph) + sk * Math.sin(t * 61), 0.1 * Math.sin(2 * ph) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const kclose = right && t > tR4 - 0.2 && t < tR5 - 0.21; const gclose = (t > tNap - 0.3 && t < tTake - 0.26) || (right && t > tClick + 0.29 && t < tThrow); if (kclose) setFocus(6.4, 0.6); else if (gclose) setFocus(6.0, 0.5); else setFocus(10, 0);
  const gh = GP.head.getWorldPosition(V3()); screen = { gp: project(gh.clone().add(V3(0, 0.55, 0))), car: project(hero.position.clone().add(V3(0, 2.4, 0))), kite: project(TENT.position.clone().add(V3(0, 2.0, 0))), hook: project(HKP.getWorldPosition(V3())) };
}
// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 400) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 30, h + 460, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function zzz(p, t, a, b) { if (!p || !p.ok || t < a || t > b) return; for (let i = 0; i < 3; i++) { const u = ((t * 0.7 + i / 3) % 1); const al = Math.sin(u * PI) * win(t, a, b, 0.2); if (al <= 0.02) continue; ctx.save(); ctx.globalAlpha = al; ctx.font = `900 ${50 + 40 * u}px Inter`; ctx.textAlign = 'center'; ctx.lineWidth = 10; ctx.strokeStyle = '#1b3a5a'; const x = clamp(p.x + 40 + u * 90 + 15 * Math.sin(u * 9), 80, W - 80), y = clamp(p.y - 40 - u * 190, 500, H - 700); ctx.strokeText('Z', x, y); ctx.fillStyle = '#ffffff'; ctx.fillText('Z', x, y); ctx.restore(); } }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right && t < tRew0) {
    zzz(screen.gp, t, tNap, tTake - 0.3); floatText('WHOOSH!', W / 2 - 90, 600, t, tGust - 0.05, tTake - 0.3, 120, '#ffffff', -0.07);
    P_("KITE: GRANDPA'S TENT", '#e65100', tKite - 0.15, tRope - 0.25, 54, iconWarn); floatText('SNAG!', W / 2 + 120, 600, t, tSnag - 0.05, tWhat - 0.1, 140, YEL, 0.08);
    floatText('SCREEECH!', W / 2, 600, t, tBrake, tPull + 0.15, 110, YEL, -0.06); P_('ROPE: TIGHT', RED, tTight - 0.1, tPulls - 0.1, 58, iconWarn); P_('WIND: STRONGER', RED, tPulls, tWheels - 0.1, 58, iconWarn); P_('LIFT-OFF', RED, tWheels, tTail - 0.3, 64, iconWarn);
    P_("YOU: THE KITE'S TAIL", RED, tTail - 0.2, tL0, 54, iconWarn); floatText('WHEEE!', W / 2 + 60, 620, t, tL0 + 0.2, tL1 - 0.1, 130, YEL, 0.07);
    floatText('PLOP!', W / 2 - 230, 760, t, tLand, tJudg - 0.4, 150, YEL, -0.06); zzz(screen.gp, t, tLand + 0.8, tRew0);
  }
  if (right && t < tOutro) {
    P_("DON'T BRAKE", GREEN, tDont - 0.05, tHold - 0.08, 60, iconCheck); P_('HOLD YOUR SPEED', GREEN, tHold, tFly - 0.1, 58, iconCheck); P_('KITE PILOT: YOU', GREEN, tFly, S('right3').start - 0.05, 60, iconHeart);
    P_('LEFT...', GREEN, tLeft - 0.35, tRgt - 0.5, 60, null); P_('...RIGHT', GREEN, tRgt - 0.4, tNice - 0.1, 60, null); P_('NICE AND STEADY', GREEN, tNice, tR4 - 0.25, 58, iconCheck);
    zzz(screen.gp, t, tR4 - 0.2, tWakes - 0.1); bubble('*YAWN*', screen.gp, tWakes - 0.05, tWaves - 0.2, 60); bubble('HELLO DOWN THERE!', screen.gp, tWaves - 0.1, tBest - 0.1, 54); bubble('BEST NAP EVER!', screen.gp, tBest - 0.05, tR5 - 0.25, 58);
    P_('SLOW...', GREEN, tSlow - 0.15, tGent - 0.1, 60, null); P_('GENTLY...', GREEN, tGent, tBit - 0.1, 60, iconHeart); P_('BIT BY BIT', GREEN, tBit, tR6 - 0.05, 60, iconCheck);
    floatText('CLICK!', W / 2 + 110, 600, t, tClick - 0.05, tClick + 0.75, 150, YEL, 0.07); P_('BACK ON THE ROOF', GREEN, tClick + 0.3, tThrow - 0.1, 56, iconCheck); bubble('THANK YOU!', screen.gp, tThrow - 0.1, tCapLand - 0.1, 58);
    P_('NIGHTCAP: YOURS', GREEN, tCapLand - 0.1, tR7 - 0.25, 58, iconHeart);
  }
}
start(update, hud);
