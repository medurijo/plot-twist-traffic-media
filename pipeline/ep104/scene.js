// Episode 99 (Q99): motorway services, quick coffee break. Next to you a camper van parks - and it unfolds: a kitchen,
// a balcony, a garden. Right across your lane.
// wrong: squeeze past, honk, go -> the awning rolls out over you, click, a little fence pops up around you, garden gnomes
//        -> your car is part of the garden: grandpa's washing on your aerial, the barbecue on your bonnet. Two weeks.
// right: stop, engine off, window down, wave -> grandpa waves back from the balcony, you point at the road, he nods and
//        presses a big red button -> clack, clack: the roof terrace folds down into ramps -> up and over the camper,
//        past grandma on her sun lounger, down the other side -> grandpa throws you a garden gnome -> gnome on your roof.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, blink, hemi, sun, makeWheel, makeLandscape,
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
const pop = (t, a, d = 0.4) => t < a ? 0 : back(clamp((t - a) / d));

// ---------------- timing ----------------
const tMot = WT('hook1', 'Motorway'), tQuick = WT('hook1', 'Quick'), tThen = WT('hook1', 'Then'), tCamper = WT('hook1', 'camper'), tParks = WT('hook1', 'parks');
const tUnfold = WT('hook2', 'unfold'), tKitchen = WT('hook2', 'kitchen'), tBalcony = WT('hook2', 'balcony'), tGarden = WT('hook2', 'garden'), tRight = WT('hook2', 'Right'), tLane = WT('hook2', 'lane'), tWhat = WT('hook2', 'What');
const tSqueeze = WT('wrong1', 'squeeze'), tHonk = WT('wrong1', 'Honk'), tGo = WT('wrong1', 'Go');
const tBad = WT('wrong2', 'Bad'), tAwning = WT('wrong2', 'awning'), tOut = WT('wrong2', 'out'), tClick = WT('wrong2', 'Click'), tLittle = WT('wrong2', 'little'), tFence = WT('wrong2', 'fence'), tGardenW = WT('wrong2', 'Garden'), tGnomes = WT('wrong2', 'gnomes');
const t3 = S('wrong3').start, tPart = WT('wrong3', 'part'), tGrandpaW = WT('wrong3', 'Grandpa'), tHangs = WT('wrong3', 'hangs'), tWashing = WT('wrong3', 'washing'), tAerial = WT('wrong3', 'aerial'),
  tBbq = WT('wrong3', 'barbecue'), tBonnet = WT('wrong3', 'bonnet'), tTwo = WT('wrong3', 'Two'), tHoliday = WT('wrong3', 'holiday'), tOnCar = WT('wrong3', 'On', 2);
const tStop = WT('right2', 'Stop'), tEngine = WT('right2', 'Engine'), tWindow = WT('right2', 'Window'), tWave = WT('right2', 'Wave');
const tGrandpaR = WT('right3', 'Grandpa'), tWavesBack = WT('right3', 'waves'), tYou = WT('right3', 'You'), tPoint = WT('right3', 'point'), tNods = WT('right3', 'nods'), tPresses = WT('right3', 'presses'), tButton = WT('right3', 'button');
const tClack0 = WT('right4', 'Clack', 0), tClack1 = WT('right4', 'clack', 1), tTerrace = WT('right4', 'terrace'), tRamp = WT('right4', 'ramp'), tUp = WT('right4', 'Up'), tOver = WT('right4', 'over'),
  tPast = WT('right4', 'past'), tGrandma = WT('right4', 'grandma'), tDown2 = WT('right4', 'down', 1), tSide = WT('right4', 'side');
const t5 = S('right5').start, tSends = WT('right5', 'sends'), tPresent = WT('right5', 'present'), tLittle5 = WT('right5', 'little'), tGnome5 = WT('right5', 'gnome');
const t6 = S('right6').start, tOff6 = WT('right6', 'off'), tGnome6 = WT('right6', 'gnome'), tWaving6 = WT('right6', 'waving');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world: motorway services ----------------
const BG = new THREE.Color('#9cc9ec');
scene.background = BG.clone(); scene.fog = new THREE.Fog(new THREE.Color('#e9d8c0'), 180, 900);
hemi.color.set('#fff4e6'); hemi.groundColor.set('#8a8270');
makeLandscape({ avoid: (x, z) => x > -70 && x < 24 && z > -110 && z < 80, fieldAvoid: (x, z, w, d) => Math.abs(x + 20) < w / 2 + 60 && Math.abs(z + 10) < d / 2 + 110, seed: 99, trees: 1300 });
const asphT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#56595f'; c.fillRect(0, 0, w, h); const R = rng(7); for (let i = 0; i < 6000; i++) { const v = 70 + R() * 36 | 0; c.fillStyle = `rgb(${v},${v},${v + 5})`; c.fillRect(R() * w, R() * h, 1.6, 1.6); } }, true);
const roadM = L('#ffffff', { map: asphT });
plane(-2.4, 4.6, -900, 900, roadM, 0.03, 8);                 // services exit road (z)
plane(-60, -2.4, -100, 60, L('#e8e8e8', { map: asphT }), 0.025, 20);   // car park (a touch lighter)
const mk = L('#f2f2f2', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(4.25, 4.42, -900, 900, mk, 0.05, 4);                     // edge line right
for (let z = -900; z < 900; z += 6) plane(-2.32, -2.18, z, z + 3, mk, 0.05, 4);   // dashed edge to the car park
for (let x = -58; x < -8; x += 3.2) for (const [z0, z1] of [[-100, -60], [-40, 60]]) plane(x, x + 0.12, z0, z1, mk, 0.04, 4);   // bay lines
// lane arrows
{ const aT = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.beginPath(); c.moveTo(w / 2, 8); c.lineTo(w - 14, 90); c.lineTo(w / 2 + 18, 90); c.lineTo(w / 2 + 18, h - 8); c.lineTo(w / 2 - 18, h - 8); c.lineTo(w / 2 - 18, 90); c.lineTo(14, 90); c.closePath(); c.fill(); });
  for (const z of [22, -40]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 4.2), new THREE.MeshLambertMaterial({ map: aT, transparent: true, polygonOffset: true, polygonOffsetFactor: -4 })); a.rotation.x = -PI / 2; a.position.set(1.1, 0.055, z); a.userData.noAO = true; scene.add(a); } }
// verge grass strip with kerb
{ const k = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 1800), L('#d6d2c8')); k.position.set(4.72, 0.08, 0); k.receiveShadow = true; scene.add(k); }
// services building (far ahead, left of the road)
{ const g = new THREE.Group(); g.position.set(-24, 0, -64); scene.add(g);
  const b = new THREE.Mesh(new THREE.BoxGeometry(30, 6.5, 14), STD('#efe6d6', { roughness: 0.9 })); b.position.y = 3.25; g.add(b);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(26, 3.6), STD('#3d6b8f', { roughness: 0.15, metalness: 0.5 })); gl.position.set(0, 2.2, 7.02); g.add(gl);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(32, 0.6, 16), STD('#c0503a')); rf.position.y = 6.8; g.add(rf);
  const sT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('☕ SERVICES', w / 2, h / 2 + 8, w - 60); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(14, 3.5), STD('#fff', { map: sT })); s.position.set(0, 8.9, 6.5); g.add(s);
  for (const x of [-6.5, 6.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.4, 0.3), STD('#888')); p.position.set(x, 7.2, 6.4); g.add(p); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
// parked cars in the car park (out of the action)
for (const [x, z, c] of [[-12.6, 18, '#3d7dd8'], [-15.8, 26, '#f2f2f2'], [-12.6, 34, '#2e7d32'], [-19, -28, '#fbc02d'], [-25.4, -34, '#5e35b1'], [-12.6, -46, '#424242']]) { const car = makeCar(c); placeCar(car, { x, z, h: -PI / 2 }); }
// a few lamp posts on the far side of the car park
for (const z of [-80, -30, 20]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 8, 8), STD('#8a8f96')); p.position.set(-30, 4, z); p.castShadow = true; scene.add(p); }

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person(opts) {
  const g = new THREE.Group(); scene.add(g); const head = new THREE.Group(); head.position.y = 1.66; g.add(head);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.8, 14), STD(opts.body, opts.bodyMap ? { map: opts.bodyMap } : {})); b.position.y = 1.0; g.add(b);
  const legs = [-0.14, 0.14].map(x => { const p = new THREE.Group(); p.position.set(x, 0.62, 0); g.add(p); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.62, 8), STD(opts.legs || '#37474f')); l.position.y = -0.31; p.add(l); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.28), STD(opts.shoe || '#5d4037')); sh.position.set(0, -0.62, 0.05); p.add(sh); return p; });
  const hd = new THREE.Group(); hd.scale.setScalar(opts.hs || 1.35); head.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 14), skinM));
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), STD('#ffffff')); w.position.set(s * 0.095, 0.05, 0.215); w.scale.set(1, 1.15, 0.6); hd.add(w);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), eyeM); e.position.set(s * 0.095, 0.045, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), STD('#e8a080')); nz.position.set(0, -0.02, 0.27); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), STD('#6d1b1b')); mouth.position.set(0, -0.12, 0.225); mouth.scale.set(1.3, 0.35, 0.4); hd.add(mouth);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), skinM); ear.position.set(s * 0.255, 0, 0); ear.scale.set(0.5, 1, 0.8); hd.add(ear); }
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.42, 1.33, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 8), STD(opts.arm || opts.body)); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), skinM); h.position.y = -0.66; p.add(h); return p; });
  if (opts.hat) opts.hat(hd);
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; } });
  return { g, head, hd, arms, legs, mouth, body: b };
}
// grandpa: hawaiian shirt, straw hat, white moustache, round glasses
const hawT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#1e88e5'; c.fillRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 40; i++) { const x = R() * w, y = R() * h; c.fillStyle = ['#ffeb3b', '#ff7043', '#ffffff', '#66bb6a'][i % 4]; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + 7 * Math.cos(k * 1.256), y + 7 * Math.sin(k * 1.256), 5, 0, PI * 2); c.fill(); } } }, true);
const strawM = STD('#e9c46a', { roughness: 0.9 });
const GP = person({ body: '#ffffff', bodyMap: hawT, legs: '#e0d6c2', arm: '#1e88e5', hat: hd => {
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.035, 24), strawM); br.position.y = 0.17; hd.add(br);
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.22, 18), strawM); cr.position.y = 0.28; hd.add(cr);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.255, 0.07, 18), STD('#c62828')); bd.position.y = 0.21; hd.add(bd);
  const mu = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), STD('#fafafa')); mu.rotation.z = PI / 2; mu.position.set(0, -0.075, 0.25); hd.add(mu);
  for (const s of [-1, 1]) { const gl = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 16), STD('#222')); gl.position.set(s * 0.095, 0.05, 0.262); hd.add(gl); }
  const br2 = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.05, 4), STD('#222')); br2.rotation.z = PI / 2; br2.position.set(0, 0.05, 0.27); hd.add(br2); } });
// tongs for the barbecue (wrong)
const TONGS = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.6, 0.05), STD('#bdbdbd', { metalness: 0.8, roughness: 0.3 })); TONGS.position.set(0, -0.95, 0.05); GP.arms[1].add(TONGS);
// grandma on a sun lounger on the roof: big sun hat, sunglasses, pink swimsuit
const GM = person({ body: '#ec407a', legs: '#f0c39d', arm: '#f0c39d', shoe: '#f48fb1', hs: 1.3, hat: hd => {
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.03, 26), STD('#fff3c4')); br.position.y = 0.15; hd.add(br);
  const cr = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 10, 0, PI * 2, 0, PI / 2), STD('#fff3c4')); cr.position.y = 0.12; hd.add(cr);
  const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.06, 18), STD('#ab47bc')); bd.position.y = 0.17; hd.add(bd);
  for (const s of [-1, 1]) { const sg = new THREE.Mesh(new THREE.CircleGeometry(0.085, 16), STD('#111', { roughness: 0.1 })); sg.position.set(s * 0.1, 0.05, 0.268); hd.add(sg); }
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 10, 0, PI * 2, 0, PI / 2), STD('#eceff1')); hair.position.y = 0.02; hair.rotation.x = -0.5; hd.add(hair); } });

// ---------------- garden gnome ----------------
function gnome(s = 1, hatCol = '#e53935', bodyCol = '#1e63c8') {
  const g = new THREE.Group(); const k = new THREE.Group(); k.scale.setScalar(s); g.add(k);
  const add = (geo, mat, x, y, z, p = k) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  add(new THREE.CylinderGeometry(0.16, 0.24, 0.42, 12), STD(bodyCol), 0, 0.27, 0);
  add(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 12), STD('#5d4037'), 0, 0.03, 0);
  add(new THREE.BoxGeometry(0.33, 0.05, 0.05), STD('#4e342e'), 0, 0.3, 0.17);
  add(new THREE.SphereGeometry(0.15, 14, 10), skinM, 0, 0.6, 0);
  const bd = add(new THREE.ConeGeometry(0.15, 0.3, 12), STD('#fafafa'), 0, 0.44, 0.06); bd.rotation.x = PI;
  add(new THREE.SphereGeometry(0.055, 8, 6), STD('#ef8a80'), 0, 0.59, 0.15);
  for (const x of [-0.06, 0.06]) add(new THREE.SphereGeometry(0.025, 6, 5), eyeM, x, 0.65, 0.13);
  const hat = add(new THREE.ConeGeometry(0.17, 0.42, 12), STD(hatCol), 0, 0.88, -0.02); hat.rotation.x = -0.15;
  const arm = new THREE.Group(); arm.position.set(0.17, 0.4, 0); k.add(arm);
  add(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 6), STD(bodyCol), 0, -0.12, 0, arm); add(new THREE.SphereGeometry(0.05, 6, 5), skinM, 0, -0.25, 0, arm);
  const armL = new THREE.Group(); armL.position.set(-0.17, 0.4, 0); k.add(armL);
  add(new THREE.CylinderGeometry(0.045, 0.04, 0.24, 6), STD(bodyCol), 0, -0.12, 0, armL); add(new THREE.SphereGeometry(0.05, 6, 5), skinM, 0, -0.25, 0, armL);
  armL.rotation.z = -0.3; arm.rotation.z = 0.3;
  scene.add(g); return { g, k, arm };
}

// ---------------- the camper van ----------------
const CX = -4.6, CZ = -9;                     // parked position (centre), facing -z
const CAMP = new THREE.Group(); scene.add(CAMP);
const creamM = STD('#fbf3e2', { roughness: 0.55 });
const livT = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, w, h);
  const st = [['#8d4b2a', 150], ['#e8742c', 172], ['#f6b43c', 194]];
  for (const [col, y] of st) { c.fillStyle = col; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(w * 0.35, y, w * 0.45, y - 60, w * 0.7, y - 70); c.lineTo(w, y - 70); c.lineTo(w, y - 52); c.lineTo(w * 0.7, y - 52); c.bezierCurveTo(w * 0.47, y - 42, w * 0.37, y + 18, 0, y + 18); c.closePath(); c.fill(); }
  c.fillStyle = '#26323d'; for (const x of [90, 330, 610]) { c.beginPath(); c.roundRect(x, 34, 150, 64, 16); c.fill(); c.fillStyle = '#f48fb1'; c.fillRect(x + 6, 38, 28, 56); c.fillRect(x + 116, 38, 28, 56); c.fillStyle = '#26323d'; }
  c.fillStyle = '#8d4b2a'; c.font = 'italic 900 40px Inter'; c.textAlign = 'left'; c.fillText('Sunny Days', 800, 226); });
const livM = STD('#fff', { map: livT, roughness: 0.5 });
const rearT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fbf3e2'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8742c'; c.fillRect(0, 170, w, 16); c.fillStyle = '#f6b43c'; c.fillRect(0, 190, w, 12); c.fillStyle = '#26323d'; c.beginPath(); c.roundRect(60, 40, 136, 80, 14); c.fill(); c.fillStyle = '#b71c1c'; c.fillRect(14, 214, 40, 22); c.fillRect(w - 54, 214, 40, 22); });
const cadd = (geo, mat, x, y, z, p = CAMP) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
cadd(new THREE.BoxGeometry(3.4, 0.4, 10.6), STD('#4a4f57'), 0, 0.55, 0.2);
cadd(new THREE.BoxGeometry(3.6, 2.7, 9.5), [livM, livM, creamM, creamM, STD('#fff', { map: rearT }), creamM], 0, 2.05, 0.75);
cadd(new THREE.BoxGeometry(3.4, 1.9, 1.5), STD('#fbf3e2'), 0, 1.65, -4.75);
cadd(new THREE.BoxGeometry(3.6, 0.8, 1.6), creamM, 0, 3.0, -4.7);
cadd(new THREE.BoxGeometry(3.42, 0.35, 1.52), STD('#e8742c'), 0, 0.95, -4.75);
{ const ws = cadd(new THREE.PlaneGeometry(3.0, 1.0), STD('#2c3e50', { roughness: 0.05, metalness: 0.6 }), 0, 2.05, -5.51); ws.rotation.y = PI;
  const aw = cadd(new THREE.PlaneGeometry(2.4, 0.4), STD('#26323d', { roughness: 0.1 }), 0, 3.05, -5.51); aw.rotation.y = PI;
  for (const s of [-1, 1]) { const l = cadd(new THREE.CircleGeometry(0.2, 16), new THREE.MeshBasicMaterial({ color: '#fff7d6', toneMapped: false }), s * 1.25, 1.2, -5.52); l.rotation.y = PI; }
  const gr = cadd(new THREE.BoxGeometry(1.6, 0.3, 0.06), STD('#7a7f87', { metalness: 0.6 }), 0, 1.25, -5.52);
  for (const s of [-1, 1]) { const sw = cadd(new THREE.PlaneGeometry(1.2, 0.8), STD('#2c3e50', { roughness: 0.05, metalness: 0.6 }), s * 1.71, 2.05, -4.75); sw.rotation.y = s * PI / 2; }
  for (const s of [-1, 1]) cadd(new THREE.BoxGeometry(0.12, 0.3, 0.35), STD('#26282c'), s * 1.85, 2.1, -5.2); }
const CW = []; for (const [x, z] of [[-1.55, -3.9], [1.55, -3.9], [-1.55, 3.6], [1.55, 3.6]]) { const w = makeWheel(0.55, 0.4); w.position.set(x, 0.55, z); CAMP.add(w); CW.push(w); }
// door on the road side (+x)
{ const d = cadd(new THREE.PlaneGeometry(0.9, 2.0), STD('#e8742c'), 1.81, 1.75, 2.4); d.rotation.y = PI / 2; const kn = cadd(new THREE.SphereGeometry(0.05, 6, 5), STD('#ddd', { metalness: 0.8 }), 1.84, 1.7, 2.1); }
// roof terrace: two wooden decks (they flip out as ramps in the right way)
const plankT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b97a45'; c.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { c.fillStyle = y / 32 % 2 ? '#a86c3c' : '#c4874f'; c.fillRect(0, y, w, 29); c.fillStyle = '#6d4426'; c.fillRect(0, y + 29, w, 3); } }, true);
plankT.repeat.set(1, 4);
const deckM = STD('#fff', { map: plankT, roughness: 0.8 });
const DECK_X = 0.5, DECK_W = 2.6, ROOF_Y = 3.4, HINGE_R = 5.5, HINGE_F = -5.3;
const DR = new THREE.Group(); DR.position.set(DECK_X, ROOF_Y + 0.02, HINGE_R); CAMP.add(DR);
const DF = new THREE.Group(); DF.position.set(DECK_X, ROOF_Y + 0.02, HINGE_F); CAMP.add(DF);
const LR = HINGE_R, LF = -HINGE_F;     // deck lengths (meet in the middle at z = 0)
cadd(new THREE.BoxGeometry(DECK_W, 0.08, LR), deckM, 0, 0.04, -LR / 2, DR);
cadd(new THREE.BoxGeometry(DECK_W, 0.08, LF), deckM, 0, 0.04, LF / 2, DF);
for (const [G_, s, L_] of [[DR, -1, LR], [DF, 1, LF]]) for (const x of [-DECK_W / 2 + 0.06, DECK_W / 2 - 0.06]) cadd(new THREE.BoxGeometry(0.1, 0.12, L_), STD('#f6b43c'), x, 0.1, s * L_ / 2, G_);
const A_R = Math.asin((ROOF_Y + 0.06) / LR), A_F = Math.asin((ROOF_Y + 0.06) / LF);
// side strip on the roof: lounger + parasol (fixed)
const LOUNGER = new THREE.Group(); LOUNGER.position.set(-1.25, ROOF_Y, -1.6); CAMP.add(LOUNGER);
{ const fm = STD('#ffffff'), cm = STD('#26a69a');
  cadd(new THREE.BoxGeometry(0.66, 0.08, 1.4), cm, 0, 0.36, -0.55, LOUNGER);
  const bk = cadd(new THREE.BoxGeometry(0.66, 0.08, 0.9), cm, 0, 0.62, 0.48, LOUNGER); bk.rotation.x = -0.75;
  for (const [x, z] of [[-0.28, -1.15], [0.28, -1.15], [-0.28, 0.6], [0.28, 0.6]]) cadd(new THREE.CylinderGeometry(0.03, 0.03, 0.36, 5), fm, x, 0.18, z, LOUNGER); }
{ const P = new THREE.Group(); P.position.set(-1.35, ROOF_Y, 1.6); CAMP.add(P);
  cadd(new THREE.CylinderGeometry(0.04, 0.04, 2.3, 6), STD('#eee'), 0, 1.15, 0, P);
  const umT = canvasTex(256, 32, (c, w, h) => { for (let x = 0; x < w; x += 32) { c.fillStyle = (x / 32) % 2 ? '#ffffff' : '#ff7043'; c.fillRect(x, 0, 32, h); } });
  const um = cadd(new THREE.ConeGeometry(1.15, 0.5, 16, 1, true), STD('#fff', { map: umT, side: THREE.DoubleSide }), 0, 2.2, 0, P); }
// railings along the two long roof edges
const RAILS = new THREE.Group(); CAMP.add(RAILS);
for (const x of [-1.74, 1.74]) { cadd(new THREE.BoxGeometry(0.05, 0.05, 10.6), STD('#ffffff'), x, ROOF_Y + 0.75, 0.1, RAILS); for (let z = -5.2; z <= 5.4; z += 1.06) cadd(new THREE.CylinderGeometry(0.025, 0.025, 0.75, 5), STD('#ffffff'), x, ROOF_Y + 0.37, z, RAILS); }
GM.g.position.set(0, 0, 0); LOUNGER.add(GM.g); GM.g.position.set(0, 0.48, 0.0); GM.g.rotation.x = 1.1; GM.g.rotation.y = PI;   // reclined, facing -z
GM.legs.forEach(l => l.rotation.x = 1.15); GM.arms.forEach((a, s) => a.rotation.set(0, 0, (s ? -1 : 1) * 0.25));
// --- kitchen slide-out (road side, local z -3.5..0), slides in +x ---
const KIT = new THREE.Group(); CAMP.add(KIT);
const KW = 4.4, KZ0 = -3.5, KZ1 = 0.0, KY0 = 0.7, KY1 = 3.1;
{ const wallM = STD('#fff', { map: livT, roughness: 0.5 }), inM = STD('#fff8e8'), floorM = STD('#a1887f');
  const kz = (KZ0 + KZ1) / 2, kd = KZ1 - KZ0;
  cadd(new THREE.BoxGeometry(KW, 0.12, kd), floorM, -KW / 2, KY0, kz, KIT);
  cadd(new THREE.BoxGeometry(KW, 0.12, kd), creamM, -KW / 2, KY1, kz, KIT);
  cadd(new THREE.BoxGeometry(KW, KY1 - KY0, 0.1), [inM, inM, inM, inM, inM, wallM], -KW / 2, (KY0 + KY1) / 2, KZ0 + 0.05, KIT);
  cadd(new THREE.BoxGeometry(0.1, KY1 - KY0, kd), [wallM, inM, inM, inM, inM, inM], -0.05, (KY0 + KY1) / 2, kz, KIT);
  cadd(new THREE.BoxGeometry(KW, 0.55, kd + 0.02), STD('#4a4f57'), -KW / 2, 0.38, kz, KIT);
  // interior: counter, hob with pot, fridge, window, hanging pans
  cadd(new THREE.BoxGeometry(2.6, 0.9, 0.7), STD('#ffb74d'), -2.6, KY0 + 0.45, KZ0 + 0.45, KIT);
  cadd(new THREE.BoxGeometry(2.65, 0.06, 0.75), STD('#eceff1'), -2.6, KY0 + 0.92, KZ0 + 0.45, KIT);
  for (const x of [-3.2, -2.6]) cadd(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 16), STD('#222'), x, KY0 + 0.96, KZ0 + 0.45, KIT);
  cadd(new THREE.CylinderGeometry(0.2, 0.18, 0.28, 16), STD('#d32f2f', { metalness: 0.3 }), -3.2, KY0 + 1.1, KZ0 + 0.45, KIT);
  cadd(new THREE.BoxGeometry(0.8, 1.9, 0.7), STD('#80deea'), -0.75, KY0 + 0.95, KZ0 + 0.45, KIT);
  cadd(new THREE.BoxGeometry(0.06, 0.5, 0.05), STD('#eee'), -0.42, KY0 + 1.2, KZ0 + 0.82, KIT);
  const win_ = cadd(new THREE.PlaneGeometry(1.2, 0.7), STD('#9fd0ff', { roughness: 0.05, metalness: 0.3 }), -2.0, KY0 + 1.65, KZ0 + 0.11, KIT);
  for (const [x, c] of [[-3.4, '#ff7043'], [-3.05, '#fbc02d'], [-1.6, '#26a69a']]) { const pn = cadd(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 14), STD(c), x, KY0 + 1.75, KZ0 + 0.14, KIT); pn.rotation.x = PI / 2; }
  // little table with a flower
  cadd(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 16), STD('#fff'), -1.9, KY0 + 0.75, -1.0, KIT);
  cadd(new THREE.CylinderGeometry(0.05, 0.05, 0.75, 6), STD('#ccc'), -1.9, KY0 + 0.37, -1.0, KIT);
  cadd(new THREE.SphereGeometry(0.12, 10, 8), STD('#e91e63'), -1.9, KY0 + 0.98, -1.0, KIT); }
// balcony railing on the kitchen roof
const BAL = new THREE.Group(); KIT.add(BAL); BAL.position.set(0, KY1 + 0.06, 0);
{ const rm = STD('#ffffff');
  const rail = (x0, z0, x1, z1) => { const len = Math.hypot(x1 - x0, z1 - z0); const r = cadd(new THREE.BoxGeometry(0.06, 0.06, len), rm, (x0 + x1) / 2, 0.95, (z0 + z1) / 2, BAL); r.rotation.y = Math.atan2(x1 - x0, z1 - z0);
    const n = Math.max(2, Math.round(len / 0.35)); for (let i = 0; i <= n; i++) { const u = i / n; cadd(new THREE.CylinderGeometry(0.022, 0.022, 0.95, 5), rm, lerp(x0, x1, u), 0.47, lerp(z0, z1, u), BAL); } };
  rail(-0.1, KZ0 + 0.05, -0.1, KZ1 - 0.05); rail(-KW + 0.05, KZ1 - 0.05, -0.1, KZ1 - 0.05); rail(-KW + 0.05, KZ0 + 0.05, -0.1, KZ0 + 0.05);
  // flower boxes on the front rail
  for (const x of [-3.5, -1.2]) { cadd(new THREE.BoxGeometry(0.9, 0.22, 0.24), STD('#8d6e63'), x, 0.85, KZ1 + 0.1, BAL); for (let k = 0; k < 4; k++) cadd(new THREE.SphereGeometry(0.1, 8, 6), STD(['#e53935', '#fdd835', '#ec407a', '#ffffff'][k]), x - 0.3 + k * 0.2, 1.02, KZ1 + 0.1, BAL); } }
// big red button on the balcony
const BTN = new THREE.Group(); KIT.add(BTN); BTN.position.set(-0.75, KY1 + 0.06, -2.2);
cadd(new THREE.CylinderGeometry(0.16, 0.2, 0.95, 10), STD('#ffd600'), 0, 0.47, 0, BTN);
const BTN_CAP = cadd(new THREE.CylinderGeometry(0.15, 0.15, 0.12, 16), STD('#e53935', { emissive: '#ff1744', emissiveIntensity: 0.25 }), 0, 1.0, 0, BTN);
// --- awning cassette (road side of the body, local z 0.2..5.5) ---
const AWN = new THREE.Group(); CAMP.add(AWN);
const AZ0 = 0.4, AZ1 = 5.45, AY = 3.3;
cadd(new THREE.BoxGeometry(0.22, 0.2, AZ1 - AZ0), STD('#e0e0e0'), 1.9, AY, (AZ0 + AZ1) / 2);
const awnT = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < h; y += 32) { c.fillStyle = (y / 32) % 2 ? '#ffffff' : '#f57c00'; c.fillRect(0, y, w, 32); } });
const AWN_FAB = new THREE.Mesh(new THREE.PlaneGeometry(1, AZ1 - AZ0), new THREE.MeshStandardMaterial({ map: awnT, side: THREE.DoubleSide, roughness: 0.8 })); AWN_FAB.castShadow = true; AWN_FAB.receiveShadow = true; AWN.add(AWN_FAB);
const valT = canvasTex(512, 64, (c, w, h) => { c.fillStyle = '#f57c00'; c.fillRect(0, 0, w, 26); for (let x = 0; x < w; x += 32) { c.beginPath(); c.arc(x + 16, 26, 16, 0, PI); c.fill(); } });
const AWN_BAR = new THREE.Group(); AWN.add(AWN_BAR);
cadd(new THREE.BoxGeometry(0.12, 0.12, AZ1 - AZ0), STD('#e0e0e0'), 0, 0, 0, AWN_BAR);
{ const v = cadd(new THREE.PlaneGeometry(AZ1 - AZ0, 0.42), new THREE.MeshStandardMaterial({ map: valT, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide }), 0.07, -0.2, 0, AWN_BAR); v.rotation.y = PI / 2; v.userData.noAO = true; }
const LEGS = [AZ0 + 0.15 - (AZ0 + AZ1) / 2, AZ1 - 0.15 - (AZ0 + AZ1) / 2].map(z => { const p = new THREE.Group(); p.position.set(0, 0, z); AWN_BAR.add(p); cadd(new THREE.CylinderGeometry(0.035, 0.035, 2.9, 6), STD('#d0d0d0', { metalness: 0.6 }), 0, -1.45, 0, p); return p; });

// ---------------- garden (world space, unrolls toward +z) ----------------
const GX0 = -2.8, GX1 = 1.6, GZ0 = -9.0, GZ1 = -3.4, GX2 = 4.5, GZ2 = -3.0;
const turfT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5fb43c'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 5000; i++) { c.fillStyle = R() < 0.5 ? '#6cc546' : '#4f9e32'; c.fillRect(R() * w, R() * h, 2, 3); } }, true);
turfT.repeat.set(3, 3);
const turfM = L('#ffffff', { map: turfT, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 });
function turf(x0, x1, z0, z1) { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), turfM); m.rotation.x = -PI / 2; m.geometry.translate(0, -(z1 - z0) / 2, 0); m.position.set((x0 + x1) / 2, 0.07, z0); m.receiveShadow = true; scene.add(m);
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, x1 - x0, 16), turfM); roll.rotation.z = PI / 2; roll.castShadow = true; scene.add(roll); return { m, roll, x0, x1, z0, z1 }; }
const TURF1 = turf(GX0, GX1, GZ0, GZ1), TURF2 = turf(GX1, GX2, GZ0, GZ2);
function setTurf(T, u) { T.m.visible = u > 0.01; T.roll.visible = u > 0.01 && u < 0.99; const L_ = T.z1 - T.z0; T.m.scale.set(1, Math.max(0.001, u), 1);
  const r = lerp(0.42, 0.08, u); T.roll.scale.set(r, 1, r); T.roll.position.set((T.x0 + T.x1) / 2, r + 0.07, T.z0 + L_ * u); T.roll.rotation.x = -(L_ * u) / Math.max(0.1, r); }
// picket fences
const picketGeo = new THREE.BoxGeometry(0.1, 0.8, 0.04); picketGeo.translate(0, 0.4, 0);
const tipGeo = new THREE.ConeGeometry(0.075, 0.14, 4); tipGeo.rotateY(PI / 4); tipGeo.translate(0, 0.87, 0);
const fenceM = STD('#ffffff', { roughness: 0.6 });
function fence(x0, z0, x1, z1) { const g = new THREE.Group(); scene.add(g); const len = Math.hypot(x1 - x0, z1 - z0), n = Math.round(len / 0.22), ry = Math.atan2(x1 - x0, z1 - z0) + PI / 2;
  const pm = new THREE.InstancedMesh(picketGeo, fenceM, n + 1), tm = new THREE.InstancedMesh(tipGeo, fenceM, n + 1);
  for (let i = 0; i <= n; i++) { const u = i / n; _q.setFromEuler(_e.set(0, ry, 0)); _m.compose(_v.set(lerp(x0, x1, u), 0.06, lerp(z0, z1, u)), _q, _s.set(1, 1, 1)); pm.setMatrixAt(i, _m); tm.setMatrixAt(i, _m); }
  pm.castShadow = tm.castShadow = true; g.add(pm); g.add(tm);
  for (const y of [0.25, 0.6]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.08, len), fenceM); r.position.set((x0 + x1) / 2, y + 0.06, (z0 + z1) / 2); r.rotation.y = Math.atan2(x1 - x0, z1 - z0); r.castShadow = true; g.add(r); }
  return g; }
const F_OLD = [fence(GX1, GZ0 + 0.1, GX1, GZ1), fence(GX0, GZ1, GX1, GZ1)];      // hook garden: road side + back
const F_NEW = [fence(GX2, GZ0 + 0.1, GX2, GZ2), fence(GX1, GZ2, GX2, GZ2)];      // wrong: around your car
// garden props: gnomes, flower pots, deck chair, flamingo
const G1 = gnome(1.0, '#e53935', '#1e63c8'), G2 = gnome(0.9, '#43a047', '#c62828');
G1.g.position.set(1.15, 0.07, -3.95); G1.g.rotation.y = 0.3; G2.g.position.set(-2.2, 0.07, -4.0); G2.g.rotation.y = -0.2;
const WG = [gnome(1.3, '#fbc02d', '#1e63c8'), gnome(1.25, '#e53935', '#6a1b9a'), gnome(1.3, '#1e88e5', '#c62828'), gnome(1.2, '#e53935', '#2e7d32')];
const WG_POS = [[4.1, -3.55, 0.3], [2.1, -3.5, -0.3], [4.15, -8.6, 0.9], [1.95, -8.55, -0.6]];
WG.forEach((G_, i) => { G_.g.position.set(WG_POS[i][0], 0.07, WG_POS[i][1]); G_.g.rotation.y = WG_POS[i][2]; });
const POTS = new THREE.Group(); scene.add(POTS);
for (const [x, z, c] of [[-2.4, -8.4, '#e53935'], [-1.6, -8.5, '#fdd835'], [0.9, -8.5, '#ec407a'], [-0.4, -3.9, '#ffffff']]) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.32, 10), STD('#c1693c')); p.position.set(x, 0.23, z); p.castShadow = true; POTS.add(p);
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), STD(c)); f.position.set(x + Math.cos(k * 1.3) * 0.13, 0.48 + hash(k) * 0.12, z + Math.sin(k * 1.3) * 0.13); POTS.add(f); }
  const lf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), STD('#388e3c')); lf.scale.set(1, 0.5, 1); lf.position.set(x, 0.42, z); POTS.add(lf); }
// pink flamingo
{ const fl = new THREE.Group(); fl.position.set(-1.4, 0.07, -5.2); POTS.add(fl); const pm = STD('#f06292');
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), pm); b.scale.set(0.8, 0.7, 1.3); b.position.y = 0.95; fl.add(b);
  const n = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 1.0, -0.2), V3(0, 1.35, -0.32), V3(0, 1.5, -0.15), V3(0, 1.55, -0.3)]), 12, 0.04, 6), pm); fl.add(n);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), pm); h.position.set(0, 1.56, -0.32); fl.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.12, 6), STD('#222')); bk.rotation.x = -PI / 2 - 0.6; bk.position.set(0, 1.52, -0.42); fl.add(bk);
  for (const x of [-0.04, 0.04]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.8, 4), STD('#333')); l.position.set(x, 0.4, 0); fl.add(l); }
  fl.traverse(o => o.isMesh && (o.castShadow = true)); }
// deck chair (grandma's in wrong3 final)
// ---------------- washing line + clothes (wrong) ----------------
const clothT = (draw) => canvasTex(128, 128, (c, w, h) => { c.clearRect(0, 0, w, h); draw(c, w, h); });
const CLOTH_TEX = [
  clothT((c, w, h) => { c.fillStyle = '#42a5f5'; c.beginPath(); c.moveTo(20, 10); c.lineTo(48, 4); c.lineTo(80, 4); c.lineTo(108, 10); c.lineTo(126, 42); c.lineTo(104, 54); c.lineTo(100, 124); c.lineTo(28, 124); c.lineTo(24, 54); c.lineTo(2, 42); c.closePath(); c.fill(); c.fillStyle = '#ffeb3b'; for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(30 + (i % 3) * 32, 40 + Math.floor(i / 3) * 28, 7, 0, PI * 2); c.fill(); } }),
  clothT((c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(6, 4); c.lineTo(122, 4); c.lineTo(118, 70); c.lineTo(80, 100); c.lineTo(64, 70); c.lineTo(48, 100); c.lineTo(10, 70); c.closePath(); c.fill(); c.fillStyle = '#e53935'; for (let i = 0; i < 14; i++) { c.beginPath(); c.arc(16 + (i % 5) * 24, 16 + Math.floor(i / 5) * 22, 6, 0, PI * 2); c.fill(); } }),
  clothT((c, w, h) => { c.fillStyle = '#ff7043'; c.fillRect(44, 4, 40, 70); c.beginPath(); c.moveTo(44, 70); c.lineTo(84, 70); c.lineTo(110, 110); c.lineTo(64, 120); c.closePath(); c.fill(); c.fillStyle = '#fff'; for (let y = 14; y < 70; y += 18) c.fillRect(44, y, 40, 6); }),
  clothT((c, w, h) => { c.fillStyle = '#66bb6a'; c.fillRect(8, 4, 112, 118); c.fillStyle = '#ffffff'; for (let x = 8; x < 120; x += 22) c.fillRect(x, 4, 8, 118); }),
  clothT((c, w, h) => { c.fillStyle = '#ab47bc'; c.fillRect(44, 4, 40, 70); c.beginPath(); c.moveTo(44, 70); c.lineTo(84, 70); c.lineTo(110, 110); c.lineTo(64, 120); c.closePath(); c.fill(); }),
];
const LINE_M = STD('#fafafa');
const LINE1 = new THREE.Mesh(new THREE.BufferGeometry(), LINE_M), LINE2 = new THREE.Mesh(new THREE.BufferGeometry(), LINE_M); scene.add(LINE1); scene.add(LINE2);
const CLOTHES = [0, 1, 2, 3, 4, 0].map((k, i) => { const s = [0.95, 0.75, 0.55, 0.7, 0.55, 0.85][i]; const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s), new THREE.MeshStandardMaterial({ map: CLOTH_TEX[k], transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9 })); m.geometry.translate(0, -s / 2, 0); m.castShadow = true; m.userData.noAO = true; scene.add(m); return m; });
// barbecue (on your bonnet)
const BBQ = new THREE.Group();
{ const bm = STD('#1b1b1b', { roughness: 0.4, metalness: 0.3 });
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 10, 0, PI * 2, PI / 2, PI / 2), bm); bowl.position.y = 0.34; BBQ.add(bowl);
  for (let k = 0; k < 3; k++) { const a = k * 2.09; const l = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.36, 4), bm); l.position.set(Math.cos(a) * 0.22, 0.13, Math.sin(a) * 0.22); l.rotation.set(Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.3); BBQ.add(l); }
  const gr = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.015, 20), STD('#9e9e9e', { metalness: 0.8 })); gr.position.y = 0.34; BBQ.add(gr);
  for (let k = 0; k < 4; k++) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.32, 4, 8), STD('#a0522d', { roughness: 0.5 })); s.rotation.z = PI / 2; s.position.set(0, 0.38, -0.18 + k * 0.12); BBQ.add(s); }
  const glw = new THREE.Mesh(new THREE.CircleGeometry(0.3, 16), new THREE.MeshBasicMaterial({ color: '#ff6d00', toneMapped: false })); glw.rotation.x = -PI / 2; glw.position.y = 0.33; BBQ.add(glw);
  BBQ.traverse(o => o.isMesh && (o.castShadow = true)); }

// ---------------- hero ----------------
const hero = makeCar('#d81b3c');
const GLASS = hero.userData.bodyG.children[1], GLASS_DARK = GLASS.material, GLASS_CLEAR = new THREE.MeshStandardMaterial({ color: '#2a3a4a', roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.42, depthWrite: false });
const AER = new THREE.Group(); hero.userData.bodyG.add(AER); AER.position.set(0.48, 1.56, 0.95);
{ const a = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 1.0, 5), STD('#26282c')); a.position.y = 0.5; AER.add(a); }
const AER_TIP = V3(0.48, 2.56, 0.95);
hero.userData.bodyG.add(BBQ); BBQ.position.set(0, 0.92, -1.55);
// driver
const DRV = new THREE.Group(); hero.userData.bodyG.add(DRV); DRV.position.set(-0.4, 0, 0.25);
{ const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), skinM); hd.position.y = 1.22; DRV.add(hd);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.175, 14, 10, 0, PI * 2, 0, PI / 2), STD('#4e342e')); hr.position.y = 1.25; hr.rotation.x = 0.3; DRV.add(hr);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), eyeM); e.position.set(s * 0.06, 1.25, -0.155); DRV.add(e); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.5, 10), STD('#1976d2')); b.position.y = 0.85; DRV.add(b); }
const DARM = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 1, 8), STD('#42a5f5')); scene.add(DARM); DARM.castShadow = true;
const DHAND = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), skinM); scene.add(DHAND);
// roof gnome (right)
const RG = gnome(0.95, '#e53935', '#1e63c8');

// ---------------- puffs ----------------
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const POOL = Array.from({ length: 70 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- hero paths ----------------
const HX = 1.1, HZ0 = 12;
function buildPath(segs) { // segs: functions u->V3 sampled; returns sampler by arc length with car pose
  const P = []; for (const [f, n] of segs) for (let i = (P.length ? 1 : 0); i <= n; i++) P.push(f(i / n));
  const S_ = [0]; for (let i = 1; i < P.length; i++) S_.push(S_[i - 1] + P[i].distanceTo(P[i - 1]));
  const at = s => { s = clamp(s, 0, S_[S_.length - 1] + 400); if (s > S_[S_.length - 1]) { const a = P[P.length - 2], b = P[P.length - 1]; const d = b.clone().sub(a).normalize(); return b.clone().addScaledVector(d, s - S_[S_.length - 1]); }
    let lo = 0, hi = S_.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S_[m] < s) lo = m; else hi = m; } const u = (s - S_[lo]) / Math.max(1e-6, S_[hi] - S_[lo]); return P[lo].clone().lerp(P[hi], u); };
  const pose = s => { const f = at(s + 1.38), b = at(s - 1.38); const dx = f.x - b.x, dz = f.z - b.z, hd = Math.hypot(dx, dz);
    return { x: (f.x + b.x) / 2, y: (f.y + b.y) / 2, z: (f.z + b.z) / 2, h: Math.atan2(-dx, -dz), pitch: Math.atan2(f.y - b.y, hd) }; };
  return { at, pose, len: S_[S_.length - 1] };
}
const bez = (a, b, c, d) => u => { const v = 1 - u; return a.clone().multiplyScalar(v * v * v).add(b.clone().multiplyScalar(3 * v * v * u)).add(c.clone().multiplyScalar(3 * v * u * u)).add(d.clone().multiplyScalar(u * u * u)); };
const lin = (a, b) => u => a.clone().lerp(b, u);
// world x of the deck centre line
const RX = CX + DECK_X, RY = ROOF_Y + 0.06;
const RZ_H = CZ + HINGE_R, RZ_F = CZ + HINGE_F;           // hinge z (rear / front)
const RZ_FOOT = RZ_H + LR * Math.cos(A_R), FZ_FOOT = RZ_F - LF * Math.cos(A_F);
const PATH_R = buildPath([
  [bez(V3(HX, 0, HZ0), V3(HX, 0, HZ0 - 4.5), V3(RX, 0, RZ_FOOT + 6.5), V3(RX, 0, RZ_FOOT + 2.0)), 60],
  [lin(V3(RX, 0, RZ_FOOT + 2.0), V3(RX, 0, RZ_FOOT)), 6],
  [lin(V3(RX, 0, RZ_FOOT), V3(RX, RY, RZ_H)), 24],
  [lin(V3(RX, RY, RZ_H), V3(RX, RY, RZ_F)), 40],
  [lin(V3(RX, RY, RZ_F), V3(RX, 0, FZ_FOOT)), 24],
  [lin(V3(RX, 0, FZ_FOOT), V3(RX, 0, FZ_FOOT - 1.6)), 6],
  [bez(V3(RX, 0, FZ_FOOT - 1.6), V3(RX, 0, FZ_FOOT - 5.5), V3(HX, 0, FZ_FOOT - 5.0), V3(HX, 0, FZ_FOOT - 9.5)), 60],
  [lin(V3(HX, 0, FZ_FOOT - 9.5), V3(HX, 0, FZ_FOOT - 12)), 6],
]);
const HZW = -5.6, HXW = 3.15;
const PATH_W = buildPath([[bez(V3(HX, 0, HZ0), V3(HX, 0, HZ0 - 5), V3(HXW, 0, 3), V3(HXW, 0, -1)), 60], [lin(V3(HXW, 0, -1), V3(HXW, 0, HZW)), 20]]);
// arc-length sample helpers for keys
const sOfZ = (P_, z) => { let lo = 0, hi = P_.len + 50; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (P_.at(m).z > z) lo = m; else hi = m; } return (lo + hi) / 2; };
const S_FOOT = sOfZ(PATH_R, RZ_FOOT), S_HTOP = sOfZ(PATH_R, RZ_H), S_FTOP = sOfZ(PATH_R, RZ_F), S_FFOOT = sOfZ(PATH_R, FZ_FOOT);
const S_GM = sOfZ(PATH_R, CZ - 1.6), S_STOP = PATH_R.len - 1.0;
const sR = mono([[tUp - 0.45, 0], [tUp + 0.6, 4.0], [tOver - 0.15, S_FOOT + 0.3], [tOver + 0.5, S_HTOP + 0.6], [tGrandma + 0.1, S_GM], [tDown2 - 0.2, S_FTOP + 0.1], [tSide + 0.1, S_FFOOT + 0.6], [t5 + 0.6, S_STOP - 1.2], [t5 + 1.4, S_STOP]]);
const sR6 = t => S_STOP + (t > tOff6 - 0.25 ? 0.5 * 3.4 * Math.min(t - tOff6 + 0.25, 2.2) ** 2 / 2.2 * Math.min(1, (t - tOff6 + 0.25) / 2.2) + Math.max(0, t - tOff6 + 0.25 - 2.2) * 7.5 : 0);
const sW = mono([[REW, 0], [tSqueeze - 0.1, 0], [tHonk, 3.0], [tGo + 0.05, 5.5], [tBad + 0.3, PATH_W.len - 0.6], [tBad + 0.7, PATH_W.len]]);
const TOP_STOP = PATH_R.pose(S_STOP);
console.warn('path', PATH_R.len.toFixed(1), 'foot', RZ_FOOT.toFixed(2), FZ_FOOT.toFixed(2), 'stop', TOP_STOP.x.toFixed(2), TOP_STOP.z.toFixed(2));

// ---------------- camper motion ----------------
const camperZ = mono([[0, 48], [tThen - 0.6, 34], [tCamper + 0.2, -1], [tParks + 0.5, CZ]]);
const kitU = t => ease(clamp((t - tKitchen + 0.15) / 0.75));
const balU = t => clamp((t - tBalcony + 0.1) / 0.5);
const gardenU = t => ease(clamp((t - tGarden + 0.15) / 0.8));

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = V3(HX, 0, HZ0);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const BEHIND = [Ac([2.2, 3.6, 25], [-0.8, 2.0, -6], 42), Ac([2.2, 3.5, 24], [-0.8, 2.0, -6], 42)];
const camKeys = [
  // hook
  [0.0, Ac([3.0, 5.2, 30], [-2.0, 2.0, -20], 42)],
  [tThen - 0.1, Ac([3.2, 4.8, 27], [-2.0, 2.0, -20], 42)],
  ...cut(tThen - 0.05, Ac([4.4, 1.8, 19.5], [-3.6, 2.2, 6], 42)),
  [tCamper + 0.4, Ac([4.6, 1.9, 18.5], [-4.2, 2.0, -4], 42)],
  ...cut(tCamper + 0.45, Ac([3.4, 4.2, 24], [-3.2, 2.2, -8], 40)),
  [tKitchen - 0.35, Ac([3.4, 4.2, 22.5], [-3.0, 2.3, -8], 40)],
  ...cut(tKitchen - 0.3, Ac([4.4, 3.4, 4.5], [-0.6, 2.0, -10.8], 40)),
  [tBalcony - 0.15, Ac([4.2, 3.5, 4.0], [-0.6, 2.2, -10.8], 40)],
  ...cut(tBalcony - 0.1, Ac([3.0, 5.6, -1.5], [-1.0, 4.4, -11.0], 40)),
  [tGarden - 0.2, Ac([2.8, 5.6, -2.0], [-1.0, 4.4, -11.0], 40)],
  ...cut(tGarden - 0.15, Ac([5.0, 8.5, 5.5], [-0.6, 0.6, -6.2], 42)),
  [tRight - 0.15, Ac([5.0, 8.6, 5.0], [-0.6, 0.6, -6.2], 42)],
  ...cut(tRight - 0.1, Ac([5.5, 15.5, 22], [-0.6, 0.5, -6.0], 44)),
  [tWhat - 0.15, Ac([5.3, 15.0, 21], [-0.6, 0.5, -6.0], 44)],
  ...cut(tWhat - 0.1, BEHIND[0]),
  [S('hook2').end + 0.5, BEHIND[1]],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([2.0, 3.0, 22.0], [1.7, 1.0, 0], 40)),
  [tHonk - 0.1, Ac([2.1, 3.0, 21.5], [1.8, 1.0, 0], 40)],
  ...cut(tHonk - 0.05, HC([2.6, 2.6, 9.5], [-0.6, 1.0, -6], 42)),
  [tBad - 0.1, HC([2.4, 2.8, 9.8], [-0.6, 1.0, -6], 42)],
  ...cut(tBad - 0.05, Ac([10.0, 5.4, 6.5], [1.6, 2.0, -5.8], 42)),
  [tClick - 0.15, Ac([9.6, 5.6, 6.0], [1.6, 2.2, -5.8], 42)],
  ...cut(tClick - 0.1, Ac([8.6, 3.2, -1.0], [3.0, 1.6, -6.0], 40)),
  [tLittle - 0.25, Ac([8.4, 3.2, -1.2], [3.0, 1.6, -6.0], 40)],
  ...cut(tLittle - 0.2, Ac([9.5, 10.5, 7.5], [1.8, 0.5, -6.0], 42)),
  [tGardenW - 0.25, Ac([9.3, 10.5, 7.0], [1.8, 0.5, -6.0], 42)],
  ...cut(tGardenW - 0.2, Ac([3.3, 2.7, 3.0], [3.1, 0.5, -6.0], 42)),
  [t3 - 0.1, Ac([3.3, 2.7, 2.6], [3.1, 0.5, -6.0], 42)],
  ...cut(t3 - 0.05, Ac([11.5, 4.2, 2.5], [1.0, 1.3, -6.5], 42)),
  [tGrandpaW - 0.2, Ac([11.0, 4.3, 2.0], [1.0, 1.3, -6.5], 42)],
  ...cut(tGrandpaW - 0.15, Ac([13.5, 4.6, -6.0], [3.4, 1.7, -6.0], 42)),
  [tBbq - 0.2, Ac([13.1, 4.6, -6.0], [3.4, 1.7, -6.0], 42)],
  ...cut(tBbq - 0.15, Ac([8.0, 2.9, -12.4], [2.2, 1.3, -6.8], 40)),
  [tTwo - 0.1, Ac([7.8, 2.9, -12.1], [2.2, 1.3, -6.8], 40)],
  ...cut(tTwo - 0.05, Ac([12.5, 6.5, 6.0], [-0.4, 2.2, -7.0], 42)),
  [tRew0, Ac([12.0, 6.6, 5.0], [-0.4, 2.2, -7.0], 42)],
  // right
  ...cut(tRew1, BEHIND[0]),
  [tStop - 0.15, BEHIND[1]],
  ...cut(tStop - 0.1, Ac([-3.2, 1.9, 7.6], [0.3, 1.3, 12.2], 40)),
  [S('right2').end + 0.2, Ac([-3.0, 1.9, 8.0], [0.3, 1.3, 12.2], 40)],
  ...cut(tGrandpaR - 0.1, Ac([2.0, 3.4, 18.0], [-0.4, 4.4, -10.5], 15)),
  [tYou - 0.15, Ac([2.0, 3.4, 17.5], [-0.4, 4.45, -10.5], 15)],
  ...cut(tYou - 0.1, Ac([-3.4, 2.0, 6.6], [0.2, 1.3, 11.6], 40)),
  [tNods - 0.25, Ac([-3.2, 2.0, 7.0], [0.2, 1.3, 11.6], 40)],
  ...cut(tNods - 0.2, Ac([2.2, 4.4, 1.5], [-0.8, 4.3, -11.0], 28)),
  [S('right3').end + 0.3, Ac([2.0, 4.5, 1.0], [-0.8, 4.2, -11.0], 28)],
  ...cut(tClack0 - 0.15, Ac([1.5, 11.0, 13.0], [-4.4, 2.6, -9.0], 44)),
  [tUp - 0.3, Ac([1.2, 11.0, 12.0], [-4.4, 2.6, -9.0], 44)],
  ...cut(tUp - 0.25, HC([2.8, 3.0, 9.0], [-0.6, 1.2, -6], 42)),
  [tOver - 0.1, HC([2.6, 3.2, 8.6], [-0.4, 1.0, -6], 42)],
  ...cut(tOver - 0.05, Ac([-2.2, 7.4, -26.0], [-4.0, 3.9, -8.0], 40)),
  [tDown2 - 0.2, Ac([-2.0, 7.2, -25.0], [-4.0, 3.9, -10.0], 40)],
  ...cut(tDown2 - 0.15, Ac([4.6, 4.0, -26.0], [-3.4, 1.8, -17.0], 42)),
  [t5 - 0.1, Ac([4.6, 4.0, -27.0], [-1.0, 1.6, -24.0], 42)],
  ...cut(t5 - 0.05, Ac([3.2, 3.6, -42.0], [-0.2, 3.6, -16.0], 40)),
  [tLittle5 - 0.2, Ac([3.0, 3.5, -41.0], [0.0, 3.2, -18.0], 40)],
  ...cut(tLittle5 - 0.15, HC([2.6, 2.4, -6.8], [0, 1.7, 0], 40)),
  [t6 - 0.1, HC([2.5, 2.4, -6.5], [0, 1.7, 0], 40)],
  ...cut(t6 - 0.05, HC([-2.8, 2.6, -8.5], [0, 1.6, 0], 40)),
  [tGnome6 - 0.2, HC([-2.6, 2.6, -8.2], [0, 1.6, 0], 40)],
  ...cut(tGnome6 - 0.15, HC([0.6, 2.8, 5.4], [0, 2.0, -2], 40)),
  [tExam, HC([0.6, 2.9, 5.8], [0, 2.0, -2], 40)],
  [TOTAL, HC([0.7, 3.8, 9.5], [0, 2.0, -4], 40)],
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
const GP_BAL = () => KIT.localToWorld(V3(-2.0, KY1 + 0.06, -1.55));
function setArm(P, s, rx, rz) { P.arms[s].rotation.set(rx, 0, rz); }
function update(t) {
  const right = isRight(t), wrong = !right && t > REW + 0.001; poolI = 0;
  // ---- camper ----
  const cz = camperZ(t); let rock = 0;
  if (t > tUnfold - 0.3 && t < tRight) rock = 0.012 * Math.sin((t - tUnfold) * 22) * win(t, tUnfold - 0.3, tRight, 0.3);
  CAMP.position.set(CX, 0, cz); CAMP.rotation.set(0, 0, rock);
  CW.forEach(w => w.rotation.x = -(cz - CZ) / 0.55);
  KIT.position.x = 1.8 + KW * kitU(t) - 0.02;
  const bu = balU(t); BAL.scale.set(1, Math.max(0.001, back(bu)), 1); BTN.scale.set(1, Math.max(0.001, back(bu)), 1);
  // decks
  const dR = right ? ease(clamp((t - tClack0 + 0.05) / 0.75)) : 0, dF = right ? ease(clamp((t - tClack1 + 0.05) / 0.75)) : 0;
  DR.rotation.x = dR * (PI + A_R); DF.rotation.x = -dF * (PI + A_F);
  RAILS.scale.set(1, right ? Math.max(0.001, 1 - ramp(t, tClack0 - 0.2, tClack0 + 0.2)) : 1, 1);
  // awning (wrong)
  const au = wrong ? ease(clamp((t - tAwning + 0.1) / 1.2)) : 0;
  AWN.visible = au > 0.001;
  { const x1 = lerp(1.9, 9.3, au), y1 = lerp(AY, AY - 0.25, au); const len = x1 - 1.9;
    AWN_FAB.scale.set(Math.max(0.01, len), 1, 1); AWN_FAB.position.set((1.9 + x1) / 2, (AY + y1) / 2, (AZ0 + AZ1) / 2); AWN_FAB.rotation.set(-PI / 2, Math.atan2(AY - y1, len), 0);
    AWN_BAR.position.set(x1, y1, (AZ0 + AZ1) / 2);
    const lu = wrong ? back(clamp((t - tClick + 0.1) / 0.35)) : 0; LEGS.forEach(l => l.rotation.z = lerp(PI / 2, 0, lu)); LEGS.forEach(l => l.visible = au > 0.95); }
  scene.updateMatrixWorld();
  // ---- garden ----
  setTurf(TURF1, gardenU(t));
  const fo = back(clamp((t - tGarden - 0.35) / 0.4)); F_OLD.forEach(f => f.scale.set(1, Math.max(0.001, fo), 1));
  const growW = wrong ? ease(clamp((t - tLittle + 0.25) / 0.6)) : 0; setTurf(TURF2, growW);
  if (wrong && t > tLittle - 0.2) F_OLD[0].scale.y = Math.max(0.001, 1 - ramp(t, tLittle - 0.2, tLittle + 0.2));
  const fn = wrong ? back(clamp((t - tFence + 0.05) / 0.4)) : 0; F_NEW.forEach(f => { f.scale.set(1, Math.max(0.001, fn), 1); f.visible = fn > 0.002; });
  for (const G_ of [G1, G2]) G_.g.scale.setScalar(Math.max(0.001, back(clamp((t - tGarden - 0.5) / 0.4))));
  POTS.scale.setScalar(Math.max(0.001, back(clamp((t - tGarden - 0.45) / 0.4))));
  WG.forEach((G_, i) => { const s = wrong ? pop(t, tGnomes - 0.4 + i * 0.12) : 0; G_.g.visible = s > 0.002; G_.g.scale.setScalar(Math.max(0.001, s)); G_.g.position.y = 0.07 + (s > 0 && s < 1 ? 0.25 * Math.sin(PI * clamp((t - tGnomes + 0.4 - i * 0.12) / 0.4)) : 0); });
  // ---- hero ----
  let pose;
  if (t < REW + 0.001) pose = { x: HX, y: 0, z: HZ0, h: 0, pitch: 0 };
  else if (!right) pose = PATH_W.pose(sW(t));
  else { const s = t < t6 - 0.1 ? (t < tUp - 0.5 ? 0 : sR(t)) : sR6(t); pose = PATH_R.pose(s); }
  placeCar(hero, pose); hero.updateMatrixWorld();
  { const clear = right && t > tStop - 0.2 && t < S('right3').end + 0.2; GLASS.material = clear ? GLASS_CLEAR : GLASS_DARK; GLASS.userData.noAO = clear; DRV.visible = clear; }
  HP = hero.position.clone();
  BBQ.visible = wrong && t > tBbq - 0.05; if (BBQ.visible) BBQ.scale.setScalar(Math.max(0.001, back(clamp((t - tBbq + 0.05) / 0.35))));
  // driver arm (right: wave / point)
  { const sh = hero.localToWorld(V3(-0.62, 0.98, 0.25)); let hand = null;
    if (right && t > tWave - 0.25 && t < tYou - 0.05) { const w = Math.sin((t - tWave) * 11); hand = hero.localToWorld(V3(-1.32 - 0.05 * w, 1.62 + 0.05 * w, -0.05 + 0.2 * w)); }
    else if (right && t > tYou - 0.05 && t < tNods + 0.3) hand = hero.localToWorld(V3(-1.45, 1.5, -1.7));
    DARM.visible = DHAND.visible = !!hand;
    if (hand) { const d = hand.clone().sub(sh); DARM.position.copy(sh).addScaledVector(d, 0.5); DARM.scale.set(1, d.length(), 1); DARM.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); DHAND.position.copy(hand); } }
  // ---- grandpa ----
  { const P = GP; let pos, yaw = 0;
    const balP = GP_BAL();
    if (wrong && t > tGrandpaW - 0.15) { pos = V3(1.15, 0.07, -7.35); yaw = PI / 2; }
    else { const rise = ease(clamp((t - tBalcony + 0.05) / 0.45)); pos = balP.clone(); pos.y = lerp(balP.y - 2.1, balP.y, rise); P.g.visible = rise > 0.02 && kitU(t) > 0.9; }
    if (wrong && t > tGrandpaW - 0.15) P.g.visible = true;
    P.g.position.copy(pos); P.g.rotation.y = yaw;
    let aL = [0, 0.12], aR = [0, -0.12]; P.head.rotation.set(0, 0, 0); P.mouth.scale.set(1.3, 0.35, 0.4); TONGS.visible = false;
    const waveHook = t > tBalcony + 0.2 && t < tRight && t < REW;
    if (waveHook) { aR = [0, -(2.5 + 0.4 * Math.sin((t - tBalcony) * 10))]; P.mouth.scale.set(1.3, 0.9, 0.4); }
    if (wrong && t > tGrandpaW - 0.15 && t < tBbq - 0.1) { // hanging washing: both arms up
      aR = [0, -(2.6 + 0.15 * Math.sin(t * 6))]; aL = [0, 2.4 + 0.15 * Math.sin(t * 6 + 1)]; P.head.rotation.set(-0.25, 0, 0); }
    if (wrong && t >= tBbq - 0.1) { TONGS.visible = true; aR = [-1.0 - 0.3 * Math.max(0, Math.sin(t * 7)), -0.2]; aL = [0, 0.2]; P.mouth.scale.set(1.3, 0.8, 0.4); P.head.rotation.set(0.1, -0.5, 0); }
    if (right) {
      if (t > tWavesBack - 0.25 && t < tYou) { aR = [0, -(2.5 + 0.4 * Math.sin((t - tWavesBack) * 10))]; P.mouth.scale.set(1.3, 0.9, 0.4); }
      if (t > tNods - 0.1 && t < tNods + 0.7) P.head.rotation.set(0.35 * Math.abs(Math.sin((t - tNods + 0.1) * 9)), 0, 0);
      if (t > tPresses - 0.4 && t < tClack0 + 0.6) { const p = win(t, tPresses - 0.4, tClack0 + 0.6, 0.3); const pr = Math.max(0, Math.sin(PI * clamp((t - tButton + 0.25) / 0.5))); aL = [-0.9 * p - 0.25 * pr, 0.85 * p]; P.head.rotation.set(0.25 * p, 0.6 * p, 0); }
      if (t > tOver - 0.2 && t < t5) { aR = [0, -(2.5 + 0.4 * Math.sin((t - tOver) * 10))]; aL = [0, 2.5 + 0.4 * Math.sin((t - tOver) * 10 + 1)]; P.mouth.scale.set(1.3, 0.9, 0.4); }
      if (t >= t5 && t < tPresent + 0.45) { const u = clamp((t - t5) / (tPresent + 0.45 - t5)); aR = [-0.3 - 2.6 * sm01(u * 1.4) + 2.0 * sm01((u - 0.8) * 5), -0.3]; }
      if (t >= tPresent + 0.45 && t < tExam) { aR = [0, -(2.5 + 0.4 * Math.sin((t - tPresent) * 10))]; P.mouth.scale.set(1.3, 0.9, 0.4); }
    }
    setArm(P, 0, aL[0], aL[1]); setArm(P, 1, aR[0], aR[1]); }
  BTN_CAP.position.y = 1.0 - (right ? 0.06 * Math.max(0, Math.sin(PI * clamp((t - tButton + 0.25) / 0.5))) : 0);
  BTN_CAP.material.emissiveIntensity = right && t > tButton && t < tClack1 + 0.6 ? 1.2 * (Math.floor(t * 6) % 2) : 0.25;
  // ---- grandma waves when the car passes (right) ----
  { const w = right && t > tPast - 0.2 && t < tDown2 + 0.4; GM.arms[1].rotation.set(0, 0, w ? -(2.3 + 0.4 * Math.sin((t - tPast) * 10)) : -0.25); GM.mouth.scale.set(1.3, w ? 0.9 : 0.35, 0.4); GM.hd.rotation.set(0, w ? 0.3 : 0, 0); }
  // ---- washing line (wrong) ----
  { const vis = wrong && t > tHangs - 0.2; LINE1.visible = LINE2.visible = vis; CLOTHES.forEach(c => c.visible = false);
    if (vis) { const A = AWN_BAR.localToWorld(V3(0, -0.1, LEGS[0].position.z)), Bp = AWN_BAR.localToWorld(V3(0, -0.1, LEGS[1].position.z)), T = hero.localToWorld(AER_TIP.clone().add(V3(0, -0.06, 0)));
      const mk = (a, b) => { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; const p = a.clone().lerp(b, u); p.y -= 0.18 * Math.sin(PI * u); pts.push(p); } return pts; };
      const p1 = mk(A, T), p2 = mk(T, Bp);
      LINE1.geometry.dispose(); LINE1.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p1), 16, 0.018, 4);
      LINE2.geometry.dispose(); LINE2.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p2), 16, 0.018, 4);
      const spots = [[p1, 0.25], [p1, 0.5], [p1, 0.75], [p2, 0.28], [p2, 0.55], [p2, 0.8]];
      CLOTHES.forEach((c, i) => { const s = pop(t, tWashing - 0.1 + i * 0.22, 0.3); c.visible = s > 0.01; if (!c.visible) return; const [pp, u] = spots[i]; const k = Math.round(u * 16); c.position.copy(pp[k]);
        const dir = pp[Math.min(16, k + 1)].clone().sub(pp[Math.max(0, k - 1)]); c.rotation.set(0, Math.atan2(dir.x, dir.z) + PI / 2, 0.06 * Math.sin(t * 3 + i)); c.scale.setScalar(Math.max(0.01, s)); }); } }
  // ---- roof gnome (right) ----
  { const v = right && t > tPresent - 0.1; RG.g.visible = v; RG.arm.rotation.z = 0.3;
    if (v) { const roof = hero.localToWorld(V3(0, 1.62, 0.2)); const t0 = tPresent - 0.05, t1 = tGnome5 - 0.05;
      if (t < t1) { const u = clamp((t - t0) / (t1 - t0)); const A = GP.arms[1].localToWorld(V3(0, -0.7, 0)); const p = A.clone().lerp(roof, u); p.y += 9 * u * (1 - u) + (A.y - roof.y) * 0 ; RG.g.position.copy(p); RG.g.rotation.set(u * PI * 4, PI, 0); RG.g.scale.setScalar(1); }
      else { RG.g.position.copy(roof); RG.g.quaternion.copy(hero.quaternion); const sq = Math.max(0, 1 - (t - t1) / 0.35); RG.g.scale.set(1 + 0.2 * sq * Math.sin((t - t1) * 30), 1 - 0.25 * sq, 1 + 0.2 * sq);
        if (t > tGnome5 + 0.3) RG.arm.rotation.z = 2.4 + 0.45 * Math.sin((t - tGnome5) * 10); } } }
  // ---- puffs ----
  { const d = t - (tGnome5 - 0.05); if (right && d > 0 && d < 0.7) for (let k = 0; k < 10; k++) { const ph = clamp(d * 1.7); const dir = V3(hash(k + 3) - 0.5, hash(k + 5) * 0.5, hash(k + 7) - 0.5).normalize(); puff(hero.localToWorld(V3(0, 1.9, 0.2)).addScaledVector(dir, 0.4 + ph * 1.2), 0.4 + ph * 0.6, 0.8 * (1 - ph)); } }
  if (BBQ.visible) for (let k = 0; k < 7; k++) { const ph = (t * 0.6 + k / 7) % 1; const p = BBQ.localToWorld(V3(Math.sin(k * 2.1 + t) * 0.12, 0.45 + ph * 2.2, Math.cos(k * 1.7) * 0.1)); puff(p, 0.35 + ph * 0.9, 0.45 * (1 - ph) * ramp(t, tBbq, tBbq + 0.5), '#eeeeee'); }
  for (const tt_ of [tLittle, tGnomes]) { const d = t - tt_; if (wrong && d > 0 && d < 0.6) for (let k = 0; k < 6; k++) { const ph = clamp(d * 1.8); puff(V3(lerp(1.8, 4.3, hash(k + tt_ * 10)), 0.3 + ph * 0.6, lerp(-8.5, -3.3, hash(k * 3 + tt_))), 0.5 + ph * 0.6, 0.6 * (1 - ph)); } }
  { const d = t - tKitchen; if (d > -0.1 && d < 0.8 && t < REW) for (let k = 0; k < 8; k++) { const ph = clamp((d + 0.1) * 1.4); puff(V3(1.6 + ph * 0.8, 0.6 + hash(k) * 2.4, -9 - hash(k + 4) * 3.4), 0.6 + ph * 0.8, 0.5 * (1 - ph)); } }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // hazards: none; indicators blink while squeezing
  blink(hero, t, false, wrong && t > tSqueeze - 0.1 && t < tBad);
  scene.background.copy(BG);
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (wrong && Math.abs(t - tClick - 0.1) < 0.2) ? 0.04 : (right && (Math.abs(t - tClack0 - 0.6) < 0.2 || Math.abs(t - tClack1 - 0.6) < 0.2)) ? 0.05 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 2.0, 0))), gp: project(GP.head.localToWorld(V3(0, 0.75, 0))), gm: project(GM.head.localToWorld(V3(0, 0.6, 0))), drv: project(hero.localToWorld(V3(-1.2, 2.1, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 520, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('MOTORWAY SERVICES', '#1565c0', tMot - 0.1, tQuick - 0.15, 54); P_('QUICK COFFEE BREAK ☕', '#6d4c41', tQuick - 0.1, tThen - 0.1, 50); P_('A CAMPER VAN PARKS', '#e65100', tCamper - 0.15, S('hook1').end + 0.3, 50); }
  if (!right) {
    P_('CAMPER VAN: UNFOLDING', '#e65100', tUnfold - 0.15, tKitchen - 0.15, 50, iconWarn);
    P_('A KITCHEN', '#00897b', tKitchen - 0.1, tBalcony - 0.12, 60);
    P_('A BALCONY', '#8e24aa', tBalcony - 0.1, tGarden - 0.12, 60);
    P_('A GARDEN', '#2e7d32', tGarden - 0.1, tRight - 0.12, 60);
    P_('RIGHT ACROSS YOUR LANE', RED, tRight - 0.1, tWhat - 0.12, 50, iconWarn);
    bubble('HELLO, NEIGHBOUR!', screen.gp, tBalcony + 0.3, tGarden - 0.1, 46);
    P_('SQUEEZE PAST!', RED, tSqueeze - 0.1, tHonk - 0.1, 60);
    floatText('HONK!', W / 2 - 150, 760, t, tHonk - 0.05, tHonk + 0.8, 120, YEL, -0.1);
    floatText('HONK!', W / 2 + 160, 880, t, tHonk + 0.15, tHonk + 0.9, 100, YEL, 0.08);
    P_('GO!', RED, tGo - 0.1, tBad - 0.1, 70);
    P_('THE AWNING ROLLS OUT', RED, tAwning - 0.2, tClick - 0.15, 52);
    floatText('CLICK!', W / 2, 760, t, tClick - 0.05, tClick + 0.7, 120, YEL, -0.06);
    P_('A LITTLE FENCE', RED, tLittle - 0.15, tGardenW - 0.15, 58);
    P_('GARDEN GNOMES', RED, tGardenW - 0.1, t3 - 0.1, 58);
    P_('YOUR CAR IS PART OF THE GARDEN', RED, tPart - 0.3, tGrandpaW - 0.2, 40);
    P_('WASHING ON YOUR AERIAL', RED, tWashing - 0.2, tBbq - 0.2, 48);
    P_('BARBECUE ON YOUR BONNET', RED, tBbq - 0.15, tTwo - 0.15, 46);
    bubble('SAUSAGE?', screen.gp, tBonnet + 0.1, tTwo - 0.1, 50);
    P_('TWO WEEKS OF HOLIDAY', RED, tTwo - 0.1, tOnCar - 0.15, 50);
    P_('ON YOUR CAR', RED, tOnCar - 0.1, tRew0 - 0.05, 60);
  } else {
    P_('STOP', GREEN, tStop - 0.1, tEngine - 0.15, 60, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tWindow - 0.15, 58, iconCheck);
    P_('WINDOW DOWN', GREEN, tWindow - 0.1, tWave - 0.15, 58, iconCheck);
    P_('WAVE', GREEN, tWave - 0.1, S('right2').end + 0.4, 62, iconHeart);
    bubble('HELLO!', screen.gp, tWavesBack - 0.15, tYou - 0.15, 56);
    P_('POINT AT THE ROAD', GREEN, tPoint - 0.15, tNods - 0.25, 52, iconArrow);
    bubble('OH! OF COURSE!', screen.gp, tNods - 0.1, tPresses - 0.1, 50);
    P_('THE BIG RED BUTTON', '#c62828', tPresses - 0.1, S('right3').end + 0.3, 52);
    floatText('CLACK!', W / 2 - 160, 780, t, tClack0 - 0.05, tClack0 + 0.8, 110, YEL, -0.1);
    floatText('CLACK!', W / 2 + 150, 900, t, tClack1 - 0.05, tClack1 + 0.8, 110, YEL, 0.08);
    P_('THE TERRACE BECOMES A RAMP', GREEN, tTerrace - 0.15, tUp - 0.25, 44, iconCheck);
    P_('UP YOU GO', GREEN, tUp - 0.15, tOver - 0.1, 60);
    P_('OVER THE CAMPER', GREEN, tOver - 0.05, tPast - 0.1, 56);
    bubble('HELLO, DEAR!', screen.gm, tGrandma - 0.1, tDown2 - 0.2, 50);
    P_('AND DOWN THE OTHER SIDE', GREEN, tDown2 - 0.25, t5 - 0.1, 48);
    P_('A PRESENT', GREEN, tPresent - 0.15, tLittle5 - 0.15, 60, iconHeart);
    P_('A LITTLE GARDEN GNOME', GREEN, tLittle5 - 0.1, t6 - 0.1, 50);
    floatText('PLOP!', W / 2, 760, t, tGnome5 - 0.05, tGnome5 + 0.7, 110, YEL, -0.06);
    P_('GNOME ON YOUR ROOF', GREEN, tGnome6 - 0.2, tExam - 0.2, 54, iconHeart);
  }
}
window.dbg = { hero, CAMP };
start(update, hud);
