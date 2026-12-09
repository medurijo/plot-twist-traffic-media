// Episode 100 (Q100): leaving the car park. Ticket in, beep, the barrier is about to go up - but it doesn't go up,
// it goes round. Like a windmill (the post telescopes up, the arm extends). Faster and faster.
// wrong: time it, wait for the gap, full throttle -> the arm tip scoops your bumper, clonk, you go round and round,
//        it lets go: you fly over the whole town in a loop and land right back at the car park ENTRANCE. Ticket, please.
// right: stop, handbrake, don't touch the arm -> the attendant in the little booth is on an exercise bike, pedalling
//        like mad, and the bike powers the barrier -> knock knock, he stops, the arm slows, stops, lifts (with a bow)
//        -> he's sweaty, gives your car a sweatband -> off you go, sweatband on your aerial
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, blink, hemi,
  project, YEL, GREEN, RED, pill, iconCheck, iconWarn, iconHeart, floatText, start, rr, aoPass,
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
const tLeaving = WT('hook1', 'Leaving'), tTicket = WT('hook1', 'Ticket'), tIn = WT('hook1', 'in'), tBeep = WT('hook1', 'Beep'), tThe1 = WT('hook1', 'The', 1), tAbout = WT('hook1', 'about'), tUp1 = WT('hook1', 'up');
const tBut = WT('hook2', 'But'), tGoes = WT('hook2', 'goes'), tRound = WT('hook2', 'round'), tLike = WT('hook2', 'Like'), tWindmill = WT('hook2', 'windmill'), tFaster = WT('hook2', 'Faster'), tFaster2 = WT('hook2', 'faster', 1), tWhat = WT('hook2', 'What');
const tTime = WT('wrong1', 'time'), tWait = WT('wrong1', 'Wait'), tGap = WT('wrong1', 'gap'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tArm2 = WT('wrong2', 'arm'), tCatches = WT('wrong2', 'catches'), tBumper = WT('wrong2', 'bumper'), tClonk = WT('wrong2', 'Clonk'), tNow = WT('wrong2', 'Now'), tRound2 = WT('wrong2', 'Round', 1), tRoundL = WT('wrong2', 'round', 3);
const t3 = S('wrong3').start, tLets = WT('wrong3', 'lets'), tFly = WT('wrong3', 'fly'), tTown = WT('wrong3', 'town'), tAnd3 = WT('wrong3', 'And'), tLand = WT('wrong3', 'land'), tRight3 = WT('wrong3', 'right'), tEntrance = WT('wrong3', 'entrance'), tTicket3 = WT('wrong3', 'Ticket'), tPlease = WT('wrong3', 'please');
const tExamF = WT('wrong4', 'Exam');
const tStop = WT('right2', 'Stop'), tHand = WT('right2', 'Handbrake'), tDont = WT('right2', "Don't"), tTouchW = WT('right2', 'touch');
const tLook = WT('right3', 'Look'), tBooth = WT('right3', 'booth'), tAttendant = WT('right3', 'attendant'), tExercise = WT('right3', 'exercise'), tPedalling = WT('right3', 'Pedalling'), tMad = WT('right3', 'mad'), tAndB = WT('right3', 'And'), tPowers = WT('right3', 'powers'), tBarrier = WT('right3', 'barrier');
const tKnock = WT('right4', 'Knock'), tKnock2 = WT('right4', 'knock', 1), tHe = WT('right4', 'He'), tStops = WT('right4', 'stops'), tArm4 = WT('right4', 'arm'), tSlows = WT('right4', 'slows'), tStops2 = WT('right4', 'Stops', 1), tLifts = WT('right4', 'lifts'), tVery = WT('right4', 'Very'), tPolitely = WT('right4', 'politely');
const t5 = S('right5').start, tSweaty = WT('right5', 'sweaty'), tSo = WT('right5', 'So'), tGives = WT('right5', 'gives'), tSweatband = WT('right5', 'sweatband');
const t6 = S('right6').start, tOff = WT('right6', 'off'), tSweat6 = WT('right6', 'sweatband'), tAerial = WT('right6', 'aerial');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world ----------------
const BG = new THREE.Color('#f4b98e');
scene.background = BG.clone(); scene.fog = new THREE.Fog(new THREE.Color('#f2cbab'), 160, 700);
hemi.color.set('#ffeedd'); hemi.groundColor.set('#8e7d68');
plane(-1500, 1500, -1500, 1500, L('#8fb85e'), -0.03, 40);
const roadM = L('#ffffff', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#55585e'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 7000; i++) { const v = 70 + R() * 36 | 0; c.fillStyle = `rgb(${v},${v},${v + 6})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); } }, true) });
const paveM = L('#ffffff', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#cfc6b6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,110,95,0.35)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true) });
const mk = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
// forecourt in front of the car park + main road into town (-z) + cross streets
plane(-30, 40, -6, 16, paveM, -0.01, 30);
plane(-1.6, 9.2, -500, 16, roadM, 0.02, 8);
for (const zc of [-40, -95, -150]) plane(-400, 400, zc - 4.5, zc + 4.5, roadM, 0.015, 8);
for (const xc of [-60, 70]) plane(xc - 4.5, xc + 4.5, -400, -6, roadM, 0.015, 8);
plane(3.75, 3.85, -500, -6, L('#ffd200', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), 0.04, 4);
for (let z = -12; z > -500; z -= 6) { plane(0.95, 1.05, z - 3, z, mk, 0.04, 2); plane(6.55, 6.65, z - 3, z, mk, 0.04, 2); }
plane(-1.4, 2.0, 1.6, 1.85, mk, 0.04, 4);       // exit stop line (driver waits here)
// islands
const kerbM = STD('#d9d4ca', { roughness: 0.9 });
function island(x0, x1, z0, z1) { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, 0.15, z1 - z0), kerbM); b.position.set((x0 + x1) / 2, 0.075, (z0 + z1) / 2); b.receiveShadow = b.castShadow = true; scene.add(b); }
island(-5.8, -1.6, -2.5, 13.5); island(2.0, 5.6, -2.5, 13.5); island(9.2, 10.8, -2.5, 13.5);
// arrows on the lanes
{ const aT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2 + 70, 150); c.lineTo(w / 2 + 28, 150); c.lineTo(w / 2 + 28, 300); c.lineTo(w / 2 - 28, 300); c.lineTo(w / 2 - 28, 150); c.lineTo(w / 2 - 70, 150); c.closePath(); c.fill(); c.font = '900 70px Inter'; c.fillText(c.canvas.__t || '', w / 2, 400); });
  const mkTxt = (txt) => canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 6); });
  for (const [x, z, r, txt] of [[0.2, 9.5, 0, 'EXIT'], [7.4, -2.0, PI, 'IN']]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.8), new THREE.MeshLambertMaterial({ map: aT, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.set(-PI / 2, 0, r); m.position.set(x, 0.045, z); scene.add(m);
    const tx = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.75), new THREE.MeshLambertMaterial({ map: mkTxt(txt), transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); tx.rotation.set(-PI / 2, 0, r); tx.position.set(x, 0.045, z + (r ? -2.2 : 2.2)); scene.add(tx); } }

// ---------------- the multi-storey car park ----------------
const CP = { x0: -16, x1: 20, z0: 14, z1: 46, fh: 3.1, n: 5 };
{ const conc = STD('#c9c4bb', { roughness: 0.92 }), concD = STD('#a9a39a', { roughness: 0.95 }), stripe = STD('#2f6fd6', { roughness: 0.6 });
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const W_ = CP.x1 - CP.x0, D_ = CP.z1 - CP.z0;
  // dark interior box (so the open decks don't show the sky through)
  const inner = new THREE.Mesh(new THREE.BoxGeometry(W_ - 1, CP.fh * CP.n, D_ - 1), STD('#3b3d42', { side: THREE.BackSide, roughness: 1 })); inner.position.set((CP.x0 + CP.x1) / 2, CP.fh * CP.n / 2, (CP.z0 + CP.z1) / 2); inner.userData.noAO = true; scene.add(inner);
  for (let f = 1; f <= CP.n; f++) { const y = f * CP.fh; bx(CP.x0, CP.x1, y - 0.35, y, CP.z0, CP.z1, conc);
    // parapets with a blue stripe on the front + sides
    bx(CP.x0, CP.x1, y, y + 1.0, CP.z0 - 0.1, CP.z0 + 0.25, conc); bx(CP.x0, CP.x1, y + 0.55, y + 0.75, CP.z0 - 0.14, CP.z0 - 0.08, stripe);
    for (const x of [CP.x0, CP.x1]) bx(x - 0.15, x + 0.15, y, y + 1.0, CP.z0, CP.z1, conc); }
  for (let f = 0; f < CP.n; f++) bx(CP.x0, CP.x1, f * CP.fh + 1.0, f * CP.fh + 1.0 + 0.01, CP.z0 + 0.3, CP.z0 + 0.31, concD);
  // columns on the front face
  for (let x = CP.x0; x <= CP.x1 + 0.01; x += 6) { if (x > -2.5 && x < 10.5) continue; bx(x - 0.3, x + 0.3, 0, CP.fh * CP.n, CP.z0, CP.z0 + 0.6, conc); }
  for (const x of [-2.4, 3.8, 10.4]) bx(x - 0.3, x + 0.3, 0, CP.fh * CP.n, CP.z0, CP.z0 + 0.6, conc);
  // ground floor front wall except the two lane openings
  bx(CP.x0, -2.1, 0, 1.0, CP.z0 - 0.1, CP.z0 + 0.25, conc); bx(10.7, CP.x1, 0, 1.0, CP.z0 - 0.1, CP.z0 + 0.25, conc);
  // roof stair tower + big P sign
  bx(CP.x0 + 1, CP.x0 + 7, CP.fh * CP.n, CP.fh * CP.n + 4, CP.z0 + 1, CP.z0 + 6, STD('#d8d2c8'));
  const pT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1e5fd0'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 36); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 12; c.beginPath(); c.roundRect(22, 22, w - 44, h - 44, 26); c.stroke(); c.fillStyle = '#fff'; c.font = '900 190px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, h / 2 + 10); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), STD('#fff', { map: pT, emissive: '#ffffff', emissiveMap: pT, emissiveIntensity: 0.25 })); ps.position.set(CP.x0 + 4, CP.fh * CP.n + 2.2, CP.z0 + 0.98); ps.rotation.y = PI; ps.rotation.y = 0; ps.position.z = CP.z0 + 0.98 - 0.0; scene.add(ps);
  ps.position.z = CP.z0 + 0.95; ps.rotation.y = PI; ps.position.z = CP.z0 + 0.96;
  // signs over the openings (face -z)
  const sign = (txt, x, col) => { const t = canvasTex(512, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 86px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(txt, w / 2, h / 2 + 4, w - 30); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.85), STD('#fff', { map: t, emissive: '#fff', emissiveMap: t, emissiveIntensity: 0.3 })); m.rotation.y = PI; m.position.set(x, 2.55, CP.z0 - 0.12); scene.add(m); };
  sign('EXIT', 0.2, '#2e7d32'); sign('ENTRANCE', 7.4, '#1e5fd0');
  const nameT = canvasTex(1024, 160, (c, w, h) => { c.fillStyle = '#1e5fd0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 104px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TOWN CENTRE CAR PARK', w / 2, h / 2 + 6, w - 40); });
  const nm = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.2), STD('#fff', { map: nameT })); nm.rotation.y = PI; nm.position.set(4, CP.fh * 2 + 0.5, CP.z0 - 0.16); scene.add(nm);
  // a few parked cars on the decks (only their tops show over the parapets)
  const cols = ['#e53935', '#fdd835', '#43a047', '#ffffff', '#8e24aa', '#fb8c00'];
  for (let k = 0; k < 10; k++) { const c = makeCar(cols[k % cols.length]); const f = 1 + (k % 4), x = CP.x0 + 3 + ((k * 7.3) % (W_ - 6)); c.position.set(x, f * CP.fh, CP.z0 + 3.2); c.rotation.y = PI; c.traverse(o => o.isMesh && (o.castShadow = false)); }
  // lamps in the ground floor
  for (const x of [0.2, 7.4]) { const p = new THREE.PointLight('#fff4d8', 10, 14, 1.4); p.position.set(x, 2.7, 17); scene.add(p); } }

// ---------------- town (houses with window textures) ----------------
const wallCols = ['#f4c6a5', '#f7e1a0', '#bfe0f2', '#f2b8c6', '#cfe8c0', '#e6d0f2', '#ffd59e', '#c8e6e0'], roofCols = ['#a6452f', '#7a3b2a', '#5a4a44', '#b5562e'];
const winTex = wallCols.map((col, i) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) { c.fillStyle = '#ffffff'; c.fillRect(22 + x * 80, 28 + y * 80, 52, 58); c.fillStyle = hash(i * 31 + x + y * 7) > 0.7 ? '#ffd890' : '#3b5a78'; c.fillRect(27 + x * 80, 33 + y * 80, 42, 48); } }));
const roofMats = roofCols.map(c => STD(c, { roughness: 0.8 })), wallMats = winTex.map(t => STD('#fff', { map: t, roughness: 0.9 }));
const roofGeo = (() => { const shp = new THREE.Shape(); shp.moveTo(-0.53, 0); shp.lineTo(0, 0.45); shp.lineTo(0.53, 0); shp.lineTo(-0.53, 0); const g = new THREE.ExtrudeGeometry(shp, { depth: 1.05, bevelEnabled: false }); g.translate(0, 0, -0.525); return g; })();
const boxGeo = new THREE.BoxGeometry(1, 1, 1);
function house(x, z, ry, w, d, hgt, i) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wl = new THREE.Mesh(boxGeo, wallMats[i % wallMats.length]); wl.scale.set(w, hgt, d); wl.position.y = hgt / 2; g.add(wl);
  const rf = new THREE.Mesh(roofGeo, roofMats[i % roofMats.length]); rf.scale.set(w, w, d); rf.position.y = hgt; g.add(rf);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
{ let i = 0; const R = rng(11);
  const blocksX = [[-56, -14], [12.5, 66], [74.5, 130], [-130, -64.5]];
  const blocksZ = [[-36, -10], [-91, -44.5], [-146, -99.5], [-220, -154.5]];
  for (const [x0, x1] of blocksX) for (const [z0, z1] of blocksZ) {
    // houses along the block edges facing the streets
    for (let x = x0 + 1; x < x1 - 6; ) { const w = 7 + R() * 3, hg = 6 + Math.floor(R() * 3) * 3; if (z1 > -12 && x > -8 && x < 30) { x += w + 0.6; continue; } house(x + w / 2, z1 - 5, PI, w, 8, hg, i++); house(x + w / 2, z0 + 5, 0, w, 8, hg, i++); x += w + 0.6; } }
  // a church tower and a few trees for the skyline
  const tw = new THREE.Mesh(new THREE.BoxGeometry(6, 26, 6), STD('#e8dcc4')); tw.position.set(40, 13, -70); tw.castShadow = true; scene.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(4.6, 12, 4), STD('#4f6b5a')); sp.position.set(40, 32, -70); sp.rotation.y = PI / 4; sp.castShadow = true; scene.add(sp);
  const trunkM = STD('#6d4c41'), leafM = STD('#4f9a3a', { roughness: 0.9 }), leafM2 = STD('#6cb33f', { roughness: 0.9 });
  for (let k = 0; k < 22; k++) { const side = k % 2 ? 1 : -1; const z = -14 - Math.floor(k / 2) * 11; const x = side > 0 ? 11.2 : -4.0; if (z > -14 || (side < 0 && z > -50)) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.4, 8), trunkM); tr.position.y = 1.2; g.add(tr);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(1.7 + hash(k + 7) * 0.5, 12, 9), k % 3 ? leafM : leafM2); cr.position.y = 3.5; cr.scale.y = 1.15; g.add(cr); g.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true)); } }

// ---------------- exit ticket machine + entrance dispenser ----------------
const HX = 0.2, HZ0 = 4.6;                      // hero waiting position (exit lane, car drives -z)
const EX = 7.4, EZ = 2.2;                        // entrance stop (car drives +z, h = PI)
function makeMachine(x, z, ry, screenTxt, col) {
  const g = new THREE.Group(); g.position.set(x, 0.15, z); g.rotation.y = ry; scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.45, 0.45), STD(col, { roughness: 0.45, metalness: 0.2 })); b.position.y = 0.72; g.add(b);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.5), STD('#eceff1')); hd.position.y = 1.5; g.add(hd);
  // face points local +z
  const sT = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#0b1e33'; c.fillRect(0, 0, w, h); c.fillStyle = '#4fc3f7'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; screenTxt.forEach((s, k) => c.fillText(s, w / 2, 52 + k * 56, w - 20)); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.22), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false })); sc.position.set(0, 1.2, 0.228); g.add(sc);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.02), STD('#111')); slot.position.set(0, 0.98, 0.23); g.add(slot);
  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 16), new THREE.MeshStandardMaterial({ color: '#ff5252', emissive: '#ff1744', emissiveIntensity: 0.5 })); btn.rotation.x = PI / 2; btn.position.set(0.13, 0.86, 0.235); g.add(btn);
  g.traverse(o => o.isMesh && (o.castShadow = true)); g.userData.screen = sc; return g;
}
const MACH = makeMachine(-1.95, HZ0 - 0.6, PI / 2, ['THANK YOU', 'GOOD BYE!'], '#1e5fd0');
const DISP = makeMachine(9.6, EZ + 0.55, -PI / 2, ['TICKET,', 'PLEASE!'], '#1e5fd0');
const SLOT_EXIT = V3(-1.95 + 0.25, 0.15 + 0.98, HZ0 - 0.6);
// ticket card objects
const cardM = STD('#fffdf2', { roughness: 0.6 });
const CARD = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.09), cardM); scene.add(CARD);
const CARD2 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.006, 0.09), cardM); scene.add(CARD2);
// normal entrance barrier (static, closed)
{ const g = new THREE.Group(); g.position.set(10.2, 0.15, 4.3); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.95, 0.45), STD('#ffc400', { roughness: 0.5 })); b.position.y = 0.47; g.add(b);
  const stT = canvasTex(512, 16, (c, w, h) => { for (let k = 0; k < 8; k++) { c.fillStyle = k % 2 ? '#ffffff' : '#e53935'; c.fillRect(k * 64, 0, 64, h); } });
  const a = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.1, 0.1), STD('#fff', { map: stT })); a.position.set(-2.1 - 0.2, 0.85, 0); g.add(a);
  g.traverse(o => o.isMesh && (o.castShadow = true)); }

// ---------------- the windmill barrier ----------------
const PX = 2.6, PZ = -1.05, AZ = -0.45;        // post position, arm plane z
const H0 = 1.05, HH = 7.0;                       // hub height closed / windmill
const L0 = 4.0;                                  // arm length closed
const CATCH_P = V3(HX, 0.78, AZ);                // tip position when it scoops your bumper
const LC = Math.hypot(CATCH_P.x - PX, CATCH_P.y - HH);   // extended arm length (tip reaches the bumper)
const TH_C = Math.atan2(CATCH_P.y - HH, CATCH_P.x - PX); // arm angle at the catch
const L_RET = LC - 1.3;                          // retracted after the clonk (car clears the ground)
const stripeT = canvasTex(1024, 32, (c, w, h) => { for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? '#ffffff' : '#e53935'; c.fillRect(k * 64, 0, 64, h); } });
const POST = new THREE.Group(); POST.position.set(PX, 0.15, PZ); scene.add(POST);
const yelM = STD('#ffc400', { roughness: 0.45, metalness: 0.1 }), darkM = STD('#37474f', { roughness: 0.5, metalness: 0.4 });
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.75, 0.6), yelM); b.position.y = 0.375; POST.add(b);
  const lab = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ffc400'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BARRIER', w / 2, 46); c.font = '700 30px Inter'; c.fillText('MODEL B-100', w / 2, 92); });
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.28), STD('#fff', { map: lab })); lb.position.set(0, 0.45, -0.305); lb.rotation.y = PI; POST.add(lb);
  POST.traverse(o => o.isMesh && (o.castShadow = true)); }
const COL = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1, 16), STD('#cfd8dc', { metalness: 0.85, roughness: 0.25 })); COL.castShadow = true; scene.add(COL);
const COL2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1, 16), STD('#eceff1', { metalness: 0.85, roughness: 0.2 })); COL2.castShadow = true; scene.add(COL2);
const HEADB = new THREE.Group(); scene.add(HEADB);
{ const hb = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.5), yelM); hb.position.z = -0.12; HEADB.add(hb);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 20), darkM); hub.rotation.x = PI / 2; hub.position.z = 0.2; HEADB.add(hub);
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 8, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#ff8f00', emissive: '#ff6f00', emissiveIntensity: 0.4 })); lamp.position.y = 0.31; HEADB.add(lamp); HEADB.userData.lamp = lamp;
  HEADB.traverse(o => o.isMesh && (o.castShadow = true)); }
const ARMP = new THREE.Group(); scene.add(ARMP);           // hub pivot: rotation.z = theta, local +x = arm
const ARM1 = new THREE.Mesh(new THREE.BoxGeometry(L0, 0.2, 0.12), STD('#fff', { map: stripeT, roughness: 0.4 })); ARM1.position.x = 0.15 + L0 / 2 - 0.15; ARM1.castShadow = true; ARMP.add(ARM1);
stripeT.wrapS = THREE.RepeatWrapping;
const ext2T = stripeT.clone(); ext2T.needsUpdate = true; ext2T.repeat.set(0.7, 1); ext2T.wrapS = THREE.RepeatWrapping;
const ARM2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.15, 0.1), STD('#fff', { map: ext2T, roughness: 0.4 })); ARM2.castShadow = true; ARMP.add(ARM2);
const CW = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.2, 0.14), darkM); CW.position.x = -0.35; CW.castShadow = true; ARMP.add(CW);
const TIP = new THREE.Group(); ARMP.add(TIP);
{ const cap = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.14), STD('#c62828', { roughness: 0.6 })); TIP.add(cap);
  const hk = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.035, 8, 16, PI), darkM); hk.rotation.z = -PI / 2; hk.position.set(0.12, 0, 0); TIP.add(hk); TIP.traverse(o => o.isMesh && (o.castShadow = true)); }
// "Windmill" sails effect: faint motion arcs (blur discs) when fast
const BLUR = new THREE.Mesh(new THREE.RingGeometry(0.5, 1, 64, 1, 0, 1), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
BLUR.userData.noAO = true; scene.add(BLUR);

// ---------------- rotation (pure functions of t) ----------------
// theta decreases (clockwise seen from the car = from +z). rate in rad/s.
const rateH = mono([[0, 0], [tGoes + 0.35, 0], [tRound + 0.35, 0.9], [tWindmill + 0.3, 2.0], [tFaster, 2.6], [tFaster2 + 0.4, 6.8], [tWhat, 7.2], [40, 7.2]]);
const DT = 0.005;
function integ(rateFn, t0, t1) { let s = 0; for (let t = t0; t < t1 - 1e-9; t += DT) s += rateFn(t + DT / 2) * Math.min(DT, t1 - t); return s; }
function solveScale(th0, J, target) { let best = 1, bd = 1e9; for (let k = -12; k <= 12; k++) { const f = (th0 - target - 2 * PI * k) / J; if (f > 0.25 && Math.abs(Math.log(f)) < bd) { bd = Math.abs(Math.log(f)); best = f; } } return best; }
// hook/wrong branch, catch constraint at tCatch
const tCatch = tFull + 0.95;
const tA1 = tFaster2 + 0.4;
const fCatch = solveScale(PI - integ(rateH, 0, tA1), integ(rateH, tA1, tCatch), TH_C);
const rateH2 = t => rateH(t) * (t > tA1 ? fCatch : 1);
// after the catch: struggling up, stall near the top at the clonk, then faster and faster, release at tRel
const tRel = tLets + 0.05;
const TH_REL = PI / 2 + 0.35;
const rateW0 = mono([[tCatch, 7.2 * fCatch], [tCatch + 0.35, 1.2], [tClonk - 0.2, 0.55], [tClonk + 0.15, 0.15], [tNow + 0.15, 1.2], [tRound2, 5.5], [tLets, 6.5], [tRel + 0.5, 6.5]]);
const thCatch = TH_C;
const fRel = solveScale(thCatch - integ(rateW0, tCatch, tNow + 0.15), integ(rateW0, tNow + 0.15, tRel), TH_REL);
const rateW = t => rateW0(t) * (t > tNow + 0.15 ? fRel : 1);
// right branch: starts at the state of REW
const rateR0 = mono([[tRew1, 7.2], [tStops - 0.1, 7.2], [tArm4, 3.0], [tSlows + 0.3, 1.2], [tStops2 - 0.05, 0]]);
const NTAB = 1 + Math.ceil(TOTAL / DT);
const TABH = new Float32Array(NTAB), TABR = new Float32Array(NTAB);
{ let th = PI; for (let i = 0; i < NTAB; i++) { const t = i * DT; TABH[i] = th; const r = t < tCatch ? rateH2(t + DT / 2) : rateW(t + DT / 2); th -= r * DT; } }
const thAt = (tab, t) => { const x = clamp(t / DT, 0, NTAB - 1.001), i = Math.floor(x), u = x - i; return tab[i] * (1 - u) + tab[i + 1] * u; };
const thREW = thAt(TABH, REW);
const fStop = solveScale(thREW - integ(rateR0, tRew1, tStops - 0.1), integ(rateR0, tStops - 0.1, tStops2), PI);
const rateR = t => rateR0(t) * (t > tStops - 0.1 ? fStop : 1);
{ let th = thREW; for (let i = 0; i < NTAB; i++) { const t = i * DT; TABR[i] = th; if (t >= tRew1) th -= rateR(t + DT / 2) * DT; } }
const twitch = t => 0.32 * sm01((t - tAbout + 0.1) / 0.5) * (1 - sm01((t - tBut) / 0.5)) + 0.04 * Math.sin((t - tAbout) * 30) * win(t, tAbout, tBut + 0.3, 0.1);
const liftR = mono([[tLifts - 0.15, 0], [tLifts + 0.55, PI / 2], [tPolitely + 1.0, PI / 2]]);
function barrierState(t) {
  const right = isRight(t);
  let th, hub, len, bow = 0, rate;
  if (!right) { th = thAt(TABH, t) - twitch(t); rate = t < tCatch ? rateH2(t) : rateW(t);
    const rise = sm01((t - tGoes + 0.05) / 0.7); hub = lerp(H0, HH, rise); len = lerp(L0, LC, sm01((t - tGoes) / 0.8));
    if (t > tClonk - 0.12) len = lerp(LC, L_RET, back(clamp((t - tClonk + 0.12) / 0.3))); }
  else { th = thAt(TABR, t); rate = t < tStops2 ? rateR(t) : 0; hub = HH; len = LC;
    if (t > tStops2) th = PI - liftR(t);
    bow = 0.42 * Math.sin(clamp((t - tPolitely + 0.05) / 0.9) * PI) * (t > tPolitely - 0.05 ? 1 : 0);
    const low = sm01((t - tSweaty) / 1.6); hub = lerp(HH, H0, low); len = lerp(LC, L0, low); }
  return { th, hub, len, bow, rate };
}
function setBarrier(bs) {
  HEADB.position.set(PX, bs.hub, PZ + 0.12);
  ARMP.position.set(PX, bs.hub, AZ); ARMP.rotation.set(bs.bow, 0, 0); ARMP.rotateZ(bs.th);
  const ext = bs.len - L0;
  ARM2.position.x = clamp(bs.len - 1.4, 1.5, 99); ARM2.visible = ext > 0.02;
  TIP.position.x = bs.len;
  // telescopic column from the base box (y = 0.9) to the head
  const yb = 0.9, yt = bs.hub - 0.3; const h = Math.max(0.05, yt - yb);
  COL.position.set(PX, yb + h / 2, PZ); COL.scale.set(1, h, 1); COL.visible = h > 0.1;
  const h2 = Math.max(0.05, h * 0.55); COL2.position.set(PX, yt - h2 / 2, PZ); COL2.scale.set(1, h2, 1); COL2.visible = h > 0.4;
  // motion blur disc behind the arm when fast
  const sp = Math.abs(bs.rate); BLUR.material.opacity = clamp((sp - 2.5) / 6) * 0.22;
  if (BLUR.material.opacity > 0.01) { BLUR.visible = true; BLUR.position.set(PX, bs.hub, AZ - 0.02); BLUR.scale.setScalar(bs.len + 0.1); BLUR.rotation.set(0, 0, bs.th); BLUR.geometry.dispose(); BLUR.geometry = new THREE.RingGeometry(0.25 / (bs.len + 0.1), 1, 48, 1, 0, Math.min(2.2, sp * 0.22)); }
  else BLUR.visible = false;
  ARMP.updateMatrixWorld(true);
}

// ---------------- the attendant's booth ----------------
const BOOTH = { x0: -5.3, x1: -2.8, z0: 1.0, z1: 3.7, h: 2.75 };
const BCX = (BOOTH.x0 + BOOTH.x1) / 2, BCZ = (BOOTH.z0 + BOOTH.z1) / 2;
const glassM = () => new THREE.MeshStandardMaterial({ color: '#dff1ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
{ const wallM = STD('#f5f0e6', { roughness: 0.85 }), trimM = STD('#1e5fd0', { roughness: 0.5 });
  const bx = (x0, x1, y0, y1, z0, z1, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.castShadow = b.receiveShadow = true; scene.add(b); return b; };
  const y0 = 0.15, { x0, x1, z0, z1, h } = BOOTH;
  bx(x0, x1, y0, y0 + 0.08, z0, z1, STD('#8d6e63'));                       // floor
  bx(x0, x0 + 0.12, y0, y0 + h, z0, z1, wallM);                            // back wall (-x)
  bx(x0, x1, y0, y0 + h, z1 - 0.12, z1, wallM);                            // +z wall
  bx(x0, x1, y0, y0 + 0.35, z0, z0 + 0.1, wallM);                          // low sill on the -z (town) side, glass above
  bx(x1 - 0.12, x1, y0, y0 + 0.95, z0, z1, wallM);                         // lane side lower wall, glass above
  bx(x1 - 0.14, x1 + 0.25, y0 + 0.95, y0 + 1.02, z0, z1, STD('#cfd8dc', { metalness: 0.6, roughness: 0.3 }));   // counter sill
  // corner posts + roof with overhang
  for (const [x, z] of [[x0 + 0.06, z0 + 0.05], [x1 - 0.06, z0 + 0.05], [x1 - 0.06, z1 - 0.06]]) bx(x - 0.06, x + 0.06, y0, y0 + h, z - 0.06, z + 0.06, trimM);
  bx(x0 - 0.3, x1 + 0.4, y0 + h, y0 + h + 0.2, z0 - 0.35, z1 + 0.2, trimM);
  // glass: -z side and the lane side above the sill (lane side has an open hatch at z 1.6..2.5)
  const gz = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0 - 0.2, h - 0.35), glassM()); gz.position.set((x0 + x1) / 2, y0 + 0.35 + (h - 0.35) / 2, z0 + 0.05); gz.userData.noAO = true; gz.renderOrder = 3; scene.add(gz);
  const gx = new THREE.Mesh(new THREE.PlaneGeometry(z1 - 2.6, h - 1.0), glassM()); gx.rotation.y = PI / 2; gx.position.set(x1 - 0.06, y0 + 1.0 + (h - 1.0) / 2, (2.6 + z1) / 2); gx.userData.noAO = true; gx.renderOrder = 3; scene.add(gx);
  const gx2 = new THREE.Mesh(new THREE.PlaneGeometry(1.45 - z0, h - 1.0), glassM()); gx2.rotation.y = PI / 2; gx2.position.set(x1 - 0.06, y0 + 1.0 + (h - 1.0) / 2, (z0 + 1.45) / 2); gx2.userData.noAO = true; gx2.renderOrder = 3; scene.add(gx2);
  for (const z of [1.5, 2.55]) bx(x1 - 0.1, x1, y0 + 1.0, y0 + h, z - 0.05, z + 0.05, trimM);
  // roof sign facing the lane (+x)
  const sT = canvasTex(512, 128, (c, w, hh) => { c.fillStyle = '#1e5fd0'; c.fillRect(0, 0, w, hh); c.fillStyle = '#fff'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ATTENDANT', w / 2, hh / 2 + 4, w - 30); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.55), STD('#fff', { map: sT })); s.rotation.y = PI / 2; s.position.set(x1 + 0.42, y0 + h + 0.48, (z0 + z1) / 2); scene.add(s);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.6, 2.3), trimM); s2.position.set(x1 + 0.38, y0 + h + 0.48, (z0 + z1) / 2); scene.add(s2);
  // inside: poster on the back wall, warm light
  const pT = canvasTex(256, 320, (c, w, hh) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, hh); c.fillStyle = '#e53935'; c.fillRect(0, 0, w, 74); c.fillStyle = '#fff'; c.font = '900 44px Inter'; c.textAlign = 'center'; c.fillText('NO PAIN', w / 2, 52); c.fillStyle = '#e53935'; c.font = '900 52px Inter'; c.fillText('NO', w / 2, 170); c.fillText('GAIN!', w / 2, 236); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.0), STD('#fff', { map: pT })); ps.rotation.y = PI / 2; ps.position.set(x0 + 0.13, 1.9, (z0 + z1) / 2 + 0.6); scene.add(ps);
  const bl = new THREE.PointLight('#fff1d8', 7, 6, 1.4); bl.position.set((x0 + x1) / 2 + 0.3, 2.6, (z0 + z1) / 2); scene.add(bl); }

// ---------------- exercise bike + attendant ----------------
const BK = new THREE.Group(); BK.position.set(-4.55, 0.23, 2.25); BK.rotation.y = PI / 2; scene.add(BK);   // local +z -> world +x (faces the lane)
const skinM = STD('#f2c7a5', { roughness: 0.7 }), suitM = STD('#2e7d32', { roughness: 0.75 }), suitM2 = STD('#ffffff', { roughness: 0.7 });
const bandT = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e53935'; for (let k = 0; k < 4; k++) c.fillRect(k * 64 + 20, 0, 24, h); });
bandT.wrapS = THREE.RepeatWrapping;
const bandM = STD('#fff', { map: bandT, roughness: 0.95 });
const ATT = {};
{ const fm = STD('#263238', { roughness: 0.4, metalness: 0.5 }), chrome = STD('#cfd8dc', { metalness: 0.85, roughness: 0.25 });
  const add = (geo, m, x, y, z, p = BK) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; p.add(o); return o; };
  add(new THREE.BoxGeometry(0.5, 0.06, 1.3), fm, 0, 0.03, 0.15);
  const sp = add(new THREE.BoxGeometry(0.08, 0.85, 0.08), fm, 0, 0.45, -0.25); sp.rotation.x = -0.25;
  add(new THREE.BoxGeometry(0.28, 0.07, 0.36), STD('#111', { roughness: 0.8 }), 0, 0.9, -0.33);       // saddle
  const hp = add(new THREE.BoxGeometry(0.08, 1.0, 0.08), fm, 0, 0.55, 0.55); hp.rotation.x = -0.35;    // handlebar post
  add(new THREE.BoxGeometry(0.6, 0.05, 0.05), chrome, 0, 1.03, 0.73);                                   // bars
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.035, 0.035, 0.14, 8), STD('#111'), s * 0.3, 1.03, 0.73).rotation.z = PI / 2;
  // console screen
  const cT = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#102030'; c.fillRect(0, 0, w, h); c.fillStyle = '#69f0ae'; c.font = '900 30px Inter'; c.textAlign = 'center'; c.fillText('999 W', w / 2, 42); });
  const cs = add(new THREE.PlaneGeometry(0.2, 0.1), new THREE.MeshBasicMaterial({ map: cT, toneMapped: false }), 0, 1.12, 0.72); cs.rotation.x = -0.7; cs.rotation.y = PI;
  // flywheel (spins) in front, low
  const fwT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d32f2f'; c.beginPath(); c.arc(w / 2, h / 2, 126, 0, PI * 2); c.fill(); c.fillStyle = '#ffffff'; for (let k = 0; k < 6; k++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, 120, k * PI / 3, k * PI / 3 + 0.35); c.fill(); } c.fillStyle = '#263238'; c.beginPath(); c.arc(w / 2, h / 2, 30, 0, PI * 2); c.fill(); });
  const FW = new THREE.Group(); FW.position.set(0, 0.42, 0.5); BK.add(FW); ATT.fw = FW;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 32), [STD('#b71c1c'), STD('#fff', { map: fwT }), STD('#fff', { map: fwT })]); disc.rotation.z = PI / 2; disc.castShadow = true; FW.add(disc);
  // crank
  const CR = new THREE.Group(); CR.position.set(0, 0.42, 0.05); BK.add(CR); ATT.crank = CR; ATT.crankC = V3(0, 0.42, 0.05);
  add(new THREE.CylinderGeometry(0.1, 0.1, 0.2, 16), chrome, 0, 0, 0, CR).rotation.z = PI / 2;
  // cable from the bike towards the lane (world-space tube built later)
  // body
  const P = new THREE.Group(); P.position.set(0, 1.0, -0.3); BK.add(P); ATT.pelvis = P;
  const TOR = new THREE.Group(); TOR.rotation.x = 0.42; P.add(TOR); ATT.tor = TOR;
  const tb = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.22, 0.62, 16), suitM); tb.position.y = 0.31; tb.castShadow = true; TOR.add(tb);
  const stripe = new THREE.Mesh(new THREE.CylinderGeometry(0.253, 0.253, 0.07, 16), suitM2); stripe.position.y = 0.45; TOR.add(stripe);
  const HD = new THREE.Group(); HD.position.set(0, 0.86, 0.04); TOR.add(HD); ATT.head = HD;
  const faceM = STD('#f2c7a5', { roughness: 0.65 }); ATT.faceM = faceM;
  const hs = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 18), faceM); hs.castShadow = true; HD.add(hs);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.305, 20, 12, 0, PI * 2, 0, PI * 0.42), STD('#5d4037', { roughness: 0.9 })); hair.rotation.x = -0.25; hair.position.z = -0.03; HD.add(hair);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.055, 10, 32), bandM); band.rotation.x = PI / 2 + 0.25; band.position.set(0, 0.12, -0.01); HD.add(band);
  ATT.eyes = []; ATT.brows = [];
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), STD('#fff')); w.position.set(s * 0.11, 0.02, 0.25); w.scale.set(1, 1.1, 0.6); HD.add(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), STD('#111')); p.position.set(s * 0.11, 0.02, 0.29); HD.add(p); ATT.eyes.push([w, p]);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.03, 0.03), STD('#4e342e')); br.position.set(s * 0.11, 0.12, 0.27); HD.add(br); ATT.brows.push(br); }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), faceM); nose.position.set(0, -0.04, 0.3); HD.add(nose);
  const mus = new THREE.Mesh(new THREE.CapsuleGeometry(0.035, 0.16, 4, 8), STD('#4e342e')); mus.rotation.z = PI / 2; mus.position.set(0, -0.1, 0.285); HD.add(mus);
  // big grin: dark half disc + teeth
  const gr = new THREE.Group(); gr.position.set(0, -0.15, 0.27); gr.rotation.x = -0.25; HD.add(gr); ATT.grin = gr;
  const md = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20, PI, PI), STD('#6d1b1b')); gr.add(md);
  const th = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.035), STD('#ffffff')); th.position.set(0, -0.02, 0.003); gr.add(th);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), faceM); ear.position.set(s * 0.29, 0, 0); ear.scale.set(0.5, 1, 1); HD.add(ear); }
  // limbs (cylinders placed between points every frame)
  const limb = (r, m) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 0.9, 1, 10), m); o.castShadow = true; BK.add(o); return o; };
  ATT.thigh = [limb(0.1, suitM), limb(0.1, suitM)]; ATT.shin = [limb(0.08, suitM), limb(0.08, suitM)];
  ATT.uarm = [limb(0.075, suitM), limb(0.075, suitM)]; ATT.farm = [limb(0.065, skinM), limb(0.065, skinM)];
  ATT.shoe = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, 0.24), STD('#fafafa')); o.castShadow = true; BK.add(o); return o; });
  ATT.hand = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), skinM); o.castShadow = true; BK.add(o); return o; });
  ATT.pedal = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.03, 0.14), STD('#111')); BK.add(o); return o; });
  ATT.carm = [0, 1].map(() => { const o = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.04), chrome); BK.add(o); return o; });
  // a spare sweatband in his hand later
  ATT.band2 = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.045, 10, 24), bandM); ATT.band2.castShadow = true; scene.add(ATT.band2); }
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _d = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0);
function between(o, a, b) { _d.copy(b).sub(a); const l = _d.length(); o.position.copy(a).add(b).multiplyScalar(0.5); o.quaternion.setFromUnitVectors(_up, _d.normalize()); o.scale.set(1, l, 1); }
function ik2(hip, foot, l1, l2, bendDir) { const d = foot.clone().sub(hip); const D = Math.min(d.length(), l1 + l2 - 1e-3); const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D); const hgt = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const dn = d.clone().normalize(); const perp = bendDir.clone().addScaledVector(dn, -bendDir.dot(dn)).normalize(); return hip.clone().addScaledVector(dn, a).addScaledVector(perp, hgt); }
const BKinv = new THREE.Matrix4();
function toBK(wp) { BK.updateMatrixWorld(); BKinv.copy(BK.matrixWorld).invert(); return wp.clone().applyMatrix4(BKinv); }

// cable: bike -> under the booth floor -> along the island -> cable ramp across the lane -> post
const CABLE_PTS = [V3(-3.95, 0.2, 2.25), V3(-2.7, 0.18, 2.0), V3(-1.75, 0.18, 0.4), V3(-1.7, 0.18, -1.7), V3(-1.4, 0.1, -1.9), V3(2.1, 0.1, -1.9), V3(2.45, 0.18, -1.7), V3(PX - 0.1, 0.25, PZ - 0.25)];
const CABLE_C = new THREE.CatmullRomCurve3(CABLE_PTS, false, 'centripetal');
{ const tg = new THREE.TubeGeometry(CABLE_C, 120, 0.05, 8, false); const m = new THREE.Mesh(tg, STD('#212121', { roughness: 0.6 })); m.castShadow = true; scene.add(m);
  // yellow/black cable ramp across the lane
  const rT = canvasTex(512, 64, (c, w, h) => { for (let k = 0; k < 16; k++) { c.fillStyle = k % 2 ? '#111' : '#ffc400'; c.fillRect(k * 32, 0, 32, h); } });
  const rp = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 3.6, 16, 1, false, 0, PI), STD('#fff', { map: rT, roughness: 0.7 })); rp.rotation.z = PI / 2; rp.rotation.y = 0; rp.position.set(0.2, 0.0, -1.9); rp.scale.set(0.5, 1, 1); rp.receiveShadow = true; scene.add(rp); }
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const SPARKS = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffe066', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.5); scene.add(s); return s; });

// ---------------- hero ----------------
const hero = makeCar('#00a2c2');
const aerialM = STD('#222', { roughness: 0.5 });
const AER = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 1.0, 6), aerialM); AER.position.set(0.48, 1.86, 1.05); AER.rotation.x = 0.18; hero.userData.bodyG.add(AER);
const AER_TOP = V3(0.48, 2.3, 1.13);
const BAND = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.04, 10, 24), bandM); BAND.castShadow = true; BAND.visible = false; hero.userData.bodyG.add(BAND);
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.6); s.position.set(...p); hero.userData.bodyG.add(s); });
// lighter glass so the car reads against the dark ground floor
hero.userData.bodyG.children[1].material = STD('#3a5266', { roughness: 0.08, metalness: 0.7, envMapIntensity: 1.6 });

// puffs
const POOL = Array.from({ length: 80 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- hero motion ----------------
const zCatch = AZ + 2.24;                                    // car centre z when the front bumper touches the arm plane
const hzHook = mono([[0, 24], [1.55, HZ0]]);
const hzWrong = mono([[REW, HZ0], [tFull - 0.05, HZ0], [tFull + 0.25, HZ0 + 0.05], [tCatch, zCatch]]);
// attachment: car pose relative to the TIP group at the catch (computed once from the pure barrier state)
setBarrier(barrierState(tCatch));
const CAR_REL = new THREE.Matrix4();
{ const carM = new THREE.Matrix4().compose(V3(HX, 0, zCatch), new THREE.Quaternion(), V3(1, 1, 1)); TIP.updateMatrixWorld(true); CAR_REL.copy(TIP.matrixWorld).invert().multiply(carM); }
function attachedPose(t) { setBarrier(barrierState(t)); const M = TIP.matrixWorld.clone().multiply(CAR_REL); const p = V3(), q = new THREE.Quaternion(), s = V3(); M.decompose(p, q, s); return { p, q }; }
const REL = attachedPose(tRel);
const REL2 = attachedPose(tRel + 0.02);
const VREL = REL2.p.clone().sub(REL.p).multiplyScalar(1 / 0.02);
// flight: from the release point in a big loop over the town and back down onto the entrance lane
const tTouch = tLand + 0.12, tStopE = tEntrance + 0.1;
const FLY = new THREE.CatmullRomCurve3([REL.p.clone(), REL.p.clone().addScaledVector(VREL.clone().normalize(), 9), V3(26, 28, -16), V3(36, 36, -52), V3(12, 40, -82), V3(-22, 33, -66), V3(-26, 24, -30), V3(-8, 14, -14), V3(EX, 3.2, -11), V3(EX, 0.0, -6.5)], false, 'centripetal');
const flyS = mono([[tRel, 0], [tFly, 0.12], [tTown + 0.2, 0.62], [tTouch, 1]]);
const hzEnt = mono([[tTouch, -6.5], [tTouch + 0.5, -2.0], [tStopE, EZ]]);
function flyPose(t) { const s = flyS(t); const p = FLY.getPointAt(s); const tn = FLY.getTangentAt(Math.min(0.999, s)).normalize();
  const z = tn.clone().negate(); const x = new THREE.Vector3().crossVectors(_up, z).normalize(); const y = new THREE.Vector3().crossVectors(z, x); const qt = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
  const roll = new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), 2 * PI * sm01((s - 0.15) / 0.7));
  qt.multiply(roll); const k = sm01((t - tRel) / 0.6); const q = REL.q.clone().slerp(qt, k); return { p, q, s }; }

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(HX, 0, HZ0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const HL = (p, fov = 40) => t => [V3(...p), HP.clone(), fov];
const BOOTH_FACE = V3(-3.9, 1.95, 2.25);
const camKeys = [
  // hook
  [0.0, Ac([-1.2, 3.0, -7.5], [0.6, 1.8, 9.0], 46)],
  [tTicket - 0.15, Ac([-1.0, 3.0, -7.0], [0.4, 1.4, 6.0], 46)],
  ...cut(tTicket - 0.1, Ac([-0.7, 2.3, 8.2], [-1.75, 1.1, 3.9], 36)),
  [tThe1 - 0.15, Ac([-0.8, 2.3, 8.0], [-1.75, 1.1, 3.9], 36)],
  ...cut(tThe1 - 0.1, Ac([2.2, 2.6, 12.5], [1.4, 1.4, -1.0], 40)),
  [tBut - 0.1, Ac([2.0, 2.5, 11.5], [1.4, 1.4, -1.0], 40)],
  ...cut(tBut - 0.05, Ac([-2.6, 2.0, -7.5], [1.6, 1.4, 0.5], 40)),
  [tGoes - 0.05, Ac([-2.8, 2.2, -8.0], [1.6, 1.5, 0.5], 40)],
  ...cut(tGoes, Ac([-5.0, 4.5, -21], [1.8, 6.0, 1.0], 48)),
  [tFaster - 0.1, Ac([-4.6, 4.8, -20], [1.8, 6.5, 1.0], 48)],
  ...cut(tFaster - 0.05, Ac([-1.8, 1.7, 13], [2.0, 6.6, -1.0], 64)),
  [S('hook2').end + 0.6, Ac([-1.6, 1.8, 12.5], [2.0, 6.8, -1.0], 64)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([3.2, 2.6, 10.5], [1.6, 3.5, -1.0], 46)),
  [tFull - 0.15, Ac([3.0, 2.5, 10.0], [1.6, 3.5, -1.0], 46)],
  ...cut(tFull - 0.1, Ac([-6.5, 3.0, -21], [1.4, 4.2, 2.0], 50)),
  [tCatch + 0.3, Ac([-7.5, 4.5, -24], [1.8, 6.0, 1.0], 50)],
  [tNow - 0.1, Ac([-7.8, 5.2, -24.5], [2.0, 6.8, 1.0], 50)],
  ...cut(tNow - 0.05, Ac([2.6, 4.2, -22], [2.6, 7.0, 0.0], 54)),
  [tRound2 - 0.1, Ac([2.6, 4.4, -21], [2.6, 7.0, 0.0], 54)],
  ...cut(tRound2 - 0.05, Ac([-9, 8, -20], [2.4, 7.0, 0.5], 48)),
  [tLets - 0.2, Ac([-8.5, 8.5, -19], [2.4, 7.5, 0.5], 48)],
  ...cut(tLets - 0.15, HL([-9, 13, 13], 56)),
  [tFly - 0.05, HL([-9.5, 13.5, 12.5], 56)],
  ...cut(tFly, HL([-14, 34, 30], 44)),
  [tAnd3 - 0.05, HL([-12, 32, 28], 44)],
  ...cut(tAnd3, Ac([1.8, 3.6, -16], [7.8, 2.2, 0.0], 44)),
  [tTicket3 - 0.2, Ac([2.4, 3.2, -12], [8.0, 1.8, 2.5], 44)],
  ...cut(tTicket3 - 0.15, Ac([4.4, 4.2, 9.8], [8.6, 1.0, 2.2], 40)),
  [tRew0, Ac([4.5, 4.1, 9.5], [8.6, 1.0, 2.2], 40)],
  // right
  ...cut(tRew1, Ac([-1.8, 1.7, 13], [2.0, 6.6, -1.0], 64)),
  [tHand - 0.15, Ac([-1.6, 1.8, 12.5], [2.0, 6.6, -1.0], 64)],
  ...cut(tHand - 0.1, Ac([4.6, 1.8, 9.2], [0.2, 1.0, 4.4], 40)),
  [tDont - 0.15, Ac([4.4, 1.8, 9.0], [0.2, 1.0, 4.4], 40)],
  ...cut(tDont - 0.1, Ac([-3.0, 3.0, -10.5], [1.4, 3.6, 2.5], 48)),
  [S('right2').end + 0.3, Ac([-3.2, 3.1, -11], [1.4, 3.6, 2.5], 48)],
  ...cut(tLook - 0.1, Ac([1.9, 2.3, 0.9], [-4.0, 1.7, 2.4], 50)),
  [tAttendant - 0.15, Ac([1.6, 2.25, 1.0], [-4.0, 1.7, 2.4], 48)],
  ...cut(tAttendant - 0.1, Ac([-2.9, 1.9, -3.2], [-4.3, 1.25, 2.3], 44)),
  [tPedalling - 0.15, Ac([-3.0, 1.9, -3.0], [-4.3, 1.25, 2.3], 44)],
  ...cut(tPedalling - 0.1, Ac([0.1, 2.3, 2.1], [-4.0, 2.05, 2.25], 34)),
  [tAndB - 0.15, Ac([0.0, 2.3, 2.1], [-4.0, 2.05, 2.25], 34)],
  ...cut(tAndB - 0.1, Ac([-5.0, 8.0, -10.5], [0.4, 1.2, 0.5], 56)),
  [S('right3').end + 0.3, Ac([-4.8, 7.9, -10.2], [0.6, 1.4, 0.5], 56)],
  ...cut(tKnock - 0.1, Ac([0.1, 2.3, 2.1], [-4.0, 2.05, 2.25], 36)),
  [tArm4 - 0.15, Ac([0.0, 2.3, 2.15], [-4.0, 2.05, 2.25], 36)],
  ...cut(tArm4 - 0.1, Ac([-4.5, 4.5, -18], [1.8, 5.5, 1.0], 46)),
  [tLifts - 0.2, Ac([-4.3, 4.7, -17.5], [1.8, 6.0, 1.0], 46)],
  ...cut(tLifts - 0.15, Ac([-9.5, 5.0, -8.0], [2.6, 6.0, -0.5], 54)),
  [S('right4').end + 0.3, Ac([-9.2, 5.2, -7.6], [2.6, 6.4, -0.5], 54)],
  ...cut(t5 - 0.1, Ac([0.1, 2.3, 2.1], [-4.0, 2.05, 2.25], 36)),
  [tGives - 0.15, Ac([0.0, 2.3, 2.15], [-4.0, 2.05, 2.25], 36)],
  ...cut(tGives - 0.1, Ac([2.2, 4.4, 10.0], [-1.8, 1.8, 3.4], 46)),
  [S('right5').end + 0.25, Ac([2.0, 4.3, 9.6], [-1.4, 1.9, 3.6], 46)],
  ...cut(t6 - 0.05, Ac([-2.2, 2.6, -15], [1.0, 2.0, 1.0], 44)),
  [tSweat6 - 0.15, Ac([-2.0, 2.6, -14], [0.6, 1.8, -3.0], 44)],
  ...cut(tSweat6 - 0.1, HC([2.6, 2.8, -4.5], [0.3, 1.9, 0.8], 38)),
  [tExam - 0.1, HC([2.6, 2.8, -4.5], [0.3, 1.9, 0.8], 38)],
  ...cut(tExam - 0.05, HC([1.5, 3.4, 9.5], [0, 2.0, -6], 46)),
  [TOTAL, HC([1.2, 4.0, 11.5], [0, 2.2, -6], 46)],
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
  const right = isRight(t); poolI = 0;
  const bs = barrierState(t); setBarrier(bs);
  HEADB.userData.lamp.material.emissiveIntensity = Math.abs(bs.rate) > 0.3 && Math.floor(t * 3) % 2 ? 2.5 : 0.4;
  // ---- hero ----
  hero.visible = true; hero.scale.setScalar(1);
  let mode = 'road';
  if (!right && t >= tCatch && t < tRel) mode = 'arm'; else if (!right && t >= tRel && t < tTouch) mode = 'fly'; else if (!right && t >= tTouch) mode = 'ent';
  if (mode === 'arm') { const M = TIP.matrixWorld.clone().multiply(CAR_REL); M.decompose(hero.position, hero.quaternion, _s); hero.userData.prev = null; hero.userData.bodyG.rotation.set(0, 0, 0);
    // wheels keep spinning (full throttle in the air)
    hero.userData.spin = (hero.userData.spin || 0) + 0.6; hero.userData.wheels.forEach(w => w.rotation.x = -t * 25); }
  else if (mode === 'fly') { const fp = flyPose(t); hero.position.copy(fp.p); hero.quaternion.copy(fp.q); hero.userData.prev = null; hero.userData.wheels.forEach(w => w.rotation.x = -t * 18); }
  else if (mode === 'ent') { const z = hzEnt(t); const d = t - tTouch; const y = Math.abs(Math.sin(d * 7)) * 0.7 * Math.exp(-d * 4.5);
    placeCar(hero, { x: EX, z, h: PI, y, pitch: 0.06 * Math.sin(d * 9) * Math.exp(-d * 4) });
    if (d < 0.6) for (let k = 0; k < 12; k++) { const ph = clamp(d * 1.8); const a = k / 12 * PI * 2; puff(V3(EX + Math.cos(a) * (1.4 + ph * 2), 0.4 + ph * 0.6, -6.0 + Math.sin(a) * (1.8 + ph * 2)), 0.8 + ph * 1.2, 0.55 * (1 - ph), '#e8dccb'); } }
  else { let z;
    if (t < REW + 0.001) z = hzHook(t); else if (!right) z = hzWrong(t);
    else { const d = t - (tOff - 0.1); z = d < 0 ? HZ0 : HZ0 - (d < 2 ? 2.2 * d * d : 8.8 + 8.8 * (d - 2)); }
    placeCar(hero, { x: HX, z, h: 0 });
    // burnout: wheels spin + smoke before the car moves
    if (!right && t > tFull - 0.05 && t < tCatch) { hero.userData.wheels.forEach(w => w.rotation.x = -t * 30);
      for (let k = 0; k < 14; k++) { const ph = ((t * 2.4 + k / 14) % 1); const sx = k % 2 ? -0.85 : 0.85; puff(hero.localToWorld(V3(sx + (hash(k) - 0.5) * 0.4, 0.3 + ph * 1.0, 1.45 + ph * 2.4)), 0.6 + ph * 1.3, 0.55 * (1 - ph) * (t < tFull + 0.6 ? 1 : 0.5), '#dcdcdc'); } }
    if (!right && t > tTime - 0.1 && t < tFull) { const rv = 0.012 * Math.sin(t * 50) * win(t, tTime, tFull, 0.1); hero.userData.bodyG.rotation.z = rv; } }
  HP = hero.position.clone();
  hero.updateMatrixWorld();
  // clonk puff at the tip
  { const d = t - tCatch; if (!right && d > 0 && d < 0.5) for (let k = 0; k < 10; k++) { const ph = clamp(d * 2.2); const a = k / 10 * PI * 2; puff(CATCH_P.clone().add(V3(Math.cos(a) * (0.4 + ph * 1.2), Math.sin(a) * (0.4 + ph * 1.2) + 0.3, 0.3)), 0.4 + ph * 0.6, 0.75 * (1 - ph), '#ffffff'); }
    const d2 = t - tClonk; if (!right && d2 > 0 && d2 < 0.5) { const tp = TIP.getWorldPosition(V3()); for (let k = 0; k < 8; k++) { const ph = clamp(d2 * 2.2); const a = k / 8 * PI * 2; puff(tp.clone().add(V3(Math.cos(a) * (0.3 + ph), Math.sin(a) * (0.3 + ph), 0.4)), 0.35 + ph * 0.5, 0.7 * (1 - ph), '#fff3c4'); } } }
  // hazards (right) + brake lights at the handbrake
  const hazOn = right && t > tHand + 0.4 && t < tOff;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && Math.floor(t * 2.6) % 2 === 0 ? 0.8 : 0;
  // ---- sweatband on the aerial ----
  BAND.visible = false; ATT.band2.visible = false;
  const tThrow = tSweatband - 0.25, tOn = tSweatband + 0.45;
  if (right && t > tSo - 0.2) {
    const hand = ATT.hand[1].getWorldPosition(V3());
    const aer = hero.userData.bodyG.localToWorld(AER_TOP.clone().add(V3(0, -0.28, -0.05)));
    if (t < tThrow) { ATT.band2.visible = true; ATT.band2.position.copy(hand); ATT.band2.rotation.set(t * 3, 0.3, 0); }
    else if (t < tOn) { const k = (t - tThrow) / (tOn - tThrow); const p = hand.clone().lerp(aer.clone().add(V3(0, 0.6, 0)), k); p.y += Math.sin(k * PI) * 1.2; if (k > 0.85) p.lerp(aer, (k - 0.85) / 0.15); ATT.band2.visible = true; ATT.band2.position.copy(p); ATT.band2.rotation.set(k * 14, k * 6, 0); }
    else { BAND.visible = true; const d = t - tOn; BAND.position.copy(AER_TOP).add(V3(0, -0.28 + 0.08 * Math.exp(-d * 6) * Math.cos(d * 25), -0.05)); BAND.rotation.set(PI / 2 + 0.18 + 0.15 * Math.sin(d * 12) * Math.exp(-d * 3), 0, 0); } }
  // ---- tickets ----
  CARD.visible = false; CARD2.visible = false;
  if (t < tThe1 + 0.5 && t > tTicket - 0.2) { const k = clamp((t - tTicket + 0.1) / 0.55); const a = hero.localToWorld(V3(-1.0, 1.15, -0.45)), b = SLOT_EXIT.clone();
    const p = a.lerp(b, sm01(k)); p.y += Math.sin(k * PI) * 0.12; CARD.position.copy(p); CARD.rotation.set(0, 0, 0.15); CARD.visible = k < 0.97; }
  if (!right && t > tTicket3 - 0.15) { const k = sm01((t - tTicket3 + 0.15) / 0.35); CARD2.visible = true; CARD2.position.set(9.6 - 0.25 - 0.09 * k, 0.15 + 0.98, EZ + 0.55); CARD2.rotation.set(0, 0, 0.0); }
  // ---- attendant: pedalling driven by the barrier ----
  { const pedal = right ? (t < tStops2 ? thAt(TABR, Math.min(t, tStops2)) : thAt(TABR, tStops2)) : thAt(TABH, Math.min(t, tCatch + 0.2));
    let phi = -(pedal - PI) * 0.75; const eff = clamp(Math.abs(right ? (t < tStops2 ? rateR(t) : 0) : (t < tCatch ? rateH2(t) : rateW(t))) / 7);
    ATT.fw.rotation.x = -phi * 2.6; ATT.crank.rotation.x = -phi;
    const C = ATT.crankC; const Rk = 0.17;
    const knock = right ? win(t, tKnock - 0.05, tHe + 0.5, 0.1) : 0;
    const stopped = right && t > tStops - 0.1;
    // pelvis bob + torso lean
    ATT.pelvis.position.y = 1.0 + 0.03 * Math.sin(phi * 2) * eff;
    ATT.tor.rotation.x = 0.42 + 0.05 * Math.sin(phi * 2) * eff - (stopped ? 0.25 * sm01((t - tStops) / 0.5) : 0);
    ATT.tor.rotation.y = 0.12 * Math.sin(phi) * eff;
    BK.updateMatrixWorld(true);
    for (const s of [0, 1]) { const ang = phi + s * PI; const ped = V3(s ? 0.13 : -0.13, C.y + Rk * Math.cos(ang), C.z + Rk * Math.sin(ang));
      const cm = ATT.carm[s]; between(cm, V3(ped.x * 0.85, C.y, C.z), ped); cm.scale.x = cm.scale.z = 1;
      ATT.pedal[s].position.copy(ped); const hip = V3(s ? 0.13 : -0.13, ATT.pelvis.position.y - 0.02, -0.27);
      const foot = ped.clone().add(V3(0, 0.05, 0)); const knee = ik2(hip, foot, 0.48, 0.5, V3(0, 0.6, 1));
      between(ATT.thigh[s], hip, knee); between(ATT.shin[s], knee, foot); ATT.shoe[s].position.copy(foot).add(V3(0, 0, 0.04)); }
    // arms: on the handlebars, the right one wipes the forehead / throws the band
    const shL = toBK(ATT.tor.localToWorld(V3(-0.27, 0.56, 0.0))), shR = toBK(ATT.tor.localToWorld(V3(0.27, 0.56, 0.0)));
    const gripL = V3(-0.28, 1.04, 0.72), gripR = V3(0.28, 1.04, 0.72);
    let handR = gripR.clone(); let handL = gripL.clone();
    const headBK = toBK(ATT.head.localToWorld(V3(0, 0.12, 0.28)));
    if (right) { const wipe = win(t, tSweaty - 0.3, tSo - 0.1, 0.2); if (wipe > 0) handR.lerp(headBK.clone().add(V3(0.18 * Math.sin(t * 9), 0.05, 0.05)), wipe);
      const give = win(t, tSo - 0.15, tThrow + 0.35, 0.2); if (give > 0) handR.lerp(V3(0.2, 1.4, 1.55), give);
      const wave = win(t, tOff, tExam + 0.8, 0.3); if (wave > 0) handR.lerp(V3(0.35, 1.95 + 0.12 * Math.sin(t * 11), 0.9), wave);
      if (knock > 0) handL.lerp(gripL.clone().add(V3(0, 0.15, 0)), knock * 0.5); }
    for (const [s, sh, hd] of [[0, shL, handL], [1, shR, handR]]) { const el = ik2(sh, hd, 0.36, 0.36, V3(s ? 0.6 : -0.6, -0.8, -0.3)); between(ATT.uarm[s], sh, el); between(ATT.farm[s], el, hd); ATT.hand[s].position.copy(hd); }
    // face: red with effort, grin, eyes pop at the knock, then looks at the car
    ATT.faceM.color.set('#f2c7a5').lerp(_c.set('#ff6e5a'), 0.7 * clamp(eff * 1.1 + (right && t > tStops && t < tGives ? 0.4 : 0)));
    const look = right && t > tHe - 0.3 ? sm01((t - tHe + 0.3) / 0.4) : 0;
    ATT.head.rotation.set(-0.42 + 0.35 * look - 0.06 * Math.sin(phi * 2) * eff, (t > tLook && right ? 0.0 : 0) + 0.2 * knock, 0.05 * Math.sin(phi) * eff);
    const pop = 1 + 0.45 * knock; ATT.eyes.forEach(([w, p], i) => { w.scale.set(pop, 1.1 * pop, 0.6 * pop); p.position.z = 0.29 + 0.02 * (pop - 1); p.scale.setScalar(1 + 0.25 * knock); });
    ATT.brows.forEach((b, i) => { b.position.y = 0.12 + 0.05 * knock - 0.02 * eff; b.rotation.z = (i ? 1 : -1) * (0.3 * eff - 0.2 * knock); });
    ATT.grin.scale.set(1 + 0.25 * eff, 1 - 0.3 * knock + 0.2 * eff, 1);
    // sweat drops
    if (eff > 0.4 || (right && t > tSweaty - 0.5 && t < tSo)) { const hw = ATT.head.getWorldPosition(V3()); for (let k = 0; k < 6; k++) { const ph = (t * 1.6 + k / 6) % 1; const a = hash(k + Math.floor(t * 1.6 + k / 6) * 7) * PI * 2; puff(hw.clone().add(V3(Math.cos(a) * (0.3 + ph * 0.5), 0.15 + ph * 0.3 - ph * ph * 0.9, Math.sin(a) * (0.3 + ph * 0.5))), 0.09, 0.9 * (1 - ph), '#8fd8ff'); } }
    // power sparks along the cable
    const flow = eff; for (let k = 0; k < SPARKS.length; k++) { const u = ((t * 0.9 + k / SPARKS.length) % 1); const sp = SPARKS[k]; sp.position.copy(CABLE_C.getPointAt(u)).add(V3(0, 0.12, 0)); sp.material.opacity = flow > 0.15 ? 0.85 * flow : 0; sp.visible = sp.material.opacity > 0.01; sp.scale.setScalar(0.45 + 0.2 * Math.sin(t * 20 + k)); } }
  // wind dust from the fast arm
  if (Math.abs(bs.rate) > 4 && hero.position.y < 3) for (let k = 0; k < 10; k++) { const ph = ((t * 1.3 + k / 10) % 1); puff(V3(PX - 3 + hash(k) * 5, 0.2 + ph * 0.6, AZ + 0.8 + ph * 3), 0.5 + ph, 0.25 * (1 - ph), '#e9dccb'); }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  scene.background.copy(BG);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && t > tCatch && t < tCatch + 0.3) ? 0.05 : (!right && Math.abs(t - tTouch - 0.05) < 0.2) ? 0.07 : (!right && Math.abs(t - tClonk) < 0.15) ? 0.04 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 0.8, 0))), att: project(ATT.head.localToWorld(V3(0, 0.45, 0))), tip: project(TIP.getWorldPosition(V3())), hub: project(ARMP.position.clone()),
    cable: project(CABLE_C.getPointAt(0.55).add(V3(0, 0.2, 0))), aer: project(hero.userData.bodyG.localToWorld(AER_TOP.clone().add(V3(0, -0.28, 0)))), disp: project(V3(9.6, 1.3, EZ + 0.55)), band: project(ATT.band2.position) };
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
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('LEAVING THE CAR PARK', '#1e5fd0', tLeaving - 0.3, tTicket - 0.15, 48); P_('TICKET IN', '#1e5fd0', tTicket - 0.1, tBeep - 0.1, 56);
    floatText('BEEP!', W / 2, 720, t, tBeep - 0.05, tThe1 + 0.1, 120, YEL, -0.08); P_('THE BARRIER GOES UP…', '#1e5fd0', tThe1 - 0.1, S('hook1').end + 0.25, 48); }
  if (!right) {
    P_('…OR NOT', '#e65100', tBut - 0.1, tGoes - 0.1, 60, iconWarn);
    P_('IT GOES ROUND', '#e65100', tGoes - 0.05, tLike - 0.1, 58, iconWarn);
    P_('BARRIER: WINDMILL MODE', RED, tLike - 0.05, tFaster - 0.1, 48, iconWarn);
    P_('FASTER AND FASTER', RED, tFaster - 0.05, tWhat - 0.15, 52, iconWarn);
    P_('TIME IT!', RED, tTime - 0.1, tWait - 0.1, 64);
    P_('WAIT FOR THE GAP…', RED, tWait - 0.05, tFull - 0.1, 54);
    P_('FULL THROTTLE!', RED, tFull - 0.05, tBad - 0.1, 58);
    P_('THE ARM CATCHES YOUR BUMPER', RED, tArm2 - 0.15, tClonk - 0.1, 42);
    floatText('CLONK!', W / 2, 760, t, tClonk - 0.05, tClonk + 0.6, 130, YEL, -0.08);
    P_('NOW YOU GO ROUND TOO', RED, tNow - 0.1, tRound2 - 0.1, 50);
    floatText('ROUND…', W / 2, 760, t, tRound2 - 0.05, WT('wrong2', 'round', 2) - 0.05, 110, YEL, -0.06);
    floatText('…AND ROUND…', W / 2, 760, t, WT('wrong2', 'round', 2) - 0.05, tRoundL - 0.05, 110, YEL, 0.06);
    floatText('…AND ROUND!', W / 2, 760, t, tRoundL - 0.05, S('wrong2').end + 0.3, 110, YEL, -0.06);
    ringAt(screen.hero, 80, tRound2 - 0.05, tLets - 0.15);
    P_('IT LETS GO', RED, tLets - 0.1, tFly - 0.1, 60);
    P_('OVER THE WHOLE TOWN', RED, tFly - 0.05, tAnd3 - 0.1, 52);
    ringAt(screen.hero, 70, tFly + 0.05, tAnd3 - 0.05);
    P_('BACK AT THE ENTRANCE', RED, tRight3 - 0.1, tTicket3 - 0.1, 50);
    P_('TICKET, PLEASE.', RED, tTicket3 - 0.05, tExamF - 0.2, 58);
    ringAt(screen.disp, 90, tTicket3, tExamF - 0.2);
  } else {
    P_('STOP', GREEN, tStop - 0.1, tHand - 0.15, 64, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tDont - 0.15, 58, iconCheck);
    P_('DON\'T TOUCH THE ARM', GREEN, tDont - 0.1, S('right2').end + 0.3, 52, iconCheck);
    P_('LOOK AT THE LITTLE BOOTH', GREEN, tLook - 0.1, tAttendant - 0.15, 48);
    P_('THE ATTENDANT…', GREEN, tAttendant - 0.1, tExercise - 0.1, 54);
    P_('…IS ON AN EXERCISE BIKE', GREEN, tExercise - 0.1, tPedalling - 0.15, 48);
    P_('PEDALLING LIKE MAD', '#e65100', tPedalling - 0.1, tAndB - 0.15, 54);
    P_('THE BIKE POWERS THE BARRIER', GREEN, tAndB - 0.1, S('right3').end + 0.3, 44);
    ringAt(screen.cable, 90, tPowers - 0.1, S('right3').end + 0.3);
    floatText('KNOCK KNOCK!', W / 2, 760, t, tKnock - 0.05, tHe + 0.3, 110, YEL, -0.06);
    P_('HE STOPS PEDALLING', GREEN, tHe - 0.05, tArm4 - 0.1, 52, iconCheck);
    P_('THE ARM SLOWS DOWN', GREEN, tArm4 - 0.05, tStops2 - 0.1, 52, iconCheck);
    P_('STOPS.', GREEN, tStops2 - 0.05, tLifts - 0.15, 64, iconCheck);
    P_('AND LIFTS. VERY POLITELY', GREEN, tLifts - 0.1, S('right4').end + 0.3, 46, iconCheck);
    bubble('PHEW!', screen.att, tSweaty - 0.1, tGives - 0.1, 64);
    P_('A SWEATBAND FOR YOUR CAR', GREEN, tGives - 0.1, t6 - 0.1, 46, iconHeart);
    P_('SWEATBAND ON YOUR AERIAL', GREEN, tSweat6 - 0.15, tExam - 0.2, 46, iconHeart);
    ringAt(screen.aer, 70, tSweat6 - 0.1, tExam - 0.2);
    ringAt(screen.band, 60, tSweatband - 0.3, tSweatband + 0.5, '#ffffff');
  }
}
window.dbg = { hero, ARMP, TIP, BK, LC, TH_C, fCatch, fRel, fStop };
console.warn('dbg', LC.toFixed(2), TH_C.toFixed(3), fCatch.toFixed(3), fRel.toFixed(3), fStop.toFixed(3), 'REL', REL.p.x.toFixed(1), REL.p.y.toFixed(1), REL.p.z.toFixed(1));
start(update, hud);
