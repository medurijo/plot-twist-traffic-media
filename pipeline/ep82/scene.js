// Episode 77: Level crossing – the train is a thousand shopping trolleys, and it stops right on the crossing
// wrong: there's a gap! round the barrier and squeeze in -> click, click: one trolley in front, one behind,
//        the train starts again -> you're trolley No. 1001 -> chained up in the supermarket trolley bay, release: 1 euro
// right: stay behind the line, engine off -> the trolley in front of you has a blinking coin lock -> one euro from the
//        cup holder, flick it: ping, right in the slot -> click clack, the trolleys rattle off, happy as a train ->
//        the last one stops at your bumper, full of shopping (bananas, bread, a giant cake) + note: thank you, paid in full
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, makeWheel, applyCam, makeLandscape, blink,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, hemi, sun, SKY,
  asphaltMat, _m, _q, _v, _s, _c
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
scene.fog = new THREE.Fog(new THREE.Color('#cfe6f5'), 260, 1300);

// ---------------- timing ----------------
const tLevel = WT('hook1', 'Level'), tFlash = WT('hook1', 'flash'), tBarrier = WT('hook1', 'barrier'), tWait = WT('hook1', 'wait');
const tThen = WT('hook2', 'Then'), tNot = WT('hook2', 'not'), tThous = WT('hook2', 'thousand'), tTrol = WT('hook2', 'trolleys'), tStopsH = WT('hook2', 'stops'), tCross = WT('hook2', 'crossing'), tWhat = WT('hook2', 'What');
const tGap = WT('wrong1', 'gap'), tRound = WT('wrong1', 'Round'), tSqueeze = WT('wrong1', 'squeeze'), tQuick = WT('wrong1', 'Quick');
const tClick1 = WT('wrong2', 'Click'), tClick2 = WT('wrong2', 'Click', 1), tLove = WT('wrong2', 'love'), tOneF = WT('wrong2', 'One'), tBehind = WT('wrong2', 'behind'), tStarts = WT('wrong2', 'starts');
const tNumber = WT('wrong3', 'number'), tNextW = WT('wrong3', 'Next'), tSuper = WT('wrong3', 'supermarket'), tChained = WT('wrong3', 'Chained'), tRelease = WT('wrong3', 'Release'), tEuroW = WT('wrong3', 'euro');
const tStay = WT('right2', 'Stay'), tEngine = WT('right2', 'Engine'), tLook = WT('right2', 'Look'), tCoin = WT('right2', 'coin'), tBlink = WT('right2', 'blinking');
const tOpen = WT('right3', 'Open'), tOneR = WT('right3', 'One'), tWindow = WT('right3', 'Window'), tFlick = WT('right3', 'flick'), tPing = WT('right3', 'Ping'), tSlot = WT('right3', 'slot');
const tClickR = WT('right4', 'Click'), tClackR = WT('right4', 'Clack'), tRattle = WT('right4', 'rattle'), tHappy = WT('right4', 'Happy');
const tLast = WT('right5', 'last'), tStopsR = WT('right5', 'stops'), tBumper = WT('right5', 'bumper'), tFull = WT('right5', 'Full'), tBananas = WT('right5', 'Bananas'), tCake = WT('right5', 'cake');
const tNote = WT('right6', 'note'), tThank = WT('right6', 'thank'), tPaid = WT('right6', 'Paid');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world: road, track, crossing ----------------
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(-3.6, 3.6, -700, 700, roadM, 0.04, 6);
for (const x of [-3.3, 3.3]) plane(x - 0.08, x + 0.08, -700, 700, mk, 0.05, 4);
for (let z = 8; z < 700; z += 9) plane(-0.07, 0.07, z, z + 4.5, mk, 0.05, 2);
for (let z = -8; z > -700; z -= 9) plane(-0.07, 0.07, z - 4.5, z, mk, 0.05, 2);
// stop lines
plane(0.1, 3.4, 4.6, 4.95, mk, 0.05, 2); plane(-3.4, -0.1, -4.95, -4.6, mk, 0.05, 2);
// ballast + sleepers + rails
const ballT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8d8478'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { const v = 90 + Math.random() * 90 | 0; c.fillStyle = `rgb(${v},${v - 6},${v - 14})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, true);
ballT.repeat.set(200, 1);
{ const g = new THREE.Mesh(new THREE.PlaneGeometry(1400, 2.6), L('#fff', { map: ballT })); g.rotation.x = -PI / 2; g.position.set(0, 0.035, 0); g.receiveShadow = true; scene.add(g); }
const RAILZ = 0.31;
{ const list = []; for (let x = -260; x < 260; x += 0.9) if (Math.abs(x) > 3.8) list.push(x);
  const sl = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.08, 1.3), STD('#6d4c41'), list.length);
  list.forEach((x, i) => { _m.makeTranslation(x, 0.07, 0); sl.setMatrixAt(i, _m); }); sl.receiveShadow = true; scene.add(sl);
  const railM = STD('#9ea7ad', { metalness: 0.7, roughness: 0.3 });
  for (const z of [-RAILZ, RAILZ]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1400, 0.08, 0.07), railM); r.position.set(0, 0.1, z); r.receiveShadow = true; scene.add(r); }
  // rubber crossing panels
  const cp = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.06, 2.2), L('#55524e')); cp.position.set(0, 0.07, 0); cp.receiveShadow = true; scene.add(cp); }
makeLandscape({ seed: 77, trees: 1300, near: [0, 30, 160, 260],
  avoid: (x, z) => Math.abs(x) < 10 || Math.abs(z) < 9 || (Math.abs(x) < 70 && z < -270 && z > -410),
  fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 12 || Math.abs(z) < d / 2 + 10 || (Math.abs(x) < 80 + w / 2 && z < -260 && z > -420) });

// barriers (half barriers) + St Andrew's crosses with flashing lamps
const stripeT = canvasTex(512, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e53935'; c.fillRect(i * w / 8, 0, w / 8, h); } });
const BARR = [];
for (const [px, pz, dir] of [[4.25, 3.9, -1], [-4.25, -3.9, 1]]) {
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 1.1, 0.35), STD('#eeeeee')); post.position.set(px, 0.55, pz); post.castShadow = true; scene.add(post);
  const piv = new THREE.Group(); piv.position.set(px, 1.0, pz); scene.add(piv);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(3.95, 0.12, 0.08), L('#fff', { map: stripeT })); arm.position.x = dir * 2.0; arm.castShadow = true; piv.add(arm);
  BARR.push({ piv, dir });
  // cross + lamps on a mast just beside the post
  const mx = px + Math.sign(px) * 0.55;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3.4, 8), STD('#cfd8dc')); mast.position.set(mx, 1.7, pz); mast.castShadow = true; scene.add(mast);
  const crT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#e53935'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.fillRect(6, 6, w - 12, h - 12); c.fillStyle = '#e53935'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#fff'; c.fillRect(22, 22, w - 44, h - 44); });
  const ry = pz > 0 ? 0 : PI;
  for (const a of [0.6, -0.6]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.24), L('#fff', { map: crT, side: THREE.DoubleSide })); b.position.set(mx, 3.05, pz + (pz > 0 ? 0.08 : -0.08)); b.rotation.set(0, ry, a); scene.add(b); }
  const hb = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.36, 0.14), STD('#222')); hb.position.set(mx, 2.25, pz + (pz > 0 ? 0.08 : -0.08)); scene.add(hb);
  for (const s of [-1, 1]) { const m = new THREE.MeshBasicMaterial({ color: '#3a0a0a', toneMapped: false }); const l = new THREE.Mesh(new THREE.CircleGeometry(0.13, 18), m); l.position.set(mx + s * 0.3, 2.25, pz + (pz > 0 ? 0.16 : -0.16)); l.rotation.y = ry; scene.add(l); BARR[BARR.length - 1]['l' + (s > 0 ? 'R' : 'L')] = m; }
}

// ---------------- shopping trolley ----------------
const wireT = canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 6; for (let i = 0; i <= w; i += 26) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); } }, true);
const wireM = new THREE.MeshStandardMaterial({ color: '#a9b4bc', map: wireT, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.55, roughness: 0.35 });
const frameM = STD('#b8c1c8', { metalness: 0.6, roughness: 0.3 }), handleM = STD('#ffffff', { roughness: 0.4 }), blackM = STD('#1d1d1d'), plasM = STD('#e53935', { roughness: 0.4 });
const SC = 1.4;
const PARTS = [];
const part = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0, cast = true, wire = false) => { _m.compose(_v.set(x, y, z), _q.setFromEuler(new THREE.Euler(rx, ry, rz)), _s.set(1, 1, 1)); PARTS.push({ geo, mat, m: _m.clone(), cast, wire }); };
{ const BL = 1.0, BW = 0.6, Y0 = 0.45, Y1 = 1.0, HY = (Y1 - Y0);
  // wire panels (local forward = -x)
  part(new THREE.PlaneGeometry(BL, BW), wireM, 0, Y0, 0, -PI / 2, 0, 0, false, true);
  part(new THREE.PlaneGeometry(BL, HY), wireM, 0, Y0 + HY / 2, BW / 2, 0, 0, 0, false, true);
  part(new THREE.PlaneGeometry(BL, HY), wireM, 0, Y0 + HY / 2, -BW / 2, 0, 0, 0, false, true);
  part(new THREE.PlaneGeometry(BW, HY), wireM, -BL / 2, Y0 + HY / 2, 0, 0, PI / 2, 0, false, true);
  part(new THREE.PlaneGeometry(BW, HY), wireM, BL / 2, Y0 + HY / 2, 0, 0, PI / 2, 0, false, true);
  // rims
  const bx = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  for (const y of [Y0, Y1]) { part(bx(BL + 0.03, 0.03, 0.03), frameM, 0, y, BW / 2); part(bx(BL + 0.03, 0.03, 0.03), frameM, 0, y, -BW / 2); part(bx(0.03, 0.03, BW), frameM, BL / 2, y, 0); part(bx(0.03, 0.03, BW), frameM, -BL / 2, y, 0); }
  for (const x of [-BL / 2, BL / 2]) for (const z of [-BW / 2, BW / 2]) part(bx(0.03, HY, 0.03), frameM, x, Y0 + HY / 2, z);
  // handle (red plastic) + arms
  part(bx(0.07, 0.07, BW + 0.12), plasM, BL / 2 + 0.14, Y1 + 0.1, 0);
  for (const z of [-BW / 2, BW / 2]) part(bx(0.2, 0.03, 0.03), frameM, BL / 2 + 0.06, Y1 + 0.05, z, 0, 0, 0.45);
  // chassis + legs + castor wheels
  for (const z of [-0.22, 0.22]) part(bx(BL + 0.05, 0.035, 0.035), frameM, 0, 0.2, z);
  for (const x of [-0.42, 0.42]) for (const z of [-0.22, 0.22]) part(bx(0.03, 0.27, 0.03), frameM, x, 0.32, z);
  for (const x of [-0.42, 0.42]) for (const z of [-0.22, 0.22]) part(new THREE.CylinderGeometry(0.065, 0.065, 0.04, 14), blackM, x, 0.075, z, PI / 2, 0, 0);
  // red plastic corner bumpers on the front
  for (const z of [-BW / 2, BW / 2]) part(bx(0.08, 0.1, 0.08), plasM, -BL / 2, 0.22, z);
}
function makeTrolley() { const g = new THREE.Group(); const inner = new THREE.Group(); inner.scale.setScalar(SC); g.add(inner);
  PARTS.forEach(p => { const m = new THREE.Mesh(p.geo, p.mat); m.applyMatrix4(p.m); m.castShadow = p.cast; m.receiveShadow = true; if (p.wire) m.userData.noAO = true; inner.add(m); });
  scene.add(g); return g; }
// train layout
const SP = 2.1, KGAP = 24, NT = 70, GAPX = 4.5;
const XL0 = -6.9 - KGAP * SP;   // loco x when stopped
const KLOCK = KGAP + 2, KTAIL = NT - 1;
const offs = i => i * SP + (i > KGAP ? GAPX : 0);
const INST = PARTS.map(p => { const im = new THREE.InstancedMesh(p.geo, p.mat, NT); im.castShadow = p.cast; im.receiveShadow = true; im.frustumCulled = false; if (p.wire) im.userData.noAO = true; scene.add(im); return im; });
{ const cols = ['#e53935', '#1e88e5', '#43a047', '#fdd835', '#ff7043']; const hIdx = PARTS.findIndex(p => p.mat === plasM);
  PARTS.forEach((p, k) => { if (p.mat === plasM) for (let i = 0; i < NT; i++) INST[k].setColorAt(i, _c.set(cols[(hash(i * 7 + 1) * cols.length) | 0])); }); }
const _T = new THREE.Matrix4(), _I = new THREE.Matrix4(), _SC = new THREE.Matrix4().makeScale(SC, SC, SC);
function setTrolley(i, x, y, z, ry, roll, hide) {
  if (hide) _T.makeScale(0, 0, 0); else { _T.compose(_v.set(x, y, z), _q.setFromEuler(new THREE.Euler(roll, ry, 0, 'YXZ')), _s.set(1, 1, 1)); _T.multiply(_SC); }
  PARTS.forEach((p, k) => { _I.multiplyMatrices(_T, p.m); INST[k].setMatrixAt(i, _I); });
}
// specials: loco, lock trolley, tail trolley (full of shopping)
const LOCO = makeTrolley(), LOCK = makeTrolley(), TAIL = makeTrolley();
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const glowSp = (col, s, add = true) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
{ // loco: chimney, headlamp, cowcatcher, bell
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.75, 14), STD('#222')); ch.position.set(-0.45, 1.7, 0); LOCO.add(ch);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.16, 0.18, 14), STD('#222')); cap.position.set(-0.45, 2.12, 0); LOCO.add(cap);
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 1.1, 18), STD('#c62828', { metalness: 0.3, roughness: 0.35 })); boiler.rotation.z = PI / 2; boiler.position.set(-0.1, 1.05, 0); LOCO.add(boiler);
  const lamp = new THREE.Mesh(new THREE.CircleGeometry(0.15, 18), new THREE.MeshBasicMaterial({ color: '#fff8d0', toneMapped: false })); lamp.position.set(-0.67, 1.12, 0); lamp.rotation.y = -PI / 2; LOCO.add(lamp);
  const ring_ = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 20), STD('#ffd54f', { metalness: 0.7, roughness: 0.3 })); ring_.position.copy(lamp.position); ring_.rotation.y = PI / 2; LOCO.add(ring_);
  const cc = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 4), STD('#ffd54f', { metalness: 0.5 })); cc.rotation.z = PI / 2; cc.rotation.x = PI / 4; cc.position.set(-0.92, 0.25, 0); cc.scale.set(1, 1, 0.6); LOCO.add(cc);
  LOCO.userData.lampG = glowSp('#fff3c0', 0.6); LOCO.userData.lampG.position.set(-0.75, 1.12, 0); LOCO.add(LOCO.userData.lampG);
}
const SMOKE = Array.from({ length: 16 }, (_, i) => { const s = glowSp('#f5f5f5', 1, false); scene.add(s); return { s, k: hash(i + 5) }; });
// coin lock on the handle end (+z side), facing +z
const lockFaceT = canvasTex(128, 160, (c, w, h) => { c.fillStyle = '#ffca28'; c.fillRect(0, 0, w, h); c.fillStyle = '#5d4300'; c.font = '900 54px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1€', w / 2, 112); c.fillStyle = '#222'; c.fillRect(w / 2 - 30, 26, 60, 12); });
const lockBox = new THREE.Group(); LOCK.add(lockBox); lockBox.position.set(0.78, 1.55, 0.5);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.42, 0.16), [STD('#ffca28'), STD('#ffca28'), STD('#ffca28'), STD('#ffca28'), L('#fff', { map: lockFaceT }), STD('#ffca28')]); b.castShadow = true; lockBox.add(b); }
const LED = new THREE.MeshBasicMaterial({ color: '#ff1a1a', toneMapped: false });
{ const l = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), LED); l.position.set(0.11, 0.15, 0.085); lockBox.add(l); }
const ledG = glowSp('#ff3030', 0.5); ledG.position.set(0.11, 0.15, 0.13); lockBox.add(ledG);
// tail trolley: shopping
const SHOP = new THREE.Group(); TAIL.add(SHOP);
{ const s = 1 / 1; // in trolley-world units (trolley group is unscaled, inner scaled by SC)
  // giant cake (3 tiers) in the middle
  const cake = new THREE.Group(); cake.position.set(0.05, 1.45, 0); SHOP.add(cake);
  [[0.42, 0.34, '#f8bbd0'], [0.32, 0.3, '#ffffff'], [0.22, 0.28, '#f48fb1']].reduce((y, [r, h, c]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), STD(c, { roughness: 0.7 })); m.position.y = y + h / 2; m.castShadow = true; cake.add(m);
    const icing = new THREE.Mesh(new THREE.TorusGeometry(r, 0.035, 8, 24), STD('#fff59d')); icing.rotation.x = PI / 2; icing.position.y = y + h; cake.add(icing); return y + h; }, 0);
  for (let i = 0; i < 8; i++) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), STD('#d50000', { roughness: 0.3 })); const a = i / 8 * PI * 2; ch.position.set(Math.cos(a) * 0.38, 0.36, Math.sin(a) * 0.38); cake.add(ch); }
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), STD('#4fc3f7')); candle.position.y = 1.03; cake.add(candle);
  const flame = glowSp('#ffb300', 0.28); flame.position.y = 1.2; flame.material.opacity = 0.95; cake.add(flame);
  // bananas (bunch) front
  const banM = STD('#ffd600', { roughness: 0.5 });
  for (let i = 0; i < 4; i++) { const b = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.055, 8, 16, PI * 0.7), banM); b.position.set(-0.52, 1.35 + i * 0.02, -0.2 + i * 0.1); b.rotation.set(0.3, -PI / 2 + 0.2 * i, 0.6); b.castShadow = true; SHOP.add(b); }
  // bread: two baguettes + loaf
  const brM = STD('#c68642', { roughness: 0.8 });
  for (const [z, a] of [[0.25, 0.5], [0.33, 0.75]]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.75, 4, 10), brM); b.position.set(0.5, 1.55, z); b.rotation.z = a; b.castShadow = true; SHOP.add(b); }
  const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), brM); loaf.scale.set(1.3, 0.8, 0.9); loaf.position.set(-0.45, 1.25, 0.25); SHOP.add(loaf);
  // other groceries
  for (const [x, z, c, hgt] of [[0.45, -0.28, '#43a047', 0.4], [0.62, -0.1, '#1e88e5', 0.3], [-0.2, 0.32, '#ff7043', 0.25]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.22, hgt, 0.18), STD(c)); b.position.set(x, 1.2 + hgt / 2, z); SHOP.add(b); }
}
const noteT = canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.strokeStyle = '#90caf9'; c.lineWidth = 3; for (let y = 90; y < h; y += 56) { c.beginPath(); c.moveTo(20, y); c.lineTo(w - 20, y); c.stroke(); }
  c.fillStyle = '#c62828'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Inter'; c.fillText('THANK YOU!', w / 2, 120, w - 40); c.fillStyle = '#1b5e20'; c.font = '900 74px Inter'; c.fillText('PAID IN FULL', w / 2, 250, w - 40);
  c.fillStyle = '#e53935'; c.beginPath(); const x = w / 2, y = 330, r = 26; c.moveTo(x, y + r); c.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.7, y - r * 1.4, x, y - r * 0.45); c.bezierCurveTo(x + r * 0.7, y - r * 1.4, x + r * 1.6, y - r * 0.1, x, y + r); c.fill(); });
const NOTE = new THREE.Group(); SHOP.add(NOTE); NOTE.position.set(0.15, 2.95, 0.05);
{ const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), STD('#8d6e63')); stick.position.y = -0.45; NOTE.add(stick);
  const card = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.675), L('#fff', { map: noteT, side: THREE.DoubleSide })); card.position.y = 0.3; card.castShadow = true; NOTE.add(card); NOTE.userData.card = card; }

// ---------------- hero + car ----------------
const heroP = new THREE.Group(); scene.add(heroP);
const hero = makeCar('#1e88e5'); scene.remove(hero); heroP.add(hero); hero.position.y = -0.8;
const ud = hero.userData;
const hdL = [-0.6, 0.6].map(x => { const s = glowSp('#fff6c8', 0.9); s.position.set(x, 0.76, -2.3); ud.bodyG.add(s); return s; });
const OTHERS = ['#fdd835', '#43a047'].map(c => makeCar(c));
// coin
const COIN = new THREE.Group(); scene.add(COIN);
{ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.035, 24), STD('#ffc107', { metalness: 0.85, roughness: 0.25 })); c.rotation.x = PI / 2; COIN.add(c);
  const r = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 6, 24), STD('#bdbdbd', { metalness: 0.9, roughness: 0.2 })); COIN.add(r); }
const coinG = glowSp('#fff2a8', 0.9); scene.add(coinG);
const TRAIL = Array.from({ length: 14 }, (_, i) => { const s = glowSp('#ffd54f', 0.25); scene.add(s); return s; });

// ---------------- supermarket set (far away, z ~ -330) ----------------
const SMZ = -334, SMX = 0;
{ plane(-45, 45, -380, -295, roadM, 0.045, 10);
  for (let x = -40; x <= 40; x += 3) plane(x - 0.06, x + 0.06, -322, -316, mk, 0.05, 2);
  const bld = new THREE.Mesh(new THREE.BoxGeometry(60, 9, 14), L('#eceff1')); bld.position.set(0, 4.5, -385); bld.castShadow = true; bld.receiveShadow = true; scene.add(bld);
  const band = new THREE.Mesh(new THREE.BoxGeometry(60.2, 1.6, 14.2), L('#e53935')); band.position.set(0, 8.3, -385); scene.add(band);
  const sT = canvasTex(1024, 192, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e53935'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MEGAMART', w / 2, h / 2 + 8); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(16, 3), L('#fff', { map: sT })); sg.position.set(0, 11.3, -378); scene.add(sg);
  const sgb = new THREE.Mesh(new THREE.BoxGeometry(16.4, 3.4, 0.3), L('#b71c1c')); sgb.position.set(0, 11.3, -378.2); scene.add(sgb);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(24, 4.2), STD('#8fb3c9', { roughness: 0.1, metalness: 0.4 })); glass.position.set(0, 2.4, -377.95); scene.add(glass);
  // trolley shelter
  const roof = new THREE.Mesh(new THREE.BoxGeometry(14, 0.15, 3.6), STD('#2e7d32')); roof.position.set(SMX + 3.5, 2.75, SMZ - 0.4); roof.castShadow = true; scene.add(roof);
  for (const x of [SMX - 3.2, SMX + 10.2]) for (const z of [SMZ - 2, SMZ + 1.2]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.7, 8), STD('#9e9e9e')); p.position.set(x, 1.35, z); scene.add(p); }
  const tsT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1b5e20'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TROLLEY BAY', w / 2, h / 2 + 4); });
  const ts = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), L('#fff', { map: tsT, side: THREE.DoubleSide })); ts.position.set(SMX + 3.5, 3.45, SMZ + 1.3); scene.add(ts);
}
const BAY = Array.from({ length: 5 }, (_, i) => { const g = makeTrolley(); g.position.set(SMX + i * 0.62, 0, SMZ); return g; });
// chain from the last trolley's handle down to the car bumper + big coin lock
const BAYLOCK = new THREE.Group(); scene.add(BAYLOCK);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.6, 0.22), [STD('#ffca28'), STD('#ffca28'), STD('#ffca28'), STD('#ffca28'), L('#fff', { map: lockFaceT }), STD('#ffca28')]); BAYLOCK.add(b); }
const CHAIN = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12), STD('#cfd8dc', { metalness: 0.9, roughness: 0.25 })); scene.add(m); return m; });

// ---------------- motion ----------------
function mono(keys) {
  const n = keys.length, ts = keys.map(k => k[0]), vs = keys.map(k => k[1]), d = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  const m = [d[0]]; for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1]; let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
const CAR_X = 1.8, CAR_Z = 7.4;
const carIn = mono([[0, CAR_Z + 30], [tBarrier - 0.2, CAR_Z + 1.2], [tBarrier + 0.6, CAR_Z]]);
// hook arrival: loco offset A (to +x) -> 0
const arrive = mono([[0, 175], [tThen - 0.4, 128], [tStopsH - 0.5, 4], [tStopsH + 0.35, 0]]);
// wrong: drive round the barrier into the gap
const wT0 = tRound - 0.15, wT1 = tQuick + 0.55;
const wx = mono([[wT0, CAR_X], [wT0 + 0.5, 1.3], [wT0 + 1.0, -0.9], [wT0 + 1.5, -1.9], [wT0 + 1.95, -2.5], [wT1, -3.6]]);
const wz = mono([[wT0, CAR_Z], [wT0 + 0.5, 6.4], [wT0 + 1.0, 4.4], [wT0 + 1.5, 2.3], [wT0 + 1.95, 0.6], [wT1, 0.0]]);
const shF = t => isRight(t) ? 0 : 0.3 * ramp(t, tClick1 - 0.12, tClick1 + 0.02);
const shR = t => isRight(t) ? 0 : -0.3 * ramp(t, tClick2 - 0.12, tClick2 + 0.02);
const Dw = mono([[tStarts - 0.3, 0], [tStarts + 1.3, 6], [tRew0 + 1, 6 + 9 * (tRew0 + 1 - tStarts - 1.3)]]);
// right
const Dr = mono([[tRattle - 0.5, 0], [tRattle + 0.6, 4], [tRattle + 2.3, 48], [tLast + 0.6, 135], [TOTAL, 135 + 30 * (TOTAL - tLast - 0.6)]]);
const tTailStop = tStopsR + 0.2;
const tailX = mono([[tRattle - 0.5, offs(KTAIL) + XL0], [tRattle + 0.6, offs(KTAIL) + XL0 - 4], [tRattle + 2.3, offs(KTAIL) + XL0 - 44], [tTailStop - 1.1, CAR_X + 1.4], [tTailStop - 0.6, CAR_X]]);
const tailZ = mono([[tTailStop - 0.6, 0], [tTailStop + 0.6, CAR_Z - 2.2 - 0.95]]);
const trainD = t => { if (t < tBarrier + 2) return -arrive(t); if (!isRight(t)) return Dw(t); return Dr(t); };

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HeroW = (off, lookOff, fov = 40) => t => { const p = heroP.position; return [V3(p.x + off[0], p.y + off[1], p.z + off[2]), V3(p.x + lookOff[0], p.y + lookOff[1], p.z + lookOff[2]), fov]; };
const LocoW = (off, lk, fov = 40) => t => { const x = LOCO.position.x; return [V3(x + off[0], off[1], off[2]), V3(x + lk[0], lk[1], lk[2]), fov]; };
const LockP = V3(CAR_X + 0.78, 1.55, 0.5);
const camKeys = [
  [0.0, HeroW([1.0, 2.5, 9.5], [-0.6, 1.4, -12], 42)],
  [tThen - 0.15, HeroW([0.9, 2.4, 8.6], [-0.6, 1.4, -12], 42)],
  ...cut(tThen - 0.1, LocoW([-7.0, 2.6, 4.8], [0.5, 1.5, 0], 42)),
  [tThous - 0.2, LocoW([-6.2, 2.4, 4.4], [0.5, 1.5, 0], 42)],
  ...cut(tThous - 0.15, Ac([-1.0, 1.5, -3.3], [4, 1.1, 0], 50)),
  [tStopsH - 0.2, Ac([-1.2, 1.5, -3.2], [4, 1.1, 0], 50)],
  ...cut(tStopsH - 0.15, Ac([3.4, 5.6, 17.5], [-1.8, 0.6, -0.5], 42)),
  [S('hook2').end + 0.4, Ac([3.2, 5.4, 16.5], [-1.8, 0.6, -0.5], 42)],
  // wrong
  [tRound - 0.3, Ac([3.0, 5.2, 16.0], [-1.8, 0.6, -0.5], 42)],
  ...cut(tRound - 0.25, Ac([-11, 7.5, 12], [-1.5, 0.6, 2.2], 42)),
  [tClick1 - 0.35, Ac([-11, 7.2, 11], [-2.5, 0.6, 1.2], 42)],
  ...cut(tClick1 - 0.3, Ac([-3.5, 4.2, 13.5], [-3.6, 0.8, 0], 50)),
  [tStarts - 0.3, Ac([-3.4, 4.0, 12.8], [-3.6, 0.8, 0], 44)],
  ...cut(tStarts - 0.25, HeroW([0.6, 2.6, 10.5], [0, 0.6, 0], 46)),
  [tSuper - 0.15, HeroW([-0.4, 2.8, 9.5], [0, 0.6, 0], 46)],
  ...cut(tSuper - 0.1, Ac([SMX + 14, 4.5, SMZ + 18], [SMX + 3, 3.4, SMZ - 4], 44)),
  [tChained - 0.3, Ac([SMX + 13, 4.2, SMZ + 16.5], [SMX + 3.5, 3.0, SMZ - 4], 44)],
  ...cut(tChained - 0.25, Ac([SMX + 0.8, 2.4, SMZ + 6.2], [SMX + 4.0, 1.0, SMZ], 42)),
  [tRew0, Ac([SMX + 1.1, 2.3, SMZ + 5.6], [SMX + 4.0, 1.0, SMZ], 42)],
  // right
  ...cut(tRew1, Ac([3.2, 5.4, 16.5], [-1.8, 0.6, -0.5], 42)),
  ...cut(tEngine - 0.2, HeroW([1.0, 2.5, 8.8], [-0.4, 1.3, -10], 42)),
  [tLook - 0.1, HeroW([0.9, 2.4, 8.2], [-0.4, 1.3, -10], 42)],
  ...cut(tLook - 0.05, Ac([LockP.x + 0.4, 1.9, 3.6], [LockP.x - 0.2, 1.4, 0.4], 40)),
  [tOpen - 0.2, Ac([LockP.x + 0.3, 1.85, 3.1], [LockP.x - 0.2, 1.4, 0.4], 40)],
  ...cut(tOpen - 0.15, Ac([-1.6, 2.0, 2.2], [CAR_X - 0.6, 1.2, CAR_Z - 0.8], 44)),
  [tFlick - 0.25, Ac([-1.7, 2.0, 2.4], [CAR_X - 0.6, 1.25, CAR_Z - 0.8], 44)],
  ...cut(tFlick - 0.2, Ac([-0.6, 4.4, 13.5], [2.2, 1.8, 2.6], 40)),
  [tPing - 0.12, Ac([-0.5, 4.3, 13.0], [2.3, 1.8, 2.2], 40)],
  ...cut(tPing - 0.08, Ac([LockP.x + 0.35, 1.8, 2.7], [LockP.x - 0.15, 1.45, 0.4], 40)),
  [tRattle - 0.4, Ac([LockP.x + 0.3, 1.8, 2.5], [LockP.x - 0.15, 1.45, 0.4], 40)],
  ...cut(tRattle - 0.35, Ac([5, 5.5, 15], [-5, 0.8, 0], 46)),
  [tLast - 0.4, Ac([4.6, 5.8, 15.5], [-4, 0.8, 0], 46)],
  ...cut(tLast - 0.35, HeroW([1.6, 3.6, 8.5], [0, 1.0, -8], 44)),
  [tFull - 0.3, HeroW([1.5, 3.4, 8.0], [0, 1.0, -7], 44)],
  ...cut(tFull - 0.25, Ac([CAR_X + 3.4, 3.1, CAR_Z - 0.6], [CAR_X, 1.6, CAR_Z - 3.2], 44)),
  [tNote - 0.3, Ac([CAR_X + 3.2, 3.2, CAR_Z - 0.9], [CAR_X, 1.7, CAR_Z - 3.2], 44)],
  ...cut(tNote - 0.25, Ac([CAR_X + 3.0, 3.9, CAR_Z - 2.6], [CAR_X, 3.25, CAR_Z - 3.2], 45)),
  [S('right6').end + 0.3, Ac([CAR_X + 2.7, 3.85, CAR_Z - 2.7], [CAR_X, 3.25, CAR_Z - 3.2], 45)],
  ...cut(S('right7').start - 0.1, HeroW([3.0, 3.4, 4.0], [-0.5, 1.4, -4], 44)),
  [TOTAL, HeroW([6, 10, 13], [-0.5, 1, -6], 46)],
];
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {};
let spin = 0, prevPos = null;
const atSuper = t => !isRight(t) && t > tSuper - 0.12;
function update(t) {
  const right = isRight(t);
  // ---- barriers + lamps ----
  const down = ramp(t, tBarrier - 0.1, tBarrier + 0.9) * (right ? 1 - ramp(t, tTailStop - 1.6, tTailStop - 0.7) : 1);
  BARR.forEach(b => { b.piv.rotation.z = (b.dir < 0 ? -1 : 1) * (PI / 2 * 0.92) * (1 - down); });
  const lampsOn = t > tFlash - 0.1 && down > 0.02; const ph = Math.floor((t - tFlash) * 2.4) % 2;
  BARR.forEach(b => { b.lL.color.set(lampsOn && ph === 0 ? '#ff2a2a' : '#3a0a0a'); b.lR.color.set(lampsOn && ph === 1 ? '#ff2a2a' : '#3a0a0a'); });
  // ---- train ----
  const D = trainD(t);
  const moving = (t > tThen - 1 && t < tStopsH + 0.4) || (!right && t > tStarts - 0.3) || (right && t > tRattle - 0.5);
  const happy = right && t > tHappy - 0.3;
  const sf = shF(t), sr = shR(t);
  for (let i = 0; i < NT; i++) {
    let x = XL0 + offs(i) - D + (i <= KGAP ? sf : sr);
    let y = 0.1, roll = 0;
    if (moving) { y += 0.03 * Math.abs(Math.sin(t * 23 + i * 1.7)); roll = 0.03 * Math.sin(t * 17 + i * 2.3); }
    if (happy) { const hp = Math.max(0, Math.sin(t * 9 - i * 0.55)); y += 0.35 * hp * hp; roll += 0.08 * Math.sin(t * 9 - i * 0.55); }
    const hide = i === 0 || i === KLOCK || i === KTAIL || Math.abs(x) > 330;
    setTrolley(i, x, y, 0, 0, roll, hide);
    if (i === 0) { LOCO.position.set(x, y, 0); LOCO.rotation.set(roll, 0, 0); }
    if (i === KLOCK) { LOCK.position.set(x, y, 0); LOCK.rotation.set(roll, 0, 0); }
    if (i === KTAIL) {
      if (right && t > tRattle + 2.3) { const xx = tailX(t), zz = tailZ(t); TAIL.position.set(xx, 0.1 + (t < tTailStop - 0.6 ? 0.03 * Math.abs(Math.sin(t * 23)) : 0), zz); TAIL.rotation.set(0, (PI / 2) * ease((t - tTailStop + 0.7) / 1.0), 0); }
      else { TAIL.position.set(x, y, 0); TAIL.rotation.set(roll, 0, 0); }
    }
  }
  INST.forEach(im => { im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; });
  SHOP.visible = right;
  // loco smoke + lamp
  LOCO.userData.lampG.material.opacity = 0.8;
  SMOKE.forEach(p => { const age = (t * 1.3 + p.k) % 1; const on = moving || t < tStopsH + 2; p.s.visible = on && Math.abs(LOCO.position.x) < 200; if (!p.s.visible) return;
    const happyPuff = happy ? 1.6 : 1;
    p.s.position.set(LOCO.position.x - 0.45 + age * 2.5 * (moving ? 1 : 0.2), 2.35 + age * 2.6, (p.k - 0.5) * 0.6 * age); p.s.scale.setScalar((0.35 + age * 1.6) * happyPuff); p.s.material.opacity = 0.65 * (1 - age); });
  // lock LED
  const unlocked = right && t > tPing + 0.05;
  const blinkOn = Math.floor(t * 3.2) % 2 === 0;
  LED.color.set(unlocked ? '#22ff44' : (blinkOn ? '#ff1a1a' : '#4a0000'));
  ledG.material.color.set(unlocked ? '#30ff60' : '#ff3030'); ledG.material.opacity = unlocked ? 0.9 : (blinkOn ? 0.9 : 0);
  lockBox.rotation.x = unlocked ? -0.25 * win(t, tClickR - 0.1, tClackR + 0.4, 0.1) : 0;
  // ---- hero ----
  let hx = CAR_X, hz = carIn(t), hh = 0;
  if (!right && t >= wT0) { if (t < wT1) { hx = wx(t); hz = wz(t); const dx = wx(t + 0.03) - hx, dz = wz(t + 0.03) - hz; hh = Math.atan2(-dx, -dz); } else { hx = -3.6; hz = 0; hh = PI / 2; } }
  if (!right && t >= wT1) { hx = -3.6 - Dw(t); hh = PI / 2; }
  if (t < wT0 || right) hz = t < tBarrier + 0.6 ? carIn(t) : CAR_Z;
  if (atSuper(t)) { hx = SMX + 4 * 0.62 + 0.87 + 0.15 + 2.2; hz = SMZ; hh = PI / 2; }
  heroP.position.set(hx, 0.8, hz); heroP.rotation.set(0, hh, 0); heroP.updateMatrixWorld(true);
  OTHERS.forEach((c, k) => { c.position.set(CAR_X, 0, Math.max(carIn(t), CAR_Z) + 6.4 * (k + 1)); });
  if (prevPos) { const d = heroP.position.distanceTo(prevPos); if (d < 3) spin -= d / 0.34; }
  prevPos = heroP.position.clone(); ud.wheels.forEach(w => w.rotation.x = spin);
  const lights = (!right && !atSuper(t)) || (right && t < tEngine); hdL.forEach(s => s.material.opacity = lights ? 0.5 : 0); ud.hl.emissiveIntensity = lights ? 1.0 : 0.15;
  // ---- coin ----
  const c0 = tOneR - 0.15, c1 = tFlick - 0.05, c2 = tPing - 0.02;
  const coinOn = right && t > c0 && t < tPing + 0.25;
  COIN.visible = coinOn; coinG.visible = coinOn; TRAIL.forEach(s => s.visible = false);
  if (coinOn) { const A = V3(CAR_X - 1.15, 1.3, CAR_Z - 0.6), B = LockP.clone().add(V3(0, 0.12, 0.12));
    const P = t < c1 ? A.clone().add(V3(-0.15 * ease((t - c0) / 0.5), 0.15 * ease((t - c0) / 0.5) + 0.04 * Math.sin(t * 6), 0)) : null;
    const coinAt = tt => { const u = clamp((tt - c1) / (c2 - c1)); const Q = A.clone().add(V3(-0.15, 0.15, 0)).lerp(B, u); Q.y += 2.4 * Math.sin(PI * u); return Q; };
    const Pp = P || coinAt(t); COIN.position.copy(Pp); COIN.rotation.set(t > c1 ? t * 16 : 0, t > c1 ? 0 : t * 2.5, 0);
    if (t > c2) { COIN.scale.setScalar(Math.max(0.01, 1 - (t - c2) / 0.2)); } else COIN.scale.setScalar(1);
    coinG.position.copy(Pp); coinG.material.opacity = 0.55 + 0.35 * Math.sin(t * 20);
    if (t > c1) TRAIL.forEach((s, k) => { const tt = t - (k + 1) * 0.03; if (tt < c1) return; s.visible = true; s.position.copy(coinAt(tt)); s.material.opacity = 0.6 * (1 - k / TRAIL.length); s.scale.setScalar(0.28 * (1 - k / TRAIL.length) + 0.06); }); }
  // ---- supermarket bay lock + chain ----
  const last = BAY[BAY.length - 1]; const hand = V3(last.position.x + 0.87, 1.55, SMZ + 0.45);
  BAYLOCK.position.copy(hand).add(V3(0, 0.05, 0.2)); BAYLOCK.visible = true;
  const bump = V3(heroP.position.x - 2.25, 0.45, SMZ + 0.45);
  CHAIN.forEach((m, i) => { const u = i / (CHAIN.length - 1); const P = hand.clone().lerp(bump, u); P.y -= 0.35 * Math.sin(PI * u); P.z += 0.05; m.position.copy(P); m.rotation.set(0, i % 2 ? PI / 2 : 0, Math.atan2(bump.y - hand.y, bump.x - hand.x)); m.visible = atSuper(t); });
  BAYLOCK.visible = atSuper(t);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.1; camera.far = 3000; camera.updateProjectionMatrix();
  let shake = 0; if (!right) shake = Math.max(win(t, tClick1 - 0.05, tClick1 + 0.25, 0.05), win(t, tClick2 - 0.05, tClick2 + 0.25, 0.05));
  applyCam(c, t, shake > 0.02 ? 0.06 * shake : 0);
  camera.updateMatrixWorld(true);
  screen = { gap: project(V3(-3.6, 1.0, 0)), lock: project(LockP.clone().add(V3(0, 0, 0.1))), hero: project(heroP.localToWorld(V3(0, 1.2, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, a, b, r = 90, col = YEL) { const al = win(gT, a, b, 0.15); if (al <= 0 || !p.ok) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.8 + 0.2 * back((gT - a) / 0.3)), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('LEVEL CROSSING', '#1565c0', tLevel - 0.1, tThen - 0.2, 56);
    P_('THE TRAIN: SHOPPING TROLLEYS', RED, tThous - 0.2, tStopsH - 0.2, 44, iconWarn);
    floatText('x 1,000', W / 2, 620, t, tThous - 0.1, tStopsH, 120, YEL, -0.05);
    P_('STOPPED ON THE CROSSING', RED, tStopsH - 0.1, tWhat - 0.2, 46, iconWarn);
    P_('A GAP!', RED, tGap - 0.15, tRound - 0.1, 64, iconX);
    if (t > tGap - 0.15 && t < tRound - 0.1) ringAt(screen.gap, tGap - 0.15, tRound - 0.1, 150);
    P_('ROUND THE BARRIER', RED, tRound - 0.1, tQuick + 0.3, 54, iconX);
    floatText('CLICK!', W / 2 - 170, 760, t, tClick1 - 0.05, tClick1 + 1.0, 120, YEL, -0.1);
    floatText('CLICK!', W / 2 + 170, 820, t, tClick2 - 0.05, tClick2 + 1.0, 120, YEL, 0.1);
    P_('TROLLEYS STICK TOGETHER', RED, tLove - 0.2, tStarts - 0.15, 46, iconWarn);
    P_('THE TRAIN STARTS AGAIN', RED, tStarts - 0.15, tNumber - 0.2, 48, iconX);
    P_('TROLLEY No. 1001', RED, tNumber - 0.2, tSuper - 0.15, 60, iconX);
    P_('NEXT STOP: SUPERMARKET', RED, tSuper - 0.15, tChained - 0.15, 48, iconX);
    P_('CHAINED UP', RED, tChained - 0.1, tRelease - 0.1, 60, iconX);
    P_('RELEASE: 1 €', RED, tRelease - 0.1, tRew0, 62, iconX);
  } else {
    P_('STAY BEHIND THE LINE', GREEN, tStay - 0.15, tEngine - 0.1, 52, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tLook - 0.1, 58, iconCheck);
    P_('LOOK CLOSELY', GREEN, tLook - 0.05, tCoin - 0.15, 56, iconCheck);
    P_('A COIN LOCK!', '#c99a1e', tCoin - 0.15, S('right2').end + 0.4, 58);
    if (t > tCoin - 0.1 && t < S('right2').end + 0.4) ringAt(screen.lock, tCoin - 0.1, S('right2').end + 0.4, 120);
    P_('ONE EURO', GREEN, tOneR - 0.15, tFlick - 0.15, 58, iconCheck);
    P_('FLICK IT', GREEN, tFlick - 0.15, tPing - 0.05, 58, iconCheck);
    floatText('PING!', W / 2, 700, t, tPing - 0.05, tPing + 1.2, 150, YEL, -0.06);
    P_('RIGHT IN THE SLOT', GREEN, tPing + 0.2, S('right3').end + 0.4, 54, iconCheck);
    floatText('CLICK.', W / 2 - 150, 760, t, tClickR - 0.05, tClickR + 1.1, 110, YEL, -0.08);
    floatText('CLACK.', W / 2 + 150, 840, t, tClackR - 0.05, tClackR + 1.1, 110, YEL, 0.08);
    P_('HAPPY AS A TRAIN', GREEN, tHappy - 0.15, S('right4').end + 0.3, 56, iconHeart);
    P_('FULL OF SHOPPING', GREEN, tFull - 0.15, tCake - 0.1, 56, iconCheck);
    P_('+ A GIANT CAKE', GREEN, tCake - 0.15, S('right5').end + 0.3, 58, iconHeart);
    P_('PAID IN FULL', GREEN, tPaid - 0.15, S('right7').start - 0.1, 60, iconCheck);
  }
}
window.dbg = { heroP, camera, TAIL, LOCK };
start(update, hud);
