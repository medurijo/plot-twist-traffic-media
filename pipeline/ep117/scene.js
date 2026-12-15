// Episode 112 (FORMAT 3): the high-speed train opens its doors on the platform - and everyone boards YOUR car.
// quiz: A drive off / B lock the doors / C check their tickets.
// wrong (A): full throttle -> the passengers stay hanging in the air, you shoot through the train doors, stuck crossways, 300 km/h to Paris, sideways.
// right (C): toot toot, tickets please -> oops, wrong train -> everyone climbs out in one neat line, doors close, the train leaves on time,
//            the conductor puts his cap on your roof. Outro: the next train rushes in (the wind blows the cap back), doors open, they all jump aboard -> first frame.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, makeLandscape, plane, box,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI;

// ---------------- timing ----------------
const tOpen = WT('hook1', 'open'), tEvery = WT('hook1', 'everyone'), tWhat = WT('hook2', 'What'), tQuiz = S('quiz').start, tQ1 = S('wrong1').start - 0.1;
const tFull = WT('wrong1', 'Full'), tThrot = WT('wrong1', 'throttle'), tStraight = WT('wrong2', 'Straight'), tSqueeze = WT('wrong2', 'Squeeze'), tAnd = WT('wrong2', 'And'), tStuck = WT('wrong2', 'stuck');
const tNext = WT('wrong3', 'Next'), tParis = WT('wrong3', 'Paris'), tThree = WT('wrong3', 'Three'), tSide = WT('wrong3', 'Sideways');
const tToot = WT('right2', 'Toot'), tToot2 = WT('right2', 'Toot', 1), tTick = WT('right2', 'Tickets'), tCheck = WT('right3', 'check'), tOops = WT('right3', 'Oops'), tWrongT = WT('right3', 'Wrong');
const tOut = WT('right4', 'out'), tIn = WT('right4', 'In'), tDoors = WT('right5', 'Doors'), tLeaves = WT('right5', 'leaves'), tTime = WT('right5', 'time');
const tCond = WT('right6', 'conductor'), tCap = WT('right6', 'cap'), tExam = WT('right7', 'Exam'), tOutro = S('outro').start;
const isRight = t => t > tRew0 + 0.5;
const tGo = tThrot + 0.62;            // the car finally shoots off
const tHit = tStraight + 0.72;        // nose in the doorway
const tPop = tSqueeze + 0.02;         // pops in crossways
const tDep = tNext - 0.15;            // train departs (wrong)
const tFast = tThree - 0.1;           // cut to the countryside
const tArr0 = tOutro - 0.1, tArr1 = tOutro + 1.75, tOD = tArr1 + 0.02; // next train rolls in, doors open

// ---------------- world ----------------
scene.background = new THREE.Color('#86c3f2'); scene.fog.near = 300; scene.fog.far = 1150;
const ZT = -8, HWID = 1.45;
makeLandscape({ avoid: (x, z) => (Math.abs(z - ZT) < 15) || (Math.abs(x) < 78 && z > -45 && z < 45), fieldAvoid: (x, z, w, d) => Math.abs(z - ZT) < d / 2 + 9 || (Math.abs(x) < w / 2 + 80 && Math.abs(z) < d / 2 + 48), seed: 112, trees: 1500, near: [320, -30, 700, 90] });
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const paveT = canvasTex(512, 512, (g, w, h) => { const R = rng(5); g.fillStyle = '#cfcac0'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const v = 196 + R() * 22 | 0; g.fillStyle = `rgb(${v},${v - 3},${v - 11})`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); }
  for (let i = 0; i < 9000; i++) { const v = 165 + R() * 70 | 0; g.fillStyle = `rgba(${v},${v},${v - 6},0.4)`; g.fillRect(R() * w, R() * h, 2, 2); } }, true);
plane(-72, 72, -6.35, 24, L('#ffffff', { map: paveT, ...ofs(2) }), 0.03, 4);
plane(-72, 72, -20, -13.2, L('#ffffff', { map: paveT, ...ofs(2) }), 0.03, 4);
const tactT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffd02a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0ac10'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.beginPath(); g.arc(16 + i * 32, 16 + j * 32, 9, 0, 7); g.fill(); } }, true);
plane(-72, 72, -5.75, -5.15, L('#ffffff', { map: tactT, ...ofs(4) }), 0.035, 0.6);
plane(-72, 72, -6.35, -6.2, L('#ffffff', ofs(4)), 0.035, 4);
// painted bay around the car: KISS + RIDE
const lineM = L('#ffffff', ofs(4)); for (const x of [-2.5, 2.5]) plane(x - 0.07, x + 0.07, -3.2, 4.2, lineM, 0.04, 4); plane(-2.5, 2.5, 4.13, 4.27, lineM, 0.04, 4);
const krT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#fff'; g.font = '900 170px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('KISS + RIDE', w / 2, h / 2 + 8, w - 40); });
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 1.1), new THREE.MeshLambertMaterial({ map: krT, transparent: true, ...ofs(6) })); m.rotation.x = -PI / 2; m.position.set(0, 0.045, 3.4); m.receiveShadow = true; scene.add(m); }
// tracks: ballast + sleepers + rails for two tracks
const balT = canvasTex(256, 256, (g, w, h) => { const R = rng(9); g.fillStyle = '#8f877c'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 95 + R() * 90 | 0; g.fillStyle = `rgb(${v},${v - 5},${v - 14})`; g.beginPath(); g.ellipse(R() * w, R() * h, 3 + R() * 4, 2 + R() * 3, R() * 3, 0, 7); g.fill(); } }, true);
plane(-900, 900, -13.2, -6.35, L('#ffffff', { map: balT, ...ofs(3) }), 0.032, 3);
const railM = STD('#b9bec6', { metalness: 0.9, roughness: 0.3 }); for (const z of [ZT - 0.75, ZT + 0.75, -11.7, -10.9]) { const r = box(1800, 0.12, 0.08, railM, 0, 0.1, z); r.userData.noAO = true; }
{ const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.07, 2.3), L('#a9a49a'), 1500), m4 = new THREE.Matrix4(); for (let i = 0; i < 1500; i++) { m4.makeTranslation(-450 + i * 0.8, 0.06, ZT); sl.setMatrixAt(i, m4); } sl.frustumCulled = false; sl.receiveShadow = true; scene.add(sl); }
// catenary
for (let x = -380; x <= 780; x += 42) { const px = x + 16; box(0.3, 7.4, 0.3, L('#8d949c'), px, 3.7, -13.0, true); box(0.14, 0.14, 5.4, L('#8d949c'), px, 6.4, -10.4, true); }
{ const w = box(1800, 0.035, 0.035, L('#33373d'), 0, 5.7, ZT); w.userData.noAO = true; const w2 = box(1800, 0.03, 0.03, L('#33373d'), 0, 6.3, ZT); w2.userData.noAO = true; }
// things that whoosh past in the countryside: bushes, poppies, marker posts
{ const R = rng(31), bl = [], fl = [], ml = [], m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), ic = new THREE.IcosahedronGeometry(1, 1);
  for (let x = 120; x < 760; x += 3.2) { const s = 0.5 + R() * 0.9; bl.push([x + R() * 3, s * 0.5, -15.5 - R() * 6, s * 1.4, s, s]); } for (let x = 120; x < 760; x += 0.6) fl.push([x, 0.25, (R() < 0.5 ? -14.2 - R() * 5 : -5.6 + R() * 4), 0.06, 0.06, 0.06]); for (let x = 120; x < 760; x += 11) ml.push([x, 0.5, -13.6, 0.09, 1.0, 0.09]);
  const mk = (geo, col, l, cols) => { const m = new THREE.InstancedMesh(geo, L('#ffffff'), l.length); l.forEach((b, i) => { m.setMatrixAt(i, m4.compose(V3(b[0], b[1], b[2]), q, V3(b[3], b[4], b[5]))); m.setColorAt(i, new THREE.Color(cols[i % cols.length])); }); m.castShadow = true; m.frustumCulled = false; scene.add(m); };
  mk(ic, 0, bl, ['#4f9a35', '#5eae3c', '#3f8a30']); mk(ic, 0, fl, ['#e2453c', '#ffd60a', '#ffffff', '#e2453c']); mk(new THREE.BoxGeometry(1, 1, 1), 0, ml, ['#ffffff', '#e2453c']); }
// station building (behind the tracks)
{ const brick = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#c4694a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(90,30,15,0.18)'; for (let y = 0; y < h; y += 10) { g.fillRect(0, y, w, 2); for (let x = (y / 10 % 2) * 12; x < w; x += 24) g.fillRect(x, y, 2, 10); }
    for (let i = 0; i < 12; i++) { const x = 24 + i * 84; g.fillStyle = '#f2e6d0'; g.beginPath(); g.roundRect(x - 6, 60, 60, 150, [30, 30, 0, 0]); g.fill(); g.fillStyle = '#4d7894'; g.beginPath(); g.roundRect(x, 66, 48, 138, [24, 24, 0, 0]); g.fill(); g.fillStyle = 'rgba(255,255,255,0.4)'; g.fillRect(x + 6, 90, 14, 60); g.fillStyle = '#f2e6d0'; g.fillRect(x + 22, 66, 4, 138); } g.fillStyle = '#f2e6d0'; g.fillRect(0, 0, w, 16); g.fillRect(0, 236, w, 20); });
  for (const sx of [-1, 0, 1]) { const hgt = sx ? 8 : 10.5; box(sx ? 26 : 18, hgt, 9, L('#ffffff', { map: brick }), sx * 22, hgt / 2, -26, true); const rf = box(sx ? 27 : 19, 0.5, 10, L('#5d5f6b'), sx * 22, hgt + 0.2, -26, true); }
  const ck = canvasTex(256, 256, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 122, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#1c2430'; g.stroke(); for (let i = 0; i < 12; i++) { g.save(); g.translate(128, 128); g.rotate(i * PI / 6); g.fillStyle = '#1c2430'; g.fillRect(-5, -108, 10, 24); g.restore(); } g.lineCap = 'round'; g.lineWidth = 13; g.beginPath(); g.moveTo(128, 128); g.lineTo(82, 92); g.stroke(); g.lineWidth = 9; g.beginPath(); g.moveTo(128, 128); g.lineTo(128, 40); g.stroke(); });
  const c = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ map: ck })); c.position.set(0, 8.2, -21.4); scene.add(c);
  const sgT = canvasTex(1024, 192, (g, w, h) => { g.fillStyle = '#12408f'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 118px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CENTRAL STATION', w / 2, h / 2 + 6, w - 60); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.7), new THREE.MeshBasicMaterial({ map: sgT })); sg.position.set(0, 5.4, -21.4); scene.add(sg); }
// platform furniture
for (const x of [-30, -18, 12, 26, 40]) { box(0.16, 5.2, 0.16, L('#39424e'), x, 2.6, -3.9, true); box(1.5, 0.12, 0.35, L('#39424e'), x, 5.2, -3.9, true); }
for (const x of [-9.5, 9]) { box(2.4, 0.1, 0.6, L('#b9814a'), x, 0.55, -2.5, true); box(2.4, 0.6, 0.08, L('#b9814a'), x, 1.0, -2.2, true); for (const s of [-1, 1]) box(0.1, 0.55, 0.5, L('#39424e'), x + s, 0.27, -2.5, true); }
for (const x of [-5.6, 5.8]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.45, 0.7, 20), L('#f1ece2')); p.position.set(x, 0.35, -3.6); p.castShadow = true; scene.add(p);
  for (let i = 0; i < 16; i++) { const f = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15, 1), L(i % 3 ? ['#ff5fa2', '#ffd60a', '#ff7a3d'][i % 3] : '#4fa336')); const a = i * 2.4, r = 0.12 + 0.36 * Math.sqrt(hash(i)); f.position.set(x + r * Math.cos(a), 0.78 + hash(i + 4) * 0.16, -3.6 + r * Math.sin(a)); f.castShadow = true; scene.add(f); } }
// Eiffel tower on the horizon (wrong way)
const EIF = new THREE.Group(); EIF.position.set(470, 0, -190); scene.add(EIF);
{ const im = L('#8a6a4a'); const bar = (a, b, w) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, a.distanceTo(b), w), im); m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), b.clone().sub(a).normalize()); EIF.add(m); };
  const prof = [[0, 27], [14, 20], [26, 14.5], [42, 9], [62, 5], [86, 2.6], [112, 0.8]];
  for (let i = 0; i < prof.length - 1; i++) { const [y0, r0] = prof[i], [y1, r1] = prof[i + 1]; const C = [[1, 1], [1, -1], [-1, -1], [-1, 1]]; for (let k = 0; k < 4; k++) { const [ax, az] = C[k], [bx, bz] = C[(k + 1) % 4]; const w = lerp(5, 1.4, i / 5);
      bar(V3(ax * r0, y0, az * r0), V3(ax * r1, y1, az * r1), w); if (i) { bar(V3(ax * r0, y0, az * r0), V3(bx * r1, y1, bz * r1), w * 0.36); bar(V3(bx * r0, y0, bz * r0), V3(ax * r1, y1, az * r1), w * 0.36); } } }
  for (const [y, r] of [[26, 17], [50, 9], [96, 3]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(r * 2, 3, r * 2), im); m.position.y = y; EIF.add(m); }
  const arch = new THREE.Mesh(new THREE.TorusGeometry(17, 1.2, 8, 30, PI), im); arch.position.set(0, 4, 22); EIF.add(arch); const a2 = arch.clone(); a2.position.set(-22, 4, 0); a2.rotation.y = PI / 2; EIF.add(a2);
  EIF.scale.setScalar(1.15); }

// ---------------- the train ----------------
const TR = new THREE.Group(); TR.position.z = ZT; scene.add(TR);
const CL = 26, Y0 = 0.14, YW = 2.95, YR = 3.85, DW = 1.38, DH = 2.5, TEAL = '#0aa5a0';
const FACES = ['#f1c7a0', '#e3ab80', '#8d5a3a', '#f6d6b8', '#c98e62'], HAIR = ['#3a2a1c', '#d9b45a', '#7d7f86', '#1c1c22', '#b5512a'], SHIRT = ['#e2453c', '#2f7bff', '#ffd60a', '#8e4ec6', '#2fb36a', '#ff8a3d'];
function wallTex(wave, frame) { return canvasTex(3072, 340, (g, w, h) => { const X = x => (x + CL / 2) / CL * w, Y = y => h - (y - Y0) / (YW - Y0) * h;
  g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, w, h); g.fillStyle = TEAL; g.fillRect(0, Y(1.0), w, Y(0.72) - Y(1.0)); g.fillStyle = '#c8ced6'; g.fillRect(0, Y(0.4), w, 3);
  g.fillStyle = '#1d2733'; g.beginPath(); g.roundRect(X(-12.8), Y(2.35), X(-1.75) - X(-12.8), Y(1.28) - Y(2.35), 26); g.roundRect(X(1.75), Y(2.35), X(12.8) - X(1.75), Y(1.28) - Y(2.35), 26); g.fill();
  let k = 0; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const cx = s * (2.9 + i * 1.78); const x0 = X(cx - 0.76), x1 = X(cx + 0.76), y0 = Y(2.25), y1 = Y(1.38); g.save(); g.beginPath(); g.roundRect(x0, y0, x1 - x0, y1 - y0, 16); g.clip();
    const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#9fd0ea'); gr.addColorStop(1, wave ? '#ffe9b8' : '#5b7f98'); g.fillStyle = gr; g.fillRect(x0, y0, x1 - x0, y1 - y0);
    if (wave) for (const o of [-0.36, 0.36]) { const px = X(cx + o), py = y1 - 44, c = k++; g.fillStyle = SHIRT[c % 6]; g.beginPath(); g.ellipse(px, y1 + 8, 34, 34, 0, 0, 7); g.fill(); g.strokeStyle = FACES[c % 5]; g.lineWidth = 11; g.lineCap = 'round'; const sw = (frame ? 1 : -1) * (c % 2 ? 1 : -1) * 10; g.beginPath(); g.moveTo(px + 24, y1 - 8); g.lineTo(px + 34 + sw, py - 34); g.stroke();
      g.fillStyle = FACES[c % 5]; g.beginPath(); g.arc(px, py, 23, 0, 7); g.fill(); g.fillStyle = HAIR[c % 5]; g.beginPath(); g.arc(px, py - 5, 24, PI, 0); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(px - 8, py + 2, 3.6, 0, 7); g.arc(px + 8, py + 2, 3.6, 0, 7); g.fill(); g.strokeStyle = '#7a2b22'; g.lineWidth = 3.5; g.beginPath(); g.arc(px, py + 6, 9, 0.2, PI - 0.2); g.stroke(); }
    else { g.fillStyle = 'rgba(20,50,90,0.55)'; for (const o of [-0.4, 0.35]) { g.beginPath(); g.roundRect(X(cx + o) - 20, y1 - 52, 40, 70, 12); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.moveTo(x0 + 20, y1); g.lineTo(x0 + 70, y0); g.lineTo(x0 + 100, y0); g.lineTo(x0 + 50, y1); g.fill(); }
    g.restore(); }
  g.strokeStyle = '#2a3442'; g.lineWidth = 12; g.strokeRect(X(-DW) - 6, Y(DH + 0.0) - 6, X(DW) - X(-DW) + 12, h); }); }
const TX0 = wallTex(false, 0), TXW = [wallTex(true, 0), wallTex(true, 1)];
const trainM = o => new THREE.MeshStandardMaterial(Object.assign({ color: '#ffffff', roughness: 0.28, metalness: 0.15, envMapIntensity: 0.9, side: THREE.DoubleSide }, o));
const wallMain = trainM({ map: TX0 }), wallOther = trainM({ map: TX0 }), roofM = trainM({ color: '#e4e8ee' }), darkM = L('#20262e');
const wallShape = new THREE.Shape([[-CL / 2, Y0], [-DW, Y0], [-DW, DH], [DW, DH], [DW, Y0], [CL / 2, Y0], [CL / 2, YW], [-CL / 2, YW]].map(p => new THREE.Vector2(...p)));
const wallGeo = new THREE.ShapeGeometry(wallShape); { const uv = wallGeo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + CL / 2) / CL, (uv.getY(i) - Y0) / (YW - Y0)); }
const ring = []; { ring.push([HWID, Y0]); for (let i = 1; i <= 6; i++) ring.push([HWID, lerp(Y0, YW, i / 6)]); for (let i = 1; i < 16; i++) { const a = i / 16 * PI; ring.push([HWID * Math.cos(a), YW + (YR - YW) * Math.pow(Math.sin(a), 0.75)]); } for (let i = 6; i >= 0; i--) ring.push([-HWID, lerp(Y0, YW, i / 6)]); }
function loft(len, fn, r0, r1, n) { const P = [], U = [], I = []; const pts = ring.slice(r0, r1 + 1), m = pts.length; let cum = [0]; for (let j = 1; j < m; j++) cum.push(cum[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]));
  for (let i = 0; i <= n; i++) { const u = i / n, [kz, ky] = fn(u); for (let j = 0; j < m; j++) { P.push(u * len, Y0 + (pts[j][1] - Y0) * ky, pts[j][0] * kz); U.push(u, cum[j] / cum[m - 1]); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; I.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; }
const roofGeo = loft(CL, () => [1, 1], 6, 22, 1); roofGeo.translate(-CL / 2, 0, 0);
const NL = 13.5, noseFn = u => [Math.sqrt(Math.max(0, 1 - Math.pow(u, 2.6) * 0.97)), 1 - 0.8 * Math.pow(u, 1.75)];
const noseT = canvasTex(1024, 1024, (g, w, h) => { const Vv = v => (1 - v) * h; g.fillStyle = '#f7f8fa'; g.fillRect(0, 0, w, h); g.fillStyle = TEAL; for (const [a, b] of [[0.061, 0.091], [0.909, 0.939]]) g.fillRect(0, Vv(b), w, (b - a) * h);
  g.fillStyle = '#1d2733'; for (const s of [0, 1]) { const v0 = s ? 0.766 : 0.12, v1 = s ? 0.88 : 0.234; g.beginPath(); g.roundRect(-30, Vv(v1), w * 0.26, (v1 - v0) * h, 30); g.fill(); }
  g.beginPath(); g.moveTo(w * 0.36, Vv(0.5 + 0.11)); g.lineTo(w * 0.62, Vv(0.5 + 0.15)); g.quadraticCurveTo(w * 0.7, Vv(0.5), w * 0.62, Vv(0.5 - 0.15)); g.lineTo(w * 0.36, Vv(0.5 - 0.11)); g.fill();
  g.fillStyle = '#fff8d8'; g.fillRect(w * 0.9, Vv(0.3), w * 0.05, h * 0.07); g.fillRect(w * 0.9, Vv(0.77), w * 0.05, h * 0.07); });
const noseGeo = loft(NL, noseFn, 0, ring.length - 1, 30); const noseMat = trainM({ map: noseT });
const tm = (geo, mat, x, y, z, p) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
const doorT = canvasTex(256, 460, (g, w, h) => { const Y = y => h - (y - Y0) / (DH - Y0) * h; g.fillStyle = '#e9edf2'; g.fillRect(0, 0, w, h); g.fillStyle = TEAL; g.fillRect(0, Y(1.0), w, Y(0.72) - Y(1.0)); g.fillStyle = '#1d2733'; g.beginPath(); g.roundRect(44, Y(2.28), w - 88, Y(1.2) - Y(2.28), 30); g.fill(); g.fillStyle = '#8fc4e0'; g.beginPath(); g.roundRect(56, Y(2.28) + 12, w - 112, Y(1.2) - Y(2.28) - 24, 22); g.fill(); g.strokeStyle = '#2a3442'; g.lineWidth = 8; g.strokeRect(2, 2, w - 4, h - 4); });
const doorM = trainM({ map: doorT }), doorGeo = new THREE.BoxGeometry(DW, DH - Y0, 0.07);
const ledT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#0b0d10'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffa51f'; g.font = '900 92px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EXPRESS → PARIS', w / 2, h / 2 + 6, w - 50); });
const bellGeo = loft(0.6, () => [0.95, 0.975], 0, ring.length - 1, 1), bellM = L('#20262e', { side: THREE.DoubleSide });
const DOORS = []; // main carriage doors {near:[l,r], far:[l,r]}
for (let k = -1; k <= 1; k++) { const g = new THREE.Group(); g.position.x = k * (CL + 0.5); TR.add(g); const main = k === 0;
  tm(wallGeo, main ? wallMain : wallOther, 0, 0, HWID, g); const b = tm(wallGeo, wallOther, 0, 0, -HWID, g); tm(roofGeo, roofM, 0, 0, 0, g);
  tm(new THREE.BoxGeometry(CL, 0.12, 2.8), darkM, 0, 0.09, 0, g); if (k < 1) tm(bellGeo, bellM, CL / 2 - 0.05, 0, 0, g);
  for (const bx of [-9, 9]) for (const sz of [-1, 1]) tm(new THREE.BoxGeometry(3.2, 0.24, 0.06), darkM, bx, 0.24, sz * (HWID + 0.02), g);
  const set = { near: [], far: [] }; for (const [nm, z] of [['near', HWID + 0.05], ['far', -HWID - 0.05]]) for (const s of [-1, 1]) set[nm].push(tm(doorGeo, doorM, s * DW / 2, (DH + Y0) / 2, z, g));
  const led = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 0.34), new THREE.MeshBasicMaterial({ map: ledT, toneMapped: false })); led.position.set(0, DH + 0.24, HWID + 0.03); g.add(led);
  if (main) DOORS.push(set); }
for (const s of [-1, 1]) { const n = tm(noseGeo, noseMat, s * (1.5 * CL + 0.5), 0, 0, TR); if (s < 0) n.rotation.y = PI; }
// vestibule
const vestM = L('#fff3dc', { emissive: '#ffdfa8', emissiveIntensity: 0.45, side: THREE.DoubleSide });
for (const s of [-1, 1]) tm(new THREE.BoxGeometry(0.06, 2.7, 2.8), vestM, s * 2.6, 1.5, 0, TR);
tm(new THREE.BoxGeometry(5.2, 0.05, 2.8), vestM, 0, 2.86, 0, TR); tm(new THREE.BoxGeometry(5.2, 0.04, 2.8), L('#3d6f8f'), 0, 0.17, 0, TR);
{ const lp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.04, 0.5), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false })); lp.position.set(0, 2.82, 0); TR.add(lp); for (const x of [-1.7, 1.7]) tm(new THREE.CylinderGeometry(0.035, 0.035, 2.7, 10), STD('#ffd60a'), x, 1.5, 0.6, TR); }
const vLight = new THREE.PointLight('#ffe2b0', 26, 9, 1.6); vLight.position.set(0, 2.4, 0.4); TR.add(vLight);

// ---------------- people ----------------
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
const hawT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ff6b4a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 22; i++) { const x = hash(i) * w, y = hash(i + 50) * h; g.fillStyle = ['#ffd60a', '#ffffff', '#2fb36a'][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.ellipse(x + Math.cos(k * 1.257) * 12, y + Math.sin(k * 1.257) * 12, 9, 6, k * 1.257, 0, 7); g.fill(); } } });
const P = [
  { skin: SKIN[0], shirt: '#47536b', pants: '#39435a', tie: '#e11d2e', hair: '#3a2a1c', bag: '#6b4226', bagS: [0.12, 0.34, 0.5] },                 // businessman
  { skin: SKIN[1], shirt: '#9b59c9', pants: '#6d3f90', hair: '#e7e7ec', brow: '#9a9aa2', hairStyle: 'bun', glasses: true, bag: '#d94f7a', bagS: [0.14, 0.26, 0.34], s: 0.93 }, // grandma
  { skin: SKIN[4], shirt: '#ffffff', map: hawT, pants: '#e8dcc0', hair: '#b5512a', sunhat: true, camera: true, fat: 1.15 },                  // tourist
  { skin: SKIN[5], shirt: '#2fb36a', pants: '#2c4f9a', hair: '#1c1c22', beanie: '#ff4fa3', pack: '#2f7bff', s: 0.72 },                                       // kid
  { skin: SKIN[3], shirt: '#ff8a3d', pants: '#333', hair: '#1c1c22' },
  { skin: SKIN[1], shirt: '#2f7bff', pants: '#333', hair: '#d9b45a', hairStyle: 'long' },
  { skin: SKIN[2], shirt: '#e2453c', pants: '#333', hair: '#7d4a22', tache: true },
  { skin: SKIN[0], shirt: '#ffffff', pants: '#333a46', chef: true, hair: '#3a2a1c', tache: true, fat: 1.2 },                                    // chef
  { skin: SKIN[1], shirt: '#1fa7b8', pants: '#24465a', hair: '#b5512a', hairStyle: 'long', plant: true },                                    // plant lady
  { skin: SKIN[3], shirt: '#e8b321', pants: '#4a3a2a', hair: '#1c1c22', bag: '#2f7bff', bagS: [0.24, 0.6, 0.44], s: 1.03 },
  { skin: SKIN[2], shirt: '#d6457f', pants: '#46324f', hair: '#1c1c22', hairStyle: 'bun', bag: '#2fb36a', bagS: [0.24, 0.55, 0.42] },
  { skin: SKIN[4], shirt: '#5a7d3a', pants: '#6b5a3c', hair: '#7d7f86', tache: true, pack: '#e2453c', s: 1.02 },
].map((o, i) => makePerson(Object.assign({ seed: i * 7 + 3 }, o)));
{ const c = new THREE.Group(); P[3].g.add(c); P[3].crate = c; const bx = (w, h, d, col, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), STD(col, { roughness: 0.5 })); m.position.y = y; m.castShadow = true; c.add(m); for (const q of [-0.28, 0.28]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.06, h + 0.015, d + 0.015), STD('#e9d9b0')); st.position.set(q * w, y, 0); c.add(st); } }; bx(1.05, 0.34, 0.62, '#b5512a', -0.53); bx(0.85, 0.3, 0.56, '#2f7bff', -0.2); }
// the conductor
const CON = makePerson({ skin: SKIN[0], shirt: '#1e2f5c', pants: '#1e2f5c', buttons: true, hair: '#9a9aa2', brow: '#8a8a92', tache: true, hairStyle: 'bald', fat: 1.1, seed: 99, s: 1.05 });
const CAP = new THREE.Group(); scene.add(CAP); { const r = STD('#d81e2c', { roughness: 0.5 }), gd = STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }); const ad = (geo, m, x, y, z) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; CAP.add(q); return q; };
  ad(new THREE.CylinderGeometry(0.34, 0.34, 0.15, 30), r, 0, 0.075, 0); const top = ad(new THREE.CylinderGeometry(0.44, 0.35, 0.13, 30), r, 0, 0.2, 0.02); top.rotation.x = -0.08; ad(new THREE.CylinderGeometry(0.348, 0.348, 0.05, 30), gd, 0, 0.06, 0); const v = ad(new THREE.CylinderGeometry(0.34, 0.36, 0.03, 24, 1, false, -PI / 2, PI), blackM, 0, 0.0, 0.1); v.rotation.x = 0.25; v.scale.z = 1.15; ad(new THREE.SphereGeometry(0.06, 12, 10), gd, 0, 0.19, 0.4); }

// ---------------- hero ----------------
const hero = makeCar('#ffc400'); const HB = hero.userData.bodyG;
// the driver's arm with the ticket punch (out of the front right window)
const ARM = new THREE.Group(); ARM.position.set(0.86, 1.18, -0.42); HB.add(ARM); let PUN;
{ const sl = new THREE.Mesh(new THREE.CapsuleGeometry(0.085, 0.62, 6, 12), STD('#1e2f5c')); sl.position.y = 0.36; ARM.add(sl); const cf = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.07, 16), STD('#ffcf3a', { metalness: 0.7, roughness: 0.3 })); cf.position.y = 0.68; ARM.add(cf); const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 12), whiteM); h.position.y = 0.8; ARM.add(h);
  PUN = [1, -1].map(s => { const p = new THREE.Group(); p.position.set(0, 0.98, 0); ARM.add(p); const m = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.42, 0.06), STD('#c9ced6', { metalness: 0.9, roughness: 0.25 })); m.position.set(s * 0.06, 0.08, 0); m.rotation.z = -s * 0.2; p.add(m); const j = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.13, 0.12), STD('#c9ced6', { metalness: 0.9, roughness: 0.25 })); j.position.set(s * 0.1, 0.32, 0); p.add(j); p.userData.s = s; return p; }); ARM.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- slots (car local) ----------------
// type: sit / stand / win (head out of a window); yaw 0 = facing +z (towards the first camera)
const SLOT = [
  { p: [-0.38, 1.6, 0.3], ty: 'sit', yaw: 0.15 }, { p: [-0.42, 1.0, 1.72], ty: 'sit', yaw: 0.1 }, { p: [0.4, 1.6, 0.3], ty: 'sit', yaw: 0.3 }, { p: [0.02, 2.12, -0.28], ty: 'stand', yaw: 0.35 },
  { p: [1.42, 1.5, 0.3], ty: 'win', yaw: 0.12 }, { p: [-1.42, 1.5, 0.42], ty: 'win', yaw: -0.1 }, { p: [-1.42, 1.55, -0.42], ty: 'win', yaw: -0.15 }, { p: [0.45, 1.0, 1.72], ty: 'sit', yaw: 0.25 },
  { p: [-0.45, 0.97, -1.55], ty: 'stand', yaw: 0.2 }, { p: [0.5, 0.97, -1.5], ty: 'stand', yaw: 0.3 }, { p: [1.75, 0, -2.1], ty: 'ground', yaw: 0.2 }, { p: [-1.75, 0, -1.1], ty: 'ground', yaw: 0.6 },
];
const BOARD_T = [0, 0, 0, 0, 0, 0, 0, 0, tEvery + 0.1, WT('hook1', 'boards') + 0.35, tWhat + 0.1, tWhat + 0.9]; // loop time at which walkers 8-11 are aboard
const poly = pts => { const c = [0]; for (let i = 1; i < pts.length; i++) c.push(c[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, c, len: c[c.length - 1] }; };
function polyAt(p, s) { s = clamp(s, 0, p.len); let i = 1; while (i < p.c.length - 1 && p.c[i] < s) i++; const u = (s - p.c[i - 1]) / Math.max(1e-6, p.c[i] - p.c[i - 1]), a = p.pts[i - 1], b = p.pts[i]; return { x: lerp(a[0], b[0], u), z: lerp(a[1], b[1], u), yaw: Math.atan2(b[0] - a[0], b[1] - a[1]) }; }
const VW = 2.5; // boarding walk speed
const BPATH = { 8: poly([[-0.5, -7.9], [-0.5, -5.4], [-0.5, -3.3]]), 9: poly([[0.5, -7.9], [0.5, -5.6], [0.6, -3.2]]), 10: poly([[0.2, -8.2], [0.4, -5.6], [1.6, -3.6], [1.75, -2.1]]), 11: poly([[-0.3, -8.4], [-0.4, -5.8], [-1.8, -3.2], [-1.75, -1.1]]) };
// leaving (right way): merge into one line at (0,-3.5)
const EXO = [10, 9, 8, 3, 2, 0, 4, 7, 1, 5, 6, 11], VX = 6.2, M0 = tOut + 0.28, DM = 0.128;
const EX = {}; EXO.forEach((id, k) => { const s = SLOT[id]; const left = id === 5 || id === 6 || id === 11; let g0;
  if (s.ty === 'ground') g0 = [s.p[0], s.p[2]]; else if (id === 8) g0 = [1.5, -2.6]; else if (id === 7 || id === 1) g0 = [1.0, 2.9]; else g0 = [left ? -1.8 : 1.9, clamp(s.p[2], -1.4, 2.4)];
  const MP = [2.1, -1.7]; const pts = [g0]; if (left) pts.push([-1.8, 2.9], [1.6, 2.9], [2.1, 2.2]); else if (id === 7 || id === 1) pts.push([2.1, 2.2]); pts.push(MP);
  const A_ = poly(pts), B_ = poly([MP, [1.9, -3.4], [0.4, -5.4], [0, -7.2], [(k % 2 ? 1 : -1) * 2.0, -8.2]]); const tm_ = M0 + k * DM, hop = s.ty === 'ground' ? 0.01 : 0.3; EX[id] = { A: A_, B: B_, tm: tm_, t0: tm_ - A_.len / VX - hop, hop, g0 }; });

// ---------------- car + train state ----------------
const ZIN = ZT + 0.03;
function carZ(t, right) { if (right || t < tGo) return 0; if (t < tHit) return lerp(0, -5.9, easeIn((t - tGo) / (tHit - tGo))); if (t < tPop) return -5.9 - 0.12 * (t - tHit) / (tPop - tHit) + 0.02 * Math.sin(t * 70); const u = clamp((t - tPop) / 0.16); return lerp(-6.02, ZIN, easeOut(u)); }
function trainX(t, right) {
  if (t >= tOutro - 0.12) { const u = clamp((t - tArr0) / (tArr1 - tArr0)); return -150 * Math.pow(1 - u, 2.3); }
  if (right) { const a = Math.max(0, t - (tLeaves - 0.25)); return Math.min(400, 26 * a * a + 4 * a); }
  if (t < tDep) return 0; if (t < tFast) { const a = t - tDep; return 7 * a * a * a + 4 * a * a; } return 190 + 82 * (t - tFast);
}
function doorOpen(t, right) {
  if (t >= tOutro - 0.12) return ease(ramp(t, tOD - 0.1, tOD + 0.3));
  if (right) return 1 - ramp(t, tDoors + 0.02, tDoors + 0.5);
  if (t < tAnd - 0.1) return 1; const stop = 0.70; const a = t - (tAnd - 0.1); if (a < 0.22) return lerp(1, stop, a / 0.22); if (a < 0.9) return stop + 0.14 * Math.abs(Math.sin((a - 0.22) / 0.34 * PI)) * (1 - (a - 0.22) / 0.9); return stop;
}
// outro: they jump aboard like popcorn
const JT = i => tOD + 0.22 + [0.0, 0.75, 0.15, 0.3, 0.45, 0.6, 0.9, 1.0][i], JD = 0.6;
function loadAt(t, right) { let n = 0; if (t >= tOutro - 0.12) { for (let i = 0; i < 8; i++) n += ramp(t, JT(i) + JD - 0.02, JT(i) + JD + 0.12); return n; }
  if (right) { for (const id of EXO) if (SLOT[id].ty !== 'ground') n += 1 - ramp(t, EX[id].t0, EX[id].t0 + 0.15); return n; }
  if (t > tGo) return 10 * (1 - ramp(t, tGo, tGo + 0.15)); n = 8 + ramp(t, BOARD_T[8] - 0.02, BOARD_T[8] + 0.12) + ramp(t, BOARD_T[9] - 0.02, BOARD_T[9] + 0.12); return n; }
function bounce(t, right) { let b = 0; const hit = (t0, a) => { const u = t - t0; if (u > 0 && u < 0.7) b += a * Math.exp(-u * 6) * Math.cos(u * 22); }; if (t >= tOutro) for (let i = 0; i < 8; i++) hit(JT(i) + JD, -0.07); else if (!right) { hit(BOARD_T[8], -0.08); hit(BOARD_T[9], -0.08); } else hit(tToot, 0.04); return b; }

// ---------------- pose people ----------------
const _v = V3(0, 0, 0), _q = new THREE.Quaternion(), _e = new THREE.Euler();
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
const carW = (x, y, z) => V3(x, y, z).applyMatrix4(HB.matrixWorld);
let gt = 0;
function slotPose(i, t, extra = {}) { const s = SLOT[i], u = P[i]; const ph = t * 2 * PI / TOTAL; const o = Object.assign({ yaw: s.yaw + 0.12 * Math.sin(ph * (14 + i % 3) + i * 2) }, extra);
  if (s.ty === 'ground') o.pos = V3(...s.p).setY(0.03); else { o.pos = carW(...s.p); if (s.ty === 'win') { const sg = s.p[0] > 0 ? 1 : -1, th = 0.95; o.win = sg; o.roll = -sg * th; o.lean = sg * th; const hy = 1.5 * u.s, cy = Math.cos(o.yaw), sy = Math.sin(o.yaw); o.pos.x -= sg * Math.sin(th) * hy * cy; o.pos.z += sg * Math.sin(th) * hy * sy; o.pos.y -= Math.cos(th) * hy; const ar_ = extra.armR; const wv2 = Math.sin(ph * (37 + i) + i) * 0.35; const up = ar_ ? [2.35, 0.35] : [2.2 + wv2, 0.2]; if (sg > 0) { o.armL = up; o.armR = [0.5, 0.2]; } else { o.armR = up; o.armL = [0.5, 0.2]; } } if (s.ty === 'sit') o.sit = 1; }
  if (!o.armR) { const wv = Math.sin(ph * (40 + (i * 7) % 11) + i); if (i === 3 || i === 2) o.armR = [2.5 + 0.35 * wv, 0.1]; else if (i === 6) { o.armR = [1.9 + 0.4 * wv, 0.2]; o.winArm = true; } else if (i === 9) o.armR = [2.4 + 0.3 * wv, 0.2]; else if (s.ty === 'sit') o.armR = [0.3, 0.6]; }
  if (!o.armL) { if (i === 3) o.armL = [2.5 - 0.3 * Math.sin(ph * 43), 0.1]; else if (s.ty === 'sit') o.armL = [0.35, 0.5]; } o.headRoll = 0.1 * Math.sin(ph * (9 + i % 4) + i) + (o.lean || 0) * 0.8; if (i === 3) o.crate = true; return o; }
// loop time lt (0 = first frame, negative = end of the outro)
function boardPose(i, lt) { const p = BPATH[i], TA = BOARD_T[i], hop = SLOT[i].ty === 'ground' ? 0.01 : 0.42; if (lt >= TA) return slotPose(i, lt < 0 ? lt + TOTAL : lt);
  if (lt > TA - hop) { const u = (lt - TA + hop) / hop, e = polyAt(p, p.len), b = slotPose(i, lt < 0 ? lt + TOTAL : lt); b.pos.lerpVectors(V3(e.x, 0.03, e.z), b.pos, u); b.pos.y += 1.1 * 4 * u * (1 - u) * 0.6; b.armL = b.armR = [2.2, 0]; return b; }
  const s = p.len - VW * (TA - hop - lt), q = polyAt(p, s); return { pos: V3(q.x, s < 1.4 ? 0.2 : 0.03, q.z), yaw: s <= 0 ? 0 : q.yaw + (Math.abs(q.yaw) > 2 ? 0 : 0), walk: s > 0 ? s * 5.2 : null, armR: i === 9 ? [2.5 + 0.3 * Math.sin(lt * 9), 0] : null }; }
function people(t, right) {
  gt = t;
  for (let i = 0; i < 12; i++) { const u = P[i]; let o;
    if (t >= tOutro - 0.12) { const lt = t - TOTAL;
      if (i >= 8) { o = boardPose(i, lt); o.vis = t > tOD - 0.1; }
      else { const a = (t - JT(i)) / JD; o = slotPose(i, t); if (a < 0) { o.vis = t > tOD - 0.1 && a > -0.9; o.pos = V3(-0.75 + (i % 4) * 0.5, 0.2, -7.4 - (i > 3 ? 0.7 : 0)); o.sit = 0; o.win = false; o.roll = 0; o.headRoll = 0; o.crate = false; o.squash = 1 - 0.2 * ramp(a, -0.5, 0); } else if (a < 1) { const st = V3(-0.75 + (i % 4) * 0.5, 0.2, -7.4 - (i > 3 ? 0.7 : 0)); const e = o.pos.clone(); o.pos.lerpVectors(st, e, a); o.pos.y += (i < 4 ? 1.9 : 2.3) * 4 * a * (1 - a) * (1 - 0.25 * a); o.crate = false; if (o.win) { o.win = a > 0.8 ? o.win : false; o.roll *= a * a; o.headRoll = 0; } o.sit = o.sit ? ramp(a, 0.5, 1) : 0; o.armL = o.armR = [2.4 + 0.3 * Math.sin(t * 20), 0]; o.tilt = 0.25 * Math.sin(a * PI); if (o.pos.z < -6.2) o.pos.y = Math.min(o.pos.y, 0.75); }
        else if (a < 1.6) o.squash = 1 - 0.22 * Math.sin((a - 1) / 0.6 * PI); } }
    else if (right) { const x = EX[i];
      if (t < x.t0) { const raise = ramp(t, S('right3').start - 0.15 + i * 0.03, tCheck + i * 0.03), shock = t > tOops - 0.08; const extra = {}; if (raise > 0) { const down = ramp(t, tWrongT + 0.5, tWrongT + 0.9) * 0.2; extra.armR = [lerp(0.3, 2.25 - down, raise), 0.45]; extra.ticket = raise > 0.3; extra.winArm = true; extra.look = shock ? -0.15 : 0.25; extra.nod = shock ? 0 : -0.3; }
        if (shock) { extra.mood = 'shock'; extra.squash = 1 + 0.14 * Math.sin(clamp((t - tOops + 0.08) / 0.3) * PI); } if (t > tTick - 0.1 && t < S('right3').start) extra.mood = 'shock'; o = slotPose(i, t, extra); if (shock) o.headRoll = (o.lean || 0) * 0.8; }
      else if (t < x.t0 + x.hop) { const a = (t - x.t0) / x.hop; o = slotPose(i, t); if (o.win) { o.win = false; o.roll *= 1 - a; o.headRoll = 0; } o.crate = false; o.pos.lerp(V3(x.g0[0], 0.03, x.g0[1]), a); o.pos.y += 0.5 * 4 * a * (1 - a); o.sit = (o.sit || 0) * (1 - a); o.armL = o.armR = [1.3, 0]; }
      else { let q; if (t < x.tm) q = polyAt(x.A, x.A.len - VX * (x.tm - t)); else q = polyAt(x.B, VX * (t - x.tm)); const done = t > x.tm && VX * (t - x.tm) > x.B.len; o = { pos: V3(q.x, q.z < -6.4 ? 0.2 : 0.03, q.z), yaw: q.yaw, walk: t * 17 + i, vis: !done, mood: 'happy' }; } }
    else if (t > tGo) { // the car is gone: hang in the air, then plop
      const b = SLOT[i]; const tH = t - tGo, hang = 0.62 + (i % 4) * 0.05; const sx = b.p[0] >= 0 ? 1 : -1; const X = [-1.0, -0.9, 1.05, 0.05, 2.2, -2.2, 2.3, 0.8, -0.9, 1.0, 2.9, -2.6][i], Z = [0.6, 2.2, 0.4, -0.5, 1.4, 0.9, -0.5, 2.4, -1.9, -1.7, 1.2, -1.3][i];
      if (b.ty === 'ground') o = { pos: V3(lerp(b.p[0], X, ramp(tH, 0, 0.3)), 0.03, lerp(b.p[2], Z, ramp(tH, 0, 0.4))), yaw: lerp(b.yaw, PI, ramp(tH, 0.9, 1.3)), mood: 'shock', armL: [1.4, 0.3], armR: [1.4, 0.3], walk: tH < 0.4 ? tH * 14 : null };
      else { const y0 = b.p[1] - 0.1 - (b.ty === 'win' ? 0.9 : 0); const up = y0 + 0.35 * easeOut(tH / 0.25); let y = up, plop = 0; if (tH > hang) { y = up - 9 * (tH - hang) ** 2; if (y < 0.07) { y = 0.07; plop = Math.sqrt(Math.max(0, up - 0.07) / 9) + hang; } }
        const a = plop ? clamp((tH - plop) / 0.35) : 0; o = { pos: V3(lerp(b.p[0], X, ramp(tH, 0, hang + 0.2)), y, lerp(b.p[2], Z, ramp(tH, 0, hang + 0.2))), yaw: lerp(b.yaw, PI + 0.3 * sx, ramp(tH, 1.6, 2.1)), sit: lerp(b.ty === 'sit' ? 1 : 0.3, 1, ramp(tH, 0.1, hang)), mood: 'shock', armL: [plop ? 0.5 : 2.2 + 0.4 * Math.sin(t * 30 + i), 0.2], armR: [plop ? 0.5 : 2.2 - 0.4 * Math.sin(t * 30 + i), 0.2], kick: plop ? 0 : 0.35 * Math.sin(t * 34 + i), squash: plop ? 1 - 0.3 * Math.sin(a * PI) : 1 }; }
      if (t > tDep + 0.1) { o.mood = 'happy'; o.armR = [2.5 + 0.4 * Math.sin(t * 13 + i), 0]; o.yaw = PI - 0.35 + 0.2 * Math.sin(i); } if (t > tFast) o.vis = false; }
    else if (i >= 8) o = boardPose(i, t);
    else { o = slotPose(i, t); if (t > tFull - 0.1) { o.mood = 'shock'; o.armL = [1.9, 0.2]; o.armR = [1.9 + 0.2 * Math.sin(t * 25 + i), 0.2]; if (o.win) { o.armL = o.armR = [2.2, 0.2]; } o.headRoll = 0.12 * Math.sin(t * 31 + i) + (o.lean || 0) * 0.8; } }
    if (!right && t > tFull - 0.1 && t <= tGo && i >= 8) { o.mood = 'shock'; }
    pose(u, o); }
  // conductor + cap
  const home = V3(2.75, 0.03, -5.0), giv = V3(1.62, 0.03, -1.15); let c = { pos: home.clone(), yaw: 0.1 }; const onCar = () => carW(0, 1.6, 0.05);
  let capOn = 1; // 1 head, 0 car
  if (t >= tOutro - 0.12) { const u = ramp(t, tOutro + 0.15, tOutro + 0.7); c.armR = [2.4, 0.2]; if (t > tOutro + 0.95) c.armR = null; capOn = ramp(t, tOutro + 0.25, tOutro + 0.95); c.look = -0.3 * u; if (t > tOD && t < TOTAL - 0.5) c.mood = 'shock'; if (t > TOTAL - 0.7) { c.mood = 'shock'; } c.armL = [0.5 + 1.1 * ramp(t, TOTAL - 0.6, TOTAL - 0.2), 0.3]; if (t > TOTAL - 0.6) c.armR = [0.5 + 1.1 * ramp(t, TOTAL - 0.6, TOTAL - 0.2), 0.3]; }
  else if (right) { const tw0 = tCond - 0.75, tw1 = tCond + 0.35; if (t < tDoors - 0.3) { c.mood = 'happy'; c.armR = t > tOut ? [1.9 + 0.2 * Math.sin(t * 7), 0.4] : null; c.look = 0.2; } else if (t < tw0) { c.armR = [2.5, 0.3]; c.yaw = -2.4; c.armL = [2.5, 0.3]; c.armR = null; }
    else { const p = poly([[home.x, home.z], [2.5, -2.6], [giv.x, giv.z]]); const s = p.len * ramp(t, tw0, tw1), q = polyAt(p, s); c.pos.set(q.x, 0.03, q.z); const at = ramp(t, tw1 - 0.1, tw1 + 0.2); c.yaw = q.yaw + wrap(0.1 - q.yaw) * at; c.walk = t < tw1 ? s * 5.5 : null; const gv = ramp(t, tCap - 0.75, tCap - 0.45); capOn = 1 - ramp(t, tCap - 0.45, tCap - 0.02); c.armR = [lerp(0.2, 2.6, gv) - 1.2 * ramp(t, tCap, tCap + 0.3), 0.4]; if (t > tCap + 0.35) { c.armR = [2.35, 0.75]; } } }
  else { c.mood = 'shock'; c.armL = [1.6, 0.3]; c.armR = [1.6 + 0.2 * Math.sin(t * 8), 0.3]; if (t > tGo + 0.3) { c.yaw = -1.9; } if (t > tFast) c.vis = false; }
  pose(CON, c); CON.g.updateMatrixWorld(true); const hp = CON.head.localToWorld(V3(0, 0.2, 0)); const hq = CON.head.getWorldQuaternion(new THREE.Quaternion());
  const ck = onCar(), cq = new THREE.Quaternion().setFromEuler(_e.set(-0.05, 0.35, 0.1)); CAP.visible = c.vis !== false;
  const k = capOn; CAP.position.lerpVectors(ck, hp, k); CAP.position.y += 1.5 * 4 * k * (1 - k) * 0.55; CAP.quaternion.copy(cq).slerp(hq, k); if (k > 0.01 && k < 0.99) { CAP.rotateY(k * PI * 4); } CAP.scale.setScalar(lerp(1.75, 1.05, k)); const ld = right ? clamp((t - tCap) / 0.35) : 0; if (ld > 0 && ld < 1) CAP.scale.y *= 1 - 0.3 * Math.sin(ld * PI);
}

const BURSTS = makeBursts([
  ...[-0.9, 0.9].flatMap(x => [0, 0.35, 0.7].map(d => ({ p: [x, 0.25, 1.7], t0: tFull + 0.15 + d, n: 8, col: '#e2ded6', size: 1.0, spread: 1.0, up: 0.7, life: 1.0, op: 0.5 }))),
  { p: [0, 0.3, 0.6], t0: tGo + 0.02, n: 22, col: '#d9d4cc', size: 1.5, spread: 2.4, up: 0.8, life: 1.3, op: 0.55 },
  { p: [0, 1.2, -6.3], t0: tPop, n: 20, col: '#fff3c8', size: 0.6, spread: 2.2, up: 1.6, life: 0.8, op: 0.9 },
  { p: [0, 0.15, 0.3], t0: tGo + 1.02, n: 20, col: '#ddd6c8', size: 1.0, spread: 2.8, up: 0.5, life: 1.0, op: 0.5 },
  { p: [0, 2.0, 0.05], t0: tCap, n: 20, col: '#fff2a8', size: 0.42, spread: 1.3, up: 1.0, life: 1.1, op: 1 },
]);

// ---------------- camera ----------------
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
let TX = 0; const T_ = (p, l, fov = 44) => t => { const x = trainX(t, isRight(t)); return [V3(p[0] + x, p[1], p[2]), V3(l[0] + x, l[1], l[2]), fov]; };
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const DEP = t => { const x = trainX(t, false); return [V3(-4.6, 3.8, 5.6), V3(0.2 + 15 * (1 - Math.exp(-x / 14)), 1.6, -6.0), 50]; };
const CAM0 = [[5.3, 4.4, 10.8], [0.15, 1.65, -2.4], 48];
const camKeys = [
  [0.0, A(...CAM0)], [tWhat - 0.3, A([4.8, 3.9, 9.6], [0.15, 1.7, -2.0], 48)],
  ...cut(tWhat - 0.25, A([3.6, 2.7, 7.2], [0.15, 1.75, 0], 45)), [tQuiz - 0.15, A([3.2, 2.6, 6.6], [0.15, 1.75, 0], 45)],
  ...cut(tQuiz - 0.1, A([-5.4, 4.4, 8.2], [-0.2, 1.6, -2.0], 48)), [tQ1, A([-4.8, 4.2, 7.6], [-0.2, 1.6, -2.0], 48)],
  ...cut(tQ1 + 0.05, A([4.0, 1.5, 5.8], [0, 1.45, 0], 46)), [tGo - 0.1, A([3.7, 1.5, 5.5], [0, 1.45, 0], 46)],
  ...cut(tGo - 0.06, A([7.4, 4.2, 7.4], [0.2, 1.7, -2.0], 50)), [tHit, A([6.8, 3.9, 6.2], [0.2, 1.5, -3.6], 50)],
  ...cut(tHit + 0.12, A([4.0, 3.0, 0.2], [-0.2, 1.4, -6.4], 47)), [tAnd - 0.15, A([3.7, 2.8, -0.2], [-0.2, 1.4, -6.4], 46)],
  ...cut(tAnd + 0.05, A([3.7, 2.1, -15.2], [-0.1, 1.35, -9.3], 46)), [tDep - 0.05, A([3.3, 2.0, -14.6], [-0.1, 1.35, -9.3], 46)],
  ...cut(tDep, DEP), [tFast - 0.05, DEP],
  ...cut(tFast, T_([-9.5, 3.6, 3.4], [1.5, 2.6, -6.6], 50)), [tSide - 0.2, T_([-8.0, 3.2, 2.2], [1.5, 2.6, -6.6], 50)],
  ...cut(tSide - 0.15, T_([5.6, 2.7, -15.0], [-0.5, 1.7, -9.6], 47)), [tRew0, T_([4.8, 2.5, -14.8], [-0.5, 1.7, -9.6], 47)],
  ...cut(tRew1, A([5.0, 3.0, 5.9], [0.5, 1.7, -0.4], 47)), [S('right2').end, A([4.8, 3.0, 5.5], [0.55, 1.75, -0.4], 47)],
  ...cut(S('right3').start - 0.1, A([3.3, 3.0, 6.4], [0, 1.95, 0], 44)), [S('right3').end, A([2.8, 2.8, 5.5], [0, 1.95, 0], 43)],
  ...cut(tOut - 0.12, A([8.6, 5.6, 4.4], [0.5, 1.0, -2.0], 50)), [tDoors - 0.15, A([8.0, 5.2, 2.8], [1.0, 1.0, -4.1], 50)],
  ...cut(tDoors - 0.1, A([4.8, 3.1, 4.0], [0.3, 1.75, -6.6], 50)), [tLeaves, A([4.6, 3.0, 3.7], [0.3, 1.75, -6.6], 50)], [tCond - 0.35, A([4.6, 3.0, 3.7], [1.3, 1.75, -6.6], 50)],
  ...cut(tCond - 0.3, A([4.3, 2.9, 6.8], [0.65, 1.95, -0.2], 46)), [tOutro - 0.15, A([4.0, 2.8, 6.4], [0.65, 1.95, -0.2], 46)],
  ...cut(tOutro - 0.1, A([6.6, 4.8, 12.2], [0.3, 1.8, -2.8], 47)), [TOTAL, A(...CAM0)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : a[0] >= tOutro - 0.2 ? v * (2 - v) : ease(v);
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}
function applyC(c, t, shake) { const ph = t / TOTAL * PI * 2; camera.position.copy(c.p).add(V3(0.25 * Math.sin(ph) + shake * Math.sin(t * 61), 0.15 * Math.sin(2 * ph) + shake * Math.sin(t * 47 + 1), shake * Math.sin(t * 53 + 2))); camera.lookAt(c.l);
  sun.position.copy(c.l).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(c.l); sun.target.updateMatrixWorld(); }
Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50 }); sun.shadow.camera.updateProjectionMatrix();
const fillL = new THREE.PointLight('#fff1dc', 0, 22, 1.2); scene.add(fillL);

// ---------------- update ----------------
let screen = {};
function update(t) {
  const right = isRight(t), x = trainX(t, right); TX = x; TR.position.x = x; TR.visible = !(right && t < tOutro - 0.12 && x > 330);
  EIF.visible = !right && t >= tFast; const d = doorOpen(t, right); DOORS[0].near.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (DW / 2 + d * (DW - 0.04)); });
  const fo = !right && t > tPop ? 0.92 : 0; DOORS[0].far.forEach((m, i) => { m.position.x = (i ? 1 : -1) * (DW / 2 + fo * DW); m.rotation.y = fo ? (i ? -1 : 1) * 0.18 : 0; });
  wallMain.map = right && t > tDoors - 0.15 && t < tOutro - 0.12 ? TXW[Math.floor(t * 5) % 2] : TX0;
  // hero
  const z = carZ(t, right), inT = !right && t >= tPop; hero.position.set(inT ? x : 0, inT ? 0.14 * ramp(t, tPop, tPop + 0.1) : 0, z); hero.rotation.set(0, 0, 0);
  const rv = !right && t > tFull - 0.05 && t < tPop, ld = loadAt(t, right), bn = bounce(t, right); const sag = -0.012 * ld + bn;
  const jit = rv ? 0.018 * Math.sin(t * 90) : inT && t > tDep ? 0.012 * Math.sin(t * 70) : 0; HB.position.y = sag + jit + (right && t > tOut && t < tDoors + 1 ? 0.02 * Math.sin(t * 18) * ramp(t, tOut, tOut + 0.2) * (1 - ramp(t, tDoors, tDoors + 1)) : 0);
  const sq = inT ? 0.16 * Math.exp(-(t - tPop) * 5) * Math.cos((t - tPop) * 24) : 0; HB.scale.set(1 - 0.1 * (inT ? 1 : 0) * 0.5 - Math.abs(sq) * 0.4, 1 + sq, 1 + sq * 0.4);
  HB.rotation.set(rv ? (t < tGo ? -0.03 : 0.07 * Math.max(0, 1 - (t - tGo) / 0.5)) : 0, 0, rv && t < tGo ? 0.015 * Math.sin(t * 40) : 0);
  const spin = !right ? (t < tFull ? 0 : -(Math.min(t, tPop + 0.8) - tFull) * 34) : 0; hero.userData.wheels.forEach(w => w.rotation.x = spin);
  const hz = !right && t > tAnd - 0.1 && Math.floor(t * 2.6) % 2 === 0; hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 3 : 0;
  hero.userData.hl.emissiveIntensity = inT ? 2.2 : right && (Math.abs(t - tToot - 0.1) < 0.14 || Math.abs(t - tToot2 - 0.1) < 0.14) ? 3 : 0.6; hero.updateMatrixWorld(true);
  // conductor arm
  const ar = right && t < tOutro - 0.12 ? ramp(t, tTick - 0.25, tTick + 0.05) * (1 - ramp(t, tOut + 0.1, tOut + 0.5)) : 0; ARM.visible = ar > 0.02; ARM.scale.setScalar(0.3 + 1.0 * ar); ARM.rotation.set(0.1 * Math.sin(t * 6), 0.4, -0.42 - 0.9 * (1 - ar)); const ckl = Math.abs(Math.sin((t - tTick) * 9)); PUN.forEach(p => p.rotation.z = -p.userData.s * 0.25 * ckl);
  people(t, right); BURSTS.update(right || t < tRew0 ? t : -9);
  // camera
  const cc = cam(t); camera.fov = cc.fov * (!right ? punch(t, tPop - 0.03, 0.16) * punch(t, tSide - 0.1, 0.08) * (t < 1 ? 1 : punch(t, tEvery, 0.05)) : punch(t, tToot, 0.06, 0.25) * punch(t, tToot2, 0.06, 0.25) * punch(t, tOops - 0.05, 0.12)); camera.updateProjectionMatrix();
  const shake = right ? (t > tOutro - 0.12 ? 0.05 * win(t, tOutro, tArr1 - 0.3, 0.3) : shakeAt(t, tCap, 0.05, 0.3)) : shakeAt(t, tHit, 0.12, 0.4) + shakeAt(t, tPop, 0.25, 0.6) + (t > tFast ? 0.025 : 0) + (rv && t < tGo ? 0.02 : 0);
  applyC(cc, t, shake); camera.updateMatrixWorld(true);
  const dark = !right && ((t > tAnd && t < tDep) || t > tSide - 0.16); fillL.intensity = dark ? 60 : 0; fillL.position.set(x + 3.5, 4.2, -15);
  if (!right && t > tWhat - 0.25 && t < tQuiz - 0.1) setFocus(camera.position.distanceTo(V3(0, 1.8, 0.6)), 0.55); else if (right && t > S('right3').start - 0.1 && t < tOut - 0.12) setFocus(camera.position.distanceTo(V3(0, 1.9, 0.6)), 0.55); else if (right && t > tCond - 0.3 && t < tOutro - 0.1) setFocus(camera.position.distanceTo(V3(0, 1.5, 0.3)), 0.5); else setFocus(10, 0);
  screen = { arm: project(ARM.getWorldPosition(V3(0, 0, 0)).add(V3(0.5, 1.75, 0))), con: project(CON.g.position.clone().add(V3(0, 2.3, 0))), car: project(V3(hero.position.x, 1.7, hero.position.z)), eif: project(EIF.position.clone().add(V3(0, 130, 0))), kid: project(P[3].g.position.clone().add(V3(0, 1.6, 0))), nose: project(V3(x, 1.2, -10)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 400) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 30, h + 460, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < tWhat && t < tRew0) pill('YOUR CAR: FULLY BOARDED', W / 2, 400, '#e65100', '#fff', 48, t < 0.05 ? 1 : win(t, -0.5, tWhat - 0.2, 0.2), 1, iconWarn);
  if (!right && t < tRew0) {
    floatText('VROOOM!', W / 2 + 60, 560, t, tFull + 0.05, tGo - 0.1, 120, YEL, -0.08);
    floatText('HUH?', W / 2 - 150, 620, t, tGo + 0.3, tHit + 0.1, 100, '#ffffff', -0.08);
    floatText('SQUEEZE!', W / 2, 620, t, tPop - 0.02, tAnd - 0.1, 140, YEL, -0.07);
    P_('STUCK', RED, tStuck - 0.35, tDep - 0.02, 62);
    P_('NEXT STOP: PARIS', RED, tNext - 0.1, tThree - 0.2, 56); P_('300 KM/H', RED, tThree - 0.08, tSide - 0.2, 62); P_('SIDEWAYS', RED, tSide - 0.1, S('wrong3').end + 0.3, 62);
    floatText('bye bye!', W / 2 - 180, 1330, t, tDep + 0.25, tFast - 0.05, 74, '#ffffff', 0.05);
  }
  if (right && t < tOutro) {
    floatText('TOOT', W / 2 - 190, 560, t, tToot - 0.03, tToot + 0.75, 120, YEL, -0.1); floatText('TOOT!', W / 2 + 170, 660, t, tToot2 - 0.03, tToot2 + 0.7, 130, YEL, 0.08);
    bubble('TICKETS, PLEASE!', screen.arm, tTick - 0.05, S('right2').end + 0.2, 60);
    P_('EVERYONE CHECKS', GREEN, S('right3').start, tOops - 0.1, 54, iconCheck); floatText('OOPS!', W / 2, 1440, t, tOops - 0.05, tWrongT + 0.05, 150, YEL, -0.06); P_('WRONG TRAIN', GREEN, tWrongT - 0.05, tOut - 0.15, 60, iconWarn);
    P_('EVERYBODY OUT', GREEN, tOut - 0.1, tIn - 0.15, 56, iconCheck); P_('ONE NEAT LINE', GREEN, tIn - 0.1, tDoors - 0.15, 56, iconCheck);
    P_('DOORS CLOSE', GREEN, tDoors - 0.05, tLeaves - 0.2, 56, iconCheck); P_('ON TIME?!', GREEN, tLeaves - 0.1, tCond - 0.35, 62, iconHeart);
    P_('CONDUCTOR OF THE DAY', GREEN, tCap - 0.3, tExam - 0.12, 50, iconHeart);
  }
  if (!right) speedLines(t, tFast, tRew0, 0.8, W / 2, H * 0.45);
}
window.dbg = { P, CON, hero, TR };
start(update, hud);
