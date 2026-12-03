// Episode 88: traffic jam on the motorway, nothing has moved for an hour. Except the hard shoulder: it's moving – a giant
// conveyor belt, and it's going fast.
// wrong: a free fast lane, hop on -> it gets faster and faster, past the jam, past every exit, through a big rubber curtain
//        -> straight onto a giant supermarket checkout, between a banana and a carton of milk, beep: your car costs 9.99,
//        would you like a bag?
// right: stay in your lane, hazard lights on -> open the window, put your warning triangle on the belt -> to a conveyor
//        belt that's the divider bar: next customer please, click, the belt stops -> just a normal lane, the jam spreads out
//        and starts to move -> the belt rolls back one last time with a thank-you: a giant banana for your roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, makeLandscape, blink, hemi, sun,
  project, YEL, GREEN, RED, pill, iconCheck, iconWarn, iconX, iconHeart, floatText, start, rr, aoPass,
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
const tTraffic = WT('hook1', 'Traffic'), tNothing = WT('hook1', 'Nothing'), tHour = WT('hook1', 'hour');
const tExcept = WT('hook2', 'Except'), tShoulder = WT('hook2', 'shoulder'), tMoving = WT('hook2', 'moving'), tGiant = WT('hook2', 'giant'), tConv = WT('hook2', 'conveyor'), tAndH = WT('hook2', 'And'), tFast = WT('hook2', 'fast'), tWhat = WT('hook2', 'What');
const tFree = WT('wrong1', 'free'), tHop = WT('wrong1', 'Hop');
const tBad = WT('wrong2', 'Bad'), tF1 = WT('wrong2', 'faster', 0), tF2 = WT('wrong2', 'faster', 1), tPast1 = WT('wrong2', 'Past'), tJam = WT('wrong2', 'jam'), tPast2 = WT('wrong2', 'past', 1), tExit = WT('wrong2', 'exit'), tThrough = WT('wrong2', 'through'), tCurtain = WT('wrong2', 'curtain');
const tStraight = WT('wrong3', 'Straight'), tCheckout = WT('wrong3', 'checkout'), tBetween = WT('wrong3', 'Between'), tBanana = WT('wrong3', 'banana'), tMilk = WT('wrong3', 'milk'), tBeep = WT('wrong3', 'Beep'),
  tCosts = WT('wrong3', 'costs'), tNine = WT('wrong3', 'nine'), tWould = WT('wrong3', 'Would'), tBag = WT('wrong3', 'bag');
const tStay = WT('right2', 'Stay'), tHaz = WT('right2', 'Hazard'), tSoR = WT('right2', 'so'), tJamR = WT('right2', 'jam');
const tOpen = WT('right3', 'open'), tWindow = WT('right3', 'window'), tPut = WT('right3', 'put'), tTri = WT('right3', 'triangle'), tBeltR = WT('right3', 'belt');
const tDivider = WT('right4', 'divider'), tNext = WT('right4', 'Next'), tPlease = WT('right4', 'please'), tClick = WT('right4', 'Click'), tStops = WT('right4', 'stops');
const tNormal = WT('right5', 'normal'), tSpreads = WT('right5', 'spreads'), tStarts = WT('right5', 'starts'), tMove = WT('right5', 'move');
const tRolls = WT('right6', 'rolls'), tThank = WT('right6', 'thank'), tBanR = WT('right6', 'banana'), tRoofR = WT('right6', 'roof');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- belt speed (pure functions of t, integrated) ----------------
const HOP0 = tHop - 0.05, HOP1 = tHop + 0.5;
const vHook = mono([[0, 9], [tAndH, 9], [tFast + 0.3, 17], [13, 17]]);
const vW = mono([[13, 17], [tF1 - 0.1, 19], [tF1 + 0.5, 32], [tF2 + 0.6, 48], [tCurtain, 48], [tCurtain + 0.4, 48]]);
const TLAND = tBeltR + 0.15;                 // triangle lands on the belt
const vR = mono([[13, 17], [TLAND, 17], [tDivider, 9], [tClick - 0.05, 0.8], [tClick + 0.15, 0], [tRolls - 0.1, 0], [tRolls + 0.6, -7], [tRoofR - 0.6, -7], [tRoofR + 0.1, 0], [TOTAL, 0]]);
const DT = 1 / 120;
function integ(vf) { const a = [0]; let s = 0; for (let t = 0; t <= TOTAL + 1; t += DT) { s += vf(t) * DT; a.push(s); } return t => { const k = clamp(t / DT, 0, a.length - 2), i = Math.floor(k); return lerp(a[i], a[i + 1], k - i); }; }
const BW = integ(t => t < 13 ? vHook(t) : vW(t)), BR = integ(t => t < 13 ? vHook(t) : vR(t));
const beltPos = t => { if (t < REW_TARGET + 0.001 || t < 13) return BW(t); return isRight(t) ? BR(t) : BW(t); };
const beltV = t => t < 13 ? vHook(t) : (isRight(t) ? vR(t) : vW(t));

// ---------------- world ----------------
scene.background = new THREE.Color('#a9d4f5'); scene.fog.color.set('#d4e8f6');
const LX = [-7.5, -3.75, 0];                  // lane centres (traffic heading -z); hero in the right lane x = 0
const BX0 = 2.1, BX1 = 6.1, BXC = 4.1, BY = 0.32;  // belt (hard shoulder)
const roadM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#56595f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = 72 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }, true), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const Z0 = -520, Z1 = 420;
plane(-9.6, BX0, Z0, Z1, roadM, 0.04, 8);
plane(-24, -11.4, Z0, Z1, roadM, 0.04, 8);                     // opposite carriageway
const markM = L('#f5f5f5', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
{ const dash = new THREE.PlaneGeometry(0.15, 6); dash.rotateX(-PI / 2); const list = [];
  for (let z = Z0; z < Z1; z += 18) { list.push([-5.62, z], [-1.87, z], [-17.7, z]); }
  const im = new THREE.InstancedMesh(dash, markM, list.length); list.forEach(([x, z], i) => { _m.makeTranslation(x, 0.06, z); im.setMatrixAt(i, _m); }); scene.add(im);
  plane(1.75, 1.95, Z0, Z1, markM, 0.06, 4); plane(-9.3, -9.1, Z0, Z1, markM, 0.06, 4); }
// median barrier
{ const g = new THREE.BoxGeometry(0.5, 0.8, Z1 - Z0); const m = new THREE.Mesh(g, L('#c9c7c0')); m.position.set(-10.5, 0.4, (Z0 + Z1) / 2); m.castShadow = m.receiveShadow = true; scene.add(m); }
// the belt: rubber surface with chevron ribs (scrolling), side frames with hazard stripes, rollers
const beltT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#26282c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#3d4046'; c.lineWidth = 16; for (let y = -64; y < h + 64; y += 64) { c.beginPath(); c.moveTo(0, y + 40); c.lineTo(w / 2, y); c.lineTo(w, y + 40); c.stroke(); }
  for (let i = 0; i < 2500; i++) { const v = 34 + Math.random() * 18 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, true);
const BTL = 4.0;                                // texture tile length (m)
beltT.repeat.set(1, (Z1 - Z0) / BTL);
const beltM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: beltT });
{ const g = new THREE.PlaneGeometry(BX1 - BX0, Z1 - Z0); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, beltM); m.position.set(BXC, BY, (Z0 + Z1) / 2); m.receiveShadow = true; scene.add(m); }
const stripeT = canvasTex(256, 32, (c, w, h) => { c.fillStyle = '#ffc400'; c.fillRect(0, 0, w, h); c.fillStyle = '#151515'; for (let x = -32; x < w + 32; x += 32) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 16, h); c.lineTo(x + 16 + h, 0); c.lineTo(x + h, 0); c.fill(); } }, true);
stripeT.repeat.set((Z1 - Z0) / 4, 1);
for (const [x, side] of [[BX0 - 0.12, -1], [BX1 + 0.12, 1]]) {
  const g = new THREE.BoxGeometry(0.24, 0.5, Z1 - Z0); const mats = [L('#8a9096'), L('#8a9096'), L('#9aa0a6'), L('#555'), L('#8a9096'), L('#8a9096')];
  const sideMat = L('#ffffff', { map: stripeT }); if (side < 0) mats[1] = sideMat; else mats[0] = sideMat;
  const m = new THREE.Mesh(g, mats); m.position.set(x, 0.25, (Z0 + Z1) / 2); m.castShadow = m.receiveShadow = true; scene.add(m); }
// roller ends visible along the outer side
const ROLL = (() => { const list = []; for (let z = Z0; z < Z1; z += 2.5) list.push(z); const g = new THREE.CylinderGeometry(0.14, 0.14, 0.08, 12); g.rotateZ(PI / 2);
  const im = new THREE.InstancedMesh(g, STD('#c0c4c8', { metalness: 0.7, roughness: 0.3 }), list.length); list.forEach((z, i) => { _m.makeTranslation(BX1 + 0.27, 0.22, z); im.setMatrixAt(i, _m); }); scene.add(im); return im; })();
// verge + landscape
const vergeM = L('#9aa38a'); plane(BX1 + 0.24, BX1 + 2.5, Z0, Z1, vergeM, 0.03, 4);
makeLandscape({ avoid: (x, z) => x > -30 && x < 16, fieldAvoid: (x, z, w, d) => Math.abs(x + 4) - w / 2 < 26, near: [40, -100, 60, 500], trees: 1500, seed: 8803 });
// crash barrier on the right
{ const g = new THREE.BoxGeometry(0.08, 0.32, Z1 - Z0); const m = new THREE.Mesh(g, STD('#c8ccd0', { metalness: 0.6, roughness: 0.35 })); m.position.set(BX1 + 2.6, 0.62, (Z0 + Z1) / 2); m.castShadow = true; scene.add(m);
  const list = []; for (let z = Z0; z < Z1; z += 4) list.push(z); const pg = new THREE.BoxGeometry(0.1, 0.7, 0.1); const im = new THREE.InstancedMesh(pg, L('#888'), list.length); list.forEach((z, i) => { _m.makeTranslation(BX1 + 2.68, 0.35, z); im.setMatrixAt(i, _m); }); scene.add(im); }
// exit signs on the right
const EXITS = [-70, -150, -230];
EXITS.forEach((z, k) => { const g = new THREE.Group(); g.position.set(11, 0, z); scene.add(g);
  const t = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#1e5aa8'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 10; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 74px Inter'; c.fillText(['EXIT 21', 'EXIT 22', 'EXIT 23'][k], w / 2, 100, w - 60); c.font = '800 54px Inter'; c.fillText(['Kleindorf', 'Grossdorf', 'Mitteldorf'][k] + ' ↗', w / 2, 200, w - 60); });
  for (const x of [-1.8, 1.8]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5, 8), STD('#999', { metalness: 0.6 })); p.position.set(x, 2.5, 0); p.castShadow = true; g.add(p); }
  const b = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.9), L('#fff', { map: t })); b.position.set(0, 4.2, 0.12); b.castShadow = true; g.add(b);
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.9), L('#777')); bb.position.set(0, 4.2, 0.1); bb.rotation.y = PI; g.add(bb); });

// ---------------- jam ----------------
const COLS = ['#f5f5f5', '#1e88e5', '#fdd835', '#43a047', '#37474f', '#8e24aa', '#ff7043', '#90a4ae', '#26c6da', '#c62828', '#212121', '#ffb300'];
const JAM = [];
{ let k = 0; for (const x of LX) for (let z = -170; z < 70; z += 7.4) { if (x === 0 && Math.abs(z - 0) < 4) continue; const zz = z + (hash(k + 3) - 0.5) * 1.6 + (x === -3.75 ? 3.2 : x === -7.5 ? 1.4 : 0);
    if (x === 0 && zz > -4 && zz < 5) continue; const car = makeCar(COLS[k % COLS.length]); JAM.push({ car, x: x + (hash(k + 11) - 0.5) * 0.4, z0: zz, k }); k++; } }
// oncoming traffic on the other carriageway
const ONC = Array.from({ length: 10 }, (_, i) => ({ car: makeCar(COLS[(i * 5 + 2) % COLS.length]), x: i % 2 ? -15.8 : -19.5, z0: Z0 + i * 94, v: 28 + (i % 3) * 3 }));
// parcels riding on the belt (show that it moves)
const PARC = Array.from({ length: 16 }, (_, i) => { const s = 0.6 + hash(i + 2) * 0.5; const g = new THREE.Group(); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(s * 1.4, s, s), STD('#c8a06a', { roughness: 0.8 })); b.position.y = s / 2; b.castShadow = true; g.add(b);
  const tp = new THREE.Mesh(new THREE.BoxGeometry(s * 1.42, 0.02, 0.12), STD('#8d6e4a')); tp.position.y = s + 0.01; g.add(tp);
  return { g, u: i * ((Z1 - Z0) / 16) + hash(i) * 12, x: BXC + (hash(i + 9) - 0.5) * 1.6 }; });

// ---------------- curtain building (end of the belt) ----------------
const ZCUR = -(BW(tCurtain + 0.05) - BW(HOP1)) - 3.0 + 0.0;   // hero reaches the curtain on the word
const CUR = new THREE.Group(); CUR.position.set(0, 0, ZCUR); scene.add(CUR);
const STRIPS = [];
{ const facM = L('#f4f1ea'), redM = L('#e53935');
  const add = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; CUR.add(m); return m; };
  add(0.9, 9, 14, facM, BX0 - 0.6, 4.5, -7);                 // left pillar
  add(BX1 - BX0 + 0.2, 5.6, 14, facM, BXC, 3.4 + 2.8, -7);    // above the opening
  add(26, 9, 14, facM, BX1 + 0.1 + 13, 4.5, -7);              // the hall
  add(BX1 - BX0 + 27.8, 0.6, 14.6, redM, 12.6, 9.3, -7);      // roof edge
  const st = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#ffd60a'; c.fillRect(0, 0, w, h); c.fillStyle = '#e53935'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MEGAMART', w / 2, 112, w - 60); c.fillStyle = '#111'; c.font = '800 54px Inter'; c.fillText('EXPRESS CHECKOUT', w / 2, 210, w - 60); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(16, 4), L('#fff', { map: st })); sg.position.set(10, 7.0, 0.06); CUR.add(sg);
  const at = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#e53935'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('IN ➜', w / 2, h / 2 + 4); });
  const ar = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), L('#fff', { map: at })); ar.position.set(BXC, 4.4, 0.06); CUR.add(ar);
  const sm = new THREE.MeshStandardMaterial({ color: '#7fa3b5', transparent: true, opacity: 0.7, roughness: 0.3, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const pv = new THREE.Group(); pv.position.set(BX0 + 0.22 + i * 0.45, 3.35, 0); CUR.add(pv); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 3.0), sm); m.position.y = -1.5; m.userData.noAO = true; pv.add(m); STRIPS.push(pv); }
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(BX1 - BX0, 3.4), new THREE.MeshBasicMaterial({ color: '#15171a' })); dark.position.set(BXC, 1.9, -1.5); CUR.add(dark);
}

// ---------------- the giant checkout (far set) ----------------
const XS = 6000;                                // set origin; belt runs along -z, ends at z = 0, scanner z = 0..-9
const SET = new THREE.Group(); SET.position.set(XS, 0, 0); scene.add(SET);
const SETZ = 70;                                // belt start (curtain) in the set
const SB0 = -2.4, SB1 = 2.4;                    // set belt half width (x)
const sBeltT = beltT.clone(); sBeltT.needsUpdate = true; sBeltT.wrapS = sBeltT.wrapT = THREE.RepeatWrapping; sBeltT.repeat.set(1, SETZ / BTL);
{ const add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; SET.add(m); return m; };
  const floorT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#e8e2d6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cfc7b8'; c.lineWidth = 4; for (let i = 0; i <= 2; i++) { c.beginPath(); c.moveTo(i * 128, 0); c.lineTo(i * 128, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 128); c.lineTo(w, i * 128); c.stroke(); } }, true);
  floorT.repeat.set(30, 30);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), L('#fff', { map: floorT })); fl.rotation.x = -PI / 2; fl.position.set(0, -6, 0); fl.receiveShadow = true; SET.add(fl);
  // counter body (belt top at y = 0.32 like on the motorway)
  const cM = L('#e9eef2'), trimM = L('#2d6cdf');
  add(new THREE.BoxGeometry(SB1 - SB0 + 2.4, 6.3, SETZ + 30), cM, 0, -3.0, SETZ / 2 - 15);
  const bm = new THREE.Mesh(new THREE.PlaneGeometry(SB1 - SB0, SETZ), new THREE.MeshLambertMaterial({ color: '#fff', map: sBeltT })); bm.rotation.x = -PI / 2; bm.position.set(0, 0.33, SETZ / 2); bm.receiveShadow = true; SET.add(bm); SET.userData.belt = bm;
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.6, 1.1, SETZ + 30), trimM, s * (SB1 + 0.3), 0.55, SETZ / 2 - 15);
  // scanner glass with red laser cross
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(SB1 - SB0, 8), STD('#20303a', { roughness: 0.05, metalness: 0.6 })); gl.rotation.x = -PI / 2; gl.position.set(0, 0.335, -4.5); SET.add(gl);
  const laserM = new THREE.MeshBasicMaterial({ color: '#ff1a1a', toneMapped: false, transparent: true, opacity: 0.85 }); SET.userData.laserM = laserM;
  for (const r of [0.5, -0.5]) { const l = new THREE.Mesh(new THREE.PlaneGeometry(0.12, 8.5), laserM); l.rotation.set(-PI / 2, 0, r); l.position.set(0, 0.345, -4.5); l.userData.noAO = true; SET.add(l); }
  // bagging area beyond
  add(new THREE.BoxGeometry(14, 0.4, 16), L('#d7dde3'), 2.5, 0.1, -17);
  // display pole with screen
  const pole = add(new THREE.CylinderGeometry(0.35, 0.35, 12, 12), STD('#555', { metalness: 0.5 }), -6.2, 0, -2);
  const dispC = document.createElement('canvas'); dispC.width = 512; dispC.height = 320; const dispT = new THREE.CanvasTexture(dispC); dispT.colorSpace = THREE.SRGBColorSpace; SET.userData.disp = { c: dispC, t: dispT, last: '' };
  const scr = new THREE.Mesh(new THREE.BoxGeometry(7.2, 4.5, 0.6), [L('#333'), L('#333'), L('#333'), L('#333'), new THREE.MeshBasicMaterial({ map: dispT, toneMapped: false }), L('#333')]); scr.position.set(-6.2, 8.2, -2); scr.rotation.y = 2.75; SET.add(scr);
  // giant shelves in the background
  const shelfT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); const cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ff7043', '#8e24aa', '#fff'];
    for (let r = 0; r < 4; r++) { c.fillStyle = '#9aa3ab'; c.fillRect(0, r * 64 + 56, w, 8); for (let x = 4; x < w - 20; x += 22 + Math.random() * 10) { c.fillStyle = cols[(Math.random() * 7) | 0]; const hh = 30 + Math.random() * 22; c.fillRect(x, r * 64 + 56 - hh, 18, hh); } } }, true);
  for (const [x, z, ry] of [[-34, -10, PI / 2], [34, 10, -PI / 2], [-34, 50, PI / 2], [34, 60, -PI / 2], [0, -70, 0]]) { const m = add(new THREE.BoxGeometry(60, 26, 6), [L('#ccc'), L('#ccc'), L('#ccc'), L('#ccc'), L('#fff', { map: shelfT }), L('#ccc')], x, 7, z, false); m.rotation.y = ry; }
  // ceiling lamps (emissive strips, no ceiling)
  for (let z = -40; z < 80; z += 20) { const lm = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 1.2), new THREE.MeshBasicMaterial({ color: '#fffbe8', toneMapped: false })); lm.position.set(0, 34, z); SET.add(lm); }
  // the set's own soft light
  const pl = new THREE.PointLight('#fff4e0', 900, 90, 1.2); pl.position.set(0, 26, 10); SET.add(pl);
}
function drawDisp(item, price) { const d = SET.userData.disp; const key = item + price; if (d.last === key) return; d.last = key; const c = d.c.getContext('2d'); const w = d.c.width, h = d.c.height;
  c.fillStyle = '#0b1a12'; c.fillRect(0, 0, w, h); c.fillStyle = '#39ff8a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Inter'; c.fillText(item, w / 2, 100, w - 40); c.font = '900 118px Inter'; c.fillText(price, w / 2, 228, w - 40); d.t.needsUpdate = true; }
// giant groceries
const BAN = new THREE.Group(); scene.add(BAN);     // giant banana (used in the set AND as the thank-you on the roof)
{ const curve = new THREE.QuadraticBezierCurve3(V3(-1, 0, 0), V3(0, -0.45, 0), V3(1, 0, 0)); const g = new THREE.TubeGeometry(curve, 40, 0.28, 16, false);
  const pos = g.attributes.position; const tmp = V3(0, 0, 0); for (let i = 0; i < pos.count; i++) { tmp.fromBufferAttribute(pos, i); const u = clamp((tmp.x + 1) / 2); const k = 0.35 + 0.65 * Math.sin(Math.PI * clamp(u * 1.1 - 0.05)); const cy = -0.45 * 2 * u * (1 - u) * 2; pos.setXYZ(i, tmp.x, cy + (tmp.y - cy) * k, tmp.z * k); }
  g.computeVertexNormals(); const m = new THREE.Mesh(g, STD('#ffd93b', { roughness: 0.6 })); m.castShadow = true; BAN.add(m);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.3, 8), STD('#6b4f2a')); st.position.set(1.08, 0.05, 0); st.rotation.z = -1.0; BAN.add(st);
  const tp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), STD('#3b2a1a')); tp.position.set(-1.02, 0.02, 0); BAN.add(tp);
  const sk = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#1e88e5'; c.beginPath(); c.ellipse(w / 2, h / 2, w / 2 - 6, h / 2 - 6, 0, 0, PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 52px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('THANKS!', w / 2, h / 2 + 2); });
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.25), new THREE.MeshBasicMaterial({ map: sk, transparent: true })); lab.position.set(0, -0.14, 0.27); BAN.add(lab); BAN.userData.lab = lab; }
const MILK = new THREE.Group(); SET.add(MILK);
{ const mt = canvasTex(256, 512, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#1e88e5'; c.fillRect(0, h * 0.62, w, h * 0.38); c.fillStyle = '#1e88e5'; c.font = '900 72px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MILK', w / 2, h * 0.3); c.fillStyle = '#fff';
    c.beginPath(); c.ellipse(w * 0.5, h * 0.8, 60, 34, 0, 0, PI * 2); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(w * 0.44, h * 0.79, 9, 0, PI * 2); c.arc(w * 0.56, h * 0.79, 9, 0, PI * 2); c.fill(); });
  const bx = new THREE.Mesh(new THREE.BoxGeometry(3.4, 6.4, 3.4), L('#fff', { map: mt })); bx.position.y = 3.2 + 0.33; bx.castShadow = true; MILK.add(bx);
  const sh = new THREE.Shape(); sh.moveTo(-1.7, 0); sh.lineTo(1.7, 0); sh.lineTo(0, 1.5); sh.lineTo(-1.7, 0); const rg = new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false }); rg.translate(0, 0, -1.7);
  const rf = new THREE.Mesh(rg, L('#1e88e5')); rf.position.y = 6.4 + 0.33; rf.rotation.y = PI / 2; rf.castShadow = true; MILK.add(rf); }
const BAG = new THREE.Group(); SET.add(BAG);
{ const bt = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#c9a26b'; c.fillRect(0, 0, w, h); c.fillStyle = '#e53935'; c.font = '900 50px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MEGA', w / 2, 100); c.fillText('MART', w / 2, 156); });
  const m = new THREE.Mesh(new THREE.BoxGeometry(6, 7, 4, 1, 1, 1), [L('#fff', { map: bt }), L('#fff', { map: bt }), L('#b48c56'), L('#b48c56'), L('#fff', { map: bt }), L('#fff', { map: bt })]); m.position.y = 3.5; m.castShadow = true; BAG.add(m);
  const in_ = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 3.8), L('#5d4630')); in_.rotation.x = -PI / 2; in_.position.y = 6.98; BAG.add(in_);
  for (const z of [-1.2, 1.2]) { const hd = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.12, 6, 16, PI), L('#b48c56')); hd.position.set(0, 7, z); hd.rotation.y = PI / 2; hd.rotation.x = 0; BAG.add(hd); } }
const SBAN = BAN.clone(); SET.add(SBAN); SBAN.scale.setScalar(3.4); SBAN.children[3].visible = false;

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const glassH = hero.userData.bodyG.children[1];
const HZ = 0;
// hook: stationary in the jam (tiny creep forward at the start)
// wrong: indicate right, hop onto the belt, ride; set: rides the checkout belt, slides onto the scanner
const ZH_ON = HZ - 2.2;                       // belt coordinate where the hero lands
function heroPose(t) { const right = isRight(t);
  if (t < HOP0 || right) {
    const crawl = right ? mono([[0, 0], [tStarts - 0.2, 0], [tMove + 0.8, 2.0], [TOTAL, 2.0 + 1.6 * (TOTAL - tMove - 0.8)]])(t) : 0;
    return { x: 0, y: 0, z: HZ - crawl, h: 0, set: false, ind: !right && t > WT('wrong1', 'think') - 0.2 }; }
  if (t < HOP1) { const u = ease((t - HOP0) / (HOP1 - HOP0)); const bz = ZH_ON - (BW(t) - BW(HOP1)) * u;
    return { x: lerp(0, BXC, u), y: BY * u + Math.sin(u * PI) * 1.2, z: lerp(HZ, bz, u), h: -0.25 * Math.sin(u * PI), set: false, ind: true }; }
  if (t < tCurtain + 0.35) return { x: BXC, y: BY, z: ZH_ON - (BW(t) - BW(HOP1)), h: 0, set: false, ind: false };
  // in the set: belt carries the car to the end, it slides onto the scanner glass
  const zs = setCarZ(t); return { x: XS, y: BY, z: zs, h: 0, set: true, ind: false }; }
const T_IN = tCurtain + 0.35;
const setCarZ = mono([[T_IN, SETZ - 2], [tStraight + 0.3, SETZ - 22], [tBetween, 22], [tMilk + 0.1, 8], [tBeep - 0.05, -3.5], [tBeep + 0.4, -4.5], [TOTAL, -4.5]]);
const setBelt = t => { const v = (setCarZ(t + 0.02) - setCarZ(t - 0.02)) / 0.04; return v; };
const setMilkZ = t => Math.max(setCarZ(t) + 8.5, 3.4);
const setBanZ = t => { const z = setCarZ(t) - 8.5; return z > -1 ? z : -1 - (-1 - z) * 1.6; };

// hazards
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const hzMR = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.2, 0], [0.82, 0.78, -2.2, 1], [-0.78, 0.86, 2.24, 0], [0.78, 0.86, 2.24, 1]].forEach(p => { const s = new THREE.Sprite(p[3] ? hzMR : hzM); s.scale.setScalar(0.85); s.position.set(p[0], p[1], p[2]); hero.userData.bodyG.add(s); });

// warning triangle (right way)
const TRI = new THREE.Group(); scene.add(TRI);
{ const sh = new THREE.Shape(); const R = 0.42; for (let i = 0; i < 3; i++) { const a = PI / 2 + i * 2 * PI / 3; i ? sh.lineTo(Math.cos(a) * R, Math.sin(a) * R) : sh.moveTo(Math.cos(a) * R, Math.sin(a) * R); }
  const hole = new THREE.Path(); const r = 0.25; for (let i = 0; i < 3; i++) { const a = PI / 2 + i * 2 * PI / 3; i ? hole.lineTo(Math.cos(a) * r, Math.sin(a) * r) : hole.moveTo(Math.cos(a) * r, Math.sin(a) * r); } sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: '#ff1a1a', emissive: '#ff2020', emissiveIntensity: 0.35, roughness: 0.3 })); m.position.y = 0.24; m.castShadow = true; TRI.add(m);
  const ft = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.03, 0.24), STD('#444')); ft.position.y = 0.015; TRI.add(ft);
  TRI.scale.setScalar(1.6); }
const TOSS0 = tTri - 0.25, TOSS1 = TLAND;
const ZT_LAND = HZ - 2.5;
function triZ(t) { return ZT_LAND - (BR(t) - BR(TLAND)); }
// banana thank-you (right way): rides back along the belt, hops onto the roof
const BAN_HOP0 = tRoofR - 0.75, BAN_HOP1 = tRoofR + 0.05;
const zBanR = t => { const hz = heroPose(t).z; return hz - lerp(26, 1.0, ease(clamp((t - (tRolls + 0.3)) / (BAN_HOP0 - tRolls - 0.3)))); };

// ---------------- fx ----------------
const WIND = Array.from({ length: 22 }, (_, i) => { const s = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 5), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.userData.noAO = true; scene.add(s); return { s, k: hash(i + 31), j: hash(i + 71) }; });
const SMOKE = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#d6d6d6', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = { x: 0, y: 0, z: HZ };
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const CS = (off, look, fov = 40) => t => { const z = setCarZ(t); return [V3(XS + off[0], off[1], z + off[2]), V3(XS + look[0], look[1], z + look[2]), fov]; };
const SC = (p, l, fov = 40) => () => [V3(XS + p[0], p[1], p[2]), V3(XS + l[0], l[1], l[2]), fov];
let TP = V3(0, 0, 0);
const TC = (off, look, fov = 40) => t => [TP.clone().add(V3(...off)), TP.clone().add(V3(...look)), fov];
const camKeys = [
  // hook
  [0.0, Ac([-13, 13, 26], [1, 0, -34], 46)],
  [tNothing - 0.2, Ac([-12, 12, 23], [1, 0, -34], 46)],
  ...cut(tNothing - 0.15, Ac([-2.0, 3.3, -5.8], [0.4, 0.9, 2], 44)),
  [S('hook1').end + 0.2, Ac([-1.9, 3.2, -5.6], [0.4, 0.9, 2], 44)],
  ...cut(tExcept - 0.1, Ac([1.1, 1.6, 7.5], [4.2, 0.6, -22], 46)),
  [tGiant - 0.3, Ac([1.1, 1.6, 7.0], [4.2, 0.6, -22], 46)],
  ...cut(tGiant - 0.25, Ac([12, 24, 16], [4, 0, -22], 44)),
  [tAndH - 0.3, Ac([12, 25, 14], [4, 0, -24], 44)],
  ...cut(tAndH - 0.25, Ac([7.4, 2.8, -5], [3.2, 0.2, 9], 48)),
  [tWhat - 0.3, Ac([7.4, 2.8, -4.6], [3.2, 0.2, 9], 48)],
  ...cut(tWhat - 0.25, Ac([-2.4, 3.4, -6.2], [1.8, 0.6, 2], 46)),
  [S('hook2').end + 0.5, Ac([-2.4, 3.4, -6.0], [1.8, 0.6, 2], 46)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([-2.4, 2.2, 7.5], [1.2, 0.9, -2], 40)),
  [tHop - 0.2, Ac([-2.4, 2.2, 7.2], [1.2, 0.9, -2], 40)],
  ...cut(tHop - 0.15, Ac([10.5, 4.2, -6.5], [2, 0.6, -0.5], 42)),
  [tBad - 0.1, Ac([10.5, 4.2, -7.0], [2, 0.6, -1.5], 42)],
  ...cut(tBad - 0.05, HC([-1.2, 2.0, 9], [0, 1.0, -6], 44)),
  [tPast1 - 0.2, HC([-1.4, 2.1, 9.5], [0, 1.0, -6], 44)],
  ...cut(tPast1 - 0.15, HC([-3.2, 1.6, -9], [0, 1.0, 1], 46)),
  [tPast2 - 0.2, HC([-3.4, 1.7, -9.5], [0, 1.0, 1], 46)],
  ...cut(tPast2 - 0.15, HC([5.5, 5.5, 13], [1.0, 1.4, -10], 46)),
  [tThrough - 0.4, HC([5.0, 5.0, 12], [1.0, 1.4, -10], 46)],
  ...cut(tThrough - 0.35, Ac([-1.5, 5.0, ZCUR + 46], [4, 2.2, ZCUR], 42)),
  [T_IN, Ac([-1.3, 4.8, ZCUR + 42], [4, 2.2, ZCUR], 42)],
  // set
  ...cut(T_IN, SC([-12, 9, 22], [0, 1, 52], 46)),
  [tBetween - 0.3, SC([-12, 10, 14], [0, 1, 32], 46)],
  ...cut(tBetween - 0.25, CS([-5, 17, 17], [0, 0, -3], 48)),
  [tBeep - 0.5, CS([-5, 17, 17], [0, 0, -3], 48)],
  ...cut(tBeep - 0.45, SC([-6.5, 3.2, -11], [0, 0.8, -3.5], 44)),
  [tWould - 0.3, SC([-6.6, 3.4, -11.5], [0, 1.0, -3.5], 44)],
  ...cut(tWould - 0.25, SC([7.5, 8, -24], [-2.2, 4, -3.5], 50)),
  [S('wrong3').end + 0.2, SC([7.7, 8.2, -24.5], [-2.2, 4, -3.5], 50)],
  [tRew0, SC([7.8, 8.3, -24.8], [-2.2, 4, -3.5], 50)],
  // right
  ...cut(tRew1, Ac([-2.4, 3.4, -6.0], [1.8, 0.6, 2], 46)),
  ...cut(tStay - 0.15, HC([-2.6, 2.4, 8.5], [0.4, 1.0, -3], 40)),
  [tHaz - 0.2, HC([-2.4, 2.3, 8.2], [0.4, 1.0, -3], 40)],
  ...cut(tHaz - 0.15, HC([-1.8, 3.8, 6.6], [0.3, 0.9, -1], 42)),
  [tOpen - 0.2, HC([-1.8, 3.8, 6.8], [0.3, 0.9, -1], 42)],
  ...cut(tOpen - 0.15, HC([2.6, 2.5, -4.6], [0.5, 1.0, 0.4], 44)),
  [tPut - 0.3, HC([2.6, 2.5, -4.4], [0.5, 1.0, 0.4], 44)],
  ...cut(tPut - 0.25, HC([6.6, 2.7, -7.2], [2.4, 0.6, -1.2], 46)),
  [tDivider - 0.3, HC([6.8, 2.8, -8.5], [3.2, 0.6, -3.5], 46)],
  ...cut(tDivider - 0.25, TC([3.6, 2.4, 7.5], [0, 0.6, -0.5], 40)),
  [tStops + 0.3, TC([3.4, 2.0, 6.0], [0, 0.6, -0.5], 38)],
  ...cut(tNormal - 0.4, Ac([-15, 20, 32], [1, 0, -28], 46)),
  [tRolls - 0.3, Ac([-14, 19, 28], [1, 0, -32], 46)],
  ...cut(tRolls - 0.25, HC([3.6, 2.3, 6.5], [2.2, 1.0, -10], 46)),
  [tBanR - 0.1, HC([3.6, 2.3, 6.0], [2.0, 1.0, -8], 46)],
  ...cut(tRoofR - 0.9, HC([3.2, 2.7, -6.5], [0.2, 1.3, 0.4], 42)),
  [S('right7').end + 0.2, HC([3.0, 2.6, -6.2], [0.2, 1.4, 0.4], 42)],
  [TOTAL, HC([3.5, 4.5, -10], [0, 1.6, 1], 44)],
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
const BG_OUT = new THREE.Color('#a9d4f5'), BG_IN = new THREE.Color('#efe6d4');
function update(t) {
  const right = isRight(t);
  const bp = beltPos(t);
  beltT.offset.y = (bp / BTL) % 1;
  // ---- hero ----
  const hp = heroPose(t); const ud = hero.userData;
  placeCar(hero, { x: hp.x, z: hp.z, h: hp.h, y: hp.y });
  if (hp.y > 0.05) ud.prev = null;
  HP = { x: hp.x, y: 0, z: hp.z };
  const hazOn = right && t > tHaz - 0.05;
  const indR = !right && hp.ind;
  blink(hero, t, hazOn, hazOn || indR); const on = Math.floor(t * 2.6) % 2 === 0;
  hzM.opacity = hazOn && on ? 0.85 : 0; hzMR.opacity = (hazOn || indR) && on ? 0.85 : 0;
  // ---- in the set? ----
  const inSet = hp.set; scene.background.copy(inSet ? BG_IN : BG_OUT);
  scene.fog.near = inSet ? 200 : 380; scene.fog.far = inSet ? 900 : 1150; scene.fog.color.set(inSet ? '#efe6d4' : '#d4e8f6');
  SET.visible = inSet; BAN.visible = false;
  if (inSet) {
    const zc = setCarZ(t); const vb = setBelt(t);
    const bOff = (zc - SETZ) / BTL; SET.userData.belt.material.map.offset.y = (-zc / BTL) % 1;
    MILK.position.set(0, 0, setMilkZ(t));
    SBAN.position.set(0, 0.33 + 0.28 * 3.4 + 0.5, setBanZ(t)); SBAN.rotation.set(0, PI / 2, 0); SBAN.visible = setBanZ(t) > -16;
    const beep = t > tBeep - 0.05 && t < tBeep + 0.35; SET.userData.laserM.opacity = beep ? 1 : 0.55 + 0.25 * Math.sin(t * 20);
    if (t < tBeep - 0.05) drawDisp('BANANA', '€ 0.29'); else drawDisp('1 x CAR', '€ 9.99');
    const bu = clamp((t - (tBag - 0.25)) / 0.45); BAG.visible = bu > 0; BAG.scale.setScalar(0.62); BAG.position.set(-3.0, lerp(26, 0.4, easeIn(bu)) + (bu >= 1 ? Math.abs(Math.sin((t - tBag - 0.2) * 14)) * Math.exp(-(t - tBag - 0.2) * 6) * 0.8 : 0), -12.5); BAG.rotation.set(0, 0.3, (1 - bu) * 0.4);
  }
  // ---- jam ----
  const crawl = right ? mono([[0, 0], [tStarts - 0.2, 0], [tMove + 0.8, 2.0], [TOTAL, 2.0 + 1.6 * (TOTAL - tMove - 0.8)]])(t) : 0;
  JAM.forEach(c => { const sp = 1 + Math.max(0, -c.z0) / 70; placeCar(c.car, { x: c.x, z: c.z0 - crawl * sp, h: 0, y: 0 }); c.car.visible = !inSet;
    c.car.userData.tl.emissiveIntensity = right && t > tMove ? 0.35 : 1.2; });
  ONC.forEach(c => { let z = c.z0 + c.v * t; z = Z0 + ((z - Z0) % (Z1 - Z0) + (Z1 - Z0)) % (Z1 - Z0); placeCar(c.car, { x: c.x, z, h: PI, y: 0 }); c.car.userData.prev = null; c.car.visible = !inSet; });
  // ---- parcels ----
  const triOn = right && t > TOSS0; const tz = triOn ? (t < TOSS1 ? null : triZ(t)) : null; const banOn = right && t > tRolls; const bz = banOn ? zBanR(t) : null;
  PARC.forEach(p => { let z = Z1 - ((p.u + bp) % (Z1 - Z0) + (Z1 - Z0)) % (Z1 - Z0); p.g.position.set(p.x, BY, z);
    let vis = !inSet && Math.abs(z - HP.z) > 7 || (!inSet && !(hp.y > 0.2 || (!right && t > HOP0)) && Math.abs(z - HP.z) > 3.5);
    if (!right && t > HOP0 - 0.6 && Math.abs(z - HP.z) < 9) vis = false;
    if (tz !== null && Math.abs(z - tz) < 6) vis = false; if (bz !== null && Math.abs(z - bz) < 6) vis = false;
    if (right && t > TOSS0 - 0.5 && Math.abs(z - HP.z) < 10) vis = false;
    p.g.visible = vis && !inSet; });
  // ---- curtain strips ----
  { const dz = HP.z - ZCUR; STRIPS.forEach((s, i) => { const k = !right && !inSet ? Math.exp(-Math.max(0, -dz) * 0.0) : 0; let a = 0; if (!right && !inSet && dz < 3 && dz > -5) a = -1.3 * clamp((3 - dz) / 2); if (!right && t > T_IN - 0.05 && t < T_IN + 1.2) a = -1.3 * Math.exp(-(t - T_IN) * 2.5) * Math.cos((t - T_IN) * 9); s.rotation.x = a; }); CUR.visible = !inSet; }
  // ---- triangle ----
  TRI.visible = triOn && !inSet;
  if (TRI.visible) { if (t < TOSS1) { const u = clamp((t - TOSS0) / (TOSS1 - TOSS0)); const st = hero.localToWorld(V3(1.0, 1.1, -0.3)); const end = V3(BXC - 0.4, BY, ZT_LAND);
      TRI.position.copy(st.lerp(end, u)); TRI.position.y += Math.sin(u * PI) * 1.4; TRI.rotation.set(0, PI / 2 + (1 - u) * 4, 0); }
    else { TRI.position.set(BXC - 0.4, BY, triZ(t)); const b = Math.exp(-(t - TOSS1) * 9) * Math.abs(Math.sin((t - TOSS1) * 24)) * 0.15; TRI.position.y += b; TRI.rotation.set(0, PI / 2, 0); }
    TP = TRI.position.clone(); }
  // ---- banana thank-you ----
  if (banOn && !inSet) { BAN.visible = true; BAN.scale.setScalar(1.25); BAN.userData.lab.visible = true;
    if (t < BAN_HOP0) { BAN.position.set(BXC, BY + 0.45, zBanR(t)); BAN.rotation.set(0, PI / 2, 0); }
    else { const u = clamp((t - BAN_HOP0) / (BAN_HOP1 - BAN_HOP0)); const st = V3(BXC, BY + 0.45, zBanR(BAN_HOP0)); const end = hero.localToWorld(V3(0, 1.98, 0.2));
      BAN.position.copy(st.lerp(end, ease(u))); BAN.position.y += Math.sin(u * PI) * 1.6; BAN.rotation.set(0, PI / 2 * (1 - u) + 0, (1 - u) * 3);
      if (u >= 1) { const b = Math.exp(-(t - BAN_HOP1) * 7) * Math.abs(Math.sin((t - BAN_HOP1) * 20)) * 0.25; BAN.position.y += b; } } }
  // ---- speed lines while riding fast (wrong) ----
  { const sp = !right && !inSet && t > tF1 ? clamp((beltV(t) - 20) / 25) : 0;
    WIND.forEach(w => { w.s.visible = sp > 0.02; if (!w.s.visible) return; const ph = (t * 3 + w.k) % 1; w.s.position.set(HP.x + (w.j - 0.5) * 9, 0.4 + w.k * 3, HP.z - 12 + ph * 26); w.s.material.opacity = sp * 0.75 * Math.sin(ph * PI); }); }
  { const sm = !right ? win(t, tHop - 0.2, tHop + 0.9, 0.2) : 0;
    SMOKE.forEach((s, k) => { const ph = (t * 1.5 + k / SMOKE.length) % 1; const side = k % 2 ? 1 : -1; const base = hero.localToWorld(V3(side * 0.85, 0.2, 2.4 + ph * 2.0)); s.position.copy(base).add(V3(0, ph * 0.5, 0)); s.scale.setScalar(0.5 + ph * 1.6); s.material.opacity = 0.3 * sm * Math.sin(PI * ph); s.visible = sm > 0.01; }); }
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  applyCam(c, t, (!right && !inSet && t > tF2 && t < T_IN) ? 0.05 : 0); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(hero.localToWorld(V3(0, 2.0, 0))), tri: project(TRI.localToWorld(V3(0, 0.6, 0))), disp: project(V3(XS - 6.2, 11, -2)), cur: project(V3(BXC, 4, ZCUR)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function speedo(t, a, b) { const f = win(t, a, b, 0.25); if (f <= 0) return; const v = Math.round(beltV(t) * 3.6);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, 560); ctx.fillStyle = 'rgba(12,14,20,0.85)'; rr(-210, -70, 420, 140, 30); ctx.fill(); ctx.fillStyle = v > 150 ? '#ff5252' : '#fff'; ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(`${v} km/h`, 0, 6); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('TRAFFIC JAM', '#37474f', tTraffic - 0.1, tNothing - 0.15, 56);
    P_('0 km/h FOR 1 HOUR', '#37474f', tNothing - 0.1, S('hook1').end + 0.2, 52);
    P_('THE HARD SHOULDER IS MOVING', '#e65100', tMoving - 0.15, tGiant - 0.25, 42, iconWarn);
    P_('GIANT CONVEYOR BELT', '#e65100', tConv - 0.3, tAndH - 0.25, 50, iconWarn);
    P_('FREE FAST LANE?', RED, tFree - 0.1, tHop - 0.15, 56);
    floatText('HOP!', W / 2 + 140, 700, t, tHop - 0.02, tHop + 0.8, 120, YEL, 0.08);
    speedo(t, tF1 - 0.2, tThrough - 0.4);
    P_('EXIT 21... 22... 23...', RED, tExit - 0.5, tThrough - 0.4, 50);
    floatText('FLAP!', W / 2 - 120, 760, t, T_IN - 0.1, T_IN + 0.8, 110, '#fff', -0.08);
    floatText('BEEP!', W / 2 + 120, 640, t, tBeep - 0.02, tBeep + 0.9, 130, '#ff3d3d', 0.08);
    P_('YOUR CAR: € 9.99', RED, tCosts - 0.1, tWould - 0.2, 56);
    bubble('WOULD YOU LIKE A BAG?', screen.roof, tWould - 0.1, S('wrong3').end + 0.4, 44);
  } else {
    P_('STAY IN YOUR LANE', GREEN, tStay - 0.1, tHaz - 0.15, 54, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tSoR - 0.1, 54, iconCheck);
    P_('WARN THE DRIVERS BEHIND', GREEN, tSoR - 0.05, S('right2').end + 0.3, 46, iconCheck);
    P_('WINDOW DOWN', GREEN, tOpen - 0.1, tPut - 0.15, 56, iconCheck);
    P_('WARNING TRIANGLE ON THE BELT', GREEN, tPut - 0.1, tDivider - 0.3, 42, iconWarn);
    P_('= DIVIDER BAR', GREEN, tDivider - 0.2, tNext - 0.15, 58, iconCheck);
    bubble('NEXT CUSTOMER, PLEASE!', screen.tri, tNext - 0.1, tClick - 0.1, 44);
    floatText('CLICK!', W / 2 + 120, 700, t, tClick - 0.02, tClick + 0.8, 110, YEL, 0.08);
    P_('BELT STOPPED', GREEN, tStops - 0.1, tNormal - 0.4, 58, iconCheck);
    P_('JUST A NORMAL LANE', GREEN, tNormal - 0.3, tSpreads - 0.15, 52, iconCheck);
    P_('THE JAM STARTS TO MOVE', GREEN, tSpreads - 0.1, S('right5').end + 0.3, 46, iconCheck);
    P_('A THANK-YOU', GREEN, tThank - 0.1, tBanR - 0.1, 56, iconHeart);
    P_('GIANT BANANA FOR YOUR ROOF', GREEN, tBanR - 0.05, S('right6').end + 0.3, 44, iconCheck);
  }
}
window.dbg = { hero, heroPose, BW, BR, ZCUR };
start(update, hud);
