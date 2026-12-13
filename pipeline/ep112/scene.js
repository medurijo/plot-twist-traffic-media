// Episode 107: A brand-new robot car park in the city – the robot parks your car for you. You drive onto the platform,
// the door closes, up you go... but you're still in the car.
// wrong: panic, honk, rev -> the robot panics too: it shuffles every car in the tower like a sliding puzzle, faster and
//        faster -> pop! pushed out at the very top, parked on the roof with the pigeons. Pick-up time: three years.
// right: engine off, handbrake, wave at the camera -> the robot leans in, blinks, a passenger? -> heart eye -> carries you
//        gently to the VIP space (best view in town) -> a little arm brings a coffee + biscuit -> back down like a butler,
//        ticket: VIP guest, free.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, smooth, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, blink, hemi, sun, asphaltTex,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, floatText, start, rr, aoPass, applyCam,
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
const tCity = WT('hook1', 'city'), tRobot = WT('hook1', 'robot'), tParks = WT('hook1', 'parks');
const tSo = WT('hook2', 'So'), tPlatform = WT('hook2', 'platform'), tDoor = WT('hook2', 'door'), tCloses = WT('hook2', 'closes'),
  tUp = WT('hook2', 'up'), tBut = WT('hook2', 'But'), tStill = WT('hook2', 'still'), tWhat = WT('hook2', 'What');
const tMost = WT('wrong1', 'Most'), tHonk = WT('wrong1', 'Honk'), tRev = WT('wrong1', 'Rev'), tGet = WT('wrong1', 'Get');
const tBad = WT('wrong2', 'Bad'), tNow = WT('wrong2', 'Now'), tPanics = WT('wrong2', 'panics'), tShuffles = WT('wrong2', 'shuffles'), tFaster = WT('wrong2', 'Faster');
const tUntil = WT('wrong3', 'Until'), tPop = WT('wrong3', 'pop'), tPushed = WT('wrong3', 'pushed'), tParked = WT('wrong3', 'Parked'),
  tPigeons = WT('wrong3', 'pigeons'), tPick = WT('wrong3', 'Pick'), tYears = WT('wrong3', 'years');
const tEngine = WT('right2', 'Engine'), tHand = WT('right2', 'Handbrake'), tWave = WT('right2', 'wave');
const t3 = S('right3').start, tLeans = WT('right3', 'leans'), tBlinks = WT('right3', 'Blinks'), tPass = WT('right3', 'passenger'), tEyeW = WT('right3', 'eye'), tHeart = WT('right3', 'heart');
const t4 = S('right4').start, tCarries = WT('right4', 'carries'), tVIP = WT('right4', 'VIP'), tBest = WT('right4', 'Best');
const t5 = S('right5').start, tArm = WT('right5', 'arm'), tCoffee = WT('right5', 'coffee'), tBiscuit = WT('right5', 'biscuit');
const t6 = S('right6').start, tBackD = WT('right6', 'back'), tButler = WT('right6', 'butler'), tTicket = WT('right6', 'Ticket'), tFree = WT('right6', 'Free');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- tower geometry ----------------
const CW = 5.4, RH = 3.3, NR = 7, ROOF = NR * RH, ZF = 3.4, XT = 2.5 * CW;
const cellP = (c, r) => V3(c * CW, r * RH, 0);
const HY = 3 * RH;

// ---------------- world ----------------
scene.background = new THREE.Color('#8ec2ef');
scene.fog = new THREE.Fog(new THREE.Color('#e9dccb'), 260, 1300);
hemi.groundColor = new THREE.Color('#8a8270');
const paveT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9c1b2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#a99f8e'; c.lineWidth = 3;
  for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 32 % 2) * 32; x < w; x += 64) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } }, true);
plane(-700, 700, -700, 700, L('#ffffff', { map: paveT }), 0, 4);
const roadM = L('#ffffff', { map: asphaltTex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
plane(-4.2, 4.2, 14, 700, roadM, 0.02, 8);       // approach road along z
plane(-700, 700, 22, 34, roadM, 0.021, 8);       // cross street
plane(-3.0, 3.0, ZF, 14.2, L('#77797e', { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0.025, 8); // driveway
{ const mk = L('#f5f5f5', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  for (let z = 38; z < 600; z += 7) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), mk); d.rotation.x = -PI / 2; d.position.set(0, 0.04, z); scene.add(d); }
  for (let x = -8; x <= 8; x += 1.6) { const d = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 5), mk); d.rotation.x = -PI / 2; d.position.set(x, 0.04, 19); if (Math.abs(x) < 4.3) scene.add(d); }
  // arrows on the driveway
  const aT = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(64, 10); c.lineTo(120, 90); c.lineTo(82, 90); c.lineTo(82, 246); c.lineTo(46, 246); c.lineTo(46, 90); c.lineTo(8, 90); c.closePath(); c.fill(); });
  const ar = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.4), L('#fff', { map: aT, transparent: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -4 })); ar.rotation.x = -PI / 2; ar.position.set(0, 0.05, 9.5); scene.add(ar); }

// city blocks
const winTex = (base, lit) => canvasTex(256, 256, (c, w, h) => { c.fillStyle = base; c.fillRect(0, 0, w, h); const R = rng(base.length * 7 + lit.length);
  for (let y = 12; y < h; y += 32) for (let x = 10; x < w; x += 30) { c.fillStyle = R() < 0.25 ? lit : '#3f5468'; c.fillRect(x, y, 18, 20); c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x, y, 18, 4); } }, true);
const BLD_COL = ['#e3c9a6', '#d9a77f', '#efe2c8', '#c98f6d', '#b9c3c9', '#f0d6b8', '#a8b59c', '#d7b892'];
const BLD_T = BLD_COL.map(c => winTex(c, '#ffe2a8'));
function bld(x, z, w, d, h, k) { const t = BLD_T[k % BLD_T.length].clone(); t.needsUpdate = true; t.repeat.set(Math.max(1, Math.round(w / 8)), Math.max(1, Math.round(h / 8))); t.wrapS = t.wrapT = THREE.RepeatWrapping;
  const m = L('#ffffff', { map: t }); const top = L('#8d8a84');
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [m, m, top, top, m, m]); b.position.set(x, h / 2, z); b.castShadow = true; b.receiveShadow = true; scene.add(b);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.6, d + 0.6), L('#f4efe6')); cap.position.set(x, h + 0.3, z); scene.add(cap); return b; }
{ const R = rng(1107); let k = 0;
  // flanking the tower
  bld(-30, -4, 24, 22, 31, k++); bld(31, -6, 24, 24, 19, k++); bld(-58, -8, 26, 30, 44, k++); bld(60, -10, 28, 26, 36, k++);
  // behind the tower
  for (let x = -90; x <= 90; x += 30) bld(x + (R() - 0.5) * 6, -38 - R() * 10, 24, 22, 24 + R() * 36, k++);
  // along the approach road (both sides) and beyond the cross street
  for (const s of [-1, 1]) for (let z = 46; z < 420; z += 24 + R() * 8) { const w = 14 + R() * 10; bld(s * (11 + w / 2 + R() * 3), z, w, 18 + R() * 4, 12 + R() * 30, k++); }
  for (const s of [-1, 1]) for (let x = 20; x < 220; x += 26 + R() * 8) { const w = 18 + R() * 8; bld(s * x + s * w / 2, 48 + R() * 4, w, 20, 14 + R() * 26, k++); }
  for (let i = 0; i < 40; i++) { const x = (R() - 0.5) * 900, z = 200 + R() * 500; if (Math.abs(x) < 30) continue; bld(x, z, 26 + R() * 20, 26 + R() * 20, 20 + R() * 60, k++); } }
// TV tower far away (landmark for the view)
{ const g = new THREE.Group(); g.position.set(-70, 0, 430); scene.add(g); const cm = L('#d9d4cb');
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 4.5, 150, 16), cm); sh.position.y = 75; g.add(sh);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(11, 24, 16), STD('#b9c2cc', { metalness: 0.5, roughness: 0.3 })); ball.position.y = 150; g.add(ball);
  const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.2, 40, 8), STD('#e53935')); sp.position.y = 180; g.add(sp); }
// street trees
{ const tr = [], cr = [];
  for (const s of [-1, 1]) for (let z = 66; z < 300; z += 14) tr.push([s * 7.6, z]);
  for (const x of [-19, -15, 15, 19]) tr.push([x, 11]);
  const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.18, 0.24, 3, 6), L('#6d4c33'), tr.length);
  const crown = new THREE.InstancedMesh(new THREE.SphereGeometry(1.9, 10, 8), L('#ffffff'), tr.length);
  tr.forEach(([x, z], i) => { _m.compose(_v.set(x, 1.5, z), _q.identity(), _s.set(1, 1, 1)); trunk.setMatrixAt(i, _m); _m.compose(_v.set(x, 4.2, z), _q.identity(), _s.set(1, 1.15, 1)); crown.setMatrixAt(i, _m); crown.setColorAt(i, _c.set(['#d98b2b', '#e0a63a', '#6f9a3a', '#c76f2a'][i % 4])); });
  trunk.castShadow = crown.castShadow = true; scene.add(trunk); scene.add(crown); }

// ---------------- the robot tower ----------------
const steelM = STD('#e7e9ec', { metalness: 0.3, roughness: 0.45 }), darkM = STD('#2c3138', { roughness: 0.8 }), yelM = STD('#ffc21a', { roughness: 0.4, metalness: 0.15 });
const stripeT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#ffc21a'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; for (let x = -64; x < w + 64; x += 48) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 24, 0); c.lineTo(x - 8, h); c.lineTo(x - 32, h); c.fill(); } }, true);
function signTex(lines, bg, fg, w = 1024, h = 300, border = true) { return canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); if (border) { c.strokeStyle = fg; c.lineWidth = 12; c.strokeRect(14, 14, w - 28, h - 28); }
  c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const n = lines.length; lines.forEach((l, i) => { c.font = `900 ${l[1]}px Inter`; c.fillText(l[0], w / 2, h * (i + 0.5) / n + 6, w - 60); }); }); }
{ const T = new THREE.Group(); scene.add(T);
  const add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; T.add(m); return m; };
  // back wall (dark inside) + side walls (cladding)
  const backT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#4a5260'; c.fillRect(0, 0, w, h); c.fillStyle = '#566071'; for (let x = 0; x < w; x += 32) c.fillRect(x, 0, 3, h); }, true); backT.repeat.set(6, 5);
  add(new THREE.BoxGeometry(2 * XT + 0.6, ROOF + 0.3, 0.3), L('#fff', { map: backT }), 0, (ROOF + 0.3) / 2, -ZF - 0.15);
  const cladT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d7dbe0'; c.fillRect(0, 0, w, h); c.fillStyle = '#bfc5cc'; for (let y = 0; y < h; y += 32) c.fillRect(0, y, w, 3); c.fillStyle = '#ffc21a'; c.fillRect(0, 120, w, 16); }, true); cladT.repeat.set(2, 6);
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.5, ROOF + 0.3, 2 * ZF + 0.3), L('#fff', { map: cladT }), s * (XT + 0.25), (ROOF + 0.3) / 2, 0);
  // floor slabs (not in the shaft) + roof
  const slabEdge = STD('#f3f4f6', { roughness: 0.5 });
  const ledM = new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false });
  for (let r = 1; r <= NR; r++) for (let c = -2; c <= 2; c++) { if (c === 0 && r < NR) continue; if (c === 0) continue;
    add(new THREE.BoxGeometry(CW, 0.3, 2 * ZF), L('#9aa0a8'), c * CW, r * RH - 0.15, 0);
    add(new THREE.BoxGeometry(CW, 0.36, 0.18), slabEdge, c * CW, r * RH - 0.15, ZF + 0.05);
    const led = new THREE.Mesh(new THREE.BoxGeometry(CW - 0.4, 0.05, 0.05), ledM); led.position.set(c * CW, r * RH - 0.33, ZF); T.add(led); led.userData.noAO = true; }
  // roof over the shaft: frame around the hatch
  for (const z of [-ZF + 0.2, ZF - 0.2]) add(new THREE.BoxGeometry(CW, 0.3, 0.4), L('#9aa0a8'), 0, ROOF - 0.15, z);
  add(new THREE.BoxGeometry(CW, 0.36, 0.18), slabEdge, 0, ROOF - 0.15, ZF + 0.05);
  // ground floor pallets bed + shaft pit
  add(new THREE.BoxGeometry(2 * XT, 0.05, 2 * ZF), L('#7d828a'), 0, 0.025, 0, false);
  // posts (front + back)
  for (let i = -2; i <= 3; i++) { const x = (i - 0.5) * CW; for (const z of [ZF, -ZF + 0.2]) add(new THREE.BoxGeometry(0.34, ROOF, 0.34), steelM, x, ROOF / 2, z); }
  // shaft guide rails (yellow)
  for (const s of [-1, 1]) for (const z of [ZF - 0.5, -ZF + 0.6]) add(new THREE.BoxGeometry(0.14, ROOF, 0.14), yelM, s * (CW / 2 - 0.28), ROOF / 2, z);
  // roof railing
  const rm = STD('#c9ced5', { metalness: 0.6 });
  for (let x = -XT; x <= XT + 0.01; x += 1.8) { add(new THREE.CylinderGeometry(0.04, 0.04, 1.0, 5), rm, x, ROOF + 0.5, ZF - 0.05); }
  { const r = add(new THREE.CylinderGeometry(0.05, 0.05, 2 * XT, 6), rm, 0, ROOF + 1.0, ZF - 0.05); r.rotation.z = PI / 2; }
  // sign on the roof
  const sT = signTex([['ROBO-PARK', 190]], '#16202c', '#ffc21a', 1024, 256);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(10.5, 2.6), STD('#fff', { map: sT, emissive: '#ffffff', emissiveMap: sT, emissiveIntensity: 0.35 })); sg.position.set(9.0, ROOF + 3.6, -ZF + 0.6); T.add(sg);
  for (const x of [5.0, 13.0]) add(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 6), rm, x, ROOF + 1.2, -ZF + 0.55);
  // entrance portal + sign
  const eT = signTex([['ENTRANCE  ↓', 130]], '#1565c0', '#ffffff', 1024, 220);
  const es = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.95), STD('#fff', { map: eT, emissive: '#ffffff', emissiveMap: eT, emissiveIntensity: 0.25 })); es.position.set(0, 3.0, ZF + 0.25); T.add(es);
  for (const s of [-1, 1]) { const st = add(new THREE.BoxGeometry(0.3, 3.4, 0.3), STD('#fff', { map: stripeT }), s * 2.45, 1.7, ZF + 0.15); }
}
// roll-up door of the entrance
const DOOR = new THREE.Group(); DOOR.position.set(0, 2.5, ZF + 0.32); scene.add(DOOR);
{ const dT = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#b8bec6'; c.fillRect(0, 0, w, h); c.fillStyle = '#9aa1aa'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 4); });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.5), STD('#fff', { map: dT, metalness: 0.4, roughness: 0.4 })); d.position.y = -1.25; DOOR.add(d); DOOR.userData.d = d;
  const bx = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.45, 0.4), darkM); bx.position.set(0, 0.2, 0); bx.castShadow = true; DOOR.add(bx); }
// hatch on the roof of the shaft
const HATCH = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * (CW / 2 - 0.05), ROOF, 0); scene.add(g);
  const f = new THREE.Mesh(new THREE.BoxGeometry(CW / 2 - 0.05, 0.2, 2 * ZF - 0.8), STD('#ffc21a', { roughness: 0.5 })); f.position.set(-s * (CW / 4 - 0.02), -0.1, 0); f.castShadow = true; g.add(f);
  const st = new THREE.Mesh(new THREE.PlaneGeometry(CW / 2 - 0.3, 2 * ZF - 1.2), L('#fff', { map: stripeT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); st.rotation.x = -PI / 2; st.position.set(-s * (CW / 4 - 0.02), 0.011, 0); g.add(st);
  g.userData.s = s; return g; });

// VIP box on the roof (above column -1)
const VIPX = -CW;
{ const g = new THREE.Group(); g.position.set(VIPX, ROOF, 0); scene.add(g);
  const gold = STD('#d4a537', { metalness: 0.85, roughness: 0.25 });
  const glassM = new THREE.MeshStandardMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const W2 = CW / 2 - 0.15, HH = 3.6, D2 = ZF - 0.1;
  for (const [x, z] of [[-W2, -D2], [W2, -D2], [-W2, D2], [W2, D2]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.14, HH, 0.14), gold); p.position.set(x, HH / 2, z); p.castShadow = true; g.add(p); }
  for (const z of [-D2, D2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2 * W2, 0.14, 0.14), gold); b.position.set(0, HH, z); g.add(b); }
  for (const x of [-W2, W2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 2 * D2), gold); b.position.set(x, HH, 0); g.add(b); }
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2, HH), glassM); back.position.set(0, HH / 2, -D2); back.userData.noAO = true; g.add(back);
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(2 * W2 - 0.3, 2 * D2 - 0.2), STD('#b3122e', { roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); carpet.rotation.x = -PI / 2; carpet.position.y = 0.02; carpet.receiveShadow = true; g.add(carpet);
  const vT = signTex([['VIP', 200]], '#111111', '#e8c25a', 512, 220);
  const vs = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), STD('#fff', { map: vT, emissive: '#ffffff', emissiveMap: vT, emissiveIntensity: 0.4 })); vs.position.set(0, HH + 0.75, D2); g.add(vs);
  // plants
  for (const s of [-1, 1]) { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.6, 12), gold); pot.position.set(s * (W2 - 0.5), 0.3, -D2 + 0.5); g.add(pot);
    for (let k = 0; k < 6; k++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 6), STD('#2e7d32')); lf.scale.set(0.5, 1.2, 0.3); lf.position.set(s * (W2 - 0.5) + Math.cos(k) * 0.25, 1.0 + 0.1 * k % 3, -D2 + 0.5 + Math.sin(k) * 0.25); lf.rotation.z = Math.cos(k * 2) * 0.6; g.add(lf); } }
}

// gantry rail for the robot along the top front
const RAILY = ROOF + 1.6, RAILZ = ZF + 1.3;
{ const r = new THREE.Mesh(new THREE.BoxGeometry(2 * XT + 6, 0.45, 0.45), yelM); r.position.set(0, RAILY, RAILZ); r.castShadow = true; scene.add(r);
  for (let x = -XT; x <= XT + 0.1; x += CW) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.25, RAILZ - ZF + 0.3), STD('#8d939b', { metalness: 0.6 })); b.position.set(x - CW / 2 + CW / 2, RAILY, (RAILZ + ZF) / 2); scene.add(b); } }

// ---------------- cars + pallets ----------------
const palletGeo = new THREE.BoxGeometry(2.9, 0.14, 5.4), palletM = STD('#6b717a', { metalness: 0.4, roughness: 0.5 });
const palEdgeM = L('#fff', { map: stripeT });
function makePallet() { const g = new THREE.Group(); const p = new THREE.Mesh(palletGeo, palletM); p.position.y = 0.07; p.receiveShadow = true; g.add(p);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 5.4), palEdgeM); e.position.set(s * 1.45, 0.08, 0); g.add(e); }
  scene.add(g); return g; }
const CAR_COLS = ['#d9dde2', '#7d838c', '#2b2f36', '#e8e2d3', '#3c4f6b', '#9aa3ad', '#5b6b4f', '#c9c0b0', '#4a4f57', '#f2f2f2', '#8a6f5a', '#2f4a5e', '#b7b2a8', '#56606b'];
const TILES = []; // {car, pal}
const INIT = new Map(); // cell key -> tile id
const key = (c, r) => (c + 2) * 10 + r;
for (let c = -2; c <= 2; c++) for (let r = 0; r < NR; r++) { if (c === 0) continue;
  const id = TILES.length; const car = makeCar(CAR_COLS[(id * 5 + 3) % CAR_COLS.length]); const pal = makePallet(); TILES.push({ car, pal }); INIT.set(key(c, r), id); }
const HERO_ID = TILES.length;
const hero = makeCar('#e3171c');
const heroPal = makePallet();
{ // turntable disc on the hero pallet
  const d = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.05, 32), STD('#ffc21a', { roughness: 0.5 })); d.position.y = 0.16; heroPal.add(d); }
INIT.set(key(0, 3), HERO_ID);

// driver inside the hero car
const DRV = new THREE.Group(); hero.add(DRV); DRV.position.set(-0.38, 0.5, 0.15); DRV.scale.setScalar(1.12);
const skinM = STD('#f0c39d', { roughness: 0.7 });
const DH = new THREE.Group(); DH.position.set(0, 0.72, 0); DRV.add(DH);
const DMOUTH = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.016, 6, 12, PI), STD('#5d1a1a')), DOM = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), STD('#4a1010'));
let DARM;
{ const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.36, 4, 10), STD('#2e6fd8')); torso.position.y = 0.3; DRV.add(torso);
  DH.add(new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), skinM));
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.178, 16, 10, 0, PI * 2, 0, PI / 2.2), STD('#5a3825')); hair.rotation.x = 0.35; DH.add(hair);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), STD('#ffffff')); e.position.set(s * 0.06, 0.03, -0.15); DH.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), STD('#111')); p.position.set(s * 0.06, 0.03, -0.18); DH.add(p); }
  DMOUTH.position.set(0, -0.07, -0.16); DMOUTH.rotation.set(0, PI, PI); DH.add(DMOUTH);
  DOM.scale.set(1, 1.3, 0.4); DOM.position.set(0, -0.08, -0.155); DH.add(DOM);
  DARM = new THREE.Group(); DARM.position.set(0.22, 0.5, 0); DRV.add(DARM);
  const a = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.42, 8), STD('#2e6fd8')); a.position.y = -0.21; DARM.add(a);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), skinM); h.position.y = -0.44; DARM.add(h);
  // steering wheel
  const sw = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 20), STD('#222')); sw.position.set(0, 0.42, -0.4); sw.rotation.x = -1.0; DRV.add(sw); }
const heroGlass = hero.userData.bodyG.children[1];
const glassDark = heroGlass.material, glassClear = new THREE.MeshStandardMaterial({ color: '#a9c7dd', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.3, depthWrite: false });
heroGlass.userData.noAO = true;

// ---------------- puzzle schedule (wrong) ----------------
const T_S0 = tShuffles - 0.15, T_S1 = tPop - 0.12;
const ROUNDS = []; // each: [[id, fromKey, toKey], ...]
const SNAP = [];   // cell of every tile before round k: array id -> key
{ const R = rng(4242);
  const occ = new Map(INIT); for (let c = -2; c <= 2; c++) for (let r = 0; r < NR; r++) if (!occ.has(key(c, r))) occ.set(key(c, r), -1);
  const cellOf = () => { const a = []; for (const [k, id] of occ) if (id >= 0) a[id] = k; return a; };
  const kc = k => [Math.floor(k / 10) - 2, k % 10];
  const nb = k => { const [c, r] = kc(k); return [[c + 1, r], [c - 1, r], [c, r + 1], [c, r - 1]].filter(([a, b]) => a >= -2 && a <= 2 && b >= 0 && b < NR).map(([a, b]) => key(a, b)); };
  const holes = () => [...occ].filter(([k, id]) => id < 0).map(([k]) => k);
  let heroK = key(0, 3); let round = 0;
  while (round < 70) {
    const moves = [], usedT = new Set(), usedH = new Set();
    const heroPhase = round >= 7;
    if (heroPhase) {
      const [hc, hr] = kc(heroK); if (hc === 0 && hr === NR - 1) break;
      const T = hc !== 0 ? key(hc - Math.sign(hc), hr) : key(hc, hr + 1);
      if (occ.get(T) < 0) { moves.push([HERO_ID, heroK, T]); usedT.add(HERO_ID); usedH.add(T); }
      else { // BFS from T outward over non-hero cells to the nearest hole; step that hole one cell towards T
        const prev = new Map([[T, null]]); const q = [T]; let found = null;
        while (q.length && !found) { const k = q.shift(); for (const n of nb(k)) { if (n === heroK || prev.has(n)) continue; prev.set(n, k); if (occ.get(n) < 0) { found = n; break; } q.push(n); } }
        if (found) { const nxt = prev.get(found); const id = occ.get(nxt); moves.push([id, nxt, found]); usedT.add(id); usedH.add(found); }
      }
    }
    for (const h of holes()) { if (usedH.has(h)) continue; const cand = nb(h).filter(n => { const id = occ.get(n); return id >= 0 && id !== HERO_ID && !usedT.has(id) && !moves.some(m => m[1] === n); });
      if (!cand.length || R() < 0.15) continue; const n = cand[Math.floor(R() * cand.length)]; const id = occ.get(n); moves.push([id, n, h]); usedT.add(id); usedH.add(h); }
    SNAP.push(cellOf()); ROUNDS.push(moves);
    for (const [id, a, b] of moves) { occ.set(a, -1); }
    for (const [id, a, b] of moves) { occ.set(b, id); if (id === HERO_ID) heroK = b; }
    round++;
  }
  SNAP.push(cellOf());
  console.warn('puzzle rounds', ROUNDS.length, 'hero at', heroK);
}
const NRD = ROUNDS.length;
const RT = [T_S0]; { const q = Math.pow(0.22, 1 / Math.max(1, NRD - 1)); let sum = 0; const d = []; for (let k = 0; k < NRD; k++) { d.push(Math.pow(q, k)); sum += d[k]; } for (let k = 0; k < NRD; k++) RT.push(RT[k] + d[k] / sum * (T_S1 - T_S0)); }
const keyPos = k => cellP(Math.floor(k / 10) - 2, k % 10);
function tilePos(id, t) {
  if (t <= T_S0) return keyPos(SNAP[0][id]);
  if (t >= T_S1) return keyPos(SNAP[NRD][id]);
  let k = 0; while (k < NRD - 1 && RT[k + 1] <= t) k++;
  const mv = ROUNDS[k].find(m => m[0] === id);
  if (!mv) return keyPos(SNAP[k][id]);
  const u = clamp((t - RT[k]) / ((RT[k + 1] - RT[k]) * 0.92)); return keyPos(mv[1]).lerp(keyPos(mv[2]), ease(u));
}

// ---------------- pigeons ----------------
function pigeon() {
  const g = new THREE.Group(); const gm = STD('#8b929c', { roughness: 0.8 }), nm = STD('#5f8a6e', { roughness: 0.5, metalness: 0.3 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), gm); body.scale.set(0.85, 0.8, 1.25); body.position.y = 0.42; g.add(body);
  const wing = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), STD('#a4aab3')); wing.scale.set(0.95, 0.55, 1.1); wing.position.set(0, 0.5, 0.06); g.add(wing);
  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.05, 0.35), STD('#4c525a')); tail.position.set(0, 0.42, 0.45); tail.rotation.x = -0.35; g.add(tail);
  const nk = new THREE.Group(); nk.position.set(0, 0.62, -0.22); g.add(nk);
  const neck = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 8), nm); neck.scale.set(1, 1.1, 1); nk.add(neck);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), gm); hd.position.set(0, 0.16, -0.05); nk.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.13, 6), STD('#e7d2b5')); bk.rotation.x = -PI / 2; bk.position.set(0, 0.14, -0.23); nk.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), STD('#ff8c1a')); e.position.set(s * 0.09, 0.2, -0.12); nk.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.02, 6, 5), STD('#111')); p.position.set(s * 0.11, 0.2, -0.14); nk.add(p);
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 5), STD('#e57373')); lg.position.set(s * 0.08, 0.11, 0); g.add(lg); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { nk }; g.scale.setScalar(1.35); scene.add(g); return g;
}
const PIG_SPOTS = [[3.3, 1.9, 0.4], [3.2, -1.7, 1.2], [7.6, 2.6, -0.6], [9.2, -0.6, 2.0], [10.9, 1.6, -1.2], [8.3, -2.4, 0.9]];
const PIGS = PIG_SPOTS.map(() => pigeon());
const PIGC = pigeon(); // flies onto the car roof

// ---------------- robot ----------------
const ROB = new THREE.Group(); scene.add(ROB);          // head (position/yaw/pitch set per frame)
const TROL = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.8, 1.1), yelM); TROL.castShadow = true; scene.add(TROL);
const MAST1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 1, 12), STD('#ffc21a', { roughness: 0.35 })); MAST1.castShadow = true; scene.add(MAST1);
const MAST2 = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 1, 12), STD('#9aa1aa', { metalness: 0.7, roughness: 0.3 })); MAST2.castShadow = true; scene.add(MAST2);
function eyeTex(kind) { return canvasTex(512, 512, (c, w, h) => {
  c.fillStyle = '#0d1420'; c.beginPath(); c.arc(256, 256, 256, 0, PI * 2); c.fill();
  const glow = (col, f) => { c.shadowColor = col; c.shadowBlur = 30; f(); c.shadowBlur = 0; };
  if (kind === 'calm' || kind === 'shock') { const r = kind === 'shock' ? 170 : 140, pr = kind === 'shock' ? 40 : 70;
    glow('#36d6ff', () => { c.strokeStyle = '#36d6ff'; c.lineWidth = 26; c.beginPath(); c.arc(256, 256, r, 0, PI * 2); c.stroke(); });
    c.fillStyle = '#36d6ff'; c.beginPath(); c.arc(256, 256, pr, 0, PI * 2); c.fill(); c.fillStyle = '#e8fbff'; c.beginPath(); c.arc(220, 215, kind === 'shock' ? 16 : 26, 0, PI * 2); c.fill(); }
  if (kind === 'happy') glow('#36d6ff', () => { c.strokeStyle = '#36d6ff'; c.lineWidth = 46; c.lineCap = 'round'; c.beginPath(); c.arc(256, 300, 120, PI * 1.15, PI * 1.85); c.stroke(); });
  if (kind === 'blink') glow('#36d6ff', () => { c.strokeStyle = '#36d6ff'; c.lineWidth = 34; c.lineCap = 'round'; c.beginPath(); c.moveTo(120, 262); c.lineTo(392, 262); c.stroke(); });
  if (kind === 'spiral') glow('#ff2a2a', () => { c.strokeStyle = '#ff3030'; c.lineWidth = 26; c.lineCap = 'round'; c.beginPath(); for (let a = 0; a < PI * 7; a += 0.05) { const r = 12 + a * 10.5; const x = 256 + Math.cos(a) * r, y = 256 + Math.sin(a) * r; a ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); });
  if (kind === 'question') glow('#36d6ff', () => { c.fillStyle = '#36d6ff'; c.font = '900 330px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 256, 276); });
  if (kind === 'heart') glow('#ff4f9a', () => { c.fillStyle = '#ff5ca8'; const x = 256, y = 280, r = 150; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.7, y - r * 1.4, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.6, y - r * 0.1, x, y + r); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.7)'; c.beginPath(); c.ellipse(196, 210, 30, 18, -0.6, 0, PI * 2); c.fill(); });
}); }
const EYE_T = Object.fromEntries(['calm', 'shock', 'happy', 'blink', 'spiral', 'question', 'heart'].map(k => [k, eyeTex(k)]));
const EYE_M = new THREE.MeshBasicMaterial({ map: EYE_T.calm, toneMapped: false });
const EYE = new THREE.Group(); let BEACON, BEACON_L, BOW, ARM, CUP;
{ const shp = new THREE.Shape(); const w = 2.3, h = 1.9, r = 0.55; shp.moveTo(-w / 2 + r, -h / 2); shp.lineTo(w / 2 - r, -h / 2); shp.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); shp.lineTo(w / 2, h / 2 - r); shp.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  shp.lineTo(-w / 2 + r, h / 2); shp.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); shp.lineTo(-w / 2, -h / 2 + r); shp.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(shp, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.18, bevelSize: 0.16, bevelSegments: 5, curveSegments: 10 }); g.translate(0, 0, -0.6);
  const body = new THREE.Mesh(g, STD('#ffc21a', { roughness: 0.35, metalness: 0.1 })); body.castShadow = true; ROB.add(body);
  const bez = new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.84, 0.14, 40), STD('#20252c', { roughness: 0.4, metalness: 0.4 })); bez.rotation.x = PI / 2; bez.position.z = 0.82; ROB.add(bez);
  EYE.position.z = 0.9; ROB.add(EYE);
  const scr = new THREE.Mesh(new THREE.CircleGeometry(0.68, 48), EYE_M); EYE.add(scr); scr.userData.noAO = true;
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.68, 32, 12, 0, PI * 2, 0, 0.5), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.12, roughness: 0.05, metalness: 0.3, depthWrite: false })); lens.rotation.x = PI / 2; lens.position.z = -0.6; lens.scale.set(1, 0.3, 1); lens.userData.noAO = true; // subtle glass dome
  EYE.add(lens);
  // ears / side lights
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.25, 20), STD('#30363f', { metalness: 0.5 })); e.rotation.z = PI / 2; e.position.set(s * 1.32, 0, 0); ROB.add(e);
    const l = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.06, 16), new THREE.MeshBasicMaterial({ color: '#36d6ff', toneMapped: false })); l.rotation.z = PI / 2; l.position.set(s * 1.47, 0, 0); ROB.add(l); }
  // top joint + beacon
  const j = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.3, 16), STD('#30363f', { metalness: 0.5 })); j.position.y = 1.12; ROB.add(j);
  BEACON = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#ff8a00', emissive: '#ff4000', emissiveIntensity: 0.2, roughness: 0.3 })); BEACON.position.set(0.7, 1.12, 0); ROB.add(BEACON);
  BEACON_L = new THREE.PointLight('#ff3a1a', 0, 18, 1.5); BEACON_L.position.set(0.7, 1.6, 0.6); ROB.add(BEACON_L);
  // bow tie (butler)
  BOW = new THREE.Group(); BOW.position.set(0, -1.05, 0.85); ROB.add(BOW);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), STD('#111111', { roughness: 0.5 })); c.rotation.z = s * PI / 2; c.position.x = s * 0.2; c.scale.set(1, 1, 0.35); BOW.add(c); }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), STD('#111')); BOW.add(knot);
  ROB.traverse(o => { if (o.isMesh) o.castShadow = true; });
  // coffee arm: shoulder at the head's right side; cup is a world object
  ARM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 8), STD('#9aa1aa', { metalness: 0.7, roughness: 0.3 })); ARM.castShadow = true; scene.add(ARM);
  CUP = new THREE.Group(); scene.add(CUP);
  const cm = STD('#ffffff', { roughness: 0.3 });
  const sau = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.04, 24), cm); CUP.add(sau);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.22, 20), cm); cup.position.y = 0.13; CUP.add(cup);
  const cof = new THREE.Mesh(new THREE.CircleGeometry(0.135, 20), STD('#6b3e1f')); cof.rotation.x = -PI / 2; cof.position.y = 0.235; CUP.add(cof);
  const hnd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), cm); hnd.position.set(0.17, 0.14, 0); CUP.add(hnd);
  const bis = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 16), STD('#d9a35a', { roughness: 0.9 })); bis.position.set(-0.17, 0.05, 0.08); bis.rotation.z = 0.2; CUP.add(bis);
  const claw = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 6, 16, PI), STD('#9aa1aa', { metalness: 0.7 })); claw.position.y = 0.32; claw.rotation.y = PI / 2; CUP.add(claw); CUP.userData.claw = claw;
  CUP.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- sprites ----------------
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const POOL = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff', add = false) { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); s.material.blending = add ? THREE.AdditiveBlending : THREE.NormalBlending; }
const heartT = canvasTex(128, 128, (c) => { c.fillStyle = '#ff5ca8'; const x = 64, y = 70, r = 40; c.beginPath(); c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.7, y - r * 1.4, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.6, y - r * 0.1, x, y + r); c.fill(); });
const HEARTS = Array.from({ length: 8 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartT, transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s; });

// ---------------- hero motion ----------------
const arrZ = mono([[0, 44], [tCity, 30], [tRobot, 20], [tParks + 0.3, 14], [tSo + 0.2, 9.5], [tPlatform + 0.35, 0.0]]);
const T_L0 = tUp - 0.2, T_L1 = tBut + 0.15;           // lift to row 3 + turntable
const T_HOP = T_S1, T_LAND = tPop + 0.62;            // pop out of the hatch
const P_TOP = cellP(0, NR - 1), P_ROOF = V3(CW, ROOF, 0.3);
const T_U0 = tCarries - 0.15, T_U1 = tVIP - 0.25, T_X1 = tBest - 0.1;     // right: up to the roof, slide into the VIP box
const T_B0 = t6 - 0.05, T_B1 = tBackD + 0.25, T_D1 = tButler + 0.35;     // right: back to the shaft, down
const T_O0 = tButler + 0.55, T_O1 = tTicket + 0.75;                        // drive out
function heroPose(t) {
  const right = isRight(t);
  if (t < tPlatform + 0.35 && !right) return { x: 0, y: 0, z: arrZ(t), h: 0, pal: V3(0, 0, 0), palH: 0, mode: 'drive' };
  if (!right || t < T_U0) {
    if (!right && t >= T_S0) {
      if (t < T_HOP) { const p = tilePos(HERO_ID, t); return { x: p.x, y: p.y, z: p.z, h: PI, pal: p, palH: PI, mode: 'tile' }; }
      const palK = P_TOP; // pallet stays in the top cell
      if (t < T_LAND) { const u = clamp((t - T_HOP) / (T_LAND - T_HOP)); const p = P_TOP.clone().lerp(P_ROOF, u); p.y = lerp(P_TOP.y, P_ROOF.y, u) + 9.5 * Math.sin(PI * u) * (1 - 0.15 * u) + (1 - u) * 0;
        return { x: p.x, y: p.y, z: p.z, h: PI, pitch: -2 * PI * ease(u), roll: 0.3 * Math.sin(PI * u), pal: palK, palH: PI, mode: 'fly' }; }
      const d = t - T_LAND; const b = Math.abs(Math.sin(d * 9)) * 0.55 * Math.exp(-d * 4.5);
      return { x: P_ROOF.x, y: P_ROOF.y + b, z: P_ROOF.z, h: PI + 0.25 * (1 - Math.exp(-d * 6)), pitch: 0.05 * Math.sin(d * 9) * Math.exp(-d * 4), pal: palK, palH: PI, mode: 'roof' };
    }
    const u = ease(clamp((t - T_L0) / (T_L1 - T_L0)));
    const y = u * HY, h = PI * ease(clamp((t - T_L0 - 0.2) / (T_L1 - T_L0 - 0.2)));
    return { x: 0, y, z: 0, h, pal: V3(0, y, 0), palH: h, mode: 'lift' };
  }
  // right branch after T_U0
  if (t < T_B0) { const uy = clamp((t - T_U0) / (T_U1 - T_U0)); const y = lerp(HY, ROOF, smooth(uy)); const x = lerp(0, VIPX, ease(clamp((t - T_U1) / (T_X1 - T_U1)))); return { x, y, z: 0, h: PI, pal: V3(x, y, 0), palH: PI, mode: 'carry' }; }
  if (t < T_O0) { const x = lerp(VIPX, 0, ease(clamp((t - T_B0) / (T_B1 - T_B0)))); const y = lerp(ROOF, 0, ease(clamp((t - T_B1) / (T_D1 - T_B1)))); return { x, y, z: 0, h: PI, pal: V3(x, y, 0), palH: PI, mode: 'carry' }; }
  const z = lerp(0, 11.5, ease(clamp((t - T_O0) / (T_O1 - T_O0)))); return { x: 0, y: 0, z, h: PI, pal: V3(0, 0, 0), palH: PI, mode: 'out' };
}
function doorOpen(t) { const right = isRight(t); if (!right) return 1 - ramp(t, tCloses - 0.25, tCloses + 0.6); return t < tButler ? 0 : ramp(t, tButler, tButler + 0.55); }
function hatchOpen(t) { const right = isRight(t); if (!right) return ramp(t, T_HOP - 0.25, T_HOP + 0.05) * (1 - ramp(t, T_LAND + 0.6, T_LAND + 1.2)); return Math.max(win(t, T_U0 + 0.5, T_U1 + 0.9, 0.5), win(t, T_B1 - 0.4, T_B1 + 1.0, 0.4)); }

// ---------------- robot motion ----------------
// returns {p, look (world point the eye looks at) | yaw, pitch, eye, shake}
const HP = { p: V3(), yaw: 0, pitch: 0, roll: 0, eye: 'calm', scale: 1 };
const lookYaw = (p, q) => Math.atan2(q.x - p.x, q.z - p.z);
const lookPitch = (p, q) => -Math.atan2(q.y - p.y, Math.hypot(q.x - p.x, q.z - p.z));
let HEROP = null;
function robot(t) {
  const right = isRight(t); const hp = HEROP; const carC = V3(hp.x, hp.y + 1.0, hp.z);
  let p, yaw = 0, pitch = 0, roll = 0, eye = 'calm', scale = 1;
  const bob = 0.08 * Math.sin(t * 2.3);
  if (!right && t < tSo - 0.2) { p = V3(3.5, 2.7 + bob, 6.2); const lk = V3(hp.x, 1.2, hp.z); yaw = lookYaw(p, lk) * 0.6; eye = t > tRobot - 0.1 ? 'happy' : 'calm'; pitch = t > tRobot && t < tParks + 0.8 ? 0.25 * Math.sin((t - tRobot) * 9) : 0; }
  else if (t < T_L0 && !right) { p = V3(3.5, 2.7 + bob, 6.2); const lk = V3(hp.x, 1.2, hp.z); yaw = lookYaw(p, lk); pitch = lookPitch(p, lk) * 0.5; eye = 'calm'; }
  else if (!right) {
    const base = V3(3.4, hp.y + 2.5 + bob, 5.6);
    if (t < T_L1 + 0.4) { p = V3(3.4, Math.max(2.7, hp.y + 2.5) + bob, 5.6); yaw = lookYaw(p, carC) * 0.8; pitch = 0.15; eye = 'calm'; }
    else if (t < tHonk - 0.05) { p = V3(3.4, HY + 2.5 + bob, 5.6); yaw = lerp(lookYaw(p, carC), 0.35, ramp(t, tBut, tBut + 0.5)); eye = 'happy'; }
    else if (t < tPanics - 0.1) { const j = Math.exp(-(t - tHonk) * 5) * 0.6; p = V3(3.4, HY + 2.5 + j + 0.4 * ramp(t, tHonk, tHonk + 0.2), 5.6); yaw = lerp(lookYaw(p, carC), 0.45, ramp(t, tBad - 0.25, tBad + 0.2)); pitch = 0.1; eye = 'shock'; scale = 1 + 0.08 * Math.exp(-(t - tHonk) * 4); }
    else if (t < T_S0 - 0.2) { p = V3(3.4 + 0.12 * Math.sin(t * 47), HY + 2.9 + 0.1 * Math.sin(t * 31), 5.6); yaw = 0.3 * Math.sin(t * 13); roll = 0.2 * Math.sin(t * 17); eye = 'spiral'; }
    else if (t < T_HOP + 0.5) { const u = ease(clamp((t - T_S0 + 0.2) / 0.6)); const fx = 16.2, fy = 11 + 6 * Math.sin((t - T_S0) * 3.1); p = V3(lerp(3.4, fx, u) + 0.15 * Math.sin(t * 41), lerp(HY + 2.9, fy, u), lerp(5.6, 6.2, u)); yaw = -0.35 + 0.35 * Math.sin(t * 11); roll = 0.25 * Math.sin(t * 15); eye = 'spiral'; }
    else { p = V3(16.2, lerp(11 + 6 * Math.sin((T_HOP + 0.5 - T_S0) * 3.1), ROOF + 1.6, ease(clamp((t - T_HOP - 0.5) / 1.2))), 6.2); yaw = -0.6 + 0.2 * Math.sin(t * 3); roll = 0.18 * Math.sin(t * 2.2); eye = 'spiral'; }
  } else {
    // right branch
    if (t < tLeans - 0.1) { p = V3(3.4, HY + 2.5 + bob, 5.6); yaw = lookYaw(p, carC); pitch = 0.12; eye = t > tWave + 0.2 ? 'calm' : 'happy'; if (t < T_L1 + 0.6) { yaw = 0.35; eye = 'happy'; } }
    else if (t < t4 + 0.1) { const u = ease(clamp((t - tLeans + 0.1) / 0.8)); p = V3(lerp(3.4, 0.55, u), lerp(HY + 2.5, HY + 1.75, u) + bob * 0.3, lerp(5.6, 4.1, u)); const drv = V3(0.38, HY + 1.3, 0.3);
      yaw = lerp(lookYaw(V3(3.4, 0, 5.6), carC), lookYaw(p, drv), u); pitch = lerp(0.12, lookPitch(p, drv), u) + 0.12 * u;
      eye = t < tBlinks - 0.05 ? 'calm' : t < tBlinks + 0.38 ? 'blink' : t < tPass - 0.05 ? 'calm' : t < tHeart - 0.15 ? 'question' : 'heart';
      if (eye === 'question') roll = 0.22 * smooth((t - tPass) / 0.3);
      if (eye === 'heart') scale = 1 + 0.06 * Math.max(0, Math.sin((t - tHeart) * 11)); }
    else if (t < T_B0) { const u = ease(clamp((t - t4 - 0.1) / 0.9)); const q = V3(hp.x + 3.0, hp.y + 2.4 + bob, 5.2); p = V3(lerp(0.55, q.x, u), lerp(HY + 1.75, q.y, u), lerp(4.1, q.z, u)); if (t > tVIP - 0.5) { const v = ease(clamp((t - tVIP + 0.5) / 0.8)); p.lerp(V3(VIPX + 3.1, ROOF + 2.3 + bob, 4.7), v); }
      yaw = lookYaw(p, carC) * 0.85; pitch = 0.15; eye = 'heart'; scale = 1 + 0.05 * Math.max(0, Math.sin(t * 7));
      if (t > t5 - 0.2) { eye = 'happy'; scale = 1; } }
    else if (t < T_O0) { const q = V3(hp.x + 3.2, Math.max(2.7, hp.y + 2.4) + bob, 5.4); p = q; yaw = 0.3; eye = 'happy'; }
    else { p = V3(3.4, 2.75 + bob, 7.0); const lk = V3(hp.x, 1.2, hp.z); yaw = lookYaw(p, lk); eye = 'happy';
      const bw = win(t, tTicket - 0.2, tFree + 0.6, 0.3); pitch = 0.55 * bw; if (t > tExam - 0.2) { eye = 'heart'; yaw = lerp(yaw, 0.2, ramp(t, tExam - 0.2, tExam + 0.4)); } }
  }
  Object.assign(HP, { p, yaw, pitch, roll, eye, scale });
}

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const HCam = (off, look, fov = 40) => () => [V3(HEROP.x + off[0], HEROP.y + off[1], HEROP.z + off[2]), V3(HEROP.x + look[0], HEROP.y + look[1], HEROP.z + look[2]), fov];
const DRVW = () => hero.localToWorld(V3(-0.38, 1.3, 0.12));
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, Ac([7.5, 2.4, 47], [0, 11.5, 0], 50)],
  [tRobot - 0.35, Ac([7.0, 2.7, 43], [0, 11.5, 0], 50)],
  ...cut(tRobot - 0.3, Ac([8.5, 3.4, 15.5], [3.2, 2.9, 6.0], 38)),
  [tSo - 0.15, Ac([8.2, 3.4, 15.0], [3.0, 2.9, 6.0], 38)],
  ...cut(tSo - 0.1, Ac([-4.5, 5.6, 21], [0, 1.4, 2.0], 42)),
  [tDoor - 0.2, Ac([-4.2, 5.4, 19], [0, 1.4, 1.5], 42)],
  ...cut(tDoor - 0.15, Ac([-6.0, 2.4, 13.5], [0.3, 1.8, 3.2], 40)),
  [T_L0, Ac([-5.8, 2.4, 13.2], [0.3, 1.8, 3.2], 40)],
  ...cut(T_L0 + 0.05, () => [V3(-10, 4 + HEROP.y * 0.55, 31), V3(0.5, HEROP.y + 1.5, 0), 42]),
  [tBut - 0.15, () => [V3(-10, 4 + HEROP.y * 0.55, 30), V3(0.5, HEROP.y + 1.5, 0), 42]],
  ...cut(tBut - 0.1, HCam([-1.0, 1.75, 10.5], [0.3, 1.2, 0.3], 21)),
  [tWhat - 0.15, HCam([-0.9, 1.75, 10.1], [0.3, 1.2, 0.3], 21)],
  ...cut(tWhat - 0.1, Ac([9, 9.5, 29], [1.5, 10.8, 0], 44)),
  [S('hook2').end + 0.6, Ac([8.7, 9.5, 28], [1.5, 10.8, 0], 44)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HCam([1.6, 2.0, 8.2], [0.3, 1.05, 0.5], 40)),
  [tBad - 0.1, HCam([1.5, 2.0, 7.9], [0.3, 1.05, 0.5], 40)],
  ...cut(tBad - 0.05, Ac([8.2, HY + 3.6, 17.0], [3.0, HY + 2.2, 5.6], 34)),
  [T_S0 - 0.15, Ac([8.0, HY + 3.6, 16.4], [3.0, HY + 2.2, 5.6], 34)],
  ...cut(T_S0 - 0.1, Ac([4.5, 12.5, 60], [1.2, 11.8, 0], 42)),
  [tUntil - 0.1, Ac([4.3, 13, 57], [1.2, 12.2, 0], 42)],
  ...cut(tUntil - 0.05, Ac([13, 31, 33], [3.0, 21.5, 0], 44)),
  [tParked - 0.15, Ac([12.6, 31, 32], [3.5, 21.8, 0], 44)],
  ...cut(tParked - 0.1, Ac([-1.0, ROOF + 4.6, 3.0], [6.6, ROOF + 0.3, -0.2], 44)),
  [tPick - 0.15, Ac([-0.8, ROOF + 4.6, 2.9], [6.6, ROOF + 0.3, -0.2], 44)],
  ...cut(tPick - 0.1, Ac([4.2, ROOF + 4.2, 8.6], [5.4, ROOF + 1.0, 0.3], 34)),
  [tRew0, Ac([4.3, ROOF + 4.2, 8.4], [5.4, ROOF + 1.0, 0.3], 34)],
  // right
  ...cut(tRew1, Ac([9, 9.5, 29], [1.5, 10.8, 0], 44)),
  [tEngine - 0.15, Ac([8.7, 9.5, 28], [1.5, 10.8, 0], 44)],
  ...cut(tEngine - 0.1, HCam([-1.6, 1.9, 9.0], [0.9, 1.25, 0.8], 42)),
  [tLeans - 0.2, HCam([-1.5, 1.9, 8.7], [0.9, 1.25, 0.8], 42)],
  ...cut(tLeans - 0.15, Ac([1.8, HY + 8.0, 9.5], [0.6, HY + 1.2, 1.4], 40)),
  [tBlinks - 0.2, Ac([1.8, HY + 7.8, 9.2], [0.6, HY + 1.2, 1.4], 40)],
  ...cut(tBlinks - 0.15, () => [DRVW(), ROB.position.clone(), 46]),
  [t4 - 0.1, () => [DRVW(), ROB.position.clone(), 46]],
  ...cut(t4 - 0.05, () => [V3(-14, 6 + HEROP.y * 0.75, 40), V3(HEROP.x * 0.6, HEROP.y + 1.4, 0), 42]),
  [tBest - 0.2, () => [V3(-14, 6 + HEROP.y * 0.75, 39), V3(HEROP.x * 0.6, HEROP.y + 1.4, 0), 42]],
  ...cut(tBest - 0.15, Ac([VIPX + 0.2, ROOF + 3.2, -2.9], [VIPX - 2, ROOF - 7, 60], 50)),
  [t5 - 0.1, Ac([VIPX + 0.3, ROOF + 3.25, -2.8], [VIPX - 2, ROOF - 6, 60], 50)],
  ...cut(t5 - 0.05, Ac([-11.0, ROOF + 2.7, 4.2], [-4.8, ROOF + 1.1, 0.6], 40)),
  [T_B0 - 0.1, Ac([-10.8, ROOF + 2.7, 4.1], [-4.8, ROOF + 1.1, 0.6], 40)],
  ...cut(T_B0 - 0.05, () => [V3(-11, 5 + HEROP.y * 0.7, 34), V3(HEROP.x * 0.6, HEROP.y + 1.4, 0), 42]),
  [T_O0 - 0.3, () => [V3(-11, 5 + HEROP.y * 0.7, 33), V3(HEROP.x * 0.6, HEROP.y + 1.4, 0), 42]],
  ...cut(T_O0 - 0.25, Ac([-6.8, 2.5, 21], [1.0, 1.9, 6.5], 42)),
  [tExam - 0.15, Ac([-6.5, 2.5, 20.5], [1.0, 1.9, 6.5], 42)],
  ...cut(tExam - 0.1, Ac([-3.8, 3.8, 24], [1.2, 2.6, 7.0], 46)),
  [TOTAL, Ac([-3.2, 3.6, 23], [1.2, 2.6, 7.0], 46)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}
const clearGlass = t => (t > tBut - 0.12 && t < tWhat - 0.08) || (t > S('wrong1').start - 0.12 && t < tBad - 0.03) || (t > tEngine - 0.12 && t < tLeans - 0.1) || (t > t5 - 0.07 && t < T_B0);
const povShot = t => isRight(t) && t > tBlinks - 0.15 && t < t4 - 0.05;

// ---------------- update ----------------
let screen = {};
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- stored cars ----
  TILES.forEach((T, id) => { const p = (!right && t > T_S0) ? tilePos(id, t) : keyPos(SNAP[0][id]);
    T.pal.position.copy(p); T.car.position.set(p.x, p.y + 0.14, p.z); T.car.rotation.set(0, PI, 0);
    const moving = !right && t > T_S0 && t < T_S1 + 0.1; T.car.position.y += moving ? 0.03 * Math.sin(t * 40 + id) : 0;
    blink(T.car, t + id * 0.13, !right && t > tShuffles && t < tRew0, !right && t > tShuffles && t < tRew0); });
  // ---- hero ----
  const hp = heroPose(t); HEROP = hp;
  heroPal.position.copy(hp.pal); heroPal.rotation.y = hp.palH;
  placeCar(hero, { x: hp.x, y: hp.y + (hp.mode === 'drive' ? 0 : 0.14), z: hp.z, h: hp.h, pitch: hp.pitch || 0, roll: hp.roll || 0 });
  if (hp.mode !== 'drive' && hp.mode !== 'out') { hero.userData.bodyG.rotation.set(0, 0, 0); hero.userData.prev = null; }
  if (!right && t > tHonk - 0.05 && t < tGet + 0.9) { hero.position.y += 0.06 * Math.abs(Math.sin((t - tHonk) * 18)) * (t < tRev + 0.6 ? 1 : 0.4); hero.userData.bodyG.rotation.x = t > tRev - 0.05 && t < tRev + 0.5 ? 0.05 * Math.sin((t - tRev) * 30) : 0; }
  hero.visible = !povShot(t);
  hero.updateMatrixWorld(true);
  heroGlass.material = clearGlass(t) ? glassClear : glassDark;
  const hl = hero.userData.hl; const honkFlash = !right && ((t > tHonk - 0.05 && t < tHonk + 0.5) || (t > tGet && t < tGet + 0.9 && Math.floor(t * 8) % 2 === 0));
  hl.emissiveIntensity = right && t > tEngine ? 0.05 : honkFlash ? 3 : 0.3;
  if (honkFlash) for (const s of [-1, 1]) puff(hero.localToWorld(V3(s * 0.6, 0.76, -2.35)), 1.3, 0.85, '#fff6c8', true);
  blink(hero, t, false, false);
  // driver
  { const U = { a: DARM }; DMOUTH.visible = true; DOM.visible = false; DH.rotation.set(0, 0, 0); DARM.rotation.set(0.4, 0, 0.25); DRV.visible = true;
    const shocked = !right && t > tBut - 0.1 && t < tRew0; if (shocked) { DMOUTH.visible = false; DOM.visible = true; }
    if (!right && t > tGet - 0.1 && t < tBad) { DARM.rotation.set(-2.6 + 0.4 * Math.sin(t * 16), 0, 0.3); DH.rotation.z = 0.2 * Math.sin(t * 12); }
    if (!right && t > tBut && t < tWhat) DH.rotation.y = 0.3 * Math.sin((t - tBut) * 4);
    if (right && t > tWave - 0.1 && t < tLeans) DARM.rotation.set(-2.7, 0, 0.3 + 0.45 * Math.sin((t - tWave) * 12));
    if (right && t > t5 + 1.0 && t < T_B0) DARM.rotation.set(-1.9, 0, 0.6); }
  // door + hatch
  { const o = doorOpen(t); DOOR.userData.d.scale.y = Math.max(0.001, 1 - o); DOOR.userData.d.position.y = -1.25 * (1 - o); DOOR.userData.d.visible = o < 0.995; }
  { const o = hatchOpen(t); HATCH.forEach(g => g.rotation.z = g.userData.s * o * 1.9); }
  // ---- robot ----
  robot(t);
  ROB.position.copy(HP.p); ROB.rotation.set(HP.pitch, HP.yaw, HP.roll, 'YXZ'); ROB.scale.setScalar(1);
  EYE.scale.setScalar(HP.scale); EYE_M.map = EYE_T[HP.eye]; EYE.rotation.z = HP.eye === 'spiral' ? -t * 9 : 0;
  BOW.visible = right && t > tButler - 0.1; if (BOW.visible) BOW.scale.setScalar(back(clamp((t - tButler + 0.1) / 0.35)));
  { const panic = !right && t > tPanics - 0.1 && t < tRew0; const on = panic && Math.floor(t * 6) % 2 === 0; BEACON.material.emissiveIntensity = on ? 3 : 0.2; BEACON_L.intensity = on ? 60 : 0; }
  ROB.updateMatrixWorld(true);
  { const top = ROB.localToWorld(V3(0, 1.25, 0)); const tr = V3(top.x, RAILY, RAILZ); TROL.position.set(top.x, RAILY - 0.1, RAILZ);
    const d = top.clone().sub(tr); const L_ = Math.max(0.3, d.length()); const dir = d.clone().normalize();
    MAST1.position.copy(tr).addScaledVector(dir, L_ * 0.25); MAST1.scale.set(1, L_ * 0.5, 1); MAST1.quaternion.setFromUnitVectors(V3(0, 1, 0), dir);
    MAST2.position.copy(tr).addScaledVector(dir, L_ * 0.5); MAST2.scale.set(1, L_, 1); MAST2.quaternion.setFromUnitVectors(V3(0, 1, 0), dir); }
  // ---- coffee ----
  CUP.visible = right && t > tArm - 0.4; ARM.visible = false;
  if (CUP.visible) { const sh = ROB.localToWorld(V3(-1.2, -0.5, 0.3)); const bon = hero.localToWorld(V3(0.25, 1.0, -1.55));
    const u = ease(clamp((t - tArm + 0.3) / 1.2)); const ret = clamp((t - tBiscuit - 0.3) / 0.6);
    const cp = sh.clone().lerp(bon, u); cp.y += 0.6 * Math.sin(PI * u); CUP.position.copy(u >= 1 ? bon : cp); CUP.rotation.set(0, 0.4, 0);
    CUP.userData.claw.visible = ret < 1;
    const hand = ret > 0 ? bon.clone().lerp(sh, ease(ret)) : CUP.position.clone(); hand.y += 0.32;
    if (ret < 1) { ARM.visible = true; const d = hand.clone().sub(sh); ARM.position.copy(sh).addScaledVector(d, 0.5); ARM.scale.set(1, d.length(), 1); ARM.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); }
    if (ret > 0) CUP.userData.claw.visible = false;
    if (u > 0.95) for (let k = 0; k < 4; k++) { const ph = (t * 0.7 + k / 4) % 1; puff(CUP.position.clone().add(V3(0.05 * Math.sin(ph * 9 + k), 0.3 + ph * 0.7, 0)), 0.12 + ph * 0.25, 0.45 * (1 - ph), '#ffffff'); } }
  // ---- hearts ----
  HEARTS.forEach((s, i) => { const a = tHeart - 0.1 + i * 0.12; const ph = (t - a) / 1.6; s.visible = right && ph > 0 && ph < 1 && t < t4 + 1.5;
    if (s.visible) { s.position.copy(ROB.localToWorld(V3((hash(i) - 0.5) * 2.4, 0.6 + ph * 2.2, 1.0))); s.scale.setScalar(0.45 * Math.sin(PI * ph) + 0.1); s.material.opacity = 1 - ph; } });
  // ---- pigeons ----
  PIGS.forEach((g, i) => { const [x, z, ry] = PIG_SPOTS[i]; let y = ROOF; const scare = !right ? Math.max(0, 1 - Math.abs(t - T_LAND - 0.2) / 0.5) : 0;
    y += scare * 0.6 * Math.abs(Math.sin((t - T_LAND) * 8 + i));
    g.position.set(x, y, z); g.rotation.y = ry + 0.3 * Math.sin(t * 0.8 + i) + (!right && t > T_LAND ? Math.atan2(CW - x, 0.3 - z) - ry - PI : 0) * 0.0;
    g.userData.nk.position.z = -0.22 + 0.06 * Math.sin(t * 7 + i * 1.7); g.userData.nk.rotation.x = 0.15 * Math.sin(t * 7 + i * 1.7); });
  { const start = V3(12.5, ROOF + 4, 2.5), seat = hero.localToWorld(V3(0, 1.62, 0.35)); const u = !right ? clamp((t - tPigeons + 0.6) / 0.9) : 0;
    PIGC.visible = !right ? t > tPigeons - 0.6 : false;
    if (PIGC.visible) { const p = start.clone().lerp(seat, ease(u)); p.y += 1.2 * Math.sin(PI * u); PIGC.position.copy(p); PIGC.rotation.set(0, u < 1 ? -PI / 2 + 0.6 : PI + 0.4 + 0.3 * Math.sin(t * 1.3), 0); PIGC.userData.nk.rotation.x = 0.2 * Math.sin(t * 8); } }
  // ---- dust / puffs ----
  if (!right && t > T_LAND - 0.05 && t < T_LAND + 0.8) for (let k = 0; k < 10; k++) { const ph = clamp((t - T_LAND) * 1.6 - hash(k) * 0.1); const a = hash(k + 5) * PI * 2; puff(V3(P_ROOF.x + Math.cos(a) * (1.4 + ph * 2), ROOF + 0.4 + ph, P_ROOF.z + Math.sin(a) * (2 + ph * 2)), 0.8 + ph * 1.6, 0.7 * (1 - ph), '#e8e2d8'); }
  if (!right && t > T_HOP - 0.1 && t < T_HOP + 0.5) for (let k = 0; k < 8; k++) { const ph = clamp((t - T_HOP + 0.1) * 2 - hash(k) * 0.1); const a = hash(k + 9) * PI * 2; puff(V3(Math.cos(a) * (2 + ph * 2), ROOF + 0.4 + ph * 1.5, Math.sin(a) * (2 + ph * 2)), 0.7 + ph * 1.5, 0.7 * (1 - ph), '#ffffff'); }
  // ---- camera ----
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.far = 4500; camera.updateProjectionMatrix();
  const shake = (!right && t > T_S0 && t < T_S1) ? 0.03 + 0.05 * clamp((t - T_S0) / (T_S1 - T_S0)) : (!right && Math.abs(t - T_LAND) < 0.25) ? 0.07 : (!right && t > tHonk && t < tHonk + 0.3) ? 0.04 : 0;
  if (povShot(t)) { camera.position.copy(c.p); camera.lookAt(c.l); sun.position.copy(c.l).add(V3(-80, 75, 90)); sun.target.position.copy(c.l); sun.target.updateMatrixWorld(); }
  else applyCam(c, t, shake);
  camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.8, 0))), drv: project(hero.localToWorld(V3(-0.38, 1.5, 0))), rob: project(ROB.localToWorld(V3(0, 1.3, 0))), robC: project(ROB.position.clone()), pig: project(PIGC.position.clone().add(V3(0, 1.0, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 540, H - 860);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function ticket(lines, a, b, col, ty = 1480) { const f = win(gT, a, b, 0.25); if (f <= 0) return; const k = back((gT - a) / 0.4);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, ty); ctx.rotate(-0.05); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 22; ctx.fillStyle = '#fffdf3'; rr(-330, -170, 660, 340, 18); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(-330, -170, 660, 90, [18, 18, 0, 0]); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = '900 48px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lines[0], 0, -124);
  ctx.fillStyle = '#111'; ctx.font = '900 58px Inter'; ctx.fillText(lines[1], 0, -10, 600); ctx.fillStyle = col; ctx.font = '900 66px Inter'; ctx.fillText(lines[2], 0, 92, 600);
  ctx.strokeStyle = '#bbb'; ctx.setLineDash([12, 10]); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-300, 40); ctx.lineTo(300, 40); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore(); }
function windscreen(t) { // driver POV frame
  ctx.save(); ctx.fillStyle = '#15181d';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 330); ctx.quadraticCurveTo(W / 2, 250, 0, 330); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(120, 330); ctx.lineTo(20, 1520); ctx.lineTo(0, 1520); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(W, 0); ctx.lineTo(W - 120, 330); ctx.lineTo(W - 20, 1520); ctx.lineTo(W, 1520); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1d2127'; ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, 1500); ctx.quadraticCurveTo(W / 2, 1420, W, 1500); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2a2f37'; ctx.lineWidth = 60; ctx.beginPath(); ctx.arc(W * 0.32, 1900, 330, PI * 1.15, PI * 1.85); ctx.stroke();
  ctx.fillStyle = '#20242a'; rr(W / 2 - 150, 300, 300, 80, 16); ctx.fill(); ctx.fillStyle = '#56606c'; rr(W / 2 - 135, 312, 270, 56, 10); ctx.fill();
  ctx.fillStyle = 'rgba(180,210,235,0.06)'; ctx.fillRect(0, 300, W, 1250);
  ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (povShot(t)) windscreen(t);
  if (t < S('hook2').start) { P_('BRAND-NEW ROBOT CAR PARK', '#1565c0', tCity - 0.5, tRobot - 0.3, 46); P_('ROBOT VALET PARKING', '#e6a100', tRobot - 0.2, S('hook1').end + 0.3, 52); }
  if (!right) {
    P_('DRIVE ONTO THE PLATFORM', '#1565c0', tSo + 0.1, tDoor - 0.2, 48);
    P_('THE DOOR CLOSES', RED, tDoor - 0.1, T_L0, 54, iconWarn);
    P_('UP YOU GO', '#e6a100', T_L0 + 0.1, tBut - 0.15, 58);
    P_('DRIVER: STILL INSIDE', RED, tBut - 0.05, tWhat - 0.15, 52, iconWarn);
    floatText('HONK!', W / 2 - 170, 700, t, tHonk - 0.05, tRev - 0.05, 120, YEL, -0.1);
    floatText('VROOM!', W / 2 + 170, 820, t, tRev - 0.05, tGet - 0.1, 110, '#ff7a1a', 0.1);
    bubble('GET ME OUT!', screen.drv, tGet - 0.1, tBad - 0.1, 54);
    P_('ROBOT: PANIC MODE', RED, tPanics - 0.15, T_S0 - 0.1, 52, iconWarn);
    P_('SLIDING PUZZLE MODE', '#e6a100', T_S0, tFaster - 0.15, 50);
    P_('FASTER AND FASTER', RED, tFaster - 0.1, tUntil - 0.1, 54);
    floatText('POP!', W / 2, 720, t, tPop - 0.08, tPushed + 0.5, 160, YEL, -0.08);
    P_('PARKED: ON THE ROOF', '#111111', tParked - 0.1, tPick - 0.15, 50);
    bubble('COO?', screen.pig, tPigeons + 0.2, tPick - 0.1, 54);
    ticket(['PARKING TICKET', 'PICK-UP TIME:', '3 YEARS'], tPick - 0.05, tRew0 - 0.6, RED);
  } else {
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHand - 0.15, 58, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tWave - 0.25, 58, iconCheck);
    P_('WAVE AT THE CAMERA', GREEN, tWave - 0.2, tLeans - 0.15, 52, iconHeart);
    P_('THE ROBOT LEANS IN', '#e6a100', tLeans - 0.1, tBlinks - 0.15, 50);
    floatText('BLINK', W / 2, 1380, t, tBlinks - 0.05, tPass - 0.15, 90, '#36d6ff', 0);
    bubble('A PASSENGER?', { x: W / 2, y: 820, ok: true }, tPass - 0.05, tHeart - 0.2, 54);
    P_('THE VIP SPACE', '#b3122e', tVIP - 0.25, tBest - 0.2, 56, iconHeart);
    P_('BEST VIEW IN TOWN', '#b3122e', tBest - 0.1, t5 - 0.1, 52, iconHeart);
    P_('A COFFEE. WITH A BISCUIT.', '#6b3e1f', tCoffee - 0.2, T_B0 - 0.1, 46, iconCheck);
    P_('BUTLER MODE', '#111111', tButler - 0.25, tTicket - 0.2, 56);
    ticket(['PARKING TICKET', 'VIP GUEST', 'FREE  €0.00'], tTicket - 0.1, tExam - 0.15, '#b3122e');
  }
}
window.dbg = { hero, ROB, HP, TILES, NRD };
start(update, hud);
