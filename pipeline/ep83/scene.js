// Episode 78: Saturday, full car park – one free space with a giant teddy in it, a giant claw above: the car park is a claw machine
// wrong: that's my space, full throttle -> the claw loves a moving target: clunk, grabs your roof, up you go ->
//        over the car park, down the prize chute -> you roll out at the exit in a giant plastic capsule, like a toy
// right: stop, hazards -> a little boy in the control booth is playing, losing again -> flash your headlights: left, left,
//        a bit more, down! -> the claw grabs the teddy and for once doesn't drop it -> boy gets his teddy, you get the space
//        -> thank-you: the claw drops a little teddy on your roof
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
const tSat = WT('hook1', 'Saturday'), tShop = WT('hook1', 'shopping'), tCarP = WT('hook1', 'car'), tFullH = WT('hook1', 'full'), tThen = WT('hook1', 'Then'), tFree = WT('hook1', 'free');
const tIn = WT('hook2', 'In'), tTeddy = WT('hook2', 'teddy'), tAbove = WT('hook2', 'above'), tClaw = WT('hook2', 'claw'), tWhole = WT('hook2', 'whole'), tMachine = WT('hook2', 'machine'), tWhat = WT('hook2', 'What');
const tMy = WT('wrong1', 'my'), tFull = WT('wrong1', 'Full'), tBefore = WT('wrong1', 'before');
const tBad = WT('wrong2', 'Bad'), tLoves = WT('wrong2', 'loves'), tMoving = WT('wrong2', 'moving'), tClunk = WT('wrong2', 'Clunk'), tGrabs = WT('wrong2', 'grabs'), tUp = WT('wrong2', 'up');
const tOver = WT('wrong3', 'Over'), tDown = WT('wrong3', 'down'), tChute = WT('wrong3', 'chute'), tRoll = WT('wrong3', 'roll'), tInside = WT('wrong3', 'inside'), tCaps = WT('wrong3', 'capsule'), tToy = WT('wrong3', 'toy');
const tStop = WT('right2', 'Stop'), tHaz = WT('right2', 'Hazards'), tLook = WT('right2', 'look'), tBoy = WT('right2', 'boy'), tLosing = WT('right2', 'losing'), tAgain = WT('right2', 'Again');
const tHelp = WT('right3', 'Help'), tFlash = WT('right3', 'Flash'), tLeft1 = WT('right3', 'Left'), tLeft2 = WT('right3', 'Left', 1), tBit = WT('right3', 'bit'), tNow = WT('right3', 'Now'), tDownR = WT('right3', 'down');
const tGrabR = WT('right4', 'grabs'), tOnce = WT('right4', 'once'), tDrop = WT('right4', 'drop');
const tBoyR = WT('right5', 'boy'), tGets = WT('right5', 'gets'), tYou = WT('right5', 'you'), tSpace = WT('right5', 'space');
const tThank = WT('right6', 'thank'), tDrops = WT('right6', 'drops'), tLittle = WT('right6', 'little'), tRoof = WT('right6', 'roof');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- car park ----------------
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(-34, 34, -34, 40, roadM, 0.04, 10);
plane(-3.6, 3.6, 40, 600, roadM, 0.04, 6);
for (const x of [-3.3, 3.3]) plane(x - 0.08, x + 0.08, 40, 600, mk, 0.05, 4);
// bays: target row z=-4 (x = k*2.8), back row z=-10, side rows at x=+-9 (z 18..32)
for (let k = -7; k <= 8; k++) { const x = k * 2.8 - 1.4; plane(x - 0.06, x + 0.06, -6.6, -1.5, mk, 0.05, 2); plane(x - 0.06, x + 0.06, -12.4, -7.4, mk, 0.05, 2); }
for (let k = 0; k <= 6; k++) { const z = 16.6 + k * 2.8; plane(6.5, 11.5, z - 0.06, z + 0.06, mk, 0.05, 2); plane(-11.5, -6.5, z - 0.06, z + 0.06, mk, 0.05, 2); }
// yellow box around the free space
{ const ym = L('#ffd60a', { polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }); plane(-1.3, 1.3, -1.75, -1.55, ym, 0.055, 2); }
const PARKED = [];
const cols = ['#e53935', '#fdd835', '#43a047', '#f5f5f5', '#8e24aa', '#ff7043', '#90a4ae', '#26a69a', '#5d4037'];
for (let k = -5; k <= 5; k++) { if (k === 0) continue; const c = makeCar(cols[(hash(k + 40) * cols.length) | 0]); c.position.set(k * 2.8, 0, -4.2); c.rotation.y = 0; PARKED.push(c); }
for (let k = -5; k <= 5; k++) { const c = makeCar(cols[(hash(k + 80) * cols.length) | 0]); c.position.set(k * 2.8, 0, -9.8); c.rotation.y = PI; PARKED.push(c); }
for (let k = 0; k < 6; k++) for (const s of [-1, 1]) { const c = makeCar(cols[(hash(k * 3 + s + 120) * cols.length) | 0]); c.position.set(s * 9, 0, 18 + k * 2.8); c.rotation.y = s * PI / 2 * -1; PARKED.push(c); }
// shopping centre behind
{ const bld = new THREE.Mesh(new THREE.BoxGeometry(80, 12, 16), L('#eceff1')); bld.position.set(0, 6, -62); bld.castShadow = true; bld.receiveShadow = true; scene.add(bld);
  const band = new THREE.Mesh(new THREE.BoxGeometry(80.2, 2, 16.2), L('#1565c0')); band.position.set(0, 11, -62); scene.add(band);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(40, 5), STD('#8fb3c9', { roughness: 0.1, metalness: 0.4 })); glass.position.set(0, 2.8, -53.95); scene.add(glass);
  const sT = canvasTex(1024, 192, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SHOPPING CENTRE', w / 2, h / 2 + 6, w - 40); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(22, 4.1), L('#fff', { map: sT })); sg.position.set(0, 14.5, -54); scene.add(sg); }
makeLandscape({ seed: 78, trees: 1300, near: [0, 60, 160, 260],
  avoid: (x, z) => (Math.abs(x) < 42 && z < 48 && z > -66) || Math.abs(x) < 10,
  fieldAvoid: (x, z, w, d) => (Math.abs(x) < 55 + w / 2 && z < 60 + d / 2 && z > -80 - d / 2) || Math.abs(x) < w / 2 + 12 });

// ---------------- claw machine frame ----------------
const FX = 24, FZ0 = 14, FZ1 = -26, FH = 19;
const redM = STD('#d32f2f', { roughness: 0.4, metalness: 0.3 }), goldM = STD('#ffc107', { metalness: 0.8, roughness: 0.25 }), chromeM = STD('#cfd8dc', { metalness: 0.9, roughness: 0.2 });
for (const x of [-FX, FX]) for (const z of [FZ0, FZ1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(1.0, FH, 1.0), redM); p.position.set(x, FH / 2, z); p.castShadow = true; scene.add(p);
  const ft = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.4, 1.8), STD('#37474f')); ft.position.set(x, 0.2, z); scene.add(ft); }
for (const z of [FZ0, FZ1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2 * FX + 1, 1.4, 1.0), redM); b.position.set(0, FH, z); b.castShadow = true; scene.add(b); }
for (const x of [-FX, FX]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, FZ0 - FZ1), chromeM); b.position.set(x, FH, (FZ0 + FZ1) / 2); b.castShadow = true; scene.add(b); }
const BRIDGE = new THREE.Mesh(new THREE.BoxGeometry(2 * FX, 0.7, 0.9), chromeM); BRIDGE.castShadow = true; scene.add(BRIDGE);
const TROL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.0, 1.6), STD('#263238')); TROL.castShadow = true; scene.add(TROL);
const CABLE = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 8), STD('#424242')); scene.add(CABLE);
// sign + marquee bulbs on the front beam
{ const sT = canvasTex(1024, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff4081'); g.addColorStop(1, '#c2185b'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff59d'; c.font = '900 170px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 14; c.strokeStyle = '#4a148c'; c.strokeText('CLAW PARK', w / 2, h / 2 + 10); c.fillText('CLAW PARK', w / 2, h / 2 + 10); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(16, 4), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false })); s.position.set(0, FH + 2.6, FZ0 + 0.1); scene.add(s);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(16.6, 4.6, 0.4), STD('#4a148c')); sb.position.set(0, FH + 2.6, FZ0 - 0.15); scene.add(sb);
  const bulbs = []; for (let x = -FX; x <= FX; x += 1.2) bulbs.push([x, FH - 0.75, FZ0 + 0.52]); for (let i = 0; i <= 14; i++) { bulbs.push([-8.3 + i * 16.6 / 14, FH + 4.9, FZ0 + 0.1]); bulbs.push([-8.3 + i * 16.6 / 14, FH + 0.3, FZ0 + 0.1]); }
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff59d', toneMapped: false }), bulbs.length);
  bulbs.forEach((b, i) => { _m.makeTranslation(...b); bm.setMatrixAt(i, _m); }); bm.userData.noAO = true; scene.add(bm); }
// claw
const CLAW = new THREE.Group(); scene.add(CLAW);
const PRONG = [];
{ const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.7, 1.0, 20), goldM); hub.castShadow = true; CLAW.add(hub);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.85, 20, 10, 0, PI * 2, 0, PI / 2), goldM); cap.position.y = 0.5; CLAW.add(cap);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.08, 8, 24), redM); band.rotation.x = PI / 2; CLAW.add(band);
  for (let i = 0; i < 3; i++) { const th = i * 2 * PI / 3 + PI / 2; const piv = new THREE.Group(); piv.position.set(0.6 * Math.cos(th), -0.45, 0.6 * Math.sin(th)); piv.rotation.y = -th; CLAW.add(piv);
    const up = new THREE.Group(); piv.add(up); const um = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.0, 0.26), goldM); um.position.y = -1.0; um.castShadow = true; up.add(um);
    const knuckle = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), redM); knuckle.position.y = -2.0; up.add(knuckle);
    const lo = new THREE.Group(); lo.position.y = -2.0; up.add(lo); const lm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.8, 0.22), goldM); lm.position.y = -0.9; lm.castShadow = true; lo.add(lm);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.18, 0.24), goldM); tip.position.set(-0.18, -1.8, 0); lo.add(tip);
    PRONG.push({ up, lo }); } }
function setClaw(x, y, z, closed, sway = 0) {
  CLAW.position.set(x, y, z); CLAW.rotation.set(0, 0, sway);
  const a = lerp(1.05, 0.5, closed), b = lerp(0.65, 1.05, closed);
  PRONG.forEach(p => { p.up.rotation.z = a; p.lo.rotation.z = -b; });
  BRIDGE.position.set(0, FH - 0.2, z); TROL.position.set(x, FH - 0.9, z);
  const top = FH - 1.4, bot = y + 0.5; CABLE.position.set(x, (top + bot) / 2, z); CABLE.scale.set(1, Math.max(0.1, top - bot), 1);
}

// ---------------- teddy ----------------
function makeTeddy(sc) {
  const g = new THREE.Group(); const inner = new THREE.Group(); inner.scale.setScalar(sc); g.add(inner);
  const fur = STD('#a1673a', { roughness: 0.9 }), light = STD('#e8c39a', { roughness: 0.9 }), dark = STD('#1a1a1a', { roughness: 0.3 });
  const add = (geo, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; o.receiveShadow = true; inner.add(o); return o; };
  const sp = r => new THREE.SphereGeometry(r, 20, 14);
  add(sp(0.9), fur, 0, 0.95, 0, 1, 1.08, 0.9);
  add(sp(0.5), light, 0, 0.9, 0.64, 1, 1.15, 0.4);
  add(sp(0.68), fur, 0, 2.25, 0);
  for (const s of [-1, 1]) { add(sp(0.26), fur, s * 0.52, 2.8, -0.05); add(sp(0.15), light, s * 0.52, 2.8, 0.1, 1, 1, 0.5); }
  add(sp(0.3), light, 0, 2.08, 0.55, 1.1, 0.85, 0.8);
  add(sp(0.1), dark, 0, 2.2, 0.8, 1.3, 0.9, 0.9);
  for (const s of [-1, 1]) { add(sp(0.1), dark, s * 0.25, 2.45, 0.58); add(sp(0.035), STD('#fff'), s * 0.25 + 0.03, 2.49, 0.67); }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.022, 6, 14, PI), dark); smile.position.set(0, 1.97, 0.79); smile.rotation.z = PI; inner.add(smile);
  for (const s of [-1, 1]) { const arm = add(new THREE.CapsuleGeometry(0.24, 0.6, 6, 12), fur, s * 0.95, 1.2, 0.2); arm.rotation.z = s * 0.6; arm.rotation.x = -0.4;
    const leg = add(new THREE.CapsuleGeometry(0.28, 0.5, 6, 12), fur, s * 0.5, 0.32, 0.6); leg.rotation.x = PI / 2;
    add(sp(0.2), light, s * 0.5, 0.32, 1.12, 1, 1, 0.35); }
  // red bow tie
  const bow = new THREE.Group(); bow.position.set(0, 1.72, 0.62); inner.add(bow);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.3, 10), STD('#e53935')); c.rotation.z = s * PI / 2; c.position.x = s * 0.15; bow.add(c); }
  scene.add(g); return g;
}
const TED = makeTeddy(1.0), LTED = makeTeddy(0.32);
const TED_HOME = V3(0, 0, -4.3);

// ---------------- prize chute + capsule ----------------
const CH = V3(-20, 0, -20), CHH = 7.2, CHW = 6.4;
const chuteM = STD('#ffca28', { roughness: 0.5 });
{ const t = 0.35; const wall = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), chuteM); m.position.set(CH.x + x, y, CH.z + z); m.castShadow = true; m.receiveShadow = true; scene.add(m); };
  wall(CHW, CHH, t, 0, CHH / 2, -CHW / 2); wall(t, CHH, CHW, -CHW / 2, CHH / 2, 0); wall(t, CHH, CHW, CHW / 2, CHH / 2, 0); wall(CHW, CHH - 6.6, t, 0, 6.6 + (CHH - 6.6) / 2, CHW / 2);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(CHW * 0.68, 0.25, 6, 4), redM); rim.rotation.x = PI / 2; rim.rotation.z = PI / 4; rim.position.set(CH.x, CHH + 0.1, CH.z); scene.add(rim);
  const pT = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#e53935'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PRIZE', w / 2, h / 2 + 6); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(5, 1.6), new THREE.MeshBasicMaterial({ map: pT, toneMapped: false })); ps.position.set(CH.x, CHH + 1.4, CH.z + CHW / 2); scene.add(ps);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(CHW - 0.4, 6.6), L('#2b2b2b')); inside.position.set(CH.x, 3.3, CH.z - CHW / 2 + 0.2); scene.add(inside); }
const FLAP = new THREE.Group(); FLAP.position.set(CH.x, 6.6, CH.z + CHW / 2 + 0.05); scene.add(FLAP);
{ const f = new THREE.Mesh(new THREE.BoxGeometry(CHW - 0.3, 6.5, 0.15), STD('#ff8f00')); f.position.y = -3.25; f.castShadow = true; FLAP.add(f);
  const aT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ff8f00'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(128, 210); c.lineTo(50, 110); c.lineTo(95, 110); c.lineTo(95, 40); c.lineTo(161, 40); c.lineTo(161, 110); c.lineTo(206, 110); c.closePath(); c.fill(); });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), L('#fff', { map: aT })); a.position.set(0, -3.4, 0.09); FLAP.add(a); }
const CAPR = 3.15;
const CAPS = new THREE.Group(); scene.add(CAPS);
const CAPI = new THREE.Group(); CAPI.rotation.z = -PI / 2; CAPS.add(CAPI);
{ const lo = new THREE.Mesh(new THREE.SphereGeometry(CAPR, 32, 16, 0, PI * 2, PI / 2, PI / 2), STD('#ec407a', { roughness: 0.3, side: THREE.DoubleSide })); lo.castShadow = true; CAPI.add(lo);
  const hi = new THREE.Mesh(new THREE.SphereGeometry(CAPR, 32, 16, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: '#e3f2fd', transparent: true, opacity: 0.22, roughness: 0.05, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide })); hi.userData.noAO = true; CAPI.add(hi);
  const ring_ = new THREE.Mesh(new THREE.TorusGeometry(CAPR, 0.12, 8, 40), STD('#ffffff')); ring_.rotation.x = PI / 2; CAPI.add(ring_);
  const hl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.55 })); hl.position.set(-1.3, 2.4, 1.3); hl.scale.set(1, 0.5, 0.3); hl.userData.noAO = true; CAPI.add(hl); }

// ---------------- control booth + boy ----------------
const BO = V3(10, 0, 9);
{ const fl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.25, 3.2), STD('#37474f')); fl.position.set(BO.x, 0.12, BO.z); fl.receiveShadow = true; scene.add(fl);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 3.6), redM); rf.position.set(BO.x, 3.2, BO.z); rf.castShadow = true; scene.add(rf);
  for (const dx of [-1.5, 1.5]) for (const dz of [-1.5, 1.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.0, 0.15), goldM); p.position.set(BO.x + dx, 1.6, BO.z + dz); scene.add(p); }
  const back_ = new THREE.Mesh(new THREE.BoxGeometry(0.15, 3.0, 3.0), STD('#7e57c2')); back_.position.set(BO.x + 1.5, 1.6, BO.z); scene.add(back_);
  const gm = new THREE.MeshStandardMaterial({ color: '#d6f0ff', transparent: true, opacity: 0.16, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  for (const [x, z, ry] of [[-1.5, 0, PI / 2], [0, -1.5, 0], [0, 1.5, 0]]) { const g = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 2.0), gm); g.position.set(BO.x + x, 2.1, BO.z + z); g.rotation.y = ry; g.userData.noAO = true; scene.add(g); }
  const low = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 3.0), STD('#7e57c2')); low.position.set(BO.x - 1.5, 0.65, BO.z); scene.add(low);
  const sT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#4a148c'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff59d'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CONTROL', w / 2, h / 2 + 4); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), new THREE.MeshBasicMaterial({ map: sT, toneMapped: false })); s.position.set(BO.x - 1.82, 3.7, BO.z); s.rotation.y = -PI / 2; scene.add(s);
  // console + joystick + button
  const con = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.2, 1.4), STD('#212121')); con.position.set(BO.x - 1.0, 0.95, BO.z); scene.add(con); }
const STICK = new THREE.Group(); STICK.position.set(BO.x - 1.0, 1.05, BO.z + 0.35); scene.add(STICK);
{ const s = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.35, 8), chromeM); s.position.y = 0.17; STICK.add(s); const b = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), STD('#e53935')); b.position.y = 0.37; STICK.add(b);
  const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 14), STD('#43a047')); bt.position.set(0, 0.03, -0.45); STICK.add(bt); }
const BOY = new THREE.Group(); BOY.position.set(BO.x - 0.2, 0.25, BO.z); BOY.rotation.y = PI / 2; scene.add(BOY);
const boy = {};
{ const sk = STD('#f0c39d'), shirt = STD('#29b6f6'), pants = STD('#3949ab');
  for (const s of [-1, 1]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.6, 8), pants); l.position.set(s * 0.12, 0.3, 0); BOY.add(l); }
  const tor = new THREE.Group(); tor.position.y = 0.6; BOY.add(tor); boy.tor = tor;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.55, 12), shirt); body.position.y = 0.27; body.castShadow = true; tor.add(body);
  const head = new THREE.Group(); head.position.y = 0.88; tor.add(head); boy.head = head;
  const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 14), sk); hm.castShadow = true; head.add(hm);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.31, 18, 10, 0, PI * 2, 0, PI * 0.42), STD('#e53935')); cap.position.y = 0.02; head.add(cap);
  const peak = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 16, 1, false, PI * 0.5, PI), STD('#e53935')); peak.position.set(0, 0.13, -0.18); head.add(peak);
  for (const s of [-1, 1]) { const ew = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), STD('#ffffff')); ew.position.set(s * 0.11, 0.03, -0.25); ew.scale.z = 0.6; head.add(ew);
    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), STD('#111')); ep.position.set(s * 0.11, 0.02, -0.3); head.add(ep);
    const ch = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD('#ff8a80')); ch.position.set(s * 0.19, -0.08, -0.22); head.add(ch); }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.022, 6, 14, PI), STD('#7a2a1a')); mouth.position.set(0, -0.13, -0.27); head.add(mouth); boy.mouth = mouth;
  boy.arms = [-1, 1].map(s => { const sh = new THREE.Group(); sh.position.set(s * 0.26, 0.48, 0); tor.add(sh); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.5, 8), shirt); a.position.y = -0.25; sh.add(a);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), sk); hnd.position.y = -0.5; sh.add(hnd); return sh; });
  BOY.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- hero ----------------
const heroP = new THREE.Group(); scene.add(heroP);
const hero = makeCar('#1e88e5'); scene.remove(hero); heroP.add(hero); hero.position.y = -0.8;
const ud = hero.userData;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const glowSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hazL = [[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].map(p => { const s = glowSp('#ffa000', 0.75); s.position.set(...p); ud.bodyG.add(s); return s; });
const hdL = [-0.6, 0.6].map(x => { const s = glowSp('#fff6c8', 0.9); s.position.set(x, 0.76, -2.3); ud.bodyG.add(s); return s; });
const flashL = [-0.6, 0.6].map(x => { const s = glowSp('#fffbe6', 3.2); s.position.set(x, 0.8, -2.6); ud.bodyG.add(s); return s; });
const beamL = new THREE.Mesh(new THREE.ConeGeometry(2.2, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#fff7d6', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
beamL.rotation.x = -PI / 2 + 0.12; beamL.position.set(0, 0.3, -2.3 - 4.5); beamL.userData.noAO = true; ud.bodyG.add(beamL);
const STARS = Array.from({ length: 18 }, (_, i) => { const s = glowSp(i % 2 ? '#ffd54f' : '#ffffff', 0.5); scene.add(s); return { s, a: hash(i + 3) * PI * 2, k: hash(i + 11) }; });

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
const CAR_Z = 9.5, SPACE_Z = -4.2;
const carIn = mono([[0, CAR_Z + 34], [tThen - 0.2, CAR_Z + 1.5], [tFree + 0.2, CAR_Z]]);
const GRAB_CAR = 4.95, TG = 5.6;
// wrong
const carW = mono([[tFull - 0.1, CAR_Z], [tBefore + 0.2, 3.5], [tBad + 0.1, 0.6], [tBad + 0.5, 0.4]]);
const tGrab = tClunk - 0.05, tRel = tChute - 0.25;
const wBx = mono([[0, 0], [tOver - 0.1, 0], [tChute - 0.6, CH.x]]);
const wBz = mono([[0, TED_HOME.z], [tLoves - 0.3, TED_HOME.z], [tClunk - 0.6, 0.4], [tOver - 0.1, 0.4], [tChute - 0.6, CH.z]]);
const wCy = mono([[0, 12], [tClunk - 0.6, 12], [tGrab, GRAB_CAR], [tGrabs + 0.1, GRAB_CAR], [tUp + 0.7, 14], [tDown - 0.1, 14], [tRel, 9.6]]);
const wCl = t => ramp(t, tGrab - 0.15, tGrab + 0.05) * (1 - ramp(t, tRel, tRel + 0.25));
const tCapOut = tRoll - 0.15;
const capZ = mono([[tCapOut, CH.z + 0.5], [tCapOut + 0.6, CH.z + CHW / 2 + CAPR + 0.3], [tToy + 0.6, 12], [tRew0 + 1, 16]]);
// right
const rBx = mono([[0, 3.0], [tLook + 0.8, 3.0], [tLosing - 0.6, 1.3], [tAgain + 0.4, 1.3], [tHelp + 0.3, 4.4], [tLeft1 - 0.05, 4.4], [tLeft1 + 0.35, 2.9], [tLeft2 - 0.05, 2.9], [tLeft2 + 0.35, 1.45], [tBit - 0.05, 1.45], [tBit + 0.45, 0], [tDrop + 0.3, 0], [tBoyR + 0.6, BO.x - 1.2], [tYou + 0.2, BO.x - 1.2], [tDrops - 0.2, 0]]);
const rBz = mono([[0, TED_HOME.z], [tDrop + 0.3, TED_HOME.z], [tBoyR + 0.6, BO.z + 3.2], [tYou + 0.2, BO.z + 3.2], [tDrops - 0.2, SPACE_Z]]);
const tL0 = tLosing - 0.2, tL1 = tAgain - 0.25;
const rCy = mono([[0, 10], [tLosing - 0.6, 10], [tL0, TG], [tL0 + 0.35, TG], [tL1, TG + 1.1], [tAgain + 0.4, 10], [tNow - 0.05, 10], [tDownR + 0.5, TG], [tGrabR + 0.3, TG], [tOnce, 11.5], [tBoyR + 0.6, 11.5], [tGets + 0.4, TG + 0.25], [tYou - 0.05, TG + 0.25], [tYou + 0.6, 12], [tDrops - 0.2, 9.2]]);
const rCl = t => Math.max(0.8 * ramp(t, tL0 + 0.15, tL0 + 0.35) * (1 - ramp(t, tL1 - 0.05, tL1 + 0.12)), 0.9 * ramp(t, tGrabR - 0.25, tGrabR + 0.05) * (1 - ramp(t, tGets + 0.45, tGets + 0.7)), 0.7 * ramp(t, tYou + 0.6, tYou + 0.9) * (1 - ramp(t, tDrops + 0.25, tDrops + 0.45)));
const carR = mono([[tYou - 0.7, CAR_Z], [tSpace + 0.7, SPACE_Z]]);
const flashOn = t => { for (const w of [tFlash + 0.25, tLeft1, tLeft2, tBit]) if (t > w - 0.05 && t < w + 0.28) return 1; return 0; };

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HeroW = (off, lookOff, fov = 40) => t => { const p = heroP.position; return [V3(p.x + off[0], p.y + off[1], p.z + off[2]), V3(p.x + lookOff[0], p.y + lookOff[1], p.z + lookOff[2]), fov]; };
const ClawW = (off, lk, fov = 44) => t => { const p = CLAW.position; return [V3(p.x + off[0], p.y + off[1], p.z + off[2]), V3(p.x + lk[0], p.y + lk[1], p.z + lk[2]), fov]; };
const CapW = (off, lk, fov = 46) => t => { const p = CAPS.position; return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + lk[0], lk[1], p.z + lk[2]), fov]; };
const camKeys = [
  [0.0, HeroW([1.2, 3.4, 11], [0, 1.6, -16], 44)],
  [tThen - 0.2, HeroW([1.0, 3.2, 10], [0, 1.6, -14], 44)],
  ...cut(tIn - 0.15, Ac([1.8, 2.4, 3.2], [0, 1.9, TED_HOME.z], 44)),
  [tAbove - 0.25, Ac([1.6, 2.4, 2.8], [0, 2.1, TED_HOME.z], 44)],
  ...cut(tAbove - 0.2, Ac([2.4, 2.0, 7.5], [0, 6.5, TED_HOME.z], 48)),
  [tWhole - 0.25, Ac([2.2, 2.2, 7.0], [0, 8.5, TED_HOME.z], 48)],
  ...cut(tWhole - 0.2, Ac([12, 16, 58], [0, 11, -4], 42)),
  [S('hook2').end + 0.4, Ac([11, 17, 56], [0, 11, -4], 42)],
  // wrong
  [tFull - 0.3, Ac([10.5, 16.5, 55], [0, 11, -4], 42)],
  ...cut(tFull - 0.25, Ac([1.4, 3.2, 18], [0, 1.6, -4], 42)),
  [tLoves - 0.35, Ac([1.4, 3.6, 15], [0, 2.2, -4], 42)],
  ...cut(tLoves - 0.3, Ac([13, 6.5, 9], [0, 4.0, 0.5], 44)),
  [tClunk - 0.15, Ac([12, 6.0, 8.5], [0, 3.5, 0.5], 44)],
  ...cut(tClunk - 0.1, Ac([5.5, 3.2, 6.5], [0, 2.6, 0.4], 44)),
  [tUp - 0.3, Ac([5.5, 3.2, 6.5], [0, 3.0, 0.4], 44)],
  ...cut(tUp - 0.25, Ac([10, 3.0, 12], [0, 8.5, 0.4], 50)),
  [tOver - 0.2, Ac([10, 3.0, 12], [0, 11, 0.4], 50)],
  ...cut(tOver - 0.15, ClawW([16, 4, 22], [0, -3, 0], 46)),
  [tDown - 0.3, ClawW([16, 3, 22], [0, -4, 0], 46)],
  ...cut(tDown - 0.25, Ac([-6, 12, -2], [CH.x, 6, CH.z], 44)),
  [tRoll - 0.3, Ac([-6.5, 12.5, -2.5], [CH.x, 5.5, CH.z], 44)],
  ...cut(tRoll - 0.25, Ac([CH.x + 8, 3.6, CH.z + 23], [CH.x, 3.2, CH.z + 3], 46)),
  [tInside - 0.2, CapW([9, 3.6, 12], [0, 2.8, 0], 46)],
  [tRew0, CapW([9.5, 4.2, 13], [0, 2.8, 0], 46)],
  // right
  ...cut(tRew1, Ac([1.4, 3.6, 21], [0, 3.0, -4], 42)),
  ...cut(tLook - 0.1, Ac([6.3, 2.5, 10.2], [BO.x, 1.65, BO.z], 40)),
  [tLosing - 0.35, Ac([6.6, 2.5, 10.1], [BO.x, 1.65, BO.z], 40)],
  ...cut(tLosing - 0.3, Ac([7, 4.5, 8.5], [0.6, 3.2, TED_HOME.z], 44)),
  [tAgain + 0.4, Ac([6.8, 4.6, 8.2], [0.6, 3.2, TED_HOME.z], 44)],
  ...cut(tHelp - 0.15, Ac([2.0, 6.0, 21], [0, 4.2, -4], 50)),
  [tNow - 0.1, Ac([1.8, 6.0, 20.5], [0, 4.0, -4], 50)],
  ...cut(tNow - 0.05, Ac([4.5, 3.6, 5.5], [0, 3.6, TED_HOME.z], 46)),
  [tGrabR + 0.4, Ac([4.4, 3.7, 5.3], [0, 4.0, TED_HOME.z], 46)],
  ...cut(tOnce - 0.3, Ac([6, 2.5, 12], [0, 8.5, -2], 50)),
  [tBoyR - 0.3, Ac([6, 2.5, 12], [1, 9.5, -1], 50)],
  ...cut(tBoyR - 0.25, Ac([1.2, 4.4, 4.0], [9.2, 2.0, 10.8], 46)),
  [tYou - 0.3, Ac([1.5, 4.3, 4.3], [9.2, 2.0, 10.8], 46)],
  ...cut(tYou - 0.25, Ac([1.3, 3.6, 16], [0, 1.4, -5], 42)),
  [tThank - 0.2, Ac([1.2, 3.4, 13], [0, 1.4, -5], 42)],
  ...cut(tThank - 0.15, Ac([4.0, 5.2, 6.5], [0, 3.6, SPACE_Z], 50)),
  [S('right6').end + 0.3, Ac([3.6, 4.6, 5.0], [0, 2.4, SPACE_Z], 48)],
  ...cut(S('right7').start - 0.1, Ac([4.5, 3.8, 3.5], [0, 1.8, SPACE_Z], 44)),
  [TOTAL, Ac([12, 15, 26], [2, 3, -2], 44)],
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
function update(t) {
  const right = isRight(t);
  // ---- claw ----
  let bx, bz, cy, cl;
  if (!right) { bx = wBx(t); bz = wBz(t); cy = wCy(t); cl = wCl(t); }
  else { bx = rBx(t); bz = rBz(t); cy = rCy(t); cl = rCl(t); }
  const idleSway = 0.03 * Math.sin(t * 1.3);
  setClaw(bx, cy, bz, cl, idleSway * (cy > 9 ? 1 : 0.2));
  // ---- hero ----
  let hp = V3(0, 0.8, carIn(t)), hq = null, hv = true;
  if (!right) {
    if (t > tFull - 0.1) hp.z = carW(t);
    if (t > tGrab + 0.03 && t < tRel + 0.05) { hp.set(bx, cy - GRAB_CAR + 0.8, bz); }
    else if (t >= tRel + 0.05 && t < tCapOut) { const u = clamp((t - tRel - 0.05) / 0.4); hp.set(CH.x, 9.6 - GRAB_CAR + 0.8 - 6 * u * u, CH.z); if (u >= 1) hv = false; }
  } else { hp.z = t > tYou - 0.7 ? carR(t) : CAR_Z; }
  // capsule
  const capOn = !right && t > tCapOut;
  CAPS.visible = capOn;
  if (capOn) { const z = capZ(t); CAPS.position.set(CH.x, CAPR + 0.05 + 0.25 * Math.abs(Math.sin((z - CH.z) * 0.55)) * (t > tCapOut + 0.6 ? 1 : 0), z); CAPS.rotation.set((z - CH.z) / CAPR, 0, 0); CAPS.updateMatrixWorld(true);
    _m.compose(_v.set(0, -0.35, 0), _q.setFromEuler(new THREE.Euler(0, PI / 2 + 0.3, 0)), _s.set(1, 1, 1)); const M = new THREE.Matrix4().multiplyMatrices(CAPS.matrixWorld, _m); M.decompose(heroP.position, heroP.quaternion, heroP.scale); hv = true; }
  else { heroP.position.copy(hp); heroP.rotation.set(!right && t > tGrab && t < tRel ? 0.04 * Math.sin(t * 3) : 0, 0, !right && t > tGrab && t < tRel ? 0.06 * Math.sin(t * 2.2) : 0); heroP.scale.set(1, 1, 1); }
  heroP.visible = hv; heroP.updateMatrixWorld(true);
  if (prevPos && !capOn) { const d = heroP.position.distanceTo(prevPos); if (d < 3 && Math.abs(heroP.position.y - prevPos.y) < 0.05) spin -= d / 0.34; }
  prevPos = heroP.position.clone(); ud.wheels.forEach(w => w.rotation.x = spin);
  FLAP.rotation.x = -1.3 * ramp(t, tCapOut - 0.05, tCapOut + 0.35) * (right ? 0 : 1);
  // ---- lights: hazards, headlights, flashes ----
  const haz = right && t > tHaz - 0.05 && t < tYou - 0.7; const on = Math.floor((t - tHaz) * 2.6) % 2 === 0;
  ud.bl.L.emissiveIntensity = ud.bl.R.emissiveIntensity = haz && on ? 3 : 0; hazL.forEach(s => s.material.opacity = haz && on ? 0.9 : 0);
  const fo = right ? flashOn(t) : 0;
  hdL.forEach(s => s.material.opacity = 0.45 + 0.5 * fo); flashL.forEach(s => s.material.opacity = 0.95 * fo); beamL.material.opacity = 0.22 * fo;
  ud.hl.emissiveIntensity = 0.8 + 3 * fo;
  // ---- teddy ----
  let tp = TED_HOME.clone(), tRot = 0;
  if (right) {
    if (t > tL0 + 0.3 && t < tL1 + 0.05) tp.set(TED_HOME.x, cy - TG, TED_HOME.z), tRot = 0.15;
    else if (t >= tL1 + 0.05 && t < tL1 + 0.8) { const u = (t - tL1 - 0.05) / 0.75; tp.y = Math.max(0, (rCy(tL1) - TG) * (1 - u * u * 2.2)) + 0.35 * Math.abs(Math.sin(u * 9)) * Math.exp(-u * 4) * (u > 0.65 ? 1 : 0); tRot = 0.1 * Math.sin(u * 12) * (1 - u); }
    if (t > tGrabR + 0.03 && t < tGets + 0.5) { tp.set(bx, cy - TG, bz); tRot = 0.05 * Math.sin(t * 2.5); }
    if (t >= tGets + 0.5) { tp.set(BO.x - 1.2, 0, BO.z + 3.2); }
  }
  TED.position.copy(tp); TED.rotation.set(0, right && t >= tGets + 0.5 ? -3 * PI / 4 : 0, tRot);
  // little teddy
  const ltOn = right && t > tYou + 0.6;
  LTED.visible = ltOn;
  if (ltOn) { const rel = tDrops + 0.35, land = tRoof + 0.05;
    if (t < rel) LTED.position.set(bx, cy - 4.05, bz);
    else { const u = clamp((t - rel) / (land - rel)); const y0 = rCy(rel) - 4.05, y1 = 1.47; LTED.position.set(bx, lerp(y0, y1, u * u) + (t > land ? 0.35 * Math.abs(Math.sin((t - land) * 9)) * Math.exp(-(t - land) * 4) : 0), heroP.position.z + 0.3); }
    LTED.rotation.set(0, 0.3, 0); }
  STARS.forEach(p => { const age = t - tRoof; const vis = right && age > 0 && age < 1.2; p.s.visible = vis; if (!vis) return; p.s.position.set(LTED.position.x + Math.cos(p.a) * (0.4 + age * 2.0), LTED.position.y + 0.5 + Math.sin(p.a) * 0.6 * age + age * 0.6, LTED.position.z + Math.sin(p.a) * (0.4 + age * 2.0)); p.s.material.opacity = 0.9 * (1 - age / 1.2); p.s.scale.setScalar(0.4 + 0.3 * p.k); });
  // ---- boy ----
  const happy = right && t > tGets + 0.2;
  const sad = right && t > tAgain - 0.1 && t < tDownR + 1.5;
  boy.mouth.rotation.z = happy || (right && t > tOnce) ? PI : 0;
  const jump = happy ? Math.abs(Math.sin((t - tGets) * 7)) : 0;
  BOY.position.y = 0.25 + 0.25 * jump;
  boy.head.rotation.x = sad ? 0.35 : 0; boy.tor.rotation.x = sad ? 0.15 : 0;
  boy.arms.forEach((a, k) => { const s = k ? 1 : -1; if (happy) { a.rotation.set(0, 0, s * (2.6 + 0.3 * Math.sin(t * 10 + k))); } else { a.rotation.set(0.9 + 0.1 * Math.sin(t * 6 + k * 2), 0, s * 0.15); } });
  STICK.rotation.set(0.25 * Math.sin(t * 5), 0, 0.3 * Math.sin(t * 3.7));
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.1; camera.far = 3000; camera.updateProjectionMatrix();
  let shake = 0; if (!right) shake = win(t, tGrab - 0.03, tGrab + 0.35, 0.05);
  applyCam(c, t, shake > 0.02 ? 0.08 * shake : 0);
  camera.updateMatrixWorld(true);
  screen = { space: project(V3(0, 1.2, TED_HOME.z)), claw: project(CLAW.position.clone()), boy: project(BOY.localToWorld(V3(0, 1.5, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, a, b, r = 90, col = YEL) { const al = win(gT, a, b, 0.15); if (al <= 0 || !p.ok) return; ctx.save(); ctx.globalAlpha = al; ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(p.x, p.y, r * (0.8 + 0.2 * back((gT - a) / 0.3)), 0, PI * 2); ctx.stroke(); ctx.restore(); }
function arrowL(a, b, y) { const al = win(gT, a, b, 0.1); if (al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.translate(W / 2 - 40 * ramp(gT, a, a + 0.3), y); ctx.scale(-1.6, 1.6); iconArrow(0, 0, 40, YEL); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('SATURDAY SHOPPING', '#1565c0', tSat - 0.1, tCarP - 0.1, 54);
    P_('CAR PARK: FULL', '#1565c0', tCarP - 0.1, tThen - 0.1, 56);
    P_('ONE FREE SPACE!', GREEN, tThen - 0.05, tIn - 0.2, 58, iconCheck);
    if (t > tFree - 0.2 && t < tIn - 0.2) ringAt(screen.space, tFree - 0.2, tIn - 0.2, 120);
    P_('...WITH A GIANT TEDDY', '#c99a1e', tTeddy - 0.2, tAbove - 0.2, 50);
    P_('AND A GIANT CLAW', RED, tClaw - 0.2, tWhole - 0.25, 54, iconWarn);
    P_('THE CAR PARK IS A CLAW MACHINE', RED, tWhole - 0.2, tWhat - 0.1, 40, iconWarn);
    P_("THAT'S MY SPACE!", RED, tMy - 0.15, tFull - 0.1, 58, iconX);
    P_('FULL THROTTLE', RED, tFull - 0.1, tBad - 0.1, 58, iconX);
    P_('BAD IDEA', RED, tBad - 0.1, tMoving - 0.2, 62, iconX);
    P_('IT LOVES A MOVING TARGET', RED, tMoving - 0.2, tClunk - 0.1, 44, iconWarn);
    floatText('CLUNK!', W / 2, 700, t, tClunk - 0.05, tClunk + 1.1, 140, YEL, -0.06);
    P_('UP YOU GO', RED, tUp - 0.15, tOver - 0.1, 60, iconX);
    P_('DOWN THE PRIZE CHUTE', RED, tDown - 0.15, tRoll - 0.15, 50, iconX);
    P_('YOU WON: 1 CAR', '#c2185b', tRoll - 0.1, tToy - 0.3, 56);
    P_('LIKE A TOY', RED, tToy - 0.25, tRew0, 62, iconX);
  } else {
    P_('STOP', GREEN, tStop - 0.15, tHaz - 0.1, 62, iconCheck);
    P_('HAZARDS ON', GREEN, tHaz - 0.1, tLook - 0.1, 58, iconCheck);
    P_("WHO'S PLAYING?", '#1565c0', tLook - 0.1, tLosing - 0.3, 56);
    P_('LOSING. AGAIN.', '#1565c0', tLosing - 0.2, S('right2').end + 0.4, 56);
    P_('FLASH YOUR HEADLIGHTS', GREEN, tFlash - 0.15, tLeft1 - 0.1, 48, iconCheck);
    floatText('LEFT!', W / 2, 640, t, tLeft1 - 0.05, tLeft2 - 0.1, 120, YEL, -0.06);
    floatText('LEFT!', W / 2, 640, t, tLeft2 - 0.05, tBit - 0.25, 120, YEL, 0.06);
    floatText('A BIT MORE...', W / 2, 640, t, tBit - 0.2, tNow - 0.1, 96, YEL, -0.04);
    floatText('DOWN!', W / 2, 640, t, tNow - 0.05, tDownR + 0.9, 140, YEL, 0.05);
    P_('IT GRABS THE TEDDY', GREEN, tGrabR - 0.2, tOnce - 0.2, 52, iconCheck);
    P_("AND DOESN'T DROP IT!", GREEN, tOnce - 0.15, S('right4').end + 0.3, 50, iconCheck);
    P_('BOY: TEDDY', GREEN, tBoyR - 0.15, tYou - 0.2, 58, iconHeart);
    P_('YOU: THE SPACE', GREEN, tYou - 0.15, S('right5').end + 0.3, 58, iconCheck);
    P_('A THANK-YOU TEDDY', '#c99a1e', tThank - 0.15, S('right7').start - 0.1, 54, iconHeart);
  }
}
window.dbg = { heroP, camera, CLAW, TED };
start(update, hud);
