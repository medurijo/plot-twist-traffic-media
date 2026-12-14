// Episode 109: Sunday morning on a country road. Then a shadow: a hot-air balloon lands right on your roof - and takes off again, with you.
// wrong: get it off! honk, wipers, rev -> the pilot gets a fright, full burner, whoosh, up above the clouds -> too heavy: sandbag, sandbag,
//        your car -> you land on the church spire and become the weathervane.
// right: stay calm, wheels down, handbrake on: you're the anchor -> the balloon can't go up, it bobs above you like a party balloon ->
//        the pilot is lost, you hold your map out of the window: that way! -> drive slowly, the balloon floats behind you to the landing
//        field, kids wave -> the pilot lands: thank you! apple juice + a little balloon for your aerial.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, placeCar, applyCam, blink, hemi, sun, makeWheel, makeLandscape,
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

// ---------------- timing ----------------
const tSun = WT('hook1', 'Sunday'), tCountry = WT('hook1', 'country'), tFields = WT('hook1', 'Fields'), tCows = WT('hook1', 'cows'), tSky = WT('hook1', 'sky');
const tThen = WT('hook2', 'Then'), tShadow = WT('hook2', 'shadow'), tHot = WT('hook2', 'hot'), tLands = WT('hook2', 'lands'), tRoof = WT('hook2', 'roof'),
  tTakes = WT('hook2', 'takes'), tWith = WT('hook2', 'With'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tHonk = WT('wrong1', 'Honk'), tWipers = WT('wrong1', 'Wipers'), tRev = WT('wrong1', 'Rev');
const tPilot = WT('wrong2', 'pilot'), tFright = WT('wrong2', 'fright'), tFull = WT('wrong2', 'Full'), tWhoosh = WT('wrong2', 'Whoosh'), tUp = WT('wrong2', 'Up'),
  tHigher = WT('wrong2', 'higher'), tClouds = WT('wrong2', 'clouds');
const tToo = WT('wrong3', 'Too'), tDrops = WT('wrong3', 'drops'), tSand1 = WT('wrong3', 'Sandbag', 0), tSand2 = WT('wrong3', 'Sandbag', 1), tYourCar = WT('wrong3', 'Your'),
  tLand = WT('wrong3', 'land'), tChurch = WT('wrong3', 'church'), tNow = WT('wrong3', 'Now'), tVane = WT('wrong3', 'weathervane');
const tStay = WT('right2', 'Stay'), tWheels = WT('right2', 'Wheels'), tDown = WT('right2', 'down'), tHand = WT('right2', 'Handbrake'), tNowR = WT('right2', 'Now'), tAnchor = WT('right2', 'anchor');
const tCant = WT('right3', "can't"), tBobs = WT('right3', 'bobs'), tParty = WT('right3', 'party');
const tLost = WT('right4', 'lost'), tSo = WT('right4', 'So'), tMap = WT('right4', 'map'), tWindow = WT('right4', 'window'), tThat = WT('right4', 'That'), tWay = WT('right4', 'way');
const tDrive = WT('right5', 'drive'), tSlowly = WT('right5', 'slowly'), tFloats = WT('right5', 'floats'), tLanding = WT('right5', 'landing'), tKids = WT('right5', 'Kids');
const tPLands = WT('right6', 'lands'), tThank = WT('right6', 'Thank'), tGlass = WT('right6', 'glass'), tJuice = WT('right6', 'juice'), tLittle = WT('right6', 'little'), tAerial = WT('right6', 'aerial');
const tExam = WT('right7', 'Exam');
const isRight = t => t > tRew0 + 0.5;

// ---------------- world ----------------
const BG = new THREE.Color('#8fc8f5');
scene.background = BG.clone(); scene.fog.color.set('#d8ecfa'); scene.fog.near = 260; scene.fog.far = 1100;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const CH = V3(-24, 0, -80);                       // church tower centre
const FIELD = { x0: 6, x1: 44, z0: -74, z1: -28 };  // balloon landing field
makeLandscape({
  avoid: (x, z) => Math.abs(x) < 9 || (x > -16 && x < 24 && z > -95 && z < 70) || (x > FIELD.x0 - 3 && x < FIELD.x1 + 3 && z > FIELD.z0 - 3 && z < FIELD.z1 + 3) || (x > -52 && x < -8 && z > -125 && z < -48) || (x > -34 && x < -5 && z > -4 && z < 44),
  fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 6 || (Math.abs(x - 25) < w / 2 + 20 && Math.abs(z + 50) < d / 2 + 25),
  seed: 109, trees: 1400, near: [40, 0, 300, 300]
});
// road
const asT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5b5e64'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 5000; i++) { const v = 75 + R() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); } }, true);
{ const g = new THREE.PlaneGeometry(7, 520); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 7 / 4, uv.getY(i) * 520 / 4); asT.repeat.set(1, 1);
  const m = new THREE.Mesh(g, L('#ffffff', { map: asT })); m.position.set(0, 0.02, -60); m.receiveShadow = true; scene.add(m); }
{ const mk = L('#f5f5f5', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); const list = [];
  for (let z = 195; z > -315; z -= 6) list.push(z);
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.14, 3).rotateX(-PI / 2), mk, list.length); list.forEach((z, i) => { _m.makeTranslation(0, 0.03, z); im.setMatrixAt(i, _m); }); im.receiveShadow = true; scene.add(im);
  for (const x of [-3.3, 3.3]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 520).rotateX(-PI / 2), mk); e.position.set(x, 0.03, -60); e.receiveShadow = true; scene.add(e); } }
// verge posts
{ const pm = L('#f3f3f3'), rm = L('#e53935'); for (let z = 60; z > -300; z -= 25) for (const x of [-4.4, 4.4]) { if (x > 0 && z < -24 && z > -78) continue;
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.0, 0.14), pm); p.position.set(x, 0.5, z); p.castShadow = true; scene.add(p);
  const r = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.16, 0.15), rm); r.position.set(x, 0.85, z); scene.add(r); } }
const STDm = (c, o = {}) => STD(c, Object.assign({ roughness: 0.7 }, o));
const blackM = STD('#222'), whiteM = STD('#ffffff'), skinM = STD('#f0c39d', { roughness: 0.7 });

// ---------------- cows ----------------
const spotT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#f7f5f0'; c.fillRect(0, 0, w, h); const R = rng(9); c.fillStyle = '#222';
  for (let i = 0; i < 9; i++) { c.beginPath(); const x = R() * w, y = R() * h, r = 14 + R() * 22; for (let k = 0; k < 10; k++) { const a = k / 10 * PI * 2, rr2 = r * (0.7 + R() * 0.5); c.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } c.fill(); } });
const COWS = [];
function cow(x, z, ry) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const bm = STD('#fff', { map: spotT, roughness: 0.8 });
  const add = (geo, mat, px, py, pz, p = g) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  add(new THREE.BoxGeometry(1.0, 0.85, 1.9), bm, 0, 1.15, 0);
  for (const [lx, lz] of [[-0.35, -0.7], [0.35, -0.7], [-0.35, 0.7], [0.35, 0.7]]) add(new THREE.BoxGeometry(0.2, 0.8, 0.2), STD('#f2f0ea'), lx, 0.4, lz);
  const hd = new THREE.Group(); hd.position.set(0, 1.45, -1.0); g.add(hd);
  add(new THREE.BoxGeometry(0.55, 0.55, 0.6), bm, 0, 0, -0.15, hd); add(new THREE.BoxGeometry(0.5, 0.3, 0.2), STD('#f0a7b0'), 0, -0.15, -0.5, hd);
  for (const s of [-1, 1]) { add(new THREE.ConeGeometry(0.06, 0.25, 6), STD('#efe6cf'), s * 0.2, 0.36, -0.1, hd); const e = add(new THREE.SphereGeometry(0.06, 8, 6), blackM, s * 0.2, 0.08, -0.45, hd);
    const ear = add(new THREE.BoxGeometry(0.25, 0.08, 0.14), STD('#333'), s * 0.36, 0.12, -0.05, hd); }
  add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 5), STD('#333'), 0, 0.9, 0.98).rotation.x = 0.3;
  COWS.push({ g, hd, ph: hash(COWS.length) * 6 }); return g;
}
cow(-11, 12, 0.6); cow(-15, 20, -0.4); cow(-19, 9, 1.9); cow(-13, 30, 2.6); cow(-23, 26, 0.2); cow(-26, 15, -1.2);
// pasture fence
{ const wm = STD('#8b5a2b'); for (let z = 1; z < 42; z += 3) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.1, 0.12), wm); p.position.set(-6.5, 0.55, z); p.castShadow = true; scene.add(p); }
  for (const y of [0.55, 0.95]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 41), wm); r.position.set(-6.5, y, 21.5); r.castShadow = true; scene.add(r); } }

// ---------------- village + church ----------------
const CHURCH = new THREE.Group(); CHURCH.position.copy(CH); scene.add(CHURCH);
const wallW = STD('#f1ebde', { roughness: 0.85 }), roofR = STD('#a8442c', { roughness: 0.8 }), copper = STD('#5a9c86', { roughness: 0.6, metalness: 0.2 });
const SPIRE_TOP = 34.0, ROD_TOP = SPIRE_TOP + 1.7;
{ const add = (geo, mat, x, y, z, p = CHURCH) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  add(new THREE.BoxGeometry(5.2, 22, 5.2), wallW, 0, 11, 0);
  add(new THREE.BoxGeometry(5.6, 0.4, 5.6), STD('#d9d0bd'), 0, 22.1, 0);
  const sp = add(new THREE.ConeGeometry(3.7, 12, 4, 1), copper, 0, 22 + 6, 0); sp.rotation.y = PI / 4;
  add(new THREE.BoxGeometry(9, 9, 18), wallW, 0, 4.5, -11.5);
  const sh = new THREE.Shape(); sh.moveTo(-5, 0); sh.lineTo(5, 0); sh.lineTo(0, 5); sh.lineTo(-5, 0);
  const rg = new THREE.ExtrudeGeometry(sh, { depth: 18.4, bevelEnabled: false }); rg.translate(0, 0, -9.2); const r = add(rg, roofR, 0, 9, -11.5);
  const clk = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#f1ebde'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d2b4a'; c.beginPath(); c.arc(128, 128, 110, 0, PI * 2); c.fill(); c.strokeStyle = '#e8c260'; c.lineWidth = 8; c.stroke();
    c.fillStyle = '#e8c260'; for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; c.fillRect(128 + Math.cos(a) * 88 - 5, 128 + Math.sin(a) * 88 - 5, 10, 10); }
    c.strokeStyle = '#e8c260'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(128, 128); c.lineTo(128, 60); c.moveTo(128, 128); c.lineTo(175, 128); c.stroke(); });
  for (const [rx, x, z] of [[0, 0, 2.61], [PI / 2, 2.61, 0], [-PI / 2, -2.61, 0]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), L('#fff', { map: clk })); p.position.set(x, 18, z); p.rotation.y = rx; CHURCH.add(p); }
  const winT = canvasTex(64, 128, (c, w, h) => { c.fillStyle = '#2b3b55'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, 30); c.arc(32, 32, 32, PI, 0); c.lineTo(w, h); c.fill(); });
  for (const z of [-5, -9, -13, -17]) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.6), new THREE.MeshLambertMaterial({ map: winT, transparent: true })); p.position.set(s * 4.52, 4.8, z); p.rotation.y = s * PI / 2; CHURCH.add(p); }
  const door = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 3.0), L('#6d4a2b')); door.position.set(0, 1.5, 2.61); CHURCH.add(door);
  add(new THREE.CylinderGeometry(0.06, 0.06, ROD_TOP - SPIRE_TOP + 0.3, 6), STD('#2b2b2b', { metalness: 0.6 }), 0, (SPIRE_TOP + ROD_TOP) / 2 - 0.15, 0);
  add(new THREE.SphereGeometry(0.18, 12, 8), STD('#e8c260', { metalness: 0.7, roughness: 0.3 }), 0, SPIRE_TOP + 0.3, 0);
}
// N/E/S/W cross
const NESW = new THREE.Group(); NESW.position.set(CH.x, SPIRE_TOP + 0.85, CH.z); scene.add(NESW);
{ const gm = STD('#e8c260', { metalness: 0.7, roughness: 0.3 });
  for (const a of [0, PI / 2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.05, 0.05), gm); b.rotation.y = a; NESW.add(b); }
  [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['W', -1, 0]].forEach(([l, x, z]) => { const tx = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#e8c260'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(l, 32, 34); });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true })); s.scale.setScalar(0.55); s.position.set(x * 1.25, 0.05, z * 1.25); NESW.add(s); }); }
// rooster vane
const ROOSTER = new THREE.Group(); scene.add(ROOSTER);
{ const rt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8c260'; c.beginPath();
    c.moveTo(70, 200); c.lineTo(190, 200); c.lineTo(205, 150); c.quadraticCurveTo(240, 70, 215, 30); c.quadraticCurveTo(190, 80, 175, 110); c.lineTo(110, 115);
    c.quadraticCurveTo(100, 70, 90, 50); c.lineTo(96, 38); c.lineTo(80, 30); c.lineTo(82, 18); c.lineTo(66, 22); c.quadraticCurveTo(48, 30, 52, 56); c.lineTo(30, 66); c.lineTo(54, 72); c.quadraticCurveTo(50, 120, 70, 200); c.fill();
    c.fillStyle = '#7a5a1a'; c.beginPath(); c.arc(66, 46, 5, 0, PI * 2); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshStandardMaterial({ map: rt, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.5, roughness: 0.35 })); m.userData.noAO = true; ROOSTER.add(m); }
// village houses
{ const wallC = ['#f3d9a4', '#efb8a0', '#cfe0e8', '#f6ead2', '#c9dcb8', '#f2c4c4'], R = rng(77);
  const winT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#3c5468'; c.fillRect(30, 26, 68, 76); c.fillStyle = '#f5efe3'; c.fillRect(61, 26, 6, 76); c.fillRect(30, 60, 68, 6); });
  const H2 = [[-38, -66, 0.2], [-40, -92, -0.1], [-36, -108, 0.4], [-14, -112, 0.1], [-12, -60, -0.2], [-44, -78, 1.2], [-26, -116, 0.0], [-16, -96, 1.5]];
  H2.forEach(([x, z, ry], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); const hh = 5 + R() * 2.5, w = 7 + R() * 2, d = 6;
    const wt = winT.clone(); wt.needsUpdate = true; wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(w / 3, hh / 3);
    const mt = L(wallC[i % wallC.length], { map: wt }); const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), mt); b.position.y = hh / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.4, 0); sh.lineTo(w / 2 + 0.4, 0); sh.lineTo(0, 3); sh.lineTo(-w / 2 - 0.4, 0);
    const rg = new THREE.ExtrudeGeometry(sh, { depth: d + 0.6, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.6) / 2); const r = new THREE.Mesh(rg, roofR); r.position.y = hh; r.castShadow = true; g.add(r); }); }

// ---------------- landing field ----------------
{ const fm = L('#a7dd6a', { map: null, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(FIELD.x1 - FIELD.x0, FIELD.z1 - FIELD.z0).rotateX(-PI / 2), fm); f.position.set((FIELD.x0 + FIELD.x1) / 2, 0.04, (FIELD.z0 + FIELD.z1) / 2); f.receiveShadow = true; scene.add(f);
  const xm = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  for (const a of [PI / 4, -PI / 4]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 12).rotateX(-PI / 2), xm); p.rotation.y = a; p.position.set(24, 0.06, -50); p.receiveShadow = true; scene.add(p); }
  const wm = STD('#8b5a2b'); for (let z = FIELD.z1; z >= FIELD.z0; z -= 3) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.0, 0.12), wm); p.position.set(5.6, 0.5, z); p.castShadow = true; scene.add(p); }
  for (const y of [0.5, 0.88]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, FIELD.z1 - FIELD.z0), wm); r.position.set(5.6, y, (FIELD.z0 + FIELD.z1) / 2); r.castShadow = true; scene.add(r); }
  // sign
  const st = canvasTex(1024, 320, (c, w, h) => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1e6fff'; c.lineWidth = 18; c.strokeRect(9, 9, w - 18, h - 18);
    c.fillStyle = '#1b2a4a'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BALLOON', w / 2, 105, w - 80); c.fillText('LANDING FIELD', w / 2, 225, w - 80); });
  const sg = new THREE.Group(); sg.position.set(7.0, 0, -28.5); sg.rotation.y = -0.55; scene.add(sg);
  const sb = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), L('#fff', { map: st })); sb.position.y = 2.2; sg.add(sb);
  const back_ = new THREE.Mesh(new THREE.BoxGeometry(4.3, 1.4, 0.08), STD('#ddd')); back_.position.set(0, 2.2, -0.06); back_.castShadow = true; sg.add(back_);
  for (const x of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), STD('#777')); p.position.set(x, 1.1, -0.1); p.castShadow = true; sg.add(p); }
  // windsock
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 6, 6), STD('#ddd')); pole.position.set(36, 3, -36); pole.castShadow = true; scene.add(pole);
  const sockT = canvasTex(128, 32, (c, w, h) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#fff' : '#ff6d00'; c.fillRect(i * 32, 0, 32, h); } });
  const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.2, 2.4, 12, 1, true), STD('#fff', { map: sockT, side: THREE.DoubleSide })); sock.rotation.z = PI / 2 - 0.2; sock.position.set(34.8, 5.6, -36); sock.castShadow = true; scene.add(sock);
}
// ---------------- people ----------------
function person(shirt, hair, scale = 1) {
  const g = new THREE.Group(); const sm = STD(shirt, { roughness: 0.6 });
  for (const x of [-0.14, 0.14]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 8), STD('#37474f')); l.position.set(x, 0.43, 0); g.add(l); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.75, 12), sm); b.position.y = 1.22; g.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), skinM); hd.position.y = 1.86; g.add(hd);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 8, 0, PI * 2, 0, PI / 2), STD(hair)); hr.position.y = 1.9; hr.rotation.x = -0.25; g.add(hr);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), blackM); e.position.set(s * 0.09, 1.9, 0.23); g.add(e); }
  const mo = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD('#7a1f1f')); mo.position.set(0, 1.76, 0.23); mo.scale.set(1.3, 0.6, 0.5); g.add(mo); g.userData.mouth = mo;
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.32, 1.5, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.65, 8), sm); a.position.y = -0.32; p.add(a);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), skinM); hnd.position.y = -0.66; p.add(hnd); return p; });
  g.userData.arms = arms; g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
const KIDS = [['#e53935', '#4e342e', 7.2, -53.5], ['#ffd60a', '#212121', 8.4, -55.2], ['#2e7d32', '#c58b3c', 7.0, -57.0], ['#8e24aa', '#4e342e', 8.6, -58.6], ['#ff6d00', '#212121', 7.3, -60.3]]
  .map(([c, h, x, z], i) => { const p = person(c, h, 0.62 + 0.06 * (i % 2)); p.position.set(x, 0.04, z); p.rotation.y = -1.25; p.userData.ph = i * 1.3; return p; });

// ---------------- clouds ----------------
const cloudT = canvasTex(256, 160, (c, w, h) => { const R = rng(5); for (let i = 0; i < 14; i++) { const x = 40 + R() * 176, y = 70 + R() * 40, r = 24 + R() * 36;
  const g = c.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, 'rgba(255,255,255,0.95)'); g.addColorStop(0.7, 'rgba(250,252,255,0.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); } });
const CLOUDS = [];
{ const R = rng(21); for (let i = 0; i < 46; i++) { const x = -70 + R() * 120, z = -150 + R() * 190, y = 50 + R() * 12;
  const m = new THREE.SpriteMaterial({ map: cloudT, transparent: true, depthWrite: false, fog: false, opacity: 0.9 }); const s = new THREE.Sprite(m); const sz = 16 + R() * 14; s.scale.set(sz, sz * 0.62, 1); s.position.set(x, y, z); scene.add(s); CLOUDS.push(s); } }

// ---------------- balloon ----------------
const BAL = new THREE.Group(); scene.add(BAL);          // origin = basket bottom centre
const BTILT = new THREE.Group(); BAL.add(BTILT);
const wickerT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#b27a3e'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 16) { c.fillStyle = ((x + y) / 8) % 2 ? '#c88f4e' : '#9a6631'; c.fillRect(x + ((y / 8) % 2) * 8, y, 12, 6); } }, true);
wickerT.repeat.set(2, 2);
const wickerM = STD('#ffffff', { map: wickerT, roughness: 0.9, side: THREE.DoubleSide });
const BW = 1.36, BHT = 1.1;
{ const b = new THREE.Mesh(new THREE.BoxGeometry(BW, BHT, BW), [wickerM, wickerM, new THREE.MeshBasicMaterial({ visible: false }), wickerM, wickerM, wickerM]); b.position.y = BHT / 2; b.castShadow = b.receiveShadow = true; BTILT.add(b);
  const lm = STD('#5a3a22', { roughness: 0.6 });
  for (const [w, d, x, z] of [[BW + 0.1, 0.1, 0, BW / 2], [BW + 0.1, 0.1, 0, -BW / 2], [0.1, BW + 0.1, BW / 2, 0], [0.1, BW + 0.1, -BW / 2, 0]]) { const r = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, d), lm); r.position.set(x, BHT, z); r.castShadow = true; BTILT.add(r); } }
// burner frame
const steelM = STD('#9aa1ab', { metalness: 0.8, roughness: 0.3 });
function rodMesh(r, mat) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 6), mat); m.castShadow = true; return m; }
function rodTo(m, a, b) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.set(1, Math.max(l, 0.001), 1); }
const BURN_Y = 2.75;
for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const m = rodMesh(0.025, steelM); BTILT.add(m); rodTo(m, V3(x * 0.6, BHT, z * 0.6), V3(x * 0.25, BURN_Y - 0.1, z * 0.25)); }
{ const bx = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.22, 0.42, 12), steelM); bx.position.y = BURN_Y; bx.castShadow = true; BTILT.add(bx); }
// envelope
const ENV_Y = 4.6;
const envPts = [[1.5, 0], [2.4, 1.5], [4.2, 3.5], [6.2, 6], [7.6, 9], [8.1, 11.5], [7.8, 14], [6.6, 16], [4.6, 17.4], [2.3, 18.2], [0.01, 18.5]].map(([r, y]) => new THREE.Vector2(r, y));
const envT = canvasTex(1024, 512, (c, w, h) => { const cols = ['#e53935', '#ffd60a', '#e53935', '#ffffff', '#e53935', '#ffd60a', '#e53935', '#ffffff', '#e53935', '#ffd60a', '#e53935', '#ffffff'];
  cols.forEach((col, i) => { c.fillStyle = col; c.fillRect(i * w / 12, 0, w / 12 + 1, h); });
  c.fillStyle = '#1e5bd8'; c.fillRect(0, h * 0.30, w, h * 0.09); c.fillStyle = '#ffffff'; for (let i = 0; i < 24; i++) { c.beginPath(); const x = (i + 0.5) * w / 24, y = h * 0.345; for (let k = 0; k < 10; k++) { const a = -PI / 2 + k * PI / 5, r = k % 2 ? 7 : 16; c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.fill(); }
  c.fillStyle = '#b71c1c'; c.fillRect(0, h * 0.93, w, h * 0.07); });
const envM = STD('#ffffff', { map: envT, roughness: 0.6, side: THREE.DoubleSide });
const ENV = new THREE.Mesh(new THREE.LatheGeometry(envPts, 36), envM); ENV.position.y = ENV_Y; ENV.castShadow = true; ENV.receiveShadow = true; BTILT.add(ENV);
// load lines
for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + PI / 8; const top = V3(Math.cos(a) * 1.5, ENV_Y, Math.sin(a) * 1.5); const cx = Math.sign(Math.cos(a)) * 0.62, cz = Math.sign(Math.sin(a)) * 0.62;
  const m = rodMesh(0.018, STD('#4a3a2a')); BTILT.add(m); rodTo(m, V3(cx, BHT, cz), top); }
// flame
const flM = [new THREE.SpriteMaterial({ map: glowT, color: '#ff8a1c', transparent: true, depthWrite: false, toneMapped: false, opacity: 0 }), new THREE.SpriteMaterial({ map: glowT, color: '#fff1a0', transparent: true, depthWrite: false, toneMapped: false, opacity: 0 })];
const FL = flM.map((m, i) => { const s = new THREE.Sprite(m); s.position.y = BURN_Y + 0.6; BTILT.add(s); return s; });
const flLight = new THREE.PointLight('#ffa040', 0, 14, 1.5); flLight.position.y = BURN_Y + 0.8; BTILT.add(flLight);
// sandbags
const sackM = STD('#c9b48a', { roughness: 0.95 });
const SACKS = [-1, 1].map(s => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), sackM); m.scale.set(1.3, 1.75, 1.3); m.castShadow = true; g.add(m);
  const tie = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 8), STD('#8b6a3a')); tie.position.y = 0.3; g.add(tie); const str = rodMesh(0.012, STD('#4a3a2a')); str.position.y = 0.55; str.scale.y = 0.5; g.add(str);
  g.position.set(s * (BW / 2 + 0.24), 0.5, 0.1); BTILT.add(g); return { g, s, local: g.position.clone() }; });
// pilot
const PIL = new THREE.Group(); BTILT.add(PIL);
const leather = STD('#7b4a2a', { roughness: 0.55 }), capM = STD('#5d3a22', { roughness: 0.5 }), brass = STD('#d6a84a', { metalness: 0.8, roughness: 0.3 });
const P = {};
{ const add = (geo, mat, x, y, z, p = PIL) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  add(new THREE.CylinderGeometry(0.32, 0.36, 1.05, 14), leather, 0, 1.05, 0);
  add(new THREE.TorusGeometry(0.24, 0.08, 8, 16), STD('#d32f2f'), 0, 1.58, 0).rotation.x = PI / 2;
  const scarf = add(new THREE.BoxGeometry(0.14, 0.5, 0.05), STD('#d32f2f'), 0.12, 1.35, 0.34); scarf.rotation.z = 0.2; P.scarf = scarf;
  const HEAD = new THREE.Group(); HEAD.position.set(0, 1.92, 0); PIL.add(HEAD); P.head = HEAD;
  add(new THREE.SphereGeometry(0.3, 20, 16), skinM, 0, 0, 0, HEAD);
  const cap = add(new THREE.SphereGeometry(0.32, 20, 10, 0, PI * 2, 0, PI / 2), capM, 0, 0.05, -0.01, HEAD); cap.scale.set(1, 0.95, 1.03); P.cap = cap;
  for (const s of [-1, 1]) { const f = add(new THREE.BoxGeometry(0.06, 0.26, 0.16), capM, s * 0.3, -0.06, 0.0, HEAD); }
  P.gog = [-1, 1].map(s => { const r = add(new THREE.TorusGeometry(0.085, 0.025, 8, 16), brass, s * 0.11, 0.22, 0.24, HEAD); r.rotation.x = -0.45; const l = add(new THREE.CircleGeometry(0.075, 16), STD('#8fd3ff', { metalness: 0.4, roughness: 0.1 }), s * 0.11, 0.222, 0.25, HEAD); l.rotation.x = -0.45; return [r, l]; });
  add(new THREE.BoxGeometry(0.42, 0.035, 0.03), STD('#5d3a22'), 0, 0.22, 0.22, HEAD).rotation.x = -0.45;
  P.eyes = [-1, 1].map(s => { const e = add(new THREE.SphereGeometry(0.075, 14, 10), whiteM, s * 0.11, 0.04, 0.25, HEAD); e.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.038, 10, 8), STD('#1a1a1a'), s * 0.11, 0.04, 0.3, HEAD); return { e, p, x: s * 0.11 }; });
  P.brows = [-1, 1].map(s => { const b = add(new THREE.BoxGeometry(0.12, 0.03, 0.03), STD('#8a4a1f'), s * 0.11, 0.13, 0.27, HEAD); return b; });
  add(new THREE.SphereGeometry(0.075, 12, 10), STD('#f2a48a'), 0, -0.05, 0.3, HEAD);
  const mus = STD('#c0662b', { roughness: 0.7 });
  for (const s of [-1, 1]) { const m = add(new THREE.SphereGeometry(1, 12, 8), mus, s * 0.12, -0.13, 0.27, HEAD); m.scale.set(0.15, 0.05, 0.06); m.rotation.z = -s * 0.35;
    const c2 = add(new THREE.SphereGeometry(0.05, 10, 8), mus, s * 0.26, -0.06, 0.24, HEAD); }
  P.mouth = add(new THREE.SphereGeometry(0.06, 12, 8), STD('#5d1a1a'), 0, -0.21, 0.26, HEAD); P.mouth.scale.set(1.3, 0.35, 0.5);
  P.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.38, 1.42, 0); PIL.add(p); add(new THREE.CylinderGeometry(0.085, 0.075, 0.66, 8), leather, 0, -0.33, 0, p);
    const hnd = add(new THREE.SphereGeometry(0.095, 10, 8), STD('#5d3a22'), 0, -0.68, 0, p); p.userData.hand = hnd; return p; });
}
// ropes between basket and car (4) and the falling rope stubs
const ROPES = [0, 1, 2, 3].map(() => { const m = rodMesh(0.025, STD('#e8d9b0', { roughness: 0.9 })); scene.add(m); return m; });
const BCORN = [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]];
const CCORN = [[-0.55, -0.35], [0.55, -0.35], [-0.55, 0.45], [0.55, 0.45]];

// ---------------- hero ----------------
const hero = makeCar('#1e6fff');
hero.userData.bodyG.children[1].material.color.set('#2c4458');
const HB = hero.userData.bodyG;
// thin aerial
const AER_TIP = V3(0.45, 2.55, 0.62);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.95, 5), STD('#26282c')); a.position.set(0.45, 1.6 + 0.475, 0.62); a.castShadow = true; HB.add(a); }
// wipers
const WIP = [];
{ const WG = new THREE.Group(); const X = V3(1, 0, 0), Y = V3(0, 0.764, 0.645).normalize(), Z = X.clone().cross(Y);
  WG.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z)); WG.position.set(0, 1.0, -1.13).add(V3(0, 0.645, -0.764).multiplyScalar(0.1)); HB.add(WG);
  const wm = STD('#dfe3e8', { roughness: 0.5 });
  for (const x of [-0.6, 0.12]) { const p = new THREE.Group(); p.position.set(x, 0, 0); WG.add(p); const a = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.035, 0.035), wm); a.position.x = 0.37; p.add(a);
    const bl = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.05, 0.05), STD('#2a2a2a')); bl.position.set(0.42, 0, -0.03); p.add(bl); p.rotation.z = 0.06; WIP.push(p); } }
// driver arm + map
const ARM = new THREE.Group(); HB.add(ARM);
{ const sl = STD('#f4f4f4'); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 8), sl); a.rotation.z = PI / 2 - 0.35; a.position.set(-1.12, 1.33, -0.35); ARM.add(a);
  const mapT = canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#f3ecd6'; c.fillRect(0, 0, w, h); c.fillStyle = '#a7d47a'; c.fillRect(20, 20, 200, 150); c.fillRect(300, 210, 190, 150); c.fillStyle = '#8fc4f0'; c.beginPath(); c.ellipse(390, 90, 80, 50, 0.3, 0, PI * 2); c.fill();
    c.strokeStyle = '#d32f2f'; c.lineWidth = 10; c.beginPath(); c.moveTo(0, 300); c.bezierCurveTo(150, 250, 250, 220, 512, 120); c.stroke(); c.strokeStyle = '#555'; c.lineWidth = 6; c.beginPath(); c.moveTo(250, 0); c.lineTo(230, 384); c.stroke();
    c.strokeStyle = '#d32f2f'; c.lineWidth = 14; c.beginPath(); c.moveTo(380, 260); c.lineTo(440, 320); c.moveTo(440, 260); c.lineTo(380, 320); c.stroke();
    c.strokeStyle = 'rgba(0,0,0,0.25)'; c.lineWidth = 3; for (const x of [128, 256, 384]) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.beginPath(); c.moveTo(0, 192); c.lineTo(w, 192); c.stroke(); });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.68), STD('#fff', { map: mapT, side: THREE.DoubleSide, roughness: 0.8 })); mp.position.set(-1.5, 1.6, -0.35); mp.rotation.set(0, -2.62, 0.1); mp.castShadow = true; ARM.add(mp); ARM.userData.map = mp; }
// juice glass
const JUICE = new THREE.Group(); scene.add(JUICE);
{ const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.26, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#e8f4ff', transparent: true, opacity: 0.35, roughness: 0.05, side: THREE.DoubleSide })); gl.position.y = 0.13; gl.userData.noAO = true; JUICE.add(gl);
  const ju = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.085, 0.2, 16), STD('#ffb300', { emissive: '#7a4a00', emissiveIntensity: 0.3, roughness: 0.3 })); ju.position.y = 0.1; JUICE.add(ju);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.36, 6), STD('#e53935')); st.position.set(0.03, 0.26, 0); st.rotation.z = -0.25; JUICE.add(st);
  const ap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), STD('#7cc242')); ap.position.set(-0.1, 0.25, 0); JUICE.add(ap); JUICE.scale.setScalar(1.6); }
// mini balloon
const MINI = new THREE.Group(); scene.add(MINI);
{ const e = new THREE.Mesh(new THREE.LatheGeometry(envPts, 24), envM); e.scale.setScalar(0.06); e.position.y = 0.2; MINI.add(e);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.1), STD('#b27a3e')); b.position.y = 0.04; MINI.add(b); MINI.traverse(o => o.isMesh && (o.castShadow = true)); }
const STRING = rodMesh(0.006, STD('#fafafa')); scene.add(STRING);

// ---------------- puffs ----------------
const PUFFS = [];
function puff(t0, p, n, col, size, spread = 1.4, up = 1.0, right = null) { const R = rng(Math.round(t0 * 100)); for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s);
  const a = R() * PI * 2; PUFFS.push({ s, t0, right, p: p.clone(), d: V3(Math.cos(a) * spread * (0.4 + R()), up * (0.3 + R() * 0.8), Math.sin(a) * spread * (0.4 + R())), size: size * (0.7 + R() * 0.6) }); } }

// ---------------- motion ----------------
const HX = 1.8;
const zHook = mono([[0, 46], [tThen, 12], [tLands - 0.5, 1.0], [tLands - 0.05, 0]]);
const zR5 = mono([[tDrive - 0.1, 0], [tSlowly, -2], [tKids - 0.2, -42], [tKids + 0.5, -46]]);
const carZ = t => !isRight(t) ? zHook(t) : (t < tDrive ? 0 : zR5(t));
const ROOF = 1.6;
// descent offsets (basket bottom relative to the roof point) before landing
const dX = mono([[0, 30], [tThen, 15], [tHot, 7.5], [tLands - 0.35, 0.8], [tLands, 0]]);
const dY = mono([[0, 70], [tThen, 22], [tHot, 9], [tLands - 0.35, 1.2], [tLands, 0]]);
const dZ = mono([[0, 34], [tThen, 18], [tHot, 8.5], [tLands - 0.35, 0.8], [tLands, 0]]);
// wrong: basket height + drift
const yW = mono([[tTakes, ROOF], [tTakes + 0.45, ROOF + 1.2], [tWith + 0.4, 5.0], [tWhat + 0.6, 6.6], [tRev + 0.6, 8.0], [tWhoosh - 0.1, 9.0], [tWhoosh + 0.5, 18], [tClouds, 82], [tToo + 0.6, 84], [tYourCar, 85]]);
const xW = mono([[tWhoosh, HX], [tClouds, -10], [tYourCar - 0.4, CH.x]]);
const zW = mono([[tWhoosh, 0], [tClouds, -46], [tYourCar - 0.4, CH.z]]);
const ROPE_W = 1.2;
// right: rope length + bob
const ropeR = mono([[tStay - 0.2, 0], [tStay + 0.45, 1.0], [tBobs - 0.5, 1.0], [tBobs + 0.7, 7.5]]);
const carLiftR = mono([[tStay - 0.1, 0], [tStay + 0.5, 0.5], [tWheels + 0.1, 0.5], [tDown + 0.05, 0]]);
const TETHER = 7.5;
const LANDP = V3(11.5, 0.04, -47.5);
let BP = V3(0, 0, 0), BQ = 0, carHang = false;
function state(t) {
  const right = isRight(t); const cz = carZ(t);
  const roofW = V3(HX, ROOF, cz + 0.06);
  const st = { car: { x: HX, y: 0, z: cz, h: 0, rx: 0, rz: 0, hang: false }, bp: null, rope: 0, tilt: [0, 0], ropeMode: 'corners' };
  if (!right) {
    if (t < tLands) { st.bp = V3(roofW.x + dX(t), roofW.y + dY(t), roofW.z + dZ(t)); st.tilt = [0.06 * Math.sin(t * 0.9), 0.05 * Math.sin(t * 0.7 + 1)]; return st; }
    if (t < tTakes) { st.bp = roofW.clone(); return st; }
    if (t < tYourCar) {
      const y = yW(t); const x = t < tWhoosh ? HX : xW(t), z = t < tWhoosh ? 0 : zW(t);
      st.rope = clamp((y - ROOF) / 1.2, 0, 1) * ROPE_W; st.bp = V3(x, y, z + 0.06);
      const cy = y - st.rope - ROOF;
      if (cy > 0.001) { st.car = { x, y: cy, z, h: 0.12 * Math.sin(t * 0.8), rx: 0.05 * Math.sin(t * 1.7) + (t > tRev && t < tRev + 1.2 ? 0.08 * Math.sin((t - tRev) * 18) : 0), rz: 0.06 * Math.sin(t * 1.3), hang: true }; }
      st.tilt = [0.03 * Math.sin(t * 1.1), 0.03 * Math.sin(t * 0.9)];
      if (t > tFright && t < tFright + 0.6) st.bp.y += 0.25 * Math.sin((t - tFright) * 30) * (1 - (t - tFright) / 0.6);
      return st; }
    // released: balloon rises, car falls onto the spire
    const a = t - tYourCar; st.bp = V3(CH.x + a * 1.5, yW(tYourCar) + 8 * easeOut(a / 3) + a * 1.2, CH.z - a * 0.8 + 0.06);
    const tl = tLand + 0.05, y0 = yW(tYourCar) - ROPE_W - ROOF, y1 = ROD_TOP - 0.32;
    if (t < tl) { const u = clamp((t - tYourCar) / (tl - tYourCar)); st.car = { x: CH.x, y: lerp(y0, y1, u * u), z: CH.z, h: 0.3 * u, rx: 0.15 * Math.sin(u * 7), rz: 0.1 * u, hang: true }; }
    else { const w = t - tl; const spin = w < 1.4 ? 0.3 + 0.6 * Math.sin(w * 5) * Math.exp(-w * 1.5) : 0.3 + (w - 1.4) * 1.0 + 0.9 * Math.pow(Math.max(0, w - 1.4), 2) * 0.6;
      st.car = { x: CH.x, y: y1 - 0.06 * Math.exp(-w * 4) * Math.cos(w * 20), z: CH.z, h: spin, rx: 0.12 * Math.sin(w * 7) * Math.exp(-w * 1.2) + 0.03 * Math.sin(w * 2.3), rz: 0.1 * Math.sin(w * 6 + 1) * Math.exp(-w * 1.0) + 0.03 * Math.sin(w * 1.9), hang: true }; }
    st.ropeMode = 'loose'; return st;
  }
  // right branch
  if (t < tStay - 0.2) { st.bp = roofW.clone(); return st; }
  const lift = carLiftR(t); st.car.y = lift; if (lift > 0.01) { st.car.rx = -0.06 * lift; st.car.hang = true; }
  if (t < tPLands - 0.9) {
    const rope = ropeR(t); st.rope = rope;
    const bob = ramp(t, tBobs - 0.4, tBobs + 0.6);
    const strain = t < tBobs ? 0.18 * Math.sin(t * 9) * ramp(t, tStay + 0.4, tStay + 0.8) : 0;
    let ox = (1.2 * Math.sin(t * 1.3) + 0.4 * Math.sin(t * 2.9)) * bob, oz = 0.8 * Math.sin(t * 1.05 + 1) * bob;
    let base = V3(HX, ROOF + lift, cz + 0.06);
    if (t > tDrive) { const lag = carZ(t - 0.9); oz += (lag - cz) * 0.8 + 2.2 * ramp(t, tDrive, tDrive + 1.2); }
    const L_ = rope * (1 - 0.04 * bob);
    st.bp = V3(base.x + ox, base.y + Math.sqrt(Math.max(0, L_ * L_ - ox * ox - oz * oz)) + strain, base.z + oz);
    if (t > tDrive) { const k = ramp(t, tDrive, tDrive + 1.2); st.bp.y = lerp(st.bp.y, base.y + rope * 0.92, k); }
    st.tilt = [0.08 * Math.sin(t * 1.4) * bob, 0.08 * Math.sin(t * 1.2 + 2) * bob];
    st.ropeMode = rope > 1.5 ? 'tether' : 'corners'; if (rope > 1.05 && rope < 1.5) st.ropeMode = 'tether';
    return st; }
  // landing in the field
  const p0 = state(tPLands - 0.901).bp; const u = ramp(t, tPLands - 0.9, tPLands + 0.1);
  st.bp = V3(lerp(p0.x, LANDP.x, u), lerp(p0.y, LANDP.y, Math.pow(u, 0.8)), lerp(p0.z, LANDP.z, u)); st.bp.y += 2.0 * Math.sin(PI * u) * (1 - u);
  st.tilt = [0.05 * Math.sin(t * 1.4) * (1 - u), 0];
  st.ropeMode = 'none'; return st;
}

// ---------------- camera ----------------
const A = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(HX, 0, 0);
const HC = (off, look, fov = 40) => () => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const BC = (off, look, fov = 40) => () => [V3(BP.x + off[0], BP.y + off[1], BP.z + off[2]), V3(BP.x + look[0], BP.y + look[1], BP.z + look[2]), fov];
const LB = (p, fov = 44, dy = 0) => () => [V3(...p), V3(BP.x, BP.y + dy, BP.z), fov];
const TIP = V3(CH.x, ROD_TOP, CH.z);
const camKeys = [
  // hook: country road
  [0.0, HC([2.2, 3.4, 12], [-1.2, 1.2, -24], 46)],
  [tFields - 0.35, HC([2.0, 3.2, 11], [-1.4, 1.3, -24], 46)],
  ...cut(tFields - 0.3, A([-4.6, 3.2, 21], [-12, 1.2, 13.5], 44)),
  [tSky - 0.1, A([-4.6, 3.4, 20.5], [-12, 2.4, 12.5], 44)],
  ...cut(tThen - 0.25, HC([4.5, 11, -15], [0, 0.5, 4], 44)),
  [tHot - 0.3, HC([4.2, 10.5, -14], [0, 0.6, 4], 44)],
  ...cut(tHot - 0.25, A([-1.6, 1.0, -13], [6.0, 9.0, 8.0], 52)),
  [tLands - 0.35, A([-1.5, 1.0, -12.5], [3.0, 4.5, 2.0], 52)],
  ...cut(tLands - 0.3, A([6.0, 3.0, -8.5], [1.8, 2.3, 0], 40)),
  [tTakes - 0.25, A([5.8, 3.0, -8.2], [1.8, 2.4, 0], 40)],
  ...cut(tTakes - 0.2, A([19, 4.0, -43], [1.8, 12.5, 0], 46)),
  [S('hook2').end + 0.8, A([19, 4.2, -42], [1.8, 14.0, 0], 46)],
  // wrong
  ...cut(tGet - 0.3, HC([3.4, 0.6, -10.5], [0, 1.6, 0], 44)),
  [tRev - 0.3, HC([3.3, 0.6, -10.2], [0, 1.6, 0], 44)],
  ...cut(tRev - 0.25, HC([10.5, -0.8, -3.5], [0, 0.9, 0], 40)),
  [S('wrong1').end + 0.25, HC([10.3, -0.8, -3.3], [0, 0.9, 0], 40)],
  ...cut(tPilot - 0.15, BC([1.2, 2.0, -5.0], [0, 1.85, 0], 40)),
  [tFull, BC([1.1, 2.0, -4.8], [0, 1.85, 0], 40)],
  ...cut(tFull + 0.05, BC([3, -4, -13], [0, 4.0, 0], 50)),
  [tWhoosh - 0.15, BC([3, -4, -13], [0, 4.5, 0], 50)],
  ...cut(tWhoosh - 0.1, LB([9, 1.8, -24], 50, 4)),
  [tHigher - 0.3, LB([9, 1.8, -24], 50, 4)],
  ...cut(tHigher - 0.25, BC([9, 6, -24], [0, 2.5, 0], 46)),
  [S('wrong2').end + 0.15, BC([9, 6, -23], [0, 3.5, 0], 46)],
  ...cut(tToo - 0.15, BC([1.4, 2.0, -4.8], [0, 1.8, 0], 40)),
  [tDrops - 0.25, BC([1.3, 2.0, -4.6], [0, 1.8, 0], 40)],
  ...cut(tDrops - 0.2, BC([5, 1.0, -12], [0, -0.8, 0], 46)),
  [tYourCar - 0.1, BC([5, 1.0, -12], [0, -1.5, 0], 46)],
  ...cut(tYourCar - 0.05, BC([3.0, 3.5, -6.5], [0, -5.0, 0], 50)),
  [tLand - 0.55, BC([3.0, 3.5, -6.5], [0, -7.0, 0], 50)],
  ...cut(tLand - 0.5, A([CH.x + 9, 31, CH.z - 15], [CH.x, 38.5, CH.z], 48)),
  [tNow - 0.3, A([CH.x + 9, 31.5, CH.z - 14.5], [CH.x, 36.5, CH.z], 48)],
  ...cut(tNow - 0.25, A([CH.x + 9, ROD_TOP + 0.6, CH.z - 12], [CH.x, ROD_TOP - 1.0, CH.z], 44)),
  [S('wrong3').end + 0.2, A([CH.x + 9, ROD_TOP + 0.8, CH.z - 11.5], [CH.x, ROD_TOP - 1.0, CH.z], 44)],
  ...cut(S('wrong4').start - 0.3, A([CH.x + 18, 30, CH.z - 30], [CH.x, ROD_TOP + 1.2, CH.z], 46)),
  [tRew0, A([CH.x + 18, 30.5, CH.z - 29], [CH.x, ROD_TOP + 1.2, CH.z], 46)],
  // right
  ...cut(tRew1, A([6.0, 3.0, -8.5], [1.8, 2.3, 0], 40)),
  ...cut(tStay - 0.15, A([7.5, 1.6, -7.0], [1.8, 1.4, 0], 42)),
  [tHand - 0.3, A([7.3, 1.6, -6.8], [1.8, 1.4, 0], 42)],
  ...cut(tHand - 0.25, A([3.0, 1.2, -9.0], [1.4, 1.2, 1.0], 40)),
  [tNowR - 0.3, A([3.0, 1.2, -8.8], [1.4, 1.2, 1.0], 40)],
  ...cut(tNowR - 0.25, A([9, 1.6, -16], [1.8, 5.5, 0], 48)),
  [S('right2').end + 0.3, A([9, 1.6, -16], [1.8, 6.0, 0], 48)],
  ...cut(tCant - 0.3, A([17, 3.0, -31], [1.8, 10, 0], 46)),
  [tBobs - 0.2, A([17, 3.0, -31], [1.8, 10, 0], 46)],
  [tBobs + 1.2, A([21, 4.5, -40], [1.8, 15, 0], 46)],
  [S('right3').end + 0.3, A([21, 4.5, -40], [1.8, 15, 0], 46)],
  ...cut(tLost - 0.6, BC([1.2, 0.9, -5.2], [0, 1.9, 0], 40)),
  [tSo - 0.25, BC([1.1, 0.9, -5.0], [0, 1.9, 0], 40)],
  ...cut(tSo - 0.2, A([-2.6, 2.0, -6.4], [0.4, 1.5, -0.3], 44)),
  [tThat - 0.2, A([-2.6, 2.0, -6.2], [0.4, 1.5, -0.3], 44)],
  [S('right4').end + 0.3, A([-2.9, 2.3, -7.2], [0.4, 1.8, -0.3], 46)],
  ...cut(tDrive - 0.2, HC([-8, 3, -24], [0.5, 5.5, 3], 48)),
  [tLanding - 0.3, HC([-8, 3.4, -24], [0.5, 6.0, 3], 48)],
  ...cut(tKids - 0.35, A([16, 2.4, -72], [5.0, 2.2, -50], 44)),
  [S('right5').end + 0.1, A([16, 2.4, -71], [5.0, 2.4, -49], 44)],
  ...cut(tPLands - 0.75, A([-7, 3.6, -76], [6, 5.5, -48], 48)),
  [tThank - 0.3, A([-7, 3.6, -75], [6.5, 4.0, -48], 48)],
  ...cut(tThank - 0.25, A([4.8, 2.2, -50.6], [11.5, 1.9, -47.5], 40)),
  [tGlass - 0.3, A([4.9, 2.2, -50.4], [11.5, 1.9, -47.5], 40)],
  ...cut(tGlass - 0.25, A([-8, 5.0, -30], [6.5, 1.4, -47], 44)),
  [tLittle - 0.35, A([-8, 5.0, -30.5], [6.5, 1.4, -47], 44)],
  ...cut(tLittle - 0.3, A([8.0, 2.3, -55.2], [1.8, 3.1, -46], 44)),
  [tExam - 0.2, A([8.0, 2.3, -55.2], [1.8, 3.4, -46], 44)],
  [TOTAL, A([6.4, 3.2, -59], [2.4, 3.6, -46], 46)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

puff(tLands, V3(HX, 1.7, 0), 6, '#f1e6d0', 1.0, 1.2, 0.3);
puff(tLand + 0.05, V3(CH.x, ROD_TOP, CH.z), 8, '#ffffff', 1.4, 1.6, 0.6);
puff(tPLands + 0.1, V3(LANDP.x, 0.3, LANDP.z), 10, '#e9e2c8', 1.8, 2.0, 0.4);

// ---------------- update ----------------
let screen = {};
function update(t) {
  const right = isRight(t);
  const st = state(t); BP = st.bp.clone();
  BAL.position.copy(BP); BTILT.rotation.set(st.tilt[0], 0, st.tilt[1]);
  // landing squash
  let sq = 0; if (t > tLands && t < tLands + 0.5) sq = Math.sin((t - tLands) / 0.5 * PI) * (1 - (t - tLands) / 0.5);
  BTILT.scale.set(1 + 0.05 * sq, 1 - 0.07 * sq, 1 + 0.05 * sq);
  // ---- hero ----
  const c = st.car;
  if (!c.hang) { placeCar(hero, { x: c.x, z: c.z, h: c.h, y: c.y }); if (!right && t > tLands && t < tLands + 0.5) HB.position.y -= 0.09 * sq; }
  else { hero.position.set(c.x, c.y, c.z); hero.rotation.set(c.rx, c.h, c.rz, 'YXZ'); hero.userData.prev = null; HB.rotation.set(0, 0, 0); HB.position.y = 0;
    const spinW = (!right && t > tRev - 0.05 && t < tRev + 2.0) ? (t - tRev) * 38 : 0; hero.userData.wheels.forEach(w => w.rotation.x = -spinW); }
  hero.updateMatrixWorld(true);
  HP = V3(hero.position.x, hero.position.y, hero.position.z);
  // wipers
  const wOn = !right && t > tWipers - 0.05 && t < tWipers + 1.6; WIP.forEach((p, i) => p.rotation.z = wOn ? 0.06 + 1.35 * (0.5 - 0.5 * Math.cos((t - tWipers + 0.05) * 9)) : 0.06);
  // honk -> headlights flash
  hero.userData.hl.emissiveIntensity = (!right && t > tHonk - 0.05 && t < tHonk + 0.5 && Math.floor(t * 10) % 2 === 0) ? 3 : 0.3;
  // driver arm + map
  const armU = right ? ramp(t, tMap - 0.3, tMap + 0.1) * (1 - ramp(t, S('right4').end + 0.1, S('right4').end + 0.4)) : 0;
  ARM.visible = armU > 0.01; ARM.scale.setScalar(Math.max(0.01, armU)); ARM.position.set(-0.9 * (1 - armU), 0, 0);
  if (ARM.visible) ARM.userData.map.rotation.z = 0.1 + (t > tThat ? 0.12 * Math.sin((t - tThat) * 10) : 0);
  // ropes
  ROPES.forEach((r, i) => {
    if (st.ropeMode === 'none' || (st.ropeMode === 'corners' && st.rope < 0.05)) { r.visible = false; return; } r.visible = true;
    const bc = BTILT.localToWorld(V3(BCORN[i][0], 0.02, BCORN[i][1]));
    const cc = hero.localToWorld(V3(CCORN[i][0], ROOF, CCORN[i][1]));
    if (st.ropeMode === 'loose') { const a = t - tYourCar; const up = V3(0.4 * Math.sin(t * 7 + i), 1.1, 0.4 * Math.cos(t * 6 + i)); rodTo(r, cc, cc.clone().add(up)); return; }
    if (st.ropeMode === 'tether') { const k = clamp((st.rope - 1.0) / 0.5); const ctr = hero.localToWorld(V3(0, ROOF, 0.05)); rodTo(r, bc, cc.lerp(ctr, k)); return; }
    rodTo(r, bc, cc); });
  // sandbags
  SACKS.forEach((s, i) => { const td = i ? tSand2 : tSand1; const a = !right ? t - td : -1;
    if (a <= 0) { if (s.g.parent !== BTILT) BTILT.add(s.g); s.g.position.copy(s.local); s.g.rotation.set(0, 0, 0.15 * Math.sin(t * 2 + i)); s.g.visible = true; return; }
    if (s.g.parent !== scene) scene.add(s.g);
    const p0 = BP.clone().add(V3(s.s * (BW / 2 + 0.24), 0.5, 0.1)); const p = p0.clone().add(V3(s.s * 1.5 * a, -0.5 * 26 * a * a, 0)); s.g.position.copy(p); s.g.rotation.set(a * 5, 0, a * 3); s.g.visible = a < 2.5; });
  // pilot animation
  let yaw = PI; const fright = !right ? ramp(t, tFright - 0.1, tFright + 0.1) * (1 - ramp(t, tWhoosh + 0.6, tWhoosh + 1.2)) : 0;
  if (right && t > tPLands - 0.9) yaw = lerp(PI, -PI / 2 + 0.25, ramp(t, tPLands - 0.4, tPLands + 0.4));
  PIL.rotation.y = yaw; PIL.position.y = 0.35 * fright * Math.abs(Math.sin((t - tFright) * 10)) * (t < tFright + 0.8 ? 1 : 0);
  const look = right && t > tLost - 0.4 && t < tSo + 0.2 ? 0.6 * Math.sin((t - tLost) * 4) : (!right && t > tGet - 0.3 && t < tFright - 0.2 ? -0.25 : 0);
  P.head.rotation.set((!right && t > tGet - 0.3 && t < tFright) ? 0.35 : 0, look, 0);
  const eyeS = 1 + 0.6 * fright;
  P.eyes.forEach(E => { E.e.scale.set(eyeS, eyeS, 0.6 * eyeS); E.p.position.set(E.x, 0.04, 0.25 + 0.05 * eyeS); E.p.scale.setScalar(fright > 0.5 ? 0.7 : 1); });
  const happy = right && ((t > tThat - 0.1 && t < S('right4').end + 0.5) || t > tThank - 0.2);
  const strain = !right && t > tToo - 0.2 && t < tYourCar + 0.3;
  P.brows.forEach((b, i) => { const s = i ? 1 : -1; b.position.y = 0.13 + 0.08 * fright + (happy ? 0.03 : 0); b.rotation.z = strain ? s * 0.4 : (right && t > tLost - 0.3 && t < tThat) ? -s * 0.35 : 0; });
  P.mouth.scale.set(1.3, fright > 0.3 ? 1.5 : happy ? 0.9 : strain ? 0.5 : 0.35, 0.5);
  P.cap.position.y = 0.05 + 0.35 * fright * (t < tFright + 0.9 ? Math.sin(clamp((t - tFright + 0.1) / 0.9) * PI) : 0);
  const [aL, aR] = P.arms; aL.rotation.set(-0.95, 0, 0.1); aR.rotation.set(-0.95, 0, -0.1);
  if (fright > 0.2) { aL.rotation.set(-0.2, 0, 2.6); aR.rotation.set(-0.2, 0, -2.6); }
  if (!right && t > tFull - 0.1 && t < tWhoosh + 1.0) { aR.rotation.set(-2.6, 0, -0.3); }
  if (strain) { const w = Math.sin(t * 14) * 0.15; aL.rotation.set(-0.4 + w, 0, 1.2); aR.rotation.set(-0.4 - w, 0, -1.2); }
  if (!right && t > tSand1 - 0.35 && t < tSand1 + 0.3) aL.rotation.set(-0.3, 0, 1.7);
  if (!right && t > tSand2 - 0.35 && t < tSand2 + 0.3) aR.rotation.set(-0.3, 0, -1.7);
  if (!right && t > tYourCar - 0.4 && t < tYourCar + 0.5) { aL.rotation.set(0.6, 0, 0.3); aR.rotation.set(0.6, 0, -0.3); }
  if (!right && t > tYourCar + 0.6) { aR.rotation.set(-0.3, 0, -2.6 + 0.4 * Math.sin(t * 9)); }
  if (right && t > tLost - 0.4 && t < tSo + 0.2) aR.rotation.set(-2.2, 0.0, -0.9);
  if (right && t > tThat - 0.1 && t < S('right4').end + 0.5) aR.rotation.set(-2.7, 0, -0.3);
  if (right && t > tThank - 0.2) { aR.rotation.set(-0.3, 0, -2.5 + 0.4 * Math.sin(t * 8)); }
  if (right && t > tGlass - 0.5 && t < tJuice + 0.3) aL.rotation.set(-1.6, 0, 0.5);
  if (right && t > tLittle - 0.6 && t < tLittle + 0.3) aL.rotation.set(-1.9, 0, 0.6);
  // burner flame
  let fl = 0;
  if (!right && t > tTakes - 0.1 && t < tTakes + 0.9) fl = 0.6;
  if (!right && t > tFull - 0.05 && t < tClouds) fl = 1.6;
  if (right && t > tStay - 0.3 && t < tStay + 0.9) fl = 0.6;
  if (right && t > tCant - 0.2 && t < tCant + 0.9) fl = 0.8;
  const fk = fl * (0.85 + 0.15 * Math.sin(t * 40)); FL[0].scale.set(1.3 * fk + 0.01, 3.2 * fk + 0.01, 1); FL[1].scale.set(0.7 * fk + 0.01, 1.9 * fk + 0.01, 1);
  FL[0].position.y = BURN_Y + 0.5 + 0.9 * fk; FL[1].position.y = BURN_Y + 0.35 + 0.5 * fk; flM[0].opacity = fl > 0 ? 0.9 : 0; flM[1].opacity = fl > 0 ? 0.95 : 0; flLight.intensity = 30 * fk;
  // rooster vane
  if (!right && t > tLand + 0.02) { const a = t - tLand - 0.02; ROOSTER.position.set(CH.x + 4 * a, ROD_TOP + 0.4 + 8 * a - 14 * a * a, CH.z - 3 * a); ROOSTER.rotation.set(a * 6, a * 4, 0); ROOSTER.visible = a < 3; }
  else { ROOSTER.position.set(CH.x, ROD_TOP + 0.55, CH.z); ROOSTER.rotation.set(0, 0.6 + 0.15 * Math.sin(t * 0.7), 0); ROOSTER.visible = true; }
  // cows graze
  COWS.forEach((cw, i) => { cw.hd.rotation.x = 0.35 + 0.25 * Math.sin(t * 1.2 + cw.ph); if (i === 0 && !right && t > tCows - 0.2 && t < tCows + 1.4) cw.hd.rotation.x = -0.25; });
  // kids
  KIDS.forEach((k, i) => { const wave = right && t > tKids - 0.3; const w = wave ? Math.sin(t * 9 + k.userData.ph) : 0;
    k.userData.arms[1].rotation.set(0, 0, wave ? -2.6 + 0.35 * w : -0.1); k.userData.arms[0].rotation.set(0, 0, wave && i % 2 ? 2.6 - 0.35 * w : 0.1);
    k.position.y = 0.04 + (wave && t > tThank ? 0.15 * Math.abs(Math.sin(t * 7 + i)) : 0); k.userData.mouth.scale.set(1.3, wave ? 1.2 : 0.6, 0.5); });
  // juice + mini balloon
  const hand = P.arms[0].userData.hand.getWorldPosition(V3(0, 0, 0));
  const bonnet = hero.localToWorld(V3(0.35, 0.99, -1.4));
  JUICE.visible = right && t > tGlass - 0.4;
  if (JUICE.visible) { const t0 = tJuice - 0.35, t1 = tJuice + 0.25; if (t < t0) { JUICE.position.copy(hand).add(V3(0, 0.05, 0)); }
    else if (t < t1) { const u = (t - t0) / (t1 - t0); const p = hand.clone().lerp(bonnet, u); p.y += 2.0 * Math.sin(PI * u); JUICE.position.copy(p); JUICE.rotation.set(0, u * 6, 0); }
    else { JUICE.position.copy(bonnet); JUICE.rotation.set(0, 0, 0); const w = t - t1; JUICE.scale.set(1.6 * (1 + 0.15 * Math.sin(w * 18) * Math.exp(-w * 5)), 1.6 * (1 - 0.15 * Math.sin(w * 18) * Math.exp(-w * 5)), 1.6); } }
  const tip = hero.localToWorld(AER_TIP.clone());
  MINI.visible = STRING.visible = right && t > tLittle - 0.5;
  if (MINI.visible) { const t0 = tLittle - 0.1, t1 = tAerial + 0.1; const rest = tip.clone().add(V3(0.15 * Math.sin(t * 1.7), 0.42 + 0.06 * Math.sin(t * 2.3), 0.12 * Math.sin(t * 1.3)));
    let mp; if (t < t0) mp = hand.clone().add(V3(0, 0.15, 0)); else if (t < t1) { const u = ease((t - t0) / (t1 - t0)); mp = hand.clone().add(V3(0, 0.15, 0)).lerp(rest, u); mp.y += 1.5 * Math.sin(PI * u); } else mp = rest;
    MINI.position.copy(mp); MINI.scale.setScalar(t < t0 ? 0.6 : lerp(0.6, 1, ramp(t, t0, t1))); MINI.rotation.set(0.1 * Math.sin(t * 1.9), t * 0.4, 0.1 * Math.sin(t * 1.4));
    if (t > t1 - 0.2) { STRING.visible = true; rodTo(STRING, tip, mp); } else STRING.visible = false; }
  // ---- camera ----
  const cc = cam(t); camera.fov = cc.fov; camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();
  CLOUDS.forEach(s => { const d = cc.p.distanceTo(s.position); s.material.opacity = 0.92 * clamp((d - 10) / 22); });
  PUFFS.forEach(Pf => { const a = t - Pf.t0; const vis = a > 0 && a < 1.6 && (Pf.t0 < tRew0 ? !right : right); Pf.s.visible = vis; if (!vis) return; const u = a / 1.6; Pf.s.position.copy(Pf.p).addScaledVector(Pf.d, easeOut(u) * 1.6);
    Pf.s.scale.setScalar(Pf.size * (0.5 + u * 1.3)); const cd = cc.p.distanceTo(Pf.s.position); Pf.s.material.opacity = 0.55 * (1 - u) * clamp((cd - 3) / 5); });
  const shake = (!right && t > tLands && t < tLands + 0.25) ? 0.05 : (!right && t > tLand && t < tLand + 0.35) ? 0.12 : 0;
  applyCam(cc, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.4, 0))), pil: project(BTILT.localToWorld(V3(0, 2.45, 0))), bal: project(BTILT.localToWorld(V3(0, 16, 0))),
    kid: project(KIDS[1].localToWorld(V3(0, 2.4, 0))), tip: project(TIP.clone().add(V3(0, 1.2, 0))), car: project(hero.localToWorld(V3(0, 0.8, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 500, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function bigArrow(t, a, b) { const f = win(t, a, b, 0.2); if (f <= 0) return; const k = back((t - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2 + 40 * Math.sin(t * 9), 700); ctx.scale(k, k); ctx.rotate(-0.25); ctx.fillStyle = YEL; ctx.strokeStyle = '#000'; ctx.lineWidth = 10; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-200, -45); ctx.lineTo(60, -45); ctx.lineTo(60, -110); ctx.lineTo(210, 0); ctx.lineTo(60, 110); ctx.lineTo(60, 45); ctx.lineTo(-200, 45); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.fillStyle = '#111'; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('THAT WAY!', -40, 4); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('BALLOON PARKED ON YOUR ROOF', '#e65100', tLands + 0.1, tTakes - 0.1, 44, iconWarn);
    P_('...AND TAKING OFF. WITH YOU!', '#e65100', tTakes - 0.05, tWhat - 0.15, 44, iconWarn);
    P_('GET IT OFF!', RED, tGet - 0.1, tHonk - 0.1, 60);
    floatText('HONK!', W / 2 - 170, 820, t, tHonk - 0.05, tHonk + 0.8, 100, YEL, -0.12);
    floatText('SWISH SWISH', W / 2 + 130, 960, t, tWipers - 0.05, tWipers + 0.9, 80, '#ffffff', 0.08);
    floatText('VROOM!', W / 2, 820, t, tRev - 0.05, tRev + 1.0, 110, YEL, -0.06);
    bubble('!!!', screen.pil, tFright - 0.15, tFull - 0.1, 70);
    P_('FULL BURNER', RED, tFull - 0.1, tWhoosh - 0.1, 58);
    floatText('WHOOSH!', W / 2, 780, t, tWhoosh - 0.05, tWhoosh + 1.0, 120, YEL, -0.1);
    P_('ABOVE THE CLOUDS', RED, tHigher - 0.15, S('wrong2').end + 0.3, 56);
    bubble('TOO HEAVY!', screen.pil, tToo - 0.1, tDrops - 0.2, 52);
    P_('DROP THE BALLAST', RED, tDrops - 0.1, tSand1 - 0.15, 52);
    floatText('SANDBAG', W / 2 - 160, 900, t, tSand1 - 0.05, tSand1 + 0.7, 80, '#ffffff', -0.1);
    floatText('SANDBAG', W / 2 + 160, 980, t, tSand2 - 0.05, tSand2 + 0.7, 80, '#ffffff', 0.1);
    floatText('YOUR CAR!', W / 2, 820, t, tYourCar - 0.05, tYourCar + 0.8, 100, YEL, -0.06);
    floatText('CLANG!', W / 2 + 150, 700, t, tLand + 0.02, tLand + 0.9, 110, YEL, 0.1);
    P_('NEW WEATHERVANE', RED, tNow - 0.1, S('wrong3').end + 0.4, 56);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tWheels - 0.15, 60, iconCheck);
    P_('WHEELS DOWN', GREEN, tWheels - 0.1, tHand - 0.15, 60, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tNowR - 0.15, 60, iconCheck);
    P_('YOU ARE THE ANCHOR', GREEN, tNowR - 0.1, S('right2').end + 0.3, 54, iconCheck);
    P_("IT CAN'T GO UP", GREEN, tCant - 0.15, tBobs - 0.2, 56, iconCheck);
    P_('LIKE A PARTY BALLOON', GREEN, tBobs - 0.1, S('right3').end + 0.3, 52, iconHeart);
    bubble('WHERE AM I?', screen.pil, tLost - 0.25, tSo - 0.1, 50);
    P_('MAP OUT OF THE WINDOW', GREEN, tSo + 0.3, tThat - 0.15, 48, iconCheck);
    bigArrow(t, tThat - 0.1, S('right4').end + 0.35);
    P_('DRIVE SLOWLY', GREEN, tDrive - 0.1, tFloats - 0.3, 58, iconCheck);
    P_('TO THE LANDING FIELD', GREEN, tFloats - 0.2, tKids - 0.4, 50, iconCheck);
    bubble('HELLO!', screen.kid, tKids - 0.15, S('right5').end + 0.3, 50);
    bubble('THANK YOU!', screen.pil, tThank - 0.1, tGlass - 0.3, 56);
    P_('APPLE JUICE FOR YOU', GREEN, tGlass - 0.2, tLittle - 0.35, 50, iconHeart);
    P_('A BALLOON FOR YOUR AERIAL', GREEN, tLittle - 0.25, tExam - 0.2, 46, iconHeart);
  }
}
window.dbg = { hero, BAL, state };
start(update, hud);
