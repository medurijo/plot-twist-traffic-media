// Episode 108: roadworks in the old town (a street on a hill), red light. Next to you they're knocking down a building with a
// wrecking ball. Then the chain snaps, the ball comes loose and rolls down the street, straight at you.
// wrong: run! full throttle down the hill -> the ball is faster, smashes through the market (crates, melons fly) -> at the bottom
//        ten roadworks barrels lined up like bowling pins -> STRIKE: your car ends up standing among the pins like a pin.
// right: don't race it, stay, handbrake, hazards -> right behind you there's a speed bump -> the ball hits it: boing, hops right
//        over your roof like a beach ball -> lands in the builders' sand pile, plop -> the crane hooks it back on, builders cheer,
//        your car gets a hard hat.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, placeCar, applyCam, blink, hemi, sun, makeWheel,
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
const tRoad = WT('hook1', 'Roadworks'), tRed = WT('hook1', 'Red'), tNext = WT('hook1', 'Next'), tKnock = WT('hook1', 'knocking');
const tThen = WT('hook2', 'Then'), tChain = WT('hook2', 'chain'), tSnaps = WT('hook2', 'snaps'), tWreck = WT('hook2', 'wrecking'), tLoose = WT('hook2', 'loose'),
  tRolls = WT('hook2', 'rolls'), tStraight = WT('hook2', 'straight'), tWhat = WT('hook2', 'What');
const tRun = WT('wrong1', 'run'), tFull = WT('wrong1', 'Full'), tHill = WT('wrong1', 'hill');
const tBad = WT('wrong2', 'Bad'), tFaster = WT('wrong2', 'faster'), tRolls2 = WT('wrong2', 'rolls'), tMarket = WT('wrong2', 'market'), tCrates = WT('wrong2', 'Crates'),
  tMelons = WT('wrong2', 'Melons'), tEvery = WT('wrong2', 'Everything');
const tBottom = WT('wrong3', 'bottom'), tTen = WT('wrong3', 'ten'), tBarrels = WT('wrong3', 'barrels'), tLined = WT('wrong3', 'Lined'), tBowl = WT('wrong3', 'bowling'), tStrike = WT('wrong3', 'Strike');
const tDont = WT('right2', "Don't"), tStay = WT('right2', 'Stay'), tHand = WT('right2', 'Handbrake'), tHaz = WT('right2', 'Hazard');
const tBecause = WT('right3', 'Because'), tSpeed = WT('right3', 'speed'), tBump = WT('right3', 'bump');
const tHits = WT('right4', 'hits'), tBoing = WT('right4', 'boing'), tHops = WT('right4', 'hops'), tOver = WT('right4', 'over'), tRoof = WT('right4', 'roof');
const tLands = WT('right5', 'lands'), tSand = WT('right5', 'sand'), tPlop = WT('right5', 'Plop');
const tCrane = WT('right6', 'crane'), tHooks = WT('right6', 'hooks'), tBack = WT('right6', 'back'), tBuilders = WT('right6', 'builders'), tCheer = WT('right6', 'cheer'),
  tYour = WT('right6', 'your'), tHard = WT('right6', 'hard'), tHat = WT('right6', 'hat');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- terrain: a street down a hill (down = -z), flat plaza at the bottom ----------------
const G = 0.09;
const sp = (x, r = 5) => r * Math.log1p(Math.exp(x / r));
const HG = z => G * (sp(z + 130) - sp(z - 80));
const G3 = (x, dy, z) => V3(x, HG(z) + dy, z);
const BG = new THREE.Color('#a6d3f2');
scene.background = BG.clone(); scene.fog.color.set('#dcebf5'); scene.fog.near = 160; scene.fog.far = 700;
function strip(x0, x1, z0, z1, mat, dy, nz, ux = 4, uz = 4, recv = true) {
  const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 1, nz); g.rotateX(-PI / 2);
  const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i) + (x0 + x1) / 2, z = p.getZ(i) + (z0 + z1) / 2; p.setXYZ(i, x, HG(z) + dy, z); uv.setXY(i, x / ux, z / uz); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = recv; scene.add(m); return m;
}
const grassT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = 205 + Math.random() * 50 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, true);
{ const g = new THREE.PlaneGeometry(300, 760, 30, 300); g.rotateX(-PI / 2); const p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i) - 60; p.setXYZ(i, x, HG(z) - 0.03, z); uv.setXY(i, x / 18, z / 18); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, L('#8ccd52', { map: grassT })); m.receiveShadow = true; scene.add(m); }
const cobT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5e5a55'; c.fillRect(0, 0, w, h); const R = rng(7);
  for (let row = 0; row < 8; row++) for (let k = -1; k < 9; k++) { const x = k * 32 + (row % 2) * 16, y = row * 32; const v = 112 + R() * 40 | 0;
    c.fillStyle = `rgb(${v},${v - 4},${v - 10})`; c.beginPath(); c.roundRect(x + 2, y + 2, 28, 28, 9); c.fill(); } }, true);
const roadM = L('#ffffff', { map: cobT });
const paveT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b9b2a5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#9d968a'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, true);
const paveM = L('#ffffff', { map: paveT });
strip(-4.5, 4.5, -130, 110, roadM, 0.015, 120, 2.6, 2.6);
strip(-6.9, -4.5, -128, 110, paveM, 0.09, 120, 3, 3); strip(4.5, 6.9, -128, 110, paveM, 0.09, 120, 3, 3);
strip(-17, 17, -222, -126, paveM, 0.01, 40, 3.5, 3.5);
const dirtM = L('#a68a64', { map: grassT });
strip(-34, -6.9, 10, 52, dirtM, 0.02, 20, 6, 6);
const mkM = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
strip(0.3, 4.4, -3.9, -3.4, mkM, 0.03, 1);                      // stop line

// ---------------- houses ----------------
const winT = (wall) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = wall; c.fillRect(0, 0, w, h);
  c.fillStyle = 'rgba(255,255,255,0.10)'; for (let i = 0; i < 300; i++) c.fillRect(Math.random() * w, Math.random() * h, 3, 3);
  c.fillStyle = '#f5efe3'; c.fillRect(70, 52, 116, 160); c.fillStyle = '#3c5468'; c.fillRect(80, 62, 96, 140);
  c.fillStyle = '#8fb3cc'; c.fillRect(84, 66, 40, 60); c.fillRect(132, 66, 40, 60); c.fillStyle = '#f5efe3'; c.fillRect(124, 62, 8, 140); c.fillRect(80, 128, 96, 7);
  c.fillStyle = '#4d7a52'; c.fillRect(40, 56, 26, 152); c.fillRect(190, 56, 26, 152); c.fillStyle = 'rgba(0,0,0,0.2)'; for (let y = 64; y < 204; y += 12) { c.fillRect(42, y, 22, 3); c.fillRect(192, y, 22, 3); }
  c.fillStyle = '#e8e0d0'; c.fillRect(60, 212, 136, 12); }, true);
const WALLS = ['#f3d9a4', '#efb8a0', '#cfe0e8', '#f6ead2', '#c9dcb8', '#f2c4c4', '#e9d4f0', '#f7e29a'].map(c => winT(c));
const roofM = [STD('#b5462e', { roughness: 0.8 }), STD('#9c3d2a', { roughness: 0.8 }), STD('#7a4b3a', { roughness: 0.8 })];
const HOUSES = [];
function addHouse(x0, x1, zc, len, h, wi, ri) {
  const zlo = zc - len / 2, yb = Math.min(HG(zlo), HG(zc + len / 2)) - 1, yt = HG(zc) + h, hh = yt - yb, dep = Math.abs(x1 - x0);
  const tA = WALLS[wi].clone(); tA.needsUpdate = true; tA.repeat.set(len / 3.2, hh / 3.4); tA.offset.set(0, (yb % 3.4) / 3.4);
  const tB = WALLS[wi].clone(); tB.needsUpdate = true; tB.repeat.set(dep / 3.2, hh / 3.4);
  const mA = L('#fff', { map: tA }), mB = L('#fff', { map: tB });
  const b = new THREE.Mesh(new THREE.BoxGeometry(dep, hh, len), [mA, mA, mB, mB, mB, mB]); b.position.set((x0 + x1) / 2, yb + hh / 2, zc); b.castShadow = b.receiveShadow = true; scene.add(b);
  const sh = new THREE.Shape(); sh.moveTo(-dep / 2 - 0.35, 0); sh.lineTo(dep / 2 + 0.35, 0); sh.lineTo(0, Math.min(4.2, dep * 0.45)); sh.lineTo(-dep / 2 - 0.35, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: len + 0.4, bevelEnabled: false }); rg.translate(0, 0, -(len + 0.4) / 2);
  const r = new THREE.Mesh(rg, roofM[ri]); r.position.set((x0 + x1) / 2, yt, zc); r.castShadow = true; r.receiveShadow = true; scene.add(r);
  HOUSES.push(b); return b;
}
{ const R = rng(1081);
  for (const side of [-1, 1]) { let z = 110; let k = side > 0 ? 3 : 0;
    while (z > -126) { const len = 7 + R() * 4.5; const zc = z - len / 2;
      const skip = side < 0 && zc > 8 && zc < 54;      // demolition site on the left
      if (!skip) addHouse(side * 6.9, side * (6.9 + 9 + R() * 3), zc, len, 8.5 + R() * 5.5, k % WALLS.length, k % 3);
      z -= len; k++; } }
  // plaza houses
  for (const side of [-1, 1]) { let z = -128; let k = 2; while (z > -214) { const len = 8 + R() * 4; addHouse(side * 17.5, side * 28, z - len / 2, len, 9 + R() * 4, (k + (side > 0 ? 4 : 0)) % WALLS.length, k % 3); z -= len; k++; } }
  for (let x = -17; x < 17; x += 8.5) addHouse(x, x + 8.5, -226, 8, 10 + R() * 4, (x / 8.5 + 6 | 0) % WALLS.length, 1);
}
// trees on the hillside
{ const R = rng(33), pts = []; while (pts.length < 420) { const x = (R() - 0.5) * 260, z = -380 + R() * 620; if (Math.abs(x) < 32 || (Math.abs(x) < 40 && z < -110)) continue; pts.push([x, z, 0.8 + R() * 0.9, R()]); }
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.22, 0.32, 2.2, 6), L('#6d4a2b'), pts.length);
  const leaf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.3, 1), new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }), pts.length);
  pts.forEach(([x, z, s, r], i) => { const y = HG(z); _m.compose(_v.set(x, y + 1.1 * s, z), _q.identity(), _s.set(s, s, s)); trunk.setMatrixAt(i, _m);
    _e.set(r * 3, r * 6, 0); _q.setFromEuler(_e); _m.compose(_v.set(x, y + 3.4 * s, z), _q, _s.set(s, s * 1.2, s)); leaf.setMatrixAt(i, _m); leaf.setColorAt(i, _c.set(['#3f8f2e', '#4fa336', '#2f7a28', '#5fb33f'][(r * 4) | 0])); });
  trunk.castShadow = leaf.castShadow = true; scene.add(trunk); scene.add(leaf); }

// ---------------- demolition site: half-demolished house, crawler crane, fence ----------------
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const DH = addHouse(-9.0, -18, 22, 12, 11, 0, 2);
const holeT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const R = rng(5); c.fillStyle = '#2a2420'; c.beginPath();
  for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, r = 95 + R() * 30; c.lineTo(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); } c.fill();
  c.fillStyle = '#4a3f38'; for (let i = 0; i < 10; i++) c.fillRect(60 + R() * 130, 70 + R() * 120, 22, 9); });
const HOLES = [[22.6, 7.6, 3.6], [21.2, 8.3, 4.6]].map(([z, y, s]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshLambertMaterial({ map: holeT, transparent: true, alphaTest: 0.4 }));
  m.position.set(-8.97, HG(22) + y, z); m.rotation.y = PI / 2; scene.add(m); return m; });
// fence
{ const fT = canvasTex(128, 64, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#ff7a1a'; c.lineWidth = 5; for (let x = -64; x < w + 64; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, h); c.stroke(); c.beginPath(); c.moveTo(x + 32, 0); c.lineTo(x, h); c.stroke(); } c.lineWidth = 8; c.beginPath(); c.moveTo(0, 4); c.lineTo(w, 4); c.moveTo(0, h - 4); c.lineTo(w, h - 4); c.stroke(); }, true);
  fT.repeat.set(16, 1); const g = new THREE.PlaneGeometry(36, 1.2, 18, 1); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const zz = 30 - p.getX(i); p.setXYZ(i, 0, p.getY(i), zz); }
  for (let i = 0; i < p.count; i++) { const zz = p.getZ(i); p.setY(i, p.getY(i) + HG(zz) + 0.7); }
  const f = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: fT, transparent: true, alphaTest: 0.4, side: THREE.DoubleSide })); f.position.x = -6.75; f.userData.noAO = true; scene.add(f); }
// crawler crane
const TIP = V3(-4.5, HG(22) + 17.4, 22);
const CRB = V3(-17, HG(42), 42);
const yelM = STD('#f2b705', { roughness: 0.45, metalness: 0.15 }), darkM = STD('#33373d', { roughness: 0.5, metalness: 0.4 }), steelM = STD('#59606a', { metalness: 0.7, roughness: 0.35 });
{ const dir = V3(TIP.x - CRB.x, 0, TIP.z - CRB.z).normalize(); const yaw = Math.atan2(dir.x, dir.z);
  const C = new THREE.Group(); C.position.copy(CRB); C.rotation.y = yaw; scene.add(C);
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; C.add(m); return m; };
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(1.1, 1.2, 7.2), darkM, s * 2.0, 0.6, 0);
  add(new THREE.BoxGeometry(3.4, 0.6, 3.4), darkM, 0, 1.45, 0);
  add(new THREE.BoxGeometry(3.6, 2.4, 5.4), yelM, 0, 2.9, -0.8);
  add(new THREE.BoxGeometry(3.4, 1.8, 1.4), darkM, 0, 2.7, -3.9);
  const cab = add(new THREE.BoxGeometry(1.3, 2.0, 1.9), yelM, -1.95, 3.1, 1.4);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.0), STD('#9fd3ff', { roughness: 0.1, metalness: 0.3, emissive: '#2a4d66' })); win.position.set(-1.95, 3.5, 2.36); C.add(win);
  const lab = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#f2b705'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 80px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DEMOLISH-O', w / 2, h / 2 + 4, w - 20); });
  for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.15), L('#fff', { map: lab })); lp.position.set(s * 1.815, 3.0, -1.0); lp.rotation.y = s * PI / 2; C.add(lp); }
  C.updateMatrixWorld();
  const PIV = C.localToWorld(V3(0, 4.0, 1.4)), AF = C.localToWorld(V3(0, 8.0, -2.6));
  const latT = canvasTex(64, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#f2b705'; c.lineWidth = 8; c.strokeRect(4, -10, w - 8, h + 20); c.lineWidth = 5; c.beginPath(); c.moveTo(4, 0); c.lineTo(w - 4, h / 2); c.lineTo(4, h); c.stroke(); }, true);
  const d = TIP.clone().sub(PIV), len = d.length(); latT.repeat.set(1, len / 1.6);
  const boom = new THREE.Mesh(new THREE.BoxGeometry(1.1, len, 1.1), new THREE.MeshLambertMaterial({ map: latT, transparent: true, alphaTest: 0.45, side: THREE.DoubleSide }));
  boom.position.copy(PIV).addScaledVector(d, 0.5); boom.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); boom.userData.noAO = true; scene.add(boom);
  const rod = (a, b, r, mat) => { const dd = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, dd.length(), 6), mat); m.position.copy(a).addScaledVector(dd, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), dd.normalize()); scene.add(m); return m; };
  rod(AF, TIP, 0.05, darkM); rod(C.localToWorld(V3(0, 4.0, -1.8)), AF, 0.12, yelM);
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 16), darkM); sh.position.copy(TIP); sh.rotation.z = PI / 2; scene.add(sh);
}

// ---------------- roadworks at the light: traffic light, cones, barrier, sand pile, speed bump ----------------
const TLG = new THREE.Group(); TLG.position.set(5.7, HG(-5) + 0.09, -5); scene.add(TLG);
const lampM = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const LRED = lampM('#3a0a0a'), LAMB = lampM('#3a2a08'), LGRN = lampM('#0a2a10');
const haloR = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ff3030', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
const haloG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#30ff60', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
{ const yel = STD('#f2b705'), dk = STD('#2b2e33');
  const tr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 1.8), yel); tr.position.y = 0.6; tr.castShadow = true; TLG.add(tr);
  for (const x of [-0.62, 0.62]) { const w = makeWheel(0.3, 0.18); w.position.set(x, 0.3, 0); TLG.add(w); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 8), dk); pole.position.y = 2.3; pole.castShadow = true; TLG.add(pole);
  const hs = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.75, 0.45), dk); hs.position.set(0, 4.3, 0); hs.castShadow = true; TLG.add(hs);
  [[LRED, 4.85], [LAMB, 4.3], [LGRN, 3.75]].forEach(([m, y]) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), m); l.position.set(0, y, 0.235); TLG.add(l);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 16, 1, true, 0, PI), dk); v.rotation.x = PI / 2; v.position.set(0, y + 0.02, 0.33); TLG.add(v); });
  haloR.position.set(0, 4.85, 0.4); haloR.scale.setScalar(1.3); TLG.add(haloR); haloG.position.set(0, 3.75, 0.4); haloG.scale.setScalar(1.3); TLG.add(haloG); }
const coneM = STD('#ff6d00', { roughness: 0.5 }), whiteM = STD('#ffffff'), blackM = STD('#222');
function cone(x, z) { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.78, 16), coneM); c.position.y = 0.43; g.add(c);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 16), whiteM); band.position.y = 0.5; g.add(band);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.6), blackM); base.position.y = 0.03; g.add(base); g.position.set(x, HG(z) + 0.015, z); g.traverse(o => o.isMesh && (o.castShadow = true)); scene.add(g); return g; }
for (let z = -6.5; z > -26; z -= 3.2) cone(0.0, z);
{ const bT = canvasTex(256, 64, (c, w, h) => { for (let x = -64; x < w + 64; x += 64) { c.fillStyle = '#e53935'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 32 + h, h); c.lineTo(x + h, h); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 32, 0); c.lineTo(x + 64, 0); c.lineTo(x + 64 + h, h); c.lineTo(x + 32 + h, h); c.fill(); } }, true);
  const b = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.32, 0.08), L('#fff', { map: bT })); b.position.set(-2.3, HG(-5.6) + 0.95, -5.6); b.castShadow = true; scene.add(b);
  for (const x of [-3.9, -0.7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), L('#ddd')); p.position.set(x, HG(-5.6) + 0.55, -5.6); scene.add(p); } }
const PILE = G3(-2.3, 0, -13.5);
const sandM = STD('#e0bf78', { roughness: 0.95 });
{ const g = new THREE.SphereGeometry(1, 40, 20, 0, PI * 2, 0, PI / 2); const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.06 * Math.sin(x * 9 + z * 7) + 0.05 * Math.sin(z * 13 - x * 5); p.setXYZ(i, x * 2.4 * n, Math.pow(Math.max(y, 0), 0.8) * 1.75, z * 2.4 * n); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, sandM); m.position.copy(PILE); m.position.y -= 0.05; m.castShadow = m.receiveShadow = true; scene.add(m);
  const sh = new THREE.Group(); sh.position.copy(PILE).add(V3(-2.4, 0, 1.2)); scene.add(sh);   // a shovel in the sand
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.5, 6), STD('#8d6e63')); st.position.y = 0.75; sh.add(st); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.04), STD('#90a4ae', { metalness: 0.6 })); bl.position.y = 0.05; sh.add(bl); sh.rotation.z = -0.25; }
const BUMPZ = 4.6;
{ const sT = canvasTex(256, 32, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#111' : '#ffcc00'; c.fillRect(x, 0, 32, h); } }, true); sT.repeat.set(3, 1);
  const g = new THREE.CylinderGeometry(0.55, 0.55, 9.0, 24, 1, false, 0, PI); g.rotateZ(PI / 2); g.rotateX(-PI / 2);
  const m = new THREE.Mesh(g, L('#fff', { map: sT })); m.scale.set(1, 1, 1); m.position.set(0, HG(BUMPZ) + 0.01, BUMPZ); m.rotation.x = Math.atan(G); m.scale.y = 0.42; m.castShadow = m.receiveShadow = true; scene.add(m); }

// ---------------- market stalls ----------------
const awnT = c1 => canvasTex(128, 64, (c, w, h) => { for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 2 ? '#fff' : c1; c.fillRect(x, 0, 16, h); } c.fillStyle = c1; for (let x = 0; x < w; x += 16) { c.beginPath(); c.arc(x + 8, h - 2, 8, 0, PI); c.fill(); } });
const woodM = STD('#a0703f', { roughness: 0.8 }), crateM = STD('#c99b5e', { roughness: 0.8 });
const melonT = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#3f8f2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f5a1a'; for (let x = 0; x < w; x += 10) c.fillRect(x, 0, 4, h); });
const melonM = STD('#ffffff', { map: melonT, roughness: 0.5 }), orangeM = STD('#ff9100', { roughness: 0.6 }), appleM = STD('#d32f2f', { roughness: 0.5 });
function stall(side, z, col, goods) {
  const P = new THREE.Group(); P.position.set(side * 6.6, HG(z) + 0.09, z); scene.add(P);   // pivot = outer bottom edge
  const S = new THREE.Group(); S.position.x = -side * 1.1; P.add(S);
  const add = (geo, mat, x, y, zz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); m.castShadow = m.receiveShadow = true; S.add(m); return m; };
  add(new THREE.BoxGeometry(1.9, 0.1, 3.0), woodM, 0, 0.9, 0); add(new THREE.BoxGeometry(1.9, 0.6, 0.08), woodM, -side * 0.0, 0.55, 1.46); add(new THREE.BoxGeometry(1.9, 0.6, 0.08), woodM, 0, 0.55, -1.46);
  for (const x of [-0.9, 0.9]) for (const zz of [-1.45, 1.45]) add(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), woodM, x, 1.3, zz);
  const aw = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 3.4), L('#fff', { map: awnT(col), side: THREE.DoubleSide })); aw.rotation.x = -PI / 2; aw.rotation.y = side * 0.3; aw.position.set(0, 2.7, 0); aw.castShadow = true; S.add(aw);
  const items = [];
  goods.forEach(([type, n], gi) => { for (let i = 0; i < n; i++) { let m; const lx = -0.55 + (i % 3) * 0.55 + (gi * 0.1), lz = -1.0 + Math.floor(i / 3) * 0.55 + gi * 1.1 - 0.4;
      if (type === 'melon') { m = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 12), melonM); m.scale.set(1, 0.85, 1.1); m.position.set(lx, 1.2, lz); }
      else if (type === 'orange') { m = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8), orangeM); m.position.set(lx * 0.8, 1.08, lz * 0.8); }
      else if (type === 'apple') { m = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), appleM); m.position.set(lx * 0.8, 1.08, lz * 0.8); }
      else { m = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.34, 0.42), crateM); m.position.set(lx, 1.12, lz); }
      m.castShadow = true; S.add(m); items.push(m); } });
  return { P, S, items, side, z };
}
const STALL_R = stall(1, -56, '#e53935', [['crate', 6], ['orange', 9]]);
const STALL_L = stall(-1, -63, '#2e7d32', [['melon', 9], ['crate', 3]]);
stall(-1, -47, '#1e88e5', [['apple', 9]]); stall(1, -69, '#ff8f00', [['melon', 6]]); stall(-1, -78, '#8e24aa', [['orange', 9]]); stall(1, -86, '#00897b', [['crate', 6]]);
// flying debris: detach items at impact, ballistic flight precomputed
const DEB = [];
function prepDebris(st, ti, R) { st.P.updateMatrixWorld(true);
  st.items.forEach((m, i) => { const p0 = m.getWorldPosition(V3(0, 0, 0)); const r = m.geometry.parameters.radius || 0.25;
    const v = V3(-st.side * (1 + R() * 5) * (R() < 0.3 ? -0.5 : 1), 6 + R() * 8, -3 - R() * 9); const spin = V3(R() * 12 - 6, R() * 12 - 6, R() * 12 - 6);
    let tt = 0, p = p0.clone(); const g = 20; for (; tt < 3; tt += 1 / 120) { p = p0.clone().addScaledVector(v, tt); p.y -= 0.5 * g * tt * tt; if (tt > 0.1 && p.y < HG(p.z) + r + 0.09) break; }
    p.y = HG(p.z) + r + 0.09; DEB.push({ m, st, p0, v, spin, ti: ti + i * 0.012, tl: tt, pl: p, g, local: m.position.clone(), q0: m.quaternion.clone() }); }); }
prepDebris(STALL_R, tCrates - 0.05, rng(11)); prepDebris(STALL_L, tMelons - 0.05, rng(12));

// ---------------- bowling pins = roadworks barrels at the bottom ----------------
const barT = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#ff6d00'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(0, 22, w, 18); c.fillRect(0, 62, w, 18); });
const barM = STD('#fff', { map: barT, roughness: 0.5 });
const PINX = 0.4, PINZ = -151.4, PINS = [];
{ const R = rng(77); let i = 0;
  for (let row = 0; row < 4; row++) for (let k = 0; k <= row; k++) { const x = PINX + (k - row / 2) * 1.0, z = PINZ - row * 1.15;
    const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 1.05, 18), barM); b.position.y = 0.62; g.add(b);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.12, 18), barM); top.position.y = 1.2; g.add(top);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.55, 0.1, 18), blackM); base.position.y = 0.05; g.add(base);
    g.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true)); g.position.set(x, HG(z), z); scene.add(g);
    const sx = x - PINX; const vx = (Math.abs(sx) < 0.1 ? (R() < 0.5 ? -1 : 1) : Math.sign(sx)) * (2.6 + R() * 3.4);
    const v = V3(vx, 6 + R() * 5, -3 - R() * 5); const tl = 2 * v.y / 20; const pl = V3(x + v.x * tl, 0.45, z + v.z * tl);
    PINS.push({ g, p0: g.position.clone(), v, tl, pl, ti: 0, yaw: R() * PI * 2, k: 1 + (R() * 2 | 0), row, i: i++ }); } }

// ---------------- the wrecking ball ----------------
const RB = 1.3, LC = 11.0, AMP = 0.55, PER = 4.4;
const tHit = tKnock + 0.1;                         // second hit (boom cue)
const tS = tHit + PER / 2;                         // snap at the street-side extreme
const tLand = tWreck + 0.1;
const BALL = new THREE.Group(); scene.add(BALL);
const ballT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#3b4047'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 45 + Math.random() * 40 | 0; c.fillStyle = `rgba(${v},${v + 3},${v + 8},0.6)`; c.fillRect(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 1.5); }
  c.fillStyle = 'rgba(150,90,50,0.35)'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * w, Math.random() * h, 6, 14 + Math.random() * 20);
  c.fillStyle = '#f4f4f4'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (const u of [0.25, 0.75]) { c.save(); c.translate(u * w, h / 2); c.scale(0.55, 1); c.fillText('5 T', 0, 0); c.restore(); } });
const ROLLG = new THREE.Group(); BALL.add(ROLLG);
{ const s = new THREE.Mesh(new THREE.SphereGeometry(RB, 40, 28), STD('#ffffff', { map: ballT, metalness: 0.55, roughness: 0.42 })); s.castShadow = s.receiveShadow = true; ROLLG.add(s);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.5, 0.36, 16), steelM); neck.position.y = RB - 0.02; ROLLG.add(neck);
  const lk = (y, ry) => { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), steelM); t.scale.set(0.8, 1.25, 1); t.position.y = y; t.rotation.y = ry; t.castShadow = true; ROLLG.add(t); return t; };
  lk(RB + 0.35, 0); lk(RB + 0.72, PI / 2); }
const CABLE = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 6), darkM); scene.add(CABLE);
const ENDLINK = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.07, 8, 16), steelM); ENDLINK.scale.set(0.8, 1.25, 1); scene.add(ENDLINK);
function rodTo(m, a, b, r = 1) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.set(r, Math.max(l, 0.01), r); }
const theta = t => -AMP * Math.cos(2 * PI * (t - tHit) / PER);
// ground path (z) per branch
const zbPre = mono([[tLand, 22.4], [tRolls - 0.2, 22.4], [tStraight, 21.8], [tWhat, 21.0], [REW_TARGET, 20.0]]);
const zbW = mono([[REW_TARGET, 20.0], [tFull, 16.5], [16.2, 11], [17.0, 5], [18.0, -7], [18.6, -16], [19.3, -27], [20.2, -43], [tCrates, -56], [tMelons, -63], [22.4, -73], [24.0, -97], [25.8, -117], [27.4, -134], [tStrike, -144.4], [tStrike + 0.5, -149.5], [tStrike + 1.4, -158], [tRew0, -161]]);
const xbW = mono([[REW_TARGET, 1.9], [19.8, 1.7], [20.6, 1.5], [tCrates, 3.3], [tMelons, -3.3], [22.4, -0.6], [23.5, 0.4], [tStrike, 0.4], [tStrike + 0.9, -2.0], [tRew0, -2.6]]);
const H0 = tBoing, H1 = tLands;                    // the hop (right)
const zbR = mono([[tRew1, 20.0], [36, 16.5], [39.5, 12.5], [41.9, 9.4], [tHits, 7.4], [H0, 5.7]]);
const HOPP0 = V3(1.9, HG(5.7) + RB + 0.1, 5.7), HOPP1 = V3(PILE.x, PILE.y + 1.55, PILE.z), HOPH = 3.6;
const hookY = mono([[tCrane - 0.3, 26], [tHooks + 0.15, 4.0], [tBack + 0.1, 3.0], [tBack + 0.45, 3.0], [tCheer + 0.4, 9], [TOTAL, 16]]);
let BP = V3(0, 0, 0), ballSpin = 0;
function ballState(t) { const right = isRight(t);
  if (t < tS) { const th = theta(t); const c = TIP.clone().add(V3(LC * Math.sin(th), -LC * Math.cos(th), 0)); return { p: c, rz: th, rx: 0, attached: true }; }
  if (t < tLand) { const c0 = TIP.clone().add(V3(LC * Math.sin(AMP), -LC * Math.cos(AMP), 0)); const u = (t - tS) / (tLand - tS); const y1 = HG(22.4) + RB;
    return { p: V3(lerp(c0.x, 1.9, u), lerp(c0.y, y1, u * u), lerp(22, 22.4, u)), rz: AMP * (1 - u), rx: 0 }; }
  let z, x = 1.9, y = 0, rz = 0;
  if (t < REW_TARGET + 0.001 || (!right && t < tRew0 + 0.5 && t <= REW_TARGET)) z = zbPre(t);
  else if (!right) { z = zbW(t); x = xbW(t); }
  else if (t < H0) z = zbR(t);
  else { // hop + sand pile + crane
    if (t < H1) { const u = (t - H0) / (H1 - H0); const p = HOPP0.clone().lerp(HOPP1, u); p.y += 4 * HOPH * u * (1 - u);
      return { p, rx: lerp((5.7 - 22.4) / RB, -6 * PI, u), rz: 0, hop: u }; }
    const sink = 0.35 * ramp(t, H1, H1 + 0.4) + 0.12 * ramp(t, tPlop - 0.05, tPlop + 0.2);
    const p = HOPP1.clone(); p.y -= sink; let rx = -6 * PI;
    if (t > tBack + 0.45) { const lift = hookY(t) - 3.0; p.y += lift; p.x += 0.25 * Math.sin((t - tBack) * 2.2) * ramp(t, tBack + 0.4, tBack + 1.2); }
    return { p, rx, rz: 0, inPile: true }; }
  // on the ground, rolling
  let hop = 0; const db = Math.abs(z - BUMPZ - 0.5); if (!right) hop = 0.35 * Math.max(0, 1 - db / 1.4);
  y = HG(z) + RB + hop;
  if (t < tLand + 0.9) y += 0.55 * Math.abs(Math.sin((t - tLand) * PI / 0.45)) * (1 - (t - tLand) / 0.9);
  rz = right ? 0 : -(x - 1.9) / RB;
  return { p: V3(x, y, z), rx: (z - 22.4) / RB, rz };
}

// ---------------- people (builders) ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 });
function person(shirt = '#ff6d00', hat = '#ffd000') {
  const g = new THREE.Group(); const sm = STD(shirt, { roughness: 0.6 });
  for (const x of [-0.14, 0.14]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 8), STD('#37474f')); l.position.set(x, 0.43, 0); g.add(l); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.75, 12), sm); b.position.y = 1.22; g.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.245, 0.08, 12), STD('#e0e0e0', { emissive: '#777' })); st.position.y = 1.1; g.add(st);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), skinM); hd.position.y = 1.8; g.add(hd);
  const ht = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 8, 0, PI * 2, 0, PI / 2), STD(hat)); ht.position.y = 1.86; g.add(ht);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 16), STD(hat)); br.position.set(0, 1.86, 0.05); g.add(br);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), blackM); e.position.set(s * 0.07, 1.83, 0.18); g.add(e); }
  const mo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#5d1a1a')); mo.position.set(0, 1.72, 0.18); mo.scale.set(1.2, 0.5, 0.5); g.add(mo); g.userData.mouth = mo;
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.32, 1.5, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.65, 8), sm); a.position.y = -0.32; p.add(a);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), skinM); hnd.position.y = -0.66; p.add(hnd); p.userData.hand = hnd; return p; });
  g.userData.arms = arms; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
const BLD = [[-5.6, -9.2, 0.9, '#ff6d00'], [-5.5, -17.5, 1.1, '#ff6d00'], [-6.0, -13.4, 1.4, '#fdd835']].map(([x, z, ry, c]) => { const p = person(c); p.position.set(x, HG(z) + 0.09, z); p.rotation.y = ry; p.userData.base = V3(x, HG(z) + 0.09, z); return p; });
const B0 = person('#ff6d00'); B0.position.set(-6.2, HG(14) + 0.09, 14.5); B0.rotation.y = 1.2;   // at the site, uphill

// hook block (right branch)
const HOOK = new THREE.Group(); scene.add(HOOK);
{ const blk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.9, 0.45), yelM); blk.position.y = 0.75; blk.castShadow = true; HOOK.add(blk);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.08, 8, 16, PI * 1.5), steelM); hk.position.y = 0.05; hk.rotation.z = PI * 0.75; HOOK.add(hk);
  const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 40, 6), darkM); cb.position.y = 21.2; HOOK.add(cb); }

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hzL = mkSp('#ffae00', 0.85), hzR = mkSp('#ffae00', 0.85);
[[-0.82, 0.78, -2.2, 0], [0.82, 0.78, -2.2, 1], [-0.78, 0.86, 2.24, 0], [0.78, 0.86, 2.24, 1]].forEach(p => { const s = new THREE.Sprite(p[3] ? hzR.material : hzL.material); s.scale.setScalar(0.85); s.position.set(p[0], p[1], p[2]); hero.userData.bodyG.add(s); });
const HAT = new THREE.Group(); scene.add(HAT);
{ const hm = STD('#ffd000', { roughness: 0.35 }); const d = new THREE.Mesh(new THREE.SphereGeometry(0.62, 28, 14, 0, PI * 2, 0, PI / 2), hm); d.scale.set(1, 0.85, 1.12); HAT.add(d);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.8, 0.05, 28), hm); br.scale.set(1, 1, 1.15); br.position.set(0, 0.02, -0.12); HAT.add(br);
  const rib = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 1.35), hm); rib.position.y = 0.5; HAT.add(rib);
  HAT.traverse(o => o.isMesh && (o.castShadow = true)); }
const HX = 1.9;
const zW = mono([[tFull, 0], [16.2, -8], [17.0, -15], [18.0, -26], [18.6, -33], [19.3, -41], [20.2, -52], [tCrates, -64], [tMelons, -70], [22.4, -79], [24.0, -104], [25.8, -133], [26.7, -148]]);
const xW = mono([[tFull, HX], [17, 1.2], [19, 0.4], [26.7, 0.4]]);
const zDrive = mono([[tExam + 1.5, 0], [tExam + 4.0, -14], [TOTAL + 1, -80]]);
const tK = tStrike - 0.02;
function heroPose(t) { const right = isRight(t);
  if (!right) { if (t < tFull) return { x: HX, z: 0 }; return { x: xW(t), z: zW(t) }; }
  return { x: HX, z: zDrive(t) }; }
function slopePose(x, z) { const hf = HG(z - 1.38), hr = HG(z + 1.38); return { x, z, y: (hf + hr) / 2 + 0.015, h: 0, pitch: Math.asin((hf - hr) / 2.76) }; }

// ---------------- puffs ----------------
const PUFFS = [];
function puff(t0, p, n, col, size, spread = 1.4, up = 1.0) { const R = rng(Math.round(t0 * 100)); for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s);
  const a = R() * PI * 2; PUFFS.push({ s, t0, p: p.clone(), d: V3(Math.cos(a) * spread * (0.4 + R()), up * (0.3 + R() * 0.8), Math.sin(a) * spread * (0.4 + R())), size: size * (0.7 + R() * 0.6) }); } }
puff(tHit, V3(-8.8, HG(22) + 8, 22), 10, '#c8b8a6', 2.2, 1.6, 0.6);
puff(tLand, G3(1.9, 0.2, 22.4), 12, '#d6cbbd', 2.0, 2.2, 0.7);
puff(tCrates, G3(5.0, 1.0, -56), 8, '#e0c89a', 1.8); puff(tMelons, G3(-5.0, 1.0, -63), 8, '#e0c89a', 1.8);
puff(tK, G3(0.4, 0.6, -150), 14, '#e8e0d4', 2.4, 2.6, 0.8);
puff(H1, PILE.clone().add(V3(0, 1.4, 0)), 16, '#ecd29a', 2.2, 2.6, 1.2); puff(tPlop, PILE.clone().add(V3(0, 1.6, 0)), 8, '#ecd29a', 1.6, 1.6, 1.0);
puff(tBoing, G3(1.9, 0.4, BUMPZ), 6, '#d6cbbd', 1.4, 1.6, 0.5);
// bricks at the hit
const BRICKS = Array.from({ length: 14 }, (_, i) => { const R = rng(500 + i); const m = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.22, 0.25), STD(['#b5523b', '#9c4632', '#c8b8a6'][i % 3])); m.castShadow = true; scene.add(m);
  return { m, p0: V3(-8.9, HG(22) + 7.6 + R() * 1.2, 21 + R() * 2.4), v: V3(0.8 + R() * 2.8, R() * 3, (R() - 0.5) * 3), s: V3(R() * 9, R() * 9, R() * 9) }; });

// ---------------- camera ----------------
const A = (p, l, fov = 40) => () => [G3(...p), G3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(HX, HG(0), 0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const BC = (off, look, fov = 40) => t => [V3(BP.x + off[0], HG(BP.z) + off[1], BP.z + off[2]), V3(BP.x + look[0], HG(BP.z) + look[1], BP.z + look[2]), fov];
const FB = (p, fov = 44) => t => [G3(...p), BP.clone(), fov];
const FBC = (p, fov = 44) => t => [G3(...p), BP.clone().lerp(V3(HX, HG(0) + 1, 0), 0.4), fov];
const camKeys = [
  // hook
  [0.0, A([7.5, 16, -33], [-2, 5, 14], 44)],
  [tRed - 0.4, A([6.8, 15, -30], [-2, 5, 14], 44)],
  ...cut(tRed - 0.35, A([4.2, 2.6, 8.5], [4.4, 2.6, -5], 42)),
  [tNext - 0.3, A([4.0, 2.6, 8.0], [4.4, 2.8, -5], 42)],
  ...cut(tNext - 0.25, A([5.6, 2.2, -5.5], [-5.5, 6.5, 22], 52)),
  [tThen - 0.25, A([5.6, 2.3, -5.0], [-5.0, 7.0, 22], 52)],
  ...cut(tThen - 0.2, A([7.5, 9.5, 12.5], [-1.0, 9.2, 22], 46)),
  [tWreck - 0.3, A([7.5, 9.0, 12.5], [0.6, 7.5, 22], 46)],
  ...cut(tWreck - 0.25, A([4.0, 2.2, 5.5], [1.4, 3.0, 22], 44)),
  [tLoose + 0.3, A([4.0, 2.0, 6.0], [1.6, 2.2, 22], 44)],
  ...cut(tLoose + 0.35, A([4.3, 2.4, -16], [1.9, 2.2, 10], 28)),
  [tWhat - 0.3, A([4.2, 2.4, -15], [1.9, 2.2, 10], 28)],
  ...cut(tWhat - 0.25, A([4.0, 2.2, -12.5], [1.9, 2.1, 8], 26)),
  [S('hook2').end + 0.6, A([3.9, 2.2, -11.5], [1.9, 2.1, 8], 26)],
  // wrong
  [tFull - 0.25, A([3.9, 2.2, -11.2], [1.9, 2.1, 8], 26)],
  ...cut(tFull - 0.2, HC([-1.2, 2.4, -12], [0, 1.0, 10], 44)),
  [tBad - 0.1, HC([-1.0, 2.4, -12], [0, 1.0, 10], 44)],
  ...cut(tBad - 0.05, BC([0.6, 7.5, 12], [0, 0, -14], 44)),
  [tRolls2 - 0.25, BC([0.5, 7.5, 12], [0, 0, -14], 44)],
  ...cut(tRolls2 - 0.2, HC([0.0, 2.6, -13], [0, 1.4, 8], 44)),
  [tCrates - 0.35, HC([0.0, 2.6, -13], [0, 1.4, 8], 44)],
  ...cut(tCrates - 0.3, A([0, 8.5, -86], [0.5, 1.0, -59], 40)),
  [tEvery - 0.25, A([0, 8.0, -86], [0.5, 1.0, -62], 40)],
  ...cut(tEvery - 0.2, HC([1.4, 1.7, -9], [0, 2.0, 6], 48)),
  [S('wrong2').end + 0.3, HC([1.4, 1.7, -9], [0, 2.0, 6], 48)],
  ...cut(tBottom - 0.4, A([0.6, 1.8, -167], [0.4, 3.4, -118], 40)),
  [tLined - 0.3, A([0.6, 1.8, -166], [0.4, 3.0, -130], 40)],
  ...cut(tLined - 0.25, A([-3.0, 4.8, -137], [0.4, 0.5, -153], 42)),
  [tStrike - 0.25, A([-3.0, 4.8, -137.5], [0.4, 0.5, -153], 42)],
  ...cut(tStrike - 0.2, A([2.0, 2.3, -171], [0.6, 2.0, -155], 46)),
  [tRew0, A([2.0, 2.4, -171.5], [0.7, 1.8, -156.5], 44)],
  // right
  ...cut(tRew1, A([4.3, 2.4, -16], [1.9, 2.2, 10], 28)),
  ...cut(tDont - 0.1, HC([-3.4, 1.6, -5.8], [0, 1.0, 0.4], 44)),
  [tHaz - 0.25, HC([-3.3, 1.6, -5.6], [0, 1.0, 0.4], 44)],
  ...cut(tHaz - 0.2, HC([3.4, 1.2, -4.2], [0, 0.95, 0.6], 42)),
  [S('right2').end + 0.3, HC([3.4, 1.2, -4.0], [0, 0.95, 0.6], 42)],
  ...cut(tBecause - 0.1, HC([0.2, 5.6, -6.5], [-0.2, 0.2, 6.5], 44)),
  [S('right3').end + 0.3, HC([0.2, 5.6, -6.2], [-0.2, 0.4, 7], 44)],
  ...cut(S('right4').start - 0.05, A([5.2, 1.0, -9.5], [1.9, 2.4, 6], 46)),
  [tHops - 0.05, A([5.2, 1.0, -9.5], [1.9, 2.8, 6], 46)],
  ...cut(tHops, FBC([0.9, 3.2, -27], 42)),
  [S('right4').end + 0.3, FBC([0.9, 3.2, -27], 42)],
  ...cut(tLands - 0.25, A([7.5, 2.8, -22], [-1.8, 1.6, -12.5], 44)),
  [S('right5').end + 0.2, A([7.3, 2.8, -21.5], [-1.8, 1.6, -12.5], 44)],
  ...cut(tCrane - 0.25, A([6.0, 2.6, -18], [-2.2, 4.6, -13.2], 46)),
  [tBuilders - 0.3, A([6.0, 2.8, -18.5], [-2.2, 6.0, -13.2], 46)],
  ...cut(tBuilders - 0.25, A([3.8, 2.4, -24], [-4.5, 2.4, -12], 46)),
  [tYour - 0.35, A([3.8, 2.4, -24], [-4.5, 2.4, -12], 46)],
  ...cut(tYour - 0.3, HC([-3.8, 2.4, -7.4], [0, 1.9, 0], 42)),
  [tExam - 0.3, HC([-3.9, 3.0, -7.8], [0, 3.0, 0], 44)],
  [tExam + 1.4, HC([-3.9, 3.0, -7.8], [0, 3.0, 0], 44)],
  [TOTAL, HC([-3.2, 2.8, -9.0], [0, 2.2, 0], 44)],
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
function update(t) {
  const right = isRight(t);
  // ---- ball ----
  const bs = ballState(t); BP = bs.p.clone(); BALL.position.copy(bs.p);
  BALL.rotation.set(0, 0, bs.rz); ROLLG.rotation.set(bs.rx || 0, 0, 0);
  ROLLG.scale.set(1, 1, 1);
  if (right && t > H0 - 0.25 && t < H0 + 0.35) { const k = t < H0 ? ramp(t, H0 - 0.25, H0) : 1 - ramp(t, H0, H0 + 0.35); const st = t < H0 ? -1 : 1; ROLLG.scale.set(1 - 0.12 * k * st, 1 + 0.15 * k * st, 1 - 0.12 * k * st); }
  if (right && t > H1 - 0.05 && t < H1 + 0.5) { const k = Math.sin(clamp((t - H1 + 0.05) / 0.55) * PI); ROLLG.scale.set(1 + 0.12 * k, 1 - 0.14 * k, 1 + 0.12 * k); }
  scene.updateMatrixWorld();
  // cable
  if (bs.attached) { const top = ROLLG.localToWorld(V3(0, RB + 0.9, 0)); rodTo(CABLE, TIP, top); ENDLINK.visible = false; }
  else { const age = t - tS; const ph = AMP * Math.cos(Math.min(age, 6) * 2.4) * Math.exp(-age * 0.35) * (t < REW_TARGET + 0.5 || !right ? 1 : 0.4);
    const end = TIP.clone().add(V3(8.6 * Math.sin(ph), -8.6 * Math.cos(ph), 0)); rodTo(CABLE, TIP, end); ENDLINK.visible = true; ENDLINK.position.copy(end).add(V3(0, -0.2, 0)); ENDLINK.rotation.set(0, 0, ph); }
  // facade holes + bricks
  HOLES[0].visible = true; HOLES[1].visible = t > tHit; HOLES[1].scale.setScalar(t > tHit ? back((t - tHit) / 0.3) : 0.01);
  BRICKS.forEach(b => { const a = t - tHit; if (a < 0 || (right && false)) { b.m.visible = false; return; } b.m.visible = true; const ta = Math.min(a, 2.5);
    const p = b.p0.clone().addScaledVector(b.v, ta); p.y -= 9 * ta * ta; const gy = HG(p.z) + 0.2; let landed = false; if (p.y < gy) { p.y = gy; landed = true; }
    if (landed) { const tl = Math.sqrt(Math.max(0, (b.p0.y - gy) / 9)); const pl = b.p0.clone().addScaledVector(b.v, tl); pl.y = gy; b.m.position.copy(pl); b.m.rotation.set(b.s.x * tl, b.s.y * tl, 0); }
    else { b.m.position.copy(p); b.m.rotation.set(b.s.x * ta, b.s.y * ta, b.s.z * ta); } });
  // stalls + debris
  for (const st of [STALL_R, STALL_L]) { const ti = st === STALL_R ? tCrates - 0.05 : tMelons - 0.05; const k = !right && t > ti ? easeOut(clamp((t - ti) / 0.45)) : 0; st.P.rotation.z = -st.side * 1.45 * k; st.P.position.x = st.side * (6.6 + 0.8 * k); }
  DEB.forEach(d => { const a = !right ? t - d.ti : -1; if (a <= 0) { if (d.m.parent !== d.st.S) d.st.S.add(d.m); d.m.position.copy(d.local); d.m.quaternion.copy(d.q0); return; }
    if (d.m.parent !== scene) scene.add(d.m); if (a < d.tl) { const p = d.p0.clone().addScaledVector(d.v, a); p.y -= 0.5 * d.g * a * a; d.m.position.copy(p); d.m.rotation.set(d.spin.x * a, d.spin.y * a, d.spin.z * a); }
    else { d.m.position.copy(d.pl); d.m.rotation.set(d.spin.x * d.tl, d.spin.y * d.tl, d.spin.z * d.tl); } });
  // pins
  PINS.forEach(P => { const ti = tK + 0.06 + P.row * 0.05; const a = !right ? t - ti : -1;
    if (a <= 0) { P.g.position.copy(P.p0); P.g.rotation.set(0, 0, 0); return; }
    const ta = Math.min(a, P.tl); const p = P.p0.clone().addScaledVector(P.v, ta); p.y = HG(p.z) + Math.max(0, P.v.y * ta - 10 * ta * ta);
    const u = ta / P.tl; P.g.position.copy(p); if (a >= P.tl) P.g.position.y = HG(p.z) + 0.42;
    P.g.rotation.set((PI / 2 + 2 * PI * P.k) * u, P.yaw * u, 0, 'YXZ'); });
  // ---- hero ----
  const hp = heroPose(t); let pose = slopePose(hp.x, hp.z);
  hero.scale.set(1, 1, 1);
  if (!right && t > tK) { // strike: flung into the pins, lands standing like a pin
    const a = t - tK, T = 0.95, u = clamp(a / T);
    const c0 = V3(0.4, 0.75, -148), c1 = V3(0.8, 2.2, -158.55);
    const c = c0.clone().lerp(c1, easeOut(u)); c.y += 5.5 * Math.sin(PI * u) * (1 - 0.3 * u);
    let rx = -(2 * PI + PI / 2) * easeOut(u), rz = 0;
    if (u >= 1) { const w = a - T; rx = -PI / 2 + 0.12 * Math.sin(w * 9) * Math.exp(-w * 2.5); rz = 0.14 * Math.sin(w * 6.5 + 1) * Math.exp(-w * 1.8); }
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, 0.2 * u, rz, 'YXZ'));
    const o = c.clone().sub(V3(0, 0.75, 0).applyQuaternion(q)); hero.position.copy(o); hero.quaternion.copy(q); hero.userData.prev = null;
  } else placeCar(hero, pose);
  HP = V3(hero.position.x, HG(hero.position.z), hero.position.z);
  scene.updateMatrixWorld();
  // ---- hat ----
  const hf0 = tYour + 0.05, hf1 = tHard + 0.15;
  HAT.visible = right && t > hf0 - 0.6;
  if (HAT.visible) { const roof = hero.userData.bodyG.localToWorld(V3(0, 1.62, 0.06)); const b = BLD[0];
    if (t < hf0) { const hand = b.userData.arms[1].userData.hand.getWorldPosition(V3(0, 0, 0)); HAT.position.copy(hand).add(V3(0, 0.25, 0)); HAT.scale.setScalar(0.45); HAT.rotation.set(0, 0, 0); }
    else if (t < hf1) { const u = (t - hf0) / (hf1 - hf0); const hand = b.userData.arms[1].userData.hand.getWorldPosition(V3(0, 0, 0)).add(V3(0, 0.25, 0)); const p = hand.lerp(roof, u); p.y += 4.0 * Math.sin(PI * u);
      HAT.position.copy(p); HAT.scale.setScalar(lerp(0.45, 1, u)); HAT.rotation.set(u * PI * 2, u * PI, 0); }
    else { HAT.position.copy(roof); const w = t - hf1; const sq = 0.12 * Math.sin(w * 16) * Math.exp(-w * 5); HAT.quaternion.copy(hero.userData.bodyG.getWorldQuaternion(new THREE.Quaternion())); HAT.scale.set(1 + sq, 1 - sq, 1 + sq); } }
  // ---- builders ----
  BLD.forEach((b, i) => { const ch = right && t > tCheer - 0.3 && t < tExam + 1.2; const j = ch ? Math.abs(Math.sin((t - tCheer) * 7 + i)) : 0;
    b.position.copy(b.userData.base); b.position.y += 0.25 * j; const up = ch ? ramp(t, tCheer - 0.3, tCheer) : 0;
    b.userData.arms[0].rotation.set(-2.8 * up, 0, -0.3 * up); b.userData.arms[1].rotation.set(-2.8 * up, 0, 0.3 * up);
    b.userData.mouth.scale.set(1.2, ch ? 1.4 : 0.5, 0.5);
    if (i === 0 && right && t > tYour - 0.7 && t < hf0 + 0.4) { b.userData.arms[1].rotation.set(lerp(-1.0, -2.9, ramp(t, hf0 - 0.3, hf0 + 0.1)), 0, 0); b.rotation.y = 0.5; } else if (i === 0) b.rotation.y = 0.9; });
  // ---- hook ----
  HOOK.visible = right && t > tCrane - 0.3;
  if (HOOK.visible) { const top = PILE.y + 1.55 + RB + 0.9; HOOK.position.set(PILE.x + (t > tBack + 0.45 ? 0.25 * Math.sin((t - tBack) * 2.2) * ramp(t, tBack + 0.4, tBack + 1.2) : 0), top - 0.35 + hookY(t) - 3.0 + (t < tBack + 0.45 ? 0 : 0), PILE.z); }
  // ---- lights ----
  const hazOn = right && t > tHaz - 0.05; const on = Math.floor(t * 2.6) % 2 === 0;
  blink(hero, t, hazOn, hazOn); hzL.material.opacity = hzR.material.opacity = hazOn && on ? 0.85 : 0;
  const green = right && t > tExam - 0.4;
  LRED.color.set(green ? '#3a0a0a' : '#ff2a2a'); LGRN.color.set(green ? '#22ff55' : '#0a2a10'); haloR.material.opacity = green ? 0 : 0.35; haloG.material.opacity = green ? 0.35 : 0;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();
  PUFFS.forEach(P => { const a = t - P.t0; const vis = a > 0 && a < 1.8; P.s.visible = vis; if (!vis) return; const u = a / 1.8; P.s.position.copy(P.p).addScaledVector(P.d, easeOut(u) * 1.6);
    P.s.scale.setScalar(P.size * (0.5 + u * 1.3)); const cd = c.p.distanceTo(P.s.position); P.s.material.opacity = 0.55 * (1 - u) * clamp((cd - 3) / 5); });
  const shake = (t > tLand - 0.05 && t < tLand + 0.35) ? 0.1 : (!right && t > tK && t < tK + 0.5) ? 0.12 : (right && t > H1 && t < H1 + 0.3) ? 0.06 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.4, 0))), ball: project(BP.clone().add(V3(0, RB + 0.4, 0))), bump: project(G3(0.6, 0.3, BUMPZ)),
    b0: project(BLD[0].localToWorld(V3(0, 2.3, 0))), b1: project(BLD[1].localToWorld(V3(0, 2.3, 0))), b2: project(BLD[2].localToWorld(V3(0, 2.3, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function arrowAt(p, t, a, b, label) { const f = win(t, a, b, 0.2); if (f <= 0 || !p.ok) return; const k = back((t - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.strokeStyle = YEL; ctx.fillStyle = YEL; ctx.lineWidth = 12; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10;
  const bob = 12 * Math.sin(t * 8); ctx.beginPath(); ctx.moveTo(0, -170 + bob); ctx.lineTo(0, -50 + bob); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-28, -70 + bob); ctx.lineTo(28, -70 + bob); ctx.lineTo(0, -28 + bob); ctx.fill();
  if (label) { ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.strokeText(label, 0, -205 + bob); ctx.fillText(label, 0, -205 + bob); } ctx.restore(); }
function scoreboard(t, a, b) { const f = win(t, a, b, 0.2); if (f <= 0) return; const k = back((t - a) / 0.4);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, 640); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 18;
  ctx.fillStyle = '#1b1f3a'; rr(-330, -120, 660, 240, 30); ctx.fill(); ctx.shadowColor = 'transparent'; ctx.strokeStyle = YEL; ctx.lineWidth = 8; rr(-330, -120, 660, 240, 30); ctx.stroke();
  ctx.fillStyle = '#fff'; rr(150, -90, 150, 150, 14); ctx.fill(); ctx.strokeStyle = '#e11d2e'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(180, -60); ctx.lineTo(270, 30); ctx.moveTo(270, -60); ctx.lineTo(180, 30); ctx.stroke();
  ctx.fillStyle = YEL; ctx.font = '900 104px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('STRIKE!', -90, -10);
  ctx.fillStyle = '#fff'; ctx.font = '800 34px Inter'; ctx.fillText('10 BARRELS + 1 CAR', -90, 78); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('RED LIGHT', RED, tRed - 0.25, tNext - 0.2, 56); P_('DEMOLITION NEXT DOOR', '#e65100', tNext - 0.1, S('hook1').end + 0.2, 46, iconWarn); }
  if (!right) {
    floatText('SNAP!', W / 2 + 120, 760, t, tSnaps - 0.05, tSnaps + 0.9, 120, YEL, 0.12);
    P_('WRECKING BALL: 5 TONNES', '#e65100', tWreck - 0.1, tRolls - 0.15, 46, iconWarn);
    P_('ROLLING STRAIGHT AT YOU', '#e65100', tRolls - 0.1, tWhat - 0.15, 46, iconWarn);
    P_('RUN!', RED, tRun - 0.1, tFull - 0.15, 64);
    P_('FULL THROTTLE, DOWNHILL', RED, tFull - 0.1, S('wrong1').end + 0.3, 46);
    P_('THE BALL IS FASTER', RED, tFaster - 0.3, tRolls2 - 0.15, 52);
    P_('THROUGH THE MARKET', RED, tRolls2 - 0.1, tCrates - 0.35, 52);
    floatText('CRATES!', W / 2 + 160, 760, t, tCrates - 0.05, tCrates + 0.9, 96, YEL, 0.12);
    floatText('MELONS!', W / 2 - 170, 900, t, tMelons - 0.05, tMelons + 0.9, 96, '#7cdc4a', -0.12);
    P_('10 ROADWORKS BARRELS', RED, tTen - 0.1, tLined - 0.3, 48);
    P_('LIKE BOWLING PINS...', RED, tLined - 0.2, tStrike - 0.25, 50);
    scoreboard(t, tStrike - 0.05, S('wrong4').start - 0.05);
  } else {
    P_("DON'T RACE IT", GREEN, tDont - 0.1, tStay - 0.15, 58, iconCheck);
    P_('STAY WHERE YOU ARE', GREEN, tStay - 0.1, tHand - 0.15, 52, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tHaz - 0.15, 56, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, S('right2').end + 0.3, 54, iconCheck);
    P_('BEHIND YOU: A SPEED BUMP', GREEN, tSpeed - 0.15, S('right3').end + 0.3, 44, iconCheck);
    arrowAt(screen.bump, t, tSpeed - 0.1, S('right3').end + 0.3, 'BUMP');
    floatText('BOING!', W / 2, 760, t, tBoing - 0.05, tBoing + 1.0, 130, YEL, -0.08);
    P_('RIGHT OVER YOUR ROOF', GREEN, tOver - 0.4, S('right4').end + 0.3, 48, iconCheck);
    P_('INTO THE SAND PILE', GREEN, tSand - 0.2, tPlop - 0.1, 50, iconCheck);
    floatText('PLOP!', W / 2 - 100, 820, t, tPlop - 0.05, tPlop + 0.9, 110, YEL, 0.08);
    P_('HOOKED BACK ON', GREEN, tHooks - 0.1, tBuilders - 0.3, 54, iconCheck);
    bubble('HOORAY!', screen.b1, tCheer - 0.15, tYour - 0.35, 48);
    P_('A HARD HAT FOR YOU', GREEN, tHard - 0.1, tExam - 0.2, 52, iconHeart);
  }
}
window.dbg = { hero, BALL, ballState, HG };
start(update, hud);
