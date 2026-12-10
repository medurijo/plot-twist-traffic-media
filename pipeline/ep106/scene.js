// Episode 106 (Q101): Friday evening, the fair is in town. You park in the last free space, right next to a big lorry.
// Then the lorry unfolds: platforms, horses, lights - it's a merry-go-round, and your car is on it.
// wrong: get off, full throttle -> the operator thinks you're the new act: TURBO. The roof goes up, chains come down,
//        you swing out high over the fair (chair-swing ride) -> chains let go, you fly over the fair onto the top shelf
//        of the shooting gallery: FIRST PRIZE. A little boy wins you with three shots (and hugs your bumper).
// right: engine off, handbrake, window down, enjoy the ride -> a golden pole clicks onto your roof, your car bobs up and
//        down like the horses, the little girl next to you waves -> honk along with the organ -> the operator loves it,
//        the ride stops right at the exit, the ramp folds down -> a giant candyfloss for your aerial.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, YEL, GREEN, RED, pill, iconCheck, iconWarn, iconHeart, floatText, start, rr, aoPass,
  _s, _c
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const CLEAN = new URLSearchParams(location.search).has('clean');
function mono(keys) {
  const n = keys.length, ts = keys.map(k => k[0]), vs = keys.map(k => k[1]), d = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  const m = [d[0]]; for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1]; let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };

// ---------------- timing ----------------
const tFriday = WT('hook1', 'Friday'), tPark = WT('hook1', 'park'), tLast = WT('hook1', 'last'), tSpace = WT('hook1', 'space'), tLorry = WT('hook1', 'lorry');
const tThen = WT('hook2', 'Then'), tUnfold = WT('hook2', 'unfold'), tPlat = WT('hook2', 'Platforms'), tHorses = WT('hook2', 'Horses'), tLights = WT('hook2', 'Lights'), tIts = WT('hook2', "It's"), tMerry = WT('hook2', 'merry'), tAnd = WT('hook2', 'And'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tOperator = WT('wrong2', 'operator'), tNew = WT('wrong2', 'new'), tTurbo = WT('wrong2', 'Turbo'), tRoof = WT('wrong2', 'roof'), tChains = WT('wrong2', 'chains'), tDownW = WT('wrong2', 'down'), tSwing = WT('wrong2', 'swing'), tHigh = WT('wrong2', 'high');
const tLet = WT('wrong3', 'let'), tGo = WT('wrong3', 'go'), tFly = WT('wrong3', 'fly'), tOnto = WT('wrong3', 'onto'), tTop = WT('wrong3', 'top'), tShelf = WT('wrong3', 'shelf'), tFirst = WT('wrong3', 'First'), tBoy = WT('wrong3', 'boy'), tWins = WT('wrong3', 'wins'), tThree = WT('wrong3', 'three'), tShots = WT('wrong3', 'shots');
const tExamF = WT('wrong4', 'Exam');
const tEngine = WT('right2', 'Engine'), tHand = WT('right2', 'Handbrake'), tWindow = WT('right2', 'Window'), tEnjoy = WT('right2', 'Enjoy');
const tBobs = WT('right3', 'bobs'), tHorses3 = WT('right3', 'horses'), tGirl = WT('right3', 'little'), tWaves = WT('right3', 'waves');
const tHonkW = WT('right4', 'honk'), tOrgan = WT('right4', 'organ');
const tLoves = WT('right5', 'loves'), tRide5 = WT('right5', 'ride'), tExit = WT('right5', 'exit'), tRamp = WT('right5', 'ramp'), tFolds = WT('right5', 'folds');
const tBest = WT('right6', 'best'), tGiant = WT('right6', 'giant'), tCandy = WT('right6', 'candyfloss'), tAerial = WT('right6', 'aerial');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;
const tHonk1 = tOrgan + 0.55, tHonk2 = tOrgan + 1.25;
const tShot1 = tThree + 0.25, tShot2 = tShots + 0.15, tShot3 = tShots + 0.45;
const tHug = S('wrong3').end + 0.35;

// ---------------- world ----------------
const BG = new THREE.Color('#8476c4');
scene.background = BG.clone(); scene.fog = new THREE.Fog(new THREE.Color('#7a6eb0'), 90, 420);
hemi.color.set('#c9c2ff'); hemi.groundColor.set('#5a4a52');
sun.intensity *= 0.8;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const cobT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#7d7470'; c.fillRect(0, 0, w, h); const R = rng(5); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = 120 + R() * 40 | 0; c.fillStyle = `rgb(${v},${v - 8},${v - 14})`; c.beginPath(); c.roundRect(x * 16 + (y % 2) * 8 + 1, y * 16 + 1, 14, 14, 4); c.fill(); } }, true);
plane(-1500, 1500, -1500, 1500, L('#5e6e48'), -0.03, 40);
plane(-90, 90, -90, 90, L('#ffffff', { map: cobT }), -0.01, 45);
// parking bays (painted lines) on the +z side
const mk = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (const x of [-12.5, -7.5, -2.5, 2.5, 7.5, 12.5]) plane(x - 0.06, x + 0.06, 10.6, 15.4, mk, 0.02, 2);
// soft light pool under the carousel / around the fair (vertex-colour disc)
const BOX = new THREE.BoxGeometry(1, 1, 1);
const bx = (x0, x1, y0, y1, z0, z1, m, p = scene, cast = true) => { const b = new THREE.Mesh(BOX, m); b.scale.set(x1 - x0, y1 - y0, z1 - z0); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.castShadow = cast; b.receiveShadow = true; p.add(b); return b; };
const txtTex = (w, h, bg, fg, txt, font, border) => canvasTex(w, h, (c, W_, H_) => { c.fillStyle = bg; c.fillRect(0, 0, W_, H_); if (border) { c.strokeStyle = border; c.lineWidth = 10; c.strokeRect(8, 8, W_ - 16, H_ - 16); } c.fillStyle = fg; c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, W_ / 2, H_ / 2 + 4, W_ - 40); });
const bulbM = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false });
const bulbGeo = new THREE.SphereGeometry(0.09, 8, 6);
const STATIC_BULBS = [];   // world positions
const bulbCols = ['#fff2b0', '#ffd36b', '#ff9f6b', '#fff2b0'];

// ---------------- houses around the square (lit windows) ----------------
{ const wallCols = ['#d9b38c', '#c7d3e0', '#e0c0c8', '#cfd9b8', '#e8d6a8', '#bfb2d6'];
  const roofM = [STD('#6b3a2e', { roughness: 0.85 }), STD('#4a3f45', { roughness: 0.85 }), STD('#7a4a33', { roughness: 0.85 })];
  const wtex = wallCols.map((col, i) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.fillStyle = '#f5f0e6'; c.fillRect(22 + x * 80, 28 + y * 80, 52, 58); c.fillStyle = hash(i * 31 + x + y * 7) > 0.45 ? '#ffd27a' : '#2b3550'; c.fillRect(27 + x * 80, 33 + y * 80, 42, 48); } }));
  const wm = wtex.map(t => STD('#fff', { map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.18, roughness: 0.9 }));
  const roofGeo = (() => { const s = new THREE.Shape(); s.moveTo(-0.53, 0); s.lineTo(0, 0.45); s.lineTo(0.53, 0); s.lineTo(-0.53, 0); const g = new THREE.ExtrudeGeometry(s, { depth: 1.05, bevelEnabled: false }); g.translate(0, 0, -0.525); return g; })();
  let i = 0;
  for (let a = 0; a < 2 * PI; a += 0.115) { const r = 78 + hash(i * 3) * 10; const w = 8 + hash(i) * 3, hg = 9 + Math.floor(hash(i + 9) * 3) * 3;
    const g = new THREE.Group(); g.position.set(r * Math.cos(a), 0, r * Math.sin(a)); g.rotation.y = -a - PI / 2; scene.add(g);
    const wl = new THREE.Mesh(BOX, wm[i % wm.length]); wl.scale.set(w, hg, 9); wl.position.y = hg / 2; g.add(wl);
    const rf = new THREE.Mesh(roofGeo, roofM[i % 3]); rf.scale.set(w, w, 9); rf.position.y = hg; g.add(rf); i++; }
  // church tower
  const tw = new THREE.Mesh(BOX, STD('#d8ccb4')); tw.scale.set(7, 30, 7); tw.position.set(30, 15, -95); scene.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(5.4, 14, 4), STD('#3f5a52')); sp.position.set(30, 37, -95); sp.rotation.y = PI / 4; scene.add(sp);
  const ck = new THREE.Mesh(new THREE.CircleGeometry(1.8, 24), new THREE.MeshBasicMaterial({ color: '#fff3c8', toneMapped: false })); ck.position.set(30, 24, -91.4); scene.add(ck); }

// ---------------- ferris wheel (background) ----------------
const FW = new THREE.Group(); FW.position.set(-34, 18, -52); scene.add(FW);
const FWR = new THREE.Group(); FW.add(FWR);
{ const steel = STD('#e9e4f2', { metalness: 0.5, roughness: 0.4 });
  for (const zz of [-1.2, 1.2]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(15, 0.22, 8, 80), steel); rim.position.z = zz; FWR.add(rim);
    for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 15, 6), steel); sp.position.set(Math.cos(a) * 7.5, Math.sin(a) * 7.5, zz); sp.rotation.z = a - PI / 2; FWR.add(sp); } }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.0, 3, 16), steel); hub.rotation.x = PI / 2; FW.add(hub);
  for (const s of [-1, 1]) for (const zz of [-2.2, 2.2]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 20, 8), steel); lg.position.set(s * 5, -9, zz); lg.rotation.z = s * 0.27; FW.add(lg); }
  const bi = new THREE.InstancedMesh(new THREE.SphereGeometry(0.28, 8, 6), bulbM, 96); bi.frustumCulled = false; const m = new THREE.Matrix4();
  for (let k = 0; k < 96; k++) { const a = k / 64 * 2 * PI; const rr_ = k < 64 ? 15 : 7.5; const aa = k < 64 ? a : (k - 64) / 32 * 2 * PI; m.makeTranslation(Math.cos(aa) * rr_, Math.sin(aa) * rr_, 1.5); bi.setMatrixAt(k, m); bi.setColorAt(k, _c.set(['#ff5fa2', '#ffe066', '#6be3ff', '#ffffff'][k % 4])); }
  bi.userData.noAO = true; FWR.add(bi);
  FW.userData.gond = [];
  const gc = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'];
  for (let k = 0; k < 16; k++) { const g = new THREE.Group(); FW.add(g); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 0.9, 1.4, 10), STD(gc[k % 6])); b.position.y = -1.3; g.add(b); const r = new THREE.Mesh(new THREE.ConeGeometry(1.25, 0.6, 10), STD('#fafafa')); r.position.y = -0.3; g.add(r); FW.userData.gond.push(g); }
  FW.traverse(o => { if (o.isMesh) o.castShadow = false; }); }

// ---------------- fair stalls around the square ----------------
const stallBulbPos = [];
function stall(x, z, ry, col, label, w = 5) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wood = STD(col, { roughness: 0.7 }), white = STD('#fbf6ec', { roughness: 0.8 });
  bx(-w / 2, w / 2, 0, 1.1, -0.3, 0.3, wood, g); bx(-w / 2, w / 2, 0, 3.0, -2.4, -2.2, white, g);
  for (const s of [-1, 1]) { bx(s * w / 2 - 0.1, s * w / 2 + 0.1, 0, 3.1, -2.4, 0.3, wood, g); }
  const stT = canvasTex(256, 64, (c, W_, H_) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : col; c.fillRect(k * 32, 0, 32, H_); } });
  const roof = new THREE.Mesh(BOX, STD('#fff', { map: stT })); roof.scale.set(w + 0.6, 0.12, 3.2); roof.position.set(0, 3.25, -0.9); roof.rotation.x = 0.18; roof.castShadow = true; g.add(roof);
  const sT = txtTex(512, 128, '#2a1b3d', '#ffd54f', label, '900 78px Inter', '#ffd54f');
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.8, w * 0.2), new THREE.MeshStandardMaterial({ map: sT, emissive: '#ffffff', emissiveMap: sT, emissiveIntensity: 0.6 })); sg.position.set(0, 3.75, 0.5); g.add(sg);
  // goods on the back wall
  for (let k = 0; k < 5; k++) { const o = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), STD(['#ff4f8b', '#ffd23f', '#3ec1f3', '#7ed957', '#b388ff'][(k + label.length) % 5])); o.position.set(-w / 2 + 0.7 + k * (w - 1.4) / 4, 1.9, -2.0); g.add(o); }
  g.updateMatrixWorld(true);
  for (let k = 0; k <= 8; k++) stallBulbPos.push(g.localToWorld(V3(-w / 2 + k * w / 8, 3.05 + 0.07 * Math.sin(k), 0.55)));
  const pl = new THREE.PointLight('#ffcf8a', 9, 9, 1.4); pl.position.copy(g.localToWorld(V3(0, 2.6, 0.6))); scene.add(pl);
  return g;
}
{ const list = [[-24, -18, 0.9, '#e53935', 'CANDYFLOSS'], [-8, -27, 0.25, '#1e88e5', 'HOOK-A-DUCK'], [9, -28, -0.3, '#43a047', 'CHURROS'], [25, -17, -0.95, '#8e24aa', 'LUCKY DIP'],
    [-29, 0, PI / 2, '#fb8c00', 'TOFFEE APPLES'], [30, 2, -PI / 2, '#e91e63', 'HOOPLA'], [-27, 16, 2.2, '#00897b', 'HOT DOGS']];
  for (const s of list) stall(s[0], s[1], s[2], s[3], s[4]); }
{ const bi = new THREE.InstancedMesh(bulbGeo, bulbM, stallBulbPos.length); const m = new THREE.Matrix4();
  stallBulbPos.forEach((p, k) => { m.makeTranslation(p.x, p.y, p.z); bi.setMatrixAt(k, m); bi.setColorAt(k, _c.set(bulbCols[k % 4])); }); bi.userData.noAO = true; scene.add(bi); }
// a few lamp posts with garlands
{ const postM = STD('#2b2b33', { metalness: 0.5, roughness: 0.5 }); const pts = [];
  const posts = [[-15, -14], [15, -14], [-21, 1], [21, 1]];
  for (const [x, z] of posts) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 6, 8), postM); p.position.set(x, 3, z); p.castShadow = true; scene.add(p);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff0c8', toneMapped: false })); lamp.position.set(x, 6.1, z); scene.add(lamp);
    const pl = new THREE.PointLight('#ffd9a0', 14, 18, 1.2); pl.position.set(x, 5.8, z); scene.add(pl); }
  const pairs = [[0, 1], [0, 2], [1, 3]];
  for (const [a, b] of pairs) { const A = V3(posts[a][0], 5.8, posts[a][1]), B = V3(posts[b][0], 5.8, posts[b][1]); for (let k = 1; k < 22; k++) { const u = k / 22; const p = A.clone().lerp(B, u); p.y -= 1.6 * Math.sin(u * PI); pts.push(p); } }
  const bi = new THREE.InstancedMesh(bulbGeo, bulbM, pts.length); const m = new THREE.Matrix4();
  pts.forEach((p, k) => { m.makeTranslation(p.x, p.y, p.z); bi.setMatrixAt(k, m); bi.setColorAt(k, _c.set(['#ff6fa8', '#ffe066', '#7fe0ff', '#b7ff8a'][k % 4])); }); bi.userData.noAO = true; scene.add(bi); }

// ---------------- people ----------------
const skinM = STD('#f2c7a5', { roughness: 0.7 });
const stripeTex = (a, b) => canvasTex(64, 64, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? b : a; c.fillRect(0, k * 8, w, 8); } });
function makePerson(o = {}) {
  const g = new THREE.Group(); const sc = o.scale || 1; g.scale.setScalar(sc);
  const shirt = o.shirtMap ? STD('#fff', { map: o.shirtMap, roughness: 0.8 }) : STD(o.shirt || '#3f51b5', { roughness: 0.8 });
  const pants = STD(o.pants || '#37474f', { roughness: 0.85 }); const skin = o.skinM || skinM;
  const legs = new THREE.Group(); g.add(legs);
  for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * 0.11, 0.8, 0); legs.add(lg); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.8, 8), pants); c.position.y = -0.4; lg.add(c); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.09, 0.26), STD('#3e2723')); sh.position.set(0, -0.78, 0.05); lg.add(sh); g.userData['leg' + (s < 0 ? 'L' : 'R')] = lg; }
  const tor = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.64, 14), shirt); tor.position.y = 1.12; g.add(tor);
  if (o.dress) { const d = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.55, 14, 1, true), STD(o.shirt, { side: THREE.DoubleSide })); d.position.y = 0.72; g.add(d); }
  const HD = new THREE.Group(); HD.position.set(0, 1.64, 0); g.add(HD);
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.23, 20, 14), skin); HD.add(hs);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.236, 18, 10, 0, PI * 2, 0, PI * 0.45), STD(o.hair || '#5d4037', { roughness: 0.9 })); hair.rotation.x = -0.3; HD.add(hair);
  const eyes = [];
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.062, 12, 8), STD('#fff')); w.position.set(s * 0.085, 0.03, 0.19); w.scale.set(1, 1.15, 0.6); HD.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), STD('#111')); p.position.set(s * 0.085, 0.03, 0.228); HD.add(p); eyes.push([w, p]); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(o.bigNose ? 0.07 : 0.045, 10, 8), skin); nose.position.set(0, -0.03, 0.225); HD.add(nose);
  const gr = new THREE.Group(); gr.position.set(0, -0.135, 0.195); gr.rotation.x = -0.35; HD.add(gr);
  const md = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16, PI, PI), STD('#7a1f1f')); gr.add(md);
  const th = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.025), STD('#fff')); th.position.set(0, -0.015, 0.002); gr.add(th);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), skin); ear.position.set(s * 0.225, 0, 0); ear.scale.set(0.5, 1, 1); HD.add(ear); }
  if (o.moustache) for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.16, 4, 8), STD('#2b1d16')); m.rotation.z = s * (PI / 2 - 0.35); m.position.set(s * 0.09, -0.065, 0.225); HD.add(m); const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), STD('#2b1d16')); tip.position.set(s * 0.19, -0.01, 0.2); HD.add(tip); }
  if (o.cap) { const cp = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 18), STD(o.cap)); cp.position.set(0, 0.17, -0.01); cp.rotation.x = -0.12; HD.add(cp); const br = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.03, 0.2), STD(o.cap)); br.position.set(0, 0.14, 0.24); br.rotation.x = 0.15; HD.add(br); }
  if (o.pigtails) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), STD(o.hair)); p.position.set(s * 0.25, 0.02, -0.05); HD.add(p); const bow = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#ff4f8b')); bow.position.set(s * 0.22, 0.1, -0.03); HD.add(bow); }
  const arms = {};
  for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 0.29, 1.38, 0); g.add(sh);
    const ua = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.56, 8), shirt); ua.position.y = -0.28; sh.add(ua);
    const hd = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skin); hd.position.y = -0.6; sh.add(hd); arms[s < 0 ? 'L' : 'R'] = sh; sh.userData.hand = hd; }
  g.traverse(m => { if (m.isMesh) { m.castShadow = true; } });
  Object.assign(g.userData, { HD, eyes, grin: gr, armL: arms.L, armR: arms.R, legs });
  return g;
}
function sitPose(p) { p.userData.legL.rotation.set(-1.45, 0, -0.35); p.userData.legR.rotation.set(-1.45, 0, 0.35); }
// crowd around the stalls
const CROWD = [];
{ const R = rng(21); const cols = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00', '#00acc1', '#f06292'];
  const spots = [[-20, -14], [-22, -12], [-6, -22], [-3, -23], [8, -23], [11, -22.5], [21, -14], [23, -12], [-24, 3], [-24, -2], [-21, 13], [-19, 8]];
  spots.forEach(([x, z], i) => { const p = makePerson({ shirt: cols[i % cols.length], hair: ['#3e2723', '#f0c070', '#1b1b1b', '#a0522d'][i % 4], scale: 0.85 + R() * 0.3, pigtails: i % 5 === 0 });
    p.position.set(x, 0, z); p.rotation.y = Math.atan2(-x, -z) + (R() - 0.5) * 0.6; scene.add(p); CROWD.push(p); }); }

// ---------------- lorry: tractor unit + low-loader with the packed ride ----------------
const FY = 0.45;              // carousel floor height
const RF = 8.0;               // floor radius
{ const red = STD('#b71c1c', { roughness: 0.4, metalness: 0.2 }), dark = STD('#222', { roughness: 0.7 });
  const cab = new THREE.Group(); cab.position.set(-11, 0, 0); scene.add(cab);
  bx(-1.6, 1.8, 0.6, 1.2, -1.25, 1.25, dark, cab); bx(-1.7, 0.5, 1.1, 3.6, -1.25, 1.25, red, cab);
  const gw = new THREE.Mesh(BOX, STD('#24364a', { roughness: 0.1, metalness: 0.6 })); gw.scale.set(0.05, 1.0, 2.1); gw.position.set(-1.73, 2.85, 0); cab.add(gw);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(BOX, STD('#24364a', { roughness: 0.1, metalness: 0.6 })); sw.scale.set(1.0, 0.8, 0.05); sw.position.set(-0.9, 2.85, s * 1.27); cab.add(sw); }
  for (const x of [-1.0, 1.2]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.35, 16), dark); w.rotation.x = PI / 2; w.position.set(x, 0.5, s * 1.05); cab.add(w); }
  const lg = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.5), STD('#fff', { map: txtTex(512, 128, '#b71c1c', '#ffd54f', "GALLONI'S", '900 84px Inter') })); lg.position.set(-0.6, 2.2, 1.26); cab.add(lg);
  cab.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
// low-loader bed (under the floor height)
const BED = new THREE.Group(); scene.add(BED);
{ const dark = STD('#2b2b2b', { roughness: 0.7 });
  bx(-8.6, 7.2, 0.18, FY - 0.02, -1.3, 1.3, STD('#7a1010', { roughness: 0.6 }), BED);
  for (const x of [3.6, 4.8, 6.0]) for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.3, 14), dark); w.rotation.x = PI / 2; w.position.set(x, 0.3, s * 1.1); BED.add(w); } }
// packed box (4 walls that fall outward + a lid)
const BOXW = {};
{ const red = STD('#c62828', { roughness: 0.5 }), wood = STD('#c49a6c', { roughness: 0.8 });
  const sideT = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffd54f'; c.lineWidth = 16; c.strokeRect(20, 20, w - 40, h - 40);
    c.fillStyle = '#ffd54f'; c.font = 'italic 900 120px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText("GALLONI'S", w / 2, h * 0.36, w - 80); c.font = '900 92px Inter'; c.fillText('GALLOPERS', w / 2, h * 0.66, w - 80);
    c.fillStyle = '#fff'; for (let k = 0; k < 14; k++) { c.beginPath(); c.arc(60 + k * 69, 40, 9, 0, PI * 2); c.fill(); c.beginPath(); c.arc(60 + k * 69, h - 40, 9, 0, PI * 2); c.fill(); } });
  const sideM = STD('#fff', { map: sideT, roughness: 0.5 });
  const mkWall = (name, px, pz, sx, sz, mats) => { const piv = new THREE.Group(); piv.position.set(px, FY, pz); scene.add(piv); const m = new THREE.Mesh(BOX, mats); m.scale.set(sx, 3.2, sz); m.position.y = 1.6; m.castShadow = true; piv.add(m); BOXW[name] = piv; };
  mkWall('pz', 0, 1.3, 7, 0.1, [red, red, red, red, sideM, wood]);
  mkWall('nz', 0, -1.3, 7, 0.1, [red, red, red, red, wood, sideM]);
  mkWall('px', 3.5, 0, 0.1, 2.6, [red, wood, red, red, red, red]);
  mkWall('nx', -3.5, 0, 0.1, 2.6, [wood, red, red, red, red, red]);
  const lid = new THREE.Mesh(BOX, STD('#ffd54f', { roughness: 0.5 })); lid.scale.set(7.2, 0.15, 2.8); lid.castShadow = true; scene.add(lid); BOXW.lid = lid; }

// ---------------- the carousel ----------------
const ROT = new THREE.Group(); scene.add(ROT);       // rotation.y = -phi
// floor: 16 pie sectors that fan out
const floorT = canvasTex(1024, 1024, (c, w, h) => { const cx = w / 2, cy = h / 2, s = w / 16;
  c.fillStyle = '#7a4a2a'; c.fillRect(0, 0, w, h);
  for (let r = 8; r > 0.9; r -= 0.5) { c.fillStyle = (Math.round(r * 2) % 2) ? '#a8744a' : '#9a6a42'; c.beginPath(); c.arc(cx, cy, r * s, 0, PI * 2); c.fill(); }
  c.strokeStyle = 'rgba(60,35,20,0.6)'; c.lineWidth = 3; for (let k = 0; k < 48; k++) { const a = k / 48 * PI * 2; c.beginPath(); c.moveTo(cx + Math.cos(a) * 1.2 * s, cy + Math.sin(a) * 1.2 * s); c.lineTo(cx + Math.cos(a) * 7.6 * s, cy + Math.sin(a) * 7.6 * s); c.stroke(); }
  c.lineWidth = 0.35 * s; c.strokeStyle = '#c62828'; c.beginPath(); c.arc(cx, cy, 7.7 * s, 0, PI * 2); c.stroke(); c.lineWidth = 0.08 * s; c.strokeStyle = '#ffd54f'; c.beginPath(); c.arc(cx, cy, 7.45 * s, 0, PI * 2); c.stroke(); });
floorT.repeat.set(1 / 16, 1 / 16); floorT.offset.set(0.5, 0.5);
const goldM = STD('#e8b931', { metalness: 0.75, roughness: 0.28 });
const SECT = [];
{ const NS = 16, th = 2 * PI / NS; const shp = new THREE.Shape(); shp.moveTo(0, 0); shp.absarc(0, 0, RF, 0, th, false); shp.lineTo(0, 0);
  const geo = new THREE.ExtrudeGeometry(shp, { depth: 0.25, bevelEnabled: false, curveSegments: 6 }); geo.rotateX(PI / 2);
  const fm = STD('#fff', { map: floorT, roughness: 0.75 });
  for (let i = 0; i < NS; i++) { const m = new THREE.Mesh(geo, [fm, goldM]); m.position.y = FY; m.receiveShadow = true; m.castShadow = true; ROT.add(m);
    const tgt = i * th; const deg = tgt * 180 / PI; const st = (deg < 90 || deg >= 270) ? -th / 2 : PI - th / 2;
    let d = tgt - st; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI;
    SECT.push({ m, tgt, st, delay: Math.abs(d) / PI * 0.55 }); } }
// centre column (organ drum) + telescoping upper column
const organT = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#2a1650'; c.fillRect(0, 0, w, h);
  for (let k = 0; k < 8; k++) { const x = k * w / 8; c.fillStyle = '#ffd54f'; c.fillRect(x + 6, 20, w / 8 - 12, h - 40); c.fillStyle = k % 2 ? '#c62828' : '#1e88e5'; c.fillRect(x + 16, 30, w / 8 - 32, h - 60);
    c.fillStyle = '#e8eef8'; for (let p = 0; p < 5; p++) { const ph = 90 + p * 10 + (p % 2) * 30; c.fillRect(x + 22 + p * 14, h - 50 - ph * 2.2, 9, ph * 2.2); } c.fillStyle = '#fff'; c.beginPath(); c.arc(x + w / 16, 80, 26, 0, PI * 2); c.fill(); } });
const DRUM = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 4.4, 24), STD('#fff', { map: organT, emissive: '#ffffff', emissiveMap: organT, emissiveIntensity: 0.12, roughness: 0.5 })); DRUM.castShadow = true; ROT.add(DRUM);
const COL = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 1, 16), goldM); COL.castShadow = true; ROT.add(COL);
// canopy
const CAN = new THREE.Group(); ROT.add(CAN);
const CR = 8.7, VAL_B = 5.2, VAL_T = 6.1, PEAK = 8.7;
{ const stT = canvasTex(1024, 64, (c, w, h) => { for (let k = 0; k < 32; k++) { c.fillStyle = k % 2 ? '#fff7ec' : '#d32f2f'; c.fillRect(k * 32, 0, 32, h); } });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(CR, PEAK - VAL_T, 32, 1, true), STD('#fff', { map: stT, side: THREE.DoubleSide, roughness: 0.7 })); cone.position.y = VAL_T + (PEAK - VAL_T) / 2; cone.castShadow = true; CAN.add(cone);
  const valT = canvasTex(2048, 160, (c, w, h) => { c.fillStyle = '#b71c1c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd54f'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 40, w, 8);
    for (let k = 0; k < 32; k++) { c.beginPath(); c.arc(k * 64 + 32, h - 32, 32, 0, PI); c.fill(); }
    c.font = 'italic 900 72px Georgia'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let k = 0; k < 2; k++) c.fillText("GALLONI'S GALLOPERS", w / 4 + k * w / 2, 62); });
  const val = new THREE.Mesh(new THREE.CylinderGeometry(CR, CR, VAL_T - VAL_B, 48, 1, true), STD('#fff', { map: valT, emissive: '#ffffff', emissiveMap: valT, emissiveIntensity: 0.18, roughness: 0.5 })); val.position.y = (VAL_B + VAL_T) / 2; CAN.add(val);
  const valIT = canvasTex(1024, 80, (c, w, h) => { c.fillStyle = '#9a1717'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd54f'; for (let k = 0; k < 16; k++) { c.beginPath(); c.arc(k * 64 + 32, h - 16, 16, 0, PI); c.fill(); } });
  const vin = new THREE.Mesh(new THREE.CylinderGeometry(CR - 0.03, CR - 0.03, VAL_T - VAL_B, 48, 1, true), STD('#fff', { map: valIT, side: THREE.BackSide, roughness: 0.6, emissive: '#ffffff', emissiveMap: valIT, emissiveIntensity: 0.15 })); vin.position.y = val.position.y; CAN.add(vin);
  const under = new THREE.Mesh(new THREE.CircleGeometry(CR - 0.05, 48), STD('#ffe9c4', { side: THREE.DoubleSide, roughness: 0.8, emissive: '#ffcf8a', emissiveIntensity: 0.25 })); under.rotation.x = PI / 2; under.position.y = VAL_T - 0.02; CAN.add(under);
  const fin = new THREE.Mesh(new THREE.SphereGeometry(0.35, 12, 8), goldM); fin.position.y = PEAK + 0.2; CAN.add(fin);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.6), STD('#e53935', { side: THREE.DoubleSide })); fl.position.set(0.5, PEAK + 1.1, 0); CAN.add(fl);
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 6), goldM); fp.position.y = PEAK + 0.8; CAN.add(fp); }
// canopy bulbs (chase lights)
const CB = [];
for (let k = 0; k < 64; k++) { const a = k / 64 * 2 * PI; CB.push(V3(Math.cos(a) * (CR + 0.06), VAL_B + 0.18, Math.sin(a) * (CR + 0.06))); }
for (let k = 0; k < 64; k++) { const a = k / 64 * 2 * PI; CB.push(V3(Math.cos(a) * (CR + 0.06), VAL_T - 0.12, Math.sin(a) * (CR + 0.06))); }
for (let r = 0; r < 16; r++) for (let k = 1; k <= 5; k++) { const a = r / 16 * 2 * PI, u = k / 6; CB.push(V3(Math.cos(a) * CR * (1 - u), VAL_T + (PEAK - VAL_T) * u + 0.05, Math.sin(a) * CR * (1 - u))); }
const CBI = new THREE.InstancedMesh(new THREE.SphereGeometry(0.11, 8, 6), bulbM, CB.length); CBI.frustumCulled = false; CBI.userData.noAO = true;
{ const m = new THREE.Matrix4(); CB.forEach((p, k) => { m.makeTranslation(p.x, p.y, p.z); CBI.setMatrixAt(k, m); CBI.setColorAt(k, _c.set('#fff2b0')); }); }
CAN.add(CBI);
const underL = new THREE.PointLight('#ffd49a', 0, 22, 1.0); underL.position.set(0, 4.6, 0); ROT.add(underL);
const underL2 = new THREE.PointLight('#ffd49a', 0, 16, 1.0); underL2.position.set(0, 3.0, 6.0); ROT.add(underL2);

// horses
const HORSES = [];
const horseCols = [['#fafafa', '#e53935'], ['#fafafa', '#1e88e5'], ['#f5e6c8', '#8e24aa'], ['#fafafa', '#43a047'], ['#3e2723', '#ffd54f'], ['#fafafa', '#ff7043'], ['#d7ccc8', '#00acc1']];
function makeHorse(ci) {
  const [bc, sc] = horseCols[ci % horseCols.length]; const body = STD(bc, { roughness: 0.35, metalness: 0.05 }), sad = STD(sc, { roughness: 0.4 }), mane = STD(ci % 2 ? '#ffd54f' : '#5d4037', { roughness: 0.8 });
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.75, 6, 12), body); b.rotation.x = PI / 2; g.add(b);
  const nk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.7, 10), body); nk.position.set(0, 0.38, 0.55); nk.rotation.x = 0.55; g.add(nk);
  const hd = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.38, 4, 10), body); hd.position.set(0, 0.68, 0.85); hd.rotation.x = 1.25; g.add(hd);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), STD('#111')); e.position.set(s * 0.12, 0.78, 0.82); g.add(e); const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 6), body); ear.position.set(s * 0.07, 0.92, 0.74); g.add(ear); }
  const mn = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.7), mane); mn.position.set(0, 0.62, 0.48); mn.rotation.x = 0.55; g.add(mn);
  const tl = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.6, 8), mane); tl.position.set(0, 0.0, -0.78); tl.rotation.x = -2.2; g.add(tl);
  const sd = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.42, 14, 1, true, -PI / 2 - 1.1, 2.2), sad); sd.rotation.x = PI / 2; sd.rotation.y = 0; sd.position.set(0, 0.02, 0); sd.rotation.set(0, 0, 0); g.add(sd);
  const sd2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 0.5), sad); sd2.position.set(0, 0.3, -0.05); g.add(sd2);
  const legs = [[0.16, 0.38, -0.55, -0.6], [-0.16, 0.38, -0.2, 0.3], [0.16, -0.38, 0.55, 0.35], [-0.16, -0.38, 0.25, -0.2]];
  for (const [x, z, ax] of legs) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.72, 8), body); lg.position.set(x, -0.42, z + Math.sin(ax) * 0.2); lg.rotation.x = ax; g.add(lg); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 8), STD('#ffd54f', { metalness: 0.6, roughness: 0.3 })); hf.position.set(x, -0.78, z + Math.sin(ax) * 0.55); g.add(hf); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return g;
}
const poleGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 8);
const GIRL_I = 2;
{ let ci = 0;
  const add = (r, a, rider) => { const pole = new THREE.Mesh(poleGeo, goldM); pole.castShadow = true; ROT.add(pole); const hg = makeHorse(ci++); ROT.add(hg);
    HORSES.push({ r, a, pole, g: hg, ph: hash(HORSES.length + 3) * 6, rider }); };
  for (let k = 0; k < 9; k++) add(3.55, k / 9 * 2 * PI + 0.2, k % 3 === 0 ? 'kid' : null);
  for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; const deg = a * 180 / PI; if (deg > 62 && deg < 152) continue; add(7.2, a, k === GIRL_I ? 'girl' : (k % 4 === 1 ? 'kid' : null)); } }
// riders
const RIDERS = [];
let GIRL = null;
HORSES.forEach((h, i) => { if (!h.rider) return;
  const girl = h.rider === 'girl';
  const p = girl ? makePerson({ shirt: '#ff6fb0', hair: '#7a4a24', pigtails: true, dress: true, scale: 0.62 }) : makePerson({ shirt: ['#1e88e5', '#fdd835', '#43a047', '#8e24aa'][i % 4], hair: ['#3e2723', '#f0c070', '#1b1b1b'][i % 3], scale: 0.6, pigtails: i % 2 === 0 });
  sitPose(p); h.g.add(p); p.scale.setScalar(girl ? 0.62 / 1 : 0.6); p.position.set(0, 0.32 - 0.8 * (girl ? 0.62 : 0.6) + 0.05, -0.1);
  p.userData.armL.rotation.set(-1.0, 0, -0.2); p.userData.armR.rotation.set(-1.0, 0, 0.2);
  RIDERS.push({ h, p, girl }); if (girl) GIRL = { h, p }; });

// ramp at the exit (in the rotating frame; hinge at the floor edge in front of the car)
const RAMP = new THREE.Group(); ROT.add(RAMP);
const EXIT_X = -Math.sqrt(RF * RF - 5.6 * 5.6) + 0.02;
RAMP.position.set(EXIT_X, FY, 5.6);
{ const rT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffd54f'; c.fillRect(0, 0, w, h); c.fillStyle = '#c62828'; for (let k = 0; k < 8; k++) { c.beginPath(); c.moveTo(0, k * 64); c.lineTo(w, k * 64 - 128); c.lineTo(w, k * 64 - 96); c.lineTo(0, k * 64 + 32); c.fill(); } });
  const pl = new THREE.Mesh(BOX, STD('#fff', { map: rT, roughness: 0.6 })); pl.scale.set(2.9, 0.08, 2.3); pl.position.set(-1.45, 0.04, 0); pl.castShadow = true; pl.receiveShadow = true; RAMP.add(pl); }

// ---------------- operator booth ----------------
const BOOTH = new THREE.Group(); BOOTH.position.set(12.0, 0, -11.0); BOOTH.rotation.y = Math.atan2(-12.0, 11.0); scene.add(BOOTH);
const OP = makePerson({ shirtMap: stripeTex('#d32f2f', '#ffffff'), pants: '#263238', hair: '#2b1d16', moustache: true, cap: '#3e2723', scale: 1.15, bigNose: true });
{ const wood = STD('#7b1fa2', { roughness: 0.6 }), trim = STD('#ffd54f', { roughness: 0.4, metalness: 0.4 });
  bx(-1.5, 1.5, 0, 1.15, 1.0, 1.2, wood, BOOTH); bx(-1.5, -1.3, 0, 2.9, -1.2, 1.2, wood, BOOTH); bx(1.3, 1.5, 0, 2.9, -1.2, 1.2, wood, BOOTH); bx(-1.5, 1.5, 0, 2.9, -1.3, -1.1, wood, BOOTH);
  bx(-1.6, 1.6, 1.15, 1.25, 0.95, 1.5, trim, BOOTH);
  bx(-1.7, 1.7, 2.9, 3.1, -1.4, 1.6, trim, BOOTH);
  const sT = txtTex(512, 128, '#2a1650', '#ffd54f', 'OPERATOR', '900 84px Inter', '#ffd54f');
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.7), new THREE.MeshStandardMaterial({ map: sT, emissive: '#fff', emissiveMap: sT, emissiveIntensity: 0.6 })); s.position.set(0, 3.5, 1.3); BOOTH.add(s);
  const sb = new THREE.Mesh(BOX, trim); sb.scale.set(3.0, 0.85, 0.08); sb.position.set(0, 3.5, 1.25); BOOTH.add(sb);
  // control panel with the TURBO button and a lever
  const panelT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#263238'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd54f'; c.font = '900 34px Inter'; c.textAlign = 'center'; c.fillText('TURBO', 70, 118); c.fillText('STOP', 196, 118); });
  const pn = new THREE.Mesh(BOX, [STD('#263238'), STD('#263238'), STD('#fff', { map: panelT }), STD('#263238'), STD('#263238'), STD('#263238')]); pn.scale.set(1.2, 0.08, 0.5); pn.position.set(0.25, 1.3, 1.2); BOOTH.add(pn);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.12, 20), new THREE.MeshStandardMaterial({ color: '#ff1744', emissive: '#ff1744', emissiveIntensity: 0.6 })); btn.position.set(0.0, 1.38, 1.2); BOOTH.add(btn); BOOTH.userData.btn = btn;
  const btn2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.1, 20), new THREE.MeshStandardMaterial({ color: '#00e676', emissive: '#00e676', emissiveIntensity: 0.5 })); btn2.position.set(0.55, 1.37, 1.2); BOOTH.add(btn2);
  const bl = new THREE.PointLight('#ffe0b0', 10, 7, 1.2); bl.position.set(0, 2.6, 1.6); BOOTH.add(bl);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbM, 14); const m = new THREE.Matrix4(); for (let k = 0; k < 14; k++) { m.makeTranslation(-1.6 + k * 3.2 / 13, 3.0, 1.65); bulbs.setMatrixAt(k, m); bulbs.setColorAt(k, _c.set(bulbCols[k % 4])); } bulbs.userData.noAO = true; BOOTH.add(bulbs);
  BOOTH.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
OP.position.set(0, 0, 0.35); BOOTH.add(OP);

// ---------------- shooting gallery ----------------
const GX = 14, GZ0 = 36, GZ1 = 40, SHELF_Y = 4.45, CARZ = 38.55;
const GAL = new THREE.Group(); scene.add(GAL);
const DUCKS = [], BEARS = [];
{ const wood = STD('#1565c0', { roughness: 0.6 }), white = STD('#f3ead8', { roughness: 0.8 }), shelfM = STD('#8d5a35', { roughness: 0.7 }), trim = STD('#ffd54f', { metalness: 0.4, roughness: 0.4 });
  bx(GX - 7.5, GX + 7.5, 0, 1.1, GZ0 - 0.3, GZ0 + 0.3, wood, GAL); bx(GX - 7.6, GX + 7.6, 1.1, 1.2, GZ0 - 0.4, GZ0 + 0.4, trim, GAL);
  bx(GX - 7.5, GX + 7.5, 0, 9.0, GZ1 - 0.2, GZ1, white, GAL);
  for (const s of [-1, 1]) bx(GX + s * 7.5 - 0.25, GX + s * 7.5 + 0.25, 0, 9.0, GZ0 - 0.3, GZ1, wood, GAL);
  bx(GX - 7.8, GX + 7.8, 9.0, 9.3, GZ0 - 1.2, GZ1 + 0.2, trim, GAL);
  bx(GX - 7.5, GX + 7.5, 8.0, 9.0, GZ0 - 0.4, GZ0 - 0.2, wood, GAL);
  const sT = txtTex(1024, 160, '#0d2b5c', '#ffd54f', 'SHOOTING GALLERY', '900 112px Inter', '#ffd54f');
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.9), new THREE.MeshStandardMaterial({ map: sT, emissive: '#fff', emissiveMap: sT, emissiveIntensity: 0.55 })); sg.position.set(GX, 10.4, GZ0 - 1.25); sg.rotation.y = PI; GAL.add(sg);
  const sgb = new THREE.Mesh(BOX, trim); sgb.scale.set(12.4, 2.2, 0.1); sgb.position.set(GX, 10.4, GZ0 - 1.15); GAL.add(sgb);
  for (const y of [1.9, 3.15, SHELF_Y - 0.12]) bx(GX - 7.3, GX + 7.3, y - 0.12, y, GZ1 - 2.6, GZ1 - 0.2, shelfM, GAL);
  // teddies on the lower shelves + beside the car on top
  const bearCols = ['#ff8fc8', '#8fd3ff', '#c8a27a', '#ffe08a', '#b69cff'];
  const mkBear = (x, y, z, s, ci) => { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = PI; GAL.add(g); const m = STD(bearCols[ci % 5], { roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), m); b.position.y = 0.5; b.scale.set(1, 1.1, 0.9); g.add(b);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.4, 14, 10), m); h.position.y = 1.25; g.add(h);
    for (const s2 of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), m); e.position.set(s2 * 0.3, 1.58, 0); g.add(e); const ey = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD('#111')); ey.position.set(s2 * 0.14, 1.32, -0.36); g.add(ey);
      const a = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), m); a.position.set(s2 * 0.48, 0.65, -0.1); g.add(a); }
    const mz = new THREE.Mesh(new THREE.SphereGeometry(0.15, 10, 8), STD('#fff3e0')); mz.position.set(0, 1.17, -0.33); g.add(mz); const ns = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD('#111')); ns.position.set(0, 1.22, -0.46); g.add(ns);
    const bw = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.05, 6, 12), STD('#e53935')); bw.position.set(0, 0.95, -0.38); g.add(bw);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); BEARS.push(g); return g; };
  let ci = 0; for (let x = GX - 6.4; x <= GX + 6.5; x += 1.6) { mkBear(x, 1.9, GZ1 - 1.2, 0.75, ci++); mkBear(x + 0.8, 3.15, GZ1 - 1.2, 0.68, ci++); }
  mkBear(GX + 4.2, SHELF_Y, GZ1 - 1.4, 1.3, 2); mkBear(GX + 6.0, SHELF_Y, GZ1 - 1.4, 1.1, 0);
  // three tin ducks on the top shelf, left of the car
  for (let k = 0; k < 3; k++) { const g = new THREE.Group(); g.position.set(GX - 6.4 + k * 0.9, SHELF_Y, GZ1 - 2.0); GAL.add(g); const ym = STD('#ffd600', { roughness: 0.35, metalness: 0.3 });
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), ym); b.scale.set(1.3, 0.9, 0.8); b.position.y = 0.26; g.add(b); const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), ym); h.position.set(0.25, 0.55, 0); g.add(h);
    const bk = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.2, 8), STD('#ff6d00')); bk.rotation.z = -PI / 2; bk.position.set(0.45, 0.53, 0); g.add(bk); const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), STD('#111')); e.position.set(0.32, 0.6, -0.13); g.add(e);
    const tg = new THREE.Mesh(new THREE.CircleGeometry(0.12, 16), STD('#e53935')); tg.position.set(0, 0.28, -0.23); tg.rotation.y = PI; g.add(tg);
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); DUCKS.push(g); }
  // gallery lights
  const pl = new THREE.PointLight('#fff0d0', 40, 16, 1.0); pl.position.set(GX, 7.2, GZ0 + 0.8); scene.add(pl);
  const pl2 = new THREE.PointLight('#fff0d0', 14, 10, 1.0); pl2.position.set(GX - 3, 2.6, GZ0 - 1.5); scene.add(pl2);
  const bi = new THREE.InstancedMesh(bulbGeo, bulbM, 40); const m = new THREE.Matrix4();
  for (let k = 0; k < 40; k++) { const u = k / 39; m.makeTranslation(GX - 7.5 + u * 15, 7.95, GZ0 - 0.5); bi.setMatrixAt(k, m); bi.setColorAt(k, _c.set(bulbCols[k % 4])); } bi.userData.noAO = true; GAL.add(bi); }
// the boy with a toy rifle
const BOY = makePerson({ shirt: '#43a047', hair: '#f0c070', scale: 0.62, cap: '#1e88e5' }); scene.add(BOY);
const RIFLE = new THREE.Group(); BOY.add(RIFLE);
{ const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 0.9), STD('#6d4c41')); r1.position.z = 0.2; RIFLE.add(r1); const r2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 8), STD('#455a64', { metalness: 0.7 })); r2.rotation.x = PI / 2; r2.position.set(0, 0.04, 0.9); RIFLE.add(r2); RIFLE.position.set(0.08, 1.2, 0.25); }
const STOOL = bx(-0.35, 0.35, 0, 0.45, -0.35, 0.35, STD('#ffb300'), scene);

// ---------------- hero ----------------
const hero = makeCar('#ffc400');
const HB = hero.userData.bodyG;
const AER = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1.0, 6), STD('#222', { roughness: 0.5 })); AER.position.set(0.48, 1.86, 1.05); AER.rotation.x = 0.18; HB.add(AER);
const AER_TOP = V3(0.48, 2.36, 1.14);
const glassDark = HB.children[1].material;
const glassClear = new THREE.MeshStandardMaterial({ color: '#cfe6ff', transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, depthWrite: false });
// driver (left seat)
const DRV = new THREE.Group(); HB.add(DRV); DRV.position.set(-0.4, 0.62, 0.15);
{ const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 12), STD('#00897b')); b.position.y = 0.25; DRV.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), skinM); h.position.y = 0.66; DRV.add(h); DRV.userData.head = h;
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 8, 0, PI * 2, 0, PI * 0.45), STD('#3e2723')); hr.position.y = 0.68; hr.rotation.x = 0.3; DRV.add(hr);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), STD('#111')); e.position.set(s * 0.065 - 0.03, 0.69, -0.15); DRV.add(e); }
  const sm_ = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12, PI), STD('#7a1f1f')); sm_.position.set(-0.03, 0.6, -0.155); sm_.rotation.z = PI; DRV.add(sm_); }
DRV.visible = false;
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.6); s.position.set(...p); HB.add(s); });
const hlM = new THREE.SpriteMaterial({ map: glowT, color: '#fff6d0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.6, 0.76, -2.25], [0.6, 0.76, -2.25]].forEach(p => { const s = new THREE.Sprite(hlM); s.scale.setScalar(0.9); s.position.set(...p); HB.add(s); });
// rosette (1st prize)
const ROSE = new THREE.Group(); HB.add(ROSE); ROSE.position.set(0.96, 0.66, 0.1); ROSE.rotation.y = PI / 2;
{ const rT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1565c0'; for (let k = 0; k < 24; k++) { const a = k / 24 * PI * 2; c.beginPath(); c.arc(128 + Math.cos(a) * 92, 128 + Math.sin(a) * 92, 30, 0, PI * 2); c.fill(); } c.fillStyle = '#ffd54f'; c.beginPath(); c.arc(128, 128, 88, 0, PI * 2); c.fill(); c.fillStyle = '#0d2b5c'; c.font = '900 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1ST', 128, 108); c.font = '900 40px Inter'; c.fillText('PRIZE', 128, 162); });
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.42, 32), STD('#fff', { map: rT, transparent: true, emissive: '#ffffff', emissiveMap: rT, emissiveIntensity: 0.15 })); ROSE.add(d);
  for (const s of [-1, 1]) { const tl = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.55), STD('#1565c0', { side: THREE.DoubleSide })); tl.position.set(s * 0.12, -0.5, -0.01); tl.rotation.z = s * 0.2; ROSE.add(tl); } }
ROSE.visible = false;
// candyfloss
const FLOSS = new THREE.Group(); scene.add(FLOSS);
{ const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), STD('#fff8e1')); stick.position.y = -0.1; FLOSS.add(stick);
  const pk = STD('#ff9fd0', { roughness: 0.95, emissive: '#ff6fb0', emissiveIntensity: 0.12 });
  const R = rng(7); for (let k = 0; k < 11; k++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.3 + R() * 0.16, 12, 8), pk); const a = R() * PI * 2, e = R() * PI - PI / 2; s.position.set(Math.cos(a) * Math.cos(e) * 0.32, 0.65 + Math.sin(e) * 0.3 + k * 0.012, Math.sin(a) * Math.cos(e) * 0.32); FLOSS.add(s); }
  FLOSS.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
FLOSS.visible = false;
// golden pole that clicks onto the roof in the right branch
const CPOLE = new THREE.Mesh(poleGeo, goldM); CPOLE.scale.x = CPOLE.scale.z = 1.6; CPOLE.castShadow = true; ROT.add(CPOLE);
const CPCAP = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), goldM); ROT.add(CPCAP);
// chains (wrong branch)
const chainM = STD('#cfd8dc', { metalness: 0.8, roughness: 0.3 });
const CHAINS = [0, 1, 2, 3].map(() => { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 1, 6), chainM); c.castShadow = true; scene.add(c); return c; });
const CHAIN_LOC = [V3(-0.6, 1.6, -0.85), V3(0.6, 1.6, -0.85), V3(-0.6, 1.6, 0.85), V3(0.6, 1.6, 0.85)];
// puffs
const POOL = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }
// other parked cars
{ const cols = ['#e53935', '#1e88e5', '#43a047', '#ffffff', '#8e24aa', '#546e7a'];
  [[-10, 13, 0], [-5, 13, PI], [5, 13, 0], [10, 13, PI], [-15, 13, PI], [15, 13, 0]].forEach(([x, z, h], k) => { const c = makeCar(cols[k]); c.position.set(x, 0, z); c.rotation.y = h; }); }

// ---------------- rotation (pure functions of t) ----------------
const DT = 0.005, NT = 1 + Math.ceil(TOTAL / DT);
function integ(f, a, b) { let s = 0; for (let t = a; t < b - 1e-9; t += DT) s += f(t + DT / 2) * Math.min(DT, b - t); return s; }
function solveF(phiA, J, target) { let best = 1, bd = 1e9; for (let k = -10; k <= 30; k++) { const f = (target + 2 * PI * k - phiA) / J; if (f > 0.3 && Math.abs(Math.log(f)) < bd) { bd = Math.abs(Math.log(f)); best = f; } } return best; }
const tSpin0 = tMerry - 0.25;
const rateH0 = mono([[0, 0], [tSpin0, 0], [tSpin0 + 1.0, 0.5], [tTurbo + 0.1, 0.5], [tTurbo + 1.8, 2.7], [TOTAL + 1, 2.7]]);
const tRel = tGo + 0.02;
const tA = tTurbo + 0.1;
const fT = solveF(integ(rateH0, 0, tA), integ(rateH0, tA, tRel), -PI / 2);
const rateH = t => rateH0(t) * (t > tA ? fT : 1);
const TABH = new Float32Array(NT), TABR = new Float32Array(NT);
{ let p = 0; for (let i = 0; i < NT; i++) { TABH[i] = p; p += rateH(i * DT + DT / 2) * DT; } }
const at = (tab, t) => { const x = clamp(t / DT, 0, NT - 1.001), i = Math.floor(x), u = x - i; return tab[i] * (1 - u) + tab[i + 1] * u; };
const phiREW = at(TABH, REW);
const tSlow = tRide5 - 0.1, tStopR = tExit + 0.15;
const rateR0 = mono([[tRew1, 0.5], [tSlow, 0.5], [tStopR, 0]]);
const fR = solveF(phiREW, integ(rateR0, tRew1, tStopR), PI);
const rateR = t => t < tRew1 ? 0 : rateR0(t) * fR;
{ let p = phiREW; for (let i = 0; i < NT; i++) { TABR[i] = p; const t = i * DT; if (t >= tRew1) p += rateR(t + DT / 2) * DT; } }
const phiAt = t => isRight(t) ? at(TABR, t) : at(TABH, t);
const rateAt = t => isRight(t) ? (t < tStopR ? rateR(t) : 0) : rateH(t);

// ---------------- unfolding states ----------------
const wallFall = t => back(clamp((t - tUnfold - 0.05) / 0.75)) * PI / 2;
const sectU = (s, t) => sm((t - (tPlat - 0.25) - s.delay) / 0.6);
const tLift = tPlat - 0.25 + 0.55 + 0.6;          // sector at 90 deg arrives (delay 0.5*0.55 ~)
const horseU = (i, t) => back(clamp((t - tHorses + 0.15 - (i % 6) * 0.05) / 0.5));
const colU = t => sm((t - tLights + 0.25) / 0.5);
const canU = t => back(clamp((t - tLights + 0.05) / 0.55));
const bulbsOn = t => t > tLights + 0.35;
const raiseW = t => isRight(t) ? 0 : 6.6 * sm((t - tRoof + 0.05) / 0.9);   // canopy goes up (wrong)
// chair-swing: hanging car
const RR = CR - 0.3;
function rimY(t) { return VAL_B + raiseW(t); }
const tSw0 = tSwing - 0.25, tSw1 = tSwing + 1.4;
const HANG0 = { R: 5.6, y: FY + 1.6 };
const L0 = Math.hypot(RR - HANG0.R, (VAL_B + 6.6) - HANG0.y), A0 = Math.asin((HANG0.R - RR) / L0);
const LSW = mono([[tSw0, L0], [tSw1, 5.2]]), ASW = mono([[tSw0, A0], [tSw1, 0.8], [tRel, 0.85]]);
function hangPose(t) { const th = PI / 2 + at(TABH, t); const L = LSW(t), a = ASW(t); const k = sm((t - tSw0) / 0.7);
  const R = RR + L * Math.sin(a), yh = rimY(t) - L * Math.cos(a);
  const rad = V3(Math.cos(th), 0, Math.sin(th)), fwd = V3(-Math.sin(th), 0, Math.cos(th));
  const ae = lerp(0, a, k); const up = rad.clone().multiplyScalar(-Math.sin(ae)).add(V3(0, Math.cos(ae), 0));
  const backv = fwd.clone().negate(); const right = new THREE.Vector3().crossVectors(up, backv).normalize(); const up2 = new THREE.Vector3().crossVectors(backv, right);
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(right, up2, backv));
  const hp = V3(R * Math.cos(th), yh, R * Math.sin(th)); const p = hp.clone().addScaledVector(up2, -1.6);
  return { p, q, th, hp }; }
// flight to the shooting gallery
const REL = hangPose(tRel), REL2 = hangPose(tRel + 0.02); const VREL = REL2.p.clone().sub(REL.p).multiplyScalar(50);
const tLand = tShelf + 0.1;
const FLY = new THREE.CatmullRomCurve3([REL.p.clone(), REL.p.clone().addScaledVector(VREL.clone().normalize(), 7).add(V3(0, 3.5, 0)), V3(GX + 1, 15.5, 16), V3(GX, 12.5, 27), V3(GX, 7.2, GZ0 - 1.2), V3(GX, SHELF_Y + 0.6, CARZ - 0.6), V3(GX, SHELF_Y, CARZ)], false, 'centripetal');
const flyS = mono([[tRel, 0], [tFly, 0.16], [tTop - 0.1, 0.82], [tLand, 1]]);
const Q_SHELF = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI / 2, 0, 'YXZ'));
function flyPose(t) { const s = flyS(t); const p = FLY.getPointAt(s); const qq = REL.q.clone().slerp(Q_SHELF, sm(s * 1.1));
  const roll = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), 2 * PI * sm((s - 0.18) / 0.6)); qq.multiply(roll); return { p, q: qq }; }
// right: bob + exit drive
const bobEnv = t => sm((t - tBobs + 0.15) / 0.5) * (1 - sm((t - (tStopR - 1.1)) / 0.9));
const bob = t => isRight(t) ? 0.42 * (0.5 - 0.5 * Math.cos(2 * PI * Math.max(0, t - tBobs + 0.15) / 2.1)) * bobEnv(t) : 0;
const tGoR = tAerial + 0.15;
const exitD = t => 12.5 * sm((t - tGoR) / 3.4);
const rampU = t => isRight(t) ? sm((t - tRamp) / 0.8) : 0;

// ---------------- camera ----------------
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(0, 0, 5.6), TH = PI / 2;
const Ac = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const HL = (p, fov = 44, dy = 0.8) => () => [V3(...p), HP.clone().add(V3(0, dy, 0)), fov];
// co-rotating camera: angles relative to the car's angle on the ride
const RC = (dth, r, y, ldth, lr, ly, fov = 44) => () => { const a = TH + dth, b = TH + ldth; return [V3(r * Math.cos(a), y, r * Math.sin(a)), V3(lr * Math.cos(b), ly, lr * Math.sin(b)), fov]; };
const BW = (lx, ly, lz) => BOOTH.localToWorld(V3(lx, ly, lz));
BOOTH.updateMatrixWorld(true);
const OPF = (d, y, fov, ly = 1.45) => () => [BW(0.2, y, d), BW(0, ly, 0.3), fov];
const camKeys = [
  // hook: parking next to the lorry
  [0.0, () => [HP.clone().add(V3(9.5, 3.8, 6.0)), HP.clone().add(V3(-5, 0.6, -2.5)), 48]],
  [tLorry - 0.3, () => [V3(7.0, 3.6, 12.5), V3(-1.0, 1.6, 2.0), 48]],
  ...cut(tThen - 0.05, Ac([2.0, 9.5, 25], [0, 1.6, 1.0], 48)),
  [tLights - 0.15, Ac([1.6, 9.0, 23], [0, 2.0, 1.0], 48)],
  ...cut(tLights - 0.1, Ac([-3.0, 1.6, 16.5], [0.5, 4.8, 0], 56)),
  [tIts - 0.1, Ac([-2.6, 1.7, 16.0], [0.5, 5.2, 0], 56)],
  ...cut(tIts - 0.05, Ac([5, 8.5, 25], [0, 3.0, 0], 46)),
  [tAnd - 0.1, Ac([4.5, 8.2, 24], [0, 3.0, 0], 46)],
  ...cut(tAnd - 0.05, RC(0.55, 14.5, 3.2, 0.05, 5.6, 1.4, 44)),
  [S('hook2').end + 0.6, RC(0.5, 14.0, 3.2, 0.05, 5.6, 1.4, 44)],
  // wrong
  ...cut(S('wrong1').start - 0.1, RC(0.62, 14.5, 3.0, 0.1, 5.6, 1.2, 44)),
  [tOperator - 0.15, RC(0.6, 14.0, 3.0, 0.1, 5.6, 1.2, 44)],
  ...cut(tOperator - 0.1, OPF(8.2, 2.5, 34)),
  [tRoof - 0.15, OPF(7.4, 2.4, 34)],
  ...cut(tRoof - 0.1, Ac([-12, 6.0, -30], [0, 7.0, 0], 54)),
  ...cut(tChains - 0.1, RC(0.55, 17, 9.0, 0.02, 6.5, 4.6, 50)),
  [tSwing - 0.15, RC(0.52, 17, 9.0, 0.02, 6.5, 4.6, 50)],
  ...cut(tSwing - 0.1, RC(0.32, 32, 9.0, 0.0, 8.0, 7.0, 50)),
  [tHigh - 0.15, RC(0.3, 33, 10.0, 0.0, 9.0, 8.0, 50)],
  ...cut(tHigh - 0.1, () => { const a = TH - 0.6; return [V3(20 * Math.cos(a), 19.5, 20 * Math.sin(a)), HP.clone().add(V3(0, 0.6, 0)), 44]; }),
  [S('wrong2').end + 0.3, () => { const a = TH - 0.6; return [V3(20 * Math.cos(a), 19.5, 20 * Math.sin(a)), HP.clone().add(V3(0, 0.6, 0)), 44]; }],
  ...cut(tLet - 0.15, Ac([6, 13, -24], [12, 8, 12], 50)),
  [tFly - 0.05, Ac([6, 13, -24], [12, 9, 14], 50)],
  ...cut(tFly, HL([3, 24, 3], 50)),
  [tOnto - 0.15, HL([5, 22, 8], 50)],
  ...cut(tOnto - 0.1, Ac([9.5, 3.0, 19.5], [GX, 5.0, GZ1 - 1], 42)),
  [tFirst - 0.15, Ac([9.8, 3.1, 20.5], [GX, 5.0, GZ1 - 1], 42)],
  ...cut(tFirst - 0.1, Ac([GX - 1.5, 5.4, 29.5], [GX, 5.2, CARZ], 34)),
  [tBoy - 0.2, Ac([GX - 1.3, 5.3, 30.0], [GX, 5.2, CARZ], 34)],
  ...cut(tBoy - 0.15, Ac([GX + 2.6, 2.4, 31.6], [GX - 3.4, 2.7, 36.6], 44)),
  [tHug - 0.05, Ac([GX + 2.4, 2.4, 31.9], [GX - 3.4, 2.7, 36.6], 44)],
  ...cut(tHug, Ac([GX - 0.5, 1.9, 24.8], [GX - 2.4, 1.0, 31.6], 40)),
  [tRew0, Ac([GX - 0.4, 1.9, 25.2], [GX - 2.4, 1.0, 31.6], 40)],
  // right
  ...cut(tRew1, Ac([5, 8.5, 25], [0, 3.0, 0], 46)),
  [tEngine - 0.15, Ac([4.5, 8.2, 24], [0, 3.0, 0], 46)],
  ...cut(tEngine - 0.1, RC(0.42, 17.5, 3.4, 0.03, 5.6, 0.7, 38)),
  [tEnjoy - 0.15, RC(0.4, 17.0, 3.4, 0.03, 5.6, 0.7, 38)],
  ...cut(tEnjoy - 0.1, RC(0.5, 19.0, 4.4, 0.0, 5.6, 1.9, 42)),
  [tGirl - 0.15, RC(0.46, 18.5, 4.2, 0.0, 5.6, 1.8, 42)],
  ...cut(tGirl - 0.1, RC(-0.28, 13.0, 3.1, -0.62, 7.0, 2.4, 40)),
  [S('right3').end + 0.3, RC(-0.3, 12.5, 3.1, -0.62, 7.0, 2.4, 40)],
  ...cut(tHonkW - 0.15, RC(0.7, 17.5, 4.2, 0.1, 5.6, 0.9, 42)),
  [tLoves - 0.15, RC(0.68, 17.0, 4.2, 0.1, 5.6, 0.9, 42)],
  ...cut(tLoves - 0.1, OPF(8.2, 2.5, 34)),
  [tRide5 - 0.15, OPF(7.4, 2.4, 34)],
  ...cut(tRide5 - 0.1, Ac([8, 4.4, -20.5], [3.0, 0.8, -5.6], 46)),
  [tFolds + 0.4, Ac([8.5, 4.3, -20], [4.2, 0.6, -5.6], 46)],
  ...cut(tBest - 0.1, OPF(8.2, 2.5, 34)),
  [tCandy - 0.35, OPF(7.6, 2.4, 34)],
  ...cut(tCandy - 0.3, HL([7.5, 3.2, -14.5], 34, 1.4)),
  [tExam - 0.1, HL([10.5, 3.2, -14.5], 40, 1.2)],
  ...cut(tExam - 0.05, HL([25, 3.4, 0.0], 40, 1.6)),
  [S('outro').start - 0.2, HL([25.5, 3.4, 0.5], 40, 1.8)],
  [S('outro').start + 0.6, HL([27, 3.6, 1.0], 42, 3.4)],
  [TOTAL, HL([27.5, 3.6, 1.2], 42, 3.6)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _up = V3(0, 1, 0), _d = V3();
function between(o, a, b) { _d.copy(b).sub(a); const l = _d.length(); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(_up, _d.normalize()); o.scale.y = Math.max(0.001, l); }
let screen = {};
function update(t) {
  const right = isRight(t); poolI = 0;
  const phi = phiAt(t), rate = rateAt(t);
  ROT.rotation.y = -phi; ROT.updateMatrixWorld(true);
  TH = PI / 2 + phi;
  // ---- lorry box ----
  const wf = wallFall(t); BOXW.pz.rotation.x = wf; BOXW.nz.rotation.x = -wf; BOXW.px.rotation.z = -wf; BOXW.nx.rotation.z = wf;
  const wallsGone = sm((t - tHorses + 0.2) / 0.4);
  for (const k of ['pz', 'nz', 'px', 'nx']) { BOXW[k].visible = wallsGone < 0.99; BOXW[k].position.y = FY + 0.02 - wallsGone * 0.2; }
  const lidU = sm((t - tUnfold) / 0.6); BOXW.lid.position.set(0, 3.72 + lidU * 2.6 + colU(t) * 0, 0); BOXW.lid.visible = t < tLights + 0.1; BOXW.lid.rotation.y = lidU * 0.4;
  // ---- floor sectors ----
  for (const s of SECT) { const u = sectU(s, t); s.m.rotation.y = -lerp(s.st, s.tgt, u); s.m.visible = u > 0.001 || t > tPlat; s.m.scale.set(1, 1, 1); }
  // ---- column, drum, canopy ----
  const cu = colU(t), raise = raiseW(t);
  const topY = lerp(3.9, VAL_T, cu) + raise;
  DRUM.position.y = FY + 2.2 * lerp(0.75, 1, cu); DRUM.scale.y = lerp(0.6, 1, cu); DRUM.visible = t > tUnfold + 0.3;
  COL.position.y = (FY + topY) / 2; COL.scale.y = Math.max(0.01, topY - FY); COL.visible = DRUM.visible;
  const ca = canU(t); CAN.position.y = lerp(-1.6, 0, cu) + raise; CAN.scale.set(Math.max(0.02, ca), lerp(0.4, 1, clamp(ca)), Math.max(0.02, ca)); CAN.visible = t > tLights - 0.15;
  CAN.rotation.y = 0;
  const on = bulbsOn(t);
  if (on || true) { const chase = right ? t * 6 : t * (6 + clamp(rate) * 0 + (rate > 1 ? 12 : 0));
    for (let k = 0; k < CB.length; k++) { const lit = on && ((k + Math.floor(chase)) % 4 !== 0); CBI.setColorAt(k, _c.set(lit ? (k % 3 ? '#fff2b0' : '#ffb36b') : '#5a4630')); } CBI.instanceColor.needsUpdate = true; }
  underL.intensity = on ? 46 : 0; underL2.intensity = on ? 12 : 0; underL.position.y = 4.6 + raise * 0.5;
  // ---- horses ----
  HORSES.forEach((h, i) => { const hu = horseU(i, t); const y = FY + 1.35 + 0.28 * Math.sin(phi * 2.4 + h.ph) ;
    h.g.position.set(h.r * Math.cos(h.a), lerp(FY - 1.2, y, clamp(hu)), h.r * Math.sin(h.a)); h.g.rotation.y = -h.a; h.g.rotation.x = 0.05 * Math.sin(phi * 2.4 + h.ph + 1.2);
    h.g.scale.setScalar(Math.max(0.01, hu)); h.g.visible = hu > 0.01;
    const ptop = Math.max(FY + 0.05, lerp(FY, VAL_T + raise - 0.05, clamp(hu))); h.pole.position.set(h.r * Math.cos(h.a), (FY + ptop) / 2, h.r * Math.sin(h.a)); h.pole.scale.y = Math.max(0.01, ptop - FY); h.pole.visible = hu > 0.01; });
  // riders: wave / clap
  RIDERS.forEach(({ h, p, girl }, i) => { const ud = p.userData;
    if (girl && right) { const wv = win(t, tGirl - 0.2, tHonk2 + 0.6, 0.3); const clap = win(t, tHonk1 - 0.3, tLoves + 0.5, 0.2);
      ud.armR.rotation.set(lerp(-1.0, -0.3, wv), 0, lerp(0.2, 2.6 + 0.35 * Math.sin(t * 12), wv));
      if (clap > 0) { const c = 0.25 * Math.abs(Math.sin(t * 9)); ud.armL.rotation.set(-1.4, 0, -0.1 - c); ud.armR.rotation.set(-1.4, 0, 0.1 + c); } else ud.armL.rotation.set(-1.0, 0, -0.2);
      ud.HD.rotation.y = 0.9 * win(t, tGirl - 0.3, tLoves, 0.3); }
    else { ud.HD.rotation.y = 0.3 * Math.sin(t * 0.7 + i); if (!right && t > tTurbo) { ud.armL.rotation.set(-0.3, 0, -2.6); ud.armR.rotation.set(-0.3, 0, 2.6); } else { ud.armL.rotation.set(-1.0, 0, -0.2); ud.armR.rotation.set(-1.0, 0, 0.2); } } });
  // ---- ramp ----
  { const ru = rampU(t); RAMP.rotation.z = lerp(PI, Math.asin(FY / 2.9), ru) ; RAMP.children[0].position.x = -1.45; RAMP.visible = t > tPlat + 0.6; RAMP.position.y = FY + 0.005; }
  // ---- hero ----
  let mode = 'floor';
  if (!right && t >= tSw0 && t < tRel) mode = 'hang'; else if (!right && t >= tRel && t < tLand) mode = 'fly'; else if (!right && t >= tLand && t < tHug) mode = 'shelf'; else if (!right && t >= tHug) mode = 'hug';
  else if (right && t >= tGoR) mode = 'exit';
  hero.userData.bodyG.rotation.set(0, 0, 0);
  if (mode === 'floor') {
    if (t < tLorry) { const u = clamp(t / (tLorry - 0.2)); const x = 30 * Math.pow(1 - u, 2.2); placeCar(hero, { x, z: 5.6, h: PI / 2 }); }
    else { const lift = FY * back(clamp((t - tLift) / 0.35)); const ly = (t < tLift ? 0 : lift) + bob(t);
      _m4.compose(V3(0, ly, 5.6), _q4.setFromEuler(new THREE.Euler(0, PI / 2, 0)), V3(1, 1, 1)); _m4.premultiply(ROT.matrixWorld); _m4.decompose(hero.position, hero.quaternion, _s);
      hero.userData.prev = null;
      // full throttle: wheels spin, car rocks, smoke
      if (!right && t > tFull - 0.05) { hero.userData.wheels.forEach(w => w.rotation.x = -t * 30); HB.rotation.z = 0.015 * Math.sin(t * 50); HB.rotation.x = -0.03;
        for (let k = 0; k < 12; k++) { const ph = ((t * 2.4 + k / 12) % 1); const sx = k % 2 ? -0.85 : 0.85; puff(hero.localToWorld(V3(sx + (hash(k) - 0.5) * 0.4, 0.3 + ph * 1.0, 1.45 + ph * 2.0)), 0.6 + ph * 1.2, 0.5 * (1 - ph) * (t < tOperator ? 1 : 0.4), '#dcdcdc'); } }
      else hero.userData.wheels.forEach(w => w.rotation.x = 0); } }
  else if (mode === 'hang') { const hp = hangPose(t); hero.position.copy(hp.p); hero.quaternion.copy(hp.q); hero.userData.wheels.forEach(w => w.rotation.x = -t * 22); }
  else if (mode === 'fly') { const fp = flyPose(t); hero.position.copy(fp.p); hero.quaternion.copy(fp.q); hero.userData.wheels.forEach(w => w.rotation.x = -t * 18); }
  else if (mode === 'shelf') { const d = t - tLand; const y = SHELF_Y + Math.abs(Math.sin(d * 8)) * 0.55 * Math.exp(-d * 5);
    hero.position.set(GX, y, CARZ); hero.quaternion.copy(Q_SHELF); hero.userData.wheels.forEach(w => w.rotation.x = 0);
    if (d < 0.6) for (let k = 0; k < 10; k++) { const ph = clamp(d * 1.8); const a = k / 10 * PI * 2; puff(V3(GX + Math.cos(a) * (2 + ph * 2), SHELF_Y + 0.3 + ph * 0.6, CARZ + Math.sin(a) * 0.8), 0.7 + ph, 0.5 * (1 - ph), '#e8dccb'); } }
  else if (mode === 'hug') { hero.position.set(GX - 0.2, 0, 31.6); hero.quaternion.copy(Q_SHELF); hero.userData.wheels.forEach(w => w.rotation.x = 0); }
  else if (mode === 'exit') { const x = exitD(t); const xf = x;   // world: car at (x, y, -5.6) heading +x
    const front = xf - 5.71, y = FY * clamp(1 - (xf - (5.71 - 0.0)) / 2.9 + 0.0 * front); const yy = xf < 5.71 ? FY : FY * clamp(1 - (xf - 5.71) / 2.85);
    const pitch = (xf > 4.3 && xf < 9.9) ? -Math.atan(FY / 2.9) * win(xf, 4.3, 9.9, 1.2) : 0;
    placeCar(hero, { x: xf, z: -5.6, h: -PI / 2, y: yy, pitch: -pitch }); }
  HP = hero.position.clone(); hero.updateMatrixWorld(true);
  // glass + driver (right branch close-ups)
  const clear = right && t > tWindow - 0.1 && t < tRamp;
  HB.children[1].material = clear ? glassClear : glassDark; DRV.visible = clear;
  if (clear) DRV.userData.head.rotation.y = 0.6 * win(t, tGirl, tHonk1, 0.3);
  // hazards / headlight flashes
  const hazOn = right && t > tHand + 0.3 && t < tGoR;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && Math.floor(t * 2.6) % 2 === 0 ? 0.7 : 0;
  const fl = right ? Math.max(win(t, tHonk1 - 0.02, tHonk1 + 0.32, 0.05), win(t, tHonk2 - 0.02, tHonk2 + 0.32, 0.05)) : 0;
  hlM.opacity = fl * 0.75; hero.userData.hl.emissiveIntensity = 0.3 + 2 * fl;
  // ---- golden pole onto the roof (right) ----
  { const vis = right && t > tEnjoy - 0.2 && t < tStopR + 1.2; CPOLE.visible = CPCAP.visible = vis;
    if (vis) { const roof = 1.66 + bob(t); const dn = sm((t - tEnjoy + 0.1) / 0.8) * (1 - sm((t - tStopR - 0.3) / 0.7)); const bot = lerp(VAL_T, FY + roof, dn);
      CPOLE.position.set(0, (bot + VAL_T) / 2, 5.6); CPOLE.scale.y = Math.max(0.01, VAL_T - bot); CPCAP.position.set(0, bot, 5.6); } }
  // ---- chains (wrong) ----
  { const vis = !right && t > tChains - 0.1 && t < tRel; CHAINS.forEach(c => c.visible = vis);
    if (vis) { const th = TH; const tops = [-1, -1, 1, 1].map(s => { const a = th - s * 0.12; return V3(RR * Math.cos(a), rimY(t), RR * Math.sin(a)); });
      const drop = sm((t - tChains + 0.1) / 1.0);
      CHAINS.forEach((c, k) => { const end = hero.localToWorld(CHAIN_LOC[k].clone()); const e = tops[k].clone().lerp(end, drop); between(c, tops[k], e); c.scale.x = c.scale.z = 1; }); } }
  // ---- rosette, ducks, boy ----
  ROSE.visible = !right && t > tFirst - 0.05; ROSE.scale.setScalar(back(clamp((t - tFirst + 0.05) / 0.35)) || 0.001);
  DUCKS.forEach((d, k) => { const ts = [tShot1, tShot2, tShot3][k]; d.rotation.x = 0; d.rotation.z = 0; const u = !right ? sm((t - ts) / 0.2) : 0; d.rotation.z = 0; d.rotation.x = 1.5 * u; d.position.y = SHELF_Y + (u > 0 && u < 1 ? 0.15 * Math.sin(u * PI) : 0); });
  { const ud = BOY.userData;
    if (!right && t >= tHug) { BOY.position.set(GX - 2.95, 0, 31.6); BOY.rotation.set(0, PI / 2, 0); RIFLE.visible = false; ud.armL.rotation.set(-1.4, 0, 0.5); ud.armR.rotation.set(-1.4, 0, -0.5); ud.HD.rotation.set(0.1, 0, 0.25 * Math.sin(t * 3)); STOOL.position.set(0, -5, 0); }
    else { BOY.position.set(GX - 1.6, 0.45, GZ0 - 1.0); const aim = V3(GX - 5.5, SHELF_Y + 0.4, GZ1 - 2.0); BOY.rotation.set(0, Math.atan2(aim.x - BOY.position.x, aim.z - BOY.position.z), 0); RIFLE.visible = true;
      const up = Math.atan2(aim.y - 1.4, Math.hypot(aim.x - BOY.position.x, aim.z - BOY.position.z));
      const rec = [tShot1, tShot2, tShot3].reduce((s, ts) => s + (t > ts && t < ts + 0.15 ? 1 - (t - ts) / 0.15 : 0), 0);
      RIFLE.rotation.set(-up * 0.9 - rec * 0.15, 0, 0); RIFLE.position.set(0.05, 1.15, 0.2);
      ud.armL.rotation.set(-1.4 - up * 0.5, 0, 0.3); ud.armR.rotation.set(-1.2 - up * 0.5, 0, -0.2); ud.HD.rotation.set(-up * 0.4, 0, 0); STOOL.position.set(GX - 1.6, 0.225, GZ0 - 1.0); }
    // shot puffs
    if (!right) for (const ts of [tShot1, tShot2, tShot3]) { const d = t - ts; if (d > 0 && d < 0.35) { const tip = RIFLE.localToWorld(V3(0, 0.04, 1.3)); puff(tip, 0.35 + d * 2, 0.8 * (1 - d / 0.35), '#fff6d0'); } } }
  // ---- operator ----
  { const ud = OP.userData; const tw = t * 2;
    let rL = [-0.2, 0, -0.25], rR = [-0.2, 0, 0.25], hd = [0, 0, 0], eye = 1, grin = 1;
    if (!right) { const ex = win(t, tOperator - 0.2, tRoof + 0.3, 0.3); eye = 1 + 0.5 * ex; grin = 1 + 0.6 * ex;
      // rub hands, then slam the TURBO button
      if (t < tTurbo - 0.35) { const r = 0.25 * Math.sin(t * 14) * ex; rL = [-1.2, 0, -0.5 + r]; rR = [-1.2, 0, 0.5 + r]; }
      else if (t < tTurbo + 0.6) { const u = clamp((t - tTurbo + 0.35) / 0.35); rR = [lerp(-2.6, -0.9, sm(u)), 0, 0.2]; rL = [-0.6, 0, -0.9]; }
      else { rR = [-0.9, 0, 0.2]; rL = [-0.3, 0, -2.5 + 0.2 * Math.sin(t * 10)]; }
      hd = [0.1 * ex, 0, 0.1 * Math.sin(t * 5) * ex]; }
    else { const dance = win(t, tHonk1 - 0.2, tRide5 - 0.1, 0.3); const lov = win(t, tLoves - 0.2, tRide5, 0.2);
      if (dance > 0) { const b = Math.sin(t * 2 * PI * 168 / 60 / 2); rL = [-0.4, 0, -2.2 - 0.3 * b]; rR = [-0.4, 0, 2.2 - 0.3 * b]; hd = [0, 0, 0.15 * b]; grin = 1.5; eye = 1.2; OP.position.y = 0.06 * Math.abs(b); }
      else OP.position.y = 0;
      if (t > tRide5 - 0.1 && t < tStopR + 0.5) { rR = [-1.1, 0, -0.1]; }
      const thr = win(t, tCandy - 0.9, tCandy + 0.1, 0.2); if (thr > 0) { rR = [lerp(-1.0, -2.9, sm((t - tCandy + 0.9) / 0.5)), 0, 0.3]; }
      const wave = win(t, tGoR, TOTAL, 0.3); if (wave > 0) rR = [-0.2, 0, 2.5 + 0.35 * Math.sin(t * 10)]; }
    ud.armL.rotation.set(...rL); ud.armR.rotation.set(...rR); ud.HD.rotation.set(...hd);
    ud.eyes.forEach(([w, p]) => { w.scale.set(eye, 1.15 * eye, 0.6 * eye); p.position.z = 0.228 + 0.02 * (eye - 1); }); ud.grin.scale.set(grin, grin, 1);
    // look at the car
    BOOTH.updateMatrixWorld(true);
    BOOTH.userData.btn.position.y = 1.38 - (!right && t > tTurbo - 0.02 && t < tTurbo + 0.25 ? 0.06 : 0); }
  // ---- candyfloss ----
  { FLOSS.visible = false;
    if (right && t > tBest - 0.2) { const hand = OP.userData.armR.userData.hand.getWorldPosition(V3()); const aer = HB.localToWorld(AER_TOP.clone());
      const t0 = tCandy - 0.35, t1 = tCandy + 0.35;
      if (t < t0) { FLOSS.position.copy(hand).add(V3(0, 0.1, 0)); FLOSS.scale.setScalar(0.8); FLOSS.rotation.set(0, 0, 0); }
      else if (t < t1) { const k = (t - t0) / (t1 - t0); const p = hand.clone().lerp(aer, sm(k)); p.y += Math.sin(k * PI) * 3.0; FLOSS.position.copy(p); FLOSS.rotation.set(0, 0, k * 2 * PI); FLOSS.scale.setScalar(lerp(0.8, 1, k)); }
      else { const d = t - t1; FLOSS.position.copy(aer).add(V3(0, 0.1 + 0.08 * Math.exp(-d * 5) * Math.cos(d * 22), 0)); FLOSS.quaternion.copy(hero.quaternion); FLOSS.rotateZ(0.1 * Math.sin(d * 10) * Math.exp(-d * 2)); FLOSS.scale.setScalar(1); }
      FLOSS.visible = true; } }
  // ---- crowd idle ----
  CROWD.forEach((p, i) => { p.position.y = 0.03 * Math.abs(Math.sin(t * 3 + i)); const cheer = !right && t > tSwing && t < tExamF ? 1 : 0; p.userData.armR.rotation.z = cheer ? 2.6 + 0.3 * Math.sin(t * 9 + i) : 0.15; p.userData.armL.rotation.z = cheer ? -2.6 - 0.3 * Math.sin(t * 9 + i) : -0.15; });
  // ---- ferris wheel ----
  FWR.rotation.z = -t * 0.12; FW.userData.gond.forEach((g, k) => { const a = k / 16 * 2 * PI - t * 0.12; g.position.set(Math.cos(a) * 15, Math.sin(a) * 15, 0); });
  // wind dust at turbo
  if (!right && rate > 1.5 && t < tRel) for (let k = 0; k < 10; k++) { const ph = ((t * 1.2 + k / 10) % 1); const a = k / 10 * 2 * PI + t; puff(V3(Math.cos(a) * (8.5 + ph * 3), 0.3 + ph * 0.8, Math.sin(a) * (8.5 + ph * 3)), 0.8 + ph, 0.25 * (1 - ph), '#d9cfe8'); }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  scene.background.copy(BG);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && Math.abs(t - tLand) < 0.25) ? 0.08 : (!right && Math.abs(t - tTurbo - 0.1) < 0.2) ? 0.04 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 0.8, 0))), op: project(OP.userData.HD.localToWorld(V3(0, 0.55, 0))), girl: GIRL ? project(GIRL.p.userData.HD.localToWorld(V3(0, 0.5, 0))) : null,
    aer: project(HB.localToWorld(AER_TOP.clone())), boy: project(BOY.userData.HD.localToWorld(V3(0, 0.5, 0))), ramp: project(RAMP.localToWorld(V3(-1.4, 0.1, 0))), space: project(V3(0, 0.3, 5.6)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 520, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function ringAt(p, r, a, b, col = YEL) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 10; ctx.strokeStyle = col; ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, PI * 2); ctx.stroke(); ctx.restore(); }
const PURP = '#6a1b9a';
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('FRIDAY EVENING · THE FAIR', PURP, tFriday - 0.3, tPark - 0.1, 46); P_('THE LAST FREE SPACE', PURP, tLast - 0.15, S('hook1').end + 0.3, 50); ringAt(screen.space, 120, tLast, tLorry + 0.2); }
  if (!right) {
    P_('THE LORRY UNFOLDS…', '#e65100', tThen - 0.1, tPlat - 0.1, 52, iconWarn);
    floatText('PLATFORMS!', W / 2, 760, t, tPlat - 0.05, tHorses - 0.05, 110, YEL, -0.06);
    floatText('HORSES!', W / 2, 760, t, tHorses - 0.05, tLights - 0.05, 120, YEL, 0.06);
    floatText('LIGHTS!', W / 2, 760, t, tLights - 0.05, tIts - 0.05, 120, YEL, -0.06);
    P_('PARKING SPACE: MERRY-GO-ROUND', RED, tIts - 0.05, tAnd - 0.1, 42, iconWarn);
    P_('YOUR CAR IS ON IT', RED, tAnd - 0.05, tWhat - 0.15, 54, iconWarn);
    ringAt(screen.hero, 110, tAnd, tWhat - 0.1);
    P_('GET OFF!', RED, tGet - 0.1, tFull - 0.1, 64);
    P_('FULL THROTTLE!', RED, tFull - 0.05, tOperator - 0.15, 58);
    P_('THE OPERATOR THINKS: NEW ACT!', RED, tOperator - 0.1, tTurbo - 0.1, 42);
    floatText('TURBO!', W / 2, 1480, t, tTurbo - 0.05, tRoof - 0.1, 140, YEL, -0.08);
    P_('THE ROOF GOES UP', RED, tRoof - 0.1, tChains - 0.15, 54);
    P_('THE CHAINS COME DOWN', RED, tChains - 0.1, tSwing - 0.15, 50);
    P_('HIGH OVER THE FAIR', RED, tSwing - 0.1, S('wrong2').end + 0.3, 54);
    ringAt(screen.hero, 90, tSwing + 0.2, tHigh - 0.15);
    P_('THE CHAINS LET GO', RED, tLet - 0.15, tOnto - 0.1, 54);
    ringAt(screen.hero, 80, tFly, tOnto - 0.1);
    P_('TOP SHELF: SHOOTING GALLERY', RED, tOnto - 0.05, tFirst - 0.1, 42);
    floatText('FIRST PRIZE!', W / 2, 760, t, tFirst - 0.05, tBoy - 0.1, 110, YEL, -0.06);
    P_('A LITTLE BOY WINS YOU', RED, tBoy - 0.1, tExamF - 0.25, 50);
    floatText('PING!', W / 2 - 220, 900, t, tShot1, tShot1 + 0.5, 90, '#fff', -0.15);
    floatText('PING!', W / 2, 860, t, tShot2, tShot2 + 0.5, 90, '#fff', 0.1);
    floatText('PING!', W / 2 + 220, 900, t, tShot3, tShot3 + 0.6, 90, '#fff', -0.08);
    bubble('MINE!', screen.boy, tHug + 0.15, tExamF - 0.2, 64);
  } else {
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHand - 0.15, 60, iconCheck);
    P_('HANDBRAKE', GREEN, tHand - 0.1, tWindow - 0.15, 60, iconCheck);
    P_('WINDOW DOWN', GREEN, tWindow - 0.1, tEnjoy - 0.15, 58, iconCheck);
    P_('ENJOY THE RIDE', GREEN, tEnjoy - 0.1, S('right2').end + 0.3, 58, iconHeart);
    P_('UP AND DOWN, LIKE THE HORSES', GREEN, tBobs - 0.1, tGirl - 0.15, 42, iconCheck);
    bubble('HI!', screen.girl, tWaves - 0.3, S('right3').end + 0.4, 60);
    P_('HONK ALONG WITH THE ORGAN', GREEN, tHonkW - 0.1, tLoves - 0.15, 44, iconCheck);
    floatText('HONK!', W / 2 - 150, 760, t, tHonk1 - 0.02, tHonk1 + 0.55, 120, YEL, -0.1);
    floatText('HONK!', W / 2 + 150, 820, t, tHonk2 - 0.02, tHonk2 + 0.55, 120, YEL, 0.1);
    bubble('BRAVO!', screen.op, tLoves - 0.1, tRide5 - 0.1, 64);
    P_('IT STOPS RIGHT AT THE EXIT', GREEN, tRide5 - 0.1, tRamp - 0.15, 46, iconCheck);
    P_('THE RAMP FOLDS DOWN', GREEN, tRamp - 0.1, S('right5').end + 0.3, 50, iconCheck);
    ringAt(screen.ramp, 110, tRamp, S('right5').end + 0.2);
    P_('BEST PASSENGER TONIGHT', GREEN, tBest - 0.1, tGiant - 0.1, 48, iconHeart);
    P_('A GIANT CANDYFLOSS', '#e91e63', tGiant - 0.05, tExam - 0.2, 52, iconHeart);
    ringAt(screen.aer, 80, tCandy + 0.4, tExam - 0.2);
  }
}
window.dbg = { hero, ROT, fT, fR, phiREW };
console.warn('dbg fT', fT.toFixed(3), 'fR', fR.toFixed(3), 'L0', L0.toFixed(2), 'A0', A0.toFixed(3), 'REL', REL.p.x.toFixed(1), REL.p.y.toFixed(1), REL.p.z.toFixed(1));
start(update, hud);
