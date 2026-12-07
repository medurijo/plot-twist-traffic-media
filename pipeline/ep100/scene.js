// Episode 95: Sunday afternoon, crossing the old river bridge, the light turns red right in the middle. A bell rings, the
// barriers close and the whole swing bridge starts to turn – with you on it.
// wrong: get off this thing, full throttle -> the bridge has already turned, the road ends, only water -> the bridge stops
//        with a jolt: whoosh, off the end, plop into a barge full of sand -> next stop: Rotterdam
// right: red is red, handbrake, engine off, window down -> the bridge keeper leans out of his little hut on the gantry:
//        fancy a cup of tea? (lowered on a string) -> tea while the bridge turns, a tall ship glides past right next to you
//        -> sailors wave, you flash your lights, the captain throws you a little flag -> the bridge turns back, click, green,
//        off you go, flag flying on the roof
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, topExtrude, makeCar, placeCar, applyCam, blink, hemi, sun,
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

// ---------------- timing ----------------
const tSunday = WT('hook1', 'Sunday'), tCrossing = WT('hook1', 'crossing'), tThen = WT('hook1', 'Then'), tRed = WT('hook1', 'red'), tRight = WT('hook1', 'Right'), tMiddle = WT('hook1', 'middle');
const tBell = WT('hook2', 'bell'), tBarriers = WT('hook2', 'barriers'), tAndH = WT('hook2', 'And'), tTurn = WT('hook2', 'turn'), tWith = WT('hook2', 'With'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tAlready = WT('wrong2', 'already'), tRoad = WT('wrong2', 'road'), tEnds = WT('wrong2', 'ends'), tThere = WT('wrong2', "There's"), tWater = WT('wrong2', 'water');
const tWhoosh = WT('wrong3', 'Whoosh'), tPlop = WT('wrong3', 'Plop'), tBarge = WT('wrong3', 'barge'), tSand = WT('wrong3', 'sand'), tNext = WT('wrong3', 'Next'), tRott = WT('wrong3', 'Rotterdam');
const tRedR = WT('right2', 'Red'), tHand = WT('right2', 'Handbrake'), tEngine = WT('right2', 'Engine'), tWindow = WT('right2', 'Window');
const t3 = S('right3').start, tKeeper = WT('right3', 'keeper'), tLeans = WT('right3', 'leans'), tHut = WT('right3', 'hut'), tFancy = WT('right3', 'Fancy'), tTea = WT('right3', 'tea');
const t4 = S('right4').start, tTea4 = WT('right4', 'tea'), tTurns4 = WT('right4', 'turns'), tAnd4 = WT('right4', 'And'), tShip = WT('right4', 'ship'), tGlides = WT('right4', 'glides'), tNextTo = WT('right4', 'next');
const t5 = S('right5').start, tSailors = WT('right5', 'sailors'), tWave = WT('right5', 'wave'), tFlash = WT('right5', 'flash'), tLights = WT('right5', 'lights'), tCaptain = WT('right5', 'captain'), tThrows = WT('right5', 'throws'), tFlag5 = WT('right5', 'flag');
const t6 = S('right6').start, tTurns6 = WT('right6', 'turns'), tClick = WT('right6', 'Click'), tGreen = WT('right6', 'Green'), tAnd6 = WT('right6', 'And'), tOff = WT('right6', 'off'), tFlag6 = WT('right6', 'flag'), tTea6 = WT('right6', 'tea'), tHolder = WT('right6', 'holder');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- layout ----------------
const HALF = 26, WATER = -5, DL = 24, LANE = 1.9;
scene.fog.near = 260; scene.fog.far = 900;
hemi.groundColor.set('#6f8a8f');
plane(-700, 700, HALF, 700, L('#9aa18f'), 0, 30); plane(-700, 700, -700, -HALF, L('#9aa18f'), 0, 30);
plane(-3.8, 3.8, HALF, 700, asphaltMat, 0.04, 7); plane(-3.8, 3.8, -700, -HALF, asphaltMat, 0.04, 7);
plane(-700, 700, HALF + 0.5, HALF + 5, L('#c9c1b2'), 0.03, 10); plane(-700, 700, -HALF - 5, -HALF - 0.5, L('#c9c1b2'), 0.03, 10);
{ const g = new THREE.PlaneGeometry(0.15, 3); g.rotateX(-PI / 2); const dl = []; for (let z = -698; z < 698; z += 7) if (Math.abs(z) > HALF + 1) dl.push([0, 0.06, z]); instanced(g, markMat, dl, false); }
const waterM = new THREE.MeshStandardMaterial({ color: '#2f7aa6', roughness: 0.12, metalness: 0.15, envMapIntensity: 1.2 });
const waterT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 300; i++) { c.fillStyle = `rgba(160,200,230,${0.25 + R() * 0.4})`; c.fillRect(R() * w, R() * h, 10 + R() * 30, 2); } }, true);
waterM.map = waterT; waterT.repeat.set(60, 4);
{ const g = new THREE.PlaneGeometry(1400, 2 * HALF); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, waterM); m.position.y = WATER; m.receiveShadow = true; scene.add(m); }
{ const stoneT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#9b8f7e'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7d7262'; c.lineWidth = 3; for (let y = 0; y < h; y += 21) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 21 % 2) * 20; x < w; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 21); c.stroke(); } } }, true);
  stoneT.repeat.set(250, 1); const sm = L('#ffffff', { map: stoneT });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1400, 6, 1), sm); m.position.set(0, -3, s * (HALF + 0.5)); m.receiveShadow = true; scene.add(m); }
  // central pier (turntable island)
  const pier = new THREE.Mesh(new THREE.CylinderGeometry(6.0, 6.4, 6, 32), sm); pier.position.y = -4.2; pier.receiveShadow = true; scene.add(pier);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.6, 32), STD('#4a4f55', { metalness: 0.5 })); ring.position.y = -1.3; scene.add(ring); }
// town houses along both quays
{ const R = rng(595); const facade = (seed, col) => canvasTex(128, 256, (c, w, h) => { const r = rng(seed); c.fillStyle = col; c.fillRect(0, 0, w, h); for (let y = 24; y < h - 50; y += 52) for (let x = 14; x < w - 20; x += 38) { c.fillStyle = '#f7f3ea'; c.fillRect(x - 3, y - 3, 26, 36); c.fillStyle = r() < 0.3 ? '#ffe2a0' : '#3a4a5c'; c.fillRect(x, y, 20, 30); } c.fillStyle = '#5b3a22'; c.fillRect(w / 2 - 14, h - 46, 28, 46); });
  const cols = ['#e8b4a0', '#f2d48a', '#a9c8e0', '#e7e0d0', '#c9a6d6', '#b8d8a8', '#f0a878', '#d8c0a0', '#e2a6a6'];
  const roofM = [L('#8a3b2a'), L('#5d4a44'), L('#a24b2e')];
  for (const side of [-1, 1]) for (let x = -170; x < 170;) { const w = 6 + R() * 3, h = 8 + R() * 7, d = 9; if (Math.abs(x + w / 2) < 10) { x += 21; continue; }
    const z = side * (HALF + 5.5 + d / 2); const g = new THREE.Group(); g.position.set(x + w / 2, 0, z); scene.add(g);
    const col = cols[Math.floor(R() * cols.length)]; const ft = facade(Math.floor(R() * 1e6), col);
    const mats = [L(col), L(col), L(col), L(col), L(col), L(col)]; mats[side > 0 ? 5 : 4] = L('#ffffff', { map: ft });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats); b.position.y = h / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const shp = new THREE.Shape(); shp.moveTo(-w / 2 - 0.2, 0); shp.lineTo(0, w * 0.55); shp.lineTo(w / 2 + 0.2, 0); shp.lineTo(-w / 2 - 0.2, 0);
    const rg = new THREE.ExtrudeGeometry(shp, { depth: d + 0.4, bevelEnabled: false }); rg.translate(0, 0, -(d + 0.4) / 2); const rf = new THREE.Mesh(rg, roofM[Math.floor(R() * 3)]); rf.position.y = h; rf.castShadow = true; g.add(rf);
    x += w + 0.15; }
  const ch = new THREE.Group(); ch.position.set(-30, 0, -56); scene.add(ch);
  const tw = new THREE.Mesh(new THREE.BoxGeometry(6, 26, 6), L('#d9cdb8')); tw.position.y = 13; tw.castShadow = true; ch.add(tw);
  const sp = new THREE.Mesh(new THREE.ConeGeometry(4.6, 12, 4), L('#3f6b5a')); sp.position.y = 32; sp.rotation.y = PI / 4; sp.castShadow = true; ch.add(sp);
  const nave = new THREE.Mesh(new THREE.BoxGeometry(10, 12, 18), L('#e4d8c2')); nave.position.set(0, 6, -11); nave.castShadow = true; ch.add(nave);
  const tg = new THREE.IcosahedronGeometry(2.6, 1); const tl = []; const RT = rng(9); for (let i = 0; i < 260; i++) { const x = (RT() - 0.5) * 500, z = (RT() < 0.5 ? 1 : -1) * (52 + RT() * 200); if (Math.abs(x) < 12) continue; tl.push([x, 3.2, z, RT() * 3, 1 + RT() * 0.6, 1 + RT() * 0.6, 1 + RT() * 0.6]); }
  instanced(tg, L('#4f9a3a', { flatShading: true }), tl); }

// ---------------- the swing bridge (deck group rotates about y) ----------------
const DECK = new THREE.Group(); scene.add(DECK);
const steelM = STD('#2f5d50', { roughness: 0.6 }), underM = L('#8a9098');
const dadd = (geo, mat, x, y, z, p = DECK) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
dadd(new THREE.BoxGeometry(11, 1.2, 2 * DL), underM, 0, -0.6, 0);
{ const top = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 2 * DL), asphaltMat); top.rotation.x = -PI / 2; top.position.y = 0.02; top.receiveShadow = true; DECK.add(top);
  for (let z = -DL + 3; z < DL - 2; z += 7) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), markMat); ln.rotation.x = -PI / 2; ln.position.set(0, 0.04, z); DECK.add(ln); }
  // stop line in front of the gantry (hero lane)
  const sl = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.4), markMat); sl.rotation.x = -PI / 2; sl.position.set(LANE, 0.04, 1.0); DECK.add(sl); }
for (const s of [-1, 1]) { dadd(new THREE.BoxGeometry(1.0, 0.25, 2 * DL), L('#bdb5a6'), s * 4.3, 0.12, 0);
  dadd(new THREE.BoxGeometry(0.12, 0.12, 2 * DL), steelM, s * 5.1, 1.15, 0);
  for (let z = -DL + 0.6; z < DL; z += 2.4) dadd(new THREE.BoxGeometry(0.1, 1.1, 0.1), steelM, s * 5.1, 0.6, z);
  dadd(new THREE.BoxGeometry(0.4, 1.4, 2 * DL), steelM, s * 5.55, -0.4, 0); }
// red/white end boards
const endT = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 16; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e11d2e'; c.fillRect(i * 16, 0, 16, h); } });
for (const s of [-1, 1]) { const e = dadd(new THREE.BoxGeometry(11.2, 1.0, 0.15), L('#ffffff', { map: endT }), 0, -0.5, s * DL); }
// gantry with the keeper's hut
const GY = 7.0;
for (const s of [-1, 1]) dadd(new THREE.BoxGeometry(0.7, GY + 0.4, 0.7), steelM, s * 5.6, GY / 2, 0);
dadd(new THREE.BoxGeometry(11.9, 0.8, 0.9), steelM, 0, GY, 0);
const HX = 1.0, HB = GY + 0.4; // hut centre x, hut floor
const hutM = STD('#f1e6cf', { roughness: 0.85 }), hutTrim = STD('#2f5d50');
dadd(new THREE.BoxGeometry(3.4, 0.25, 3.0), hutTrim, HX, HB, 0);
dadd(new THREE.BoxGeometry(3.4, 2.7, 0.15), hutM, HX, HB + 1.35, -1.4);            // back wall
for (const s of [-1, 1]) dadd(new THREE.BoxGeometry(0.15, 2.7, 3.0), hutM, HX + s * 1.65, HB + 1.35, 0); // side walls
dadd(new THREE.BoxGeometry(3.4, 0.95, 0.15), hutM, HX, HB + 0.5, 1.42);            // front sill
dadd(new THREE.BoxGeometry(3.4, 0.45, 0.15), hutM, HX, HB + 2.5, 1.42);            // lintel
for (const s of [-1, 1]) dadd(new THREE.BoxGeometry(0.35, 1.3, 0.16), hutM, HX + s * 1.5, HB + 1.6, 1.42);
dadd(new THREE.BoxGeometry(3.4, 0.08, 0.3), hutTrim, HX, HB + 1.0, 1.55);           // window ledge
{ const rf = dadd(new THREE.ConeGeometry(2.75, 1.4, 4), STD('#b3402a', { roughness: 0.7 }), HX, HB + 3.4, 0); rf.rotation.y = PI / 4; rf.scale.set(1.0, 1, 0.92);
  // sign BRIDGE KEEPER
  const sT = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#2f5d50'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 58px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BRIDGE KEEPER', w / 2, h / 2 + 3, w - 30); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.45), STD('#fff', { map: sT })); sg.position.set(HX, HB + 2.5, 1.51); DECK.add(sg);
  // flower box
  dadd(new THREE.BoxGeometry(2.0, 0.25, 0.3), STD('#8d5a3b'), HX - 0.4, HB + 0.85, 1.65);
  for (let k = 0; k < 7; k++) { const f = dadd(new THREE.SphereGeometry(0.11, 8, 6), STD(['#e53935', '#fdd835', '#ffffff'][k % 3]), HX - 1.25 + k * 0.28, HB + 1.08, 1.68); } }
// bell on the roof ridge (side bracket)
const BELL = new THREE.Group(); BELL.position.set(HX + 2.05, HB + 2.6, 0.6); DECK.add(BELL);
{ dadd(new THREE.BoxGeometry(0.5, 0.08, 0.08), hutTrim, HX + 1.85, HB + 2.62, 0.6);
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.36, 0.5, 16, 1, true), STD('#d4a017', { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); bm.position.y = -0.28; BELL.add(bm);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), STD('#333')); cl.position.y = -0.55; BELL.add(cl); }
// traffic light hanging from the gantry (faces +z)
const TL_R = new THREE.MeshBasicMaterial({ color: '#ff2020', toneMapped: false }), TL_A = new THREE.MeshBasicMaterial({ color: '#3a2a08', toneMapped: false }), TL_G = new THREE.MeshBasicMaterial({ color: '#0a3010', toneMapped: false });
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const TLHALO = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ff3030', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending })); TLHALO.scale.setScalar(1.2); DECK.add(TLHALO);
{ dadd(new THREE.BoxGeometry(0.12, 0.7, 0.12), steelM, LANE + 1.2, GY - 0.6, 0.0);
  dadd(new THREE.BoxGeometry(0.7, 1.7, 0.45), STD('#22252a'), LANE + 1.2, GY - 1.6, 0.0);
  [[TL_R, 0.5], [TL_A, 0], [TL_G, -0.5]].forEach(([m, dy]) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.2, 16), m); l.position.set(LANE + 1.2, GY - 1.6 + dy, 0.235); DECK.add(l); }); }
// ---------------- barriers on land (both ends) ----------------
const stripeT = canvasTex(256, 32, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e11d2e'; c.fillRect(i * 32, 0, 32, h); } });
const barriers = [], lamps = [];
for (const zs of [1, -1]) for (const xs of [1, -1]) { const g = new THREE.Group(); g.position.set(xs * 4.6, 0, zs * (HALF + 5.0)); scene.add(g);
  const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.4, 0.4), L('#e8e8e8')); post.position.y = 0.7; g.add(post);
  const arm = new THREE.Group(); arm.position.y = 1.15; g.add(arm); const a = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.26, 0.18), L('#ffffff', { map: stripeT })); a.position.x = -xs * 2.1; arm.add(a); barriers.push({ arm, xs });
  const lp = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.6, 0.18), L('#222')); lp.position.set(xs * 0.9, 1.3, 0); g.add(lp);
  for (const k of [0, 1]) { const m = new THREE.MeshBasicMaterial({ color: '#330000', toneMapped: false }); const l = new THREE.Mesh(new THREE.CircleGeometry(0.17, 16), m); l.position.set(xs * 0.9 + (k ? 0.12 : -0.12), 2.2, zs * 0.1); l.rotation.y = zs > 0 ? 0 : PI; g.add(l); lamps.push({ m, k }); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person({ body = '#1e5aa8', hat = null, beard = false, stache = false, scale = 1 }) {
  const g = new THREE.Group(); const arms = [];
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 10), body.isMaterial ? body : STD(body)); b.position.y = 0.85; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.62; g.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  if (stache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.16, 4, 8), STD('#6d4c41')); m.rotation.z = PI / 2; m.position.set(0, -0.06, 0.27); hd.add(m); }
  if (beard) { const bd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), STD('#f5f5f5')); bd.scale.set(1, 0.85, 0.7); bd.position.set(0, -0.16, 0.12); hd.add(bd); }
  if (hat === 'cap') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.14, 16), STD('#5d4037')); c.position.y = 0.2; hd.add(c); const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), STD('#5d4037')); br.position.set(0, 0.15, 0.28); hd.add(br); }
  if (hat === 'sailor') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.26, 0.16, 16), STD('#ffffff')); c.position.y = 0.22; hd.add(c); }
  if (hat === 'captain') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.2, 18), STD('#ffffff')); c.position.y = 0.26; hd.add(c); const bd = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.09, 18), STD('#1a1a2a')); bd.position.y = 0.16; hd.add(bd);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.2), STD('#111')); br.position.set(0, 0.13, 0.3); hd.add(br); const bg = new THREE.Mesh(new THREE.CircleGeometry(0.06, 10), new THREE.MeshBasicMaterial({ color: '#ffd54f' })); bg.position.set(0, 0.27, 0.35); hd.add(bg); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.38, 1.25, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), b.material); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth }; return g;
}
// bridge keeper in the hut (deck frame), leans out of the window towards +z
const KEEP = person({ body: '#2f5d50', hat: 'cap', stache: true, scale: 1.0 }); DECK.add(KEEP);
// cup on a string
const CUP = new THREE.Group(); DECK.add(CUP);
{ const cm = STD('#ffffff', { roughness: 0.3 }); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 14), cm); c.position.y = 0.1; CUP.add(c);
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.115, 14), STD('#8d5a2b')); tea.rotation.x = -PI / 2; tea.position.y = 0.18; CUP.add(tea);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12), cm); hd.position.set(0.14, 0.1, 0); CUP.add(hd);
  const sc = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.03, 16), cm); CUP.add(sc);
  const dot = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), STD('#e53935')); dot.position.set(0, 0.1, 0.13); CUP.add(dot);
  CUP.scale.setScalar(1.5); CUP.traverse(o => o.isMesh && (o.castShadow = true)); }
const STRING = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1, 4), STD('#eeeeee')); DECK.add(STRING);
const KCUP = new THREE.Group(); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.18, 12), STD('#ffd54f')); c.position.y = 0.09; KCUP.add(c); } // keeper's own mug

// ---------------- the barge (waits beyond the far end, bow towards the bridge = +x) ----------------
const BARGE = new THREE.Group(); scene.add(BARGE);
const PILE_X = 6;
{ const hs = new THREE.Shape(); hs.moveTo(-14, -3.4); hs.lineTo(11, -3.4); hs.quadraticCurveTo(14.5, -3.2, 14.5, 0); hs.quadraticCurveTo(14.5, 3.2, 11, 3.4); hs.lineTo(-14, 3.4); hs.lineTo(-14, -3.4);
  const hull = new THREE.Mesh(topExtrude(hs, 2.8, 0.1), STD('#2b2f35', { roughness: 0.7 })); hull.position.y = -4.8; BARGE.add(hull);
  const rim = new THREE.Mesh(topExtrude(hs, 0.35, 0.05), STD('#c62828', { roughness: 0.6 })); rim.position.y = -3.4; rim.scale.set(1.005, 1, 1.01); BARGE.add(rim);
  const sandM = STD('#e3c27a', { roughness: 0.95 });
  const pile = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, PI * 2, 0, PI / 2), sandM); pile.scale.set(9.5, 2.0, 2.9); pile.position.set(PILE_X - 3, -3.5, 0); BARGE.add(pile);
  const pile2 = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 10, 0, PI * 2, 0, PI / 2), sandM); pile2.scale.set(4.5, 1.6, 2.6); pile2.position.set(PILE_X + 4, -3.5, 0); BARGE.add(pile2);
  const wh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.0, 4.6), STD('#f2f2f2')); wh.position.set(-11.8, -2.4, 0); BARGE.add(wh);
  const whr = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 5.0), STD('#c62828')); whr.position.set(-11.8, -1.3, 0); BARGE.add(whr);
  const wT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#f2f2f2'; c.fillRect(0, 0, w, h); for (let x = 12; x < w; x += 62) { c.fillStyle = '#26415e'; c.fillRect(x, 14, 46, 36); } });
  for (const s of [-1, 1]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.75), STD('#fff', { map: wT })); wn.position.set(-11.8, -2.0, s * 2.31); wn.rotation.y = s > 0 ? 0 : PI; BARGE.add(wn); }
  const sT = canvasTex(1024, 160, (c, w, h) => { c.fillStyle = '#ffd000'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 12; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#111'; c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NEXT STOP: ROTTERDAM', w / 2, h / 2 + 5, w - 50); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 1.33), STD('#fff', { map: sT, emissive: '#ffffff', emissiveMap: sT, emissiveIntensity: 0.15 })); sg.position.set(-4.5, -2.15, -3.48); sg.rotation.y = PI; BARGE.add(sg);
  const sgp = new THREE.Mesh(new THREE.BoxGeometry(8.7, 0.12, 0.12), STD('#333')); sgp.position.set(-4.5, -1.45, -3.48); BARGE.add(sgp);
  for (const x of [-8.6, -0.4]) { const pst = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.12), STD('#333')); pst.position.set(x, -2.5, -3.48); BARGE.add(pst); }
  const fp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 6), STD('#ddd')); fp.position.set(-13.6, -0.6, 0); BARGE.add(fp);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), STD('#e53935', { side: THREE.DoubleSide })); fl.position.set(-14.2, 0.2, 0); BARGE.add(fl);
  BARGE.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
const BARGE0 = V3(-34 + PILE_X - 6 + 6 - 6, 0, -LANE); // centre (pile at -28 world)
BARGE0.x = -28 - PILE_X;

// ---------------- the tall ship (sails -x along z = +ZS) ----------------
const SHIP = new THREE.Group(); scene.add(SHIP);
const ZS = 13.5, SAILORS = []; let CAPT, CAPT_ARM;
{ const hs = new THREE.Shape(); hs.moveTo(-16, 0); hs.quadraticCurveTo(-11, -3.9, -4, -4.0); hs.lineTo(13, -3.8); hs.quadraticCurveTo(16, -3.4, 16.2, 0); hs.quadraticCurveTo(16, 3.4, 13, 3.8); hs.lineTo(-4, 4.0); hs.quadraticCurveTo(-11, 3.9, -16, 0);
  const hull = new THREE.Mesh(topExtrude(hs, 5.6, 0.2), STD('#4e2f1e', { roughness: 0.6 })); hull.position.y = -4.2; SHIP.add(hull);
  const band = new THREE.Mesh(topExtrude(hs, 0.7, 0.05), STD('#e8b83a', { roughness: 0.5 })); band.position.y = -2.6; band.scale.set(1.004, 1, 1.012); SHIP.add(band);
  const band2 = new THREE.Mesh(topExtrude(hs, 0.3, 0.05), STD('#f5f5f5')); band2.position.y = -1.6; band2.scale.set(1.004, 1, 1.012); SHIP.add(band2);
  const dkS = new THREE.ShapeGeometry(hs); dkS.rotateX(PI / 2); const dk = new THREE.Mesh(dkS, L('#c9a77a', { side: THREE.DoubleSide })); dk.scale.set(0.97, 1, 0.93); dk.position.y = -1.42; SHIP.add(dk);
  // gunwale rail
  const rail = new THREE.Mesh(topExtrude(hs, 0.9, 0.05), new THREE.MeshStandardMaterial({ color: '#6b3f26', side: THREE.DoubleSide })); rail.position.y = -0.95; rail.scale.set(1.0, 1, 1.0);
  rail.geometry = rail.geometry.clone(); SHIP.add(rail);
  // quarterdeck (stern = +x)
  const qd = new THREE.Mesh(new THREE.BoxGeometry(6.5, 1.4, 7.0), STD('#5d3a24')); qd.position.set(12.0, -0.7, 0); SHIP.add(qd);
  const qdt = new THREE.Mesh(new THREE.BoxGeometry(6.6, 0.08, 7.1), L('#c9a77a')); qdt.position.set(12.0, 0.0, 0); SHIP.add(qdt);
  // masts, yards, square sails
  const sailT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,140,110,0.35)'; c.lineWidth = 2; for (let x = 16; x < w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } });
  const sailM = STD('#ffffff', { map: sailT, side: THREE.DoubleSide, roughness: 0.9 });
  const mastM = STD('#5d3a24');
  [[-9, 20], [0, 24], [8, 19]].forEach(([mx, mh], mi) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, mh, 10), mastM); m.position.set(mx, -1.4 + mh / 2, 0); SHIP.add(m);
    const nS = 3; for (let k = 0; k < nS; k++) { const y0 = 2.2 + k * (mh - 4) / nS, sh = (mh - 4) / nS * 0.92, sw = 11 - k * 2.2 - mi * 0.6;
      const sg = new THREE.Group(); sg.position.set(mx, 0, 0); sg.rotation.y = -0.75; SHIP.add(sg);
      const yd = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, sw + 1.2, 6), mastM); yd.rotation.x = PI / 2; yd.position.set(0, y0 + sh, 0); sg.add(yd);
      const g = new THREE.PlaneGeometry(sw, sh, 6, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (sw / 2), v = (p.getY(i) + sh / 2) / sh; p.setZ(i, -0.9 * (1 - u * u) * Math.sin(PI * v) - 0.2); } g.computeVertexNormals();
      const s = new THREE.Mesh(g, sailM); s.rotation.y = PI / 2; s.position.set(0, y0 + sh / 2, 0); sg.add(s); }
    // little flag on top
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.9), STD('#1565c0', { side: THREE.DoubleSide })); fl.position.set(mx + 0.75, -1.4 + mh + 0.3, 0); SHIP.add(fl); });
  const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.2, 9, 8), mastM); bs.rotation.z = -PI / 2 - 0.25; bs.position.set(-19.5, 0.4, 0); SHIP.add(bs);
  // jib sail
  const jg = new THREE.BufferGeometry(); jg.setAttribute('position', new THREE.Float32BufferAttribute([-23.5, 1.4, 0, -9, 17, 0, -12, 0, 0], 3)); jg.computeVertexNormals(); SHIP.add(new THREE.Mesh(jg, sailM));
  // gun ports
  for (let x = -8; x <= 9; x += 3.4) for (const s of [-1, 1]) { const gp = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.6), STD('#1b1b1b')); gp.position.set(x, -2.0, s * 4.02); gp.rotation.y = s > 0 ? 0 : PI; SHIP.add(gp); }
  SHIP.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  // sailors at the -z rail (towards the bridge), facing -z
  const stripeShirt = canvasTex(64, 64, (c, w, h) => { for (let y = 0; y < h; y += 8) { c.fillStyle = (y / 8) % 2 ? '#ffffff' : '#1e3a8a'; c.fillRect(0, y, w, 8); } }, true);
  const shirtM = STD('#ffffff', { map: stripeShirt });
  for (const x of [-10.5, -6.5, -2.5, 1.5, 5.0]) { const p = person({ body: shirtM, hat: 'sailor', scale: 1.25 }); p.position.set(x, -1.42, -3.1); p.rotation.y = PI; SHIP.add(p); SAILORS.push({ p, ph: hash(x * 10) * 6 }); }
  CAPT = person({ body: '#16213e', hat: 'captain', beard: true, scale: 1.35 }); CAPT.position.set(12.5, 0.04, -2.6); CAPT.rotation.y = PI; SHIP.add(CAPT); CAPT_ARM = CAPT.userData.arms[1]; }

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hlM = mkSp('#fff4cf', 1.4).material;
for (const x of [-0.6, 0.6]) { const s = new THREE.Sprite(hlM); s.scale.setScalar(1.3); s.position.set(x, 0.76, -2.4); hero.userData.bodyG.add(s); }
// the little flag (flies from the captain to the roof)
const FLAGT = canvasTex(256, 160, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffffff'; c.fillRect(0, h * 0.4, w, h * 0.2); c.fillRect(w * 0.28, 0, w * 0.14, h);
  c.fillStyle = '#ffd54f'; c.beginPath(); c.arc(w * 0.72, h * 0.25, 18, 0, PI * 2); c.fill(); });
const FLAG = new THREE.Group(); scene.add(FLAG);
const FLAGGEO = new THREE.PlaneGeometry(0.95, 0.6, 10, 2); FLAGGEO.translate(0.475, 0, 0);
const FLAGP0 = FLAGGEO.attributes.position.array.slice();
{ const st = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), STD('#6d4c41')); st.position.y = 0.75; FLAG.add(st);
  const fl = new THREE.Mesh(FLAGGEO, STD('#ffffff', { map: FLAGT, side: THREE.DoubleSide })); fl.position.y = 1.18; FLAG.add(fl); FLAG.userData.fl = fl;
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), STD('#ffd54f')); kn.position.y = 1.52; FLAG.add(kn);
  FLAG.traverse(o => o.isMesh && (o.castShadow = true)); }
const FLAG_ON_CAR = V3(-0.5, 1.56, 0.75); // car-local mount (roof, back left)
// puffs (sand, tyre smoke, steam)
const POOL = Array.from({ length: 70 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
// bridge angle
const RATE = (PI / 2) / (tWhoosh - 0.03 - (tTurn + 0.5));
const thH = t => t < tTurn ? 0 : t < tTurn + 1 ? RATE * (t - tTurn) ** 2 / 2 : Math.min(PI / 2, RATE * (t - tTurn - 0.5));
const thREW = thH(REW);
const tOpenR = tRew1 + (PI / 2 - thREW) / RATE * 0.85;
const thR = t => { if (t < tTurns6 - 0.9) return Math.min(PI / 2, thREW + (PI / 2 - thREW) * clamp((t - tRew1) / (tOpenR - tRew1)) ** 1.0 * (1 - 0) );
  return PI / 2 * (1 - ease(clamp((t - (tTurns6 - 0.9)) / (tClick - 0.05 - (tTurns6 - 0.9))))); };
const theta = t => (isRight(t) ? thR(t) : thH(t));
// hero along the deck (local z; land beyond |z| > DL)
const hzH = mono([[0, 40], [tRed + 0.2, 12], [tMiddle + 0.5, 3.6], [REW, 3.6]]);
const hzW = mono([[REW, 3.6], [tFull + 0.15, 3.6], [tBad, -1.5], [tRoad, -12], [tEnds + 0.45, -21.4], [tWhoosh - 0.02, -21.6]]);
const hzR = mono([[tRew1, 3.6], [tOff - 0.3, 3.6], [tFlag6, -6], [tHolder, -22], [TOTAL, -48]]);
// barge position: waits, then sails off into the -z channel heading +x
const bargeX = mono([[0, 0], [tPlop + 0.4, 0], [tPlop + 1.6, 1.2], [tRott + 2, 9], [TOTAL, 30]]);
function bargePose(t) { const s = !isRight(t) ? bargeX(t) : 0; const u = clamp(s / 14); const yaw = 0.3 * ease(u);
  return { x: BARGE0.x + s, z: -LANE - 9 * ease(clamp(s / 22)), yaw }; }
// ship x (centre). passes the hero (~x 3.6) around tNextTo
const shipX = t => { if (!isRight(t)) return 150; return Math.min(150, 3.6 - 3.0 * (t - (tNextTo + 0.3))); };

// ---------------- camera ----------------
let HL = V3(LANE, 0, 3.6), CARW = V3(), TH = 0;
const D2W = v => DECK.localToWorld(v.clone());
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const DC = (p, l, fov = 40) => () => [D2W(V3(...p)), D2W(V3(...l)), fov];
const HD = (off, look, fov = 40) => () => [D2W(V3(HL.x + off[0], off[1], HL.z + off[2])), D2W(V3(HL.x + look[0], look[1], HL.z + look[2])), fov];
const CW = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, Ac([-10, 17, -15], [1.5, 0, 22], 44)],
  [tThen - 0.15, Ac([-9, 16, -13], [1.5, 0, 12], 44)],
  ...cut(tThen - 0.1, HD([-1.8, 2.6, 9], [0.1, 3.4, -8], 46)),
  [tRight - 0.15, HD([-1.7, 2.5, 8.2], [0.1, 3.6, -8], 46)],
  ...cut(tRight - 0.1, Ac([-30, 8.5, 12], [1.2, 2.6, 2.5], 40)),
  [tBell - 0.15, Ac([-29, 8.5, 11], [1.2, 2.8, 2.5], 40)],
  ...cut(tBell - 0.1, DC([5.5, 9.0, 12.5], [1.0, 8.6, 0], 40)),
  [tBarriers - 0.2, DC([5.0, 9.0, 11.5], [1.0, 8.6, 0], 40)],
  ...cut(tBarriers - 0.15, Ac([3.0, 2.0, 41], [0.5, 1.6, 8], 40)),
  [tAndH - 0.1, Ac([2.8, 2.1, 40], [0.5, 1.6, 8], 40)],
  ...cut(tAndH - 0.05, Ac([46, 44, 40], [0, -1, 0], 46)),
  [tWith - 0.15, Ac([42, 42, 36], [0, -1, 0], 46)],
  ...cut(tWith - 0.1, HD([-7.5, 3.2, 9.5], [0, 1.0, -1.5], 42)),
  [tWhat - 0.2, HD([-7.0, 3.2, 8.5], [0, 1.0, -1.5], 42)],
  ...cut(tWhat - 0.15, HD([4.2, 2.3, -7.0], [-0.6, 1.0, 0.5], 42)),
  [S('hook2').end + 0.6, HD([4.0, 2.3, -6.6], [-0.6, 1.0, 0.5], 42)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HD([-0.6, 2.4, 9.5], [-0.3, 1.0, -8], 44)),
  [tFull - 0.1, HD([-0.6, 2.3, 9.0], [-0.3, 1.0, -8], 44)],
  ...cut(tBad - 0.1, Ac([30, 34, -36], [-8, 0, -2], 44)),
  [tRoad - 0.2, Ac([24, 30, -34], [-12, 0, -2], 44)],
  ...cut(tRoad - 0.15, HD([-1.0, 2.6, 7.5], [0, 0.0, -14], 44)),
  [tThere - 0.15, HD([-0.8, 2.4, 6.5], [0, 0.0, -14], 44)],
  ...cut(tThere - 0.1, Ac([-44, 6, -16], [-25, -0.5, -1.9], 42)),
  [tWhoosh, Ac([-44, 6.2, -16.5], [-26, -0.8, -1.9], 42)],
  [tPlop + 0.3, Ac([-44, 6.5, -17], [-28, -1.6, -1.9], 42)],
  ...cut(tBarge - 0.1, Ac([-16, 8, -30], [-32, -2, -6], 44)),
  [tNext - 0.1, Ac([-16, 8, -30.5], [-31, -2, -8], 44)],
  [tRew0, Ac([-14, 8, -33], [-24, -2, -12], 44)],
  // right
  ...cut(tRew1, HD([-6.0, 3.4, 9.5], [0, 1.2, -1.0], 42)),
  [tEngine - 0.1, HD([-5.6, 3.2, 8.8], [0, 1.2, -1.0], 42)],
  ...cut(tWindow - 0.1, HD([-10.5, 2.8, 1.2], [-0.6, 1.0, 0.3], 40)),
  [S('right2').end + 0.4, HD([-10.2, 2.8, 1.0], [-0.6, 1.0, 0.3], 40)],
  ...cut(t3 - 0.05, HD([-7.9, 5.5, 10.5], [-0.7, 5.9, -2.0], 54)),
  [tFancy - 0.15, HD([-7.6, 5.3, 10.0], [-0.7, 5.7, -2.0], 54)],
  [tTea - 0.1, HD([-7.2, 5.0, 9.5], [-0.9, 5.2, -1.5], 54)],
  ...cut(tTea4 - 0.25, HD([-5.5, 2.4, 3.8], [-1.0, 1.4, -0.6], 44)),
  [tAnd4 - 0.15, HD([-5.2, 2.4, 3.5], [-1.0, 1.4, -0.6], 44)],
  ...cut(tAnd4 - 0.1, Ac([9, 9.5, -17], [0, 3.5, 8], 50)),
  [S('right4').end + 0.3, Ac([8, 9.0, -16.5], [-1.5, 3.5, 8], 50)],
  ...cut(t5 - 0.05, Ac([10, 4.2, -8], [-1, 1.2, 10.4], 38)),
  [tFlash - 0.15, Ac([9.6, 4.2, -8], [-2, 1.2, 10.4], 38)],
  ...cut(tFlash - 0.1, Ac([-5.2, 1.5, -5.6], [3.2, 0.9, -1.9], 40)),
  [tCaptain - 0.2, Ac([-5.0, 1.5, -5.4], [3.2, 0.9, -1.9], 40)],
  ...cut(tCaptain - 0.15, Ac([5.0, 3.0, -9.0], [3.0, 3.2, 10], 40)),
  [tFlag5 + 0.9, Ac([4.6, 3.0, -8.5], [3.2, 1.8, 0], 40)],
  ...cut(t6 - 0.05, Ac([42, 36, 36], [0, -1, 0], 46)),
  [tClick - 0.15, Ac([40, 34, 34], [0, -1, 0], 46)],
  ...cut(tClick - 0.1, HD([-2.6, 2.8, 8.0], [1.0, 4.6, -3.6], 44)),
  [tAnd6 - 0.2, HD([-2.6, 2.8, 7.6], [1.0, 4.6, -3.6], 44)],
  ...cut(tAnd6 - 0.15, HD([-0.8, 2.8, 8.5], [-0.3, 1.4, -8], 44)),
  [tFlag6 - 0.1, HD([-0.8, 2.7, 8.3], [-0.3, 1.4, -8], 44)],
  ...cut(tFlag6, CW([-4.2, 1.6, -7.5], [0, 0.7, 0], 42)),
  [tExam, CW([-4.4, 1.7, -8.0], [0, 0.7, 0], 42)],
  [TOTAL, CW([-4.2, 2.0, -9.0], [0, 0.7, 0], 42)],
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
const KEEP_IN = V3(HX - 0.2, HB + 0.05, 0.2);
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- bridge ----
  let th = theta(t);
  const jolt = !right && t > tWhoosh - 0.05 && t < tWhoosh + 0.5 ? 0.012 * Math.sin((t - tWhoosh) * 40) * (1 - (t - tWhoosh) / 0.5) : 0;
  TH = th; DECK.rotation.y = th + jolt; DECK.updateMatrixWorld(true);
  // bell swing
  const ringing = (t > tBell - 0.1 && t < S('hook2').end + 0.3) || (t > tRew0 && t < tOpenR && right && false);
  BELL.rotation.z = ringing ? 0.5 * Math.sin((t - tBell) * 9) : 0;
  // barriers + lamps
  const closed = right ? t < tGreen : t > tBarriers - 0.2;
  const down = right ? (t < tGreen - 0.1 ? 1 : 1 - ramp(t, tGreen - 0.1, tGreen + 1.0)) : ramp(t, tBarriers - 0.2, tBarriers + 1.0);
  barriers.forEach(b => b.arm.rotation.z = -b.xs * (PI / 2) * (1 - down));
  const lampOn = (right ? t < tGreen : t > tBell - 0.1);
  lamps.forEach(l => l.m.color.set(lampOn && (Math.floor(t * 2.4) + l.k) % 2 === 0 ? '#ff2020' : '#330000'));
  // traffic light
  const red = right ? t < tGreen - 0.05 : t > tRed - 0.05;
  const amber = !right && t > tThen - 0.05 && t < tRed - 0.05;
  TL_R.color.set(red ? '#ff2020' : '#3a0a0a'); TL_A.color.set(amber ? '#ffb000' : '#3a2a08'); TL_G.color.set(!red && !amber ? '#20ff50' : '#0a3010');
  TLHALO.position.set(LANE + 1.2, GY - 1.6 + (red ? 0.5 : amber ? 0 : -0.5), 0.4); TLHALO.material.color.set(red ? '#ff3030' : amber ? '#ffb000' : '#30ff60'); TLHALO.material.opacity = 0.5;
  // ---- hero ----
  let hz, hy = 0, pitch = 0, inBarge = false;
  if (t < REW + 0.001) hz = hzH(t);
  else if (!right) { if (t < tWhoosh) hz = hzW(t); else { const u = clamp((t - tWhoosh) / (tPlop - tWhoosh)); hz = lerp(-21.6, -27.9 - 0.0, easeIn(u) * 0.75 + 0.25 * u);
      const over = clamp((-hz - (DL - 1.2)) / 4.0); hy = -2.05 * easeIn(over); pitch = -0.55 * Math.sin(PI * clamp(over * 1.1)) - 0.3 * clamp(over * 2 - 1); if (u >= 1) inBarge = true; } }
  else hz = hzR(t);
  HL = V3(LANE, 0, hz);
  // barge
  const bp = bargePose(t); BARGE.position.set(bp.x, 0.05 * Math.sin(t * 1.3), bp.z); BARGE.rotation.y = bp.yaw; BARGE.updateMatrixWorld(true);
  if (!inBarge) { const W0 = D2W(V3(LANE, 0, hz)); placeCar(hero, { x: W0.x, z: W0.z, h: th + jolt, y: hy, pitch }); }
  else { const P = BARGE.localToWorld(V3(PILE_X - 0.1 + (BARGE0.x + 0 - BARGE0.x), -2.05, -0.0 + (-LANE - -LANE)));
    hero.position.copy(P); hero.rotation.set(-0.3, PI / 2 + bp.yaw, 0, 'YXZ'); hero.userData.prev = null; hero.userData.bodyG.rotation.set(0, 0, 0);
    hero.userData.wheels.forEach(w => w.rotation.x = 0); }
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  // headlights flash (right5) / hazard-free
  const fl = right && ((t > tFlash - 0.05 && t < tFlash + 0.3) || (t > tLights - 0.05 && t < tLights + 0.35));
  hlM.opacity = fl ? 0.7 : 0.0;
  // tyre smoke at full throttle
  if (!right && t > tFull - 0.05 && t < tFull + 1.3) { const d = t - tFull; for (let k = 0; k < 10; k++) { const ph = (d * 1.7 + k / 10) % 1; const side = k % 2 ? 1 : -1; puff(hero.localToWorld(V3(side * 0.85, 0.3 + ph * 0.8, 1.6 + ph * 2.2)), 0.6 + ph * 1.4, 0.55 * (1 - ph) * (1 - clamp(d - 0.9)), '#e8e8e8'); } }
  // sand plop
  { const d = t - tPlop; if (!right && d > -0.03 && d < 1.2) for (let k = 0; k < 18; k++) { const ph = clamp(d * 1.4 - hash(k) * 0.15); const dir = V3(hash(k + 3) - 0.5, 0.4 + hash(k + 5) * 0.8, hash(k + 7) - 0.5).normalize(); puff(CARW.clone().add(V3(0, -0.6, 0)).addScaledVector(dir, 1.0 + ph * 2.6), 0.7 + ph * 1.2, 0.85 * (1 - ph), '#e9cf8f'); } }
  // ---- keeper + cup ----
  const lean = right ? ramp(t, tLeans - 0.15, tLeans + 0.5) * (1 - ramp(t, tTurns6 - 0.6, tTurns6)) : 0;
  KEEP.position.set(KEEP_IN.x, KEEP_IN.y, KEEP_IN.z + 1.0 * lean); KEEP.rotation.set(0.55 * lean, 0, 0);
  const KA = KEEP.userData.arms;
  const lowering = right && t > tFancy - 0.3 && t < tTea4 + 0.5;
  const wav = !right && t > tBell - 0.1 && t < S('hook2').end; // keeper rings the bell / waves
  KA[1].rotation.set(lowering ? -1.25 : (wav ? 0 : 0), 0, wav ? 2.6 + 0.25 * Math.sin(t * 9) : 0.1);
  KA[0].rotation.set(right && t > tTea4 - 0.2 && t < tTurns6 - 0.6 ? -1.6 : 0, 0, 0);
  KEEP.userData.mouth.scale.set(1, right && t > tFancy - 0.1 && t < tTea + 0.4 ? 1.8 : 1, 1);
  if (!KCUP.parent) KA[0].add(KCUP); KCUP.position.set(0, -0.72, 0.12); KCUP.rotation.x = 1.6; KCUP.visible = right && t > tTea4 - 0.2 && t < tTurns6 - 0.6;
  KEEP.updateMatrixWorld(true);
  const hand = DECK.worldToLocal(KA[1].localToWorld(V3(0, -0.66, 0)));
  const cupVis = right && t > tFancy - 0.3 && t < tAnd4 + 0.3;
  CUP.visible = STRING.visible = cupVis;
  if (cupVis) { const cupT = V3(LANE - 1.35, 1.05, HL.z - 0.1); const u = ease(clamp((t - tFancy) / (tTea - tFancy + 0.5)));
    const cp = hand.clone().add(V3(0, -0.4, 0)).lerp(cupT, u); if (t > tAnd4 - 0.4) cp.lerp(V3(LANE - 0.75, 1.05, HL.z - 0.1), ramp(t, tAnd4 - 0.4, tAnd4 + 0.2));
    CUP.position.copy(cp); CUP.rotation.set(0, 0, 0.08 * Math.sin(t * 3) * (1 - u));
    const top = hand, d = cp.clone().add(V3(0, 0.45, 0)).sub(top); STRING.position.copy(top.clone().addScaledVector(d, 0.5)); STRING.scale.set(1, d.length(), 1); STRING.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize());
    if (t > tTea - 0.2) for (let k = 0; k < 4; k++) { const ph = (t * 0.8 + k / 4) % 1; puff(D2W(cp.clone().add(V3(0.05 * Math.sin(ph * 9 + k), 0.4 + ph * 0.9, 0))), 0.25 + ph * 0.35, 0.45 * Math.sin(PI * ph), '#ffffff'); } }
  // ---- ship ----
  const sx = shipX(t); SHIP.position.set(sx, 0.08 * Math.sin(t * 0.9), ZS); SHIP.rotation.x = 0.01 * Math.sin(t * 0.7);
  SAILORS.forEach(({ p, ph }, i) => { const w = right && t > tSailors - 0.3; const A = p.userData.arms; A[1].rotation.z = w ? 2.6 + 0.35 * Math.sin(t * 8 + ph) : 0.1; A[0].rotation.z = w && i % 2 ? -(2.6 + 0.35 * Math.sin(t * 8 + ph + 1)) : -0.1; });
  // captain: wave at tFlash, wind up + throw at tThrows
  { const A = CAPT.userData.arms; const wind = ramp(t, tCaptain - 0.1, tThrows - 0.1), thr = ramp(t, tThrows - 0.1, tThrows + 0.15);
    A[1].rotation.set(0, 0, right ? lerp(lerp(0.1, 2.9, wind), 1.2, thr) : 0.1); A[0].rotation.z = -0.15; }
  // ---- flag ----
  SHIP.updateMatrixWorld(true);
  const fT0 = tThrows + 0.1, fT1 = tFlag5 + 0.35;
  FLAG.visible = right && t > tCaptain - 0.3;
  if (FLAG.visible) {
    if (t < fT0) { const hw = CAPT_ARM.localToWorld(V3(0, -0.66, 0)); FLAG.position.copy(hw).add(V3(0, -0.4, 0)); FLAG.rotation.set(0, 0, 0); FLAG.scale.setScalar(1.35); }
    else { const tgt = hero.localToWorld(FLAG_ON_CAR.clone()); const u = clamp((t - fT0) / (fT1 - fT0));
      if (u < 1) { const hw = CAPT_ARM.localToWorld(V3(0, -0.66, 0)).add(V3(0, -0.4, 0)); const p = hw.lerp(tgt, u); p.y += 5 * Math.sin(PI * u); FLAG.position.copy(p); FLAG.rotation.set(u * PI * 2 * 1.5, 0, 0.3 * Math.sin(u * 6)); FLAG.scale.setScalar(lerp(1.35, 1.0, u)); }
      else { FLAG.position.copy(tgt); FLAG.quaternion.copy(hero.quaternion); FLAG.scale.setScalar(1.0 + 0.25 * Math.max(0, 1 - (t - fT1) / 0.25) * Math.sin((t - fT1) * 30)); } }
    // waving cloth
    const pa = FLAGGEO.attributes.position; const sp = hero.userData.prev ? Math.abs(hero.userData.prev.speed || 0) : 0; const amp = 0.05 + 0.08 * clamp(sp / 8);
    for (let i = 0; i < pa.count; i++) { const x0 = FLAGP0[i * 3]; pa.setZ(i, amp * Math.sin(x0 * 7 - t * 11) * (x0 / 0.95)); } pa.needsUpdate = true;
  }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && Math.abs(t - tWhoosh) < 0.35) ? 0.07 : (!right && Math.abs(t - tPlop) < 0.3) ? 0.06 : (right && Math.abs(t - tClick) < 0.25) ? 0.04 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 0.8, 0))), keep: project(KEEP.localToWorld(V3(0, 2.2, 0))), capt: project(CAPT.localToWorld(V3(0, 2.4, 0))), hut: project(D2W(V3(HX, HB + 4.2, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) { P_('SUNDAY AFTERNOON', '#1565c0', tSunday - 0.1, tThen - 0.2, 50); P_('RED. RIGHT IN THE MIDDLE.', RED, tRed - 0.1, S('hook1').end + 0.3, 46); }
  if (!right) {
    floatText('DING! DING!', W / 2, 760, t, tBell - 0.05, tBarriers - 0.1, 110, YEL, -0.08);
    P_('BARRIERS CLOSED', RED, tBarriers - 0.1, tAndH - 0.15, 52, iconWarn);
    P_('THE BRIDGE IS TURNING', '#e65100', tTurn - 0.3, tWhat - 0.25, 50, iconWarn);
    P_('...WITH YOU ON IT', '#e65100', tWith - 0.1, tWhat - 0.25, 50, null, 520);
    P_('GET OFF! FULL THROTTLE!', RED, tGet - 0.1, tBad - 0.15, 50);
    P_('ALREADY TURNED 90°', RED, tAlready - 0.1, tRoad - 0.15, 52);
    P_('THE ROAD ENDS', RED, tRoad - 0.1, tThere - 0.15, 56);
    P_('ONLY WATER', RED, tThere - 0.1, tWhoosh - 0.1, 58);
    floatText('WHOOSH!', W / 2 - 100, 720, t, tWhoosh - 0.05, tPlop - 0.1, 120, YEL, -0.1);
    floatText('PLOP!', W / 2 + 120, 820, t, tPlop - 0.05, tPlop + 0.9, 140, YEL, 0.08);
    P_('A BARGE FULL OF SAND', RED, tBarge - 0.2, tNext - 0.15, 48);
    P_('NEXT STOP: ROTTERDAM', RED, tNext - 0.1, tRew0 - 0.05, 50);
  } else {
    P_('RED IS RED', GREEN, tRedR - 0.1, tHand - 0.15, 60, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tEngine - 0.15, 56, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tWindow - 0.15, 56, iconCheck);
    P_('WINDOW DOWN', GREEN, tWindow - 0.1, t3 - 0.1, 56, iconCheck);
    P_('THE BRIDGE KEEPER', '#2f5d50', tKeeper - 0.1, tFancy - 0.15, 52, null, 1450);
    bubble('FANCY A CUP OF TEA?', screen.keep, tFancy - 0.1, tTea4 - 0.3, 46);
    P_('TEA WHILE THE BRIDGE TURNS', GREEN, tTea4 - 0.2, tAnd4 - 0.15, 46, iconHeart);
    P_('A TALL SHIP GLIDES PAST', GREEN, tShip - 0.2, t5 - 0.15, 48, iconCheck);
    P_('THE SAILORS WAVE', GREEN, tSailors - 0.1, tFlash - 0.15, 52, iconHeart);
    P_('FLASH YOUR LIGHTS', GREEN, tFlash - 0.1, tCaptain - 0.2, 52, iconCheck);
    bubble('AHOY! FOR YOU!', screen.capt, tCaptain - 0.1, tThrows + 0.2, 46);
    P_('A LITTLE FLAG FOR YOU', GREEN, tFlag5 - 0.3, t6 - 0.1, 48, iconHeart);
    floatText('CLICK!', W / 2, 760, t, tClick - 0.05, tClick + 0.8, 130, YEL, -0.06);
    P_('GREEN LIGHT', GREEN, tGreen - 0.1, tAnd6 - 0.1, 58, iconCheck);
    P_('FLAG FLYING, TEA IN THE CUP HOLDER', GREEN, tFlag6 - 0.2, tExam - 0.2, 40, iconHeart);
  }
}
window.dbg = { hero, DECK, SHIP, BARGE };
start(update, hud);
