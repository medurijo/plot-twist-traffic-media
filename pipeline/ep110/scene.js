// Episode 105: driving along the harbour next to a huge white cruise ship – the gangway swings down, CLONK, right onto
// your roof, and the horn blows: the ship is leaving.
// wrong: full throttle, pull free -> the gangway is hooked on your roof, the ship pulls harder and drags you sideways off
//        the quay -> you dangle off the side of the ship, the crew think you're a lifeboat: davit cables, up you go,
//        lifeboat No. 7 between the orange ones (lifebelt on the door) -> next stop: the Caribbean
// right: engine off, handbrake, hazards on -> the officer on deck sees the blinking: OOPS! -> lifts the gangway very gently
//        off your roof -> the ship sails out, 2000 passengers wave and throw streamers -> your car gets wrapped in streamers
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, ring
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
const tHarbour = WT('hook1', 'harbour'), tRight = WT('hook1', 'Right'), tCruise = WT('hook1', 'cruise'), tBig = WT('hook1', 'big'), tVery2 = WT('hook1', 'Very', 1), tWhite = WT('hook1', 'white');
const tThen = WT('hook2', 'Then'), tSwings = WT('hook2', 'swings'), tClonk = WT('hook2', 'Clonk'), tRoofH = WT('hook2', 'roof'), tHorn = WT('hook2', 'horn'), tLeaving = WT('hook2', 'leaving'), tWhat = WT('hook2', 'What');
const tMost = WT('wrong1', 'Most'), tFull = WT('wrong1', 'full'), tPull = WT('wrong1', 'pull');
const tBut = WT('wrong2', 'But'), tHooked = WT('wrong2', 'hooked'), tShipW = WT('wrong2', 'ship'), tPulls = WT('wrong2', 'pulls'), tDrags = WT('wrong2', 'drags'), tQuay = WT('wrong2', 'quay');
const t3w = S('wrong3').start, tDangling = WT('wrong3', 'dangling'), tCrew = WT('wrong3', 'crew'), tLifeboat = WT('wrong3', 'lifeboat'), tUp = WT('wrong3', 'Up'), tLifeboat2 = WT('wrong3', 'Lifeboat', 1),
  tSeven = WT('wrong3', 'seven'), tNext = WT('wrong3', 'Next'), tCarib = WT('wrong3', 'Caribbean');
const tEngine = WT('right2', 'Engine'), tHand = WT('right2', 'Handbrake'), tHazards = WT('right2', 'Hazards');
const t3 = S('right3').start, tOfficer = WT('right3', 'officer'), tSees = WT('right3', 'sees'), tBlinking = WT('right3', 'blinking'), tOops = WT('right3', 'Oops');
const t4 = S('right4').start, tLifts = WT('right4', 'lifts'), tGently = WT('right4', 'gently'), tRoof4 = WT('right4', 'roof');
const t5 = S('right5').start, tSails = WT('right5', 'sails'), tTwo = WT('right5', 'Two'), tWave = WT('right5', 'wave'), tThrow = WT('right5', 'throw'), tStreamers = WT('right5', 'streamers');
const t6 = S('right6').start, tWrapped = WT('right6', 'wrapped'), tBon = WT('right6', 'Bon');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world ----------------
const QE = 8.5, WY = -3.0, HULLX = 10.0, PIV_Y = 6.9, GL = 9.0, ROOF = 1.645;
scene.fog.near = 420; scene.fog.far = 1500;
hemi.groundColor.set('#8a8f86');
const quayM = L('#c9c2b4'); const quayT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(11); c.strokeStyle = 'rgba(120,110,100,0.25)'; c.lineWidth = 2;
  for (let x = 0; x <= w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${R() < 0.5 ? '90,85,80' : '255,255,255'},${0.05 + R() * 0.08})`; c.fillRect(R() * w, R() * h, 2 + R() * 6, 2 + R() * 6); } }, true);
quayM.map = quayT;
plane(-600, QE, -800, 800, quayM, 0, 8);
// road on the quay
plane(0.6, 5.6, -800, 800, asphaltMat, 0.01, 7);
for (let z = -800; z < 800; z += 7) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3.5), markMat); ln.rotation.x = -PI / 2; ln.position.set(0.85, 0.03, z); scene.add(ln); }
{ const ed = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 1600), markMat); ed.rotation.x = -PI / 2; ed.position.set(5.35, 0.03, 0); scene.add(ed);
  const ye = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 1600), L('#f2c230', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); ye.rotation.x = -PI / 2; ye.position.set(QE - 0.3, 0.03, 0); scene.add(ye); }
// quay wall
{ const m = new THREE.Mesh(new THREE.BoxGeometry(1.2, 8, 1600), L('#8e8778')); m.position.set(QE - 0.6, -4, 0); m.receiveShadow = true; scene.add(m);
  const tyreM = STD('#1d1d1d', { roughness: 0.9 }); for (let z = -300; z < 300; z += 12) { const ty = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 8, 16), tyreM); ty.rotation.y = PI / 2; ty.position.set(QE + 0.12, -1.3, z); scene.add(ty); } }
// bollards
const blkM = STD('#222', { roughness: 0.6 });
for (let z = -300; z < 300; z += 25) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.75, 12), blkM); b.position.set(QE - 0.7, 0.37, z); b.castShadow = true; scene.add(b);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 12), blkM); cap.position.set(QE - 0.7, 0.8, z); scene.add(cap); }
// water
const waterT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 320; i++) { c.fillStyle = `rgba(150,195,230,${0.25 + R() * 0.45})`; c.fillRect(R() * w, R() * h, 10 + R() * 30, 2 + R() * 2); } }, true);
waterT.repeat.set(160, 160);
const waterM = new THREE.MeshStandardMaterial({ color: '#2b7bb0', map: waterT, roughness: 0.15, metalness: 0.15, envMapIntensity: 1.2 });
{ const g = new THREE.PlaneGeometry(3200, 3200); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, waterM); m.position.set(1600 + QE - 10, WY, 0); m.receiveShadow = true; scene.add(m); }
// cruise terminal + town behind it
{ const tm = new THREE.Group(); scene.add(tm);
  const b = new THREE.Mesh(new THREE.BoxGeometry(26, 11, 120), STD('#e8e4dc', { roughness: 0.8 })); b.position.set(-32, 5.5, 0); b.castShadow = true; b.receiveShadow = true; tm.add(b);
  const gT = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#3d6f8f'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d8e6ee'; c.lineWidth = 4; for (let x = 0; x < w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } c.beginPath(); c.moveTo(0, h / 2); c.lineTo(w, h / 2); c.stroke(); });
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(116, 7), STD('#fff', { map: gT, roughness: 0.15, metalness: 0.3 })); gl.rotation.y = PI / 2; gl.position.set(-18.95, 4.2, 0); tm.add(gl);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(30, 0.6, 124), STD('#2f6f9f')); roof.position.set(-31, 11.3, 0); roof.castShadow = true; tm.add(roof);
  const sT = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#2f6f9f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CRUISE TERMINAL', w / 2, h / 2 + 4, w - 40); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(30, 3.6), STD('#fff', { map: sT })); sg.rotation.y = PI / 2; sg.position.set(-18.8, 9.2, -20); tm.add(sg);
  const R = rng(9); const hc = ['#e9d8c0', '#d9a77c', '#f0e6d2', '#c9b79c', '#e2c49a', '#b9c7cf'];
  for (let i = 0; i < 160; i++) { const x = -70 - R() * 380, z = (R() - 0.5) * 1100, w = 10 + R() * 14, hh = 8 + R() * (x > -160 ? 18 : 40), d = 10 + R() * 14;
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), L(hc[i % hc.length])); m.position.set(x, hh / 2, z); scene.add(m); }
  const hillM = L('#6f9a5a', { flatShading: true }); const RH = rng(5);
  for (let i = 0; i < 12; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), hillM); h.scale.set(160 + RH() * 100, 60 + RH() * 60, 140 + RH() * 80); h.position.set(-520 - RH() * 200, -12, (RH() - 0.5) * 1500); scene.add(h); }
  // far shore across the bay
  for (let i = 0; i < 10; i++) { const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), L('#7fa58a', { flatShading: true })); h.scale.set(150 + RH() * 80, 40 + RH() * 50, 160 + RH() * 100); h.position.set(900 + RH() * 200, -14, -700 + i * 150); scene.add(h); }
  // lighthouse on the breakwater
  const lh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 3.0, 22, 16), STD('#f4f4f4')); lh.position.set(150, 8, -420); scene.add(lh);
  const lb = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 4, 16), STD('#d32f2f')); lb.position.set(150, 21, -420); scene.add(lb);
  const bw = new THREE.Mesh(new THREE.BoxGeometry(8, 4, 300), L('#9a948a')); bw.position.set(150, WY + 1.5, -280); scene.add(bw); }

// ---------------- cruise ship ----------------
const SHIP = new THREE.Group(); scene.add(SHIP);
const whiteM = STD('#f7f7f5', { roughness: 0.45 }), navyM = STD('#16294d', { roughness: 0.5 }), orangeM = STD('#ff6d00', { roughness: 0.45 });
const hullShape = new THREE.Shape(); // shape (x, s) with s = -z ; bow at z=-130
hullShape.moveTo(0, -130); hullShape.lineTo(0, 80); hullShape.quadraticCurveTo(1, 118, 16, 133); hullShape.quadraticCurveTo(31, 118, 32, 80); hullShape.lineTo(32, -130); hullShape.closePath();
function hullSeg(y0, y1, mat) { const g = new THREE.ExtrudeGeometry(hullShape, { depth: y1 - y0, bevelEnabled: false, curveSegments: 16 }); g.rotateX(-PI / 2); g.translate(0, y0, 0);
  const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; SHIP.add(m); return m; }
hullSeg(-9, 1.2, navyM); hullSeg(1.2, 27, whiteM);
// side texture (quay side, flat part of the hull)
const SZ0 = -78, SZ1 = 128, SY0 = 1.2, SY1 = 27;
const DECKS = [16, 19, 22, 25];
const sideT = canvasTex(4096, 512, (c, w, h) => {
  const X = z => (z - SZ0) / (SZ1 - SZ0) * w, Y = y => (1 - (y - SY0) / (SY1 - SY0)) * h;
  c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h);
  // balcony decks
  for (const yd of DECKS) { c.fillStyle = '#2b4d78'; c.fillRect(0, Y(yd + 2.6), w, Y(yd + 1.0) - Y(yd + 2.6)); c.fillStyle = '#9ccbe0'; c.fillRect(0, Y(yd + 1.0), w, Y(yd) - Y(yd + 1.0));
    c.fillStyle = '#f7f7f5'; for (let z = SZ0; z < SZ1; z += 4) c.fillRect(X(z) - 2, Y(yd + 2.9), 4, Y(yd) - Y(yd + 2.9)); }
  // lifeboat promenade (recessed)
  c.fillStyle = '#c9d3dc'; c.fillRect(0, Y(14.6), w, Y(11.0) - Y(14.6)); c.fillStyle = '#7f95a8'; for (let z = SZ0 + 2; z < SZ1; z += 3) c.fillRect(X(z), Y(13.6), X(z + 1.6) - X(z), Y(12.2) - Y(13.6));
  // portholes
  c.fillStyle = '#2b3d55'; for (const y of [3.4, 8.6]) for (let z = SZ0 + 1.5; z < SZ1; z += 2.6) { if (Math.abs(z) < 3 && y > 5) continue; if (y < 5 && z < -26 && z > -77) continue; c.beginPath(); c.arc(X(z), Y(y), 7, 0, PI * 2); c.fill(); }
  // gangway door at z=0
  c.fillStyle = '#9aa7b3'; c.fillRect(X(-1.6), Y(9.1), X(1.6) - X(-1.6), Y(6.6) - Y(9.1)); c.fillStyle = '#1b2733'; c.fillRect(X(-1.35), Y(8.9), X(1.35) - X(-1.35), Y(6.85) - Y(8.9));
  // name near the bow
  c.fillStyle = '#16294d'; c.font = 'italic 900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PLOT TWIST PRINCESS', X(-51), Y(4.0), X(-27) - X(-76));
  // blue stripe
  c.fillStyle = '#1f74c9'; c.fillRect(0, Y(10.6), w, Y(10.0) - Y(10.6));
});
sideT.anisotropy = 8;
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(SZ1 - SZ0, SY1 - SY0), STD('#fff', { map: sideT, roughness: 0.5 })); m.rotation.y = -PI / 2; m.position.set(-0.04, (SY0 + SY1) / 2, (SZ0 + SZ1) / 2); m.receiveShadow = true; SHIP.add(m); }
// top deck, bridge, funnel
{ const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; SHIP.add(m); return m; };
  add(new THREE.BoxGeometry(26, 4.5, 190), whiteM, 16, 29.25, 5);
  const wT = canvasTex(1024, 64, (c, w, h) => { c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#25384f'; for (let x = 4; x < w; x += 22) c.fillRect(x, 18, 16, 28); });
  const ws = add(new THREE.PlaneGeometry(190, 4.0), STD('#fff', { map: wT }), 2.96, 29.25, 5); ws.rotation.y = -PI / 2;
  add(new THREE.BoxGeometry(32, 6, 10), whiteM, 16, 30, -94);
  const bT = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#f7f7f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2733'; c.fillRect(0, 22, w, 30); });
  const bs = add(new THREE.PlaneGeometry(10, 6), STD('#fff', { map: bT }), -0.04, 30, -94); bs.rotation.y = -PI / 2;
  const fn = add(new THREE.CylinderGeometry(5, 6, 14, 24), STD('#1f74c9', { roughness: 0.4 }), 16, 38.5, 72); fn.scale.set(1, 1, 1.6);
  const fc = add(new THREE.CylinderGeometry(5.05, 5.05, 2, 24), STD('#16294d'), 16, 45, 72); fc.scale.set(1, 1, 1.6);
  const lT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1f74c9'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(128, 128, 100, 0, PI * 2); c.fill(); c.fillStyle = '#1f74c9'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PT', 128, 136); });
  const lg = add(new THREE.CircleGeometry(4.2, 24), STD('#fff', { map: lT }), 10.95, 38.5, 72); lg.rotation.y = -PI / 2; lg.scale.set(1, 1, 1);
  // masts / radar
  add(new THREE.CylinderGeometry(0.25, 0.25, 9, 8), whiteM, 16, 37.5, -88); add(new THREE.BoxGeometry(5, 0.4, 0.8), STD('#333'), 16, 41, -88);
  // pool + slide hint on the top deck
  add(new THREE.BoxGeometry(10, 0.2, 18), STD('#3fc1e8', { roughness: 0.1 }), 16, 31.6, 20);
  const sl = add(new THREE.TorusGeometry(4, 0.6, 8, 24, PI * 1.5), STD('#ffca28'), 12, 35, 40); sl.rotation.y = 0.4; }
// glass rails + balcony ledges
const ledgeM = STD('#f2f2f0', { roughness: 0.5 }), railM = new THREE.MeshStandardMaterial({ color: '#bfe6f5', transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false });
for (const yd of DECKS) { const l = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, SZ1 - SZ0), ledgeM); l.position.set(-0.6, yd - 0.09, (SZ0 + SZ1) / 2); l.castShadow = true; l.receiveShadow = true; SHIP.add(l);
  const r = new THREE.Mesh(new THREE.PlaneGeometry(SZ1 - SZ0, 1.0), railM); r.rotation.y = -PI / 2; r.position.set(-1.2, yd + 0.5, (SZ0 + SZ1) / 2); r.userData.noAO = true; SHIP.add(r);
  const hr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, SZ1 - SZ0), ledgeM); hr.position.set(-1.2, yd + 1.02, (SZ0 + SZ1) / 2); SHIP.add(hr); }
{ const r = new THREE.Mesh(new THREE.PlaneGeometry(200, 1.1), railM); r.rotation.y = -PI / 2; r.position.set(0.35, 27.55, 5); r.userData.noAO = true; SHIP.add(r); }
// promenade ledge (lifeboat deck)
const PROM_Y = 11.0;
{ const l = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.25, SZ1 - SZ0), ledgeM); l.position.set(-0.7, PROM_Y - 0.12, (SZ0 + SZ1) / 2); l.castShadow = true; l.receiveShadow = true; SHIP.add(l);
  const hr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, SZ1 - SZ0), ledgeM); hr.position.set(-1.38, PROM_Y + 1.05, (SZ0 + SZ1) / 2); SHIP.add(hr);
  for (let z = SZ0; z < SZ1; z += 2) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.05, 0.06), ledgeM); p.position.set(-1.38, PROM_Y + 0.5, z); SHIP.add(p); } }
// lifeboats + davits
const BOAT_X = -2.75, BOAT_Y = 12.6, SLOT_Z = 0;
const numTex = n => canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 118, 0, PI * 2); c.fill(); c.fillStyle = '#16294d'; c.font = '900 190px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 140); });
const LBZ = [-72, -60, -48, -36, -24, -12, 0, 12, 24, 36, 48];
const davitM = STD('#e9e9e9', { roughness: 0.5 });
LBZ.forEach((z, i) => { const n = i + 1;
  for (const dz of [-1.7, 1.7]) { const a = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.3, 0.3), davitM); a.position.set(-1.5, 15.3, z + dz); a.rotation.z = -0.25; a.castShadow = true; SHIP.add(a);
    const v = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4.2, 0.3), davitM); v.position.set(-0.25, 13.3, z + dz); SHIP.add(v); }
  const plate = new THREE.Mesh(new THREE.CircleGeometry(0.75, 24), STD('#fff', { map: numTex(n) })); plate.rotation.y = -PI / 2; plate.position.set(-0.08, 15.55, z); SHIP.add(plate);
  if (z === SLOT_Z) return;
  const g = new THREE.Group(); g.position.set(BOAT_X, BOAT_Y, z); SHIP.add(g);
  const hb = new THREE.Mesh(new THREE.CapsuleGeometry(1.35, 6.2, 6, 16), orangeM); hb.rotation.x = PI / 2; hb.scale.set(1, 1, 0.82); g.add(hb);
  const top = new THREE.Mesh(new THREE.CapsuleGeometry(1.0, 4.4, 6, 16), STD('#f5f5f5')); top.rotation.x = PI / 2; top.position.y = 0.75; top.scale.set(1, 1, 0.6); g.add(top);
  const st = new THREE.Mesh(new THREE.BoxGeometry(2.76, 0.18, 7.6), STD('#fafafa')); st.position.y = -0.25; g.add(st);
  for (let k = -2; k <= 2; k++) { const wdw = new THREE.Mesh(new THREE.CircleGeometry(0.22, 12), STD('#1b2733')); wdw.rotation.y = -PI / 2; wdw.position.set(-1.37, 0.35, k * 1.1); g.add(wdw); }
  const nm = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), STD('#fff', { map: numTex(n) })); nm.rotation.y = -PI / 2; nm.position.set(-1.38, -0.15, 2.6); g.add(nm);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  for (const dz of [-1.7, 1.7]) { const cb = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 5), STD('#333')); cb.position.set(BOAT_X + 0.0, 14.3, z + dz); SHIP.add(cb); } });
// mooring ropes
const ROPES = [];
for (const [zs, zb] of [[-62, -75], [96, 100]]) { const a = V3(-0.1, 3.2, zs), b = V3(QE - 0.7 - HULLX, 0.75, zb);
  const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; const p = a.clone().lerp(b, u); p.y -= 1.3 * Math.sin(PI * u); pts.push(p); }
  const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.09, 6), STD('#d8c9a3', { roughness: 0.9 })); m.castShadow = true; SHIP.add(m); ROPES.push(m); }

// ---------------- gangway ----------------
const GW = new THREE.Group(); SHIP.add(GW); GW.position.set(-0.05, PIV_Y, 0);
{ const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; GW.add(m); return m; };
  add(new THREE.BoxGeometry(GL, 0.2, 2.2), STD('#b9c1c8', { roughness: 0.6 }), -GL / 2, 0, 0);
  const wallT = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#f5f5f3'; c.fillRect(0, 0, w, h); c.fillStyle = '#1f74c9'; c.fillRect(0, 40, w, 10); c.fillStyle = '#9fd0e6'; for (let x = 8; x < w; x += 40) c.fillRect(x, 8, 30, 26); });
  for (const s of [-1, 1]) { const wl = add(new THREE.BoxGeometry(GL, 1.5, 0.08), STD('#fff', { map: wallT }), -GL / 2, 0.85, s * 1.1); }
  add(new THREE.BoxGeometry(GL + 0.1, 0.14, 2.45), STD('#f5f5f3'), -GL / 2, 1.65, 0);
  // tip: striped bumper + two hooks that grip the roof edge
  const strT = canvasTex(128, 16, (c, w, h) => { for (let x = 0; x < w; x += 16) { c.fillStyle = (x / 16) % 2 ? '#111' : '#ffd60a'; c.fillRect(x, 0, 16, h); } });
  add(new THREE.BoxGeometry(0.28, 0.24, 2.4), STD('#fff', { map: strT }), -GL + 0.14, -0.12, 0);
  for (const z of [-0.45, 0.45]) { const hk = add(new THREE.TorusGeometry(0.28, 0.07, 8, 16, PI * 1.25), STD('#ffd60a', { metalness: 0.4 }), -GL + 0.2, -0.3, z); hk.rotation.z = PI * 0.62; } }
const tipLocal = V3(-GL + 0.25, -0.1, 0);
const tipXY = phi => ({ x: -(GL - 0.25) * Math.cos(phi) + 0.1 * Math.sin(phi), y: -(GL - 0.25) * Math.sin(phi) - 0.1 * Math.cos(phi) });
let PHI_REST = 0.6; for (let i = 0; i < 40; i++) { const f = PIV_Y + tipXY(PHI_REST).y - ROOF; PHI_REST += f * 0.1; }
const CAR_X = HULLX - 0.05 + tipXY(PHI_REST).x + 0.45; // car centre: roof contact 0.45 m quay-side of the centre
const PHI_UP = -0.55, PHI_HANG = 58 * PI / 180, PHI_STOW = -1.25;

// ---------------- people ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person({ body = '#1e5aa8', hat = null, stache = false, scale = 1, hair = null, hatCol = '#1f3f6b' }) {
  const g = new THREE.Group(); const arms = [];
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 10), STD(body)); b.position.y = 0.85; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.62; g.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const brows = []; for (const s of [-1, 1]) { const br = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.025, 0.02), STD('#4e342e')); br.position.set(s * 0.1, 0.15, 0.26); hd.add(br); brows.push(br); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  const omouth = new THREE.Mesh(new THREE.CircleGeometry(0.07, 14), STD('#3a0d0d')); omouth.position.set(0, -0.12, 0.275); omouth.visible = false; hd.add(omouth);
  if (stache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 4, 8), STD('#8d8d8d')); m.rotation.z = PI / 2; m.position.set(0, -0.055, 0.27); hd.add(m); }
  if (hair) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, PI * 2, 0, PI / 2), STD(hair)); hm.position.y = 0.03; hm.rotation.x = -0.25; hd.add(hm); }
  if (hat === 'cap') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.3, 0.16, 16), STD(hatCol)); c.position.y = 0.21; hd.add(c);
    const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.305, 0.305, 0.05, 16), STD('#111')); bd.position.y = 0.15; hd.add(bd);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), STD('#111')); br.position.set(0, 0.14, 0.28); hd.add(br);
    const bdg = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#ffd60a', { metalness: 0.5 })); bdg.position.set(0, 0.22, 0.3); hd.add(bdg); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.38, 1.25, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), b.material); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth, omouth, brows }; scene.add(g); return g;
}
const OFF = person({ body: '#fafafa', hat: 'cap', hatCol: '#fafafa', stache: true, scale: 1.35 }); SHIP.add(OFF); OFF.position.set(-0.75, PROM_Y, 4.2); OFF.rotation.y = -PI / 2;
const CREW = [person({ body: '#fafafa', hat: 'cap', hatCol: '#16294d', scale: 1.3 }), person({ body: '#16294d', hat: 'cap', hatCol: '#16294d', hair: '#3e2723', scale: 1.3 })];
CREW[0].position.set(-0.75, PROM_Y, -4.6); CREW[1].position.set(-0.75, PROM_Y, 4.6); CREW.forEach(c => { SHIP.add(c); c.rotation.y = -PI / 2; });
// passengers (instanced, ship-local)
const PAX = []; { const R = rng(42);
  for (const yd of DECKS) for (let z = -76; z < 126; z += 1.7) { if (R() < 0.12) continue; PAX.push({ x: -0.55 + (R() - 0.5) * 0.3, y: yd, z: z + (R() - 0.5) * 0.5, s: 1.15 + R() * 0.2, ph: R() * 6, col: R() }); }
  for (let z = -86; z < 100; z += 1.6) { if (R() < 0.15) continue; PAX.push({ x: 0.9 + R() * 0.3, y: 27, z: z + (R() - 0.5) * 0.5, s: 1.15 + R() * 0.2, ph: R() * 6, col: R() }); } }
const paxCols = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00', '#00acc1', '#f06292', '#ffffff', '#6d4c41'];
const NP = PAX.length;
const paxBody = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.3, 0.7, 3, 8), STD('#ffffff'), NP);
const paxHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.27, 10, 8), skinM, NP);
const armG = new THREE.CylinderGeometry(0.08, 0.07, 0.62, 6); armG.translate(0, -0.31, 0);
const paxArm = new THREE.InstancedMesh(armG, skinM, NP);
[paxBody, paxHead, paxArm].forEach(m => { m.frustumCulled = false; m.castShadow = false; SHIP.add(m); });
{ const c = new THREE.Color(); PAX.forEach((p, i) => { c.set(paxCols[Math.floor(p.col * paxCols.length)]); paxBody.setColorAt(i, c); }); paxBody.instanceColor.needsUpdate = true; }
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _s4 = new THREE.Vector3(), _p4 = new THREE.Vector3(), _e4 = new THREE.Euler();
function updatePax(t, waving) {
  PAX.forEach((p, i) => { const s = p.s;
    _m4.compose(_p4.set(p.x, p.y + 0.85 * s, p.z), _q4.identity(), _s4.set(s, s, s)); paxBody.setMatrixAt(i, _m4);
    _m4.compose(_p4.set(p.x, p.y + 1.62 * s, p.z), _q4.identity(), _s4.set(s, s, s)); paxHead.setMatrixAt(i, _m4);
    const a = waving ? -(2.55 + 0.45 * Math.sin(t * 8 + p.ph)) : -0.15;
    _q4.setFromEuler(_e4.set(a, 0, 0)); _m4.compose(_p4.set(p.x, p.y + 1.25 * s, p.z + 0.38 * s), _q4, _s4.set(s, s, s)); paxArm.setMatrixAt(i, _m4); });
  paxBody.instanceMatrix.needsUpdate = paxHead.instanceMatrix.needsUpdate = paxArm.instanceMatrix.needsUpdate = true;
}

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const BG = hero.userData.bodyG;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const HAZ = [[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].map(p => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffa000', transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.position.set(...p); s.scale.setScalar(0.9); s.visible = false; hero.add(s); return s; });
// lifebelt on the quay-side door
const BELT = new THREE.Group(); hero.add(BELT); BELT.position.set(-1.0, 0.72, 0.1); BELT.rotation.y = PI / 2;
{ const bt = canvasTex(256, 32, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#ffffff' : '#ff3d00'; c.fillRect(x, 0, 32, h); } });
  bt.wrapS = THREE.RepeatWrapping; const m = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 10, 28), STD('#fff', { map: bt })); BELT.add(m); BELT.visible = false; m.castShadow = true; }
// davit cables (wrong)
const CABLES = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 6), STD('#222')); m.geometry.translate(0, -0.5, 0); m.visible = false; scene.add(m); return m; });
// streamers
const SCOLS = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#ec407a', '#ff9800', '#8e24aa', '#00bcd4'];
const STR = []; { const R = rng(77);
  for (let i = 0; i < 26; i++) { const deck = DECKS[i % 2]; const z = -16 + R() * 32; const tgt = i < 16 ? V3((R() - 0.5) * 1.6, 1.0 + R() * 0.7, (R() - 0.5) * 4.2) : V3((R() - 0.5) * 7, 0.05, (R() - 0.5) * 8);
    const m = new THREE.Mesh(new THREE.BufferGeometry(), STD(SCOLS[i % SCOLS.length], { roughness: 0.6, side: THREE.DoubleSide })); m.frustumCulled = false; m.userData.noAO = true; scene.add(m);
    STR.push({ m, from: V3(-0.9, deck + 1.6, z), tgt, t0: 0, seed: R() * 6 }); } }
STR.forEach((s, i) => { s.t0 = lerp(tThrow - 0.2, tStreamers + 0.55, i / STR.length); });
// helices wrapped round the car (car-local)
const WRAP = SCOLS.slice(0, 5).map((col, i) => { const pts = []; const turns = 2.6, ph = i / 5 * PI * 2;
  for (let k = 0; k <= 160; k++) { const u = k / 160; const a = ph + u * turns * PI * 2; pts.push(V3(1.12 * Math.cos(a), 0.86 + 0.9 * Math.sin(a), lerp(-2.35, 2.35, u) + 0.08 * Math.sin(a * 3))); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.045, 6); const m = new THREE.Mesh(g, STD(col, { roughness: 0.6 })); m.userData.noAO = true; hero.add(m); m.visible = false; return m; });
// puffs
const POOL = Array.from({ length: 160 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0, CAMP = null; function puff(p, size, op, col = '#ffffff') { if (CAMP) op *= clamp((p.distanceTo(CAMP) - size * 0.6 - 1.0) / 3.0); if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
const heroZ = mono([[0, 62], [tCruise, 30], [tWhite, 7], [tSwings, 1.2], [tClonk - 0.05, 0], [TOTAL, 0]]);
// ship offset (x away from the quay, z along it)
const SDXw = mono([[REW, 0], [tShipW, 0], [tPulls + 0.3, 1.2], [tDrags + 0.2, 4.5], [tQuay + 0.1, 7.4], [t3w + 0.8, 9.0], [TOTAL, 9.0]]);
const SDZw = mono([[tNext - 0.3, 0], [tRew0, -70]]);
const SDXr = mono([[tRew1, 0], [tSails, 0], [tTwo, 2.5], [tThrow, 5.5], [tWrapped, 9], [tExam, 18], [TOTAL, 26]]);
const SDZr = mono([[tTwo, 0], [tWrapped, -4], [TOTAL, -38]]);
const PHIw = mono([[REW, PHI_REST], [tDrags, PHI_REST], [tQuay - 0.1, PHI_REST + 0.06], [tQuay + 0.45, PHI_HANG + 0.05], [t3w + 0.2, PHI_HANG], [tUp - 0.25, PHI_HANG], [tUp + 0.1, 0], [TOTAL, 0]]);
const PHIr = mono([[tRew1, PHI_REST], [tLifts - 0.05, PHI_REST], [tGently, PHI_REST - 0.12], [tRoof4 + 0.3, PHI_UP], [TOTAL, PHI_UP]]);
function phiAt(t) { if (t < REW + 0.001) { if (t < tSwings - 0.1) return PHI_STOW; return lerp(PHI_STOW, PHI_REST, easeIn(clamp((t - tSwings + 0.1) / (tClonk - tSwings + 0.05)))) + (t > tClonk ? -0.025 * Math.exp(-(t - tClonk) * 5) * Math.sin((t - tClonk) * 30) : 0); }
  return isRight(t) ? PHIr(t) : PHIw(t); }
const sdx = t => t < REW + 0.001 ? 0 : isRight(t) ? SDXr(t) : SDXw(t);
const sdz = t => t < REW + 0.001 ? 0 : isRight(t) ? SDZr(t) : SDZw(t);
// winch (wrong): ship-local car centre from the hanging pose to the slot
const tWin0 = tUp - 0.25, tWin1 = tLifeboat2 + 0.25;

// ---------------- camera ----------------
let CARW = V3(CAR_X, 1, 0), SHIPP = V3(HULLX, 0, 0);
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const CW = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const SL = (p, l, fov = 40) => () => [SHIPP.clone().add(V3(...p)), SHIPP.clone().add(V3(...l)), fov]; // relative to the hull (x = hull side)
const CL = (p, fov = 40, dy = 0) => () => [V3(...p), CARW.clone().add(V3(0, dy, 0)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, CW([-1.0, 3.0, 11], [2.0, 3.0, -30], 46)],
  [tRight - 0.2, CW([-1.2, 3.2, 10], [2.2, 3.5, -30], 46)],
  ...cut(tRight - 0.15, CW([-5.5, 1.0, 13], [5, 9, -40], 56)),
  [tBig - 0.3, CW([-5.5, 1.0, 12], [5, 13, -40], 56)],
  ...cut(tBig - 0.25, CL([-5, 1.6, 22], 50, 1.0)),
  [tVery2 - 0.2, Ac([-5, 1.6, 18], [11, 8, -6], 52)],
  [tWhite + 0.4, Ac([-5, 1.4, 16], [11, 28, -8], 54)],
  ...cut(tThen - 0.1, Ac([-15, 4.5, 11], [5.5, 4.2, -1], 42)),
  [tClonk + 0.3, Ac([-14.5, 4.3, 10.5], [5.5, 3.8, -1], 42)],
  ...cut(tClonk + 0.35, CW([-4.4, 3.4, 5.6], [1.6, 1.6, -0.4], 40)),
  [tHorn - 0.25, CW([-4.2, 3.5, 5.2], [1.6, 1.6, -0.4], 40)],
  ...cut(tHorn - 0.2, Ac([-34, 4, 150], [22, 36, 62], 50)),
  [tWhat - 0.2, Ac([-34, 4.5, 146], [22, 35, 60], 50)],
  ...cut(tWhat - 0.15, CW([-7.5, 2.0, -10.5], [2.5, 2.4, 0], 44)),
  // wrong
  [tFull - 0.1, CW([-7.2, 2.0, -10.0], [2.5, 2.3, 0], 44)],
  ...cut(tBut - 0.1, CW([-3.0, 3.6, -6.0], [0.8, 1.4, 0.3], 40)),
  [tShipW - 0.2, CW([-2.8, 3.7, -5.7], [0.8, 1.4, 0.3], 40)],
  ...cut(tShipW - 0.15, Ac([-3, 8.5, 30], [9, 2.5, -2], 40)),
  [tQuay + 0.5, Ac([-2, 8.0, 29], [11, 1.5, -2], 40)],
  ...cut(t3w - 0.1, Ac([7.6, 4.5, -15], [15, -1.2, 0], 44)),
  [tCrew - 0.25, Ac([7.8, 4.3, -14.5], [15, -1.0, 0], 44)],
  ...cut(tCrew - 0.2, SL([-24, 4.5, -19], [-2.5, 5.2, 0], 46)),
  [tUp - 0.15, SL([-24, 5.0, -18.5], [-2.5, 5.8, 0], 46)],
  ...cut(tUp - 0.1, SL([-38, 8.0, -9], [-2.5, 8.0, 0], 46)),
  [tNext - 0.3, SL([-37, 11.0, -8.5], [-2.5, 12.0, 0], 46)],
  ...cut(tNext - 0.2, Ac([-30, 12, 45], [25, 12, -40], 44)),
  [tRew0, Ac([-30, 13, 43], [25, 12, -60], 44)],
  // right
  ...cut(tRew1, CW([-7.5, 2.0, -10.5], [2.5, 2.4, 0], 44)),
  [tHazards - 0.15, CW([-7.2, 2.0, -10.0], [2.5, 2.3, 0], 44)],
  ...cut(tHazards - 0.1, CW([-3.6, 3.0, 8.5], [1.2, 1.6, -1], 42)),
  [t3 - 0.05, CW([-3.4, 3.0, 8.0], [1.2, 1.6, -1], 42)],
  ...cut(t3, Ac([-8, 3.0, -9], [HULLX - 0.75, PROM_Y + 1.9, 4.2], 16)),
  [tOops + 0.6, Ac([-8, 3.0, -9], [HULLX - 0.75, PROM_Y + 1.9, 4.2], 14)],
  ...cut(t4, Ac([-15, 4.5, 11], [5.5, 4.2, -1], 42)),
  [tRoof4 + 0.4, Ac([-14.5, 4.6, 10.5], [5.5, 5.0, -1], 42)],
  ...cut(t5 - 0.05, CW([-10, 6, 26], [8, 8, -10], 46)),
  [tTwo - 0.25, CW([-10, 6.5, 25], [9, 9, -10], 46)],
  ...cut(tTwo - 0.2, SL([-26, 17, -24], [0, 19.5, -2], 28)),
  [tThrow - 0.25, SL([-26, 17, -23], [0, 19.5, -1], 28)],
  ...cut(tThrow - 0.2, CW([-7.5, 4.5, 10.5], [5, 5, -4], 50)),
  [tWrapped - 0.2, CW([-7.0, 4.2, 10.0], [4, 4, -4], 50)],
  ...cut(tWrapped - 0.15, CW([-4.4, 2.6, -5.2], [0, 0.9, 0], 40)),
  [tBon - 0.3, CW([-4.8, 2.4, -4.0], [0, 0.9, 0], 40)],
  ...cut(tBon - 0.25, CW([-2.5, 4.4, 11], [2.5, 2.6, -30], 48)),
  [tExam - 0.2, CW([-2.5, 4.6, 11.5], [2.5, 2.6, -30], 48)],
  ...cut(tExam - 0.15, CW([-4.2, 2.8, -6.6], [0, 1.1, 0], 42)),
  [TOTAL, CW([-5.6, 3.2, -6.0], [0, 1.1, 0], 42)],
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
const curveB = (a, c, b, u) => V3((1 - u) * (1 - u) * a.x + 2 * u * (1 - u) * c.x + u * u * b.x, (1 - u) * (1 - u) * a.y + 2 * u * (1 - u) * c.y + u * u * b.y, (1 - u) * (1 - u) * a.z + 2 * u * (1 - u) * c.z + u * u * b.z);
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- ship ----
  const dx = sdx(t), dz = sdz(t);
  SHIP.position.set(HULLX + dx, 0.06 * Math.sin(t * 0.7), dz); SHIP.rotation.set(0, 0, 0.002 * Math.sin(t * 0.5));
  SHIP.updateMatrixWorld(true); SHIPP = V3(HULLX + dx, 0, dz);
  ROPES.forEach(r => r.visible = t < tHorn + 0.3);
  const phi = phiAt(t); GW.rotation.z = phi; GW.position.x = -0.05 + (!right && t > REW ? (GL + 0.3) * ramp(t, tUp + 0.1, tUp + 0.6) : 0); GW.updateMatrixWorld(true);
  const tip = GW.localToWorld(tipLocal.clone());
  waterT.offset.set(t * 0.004, t * 0.006);
  // ---- hero ----
  let mode = 'drive';
  if (t < REW + 0.001) { placeCar(hero, { x: CAR_X, z: heroZ(t), h: 0, y: 0 }); }
  else if (right) { placeCar(hero, { x: CAR_X, z: 0, h: 0, y: 0 }); }
  else {
    const cx = tip.x + 0.45;
    if (t < tUp - 0.25 && cx < QE + 0.3 && t < tQuay) { // pulled sideways on the quay
      const jig = t > tFull && t < tDrags ? 0.05 * Math.sin(t * 40) : 0;
      hero.position.set(cx, 0, (t > tFull && t < tHooked ? -0.25 * Math.sin(PI * clamp((t - tFull) / (tHooked - tFull))) : 0) + jig);
      hero.rotation.set(0, 0, t > tPulls ? -0.05 : 0, 'YXZ'); hero.userData.prev = null; mode = 'drag';
    } else { // hanging from the gangway tip (ship frame), then winched up
      const td = tQuay + 0.2; const sw = (t > td ? 0.35 * Math.exp(-(t - td) * 0.5) * Math.sin((t - td) * 2.6) : 0) - 0.12 * ramp(t, tQuay - 0.3, tQuay + 0.3);
      const hang = tip.clone().add(V3(0.45 * Math.cos(sw) + 1.645 * Math.sin(sw), -1.645 * Math.cos(sw) + 0.45 * Math.sin(sw), 0));
      // ensure it never pokes into the quay while it slides off
      let pos = hang, rz = sw;
      if (t > tWin0) { const u = ease(clamp((t - tWin0) / (tWin1 - tWin0))); const slot = SHIP.localToWorld(V3(BOAT_X, BOAT_Y - 1.0, SLOT_Z));
        const h0L = SHIP.worldToLocal(hang.clone()); const hW = SHIP.localToWorld(h0L);
        pos = hW.lerp(slot, u); pos.x += -0.8 * Math.sin(PI * u); rz = lerp(sw, 0.02 * Math.sin(t * 2), u);
        if (t > tWin1) { pos = slot.clone(); pos.y += 0.04 * Math.sin((t - tWin1) * 3) * Math.exp(-(t - tWin1)); rz = 0.03 * Math.sin((t - tWin1) * 4) * Math.exp(-(t - tWin1) * 0.8); } }
      hero.position.copy(pos); hero.rotation.set(0, 0, rz, 'YXZ'); hero.userData.prev = null; mode = 'hang';
      BG.rotation.set(0, 0, 0); }
    if (t > tFull - 0.05 && t < tQuay + 1.2) hero.userData.wheels.forEach(w => w.rotation.x = -(t - tFull) * 28);
  }
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  // cables (wrong winch)
  const cab = !right && t > tLifeboat - 0.4 && t > REW;
  CABLES.forEach((c, i) => { c.visible = cab; if (!cab) return; const top = SHIP.localToWorld(V3(-2.9, 15.6, SLOT_Z + (i ? 1.6 : -1.6)));
    const end = hero.localToWorld(V3(0, ROOF, i ? 1.3 : -1.3)); const grow = ease(clamp((t - tLifeboat + 0.4) / 0.9)); const e = top.clone().lerp(end, grow);
    const d = e.clone().sub(top); c.position.copy(top); c.quaternion.setFromUnitVectors(V3(0, -1, 0), d.clone().normalize()); c.scale.set(1, Math.max(0.01, d.length()), 1); });
  BELT.visible = !right && t > tSeven - 0.15 && t > REW; BELT.scale.setScalar(Math.max(0.01, back((t - tSeven + 0.15) / 0.35)));
  // hazards
  const hz = right && t > tHazards - 0.05; blink(hero, t, hz, hz); const on = Math.floor(t * 2.6) % 2 === 0;
  HAZ.forEach(s => { s.visible = hz && on; });
  // wrap streamers round the car
  WRAP.forEach((m, i) => { const vis = right && t > tWrapped - 0.1; m.visible = vis; if (!vis) return; const u = clamp((t - tWrapped + 0.1 - i * 0.07) / 0.7); m.geometry.setDrawRange(0, Math.floor(u * m.geometry.index.count / 6) * 6); });
  // flying streamers (right5): bezier from the deck to the target, wiggly ribbon; snap when the car is wrapped
  STR.forEach((s, i) => { const vis = right && t > s.t0 && t < tWrapped + 0.05; s.m.visible = vis; if (!vis) return;
    const A = SHIP.localToWorld(s.from.clone()); const B = hero.localToWorld(s.tgt.clone()); const C = A.clone().lerp(B, 0.45); C.y += 7;
    const u = clamp((t - s.t0) / 0.85); const n = 36; const pos = [];
    for (let k = 0; k <= n; k++) { const v = (k / n) * u; const P = curveB(A, C, B, v); const w = 0.25 * Math.sin(v * 40 + s.seed) * (0.3 + v); P.y += w; P.z += 0.25 * Math.cos(v * 40 + s.seed) * (0.3 + v); pos.push(P); }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pos), 60, 0.07, 4); s.m.geometry.dispose(); s.m.geometry = g; });
  // ---- people ----
  OFF.visible = right; CREW.forEach(c => c.visible = !right && t > REW);
  { const A = OFF.userData.arms, hd = OFF.userData; const oops = t > tOops - 0.15 && t < t4 + 0.2;
    hd.hd.rotation.x = 0.45; // looking down at the car
    A[0].rotation.set(0, 0, oops ? -2.4 : -0.15); A[1].rotation.set(0, 0, oops ? 2.4 : 0.15);
    if (t > tLifts - 0.2 && t < tRoof4 + 0.6) { const k = Math.sin((t - tLifts) * 2.2); A[0].rotation.set(-1.2 - 0.3 * k, 0, -0.2); A[1].rotation.set(-1.2 - 0.3 * k, 0, 0.2); }
    if (t > tSails) { A[1].rotation.set(0, 0, 2.6 + 0.4 * Math.sin(t * 8)); A[0].rotation.set(0, 0, -0.15); }
    hd.mouth.visible = !oops; hd.omouth.visible = oops; hd.brows.forEach((b, i) => { b.position.y = oops ? 0.2 : 0.15; }); }
  CREW.forEach((c, j) => { const A = c.userData.arms; c.userData.hd.rotation.x = 0.55; const point = t > tCrew - 0.2 && t < tUp; const wave = t > tSeven;
    A[j ? 0 : 1].rotation.set(point ? -1.0 : 0, 0, point ? (j ? -0.4 : 0.4) : (j ? -0.15 : 0.15)); A[j ? 1 : 0].rotation.set(0, 0, j ? 0.15 : -0.15);
    if (wave) A[j ? 0 : 1].rotation.set(0, 0, (j ? -1 : 1) * (2.6 + 0.4 * Math.sin(t * 8 + j))); c.userData.omouth.visible = point; c.userData.mouth.visible = !point; });
  updatePax(t, right && t > tSails);
  // ---- puffs ----
  CAMP = cam(t).p;
  // tyre smoke while pulling
  if (!right && t > tFull && t < tQuay + 0.3 && t > REW) for (let n = 0; n < 24; n++) { const ph = (t * 1.8 + n / 24) % 1; const side = n % 2 ? 1 : -1; const P = hero.localToWorld(V3(side * 0.85, 0.2, 1.4)); P.y = 0.3 + ph * 1.8; P.z += ph * 2.5; P.x += (hash(n) - 0.5) * 1.5 * ph;
    puff(P, 0.8 + ph * 2.2, 0.75 * (1 - ph), '#e6e6e6'); }
  // horn steam at the funnel
  for (const th of right ? [tSails] : (t < REW + 0.001 ? [tHorn] : [tPulls, tCarib])) { const d = t - th; if (d > 0 && d < 2.4) for (let k = 0; k < 14; k++) { const ph = clamp(d * 0.7 - k * 0.03); if (ph <= 0) continue;
    const P = SHIP.localToWorld(V3(16 + (hash(k) - 0.5) * 4, 47 + ph * 10 + k * 0.5, 72 + ph * 6 + (hash(k + 4) - 0.5) * 6)); puff(P, 5 + ph * 9, 0.9 * (1 - ph), '#ffffff'); } }
  // splash when the car swings off the quay (spray from the hull / dust)
  { const d = t - (tQuay + 0.1); if (!right && t > REW && d > 0 && d < 1.2) for (let k = 0; k < 12; k++) { const ph = clamp(d * 1.2 - hash(k + 30) * 0.1); puff(V3(QE + 0.5 + hash(k) * 2, ph * 2, (hash(k + 2) - 0.5) * 4), 1.2 + ph * 2, 0.7 * (1 - ph), '#f0e9dc'); } }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t < REW && Math.abs(t - tClonk - 0.1) < 0.2) ? 0.07 : (!right && Math.abs(t - tQuay - 0.1) < 0.25) ? 0.06 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 1.4, 0))), heroC: project(CARW.clone()), off: project(OFF.localToWorld(V3(0, 2.3, 0))), crew: project(CREW[0].localToWorld(V3(0, 2.3, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 560, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('ALONG THE HARBOUR', '#0288d1', tHarbour - 0.3, tRight - 0.15, 52); P_('A CRUISE SHIP', '#0288d1', tRight - 0.1, tBig - 0.2, 54); P_('VERY BIG', '#0288d1', tBig - 0.15, tVery2 - 0.1, 58); P_('VERY WHITE', '#0288d1', tVery2 - 0.05, S('hook1').end + 0.3, 58); }
  if (!right) {
    P_('GANGWAY: ON YOUR ROOF', RED, tClonk - 0.05, tHorn - 0.2, 50, iconWarn);
    if (t < REW) floatText('CLONK!', W / 2 + 120, 760, t, tClonk - 0.03, tClonk + 0.7, 130, YEL, 0.1);
    P_('THE SHIP IS LEAVING', RED, tHorn - 0.1, S('hook2').end + 0.4, 54, iconWarn);
    P_('FULL THROTTLE! PULL FREE!', RED, tFull - 0.1, tBut - 0.15, 48);
    P_('HOOKED ON YOUR ROOF', RED, tHooked - 0.15, tShipW - 0.15, 52, iconWarn);
    P_('THE SHIP PULLS HARDER', RED, tShipW - 0.1, tDrags - 0.1, 50);
    P_('RIGHT OFF THE QUAY', RED, tDrags - 0.05, t3w - 0.1, 52, iconWarn);
    P_('DANGLING OFF THE SHIP', RED, tDangling - 0.15, tCrew - 0.15, 50);
    bubble('A LIFEBOAT!', screen.crew, tLifeboat - 0.5, tUp - 0.1, 50);
    P_('THE CREW: "A LIFEBOAT!"', RED, tCrew - 0.1, tUp - 0.15, 46);
    P_('UP YOU GO', RED, tUp - 0.1, tLifeboat2 - 0.1, 58);
    P_('LIFEBOAT No. 7', '#ff6d00', tLifeboat2 - 0.05, tNext - 0.15, 60);
    P_('NEXT STOP: THE CARIBBEAN', RED, tNext - 0.1, tRew0 - 0.05, 48, iconWarn);
    if (t > tNext) ring(CARW.clone(), 70, t, tNext + 0.1, tRew0 - 0.1);
  } else {
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHand - 0.15, 58, iconCheck);
    P_('HANDBRAKE', GREEN, tHand - 0.1, tHazards - 0.15, 58, iconCheck);
    P_('HAZARDS ON', GREEN, tHazards - 0.1, t3 - 0.1, 58, iconCheck);
    P_('THE OFFICER SEES THE BLINKING', GREEN, tOfficer - 0.2, tOops - 0.1, 40, iconCheck);
    bubble('OOPS!', screen.off, tOops - 0.15, t4 - 0.05, 64);
    P_('GANGWAY UP, VERY GENTLY', GREEN, tLifts - 0.1, t5 - 0.1, 46, iconCheck);
    P_('THE SHIP SAILS OUT', GREEN, tSails - 0.15, tTwo - 0.15, 54, iconCheck);
    P_('2000 PASSENGERS WAVE', GREEN, tTwo - 0.1, tThrow - 0.15, 50, iconHeart);
    P_('STREAMERS!', GREEN, tThrow - 0.1, t6 - 0.1, 60, iconHeart);
    P_('WRAPPED IN STREAMERS', GREEN, tWrapped - 0.1, tBon - 0.15, 50, iconHeart);
    P_('BON VOYAGE!', GREEN, tBon - 0.1, tExam - 0.2, 60, iconHeart);
  }
}
window.dbg = { hero, SHIP, GW, PHI_REST, CAR_X };
console.warn('PHI_REST', PHI_REST.toFixed(3), 'CAR_X', CAR_X.toFixed(2), 'PAX', NP);
start(update, hud);
