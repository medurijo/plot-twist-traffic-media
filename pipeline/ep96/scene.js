// Episode 91: roadworks, one lane, red light, you wait. Then a rumble behind you: a steamroller as big as a house,
// squashing everything in its way (cones, wheelbarrow, sign).
// wrong: run the red light, full throttle -> the fresh asphalt is hot and sticky like chewing gum, you're stuck, the roller
//        keeps rolling -> squish, flat as a pancake -> a gust of wind and off it goes, like a kite (worker holds the string)
// right: stay calm, hazards, check your mirror -> the driver wears giant headphones, eyes closed, singing -> tap your brakes:
//        flash flash flash -> he sees it, stops 1 cm from your bumper (oops, sorry!) -> pull over, let him pass -> he rolls
//        the road smooth as a mirror (real reflection) -> thank-you: your car gets his headphones and bobs to the music
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, makeLandscape, blink, hemi, sun, makeWheel,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass,
  _m, _q, _v, _s, _c, _e
} from '../common.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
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
const tRoad = WT('hook1', 'Roadworks'), tOne = WT('hook1', 'One'), tRed = WT('hook1', 'Red'), tWait = WT('hook1', 'wait');
const tThen = WT('hook2', 'Then'), tRumble = WT('hook2', 'rumble'), tSteam = WT('hook2', 'steamroller'), tBig = WT('hook2', 'big'), tSquash = WT('hook2', 'squashes'),
  tEvery = WT('hook2', 'everything'), tWhat = WT('hook2', 'What');
const tRun = WT('wrong1', 'run'), tFull = WT('wrong1', 'Full'), tThrottle = WT('wrong1', 'throttle');
const tBad = WT('wrong2', 'Bad'), tFresh = WT('wrong2', 'fresh'), tSticky = WT('wrong2', 'sticky'), tGum = WT('wrong2', 'gum'), tStuck = WT('wrong2', 'stuck'), tKeeps = WT('wrong2', 'keeps');
const tSquish = WT('wrong3', 'Squish'), tFlat = WT('wrong3', 'flat'), tPancake = WT('wrong3', 'pancake'), tGust = WT('wrong3', 'gust'), tOff = WT('wrong3', 'off'), tKite = WT('wrong3', 'kite'), tLike = WT('wrong3', 'Like');
const tStay = WT('right2', 'Stay'), tHaz = WT('right2', 'Hazard'), tCheck = WT('right2', 'check'), tMirror = WT('right2', 'mirror');
const tDriver = WT('right3', 'driver'), tPhones = WT('right3', 'headphones'), tEyes = WT('right3', 'Eyes'), tSinging = WT('right3', 'singing'), tCant = WT('right3', "can't");
const tTap = WT('right4', 'tap'), tFl1 = WT('right4', 'Flash', 0), tFl2 = WT('right4', 'Flash', 1), tFl3 = WT('right4', 'Flash', 2);
const tSees = WT('right5', 'sees'), tStops = WT('right5', 'stops'), tCm = WT('right5', 'centimetre'), tBumper = WT('right5', 'bumper'), tThenR = WT('right5', 'Then'), tPull = WT('right5', 'pull'), tLet = WT('right5', 'let'), tPass = WT('right5', 'pass');
const tRolls = WT('right6', 'rolls'), tSmooth = WT('right6', 'smooth'), tMir2 = WT('right6', 'mirror'), tThank = WT('right6', 'thank'), tGets = WT('right6', 'gets'), tPh2 = WT('right6', 'headphones');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const BEAT = 60 / 118;

// ---------------- world ----------------
const BG = new THREE.Color('#a6d3f2');
scene.background = BG.clone(); scene.fog.color.set('#dcebf5');
const before = scene.children.length;
makeLandscape({ seed: 9106, trees: 1500, near: [0, 0, 240, 260], avoid: (x, z) => Math.abs(x) < 16 || (Math.abs(x) < 30 && z > -60 && z < 40),
  fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 14 });
scene.children[before].visible = false;
const grassT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = 205 + Math.random() * 50 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, true);
const grassM = L('#8ccd52', { map: grassT });
plane(-1700, -6.5, -1700, 1700, grassM, 0, 18); plane(6.5, 1700, -1700, 1700, grassM, 0, 18);
const gravT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#b8ab90'; c.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { const v = 140 + Math.random() * 70 | 0; c.fillStyle = `rgb(${v},${v - 8},${v - 22})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, true);
const gravM = L('#fff', { map: gravT });
plane(-6.5, -4, -1700, 1700, gravM, 0.02, 6); plane(4, 6.5, -1700, 1700, gravM, 0.02, 6);
const roadM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#5a5d63'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = 74 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }, true) });
const F0 = -10, F1 = -200;                                 // fresh asphalt section z in [F1, F0]
plane(-4, 4, F0, 1700, roadM, 0.04, 8); plane(-4, 4, -1700, F1, roadM, 0.04, 8);
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
for (const x of [-3.75, 3.75]) { plane(x - 0.09, x + 0.09, F0, 1700, mk, 0.05, 4); plane(x - 0.09, x + 0.09, -1700, F1, mk, 0.05, 4); }
plane(-4, 4, -3.6, -3.1, mk, 0.05, 4);                     // stop line
// fresh asphalt: matte black, steaming; rolled part: real mirror (Reflector) + thin dark glaze
const freshT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1d1e21'; c.fillRect(0, 0, w, h); for (let i = 0; i < 6000; i++) { const v = 22 + Math.random() * 30 | 0; c.fillStyle = `rgb(${v},${v},${v + 2})`; c.fillRect(Math.random() * w, Math.random() * h, 2.2, 2.2); } }, true);
freshT.repeat.set(2, 1);
const FRESH = new THREE.Mesh(new THREE.PlaneGeometry(8, 1), STD('#ffffff', { map: freshT, roughness: 0.55, metalness: 0.1 }));
FRESH.rotation.x = -PI / 2; FRESH.receiveShadow = true; scene.add(FRESH);
const MIR = new Reflector(new THREE.PlaneGeometry(8, 1), { textureWidth: 540, textureHeight: 960, color: 0x8a8a8a, clipBias: 0.003 });
MIR.rotation.x = -PI / 2; MIR.userData.noAO = true; scene.add(MIR);
const GLAZE = new THREE.Mesh(new THREE.PlaneGeometry(8, 1), new THREE.MeshLambertMaterial({ color: '#2b2e35', transparent: true, opacity: 0.42, depthWrite: false }));
GLAZE.rotation.x = -PI / 2; GLAZE.receiveShadow = true; GLAZE.userData.noAO = true; scene.add(GLAZE);
{ const ob = MIR.onBeforeRender; const refBG = new THREE.Color('#9cc9ee');
  MIR.onBeforeRender = function (r, s, c) { const bg = s.background; s.background = refBG; GLAZE.visible = false; const st = STEAM.map(p => p.s.visible); STEAM.forEach(p => p.s.visible = false);
    ob.call(this, r, s, c); s.background = bg; GLAZE.visible = true; STEAM.forEach((p, i) => p.s.visible = st[i]); }; }
function setSplit(zs) { // rolled (mirror) from F0 down to zs, fresh from zs down to F1
  zs = clamp(zs, F1, F0); const lr = F0 - zs, lf = zs - F1;
  MIR.visible = GLAZE.visible = lr > 0.05; MIR.scale.set(1, Math.max(lr, 0.01), 1); MIR.position.set(0, 0.045, (F0 + zs) / 2);
  GLAZE.scale.copy(MIR.scale); GLAZE.position.set(0, 0.058, (F0 + zs) / 2);
  FRESH.visible = lf > 0.05; FRESH.scale.set(1, Math.max(lf, 0.01), 1); FRESH.position.set(0, 0.05, (zs + F1) / 2); freshT.repeat.set(2, Math.max(1, lf / 4));
}
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const STEAM = Array.from({ length: 12 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#f2f2f2', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, x: (hash(i) - 0.5) * 7, z: -12 - hash(i + 5) * 26, k: hash(i + 9) }; });

// portable traffic light (right side, facing the hero)
const TLG = new THREE.Group(); TLG.position.set(-5.3, 0, -6.5); scene.add(TLG);
const lampOff = c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
const LRED = lampOff('#3a0a0a'), LAMB = lampOff('#3a2a08'), LGRN = lampOff('#0a2a10');
const haloR = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ff3030', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }));
const haloG = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#30ff60', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending }));
{ const yel = STD('#f2b705'), dk = STD('#2b2e33');
  const tr = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 1.8), yel); tr.position.y = 0.6; tr.castShadow = true; TLG.add(tr);
  for (const x of [-0.62, 0.62]) { const w = makeWheel(0.3, 0.18); w.position.set(x, 0.3, 0); TLG.add(w); }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.0, 8), dk); pole.position.y = 2.3; pole.castShadow = true; TLG.add(pole);
  const hs = new THREE.Mesh(new THREE.BoxGeometry(0.7, 1.75, 0.45), dk); hs.position.set(0, 4.3, 0); hs.castShadow = true; TLG.add(hs);
  [[LRED, 4.85], [LAMB, 4.3], [LGRN, 3.75]].forEach(([m, y]) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), m); l.position.set(0, y, 0.235); TLG.add(l);
    const v = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 16, 1, true, 0, PI), dk); v.rotation.x = PI / 2; v.rotation.y = 0; v.position.set(0, y + 0.02, 0.33); TLG.add(v); });
  haloR.position.set(0, 4.85, 0.4); haloR.scale.setScalar(1.3); TLG.add(haloR); haloG.position.set(0, 3.75, 0.4); haloG.scale.setScalar(1.3); TLG.add(haloG);
}
// barrier boards at the start of the fresh asphalt (sides only, lane open)
{ const bT = canvasTex(256, 64, (c, w, h) => { for (let x = -64; x < w + 64; x += 64) { c.fillStyle = '#e53935'; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 32, 0); c.lineTo(x + 32 + h, h); c.lineTo(x + h, h); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(x + 32, 0); c.lineTo(x + 64, 0); c.lineTo(x + 64 + h, h); c.lineTo(x + 32 + h, h); c.fill(); } }, true);
  for (const x of [5.2]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.35, 3), L('#fff', { map: bT })); b.position.set(x, 0.9, -10); scene.add(b);
    for (const z of [-11.3, -8.7]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), L('#ddd')); p.position.set(x, 0.55, z); scene.add(p); } } }
// roadworks sign at the roadside
{ const sT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#fff'; c.strokeStyle = '#d32f2f'; c.lineWidth = 26; c.beginPath(); c.moveTo(128, 20); c.lineTo(240, 225); c.lineTo(16, 225); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#111'; c.beginPath(); c.arc(118, 90, 14, 0, PI * 2); c.fill(); c.fillRect(100, 108, 30, 60); c.fillRect(132, 150, 46, 10); c.beginPath(); c.moveTo(70, 205); c.lineTo(110, 160); c.lineTo(120, 170); c.lineTo(86, 205); c.fill(); c.fillRect(150, 185, 44, 20); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshLambertMaterial({ map: sT, transparent: true, alphaTest: 0.3, side: THREE.DoubleSide })); s.position.set(-5.4, 2.1, 6); scene.add(s);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.6, 6), L('#999')); p.position.set(-5.4, 0.8, 5.98); scene.add(p); }

// ---------------- squashable props (in the roller's path, behind the hero) ----------------
const PROPS = [];
function addProp(g, x, z, h, ry = 0) { g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); PROPS.push({ g, x, z, h }); }
const coneM = STD('#ff6d00', { roughness: 0.5 }), whiteM = STD('#ffffff'), blackM = STD('#222');
for (let z = 22; z <= 62; z += 8) for (const x of [-1.7, 1.7]) { const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.27, 0.78, 16), coneM); c.position.y = 0.43; g.add(c);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.14, 16), whiteM); band.position.y = 0.5; g.add(band);
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.6), blackM); base.position.y = 0.03; g.add(base); addProp(g, x, z + (x > 0 ? 3 : 0), 0.8); }
{ const g = new THREE.Group(); const gm = STD('#2e7d32', { roughness: 0.5 });   // wheelbarrow
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.38, 0.5, 4, 1), gm); tray.rotation.y = PI / 4; tray.scale.set(1, 1, 1.4); tray.position.set(0, 0.75, 0); g.add(tray);
  const sand = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8, 0, PI * 2, 0, PI / 2), STD('#d8b56a')); sand.scale.set(0.95, 0.35, 1.3); sand.position.y = 0.95; g.add(sand);
  const wh = makeWheel(0.25, 0.12); wh.position.set(0, 0.25, -0.85); g.add(wh);
  for (const x of [-0.3, 0.3]) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.6, 6), STD('#6d4c41')); h.rotation.x = PI / 2 - 0.25; h.position.set(x, 0.65, 0.3); g.add(h);
    const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), STD('#555')); lg.position.set(x, 0.28, 0.45); g.add(lg); }
  addProp(g, 0.4, 33, 1.15, 0.5); }
{ const g = new THREE.Group(); const aT = canvasTex(256, 384, (c, w, h) => { c.fillStyle = '#ffd000'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.fillText('ROAD', w / 2, 110); c.fillText('WORKS', w / 2, 180); c.fillStyle = '#d32f2f'; c.fillRect(30, 230, w - 60, 40); c.fillStyle = '#111'; c.font = '800 40px Inter'; c.fillText('SLOW', w / 2, 340); });
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.3, 0.05), [L('#ccc'), L('#ccc'), L('#ccc'), L('#ccc'), L('#fff', { map: aT }), L('#ccc')]); p.position.set(0, 0.68, s * 0.22); p.rotation.x = s * 0.18; if (s < 0) p.rotation.y = PI; g.add(p); }
  addProp(g, -0.9, 27, 1.35, 0.2); }
function flatten(P, zr) { const R = 2.0; let k = 1;
  if (Math.abs(P.x) > 2.3) k = 1; else if (zr < P.z) k = 0.06; else if (zr - P.z < R) k = clamp((R - Math.sqrt(R * R - (zr - P.z) ** 2)) / P.h, 0.06, 1);
  const sp = lerp(1.45, 1, (k - 0.06) / 0.94); P.g.scale.set(sp, k, sp); }

// ---------------- people ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 });
function person(shirt = '#ff6d00', hat = '#ffd000') {
  const g = new THREE.Group(); const sm = STD(shirt, { roughness: 0.6 });
  for (const x of [-0.14, 0.14]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.09, 0.85, 8), STD('#37474f')); l.position.set(x, 0.43, 0); g.add(l); }
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.75, 12), sm); b.position.y = 1.22; g.add(b);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.245, 0.08, 12), STD('#e0e0e0', { emissive: '#777' })); st.position.y = 1.1; g.add(st);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), skinM); hd.position.y = 1.8; g.add(hd);
  const ht = new THREE.Mesh(new THREE.SphereGeometry(0.23, 16, 8, 0, PI * 2, 0, PI / 2), STD(hat)); ht.position.y = 1.86; g.add(ht);
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.03, 16), STD(hat)); br.position.set(0, 1.86, 0.05); g.add(br);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), blackM); e.position.set(s * 0.07, 1.83, 0.18); g.add(e); }
  const arms = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.32, 1.5, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.07, 0.65, 8), sm); a.position.y = -0.32; p.add(a);
    const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), skinM); hnd.position.y = -0.66; p.add(hnd); p.userData.hand = hnd; return p; });
  g.userData.arms = arms; g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); return g;
}
const W1 = person('#ff6d00'); W1.position.set(6.2, 0, -15); W1.rotation.y = -0.6;
{ const sh = new THREE.Group(); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.5, 6), STD('#8d6e63')); st.position.y = 0.75; sh.add(st); const bl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 0.04), STD('#90a4ae', { metalness: 0.6 })); bl.position.y = 0.05; sh.add(bl);
  sh.position.set(0.35, 0.05, 0.25); sh.rotation.z = -0.15; W1.add(sh); W1.userData.arms[1].rotation.x = -0.35; }
const W2 = person('#ff6d00', '#ffffff'); W2.position.set(-5.4, 0, -18); W2.rotation.y = 0.3;

// ---------------- the steamroller ----------------
const ROL = new THREE.Group(); scene.add(ROL);            // origin = ground under the drum centre, faces -z
const RR = 2.0;
const yelM = STD('#f2b705', { roughness: 0.45, metalness: 0.15 }), darkM = STD('#33373d', { roughness: 0.5, metalness: 0.4 }), steelM = STD('#9aa1a8', { metalness: 0.75, roughness: 0.3 });
const DRUM = new THREE.Group(); DRUM.position.set(0, RR, 0); ROL.add(DRUM);
{ const d = new THREE.Mesh(new THREE.CylinderGeometry(RR, RR, 4.0, 48), steelM); d.rotation.z = PI / 2; d.castShadow = d.receiveShadow = true; DRUM.add(d);
  for (const x of [-1.98, 1.98]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(RR * 0.98, RR * 0.98, 0.06, 40), yelM); cap.rotation.z = PI / 2; cap.position.x = x; DRUM.add(cap);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 20), darkM); hub.rotation.z = PI / 2; hub.position.x = x * 1.02; DRUM.add(hub);
    for (let k = 0; k < 6; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.7, 0.18), darkM); sp.position.set(x * 1.015, 0, 0); sp.rotation.x = k * PI / 6; DRUM.add(sp); } }
  for (let k = 0; k < 10; k++) { const a = k * PI / 5; const ln = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.05, 0.12), darkM); ln.position.set(0, Math.cos(a) * (RR + 0.005), Math.sin(a) * (RR + 0.005)); ln.rotation.x = -a; DRUM.add(ln); } }
const ROLP = new THREE.Group(); ROL.add(ROLP);   // everything except the drum
{ const add = (geo, mat, x, y, z, p = ROLP) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.24, 2.6, 3.2), yelM, s * 2.15, 2.6, 0.5);
  add(new THREE.BoxGeometry(4.6, 0.5, 2.4), yelM, 0, 4.15, 0.9);
  add(new THREE.BoxGeometry(1.4, 1.2, 1.6), darkM, 0, 3.4, 2.4);
  add(new THREE.BoxGeometry(3.6, 2.7, 6.0), yelM, 0, 3.3, 5.3);
  add(new THREE.BoxGeometry(3.7, 0.25, 6.1), darkM, 0, 4.7, 5.3);
  // stripes on the front beam
  const stT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b705'; for (let x = -64; x < w + 64; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 32 + h, 0); c.lineTo(x + h, 0); c.fill(); } }, true); stT.repeat.set(3, 1);
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.42), L('#fff', { map: stT })); sp.position.set(0, 4.15, -0.31); sp.rotation.y = PI; ROLP.add(sp);
  const lab = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#f2b705'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 86px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ROLL-O-MAX', w / 2, h / 2 + 4, w - 20); });
  for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 1.05), L('#fff', { map: lab })); lp.position.set(s * 1.815, 3.4, 4.8); lp.rotation.y = s * PI / 2; ROLP.add(lp); }
  for (const s of [-1, 1]) { const w = makeWheel(1.9, 1.15); w.position.set(s * 2.0, 1.9, 7.3); ROLP.add(w); ROLP.userData['w' + s] = w; }
  // cab platform, seat, steering, posts, canopy, beacon
  add(new THREE.BoxGeometry(1.0, 0.8, 0.9), darkM, 0, 5.2, 7.0);
  add(new THREE.BoxGeometry(1.0, 1.0, 0.2), darkM, 0, 5.9, 7.45);
  const col = add(new THREE.CylinderGeometry(0.07, 0.07, 1.2, 8), darkM, 0, 5.4, 5.55); col.rotation.x = -0.5;
  const sw = add(new THREE.TorusGeometry(0.36, 0.05, 8, 24), darkM, 0, 5.95, 5.85); sw.rotation.x = -PI / 2 + 0.5;
  for (const x of [-1.6, 1.6]) for (const z of [4.3, 8.0]) add(new THREE.CylinderGeometry(0.08, 0.08, 2.9, 8), darkM, x, 6.25, z);
  add(new THREE.BoxGeometry(3.6, 0.22, 4.3), yelM, 0, 7.78, 6.15);
  const bc = add(new THREE.SphereGeometry(0.26, 14, 10, 0, PI * 2, 0, PI / 2), new THREE.MeshBasicMaterial({ color: '#ff9100', toneMapped: false }), 0, 7.89, 6.6); ROLP.userData.beacon = bc;
  add(new THREE.CylinderGeometry(0.17, 0.2, 2.4, 10), darkM, 1.3, 5.9, 3.1);
  for (const x of [-1.2, 1.2]) { const lm = add(new THREE.CylinderGeometry(0.2, 0.2, 0.2, 14), new THREE.MeshBasicMaterial({ color: '#fff6d8', toneMapped: false }), x, 4.55, -0.32); lm.rotation.x = PI / 2; }
}
// driver (faces -z): built facing +z then turned
const DRV = new THREE.Group(); DRV.position.set(0, 5.6, 6.95); DRV.rotation.y = PI; ROLP.add(DRV);
const DHEAD = new THREE.Group(); DHEAD.position.y = 0.95; DRV.add(DHEAD);
const EYES_C = [], EYES_O = [];
let MOUTH;
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 1.15, 14), STD('#e53935', { roughness: 0.6 })); body.position.y = 0.2; DRV.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 22, 16), skinM); DHEAD.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.44, 20, 10, 0, PI * 2, 0, PI * 0.42), STD('#5d4037')); hair.rotation.x = -0.35; DHEAD.add(hair);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), STD('#e8a882')); nose.position.set(0, -0.02, 0.43); DHEAD.add(nose);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.035, 0.04), STD('#3e2723')); c.position.set(s * 0.16, 0.09, 0.39); c.rotation.z = s * 0.12; DHEAD.add(c); EYES_C.push(c);
    const g = new THREE.Group(); g.position.set(s * 0.16, 0.1, 0.36); DHEAD.add(g); const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), STD('#fff')); g.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), STD('#111')); p.position.z = 0.085; g.add(p); EYES_O.push(g);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.04, 0.04), STD('#3e2723')); br.position.set(s * 0.16, 0.24, 0.38); DHEAD.add(br); }
  MOUTH = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 10), STD('#5d1a1a')); MOUTH.position.set(0, -0.2, 0.38); MOUTH.scale.set(1, 0.5, 0.4); DHEAD.add(MOUTH);
  for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.8, 8), STD('#e53935')); a.position.set(s * 0.42, 0.25, 0.42); a.rotation.x = PI / 2.4; DRV.add(a);
    const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), skinM); h.position.set(s * 0.36, 0.08, 0.78); DRV.add(h); }
}
DRV.traverse(o => o.isMesh && (o.castShadow = true));
// headphones (separate world group so they can fly to the car)
const PHN = new THREE.Group(); scene.add(PHN);
{ const red = STD('#e53935', { roughness: 0.35, metalness: 0.2 }), blk = STD('#222', { roughness: 0.5 });
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.055, 10, 32, PI), blk); PHN.add(band);
  for (const s of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 22), red); cup.rotation.z = PI / 2; cup.position.set(s * 0.5, -0.02, 0); PHN.add(cup);
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.06, 20), blk); pad.rotation.z = PI / 2; pad.position.set(s * 0.43, -0.02, 0); PHN.add(pad); }
  PHN.traverse(o => o.isMesh && (o.castShadow = true)); }
const PUFF = Array.from({ length: 7 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#6d6d6d', transparent: true, opacity: 0, depthWrite: false })); ROLP.add(s); return { s, k: i / 7 }; });

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hzL = mkSp('#ffae00', 0.85), hzR = mkSp('#ffae00', 0.85);
[[-0.82, 0.78, -2.2, 0], [0.82, 0.78, -2.2, 1], [-0.78, 0.86, 2.24, 0], [0.78, 0.86, 2.24, 1]].forEach(p => { const s = new THREE.Sprite(p[3] ? hzR.material : hzL.material); s.scale.setScalar(0.85); s.position.set(p[0], p[1], p[2]); hero.userData.bodyG.add(s); });
const brkM = new THREE.SpriteMaterial({ map: glowT, color: '#ff2020', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const x of [-0.55, 0, 0.55]) { const s = new THREE.Sprite(brkM); s.scale.setScalar(0.75); s.position.set(x, 0.88, 2.3); hero.userData.bodyG.add(s); }
// sticky asphalt strands
const STR = Array.from({ length: 6 }, () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 1, 6), STD('#151515', { roughness: 0.3 })); m.castShadow = true; scene.add(m); return m; });
function strand(m, a, b, r) { const d = b.clone().sub(a); const l = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.scale.set(r, l, r); }
// kite string + tail bows
const STRING = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1, 5), STD('#fafafa')); scene.add(STRING);
const BOWS = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Group(); const m = STD(['#e53935', '#ffd000', '#43a047', '#1e88e5', '#ff6d00', '#ab47bc'][i]);
  for (const s of [-1, 1]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.5, 4), m); c.rotation.z = s * PI / 2; c.position.x = s * 0.24; g.add(c); } scene.add(g); return g; });
const TAILROPE = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1, 5), STD('#fafafa')); scene.add(TAILROPE);

// ---------------- motion ----------------
const zHook = mono([[0, 26], [2.3, 0]]);
// roller drum z per branch
const zrPre = mono([[0, 320], [tThen - 0.4, 300], [tRumble, 150], [tSteam, 80], [tBig, 62], [tSquash, 40], [tWhat, 18], [REW_TARGET, 15]]);
const zrW = mono([[REW_TARGET, 15], [tRun, 13.5], [tBad, 10.5], [18.0, 4], [tStuck, -4], [tKeeps, -12.5], [tSquish, -20.8], [tSquish + 0.6, -26], [tFlat - 0.1, -34], [tPancake, -37], [tGust, -39], [tGust + 0.8, -40]]);
const zrR = mono([[tRew1, 15], [tTap, 8.6], [tSees, 6.4], [tStops + 0.25, 4.45], [tLet, 4.45], [S('right6').start, -2], [tMir2, -12], [tThank, -20], [tPh2, -30], [TOTAL, -100]]);
const zRoller = t => t < REW_TARGET + 0.001 ? zrPre(t) : isRight(t) ? zrR(t) : zrW(t);
// hero
const zW = mono([[tRun, 0], [tThrottle, -1.2], [tBad + 0.1, -10], [tFresh + 0.2, -18.5], [tSticky, -21.6], [tGum, -22.3]]);
const HZW = -22.3;
const sinkW = mono([[tBad, 0], [tGum, -0.3]]);
const pullU = mono([[tPull - 0.15, 0], [tLet + 0.2, 1]]);
const driveU = mono([[tPh2 + 0.45, 0], [tPh2 + 2.6, 0.32], [TOTAL, 1]]);
function heroPose(t) { const right = isRight(t);
  if (t < tRew0 + 0.5 && t < tRun) return { x: 0, z: zHook(t), h: 0 };
  if (!right) return { x: 0, z: zW(t), h: 0 };
  if (t < tPull - 0.15) return { x: 0, z: 0, h: 0 };
  if (t < tPh2 + 0.45) { const u = pullU(t); const p0 = V3(0, 0, 0), p1 = V3(0, 0, -3.2), p2 = V3(4.7, 0, -5.2);
    const a = (1 - u) ** 2, b = 2 * u * (1 - u), c = u * u; const x = a * p0.x + b * p1.x + c * p2.x, z = a * p0.z + b * p1.z + c * p2.z;
    const dx = 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x), dz = 2 * (1 - u) * (p1.z - p0.z) + 2 * u * (p2.z - p1.z);
    const h = u > 0.001 && u < 0.999 ? Math.atan2(-dx, -dz) * (1 - smooth01(u)) : 0; return { x, z, h }; }
  const u = driveU(t); // back into the lane behind the roller, then straight on
  if (u < 0.32) { const v = u / 0.32; const x = lerp(4.7, 0, smooth01(v)), z = lerp(-5.2, -19, v); return { x, z, h: Math.atan2(4.7 * 6 * v * (1 - v) / 0.32, 13.8 / 0.32) * 0.9 }; }
  return { x: 0, z: lerp(-19, -48, (u - 0.32) / 0.68), h: 0 };
}
function smooth01(u) { u = clamp(u); return u * u * (3 - 2 * u); }
// kite path (wrong)
const KP = [[tGust, 0, 0.05, HZW], [tGust + 0.55, 0, 2.6, -22.8], [tOff, -0.4, 6.0, -24.6], [tLike, -1.4, 10.6, -28.6], [tKite + 0.3, -2.1, 13.6, -31.8], [tRew0, -2.6, 15.0, -34.5]];
const kx = mono(KP.map(k => [k[0], k[1]])), ky = mono(KP.map(k => [k[0], k[2]])), kz = mono(KP.map(k => [k[0], k[3]]));

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = { x: 0, y: 0, z: 0 }, RP = { x: 0, y: 0, z: 15 }, KPOS = V3(0, 0, HZW);
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const RC = (off, look, fov = 40) => t => [V3(RP.x + off[0], off[1], RP.z + off[2]), V3(RP.x + look[0], look[1], RP.z + look[2]), fov];
const camKeys = [
  // hook
  [0.0, Ac([-4.5, 6.5, -30], [0.5, 1.2, 4], 40)],
  [tRed - 0.35, Ac([-4.2, 6.2, -28], [0.5, 1.2, 2], 40)],
  ...cut(tRed - 0.3, HC([-1.2, 3.0, 12], [-2.0, 1.8, -8], 46)),
  [tThen - 0.3, HC([-1.2, 2.8, 11], [-2.0, 1.8, -8], 46)],
  ...cut(tThen - 0.25, HC([-0.9, 3.1, -7.5], [0, 2.0, 40], 34)),
  [tSteam - 0.3, HC([-0.9, 3.1, -7.7], [0, 2.6, 60], 30)],
  ...cut(tSteam - 0.25, RC([4.6, 1.0, -12], [0, 4.0, 1], 46)),
  [tBig - 0.3, RC([4.2, 0.9, -11], [0, 4.4, 1.5], 48)],
  ...cut(tBig - 0.25, RC([2.6, 0.5, -7.5], [0, 5.2, 2.5], 56)),
  [tSquash - 0.3, RC([2.4, 0.5, -7.2], [0, 5.6, 2.5], 56)],
  ...cut(tSquash - 0.25, Ac([-9.5, 2.2, 21], [0.4, 0.9, 33], 40)),
  [tWhat - 0.3, Ac([-9.5, 2.4, 19], [0.2, 1.0, 26], 40)],
  ...cut(tWhat - 0.25, HC([-1.8, 1.6, -7.6], [0, 2.0, 6], 44)),
  [S('hook2').end + 0.5, HC([-1.8, 1.6, -7.3], [0, 2.0, 6], 44)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([0.8, 2.6, 8.5], [0, 1.3, -14], 40)),
  [tThrottle - 0.2, HC([0.8, 2.6, 8.5], [0, 1.3, -14], 40)],
  ...cut(tThrottle - 0.15, HC([-0.8, 2.4, 8.5], [0, 1.2, -14], 42)),
  [tBad - 0.1, HC([-0.8, 2.4, 8.5], [0, 1.2, -14], 42)],
  ...cut(tBad - 0.05, HC([5.0, 1.1, -3.4], [0.8, 0.35, -1.0], 40)),
  [tStuck - 0.25, HC([4.8, 1.0, -3.2], [0.8, 0.35, -1.0], 40)],
  ...cut(tStuck - 0.2, HC([-2.6, 2.2, -8.0], [0, 1.6, 5], 44)),
  [tKeeps - 0.3, HC([-2.6, 2.3, -8.3], [0, 1.8, 6], 44)],
  ...cut(tKeeps - 0.25, Ac([-3.5, 3.4, -42], [0, 2.4, -18], 40)),
  [tSquish - 0.2, Ac([-3.6, 3.6, -40], [0, 2.0, -21], 40)],
  ...cut(tSquish - 0.15, Ac([-6.5, 2.8, -32], [0, 1.4, -21.5], 44)),
  [WT('wrong3', 'Now') + 0.15, Ac([-6.6, 2.9, -32.2], [0, 1.3, -21.8], 44)],
  ...cut(WT('wrong3', 'Now') + 0.2, Ac([0.3, 0.8, -9], [0, 0.4, -24], 44)),
  [tFlat - 0.25, Ac([0.3, 0.8, -9.5], [0, 0.4, -24], 44)],
  ...cut(tFlat - 0.2, Ac([2.4, 8.0, -14], [0, 0, -22.3], 44)),
  [tGust - 0.2, Ac([2.2, 7.6, -14.5], [0, 0, -22.3], 44)],
  ...cut(tGust - 0.15, Ac([-8, 1.6, -8], [-1.5, 6.5, -28], 46)),
  [tLike - 0.3, Ac([-8, 1.6, -8], [-2.0, 8.5, -30], 46)],
  ...cut(tLike - 0.25, Ac([-6.5, 7.5, -17], [-2.3, 13.0, -33], 42)),
  [tRew0, Ac([-6.8, 7.8, -17.5], [-2.6, 14.0, -34], 42)],
  // right
  ...cut(tRew1, HC([0.3, 3.0, 10.5], [0, 1.2, -14], 40)),
  ...cut(tHaz - 0.2, HC([-2.0, 1.4, 6.2], [0, 0.95, 1.4], 46)),
  [tCheck - 0.2, HC([-2.0, 1.4, 6.0], [0, 0.95, 1.4], 46)],
  ...cut(tCheck - 0.15, HC([-1.3, 1.3, -0.6], [0, 6.0, 17], 26)),
  [S('right2').end + 0.3, HC([-1.3, 1.3, -0.6], [0, 6.3, 17], 24)],
  ...cut(tDriver - 0.1, RC([-1.3, 7.3, 2.6], [0, 6.45, 6.95], 40)),
  [tSinging - 0.2, RC([-1.1, 7.2, 3.0], [0, 6.45, 6.95], 40)],
  [S('right3').end + 0.2, RC([-0.6, 7.1, 3.4], [0, 6.45, 6.95], 40)],
  ...cut(tTap - 0.2, HC([-11, 2.6, -2], [0, 1.3, 2.2], 44)),
  [tSees - 0.25, HC([-10.6, 2.6, -1.8], [0, 1.4, 2.4], 44)],
  ...cut(tSees - 0.2, RC([0.8, 7.0, 3.6], [0, 6.45, 6.95], 40)),
  ...cut(tStops - 0.05, Ac([9, 0.9, 2.35], [0, 0.8, 2.35], 22)),
  [tCm + 0.55, Ac([9, 0.9, 2.35], [0, 0.8, 2.35], 22)],
  ...cut(tCm + 0.6, RC([0.9, 7.0, 3.4], [0, 6.45, 6.95], 40)),
  [tThenR - 0.3, RC([0.8, 7.0, 3.6], [0, 6.45, 6.95], 40)],
  ...cut(tThenR - 0.25, Ac([-5.5, 9.5, -24], [1.6, 1.0, -0.5], 44)),
  [S('right5').end + 0.3, Ac([-5.0, 9.0, -25], [1.0, 1.2, -4], 44)],
  ...cut(tRolls - 0.2, Ac([-2.6, 1.3, -34], [0, 2.6, -8], 44)),
  [tThank - 0.3, Ac([-2.8, 1.4, -36], [0, 2.8, -18], 44)],
  ...cut(tThank - 0.25, Ac([7.4, 3.6, 5.5], [1.5, 4.2, -16], 42)),
  [tPh2 - 0.25, Ac([6.0, 3.0, 2.5], [3.5, 2.0, -9], 42)],
  ...cut(tPh2 - 0.2, HC([-2.6, 2.1, -7.0], [0, 1.4, 0], 42)),
  [tPh2 + 0.5, HC([-2.6, 2.1, -7.0], [0, 1.4, 0], 42)],
  [tExam - 0.4, HC([-2.4, 2.0, -9.6], [0, 0.8, 0], 42)],
  [TOTAL, HC([-2.2, 2.1, -9.2], [0, 0.8, 0], 42)],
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
const PHcar = new THREE.Matrix4().makeTranslation(0, 1.02, 0.12).multiply(new THREE.Matrix4().makeScale(2.0, 2.0, 2.0));
function update(t) {
  const right = isRight(t);
  // ---- roller ----
  const zr = zRoller(t); ROL.position.set(0, 0, zr); RP = { x: 0, y: 0, z: zr };
  DRUM.rotation.x = zr / RR; ROLP.userData['w-1'].rotation.x = ROLP.userData['w1'].rotation.x = zr / 1.9;
  const moving = Math.abs(zRoller(t + 0.05) - zr) > 0.005;
  ROLP.position.y = moving ? 0.03 * Math.sin(t * 31) : 0;
  ROLP.userData.beacon.material.color.set(Math.floor(t * 3) % 2 ? '#ff9100' : '#ffd180');
  PUFF.forEach(p => { const ph = (t * 0.8 + p.k) % 1; p.s.position.set(1.3 + ph * 0.6, 7.2 + ph * 3.2, 3.1 + ph * 1.8); p.s.scale.setScalar(0.6 + ph * 1.8); p.s.material.opacity = 0.45 * Math.sin(PI * ph); });
  PROPS.forEach(P => flatten(P, zr));
  setSplit(right ? Math.min(F0, zr) : (t > REW_TARGET ? Math.min(F0, zr) : F0));
  // ---- driver ----
  const seen = right && t > tSees;
  const groove = !seen || t > tPh2 + 0.5;
  const bph = t / BEAT;
  DHEAD.rotation.set(groove && !seen ? 0.12 * Math.abs(Math.sin(PI * bph)) - 0.04 : (seen && t < tThenR ? -0.1 : 0), 0, groove && !seen ? 0.14 * Math.sin(PI * bph) : 0);
  DRV.position.y = 5.6 + (groove && !seen ? 0.04 * Math.abs(Math.sin(PI * bph)) : 0);
  const eyesOpen = seen; EYES_C.forEach(e => e.visible = !eyesOpen); EYES_O.forEach(e => { e.visible = eyesOpen; e.scale.setScalar(seen && t < tStops + 0.6 ? lerp(1.0, 1.35, win(t, tSees, tStops + 0.6, 0.15)) : 1); });
  const sing = !seen ? 0.45 + 0.55 * Math.abs(Math.sin(t * 7.3)) * Math.abs(Math.sin(t * 2.1 + 1)) : (t < tStops + 0.6 ? 1.0 : 0.35);
  MOUTH.scale.set(1, lerp(0.25, 1.1, sing), 0.4);
  // ---- hero ----
  const hp = heroPose(t);
  let hx = hp.x, hz = hp.z, hy = 0, hh = hp.h;
  const kiting = !right && t > tGust;
  const stuck = !right && t > tGum - 0.1 && t < tSquish;
  if (stuck) { hz += 0.22 * Math.sin((t - tGum) * 7) * ramp(t, tGum, tGum + 0.4); }
  if (!right && t > tBad) hy = sinkW(t);
  placeCar(hero, { x: hx, z: hz, h: hh, y: hy });
  hero.scale.set(1, 1, 1);
  if (!right && t >= tKeeps) { const s = smooth01((HZW + 2.3 - zr) / 2.2); hero.scale.set(lerp(1, 1.28, s), lerp(1, 0.075, s), lerp(1, 1.1, s)); if (s > 0.02) hero.position.y = lerp(hy, 0.03, s); }
  if (kiting) { const kp = V3(kx(t), ky(t), kz(t)); hero.position.copy(kp); const up = ramp(t, tGust, tOff + 0.3);
    hero.rotation.set(1.3 * up + 0.12 * Math.sin(t * 2.3) * up, 0.15 * Math.sin(t * 1.7) * up, 0.22 * Math.sin(t * 1.9 + 1) * up, 'YXZ'); hero.userData.prev = null; KPOS = kp; }
  if (right && t > tPh2 + 0.3) { const b = Math.abs(Math.sin(PI * bph)); hero.userData.bodyG.position.y += 0.05 * b; hero.userData.bodyG.rotation.z += 0.03 * Math.sin(PI * bph); }
  HP = { x: hero.position.x, y: 0, z: kiting ? HZW : hero.position.z };
  scene.updateMatrixWorld();
  // strands (stuck)
  const strOn = !right && t > tSticky - 0.2 && t < tSquish + 0.1;
  STR.forEach((m, i) => { m.visible = strOn; if (!strOn) return; const wx = i % 2 ? 0.84 : -0.84, wz = i < 2 ? -1.38 : i < 4 ? 1.38 : (i === 4 ? -0.3 : 0.9);
    const hub = hero.localToWorld(V3(wx * 1.02, 0.12, wz)); const anchor = V3(hx + wx * 1.1 + (i === 4 ? -0.4 : 0), 0.05, HZW + wz + (i % 3 - 1) * 0.35);
    strand(m, anchor, hub, 1.8 + 0.5 * Math.sin(t * 5 + i)); });
  // kite string + tail
  STRING.visible = TAILROPE.visible = kiting && t > tGust + 0.3; BOWS.forEach(b => b.visible = STRING.visible);
  if (STRING.visible) { const hand = W2.userData.arms[1].userData.hand.getWorldPosition(V3(0, 0, 0)); const att = hero.localToWorld(V3(0, -0.2, 0.6)); strand(STRING, hand, att, 1);
    const tail0 = hero.localToWorld(V3(0, 0.1, 2.3)); const pts = BOWS.map((b, i) => { const k = (i + 1) / BOWS.length; return V3(tail0.x + Math.sin(t * 3 + i * 0.9) * 0.5 * k, tail0.y - k * 4.2, tail0.z + k * 1.6); });
    BOWS.forEach((b, i) => { b.position.copy(pts[i]); b.lookAt(camera.position); b.rotateZ(Math.sin(t * 4 + i) * 0.3); }); strand(TAILROPE, tail0, pts[pts.length - 1], 1); }
  // worker 2 raises the arm with the string
  const wa = kiting ? ramp(t, tGust + 0.2, tOff) : 0; W2.userData.arms[1].rotation.x = -2.5 * wa; W2.rotation.y = lerp(0.3, -0.25, wa);
  W2.position.set(-5.4 + 1.2 * wa, 0, -18 - 1.0 * wa);
  // headphones: on the driver -> flight -> on the car
  const f0 = tThank - 0.1, f1 = tPh2 + 0.15;
  scene.updateMatrixWorld();
  if (!right || t < f0) { DHEAD.updateMatrixWorld(); const M = DHEAD.matrixWorld.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0.05, 0)); M.decompose(PHN.position, PHN.quaternion, PHN.scale); }
  else if (t < f1) { const u = clamp((t - f0) / (f1 - f0)); const A = new THREE.Vector3(); const Mh = DHEAD.matrixWorld.clone(); A.setFromMatrixPosition(Mh); A.y += 0.05;
    const B = hero.localToWorld(V3(0, 1.02, 0.12)); const p = A.clone().lerp(B, easeOut(u)); p.y += Math.sin(PI * u) * 2.8;
    PHN.position.copy(p); PHN.quaternion.setFromEuler(new THREE.Euler(u * PI * 4, u * PI * 2 + hh, 0)); PHN.scale.setScalar(lerp(1, 2, u)); }
  else { const M = hero.userData.bodyG.matrixWorld.clone().multiply(PHcar); M.decompose(PHN.position, PHN.quaternion, PHN.scale); }
  // ---- lights ----
  const hazOn = right && t > tHaz - 0.05 && t < tPh2 + 0.6; const on = Math.floor(t * 2.6) % 2 === 0;
  blink(hero, t, hazOn, hazOn); hzL.material.opacity = hzR.material.opacity = hazOn && on ? 0.85 : 0;
  const fl = [tTap + 0.15, tFl1, tFl2, tFl3].some(a => right && t > a - 0.03 && t < a + 0.28);
  brkM.opacity = fl ? 0.8 : 0; hero.userData.tl.emissiveIntensity = fl ? 4 : 0.35;
  const green = right && t > tPh2 - 0.6;
  LRED.color.set(green ? '#3a0a0a' : '#ff2a2a'); LGRN.color.set(green ? '#22ff55' : '#0a2a10'); haloR.material.opacity = green ? 0 : 0.35; haloG.material.opacity = green ? 0.35 : 0;
  // steam over fresh asphalt
  STEAM.forEach(p => { const ph = (t * 0.25 + p.k) % 1; const zs = right ? Math.min(F0, zr) : (t > REW_TARGET ? Math.min(F0, zr) : F0); p.s.visible = p.z < zs - 1;
    p.s.position.set(p.x, 0.3 + ph * 2.2, p.z); p.s.scale.setScalar(1.5 + ph * 2.5); const cd = cam(t).p.distanceTo(p.s.position); p.s.material.opacity = 0.16 * Math.sin(PI * ph) * clamp((cd - 12) / 10); });
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t > tSteam - 0.2 && t < tWhat && Math.abs(c.p.z - zr) < 20) ? 0.05 : (!right && t > tSquish - 0.1 && t < tSquish + 0.6) ? 0.08 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(V3(HP.x, 2.4, HP.z)), drv: project(DHEAD.localToWorld(V3(0, 0.5, 0))), gap: project(V3(0, 0.7, 2.35)), kite: project(KPOS.clone().add(V3(0, 2.5, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function notes(p, t, a, b) { if (!p || !p.ok || t < a || t > b) return; const f = win(t, a, b, 0.2);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.7 + i / 4) % 1; ctx.save(); ctx.globalAlpha = f * Math.sin(PI * ph); ctx.translate(p.x + 120 + Math.sin(ph * 6 + i) * 40 + (i % 2 ? -260 : 0), p.y - 40 - ph * 260); ctx.rotate(Math.sin(ph * 5) * 0.3);
    ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(i % 2 ? '♫' : '♪', 0, 0); ctx.fillStyle = YEL; ctx.fillText(i % 2 ? '♫' : '♪', 0, 0); ctx.restore(); } }
function mirrorFrame(t, a, b) { const f = win(t, a, b, 0.15); if (f <= 0) return;
  ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = 'rgba(20,22,26,0.92)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.roundRect(60, 330, W - 120, 1150, 150); ctx.fill('evenodd');
  ctx.lineWidth = 14; ctx.strokeStyle = '#3a3f46'; ctx.beginPath(); ctx.roundRect(60, 330, W - 120, 1150, 150); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.font = '800 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('OBJECTS IN MIRROR ARE CLOSER THAN THEY APPEAR', W / 2, 1530); ctx.restore(); }
function cmArrow(p, t, a, b) { const f = win(t, a, b, 0.2); if (f <= 0 || !p.ok) return; const k = back((t - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(p.x, p.y); ctx.scale(k, k); ctx.strokeStyle = YEL; ctx.fillStyle = YEL; ctx.lineWidth = 10; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10;
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -40); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-22, -60); ctx.lineTo(22, -60); ctx.lineTo(0, -25); ctx.fill();
  ctx.font = '900 84px Inter'; ctx.textAlign = 'center'; ctx.lineWidth = 16; ctx.strokeStyle = '#000'; ctx.strokeText('1 cm', 0, -200); ctx.fillText('1 cm', 0, -200); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('ROADWORKS', '#e65100', tRoad - 0.1, tRed - 0.3, 56); P_('RED LIGHT', RED, tRed - 0.25, S('hook1').end + 0.2, 56); }
  if (!right) {
    P_('RUMBLE...', '#37474f', tRumble - 0.1, tSteam - 0.25, 54);
    P_('STEAMROLLER', '#e65100', tSteam - 0.2, tBig - 0.25, 56, iconWarn);
    P_('AS BIG AS A HOUSE', '#e65100', tBig - 0.2, tSquash - 0.25, 52, iconWarn);
    P_('IT SQUASHES EVERYTHING', '#e65100', tSquash - 0.2, tWhat - 0.25, 46, iconWarn);
    floatText('CRUNCH!', W / 2 + 140, 720, t, tEvery - 0.2, tEvery + 0.9, 110, YEL, 0.1);
    P_('RUN THE RED LIGHT!', RED, tRun - 0.1, tBad - 0.15, 52);
    P_('HOT STICKY ASPHALT', RED, tFresh - 0.1, tStuck - 0.15, 52);
    P_('STUCK!', RED, tStuck - 0.1, tKeeps - 0.15, 64);
    P_('IT KEEPS ROLLING', RED, tKeeps - 0.1, tSquish - 0.1, 52);
    floatText('SQUISH!', W / 2, 760, t, tSquish - 0.05, tSquish + 1.0, 140, YEL, -0.08);
    P_('FLAT AS A PANCAKE', RED, tFlat - 0.15, tGust - 0.15, 52);
    P_('...LIKE A KITE', RED, tLike - 0.1, tKite - 0.05, 56);
    bubble('WHEEE!', screen.kite, tKite - 0.1, tRew0 - 0.1, 56);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tHaz - 0.15, 60, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tCheck - 0.2, 54, iconCheck);
    mirrorFrame(t, tCheck - 0.15, tDriver - 0.1);
    P_('CHECK YOUR MIRROR', GREEN, tCheck - 0.1, tDriver - 0.15, 50, iconCheck, 470);
    P_('GIANT HEADPHONES', '#e65100', tPhones - 0.15, tEyes - 0.15, 52, iconWarn);
    P_('EYES CLOSED', '#e65100', tEyes - 0.1, tSinging - 0.15, 56, iconWarn);
    P_('HE CAN\'T HEAR A THING', '#e65100', tCant - 0.15, S('right3').end + 0.2, 48, iconWarn);
    notes(screen.drv, t, tSinging - 0.15, S('right3').end + 0.2);
    P_('TAP YOUR BRAKES', GREEN, tTap - 0.1, tFl1 - 0.1, 54, iconCheck);
    floatText('FLASH!', W / 2 - 220, 800, t, tFl1 - 0.03, tFl1 + 0.6, 84, '#ff5252', -0.1);
    floatText('FLASH!', W / 2 + 200, 700, t, tFl2 - 0.03, tFl2 + 0.6, 84, '#ff5252', 0.1);
    floatText('FLASH!', W / 2, 900, t, tFl3 - 0.03, tFl3 + 0.7, 96, '#ff5252', -0.05);
    P_('HE SEES IT!', GREEN, tSees - 0.1, tStops - 0.1, 56, iconCheck);
    cmArrow(screen.gap, t, tCm - 0.2, tCm + 0.6);
    bubble('OOPS! SORRY!', screen.drv, tCm + 0.65, tThenR - 0.25, 52);
    P_('STOPPED: 1 CM!', GREEN, tStops - 0.05, tCm + 0.6, 54, iconCheck);
    P_('PULL OVER, LET HIM PASS', GREEN, tPull - 0.1, S('right5').end + 0.3, 44, iconCheck);
    P_('SMOOTH AS A MIRROR', GREEN, tSmooth - 0.15, tThank - 0.3, 52, iconCheck);
    P_('A THANK-YOU GIFT', GREEN, tThank - 0.1, tPh2 + 0.6, 52, iconHeart);
    notes(screen.hero, t, tPh2 + 0.3, tExam - 0.1);
  }
}
window.dbg = { hero, heroPose, zRoller, ROL };
start(update, hud);
