// Episode 83: Brand-new road, fresh black asphalt, not a single line yet. Then the road-marking machine comes – as big as
// a house – and paints the lines right over your car (white stripe across your roof).
// wrong: get away from it, full throttle -> the machine thinks you're the lead car: it follows you and paints wherever you go,
//        left, right, round and round -> the line goes all the way around you: you're the middle of the new roundabout,
//        flowers on your roof
// right: be a good lead car: hazards on, nice and slow, dead straight -> perfect dashes behind you -> lead it once around the
//        new roundabout: a perfect circle -> the happy painter climbs down with his little brush -> two racing stripes
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, placeCar, applyCam, makeLandscape, blink,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass,
  grassTex, _m, _q, _v, _s, _c, _e
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PI = Math.PI;

// ---------------- timing ----------------
const tFresh = WT('hook1', 'Fresh'), tNot = WT('hook1', 'Not'), tLine0 = WT('hook1', 'line');
const tThenH = WT('hook2', 'Then'), tMach = WT('hook2', 'machine'), tAs = WT('hook2', 'As'), tHouse = WT('hook2', 'house'), tAndH = WT('hook2', 'And'), tPaintsH = WT('hook2', 'paints'), tOverH = WT('hook2', 'over'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tThinks = WT('wrong2', 'thinks'), tLead = WT('wrong2', 'lead'), tFollows = WT('wrong2', 'follows'), tWher = WT('wrong2', 'wherever'), tLeft = WT('wrong2', 'Left'), tRightW = WT('wrong2', 'Right'), tRound = WT('wrong2', 'Round');
const tUntil = WT('wrong3', 'Until'), tAround = WT('wrong3', 'around'), tNowW = WT('wrong3', 'Now'), tMiddle = WT('wrong3', 'middle'), tRb = WT('wrong3', 'roundabout'), tFlowers = WT('wrong3', 'flowers'), tRoofW = WT('wrong3', 'roof');
const tBe = WT('right2', 'Be'), tHaz = WT('right2', 'Hazard'), tNice = WT('right2', 'Nice'), tDead = WT('right2', 'Dead');
const tFol = WT('right3', 'follows'), tPerfL = WT('right3', 'perfect'), tD1 = WT('right3', 'Dash', 0), tD2 = WT('right3', 'Dash', 1), tD3 = WT('right3', 'Dash', 2);
const tThenR = WT('right4', 'Then'), tOnce = WT('right4', 'once'), tRbR = WT('right4', 'roundabout'), tPerfC = WT('right4', 'perfect'), tCircle = WT('right4', 'circle');
const tPainter = WT('right5', 'painter'), tHappy = WT('right5', 'happy'), tClimbs = WT('right5', 'climbs'), tBrush = WT('right5', 'brush');
const tGives = WT('right6', 'gives'), tRacing = WT('right6', 'racing'), tStripes = WT('right6', 'stripes'), tPerfS = WT('right6', 'Perfectly'), tStraight = WT('right6', 'straight');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- helpers ----------------
function mono(keys) {
  const n = keys.length, ts = keys.map(k => k[0]), vs = keys.map(k => k[1]), d = [];
  for (let i = 0; i < n - 1; i++) d.push((vs[i + 1] - vs[i]) / (ts[i + 1] - ts[i]));
  const m = [d[0]]; for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2); m.push(d[n - 2]);
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1]; let i = 0; while (t > ts[i + 1]) i++;
    const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * h * m[i + 1]; };
}
// polyline path with arc length; s measured from the point z = 0 on the road (s0 = -250 at z = +250)
function mkPath(pts, s0 = -250) { const P = pts.map(p => new THREE.Vector2(p[0], p[1])); const cum = [0]; for (let i = 1; i < P.length; i++) cum.push(cum[i - 1] + P[i].distanceTo(P[i - 1])); return { P, cum, len: cum[cum.length - 1], s0 }; }
function at(path, s) {
  let q = clamp(s - path.s0, 0, path.len); const c = path.cum; let lo = 0, hi = c.length - 1;
  while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (c[mid] <= q) lo = mid; else hi = mid; }
  const a = path.P[lo], b = path.P[hi], u = (q - c[lo]) / Math.max(1e-6, c[hi] - c[lo]);
  return { x: lerp(a.x, b.x, u), z: lerp(a.y, b.y, u), h: Math.atan2(-(b.x - a.x), -(b.y - a.y)) };
}
const line = (x0, z0, x1, z1, step = 0.5) => { const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, z1 - z0) / step)), o = []; for (let i = 0; i <= n; i++) o.push([lerp(x0, x1, i / n), lerp(z0, z1, i / n)]); return o; };
const circ = (cx, cz, R, a0, a1, step = 0.4) => { const n = Math.ceil(Math.abs(a1 - a0) * R / step), o = []; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); o.push([cx + R * Math.cos(a), cz + R * Math.sin(a)]); } return o; };
const join = (...ls) => { const o = []; ls.forEach(l => l.forEach(p => { const q = o[o.length - 1]; if (!q || Math.hypot(q[0] - p[0], q[1] - p[1]) > 1e-4) o.push(p); })); return o; };
function catm(pts, step = 0.5) { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], 0, p[1])), false, 'centripetal'); const n = Math.ceil(c.getLength() / step); return c.getSpacedPoints(n).map(v => [v.x, v.z]); }

// ---------------- geometry of the story ----------------
const RR = 8, D1 = 36, CR = V3(-RR, 0, -D1);                 // right: ring around the island stake
const RW_ = 9, ZT = -128, CW = V3(-RW_, 0, ZT);             // wrong: loop tangent to the road at z = ZT
const PATH_R = mkPath(join(line(0, 250, 0, -D1), circ(CR.x, CR.z, RR, 0, -2 * PI), line(0, -D1, 0, -420)));
const sRingR0 = D1, sRingR1 = D1 + 2 * PI * RR;
const prefW = join(line(0, 250, 0, -80), catm([[0, -80], [0, -88], [-3.4, -99], [3.4, -110], [0, -120], [0, ZT]]));
const loopW = circ(CW.x, CW.z, RW_, 0, -2 * PI);
const PATH_MW = mkPath(join(prefW, loopW, circ(CW.x, CW.z, RW_, -2 * PI, -2 * PI - 0.5)));
const sTW = PATH_MW.cum[prefW.length - 1] + PATH_MW.s0;    // s of the tangent point
const DIV = 0.8;                                            // hero leaves the loop after 80 %
const pDiv = [CW.x + RW_ * Math.cos(-2 * PI * DIV), CW.z + RW_ * Math.sin(-2 * PI * DIV)];
const inward = []; { // quadratic bezier from the loop (tangent) into the centre
  const a = -2 * PI * DIV, tg = [Math.sin(a), -Math.cos(a)];   // direction of travel for decreasing angle
  const c1 = [pDiv[0] + tg[0] * 4.5, pDiv[1] + tg[1] * 4.5];
  for (let i = 0; i <= 30; i++) { const u = i / 30; inward.push([(1 - u) * (1 - u) * pDiv[0] + 2 * u * (1 - u) * c1[0] + u * u * CW.x, (1 - u) * (1 - u) * pDiv[1] + 2 * u * (1 - u) * c1[1] + u * u * CW.z]); } }
const PATH_HW = mkPath(join(prefW, circ(CW.x, CW.z, RW_, 0, -2 * PI * DIV), inward));
const sDiv = sTW + 2 * PI * RW_ * DIV, sHWend = PATH_HW.len + PATH_HW.s0, sMWfull = sTW + 2 * PI * RW_;

// hook (both branches): hero brakes to s = 0, the machine comes from behind and stops with its nozzle just past the bonnet
const MS0 = 2.6;
const hookH = mono([[0, -66], [5.0, -36], [9.5, -6.5], [11.5, 0], [13, 0]]);
const hookM = mono([[0, -215], [5.4, -95], [7.6, -27], [9.2, -14.5], [11.6, MS0], [13, MS0]]);
// wrong
const sHW = mono([[0, 0], [16.25, 0], [17.0, 3.5], [18.3, 15], [tLeft - 0.1, 99], [tRightW, 110.5], [tRound + 0.15, sTW], [26.9, sDiv], [27.4, sDiv + 5], [28.0, sHWend]]);
const TAU = 0.6;
const sMWtail = mono([[26.9 + TAU, sDiv], [28.35, sMWfull], [28.9, sMWfull + 1.6], [29.2, sMWfull + 1.7]]);
const sMW = t => t - TAU < 26.9 ? Math.max(MS0, sHW(t - TAU)) : sMWtail(t);
// right
const sHR = mono([[0, 0], [tNice, 0], [tNice + 1.2, 3], [tPerfL, 26], [tThenR + 0.1, D1], [tCircle + 0.2, sRingR1], [52.3, sRingR1 + 10], [53.0, sRingR1 + 12.5], [60.3, sRingR1 + 12.5], [62.3, sRingR1 + 22], [TOTAL, sRingR1 + 100]]);
const sMR = t => clamp(sHR(t) - 7.2, MS0, sRingR1 + 5.3);

// ---------------- world ----------------
scene.background = new THREE.Color('#9fd0ff'); scene.fog.color.set('#bfe0ff');
const RWID = 4.4;
const asphT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#2c2d31'; c.fillRect(0, 0, w, h); for (let i = 0; i < 26000; i++) { const v = 30 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 3})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } }, true);
const fresh = L('#ffffff', { map: asphT });
plane(-RWID, RWID, -420, 250, fresh, 0.04, 10);
// verge gravel strips
const grav = L('#a79f90'); plane(-RWID - 0.9, -RWID, -420, 250, grav, 0.045, 4); plane(RWID, RWID + 0.9, -420, 250, grav, 0.045, 4);
// the new junction area (plaza) on the left
{ const pts = [[-RWID, -16], [-RWID, -170], [-27, -170], [-27, -16]]; const sh = new THREE.Shape(); sh.moveTo(pts[0][0], -pts[0][1]); pts.slice(1).forEach(p => sh.lineTo(p[0], -p[1]));
  const g = new THREE.ShapeGeometry(sh); g.rotateX(-PI / 2); const uv = g.attributes.uv, pos = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, pos.getX(i) / 10, pos.getZ(i) / 10);
  const m = new THREE.Mesh(g, fresh); m.position.y = 0.042; m.receiveShadow = true; scene.add(m);
  plane(-27.9, -27, -170, -16, grav, 0.045, 3); }
makeLandscape({ avoid: (x, z) => (x > -40 && x < 18 && z > -200 && z < 60) || Math.abs(x) < 14, fieldAvoid: (x, z, w, d) => Math.abs(x + 10) - w / 2 < 40 && z - d / 2 < 80 && z + d / 2 > -220, near: [0, -60, 120, 320], trees: 1500, seed: 8801 });
// cones along the plaza edge + sign
const coneM = L('#ff6d00'), whiteM = L('#ffffff');
{ const list = []; for (let z = -20; z > -168; z -= 6) list.push([-27.4, z]); for (let x = -24; x < -5; x += 6) list.push([x, -168.5]);
  const cg = new THREE.ConeGeometry(0.24, 0.8, 10); const cI = new THREE.InstancedMesh(cg, coneM, list.length); list.forEach((p, i) => { _m.compose(_v.set(p[0], 0.42, p[1]), _q.identity(), _s.set(1, 1, 1)); cI.setMatrixAt(i, _m); }); cI.castShadow = true; scene.add(cI); }
const signT = canvasTex(512, 320, (c, w, h) => { c.fillStyle = '#ffd60a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#111'; c.lineWidth = 14; c.strokeRect(10, 10, w - 20, h - 20);
  c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '900 64px Inter'; c.fillText('NEW', w / 2, 92, w - 60); c.fillText('ROUNDABOUT', w / 2, 168, w - 60); c.font = '800 46px Inter'; c.fillText('COMING SOON', w / 2, 250, w - 60);
  c.lineWidth = 10; c.beginPath(); c.arc(w - 70, 70, 34, 0, PI * 2); c.stroke(); });
{ const g = new THREE.Group(); g.position.set(7.4, 0, -14); g.rotation.y = -0.25; scene.add(g);
  for (const x of [-1.3, 1.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.2, 8), STD('#888', { metalness: 0.6 })); p.position.set(x, 1.6, 0); p.castShadow = true; g.add(p); }
  const b = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), L('#fff', { map: signT })); b.position.set(0, 2.5, 0.08); b.castShadow = true; g.add(b);
  const bb = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2.0), L('#888')); bb.position.set(0, 2.5, 0.06); bb.rotation.y = PI; g.add(bb); }
// island stake (centre of the planned roundabout)
{ const g = new THREE.Group(); g.position.copy(CR); scene.add(g);
  const st = canvasTex(64, 256, (c, w, h) => { for (let y = 0; y < h; y += 32) { c.fillStyle = (y / 32) % 2 ? '#fff' : '#e11d2e'; c.fillRect(0, y, w, 32); } });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), L('#fff', { map: st })); p.position.y = 1.1; p.castShadow = true; g.add(p);
  const f = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.42), new THREE.MeshLambertMaterial({ color: '#ff3d00', side: THREE.DoubleSide })); f.position.set(0.35, 1.95, 0); g.add(f);
  const pile = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.5, 12), L('#7a5a3a')); pile.position.y = 0.25; pile.castShadow = pile.receiveShadow = true; g.add(pile); }

// ---------------- paint ribbons ----------------
const paintM = new THREE.MeshLambertMaterial({ color: '#ffffff', vertexColors: true, transparent: false, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, emissive: '#555555' });
function ribbon(samples, w) { // samples: [{t,x,z,h,on}]
  const n = samples.length, pos = new Float32Array(n * 2 * 3), col = new Float32Array(n * 2 * 4), idx = [];
  samples.forEach((p, i) => { const rx = Math.cos(p.h), rz = -Math.sin(p.h);
    pos.set([p.x - rx * w / 2, 0.075, p.z - rz * w / 2, p.x + rx * w / 2, 0.075, p.z + rz * w / 2], i * 6);
    const a = p.on ? 1 : 0; col.set([1, 1, 1, a, 1, 1, 1, a], i * 8);
    if (i < n - 1) { const a0 = 2 * i, b0 = a0 + 1, c0 = a0 + 2, d0 = a0 + 3; idx.push(a0, c0, b0, b0, c0, d0); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 4)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, paintM); m.receiveShadow = true; m.frustumCulled = false; m.userData.noAO = true; m.material.side = THREE.DoubleSide; scene.add(m); m.userData.ts = samples.map(s => s.t); return m;
}
function showUpTo(rb, t) { const ts = rb.userData.ts; let lo = 0, hi = ts.length - 1; if (t < ts[0]) { rb.geometry.setDrawRange(0, 0); return; } while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (ts[mid] <= t) lo = mid; else hi = mid; } rb.geometry.setDrawRange(0, lo * 6); }

// ---------------- machine state ----------------
// hero top profile (car local z -> roof height) for the nozzle riding over the car
const PROF = [[-2.2, 0.62], [-2.12, 0.8], [-1.95, 0.93], [-1.4, 0.995], [-1.08, 1.0], [-0.72, 1.42], [-0.5, 1.53], [-0.42, 1.64], [0.6, 1.64], [0.7, 1.5], [1.3, 1.0], [1.95, 0.97], [2.12, 0.86], [2.22, 0.62]];
const topY = z => { if (z < PROF[0][0] || z > PROF[PROF.length - 1][0]) return 0; for (let i = 1; i < PROF.length; i++) if (z <= PROF[i][0]) { const a = PROF[i - 1], b = PROF[i]; return lerp(a[1], b[1], (z - a[0]) / (b[0] - a[0])); } return 0; };
function heroPose(t) {
  const right = isRight(t);
  if (t < REW_TARGET + 0.001 || (!right && t < 16.25) || (right && t < tNice)) { const s = t < 13 ? hookH(t) : 0; return { ...at(PATH_R, s), s }; }
  if (!right) { const s = sHW(t); return { ...at(PATH_HW, s), s }; }
  const s = sHR(t); return { ...at(PATH_R, s), s };
}
function machPose(t) {
  const right = isRight(t);
  if (t < 13 || (!right && t < 17) || (right && t < tNice)) { const s = t < 13 ? hookM(t) : MS0; return { ...at(PATH_R, s), s, on: true }; }
  if (!right) { const s = sMW(t); return { ...at(PATH_MW, s), s, on: s <= sMWfull + 0.2 }; }
  const s = sMR(t); const on = (s < D1 - 0.2 && ((s - MS0) % 6 + 6) % 6 < 3) || (s >= sRingR0 - 0.05 && s <= sRingR1 + 0.1);
  return { ...at(PATH_R, s), s, on };
}
// paint on the car while the nozzle passes over it (hook only)
function overCar(t) { if (t > 13) return false; const hz = -hookH(t), mz = -hookM(t); return Math.abs(mz - hz) < 2.25; }
// sample traces
function trace(t0, t1, mp) { const o = []; for (let t = t0; t <= t1 + 1e-6; t += 1 / 30) { const p = mp(t); o.push({ t, x: p.x, z: p.z, h: p.h, on: p.on && !overCar(t) }); } return o; }
const hookTr = trace(3.0, REW_TARGET, machPose);
const rbW = ribbon(hookTr.concat(trace(REW_TARGET + 1 / 30, tRew0, machPose)), 0.3);
const rbR = ribbon(hookTr.concat(trace(tRew1, TOTAL, t => machPose(Math.max(t, tRew0 + 0.6)))), 0.3);

// ---------------- the machine ----------------
const MACH = new THREE.Group(); scene.add(MACH);
const yel = STD('#ffc400', { roughness: 0.45, metalness: 0.15 }), dark = STD('#2b2d31', { roughness: 0.6 }), grey = STD('#8a9096', { metalness: 0.5, roughness: 0.4 });
const chevT = canvasTex(256, 128, (c, w, h) => { c.fillStyle = '#ffc400'; c.fillRect(0, 0, w, h); c.fillStyle = '#151515'; for (let x = -128; x < w + 128; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 32 + h, 0); c.lineTo(x + h, 0); c.fill(); } }, true);
const LX = 5.5, BEAMY = 5.4;
const MW = [];
{ const add = (geo, mat, x, y, z, p = MACH) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; p.add(m); return m; };
  for (const s of [-1, 1]) {
    add(new THREE.BoxGeometry(1.1, 0.9, 5.2), yel, s * LX, 1.05, 0);                       // bogie
    const ct = chevT.clone(); ct.needsUpdate = true; ct.repeat.set(1, 3);
    add(new THREE.BoxGeometry(0.9, BEAMY - 1.4, 1.3), [yel, yel, yel, yel, L('#fff', { map: ct }), L('#fff', { map: ct })], s * LX, 1.5 + (BEAMY - 1.5) / 2, 0); // leg
    for (const z of [-1.8, 1.8]) { const wg = new THREE.Group(); wg.position.set(s * LX, 0.78, z); MACH.add(wg);
      const ty = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.62, 26), STD('#1b1b1d', { roughness: 0.9 })); ty.rotation.z = PI / 2; ty.castShadow = true; wg.add(ty);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.64, 18), yel); rim.rotation.z = PI / 2; wg.add(rim);
      for (let k = 0; k < 4; k++) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.1, 0.62), grey); b.rotation.x = k * PI / 4; wg.add(b); } MW.push(wg); } }
  const bt = canvasTex(1024, 160, (c, w, h) => { c.fillStyle = '#ffc400'; c.fillRect(0, 0, w, h); c.fillStyle = '#151515'; c.fillRect(0, 0, w, 16); c.fillRect(0, h - 16, w, 16);
    c.font = '900 92px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('LINE-O-MATIC 3000', w / 2, h / 2 + 4, w - 60); });
  const beam = add(new THREE.BoxGeometry(2 * LX + 1.0, 1.5, 3.0), [yel, yel, yel, dark, L('#fff', { map: bt }), L('#fff', { map: bt })], 0, BEAMY + 0.75, 0);
  // ladder on the left leg (outside)
  for (let y = 1.7; y < BEAMY; y += 0.42) add(new THREE.BoxGeometry(0.06, 0.06, 0.7), grey, -LX - 0.55, y, -0.9);
  for (const z of [-1.25, -0.55]) add(new THREE.BoxGeometry(0.06, BEAMY - 1.5, 0.06), grey, -LX - 0.55, 1.5 + (BEAMY - 1.5) / 2, z);
  // paint tank on top
  const tk = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#f4f4f4'; c.fillRect(0, 0, w, h); c.fillStyle = '#e11d2e'; c.font = '900 70px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WHITE PAINT', w / 2, h / 2 + 4); });
  const tank = add(new THREE.CylinderGeometry(0.85, 0.85, 4.2, 24), L('#fff', { map: tk }), 3.2, BEAMY + 2.35, 0.3); tank.rotation.z = PI / 2;
  // cab (open front window) on top, centre
  add(new THREE.BoxGeometry(2.4, 0.15, 2.2), yel, -0.6, BEAMY + 1.58, 0);
  add(new THREE.BoxGeometry(2.4, 0.15, 2.2), yel, -0.6, BEAMY + 3.65, 0);
  for (const [x, z] of [[-1.75, -1.05], [0.55, -1.05], [-1.75, 1.05], [0.55, 1.05]]) add(new THREE.BoxGeometry(0.12, 2.0, 0.12), yel, x, BEAMY + 2.6, z);
  add(new THREE.BoxGeometry(2.4, 0.9, 0.08), yel, -0.6, BEAMY + 2.05, 1.08);
  for (const s of [-1, 1]) { const b = add(new THREE.SphereGeometry(0.22, 14, 10), new THREE.MeshBasicMaterial({ color: '#ff9800', toneMapped: false }), s * (LX + 0.1), BEAMY + 1.65, -1.2); b.userData.beacon = true; b.castShadow = false; }
  // nozzle carriage under the beam
  add(new THREE.BoxGeometry(1.2, 0.5, 1.0), grey, 0, BEAMY - 0.25, 0);
}
const ARM = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1, 10), grey); ARM.castShadow = true; MACH.add(ARM);
const NOZ = new THREE.Group(); MACH.add(NOZ);
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.26, 0.42), STD('#e11d2e')); b.position.y = 0.2; b.castShadow = true; NOZ.add(b);
  const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.2, 12), STD('#333', { metalness: 0.6 })); c.rotation.x = PI; c.position.y = 0.0; NOZ.add(c); }
const BEACONS = []; MACH.traverse(o => { if (o.userData.beacon) BEACONS.push(o); });
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const BHALO = BEACONS.map(b => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffa000', transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(1.3); scene.add(s); return s; });
const SPRAY = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, k: hash(i + 5) }; });

// ---------------- painter ----------------
const PT = new THREE.Group(); scene.add(PT); const PTS = {};
{ const skin = STD('#f0c39d', { roughness: 0.7 }), suit = STD('#f5f5f5', { roughness: 0.7 });
  const add = (geo, mat, x, y, z, p = PT) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; };
  const body = new THREE.Group(); PT.add(body); PTS.body = body;
  add(new THREE.CylinderGeometry(0.3, 0.34, 0.85, 14), suit, 0, 0.98, 0, body);
  for (const s of [-1, 1]) { const lg = new THREE.Group(); lg.position.set(s * 0.15, 0.6, 0); body.add(lg); add(new THREE.CylinderGeometry(0.11, 0.11, 0.58, 8), suit, 0, -0.29, 0, lg); add(new THREE.BoxGeometry(0.17, 0.1, 0.28), dark, 0, -0.58, -0.05, lg); PTS['leg' + s] = lg; }
  // paint splashes on the overall
  for (let k = 0; k < 5; k++) add(new THREE.SphereGeometry(0.05, 6, 5), STD(['#1e88e5', '#e11d2e', '#ffd60a'][k % 3]), (hash(k) - 0.5) * 0.4, 0.8 + hash(k + 3) * 0.4, -0.31, body);
  const head = new THREE.Group(); head.position.set(0, 1.62, 0); body.add(head); PTS.head = head;
  add(new THREE.SphereGeometry(0.27, 20, 14), skin, 0, 0, 0, head);
  add(new THREE.SphereGeometry(0.285, 18, 10, 0, PI * 2, 0, PI / 2), STD('#e11d2e'), 0, 0.06, 0, head);
  const peak = add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 16, 1, false, 0, PI), STD('#e11d2e'), 0, 0.07, -0.2, head); peak.rotation.y = PI / 2;
  PTS.eyes = [-1, 1].map(s => { const e = add(new THREE.SphereGeometry(0.06, 12, 8), STD('#fff'), s * 0.1, 0.03, -0.235, head); const p = add(new THREE.SphereGeometry(0.032, 8, 6), STD('#111'), 0, 0, -0.04, e); return e; });
  add(new THREE.SphereGeometry(0.06, 10, 8), STD('#e8a07a'), 0, -0.05, -0.27, head);
  const mus = add(new THREE.CapsuleGeometry(0.035, 0.22, 4, 8), STD('#3b2a1e'), 0, -0.12, -0.25, head); mus.rotation.z = PI / 2;
  PTS.smile = add(new THREE.TorusGeometry(0.07, 0.016, 6, 12, PI), STD('#7a1f1f'), 0, -0.17, -0.235, head); PTS.smile.rotation.z = PI;
  // headphones
  const band = add(new THREE.TorusGeometry(0.29, 0.03, 6, 20, PI), dark, 0, 0.02, 0, head);
  for (const s of [-1, 1]) add(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 14), STD('#1e88e5'), s * 0.29, 0.0, 0, head).rotation.z = PI / 2;
  // arms
  for (const s of [-1, 1]) { const sh = new THREE.Group(); sh.position.set(s * 0.36, 1.3, 0); body.add(sh); add(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 8), suit, 0, -0.27, 0, sh); add(new THREE.SphereGeometry(0.09, 10, 8), skin, 0, -0.58, 0, sh); PTS['arm' + s] = sh; }
  // little brush in the right hand
  const br = new THREE.Group(); br.position.set(0, -0.62, 0); PTS['arm1'].add(br); PTS.brush = br;
  add(new THREE.CylinderGeometry(0.025, 0.025, 0.32, 6), STD('#a1662f'), 0, -0.12, -0.06, br).rotation.x = -0.6;
  add(new THREE.BoxGeometry(0.12, 0.1, 0.04), STD('#ddd'), 0, -0.25, -0.15, br);
  add(new THREE.BoxGeometry(0.12, 0.05, 0.045), STD('#fff', { emissive: '#666' }), 0, -0.31, -0.18, br);
  PT.traverse(o => { if (o.isMesh) o.castShadow = true; }); }

// ---------------- cars ----------------
const hero = makeCar('#e53935');
// stripes on the car: centre stripe (hook) and two racing stripes (right way)
function stripeGeo(x, w) { const zs = []; for (let z = 2.2; z >= -2.2; z -= 0.05) zs.push(z); const pos = [], idx = [];
  zs.forEach((z, i) => { const y = topY(z) + 0.018; pos.push(x - w / 2, y, z, x + w / 2, y, z); if (i < zs.length - 1) { const a = 2 * i; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); g.userData.zs = zs; return g; }
const stripeM = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.3, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
const SC = new THREE.Mesh(stripeGeo(0, 0.2), stripeM); hero.userData.bodyG.add(SC);
const SR = [-0.24, 0.24].map(x => { const m = new THREE.Mesh(stripeGeo(x, 0.3), stripeM); hero.userData.bodyG.add(m); return m; });
const _unusedReveal = (m, zFrom, zTo) => { const zs = m.geometry.userData.zs; let a = 0, b = 0; zs.forEach((z, i) => { if (z <= zFrom + 1e-6 && a === 0 && i > 0) a = i; }); let i0 = zs.findIndex(z => z <= zFrom), i1 = zs.findIndex(z => z < zTo); if (i0 < 0) i0 = zs.length; if (i1 < 0) i1 = zs.length; m.geometry.setDrawRange(Math.min(i0, i1) * 6, Math.max(0, i1 - 1 - i0) * 6); };
// hazards
const hzM = new THREE.SpriteMaterial({ map: glowT, color: '#ffae00', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.2], [0.82, 0.78, -2.2], [-0.78, 0.86, 2.24], [0.78, 0.86, 2.24]].forEach(p => { const s = new THREE.Sprite(hzM); s.scale.setScalar(0.85); s.position.set(...p); hero.userData.bodyG.add(s); });
const SMOKE = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#d6d6d6', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
// flowers: pots flying onto the roof + an island of flowers around the car (wrong way)
const POTS = [[-0.35, -0.15], [0.32, 0.25], [0.0, 0.55]].map(([x, z], i) => { const g = new THREE.Group(); scene.add(g);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 14), STD('#c0623a')); p.position.y = 0.15; g.add(p);
  const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), STD('#3f9a35', { flatShading: true })); leaf.position.y = 0.38; g.add(leaf);
  for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), STD(['#ff4081', '#ffd60a', '#ff7043'][i])); const a = k * 2 * PI / 5; f.position.set(Math.cos(a) * 0.14, 0.5 + hash(k + i) * 0.06, Math.sin(a) * 0.14); g.add(f); }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); return { g, x, z, i }; });
const BED = (() => { const list = []; for (let k = 0; k < 26; k++) { const a = k / 26 * 2 * PI, r = 3.3 + hash(k) * 0.6; list.push([CW.x + r * Math.cos(a), CW.z + r * Math.sin(a), k]); }
  const geo = new THREE.SphereGeometry(0.32, 8, 6); const I = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ color: '#fff' }), list.length); I.castShadow = true; scene.add(I);
  list.forEach((p, i) => I.setColorAt(i, _c.set(['#ff4081', '#ffd60a', '#ff7043', '#ab47bc', '#ffffff'][i % 5]))); const G = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.5, 0), new THREE.MeshLambertMaterial({ color: '#3f9a35', flatShading: true }), list.length); G.castShadow = true; scene.add(G); return { list, I, G }; })();
// traffic that drives round the new "roundabout" (wrong way)
const TRAF = ['#fdd835', '#f5f5f5', '#43a047', '#1e88e5'].map((c, i) => ({ car: makeCar(c), a0: -i * PI / 2 + 0.6, i }));

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HC = (off, look, fov = 40) => t => { const p = heroPose(t); return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + look[0], look[1], p.z + look[2]), fov]; };
const HCr = (back, up, side, ahead, ly, fov = 40) => t => { const p = heroPose(t); const f = V3(-Math.sin(p.h), 0, -Math.cos(p.h)), r = V3(Math.cos(p.h), 0, -Math.sin(p.h));
  return [V3(p.x, up, p.z).addScaledVector(f, -back).addScaledVector(r, side), V3(p.x, ly, p.z).addScaledVector(f, ahead), fov]; };
const MC = (off, look, fov = 40) => t => { const p = machPose(t); return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + look[0], look[1], p.z + look[2]), fov]; };
const CAB = (dz, dy, dx, fov) => t => { const p = machPose(t); const f = V3(-Math.sin(p.h), 0, -Math.cos(p.h)), r = V3(Math.cos(p.h), 0, -Math.sin(p.h));
  const c = V3(p.x, BEAMY + 2.75, p.z).addScaledVector(r, -0.6); return [c.clone().addScaledVector(f, dz).addScaledVector(r, dx).add(V3(0, dy, 0)), c.clone().add(V3(0, 0.05, 0)), fov]; };
const camKeys = [
  [0.0, HC([9, 22, 34], [0, 0, -18], 46)],
  [tFresh - 0.3, HC([6, 15, 26], [0, 0.5, -10], 44)],
  ...cut(tNot - 0.25, HC([0.7, 1.1, 8.5], [0, 0.6, -24], 40)),
  [S('hook1').end + 0.2, HC([0.6, 1.0, 8.0], [0, 0.6, -24], 40)],
  ...cut(tThenH - 0.2, HC([2.6, 2.6, -9.5], [0, 2.2, 22], 46)),
  [tAs - 0.25, HC([2.4, 2.5, -9], [0, 2.4, 14], 46)],
  ...cut(tAs - 0.2, HC([-6.0, 0.8, -6.5], [0, 3.6, 5], 52)),
  [tAndH - 0.25, HC([-6.2, 0.8, -6.0], [0, 3.8, 3], 52)],
  ...cut(tAndH - 0.2, HC([-3.2, 4.3, 5.4], [0, 1.2, -0.6], 46)),
  [tWhat - 0.3, HC([-3.0, 4.4, 4.8], [0, 1.2, -0.8], 46)],
  ...cut(tWhat - 0.25, Ac([-9, 5.5, -25], [0, 9.5, 0], 44)),
  [S('hook2').end + 0.5, Ac([-8.5, 5.5, -24], [0, 9.5, 0], 44)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([5.0, 1.4, -9.0], [0, 1.1, 0], 40)),
  [tFull - 0.1, Ac([4.8, 1.4, -8.6], [0, 1.1, 0], 40)],
  ...cut(tFull - 0.05, HC([3.6, 1.5, -10], [0, 1.4, 3], 44)),
  [tBad - 0.1, HC([3.2, 1.8, -11], [0, 1.6, 4], 44)],
  ...cut(tBad - 0.05, CAB(4.6, 0.3, 1.0, 34)),
  [tFollows - 0.3, CAB(4.3, 0.3, 1.0, 34)],
  ...cut(tFollows - 0.25, HCr(28, 30, 6, 10, 0, 44)),
  [tRound - 0.2, HCr(30, 34, 4, 8, 0, 46)],
  ...cut(tRound - 0.1, Ac([-9, 62, ZT + 22], [-9, 0, ZT - 2], 42)),
  [tAround + 0.4, Ac([-9, 64, ZT + 20], [-9, 0, ZT - 1], 42)],
  ...cut(tNowW - 0.15, Ac([-9 + 16, 15, ZT + 20], [-9, 0.5, ZT], 46)),
  [tFlowers - 0.35, Ac([-9 + 14, 13, ZT + 18], [-9, 0.5, ZT], 46)],
  ...cut(tFlowers - 0.3, Ac([-9 + 3.6, 3.6, ZT + 7.2], [-9, 1.3, ZT], 40)),
  [S('wrong3').end + 0.2, Ac([-9 + 3.2, 3.4, ZT + 6.6], [-9, 1.4, ZT], 40)],
  [tRew0, Ac([-9 + 16, 26, ZT + 26], [-9, 0, ZT], 46)],
  // right
  ...cut(tRew1, Ac([-8.5, 5.5, -24], [0, 9.5, 0], 44)),
  ...cut(tBe - 0.15, Ac([-3.2, 1.3, 9.5], [0, 1.0, 0], 38)),
  [tNice - 0.2, Ac([-3.0, 1.4, 9.0], [0, 1.0, 0], 38)],
  ...cut(tNice - 0.15, HC([3.0, 2.2, -11], [0, 1.0, 2], 42)),
  [tFol - 0.3, HC([3.4, 2.6, -12], [0, 1.4, 3], 42)],
  ...cut(tFol - 0.25, HC([6, 9, -17], [0, 1.0, 5], 44)),
  [tThenR - 0.2, HC([6.5, 10, -18], [0, 1.0, 5], 44)],
  ...cut(tThenR - 0.15, Ac([CR.x, 58, CR.z + 17], [CR.x, 0, CR.z - 1], 40)),
  [tCircle + 0.6, Ac([CR.x, 60, CR.z + 16], [CR.x, 0, CR.z - 1], 40)],
  ...cut(52.4, CAB(4.6, 0.3, 1.0, 36)),
  [tClimbs - 0.25, CAB(4.4, 0.3, 1.0, 36)],
  ...cut(tClimbs - 0.2, HC([-9, 5, 9], [-3, 2.5, 2], 46)),
  [tGives - 0.3, HC([-8, 4.6, 6], [-1.5, 1.6, 0.5], 46)],
  ...cut(tGives - 0.2, HC([-5.8, 6.4, 1.2], [0, 1.2, -0.5], 42)),
  [tStraight + 0.5, HC([-5.6, 6.6, 0.4], [0, 1.2, -0.8], 42)],
  ...cut(60.5, HCr(9, 5.5, -2.2, 6, 1.0, 44)),
  [S('right7').end, HCr(10, 6.5, -2, 8, 1.0, 44)],
  [TOTAL, HCr(12, 9, -1.5, 10, 1.0, 46)],
];
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {};
const PAINTER_SEAT = V3(-0.6, BEAMY + 1.66, 0.1);
function painterUpdate(t, right, mp, hp) {
  const P = PTS; PT.visible = true;
  const f = V3(-Math.sin(mp.h), 0, -Math.cos(mp.h)), r = V3(Math.cos(mp.h), 0, -Math.sin(mp.h));
  const seat = V3(mp.x, 0, mp.z).addScaledVector(r, PAINTER_SEAT.x).addScaledVector(f, -PAINTER_SEAT.z); seat.y = PAINTER_SEAT.y;
  let pos = seat.clone(), yaw = mp.h, nod = 0.12 * Math.sin(t * 2 * PI * 1.9), armR = 0.15, armL = -0.15, armRx = 0, jump = 0, legsW = 0;
  P.smile.scale.set(1, 1, 1);
  if (!right) {
    if (t > tLead - 0.2 && t < tFollows + 0.3) { armR = 2.6; armRx = -0.3; } // thumbs up: lead car!
  } else {
    const tDown0 = tClimbs - 0.1, tDown1 = tClimbs + 1.0, tWalk1 = tGives - 0.15;
    if (t > tHappy - 0.3 && t < tDown0) { jump = Math.abs(Math.sin((t - tHappy + 0.3) * 7)) * 0.35; armR = armL = 2.7; nod = 0; }
    if (t >= tDown0) {
      const top = V3(mp.x, 0, mp.z).addScaledVector(r, -LX - 0.9).addScaledVector(f, 0.9);
      const tgt = V3(hp.x, 0, hp.z).addScaledVector(V3(Math.cos(hp.h), 0, -Math.sin(hp.h)), -1.45).addScaledVector(V3(-Math.sin(hp.h), 0, -Math.cos(hp.h)), 2.0);
      if (t < tDown1) { const u = ease((t - tDown0) / (tDown1 - tDown0)); pos = seat.clone().lerp(V3(top.x, BEAMY + 1.66, top.z), clamp(u * 3)); pos.y = lerp(BEAMY + 1.66, 0, clamp(u * 1.3 - 0.3)); yaw = mp.h - PI / 2; armR = armL = 2.9; }
      else if (t < tWalk1) { const u = ease((t - tDown1) / (tWalk1 - tDown1)); pos = top.clone().lerp(tgt, u); yaw = Math.atan2(-(tgt.x - top.x), -(tgt.z - top.z)); legsW = Math.sin(t * 13) * 0.5 * (u < 1 ? 1 : 0); nod = 0; armR = 0.4; }
      else { // painting: walk along the car's left side, front -> back -> front, brush on the roof
        const p1 = clamp((t - tGives + 0.1) / 1.15), p2 = clamp((t - tGives - 1.15) / 1.15);
        const zl = p2 > 0 ? lerp(2.0, -2.0, p2) : lerp(-2.0, 2.0, p1);
        const fw = V3(-Math.sin(hp.h), 0, -Math.cos(hp.h)), rt = V3(Math.cos(hp.h), 0, -Math.sin(hp.h));
        pos = V3(hp.x, 0, hp.z).addScaledVector(rt, -1.45).addScaledVector(fw, -zl); yaw = hp.h - PI / 2; armR = 2.25; armRx = 0; nod = 0; legsW = (p1 > 0 && p1 < 1) || (p2 > 0 && p2 < 1) ? Math.sin(t * 12) * 0.35 : 0;
        if (t > tStraight - 0.1) { armR = 2.8; armL = 0.3; P.smile.scale.set(1.3, 1.3, 1); }
      }
    }
  }
  PT.position.copy(pos); PT.position.y += jump; PT.rotation.set(0, yaw, 0);
  P.head.rotation.x = nod; P.arm1.rotation.set(armRx, 0, armR); P['arm-1'].rotation.set(0, 0, -armL);
  P.leg1.rotation.x = legsW; P['leg-1'].rotation.x = -legsW;
}
function update(t) {
  const right = isRight(t);
  const hp = heroPose(t), mp = machPose(t);
  // ---- hero ----
  placeCar(hero, { x: hp.x, z: hp.z, h: hp.h, y: 0 });
  const ud = hero.userData;
  const spin = !right && t > tFull - 0.05 && t < tFull + 0.6;
  if (spin) ud.wheels.forEach(w => w.rotation.x = -t * 60);
  const hazOn = right && t > tHaz - 0.05 && t < tNice + 6.5;
  blink(hero, t, hazOn, hazOn); hzM.opacity = hazOn && Math.floor(t * 2.6) % 2 === 0 ? 0.85 : 0;
  ud.tl.emissiveIntensity = (!right && t > tFull - 0.1 && t < tFull + 1.2) ? 1.6 : 0.35;
  // centre stripe (hook paint), racing stripes (right)
  { const zs = SC.geometry.userData.zs, N = zs.length;
    if (t < 13) { const nl = -hookM(t) + hookH(t); const cnt = zs.filter(z => z >= nl).length; SC.geometry.setDrawRange(0, Math.max(0, cnt - 1) * 6); }
    else SC.geometry.setDrawRange(0, Infinity);
    const r1 = right ? clamp((t - tGives + 0.1) / 1.15) : 0, r2 = right ? clamp((t - tGives - 1.15) / 1.15) : 0;
    SC.visible = !(right && r1 > 0.02); SR[0].visible = r1 > 0; SR[1].visible = r2 > 0;
    if (r1 > 0) { const zE = lerp(-2.25, 2.25, r1); let i0 = zs.findIndex(z => z <= zE); if (i0 < 0) i0 = N - 1; SR[0].geometry.setDrawRange(i0 * 6, Math.max(0, N - 1 - i0) * 6); }
    if (r2 > 0) { const zE = lerp(2.25, -2.25, r2); const cnt = zs.filter(z => z >= zE).length; SR[1].geometry.setDrawRange(0, Math.max(0, cnt - 1) * 6); } }
  // ---- machine ----
  MACH.position.set(mp.x, 0, mp.z); MACH.rotation.y = mp.h;
  MW.forEach(w => w.rotation.x = -mp.s / 0.78);
  // nozzle height: low while painting, rides over the car in the hook, up when not painting
  const nzw = V3(mp.x, 0, mp.z); const loc = hero.worldToLocal(nzw.clone());
  let ny = mp.on ? 0.14 : 0.9; if (Math.abs(loc.x) < 1.0) ny = Math.max(ny, topY(loc.z) + (t < 13 ? 0.06 : 0.5));
  if (right && t > sRingR1) ny = Math.max(ny, 0.9);
  NOZ.position.set(0, ny, 0); ARM.position.set(0, (BEAMY + ny + 0.3) / 2, 0); ARM.scale.y = BEAMY - ny - 0.3;
  const spraying = mp.on && (t < 13 ? true : (!right ? t > 17.2 && mp.s < sMWfull : t > tNice + 0.5 && mp.s < sRingR1));
  SPRAY.forEach((p, k) => { p.s.visible = spraying; if (!spraying) return; const ph = (t * 3 + p.k) % 1; p.s.position.set(mp.x + (p.k - 0.5) * 0.3, ny - ph * (ny - 0.05) - 0.02, mp.z + (hash(k + 9) - 0.5) * 0.3); p.s.scale.setScalar(0.18 + ph * 0.35); p.s.material.opacity = 0.75 * (1 - ph); });
  const bOn = Math.floor(t * 3) % 2 === 0; BEACONS.forEach((b, i) => { const wp = b.getWorldPosition(V3(0, 0, 0)); BHALO[i].position.copy(wp); BHALO[i].material.opacity = (i % 2 ? !bOn : bOn) ? 0.75 : 0.15; b.material.color.set((i % 2 ? !bOn : bOn) ? '#ff9800' : '#7a4a10'); });
  // ---- paint lines ----
  rbW.visible = !right; rbR.visible = right;
  showUpTo(right ? rbR : rbW, t);
  // ---- painter ----
  painterUpdate(t, right, mp, right && t > 60.25 ? heroPose(60.25) : hp);
  // ---- flowers ----
  const flowersOn = !right && t > tFlowers - 0.2;
  POTS.forEach(p => { const t0 = tFlowers - 0.05 + p.i * 0.32, u = clamp((t - t0) / 0.6); p.g.visible = flowersOn && u > 0;
    if (!p.g.visible) return; const end = hero.localToWorld(V3(p.x, 1.64, p.z)); const st = MACH.localToWorld(V3(-0.6, BEAMY + 2.8, 0));
    p.g.position.copy(st.clone().lerp(end, u)); p.g.position.y += Math.sin(u * PI) * 5; p.g.rotation.set(0, hp.h, (1 - u) * 6);
    if (u >= 1) { const b = Math.exp(-(t - t0 - 0.6) * 9) * Math.sin((t - t0 - 0.6) * 30) * 0.08; p.g.position.y = end.y + Math.abs(b); p.g.rotation.z = 0; } });
  { const bu = !right ? ramp(t, tFlowers, tFlowers + 0.8) : 0; BED.list.forEach(([x, z, k], i) => { const s = Math.max(0.001, back(clamp(bu * 1.6 - (k % 6) * 0.1))); _m.compose(_v.set(x, 0.55 * s, z), _q.identity(), _s.set(s, s, s)); BED.I.setMatrixAt(i, _m); _m.compose(_v.set(x, 0.3 * s, z), _q.identity(), _s.set(s * 1.2, s * 0.7, s * 1.2)); BED.G.setMatrixAt(i, _m); });
    BED.I.instanceMatrix.needsUpdate = true; BED.G.instanceMatrix.needsUpdate = true; BED.I.visible = BED.G.visible = bu > 0; }
  // ---- traffic round the hero (wrong) ----
  TRAF.forEach(c => { const u = !right ? clamp((t - tNowW + 0.2 - c.i * 0.25) / 1.6) : 0; c.car.visible = u > 0; if (!u) return;
    const R = lerp(34, 12.5, ease(u)), a = c.a0 - (t - tNowW) * 0.75; const x = CW.x + R * Math.cos(a), z = CW.z + R * Math.sin(a);
    placeCar(c.car, { x, z, h: -a, y: 0 }); });
  // ---- smoke ----
  const sm = !right ? win(t, tFull - 0.1, tFull + 1.0, 0.2) : 0;
  SMOKE.forEach((s, k) => { const ph = (t * 1.5 + k / SMOKE.length) % 1; const side = k % 2 ? 1 : -1; const base = hero.localToWorld(V3(side * 0.85, 0.2, 1.5)); s.position.copy(base).add(V3(side * ph * 0.8, ph * 0.5, 0)).addScaledVector(V3(-Math.sin(hp.h), 0, -Math.cos(hp.h)), -ph * 2.5); s.scale.setScalar(0.5 + ph * 1.8); s.material.opacity = 0.35 * sm * Math.sin(PI * ph); s.visible = sm > 0.01; });
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.updateProjectionMatrix();
  applyCam(c, t, 0); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(hero.localToWorld(V3(0, 1.7, 0))), mach: project(MACH.localToWorld(V3(0, BEAMY + 2.5, 0))), cab: project(PT.localToWorld(V3(0, 2.2, 0))), noz: project(MACH.localToWorld(V3(0, 0.3, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = Math.max(h + 40, p.y - 40);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function ringAt(p, r, a, b) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.2); if (f <= 0) return; const k = back((gT - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 10; ctx.strokeStyle = YEL; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, PI * 2); ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('FRESH ASPHALT', '#37474f', tFresh - 0.1, tNot - 0.25, 54);
    P_('NO LINES YET', '#37474f', tNot - 0.15, S('hook1').end + 0.2, 56);
    P_('ROAD-MARKING MACHINE', '#e65100', tMach - 0.15, tAs - 0.2, 50, iconWarn);
    P_('AS BIG AS A HOUSE', '#e65100', tAs - 0.1, tAndH - 0.2, 54);
    floatText('PSSSHHT!', W / 2 + 150, 640, t, tOverH - 0.1, tOverH + 1.0, 100, '#fff', 0.08);
    P_('WET PAINT ON YOUR ROOF', RED, WT('hook2', 'car') - 0.05, tWhat - 0.25, 46, iconWarn);
    P_('FULL THROTTLE', RED, tFull - 0.1, tBad - 0.1, 58, iconX);
    bubble('LEAD CAR! FOLLOW!', screen.cab, tLead - 0.1, tFollows - 0.2, 46);
    P_('IT PAINTS WHEREVER YOU GO', RED, tWher - 0.2, tLeft - 0.15, 44);
    floatText('LEFT!', W / 2 - 200, 760, t, tLeft - 0.05, tLeft + 0.6, 100, YEL, -0.08);
    floatText('RIGHT!', W / 2 + 200, 760, t, tRightW - 0.05, tRightW + 0.6, 100, YEL, 0.08);
    P_('ROUND AND ROUND', RED, tRound - 0.1, tAround + 0.4, 56);
    P_('NEW ROUNDABOUT: YOU', RED, tMiddle - 0.15, tFlowers - 0.3, 52, iconX);
    floatText('PLOP!', W / 2 - 170, 700, t, tFlowers, tFlowers + 0.8, 90, YEL, -0.1);
    floatText('PLOP!', W / 2 + 170, 640, t, tFlowers + 0.32, tFlowers + 1.1, 90, YEL, 0.1);
    floatText('PLOP!', W / 2, 560, t, tFlowers + 0.64, tFlowers + 1.4, 90, YEL, 0);
  } else {
    P_('BE A GOOD LEAD CAR', GREEN, tBe - 0.1, tHaz - 0.15, 52, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tNice - 0.2, 54, iconCheck);
    P_('NICE AND SLOW', GREEN, tNice - 0.1, tDead - 0.15, 56, iconCheck);
    P_('DEAD STRAIGHT', GREEN, tDead - 0.1, tFol - 0.3, 56, iconCheck);
    floatText('DASH!', W / 2 - 220, 800, t, tD1 - 0.05, tD1 + 0.7, 90, '#fff', -0.08);
    floatText('DASH!', W / 2, 720, t, tD2 - 0.05, tD2 + 0.7, 90, '#fff', 0);
    floatText('DASH!', W / 2 + 220, 640, t, tD3 - 0.05, tD3 + 0.8, 90, '#fff', 0.08);
    P_('ONCE AROUND', GREEN, tOnce - 0.1, tPerfC - 0.15, 56, iconCheck);
    P_('A PERFECT CIRCLE', GREEN, tPerfC - 0.1, S('right4').end + 0.3, 54, iconHeart);
    floatText('YIPPEE!', W / 2 + 150, 640, t, tHappy - 0.1, tHappy + 1.0, 100, YEL, 0.08);
    P_('TWO RACING STRIPES', GREEN, tRacing - 0.15, tStraight - 0.1, 50, iconCheck);
    floatText('PERFECT!', W / 2, 640, t, tStraight - 0.05, tStraight + 1.0, 110, '#39ff4a', -0.05);
  }
}
window.dbg = { hero, MACH, heroPose, machPose, sTW, sDiv, PATH_HW };
start(update, hud);
