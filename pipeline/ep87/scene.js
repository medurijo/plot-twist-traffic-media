// Episode 82: Friday night at the drive-in cinema, popcorn on the dashboard. Tonight's film: a wild car chase.
// Then the getaway car drives right out of the screen, and the police are right behind it.
// wrong: get out of here, lights on, full throttle -> the police think you're in the chase: round the snack bar, right
//        through the popcorn stand -> crash, through the screen: now you're in the film, black and white, credits: starring you
// right: stay parked, engine off, headlights off -> the getaway car stops right next to you, the robber stares at your
//        popcorn -> share it: a handful for him, a handful for the police -> everyone's happy, they jump back into the
//        screen and the chase goes on -> at the end of the film the credits say: popcorn by you
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, applyCam, makeLandscape, roundedPath, pathAt,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, hemi, sun,
  asphaltMat, _m, _q, _v, _s, _c, _e
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const NIGHT = new THREE.Color('#1b2a55');
scene.background = NIGHT.clone(); scene.fog = new THREE.Fog(new THREE.Color('#1b2a55'), 120, 600);
hemi.color.set('#9fb4ff'); hemi.groundColor.set('#2a2c3a'); hemi.intensity *= 0.55; sun.intensity *= 0.5;

// ---------------- timing ----------------
const tDrive = WT('hook1', 'Drive'), tFri = WT('hook1', 'Friday'), tPop = WT('hook1', 'Popcorn');
const tTonight = WT('hook2', 'Tonight'), tWild = WT('hook2', 'wild'), tThen = WT('hook2', 'Then'), tGet = WT('hook2', 'getaway'), tOut = WT('hook2', 'out'), tScreen = WT('hook2', 'screen'), tPolice = WT('hook2', 'police'), tBehind = WT('hook2', 'behind'), tWhat = WT('hook2', 'What');
const tGetOut = WT('wrong1', 'get'), tLights = WT('wrong1', 'Lights'), tFull = WT('wrong1', 'full');
const tBad = WT('wrong2', 'Bad'), tNow = WT('wrong2', 'Now'), tRound = WT('wrong2', 'Round'), tSnack = WT('wrong2', 'snack'), tThrough = WT('wrong2', 'through'), tPopc = WT('wrong2', 'popcorn'), tStand = WT('wrong2', 'stand');
const tCrash = WT('wrong3', 'Crash'), tThrS = WT('wrong3', 'Through'), tInFilm = WT('wrong3', 'Now'), tBlack = WT('wrong3', 'black'), tCredW = WT('wrong3', 'credits'), tStar = WT('wrong3', 'starring'), tYouW = WT('wrong3', 'you', 1);
const tStay = WT('right2', 'Stay'), tEngine = WT('right2', 'Engine'), tHead = WT('right2', 'Headlights'), tRule = WT('right2', 'That');
const tStops = WT('right3', 'stops'), tNext = WT('right3', 'next'), tRobber = WT('right3', 'robber'), tStares = WT('right3', 'stares');
const tShare = WT('right4', 'Share'), tH1 = WT('right4', 'handful', 0), tH2 = WT('right4', 'handful', 1), tPol = WT('right4', 'police');
const tHappy = WT('right5', 'happy'), tJump = WT('right5', 'jump'), tScreenR = WT('right5', 'screen'), tGoes = WT('right5', 'chase');
const tEnd = WT('right6', 'end'), tCred = WT('right6', 'credits'), tPopBy = WT('right6', 'popcorn'), tYouR = WT('right6', 'you');
const isRight = t => t >= tRew0 + 0.5;

function mono(keys) {
  const n = keys.length, ts = keys.map(k => k[0]), vs = keys.map(k => k[1]), d = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  const m = [d[0]]; for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1]; let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
const txt = (w, h, draw) => canvasTex(w, h, draw);
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const glowSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };

// ---------------- world ----------------
makeLandscape({ avoid: (x, z) => x > -70 && x < 70 && z > -40 && z < 110, fieldAvoid: (x, z, w, d) => Math.abs(x) < 90 + w / 2 && z > -60 - d / 2 && z < 130 + d / 2, seed: 82, trees: 1300 });
const lotM = asphaltMat.clone(); lotM.polygonOffset = true; lotM.polygonOffsetFactor = -2; lotM.polygonOffsetUnits = -2; lotM.color.set('#9a9aa2');
plane(-34, 34, -8, 82, lotM, 0.04, 30);
const mk = L('#e8e8e8', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const ROWS = [20, 30, 40, 50], SLOTX = Array.from({ length: 9 }, (_, k) => -16.8 + 4.2 * k);
{ const g = new THREE.PlaneGeometry(0.12, 5.0); g.rotateX(-PI / 2); const list = []; for (const z of ROWS) for (let k = 0; k <= 9; k++) list.push([-18.9 + 4.2 * k, z]);
  const im = new THREE.InstancedMesh(g, mk, list.length); list.forEach(([x, z], i) => { _m.makeTranslation(x, 0.055, z); im.setMatrixAt(i, _m); }); scene.add(im); }
// speaker posts
{ const list = []; for (const z of ROWS) for (let k = 0; k <= 9; k++) { const x = -18.9 + 4.2 * k; if (z === 30 && Math.abs(x) < 7) continue; list.push([x, z + 0.4]); }
  const pg = new THREE.CylinderGeometry(0.05, 0.06, 1.2, 6); pg.translate(0, 0.6, 0); const pm = new THREE.InstancedMesh(pg, STD('#6d7177'), list.length);
  const sg = new THREE.BoxGeometry(0.34, 0.26, 0.16); const sm = new THREE.InstancedMesh(sg, STD('#2d3035'), list.length);
  list.forEach(([x, z], i) => { _m.makeTranslation(x, 0, z); pm.setMatrixAt(i, _m); _m.makeTranslation(x, 1.22, z); sm.setMatrixAt(i, _m); }); pm.castShadow = sm.castShadow = true; scene.add(pm); scene.add(sm); }
// screen
const SCW = 26, SCH = 13, SCY0 = 2.5;
const filmC = document.createElement('canvas'); filmC.width = 1024; filmC.height = 512; const fx = filmC.getContext('2d');
const filmT = new THREE.CanvasTexture(filmC); filmT.colorSpace = THREE.SRGBColorSpace; filmT.anisotropy = 8;
const SCREEN = new THREE.Mesh(new THREE.PlaneGeometry(SCW, SCH), new THREE.MeshBasicMaterial({ map: filmT, toneMapped: false, color: '#d9d9d9' }));
SCREEN.position.set(0, SCY0 + SCH / 2, 0); SCREEN.userData.noAO = true; scene.add(SCREEN);
{ const fr = STD('#3b3f46', { roughness: 0.8 });
  box(SCW + 1.2, SCH + 1.2, 0.5, fr, 0, SCY0 + SCH / 2, -0.32, true, true);
  for (const x of [-11, -4, 4, 11]) { box(0.5, SCY0 + SCH, 0.5, fr, x, (SCY0 + SCH) / 2, -1.2, true, true); const d = box(0.25, 8, 0.25, fr, x, 4, -3.2, true, true); d.rotation.x = -0.5; }
  box(SCW + 1.2, 0.4, 1.2, fr, 0, SCY0 - 0.3, -0.5, true, true); }
const filmLight = new THREE.SpotLight('#dfe6ff', 0, 90, 0.75, 0.9, 1.0); filmLight.position.set(0, 9, 3); filmLight.target.position.set(0, 0, 36); scene.add(filmLight); scene.add(filmLight.target);
// moon + stars
{ const moon = new THREE.Mesh(new THREE.CircleGeometry(16, 32), new THREE.MeshBasicMaterial({ color: '#fff6d8', fog: false })); moon.position.set(-160, 170, -520); moon.lookAt(0, 0, 40); moon.userData.noAO = true; scene.add(moon);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#c9d4ff', transparent: true, opacity: 0.35, depthWrite: false, fog: false })); halo.scale.setScalar(110); halo.position.copy(moon.position); scene.add(halo);
  const sp = []; const R = rng(8); for (let i = 0; i < 1600; i++) { const a = R() * PI * 2, e = 0.06 + R() * 1.3, r = 900; sp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, fog: false }))); }
// lamp posts
for (const [x, z] of [[-29, 30], [29, 30], [-29, 62], [29, 62]]) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 8), STD('#555a60')); p.position.set(x, 3.5, z); p.castShadow = true; scene.add(p);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false })); hd.position.set(x, 7.1, z); hd.userData.noAO = true; scene.add(hd);
  const gl = glowSp('#ffcf80', 3.2); gl.material.opacity = 0.5; gl.position.copy(hd.position); scene.add(gl);
  const pl = new THREE.PointLight('#ffcf8a', 26, 38, 1.0); pl.position.set(x, 6.8, z); scene.add(pl); }
// snack bar
const SNACK = V3(0, 0, 64);
{ const g = new THREE.Group(); g.position.copy(SNACK); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(14, 4.2, 7), L('#f3ead8')); b.position.y = 2.1; b.castShadow = b.receiveShadow = true; g.add(b);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(14.1, 0.5, 7.1), L('#d32f2f')); stripe.position.y = 3.9; g.add(stripe);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(15, 0.3, 8), L('#8d2b2b')); roof.position.y = 4.35; roof.castShadow = true; g.add(roof);
  const winT = txt(512, 128, (c, w, h) => { c.fillStyle = '#ffd98a'; c.fillRect(0, 0, w, h); c.fillStyle = '#c0392b'; for (let i = 0; i < 4; i++) c.fillRect(20 + i * 124, 20, 100, 18); });
  const wn = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.6), new THREE.MeshBasicMaterial({ map: winT, toneMapped: false })); wn.position.set(0, 2.2, -3.52); wn.rotation.y = PI; g.add(wn);
  const sT = txt(1024, 256, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.font = '900 170px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ff4fa3'; c.shadowBlur = 30; c.fillStyle = '#ff7cc0'; c.fillText('SNACKS', w / 2, h / 2 + 8); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false })); sg.position.set(0, 5.6, -3.0); sg.rotation.y = PI; g.add(sg);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(8.2, 2.2, 0.2), STD('#222')); sb.position.set(0, 5.6, -2.88); g.add(sb);
  const pl = new THREE.PointLight('#ffb070', 18, 22, 1.0); pl.position.set(0, 3.2, -6); g.add(pl); }
// drive-in sign at the entrance
{ const tx = txt(1024, 512, (c, w, h) => { c.fillStyle = '#16123a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd24d'; c.lineWidth = 16; c.strokeRect(16, 16, w - 32, h - 32);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.shadowColor = '#ffd24d'; c.shadowBlur = 24; c.fillStyle = '#ffe78a'; c.font = '900 120px Inter'; c.fillText('STARLIGHT', w / 2, 150);
    c.shadowColor = '#4fd6ff'; c.fillStyle = '#9feaff'; c.font = '900 150px Inter'; c.fillText('DRIVE-IN', w / 2, 330); });
  const g = new THREE.Group(); g.position.set(31, 0, 8); g.rotation.y = -PI / 2 + 0.5; scene.add(g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(8, 4), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); p.position.y = 6.5; g.add(p);
  for (const s of [-1, 1]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.6, 8), STD('#444')); po.position.set(s * 3, 2.3, -0.2); po.castShadow = true; g.add(po); } }
// popcorn stand
const STAND = V3(-22, 0, 28);
const standG = new THREE.Group(); standG.position.copy(STAND); scene.add(standG);
{ const red = L('#d32f2f'), wh = L('#f7f3ea');
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.0, 1.6), red); base.position.y = 0.8; base.castShadow = true; standG.add(base);
  for (const [x, z] of [[-1, -0.6], [1, -0.6], [-1, 0.6], [1, 0.6]]) { const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.1, 12), STD('#222')); wl.rotation.z = PI / 2; wl.position.set(x * 1.25, 0.25, z); standG.add(wl); }
  const glass = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.2, 1.4), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, roughness: 0.05 })); glass.position.y = 1.9; glass.userData.noAO = true; standG.add(glass);
  const fill = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.8, 1.3), L('#fff1b8')); fill.position.y = 1.7; standG.add(fill);
  const awT = txt(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f7f3ea' : '#d32f2f'; c.fillRect(i * 32, 0, 32, h); } });
  const aw = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 2.0), L('#fff', { map: awT })); aw.position.y = 3.0; aw.castShadow = true; standG.add(aw);
  for (const [x, z] of [[-1.2, -0.8], [1.2, -0.8], [-1.2, 0.8], [1.2, 0.8]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 6), STD('#ccc')); p.position.set(x, 2.7, z); standG.add(p); }
  const sT = txt(512, 128, (c, w, h) => { c.fillStyle = '#ffd24d'; c.fillRect(0, 0, w, h); c.fillStyle = '#c62828'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POPCORN', w / 2, h / 2 + 4); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false })); sg.position.set(0, 3.45, 0); sg.rotation.y = PI / 2; standG.add(sg);
  const sg2 = sg.clone(); sg2.rotation.y = -PI / 2 + 0.0; sg2.position.x = 0.01; standG.add(sg2); }
// popcorn bits (explosion + throws)
const popGeo = new THREE.IcosahedronGeometry(1, 0);
const POPX = new THREE.InstancedMesh(popGeo, new THREE.MeshLambertMaterial({ color: '#fff3c4', flatShading: true }), 220); POPX.frustumCulled = false; POPX.userData.noAO = true; scene.add(POPX);
const POPT = new THREE.InstancedMesh(popGeo, new THREE.MeshLambertMaterial({ color: '#fff3c4', flatShading: true, emissive: '#5a4a20' }), 24); POPT.frustumCulled = false; POPT.userData.noAO = true; scene.add(POPT);
const SPLINT = Array.from({ length: 8 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6 + hash(i) * 0.8, 0.1, 0.5), L(i % 2 ? '#d32f2f' : '#f7f3ea')); m.castShadow = true; scene.add(m); return m; });

// ---------------- parked cars ----------------
const PARK_COLS = ['#43a047', '#fdd835', '#fb8c00', '#8e24aa', '#eceff1', '#1e88e5', '#00897b', '#6d4c41', '#c2185b', '#78909c'];
{ const R = rng(4); let n = 0;
  for (const z of ROWS) for (const x of SLOTX) { if ((z === 20 || z === 30) && Math.abs(Math.abs(x) - 4.2) < 0.1) continue; if (z === 30 && Math.abs(x) < 0.1) continue; if (R() < 0.12) continue;
    const c = makeCar(PARK_COLS[(n++ * 7 + 3) % PARK_COLS.length]); c.position.set(x + (R() - 0.5) * 0.3, 0, z); c.rotation.y = (R() - 0.5) * 0.06; c.userData.hl.emissiveIntensity = 0; c.userData.tl.emissiveIntensity = 0.1; } }

// ---------------- heads ----------------
function makeHead(kind) {
  const g = new THREE.Group(); const P = {};
  const skin = STD(kind === 'hero' ? '#f2c29b' : kind === 'robber' ? '#e6e6e6' : '#ececec', { roughness: 0.6 });
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.2, 18, 12), skin); g.add(h);
  const ink = STD('#111'), white = STD('#ffffff', { roughness: 0.3 });
  P.eyes = [-1, 1].map(s => { const w = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), white); w.position.set(s * 0.075, 0.04, -0.17); g.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), ink); p.position.set(s * 0.075, 0.04, -0.215); g.add(p); return { w, p, s }; });
  P.mouth = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12, PI), STD('#5a1a1a')); P.mouth.position.set(0, -0.07, -0.18); P.mouth.rotation.z = PI; g.add(P.mouth);
  P.open = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), STD('#3a0c0c')); P.open.scale.set(1, 0.4, 0.4); P.open.position.set(0, -0.08, -0.18); P.open.visible = false; g.add(P.open);
  if (kind === 'hero') { const hair = new THREE.Mesh(new THREE.SphereGeometry(0.215, 16, 10, 0, PI * 2, 0, PI * 0.45), STD('#5d3a1a')); hair.rotation.x = 0.35; g.add(hair); }
  if (kind === 'robber') {
    const stT = canvasTex(64, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#f0f0f0' : '#1a1a1a'; c.fillRect(0, i * 8, w, 8); } });
    const bn = new THREE.Mesh(new THREE.SphereGeometry(0.212, 16, 10, 0, PI * 2, 0, PI * 0.42), L('#fff', { map: stT })); g.add(bn);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#1a1a1a')); pom.position.y = 0.22; g.add(pom);
    const mask = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.075, 18, 1, true), STD('#0d0d0d', { side: THREE.DoubleSide })); mask.position.y = 0.04; g.add(mask);
    P.eyes.forEach(e => { e.w.position.z = -0.2; e.p.position.z = -0.245; });
  }
  if (kind === 'cop') {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 16), STD('#2a2a2a')); cap.position.y = 0.16; g.add(cap);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.21, 0.04, 16), STD('#2a2a2a')); top.position.y = 0.23; g.add(top);
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.12), STD('#111')); brim.position.set(0, 0.1, -0.2); g.add(brim);
    const badge = new THREE.Mesh(new THREE.CircleGeometry(0.035, 8), STD('#eeeeee', { metalness: 0.8 })); badge.position.set(0, 0.17, -0.205); badge.rotation.y = PI; g.add(badge);
    const mus = new THREE.Mesh(new THREE.CapsuleGeometry(0.025, 0.12, 4, 8), STD('#222')); mus.rotation.z = PI / 2; mus.position.set(0, -0.03, -0.19); g.add(mus);
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = false; }); g.scale.setScalar(1.2);
  return { g, P };
}
function glassify(car, op = 0.38) { const gl = car.userData.bodyG.children[1]; gl.material = new THREE.MeshStandardMaterial({ color: '#7d9bb8', transparent: true, opacity: op, roughness: 0.05, metalness: 0.6, depthWrite: false }); gl.userData.noAO = true; gl.castShadow = false; }
function bw(car) { const u = car.userData; u.tl.color.set('#333'); u.tl.emissive.set('#777'); u.bl.L.color.set('#444'); u.bl.R.color.set('#444'); u.bl.L.emissive.set('#bbb'); u.bl.R.emissive.set('#bbb'); u.hl.emissive.set('#ffffff'); }

// ---------------- hero ----------------
const hero = makeCar('#e53935'); const ud = hero.userData; glassify(hero, 0.42);
const heroH = makeHead('hero'); heroH.g.position.set(-0.42, 1.2, 0.15); ud.bodyG.add(heroH.g);
const BUCKET = new THREE.Group(); BUCKET.position.set(0.32, 1.0, -0.55); ud.bodyG.add(BUCKET);
{ const bT = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e53935'; c.fillRect(i * 32, 0, 32, h); } });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.3, 16, 1, true), L('#fff', { map: bT, side: THREE.DoubleSide })); b.position.y = 0.15; BUCKET.add(b);
  const top = new THREE.Group(); top.position.y = 0.3; BUCKET.add(top); BUCKET.userData.top = top;
  for (let i = 0; i < 14; i++) { const p = new THREE.Mesh(popGeo, L('#fff3c4', { flatShading: true })); const a = i * 2.4, r = 0.11 * Math.sqrt((i + 0.5) / 14); p.position.set(Math.cos(a) * r, 0.03 + 0.04 * hash(i), Math.sin(a) * r); p.scale.setScalar(0.045); top.add(p); } }
const heroGlow = [-1, 1].map(s => { const g = glowSp('#fff6d0', 1.4); g.position.set(s * 0.6, 0.76, -2.3); ud.bodyG.add(g); return g; });
const heroBeam = new THREE.SpotLight('#fff4d6', 0, 45, 0.5, 0.6, 1.0); heroBeam.position.set(0, 0.8, -2.2); ud.bodyG.add(heroBeam); const beamT = new THREE.Object3D(); beamT.position.set(0, 0, -20); ud.bodyG.add(beamT); heroBeam.target = beamT;

// ---------------- film cars (black and white) ----------------
const GET = makeCar('#262626'); bw(GET); glassify(GET, 0.3);
const robber = makeHead('robber'); robber.g.position.set(0.42, 1.2, 0.15); GET.userData.bodyG.add(robber.g);
const COP = makeCar('#e6e6e6'); bw(COP); glassify(COP, 0.3);
const cop = makeHead('cop'); cop.g.position.set(-0.42, 1.2, 0.15); COP.userData.bodyG.add(cop.g);
const SIREN = {};
{ const bar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.12, 0.3), STD('#222')); bar.position.set(0, 1.66, 0.1); COP.userData.bodyG.add(bar);
  SIREN.m = [-1, 1].map(s => { const m = new THREE.MeshBasicMaterial({ color: '#555', toneMapped: false }); const l = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.16, 0.26), m); l.position.set(s * 0.3, 1.76, 0.1); COP.userData.bodyG.add(l); return m; });
  SIREN.g = [-1, 1].map(s => { const g = glowSp('#ffffff', 2.2); g.position.set(s * 0.3, 1.8, 0.1); COP.userData.bodyG.add(g); return g; });
  const pT = txt(512, 128, (c, w, h) => { c.fillStyle = '#e6e6e6'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.fillRect(0, 0, w, 26); c.fillRect(0, h - 26, w, 26); c.font = '900 72px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLICE', w / 2, h / 2 + 3); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.5), L('#fff', { map: pT })); p.position.set(s * 0.935, 0.62, 0.1); p.rotation.y = s * PI / 2; COP.userData.bodyG.add(p); } }
const getGlow = [-1, 1].map(s => { const g = glowSp('#ffffff', 0.8); g.position.set(s * 0.6, 0.76, -2.3); GET.userData.bodyG.add(g); return g; });
const copGlow = [-1, 1].map(s => { const g = glowSp('#ffffff', 0.8); g.position.set(s * 0.6, 0.76, -2.3); COP.userData.bodyG.add(g); return g; });
// torn hole in the screen
const HOLE = new THREE.Mesh(new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); const n = 22; for (let i = 0; i < n; i++) { const a = i / n * PI * 2, r = (i % 2 ? 0.72 : 1) * (1 + 0.15 * Math.sin(i * 3.1)); const x = Math.cos(a) * 2.6 * r, y = Math.sin(a) * 1.5 * r; i ? s.lineTo(x, y) : s.moveTo(x, y); } s.closePath(); return s; })()),
  new THREE.MeshBasicMaterial({ color: '#07070a' }));
HOLE.position.set(-6, 3.9, 0.04); HOLE.visible = false; HOLE.userData.noAO = true; scene.add(HOLE);

const trioL = new THREE.PointLight('#fff1d6', 0, 9, 1.0); trioL.position.set(0, 3.2, 32.5); scene.add(trioL);
// ---------------- motion ----------------
const HERO0 = V3(0, 0, 30);
// hook: film cars come out of the screen
function emerge(t, x, tOutT, zStop, tStop) {   // returns {x,y,z,h,pitch}
  const tLand = tOutT + 0.55;
  if (t < tOutT - 0.35) return { x, y: 3.0, z: -3, h: PI, pitch: 0, hidden: true };
  if (t < tLand) { const u = (t - (tOutT - 0.35)) / (tLand - tOutT + 0.35); const z = lerp(-2.6, 8.5, u); const y = lerp(3.0, 0, u * u) + 1.2 * Math.sin(PI * u) * 0.6; return { x, y, z, h: PI, pitch: -0.25 * Math.sin(PI * u) }; }
  const u = clamp((t - tLand) / (tStop - tLand)); const z = lerp(8.5, zStop, easeOut(u)); const bounce = 0.25 * Math.abs(Math.sin((t - tLand) * 9)) * (1 - u);
  return { x: x + 0.4 * Math.sin((t - tLand) * 7) * (1 - u), y: bounce, z, h: PI + 0.25 * Math.sin((t - tLand) * 5) * (1 - u), pitch: 0 };
}
const GET_X = 4.2, COP_X = -4.2, GET_Z0 = 11.0, COP_Z0 = 11.6;
// wrong: hero escape path
const HP = roundedPath([[-2.5, 35.2], [22, 35.2], [22, 70], [-22, 70], [-22, 24], [-6, 6], [-6, -4]], 6);
const PP = roundedPath([[COP_X, COP_Z0], [COP_X, 35.2], [22, 35.2], [22, 70], [-22, 70], [-22, 24], [-6, 6], [-6, -4]], 6);
const nearS = (path, x, z) => { let best = 0, bd = 1e9; for (let s = 0; s < path.len; s += 0.2) { const p = pathAt(path, s); const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = s; } } return best; };
const SH_SCREEN = nearS(HP, -6, 0), SH_STAND = nearS(HP, STAND.x, STAND.z), SH_SNACK = nearS(HP, 0, 70);
const OFFP = nearS(PP, 10, 35.2) - nearS(HP, 10, 35.2);
const tRevEnd = tLights - 0.05;
const heroRev = mono([[tGetOut - 0.1, 0], [tRevEnd, 1]]);
const sH = mono([[tLights, 0], [tBad, 12], [tNow + 0.3, 30], [tRound + 0.2, SH_SNACK], [tPopc + 0.35, SH_STAND], [tCrash + 0.15, SH_SCREEN], [tCrash + 0.6, SH_SCREEN + 8]]);
const lagP = mono([[tLights, 40], [tBad, 20], [tNow, 9], [TOTAL, 8]]);
// right: film cars drive into the empty slots next to you, then back into the screen
const getZR = mono([[tStay + 1.2, GET_Z0], [tStops + 0.15, 30]]);
const copZR = mono([[tStay + 2.2, COP_Z0], [tNext + 0.4, 30]]);
const backZ = mono([[tJump - 0.9, 30], [tJump - 0.1, 13]]);
const spinA = t => ramp(t, tJump - 0.15, tJump + 0.25);
const jumpU = t => clamp((t - (tJump + 0.25)) / (tScreenR + 0.15 - tJump - 0.25));

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const Chase = (back_, up, ahead, fov = 46) => t => { const p = hero.position, h = hero.rotation.y; const fx_ = -Math.sin(h), fz = -Math.cos(h); return [V3(p.x - fx_ * back_, p.y + up, p.z - fz * back_), V3(p.x + fx_ * ahead, p.y + 1.0, p.z + fz * ahead), fov]; };
const Side = (fov = 44) => t => { const p = hero.position, h = hero.rotation.y; const fx_ = -Math.sin(h), fz = -Math.cos(h), rx = Math.cos(h), rz = -Math.sin(h);
  return [V3(p.x + rx * 10 + fx_ * 3, 5.0, p.z + rz * 10 + fz * 3), V3(p.x - fx_ * 5, 0.9, p.z - fz * 5), fov]; };
const camKeys = [
  [0.0, Ac([7, 10, 60], [0, 7.0, 0], 42)],
  [tPop - 0.3, Ac([5, 9, 54], [0, 7.0, 0], 42)],
  ...cut(tPop - 0.2, Ac([0.9, 2.1, 25.2], [0.1, 1.2, 29.5], 38)),
  [tTonight - 0.3, Ac([0.8, 2.0, 25.6], [0.1, 1.2, 29.5], 38)],
  ...cut(tTonight - 0.2, Ac([1.2, 3.3, 37.5], [0, 7.8, 0], 46)),
  [tThen - 0.3, Ac([1.0, 3.1, 36.5], [0, 7.6, 0], 46)],
  ...cut(tThen - 0.2, Ac([13, 4.6, 29], [0.5, 4.4, 3], 42)),
  [tWhat - 0.3, Ac([12, 4.6, 28], [-0.5, 3.4, 4], 42)],
  ...cut(tWhat - 0.25, Ac([0.6, 3.0, 37], [0, 1.4, 11], 42)),
  // wrong
  [tGetOut - 0.3, Ac([0.6, 3.0, 37], [0, 1.4, 11], 42)],
  ...cut(tGetOut - 0.25, Ac([-12, 8.5, 47], [1, 0.5, 32], 42)),
  [tBad - 0.3, Ac([-12, 8.5, 46], [4, 0.5, 34], 42)],
  ...cut(tBad - 0.25, Chase(24, 9, 2, 42)),
  [tRound - 0.3, Chase(24, 9, 2, 42)],
  ...cut(tRound - 0.25, Ac([16, 15, 88], [0, 1, 68], 42)),
  [tThrough - 0.6, Ac([14, 15, 88], [-4, 1, 68], 42)],
  ...cut(tThrough - 0.55, Ac([-17, 5.5, 13], [-22, 1.0, 38], 42)),
  [tCrash - 0.3, Ac([-16.5, 5.5, 13], [-21, 1.0, 34], 42)],
  ...cut(tCrash - 0.35, Ac([3, 4.5, 26], [-6, 4.5, 0], 44)),
  [tInFilm - 0.3, Ac([3, 4.5, 25], [-6, 4.8, 0], 44)],
  ...cut(tInFilm - 0.25, Ac([0, 8.6, 31], [0, 8.4, 0], 50)),
  [tRew0, Ac([0, 8.6, 29], [0, 8.4, 0], 50)],
  // right
  ...cut(tRew1, Ac([0.6, 3.0, 37], [0, 1.4, 11], 42)),
  ...cut(tEngine - 0.25, Ac([0.9, 2.1, 25.2], [0.1, 1.2, 29.5], 38)),
  [tRule - 0.3, Ac([0.8, 2.0, 25.5], [0.1, 1.2, 29.5], 38)],
  ...cut(tRule - 0.25, Ac([0.8, 3.0, 37.5], [0, 1.4, 11], 42)),
  [tStops - 0.6, Ac([0.8, 3.2, 38], [1.5, 1.4, 14], 42)],
  ...cut(tStops - 0.55, Ac([2.1, 9, 16], [2.1, 0.8, 30], 44)),
  [tRobber - 0.3, Ac([2.1, 8.6, 16.5], [2.1, 0.8, 30], 44)],
  ...cut(tRobber - 0.25, Ac([2.1, 1.9, 36.6], [2.1, 1.25, 30], 56)),
  [tH2 - 0.6, Ac([2.1, 1.95, 36.8], [2.1, 1.25, 30], 56)],
  ...cut(tH2 - 0.55, Ac([-2.1, 1.9, 36.6], [-2.1, 1.25, 30], 56)),
  [tHappy - 0.6, Ac([-2.1, 1.95, 36.8], [-2.1, 1.25, 30], 56)],
  ...cut(tHappy - 0.55, Ac([0, 3.7, 42.5], [0, 1.3, 30], 64)),
  [tJump - 0.7, Ac([0, 3.8, 42.8], [0, 1.3, 30], 64)],
  ...cut(tJump - 0.6, Ac([0.8, 6.5, 44], [0, 5.5, 4], 46)),
  [tGoes - 0.3, Ac([0.8, 6.0, 42], [0, 6.5, 0], 46)],
  ...cut(tGoes - 0.25, Ac([0, 8.8, 31], [0, 8.6, 0], 50)),
  [tYouR - 0.1, Ac([0, 8.8, 29], [0, 8.6, 0], 50)],
  ...cut(tYouR - 0.05, Ac([0.9, 2.1, 25.2], [0.1, 1.2, 29.5], 38)),
  [S('right7').start - 0.2, Ac([0.8, 2.0, 25.6], [0.1, 1.2, 29.5], 38)],
  ...cut(S('right7').start - 0.15, Ac([8, 9, 70], [0, 6, 0], 42)),
  [TOTAL, Ac([12, 13, 86], [0, 7, 0], 42)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.error('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- the film (2D canvas on the screen) ----------------
const FW = 1024, FH = 512;
const sx = x => (x + SCW / 2) / SCW * FW, sy = y => (SCY0 + SCH - y) / SCH * FH;   // world (x, y) on the screen -> canvas px
function carSide(c, x, y, s, body, police, who) {   // facing right, (x,y) = ground centre
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = body; c.beginPath(); c.roundRect(-60, -34, 120, 24, 8); c.fill();
  c.beginPath(); c.moveTo(-36, -34); c.lineTo(-24, -56); c.lineTo(18, -56); c.lineTo(34, -34); c.closePath(); c.fill();
  c.fillStyle = '#b8b8b8'; c.beginPath(); c.moveTo(-30, -36); c.lineTo(-21, -52); c.lineTo(-4, -52); c.lineTo(-4, -36); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(0, -36); c.lineTo(0, -52); c.lineTo(15, -52); c.lineTo(28, -36); c.closePath(); c.fill();
  if (who) { c.fillStyle = who === 'robber' ? '#d0d0d0' : who === 'hero' ? '#cfcfcf' : '#dcdcdc'; c.beginPath(); c.arc(9, -44, 7, 0, PI * 2); c.fill();
    if (who === 'robber') { c.fillStyle = '#111'; c.fillRect(2, -47, 14, 4); c.fillStyle = '#eee'; c.fillRect(3, -54, 12, 3); c.fillStyle = '#111'; c.fillRect(3, -57, 12, 3); }
    if (who === 'cop') { c.fillStyle = '#222'; c.fillRect(2, -55, 14, 5); } }
  if (police) { c.fillStyle = '#111'; c.fillRect(-10, -62, 20, 6); c.fillStyle = '#fff'; c.font = '900 11px Inter'; c.textAlign = 'center'; c.fillText('POLICE', -12, -17); }
  c.fillStyle = '#111'; for (const wx of [-36, 36]) { c.beginPath(); c.arc(wx, -10, 11, 0, PI * 2); c.fill(); } c.fillStyle = '#999'; for (const wx of [-36, 36]) { c.beginPath(); c.arc(wx, -10, 5, 0, PI * 2); c.fill(); }
  c.fillStyle = '#fff'; c.fillRect(56, -30, 5, 6); c.restore();
}
function carFront(c, x, y, s, body, police) {   // facing the viewer, (x,y) = ground centre
  c.save(); c.translate(x, y); c.scale(s, s);
  c.fillStyle = '#111'; c.fillRect(-46, -16, 16, 16); c.fillRect(30, -16, 16, 16);
  c.fillStyle = body; c.beginPath(); c.roundRect(-48, -40, 96, 30, 8); c.fill();
  c.beginPath(); c.moveTo(-36, -40); c.lineTo(-28, -64); c.lineTo(28, -64); c.lineTo(36, -40); c.closePath(); c.fill();
  c.fillStyle = '#9a9a9a'; c.beginPath(); c.moveTo(-31, -42); c.lineTo(-25, -60); c.lineTo(25, -60); c.lineTo(31, -42); c.closePath(); c.fill();
  c.fillStyle = '#d0d0d0'; c.beginPath(); c.arc(-12, -50, 7, 0, PI * 2); c.fill();
  if (!police) { c.fillStyle = '#111'; c.fillRect(-20, -53, 16, 4); c.fillStyle = '#eee'; c.fillRect(-19, -60, 14, 3); } else { c.fillStyle = '#222'; c.fillRect(-19, -60, 14, 5); c.fillStyle = '#111'; c.fillRect(-14, -70, 28, 6); }
  c.fillStyle = '#fff'; c.shadowColor = '#fff'; c.shadowBlur = 14; c.beginPath(); c.arc(-32, -27, 7, 0, PI * 2); c.arc(32, -27, 7, 0, PI * 2); c.fill(); c.shadowBlur = 0;
  c.fillStyle = '#333'; c.fillRect(-18, -30, 36, 8); c.restore();
}
function street(c, t, speed = 1) {
  const g = c.createLinearGradient(0, 0, 0, FH); g.addColorStop(0, '#6a6a6a'); g.addColorStop(0.55, '#bdbdbd'); g.addColorStop(1, '#8a8a8a'); c.fillStyle = g; c.fillRect(0, 0, FW, FH);
  const off = (t * 260 * speed) % 220;
  for (let k = -1; k < 7; k++) { const bx = k * 220 - off; const hh = 140 + 90 * hash(Math.floor((k * 220 - off + t * 260 * speed) / 220) + 3);
    c.fillStyle = '#4a4a4a'; c.fillRect(bx, 330 - hh, 180, hh); c.fillStyle = '#7a7a7a'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) if ((i + j + k) % 3) c.fillRect(bx + 18 + i * 42, 330 - hh + 16 + j * 34, 22, 18); }
  c.fillStyle = '#3a3a3a'; c.fillRect(0, 330, FW, 182); c.fillStyle = '#d8d8d8'; const o2 = (t * 700 * speed) % 120; for (let x = -o2; x < FW; x += 120) c.fillRect(x, 420, 60, 8);
}
function credits(c, t, t0, lines, holdLine, tHold) {
  c.fillStyle = '#060606'; c.fillRect(0, 0, FW, FH); c.textAlign = 'center'; c.textBaseline = 'middle';
  const sp = 70; const hold = holdLine * sp + 520 - 256; let yScroll = hold * clamp((t - t0) / (tHold - t0));
  lines.forEach((ln, i) => { const y = 520 + i * sp - yScroll; if (y < -60 || y > FH + 60) return; c.fillStyle = '#f2f2f2'; c.font = `900 ${ln.big ? 72 : 36}px Inter`; c.fillText(ln.t, FW / 2, y); });
}
function grain(c, t) {
  const f = Math.floor(t * 24); c.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 40; i++) { c.fillRect(hash(f * 97 + i) * FW, hash(f * 31 + i) * FH, 2 + 2 * hash(i + f), 2); }
  c.fillStyle = 'rgba(0,0,0,0.35)'; if (hash(f) > 0.5) c.fillRect(hash(f + 7) * FW, 0, 2, FH);
  const v = c.createRadialGradient(FW / 2, FH / 2, FH * 0.35, FW / 2, FH / 2, FW * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.55)'); c.fillStyle = v; c.fillRect(0, 0, FW, FH);
}
const CRED_W = [{ t: 'THE END', big: true }, { t: '' }, { t: 'STARRING' }, { t: 'YOU', big: true }, { t: '(THE RED CAR)' }, { t: '' }, { t: 'EXAM: FAILED' }];
const CRED_R = [{ t: 'THE END', big: true }, { t: '' }, { t: 'THE ROBBER ..... HIMSELF' }, { t: 'THE POLICE ..... THEMSELVES' }, { t: '' }, { t: 'POPCORN BY' }, { t: 'YOU', big: true }, { t: '(ROW 2, THE RED CAR)' }];
function drawFilm(t, right) {
  const c = fx; c.save();
  if (!right) {
    if (t < tCrash + 0.15) {
      street(c, t, t < tThen ? 1 : 0.4);
      if (t < tThen + 0.2) { const k = t / (tThen + 0.2); const gx = lerp(380, 700, k) + 30 * Math.sin(t * 2.3), px = gx - 260 - 40 * Math.sin(t * 1.7);
        carSide(c, gx, 440, 1.7, '#262626', false, 'robber'); carSide(c, px, 445, 1.7, '#e6e6e6', true, 'cop');
        if (Math.floor(t * 6) % 2) { c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(px - 10, 445 - 105, 12, 0, PI * 2); c.fill(); } }
      else {
        // getaway car turns towards the audience and grows
        if (t < tOut - 0.33) { const u = clamp((t - tThen - 0.2) / (tOut - 0.33 - tThen - 0.2)); const s = lerp(0.6, 1.0, u) * (1 + 2.2 * u * u);
          carFront(c, lerp(560, sx(GET_X), u), lerp(400, sy(3.1), u), s * 0.8, '#262626', false); }
        if (t < tPolice - 0.18) { const u = clamp((t - tOut) / (tPolice - 0.18 - tOut)); const s = lerp(0.55, 1.0, u) * (1 + 2.2 * u * u);
          if (t > tOut - 0.3) carFront(c, lerp(470, sx(COP_X), u), lerp(398, sy(3.1), u), s * 0.8, '#e6e6e6', true);
          else carSide(c, 300, 445, 1.7, '#e6e6e6', true, 'cop'); }
      }
    } else if (t < tCredW - 0.1) {
      street(c, t, 1); const k = (t - tCrash) / (tCredW - tCrash); carSide(c, lerp(200, 760, k), 440, 1.7, '#8a8a8a', false, 'hero'); carSide(c, lerp(-80, 480, k), 445, 1.7, '#e6e6e6', true, 'cop');
    } else credits(c, t, tCredW - 0.1, CRED_W, 3, tYouW - 0.1);
  } else {
    if (t < tScreenR) { street(c, t, 0.15); }
    else if (t < tEnd - 0.2) { street(c, t, 1); const k = (t - tScreenR) / (tEnd - tScreenR); const gx = lerp(560, 860, k), px = gx - 270;
      carSide(c, gx, 440, 1.7, '#262626', false, 'robber'); carSide(c, px, 445, 1.7, '#e6e6e6', true, 'cop'); }
    else credits(c, t, tEnd - 0.2, CRED_R, 6, tYouR - 0.1);
  }
  grain(c, t);
  c.restore(); filmT.needsUpdate = true;
}

// ---------------- update ----------------
let screen = {};
function placeG(car, p) { car.position.set(p.x, p.y || 0, p.z); car.rotation.set(p.pitch || 0, p.h, p.roll || 0, 'YXZ'); }
function spinW(car, key) { const u = car.userData; const pv = u[key] ?? car.position.clone(); const d = car.position.distanceTo(pv); const fwd = -Math.sin(car.rotation.y) * (car.position.x - pv.x) - Math.cos(car.rotation.y) * (car.position.z - pv.z); if (d < 3) u.spin = (u.spin || 0) - Math.sign(fwd) * d / 0.34; u[key] = car.position.clone(); u.wheels.forEach(w => w.rotation.x = u.spin || 0); }
const tmpV = new THREE.Vector3();
function lookHead(head, target, k = 1) { const w = head.g.getWorldPosition(new THREE.Vector3()); const pw = head.g.parent.getWorldQuaternion(new THREE.Quaternion()); const d = target.clone().sub(w).applyQuaternion(pw.invert()); const ya = Math.atan2(-d.x, -d.z); head.g.rotation.y = lerp(0, clamp(ya, -1.5, 1.5), k); }
function update(t) {
  const right = isRight(t);
  drawFilm(t, right);
  const fl = 0.85 + 0.15 * Math.sin(t * 17) * Math.sin(t * 5.3);
  filmLight.intensity = 34 * fl;
  // ---------- hero ----------
  let hp = { x: HERO0.x, y: 0, z: HERO0.z, h: 0, pitch: 0 };
  let heroVis = true;
  if (!right && t > tGetOut - 0.1) {
    if (t < tLights) { const u = heroRev(t); const a = PI / 2 * ease(clamp((u - 0.35) / 0.65)); hp = { x: lerp(0, -2.5, ease(clamp((u - 0.4) / 0.6))), y: 0, z: lerp(30, 35.2, ease(clamp(u / 0.75))), h: -a, pitch: 0 }; }
    else { const s = sH(t); const p = pathAt(HP, s); hp = { x: p.x, y: 0, z: p.z, h: p.h, pitch: 0 };
      if (p.z < 8 && s < SH_SCREEN + 1) { const u = clamp((8 - p.z) / 8); hp.y = 3.4 * Math.sin(u * PI / 2); hp.pitch = 0.25 * (1 - u); }
      if (s > SH_SCREEN - 0.5) heroVis = false; }
  }
  placeG(hero, hp); hero.visible = heroVis; spinW(hero, 'pv');
  // lights
  const lightsOn = !right && t > tLights - 0.05;
  ud.hl.emissiveIntensity = lightsOn ? 2.0 : 0.0; heroGlow.forEach(g => g.material.opacity = lightsOn ? 0.8 : 0); heroBeam.intensity = lightsOn ? 40 : 0;
  ud.tl.emissiveIntensity = !right && t > tGetOut - 0.1 && t < tLights ? 1.5 : 0.15;
  // bucket + driver
  const bucketTop = BUCKET.userData.top; bucketTop.visible = !(right && t > tH2 + 0.3);
  bucketTop.scale.setScalar(right && t > tH1 ? 0.8 : 1);
  // ---------- film cars ----------
  let gp = emerge(t, GET_X, tOut, GET_Z0, tPolice - 0.1), cp = emerge(t, COP_X, tPolice + 0.15, COP_Z0, tWhat - 0.2);
  if (!right) {
    if (t > tLights) { const sp = Math.max(0, Math.min(sH(t) + OFFP - lagP(t), SH_SCREEN + OFFP - 7)); const p = pathAt(PP, sp); cp = { x: p.x, y: 0, z: p.z, h: p.h, pitch: 0 }; if (sp < 0.5) cp.h = PI; }
  } else {
    gp = { x: GET_X, y: 0, z: getZR(t), h: PI, pitch: 0 }; cp = { x: COP_X, y: 0, z: copZR(t), h: PI, pitch: 0 };
    if (t > tJump - 0.9) { for (const [q, X, dl] of [[gp, GET_X, 0], [cp, COP_X, 0.12]]) { const tt = t - dl; q.z = backZ(tt); q.h = PI - PI * spinA(tt);
        const u = jumpU(tt); if (u > 0) { q.z = lerp(13, -3, u); q.y = 3.4 * Math.sin(Math.min(1, u * 1.25) * PI / 2); q.pitch = -0.2 * (1 - u); q.h = 0; q.x = X; } } }
  }
  placeG(GET, gp); placeG(COP, cp); GET.visible = !gp.hidden && !(gp.z < -0.4); COP.visible = !cp.hidden && !(cp.z < -0.4);
  spinW(GET, 'pv'); spinW(COP, 'pv');
  const getLights = !(right && t > tStops + 0.4); const copLights = !(right && t > tNext + 0.8);
  GET.userData.hl.emissiveIntensity = getLights ? 1.5 : 0; getGlow.forEach(g => g.material.opacity = getLights && GET.visible ? 0.7 : 0);
  COP.userData.hl.emissiveIntensity = copLights ? 1.5 : 0; copGlow.forEach(g => g.material.opacity = copLights && COP.visible ? 0.7 : 0);
  const sirenOn = COP.visible && !(right && t > tNext + 0.8 && t < tJump - 0.9);
  SIREN.m.forEach((m, i) => { const on = sirenOn && (Math.floor(t * 6) + i) % 2 === 0; m.color.set(on ? '#ffffff' : '#555555'); SIREN.g[i].material.opacity = on ? 0.9 : 0; });
  trioL.intensity = right && t > tStops - 0.8 && t < tJump - 0.6 ? 9 : 0;
  // ---------- heads ----------
  hero.updateMatrixWorld(true); GET.updateMatrixWorld(true); COP.updateMatrixWorld(true);
  const bucketW = BUCKET.getWorldPosition(new THREE.Vector3()).add(V3(0, 0.3, 0));
  // robber
  const stare = right ? win(t, tRobber - 0.2, tH1 + 0.4, 0.2) : 0;
  const happy = right ? ramp(t, tH1 + 0.3, tH1 + 0.6) : 0, happyC = right ? ramp(t, tH2 + 0.3, tH2 + 0.6) : 0;
  const camP = cam(t).p; lookHead(robber, right && t > tHappy - 0.4 ? camP : right && t > tStops ? bucketW : camP, right && t > tStops ? 1 : 0.0);
  robber.P.eyes.forEach(e => { const k = 1 + 0.8 * stare; e.w.scale.setScalar(k); e.p.position.z = -0.245 - 0.04 * stare; e.p.scale.setScalar(1 + 0.3 * stare); });
  robber.P.open.visible = stare > 0.3 || (!right && t > tWhat); robber.P.mouth.visible = !robber.P.open.visible;
  robber.P.mouth.rotation.z = happy > 0.5 ? PI : 0;
  const leanK = right ? Math.max(stare, win(t, tH1 - 0.3, tJump - 0.8, 0.3)) : 0; robber.g.position.x = 0.42 + 0.5 * leanK;
  const leanC = right ? win(t, tH2 - 0.4, tJump - 0.8, 0.3) : 0; cop.g.position.x = -0.42 - 0.5 * leanC;
  lookHead(cop, right && t > tHappy - 0.4 ? camP : right && t > tNext ? bucketW : camP, right && t > tNext ? 1 : 0);
  cop.P.mouth.rotation.z = happyC > 0.5 ? PI : 0; cop.P.open.visible = right && win(t, tH2 - 0.3, tH2 + 0.3, 0.1) > 0.5; cop.P.mouth.visible = !cop.P.open.visible;
  // hero driver: looks at the screen, then at the robber/cop
  { let target = V3(0, 8, 0); if (right && t > tStops - 0.2 && t < tH2 - 0.4) target = GET.position.clone().add(V3(0, 1.2, 0)); if (right && t >= tH2 - 0.4 && t < tHappy) target = COP.position.clone().add(V3(0, 1.2, 0)); if (right && t > tHappy) target = cam(t).p.clone();
    lookHead(heroH, target, 1); heroH.P.mouth.rotation.z = right && t > tShare ? PI : 0; heroH.P.open.visible = !right && t > tOut && t < tLights + 0.3; heroH.P.mouth.visible = !heroH.P.open.visible; }
  // ---------- popcorn throws ----------
  POPT.count = 0;
  if (right) { const throwTo = (t0, head, base) => { for (let i = 0; i < 10; i++) { const u = clamp((t - t0 - i * 0.035) / 0.55); if (u <= 0 || u >= 1) continue; const dst = head.g.getWorldPosition(new THREE.Vector3()).add(V3(0, -0.06, 0));
        const p = bucketW.clone().lerp(dst, u); p.y += 0.9 * Math.sin(PI * u) + 0.08 * (hash(i + base) - 0.5); p.x += 0.1 * (hash(i + base + 9) - 0.5) * Math.sin(PI * u);
        _m.compose(p, _q.setFromEuler(_e.set(u * 9 + i, u * 7, 0)), _s.setScalar(0.055)); POPT.setMatrixAt(POPT.count++, _m); } };
    throwTo(tH1 - 0.15, robber, 0); throwTo(tH2 - 0.15, cop, 50); }
  POPT.instanceMatrix.needsUpdate = true;
  // ---------- popcorn stand explosion ----------
  const tBoom = (() => { let lo = tRound, hi = tCrash; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (sH(m) < SH_STAND - 1.2) lo = m; else hi = m; } return hi; })();
  const boom = !right && t > tBoom;
  standG.visible = !boom;
  POPX.count = 0;
  if (boom) { const age = t - tBoom; for (let i = 0; i < 220; i++) { const a = hash(i) * PI * 2, v = 3 + 7 * hash(i + 3), vy = 4 + 7 * hash(i + 5); const tt = Math.min(age, 2.5);
      let y = 1.8 + vy * tt - 4.9 * tt * tt; const p = V3(STAND.x + Math.cos(a) * v * tt * 0.8, Math.max(0.08, y), STAND.z + Math.sin(a) * v * tt * 0.8 - 2.5 * tt);
      _m.compose(p, _q.setFromEuler(_e.set(i + age * 5, i * 2, 0)), _s.setScalar(0.09 + 0.05 * hash(i + 11))); POPX.setMatrixAt(POPX.count++, _m); } }
  POPX.instanceMatrix.needsUpdate = true;
  SPLINT.forEach((m, i) => { m.visible = boom; if (boom) { const age = Math.min(t - tBoom, 2.0), a = hash(i + 40) * PI * 2, v = 4 + 4 * hash(i + 41); m.position.set(STAND.x + Math.cos(a) * v * age, Math.max(0.06, 1.5 + 6 * age - 4.9 * age * age), STAND.z + Math.sin(a) * v * age); m.rotation.set(age * 6 * hash(i), age * 5, age * 4 * hash(i + 2)); } });
  HOLE.visible = !right && t > tCrash + 0.05 && t > tBoom;
  // ---------- camera ----------
  const c = cam(t); camera.fov = c.fov; camera.near = 0.2; camera.far = 2500; camera.updateProjectionMatrix();
  const shake = !right ? win(t, tCrash, tCrash + 0.4, 0.06) + win(t, tBoom, tBoom + 0.3, 0.06) * 0.8 + win(t, tOut - 0.05, tOut + 0.6, 0.06) * 0.5 : win(t, tScreenR - 0.1, tScreenR + 0.3, 0.06) * 0.5;
  applyCam(c, t, shake > 0.02 ? 0.08 * shake : 0);
  camera.updateMatrixWorld(true);
  screen = { bucket: project(bucketW), robber: project(robber.g.getWorldPosition(new THREE.Vector3())), car: project(hero.position.clone().add(V3(0, 1, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, a, b, r = 90, col = YEL) { const al = win(gT, a, b, 0.15); if (al <= 0 || !p || !p.ok) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.8 + 0.2 * back((gT - a) / 0.3)), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('DRIVE-IN CINEMA', '#3949ab', tDrive - 0.1, tFri - 0.15, 56);
    P_('FRIDAY NIGHT', '#3949ab', tFri - 0.1, tPop - 0.15, 58);
    P_('POPCORN ON THE DASHBOARD', '#c62828', tPop - 0.1, tTonight - 0.15, 46);
    ringAt(screen.bucket, tPop, tTonight - 0.2, 90);
    P_("TONIGHT'S FILM: A CAR CHASE", '#212121', tTonight - 0.1, tThen - 0.15, 46);
    P_('THE GETAWAY CAR...', '#212121', tThen - 0.1, tOut - 0.2, 54);
    P_('...DRIVES OUT OF THE SCREEN!', RED, tOut - 0.15, tPolice - 0.2, 46, iconWarn);
    P_('AND THE POLICE!', '#212121', tPolice - 0.15, tWhat - 0.1, 56, iconWarn);
    P_('GET OUT OF HERE!', RED, tGetOut - 0.15, tLights - 0.1, 58, iconX);
    P_('LIGHTS ON, FULL THROTTLE', RED, tLights - 0.1, tBad - 0.1, 50, iconX);
    P_('BAD IDEA', RED, tBad - 0.1, tNow - 0.1, 62, iconX);
    P_("NOW YOU'RE IN THE CHASE", RED, tNow - 0.1, tRound - 0.15, 52, iconWarn);
    P_('ROUND THE SNACK BAR', RED, tRound - 0.1, tThrough - 0.6, 54);
    P_('THROUGH THE POPCORN STAND', RED, tThrough - 0.55, tCrash - 0.35, 46, iconX);
    floatText('POP! POP! POP!', W / 2, 820, t, tStand - 0.3, tStand + 0.8, 110, YEL, -0.05);
    floatText('CRASH!', W / 2, 820, t, tCrash - 0.05, tCrash + 0.9, 150, YEL, 0.06);
    P_("NOW YOU'RE IN THE FILM", RED, tInFilm - 0.1, tBlack - 0.15, 52, iconX);
    P_('IN BLACK AND WHITE', '#212121', tBlack - 0.1, tCredW - 0.1, 54);
    P_('STARRING: YOU', RED, tStar - 0.1, tRew0, 58, iconX);
  } else {
    P_('STAY PARKED', GREEN, tStay - 0.15, tEngine - 0.1, 60, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHead - 0.1, 60, iconCheck);
    P_('HEADLIGHTS OFF', GREEN, tHead - 0.1, tRule - 0.1, 58, iconCheck);
    P_('THE RULE AT THE DRIVE-IN', GREEN, tRule - 0.1, tStops - 0.6, 48, iconCheck);
    P_('IT STOPS RIGHT NEXT TO YOU', '#212121', tStops - 0.55, tRobber - 0.25, 46);
    P_('THE ROBBER STARES...', '#212121', tRobber - 0.2, tStares + 0.4, 52);
    P_('...AT YOUR POPCORN', '#c62828', tStares + 0.4, tShare - 0.1, 52);
    ringAt(screen.bucket, tStares + 0.4, tShare - 0.1, 80);
    P_('SHARE IT', GREEN, tShare - 0.1, tH1 - 0.15, 62, iconHeart);
    P_('A HANDFUL FOR HIM', GREEN, tH1 - 0.1, tH2 - 0.55, 54, iconCheck);
    P_('A HANDFUL FOR THE POLICE', GREEN, tH2 - 0.5, tHappy - 0.6, 48, iconCheck);
    P_("EVERYONE'S HAPPY", '#ec407a', tHappy - 0.55, tJump - 0.6, 56, iconHeart);
    P_('BACK INTO THE SCREEN', GREEN, tJump - 0.55, tGoes - 0.3, 54, iconCheck);
    P_('THE CHASE GOES ON', '#212121', tGoes - 0.25, tEnd - 0.2, 54);
    P_('THE CREDITS SAY...', GREEN, tCred - 0.15, tYouR - 0.1, 54, iconCheck);
    P_('POPCORN BY: YOU', GREEN, tYouR - 0.05, S('right7').start - 0.1, 56, iconHeart);
  }
}
window.dbg = { hero, camera, GET, COP };
start(update, hud);
