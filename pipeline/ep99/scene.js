// Episode 94: two weeks before Christmas, in front of you a lorry with the town's 30 m Christmas tree. A bump, the
// straps snap, the tree slides off, straight at you.
// wrong: swerve and floor it -> the branches grab your car: lights, tinsel, baubles, tangled in -> the crane lifts the
//        tree onto the town square, with you, all the way to the top: three, two, one, lights on: you're the star
// right: stop, hazards, keep your distance -> the tree stops right at your bumper, the driver hasn't noticed (singing)
//        -> you push it back onto the lorry, nudge by nudge -> click, he sees you in his mirror, jumps out with a big red
//        bow: for the tree, and for you a little Christmas tree on your roof, lights and all
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, blink, hemi, sun, makeWheel,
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
const tTwo = WT('hook1', 'Two'), tIn = WT('hook1', 'In'), tLorry = WT('hook1', 'lorry'), tTowns = WT('hook1', "town's");
const tThirty = WT('hook2', 'Thirty'), tBump = WT('hook2', 'bump'), tStraps = WT('hook2', 'straps'), tSnap = WT('hook2', 'snap'), tSlides = WT('hook2', 'slides'), tStraight = WT('hook2', 'straight'), tWhat = WT('hook2', 'What');
const tSwerve = WT('wrong1', 'swerve'), tGet = WT('wrong1', 'Get'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tBranches = WT('wrong2', 'branches'), tGrab = WT('wrong2', 'grab'), tLights = WT('wrong2', 'Lights'), tTinsel = WT('wrong2', 'tinsel'), tBaubles = WT('wrong2', 'baubles'), tTangled = WT('wrong2', 'tangled');
const t3 = S('wrong3').start, tCrane = WT('wrong3', 'crane'), tSquare = WT('wrong3', 'square'), tWith = WT('wrong3', 'With'), tAll = WT('wrong3', 'All'), tTop = WT('wrong3', 'top'),
  tThree = WT('wrong3', 'Three'), tTwo2 = WT('wrong3', 'two'), tOne = WT('wrong3', 'one'), tLightsOn = WT('wrong3', 'lights'), tStar = WT('wrong3', 'star');
const tStop = WT('right2', 'Stop'), tHaz = WT('right2', 'Hazard'), tKeep = WT('right2', 'Keep');
const tSlidesR = WT('right3', 'slides'), tStops = WT('right3', 'stops'), tBumper = WT('right3', 'bumper'), tDriver = WT('right3', 'driver'), tNoticed = WT('right3', 'noticed');
const tPush = WT('right4', 'push'), tSlowly = WT('right4', 'Slowly'), tNudge1 = WT('right4', 'Nudge', 0), tNudge2 = WT('right4', 'Nudge', 1), tSlidesB = WT('right4', 'slides'), tBack = WT('right4', 'back'), tOnto = WT('right4', 'lorry');
const tClick = WT('right5', 'Click'), tDriver2 = WT('right5', 'driver'), tSees = WT('right5', 'sees'), tMirror = WT('right5', 'mirror'), tJumps = WT('right5', 'jumps'), tBow = WT('right5', 'bow');
const t6 = S('right6').start, tForTree = WT('right6', 'tree', 0), tYou6 = WT('right6', 'you', 0), tLittle = WT('right6', 'little'), tRoof = WT('right6', 'roof'), tLights6 = WT('right6', 'lights');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world: town street at dusk ----------------
const BG = new THREE.Color('#5b7cb4');
scene.background = BG.clone(); scene.fog = new THREE.Fog(new THREE.Color('#7f93bd'), 140, 700);
hemi.color.set('#dfe7ff'); hemi.groundColor.set('#8a8fa8');
const ZSQ = -900;
plane(-1700, 1700, -1700, 1700, L('#c9d3df'), -0.02, 30);
const roadM = L('#ffffff', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4c5058'; c.fillRect(0, 0, w, h); const R = rng(2); for (let i = 0; i < 7000; i++) { const v = 62 + R() * 38 | 0; c.fillStyle = `rgb(${v},${v},${v + 6})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); } }, true) });
plane(-4.2, 4.2, -1200, 300, roadM, 0.03, 8);
const mk = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (let z = -1200; z < 300; z += 9) plane(-0.08, 0.08, z, z + 4.5, mk, 0.04, 4);
for (const x of [-4.0, 4.0]) plane(x - 0.08, x + 0.08, -1200, 300, mk, 0.04, 4);
const paveM = L('#a9adb6'); plane(-7.5, -4.2, -1200, 300, paveM, 0.1, 6); plane(4.2, 7.5, -1200, 300, paveM, 0.1, 6);
for (const x of [-4.25, 4.25]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 1500), L('#d5d8de')); k.position.set(x, 0.08, -450); k.receiveShadow = true; scene.add(k); }
// speed bump
{ const bT = canvasTex(256, 32, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#111' : '#f5c400'; c.fillRect(x, 0, 32, h); } });
  const b = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.12, 0.7), [L('#333'), L('#333'), L('#fff', { map: bT }), L('#333'), L('#333'), L('#333')]); b.position.set(0, 0.06, -13.1); b.receiveShadow = true; scene.add(b); }
// houses with warm windows along the street + at the square
const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffd88a'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,240,200,0.8)'; c.fillRect(20, 20, w - 40, h - 40); c.fillStyle = '#6b3f1f'; c.fillRect(w / 2 - 6, 0, 12, h); c.fillRect(0, h / 2 - 6, w, 12); });
const winM = new THREE.MeshStandardMaterial({ map: winT, emissive: '#ffb347', emissiveMap: winT, emissiveIntensity: 0.9 });
const wallCols = ['#e9d8c4', '#d9e2ea', '#f0cfc0', '#e8e1f2', '#f2e3b8', '#cfe0d3'], roofCols = ['#8e3b2f', '#5a4a44', '#7a2f2f', '#4a5560'];
function house(x, z, ry, w, d, hgt, i) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), STD(wallCols[i % wallCols.length], { roughness: 0.9 })); wl.position.y = hgt / 2; g.add(wl);
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(d * 0.62, d * 0.62, w + 0.6, 3, 1), STD(roofCols[i % roofCols.length], { roughness: 0.8 })); rf.rotation.z = PI / 2; rf.scale.set(1, 1, 0.55); rf.position.y = hgt + d * 0.15; g.add(rf);
  const nf = Math.floor(hgt / 3.2), nw = Math.floor(w / 3.2);
  for (let f = 0; f < nf; f++) for (let k = 0; k < nw; k++) { if (hash(i * 31 + f * 7 + k) < 0.25) continue; const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.5), winM); wn.position.set(-w / 2 + 1.6 + k * 3.2, 1.8 + f * 3.2, d / 2 + 0.02); g.add(wn); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
{ let i = 0; for (const side of [-1, 1]) for (let z = 120; z > -260; z -= 13 + hash(i) * 3) { const w = 10 + hash(i + 5) * 2.5, d = 9, hgt = 7 + Math.floor(hash(i + 9) * 3) * 3.2; house(side * (12 + d / 2), z, side < 0 ? PI / 2 : -PI / 2, w, d, hgt, i++); }
  for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2 + 0.2; if (Math.abs(Math.cos(a)) > 0.9) continue; const x = Math.sin(a) * 52, z = ZSQ + Math.cos(a) * 52; house(x, z, a + PI, 12, 9, 9.6 + (k % 2) * 3.2, k + 3); } }
// street lamps + Christmas light garlands across the street
const lampHead = new THREE.MeshBasicMaterial({ color: '#fff1c9', toneMapped: false });
const bulbsList = [];
for (let z = 90; z > -240; z -= 26) for (const s of [-1, 1]) { const zz = z + (s > 0 ? 13 : 0); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 6.5, 8), STD('#30343b')); p.position.set(s * 6.6, 3.25, zz); p.castShadow = true; scene.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 0.1), STD('#30343b')); arm.position.set(s * 6.0, 6.45, zz); scene.add(arm);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), lampHead); hd.position.set(s * 5.4, 6.3, zz); scene.add(hd); }
for (let z = 70; z > -240; z -= 32) { for (let k = 0; k <= 40; k++) { const u = k / 40, x = -6.6 + 13.2 * u, y = 11.5 - 1.2 * Math.sin(PI * u); bulbsList.push([x, y, z]); } }
{ const cols = ['#ffd34d', '#ff5a5a', '#5ad1ff', '#7dff6b']; const g = new THREE.SphereGeometry(0.14, 8, 6); const m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), bulbsList.length);
  bulbsList.forEach((p, i) => { _m.makeTranslation(...p); m.setMatrixAt(i, _m); m.setColorAt(i, _c.set(cols[i % 4])); }); m.userData.noAO = true; scene.add(m);
  for (let z = 70; z > -240; z -= 32) { const pts = []; for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push(V3(-6.6 + 13.2 * u, 11.5 - 1.2 * Math.sin(PI * u) + 0.1, z)); } const w = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.025, 4), STD('#222')); scene.add(w); } }
// warm lamp light pools near the action
for (const [x, z] of [[5.4, 1], [-5.4, -12], [5.4, -25], [-5.4, -38], [5.4, -51], [-5.4, -64]]) { const pl = new THREE.PointLight('#ffc77a', 26, 22, 1.6); pl.position.set(x, 6.0, z); scene.add(pl); }
// traffic light where the lorry stops (far right corner)
const TLR = new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false });
{ const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 6.2, 8), STD('#30343b')); p.position.set(6.2, 3.1, -63); scene.add(p);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.14, 0.14), STD('#30343b')); arm.position.set(4.7, 6.0, -63); scene.add(arm);
  const hs = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.5, 0.4), STD('#22252a')); hs.position.set(3.3, 5.3, -63); scene.add(hs);
  const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), TLR); l.position.set(3.3, 5.75, -62.79); scene.add(l);
  for (const y of [5.3, 4.85]) { const o = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), new THREE.MeshBasicMaterial({ color: '#332a10' })); o.position.set(3.3, y, -62.79); scene.add(o); } }
// town square: cobbles, tree stand, crowd, crane
{ const cT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8e8a86'; c.fillRect(0, 0, w, h); const R = rng(8); for (let y = 0; y < h; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < w; x += 16) { const v = 120 + R() * 50 | 0; c.fillStyle = `rgb(${v},${v - 4},${v - 10})`; c.fillRect(x + 1, y + 1, 14, 14); } }, true);
  plane(-38, 38, ZSQ - 38, ZSQ + 38, L('#ffffff', { map: cT }), 0.06, 4);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.6, 1.0, 20), STD('#6d4c41')); st.position.set(0, 0.5, ZSQ); st.castShadow = st.receiveShadow = true; scene.add(st); }
const CROWD = []; { const R = rng(55); const cols = ['#e53935', '#1e88e5', '#43a047', '#fbc02d', '#8e24aa', '#ff7043', '#26c6da'];
  for (let i = 0; i < 70; i++) { const a = R() * PI * 2, r = 12 + R() * 14; const x = Math.cos(a) * r, z = ZSQ + Math.sin(a) * r; if (x > 4 && Math.abs(z - ZSQ) < 8) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-x, ZSQ - z); scene.add(g);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.8, 4, 8), STD(cols[i % 7])); b.position.y = 0.95; g.add(b);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.24, 10, 8), STD('#f0c39d')); hd.position.y = 1.75; g.add(hd);
    const ht = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.4, 8), STD(i % 3 ? '#c62828' : '#2e7d32')); ht.position.y = 2.05; g.add(ht);
    const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.36, 1.35, 0); g.add(p); const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 6), STD(cols[i % 7])); a2.position.y = -0.3; p.add(a2); return p; });
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); CROWD.push({ g, arms, ph: R() * 6 }); } }
const CRANE = new THREE.Group(); CRANE.position.set(-15, 0, ZSQ - 6); scene.add(CRANE);
const BOOM_TIP = V3(-3.5, 40, ZSQ + 2);
{ const y = STD('#f2b705', { roughness: 0.45 }), d = STD('#33373d');
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 10), y); body.position.y = 1.9; CRANE.add(body);
  for (const z of [-3.5, -1.8, 2.2, 3.9]) for (const s of [-1, 1]) { const w = makeWheel(0.6, 0.45); w.position.set(s * 1.5, 0.6, z); CRANE.add(w); }
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.6, 2.2), y); cab.position.set(-0.8, 3.8, -1.5); CRANE.add(cab);
  CRANE.updateMatrixWorld(); const base = V3(-15, 3.4, ZSQ - 6), dir = BOOM_TIP.clone().sub(base); const len = dir.length();
  const boom = new THREE.Mesh(new THREE.BoxGeometry(1.0, len, 1.0), y); boom.position.copy(base.clone().add(BOOM_TIP).multiplyScalar(0.5)); boom.quaternion.setFromUnitVectors(V3(0, 1, 0), dir.normalize()); scene.add(boom);
  CRANE.traverse(o => { if (o.isMesh) o.castShadow = true; }); boom.castShadow = true; }
const CABLE = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), STD('#222')); scene.add(CABLE);
const HOOK = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.1, 8, 16), STD('#555', { metalness: 0.6 })); scene.add(HOOK);

// ---------------- the Christmas tree ----------------
const TREE = new THREE.Group(); scene.add(TREE);
const TL_ = 30;
const env = y => Math.max(0, 4.2 * (TL_ - y) / 27.5);
{ const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 7, 10), STD('#5d3f25', { roughness: 0.9 })); tr.position.y = 3.5; tr.castShadow = true; TREE.add(tr);
  const cg = new THREE.ConeGeometry(1, 1, 14, 1); const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { if (p.getY(i) < 0.4) { const a = Math.atan2(p.getZ(i), p.getX(i)); const k = 1 + 0.07 * Math.sin(a * 9); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } } cg.computeVertexNormals();
  const cols = ['#1f5e34', '#24693a', '#1b5530']; for (let k = 0; k < 12; k++) { const y0 = 2.4 + k * 2.25, hgt = 5.2 - k * 0.15; const r = env(y0) * 1.02 + 0.25;
    const c = new THREE.Mesh(cg, STD(cols[k % 3], { roughness: 0.85 })); c.scale.set(r, hgt, r); c.position.y = y0 + hgt / 2; c.rotation.y = k * 0.7; c.castShadow = true; c.receiveShadow = true; TREE.add(c); } }
// baubles, lights (spiral garland) and tinsel
const BULB_ON = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
let BULBS, BAUBLES;
{ const R = rng(94); const bl = []; for (let i = 0; i < 150; i++) { const y = 3 + R() * 25, a = R() * PI * 2, r = env(y) * 0.82 + 0.1; bl.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  BAUBLES = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 12, 8), STD('#ffffff', { roughness: 0.15, metalness: 0.6 }), bl.length); const bc = ['#e53935', '#fbc02d', '#1e88e5', '#d0d6de', '#8e24aa'];
  bl.forEach((p, i) => { _m.makeTranslation(...p); BAUBLES.setMatrixAt(i, _m); BAUBLES.setColorAt(i, _c.set(bc[i % 5])); }); BAUBLES.castShadow = true; TREE.add(BAUBLES);
  const ll = []; const N = 320; for (let i = 0; i < N; i++) { const u = i / N, y = 2.8 + u * 26.5, a = u * PI * 2 * 7.5; const r = env(y) * 0.78 + 0.22; ll.push([Math.cos(a) * r, y, Math.sin(a) * r]); }
  BULBS = new THREE.InstancedMesh(new THREE.SphereGeometry(0.13, 8, 6), BULB_ON, ll.length); const lc = ['#ffd34d', '#ff6b4a', '#7fd8ff', '#ffe9a8'];
  ll.forEach((p, i) => { _m.makeTranslation(...p); BULBS.setMatrixAt(i, _m); BULBS.setColorAt(i, _c.set(lc[i % 4])); }); BULBS.userData.noAO = true; TREE.add(BULBS);
  for (const [ph, col, rad] of [[0, '#ffd54f', 0.07]]) { const pts = []; for (let i = 0; i <= 200; i++) { const u = i / 200, y = 3.2 + u * 25, a = ph + u * PI * 2 * 5; const r = env(y) * 0.86 + 0.32; pts.push(V3(Math.cos(a) * r, y, Math.sin(a) * r)); }
    const tb = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 400, rad, 5), STD(col, { metalness: 0.85, roughness: 0.25, emissive: col, emissiveIntensity: 0.15 })); TREE.add(tb); } }
const BULB_OFF = new THREE.Color(0.22, 0.2, 0.18), BULB_FULL = new THREE.Color(1, 1, 1);
// red flag on the tip (on the lorry)
const FLAG = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), new THREE.MeshStandardMaterial({ color: '#e53935', side: THREE.DoubleSide })); FLAG.position.set(0.35, 30.1, 0); TREE.add(FLAG);
// big red bow (right ending) and star glow (wrong ending)
function makeBow(s) { const g = new THREE.Group(); const m = STD('#d32f2f', { roughness: 0.4, metalness: 0.1 });
  for (const sd of [-1, 1]) { const l = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.16, 10, 20), m); l.scale.set(1.2, 0.75, 1); l.position.x = sd * 0.48; g.add(l);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.8, 0.06), m); tl.position.set(sd * 0.25, -0.55, 0); tl.rotation.z = sd * 0.35; g.add(tl); }
  const k = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), m); g.add(k); g.scale.setScalar(s); g.traverse(o => o.isMesh && (o.castShadow = true)); scene.add(g); return g; }
const BOW = makeBow(1.6);
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const starT = canvasTex(256, 256, (c, w, h) => { c.translate(w / 2, h / 2); const g = c.createRadialGradient(0, 0, 4, 0, 0, 120); g.addColorStop(0, 'rgba(255,250,210,1)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g;
  c.beginPath(); for (let i = 0; i < 16; i++) { const r = i % 2 ? 34 : 124, a = i * PI / 8; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); });
const STAR = new THREE.Sprite(new THREE.SpriteMaterial({ map: starT, color: '#ffe9a0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(STAR);

// ---------------- the lorry ----------------
const LOR = new THREE.Group(); scene.add(LOR);       // origin: cab front, ground, faces -z
const LBODY = new THREE.Group(); LOR.add(LBODY);
const redM = STD('#c62828', { roughness: 0.4, metalness: 0.2 }), dkM = STD('#2b2f35', { roughness: 0.6, metalness: 0.3 }), whM = STD('#f2f2f2', { roughness: 0.5 });
const ladd = (geo, mat, x, y, z, p = LBODY) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
ladd(new THREE.BoxGeometry(2.5, 1.3, 2.4), redM, 0, 1.25, 1.2);
ladd(new THREE.BoxGeometry(2.55, 0.22, 2.5), redM, 0, 3.55, 1.2);
ladd(new THREE.BoxGeometry(2.5, 2.4, 0.12), redM, 0, 2.3, 2.36);
for (const x of [-1.2, 1.2]) for (const z of [0.08, 2.3]) ladd(new THREE.BoxGeometry(0.12, 1.75, 0.12), redM, x, 2.75, z);
ladd(new THREE.BoxGeometry(0.06, 0.9, 1.9), redM, 1.24, 2.35, 1.25);
const DOOR = new THREE.Group(); DOOR.position.set(-1.26, 0, 0.25); LBODY.add(DOOR); ladd(new THREE.BoxGeometry(0.06, 0.9, 1.9), redM, 0, 2.35, 1.0, DOOR);
{ const gl = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 1.55), new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.2, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide })); gl.position.set(0, 2.75, 0.02); gl.userData.noAO = true; LBODY.add(gl); }
ladd(new THREE.BoxGeometry(2.2, 0.35, 0.06), dkM, 0, 1.0, -0.01); for (const x of [-0.85, 0.85]) ladd(new THREE.BoxGeometry(0.4, 0.22, 0.05), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }), x, 1.45, -0.03);
ladd(new THREE.BoxGeometry(0.06, 0.5, 0.3), dkM, -1.55, 2.85, 0.35); ladd(new THREE.BoxGeometry(0.35, 0.05, 0.05), dkM, -1.37, 2.95, 0.35);
const sgT = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#1b5e20'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 60px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOWN CHRISTMAS TREE', w / 2, h / 2 + 3, w - 20); });
{ const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.45), STD('#fff', { map: sgT, emissive: '#ffffff', emissiveMap: sgT, emissiveIntensity: 0.25 })); sg.position.set(0, 3.95, 0.2); sg.rotation.y = PI; LBODY.add(sg);
  const sg2 = sg.clone(); sg2.rotation.y = 0; sg2.position.z = 0.18; LBODY.add(sg2); }
ladd(new THREE.BoxGeometry(2.0, 0.6, 22), dkM, 0, 0.95, 12.6);
ladd(new THREE.BoxGeometry(2.5, 0.3, 21), STD('#8d6e63', { roughness: 0.8 }), 0, 1.35, 13.1);
const LWH = [];
for (const z of [0.9, 5.0, 6.2, 20.5, 21.7, 22.9]) for (const s of [-1, 1]) { const w = makeWheel(0.52, 0.42); w.position.set(s * 1.05, 0.52, z); LOR.add(w); LWH.push(w); }
const lbT = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#ffd000'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d32f2f'; c.lineWidth = 10; c.strokeRect(5, 5, w - 10, h - 10); c.fillStyle = '#111'; c.font = '900 44px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LONG LOAD', w / 2, h / 2 + 2); });
{ const s = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.62), STD('#fff', { map: lbT })); s.position.set(0, 0.85, 23.62); LBODY.add(s);
  for (const x of [-1.05, 1.05]) ladd(new THREE.BoxGeometry(0.3, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: '#ff2a2a', toneMapped: false }), x, 1.15, 23.62); }
// straps (3 arcs over the crown)
const STRAPS = [8, 13, 18].map(z => { const g = new THREE.Group(); g.position.set(0, 0, z); LBODY.add(g); const r = env(z - 5.5) + 0.08;
  const a = new THREE.Mesh(new THREE.TorusGeometry(r, 0.07, 6, 30, PI), STD('#ff6d00', { roughness: 0.6 })); a.position.y = 5.7; g.add(a);
  for (const s of [-1, 1]) { const v = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.2, 0.12), STD('#ff6d00')); v.position.set(s * r, 3.6, 0); g.add(v); } g.userData.r = r; return g; });
// driver with a Santa hat (left seat), separate group so he can jump out
const DRV = new THREE.Group(); scene.add(DRV); const DHEAD = new THREE.Group(); DHEAD.position.y = 1.1; DRV.add(DHEAD);
const skinM = STD('#f0c39d', { roughness: 0.7 }), coalM = STD('#151515');
let DMOUTH; const DARMS = [];
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.95, 14), STD('#2e7d32')); b.position.y = 0.45; DRV.add(b);
  for (const x of [-0.15, 0.15]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.8, 8), STD('#37474f')); l.position.set(x, -0.35, 0); DRV.add(l); DRV.userData['leg' + x] = l; }
  DHEAD.add(new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), skinM));
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.6, 16), STD('#d32f2f')); hat.position.y = 0.42; hat.rotation.z = -0.3; DHEAD.add(hat);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 8, 20), STD('#fff')); rim.rotation.x = PI / 2; rim.position.y = 0.17; DHEAD.add(rim);
  const pp = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), STD('#fff')); pp.position.set(-0.19, 0.66, 0); DHEAD.add(pp);
  const beard = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, PI * 2, PI / 2, PI / 2), STD('#f5f5f5')); beard.position.set(0, -0.05, 0.08); DHEAD.add(beard);
  { const nz = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), STD('#e8a882')); nz.position.set(0, 0.02, 0.3); DHEAD.add(nz); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), coalM); e.position.set(s * 0.1, 0.1, 0.27); DHEAD.add(e); }
  DMOUTH = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), STD('#5d1a1a')); DMOUTH.position.set(0, -0.09, 0.29); DMOUTH.scale.set(1, 0.4, 0.4); DHEAD.add(DMOUTH);
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.4, 0.8, 0); DRV.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.65, 8), STD('#2e7d32')); a.position.y = -0.32; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), STD('#f0c39d')); h.position.y = -0.66; p.add(h); DARMS.push(p); }
  DRV.traverse(o => o.isMesh && (o.castShadow = true)); }

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hzM = mkSp('#ffae00', 0.9).material;
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.9); s.position.set(...p); hero.userData.bodyG.add(s); });
const hlM = mkSp('#fff4cf', 1.4).material;
for (const x of [-0.6, 0.6]) { const s = new THREE.Sprite(hlM); s.scale.setScalar(1.6); s.position.set(x, 0.76, -2.3); hero.userData.bodyG.add(s); }
// tinsel + baubles stuck on the car (wrong)
const TANG = new THREE.Group(); hero.userData.bodyG.add(TANG);
{ const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(V3(-0.95 + 1.9 * u, 1.05 + 0.5 * Math.sin(u * PI * 3) * 0.3 + 0.3, -1.4 + 2.6 * u)); }
  TANG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.07, 5), STD('#ffd54f', { metalness: 0.85, roughness: 0.25, emissive: '#ffd54f', emissiveIntensity: 0.2 })));
  const pts2 = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts2.push(V3(0.95 - 1.9 * u, 0.85 + 0.2 * Math.sin(u * 9), -2.0 + 1.2 * u)); }
  TANG.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts2), 60, 0.06, 5), STD('#e0e6ee', { metalness: 0.85, roughness: 0.25 })));
  [[0.5, 1.62, 0.3, '#e53935'], [-0.4, 1.6, -0.2, '#fbc02d'], [0.9, 1.0, -1.6, '#1e88e5'], [-0.95, 1.0, 1.0, '#8e24aa'], [0.2, 1.0, -2.25, '#e53935']].forEach(([x, y, z, c]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), STD(c, { roughness: 0.15, metalness: 0.6 })); b.position.set(x, y, z); TANG.add(b); }); }
// little roof tree (right)
const MINI = new THREE.Group(); hero.userData.bodyG.add(MINI); MINI.position.set(0, 1.6, 0.15);
const MINI_BULBS = [];
{ const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.3, 8), STD('#5d3f25')); tr.position.y = 0.15; MINI.add(tr);
  for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.5 - k * 0.12, 0.55, 12), STD('#1f6b38', { flatShading: true })); c.position.y = 0.45 + k * 0.32; c.castShadow = true; MINI.add(c); }
  const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), new THREE.MeshBasicMaterial({ color: '#ffe066', toneMapped: false })); st.position.y = 1.42; MINI.add(st);
  const lc = ['#ffd34d', '#ff5a5a', '#5ad1ff', '#7dff6b']; for (let i = 0; i < 16; i++) { const u = i / 16, y = 0.32 + u * 0.95, a = u * PI * 2 * 3; const r = 0.45 * (1 - u * 0.85) + 0.03;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), new THREE.MeshBasicMaterial({ color: lc[i % 4], toneMapped: false })); b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); MINI.add(b); MINI_BULBS.push(b); }
  const sb = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 6, 20), STD('#c62828')); sb.rotation.x = PI / 2; sb.position.y = 0.02; MINI.add(sb); }
// puffs
const POOL = Array.from({ length: 60 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
const REW = REW_TARGET;
const lzF = mono([[0, -12], [tBump, -36], [tSnap, -42.5], [tSlides, -49], [tWhat, -56], [REW, -57.3]]);
const lzEnd = t => -57.3 - 7 * Math.max(0, t - (tExam - 0.8)) ** 1.3;
const LZ = t => isRight(t) && t > tExam - 0.8 ? lzEnd(t) : lzF(t);
const czH = mono([[0, 44], [tBump, 20], [tSnap, 11], [tSlides, 4.5], [tWhat, 0.8], [REW, 0.3]]);
// tree base z (world) per branch, pitch, yaw
const bzH = mono([[tSnap, -37], [tSlides, -38.0], [tWhat, -38.4], [REW, -38]]);
const bzW = mono([[REW, -38], [tSwerve, -37.4], [tGrab, -36.0], [tTangled, -35.5]]);
const bzR = mono([[tRew1, -38], [tSlidesR - 0.4, -36.4], [tSlidesR + 0.5, -33.2], [tStops, -31.6]]);
const bzP = mono([[tPush - 0.1, -31.6], [tPush + 0.3, -32.6], [tSlowly + 0.3, -33.8], [tNudge1 - 0.1, -34.0], [tNudge1 + 0.3, -37.0], [tNudge2 - 0.05, -37.2], [tNudge2 + 0.35, -40.4], [tSlidesB, -42.0], [tBack + 0.3, -47.5], [tOnto + 0.4, -51.8]]);
const yawW = mono([[REW, 0], [tGet, -0.07], [tGrab, -0.17]]);
const pTip = mono([[tSlides - 0.3, 0], [tSlides + 0.7, 0.19]]);
const BED_END = -34.3;
function treeOnRoad(bz) { // base z -> {y, p} (on the bed vs. lying on the road)
  const k = sm01((bz - (BED_END + 0.2)) / 1.4); return { y: lerp(5.7, 4.3, k), p: lerp(0.19, 0.155, k) };
}
// hero wrong path: swerve + throttle, then grabbed by the crown
const cxW = mono([[REW, 1.9], [tSwerve + 0.1, 1.6], [tGet + 0.2, -1.9]]);
const czW = mono([[REW, 0.3], [tSwerve, 0.1], [tFull, -3.0], [tBad + 0.3, -10.5], [tGrab, -13.5], [tGrab + 0.4, -14.0]]);
// local pose of the car in the crown (tree frame): nose to the base, roof up (tree -z)
const qA = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1, 0, 0), V3(0, 0, -1), V3(0, 1, 0)));
const qB = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(1, 0, 0), V3(0, 0, 1), V3(0, -1, 0)));
const LPA = V3(0, 24.0, 0.75), LPB = V3(0, 30.6, -0.75);

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(1.9, 0, 44), LZN = -12, CARW = V3(0, 0, 0), TIPW = V3(0, 0, 0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const LC = (off, look, fov = 40) => t => [V3(off[0], off[1], LZN + off[2]), V3(look[0], look[1], LZN + look[2]), fov];
const CC = (off, lookOff, fov = 40) => t => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...lookOff)), fov];
const camKeys = [
  // hook
  [0.0, HC([-6.5, 7.5, 9], [1.2, 3.4, -30], 42)],
  [tIn - 0.3, HC([-6.2, 7.0, 8], [1.2, 3.4, -30], 42)],
  ...cut(tIn - 0.25, LC([-5.8, 2.0, 44], [1.6, 5.5, 22], 44)),
  [S('hook1').end + 0.4, LC([-5.6, 2.6, 40], [1.6, 5.8, 16], 44)],
  ...cut(tThirty - 0.2, LC([-6.0, 17, 48], [1.2, 3.5, 17], 42)),
  [tBump - 0.55, LC([-6.0, 17.5, 46], [1.2, 3.5, 15], 42)],
  ...cut(tBump - 0.5, LC([-6.2, 1.4, 27.5], [1.9, 1.3, 21.5], 42)),
  [tStraps - 0.25, LC([-6.2, 1.5, 27.0], [1.9, 1.4, 21.5], 42)],
  ...cut(tStraps - 0.2, LC([-6.5, 8.0, 24], [1.9, 6.0, 13], 42)),
  [tSlides - 0.55, LC([-5.0, 7.8, 21.5], [1.9, 6.2, 12.5], 42)],
  ...cut(tSlides - 0.5, HC([-6.5, 2.6, 4.5], [0.6, 2.0, -12], 44)),
  [tWhat - 0.3, HC([-6.5, 2.5, 4.0], [0.6, 2.0, -11], 44)],
  ...cut(tWhat - 0.25, HC([-1.2, 2.8, 5.5], [0, 2.4, -20], 46)),
  [S('hook2').end + 0.6, HC([-1.2, 2.8, 5.6], [0, 2.3, -20], 46)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([-3.0, 2.2, 7.5], [-0.5, 1.6, -10], 42)),
  [tFull - 0.2, HC([-3.0, 2.1, 7.2], [-0.5, 1.6, -10], 42)],
  ...cut(tFull - 0.15, HC([-2.8, 1.0, -6.5], [0.3, 1.2, 2], 46)),
  [tBad + 0.1, HC([-2.8, 1.1, -6.5], [0.3, 1.2, 2], 46)],
  ...cut(tBad + 0.15, Ac([-8.5, 2.4, -22], [-2.0, 1.2, -12], 42)),
  [tLights - 0.25, Ac([-8.5, 2.6, -22.5], [-2.0, 1.2, -12.5], 42)],
  ...cut(tLights - 0.2, CC([-3.8, 1.3, -3.6], [0, 0.3, 0], 42)),
  [tTangled - 0.25, CC([-4.2, 1.6, -2.8], [0, 0.3, 0], 42)],
  ...cut(tTangled - 0.2, Ac([-8.0, 4.5, -23], [-1.0, 2.2, -12], 42)),
  [t3 - 0.05, Ac([-8.0, 4.7, -23.5], [-1.0, 2.2, -12], 42)],
  ...cut(t3, Ac([38, 8, ZSQ + 16], [0, 13, ZSQ + 6], 52)),
  [tWith - 0.25, Ac([38, 8.5, ZSQ + 14], [0, 15, ZSQ + 3], 52)],
  ...cut(tWith - 0.2, CC([9, 2.5, 7], [0, 0, 0], 40)),
  [tTop + 0.1, CC([9, 2.5, 6], [0, 0, 0], 40)],
  ...cut(tThree - 0.2, Ac([36, 6, ZSQ + 20], [0, 17, ZSQ], 56)),
  [tStar - 0.3, Ac([35, 6, ZSQ + 19], [0, 17.5, ZSQ], 56)],
  ...cut(tStar - 0.25, Ac([13, 24, ZSQ + 14], [0, 30.5, ZSQ], 40)),
  [tRew0, Ac([12.5, 24.5, ZSQ + 13.5], [0, 30.5, ZSQ], 40)],
  // right
  ...cut(tRew1, HC([-5.5, 3.2, 6.5], [0.6, 1.8, -10], 44)),
  [tKeep - 0.2, HC([-5.3, 3.0, 6.0], [0.6, 1.8, -10], 44)],
  ...cut(tKeep - 0.15, HC([-1.2, 3.4, 9.5], [0, 2.0, -14], 42)),
  [tStops - 0.6, HC([-1.2, 3.4, 9.0], [0, 2.0, -14], 42)],
  ...cut(tStops - 0.55, Ac([-5.0, 1.7, -8.0], [1.4, 0.8, -1.8], 40)),
  [tBumper - 0.1, Ac([-4.8, 1.6, -7.5], [1.4, 0.8, -1.8], 38)],
  [tDriver - 0.35, Ac([-4.7, 1.6, -7.3], [1.4, 0.8, -1.8], 37)],
  ...cut(tDriver - 0.3, LC([-1.5, 3.4, -5.5], [1.3, 2.8, 1.2], 40)),
  [S('right3').end + 0.3, LC([-1.4, 3.4, -5.3], [1.3, 2.8, 1.2], 40)],
  ...cut(tPush - 0.2, HC([-3.2, 6.0, 10], [0, 2.4, -20], 42)),
  [tNudge1 - 0.2, HC([-3.2, 6.0, 9.5], [0, 2.4, -20], 42)],
  ...cut(tNudge1 - 0.15, HC([-6.0, 1.1, -2.0], [0, 0.9, -2.5], 40)),
  [tSlidesB - 0.25, HC([-6.0, 1.1, -2.2], [0, 0.9, -2.5], 40)],
  ...cut(tSlidesB - 0.2, HC([-4.5, 10, 13], [0, 3.0, -28], 42)),
  [tClick - 0.25, HC([-4.5, 10.5, 12], [0, 3.0, -28], 42)],
  ...cut(tClick - 0.2, LC([-8.5, 10.5, 27], [1.9, 6.0, 13], 42)),
  ...cut(tDriver2 - 0.1, LC([-1.5, 3.4, -5.5], [1.3, 2.8, 1.2], 40)),
  [tJumps - 0.2, LC([-1.7, 3.3, -5.8], [1.0, 2.7, 1.2], 40)],
  ...cut(tJumps - 0.15, LC([-9.0, 2.8, -4.5], [-0.8, 2.4, 3.0], 42)),
  [t6 - 0.1, LC([-9.0, 2.9, -4.0], [-0.8, 2.6, 3.5], 42)],
  ...cut(t6, HC([-5.5, 4.0, 4.5], [0.6, 4.4, -6], 42)),
  [tYou6 - 0.3, HC([-5.5, 4.0, 4.0], [0.6, 4.4, -6], 42)],
  ...cut(tYou6 - 0.25, HC([-3.0, 2.7, -4.6], [0, 2.0, 0.2], 40)),
  [tRoof - 0.2, HC([-2.8, 2.6, -4.4], [0, 2.0, 0.2], 40)],
  ...cut(tLights6 - 0.25, HC([-3.6, 2.4, -8.0], [0, 1.7, 0], 42)),
  [tExam, HC([-3.4, 2.4, -7.6], [0, 1.7, 0], 42)],
  [TOTAL, HC([-3.0, 2.8, -8.8], [0, 1.6, 0], 42)],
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
function setTree(bx, by, bz, p, yaw) { TREE.position.set(bx, by, bz); TREE.rotation.set(PI / 2 + p, yaw, 0, 'YXZ'); }
function update(t) {
  const right = isRight(t), square = !right && t >= t3 && t < tRew0 + 0.5; poolI = 0;
  // ---- lorry ----
  const lz = LZ(t); LZN = lz; LOR.position.set(1.9, 0, lz);
  const bump = win(t, tBump - 0.1, tBump + 0.6, 0.15); LBODY.rotation.x = 0.025 * Math.sin((t - tBump) * 18) * bump; LBODY.position.y = 0.12 * Math.max(0, Math.sin((t - tBump + 0.1) * 9)) * bump;
  LWH.forEach(w => w.rotation.x = -lz / 0.52);
  // straps: snap -> fly; click -> back
  STRAPS.forEach((g, i) => { const snapped = t > tSnap - 0.05 && !(right && t > tClick - 0.05); if (!snapped) { g.visible = true; g.position.y = 0; g.rotation.set(0, 0, 0); g.scale.setScalar(right && t < tClick + 0.3 && t > tClick - 0.05 ? back(clamp((t - tClick + 0.05) / 0.3)) : 1); return; }
    const d = t - tSnap; g.visible = d < 1.4 && !right; g.position.y = 3 * d + 4 * d - 6 * d * d; g.rotation.set(d * (2 + i), 0, d * (i - 1) * 2); });
  // ---- tree ----
  let bz, by = 5.7, p = 0, yaw = 0, bx = 1.9;
  if (square) { bx = 0; bz = ZSQ; by = 0.6; }
  else if (t < tSnap) { bz = lz + 5.5; p = 0.008 * Math.sin((t - tBump) * 18) * bump; }
  else if (t < REW + 0.001) { bz = bzH(t); p = pTip(t); }
  else if (!right) { bz = bzW(t); p = 0.19; yaw = yawW(t); }
  else if (t < tPush - 0.1) { bz = bzR(t); const r = treeOnRoad(bz); by = r.y; p = r.p; }
  else { bz = Math.min(bzP(t), -31.6); const r = treeOnRoad(bz); by = r.y; p = r.p; if (bz < BED_END) { by = 5.7; p = 0.19 * clamp((bz - (lzF(REW) + 5.5)) / (BED_END - (lzF(REW) + 5.5))); }
    if (t > tExam - 0.8) { bz = lz + 5.5; p = 0; by = 5.7; } }
  if (!square) setTree(bx, by, bz, p, yaw); else { const u = ease(clamp((t - t3) / (tTop - t3 + 0.2))); TREE.position.set(0, 0.6, ZSQ); TREE.rotation.set(lerp(1.0, 0, u), 0, 0); }
  FLAG.visible = !square;
  scene.updateMatrixWorld();
  TIPW = TREE.localToWorld(V3(0, TL_, 0));
  // lights
  const lightsOn = square && t > tLightsOn - 0.05;
  BULB_ON.color.copy(lightsOn ? BULB_FULL : BULB_OFF);
  // ---- hero ----
  let hx = 1.9, hz = 0, hh = 0, inTree = false;
  if (t < REW + 0.001) hz = czH(t);
  else if (!right) { if (t < tGrab - 0.2) { hx = cxW(t); hz = czW(t); hh = -0.35 * win(t, tSwerve, tGet + 0.4, 0.25); } else inTree = true; }
  else { hz = 0.3; if (t > tPush - 0.1) hz = Math.min(0.3, TIPW.z + 2.25); if (t > tExam - 0.8) hz = lz + 5.5 + TL_ + 2.25; }
  if (!inTree) { placeCar(hero, { x: hx, z: hz, h: hh }); hero.scale.set(1, 1, 1); HP = V3(hx, 0, hz); }
  else { // embedded in the crown, blending from the driving pose
    let lp = LPA.clone(), lq = qA.clone(); if (square && t > tAll - 0.1) { const u = ease(clamp((t - tAll + 0.1) / (tTop - tAll + 0.3))); lp.lerp(LPB, u); lq.slerp(qB, u); }
    const M = TREE.matrixWorld.clone().multiply(new THREE.Matrix4().compose(lp, lq, V3(1, 1, 1)));
    const P = new THREE.Vector3(), Q = new THREE.Quaternion(); M.decompose(P, Q, _s);
    const g = !square ? sm01((t - tGrab + 0.2) / 0.45) : 1;
    if (g < 1) { const P0 = V3(cxW(t), 0, czW(t)), Q0 = new THREE.Quaternion(); P.lerp(P0, 1 - g); Q0.slerp(Q, g); hero.position.copy(P); hero.quaternion.copy(Q0); } else { hero.position.copy(P); hero.quaternion.copy(Q); }
    hero.userData.prev = null; hero.userData.bodyG.rotation.set(0, 0, 0);
    HP = hero.position.clone(); }
  hero.updateMatrixWorld(); CARW = hero.localToWorld(V3(0, 0.8, 0));
  TANG.visible = !right && t > tGrab + 0.1 && t < tRew0 + 0.5; TANG.scale.setScalar(TANG.visible ? back(clamp((t - tGrab - 0.1) / 0.4)) : 1);
  const hazOn = right && t > tHaz - 0.05 && t < tExam - 0.8, on = Math.floor(t * 2.6) % 2 === 0;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && on ? 0.85 : 0;
  hlM.opacity = square && t > tLightsOn - 0.05 ? 0.9 : 0.25;
  // mini tree on the roof
  MINI.visible = right && t > tLittle - 0.25; if (MINI.visible) MINI.scale.setScalar(back(clamp((t - tLittle + 0.25) / 0.45)));
  MINI_BULBS.forEach((b, i) => b.visible = !(right && t > tLights6 - 0.1) ? (i % 2 === 0) : ((Math.floor(t * 3) + i) % 3 !== 0));
  // star glow
  STAR.visible = square && t > tLightsOn - 0.1; if (STAR.visible) { STAR.position.copy(TREE.localToWorld(V3(0, 31.4, 0))); const k = back(clamp((t - tLightsOn + 0.1) / 0.5)); STAR.scale.setScalar(9 * k * (1 + 0.06 * Math.sin(t * 8))); STAR.material.opacity = 0.75; STAR.material.rotation = t * 0.4; }
  // crane cable to the tree (square)
  CABLE.visible = HOOK.visible = square; if (square) { const at = TREE.localToWorld(V3(0, 22, 0)); const d = at.clone().sub(BOOM_TIP); CABLE.position.copy(BOOM_TIP.clone().add(at).multiplyScalar(0.5)); CABLE.scale.set(1, d.length(), 1); CABLE.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); HOOK.position.copy(at); }
  // crowd
  CROWD.forEach((c, i) => { const ch = square && t > tLightsOn - 0.1; const j = ch ? Math.abs(Math.sin(t * 6 + c.ph)) : 0; c.g.position.y = 0.3 * j; c.arms.forEach((a, s) => a.rotation.z = ch ? (s ? 1 : -1) * (2.7 + 0.25 * Math.sin(t * 9 + c.ph)) : (s ? 1 : -1) * 0.12); });
  // ---- driver ----
  const sing = !(right && t > tSees - 0.1); const bph = t * 2.2;
  DHEAD.rotation.set(0, right && t > tSees - 0.1 && t < tJumps ? 0.7 * ramp(t, tSees - 0.1, tSees + 0.3) : 0, sing ? 0.12 * Math.sin(bph * PI) : 0);
  DMOUTH.scale.set(1, sing ? 0.4 + 0.6 * Math.abs(Math.sin(t * 7.1)) : (right && t > tSees ? 0.9 : 0.4), 0.4);
  const jumped = right && t > tJumps - 0.1 && t < tExam - 0.8;
  DOOR.rotation.y = jumped ? -1.3 * ramp(t, tJumps - 0.1, tJumps + 0.25) : 0;
  if (!jumped) { DRV.position.set(1.9 - 0.6, 1.55, lz + 1.25); DRV.rotation.set(0, PI, 0); DARMS.forEach((a, s) => { a.rotation.x = -1.2; a.rotation.z = 0; }); DRV.userData['leg-0.15'].rotation.x = DRV.userData['leg0.15'].rotation.x = -1.4; DRV.visible = !square; }
  else { const u = clamp((t - tJumps + 0.1) / 0.55); const P0 = V3(1.3, 1.55, lz + 1.25), P1 = V3(-0.6, 0.78, lz + 2.4); const pp = P0.clone().lerp(P1, easeOut(u)); pp.y += 1.0 * Math.sin(PI * u);
    DRV.position.copy(pp); DRV.rotation.set(0, PI + lerp(0, -2.0, u), 0); DRV.userData['leg-0.15'].rotation.x = DRV.userData['leg0.15'].rotation.x = lerp(-1.4, 0, u);
    const wave = t > tBow - 0.6; DARMS.forEach((a, s) => { a.rotation.x = 0; a.rotation.z = (s ? 1 : -1) * (wave ? 2.7 + 0.2 * Math.sin(t * 8) : 1.2) * (s === 0 && t > t6 + 0.5 ? 1 : 1); }); DRV.visible = true; }
  // bow: held by the driver -> thrown onto the tree tip
  BOW.visible = right && t > tJumps + 0.3 && t < tExam + 10; if (BOW.visible) { const above = DRV.localToWorld(V3(0, 2.2, 0)); const tipW = TREE.localToWorld(V3(0, 28.8, 0)).add(V3(0, 0.9, 0));
    const u = clamp((t - (tForTree - 0.2)) / 0.6); const pB = above.clone().lerp(tipW, ease(u)); pB.y += 3 * Math.sin(PI * u); BOW.position.copy(pB); BOW.rotation.set(0, PI + u * PI * 2, 0); BOW.scale.setScalar(u > 0 ? lerp(1.0, 1.3, u) : back(clamp((t - tJumps - 0.3) / 0.4)) * 1.0); }
  // puffs: snap, grab, mini tree
  { const d = t - tGrab; if (!right && d > -0.05 && d < 0.8) for (let k = 0; k < 14; k++) { const ph = clamp(d * 1.6 - hash(k) * 0.15); const dir = V3(hash(k + 3) - 0.5, hash(k + 5) * 0.6, hash(k + 7) - 0.5).normalize(); puff(CARW.clone().addScaledVector(dir, 1.5 + ph * 2), 0.5 + ph, 0.7 * (1 - ph), k % 2 ? '#9ccc65' : '#ffffff'); } }
  { const d = t - tLittle + 0.25; if (right && d > 0 && d < 0.8) for (let k = 0; k < 12; k++) { const ph = clamp(d * 1.6); const dir = V3(hash(k + 13) - 0.5, hash(k + 15) * 0.6, hash(k + 17) - 0.5).normalize(); puff(hero.localToWorld(V3(0, 2.4, 0.15)).addScaledVector(dir, 0.6 + ph * 1.2), 0.35 + ph * 0.5, 0.8 * (1 - ph), ['#ffd34d', '#ff5a5a', '#5ad1ff'][k % 3]); } }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // traffic light stays red until the end
  TLR.color.set(right && t > tExam - 1.0 ? '#3a0a0a' : '#ff2a2a');
  // sky: square at night-ish
  scene.background.copy(BG);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t > tBump - 0.05 && t < tBump + 0.4 && t < REW) ? 0.05 : (!right && Math.abs(t - tGrab) < 0.3) ? 0.08 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 0.6, 0))), drv: project(DHEAD.localToWorld(V3(0, 0.5, 0))), tip: project(TIPW), bump: project(V3(1.9, 0.9, -2.35)), star: project(TREE.localToWorld(V3(0, 33.5, 0))), roof: project(hero.localToWorld(V3(0, 3.3, 0.15))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function notes(p, t, a, b) { if (!p || !p.ok || t < a || t > b) return; const f = win(t, a, b, 0.2);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i / 4) % 1; ctx.save(); ctx.globalAlpha = f * Math.sin(PI * ph); ctx.translate(p.x + 110 + Math.sin(ph * 6 + i) * 40 + (i % 2 ? -240 : 0), p.y - 40 - ph * 240); ctx.rotate(Math.sin(ph * 5) * 0.3);
    ctx.font = '900 88px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(i % 2 ? '♫' : '♪', 0, 0); ctx.fillStyle = YEL; ctx.fillText(i % 2 ? '♫' : '♪', 0, 0); ctx.restore(); } }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('2 WEEKS BEFORE CHRISTMAS', '#1b5e20', tTwo - 0.1, tIn - 0.2, 46); P_('THE TOWN\'S CHRISTMAS TREE', '#c62828', tLorry - 0.1, S('hook1').end + 0.3, 46); }
  if (!right) {
    P_('30 METRES LONG', '#c62828', tThirty - 0.1, tBump - 0.2, 56);
    floatText('BUMP!', W / 2 - 120, 760, t, tBump - 0.05, tBump + 0.8, 120, YEL, -0.1);
    floatText('SNAP!', W / 2 + 120, 700, t, tSnap - 0.05, tSnap + 0.9, 130, YEL, 0.08);
    P_('IT SLIDES OFF!', '#e65100', tSlides - 0.1, tWhat - 0.25, 56, iconWarn);
    P_('SWERVE & FLOOR IT!', RED, tSwerve - 0.1, tBad - 0.15, 54);
    P_('THE BRANCHES GRAB YOU', RED, tBranches - 0.1, tLights - 0.2, 48);
    P_('LIGHTS ✓', RED, tLights - 0.1, tTinsel - 0.05, 58); P_('TINSEL ✓', RED, tTinsel - 0.05, tBaubles - 0.05, 58); P_('BAUBLES ✓', RED, tBaubles - 0.05, tTangled - 0.15, 58);
    P_('TANGLED RIGHT IN', RED, tTangled - 0.1, t3 - 0.05, 56);
    P_('UP ONTO THE TOWN SQUARE', RED, tCrane - 0.1, tWith - 0.2, 46);
    P_('...WITH YOU', RED, tWith - 0.1, tAll - 0.15, 56);
    P_('ALL THE WAY TO THE TOP', RED, tAll - 0.1, tThree - 0.2, 48);
    floatText('3', W / 2 - 250, 760, t, tThree - 0.05, tThree + 0.6, 170, '#fff', -0.1);
    floatText('2', W / 2, 720, t, tTwo2 - 0.05, tTwo2 + 0.6, 170, '#fff', 0.05);
    floatText('1', W / 2 + 250, 760, t, tOne - 0.05, tOne + 0.6, 170, '#fff', 0.1);
    floatText('LIGHTS ON!', W / 2, 780, t, tLightsOn - 0.05, tStar - 0.1, 120, YEL, -0.06);
    P_('YOU\'RE THE STAR ★', RED, tStar - 0.15, tRew0 - 0.05, 56);
  } else {
    P_('STOP', GREEN, tStop - 0.1, tHaz - 0.15, 64, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tKeep - 0.15, 54, iconCheck);
    P_('KEEP YOUR DISTANCE', GREEN, tKeep - 0.1, tSlidesR - 0.1, 52, iconCheck);
    P_('STOPS RIGHT AT YOUR BUMPER', GREEN, tStops - 0.1, tDriver - 0.35, 44, iconCheck);
    P_('HE HASN\'T NOTICED A THING', '#e65100', tDriver - 0.2, S('right3').end + 0.3, 44, iconWarn);
    notes(screen.drv, t, tDriver - 0.2, S('right3').end + 0.3);
    P_('SO YOU PUSH. SLOWLY.', GREEN, tPush - 0.1, tNudge1 - 0.15, 50, iconCheck);
    floatText('NUDGE!', W / 2 - 180, 760, t, tNudge1 - 0.05, tNudge1 + 0.7, 104, YEL, -0.1);
    floatText('NUDGE!', W / 2 + 170, 860, t, tNudge2 - 0.05, tNudge2 + 0.7, 104, YEL, 0.1);
    P_('BACK ONTO THE LORRY', GREEN, tSlidesB - 0.1, tClick - 0.25, 52, iconCheck);
    floatText('CLICK!', W / 2, 760, t, tClick - 0.05, tClick + 0.8, 130, YEL, -0.06);
    bubble('OH! THANK YOU!', screen.drv, tMirror - 0.1, tJumps - 0.15, 48);
    P_('A BIG RED BOW', GREEN, tBow - 0.2, tForTree + 0.4, 54, iconHeart);
    P_('YOUR OWN LITTLE TREE', GREEN, tLittle - 0.2, tExam - 0.2, 52, iconHeart);
  }
}
window.dbg = { hero, TREE, LOR };
start(update, hud);
