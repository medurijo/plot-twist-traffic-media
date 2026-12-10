// Episode 102: a sunny day at the lake, the road goes straight across the water on a floating pontoon bridge. A big wave,
// crack: the piece you're on breaks loose and drifts away – with you on it.
// wrong: back to the road, full throttle -> the wheels spin on the wet planks and push the raft the other way, like a
//        paddle steamer -> faster and faster, up the water-ski ramp, whoosh, splash into the boat hire: pedalo No. 13
// right: handbrake, engine off, hazards -> open both doors wide, hoist your beach towel: a sailing boat -> the breeze takes
//        you back with a family of ducks -> click, the piece slots back in -> drivers honk + cheer, the bridge keeper tosses
//        you a little sailor's hat
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, topExtrude, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, grassMat,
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
const tSunny = WT('hook1', 'sunny'), tRoad = WT('hook1', 'road'), tOn = WT('hook1', 'On'), tFloating = WT('hook1', 'floating');
const tThen = WT('hook2', 'Then'), tWave = WT('hook2', 'wave'), tCrack = WT('hook2', 'Crack'), tPiece = WT('hook2', 'piece'), tBreaks = WT('hook2', 'breaks'),
  tDrifts = WT('hook2', 'drifts'), tWith = WT('hook2', 'With'), tWhat = WT('hook2', 'What');
const tBack = WT('wrong1', 'back'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tWheels = WT('wrong2', 'wheels'), tSpin = WT('wrong2', 'spin'), tPush = WT('wrong2', 'push'), tLike = WT('wrong2', 'Like'), tPaddle = WT('wrong2', 'paddle');
const tFaster = WT('wrong3', 'Faster'), tUp = WT('wrong3', 'Up'), tRamp = WT('wrong3', 'ramp'), tWhoosh = WT('wrong3', 'Whoosh'), tSplash = WT('wrong3', 'Splash'),
  tInto = WT('wrong3', 'Into'), tNow3 = WT('wrong3', 'Now'), tPedalo = WT('wrong3', 'pedalo'), tThirteen = WT('wrong3', 'thirteen');
const tHand = WT('right2', 'Handbrake'), tEngine = WT('right2', 'Engine'), tHazard = WT('right2', 'Hazard');
const t3 = S('right3').start, tDoors = WT('right3', 'doors'), tHoist = WT('right3', 'hoist'), tTowel = WT('right3', 'towel'), tNow = WT('right3', 'Now'), tSailing = WT('right3', 'sailing');
const t4 = S('right4').start, tBreeze = WT('right4', 'breeze'), tSlowly = WT('right4', 'slowly'), tWith4 = WT('right4', 'With'), tFamily = WT('right4', 'family');
const tClick = WT('right5', 'Click'), tSlots = WT('right5', 'slots'), tBridge5 = WT('right5', 'bridge');
const t6 = S('right6').start, tHonk = WT('right6', 'honk'), tCheer = WT('right6', 'cheer'), tKeeper = WT('right6', 'keeper'), tGives = WT('right6', 'gives'), tHat = WT('right6', 'hat');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world ----------------
const DECK_Y = 0.9, SL = 12, DW = 8.5, NS = 13, HERO_I = 6, LANE = 1.6;
const SHORE_Z = 82, SHORE_X = -132;
scene.fog.near = 280; scene.fog.far = 1100;
hemi.groundColor.set('#6f8f9a');
// land (north / south banks + west shore with the boat hire)
const grassL = L('#ffffff', { map: grassMat.map });
plane(-900, 900, SHORE_Z, 900, grassL, DECK_Y, 40); plane(-900, 900, -900, -SHORE_Z, grassL, DECK_Y, 40); plane(-900, SHORE_X, -SHORE_Z, SHORE_Z, grassL, DECK_Y, 40);
plane(-3.4, 3.4, SHORE_Z - 3, 900, asphaltMat, DECK_Y + 0.04, 7); plane(-3.4, 3.4, -900, -SHORE_Z + 3, asphaltMat, DECK_Y + 0.04, 7);
const sandM = L('#e6d3a3');
{ const stoneM = L('#a39a8a');
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(1400, 3.2, 4), stoneM); m.position.set(0, -0.7, s * (SHORE_Z + 1)); m.receiveShadow = true; scene.add(m); }
  const b = new THREE.Mesh(new THREE.BoxGeometry(8, 1.6, 2 * SHORE_Z), sandM); b.position.set(SHORE_X - 1.5, 0.05, 0); b.rotation.z = -0.12; b.receiveShadow = true; scene.add(b); }
// water: big static plane + an animated patch around the action
const WATER_COL = new THREE.Color('#2f86b8');
const waterT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(7); for (let i = 0; i < 260; i++) { c.fillStyle = `rgba(185,215,235,${0.25 + R() * 0.45})`; c.fillRect(R() * w, R() * h, 8 + R() * 26, 2); } }, true);
waterT.repeat.set(40, 16);
const waterM = new THREE.MeshStandardMaterial({ color: '#ffffff', map: waterT, vertexColors: true, roughness: 0.3, metalness: 0.05, envMapIntensity: 0.55 });
const WX0 = -170, WX1 = 90, WZ = SHORE_Z + 2, NXs = 200, NZs = 120;
const WG = new THREE.PlaneGeometry(WX1 - WX0, 2 * WZ, NXs, NZs); WG.rotateX(-PI / 2); WG.translate((WX0 + WX1) / 2, 0, 0);
const WPOS = WG.attributes.position, WCOL = new Float32Array(WPOS.count * 3); WG.setAttribute('color', new THREE.BufferAttribute(WCOL, 3));
const WATER = new THREE.Mesh(WG, waterM); WATER.receiveShadow = true; scene.add(WATER);
{ const m2 = new THREE.MeshStandardMaterial({ color: WATER_COL, map: waterT, roughness: 0.18, metalness: 0.1 }); const g = new THREE.PlaneGeometry(1400, 2 * WZ); g.rotateX(-PI / 2);
  // outside the animated patch only (two strips) so they never z-fight with it
  const a = new THREE.Mesh(g, m2); a.scale.x = (WX0 - (-700)) / 1400; a.position.set((WX0 - 700) / 2, -0.02, 0); scene.add(a);
  const b = new THREE.Mesh(g, m2); b.scale.x = (700 - WX1) / 1400; b.position.set((WX1 + 700) / 2, -0.02, 0); scene.add(b); }
// big wave in the hook (travels -x, passes x=0 at tCrack)
const xWave = t => -24 * (t - tCrack);
const aWave = t => 2.8 * ramp(t, tThen - 0.6, tWave) * (1 - ramp(t, tCrack + 2.2, tCrack + 4.0));
function waterH(x, z, t) { const dx = x - xWave(t); let y = aWave(t) * Math.exp(-((dx / (dx < 0 ? 4.5 : 8)) ** 2));
  y += 0.07 * Math.sin(x * 0.31 + t * 1.6) + 0.05 * Math.sin(z * 0.27 - t * 1.3 + x * 0.1); return y; }

// trees + hills
{ const R = rng(102); const pines = [], round = [];
  const ok = (x, z) => !(Math.abs(x) < 9) && !(x > SHORE_X - 30 && x < -95 && z > -40 && z < 30);
  for (let i = 0; i < 1400; i++) { const x = -700 + R() * 1400, z = (R() < 0.5 ? -1 : 1) * (SHORE_Z + 6 + R() * 300); if (ok(x, z)) (R() < 0.6 ? pines : round).push([x, z, 0.9 + R() * 0.9]); }
  for (let i = 0; i < 500; i++) { const x = SHORE_X - 8 - R() * 300, z = (R() - 0.5) * 2 * SHORE_Z; if (ok(x, z)) (R() < 0.6 ? pines : round).push([x, z, 0.9 + R() * 0.9]); }
  instanced(new THREE.ConeGeometry(2.0, 6, 7), L('#2f6e34', { flatShading: true }), pines.map(([x, z, s]) => [x, DECK_Y + 3.4 * s, z, 0, s, s, s]));
  instanced(new THREE.CylinderGeometry(0.2, 0.28, 1.6, 6), L('#5d3f25'), pines.map(([x, z, s]) => [x, DECK_Y + 0.6 * s, z, 0, s, s, s]), false);
  instanced(new THREE.IcosahedronGeometry(2.6, 1), L('#4f9a3a', { flatShading: true }), round.map(([x, z, s]) => [x, DECK_Y + 3.0 * s, z, s * 2, s, s * 1.1, s]));
  const hillM = L('#5c8f4a', { flatShading: true }); const RH = rng(5);
  for (let i = 0; i < 16; i++) { const a = -0.3 + RH() * (PI + 0.6); const r = 430 + RH() * 160; const h = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), hillM);
    h.scale.set(110 + RH() * 80, 50 + RH() * 60, 90 + RH() * 50); const s = i % 2 ? 1 : -1; h.position.set(-Math.cos(a) * r, -10, s * (SHORE_Z + 160 + RH() * 200)); scene.add(h); } }

// ---------------- pontoon sections ----------------
const SECT = [];
const deckM = L('#9c8a6e'), floatM = STD('#59636b', { roughness: 0.5 }), railM = STD('#f2f2f2', { roughness: 0.5 }), hingeM = STD('#2a2d31', { metalness: 0.6 });
const plankT = canvasTex(128, 256, (c, w, h) => { c.fillStyle = '#a8916c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7d6a4c'; c.lineWidth = 3; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true);
const plankM = L('#ffffff', { map: plankT }); plankT.repeat.set(1, 6);
for (let i = 0; i < NS; i++) {
  const zc = -(NS - 1) / 2 * SL + i * SL; const g = new THREE.Group(); g.position.set(0, 0, zc); scene.add(g);
  const add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(DW, 0.4, SL - 0.12), deckM, 0, DECK_Y - 0.2, 0);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(6.4, SL - 0.12), asphaltMat); top.rotation.x = -PI / 2; top.position.y = DECK_Y + 0.01; top.receiveShadow = true; g.add(top);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.0, SL - 0.12), plankM); w.rotation.x = -PI / 2; w.position.set(s * 3.72, DECK_Y + 0.02, 0); w.receiveShadow = true; g.add(w); }
  for (let z = -SL / 2 + 2; z < SL / 2; z += 6) { const ln = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 3), markMat); ln.rotation.x = -PI / 2; ln.position.set(0, DECK_Y + 0.03, z); g.add(ln); }
  for (const s of [-1, 1]) { const f = add(new THREE.CylinderGeometry(0.75, 0.75, SL - 1.0, 14), floatM, s * 2.9, 0.12, 0); f.rotation.x = PI / 2; f.castShadow = false;
    add(new THREE.BoxGeometry(0.07, 0.07, SL - 0.3), railM, s * 4.15, DECK_Y + 0.95, 0, false);
    add(new THREE.BoxGeometry(0.05, 0.05, SL - 0.3), railM, s * 4.15, DECK_Y + 0.5, 0, false);
    for (let z = -SL / 2 + 0.3; z <= SL / 2; z += 2.9) add(new THREE.BoxGeometry(0.08, 0.95, 0.08), railM, s * 4.15, DECK_Y + 0.48, z, false); }
  // hinge plates at the +z end
  for (const x of [-3.4, 0, 3.4]) add(new THREE.BoxGeometry(0.9, 0.12, 0.5), hingeM, x, DECK_Y - 0.05, SL / 2 - 0.05, false);
  SECT.push({ g, zc });
}
const RAFT = SECT[HERO_I].g;
// keeper's hut on a side pontoon of section 5 (+x side, near the gap)
const HUT = new THREE.Group(); SECT[HERO_I - 1].g.add(HUT); HUT.position.set(6.4, 0, 2.2);
{ const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; HUT.add(m); return m; };
  add(new THREE.BoxGeometry(4.2, 0.4, 5.2), deckM, 0, DECK_Y - 0.2, -0.8);
  const f = add(new THREE.CylinderGeometry(0.7, 0.7, 5, 12), floatM, 0.6, 0.12, -0.8); f.rotation.x = PI / 2;
  const hutM = STD('#f4ead2', { roughness: 0.85 }), trimM = STD('#1f6f8b');
  add(new THREE.BoxGeometry(2.6, 0.7, 2.6), hutM, 0.6, DECK_Y + 0.35, -1.6);       // lower walls
  add(new THREE.BoxGeometry(0.15, 1.5, 2.6), hutM, 1.83, DECK_Y + 1.45, -1.6);     // back
  add(new THREE.BoxGeometry(2.6, 1.5, 0.15), hutM, 0.6, DECK_Y + 1.45, -2.83);     // north
  for (const z of [-2.75, -0.45]) add(new THREE.BoxGeometry(0.2, 1.5, 0.2), hutM, -0.63, DECK_Y + 1.45, z);
  add(new THREE.BoxGeometry(2.6, 1.5, 0.15), hutM, 0.6, DECK_Y + 1.45, -0.37).scale.set(1, 1, 1);
  add(new THREE.BoxGeometry(2.9, 0.15, 2.9), trimM, 0.6, DECK_Y + 2.25, -1.6);
  const rf = add(new THREE.ConeGeometry(2.3, 1.2, 4), STD('#d8432f'), 0.6, DECK_Y + 2.9, -1.6); rf.rotation.y = PI / 4;
  const sT = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#1f6f8b'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BRIDGE KEEPER', w / 2, h / 2 + 3, w - 30); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.45), STD('#fff', { map: sT })); sg.position.set(-0.75, DECK_Y + 2.0, -1.6); sg.rotation.y = -PI / 2; HUT.add(sg);
  // life ring on the wall
  const lr = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 8, 20), STD('#ff5722')); lr.position.set(0.6, DECK_Y + 1.2, -0.28); HUT.add(lr); }

// ---------------- water-ski ramp ----------------
const RAMP_X0 = -80, RAMP_X1 = -88, RAMP_H = 2.6;
{ const g = new THREE.Group(); scene.add(g);
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(RAMP_X0 - RAMP_X1, 0); sh.lineTo(RAMP_X0 - RAMP_X1, RAMP_H); sh.lineTo(0, 0.05);
  const geo = new THREE.ExtrudeGeometry(sh, { depth: 7, bevelEnabled: false }); geo.translate(0, 0, -3.5);
  const stT = canvasTex(256, 64, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#ffd000' : '#e53935'; c.fillRect(i * 32, 0, 32, h); } });
  const m = new THREE.Mesh(geo, [STD('#ffd000'), STD('#e53935')]); m.rotation.y = PI; m.position.set(RAMP_X0, -0.3, 0); m.castShadow = m.receiveShadow = true; g.add(m);
  for (const s of [-1, 1]) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 12, 8), STD('#ff7043')); b.position.set(RAMP_X0 + 6, 0.1, s * 6); g.add(b); }
  const sT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#e53935'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WATER SKI', w / 2, h / 2 + 4, w - 30); });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 4.4, 6), STD('#ddd')); pole.position.set(RAMP_X1 + 0.5, 2.0, -4.2); g.add(pole);
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.8), STD('#fff', { map: sT })); sg.position.set(RAMP_X1 + 0.5, 3.8, -4.15); g.add(sg); }
const rampH = x => x > RAMP_X0 ? 0 : x < RAMP_X1 ? -1 : RAMP_H * (RAMP_X0 - x) / (RAMP_X0 - RAMP_X1);

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person({ body = '#1e5aa8', hat = null, stache = false, scale = 1, hair = null }) {
  const g = new THREE.Group(); const arms = [];
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 10), body.isMaterial ? body : STD(body)); b.position.y = 0.85; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.62; g.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  if (stache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.16, 4, 8), STD('#6d4c41')); m.rotation.z = PI / 2; m.position.set(0, -0.06, 0.27); hd.add(m); }
  if (hair) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, PI * 2, 0, PI / 2), STD(hair)); hm.position.y = 0.03; hm.rotation.x = -0.25; hd.add(hm); }
  if (hat === 'cap') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.14, 16), STD('#1f6f8b')); c.position.y = 0.2; hd.add(c); const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), STD('#1f6f8b')); br.position.set(0, 0.15, 0.28); hd.add(br); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.38, 1.25, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), b.material); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth }; return g;
}
const KEEP = person({ body: '#1f6f8b', hat: 'cap', stache: true, scale: 1.05 }); HUT.add(KEEP); KEEP.position.set(-0.3, DECK_Y, -1.5); KEEP.rotation.y = -PI / 2;

// waiting cars + their drivers
const WAITERS = [];
for (const [x, z, h, col, bcol] of [[LANE, 13.5, 0, '#43a047', '#ef6c00'], [LANE, 21, 0, '#fdd835', '#6a1b9a'], [-LANE, -13.5, PI, '#8e24aa', '#00897b'], [-LANE, -21.5, PI, '#ef5350', '#3949ab']]) {
  const c = makeCar(col); placeCar(c, { x, z, h, y: DECK_Y }); c.userData.home = { x, z, h };
  const p = person({ body: bcol, hair: ['#4e342e', '#212121', '#c62828', '#f9a825'][WAITERS.length] }); scene.add(p);
  const sx = x > 0 ? 3.3 : -3.3; p.position.set(sx, DECK_Y, z + (h ? 0.6 : -0.6)); p.rotation.y = x > 0 ? -PI / 2 : PI / 2; p.visible = false;
  WAITERS.push({ c, p, ph: WAITERS.length * 1.7 }); }
for (const s of SECT) s.g.updateMatrixWorld(true);

// swan pedalos + boat hire
const PED_Z = -4.5, JETTY_Z = -9.5, CAR_PX = -111;
const swanBody = STD('#fafafa', { roughness: 0.6 });
function swan(num) { const g = new THREE.Group();
  const hull = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), swanBody); hull.scale.set(1.0, 0.55, 1.5); hull.position.y = 0.15; g.add(hull);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.3, 0.9), STD('#29b6f6')); seat.position.set(0, 0.6, 0.35); g.add(seat);
  for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), swanBody); w.scale.set(0.25, 0.55, 1.1); w.position.set(s * 0.82, 0.55, 0.3); w.rotation.x = -0.35; g.add(w); }
  const curve = new THREE.CatmullRomCurve3([V3(0, 0.5, -0.9), V3(0, 1.3, -1.35), V3(0, 2.2, -1.2), V3(0, 2.55, -1.55)]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.2, 8), swanBody));
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), swanBody); hd.position.set(0, 2.6, -1.65); g.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.45, 10), STD('#ff8f00')); bk.rotation.x = -PI / 2; bk.position.set(0, 2.55, -2.05); g.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), eyeM); e.position.set(s * 0.22, 2.7, -1.82); g.add(e); }
  const nT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#29b6f6'; c.beginPath(); c.arc(64, 64, 60, 0, PI * 2); c.fill(); c.fillStyle = '#fff'; c.font = '900 72px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(num), 64, 68); });
  for (const s of [-1, 1]) { const n = new THREE.Mesh(new THREE.CircleGeometry(0.33, 20), STD('#fff', { map: nT })); n.position.set(s * 1.02, 0.25, 0.4); n.rotation.y = s * PI / 2; g.add(n); }
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); scene.add(g); return g; }
const SWANS = [[CAR_PX - 7.4, 11], [CAR_PX - 3.7, 12], [CAR_PX + 3.7, 14], [CAR_PX + 7.4, 15], [CAR_PX - 11.1, 10]].map(([x, n], i) => { const s = swan(n); s.position.set(x, 0, PED_Z); s.rotation.y = PI; return { s, x, ph: i * 1.3 }; });
const KID = person({ body: '#ffb300', hair: '#6d4c41', scale: 0.62 }); SWANS[2].s.add(KID); KID.position.set(0, 0.45, 0.35); KID.rotation.y = PI;
{ const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const wood = L('#8d6e4f');
  add(new THREE.BoxGeometry(36, 0.25, 2.4), wood, -114, DECK_Y - 0.1, JETTY_Z);
  for (let x = -130; x <= -97; x += 4) for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.14, 0.14, 2.2, 6), wood, x, -0.2, JETTY_Z + s * 1.1);
  const sT = canvasTex(1024, 300, (c, w, h) => { c.fillStyle = '#fff8e1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#1565c0'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16);
    c.fillStyle = '#1565c0'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PEDALO HIRE', w / 2, 100, w - 60);
    c.fillStyle = '#e53935'; c.font = '900 92px Inter'; c.fillText('€5 / 30 MIN', w / 2, 220, w - 60); });
  add(new THREE.PlaneGeometry(6.8, 2.0), STD('#fff', { map: sT, emissive: '#ffffff', emissiveMap: sT, emissiveIntensity: 0.12 }), -111, DECK_Y + 2.9, JETTY_Z - 0.6);
  for (const x of [-114, -108]) add(new THREE.CylinderGeometry(0.1, 0.1, 3.2, 6), STD('#555'), x, DECK_Y + 1.5, JETTY_Z - 0.7);
  // kiosk on the shore
  add(new THREE.BoxGeometry(5, 3, 4), STD('#4fc3f7'), SHORE_X - 4, DECK_Y + 1.5, JETTY_Z);
  const rf = add(new THREE.BoxGeometry(6, 0.3, 5), STD('#e53935'), SHORE_X - 4, DECK_Y + 3.15, JETTY_Z); }

// ducks
const DUCKS = [];
for (let i = 0; i < 5; i++) { const g = new THREE.Group(); const s = i ? 0.6 : 0.9; const col = i ? '#d4b483' : '#8d6e4f';
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8), STD(col)); b.scale.set(0.8, 0.6, 1.2); g.add(b);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 8), STD(i ? '#e0c48d' : '#2e7d32')); h.position.set(0, 0.38, -0.38); g.add(h);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.22, 8), STD('#ff8f00')); bk.rotation.x = -PI / 2; bk.position.set(0, 0.36, -0.66); g.add(bk);
  for (const e of [-1, 1]) { const ey = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 4), eyeM); ey.position.set(e * 0.12, 0.45, -0.55); g.add(ey); }
  g.scale.setScalar(s * 1.3); g.traverse(o => o.isMesh && (o.castShadow = true)); scene.add(g); DUCKS.push(g); }

// ---------------- hero ----------------
const hero = makeCar('#e53935');
const BG = hero.userData.bodyG;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffa000', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const [x, z] of [[-0.82, -2.2], [0.82, -2.2], [-0.78, 2.24], [0.78, 2.24]]) { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.75); s.position.set(x, 0.82, z); BG.add(s); }
// doors (front, hinged at the front edge)
const DOORS = [];
{ const bodyMat = hero.userData.body, glassM = STD('#24313f', { roughness: 0.05, metalness: 0.8 }), innerM = STD('#3b3f45', { roughness: 0.8 });
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(s * 0.95, 0, -0.98); BG.add(piv);
    const low = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.62, 1.2), bodyMat); low.position.set(0, 0.66, 0.6); piv.add(low);
    const inn = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.56, 1.12), innerM); inn.position.set(-s * 0.045, 0.66, 0.6); piv.add(inn);
    const win_ = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.4, 1.0), glassM); win_.position.set(-s * 0.06, 1.17, 0.68); piv.add(win_); piv.userData.win = win_;
    piv.traverse(o => o.isMesh && (o.castShadow = true)); DOORS.push({ piv, s });
    // dark opening behind the door (visible once it is open)
    const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.95), innerM); hole.position.set(s * 0.935, 0.88, -0.38); hole.rotation.y = s * PI / 2; BG.add(hole); } }
// "13" on both sides (appears in the boat hire)
const N13 = [];
{ const nT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.beginPath(); c.arc(128, 128, 120, 0, PI * 2); c.fill(); c.lineWidth = 14; c.strokeStyle = '#1565c0'; c.stroke(); c.fillStyle = '#1565c0'; c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('13', 128, 140); });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.CircleGeometry(0.36, 24), STD('#fff', { map: nT, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.set(s * 1.0, 0.66, 1.0); m.rotation.y = s * PI / 2; BG.add(m); N13.push(m); }
  { const m = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), STD('#fff', { map: nT })); m.position.set(0, 1.07, -1.55); m.rotation.set(-PI / 2 - 0.1, 0, PI); m.scale.setScalar(1.2); BG.add(m); N13.push(m); } }
// sunroof + mast + yard + towel sail
const SAIL = new THREE.Group(); BG.add(SAIL); SAIL.position.set(0, 1.6, 0.1);
const sunroof = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.55), STD('#15191e')); sunroof.rotation.x = -PI / 2; sunroof.position.set(0, 1.652, 0.1); BG.add(sunroof);
const MAST = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1, 8), STD('#8d6e4f')); MAST.geometry.translate(0, 0.5, 0); SAIL.add(MAST);
const YARD = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 8), STD('#8d6e4f')); YARD.rotation.z = PI / 2; SAIL.add(YARD);
const towelT = canvasTex(256, 256, (c, w, h) => { const cols = ['#e53935', '#ffffff', '#ffb300', '#ffffff', '#00acc1', '#ffffff', '#e53935', '#ffffff', '#ffb300']; const bw = w / cols.length; cols.forEach((cl, i) => { c.fillStyle = cl; c.fillRect(i * bw, 0, bw + 1, h); });
  c.fillStyle = '#ffeb3b'; c.beginPath(); c.arc(w / 2, h / 2, 46, 0, PI * 2); c.fill(); c.strokeStyle = '#ff9800'; c.lineWidth = 8; c.stroke();
  c.fillStyle = '#5d4037'; c.beginPath(); c.arc(w / 2 - 16, h / 2 - 8, 6, 0, PI * 2); c.arc(w / 2 + 16, h / 2 - 8, 6, 0, PI * 2); c.fill(); c.lineWidth = 6; c.strokeStyle = '#5d4037'; c.beginPath(); c.arc(w / 2, h / 2 + 4, 20, 0.2, PI - 0.2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.9)'; for (let x = 0; x < w; x += 12) { c.fillRect(x, 0, 6, 8); c.fillRect(x, h - 8, 6, 8); } });
const TW = 2.6, TH = 2.0;
const TOWEL_G = new THREE.PlaneGeometry(TW, TH, 12, 8); TOWEL_G.translate(0, -TH / 2, 0);
const TOWEL0 = TOWEL_G.attributes.position.array.slice();
const TOWEL = new THREE.Mesh(TOWEL_G, STD('#ffffff', { map: towelT, side: THREE.DoubleSide, roughness: 0.9 })); TOWEL.castShadow = true; SAIL.add(TOWEL);
// the sailor's hat (flies from the keeper to your roof)
const HAT = new THREE.Group(); scene.add(HAT);
{ const w = STD('#ffffff', { roughness: 0.6 }); const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 10, 0, PI * 2, 0, PI / 2), w); dome.scale.y = 0.75; HAT.add(dome);
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.1, 8, 24), w); brim.rotation.x = PI / 2; brim.position.y = 0.05; brim.scale.z = 0.8; HAT.add(brim);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.425, 0.425, 0.1, 24, 1, true), STD('#1565c0')); band.position.y = 0.1; HAT.add(band);
  HAT.traverse(o => o.isMesh && (o.castShadow = true)); }
// puffs
const POOL = Array.from({ length: 110 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
// hero along the bridge before the break (world z)
const hz0 = mono([[0, 62], [tFloating, 20], [tWave, 4], [tCrack - 0.1, 0.0], [REW, 0.0]]);
// raft drift (hook): moves -x, then turns so the car faces the road (+x)
const rxH = mono([[0, 0], [tCrack + 0.1, 0], [tBreaks + 0.2, -2.5], [tDrifts + 0.3, -9.5], [REW, -14]]);
const ryH = mono([[0, 0], [tDrifts + 0.3, 0], [S('hook2').end - 0.2, -PI / 2], [REW, -PI / 2 - 0.02]]);
// wrong: paddle steamer to the ramp (x of the raft centre)
const rxW = mono([[REW, -14], [tSpin, -14.6], [tPush, -18], [tPaddle, -27], [tFaster, -36], [tUp, -60], [tRamp + 0.1, -77], [tWhoosh, -RAMP_X1 * -1 - 0.2]]);
const tLaunch = tWhoosh, tLand = tSplash + 0.05;
// right: sail back
const rxR = mono([[tRew1, -14], [tSailing, -14], [tWith4 - 0.3, -9.6], [tClick - 0.6, -0.4], [tClick, 0]]);
const ryR = mono([[tRew1, -PI / 2 - 0.02], [tBreeze, -PI / 2], [tWith4 - 0.3, -0.04], [tClick - 0.6, 0], [TOTAL, 0]]);
function raftPose(t) { // x, yaw, y (deck centre lift), pitch
  if (t < REW + 0.001) return { x: rxH(t), z: 0, yaw: ryH(t), y: 0, pitch: 0 };
  if (!isRight(t)) { if (t < tLaunch) { const x = rxW(t); const h = Math.max(0, rampH(x)); return { x, z: 0, yaw: -PI / 2, y: h, pitch: h > 0.01 ? -Math.atan(RAMP_H / (RAMP_X0 - RAMP_X1)) : 0 }; }
    const u = clamp((t - tLaunch) / 0.8); const x = lerp(RAMP_X1, -93, u); const y = RAMP_H + 1.6 * Math.sin(PI * u) * (1 - u) - (RAMP_H + 0.1) * easeIn(u);
    return { x, z: 0.8 * u, yaw: -PI / 2 + 0.2 * u, y: Math.max(-0.1, y), pitch: lerp(-0.29, 0.45, clamp(u * 1.3)) * (1 - 0.6 * clamp((t - tLaunch - 0.8) / 1.5)) }; }
  return { x: rxR(t), z: 0, yaw: ryR(t), y: 0, pitch: 0 };
}
// hero in the air (wrong): from the ramp end to the pedalo slot
const P_LAUNCH = V3(RAMP_X1 - 0.2, DECK_Y + RAMP_H - 0.3, 1.6), P_LAND = V3(CAR_PX, -0.5, PED_Z);

// ---------------- camera ----------------
let CARW = V3(0, 1, 0), RAFTW = V3();
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const CW = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const RW = (off, look, fov = 40) => () => [RAFTW.clone().add(V3(...off)), RAFTW.clone().add(V3(...look)), fov];
const LH = (p, fov = 40) => () => [V3(...p), CARW.clone(), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, Ac([46, 30, 118], [0, 0, 28], 46)],
  [tRoad - 0.15, Ac([42, 28, 110], [0, 0, 18], 46)],
  ...cut(tRoad - 0.1, CW([-3.5, 8.5, 24], [0, 0, -40], 46)),
  [tOn - 0.15, CW([-3.5, 8.0, 22], [0, 0, -40], 46)],
  ...cut(tOn - 0.1, LH([13, 3.4, 2], 40)),
  [tThen - 0.15, LH([13, 3.4, 1], 40)],
  ...cut(tThen - 0.1, Ac([-15, 6.5, 10], [12, 0.8, -2], 46)),
  [tCrack - 0.15, Ac([-14, 6.2, 9], [8, 0.8, -1], 46)],
  ...cut(tCrack - 0.1, RW([11, 4.0, 15], [0.5, 0.8, 3], 44)),
  [tPiece - 0.1, RW([10.5, 4.2, 14.5], [0.5, 0.8, 3], 44)],
  ...cut(tPiece - 0.05, Ac([-4, 58, 24], [-7, 0, 0], 44)),
  [tWith - 0.15, Ac([-6, 56, 22], [-9, 0, 0], 44)],
  ...cut(tWith - 0.1, CW([-8, 4.5, 12], [0, 0.6, 0], 42)),
  [S('hook2').end + 0.6, CW([-7, 4.2, 10.5], [0, 0.6, 0], 42)],
  // wrong
  ...cut(S('wrong1').start - 0.1, CW([9.5, 2.9, -3.2], [0, 0.9, 0], 42)),
  [tFull - 0.1, CW([9.0, 2.8, -3.0], [0, 0.9, 0], 42)],
  ...cut(tBad - 0.1, RW([3, 7, 24], [-5, 0.5, 0], 44)),
  [tLike - 0.2, RW([3, 6.5, 22], [-5, 0.5, 0], 44)],
  ...cut(tLike - 0.15, CW([-1, 3.6, 10.5], [-0.8, 0.2, 0], 42)),
  [S('wrong2').end + 0.3, CW([-1.2, 3.6, 10.0], [-0.8, 0.2, 0], 42)],
  ...cut(tFaster - 0.1, RW([16, 10, 16], [-6, 0.5, 0], 44)),
  [tUp - 0.1, RW([16, 10, 15], [-8, 0.5, 0], 44)],
  ...cut(tUp - 0.05, LH([-90, 5.5, 26], 42)),
  [tWhoosh - 0.05, LH([-91, 5.5, 26], 42)],
  ...cut(tWhoosh, LH([-97, 6.5, 22], 44)),
  [tSplash + 0.3, LH([-99, 6.5, 22], 44)],
  ...cut(tInto - 0.1, Ac([CAR_PX + 1.0, 5.0, 19], [CAR_PX, 1.0, -5], 42)),
  [tRew0, Ac([CAR_PX + 0.8, 4.6, 16.5], [CAR_PX, 1.0, -5], 42)],
  // right
  ...cut(tRew1, CW([9.0, 3.1, -4.5], [0, 0.9, 0], 42)),
  [tHazard - 0.1, CW([8.6, 3.0, -4.0], [0, 0.9, 0], 42)],
  ...cut(tDoors - 0.3, CW([10.5, 4.6, 1.5], [0, 1.4, 0], 44)),
  [tHoist - 0.1, CW([11, 5.0, 2], [0, 1.8, 0], 44)],
  [tNow - 0.1, CW([12, 5.6, 6], [0, 2.4, 0], 46)],
  ...cut(tNow - 0.05, CW([10, 4.5, 11], [0, 2.3, 0], 46)),
  [S('right3').end + 0.3, CW([9.5, 4.5, 10.5], [0, 2.3, 0], 46)],
  ...cut(t4 - 0.05, Ac([-32, 20, 40], [-7, 0, 0], 44)),
  [tWith4 - 0.1, Ac([-30, 19, 38], [-5, 0, 0], 44)],
  ...cut(tWith4 - 0.05, RW([-15, 3.6, 9], [-4.5, 0.6, 0], 40)),
  [tClick - 0.4, RW([-14.5, 3.6, 8.5], [-4, 0.6, 0], 40)],
  ...cut(tClick - 0.35, Ac([15, 13, 22], [0, 0.6, 0], 44)),
  [S('right5').end + 0.3, Ac([14, 12.5, 21], [0, 0.6, 0], 44)],
  ...cut(t6 - 0.05, Ac([-8.5, 4.2, -3.5], [2.5, 1.4, 13], 44)),
  [tKeeper - 0.2, Ac([-8.5, 4.0, -3], [2.5, 1.4, 12], 44)],
  ...cut(tKeeper - 0.15, Ac([-6.0, 5.4, 4.5], [4.0, 2.0, -7.5], 42)),
  [tHat + 0.4, Ac([-6.0, 5.2, 5.0], [2.0, 1.6, -1.5], 42)],
  ...cut(tExam - 0.25, CW([5.5, 3.0, -9.0], [0, 1.6, 0], 42)),
  [TOTAL, CW([7.0, 3.4, -8.0], [0, 1.6, 0], 42)],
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
const _p = WPOS.array;
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- water surface ----
  for (let i = 0; i < WPOS.count; i++) { const x = _p[i * 3], z = _p[i * 3 + 2]; const y = waterH(x, z, t); _p[i * 3 + 1] = y;
    const f = 0.9 * clamp((y - 2.1) / 0.6), dk = 0.55 * clamp(y / 2.2) * (1 - f); WCOL[i * 3] = lerp(WATER_COL.r * (1 - dk), 1, f); WCOL[i * 3 + 1] = lerp(WATER_COL.g * (1 - dk * 0.5), 1, f); WCOL[i * 3 + 2] = lerp(WATER_COL.b * (1 - dk * 0.35), 1, f); }
  WPOS.needsUpdate = true; WG.attributes.color.needsUpdate = true; WG.computeVertexNormals();
  // ---- sections ----
  SECT.forEach((s, i) => { if (i === HERO_I) return; const y = waterH(0, s.zc, t); const sl = (waterH(1, s.zc, t) - waterH(-1, s.zc, t)) / 2; s.g.position.set(0, y - 0.04, s.zc); s.g.rotation.set(0, 0, Math.atan(sl) * 0.5); s.g.updateMatrixWorld(true); });
  const rp = raftPose(t);
  const wy = rp.y > 0.01 ? 0 : waterH(rp.x, rp.z, t);
  RAFT.position.set(rp.x, (rp.y > 0.01 ? rp.y : wy - 0.04) + (rp.y > 0.01 ? -0.3 : 0), rp.z);
  RAFT.rotation.set(rp.pitch, rp.yaw, 0.02 * Math.sin(t * 1.4), 'YXZ'); RAFT.updateMatrixWorld(true);
  RAFTW = RAFT.position.clone();
  const crackJ = Math.abs(t - tCrack) < 0.35 ? 0.06 * Math.sin((t - tCrack) * 50) * (1 - Math.abs(t - tCrack) / 0.35) : 0;
  if (right && Math.abs(t - tClick) < 0.3) RAFT.position.y += 0.04 * Math.sin((t - tClick) * 40);
  RAFT.position.y += crackJ; RAFT.updateMatrixWorld(true);
  // ---- hero ----
  const inAir = !right && t >= tLaunch && t > REW;
  if (t < REW + 0.001 && hz0(t) > SL / 2 - 0.5) { // still on the bridge before the raft
    const z = hz0(t); const y = waterH(0, z, t); placeCar(hero, { x: LANE, z, h: 0, y: y + DECK_Y - 0.04 });
  } else if (!inAir) { const lz = t < REW + 0.001 ? hz0(t) : 0; const P = RAFT.localToWorld(V3(LANE, DECK_Y, lz)); placeCar(hero, { x: P.x, z: P.z, h: rp.yaw, y: P.y, pitch: rp.pitch });
    if (!right && t > tFull - 0.05) { const sp = (t - tFull) * 18; hero.userData.wheels.forEach(w => w.rotation.x = -sp * (1 + clamp((t - tFull) / 3) * 1.5)); }
  } else { const u = clamp((t - tLaunch) / (tLand - tLaunch)); const P = P_LAUNCH.clone().lerp(P_LAND, u); P.y = lerp(P_LAUNCH.y, P_LAND.y, u) + 7.5 * Math.sin(PI * u) * 1.0;
    const bob = u >= 1 ? 0.06 * Math.sin(t * 2.2) : 0; const dip = u >= 1 ? -0.18 * Math.exp(-(t - tLand) * 3) * Math.sin((t - tLand) * 9) : 0;
    hero.position.set(P.x, P.y + bob + dip, P.z); hero.rotation.set(u < 1 ? -0.4 * Math.sin(PI * u) : 0.03 * Math.sin(t * 1.7), -PI / 2 - (PI / 2) * ease(u), u < 1 ? 0.3 * Math.sin(PI * u * 2) : 0.03 * Math.sin(t * 1.3), 'YXZ'); hero.userData.prev = null;
    hero.userData.wheels.forEach(w => w.rotation.x = -t * 20 * (1 - clamp((t - tLand) / 1))); }
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  // hazards
  const hzOn = right && t > tHazard - 0.05; blink(hero, t, hzOn, hzOn); hzM.opacity = hzOn && Math.floor(t * 2.6) % 2 === 0 ? 0.9 : 0;
  // doors + sail
  const dOpen = right ? ramp(t, tDoors - 0.25, tDoors + 0.45) * 1.25 * (1 - ramp(t, tSlots - 0.2, tSlots + 0.5)) : 0;
  DOORS.forEach(({ piv, s }) => { piv.rotation.y = s * dOpen; piv.userData.win.visible = dOpen > 0.05; });
  const hoist = right ? ramp(t, tHoist - 0.1, tTowel + 0.35) : 0;
  const mastL = 3.2 * ramp(t, tHoist - 0.2, tHoist + 0.35);
  SAIL.visible = right && t > tHoist - 0.2; sunroof.visible = SAIL.visible;
  MAST.scale.y = Math.max(0.01, mastL); YARD.position.y = Math.max(0.05, mastL - 0.1); TOWEL.position.y = YARD.position.y;
  { const wind = right ? (t < t4 ? ramp(t, tTowel, tSailing) : 1 - 0.6 * ramp(t, tClick - 0.8, tClick)) : 0; const pa = TOWEL_G.attributes.position;
    for (let i = 0; i < pa.count; i++) { const x0 = TOWEL0[i * 3], y0 = TOWEL0[i * 3 + 1]; const v = -y0 / TH, u = x0 / (TW / 2);
      pa.setY(i, -(-y0) * hoist); pa.setZ(i, -(0.55 * wind * (1 - u * u) * Math.sin(PI * clamp(v * 0.9 + 0.1)) + 0.04 * Math.sin(x0 * 3 + t * 6) * v) * hoist); }
    pa.needsUpdate = true; TOWEL_G.computeVertexNormals(); TOWEL.visible = hoist > 0.02; }
  N13.forEach((m, mi) => { const k = !right && t > tPedalo - 0.4 ? back((t - (tPedalo - 0.4)) / 0.35) : 0; m.visible = k > 0.01; m.scale.setScalar(Math.max(0.01, k)); });
  // ---- spray ----
  if (!right && t > tFull - 0.1 && t < tLaunch) { const k = clamp((t - tFull) / 1.0) * (t > tSpin - 0.4 ? 1.4 : 0.6);
    for (let n = 0; n < 16; n++) { const ph = (t * 2.2 + n / 16) % 1; const side = n % 2 ? 1 : -1; const P = hero.localToWorld(V3(side * 0.85, 0.35 + ph * 1.6 * k, 1.7 + ph * 3.2 * k));
      puff(P, 0.5 + ph * 1.3, 0.75 * (1 - ph) * clamp(k), '#e8f4ff'); }
    if (t > tPush - 0.3) { const sp = clamp((t - tPush) / 2.5); for (let n = 0; n < 14; n++) { const ph = (t * 1.6 + n / 14) % 1; const side = n % 2 ? 1 : -1;
        puff(V3(RAFTW.x + 6.5 * 0 - 6.4 - ph * 1.0, 0.3 + ph * 0.8 * sp, side * (4.6 + ph * 3.5)), 1.0 + ph * 1.6, 0.7 * (1 - ph) * sp, '#ffffff');
        puff(V3(RAFTW.x + 6.5 + ph * 16 * sp, 0.15, side * (1.5 + ph * 2.5)), 1.2 + ph * 2, 0.5 * (1 - ph) * sp, '#ffffff'); } } }
  { const d = t - tLand; if (!right && d > -0.03 && d < 1.4 && t > REW) for (let k = 0; k < 30; k++) { const ph = clamp(d * 1.1 - hash(k) * 0.12); const dir = V3((hash(k + 3) - 0.5) * 1.6, 0.8 + hash(k + 5) * 1.4, (hash(k + 7) - 0.3) * 1.6).normalize();
      const P = P_LAND.clone().add(V3(0, 0.4, 0)).addScaledVector(dir, 1.2 + ph * 4.5); P.y -= 3.5 * ph * ph; puff(P, 2.2 + ph * 2.6, Math.pow(1 - ph, 0.5), k % 3 ? '#ffffff' : '#cfeeff'); } }
  { const d = t - (tLaunch + 0.8); if (!right && d > -0.03 && d < 1.2 && t > REW) for (let k = 0; k < 12; k++) { const ph = clamp(d * 1.4 - hash(k + 40) * 0.15); const dir = V3(hash(k + 43) - 0.5, 0.6 + hash(k + 45) * 0.9, hash(k + 47) - 0.5).normalize();
      puff(V3(-93, 0.5, 0.8).addScaledVector(dir, 1.5 + ph * 3.5), 1.4 + ph * 2, 0.8 * (1 - ph), '#ffffff'); } }
  if (Math.abs(t - tCrack - 0.3) < 0.6 && t < REW) for (let k = 0; k < 10; k++) { const ph = clamp((t - tCrack + 0.1) * 1.2 - hash(k) * 0.2); puff(V3((hash(k + 1) - 0.5) * 8, 0.6 + ph * 2.5, SL / 2 + (hash(k + 2) - 0.5) * 1), 0.8 + ph * 1.5, 0.8 * (1 - ph) * (ph > 0 ? 1 : 0), '#ffffff'); }
  // ---- keeper + hat ----
  { const A = KEEP.userData.arms; const alarm = !right && t > tCrack && t < S('wrong1').start; const wave = right && t > tHonk - 0.3 && t < tGives - 0.3; const thr = right ? ramp(t, tGives - 0.4, tGives + 0.05) : 0;
    A[1].rotation.set(0, 0, alarm ? 2.7 + 0.3 * Math.sin(t * 10) : wave ? 2.6 + 0.35 * Math.sin(t * 8) : lerp(0.1, 2.5, thr) * (1 - ramp(t, tGives + 0.1, tGives + 0.6)) + 0.1);
    A[0].rotation.set(0, 0, alarm ? -(2.7 + 0.3 * Math.sin(t * 10 + 1)) : -0.12); KEEP.userData.mouth.scale.set(1, alarm || wave ? 1.8 : 1, 1); KEEP.updateMatrixWorld(true); }
  { const tg = hero.localToWorld(V3(0.0, 1.65, 0.75)); const t0 = tGives, t1 = tHat - 0.05; HAT.visible = right && t > t0 - 0.6;
    if (HAT.visible) { const hand = KEEP.userData.arms[1].localToWorld(V3(0, -0.66, 0)); if (t < t0) { HAT.position.copy(hand).add(V3(0, 0.1, 0)); HAT.rotation.set(0, 0, 0); HAT.scale.setScalar(0.9); }
      else { const u = clamp((t - t0) / (t1 - t0)); const p = hand.lerp(tg, u); p.y += 3.0 * Math.sin(PI * u); HAT.position.copy(p); HAT.rotation.set(0, u * PI * 3, 0.4 * Math.sin(PI * u)); HAT.scale.setScalar(lerp(0.9, 1.0, u) * (u >= 1 ? 1 + 0.25 * Math.max(0, 1 - (t - t1) / 0.3) * Math.sin((t - t1) * 30) : 1));
        if (u >= 1) { HAT.position.copy(tg); HAT.quaternion.copy(hero.quaternion); } } } }
  // ---- waiting drivers ----
  const hzNow = t < REW + 0.001 ? hz0(t) : 0;
  WAITERS.forEach(({ c, p, ph }, wi) => { p.visible = t > tWhat - 0.2; const hm = c.userData.home;
    const z = hm.h ? hm.z - 3.2 * Math.max(0, tCrack + 0.8 - t) : Math.max(hm.z, hzNow + (wi ? 17 : 9));
    const yy = waterH(0, z, t) - 0.04; placeCar(c, { x: hm.x, z, h: hm.h, y: yy + DECK_Y }); p.position.y = yy + DECK_Y;
    const cheer = right && t > tHonk - 0.3; const A = p.userData.arms; A[1].rotation.z = cheer ? 2.6 + 0.4 * Math.sin(t * 9 + ph) : 0.1; A[0].rotation.z = cheer ? -(2.6 + 0.4 * Math.sin(t * 9 + ph + 1)) : -0.1;
    p.userData.mouth.scale.set(1, cheer ? 1.8 : 1, 1); p.position.y += cheer ? 0.12 * Math.abs(Math.sin(t * 5 + ph)) : 0;
    const flash = right && t > tHonk - 0.1 && t < tCheer + 0.6 && Math.floor(t * 6 + ph) % 2 === 0; c.userData.hl.emissiveIntensity = flash ? 3 : 0.3; });
  // ---- swans + kid ----
  SWANS.forEach(({ s, x, ph }) => { s.position.y = waterH(x, PED_Z, t) - 0.1 + 0.05 * Math.sin(t * 2 + ph); s.rotation.z = 0.04 * Math.sin(t * 1.5 + ph); });
  { const A = KID.userData.arms; const w = !right && t > tInto; A[1].rotation.z = w ? 2.6 + 0.4 * Math.sin(t * 8) : 0.2; A[0].rotation.z = -0.2; KID.userData.mouth.scale.set(1, w ? 1.8 : 1, 1); }
  // ---- ducks (raft-local, right4/5) ----
  DUCKS.forEach((d, i) => { d.visible = right && t > t4 - 0.3 && t < t6; if (!d.visible) return; const P = RAFT.localToWorld(V3(-6.3 - (i % 2) * 0.5, 0, -3.2 + i * 1.7));
    d.position.set(P.x, waterH(P.x, P.z, t) + 0.12 + 0.04 * Math.sin(t * 6 + i), P.z); d.rotation.set(0, ryR(t) + PI - 0.5 + 0.15 * Math.sin(t * 3 + i), 0.05 * Math.sin(t * 7 + i)); });
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (!right && Math.abs(t - tCrack) < 0.3 && t < REW) ? 0.08 : (!right && Math.abs(t - tLand) < 0.3 && t > REW) ? 0.07 : (right && Math.abs(t - tClick) < 0.25) ? 0.05 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 1.2, 0))), keep: project(KEEP.localToWorld(V3(0, 2.3, 0))), kid: project(KID.localToWorld(V3(0, 2.4, 0))) };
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
  if (t < S('hook2').start) { P_('SUNNY DAY AT THE LAKE', '#0288d1', tSunny - 0.1, tRoad - 0.2, 50); P_('A FLOATING BRIDGE', '#0288d1', tFloating - 0.15, S('hook1').end + 0.3, 52); }
  if (!right) {
    P_('BIG WAVE!', '#e65100', tWave - 0.25, tCrack - 0.1, 58, iconWarn);
    floatText('CRACK!', W / 2, 760, t, tCrack - 0.05, tPiece + 0.3, 140, YEL, -0.08);
    P_('YOUR LANE: ADRIFT', RED, tBreaks - 0.1, tWhat - 0.25, 52, iconWarn);
    P_('...WITH YOU ON IT', RED, tWith - 0.1, tWhat - 0.25, 50, null, 520);
    P_('BACK TO THE ROAD!', RED, tBack - 0.1, tFull - 0.1, 54);
    P_('FULL THROTTLE!', RED, tFull - 0.1, tBad - 0.15, 56);
    P_('WHEELS SPIN ON WET PLANKS', RED, tWheels - 0.1, tPush - 0.15, 46);
    P_('THE RAFT GOES THE OTHER WAY', RED, tPush - 0.1, tLike - 0.15, 44);
    P_('PADDLE STEAMER', RED, tLike - 0.1, tUp - 0.15, 56);
    P_('WATER-SKI RAMP', RED, tUp - 0.1, tWhoosh - 0.15, 54);
    floatText('WHOOSH!', W / 2 - 80, 720, t, tWhoosh - 0.05, tSplash - 0.1, 120, YEL, -0.1);
    floatText('SPLASH!', W / 2 + 80, 820, t, tSplash - 0.05, tSplash + 0.9, 140, YEL, 0.08);
    P_('INTO THE BOAT HIRE', RED, tInto - 0.15, tNow3 - 0.1, 52);
    P_('PEDALO No. 13', RED, tNow3 - 0.1, tRew0 - 0.05, 58);
  } else {
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tEngine - 0.15, 56, iconCheck);
    P_('ENGINE OFF', GREEN, tEngine - 0.1, tHazard - 0.15, 56, iconCheck);
    P_('HAZARD LIGHTS', GREEN, tHazard - 0.1, t3 - 0.1, 56, iconCheck);
    P_('OPEN BOTH DOORS', GREEN, tDoors - 0.2, tHoist - 0.15, 54, iconCheck);
    P_('HOIST YOUR BEACH TOWEL', GREEN, tHoist - 0.1, tNow - 0.15, 48, iconCheck);
    P_('NOW YOU\'RE A SAILING BOAT', GREEN, tNow - 0.1, t4 - 0.1, 46, iconHeart);
    P_('THE BREEZE TAKES YOU BACK', GREEN, tBreeze - 0.15, tWith4 - 0.15, 46, iconCheck);
    P_('WITH A FAMILY OF DUCKS', GREEN, tWith4 - 0.1, tClick - 0.4, 48, iconHeart);
    floatText('CLICK!', W / 2, 760, t, tClick - 0.05, tClick + 0.9, 140, YEL, -0.06);
    P_('BACK IN THE BRIDGE', GREEN, tSlots - 0.1, t6 - 0.1, 54, iconCheck);
    floatText('HONK! HONK!', W / 2, 760, t, tHonk - 0.05, tCheer + 0.6, 100, YEL, -0.06);
    bubble('AHOY, CAPTAIN!', screen.keep, tKeeper - 0.1, tHat + 0.3, 46);
    P_('A LITTLE SAILOR\'S HAT', GREEN, tHat - 0.25, tExam - 0.2, 48, iconHeart);
  }
}
window.dbg = { hero, RAFT };
start(update, hud);
