// Episode 111 (FORMAT 3): the self-service vacuum at the car wash has gone TURBO - its nozzle is bigger than your car and it is sucking you in.
// quiz: A floor it / B pull the plug / C feed it your floor mats.
// wrong (A): full throttle -> the vacuum wins, SLURP, up the giant hose round and round, into the dust bag with crumbs, a sock and three coins.
// right (C): feed it the floor mats one by one + the old sandwich -> it's full, BURP, lets go, puts you down gently, curls up and sleeps;
//            the cleanest car in town. Outro: it wakes up again and starts sucking -> loops into the first frame.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1,
  scene, camera, ctx, canvasTex, L, STD, makeCar, placeCar, hemi, sun, makeLandscape, plane, box,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, floatText, start, rr, aoPass, GFX, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, edgeTufts, blinkLid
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
const tTurbo = WT('hook1', 'Turbo'), tSucking = WT('hook1', 'sucking'), tWhat = WT('hook2', 'What');
const tQuiz = S('quiz').start, tQ1 = S('wrong1').start - 0.1;
const tPick = WT('wrong1', 'pick'), tFull = WT('wrong1', 'Full'), tWins = WT('wrong2', 'wins'), tSlurp = WT('wrong2', 'Slurp'), tUp = WT('wrong2', 'Up'), tRound = WT('wrong2', 'round', 1);
const tInto = WT('wrong3', 'Into'), tBag = WT('wrong3', 'bag'), tCrumbs = WT('wrong3', 'crumbs'), tSock = WT('wrong3', 'sock'), tCoins = WT('wrong3', 'coins'), tThree = WT('wrong3', 'three');
const tAnswer = WT('right1', 'answer'), tFeed = WT('right2', 'Feed'), tOne = WT('right2', 'One'), tTwo = WT('right2', 'Two'), tThreeR = WT('right2', 'Three'), tFour = WT('right2', 'Four');
const tSandwich = WT('right3', 'sandwich'), tSeat = WT('right3', 'seat');
const tNowFull = WT('right4', 'full'), tBurp = WT('right4', 'Burp');
const tLets = WT('right5', 'lets'), tPuts = WT('right5', 'puts'), tGently = WT('right5', 'Gently');
const tClean = WT('right6', 'cleanest'), tTown = WT('right6', 'town'), tExam = WT('right7', 'Exam');
const tOutro = S('outro').start, tWake = TOTAL - 2.6;
const isRight = t => t > tRew0 + 0.5;
// items fed in the right way: [throw time, kind]
const FEED = [[tOne - 0.35, 'mat'], [tTwo - 0.35, 'mat'], [tThreeR - 0.35, 'mat'], [tFour - 0.35, 'mat'], [tSandwich - 0.25, 'sandwich']];
const FLY = 0.6, SWALLOW = 0.3;

// ---------------- world ----------------
const BG = new THREE.Color('#86c3f2');
scene.background = BG.clone(); scene.fog.near = 260; scene.fog.far = 1100;
const CAB = V3(-6.2, 0, 12.0), CAB_YAW = -0.42;      // vacuum cabinet (faces the car / first camera)
const BAGC = V3(CAB.x, 5.3, CAB.z), BAGR = 2.2;      // transparent dust bag on top
const MOUTH0 = V3(0, 2.1, 7.6);                      // nozzle throat position in turbo (mouth points to -z)
makeLandscape({ avoid: (x, z) => Math.abs(x) < 60 && z > -60 && z < 70, fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 70 && z > -d / 2 - 80 && z < d / 2 + 90, seed: 111, trees: 1300, near: [0, 10, 260, 240] });
// forecourt
const concTex = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#c9c5bc'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 9000; i++) { const v = 170 + R() * 60 | 0; g.fillStyle = `rgba(${v},${v},${v - 6},0.5)`; g.fillRect(R() * w, R() * h, 2, 2); }
  g.strokeStyle = 'rgba(90,90,90,0.5)'; g.lineWidth = 3; g.strokeRect(0, 0, w, h);
  for (let i = 0; i < 6; i++) { g.fillStyle = 'rgba(80,80,80,0.12)'; g.beginPath(); g.ellipse(R() * w, R() * h, 30 + R() * 50, 20 + R() * 30, R() * 3, 0, 7); g.fill(); } }, true);
plane(-32, 32, -34, 44, L('#ffffff', { map: concTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.02, 6);
const lineM = L('#f6f6f0', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (const x of [-2.0, 2.0, 6.2, 10.4, -6.2]) plane(x - 0.07, x + 0.07, -4, 4.5, lineM, 0.03, 4);
edgeTufts(-32, 32, -34, 44, 1400, 9);
// car wash hall in the back
const hall = new THREE.Group(); hall.position.set(9, 0, 26); scene.add(hall);
const stripeTex = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#2a7fe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) g.fillRect(0, 150 + i * 30, w, 12); });
box(14, 6.5, 10, L('#ffffff', { map: stripeTex }), 0, 3.25, 0, true, true, hall);
box(6.4, 4.6, 0.2, L('#1c2430'), -2, 2.3, -5.02, false, true, hall);
for (let i = 0; i < 6; i++) box(0.5, 4.4, 0.12, L(['#ff4fa3', '#ffd60a', '#39c0ff'][i % 3]), -4.6 + i * 0.55, 2.3, -5.08, false, false, hall);
const signTex = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#ffd60a'; rr2(g, 8, 8, w - 16, h - 16, 40); g.fill(); g.fillStyle = '#0d2a5c'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SUPER SHINE', w / 2, h / 2 + 6, w - 60); });
function rr2(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.25), new THREE.MeshBasicMaterial({ map: signTex, toneMapped: false })); sign.position.set(0, 7.6, -5.1); hall.add(sign);
sign.position.z = -5.12; sign.rotation.y = PI;
// small normal vacuum pillars (what the big one used to look like)
function smallPillar(x, z) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = -0.2; scene.add(g);
  box(0.9, 1.9, 0.7, STD('#ffc21a', { roughness: 0.5 }), 0, 0.95, 0, true, true, g); box(0.92, 0.25, 0.72, STD('#222'), 0, 0.12, 0, false, true, g);
  const hz = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.07, 8, 24, PI * 1.5), STD('#2b2d31', { roughness: 0.8 })); hz.position.set(0.5, 1.2, 0); hz.rotation.y = PI / 2; g.add(hz); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
smallPillar(6.5, 9.5); smallPillar(10.5, 9.5); smallPillar(14.5, 9.5);
// a parked car + town houses for depth
const other = makeCar('#9aa3ad'); placeCar(other, { x: 8.3, z: 1.0, h: 0.05 });
const RH = rng(17); for (let k = 0; k < 9; k++) { const g = new THREE.Group(); g.position.set(-28 + k * 8.5 + RH() * 2, 0, 52 + RH() * 6); scene.add(g);
  box(7, 6 + RH() * 4, 7, L(['#f2e3c8', '#e9c9b0', '#dfe7ef', '#f3d6a4'][k % 4]), 0, 4, 0, true, true, g);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(5.4, 3, 4), L('#b5513a')); rf.rotation.y = PI / 4; rf.position.y = 9.6 + RH(); g.add(rf); }

// ---------------- the vacuum cabinet ----------------
const CABG = new THREE.Group(); CABG.position.copy(CAB); CABG.rotation.y = CAB_YAW; scene.add(CABG);
const yel = STD('#ffc21a', { roughness: 0.45 }), dark = STD('#24262b', { roughness: 0.6 });
box(3.2, 3.4, 2.4, yel, 0, 1.7, 0, true, true, CABG);
const hazT = canvasTex(256, 64, (g, w, h) => { for (let i = -2; i < 12; i++) { g.fillStyle = i % 2 ? '#111' : '#ffc21a'; g.beginPath(); g.moveTo(i * 28, 0); g.lineTo(i * 28 + 28, 0); g.lineTo(i * 28 - 4, h); g.lineTo(i * 28 - 32, h); g.fill(); } });
box(3.24, 0.4, 2.44, L('#ffffff', { map: hazT }), 0, 0.2, 0, false, true, CABG);
// face screen (canvas, redrawn each frame)
const scrC = document.createElement('canvas'); scrC.width = 512; scrC.height = 256; const sg = scrC.getContext('2d');
const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace;
const SCR = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.3), new THREE.MeshBasicMaterial({ map: scrT, toneMapped: false })); SCR.position.set(0, 2.45, -1.27); SCR.rotation.y = PI; CABG.add(SCR);
box(2.8, 1.5, 0.08, dark, 0, 2.45, -1.2, false, true, CABG);
// TURBO light + label
const turboT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#fff'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TURBO', w / 2, h / 2 + 4); });
const turboM = new THREE.MeshBasicMaterial({ map: turboT, color: '#ff2a1a', toneMapped: false, transparent: true });
const TURBO = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.4), turboM); TURBO.position.set(0, 1.25, -1.22); TURBO.rotation.y = PI; CABG.add(TURBO);
const labT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#111'; g.font = '900 78px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('VACUUM  1€', w / 2, h / 2 + 4); });
const LAB = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), new THREE.MeshBasicMaterial({ map: labT, transparent: true })); LAB.position.set(0, 0.75, -1.215); LAB.rotation.y = PI; CABG.add(LAB);
// dust bag (transparent, with stuff inside)
const bagOut = new THREE.Mesh(new THREE.SphereGeometry(BAGR, 40, 24), new THREE.MeshStandardMaterial({ color: '#f4ecd8', roughness: 0.7, transparent: true, opacity: 0.3, depthWrite: false }));
bagOut.scale.set(1, 0.85, 1); bagOut.position.copy(BAGC); bagOut.userData.noAO = true; bagOut.renderOrder = 5; scene.add(bagOut);
const bagIn = new THREE.Mesh(new THREE.SphereGeometry(BAGR * 0.99, 40, 24), new THREE.MeshStandardMaterial({ color: '#d9cfb8', roughness: 0.9, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.BackSide }));
bagIn.scale.set(1, 0.85, 1); bagIn.position.copy(BAGC); bagIn.userData.noAO = true; bagIn.renderOrder = 4; scene.add(bagIn);
const collar = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.8, 0.35, 32), dark); collar.position.set(CAB.x, 3.55, CAB.z); collar.castShadow = true; scene.add(collar);
// fluff fill (rises as the vacuum gets full)
const fluffT = canvasTex(256, 256, (g, w, h) => { const R = rng(3); g.fillStyle = '#b9b3a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { const v = 150 + R() * 80 | 0; g.fillStyle = `rgb(${v},${v - 4},${v - 12})`; g.fillRect(R() * w, R() * h, 3, 3); } }, true);
const FLUFF = new THREE.Mesh(new THREE.SphereGeometry(BAGR * 0.93, 32, 20, 0, PI * 2, PI / 2, PI / 2), L('#ffffff', { map: fluffT })); FLUFF.position.copy(BAGC); scene.add(FLUFF);
// lost things in the bag: crumbs, a sock, three coins
const STUFF = [];
const crumbM = STD('#d9a35a', { roughness: 0.9 });
for (let i = 0; i < 7; i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22 + hash(i) * 0.18, 0), crumbM); scene.add(m); STUFF.push({ m, r: 0.7 + hash(i + 3) * 0.9, a: i * 0.9, y: -0.9 + hash(i + 5) * 0.8, sp: 0.6 + hash(i + 8) * 0.5 }); }
const sockT = canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e23a2f'; g.fillRect(i * 32, 0, 32, h); } });
const sock = new THREE.Group(); const sk1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.8, 6, 12), STD('#ffffff', { map: sockT })); sk1.rotation.z = PI / 2; sock.add(sk1);
const sk2 = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.35, 6, 12), STD('#e23a2f')); sk2.position.set(0.55, -0.25, 0); sock.add(sk2); scene.add(sock); STUFF.push({ m: sock, r: 1.0, a: 2.3, y: -0.5, sp: 0.5, big: true });
const coinM = STD('#ffcc33', { metalness: 1, roughness: 0.25, emissive: '#5a3a00', emissiveIntensity: 0.4 });
for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.07, 24), coinM); scene.add(m); STUFF.push({ m, r: 0.9 + i * 0.25, a: 4 + i * 1.7, y: -0.3 + i * 0.25, sp: 0.9, coin: i }); }

// ---------------- hose + nozzle ----------------
const N_PTS = 6;
const TURBO_PTS = [V3(0, 2.1, 7.6), V3(0, 4.2, 9.6), V3(-0.9, 7.6, 10.6), V3(-2.4, 9.0, 11.4), V3(-5.2, 8.6, 11.9), V3(CAB.x, 7.15, CAB.z)];
const REST_PTS = [V3(-1.4, 1.5, 8.2), V3(-2.6, 0.35, 8.4), V3(-1.4, 0.35, 9.6), V3(-2.9, 0.35, 10.3), V3(-5.0, 3.2, 10.6), V3(CAB.x, 7.15, CAB.z)];
const SEG = 96, RAD = 18;
const hoseGeo = new THREE.BufferGeometry(); const hp = new Float32Array((SEG + 1) * (RAD + 1) * 3); hoseGeo.setAttribute('position', new THREE.BufferAttribute(hp, 3));
const hIdx = []; for (let i = 0; i < SEG; i++) for (let j = 0; j < RAD; j++) { const a = i * (RAD + 1) + j, b = a + RAD + 1; hIdx.push(a, b, a + 1, b, b + 1, a + 1); } hoseGeo.setIndex(hIdx);
const ribT = canvasTex(64, 256, (g, w, h) => { for (let y = 0; y < h; y += 16) { g.fillStyle = '#3a3d43'; g.fillRect(0, y, w, 10); g.fillStyle = '#1f2125'; g.fillRect(0, y + 10, w, 6); } }, true);
const hUV = new Float32Array((SEG + 1) * (RAD + 1) * 2); for (let i = 0; i <= SEG; i++) for (let j = 0; j <= RAD; j++) { const k = (i * (RAD + 1) + j) * 2; hUV[k] = j / RAD; hUV[k + 1] = i / SEG * 40; } hoseGeo.setAttribute('uv', new THREE.BufferAttribute(hUV, 2));
const hoseM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: ribT, roughness: 0.55, metalness: 0.1, side: THREE.DoubleSide });
const HOSE = new THREE.Mesh(hoseGeo, hoseM); HOSE.castShadow = true; HOSE.frustumCulled = false; scene.add(HOSE);
function hoseCurve(tb) { return new THREE.CatmullRomCurve3(REST_PTS.map((p, i) => p.clone().lerp(TURBO_PTS[i], tb)), false, 'catmullrom', 0.5); }
function buildHose(curve, rfn) {
  const fr = curve.computeFrenetFrames(SEG, false); const P = V3(0, 0, 0);
  for (let i = 0; i <= SEG; i++) { const u = i / SEG; curve.getPointAt(u, P); const r = rfn(u), N = fr.normals[i], B = fr.binormals[i];
    for (let j = 0; j <= RAD; j++) { const a = j / RAD * PI * 2, k = (i * (RAD + 1) + j) * 3; hp[k] = P.x + r * (Math.cos(a) * N.x + Math.sin(a) * B.x); hp[k + 1] = P.y + r * (Math.cos(a) * N.y + Math.sin(a) * B.y); hp[k + 2] = P.z + r * (Math.cos(a) * N.z + Math.sin(a) * B.z); } }
  hoseGeo.attributes.position.needsUpdate = true; hoseGeo.computeVertexNormals(); hoseGeo.computeBoundingSphere();
}
// nozzle: lathe flare, throat r=1 at origin -> mouth r=2.5 at -z 4.25 (scaled), red rubber lip
const NOZ = new THREE.Group(); scene.add(NOZ);
const prof = []; for (let i = 0; i <= 16; i++) { const u = i / 16; prof.push(new THREE.Vector2(1 + 1.5 * Math.pow(u, 1.7), u * 4.25)); }
for (let i = 16; i >= 0; i--) { const u = i / 16; prof.push(new THREE.Vector2(0.88 + 1.5 * Math.pow(u, 1.7) - 0.02, u * 4.25)); }
const nozGeo = new THREE.LatheGeometry(prof, 40); nozGeo.rotateX(-PI / 2);
const NZ = new THREE.Mesh(nozGeo, STD('#33363c', { roughness: 0.5, metalness: 0.2, side: THREE.DoubleSide })); NZ.castShadow = true; NOZ.add(NZ);
const LIP = new THREE.Mesh(new THREE.TorusGeometry(2.48, 0.2, 14, 48), STD('#c8302a', { roughness: 0.35 })); LIP.position.z = -4.25; NOZ.add(LIP);
const inner = new THREE.Mesh(new THREE.CircleGeometry(1.0, 32), new THREE.MeshBasicMaterial({ color: '#050506' })); inner.position.z = 0.05; inner.rotation.y = PI; NOZ.add(inner);
const MOUTH_LOCAL = V3(0, 0, -4.25);

// ---------------- hero ----------------
const hero = makeCar('#e2352c');
const HB = hero.userData.bodyG;
// floor mats + sandwich (flying items)
const matT = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#2c2e33'; rr2(g, 0, 0, w, h, 30); g.fill(); g.strokeStyle = '#45484f'; g.lineWidth = 8; for (let x = 30; x < w - 20; x += 26) { g.beginPath(); g.moveTo(x, 24); g.lineTo(x, h - 24); g.stroke(); } });
const ITEMS = FEED.map(([t0, kind], i) => {
  const g = new THREE.Group(); scene.add(g);
  if (kind === 'mat') { const m = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.05, 0.62), STD('#ffffff', { map: matT, roughness: 0.9 })); m.castShadow = true; g.add(m); }
  else { const bread = STD('#e9c27a', { roughness: 0.8 }); const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.8), bread); b1.position.y = -0.14; g.add(b1); const b2 = b1.clone(); b2.position.y = 0.14; g.add(b2);
    const lettuce = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.86), STD('#5fbf3a')); g.add(lettuce); const tom = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16), STD('#e0402c')); tom.position.set(0.15, 0.05, 0.1); g.add(tom);
    const tom2 = tom.clone(); tom2.position.set(-0.2, 0.05, -0.15); g.add(tom2); g.scale.setScalar(1.3); }
  g.visible = false; return { g, t0, kind, i };
});

// ---------------- state ----------------
// turbo amount (giant hose/nozzle), suction (stream + lift), lift of the car's rear
function turbo(t, right) {
  if (t >= tOutro) return ramp(t, tWake, TOTAL - 0.3);
  if (!right) return 1;
  return 1 - ramp(t, tLets - 0.1, tGently - 0.2);
}
function suction(t, right) {
  if (t >= tOutro) return ramp(t, tWake + 0.6, TOTAL - 0.2);
  if (!right) return t < tBag ? 1 : 0;
  return 1 - ramp(t, tBurp - 0.1, tBurp + 0.4);
}
const liftR = mono([[tBurp, 1], [tBurp + 0.3, 0.85], [tPuts, 0.85], [tGently - 0.1, 0.02], [tGently, 0], [tGently + 0.18, 0.06], [tGently + 0.4, 0]]);
function lift(t, right) {
  if (t >= tOutro) return ramp(t, tWake + 1.0, TOTAL);
  if (!right) return 1;
  return liftR(t);
}
const fullLevel = t => { let n = 0; for (const [t0] of FEED) n += ramp(t, t0 + FLY + SWALLOW, t0 + FLY + SWALLOW + 0.6); return n / FEED.length; };
// wrong: forward lurch at full throttle, then pulled back; then the hose trip
const dzW = mono([[tFull - 0.05, 0], [tFull + 0.5, -0.7], [tWins - 0.2, -0.75], [tWins + 0.3, -0.4], [tSlurp - 0.05, -0.2]]);
const tIn0 = tSlurp - 0.05, tIn1 = tSlurp + 0.45, tH1 = tRound + 0.45, tDrop1 = tH1 + 0.65;
const _o = new THREE.Object3D();
function liftedPose(t, L_, dz = 0) { const p = 0.3 * L_ + 0.025 * Math.sin(t * 9) * L_; return { x: 0, z: dz + 0.45 * L_, h: 0, y: 1.38 * Math.sin(p) + 0.04 * L_ * Math.max(0, Math.sin(t * 13)), pitch: -p }; }
const SCALE_IN = 0.55;
function carState(t, right) {
  if (right || t < tIn0) { const L_ = lift(t, right); return { mode: 'ground', pose: liftedPose(t, L_, right ? 0 : dzW(t)) }; }
  if (t < tIn1) { const u = easeIn(ramp(t, tIn0, tIn1)); const p0 = liftedPose(tIn0, 1, dzW(tIn0)); const z = lerp(p0.z, MOUTH0.z + 0.4, u);
    const sc = lerp(1, SCALE_IN, clamp((z - 3.5) / 4)); return { mode: 'free', pos: V3(0, lerp(p0.y + 0.4, MOUTH0.y - 0.35, u), z), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(lerp(p0.pitch, 0, u), 0, u * 2, 'YXZ')), s: sc }; }
  const curve = hoseCurve(1);
  if (t < tH1) { const u = ease(ramp(t, tIn1, tH1)); const P = curve.getPointAt(clamp(u, 0, 0.999)); const T = curve.getTangentAt(clamp(u, 0, 0.999));
    _o.position.copy(P); _o.up.set(0, 1, 0); _o.lookAt(P.clone().add(T)); _o.rotateZ(2 + u * PI * 4); P.y -= 0.25; return { mode: 'free', pos: P, q: _o.quaternion.clone(), s: SCALE_IN }; }
  if (t < tDrop1) { const u = easeIn(ramp(t, tH1, tDrop1)); const P = V3(CAB.x, lerp(7.0, 4.3, u), CAB.z); _o.position.set(0, 0, 0); _o.rotation.set(u * 2.5, u * 1.5, PI * 0.5 + u * 1.2); return { mode: 'free', pos: P, q: _o.quaternion.clone(), s: SCALE_IN }; }
  const a = t - tDrop1; const P = V3(CAB.x + 0.55 * Math.cos(a * 0.9), 4.35 + 0.12 * Math.sin(a * 2.1), CAB.z + 0.55 * Math.sin(a * 0.9));
  _o.position.set(0, 0, 0); _o.rotation.set(2.5 + 0.15 * Math.sin(a * 1.3), 1.5 + a * 0.7, PI * 0.5 + 1.2 + 0.1 * Math.sin(a * 1.7)); return { mode: 'free', pos: P, q: _o.quaternion.clone(), s: SCALE_IN };
}
// the window (start of the thrown items): car local -> world in the lifted pose
_o.position.set(0, 0, 0); { const p = liftedPose(0, 1); _o.position.set(p.x, p.y, p.z); _o.rotation.set(p.pitch, 0, 0, 'YXZ'); _o.updateMatrixWorld(true); }
const WIN0 = V3(-0.95, 1.25, -0.25).applyMatrix4(_o.matrixWorld);
const MOUTHW = MOUTH0.clone().add(V3(0, 0, -4.25 * 0.8 + 0.6));   // just inside the mouth (turbo scale 0.8)

// ---------------- particles ----------------
const dustT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const leafT = canvasTex(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(32, 32, 26, 13, 0.6, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(12, 46); g.lineTo(52, 18); g.stroke(); });
const STREAM = [];
for (let i = 0; i < 90; i++) { const leaf = i % 3 === 0; const m = new THREE.SpriteMaterial({ map: leaf ? leafT : dustT, color: leaf ? ['#d98a2b', '#b5651d', '#8bbd3a', '#e3b23c'][i % 4] : '#d8cdb8', transparent: true, depthWrite: false, opacity: 0, rotation: hash(i) * 6 });
  const sp = new THREE.Sprite(m); sp.userData.noAO = true; scene.add(sp);
  const a = -PI * 0.5 + (hash(i + 1) - 0.5) * PI * 1.6, r = 2.5 + hash(i + 2) * 6;
  STREAM.push({ sp, leaf, ph: hash(i + 7), rate: 0.55 + hash(i + 9) * 0.5, start: V3(Math.cos(a) * r * 0.8, 0.1 + hash(i + 4) * 1.0, Math.sin(a) * r * 0.5 + 0.5), sw: hash(i + 11) * PI * 2 }); }
const BURSTS = makeBursts([
  { p: [-0.84, 0.25, -1.6], t0: tFull + 0.05, n: 10, col: '#d9d4cc', size: 1.0, spread: 1.4, up: 0.8, life: 1.2, op: 0.5 },
  { p: [0.84, 0.25, -1.6], t0: tFull + 0.1, n: 10, col: '#d9d4cc', size: 1.0, spread: 1.4, up: 0.8, life: 1.2, op: 0.5 },
  { p: [CAB.x, 5.6, CAB.z], t0: tDrop1 - 0.05, n: 22, col: '#cfc6b3', size: 1.5, spread: 1.6, up: 0.8, life: 1.6, op: 0.6 },
  { p: [0, 2.2, 3.2], t0: tBurp - 0.02, n: 34, col: '#cbbfa6', size: 3.2, spread: 4.5, up: 2.0, life: 2.2, op: 0.85 },
  { p: [0, 0.2, 1.2], t0: tGently - 0.02, n: 14, col: '#ddd6c8', size: 1.3, spread: 2.2, up: 0.4, life: 1.2, op: 0.55 },
  { p: [0, 0.9, 0], t0: tClean - 0.1, n: 26, col: '#fff7c2', size: 0.45, spread: 2.4, up: 1.6, life: 1.4, op: 1.0 },
]);

// ---------------- camera ----------------
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(0, 0, 0);
const CAM0 = [[3.6, 3.8, -10.2], [-0.9, 2.1, 5], 50], CAM0b = [[3.1, 3.6, -8.9], [-0.9, 2.0, 5], 50];
const camKeys = [
  [0.0, A(...CAM0)],
  [tWhat - 0.3, A(...CAM0b)],
  ...cut(tWhat - 0.25, A([7.2, 1.6, 0.6], [-0.4, 1.7, 4.0], 44)),
  ...cut(tQuiz - 0.1, A([-6.5, 6.5, -9.5], [-1.2, 2.6, 5.5], 50)),
  [tQ1, A([-4.5, 6.0, -10.5], [-1.0, 2.6, 5.5], 50)],
  ...cut(tQ1 + 0.05, A([2.8, 1.25, -6.8], [0, 1.0, 0.5], 42)),
  [tFull + 0.7, A([2.6, 1.3, -6.3], [0, 1.0, 0.4], 42)],
  ...cut(tWins - 0.3, A([8.5, 2.8, -2.0], [0, 1.8, 4.0], 46)),
  ...cut(tSlurp + 0.3, A([13.5, 5.2, 0.5], [-1.8, 4.8, 9.6], 50)),
  [tH1, A([12.5, 5.6, 2.0], [-2.6, 5.4, 10.6], 50)],
  ...cut(tH1 + 0.05, A([-1.3, 6.2, 3.6], [CAB.x, 4.9, CAB.z], 46)),
  [tRew0, A([-1.6, 6.0, 4.3], [CAB.x, 4.8, CAB.z], 46)],
  ...cut(tRew1, A([-6.2, 2.4, -3.2], [0, 1.5, 2.2], 44)),
  [tFour + 0.6, A([-5.8, 2.6, -1.8], [0, 1.6, 2.8], 44)],
  ...cut(tSandwich - 0.4, A([-5.0, 2.6, 0.2], [-0.6, 2.0, 4.6], 42)),
  [S('right3').end, A([-4.8, 2.7, 0.8], [-0.6, 2.0, 4.8], 42)],
  ...cut(S('right4').start - 0.15, A([1.0, 5.6, 1.5], [CAB.x, 4.0, CAB.z], 44)),
  ...cut(tBurp - 0.12, A([7.5, 3.4, -6.5], [-0.3, 2.2, 5.0], 50)),
  ...cut(S('right5').start - 0.05, A([9.5, 2.6, -1.5], [-0.5, 1.6, 4.0], 46)),
  [tGently + 0.4, A([9.0, 2.4, -2.5], [-0.5, 1.3, 3.0], 46)],
  ...cut(S('right6').start - 0.1, A([3.4, 1.7, -7.4], [0, 0.9, 0.2], 40)),
  [S('outro').start - 0.1, A([3.0, 1.75, -6.6], [0, 0.95, 0.2], 40)],
  ...cut(tOutro, A([4.9, 4.4, -13.6], [-0.9, 2.2, 5], 50)),
  [TOTAL, A(...CAM0)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : (a[0] >= tOutro ? ramp(t, a[0], b[0]) * 0 + clamp((t - a[0]) / (b[0] - a[0])) * (2 - clamp((t - a[0]) / (b[0] - a[0]))) : ease(clamp((t - a[0]) / (b[0] - a[0]))));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}
function applyC(c, t, shake) { // drift periodic over TOTAL so the last frame matches the first (loop)
  const ph = t / TOTAL * PI * 2;
  camera.position.copy(c.p).add(V3(0.35 * Math.sin(ph) + shake * Math.sin(t * 61), 0.2 * Math.sin(2 * ph) + shake * Math.sin(t * 47 + 1), shake * Math.sin(t * 53 + 2)));
  camera.lookAt(c.l);
  sun.position.copy(c.l).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(c.l); sun.target.updateMatrixWorld();
}

// ---------------- face screen ----------------
function drawFace(t, right) {
  const g = sg, w = 512, h = 256; g.fillStyle = '#0b1530'; g.fillRect(0, 0, w, h);
  let mood = 'greedy';
  if (t >= tOutro) mood = t < tWake - 0.1 ? 'sleep' : t < tWake + 0.5 ? 'wake' : 'greedy';
  else if (right) { if (t > tGently + 0.3) mood = 'sleep'; else if (t > tBurp - 0.05 && t < tBurp + 0.7) mood = 'burp'; else if (t > tNowFull - 0.4) mood = 'full';
    else { for (const [t0] of FEED) if (t > t0 + FLY && t < t0 + FLY + SWALLOW + 0.5) mood = 'happy'; } }
  else if (t > tSlurp - 0.1 && t < tSlurp + 1.0) mood = 'happy';
  const col = '#5ff3ff'; g.strokeStyle = col; g.fillStyle = col; g.lineCap = 'round'; g.lineWidth = 18; g.shadowColor = col; g.shadowBlur = 18;
  const bl = blinkLid(t, 3, 2.7);
  for (const sx of [-1, 1]) { const cx = w / 2 + sx * 118, cy = 130;
    if (mood === 'greedy') { const r = 62; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.stroke(); const lk = sx < 0 ? 10 : 10; g.beginPath(); g.ellipse(cx + lk, cy + 14, 26, 26 * (1 - bl), 0, 0, 7); g.fill();
      g.beginPath(); g.moveTo(cx - sx * 70, cy - 88); g.lineTo(cx + sx * 40, cy - 66); g.stroke(); }
    else if (mood === 'happy') { g.beginPath(); g.arc(cx, cy + 22, 52, PI + 0.25, -0.25); g.stroke(); }
    else if (mood === 'full') { g.beginPath(); g.arc(cx, cy, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 14, 0, 7); g.fill(); }
    else if (mood === 'burp') { g.beginPath(); g.moveTo(cx - 40, cy - 34); g.lineTo(cx + sx * 0 + 30 * sx, cy); g.lineTo(cx - 40 + 0, cy + 34); g.stroke(); }
    else if (mood === 'sleep') { g.beginPath(); g.arc(cx, cy - 6, 46, 0.25, PI - 0.25); g.stroke(); }
    else if (mood === 'wake') { if (sx > 0) { g.beginPath(); g.arc(cx, cy, 58, 0, 7); g.stroke(); g.beginPath(); g.arc(cx, cy, 20, 0, 7); g.fill(); } else { g.beginPath(); g.arc(cx, cy - 6, 46, 0.25, PI - 0.25); g.stroke(); } }
  }
  if (mood === 'greedy' || mood === 'happy') { g.lineWidth = 12; g.beginPath(); g.moveTo(w / 2 - 34, 214); g.quadraticCurveTo(w / 2, 240, w / 2 + 34, 214); g.stroke(); }
  if (mood === 'sleep') { g.shadowBlur = 8; g.font = '900 56px Inter'; g.textAlign = 'center'; const z = (t * 0.8) % 1; g.globalAlpha = 1 - z; g.fillText('z', w / 2 + 200, 70 - z * 30); g.globalAlpha = 1; }
  g.shadowBlur = 0; scrT.needsUpdate = true;
}

// ---------------- update ----------------
let screen = {}; let gShake = 0;
function update(t) {
  const right = isRight(t); const camP = cam(t).p;
  const tb = turbo(t, right), su = suction(t, right);
  // hose + nozzle
  const curve = hoseCurve(tb);
  const R0 = lerp(0.24, 0.8, tb);
  let bulgeU = -1, bulgeA = 0;
  if (right) for (const [t0, kind] of FEED) { const a = t - (t0 + FLY + SWALLOW * 0.5); if (a > 0 && a < 0.8) { bulgeU = a / 0.8; bulgeA = kind === 'sandwich' ? 0.55 : 0.38; } }
  if (!right && t > tIn1 && t < tH1) { bulgeU = ease(ramp(t, tIn1, tH1)); bulgeA = 0.45; }
  const burpK = right ? Math.exp(-Math.pow((t - tBurp) / 0.18, 2)) : 0;
  buildHose(curve, u => R0 * (1 + 0.06 * su * Math.sin(u * 40 - t * 18)) + (bulgeU >= 0 ? bulgeA * Math.exp(-Math.pow((u - bulgeU) / 0.06, 2)) : 0) + burpK * 0.35 * Math.exp(-Math.pow(u / 0.25, 2)));
  const inHose = !right && t > tSlurp + 0.2 && t < tH1 + 0.1;
  hoseM.transparent = inHose; hoseM.opacity = inHose ? 0.45 : 1; hoseM.depthWrite = !inHose; HOSE.userData.noAO = inHose;
  const end = curve.getPointAt(0), tan = curve.getTangentAt(0).negate();
  NOZ.position.copy(end);
  const qT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04 + 0.03 * Math.sin(t * 7) * su, 0.02 * Math.sin(t * 5.3) * su, 0)); // mouth toward -z
  _o.position.set(0, 0, 0); _o.lookAt(V3(0.35, 0.55, -0.75)); _o.rotateY(PI); const qR = _o.quaternion.clone(); // rest: head up, mouth toward the first camera
  NOZ.quaternion.copy(qR).slerp(qT, ease(tb));
  const ns = lerp(0.3, 0.8, tb) * (1 + 0.04 * su * Math.sin(t * 11)) * (1 + 0.18 * burpK);
  NOZ.scale.setScalar(ns); LIP.scale.set(1, 1, 1 + 0.6 * burpK);
  // cabinet: turbo light, belly wobble when full
  turboM.opacity = tb > 0.5 ? (Math.floor(t * 6) % 2 ? 1 : 0.35) : 0.12;
  const fl = right ? fullLevel(t) : 0;
  FLUFF.scale.set(1, 0.05 + 0.85 * fl * (t >= tOutro ? 0 : 1) + (t >= tOutro ? 0.05 : 0), 1); FLUFF.position.y = BAGC.y - 1.6 + 1.6 * (0.05 + 0.85 * fl);
  FLUFF.scale.set(0.95, 0.85 * (0.08 + 0.92 * (t >= tOutro ? 0.1 : fl)), 0.95); FLUFF.position.y = BAGC.y;
  const wob = right ? 0.05 * ramp(t, tNowFull - 0.3, tNowFull) * (1 - ramp(t, tBurp + 0.2, tBurp + 0.8)) * Math.sin(t * 14) : 0;
  bagOut.scale.set(1 + wob + 0.08 * burpK, 0.85 - wob, 1 + wob + 0.08 * burpK); bagIn.scale.copy(bagOut.scale);
  drawFace(t, right);
  // lost things swirl in the bag (only visible spinning in the wrong branch)
  for (const s of STUFF) { const a = s.a + (right ? 0 : t * s.sp * 0.8); const r = Math.min(s.r, BAGR * 0.8);
    s.m.position.set(BAGC.x + r * Math.cos(a), BAGC.y + s.y - 0.5 + (right ? -0.3 : 0.1 * Math.sin(t * 2 + s.a)), BAGC.z + r * Math.sin(a)); s.m.rotation.set(a * 1.3, a, a * 0.7);
    if (s.coin != null && !right) s.m.rotation.set(PI / 2, t * 3 + s.coin, 0); }
  // hero
  const cs = carState(t, right);
  if (cs.mode === 'ground') { placeCar(hero, cs.pose); hero.scale.setScalar(1);
    if (!right && t > tFull - 0.05 && t < tSlurp + 0.5) { const sp = (t - tFull) * 45; hero.userData.wheels.forEach(w => w.rotation.x = -sp); }
    hero.userData.hl.emissiveIntensity = 0.6; }
  else { hero.position.copy(cs.pos); hero.quaternion.copy(cs.q); hero.scale.setScalar(cs.s); hero.userData.prev = null; HB.rotation.set(0, 0, 0); HB.position.y = 0;
    hero.userData.wheels.forEach(w => w.rotation.x = -t * 30); }
  // sparkle: shiny paint in the right ending
  const shine = right && t > tClean - 0.2 && t < tOutro ? 0.5 + 0.5 * Math.sin(t * 9) : 0;
  hero.userData.body.emissive = hero.userData.body.emissive || new THREE.Color(); hero.userData.body.emissive.set('#ff8a7a'); hero.userData.body.emissiveIntensity = 0.12 * shine;
  hero.updateMatrixWorld(true); HP = hero.position.clone();
  // flying items (right branch)
  for (const it of ITEMS) { const a = t - it.t0; const vis = right && t < tOutro && a > 0 && a < FLY + SWALLOW; it.g.visible = vis; if (!vis) continue;
    if (a < FLY) { const u = a / FLY, c = V3(-2.6, 3.8, 2.2); const p = WIN0.clone().multiplyScalar((1 - u) * (1 - u)).add(c.clone().multiplyScalar(2 * u * (1 - u))).add(MOUTHW.clone().multiplyScalar(u * u));
      it.g.position.copy(p); it.g.rotation.set(u * 5 + it.i, u * 3, u * 2); it.g.scale.setScalar(it.kind === 'sandwich' ? 1.3 : 1); }
    else { const u = (a - FLY) / SWALLOW; it.g.position.copy(MOUTHW).lerp(MOUTH0, u); it.g.scale.setScalar((it.kind === 'sandwich' ? 1.3 : 1) * (1 - u * 0.9)); } }
  // suction stream
  const mouthW = NOZ.localToWorld(MOUTH_LOCAL.clone().add(V3(0, 0, 0.8)));
  for (const s of STREAM) { if (su < 0.02 || (!right && t > tIn1 && t < tRew0 + 0.6 && t > tSlurp + 0.5)) { s.sp.visible = false; continue; }
    const ph = (t * s.rate + s.ph) % 1; const e = ph * ph; const p = s.start.clone().lerp(mouthW, e);
    const sw = (1 - e) * 0.8; p.x += Math.cos(s.sw + t * 6) * sw; p.y += Math.sin(s.sw + t * 6) * sw * 0.6 + Math.sin(ph * PI) * 0.6;
    s.sp.visible = true; s.sp.position.copy(p); const sz = s.leaf ? 0.42 : 0.6 + 0.6 * (1 - ph); s.sp.scale.setScalar(sz);
    const cd = camP.distanceTo(p); s.sp.material.opacity = su * Math.sin(ph * PI) * (s.leaf ? 1 : 0.32) * clamp((cd - 6) / 6); s.sp.material.rotation = s.sw + t * (s.leaf ? 8 : 1); }
  BURSTS.update(right || t < tRew0 ? t : -9);
  // camera
  const cc = cam(t);
  let fov = cc.fov * punch(t, tSlurp - 0.05, 0.14) * (right ? punch(t, tBurp - 0.05, 0.16) : 1) * (!right ? punch(t, tFull - 0.05, 0.08) : 1);
  camera.fov = fov; camera.updateProjectionMatrix();
  const shake = (right ? shakeAt(t, tBurp, 0.35, 0.7) : shakeAt(t, tSlurp, 0.18, 0.6) + shakeAt(t, tDrop1, 0.2, 0.5)) + (!right && t > tFull && t < tWins ? 0.04 : 0) + 0.015 * su;
  gShake = shake; applyC(cc, t, shake); camera.updateMatrixWorld(true);
  // depth of field: close-ups of the feeding
  if (right && t > tRew1 && t < S('right3').end + 0.1) { let fd = camera.position.distanceTo(V3(-0.6, 1.8, 2.4)); for (const it of ITEMS) if (it.g.visible) fd = camera.position.distanceTo(it.g.position); setFocus(fd, 0.7); }
  else setFocus(10, 0);
  screen = { scr: project(CABG.localToWorld(V3(0, 3.2, -1.3))), mouth: project(mouthW), car: project(hero.localToWorld(V3(0, 1.6, 0))), bag: project(BAGC.clone().add(V3(0, 1.4, 0))),
    sock: project(sock.position), coin: project(STUFF[STUFF.length - 1].m.position), crumbs: project(STUFF[0].m.position) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 400) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 480, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function twinkles(t, a, b) { const f = win(t, a, b, 0.2); if (f <= 0 || !screen.car.ok) return;
  for (let i = 0; i < 9; i++) { const ph = (t * 1.6 + hash(i)) % 1, s = Math.sin(ph * PI) * (26 + hash(i + 3) * 30) * f; const x = screen.car.x + (hash(i + 5) - 0.5) * 520, y = screen.car.y + 40 + (hash(i + 7) - 0.5) * 300;
    ctx.save(); ctx.translate(x, y); ctx.rotate(t * 2 + i); ctx.fillStyle = i % 3 ? '#ffffff' : YEL; ctx.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.25 : s; ctx.lineTo(Math.cos(k * PI / 4) * r, Math.sin(k * PI / 4) * r); } ctx.fill(); ctx.restore(); } }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < tQuiz - 0.1 && t < tRew0) {
    // first frame: the twist is already on screen
    const a0 = t < 0.05 ? 1 : win(t, -0.5, tWhat - 0.2, 0.2);
    pill('VACUUM: TURBO MODE', W / 2, 400, '#e65100', '#fff', 50, a0, t < 0.4 ? 1 : 1, iconWarn);
    floatText('SLUUURP!', W / 2 + 150, 610, t, 0.0, tTurbo - 0.1, 104, YEL, 0.1);
  }
  if (t >= tOutro) { floatText('Zzz', W / 2 + 160, 1060, t, tOutro + 0.2, tWake - 0.2, 80, '#ffffff', 0.1); floatText('SLURP?', W / 2 + 120, 1050, t, tWake + 0.4, TOTAL, 90, YEL, -0.08); }
  if (!right && t < tRew0) {
    floatText('VROOM!', W / 2 - 120, 1000, t, tFull - 0.05, tFull + 0.9, 110, YEL, -0.08);
    P_('THE VACUUM WINS', RED, tWins - 0.1, tSlurp - 0.1, 56);
    floatText('SLURP!', W / 2, 760, t, tSlurp - 0.05, tSlurp + 0.9, 140, YEL, -0.08);
    P_('UP THE HOSE', RED, tUp - 0.1, tRound - 0.2, 56);
    P_('ROUND AND ROUND', RED, tRound - 0.15, tH1 + 0.1, 56);
    P_('INTO THE DUST BAG', RED, tInto - 0.1, tCrumbs - 0.2, 54);
    P_('CRUMBS', RED, tCrumbs - 0.1, tSock - 0.15, 56);
    P_('A SOCK?!', RED, tSock - 0.1, tThree - 0.15, 56);
    P_('3 LOST COINS', RED, tThree - 0.1, S('wrong3').end + 0.3, 56);
  }
  if (right) {
    P_('FEED IT YOUR MATS', GREEN, tFeed - 0.1, tOne - 0.2, 54, iconCheck);
    const nums = [['ONE', tOne], ['TWO', tTwo], ['THREE', tThreeR], ['FOUR', tFour]];
    nums.forEach(([s, tt], i) => floatText(s, W / 2 + (i % 2 ? 170 : -170), 700 + i * 40, t, tt - 0.05, tt + 0.7, 96, '#ffffff', (i % 2 ? 0.08 : -0.08)));
    nums.forEach(([s, tt], i) => floatText('GULP', W / 2 + 40, 980, t, tt + 0.3, tt + 0.8, 60, YEL, 0.05));
    P_('THE OLD SANDWICH', GREEN, tSandwich - 0.15, S('right3').end + 0.3, 52, iconHeart);
    P_("IT'S FULL", GREEN, tNowFull - 0.25, tBurp - 0.1, 58, iconCheck);
    floatText('BURP!', W / 2, 720, t, tBurp - 0.05, tBurp + 1.0, 160, YEL, -0.06);
    P_('IT LETS GO', GREEN, tLets - 0.1, tGently - 0.2, 56, iconCheck);
    floatText('gently...', W / 2, 1020, t, tGently - 0.1, tGently + 0.9, 70, '#ffffff', 0);
    P_('THE CLEANEST CAR IN TOWN', GREEN, tClean - 0.15, tExam - 0.15, 46, iconHeart);
    twinkles(t, tClean - 0.2, tOutro);
  }
  if (!right) speedLines(t, tSlurp + 0.25, tH1 + 0.05, 1, W / 2, H * 0.42);
}
window.dbg = { hero, NOZ, carState };
start(update, hud);
