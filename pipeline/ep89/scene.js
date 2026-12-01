// Episode 84: Ski holiday, the road up the mountain is closed, so you take the cable car for cars. Halfway over the valley:
// power cut. Your car hangs a hundred metres up and the gondola starts to swing.
// wrong: drive it up yourself, full throttle -> the gondola really swings, forwards, backwards, higher and higher, until the
//        door flies open -> out you go, slide down the mountain like a sledge, over the ski jump, splash into the hotel hot tub
// right: stay calm, engine off, handbrake on, no rocking -> open the boot, jump leads -> one end on your battery, the other
//        on the cable car -> bzzzt: the cable car wakes up, all the lights in the valley come back on -> at the top the whole
//        ski resort cheers and your car gets a bobble hat
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, placeCar, applyCam, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass,
  _m, _q, _v, _s, _c, _e
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

// ---------------- timing ----------------
const tSki = WT('hook1', 'Ski'), tRoad = WT('hook1', 'road'), tSo = WT('hook1', 'So'), tCable0 = WT('hook1', 'cable');
const tHalf = WT('hook2', 'Halfway'), tPower = WT('hook2', 'power'), tYour = WT('hook2', 'Your'), tHundred = WT('hook2', 'hundred'), tAndH = WT('hook2', 'And'), tSwing = WT('hook2', 'swing'), tWhat = WT('hook2', 'What');
const tDrive = WT('wrong1', 'drive'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tReally = WT('wrong2', 'really'), tFwd = WT('wrong2', 'Forwards'), tBwd = WT('wrong2', 'Backwards'), tHigher = WT('wrong2', 'Higher'), tDoor = WT('wrong2', 'door'), tOpen = WT('wrong2', 'open');
const tOut = WT('wrong3', 'Out'), tSlide = WT('wrong3', 'slide'), tSledge = WT('wrong3', 'sledge'), tOver = WT('wrong3', 'Over'), tJump = WT('wrong3', 'jump'), tSplash = WT('wrong3', 'splash'), tInto = WT('wrong3', 'Into'), tTub = WT('wrong3', 'tub');
const tStay = WT('right2', 'Stay'), tEngine = WT('right2', 'Engine'), tHand = WT('right2', 'Handbrake'), tNo = WT('right2', 'No');
const tOpenB = WT('right3', 'open'), tBoot = WT('right3', 'boot'), tLeads = WT('right3', 'jump');
const tOne = WT('right4', 'One'), tBatt = WT('right4', 'battery'), tOther = WT('right4', 'other'), tCableR = WT('right4', 'cable');
const tBzz = WT('right5', 'Bzzzt'), tWakes = WT('right5', 'wakes'), tLights = WT('right5', 'lights'), tValley = WT('right5', 'valley');
const tTop = WT('right6', 'top'), tCheers = WT('right6', 'cheers'), tBobble = WT('right6', 'bobble'), tHat = WT('right6', 'hat');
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

// ---------------- dusk sky & light ----------------
const DUSK = new THREE.Color('#5d78b4');
scene.background = DUSK.clone(); scene.fog = new THREE.Fog(new THREE.Color('#8fa2cc'), 260, 1100);
hemi.color.set('#b8c8f0'); hemi.groundColor.set('#6a7296'); hemi.intensity *= 0.72; sun.intensity *= 0.8;

// ---------------- terrain ----------------
const hZ = z => z < -60 ? Math.min(0.0019 * (-60 - z) ** 2, 126.5) : 0;
const snowT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#dfe5f1'; c.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 205 + Math.random() * 30 | 0; c.fillStyle = `rgb(${v - 8},${v - 3},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, true);
const snowM = L('#ffffff', { map: snowT });
{ const g = new THREE.PlaneGeometry(2400, 1400, 1, 1); g.rotateX(-PI / 2); g.translate(0, 0, 640); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 120, uv.getY(i) * 70);
  const m = new THREE.Mesh(g, snowM); m.receiveShadow = true; scene.add(m);
  const sg = new THREE.PlaneGeometry(2400, 700, 1, 140); sg.rotateX(-PI / 2); sg.translate(0, 0, -410); const p = sg.attributes.position, su = sg.attributes.uv;
  for (let i = 0; i < p.count; i++) { p.setY(i, hZ(p.getZ(i))); su.setXY(i, p.getX(i) / 20, p.getZ(i) / 20); } sg.computeVertexNormals();
  const ms = new THREE.Mesh(sg, snowM); ms.receiveShadow = true; scene.add(ms); }
// background peaks
{ const pk = L('#e9eef8', { flatShading: true }); [[-260, -620, 300, 330], [160, -700, 360, 420], [-60, -820, 420, 480], [380, -560, 250, 300], [-480, -500, 260, 260]].forEach(([x, z, h, r]) => { const c = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), pk); c.position.set(x, h / 2 + hZ(z) * 0.5, z); scene.add(c); }); }
// road up the mountain (closed) at x = -30
const ROADX = -30;
plane(ROADX - 3.5, ROADX + 3.5, -60, 240, L('#6b7180'), 0.05, 10);
{ const st = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e11d2e'; for (let x = -64; x < w; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 64, 0); c.lineTo(x + 32, 0); c.fill(); } }, true);
  const t = st.clone(); t.needsUpdate = true; t.repeat.set(4, 1); const b = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.4, 0.1), L('#fff', { map: t })); b.position.set(ROADX, 1.0, -44); b.castShadow = true; scene.add(b);
  for (const s of [-1, 1]) box(0.15, 1.2, 0.15, L('#555'), ROADX + s * 3.5, 0.6, -44, true);
  const sg = canvasTex(512, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.strokeStyle = '#e11d2e'; c.lineWidth = 22; c.strokeRect(14, 14, w - 28, h - 28); c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '900 84px Inter'; c.fillText('ROAD', w / 2, 128); c.fillText('CLOSED', w / 2, 222); c.font = '800 34px Inter'; c.fillText('TAKE THE CABLE CAR', w / 2, 280, w - 60); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 1.9), L('#fff', { map: sg })); sp.position.set(ROADX, 2.4, -43.9); sp.castShadow = true; scene.add(sp);
  box(0.12, 1.6, 0.12, L('#555'), ROADX, 0.8, -43.95, true);
  // snow wall behind the barrier
  const sw = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), snowM); sw.scale.set(9, 3.2, 4); sw.position.set(ROADX, 0, -54); sw.castShadow = sw.receiveShadow = true; scene.add(sw); }

// ---------------- village (window lights switch with the power) ----------------
const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#000'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffcf6e'; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) c.fillRect(22 + x * 80, 40 + y * 110, 44, 56); });
const wallT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e9d8bd'; c.fillRect(0, 0, w, h); c.fillStyle = '#4a3a2a'; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) c.fillRect(18 + x * 80, 36 + y * 110, 52, 64); c.fillStyle = '#3c4c66'; for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) c.fillRect(22 + x * 80, 40 + y * 110, 44, 56); });
const houseM = new THREE.MeshLambertMaterial({ map: wallT, emissive: '#ffffff', emissiveMap: winT, emissiveIntensity: 1.2 });
const HOUSES = []; { const R = rng(891); while (HOUSES.length < 70) { const x = (R() - 0.5) * 300, z = -40 + R() * 240; if (x > ROADX - 9 && x < ROADX + 9) continue; if (x > 8 && x < 62 && z < 30) continue; if (Math.abs(x) < 12 && z > 120) continue; if (Math.abs(x) < 6) continue; HOUSES.push([x, z, R() * PI, 0.8 + R() * 0.5]); } }
{ const bI = new THREE.InstancedMesh(new THREE.BoxGeometry(8, 6, 7), houseM, HOUSES.length), rI = new THREE.InstancedMesh(new THREE.CylinderGeometry(5.4, 5.4, 9, 3, 1), L('#7b4a32'), HOUSES.length), sI = new THREE.InstancedMesh(new THREE.CylinderGeometry(5.6, 5.6, 9.2, 3, 1, false, -0.2, 2.5), snowM, HOUSES.length);
  HOUSES.forEach(([x, z, r, s], i) => { _e.set(0, r, 0); _q.setFromEuler(_e); _m.compose(_v.set(x, 3 * s, z), _q, _s.set(s, s, s)); bI.setMatrixAt(i, _m);
    const q2 = new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, r, PI / 2, 'YXZ')); _m.compose(_v.set(x, 6 * s + 1.4 * s, z), q2, _s.set(s, s * 0.65, s)); rI.setMatrixAt(i, _m); _m.compose(_v.set(x, 6 * s + 1.55 * s, z), q2, _s.set(s * 1.01, s * 0.66, s * 1.01)); sI.setMatrixAt(i, _m); });
  [bI, rI, sI].forEach(m => { m.castShadow = true; m.receiveShadow = true; scene.add(m); }); }
// snowy pines
{ const P = []; const R = rng(77); while (P.length < 1500) { const x = (R() - 0.5) * 900, z = 260 - R() * 760; if (z > -45 && Math.abs(x) < 150) continue; if (x > 12 && x < 52 && z < -50 && z > -260) continue; if (Math.abs(x) < 14) continue; P.push([x, z, 0.9 + R() * 1.1]); }
  for (let k = 0; k < 160; k++) { const x = (R() - 0.5) * 300, z = -45 + R() * 260; if ((x > ROADX - 7 && x < ROADX + 7) || Math.abs(x) < 10 || (x > 8 && x < 62 && z < 30)) continue; P.push([x, z, 0.8 + R() * 0.6]); }
  const g1 = new THREE.ConeGeometry(2.6, 5, 7), g2 = new THREE.ConeGeometry(1.4, 2.4, 7);
  const t1 = new THREE.InstancedMesh(g1, L('#2f5d46', { flatShading: true }), P.length), t2 = new THREE.InstancedMesh(g2, L('#f4f7ff', { flatShading: true }), P.length);
  P.forEach(([x, z, s], i) => { const y = hZ(z); _m.compose(_v.set(x, y + 2.5 * s, z), _q.identity(), _s.set(s, s, s)); t1.setMatrixAt(i, _m); _m.compose(_v.set(x, y + 4.4 * s, z), _q.identity(), _s.set(s, s, s)); t2.setMatrixAt(i, _m); });
  t1.castShadow = t2.castShadow = true; scene.add(t1); scene.add(t2); }

// ---------------- cable car line ----------------
const VS = V3(0, 10, 160), TS = V3(0, 142, -320);
const CD = TS.clone().sub(VS); const CL = CD.length(); const CDn = CD.clone().normalize();
const cableAt = u => VS.clone().addScaledVector(CD, u);
const ropeM = STD('#2a2c30', { metalness: 0.6, roughness: 0.4 });
for (const x of [-0.9, 0.9]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, CL, 6), ropeM); r.position.copy(VS).add(TS).multiplyScalar(0.5).add(V3(x, 0, 0)); r.quaternion.setFromUnitVectors(V3(0, 1, 0), CDn); r.castShadow = true; scene.add(r); }
const steel = STD('#8f99a6', { metalness: 0.5, roughness: 0.45 });
const TOWER_LAMPS = [];
for (const z of [40, -240]) { const u = (VS.z - z) / (VS.z - TS.z); const top = cableAt(u); const g = hZ(z); const hgt = top.y - g + 1.2;
  const tw = new THREE.Mesh(new THREE.BoxGeometry(1.4, hgt, 1.4), steel); tw.position.set(0, g + hgt / 2 - 1.2, z); tw.castShadow = true; scene.add(tw);
  const ft = new THREE.Mesh(new THREE.BoxGeometry(4, 1, 4), L('#9a9a9a')); ft.position.set(0, g + 0.5, z); scene.add(ft);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.6, 1.0), steel); arm.position.set(0, top.y - 0.4, z); arm.castShadow = true; scene.add(arm);
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.3, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff2a1a', toneMapped: false })); l.position.set(s * 2.3, top.y + 0.1, z); scene.add(l); TOWER_LAMPS.push(l); } }
// stations
function station(p, deckY, faceZ) { const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(22, 9, 16), STD('#c8cdd6')); b.position.set(0, p.y + 2.5, p.z + faceZ * 9); b.castShadow = b.receiveShadow = true; g.add(b);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(24, 1.2, 19), STD('#5b6170')); rf.position.set(0, p.y + 7.6, p.z + faceZ * 8); rf.castShadow = true; g.add(rf);
  const rs = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.5, 19.4), snowM); rs.position.set(0, p.y + 8.4, p.z + faceZ * 8); g.add(rs);
  const dk = new THREE.Mesh(new THREE.BoxGeometry(22, 0.8, 14), STD('#9aa2ae')); dk.position.set(0, deckY - 0.4, p.z - faceZ * 4); dk.castShadow = dk.receiveShadow = true; g.add(dk);
  for (const [x, z] of [[-10, -9], [10, -9], [-10, 1], [10, 1]]) { const pl = new THREE.Mesh(new THREE.BoxGeometry(0.8, deckY + 30, 0.8), STD('#7d8592')); pl.position.set(x, (deckY - 30) / 2, p.z - faceZ * (4 + z * 0.6)); pl.castShadow = true; g.add(pl); }
  return g; }
const GH = 5.0, CABH = 2.7;                             // hanger length, cabin height
const deckOff = GH + CABH + 0.15;
station(VS, VS.y - deckOff, 1);
const TOPG = station(TS, TS.y - deckOff, -1); TOPG.children.slice(0, 3).forEach(o => o.visible = false);
{ const d = new THREE.Mesh(new THREE.BoxGeometry(24, 0.8, 30), STD('#8a6a4a')); d.position.set(0, TS.y - deckOff - 0.4, TS.z - 14); d.castShadow = d.receiveShadow = true; scene.add(d); }
const STLIGHTS = [];
for (const p of [VS, TS]) { const l = new THREE.PointLight('#ffd9a0', 0, 40, 1.4); l.position.copy(p).add(V3(0, -3, p === VS ? 2 : -2)); scene.add(l); STLIGHTS.push(l); }
// top banner + crowd
{ const bt = canvasTex(1024, 200, (c, w, h) => { c.fillStyle = '#e11d2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 96px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WELCOME TO THE TOP!', w / 2, h / 2 + 4, w - 60); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(7.5, 1.45), L('#fff', { map: bt })); b.position.set(0, TS.y - 0.6, TS.z - 9); b.rotation.y = PI; scene.add(b); }
const CROWD = []; { const R = rng(5); for (let i = 0; i < 34; i++) { const side = i % 2 ? 1 : -1; CROWD.push({ x: side * (2.8 + R() * 4.5), z: TS.z - 3 - R() * 16, c: ['#e11d2e', '#1e88e5', '#ffd60a', '#43a047', '#ff7043', '#ab47bc'][i % 6], ph: R() * 6 }); } }
const crowdDeckY = TS.y - deckOff;
const CRW = (() => { const n = CROWD.length; const body = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.32, 0.8, 4, 8), new THREE.MeshLambertMaterial({ color: '#fff' }), n);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.26, 10, 8), L('#f0c39d'), n), hat = new THREE.InstancedMesh(new THREE.ConeGeometry(0.27, 0.42, 10), new THREE.MeshLambertMaterial({ color: '#fff' }), n);
  const arm = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.09, 0.55, 3, 6), new THREE.MeshLambertMaterial({ color: '#fff' }), n * 2);
  CROWD.forEach((p, i) => { body.setColorAt(i, _c.set(p.c)); hat.setColorAt(i, _c.set(['#fff', '#e11d2e', '#1e88e5'][i % 3])); arm.setColorAt(2 * i, _c.set(p.c)); arm.setColorAt(2 * i + 1, _c.set(p.c)); });
  [body, head, hat, arm].forEach(m => { m.castShadow = true; m.frustumCulled = false; scene.add(m); }); return { body, head, hat, arm }; })();

// ---------------- ski slope, jump, hotel, hot tub ----------------
const PX = 32;
{ const poles = []; for (let z = -70; z > -250; z -= 12) { poles.push([PX - 10, z], [PX + 10, z]); }
  const pI = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6), L('#ff6d00'), poles.length); poles.forEach(([x, z], i) => { _m.compose(_v.set(x, hZ(z) + 0.8, z), _q.identity(), _s.set(1, 1, 1)); pI.setMatrixAt(i, _m); }); scene.add(pI); }
const JZ0 = -92, JZ1 = -76, JLIP = 3.2;               // ski jump kicker
{ const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(JZ1 - JZ0, 0); sh.lineTo(JZ1 - JZ0, JLIP); sh.quadraticCurveTo((JZ1 - JZ0) * 0.55, 0.2, 0, 0); const g = new THREE.ExtrudeGeometry(sh, { depth: 6, bevelEnabled: false }); g.rotateY(-PI / 2); g.translate(3, 0, 0);
  const m = new THREE.Mesh(g, snowM); m.position.set(PX, hZ(JZ1), JZ0); m.rotation.x = -Math.atan(0.0019 * 2 * (-60 - (JZ0 + JZ1) / 2)) * 0; m.castShadow = m.receiveShadow = true; scene.add(m);
  const fl = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#1e88e5'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.fillText('SKI JUMP', w / 2, 46); });
  const bn = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.4), L('#fff', { map: fl })); bn.rotation.y = PI; bn.position.set(PX, hZ(JZ1) + JLIP + 2.8, JZ1 + 0.5); scene.add(bn);
  for (const s of [-1, 1]) box(0.12, JLIP + 3.6, 0.12, L('#555'), PX + s * 3, hZ(JZ1) + (JLIP + 3.6) / 2, JZ1 + 0.5, true); }
const TUB = V3(PX, 0, -24);
{ const hz = new THREE.Group(); hz.position.set(PX + 2, 0, -6); scene.add(hz);
  const hb = new THREE.Mesh(new THREE.BoxGeometry(26, 12, 10), new THREE.MeshLambertMaterial({ map: wallT, emissive: '#ffffff', emissiveMap: winT, emissiveIntensity: 1.2 })); hb.position.y = 6; hb.castShadow = hb.receiveShadow = true; hz.add(hb); hb.userData.win = true;
  const rf = new THREE.Mesh(new THREE.CylinderGeometry(7.5, 7.5, 27, 3, 1), L('#7b4a32')); rf.rotation.set(PI / 2, 0, PI / 2); rf.scale.set(1, 1, 0.7); rf.position.y = 14.3; rf.castShadow = true; hz.add(rf);
  const ht = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#5b3a24'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd60a'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOTEL ALPINA', w / 2, h / 2 + 4); });
  const hs = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), L('#fff', { map: ht })); hs.position.set(0, 9.8, -5.06); hs.rotation.y = PI; hz.add(hs);
  window.HOTEL = hb; }
const tubG = new THREE.Group(); tubG.position.copy(TUB); scene.add(tubG);
{ const wood = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#9a6a3e'; c.fillRect(0, 0, w, h); c.fillStyle = '#6d4626'; for (let x = 0; x < w; x += 16) c.fillRect(x, 0, 3, h); }, true);
  const t = wood.clone(); t.needsUpdate = true; t.repeat.set(4, 1);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.3, 32, 1, true), new THREE.MeshLambertMaterial({ map: t, side: THREE.DoubleSide })); wall.position.y = 0.65; wall.castShadow = true; tubG.add(wall);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 6, 36), L('#6d4626')); rim.rotation.x = PI / 2; rim.position.y = 1.3; tubG.add(rim);
  const wat = new THREE.Mesh(new THREE.CircleGeometry(3.35, 32), STD('#5fd0e8', { roughness: 0.1, metalness: 0.1, emissive: '#1a6f8a', emissiveIntensity: 0.5 })); wat.rotation.x = -PI / 2; wat.position.y = 1.05; tubG.add(wat); }
const SKIERS = [0, 1, 2, 3].map(i => { const a = -PI / 2 + (i - 1.5) * 0.95, g = new THREE.Group(); g.position.set(Math.cos(a) * 2.75, 0.75, Math.sin(a) * 2.75); g.rotation.y = -a - PI / 2; tubG.add(g);
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.5, 4, 8), L('#f0c39d')); b.position.y = 0.4; g.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.27, 12, 10), L('#f0c39d')); hd.position.y = 1.05; g.add(hd);
  const ht = new THREE.Mesh(new THREE.ConeGeometry(0.29, 0.5, 12), L(['#e11d2e', '#1e88e5', '#ffd60a', '#43a047'][i])); ht.position.y = 1.4; g.add(ht);
  const pm = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), L('#fff')); pm.position.y = 1.68; g.add(pm);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), L('#111')); e.position.set(s * 0.1, 1.1, -0.24); g.add(e); }
  const arm = new THREE.Group(); arm.position.set(0.32, 0.6, 0); g.add(arm); const am = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.5, 3, 6), L('#f0c39d')); am.position.y = 0.3; arm.add(am);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.18, 8), L('#fff')); cup.position.y = 0.65; arm.add(cup);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, arm, i }; });
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const STEAM = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, k: hash(i + 3) }; });
const SPL = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#bff0ff', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, a: hash(i) * PI * 2, v: 3 + hash(i + 7) * 5, k: hash(i + 11) }; });
const SNOWP = Array.from({ length: 18 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, k: hash(i + 21) }; });

// ---------------- gondola ----------------
const GP = new THREE.Group(); scene.add(GP);          // pivot at the carriage on the rope
const GS = new THREE.Group(); GP.add(GS);             // swings about x
{ const ye = STD('#e11d2e', { roughness: 0.4, metalness: 0.2 }), fr = STD('#d7dbe2', { metalness: 0.5, roughness: 0.35 });
  const car = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.8, 2.4), STD('#3b3f47', { metalness: 0.5 })); car.position.y = -0.2; GP.add(car);
  for (const z of [-0.8, 0.8]) for (const x of [-0.9, 0.9]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.2, 14), STD('#222')); w.rotation.z = PI / 2; w.position.set(x, 0.12, z); GP.add(w); }
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; GS.add(m); return m; };
  add(new THREE.BoxGeometry(0.22, GH, 0.22), fr, 0, -GH / 2 - 0.4, 0);
  const y0 = -GH - 0.4, yF = y0 - CABH;
  add(new THREE.BoxGeometry(3.4, 0.28, 6.6), ye, 0, y0 - 0.1, 0);               // roof
  add(new THREE.BoxGeometry(3.4, 0.3, 6.6), ye, 0, yF - 0.15, 0);              // floor
  add(new THREE.BoxGeometry(3.6, 0.32, 0.4), ye, 0, yF - 0.1, 3.2); add(new THREE.BoxGeometry(3.6, 0.32, 0.4), ye, 0, yF - 0.1, -3.2);
  for (const x of [-1.6, 1.6]) for (const z of [-3.2, 3.2]) add(new THREE.BoxGeometry(0.16, CABH, 0.16), fr, x, yF + CABH / 2, z);
  for (const x of [-1.6, 1.6]) { add(new THREE.BoxGeometry(0.1, 0.12, 6.4), fr, x, yF + 1.0, 0); add(new THREE.BoxGeometry(0.1, 0.12, 6.4), fr, x, yF + 0.3, 0); }
  const gl = new THREE.MeshStandardMaterial({ color: '#cfe6f5', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  for (const x of [-1.62, 1.62]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(6.4, CABH - 0.1), gl); p.rotation.y = PI / 2; p.position.set(x, yF + CABH / 2, 0); p.userData.noAO = true; GS.add(p); }
  const lb = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#e11d2e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 62px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAR-BAHN', w / 2, h / 2 + 3); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.6), L('#fff', { map: lb })); p.position.set(s * 1.71, y0 - 0.1, 0); p.rotation.y = s * PI / 2; GS.add(p); }
  GS.userData = { y0, yF }; }
const { yF } = GS.userData;
// doors: hinged at the bottom (drop like a ramp); front = -z
const DOORS = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(0, yF, s * 3.25); GS.add(g);
  const bars = STD('#d7dbe2', { metalness: 0.5, roughness: 0.35 });
  for (let k = 0; k < 7; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, CABH - 0.3, 0.07), bars); b.position.set(-1.35 + k * 0.45, (CABH - 0.3) / 2, 0); b.castShadow = true; g.add(b); }
  for (const y of [0.05, CABH - 0.3]) { const b = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.1, 0.1), bars); b.position.y = y; g.add(b); }
  return g; });
const CABLAMP = new THREE.PointLight('#fff1c8', 0, 9, 1.5); CABLAMP.position.set(0, yF + CABH - 0.4, 0); GS.add(CABLAMP);
const lampDisc = new THREE.Mesh(new THREE.CircleGeometry(0.25, 16), new THREE.MeshBasicMaterial({ color: '#fff1c8', toneMapped: false })); lampDisc.rotation.x = PI / 2; lampDisc.position.set(0, yF + CABH - 0.05, 0); GS.add(lampDisc);
// emergency power box on the front-left post
const BOXP = V3(-1.45, yF + 1.35, -3.05);
{ const bx = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffd60a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.fillText('⚡', w / 2, 150); c.font = '900 36px Inter'; c.fillText('POWER', w / 2, 220); });
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.25), [L('#ffd60a'), L('#ffd60a'), L('#ffd60a'), L('#ffd60a'), L('#ffd60a'), L('#fff', { map: bx })]); b.position.copy(BOXP); b.castShadow = true; GS.add(b);
  b.rotation.y = PI; }

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const ud = hero.userData;
// bonnet + boot lids (opening) in body colour
const BON = new THREE.Group(); BON.position.set(0, 1.0, -1.08); ud.bodyG.add(BON);
{ const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 1.0), ud.body); m.position.set(0, 0.01, -0.5); m.castShadow = true; BON.add(m); }
const BOOT = new THREE.Group(); BOOT.position.set(0, 1.0, 1.3); ud.bodyG.add(BOOT);
{ const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.75), ud.body); m.position.set(0, 0.01, 0.38); m.castShadow = true; BOOT.add(m); }
// battery under the bonnet
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.32), STD('#222')); b.position.set(-0.35, 0.95, -1.55); ud.bodyG.add(b); }
// jump leads coil (in the boot) and the two cables (tubes grown along curves in the gondola frame)
const COIL = new THREE.Group(); ud.bodyG.add(COIL);
for (const [c, dx] of [['#e11d2e', -0.12], ['#111', 0.12]]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 18), STD(c)); t.rotation.x = PI / 2; t.position.set(dx, 0, 0); COIL.add(t); }
const LEADS = [['#e11d2e', -0.42], ['#1a1a1a', -0.25]].map(([c, x]) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), STD(c, { roughness: 0.5 })); m.castShadow = true; GS.add(m); const cl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.16), STD(c)); GS.add(cl); const cl2 = cl.clone(); GS.add(cl2); return { m, x, cl, cl2 }; });
// bobble hat
const HAT = new THREE.Group(); scene.add(HAT);
{ const st = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < h; y += 32) { c.fillStyle = (y / 32) % 2 ? '#fff' : '#e11d2e'; c.fillRect(0, y, w, 32); } });
  const cone = new THREE.Mesh(new THREE.SphereGeometry(0.85, 24, 14, 0, PI * 2, 0, PI / 2), L('#fff', { map: st })); cone.scale.set(1, 1.15, 1.25); HAT.add(cone);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.16, 8, 28), L('#e11d2e')); brim.rotation.x = PI / 2; brim.scale.set(1, 1.25, 1); HAT.add(brim);
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 2), L('#ffffff', { flatShading: true })); pom.position.y = 1.08; HAT.add(pom);
  HAT.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
// sparks along the hanger/rope
const SPARK = Array.from({ length: 22 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#9fe3ff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return { s, k: hash(i + 31) }; });
const SMOKE = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#d6d6d6', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
const hlM = new THREE.SpriteMaterial({ map: glowT, color: '#fff6c8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[-0.6, 0.6].forEach(x => { const s = new THREE.Sprite(hlM); s.scale.setScalar(0.9); s.position.set(x, 0.76, -2.3); ud.bodyG.add(s); });

// ---------------- motion ----------------
const uS = (VS.z + 150) / (VS.z - TS.z);                 // stuck point (z = -150)
const tCutHalf = tHalf - 0.05;
const uHookA = mono([[0, 0.012], [tCutHalf, 0.05]]);
const uHookB = mono([[tCutHalf, uS - 0.035], [tPower + 0.15, uS - 0.004], [tPower + 0.35, uS]]);
const tArrive = tTop - 0.1;
const uRight = mono([[tWakes - 0.2, uS], [tWakes + 0.8, uS + 0.004], [tTop - 0.12, uS + 0.035]]);
const uTop = mono([[tArrive, 0.965], [tTop + 1.3, 0.995], [tTop + 1.7, 0.9965]]);
function gondU(t) { const right = isRight(t);
  if (t < tCutHalf) return uHookA(t); if (t < 14) return uHookB(t); if (!right) return uS;
  if (t < tWakes - 0.2) return uS; if (t < tArrive) return uRight(t); return uTop(t); }
// swing angle (+ = bottom swings forward/uphill, -z)
const swingW = (() => { const P = 1.7; const amp = mono([[tFull, 0.05], [tReally, 0.18], [tFwd, 0.35], [tHigher, 0.6], [tDoor, 0.95], [tOpen + 0.4, 1.05]]);
  const t0 = tFwd + 0.15 - P / 4; return t => amp(t) * Math.sin(2 * PI * (t - t0) / P); })();
function swing(t) { const right = isRight(t);
  let a = 0;
  if (t > tPower + 0.2) a = 0.09 * Math.sin((t - tPower) * 3.4) * Math.exp(-(t - tPower - 0.2) * 0.25) + 0.05 * Math.sin((t - tAndH) * 3.7) * ramp(t, tAndH, tSwing + 0.3);
  if (!right && t > tFull - 0.3) a = lerp(a, swingW(t), ramp(t, tFull - 0.3, tFull + 0.6));
  if (right) a = a * (1 - ramp(t, tStay, tNo + 0.6));
  if (right && t > tWakes - 0.2 && t < tArrive) a = -0.05 * Math.sin((t - tWakes + 0.2) * 3) * Math.exp(-(t - tWakes) * 0.8);
  if (right && t >= tArrive) a = 0.06 * Math.sin((t - tArrive) * 3.5) * Math.exp(-(t - tArrive) * 1.2);
  return a; }
// wrong way: car leaves the gondola, ballistic, lands, slides to the jump, flies into the tub
const tLeave = tOpen + 0.25, G = 30;
let FLY = null;                                                    // computed lazily (needs gondola world matrices)
const SLIDE = (() => { const c = new THREE.CatmullRomCurve3([V3(2, 0, -178), V3(10, 0, -160), V3(22, 0, -132), V3(PX, 0, -108), V3(PX, 0, JZ0)], false, 'centripetal'); return c; })();
const tLand = tSlide + 0.1, tLip = tOver + 0.35, tSplashT = tSplash + 0.02;
function heroWorld(t) {
  const right = isRight(t);
  if (t < tSo - 0.05) return { pos: V3(ROADX + 1.6, 0, -33), q: new THREE.Quaternion(), inG: false };
  if (!right && t > tLeave) {
    if (!FLY) { const ps = carInG(tLeave); const p2 = carInG(tLeave - 0.03); FLY = { p0: ps.pos, v: ps.pos.clone().sub(p2.pos).multiplyScalar(1 / 0.03), q0: ps.q }; FLY.v.z = Math.min(FLY.v.z, -10); FLY.v.y = Math.max(FLY.v.y, 0); }
    if (t < tLand) { const tt = t - tLeave; const p = FLY.p0.clone().addScaledVector(FLY.v, tt); p.y -= 0.5 * G * tt * tt;
      const land = SLIDE.getPoint(0); const u = clamp(tt / (tLand - tLeave)); p.lerp(V3(land.x, hZ(land.z), land.z), u * u * u);
      const q = FLY.q0.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.9 * u, 2.6 * u, 0.4 * Math.sin(u * PI)))); return { pos: p, q, inG: false }; }
    if (t < tLip) { const u = easeIn(clamp((t - tLand) / (tLip - tLand)) * 0.65) / easeIn(0.65); const k = Math.pow(clamp((t - tLand) / (tLip - tLand)), 1.25);
      const p = SLIDE.getPointAt(k), d = SLIDE.getTangentAt(k); let y = hZ(p.z); const inJ = p.z > JZ0 ? (p.z - JZ0) / (JZ1 - JZ0) : 0;
      const h = Math.atan2(-d.x, -d.z) + PI + 0.25 * Math.sin((t - tLand) * 5); const slope = 0.0019 * 2 * Math.max(0, -60 - p.z);
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.atan(slope) * -1, h, 0.08 * Math.sin((t - tLand) * 7), 'YXZ'));
      return { pos: V3(p.x, y, p.z), q, inG: false, slide: true }; }
    { // ramp + flight + tub
      const tt = t - tLip; const A = V3(PX, hZ(JZ0), JZ0), Bp = V3(PX, hZ(JZ1) + JLIP, JZ1), C = TUB.clone().add(V3(0, 0.75, 0));
      if (tt < 0.25) { const u = tt / 0.25; const p = A.clone().lerp(Bp, u); p.y = lerp(A.y, Bp.y, u * u); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.5 * u, PI, 0, 'YXZ')); return { pos: p, q, inG: false }; }
      const T2 = tSplashT - tLip - 0.25; const u = clamp((tt - 0.25) / T2); const p = Bp.clone().lerp(C, u); p.y = lerp(Bp.y, C.y, u) + 13 * Math.sin(u * PI) * (u < 1 ? 1 : 0);
      const bob = u >= 1 ? 0.15 * Math.exp(-(t - tSplashT) * 3) * Math.sin((t - tSplashT) * 9) : 0; p.y += bob;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(lerp(0.5, -0.1, u) * (u < 1 ? 1 : 0), PI + (u < 1 ? u * 2 * PI : 0), 0, 'YXZ')); return { pos: p, q, inG: false };
    }
  }
  return carInG(t);
}
function carInG(t) { // car standing on the gondola floor (local), with a little forward shuffle when flooring it
  const right = isRight(t); let lz = 0;
  if (!right && t > tFull) lz = -0.25 * Math.sin((t - tFull) * 6) * ramp(t, tFull, tFull + 0.3) * (1 - ramp(t, tDoor - 0.2, tDoor));
  if (!right && t > tDoor) lz = -6.5 * easeIn(clamp((t - tDoor - 0.15) / (tLeave - tDoor - 0.15)));
  const local = V3(0, yF + 0.0, lz); GS.updateMatrixWorld(true);
  const pos = GS.localToWorld(local.clone()); const q = new THREE.Quaternion(); GS.getWorldQuaternion(q); return { pos, q, inG: true };
}
function setGondola(t) { const u = gondU(t); GP.position.copy(cableAt(u)); GS.rotation.x = swing(t); GP.updateMatrixWorld(true); }

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const GC = (off, look, fov = 40) => t => { setGondola(t); const p = GP.position; return [p.clone().add(V3(...off)), p.clone().add(V3(...look)), fov]; };
const CABC = () => GP.position.clone().add(V3(0, yF - GH, 0));
const HCw = (off, look, fov = 40) => t => { const h = heroWorld(t).pos; return [h.clone().add(V3(...off)), h.clone().add(V3(...look)), fov]; };
const cy = -GH - 0.4 - CABH / 2;                     // cabin centre relative to the carriage
const camKeys = [
  [0.0, Ac([ROADX + 2.4, 3.0, -24.5], [ROADX + 0.5, 36, -260], 46)],
  [tSo - 0.3, Ac([ROADX + 2.2, 2.8, -26], [ROADX + 0.5, 38, -260], 46)],
  ...cut(tSo - 0.25, GC([9, cy + 1.5, -9], [0, cy, 0], 44)),
  [tCutHalf - 0.05, GC([8.5, cy + 1.2, -7.5], [0, cy, 0], 44)],
  ...cut(tCutHalf, Ac([150, 70, -95], [0, 60, -150], 44)),
  [tYour - 0.3, Ac([148, 72, -100], [0, 62, -150], 44)],
  ...cut(tYour - 0.25, GC([7, 3, 7], [0, -20, -2], 60)),
  [tAndH - 0.3, GC([6.8, 2.8, 6.8], [0, -20, -2], 60)],
  ...cut(tAndH - 0.25, GC([10, cy - 2.5, -14], [0, cy + 0.5, 0], 42)),
  [S('hook2').end + 0.5, GC([9.5, cy - 2.5, -13], [0, cy + 0.6, 0], 42)],
  // wrong
  ...cut(S('wrong1').start - 0.1, GC([7, cy + 0.6, -5.5], [0, cy - 0.4, -0.5], 40)),
  [tBad - 0.2, GC([7.2, cy + 0.6, -5.8], [0, cy - 0.4, -0.5], 40)],
  ...cut(tBad - 0.15, GC([24, cy - 1, 0], [0, cy + 1.5, 0], 40)),
  [tDoor - 0.2, GC([25, cy - 2, 2], [0, cy + 0.5, -1], 42)],
  ...cut(tOut - 0.35, HCw([22, 6, 16], [0, -6, -6], 48)),
  [tSlide - 0.1, HCw([22, 10, 16], [0, -2, -4], 48)],
  ...cut(tSlide - 0.05, HCw([6, 3.8, 13], [0, 0.5, -2], 46)),
  [tOver - 0.3, HCw([6, 3.8, 13], [0, 0.5, -2], 46)],
  ...cut(tOver - 0.25, Ac([PX - 7, 9, -112], [PX, 5, -40], 40)),
  [tSplash - 0.1, Ac([PX - 6, 9.5, -108], [PX, 3, -30], 46)],
  ...cut(tInto - 0.2, Ac([PX + 7, 7.0, -24 - 9], [PX, 1.2, -24], 42)),
  [S('wrong3').end + 0.3, Ac([PX + 6.5, 6.6, -24 - 8.5], [PX, 1.3, -24], 42)],
  [tRew0, Ac([PX + 20, 14, -24 - 22], [PX, 2, -24], 46)],
  // right
  ...cut(tRew1, GC([10, cy - 2.5, -14], [0, cy + 0.5, 0], 42)),
  ...cut(tStay - 0.15, GC([7, cy + 0.6, -5.5], [0, cy - 0.4, -0.5], 40)),
  [tNo + 0.5, GC([6.6, cy + 0.6, -5.2], [0, cy - 0.4, -0.5], 40)],
  ...cut(tOpenB - 0.2, GC([5.6, cy + 0.9, 4.6], [0, cy - 0.4, 1.3], 40)),
  [S('right3').end + 0.2, GC([5.3, cy + 0.9, 4.3], [0, cy - 0.4, 1.3], 40)],
  ...cut(tOne - 0.2, GC([-6.2, cy + 0.9, -3.6], [-0.6, cy - 0.3, -2.2], 40)),
  [S('right4').end + 0.2, GC([-6.0, cy + 0.9, -3.4], [-0.6, cy - 0.3, -2.2], 40)],
  ...cut(tBzz - 0.15, GC([9, cy - 3, 9], [0, -2.5, 0], 48)),
  [tWakes - 0.3, GC([9.5, cy - 3, 9.5], [0, -2.5, 0], 48)],
  ...cut(tWakes - 0.25, t => { setGondola(t); const p = GP.position; return [p.clone().add(V3(14, 12, -26)), V3(0, 10, 60), 50]; }),
  [tTop - 0.25, t => { setGondola(t); const p = GP.position; return [p.clone().add(V3(13, 13, -25)), V3(0, 10, 60), 50]; }],
  ...cut(tTop - 0.2, Ac([0, TS.y - 2.4, TS.z - 31], [0, TS.y - 7.5, TS.z + 2], 44)),
  [tBobble - 0.3, Ac([0, TS.y - 2.6, TS.z - 26], [0, TS.y - 7.5, TS.z + 2], 44)],
  ...cut(tBobble - 0.25, Ac([1.5, TS.y - 4.8, TS.z - 11], [0, TS.y - 7.2, TS.z + 1], 44)),
  [S('right7').start, Ac([1.8, TS.y - 4.6, TS.z - 12], [0, TS.y - 7.2, TS.z + 1], 44)],
  [TOTAL, Ac([14, TS.y + 12, TS.z - 52], [0, TS.y - 12, TS.z + 40], 48)],
];
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {};
function leadGeo(a, b, mid, u) { const c = new THREE.QuadraticBezierCurve3(a, mid, b); const pts = c.getPoints(24).slice(0, Math.max(2, Math.round(24 * u) + 1)); return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.03, 6, false); }
function update(t) {
  const right = isRight(t);
  setGondola(t);
  // ---- hero ----
  const hw = heroWorld(t);
  hero.position.copy(hw.pos); hero.quaternion.copy(hw.q); ud.prev = null; ud.bodyG.rotation.set(0, 0, 0); ud.bodyG.position.y = 0;
  if (t < tSo - 0.05) { hero.rotation.set(0, 0, 0); }
  const spin = !right && t > tFull - 0.05 && t < tDoor; ud.wheels.forEach(w => w.rotation.x = spin ? -t * 55 : (hw.slide ? -t * 20 : 0));
  ud.tl.emissiveIntensity = spin ? 1.6 : 0.35;
  const lightsOnCar = !(right && t > tEngine - 0.05 && t < tTop);
  ud.hl.emissiveIntensity = lightsOnCar ? 1.2 : 0.05; hlM.opacity = lightsOnCar && t < tWhat + 30 && !(hw.pos.y < 3 && !right && t > tSplash) ? 0.55 : 0;
  // lids
  const bootU = right ? win(t, tOpenB - 0.05, tCableR + 0.2, 0.4) : 0, bonU = right ? win(t, tOne - 0.1, tTop - 0.3, 0.4) : 0;
  BOOT.rotation.x = -1.3 * bootU; BON.rotation.x = 1.25 * bonU;
  const coilU = right ? clamp((t - tLeads + 0.1) / 0.5) : 0; COIL.visible = coilU > 0 && t < tOne + 0.2; COIL.position.set(0.0, 1.05 + 0.5 * back(coilU), 1.75);
  // jump leads in gondola-local coordinates
  const l1 = right ? clamp((t - tOne + 0.1) / (tBatt + 0.2 - tOne + 0.1)) : 0, l2 = right ? clamp((t - tOther) / (tCableR + 0.45 - tOther)) : 0;
  LEADS.forEach((L_, k) => { const vis = right && t > tOne - 0.1 && t < tTop; L_.m.visible = L_.cl.visible = L_.cl2.visible = vis; if (!vis) return;
    const bat = GS.worldToLocal(hero.localToWorld(V3(-0.35 + (k ? 0.12 : -0.12), 1.12, -1.55))), coil = GS.worldToLocal(hero.localToWorld(V3(-0.6 + k * 0.1, 1.15, -2.3)));
    const bx = BOXP.clone().add(V3(0.1 - k * 0.2, -0.2, 0.15)); const a = coil.clone().lerp(bat, clamp(l1 * 1.3)); const mid = bat.clone().lerp(bx, 0.5).add(V3(0, -0.5, 0));
    const u = l2; if (L_.m.geometry) L_.m.geometry.dispose(); L_.m.geometry = leadGeo(bat, bx, mid, Math.max(0.02, u));
    L_.m.visible = l1 >= 1; L_.cl.position.copy(a); L_.cl2.position.copy(new THREE.QuadraticBezierCurve3(bat, mid, bx).getPoint(Math.max(0.02, u))); L_.cl2.visible = l1 >= 1; });
  // ---- doors ----
  const dU = !right ? ease(clamp((t - tDoor - 0.15) / 0.35)) : 0; DOORS[0].rotation.x = -1.7 * dU * (1 + 0.05 * Math.sin(t * 20) * (1 - dU));
  const arrive = right && t > tArrive + 1.6; DOORS[0].rotation.x = right ? -1.55 * ease(clamp((t - tTop - 1.6) / 0.6)) : DOORS[0].rotation.x;
  // ---- power ----
  const on = t < tPower + 0.1 || (right && t > tLights - 0.1);
  const flick = (t > tPower && t < tPower + 0.35) ? (Math.floor(t * 30) % 2) : 1;
  const valleyOn = t < tPower + 0.1 ? flick : (right ? ramp(t, tLights - 0.1, tValley + 0.3) : 0);
  houseM.emissiveIntensity = 1.2 * valleyOn; if (window.HOTEL) window.HOTEL.material.emissiveIntensity = 1.2 * valleyOn;
  TOWER_LAMPS.forEach(l => l.material.color.set(valleyOn > 0.5 ? '#ff2a1a' : '#3a1210'));
  STLIGHTS.forEach(l => l.intensity = 140 * valleyOn);
  const cabOn = t < tPower + 0.1 ? flick : (right && t > tWakes - 0.2 ? 1 : 0);
  CABLAMP.intensity = 6 * cabOn; lampDisc.material.color.set(cabOn > 0.5 ? '#fff1c8' : '#555');
  // ---- sparks ----
  const sp = right ? win(t, tBzz - 0.05, tWakes + 0.3, 0.1) : 0;
  SPARK.forEach((s, k) => { s.s.visible = sp > 0.01; if (!s.s.visible) return; const ph = (t * 2.2 + s.k) % 1; const y = lerp(yF + 1.3, 0.3, ph);
    const lp = GS.localToWorld(V3((s.k - 0.5) * 0.5 + (ph < 0.3 ? -1.45 * (1 - ph / 0.3) : 0), ph < 0.3 ? lerp(yF + 1.35, cy + CABH / 2 + 0.3, ph / 0.3) : y, ph < 0.3 ? -3.05 * (1 - ph / 0.3) : 0));
    s.s.position.copy(lp).add(V3((hash(k + Math.floor(t * 20)) - 0.5) * 0.5, 0, (hash(k + 5 + Math.floor(t * 20)) - 0.5) * 0.5)); s.s.scale.setScalar(0.5 + hash(k + Math.floor(t * 25)) * 0.9); s.s.material.opacity = sp * (0.5 + 0.5 * hash(k * 3 + Math.floor(t * 30))); });
  // ---- hat ----
  const hu = right ? clamp((t - tBobble + 0.25) / 0.55) : 0; HAT.visible = hu > 0;
  if (HAT.visible) { const top = hero.localToWorld(V3(0, 1.62, 0.05)); HAT.position.copy(top).add(V3(0, 9 * (1 - easeIn(hu)), 0)); HAT.quaternion.copy(hero.quaternion);
    if (hu >= 1) { const b = Math.exp(-(t - tBobble - 0.3) * 6) * Math.sin((t - tBobble - 0.3) * 18); HAT.scale.set(1 + 0.12 * b, 1 - 0.15 * b, 1 + 0.12 * b); } else HAT.scale.setScalar(1); }
  // ---- crowd ----
  const cheer = right && t > tCheers - 0.4;
  CROWD.forEach((p, i) => { const j = cheer ? Math.abs(Math.sin(t * 6 + p.ph)) * 0.45 : 0.03 * Math.sin(t * 2 + p.ph); const y = crowdDeckY + j; const face = Math.atan2(-p.x, -(TS.z - 3 - p.z)) + PI;
    _q.setFromEuler(_e.set(0, face, 0)); _m.compose(_v.set(p.x, y + 0.72, p.z), _q, _s.set(1, 1, 1)); CRW.body.setMatrixAt(i, _m);
    _m.compose(_v.set(p.x, y + 1.6, p.z), _q, _s.set(1, 1, 1)); CRW.head.setMatrixAt(i, _m); _m.compose(_v.set(p.x, y + 1.95, p.z), _q, _s.set(1, 1, 1)); CRW.hat.setMatrixAt(i, _m);
    for (const s of [-1, 1]) { const up = cheer ? 2.6 + 0.3 * Math.sin(t * 8 + p.ph + s) : 0.25; const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, face, s * up)); const off = V3(s * 0.4, 1.15, 0).applyQuaternion(_q); const d = V3(0, -0.35, 0).applyQuaternion(q); _m.compose(_v.set(p.x, y, p.z).add(off).add(d), q, _s.set(1, 1, 1)); CRW.arm.setMatrixAt(2 * i + (s > 0 ? 1 : 0), _m); } });
  ['body', 'head', 'hat', 'arm'].forEach(k => CRW[k].instanceMatrix.needsUpdate = true);
  // ---- tub: skiers, steam, splash ----
  const inTub = !right && t > tSplashT;
  SKIERS.forEach(s => { s.arm.rotation.z = inTub && t > tInto - 0.2 ? 2.6 + 0.3 * Math.sin(t * 7 + s.i) : 0.4; s.g.position.y = 0.75 + (inTub ? Math.exp(-(t - tSplashT) * 4) * 0.5 * Math.abs(Math.sin((t - tSplashT) * 10 + s.i)) : 0); });
  STEAM.forEach((p, k) => { const ph = (t * 0.25 + p.k) % 1; p.s.position.set(TUB.x + (p.k - 0.5) * 4.5, 1.2 + ph * 4, TUB.z + (hash(k + 4) - 0.5) * 4.5); p.s.scale.setScalar(0.8 + ph * 1.6); p.s.material.opacity = 0.18 * Math.sin(PI * ph); });
  SPL.forEach(p => { const tt = t - tSplashT; p.s.visible = !right && tt > 0 && tt < 1.4; if (!p.s.visible) return; const r = p.v * tt; p.s.position.set(TUB.x + Math.cos(p.a) * r, 1.2 + p.v * 1.6 * tt - 9 * tt * tt, TUB.z + Math.sin(p.a) * r); p.s.scale.setScalar(0.5 + p.k * 0.6); p.s.material.opacity = 0.9 * (1 - tt / 1.4); });
  // snow spray while sliding
  SNOWP.forEach((p, k) => { const vis = !right && t > tLand && t < tLip; p.s.visible = vis; if (!vis) return; const ph = (t * 3 + p.k) % 1; const b = hero.localToWorld(V3((p.k - 0.5) * 2, 0.3, 2.2)); p.s.position.copy(b).add(V3(0, ph * 1.5, 0)); p.s.scale.setScalar(0.6 + ph * 2); p.s.material.opacity = 0.7 * (1 - ph); });
  const sm = !right ? win(t, tFull - 0.1, tDoor, 0.2) : 0;
  SMOKE.forEach((s, k) => { const ph = (t * 1.5 + k / SMOKE.length) % 1; const side = k % 2 ? 1 : -1; const base = hero.localToWorld(V3(side * 0.85, 0.2, 2.0 + ph * 1.5)); s.position.copy(base).add(V3(0, ph * 0.6, 0)); s.scale.setScalar(0.4 + ph * 1.3); s.material.opacity = 0.35 * sm * Math.sin(PI * ph); s.visible = sm > 0.01; });
  // ---- camera ----
  const c = cam(t); setGondola(t); camera.fov = c.fov; camera.near = 0.15; camera.updateProjectionMatrix();
  applyCam(c, t, 0); camera.updateMatrixWorld(true);
  screen = { gond: project(GP.position.clone().add(V3(0, cy, 0))), hero: project(hero.localToWorld(V3(0, 1.0, 0))), box: project(GS.localToWorld(BOXP.clone())), bat: project(hero.localToWorld(V3(-0.35, 1.0, -1.55))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, r, a, b) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.2); if (f <= 0) return; const k = back((gT - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 10; ctx.strokeStyle = YEL; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('SKI HOLIDAY', '#1565c0', tSki - 0.1, tRoad - 0.2, 56);
    P_('ROAD CLOSED', RED, tRoad - 0.1, tSo - 0.25, 58, iconX);
    P_('CABLE CAR FOR CARS', '#1565c0', tCable0 - 0.15, tHalf - 0.1, 50);
    ringAt(screen.gond, 70, tHalf - 0.05, tYour - 0.3);
    P_('POWER CUT', '#37474f', tPower - 0.1, tYour - 0.3, 58, iconWarn);
    P_('100 METRES UP', RED, tHundred - 0.15, tAndH - 0.3, 56, iconWarn);
    floatText('SQUEAK...', W / 2 + 150, 700, t, tSwing - 0.2, tSwing + 0.9, 80, '#fff', 0.08);
    P_('FULL THROTTLE', RED, tFull - 0.1, tBad - 0.2, 58, iconX);
    floatText('FORWARDS!', W / 2 - 130, 720, t, tFwd - 0.05, tFwd + 0.75, 90, YEL, -0.08);
    floatText('BACKWARDS!', W / 2 + 120, 820, t, tBwd - 0.05, tBwd + 0.7, 90, YEL, 0.08);
    P_('HIGHER AND HIGHER', RED, tHigher - 0.1, tDoor - 0.2, 52, iconWarn);
    floatText('CLANG!', W / 2, 700, t, tDoor + 0.1, tDoor + 1.0, 120, YEL, -0.05);
    P_('HUMAN SLEDGE', RED, tSlide - 0.1, tOver - 0.3, 56);
    P_('SKI JUMP', '#1565c0', tOver - 0.2, tSplash - 0.15, 58);
    floatText('SPLASH!', W / 2, 640, t, tSplash, tSplash + 1.2, 130, '#5fd0ff', -0.06);
    P_('HOTEL HOT TUB', RED, tInto - 0.1, S('wrong3').end + 0.5, 56, iconX);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tEngine - 0.15, 58, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHand - 0.15, 58, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tNo - 0.15, 56, iconCheck);
    P_('NO ROCKING', GREEN, tNo - 0.1, S('right2').end + 0.3, 58, iconCheck);
    P_('JUMP LEADS', GREEN, tLeads - 0.1, tOne - 0.2, 58, iconCheck);
    P_('+ YOUR BATTERY', '#e11d2e', tBatt - 0.15, tOther - 0.15, 54);
    P_('− THE CABLE CAR', '#222', tOther - 0.1, S('right4').end + 0.3, 54);
    floatText('BZZZT!', W / 2, 700, t, tBzz - 0.05, tBzz + 1.4, 140, '#9fe3ff', -0.06);
    P_('LIGHTS BACK ON', GREEN, tLights - 0.1, tTop - 0.25, 56, iconCheck);
    floatText('HOORAY!', W / 2 + 140, 640, t, tCheers - 0.2, tCheers + 1.0, 100, YEL, 0.08);
    P_('A BOBBLE HAT', GREEN, tBobble - 0.15, S('right6').end + 0.4, 56, iconHeart);
  }
}
window.dbg = { hero, GP, GS, heroWorld, gondU };
start(update, hud);
