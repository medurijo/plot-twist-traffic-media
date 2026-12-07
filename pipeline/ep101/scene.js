// Episode 96: carnival in town, you wait at the crossing while the parade goes by. The biggest float stops: a giant
// cake. Its ramp comes down and the marshal waves you on board.
// wrong: no way, honk, reverse -> the crowd thinks it's part of the show, they cheer, the giant cake server scoops you
//        up -> all the way to the top: you're the cherry on the cake, waving to the crowd, for twelve kilometres
// right: stay where you are, handbrake, hazards -> the marshal shrugs, the ramp goes up, the float rolls on -> your hazard
//        lights blink to the beat: the drummers stop and play just for you, the whole crowd dances -> thank-you: the
//        float drops a giant slice with a candle onto your roof -> the road opens, you drive home with cake on your roof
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
const tCarn = WT('hook1', 'Carnival'), tWaiting = WT('hook1', 'waiting'), tWhile = WT('hook1', 'while'), tParade = WT('hook1', 'parade');
const tBiggest = WT('hook2', 'biggest'), tStops = WT('hook2', 'stops'), tGiant = WT('hook2', 'giant'), tCake = WT('hook2', 'cake'), tIts = WT('hook2', 'Its'), tRamp = WT('hook2', 'ramp'), tDown = WT('hook2', 'down'),
  tAndM = WT('hook2', 'And'), tMarshal = WT('hook2', 'marshal'), tWaves = WT('hook2', 'waves'), tBoard = WT('hook2', 'board'), tWhat = WT('hook2', 'What');
const tNo = WT('wrong1', 'No'), tHonk = WT('wrong1', 'Honk'), tRev = WT('wrong1', 'Reverse'), tGet = WT('wrong1', 'Get');
const tBad = WT('wrong2', 'Bad'), tCrowd = WT('wrong2', 'crowd'), tShow = WT('wrong2', 'show'), tCheer = WT('wrong2', 'cheer'), tAnd2 = WT('wrong2', 'And'), tServer = WT('wrong2', 'server'), tScoops = WT('wrong2', 'scoops');
const t3 = S('wrong3').start, tTop = WT('wrong3', 'top'), tNow = WT('wrong3', 'Now'), tCherry = WT('wrong3', 'cherry'), tWaving = WT('wrong3', 'Waving'), tFor = WT('wrong3', 'For'), tTwelve = WT('wrong3', 'twelve');
const tStay = WT('right2', 'Stay'), tHand = WT('right2', 'Handbrake'), tHaz = WT('right2', 'Hazard');
const tShrugs = WT('right3', 'shrugs'), tRampR = WT('right3', 'ramp'), tUp = WT('right3', 'up'), tFloatR = WT('right3', 'float'), tRolls = WT('right3', 'rolls');
const t4 = S('right4').start, tBlink = WT('right4', 'blink'), tBeat = WT('right4', 'beat'), tSo = WT('right4', 'So'), tDrummers = WT('right4', 'drummers'), tStopD = WT('right4', 'stop'), tPlay = WT('right4', 'play'), tWhole = WT('right4', 'whole'), tDances = WT('right4', 'dances');
const t5 = S('right5').start, tThank = WT('right5', 'thank-you'), tDrops = WT('right5', 'drops'), tSlice1 = WT('right5', 'slice', 0), tGiant5 = WT('right5', 'giant'), tWith5 = WT('right5', 'With'), tCandle = WT('right5', 'candle');
const t6 = S('right6').start, tRoad = WT('right6', 'road'), tOpens = WT('right6', 'opens'), tDrive = WT('right6', 'drive'), tCake6 = WT('right6', 'cake'), tRoof = WT('right6', 'roof');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const BEAT = 60 / 118, tb0 = WT('right4', 'beat') - 0.05, tbH = tCarn - 0.05;
const beatPh = t => (t - (t > tb0 - 0.01 ? tb0 : tbH)) / BEAT;

// ---------------- world: old town crossing, carnival ----------------
const BG = new THREE.Color('#9fd2ff');
scene.background = BG.clone(); scene.fog = new THREE.Fog(new THREE.Color('#cfe6f7'), 160, 800);
hemi.color.set('#f2f6ff'); hemi.groundColor.set('#a59a8a');
plane(-1500, 1500, -1500, 1500, L('#cdbfae'), -0.02, 30);
const roadM = L('#ffffff', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#50535a'; c.fillRect(0, 0, w, h); const R = rng(2); for (let i = 0; i < 7000; i++) { const v = 66 + R() * 38 | 0; c.fillStyle = `rgb(${v},${v},${v + 6})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); } }, true) });
plane(-4.2, 4.2, -700, 700, roadM, 0.03, 8);          // hero street (z)
plane(-700, 700, -6.2, 6.2, roadM, 0.035, 8);         // cross street (x) = parade route
const mk = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (let z = -700; z < 700; z += 9) if (Math.abs(z) > 9) plane(-0.08, 0.08, z, z + 4.5, mk, 0.05, 4);
plane(0, 4.0, 7.2, 7.6, mk, 0.05, 4);                   // stop line
for (const z of [-6.0, 6.0]) for (const [a, b] of [[-700, -4.3], [4.3, 700]]) plane(a, b, z - 0.08, z + 0.08, mk, 0.05, 4);
// kerbs
for (const x of [-4.25, 4.25]) for (const [a, b] of [[-700, -6.3], [6.3, 700]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, b - a), L('#d5d1c8')); k.position.set(x, 0.08, (a + b) / 2); k.receiveShadow = true; scene.add(k); }
for (const z of [-6.25, 6.25]) for (const [a, b] of [[-700, -4.3], [4.3, 700]]) { const k = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.16, 0.2), L('#d5d1c8')); k.position.set((a + b) / 2, 0.08, z); k.receiveShadow = true; scene.add(k); }
// colourful old-town houses on the four arms
const wallCols = ['#f4c6a5', '#f7e1a0', '#bfe0f2', '#f2b8c6', '#cfe8c0', '#e6d0f2', '#ffd59e', '#c8e6e0'], roofCols = ['#a6452f', '#7a3b2a', '#5a4a44', '#b5562e'];
const winM = STD('#3b5a78', { roughness: 0.2, metalness: 0.3 }), frameM = STD('#ffffff');
function house(x, z, ry, w, d, hgt, i) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), STD(wallCols[i % wallCols.length], { roughness: 0.9 })); wl.position.y = hgt / 2; g.add(wl);
  const shp = new THREE.Shape(); shp.moveTo(-w / 2 - 0.3, 0); shp.lineTo(0, w * 0.5); shp.lineTo(w / 2 + 0.3, 0); shp.lineTo(-w / 2 - 0.3, 0);
  const rg = new THREE.ExtrudeGeometry(shp, { depth: d + 0.5, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.5) / 2);
  const rf = new THREE.Mesh(rg, STD(roofCols[i % roofCols.length], { roughness: 0.8 })); rf.position.y = hgt; g.add(rf);
  const nf = Math.floor((hgt - 1) / 3), nw = Math.floor(w / 2.6);
  for (let f = 0; f < nf; f++) for (let k = 0; k < nw; k++) { const wx = -w / 2 + (k + 0.5) * w / nw, wy = 2.2 + f * 3;
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.7), frameM); fr.position.set(wx, wy, d / 2 + 0.02); g.add(fr);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.45), winM); wn.position.set(wx, wy, d / 2 + 0.03); g.add(wn); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
{ let i = 0; const D = 9;
  for (const side of [-1, 1]) for (let x = 13; x < 220; x += 0) { const w = 8 + hash(i + 5) * 3, hgt = 7 + Math.floor(hash(i + 9) * 3) * 3; for (const sx of [-1, 1]) house(sx * (x + w / 2), side * (15 + D / 2), side > 0 ? PI : 0, w, D, hgt, i++ * 3 + (sx > 0 ? 1 : 0)); x += w + 0.2; }
  for (const side of [-1, 1]) for (let z = 13; z < 220; z += 0) { const w = 8 + hash(i + 5) * 3, hgt = 7 + Math.floor(hash(i + 9) * 3) * 3; for (const sz of [-1, 1]) house(side * (15 + D / 2), sz * (z + w / 2), side > 0 ? -PI / 2 : PI / 2, w, D, hgt, i++ * 5 + (sz > 0 ? 2 : 0)); z += w + 0.2; } }
// bunting across the streets (high enough for the float + car on top)
{ const cols = ['#e53935', '#fbc02d', '#1e88e5', '#43a047', '#8e24aa', '#ff7043'];
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-0.35, 0, 0, 0.35, 0, 0, 0, -0.75, 0], 3)); tri.computeVertexNormals();
  const flags = []; const lines = [];
  for (const x of [-48, -34, -20, 20, 34, 48]) lines.push([V3(x, 12.5, -15), V3(x, 12.5, 15)]);
  for (const z of [22, 36, -22, -36]) lines.push([V3(-15, 12.0, z), V3(15, 12.0, z)]);
  for (const [a, b] of lines) { const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24; const p = a.clone().lerp(b, u); p.y -= 1.4 * Math.sin(PI * u); pts.push(p); }
    scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 4), STD('#333')));
    const dir = b.clone().sub(a).normalize(); for (let k = 1; k < 30; k++) { const u = k / 30; const p = a.clone().lerp(b, u); p.y -= 1.4 * Math.sin(PI * u); flags.push({ p, ry: Math.atan2(dir.x, dir.z) + PI / 2, c: cols[(k + flags.length) % 6] }); } }
  const m = new THREE.InstancedMesh(tri, new THREE.MeshStandardMaterial({ color: '#fff', side: THREE.DoubleSide, roughness: 0.7 }), flags.length);
  flags.forEach((f, i) => { _q.setFromEuler(_e.set(0, f.ry, 0)); _m.compose(f.p, _q, _s.set(1, 1, 1)); m.setMatrixAt(i, _m); m.setColorAt(i, _c.set(f.c)); }); m.userData.noAO = true; scene.add(m); }
// "ROAD CLOSED - PARADE" sign at the left kerb
{ const sT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e11d2e'; c.lineWidth = 22; c.strokeRect(11, 11, w - 22, h - 22); c.fillStyle = '#111'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 76px Inter'; c.fillText('ROAD CLOSED', w / 2, 95, w - 60); c.font = '900 60px Inter'; c.fillStyle = '#e11d2e'; c.fillText('PARADE', w / 2, 180); });
  const g = new THREE.Group(); g.position.set(-4.9, 0, 9.4); g.rotation.y = 0.5; scene.add(g);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), STD('#fff', { map: sT })); b.position.y = 1.4; g.add(b);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.82, 0.04), STD('#888')); bb.position.set(0, 1.4, -0.03); g.add(bb);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.06), STD('#e0e0e0')); l.position.set(s * 0.6, 0.5, -0.04); g.add(l); }
  g.traverse(o => o.isMesh && (o.castShadow = true)); }

// ---------------- crowd (instanced) ----------------
const CROWD = [];
{ const R = rng(96); const add = (x, z, yaw) => CROWD.push({ x, z, yaw, c: Math.floor(R() * 8), hc: Math.floor(R() * 6), ph: R() * 6.28, s: 0.92 + R() * 0.16 });
  for (let i = 0; i < 260; i++) { const x = (R() - 0.5) * 120, side = R() < 0.5 ? 1 : -1, z = side * (7.2 + R() * 4.6); if (Math.abs(x) < 5.4) continue; add(x, z, side > 0 ? PI : 0); }
  for (let i = 0; i < 160; i++) { const side = R() < 0.5 ? 1 : -1, x = side * (5.4 + R() * 4), zs = R() < 0.6 ? 1 : -1, z = zs * (12 + R() * 34); add(x, z, side > 0 ? -PI / 2 : PI / 2); } }
const NC = CROWD.length;
const crowdCols = ['#e53935', '#1e88e5', '#43a047', '#fbc02d', '#8e24aa', '#ff7043', '#26c6da', '#ec407a'], hatCols = ['#ffd600', '#00e5ff', '#ff4081', '#76ff03', '#ff9100', '#e040fb'];
const skinCols = ['#f0c39d', '#d9a07a', '#8d5a3b', '#f5d0b0'];
const cBody = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.3, 0.75, 3, 8), STD('#fff'), NC);
const cHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.23, 10, 8), STD('#fff'), NC);
const cHat = new THREE.InstancedMesh(new THREE.ConeGeometry(0.17, 0.42, 8), STD('#fff'), NC);
const armGeo = new THREE.CylinderGeometry(0.07, 0.065, 0.62, 6); armGeo.translate(0, -0.31, 0);
const cArmL = new THREE.InstancedMesh(armGeo, STD('#fff'), NC), cArmR = new THREE.InstancedMesh(armGeo, STD('#fff'), NC);
CROWD.forEach((p, i) => { cBody.setColorAt(i, _c.set(crowdCols[p.c])); cArmL.setColorAt(i, _c.set(crowdCols[p.c])); cArmR.setColorAt(i, _c.set(crowdCols[p.c])); cHead.setColorAt(i, _c.set(skinCols[i % 4])); cHat.setColorAt(i, _c.set(hatCols[p.hc])); });
for (const m of [cBody, cHead, cHat, cArmL, cArmR]) { m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); }
const _M0 = new THREE.Matrix4(), _M1 = new THREE.Matrix4(), _Q1 = new THREE.Quaternion();
function crowdUpdate(t, mood) { // mood: {wave, jump, beat}
  CROWD.forEach((p, i) => {
    const ph = p.ph, bp = mood.beat ? beatPh(t) : t * 1.6 + ph / 6.28;
    const jump = mood.jump * Math.abs(Math.sin(PI * (bp + (mood.beat ? (i % 2) * 0.5 : ph)))) * 0.35;
    _q.setFromEuler(_e.set(0, p.yaw + (mood.beat ? 0.25 * Math.sin(PI * bp + i) * mood.jump : 0), 0)); _M0.compose(_v.set(p.x, jump, p.z), _q, _s.set(p.s, p.s, p.s));
    _M1.makeTranslation(0, 0.9, 0); cBody.setMatrixAt(i, _M1.premultiply(_M0));
    _M1.makeTranslation(0, 1.62, 0); cHead.setMatrixAt(i, _M1.premultiply(_M0));
    _M1.makeTranslation(0, 1.98, 0); cHat.setMatrixAt(i, _M1.premultiply(_M0));
    const w = mood.wave * (0.5 + 0.5 * Math.sin(ph * 3)); // some wave more
    for (const [m, s] of [[cArmL, -1], [cArmR, 1]]) {
      let a = 0.12; if (w > 0) a = lerp(0.12, 2.6 + 0.35 * Math.sin(t * 9 + ph + s), clamp(w * (s > 0 ? 1 : (mood.both ? 1 : 0.3))));
      _Q1.setFromEuler(_e.set(0, 0, s * a)); _M1.compose(_v.set(s * 0.34, 1.33, 0), _Q1, _s.set(1, 1, 1)); m.setMatrixAt(i, _M1.premultiply(_M0)); }
  });
  for (const m of [cBody, cHead, cHat, cArmL, cArmR]) m.instanceMatrix.needsUpdate = true;
}

// ---------------- confetti ----------------
const NCF = 1400; let CONF;
{ const g = new THREE.BufferGeometry(); const pos = new Float32Array(NCF * 3), col = new Float32Array(NCF * 3); const cs = ['#ff3b30', '#ffd60a', '#34c759', '#0a84ff', '#ff2d92', '#ffffff', '#ff9f0a'];
  for (let i = 0; i < NCF; i++) { _c.set(cs[i % 7]); col.set([_c.r, _c.g, _c.b], i * 3); }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  CONF = new THREE.Points(g, new THREE.PointsMaterial({ size: 0.16, vertexColors: true, toneMapped: false })); CONF.frustumCulled = false; scene.add(CONF); }
function confettiUpdate(t, cx, cz) {
  const p = CONF.geometry.attributes.position;
  for (let i = 0; i < NCF; i++) { const hx = hash(i * 3), hz = hash(i * 3 + 1), hy = hash(i * 3 + 2); const per = 15;
    const y = 15 - ((t * (1.0 + hy * 0.6) + hy * per) % per); const x = cx + (hx - 0.5) * 70 + Math.sin(t * 1.3 + i) * 0.5, z = cz + (hz - 0.5) * 50 + Math.cos(t * 1.1 + i * 0.7) * 0.5;
    p.setXYZ(i, x, Math.max(0.05, y), z); }
  p.needsUpdate = true;
}

// ---------------- the cake float ----------------
const FL = new THREE.Group(); scene.add(FL);         // origin: platform centre on the ground, long axis x, front = +x
const CAKE_X = -2.2;
const pinkM = STD('#f7a1c4', { roughness: 0.55 }), creamM = STD('#fff4df', { roughness: 0.6 }), whiteM = STD('#ffffff', { roughness: 0.5 });
const fadd = (geo, mat, x, y, z, p = FL) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
{ const ruffT = canvasTex(512, 64, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#ffffff' : '#ff8fbf'; c.fillRect(x, 0, 32, h); } c.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 32) c.fillRect(x + 28, 0, 4, h); }, true);
  ruffT.repeat.set(4, 1);
  const sk = fadd(new THREE.BoxGeometry(12, 1.0, 8), [STD('#fff', { map: ruffT }), STD('#fff', { map: ruffT }), STD('#fff3e6'), STD('#888'), STD('#fff', { map: ruffT }), STD('#fff', { map: ruffT })], 0, 0.7, 0);
  // gold trim along the deck edge
  for (const z of [-4.02, 4.02]) fadd(new THREE.BoxGeometry(12.1, 0.12, 0.08), STD('#ffc94a', { metalness: 0.7, roughness: 0.3 }), 0, 1.2, z);
  for (const x of [-6.02, 6.02]) fadd(new THREE.BoxGeometry(0.08, 0.12, 8.1), STD('#ffc94a', { metalness: 0.7, roughness: 0.3 }), x, 1.2, 0);
  const bnT = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#d81b60'; c.font = '900 88px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('★ SWEET PARADE ★', w / 2, h / 2 + 4, w - 40); });
  const bn = fadd(new THREE.PlaneGeometry(7.0, 0.85), STD('#fff', { map: bnT }), -2.0, 0.72, 4.03); bn.castShadow = false;
  // cab at the front
  const cabM = STD('#ff7eb3', { roughness: 0.35, metalness: 0.2 });
  fadd(new THREE.BoxGeometry(2.6, 2.4, 3.0), cabM, 7.4, 1.65, 0);
  fadd(new THREE.BoxGeometry(2.62, 0.5, 3.02), STD('#ffffff'), 7.4, 0.7, 0);
  const ws = fadd(new THREE.PlaneGeometry(2.4, 1.0), STD('#9fd0ff', { roughness: 0.05, metalness: 0.4 }), 8.72, 2.3, 0); ws.rotation.y = PI / 2;
  for (const z of [-1.51, 1.51]) { const sw = fadd(new THREE.PlaneGeometry(1.4, 0.9), STD('#9fd0ff', { roughness: 0.05, metalness: 0.4 }), 7.7, 2.3, z); sw.rotation.y = z > 0 ? 0 : PI; }
  for (const z of [-1.0, 1.0]) fadd(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: '#fff7d6', toneMapped: false }), 8.72, 1.1, z);
  for (const [x, z] of [[7.6, -1.45], [7.6, 1.45]]) { const w = makeWheel(0.5, 0.36); w.position.set(x, 0.5, z); FL.add(w); }
  // roof beacon (party light)
  fadd(new THREE.CylinderGeometry(0.22, 0.22, 0.3, 12), new THREE.MeshBasicMaterial({ color: '#ffea00', toneMapped: false }), 7.4, 3.0, 0); }
// the cake: three tiers
const TIERS = [[3.5, 1.2, 2.2, pinkM], [3.0, 3.4, 2.0, creamM], [2.5, 5.4, 1.8, pinkM]];
const CAKE_TOP = 7.2;
{ const sprT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#f7a1c4'; c.fillRect(0, 0, w, h); const R = rng(4); const cs = ['#ffffff', '#ffd54f', '#4fc3f7', '#81c784', '#e040fb', '#ff7043'];
    for (let i = 0; i < 700; i++) { c.save(); c.translate(R() * w, R() * h); c.rotate(R() * PI); c.fillStyle = cs[i % 6]; c.fillRect(-5, -1.6, 10, 3.2); c.restore(); } }, true);
  const dotT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#fff4df'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff8fbf'; for (let y = 16; y < h; y += 48) for (let x = (y / 48 % 2) * 24 + 12; x < w; x += 48) { c.beginPath(); c.arc(x, y, 9, 0, PI * 2); c.fill(); } }, true);
  sprT.repeat.set(3, 1); dotT.repeat.set(3, 1);
  const mats = [STD('#fff', { map: sprT, roughness: 0.55 }), STD('#fff', { map: dotT, roughness: 0.6 }), STD('#fff', { map: sprT, roughness: 0.55 })];
  const topMats = [pinkM, creamM, pinkM];
  TIERS.forEach(([r, y0, h], k) => {
    fadd(new THREE.CylinderGeometry(r, r, h, 48, 1, true), mats[k], CAKE_X, y0 + h / 2, 0);
    const cap = fadd(new THREE.CircleGeometry(r, 48), topMats[k], CAKE_X, y0 + h, 0); cap.rotation.x = -PI / 2;
    const tor = fadd(new THREE.TorusGeometry(r, 0.2, 8, 48), whiteM, CAKE_X, y0 + h, 0); tor.rotation.x = PI / 2;
    const tor2 = fadd(new THREE.TorusGeometry(r + 0.02, 0.14, 8, 48), whiteM, CAKE_X, y0 + 0.1, 0); tor2.rotation.x = PI / 2;
    // drips
    const n = Math.round(r * 7); const dg = new THREE.CapsuleGeometry(0.13, 0.35, 3, 6); const dl = new THREE.InstancedMesh(dg, whiteM, n);
    for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2, len = 0.5 + hash(i + k * 50) * 0.7; _m.compose(_v.set(CAKE_X + Math.cos(a) * (r + 0.02), y0 + h - len * 0.45, Math.sin(a) * (r + 0.02)), _q.identity(), _s.set(1, len / 0.6, 1)); dl.setMatrixAt(i, _m); }
    dl.castShadow = true; FL.add(dl); });
  // strawberries on the ledges
  const sb = []; for (const [rin, rout, y] of [[2.5, 3.0, 5.4], [3.0, 3.5, 3.4]]) { const n = Math.round(rout * 5); for (let i = 0; i < n; i++) { const a = (i / n) * PI * 2 + 0.2; const r = (rin + rout) / 2 + 0.05; sb.push([CAKE_X + Math.cos(a) * r, y + 0.22, Math.sin(a) * r]); } }
  const sm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.24, 10, 8), STD('#e0182d', { roughness: 0.3 }), sb.length);
  sb.forEach((p, i) => { _m.compose(_v.set(...p), _q.identity(), _s.set(1, 1.25, 1)); sm.setMatrixAt(i, _m); }); sm.castShadow = true; FL.add(sm);
  // candles on the bottom ledge (front half)
  for (let i = 0; i < 7; i++) { const a = PI * 0.15 + i * PI * 0.7 / 6; const r = 3.27; const x = CAKE_X + Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z) < 0.1) continue;
    fadd(new THREE.CylinderGeometry(0.07, 0.07, 0.8, 8), STD(i % 2 ? '#4fc3f7' : '#ffd54f'), x, 3.4 + 0.4 + 0.15, z);
    fadd(new THREE.ConeGeometry(0.07, 0.22, 8), new THREE.MeshBasicMaterial({ color: '#ffb300', toneMapped: false }), x, 4.3, z); } }
// "PARK HERE" sign on the free deck behind the ramp
{ const pT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 14; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', 90, h / 2 + 8); c.font = '900 62px Inter'; c.fillText('YOUR CAR', 320, 95); c.fillText('HERE ↓', 320, 170); });
  const b = fadd(new THREE.PlaneGeometry(2.4, 1.2), STD('#fff', { map: pT }), 3.7, 2.7, -3.7);
  fadd(new THREE.BoxGeometry(0.1, 2.0, 0.1), STD('#ddd'), 3.7, 2.2, -3.78); }
// ramp (hinge at the deck edge z = +4)
const RAMP = new THREE.Group(); RAMP.position.set(3.7, 1.2, 4.0); FL.add(RAMP);
const RAMP_L = 4.3, RAMP_DOWN = Math.asin(1.17 / RAMP_L);
{ const rT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b0b6bd'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8a9097'; c.lineWidth = 6; for (let y = 0; y < h; y += 26) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.fillStyle = '#ffd600'; c.fillRect(0, 0, 18, h); c.fillRect(w - 18, 0, 18, h); }, true);
  const p = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.14, RAMP_L), STD('#fff', { map: rT, metalness: 0.4, roughness: 0.5 })); p.position.set(0, -0.07, RAMP_L / 2); p.castShadow = p.receiveShadow = true; RAMP.add(p); }
// the giant cake server on a telescopic arm (pedestal at the back right of the free deck)
const PED = V3(5.2, 1.2, -3.0), PEDH = 2.6;
fadd(new THREE.CylinderGeometry(0.45, 0.6, PEDH, 14), STD('#ffc94a', { metalness: 0.6, roughness: 0.35 }), PED.x, PED.y + PEDH / 2, PED.z);
const P0L = V3(PED.x, PED.y + PEDH, PED.z);
fadd(new THREE.SphereGeometry(0.55, 16, 12), STD('#ffc94a', { metalness: 0.6, roughness: 0.35 }), P0L.x, P0L.y, P0L.z);
const BLADE = new THREE.Group(); scene.add(BLADE);
const BL = 5.4;      // blade length (along local +z), tip at +z
{ const s = new THREE.Shape(); s.moveTo(-1.25, -BL / 2); s.lineTo(1.25, -BL / 2); s.lineTo(1.55, BL * 0.15); s.quadraticCurveTo(0.9, BL / 2 + 0.15, 0, BL / 2 + 0.2); s.quadraticCurveTo(-0.9, BL / 2 + 0.15, -1.55, BL * 0.15); s.lineTo(-1.25, -BL / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.04, bevelSegments: 2 }); g.rotateX(PI / 2); g.translate(0, 0.04, 0);
  const m = new THREE.Mesh(g, STD('#dfe5ea', { metalness: 0.95, roughness: 0.18, envMapIntensity: 1.5 })); m.castShadow = true; BLADE.add(m);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.9), STD('#cfd6dc', { metalness: 0.9, roughness: 0.2 })); neck.position.set(0, 0.06, -BL / 2 - 0.4); BLADE.add(neck); }
const HANDLE = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 1, 14), STD('#ff6fa8', { roughness: 0.35, metalness: 0.15 })); HANDLE.castShadow = true; scene.add(HANDLE);
const HANDLE2 = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1, 12), STD('#e8edf0', { roughness: 0.2, metalness: 0.9 })); HANDLE2.castShadow = true; scene.add(HANDLE2);
const qFromDN = (d, n) => { const x = new THREE.Vector3().crossVectors(n, d).normalize(); const nn = new THREE.Vector3().crossVectors(d, x).normalize(); return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, nn, d)); };
const Q_REST = qFromDN(V3(0, 1, 0), V3(0, 0, 1)), Q_FLAT_Z = qFromDN(V3(0, 0, 1), V3(0, 1, 0)), Q_FLAT_MX = qFromDN(V3(-1, 0, 0), V3(0, 1, 0));

// ---------------- the balloon float (passes in the opening shot) ----------------
const BF = new THREE.Group(); scene.add(BF);
{ const sT = canvasTex(256, 64, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#ffffff' : '#42a5f5'; c.fillRect(x, 0, 32, h); } }, true); sT.repeat.set(3, 1);
  const sk = new THREE.Mesh(new THREE.BoxGeometry(8, 1.0, 5), STD('#fff', { map: sT })); sk.position.y = 0.7; sk.castShadow = true; BF.add(sk);
  const cols = ['#ff1744', '#ffea00', '#00e676', '#2979ff', '#d500f9', '#ff9100', '#00e5ff'];
  for (let i = 0; i < 9; i++) { const x = -3 + (i % 3) * 3 + (hash(i) - 0.5), z = -1.5 + Math.floor(i / 3) * 1.5, y = 4.5 + hash(i + 4) * 2.5;
    const b = new THREE.Mesh(new THREE.SphereGeometry(1.0, 16, 12), STD(cols[i % 7], { roughness: 0.25 })); b.scale.set(1, 1.18, 1); b.position.set(x, y, z); b.castShadow = true; BF.add(b);
    const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, y - 2.3, 4), STD('#eee')); st.position.set(x, 1.2 + (y - 2.3) / 2, z); BF.add(st); } }

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person(opts) { // opts: body colour, hat builder; returns {g, head, arms:[L,R], legs}
  const g = new THREE.Group(); scene.add(g); const head = new THREE.Group(); head.position.y = 1.62; g.add(head);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.8, 14), STD(opts.body)); b.position.y = 1.0; g.add(b);
  const legs = [-0.13, 0.13].map(x => { const p = new THREE.Group(); p.position.set(x, 0.62, 0); g.add(p); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), STD(opts.legs || '#37474f')); l.position.y = -0.31; p.add(l); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), STD('#222')); sh.position.set(0, -0.62, 0.05); p.add(sh); return p; });
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), eyeM); e.position.set(s * 0.09, 0.05, 0.235); head.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), STD('#e8a882')); nz.position.set(0, -0.02, 0.26); head.add(nz);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), STD('#6d1b1b')); mouth.position.set(0, -0.11, 0.235); mouth.scale.set(1.2, 0.35, 0.4); head.add(mouth);
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.38, 1.33, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.62, 8), STD(opts.arm || opts.body)); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), skinM); h.position.y = -0.65; p.add(h); return p; });
  if (opts.hat) opts.hat(head);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return { g, head, arms, legs, mouth };
}
// marshal: hi-vis vest, cap, flag
const MAR = person({ body: '#ffea00', legs: '#263238', arm: '#263238', hat: h => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 10, 0, PI * 2, 0, PI / 2), STD('#1a237e')); c.position.y = 0.06; h.add(c); const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.03, 0.22), STD('#1a237e')); v.position.set(0, 0.07, 0.3); h.add(v); } });
{ const st = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.07, 0.02), STD('#cfd8dc', { emissive: '#777' })); st.position.set(0, 1.1, 0.33); MAR.g.add(st); const st2 = st.clone(); st2.position.y = 0.85; MAR.g.add(st2);
  const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.12, 8), STD('#e0e0e0', { metalness: 0.8 })); wh.rotation.x = PI / 2; wh.position.set(0, -0.12, 0.3); MAR.head.add(wh);
  const fl = new THREE.Group(); fl.position.y = -0.65; MAR.arms[1].add(fl); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 6), STD('#5d4037')); pole.position.y = -0.3; pole.rotation.x = 0; fl.add(pole);
  const fT = canvasTex(64, 64, (c, w, h) => { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { c.fillStyle = (x + y) % 2 ? '#fff' : '#e11d2e'; c.fillRect(x * 32, y * 32, 32, 32); } });
  const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.38), new THREE.MeshStandardMaterial({ map: fT, side: THREE.DoubleSide })); flag.position.set(0, -0.62, 0.26); flag.rotation.y = PI / 2; fl.add(flag); }
const MAR_POS = V3(-2.6, 0, 7.6), MAR_YAW = 0.15;
// drummers: 2 rows x 3, red jackets, shakos, drums
const DRUM = [];
for (let i = 0; i < 6; i++) {
  const d = person({ body: '#c62828', legs: '#f5f5f5', hat: h => { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.5, 14), STD('#111')); s.position.y = 0.36; h.add(s); const pl = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), STD('#fff')); pl.scale.set(1, 1.8, 1); pl.position.set(0, 0.7, 0.1); h.add(pl); const vz = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.03, 0.16), STD('#111')); vz.position.set(0, 0.14, 0.24); h.add(vz); } });
  { const gold = STD('#ffc94a', { metalness: 0.7, roughness: 0.3 }); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 4), gold); b.position.set(0, 1.25 - k * 0.15, 0.31); d.g.add(b); } }
  const drT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd54f'; c.lineWidth = 5; c.beginPath(); for (let x = 0; x <= w; x += 32) { c.lineTo(x, (x / 32) % 2 ? 6 : h - 6); } c.stroke(); }, true);
  const dr = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.36, 18), [STD('#fff', { map: drT }), STD('#f5f5f0'), STD('#f5f5f0')]); dr.position.set(0, 0.95, 0.45); dr.castShadow = true; d.g.add(dr);
  d.arms.forEach(a => { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 5), STD('#fff3e0')); st.position.set(0, -0.68, 0.22); st.rotation.x = PI / 2; a.add(st); });
  DRUM.push(d); }

// ---------------- hero ----------------
const hero = makeCar('#d81b3c');
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hzM = mkSp('#ffae00', 0.9).material;
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24], [-1.08, 1.04, -0.72], [1.08, 1.04, -0.72]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.85); s.position.set(...p); hero.userData.bodyG.add(s); });
// cherry stalk (wrong)
const STALK = new THREE.Group(); hero.userData.bodyG.add(STALK); STALK.position.set(0, 1.5, 0.1);
{ const pts = [V3(0, 0, 0), V3(0.05, 0.5, 0.05), V3(0.25, 1.0, 0.2), V3(0.6, 1.3, 0.35)]; STALK.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 20, 0.07, 6), STD('#2e7d32')));
  const lf = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), STD('#43a047')); lf.scale.set(1.0, 0.18, 0.5); lf.position.set(0.85, 1.3, 0.35); lf.rotation.z = 0.4; STALK.add(lf);
  STALK.traverse(o => o.isMesh && (o.castShadow = true)); }
// giant slice (right): stacked sector extrusions, tip forward (-z)
const SLICE = new THREE.Group(); scene.add(SLICE);
const SR = 2.4, SA = 0.78;
let FLAME, FLAME_GLOW;
{ const sec = new THREE.Shape(); sec.moveTo(0, 0); for (let k = 0; k <= 12; k++) { const a = -PI / 2 - SA / 2 + SA * k / 12; sec.lineTo(SR * Math.cos(a), SR * Math.sin(a)); } sec.lineTo(0, 0);
  const layers = [[0.22, '#f3cf8e'], [0.1, '#fff6ea'], [0.06, '#e53966'], [0.22, '#f3cf8e'], [0.1, '#fff6ea'], [0.22, '#f3cf8e'], [0.12, '#f7a1c4']];
  let y = 0; layers.forEach(([h, c]) => { const g = new THREE.ExtrudeGeometry(sec, { depth: h, bevelEnabled: false, curveSegments: 12 }); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, STD(c, { roughness: 0.75 })); m.position.y = y; m.castShadow = true; m.receiveShadow = true; SLICE.add(m); y += h; });
  SLICE.userData.h = y;
  // cream dollop + strawberry at the back, candle in the middle
  const dl = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.4, 10), STD('#ffffff')); dl.position.set(0, y + 0.2, SR * 0.8); SLICE.add(dl);
  const sb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), STD('#e0182d', { roughness: 0.3 })); sb.scale.set(1, 1.25, 1); sb.position.set(0, y + 0.55, SR * 0.8); SLICE.add(sb);
  const cT = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#ff4f9a'; for (let k = -2; k < 8; k++) { c.beginPath(); c.moveTo(0, k * 24); c.lineTo(w, k * 24 + 30); c.lineTo(w, k * 24 + 42); c.lineTo(0, k * 24 + 12); c.fill(); } }, true);
  const cd = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 12), STD('#fff', { map: cT })); cd.position.set(0, y + 0.45, SR * 0.48); SLICE.add(cd);
  const wk = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.1, 4), STD('#222')); wk.position.set(0, y + 0.95, SR * 0.48); SLICE.add(wk);
  FLAME = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffb300', toneMapped: false })); FLAME.scale.set(1, 2.0, 1); FLAME.position.set(0, y + 1.12, SR * 0.48); SLICE.add(FLAME);
  FLAME_GLOW = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffcc66', transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })); FLAME_GLOW.scale.setScalar(0.9); FLAME_GLOW.position.copy(FLAME.position); SLICE.add(FLAME_GLOW);
  SLICE.traverse(o => { if (o.isSprite) o.userData.noAO = true; }); SLICE.children.forEach(c => c.position.z -= SR * 0.55); }
// puffs
const POOL = Array.from({ length: 60 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
const REW = REW_TARGET;
const HX = 1.9, HZ0 = 11.5, HZR = 15.5;
const FX_STOP = -1.8;
const fxH = mono([[0, -46], [tBiggest, -12], [tStops + 0.25, FX_STOP]]);
const fxW = t => FX_STOP + 2.2 * Math.pow(Math.max(0, t - (tWaving - 0.2)), 1.4);
const fxR = mono([[tFloatR - 0.2, FX_STOP], [tRolls + 1.2, 12], [t4 + 1.6, 16]]);
const FXf = t => t < REW + 0.001 ? fxH(t) : (!isRight(t) ? fxW(t) : fxR(t));
const bfX = t => -3 + 7 * t;
const rampA = t => { if (!isRight(t) || t < tRampR - 0.1) return lerp(-PI / 2, RAMP_DOWN, ease(clamp((t - tRamp + 0.15) / (tDown + 0.35 - tRamp + 0.15)))); return lerp(RAMP_DOWN, -PI / 2, ease(clamp((t - tRampR + 0.1) / (tUp + 0.3 - tRampR + 0.1)))); };
// hero wrong: reverse
const hzW = mono([[REW, HZ0], [tRev - 0.05, HZ0], [tRev + 0.9, HZR - 0.2], [tGet + 0.2, HZR]]);
// hero right: drive home
const hzR6 = t => HZ0 - (t > tDrive - 0.4 ? 0.5 * 3.2 * Math.min(t - tDrive + 0.4, 2.5) ** 2 / 2.5 * (t - tDrive + 0.4 < 2.5 ? (t - tDrive + 0.4) / 2.5 : 1) + Math.max(0, t - tDrive + 0.4 - 2.5) * 6.4 : 0);
// blade keyframes (world positions are computed per frame from the float position)
function bladePose(t, fx) {
  const P0 = V3(fx + P0L.x, P0L.y, P0L.z);
  const rest = { B: P0.clone().add(V3(-3.7, 2.7, 0)), q: Q_FLAT_MX.clone() };
  const right = isRight(t);
  const mix = (a, b, u) => ({ B: a.B.clone().lerp(b.B, u), q: a.q.clone().slerp(b.q, u) });
  if (!right && t > tAnd2 - 0.1 && t < tRew0 + 0.6) {
    const k1 = { B: V3(HX, 0.12, HZR - 5.0), q: Q_FLAT_Z }, k2 = { B: V3(HX, 0.12, HZR + 0.1), q: Q_FLAT_Z }, k3 = { B: V3(HX, 3.2, HZR + 0.1), q: Q_FLAT_Z };
    const top = V3(fx + CAKE_X, CAKE_TOP + 0.14, 0.1), k4 = { B: top, q: Q_FLAT_Z }, k5 = { B: top.clone().add(V3(0, 0, -6.2)), q: Q_FLAT_Z };
    const ta = tAnd2 - 0.1, tb = tServer + 0.1, tc = tScoops, td = tScoops + 0.6, te = tTop - 0.05, tf = tTop + 0.6, tg = tNow + 1.0;
    if (t < tb) return mix(rest, k1, ease((t - ta) / (tb - ta)));
    if (t < tc) return mix(k1, k2, ease((t - tb) / (tc - tb)));
    if (t < td) return mix(k2, k3, ease((t - tc) / (td - tc)));
    if (t < te) { const u = ease((t - td) / (te - td)); const c = V3((k3.B.x + top.x) / 2 + 1, 12.5, (k3.B.z + top.z) / 2 + 2); const B = k3.B.clone().multiplyScalar((1 - u) * (1 - u)).add(c.clone().multiplyScalar(2 * u * (1 - u))).add(top.clone().multiplyScalar(u * u)); return { B, q: Q_FLAT_Z.clone() }; }
    if (t < tf) return mix(k4, k5, ease((t - te) / (tf - te)));
    return mix(k5, rest, ease((t - tf) / (tg - tf)));
  }
  if (right && t > tThank - 0.6) {
    const pick = { B: V3(fx + CAKE_X + 0.4, CAKE_TOP + 0.14, 0.2), q: Q_FLAT_MX }, over = { B: V3(HX, 4.9, HZ0 - 0.1), q: Q_FLAT_MX }, away = { B: V3(HX + 4.5, 5.3, HZ0 - 0.1), q: Q_FLAT_MX };
    const ta = tThank - 0.6, tb = tThank + 0.5, tc = tDrops - 0.05, td = tDrops + 0.35, te = tSlice1 + 1.6;
    if (t < tb) return mix(rest, pick, ease((t - ta) / (tb - ta)));
    if (t < tc) { const u = ease((t - tb) / (tc - tb)); const c = V3((pick.B.x + over.B.x) / 2, 11, (pick.B.z + over.B.z) / 2); const B = pick.B.clone().multiplyScalar((1 - u) * (1 - u)).add(c.multiplyScalar(2 * u * (1 - u))).add(over.B.clone().multiplyScalar(u * u)); return { B, q: Q_FLAT_MX.clone() }; }
    if (t < td) return mix(over, away, ease((t - tc) / (td - tc)));
    return mix(away, rest, ease((t - td) / (te - td)));
  }
  return rest;
}
// drummers formation: centre + yaw (yaw PI/2 = marching +x), marching flag, playing flag
function drumState(t, fx) {
  const right = isRight(t);
  if (!right || t < tFloatR - 0.2) return { C: V3(fx - 14, 0, 0), yaw: PI / 2, march: t < REW + 0.001 ? (t < tStops + 0.4) : (!right && t > tWaving - 0.2) };
  const A = V3(FX_STOP - 14, 0, 0), B = V3(HX, 0, 3.0);
  const ta = tFloatR - 0.2, tb = tStopD + 0.05;
  if (t < tb) { const u = clamp((t - ta) / (tb - ta)); const e = sm01(u); const C = A.clone().lerp(B, e); return { C, yaw: lerp(PI / 2, 0, sm01((t - (tb - 1.0)) / 1.0)), march: true }; }
  if (t < tRoad - 0.1) return { C: B.clone(), yaw: 0, march: false, play: t > tStopD - 0.1 };
  const u = clamp((t - tRoad + 0.1) / 4.0); return { C: B.clone().add(V3(22 * u * u, 0, -2.0 * sm01(u * 3))), yaw: lerp(0, PI / 2, sm01(u * 4)), march: true, play: true };
}

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(HX, 0, HZ0), FXN = FX_STOP;
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const FC = (off, look, fov = 40) => t => [V3(FXN + off[0], off[1], off[2]), V3(FXN + look[0], look[1], look[2]), fov];
const MARSHAL_SHOT = [Ac([-1.6, 2.2, 12.0], [-2.5, 1.5, 7.6], 38), Ac([-1.7, 2.15, 11.6], [-2.5, 1.5, 7.6], 37)];
const RAMP_SHOT = [Ac([-0.2, 2.5, 17.8], [2.4, 1.4, 4.0], 42), Ac([-0.1, 2.5, 17.2], [2.4, 1.4, 4.0], 42)];
const BEHIND = [Ac([2.6, 4.3, 22.5], [-0.4, 2.6, 0], 46), Ac([2.6, 4.3, 21.8], [-0.4, 2.6, 0], 46)];
const camKeys = [
  // hook
  [0.0, Ac([0.6, 7.6, 25], [0.6, 1.6, -4], 44)],
  [tWhile - 0.1, Ac([0.8, 6.8, 22.5], [0.6, 1.8, -4], 44)],
  ...cut(tWhile - 0.05, Ac([7.6, 2.5, 4.4], [-30, 3.6, -1.0], 40)),
  [tBiggest - 0.1, Ac([7.4, 2.6, 4.2], [-30, 3.8, -1.0], 40)],
  ...cut(tBiggest - 0.05, Ac([3.2, 4.6, 21.5], [-1.5, 2.6, 0], 46)),
  [tGiant - 0.2, Ac([3.0, 4.6, 20.8], [-1.8, 2.8, 0], 46)],
  ...cut(tGiant - 0.15, Ac([3.6, 4.6, 13.8], [-3.6, 4.8, 0], 42)),
  [tIts - 0.15, Ac([3.0, 4.8, 12.6], [-3.6, 4.9, 0], 42)],
  ...cut(tIts - 0.1, RAMP_SHOT[0]),
  [tAndM - 0.1, RAMP_SHOT[1]],
  ...cut(tAndM - 0.05, MARSHAL_SHOT[0]),
  [tWhat - 0.15, MARSHAL_SHOT[1]],
  ...cut(tWhat - 0.1, BEHIND[0]),
  [S('hook2').end + 0.5, BEHIND[1]],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([5.2, 1.9, 4.4], [1.9, 1.0, 11.5], 40)),
  [tRev - 0.1, Ac([5.0, 1.9, 4.6], [1.9, 1.0, 11.8], 40)],
  ...cut(tRev - 0.05, Ac([9.6, 6.6, 11.6], [1.9, 0.8, 13.6], 42)),
  [tBad - 0.1, Ac([9.6, 6.6, 12.2], [1.9, 0.8, 14.2], 42)],
  ...cut(tBad - 0.05, Ac([1.9, 3.3, 4.8], [1.9, 1.7, 24], 44)),
  [tAnd2 - 0.1, Ac([1.9, 3.4, 5.4], [1.9, 1.7, 24], 44)],
  ...cut(tAnd2 - 0.05, Ac([8.6, 6.8, 27], [1.4, 1.2, 12], 44)),
  [t3 - 0.1, Ac([8.4, 7.2, 26], [1.2, 2.4, 11], 44)],
  ...cut(t3 - 0.05, Ac([2.4, 9.5, 33], [-1.5, 5.5, 4], 44)),
  [tNow - 0.15, Ac([2.2, 9.6, 32], [-2.5, 6.0, 2], 44)],
  ...cut(tNow - 0.1, Ac([2.2, 9.7, 8.8], [-4.0, 7.9, 0], 40)),
  [tWaving - 0.1, Ac([1.6, 9.6, 7.6], [-4.0, 7.9, 0], 40)],
  ...cut(tWaving - 0.05, FC([6.5, 4.4, 12.8], [CAKE_X, 7.6, 0], 44)),
  [tFor - 0.1, FC([7.0, 4.3, 12.8], [CAKE_X, 7.6, 0], 44)],
  ...cut(tFor - 0.05, Ac([-32, 11, 3.0], [8, 6.0, 0], 26)),
  [tRew0, Ac([-31, 11, 3.0], [12, 6.0, 0], 26)],
  // right
  ...cut(tRew1, BEHIND[0]),
  [tStay - 0.15, BEHIND[1]],
  ...cut(tStay - 0.1, Ac([5.6, 3.3, 5.4], [1.9, 1.0, 11.5], 40)),
  [S('right2').end + 0.3, Ac([5.3, 3.2, 5.8], [1.9, 1.0, 11.5], 40)],
  ...cut(S('right3').start - 0.1, MARSHAL_SHOT[0]),
  [tRampR - 0.2, MARSHAL_SHOT[1]],
  ...cut(tRampR - 0.15, RAMP_SHOT[0]),
  [tFloatR - 0.35, RAMP_SHOT[1]],
  ...cut(tFloatR - 0.3, Ac([-2.6, 4.6, 23], [2.0, 2.4, 0], 44)),
  [t4 - 0.1, Ac([-2.4, 4.6, 22], [2.4, 2.4, 0], 44)],
  ...cut(t4 - 0.05, Ac([-0.6, 2.0, 5.0], [1.9, 0.95, 11.5], 40)),
  [tSo - 0.1, Ac([-0.4, 1.9, 5.4], [1.9, 0.95, 11.5], 40)],
  ...cut(tSo - 0.05, Ac([3.7, 2.9, 17.0], [1.9, 1.4, 2.0], 42)),
  [tPlay - 0.2, Ac([3.6, 2.8, 16.4], [1.9, 1.4, 2.0], 42)],
  ...cut(tPlay - 0.15, Ac([4.9, 2.1, 8.8], [1.5, 1.5, 2.0], 40)),
  [S('right4').start + (tWhole - S('right4').start) - 0.2, Ac([4.7, 2.1, 8.6], [1.5, 1.5, 2.0], 40)],
  ...cut(tWhole - 0.15, Ac([1.9, 13, 31], [1.9, 0.5, 2], 44)),
  [t5 - 0.1, Ac([1.9, 13.5, 30], [1.9, 0.5, 2], 44)],
  ...cut(t5 - 0.05, Ac([-6, 9, 26], [9, 4.0, 5], 46)),
  [tSlice1 + 0.4, Ac([-5.5, 9, 25], [8, 3.6, 5.5], 46)],
  ...cut(tGiant5 - 0.15, Ac([-3.8, 4.3, 18.0], [1.9, 2.4, 11.4], 40)),
  [tWith5 - 0.15, Ac([-3.4, 4.3, 17.4], [1.9, 2.5, 11.4], 40)],
  ...cut(tWith5 - 0.1, Ac([-1.7, 4.6, 16.2], [1.9, 3.0, 11.0], 38)),
  [t6 - 0.1, Ac([-1.5, 4.6, 15.7], [1.9, 3.0, 11.0], 38)],
  ...cut(t6 - 0.05, Ac([2.6, 4.0, 22], [1.0, 1.6, 0], 46)),
  [tDrive - 0.15, Ac([2.6, 4.0, 21.4], [1.0, 1.6, 0], 46)],
  ...cut(tDrive - 0.1, HC([0.5, 3.7, 10.5], [0, 1.9, -8], 42)),
  [tCake6 - 0.2, HC([0.5, 3.6, 10.0], [0, 1.9, -8], 42)],
  ...cut(tCake6 - 0.15, HC([-3.6, 3.6, -9.0], [0, 2.3, 0], 40)),
  [tExam, HC([-3.4, 3.6, -8.6], [0, 2.3, 0], 40)],
  [TOTAL, HC([-3.0, 3.9, -10.0], [0, 2.3, 0], 40)],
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
const setPose = (p, legsSwing, armsFn) => {};
function walkLegs(P, ph, amp) { P.legs.forEach((l, s) => l.rotation.x = amp * Math.sin(ph + s * PI)); }
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- float ----
  const fx = FXf(t); FXN = fx; FL.position.set(fx, 0, 0);
  RAMP.rotation.x = rampA(t);
  BF.position.set(bfX(t), 0, 0); BF.visible = t < 12;
  scene.updateMatrixWorld();
  // ---- blade + handle ----
  const bp = bladePose(t, fx); BLADE.position.copy(bp.B); BLADE.quaternion.copy(bp.q); BLADE.updateMatrixWorld();
  { const P0 = V3(fx + P0L.x, P0L.y, P0L.z); const back_ = BLADE.localToWorld(V3(0, 0.06, -BL / 2 - 0.8)); const d = back_.clone().sub(P0); const L_ = d.length(); const dn = d.clone().normalize();
    const L1 = Math.min(L_, 3.2); HANDLE.position.copy(P0).addScaledVector(dn, L1 / 2); HANDLE.scale.set(1, L1, 1); HANDLE.quaternion.setFromUnitVectors(V3(0, 1, 0), dn);
    HANDLE2.visible = L_ > 3.2; HANDLE2.position.copy(P0).addScaledVector(dn, 3.2 + (L_ - 3.2) / 2 - 0.1); HANDLE2.scale.set(1, Math.max(0.01, L_ - 3.0), 1); HANDLE2.quaternion.copy(HANDLE.quaternion); }
  // ---- hero ----
  let onCake = false, onBlade = false; let hz = HZ0;
  if (t < REW + 0.001) hz = HZ0;
  else if (!right) { hz = hzW(t); if (t > tScoops - 0.02 && t < tTop - 0.05) onBlade = true; if (t >= tTop - 0.05) onCake = true; }
  else { hz = HZ0; if (t > tDrive - 0.4) hz = hzR6(t); }
  hero.userData.bodyG.rotation.set(0, 0, 0);
  if (onBlade) { const P = BLADE.localToWorld(V3(0, 0.12, 0)); hero.position.copy(P); hero.rotation.set(0, 0, 0); hero.userData.prev = null; }
  else if (onCake) { hero.position.set(fx + CAKE_X, CAKE_TOP + 0.12, 0.1); hero.rotation.set(0, 0, 0); hero.userData.prev = null;
    if (t > tWaving - 0.2) { const w = ramp(t, tWaving - 0.2, tWaving + 0.3); hero.userData.bodyG.rotation.z = 0.1 * Math.sin((t - tWaving) * 7) * w; } }
  else { let y = 0; if (!right && t > tServer && t < tScoops) { const bz = BLADE.position.z; y = 0.12 * sm01((bz - (hz - 2.4)) / 1.2); } placeCar(hero, { x: HX, z: hz, h: 0, y }); }
  HP = hero.position.clone();
  hero.updateMatrixWorld();
  STALK.visible = !right && t > tCherry - 0.1 && t < tRew0 + 0.5; if (STALK.visible) STALK.scale.setScalar(back(clamp((t - tCherry + 0.1) / 0.4)));
  // hazards: right branch; to the beat in right4/5
  const hazOn = right && t > tHaz - 0.05 && t < tDrive + 0.5;
  let on = Math.floor(t * 2.6) % 2 === 0; if (right && t > tb0) on = (beatPh(t) % 1) < 0.5;
  blink(hero, t, hazOn, hazOn); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hazOn && on ? 3 : 0; hzM.opacity = hazOn && on ? 0.9 : 0;
  // ---- slice ----
  SLICE.visible = right && t > tThank + 0.35;
  if (SLICE.visible) { SLICE.scale.setScalar(t < tThank + 0.75 ? back(clamp((t - tThank - 0.35) / 0.4)) : 1);
    const roof = hero.localToWorld(V3(0, 1.5, 0.05));
    if (t < tDrops - 0.05) { const P = BLADE.localToWorld(V3(0, 0.12, 0.0)); SLICE.position.copy(P); SLICE.quaternion.copy(BLADE.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), PI)); SLICE.position.add(V3(0, 0, 0)); }
    else { const over = V3(HX, 4.9 + 0.12, HZ0 - 0.1); const u = clamp((t - tDrops + 0.05) / (tSlice1 - tDrops + 0.05)); const P = over.clone().lerp(roof, u * u); SLICE.position.copy(P);
      const qa = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), PI / 2), qb = hero.quaternion.clone(); SLICE.quaternion.copy(qa.slerp(qb, sm01(u * 1.3)));
      if (t > tSlice1) { SLICE.position.copy(roof); SLICE.quaternion.copy(hero.quaternion); const sq = Math.max(0, 1 - (t - tSlice1) / 0.35); SLICE.scale.set(1 + 0.15 * sq * Math.sin((t - tSlice1) * 30), 1 - 0.18 * sq, 1 + 0.15 * sq); } } }
  const lit = right && t > tCandle - 0.05; FLAME.visible = FLAME_GLOW.visible = lit; if (lit) { const f = 1 + 0.12 * Math.sin(t * 23) + 0.08 * Math.sin(t * 37); FLAME.scale.set(1, 2.0 * f, 1); FLAME_GLOW.scale.setScalar(0.9 * f * back(clamp((t - tCandle + 0.05) / 0.3))); }
  // ---- marshal ----
  { const P = MAR; let pos = MAR_POS.clone(), yaw = MAR_YAW;
    if (right && t > tRoad - 0.2) { const u = sm01((t - tRoad + 0.2) / 0.9); pos.lerp(V3(-4.4, 0, 6.6), u); yaw = lerp(MAR_YAW, 0.9, u); walkLegs(P, t * 9, 0.5 * win(t, tRoad - 0.2, tRoad + 0.7, 0.2)); } else walkLegs(P, 0, 0);
    P.g.position.copy(pos); P.g.rotation.y = yaw;
    const waveOn = t > tWaves - 0.25 && (!right ? t < tBad : t < S('right3').start - 0.1);
    const cheer = !right && t > tCheer - 0.1 && t < tRew0 + 0.5;
    const shrug = right && t > tShrugs - 0.35 && t < tRampR + 0.4, sh = shrug ? win(t, tShrugs - 0.35, tRampR + 0.4, 0.25) : 0;
    const through = right && t > tRoad - 0.2;
    let aL = [0, 0.12], aR = [0, -0.12]; // [rotation.x, rotation.z]
    if (waveOn) { aR = [-0.6, -(2.0 + 0.45 * Math.sin((t - tWaves) * 9))]; aL = [0, 0.15]; P.head.rotation.set(0, 0, 0); }
    else if (cheer) { aR = [0, -(2.7 + 0.2 * Math.sin(t * 10))]; aL = [0, 2.7 + 0.2 * Math.sin(t * 10 + 1)]; P.head.rotation.set(-0.15, 0, 0); }
    else if (shrug) { aR = [-0.25 * sh, -1.15 * sh]; aL = [-0.25 * sh, 1.15 * sh]; P.head.rotation.set(0, 0, 0.3 * sh); }
    else if (through) { aR = [-0.4, -(1.4 + 0.5 * Math.sin((t - tRoad) * 6))]; P.head.rotation.set(0, 0.3, 0); }
    else P.head.rotation.set(0, 0, 0);
    P.arms[0].rotation.set(aL[0], 0, aL[1]); P.arms[1].rotation.set(aR[0], 0, aR[1]);
    P.mouth.scale.set(1.2, (waveOn || cheer || through) ? 0.9 : 0.35, 0.4); }
  // ---- drummers ----
  { const ds = drumState(t, fx); _q.setFromEuler(_e.set(0, ds.yaw, 0));
    DRUM.forEach((D, i) => { const col = (i % 3) - 1, row = Math.floor(i / 3); const lp = V3(col * 2.3, 0, -row * 2.3).applyQuaternion(_q); D.g.position.copy(ds.C).add(lp); D.g.rotation.y = ds.yaw;
      const bph = beatPh(t); walkLegs(D, ds.march ? PI * bph * 1 + i : 0, ds.march ? 0.55 : 0); if (ds.march) D.g.position.y = 0.05 * Math.abs(Math.sin(PI * bph)); else D.g.position.y = 0;
      const playing = ds.play || (t < REW + 0.001 && t > tbH) || (!right && t > tWaving - 0.3);
      D.arms.forEach((a, s) => { const hit = playing ? Math.max(0, Math.sin(PI * (bph * 2 + s))) : 0; a.rotation.set(-0.95 - 0.5 * hit, 0, (s ? -1 : 1) * 0.25); });
      D.head.rotation.set(ds.play && !ds.march ? -0.08 * Math.abs(Math.sin(PI * bph)) : 0, 0, 0); }); }
  // ---- crowd ----
  let mood = { wave: 0.35, jump: 0, beat: false };
  if (!right && t > tCheer - 0.15 && t < tRew0 + 0.5) mood = { wave: 1, jump: t < t3 ? 1 : 0.4, beat: false, both: t < t3 };
  if (right && t > tWhole - 0.2 && t < tDrive) mood = { wave: 1, jump: 1, beat: true, both: true };
  else if (right && t >= tDrive) mood = { wave: 0.8, jump: 0, beat: false };
  crowdUpdate(t, mood);
  confettiUpdate(t, 0, 4);
  // puffs: stalk pop, slice landing, candle
  { const d = t - tCherry + 0.1; if (!right && d > 0 && d < 0.7) for (let k = 0; k < 12; k++) { const ph = clamp(d * 1.8); const dir = V3(hash(k + 3) - 0.5, hash(k + 5) * 0.7, hash(k + 7) - 0.5).normalize(); puff(hero.localToWorld(V3(0, 2.3, 0.1)).addScaledVector(dir, 0.5 + ph * 1.4), 0.4 + ph * 0.6, 0.8 * (1 - ph), k % 2 ? '#ff6b8a' : '#ffffff'); } }
  { const d = t - tSlice1; if (right && d > 0 && d < 0.8) for (let k = 0; k < 14; k++) { const ph = clamp(d * 1.6); const dir = V3(hash(k + 13) - 0.5, hash(k + 15) * 0.4, hash(k + 17) - 0.5).normalize(); puff(hero.localToWorld(V3(0, 1.8, 0)).addScaledVector(dir, 1.0 + ph * 1.6), 0.5 + ph * 0.7, 0.75 * (1 - ph), k % 2 ? '#fff6ea' : '#ffd1e0'); } }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  scene.background.copy(BG);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t > tStops - 0.05 && t < tStops + 0.35 && t < REW) ? 0.04 : (right && Math.abs(t - tSlice1 - 0.1) < 0.25) ? 0.05 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 2.0, 0))), mar: project(MAR.head.localToWorld(V3(0, 0.45, 0))), drum: project(DRUM[1].head.localToWorld(V3(0, 0.9, 0))), cake: project(V3(fx + CAKE_X, CAKE_TOP + 2.5, 0)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 520, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function notes(p, t, a, b) { if (!p || !p.ok || t < a || t > b) return; const f = win(t, a, b, 0.2);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i / 4) % 1; ctx.save(); ctx.globalAlpha = f * Math.sin(PI * ph); ctx.translate(clamp(p.x, 200, W - 200) + 110 + Math.sin(ph * 6 + i) * 40 + (i % 2 ? -240 : 0), Math.max(p.y, 700) - 40 - ph * 240); ctx.rotate(Math.sin(ph * 5) * 0.3);
    ctx.font = '900 88px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(i % 2 ? '♫' : '♪', 0, 0); ctx.fillStyle = YEL; ctx.fillText(i % 2 ? '♫' : '♪', 0, 0); ctx.restore(); } }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('CARNIVAL IN TOWN', '#8e24aa', tCarn - 0.1, tWhile - 0.2, 54); P_('THE PARADE GOES BY', '#e65100', tWhile - 0.1, S('hook1').end + 0.3, 50); }
  if (!right) {
    P_('THE BIGGEST FLOAT STOPS', '#c2185b', tBiggest - 0.1, tGiant - 0.2, 48);
    P_('A GIANT CAKE', '#c2185b', tGiant - 0.1, tIts - 0.15, 60);
    P_('THE RAMP COMES DOWN', '#e65100', tRamp - 0.15, tAndM - 0.1, 50, iconWarn);
    bubble('ALL ABOARD!', screen.mar, tWaves - 0.15, tWhat - 0.15, 52);
    P_('NO WAY!', RED, tNo - 0.1, tHonk - 0.1, 64);
    floatText('HONK!', W / 2 - 150, 760, t, tHonk - 0.05, tHonk + 0.8, 120, YEL, -0.1);
    floatText('HONK!', W / 2 + 160, 880, t, tHonk + 0.15, tHonk + 0.9, 100, YEL, 0.08);
    P_('REVERSE!', RED, tRev - 0.1, tBad - 0.15, 62);
    P_('THEY THINK IT\'S THE SHOW', RED, tCrowd - 0.1, tCheer - 0.1, 48);
    floatText('HOORAY!', W / 2, 760, t, tCheer - 0.05, tAnd2 - 0.05, 120, YEL, -0.06);
    P_('THE GIANT CAKE SERVER', RED, tServer - 0.3, tScoops - 0.05, 48);
    P_('SCOOPED UP!', RED, tScoops - 0.05, t3 - 0.1, 60);
    P_('ALL THE WAY TO THE TOP', RED, t3 - 0.05, tNow - 0.15, 50);
    P_('YOU\'RE THE CHERRY ON THE CAKE', RED, tCherry - 0.15, tWaving - 0.1, 42);
    P_('WAVING TO THE CROWD', RED, tWaving - 0.05, tFor - 0.1, 50);
    P_('FOR 12 KILOMETRES', RED, tFor - 0.05, tRew0 - 0.05, 54);
  } else {
    P_('STAY WHERE YOU ARE', GREEN, tStay - 0.1, tHand - 0.15, 54, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tHaz - 0.15, 58, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, S('right2').end + 0.3, 56, iconCheck);
    bubble('SUIT YOURSELF!', screen.mar, tShrugs - 0.2, tRampR - 0.2, 50);
    P_('THE RAMP GOES UP', GREEN, tRampR - 0.1, tFloatR - 0.3, 52, iconCheck);
    P_('THE FLOAT ROLLS ON', GREEN, tFloatR - 0.25, t4 - 0.1, 52, iconCheck);
    P_('BLINKING TO THE BEAT', GREEN, tBlink - 0.15, tSo - 0.1, 52);
    P_('A DRUM SHOW, JUST FOR YOU', GREEN, tDrummers - 0.1, tWhole - 0.15, 46, iconHeart);
    notes(screen.drum, t, tPlay - 0.15, tWhole - 0.15);
    P_('THE WHOLE CROWD DANCES', GREEN, tWhole - 0.1, t5 - 0.1, 48);
    P_('A THANK-YOU', GREEN, tThank - 0.15, tDrops - 0.1, 56, iconHeart);
    floatText('PLOP!', W / 2, 760, t, tSlice1 - 0.05, tSlice1 + 0.8, 120, YEL, -0.06);
    P_('A GIANT SLICE', GREEN, tGiant5 - 0.15, tWith5 - 0.15, 58, iconHeart);
    P_('WITH A CANDLE', GREEN, tWith5 - 0.1, t6 - 0.1, 56);
    P_('THE ROAD IS OPEN', GREEN, tRoad - 0.15, tDrive - 0.15, 54, iconCheck);
    P_('CAKE ON YOUR ROOF', GREEN, tCake6 - 0.2, tExam - 0.2, 54, iconHeart);
  }
}
window.dbg = { hero, FL };
start(update, hud);
