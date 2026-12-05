// Episode 92: the airport road, right past the gates. A jet bridge swings out, looking for a plane, and docks right onto
// your car. The passengers start walking in.
// wrong: get out of here, full throttle -> the bridge is stuck to your car and stretches, longer and longer (telescope
//        sections, passengers keep walking in the windows) -> zing, it snaps back like a tape measure and flings you
//        into the plane's luggage hold: rear sticking out, tag MALLORCA, door bonks on the roof: OVERWEIGHT
// right: stop, engine off, hazards -> first passenger knocks on your window (thinks you're the plane) -> wave to the
//        bridge driver and point at the real plane -> oops, it swings over to the plane: click, perfect fit -> 200 passengers
//        wave from the windows, the pilot sends your car a present: its own little golden wings
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, makeLandscape, blink, hemi, sun, makeWheel,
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
const tAirport = WT('hook1', 'airport'), tRight = WT('hook1', 'Right'), tPlanes = WT('hook1', 'Planes');
const tThen = WT('hook2', 'Then'), tSwings = WT('hook2', 'swings'), tLooking = WT('hook2', 'looking'), tPlaneH = WT('hook2', 'plane'), tAndD = WT('hook2', 'And'), tDocks = WT('hook2', 'docks'),
  tCar = WT('hook2', 'car'), tPass = WT('hook2', 'passengers'), tWalking = WT('hook2', 'walking'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full'), tThrottle = WT('wrong1', 'throttle');
const tBad = WT('wrong2', 'Bad'), tStuck = WT('wrong2', 'stuck'), tStretch = WT('wrong2', 'stretches'), tLonger = WT('wrong2', 'Longer'), tLonger2 = WT('wrong2', 'longer', 1), tKeep = WT('wrong2', 'keep');
const tZing = WT('wrong3', 'zing'), tSnaps = WT('wrong3', 'snaps'), tTape = WT('wrong3', 'tape'), tFlings = WT('wrong3', 'flings'), tLuggage = WT('wrong3', 'luggage'), tHold = WT('wrong3', 'hold'),
  tDest = WT('wrong3', 'Destination'), tMallorca = WT('wrong3', 'Mallorca'), tOver = WT('wrong3', 'Overweight');
const tStop = WT('right2', 'Stop'), tEngine = WT('right2', 'Engine'), tHaz = WT('right2', 'Hazard');
const tFirst = WT('right3', 'first'), tKnocks = WT('right3', 'knocks'), tThinks = WT('right3', 'thinks'), tPlane3 = WT('right3', 'plane');
const tWave = WT('right4', 'wave'), tDriver = WT('right4', 'driver'), tPoint = WT('right4', 'point'), tReal = WT('right4', 'real');
const tOops = WT('right5', 'Oops'), tSw5 = WT('right5', 'swings'), tClick = WT('right5', 'Click'), tPerfect = WT('right5', 'Perfect');
const tTwo = WT('right6', 'Two'), tWave6 = WT('right6', 'wave'), tPilot = WT('right6', 'pilot'), tGives = WT('right6', 'gives'), tPresent = WT('right6', 'present'), tWings = WT('right6', 'wings');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world ----------------
const BG = new THREE.Color('#a3d0f0');
scene.background = BG.clone(); scene.fog.color.set('#dcebf5');
const before = scene.children.length;
makeLandscape({ seed: 9207, trees: 1300, near: [120, 0, 200, 300], avoid: (x, z) => x < 14 || Math.abs(z) < 0 , fieldAvoid: (x, z, w, d) => x - w / 2 < 16 });
const concT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9c7c1'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = 180 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v - 4})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  c.strokeStyle = '#a9a7a1'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); }, true);
const concM = L('#fff', { map: concT, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
plane(-700, -4.6, -700, 160, concM, 0.02, 7);
const roadM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#595c62'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = 74 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }, true), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
plane(-4.6, 4.6, -1700, 1700, roadM, 0.04, 8);
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), mkY = L('#ffcc00', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (const x of [-4.3, 4.3]) plane(x - 0.08, x + 0.08, -1700, 1700, mk, 0.05, 4);
{ const dash = new THREE.PlaneGeometry(0.15, 3); dash.rotateX(-PI / 2); const list = []; for (let z = -600; z < 600; z += 9) list.push(z); const im = new THREE.InstancedMesh(dash, mk, list.length); list.forEach((z, i) => { _m.makeTranslation(0, 0.06, z); im.setMatrixAt(i, _m); }); scene.add(im); }
// apron lead-in lines
for (const x of [-34, -85, -136]) plane(x - 0.12, x + 0.12, -60, 20, mkY, 0.04, 4);
// kerb between road and apron
{ const k = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 3400), L('#e0ded8')); k.position.set(-4.75, 0.09, 0); k.receiveShadow = true; scene.add(k); }
// terminal
{ const t = new THREE.Mesh(new THREE.BoxGeometry(170, 15, 30), STD('#e4e6ea')); t.position.set(-95, 7.5, 46); t.castShadow = t.receiveShadow = true; scene.add(t);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(170.2, 6, 30.2), STD('#2c4a66', { metalness: 0.5, roughness: 0.2 })); gl.position.set(-95, 7.6, 46); scene.add(gl);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(172, 0.8, 32), STD('#9aa3ad')); rf.position.set(-95, 15.3, 46); rf.castShadow = true; scene.add(rf);
  const sT = canvasTex(1024, 160, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f9c'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GATE 7', w / 2, h / 2 + 6); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), L('#fff', { map: sT })); s.position.set(-22, 12.2, 30.95); s.rotation.y = PI; scene.add(s);
  const s2 = s.clone(); s2.rotation.y = 0; s2.position.z = 30.95; scene.add(s2); s.visible = false; }
// tower
{ const tw = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.2, 34, 16), STD('#e8e8e8')); tw.position.set(-190, 17, 70); tw.castShadow = true; scene.add(tw);
  const cab = new THREE.Mesh(new THREE.CylinderGeometry(6, 4.5, 5, 12), STD('#2c4a66', { metalness: 0.5, roughness: 0.2 })); cab.position.set(-190, 36.5, 70); scene.add(cab); }

// ---------------- planes ----------------
function makePlane() {
  const planeG = new THREE.Group(); scene.add(planeG);       // nose towards local -z
  const wh = STD('#f7f7f5', { roughness: 0.35, metalness: 0.15 }), bl = STD('#1d4f9c', { roughness: 0.4 }), gr = STD('#9aa1a9', { metalness: 0.5, roughness: 0.35 });
  const livT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f9c'; c.fillRect(0, h * 0.62, w, h * 0.14); c.fillStyle = '#ffb300'; c.fillRect(0, h * 0.76, w, h * 0.04); });
  livT.wrapS = THREE.RepeatWrapping; livT.center.set(0.5, 0.5); livT.rotation = PI / 2;
  const fg = new THREE.CylinderGeometry(2.1, 2.1, 30, 32, 1, true); fg.rotateX(PI / 2);
  const fus = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: livT, roughness: 0.35, metalness: 0.1, side: THREE.DoubleSide })); planeG.add(fus);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(2.1, 32, 16, 0, 2 * PI, 0, PI / 2), wh); nose.rotation.x = -PI / 2; nose.scale.set(1, 2.0, 1); nose.position.z = -15; planeG.add(nose);
  const tailG = new THREE.CylinderGeometry(2.1, 0.5, 9, 32, 1, true); tailG.rotateX(PI / 2); const tail = new THREE.Mesh(tailG, new THREE.MeshStandardMaterial({ color: '#f7f7f5', side: THREE.DoubleSide, roughness: 0.35 })); tail.position.set(0, 0.7, 19.5); tail.rotation.x = -0.12; planeG.add(tail);
  const wingS = new THREE.Shape(); wingS.moveTo(0, -3.5); wingS.lineTo(17, 3.2); wingS.lineTo(17, 5.0); wingS.lineTo(0, 4.0); wingS.lineTo(0, -3.5);
  for (const s of [-1, 1]) { const g = new THREE.ExtrudeGeometry(wingS, { depth: 0.35, bevelEnabled: false }); g.rotateX(PI / 2); const m = new THREE.Mesh(g, wh); m.scale.x = s; m.position.set(0, -0.9, 0); planeG.add(m);
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.0, 4.2, 24), gr); eng.rotation.x = PI / 2; eng.position.set(s * 6.2, -2.1, -0.9); planeG.add(eng);
    const ein = new THREE.Mesh(new THREE.CircleGeometry(1.0, 24), STD('#222')); ein.position.set(s * 6.2, -2.1, -3.02); ein.rotation.y = PI; planeG.add(ein);
    const hs = new THREE.ExtrudeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(6.5, 2.6); sh.lineTo(6.5, 4.0); sh.lineTo(0, 3.4); sh.lineTo(0, 0); return sh; })(), { depth: 0.25, bevelEnabled: false }); hs.rotateX(PI / 2);
    const hm = new THREE.Mesh(hs, wh); hm.scale.x = s; hm.position.set(0, 1.2, 19.5); planeG.add(hm); }
  const finS = new THREE.Shape(); finS.moveTo(0, 0); finS.lineTo(6.5, 7.5); finS.lineTo(9, 7.5); finS.lineTo(8, 0); finS.lineTo(0, 0);
  const fin = new THREE.Mesh(new THREE.ExtrudeGeometry(finS, { depth: 0.3, bevelEnabled: false }), bl); fin.rotation.y = -PI / 2; fin.position.set(0.15, 1.8, 15.5); planeG.add(fin);
  for (const [x, z] of [[0, -11.5], [-2.6, 1.2], [2.6, 1.2]]) { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 1.6), gr); st.position.set(x, -2.6, z); planeG.add(st); const wl = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.5, 18), STD('#1b1b1d')); wl.rotation.z = PI / 2; wl.position.set(x, -3.4, z); planeG.add(wl); }
  planeG.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // cockpit window with pilots
  const pilotT = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#1a2a3a'; c.beginPath(); c.roundRect(0, 0, w, h, 30); c.fill();
    for (const cx of [150, 362]) { c.fillStyle = '#f2c7a5'; c.beginPath(); c.arc(cx, 98, 42, 0, 2 * PI); c.fill(); c.fillStyle = '#10243e'; c.fillRect(cx - 50, 40, 100, 26); c.fillRect(cx - 36, 22, 72, 26); c.fillStyle = '#ffcc00'; c.fillRect(cx - 12, 30, 24, 10);
      c.fillStyle = '#111'; c.beginPath(); c.arc(cx - 15, 96, 6, 0, 2 * PI); c.arc(cx + 15, 96, 6, 0, 2 * PI); c.fill(); c.strokeStyle = '#7a2b2b'; c.lineWidth = 5; c.beginPath(); c.arc(cx, 108, 15, 0.15 * PI, 0.85 * PI); c.stroke(); }
    c.strokeStyle = '#e0e0e0'; c.lineWidth = 10; c.beginPath(); c.moveTo(w / 2, 0); c.lineTo(w / 2, h); c.stroke(); });
  pilotT.center.set(0.5, 0.5); pilotT.rotation = PI;
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(2.1 * 1.015, 32, 8, PI / 2 - 0.75, 1.5, 0.42, 0.42), new THREE.MeshBasicMaterial({ map: pilotT, toneMapped: false, side: THREE.DoubleSide })); cockpit.rotation.x = -PI / 2; cockpit.scale.set(1, 2.0, 1); cockpit.position.z = -15; planeG.add(cockpit);
  return planeG;
}
const PLN = makePlane(); PLN.rotation.y = PI; PLN.position.set(-34, 3.9, -8);       // nose towards +z (terminal); port side = +x
for (const x of [-85, -136]) { const p = makePlane(); p.rotation.y = PI; p.position.set(x, 3.9, -8); }
// passenger window strips on the port side (faces / waving)
const winTex = k => canvasTex(2048, 64, (c, w, h) => { c.clearRect(0, 0, w, h); const R = rng(670); const skins = ['#f2c7a5', '#e0a77e', '#c68863', '#8d5a3b', '#f5d0b5'], hair = ['#3b2a1e', '#111', '#d8b25a', '#8a4a20', '#888'];
  for (let i = 0; i < 46; i++) { const x = 20 + i * 44; c.fillStyle = '#26323e'; c.beginPath(); c.roundRect(x, 6, 30, 52, 12); c.fill(); if (k < 0) continue;
    const sk = skins[R() * 5 | 0], hr = hair[R() * 5 | 0], up = (R() > 0.5) === (k > 0.5); c.save(); c.beginPath(); c.roundRect(x, 6, 30, 52, 12); c.clip();
    c.fillStyle = sk; c.beginPath(); c.arc(x + 15, 40, 11, 0, 2 * PI); c.fill(); c.fillStyle = hr; c.beginPath(); c.arc(x + 15, 35, 11, PI, 2 * PI); c.fill();
    c.fillStyle = '#111'; c.fillRect(x + 10, 40, 3, 3); c.fillRect(x + 17, 40, 3, 3); c.strokeStyle = '#7a2b2b'; c.lineWidth = 2; c.beginPath(); c.arc(x + 15, 45, 4, 0.1 * PI, 0.9 * PI); c.stroke();
    if (k >= 0) { c.fillStyle = sk; c.beginPath(); c.ellipse(x + (up ? 25 : 6), up ? 16 : 20, 5, 7, up ? 0.3 : -0.3, 0, 2 * PI); c.fill(); }
    c.restore(); } });
const WIN0 = winTex(-1), WINA = winTex(0), WINB = winTex(1);
const WSTRIP = new THREE.Mesh(new THREE.PlaneGeometry(24, 0.62), new THREE.MeshBasicMaterial({ map: WIN0, transparent: true, toneMapped: false }));
WSTRIP.position.set(-2.14, 0.55, 1.5); WSTRIP.rotation.y = -PI / 2; WSTRIP.userData.noAO = true; PLN.add(WSTRIP);
// doors on the port side (local -x): passenger door (local z -11) + cargo hold (local z +9)
const patch = (z0, len, th0, th1, mat) => { const g = new THREE.CylinderGeometry(2.13, 2.13, len, 12, 1, true, th0, th1 - th0); g.rotateX(PI / 2); const m = new THREE.Mesh(g, mat); m.position.z = z0; m.userData.noAO = true; PLN.add(m); return m; };
const doorT = canvasTex(128, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#9aa1a9'; c.lineWidth = 8; c.beginPath(); c.roundRect(10, 10, w - 20, h - 20, 22); c.stroke(); c.fillStyle = '#9aa1a9'; c.fillRect(w - 40, h / 2 - 8, 22, 16); });
patch(-11, 1.3, -PI / 2 - 0.55, -PI / 2 + 0.35, new THREE.MeshBasicMaterial({ map: doorT, transparent: true, side: THREE.DoubleSide }));
const holdM = new THREE.MeshBasicMaterial({ color: '#0d0f12', side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const HOLD = patch(9, 2.7, -PI / 2 + 0.05, -PI / 2 + 0.82, holdM); HOLD.visible = false;
// cargo door flap (hinged at the top edge of the hold opening)
const FLAPP = new THREE.Group(); PLN.add(FLAPP);
{ const yTop = -2.13 * Math.cos(-PI / 2 + 0.05 + PI / 2) * 0; FLAPP.position.set(-2.13 * Math.sin(PI / 2 - 0.05) - 0.02, -2.13 * Math.cos(PI / 2 - 0.05) + 0.0, 9);
  const f = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.55, 2.7), STD('#f7f7f5', { roughness: 0.35 })); f.position.set(-0.06, 0.78, 0); f.castShadow = true; FLAPP.add(f); FLAPP.visible = false; }
// cargo: suitcases inside are never seen; a few suitcases on a cart next to the hold
{ const cols = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#8e24aa', '#6d4c41'];
  const cart = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 3.0), STD('#5c6670')); cart.position.set(-25.5, 0.55, -26.5); cart.castShadow = true; scene.add(cart);
  for (const x of [-26.3, -24.7]) for (const z of [-27.6, -25.4]) { const w = makeWheel(0.2, 0.12); w.position.set(x, 0.2, z); scene.add(w); }
  for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.5 + hash(i) * 0.3, 0.7, 0.9), STD(cols[i % 6])); b.position.set(-26 + (i % 3) * 0.55, 0.98 + (i > 3 ? 0.7 : 0), -27.4 + (i % 4) * 0.8); b.rotation.y = hash(i + 3) * 0.4; b.castShadow = true; scene.add(b); } }

// ---------------- jet bridge ----------------
const P0 = V3(-14, 4.6, 19);                               // rotunda pivot
const bridgeM = STD('#d9dde2', { roughness: 0.5, metalness: 0.3 }), bridgeD = STD('#8e979f', { roughness: 0.5, metalness: 0.4 });
{ const rot = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 3.4, 24), bridgeM); rot.position.copy(P0); rot.castShadow = true; scene.add(rot);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, P0.y, 12), bridgeD); col.position.set(P0.x, P0.y / 2 - 0.8, P0.z); col.castShadow = true; scene.add(col);
  const cn = new THREE.Mesh(new THREE.BoxGeometry(3.0, 3.1, 12), bridgeM); cn.position.set(P0.x, P0.y, P0.z + 7); cn.castShadow = true; scene.add(cn);
  const lab = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1d4f9c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 90px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GATE 7', w / 2, h / 2 + 4); });
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.65), L('#fff', { map: lab })); lp.position.set(P0.x + 1.52, P0.y + 1.0, P0.z + 5); lp.rotation.y = PI / 2; scene.add(lp); }
// passenger silhouettes in the tunnel windows (scrolling texture = people walking towards the cab)
const paxT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#5d86a8'; c.fillRect(0, 0, w, h); const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
  const cols = ['#e53935', '#fdd835', '#43a047', '#ff7043', '#8e24aa', '#26a69a']; const skins = ['#f2c7a5', '#c68863', '#e0a77e', '#8d5a3b'];
  for (let i = 0; i < 4; i++) { const x = 50 + i * 125; c.fillStyle = cols[i % 6]; c.beginPath(); c.roundRect(x - 18, 50, 36, 60, 10); c.fill(); c.fillStyle = skins[i % 4]; c.beginPath(); c.arc(x, 36, 15, 0, 2 * PI); c.fill();
    c.fillStyle = ['#1e88e5', '#6d4c41', '#37474f', '#c2185b'][i % 4]; c.fillRect(x + 22, 78, 24, 34); c.fillStyle = '#222'; c.fillRect(x + 31, 70, 6, 10); }
  c.fillStyle = '#d9dde2'; for (let x = 0; x < w; x += 128) c.fillRect(x, 0, 6, h); }, true);
const NSEC = 9, LSEC = 13;
const SECS = Array.from({ length: NSEC }, (_, k) => { const g = new THREE.Group(); scene.add(g); const w = 2.9 - k * 0.07, h = 3.0 - k * 0.07;
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, LSEC), bridgeM); b.castShadow = true; b.receiveShadow = true; g.add(b);
  const ribs = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.12, LSEC), bridgeD); ribs.position.y = -h / 2 + 0.25; g.add(ribs);
  const wins = [-1, 1].map(s => { const t = paxT.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(LSEC / 4.2, 1);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(LSEC - 0.8, 1.05), new THREE.MeshLambertMaterial({ map: t })); m.position.set(s * (w / 2 + 0.015), 0.25, 0); m.rotation.y = s * PI / 2; m.userData.noAO = true; g.add(m); return { m, t, s }; });
  return { g, w, h, wins }; });
// cab: local +z = face (towards what it docks to); hollow with a window on the local +x side
const CAB = new THREE.Group(); scene.add(CAB);
const CW = 3.2, CH = 2.6, CD = 3.2, GAP = 1.0;
{ const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; CAB.add(m); return m; };
  add(new THREE.BoxGeometry(CW, 0.2, CD), bridgeD, 0, 0.1, 0);
  add(new THREE.BoxGeometry(CW, 0.2, CD), bridgeM, 0, CH - 0.1, 0);
  add(new THREE.BoxGeometry(CW, CH, 0.15), bridgeM, 0, CH / 2, -CD / 2);
  add(new THREE.BoxGeometry(0.15, CH, CD), bridgeM, -CW / 2, CH / 2, 0);
  add(new THREE.BoxGeometry(0.15, 0.9, CD), bridgeM, CW / 2, 0.45, 0);
  add(new THREE.BoxGeometry(0.15, 0.35, CD), bridgeM, CW / 2, CH - 0.17, 0);
  for (const z of [-CD / 2 + 0.08, CD / 2 - 0.08]) add(new THREE.BoxGeometry(0.16, CH, 0.16), bridgeD, CW / 2, CH / 2, z);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(CD - 0.2, CH - 1.25), new THREE.MeshStandardMaterial({ color: '#9fd0ff', transparent: true, opacity: 0.22, depthWrite: false, roughness: 0.05, metalness: 0.3 })); gl.position.set(CW / 2 + 0.01, 0.9 + (CH - 1.25) / 2, 0); gl.rotation.y = PI / 2; gl.userData.noAO = true; CAB.add(gl);
  for (const x of [-CW / 2 + 0.08, CW / 2 - 0.08]) add(new THREE.BoxGeometry(0.16, CH, 0.16), bridgeD, x, CH / 2, CD / 2 - 0.08);
  add(new THREE.BoxGeometry(CW, 0.25, 0.16), bridgeD, 0, CH - 0.12, CD / 2 - 0.08);
  // canopy (accordion bellows roof + side frames) from the face to the docking target
  for (let i = 0; i < 5; i++) { const r = add(new THREE.BoxGeometry(CW + 0.1, 0.22, 0.2), STD('#2a2d31', { roughness: 0.8 }), 0, CH + 0.02 - (i % 2) * 0.08, CD / 2 + 0.1 + i * (GAP - 0.1) / 4); }
  add(new THREE.BoxGeometry(CW + 0.05, 0.08, GAP), STD('#2a2d31', { roughness: 0.8 }), 0, CH - 0.05, CD / 2 + GAP / 2);
  for (const x of [-CW / 2, CW / 2]) add(new THREE.BoxGeometry(0.12, CH, 0.12), STD('#2a2d31'), x, CH / 2, CD / 2 + GAP - 0.06);
  add(new THREE.BoxGeometry(CW, 0.12, GAP), bridgeD, 0, 0.06, CD / 2 + GAP / 2);
  // bogie wheels under the cab
  for (const x of [-0.9, 0.9]) { const w = makeWheel(0.45, 0.3); w.position.set(x, -0.45, -0.6); CAB.add(w); }
  const leg = add(new THREE.BoxGeometry(0.4, 0.6, 0.4), bridgeD, 0, -0.25, -0.6);
}
// people
const skinM = STD('#f0c39d', { roughness: 0.7 });
function person(shirt = '#1e88e5', o = {}) {
  const g = new THREE.Group(); const sm = o.shirtMat || STD(shirt, { roughness: 0.6 });
  for (const x of [-0.14, 0.14]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 8), STD(o.legs || '#37474f')); l.position.set(x, 0.43, 0); g.add(l); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.25, 0.75, 12), sm); b.position.y = 1.22; g.add(b);
  const hdG = new THREE.Group(); hdG.position.y = 1.82; g.add(hdG);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), skinM); hdG.add(hd);
  if (o.hat) { const ht = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.14, 16), STD(o.hat)); ht.position.y = 0.17; hdG.add(ht); const br = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 16), STD('#111')); br.position.set(0, 0.11, 0.06); hdG.add(br); }
  else { const hr = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 8, 0, PI * 2, 0, PI / 2.4), STD(o.hair || '#4e342e')); hr.rotation.x = -0.3; hdG.add(hr); }
  if (o.shades) { const sh = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.04), STD('#111', { metalness: 0.6, roughness: 0.2 })); sh.position.set(0, 0.03, 0.2); hdG.add(sh); }
  else for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), STD('#111')); e.position.set(s * 0.08, 0.03, 0.2); hdG.add(e); }
  const mo = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#7a2b2b')); mo.scale.set(1.3, 0.5, 0.5); mo.position.set(0, -0.09, 0.2); hdG.add(mo); g.userData.mouth = mo;
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.33, 1.52, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.65, 8), sm); a.position.y = -0.32; p.add(a);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), skinM); hnd.position.y = -0.66; p.add(hnd); p.userData.hand = hnd; return p; });
  g.userData.arms = arms; g.userData.head = hdG; g.traverse(m => { if (m.isMesh) m.castShadow = true; }); return g;
}
const hawaiT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ff7043'; c.fillRect(0, 0, w, h); for (let i = 0; i < 14; i++) { c.fillStyle = ['#fff59d', '#81c784', '#fff'][i % 3]; const x = hash(i) * w, y = hash(i + 4) * h; for (let k = 0; k < 5; k++) { c.beginPath(); c.ellipse(x + Math.cos(k * 1.26) * 7, y + Math.sin(k * 1.26) * 7, 6, 3, k * 1.26, 0, 2 * PI); c.fill(); } } }, true);
hawaiT.repeat.set(2, 1);
const PAX = person('#fff', { shirtMat: STD('#fff', { map: hawaiT, roughness: 0.6 }), shades: true, hair: '#d8b25a' }); CAB.add(PAX); PAX.position.set(0.55, 0.2, CD / 2 + GAP * 0.45);
{ const sc = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.65, 0.28), STD('#1e88e5', { roughness: 0.4 })); sc.position.set(-0.62, 0.42, 0.1); PAX.add(sc); const hdl = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.5, 0.04), STD('#333')); hdl.position.set(-0.62, 0.95, 0.1); PAX.add(hdl);
  PAX.userData.arms[0].rotation.z = -0.25;
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.18), STD('#ffffff', { emissive: '#666' })); bp.position.set(0, -0.68, 0.08); PAX.userData.arms[1].add(bp); }
const OPR = person('#1d4f9c', { hat: '#1d4f9c' }); CAB.add(OPR); OPR.position.set(0.9, 0.2, 0.2); OPR.rotation.y = 0.9;
const WORKER = person('#ff6d00', { hat: '#ffd000' }); scene.add(WORKER); WORKER.position.set(-28.7, 0, -18.4); WORKER.rotation.y = 1.96;

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hzM = mkSp('#ffae00', 0.8).material;
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.8); s.position.set(...p); hero.userData.bodyG.add(s); });
// arm out of the sunroof
const HARM = new THREE.Group(); HARM.position.set(0.25, 1.5, -0.05); hero.userData.bodyG.add(HARM);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.75, 8), STD('#43a047')); a.position.y = 0.37; HARM.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), skinM); h.position.y = 0.78; HARM.add(h);
  const f = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.18, 6), skinM); f.position.y = 0.92; HARM.add(f); HARM.traverse(o => o.isMesh && (o.castShadow = true)); }
// golden wings for the car
const WINGS = new THREE.Group(); scene.add(WINGS);
{ const gold = STD('#ffc93c', { metalness: 0.85, roughness: 0.25, emissive: '#8a5a00', emissiveIntensity: 0.6 });
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0.7); sh.lineTo(s * 1.55, 0.05); sh.lineTo(s * 1.6, -0.35); sh.lineTo(0, -0.6); sh.lineTo(0, 0.7);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.02, bevelSegments: 1 }); g.rotateX(-PI / 2); // shape y -> -z (forward)
    const m = new THREE.Mesh(g, gold); m.position.set(s * 0.88, 0.0, 0); m.rotation.z = s * 0.12; m.castShadow = true; WINGS.add(m); }
  const fs = new THREE.Shape(); fs.moveTo(0, 0); fs.lineTo(0.75, 0.0); fs.lineTo(0.55, 0.7); fs.lineTo(0.3, 0.7); fs.lineTo(0, 0);
  const fg = new THREE.ExtrudeGeometry(fs, { depth: 0.06, bevelEnabled: false }); fg.rotateY(-PI / 2); const fin = new THREE.Mesh(fg, gold); fin.position.set(0.03, 0.85, 0.75); fin.castShadow = true; WINGS.add(fin); }
const SPARK = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#fff2b0', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return { s, k: hash(i), j: hash(i + 9) }; });
// luggage tag on the rear bumper (wrong)
const TAG = new THREE.Group(); scene.add(TAG);
{ const tT = canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.roundRect(4, 4, w - 8, h - 8, 26); c.fill(); c.fillStyle = '#1d4f9c'; c.fillRect(4, 40, w - 8, 70); c.fillStyle = '#fff'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PMI', w / 2, 77);
    c.fillStyle = '#111'; c.font = '900 40px Inter'; c.fillText('MALLORCA', w / 2, 160, w - 24); for (let i = 0; i < 26; i++) { c.fillRect(30 + i * 7.5, 200, (i * 7) % 3 + 2, 70); } c.fillStyle = '#e11d2e'; c.fillRect(20, 300, w - 40, 56); c.fillStyle = '#fff'; c.font = '900 34px Inter'; c.fillText('HEAVY', w / 2, 330);
    c.fillStyle = '#ccc'; c.beginPath(); c.arc(w / 2, 22, 9, 0, 2 * PI); c.fill(); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.93), new THREE.MeshLambertMaterial({ map: tT, side: THREE.DoubleSide })); p.position.y = -0.55; TAG.add(p);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.15, 4), STD('#333')); st.position.y = -0.04; TAG.add(st); }

// ---------------- motion ----------------
const HZ = 0;                                              // where the hero gets caught
const zHook = mono([[0, 46], [4.5, 22], [tDocks - 0.2, 0.6], [tDocks + 0.3, HZ]]);
const zW = mono([[tThrottle - 0.05, HZ], [tBad, -6], [tStuck, -22], [tStretch, -40], [tLonger, -56], [tLonger2, -70], [tKeep, -80], [S('wrong2').end, -84]]);
// cab poses: {x, z, a, fl}: face normal n = (cos a, 0, sin a), centre = target - n*(CD/2+GAP)
const OFF = CD / 2 + GAP;
const poseCar = (hz, hx = 0) => ({ x: hx - 0.93 - OFF, z: hz - 0.35, a: 2 * PI, fl: 0.45 });
const posePlane = { x: -31.95 + OFF, z: 3, a: PI, fl: 3.05 };
const poseRest = { x: -27.5 + OFF * 0.0, z: 6.5, a: PI + 0.35, fl: 3.05 };
const poseSearch = { x: -9.5, z: -2.5, a: 1.5 * PI, fl: 2.4 };
const blendP = (A, B, u) => ({ x: lerp(A.x, B.x, u), z: lerp(A.z, B.z, u), a: lerp(A.a, B.a, u), fl: lerp(A.fl, B.fl, u) });
function cabHook(t, hz) {
  if (t < tSwings - 0.3) return poseRest;
  if (t < tLooking + 0.3) { const u = ease(clamp((t - tSwings + 0.3) / (tLooking + 0.6 - tSwings))); return blendP(poseRest, poseSearch, u); }
  if (t < tPlaneH + 0.2) { const p = { ...poseSearch }; const w = Math.sin((t - tLooking - 0.3) * 4.5) * 0.25; p.a += w; return p; }
  const u = ease(clamp((t - tPlaneH - 0.2) / (tDocks + 0.05 - tPlaneH - 0.2))); const p = blendP({ ...poseSearch, a: poseSearch.a + Math.sin((tPlaneH - tLooking - 0.1) * 4.5) * 0.25 }, poseCar(hz), u);
  p.fl += Math.sin(PI * u) * 0.8; return p;
}
// wrong: snap back (tape measure) + fling
const TSNAP0 = tZing - 0.05, TSNAP1 = tZing + 0.75;
const zSnap = mono([[TSNAP0, -84], [TSNAP0 + 0.45, 4], [TSNAP0 + 0.62, -3], [TSNAP1, 0], [tFlings - 0.05, 0]]);
const TREL = tFlings + 0.3, TLAND = tHold - 0.15;
const swingW = mono([[tFlings - 0.1, 0], [TREL, 1]]);
const poseFling = { x: -12.5, z: -6.5, a: 1.62 * PI, fl: 2.2 };
const HOLDP = V3(-31.9, 2.35, -17);                        // car centre when stuck in the hold (nose -x)
// right: undock -> swing to the plane
const swingR = mono([[tSw5 - 0.25, 0], [tClick - 0.05, 1]]);
function cabPose(t, hz) { const right = isRight(t);
  if (t < tGet && !right) return cabHook(t, hz);
  if (!right) { if (t < TSNAP0) return poseCar(hz); if (t < tFlings - 0.1) return poseCar(zSnap(t)); if (t < TREL) { const u = swingW(t); const p = blendP(poseCar(0), poseFling, u); p.fl += Math.sin(PI * u) * 1.6; return p; }
    const u = ease(clamp((t - TREL) / 1.2)); return blendP(poseFling, poseRest, u); }
  if (t < tSw5 - 0.25) return poseCar(HZ);
  const u = swingR(t); const p = blendP(poseCar(HZ), posePlane, u); p.x += Math.sin(PI * u) * 3.0; p.z += Math.sin(PI * u) * -5.5; p.fl += Math.sin(PI * u) * 1.4; return p;
}
// hero right: drives away at the end
const zR = mono([[tWings + 0.3, HZ], [tExam, -4], [TOTAL, -24]]);

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = { x: 0, y: 0, z: 0 }, CP = { x: 0, y: 0, z: 0 }, BM = V3(0, 0, 0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const CC = (off, look, fov = 40) => t => [V3(CP.x + off[0], CP.y + off[1], CP.z + off[2]), V3(CP.x + look[0], CP.y + look[1], CP.z + look[2]), fov];
const BC = (off, look, fov = 40) => t => [V3(BM.x + off[0], BM.y + off[1], BM.z + off[2]), V3(BM.x + look[0], BM.y + look[1], BM.z + look[2]), fov];
const camKeys = [
  // hook
  [0.0, Ac([7, 9, 62], [-12, 3, 8], 44)],
  [tRight - 0.35, Ac([6, 8.5, 56], [-12, 3, 4], 44)],
  ...cut(tRight - 0.3, HC([4.6, 2.4, 6.0], [-5, 2.6, -9], 44)),
  [tPlanes - 0.3, HC([4.6, 2.4, 6.0], [-5, 2.6, -9], 44)],
  ...cut(tPlanes - 0.25, Ac([3.5, 1.8, -26], [-40, 5, -2], 46)),
  [tThen - 0.3, Ac([3.5, 1.9, -25], [-40, 5, 0], 46)],
  ...cut(tThen - 0.25, Ac([9, 15, -22], [-14, 2.5, 6], 46)),
  [tLooking - 0.3, Ac([9, 15, -21], [-13, 2.5, 4], 46)],
  ...cut(tLooking - 0.25, CC([8.5, 3.6, -11], [0, 1.5, 0], 40)),
  [tAndD - 0.3, CC([8.5, 3.6, -11.5], [0, 1.5, 0], 40)],
  ...cut(tAndD - 0.25, HC([3.5, 3.0, -9.5], [-1.8, 1.3, 0], 44)),
  [tPass - 0.3, HC([3.6, 3.1, -9.8], [-1.8, 1.3, 0], 44)],
  ...cut(tPass - 0.25, Ac([3.5, 5.0, -11], [-7, 2.6, 7], 44)),
  [tWhat - 0.3, Ac([3.4, 5.0, -10.5], [-7, 2.4, 7], 44)],
  ...cut(tWhat - 0.25, HC([2.2, 2.0, -8.2], [-1.4, 1.2, 0], 46)),
  [S('hook2').end + 0.5, HC([2.2, 2.0, -8.0], [-1.4, 1.2, 0], 46)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([2.6, 2.6, 8.0], [-1.6, 1.4, -6], 42)),
  [tThrottle - 0.2, HC([2.6, 2.6, 8.0], [-1.6, 1.4, -6], 42)],
  ...cut(tThrottle - 0.15, HC([-1.2, 2.6, -13], [-1.4, 1.4, 0], 40)),
  [tBad + 0.4, HC([-1.2, 2.6, -13], [-1.4, 1.4, 0], 40)],
  ...cut(tBad + 0.45, Ac([22, 16, -50], [-6, 2, -14], 44)),
  [tStretch - 0.3, Ac([22, 17, -60], [-6, 2, -24], 44)],
  ...cut(tStretch - 0.25, HC([-4.5, 6.0, -10], [-9, 3.0, 22], 40)),
  [tKeep - 0.6, HC([-4.5, 6.0, -10], [-9, 3.0, 22], 40)],
  ...cut(tKeep - 0.55, BC([7.5, 2.4, 3.0], [0, 0.8, 0], 40)),
  [S('wrong2').end + 0.3, BC([7.3, 2.4, 3.6], [0, 0.8, 0], 40)],
  ...cut(tZing - 0.3, Ac([14, 16, -44], [-5, 1.5, -14], 48)),
  [tFlings - 0.3, Ac([14, 15, -40], [-6, 1.5, -6], 48)],
  ...cut(tFlings - 0.25, Ac([-6, 7.5, -40], [-26, 3.0, -12], 44)),
  [tHold - 0.2, Ac([-7, 7.0, -40], [-29, 2.8, -15], 44)],
  ...cut(tHold - 0.1, Ac([-21.5, 3.4, -21.5], [-29.5, 3.0, -17], 40)),
  [tRew0, Ac([-22.0, 3.5, -21.2], [-29.8, 3.1, -17], 40)],
  // right
  ...cut(tRew1, HC([2.2, 2.0, -8.0], [-1.4, 1.2, 0], 46)),
  ...cut(tStop - 0.1, HC([2.8, 2.4, 7.8], [-0.8, 1.0, 0], 44)),
  [tFirst - 0.3, HC([2.8, 2.4, 7.4], [-0.8, 1.0, 0], 44)],
  ...cut(tFirst - 0.25, HC([-1.6, 2.3, -5.6], [-1.6, 1.6, -0.2], 44)),
  [S('right3').end + 0.2, HC([-1.4, 2.2, -5.0], [-1.7, 1.7, -0.2], 44)],
  ...cut(tWave - 0.3, HC([4.5, 5.5, 7.5], [-2.0, 1.8, -0.5], 44)),
  [tPoint - 0.2, HC([4.5, 5.5, 7.5], [-2.0, 1.8, -0.5], 44)],
  ...cut(tPoint - 0.15, HC([7.5, 3.6, 2.2], [-20, 2.2, -5.5], 40)),
  [S('right4').end + 0.3, HC([7.3, 3.6, 2.0], [-20, 2.2, -5.5], 40)],
  ...cut(tOops - 0.05, CC([0.3, 2.3, -6.0], [0.2, 1.8, -0.9], 40)),
  ...cut(tSw5 + 0.5, Ac([8, 12, -26], [-16, 2.5, 2], 46)),
  [tClick - 0.25, Ac([8, 12, -26], [-18, 2.5, 3], 46)],
  ...cut(tClick - 0.2, Ac([-20, 6.2, -6.5], [-30.5, 4.6, 2.5], 40)),
  [S('right5').end + 0.3, Ac([-20, 6.0, -6.0], [-30.5, 4.6, 2.5], 40)],
  ...cut(tTwo - 0.1, Ac([-23.5, 5.0, -14], [-32, 4.6, -6], 40)),
  [tPilot - 0.3, Ac([-23.5, 5.0, -13], [-32, 4.6, -4], 40)],
  ...cut(tPilot - 0.25, HC([8, 3.5, -1.8], [-20, 3.8, 4], 40)),
  [tWings - 0.3, HC([8, 3.3, -1.8], [-14, 2.8, 3], 40)],
  ...cut(tWings - 0.25, HC([-4.2, 2.8, -7.2], [0, 1.1, 0.2], 42)),
  [tExam - 0.2, HC([-4.0, 2.7, -7.0], [0, 1.1, 0.2], 42)],
  [TOTAL, HC([-3.4, 2.4, -8.0], [0, 1.1, 0.4], 42)],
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
const _d = new THREE.Vector3();
function update(t) {
  const right = isRight(t);
  // ---- hero z (needed for the cab) ----
  let hz;
  if (!right) hz = t < tThrottle - 0.05 ? zHook(t) : (t < TSNAP0 ? zW(t) : zSnap(t)); else hz = t < tWings + 0.3 ? HZ : zR(t);
  // ---- cab ----
  const cp = cabPose(t, hz);
  const n = V3(Math.cos(cp.a), 0, Math.sin(cp.a));
  CAB.position.set(cp.x, cp.fl - 0.2, cp.z); CAB.rotation.set(0, Math.atan2(n.x, n.z), 0); CP = { x: cp.x, y: cp.fl, z: cp.z };
  if (!right && t > TSNAP0 && t < TSNAP1) CAB.rotation.z = Math.sin((t - TSNAP0) * 30) * 0.06 * (1 - (t - TSNAP0) / (TSNAP1 - TSNAP0));
  // ---- bridge sections from P0 to the cab back ----
  const Q = V3(cp.x, cp.fl + 1.3, cp.z).addScaledVector(n, -CD / 2 + 0.3);
  _d.copy(Q).sub(P0); const Lb = _d.length(); _d.normalize();
  const yaw = Math.atan2(_d.x, _d.z), pitch = -Math.asin(_d.y);
  SECS.forEach((S_, k) => { const s0 = k * (Lb - LSEC) / (NSEC - 1); const c = P0.clone().addScaledVector(_d, s0 + LSEC / 2); S_.g.position.copy(c); S_.g.rotation.set(pitch, yaw, 0, 'YXZ');
    S_.wins.forEach(w => { w.t.offset.x = (w.s > 0 ? -1 : 1) * t * 0.33 + k * 0.17; }); });
  BM = P0.clone().addScaledVector(_d, Lb * 0.62);
  // ---- hero ----
  let hx = 0, hh = 0, hy = 0; let free = false, hpos = null, hrot = null;
  if (!right && t >= TSNAP0) {
    if (t < TREL) { // attached to the cab (car centre beside the face)
      scene.updateMatrixWorld(); hpos = V3(cp.x, 0, cp.z).addScaledVector(n, OFF + 0.93); hpos.y = (cp.fl - 0.45) * 0.9; hh = -(cp.a - 2 * PI);
      if (t < TSNAP1) hh += (1 - sm01((t - TSNAP0) / (TSNAP1 - TSNAP0))) * 0.0;
    } else { const u = clamp((t - TREL) / (TLAND - TREL)); const ue = u;
      const A = V3(poseFling.x, 0, poseFling.z).addScaledVector(V3(Math.cos(poseFling.a), 0, Math.sin(poseFling.a)), OFF + 0.93); A.y = (poseFling.fl - 0.45) * 0.9;
      const B = HOLDP; const C1 = V3(lerp(A.x, B.x, 0.35), Math.max(A.y, B.y) + 9, lerp(A.z, B.z, 0.35)), C2 = V3(B.x + 9, B.y + 4, B.z + 1);
      const p = new THREE.Vector3(); const a = (1 - ue) ** 3, b = 3 * ue * (1 - ue) ** 2, c = 3 * ue * ue * (1 - ue), d = ue ** 3;
      p.set(a * A.x + b * C1.x + c * C2.x + d * B.x, a * A.y + b * C1.y + c * C2.y + d * B.y, a * A.z + b * C1.z + c * C2.z + d * B.z);
      hpos = t >= TLAND ? B.clone() : p; hh = lerp(-(poseFling.a - 2 * PI), PI / 2 + 2 * PI, sm01(u)); if (t >= TLAND) hh = PI / 2; }
    free = true;
  }
  if (free) { hero.position.copy(hpos); hero.rotation.set(0, hh, 0); hero.userData.prev = null;
    if (t > TREL && t < TLAND) hero.rotation.set(Math.sin((t - TREL) * 7) * 0.4, hh, Math.sin((t - TREL) * 5) * 0.3, 'YXZ');
    if (t >= TLAND) { const k = Math.exp(-(t - TLAND) * 5); hero.position.x += 0.25 * Math.sin((t - TLAND) * 22) * k; } }
  else placeCar(hero, { x: hx, z: hz, h: hh, y: hy });
  HP = { x: hero.position.x, y: 0, z: hero.position.z };
  // stretch wobble of the car while dragged
  // ---- hold, flap, tag ----
  const inHold = !right && t > TLAND - 0.25;
  HOLD.visible = !right && t > tFlings - 0.4; FLAPP.visible = HOLD.visible;
  FLAPP.rotation.z = !right ? lerp(1.25, 1.62, ramp(t, tOver - 0.35, tOver - 0.1)) - (t > tOver - 0.1 ? 0.2 * Math.abs(Math.sin((t - tOver + 0.1) * 9)) * Math.exp(-(t - tOver + 0.1) * 3) : 0) : 0;
  TAG.visible = inHold && t > tDest - 0.3; if (TAG.visible) { scene.updateMatrixWorld(); const tp = hero.localToWorld(V3(0.0, 0.62, 2.3)); TAG.position.copy(tp); TAG.lookAt(camera.position.clone().setY(tp.y)); TAG.rotateZ(Math.sin(t * 3) * 0.12); TAG.scale.setScalar(back(clamp((t - tDest + 0.3) / 0.4)) || 0.01); }
  // ---- people ----
  PAX.visible = right ? true : t > tWalking - 0.8 || t > tGet; PAX.position.z = CD / 2 + GAP * 0.45 + (right || t > tWalking ? 0 : -1.2 * (1 - clamp((t - tWalking + 0.8) / 0.8)));
  const knock = right && t > tKnocks - 0.15 && t < tThinks + 0.8;
  const pr = PAX.userData.arms[1]; pr.rotation.set(knock ? -1.5 - 0.35 * Math.abs(Math.sin((t - tKnocks) * 9)) : (right && t > tOops && t < tSw5 + 0.3 ? -2.6 : -0.4), 0, knock ? 0.25 : 0);
  PAX.rotation.y = 0.25 * Math.sin(t * 1.3) * (knock ? 0 : 1) - 0.3;
  const oprWave = right && t > tOops - 0.1 && t < tSw5 + 0.3; OPR.userData.arms[1].rotation.set(oprWave ? -2.8 : -0.5, 0, oprWave ? 0.4 * Math.sin(t * 10) : 0);
  OPR.userData.head.rotation.y = (!right && t > tSwings && t < tDocks) ? 0.6 * Math.sin(t * 3) : 0;
  WORKER.userData.arms[1].rotation.set(!right && t > tOver - 0.2 ? -2.7 : -0.3, 0, 0);
  // ---- hero arm (right) ----
  HARM.visible = right && t > tWave - 0.25 && t < S('right4').end + 0.4;
  if (HARM.visible) { if (t < tPoint - 0.1) HARM.rotation.set(0, 0, 0.5 * Math.sin((t - tWave) * 9)); else HARM.rotation.set(0.15, 0, lerp(0.3, 1.15, ramp(t, tPoint - 0.1, tPoint + 0.25))); }
  // ---- wings (right): fly from the cockpit to the car ----
  const w0 = tGives - 0.1, w1 = tWings + 0.1;
  WINGS.visible = right && t > w0;
  if (WINGS.visible) { scene.updateMatrixWorld();
    if (t < w1) { const u = clamp((t - w0) / (w1 - w0)); const A = PLN.localToWorld(V3(-2.0, 0.9, -13.5)); const B = hero.localToWorld(V3(0, 0.8, 0.1)); const p = A.clone().lerp(B, easeOut(u)); p.y += Math.sin(PI * u) * 4.0;
      WINGS.position.copy(p); WINGS.rotation.set(0, u * 2 * PI, Math.sin(u * 9) * 0.3); WINGS.scale.setScalar(lerp(0.4, 1.3, u)); }
    else { hero.userData.bodyG.updateMatrixWorld(); const M = hero.userData.bodyG.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.8, 0.1)).multiply(new THREE.Matrix4().makeScale(1.3, 1.3, 1.3)); M.decompose(WINGS.position, WINGS.quaternion, WINGS.scale);
      const fl = Math.sin((t - w1) * 6) * 0.05; WINGS.children[0].rotation.z = -0.12 - fl; WINGS.children[1].rotation.z = 0.12 + fl; } }
  SPARK.forEach((s_, i) => { const on = right && t > w1 - 0.1 && t < w1 + 1.4; s_.s.visible = on; if (!on) return; const u = (t - w1 + 0.1) / 1.5; const p = hero.localToWorld(V3((s_.k - 0.5) * 4.4, 0.8 + s_.j * 1.5 + u, (s_.j - 0.5) * 4)); s_.s.position.copy(p); s_.s.scale.setScalar(0.5 + 0.4 * Math.sin(t * 9 + i)); s_.s.material.opacity = Math.sin(PI * clamp(u)) * 0.9; });
  // ---- plane windows ----
  const waving = right && t > tTwo - 0.2;
  WSTRIP.material.map = waving ? (Math.floor(t * 4) % 2 ? WINA : WINB) : WINA;
  // ---- lights ----
  const hazOn = right && t > tHaz - 0.05; const on = Math.floor(t * 2.6) % 2 === 0;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && on ? 0.85 : 0;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && t > TSNAP0 && t < TSNAP1 + 0.2) ? 0.1 : (!right && t > TLAND && t < TLAND + 0.4 ? 0.08 : 0);
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  scene.updateMatrixWorld();
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(V3(HP.x, 2.6, HP.z)), pax: project(PAX.localToWorld(V3(0, 2.2, 0))), opr: project(OPR.localToWorld(V3(0, 2.2, 0))),
    tag: project(TAG.localToWorld(V3(0, -0.5, 0))), bridge: project(BM) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 500, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function meter(t, a, b) { const f = win(t, a, b, 0.2); if (f <= 0) return; const L = Math.round(Math.max(20, (Math.hypot(HP.x - P0.x, HP.z - P0.z) - 4)));
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, 1520); ctx.fillStyle = 'rgba(12,14,20,0.85)'; rr(-230, -60, 460, 120, 30); ctx.fill(); ctx.fillStyle = YEL; ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${L} m`, 0, 4); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('AIRPORT ROAD', '#1d4f9c', tAirport - 0.1, tRight - 0.3, 56); P_('PLANES EVERYWHERE', '#1d4f9c', tPlanes - 0.15, S('hook1').end + 0.2, 50); }
  if (!right) {
    P_('JET BRIDGE', '#e65100', tSwings - 0.15, tLooking - 0.25, 56, iconWarn);
    P_('LOOKING FOR A PLANE...', '#e65100', tLooking - 0.2, tAndD - 0.25, 48, iconWarn);
    floatText('CLONK!', W / 2 + 130, 760, t, tDocks - 0.05, tDocks + 0.9, 120, YEL, 0.1);
    P_('DOCKED ONTO YOUR CAR', '#e65100', tDocks + 0.2, tPass - 0.25, 46, iconWarn);
    P_('PASSENGERS WALKING IN', '#e65100', tPass - 0.2, tWhat - 0.25, 46, iconWarn);
    P_('GET OUT OF HERE!', RED, tGet - 0.1, tBad - 0.15, 56);
    P_('STUCK TO YOUR CAR', RED, tStuck - 0.15, tStretch - 0.15, 52);
    P_('IT STRETCHES', RED, tStretch - 0.1, tKeep - 0.6, 56);
    meter(t, tStretch - 0.1, tZing + 0.2);
    P_('PASSENGERS KEEP WALKING', RED, tKeep - 0.5, S('wrong2').end + 0.3, 44);
    floatText('ZIIING!', W / 2, 780, t, tZing - 0.05, tZing + 1.1, 140, YEL, -0.08);
    P_('INTO THE LUGGAGE HOLD', RED, tLuggage - 0.2, tDest - 0.2, 48);
    P_('DESTINATION: MALLORCA', RED, tDest - 0.1, tOver - 0.15, 46);
    floatText('OVERWEIGHT!', W / 2, 820, t, tOver - 0.05, tRew0, 110, '#ff5252', -0.06);
  } else {
    P_('STOP', GREEN, tStop - 0.1, tEngine - 0.15, 60, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHaz - 0.15, 58, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tFirst - 0.3, 54, iconCheck);
    floatText('KNOCK KNOCK', W / 2 + 60, 780, t, tKnocks - 0.05, tKnocks + 1.0, 96, YEL, 0.06);
    bubble('IS THIS SEAT 12A?', screen.pax, tThinks - 0.2, S('right3').end + 0.25, 46);
    P_('WAVE TO THE DRIVER', GREEN, tWave - 0.1, tPoint - 0.2, 52, iconCheck);
    P_('POINT AT THE REAL PLANE', GREEN, tPoint - 0.15, S('right4').end + 0.3, 46, iconCheck);
    bubble('OOPS!', screen.opr, tOops - 0.05, tSw5 + 0.45, 64);
    floatText('CLICK!', W / 2 - 100, 820, t, tClick - 0.05, tClick + 0.9, 120, YEL, -0.08);
    P_('PERFECT FIT', GREEN, tPerfect - 0.15, S('right5').end + 0.3, 58, iconCheck);
    P_('200 PASSENGERS WAVE', GREEN, tTwo - 0.1, tPilot - 0.3, 50, iconHeart);
    P_('A PRESENT FROM THE PILOT', GREEN, tPilot - 0.2, tExam - 0.3, 44, iconHeart);
  }
}
window.dbg = { hero, cabPose, PLN, CAB };
start(update, hud);
