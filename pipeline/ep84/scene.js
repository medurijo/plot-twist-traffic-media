// Episode 79: Monday morning on the motorway – the services ahead have a giant inflatable gorilla. A gust, the ropes snap,
// and the gorilla comes bouncing down the motorway, straight at you.
// wrong: swerve, zigzag -> it bounces the same way every time, boing, catches your car and hugs it like a banana ->
//        floats away over the fields to the top of the TV tower, like in the movies (biplane circling)
// right: slow down, hazards, banana on a stick out of the sunroof -> gorillas can't resist bananas, it bounces down softly
//        and grabs it -> take the exit, it floats behind you like a balloon on a string -> staff tie it down with ten ropes
//        -> thank-you: a gorilla-size burger on your roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, makeWheel, applyCam, makeLandscape, blink,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, hemi, sun, SKY,
  asphaltMat, _m, _q, _v, _s, _c
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
scene.fog = new THREE.Fog(new THREE.Color('#d2e8f6'), 300, 1400);

// ---------------- timing ----------------
const tMon = WT('hook1', 'Monday'), tUp0 = WT('hook1', 'Up'), tServ = WT('hook1', 'services'), tGiant = WT('hook1', 'giant'), tGor = WT('hook1', 'gorilla');
const tGust = WT('hook2', 'gust'), tRopes = WT('hook2', 'ropes'), tSnap = WT('hook2', 'snap'), tBouncing = WT('hook2', 'bouncing'), tStraight = WT('hook2', 'straight'), tWhat = WT('hook2', 'What');
const tSwerve = WT('wrong1', 'swerve'), tZig = WT('wrong1', 'Zigzag'), tL1 = WT('wrong1', 'Left'), tR1 = WT('wrong1', 'right'), tL2 = WT('wrong1', 'left', 1);
const tBad = WT('wrong2', 'Bad'), tSame = WT('wrong2', 'same'), tEvery = WT('wrong2', 'Every'), tBoing = WT('wrong2', 'Boing'), tCatch = WT('wrong2', 'catches'), tHugs = WT('wrong2', 'hugs'), tBanana = WT('wrong2', 'banana');
const tFloats = WT('wrong3', 'floats'), tOver = WT('wrong3', 'Over'), tFields = WT('wrong3', 'fields'), tTop = WT('wrong3', 'top'), tTower = WT('wrong3', 'tower'), tMovies = WT('wrong3', 'Like');
const tSlow = WT('right2', 'Slow'), tHaz = WT('right2', 'Hazards'), tSun = WT('right2', 'sunroof'), tBan = WT('right2', 'banana'), tStick = WT('right2', 'stick');
const tResist = WT('right3', 'resist'), tNot = WT('right3', 'Not'), tInfl = WT('right3', 'inflatable'), tSoft = WT('right3', 'softly'), tBDown = WT('right3', 'down'), tGrab = WT('right3', 'grabs');
const tExit = WT('right4', 'exit'), tNice = WT('right4', 'Nice'), tFloatR = WT('right4', 'floats'), tBalloon = WT('right4', 'balloon'), tString = WT('right4', 'string');
const tStaff = WT('right5', 'staff'), tTie = WT('right5', 'tie'), tTen = WT('right5', 'Ten'), tTime = WT('right5', 'time');
const tThank = WT('right6', 'thank'), tFree = WT('right6', 'free'), tBurger = WT('right6', 'burger'), tGsize = WT('right6', 'Gorilla'), tSize = WT('right6', 'size');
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

// ---------------- motorway ----------------
const XL = 3.0, XR = 6.6;            // hero carriageway lanes (driving -z, right side = +x)
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(-11, 11, -760, 760, roadM, 0.04, 80);
for (const s of [-1, 1]) { plane(s * 1.25 - 0.08, s * 1.25 + 0.08, -760, 760, mk, 0.05, 4); plane(s * 8.5 - 0.09, s * 8.5 + 0.09, -760, 760, mk, 0.05, 4); }
{ const dash = new THREE.PlaneGeometry(0.16, 6); dash.rotateX(-PI / 2); const list = [];
  for (let z = -756; z < 756; z += 15) for (const x of [-4.8, 4.8]) list.push([x, z]);
  const im = new THREE.InstancedMesh(dash, mk, list.length); list.forEach(([x, z], i) => { _m.makeTranslation(x, 0.055, z); im.setMatrixAt(i, _m); }); im.receiveShadow = true; scene.add(im); }
// median concrete barrier + outer guard rails
{ const cb = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 1520), L('#c9c6bf')); cb.position.set(0, 0.42, 0); cb.castShadow = true; cb.receiveShadow = true; scene.add(cb);
  const railM = STD('#b0bec5', { metalness: 0.6, roughness: 0.35 });
  const rail = (x, z0, z1) => { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.32, z1 - z0), railM); r.position.set(x, 0.62, (z0 + z1) / 2); r.castShadow = true; scene.add(r);
    const n = Math.floor((z1 - z0) / 4); const pg = new THREE.InstancedMesh(new THREE.BoxGeometry(0.12, 0.7, 0.12), railM, n); for (let i = 0; i < n; i++) { _m.makeTranslation(x, 0.35, z0 + 2 + i * 4); pg.setMatrixAt(i, _m); } scene.add(pg); };
  rail(-11.2, -760, 760); rail(11.2, -760, -238); rail(11.2, -192, 760); }
// exit slip road + car park
plane(11.2, 74, -322, -190, roadM, 0.045, 16);

for (let k = 0; k < 8; k++) { const x = 46 + k * 3.2; plane(x - 0.06, x + 0.06, -278, -272, mk, 0.05, 2); plane(x - 0.06, x + 0.06, -246, -240, mk, 0.05, 2); }
const G0 = V3(30, 0, -254);   // gorilla home
// services building
{ const bld = new THREE.Mesh(new THREE.BoxGeometry(26, 7, 22), L('#f3efe6')); bld.position.set(60, 3.5, -300); bld.castShadow = true; bld.receiveShadow = true; scene.add(bld);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(28, 0.8, 24), L('#c62828')); roof.position.set(60, 7.4, -300); roof.castShadow = true; scene.add(roof);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(18, 3.6), STD('#8fb3c9', { roughness: 0.1, metalness: 0.4 })); glass.position.set(60, 2.2, -288.95); scene.add(glass);
  const sT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd60a'; c.font = '900 128px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GORILLA BURGERS', w / 2, h / 2 + 8, w - 40); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(22, 5.5), L('#fff', { map: sT })); sg.position.set(60, 10.6, -288.6); scene.add(sg);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(22.6, 6, 0.5), L('#8e1b1b')); sb.position.set(60, 10.6, -289); scene.add(sb);
  // petrol canopy
  const can = new THREE.Mesh(new THREE.BoxGeometry(16, 0.8, 9), L('#fafafa')); can.position.set(60, 5.2, -262); can.castShadow = true; scene.add(can);
  const cb = new THREE.Mesh(new THREE.BoxGeometry(16.1, 0.3, 9.1), L('#c62828')); cb.position.set(60, 4.75, -262); scene.add(cb);
  for (const x of [54, 66]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.8, 0.5), L('#e0e0e0')); p.position.set(x, 2.4, -262); p.castShadow = true; scene.add(p);
    const pump = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.6, 0.6), L('#c62828')); pump.position.set(x + 2, 0.8, -262); pump.castShadow = true; scene.add(pump); } }
// exit sign at the roadside
{ const sT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.fillText('SERVICES', w / 2, 100); c.font = '800 46px Inter'; c.fillText('GORILLA BURGERS', w / 2, 175, w - 50); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.1), L('#fff', { map: sT })); s.position.set(13.2, 3.3, -120); scene.add(s);
  for (const dx of [-1.6, 1.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.3, 6), STD('#9e9e9e')); p.position.set(13.2 + dx, 1.6, -120.05); scene.add(p); } }
// parked cars at the services
const cols = ['#e53935', '#fdd835', '#43a047', '#f5f5f5', '#8e24aa', '#ff7043', '#90a4ae', '#26a69a'];
for (let k = 0; k < 7; k++) { const c = makeCar(cols[k % cols.length]); c.position.set(47.6 + k * 3.2, 0, -275); }
for (let k = 0; k < 6; k++) { const c = makeCar(cols[(k + 3) % cols.length]); c.position.set(47.6 + k * 3.2 + (k > 2 ? 3.2 : 0), 0, -243); c.rotation.y = PI; }
// traffic on the other carriageway (static-ish, moving +z)
const ONC = Array.from({ length: 6 }, (_, i) => { const c = makeCar(cols[(i * 3 + 1) % cols.length]); c.rotation.y = PI; return { c, x: i % 2 ? -3.0 : -6.6, z0: -600 + i * 190 }; });
// TV tower
const T0 = V3(175, 0, -560), TPOD = 64, TTOP = 69.5;
{ const tm = L('#e9e6df'); const sh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.6, TPOD, 20), tm); sh.position.set(T0.x, TPOD / 2, T0.z); sh.castShadow = true; scene.add(sh);
  const pod = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 6.5, 5.5, 32), tm); pod.position.set(T0.x, TPOD + 2.75, T0.z); pod.castShadow = true; scene.add(pod);
  const win_ = new THREE.Mesh(new THREE.CylinderGeometry(8.0, 7.4, 1.8, 32, 1, true), STD('#37566b', { roughness: 0.15, metalness: 0.5 })); win_.position.set(T0.x, TPOD + 2.8, T0.z); scene.add(win_);
  const deck = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 8.5, 0.6, 32), L('#bdbdbd')); deck.position.set(T0.x, TTOP - 0.3, T0.z); deck.receiveShadow = true; scene.add(deck);
  for (let i = 0; i < 6; i++) { const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.45 - i * 0.05, 0.5 - i * 0.05, 3.2, 10), L(i % 2 ? '#e53935' : '#fafafa')); seg.position.set(T0.x, TTOP + 1.6 + i * 3.2, T0.z - 4.5); seg.castShadow = true; scene.add(seg); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: '#ff3b30', toneMapped: false })); lamp.position.set(T0.x, TTOP + 19.6, T0.z - 4.5); scene.add(lamp); }
makeLandscape({ seed: 79, trees: 1400, near: [60, -200, 200, 300],
  avoid: (x, z) => Math.abs(x) < 17 || (x > 10 && x < 84 && z < -176 && z > -332) || Math.hypot(x - T0.x, z - T0.z) < 16,
  fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 18 || (x + w / 2 > 8 && x - w / 2 < 86 && z - d / 2 < -170 && z + d / 2 > -336) || (Math.abs(x - T0.x) < w / 2 + 14 && Math.abs(z - T0.z) < d / 2 + 14) });

// ---------------- gorilla (inflatable) ----------------
const GOR = new THREE.Group(); scene.add(GOR);       // world pose (yaw), bounce squash on GSQ
const GSQ = new THREE.Group(); GOR.add(GSQ);
const vin = c => STD(c, { roughness: 0.32, metalness: 0.0, envMapIntensity: 1.1 });
const furM = vin('#3b3a45'), skinM = vin('#d9b38c'), darkM = vin('#1c1b22'), redCap = vin('#d32f2f'), yelM = vin('#ffca28');
const G = {};
{ const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1, p = GSQ) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const sp = r => new THREE.SphereGeometry(r, 28, 20);
  for (const s of [-1, 1]) { add(new THREE.CapsuleGeometry(1.25, 1.4, 8, 16), furM, s * 1.7, 1.75, 0.2); add(sp(1.2), darkM, s * 1.7, 0.55, 0.9, 1, 0.55, 1.35); }
  add(sp(4.0), furM, 0, 6.2, 0, 1.0, 1.15, 0.85);
  add(sp(3.0), skinM, 0, 5.8, 1.55, 0.88, 1.02, 0.55);
  const HEAD = new THREE.Group(); HEAD.position.set(0, 11.0, 0.5); GSQ.add(HEAD); G.head = HEAD;
  add(sp(2.45), furM, 0, 0.3, 0, 1, 1, 1, HEAD);
  add(sp(1.75), skinM, 0, 0.55, 1.15, 1.12, 0.95, 0.68, HEAD);
  add(sp(1.55), skinM, 0, -0.75, 1.65, 1.22, 0.78, 0.82, HEAD);
  const brow = add(new THREE.CapsuleGeometry(0.42, 2.0, 6, 12), furM, 0, 1.35, 2.05, 1, 1, 1, HEAD); brow.rotation.z = PI / 2; G.brow = brow;
  for (const s of [-1, 1]) add(sp(0.17), darkM, s * 0.38, -0.5, 2.85, 1.3, 0.9, 0.8, HEAD);
  G.eyes = [-1, 1].map(s => { const eg = new THREE.Group(); eg.position.set(s * 0.72, 0.72, 2.0); HEAD.add(eg);
    const w = add(sp(0.5), STD('#ffffff', { roughness: 0.2 }), 0, 0, 0, 1, 1.1, 0.8, eg); const p = add(sp(0.27), STD('#141414', { roughness: 0.15 }), 0, -0.04, 0.33, 1, 1, 0.6, eg);
    const hl = add(sp(0.08), new THREE.MeshBasicMaterial({ color: '#fff' }), 0.08, 0.06, 0.52, 1, 1, 0.5, eg); return { eg, w, p, hl }; });
  // mouth: smile arc + open "O"
  G.smile = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.11, 8, 20, PI), darkM); G.smile.position.set(0, -1.05, 2.68); G.smile.rotation.set(-0.3, 0, PI); HEAD.add(G.smile);
  G.oh = add(sp(0.42), STD('#5a1a1a'), 0, -1.12, 2.62, 1, 1.15, 0.5, HEAD); G.oh.visible = false;
  for (const s of [-1, 1]) { add(sp(0.62), furM, s * 2.35, 0.45, 0, 0.6, 1, 1, HEAD); add(sp(0.36), skinM, s * 2.55, 0.45, 0.12, 0.45, 0.8, 0.8, HEAD); }
  // red cap with yellow peak
  add(new THREE.SphereGeometry(2.5, 28, 14, 0, PI * 2, 0, PI * 0.36), redCap, 0, 0.45, -0.12, 1, 1, 1, HEAD);
  const peak = add(new THREE.CylinderGeometry(1.7, 1.7, 0.16, 24, 1, false, PI * 0.5, PI), yelM, 0, 2.05, 1.2, 1, 1, 1, HEAD); peak.rotation.x = 0.18;
  // arms: shoulder pivot -> stretched capsule, separate fists
  G.arms = [-1, 1].map(s => { const sh = V3(s * 3.55, 8.3, 0.1);
    const piv = new THREE.Group(); piv.position.copy(sh); GSQ.add(piv);
    const arm = add(new THREE.CapsuleGeometry(1.0, 4.6, 8, 16), furM, 0, -3.3, 0, 1, 1, 1, piv);
    const fist = new THREE.Group(); GSQ.add(fist);
    add(sp(1.25), furM, 0, 0, 0, 1.05, 1, 1, fist); add(sp(0.7), skinM, 0, -0.35, 0.75, 1.1, 0.7, 0.6, fist);
    return { s, sh, piv, arm, fist }; });
  // tether ring around the waist
  const ring = new THREE.Mesh(new THREE.TorusGeometry(3.85, 0.12, 6, 40), STD('#ffca28')); ring.rotation.x = PI / 2; ring.position.y = 5.0; GSQ.add(ring);
  GOR.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const REACH = 6.6, _dn = V3(0, -1, 0);
function setArm(a, target) { // target in GSQ local space
  const d = target.clone().sub(a.sh); const len = d.length(); d.normalize();
  a.piv.quaternion.setFromUnitVectors(_dn, d); a.piv.scale.set(1, clamp(len / REACH, 0.55, 1.45), 1);
  a.fist.position.copy(target);
}
const REST = [V3(-5.0, 3.3, 1.0), V3(5.0, 3.3, 1.0)];
function gLocal(pw) { GOR.updateMatrixWorld(true); return GSQ.worldToLocal(pw.clone()); }

// ---------------- ropes (snapped + tied) ----------------
const ropeM = STD('#f5f0e1', { roughness: 0.8 });
const ropeGeo = new THREE.CylinderGeometry(0.09, 0.09, 1, 6); ropeGeo.translate(0, 0.5, 0);
function mkRope() { const r = new THREE.Mesh(ropeGeo, ropeM); r.castShadow = true; scene.add(r); return r; }
function setRope(r, a, b) { const d = b.clone().sub(a); const l = d.length(); r.position.copy(a); r.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); r.scale.set(1, Math.max(0.01, l), 1); }
const pegM = STD('#ffca28'); const pegGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.6, 8);
const OLD = [PI * 0.25, PI * 0.75, PI * 1.25, PI * 1.75].map(a => { const peg = new THREE.Mesh(pegGeo, pegM); peg.position.set(G0.x + 8 * Math.cos(a), 0.3, G0.z + 8 * Math.sin(a)); scene.add(peg); return { a, r: mkRope(), peg }; });
const NEWA = []; for (let k = 0; k < 12; k++) { const a = PI / 2 + (k - 5.5) * (2 * PI / 12) + PI; NEWA.push(a); }
// skip the two pegs in front (towards -z, where the car parks) -> 10 ropes
const NEW = NEWA.filter(a => Math.sin(a) > -0.75 || Math.abs(Math.cos(a)) > 0.6).slice(0, 10).map(a => { const peg = new THREE.Mesh(pegGeo, pegM); peg.position.set(G0.x + 9.5 * Math.cos(a), 0.3, G0.z + 9.5 * Math.sin(a)); scene.add(peg); return { a, r: mkRope(), peg }; });
function ringPt(a, yo = 5.0) { GSQ.updateMatrixWorld(true); return GSQ.localToWorld(V3(3.85 * Math.cos(a), yo, 3.85 * Math.sin(a))); }

// ---------------- staff ----------------
function makePerson(shirt) {
  const g = new THREE.Group(); const sk = STD('#f0c39d'), sh = STD(shirt), pa = STD('#37474f');
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.85, 8), pa); l.position.set(s * 0.14, 0.43, 0); g.add(l); }
  const tor = new THREE.Group(); tor.position.y = 0.85; g.add(tor);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.28, 0.75, 12), sh); b.position.y = 0.37; tor.add(b);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.26, 14, 10), sk); hd.position.y = 1.02; tor.add(hd);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 8, 0, PI * 2, 0, PI * 0.45), STD('#ffca28')); cap.position.y = 1.05; tor.add(cap);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), STD('#111')); e.position.set(s * 0.09, 1.06, 0.24); tor.add(e); }
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.32, 0.68, 0); tor.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.62, 8), sh); a.position.y = -0.31; p.add(a); return p; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData.arms = arms; scene.add(g); return g;
}
const STAFF = [[G0.x - 9, G0.z + 4.5, 2.2], [G0.x + 8.5, G0.z + 6, -2.4], [G0.x + 11, G0.z + 1, -1.6]].map(([x, z, ry], i) => { const p = makePerson('#d32f2f'); p.position.set(x, 0.05, z); p.rotation.y = ry; return p; });

// ---------------- hero ----------------
const heroP = new THREE.Group(); scene.add(heroP);
const hero = makeCar('#1e88e5'); scene.remove(hero); heroP.add(hero); hero.position.y = -0.8;
const ud = hero.userData;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const glowSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hazL = [[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].map(p => { const s = glowSp('#ffa000', 0.8); s.position.set(...p); ud.bodyG.add(s); return s; });
// banana on a stick (rises out of the sunroof)
const ROD = new THREE.Group(); ROD.position.set(0, 1.55, 0.25); ud.bodyG.add(ROD);
const ROD_H = 3.2;
{ const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, ROD_H, 8), STD('#8d6e63')); pole.position.y = ROD_H / 2; pole.castShadow = true; ROD.add(pole);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), STD('#e53935')); tip.position.y = ROD_H; ROD.add(tip); }
function makeBanana(sc) {
  const g = new THREE.Group(); const pts = []; for (let i = 0; i <= 12; i++) { const a = -0.9 + 1.8 * i / 12; pts.push(V3(Math.sin(a) * 1.0, -Math.cos(a) * 1.0 + 1.0, 0)); }
  const curve = new THREE.CatmullRomCurve3(pts); const N = 24, R = 10;
  const geo = new THREE.TubeGeometry(curve, N, 0.24, R, false);
  const pos = geo.attributes.position; const col = [];
  for (let i = 0; i < pos.count; i++) { const seg = Math.floor(i / (R + 1)); const u = seg / N; const k = Math.sin(PI * u); // taper
    const c = curve.getPoint(u); _v.set(pos.getX(i), pos.getY(i), pos.getZ(i)).sub(c).multiplyScalar(0.35 + 0.65 * k); pos.setXYZ(i, c.x + _v.x, c.y + _v.y, c.z + _v.z);
    const brown = u < 0.06 || u > 0.94; col.push(...(brown ? [0.35, 0.22, 0.1] : [1, 0.85, 0.15])); }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, STD('#ffffff', { vertexColors: true, roughness: 0.5 })); m.castShadow = true; g.add(m); g.scale.setScalar(sc); scene.add(g); return g;
}
const BAN = makeBanana(0.9);
const STRING = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 5), STD('#ff5252')); STRING.geometry.translate(0, 0.5, 0); scene.add(STRING);
// burger
const BURG = new THREE.Group(); scene.add(BURG);
{ const bunM = STD('#d9922e', { roughness: 0.55 }), add = (geo, m, y, sy = 1) => { const o = new THREE.Mesh(geo, m); o.position.y = y; o.scale.y = sy; o.castShadow = true; o.receiveShadow = true; BURG.add(o); return o; };
  add(new THREE.CylinderGeometry(1.35, 1.25, 0.42, 32), bunM, 0.21);
  add(new THREE.CylinderGeometry(1.42, 1.42, 0.36, 32), STD('#5d3a1f', { roughness: 0.8 }), 0.6);
  const ch = add(new THREE.BoxGeometry(2.3, 0.07, 2.3), STD('#ffc928'), 0.82); ch.rotation.y = PI / 4;
  add(new THREE.CylinderGeometry(1.5, 1.5, 0.1, 18), STD('#58b947'), 0.9);
  add(new THREE.CylinderGeometry(1.3, 1.3, 0.12, 24), STD('#e53935'), 1.0);
  add(new THREE.SphereGeometry(1.4, 32, 16, 0, PI * 2, 0, PI / 2), bunM, 1.05, 0.62);
  const seeds = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), STD('#fff8e1'), 40);
  for (let i = 0; i < 40; i++) { const a = hash(i) * PI * 2, r = 1.15 * Math.sqrt(hash(i + 50)); const y = 1.05 + 0.62 * Math.sqrt(Math.max(0, 1.96 - r * r)); _m.compose(_v.set(Math.cos(a) * r, y, Math.sin(a) * r), _q.setFromEuler(new THREE.Euler(0, a, 0)), _s.set(1.4, 0.7, 0.8)); seeds.setMatrixAt(i, _m); }
  BURG.add(seeds); }
const STARS = Array.from({ length: 16 }, (_, i) => { const s = glowSp(i % 2 ? '#ffd54f' : '#ffffff', 0.5); scene.add(s); return { s, a: hash(i + 3) * PI * 2, k: hash(i + 11) }; });
const HEARTS = Array.from({ length: 6 }, (_, i) => { const tx = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ff4d6d'; c.beginPath(); c.moveTo(64, 112); c.bezierCurveTo(-10, 60, 20, 6, 64, 38); c.bezierCurveTo(108, 6, 138, 60, 64, 112); c.fill(); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false })); s.scale.setScalar(1.6); scene.add(s); return s; });

// ---------------- biplane ----------------
const PLANE = new THREE.Group(); scene.add(PLANE);
{ const pm = STD('#e53935'), wm = STD('#fff3e0'); const f = new THREE.Mesh(new THREE.CapsuleGeometry(0.55, 3.6, 6, 12), pm); f.rotation.x = PI / 2; PLANE.add(f);
  for (const y of [-0.45, 0.85]) { const w = new THREE.Mesh(new THREE.BoxGeometry(7.5, 0.12, 1.3), wm); w.position.set(0, y, -0.6); PLANE.add(w); }
  const tl = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.8), wm); tl.position.set(0, 0.1, 2.2); PLANE.add(tl);
  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.0, 0.8), pm); fin.position.set(0, 0.6, 2.2); PLANE.add(fin);
  const prop = new THREE.Mesh(new THREE.CircleGeometry(1.0, 16), new THREE.MeshBasicMaterial({ color: '#cfd8dc', transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false })); prop.position.z = -2.45; prop.userData.noAO = true; PLANE.add(prop);
  PLANE.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- motion ----------------
// hook / wrong: hero on the right lane, gorilla bounces towards it along +z
const HZ = mono([[0, 200], [tBouncing, 15], [tBoing + 0.05, -147]]);
const tLand0 = tBouncing - 0.05;           // first landing on the motorway
const GZ = t => t < tLand0 ? lerp(G0.z, -250, ramp(t, tSnap, tLand0)) : -250 + 8 * (t - tLand0);
const BP = 1.12;                            // bounce period
// zigzag: hero x
const HX = mono([[0, XR], [tSwerve, XR], [tL1 - 0.25, XR - 0.3], [tL1 + 0.25, XL], [tR1 + 0.25, 8.2], [tL2 + 0.3, XL], [tBad + 0.4, 8.0], [tSame + 0.2, XL + 0.3], [tEvery + 0.3, 8.0], [tBoing - 0.25, 5.2], [tBoing + 0.3, 5.0]]);
const tHold = tCatch;                       // car in the arms
const CATCHZ = HZ(tBoing + 0.05);
// wrong3: flight to the TV tower
const FLY = new THREE.CubicBezierCurve3(V3(5.0, 0.6, CATCHZ), V3(20, 30, CATCHZ - 60), V3(T0.x - 50, TTOP + 30, T0.z + 120), V3(T0.x + 1.0, TTOP, T0.z + 1.0));
const flyU = mono([[tFloats - 0.1, 0], [tOver + 0.4, 0.1], [tTower - 0.1, 0.94], [tTower + 0.6, 1]]);
// right: hero slows, gorilla softly comes down in front, then the exit
const RZ0 = HZ(REW_TARGET), GZR0 = GZ(REW_TARGET);
const HZr = mono([[tRew1, RZ0], [tSlow, RZ0 - 14.5 * (tSlow - tRew1)], [tSun, -150], [tSoft, -184], [tGrab, -194], [tExit - 0.2, -196.5]]);
const GZr = mono([[tRew1, GZR0], [tResist, -212], [tSoft, -205], [tGrab, -200]]);
const PATH = new THREE.CatmullRomCurve3([V3(XR, 0, -196.5), V3(7.4, 0, -204), V3(9.8, 0, -214), V3(14, 0, -225), V3(21, 0, -233), V3(27, 0, -240), V3(30, 0, -250), V3(30, 0, -262)]);
const PL = PATH.getLength();
const PS = mono([[tExit - 0.2, 0], [tNice, 0.2], [tString, 0.9], [tStaff - 0.2, 1]]);
const CARPARK = PATH.getPointAt(1);   // (30, -262)

// gorilla state per time: position, yaw, squash, poses
function bounceY(t, t0, Hb) { const ph = (t - t0) / BP; const f = ph - Math.floor(ph); return Hb * 4 * f * (1 - f); }
function squashAt(t, t0) { const ph = (t - t0) / BP; const f = ph - Math.floor(ph); const d = Math.min(f, 1 - f); return d < 0.07 ? 1 - (0.07 - d) / 0.07 * 0.18 : 1; }

let screen = {};
let spin = 0, prevPos = null;
const _M4 = new THREE.Matrix4();
function placeHero(p, yaw, roll = 0, pitch = 0) { heroP.position.copy(p); heroP.rotation.set(pitch, yaw, roll, 'YXZ'); }

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HeroW = (off, lookOff, fov = 40) => t => { const p = heroP.position; return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + lookOff[0], lookOff[1], p.z + lookOff[2]), fov]; };
const HeroZ = (x, off, lookOff, fov = 40) => t => { const p = heroP.position; return [V3(x, off[1], p.z + off[2]), V3(lookOff[0], lookOff[1], p.z + lookOff[2]), fov]; };
const GorW = (off, lk, fov = 44, damp = 1) => t => { const p = GOR.position; const y = p.y * damp; return [V3(p.x + off[0], y + off[1], p.z + off[2]), V3(p.x + lk[0], y + lk[1], p.z + lk[2]), fov]; };
const Mid = (off, fov = 40) => t => { const a = heroP.position, b = GOR.position; return [V3(a.x + off[0], off[1], a.z + off[2]), V3((a.x + b.x) / 2, 5, (a.z + b.z) / 2), fov]; };
const camKeys = [
  [0.0, HeroW([-1.6, 3.2, 10], [0, 2.0, -30], 42)],
  [tUp0 - 0.25, HeroW([-1.4, 3.0, 9], [0, 2.0, -30], 42)],
  ...cut(tUp0 - 0.2, Ac([12, 3.6, -222], [30, 8.5, -254], 46)),
  [tGust - 0.25, Ac([13, 3.8, -224], [30, 8.0, -254], 46)],
  ...cut(tGust - 0.2, Ac([9, 3, -226], [28, 8, -254], 50)),
  [tBouncing - 0.3, Ac([8, 4, -222], [14, 9, -252], 50)],
  ...cut(tBouncing - 0.25, HeroW([-1.8, 2.6, 8], [0, 6.5, -120], 26)),
  [S('hook2').end + 0.4, HeroW([-1.8, 2.8, 8], [0, 6.5, -100], 30)],
  // wrong
  [tSwerve - 0.3, HeroW([-1.8, 2.8, 8], [0, 6.0, -90], 30)],
  ...cut(tSwerve - 0.25, HeroZ(5.0, [0, 9, 20], [5, 4, -40], 40)),
  [tBad - 0.2, HeroZ(5.0, [0, 9.5, 18], [5, 5, -36], 40)],
  ...cut(tBad - 0.15, Mid([-1, 14, 30], 40)),
  [tBoing - 0.3, Mid([-1, 13, 28], 40)],
  ...cut(tBoing - 0.25, Ac([14, 5, CATCHZ + 27], [5, 5.0, CATCHZ], 44)),
  [tHugs - 0.3, Ac([13, 5.5, CATCHZ + 25], [5, 6.0, CATCHZ], 44)],
  ...cut(tHugs - 0.25, GorW([3, 7.5, 21], [0, 5.8, 0], 44, 0.6)),
  [tFloats - 0.2, GorW([3, 7.8, 20.5], [0, 6.0, 0], 44, 0.6)],
  ...cut(tFloats - 0.15, GorW([-12, 3, 38], [0, 7, 0], 46)),
  [tOver - 0.2, GorW([-14, 0, 38], [0, 8, 0], 46)],
  ...cut(tOver - 0.15, GorW([-26, 10, 30], [0, 5, 0], 42)),
  [tTop - 0.3, GorW([-24, 9, 30], [0, 5, 0], 42)],
  ...cut(tTop - 0.25, Ac([T0.x - 24, TTOP + 5, T0.z + 46], [T0.x, TTOP + 8, T0.z], 42)),
  [tMovies - 0.2, Ac([T0.x - 21, TTOP + 6, T0.z + 40], [T0.x, TTOP + 9, T0.z], 42)],
  [tRew0, Ac([T0.x - 30, TTOP + 3, T0.z + 56], [T0.x, TTOP + 9, T0.z], 42)],
  // right
  ...cut(tRew1, HeroZ(5.0, [0, 8, 19], [5, 4, -40], 40)),
  [tSun - 0.25, HeroZ(5.0, [0, 7, 16], [5, 4, -36], 40)],
  ...cut(tSun - 0.2, HeroW([-2.4, 4.2, 7.5], [0, 3.6, -8], 46)),
  [tResist - 0.35, HeroW([-2.2, 4.4, 7.2], [0, 4.0, -12], 46)],
  ...cut(tResist - 0.3, GorW([2, 11, 30], [0, 9.0, 0], 40, 1.0)),
  [tSoft - 0.3, GorW([2, 10.5, 28], [0, 8.8, 0], 40, 1.0)],
  ...cut(tSoft - 0.25, HeroW([-9, 4, 24], [0, 6.5, -5], 48)),
  [tExit - 0.2, HeroW([-8, 4, 22], [0, 6.5, -5], 48)],
  ...cut(tExit - 0.15, Ac([4, 13, -150], [12, 4, -215], 44)),
  [tFloatR - 0.3, Ac([4, 13, -158], [18, 5, -226], 44)],
  ...cut(tFloatR - 0.25, Ac([34, 5.5, -290], [22, 6.5, -236], 48)),
  [tStaff - 0.25, Ac([34, 5.5, -288], [28, 6, -250], 48)],
  ...cut(tStaff - 0.2, Ac([20, 12, -296], [30, 4.5, -256], 46)),
  [S('right5').end + 0.3, Ac([21, 12, -294], [30, 5, -256], 46)],
  ...cut(tThank - 0.15, Ac([47, 8, -288], [30, 5.0, -258], 46)),
  [S('right6').end + 0.2, Ac([45, 7.5, -287], [30, 3.6, -259], 46)],
  ...cut(S('right7').start - 0.1, Ac([40, 5.0, -284], [30, 3.6, -260], 46)),
  [TOTAL, Ac([52, 22, -300], [30, 6, -254], 44)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.error('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
function update(t) {
  const right = isRight(t);
  // ---------- hero ----------
  let hp, yaw = 0, roll = 0, pitch = 0, carHeld = false;
  if (!right) {
    hp = V3(HX(t), 0.8, HZ(t));
    const vx = (HX(t + 0.05) - HX(t - 0.05)) / 0.1; yaw = -clamp(vx * 0.06, -0.35, 0.35); roll = clamp(vx * 0.01, -0.06, 0.06);
    if (t > tBoing + 0.05) carHeld = true;
  } else {
    if (t < tExit - 0.2) hp = V3(XR, 0.8, HZr(t));
    else { const u = PS(t); const p = PATH.getPointAt(u), tg = PATH.getTangentAt(u); hp = V3(p.x, 0.8, p.z); yaw = Math.atan2(-tg.x, -tg.z); }
  }
  // ---------- gorilla ----------
  let gp = V3(G0.x, 0, G0.z), gyaw = -PI / 4, sq = 1, sway = 0, tilt = 0;
  const armT = [REST[0].clone(), REST[1].clone()];
  let mood = 'smile', eyeS = 1;
  const wobble = Math.sin(t * 1.7) * 0.03 + (t > tGust - 0.1 && t < tSnap + 0.2 ? 0.12 * Math.sin((t - tGust) * 9) * ramp(t, tGust - 0.1, tGust + 0.3) : 0);
  if (t < tSnap) { sway = wobble; armT[0].set(-5.2, 4.0 + 1.0 * Math.sin(t * 2.2), 1.6); armT[1].set(5.4, 9.5 + 1.2 * Math.sin(t * 2.2 + 1), 2.0); /* waving */ if (t > tGust - 0.1) mood = 'oh'; }
  else if (t < tLand0) { const u = ramp(t, tSnap, tLand0); gp.set(lerp(G0.x, XR, u), 9 * Math.sin(PI * clamp((t - tSnap) / (tLand0 - tSnap))), GZ(t)); gyaw = lerp(-PI / 4, 0, u); mood = 'oh'; armT[0].set(-6.5, 9, 0.5); armT[1].set(6.5, 9, 0.5); tilt = 0.25 * Math.sin(PI * u); }
  if (!right && t >= tLand0) {
    if (t < tBoing + 0.05) {
      const by = bounceY(t, tLand0, 7.5); sq = squashAt(t, tLand0);
      gp.set(t < tBad - 0.2 ? lerp(XR, HX(t - 0.3), ramp(t, tSwerve, tSwerve + 1)) : HX(t - 0.25), by, GZ(t));
      if (t > tBoing - 0.6) { gp.x = lerp(gp.x, HX(t), ramp(t, tBoing - 0.6, tBoing)); gp.z = lerp(GZ(t), HZ(t) - 1.2, ramp(t, tBoing - 0.6, tBoing)); }
      const air = by / 7.5; armT[0].set(-6.6, 4 + 5 * air, 0.8); armT[1].set(6.6, 4 + 5 * air, 0.8);
      mood = 'smile'; gyaw = 0;
    } else if (t < tFloats) {
      gyaw = 0;
      // holding the car (hug)
      const u = ramp(t, tBoing + 0.05, tCatch + 0.3);
      gp.set(lerp(HX(tBoing), 5.0, u), lerp(0.4, 0.8, u) + 0.3 * Math.sin((t - tBoing) * 3), CATCHZ - 1.2);
      sq = 1 - 0.12 * win(t, tBoing, tBoing + 0.35, 0.12);
      armT[0].set(-2.7, 6.4, 6.6); armT[1].set(2.7, 6.4, 6.6);
      const squeeze = win(t, tHugs - 0.1, tBanana + 0.6, 0.2); armT[0].x += 0.6 * squeeze; armT[1].x -= 0.6 * squeeze;
      mood = t > tHugs - 0.15 ? 'happy' : 'smile';
    } else {
      const u = flyU(t); const p = FLY.getPoint(u); gp.copy(p); gp.y = Math.max(0, p.y + 0.6 * Math.sin(t * 2.4) * (1 - ramp(t, tTower, tTower + 0.6)));
      const tg = FLY.getTangent(u); gyaw = -0.48 * ramp(t, tTower - 0.1, tTower + 0.7);
      if (t < tTower + 0.2) { armT[0].set(-2.7, 6.4, 6.6); armT[1].set(2.7, 6.4, 6.6); mood = 'happy'; }
      else { // King Kong: car up high in the right fist, left fist beats the chest
        const k = ramp(t, tTower + 0.2, tTower + 0.9);
        armT[1].lerpVectors(V3(2.7, 6.4, 6.6), V3(5.6, 15.5, 2.2), k);
        const beat = Math.abs(Math.sin((t - tTower) * 7)); armT[0].lerpVectors(V3(-2.7, 6.4, 6.6), V3(-0.8 - 3.0 * beat, 7.3, 3.4 + 1.6 * beat), k);
        mood = 'roar';
      }
    }
  }
  if (right) {
    if (t < tGrab - 0.15) {
      const k = ramp(t, tResist - 0.4, tSoft + 0.4);         // bounces get smaller
      const Hb = lerp(7.5, 1.6, k); const by = bounceY(t, tLand0, Hb);
      const hover = 3.0;
      gp.set(XR, lerp(by, hover + 0.4 * Math.sin(t * 3), ramp(t, tSoft - 0.2, tGrab - 0.3)), GZr(t)); sq = lerp(squashAt(t, tLand0), 1, k);
      armT[0].set(-6.6, 4 + 3 * (1 - k), 0.8); armT[1].set(6.6, 4 + 3 * (1 - k), 0.8);
      mood = t > tResist - 0.3 ? 'love' : 'smile';
      if (t > tSoft) { const bw = V3(heroP.position.x, 0, heroP.position.z); }
    } else if (t < tExit - 0.2) {
      gp.set(XR, 3.0 + 0.3 * Math.sin(t * 3), GZr(t)); mood = 'love';
    } else {
      // float behind the car on the string
      const u = PS(t);
      const back = PATH.getPointAt(Math.max(0, u - 11 / PL)); const lift = ramp(t, tExit - 0.2, tExit + 1.2);
      const k = ramp(t, tExit - 0.2, tExit + 1.0);
      gp.set(lerp(XR, back.x - 2.5, k), lerp(3.0, 6.5, lift) + 0.5 * Math.sin(t * 2.2), lerp(GZr(t), back.z + 3, k));
      // drift to the home spot once the car has stopped
      const home = ramp(t, tStaff - 0.5, tTie + 0.4);
      gp.lerp(V3(G0.x, 0, G0.z), home);
      const tgv = PATH.getTangentAt(Math.min(1, u + 0.02)); gyaw = lerp(0, Math.atan2(tgv.x, tgv.z) + PI, k); gyaw = lerp(gyaw, PI, home);
      mood = 'love'; if (t > tStaff) mood = 'smile';
    }
    if (t > tGrab - 0.6) { // right fist holds the banana
    }
  }
  GOR.position.copy(gp); GOR.rotation.set(0, gyaw, sway + tilt * 0.3); GSQ.scale.set(1 + (1 - sq) * 0.6, sq, 1 + (1 - sq) * 0.6);
  GOR.updateMatrixWorld(true);
  // hero placement (car held by the gorilla in the wrong way)
  if (carHeld) {
    const kc = ramp(t, tBoing + 0.05, tCatch + 0.25);
    let local, eul;
    const towerK = t > tTower + 0.2 ? ramp(t, tTower + 0.2, tTower + 0.9) : 0;
    const fr = GSQ.localToWorld(armT[1].clone());
    if (towerK > 0) {
      const hugW = GSQ.localToWorld(V3(0, 6.6, 6.4)); const upW = fr.clone().add(V3(0, 1.4, 0));
      hp = hugW.lerp(upW, towerK); yaw = gyaw + PI / 2 + 0.3 * towerK; roll = 0.25 * towerK + 0.05 * Math.sin(t * 7); pitch = 0;
    } else {
      const hugW = GSQ.localToWorld(V3(0, 6.6, 6.4));
      hp = V3(HX(tBoing + 0.05), 0.8, HZ(tBoing + 0.05)).lerp(hugW, kc);
      yaw = lerp(0, gyaw + PI / 2, kc); roll = 0.12 * kc + 0.05 * win(t, tHugs, tBanana + 0.6, 0.2) * Math.sin(t * 12); pitch = 0;
    }
  }
  placeHero(hp, yaw, roll, pitch);
  const squish = !right ? 1 - 0.08 * win(t, tHugs - 0.1, tBanana + 0.6, 0.2) : 1;
  const bsq = right ? 1 - 0.1 * Math.exp(-Math.max(0, t - (tSize - 0.05)) * 6) * (t > tSize - 0.05 ? 1 : 0) : 1;
  heroP.scale.set(squish, bsq, 1); heroP.updateMatrixWorld(true);
  if (prevPos) { const d = heroP.position.distanceTo(prevPos); if (d < 3 && !carHeld) spin -= d / 0.34; }
  prevPos = heroP.position.clone(); ud.wheels.forEach(w => w.rotation.x = spin);
  // ---------- arms that interact with props (right way) ----------
  ROD.visible = right && t > tSun && t < tThank - 0.15; ROD.scale.y = right ? ramp(t, tSun, tBan + 0.2) : 0;
  const rodTip = ROD.localToWorld(V3(0, ROD_H, 0));
  let banW = rodTip.clone().add(V3(0, -1.2, 0)); let banHeld = false;
  if (right && t > tGrab - 0.55) {
    const reach = ramp(t, tGrab - 0.55, tGrab + 0.05);
    const fistTarget = gLocal(banW.clone().add(V3(0, 0.6, 0)));
    const holdLocal = V3(5.4, 6.0, 3.6);
    if (t < tExit - 0.2) armT[1].lerpVectors(armT[1], t < tGrab + 0.05 ? fistTarget : fistTarget, reach);
    else armT[1].copy(holdLocal);
    if (t > tGrab + 0.05) banHeld = true;
  }
  // burger: right fist (after handing the banana to the left) brings it from behind the back onto the roof
  let burgOn = false;
  if (right && t > tThank - 0.15) {
    burgOn = true;
    const roofW = heroP.localToWorld(V3(0, 0.83, 0.1));
    const roofL = gLocal(roofW); const behind = V3(5.5, 7, -4.5), lift = V3(5.0, 10.5, 4.0), place = roofL.clone().add(V3(0, 1.75 + 1.45, 0));
    let f;
    const a1 = ramp(t, tThank - 0.15, tBurger), a2 = ramp(t, tBurger, tSize - 0.05), a3 = ramp(t, tSize + 0.25, tSize + 1.0);
    f = behind.clone().lerp(lift, a1).lerp(place, a2).lerp(V3(5.5, 7.5, 3.0), a3);
    armT[1].copy(f);
    if (a3 < 0.01) { const bw = GSQ.localToWorld(f.clone().add(V3(0, -1.45, 0))); BURG.position.copy(bw); }
    else { BURG.position.copy(heroP.localToWorld(V3(0, 0.83, 0.1))); }
    BURG.scale.setScalar(1); BURG.rotation.set(0, gyaw * 0.2, 0);
    // banana moves to the left fist
  }
  BURG.visible = burgOn;
  // banana in the left fist once the burger comes
  armT.forEach((v, i) => setArm(G.arms[i], v));
  if (banHeld) {
    const f = G.arms[right && t > tThank - 0.15 ? 0 : 1].fist; f.updateMatrixWorld(true); banW = f.localToWorld(V3(0, 0.2, 1.1));
  }
  BAN.visible = right && t > tSun + 0.15; BAN.position.copy(banW); BAN.rotation.set(0, (right ? gyaw : 0) + 0.6, banHeld ? 0.9 : 0.15 * Math.sin(t * 3));
  if (right && t > tThank - 0.15) { armT[0].copy(V3(-4.6, 6.0, 3.8)); setArm(G.arms[0], armT[0]); G.arms[0].fist.updateMatrixWorld(true); BAN.position.copy(G.arms[0].fist.localToWorld(V3(0, 0.2, 1.1))); }
  // string from the rod tip to the banana
  const strOn = right && t > tSun + 0.2 && t < tStaff - 0.25;
  STRING.visible = strOn; if (strOn) setRope(STRING, rodTip, BAN.position.clone().add(V3(0, 0.3, 0)));
  // ---------- face ----------
  G.smile.visible = mood === 'smile' || mood === 'happy' || mood === 'love';
  G.oh.visible = mood === 'oh' || mood === 'roar';
  G.oh.scale.set(mood === 'roar' ? 1.5 : 1, mood === 'roar' ? 1.7 : 1.15, 0.5);
  const lov = mood === 'love' ? 1 : 0;
  G.eyes.forEach((e, i) => { const s = mood === 'oh' ? 1.25 : 1; e.eg.scale.set(s, mood === 'happy' ? 0.35 : s, s); e.p.scale.set(1 + 0.45 * lov, 1 + 0.45 * lov, 0.6); });
  G.brow.position.y = 1.35 + (mood === 'oh' ? 0.35 : 0) + (mood === 'roar' ? -0.15 : 0);
  G.head.rotation.set(mood === 'love' ? 0.18 : (mood === 'roar' ? -0.2 : 0), 0, (mood === 'happy' ? 0.15 * Math.sin(t * 5) : 0));
  // hearts around the head when in love
  HEARTS.forEach((h, i) => { const ph = (t * 0.7 + i / HEARTS.length) % 1; const on = right && t > tResist - 0.2 && t < tExit + 0.5; h.visible = on; if (!on) return;
    const hw = G.head.localToWorld(V3(Math.sin(i * 2.1) * 3.4, 2.0 + ph * 3.5, 1.0)); h.position.copy(hw); h.material.opacity = Math.sin(PI * ph); h.scale.setScalar(1.0 + 0.6 * ph); });
  // ---------- ropes ----------
  OLD.forEach((o, i) => { const a = ringPt(o.a + gyaw * 0);
    if (t < tSnap && !right) setRope(o.r, ringPt(o.a), o.peg.position.clone().add(V3(0, 0.3, 0)));
    else if (!right) { // dangling
      const top = ringPt(o.a, 4.6); const len = 6.5; const sw = Math.sin(t * 3 + i) * 1.4; const vel = right ? 0 : 1;
      setRope(o.r, top, top.clone().add(V3(sw, -len, 1.5 * Math.cos(t * 2.4 + i) - 1.5 * vel)));
    } else { setRope(o.r, o.peg.position.clone().add(V3(0, 0.3, 0)), o.peg.position.clone().add(V3(0.6, 0.3, 0))); o.r.visible = false; }
    o.r.visible = !right || t > tTie; o.peg.visible = true; });
  if (!right && t > tSnap) OLD.forEach((o, i) => { const top = ringPt(o.a, 4.6); setRope(o.r, top, top.clone().add(V3(Math.sin(t * 4 + i) * 1.8, -3.6 + 0.6 * Math.sin(t * 5 + i), Math.cos(t * 3.4 + i) * 1.8))); o.r.visible = true; });
  if (right) OLD.forEach(o => o.r.visible = false);
  NEW.forEach((n, k) => { const tk = tTen - 0.6 + k * 0.17; const on = right && t > tk; n.r.visible = on; n.peg.visible = right && t > tStaff - 0.5;
    if (on) { const u = ramp(t, tk, tk + 0.18); const a = ringPt(n.a), b = n.peg.position.clone().add(V3(0, 0.3, 0)); setRope(n.r, b, b.clone().lerp(a, u)); } });
  // ---------- staff ----------
  STAFF.forEach((p, i) => { const ar = p.userData.arms; const panic = !right && t > tSnap - 0.1 && t < tSnap + 3.5; const work = right && t > tStaff - 0.3 && t < tTime + 0.6; const cheer = right && t > tGsize;
    const v = panic ? 2.8 + 0.3 * Math.sin(t * 14 + i) : work ? 1.2 + 0.6 * Math.sin(t * 10 + i * 2) : cheer ? 2.6 + 0.4 * Math.sin(t * 9 + i) : 0.15;
    ar[0].rotation.set(work ? -v * 0.6 : 0, 0, -v); ar[1].rotation.set(work ? -v * 0.6 : 0, 0, v);
    p.position.y = 0.05 + (cheer ? 0.25 * Math.abs(Math.sin(t * 8 + i)) : 0); });
  // ---------- hazards ----------
  const haz = right && t > tHaz - 0.05 && t < tExit - 0.3; const on = Math.floor((t - tHaz) * 2.6) % 2 === 0;
  const indR = right && t > tExit - 0.4 && t < tNice + 0.8 && Math.floor(t * 2.6) % 2 === 0;
  ud.bl.L.emissiveIntensity = haz && on ? 3 : 0; ud.bl.R.emissiveIntensity = (haz && on) || indR ? 3 : 0;
  hazL.forEach((s, i) => s.material.opacity = (haz && on) || (indR && (i % 2 === 1)) ? 0.9 : 0);
  ud.hl.emissiveIntensity = 0.6;
  // ---------- other traffic ----------
  ONC.forEach(o => { o.c.position.set(o.x, 0, ((o.z0 + 24 * t + 760) % 1520) - 760); });
  // ---------- biplane ----------
  const pa = (t - tTop) * 0.55; PLANE.visible = !right && t > tTop - 0.4;
  PLANE.position.set(T0.x + 20 * Math.cos(pa), TTOP + 12 + 2 * Math.sin(t), T0.z + 20 * Math.sin(pa)); PLANE.rotation.set(0, -pa, -0.35, 'YXZ');
  // ---------- stars at the burger landing ----------
  STARS.forEach(p => { const age = t - tSize; const vis = right && age > 0 && age < 1.2; p.s.visible = vis; if (!vis) return; const c = heroP.position; p.s.position.set(c.x + Math.cos(p.a) * (1.0 + age * 3), c.y + 2.4 + age * 0.8 + Math.sin(p.a) * 0.6 * age, c.z + Math.sin(p.a) * (1.0 + age * 3)); p.s.material.opacity = 0.9 * (1 - age / 1.2); p.s.scale.setScalar(0.5 + 0.4 * p.k); });
  // ---------- camera ----------
  const c = cam(t); camera.fov = c.fov; camera.near = 0.5; camera.far = 3000; camera.updateProjectionMatrix();
  let shake = !right ? win(t, tBoing - 0.03, tBoing + 0.4, 0.06) : win(t, tSize - 0.05, tSize + 0.35, 0.06);
  applyCam(c, t, shake > 0.02 ? 0.1 * shake : 0);
  camera.updateMatrixWorld(true);
  screen = { gor: project(GOR.localToWorld(V3(0, 11, 0))), car: project(heroP.position.clone().add(V3(0, 0.8, 0))), ban: project(BAN.position.clone()), burg: project(BURG.position.clone().add(V3(0, 1, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, a, b, r = 90, col = YEL) { const al = win(gT, a, b, 0.15); if (al <= 0 || !p.ok) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.8 + 0.2 * back((gT - a) / 0.3)), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('MONDAY, MOTORWAY', '#1565c0', tMon - 0.1, tUp0 - 0.15, 54);
    P_('SERVICES AHEAD', '#1565c0', tUp0 - 0.1, tGiant - 0.15, 56);
    P_('GIANT INFLATABLE GORILLA', '#c62828', tGiant - 0.1, tGust - 0.2, 46);
    P_('GUST OF WIND!', RED, tGust - 0.15, tSnap - 0.1, 56, iconWarn);
    floatText('SNAP!', W / 2, 900, t, tSnap - 0.05, tSnap + 0.9, 140, YEL, -0.06);
    P_('IT BROKE LOOSE', RED, tSnap + 0.4, tBouncing - 0.2, 56, iconWarn);
    P_('BOUNCING STRAIGHT AT YOU', RED, tBouncing - 0.15, tWhat - 0.1, 44, iconWarn);
    P_('SWERVE!', RED, tSwerve - 0.15, tZig - 0.1, 62, iconX);
    P_('ZIGZAG AROUND IT', RED, tZig - 0.1, tL1 - 0.1, 54, iconX);
    floatText('LEFT!', W / 2, 860, t, tL1 - 0.05, tR1 - 0.05, 120, YEL, -0.06);
    floatText('RIGHT!', W / 2, 860, t, tR1 - 0.05, tL2 - 0.05, 120, YEL, 0.06);
    floatText('LEFT!', W / 2, 860, t, tL2 - 0.05, tBad - 0.2, 120, YEL, -0.06);
    P_('BAD IDEA', RED, tBad - 0.1, tSame - 0.2, 62, iconX);
    P_('IT BOUNCES THE SAME WAY', RED, tSame - 0.2, tBoing - 0.15, 44, iconWarn);
    floatText('BOING!', W / 2, 860, t, tBoing - 0.05, tBoing + 1.0, 150, YEL, -0.06);
    P_('HUGGED LIKE A BANANA', RED, tHugs - 0.15, tFloats - 0.15, 48, iconX);
    P_('UP, UP AND AWAY', RED, tFloats - 0.1, tTop - 0.3, 56, iconX);
    P_('TOP OF THE TV TOWER', RED, tTop - 0.2, tMovies - 0.1, 50, iconX);
    P_('LIKE IN THE MOVIES', '#c62828', tMovies - 0.1, tRew0, 54);
  } else {
    P_('SLOW DOWN', GREEN, tSlow - 0.15, tHaz - 0.1, 60, iconCheck);
    P_('HAZARDS ON', GREEN, tHaz - 0.1, tSun - 0.2, 58, iconCheck);
    P_('BANANA ON A STICK', '#c99a1e', tBan - 0.25, tResist - 0.35, 54);
    if (t > tBan && t < tResist - 0.35) ringAt(screen.ban, tBan, tResist - 0.35, 80);
    P_("GORILLAS CAN'T RESIST", GREEN, tResist - 0.3, tNot - 0.1, 50, iconHeart);
    P_('NOT EVEN INFLATABLE ONES', GREEN, tNot - 0.1, tSoft - 0.3, 44, iconHeart);
    P_('GRABBED!', GREEN, tGrab - 0.15, S('right3').end + 0.3, 60, iconCheck);
    P_('TAKE THE EXIT', GREEN, tExit - 0.3, tNice - 0.1, 58, iconCheck);
    P_('NICE AND SLOW', GREEN, tNice - 0.1, tFloatR - 0.3, 58, iconCheck);
    P_('LIKE A BALLOON ON A STRING', GREEN, tFloatR - 0.25, tStaff - 0.25, 42, iconCheck);
    P_('TIED BACK DOWN', GREEN, tStaff - 0.2, tTen - 0.1, 56, iconCheck);
    P_('10 ROPES THIS TIME', GREEN, tTen - 0.1, S('right5').end + 0.3, 54, iconCheck);
    P_('FREE BURGER', '#c62828', tFree - 0.15, tGsize - 0.1, 60, iconHeart);
    P_('GORILLA SIZE', '#c62828', tGsize - 0.1, S('right7').start - 0.1, 60, iconHeart);
  }
}
window.dbg = { heroP, camera, GOR };
start(update, hud);
