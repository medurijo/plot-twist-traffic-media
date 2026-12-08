// Episode 98: drive-through at the bank. You pop your paperwork into the little tube: whoosh, gone. Then the tube goes
// whoosh again, much louder - and now it's sucking in your car.
// wrong: not my car! reverse, full throttle -> the harder you pull, the harder it sucks -> slurp, you're in the tube
//        (squeezed tiny, a bulge in the pipe) -> whoosh across the whole town in a clear tube, over the rooftops, a loop
//        -> pop! straight into the bank vault, on a pile of gold bars: DEPOSITED (the vault door closes)
// right: don't fight it, engine off, handbrake, hazards -> the teller looks up from her coffee: oops, wrong button,
//        she pressed SUCK, not SEND -> click, the tube lets go and gently puffs you back into your lane -> to say sorry
//        the tube sends a capsule: inside a lollipop, a really big one -> off you go, lollipop on your roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, blink, hemi, sun, makeWheel,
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
const bez = (a, b, c, d, u) => { const v = 1 - u; return a.clone().multiplyScalar(v * v * v).addScaledVector(b, 3 * v * v * u).addScaledVector(c, 3 * v * u * u).addScaledVector(d, u * u * u); };

// ---------------- timing ----------------
const tBank = WT('hook1', 'bank'), tYou = WT('hook1', 'You'), tPaper = WT('hook1', 'paperwork'), tInto = WT('hook1', 'into'), tTube1 = WT('hook1', 'tube'), tWh1 = WT('hook1', 'Whoosh'), tGone = WT('hook1', 'Gone');
const tThen = WT('hook2', 'Then'), tWh2 = WT('hook2', 'whoosh'), tMuch = WT('hook2', 'Much'), tLouder = WT('hook2', 'louder'), tAndH = WT('hook2', 'And'), tSucking = WT('hook2', 'sucking'), tCarH = WT('hook2', 'car'), tWhat = WT('hook2', 'What');
const tNot = WT('wrong1', 'not'), tRev = WT('wrong1', 'Reverse'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tHarder = WT('wrong2', 'harder'), tPull = WT('wrong2', 'pull'), tHarder2 = WT('wrong2', 'harder', 1), tSucks = WT('wrong2', 'sucks'), tSlurp = WT('wrong2', 'Slurp'), tYoure = WT('wrong2', "You're");
const t3 = S('wrong3').start, tAcross = WT('wrong3', 'across'), tOver = WT('wrong3', 'Over'), tLoop = WT('wrong3', 'loop'), tAnd3 = WT('wrong3', 'And'), tPop = WT('wrong3', 'pop'), tStraight = WT('wrong3', 'Straight'), tVault = WT('wrong3', 'vault'), tDep = WT('wrong3', 'Deposited');
const tExamF = WT('wrong4', 'Exam');
const tDont = WT('right2', "Don't"), tEngine = WT('right2', 'Engine'), tHand = WT('right2', 'Handbrake'), tHaz = WT('right2', 'Hazard');
const tTeller = WT('right3', 'teller'), tLooks = WT('right3', 'looks'), tCoffee = WT('right3', 'coffee'), tOops = WT('right3', 'Oops'), tWrongB = WT('right3', 'Wrong'), tButton = WT('right3', 'button'), tShe = WT('right3', 'She'), tSuck = WT('right3', 'suck'), tSend = WT('right3', 'send');
const tClick = WT('right4', 'Click'), tTube4 = WT('right4', 'tube'), tLets = WT('right4', 'lets'), tGo4 = WT('right4', 'go'), tGently = WT('right4', 'gently'), tPuffs = WT('right4', 'puffs'), tLane = WT('right4', 'lane');
const t5 = S('right5').start, tSorry = WT('right5', 'sorry'), tTube5 = WT('right5', 'tube'), tSends = WT('right5', 'sends'), tCapsule = WT('right5', 'capsule'), tInside = WT('right5', 'Inside'), tLolly = WT('right5', 'lollipop'), tReally = WT('right5', 'really'), tBig = WT('right5', 'big');
const t6 = S('right6').start, tOff = WT('right6', 'off'), tLolly6 = WT('right6', 'lollipop'), tRoof = WT('right6', 'roof'), tPaper6 = WT('right6', 'Paperwork'), tDone = WT('right6', 'done');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world: drive-through lane next to the bank, small town behind ----------------
const BG = new THREE.Color('#a6d6ff');
scene.background = BG.clone(); scene.fog = new THREE.Fog(new THREE.Color('#d2e8f7'), 170, 900);
hemi.color.set('#f2f6ff'); hemi.groundColor.set('#a39a88');
plane(-1500, 1500, -1500, 1500, L('#9cc46a'), -0.03, 40);
const paveM = L('#ffffff', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#cfc6b6'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(120,110,95,0.35)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 32) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true) });
plane(-240, 30, -40, 40, paveM, -0.01, 60);
const roadM = L('#ffffff', { map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#50535a'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 7000; i++) { const v = 66 + R() * 38 | 0; c.fillStyle = `rgb(${v},${v},${v + 6})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); } }, true) });
const LX0 = -1.5, LX1 = 2.0;                              // drive-through lane (car drives -z)
plane(LX0, LX1, -500, 60, roadM, 0.02, 8);
plane(-240, -9.5, -5.5, 5.5, roadM, 0.015, 8);            // town street (x) behind the bank
const mk = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const yelM = L('#ffd200', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (const x of [LX0 + 0.1, LX1 - 0.1]) plane(x - 0.06, x + 0.06, -500, 60, mk, 0.04, 4);
plane(LX0 + 0.3, LX1 - 0.3, -2.95, -2.75, mk, 0.04, 4);   // stop line
// painted arrow + DRIVE-THRU text on the lane (behind the car)
{ const aT = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 64px Inter'; c.fillText('DRIVE', w / 2, 330); c.fillText('THRU', w / 2, 400); c.beginPath(); c.moveTo(w / 2, 40); c.lineTo(w / 2 + 70, 150); c.lineTo(w / 2 + 28, 150); c.lineTo(w / 2 + 28, 260); c.lineTo(w / 2 - 28, 260); c.lineTo(w / 2 - 28, 150); c.lineTo(w / 2 - 70, 150); c.closePath(); c.fill(); });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 4.4), new THREE.MeshLambertMaterial({ map: aT, transparent: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.x = -PI / 2; m.position.set((LX0 + LX1) / 2, 0.045, 9.5); scene.add(m); }
// kerb island for the kiosk + bollards
const KX = -2.3, KZ = -0.6;
{ const isl = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.16, 7), STD('#d9d4ca', { roughness: 0.9 })); isl.position.set(KX, 0.08, KZ); isl.receiveShadow = isl.castShadow = true; scene.add(isl);
  const yb = STD('#ffcc00'), bk = STD('#222');
  for (const z of [KZ + 3.0, KZ - 3.0]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 1.0, 12), yb); b.position.set(KX + 0.45, 0.66, z); b.castShadow = true; scene.add(b); const r = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.12, 12), bk); r.position.set(KX + 0.45, 0.85, z); scene.add(r); } }
// kerbs along the lane
for (const x of [LX0 - 0.1, LX1 + 0.1]) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 560), L('#d5d1c8')); k.position.set(x, 0.07, -220); k.receiveShadow = true; scene.add(k); }

// colourful town houses (same style as ep101)
const wallCols = ['#f4c6a5', '#f7e1a0', '#bfe0f2', '#f2b8c6', '#cfe8c0', '#e6d0f2', '#ffd59e', '#c8e6e0'], roofCols = ['#a6452f', '#7a3b2a', '#5a4a44', '#b5562e'];
const winM = STD('#3b5a78', { roughness: 0.2, metalness: 0.3 }), frameM = STD('#ffffff');
function house(x, z, ry, w, d, hgt, i) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wl = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, d), STD(wallCols[i % wallCols.length], { roughness: 0.9 })); wl.position.y = hgt / 2; g.add(wl);
  const shp = new THREE.Shape(); shp.moveTo(-w / 2 - 0.3, 0); shp.lineTo(0, w * 0.45); shp.lineTo(w / 2 + 0.3, 0); shp.lineTo(-w / 2 - 0.3, 0);
  const rg = new THREE.ExtrudeGeometry(shp, { depth: d + 0.5, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.5) / 2);
  const rf = new THREE.Mesh(rg, STD(roofCols[i % roofCols.length], { roughness: 0.8 })); rf.position.y = hgt; g.add(rf);
  const nf = Math.floor((hgt - 1) / 3), nw = Math.floor(w / 2.6);
  for (let f = 0; f < nf; f++) for (let k = 0; k < nw; k++) { const wx = -w / 2 + (k + 0.5) * w / nw, wy = 2.2 + f * 3;
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.7), frameM); fr.position.set(wx, wy, d / 2 + 0.02); g.add(fr);
    const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 1.45), winM); wn.position.set(wx, wy, d / 2 + 0.03); g.add(wn); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g;
}
{ let i = 0;
  for (const side of [-1, 1]) for (let x = 31; x < 240; x += 0) { const w = 8 + hash(i + 5) * 3, hgt = 7 + Math.floor(hash(i + 9) * 3) * 3; house(-(x + w / 2), side * 10.5, side > 0 ? PI : 0, w, 9, hgt, i++ * 3 + (side > 0 ? 1 : 0)); x += w + 0.4; }
  // a row on the far side of the lane (background of the bank-facing shots is the bank; this fills the +x side)
  for (let z = -70; z < 70; z += 0) { const w = 8 + hash(i + 5) * 3, hgt = 7 + Math.floor(hash(i + 9) * 3) * 3; house(26, z + w / 2, -PI / 2, w, 9, hgt, i++ * 5); z += w + 0.6; } }
// trees on the grass strip between the lane and the far houses
{ const trunkM = STD('#6d4c41'), leafM = STD('#4f9a3a', { roughness: 0.9 }), leafM2 = STD('#6cb33f', { roughness: 0.9 });
  for (let k = 0; k < 14; k++) { const z = -60 + k * 9.5 + hash(k) * 3, x = 12 + hash(k + 40) * 5; if (Math.abs(z) < 4 && x < 13) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 2.4, 8), trunkM); tr.position.y = 1.2; g.add(tr);
    const cr = new THREE.Mesh(new THREE.SphereGeometry(1.9 + hash(k + 7) * 0.6, 14, 10), k % 2 ? leafM : leafM2); cr.position.y = 3.6; cr.scale.y = 1.15; g.add(cr); g.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true)); } }

// ---------------- the bank ----------------
const BANK = { x0: -27, x1: -9.0, z0: -14, z1: 12, h: 9 };
const bankM = STD('#f3efe6', { roughness: 0.85 }), bankDark = STD('#2a4d7a', { roughness: 0.6 });
function bx(x0, x1, y0, y1, z0, z1, m = bankM, cast = true) { const b = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); b.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); b.castShadow = cast; b.receiveShadow = true; scene.add(b); return b; }
const BOOTH = { z0: -11, z1: -7, xb: -13.2, wz0: -10.2, wz1: -7.8, wy0: 1.0, wy1: 2.6 };
bx(BANK.x0, BOOTH.xb, 0, BANK.h, BANK.z0, BANK.z1);                      // main body
bx(BOOTH.xb, BANK.x1, 0, BANK.h, BANK.z0, BOOTH.z0);                     // annex left of booth
bx(BOOTH.xb, BANK.x1, 0, BANK.h, BOOTH.z1, BANK.z1);                     // annex right of booth
bx(BOOTH.xb, BANK.x1, 3.2, BANK.h, BOOTH.z0, BOOTH.z1);                  // above booth
// booth front wall with the window opening
const FW = BANK.x1 - 0.3;
bx(FW, BANK.x1, 0, BOOTH.wy0, BOOTH.z0, BOOTH.z1); bx(FW, BANK.x1, BOOTH.wy1, 3.2, BOOTH.z0, BOOTH.z1);
bx(FW, BANK.x1, BOOTH.wy0, BOOTH.wy1, BOOTH.z0, BOOTH.wz0); bx(FW, BANK.x1, BOOTH.wy0, BOOTH.wy1, BOOTH.wz1, BOOTH.z1);
// window frame + sill
{ const fm = STD('#2a4d7a', { roughness: 0.5, metalness: 0.3 });
  bx(BANK.x1 - 0.02, BANK.x1 + 0.12, BOOTH.wy0 - 0.12, BOOTH.wy0, BOOTH.wz0 - 0.12, BOOTH.wz1 + 0.12, fm);
  bx(BANK.x1 - 0.02, BANK.x1 + 0.12, BOOTH.wy1, BOOTH.wy1 + 0.12, BOOTH.wz0 - 0.12, BOOTH.wz1 + 0.12, fm);
  for (const z of [BOOTH.wz0 - 0.06, BOOTH.wz1 + 0.06]) bx(BANK.x1 - 0.02, BANK.x1 + 0.12, BOOTH.wy0, BOOTH.wy1, z - 0.06, z + 0.06, fm);
  bx(BANK.x1, BANK.x1 + 0.55, BOOTH.wy0 - 0.08, BOOTH.wy0, BOOTH.wz0, BOOTH.wz1, STD('#cfd8dc', { metalness: 0.6, roughness: 0.3 })); }
// booth interior: floor, inner walls colour, back poster, desk, light
{ const inM = STD('#ffe9c7', { roughness: 0.9, side: THREE.BackSide });
  const room = new THREE.Mesh(new THREE.BoxGeometry(BANK.x1 - 0.3 - BOOTH.xb, 3.2, BOOTH.z1 - BOOTH.z0), inM); room.position.set((BANK.x1 - 0.3 + BOOTH.xb) / 2, 1.6, (BOOTH.z0 + BOOTH.z1) / 2); room.receiveShadow = true; room.userData.noAO = true; scene.add(room);
  const pT = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a4d7a'; c.fillRect(0, 0, w, 70); c.fillStyle = '#fff'; c.font = '900 44px Inter'; c.textAlign = 'center'; c.fillText('SAVE!', w / 2, 50); c.fillStyle = '#ffb300'; c.beginPath(); c.arc(w / 2, 190, 80, 0, PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 110px Inter'; c.fillText('€', w / 2, 228); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 1.12), STD('#fff', { map: pT })); ps.rotation.y = PI / 2; ps.position.set(BOOTH.xb + 0.02, 1.9, -8.2); scene.add(ps);
  const cl = new THREE.Mesh(new THREE.CircleGeometry(0.28, 24), STD('#fff')); cl.rotation.y = PI / 2; cl.position.set(BOOTH.xb + 0.02, 2.4, -9.9); scene.add(cl);
  const clh = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.2, 0.03), STD('#222')); clh.position.set(BOOTH.xb + 0.04, 2.47, -9.9); scene.add(clh);
  const bl = new THREE.PointLight('#fff1d8', 9, 7, 1.4); bl.position.set(-10.4, 2.9, -9); scene.add(bl); }
const DESK_TOP = 1.02;
bx(-10.25, FW - 0.02, 0, DESK_TOP, -10.4, -7.6, STD('#8d6e63', { roughness: 0.7 }), false);
// signs
{ const sT = canvasTex(1024, 192, (c, w, h) => { c.fillStyle = '#2a4d7a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffc93c'; c.beginPath(); c.arc(110, h / 2, 62, 0, PI * 2); c.fill(); c.fillStyle = '#2a4d7a'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', 110, h / 2 + 4); c.fillStyle = '#fff'; c.font = '900 118px Inter'; c.fillText('PLOT BANK', 590, h / 2 + 6, 800); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(10, 1.875), STD('#fff', { map: sT, roughness: 0.5 })); s.rotation.y = PI / 2; s.position.set(BANK.x1 + 0.03, 7.3, 2.5); scene.add(s);
  const dT = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#ffc93c'; c.fillRect(0, 0, w, h); c.fillStyle = '#1b2f4d'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DRIVE-THRU', w / 2, h / 2 + 3); });
  const d = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.49), STD('#fff', { map: dT })); d.rotation.y = PI / 2; d.position.set(BANK.x1 + 0.03, 2.95, -9.0); scene.add(d);
  // columns / blue base band on the facade
  bx(BANK.x1, BANK.x1 + 0.08, 0, 0.6, BANK.z0, BOOTH.z0, bankDark); bx(BANK.x1, BANK.x1 + 0.08, 0, 0.6, BOOTH.z1, BANK.z1, bankDark);
  for (const z of [-4.5, 0.5, 5.5, 10.5]) bx(BANK.x1, BANK.x1 + 0.35, 0, BANK.h - 0.6, z - 0.35, z + 0.35, STD('#ffffff', { roughness: 0.6 }));
  bx(BANK.x1, BANK.x1 + 0.5, BANK.h - 0.6, BANK.h, BANK.z0, BANK.z1, STD('#ffffff', { roughness: 0.6 }));
  for (const z of [-2.0, 3.0, 8.0]) for (const y of [2.2, 4.8]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), winM); w.rotation.y = PI / 2; w.position.set(BANK.x1 + 0.02, y, z); scene.add(w); } }

// ---------------- the teller ----------------
const skinM = STD('#f2c7a5', { roughness: 0.7 }), eyeM = STD('#151515');
const TEL = { g: new THREE.Group() }; scene.add(TEL.g);
TEL.g.position.set(-10.75, 0.12, -9.0); TEL.g.rotation.y = PI / 2;   // faces +x (the lane)
{ const g = TEL.g; const body = STD('#8e44ad', { roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.85, 16), body); b.position.y = 1.0; g.add(b);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.08, 12), STD('#ffffff')); col.position.y = 1.43; g.add(col);
  const head = new THREE.Group(); head.position.y = 1.66; g.add(head); TEL.head = head;
  head.add(new THREE.Mesh(new THREE.SphereGeometry(0.27, 20, 16), skinM));
  const hairM = STD('#7b4a2a', { roughness: 0.85 });
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.285, 20, 14, 0, PI * 2, 0, PI * 0.52), hairM); hair.rotation.x = -0.35; hair.position.set(0, 0.03, -0.03); head.add(hair);
  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 10), hairM); bun.position.set(0, 0.25, -0.17); head.add(bun);
  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.32, 6), STD('#ffca28')); pen.rotation.z = 1.2; pen.position.set(0, 0.27, -0.17); head.add(pen);
  TEL.eyes = []; TEL.pup = [];
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), STD('#ffffff')); w.position.set(s * 0.095, 0.04, 0.225); w.scale.set(1, 1, 0.6); head.add(w); TEL.eyes.push(w);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), eyeM); p.position.set(s * 0.095, 0.035, 0.262); head.add(p); TEL.pup.push(p);
    const gl = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.014, 8, 24), STD('#c2185b', { roughness: 0.3 })); gl.position.set(s * 0.1, 0.04, 0.275); head.add(gl);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), new THREE.MeshStandardMaterial({ color: '#dff3ff', transparent: true, opacity: 0.18, roughness: 0.05 })); lens.position.set(s * 0.1, 0.04, 0.276); lens.userData.noAO = true; head.add(lens);
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 5), STD('#c2185b')); arm.rotation.x = PI / 2; arm.position.set(s * 0.2, 0.05, 0.15); head.add(arm);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.022, 0.02), hairM); br.position.set(s * 0.1, 0.16, 0.25); head.add(br); (TEL.brows = TEL.brows || []).push(br); }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.014, 0.014), STD('#c2185b')); bridge.position.set(0, 0.05, 0.28); head.add(bridge);
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), STD('#e8a882')); nz.position.set(0, -0.03, 0.27); head.add(nz);
  TEL.mouth = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), STD('#8c1c2b')); TEL.mouth.position.set(0, -0.13, 0.235); head.add(TEL.mouth);
  for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#f49a9a', { roughness: 0.9 })); ch.position.set(s * 0.16, -0.06, 0.2); ch.scale.set(1, 0.6, 0.4); head.add(ch); }
  TEL.arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.36, 1.33, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.6, 8), body); a.position.y = -0.3; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), skinM); h.position.y = -0.62; p.add(h); return p; });
  // coffee mug in her left hand (arms[0])
  const mug = new THREE.Group(); mug.position.y = -0.66; TEL.arms[0].add(mug); TEL.mug = mug;
  const mT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#e53935'; c.font = '900 40px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♥ BANK', w / 2 + 64, h / 2 + 2); }, false);
  const mm = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.17, 16), [STD('#fff', { map: mT }), STD('#4e342e'), STD('#fff')]); mug.add(mm);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.014, 6, 12), STD('#fff')); hd.position.set(0.08, 0, 0); mug.add(hd);
  g.traverse(o => { if (o.isMesh && !o.userData.noAO) o.castShadow = true; }); }
scene.updateMatrixWorld(true);
// control panel on the desk with two big buttons, placed under her reaching right hand (arms[1])
const PANEL = new THREE.Group(); scene.add(PANEL);
const BTN = {};
{ const sh = TEL.arms[1].getWorldPosition(new THREE.Vector3());
  const P = V3(-9.95, DESK_TOP + 0.09, sh.z - 0.05); PANEL.position.copy(P); PANEL.lookAt(P.clone().add(V3(0.55, 1.0, 0)));
  const pT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#37474f'; rr2(c, 0, 0, w, h, 30); c.fill(); c.fillStyle = '#263238'; rr2(c, 14, 14, w - 28, h - 28, 22); c.fill();
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 56px Inter'; c.fillStyle = '#ff5252'; c.fillText('SUCK', 128, 214); c.fillStyle = '#69f0ae'; c.fillText('SEND', 384, 214); });
  function rr2(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.36), STD('#fff', { map: pT, roughness: 0.5 })); PANEL.add(pl);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.38, 0.08), STD('#263238')); base.position.z = -0.045; PANEL.add(base);
  // NOTE: plane x+ = screen-left/right depends on lookAt; SUCK at local x=-0.18, SEND at +0.18
  for (const [k, x, col] of [['suck', -0.18, '#ff1744'], ['send', 0.18, '#00e676']]) {
    const b = new THREE.Group(); b.position.set(x, 0.04, 0.0); PANEL.add(b);
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 24), STD('#cfd8dc', { metalness: 0.7, roughness: 0.3 })); ring.rotation.x = PI / 2; ring.position.z = 0.015; b.add(ring);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 12, 0, PI * 2, 0, PI / 2), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.25, roughness: 0.25 })); cap.rotation.x = PI / 2; cap.position.z = 0.03; b.add(cap);
    BTN[k] = { g: b, cap }; }
  PANEL.traverse(o => o.isMesh && (o.castShadow = true)); }
scene.updateMatrixWorld(true);
const btnTop = k => BTN[k].g.localToWorld(V3(0, 0, 0.13));

// ---------------- kiosk + overhead pipe ----------------
const KH = 3.2;
const HATCH = V3(KX + 0.46, 1.3, KZ);
{ const km = STD('#2a4d7a', { roughness: 0.45, metalness: 0.2 }), kw = STD('#f5f5f5', { roughness: 0.5 });
  const k1 = new THREE.Mesh(new THREE.BoxGeometry(0.9, KH, 0.9), km); k1.position.set(KX, KH / 2 + 0.16, KZ); scene.add(k1);
  const k2 = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.5, 0.94), kw); k2.position.set(KX, KH + 0.16 - 0.25, KZ); scene.add(k2);
  const lT = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#f5f5f5'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a4d7a'; c.font = '900 60px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TUBE', w / 2, h / 2 + 4); });
  const lb = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.32), STD('#fff', { map: lT })); lb.rotation.y = PI / 2; lb.position.set(KX + 0.475, KH + 0.16 - 0.25, KZ); scene.add(lb);
  // hatch frame (dark hole + chrome ring)
  const hole = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), STD('#101418')); hole.rotation.y = PI / 2; hole.position.set(KX + 0.452, HATCH.y, KZ); scene.add(hole);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.04, 8, 28), STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 })); rg.rotation.y = PI / 2; rg.position.set(KX + 0.46, HATCH.y, KZ); scene.add(rg);
  // little screen + speaker grille + camera dome
  const scT = canvasTex(128, 96, (c, w, h) => { c.fillStyle = '#0b1e33'; c.fillRect(0, 0, w, h); c.fillStyle = '#4fc3f7'; c.font = '900 22px Inter'; c.textAlign = 'center'; c.fillText('HELLO!', w / 2, 40); c.fillText('PUT IN ↓', w / 2, 72); });
  const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.32), new THREE.MeshBasicMaterial({ map: scT, toneMapped: false })); sc.rotation.y = PI / 2; sc.position.set(KX + 0.456, 2.15, KZ); scene.add(sc);
  const cd = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8, 0, PI * 2, 0, PI / 2), STD('#111', { roughness: 0.1 })); cd.rotation.z = -PI / 2; cd.position.set(KX + 0.455, 2.62, KZ); scene.add(cd);
  for (const m of [k1, k2]) { m.castShadow = m.receiveShadow = true; } }
const HDOOR = new THREE.Group(); HDOOR.position.set(KX + 0.47, HATCH.y + 0.27, KZ); scene.add(HDOOR);
{ const d = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.04, 24), STD('#cfd8dc', { metalness: 0.7, roughness: 0.3 })); d.rotation.z = PI / 2; d.position.y = -0.27; HDOOR.add(d);
  const kn = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 0.14), STD('#37474f')); kn.position.set(0.03, -0.45, 0); HDOOR.add(kn); HDOOR.traverse(o => o.isMesh && (o.castShadow = true)); }

// dynamic tube helper (positions + radius per u; parallel-transport frames)
function dynTube(nS, nR, mat) {
  const g = new THREE.BufferGeometry(); const N = (nS + 1) * (nR + 1);
  const pos = new Float32Array(N * 3), nor = new Float32Array(N * 3), uv = new Float32Array(N * 2), idx = [];
  for (let i = 0; i < nS; i++) for (let j = 0; j < nR; j++) { const a = i * (nR + 1) + j, b = a + nR + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  for (let i = 0; i <= nS; i++) for (let j = 0; j <= nR; j++) { uv[(i * (nR + 1) + j) * 2] = i / nS; uv[(i * (nR + 1) + j) * 2 + 1] = j / nR; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; scene.add(mesh);
  const P = Array.from({ length: nS + 1 }, () => new THREE.Vector3()), T = new THREE.Vector3(), Nn = new THREE.Vector3(), B = new THREE.Vector3(), tmp = new THREE.Vector3();
  mesh.userData.set = (fp, fr) => {
    for (let i = 0; i <= nS; i++) P[i].copy(fp(i / nS));
    let first = true;
    for (let i = 0; i <= nS; i++) {
      if (i < nS) T.copy(P[i + 1]).sub(P[i]); else T.copy(P[i]).sub(P[i - 1]); if (T.lengthSq() < 1e-10) T.set(0, 0, 1); T.normalize();
      if (first) { tmp.set(0, 1, 0); if (Math.abs(T.y) > 0.9) tmp.set(1, 0, 0); Nn.crossVectors(T, tmp).normalize(); first = false; }
      else { Nn.addScaledVector(T, -Nn.dot(T)).normalize(); }
      B.crossVectors(T, Nn).normalize(); const r = fr(i / nS);
      for (let j = 0; j <= nR; j++) { const a = j / nR * PI * 2, ca = Math.cos(a), sa = Math.sin(a); const k = (i * (nR + 1) + j) * 3;
        const nx = ca * Nn.x + sa * B.x, ny = ca * Nn.y + sa * B.y, nz = ca * Nn.z + sa * B.z;
        pos[k] = P[i].x + r * nx; pos[k + 1] = P[i].y + r * ny; pos[k + 2] = P[i].z + r * nz; nor[k] = nx; nor[k + 1] = ny; nor[k + 2] = nz; } }
    g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; };
  return mesh;
}
const clearM = (op = 0.26, col = '#cdeeff') => new THREE.MeshStandardMaterial({ color: col, transparent: true, opacity: op, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false, envMapIntensity: 1.5 });
// overhead pipe: kiosk -> up -> over to the bank wall
const PIPE_C = new THREE.CatmullRomCurve3([V3(KX, 2.0, KZ), V3(KX, 3.4, KZ), V3(KX, 4.9, KZ), V3(KX - 0.25, 5.42, KZ), V3(KX - 0.9, 5.6, KZ), V3(-6, 5.6, KZ), V3(BANK.x1 - 3, 5.6, KZ)], false, 'centripetal');
const PIPE_L = PIPE_C.getLength();
const PIPE = dynTube(160, 18, clearM(0.32)); PIPE.userData.noAO = true; PIPE.renderOrder = 2;
const pipeRings = []; for (const u of [0.3, 0.5, 0.7, 0.86]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.035, 8, 20), STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 })); const p = PIPE_C.getPointAt(u), tn = PIPE_C.getTangentAt(u); r.position.copy(p); r.quaternion.setFromUnitVectors(V3(0, 0, 1), tn); r.castShadow = true; scene.add(r); pipeRings.push(r); }
{ const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.12, 20), STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 })); col.position.set(KX, KH + 0.2, KZ); scene.add(col);
  const wc = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 20), STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 })); wc.rotation.z = PI / 2; wc.position.set(BANK.x1 + 0.07, 5.6, KZ); scene.add(wc); }

// the hose + mouth (out of the hatch)
const HOSE = dynTube(70, 20, clearM(0.4, '#a8dcff')); HOSE.userData.noAO = true; HOSE.renderOrder = 2;
const MOUTH = new THREE.Group(); scene.add(MOUTH);
{ const pts = []; for (let k = 0; k <= 12; k++) { const u = k / 12; pts.push(new THREE.Vector2(0.62 + 0.38 * Math.pow(u, 2.6), u * 1.2)); }
  const bell = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), STD('#ff7043', { roughness: 0.45, side: THREE.DoubleSide })); MOUTH.add(bell);
  const inner = new THREE.Mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p.x * 0.97, p.y)), 32), STD('#2b1a1a', { roughness: 0.9, side: THREE.BackSide })); MOUTH.add(inner);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 10, 40), STD('#eceff1', { metalness: 0.9, roughness: 0.2 })); rim.rotation.x = PI / 2; rim.position.y = 1.2; MOUTH.add(rim);
  const rim2 = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.06, 10, 36), STD('#eceff1', { metalness: 0.9, roughness: 0.2 })); rim2.rotation.x = PI / 2; rim2.position.y = 0.0; MOUTH.add(rim2);
  MOUTH.traverse(o => o.isMesh && (o.castShadow = true)); }
const MLEN = 1.2;   // bell length in units of R

// ---------------- the town tube ride (wrong) ----------------
const RIDE_R = 0.85, CS = 0.42;            // tube radius, squeezed car scale
const LOOP = { cx: -116, cy: 28.5, R: 7.2, z0: 12, z1: 15.5 };
const RIDE_PTS = [];
let RIDE_LOOP0 = 0, RIDE_LOOP1 = 0;
{ const a1 = new THREE.CatmullRomCurve3([V3(-18, 5, KZ), V3(-18, 12, KZ), V3(-21, 18.5, 0.5), V3(-32, 21.5, 5), V3(-52, 22, 11), V3(-75, 21.5, 12), V3(-95, 21.3, 12), V3(LOOP.cx, LOOP.cy - LOOP.R, LOOP.z0)], false, 'centripetal');
  for (let k = 0; k <= 400; k++) RIDE_PTS.push(a1.getPointAt(k / 400));
  RIDE_LOOP0 = RIDE_PTS.length - 1;
  for (let k = 1; k <= 160; k++) { const a = k / 160 * PI * 2; RIDE_PTS.push(V3(LOOP.cx - LOOP.R * Math.sin(a), LOOP.cy - LOOP.R * Math.cos(a), lerp(LOOP.z0, LOOP.z1, sm01(k / 160)))); }
  RIDE_LOOP1 = RIDE_PTS.length - 1;
  const a2 = new THREE.CatmullRomCurve3([V3(LOOP.cx, LOOP.cy - LOOP.R, LOOP.z1), V3(LOOP.cx - 14, 21.2, LOOP.z1), V3(-150, 19, 15.5), V3(-172, 12, 15.5), V3(-185, 2, 15.5), V3(-190, -6, 15.5)], false, 'centripetal');
  for (let k = 1; k <= 200; k++) RIDE_PTS.push(a2.getPointAt(k / 200)); }
const RIDE_CUM = [0]; for (let i = 1; i < RIDE_PTS.length; i++) RIDE_CUM.push(RIDE_CUM[i - 1] + RIDE_PTS[i].distanceTo(RIDE_PTS[i - 1]));
const RIDE_LEN = RIDE_CUM[RIDE_CUM.length - 1], S_L0 = RIDE_CUM[RIDE_LOOP0], S_L1 = RIDE_CUM[RIDE_LOOP1];
function rideAt(s) { s = clamp(s, 0, RIDE_LEN); let lo = 0, hi = RIDE_CUM.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (RIDE_CUM[m] < s) lo = m; else hi = m; }
  const u = (s - RIDE_CUM[lo]) / Math.max(1e-6, RIDE_CUM[hi] - RIDE_CUM[lo]); const p = RIDE_PTS[lo].clone().lerp(RIDE_PTS[hi], u); const tn = RIDE_PTS[hi].clone().sub(RIDE_PTS[lo]).normalize(); return { p, tn }; }
class RideCurve extends THREE.Curve { getPoint(u, o = new THREE.Vector3()) { return o.copy(rideAt(u * RIDE_LEN).p); } }
{ const tg = new THREE.TubeGeometry(new RideCurve(), 900, RIDE_R, 16, false); const m = new THREE.Mesh(tg, clearM(0.28)); m.userData.noAO = true; m.renderOrder = 2; scene.add(m);
  const ringM = STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 });
  for (let s = 8; s < RIDE_LEN - 6; s += 7) { const r = rideAt(s); const ring = new THREE.Mesh(new THREE.TorusGeometry(RIDE_R + 0.02, 0.07, 6, 20), ringM); ring.position.copy(r.p); ring.quaternion.setFromUnitVectors(V3(0, 0, 1), r.tn); scene.add(ring); }
  // support posts from the ground to the tube (skip the loop and the roof parts)
  const postM = STD('#9aa5ad', { metalness: 0.6, roughness: 0.4 });
  for (const s of [32, 58, 96, S_L1 + 18, S_L1 + 36]) { const r = rideAt(s); if (r.p.y < 6) continue; const h = r.p.y - RIDE_R; const po = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, h, 8), postM); po.position.set(r.p.x, h / 2, r.p.z); po.castShadow = true; scene.add(po); }
  // loop pillar
  const lp = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, LOOP.cy - LOOP.R - RIDE_R, 10), postM); lp.position.set(LOOP.cx, (LOOP.cy - LOOP.R - RIDE_R) / 2, (LOOP.z0 + LOOP.z1) / 2); lp.castShadow = true; scene.add(lp);
  // the ride tube leaves the bank roof through a collar
  const col = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.2, 0.5, 24), ringM); col.position.set(-18, BANK.h + 0.25, KZ); scene.add(col); }

// ---------------- the vault (far set) ----------------
const VX = 3000;
const GOLD = STD('#ffc93c', { metalness: 0.85, roughness: 0.28, envMapIntensity: 1.6 });
const VDOOR = new THREE.Group(); scene.add(VDOOR);
const VZF = 6.5;
{ const steel = STD('#9aa3aa', { metalness: 0.55, roughness: 0.45 }), steelD = STD('#6f787f', { metalness: 0.6, roughness: 0.45 });
  const rivT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9aa3aa'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7d868d'; c.lineWidth = 4; c.strokeRect(2, 2, w - 4, h - 4); c.fillStyle = '#c7ced3'; for (let x = 16; x < w; x += 40) for (const y of [14, h - 14]) { c.beginPath(); c.arc(x, y, 5, 0, PI * 2); c.fill(); } }, true); rivT.repeat.set(5, 2);
  const wallM = STD('#fff', { map: rivT, metalness: 0.4, roughness: 0.5 });
  const flT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5d6469'; c.fillRect(0, 0, w, h); c.fillStyle = '#6c747a'; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) c.fillRect(x * 64, y * 64, 64, 64); }, true); flT.repeat.set(5, 4);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(16, 16), STD('#fff', { map: flT, roughness: 0.6 })); fl.rotation.x = -PI / 2; fl.position.set(VX, 0.01, -0.5); fl.receiveShadow = true; scene.add(fl);
  const fl2 = new THREE.Mesh(new THREE.PlaneGeometry(40, 30), STD('#7c858b')); fl2.rotation.x = -PI / 2; fl2.position.set(VX, 0.0, 18); fl2.receiveShadow = true; scene.add(fl2);
  const mkw = (w, h, d, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM); b.position.set(x, y, z); b.receiveShadow = true; scene.add(b); return b; };
  mkw(16, 8, 0.6, VX, 4, -8.3); mkw(0.6, 8, 16, VX - 8, 4, -0.5); mkw(0.6, 8, 16, VX + 8, 4, -0.5);
  const ce = new THREE.Mesh(new THREE.BoxGeometry(16.6, 0.5, 16), steelD); ce.position.set(VX, 8.2, -0.5); scene.add(ce);
  // front wall with the round door opening
  const sh = new THREE.Shape(); sh.moveTo(-14, 0); sh.lineTo(14, 0); sh.lineTo(14, 10); sh.lineTo(-14, 10); sh.lineTo(-14, 0);
  const hole = new THREE.Path(); hole.absarc(0, 3.6, 3.3, 0, PI * 2, true); sh.holes.push(hole);
  const fg = new THREE.ExtrudeGeometry(sh, { depth: 0.8, bevelEnabled: false, curveSegments: 48 }); const fw = new THREE.Mesh(fg, steel); fw.position.set(VX, 0, VZF - 0.4); fw.receiveShadow = true; scene.add(fw);
  const fr = new THREE.Mesh(new THREE.TorusGeometry(3.35, 0.22, 12, 48), STD('#cfd6db', { metalness: 0.9, roughness: 0.2 })); fr.position.set(VX, 3.6, VZF + 0.42); scene.add(fr);
  const vT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#1b2f4d'; c.fillRect(0, 0, w, h); c.strokeStyle = '#ffc93c'; c.lineWidth = 8; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#ffc93c'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VAULT', w / 2, h / 2 + 4); });
  const vs = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), STD('#fff', { map: vT })); vs.position.set(VX, 8.2, VZF + 0.42); scene.add(vs);
  // the door: big disc hinged at +x
  const dd = new THREE.Group(); dd.position.set(-3.3, 0, 0); VDOOR.add(dd);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(3.25, 3.25, 0.7, 48), steel); disc.rotation.x = PI / 2; dd.add(disc);
  const face = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.74, 48), STD('#b8c0c6', { metalness: 0.7, roughness: 0.3 })); face.rotation.x = PI / 2; dd.add(face);
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.5, 20), STD('#ffc93c', { metalness: 0.8, roughness: 0.3 })); hub.rotation.x = PI / 2; hub.position.z = 0.5; dd.add(hub);
  for (let k = 0; k < 3; k++) { const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.4, 8), STD('#ffc93c', { metalness: 0.8, roughness: 0.3 })); sp.rotation.z = k * PI / 3; sp.position.z = 0.65; dd.add(sp); }
  for (let k = 0; k < 12; k++) { const a = k / 12 * PI * 2; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.6, 10), STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 })); b.rotation.x = PI / 2; b.position.set(2.95 * Math.cos(a), 2.95 * Math.sin(a), 0.2); dd.add(b); }
  VDOOR.position.set(VX + 3.3, 3.6, VZF + 0.85);
  VDOOR.traverse(o => o.isMesh && (o.castShadow = true));
  // ceiling pipe end
  const cp = new THREE.Mesh(new THREE.CylinderGeometry(RIDE_R, RIDE_R, 2.4, 20, 1, true), clearM(0.35)); cp.position.set(VX, 7.0, -0.5); cp.userData.noAO = true; scene.add(cp);
  const cr = new THREE.Mesh(new THREE.TorusGeometry(RIDE_R + 0.03, 0.1, 8, 24), STD('#dfe5ea', { metalness: 0.9, roughness: 0.2 })); cr.rotation.x = PI / 2; cr.position.set(VX, 5.82, -0.5); scene.add(cr);
  // gold: central pile under the pipe + stacks on shelves along the walls
  const bars = []; const R = rng(7);
  for (let k = 0; k < 6; k++) { const n = 7 - k; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = (i - (n - 1) / 2) * 0.6, z = (j - (n - 1) / 2) * 0.34; bars.push([VX + x + (R() - 0.5) * 0.05, 0.1 + k * 0.2, -0.5 + z, (k % 2) * PI / 2 + (R() - 0.5) * 0.15]); } }
  for (const sx of [-1, 1]) for (let s = 0; s < 3; s++) { const shelfY = 0.9 + s * 1.6; const sh_ = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 12), steelD); sh_.position.set(VX + sx * 7.1, shelfY, -1.5); sh_.castShadow = true; scene.add(sh_);
    for (let z = -7; z < 4.4; z += 0.7) for (let l = 0; l < 3; l++) for (let c = 0; c < 2; c++) bars.push([VX + sx * 7.1 + (c - 0.5) * 0.4, shelfY + 0.14 + l * 0.2, z + (l % 2) * 0.1, PI / 2]); }
  const bm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.55, 0.2, 0.28), GOLD, bars.length);
  bars.forEach((b, i) => { _q.setFromEuler(_e.set(0, b[3], 0)); _m.compose(_v.set(b[0], b[1], b[2]), _q, _s.set(1, 1, 1)); bm.setMatrixAt(i, _m); }); bm.castShadow = true; bm.receiveShadow = true; scene.add(bm);
  // money bags
  const bagT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#c8a97a'; c.fillRect(0, 0, w, h); c.fillStyle = '#2e7d32'; c.font = '900 76px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('€', w / 2, h / 2 + 6); });
  for (const [x, z, s] of [[-4.2, 2.5, 1.0], [-5.2, 1.2, 0.8], [4.3, 2.6, 0.95], [5.4, 0.8, 0.75], [-4.6, -5.5, 0.9], [4.8, -5.8, 0.85]]) { const g = new THREE.Group(); g.position.set(VX + x, 0, z); g.scale.setScalar(s); g.rotation.y = Math.atan2(-x, 12 - z); scene.add(g);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 12), STD('#fff', { map: bagT, roughness: 0.9 })); b.scale.set(1, 1.05, 1); b.position.y = 0.6; g.add(b);
    const n = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.4, 10), STD('#c8a97a')); n.position.y = 1.32; n.rotation.x = PI; g.add(n);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 6, 12), STD('#8d6e63')); tie.rotation.x = PI / 2; tie.position.y = 1.18; g.add(tie); g.traverse(o => o.isMesh && (o.castShadow = true)); }
  for (const [x, y, z] of [[VX - 3, 6.5, 2], [VX + 3, 6.5, -3]]) { const p = new THREE.PointLight('#ffe2b0', 26, 18, 1.3); p.position.set(x, y, z); scene.add(p); } }
const VPILE = V3(VX, 1.3, -0.5);

// ---------------- hero + props ----------------
const hero = makeCar('#1e88e5');
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24], [-1.08, 1.04, -0.72], [1.08, 1.04, -0.72]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.85); s.position.set(...p); hero.userData.bodyG.add(s); });
const HZL = new THREE.PointLight('#ffa000', 0, 9, 1.5); HZL.position.set(BANK.x1 + 0.6, 1.9, -9.0); scene.add(HZL);   // hazard glow on the teller's face
// DEPOSITED stamp on the roof (wrong)
const STAMP = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.7), new THREE.MeshStandardMaterial({ map: canvasTex(512, 236, (c, w, h) => { c.clearRect(0, 0, w, h); c.translate(w / 2, h / 2); c.rotate(-0.06); c.strokeStyle = '#e11d2e'; c.lineWidth = 22; c.strokeRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36); c.fillStyle = '#e11d2e'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('DEPOSITED', 0, 6, w - 70); }), transparent: true, roughness: 0.6, polygonOffset: true, polygonOffsetFactor: -4 }));
STAMP.rotation.set(-PI / 2, 0, PI); STAMP.position.set(0, 1.655, 0.06); hero.userData.bodyG.add(STAMP); STAMP.userData.noAO = true;
// capsule
function makeCapsule(paper) { const g = new THREE.Group(); scene.add(g);
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.44, 20, 1, true), new THREE.MeshStandardMaterial({ color: '#e3f6ff', transparent: true, opacity: 0.45, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })); body.userData.noAO = true; g.add(body);
  const caps = [1, -1].map(s => { const c = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 10, 0, PI * 2, 0, PI / 2), STD('#e53935', { roughness: 0.35 })); c.position.y = s * 0.22; if (s < 0) c.rotation.x = PI; c.castShadow = true; g.add(c); return c; });
  for (const s of [1, -1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.025, 6, 20), STD('#eceff1', { metalness: 0.8, roughness: 0.2 })); r.rotation.x = PI / 2; r.position.y = s * 0.2; g.add(r); }
  if (paper) { const pt = canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#fffdf5'; c.fillRect(0, 0, w, h); c.fillStyle = '#90a4ae'; for (let y = 8; y < h; y += 10) c.fillRect(6, y, w - 12, 3); }, true); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.36, 14), STD('#fff', { map: pt })); g.add(p); }
  g.userData.caps = caps; return g; }
const CAP1 = makeCapsule(true), CAP2 = makeCapsule(false);
// lollipop
const LOLLY = new THREE.Group(); scene.add(LOLLY);
{ const swT = canvasTex(512, 512, (c, w, h) => { const cols = ['#ff1744', '#ffffff', '#ffd600', '#ffffff', '#2979ff', '#ffffff', '#00e676', '#ffffff']; c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    for (let k = 0; k < 8; k++) { c.fillStyle = cols[k]; c.beginPath(); for (let a = 0; a <= 7.0 * PI; a += 0.05) { const r = a / (7 * PI) * 250; const x = w / 2 + r * Math.cos(a + k * PI / 4), y = h / 2 + r * Math.sin(a + k * PI / 4); if (a === 0) c.moveTo(x, y); else c.lineTo(x, y); } for (let a = 7.0 * PI; a >= 0; a -= 0.05) { const r = a / (7 * PI) * 250; const x = w / 2 + r * Math.cos(a + (k + 1) * PI / 4), y = h / 2 + r * Math.sin(a + (k + 1) * PI / 4); c.lineTo(x, y); } c.fill(); } });
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.95, 8), STD('#fafafa')); stick.position.y = 0.475; LOLLY.add(stick);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.13, 40), [STD('#ffffff', { roughness: 0.25 }), STD('#fff', { map: swT, roughness: 0.2 }), STD('#fff', { map: swT, roughness: 0.2 })]); disc.rotation.x = PI / 2; disc.position.y = 1.28; LOLLY.add(disc);
  const bowM = STD('#ec407a', { roughness: 0.4 });
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.2, 10), bowM); b.rotation.z = s * PI / 2; b.position.set(s * 0.1, 0.9, 0); LOLLY.add(b); }
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), bowM); kn.position.y = 0.9; LOLLY.add(kn);
  LOLLY.traverse(o => o.isMesh && (o.castShadow = true)); }

// debris (leaves + paper) sucked into the mouth
const ND = 70;
const DEB = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.22, 0.16), new THREE.MeshStandardMaterial({ color: '#fff', side: THREE.DoubleSide, roughness: 0.8 }), ND);
DEB.frustumCulled = false; DEB.userData.noAO = true; scene.add(DEB);
for (let i = 0; i < ND; i++) DEB.setColorAt(i, _c.set(['#7cb342', '#c0a062', '#ffffff', '#e57f2a', '#558b2f'][i % 5]));
// puffs
const POOL = Array.from({ length: 70 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
const HX = 0.25, HZ0 = 0, PULL = -0.55;
const hzHook = mono([[0, 26], [1.9, HZ0], [tSucking - 0.05, HZ0], [tCarH + 0.3, PULL]]);
const hzWrong = mono([[REW, PULL], [tNot - 0.1, PULL], [tRev + 0.2, PULL + 0.35], [S('wrong1').end, 1.6], [tHarder - 0.1, 2.2], [tPull, 1.4], [tHarder2 - 0.1, 2.0], [tSucks, 0.9], [tSlurp - 0.05, 1.1]]);
const hzRight = t => { if (t < tPuffs - 0.05) return PULL; if (t < tOff - 0.1) return lerp(PULL, HZ0, easeOut(clamp((t - tPuffs + 0.05) / 0.9))) + 0.06 * Math.sin(clamp((t - tPuffs - 0.85) / 0.6) * PI); const d = t - (tOff - 0.1); return HZ0 - (d < 2 ? 2 * d * d : 8 + 8 * (d - 2)); };
// extension of the hose: 0 = inside the hatch, 1 = mouth on the car front
const extHook = mono([[0, 0], [tWh2 - 0.05, 0], [tMuch + 0.1, 0.55], [tAndH + 0.25, 1.0]]);
const extRight = mono([[tRew1, 1], [tPuffs + 0.45, 1], [tLane + 0.4, 0]]);
const extWrong = mono([[tSlurp + 0.55, 1], [tYoure + 0.6, 0]]);
const tSl0 = tSlurp - 0.05, tSl1 = tSlurp + 0.55;   // car rides the hose mouth -> hatch
const tPipe0 = tSl1 + 0.05, tPipe1 = S('wrong2').end + 0.25;
const rideS = mono([[t3 - 0.15, 4], [t3 + 0.35, 14], [tAcross, 22], [tOver, 52], [tLoop - 0.15, S_L0 - 2], [tAnd3 + 0.05, S_L1 + 6], [tAnd3 + 0.6, S_L1 + 40]]);
function mouthState(t, hz) {
  const right = isRight(t);
  let ext; if (t < REW + 0.001) ext = extHook(t); else if (!right) ext = t < tSl1 ? 1 : extWrong(t); else ext = extRight(t);
  const front = V3(HX, 0.82, hz - 2.2 + 0.32);
  const M0 = V3(KX + 0.62, HATCH.y, KZ), C1 = V3(-0.8, 3.4, -4.6);
  let M, D;
  const pulse = (!right && t > tHarder - 0.2 && t < tSlurp + 0.2) ? 0.12 * Math.sin((t - tHarder) * 14) + 0.18 * win(t, tHarder2 - 0.2, tSlurp + 0.2, 0.3) : 0;
  let Rm = lerp(0.24, 1.22, sm01(ext * 1.15)) + pulse + 0.05 * Math.sin(t * 9) * ext;
  if (right && t > tLets - 0.1 && t < tLane + 0.5) { const rel = sm01((t - tLets + 0.1) / 0.5); front.z -= 0.6 * rel; front.y += 0.25 * rel; }   // lets go: lifts off the bumper
  if (!right && t > tSl0) { M = mouthFrozen.M.clone(); D = mouthFrozen.D.clone(); }
  else { const e = sm01(ext); M = M0.clone().multiplyScalar((1 - e) * (1 - e)).addScaledVector(C1, 2 * e * (1 - e)).addScaledVector(front, e * e);
    D = V3(1, 0, 0).lerp(V3(0, -0.15, 1), sm01(ext * 1.3)).normalize(); }
  return { M, D, R: Rm, ext };
}
const mouthFrozen = { M: V3(), D: V3(0, 0, 1) };
function hosePts(ms) { const P0 = HATCH.clone().add(V3(0.0, 0, 0)), e = ms.ext; const P3 = ms.M.clone().addScaledVector(ms.D, -MLEN * ms.R);
  const P1 = P0.clone().add(V3(0.35 + 0.3 * e, 2.1 * e, -1.0 * e)); const P2 = P3.clone().addScaledVector(ms.D, -2.2 * e).add(V3(0, 1.0 * e, 0)); return [P0, P1, P2, P3]; }
const hoseR = (ms, u) => lerp(0.26, 0.6 * ms.R, sm01(u)) * (1 + 0.07 * Math.sin(u * 70));

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(HX, 0, HZ0), HF = V3(0, 0, -1), HU = V3(0, 1, 0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
// ride camera in the car frame: behind/above/side
const RC = (b, u, sd, la, fov = 44) => t => { const side = new THREE.Vector3().crossVectors(HF, V3(0, 1, 0)).normalize(); const p = HP.clone().addScaledVector(HF, -b).add(V3(0, u, 0)).addScaledVector(side, sd); const l = HP.clone().addScaledVector(HF, la).add(V3(0, 0.3, 0)); return [p, l, fov]; };
const WIN_SHOT = [Ac([-5.4, 1.95, -9.05], [-10.6, 1.78, -9.0], 26), Ac([-5.6, 1.95, -9.0], [-10.6, 1.78, -9.0], 25)];
const PANEL_SHOT = [Ac([-7.6, 2.5, -9.05], [-9.95, 0.92, -9.41], 34), Ac([-7.65, 2.48, -9.1], [-9.95, 0.92, -9.41], 33)];
const camKeys = [
  // hook
  [0.0, Ac([10, 7.0, 24], [-5, 3.2, -2], 46)],
  [tYou - 0.1, Ac([9, 6.4, 21], [-5, 3.0, -2], 46)],
  ...cut(tYou - 0.05, Ac([-0.9, 2.0, -8.8], [-1.2, 1.3, -0.4], 30)),
  [tWh1 - 0.15, Ac([-0.95, 2.0, -8.4], [-1.2, 1.3, -0.4], 30)],
  ...cut(tWh1 - 0.1, Ac([5.5, 3.4, 11], [-5.2, 4.7, -0.6], 44)),
  [S('hook1').end + 0.3, Ac([5.2, 3.5, 10.5], [-5.5, 4.8, -0.6], 44)],
  ...cut(tThen - 0.1, Ac([5.6, 4.2, -9.0], [-1.0, 1.7, -1.4], 42)),
  [tAndH - 0.1, Ac([5.3, 4.3, -8.6], [-1.0, 1.6, -1.6], 42)],
  ...cut(tAndH - 0.05, Ac([2.6, 4.6, 8.5], [0.0, 1.0, -2.8], 42)),
  [tWhat - 0.15, Ac([2.4, 4.4, 7.8], [0.0, 1.0, -2.8], 42)],
  ...cut(tWhat - 0.1, Ac([7.5, 7.0, 7.5], [-1.0, 1.2, -2.2], 46)),
  [S('hook2').end + 0.5, Ac([7.2, 6.8, 7.0], [-1.0, 1.2, -2.2], 46)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([4.4, 2.4, 8.6], [-0.2, 1.1, -1.6], 42)),
  [tRev - 0.15, Ac([4.2, 2.4, 8.2], [-0.2, 1.1, -1.6], 42)],
  ...cut(tRev - 0.1, Ac([8.2, 1.4, 1.0], [-0.2, 1.0, -0.6], 40)),
  [S('wrong2').start - 0.1, Ac([8.0, 1.4, 1.3], [-0.2, 1.0, -0.4], 40)],
  ...cut(S('wrong2').start - 0.05, Ac([10.5, 3.8, 0.5], [-0.8, 1.6, -1.2], 44)),
  [tYoure - 0.15, Ac([10.2, 4.0, 0.8], [-1.2, 1.9, -1.0], 44)],
  ...cut(tYoure - 0.1, Ac([5.0, 3.6, 10.5], [-5.0, 4.6, -0.6], 44)),
  [S('wrong2').end + 0.1, Ac([4.6, 3.8, 10.0], [-5.5, 4.8, -0.6], 44)],
  ...cut(t3 - 0.15, Ac([1.5, 13.5, 13], [-18, 13, -0.6], 40)),
  [tAcross - 0.1, Ac([1.0, 14.5, 12], [-22, 17, 0], 40)],
  ...cut(tAcross - 0.05, RC(4.8, 1.4, 0.9, 1.5, 46)),
  [tOver - 0.15, RC(4.8, 1.4, 0.9, 1.5, 46)],
  ...cut(tOver - 0.1, HC([12, 6, 24], [-3, -3, -2], 44)),
  [tLoop - 0.2, HC([12, 6, 24], [-3, -3, -2], 44)],
  ...cut(tLoop - 0.15, Ac([LOOP.cx + 0.5, LOOP.cy - 1, 61], [LOOP.cx, LOOP.cy + 2.0, 13.5], 38)),
  [tAnd3 - 0.05, Ac([LOOP.cx, LOOP.cy - 1, 59], [LOOP.cx, LOOP.cy + 2.0, 13.5], 38)],
  ...cut(tAnd3, Ac([VX + 3.0, 5.0, 13.0], [VX, 4.5, -0.5], 46)),
  [tVault - 0.15, Ac([VX + 2.6, 4.2, 9.5], [VX, 2.8, -0.5], 44)],
  ...cut(tVault - 0.1, Ac([VX, 3.4, 27], [VX, 3.0, 0], 40)),
  [tDep - 0.1, Ac([VX, 3.4, 26], [VX, 3.0, 0], 40)],
  ...cut(tDep - 0.05, Ac([VX + 1.2, 6.7, 5.7], [VX, 1.9, -0.5], 46)),
  [S('wrong3').end + 0.4, Ac([VX + 1.0, 6.6, 5.4], [VX, 1.9, -0.5], 46)],
  ...cut(tExamF - 0.1, Ac([VX, 3.4, 27], [VX, 3.0, 0], 40)),
  [tRew0, Ac([VX, 3.4, 26.5], [VX, 3.0, 0], 40)],
  // right
  ...cut(tRew1, Ac([3.0, 3.1, 9.6], [-0.2, 1.2, -2.6], 44)),
  [tEngine - 0.15, Ac([2.8, 3.0, 9.0], [-0.2, 1.2, -2.6], 44)],
  ...cut(tEngine - 0.1, Ac([7.6, 2.5, 1.6], [0.0, 1.0, -1.6], 40)),
  [tHaz - 0.15, Ac([7.4, 2.5, 1.8], [0.0, 1.0, -1.6], 40)],
  ...cut(tHaz - 0.1, Ac([3.4, 2.5, 8.4], [-0.2, 1.0, -1.4], 42)),
  [S('right2').end + 0.3, Ac([3.2, 2.5, 8.0], [-0.2, 1.0, -1.4], 42)],
  ...cut(S('right3').start - 0.1, WIN_SHOT[0]),
  [tWrongB - 0.15, WIN_SHOT[1]],
  ...cut(tWrongB - 0.1, PANEL_SHOT[0]),
  [tClick + 0.35, PANEL_SHOT[1]],
  ...cut(tClick + 0.4, Ac([2.6, 4.6, 8.5], [0.0, 1.2, -3.0], 42)),
  [tGently - 0.15, Ac([2.4, 4.5, 7.9], [0.0, 1.2, -3.0], 42)],
  ...cut(tGently - 0.1, Ac([9.0, 3.0, -1.0], [-0.6, 1.2, -1.6], 42)),
  [t5 - 0.1, Ac([8.8, 3.0, -0.6], [-0.6, 1.2, -1.4], 42)],
  ...cut(t5 - 0.05, Ac([6.0, 3.8, 7.0], [-4.6, 4.2, -0.6], 44)),
  [tCapsule - 0.3, Ac([5.6, 3.8, 6.6], [-4.0, 3.6, -0.6], 44)],
  ...cut(tCapsule - 0.25, Ac([-2.3, 3.5, -7.4], [-0.5, 1.5, -0.9], 40)),
  [tReally - 0.1, Ac([-2.2, 3.6, -7.2], [-0.4, 1.7, -0.6], 40)],
  ...cut(tReally - 0.05, Ac([-2.6, 4.4, -8.2], [-0.2, 2.5, -0.4], 42)),
  [t6 - 0.1, Ac([-2.5, 4.4, -8.0], [-0.2, 2.5, -0.4], 42)],
  ...cut(t6 - 0.05, Ac([3.4, 3.0, 8.5], [-1.0, 1.8, -4.0], 44)),
  [tLolly6 - 0.1, Ac([3.3, 3.0, 8.0], [-1.0, 1.8, -6.0], 44)],
  ...cut(tLolly6 - 0.05, HC([-3.6, 3.0, -8.5], [0, 2.9, 0], 40)),
  [tExam - 0.1, HC([-3.4, 3.0, -8.8], [0, 2.9, 0], 40)],
  ...cut(tExam - 0.05, HC([2.2, 3.0, 11.5], [0, 4.3, -3], 44)),
  [TOTAL, HC([2.0, 3.2, 12.5], [0, 4.4, -3], 44)],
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
const _bas = new THREE.Matrix4();
function orientCar(pos, fwd, up, sc) { const z = fwd.clone().negate().normalize(); const x = new THREE.Vector3().crossVectors(up, z).normalize(); const y = new THREE.Vector3().crossVectors(z, x); _bas.makeBasis(x, y, z); hero.quaternion.setFromRotationMatrix(_bas); hero.position.copy(pos); hero.scale.setScalar(sc); hero.userData.prev = null; HF = fwd.clone().normalize(); HU = y; }
function aimArm(arm, target, len = 0.66) { const sp = arm.getWorldPosition(new THREE.Vector3()); const d = target.clone().sub(sp); const L_ = d.length(); d.normalize();
  const pq = arm.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); d.applyQuaternion(pq); arm.quaternion.setFromUnitVectors(V3(0, -1, 0), d); arm.scale.set(1, clamp(L_ / len, 0.6, 1.35), 1); }
function update(t) {
  const right = isRight(t); poolI = 0;
  hero.scale.setScalar(1); hero.visible = true; STAMP.visible = false;
  // ---- hero position on the lane ----
  let hz = t < REW + 0.001 ? hzHook(t) : (!right ? hzWrong(Math.min(t, tSl0)) : hzRight(t));
  if (!right && t > tSl0 && mouthFrozen.M.lengthSq() === 0) { const m2 = mouthState(tSl0 - 0.001, hzWrong(tSl0 - 0.001)); mouthFrozen.M.copy(m2.M); mouthFrozen.D.copy(m2.D); }
  const ms = mouthState(t, hz);
  const msF = (!right && t > tSl0) ? Object.assign({}, ms, { M: mouthFrozen.M.clone(), D: mouthFrozen.D.clone(), R: t < tSl1 ? ms.R : lerp(1.22, 0.24, sm01((t - tSl1) / 0.6)) }) : ms;
  const hp = hosePts(msF);
  // hose + mouth
  const showHose = msF.ext > 0.015;
  HOSE.visible = MOUTH.visible = showHose;
  if (showHose) { HOSE.userData.set(u => bez(hp[0], hp[1], hp[2], hp[3], u), u => hoseR(msF, u));
    MOUTH.position.copy(msF.M).addScaledVector(msF.D, -MLEN * msF.R); MOUTH.quaternion.setFromUnitVectors(V3(0, 1, 0), msF.D); MOUTH.scale.setScalar(msF.R); }
  HDOOR.rotation.z = 0; { let open = msF.ext > 0.01 ? 1 : 0; if (Math.abs(t - tInto - 0.25) < 0.35 && t < REW) open = 1; if (right && t > tCapsule - 0.3 && t < tCapsule + 0.4) open = 1; HDOOR.rotation.z = -1.6 * open; }
  // ---- car ----
  let inHose = false, inPipe = false, inRide = false, inVault = false;
  if (!right && t > tSl0) {
    if (t < tSl1) inHose = true; else if (t < tPipe1) inPipe = true; else if (t < tAnd3 + 0.06) inRide = true; else inVault = true;
  }
  if (inHose) { const u = clamp((t - tSl0) / (tSl1 - tSl0)); const ue = easeIn(u);
    // first 25%: nose into the mouth; then along the hose (u_h from 1 to 0)
    if (ue < 0.22) { const k = ue / 0.22; const p0 = V3(HX, 0, hzWrong(tSl0)); const p1 = msF.M.clone().add(V3(0, -0.6, 0)); orientCar(p0.lerp(p1, k), V3(0, 0, -1), V3(0, 1, 0), lerp(1, 0.75, k)); }
    else { const uh = 1 - (ue - 0.22) / 0.78; const P = bez(hp[0], hp[1], hp[2], hp[3], uh), P2 = bez(hp[0], hp[1], hp[2], hp[3], Math.max(0, uh - 0.02)); const fwd = P2.clone().sub(P).normalize(); if (fwd.lengthSq() < 0.5) fwd.set(-1, 0, 0);
      const r = hoseR(msF, uh); const sc = clamp(r / 1.0, 0.3, 0.75); const up = V3(0, 1, 0); orientCar(P.clone().addScaledVector(up, -r + 0.06), fwd, up, sc); if (uh < 0.03) hero.visible = false; } }
  else if (inPipe) { const u = clamp((t - tPipe0) / (tPipe1 - tPipe0)); const uc = lerp(0.0, 1.0, easeIn(u) * 0.6 + u * 0.4); const P = PIPE_C.getPointAt(clamp(uc, 0, 1)), Tn = PIPE_C.getTangentAt(clamp(uc, 0, 1));
    const up = Math.abs(Tn.y) > 0.7 ? V3(1, 0, 0) : V3(0, 1, 0); orientCar(P.clone().addScaledVector(up, -0.36), Tn, up, 0.36); hero.visible = P.y > 3.3 && P.x > BANK.x1; }
  else if (inRide) { const s = rideS(t); const r = rideAt(s); let up = V3(0, 1, 0); const sp = s;
    if (sp > S_L0 && sp < S_L1) { up = V3(LOOP.cx, LOOP.cy, r.p.z).sub(r.p).normalize(); }
    up.addScaledVector(r.tn, -up.dot(r.tn)).normalize(); orientCar(r.p.clone().addScaledVector(up, -RIDE_R + 0.02), r.tn, up, CS); hero.visible = r.p.y > BANK.h + 0.2 || r.p.x < -28; }
  else if (inVault) { const d = t - tPop; const sc = d < 0 ? CS : lerp(CS, 1, back(clamp(d / 0.45)));
    const y0 = 6.6, land = tPop + 0.42; let y, pitch = 0;
    if (t < tPop) y = 7.4; else if (t < land) { const k = (t - tPop) / (land - tPop); y = lerp(y0, VPILE.y, k * k); } else { const d2 = t - land; y = VPILE.y + Math.abs(Math.sin(d2 * 9)) * 0.5 * Math.exp(-d2 * 5); }
    pitch = t < land ? -0.25 : -0.1;
    hero.position.set(VX, y, VPILE.z + 0.2); hero.rotation.set(pitch, PI, 0.04, 'YXZ'); hero.scale.setScalar(sc); hero.userData.prev = null; HF = V3(0, 0, 1);
    STAMP.visible = t > tDep - 0.05; if (STAMP.visible) { const k = clamp((t - tDep + 0.05) / 0.25); STAMP.scale.setScalar(lerp(2.2, 1, easeOut(k))); STAMP.material.opacity = clamp(k * 2); }
    if (d > 0 && d < 0.7) for (let k = 0; k < 10; k++) { const ph = clamp(d * 1.6); const dir = V3(hash(k + 3) - 0.5, hash(k + 5) * 0.4, hash(k + 7) - 0.5).normalize(); puff(V3(VX, 5.6, -0.5).addScaledVector(dir, 0.4 + ph * 1.4), 0.7 + ph, 0.8 * (1 - ph), '#ffffff'); }
    const dl = t - land; if (dl > 0 && dl < 0.8) for (let k = 0; k < 12; k++) { const ph = clamp(dl * 1.5); const a = k / 12 * PI * 2; puff(V3(VX + Math.cos(a) * (1.5 + ph * 2), 0.8 + ph * 0.6, -0.5 + Math.sin(a) * (1.2 + ph * 1.5)), 0.6 + ph * 0.8, 0.5 * (1 - ph), '#ffe7a0'); } }
  else {
    let y = 0; placeCar(hero, { x: HX, z: hz, h: 0, y });
    // tug of war shiver while sucking
    const shiver = (t < REW && t > tSucking - 0.05) || (!right && t < tSl0) || (right && t < tLets);
    if (shiver && t > tSucking - 0.05) { hero.userData.bodyG.rotation.x = -0.035 + 0.012 * Math.sin(t * 40); hero.userData.bodyG.position.y = 0.01 * Math.sin(t * 33); }
    // wheels spin backwards while reversing
    if (!right && t > tRev - 0.05 && t < tSl0) { hero.userData.spin = (hero.userData.spin || 0) + 0.9; hero.userData.wheels.forEach(w => w.rotation.x = hero.userData.spin); }
    HF = V3(0, 0, -1); }
  HP = hero.position.clone();
  hero.updateMatrixWorld();
  // hazards
  const hazOn = right && t > tHaz - 0.05 && t < tOff;
  const on = Math.floor(t * 2.6) % 2 === 0;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && on ? 0.9 : 0; HZL.intensity = hazOn && on ? 5 : 0;
  // tyre smoke while reversing
  if (!right && t > tRev - 0.05 && t < tSl0 && !inHose) for (let k = 0; k < 16; k++) { const ph = ((t * 2.2 + k / 16) % 1); const sx = k % 2 ? -0.85 : 0.85; puff(hero.localToWorld(V3(sx + (hash(k) - 0.5) * 0.4, 0.3 + ph * 1.1, 1.45 + ph * 2.6)), 0.6 + ph * 1.4, 0.55 * (1 - ph), '#d9d9d9'); }
  // debris sucked into the mouth
  { const suck = msF.ext > 0.6 && ((t < REW && t > tLouder - 0.2) || (!right && t < tSl0 + 0.2) || (right && t < tLets)); let n = 0;
    if (suck) { const mouthIn = msF.M.clone().addScaledVector(msF.D, -0.3);
      for (let i = 0; i < ND; i++) { const ph = (t * (0.55 + hash(i * 7) * 0.4) + hash(i * 3)) % 1; const ang = hash(i * 5) * PI * 2, rad = 2.5 + hash(i * 11) * 3.5;
        const start_ = V3(HX + Math.cos(ang) * rad, 0.05 + hash(i * 13) * 0.4, -3 + Math.sin(ang) * rad * 0.8 + 2.5); if (start_.x < -1.4 && start_.z > -1.6 && start_.z < 0.6) start_.x = 2.5 + hash(i) * 2;
        const e = ph * ph; const p = start_.clone().lerp(mouthIn, e); p.y += Math.sin(ph * PI) * 1.4 * hash(i * 17); const s = (1 - e * 0.6);
        _q.setFromEuler(_e.set(t * 7 + i, t * 5 + i * 2, t * 3)); _m.compose(p, _q, _s.set(s, s, s)); DEB.setMatrixAt(n++, _m); } }
    DEB.count = n; DEB.instanceMatrix.needsUpdate = true; }
  // ---- overhead pipe (bulge while something travels) ----
  { let uc = -1, amp = 0, len = 1.0;
    if (t < REW + 0.001 && t > tWh1 - 0.35 && t < tGone + 0.5) { uc = clamp((t - tWh1 + 0.35) / (tGone + 0.3 - tWh1 + 0.35)) * 1.05; amp = 0.0; }
    if (inPipe) { uc = clamp((t - tPipe0) / (tPipe1 - tPipe0)); uc = lerp(0.0, 1.0, easeIn(uc) * 0.6 + uc * 0.4); amp = 0.62; len = 1.9; }
    if (right && t > tTube5 - 0.1 && t < tCapsule) { uc = 1 - clamp((t - tTube5 + 0.1) / (tCapsule - tTube5 + 0.05)); amp = 0.0; }
    PIPE.userData.set(u => PIPE_C.getPointAt(u), u => 0.22 + amp * Math.exp(-(((u - uc) * PIPE_L / len) ** 2)));
    // capsules
    CAP1.visible = false; CAP2.visible = false;
    if (t < REW + 0.001 && t > tPaper - 0.1 && uc < 1.0) {
      if (t < tInto + 0.4 || uc < 0) { const k = clamp((t - tInto + 0.1) / 0.5); const a = V3(HX - 0.95, 1.22, -0.35), b = HATCH.clone().add(V3(-0.2, 0, 0)); const p = a.lerp(b, easeIn(k)); p.y += Math.sin(k * PI) * 0.25; CAP1.position.copy(p); CAP1.rotation.set(0, 0, PI / 2); CAP1.visible = k < 0.98 && t > tPaper + 0.2; }
      else { const P = PIPE_C.getPointAt(clamp(uc, 0, 1)), Tn = PIPE_C.getTangentAt(clamp(uc, 0, 1)); CAP1.position.copy(P); CAP1.quaternion.setFromUnitVectors(V3(0, 1, 0), Tn); CAP1.visible = P.y > 3.4 && P.x > BANK.x1; } }
    if (right && t > tTube5 - 0.1 && t < tCapsule) { const P = PIPE_C.getPointAt(clamp(uc, 0, 1)), Tn = PIPE_C.getTangentAt(clamp(uc, 0, 1)); CAP2.position.copy(P); CAP2.quaternion.setFromUnitVectors(V3(0, 1, 0), Tn); CAP2.visible = P.y > 3.4 && P.x > BANK.x1; CAP2.scale.setScalar(1); }
  }
  // ---- capsule 2 to the bonnet + lollipop ----
  LOLLY.visible = false;
  if (right && t >= tCapsule - 0.05) {
    const land = tCapsule + 0.45; const bon = hero.localToWorld(V3(-0.15, 0.98, -1.45));
    CAP2.scale.setScalar(1.25);
    if (t < land) { const k = clamp((t - tCapsule + 0.05) / (land - tCapsule + 0.05)); const a = HATCH.clone().add(V3(0.25, 0, 0)); const p = a.lerp(bon, k); p.y += Math.sin(k * PI) * 1.4; CAP2.position.copy(p); CAP2.rotation.set(k * 6, 0, PI / 2); CAP2.visible = true; }
    else { CAP2.position.copy(bon).add(V3(0, 0.22, 0)); CAP2.rotation.set(0, 0.35, PI / 2); CAP2.visible = t < tLolly + 0.5; }
    // caps pop off at "Inside"
    CAP2.userData.caps[0].position.set(0, 0.22, 0); CAP2.userData.caps[0].rotation.set(0, 0, 0);
    if (t > tInside) { const d = t - tInside; CAP2.userData.caps[0].position.set(0, 0.22 + d * 2.2, d * 0.6 - 4 * d * d); CAP2.userData.caps[0].rotation.set(d * 9, 0, 0); CAP2.userData.caps[0].visible = d < 0.6; } else CAP2.userData.caps[0].visible = true;
    if (t > tLolly - 0.35) { LOLLY.visible = true; const roof = hero.localToWorld(V3(0, 1.58, 0.15)); const fromP = CAP2.position.clone();
      const k = clamp((t - tLolly + 0.35) / 0.6); let s = lerp(0.25, 1.0, back(k));
      if (t > tBig - 0.1) s *= lerp(1, 1.9, back(clamp((t - tBig + 0.1) / 0.45)));
      if (k < 1) { const p = fromP.clone().lerp(roof, sm01(k)); p.y += Math.sin(k * PI) * 1.6; LOLLY.position.copy(p); LOLLY.rotation.set(0, k * 6, (1 - k) * 1.2); }
      else { LOLLY.position.copy(roof); const d = t - tLolly - 0.25; LOLLY.rotation.set(0, 0.35 * Math.sin((t - tLolly) * 1.3), 0.08 * Math.sin(d * 12) * Math.exp(-d * 3)); }
      LOLLY.scale.setScalar(s); if (k >= 1) LOLLY.quaternion.premultiply(hero.quaternion);
      const dp = t - tLolly + 0.35; if (dp > 0 && dp < 0.6) for (let q = 0; q < 10; q++) { const ph = clamp(dp * 1.8); const dir = V3(hash(q + 3) - 0.5, hash(q + 5) * 0.8, hash(q + 7) - 0.5).normalize(); puff(fromP.clone().addScaledVector(dir, 0.2 + ph * 0.9), 0.3 + ph * 0.5, 0.8 * (1 - ph), q % 2 ? '#ff80ab' : '#ffffff'); }
      const db = t - tBig; if (db > 0 && db < 0.6) for (let q = 0; q < 12; q++) { const ph = clamp(db * 1.8); const a = q / 12 * PI * 2; puff(roof.clone().add(V3(Math.cos(a) * (0.8 + ph * 1.2), 2.2 + Math.sin(a) * (0.8 + ph * 1.2), 0)), 0.3 + ph * 0.4, 0.8 * (1 - ph), ['#ffd600', '#ff4081', '#40c4ff'][q % 3]); } }
  }
  // puff of air that pushes the car back (right4)
  { const d = t - tPuffs + 0.1; if (right && d > 0 && d < 1.0) for (let k = 0; k < 18; k++) { const ph = clamp(d * 1.3 + (k % 3) * 0.08); const dir = V3((hash(k + 1) - 0.5) * 0.9, (hash(k + 2) - 0.3) * 0.5, 1).normalize(); puff(ms.M.clone().addScaledVector(dir, 0.3 + ph * 3.2), 0.6 + ph * 1.6, 0.6 * (1 - ph), '#ffffff'); } }
  // hatch burst puff (hook2)
  { const d = t - tWh2 + 0.05; if (t < REW && d > 0 && d < 0.7) for (let k = 0; k < 10; k++) { const ph = clamp(d * 1.6); const dir = V3(1, (hash(k + 2) - 0.5) * 1.2, (hash(k + 3) - 0.5) * 1.2).normalize(); puff(HATCH.clone().addScaledVector(dir, 0.3 + ph * 1.5), 0.4 + ph, 0.7 * (1 - ph), '#ffffff'); } }
  // slurp puff at the mouth
  { const d = t - tSl0; if (!right && d > 0 && d < 0.6) for (let k = 0; k < 10; k++) { const ph = clamp(d * 1.8); const a = k / 10 * PI * 2; puff(msF.M.clone().add(V3(Math.cos(a) * (1.2 + ph), 0.2 + Math.sin(a) * (1.2 + ph), 0.2)), 0.5 + ph * 0.6, 0.7 * (1 - ph), '#ffffff'); } }
  // ---- vault door ----
  { let a = -1.95; if (!right && t > tExamF - 0.1) a = lerp(-1.95, 0, easeIn(clamp((t - tExamF + 0.1) / 0.85))); VDOOR.rotation.y = a; }
  // ---- teller ----
  { const head = TEL.head; const upT = right && t > tLooks - 0.1; const lookUp = upT ? sm01((t - tLooks + 0.1) / 0.4) : 0;
    const oops = right && t > tOops - 0.12 && t < tClick + 0.8 ? win(t, tOops - 0.12, tClick + 0.8, 0.15) : 0;
    head.rotation.set(lerp(0.42, -0.05, lookUp) - 0.08 * oops, 0, oops * 0.1 * Math.sin((t - tOops) * 10) * Math.exp(-Math.max(0, t - tOops) * 2));
    const eyeS = 1 + 0.6 * oops; TEL.eyes.forEach((e, i) => { e.scale.set(eyeS, eyeS, 0.6 * eyeS); }); TEL.pup.forEach(p => p.scale.setScalar(1 + 0.2 * oops));
    TEL.brows.forEach((b, i) => { b.position.y = 0.16 + 0.05 * oops; b.rotation.z = (i ? -1 : 1) * 0.25 * oops; });
    TEL.mouth.scale.set(1.1 - 0.3 * oops, lerp(0.3, 1.25, oops), 0.5);
    // mug arm: sip loop before looking up, lowered afterwards
    const headW = head.getWorldPosition(new THREE.Vector3());
    const sip = !upT ? 0.5 + 0.5 * Math.sin(t * 1.6) : 0; const lower = upT ? sm01((t - tLooks) / 0.5) : 0;
    const mugT = headW.clone().add(V3(0.32 - 0.04 * sip, -0.2 + 0.08 * sip - 0.5 * lower, 0.16 + 0.1 * lower));
    aimArm(TEL.arms[0], mugT); TEL.mug.rotation.set(0, 0, 0);
    // button hand: resting on SUCK, then moves to SEND and presses ("Click")
    const tA = tClick - 0.55, tB = tClick - 0.05; let hand; const sk = btnTop('suck'), sd = btnTop('send');
    if (!right || t < tA) hand = sk.clone(); else if (t < tB) { const k = sm01((t - tA) / (tB - tA)); hand = sk.clone().lerp(sd, k); hand.y += Math.sin(k * PI) * 0.12; }
    else { hand = sd.clone(); const pr = win(t, tClick - 0.05, tClick + 0.25, 0.08); hand.addScaledVector(V3(0, -1, 0), 0.04 * pr); }
    if (right && t > t6 && t < TOTAL) { const wv = win(t, tOff, tRoof + 1.0, 0.3); hand.lerp(headW.clone().add(V3(0.2, 0.25 + 0.06 * Math.sin(t * 12), -0.25 + 0.12 * Math.sin(t * 12))), wv); }
    aimArm(TEL.arms[1], hand);
    BTN.suck.cap.position.z = (!right || t < tA + 0.1) ? 0.018 : 0.03; BTN.send.cap.position.z = (right && t > tClick - 0.05 && t < tClick + 0.3) ? 0.018 : 0.03;
    BTN.suck.cap.material.emissiveIntensity = (!right || t < tB) ? 0.6 + 0.4 * Math.sin(t * 10) : 0.15; BTN.send.cap.material.emissiveIntensity = right && t > tClick - 0.05 ? 0.7 : 0.2; }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  scene.background.copy(BG);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t < REW && t > tWh2 - 0.05 && t < tLouder + 0.4) ? 0.05 : (!right && t > tSl0 && t < tSl0 + 0.3) ? 0.06 : (!right && Math.abs(t - tPop - 0.42) < 0.2) ? 0.06 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 0.8, 0))), teller: project(TEL.head.localToWorld(V3(0, 0.35, 0))), suck: project(btnTop('suck')), send: project(btnTop('send')), mouth: project(ms.M), hatch: project(HATCH), cap: project(CAP1.position), lolly: project(LOLLY.position.clone().add(V3(0, 2.4, 0))) };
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
  if (t < S('hook2').start) { P_('DRIVE-THROUGH AT THE BANK', '#2a4d7a', tBank - 0.5, tYou - 0.15, 46); P_('PAPERWORK IN THE TUBE', '#2a4d7a', tPaper - 0.1, tWh1 - 0.15, 48);
    floatText('WHOOSH!', W / 2, 720, t, tWh1 - 0.05, tGone + 0.2, 120, YEL, -0.08); P_('GONE.', '#2a4d7a', tGone - 0.1, S('hook1').end + 0.3, 60); }
  if (!right) {
    floatText('WHOOOOSH!!', W / 2, 760, t, tWh2 - 0.05, tLouder + 0.4, 130, '#ff7043', 0.06);
    P_('MUCH LOUDER', '#e65100', tMuch - 0.1, tAndH - 0.1, 56, iconWarn);
    P_('IT\'S SUCKING IN YOUR CAR', RED, tSucking - 0.2, tWhat - 0.15, 46, iconWarn);
    P_('NOT MY CAR!', RED, tNot - 0.1, tRev - 0.1, 62);
    P_('REVERSE! FULL THROTTLE!', RED, tRev - 0.05, S('wrong1').end + 0.3, 50);
    P_('THE HARDER YOU PULL…', RED, tHarder - 0.1, tHarder2 - 0.15, 50);
    P_('…THE HARDER IT SUCKS', RED, tHarder2 - 0.1, tSlurp - 0.1, 50);
    floatText('SLURP!', W / 2, 760, t, tSlurp - 0.05, tYoure + 0.2, 140, YEL, -0.08);
    P_('YOU\'RE IN THE TUBE', RED, tYoure - 0.1, S('wrong2').end + 0.3, 54);
    P_('ACROSS THE WHOLE TOWN', RED, tAcross - 0.15, tOver - 0.15, 50);
    P_('OVER THE ROOFTOPS', RED, tOver - 0.1, tLoop - 0.25, 54);
    P_('A LOOP!', RED, tLoop - 0.2, tAnd3 - 0.05, 64);
    ringAt(screen.hero, 70, tOver - 0.05, tAnd3 - 0.05);
    floatText('POP!', W / 2, 760, t, tPop - 0.05, tPop + 0.7, 150, YEL, 0.06);
    P_('STRAIGHT INTO THE VAULT', RED, tStraight - 0.15, tDep - 0.1, 48);
    P_('DEPOSITED', RED, tDep - 0.05, tExamF - 0.2, 64);
  } else {
    P_('DON\'T FIGHT IT', GREEN, tDont - 0.1, tEngine - 0.15, 58, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHand - 0.15, 60, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tHaz - 0.15, 58, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, S('right2').end + 0.3, 56, iconCheck);
    P_('THE TELLER LOOKS UP', GREEN, tTeller - 0.15, tOops - 0.15, 52);
    bubble('OOPS!', screen.teller, tOops - 0.1, tWrongB - 0.1, 70);
    P_('WRONG BUTTON!', '#e65100', tWrongB - 0.1, tShe - 0.1, 58, iconWarn);
    ringAt(screen.suck, 95, tButton - 0.1, tClick - 0.55, '#ff1744');
    P_('SUCK ≠ SEND', '#e65100', tShe - 0.05, tClick - 0.1, 60);
    ringAt(screen.send, 95, tClick - 0.5, tClick + 0.4, '#00e676');
    floatText('CLICK!', W / 2, 760, t, tClick - 0.05, tClick + 0.45, 120, YEL, -0.06);
    P_('THE TUBE LETS GO', GREEN, tTube4 - 0.1, tGently - 0.15, 54, iconCheck);
    P_('GENTLY BACK INTO YOUR LANE', GREEN, tGently - 0.1, t5 - 0.1, 44, iconCheck);
    floatText('PFFF!', W / 2, 760, t, tPuffs - 0.05, tPuffs + 0.7, 120, '#ffffff', 0.06);
    P_('A SORRY CAPSULE', GREEN, tSorry - 0.2, tInside - 0.15, 54, iconHeart);
    P_('INSIDE: A LOLLIPOP', GREEN, tInside - 0.1, tReally - 0.1, 52, iconHeart);
    P_('A REALLY BIG ONE', GREEN, tReally - 0.05, t6 - 0.1, 56, iconHeart);
    floatText('BOING!', W / 2, 760, t, tBig - 0.05, tBig + 0.7, 120, YEL, -0.06);
    P_('LOLLIPOP ON YOUR ROOF', GREEN, tLolly6 - 0.15, tPaper6 - 0.15, 50, iconHeart);
    P_('PAPERWORK DONE', GREEN, tPaper6 - 0.1, tExam - 0.2, 56, iconCheck);
  }
}
window.dbg = { hero, TEL, PANEL, BTN, LOLLY };
start(update, hud);
