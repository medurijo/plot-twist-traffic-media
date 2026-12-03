// Episode 87: Sunday morning, a sleepy little village roundabout. Then a wind turbine blade (80 m) comes round the corner
// and gets stuck right in front of you.
// wrong: squeeze underneath, full throttle -> the lorry moves at the same time, the blade swings round like a giant clock
//        hand and scoops you up -> a gust of wind, the blade takes off like a wing, flies to the wind farm, click, bolted
//        on -> your car makes electricity, round and round
// right: stay calm, stop at the line, hazards -> wave at the driver and point up -> the blade lifts, up and up, into the
//        sky -> a giant pencil, the lorry turns round easily, you drive through -> thank-you: a tiny wind turbine on your roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, makeLandscape, blink, makeWheel,
  project, YEL, GREEN, RED, pill, iconCheck, iconWarn, iconX, iconHeart, floatText, start, rr, aoPass,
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
function mkPath(pts) { const P = pts.map(p => new THREE.Vector2(p[0], p[1])); const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); return { P, cum, len: cum[cum.length - 1] }; }
function at(path, s) {
  const q = clamp(s, 0, path.len), c = path.cum; let lo = 0, hi = c.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c[mid] <= q) lo = mid; else hi = mid; }
  const a = path.P[lo], b = path.P[hi], u = (q - c[lo]) / Math.max(1e-6, c[hi] - c[lo]);
  return { x: lerp(a.x, b.x, u), z: lerp(a.y, b.y, u), h: Math.atan2(-(b.x - a.x), -(b.y - a.y)) };
}
function catm(pts, step = 0.25) { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1])), false, 'centripetal'); const n = Math.ceil(c.getLength() / step); return c.getSpacedPoints(n).map(v => [v.x, v.z]); }

// ---------------- timing ----------------
const tSunday = WT('hook1', 'Sunday'), tSleepy = WT('hook1', 'sleepy'), tVillage = WT('hook1', 'village');
const tThen = WT('hook2', 'Then'), tCorner = WT('hook2', 'corner'), tWind = WT('hook2', 'wind'), tBlade = WT('hook2', 'blade'), tEighty = WT('hook2', 'Eighty'), tLong = WT('hook2', 'long'),
  tAndH = WT('hook2', 'And'), tStuck = WT('hook2', 'stuck'), tFront = WT('hook2', 'front'), tWhat = WT('hook2', 'What');
const tSqueeze = WT('wrong1', 'squeeze'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tLorry = WT('wrong2', 'lorry'), tMoves = WT('wrong2', 'moves'), tSwings = WT('wrong2', 'swings'), tClock = WT('wrong2', 'clock'), tScoops = WT('wrong2', 'scoops');
const tGust = WT('wrong3', 'gust'), tTakes = WT('wrong3', 'takes'), tWing = WT('wrong3', 'wing'), tFlies = WT('wrong3', 'flies'), tFarm = WT('wrong3', 'farm'), tClick = WT('wrong3', 'Click'),
  tBolted = WT('wrong3', 'Bolted'), tNowW = WT('wrong3', 'Now'), tElec = WT('wrong3', 'electricity'), tRound = WT('wrong3', 'Round');
const tStay = WT('right2', 'Stay'), tStop = WT('right2', 'Stop'), tHaz = WT('right2', 'Hazard');
const tWave = WT('right3', 'wave'), tPoint = WT('right3', 'point');
const tGets = WT('right4', 'gets'), tLifts = WT('right4', 'lifts'), tUp1 = WT('right4', 'Up', 0), tUp2 = WT('right4', 'up', 1), tUp3 = WT('right4', 'up', 2), tSky = WT('right4', 'sky');
const tPencil = WT('right5', 'pencil'), tTurns = WT('right5', 'turns'), tEasily = WT('right5', 'easily'), tDrive = WT('right5', 'drive'), tThrough = WT('right5', 'through');
const tThank = WT('right6', 'thank'), tPresent = WT('right6', 'present'), tTiny = WT('right6', 'tiny'), tRoofR = WT('right6', 'roof');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world ----------------
scene.background = new THREE.Color('#9fd0f5'); scene.fog.color.set('#cfe6f7'); scene.fog.near = 420; scene.fog.far = 1300;
const RI = 6.2, RO = 14.5, RL = 10.5, AW = 4.2;           // island radius, ring outer radius, ring lane radius, arm half width
const roadM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#56595f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = 72 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }, true), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
roadM.map.repeat.set(1, 1);
// arms
plane(-AW, AW, -420, -RO + 1, roadM, 0.04, 8); plane(-AW, AW, RO - 1, 420, roadM, 0.04, 8);
plane(RO - 1, 420, -AW, AW, roadM, 0.04, 8); plane(-420, -RO + 1, -AW, AW, roadM, 0.04, 8);
{ const g = new THREE.RingGeometry(RI - 0.2, RO, 72, 1); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 8, p.getZ(i) / 8);
  const m = new THREE.Mesh(g, roadM); m.position.y = 0.045; m.receiveShadow = true; scene.add(m); }
const markM = L('#f5f5f5', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
{ // dashed centre lines on the arms + give-way lines + ring edge
  const dash = new THREE.PlaneGeometry(0.15, 3); dash.rotateX(-PI / 2); const list = [];
  for (let d = RO + 8; d < 400; d += 7) { list.push([0, -d, 0], [0, d, 0], [d, 0, 1], [-d, 0, 1]); }
  const im = new THREE.InstancedMesh(dash, markM, list.length); list.forEach(([x, z, r], i) => { _m.compose(_v.set(x, 0.06, z), _q.setFromEuler(_e.set(0, r * PI / 2, 0)), _s.set(1, 1, 1)); im.setMatrixAt(i, _m); }); scene.add(im);
  const gw = new THREE.PlaneGeometry(0.5, 0.25); gw.rotateX(-PI / 2); const gl = [];
  for (let k = 0; k < 7; k++) { const o = 0.3 + k * 0.6; gl.push([-o, -RO - 0.6, 0], [o, RO + 0.6, 0], [RO + 0.6, -o, 1], [-RO - 0.6, o, 1]); }
  const gi = new THREE.InstancedMesh(gw, markM, gl.length); gl.forEach(([x, z, r], i) => { _m.compose(_v.set(x, 0.065, z), _q.setFromEuler(_e.set(0, r * PI / 2, 0)), _s.set(1, 1, 1)); gi.setMatrixAt(i, _m); }); scene.add(gi);
  const eg = new THREE.RingGeometry(RO - 0.45, RO - 0.3, 96, 1); eg.rotateX(-PI / 2); const em = new THREE.Mesh(eg, markM); em.position.y = 0.06; scene.add(em); }
// island: kerb, grass, flowers, little pinwheel sculpture
{ const k = new THREE.Mesh(new THREE.CylinderGeometry(RI, RI, 0.22, 64, 1, true), L('#c9c4b8', { side: THREE.DoubleSide })); k.position.y = 0.11; k.receiveShadow = true; scene.add(k);
  const gtop = new THREE.Mesh(new THREE.CircleGeometry(RI, 64), L('#7cc04a', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 200 + Math.random() * 55 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, true) }));
  gtop.rotation.x = -PI / 2; gtop.position.y = 0.2; gtop.receiveShadow = true; scene.add(gtop);
  const fl = []; for (let i = 0; i < 140; i++) { const a = hash(i) * PI * 2, r = 3.6 + hash(i + 7) * 2.2; fl.push([Math.cos(a) * r, Math.sin(a) * r, i]); }
  const fI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 6, 5), L('#fff'), fl.length); fl.forEach(([x, z, i], k) => { _m.compose(_v.set(x, 0.42 + hash(i + 3) * 0.12, z), _q.identity(), _s.set(1, 1, 1)); fI.setMatrixAt(k, _m); fI.setColorAt(k, _c.set(['#ff4f7b', '#ffd23f', '#ffffff', '#ff8a3d', '#b07cff'][i % 5])); }); fI.castShadow = true; scene.add(fI);
  const bI = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), L('#3e8f33', { flatShading: true }), 22); for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2, r = 4.6; _m.compose(_v.set(Math.cos(a) * r, 0.42, Math.sin(a) * r), _q.identity(), _s.set(1, 0.7, 1)); bI.setMatrixAt(i, _m); } bI.castShadow = true; scene.add(bI);
}
const PIN = new THREE.Group(); PIN.position.set(0, 0.2, 0); scene.add(PIN);
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 2.0, 8), STD('#eee', { metalness: 0.4 })); pole.position.y = 1.0; pole.castShadow = true; PIN.add(pole);
  const hub = new THREE.Group(); hub.position.set(0, 2.0, 0.1); PIN.add(hub); PIN.userData.hub = hub;
  ['#e53935', '#fdd835', '#1e88e5', '#43a047'].forEach((c, i) => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0.55, 0.1); sh.lineTo(0.12, 0.6); sh.lineTo(0, 0);
    const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshLambertMaterial({ color: c, side: THREE.DoubleSide })); m.rotation.z = i * PI / 2; m.castShadow = true; hub.add(m); }); }
// village: houses along the south and west arms, church in the south-west
const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#4f6f8a'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { c.fillRect(40 + i * 120, 40 + j * 110, 60, 64); } c.fillStyle = '#fff'; });
function house(x, z, ry, w, d, h, col, roofCol) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const t = winT.clone(); t.needsUpdate = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(Math.round(w / 5), 1);
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), L(col, { map: t })); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
  const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.4, 0); sh.lineTo(d / 2 + 0.4, 0); sh.lineTo(0, d * 0.45); sh.lineTo(-d / 2 - 0.4, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: w + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(w + 0.6) / 2); rg.rotateY(PI / 2);
  const r = new THREE.Mesh(rg, L(roofCol)); r.position.y = h; r.castShadow = true; g.add(r); return g; }
{ const R = rng(87); const cols = ['#f4e3c1', '#f0d5b8', '#e9e2d0', '#f6efe2', '#e7cfa8'], roofs = ['#b5452c', '#9c3b26', '#7a4a3a', '#c0573a'];
  for (let z = 32; z < 200; z += 15 + R() * 6) { house(-15 - R() * 4, z, 0, 9, 8, 5.5 + R() * 2, cols[(R() * 5) | 0], roofs[(R() * 4) | 0]); house(15 + R() * 4, z + 6, 0, 9, 8, 5.5 + R() * 2, cols[(R() * 5) | 0], roofs[(R() * 4) | 0]); }
  for (let x = -36; x > -200; x -= 15 + R() * 6) { house(x, 16 + R() * 3, PI / 2, 9, 8, 5.5 + R() * 2, cols[(R() * 5) | 0], roofs[(R() * 4) | 0]); if (x < -60) house(x - 5, -16 - R() * 3, PI / 2, 9, 8, 5.5 + R() * 2, cols[(R() * 5) | 0], roofs[(R() * 4) | 0]); }
  // church
  const ch = new THREE.Group(); ch.position.set(-42, 0, 46); scene.add(ch);
  const nave = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 18), L('#efe8da')); nave.position.y = 4; nave.castShadow = nave.receiveShadow = true; ch.add(nave);
  const sh = new THREE.Shape(); sh.moveTo(-5.5, 0); sh.lineTo(5.5, 0); sh.lineTo(0, 4.5); sh.lineTo(-5.5, 0); const rg = new THREE.ExtrudeGeometry(sh, { depth: 18.6, bevelEnabled: false }); rg.translate(0, 0, -9.3);
  const roof = new THREE.Mesh(rg, L('#6d3b2a')); roof.position.y = 8; roof.castShadow = true; ch.add(roof);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(5, 18, 5), L('#efe8da')); tw.position.set(0, 9, -10.5); tw.castShadow = true; ch.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(3.8, 10, 4), L('#3f6e5a')); sp.position.set(0, 23, -10.5); sp.rotation.y = PI / 4; sp.castShadow = true; ch.add(sp);
  const clk = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), L('#fff')); clk.position.set(0, 14.5, -13.02); clk.rotation.y = PI; ch.add(clk);
  const clk2 = new THREE.Mesh(new THREE.CircleGeometry(1.3, 24), L('#fff')); clk2.position.set(2.52, 14.5, -10.5); clk2.rotation.y = PI / 2; ch.add(clk2);
}
// village sign at the north arm + direction sign
const signT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#ffd60a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Inter'; c.fillText('KLEINDORF', w / 2, h / 2 + 4, w - 70); });
{ const g = new THREE.Group(); g.position.set(-7.0, 0, -52); g.rotation.y = 0.35; scene.add(g);
  for (const x of [-1.1, 1.1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), STD('#999', { metalness: 0.6 })); p.position.set(x, 1.3, 0); p.castShadow = true; g.add(p); }
  const b = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 1.4), L('#fff', { map: signT })); b.position.set(0, 2.2, 0.06); b.castShadow = true; g.add(b); }
makeLandscape({ avoid: (x, z) => Math.abs(x) < 9 || Math.abs(z) < 9 || Math.hypot(x, z) < 90 || (x < -20 && z > 8 && x > -220 && z < 220) || (z > 25 && Math.abs(x) < 30) || (Math.abs(x + 20) < 160 && z < -200 && z > -460),
  fieldAvoid: (x, z, w, d) => Math.hypot(x, z) < 70 + Math.max(w, d) / 2, near: [60, -60, 200, 200], trees: 1300, seed: 8702 });

// ---------------- wind turbines (wind farm in the north) ----------------
function bladeGeo(len) { // root at origin, length along +z, chord along x, thickness along y; red tip bands via vertex colours
  const NU = 40, NA = 18, pos = [], col = [], idx = [];
  for (let i = 0; i <= NU; i++) { const u = i / NU; const z = u * len;
    const chord = u < 0.06 ? lerp(2.8, 2.9, u / 0.06) : u < 0.24 ? lerp(2.9, 4.0, (u - 0.06) / 0.18) : lerp(4.0, 0.55, Math.pow((u - 0.24) / 0.76, 0.9));
    const th = u < 0.06 ? 2.8 : u < 0.24 ? lerp(2.8, 1.3, (u - 0.06) / 0.18) : lerp(1.3, 0.14, (u - 0.24) / 0.76);
    const red = u > 0.86 && (Math.floor((u - 0.86) / 0.035) % 2 === 0);
    for (let j = 0; j <= NA; j++) { const a = j / NA * PI * 2; const cx = Math.cos(a), sy = Math.sin(a);
      const x = cx * chord / 2 + (u > 0.06 ? -Math.max(0, sy) * 0.0 : 0), y = sy * th / 2 * (cx < 0 ? 1 : 0.75);
      pos.push(x - (u > 0.1 ? chord * 0.12 : 0), y, z); const c = red ? [0.86, 0.12, 0.12] : [0.96, 0.96, 0.95]; col.push(...c); } }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g; }
const LB = 50, HH = 72;                       // blade length, hub height
const BGEO = bladeGeo(LB);
const bladeM = new THREE.MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.45, metalness: 0.05, side: THREE.DoubleSide });
const TURB = [[-80, -360, 0.3, 0.55], [25, -395, 1.4, 0.5], [130, -350, 2.2, 0.6], [-190, -420, 0.9, 0.45]].map(([x, z, ph, sp], i) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.5, HH, 20), STD('#f2f2f0', { roughness: 0.5 })); tw.position.y = HH / 2; tw.castShadow = true; g.add(tw);
  const nac = new THREE.Mesh(new THREE.BoxGeometry(3.6, 3.8, 10), STD('#f2f2f0')); nac.position.set(0, HH + 1.2, -2.2); nac.castShadow = true; g.add(nac);
  const rot = new THREE.Group(); rot.position.set(0, HH + 1.2, 3.4); g.add(rot);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(2.0, 20, 14), STD('#f2f2f0')); hub.scale.set(1, 1, 1.4); rot.add(hub);
  const blades = []; for (let k = 0; k < 3; k++) { if (i === 0 && k === 2) { blades.push(null); continue; }
    const b = new THREE.Mesh(BGEO, bladeM); b.castShadow = true; const piv = new THREE.Group(); piv.rotation.z = k * 2 * PI / 3; rot.add(piv);
    b.rotation.x = -PI / 2; b.position.y = 1.4; piv.add(b); blades.push(b); }
  return { g, rot, ph, sp, i, hubW: V3(x, HH + 1.2, z + 3.4) }; });
const T0 = TURB[0];

// ---------------- lorry + blade lifter ----------------
const LW = 8.0;                               // kingpin -> lifter axle
const PATH_L = mkPath(catm([[170, -3.5], [60, -3.5], [18, -3.5], [12.5, -5.2], [8.4, -8.0], [3.5, -10.2], [-1.5, -10.5], [-6.5, -8.8], [-9.8, -5.6], [-12.5, -3.6], [-18, -3.5], [-60, -3.5], [-300, -3.5]]));
const LT = (() => { const N = Math.ceil(PATH_L.len / 0.05); const F = [], R = []; let p = at(PATH_L, 0), rx = p.x + LW, rz = p.z;
  for (let i = 0; i <= N; i++) { p = at(PATH_L, i * 0.05); const dx = p.x - rx, dz = p.z - rz, dl = Math.hypot(dx, dz); rx = p.x - dx / dl * LW; rz = p.z - dz / dl * LW; F.push([p.x, p.z, p.h]); R.push([rx, rz]); }
  return { F, R, N }; })();
function lorryAt(s, ex = 0) { const k = clamp(s / 0.05, 0, LT.N - 1), i = Math.floor(k), u = k - i; const a = LT.F[i], b = LT.F[i + 1], ra = LT.R[i], rb = LT.R[i + 1];
  const fx = lerp(a[0], b[0], u), fz = lerp(a[1], b[1], u), rx = lerp(ra[0], rb[0], u), rz = lerp(ra[1], rb[1], u);
  const h = a[2] + ((b[2] - a[2] + 3 * PI) % (2 * PI) - PI) * u; const hl = Math.atan2(-(fx - rx), -(fz - rz)) + ex; return { fx, fz, h, rx: fx + LW * Math.sin(hl), rz: fz + LW * Math.cos(hl), hl }; }
const BROOT = 1.4, BY = 4.4, SAG = 0.05;      // root behind lifter axle, root height, sag pitch (tip down)
// hero geometry: north arm, heading +z (south), right lane x = -3.5
const HX = -3.5, HZ0 = -19.0;
// the rear-steered lifter swings the blade across the north arm, just in front of the hero's bonnet (P)
const S_STOP = 200, PX = HX, PZ = -14.3;
const EX_STOP = (() => { const b = lorryAt(S_STOP); const dx = PX - b.fx, dz = PZ - b.fz; let e = Math.atan2(dx, dz) - b.hl; while (e > PI) e -= 2 * PI; while (e < -PI) e += 2 * PI; return e; })();
const T_ARR = 10.1;
const exHook = mono([[0, 0], [6.4, 0], [T_ARR, EX_STOP], [13, EX_STOP]]);
const exW = mono([[0, EX_STOP], [tMoves - 0.3, EX_STOP], [tScoops + 0.1, EX_STOP - 0.62], [tGust + 0.4, EX_STOP - 0.8], [tGust + 1.2, EX_STOP - 0.8]]);
const exR = mono([[0, EX_STOP], [tTurns - 0.5, EX_STOP], [tDrive + 0.6, 0], [TOTAL, 0]]);
const sHook = mono([[0, 12], [3.6, 82], [5.4, 140], [7.6, S_STOP - 12], [9.2, S_STOP - 1.5], [T_ARR, S_STOP], [13, S_STOP]]);
// wrong: lorry moves on (blade swings), then stops when the blade takes off
const S_W1 = S_STOP + 22;
const sLW = mono([[0, S_STOP], [tMoves - 0.3, S_STOP], [tSwings, S_STOP + 6], [tScoops + 0.4, S_STOP + 17], [tGust + 0.4, S_W1], [tGust + 1.2, S_W1]]);
// right: blade lifts, then the lorry drives round and stops on the west arm
const S_R1 = (() => { for (let s = S_STOP; s < PATH_L.len; s += 0.1) if (at(PATH_L, s).x < -34) return s; return PATH_L.len - 5; })();
const sLR = mono([[0, S_STOP], [tTurns - 0.5, S_STOP], [tEasily + 0.6, S_STOP + 20], [tDrive + 0.6, S_R1 - 6], [tPresent - 0.4, S_R1], [TOTAL, S_R1]]);
const pitchR = mono([[0, SAG], [tLifts - 0.05, SAG], [tUp1 + 0.25, -0.35], [tUp2 + 0.25, -0.72], [tUp3 + 0.3, -1.08], [tSky + 0.4, -1.26], [TOTAL, -1.26]]);
function lorryState(t) { const right = isRight(t);
  if (t < REW_TARGET + 0.001 || t < 13) { const tt = Math.min(t, 13); return { ...lorryAt(sHook(tt), exHook(tt)), pitch: SAG }; }
  if (!right) return { ...lorryAt(sLW(t), exW(t)), pitch: SAG };
  return { ...lorryAt(sLR(t), exR(t)), pitch: pitchR(t) }; }

const LOR = new THREE.Group(); scene.add(LOR);    // tractor at kingpin, heading h
const LIF = new THREE.Group(); scene.add(LIF);    // lifter trailer at its axle, heading hl
const lorryWheels = [];
const yelM = STD('#ffb300', { roughness: 0.45 }), cabM = STD('#f5f5f5', { roughness: 0.35, metalness: 0.2 }), darkM = STD('#2b2d31', { roughness: 0.7 }), greyM = STD('#8a9096', { metalness: 0.5, roughness: 0.4 });
const glassM = new THREE.MeshStandardMaterial({ color: '#9ec6dd', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.38, depthWrite: false });
const DRV = {};
{ const add = (geo, mat, x, y, z, p = LOR) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  add(new THREE.BoxGeometry(2.4, 0.5, 8.2), darkM, 0, 1.0, -1.6);
  // hollow cab: floor/back/roof/sides/front lower + glass
  add(new THREE.BoxGeometry(2.5, 1.3, 2.6), cabM, 0, 1.75, -4.6);          // lower body
  add(new THREE.BoxGeometry(2.5, 1.5, 0.12), cabM, 0, 3.15, -3.36);        // back wall
  add(new THREE.BoxGeometry(2.5, 0.16, 2.6), cabM, 0, 3.95, -4.6);         // roof
  add(new THREE.BoxGeometry(0.1, 1.5, 0.8), cabM, 1.2, 3.15, -3.75); add(new THREE.BoxGeometry(0.1, 1.5, 0.8), cabM, -1.2, 3.15, -3.75); // side pillars
  add(new THREE.BoxGeometry(0.1, 0.25, 1.8), cabM, 1.2, 2.5, -4.9);
  const ws = add(new THREE.BoxGeometry(2.3, 1.45, 0.05), glassM, 0, 3.15, -5.88); ws.castShadow = false; ws.userData.noAO = true;
  const sideG = add(new THREE.BoxGeometry(0.05, 1.3, 1.8), glassM, 1.22, 3.2, -4.95); sideG.castShadow = false; sideG.userData.noAO = true;
  add(new THREE.BoxGeometry(2.3, 0.5, 0.1), darkM, 0, 1.55, -5.92);      // grille
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.4, 0.18, 0.06), new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff3b0', emissiveIntensity: 0.4 }), s * 0.85, 1.25, -5.93);
  // roof beacons + sign
  const bcM = new THREE.MeshBasicMaterial({ color: '#ff9800', toneMapped: false });
  for (const s of [-1, 1]) { const b = add(new THREE.CylinderGeometry(0.16, 0.16, 0.22, 12), bcM, s * 0.9, 4.15, -5.0); b.castShadow = false; b.userData.beacon = true; }
  const st = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#ffd60a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 10; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#111'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LONG LOAD', w / 2, h / 2 + 3, w - 40); });
  const sg = add(new THREE.PlaneGeometry(1.9, 0.48), L('#fff', { map: st }), 0, 4.32, -5.75); sg.rotation.y = PI;
  // wheels
  for (const z of [-5.0, -0.4, 0.9]) for (const s of [-1, 1]) { const w = makeWheel(0.55, 0.4); w.position.set(s * 1.1, 0.55, z); LOR.add(w); lorryWheels.push(w); }
  // driver
  const skin = STD('#f0c39d', { roughness: 0.7 });
  const torso = add(new THREE.CylinderGeometry(0.3, 0.34, 0.8, 12), STD('#ff7043'), 0.5, 2.75, -4.3);
  const head = new THREE.Group(); head.position.set(0.5, 3.45, -4.35); LOR.add(head); DRV.head = head;
  add(new THREE.SphereGeometry(0.26, 18, 12), skin, 0, 0, 0, head);
  const cap = add(new THREE.SphereGeometry(0.27, 16, 8, 0, PI * 2, 0, PI / 2), STD('#1e88e5'), 0, 0.05, 0, head);
  add(new THREE.BoxGeometry(0.34, 0.03, 0.2), STD('#1e88e5'), 0, 0.07, -0.28, head);
  DRV.eyes = [-1, 1].map(s => { const e = add(new THREE.SphereGeometry(0.06, 10, 8), STD('#fff', { roughness: 0.2 }), s * 0.1, 0.02, -0.22, head); add(new THREE.SphereGeometry(0.03, 8, 6), STD('#111'), 0, 0, -0.045, e); return e; });
  add(new THREE.SphereGeometry(0.055, 8, 6), skin, 0, -0.05, -0.26, head);
  const mus = add(new THREE.CapsuleGeometry(0.035, 0.18, 4, 8), STD('#5d4037'), 0, -0.12, -0.24, head); mus.rotation.z = PI / 2;
  DRV.mouth = add(new THREE.SphereGeometry(0.055, 10, 8), STD('#7a2020'), 0, -0.19, -0.22, head); DRV.mouth.scale.set(1, 0.35, 0.5);
  DRV.arm = new THREE.Group(); DRV.arm.position.set(0.82, 3.0, -4.3); LOR.add(DRV.arm);
  add(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8), STD('#ff7043'), 0, -0.3, 0, DRV.arm); DRV.hand = add(new THREE.SphereGeometry(0.11, 10, 8), skin, 0, -0.62, 0, DRV.arm);
  DRV.thumb = add(new THREE.CapsuleGeometry(0.035, 0.1, 4, 6), skin, 0, -0.72, 0, DRV.arm);
}
{ const add = (geo, mat, x, y, z, p = LIF) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  const chevT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#ffb300'; c.fillRect(0, 0, w, h); c.fillStyle = '#151515'; for (let x = -64; x < w + 64; x += 48) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 24, h); c.lineTo(x + 24 + h, 0); c.lineTo(x + h, 0); c.fill(); } }, true);
  chevT.repeat.set(4, 1);
  add(new THREE.BoxGeometry(2.8, 0.7, 9.6), [yelM, yelM, yelM, darkM, L('#fff', { map: chevT }), L('#fff', { map: chevT })], 0, 1.05, -3.6);
  add(new THREE.BoxGeometry(1.0, 0.5, 2.0), darkM, 0, 1.6, -7.5);                     // gooseneck to the kingpin
  for (const z of [-1.2, 0, 1.2]) for (const s of [-1, 1]) { const w = makeWheel(0.45, 0.35); w.position.set(s * 1.15, 0.45, z); LIF.add(w); lorryWheels.push(w); }
  // lifter column + turntable
  add(new THREE.CylinderGeometry(1.3, 1.3, 0.4, 24), greyM, 0, 1.6, 0.4);
  add(new THREE.BoxGeometry(1.4, 2.2, 1.4), yelM, 0, 2.8, 0.6);
  add(new THREE.BoxGeometry(0.6, 1.0, 2.2), greyM, 0, 3.6, 0.9);
  for (const s of [-1, 1]) { const b = add(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 10), new THREE.MeshBasicMaterial({ color: '#ff9800', toneMapped: false }), s * 1.2, 1.55, 1.1); b.castShadow = false; b.userData.beacon = true; }
}
// the blade (world object; pose from lifter / flight / rotor)
const BLADE = new THREE.Group(); scene.add(BLADE);
{ const m = new THREE.Mesh(BGEO, bladeM); m.castShadow = true; m.receiveShadow = true; BLADE.add(m);
  const fl = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.35, 28), greyM); fl.rotation.x = PI / 2; fl.position.z = 0.1; fl.castShadow = true; BLADE.add(fl);
  const lt = canvasTex(1024, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#1e5aa8'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WINDPOWER', w / 2, h / 2 + 4); });
  const lbl = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.1), new THREE.MeshBasicMaterial({ map: lt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 })); lbl.rotation.set(-PI / 2, 0, PI / 2); lbl.position.set(-0.5, 0.95, 14); lbl.userData.noAO = true; BLADE.add(lbl);
  const lbl2 = lbl.clone(); lbl2.rotation.set(PI / 2, 0, PI / 2); lbl2.position.set(-0.5, -0.95, 14); BLADE.add(lbl2);
}
// blade thickness at d (for things sitting on it)
const bladeTh = d => { const u = d / LB; return u < 0.06 ? 2.8 : u < 0.24 ? lerp(2.8, 1.3, (u - 0.06) / 0.18) : lerp(1.3, 0.14, (u - 0.24) / 0.76); };
const DCAR = 22;                               // car sits on the blade at this distance from the root
const _bq = new THREE.Quaternion(), _bm = new THREE.Matrix4();
function bladeOnLifter(L_, pitch) { // returns {p, q} of the blade root
  const fx = -Math.sin(L_.hl), fz = -Math.cos(L_.hl);
  const p = V3(L_.rx - fx * BROOT, BY, L_.rz - fz * BROOT);
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, L_.hl, 0, 'YXZ'));  // local +z = backward (heading hl means -z forward)
  return { p, q }; }
function rotorAngle(t) { // T0 rotor angle (wrong branch after mounting)
  const t0 = tBolted + 0.4; if (t < t0) return 0; const dt = t - t0; const acc = 0.55; const vmax = 1.35; const tA = vmax / acc;
  return dt < tA ? 0.5 * acc * dt * dt : 0.5 * acc * tA * tA + vmax * (dt - tA); }
const MOUNT_PHI = -PI / 6;             // our blade points down when it gets bolted on (slot of the missing blade)
function bladeOnRotor(t) { const phi = MOUNT_PHI + rotorAngle(t); const Z = V3(Math.cos(phi), Math.sin(phi), 0), Y = V3(0, 0, 1), X = new THREE.Vector3().crossVectors(Y, Z);
  _bm.makeBasis(X, Y, Z); const q = new THREE.Quaternion().setFromRotationMatrix(_bm); const p = T0.hubW.clone().addScaledVector(Z, 1.4); return { p, q, phi }; }
// flight: from the lifter pose at take-off to the rotor slot
const T_TO = tGust + 0.35, T_MNT = tClick;
function bladePose(t) { const right = isRight(t); const L_ = lorryState(t);
  if (right || t < T_TO) return bladeOnLifter(L_, L_.pitch);
  const A = bladeOnLifter(lorryAt(sLW(T_TO), exW(T_TO)), SAG), B = bladeOnRotor(T_MNT);
  if (t >= T_MNT) return bladeOnRotor(t);
  const u = clamp((t - T_TO) / (T_MNT - T_TO)), e = ease(u);
  const P0 = A.p, P3 = B.p, P1 = P0.clone().add(V3(0, 28, -30)), P2 = P3.clone().add(V3(0, 10, 60));
  const k = 1 - e; const p = P0.clone().multiplyScalar(k * k * k).addScaledVector(P1, 3 * k * k * e).addScaledVector(P2, 3 * k * e * e).addScaledVector(P3, e * e * e);
  // orientation: wobble like a wing, then align with the slot
  const qm = A.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.15 * Math.sin(u * PI), 0, 0.35 * Math.sin(u * PI * 2))));
  const q = qm.slerp(B.q, ease(clamp((u - 0.35) / 0.65)));
  return { p, q }; }

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const PATH_HW = mkPath(catm([[HX, -60], [HX, HZ0], [HX, -11.5], [-6.2, -8.2], [-8.4, -6.2]]));
const sH0 = 60 + HZ0;      // s at the stop line
const hookHs = mono([[0, sH0 - 34], [2.6, sH0 - 6], [3.7, sH0], [13, sH0]]);
const sHW = mono([[0, sH0], [tFull - 0.05, sH0], [tFull + 0.5, sH0 + 2.0], [tFull + 1.3, sH0 + 7.5], [tLorry, sH0 + 10.5], [tSwings, sH0 + 11.5], [tScoops, sH0 + 12.0], [TOTAL, sH0 + 12.0]]);
const PATH_HR = mkPath(catm([[HX, -60], [HX, HZ0], [HX, -12.5], [-6.4, -9.0], [-9.8, -4.5], [-10.6, 1.2], [-8.6, 6.6], [-4.8, 10.4], [-3.5, 15.5], [-3.5, 40], [-3.5, 300]]));
const sHR = mono([[0, sH0], [tDrive - 0.4, sH0], [tDrive + 0.8, sH0 + 4], [tThrough + 1.0, sH0 + 15], [tPresent + 1.0, sH0 + 30], [tTiny + 0.9, sH0 + 38], [tRoofR + 0.5, sH0 + 47], [TOTAL, sH0 + 70]]);
const T_HOP0 = tScoops - 0.15, T_HOP1 = tScoops + 0.45;
function heroGround(t) { const right = isRight(t);
  if (t < 13 || t < REW_TARGET + 0.001) { const s = hookHs(Math.min(t, 13)); return { ...at(PATH_HW, s), s }; }
  if (!right) { const s = sHW(t); return { ...at(PATH_HW, s), s }; }
  const s = sHR(t); return { ...at(PATH_HR, s), s }; }
function carOnBlade(bp) { // car pose on top of the blade at DCAR
  const loc = V3(-0.3, bladeTh(DCAR) * 0.42, DCAR); const p = loc.applyQuaternion(bp.q).add(bp.p);
  // car frame in blade frame: car +y = blade +y, car +z = blade +x (car sits across the blade)
  const qc = bp.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI / 2, 0)));
  return { p, q: qc }; }

// hero driver arm (right way: wave, point up)
const ARM = new THREE.Group(); hero.userData.bodyG.add(ARM); ARM.position.set(-0.8, 1.18, -0.2);
{ const skin = STD('#f0c39d', { roughness: 0.7 }); const sl = STD('#1565c0');
  const up = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.75, 8), sl); up.position.y = 0.375; ARM.add(up);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), skin); hd.position.y = 0.82; ARM.add(hd);
  const fg = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.14, 4, 6), skin); fg.position.y = 0.98; ARM.add(fg); ARM.userData.finger = fg;
  ARM.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
// tiny wind turbine (present)
const TINY = new THREE.Group(); scene.add(TINY);
{ const tw = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.06, 0.9, 10), STD('#fafafa')); tw.position.y = 0.45; TINY.add(tw);
  const nc = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.24), STD('#fafafa')); nc.position.set(0, 0.92, 0.02); TINY.add(nc);
  const rt = new THREE.Group(); rt.position.set(0, 0.92, -0.12); TINY.add(rt); TINY.userData.rot = rt;
  for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(BGEO, bladeM); b.scale.setScalar(0.62 / LB); b.rotation.x = -PI / 2; const pv = new THREE.Group(); pv.rotation.z = k * 2 * PI / 3; pv.add(b); b.position.y = 0.03; rt.add(pv); }
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.025, 6, 12), STD('#e53935')); bow.position.set(0, 0.5, 0.04); TINY.add(bow);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 14), STD('#555')); base.position.y = 0.025; TINY.add(base);
  TINY.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const T_TOSS0 = tPresent + 0.05, T_TOSS1 = tTiny + 0.35;

// ---------------- fx ----------------
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const BEACONS = []; [LOR, LIF].forEach(G => G.traverse(o => { if (o.userData.beacon) BEACONS.push(o); }));
const BHALO = BEACONS.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffa000', transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(1.2); scene.add(s); return s; });
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.85); s.position.set(...p); hero.userData.bodyG.add(s); });
// wind streaks (gust)
const WINDS = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: canvasTex(256, 32, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,0.9)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 10, w, 12); }), transparent: true, depthWrite: false, opacity: 0 })); s.scale.set(14, 0.6, 1); scene.add(s); return { s, k: hash(i + 40), j: hash(i + 90) }; });
// electricity sparks around the rotor (wrong ending)
const SPARK = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#fff36b', transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false })); s.scale.setScalar(5); scene.add(s); return { s, k: hash(i + 7) }; });
// village lights (houses light up when the car makes electricity) -> a big "lightbulb" over the church? keep simple: sparks only
const SMOKE = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#d6d6d6', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = { x: HX, z: HZ0, h: PI };                 // hero position this frame (set in update before camera)
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], off[1], HP.z + off[2]), V3(HP.x + look[0], look[1], HP.z + look[2]), fov];
const LC = (off, look, fov = 40) => t => { const L_ = lorryState(t); return [V3(L_.rx + off[0], off[1], L_.rz + off[2]), V3(L_.rx + look[0], look[1], L_.rz + look[2]), fov]; };
const BC = (off, look, fov = 40) => t => { const b = bladePose(t); const c = b.p.clone().add(V3(0, 0, DCAR).applyQuaternion(b.q)); return [c.clone().add(V3(...off)), c.clone().add(V3(...look)), fov]; };
const HUB = T0.hubW;
const CC = (off, fov = 40) => t => { const c = carOnBlade(bladePose(t)).p; return [c.clone().add(V3(...off)), c.clone().lerp(HUB, 0.1), fov]; };
const camKeys = [
  // hook
  [0.0, Ac([36, 30, 46], [-4, 0, -16], 46)],
  [tVillage + 0.5, Ac([31, 25, 39], [-4, 0, -15], 44)],
  ...cut(tThen - 0.15, Ac([-8.0, 3.0, -29], [18, 2.4, -6], 46)),
  [tWind - 0.3, Ac([-7.6, 3.0, -28], [17, 2.8, -6], 46)],
  ...cut(tWind - 0.25, LC([-10, 4.5, -12], [6, 3, 4], 50)),
  [tEighty - 0.3, LC([-11, 5, -13], [6, 3, 4], 50)],
  ...cut(tEighty - 0.25, Ac([46, 44, -46], [12, 0, -4], 44)),
  [tAndH - 0.3, Ac([44, 46, -44], [8, 0, -6], 44)],
  ...cut(tAndH - 0.25, Ac([-7, 80, 4], [-7, 0, -13], 42)),
  [tFront - 0.25, Ac([-7, 82, 3], [-7, 0, -13], 42)],
  ...cut(tFront - 0.2, HC([1.4, 2.0, -7.8], [0.2, 2.6, 8], 42)),
  [tWhat - 0.3, HC([1.3, 2.0, -7.4], [0.2, 2.8, 8], 42)],
  ...cut(tWhat - 0.25, HC([-6, 1.2, 12], [1, 3.4, -2], 50)),
  [S('hook2').end + 0.5, HC([-5.8, 1.2, 11.6], [1, 3.4, -2], 50)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([3.2, 1.5, 7.5], [0, 1.3, 0], 40)),
  [tFull - 0.1, HC([3.0, 1.5, 7.0], [0, 1.3, 0], 40)],
  ...cut(tFull - 0.05, HC([1.6, 1.8, -9], [0, 2.4, 6], 44)),
  [tBad - 0.1, HC([1.6, 2.0, -9.5], [0, 2.6, 6], 44)],
  ...cut(tBad - 0.05, Ac([-44, 30, 26], [-10, 1, -10], 44)),
  [tSwings - 0.3, Ac([-42, 30, 24], [-10, 1, -10], 44)],
  ...cut(tSwings - 0.25, Ac([-6, 100, -4], [-6, 0, -5], 44)),
  [tScoops - 0.4, Ac([-6, 102, -4], [-6, 0, -5], 44)],
  ...cut(tScoops - 0.35, Ac([-36, 20, 24], [-6, 3, -8], 42)),
  [tGust - 0.2, Ac([-37, 21, 25], [-6, 4, -9], 42)],
  ...cut(tGust - 0.15, BC([-14, 4, 20], [0, 1, 0], 46)),
  [tFlies - 0.3, BC([-16, 6, 26], [0, 1, 0], 46)],
  ...cut(tFlies - 0.25, BC([36, 6, 56], [0, -2, 0], 48)),
  [tClick - 0.3, BC([30, 2, 50], [0, 0, 0], 48)],
  ...cut(tClick - 0.25, Ac([-70, 54, -296], [-68, 62, -353], 46)),
  [tNowW - 0.2, Ac([-71, 54, -298], [-68, 62, -353], 46)],
  ...cut(tNowW - 0.15, CC([3, -2, 26], 46)),
  [tRound - 0.3, CC([3, -2, 27], 46)],
  ...cut(tRound - 0.25, Ac([-80, 40, -195], [-80, 64, -356], 46)),
  [S('wrong3').end + 0.2, Ac([-80, 40, -200], [-80, 64, -356], 46)],
  [tRew0, Ac([-80, 40, -202], [-80, 64, -356], 46)],
  // right
  ...cut(tRew1, HC([-5.8, 1.2, 11.6], [1, 3.4, -2], 50)),
  ...cut(tStay - 0.15, HC([-2.8, 1.5, 8.0], [0, 1.2, 0], 40)),
  [tHaz - 0.2, HC([-2.6, 1.5, 7.6], [0, 1.2, 0], 40)],
  ...cut(tHaz - 0.15, HC([2.6, 2.6, -7.5], [0, 1.2, 1], 42)),
  [tWave - 0.2, HC([2.8, 2.8, -7.8], [0, 1.4, 1], 42)],
  ...cut(tWave - 0.15, HC([5.5, 1.6, 5.0], [0, 1.9, -0.5], 40)),
  [tGets - 0.3, HC([5.3, 1.7, 4.6], [0, 2.0, -0.5], 40)],
  ...cut(tGets - 0.25, Ac([-40, 3.6, 4.5], [-30.5, 3.2, -3.5], 38)),
  [tLifts - 0.2, Ac([-40.5, 3.7, 5], [-30.5, 3.3, -3.5], 38)],
  ...cut(tLifts - 0.15, Ac([-30, 6, -52], [2, 22, -4], 50)),
  [tSky + 0.5, Ac([-31, 6, -54], [2, 26, -4], 50)],
  ...cut(tPencil - 0.4, Ac([62, 12, -12], [-16, 24, -5], 50)),
  [tDrive - 0.3, Ac([60, 12, -12], [-18, 22, -5], 50)],
  ...cut(tDrive - 0.25, HC([-7, 3.2, -10], [0, 1.2, 2], 44)),
  [tPresent - 0.3, HC([-8, 3.6, -9], [0, 1.4, 2], 44)],
  ...cut(tPresent - 0.25, Ac([4, 6, 24], [-14, 2.4, 2], 46)),
  [tTiny + 0.6, Ac([3, 5.5, 24], [-9, 1.8, 6], 46)],
  ...cut(tRoofR - 0.6, HC([2.6, 2.6, 7.5], [0, 1.4, -0.5], 42)),
  [S('right7').end + 0.2, HC([2.4, 2.4, 7.0], [0, 1.4, -0.5], 42)],
  [TOTAL, HC([3.5, 4.5, 11], [0, 2.0, -3], 44)],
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
  // ---- lorry ----
  const L_ = lorryState(t);
  LOR.position.set(L_.fx, 0, L_.fz); LOR.rotation.set(0, L_.h, 0);
  LIF.position.set(L_.rx, 0, L_.rz); LIF.rotation.set(0, L_.hl, 0);
  const sNow = !right ? (t < 13 ? sHook(t) : sLW(t)) : sLR(t);
  lorryWheels.forEach(w => w.rotation.x = -sNow / 0.5);
  // driver: looks at the hero, thumbs up in the right way
  { const hw = V3(HP.x, 1.5, HP.z); const lp = LOR.worldToLocal(hw.clone()).sub(DRV.head.position); DRV.head.rotation.set(0, (right && t > tGets - 0.4 && t < tLifts + 1.2) ? 0 : Math.atan2(-lp.x, -lp.z) * 0.8, 0);
    const thumb = right && t > tGets - 0.2 && t < tLifts + 1.2; DRV.arm.rotation.set(0, 0, thumb ? 2.4 : 0.15); DRV.thumb.position.set(thumb ? 0.06 : 0, -0.72, 0); DRV.thumb.rotation.z = thumb ? -0.4 : 0;
    const sur = (!right && t > tLorry && t < tScoops + 1) || (right && t > tWave && t < tGets); DRV.mouth.scale.set(sur ? 0.7 : 1, sur ? 0.9 : 0.35, 0.5); }
  // ---- blade ----
  const bp = bladePose(t); BLADE.position.copy(bp.p); BLADE.quaternion.copy(bp.q);
  // ---- turbines ----
  TURB.forEach(T => { const a = T.ph + t * T.sp; if (T.i === 0) { const r = (!right && t >= T_MNT) ? rotorAngle(t) : 0; T.rot.rotation.z = r; } else T.rot.rotation.z = a; });
  PIN.userData.hub.rotation.z = -t * 2.2;
  // ---- hero ----
  const ud = hero.userData;
  let hg = heroGround(t);
  if (!right && t >= T_HOP0) {
    const cb = carOnBlade(bp);
    if (t < T_HOP1) { const u = ease((t - T_HOP0) / (T_HOP1 - T_HOP0)); const g0 = heroGround(T_HOP0); const p0 = V3(g0.x, 0, g0.z);
      const q0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, g0.h, 0, 'YXZ'));
      hero.position.copy(p0.lerp(cb.p, u)); hero.position.y += Math.sin(u * PI) * 4.5; hero.quaternion.copy(q0.slerp(cb.q, u)); ud.prev = null;
    } else { hero.position.copy(cb.p); hero.quaternion.copy(cb.q); ud.prev = null; }
    HP = { x: hero.position.x, z: hero.position.z, h: hg.h };
  } else { placeCar(hero, { x: hg.x, z: hg.z, h: hg.h, y: 0 }); HP = { x: hg.x, z: hg.z, h: hg.h }; }
  const hazOn = right && t > tHaz - 0.05 && t < tDrive - 0.2;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && Math.floor(t * 2.6) % 2 === 0 ? 0.85 : 0;
  ud.tl.emissiveIntensity = (!right && t > tFull - 0.1 && t < tFull + 1.2) ? 1.6 : 0.35;
  // arm: wave then point up
  { const a = right ? win(t, tWave - 0.25, tGets + 0.4, 0.25) : 0; ARM.visible = a > 0.01;
    if (ARM.visible) { const waving = t < tPoint - 0.05; ARM.scale.setScalar(a); ARM.rotation.set(0, 0, waving ? 0.55 + 0.45 * Math.sin((t - tWave) * 13) : 0.12); ARM.userData.finger.visible = !waving; } }
  // tiny turbine: flies from the cab window onto the roof
  { const on = right && t > T_TOSS0; TINY.visible = on;
    if (on) { const roof = hero.localToWorld(V3(0, 1.6, 0.25));
      if (t < T_TOSS1) { const u = clamp((t - T_TOSS0) / (T_TOSS1 - T_TOSS0)); const st = LOR.localToWorld(V3(1.4, 3.2, -4.4)); const end = hero.localToWorld(V3(0, 1.6, 0.25));
        TINY.position.copy(st.lerp(end, u)); TINY.position.y += Math.sin(u * PI) * 9; TINY.rotation.set(0, HP.h + (1 - u) * 6, 0); }
      else { const b = Math.exp(-(t - T_TOSS1) * 8) * Math.abs(Math.sin((t - T_TOSS1) * 22)) * 0.25; TINY.position.copy(roof); TINY.position.y += b; TINY.rotation.set(0, HP.h, 0); }
      TINY.userData.rot.rotation.z = t > T_TOSS1 ? -(t - T_TOSS1) * (t > tRoofR ? 9 : 3) : 0; } }
  // ---- fx ----
  const bOn = Math.floor(t * 3) % 2 === 0; BEACONS.forEach((b, i) => { const wp = b.getWorldPosition(V3(0, 0, 0)); BHALO[i].position.copy(wp); BHALO[i].material.opacity = (i % 2 ? !bOn : bOn) ? 0.6 : 0.1; b.material.color.set((i % 2 ? !bOn : bOn) ? '#ff9800' : '#7a4a10'); });
  { const g = !right ? win(t, tGust - 0.3, tFlies + 0.5, 0.3) : 0; const c = bladePose(t).p;
    WINDS.forEach(w => { w.s.visible = g > 0.01; if (!w.s.visible) return; const ph = (t * 1.6 + w.k) % 1; w.s.position.set(c.x - 30 + ph * 60, c.y - 6 + w.j * 18, c.z + 8 + w.k * 24 - 12); w.s.material.opacity = g * 0.7 * Math.sin(ph * PI); }); }
  { const on = !right && t > tElec - 0.2 && t < tRew0; SPARK.forEach((sp, i) => { sp.s.visible = on; if (!on) return; const ph = (t * 2.2 + sp.k) % 1; const a = sp.k * PI * 2 + t * 0.7; const r = 4 + ph * 18;
    sp.s.position.set(HUB.x + Math.cos(a) * r, HUB.y + Math.sin(a) * r, HUB.z + 3); sp.s.material.opacity = 0.9 * (1 - ph); sp.s.scale.setScalar(3 + 4 * (1 - ph)); }); }
  { const sm = !right ? win(t, tFull - 0.1, tFull + 1.0, 0.2) : (t > tDrive - 0.2 && t < tDrive + 0.8 ? 0.5 : 0);
    SMOKE.forEach((s, k) => { const ph = (t * 1.5 + k / SMOKE.length) % 1; const side = k % 2 ? 1 : -1; const base = hero.localToWorld(V3(side * 0.85, 0.2, 2.4 + ph * 2.5)); s.position.copy(base).add(V3(0, ph * 0.6, 0)); s.scale.setScalar(0.5 + ph * 1.8); s.material.opacity = 0.35 * sm * Math.sin(PI * ph); s.visible = sm > 0.01 && !(t > T_HOP0 && !right); }); }
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  applyCam(c, t, 0); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(hero.localToWorld(V3(0, 2.2, 0))), drv: project(LOR.localToWorld(V3(0.5, 4.2, -4.3))), hub: project(HUB.clone()),
    tip: project(BLADE.localToWorld(V3(0, 0, LB * 0.92))), mid: project(BLADE.localToWorld(V3(0, 1.5, 25))), tiny: project(TINY.localToWorld(V3(0, 1.2, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function ringC(p, r, a, b) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.2); if (f <= 0) return; ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 10; ctx.strokeStyle = YEL; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, r * back((gT - a) / 0.35), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('SUNDAY MORNING', '#37474f', tSunday - 0.1, tSleepy - 0.1, 54);
    P_('SLEEPY VILLAGE ROUNDABOUT', '#37474f', tSleepy - 0.05, S('hook1').end + 0.25, 44);
    P_('WIND TURBINE BLADE', '#e65100', tWind - 0.15, tEighty - 0.25, 52, iconWarn);
    P_('80 METRES LONG', '#e65100', tEighty - 0.15, tAndH - 0.25, 58);
    P_('STUCK!', RED, tStuck - 0.1, tWhat - 0.25, 64, iconX);
    P_('FULL THROTTLE', RED, tFull - 0.1, tBad - 0.1, 58, iconX);
    P_('THE LORRY MOVES TOO', RED, tLorry - 0.1, tSwings - 0.25, 50);
    P_('GIANT CLOCK HAND', RED, tClock - 0.3, tScoops - 0.3, 54);
    floatText('SCOOP!', W / 2 + 120, 700, t, tScoops, tScoops + 1.0, 110, YEL, 0.08);
    floatText('WHOOSH!', W / 2 - 100, 640, t, tGust, tGust + 1.0, 110, '#fff', -0.08);
    floatText('CLICK!', W / 2 + 140, 660, t, tClick - 0.02, tClick + 0.8, 110, YEL, 0.08);
    P_('BOLTED ON', RED, tBolted - 0.1, tNowW - 0.2, 58);
    ringC(screen.hero, 70, tRound - 0.2, S('wrong3').end + 0.4);
    P_('⚡ YOUR CAR = POWER STATION', RED, tElec - 0.2, S('wrong3').end + 0.4, 44);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tStop - 0.15, 56, iconCheck);
    P_('STOP AT THE LINE', GREEN, tStop - 0.1, tHaz - 0.15, 54, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tWave - 0.25, 54, iconCheck);
    P_('WAVE AT THE DRIVER', GREEN, tWave - 0.1, tPoint - 0.15, 52, iconCheck);
    P_('POINT UP', GREEN, tPoint - 0.1, tGets - 0.2, 60, iconCheck);
    bubble('AH! GOOD IDEA!', screen.drv, tGets - 0.15, tLifts - 0.1, 48);
    floatText('UP!', W / 2 - 200, 820, t, tUp1 - 0.05, tUp1 + 0.6, 100, YEL, -0.08);
    floatText('UP!', W / 2, 740, t, tUp2 - 0.05, tUp2 + 0.6, 110, YEL, 0);
    floatText('UP!', W / 2 + 200, 660, t, tUp3 - 0.05, tUp3 + 0.7, 120, YEL, 0.08);
    P_('A GIANT PENCIL', GREEN, tPencil - 0.4, tTurns - 0.2, 56);
    P_('THE LORRY TURNS EASILY', GREEN, tTurns - 0.1, tDrive - 0.2, 48, iconCheck);
    P_('YOU DRIVE THROUGH', GREEN, tDrive - 0.1, S('right5').end + 0.3, 52, iconCheck);
    P_('A THANK-YOU PRESENT', GREEN, tThank - 0.1, tTiny - 0.1, 50, iconHeart);
    P_('TINY WIND TURBINE', GREEN, tTiny - 0.05, S('right6').end + 0.3, 52, iconCheck);
  }
}
window.dbg = { hero, LOR, LIF, BLADE, S_STOP, S_R1, lorryAt, lorryState, heroGround, bladePose };
start(update, hud);
console.warn('EX_STOP', EX_STOP.toFixed(3));
window.dbgAt0 = t => { update(t); return [hero.position.toArray().map(v=>v.toFixed(1)).join(','), hero.visible, BLADE.position.toArray().map(v=>v.toFixed(1)).join(',')]; };
