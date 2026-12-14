// Episode 110: a shortcut through the old railway yard – you stop on the big round bridge (a locomotive turntable) to check
// the map. A bell rings, the turntable starts to turn, and a steam train comes puffing straight at you.
// wrong: get off, full throttle -> the bridge is still turning: wrong track, you shoot into the engine shed, stall No. 7 ->
//        clunk, the doors close -> next morning you're an exhibit in the railway museum: OLD CAR – DO NOT TOUCH
// right: stay on the bridge, handbrake, hazard lights -> the train sees your blinkers, stops and waits (puff, puff) ->
//        one full turn, wheee, the keeper waves from his hut -> the bridge stops exactly at your road, clunk -> you roll off,
//        the train toots twice and blows a perfect smoke ring that settles over your roof like a halo
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, topExtrude, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass, ring as hudRing, grassTex,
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
const tShort = WT('hook1', 'shortcut'), tYou1 = WT('hook1', 'You'), tBridge1 = WT('hook1', 'bridge'), tCheck = WT('hook1', 'check');
const tBell = WT('hook2', 'bell'), tBridgeH = WT('hook2', 'bridge'), tTurn = WT('hook2', 'turn'), tAndH = WT('hook2', 'And'), tSteam = WT('hook2', 'steam'), tStraight = WT('hook2', 'straight'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tBut = WT('wrong2', 'But'), tStill = WT('wrong2', 'still'), tWrong = WT('wrong2', 'Wrong'), tShoot = WT('wrong2', 'shoot'), tEngine = WT('wrong2', 'engine'), tStall = WT('wrong2', 'Stall'), tSeven = WT('wrong2', 'seven');
const tClunkW = WT('wrong3', 'Clunk'), tDoors = WT('wrong3', 'doors'), tNext = WT('wrong3', 'Next'), tMuseum = WT('wrong3', 'museum'), tSign = WT('wrong3', 'Sign'), tTouch = WT('wrong3', 'touch');
const tStay = WT('right2', 'Stay'), tHand = WT('right2', 'Handbrake'), tHaz = WT('right2', 'Hazard');
const t3 = S('right3').start, tSees = WT('right3', 'sees'), tBlinkers = WT('right3', 'blinkers'), tStops = WT('right3', 'stops'), tWaits = WT('right3', 'waits'), tPuff1 = WT('right3', 'Puff', 0), tPuff2 = WT('right3', 'Puff', 1);
const t4 = S('right4').start, tWhee = WT('right4', 'Wheee'), tKeeper = WT('right4', 'keeper'), tWaves = WT('right4', 'waves'), tHut = WT('right4', 'hut');
const t5 = S('right5').start, tExactly = WT('right5', 'exactly'), tRoad = WT('right5', 'road'), tClunkR = WT('right5', 'Clunk');
const t6 = S('right6').start, tRoll = WT('right6', 'roll'), tTrain6 = WT('right6', 'train'), tToots = WT('right6', 'toots'), tAnd6 = WT('right6', 'And'), tBlows = WT('right6', 'blows'), tRing = WT('right6', 'ring'), tOver = WT('right6', 'over'), tRoof = WT('right6', 'roof');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world layout ----------------
const RP = 13.4, DL = 12.9, PIT = -1.5;           // pit radius, half deck length, pit floor
const RF = 30, RB = 50, NST = 9, DPHI = 0.2;       // roundhouse front/back radius, stalls, angle step
const phiK = k => (k - 5) * DPHI;                   // stall k direction angle (deck theta that aligns the -z end with it)
const dirK = k => V3(-Math.sin(phiK(k)), 0, -Math.cos(phiK(k)));
const PHI7 = phiK(7);
scene.background = new THREE.Color('#a9c6e2');
scene.fog.color.set('#d9d2c4'); scene.fog.near = 220; scene.fog.far = 900;
hemi.groundColor.set('#8a7c62');

// ground with the pit hole
const gravelT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); const R = rng(11); for (let i = 0; i < 7000; i++) { const v = 170 + R() * 85 | 0; c.fillStyle = `rgb(${v},${v - 6},${v - 16})`; c.fillRect(R() * w, R() * h, 2 + R() * 3, 2 + R() * 3); } }, true);
{ const sh = new THREE.Shape(); const B = 1600; sh.moveTo(-B, -B); sh.lineTo(B, -B); sh.lineTo(B, B); sh.lineTo(-B, B); sh.lineTo(-B, -B);
  const hole = new THREE.Path(); hole.absarc(0, 0, RP, 0, PI * 2, true); sh.holes.push(hole);
  const g = new THREE.ShapeGeometry(sh, 64); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 9, p.getZ(i) / 9);
  const m = new THREE.Mesh(g, L('#b2a58c', { map: gravelT })); m.receiveShadow = true; scene.add(m); }
// grass beyond the yard
{ const sh = new THREE.Shape(); const B = 1600; sh.moveTo(-B, -B); sh.lineTo(B, -B); sh.lineTo(B, B); sh.lineTo(-B, B); sh.lineTo(-B, -B);
  const hole = new THREE.Path(); hole.absarc(0, 0, 120, 0, PI * 2, true); sh.holes.push(hole);
  const g = new THREE.ShapeGeometry(sh, 64); g.rotateX(-PI / 2); const uv = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 18, p.getZ(i) / 18);
  const m = new THREE.Mesh(g, L('#93b85a', { map: grassTex, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })); m.position.y = 0.02; m.receiveShadow = true; scene.add(m); }
// pit
{ const wallT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#9a8f80'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7c7266'; c.lineWidth = 2; for (let y = 0; y < h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 16 % 2) * 16; x < w; x += 32) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 16); c.stroke(); } } }, true);
  wallT.repeat.set(18, 1);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(RP, RP, -PIT, 64, 1, true), L('#ffffff', { map: wallT, side: THREE.BackSide })); wall.position.y = PIT / 2; wall.receiveShadow = true; scene.add(wall);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(RP, 64), L('#6e665a', { map: gravelT })); fl.rotation.x = -PI / 2; fl.position.y = PIT; fl.receiveShadow = true; scene.add(fl);
  const rail = new THREE.Mesh(new THREE.TorusGeometry(12.5, 0.09, 6, 96), STD('#8a8f96', { metalness: 0.7, roughness: 0.35 })); rail.rotation.x = -PI / 2; rail.position.y = PIT + 0.15; scene.add(rail);
  const coping = new THREE.Mesh(new THREE.TorusGeometry(RP + 0.15, 0.22, 6, 96), L('#c9c0b0')); coping.rotation.x = -PI / 2; coping.position.y = 0.02; coping.scale.z = 0.4; coping.receiveShadow = true; scene.add(coping);
  const piv = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.8, -PIT, 20), L('#8d8579')); piv.position.y = PIT / 2; scene.add(piv); }

// rails helper (straight track from a to b on the ground)
const railM = STD('#9aa0a8', { metalness: 0.75, roughness: 0.3 }), sleeperM = L('#5b4632');
const sleepers = [], railSegs = [];
function track(ax, az, bx, bz, y = 0.02) {
  const dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), h = Math.atan2(dx, dz);
  for (let s = 0.4; s < len; s += 0.75) sleepers.push([ax + dx * s / len, y + 0.07, az + dz * s / len, h]);
  for (const o of [-0.72, 0.72]) railSegs.push({ x: (ax + bx) / 2 + Math.cos(h) * o, z: (az + bz) / 2 - Math.sin(h) * o, len, h, y });
}
track(0, RP + 0.1, 0, 520);                                  // lead track (+z) where the steam train comes from
for (let k = 1; k <= NST; k++) { const d = dirK(k); track(d.x * (RP + 0.1), d.z * (RP + 0.1), d.x * (RB - 1), d.z * (RB - 1)); }
for (const x of [22, 30, -24, -32]) track(x, 40, x, 400);     // sidings
{ const sg = new THREE.BoxGeometry(2.6, 0.14, 0.26); const im = instanced(sg, sleeperM, sleepers.map(s => [s[0], s[1], s[2], s[3]]), false);
  const rg = new THREE.BoxGeometry(0.1, 0.16, 1); const im2 = instanced(rg, railM, railSegs.map(r => [r.x, r.y + 0.2, r.z, r.h, 1, 1, r.len]), false); }
// road along x (east -> west across the turntable)
const roadT = asphaltMat;
plane(RP - 0.5, 600, -3, 3, roadT, 0.05, 7); plane(-600, -RP + 0.5, -3, 3, roadT, 0.05, 7);
{ const g = new THREE.PlaneGeometry(3, 0.15); g.rotateX(-PI / 2); const dl = []; for (let x = -598; x < 598; x += 7) if (Math.abs(x) > RP + 2) dl.push([x, 0.07, 0]); instanced(g, markMat, dl, false);
  for (const s of [-1, 1]) { plane(RP + 1, 600, s * 2.85, s * 2.85 + s * 0.15 * 1, markMat, 0.07, 7); plane(-600, -RP - 1, s * 2.85, s * 2.85 + s * 0.15, markMat, 0.07, 7); } }

// ---------------- roundhouse ----------------
const brickT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#9c4a34'; c.fillRect(0, 0, w, h); const R = rng(4); for (let y = 0; y < h; y += 16) for (let x = (y / 16 % 2) * 16; x < w; x += 32) { const v = R() * 30 - 15; c.fillStyle = `rgb(${160 + v},${78 + v * 0.5},${56 + v * 0.4})`; c.fillRect(x + 1, y + 1, 30, 14); } }, true);
const brickM = L('#ffffff', { map: brickT }), roofM = L('#4b4f55'), doorM = STD('#2e5e4e', { roughness: 0.8 }), darkM = L('#1b1816');
const DOORS = {};
const numT = k => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#f5efe0'; c.beginPath(); c.arc(64, 64, 60, 0, PI * 2); c.fill(); c.lineWidth = 8; c.strokeStyle = '#1f2a24'; c.stroke(); c.fillStyle = '#1f2a24'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(k), 64, 70); });
const HOUSE = new THREE.Group(); scene.add(HOUSE);
for (let k = 1; k <= NST; k++) {
  const g = new THREE.Group(); g.rotation.y = phiK(k); HOUSE.add(g);   // local -z points into the shed
  const hw = RF * Math.tan(DPHI / 2), bw = RB * Math.tan(DPHI / 2), WH = 7.5, DW = 4.6, DH = 6.0;
  const add = (geo, mat, x, y, z, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.y = ry; m.castShadow = m.receiveShadow = true; g.add(m); return m; };
  // front wall with door opening
  const pw = hw - DW / 2;
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(pw + 0.05, WH, 0.6), brickM, s * (DW / 2 + pw / 2), WH / 2, -RF);
  add(new THREE.BoxGeometry(DW + 0.1, WH - DH, 0.6), brickM, 0, DH + (WH - DH) / 2, -RF);
  // number plate above the door
  const np = new THREE.Mesh(new THREE.CircleGeometry(0.6, 24), STD('#fff', { map: numT(k), emissive: '#ffffff', emissiveMap: numT(k), emissiveIntensity: 0.15 })); np.position.set(0, DH + 0.75, -RF + 0.32); g.add(np);
  // partition wall (on the -x side of every stall) + last one
  const pl = RB - RF; const sideGeo = new THREE.BoxGeometry(0.5, WH, pl);
  const sw = add(sideGeo, brickM, 0, WH / 2, 0); sw.position.set(-Math.sin(DPHI / 2) * (RF + pl / 2) * 1, WH / 2, -Math.cos(DPHI / 2) * (RF + pl / 2)); sw.rotation.y = DPHI / 2;
  if (k === NST) { const s2 = add(sideGeo, brickM, 0, WH / 2, 0); s2.position.set(Math.sin(DPHI / 2) * (RF + pl / 2), WH / 2, -Math.cos(DPHI / 2) * (RF + pl / 2)); s2.rotation.y = -DPHI / 2; }
  // back wall
  add(new THREE.BoxGeometry(2 * bw + 0.4, WH, 0.5), brickM, 0, WH / 2, -RB);
  // roof slab (trapezoid) + smoke vents
  const rs = new THREE.Shape(); rs.moveTo(-hw - 0.4, RF - 0.6); rs.lineTo(hw + 0.4, RF - 0.6); rs.lineTo(bw + 0.4, RB + 0.4); rs.lineTo(-bw - 0.4, RB + 0.4); rs.lineTo(-hw - 0.4, RF - 0.6);
  const rgeo = topExtrude(rs, 0.5, 0.05); const rf = new THREE.Mesh(rgeo, roofM); rf.scale.z = -1; rf.position.y = WH + 0.25; rf.castShadow = rf.receiveShadow = true; g.add(rf);
  const v = add(new THREE.BoxGeometry(1.2, 1.4, 1.2), roofM, 0, WH + 1.2, -(RF + 9)); const vc = add(new THREE.BoxGeometry(1.8, 0.2, 1.8), roofM, 0, WH + 2.0, -(RF + 9));
  // dark interior (floor + inner back), so open doors read as a dark hall
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(2 * hw, pl), L('#3a342e')); fl.rotation.x = -PI / 2; fl.position.set(0, 0.04, -(RF + pl / 2)); fl.receiveShadow = true; g.add(fl);
  // doors (two leaves hinged at the pillars, open = swung out towards the pit)
  const leaves = [];
  for (const s of [-1, 1]) { const hg = new THREE.Group(); hg.position.set(s * DW / 2, 0, -RF + 0.32); g.add(hg);
    const lf = new THREE.Mesh(new THREE.BoxGeometry(DW / 2, DH, 0.14), doorM); lf.position.set(-s * DW / 4, DH / 2, 0); lf.castShadow = lf.receiveShadow = true; hg.add(lf);
    for (const yy of [1.2, 3.0, 4.8]) { const pl2 = new THREE.Mesh(new THREE.BoxGeometry(DW / 2 - 0.2, 0.12, 0.05), STD('#1f3f34')); pl2.position.set(-s * DW / 4, yy, 0.09); hg.add(pl2); }
    const br = new THREE.Mesh(new THREE.BoxGeometry(DW / 2 - 0.3, 0.12, 0.05), STD('#1f3f34')); br.position.set(-s * DW / 4, 3.0, 0.09); br.rotation.z = s * 0.9; hg.add(br);
    leaves.push({ hg, s }); }
  DOORS[k] = leaves;
  // an old loco nose peeking out in some stalls
  if (k === 2 || k === 4 || k === 9) { const n = new THREE.Group(); n.position.set(0, 0, -RF - 3.2); g.add(n);
    const sb = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 2.2, 20), STD('#191919', { roughness: 0.6 })); sb.rotation.x = PI / 2; sb.position.set(0, 2.6, -1.0); n.add(sb);
    const bb = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.55, 0.3), STD(k === 4 ? '#b3261e' : '#c9a227')); bb.position.set(0, 1.2, 0.2); n.add(bb);
    const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 1.2, 12), STD('#191919')); ch.position.set(0, 4.0, -1.3); n.add(ch);
    n.traverse(o => o.isMesh && (o.castShadow = true)); }
}
// ---------------- yard props ----------------
{ // water tower
  const g = new THREE.Group(); g.position.set(-30, 0, 30); scene.add(g);
  for (const [x, z] of [[-1.6, -1.6], [1.6, -1.6], [-1.6, 1.6], [1.6, 1.6]]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 8, 8), STD('#3c3c3c')); l.position.set(x, 4, z); g.add(l); }
  const tk = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.0, 3.6, 24), STD('#6b3a2a', { roughness: 0.8 })); tk.position.y = 9.8; g.add(tk);
  const rf = new THREE.Mesh(new THREE.ConeGeometry(3.3, 1.6, 24), STD('#3c3c3c')); rf.position.y = 12.4; g.add(rf);
  g.traverse(o => o.isMesh && (o.castShadow = o.receiveShadow = true));
  // freight wagons on the sidings
  const wagM = [STD('#7a3b22'), STD('#3d5a73'), STD('#6b6b3a'), STD('#7a3b22')];
  [[22, 70], [22, 84], [30, 60], [-24, 66], [-24, 80], [-32, 58], [30, 96]].forEach(([x, z], i) => { const w = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 12), wagM[i % 4]); w.position.set(x, 2.3, z); w.castShadow = w.receiveShadow = true; scene.add(w);
    const r = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.2, 12.2), STD('#444')); r.position.set(x, 3.9, z); scene.add(r);
    for (const zz of [-4, 4]) for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 14), STD('#222')); wh.rotation.z = PI / 2; wh.position.set(x + s * 0.72, 0.5, z + zz); scene.add(wh); } });
  // trees around the yard (instanced)
  const R = rng(77), tl = [], tr = [];
  for (let i = 0; i < 420; i++) { const a = R() * PI * 2, r = 125 + R() * 260; const x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(z) < 8) continue; if (Math.abs(x) < 6 && z > 0) continue; const s = 1 + R() * 0.8; tl.push([x, 3.2 * s, z, R() * 3, s * 1.2, s * 1.4, s * 1.2]); tr.push([x, 1.1 * s, z, 0, s, s, s]); }
  instanced(new THREE.IcosahedronGeometry(2.6, 1), L('#4f8a3a', { flatShading: true }), tl); instanced(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 6), L('#5d3f25'), tr);
  // town silhouette behind the roundhouse
  const R2 = rng(12); for (let i = 0; i < 40; i++) { const a = -PI / 2 + (R2() - 0.5) * 2.2, r = 160 + R2() * 80; const w = 8 + R2() * 8, hh = 8 + R2() * 14; const b = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 9), L(['#e2c9a6', '#d6b49a', '#c8bfae', '#e8d8b8'][i % 4])); b.position.set(Math.cos(a) * r, hh / 2, Math.sin(a) * r); b.rotation.y = R2() * 3; b.castShadow = true; scene.add(b); }
  // signal post at the lead track
  const sg = new THREE.Group(); sg.position.set(-2.6, 0, 34); scene.add(sg);
  const po = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 8), STD('#e8e8e8')); po.position.y = 3.5; sg.add(po);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.35, 0.08), STD('#d32f2f')); arm.position.set(0.8, 6.3, -0.1); arm.rotation.z = 0.6; sg.add(arm);
  sg.traverse(o => o.isMesh && (o.castShadow = true));
  // lamp posts
  for (const [x, z] of [[18, -6], [-18, 6], [16, 16]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 6, 8), STD('#2f3a35')); p.position.set(x, 3, z); p.castShadow = true; scene.add(p);
    const l = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.5, 12), STD('#2f3a35')); l.position.set(x, 6.1, z); scene.add(l); }
}

// ---------------- the turntable bridge (DECK rotates about y) ----------------
const DECK = new THREE.Group(); scene.add(DECK);
const girderM = STD('#8e2f24', { roughness: 0.6 }), plankT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8a6a48'; c.fillRect(0, 0, w, h); const R = rng(8); for (let y = 0; y < h; y += 16) { const v = R() * 30 - 15; c.fillStyle = `rgb(${138 + v},${106 + v},${72 + v * 0.6})`; c.fillRect(0, y + 1, w, 14); } }, true);
const dadd = (geo, mat, x, y, z, p = DECK) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
{ const top = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2 * DL), L('#ffffff', { map: plankT })); top.rotation.x = -PI / 2; top.position.y = 0.03; top.receiveShadow = true; plankT.repeat.set(1, 6); DECK.add(top);
  dadd(new THREE.BoxGeometry(4.6, 1.2, 2 * DL), L('#4a4440'), 0, -0.6, 0);
  for (const o of [-0.72, 0.72]) dadd(new THREE.BoxGeometry(0.1, 0.12, 2 * DL), railM, o, 0.09, 0);
  for (const s of [-1, 1]) { // main girders (fish-belly: deep in the middle)
    const sh = new THREE.Shape(); sh.moveTo(-DL, 0.75); sh.lineTo(DL, 0.75); sh.lineTo(DL, -0.2); sh.quadraticCurveTo(0, -2.6, -DL, -0.2); sh.lineTo(-DL, 0.75);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 0.3, bevelEnabled: false }); g.rotateY(PI / 2); g.translate(-0.15, 0, 0);
    const m = dadd(g, girderM, s * 2.5, 0, 0);
    // rivet strip / top flange
    dadd(new THREE.BoxGeometry(0.5, 0.1, 2 * DL), STD('#6e221a'), s * 2.5, 0.8, 0);
    // handrail
    for (let z = -DL + 0.5; z < DL; z += 2.15) dadd(new THREE.BoxGeometry(0.07, 1.0, 0.07), STD('#e9e2d0'), s * 2.5, 1.3, z);
    dadd(new THREE.BoxGeometry(0.07, 0.07, 2 * DL), STD('#e9e2d0'), s * 2.5, 1.78, 0); }
  // end carriages with wheels on the pit rail
  for (const e of [-1, 1]) { dadd(new THREE.BoxGeometry(5.6, 1.3, 0.8), girderM, 0, -0.9, e * (DL - 0.4));
    for (const s of [-1, 1]) { const w = dadd(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 14), STD('#333'), s * 2.2, PIT + 0.45, e * 12.5); w.rotation.z = PI / 2; } }
  // yellow/black warning ends
  const wT = canvasTex(256, 32, (c, w, h) => { for (let i = -2; i < 18; i++) { c.fillStyle = i % 2 ? '#111' : '#ffcc00'; c.beginPath(); c.moveTo(i * 16, 0); c.lineTo(i * 16 + 16, 0); c.lineTo(i * 16, h); c.lineTo(i * 16 - 16, h); c.fill(); } });
  for (const e of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.3), L('#fff', { map: wT })); m.rotation.x = -PI / 2; m.position.set(0, 0.05, e * (DL - 0.2)); DECK.add(m); } }
// keeper's hut on a cantilever platform (deck-local x 2.8..5.4, z 7.6..10.6), windows face -x (the deck) and +z
const HX = 4.1, HZ = 9.1, HB = 0.0;
const hutM = STD('#f1e6cf', { roughness: 0.85 }), hutTrim = STD('#2e5e4e');
dadd(new THREE.BoxGeometry(2.9, 0.3, 3.3), girderM, HX, -0.15, HZ);
dadd(new THREE.BoxGeometry(0.15, 2.7, 3.2), hutM, HX + 1.35, HB + 1.35, HZ);                // back wall (+x)
dadd(new THREE.BoxGeometry(2.8, 2.7, 0.15), hutM, HX, HB + 1.35, HZ - 1.55);              // -z wall
dadd(new THREE.BoxGeometry(0.15, 1.0, 3.2), hutM, HX - 1.35, HB + 0.5, HZ);                // -x sill
dadd(new THREE.BoxGeometry(0.15, 0.45, 3.2), hutM, HX - 1.35, HB + 2.5, HZ);              // -x lintel
dadd(new THREE.BoxGeometry(2.8, 1.0, 0.15), hutM, HX, HB + 0.5, HZ + 1.55);                // +z sill
dadd(new THREE.BoxGeometry(2.8, 0.45, 0.15), hutM, HX, HB + 2.5, HZ + 1.55);              // +z lintel
dadd(new THREE.BoxGeometry(0.2, 1.4, 0.2), hutTrim, HX - 1.35, HB + 1.6, HZ + 1.55);       // corner post
{ const rf = dadd(new THREE.ConeGeometry(2.55, 1.3, 4), STD('#2e5e4e', { roughness: 0.7 }), HX, HB + 3.35, HZ); rf.rotation.y = PI / 4; rf.scale.set(1.0, 1, 1.1);
  const sT = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#2e5e4e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 60px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TURNTABLE', w / 2, h / 2 + 3, w - 30); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.42), STD('#fff', { map: sT })); sg.position.set(HX - 1.45, HB + 2.5, HZ); sg.rotation.y = -PI / 2; DECK.add(sg);
  dadd(new THREE.BoxGeometry(0.3, 0.25, 1.9), STD('#8d5a3b'), HX - 1.55, HB + 0.85, HZ - 0.3);
  for (let k = 0; k < 6; k++) dadd(new THREE.SphereGeometry(0.12, 8, 6), STD(['#e53935', '#fdd835', '#ffffff'][k % 3]), HX - 1.58, HB + 1.08, HZ - 1.1 + k * 0.32);
  // lever inside
  dadd(new THREE.BoxGeometry(0.1, 1.2, 0.1), STD('#333'), HX + 0.4, HB + 0.6, HZ - 0.8); }
// bell on a bracket on the -z wall
const BELL = new THREE.Group(); BELL.position.set(HX - 0.6, HB + 3.05, HZ - 1.8); DECK.add(BELL);
{ dadd(new THREE.BoxGeometry(0.1, 0.5, 0.5), hutTrim, HX - 0.6, HB + 3.1, HZ - 1.65);
  const bm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.42, 0.55, 16, 1, true), STD('#d4a017', { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide })); bm.position.y = -0.3; BELL.add(bm);
  const cl = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), STD('#333')); cl.position.y = -0.6; BELL.add(cl); BELL.traverse(o => o.isMesh && (o.castShadow = true)); }

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function person({ body = '#1e5aa8', hat = null, beard = false, stache = false, scale = 1, hair = null }) {
  const g = new THREE.Group(); const arms = [];
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.75, 4, 10), body.isMaterial ? body : STD(body)); b.position.y = 0.85; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.62; g.add(hd);
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  if (stache) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.2, 4, 8), STD('#5a3a2a')); m.rotation.z = PI / 2; m.position.set(0, -0.06, 0.27); hd.add(m); }
  if (beard) { const bd = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), STD('#f5f5f5')); bd.scale.set(1, 0.85, 0.7); bd.position.set(0, -0.16, 0.12); hd.add(bd); }
  if (hair) { const hr = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10, 0, PI * 2, 0, PI / 2), STD(hair)); hr.position.y = 0.03; hr.rotation.x = -0.25; hd.add(hr); }
  if (hat === 'cap') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.3, 0.16, 16), STD('#1f2f4a')); c.position.y = 0.2; hd.add(c); const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.22), STD('#111')); br.position.set(0, 0.15, 0.28); hd.add(br); }
  if (hat === 'driver') { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 16), STD('#3a5fa0')); c.position.y = 0.2; hd.add(c); const tp = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 8, 0, PI * 2, 0, PI / 2), STD('#3a5fa0')); tp.scale.y = 0.4; tp.position.y = 0.28; hd.add(tp); const br = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.22), STD('#3a5fa0')); br.position.set(0, 0.14, 0.3); hd.add(br); }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.38, 1.25, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.07, 0.62, 8), b.material); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), skinM); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth }; return g;
}
const KEEP = person({ body: '#2e5e4e', hat: 'cap', stache: true, scale: 1.0 }); DECK.add(KEEP);
KEEP.position.set(HX - 0.75, HB + 0.05, HZ + 0.2); KEEP.rotation.y = -PI / 2;

// ---------------- the steam train (front buffers at local z=0, body towards +z, runs on x=0) ----------------
function makeLoco(body = '#1f5e3b', wheelC = '#b3261e', withDriver = false) {
  const T = new THREE.Group(); const wheels = [];
  const bodyM = STD(body, { roughness: 0.35, metalness: 0.25 }), blackM = STD('#151515', { roughness: 0.55 }), brassM = STD('#d4a017', { metalness: 0.85, roughness: 0.25 }), redM = STD('#c62828', { roughness: 0.5 });
  const a = (geo, mat, x, y, z, p = T) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  a(new THREE.BoxGeometry(2.5, 0.45, 15.2), blackM, 0, 1.2, 7.9);                         // frame
  a(new THREE.BoxGeometry(2.9, 0.65, 0.35), redM, 0, 1.25, 0.35);                         // buffer beam
  for (const s of [-1, 1]) { const b = a(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 12), blackM, s * 1.05, 1.25, 0.0); b.rotation.x = PI / 2; const bh = a(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 14), STD('#888', { metalness: 0.7 }), s * 1.05, 1.25, -0.25); bh.rotation.x = PI / 2; }
  const lampM = new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff1b0', emissiveIntensity: 0.6 });
  for (const s of [-1, 1]) { a(new THREE.BoxGeometry(0.4, 0.45, 0.3), blackM, s * 0.75, 1.8, 0.3); const l = a(new THREE.CircleGeometry(0.15, 14), lampM, s * 0.75, 1.8, 0.14); l.rotation.y = PI; }
  const boiler = a(new THREE.CylinderGeometry(1.12, 1.12, 5.4, 28), bodyM, 0, 2.75, 4.4); boiler.rotation.x = PI / 2;
  for (const z of [2.6, 4.4, 6.2]) { const bd = a(new THREE.CylinderGeometry(1.14, 1.14, 0.1, 28), brassM, 0, 2.75, z); bd.rotation.x = PI / 2; }
  const sb = a(new THREE.CylinderGeometry(1.2, 1.2, 1.6, 28), blackM, 0, 2.75, 1.25); sb.rotation.x = PI / 2;
  const door = a(new THREE.CylinderGeometry(0.95, 0.95, 0.12, 28), STD('#2b2b2b', { roughness: 0.4 }), 0, 2.75, 0.42); door.rotation.x = PI / 2;
  const hdl = a(new THREE.BoxGeometry(0.5, 0.08, 0.08), brassM, 0, 2.75, 0.33);
  // number plate on the smokebox door
  const npT = canvasTex(256, 96, (c, w, h) => { c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd54f'; c.font = '900 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('110', w / 2, h / 2 + 4); });
  const np = a(new THREE.PlaneGeometry(0.9, 0.34), STD('#fff', { map: npT }), 0, 3.35, 0.35); np.rotation.y = PI;
  a(new THREE.CylinderGeometry(0.34, 0.3, 1.1, 16), blackM, 0, 4.35, 1.3);               // chimney
  a(new THREE.CylinderGeometry(0.46, 0.36, 0.25, 16), blackM, 0, 4.95, 1.3);
  a(new THREE.SphereGeometry(0.5, 16, 10, 0, PI * 2, 0, PI / 2), brassM, 0, 3.75, 4.3);  // dome
  a(new THREE.CylinderGeometry(0.5, 0.5, 0.25, 16), brassM, 0, 3.8, 4.3);
  const WHI = a(new THREE.CylinderGeometry(0.07, 0.1, 0.5, 8), brassM, 0, 4.1, 6.6);       // whistle
  for (const s of [-1, 1]) a(new THREE.BoxGeometry(0.5, 0.08, 5.8), blackM, s * 1.3, 1.95, 4.2); // running boards
  // cab
  const cabZ0 = 7.0, cabZ1 = 9.6;
  a(new THREE.BoxGeometry(2.8, 3.2, 0.15), bodyM, 0, 3.0, cabZ0);                          // front wall
  for (const s of [-1, 1]) { const wn = a(new THREE.CircleGeometry(0.28, 16), STD('#a9d3f0', { roughness: 0.1, metalness: 0.4 }), s * 0.75, 3.85, cabZ0 - 0.09); wn.rotation.y = PI; }
  for (const s of [-1, 1]) { a(new THREE.BoxGeometry(0.12, 1.75, cabZ1 - cabZ0), bodyM, s * 1.4, 2.25, (cabZ0 + cabZ1) / 2);   // lower side
    a(new THREE.BoxGeometry(0.12, 1.45, 0.4), bodyM, s * 1.4, 3.85, cabZ1 - 0.2);                                       // rear pillar
    a(new THREE.BoxGeometry(0.14, 0.12, cabZ1 - cabZ0), brassM, s * 1.42, 3.15, (cabZ0 + cabZ1) / 2); }
  a(new THREE.BoxGeometry(3.0, 0.2, cabZ1 - cabZ0 + 0.5), blackM, 0, 4.7, (cabZ0 + cabZ1) / 2 + 0.1);   // roof
  a(new THREE.BoxGeometry(2.6, 0.2, cabZ1 - cabZ0), STD('#3b2c20'), 0, 1.5, (cabZ0 + cabZ1) / 2);        // floor
  // tender
  a(new THREE.BoxGeometry(2.7, 2.4, 5.4), bodyM, 0, 2.6, 12.6);
  a(new THREE.BoxGeometry(2.4, 0.5, 4.6), STD('#1a1a1a', { roughness: 1 }), 0, 3.9, 12.8);
  const tT = canvasTex(512, 128, (c, w, h) => { c.fillStyle = body; c.fillRect(0, 0, w, h); c.fillStyle = '#d4a017'; c.font = '900 64px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PLOT TWIST', w / 2, h / 2 + 4); });
  for (const s of [-1, 1]) { const p = a(new THREE.PlaneGeometry(4.2, 1.05), STD('#fff', { map: tT }), s * 1.36, 2.7, 12.6); p.rotation.y = s * PI / 2; }
  // wheels: drivers + pony + tender
  const wM = STD(wheelC, { roughness: 0.45 }), tyM = STD('#222', { metalness: 0.6, roughness: 0.4 });
  const mkW = (r, x, z) => { const w = new THREE.Group(); w.position.set(x, r, z); T.add(w);
    const ty = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.2, 28), tyM); ty.rotation.z = PI / 2; w.add(ty);
    const hb = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.86, r * 0.86, 0.22, 28), wM); hb.rotation.z = PI / 2; w.add(hb);
    for (let i = 0; i < 4; i++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.24, r * 1.6, 0.1), STD('#111')); sp.rotation.x = i * PI / 4; sp.position.x = Math.sign(x) * 0.12; w.add(sp); }
    w.traverse(o => o.isMesh && (o.castShadow = true)); wheels.push({ w, r }); return w; };
  for (const s of [-1, 1]) { for (const z of [3.4, 5.4, 7.4]) mkW(0.95, s * 1.0, z); mkW(0.5, s * 1.0, 1.6); for (const z of [11.0, 12.6, 14.2]) mkW(0.55, s * 1.0, z); }
  const rods = []; for (const s of [-1, 1]) { const r = a(new THREE.BoxGeometry(0.08, 0.14, 4.4), STD('#bfc5cc', { metalness: 0.8, roughness: 0.3 }), s * 1.17, 0.95, 5.4); rods.push({ r, s }); }
  // cylinder block
  for (const s of [-1, 1]) { const cy = a(new THREE.CylinderGeometry(0.4, 0.4, 1.4, 16), bodyM, s * 1.15, 1.35, 2.0); cy.rotation.x = PI / 2; }
  let driver = null;
  if (withDriver) { driver = person({ body: '#3a5fa0', hat: 'driver', stache: true, scale: 1.05 }); driver.position.set(1.15, 1.6, 7.9); driver.rotation.y = PI; T.add(driver); }
  T.userData = { wheels, rods, driver, WHI };
  return T;
}
const TRAIN = new THREE.Group(); scene.add(TRAIN);
const LOCO = makeLoco('#1f5e3b', '#b3261e', true); TRAIN.add(LOCO);
{ // two coaches
  const cM = STD('#7b1f2a', { roughness: 0.45, metalness: 0.15 }), cream = STD('#efe3c4'), blackM = STD('#151515');
  const winT = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#efe3c4'; c.fillRect(0, 0, w, h); for (let x = 30; x < w - 60; x += 96) { c.fillStyle = '#2d3e50'; rr2(c, x, 22, 70, 84, 14); c.fillStyle = '#f0c39d'; c.beginPath(); c.arc(x + 35, 70, 17, 0, PI * 2); c.fill(); c.fillStyle = ['#5d4037', '#ffd54f', '#212121', '#8d6e63'][(x / 96 | 0) % 4]; c.beginPath(); c.arc(x + 35, 60, 17, PI, 0); c.fill(); } });
  function rr2(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }
  for (let i = 0; i < 2; i++) { const z0 = 15.9 + i * 14.4; const g = new THREE.Group(); g.position.z = z0; TRAIN.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 13.8), cM); b.position.set(0, 2.7, 6.9); g.add(b);
    const rf = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.6, 13.8, 20, 1, false, -PI / 2.6, 2 * PI / 2.6), STD('#555')); rf.rotation.x = PI / 2; rf.position.set(0, 3.0, 6.9); rf.scale.set(1, 1, 0.55); g.add(rf);
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.PlaneGeometry(13.2, 1.1), STD('#fff', { map: winT })); w.position.set(s * 1.41, 3.1, 6.9); w.rotation.y = s * PI / 2; g.add(w); }
    for (const zz of [2.0, 3.6, 10.2, 11.8]) for (const s of [-1, 1]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.2, 16), blackM); wh.rotation.z = PI / 2; wh.position.set(s * 1.0, 0.45, zz); g.add(wh); }
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
}
const DRIVER = LOCO.userData.driver;

// ---------------- museum (far set) ----------------
const MX = 3000;
const MUSEUM = new THREE.Group(); MUSEUM.position.set(MX, 0, 0); scene.add(MUSEUM); MUSEUM.visible = false;
{ const flT = canvasTex(256, 256, (c, w, h) => { for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#d8cbb3' : '#8b5e3c'; c.fillRect(x * 32, y * 32, 32, 32); } }, true); flT.repeat.set(8, 8);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), STD('#ffffff', { map: flT, roughness: 0.25, metalness: 0.05 })); fl.rotation.x = -PI / 2; fl.position.y = 0.06; fl.receiveShadow = true; MUSEUM.add(fl);
  const wallT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#efe6d2'; c.fillRect(0, 0, w, h); for (let x = 20; x < w; x += 128) { c.fillStyle = '#cfe4f5'; c.fillRect(x, 30, 88, 150); c.fillStyle = '#fff8e0'; c.fillRect(x + 6, 36, 76, 138); c.strokeStyle = '#6d5a43'; c.lineWidth = 6; c.strokeRect(x, 30, 88, 150); c.beginPath(); c.moveTo(x + 44, 30); c.lineTo(x + 44, 180); c.moveTo(x, 105); c.lineTo(x + 88, 105); c.stroke(); } c.fillStyle = '#8b5e3c'; c.fillRect(0, h - 40, w, 40); }, true);
  wallT.repeat.set(3, 1);
  const box = new THREE.Mesh(new THREE.BoxGeometry(60, 16, 60), STD('#ffffff', { map: wallT, side: THREE.BackSide, emissive: '#fff4dc', emissiveMap: wallT, emissiveIntensity: 0.35, roughness: 0.9 })); box.position.y = 8; box.receiveShadow = true; box.userData.noAO = true; MUSEUM.add(box);
  // banner
  const bT = canvasTex(1024, 192, (c, w, h) => { c.fillStyle = '#7b1f2a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d4a017'; c.lineWidth = 10; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#ffd54f'; c.font = '900 100px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RAILWAY MUSEUM', w / 2, h / 2 + 6, w - 60); });
  const bn = new THREE.Mesh(new THREE.PlaneGeometry(14, 2.6), STD('#fff', { map: bT, emissive: '#ffffff', emissiveMap: bT, emissiveIntensity: 0.25 })); bn.position.set(0, 9.6, -29.8); MUSEUM.add(bn);
  // exhibit loco behind the car
  const ex = makeLoco('#202020', '#c62828', false); ex.position.set(-9, 0, -17); ex.rotation.y = PI * 0.62; MUSEUM.add(ex);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.3, 5.6), STD('#5d4037', { roughness: 0.6 })); plinth.position.set(0, 0.15, 0); plinth.receiveShadow = true; MUSEUM.add(plinth);
  // rope posts + velvet rope
  const brass = STD('#d4a017', { metalness: 0.85, roughness: 0.25 }), velvet = STD('#b71c1c', { roughness: 0.8 });
  const pts = [[-4.6, -3.4], [0, -3.4], [4.6, -3.4], [4.6, 3.4], [0, 3.4], [-4.6, 3.4]];
  pts.forEach(([x, z]) => { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.0, 10), brass); p.position.set(x, 0.55, z); MUSEUM.add(p);
    const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.08, 14), brass); bs.position.set(x, 0.1, z); MUSEUM.add(bs);
    const tp = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), brass); tp.position.set(x, 1.1, z); MUSEUM.add(tp); });
  for (let i = 0; i < pts.length; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[(i + 1) % pts.length];
    const c = new THREE.CatmullRomCurve3([V3(x0, 1.0, z0), V3((x0 + x1) / 2, 0.72, (z0 + z1) / 2), V3(x1, 1.0, z1)]); const tb = new THREE.Mesh(new THREE.TubeGeometry(c, 16, 0.045, 6), velvet); MUSEUM.add(tb); }
  // sign stand
  const sT = canvasTex(512, 384, (c, w, h) => { c.fillStyle = '#fbf6ea'; c.fillRect(0, 0, w, h); c.strokeStyle = '#7b1f2a'; c.lineWidth = 16; c.strokeRect(8, 8, w - 16, h - 16); c.fillStyle = '#1f2a24'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Inter'; c.fillText('OLD CAR', w / 2, 120, w - 60); c.fillStyle = '#c62828'; c.font = '900 62px Inter'; c.fillText('DO NOT TOUCH', w / 2, 230, w - 60); c.fillStyle = '#555'; c.font = '800 38px Inter'; c.fillText('found in stall No. 7', w / 2, 318, w - 60); });
  const sg = new THREE.Group(); sg.position.set(2.2, 0, 4.4); sg.rotation.y = -0.35; MUSEUM.add(sg);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.2, 8), brass); pole.position.y = 0.6; sg.add(pole);
  const bd = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.28, 0.06), STD('#5d4037')); bd.position.y = 1.55; bd.rotation.x = -0.25; sg.add(bd);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), STD('#fff', { map: sT, emissive: '#ffffff', emissiveMap: sT, emissiveIntensity: 0.2 })); face.position.set(0, 1.55 + 0.004, 0.04); face.rotation.x = -0.25; sg.add(face);
  MUSEUM.traverse(o => { if (o.isMesh && o !== box) { o.castShadow = true; o.receiveShadow = true; } });
  const pl = new THREE.PointLight('#fff1d8', 160, 40, 1.4); pl.position.set(2, 9, 6); MUSEUM.add(pl);
}
const VIS = [];
[[{ body: '#e57373', hair: '#5d4037' }, [-2.8, 4.8], 0.75], [{ body: '#64b5f6', hat: 'cap', stache: true }, [-0.6, 5.3], 0.9], [{ body: '#ffd54f', hair: '#212121', scale: 0.72 }, [0.9, 4.9], 0.95], [{ body: '#81c784', beard: true }, [5.8, 2.0], 1.0], [{ body: '#ba68c8', hair: '#8d6e63' }, [-5.8, 1.6], 0.75]]
  .forEach(([o, [x, z], sc]) => { const p = person(o); p.position.set(x, 0.06, z); p.scale.multiplyScalar(1.05); MUSEUM.add(p); VIS.push(p); });
VIS.forEach((p, i) => { p.rotation.set(0, Math.atan2(-p.position.x, -p.position.z), 0); });

// ---------------- hero ----------------
const hero = makeCar('#ffc21a');
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const hazM = new THREE.SpriteMaterial({ map: glowT, color: '#ffa000', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const [x, y, z] of [[-0.82, 0.78, -2.25], [0.82, 0.78, -2.25], [-0.78, 0.86, 2.3], [0.78, 0.86, 2.3]]) { const s = new THREE.Sprite(hazM); s.scale.setScalar(0.75); s.position.set(x, y, z); hero.userData.bodyG.add(s); }
// smoke ring
const RINGM = new THREE.MeshStandardMaterial({ color: '#f4f4f4', roughness: 1, transparent: true, opacity: 0.9, depthWrite: false });
const SRING = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 14, 40), RINGM); SRING.userData.noAO = true; scene.add(SRING); SRING.visible = false;
// puff pool
const POOL = Array.from({ length: 120 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }

// ---------------- motion ----------------
// deck angle theta: hook/wrong (pure functions of t)
const tTurn0 = tTurn - 0.1, tExit = tShoot - 0.75;      // the car leaves the deck end exactly when it points at stall 7
const OMG = (PI / 2 - PHI7) / (tExit - tTurn0 - 0.5);
const thH = t => { if (t < tTurn0) return PI / 2; if (t < tTurn0 + 1) return PI / 2 - OMG * (t - tTurn0) ** 2 / 2; if (t < tExit) return PI / 2 - OMG * (t - tTurn0 - 0.5);
  const u = clamp((t - tExit) / (2 * PHI7 / OMG)); return PHI7 * (1 - (2 * u - u * u)); };
const thREW = thH(REW);
const tAlign = tStops - 0.3;
const thR1 = mono([[tRew1, thREW], [tAlign, 0], [t4 + 0.1, 0]]);
const tSpin0 = t4 + 0.1, tSpin1 = tClunkR - 0.04;
const thR = t => { if (t < tSpin0) return thR1(t); const u = clamp((t - tSpin0) / (tSpin1 - tSpin0)); const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; return 5 * PI / 2 * e; };
const theta = t => (isRight(t) ? thR(t) : thH(t));
// hero along the deck (local z). hook: drive in from the east road (local z = world x while theta = PI/2)
const hzH = mono([[0, 64], [tYou1, 24], [tBridge1 + 0.35, 0.4], [tBridge1 + 0.9, 0], [REW, 0]]);
const tLaunch = tFull + 1.0;
const hzW = mono([[REW, 0], [tLaunch, 0], [tExit, -DL]]);
const exitV = 1.35 * DL / (tExit - tLaunch);
const rW = mono([[tExit, DL], [tExit + 0.5, DL + exitV * 0.5], [tEngine + 0.05, RF + 1], [tStall + 0.2, RF + 13.5], [tStall + 0.9, RF + 14]]);
const hzR = mono([[tRew1, 0], [tRoll - 0.1, 0], [tRoll + 1.0, -2.0], [tTrain6 + 0.9, -9], [tRing, -27], [tOver, -33.5], [tRoof + 0.2, -35], [TOTAL, -35]]);
// train front (world z) – hook/wrong and right
const trZH = mono([[0, 260], [tSteam - 0.5, 175], [tWhat, 82], [REW, 74], [S('wrong3').start, 22], [S('wrong3').end, 18]]);
const trZR = mono([[tRew1, trZH(REW)], [tSees, 34], [tStops + 0.3, 16.6], [TOTAL, 16.6]]);
const trainZ = (right, t) => right ? trZR(Math.max(t, tRew1)) : trZH(t);

// ---------------- camera ----------------
let HL = V3(0, 0, 0), CARW = V3(), TH = 0, TZ = 0;
const D2W = v => DECK.localToWorld(v.clone());
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const DC = (p, l, fov = 40) => () => [D2W(V3(...p)), D2W(V3(...l)), fov];
const HD = (off, look, fov = 40) => () => [D2W(V3(HL.x + off[0], off[1], HL.z + off[2])), D2W(V3(HL.x + look[0], look[1], HL.z + look[2])), fov];
const CW = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const TRc = (p, l, fov = 40) => () => [V3(p[0], p[1], TZ + p[2]), V3(l[0], l[1], TZ + l[2]), fov];
const LK = (p, fov = 40) => () => [V3(...p), CARW.clone(), fov];
const d7 = dirK(7);
const S7 = (r, y, rl, yl, fov = 40, side = 0) => () => [d7.clone().multiplyScalar(r).add(V3(-d7.z * side, y, d7.x * side)), d7.clone().multiplyScalar(rl).add(V3(0, yl, 0)), fov];
const MU = (p, l, fov = 40) => () => [V3(MX + p[0], p[1], p[2]), V3(MX + l[0], l[1], l[2]), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook1: establishing wide, then follow onto the bridge
  [0.0, Ac([92, 17, 22], [22, 0, -10], 46)],
  [tYou1 - 0.15, Ac([80, 16, 22], [8, 0, -12], 46)],
  ...cut(tYou1 - 0.1, HD([0.8, 3.0, 10.5], [0, 0.8, -10], 44)),
  [tCheck - 0.2, HD([0.8, 3.0, 9.8], [0, 0.8, -10], 44)],
  ...cut(tCheck - 0.15, HD([-1.5, 2.3, -9.5], [0, 1.0, 0.3], 42)),
  [S('hook1').end + 0.3, HD([-1.4, 2.3, -9.0], [0, 1.0, 0.3], 42)],
  // hook2
  ...cut(tBell - 0.1, DC([-3.0, 2.8, 15.5], [HX - 0.6, 2.7, HZ - 1.5], 44)),
  [tBridgeH - 0.2, DC([-2.8, 2.8, 15.0], [HX - 0.6, 2.7, HZ - 1.5], 44)],
  ...cut(tBridgeH - 0.15, Ac([0, 52, 24], [0, 0, -6], 46)),
  [tAndH - 0.1, Ac([0, 50, 23], [0, 0, -6], 46)],
  ...cut(tAndH - 0.05, Ac([2.2, 1.5, 14.5], [0, 3.0, 70], 16)),
  [tWhat - 0.2, Ac([2.2, 1.6, 14.0], [0, 3.0, 60], 18)],
  ...cut(tWhat - 0.15, Ac([0.5, 9.5, -21], [0, -3.2, 30], 26)),
  [S('hook2').end + 0.6, Ac([0.5, 9.3, -20.5], [0, -3.2, 30], 26)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HD([0, 2.7, 8.5], [0, 1.0, -8], 46)),
  [tFull - 0.15, HD([0, 2.6, 8.0], [0, 1.0, -8], 46)],
  ...cut(tFull - 0.1, HD([-0.7, 1.9, -10.5], [0.2, 0.9, 1.5], 42)),
  [tBut - 0.15, HD([-0.6, 1.9, -10.0], [0.2, 0.9, 1.5], 42)],
  ...cut(tBut - 0.1, Ac([26, 34, 24], [-6, 0, -12], 44)),
  [tWrong - 0.15, Ac([24, 32, 22], [-8, 0, -14], 44)],
  ...cut(tWrong - 0.1, S7(3, 4.2, 32, 3.0, 40)),
  [tEngine + 0.3, S7(4, 4.0, 34, 3.0, 40)],
  ...cut(tStall - 0.15, S7(15, 4.4, 30, 5.6, 42)),
  [S('wrong3').start + 1.0, S7(16, 4.4, 30, 5.0, 42)],
  ...cut(tNext - 0.1, MU([-7.5, 4.5, 13], [0.5, 1.2, 0], 44)),
  [tSign - 0.2, MU([-6.5, 4.0, 11.5], [0.8, 1.2, 1.0], 44)],
  ...cut(tSign - 0.15, MU([4.0, 2.6, 9.6], [1.2, 1.3, 2.0], 44)),
  [tRew0, MU([3.8, 2.6, 9.2], [1.2, 1.3, 2.0], 44)],
  // right
  ...cut(tRew1, HD([-1.3, 2.3, -9.0], [0, 1.0, 0.5], 42)),
  [tHaz - 0.15, HD([-1.2, 2.3, -8.5], [0, 1.0, 0.5], 42)],
  ...cut(tHaz - 0.1, HD([1.3, 2.1, 8.2], [0, 0.9, 0], 42)),
  [S('right2').end + 0.3, HD([1.2, 2.1, 7.8], [0, 0.9, 0], 42)],
  ...cut(t3 - 0.05, Ac([-0.3, 3.0, -10.5], [0, 1.8, 24], 34)),
  [tStops - 0.15, Ac([-0.3, 3.0, -10.0], [0, 2.0, 22], 34)],
  ...cut(tStops - 0.1, TRc([11.5, 4.2, -2.0], [0.6, 3.4, 6.2], 40)),
  [tPuff1 - 0.2, TRc([11.2, 4.2, -1.8], [0.6, 3.5, 6.2], 40)],
  ...cut(tPuff1 - 0.15, TRc([8.0, 4.6, -3.0], [0, 5.6, 1.5], 44)),
  [S('right3').end + 0.3, TRc([7.8, 4.6, -2.8], [0, 5.8, 1.5], 44)],
  ...cut(t4 - 0.05, DC([-6.5, 6.8, 17], [0.5, 0.8, 1.5], 44)),
  [tKeeper - 0.2, DC([-6.2, 6.6, 16.5], [0.5, 0.8, 1.5], 44)],
  ...cut(tKeeper - 0.15, DC([-4.0, 3.0, 15.5], [HX - 1.0, 2.0, HZ], 42)),
  [S('right4').end + 0.25, DC([-3.8, 3.0, 15.0], [HX - 1.0, 2.0, HZ], 42)],
  ...cut(t5 - 0.05, Ac([-44, 26, 30], [-4, 0, 0], 44)),
  [tClunkR - 0.15, Ac([-42, 24, 28], [-6, 0, 0], 44)],
  ...cut(tClunkR - 0.1, Ac([-26, 2.6, -0.8], [-4, 1.0, 0], 40)),
  [tTrain6 - 0.2, Ac([-26, 2.6, -0.8], [-10, 1.0, 0], 40)],
  ...cut(tTrain6 - 0.15, TRc([5.0, 4.4, -12], [0, 5.0, 4.0], 40)),
  [tAnd6 - 0.15, TRc([4.8, 4.4, -11.5], [0, 5.0, 4.0], 40)],
  ...cut(tAnd6 - 0.1, Ac([-48, 8.0, -12], [-14, 3.0, 6], 42)),
  [tOver - 0.2, Ac([-50, 7.0, -11], [-24, 2.2, 3], 42)],
  ...cut(tOver - 0.15, CW([-8.0, 4.4, 5.2], [0, 0.9, 0], 42)),
  [tExam, CW([-8.3, 4.6, 5.4], [0, 0.9, 0], 42)],
  [TOTAL, CW([-9.0, 4.8, 5.8], [0, 0.9, 0], 42)],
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
const chimney = (right, te) => V3(0, 5.1, trainZ(right, te) + 1.3);
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- deck ----
  const th = theta(t); const jolt = right && t > tClunkR - 0.05 && t < tClunkR + 0.45 ? 0.01 * Math.sin((t - tClunkR) * 40) * (1 - (t - tClunkR) / 0.5) : 0;
  TH = th; DECK.rotation.y = th + jolt; DECK.updateMatrixWorld(true);
  const ringing = (!right && t > tBell - 0.1 && t < tTurn + 1.0) || (right && t > tClunkR - 0.1 && t < tClunkR + 0.9);
  BELL.rotation.x = ringing ? 0.5 * Math.sin((t - tBell) * 10) : 0;
  // ---- train ----
  const tz = trainZ(right, t); TZ = tz; TRAIN.position.set(0, 0, tz);
  LOCO.userData.wheels.forEach(({ w, r }) => w.rotation.x = -tz / r);
  LOCO.userData.rods.forEach(({ r }) => { const a = -tz / 0.95; r.position.y = 0.95 + 0.38 * Math.sin(a); r.position.z = 5.4 + 0.38 * Math.cos(a); });
  const vtr = Math.abs(trainZ(right, t + 0.05) - trainZ(right, t - 0.05)) / 0.1;
  // chimney puffs: emission every P s, pure function of t
  { const P = vtr > 1 ? 0.3 : 0.7, N = 12, k0 = Math.floor(t / P);
    for (let k = 0; k < N; k++) { const te = (k0 - k) * P, age = t - te; if (age < 0 || age > 3.2) continue; if (right && te < tRew1 - 0.1) continue;
      const v = Math.abs(trainZ(right, te + 0.05) - trainZ(right, te - 0.05)) / 0.1; const st = clamp(v / 8, 0.25, 1);
      const p = chimney(right, te).add(V3(0.4 * Math.sin(te * 7), age * 2.6, age * 1.6 + (tz - trainZ(right, te)) * 0));
      puff(p, (1.0 + age * 1.8) * (0.7 + 0.5 * st), 0.8 * st * (1 - age / 3.2), age < 0.3 ? '#e8e8e8' : '#d9d9d9'); } }
  // big puffs on "Puff. Puff."
  if (right) for (const tp of [tPuff1, tPuff2]) { const d = t - tp + 0.05; if (d > 0 && d < 2.2) for (let k = 0; k < 6; k++) { const a = d - k * 0.06; if (a < 0) continue; puff(chimney(true, t).add(V3(0.6 * Math.sin(k * 2.1), 0.4 + a * 3.0, -0.2 + a * 0.4)), 1.6 + a * 2.2, 0.95 * (1 - a / 2.2), '#ffffff'); } }
  // whistle steam on "toots twice"
  if (right) for (const tw of [tToots, tToots + 0.6]) { const d = t - tw + 0.05; if (d > 0 && d < 1.0) for (let k = 0; k < 5; k++) { const a = d - k * 0.05; if (a < 0 || a > 0.7) continue; puff(V3(0, 4.4 + a * 2.2, tz + 6.6 + a * 0.5), 0.5 + a * 1.4, 0.9 * (1 - a / 0.7), '#ffffff'); } }
  // driver: waves on 'waits' + toots
  if (DRIVER) { const A = DRIVER.userData.arms; const wv = right && ((t > tWaits - 0.2 && t < t4) || (t > tToots - 0.2 && t < tBlows));
    A[0].rotation.z = wv ? -(2.6 + 0.35 * Math.sin(t * 9)) : -0.15; A[1].rotation.z = 0.15; DRIVER.position.x = 1.15 + (right && t > tSees - 0.3 ? 0.35 : 0); }
  // ---- hero ----
  let inShed = false, inMuseum = false;
  if (t < REW + 0.001) HL = V3(0, 0, hzH(t));
  else if (!right) { if (t < tExit) HL = V3(0, 0, hzW(t)); else inShed = true; if (t > tNext - 0.1) inMuseum = true; }
  else HL = V3(0, 0, hzR(t));
  MUSEUM.visible = inMuseum;
  if (inMuseum) { hero.position.set(MX, 0.3, 0); hero.rotation.set(0, -PI / 2 + 0.25, 0); hero.userData.prev = null; hero.userData.bodyG.rotation.set(0, 0, 0); hero.userData.wheels.forEach(w => w.rotation.x = 0); }
  else if (inShed) { const r = rW(t); const P = d7.clone().multiplyScalar(r); placeCar(hero, { x: P.x, z: P.z, h: PHI7 }); }
  else { const W0 = D2W(V3(0, 0, HL.z)); placeCar(hero, { x: W0.x, z: W0.z, h: th + jolt }); }
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  // burnout smoke
  if (!right && t > tFull - 0.05 && t < tLaunch + 0.6) { const d = t - tFull; for (let k = 0; k < 14; k++) { const ph = (d * 1.6 + k / 14) % 1; const side = k % 2 ? 1 : -1; puff(hero.localToWorld(V3(side * 0.85, 0.3 + ph * 1.1, 1.5 + ph * 2.6)), 0.7 + ph * 1.8, 0.6 * (1 - ph) * (1 - clamp((t - tLaunch) / 0.6)), '#ececec'); } }
  // hazards
  const haz = right && t > tHaz - 0.05 && t < tRoll; blink(hero, t, haz, haz); hazM.opacity = haz && Math.floor(t * 2.6) % 2 === 0 ? 0.85 : 0;
  // ---- stall 7 doors ----
  for (let k = 1; k <= NST; k++) { const cl = k === 7 && !right ? ramp(t, tClunkW - 0.55, tClunkW) : 0; DOORS[k].forEach(({ hg, s }) => hg.rotation.y = s * (1.75 * (1 - cl))); }
  if (!right && t > tClunkW - 0.05 && t < tClunkW + 0.9) { const d = t - tClunkW; for (let k = 0; k < 10; k++) { const a = clamp(d * 1.3 - hash(k) * 0.1); const P = d7.clone().multiplyScalar(RF - 0.6).add(V3((hash(k + 4) - 0.5) * 5, 0.4 + a * 1.5, 0)); puff(P, 0.9 + a * 1.6, 0.5 * (1 - a), '#cdbfa8'); } }
  // ---- keeper ----
  { const A = KEEP.userData.arms; const bellPull = !right && t > tBell - 0.2 && t < tTurn + 0.8; const wave = right && t > t4 - 0.1 && t < S('right4').end + 0.3; const lean = right && t > tKeeper - 0.4 && t < S('right4').end + 0.3 ? 1 : 0;
    A[0].rotation.set(0, 0, wave ? -(2.5 + 0.4 * Math.sin(t * 9)) : bellPull ? -(2.2 + 0.25 * Math.sin(t * 10)) : -0.1);
    A[1].rotation.set(0, 0, wave ? 2.5 + 0.4 * Math.sin(t * 9 + 1) : 0.1);
    KEEP.position.x = HX - 0.75 - 0.35 * lean; KEEP.userData.mouth.scale.set(1, wave ? 1.8 : 1, 1); }
  // ---- smoke ring ----
  SRING.visible = false;
  if (right && t > tBlows - 0.1) { const C0 = chimney(true, t).add(V3(0, 0.2, 0)); const tgt = hero.localToWorld(V3(0, 2.25, 0.1)); const t0 = tBlows - 0.05, t1 = tRoof - 0.05; const u = clamp((t - t0) / (t1 - t0));
    SRING.visible = true;
    if (u < 1) { const ue = ease(u); const p = C0.clone().lerp(tgt, ue); p.y += 6 * Math.sin(PI * ue); SRING.position.copy(p);
      const dir = tgt.clone().sub(C0).normalize(); const qA = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), dir), qB = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(0, 1, 0)); SRING.quaternion.copy(qA).slerp(qB, smooth2(u));
      SRING.scale.setScalar(lerp(0.55, 1.0, ue)); RINGM.opacity = 0.92; }
    else { const d = t - t1; SRING.position.copy(tgt).add(V3(0, 0.08 * Math.sin(d * 2.4), 0)); SRING.quaternion.setFromUnitVectors(V3(0, 0, 1), V3(0, 1, 0)); SRING.rotateZ(d * 0.6); SRING.scale.setScalar(1.0 + 0.03 * Math.sin(d * 3)); RINGM.opacity = 0.92; } }
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (right && Math.abs(t - tClunkR) < 0.3) ? 0.05 : (!right && Math.abs(t - tClunkW) < 0.3) ? 0.05 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 0.8, 0))), keep: project(KEEP.localToWorld(V3(0, 2.2, 0))), drv: DRIVER ? project(DRIVER.localToWorld(V3(0, 2.2, 0))) : null, num7: project(d7.clone().multiplyScalar(RF - 0.3).add(V3(0, 6.75, 0))), ring: project(SRING.position.clone()) };
}
function smooth2(u) { u = clamp(u); return u * u * (3 - 2 * u); }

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
  if (t < S('hook2').start) { P_('SHORTCUT: OLD RAILWAY YARD', '#1565c0', tShort - 0.1, tYou1 - 0.2, 44); P_('CHECKING THE MAP...', '#1565c0', tCheck - 0.15, S('hook1').end + 0.3, 50); }
  if (!right) {
    floatText('DING! DING!', W / 2, 760, t, tBell - 0.05, tBridgeH - 0.1, 110, YEL, -0.08);
    P_('THE BRIDGE IS TURNING', '#e65100', tTurn - 0.3, tAndH - 0.1, 50, iconWarn);
    P_('A STEAM TRAIN!', RED, tSteam - 0.1, tWhat - 0.2, 58, iconWarn);
    P_('GET OFF! FULL THROTTLE!', RED, tGet - 0.1, tBut - 0.15, 50);
    P_('STILL TURNING...', RED, tStill - 0.1, tWrong - 0.15, 56);
    P_('WRONG TRACK!', RED, tWrong - 0.1, tEngine - 0.15, 60, iconX);
    P_('THE ENGINE SHED', RED, tEngine - 0.1, tStall - 0.15, 54);
    P_('STALL No. 7', RED, tStall - 0.1, S('wrong3').start - 0.1, 60);
    if (screen.num7 && t > tStall - 0.1 && t < S('wrong3').start + 0.6) hudRing(d7.clone().multiplyScalar(RF - 0.3).add(V3(0, 6.75, 0)), 95, t, tStall - 0.05, S('wrong3').start + 0.6);
    floatText('CLUNK!', W / 2, 800, t, tClunkW - 0.05, tClunkW + 0.9, 130, YEL, -0.06);
    P_('NEXT MORNING...', '#5d4037', tNext - 0.1, tMuseum - 0.15, 54);
    P_('RAILWAY MUSEUM', RED, tMuseum - 0.1, tSign - 0.15, 58);
    P_('OLD CAR – DO NOT TOUCH', RED, tSign - 0.1, tRew0 - 0.05, 48);
  } else {
    P_('STAY ON THE BRIDGE', GREEN, tStay - 0.1, tHand - 0.15, 54, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tHaz - 0.15, 56, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, t3 - 0.1, 56, iconCheck);
    P_('THE TRAIN SEES YOU', GREEN, tSees - 0.1, tStops - 0.15, 54, iconCheck);
    P_('IT STOPS AND WAITS', GREEN, tStops - 0.1, tPuff1 - 0.15, 54, iconCheck);
    floatText('PUFF!', W / 2 - 150, 700, t, tPuff1 - 0.05, tPuff1 + 0.8, 120, '#ffffff', -0.1);
    floatText('PUFF!', W / 2 + 150, 820, t, tPuff2 - 0.05, tPuff2 + 0.8, 120, '#ffffff', 0.08);
    P_('ONE FULL TURN', GREEN, t4 - 0.1, tWhee - 0.1, 58);
    floatText('WHEEE!', W / 2, 760, t, tWhee - 0.05, tKeeper - 0.1, 140, YEL, -0.08);
    bubble('HAVE FUN!', screen.keep, tKeeper - 0.1, S('right4').end + 0.2, 52);
    P_('EXACTLY AT YOUR ROAD', GREEN, tExactly - 0.1, tClunkR - 0.1, 54, iconCheck);
    floatText('CLUNK!', W / 2, 780, t, tClunkR - 0.05, tClunkR + 0.8, 130, YEL, -0.06);
    floatText('TOOT! TOOT!', W / 2, 760, t, tToots - 0.05, tAnd6 - 0.1, 110, YEL, -0.06);
    P_('A PERFECT SMOKE RING', GREEN, tBlows - 0.1, tExam - 0.2, 50, iconHeart);
  }
}
window.dbg = { hero, DECK, TRAIN, theta, trainZ };
start(update, hud);
