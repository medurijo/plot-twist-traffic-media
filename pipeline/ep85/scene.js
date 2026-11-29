// Episode 80: six in the morning, empty streets, first at the red light – a street sweeper the size of a house comes round
// the corner, brushes spinning, and it thinks your car is rubbish.
// wrong: reverse, get out of its way -> rubbish that runs away is its favourite: whirr, the brushes catch you and spin you
//        round and round -> slurp, up into the tank -> at the depot: leaves, a can, an old boot... and you, seagull on the roof
// right: stay, hazards on, wipers full speed -> blinking and sweeping = a tiny street sweeper -> it stops, its eyes go soft,
//        it thinks you're its baby -> pop: gives you its little orange light for your roof -> green: off you go together,
//        mum sweeps the street, you sweep the windscreen
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, makeWheel, applyCam, blink, grassMat,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, hemi, sun, SKY,
  asphaltMat, _m, _q, _v, _s, _c, _e
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
scene.background = new THREE.Color('#f6cdb0'); scene.fog = new THREE.Fog(new THREE.Color('#f2d2bc'), 160, 700);

// ---------------- timing ----------------
const tSix = WT('hook1', 'Six'), tEmpty = WT('hook1', 'Empty'), tFirst = WT('hook1', 'first'), tRed = WT('hook1', 'red');
const tThen = WT('hook2', 'Then'), tSweeper = WT('hook2', 'sweeper'), tCorner = WT('hook2', 'corner'), tSize = WT('hook2', 'size'), tHouse = WT('hook2', 'house'), tBrushes = WT('hook2', 'Brushes'), tThinks = WT('hook2', 'thinks'), tRubbish = WT('hook2', 'rubbish'), tWhat = WT('hook2', 'What');
const tRev = WT('wrong1', 'reverse'), tGet = WT('wrong1', 'Get'), tFast = WT('wrong1', 'fast');
const tBad = WT('wrong2', 'Bad'), tRuns = WT('wrong2', 'runs'), tFav = WT('wrong2', 'favourite'), tWhirr = WT('wrong2', 'Whirr'), tCatch = WT('wrong2', 'catch'), tSpin = WT('wrong2', 'spin'), tRound = WT('wrong2', 'round');
const tSlurp = WT('wrong3', 'slurp'), tTank = WT('wrong3', 'tank'), tDepot = WT('wrong3', 'depot'), tOut = WT('wrong3', 'out'), tComes = WT('wrong3', 'comes'), tLeaves = WT('wrong3', 'leaves'), tCan = WT('wrong3', 'can'), tBoot = WT('wrong3', 'boot'), tAndYou = WT('wrong3', 'And'), tGull = WT('wrong3', 'seagull'), tRoofW = WT('wrong3', 'roof');
const tStay = WT('right2', 'Stay'), tHaz = WT('right2', 'Hazards'), tWipers = WT('right2', 'wipers'), tFull = WT('right2', 'full');
const tBlink = WT('right3', 'Blinking'), tNow = WT('right3', 'Now'), tTiny = WT('right3', 'tiny');
const tStops = WT('right4', 'stops'), tEyes = WT('right4', 'eyes'), tSoft = WT('right4', 'soft'), tBaby = WT('right4', 'baby');
const tPop = WT('right5', 'Pop'), tGives = WT('right5', 'gives'), tLittle = WT('right5', 'little'), tRoofR = WT('right5', 'roof');
const tGreen = WT('right6', 'Green'), tOff = WT('right6', 'off'), tTog = WT('right6', 'together'), tMum = WT('right6', 'Mum'), tYouS = WT('right6', 'You', 1), tWind = WT('right6', 'windscreen');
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

// ---------------- town ----------------
plane(-1500, 1500, -1500, 1500, grassMat);
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(-6, 6, -320, 320, roadM, 0.04, 40);
plane(-320, 320, -7, 7, roadM, 0.04, 40);
const walkM = L('#cfc8bd');
for (const s of [-1, 1]) { plane(s > 0 ? 6 : -9.5, s > 0 ? 9.5 : -6, 7, 320, walkM, 0.14, 30); plane(s > 0 ? 6 : -9.5, s > 0 ? 9.5 : -6, -320, -7, walkM, 0.14, 30);
  plane(7, 320, s > 0 ? 7 : -10.5, s > 0 ? 10.5 : -7, walkM, 0.14, 30); plane(-320, -7, s > 0 ? 7 : -10.5, s > 0 ? 10.5 : -7, walkM, 0.14, 30); }
{ const dash = new THREE.PlaneGeometry(0.15, 3); dash.rotateX(-PI / 2); const list = [];
  for (let z = -318; z < 318; z += 7) if (Math.abs(z) > 10) list.push([0, z, 0]);
  for (let x = -318; x < 318; x += 7) if (Math.abs(x) > 10) list.push([x, 0, PI / 2]);
  const im = new THREE.InstancedMesh(dash, mk, list.length); list.forEach(([x, z, r], i) => { _m.makeRotationY(r).setPosition(x, 0.055, z); im.setMatrixAt(i, _m); }); scene.add(im); }
plane(0.1, 5.8, 12.4, 12.9, mk, 0.055, 2);    // stop line (hero side)
plane(-5.8, -0.1, -10.1, -9.6, mk, 0.055, 2);
// zebra
for (let k = 0; k < 6; k++) { const x = -5 + k * 2.0; plane(x, x + 1.0, 8.4, 11.4, mk, 0.055, 2); }
// houses
const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b7a93'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(22 + i * 80, 30 + j * 78, 50, 52); c.fillStyle = '#fff3c4'; c.fillRect(102, 108, 50, 52); });
const hcols = ['#f1c27d', '#e8a87c', '#d5e1df', '#f6e3b4', '#c9d6a3', '#e9b7b0', '#b8cfe0', '#f2d0a4'];
const houses = [];
function houseRow(axis, side, from, to, seed) {
  const R = rng(seed); let p = from;
  while (p < to) { const w = 8 + R() * 5, h = 7 + R() * 5, d = 10, col = hcols[(R() * hcols.length) | 0];
    const c = p + w / 2; const off = side * (10.5 + d / 2);
    const g = new THREE.Group(); if (axis === 'z') g.position.set(off, 0, c); else { g.position.set(c, 0, off); g.rotation.y = PI / 2; } scene.add(g);
    const m = new THREE.Mesh(new THREE.BoxGeometry(d, h, w - 0.6), L(col, { map: winT })); m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.3, 0); sh.lineTo(d / 2 + 0.3, 0); sh.lineTo(0, 3.2); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: w - 0.4, bevelEnabled: false }); rg.translate(0, 0, -(w - 0.4) / 2);
    const rf = new THREE.Mesh(rg, L('#a9533a')); rf.position.y = h; rf.castShadow = true; g.add(rf);
    houses.push(g); p += w; }
}
for (const s of [-1, 1]) { houseRow('z', s, 11, 300, 10 + s); houseRow('z', s, -300, -11, 20 + s); houseRow('x', s, 11, 300, 30 + s); houseRow('x', s, -300, -11, 40 + s); }
// trees on the pavements
{ const pts = []; for (let z = -300; z < 300; z += 16) for (const x of [-8.6, 8.6]) if (Math.abs(z) > 20) pts.push([x, z]);
  for (let x = -300; x < 300; x += 16) for (const z of [-8.9, 8.9]) if (Math.abs(x) > 20) pts.push([x, z]);
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.22, 3.2, 6), L('#6d4a2b'), pts.length);
  const lf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7, 1), new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }), pts.length);
  pts.forEach(([x, z], i) => { _m.makeTranslation(x, 1.6, z); tr.setMatrixAt(i, _m); _m.makeTranslation(x, 4.1, z); lf.setMatrixAt(i, _m); lf.setColorAt(i, _c.set(['#e08a2c', '#d1662a', '#c9a32b', '#e2b43a'][i % 4])); });
  tr.castShadow = lf.castShadow = true; scene.add(tr); scene.add(lf); }
// autumn leaves on the road
const LEAVES = [];
{ const R = rng(7); for (let i = 0; i < 700; i++) { const z = (R() - 0.5) * 300, x = (R() - 0.5) * 11; if (Math.abs(z) < 8 || (z > 8 && z < 19 && x > 0)) continue; LEAVES.push([x, z, R() * PI, R()]); } }
const leafGeo = new THREE.CircleGeometry(0.22, 5); leafGeo.rotateX(-PI / 2); leafGeo.scale(1, 1, 0.6);
const LIM = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ color: '#fff' }), LEAVES.length);
LEAVES.forEach(([x, z, r, c], i) => { LIM.setColorAt(i, _c.set(['#d9622b', '#e8a33a', '#b5452a', '#f0c14b'][(c * 4) | 0])); });
LIM.userData.noAO = true; LIM.frustumCulled = false; scene.add(LIM);
// traffic lights
const LIGHTS = [];
function makeTL(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 3.0, 8), STD('#455a64')); pole.position.y = 1.5; pole.castShadow = true; g.add(pole);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.2, 0.3), STD('#263238')); hd.position.y = 3.4; hd.castShadow = true; g.add(hd);
  const mats = ['#ff2a2a', '#ffb300', '#22ee55'].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  const lamps = mats.map((m, i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.13, 14), m); l.position.set(0, 3.78 - i * 0.38, 0.16); g.add(l); return l; });
  LIGHTS.push({ lamps, mats }); return g;
}
makeTL(6.8, 9.0, 0); makeTL(-6.8, -9.0, 0);
function setLights(st) { LIGHTS.forEach(L_ => { L_.mats[0].color.set(st === 'r' ? '#ff2a2a' : '#3a1010'); L_.mats[1].color.set('#3a2a08'); L_.mats[2].color.set(st === 'g' ? '#22ee55' : '#0c3016'); }); }

// ---------------- street sweeper ----------------
const SW = new THREE.Group(); SW.scale.setScalar(1.3); scene.add(SW);   // origin: ground centre, front = +z
const SWB = new THREE.Group(); SW.add(SWB);     // body (tilt, wobble)
const orange = STD('#ff8a1d', { roughness: 0.45, metalness: 0.15 }), white = STD('#f5f5f0', { roughness: 0.5 }), dark = STD('#2b2f33', { roughness: 0.7 });
const SWE = {};
{ const add = (geo, m, x, y, z, p = SWB) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  add(new THREE.BoxGeometry(5, 2.0, 10), white, 0, 1.7, 0);
  add(new THREE.BoxGeometry(5.1, 0.35, 10.1), orange, 0, 0.85, 0);
  // cab with face
  add(new THREE.BoxGeometry(5, 3.6, 3.0), orange, 0, 4.5, 3.3);
  const faceT = canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#ff8a1d'; c.fillRect(0, 0, w, h); });
  const face = add(new THREE.PlaneGeometry(5, 3.6), L('#fff', { map: faceT }), 0, 4.5, 4.81);
  // windscreen strip above the eyes
  add(new THREE.BoxGeometry(4.4, 0.7, 0.1), STD('#24323d', { roughness: 0.1, metalness: 0.6 }), 0, 6.0, 4.82);
  SWE.eyes = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 1.25, 4.75, 4.82); SWB.add(eg);
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.82, 24, 16), STD('#ffffff', { roughness: 0.25 })); w.scale.z = 0.5; eg.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), STD('#121212', { roughness: 0.2 })); p.position.z = 0.36; p.scale.z = 0.5; eg.add(p);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff' })); hl.position.set(0.12, 0.12, 0.52); eg.add(hl);
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.86, 24, 12, 0, PI * 2, 0, PI / 2), orange); lid.scale.z = 0.56; eg.add(lid);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.42, 18), new THREE.MeshBasicMaterial({ color: '#ff6f91', transparent: true, opacity: 0, depthWrite: false })); cheek.position.set(s * 0.55, -1.05, 0.06); cheek.userData.noAO = true; eg.add(cheek);
    return { eg, w, p, hl, lid, cheek, s }; });
  // grille mouth: smile torus + flat
  SWE.mouth = add(new THREE.TorusGeometry(0.75, 0.13, 8, 20, PI), dark, 0, 3.25, 4.85); SWE.mouth.rotation.z = PI;
  SWE.flat = add(new THREE.BoxGeometry(1.6, 0.22, 0.12), dark, 0, 3.15, 4.85);
  // bumper + headlights
  add(new THREE.BoxGeometry(5.2, 0.5, 0.5), dark, 0, 1.0, 5.0);
  for (const s of [-1, 1]) { const hl = add(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 16), new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff3b0', emissiveIntensity: 0.8 }), s * 2.0, 1.7, 4.82); hl.rotation.x = PI / 2; }
  // hopper (tank) – pivots at its back-bottom edge for tipping
  const HOP = new THREE.Group(); HOP.position.set(0, 2.7, -5.0); SWB.add(HOP); SWE.hop = HOP;
  add(new THREE.BoxGeometry(5, 4.4, 6.6), white, 0, 2.2, 3.3, HOP);
  const sT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#f5f5f0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff8a1d'; c.fillRect(0, h - 60, w, 60); c.fillStyle = '#1b5e20'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CITY CLEAN', w / 2, 95); });
  for (const s of [-1, 1]) { const sp = add(new THREE.PlaneGeometry(6.4, 1.6), L('#fff', { map: sT }), s * 2.52, 2.6, 3.3, HOP); sp.rotation.y = s * PI / 2; }
  const lid = new THREE.Group(); lid.position.set(0, 4.4, 0.05); HOP.add(lid); SWE.lid = lid;
  add(new THREE.BoxGeometry(5.1, 0.25, 6.6), orange, 0, 0.12, 3.3, lid);
  const door = new THREE.Group(); door.position.set(0, 4.4, -0.05); HOP.add(door); SWE.door = door;
  add(new THREE.BoxGeometry(5.0, 4.4, 0.2), orange, 0, -2.2, 0, door);
  // beacons
  const bm = () => new THREE.MeshStandardMaterial({ color: '#ff9800', emissive: '#ff8a00', emissiveIntensity: 1.2, transparent: true, opacity: 0.92 });
  SWE.bigB = add(new THREE.CylinderGeometry(0.42, 0.48, 0.7, 16), bm(), -0.6, 6.65, 3.3);
  // brushes: two disc brushes at the front corners + roller
  SWE.brushes = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 2.45, 0.25, 5.7); SWB.add(g);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 1.4), dark); arm.position.set(0, 0.55, -0.6); g.add(arm);
    const spinG = new THREE.Group(); g.add(spinG);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.25, 20), dark); disc.position.y = 0.35; spinG.add(disc);
    const brT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#e0b32c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a6a12'; c.lineWidth = 3; for (let x = 0; x < w; x += 10) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
    const br = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 1.6, 0.5, 28, 1, true), STD('#ffffff', { map: brT, side: THREE.DoubleSide, roughness: 0.9 })); br.position.y = 0.05; spinG.add(br);
    for (let k = 0; k < 3; k++) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.5), STD('#b71c1c')); st.position.set(0, 0.5, 0); st.rotation.y = k * PI / 3; spinG.add(st); }
    return spinG; });
  for (const [x, z] of [[-2.35, 3.0], [2.35, 3.0], [-2.35, -3.4], [2.35, -3.4]]) { const w = makeWheel(1.0, 0.6); scene.remove(w); w.position.set(x, 1.0, z); SWB.add(w); }
  SW.traverse(o => { if (o.isMesh && !o.userData.noAO) o.castShadow = true; }); }
// little beacon (pops onto the hero)
const LB = new THREE.Group(); scene.add(LB);
{ const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 16), dark); base.position.y = 0.06; LB.add(base);
  const dome = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.42, 16), new THREE.MeshStandardMaterial({ color: '#ff9800', emissive: '#ff8a00', emissiveIntensity: 1.2, transparent: true, opacity: 0.92 })); dome.position.y = 0.33; LB.add(dome); LB.userData.dome = dome;
  LB.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const LB_ON_SW = V3(0.75, 6.38, 3.3);
// scanner beam
const SCAN = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 4, 1, true), new THREE.MeshBasicMaterial({ color: '#ff1744', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
SCAN.geometry.translate(0, -0.5, 0); SCAN.userData.noAO = true; scene.add(SCAN);
const SCANL = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.08), new THREE.MeshBasicMaterial({ color: '#ff1744', toneMapped: false })); SCANL.userData.noAO = true; scene.add(SCANL);

// ---------------- hero ----------------
const heroP = new THREE.Group(); scene.add(heroP);
const hero = makeCar('#1e88e5'); scene.remove(hero); heroP.add(hero); hero.position.y = -0.8;
const ud = hero.userData;
ud.bodyG.children[1].material = ud.bodyG.children[1].material.clone(); ud.bodyG.children[1].material.color.set('#4d6b82');
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const glowSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hazL = [[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].map(p => { const s = glowSp('#ffa000', 0.8); s.position.set(...p); ud.bodyG.add(s); return s; });
const bigGlow = glowSp('#ff9800', 2.6); scene.add(bigGlow);
const lbGlow = glowSp('#ff9800', 1.4); scene.add(lbGlow);
// wipers
const WIP = [];
{ const n = V3(0, 0.645, -0.764).normalize(), g = V3(0, 0.764, 0.645);
  const basis = new THREE.Matrix4().makeBasis(V3(1, 0, 0), g, n);
  for (const x0 of [-0.62, 0.12]) { const base = new THREE.Group(); base.quaternion.setFromRotationMatrix(basis); base.position.set(x0, 1.0, -1.13).add(n.clone().multiplyScalar(0.09)); ud.bodyG.add(base);
    const arm = new THREE.Group(); base.add(arm);
    const a = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.035, 0.03), STD('#111')); a.position.x = 0.33; arm.add(a);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), STD('#222')); bl.position.set(0.34, 0, 0.02); arm.add(bl);
    WIP.push(arm); } }

// ---------------- depot (far set) ----------------
const D = V3(700, 0, 0);
{ plane(D.x - 45, D.x + 45, -45, 45, L('#a9a49b'), 0.05, 20);
  const wallM = L('#c7bfb1');
  const wl = new THREE.Mesh(new THREE.BoxGeometry(90, 6, 1), wallM); wl.position.set(D.x, 3, -32); wl.receiveShadow = true; scene.add(wl);
  const shed = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 14), L('#8fa7b5')); shed.position.set(D.x + 26, 4.5, -22); shed.castShadow = true; scene.add(shed);
  const sT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#1b5e20'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CITY DEPOT', w / 2, h / 2 + 6); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), L('#fff', { map: sT })); sg.position.set(D.x - 6, 7.4, -31.4); scene.add(sg);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(14.4, 3.9, 0.3), L('#0d3311')); sb.position.set(D.x - 6, 7.4, -31.65); scene.add(sb);
  for (const dx of [-12, 0]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 6, 0.3), L('#555')); p.position.set(D.x + dx, 3, -31.5); scene.add(p); } }
const HEAP_C = V3(D.x, 0, -18);
{ const heap = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16, 0, PI * 2, 0, PI / 2), L('#9b6a3a')); heap.scale.set(8, 3.6, 6.5); heap.position.copy(HEAP_C); heap.receiveShadow = true; heap.castShadow = true; scene.add(heap);
  const R = rng(5), N = 900; const im = new THREE.InstancedMesh(leafGeo, new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide }), N);
  for (let i = 0; i < N; i++) { const a = R() * PI * 2, r = Math.sqrt(R()); const x = Math.cos(a) * r, z = Math.sin(a) * r; const y = Math.sqrt(Math.max(0, 1 - r * r));
    _m.compose(_v.set(HEAP_C.x + x * 8, y * 3.6 + 0.03, HEAP_C.z + z * 6.5), _q.setFromEuler(_e.set(R() - 0.5, R() * 6, R() - 0.5)), _s.set(2.2, 2.2, 2.2)); im.setMatrixAt(i, _m); im.setColorAt(i, _c.set(['#d9622b', '#e8a33a', '#b5452a', '#f0c14b', '#7a5230'][(R() * 5) | 0])); }
  im.userData.noAO = true; scene.add(im);
  // junk on the heap
  const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.25, 8, 18), STD('#222')); tyre.position.set(HEAP_C.x - 4, 2.4, HEAP_C.z + 2.5); tyre.rotation.set(1.1, 0, 0.3); scene.add(tyre);
  const box_ = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), L('#c8a27a')); box_.position.set(HEAP_C.x + 4.5, 1.9, HEAP_C.z + 2.0); box_.rotation.set(0.2, 0.5, 0.25); scene.add(box_); }
// props that come out of the tank
const CAN = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1.3, 18), STD('#e53935', { metalness: 0.6, roughness: 0.3 })); CAN.castShadow = true; scene.add(CAN);
const BOOT = new THREE.Group(); scene.add(BOOT);
{ const bm = STD('#5d4037', { roughness: 0.8 }); const leg = new THREE.Mesh(new THREE.BoxGeometry(0.8, 1.5, 0.9), bm); leg.position.y = 0.75; BOOT.add(leg); const ft = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.6, 1.9), bm); ft.position.set(0, 0.3, 0.5); BOOT.add(ft); const sole = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.15, 1.95), STD('#212121')); sole.position.set(0, 0.05, 0.5); BOOT.add(sole); BOOT.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const FLY = Array.from({ length: 60 }, (_, i) => ({ a: hash(i) * PI * 2, v: 3 + 5 * hash(i + 99), u: hash(i + 7), c: ['#d9622b', '#e8a33a', '#b5452a', '#f0c14b'][i % 4] }));
const FLYIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshLambertMaterial({ color: '#fff', side: THREE.DoubleSide }), FLY.length); FLY.forEach((f, i) => FLYIM.setColorAt(i, _c.set(f.c))); FLYIM.frustumCulled = false; FLYIM.userData.noAO = true; scene.add(FLYIM);
// seagull
const GULL = new THREE.Group(); scene.add(GULL); const gull = {};
{ const wm = STD('#fafafa'), gm = STD('#9ea7ad'), ym = STD('#ffc107');
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.4, 16, 12), wm); body.scale.set(0.8, 0.75, 1.4); GULL.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.38, -0.5); GULL.add(head); gull.head = head;
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), wm); head.add(hm);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.34, 8), ym); beak.rotation.x = -PI / 2; beak.position.set(0, -0.03, -0.32); head.add(beak);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), STD('#111')); e.position.set(s * 0.15, 0.06, -0.14); head.add(e); }
  gull.wings = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.25, 0.15, 0); GULL.add(p); const w = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.05, 0.55), gm); w.position.x = s * 0.45; p.add(w); const tip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.4), STD('#222')); tip.position.x = s * 0.95; p.add(tip); return p; });
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.4), gm); tail.position.set(0, 0.05, 0.6); GULL.add(tail);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), STD('#ff9800')); l.position.set(s * 0.12, -0.38, 0); GULL.add(l); }
  GULL.scale.setScalar(1.6); GULL.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- motion ----------------
const HERO_X = 1.8, STOPZ = 15.2;
const heroIn = mono([[0, 70], [tFirst, STOPZ + 0.6], [tRed + 0.2, STOPZ]]);
// sweeper hook path: comes along the cross street from +x and turns into our street
const SWPATH = new THREE.CatmullRomCurve3([V3(80, 0, -3.2), V3(40, 0, -3.2), V3(12, 0, -3.2), V3(4.5, 0, -2.4), V3(1.0, 0, -1.0), V3(0.5, 0, -1.5)]);
const swU = mono([[tThen - 0.2, 0], [tCorner + 0.3, 0.72], [tSize + 0.3, 0.97], [tHouse + 0.4, 1]]);
const SW_HOME = V3(0.5, 0, -1.5);
// wrong: reverse chase
const heroW = mono([[tRev - 0.05, STOPZ], [tFast + 0.3, 36], [tFav, 52], [tWhirr + 0.1, 61]]);
const swW = mono([[tGet - 0.2, SW_HOME.z], [tBad, 14], [tFav, 36], [tWhirr + 0.1, 51.0], [tCatch + 0.4, 53.0]]);
// right
const swR = mono([[tRew1, SW_HOME.z], [tStay, SW_HOME.z], [tTiny, -0.3], [tStops + 0.2, 0.2]]);
const tTurn0 = tOff - 0.4, tTurn1 = tTog + 0.5;
const swRz2 = mono([[tTurn1 - 0.2, 0.2], [tMum, -4], [S('right7').start, -40], [TOTAL, -120]]);
const heroR = mono([[tTurn1, STOPZ], [tMum + 0.4, 9], [S('right7').start, -24], [TOTAL, -104]]);

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HeroW = (off, lk, fov = 40) => t => { const p = heroP.position; return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + lk[0], lk[1], p.z + lk[2]), fov]; };
const SwW = (off, lk, fov = 44) => t => { const p = SW.position; return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + lk[0], lk[1], p.z + lk[2]), fov]; };
const camKeys = [
  [0.0, HeroW([-1.0, 3.0, 10], [0, 1.8, -25], 42)],
  [tFirst, HeroW([-1.2, 3.4, 9.5], [0, 2.4, -25], 42)],
  ...cut(tThen - 0.15, Ac([-9.5, 3.5, 5.0], [30, 4.5, -3], 44)),
  [tCorner + 0.3, Ac([-9.5, 3.8, 5.5], [3, 5.0, 2], 44)],
  ...cut(tSize - 0.2, Ac([-1.5, 1.3, 23], [0.6, 4.8, 0], 46)),
  [tBrushes - 0.3, Ac([-1.5, 1.4, 22.5], [0.6, 4.8, 0], 46)],
  ...cut(tBrushes - 0.25, Ac([-5.5, 1.8, 13], [0.5, 0.6, 6], 46)),
  [tThinks - 0.25, Ac([-5.5, 1.8, 12.5], [0.5, 0.8, 6], 46)],
  ...cut(tThinks - 0.2, Ac([-6.5, 8, 31], [1.0, 3.2, 8], 46)),
  [S('hook2').end + 0.4, Ac([-6.5, 8, 30], [1.0, 3.2, 8], 46)],
  // wrong
  [tRev - 0.3, Ac([-6.5, 8, 30], [1.0, 3.2, 8], 46)],
  ...cut(tRev - 0.25, HeroW([-1.5, 5.5, 18], [0, 3.0, -8], 46)),
  [tFav, HeroW([-1.5, 5.5, 20], [0, 3.5, -10], 46)],
  ...cut(tWhirr - 0.2, Ac([-3.5, 4.5, 82], [0.5, 3.0, 63], 44)),
  [tSpin - 0.1, Ac([-3.5, 4.5, 81], [0.5, 2.8, 63], 44)],
  ...cut(tSpin - 0.05, Ac([-4.5, 6, 79], [0.5, 2.4, 63], 46)),
  [tSlurp - 0.3, Ac([-4.5, 6.3, 79.5], [0.5, 2.6, 63], 46)],
  ...cut(tSlurp - 0.25, Ac([-3, 10, 94], [0.5, 7, 56], 46)),
  [tDepot - 0.4, Ac([-3, 10.5, 94], [0.5, 7.5, 56], 46)],
  ...cut(tDepot - 0.3, Ac([D.x - 30, 13, 16], [D.x, 4, -9], 44)),
  [tAndYou - 0.3, Ac([D.x - 28, 12, 14], [D.x, 4, -11], 44)],
  ...cut(tAndYou - 0.25, Ac([D.x - 20, 9, -5], [D.x - 0.5, 4.6, -18], 42)),
  [tRew0, Ac([D.x - 18, 8.5, -6.5], [D.x - 0.5, 4.8, -18], 42)],
  // right
  ...cut(tRew1, Ac([-6.5, 8, 31], [1.0, 3.2, 8], 46)),
  ...cut(tHaz - 0.2, HeroW([-2.0, 2.0, 7.5], [0, 1.2, -2], 46)),
  [tWipers - 0.2, HeroW([-2.0, 2.0, 7.2], [0, 1.2, -2], 46)],
  ...cut(tWipers - 0.15, HeroW([-1.2, 2.8, -6.5], [0, 1.2, 0], 44)),
  [tNow - 0.3, HeroW([-1.0, 2.9, -6.2], [0, 1.3, 0], 44)],
  ...cut(tNow - 0.25, Ac([-5.2, 2.4, 34], [1.0, 3.6, 7], 46)),
  [tStops - 0.3, Ac([-5.2, 2.6, 33], [1.0, 3.6, 7], 46)],
  ...cut(tStops - 0.25, Ac([-1.0, 4.4, 25], [0.5, 5.6, 3], 46)),
  [tPop - 0.3, Ac([-1.0, 4.4, 24], [0.5, 5.8, 3], 46)],
  ...cut(tPop - 0.25, Ac([-6.5, 9, 31], [1.0, 4.5, 8], 46)),
  [S('right5').end + 0.3, Ac([-6.0, 7.0, 26], [1.6, 2.5, 12], 46)],
  ...cut(tGreen - 0.15, Ac([-7, 10, 34], [0.5, 4, 2], 46)),
  [tMum - 0.3, Ac([-7, 10, 33], [0.5, 4, 0], 46)],
  ...cut(tMum - 0.25, SwW([-4, 6.5, -22], [0, 2.5, 6], 46)),
  [tYouS - 0.3, SwW([-4, 6.5, -23], [0, 2.5, 6], 46)],
  ...cut(tYouS - 0.25, HeroW([-1.6, 2.8, -7.5], [0, 1.2, 0], 44)),
  [S('right7').start - 0.2, HeroW([-1.6, 2.8, -7.2], [0, 1.2, 0], 44)],
  ...cut(S('right7').start - 0.15, HeroW([-5, 9, 20], [0, 3, -12], 44)),
  [TOTAL, HeroW([-8, 18, 34], [0, 3, -16], 44)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.error('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

function rateFn(t) { const right = isRight(t); if (!right) { if (t > tDepot - 0.3) return 0; return ramp(t, tBrushes - 0.3, tBrushes + 0.4) * 14; }
  return 14 * (1 - ramp(t, tStops - 0.3, tStops + 0.4)) + 14 * ramp(t, tGreen, tTurn0); }
// ---------------- update ----------------
let screen = {};
let spin = 0, prevPos = null, brushAng = 0, prevT = null;
function update(t) {
  const right = isRight(t);
  const depot = !right && t > tDepot - 0.3;
  // ---------- sweeper ----------
  let sp = V3(80, 0, -3.2), syaw = -PI / 2, brushRate = 0;
  if (t > tThen - 0.2) { const u = swU(t); const p = SWPATH.getPointAt(u), tg = SWPATH.getTangentAt(Math.min(0.999, u)); sp.copy(p); syaw = Math.atan2(tg.x, tg.z); }
  if (t > tHouse + 0.4) { sp.copy(SW_HOME); syaw = 0; }
  brushRate = ramp(t, tBrushes - 0.3, tBrushes + 0.4) * 14;
  let tipA = 0, doorA = 0, lidA = 0;
  if (!right) {
    if (t > tGet - 0.2) { sp.z = swW(t); syaw = 0; }
    if (depot) { sp.set(D.x, 0, 0); syaw = 0; brushRate = 0;
      tipA = -0.5 * ramp(t, tDepot, tComes); doorA = 1.25 * ramp(t, tDepot + 0.2, tComes); }
    lidA = !depot ? 1.6 * win(t, tSlurp - 0.45, tTank + 0.35, 0.25) : 0;
  } else {
    if (t < tTurn0) { sp.z = swR(t); syaw = 0; }
    else if (t < tTurn1) { sp.z = 0.2; syaw = PI * ease((t - tTurn0) / (tTurn1 - tTurn0)); }
    else { sp.z = swRz2(t); syaw = PI; }
    brushRate = 14 * (1 - ramp(t, tStops - 0.3, tStops + 0.4)) + 14 * ramp(t, tGreen, tTurn0);
  }
  SW.position.copy(sp); SW.rotation.y = syaw;
  SWE.hop.rotation.x = tipA; SWE.door.rotation.x = doorA; SWE.lid.rotation.x = -lidA;
  // body wobble
  const aww = right ? win(t, tBaby - 0.6, tPop - 0.1, 0.3) : 0;
  SWB.rotation.set(0, 0, 0.06 * aww * Math.sin(t * 3)); SWB.position.y = 0.04 * Math.sin(t * 9) * (brushRate > 1 ? 1 : 0);
  let ba = 0; for (let x = 0; x < t; x += 0.04) ba += rateFn(x) * 0.04;
  SWE.brushes.forEach((b, i) => b.rotation.y = (i ? 1 : -1) * ba);
  SW.updateMatrixWorld(true);
  // ---------- face ----------
  const angry = !right && t > tThinks - 0.2 && t < tDepot;
  const softK = right ? ramp(t, tEyes - 0.1, tSoft + 0.3) : 0;
  SWE.eyes.forEach(e => {
    let lid = -0.62 * PI;                                        // open
    if (angry || (right && t < tStay)) lid = lerp(-0.62 * PI, 0.18, 1);   // narrowed
    if (right && t >= tStay) lid = lerp(0.18, -0.62 * PI, ramp(t, tStay, tHaz)); // opens again (curious)
    if (right) lid = lerp(lid, 0.42, softK);                          // soft: heavy lids
    e.lid.rotation.set(lid, 0, angry ? e.s * 0.25 : 0);
    const big = 1 + 0.45 * softK; e.p.scale.set(big, big, 0.5);
    // pupils look at the car
    e.p.position.set(-0.08 * e.s * (1 - softK), -0.12, 0.36);
    e.cheek.material.opacity = 0.8 * softK;
  });
  SWE.mouth.visible = !angry; SWE.flat.visible = angry;
  // ---------- hero ----------
  let hp = V3(HERO_X, 0.8, heroIn(t)), hyaw = 0, hvis = true, inTank = false;
  if (!right) {
    if (t > tRev - 0.05) hp.z = heroW(t);
    if (t > tWhirr + 0.1 && !depot) {
      // caught in front of the brushes, spun round and round, then up into the tank
      const k = ramp(t, tWhirr + 0.1, tCatch + 0.3);
      const front = SW.localToWorld(V3(0, 0.62, 7.6));
      hp.lerpVectors(V3(HERO_X, 0.8, heroW(tWhirr + 0.1)), front, k);
      hyaw = -2.2 * Math.max(0, t - tWhirr - 0.2) * ramp(t, tWhirr, tSpin) - 6.5 * Math.max(0, t - tSpin);
      if (t > tSlurp - 0.15) { const u = clamp((t - tSlurp + 0.15) / 0.8); const a = front, b = SW.localToWorld(V3(0, 7.8, -1.6));
        hp.set(lerp(a.x, b.x, u), lerp(a.y, b.y, u) + 6 * Math.sin(PI * u), lerp(a.z, b.z, u)); if (u >= 1) hvis = false; inTank = true; }
    }
    if (depot) { hvis = t > tAndYou - 0.1;
      const top = V3(HEAP_C.x - 0.6, 3.6 + 0.8, HEAP_C.z + 0.6), out = SW.localToWorld(V3(0, 3.0, -7.0));
      const u = ramp(t, tAndYou - 0.1, tAndYou + 0.45); hp.lerpVectors(out, top, u); hp.y += 2.2 * Math.sin(PI * u);
      hyaw = 0.4; }
  } else {
    hp.z = t > tTurn1 ? heroR(t) : STOPZ;
  }
  heroP.position.copy(hp);
  if (depot && t > tAndYou - 0.1) heroP.rotation.set(-0.22 * ramp(t, tAndYou + 0.3, tAndYou + 0.5), 0.4, 0.18 * ramp(t, tAndYou + 0.3, tAndYou + 0.5), 'YXZ');
  else heroP.rotation.set(0, hyaw, 0);
  heroP.visible = hvis; heroP.updateMatrixWorld(true);
  if (prevPos) { const d = heroP.position.distanceTo(prevPos); if (d < 3) spin -= d / 0.34 * (!right && t > tRev && t < tWhirr ? -1 : 1); }
  prevPos = heroP.position.clone(); ud.wheels.forEach(w => w.rotation.x = spin);
  // ---------- hazards + wipers ----------
  const haz = right && t > tHaz - 0.05; const on = Math.floor((t - tHaz) * 2.6) % 2 === 0;
  ud.bl.L.emissiveIntensity = ud.bl.R.emissiveIntensity = haz && on ? 3 : 0; hazL.forEach(s => s.material.opacity = haz && on ? 0.9 : 0);
  const wipe = right && t > tWipers - 0.05; const wph = (t - tWipers) * 2 * PI * 1.25;
  WIP.forEach(a => a.rotation.z = wipe ? 0.06 + 1.44 * (0.5 - 0.5 * Math.cos(wph)) : 0.06);
  ud.tl.emissiveIntensity = !right && t > tRev && t < tWhirr ? 1.6 : 0.35;   // reversing lights-ish
  // ---------- beacons ----------
  const bOn = t > tThen;
  const bpulse = 0.5 + 0.5 * Math.sin(t * 9);
  SWE.bigB.material.emissiveIntensity = bOn ? 0.6 + 1.2 * bpulse : 0.2;
  bigGlow.visible = bOn && !(depot && false); bigGlow.position.copy(SW.localToWorld(V3(-0.6, 6.7, 3.3))); bigGlow.material.opacity = bOn ? 0.35 + 0.45 * bpulse : 0;
  // little beacon
  let lbw;
  if (right && t > tPop - 0.05) { const u = clamp((t - tPop + 0.05) / (tRoofR - tPop + 0.05)); const a = SW.localToWorld(LB_ON_SW.clone()), b = heroP.localToWorld(V3(0, 0.83, 0.3));
    lbw = a.lerp(b, u); lbw.y += 7 * Math.sin(PI * u); LB.rotation.set(u < 1 ? u * PI * 4 : 0, 0, 0); }
  else { lbw = SW.localToWorld(LB_ON_SW.clone()); LB.rotation.set(0, 0, 0); }
  if (right && t > tRoofR) { lbw = heroP.localToWorld(V3(0, 0.83, 0.3)); LB.quaternion.copy(heroP.quaternion); }
  LB.position.copy(lbw); LB.visible = !depot;
  const lp2 = 0.5 + 0.5 * Math.sin(t * 9 + 1.5);
  LB.userData.dome.material.emissiveIntensity = bOn ? 0.6 + 1.2 * lp2 : 0.2;
  lbGlow.visible = LB.visible && bOn; lbGlow.position.copy(LB.localToWorld(V3(0, 0.35, 0))); lbGlow.material.opacity = 0.3 + 0.4 * lp2;
  // ---------- scanner ----------
  const sc = !right ? win(t, tThinks - 0.1, tWhat - 0.1, 0.2) : 0;
  SCAN.visible = SCANL.visible = sc > 0.01;
  if (sc > 0.01) { const src = SW.localToWorld(V3(0, 6.0, 4.9)); const k = 0.5 + 0.5 * Math.sin((t - tThinks) * 4.5); const tgt = V3(HERO_X, 0.95 + 0.45 * Math.sin(PI * k), STOPZ - 2.0 + 4.0 * k);
    const d = tgt.clone().sub(src); const len = d.length(); SCAN.position.copy(src); SCAN.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); SCAN.scale.set(1.15, len, 0.12); SCAN.material.opacity = 0.32 * sc;
    SCANL.position.copy(tgt); SCANL.rotation.set(0, 0, 0); }
  // ---------- traffic lights ----------
  setLights(right && t > tGreen - 0.1 ? 'g' : 'r');
  // ---------- leaves (swept) ----------
  LEAVES.forEach(([x, z, r], i) => { let hide = false;
    if (!right && t > tGet - 0.2 && !depot) { const fz = sp.z + 6.2; if (z < fz && z > 6 && Math.abs(x - sp.x) < 3.4) hide = true; }
    if (right && t > tTurn1) { const fz = sp.z - 6.2; if (z > fz && z < -6 && Math.abs(x - sp.x) < 3.4) hide = true; }
    _m.compose(_v.set(x, hide ? -5 : 0.06, z), _q.setFromEuler(_e.set(0, r, 0)), _s.set(1, 1, 1)); LIM.setMatrixAt(i, _m); });
  LIM.instanceMatrix.needsUpdate = true;
  // ---------- depot props ----------
  const outP = SW.localToWorld(V3(0, 3.0, -7.0));
  CAN.visible = BOOT.visible = FLYIM.visible = depot;
  if (depot) {
    const land = (t0, dest, rot) => { const u = ramp(t, t0, t0 + 0.5); const p = outP.clone().lerp(dest, u); p.y += 2.0 * Math.sin(PI * u); return p; };
    CAN.position.copy(land(tCan - 0.25, V3(HEAP_C.x + 2.8, 3.2, HEAP_C.z + 1.6))); CAN.rotation.set(PI / 2, 0.4, ramp(t, tCan - 0.25, tCan + 0.25) * 6);
    if (t < tCan - 0.25) CAN.visible = false;
    BOOT.position.copy(land(tBoot - 0.25, V3(HEAP_C.x - 2.8, 2.6, HEAP_C.z + 2.2))); BOOT.rotation.set(0.3, 0.8 + ramp(t, tBoot - 0.25, tBoot + 0.25) * 5, 0.2);
    if (t < tBoot - 0.25) BOOT.visible = false;
    FLY.forEach((f, i) => { const age = t - (tLeaves - 0.3) - f.u * 0.5; let p;
      if (age < 0) p = V3(0, -50, 0); else { const tt = Math.min(age, 1.4); p = V3(outP.x + Math.cos(f.a) * f.v * 0.8 * tt, Math.max(2.0 + 1.5 * f.u, outP.y + 3 * tt - 4.9 * tt * tt * 0.6), outP.z - 1 - f.v * tt * 0.8 + Math.sin(f.a) * 1.5 * tt); }
      _m.compose(p, _q.setFromEuler(_e.set(age * 6 + f.a, age * 4, f.u * 3)), _s.set(1, 1, 1)); FLYIM.setMatrixAt(i, _m); });
    FLYIM.instanceMatrix.needsUpdate = true;
  }
  // seagull
  const gOn = depot && t > tGull - 1.4;
  GULL.visible = gOn;
  if (gOn) { const land = tRoofW - 0.1; const roofW = heroP.localToWorld(V3(0.15, 0.84 + 0.62, 0.2)); const u = clamp((t - (tGull - 1.4)) / (land - tGull + 1.4));
    const st = V3(HEAP_C.x + 14, 14, HEAP_C.z - 8); const p = st.lerp(roofW, ease(u)); GULL.position.copy(p);
    GULL.rotation.set(0, u < 1 ? -2.3 : -0.6 + 0.4 * Math.sin(t * 1.5), 0);
    const flap = u < 1 ? Math.sin(t * 16) * 0.9 : 0; gull.wings.forEach((w, i) => { const s = i ? 1 : -1; w.rotation.set(0, u < 1 ? 0 : s * 1.35, u < 1 ? s * flap : 0); });
    gull.head.rotation.set(0, 0, u >= 1 ? 0.3 * Math.sin(t * 2) : 0); }
  // ---------- camera ----------
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 2500; camera.updateProjectionMatrix();
  let shake = !right ? win(t, tWhirr - 0.03, tWhirr + 0.4, 0.06) + win(t, tAndYou + 0.3, tAndYou + 0.6, 0.06) : win(t, tRoofR - 0.03, tRoofR + 0.3, 0.06) * 0.6;
  applyCam(c, t, shake > 0.02 ? 0.08 * shake : 0);
  camera.updateMatrixWorld(true);
  screen = { car: project(heroP.position.clone().add(V3(0, 0.6, 0))), sw: project(SW.localToWorld(V3(0, 5, 4))), lb: project(LB.position.clone()) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, a, b, r = 90, col = YEL) { const al = win(gT, a, b, 0.15); if (al <= 0 || !p.ok) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.8 + 0.2 * back((gT - a) / 0.3)), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('6:00 AM', '#5e35b1', tSix - 0.1, tEmpty - 0.15, 60);
    P_('EMPTY STREETS', '#5e35b1', tEmpty - 0.1, tFirst - 0.15, 56);
    P_('FIRST AT THE RED LIGHT', RED, tFirst - 0.1, tThen - 0.1, 48);
    P_('A STREET SWEEPER', '#ef6c00', tSweeper - 0.15, tSize - 0.15, 54);
    P_('THE SIZE OF A HOUSE', '#ef6c00', tSize - 0.1, tBrushes - 0.15, 52, iconWarn);
    P_('BRUSHES SPINNING', '#ef6c00', tBrushes - 0.1, tThinks - 0.2, 54, iconWarn);
    P_('SCAN: RUBBISH DETECTED', RED, tThinks - 0.1, tWhat - 0.1, 46, iconWarn);
    P_('REVERSE!', RED, tRev - 0.15, tGet - 0.1, 62, iconX);
    P_('GET OUT OF ITS WAY', RED, tGet - 0.1, tBad - 0.1, 52, iconX);
    P_('BAD IDEA', RED, tBad - 0.1, tRuns - 0.2, 62, iconX);
    P_('RUNAWAY RUBBISH = ITS FAVOURITE', RED, tRuns - 0.2, tWhirr - 0.1, 40, iconWarn);
    floatText('WHIRR!', W / 2, 860, t, tWhirr - 0.05, tWhirr + 1.0, 140, YEL, -0.06);
    P_('ROUND AND ROUND', RED, tSpin - 0.15, tSlurp - 0.2, 56, iconX);
    floatText('SLURP!', W / 2, 860, t, tSlurp - 0.05, tSlurp + 0.9, 140, YEL, 0.06);
    P_('THE DEPOT', '#1b5e20', tDepot - 0.2, tLeaves - 0.2, 58);
    P_('LEAVES', '#6d4c41', tLeaves - 0.15, tCan - 0.15, 58);
    P_('A CAN', '#6d4c41', tCan - 0.15, tBoot - 0.15, 58);
    P_('AN OLD BOOT', '#6d4c41', tBoot - 0.15, tAndYou - 0.15, 58);
    P_('...AND YOU', RED, tAndYou - 0.15, tRew0, 60, iconX);
  } else {
    P_('STAY WHERE YOU ARE', GREEN, tStay - 0.15, tHaz - 0.1, 50, iconCheck);
    P_('HAZARDS ON', GREEN, tHaz - 0.1, tWipers - 0.15, 58, iconCheck);
    P_('WIPERS: FULL SPEED', GREEN, tWipers - 0.1, tBlink - 0.15, 54, iconCheck);
    P_('BLINKING + SWEEPING', GREEN, tBlink - 0.1, tNow - 0.2, 54, iconCheck);
    P_('A TINY STREET SWEEPER', GREEN, tNow - 0.15, S('right3').end + 0.3, 48, iconCheck);
    P_('IT STOPS', GREEN, tStops - 0.2, tEyes - 0.15, 60, iconCheck);
    P_('EYES GO SOFT', '#ec407a', tEyes - 0.1, tBaby - 0.6, 56, iconHeart);
    P_("YOU'RE ITS BABY", '#ec407a', tBaby - 0.5, S('right4').end + 0.3, 56, iconHeart);
    floatText('POP!', W / 2, 860, t, tPop - 0.05, tPop + 0.8, 140, YEL, -0.06);
    P_('ITS LITTLE ORANGE LIGHT', '#ef6c00', tGives - 0.1, S('right5').end + 0.3, 46, iconHeart);
    P_('GREEN', GREEN, tGreen - 0.1, tOff - 0.1, 62, iconCheck);
    P_('OFF YOU GO TOGETHER', GREEN, tOff - 0.1, tMum - 0.15, 52, iconCheck);
    P_('MUM SWEEPS THE STREET', GREEN, tMum - 0.1, tYouS - 0.15, 48, iconCheck);
    P_('YOU SWEEP THE WINDSCREEN', GREEN, tYouS - 0.1, S('right7').start - 0.1, 44, iconCheck);
  }
}
window.dbg = { heroP, camera, SW };
start(update, hud);
