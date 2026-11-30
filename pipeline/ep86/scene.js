// Episode 81: Saturday, the car park is full, free spaces only on the top floor – you drive into the car lift.
// Floor two, floor three, floor twenty... but the car park only has three floors.
// wrong: press every button -> every button means faster: through the clouds, past a jumbo jet (passengers wave)
//        -> ding, top floor: the Moon. Parking is free, but the walk home is a little long.
// right: stay calm, engine off, handbrake on, honk long and loud down the shaft -> the lift attendant at the bottom wakes up,
//        he fell asleep with his elbow on the UP button -> oops, elbow off, the lift stops and comes back down gently
//        -> ding, floor three, the last free space -> perfect parking; the attendant yawns ... and the next car goes up. And up.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, applyCam, grassMat, makeLandscape, sideExtrude,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, hemi, sun,
  asphaltMat, _m, _q, _v, _s, _c, _e
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const SKY0 = new THREE.Color('#9fd2f4'), SKYHI = new THREE.Color('#2d55b0'), BLACK = new THREE.Color('#000000');
scene.background = SKY0.clone(); scene.fog = new THREE.Fog(SKY0.clone(), 260, 1150);
const HEMI0 = hemi.intensity, SUN0 = sun.intensity, SUNC0 = sun.color.clone();

// ---------------- timing ----------------
const tSat = WT('hook1', 'Saturday'), tFull = WT('hook1', 'full'), tFree = WT('hook1', 'Free'), tTop = WT('hook1', 'top');
const tSo = WT('hook2', 'So'), tLift = WT('hook2', 'lift'), tF2 = WT('hook2', 'Floor', 0), tF3 = WT('hook2', 'Floor', 1), tF20 = WT('hook2', 'Floor', 2), tBut = WT('hook2', 'But'), tOnly = WT('hook2', 'only'), tWhat = WT('hook2', 'What');
const tPress = WT('wrong1', 'press'), tEvery = WT('wrong1', 'every'), tMake = WT('wrong1', 'Make');
const tBad = WT('wrong2', 'Bad'), tFaster = WT('wrong2', 'faster'), tUp = WT('wrong2', 'Up'), tClouds = WT('wrong2', 'clouds'), tPast = WT('wrong2', 'Past'), tJumbo = WT('wrong2', 'jumbo'), tPass = WT('wrong2', 'passengers'), tWave = WT('wrong2', 'wave');
const tDing = WT('wrong3', 'Ding'), tMoon = WT('wrong3', 'Moon'), tParking = WT('wrong3', 'Parking'), tFreeW = WT('wrong3', 'free'), tWalk = WT('wrong3', 'walk'), tLong = WT('wrong3', 'long');
const tCalm = WT('right2', 'Stay'), tEngine = WT('right2', 'Engine'), tHand = WT('right2', 'Handbrake'), tHonk = WT('right2', 'honk'), tLoud = WT('right2', 'loud'), tShaft = WT('right2', 'shaft');
const tDown = WT('right3', 'Down'), tAtt = WT('right3', 'attendant'), tWakes = WT('right3', 'wakes'), tFell = WT('right3', 'fell'), tElbow = WT('right3', 'elbow'), tUPb = WT('right3', 'up', 1);
const tOops = WT('right4', 'Oops'), tElbOff = WT('right4', 'Elbow'), tStops = WT('right4', 'stops'), tComes = WT('right4', 'comes'), tGently = WT('right4', 'gently');
const tDingR = WT('right5', 'Ding'), tF3R = WT('right5', 'Floor'), tLast = WT('right5', 'last');
const tPerfect = WT('right6', 'Perfect'), tBehind = WT('right6', 'Behind'), tYawns = WT('right6', 'yawns'), tNext = WT('right6', 'next'), tUp1 = WT('right6', 'up', 0), tAndUp = WT('right6', 'And', 1);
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
const DECK = [0, 3.2, 6.4, 9.6];           // deck top heights (ground, 1, 2, 3 = roof)
const BX0 = -30, BX1 = 10.5, BZ = 20;      // building footprint
const TX = 15, TH = 3.9;                   // tower centre x, half width
const ROOF = DECK[3];
makeLandscape({ avoid: (x, z) => (x > -70 && x < 90 && z > -60 && z < 60) || (x > -70 && x < 320 && Math.abs(z) < 40), fieldAvoid: (x, z, w, d) => Math.abs(x) < 150 + w / 2 && Math.abs(z) < 120 + d / 2, seed: 81, trees: 1400 });
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(BX0 - 8, 60, -BZ - 8, BZ + 8, roadM, 0.04, 30);          // apron around the car park
plane(10, 330, -4.5, 4.5, roadM, 0.045, 30);                     // access road along x
plane(40, 48, -330, 330, roadM, 0.045, 30);                      // cross street
{ const dash = new THREE.PlaneGeometry(3, 0.15); dash.rotateX(-PI / 2); const list = []; for (let x = 52; x < 330; x += 7) list.push([x, 0]); for (let z = -326; z < 326; z += 7) if (Math.abs(z) > 6) list.push([44, z, 1]);
  const im = new THREE.InstancedMesh(dash, mk, list.length); list.forEach(([x, z, r], i) => { _m.makeRotationY(r ? PI / 2 : 0).setPosition(x, 0.06, z); im.setMatrixAt(i, _m); }); scene.add(im); }
// town houses along the access road and the cross street
const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b7a93'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(22 + i * 80, 30 + j * 78, 50, 52); });
const hcols = ['#f1c27d', '#e8a87c', '#d5e1df', '#f6e3b4', '#c9d6a3', '#e9b7b0', '#b8cfe0', '#f2d0a4'];
function house(x, z, ry, R) { const w = 8 + R() * 4, h = 6 + R() * 6, d = 9, col = hcols[(R() * hcols.length) | 0];
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(col, { map: winT })); m.position.y = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.3, 0); sh.lineTo(d / 2 + 0.3, 0); sh.lineTo(0, 3); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.4, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.4) / 2); rg.rotateY(PI / 2);
  const rf = new THREE.Mesh(rg, L('#a9533a')); rf.position.y = h; rf.castShadow = true; g.add(rf); return w; }
{ const R = rng(3); for (const s of [-1, 1]) { let x = 62; while (x < 300) { const w = house(x, s * 13, 0, R); x += w + 1.5; } }
  for (const s of [-1, 1]) { let z = 30; while (z < 300) { house(s > 0 ? 57 : 31, s * 0 + z, PI / 2, R); house(s > 0 ? 57 : 31, -z, PI / 2, R); z += 12; } } }

// ---------------- car park ----------------
const conc = L('#c9c4ba'), concD = L('#a9a499'), paint = L('#2f6fd6');
for (let k = 1; k < 4; k++) { const y = DECK[k];
  const s = box(BX1 - BX0, 0.45, 2 * BZ, conc, (BX0 + BX1) / 2, y - 0.225, 0, true, true);
  box(BX1 - BX0 + 0.1, 0.18, 2 * BZ + 0.1, paint, (BX0 + BX1) / 2, y - 0.5, 0, false, true);       // blue stripe under each deck edge
  // parapets (roof: gap at the lift)
  const ph = 1.0;
  box(BX1 - BX0, ph, 0.25, concD, (BX0 + BX1) / 2, y + ph / 2, BZ - 0.12, true, true);
  box(BX1 - BX0, ph, 0.25, concD, (BX0 + BX1) / 2, y + ph / 2, -BZ + 0.12, true, true);
  box(0.25, ph, 2 * BZ, concD, BX0 + 0.12, y + ph / 2, 0, true, true);
  if (k < 3) box(0.25, ph, 2 * BZ, concD, BX1 - 0.12, y + ph / 2, 0, true, true);
  else { box(0.25, ph, BZ - 4.0, concD, BX1 - 0.12, y + ph / 2, (BZ + 4.0) / 2, true, true); box(0.25, ph, BZ - 4.0, concD, BX1 - 0.12, y + ph / 2, -(BZ + 4.0) / 2, true, true); }
}
{ const pts = []; for (let x = BX0 + 2; x < BX1; x += 8) for (let z = -BZ + 2; z < BZ; z += 9) pts.push([x, z]);
  const colG = new THREE.BoxGeometry(0.6, ROOF, 0.6); const im = new THREE.InstancedMesh(colG, concD, pts.length); pts.forEach(([x, z], i) => { _m.makeTranslation(x, ROOF / 2, z); im.setMatrixAt(i, _m); }); im.castShadow = true; im.receiveShadow = true; scene.add(im); }
// level labels on the facade facing the lift
for (let k = 1; k < 4; k++) { const tx = txt(512, 160, (c, w, h) => { c.fillStyle = '#2f6fd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k < 3 ? `LEVEL ${k}` : 'TOP', w / 2, h / 2 + 6); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), L('#fff', { map: tx })); p.position.set(BX1 + 0.02, DECK[k] - 1.35 + (k === 0 ? 0 : 0), -7.5); p.rotation.y = PI / 2; scene.add(p);
  const p2 = p.clone(); p2.position.z = 7.5; scene.add(p2); }
// "P FULL" sign on the facade
{ const tx = txt(1024, 512, (c, w, h) => { c.fillStyle = '#0b3c8c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 380px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 230, h / 2 + 20);
  c.fillStyle = '#111'; c.fillRect(430, 120, 540, 270); c.fillStyle = '#ff2a2a'; c.font = '900 190px Inter'; c.fillText('FULL', 700, 262); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); p.position.set(BX1 + 0.4, 5.0, 14); p.rotation.y = PI / 2; scene.add(p);
  box(0.3, 4.8, 9.3, L('#0a2a60'), BX1 + 0.22, 5.0, 14, false, true); }
// bay lines on the roof + stair house
{ const lineG = new THREE.PlaneGeometry(5.2, 0.14); lineG.rotateX(-PI / 2); const list = [];
  for (let z = -BZ + 2; z <= BZ - 2; z += 2.9) { list.push([BX1 - 3.3, z]); list.push([BX0 + 3.3, z]); }
  for (let k = 1; k < 3; k++) for (let z = -BZ + 2; z <= BZ - 2; z += 2.9) list.push([BX1 - 3.3, z, DECK[k]]);
  const im = new THREE.InstancedMesh(lineG, mk, list.length); list.forEach(([x, z, y], i) => { _m.makeTranslation(x, (y ?? ROOF) + 0.03, z + 1.45); im.setMatrixAt(i, _m); }); scene.add(im); }
{ const sh = box(5, 3.2, 5, L('#d9d3c6'), BX0 + 6, ROOF + 1.6, -BZ + 5, true, true);
  const tx = txt(256, 96, (c, w, h) => { c.fillStyle = '#1b8a3a'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EXIT', w / 2, h / 2 + 4); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); p.position.set(BX0 + 8.52, ROOF + 2.6, -BZ + 5); p.rotation.y = PI / 2; scene.add(p); }
// parked cars (instanced-free, a limited number)
const PARK_COLS = ['#e53935', '#43a047', '#fdd835', '#fb8c00', '#8e24aa', '#eceff1', '#546e7a', '#00897b', '#3949ab', '#6d4c41'];
const BAY_Z = []; for (let z = -BZ + 2; z <= BZ - 2; z += 2.9) BAY_Z.push(z + 2.9 / 2);
const FREE_Z = BAY_Z.reduce((a, b) => Math.abs(b) < Math.abs(a) ? b : a);   // bay right in front of the lift
{ let n = 0; const R = rng(9);
  for (let k = 1; k < 4; k++) for (const z of BAY_Z) { if (z > BZ - 1.5) continue; if (k === 3 && Math.abs(z - FREE_Z) < 0.1) continue; if (k < 3 && R() < 0.2) continue;
    const c = makeCar(PARK_COLS[(n++ * 7 + k) % PARK_COLS.length]); c.position.set(BX1 - 3.4, DECK[k], z); c.rotation.y = PI / 2 + (R() - 0.5) * 0.05; }
  for (const z of BAY_Z) { if (R() < 0.35) continue; const c = makeCar(PARK_COLS[(n++ * 3) % PARK_COLS.length]); c.position.set(BX0 + 3.4, ROOF, z); c.rotation.y = -PI / 2; }
  for (const z of [-14, -8.5, -3, 8, 13.5]) { const c = makeCar(PARK_COLS[(n++ * 5) % PARK_COLS.length]); c.position.set(BX1 - 3.4, 0, z); c.rotation.y = PI / 2; } }
// road sign for the lift
{ const tx = txt(768, 512, (c, w, h) => { c.fillStyle = '#0b3c8c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28);
    c.fillStyle = '#fff'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAR LIFT', w / 2, 120); c.fillStyle = '#ffd60a'; c.font = '900 74px Inter'; c.fillText('FREE SPACES:', w / 2, 260); c.fillText('TOP FLOOR ⬆', w / 2, 360); });
  const g = new THREE.Group(); g.position.set(31, 0, -7.0); g.rotation.y = PI / 2 - 0.35; scene.add(g);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.8), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); p.position.y = 3.6; g.add(p);
  const bk = new THREE.Mesh(new THREE.BoxGeometry(4.3, 2.9, 0.1), L('#555')); bk.position.set(0, 3.6, -0.07); g.add(bk);
  for (const s of [-1, 1]) { const po = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), STD('#888')); po.position.set(s * 1.6, 1.2, -0.1); po.castShadow = true; g.add(po); } }

// ---------------- the lift ----------------
const LIFT = new THREE.Group(); LIFT.position.set(TX, 0, 0); scene.add(LIFT);
const yel = STD('#f6b800', { roughness: 0.45, metalness: 0.3 }), steel = STD('#4a5058', { roughness: 0.5, metalness: 0.5 }), dark = STD('#24272b', { roughness: 0.7 });
const posts = [];
for (const [x, z] of [[-TH, -TH], [TH, -TH], [-TH, TH], [TH, TH]]) { const g = new THREE.CylinderGeometry(0.2, 0.2, 1, 8); g.translate(0, 0.5, 0); const p = new THREE.Mesh(g, yel); p.position.set(x, 0, z); p.castShadow = true; LIFT.add(p); posts.push(p); }
const LEV = 3.2, MAXLEV = 300;
const beamH = new THREE.BoxGeometry(2 * TH, 0.16, 0.16), diag = new THREE.BoxGeometry(0.1, Math.hypot(2 * TH, LEV), 0.1);
const BEAMS = new THREE.InstancedMesh(beamH, yel, MAXLEV * 4), DIAGS = new THREE.InstancedMesh(diag, yel, MAXLEV * 4);
{ const da = Math.atan2(2 * TH, LEV);
  for (let k = 0; k < MAXLEV; k++) { const y = k * LEV + LEV;
    for (let s = 0; s < 4; s++) { const ry = s * PI / 2; const ox = [0, TH, 0, -TH][s], oz = [TH, 0, -TH, 0][s];
      _m.compose(_v.set(ox, y, oz), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(1, 1, 1)); BEAMS.setMatrixAt(k * 4 + s, _m);
      _m.compose(_v.set(ox * 1.01, y - LEV / 2, oz * 1.01), _q.setFromEuler(_e.set(0, ry, (k % 2 ? 1 : -1) * da, 'YXZ')), _s.set(1, 1, 1)); DIAGS.setMatrixAt(k * 4 + s, _m); } } }
BEAMS.castShadow = DIAGS.castShadow = true; BEAMS.frustumCulled = DIAGS.frustumCulled = false; LIFT.add(BEAMS); LIFT.add(DIAGS);
// machine house on top (rides on the growing tower)
const TOPH = new THREE.Group(); LIFT.add(TOPH);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(2 * TH + 0.8, 2.2, 2 * TH + 0.8), yel); b.position.y = 1.1; b.castShadow = true; TOPH.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(2 * TH + 1.2, 0.3, 2 * TH + 1.2), dark); r.position.y = 2.35; TOPH.add(r);
  const tx = txt(512, 160, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd60a'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAR LIFT', w / 2, h / 2 + 6); });
  for (const [ry, x, z] of [[PI / 2, TH + 0.42, 0], [0, 0, TH + 0.42]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 1.6), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); p.position.set(x, 1.15, z); p.rotation.y = ry; TOPH.add(p); }
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.18, 8, 20), dark); wheel.position.set(0, -0.2, 0); TOPH.add(wheel); }
const cables = [-1, 1].map(s => { const g = new THREE.CylinderGeometry(0.04, 0.04, 1, 6); g.translate(0, 0.5, 0); const c = new THREE.Mesh(g, dark); c.position.set(s * 0.9, 0, 0); LIFT.add(c); return c; });
// platform
const PLAT = new THREE.Group(); LIFT.add(PLAT);
const checkT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7d848c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9aa2aa'; c.lineWidth = 5; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { const x = i * 32 + 16, y = j * 32 + 16; c.beginPath(); if ((i + j) % 2) { c.moveTo(x - 9, y - 4); c.lineTo(x + 9, y + 4); } else { c.moveTo(x - 4, y + 9); c.lineTo(x + 4, y - 9); } c.stroke(); } }, true);
checkT.repeat.set(4, 4);
const PW = 3.7;
{ const fl = new THREE.Mesh(new THREE.BoxGeometry(2 * PW, 0.3, 2 * PW), STD('#ffffff', { map: checkT, roughness: 0.6, metalness: 0.4 })); fl.position.y = 0; fl.castShadow = true; fl.receiveShadow = true; PLAT.add(fl);
  const hz = canvasTex(512, 32, (c, w, h) => { for (let x = -32; x < w + 32; x += 32) { c.fillStyle = (x / 32) % 2 ? '#111' : '#ffd000'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 16, h); c.lineTo(x - 16, h); c.fill(); } }, true);
  for (let s = 0; s < 4; s++) { const e = new THREE.Mesh(new THREE.PlaneGeometry(2 * PW, 0.3), L('#fff', { map: hz })); const a = s * PI / 2; e.position.set(Math.sin(a) * (PW + 0.01), 0, Math.cos(a) * (PW + 0.01)); e.rotation.y = a; PLAT.add(e); } }
function railing(len) { const g = new THREE.Group(); const n = Math.round(len / 1.2);
  for (let i = 0; i <= n; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), yel); p.position.set(-len / 2 + i * len / n, 0.55 + 0.15, 0); g.add(p); }
  for (const y of [0.65, 1.22]) { const r = new THREE.Mesh(new THREE.BoxGeometry(len, 0.09, 0.09), yel); r.position.y = y; g.add(r); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g; }
const RAIL = {};
for (const [key, a] of [['px', PI / 2], ['nx', -PI / 2], ['pz', 0], ['nz', PI]]) { const g = new THREE.Group(); g.rotation.y = a; PLAT.add(g); const r = railing(2 * PW - 0.1); r.position.z = PW - 0.06; g.add(r); RAIL[key] = r; }
// control post with buttons (driver side = +z for a car facing -x)
const BTN = [];
{ const post = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.35, 0.25), steel); post.position.set(-0.6, 0.82, 2.55); post.castShadow = true; PLAT.add(post);
  const panel = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.75, 0.12), dark); panel.position.set(-0.6, 1.6, 2.47); PLAT.add(panel);
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const m = new THREE.MeshStandardMaterial({ color: '#ddd', emissive: '#ff9a1a', emissiveIntensity: 0 }); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 10), m); b.rotation.x = PI / 2; b.position.set(-0.75 + j * 0.15, 1.86 - i * 0.16, 2.4); PLAT.add(b); BTN.push(m); } }

// ---------------- booth + attendant ----------------
const BOOTH = V3(24, 0, 9.5);
const ATT = {};
{ const g = new THREE.Group(); g.position.copy(BOOTH); scene.add(g);
  const wallM = L('#e8e0cc'), trimM = L('#2f6fd6');
  const add = (geo, m, x, y, z, p = g) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  add(new THREE.BoxGeometry(3.4, 2.8, 0.15), wallM, 0, 1.4, -1.5);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.15, 2.8, 3.1), wallM, s * 1.7, 1.4, 0);
  add(new THREE.BoxGeometry(3.4, 0.95, 0.15), wallM, 0, 0.475, 1.5);
  add(new THREE.BoxGeometry(3.4, 0.25, 0.15), trimM, 0, 2.68, 1.5);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.15, 1.6, 0.15), trimM, s * 1.62, 1.75, 1.5);
  add(new THREE.BoxGeometry(3.9, 0.22, 3.6), trimM, 0, 2.9, 0);
  const tx = txt(512, 128, (c, w, h) => { c.fillStyle = '#2f6fd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LIFT CONTROL', w / 2, h / 2 + 4); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); sg.position.set(0, 3.45, 1.55); g.add(sg);
  const sgb = add(new THREE.BoxGeometry(3.5, 0.95, 0.08), L('#163d80'), 0, 3.45, 1.5);
  // desk + panel
  add(new THREE.BoxGeometry(2.6, 0.08, 0.9), L('#8d6e63'), 0, 1.02, 0.95);
  const pan = add(new THREE.BoxGeometry(1.2, 0.1, 0.6), STD('#37474f'), 0.65, 1.1, 0.75); ATT.pan = pan; ATT.g = g;
  const bm = (c) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.15, roughness: 0.3 });
  ATT.upM = bm('#22dd55'); ATT.dnM = bm('#ff3333');
  ATT.up = add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 20), ATT.upM, 0.4, 1.19, 0.72);
  ATT.dn = add(new THREE.CylinderGeometry(0.17, 0.17, 0.1, 20), ATT.dnM, 0.9, 1.19, 0.72);
  const lt = txt(256, 64, (c, w, h) => { c.fillStyle = '#37474f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 44px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('UP', 64, 34); c.fillText('DOWN', 192, 34); });
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.25), L('#fff', { map: lt })); lp.rotation.x = -PI / 2; lp.position.set(0.65, 1.156, 0.98); g.add(lp); ATT.lp = lp;
  // little lift indicator on the back wall
  const it = txt(256, 128, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff3b30'; c.font = '900 80px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('▲ 99', w / 2, h / 2 + 4); });
  const ip = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.45), new THREE.MeshBasicMaterial({ map: it, toneMapped: false })); ip.position.set(-0.7, 2.1, -1.41); g.add(ip);
  // chair
  add(new THREE.BoxGeometry(0.8, 0.12, 0.7), dark, 0, 0.55, -0.1); add(new THREE.BoxGeometry(0.8, 0.8, 0.1), dark, 0, 0.95, -0.45);
  add(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 8), steel, 0, 0.28, -0.1);
  // attendant: body pivot at the hips
  const body = new THREE.Group(); body.position.set(0, 0.65, -0.1); g.add(body); ATT.body = body;
  const uni = STD('#1f4ea3', { roughness: 0.7 }), skin = STD('#f2c29b', { roughness: 0.6 });
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.45, 6, 12), uni); torso.position.y = 0.45; torso.castShadow = true; body.add(torso);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), STD('#ffd54f', { metalness: 0.8, roughness: 0.3 })); b.position.set(0, 0.5 - s * 0.12 + 0.12, 0.33); body.add(b); }
  const head = new THREE.Group(); head.position.set(0, 1.05, 0.02); body.add(head); ATT.head = head;
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 14), skin); hm.castShadow = true; head.add(hm);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), STD('#e8a07a')); nose.position.set(0, -0.02, 0.3); head.add(nose);
  const mus = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), STD('#5d4037')); mus.rotation.z = PI / 2; mus.position.set(0, -0.1, 0.27); head.add(mus);
  ATT.eyes = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 0.11, 0.08, 0.26); head.add(eg);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), STD('#fff', { roughness: 0.3 })); w.scale.z = 0.6; eg.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), STD('#111')); p.position.z = 0.04; eg.add(p);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8, 0, PI * 2, 0, PI / 2), skin); lid.scale.z = 0.66; eg.add(lid);
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.025, 0.03), STD('#5d4037')); brow.position.set(0, 0.1, 0.02); eg.add(brow);
    return { eg, w, p, lid, brow }; });
  ATT.mouth = new THREE.Mesh(new THREE.CircleGeometry(0.07, 16), new THREE.MeshBasicMaterial({ color: '#4a1010' })); ATT.mouth.position.set(0, -0.19, 0.275); head.add(ATT.mouth);
  const cap = new THREE.Group(); cap.position.set(0, 0.2, 0); head.add(cap); ATT.cap = cap;
  const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.16, 18), uni); cp.position.y = 0.06; cap.add(cp);
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.31, 0.05, 18), uni); ct.position.y = 0.15; cap.add(ct);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16, 1, false, -PI / 2, PI), STD('#111')); brim.position.set(0, 0.0, 0.22); brim.scale.set(1.3, 1, 1); cap.add(brim);
  const badge = new THREE.Mesh(new THREE.CircleGeometry(0.05, 10), STD('#ffd54f', { metalness: 0.8 })); badge.position.set(0, 0.07, 0.305); cap.add(badge);
  // arms: shoulder pivots
  ATT.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 0.38, 0.78, 0); body.add(sh);
    const ua = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.32, 4, 8), uni); ua.position.y = -0.22; sh.add(ua);
    const el = new THREE.Group(); el.position.y = -0.42; sh.add(el);
    const fa = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.3, 4, 8), uni); fa.position.y = -0.2; el.add(fa);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), skin); hand.position.y = -0.42; el.add(hand);
    sh.traverse(o => { if (o.isMesh) o.castShadow = true; });
    return { sh, el, s }; });
  // legs (under the desk, seated)
  for (const s of [-1, 1]) { const th = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.4, 4, 8), STD('#263238')); th.rotation.x = PI / 2; th.position.set(s * 0.17, 0.02, 0.28); body.add(th);
    const sn = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.4, 4, 8), STD('#263238')); sn.position.set(s * 0.17, -0.25, 0.55); body.add(sn); }
}
const ATT_EL_W = new THREE.Vector3();   // world position of the right elbow (for HUD ring)
{ // put the UP button exactly under the sleeping elbow
  ATT.body.rotation.x = 0.28; const aR = ATT.arms[1]; aR.sh.rotation.set(-1.15, 0, 0.62); aR.el.rotation.set(-2.2, 0, 0);
  ATT.g.updateMatrixWorld(true); const e = aR.el.getWorldPosition(new THREE.Vector3()); ATT.g.worldToLocal(e);
  const dx = e.x - ATT.up.position.x, dz = e.z - ATT.up.position.z;
  for (const o of [ATT.up, ATT.dn, ATT.pan, ATT.lp]) { o.position.x += dx; o.position.z += dz; }
  ATT.elY = e.y; }

// ---------------- clouds ----------------
const cloudT = canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < 14; i++) { const x = 50 + hash(i) * 156, y = 90 + hash(i + 5) * 80, r = 30 + hash(i + 9) * 45; const g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(250,250,255,0.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); } });
const CLOUDS = [];
{ const R = rng(44); for (let i = 0; i < 34; i++) { const a = R() * PI * 2, r = i < 4 ? 6 + i * 2 : 22 + Math.pow(R(), 0.8) * 220; const m = new THREE.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false });
    const sp = new THREE.Sprite(m); const s = i < 4 ? 26 : 34 + R() * 30; sp.scale.set(s, s * 0.55, 1); sp.position.set(TX + Math.cos(a) * r, 284 + R() * 10, Math.sin(a) * r); scene.add(sp); CLOUDS.push(sp); } }

// ---------------- jumbo jet ----------------
const JET = new THREE.Group(); scene.add(JET); const jet = {};
{ const wm = STD('#f4f6f8', { roughness: 0.35, metalness: 0.2 }), bl = STD('#1e5ab8', { roughness: 0.4 }), gr = STD('#b0b8c0', { metalness: 0.5, roughness: 0.4 });
  const fus = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 40, 28), wm); fus.rotation.z = PI / 2; JET.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.6, 24, 16, 0, PI * 2, 0, PI / 2), wm); nose.rotation.z = PI / 2; nose.scale.set(1, 1.6, 1); nose.position.x = -20; JET.add(nose);
  const tail = new THREE.Mesh(new THREE.ConeGeometry(2.6, 9, 24), wm); tail.rotation.z = -PI / 2; tail.position.set(24.5, 0.6, 0); tail.scale.set(1, 1, 0.9); JET.add(tail);
  const cock = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.6, 2.2), STD('#18212b', { roughness: 0.1, metalness: 0.7 })); cock.position.set(-22.6, 1.0, 0); cock.rotation.z = 0.35; JET.add(cock);
  const fin = new THREE.Shape(); fin.moveTo(0, 0); fin.lineTo(7, 0); fin.lineTo(9.5, 9); fin.lineTo(6.5, 9); fin.closePath();
  const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.4, bevelEnabled: false }); fg.translate(0, 0, -0.2); const fm = new THREE.Mesh(fg, bl); fm.position.set(19, 1.6, 0); JET.add(fm);
  const wing = new THREE.Shape(); wing.moveTo(0, 0); wing.lineTo(7, 0); wing.lineTo(13, 19); wing.lineTo(10, 19); wing.closePath();
  for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(wing, { depth: 0.45, bevelEnabled: false }); g.rotateX(s > 0 ? PI / 2 : -PI / 2); g.computeVertexNormals();
    const w = new THREE.Mesh(g, wm); w.position.set(-4, -1.4, s * 2.2); JET.add(w);
    const st = new THREE.Shape(); st.moveTo(0, 0); st.lineTo(3.5, 0); st.lineTo(6, 6.5); st.lineTo(4.5, 6.5); st.closePath();
    const sg = new THREE.ExtrudeGeometry(st, { depth: 0.3, bevelEnabled: false }); sg.rotateX(s > 0 ? PI / 2 : -PI / 2); const sm = new THREE.Mesh(sg, wm); sm.position.set(19.5, 0.8 + (s < 0 ? 0.3 : 0), s * 1.6); JET.add(sm);
    for (const d of [6.5, 12]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.85, 4.2, 18), gr); e.rotation.z = PI / 2; e.position.set(-2.5 + d * 0.3, -2.6, s * (2.2 + d)); JET.add(e);
      const ei = new THREE.Mesh(new THREE.CircleGeometry(0.8, 16), STD('#222')); ei.rotation.y = -PI / 2; ei.position.set(-2.5 + d * 0.3 - 2.11, -2.6, s * (2.2 + d)); JET.add(ei); } }
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(2.62, 2.62, 38, 28, 1, true, PI * 0.15, PI * 0.2), bl); stripe.rotation.z = PI / 2; JET.add(stripe);
  // passenger window strip (camera side = +z) with waving faces
  const faceTex = (wave) => canvasTex(2048, 64, (c, w, h) => { c.fillStyle = '#f4f6f8'; c.fillRect(0, 0, w, h);
    const cols = ['#f2c29b', '#c68642', '#e0ac69', '#8d5524', '#f1d3b3'], hair = ['#3e2723', '#212121', '#ffb300', '#6d4c41', '#bdbdbd', '#d84315'];
    for (let i = 0; i < 32; i++) { const x = 10 + i * 64; c.fillStyle = '#9fd3ff'; c.beginPath(); c.roundRect(x, 4, 48, 56, 16); c.fill();
      const cx = x + 24; c.fillStyle = cols[i % 5]; c.beginPath(); c.arc(cx, 34, 13, 0, PI * 2); c.fill(); c.fillStyle = hair[(i * 7) % 6]; c.beginPath(); c.arc(cx, 28, 13, PI, 0); c.fill();
      c.fillStyle = '#111'; c.fillRect(cx - 6, 32, 3, 3); c.fillRect(cx + 3, 32, 3, 3); c.strokeStyle = '#6b1d1d'; c.lineWidth = 2; c.beginPath(); c.arc(cx, 38, 5, 0.2, PI - 0.2); c.stroke();
      const hx = cx + ((i + (wave ? 1 : 0)) % 2 ? 15 : 9), hy = wave ? 14 : 18; c.fillStyle = cols[i % 5]; c.beginPath(); c.arc(hx, hy, 6, 0, PI * 2); c.fill(); c.fillRect(hx - 2, hy, 4, 14); } });
  jet.faceA = faceTex(false); jet.faceB = faceTex(true);
  jet.strip = new THREE.Mesh(new THREE.PlaneGeometry(31, 0.97), new THREE.MeshBasicMaterial({ map: jet.faceA, toneMapped: false })); jet.strip.position.set(-1.5, 0.75, 2.47); jet.strip.userData.noAO = true; JET.add(jet.strip);
  const nameT = txt(1024, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1e5ab8'; c.font = 'italic 900 100px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PLOT AIR', w / 2, h / 2 + 4); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(11, 1.4), new THREE.MeshBasicMaterial({ map: nameT, transparent: true })); nm.position.set(-6, 1.85, 2.0); nm.rotation.x = -0.35; JET.add(nm);
  JET.traverse(o => { if (o.isMesh && o !== jet.strip) o.castShadow = true; });
  JET.visible = false; }

// ---------------- the Moon (far set) ----------------
const MX = 6000;
const MOON = new THREE.Group(); scene.add(MOON);
const moonT = canvasTex(1024, 1024, (c, w, h) => { c.fillStyle = '#b9b9b6'; c.fillRect(0, 0, w, h); const R = rng(77);
  for (let i = 0; i < 26000; i++) { const v = 150 + R() * 70 | 0; c.fillStyle = `rgb(${v},${v},${v - 2})`; c.fillRect(R() * w, R() * h, 2, 2); }
  for (let i = 0; i < 120; i++) { const x = R() * w, y = R() * h, r = 6 + Math.pow(R(), 3) * 70; c.fillStyle = 'rgba(90,90,92,0.35)'; c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); c.strokeStyle = 'rgba(235,235,232,0.5)'; c.lineWidth = r * 0.18; c.beginPath(); c.arc(x + r * 0.08, y + r * 0.08, r, 0, PI * 2); c.stroke(); } }, true);
moonT.repeat.set(5, 5);
{ const g = new THREE.PlaneGeometry(900, 900, 1, 1); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, L('#ffffff', { map: moonT })); m.position.set(MX, 0, 0); m.receiveShadow = true; MOON.add(m);
  const R = rng(12); for (let i = 0; i < 26; i++) { const x = MX - 160 + R() * 320, z = -200 + R() * 260; if (Math.abs(x - MX + 6) < 22 && Math.abs(z) < 16) continue; const r = 2 + R() * 7;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.22, 6, 24), L('#c7c7c3')); rim.rotation.x = PI / 2; rim.scale.z = 0.5; rim.position.set(x, 0.1, z); rim.castShadow = true; rim.receiveShadow = true; MOON.add(rim);
    const fl = new THREE.Mesh(new THREE.CircleGeometry(r, 20), L('#8f8f8d', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); fl.rotation.x = -PI / 2; fl.position.set(x, 0.03, z); MOON.add(fl); }
  const R2 = rng(13); for (let i = 0; i < 40; i++) { const x = MX - 90 + R2() * 180, z = -90 + R2() * 110; if (Math.abs(x - MX + 6) < 18 && Math.abs(z) < 12) continue; const s = 0.3 + R2() * 1.4;
    const rk = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), L('#9e9e9a', { flatShading: true })); rk.position.set(x, s * 0.4, z); rk.rotation.set(R2() * 3, R2() * 3, 0); rk.castShadow = true; MOON.add(rk); }
  // black sky dome + stars
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1300, 32, 16), new THREE.MeshBasicMaterial({ color: '#000005', side: THREE.BackSide, fog: false })); dome.position.set(MX, 0, 0); dome.userData.noAO = true; MOON.add(dome);
  const sp = []; const R3 = rng(5); for (let i = 0; i < 2500; i++) { const u = R3() * 2 - 1, a = R3() * PI * 2, r = 1150; const y = Math.abs(u) * r; const q = Math.sqrt(1 - u * u) * r; sp.push(MX + Math.cos(a) * q, y, Math.sin(a) * q); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  MOON.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2.2, sizeAttenuation: false, fog: false })));
  // earth
  const eT = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#1f6fd1'; c.fillRect(0, 0, w, h); const R = rng(31);
    c.fillStyle = '#3fa34d'; for (let i = 0; i < 26; i++) { const x = R() * w, y = 80 + R() * (h - 160); c.beginPath(); for (let k = 0; k < 9; k++) { const a = k / 9 * PI * 2, r = 30 + R() * 60; c.lineTo(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r); } c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.85)'; for (let i = 0; i < 40; i++) { c.beginPath(); c.ellipse(R() * w, R() * h, 30 + R() * 70, 8 + R() * 14, 0, 0, PI * 2); c.fill(); }
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, 30); c.fillRect(0, h - 30, w, 30); });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(70, 48, 32), new THREE.MeshLambertMaterial({ map: eT, emissive: '#16305a', emissiveIntensity: 0.6, fog: false })); earth.position.set(MX - 300, 55, -460); earth.rotation.set(0.3, 2.2, 0); earth.userData.noAO = true; MOON.add(earth);
  const atm = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#6fb6ff', transparent: true, opacity: 0.45, depthWrite: false, fog: false })); atm.scale.setScalar(190); atm.position.copy(earth.position).add(V3(6, 0, 8)); MOON.add(atm);
  // parking bay, P sign, flag
  const bay = new THREE.Mesh(new THREE.PlaneGeometry(5.4, 0.16), L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  for (const z of [-1.45, 1.45]) { const b = bay.clone(); b.rotation.x = -PI / 2; b.position.set(MX - 13.5, 0.04, z); MOON.add(b); }
  const pT = txt(512, 640, (c, w, h) => { c.fillStyle = '#0b3c8c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 16; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.font = '900 330px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, 230); c.fillStyle = '#ffd60a'; c.font = '900 92px Inter'; c.fillText('FREE', w / 2, 450); c.font = '900 54px Inter'; c.fillStyle = '#fff'; c.fillText('ALL DAY', w / 2, 545); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), new THREE.MeshBasicMaterial({ map: pT, toneMapped: false })); ps.position.set(MX - 9.0, 3.0, -3.4); ps.rotation.y = 0.45; MOON.add(ps);
  const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), STD('#aaa')); pp.position.set(MX - 9.05, 1.1, -3.46); pp.castShadow = true; MOON.add(pp);
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 8), STD('#ddd')); fp.position.set(MX - 19, 1.7, 3.6); MOON.add(fp);
  const fT = txt(256, 160, (c, w, h) => { c.fillStyle = '#e53935'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 50px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PLOT', w / 2, 52); c.fillText('TWIST', w / 2, 110); });
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.0), L('#fff', { map: fT, side: THREE.DoubleSide })); fl.position.set(MX - 18.2, 2.9, 3.6); fl.rotation.y = 0.3; MOON.add(fl);
  // hole in the ground around the shaft
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(2 * TH + 1.6, 2 * TH + 1.6), L('#2b2b2b', { polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); hole.rotation.x = -PI / 2; hole.position.set(MX, 0.035, 0); MOON.add(hole);
}
MOON.visible = false;

// ---------------- hero + second car ----------------
const hero = makeCar('#e53935'); const ud = hero.userData;
ud.bodyG.children[1].material = ud.bodyG.children[1].material.clone(); ud.bodyG.children[1].material.color.set('#3d5a70');
const hlGlow = [-1, 1].map(s => { const g = glowSp('#fff6d0', 1.0); g.position.set(s * 0.6, 0.76, -2.25); ud.bodyG.add(g); return g; });
const car2 = makeCar('#fdd835');
// honk rings
const RINGS = Array.from({ length: 4 }, () => { const m = new THREE.Mesh(new THREE.TorusGeometry(5.4, 0.18, 6, 36), new THREE.MeshBasicMaterial({ color: '#ffd60a', transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); m.rotation.x = PI / 2; m.userData.noAO = true; scene.add(m); return m; });

// ---------------- motion ----------------
const HERO_Z = 0, ON_X = 0.4;                // car on the platform (local x)
const heroInX = mono([[0, 92], [tFull, 70], [tTop, 46], [tSo + 0.2, 30], [tLift + 0.3, ON_X + TX + 1.2], [tLift + 0.9, ON_X + TX]]);
const gateIn = t => 1 - ramp(t, tLift + 0.7, tF2 - 0.1);       // entry gate (+x) open = 1
// platform height (wrong / hook)
const pyW = mono([[0, 0], [tLift + 0.75, 0], [tF2 + 0.25, DECK[2]], [tF3 + 0.3, ROOF], [tF20 + 0.4, 22], [tWhat, 38], [tPress, 44], [tMake, 52], [tBad, 58], [tFaster + 0.3, 90], [tClouds - 0.15, 285], [tPast + 0.2, 380], [tPass, 470], [tDing - 0.3, 820]]);
const HM = 820;
// right: continue slowly from the rewind state, stop, gentle descent
const pyRew = pyW(REW_TARGET);
const pyR1 = mono([[tRew1, pyRew], [tStops - 0.2, pyRew + 19], [tStops + 0.35, pyRew + 19.4]]);
const pyR2 = mono([[tComes - 0.3, pyRew + 19.4], [S('right4').end + 0.3, pyRew + 8]]);
const pyR3 = mono([[tDingR - 0.4, ROOF + 2.2], [tDingR + 0.05, ROOF]]);
const gateOut = t => ramp(t, tF3R - 0.2, tF3R + 0.4);
const exitX = mono([[tLast - 0.4, TX + ON_X], [S('right5').end + 0.1, BX1 - 3.3], [tPerfect, BX1 - 3.4]]);
// next car up
const py2 = mono([[tBehind - 0.4, 0], [tNext - 0.2, 0], [tUp1, ROOF + 1.5], [tAndUp + 0.2, ROOF + 6], [S('right7').start, 32], [TOTAL, 70]]);
// moon
const mPY = mono([[tDing - 0.45, HM - 7], [tDing + 0.05, HM]]);
const mGate = t => ramp(t, tParking - 0.5, tParking - 0.1);
const mX = mono([[tParking - 0.15, MX + ON_X], [tFreeW + 0.3, MX - 13.5], [tWalk, MX - 13.6]]);

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HeroW = (off, lk, fov = 40) => t => { const p = hero.position; return [V3(p.x + off[0], p.y + off[1], p.z + off[2]), V3(p.x + lk[0], p.y + lk[1], p.z + lk[2]), fov]; };
const PlatW = (off, lk, fov = 40) => t => { const p = PLAT.getWorldPosition(new THREE.Vector3()); return [V3(p.x + off[0], p.y + off[1], p.z + off[2]), V3(p.x + lk[0], p.y + lk[1], p.z + lk[2]), fov]; };
const PlatY = (pos, lkOff, fov = 40, dy = 0) => t => { const p = PLAT.getWorldPosition(new THREE.Vector3()); return [V3(pos[0], p.y + dy + pos[1], pos[2]), V3(p.x + lkOff[0], p.y + lkOff[1], p.z + lkOff[2]), fov]; };
const BT = BOOTH;
const LookPlat = (pos, fov = 44) => t => { const p = PLAT.getWorldPosition(new THREE.Vector3()); return [V3(...pos), V3(p.x, p.y + 1, p.z), fov]; };
const camKeys = [
  [0.0, HeroW([8, 2.8, 1.0], [-30, 3.6, -0.5], 42)],
  [tFree - 0.3, HeroW([8, 3.0, 1.0], [-30, 4.2, -0.5], 42)],
  ...cut(tFree - 0.2, Ac([41, 2.2, 1.5], [31, 3.6, -7], 40)),
  [tSo - 0.3, Ac([40, 2.4, 0.8], [31, 3.6, -7], 40)],
  ...cut(tSo - 0.2, Ac([31, 6.5, 6], [14, 1.4, 0], 40)),
  [tLift + 0.8, Ac([30, 6.0, 5.5], [14, 1.4, 0], 40)],
  ...cut(tF2 - 0.4, PlatY([33, 3.2, 17], [-3, 1.6, -2], 42)),
  [tF20 - 0.3, PlatY([33, 3.5, 16], [-3, 1.4, -2], 42)],
  ...cut(tF20 - 0.25, Ac([-2, ROOF + 1.8, 10], [TX, 26, 0], 46)),
  [tBut - 0.3, Ac([-2, ROOF + 1.6, 10.5], [TX, 34, 0], 46)],
  ...cut(tBut - 0.2, Ac([92, 34, 72], [-2, 20, 0], 40)),
  [tWhat - 0.3, Ac([89, 34, 70], [-2, 26, 0], 40)],
  ...cut(tWhat - 0.2, PlatW([10.5, 4.6, 9.5], [-0.5, 0.4, 0.2], 42)),
  // wrong
  [tPress - 0.35, PlatW([10.5, 4.6, 9.5], [-0.5, 0.4, 0.2], 42)],
  ...cut(tPress - 0.3, PlatW([-5.8, 3.0, 8.2], [-0.2, 1.3, 1.4], 42)),
  [tBad - 0.3, PlatW([-5.6, 3.1, 8.0], [-0.2, 1.3, 1.4], 42)],
  ...cut(tFaster - 0.3, Ac([31, 50, 20], [TX, 120, 0], 50)),
  [tUp - 0.3, Ac([31, 50, 20], [TX, 160, 0], 50)],
  ...cut(tUp - 0.25, LookPlat([TX + 48, 296, 52], 44)),
  [tPast - 0.3, LookPlat([TX + 48, 300, 52], 44)],
  ...cut(tPast - 0.25, PlatW([2, 1.0, 38], [-1, -1.6, 0], 32)),
  [tDing - 0.35, PlatW([1, 1.0, 37], [-1, -1.6, 0], 32)],
  ...cut(tDing - 0.3, Ac([MX + 21, 5.5, 25], [MX - 1, 2.6, -2], 42)),
  [tParking - 0.3, Ac([MX + 20, 5.3, 24], [MX - 2, 2.4, -2], 42)],
  ...cut(tParking - 0.25, Ac([MX - 3, 3.6, 14], [MX - 9, 1.2, -1], 42)),
  [tWalk - 0.3, Ac([MX - 4, 3.4, 13], [MX - 12, 1.2, -1], 42)],
  ...cut(tWalk - 0.25, Ac([MX - 6.3, 1.9, 11.8], [MX - 300, 55, -460], 34)),
  [tRew0, Ac([MX - 2, 3.2, 19], [MX - 300, 55, -460], 34)],
  // right
  ...cut(tRew1, PlatW([10.5, 4.6, 9.5], [-0.5, 0.4, 0.2], 42)),
  ...cut(tCalm - 0.2, PlatW([-7.5, 2.6, 4.5], [0, 1.0, 0], 42)),
  [tHonk - 0.3, PlatW([-7.3, 2.6, 4.3], [0, 1.0, 0], 42)],
  ...cut(tHonk - 0.25, PlatY([TX + 12, 9, 13], [0, -14, 0], 44)),
  [tDown - 0.3, PlatY([TX + 12, 9, 13], [0, -22, 0], 44)],
  ...cut(tDown - 0.25, Ac([BT.x + 0.4, 2.3, BT.z + 6.0], [BT.x, 1.55, BT.z], 40)),
  [tElbow - 0.6, Ac([BT.x + 0.3, 2.2, BT.z + 5.2], [BT.x + 0.05, 1.45, BT.z], 40)],
  ...cut(tElbow - 0.5, Ac([BT.x + 1.4, 2.5, BT.z + 4.4], [BT.x + 0.25, 1.45, BT.z + 0.5], 40)),
  [tOops - 0.3, Ac([BT.x + 1.4, 2.5, BT.z + 4.3], [BT.x + 0.25, 1.45, BT.z + 0.5], 40)],
  ...cut(tOops - 0.25, Ac([BT.x + 0.3, 2.0, BT.z + 4.3], [BT.x, 1.55, BT.z], 40)),
  [tLift, Ac([BT.x + 0.3, 2.0, BT.z + 4.1], [BT.x, 1.55, BT.z], 40)],
  ...cut(WT('right4', 'The') - 0.15, PlatW([13, 3.5, 14], [-1, 0.8, 0], 42)),
  [tComes - 0.25, PlatW([13, 3.5, 14], [-1, 0.8, 0], 42)],
  ...cut(tComes - 0.2, PlatY([TX + 14, 2, 16], [0, 1, 0], 42, 4)),
  [tDingR - 0.3, PlatY([TX + 14, 1, 16], [0, 1, 0], 42, 4)],
  ...cut(tDingR - 0.25, Ac([-3, ROOF + 7, -7], [12, ROOF + 1.0, 0.5], 42)),
  [tLast - 0.2, Ac([-2.5, ROOF + 7, -7], [11, ROOF + 0.8, 0.5], 42)],
  [S('right5').end + 0.2, Ac([-1.5, ROOF + 7.5, -6.5], [8, ROOF + 0.6, 0.3], 42)],
  ...cut(tPerfect - 0.15, Ac([BX1 - 3.4, ROOF + 13, 5.5], [BX1 - 3.4, ROOF, 0.3], 42)),
  [tBehind - 0.3, Ac([BX1 - 3.4, ROOF + 13.5, 5.8], [BX1 - 3.4, ROOF, 0.3], 42)],
  ...cut(tBehind - 0.25, Ac([BT.x + 0.3, 2.1, BT.z + 4.8], [BT.x, 1.55, BT.z], 40)),
  [tNext - 0.3, Ac([BT.x + 0.3, 2.0, BT.z + 4.4], [BT.x, 1.5, BT.z], 40)],
  ...cut(tNext - 0.25, Ac([-6, ROOF + 4.5, 9], [TX, ROOF + 5, 0], 44)),
  [S('right7').start - 0.1, Ac([-6.5, ROOF + 4.0, 9.5], [TX, ROOF + 13, 0], 46)],
  ...cut(S('right7').start - 0.05, Ac([70, 40, 60], [5, 22, 0], 42)),
  [TOTAL, Ac([90, 48, 80], [5, 38, 0], 42)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.error('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {};
const tmp = new THREE.Vector3();
function setLift(py, onMoon) {
  LIFT.position.set(onMoon ? MX : TX, onMoon ? -HM : 0, 0);
  PLAT.position.y = py;
  const top = Math.max(ROOF + 4.6, py + 8.5);
  posts.forEach(p => p.scale.y = top);
  const n = clamp(Math.floor((top - 0.2) / LEV), 0, MAXLEV); BEAMS.count = DIAGS.count = n * 4;
  TOPH.position.y = top;
  cables.forEach(c => { c.position.y = py + 1.6; c.scale.y = Math.max(0.1, top - py - 1.6); });
}
function update(t) {
  const right = isRight(t);
  const moon = !right && t > tDing - 0.3;
  // ---------- lift ----------
  let py = 0;
  if (!right) py = moon ? mPY(t) : pyW(t);
  else { if (t < tComes - 0.3) py = pyR1(t); else if (t < tDingR - 0.4) py = pyR2(t); else if (t < tBehind - 0.3) py = pyR3(t); else py = py2(t); }
  setLift(py, moon);
  // gates
  let gIn = 0, gOut = 0;
  if (!right && !moon) gIn = gateIn(t);
  if (moon) gOut = mGate(t);
  if (right && t > tF3R - 0.2 && t < tBehind - 0.3) gOut = gateOut(t);
  RAIL.px.position.y = -1.3 * gIn; RAIL.nx.position.y = -1.3 * gOut;
  RAIL.px.visible = gIn < 0.98; RAIL.nx.visible = gOut < 0.98;
  LIFT.updateMatrixWorld(true);
  const platW = PLAT.getWorldPosition(tmp.set(0, 0, 0)).clone();
  // ---------- sky / environment ----------
  MOON.visible = moon;
  const hiK = clamp((py - 60) / 700);
  if (moon) { scene.background.copy(BLACK); scene.fog.near = 5000; scene.fog.far = 9000; hemi.intensity = HEMI0 * 0.5; sun.intensity = SUN0 * 1.1; sun.color.set('#fff8ee'); }
  else { scene.background.copy(SKY0).lerp(SKYHI, right ? 0 : hiK); scene.fog.color.copy(scene.background); scene.fog.near = 260 + py * 0.6; scene.fog.far = 1150 + py * 1.5; hemi.intensity = HEMI0; sun.intensity = SUN0; sun.color.set(SUNC0); }
  CLOUDS.forEach(c => { c.visible = !moon && !right && t > tFaster - 0.5; if (c.visible) { const cp = cam(t).p; const d = c.position.distanceTo(cp); c.material.opacity = clamp((d - 20) / 30); } });
  // ---------- hero ----------
  const onPlat = (x) => { hero.position.set(platW.x + x, platW.y + 0.15, platW.z + HERO_Z); hero.rotation.set(0, PI / 2, 0); };
  if (!right && !moon) {
    if (t < tLift + 0.9) { const x = heroInX(t); if (x < TX + PW + 2.4) { onPlat(x - TX); } else { hero.position.set(x, 0, 0); hero.rotation.set(0, PI / 2, 0); } }
    else onPlat(ON_X);
  } else if (moon) {
    const x = t < tParking - 0.15 ? MX + ON_X : mX(t);
    const lowG = t > tParking - 0.15 ? 0.25 * Math.abs(Math.sin((t - tParking) * 4.2)) * (1 - ramp(t, tWalk - 0.3, tWalk + 0.4)) : 0;
    hero.position.set(x, platW.y + 0.15 + lowG, 0); if (x < MX - PW - 0.5) hero.position.y = 0.0 + lowG; hero.rotation.set(0, PI / 2, 0);
  } else {
    if (t < tLast - 0.4 || t >= tBehind - 0.3) { if (t < tBehind - 0.3) onPlat(ON_X); }
    if (t >= tLast - 0.4) { const x = exitX(t); hero.position.set(x, ROOF + (x > BX1 + 0.3 ? 0.15 : 0), 0); hero.rotation.set(0, PI / 2, 0); }
  }
  // wheel spin
  { const pv = ud.prevX ?? hero.position.x; const d = hero.position.x - pv; if (Math.abs(d) < 3) ud.spin = (ud.spin || 0) + d / 0.34; ud.prevX = hero.position.x; ud.wheels.forEach(w => w.rotation.x = ud.spin || 0); }
  // lights
  const engOff = right && t > tEngine + 0.3;
  ud.hl.emissiveIntensity = engOff ? 0.02 : 0.5; hlGlow.forEach(g => g.material.opacity = engOff ? 0 : 0.35);
  // second car
  car2.visible = right && t >= tBehind - 0.3;
  if (car2.visible) { car2.position.set(platW.x + ON_X, platW.y + 0.15, platW.z); car2.rotation.set(0, PI / 2, 0); }
  // panel buttons (wrong: all lighting up)
  BTN.forEach((m, i) => { const on = !right && t > tEvery - 0.1 + i * 0.09 && !moon; m.emissiveIntensity = on ? 1.6 + 0.6 * Math.sin(t * 20 + i) : 0; });
  // ---------- jet ----------
  JET.visible = !right && !moon && t > tPast - 0.6 && t < tDing;
  if (JET.visible) { const u = (t - (tPast - 0.6)) / (tDing - tPast + 0.6); JET.position.set(platW.x + lerp(40, -20, u), platW.y - 3.8, 12); JET.rotation.set(0, 0, 0.02);
    jet.strip.material.map = (t > tPass - 0.3 && Math.floor(t * 6) % 2) ? jet.faceB : jet.faceA; }
  // ---------- honk rings ----------
  RINGS.forEach((r, i) => { const t0 = tHonk + i * 0.32; const u = (t - t0) / 2.4; const on = right && u > 0 && u < 1;
    r.visible = on; if (on) { r.position.set(TX, lerp(py - 0.5, 1.0, u), 0); r.material.opacity = 0.75 * (1 - u) * ramp(u, 0, 0.08); const s = 1 + 0.15 * Math.sin(u * 20); r.scale.set(s, s, 1); } });
  // ---------- attendant ----------
  {
    // states: asleep with right elbow on UP (until wakes) -> startled -> oops -> elbow off -> yawn (right6) -> drifting back asleep
    let asleep = 1, startle = 0, oops = 0, elbowOn = 1, yawn = 0;
    if (right) {
      asleep = 1 - ramp(t, tWakes - 0.2, tWakes + 0.1);
      startle = win(t, tWakes - 0.1, tFell, 0.15);
      oops = win(t, tOops - 0.1, tStops, 0.15);
      elbowOn = 1 - ramp(t, tElbOff - 0.05, tElbOff + 0.35);
      if (t > tBehind - 0.3) { yawn = win(t, tYawns - 0.5, tNext - 0.1, 0.3); asleep = ramp(t, tNext - 0.5, tNext + 0.2); elbowOn = ramp(t, tYawns + 0.1, tNext - 0.2); }
    }
    if (!right) { asleep = 1; elbowOn = 1; }
    const snore = asleep * Math.sin(t * 2.2);
    ATT.body.rotation.x = 0.28 * asleep + 0.03 * snore - 0.12 * startle;
    ATT.head.rotation.set(0.35 * asleep - 0.2 * startle - 0.3 * yawn, 0, 0.15 * asleep);
    ATT.cap.position.y = 0.2 + 0.35 * Math.sin(PI * clamp((t - tWakes + 0.1) / 0.5)) * (right && t < tFell ? 1 : 0);
    ATT.cap.rotation.x = -0.25 * startle;
    const eyeOpen = Math.max(1 - asleep, startle, oops) * (1 - 0.6 * yawn);
    ATT.eyes.forEach(e => { e.lid.rotation.x = lerp(-0.05, -1.45, eyeOpen); const big = 1 + 0.35 * Math.max(startle, oops); e.w.scale.set(big, big, 0.6 * big); e.p.position.z = 0.04 * big; e.brow.position.y = 0.1 + 0.05 * Math.max(startle, oops); });
    const mo = Math.max(oops * 0.9, yawn * 1.6, startle * 0.7, 0.35 + 0.15 * snore * asleep);
    ATT.mouth.scale.set(lerp(0.9, 0.8, yawn), mo, 1);
    // right arm: elbow on the UP button, forearm up to the head; left arm on the desk
    const [aL, aR] = ATT.arms;
    // right arm (s=+1): pivot rotations
    const onB = elbowOn;
    aR.sh.rotation.set(lerp(-0.9, -0.3, 1 - onB) - 0.25 * asleep * onB, 0, lerp(0.62, 0.15, 1 - onB));
    aR.el.rotation.set(lerp(-2.2, -0.7, 1 - onB) - 0.9 * yawn, 0, 0);
    aL.sh.rotation.set(-0.9 - 0.25 * asleep - 1.6 * yawn, 0, -0.25 - 0.3 * yawn);
    aL.el.rotation.set(-0.9 - 0.6 * yawn, 0, 0);
    ATT.upM.emissiveIntensity = (elbowOn > 0.5) ? 1.4 : 0.15; ATT.up.position.y = elbowOn > 0.5 ? 1.16 : 1.19;
    ATT.dnM.emissiveIntensity = right && t > tComes - 0.4 && t < tDingR ? 1.4 : 0.15;
    ATT.body.parent.updateMatrixWorld(true);
    aR.el.getWorldPosition(ATT_EL_W);
  }
  // ---------- camera ----------
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 2600; camera.updateProjectionMatrix();
  const shake = !right ? win(t, tFaster - 0.05, tClouds + 0.3, 0.2) * 0.6 + win(t, tDing - 0.05, tDing + 0.3, 0.06) : win(t, tStops - 0.05, tStops + 0.3, 0.06) * 0.7;
  applyCam(c, t, shake > 0.02 ? 0.07 * shake : 0);
  camera.updateMatrixWorld(true);
  screen = { car: project(hero.position.clone().add(V3(0, 0.8, 0))), el: project(ATT_EL_W.clone()), up: project(ATT.up.getWorldPosition(new THREE.Vector3())), plat: project(platW.clone().add(V3(0, 1, 0))), py };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, a, b, r = 90, col = YEL) { const al = win(gT, a, b, 0.15); if (al <= 0 || !p || !p.ok) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.8 + 0.2 * back((gT - a) / 0.3)), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function indicator(floor, a, b, y = 560, warn = false) {
  const al = win(gT, a, b, 0.2); if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, y); const k = back((gT - a) / 0.35); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 20; ctx.fillStyle = '#121418'; rr(-200, -80, 400, 160, 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = warn ? RED : '#555'; ctx.lineWidth = 6; rr(-200, -80, 400, 160, 26); ctx.stroke();
  ctx.fillStyle = '#ff3b30'; ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const blinkUp = Math.floor(gT * 4) % 2 ? 1 : 0.35; ctx.globalAlpha = al * blinkUp; ctx.fillText('▲', -118, 6); ctx.globalAlpha = al;
  ctx.fillText(String(floor), 50, 8); ctx.restore();
}
function buttonsCard(a, b) {
  const al = win(gT, a, b, 0.2); if (al <= 0) return;
  ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2, 730); const k = back((gT - a) / 0.35); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 20; ctx.fillStyle = '#2a2e34'; rr(-170, -200, 340, 400, 30); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#8a9099'; ctx.lineWidth = 6; rr(-170, -200, 340, 400, 30); ctx.stroke();
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '★', 'STOP', '?!'];
  labels.forEach((lb, i) => { const r = (i / 3) | 0, cI = i % 3; const x = -100 + cI * 100, y = -140 + r * 92; const on = gT > tEvery - 0.1 + i * 0.09;
    ctx.fillStyle = on ? '#ffb020' : '#cfd3d8'; ctx.shadowColor = on ? '#ffb020' : 'transparent'; ctx.shadowBlur = on ? 22 : 0; ctx.beginPath(); ctx.arc(x, y, 36, 0, PI * 2); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = '#1a1a1a'; ctx.font = `900 ${lb.length > 2 ? 22 : 34}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lb, x, y + 2); });
  ctx.restore();
}
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('SATURDAY', '#5e35b1', tSat - 0.1, tFull - 0.35, 60);
    P_('CAR PARK: FULL', RED, tFull - 0.3, tFree - 0.15, 56, iconX);
    P_('FREE SPACES: TOP FLOOR ONLY', '#0b3c8c', tFree - 0.1, tLift - 0.3, 44);
    P_('THE CAR LIFT', '#f6a800', tLift - 0.25, tF2 - 0.15, 58);
    let fl = 0; if (t > tF2 - 0.1) fl = 2; if (t > tF3 - 0.1) fl = 3; if (t > tF20 - 0.1) fl = Math.round(20 + Math.max(0, t - tF20) * 4.5);
    indicator(fl, tF2 - 0.15, tPress - 0.4, 440, t > tF20 - 0.1);
    P_('THE CAR PARK HAS 3 FLOORS', RED, tBut - 0.1, tWhat - 0.1, 44, iconWarn, 620);
    P_('PRESS EVERY BUTTON!', RED, tPress - 0.2, tBad - 0.1, 52, iconX);
    buttonsCard(tPress - 0.2, tBad - 0.15);
    P_('BAD IDEA', RED, tBad - 0.1, tEvery + 3.5 > tFaster ? tFaster - 0.4 : tFaster - 0.4, 62, iconX);
    P_('EVERY BUTTON = FASTER', RED, tFaster - 0.45, tUp - 0.15, 50, iconWarn);
    indicator(Math.round(screen.py / 3.2), tFaster - 0.4, tDing - 0.3, 1700, true);
    P_('THROUGH THE CLOUDS', RED, tUp - 0.1, tPast - 0.15, 52);
    P_('PAST A JUMBO JET', RED, tPast - 0.1, tPass - 0.15, 54, iconWarn);
    P_('THE PASSENGERS WAVE', '#1e5ab8', tPass - 0.1, tDing - 0.25, 50);
    floatText('DING!', W / 2, 760, t, tDing - 0.05, tDing + 0.8, 150, YEL, -0.06);
    P_('TOP FLOOR: THE MOON', RED, tDing + 0.2, tParking - 0.15, 52, iconX);
    P_('PARKING: FREE', '#0b3c8c', tParking - 0.1, tWalk - 0.15, 56);
    P_('WALK HOME: 384,400 KM', RED, tWalk - 0.1, tRew0, 50, iconX);
  } else {
    P_('STAY CALM', GREEN, tCalm - 0.15, tEngine - 0.1, 60, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHand - 0.1, 60, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tHonk - 0.15, 58, iconCheck);
    P_('HONK, LONG AND LOUD', GREEN, tHonk - 0.1, tDown - 0.1, 52, iconCheck);
    floatText('HOOONK!', W / 2, 760, t, tHonk - 0.05, tShaft + 0.3, 130, YEL, -0.05);
    floatText('Z z z', W / 2 + 140, 900, t, tDown - 0.2, tWakes - 0.15, 90, '#cfe3ff', 0.1);
    P_('THE LIFT ATTENDANT', '#1f4ea3', tAtt - 0.15, tWakes - 0.15, 52);
    P_('WAKES UP', GREEN, tWakes - 0.1, tFell - 0.15, 60, iconCheck);
    P_('ASLEEP...', '#1f4ea3', tFell - 0.1, tElbow - 0.15, 58);
    P_('ELBOW ON THE "UP" BUTTON', RED, tElbow - 0.1, tOops - 0.15, 46, iconWarn);
    ringAt(screen.up, tElbow - 0.1, tOops - 0.15, 120, RED);
    floatText('OOPS!', W / 2, 760, t, tOops - 0.05, tOops + 0.8, 140, YEL, 0.06);
    P_('ELBOW OFF', GREEN, tElbOff - 0.1, WT('right4', 'The') - 0.1, 60, iconCheck);
    P_('THE LIFT STOPS', GREEN, WT('right4', 'The') - 0.1, tComes - 0.15, 58, iconCheck);
    P_('BACK DOWN, VERY GENTLY', GREEN, tComes - 0.1, tDingR - 0.15, 50, iconCheck);
    floatText('DING!', W / 2, 760, t, tDingR - 0.05, tDingR + 0.8, 140, YEL, -0.06);
    P_('FLOOR 3', GREEN, tF3R - 0.1, tLast - 0.15, 62, iconCheck);
    P_('THE LAST FREE SPACE', GREEN, tLast - 0.1, tPerfect - 0.1, 54, iconCheck);
    P_('PERFECT PARKING', GREEN, tPerfect - 0.1, tBehind - 0.15, 58, iconCheck);
    ringAt(screen.car, tPerfect - 0.1, tBehind - 0.2, 150, GREEN);
    P_('THE ATTENDANT YAWNS...', '#1f4ea3', tYawns - 0.3, tNext - 0.15, 50);
    P_('NEXT CAR: UP... AND UP', '#f6a800', tNext - 0.1, S('right7').start - 0.1, 50, iconWarn);
  }
}
window.dbg = { hero, camera, LIFT, PLAT };
start(update, hud);
