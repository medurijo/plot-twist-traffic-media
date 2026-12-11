// Episode 103: holiday, you take the car train – up the ramp onto the top deck. A whistle, clunk, the train starts to move
// while you're still driving along the top.
// wrong: quick, find a spot, full throttle -> the train speeds up even faster than you, you slide back wagon after wagon ->
//        the last wagon, whoosh, off the back, plop onto a train going the other way: NEXT STOP: HOME
// right: stop, handbrake, engine off, you're a passenger -> window down, fields, a castle, waving cows -> the conductor:
//        ticket please, click -> best-behaved car: hot chocolate on the roof + blanket on the bonnet -> next morning the
//        seaside, first one off
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, grassMat,
  makeLandscape, GFXOPT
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
const tHoliday = WT('hook1', 'Holiday'), tTake = WT('hook1', 'take'), tUp = WT('hook1', 'Up'), tRampW = WT('hook1', 'ramp'), tOnto = WT('hook1', 'onto'), tDeck = WT('hook1', 'deck');
const tThen = WT('hook2', 'Then'), tWhistle = WT('hook2', 'whistle'), tClunk = WT('hook2', 'Clunk'), tStarts = WT('hook2', 'starts'), tMove = WT('hook2', 'move'),
  tStill = WT('hook2', 'still'), tTop = WT('hook2', 'top'), tWhat = WT('hook2', 'What');
const tQuick = WT('wrong1', 'quick'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tSpeeds = WT('wrong2', 'speeds'), tEven = WT('wrong2', 'Even'), tSlide = WT('wrong2', 'slide'), tWagonA = WT('wrong2', 'wagon', 0), tWagonB = WT('wrong2', 'wagon', 1);
const tLast = WT('wrong3', 'last'), tWhoosh = WT('wrong3', 'Whoosh'), tOff = WT('wrong3', 'Off'), tPlop = WT('wrong3', 'Plop'), tOnto3 = WT('wrong3', 'Onto'), tOther = WT('wrong3', 'other'),
  tNext3 = WT('wrong3', 'Next'), tHome = WT('wrong3', 'home');
const tStop = WT('right2', 'Stop'), tHand = WT('right2', 'Handbrake'), tEngine = WT('right2', 'Engine'), tPass = WT('right2', "You're");
const t3 = S('right3').start, tDown = WT('right3', 'down'), tEnjoy = WT('right3', 'enjoy'), tFields = WT('right3', 'Fields'), tCastle = WT('right3', 'castle'), tWaving = WT('right3', 'waving'), tCows = WT('right3', 'cows');
const t4 = S('right4').start, tWalks = WT('right4', 'walks'), tTicket = WT('right4', 'Ticket'), tClick = WT('right4', 'Click');
const t5 = S('right5').start, tBest = WT('right5', 'best'), tCup = WT('right5', 'cup'), tChoc = WT('right5', 'chocolate'), tBlanket = WT('right5', 'blanket'), tBonnet = WT('right5', 'bonnet');
const t6 = S('right6').start, tSeaside = WT('right6', 'seaside'), tAnd6 = WT('right6', 'And'), tFirst = WT('right6', 'first');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;
const tSea = t6 - 0.05; // cut to the seaside

// ---------------- dimensions ----------------
const WL = 24, GAP = 1.4, WP = WL + GAP, NW = 6, Y2 = 4.3, Y1 = 1.05, X2 = 7.5, SEA_X = 6000;
const RAMP_L = 18.5;   // station ramp: local z 0.3 .. RAMP_L, from Y2 down to 0
const rampH = z => z <= 0.3 ? Y2 : z >= RAMP_L ? 0 : Y2 * (RAMP_L - z) / (RAMP_L - 0.3);
const gapC = i => -(i * WP + WL + GAP / 2); // centre of the gap in front of wagon i
function deckBump(zl) { let b = 0; for (let i = 0; i < NW - 1; i++) b += 0.07 * Math.exp(-(((zl - gapC(i)) / 0.9) ** 2)); return b; }

scene.background = new THREE.Color('#a9c8ea');
scene.fog.near = 320; scene.fog.far = 1400;

// ---------------- landscape ----------------
const COW_Z = -212, CASTLE = V3(-125, 0, -305);
const avoid = (x, z) => (x > -14 && x < 14) || (x > -45 && x < 16 && z > -200 && z < 130) || (x > -42 && x < -6 && Math.abs(z - COW_Z) < 40) || (Math.hypot(x - CASTLE.x, z - CASTLE.z) < 75);
makeLandscape({ avoid, fieldAvoid: (x, z, w, d) => Math.abs(x) - w / 2 < 16 || (Math.hypot(x - CASTLE.x, z - CASTLE.z) < 80), seed: 103, trees: 1300, near: [-60, -150, 200, 400] });
// golden wheat strip along the track on the left (fields!)
{ const wheatT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e2b84f'; c.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,226,140,0.7)' : 'rgba(176,128,40,0.45)'; c.fillRect(R() * w, R() * h, 2, 6 + R() * 8); } }, true);
  wheatT.repeat.set(6, 30); plane(-160, -32, -600, -95, L('#ffffff', { map: wheatT, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.05, 1);
  const w2 = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9a843'; c.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 900; i++) { c.fillStyle = R() < 0.5 ? 'rgba(255,220,130,0.7)' : 'rgba(160,110,30,0.45)'; c.fillRect(R() * w, R() * h, 2, 6 + R() * 8); } }, true);
  w2.repeat.set(5, 18); plane(16, 140, -650, -250, L('#ffffff', { map: w2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 0.05, 1);
  // hay bales on the stubble
  instanced(new THREE.CylinderGeometry(0.9, 0.9, 1.3, 14), L('#d6a64a'), [[-30, 0.9, -280], [-44, 0.9, -300], [-38, 0.9, -330], [-60, 0.9, -265], [30, 0.9, -300], [52, 0.9, -340]].map(([x, y, z]) => [x, y, z, 0, 1, 1, 1]), true); }
// castle on a hill
{ const hill = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14), L('#6e9a45', { flatShading: true })); hill.scale.set(70, 26, 62); hill.position.set(CASTLE.x, -4, CASTLE.z); hill.receiveShadow = true; scene.add(hill);
  const C = new THREE.Group(); C.position.set(CASTLE.x, 19, CASTLE.z); scene.add(C); const stone = STD('#d9cdb4', { roughness: 0.9 }), roofM = STD('#2f5fa8', { roughness: 0.6 });
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; C.add(m); return m; };
  for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) { add(new THREE.CylinderGeometry(3.4, 3.8, 20, 14), stone, x, 10, z); add(new THREE.ConeGeometry(4.4, 9, 14), roofM, x, 24.5, z); }
  for (const [w, d, x, z] of [[28, 2, 0, -12], [28, 2, 0, 12], [2, 24, -14, 0], [2, 24, 14, 0]]) { add(new THREE.BoxGeometry(w, 12, d), stone, x, 6, z);
    for (let k = -w / 2 + 1; k < w / 2; k += 2.4) if (w > d) add(new THREE.BoxGeometry(1.2, 1.4, d + 0.2), stone, x + k, 12.7, z); else for (let k2 = -d / 2 + 1; k2 < d / 2; k2 += 2.4) add(new THREE.BoxGeometry(w + 0.2, 1.4, 1.2), stone, x, 12.7, z + k2); }
  add(new THREE.CylinderGeometry(5.5, 6, 30, 16), stone, 0, 15, 0); add(new THREE.ConeGeometry(7, 13, 16), roofM, 0, 36.5, 0);
  add(new THREE.CylinderGeometry(0.15, 0.15, 7, 6), STD('#555'), 0, 46, 0);
  const fT = canvasTex(128, 80, (c, w, h) => { c.fillStyle = '#e53935'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd60a'; c.beginPath(); c.arc(w / 2, h / 2, 18, 0, PI * 2); c.fill(); });
  const fl = add(new THREE.PlaneGeometry(6, 3.6), STD('#fff', { map: fT, side: THREE.DoubleSide }), 3, 47.5, 0); fl.rotation.y = 0.9;
  // windows
  const winM = STD('#3a2a1c'); for (const [x, z] of [[-14, -12], [14, -12], [-14, 12], [14, 12]]) add(new THREE.BoxGeometry(1.2, 2.2, 1.2), winM, x + 2.9, 14, z + 2.0);
  C.rotation.y = 0.7; }

// ---------------- tracks ----------------
const railM = STD('#9aa0a6', { metalness: 0.7, roughness: 0.35 }), sleeperM = L('#6b5640'), ballastM = L('#8d8577');
function track(x, z0, z1) {
  plane(x - 2.4, x + 2.4, z0, z1, ballastM, 0.04, 30);
  for (const s of [-0.72, 0.72]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, z1 - z0), railM); r.position.set(x + s, 0.28, (z0 + z1) / 2); r.receiveShadow = true; scene.add(r); }
  const list = []; for (let z = z0 + 0.4; z < z1; z += 1.25) list.push([x, 0.12, z, 0, 1, 1, 1]);
  instanced(new THREE.BoxGeometry(2.5, 0.16, 0.32), sleeperM, list, false);
}
track(0, -780, 0.5); track(X2, -780, 200); track(SEA_X, -230, 0.5);

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person({ body = '#1e5aa8', hat = null, hatCol = '#1f3a6b', stache = false, scale = 1, hair = null }) {
  const g = new THREE.Group(); const arms = [];
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 10), STD(body)); b.position.y = 0.85; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.62; g.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  if (stache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.16, 4, 8), STD('#6d4c41')); m.rotation.z = PI / 2; m.position.set(0, -0.06, 0.27); hd.add(m); }
  if (hair) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, PI * 2, 0, PI / 2), STD(hair)); hm.position.y = 0.03; hm.rotation.x = -0.25; hd.add(hm); }
  if (hat === 'cap') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.29, 0.2, 16), STD(hatCol)); c.position.y = 0.22; hd.add(c);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.31, 0.06, 16), STD(hatCol)); top.position.y = 0.33; hd.add(top);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.315, 0.315, 0.06, 16), STD('#ffd60a')); band.position.y = 0.17; hd.add(band);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), STD('#111')); br.position.set(0, 0.13, 0.28); hd.add(br); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.38, 1.25, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), b.material); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth }; scene.add(g); return g;
}

// ---------------- trains ----------------
const CAR_COLS = ['#1e88e5', '#fdd835', '#43a047', '#8e24aa', '#fb8c00', '#00acc1', '#6d4c41', '#f06292', '#9e9e9e', '#3949ab', '#c0ca33', '#26a69a', '#ef5350', '#5c6bc0'];
function makeTrain(col, label, topSlots, lowerCars, seed) {
  const T = new THREE.Group(); scene.add(T);
  const bodyM = STD(col, { roughness: 0.45, metalness: 0.2 }), darkM = STD('#2b2e33', { roughness: 0.7 }), deckM = STD('#7d8288', { roughness: 0.85 }), yelM = STD('#ffc107'), railW = STD('#f2f2f2');
  const add = (geo, mat, x, y, z, p = T, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
  const lT = canvasTex(1536, 96, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.font = '900 64px Inter'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(label, w / 2, h / 2 + 3, w - 40); c.fillStyle = '#ffc107'; c.fillRect(0, h - 10, w, 10); });
  const lM = STD('#ffffff', { map: lT, roughness: 0.5 });
  const deckT = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#80868c'; c.fillRect(0, 0, w, h); c.fillStyle = '#6c7177'; for (let y = 0; y < h; y += 16) c.fillRect(0, y, w, 3); }, true); deckT.repeat.set(1, 8);
  const deckTop = STD('#ffffff', { map: deckT, roughness: 0.9 });
  for (let i = 0; i < NW; i++) {
    const g = new THREE.Group(); g.position.z = -i * WP; T.add(g); const zc = -WL / 2;
    add(new THREE.BoxGeometry(3.3, 0.3, WL), darkM, 0, 0.9, zc, g);
    add(new THREE.BoxGeometry(3.5, 0.3, WL), deckM, 0, Y2 - 0.15, zc, g);
    const top = new THREE.Mesh(new THREE.PlaneGeometry(3.4, WL), deckTop); top.rotation.x = -PI / 2; top.position.set(0, Y2 + 0.005, zc); top.receiveShadow = true; g.add(top);
    for (const s of [-1, 1]) {
      add(new THREE.BoxGeometry(0.12, 0.5, WL), bodyM, s * 1.7, 0.75, zc, g);
      add(new THREE.BoxGeometry(0.14, 0.5, WL), bodyM, s * 1.76, Y2 - 0.45, zc, g);
      const lp = new THREE.Mesh(new THREE.PlaneGeometry(WL - 0.4, 0.46), lM); lp.position.set(s * 1.84, Y2 - 0.45, zc); lp.rotation.y = s * PI / 2; g.add(lp);
      for (let z = -0.3; z >= -WL + 0.2; z -= 4.0) add(new THREE.BoxGeometry(0.16, Y2 - 0.7 - Y1, 0.18), bodyM, s * 1.74, (Y1 + Y2 - 0.7) / 2, z, g);
      add(new THREE.BoxGeometry(0.16, Y2 - 0.7 - Y1, 0.18), bodyM, s * 1.74, (Y1 + Y2 - 0.7) / 2, -WL + 0.1, g);
      // top railing (thin)
      add(new THREE.BoxGeometry(0.06, 0.06, WL), railW, s * 1.78, Y2 + 0.75, zc, g, false);
      for (let z = -0.2; z >= -WL; z -= 3) add(new THREE.BoxGeometry(0.06, 0.75, 0.06), railW, s * 1.78, Y2 + 0.37, z, g, false);
    }
    for (const bz of [-3.2, -WL + 3.2]) { add(new THREE.BoxGeometry(2.4, 0.55, 3.0), darkM, 0, 0.55, bz, g);
      for (const s of [-1, 1]) for (const dz of [-0.85, 0.85]) { const w = add(new THREE.CylinderGeometry(0.42, 0.42, 0.18, 14), STD('#3a3a3a', { metalness: 0.6 }), s * 0.72, 0.45, bz + dz, g, false); w.rotation.z = PI / 2; } }
    if (i < NW - 1) { add(new THREE.BoxGeometry(2.9, 0.06, GAP + 0.9), yelM, 0, Y2 + 0.02, -WL - GAP / 2, g, false); add(new THREE.BoxGeometry(0.35, 0.35, GAP + 0.2), darkM, 0, 0.9, -WL - GAP / 2, g); }
  }
  // locomotive
  { const z0 = -(NW * WP), Lc = 17, zc = z0 - Lc / 2; const locoM = STD(col === '#1d4f91' ? '#d32f2f' : '#2e7d32', { roughness: 0.4, metalness: 0.25 });
    add(new THREE.BoxGeometry(3.3, 0.35, Lc), darkM, 0, 0.9, zc); add(new THREE.BoxGeometry(3.2, 3.5, Lc - 3), locoM, 0, 2.8, zc + 1.5);
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(3.0, 0); sh.lineTo(3.0, 1.9); sh.lineTo(1.6, 3.5); sh.lineTo(0, 3.5); sh.lineTo(0, 0);
    const ng = new THREE.ExtrudeGeometry(sh, { depth: 3.2, bevelEnabled: false }); ng.translate(0, 0, -1.6); ng.rotateY(PI / 2);
    const nose = add(ng, locoM, 0, 1.05, z0 - Lc + 3.0); nose.rotation.y = 0;
    add(new THREE.BoxGeometry(3.25, 0.35, Lc), STD('#ffffff'), 0, 2.2, zc);
    const ws = add(new THREE.PlaneGeometry(2.8, 1.5), STD('#1f2a36', { roughness: 0.1, metalness: 0.6 }), 0, 3.75, z0 - Lc + 0.86); ws.rotation.x = -0.86; ws.rotation.y = PI;
    for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.22, 10, 8), STD('#fffbe8', { emissive: '#fff3b0', emissiveIntensity: 1.2 }), s * 1.0, 1.6, z0 - Lc - 0.02);
    for (const bz of [zc + 5, zc - 5]) add(new THREE.BoxGeometry(2.4, 0.55, 3.2), darkM, 0, 0.55, bz); }
  const cars = [];
  topSlots.forEach((z, k) => { const c = makeCar(CAR_COLS[(k * 5 + seed) % CAR_COLS.length]); T.add(c); placeCar(c, { x: 0, z, h: 0, y: Y2 }); cars.push(c); });
  lowerCars.forEach((z, k) => { const c = makeCar(CAR_COLS[(k * 3 + seed + 4) % CAR_COLS.length]); T.add(c); placeCar(c, { x: 0, z, h: 0, y: Y1 }); cars.push(c); });
  return { T, cars };
}
const SLOTS = []; for (let w = 3; w < NW; w++) for (let k = 0; k < 4; k++) SLOTS.push(-(w * WP) - 2.9 - k * 5.8);
const LOW = []; for (let w = 0; w < NW; w++) for (const k of [0, 2]) LOW.push(-(w * WP) - 4.5 - k * 6.5);
const TRm = makeTrain('#1d4f91', 'CAR TRAIN  ·  SEASIDE EXPRESS', SLOTS, LOW, 0); const TR = TRm.T;
const SL2 = [-6, -12]; for (let w = 2; w < NW; w++) for (let k = 0; k < 4; k++) SL2.push(-(w * WP) - 2.9 - k * 5.8);
const TR2m = makeTrain('#2e7d32', 'CAR TRAIN  ·  HOME', SL2, [], 7); const TR2 = TR2m.T; TR2.rotation.y = PI;
const TR2_DEST = new THREE.Group(); TR2.add(TR2_DEST); // big HOME board on the loco roof
{ const bT = canvasTex(512, 160, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb300'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('HOME', w / 2, h / 2 + 6); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.3), STD('#fff', { map: bT, emissive: '#ffffff', emissiveMap: bT, emissiveIntensity: 0.6 })); b.position.set(0, Y2 + 1.4, -(NW * WP) - 0.6); b.rotation.y = PI; TR2_DEST.add(b); }

// ---------------- station (main set) ----------------
const platM = STD('#c9c2b4', { roughness: 0.9 }), edgeM = STD('#f2f2f2');
{ const p = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.0, 180), platM); p.position.set(-5.7, 0.5, -86); p.receiveShadow = true; p.castShadow = true; scene.add(p);
  const e = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.02, 180), STD('#ffd60a')); e.position.set(-2.65, 1.01, -86); scene.add(e);
  // canopy + building
  const bM = STD('#e8d9bd', { roughness: 0.9 }), rM = STD('#b5462e', { roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.BoxGeometry(9, 6, 26), bM); b.position.set(-14, 3, -46); b.castShadow = b.receiveShadow = true; scene.add(b);
  const r = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.6, 28), rM); r.position.set(-14, 6.3, -46); r.castShadow = true; scene.add(r);
  const sT = canvasTex(1024, 220, (c, w, h) => { c.fillStyle = '#1d4f91'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CAR TRAIN', w / 2, 84, w - 40); c.fillStyle = '#ffd60a'; c.font = '900 64px Inter'; c.fillText('→ SEASIDE  19:05', w / 2, 170, w - 40); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(9, 1.95), STD('#fff', { map: sT })); s.position.set(-9.45, 4.4, -46); s.rotation.y = PI / 2; scene.add(s);
  for (let z = -10; z > -170; z -= 16) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.2, 6), STD('#3c4047')); pole.position.set(-7.6, 3.1, z); pole.castShadow = true; scene.add(pole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.18, 0.3), STD('#3c4047')); lamp.position.set(-7.25, 5.2, z); scene.add(lamp); }
  // road + ramp behind the train
  plane(-3.2, 3.2, RAMP_L, 200, asphaltMat, 0.06, 10);
  for (let z = RAMP_L + 3; z < 200; z += 7) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 3), markMat); ln.rotation.x = -PI / 2; ln.position.set(0, 0.08, z); scene.add(ln); }
}
function makeRamp(x0) {
  const g = new THREE.Group(); g.position.x = x0; scene.add(g); const len = Math.hypot(RAMP_L - 0.3, Y2), ang = Math.atan2(Y2, RAMP_L - 0.3);
  const top = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.25, len), STD('#8a8f95', { roughness: 0.85 })); top.position.set(0, Y2 / 2 - 0.12, (RAMP_L + 0.3) / 2); top.rotation.x = -ang; top.castShadow = top.receiveShadow = true; g.add(top);
  const stT = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffc107' : '#222'; c.beginPath(); c.moveTo(i * 16, h); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16 + 32, 0); c.lineTo(i * 16 + 16, h); c.fill(); } }, true); stT.repeat.set(6, 1);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.5, len), STD('#ffffff', { map: stT })); w.position.set(s * 1.75, Y2 / 2 + 0.2, (RAMP_L + 0.3) / 2); w.rotation.x = -ang; w.castShadow = true; g.add(w); }
  for (const z of [3, 8, 13]) for (const s of [-1, 1]) { const h = rampH(z); const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, h, 0.3), STD('#5a5f66')); p.position.set(s * 1.3, h / 2 - 0.2, z); g.add(p); }
  return g;
}
makeRamp(0);
// platform guard with whistle + paddle
const GUARD = person({ body: '#1d4f91', hat: 'cap', hatCol: '#c62828', stache: true, scale: 1.05 }); GUARD.position.set(-3.7, 1.0, -9.5); GUARD.rotation.y = -0.3;
const PADDLE = new THREE.Group(); GUARD.userData.arms[1].add(PADDLE); PADDLE.position.set(0, -0.7, 0);
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.5, 6), STD('#333')); st.position.y = -0.2; PADDLE.add(st);
  const d = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 20), STD('#e53935')); d.rotation.x = PI / 2; d.position.y = -0.55; PADDLE.add(d);
  const d2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 20), STD('#fff')); d2.rotation.x = PI / 2; d2.position.y = -0.55; PADDLE.add(d2); }
const WHISTLE = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.16, 8), STD('#c0c0c0', { metalness: 0.8 })); WHISTLE.rotation.x = PI / 2; WHISTLE.position.set(0, -0.12, 0.34); GUARD.userData.hd.add(WHISTLE);

// cows (left side, they wave a hoof)
const COWS = [];
{ const spotT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fafafa'; c.fillRect(0, 0, w, h); c.fillStyle = '#222'; const R = rng(3); for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(R() * w, R() * h, 14 + R() * 22, 10 + R() * 16, R() * 3, 0, PI * 2); c.fill(); } });
  const bodyM = STD('#ffffff', { map: spotT, roughness: 0.8 }), pinkM = STD('#f4a7b0'), hornM = STD('#f3ead2'), legM = STD('#f5f5f5'), hoofM = STD('#333');
  for (let i = 0; i < 5; i++) {
    const g = new THREE.Group(); scene.add(g);
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.75, 1.5, 6, 12), bodyM); b.rotation.x = PI / 2; b.position.y = 1.5; g.add(b);
    const hd = new THREE.Group(); hd.position.set(0, 2.05, -1.55); g.add(hd);
    const sk = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 10), bodyM); sk.scale.set(0.9, 0.95, 1.05); hd.add(sk);
    const mz = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), pinkM); mz.scale.set(1.15, 0.8, 0.8); mz.position.set(0, -0.2, -0.38); hd.add(mz);
    for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), STD('#7a3b44')); n.position.set(s * 0.14, -0.18, -0.66); hd.add(n);
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), STD('#fff')); e.position.set(s * 0.22, 0.12, -0.4); hd.add(e);
      const pu = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), eyeM); pu.position.set(s * 0.23, 0.12, -0.49); hd.add(pu);
      const h = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 8), hornM); h.position.set(s * 0.32, 0.5, 0); h.rotation.z = -s * 0.6; hd.add(h);
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), pinkM); ear.scale.set(1.4, 0.5, 0.8); ear.position.set(s * 0.55, 0.2, 0.05); hd.add(ear); }
    const legs = [];
    for (const [x, z] of [[-0.45, -0.9], [0.45, -0.9], [-0.45, 0.9], [0.45, 0.9]]) { const p = new THREE.Group(); p.position.set(x, 1.1, z); g.add(p);
      const l = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.14, 1.1, 8), legM); l.position.y = -0.55; p.add(l); const hf = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.16, 8), hoofM); hf.position.y = -1.08; p.add(hf); legs.push(p); }
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6), legM); tail.position.set(0, 1.4, 1.55); tail.rotation.x = 0.3; g.add(tail);
    g.traverse(o => o.isMesh && (o.castShadow = true));
    g.position.set(-16 - (i % 2) * 4.5 - i * 0.8, 0, COW_Z - 10 + i * 5.2); g.rotation.y = -PI / 2 + 0.25 * (hash(i) - 0.5); g.scale.setScalar(1.15);
    COWS.push({ g, legs, hd, ph: i * 0.9 }); } }

// ---------------- seaside set (x = SEA_X) ----------------
{ const sandM = L('#ecd9a6'), seaT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(17); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(190,225,240,${0.3 + R() * 0.5})`; c.fillRect(R() * w, R() * h, 10 + R() * 30, 2); } }, true); seaT.repeat.set(60, 30);
  plane(SEA_X - 400, SEA_X + 400, -400, 30, L('#8fcf62', { map: grassMat.map }), -0.01, 40);
  plane(SEA_X - 400, SEA_X + 400, 29.5, 52, sandM, 0.02, 40);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1600, 900), STD('#2a9bd1', { map: seaT, roughness: 0.25, metalness: 0.05 })); sea.rotation.x = -PI / 2; sea.position.set(SEA_X, 0.0, 500); sea.receiveShadow = true; scene.add(sea);
  plane(SEA_X - 400, SEA_X + 400, 48, 54, L('#f7fbff'), 0.03, 10); // foam line
  plane(SEA_X - 400, SEA_X + 400, 23.5, 29.5, asphaltMat, 0.05, 12);
  plane(SEA_X - 3.2, SEA_X + 3.2, RAMP_L, 23.6, asphaltMat, 0.05, 4);
  for (let x = SEA_X - 400; x < SEA_X + 400; x += 7) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(3, 0.16), markMat); ln.rotation.x = -PI / 2; ln.position.set(x, 0.07, 26.5); scene.add(ln); }
  makeRamp(SEA_X);
  const p = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.0, 180), platM); p.position.set(SEA_X - 5.7, 0.5, -86); p.receiveShadow = true; scene.add(p);
  const sT = canvasTex(1024, 220, (c, w, h) => { c.fillStyle = '#00838f'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SEASIDE', w / 2, 84, w - 40); c.fillStyle = '#ffd60a'; c.font = '900 64px Inter'; c.fillText('WELCOME! ☀', w / 2, 170, w - 40); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.73), STD('#fff', { map: sT })); sg.position.set(SEA_X - 7.4, 4.2, -14); sg.rotation.y = PI / 2; scene.add(sg);
  for (const z of [-17, -11]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.4, 6), STD('#3c4047')); pole.position.set(SEA_X - 7.4, 2.4, z); scene.add(pole); }
  // palms
  const trunkM = STD('#8d6e4f'), leafM = STD('#3f9a3a', { side: THREE.DoubleSide });
  for (const [x, z] of [[-26, 33], [-12, 36], [14, 34], [30, 37], [48, 33], [-44, 35], [-60, 34], [-36, 16], [22, 14]]) { const g = new THREE.Group(); g.position.set(SEA_X + x, 0, z); scene.add(g);
    const c = new THREE.CatmullRomCurve3([V3(0, 0, 0), V3(0.4, 3, 0.2), V3(1.2, 6, 0.4), V3(2.0, 8.5, 0.5)]); const tr = new THREE.Mesh(new THREE.TubeGeometry(c, 12, 0.28, 8), trunkM); tr.castShadow = true; g.add(tr);
    for (let k = 0; k < 7; k++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 4.2), leafM); lf.geometry.translate(0, 2.1, 0); lf.position.set(2.0, 8.5, 0.5); lf.rotation.set(1.05, k * 2 * PI / 7, 0, 'YXZ'); lf.castShadow = true; g.add(lf); }
    g.rotation.y = hash(Math.round(x)) * 6; }
  // beach huts + umbrellas
  const hutCols = ['#e53935', '#1e88e5', '#fdd835', '#43a047', '#fb8c00'];
  for (let k = 0; k < 6; k++) { const x = SEA_X - 70 + k * 6; const h = new THREE.Mesh(new THREE.BoxGeometry(4, 3.2, 3.6), STD(hutCols[k % 5])); h.position.set(x, 1.6, 33); h.castShadow = true; scene.add(h);
    const r = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 4), STD('#fafafa')); r.rotation.y = PI / 4; r.position.set(x, 3.9, 33); scene.add(r); }
  for (const [x, z, c] of [[20, 42, '#e53935'], [36, 44, '#1e88e5'], [-20, 43, '#fdd835'], [5, 45, '#43a047']]) { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 6), STD('#ddd')); pole.position.set(SEA_X + x, 1.3, z); scene.add(pole);
    const u = new THREE.Mesh(new THREE.ConeGeometry(1.8, 0.8, 12), STD(c)); u.position.set(SEA_X + x, 2.8, z); u.castShadow = true; scene.add(u); }
  // lighthouse on a rock
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(12, 1), STD('#7d756a', { flatShading: true })); rock.scale.set(1.3, 0.6, 1.1); rock.position.set(SEA_X - 70, 0, 140); scene.add(rock);
  const lhT = canvasTex(64, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e53935'; c.fillRect(0, i * 32, w, 32); } });
  const lh = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 4.2, 28, 20), STD('#fff', { map: lhT })); lh.position.set(SEA_X - 70, 20, 140); lh.castShadow = true; scene.add(lh);
  const lan = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 3, 16), STD('#fff8d0', { emissive: '#ffe082', emissiveIntensity: 0.8 })); lan.position.set(SEA_X - 70, 35.5, 140); scene.add(lan);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(3.4, 3, 16), STD('#c62828')); cap.position.set(SEA_X - 70, 38.5, 140); scene.add(cap);
  // distant sailboats
  for (const [x, z] of [[40, 160], [110, 240], [-150, 220]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 6), STD('#fff')); b.position.set(SEA_X + x, 0.4, z); scene.add(b);
    const s = new THREE.Mesh(new THREE.ConeGeometry(2.2, 7, 3), STD('#fff')); s.position.set(SEA_X + x, 4.5, z); s.scale.z = 0.15; scene.add(s); }
}

// ---------------- conductor ----------------
const COND = person({ body: '#1d4f91', hat: 'cap', hatCol: '#1d4f91', stache: true, scale: 1.0 }); TR.add(COND); COND.visible = false;
const PUNCH = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.08), STD('#c0c0c0', { metalness: 0.8 })); PUNCH.position.set(0, -0.7, 0.05); COND.userData.arms[0].add(PUNCH);

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const BG = hero.userData.bodyG;
// open driver's window (dark opening that grows from the top) + driver leaning out
const WIN_G = new THREE.PlaneGeometry(0.8, 0.42); WIN_G.translate(0, -0.21, 0);
const WIN = new THREE.Mesh(WIN_G, STD('#16181b', { roughness: 0.9 })); WIN.position.set(-0.845, 1.43, -0.5); WIN.rotation.y = -PI / 2; BG.add(WIN);
const DRV = new THREE.Group(); BG.add(DRV); DRV.position.set(-0.92, 1.2, -0.52);
{ const h = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), skinM); DRV.add(h);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10, 0, PI * 2, 0, PI / 2.2), STD('#4e342e')); hair.position.y = 0.02; hair.rotation.x = -0.2; DRV.add(hair);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 0.3), STD('#111', { roughness: 0.2 })); gl.position.set(-0.17, 0.04, -0.02); DRV.add(gl);
  const sm = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 12, PI), STD('#5d1a1a')); sm.rotation.set(0, -PI / 2, PI); sm.position.set(-0.19, -0.08, -0.02); DRV.add(sm); }
const ARM = new THREE.Group(); BG.add(ARM); ARM.position.set(-0.9, 1.0, -0.2);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.55, 8), STD('#ffb300')); a.position.y = 0.27; ARM.add(a); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), skinM); hd.position.y = 0.58; ARM.add(hd); }
// ticket on the windscreen
const TICKET = new THREE.Group(); BG.add(TICKET);
{ const tT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#fffdf2'; c.fillRect(0, 0, w, h); c.fillStyle = '#1d4f91'; c.fillRect(0, 0, w, 34); c.fillStyle = '#fff'; c.font = '900 24px Inter'; c.textAlign = 'center'; c.fillText('CAR TRAIN', w / 2, 25);
    c.fillStyle = '#111'; c.font = '900 30px Inter'; c.fillText('→ SEASIDE', w / 2, 74); c.font = '700 20px Inter'; c.fillText('1 CAR · TOP DECK', w / 2, 106); c.fillStyle = '#2b2e33'; c.beginPath(); c.arc(214, 92, 11, 0, PI * 2); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), STD('#fff', { map: tT, roughness: 0.6 })); TICKET.add(m);
  const nrm = V3(0, 0.58, -0.815).normalize(); const P = V3(-0.42, 1.12, -1.205).addScaledVector(nrm, 0.09); TICKET.position.copy(P); TICKET.lookAt(P.clone().add(nrm)); }
TICKET.visible = false;
// hot chocolate on the roof
const MUG = new THREE.Group(); BG.add(MUG); MUG.position.set(0.25, 1.645, 0.2);
{ const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.36, 18), STD('#fafafa')); c.position.y = 0.18; MUG.add(c);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.205, 0.195, 0.08, 18), STD('#e53935')); band.position.y = 0.2; MUG.add(band);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.185, 18), STD('#6d3b1f')); top.rotation.x = -PI / 2; top.position.y = 0.33; MUG.add(top);
  const cream = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), STD('#fff8ee')); cream.scale.y = 0.6; cream.position.y = 0.36; MUG.add(cream);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.03, 8, 14), STD('#fafafa')); h.position.set(0.22, 0.18, 0); MUG.add(h);
  MUG.traverse(o => o.isMesh && (o.castShadow = true)); }
MUG.visible = false;
// checkered blanket draped over the bonnet
const BLK = new THREE.Group(); BG.add(BLK);
{ const bT = canvasTex(256, 256, (c, w, h) => { const n = 8; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#c62828' : '#fafafa'; c.fillRect(i * w / n, j * h / n, w / n + 1, h / n + 1); }
    c.fillStyle = 'rgba(120,0,0,0.25)'; for (let i = 0; i < n; i++) c.fillRect(i * w / n + w / n / 2 - 3, 0, 6, h); });
  const m = STD('#ffffff', { map: bT, roughness: 0.95, side: THREE.DoubleSide });
  const g = new THREE.BufferGeometry(); const pos = [], uv = [], idx = []; const NU = 14, NV = 14;
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const u = i / NU, v = j / NV; const x = lerp(-1.18, 1.18, u); let z = lerp(-1.32, -2.55, v); let y;
    const zb = Math.max(z, -2.2); y = 1.02 - 0.05 * ((zb + 1.3) / -0.9) ** 2; // bonnet top
    if (z < -2.2) { const d = -2.2 - z; z = -2.2 - 0.12 * Math.min(d, 0.25) / 0.25; y = 1.0 - d * 1.15; } // front flap hangs down
    if (Math.abs(x) > 0.95) { const d = Math.abs(x) - 0.95; y -= d * 1.6; } // side flaps
    const xx = Math.sign(x) * Math.min(Math.abs(x), 0.99 + 0.03 * Math.max(0, Math.abs(x) - 0.95));
    pos.push(xx, y + 0.03, z); uv.push(u, v); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, m); mesh.castShadow = true; mesh.receiveShadow = true; BLK.add(mesh); }
BLK.visible = false;
// rosette (best-behaved car) on the aerial side of the roof
const STAR = new THREE.Group(); BG.add(STAR); STAR.position.set(-0.35, 1.66, 0.35);
{ const sT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffc107'; c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 60, a = -PI / 2 + i * PI / 5; c.lineTo(64 + r * Math.cos(a), 64 + r * Math.sin(a)); } c.fill(); c.strokeStyle = '#e65100'; c.lineWidth = 5; c.stroke(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.62), STD('#fff', { map: sT, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, emissive: '#ffb300', emissiveMap: sT, emissiveIntensity: 0.3 })); m.position.y = 0.36; STAR.add(m);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 6), STD('#555')); st.position.y = 0.18; STAR.add(st); STAR.userData.m = m; }
STAR.visible = false;

// puffs
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const POOL = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
// main train travel distance D (world rear z = -D)
const D_hook = mono([[0, 0], [tClunk, 0], [tMove, 2.4], [REW, 11]]);
const D_wrong = mono([[REW, 11], [tFull, 25], [tSpeeds, 38], [tEven + 0.8, 62], [tWagonB + 0.3, 110], [tWhoosh, 150], [tPlop + 0.5, 180], [tRew0, 270]]);
const D_right = mono([[tRew1, 11], [tStop, 20], [t3, 62], [tFields, 150], [t4, 230], [t5, 300], [tSea, 400]]);
function Dm(t) { if (t < REW + 0.001) return D_hook(t) + (t > tClunk ? 0.22 * Math.exp(-(t - tClunk) * 5) * Math.sin((t - tClunk) * 22) : 0); return isRight(t) ? D_right(t) : D_wrong(t); }
// hero local z on the main train (station: local == world while D = 0)
const Z_hook = mono([[0, 44], [tUp, 21], [tDeck + 0.15, -1], [tWhistle, -8], [tClunk, -12], [tMove, -24], [tTop, -37], [REW, -45]]);
const Z_wr1 = mono([[REW, -45], [tFull, -58], [tBad, -63.5], [tEven, -64.6], [tEven + 0.45, -64.8]]);
const tS0 = tEven + 0.45, ACC = 12.5, zG1 = -24.7; // slide back with constant acceleration
const tS1 = tS0 + Math.sqrt(2 * (zG1 + 64.8) / ACC), vS1 = ACC * (tS1 - tS0);
const zEnd = -2.25, DEC = vS1 * vS1 / (2 * (zEnd - zG1)), tS2 = tS1 + vS1 / DEC;
function Z_wrong(t) { if (t < tS0) return Z_wr1(t); if (t < tS1) return -64.8 + 0.5 * ACC * (t - tS0) ** 2; if (t < tS2) { const d = t - tS1; return zG1 + vS1 * d - 0.5 * DEC * d * d; }
  return zEnd + 1.2 * ramp(t, tWhoosh - 0.55, tWhoosh); }
const Z_right = mono([[tRew1, -45], [tStop - 0.6, -56], [tStop + 0.5, -61], [tHand, -61.5], [TOTAL, -61.5]]);
const ZH_R = -61.5;
console.warn('slide times', tS0.toFixed(2), tS1.toFixed(2), tS2.toFixed(2), 'v', vS1.toFixed(1), 'wagonA', tWagonA.toFixed(2), 'wagonB', tWagonB.toFixed(2), 'last', tLast.toFixed(2));
// second train (opposite direction) – hero lands on its wagon 1
const tL = tWhoosh + 0.02, tP = tPlop + 0.02, V2 = 12, ZL2 = -40;
let P_LAUNCH = null, V_LAUNCH = null;
const LAND = V3(X2, Y2, 0);
const Z2 = t => -0.5 * 0 + (LAND_Z0 + V2 * (t - tP));
let LAND_Z0 = 0;
{ // launch point = rear of main train at tL
  const zl = Z_wrong(tL); const D = D_wrong(tL), Dd = (D_wrong(tL + 0.02) - D_wrong(tL - 0.02)) / 0.04;
  P_LAUNCH = V3(0, Y2, zl - D); V_LAUNCH = V3(1.5, 7.5, -Dd + 9); LAND.z = P_LAUNCH.z - 9; LAND_Z0 = LAND.z + ZL2; }
// seaside path (world, TR at SEA_X with D = 0)
const SZ = mono([[tSea, -15.5], [tAnd6, -6], [tFirst + 0.4, 5], [tFirst + 1.1, RAMP_L]]);
const tArc0 = tFirst + 1.1, tArc1 = tArc0 + 1.2, SX = mono([[tArc1, SEA_X + 8], [tExam + 2.4, SEA_X - 14], [tExam + 5.5, SEA_X - 24], [TOTAL, SEA_X - 25.5]]);
function heroPose(t) {
  const right = isRight(t);
  if (right && t >= tSea) {
    if (t < tArc0) { const z = SZ(t); const zr = z + 1.38, zf = z - 1.38; return { p: V3(SEA_X, (rampH(zr) + rampH(zf)) / 2, z), h: 0, pitch: Math.atan2(rampH(zf) - rampH(zr), 2.76), zl: z, mode: 'sea' }; }
    if (t < tArc1) { const u = ease((t - tArc0) / (tArc1 - tArc0)), phi = u * PI / 2, R = 8; return { p: V3(SEA_X + 8 - R * Math.cos(phi), 0, RAMP_L + R * Math.sin(phi)), h: phi, pitch: 0, zl: 0, mode: 'sea' }; }
    return { p: V3(SX(t), 0, RAMP_L + 8), h: PI / 2, pitch: 0, zl: 0, mode: 'sea' }; }
  if (!right && t > REW + 0.001 && t >= tL) {
    if (t < tP) { const u = (t - tL) / (tP - tL), T = tP - tL; const h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
      const V1 = V3(0, -6, V2); const p = P_LAUNCH.clone().multiplyScalar(h00).addScaledVector(V_LAUNCH, h10 * T).addScaledVector(LAND, h01).addScaledVector(V1, h11 * T); p.y += 2.5 * Math.sin(PI * u);
      return { p, h: PI * ease(u), pitch: 0.5 * Math.sin(PI * u), roll: 0.35 * Math.sin(2 * PI * u), mode: 'air' }; }
    const z = Z2(t) - ZL2; return { p: V3(X2, Y2 + (t - tP < 0.5 ? 0.35 * Math.exp(-(t - tP) * 8) * Math.abs(Math.sin((t - tP) * 18)) : 0), z), h: PI, pitch: 0, mode: 'tr2' }; }
  const zl = t < REW + 0.001 ? Z_hook(t) : right ? Z_right(t) : Z_wrong(t);
  const D = Dm(t);
  if (zl > 0.3 - 1.38) { const zr = zl + 1.38, zf = zl - 1.38; const hr = zr > 0.3 ? rampH(zr) : Y2, hf = zf > 0.3 ? rampH(zf) : Y2;
    let pitch = Math.atan2(hf - hr, 2.76), y = (hr + hf) / 2;
    if (!right && t > REW && zr > 0) { // teeter at the rear edge
      const k = clamp((zl + 2.25) / 1.2); pitch = 0.32 * k + (t > tS2 ? 0.05 * Math.sin((t - tS2) * 14) * Math.exp(-(t - tS2) * 2) : 0); y = Y2 - 0.25 * k; }
    return { p: V3(0, y, zl - D), h: 0, pitch, zl, mode: 'main' }; }
  return { p: V3(0, Y2 + deckBump(zl), zl - D), h: 0, pitch: 0, zl, mode: 'main' };
}

// ---------------- camera ----------------
let HP = V3(), CARW = V3(0, 1, 0), TRW = V3();
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const CW = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const TC = (off, look, fov = 40) => () => [TRW.clone().add(V3(...off)), TRW.clone().add(V3(...look)), fov];       // main-train frame
const TH = (off, fov = 40) => () => [TRW.clone().add(V3(...off)), CARW.clone(), fov];                               // train-frame position, look at hero
const LH = (p, fov = 40) => () => [V3(...p), CARW.clone(), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, CW([-5, 8, 22], [0, 1, -30], 44)],
  [tUp - 0.25, CW([-5, 8.5, 22], [0, 1, -30], 44)],
  ...cut(tUp - 0.2, CW([-2.5, 5.6, 11], [0, 1.0, -8], 44)),
  [tThen - 0.1, CW([-2.5, 5.8, 11.5], [0, 1.0, -8], 44)],
  ...cut(tThen - 0.05, Ac([-11, 3.8, 3], [-3.0, 2.9, -10], 40)),
  [tClunk - 0.12, Ac([-10.8, 3.8, 2.5], [-3.0, 2.9, -10], 40)],
  ...cut(tClunk - 0.08, Ac([-22, 26, 14], [0, 3.5, -50], 42)),
  [tStill - 0.15, Ac([-22, 26, 12], [0, 3.5, -58], 42)],
  ...cut(tStill - 0.1, CW([-1.6, 4.6, 11.5], [-0.5, 0.3, -12], 44)),
  [S('hook2').end + 0.6, CW([-1.5, 4.8, 12], [-0.5, 0.3, -12], 44)],
  // wrong
  ...cut(S('wrong1').start - 0.1, CW([2.6, 2.4, -9.5], [0, 0.9, 0], 42)),
  [tFull - 0.1, CW([2.4, 2.3, -9.0], [0, 0.9, 0], 42)],
  ...cut(tBad - 0.1, TH([14, 9, -48], 44)),
  [tEven - 0.1, TH([14, 9, -50], 44)],
  ...cut(tEven - 0.05, CW([-2.4, 2.2, -8], [0, 1.0, 0], 42)),
  [tSlide - 0.15, CW([-2.4, 2.2, -8], [0, 1.0, 0], 42)],
  ...cut(tSlide - 0.1, CW([-2.8, 3.8, -10.5], [0, 0.8, 2], 44)),
  [S('wrong2').end + 0.2, CW([-2.8, 3.8, -10.5], [0, 0.8, 2], 44)],
  ...cut(tLast - 0.3, TH([-5.5, 7.5, 8], 42)),
  [tWhoosh - 0.05, TH([-5.5, 7.5, 8], 42)],
  ...cut(tWhoosh, () => [P_LAUNCH.clone().add(V3(-12, 9, -24)), P_LAUNCH.clone().add(V3(4, 1.5, -3)), 46]),
  [tPlop + 0.25, () => [P_LAUNCH.clone().add(V3(-12, 9, -24)), LAND.clone().add(V3(0, 1, 2)), 46]],
  ...cut(tOnto3 - 0.1, CW([-3.5, 2.8, 9.5], [0, 1.0, 0], 42)),
  [tNext3 - 0.1, CW([-3.6, 2.9, 9.2], [0, 1.0, 0], 42)],
  ...cut(tNext3 - 0.05, CW([1.8, 4.2, 9.5], [0, 1.0, -2], 44)),
  [tRew0, CW([2.0, 4.6, 10.5], [0, 1.0, -2], 44)],
  // right
  ...cut(tRew1, CW([-1.5, 4.8, 12], [-0.5, 0.3, -12], 44)),
  [tStop - 0.2, CW([-1.5, 4.6, 11], [-0.5, 0.3, -12], 44)],
  ...cut(tStop - 0.15, CW([-2.8, 2.5, -8.5], [0, 0.9, 0], 42)),
  [tPass - 0.1, CW([-2.6, 2.6, -8.2], [0, 0.9, 0], 42)],
  ...cut(tPass - 0.05, CW([-10, 9, -9], [0, 0.6, 0], 44)),
  [t3 - 0.1, CW([-10, 8.6, -7], [0, 0.6, 0], 44)],
  ...cut(t3 - 0.05, CW([-4.2, 1.9, -3.4], [-0.6, 1.15, 0], 40)),
  [tEnjoy - 0.1, CW([-4.0, 1.9, -3.2], [-0.6, 1.15, 0], 40)],
  ...cut(tFields - 0.1, CW([-30, 22, 18], [0, 0, -8], 46)),
  [tCastle - 0.15, CW([-30, 22, 14], [0, 0, -10], 46)],
  ...cut(tCastle - 0.1, () => [CARW.clone().add(V3(4.5, 4.2, 6.5)), CASTLE.clone().add(V3(0, 22, 0)), 38]),
  [tWaving - 0.1, () => [CARW.clone().add(V3(4.5, 4.2, 6.5)), CASTLE.clone().add(V3(0, 22, 0)), 38]],
  ...cut(tWaving - 0.05, Ac([-8, 2.4, COW_Z - 14], [-19, 1.6, COW_Z + 1.5], 38)),
  [tCows + 0.5, Ac([-8.3, 2.4, COW_Z - 13.5], [-19, 1.6, COW_Z + 1.5], 38)],
  ...cut(tCows + 0.55, CW([-4.3, 2.1, -3.8], [-0.6, 1.2, 0], 40)),
  [t4 - 0.1, CW([-4.1, 2.1, -3.6], [-0.6, 1.2, 0], 40)],
  ...cut(t4 - 0.05, CW([-3.6, 3.3, -10.5], [-0.8, 1.0, -3], 42)),
  [tTicket - 0.2, CW([-3.6, 3.1, -9.5], [-0.8, 1.2, -2], 42)],
  ...cut(tTicket - 0.15, CW([-3.4, 2.3, -5.2], [-0.6, 1.3, -0.6], 40)),
  [t5 - 0.1, CW([-3.3, 2.3, -5.0], [-0.6, 1.3, -0.6], 40)],
  ...cut(t5 - 0.05, CW([2.8, 3.6, -7.6], [0, 1.1, -0.3], 42)),
  [tBlanket - 0.25, CW([2.6, 3.5, -7.2], [0, 1.1, -0.3], 42)],
  ...cut(tBlanket - 0.2, CW([1.9, 2.4, -5.6], [0, 1.0, -1.0], 40)),
  [tSea - 0.05, CW([2.0, 2.5, -5.8], [0, 1.0, -0.8], 40)],
  ...cut(tSea, Ac([SEA_X + 30, 18, 110], [SEA_X, 2, 0], 44)),
  [tAnd6 - 0.1, Ac([SEA_X + 27, 17, 104], [SEA_X, 2, -2], 44)],
  ...cut(tAnd6 - 0.05, LH([SEA_X + 9, 4.2, 30], 42)),
  [tArc1, LH([SEA_X + 10, 4.0, 31], 42)],
  ...cut(tArc1 + 0.1, LH([SEA_X + 1, 2.8, 14.5], 40)),
  [TOTAL, LH([SEA_X - 12, 3.2, 15.5], 40)],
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
  const right = isRight(t); poolI = 0; const sea = right && t >= tSea;
  scene.background.set(sea ? '#b5d9f2' : '#a9c8ea');
  GFXOPT.sunDir = sea ? [-70, 55, -95] : [-110, 58, 45];
  // ---- trains ----
  const D = sea ? 0 : Dm(t);
  TR.position.set(sea ? SEA_X : 0, 0, -D); TR.updateMatrixWorld(true); TRW = TR.position.clone();
  TR2.visible = !right && t > tBad; TR2.position.set(X2, 0, Z2(t)); TR2.updateMatrixWorld(true);
  // ---- hero ----
  const hp = heroPose(t);
  placeCar(hero, { x: hp.p.x, z: hp.p.z, h: hp.h, y: hp.p.y, pitch: hp.pitch || 0, roll: hp.roll || 0 });
  const BGr = hero.userData.bodyG; BGr.rotation.set(0, 0, 0); BGr.position.y = 0;
  { let spin; if (hp.mode === 'main') { spin = -hp.zl / 0.34; if (!right && t > tFull - 0.1 && t < tL) spin = -hp.zl / 0.34 + -(t - tFull) * 55; }
    else if (hp.mode === 'sea') spin = t < tArc0 ? -SZ(t) / 0.34 : t < tArc1 ? 40 * ease((t - tArc0) / (tArc1 - tArc0)) : -(SX(t) - SEA_X) / 0.34 * -1;
    else if (hp.mode === 'air') spin = -(t - tFull) * 55; else spin = -(tP - tFull) * 55 - (t - tP) * 8 * Math.exp(-(t - tP));
    hero.userData.wheels.forEach(w => w.rotation.x = spin); }
  hero.updateMatrixWorld(true); HP = hp.p; CARW = hero.localToWorld(V3(0, 0.8, 0));
  // reversing lights at the seaside
  hero.userData.tl.emissiveIntensity = sea && t < tArc1 ? 1.6 : 0.35;
  // tyre smoke while spinning on the deck
  if (!right && t > tFull && t < tL) { const k = clamp((t - tFull) / 0.6);
    for (let n = 0; n < 14; n++) { const ph = (t * 2.4 + n / 14) % 1; const side = n % 2 ? 1 : -1; const P = hero.localToWorld(V3(side * 0.85, 0.3 + ph * 1.0, 1.5 + ph * 2.8)); puff(P, 0.6 + ph * 1.6, 0.6 * (1 - ph) * k, '#e8e8e8'); } }
  if (!right && t > tP - 0.03 && t < tP + 1.0) for (let k = 0; k < 10; k++) { const ph = clamp((t - tP) * 1.6 - hash(k) * 0.15); const dir = V3(hash(k + 3) - 0.5, 0.3 + hash(k + 5) * 0.5, hash(k + 7) - 0.5).normalize();
    puff(HP.clone().add(V3(0, 0.4, 0)).addScaledVector(dir, 1.2 + ph * 3), 1.2 + ph * 1.8, 0.7 * (1 - ph), '#f2efe8'); }
  // window + driver
  const wOpen = right ? ramp(t, tDown - 0.45, tDown + 0.2) : 0;
  WIN.scale.y = Math.max(0.001, wOpen); WIN.visible = wOpen > 0.01;
  DRV.visible = wOpen > 0.7; DRV.position.x = -0.92 - 0.06 * ramp(t, tDown, tEnjoy);
  ARM.visible = DRV.visible && right && ((t > tWaving - 0.2 && t < t4) || (sea && t > tExam - 0.4));
  { const wave = right && ((t > tWaving - 0.2 && t < t4) || (sea && t > tExam - 0.4)); const restZ = PI / 2 + 0.25; ARM.rotation.set(0, 0, wave ? 0.35 * Math.sin(t * 9) : restZ);
    if (!wave) ARM.rotation.set(-PI / 2 + 0.05, 0, 0.0); }
  // ticket, star, mug, blanket
  TICKET.visible = right && t > tClick - 0.02; TICKET.scale.setScalar(TICKET.visible ? back((t - tClick + 0.02) / 0.3) : 1);
  STAR.visible = right && t > tBest - 0.1; if (STAR.visible) { const k = back((t - tBest + 0.1) / 0.35); STAR.scale.setScalar(Math.max(0.01, k)); STAR.userData.m.lookAt(camera.position); }
  MUG.visible = right && t > tChoc - 0.2; if (MUG.visible) { const u = clamp((t - tChoc + 0.2) / 0.45); MUG.position.y = 1.645 + 1.6 * (1 - easeOut(u)); MUG.scale.setScalar(lerp(0.6, 1, u));
    for (let n = 0; n < 6; n++) { const ph = (t * 0.6 + n / 6) % 1; puff(hero.localToWorld(V3(0.25 + 0.08 * Math.sin(t * 3 + n), 2.1 + ph * 1.0, 0.2)), 0.25 + ph * 0.5, 0.45 * Math.sin(PI * ph), '#ffffff'); } }
  BLK.visible = right && t > tBlanket - 0.25; if (BLK.visible) { const u = clamp((t - tBlanket + 0.25) / 0.55); BLK.position.y = 1.3 * (1 - easeOut(u)); BLK.position.z = -0.6 * (1 - u); BLK.rotation.x = -0.35 * (1 - u); }
  // ---- guard (hook) ----
  { const A = GUARD.userData.arms; const blow = t > tWhistle - 0.3 && t < tClunk + 0.8 && t < REW + 0.01 + 100 * (right ? 0 : 1);
    const up = ramp(t, tWhistle - 0.3, tWhistle) * (1 - ramp(t, tClunk + 0.6, tClunk + 1.0));
    A[1].rotation.set(0, 0, 0.15 + 2.6 * up); A[0].rotation.set(-1.2 * up, 0, -0.3 * up);
    WHISTLE.visible = up > 0.05; GUARD.userData.mouth.scale.set(1, up > 0.5 ? 0.5 : 1, 1); GUARD.visible = !sea; }
  // ---- conductor (right4/5) ----
  COND.visible = right && t > t4 - 0.3 && t < tSea;
  if (COND.visible) { const zStop = ZH_R - 0.95; const z = mono([[t4 - 0.3, ZH_R + 9], [tTicket - 0.3, zStop], [TOTAL, zStop]])(t);
    const walking = t < tTicket - 0.3; COND.position.set(-1.38, Y2 + (walking ? 0.05 * Math.abs(Math.sin(t * 7)) : 0), z); COND.rotation.y = walking ? 0 + PI : PI + 0.9 - 0.15;
    COND.rotation.y = walking ? PI : 2.6;
    const A = COND.userData.arms; const sw = walking ? 0.5 * Math.sin(t * 7) : 0;
    const punch = ramp(t, tTicket - 0.1, tTicket + 0.25) * (1 - ramp(t, tClick + 0.3, tClick + 0.7));
    const give = ramp(t, tCup - 0.3, tChoc) * (1 - ramp(t, tChoc + 0.4, tChoc + 0.8)) + ramp(t, tBlanket - 0.5, tBlanket - 0.15) * (1 - ramp(t, tBlanket + 0.4, tBlanket + 0.8));
    const salute = ramp(t, tBest - 0.2, tBest + 0.2) * (1 - ramp(t, tCup - 0.4, tCup - 0.1));
    A[0].rotation.set(sw - 1.3 * punch - 1.2 * give, 0, 0); A[1].rotation.set(-sw - 1.4 * give, 0, salute * 2.6);
    PUNCH.visible = t < tClick + 0.8; COND.userData.mouth.scale.set(1, (t > tTicket - 0.1 && t < tTicket + 0.8) || (t > tBest - 0.2 && t < tBest + 1.2) ? 1.8 : 1, 1); }
  // ---- cows ----
  COWS.forEach(({ g, legs, hd, ph }, i) => { const wave = right && t > tWaving - 0.4; const a = wave ? 1.9 + 0.45 * Math.sin(t * 8 + ph) : 0;
    legs[0].rotation.set(wave ? 0.2 : 0, 0, wave ? -(2.35 + 0.4 * Math.sin(t * 8 + ph)) : 0); legs[0].position.set(wave ? -0.62 : -0.45, wave ? 1.85 : 1.1, -0.9); g.visible = !right || t > tWaving - 0.12; hd.rotation.set(0, 0.25 * Math.sin(t * 1.3 + ph), wave ? 0.15 * Math.sin(t * 4 + ph) : 0); });
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t < REW && Math.abs(t - tClunk - 0.1) < 0.3) ? 0.07 : (!right && Math.abs(t - tP - 0.05) < 0.3 && t > REW) ? 0.06 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 1.2, 0))), guard: project(GUARD.localToWorld(V3(0, 2.3, 0))), cond: project(COND.localToWorld(V3(0, 2.3, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 540, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('HOLIDAY TIME!', '#0288d1', tHoliday - 0.1, tTake - 0.1, 54); P_('THE CAR TRAIN', '#0288d1', tTake - 0.05, tUp - 0.15, 54); P_('TOP DECK', '#0288d1', tOnto - 0.1, S('hook1').end + 0.3, 54); }
  if (!right) {
    floatText('TWEEEET!', W / 2, 760, t, tWhistle - 0.1, tClunk - 0.05, 120, YEL, -0.08);
    floatText('CLUNK!', W / 2, 760, t, tClunk - 0.05, tStarts + 0.2, 140, YEL, 0.06);
    P_('THE TRAIN IS MOVING', '#e65100', tStarts - 0.1, tStill - 0.15, 50, iconWarn);
    P_('...AND YOU\'RE STILL DRIVING', RED, tStill - 0.1, tWhat - 0.25, 48, iconWarn);
    P_('QUICK, FIND A SPOT!', RED, tQuick - 0.1, tFull - 0.1, 54);
    P_('FULL THROTTLE!', RED, tFull - 0.1, tBad - 0.15, 56);
    P_('THE TRAIN SPEEDS UP', RED, tSpeeds - 0.15, tEven - 0.15, 52);
    P_('EVEN FASTER THAN YOU', RED, tEven - 0.1, tSlide - 0.15, 52);
    P_('SLIDING BACK...', RED, tSlide - 0.1, S('wrong2').end + 0.2, 54);
    P_('THE LAST WAGON', RED, tLast - 0.15, tWhoosh - 0.1, 54, iconWarn);
    floatText('WHOOSH!', W / 2 - 60, 720, t, tWhoosh - 0.05, tPlop - 0.05, 120, YEL, -0.1);
    floatText('PLOP!', W / 2 + 60, 800, t, tPlop - 0.05, tOnto3 + 0.4, 140, YEL, 0.08);
    P_('WRONG TRAIN', RED, tOnto3 - 0.05, tNext3 - 0.1, 54, iconX);
    P_('NEXT STOP: HOME', RED, tNext3 - 0.05, tRew0 - 0.05, 58);
  } else {
    P_('STOP', GREEN, tStop - 0.1, tHand - 0.1, 58, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tEngine - 0.15, 56, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tPass - 0.15, 56, iconCheck);
    P_('YOU\'RE A PASSENGER NOW', GREEN, tPass - 0.1, t3 - 0.1, 48, iconHeart);
    P_('WINDOW DOWN', GREEN, t3 - 0.05, tEnjoy - 0.15, 54, iconCheck);
    P_('ENJOY THE VIEW', GREEN, tEnjoy - 0.1, tFields - 0.15, 54, iconHeart);
    P_('FIELDS', GREEN, tFields - 0.05, tCastle - 0.12, 56);
    P_('A CASTLE', GREEN, tCastle - 0.05, tWaving - 0.12, 56);
    P_('WAVING COWS', GREEN, tWaving - 0.05, t4 - 0.1, 56, iconHeart);
    P_('THE CONDUCTOR', GREEN, tWalks - 0.3, tTicket - 0.2, 54);
    bubble('TICKET, PLEASE!', screen.cond, tTicket - 0.1, tClick + 0.2, 46);
    floatText('CLICK!', W / 2, 760, t, tClick - 0.05, tClick + 0.9, 140, YEL, -0.06);
    P_('BEST-BEHAVED CAR ON THE TRAIN', GREEN, tBest - 0.15, tCup - 0.2, 42, iconHeart);
    P_('HOT CHOCOLATE', GREEN, tCup - 0.1, tBlanket - 0.25, 56, iconCheck);
    P_('A BLANKET FOR YOUR BONNET', GREEN, tBlanket - 0.15, tSea - 0.1, 46, iconCheck);
    P_('NEXT MORNING: THE SEASIDE', '#0288d1', t6 - 0.05, tAnd6 - 0.1, 46);
    P_('FIRST ONE OFF!', GREEN, tAnd6 - 0.05, tExam - 0.2, 56, iconCheck);
  }
}
window.dbg = { hero, TR, TR2 };
start(update, hud);
