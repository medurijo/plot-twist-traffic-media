// Episode 90: a long mountain tunnel, you're the only car. Then the lights flicker, the ground shakes, and the end of the
// tunnel starts to spin: a tunnel-boring machine, coming the other way.
// wrong: reverse, full speed -> it thinks it's a race: out of the tunnel, over the bridge, it catches you, you're stuck on
//        the front, spinning round and round -> it digs straight through the next mountain; three weeks later it comes out
//        the other side: in Italy. Ciao!
// right: stop, hazards, flash the headlights -> the cutter stops, a hatch opens, the driver is lost, map upside down ->
//        hold up your sat nav: in 200 m turn left -> thank you! it turns left and digs a brand-new tunnel -> a shortcut:
//        your way home is ten minutes shorter
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, makeCar, placeCar, applyCam, makeLandscape, blink, hemi, sun,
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
function integ(rate, t0, t1) { const a = [0]; const dt = 1 / 120; let s = 0; for (let t = t0; t <= t1 + 0.1; t += dt) { s += rate(t) * dt; a.push(s); } return t => { const k = clamp((t - t0) / dt, 0, a.length - 2), i = Math.floor(k); return lerp(a[i], a[i + 1], k - i); }; }

// ---------------- timing ----------------
const tLong = WT('hook1', 'long'), tOnly = WT('hook1', 'only'), tNice = WT('hook1', 'Nice');
const tLights = WT('hook2', 'lights'), tFlicker = WT('hook2', 'flicker'), tGround = WT('hook2', 'ground'), tShakes = WT('hook2', 'shakes'), tAndH = WT('hook2', 'And'), tEnd = WT('hook2', 'end'),
  tSpin = WT('hook2', 'spin'), tIts = WT('hook2', "It's"), tTBM = WT('hook2', 'tunnel', 1), tComing = WT('hook2', 'Coming'), tWhat = WT('hook2', 'What');
const tReverse = WT('wrong1', 'reverse'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tRace = WT('wrong2', 'race'), tOut = WT('wrong2', 'Out'), tOver = WT('wrong2', 'over'), tBridge = WT('wrong2', 'bridge'), tCatches = WT('wrong2', 'catches'),
  tNowW = WT('wrong2', 'Now'), tStuck = WT('wrong2', 'stuck'), tSpinning = WT('wrong2', 'spinning');
const tDigs = WT('wrong3', 'digs'), tNextM = WT('wrong3', 'next'), tThree = WT('wrong3', 'Three'), tComes = WT('wrong3', 'comes'), tSide = WT('wrong3', 'side'), tItaly = WT('wrong3', 'Italy'), tCiao = WT('wrong3', 'Ciao');
const tStop = WT('right2', 'Stop'), tHaz = WT('right2', 'Hazard'), tFlash = WT('right2', 'flash'), tSees = WT('right2', 'sees');
const tCutter = WT('right3', 'cutter'), tStops = WT('right3', 'stops'), tHatch = WT('right3', 'hatch'), tOpens = WT('right3', 'opens'), tLost = WT('right3', 'lost'), tMap = WT('right3', 'map'), tUpside = WT('right3', 'upside');
const tHold = WT('right4', 'hold'), tSat = WT('right4', 'sat'), tIn = WT('right4', 'In'), tTurnL = WT('right4', 'turn');
const tThank = WT('right5', 'Thank'), tTurns = WT('right5', 'turns'), tDigsR = WT('right5', 'digs'), tBrand = WT('right5', 'brand');
const tShort = WT('right6', 'shortcut'), tHome = WT('right6', 'home'), tTen = WT('right6', 'ten');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world ----------------
const BG_DAY = new THREE.Color('#9fd0f2'), BG_IT = new THREE.Color('#7cc3ff');
scene.background = BG_DAY.clone(); scene.fog.color.set('#d6e9f6');
const R = 5.2, CY = 2.2, TLEN = 420;                     // bore radius, bore centre height, tunnel length (portal at z = 0)
const HW = Math.sqrt(R * R - CY * CY);                   // half road width at y = 0
const rockT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8f8a80'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const v = 110 + Math.random() * 60 | 0; c.fillStyle = `rgba(${v},${v - 5},${v - 12},0.6)`; c.fillRect(Math.random() * w, Math.random() * h, 4 + Math.random() * 18, 3 + Math.random() * 10); } }, true);
rockT.repeat.set(0.06, 0.06);
const rockM = L('#fff', { map: rockT });
const VZ0 = 26, VZ1 = 82, VY = -16;                       // valley under the bridge
// ground (own, with a valley) – makeLandscape's flat ground is hidden afterwards
const before = scene.children.length;
makeLandscape({ seed: 9005, trees: 1300, near: [0, 60, 200, 200], avoid: (x, z) => Math.abs(x) < 14 || (z > VZ0 - 8 && z < VZ1 + 8) || (z < 4 && Math.abs(x) < 150) || (z > 138 && Math.abs(x) < 140 && z < 300),
  fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 16 || Math.abs(z - 54) < d / 2 + 40 || (z < 10 + d / 2 && Math.abs(x) < 160 + w / 2) });
scene.children[before].visible = false;
const grassM = L('#8ccd52', { map: (() => { const t = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { const v = 205 + Math.random() * 50 | 0; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } }, true); return t; })() });
plane(-1700, 1700, -1700, VZ0, grassM, 0, 18); plane(-1700, 1700, VZ1, 1700, grassM, 0, 18);
plane(-1700, 1700, VZ0 + 10, VZ1 - 10, L('#4f8f3a'), VY, 18);
{ const water = plane(-1700, 1700, VZ0 + 16, VZ1 - 16, new THREE.MeshStandardMaterial({ color: '#3a86c8', roughness: 0.15, metalness: 0.2 }), VY + 0.3, 18); }
for (const [z0, z1, s] of [[VZ0, VZ0 + 10, 1], [VZ1 - 10, VZ1, -1]]) { const g = new THREE.PlaneGeometry(3400, Math.hypot(10, VY)); const m = new THREE.Mesh(g, L('#7a6a4a')); const ang = Math.atan2(-VY, 10);
  m.rotation.x = -PI / 2 + s * ang; m.position.set(0, VY / 2, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); }
// mountain 1 with the round bore
const mtnShape = notch => { const sh = new THREE.Shape(); sh.moveTo(-160, 0);
  if (notch) { sh.lineTo(-HW, 0); sh.absarc(0, CY, R, PI + Math.asin(CY / R), -Math.asin(CY / R), true); sh.lineTo(HW, 0); }
  sh.lineTo(160, 0); sh.lineTo(120, 16); sh.lineTo(80, 34); sh.lineTo(40, 50); sh.lineTo(5, 56); sh.lineTo(-35, 48); sh.lineTo(-80, 30); sh.lineTo(-125, 14); sh.lineTo(-160, 0); return sh; };
{ const g = new THREE.ExtrudeGeometry(mtnShape(true), { depth: TLEN, bevelEnabled: false, curveSegments: 40 }); g.translate(0, 0, -TLEN);
  const m = new THREE.Mesh(g, [rockM, L('#5f8f3a')]); m.castShadow = true; m.receiveShadow = true; scene.add(m);
  // portal ring
  const pr = new THREE.Mesh(new THREE.TorusGeometry(R + 0.4, 0.55, 10, 40, PI + 2 * Math.asin(CY / R)), L('#b9b2a4')); pr.position.set(0, CY, 0.3); pr.rotation.z = -Math.asin(CY / R); pr.castShadow = true; scene.add(pr);
  const sT = canvasTex(512, 96, (c, w, h) => { c.fillStyle = '#1b4f8a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 6; c.strokeRect(6, 6, w - 12, h - 12); c.fillStyle = '#fff'; c.font = '900 56px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BIG MOUNTAIN TUNNEL', w / 2, h / 2 + 3, w - 30); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 1.4), L('#fff', { map: sT })); p.position.set(0, CY + R + 1.6, 0.9); scene.add(p); }
// mountain 2 (no tunnel) where the road bends away
const M2Z = 150;
{ const g = new THREE.ExtrudeGeometry(mtnShape(false), { depth: 200, bevelEnabled: false }); g.translate(0, 0, -200); const m = new THREE.Mesh(g, [rockM, L('#5f8f3a')]); m.rotation.y = PI; m.position.z = M2Z; m.castShadow = m.receiveShadow = true; scene.add(m); }
// tunnel lining (round, tiled lower band), lamps
const tileT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#d9d4c6'; c.fillRect(0, 0, w, h); c.strokeStyle = '#bdb6a3'; c.lineWidth = 3; for (let i = 0; i <= w; i += 32) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 0; i <= h; i += 32) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
  c.fillStyle = '#3f6c8f'; c.fillRect(0, 0, 40, h); c.fillRect(w - 40, 0, 40, h); }, true);
tileT.repeat.set(1, TLEN / 6);
const th0 = Math.PI / 2 + Math.asin(CY / R) * 0 ;
{ const a0 = PI / 2 + Math.asin(CY / R);       // after rotateX the cylinder angle θ maps to (sinθ, -cosθ): θ = π/2 ± ... covers above the road
  const lo = Math.acos(CY / R);                 // θ where y_rel = -CY  -> y = 0 on the right side
  const g = new THREE.CylinderGeometry(R - 0.02, R - 0.02, TLEN, 64, 1, true, lo, 2 * PI - 2 * lo); g.rotateX(PI / 2); g.translate(0, CY, -TLEN / 2);
  const m = new THREE.Mesh(g, L('#fff', { map: tileT, side: THREE.BackSide })); m.receiveShadow = true; scene.add(m); }
const lampM = new THREE.MeshBasicMaterial({ color: '#ffe2a8', toneMapped: false });
const LAMPS = (() => { const list = []; for (let z = -4; z > -TLEN; z -= 6) list.push(z); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.16, 2.2), lampM, list.length);
  list.forEach((z, i) => { _m.makeTranslation(0, CY + R - 0.12, z); im.setMatrixAt(i, _m); }); im.userData.noAO = true; scene.add(im); return im; })();
const TL_ = [0, 1, 2].map(() => { const l = new THREE.PointLight('#ffd9a0', 30, 26, 1.3); scene.add(l); return l; });
// road + bridge
const roadM = new THREE.MeshLambertMaterial({ color: '#ffffff', map: canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#56595f'; c.fillRect(0, 0, w, h); for (let i = 0; i < 7000; i++) { const v = 72 + Math.random() * 40 | 0; c.fillStyle = `rgb(${v},${v},${v + 4})`; c.fillRect(Math.random() * w, Math.random() * h, 1.6, 1.6); } }, true), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), mkY = L('#ffd000', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(-HW, HW, -TLEN, 0.5, roadM, 0.04, 8); plane(-4.2, 4.2, 0.5, 146, roadM, 0.04, 8); plane(-4.2, 200, 138, 146, roadM, 0.045, 8);
for (const x of [-HW + 0.6, HW - 0.6]) plane(x - 0.08, x + 0.08, -TLEN, 0.5, mk, 0.05, 4);
{ const dash = new THREE.PlaneGeometry(0.15, 4); dash.rotateX(-PI / 2); const list = []; for (let z = -TLEN; z < 138; z += 12) list.push(z); const im = new THREE.InstancedMesh(dash, mkY, list.length); list.forEach((z, i) => { _m.makeTranslation(0, 0.06, z); im.setMatrixAt(i, _m); }); scene.add(im); }
{ const deckM = L('#b8b4aa'); const d = new THREE.Mesh(new THREE.BoxGeometry(10, 1.2, VZ1 - VZ0 + 6), deckM); d.position.set(0, -0.58, (VZ0 + VZ1) / 2); d.castShadow = d.receiveShadow = true; scene.add(d);
  for (const z of [VZ0 + 16, VZ1 - 16]) { const p = new THREE.Mesh(new THREE.BoxGeometry(4, -VY, 3), deckM); p.position.set(0, VY / 2 - 0.6, z); p.castShadow = true; scene.add(p); }
  const railM = STD('#c8ccd0', { metalness: 0.6, roughness: 0.35 });
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, VZ1 - VZ0 + 6), railM); r.position.set(s * 4.7, 1.0, (VZ0 + VZ1) / 2); r.castShadow = true; scene.add(r);
    const list = []; for (let z = VZ0 - 3; z <= VZ1 + 3; z += 2) list.push(z); const im = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1.0, 0.1), railM, list.length); list.forEach((z, i) => { _m.makeTranslation(s * 4.7, 0.5, z); im.setMatrixAt(i, _m); }); scene.add(im); } }
// hole decal on mountain 2 (appears when the machine digs in)
const holeT = canvasTex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); const g = c.createRadialGradient(128, 128, 60, 128, 128, 126); g.addColorStop(0, '#0b0907'); g.addColorStop(0.78, '#17110b'); g.addColorStop(0.86, '#6b5636'); g.addColorStop(1, 'rgba(107,86,54,0)'); c.fillStyle = g; c.beginPath(); c.arc(128, 128, 126, 0, PI * 2); c.fill(); });
const HOLE2 = new THREE.Mesh(new THREE.CircleGeometry(6.6, 40), new THREE.MeshBasicMaterial({ map: holeT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
HOLE2.position.set(0, 5.2, M2Z - 0.15); HOLE2.rotation.y = PI; HOLE2.userData.noAO = true; scene.add(HOLE2);

// ---------------- the tunnel-boring machine ----------------
const TBM = new THREE.Group(); scene.add(TBM);         // origin = centre of the cutter face, faces +z
const yelM = STD('#f2b705', { roughness: 0.45, metalness: 0.2 }), darkM = STD('#3b4046', { roughness: 0.5, metalness: 0.5 }), steelM = STD('#c3c8ce', { metalness: 0.8, roughness: 0.25 });
const TR = R - 0.25;
{ const sh = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 11, 48), yelM); sh.rotation.x = PI / 2; sh.position.z = -6.2; sh.castShadow = true; sh.receiveShadow = true; TBM.add(sh);
  const stT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2b705'; for (let x = -64; x < w + 64; x += 64) { c.beginPath(); c.moveTo(x, h); c.lineTo(x + 32, h); c.lineTo(x + 32 + h, 0); c.lineTo(x + h, 0); c.fill(); } }, true); stT.repeat.set(8, 1);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(TR + 0.06, TR + 0.06, 1.0, 48, 1, true), L('#fff', { map: stT })); ring.rotation.x = PI / 2; ring.position.z = -1.6; TBM.add(ring);
  for (const z of [-5, -8.5]) { const r2 = new THREE.Mesh(new THREE.TorusGeometry(TR + 0.02, 0.12, 6, 48), darkM); r2.position.z = z; TBM.add(r2); }
  // back-up gantry
  const gb = new THREE.Mesh(new THREE.BoxGeometry(6.4, 5.4, 16), STD('#8a9299', { metalness: 0.4 })); gb.position.set(0, -0.6, -19.5); gb.castShadow = true; TBM.add(gb);
  for (const x of [-2.6, 0, 2.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 16, 10), STD(['#e53935', '#1e88e5', '#43a047'][(x / 2.6 + 1) | 0])); p.rotation.x = PI / 2; p.position.set(x, 2.5, -19.5); TBM.add(p); }
  // crawler tracks (only matter outside)
  for (const x of [-2.8, 2.8]) { const tr = new THREE.Mesh(new THREE.BoxGeometry(2.0, 1.8, 20), STD('#222', { roughness: 0.8 })); tr.position.set(x, -TR - 0.05, -12); tr.castShadow = true; TBM.add(tr); }
  const lab = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#f2b705'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MOLE 9000', w / 2, h / 2 + 4); });
  for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.5), L('#fff', { map: lab })); lp.position.set(s * (TR + 0.08), 1.0, -6.5); lp.rotation.y = s * PI / 2; TBM.add(lp); }
}
const HEAD = new THREE.Group(); HEAD.position.z = 0.0; TBM.add(HEAD);
const HEADLAMPS = new THREE.MeshBasicMaterial({ color: '#ffb02e', toneMapped: false });
{ const disk = new THREE.Mesh(new THREE.CylinderGeometry(TR + 0.1, TR + 0.1, 0.7, 48), darkM); disk.rotation.x = PI / 2; disk.position.z = -0.35; disk.castShadow = true; HEAD.add(disk);
  // openings (dark slots) as a texture on the face
  const faceT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#4a4f55'; c.fillRect(0, 0, w, h); c.fillStyle = '#16181b'; for (let k = 0; k < 6; k++) { const a = k * PI / 3 + PI / 6; c.save(); c.translate(256, 256); c.rotate(a); c.beginPath(); c.roundRect(70, -20, 160, 40, 18); c.fill(); c.restore(); } }, false);
  const face = new THREE.Mesh(new THREE.CircleGeometry(TR + 0.1, 48), STD('#fff', { map: faceT, roughness: 0.5, metalness: 0.4 })); face.position.z = 0.01; HEAD.add(face);
  for (let k = 0; k < 6; k++) { const a = k * PI / 3; const sp = new THREE.Mesh(new THREE.BoxGeometry(0.9, TR - 1.0, 0.55), yelM); sp.position.set(Math.cos(a) * (TR + 1.0) / 2, Math.sin(a) * (TR + 1.0) / 2, 0.25); sp.rotation.z = a - PI / 2; sp.castShadow = true; HEAD.add(sp);
    for (let j = 0; j < 4; j++) { const r = 1.7 + j * 0.85; const dc = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 14), steelM); dc.position.set(Math.cos(a) * r, Math.sin(a) * r, 0.62); dc.rotation.z = a; HEAD.add(dc); } }
  for (let k = 0; k < 12; k++) { const a = k * PI / 6 + PI / 12; const lp = new THREE.Mesh(new THREE.CircleGeometry(0.18, 12), HEADLAMPS); lp.position.set(Math.cos(a) * (TR - 0.35), Math.sin(a) * (TR - 0.35), 0.06); HEAD.add(lp); }
}
// central hatch (hinged at the top) + the lost driver
const HATCHP = new THREE.Group(); HATCHP.position.set(-1.15, 0, 0.6); TBM.add(HATCHP);
{ const hd = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.3, 32), yelM); hd.rotation.x = PI / 2; hd.position.set(1.15, 0, 0.05); hd.castShadow = true; HATCHP.add(hd);
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 0.9, 24), steelM); cone.rotation.x = PI / 2; cone.position.set(1.15, 0, 0.6); HATCHP.add(cone);
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.1, 32), new THREE.MeshBasicMaterial({ color: '#0c0d0f' })); hole.position.set(0, 0, 0.62); TBM.add(hole); }
const DRV = new THREE.Group(); TBM.add(DRV);
const skinM = STD('#f0c39d', { roughness: 0.7 });
{ const body = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 1.2, 14), STD('#ff6d00', { roughness: 0.6 })); body.position.y = -0.4; DRV.add(body);
  const vest = new THREE.Mesh(new THREE.CylinderGeometry(0.47, 0.52, 0.12, 14), STD('#e0e0e0', { emissive: '#666' })); vest.position.y = -0.2; DRV.add(vest);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), skinM); head.position.y = 0.48; DRV.add(head);
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.47, 20, 10, 0, PI * 2, 0, PI / 2), STD('#ffd000', { roughness: 0.4 })); hat.position.y = 0.62; DRV.add(hat);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.05, 20), STD('#ffd000')); brim.position.set(0, 0.62, 0.1); DRV.add(brim);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), STD('#fff')); e.position.set(s * 0.15, 0.52, 0.36); DRV.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), STD('#111')); p.position.set(s * 0.15, 0.5, 0.45); DRV.add(p); }
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.05, 0.05), STD('#4e342e')); brow.position.set(0, 0.68, 0.4); brow.rotation.z = 0.1; DRV.add(brow); DRV.userData.brow = brow;
  const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.07, 0.06), STD('#4e342e')); mustache.position.set(0, 0.36, 0.41); DRV.add(mustache);
  // map held in both hands (upside down)
  const mapT = canvasTex(512, 360, (c, w, h) => { c.fillStyle = '#f5ecd0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9c9a0'; c.lineWidth = 2; for (let i = 0; i < w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); } for (let i = 0; i < h; i += 60) { c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke(); }
    c.save(); c.translate(w / 2, h / 2); c.rotate(PI); c.strokeStyle = '#e53935'; c.lineWidth = 10; c.beginPath(); c.moveTo(-200, 120); c.bezierCurveTo(-60, 40, 40, 120, 190, -110); c.stroke(); c.fillStyle = '#7cb342'; c.beginPath(); c.ellipse(-120, -80, 70, 40, 0.3, 0, PI * 2); c.fill();
    c.fillStyle = '#1565c0'; c.font = '900 80px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MAP', 0, -10); c.font = '800 34px Inter'; c.fillText('VILLAGE ➜', 60, 110); c.restore(); });
  const map = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.05), new THREE.MeshStandardMaterial({ map: mapT, side: THREE.DoubleSide, roughness: 0.8 })); map.position.set(0, -0.3, 0.75); map.rotation.x = -0.25; DRV.add(map); DRV.userData.map = map;
  for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.8, 8), STD('#ff6d00')); arm.position.set(s * 0.55, -0.1, 0.4); arm.rotation.x = PI / 2.6; DRV.add(arm); const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), skinM); hnd.position.set(s * 0.62, 0.05, 0.75); DRV.add(hnd); }
}
DRV.traverse(o => o.isMesh && (o.castShadow = true));

// ---------------- Italy (far set) ----------------
const XI = 6000;
const ITA = new THREE.Group(); ITA.position.set(XI, 0, 0); scene.add(ITA);
{ const add = (geo, mat, x, y, z, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; ITA.add(m); return m; };
  const pav = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d8c3a0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#bba57f'; c.lineWidth = 3; for (let y = 0; y < h; y += 32) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); for (let x = (y / 32 % 2) * 24; x < w; x += 48) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 32); c.stroke(); } } }, true); pav.repeat.set(40, 40);
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(600, 600), L('#fff', { map: pav })); fl.rotation.x = -PI / 2; fl.position.set(0, 0, 100); fl.receiveShadow = true; ITA.add(fl);
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(1400, 600), new THREE.MeshStandardMaterial({ color: '#1f8fd6', roughness: 0.2 })); sea.rotation.x = -PI / 2; sea.position.set(0, -0.2, 640); ITA.add(sea);
  const cliffT = rockT.clone(); cliffT.needsUpdate = true; cliffT.wrapS = cliffT.wrapT = THREE.RepeatWrapping; cliffT.repeat.set(4, 2);
  const cl = add(new THREE.BoxGeometry(160, 46, 60), [L('#c9a77a'), L('#c9a77a'), L('#7aa04a'), L('#c9a77a'), L('#e0c49a', { map: cliffT }), L('#c9a77a')], 0, 23, -30);
  const cols = ['#f4a261', '#e9c46a', '#f28482', '#f6bd60', '#e76f51', '#90be6d', '#ffcad4'];
  let k = 0; for (const s of [-1, 1]) for (let z = 14; z < 120; z += 13) { const hgt = 9 + hash(k) * 6; const w = 10; const g = new THREE.Group(); g.position.set(s * 21, 0, z); ITA.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, hgt, 11), L(cols[k % cols.length])); b.position.y = hgt / 2; b.castShadow = b.receiveShadow = true; g.add(b);
    const rf = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.6, 11.6), L('#c4553b')); rf.position.y = hgt + 0.3; g.add(rf);
    for (let r = 0; r < 2; r++) for (let q = -1; q <= 1; q++) { const win_ = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.0), L('#2e5e4e')); win_.position.set(-s * (w / 2 + 0.02), 3 + r * 4, q * 3.2); win_.rotation.y = -s * PI / 2; g.add(win_); }
    k++; }
  // bunting
  const flagCols = ['#009246', '#ffffff', '#ce2b37'];
  for (let i = 0; i < 40; i++) { const u = i / 39; const x = lerp(-16, 16, u), y = 12.5 - Math.sin(u * PI) * 2.2; const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 3), L(flagCols[i % 3])); f.rotation.x = PI; f.position.set(x, y - 0.5, 34); ITA.add(f); }
  // welcome sign
  const wt = canvasTex(1024, 300, (c, w, h) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, w, h); c.fillStyle = '#009246'; c.fillRect(0, 0, w / 3, 24); c.fillStyle = '#ce2b37'; c.fillRect(2 * w / 3, 0, w / 3, 24); c.fillStyle = '#1a3a6b'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 110px Inter'; c.fillText('BENVENUTI', w / 2, 120, w - 60); c.font = '900 84px Inter'; c.fillText('IN ITALIA', w / 2, 230, w - 60); });
  const sg = add(new THREE.BoxGeometry(13, 3.8, 0.3), [L('#ddd'), L('#ddd'), L('#ddd'), L('#ddd'), L('#fff', { map: wt }), L('#ddd')], 0, 18.0, 0.3);
  const pl = new THREE.PointLight('#fff1d6', 0, 0); ITA.add(pl);
}
const DEB = Array.from({ length: 40 }, (_, i) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.4 + hash(i) * 0.7, 0), L('#9c8a6a')); m.castShadow = true; scene.add(m); return { m, k: hash(i + 7), j: hash(i + 17), l: hash(i + 27) }; });
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const DUST = Array.from({ length: 22 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#cbbd9f', transparent: true, opacity: 0, depthWrite: false })); scene.add(s); return { s, k: hash(i + 51), j: hash(i + 61) }; });

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const mkSp = (col, s) => { const m = new THREE.SpriteMaterial({ map: glowT, color: col, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }); const sp = new THREE.Sprite(m); sp.scale.setScalar(s); return sp; };
const hzL = mkSp('#ffae00', 0.85), hzR = mkSp('#ffae00', 0.85);
[[-0.82, 0.78, -2.2, 0], [0.82, 0.78, -2.2, 1], [-0.78, 0.86, 2.24, 0], [0.78, 0.86, 2.24, 1]].forEach(p => { const s = new THREE.Sprite(p[3] ? hzR.material : hzL.material); s.scale.setScalar(0.85); s.position.set(p[0], p[1], p[2]); hero.userData.bodyG.add(s); });
const headM = new THREE.SpriteMaterial({ map: glowT, color: '#fff6d8', transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const x of [-0.6, 0.6]) { const s = new THREE.Sprite(headM); s.scale.setScalar(1.6); s.position.set(x, 0.76, -2.3); hero.userData.bodyG.add(s); }
const beamM = new THREE.MeshBasicMaterial({ color: '#fff3c8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
{ const g = new THREE.ConeGeometry(3.2, 26, 24, 1, true); g.rotateX(-PI / 2); g.translate(0, 0, -13); for (const x of [-0.6, 0.6]) { const c = new THREE.Mesh(g, beamM); c.position.set(x, 0.76, -2.3); c.userData.noAO = true; hero.userData.bodyG.add(c); } }

// ---------------- motion ----------------
const HSTOP = -112;
const hzHook = mono([[0, 40], [2.0, 4], [tShakes, -78], [tSpin, -104], [tComing, HSTOP]]);
// wrong: reverse
const hzW = mono([[tReverse - 0.1, HSTOP], [tFull + 0.3, HSTOP + 6], [tBad + 0.6, -62], [tOut + 0.5, 0], [tBridge, 40], [tCatches + 0.05, 64.5]]);
const TCATCH = tCatches + 0.05;
// TBM front z (pre-branch), wrong, right
const zPre = mono([[0, -190], [tSpin - 0.2, -190], [REW_TARGET, -172]]);
const zW = mono([[REW_TARGET, -172], [16.9, -165], [18.0, -150], [18.76, -110], [19.6, -70], [20.43, -22], [20.9, 0], [tBridge, 24], [TCATCH, 62.3], [tSpinning, 100], [tDigs - 0.1, 133], [tDigs + 0.5, M2Z], [tThree, M2Z + 22], [tThree + 1.5, M2Z + 30]]);
const RSTOP = HSTOP - 2.2 - 13.5;          // cutter face stops 11.5 m in front of the hero's bumper
const zR = mono([[tRew1, -172], [tSees, -146], [tStops, RSTOP]]);
// right: turn left (+x) – arc of radius 7 then straight into the rock
const TURN0 = tTurns - 0.15, TURN1 = tBrand + 0.2;
const turnU = mono([[TURN0, 0], [TURN1, 1]]);
const RA = 7.0;
function tbmPose(t) { const right = isRight(t);
  if (t < REW_TARGET + 0.001) return { x: 0, z: zPre(t), yaw: 0 };
  if (!right) return { x: 0, z: zW(t), yaw: 0 };
  if (t < TURN0) return { x: 0, z: zR(t), yaw: 0 };
  const u = turnU(t); const a = PI / 2 * clamp(u / 0.6); const ex = Math.max(0, u - 0.6) / 0.4 * 26;
  return { x: RA - RA * Math.cos(a) + ex, z: RSTOP + RA * Math.sin(a), yaw: a };
}
// head spin angle (rate table per branch)
const rateW = t => t < tSpin - 0.3 ? 0 : t < REW_TARGET ? lerp(0, 1.4, ramp(t, tSpin - 0.3, tSpin + 0.5)) : (t < tRace ? 1.4 : t < TCATCH ? 3.0 : t < tCiao ? 5.5 : lerp(5.5, 0, ramp(t, tCiao, tCiao + 0.7)));
const rateR = t => t < tCutter ? 1.4 : t < tStops + 0.3 ? lerp(1.4, 0, ramp(t, tCutter, tStops + 0.3)) : t < tTurns - 0.4 ? 0 : lerp(0, 2.0, ramp(t, tTurns - 0.4, tTurns + 0.4));
const spinW = integ(rateW, 0, TOTAL), spinR = integ(rateR, 0, TOTAL);
const headSpin = t => (t < REW_TARGET + 0.001) ? spinW(t) : isRight(t) ? spinW(REW_TARGET) + spinR(t) - spinR(tRew1) : spinW(t);
// hatch + driver (right)
const hatchA = mono([[tHatch - 0.2, 0], [tOpens + 0.1, 1.5], [tThank + 0.3, 1.5], [tTurns - 0.3, 0]]);
const drvOut = mono([[tOpens - 0.1, 0], [tOpens + 0.5, 1], [tThank + 0.3, 1], [tTurns - 0.4, 0]]);
// hero right: indicate, then turn right into the new tunnel
const HOLE_Z = RSTOP + RA;   // centre of the new tunnel along z
const hR = mono([[tShort - 0.3, 0], [tHome, 1]]);
function heroPose(t) { const right = isRight(t);
  if (t < tReverse - 0.1 || (right && t < tShort - 0.3)) return { x: 0, z: t < 14 ? hzHook(t) : HSTOP, h: 0, att: false };
  if (!right) { if (t < TCATCH) return { x: 0, z: hzW(t), h: 0, att: false }; return { att: true }; }
  const u = hR(t); // quarter turn to the right ending pointing +x inside the hole mouth
  const zc = HSTOP - 2.0; const p0 = V3(0, 0, HSTOP), p1 = V3(0, 0, HOLE_Z + 0.6), p2 = V3(4.6, 0, HOLE_Z);
  const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; const x = a * p0.x + b * p1.x + c * p2.x, z = a * p0.z + b * p1.z + c * p2.z;
  const dx = 2 * (1 - u) * (p1.x - p0.x) + 2 * u * (p2.x - p1.x), dz = 2 * (1 - u) * (p1.z - p0.z) + 2 * u * (p2.z - p1.z);
  return { x, z, h: u > 0.001 ? Math.atan2(-dx, -dz) : 0, att: false };
}
// new-tunnel decal on the right wall (cylinder patch facing inward)
const T0 = 0.75, T1 = 2.45, HZL = 16;
const ntT = canvasTex(512, 512, (c, w, h) => { c.clearRect(0, 0, w, h); const arc = R * (T1 - T0); const yc = CY + 0.4; const th = Math.acos(-(yc - CY) / R); const cx = (th - T0) / (T1 - T0) * w, cy = h / 2;
  const rx = 4.5 / arc * w, ry = 4.5 / HZL * h; c.save(); c.translate(cx, cy); c.scale(rx / 100, ry / 100);
  const g = c.createRadialGradient(0, 0, 50, 0, 0, 100); g.addColorStop(0, '#060504'); g.addColorStop(0.8, '#120d08'); g.addColorStop(0.9, '#6b5636'); g.addColorStop(1, 'rgba(107,86,54,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 100, 0, PI * 2); c.fill(); c.restore(); });
const NTM = new THREE.MeshBasicMaterial({ map: ntT, transparent: true, depthWrite: false, side: THREE.DoubleSide, opacity: 0 });
{ const g = new THREE.CylinderGeometry(R - 0.08, R - 0.08, HZL, 24, 1, true, T0, T1 - T0); g.rotateX(PI / 2); const m = new THREE.Mesh(g, NTM); m.position.set(0, CY, HOLE_Z); m.userData.noAO = true; scene.add(m); }
// shortcut sign hanging from the ceiling
const SIGN = new THREE.Group(); scene.add(SIGN);
{ const st = canvasTex(1024, 300, (c, w, h) => { c.fillStyle = '#1b7a3a'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(12, 12, w - 24, h - 24); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 92px Inter'; c.fillText('SHORTCUT HOME  ➜', w / 2, 110, w - 60); c.fillStyle = '#ffd60a'; c.font = '900 76px Inter'; c.fillText('-10 MIN', w / 2, 220); });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.35), L('#fff', { map: st })); SIGN.add(b);
  for (const x of [-1.8, 1.8]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6), STD('#666')); r.position.set(x, 1.15, 0); SIGN.add(r); }
  SIGN.position.set(0.6, CY + R - 1.8, HOLE_Z + 4); }

// ---------------- camera ----------------
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HP = { x: 0, y: 0, z: 0 }, TP = { x: 0, y: CY, z: -190 };
const HC = (off, look, fov = 40) => t => [V3(HP.x + off[0], HP.y + off[1], HP.z + off[2]), V3(HP.x + look[0], HP.y + look[1], HP.z + look[2]), fov];
const TC = (off, look, fov = 40) => t => [V3(TP.x + off[0], TP.y + off[1], TP.z + off[2]), V3(TP.x + look[0], TP.y + look[1], TP.z + look[2]), fov];
const IC = (p, l, fov = 40) => () => [V3(XI + p[0], p[1], p[2]), V3(XI + l[0], l[1], l[2]), fov];
const T_IT = tThree - 0.1;            // Italy from here (wrong)
const camKeys = [
  // hook
  [0.0, Ac([-10, 5.5, 66], [0, 3.5, 8], 40)],
  [tOnly - 0.4, Ac([-9, 5.2, 60], [0, 3.5, 4], 40)],
  ...cut(tOnly - 0.35, HC([1.4, 2.5, 9], [0, 1.4, -12], 44)),
  [tLights - 0.3, HC([1.4, 2.5, 9], [0, 1.4, -12], 44)],
  ...cut(tLights - 0.25, HC([-2.3, 1.7, -6.8], [0, 1.0, 0.5], 44)),
  [tGround - 0.3, HC([-2.4, 1.7, -7.2], [0, 1.0, 0.5], 44)],
  ...cut(tGround - 0.25, HC([1.6, 2.6, 9], [0, 1.6, -26], 40)),
  [tEnd - 0.5, HC([1.6, 2.6, 9], [0, 1.6, -26], 40)],
  ...cut(tEnd - 0.45, HC([0.7, 2.0, 7.5], [0, 2.6, -80], 20)),
  [tIts - 0.25, HC([0.7, 2.0, 7.5], [0, 2.6, -80], 18)],
  ...cut(tIts - 0.2, TC([3.2, 1.2, 24], [0, 0.2, 0], 40)),
  [tComing - 0.3, TC([2.8, 1.0, 20], [0, 0.2, 0], 40)],
  ...cut(tComing - 0.25, HC([2.4, 1.5, 7.5], [0, 2.2, -30], 36)),
  [tWhat - 0.3, HC([2.4, 1.5, 7.5], [0, 2.2, -30], 36)],
  ...cut(tWhat - 0.25, HC([-2.0, 1.6, -6.4], [0, 1.0, 0.8], 46)),
  [S('hook2').end + 0.5, HC([-2.0, 1.6, -6.2], [0, 1.0, 0.8], 46)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([2.4, 2.4, 8.5], [0, 1.8, -24], 40)),
  [tReverse - 0.2, HC([2.4, 2.4, 8.5], [0, 1.8, -24], 40)],
  ...cut(tReverse - 0.15, HC([1.4, 2.2, 8.0], [0, 1.4, -14], 42)),
  [tBad - 0.1, HC([1.4, 2.2, 8.0], [0, 1.4, -14], 42)],
  ...cut(tBad - 0.05, TC([3.0, 0.4, 13], [0, 0.0, 0], 44)),
  [tOut - 0.3, TC([2.8, 0.4, 12], [0, 0.0, 0], 44)],
  ...cut(tOut - 0.25, Ac([13, 6, 30], [0, 3, -4], 46)),
  [tOver - 0.1, Ac([13, 6, 31], [0, 3, 0], 46)],
  ...cut(tOver - 0.05, Ac([60, 10, 34], [0, 3, 32], 40)),
  [tCatches - 0.3, Ac([58, 10, 50], [0, 3, 50], 40)],
  ...cut(tCatches - 0.25, Ac([9, 4.5, 78], [0, 3.6, 63], 42)),
  [tNowW - 0.1, Ac([9, 4.8, 80], [0, 4.5, 66], 42)],
  ...cut(tNowW - 0.05, TC([4.2, 1.2, 12], [0, 0.6, 0], 50)),
  [S('wrong2').end + 0.3, TC([3.8, 1.2, 12], [0, 0.6, 0], 50)],
  ...cut(tDigs - 0.15, Ac([-26, 20, 96], [0, 7, M2Z], 40)),
  [T_IT - 0.05, Ac([-24, 19, 98], [0, 7, M2Z], 40)],
  ...cut(T_IT, IC([10, 6, 44], [0, 6, 0], 44)),
  [tComes - 0.2, IC([10, 6, 44], [0, 6, 0], 44)],
  [tItaly, IC([8, 5.5, 40], [0, 8, 6], 46)],
  [S('wrong3').end + 0.4, IC([7, 5.2, 37], [0, 8, 8], 46)],
  [tRew0, IC([7, 5.2, 36.5], [0, 8, 8], 46)],
  // right
  ...cut(tRew1, HC([2.4, 2.4, 8.5], [0, 1.8, -24], 40)),
  ...cut(tFlash - 0.15, HC([-2.4, 1.6, -7.4], [0, 1.0, 0.5], 46)),
  [tSees + 0.2, HC([-2.4, 1.6, -7.0], [0, 1.0, 0.5], 46)],
  ...cut(tCutter - 0.15, TC([1.8, 1.6, 9.5], [0, 0.6, 0], 42)),
  [tHatch - 0.1, TC([1.6, 1.4, 8.0], [0, 0.6, 0], 40)],
  ...cut(tLost - 0.4, TC([1.4, 1.2, 6.6], [0, 0.85, 0.6], 40)),
  [S('right3').end + 0.3, TC([1.3, 1.2, 6.2], [0, 0.85, 0.6], 40)],
  ...cut(tHold - 0.2, HC([1.0, 2.6, 4.0], [0, 2.2, -12], 40)),
  [tThank - 0.3, HC([1.0, 2.6, 3.6], [0, 2.2, -12], 40)],
  ...cut(tThank - 0.25, TC([1.4, 1.0, 6.4], [0, 0.6, 0.6], 38)),
  [tTurns - 0.4, TC([1.4, 1.0, 6.2], [0, 0.6, 0.6], 38)],
  ...cut(tTurns - 0.35, Ac([-3.2, 6.8, HSTOP + 9], [2.4, 1.8, RSTOP - 1], 48)),
  [S('right5').end + 0.2, Ac([-3.2, 6.6, HSTOP + 8], [3.0, 1.8, RSTOP], 48)],
  ...cut(tShort - 0.35, Ac([-3.0, 3.6, HSTOP + 8.5], [2.0, 2.2, HOLE_Z - 2], 46)),
  [tExam, Ac([-3.2, 3.4, HSTOP + 8.0], [2.4, 2.2, HOLE_Z - 1], 46)],
  [TOTAL, Ac([-3.6, 4.0, HSTOP + 10], [2.0, 2.8, HOLE_Z - 1], 48)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0]);
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
const attM = new THREE.Matrix4().makeBasis(V3(1, 0, 0), V3(0, 0, 1), V3(0, -1, 0)).setPosition(0, 0, 0.75);
let screen = {}, dark = 0;
function update(t) {
  const right = isRight(t);
  const inItaly = !right && t >= T_IT && t < tRew0 + 0.5;
  // ---- TBM ----
  const tp = tbmPose(t); const outside = !inItaly ? smoothstepC((tp.z - 1) / 14) : 1;
  let tx = tp.x, tz = tp.z, ty = lerp(CY, TR + 0.95, outside);
  if (inItaly) { tx = XI; tz = mono([[T_IT, -16], [tComes - 0.1, -16], [tSide + 0.3, 6], [tCiao, 12], [TOTAL, 12.5]])(t); ty = TR + 0.95; }
  TBM.position.set(tx, ty, tz); TBM.rotation.set(0, tp.yaw || 0, 0);
  HEAD.rotation.z = headSpin(t);
  HATCHP.rotation.y = right ? -hatchA(t) : 0;
  const dO = right ? drvOut(t) : 0; DRV.visible = dO > 0.01; DRV.position.set(0, -0.3 + dO * 0.85, lerp(-0.6, 0.55, dO));
  DRV.rotation.z = right ? Math.sin(t * 2.2) * 0.08 : 0; DRV.userData.map.visible = right && t < tThank - 0.1;
  // ---- hero ----
  const hp = heroPose(t);
  if (hp.att) { scene.updateMatrixWorld(); const M = HEAD.matrixWorld.clone().multiply(attM); M.decompose(hero.position, hero.quaternion, _s); hero.userData.prev = null; HP = { x: hero.position.x, y: 0, z: hero.position.z }; }
  else { placeCar(hero, { x: hp.x, z: hp.z, h: hp.h, y: 0 }); HP = { x: hp.x, y: 0, z: hp.z }; }
  hero.visible = !(inItaly && false);
  if (inItaly) { scene.updateMatrixWorld(); const M = HEAD.matrixWorld.clone().multiply(attM); M.decompose(hero.position, hero.quaternion, _s); HP = { x: hero.position.x, y: 0, z: hero.position.z }; }
  TP = { x: TBM.position.x, y: TBM.position.y, z: TBM.position.z };
  scene.updateMatrixWorld();
  // lights of the hero
  const hazOn = right && t > tHaz - 0.05; const on = Math.floor(t * 2.6) % 2 === 0;
  const indR = right && t > tShort - 0.6;
  blink(hero, t, hazOn && !indR, hazOn || indR); hzL.material.opacity = hazOn && !indR && on ? 0.85 : 0; hzR.material.opacity = (hazOn || indR) && on ? 0.85 : 0;
  const flash = right && t > tFlash - 0.05 && t < tSees + 0.4 ? (Math.floor((t - tFlash) * 5) % 2 === 0 ? 1 : 0) : 0;
  const lowBeam = (t < 14 || (right && t < tShort + 2)) ? 0.35 : (!right && t < TCATCH ? 0.35 : 0);
  headM.opacity = Math.max(lowBeam, flash); beamM.opacity = flash ? 0.16 : lowBeam * 0.12;
  hero.userData.hl.emissiveIntensity = flash ? 3 : 0.8;
  // ---- tunnel lights ----
  const flick = t > tLights - 0.1 && t < tShakes ? (hash(Math.floor(t * 14)) > 0.45 ? 1 : 0.15) : 1;
  lampM.color.setScalar(flick).multiply(new THREE.Color('#ffe2a8'));
  TL_.forEach((l, i) => { l.position.set(0, CY + R - 0.6, HP.z - 8 + i * 9); l.intensity = 30 * flick; });
  HEADLAMPS.color.set(t > tEnd - 0.2 || t > REW_TARGET ? '#ffb02e' : '#3a2a10');
  // ---- holes / sign ----
  HOLE2.visible = !right && t > tDigs - 0.1; HOLE2.scale.setScalar(clamp((tz - M2Z + 1) / 4, 0.01, 1));
  NTM.opacity = right ? clamp((tbmPose(t).x - 3.5) / 4) : 0;
  SIGN.visible = right && t > tShort - 0.25; if (SIGN.visible) { const k = back(clamp((t - tShort + 0.25) / 0.5)); SIGN.scale.setScalar(Math.max(0.01, k)); }
  // ---- debris + dust (digging) ----
  let dig = 0, dp = null;
  if (!right && t > tDigs - 0.3 && t < T_IT) { dig = win(t, tDigs - 0.3, T_IT, 0.3); dp = V3(0, 5.2, M2Z + 0.5); }
  if (inItaly) { dig = win(t, tComes - 0.3, tCiao + 0.6, 0.3); dp = V3(XI, 5.2, 0.5); }
  if (right && t > tTurns && t < tShort) { dig = win(t, tTurns + 0.4, tShort, 0.3) * 0.7; dp = V3(R - 0.6, CY + 0.5, HOLE_Z); }
  DEB.forEach((d, i) => { d.m.visible = dig > 0.02; if (!d.m.visible) return; const ph = (t * (0.9 + d.k) + d.j) % 1; const dir = right ? V3(-0.5 - d.k * 0.6, 0.4 + d.l, (d.j - 0.5) * 2) : V3((d.k - 0.5) * 2.4, 0.5 + d.l * 1.3, 0.6 + d.j);
    d.m.position.copy(dp).addScaledVector(dir, ph * (right ? 4 : 9)).add(V3(0, -ph * ph * (right ? 5 : 10), 0)); d.m.rotation.set(t * 3 + d.k * 9, t * 2 + d.j * 7, 0); d.m.scale.setScalar(right ? 0.4 : 1); if (right && i % 2) d.m.visible = false; });
  DUST.forEach(d => { d.s.visible = dig > 0.02; if (!d.s.visible) return; const ph = (t * 0.6 + d.k) % 1; d.s.position.copy(dp).add(V3((d.j - 0.5) * 12, (d.k - 0.3) * 8 + ph * 4, ph * 6 * (right ? 0 : 1) - (right ? ph * 0 : 0))); if (right) d.s.position.x -= ph * 4; d.s.scale.setScalar(4 + ph * 7); d.s.material.opacity = 0.5 * dig * Math.sin(PI * ph); });
  // ---- set switch ----
  scene.background.copy(inItaly ? BG_IT : BG_DAY); scene.fog.color.set(inItaly ? '#cfe8ff' : '#d6e9f6');
  ITA.visible = inItaly;
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.2; camera.far = 3000; camera.updateProjectionMatrix();
  const shake = (t > tGround - 0.1 && t < tEnd) ? 0.07 : (!right && t > tRace && t < TCATCH) ? 0.04 : (dig > 0.3 ? 0.05 : 0);
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.2, 0))), roof: project(hero.localToWorld(V3(0, 2.0, 0))), drv: project(DRV.localToWorld(V3(0, 0.9, 0))), head: project(TBM.localToWorld(V3(0, 0, 0))) };
}
function smoothstepC(u) { u = clamp(u); return u * u * (3 - 2 * u); }

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 700);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function satnav(t, a, b) { const f = win(t, a, b, 0.25); if (f <= 0) return; const k = back((t - a) / 0.4);
  ctx.save(); ctx.globalAlpha = f; ctx.translate(W / 2, 1530); ctx.scale(k, k);
  ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 24; ctx.fillStyle = '#15181d'; rr(-300, -190, 600, 380, 44); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#e9eef2'; rr(-270, -160, 540, 320, 26); ctx.fill();
  ctx.strokeStyle = '#cfd6dc'; ctx.lineWidth = 3; for (let i = -240; i < 270; i += 60) { ctx.beginPath(); ctx.moveTo(i, -160); ctx.lineTo(i + 40, 160); ctx.stroke(); }
  ctx.strokeStyle = '#2f7bff'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(0, 150); ctx.lineTo(0, -10); ctx.lineTo(-190, -10); ctx.stroke();
  ctx.fillStyle = '#1b7a3a'; rr(-270, -160, 540, 96, 26); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 50px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.save(); ctx.translate(-215, -112); ctx.scale(-1, 1); iconArrow(0, 0, 30, '#fff'); ctx.restore();
  ctx.fillText('200 m  TURN LEFT', -170, -110); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('LONG MOUNTAIN TUNNEL', '#37474f', tLong - 0.1, tOnly - 0.4, 50);
    P_('THE ONLY CAR', '#37474f', tOnly - 0.3, S('hook1').end + 0.2, 56);
    P_('THE END OF THE TUNNEL IS SPINNING', '#e65100', tSpin - 0.2, tIts - 0.2, 38, iconWarn);
    P_('TUNNEL-BORING MACHINE', '#e65100', tTBM - 0.2, tComing - 0.25, 48, iconWarn);
    P_('COMING THE OTHER WAY', '#e65100', tComing - 0.2, tWhat - 0.25, 50, iconWarn);
    P_('REVERSE! FULL SPEED!', RED, tReverse - 0.1, tBad - 0.15, 54);
    P_('IT THINKS IT\'S A RACE', RED, tRace - 0.3, tOut - 0.3, 50);
    floatText('CLONK!', W / 2 + 120, 700, t, TCATCH - 0.05, TCATCH + 0.8, 120, YEL, 0.08);
    P_('STUCK ON THE FRONT', RED, tStuck - 0.15, tSpinning - 0.1, 52);
    floatText('WHEEE!', W / 2 - 100, 760, t, tSpinning - 0.05, tSpinning + 1.1, 120, YEL, -0.08);
    { const f = win(t, tThree - 0.15, tComes - 0.15, 0.2); if (f > 0) { ctx.save(); ctx.globalAlpha = f * 0.75; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      floatText('3 WEEKS LATER...', W / 2, 860, t, tThree - 0.1, tComes - 0.15, 92, '#fff', 0); }
    P_('ITALY', '#009246', tItaly - 0.15, tRew0, 64);
    bubble('CIAO!', screen.roof, tCiao - 0.05, tRew0 - 0.1, 60);
  } else {
    P_('STOP', GREEN, tStop - 0.1, tHaz - 0.15, 60, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, tFlash - 0.15, 54, iconCheck);
    P_('FLASH YOUR HEADLIGHTS', GREEN, tFlash - 0.1, S('right2').end + 0.3, 48, iconCheck);
    P_('CUTTER STOPS', GREEN, tStops - 0.25, tHatch - 0.15, 56, iconCheck);
    P_('THE DRIVER IS LOST', '#e65100', tLost - 0.35, tMap - 0.2, 50, iconWarn);
    P_('MAP UPSIDE DOWN', '#e65100', tMap - 0.15, S('right3').end + 0.3, 52, iconWarn);
    bubble('...WHERE AM I?', screen.drv, tLost - 0.2, S('right3').end + 0.2, 44);
    P_('SHOW YOUR SAT NAV', GREEN, tHold - 0.1, S('right4').end + 0.3, 50, iconCheck);
    satnav(t, tSat - 0.2, S('right4').end + 0.3);
    bubble('THANK YOU!', screen.drv, tThank - 0.05, tTurns - 0.3, 56);
    P_('IT TURNS LEFT', GREEN, tTurns - 0.1, tDigsR - 0.15, 56, iconCheck);
    P_('A BRAND-NEW TUNNEL', GREEN, tDigsR - 0.1, S('right5').end + 0.3, 50, iconCheck);
  }
}
window.dbg = { hero, heroPose, tbmPose, TBM };
start(update, hud);
