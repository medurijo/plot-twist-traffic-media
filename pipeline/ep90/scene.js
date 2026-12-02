// Episode 85: red light, a lorry from the party shop stops next to you. The blower switches on, the bouncy castle inflates,
// bigger and bigger, and now it's pushing on your car.
// wrong: full throttle, get out before it gets bigger -> the castle grows faster than you drive: boing, back you go, boing,
//        again, like a pinball -> too big: POP, it bursts on top of you -> car wrapped like a present, bow + tag "FOR MAX, AGE 6"
// right: stay calm, handbrake, hazards -> windows down, radio up: party music -> the castle dances, every bounce lets out
//        a little air (boing, pfff) until it fits on the lorry -> green light, the castle winks, heart balloon on your mirror
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, makeWheel, applyCam, hemi, sun, grassMat, asphaltMat, blink,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, floatText, start, rr, aoPass,
  roundRectShape, topExtrude, _m, _q, _v, _s, _c, _e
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
const tRed = WT('hook1', 'Red'), tNext = WT('hook1', 'Next'), tLorry = WT('hook1', 'lorry'), tParty = WT('hook1', 'party');
const tThen = WT('hook2', 'Then'), tBlower = WT('hook2', 'blower'), tOn = WT('hook2', 'on'), tBouncy = WT('hook2', 'bouncy'), tInfl = WT('hook2', 'inflates'),
  tBig1 = WT('hook2', 'Bigger'), tBig2 = WT('hook2', 'bigger', 1), tNow = WT('hook2', 'now'), tPush = WT('hook2', 'pushing'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tGrows = WT('wrong2', 'grows'), tBoing1 = WT('wrong2', 'Boing'), tBack = WT('wrong2', 'Back'), tBoing2 = WT('wrong2', 'Boing', 1), tAgain = WT('wrong2', 'again'), tPinball = WT('wrong2', 'pinball'), tLike = WT('wrong2', 'Like');
const tUntil = WT('wrong3', 'Until'), tTooBig = WT('wrong3', 'big'), tPop = WT('wrong3', 'Pop'), tBursts = WT('wrong3', 'bursts'), tTopOf = WT('wrong3', 'top'),
  tWrapped = WT('wrong3', 'wrapped'), tPresent = WT('wrong3', 'present'), tBow = WT('wrong3', 'bow'), tTag = WT('wrong3', 'tag'), tMax = WT('wrong3', 'Max');
const tStay = WT('right2', 'Stay'), tHand = WT('right2', 'Handbrake'), tHaz = WT('right2', 'Hazard');
const tWin = WT('right3', 'windows'), tRadio = WT('right3', 'radio'), tPartyM = WT('right3', 'Party');
const tStarts = WT('right4', 'starts'), tDance = WT('right4', 'dance'), tEvery = WT('right4', 'every'), tAir = WT('right4', 'air');
const tB1 = WT('right5', 'Boing'), tP1 = WT('right5', 'Pfff'), tB2 = WT('right5', 'Boing', 1), tP2 = WT('right5', 'Pfff', 1), tFits = WT('right5', 'fits');
const tGreen = WT('right6', 'Green'), tWinks = WT('right6', 'winks'), tHeart = WT('right6', 'heart'), tFloats = WT('right6', 'floats'), tMirror = WT('right6', 'mirror');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const BEAT = 60 / 118, C0 = tPartyM - 0.05;

// ---------------- town ----------------
plane(-1500, 1500, -1500, 1500, grassMat);
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
const mk = L('#ffffff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
plane(-6, 6, -320, 320, roadM, 0.04, 40);
plane(-320, 320, -7, 7, roadM, 0.04, 40);
const walkM = L('#cfc8bd');
for (const s of [-1, 1]) { plane(s > 0 ? 6 : -9.5, s > 0 ? 9.5 : -6, 7, 320, walkM, 0.14, 30); plane(s > 0 ? 6 : -9.5, s > 0 ? 9.5 : -6, -320, -7, walkM, 0.14, 30);
  plane(7, 320, s > 0 ? 7 : -10.5, s > 0 ? 10.5 : -7, walkM, 0.14, 30); plane(-320, -7, s > 0 ? 7 : -10.5, s > 0 ? 10.5 : -7, walkM, 0.14, 30); }
{ const dash = new THREE.PlaneGeometry(0.15, 3); dash.rotateX(-PI / 2); const list = [];
  for (let z = -318; z < 318; z += 7) if (Math.abs(z) > 10) list.push([0, z, 0]);
  for (let x = -318; x < 318; x += 7) if (Math.abs(x) > 10) list.push([x, 0, PI / 2]);
  for (let z = 14; z < 318; z += 7) list.push([3.0, z, 0]);
  const im = new THREE.InstancedMesh(dash, mk, list.length); list.forEach(([x, z, r], i) => { _m.makeRotationY(r).setPosition(x, 0.055, z); im.setMatrixAt(i, _m); }); scene.add(im); }
plane(0.1, 5.8, 11.6, 12.1, mk, 0.055, 2);
for (let k = 0; k < 6; k++) { const x = -5 + k * 2.0; plane(x, x + 1.0, 7.6, 10.6, mk, 0.055, 2); }
const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b7a93'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(22 + i * 80, 30 + j * 78, 50, 52); c.fillStyle = '#fff3c4'; c.fillRect(102, 108, 50, 52); });
const hcols = ['#f1c27d', '#e8a87c', '#d5e1df', '#f6e3b4', '#c9d6a3', '#e9b7b0', '#b8cfe0', '#f2d0a4'];
function houseRow(axis, side, from, to, seed) {
  const R = rng(seed); let p = from;
  while (p < to) { const w = 8 + R() * 5, h = 8 + R() * 5, d = 10, col = hcols[(R() * hcols.length) | 0];
    const c = p + w / 2; const off = side * (10.5 + d / 2);
    const g = new THREE.Group(); if (axis === 'z') g.position.set(off, 0, c); else { g.position.set(c, 0, off); g.rotation.y = PI / 2; } scene.add(g);
    const m = new THREE.Mesh(new THREE.BoxGeometry(d, h, w - 0.6), L(col, { map: winT })); m.position.y = h / 2; m.castShadow = true; m.receiveShadow = true; g.add(m);
    const sh = new THREE.Shape(); sh.moveTo(-d / 2 - 0.3, 0); sh.lineTo(d / 2 + 0.3, 0); sh.lineTo(0, 3.2); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: w - 0.4, bevelEnabled: false }); rg.translate(0, 0, -(w - 0.4) / 2);
    const rf = new THREE.Mesh(rg, L('#a9533a')); rf.position.y = h; rf.castShadow = true; g.add(rf);
    p += w; }
}
for (const s of [-1, 1]) { houseRow('z', s, 11, 300, 10 + s); houseRow('z', s, -300, -11, 20 + s); houseRow('x', s, 11, 300, 30 + s); houseRow('x', s, -300, -11, 40 + s); }
// party shop sign on the right house row
{ const t = canvasTex(1024, 256, (c, w, h) => { c.fillStyle = '#ff3fa4'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PARTY SHOP', w / 2, h / 2 + 6, w - 60); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.75), L('#fff', { map: t })); p.position.set(10.45, 4.2, 36); p.rotation.y = -PI / 2; scene.add(p); }
// trees on the pavements
{ const pts = []; for (let z = -300; z < 300; z += 16) for (const x of [-8.6, 8.6]) if (Math.abs(z) > 20 && !(x > 0 && z > 24 && z < 48)) pts.push([x, z]);
  for (let x = -300; x < 300; x += 16) for (const z of [-8.9, 8.9]) if (Math.abs(x) > 20) pts.push([x, z]);
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.22, 3.2, 6), L('#6d4a2b'), pts.length);
  const lf = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.7, 1), new THREE.MeshLambertMaterial({ color: '#fff', flatShading: true }), pts.length);
  pts.forEach(([x, z], i) => { _m.makeTranslation(x, 1.6, z); tr.setMatrixAt(i, _m); _m.makeTranslation(x, 4.1, z); lf.setMatrixAt(i, _m); lf.setColorAt(i, _c.set(['#4f9a35', '#5eae3c', '#3f8a30'][i % 3])); });
  tr.castShadow = lf.castShadow = true; scene.add(tr); scene.add(lf); }
// traffic lights (facing +z, towards the waiting cars)
const LIGHTS = [];
function makeTL(x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g); const pm = STD('#455a64');
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 6.2, 10), pm); pole.position.y = 3.1; pole.castShadow = true; g.add(pole);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 0.16), pm); arm.position.set(-2.1, 6.0, 0); arm.castShadow = true; g.add(arm);
  const hd = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.8, 0.45), STD('#263238')); hd.position.set(-3.9, 5.1, 0); hd.castShadow = true; g.add(hd);
  const bp = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.15, 0.06), STD('#111')); bp.position.set(-3.9, 5.1, -0.25); g.add(bp);
  const mats = ['#ff2a2a', '#ffb300', '#22ee55'].map(c => new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
  mats.forEach((m, i) => { const l = new THREE.Mesh(new THREE.CircleGeometry(0.21, 18), m); l.position.set(-3.9, 5.67 - i * 0.57, 0.235); g.add(l); });
  LIGHTS.push({ mats }); return g;
}
makeTL(7.0, -8.6);
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const tlHalo = [3.1].map(x => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ff3030', transparent: true, opacity: 0.4, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(1.3); s.position.set(x, 5.67, -8.3); scene.add(s); return s; });
function setLights(st) { LIGHTS.forEach(L_ => { L_.mats[0].color.set(st === 'r' ? '#ff2a2a' : '#3a1010'); L_.mats[1].color.set('#3a2a08'); L_.mats[2].color.set(st === 'g' ? '#22ee55' : '#0c3016'); });
  tlHalo.forEach(s => { s.material.color.set(st === 'r' ? '#ff3030' : '#30ff60'); s.position.y = st === 'r' ? 5.67 : 4.53; }); }
// a few parked cars on the cross street
[[-16, 4.6, PI / 2, '#ffb300'], [18, -4.6, -PI / 2, '#8e24aa'], [26, 4.6, PI / 2, '#43a047']].forEach(([x, z, h, c]) => { const g = makeCar(c); g.position.set(x, 0, z); g.rotation.y = h; });

// ---------------- lorry ----------------
const LX = 1.6, HX = 4.4, Z0 = 19.3;                 // lorry lane, hero lane, side-by-side z
const lorry = new THREE.Group(); scene.add(lorry);
{ const cabM = STD('#ff3fa4', { roughness: 0.35, metalness: 0.2 }), dark = STD('#26282c', { roughness: 0.6 });
  const cab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.4, 2.3), cabM); cab.position.set(0, 2.0, -7.15); cab.castShadow = cab.receiveShadow = true; lorry.add(cab);
  const ws = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.0), STD('#1a2633', { roughness: 0.05, metalness: 0.9 })); ws.position.set(0, 2.55, -8.31); ws.rotation.y = PI; lorry.add(ws);
  for (const s of [-1, 1]) { const sw = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.8), STD('#1a2633', { roughness: 0.05, metalness: 0.9 })); sw.position.set(s * 1.26, 2.55, -7.6); sw.rotation.y = s * PI / 2; lorry.add(sw); }
  const gr = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.6, 0.1), dark); gr.position.set(0, 1.25, -8.32); lorry.add(gr);
  for (const s of [-1, 1]) { const hl = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.06), new THREE.MeshStandardMaterial({ color: '#fffbe8', emissive: '#fff3b0', emissiveIntensity: 0.5 })); hl.position.set(s * 0.9, 1.25, -8.36); lorry.add(hl); }
  const dt = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#ff3fa4'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.textAlign = 'center'; c.font = '900 92px Inter'; c.fillText('PARTY', w / 2, 112); c.font = '900 64px Inter'; c.fillText('HIRE', w / 2, 200); });
  const dp = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.75), L('#fff', { map: dt })); dp.position.set(1.26, 1.7, -6.9); dp.rotation.y = PI / 2; lorry.add(dp);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.4, 10.6), dark); ch.position.set(0, 0.85, -2.6); ch.castShadow = true; lorry.add(ch);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.3, 8.0), STD('#8d6e63', { roughness: 0.8 })); bed.position.set(0, 1.2, 0); bed.castShadow = bed.receiveShadow = true; lorry.add(bed);
  const bt = canvasTex(1024, 128, (c, w, h) => { c.fillStyle = '#ffd60a'; c.fillRect(0, 0, w, h); c.fillStyle = '#d81b60'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BOUNCY BOB · PARTY HIRE', w / 2, h / 2 + 4, w - 40); });
  for (const s of [-1, 1]) { const sb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 8.0), L('#ffd60a')); sb.position.set(s * 1.25, 1.55, 0); lorry.add(sb);
    const sp = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 0.4), L('#fff', { map: bt })); sp.position.set(s * 1.3, 1.55, 0); sp.rotation.y = s * PI / 2; lorry.add(sp); }
  const tl = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 0.06), new THREE.MeshStandardMaterial({ color: '#7a0000', emissive: '#ff1010', emissiveIntensity: 0.5 })); tl.position.set(0, 0.85, 4.03); lorry.add(tl);
  for (const z of [-7.0, 1.6, 3.0]) for (const s of [-1, 1]) { const w = makeWheel(0.52, 0.36); w.position.set(s * 1.05, 0.52, z); lorry.add(w); }
  lorry.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
// blower on the back of the bed
const FAN = new THREE.Group();
{ const b = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.7, 0.6), STD('#ffb300')); b.position.set(0.6, 1.7, 3.55); b.castShadow = true; lorry.add(b);
  FAN.position.set(0.6, 1.7, 3.87); lorry.add(FAN);
  for (let i = 0; i < 4; i++) { const bl = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.5, 0.03), STD('#333')); bl.rotation.z = i * PI / 4; FAN.add(bl); }
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 10), STD('#e53935')); tube.rotation.x = PI / 2; tube.position.set(0.6, 1.75, 2.75); lorry.add(tube); }
const fanLamp = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: '#333', toneMapped: false })); fanLamp.position.set(0.95, 2.0, 3.86); lorry.add(fanLamp);

// ---------------- bouncy castle ----------------
const CAST = new THREE.Group(); scene.add(CAST);        // on the bed (y = 1.35)
const CS = new THREE.Group(); CAST.add(CS);              // scale group
const vinyl = (c) => STD(c, { roughness: 0.32, metalness: 0.0, envMapIntensity: 1.2 });
const stripeT = (a, b, n = 8, hor = false) => canvasTex(256, 256, (c, w, h) => { for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? b : a; if (hor) c.fillRect(0, i * h / n, w, h / n); else c.fillRect(i * w / n, 0, w / n, h); } });
const HXc = 1.65, HZc = 3.0, TR = 0.55;                 // turret positions / radius (local)
{ const floor = new THREE.Mesh(topExtrude(roundRectShape(4.4, 6.8, 0.6), 0.7, 0.25), vinyl('#e53935')); floor.position.y = 0.35; CS.add(floor);
  const rim = new THREE.Mesh(topExtrude(roundRectShape(4.0, 6.4, 0.5), 0.08, 0.03), vinyl('#ffd60a')); rim.position.y = 0.72; CS.add(rim);
  const wallM = new THREE.MeshStandardMaterial({ map: stripeT('#1e88e5', '#ffd60a', 10), roughness: 0.32 });
  const wallM2 = new THREE.MeshStandardMaterial({ map: stripeT('#1e88e5', '#ffd60a', 6), roughness: 0.32 });
  const sideW = (len, x, z, ry, m) => { const g = new THREE.Mesh(new THREE.BoxGeometry(len, 1.8, 0.42), m); g.position.set(x, 1.6, z); g.rotation.y = ry; CS.add(g);
    const tb = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, len - 0.4, 6, 12), vinyl('#e53935')); tb.rotation.z = PI / 2; tb.position.set(x, 2.55, z); tb.rotation.y = ry; tb.rotation.order = 'YXZ'; tb.rotation.set(0, ry, PI / 2); CS.add(tb); };
  sideW(2 * HZc, HXc, 0, PI / 2, wallM); sideW(2 * HZc, -HXc, 0, PI / 2, wallM); sideW(2 * HXc, 0, HZc, 0, wallM2);
  sideW(0.6, HXc - 0.4, -HZc, 0, wallM2); sideW(0.6, -HXc + 0.4, -HZc, 0, wallM2);
  const tM = new THREE.MeshStandardMaterial({ map: stripeT('#e53935', '#ffffff', 10), roughness: 0.32 }), cM = vinyl('#1e88e5'), bM = vinyl('#ffd60a');
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(TR, TR, 3.6, 20), tM); tw.position.set(sx * HXc, 2.5, sz * HZc); CS.add(tw);
    const rg = new THREE.Mesh(new THREE.TorusGeometry(TR, 0.16, 8, 20), bM); rg.rotation.x = PI / 2; rg.position.set(sx * HXc, 4.3, sz * HZc); CS.add(rg);
    const cn = new THREE.Mesh(new THREE.ConeGeometry(TR + 0.15, 1.3, 20), cM); cn.position.set(sx * HXc, 4.95, sz * HZc); CS.add(cn);
    const bl = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), bM); bl.position.set(sx * HXc, 5.68, sz * HZc); CS.add(bl); }
  // inflatable slide-ish bump inside + back tower
  const hump = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12, 0, PI * 2, 0, PI / 2), vinyl('#43a047')); hump.scale.set(1.1, 0.7, 1.3); hump.position.set(0, 0.7, 1.4); CS.add(hump);
  CS.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); }
// front gable with the face
const faceDraw = mode => canvasTex(512, 384, (c, w, h) => {
  c.fillStyle = '#43a047'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#ffd60a'; for (let x = 0; x < w; x += 64) { c.beginPath(); c.arc(x + 32, h - 6, 26, PI, 0); c.fill(); }
  const eye = (x, y, closed, wide) => { if (closed) { c.strokeStyle = '#111'; c.lineWidth = 16; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + 10, 42, PI * 1.15, PI * 1.85); c.stroke(); return; }
    const r = wide ? 62 : 54; c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, r, r * 1.12, 0, 0, PI * 2); c.fill(); c.strokeStyle = '#111'; c.lineWidth = 7; c.stroke();
    c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(x + (wide ? 0 : 6), y + 8, wide ? 22 : 28, 0, PI * 2); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + 14, y - 4, 9, 0, PI * 2); c.fill(); };
  eye(170, 140, false, mode === 'strain'); eye(342, 140, mode === 'wink', mode === 'strain');
  c.fillStyle = '#ff8a80'; c.globalAlpha = 0.7; c.beginPath(); c.ellipse(105, 235, 38, 22, 0, 0, PI * 2); c.ellipse(407, 235, 38, 22, 0, 0, PI * 2); c.fill(); c.globalAlpha = 1;
  c.fillStyle = '#7a1022'; c.strokeStyle = '#111'; c.lineWidth = 8;
  if (mode === 'strain') { c.beginPath(); c.ellipse(256, 270, 34, 42, 0, 0, PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#9fe3ff'; c.beginPath(); c.moveTo(440, 60); c.quadraticCurveTo(470, 110, 440, 120); c.quadraticCurveTo(410, 110, 440, 60); c.fill(); }
  else { c.beginPath(); c.moveTo(150, 230); c.quadraticCurveTo(256, 360, 362, 230); c.quadraticCurveTo(256, 290, 150, 230); c.fill(); c.stroke(); }
});
const FACE = { happy: faceDraw('happy'), strain: faceDraw('strain'), wink: faceDraw('wink') };
const gableM = new THREE.MeshStandardMaterial({ map: FACE.happy, roughness: 0.35 });
{ const sh = new THREE.Shape(); sh.moveTo(-1.15, 0); sh.lineTo(1.15, 0); sh.lineTo(1.15, 1.3); sh.quadraticCurveTo(1.15, 2.1, 0, 2.2); sh.quadraticCurveTo(-1.15, 2.1, -1.15, 1.3); sh.lineTo(-1.15, 0);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.12, bevelSegments: 3 });
  // planar UVs on the front face
  const p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 1.27) / 2.54, (p.getY(i) + 0.12) / 2.44);
  const m = new THREE.Mesh(g, [gableM, vinyl('#43a047')]); m.position.set(0, 2.0, -HZc - 0.25); m.rotation.y = PI; m.castShadow = true; CS.add(m);
  // arch over the entrance
  const ar = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.22, 8, 20, PI), vinyl('#e53935')); ar.position.set(0, 1.05, -HZc); CS.add(ar); }
// bulge ball (wrong way)
const BULGE = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), new THREE.MeshStandardMaterial({ map: stripeT('#e53935', '#ffffff', 8), roughness: 0.32 }));
BULGE.castShadow = true; scene.add(BULGE);
const NECK = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 20, 1, true), BULGE.material); NECK.castShadow = true; scene.add(NECK);
// pop debris
const debT = canvasTex(64, 64, (c, w, h) => { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(8, 20); c.lineTo(40, 4); c.lineTo(60, 30); c.lineTo(36, 60); c.lineTo(10, 48); c.fill(); });
const DEB = Array.from({ length: 46 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: debT, color: ['#e53935', '#1e88e5', '#ffd60a', '#43a047', '#ffffff'][i % 5], transparent: true, depthWrite: false })); s.visible = false; scene.add(s);
  const a = hash(i) * PI * 2, e = 0.2 + hash(i + 9) * 1.2; return { s, d: V3(Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)), v: 10 + hash(i + 3) * 14, k: hash(i + 5) }; });
const PUFF = Array.from({ length: 16 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return { s, k: hash(i + 40) }; });

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const ud = hero.userData;
const hlM = new THREE.SpriteMaterial({ map: glowT, color: '#ffb300', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[-0.82, 0.78, -2.3], [0.82, 0.78, -2.3], [-0.78, 0.86, 2.3], [0.78, 0.86, 2.3]].forEach(p => { const s = new THREE.Sprite(hlM); s.scale.setScalar(0.75); s.position.set(...p); ud.bodyG.add(s); });
// present wrapping
const WRAP = new THREE.Group(); hero.add(WRAP);
const skinM = new THREE.MeshStandardMaterial({ map: stripeT('#e53935', '#ffd60a', 12), roughness: 0.35, side: THREE.DoubleSide });
const SKIN = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 24), skinM); SKIN.castShadow = true; WRAP.add(SKIN);
{ const p = SKIN.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); const n = 1 + 0.05 * Math.sin(x * 7 + z * 5) * Math.sin(y * 6 + z * 3); const f = v => Math.sign(v) * Math.pow(Math.abs(v), 0.62); p.setXYZ(i, f(x) * n, f(y) * n, f(z) * n); } SKIN.geometry.computeVertexNormals(); }
const ribM = STD('#ff3fa4', { roughness: 0.3 });
const RIB = new THREE.Group(); WRAP.add(RIB);
{ const f = v => Math.sign(v) * Math.pow(Math.abs(v), 0.62);
  const ring = (fn) => { const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * PI * 2; pts.push(fn(f(Math.cos(a)), f(Math.sin(a)))); } return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 128, 0.07, 6, true), ribM); };
  RIB.add(ring((c, s_) => V3(0, 0.8 + 1.0 * s_, 2.63 * c))); RIB.add(ring((c, s_) => V3(1.24 * c, 0.8 + 1.0 * s_, 0))); }
const BOW = new THREE.Group(); hero.add(BOW);
{ for (const s of [-1, 1]) { const lp = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.13, 10, 24), ribM); lp.position.set(s * 0.42, 0.25, 0); lp.rotation.set(0, PI / 2, s * 0.5); lp.scale.set(1, 1.2, 0.55); lp.castShadow = true; BOW.add(lp);
    const tl = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.7), ribM); tl.position.set(s * 0.25, -0.05, -0.4); tl.rotation.set(0.3, s * 0.5, 0); BOW.add(tl); }
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), ribM); kn.position.y = 0.15; BOW.add(kn); }
const tagT = canvasTex(512, 300, (c, w, h) => { c.fillStyle = '#fff8e1'; c.beginPath(); c.moveTo(60, 0); c.lineTo(w, 0); c.lineTo(w, h); c.lineTo(60, h); c.lineTo(0, h / 2); c.closePath(); c.fill(); c.strokeStyle = '#d81b60'; c.lineWidth = 10; c.stroke();
  c.fillStyle = '#d81b60'; c.beginPath(); c.arc(50, h / 2, 16, 0, PI * 2); c.fill(); c.fillStyle = '#222'; c.textAlign = 'center'; c.font = '900 86px Inter'; c.fillText('FOR MAX', 290, 130, 400); c.fillStyle = '#d81b60'; c.font = '900 70px Inter'; c.fillText('AGE 6', 290, 230); });
const TAG = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.7), new THREE.MeshStandardMaterial({ map: tagT, roughness: 0.6, side: THREE.DoubleSide })); TAG.castShadow = true; scene.add(TAG);
const tagStr = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0, 0), V3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: '#ff3fa4' })); scene.add(tagStr);
// heart balloon
const BAL = new THREE.Group(); scene.add(BAL);
{ const sh = new THREE.Shape(); const r = 0.5; sh.moveTo(0, -r); sh.bezierCurveTo(-r * 1.6, r * 0.1, -r * 0.7, r * 1.4, 0, r * 0.55); sh.bezierCurveTo(r * 0.7, r * 1.4, r * 1.6, r * 0.1, 0, -r);
  const g = new THREE.ExtrudeGeometry(sh, { depth: 0.18, bevelEnabled: true, bevelThickness: 0.16, bevelSize: 0.14, bevelSegments: 6, curveSegments: 24 }); g.translate(0, 0, -0.09);
  const m = new THREE.Mesh(g, STD('#ff1744', { roughness: 0.15, metalness: 0.1, emissive: '#5a0010', emissiveIntensity: 0.4 })); m.castShadow = true; BAL.add(m);
  const kn = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.12, 8), STD('#ff1744')); kn.position.y = -0.55; kn.rotation.x = PI; BAL.add(kn); }
const balStr = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V3(0, 0, 0), V3(0, 1, 0)]), new THREE.LineBasicMaterial({ color: '#ffffff' })); scene.add(balStr);
const SMOKE = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#d6d6d6', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });

// ---------------- state ----------------
const lorryZ = mono([[0, 52], [tParty + 0.1, 25], [tParty + 0.75, 20.5], [tParty + 1.1, 19.6], [tParty + 1.4, Z0]]);
const lorryOff = t => isRight(t) ? -60 * easeIn(clamp((t - tExam + 0.4) / 4)) : 0;
const kHook = mono([[tInfl - 0.6, 0], [tInfl + 0.1, 0.15], [tBig1 - 0.1, 0.62], [tBig2, 0.86], [tPush - 0.2, 1.06], [tPush + 0.4, 1.15]]);
const kWrong = mono([[tFull, 1.15], [tGrows - 0.2, 1.25], [tBoing1, 1.45], [tUntil - 0.1, 1.55], [tTooBig, 2.6], [tPop - 0.03, 3.2]]);
const kRight = mono([[tDance - 0.6, 1.15], [tAir + 0.3, 1.06], [tP1 - 0.05, 1.04], [tP1 + 0.35, 0.92], [tP2 - 0.05, 0.9], [tP2 + 0.35, 0.78], [tFits + 0.5, 0.7]]);
function castleK(t) { const right = isRight(t); if (t < tFull) return kHook(t); if (!right) return kWrong(t); return t < tDance - 0.6 ? 1.15 : kRight(t); }
// hero wrong-way path
const hzW = mono([[tFull, Z0], [tGrows, 18.4], [tBoing1 - 0.02, 16.6], [tBack + 0.05, 19.8], [tBoing2 - 0.02, 16.9], [tAgain + 0.15, 20.6], [tPinball + 0.5, 20.2]]);
const hxW = mono([[tAgain + 0.1, 4.75], [tAgain + 0.4, 5.25], [tLike, 4.55], [tLike + 0.35, 5.2], [tPinball + 0.3, 4.75]]);
const hhW = mono([[tAgain + 0.1, 0], [tPinball + 0.6, 2 * PI + 0.25]]);
function heroPose(t) {
  const right = isRight(t); let x = HX, z = Z0, h = 0, roll = 0, y = 0, pitch = 0;
  if (!right && t > tFull) { z = hzW(t); x = hxW(t); h = hhW(t);
    for (const tb of [tBoing1, tBoing2]) { const u = t - tb; if (u > 0 && u < 0.6) { pitch = -0.25 * Math.sin(u / 0.6 * PI); y = 0.5 * Math.sin(u / 0.6 * PI); } } }
  if (right && t > tExam - 0.2) z = Z0 - 45 * easeIn(clamp((t - tExam + 0.2) / 4.2));
  return { x, y, z, h, roll, pitch };
}
// castle squash against the car: right edge clamped at the car's left side
function castleScale(t, hx) {
  const k = castleK(t);
  let sx = k < 1 ? lerp(0.52, 1, k) : k, sy = Math.max(0.1, k < 1 ? lerp(0.1, 1, k) : k), sz = k < 1 ? lerp(0.6, 1, k) : k;
  const lim = (hx - 0.88 - LX) / (HXc + TR); let push = 0, xc = LX;
  const free = !isRight(t) && t > tFull;
  if (sx > lim) { push = sx - lim; if (free) xc = hx - 0.82 - (HXc + TR) * sx; else { sx = lim + Math.min(push, 0.05); xc = hx - 0.88 + 0.12 * Math.min(1, push * 2) - (HXc + TR) * sx; } }
  return { k, sx, sy, sz, push, xc };
}
function bulge(t) { // r, centre (wrong way only)
  if (isRight(t) || t < tGrows - 0.4 || t > tPop) return null;
  const r = mono([[tGrows - 0.4, 0.2], [tBoing1 - 0.3, 1.55], [tBoing1, 1.6], [tUntil, 1.6], [tTooBig, 0.4], [tPop, 0.2]])(t);
  let sq = 1; for (const tb of [tBoing1, tBoing2]) { const u = t - tb; if (u > 0 && u < 0.7) sq = 1 - 0.22 * Math.exp(-u * 6) * Math.cos(u * 24); }
  return { r, c: V3(4.3, r * sq, 12.8 + (1 - sq) * 0.8 - (1.6 - r) * 0.4), sq };
}

// ---------------- camera ----------------
const Ac = (p, l, fov = 42) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const HC = (off, look, fov = 42) => t => { const p = heroPose(t); return [V3(p.x + off[0], off[1], p.z + off[2]), V3(p.x + look[0], look[1], p.z + look[2]), fov]; };
const camKeys = [
  [0.0, Ac([6.6, 3.3, 34], [2.6, 3.0, 6], 44)],
  [tThen - 0.3, Ac([6.3, 3.4, 31.5], [2.6, 3.0, 6], 44)],
  ...cut(tThen - 0.25, Ac([3.4, 6.0, 0.5], [2.6, 2.9, 19.0], 44)),
  [tPush - 0.3, Ac([3.5, 6.0, 3.0], [2.7, 3.0, 19.0], 44)],
  ...cut(tPush - 0.25, Ac([9.6, 6.6, 11.5], [3.0, 2.2, 19.5], 46)),
  [S('hook2').end + 0.5, Ac([9.3, 6.4, 12.3], [3.0, 2.2, 19.5], 46)],
  // wrong
  ...cut(S('wrong1').start - 0.1, Ac([5.9, 2.0, 9.2], [4.2, 1.3, 18.5], 40)),
  [tBad - 0.2, Ac([5.7, 2.1, 9.8], [4.2, 1.3, 18.0], 40)],
  ...cut(tBad - 0.15, Ac([8.2, 11, 0.5], [3.4, 1.8, 16.5], 46)),
  [tUntil - 0.2, Ac([8.6, 11.5, -0.5], [3.4, 2.0, 16.5], 46)],
  ...cut(tUntil - 0.15, Ac([-1.2, 6.5, -9], [1.5, 7.5, 18], 56)),
  [tPop - 0.1, Ac([-1.5, 8.0, -16], [1.5, 9.0, 18], 58)],
  [tTopOf - 0.1, Ac([-1.0, 8.5, -12], [2.5, 4.5, 18], 54)],
  ...cut(tTopOf + 0.25, Ac([9.0, 4.2, 10.5], [4.6, 1.2, 19.8], 42)),
  [tBow - 0.35, Ac([8.6, 4.0, 11.2], [4.6, 1.3, 19.8], 42)],
  ...cut(tBow - 0.3, Ac([8.0, 3.0, 12.2], [4.6, 0.9, 19.6], 42)),
  [S('wrong3').end + 0.3, Ac([7.8, 2.9, 12.8], [4.6, 0.9, 19.6], 42)],
  [tRew0, Ac([9, 5, 9], [4.6, 1.5, 19.7], 44)],
  // right
  ...cut(tRew1, Ac([9.6, 6.6, 11.5], [3.0, 2.2, 19.5], 46)),
  ...cut(tStay - 0.15, Ac([6.4, 2.3, 11.0], [4.2, 1.2, 19.0], 40)),
  [tPartyM - 0.3, Ac([6.1, 2.4, 11.8], [4.0, 1.4, 19.0], 40)],
  ...cut(tPartyM - 0.25, Ac([3.4, 9.0, 0.0], [2.7, 3.0, 19.0], 46)),
  [tStarts - 0.3, Ac([3.4, 8.8, 1.0], [2.7, 3.0, 19.0], 46)],
  ...cut(tStarts - 0.25, Ac([8.2, 4.6, 6.0], [2.9, 2.6, 19.0], 46)),
  [tB1 - 0.3, Ac([8.0, 4.6, 6.8], [2.9, 2.6, 19.0], 46)],
  ...cut(tB1 - 0.25, Ac([3.0, 7.6, 4.0], [2.6, 3.6, 19.0], 46)),
  [S('right5').end + 0.2, Ac([3.1, 7.4, 5.0], [2.6, 3.4, 19.0], 46)],
  ...cut(tGreen - 0.15, Ac([6.6, 3.3, 34], [2.6, 3.0, 6], 44)),
  [tWinks - 0.4, Ac([6.4, 3.3, 33], [2.6, 3.0, 6], 44)],
  ...cut(tWinks - 0.35, Ac([1.6, 5.6, 6.0], [1.6, 3.4, 17.0], 40)),
  [tHeart - 0.3, Ac([1.7, 5.6, 6.6], [1.8, 3.3, 17.0], 40)],
  ...cut(tHeart - 0.25, Ac([8.2, 3.8, 10.5], [3.0, 3.4, 18.5], 44)),
  [tExam - 0.3, Ac([7.9, 3.6, 11.2], [3.2, 2.8, 18.5], 44)],
  ...cut(tExam - 0.25, Ac([5.8, 4.2, 33], [2.8, 2.4, 2], 46)),
  [TOTAL, Ac([5.0, 13, 42], [2.0, 1.0, -10], 50)],
];
function cam(t) {
  let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++;
  const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)];
  const Aa = a[1](t), B = b[1](t); const u = (b === a || b[2] === 'cut') ? 0 : ease(clamp((t - a[0]) / (b[0] - a[0])));
  return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) };
}

// ---------------- update ----------------
let screen = {};
function update(t) {
  const right = isRight(t);
  setLights(right && t > tGreen - 0.05 ? 'g' : 'r');
  // ---- lorry ----
  const lz = lorryZ(t) + lorryOff(t); lorry.position.set(LX, 0, lz);
  const fanOn = t > tOn - 0.2 && !(right && t > tFits + 0.6);
  FAN.rotation.z = fanOn ? t * 40 : 0; fanLamp.material.color.set(fanOn ? '#39ff4a' : '#333');
  // ---- hero ----
  const hp = heroPose(t);
  const cs = castleScale(t, hp.x);
  let hx = hp.x, roll = 0;
  const pushA = (t < tFull || right) ? clamp(cs.push * 1.4, 0, 1) : 0;
  hx += 0.3 * pushA; roll = -0.07 * pushA;
  // party bob
  let bob = 0; if (right && t > tPartyM && t < tGreen) { const b = (t - C0) / BEAT; bob = 0.06 * Math.abs(Math.sin(PI * b)); }
  hero.position.set(hx, hp.y + bob, hp.z); hero.rotation.set(hp.pitch, hp.h, roll, 'YXZ');
  ud.prev = null; ud.bodyG.rotation.set(0, 0, 0); ud.bodyG.position.y = 0;
  const spin = !right && t > tFull - 0.05 && t < tPinball + 0.4; ud.wheels.forEach(w => w.rotation.x = spin ? -t * 50 : (right && t > tExam ? -(Z0 - hp.z) / 0.34 : 0));
  ud.tl.emissiveIntensity = (t < tFull || right) && !(right && t > tExam) ? 1.2 : 0.35;
  const haz = right && t > tHaz - 0.05 && t < tExam; blink(hero, t, haz, haz); hlM.opacity = haz && Math.floor(t * 2.6) % 2 === 0 ? 0.7 : 0;
  // ---- castle ----
  const k = cs.k; CAST.visible = !( !right && t > tPop);
  let sx = cs.sx, sy = cs.sy, sz = cs.sz, cy = 0, rz = 0, wob = 0;
  if (!right && t > tUntil) { wob = 0.04 * Math.sin(t * 23) * ramp(t, tUntil, tPop); sy *= 1 + wob; sz *= 1 - wob * 0.5; }
  if (t > tInfl - 0.6 && t < tPush + 1) { const w = 0.03 * Math.sin(t * 9) * (1 - ramp(t, tPush, tPush + 1)); sy *= 1 + w; }
  if (right && t > tStarts - 0.1 && t < tGreen + 0.2) { // dance on the beat
    const b = (t - C0) / BEAT, a = ramp(t, tStarts - 0.1, tDance) * (1 - ramp(t, tFits + 0.3, tGreen));
    const ph = Math.abs(Math.sin(PI * b)); sy *= 1 + a * 0.08 * (ph - 0.5) * 2; sx *= 1 - a * 0.03 * (ph - 0.5); cy = a * 0.35 * ph; rz = a * 0.07 * Math.sin(PI * b / 2);
    for (const tb of [tB1, tB2]) { const u = t - tb + 0.05; if (u > 0 && u < 0.55) { cy += 1.1 * Math.sin(u / 0.55 * PI); } } }
  if (right && t > tFits + 0.3) { const u = ramp(t, tFits + 0.3, tFits + 0.9); }
  CS.scale.set(sx, sy, sz); CAST.position.set(cs.xc + (hx - hp.x), 1.35 + cy, lz + 0.2); CAST.rotation.z = rz;
  const strain = (t > tBig2 && t < tFull) || (!right && t > tFull) || (right && t < tStarts);
  gableM.map = right && t > tWinks - 0.05 && t < tWinks + 0.75 ? FACE.wink : strain ? FACE.strain : FACE.happy;
  // ---- bulge ----
  const bg = bulge(t); BULGE.visible = !!bg; if (bg) { BULGE.position.copy(bg.c); BULGE.scale.set(bg.r * (2 - bg.sq), bg.r * bg.sq, bg.r * bg.sq); }
  NECK.visible = !!bg; if (bg) { CAST.updateMatrixWorld(true); const a = CS.localToWorld(V3(HXc, 1.6, -HZc)), b = bg.c.clone(); const d = b.clone().sub(a); NECK.position.copy(a).add(b).multiplyScalar(0.5); NECK.quaternion.setFromUnitVectors(V3(0, 1, 0), d.clone().normalize()); NECK.scale.set(bg.r * 0.55, d.length(), bg.r * 0.55); }
  // ---- pop ----
  const tp = t - tPop; const popOn = !right && tp > 0;
  DEB.forEach(d => { d.s.visible = popOn && tp < 2.2; if (!d.s.visible) return; const c0 = V3(LX - 1, 9, Z0); d.s.position.copy(c0).addScaledVector(d.d, d.v * tp); d.s.position.y -= 9 * tp * tp; d.s.scale.setScalar(1.2 + d.k * 1.4); d.s.material.opacity = 1 - ramp(tp, 1.6, 2.2); d.s.material.rotation = d.k * 6 + tp * 5; });
  PUFF.forEach((p, i) => { const right_ = right && t > tStarts; let vis = false;
    if (popOn && tp < 1.4) { vis = true; const a = p.k * PI * 2; p.s.position.set(LX - 1 + Math.cos(a) * 6 * easeOut(tp / 1.4), 8 + Math.sin(a * 2) * 4 * easeOut(tp), Z0 + Math.sin(a) * 6 * easeOut(tp / 1.4)); p.s.scale.setScalar(6 + 8 * tp); p.s.material.opacity = 0.55 * (1 - tp / 1.4); }
    else if (right_) { // pfff puffs from the turret tops on the big bounces + small ones on the beat
      const list = [tB1 + 0.35, tP1, tB2 + 0.35, tP2, tEvery + 0.2, tAir]; const tt = list.map(x => t - x).filter(u => u > 0 && u < 1.0).sort((a, b) => a - b)[0];
      if (tt != null) { vis = true; const corner = [[-1, -1], [1, -1], [-1, 1], [1, 1]][i % 4]; const top = CS.localToWorld(V3(corner[0] * HXc, 5.9, corner[1] * HZc));
        p.s.position.copy(top).add(V3(corner[0] * tt * 1.5 * (0.6 + p.k), tt * 2.5, corner[1] * tt * 1.2)); p.s.scale.setScalar(0.6 + tt * 2.2 * (0.6 + p.k)); p.s.material.opacity = 0.75 * (1 - tt); } }
    p.s.visible = vis; });
  CAST.updateMatrixWorld(true);
  // ---- wrapping ----
  const wrapOn = !right && t > tPop + 0.05; WRAP.visible = wrapOn; RIB.visible = wrapOn && t > tWrapped + 0.4;
  if (wrapOn) { const u = clamp((t - tPop - 0.05) / (tTopOf + 0.1 - tPop - 0.05)); const w = ease(clamp((t - tTopOf) / (tWrapped + 0.5 - tTopOf)));
    const fall = 1 - easeIn(u); const sq = t > tTopOf ? 1 + 0.18 * Math.exp(-(t - tTopOf) * 4) * Math.sin((t - tTopOf) * 16) : 1;
    SKIN.scale.set(lerp(3.5, 1.22, w) * (2 - sq), lerp(2.2, 0.98, w) * sq, lerp(4.4, 2.6, w) * (2 - sq)); SKIN.position.set(0, 0.8 + fall * 9 + (1 - w) * 0.6, 0); WRAP.rotation.set(0, 0, 0); }
  BOW.visible = !right && t > tBow - 0.1; if (BOW.visible) { const u = back(clamp((t - tBow + 0.1) / 0.35)); BOW.scale.setScalar(Math.max(0.01, u)); BOW.position.set(0, 1.83, 0); }
  TAG.visible = tagStr.visible = !right && t > tTag - 0.1; if (TAG.visible) { const anc = hero.localToWorld(V3(0.25, 2.0, -0.2)); const sw = 0.25 * Math.sin((t - tTag) * 4) * Math.exp(-(t - tTag) * 1.2);
    const u = back(clamp((t - tTag + 0.1) / 0.35)); const end = hero.localToWorld(V3(1.05 + 0.1 * sw, 2.3, -1.4)); TAG.position.copy(end).add(V3(0.1, -0.38, 0)); TAG.scale.setScalar(Math.max(0.01, u));
    TAG.lookAt(camera.position); TAG.rotateZ(sw * 0.6); tagStr.geometry.setFromPoints([anc, end]); }
  // ---- heart balloon ----
  const balOn = right && t > tHeart - 0.3; BAL.visible = balStr.visible = balOn;
  const mir = hero.localToWorld(V3(-0.98, 1.08, -0.72));
  if (balOn) { const u = ease(clamp((t - tHeart + 0.3) / (tMirror + 0.2 - tHeart + 0.3))); const from = CS.localToWorld(V3(0, 6.2, -HZc)); const to = mir.clone().add(V3(-0.2 + 0.15 * Math.sin(t * 1.7), 1.7, 0.1));
    BAL.position.copy(from).lerp(to, u); BAL.position.y += 0.6 * Math.sin(u * PI); BAL.lookAt(camera.position); BAL.rotateZ(0.12 * Math.sin(t * 2.1));
    const bot = BAL.localToWorld(V3(0, -0.6, 0)); const strEnd = u > 0.98 ? mir : bot.clone().add(V3(0, -1.6, 0)); balStr.geometry.setFromPoints([bot, bot.clone().lerp(strEnd, 0.5).add(V3(0.1, -0.1, 0)), strEnd]); }
  // smoke from the wheels (wrong)
  const sm = !right ? win(t, tFull - 0.1, tPinball + 0.3, 0.2) : 0;
  SMOKE.forEach((s, k2) => { const ph = (t * 1.5 + k2 / SMOKE.length) % 1; const side = k2 % 2 ? 1 : -1; const base = hero.localToWorld(V3(side * 0.85, 0.2, 2.0 + ph * 1.5)); s.position.copy(base).add(V3(0, ph * 0.6, 0)); s.scale.setScalar(0.4 + ph * 1.3); s.material.opacity = 0.35 * sm * Math.sin(PI * ph); s.visible = sm > 0.01; });
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.updateProjectionMatrix();
  applyCam(c, t, 0); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.0, 0))), face: project(CS.localToWorld(V3(0, 3.1, -HZc - 0.4))), fan: project(lorry.localToWorld(V3(0.6, 1.7, 3.9))), mir, light: project(V3(3.1, 5.67, -8.4)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, r, a, b) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.2); if (f <= 0) return; const k = back((gT - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 10; ctx.strokeStyle = YEL; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, PI * 2); ctx.stroke(); ctx.restore(); }
function note(x, y, s, col, a) { ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = col; ctx.strokeStyle = '#000'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(0, 0, 22, 16, -0.4, 0, PI * 2); ctx.fill(); ctx.stroke(); ctx.fillRect(16, -78, 9, 78); ctx.beginPath(); ctx.moveTo(25, -78); ctx.quadraticCurveTo(55, -60, 48, -30); ctx.lineWidth = 9; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('RED LIGHT', RED, tRed - 0.1, tNext - 0.1, 58);
    P_('PARTY HIRE LORRY', '#d81b60', tLorry - 0.1, tThen - 0.3, 54);
    P_('BLOWER: ON', '#ef6c00', tBlower - 0.1, tBouncy - 0.15, 56, iconWarn);
    P_('BOUNCY CASTLE', '#1565c0', tBouncy - 0.1, tBig1 - 0.15, 56);
    floatText('BIGGER...', W / 2 - 120, 700, t, tBig1 - 0.05, tBig1 + 0.7, 92, YEL, -0.08);
    floatText('AND BIGGER!', W / 2 + 110, 820, t, tBig2 - 0.05, tBig2 + 0.8, 92, YEL, 0.08);
    P_('PUSHING ON YOUR CAR', RED, tNow - 0.1, tWhat - 0.15, 50, iconWarn);
    P_('FULL THROTTLE', RED, tFull - 0.1, tBad - 0.2, 58, iconX);
    P_('IT GROWS FASTER', RED, tGrows - 0.1, tBoing1 - 0.1, 54, iconWarn);
    floatText('BOING!', W / 2 - 100, 700, t, tBoing1 - 0.02, tBoing1 + 0.8, 130, YEL, -0.08);
    floatText('BOING!', W / 2 + 110, 760, t, tBoing2 - 0.02, tBoing2 + 0.8, 130, YEL, 0.08);
    P_('HUMAN PINBALL', RED, tLike - 0.1, S('wrong2').end + 0.3, 56);
    P_('TOO BIG', RED, tTooBig - 0.15, tPop - 0.05, 60, iconWarn);
    floatText('POP!!', W / 2, 640, t, tPop, tPop + 1.2, 190, '#ff3fa4', -0.06);
    P_('GIFT-WRAPPED', '#d81b60', tPresent - 0.15, tTag - 0.1, 56, iconX);
    P_('FOR MAX, AGE 6', '#d81b60', tMax - 0.15, S('wrong3').end + 0.5, 56, iconHeart);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tHand - 0.15, 58, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tHaz - 0.15, 56, iconCheck);
    P_('HAZARD LIGHTS ON', GREEN, tHaz - 0.1, S('right2').end + 0.3, 54, iconCheck);
    P_('WINDOWS DOWN', GREEN, tWin - 0.1, tRadio - 0.15, 56, iconCheck);
    P_('RADIO UP', GREEN, tRadio - 0.1, tPartyM - 0.1, 58, iconCheck);
    P_('PARTY MUSIC!', '#d81b60', tPartyM - 0.1, tStarts - 0.1, 60);
    if (t > tPartyM - 0.1 && t < tGreen) { for (let i = 0; i < 5; i++) { const ph = ((t - tPartyM) * 0.5 + i / 5) % 1; const a = Math.sin(PI * ph) * win(t, tPartyM - 0.1, tGreen, 0.3);
        note(W / 2 + 330 * Math.sin(i * 2.3 + 1) , 1500 - ph * 900, 0.9 + 0.3 * Math.sin(i), ['#ffd60a', '#ff3fa4', '#39ff4a', '#5fd0ff', '#fff'][i], a); } }
    P_('IT DANCES', '#d81b60', tDance - 0.15, tEvery - 0.15, 58, iconHeart);
    P_('A LITTLE AIR COMES OUT', '#1565c0', tEvery - 0.1, tB1 - 0.15, 48);
    floatText('BOING', W / 2 - 150, 700, t, tB1 - 0.02, tB1 + 0.6, 110, YEL, -0.08);
    floatText('PFFF...', W / 2 + 140, 800, t, tP1 - 0.02, tP1 + 0.8, 100, '#fff', 0.08);
    floatText('BOING', W / 2 - 150, 700, t, tB2 - 0.02, tB2 + 0.6, 110, YEL, -0.08);
    floatText('PFFF...', W / 2 + 140, 800, t, tP2 - 0.02, tP2 + 0.8, 100, '#fff', 0.08);
    P_('FITS AGAIN', GREEN, tFits - 0.15, tGreen - 0.15, 58, iconCheck);
    P_('GREEN LIGHT', GREEN, tGreen - 0.1, tWinks - 0.4, 58, iconCheck);
    floatText('WINK!', W / 2 + 160, 640, t, tWinks - 0.05, tWinks + 0.9, 100, YEL, 0.08);
    P_('A HEART BALLOON', '#e11d2e', tHeart - 0.15, S('right6').end + 0.4, 56, iconHeart);
  }
}
window.dbg = { hero, CAST, CS, heroPose, castleScale, bulge };
start(update, hud);
