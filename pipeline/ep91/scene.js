// Episode 86: fancy hotel, even the revolving door is big enough for cars. You drive in, it starts to turn, faster and
// faster, and it won't stop.
// wrong: full throttle, just drive out -> now you push the door yourself, round and round like a hamster wheel, faster ->
//        whoosh, it flings you out across the lobby onto the reception desk: ding, checked in, two weeks, all inclusive
// right: stay calm, engine off, let the door do the work (it slows down) -> just like a roundabout, wait for your exit ->
//        indicate, here comes the lobby, engine on and out -> doorman bows, rolls out the red carpet -> towel swan on the
//        roof and a chocolate on the bonnet
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, plane, box, makeCar, applyCam, hemi, sun, grassMat, asphaltMat, blink,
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
const tFancy = WT('hook1', 'Fancy'), tEven = WT('hook1', 'Even'), tRevolv = WT('hook1', 'revolving'), tBigE = WT('hook1', 'big');
const tSo = WT('hook2', 'So'), tIn = WT('hook2', 'in'), tStarts = WT('hook2', 'starts'), tTurn = WT('hook2', 'turn'), tF1 = WT('hook2', 'Faster'), tF2 = WT('hook2', 'faster', 1), tWont = WT('hook2', "won't"), tWhat = WT('hook2', 'What');
const tJust = WT('wrong1', 'just'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tPushing = WT('wrong2', 'pushing'), tRound = WT('wrong2', 'Round'), tHamster = WT('wrong2', 'hamster'), tFaster = WT('wrong2', 'Faster');
const tWhoosh = WT('wrong3', 'whoosh'), tFlings = WT('wrong3', 'flings'), tAcross = WT('wrong3', 'across'), tLobby = WT('wrong3', 'lobby'), tDesk = WT('wrong3', 'desk'),
  tDing = WT('wrong3', 'Ding'), tChecked = WT('wrong3', 'checked'), tTwo = WT('wrong3', 'two'), tAll = WT('wrong3', 'All'), tIncl = WT('wrong3', 'inclusive');
const tStay = WT('right2', 'Stay'), tEngOff = WT('right2', 'Engine'), tLet = WT('right2', 'Let'), tWork = WT('right2', 'work');
const tLike = WT('right3', 'like'), tRbt = WT('right3', 'roundabout'), tWait = WT('right3', 'Wait'), tExit = WT('right3', 'exit');
const tInd = WT('right4', 'Indicate'), tHere = WT('right4', 'Here'), tLobbyR = WT('right4', 'lobby'), tEngOn = WT('right4', 'Engine'), tOut = WT('right4', 'out');
const tPerfect = WT('right5', 'Perfect'), tDoorman = WT('right5', 'doorman'), tBows = WT('right5', 'bows'), tRolls = WT('right5', 'rolls'), tCarpet = WT('right5', 'carpet');
const tTowel = WT('right6', 'towel'), tSwan = WT('right6', 'swan'), tChoc = WT('right6', 'chocolate');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;

// ---------------- world ----------------
scene.background = new THREE.Color('#9fd0f5');
plane(-1500, 1500, -1500, 1500, grassMat);
const roadM = asphaltMat.clone(); roadM.polygonOffset = true; roadM.polygonOffsetFactor = -2; roadM.polygonOffsetUnits = -2;
plane(-400, 400, 19, 29, roadM, 0.04, 30);                                     // street in front of the hotel
{ const dash = new THREE.PlaneGeometry(3, 0.15); dash.rotateX(-PI / 2); const list = []; for (let x = -398; x < 398; x += 7) list.push(x);
  const im = new THREE.InstancedMesh(dash, L('#fff', { polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }), list.length); list.forEach((x, i) => { _m.makeTranslation(x, 0.055, 24); im.setMatrixAt(i, _m); }); scene.add(im); }
const paveT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9d2c4'; c.fillRect(0, 0, w, h); c.strokeStyle = '#bfb6a6'; c.lineWidth = 3; for (let i = 0; i <= 4; i++) { c.beginPath(); c.moveTo(i * 64, 0); c.lineTo(i * 64, h); c.stroke(); c.beginPath(); c.moveTo(0, i * 64); c.lineTo(w, i * 64); c.stroke(); } }, true);
const paveM = L('#ffffff', { map: paveT, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
plane(-60, 60, 0, 19, paveM, 0.06, 6);
plane(-60, 60, 29, 34, paveM, 0.06, 6);
// houses across the street
{ const hcols = ['#f1c27d', '#e8a87c', '#d5e1df', '#f6e3b4', '#c9d6a3', '#e9b7b0']; const R = rng(3); let x = -120;
  const winT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b7a93'; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) c.fillRect(22 + i * 80, 30 + j * 78, 50, 52); });
  while (x < 120) { const w = 9 + R() * 5, h = 9 + R() * 6; const m = new THREE.Mesh(new THREE.BoxGeometry(w - 0.5, h, 10), L(hcols[(R() * 6) | 0], { map: winT })); m.position.set(x + w / 2, h / 2, 40); m.castShadow = m.receiveShadow = true; scene.add(m); x += w; } }
// palm trees in pots along the driveway
const PALMS = [[-11.5, 12], [11.5, 12], [-20, -37], [20, -37]];
{ const potM = STD('#d4af37', { metalness: 0.6, roughness: 0.35 }), trM = L('#8d6e4a'), lfM = L('#3f9a3a', { side: THREE.DoubleSide });
  PALMS.forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.55, 1.0, 16), potM); pot.position.y = 0.5; g.add(pot);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 4.2, 8), trM); tr.position.y = 3.0; g.add(tr);
    for (let i = 0; i < 7; i++) { const lf = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 3.0), lfM); lf.geometry.translate(0, 1.5, 0); lf.position.y = 5.0; lf.rotation.set(1.05, i / 7 * PI * 2, 0, 'YXZ'); g.add(lf); }
    g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }); }

// ---------------- hotel ----------------
const R = 8.0, DH = 5.4, RC = 4.6;                    // drum radius, drum height, car radius in the drum
const facM = L('#f3e6cf'), goldM = STD('#d4af37', { metalness: 0.75, roughness: 0.3 });
const facWinT = canvasTex(512, 512, (c, w, h) => { c.fillStyle = '#f3e6cf'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { c.fillStyle = '#2d4258'; c.fillRect(30 + i * 124, 34 + j * 124, 66, 84); c.fillStyle = '#c9a227'; c.fillRect(24 + i * 124, 118 + j * 124, 78, 8); } }, true);
// facade with an opening for the drum (z = 0)
const ZF = -8.2;                                        // facade plane (behind the drum)
box(18.2, 12, 0.8, facM, -14.9, 6, ZF, true); box(18.2, 12, 0.8, facM, 14.9, 6, ZF, true); box(11.6, 5, 0.8, facM, 0, 9.5, ZF, true);
// tower (upper floors) – its underside is the lobby ceiling
{ const t = facWinT.clone(); t.needsUpdate = true; t.repeat.set(6, 4); const tw = new THREE.Mesh(new THREE.BoxGeometry(48, 30, 22), L('#ffffff', { map: t })); tw.position.set(0, 27, -29); tw.castShadow = tw.receiveShadow = true; scene.add(tw);
  const cr = new THREE.Mesh(new THREE.BoxGeometry(49, 1.2, 23), goldM); cr.position.set(0, 42.4, -29); scene.add(cr); }
// atrium glass roof frame (front part of the lobby) + side and back walls
box(48, 0.5, 0.5, goldM, 0, 12, ZF); box(0.5, 0.5, 10, goldM, -23.8, 12, -13); box(0.5, 0.5, 10, goldM, 23.8, 12, -13);
for (const x of [-12, 0, 12]) box(0.3, 0.3, 10, goldM, x, 12, -13);
box(0.8, 12, 32, facM, -24.4, 6, -24, true); box(0.8, 12, 32, facM, 24.4, 6, -24, true);
const wallT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#7b1e2b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d4af37'; c.lineWidth = 6; for (let x = 0; x < w; x += 64) { c.strokeRect(x + 8, 20, 48, h - 40); } }, true);
{ const t = wallT.clone(); t.needsUpdate = true; t.repeat.set(5, 1); const m = new THREE.Mesh(new THREE.BoxGeometry(48, 12, 0.8), L('#fff', { map: t })); m.position.set(0, 6, -40.2); m.receiveShadow = true; scene.add(m); }
// marble floor
const marbleT = canvasTex(512, 512, (c, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#efe9df' : '#3b3b44'; c.fillRect(i * 64, j * 64, 64, 64); } }, true);
{ const g = new THREE.PlaneGeometry(48, 32); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 6, uv.getY(i) * 4);
  const m = new THREE.Mesh(g, STD('#ffffff', { map: marbleT, roughness: 0.25, metalness: 0.1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.position.set(0, 0.07, -24); m.receiveShadow = true; scene.add(m); }
// sign over the drum
{ const st = canvasTex(1024, 220, (c, w, h) => { c.fillStyle = '#7b1e2b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d4af37'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#f5d76e'; c.font = '900 112px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('GRAND HOTEL', w / 2, h / 2 + 6, w - 80); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(13, 2.8), L('#fff', { map: st })); s.position.set(0, 9.6, ZF + 0.45); scene.add(s);
  for (let i = 0; i < 5; i++) { const st2 = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.8, 5), goldM); st2.position.set(-4 + i * 2, 11.5, ZF + 0.5); scene.add(st2); } }
// flags on the facade
[-14, 14].forEach(x => { box(0.08, 4, 0.08, goldM, x, 12.5, ZF + 0.8); const f = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1.4), L('#7b1e2b', { side: THREE.DoubleSide })); f.position.set(x + 1.1, 13.8, ZF + 0.8); scene.add(f); });
// reception desk, sign, receptionist, bell
const DESK = V3(0, 0, -31.5);
{ const dk = new THREE.Mesh(new THREE.BoxGeometry(10, 1.15, 2.4), STD('#5d3a24', { roughness: 0.5 })); dk.position.set(DESK.x, 0.575, DESK.z); dk.castShadow = dk.receiveShadow = true; scene.add(dk);
  const tp = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.1, 2.6), goldM); tp.position.set(DESK.x, 1.2, DESK.z); tp.receiveShadow = true; scene.add(tp);
  const st = canvasTex(1024, 200, (c, w, h) => { c.fillStyle = '#d4af37'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('RECEPTION', w / 2, h / 2 + 6, w - 40); });
  const s = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.6), new THREE.MeshBasicMaterial({ map: st, transparent: true })); s.position.set(0, 6.0, -39.7); scene.add(s);
  const keyT = canvasTex(512, 256, (c, w, h) => { c.fillStyle = '#4a2c1a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) { c.fillStyle = '#d4af37'; c.fillRect(20 + i * 62, 30 + j * 76, 34, 8); c.fillRect(34 + i * 62, 38 + j * 76, 6, 30); } });
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(5, 2.5), L('#fff', { map: keyT })); kb.position.set(0, 3.2, -39.75); scene.add(kb); }
const BELL = new THREE.Group(); BELL.position.set(3.6, 1.25, -31.1); scene.add(BELL);
{ const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 10, 0, PI * 2, 0, PI / 2), goldM); BELL.add(b); const p = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.12, 6), goldM); p.position.y = 0.26; BELL.add(p); const bs = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 16), STD('#222')); BELL.add(bs); }
// chandeliers
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
[[-9, -27], [9, -27]].forEach(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 9.6, z); scene.add(g);
  const rg = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.07, 6, 24), goldM); rg.rotation.x = PI / 2; g.add(rg);
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff3c8', toneMapped: false })); b.position.set(Math.cos(a) * 1.3, 0.1, Math.sin(a) * 1.3); g.add(b); }
  const ch = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.4, 4), goldM); ch.position.y = 1.2; g.add(ch);
  const pl = new THREE.PointLight('#ffe0a8', 130, 34, 1.2); pl.position.set(0, -1, 0); g.add(pl); });
{ const pl = new THREE.PointLight('#ffe8c0', 80, 26, 1.2); pl.position.set(0, 7, -20); scene.add(pl); }

// ---------------- revolving door ----------------
const DRUM = new THREE.Group(); scene.add(DRUM);
const glassM = new THREE.MeshStandardMaterial({ color: '#cfe9f7', transparent: true, opacity: 0.18, roughness: 0.05, metalness: 0.2, depthWrite: false, side: THREE.DoubleSide });
{ for (const [a0] of [[PI / 4], [PI * 5 / 4]]) { const g = new THREE.Mesh(new THREE.CylinderGeometry(R, R, DH, 48, 1, true, a0, PI / 2), glassM); g.position.y = DH / 2; g.userData.noAO = true; DRUM.add(g);
    for (let k = 0; k <= 6; k++) { const a = a0 + k / 6 * PI / 2; const mu = new THREE.Mesh(new THREE.BoxGeometry(0.14, DH, 0.14), goldM); mu.position.set(R * Math.sin(a), DH / 2, R * Math.cos(a)); DRUM.add(mu); } }
  const roof = new THREE.Mesh(new THREE.RingGeometry(R - 0.9, R + 0.3, 64), STD('#7b1e2b', { roughness: 0.5, side: THREE.DoubleSide })); roof.rotation.x = -PI / 2; roof.position.y = DH + 0.5; roof.castShadow = true; DRUM.add(roof);
  const rf2 = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.3, R + 0.3, 0.5, 64, 1, true), STD('#7b1e2b', { roughness: 0.5 })); rf2.position.y = DH + 0.25; DRUM.add(rf2);
  const gr = new THREE.Mesh(new THREE.CircleGeometry(R - 0.9, 48), glassM); gr.rotation.x = -PI / 2; gr.position.y = DH + 0.45; gr.userData.noAO = true; DRUM.add(gr);
  for (let k = 0; k < 8; k++) { const sp = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, R - 0.9), goldM); sp.position.set(0, DH + 0.47, 0); sp.rotation.y = k * PI / 4; sp.geometry.translate(0, 0, (R - 0.9) / 2); DRUM.add(sp); }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R + 0.3, 0.16, 8, 64), goldM); rim.rotation.x = PI / 2; rim.position.y = DH + 0.5; DRUM.add(rim);
  const rim2 = rim.clone(); rim2.position.y = DH; DRUM.add(rim2);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(R, 48), STD('#efe9df', { roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); fl.rotation.x = -PI / 2; fl.position.y = 0.08; fl.receiveShadow = true; DRUM.add(fl);
  const ring = new THREE.Mesh(new THREE.RingGeometry(R - 0.15, R + 0.15, 64), goldM); ring.rotation.x = -PI / 2; ring.position.y = 0.1; DRUM.add(ring);
  // crown on the roof
  const cr = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.8, 0.6, 10), goldM); cr.position.y = DH + 0.75; DRUM.add(cr); }
const DOOR = new THREE.Group(); scene.add(DOOR);
{ const col = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, DH, 24), goldM); col.position.y = DH / 2; col.castShadow = true; DOOR.add(col);
  const wg = new THREE.MeshStandardMaterial({ color: '#d7f0ff', transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide });
  for (let k = 0; k < 4; k++) { const g = new THREE.Group(); g.rotation.y = PI / 4 + k * PI / 2; DOOR.add(g);
    const gl = new THREE.Mesh(new THREE.PlaneGeometry(R - 0.8, DH - 0.4), wg); gl.rotation.y = PI / 2; gl.position.set(0, DH / 2, (R + 0.6) / 2); gl.userData.noAO = true; g.add(gl);
    for (const y of [0.15, DH - 0.15, 1.1]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, R - 0.75), goldM); f.position.set(0, y, (R + 0.55) / 2); f.castShadow = true; g.add(f); }
    const ed = new THREE.Mesh(new THREE.BoxGeometry(0.18, DH, 0.18), goldM); ed.position.set(0, DH / 2, R - 0.12); g.add(ed);
    const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, R - 0.8), STD('#ffffff', { roughness: 0.4 })); br.position.set(0, 0.4, (R + 0.55) / 2); g.add(br); } }
const DOORM = DOOR.children.slice(1).map(g => g);

// ---------------- people ----------------
function person(coat, hat, skin = '#f0c39d') {
  const g = new THREE.Group(); scene.add(g); const T = new THREE.Group(); g.add(T);     // T: torso pivot at the hips (bow)
  const legs = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.8, 4, 8), STD('#222')); legs.position.y = 0.65; g.add(legs);
  T.position.y = 1.15;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.38, 0.75, 4, 10), STD(coat)); body.position.y = 0.45; T.add(body);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), goldM); b.position.set(0, 0.25 + i * 0.22, -0.37); T.add(b); }
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), L(skin)); head.position.y = 1.28; T.add(head);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), L('#111')); e.position.set(s * 0.11, 1.33, -0.29); T.add(e); }
  const mo = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.02, 6, 12, PI), L('#7a1022')); mo.position.set(0, 1.2, -0.3); mo.rotation.z = PI; T.add(mo);
  if (hat === 'top') { const h1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 16), STD('#151515')); h1.position.y = 1.78; T.add(h1); const h2 = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 16), STD('#151515')); h2.position.y = 1.54; T.add(h2); const hb = new THREE.Mesh(new THREE.CylinderGeometry(0.265, 0.265, 0.1, 16), goldM); hb.position.y = 1.6; T.add(hb); }
  else { const hr = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 10, 0, PI * 2, 0, PI / 2), L('#4a2c1a')); hr.position.y = 1.32; T.add(hr); }
  const arms = [-1, 1].map(s => { const a = new THREE.Group(); a.position.set(s * 0.48, 0.85, 0); T.add(a); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.6, 3, 6), STD(coat)); m.position.y = -0.36; a.add(m); const hnd = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), L(skin)); hnd.position.y = -0.75; a.add(hnd); return a; });
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return { g, T, arms };
}
const DM = person('#b71c1c', 'top'); DM.g.position.set(3.4, 0, -14.8); DM.g.rotation.y = PI / 2 - 0.35;
const RCP = person('#1a237e', null); RCP.g.position.set(2.6, 0, -33.7); RCP.g.rotation.y = PI;

// red carpet (right way)
const carpetT = canvasTex(64, 256, (c, w, h) => { c.fillStyle = '#8e0010'; c.fillRect(0, 0, w, h); c.fillStyle = '#d4af37'; c.fillRect(0, 0, 5, h); c.fillRect(w - 5, 0, 5, h); }, true);
const CARPET = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1), STD('#ffffff', { roughness: 0.9, map: carpetT, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 })); CARPET.rotation.x = -PI / 2; CARPET.receiveShadow = true; scene.add(CARPET);
const CROLL = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 2.6, 16), L('#c62828')); CROLL.rotation.z = PI / 2; CROLL.castShadow = true; scene.add(CROLL);

// ---------------- hero ----------------
const hero = makeCar('#1e88e5');
const ud = hero.userData;
const blM = new THREE.SpriteMaterial({ map: glowT, color: '#ffb300', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
[[0.82, 0.78, -2.3], [0.78, 0.86, 2.3], [1.1, 1.04, -0.72]].forEach(p => { const s = new THREE.Sprite(blM); s.scale.setScalar(0.7); s.position.set(...p); ud.bodyG.add(s); });
// towel swan + chocolate (right), cocktail (wrong)
const SWAN = new THREE.Group(); hero.add(SWAN);
{ const tw = L('#ffffff'); const b = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 12), tw); b.scale.set(0.8, 0.55, 1.25); SWAN.add(b);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V3(0, 0.1, -0.35), V3(0, 0.5, -0.55), V3(0, 0.9, -0.35), V3(0, 1.0, -0.05), V3(0, 0.88, 0.12)]), 24, 0.09, 8, false), tw); SWAN.add(neck);
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), tw); hd.position.set(0, 0.95, 0.08); SWAN.add(hd);
  const bk = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.18, 8), L('#ff9800')); bk.rotation.x = PI / 2; bk.position.set(0, 0.92, 0.24); SWAN.add(bk);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), L('#111')); e.position.set(s * 0.1, 0.99, 0.12); SWAN.add(e); }
  const wing = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), tw); wing.scale.set(1.25, 0.5, 1.0); wing.position.set(0, 0.18, 0.15); SWAN.add(wing);
  SWAN.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
SWAN.rotation.y = PI;                                  // neck points to the front (-z) of the car
const CHOC = new THREE.Group(); hero.add(CHOC);
{ const c = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), STD('#4e2a14', { roughness: 0.4 })); CHOC.add(c); const f = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.03, 0.2), goldM); f.position.set(0, 0.03, 0.12); CHOC.add(f); }
const COCK = new THREE.Group(); hero.add(COCK);
{ const gl = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.5, 16, 1, true), new THREE.MeshStandardMaterial({ color: '#ffffff', transparent: true, opacity: 0.45, side: THREE.DoubleSide, depthWrite: false })); gl.rotation.x = PI; gl.position.y = 0.55; COCK.add(gl);
  const dr = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.42, 16), STD('#ff7043', { emissive: '#7a2000', emissiveIntensity: 0.3 })); dr.rotation.x = PI; dr.position.y = 0.6; COCK.add(dr);
  const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.3, 6), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.6 })); st.position.y = 0.15; COCK.add(st);
  const ft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 12), new THREE.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: 0.6 })); COCK.add(ft);
  const um = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.15, 10), L('#e91e63')); um.position.set(0.15, 1.05, 0); um.rotation.z = -0.4; COCK.add(um);
  const us = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.6, 4), L('#8d6e4a')); us.position.set(0.08, 0.8, 0); us.rotation.z = -0.4; COCK.add(us);
  const lm = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 6, 14), L('#cddc39')); lm.position.set(-0.28, 0.75, 0); COCK.add(lm); }
const SMOKE = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#d6d6d6', transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); return s; });
const STARS = Array.from({ length: 8 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffe082', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(s); return { s, k: hash(i + 3) }; });

// ---------------- door rotation (pure function of t) ----------------
const wHook = mono([[tStarts, 0], [tTurn, 0.6], [tF1, 1.4], [tF2, 2.5], [tWont, 3.6], [tWont + 1, 3.6]]);
const tFling = tWhoosh + 0.05;
const wWrongRaw = mono([[tFull, 3.6], [tPushing, 5.0], [tRound, 6.8], [tFaster, 8.6], [tFling, 9.0], [tFling + 2, 4.0], [tFling + 6, 1.5]]);
const wRightRaw = mono([[tRew1, 3.6], [tStay, 3.4], [tWork, 0.75], [tOut + 3, 0.55]]);
const tLeave = tOut - 0.05;
const DT = 1 / 240;
const integ = (f, a, b) => { let s = 0; for (let t = a; t < b; t += DT) s += f(t) * DT; return s; };
const thetaHook = t => t <= tStarts ? 0 : integ(wHook, tStarts, t);
// pick scale factors so the car is at the right spot when it leaves
const PUSH_OFF = 0.25;
const th0W = thetaHook(tFull), IW = integ(wWrongRaw, tFull, tFling);
const sW = (() => { const tgt = PI - 0.5 - PUSH_OFF; let best = 1, bd = 9; for (let n = -3; n < 30; n++) { const s = (tgt + 2 * PI * n - th0W) / IW; if (s > 0.8 && Math.abs(s - 1) < bd) { bd = Math.abs(s - 1); best = s; } } return best; })();
const thR0 = thetaHook(REW_TARGET), IR = integ(wRightRaw, tRew1, tLeave);
const sR = (() => { let best = 1, bd = 9; for (let n = -3; n < 30; n++) { const s = (PI + 2 * PI * n - thR0) / IR; if (s > 0.7 && Math.abs(s - 1) < bd) { bd = Math.abs(s - 1); best = s; } } return best; })();
// precomputed tables
const TAB = (() => { const n = Math.ceil(TOTAL / DT) + 10; const hk = new Float32Array(n), wr = new Float32Array(n), rt = new Float32Array(n); let a = 0, b = 0, c = 0;
  for (let i = 0; i < n; i++) { const t = i * DT; hk[i] = a; a += (t >= tStarts ? wHook(t) : 0) * DT;
    wr[i] = b; b += (t >= tFull ? wWrongRaw(t) * (t < tFling ? sW : 1) : 0) * DT;
    rt[i] = c; c += (t >= tRew1 ? wRightRaw(t) * (t < tLeave ? sR : 1) : 0) * DT; }
  return { hk, wr, rt }; })();
const look = (arr, t) => { const k = clamp(t / DT, 0, arr.length - 2), i = Math.floor(k); return lerp(arr[i], arr[i + 1], k - i); };
function theta(t) {
  if (isRight(t)) return thR0 + look(TAB.rt, t) - look(TAB.rt, tRew1);
  if (t < tFull) return look(TAB.hk, t);
  return look(TAB.hk, tFull) + look(TAB.wr, t);
}
window.SCALES = { sW, sR };

// ---------------- hero motion ----------------
const IN_PATH = new THREE.CatmullRomCurve3([V3(-1.6, 0, 30), V3(-1.6, 0, 20), V3(-1.5, 0, 11), V3(-1.1, 0, 6.6), V3(-0.2, 0, 4.7), V3(0.6, 0, RC)], false, 'centripetal');
const inU = mono([[0, 0], [tSo - 0.4, 0.62], [tIn - 0.2, 0.97], [tIn + 0.1, 1]]);
const drumPose = (th, off = 0) => { const p = th + off; return { pos: V3(RC * Math.sin(p), 0, RC * Math.cos(p)), h: p - PI / 2 }; };
const OUT_PATH = new THREE.CubicBezierCurve3(V3(0, 0, -RC), V3(-2.4, 0, -RC), V3(-2.6, 0, -8.5), V3(-2.6, 0, -17.2));
const outU = mono([[tLeave, 0], [tLeave + 0.5, 0.3], [tPerfect + 0.6, 0.97], [tPerfect + 1.0, 1]]);
const FLY_END = V3(-0.6, 1.25, DESK.z + 0.1);
function heroPose(t) {
  const right = isRight(t);
  if (t < tIn + 0.1) { const u = inU(t); const p = IN_PATH.getPointAt(u), d = IN_PATH.getTangentAt(Math.min(u, 0.999)); return { pos: p, h: Math.atan2(-d.x, -d.z), q: null }; }
  if (!right && t > tFling) { const u = clamp((t - tFling) / (tDesk - tFling)); const p0 = drumPose(theta(tFling), PUSH_OFF).pos;
    if (u < 1) { const c = new THREE.QuadraticBezierCurve3(p0, V3(-2, 7, -14), FLY_END); const p = c.getPoint(easeOut(u) * 0.35 + u * 0.65); const h0 = drumPose(theta(tFling), PUSH_OFF).h;
      return { pos: p, h: lerp(h0, PI / 2 + 4 * PI, ease(u)), roll: 0.5 * Math.sin(u * PI * 3) * (1 - u), pitch: 0.3 * Math.sin(u * PI * 2) }; }
    const b = t - tDesk; const y = FLY_END.y + 0.5 * Math.abs(Math.sin(b * 9)) * Math.exp(-b * 5); return { pos: V3(FLY_END.x, y, FLY_END.z), h: PI / 2, roll: 0, pitch: 0 }; }
  if (right && t > tLeave) { const u = outU(t); const p = OUT_PATH.getPoint(u), d = OUT_PATH.getTangent(Math.min(u, 0.999)); return { pos: p, h: Math.atan2(-d.x, -d.z) }; }
  const off = (!right && t > tFull) ? PUSH_OFF * ramp(t, tFull, tPushing) : 0; const dp = drumPose(theta(t), off); return { pos: dp.pos, h: dp.h };
}

// ---------------- camera ----------------
const Ac = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const rotY = (v, a) => V3(v.x * Math.cos(a) + v.z * Math.sin(a), v.y, -v.x * Math.sin(a) + v.z * Math.cos(a));
const DC = (p, l, fov = 44) => t => { const a = theta(t); return [rotY(V3(...p), a), rotY(V3(...l), a), fov]; };   // co-rotating with the door
const HC = (off, lk, fov = 44) => t => { const p = heroPose(t).pos; return [p.clone().add(V3(...off)), p.clone().add(V3(...lk)), fov]; };
const TOP = Ac([0, 31, 6.5], [0, 0, -0.5], 50);
const camKeys = [
  [0.0, Ac([5.5, 2.6, 36], [-0.5, 4.5, -4], 50)],
  [tSo - 0.3, Ac([5.5, 3.2, 30], [0, 4.5, -4], 50)],
  ...cut(tSo - 0.25, Ac([-9.0, 4.2, 21], [0.3, 1.4, 4.0], 46)),
  [tStarts - 0.3, Ac([-8.6, 4.4, 20], [0.3, 1.4, 3.5], 46)],
  ...cut(tStarts - 0.25, TOP),
  [tWont - 0.3, Ac([0, 32, 6.6], [0, 0, -0.5], 50)],
  ...cut(tWont - 0.25, Ac([-3.5, 5.2, 17.5], [0, 1.4, 0], 50)),
  [S('hook2').end + 0.5, Ac([-3.3, 5.2, 16.8], [0, 1.4, 0], 50)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([0, 16, 1.5], [0, 0.4, 0], 46)),
  [tBad - 0.2, HC([0, 16, 1.5], [0, 0.4, 0], 46)],
  ...cut(tBad - 0.15, TOP),
  [tRound - 0.3, Ac([0, 32, 6.6], [0, 0, -0.5], 50)],
  ...cut(tRound - 0.25, HC([0, 16, 1.5], [0, 0.4, 0], 48)),
  [tWhoosh - 0.35, HC([0, 16, 1.5], [0, 0.4, 0], 48)],
  ...cut(tWhoosh - 0.3, t => [V3(5.0, 4.6, -21), heroPose(t).pos.clone().add(V3(0, 0.8, -1.0)), 54]),
  [tDesk - 0.4, t => [V3(9.5, 5.0, -21), heroPose(t).pos.clone().add(V3(0, 0.6, -0.5)), 52]],
  ...cut(tDesk - 0.35, Ac([9.5, 3.8, -23.5], [1.2, 1.9, -32.0], 46)),
  [tAll - 0.3, Ac([9.2, 3.7, -24.0], [1.2, 1.9, -32.0], 46)],
  ...cut(tAll - 0.25, Ac([5.0, 3.0, -24.8], [-0.3, 2.3, -31.4], 44)),
  [S('wrong3').end + 0.3, Ac([4.8, 3.0, -25.1], [-0.3, 2.3, -31.4], 44)],
  [tRew0, Ac([8, 6, -21], [-0.6, 2.0, -31.4], 48)],
  // right
  ...cut(tRew1, Ac([-3.3, 5.2, 16.8], [0, 1.4, 0], 50)),
  ...cut(tStay - 0.15, HC([0, 16, 1.5], [0, 0.4, 0], 46)),
  [tLike - 0.3, HC([0, 16, 1.5], [0, 0.4, 0], 46)],
  ...cut(tLike - 0.25, TOP),
  [tHere - 0.1, Ac([0, 30, 5.6], [0, 0, -1.2], 50)],
  ...cut(tHere - 0.05, Ac([-3.0, 3.4, -25.5], [0, 1.4, -4.5], 48)),
  [tPerfect, Ac([-3.2, 3.5, -26.5], [-1.6, 1.4, -11], 48)],
  ...cut(tDoorman - 0.2, Ac([-1.5, 2.6, -21.5], [2.0, 1.5, -15.2], 44)),
  [tRolls - 0.3, Ac([-1.7, 2.7, -22.0], [1.8, 1.5, -15.2], 44)],
  ...cut(tRolls - 0.25, Ac([-0.6, 3.4, -11.0], [-2.6, 0.9, -26], 50)),
  [S('right5').end + 0.3, Ac([-0.8, 3.6, -11.5], [-2.6, 0.9, -26], 50)],
  ...cut(tTowel - 0.4, Ac([2.2, 3.4, -22.2], [-2.6, 1.6, -17.4], 42)),
  [tExam - 0.3, Ac([1.9, 3.3, -22.6], [-2.6, 1.6, -17.4], 42)],
  ...cut(tExam - 0.25, Ac([-12, 7, -36], [-2.6, 1.6, -17], 50)),
  [TOTAL, Ac([-14, 9.5, -37], [-2.0, 2.0, -16], 52)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.log('CAMKEY ORDER', i, camKeys[i][0]);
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
  const th = theta(t); DOOR.rotation.y = th;
  // ---- hero ----
  const hp = heroPose(t);
  hero.position.copy(hp.pos); hero.rotation.set(hp.pitch || 0, hp.h, hp.roll || 0, 'YXZ');
  ud.prev = null; ud.bodyG.rotation.set(0, 0, 0); ud.bodyG.position.y = 0;
  const spin = !right && t > tFull - 0.05 && t < tFling; const drive = (t < tIn + 0.1) || (right && t > tLeave && t < tPerfect + 1);
  ud.wheels.forEach(w => w.rotation.x = spin ? -t * 50 : drive ? -t * 12 : 0);
  const engOn = !(right && t > tEngOff - 0.05 && t < tEngOn - 0.05);
  ud.hl.emissiveIntensity = engOn ? 1.0 : 0.05; ud.tl.emissiveIntensity = engOn ? 0.9 : 0.2;
  const ind = right && t > tInd - 0.05 && t < tPerfect + 0.4; blink(hero, t, false, ind); blM.opacity = ind && Math.floor(t * 2.6) % 2 === 0 ? 0.8 : 0;
  // ---- swan / chocolate / cocktail ----
  const su = right ? clamp((t - tSwan + 0.35) / 0.5) : 0; SWAN.visible = su > 0; SWAN.position.set(0, 1.6 + 2.5 * (1 - easeOut(su)), 0.15); SWAN.scale.setScalar(Math.max(0.01, back(su)));
  const cu = right ? clamp((t - tChoc + 0.1) / 0.4) : 0; CHOC.visible = cu > 0; CHOC.position.set(0, 1.05 + 1.5 * (1 - easeOut(cu)), -1.55); CHOC.rotation.y = 0.3 + (1 - cu) * 3;
  const ku = !right ? clamp((t - tAll + 0.1) / 0.45) : 0; COCK.visible = ku > 0; COCK.position.set(0.2, 1.62, 0.2); COCK.scale.setScalar(Math.max(0.01, back(ku)));
  // ---- people ----
  const bow = right ? win(t, tBows - 0.15, tRolls - 0.05, 0.3) : 0; DM.T.rotation.x = -0.75 * bow; DM.arms[1].rotation.x = -0.6 * bow; DM.arms[0].rotation.z = -0.25;
  const wave = right && t > tCarpet - 0.2 && t < tExam + 1 ? 1 : 0; DM.arms[0].rotation.x = wave ? -1.2 - 0.3 * Math.sin(t * 5) : 0;
  const ding = !right ? win(t, tDing - 0.25, tDing + 0.3, 0.12) : 0; RCP.arms[0].rotation.x = -1.4 * ding; RCP.arms[0].rotation.z = 0.35 * ding;
  BELL.scale.setScalar(1 + (!right && t > tDing && t < tDing + 0.5 ? 0.15 * Math.sin((t - tDing) * 40) * (1 - (t - tDing) / 0.5) : 0));
  RCP.T.rotation.x = !right && t > tDesk && t < tDesk + 0.8 ? 0.3 * Math.sin((t - tDesk) / 0.8 * PI) : 0;
  // ---- red carpet ----
  const cp = right ? easeOut(clamp((t - tRolls + 0.1) / (tCarpet + 0.5 - tRolls + 0.1))) : 0; const CL = 10.4 * cp; CARPET.visible = CROLL.visible = cp > 0.01;
  if (CARPET.visible) { CARPET.scale.set(1, CL, 1); CARPET.position.set(-2.6, 0.09, -19.6 - CL / 2); CROLL.position.set(-2.6, 0.3, -19.6 - CL - 0.15); CROLL.scale.set(1, 1, 1); const r = 0.3 * (1 - cp) + 0.12; CROLL.scale.set(r / 0.3, 1, r / 0.3); CROLL.position.y = r; }
  // ---- smoke + stars ----
  const sm = spin ? 1 : 0;
  SMOKE.forEach((s, k) => { const ph = (t * 1.5 + k / SMOKE.length) % 1; const side = k % 2 ? 1 : -1; const base = hero.localToWorld(V3(side * 0.85, 0.2, 2.0 + ph * 1.5)); s.position.copy(base).add(V3(0, ph * 0.6, 0)); s.scale.setScalar(0.4 + ph * 1.3); s.material.opacity = 0.35 * sm * Math.sin(PI * ph); s.visible = sm > 0; });
  const st = right ? win(t, tSwan - 0.2, tExam, 0.3) : 0;
  STARS.forEach((p, k) => { p.s.visible = st > 0.01; if (!p.s.visible) return; const ph = (t * 0.7 + p.k) % 1; const a = p.k * PI * 2 + t * 0.6; p.s.position.copy(hero.position).add(V3(Math.cos(a) * 2.2, 0.6 + ph * 2.2, Math.sin(a) * 2.8)); p.s.scale.setScalar(0.35 + 0.25 * Math.sin(ph * PI)); p.s.material.opacity = st * Math.sin(PI * ph); });
  // ---- camera ----
  const c = cam(t); camera.fov = c.fov; camera.near = 0.15; camera.updateProjectionMatrix();
  applyCam(c, t, 0); camera.updateMatrixWorld(true);
  screen = { hero: project(hero.localToWorld(V3(0, 1.0, 0))), bell: project(BELL.position.clone()), exit: project(V3(0, 2.5, -R)) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function ringAt(p, r, a, b) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.2); if (f <= 0) return; const k = back((gT - a) / 0.35);
  ctx.save(); ctx.globalAlpha = f; ctx.lineWidth = 10; ctx.strokeStyle = YEL; ctx.shadowColor = 'rgba(0,0,0,0.5)'; ctx.shadowBlur = 10; ctx.beginPath(); ctx.arc(p.x, p.y, r * k, 0, PI * 2); ctx.stroke(); ctx.restore(); }
function rbtSign(x, y, s, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = '#1565c0'; ctx.beginPath(); ctx.arc(0, 0, 90, 0, PI * 2); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 8; ctx.stroke();
  ctx.fillStyle = '#fff'; for (let i = 0; i < 3; i++) { ctx.save(); ctx.rotate(i * 2 * PI / 3); ctx.beginPath(); ctx.arc(0, 0, 50, -0.2, 1.4); ctx.lineWidth = 16; ctx.strokeStyle = '#fff'; ctx.stroke();
    ctx.translate(50 * Math.cos(1.4), 50 * Math.sin(1.4)); ctx.rotate(1.4 + PI / 2); ctx.beginPath(); ctx.moveTo(-20, -6); ctx.lineTo(20, -6); ctx.lineTo(0, 22); ctx.closePath(); ctx.fill(); ctx.restore(); }
  ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right) {
    P_('GRAND HOTEL', '#7b1e2b', tFancy - 0.1, tEven - 0.1, 58);
    P_('REVOLVING DOOR FOR CARS', '#7b1e2b', tRevolv - 0.15, tSo - 0.2, 46);
    P_('IT STARTS TO TURN', '#ef6c00', tStarts - 0.1, tF1 - 0.1, 52, iconWarn);
    floatText('FASTER...', W / 2 - 120, 700, t, tF1 - 0.05, tF1 + 0.7, 92, YEL, -0.08);
    floatText('AND FASTER!', W / 2 + 110, 820, t, tF2 - 0.05, tF2 + 0.8, 92, YEL, 0.08);
    P_("IT WON'T STOP", RED, tWont - 0.1, tWhat - 0.1, 56, iconWarn);
    P_('FULL THROTTLE', RED, tFull - 0.1, tBad - 0.2, 58, iconX);
    P_('YOU PUSH THE DOOR', RED, tPushing - 0.15, tRound - 0.2, 54, iconWarn);
    floatText('ROUND...', W / 2 - 130, 720, t, tRound - 0.05, tRound + 0.9, 96, YEL, -0.08);
    floatText('AND ROUND!', W / 2 + 120, 840, t, WT('wrong2', 'round', 1) - 0.05, WT('wrong2', 'round', 1) + 0.9, 96, YEL, 0.08);
    P_('HUMAN HAMSTER WHEEL', RED, tHamster - 0.25, tWhoosh - 0.3, 48);
    floatText('WHOOSH!', W / 2, 660, t, tWhoosh - 0.05, tWhoosh + 1.0, 140, '#fff', -0.06);
    P_('ACROSS THE LOBBY', RED, tAcross - 0.1, tDesk - 0.1, 54);
    floatText('DING!', W / 2 + 120, 640, t, tDing - 0.03, tDing + 0.9, 130, YEL, 0.08);
    P_('CHECKED IN', '#7b1e2b', tChecked - 0.15, tTwo - 0.15, 58, iconCheck);
    P_('2 WEEKS', '#7b1e2b', tTwo - 0.1, tAll - 0.15, 60);
    P_('ALL INCLUSIVE', '#e91e63', tAll - 0.1, S('wrong3').end + 0.5, 58, iconX);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tEngOff - 0.15, 58, iconCheck);
    P_('ENGINE OFF', GREEN, tEngOff - 0.1, tLet - 0.15, 58, iconCheck);
    P_('LET THE DOOR DO THE WORK', GREEN, tLet - 0.1, S('right2').end + 0.3, 44, iconCheck);
    rbtSign(W / 2, 640, 1.1 * back(clamp((t - tRbt + 0.2) / 0.4)), win(t, tRbt - 0.2, tInd - 0.2, 0.25));
    P_('JUST LIKE A ROUNDABOUT', '#1565c0', tLike - 0.1, tWait - 0.15, 48);
    P_('WAIT FOR YOUR EXIT', GREEN, tWait - 0.1, S('right3').end + 0.3, 52, iconCheck);
    P_('INDICATE', '#ef6c00', tInd - 0.1, tHere - 0.1, 60, iconArrow);
    P_('EXIT: LOBBY', GREEN, tHere - 0.1, tOut - 0.1, 56, iconArrow);
    floatText('...AND OUT!', W / 2, 700, t, tOut - 0.05, tOut + 0.9, 110, YEL, -0.06);
    P_('PERFECT TIMING', GREEN, tPerfect - 0.1, tBows - 0.2, 56, iconCheck);
    P_('RED CARPET', '#c62828', tRolls - 0.15, S('right5').end + 0.3, 58);
    P_('TOWEL SWAN', GREEN, tSwan - 0.15, tChoc - 0.15, 58, iconHeart);
    P_('+ A CHOCOLATE', '#5d3a24', tChoc - 0.1, S('right6').end + 0.4, 56, iconHeart);
  }
}
window.dbg = { hero, DOOR, heroPose, theta };
start(update, hud);
