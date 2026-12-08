// Episode 97: Ski holiday, one parking space left – right under the chair lift. Then a chair comes round, clonk, it scoops
// up your car and up you go.
// wrong: get me off, full throttle -> the wheels spin in mid-air, the chair tips (safety bar still up), you slide off,
//        backwards onto the black run -> through every slalom gate -> straight into the ski school: now you're in the
//        beginners' group, bib and all, for two weeks
// right: stay calm, handbrake, safety bar down, enjoy the view -> the skiers in front turn round: a car on a chair lift?
//        selfie! -> at the top the bar goes up and you glide off like a pro -> best parking space in the resort, right next
//        to the summit hut -> the hut owner puts skis on your roof: a proper ski car
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, asphaltMat, markMat, plane, instanced, topExtrude, makeCar, placeCar, applyCam, blink, hemi, sun,
  project, ring, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconX, iconHeart, iconArrow, floatText, start, rr, aoPass,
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
const tSki = WT('hook1', 'Ski'), tOne = WT('hook1', 'One'), tRightH = WT('hook1', 'Right'), tUnder = WT('hook1', 'under');
const tThen = WT('hook2', 'Then'), tComes = WT('hook2', 'comes'), tClonk = WT('hook2', 'Clonk'), tIt = WT('hook2', 'It'), tScoops = WT('hook2', 'scoops'),
  tAndH = WT('hook2', 'And'), tGo = WT('hook2', 'go'), tWhat = WT('hook2', 'What');
const tGet = WT('wrong1', 'get'), tFull = WT('wrong1', 'Full');
const tBad = WT('wrong2', 'Bad'), tWheels = WT('wrong2', 'wheels'), tSpin = WT('wrong2', 'spin'), tThe2 = WT('wrong2', 'The', 1), tTips = WT('wrong2', 'tips'),
  tAndW = WT('wrong2', 'And'), tSlide = WT('wrong2', 'slide'), tBackw = WT('wrong2', 'backwards'), tBlack = WT('wrong2', 'black');
const tThrough = WT('wrong3', 'Through'), tSlalom = WT('wrong3', 'slalom'), tStraight = WT('wrong3', 'Straight'), tSchool = WT('wrong3', 'school'),
  tNow = WT('wrong3', 'Now'), tBeg = WT('wrong3', 'beginners'), tFor = WT('wrong3', 'For'), tWeeks = WT('wrong3', 'weeks');
const tStay = WT('right2', 'Stay'), tHand = WT('right2', 'Handbrake'), tSafety = WT('right2', 'Safety'), tDown = WT('right2', 'down'), tEnjoy = WT('right2', 'enjoy'), tView = WT('right2', 'view');
const t3 = S('right3').start, tSkiers = WT('right3', 'skiers'), tTurn = WT('right3', 'turn'), tTheyve = WT('right3', "They've"), tNever = WT('right3', 'never'), tSelfie = WT('right3', 'Selfie');
const t4 = S('right4').start, tTop = WT('right4', 'top'), tSafety4 = WT('right4', 'safety'), tUp4 = WT('right4', 'up'), tGlide = WT('right4', 'glide'), tLike = WT('right4', 'like'), tPro = WT('right4', 'pro');
const t5 = S('right5').start, tBest = WT('right5', 'best'), tRight5 = WT('right5', 'Right'), tHut5 = WT('right5', 'hut');
const t6 = S('right6').start, tOwner = WT('right6', 'owner'), tImpressed = WT('right6', 'impressed'), tPuts = WT('right6', 'puts'), tSkis = WT('right6', 'skis'), tRoof = WT('right6', 'roof'), tNow6 = WT('right6', 'Now'), tProper = WT('right6', 'proper');
const tExam = WT('right7', 'Exam');
const isRight = t => t >= tRew0 + 0.5;
const REW = REW_TARGET;

// ---------------- world ----------------
scene.background = new THREE.Color('#8cc0ec');
scene.fog = new THREE.Fog(new THREE.Color('#dbe8f4'), 260, 1600);
hemi.groundColor = new THREE.Color('#c9d7e8');
const TAN = 129.45 / 300, SA = Math.sin(Math.atan(TAN)), CA = Math.cos(Math.atan(TAN));
const TOPY = 129.45, HANG = 3.3;
const seatZ = z => z >= 0 ? 0.55 : z >= -300 ? 0.55 + (-z) * TAN : 130.0;
function G(z) {
  if (z >= 0) return z > 60 ? 0.25 * (z - 60) : 0;
  if (z <= -300) return TOPY;
  const d = -z; return Math.max(0, d * TAN - 14 * Math.pow(Math.sin(PI * d / 300), 0.7));
}
const RIDGE = x => TOPY - 0.9 * Math.max(0, -34 - x) - 0.9 * Math.max(0, x - 26);
function HG(x, z) { const g = Math.max(0, Math.min(G(z), RIDGE(x))); const k = clamp(-z / 30) * clamp((z + 290) / 20);
  return g + 0.5 * k * Math.sin(x * 0.11 + 1) * Math.sin(z * 0.09) * clamp((Math.abs(x) - 12) / 10); }
// terrain heightfield (snow, rock on steep faces)
{ const X0 = -280, X1 = 320, Z0 = -600, Z1 = 220, NX = 300, NZ = 410;
  const g = new THREE.PlaneGeometry(X1 - X0, Z1 - Z0, NX, NZ); g.rotateX(-PI / 2); g.translate((X0 + X1) / 2, 0, (Z0 + Z1) / 2);
  const p = g.attributes.position, col = []; const snowC = new THREE.Color('#f3f7fc'), rockC = new THREE.Color('#7d8189'), rock2 = new THREE.Color('#9a9da3');
  for (let i = 0; i < p.count; i++) p.setY(i, HG(p.getX(i), p.getZ(i)));
  g.computeVertexNormals(); const nr = g.attributes.normal;
  for (let i = 0; i < p.count; i++) { const ny = nr.getY(i), x = p.getX(i), z = p.getZ(i); const steep = clamp((0.8 - ny) / 0.16); const patch = hash((Math.floor(x / 3) * 7919 + Math.floor(z / 3) * 104729) | 0);
    const c = (patch < 0.55 ? rockC : rock2).clone().lerp(snowC, 1 - steep * (patch < 0.8 ? 1 : 0.4)); col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; scene.add(m);
  plane(-3000, 3000, -3000, 3000, L('#eef3f9'), -1.0, 30); }
// distant mountains
{ const R = rng(77); for (let i = 0; i < 26; i++) { const a = R() * PI * 2, d = 700 + R() * 500, x = Math.cos(a) * d, z = Math.sin(a) * d - 200, hgt = 300 + R() * 360, rad = 190 + R() * 170;
    const g = new THREE.ConeGeometry(rad, hgt, 9, 6); const p = g.attributes.position, col = [];
    for (let k = 0; k < p.count; k++) { const yy = p.getY(k) / hgt + 0.5; p.setX(k, p.getX(k) * (1 + 0.12 * Math.sin(k * 1.7))); p.setZ(k, p.getZ(k) * (1 + 0.12 * Math.cos(k * 2.3)));
      const c = new THREE.Color('#8794a8').lerp(new THREE.Color('#f4f8fd'), yy > 0.5 - 0.1 * Math.sin(k) ? 1 : 0.15); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, fog: false })); m.position.set(x, hgt / 2 - 60, z); scene.add(m); } }

// ---------------- wrong-branch slide path (filled in after the chair functions) ----------------
const SLIDE_PTS = [[-2, -37], [-10, -29.5], [-5, -22], [-13, -15], [-20, -8], [-26, -1.5], [-28.5, 3.5], [-28.5, 5.5]];

// ---------------- the chair lift ----------------
const R_BW = 3, ZB = 4, ZT = -304.7, LU = 334.7;
const LOOP = 2 * LU + 2 * PI * R_BW, NCH = 38, SP = LOOP / NCH, V = 3.5;
function upLine(s) { // seat point on the up line at distance s
  if (s < 4) return { z: ZB - s, y: 0.55 };
  if (s <= 330.7) { const d = s - 4; return { z: -d * CA, y: 0.55 + d * SA }; }
  return { z: -300 - (s - 330.7), y: 130.0 };
}
function linePos(q) { q = ((q % LOOP) + LOOP) % LOOP;
  if (q <= LU) { const u = upLine(q); return { x: 3, y: u.y, z: u.z, h: 0 }; }
  if (q <= LU + PI * R_BW) { const a = (q - LU) / R_BW; return { x: 3 * Math.cos(a), y: 130.0, z: ZT - 3 * Math.sin(a), h: a }; }
  if (q <= 2 * LU + PI * R_BW) { const u = upLine(LU - (q - LU - PI * R_BW)); return { x: -3, y: u.y, z: u.z, h: PI }; }
  const a = (q - 2 * LU - PI * R_BW) / R_BW; return { x: -3 * Math.cos(a), y: 0.55, z: ZB + 3 * Math.sin(a), h: PI + a };
}
// rope travel. car chair = chair 0, q0 = RS + C0. Right branch: time-warped continuation + a jump to the top at the cut
const Q_ATT = 4.35 + 0.0; // car chair seat right over the parked car when "Clonk"
const C0 = Q_ATT - V * tClonk;
const T_TOPCUT = t4 - 0.12, T_GL = tGlide - 0.05;
const qR0 = t => C0 + V * (REW + (t - tRew1));
const JUMP = (331.4 - V * (T_GL - T_TOPCUT)) - qR0(T_TOPCUT);
function q0(t) { if (!isRight(t)) return C0 + V * Math.min(t, 1e9); return qR0(t) + (t >= T_TOPCUT ? JUMP : 0); }

const seatM = STD('#1f5fbf', { roughness: 0.6 }), frameM = STD('#9aa3ad', { metalness: 0.6, roughness: 0.35 }), darkM = STD('#2b2f35', { metalness: 0.4 });
const barM = STD('#e8a317', { metalness: 0.3, roughness: 0.4 });
const cyl = (r, a, b, mat, parent) => { const d = b.clone().sub(a); const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), 8), mat); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); m.castShadow = true; parent.add(m); return m; };
function makeChair() {
  const g = new THREE.Group(); scene.add(g);
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(0.35, 0.3, 0.6), darkM, 0, 0.05, 0.15);
  add(new THREE.BoxGeometry(3.4, 0.2, 3.9), seatM, 0, -HANG - 0.1, -1.85);
  add(new THREE.BoxGeometry(3.4, 2.3, 0.16), seatM, 0, -HANG + 1.15, 0.2);
  add(new THREE.BoxGeometry(3.6, 0.12, 0.12), frameM, 0, -HANG + 2.32, 0.2);
  cyl(0.08, V3(0, 0, 0.15), V3(0, -HANG + 2.32, 0.2), frameM, g);
  for (const s of [-1, 1]) { cyl(0.05, V3(s * 1.75, -HANG + 2.32, 0.2), V3(s * 1.75, -HANG - 0.1, 0.2), frameM, g); cyl(0.05, V3(s * 1.75, -HANG - 0.18, 0.2), V3(s * 1.75, -HANG - 0.18, -3.8), frameM, g); }
  const bar = new THREE.Group(); bar.position.set(0, -HANG + 2.32, 0.2); g.add(bar);
  for (const s of [-1, 1]) { cyl(0.055, V3(s * 1.5, 0, 0), V3(s * 1.5, -0.8, -4.75), barM, bar); cyl(0.05, V3(s * 0.7, -0.8, -4.75), V3(s * 0.7, -2.4, -4.75), barM, bar); }
  cyl(0.055, V3(-1.55, -0.8, -4.75), V3(1.55, -0.8, -4.75), barM, bar);
  cyl(0.06, V3(-0.95, -2.4, -4.75), V3(0.95, -2.4, -4.75), barM, bar);
  g.userData = { bar }; return g;
}
const CHAIRS = []; for (let i = 0; i < NCH; i++) CHAIRS.push(makeChair());
const CH0 = CHAIRS[0], CH1 = CHAIRS[1];
// rope + stations + pylons
const ropeM = STD('#3a3d42', { metalness: 0.5 });
for (const x of [-3, 3]) { const pts = [V3(x, 0.55 + HANG, ZB), V3(x, 0.55 + HANG, 0), V3(x, 130 + HANG, -300), V3(x, 130 + HANG, ZT)];
  for (let i = 0; i < 3; i++) cyl(0.045, pts[i], pts[i + 1], ropeM, scene); }
function station(zc, y0, signTxt, flip) {
  const g = new THREE.Group(); g.position.set(0, y0, zc); scene.add(g);
  const hm = STD('#f0f0f0', { roughness: 0.5 }), rm = STD('#c62828', { roughness: 0.5 });
  const hs = new THREE.Mesh(new THREE.BoxGeometry(9.4, 2.4, 8.6), [hm, hm, rm, hm, hm, hm]); hs.position.y = HANG + 0.55 + 0.45 + 1.2; hs.castShadow = hs.receiveShadow = true; g.add(hs);
  const rf = new THREE.Mesh(new THREE.BoxGeometry(10, 0.3, 9.2), rm); rf.position.y = HANG + 0.55 + 0.45 + 2.55; rf.castShadow = true; g.add(rf);
  const wh = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.05, 0.35, 28), darkM); wh.position.y = HANG + 0.55 + 0.25; g.add(wh);
  const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.7, HANG + 1.2, 12), STD('#7d8590')); col.position.y = (HANG + 1.2) / 2 - 0.1; col.castShadow = true; g.add(col);
  const sT = canvasTex(1024, 192, (c, w, h) => { c.fillStyle = '#c62828'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 104px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(signTxt, w / 2, h / 2 + 4, w - 50); });
  for (const s of [-1, 1]) { const sg = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 1.6), STD('#fff', { map: sT, emissive: '#ffffff', emissiveMap: sT, emissiveIntensity: 0.12 })); sg.position.set(0, HANG + 0.55 + 0.45 + 1.2, s * 4.32); sg.rotation.y = s > 0 ? 0 : PI; g.add(sg); }
  return g;
}
station(ZB, 0, 'SUNNY PEAK EXPRESS');
station(ZT, 130 - 0.55, 'SUMMIT  2450 m');
const PYL = [];
for (const z of [-84, -150, -210, -262]) { const gy = seatZ(z) + HANG, y0 = HG(0, z); const g = new THREE.Group(); scene.add(g); PYL.push(z);
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.75, gy + 1.0 - y0 + 2, 10), STD('#7d8590')); c.position.set(0, (gy + 1.0 + y0 - 2) / 2, z); c.castShadow = true; g.add(c);
  const arm = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.45, 0.45), STD('#7d8590')); arm.position.set(0, gy + 1.0, z); arm.castShadow = true; g.add(arm);
  for (const x of [-3, 3]) { const sv = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.35, 2.6), darkM); sv.position.set(x, gy + 0.55, z); g.add(sv); const hn = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.12), STD('#7d8590')); hn.position.set(x, gy + 0.8, z); g.add(hn); } }

// ---------------- characters ----------------
const skinM = STD('#f0c39d', { roughness: 0.7 }), eyeM = STD('#151515');
function head(hd, { helmet = null, beard = false, goggles = false, beanie = null }) {
  hd.add(new THREE.Mesh(new THREE.SphereGeometry(0.28, 16, 12), skinM));
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), eyeM); e.position.set(s * 0.1, 0.06, 0.25); hd.add(e); }
  const nz = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), STD('#e8957a')); nz.position.set(0, -0.01, 0.28); hd.add(nz);
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.02, 6, 12, PI), STD('#5d1a1a')); mouth.rotation.z = PI; mouth.position.set(0, -0.1, 0.255); hd.add(mouth);
  if (beard) { const bd = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), STD('#8d5a3b')); bd.scale.set(1, 0.85, 0.7); bd.position.set(0, -0.17, 0.12); hd.add(bd); const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.18, 4, 8), STD('#6d4c41')); st.rotation.z = PI / 2; st.position.set(0, -0.06, 0.27); hd.add(st); }
  if (helmet) { const hm = new THREE.Mesh(new THREE.SphereGeometry(0.31, 16, 10, 0, PI * 2, 0, PI / 2), STD(helmet, { roughness: 0.3 })); hm.position.y = 0.02; hm.rotation.x = -0.15; hd.add(hm); }
  if (beanie) { const bn = new THREE.Mesh(new THREE.SphereGeometry(0.3, 16, 10, 0, PI * 2, 0, PI / 2), STD(beanie)); bn.position.y = 0.04; hd.add(bn); const pm = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), STD('#ffffff')); pm.position.y = 0.36; hd.add(pm); }
  if (goggles) { const gg = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.035, 6, 20, PI * 0.9), STD('#222')); gg.rotation.x = -0.1; gg.rotation.z = PI * 0.05; gg.position.set(0, 0.16, 0.0); gg.rotation.y = 0; gg.scale.set(1, 0.35, 1);
    const lens = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.04), STD('#ff9800', { metalness: 0.6, roughness: 0.15 })); lens.position.set(0, 0.2, 0.25); lens.rotation.x = -0.25; hd.add(lens); }
  return mouth;
}
// standing person (faces +z), legs, optional skis
function person({ body = '#1e5aa8', legs = '#263238', scale = 1, skis = null, plough = false, ...hopts }) {
  const g = new THREE.Group(); const arms = [];
  const bm = body.isMaterial ? body : STD(body);
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.33, 0.6, 4, 10), bm); b.position.y = 1.15; g.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.85; g.add(hd); const mouth = head(hd, hopts);
  for (const s of [-1, 1]) { const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.7, 8), STD(legs)); lg.position.set(s * 0.16, 0.42, 0); g.add(lg);
    const bt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.36), STD('#37474f')); bt.position.set(s * 0.16, 0.08, 0.06); g.add(bt);
    if (skis) { const sk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 1.7), STD(skis)); sk.position.set(s * 0.2, 0.02, 0.15); if (plough) { sk.rotation.y = -s * 0.32; sk.position.x = s * 0.3; } g.add(sk); } }
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.4, 1.5, 0); g.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.08, 0.62, 8), bm); a.position.y = -0.31; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 6), STD('#37474f')); h.position.y = -0.64; p.add(h); arms.push(p); }
  g.scale.setScalar(scale); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { arms, hd, mouth }; return g;
}
// seated skier: origin at the hip on the seat, faces +z (rotate PI on an up-line chair)
function skier({ body = '#ff7043', helmet = '#1565c0', skis = '#e53935' }) {
  const g = new THREE.Group(); const up = new THREE.Group(); g.add(up); const arms = [];
  const bm = STD(body);
  const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.45, 4, 10), bm); b.position.y = 0.45; up.add(b);
  const hd = new THREE.Group(); hd.position.y = 1.08; up.add(hd); head(hd, { helmet, goggles: true });
  for (const s of [-1, 1]) { const p = new THREE.Group(); p.position.set(s * 0.37, 0.78, 0); up.add(p); const a = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.075, 0.55, 8), bm); a.position.y = -0.27; p.add(a); const h = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 6), STD('#37474f')); h.position.y = -0.57; p.add(h); arms.push(p); }
  for (const s of [-1, 1]) { cyl(0.12, V3(s * 0.16, 0.12, 0), V3(s * 0.16, 0.12, 0.55), STD('#263238'), g); cyl(0.11, V3(s * 0.16, 0.12, 0.55), V3(s * 0.16, -0.38, 0.6), STD('#263238'), g);
    const bt = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, 0.36), STD('#37474f')); bt.position.set(s * 0.16, -0.45, 0.66); g.add(bt);
    const sk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.04, 1.8), STD(skis)); sk.position.set(s * 0.18, -0.56, 0.75); g.add(sk); }
  g.scale.setScalar(1.2); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); g.userData = { up, arms, hd }; return g;
}
// skiers on some up-line chairs (never on the car chair or the one behind it)
const SK_COLS = [['#ff7043', '#1565c0'], ['#26a69a', '#fdd835'], ['#ab47bc', '#ffffff'], ['#42a5f5', '#e53935'], ['#ffca28', '#37474f'], ['#ef5350', '#212121']];
const RIDERS = [];
CHAIRS.forEach((c, i) => { if (i === 0 || i === NCH - 1) return; const n = i === 1 ? 2 : (hash(i * 7) < 0.55 ? 1 + (hash(i * 3) < 0.5 ? 1 : 0) : 0);
  for (let k = 0; k < n; k++) { const cc = SK_COLS[(i * 2 + k) % SK_COLS.length]; const s = skier({ body: cc[0], helmet: cc[1] }); const x = n === 1 ? (hash(i) - 0.5) * 1.6 : (k ? 0.75 : -0.75);
    s.position.set(x, -HANG + 0.02, -0.45); s.rotation.y = PI; c.add(s); RIDERS.push({ s, chair: i, k }); } });
const SELF = RIDERS.filter(r => r.chair === 1);
const PHONE = new THREE.Group(); { const ph = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.03), STD('#111')); PHONE.add(ph); const sc = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.31), new THREE.MeshBasicMaterial({ color: '#7fd3ff' })); sc.position.z = -0.02; sc.rotation.y = PI; PHONE.add(sc); }
SELF[1].s.userData.arms[1].add(PHONE); PHONE.position.set(0, -0.7, 0.05);

// ---------------- valley: car park ----------------
{ const pT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#d9dee6'; c.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 3000; i++) { const v = 200 + R() * 40 | 0; c.fillStyle = `rgb(${v},${v + 4},${v + 10})`; c.fillRect(R() * w, R() * h, 2, 2); } }, true);
  plane(-8, 42, -8, 30, L('#ffffff', { map: pT, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0.03, 10);
  // bay lines
  const bl = []; for (const zr of [-4.2, 10.2]) for (let x = 8.6; x <= 38; x += 2.9) bl.push([x, 0.05, zr]);
  { const g = new THREE.PlaneGeometry(0.12, 4.8); g.rotateX(-PI / 2); instanced(g, L('#ffd54f', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), bl, false); }
  // the free bay right under the lift (yellow box)
  const fb = [[1.6, 0.06, -2.4, 0, 1, 1, 1], [4.4, 0.06, -2.4, 0, 1, 1, 1]]; { const g = new THREE.PlaneGeometry(0.14, 5.0); g.rotateX(-PI / 2); instanced(g, L('#ffd54f', { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), fb, false); }
  const pT2 = canvasTex(128, 128, (c, w, h) => { c.fillStyle = 'rgba(0,0,0,0)'; c.clearRect(0, 0, w, h); c.fillStyle = '#ffd54f'; c.font = '900 110px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, h / 2 + 6); });
  const pm = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.6), L('#ffffff', { map: pT2, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); pm.rotation.x = -PI / 2; pm.position.set(3, 0.06, -3.4); scene.add(pm);
  const cols = ['#546e7a', '#f5f5f5', '#1e88e5', '#43a047', '#fdd835', '#8d6e63', '#212121', '#90a4ae', '#ff7043', '#3949ab'];
  const snowM = STD('#f7fafd', { roughness: 0.95 }); let k = 0;
  for (const [zr, h] of [[-4.2, 0], [10.2, PI]]) for (let x = 10.05; x <= 37; x += 2.9) { const c = makeCar(cols[k++ % cols.length]); c.position.set(x, 0, zr); c.rotation.y = h + (hash(k) - 0.5) * 0.06; c.scale.setScalar(0.96);
    const sn = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.16, 1.5), snowM); sn.position.set(0, 1.68, 0.06); sn.scale.set(1, 1, 1); c.add(sn); }
}
// pines
const slideXZ = []; for (const [x, z] of [[3, -46], ...SLIDE_PTS]) slideXZ.push([x, z]);
const nearSlide = (x, z) => { for (let i = 0; i < slideXZ.length - 1; i++) { const [ax, az] = slideXZ[i], [bx, bz] = slideXZ[i + 1]; const dx = bx - ax, dz = bz - az; const u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)); if (Math.hypot(x - ax - u * dx, z - az - u * dz) < 13) return true; } return false; };
{ const R = rng(4848), pts = [];
  while (pts.length < 1400) { const x = -230 + R() * 520, z = -520 + R() * 700; if (Math.abs(x) < 20 && z > -330 && z < 14) continue; if (x > -45 && x < 48 && z > -16 && z < 45) continue; if (nearSlide(x, z)) continue;
    if (z < -286 && x > -40 && x < 34) continue; if (x > -40 && x < -18 && z > -6 && z < 32) continue; if (R() < 0.35 && Math.abs(x) < 60) continue; pts.push([x, z, 0.8 + R() * 1.1, R()]); }
  const cone = new THREE.ConeGeometry(1.9, 3.6, 7), cap = new THREE.ConeGeometry(1.0, 1.5, 7);
  const tm = new THREE.InstancedMesh(cone, new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), pts.length * 3);
  const sm = new THREE.InstancedMesh(cap, new THREE.MeshLambertMaterial({ color: '#f4f8fd', flatShading: true }), pts.length);
  pts.forEach(([x, z, s, r], i) => { const y = HG(x, z) - 0.3;
    for (let k = 0; k < 3; k++) { _e.set(0, r * 6 + k, 0); _q.setFromEuler(_e); const sc = s * (1 - k * 0.24); _m.compose(_v.set(x, y + (1.7 + k * 1.7) * s, z), _q, _s.set(sc, sc, sc)); tm.setMatrixAt(i * 3 + k, _m); tm.setColorAt(i * 3 + k, _c.set(['#2e6b2a', '#357a30', '#28602a'][(r * 3) | 0])); }
    _m.compose(_v.set(x, y + 5.6 * s, z), _q.identity(), _s.set(s * 0.8, s * 0.8, s * 0.8)); sm.setMatrixAt(i, _m); });
  tm.castShadow = true; sm.castShadow = true; tm.receiveShadow = true; scene.add(tm); scene.add(sm); }

// ---------------- black run: sign, slalom gates, ski school ----------------
{ const sT = canvasTex(256, 320, (c, w, h) => { c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.beginPath(); c.arc(w / 2, 120, 95, 0, PI * 2); c.fill();
    c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', w / 2, 128); c.fillStyle = '#111'; c.font = '900 50px Inter'; c.fillText('BLACK RUN', w / 2, 270, w - 20); });
  const x = 9.5, z = -40; const y = HG(x, z); const s = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.0), STD('#fff', { map: sT })); s.position.set(x, y + 3.0, z); s.rotation.y = 0.7; scene.add(s);
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 3, 6), STD('#888')); p.position.set(x, y + 1.5, z - 0.05); scene.add(p); }
let SLIDE = null, SLEN = 0;
const GATES = [];
const flagT = col => canvasTex(128, 128, (c, w, h) => { c.fillStyle = col; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); });
// ski school (line along x = -28.5: instructor at z = 22 faces -z, kids face +z)
const SCHOOL_X = -28.5;
const KIDS = [];
{ const KC = ['#ec407a', '#29b6f6', '#ffca28', '#66bb6a', '#ab47bc', '#ff7043'];
  const bibT = n => canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffeb3b'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 90px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), w / 2, h / 2 + 4); });
  for (let i = 0; i < 6; i++) { const k = person({ body: KC[i], scale: 0.62, skis: KC[(i + 2) % 6], plough: true, helmet: KC[(i + 3) % 6], goggles: true }); const z = 18.5 - i * 2.0; k.position.set(SCHOOL_X, HG(SCHOOL_X, z), z); scene.add(k);
    const bib = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.42), STD('#fff', { map: bibT(i + 1) })); bib.position.set(0, 1.15, 0.345); k.add(bib); KIDS.push(k); }
  const INS = person({ body: '#d32f2f', legs: '#212121', scale: 1.0, skis: '#212121', beanie: '#d32f2f' }); INS.position.set(SCHOOL_X, 0, 22.0); INS.rotation.y = PI; scene.add(INS); KIDS.INS = INS;
  const wh = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), STD('#ffd600')); wh.position.set(0, -0.1, 0.32); INS.userData.hd.add(wh);
  const bT = canvasTex(1024, 200, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 120px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SKI SCHOOL', w / 2, h / 2 + 6, w - 60); });
  const bn = new THREE.Mesh(new THREE.PlaneGeometry(6.4, 1.25), STD('#fff', { map: bT, side: THREE.DoubleSide })); bn.position.set(SCHOOL_X, 3.0, 25.5); bn.rotation.y = PI; scene.add(bn);
  for (const dx of [-3.3, 3.3]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 3.8, 6), STD('#888')); p.position.set(SCHOOL_X + dx, 1.9, 25.5); scene.add(p); } }
// car bib (wrong branch)
const CARBIB = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), STD('#fff', { map: canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#ffeb3b'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 90px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('7', w / 2, h / 2 + 4); }) }));

// ---------------- summit: hut + owner + skis ----------------
const HUT = V3(16.5, TOPY, -317.5), PARK = V3(15.2, TOPY, -309.6);
{ const g = new THREE.Group(); g.position.copy(HUT); scene.add(g);
  const woodT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#8d5a3b'; c.fillRect(0, 0, w, h); c.strokeStyle = '#6d4229'; c.lineWidth = 4; for (let y = 0; y < h; y += 22) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } }, true); woodT.repeat.set(2, 1);
  const wm = L('#ffffff', { map: woodT });
  const b = new THREE.Mesh(new THREE.BoxGeometry(9, 4.2, 6.5), wm); b.position.y = 2.1; b.castShadow = b.receiveShadow = true; g.add(b);
  const shp = new THREE.Shape(); shp.moveTo(-5.4, 0); shp.lineTo(0, 2.8); shp.lineTo(5.4, 0); shp.lineTo(-5.4, 0);
  const rg = new THREE.ExtrudeGeometry(shp, { depth: 7.6, bevelEnabled: false }); rg.translate(0, 0, -3.8); const rf = new THREE.Mesh(rg, L('#f7fafd')); rf.position.y = 4.2; rf.castShadow = true; g.add(rf);
  const rf2 = new THREE.Mesh(new THREE.BoxGeometry(10.9, 0.25, 7.7), L('#5d4037')); rf2.position.y = 4.15; g.add(rf2);
  const winT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#5d4037'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe9a8'; c.fillRect(14, 14, 44, 44); c.fillRect(70, 14, 44, 44); c.fillRect(14, 70, 44, 44); c.fillRect(70, 70, 44, 44); });
  for (const x of [-3, 3]) { const wn = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.4), STD('#fff', { map: winT, emissive: '#ffcf70', emissiveMap: winT, emissiveIntensity: 0.25 })); wn.position.set(x, 2.4, 3.27); g.add(wn);
    const fb = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.3, 0.3), STD('#5d4037')); fb.position.set(x, 1.55, 3.4); g.add(fb); for (let k = 0; k < 5; k++) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), STD(['#e53935', '#ffffff'][k % 2])); f.position.set(x - 0.6 + k * 0.3, 1.76, 3.42); g.add(f); } }
  const dr = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 2.4), STD('#4e342e')); dr.position.set(0, 1.2, 3.27); g.add(dr);
  const sT = canvasTex(1024, 200, (c, w, h) => { c.fillStyle = '#3e2723'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffe082'; c.font = '900 112px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('SUMMIT HUT', w / 2, h / 2 + 6, w - 60); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 1.0), STD('#fff', { map: sT })); sg.position.set(0, 3.55, 3.28); g.add(sg);
  const ch = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.0, 0.8), STD('#9e9e9e')); ch.position.set(2.8, 6.0, -1); ch.castShadow = true; g.add(ch);
  // skis leaning on the wall
  for (let k = 0; k < 4; k++) { const sk = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.75, 0.05), STD(['#e53935', '#1e88e5', '#fdd835', '#43a047'][k])); sk.position.set(-4.0 + k * 0.25, 0.9, 3.35); sk.rotation.x = -0.15; g.add(sk); }
  // P sign with a view
  const pT = canvasTex(256, 256, (c, w, h) => { c.fillStyle = '#1565c0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#fff'; c.lineWidth = 12; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = '#fff'; c.font = '900 170px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('P', w / 2, 110); c.font = '900 40px Inter'; c.fillText('VIEW', w / 2, 210); });
  const ps = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 1.3), STD('#fff', { map: pT })); ps.position.set(12 - HUT.x, 2.6, -312.5 - HUT.z); ps.rotation.y = PI / 2 - 0.3; g.add(ps);
  const pp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), STD('#888')); pp.position.set(12 - HUT.x - 0.05, 1.3, -312.5 - HUT.z); g.add(pp);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; }); }
const OWNER = person({ body: '#c62828', legs: '#5d4037', beard: true, beanie: '#2e7d32', scale: 1.05 }); scene.add(OWNER);
{ const ap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.7, 0.05), STD('#f5f5f5')); ap.position.set(0, 1.0, 0.33); OWNER.add(ap); }
const SKIS = new THREE.Group(); scene.add(SKIS);
{ for (const x of [-0.16, 0.16]) { const sk = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 2.3), STD('#fdd835', { roughness: 0.3 })); sk.position.x = x; SKIS.add(sk);
    const tip = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.05, 0.3), STD('#fdd835')); tip.position.set(x, 0.07, -1.25); tip.rotation.x = 0.5; SKIS.add(tip);
    const bd = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.08, 0.3), STD('#212121')); bd.position.set(x, 0.05, 0.1); SKIS.add(bd); }
  SKIS.traverse(o => o.isMesh && (o.castShadow = true)); }
const RACK = new THREE.Group(); for (const z of [-0.4, 0.55]) { const r = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.07, 0.08), STD('#222')); r.position.set(0, 1.68, z); RACK.add(r); }

// ---------------- hero ----------------
const hero = makeCar('#e53935');
hero.add(RACK); RACK.visible = false; hero.add(CARBIB); CARBIB.position.set(0, 0.99, 2.12); CARBIB.rotation.x = -0.5; CARBIB.scale.setScalar(0.85); CARBIB.visible = false;
const glowT = canvasTex(128, 128, (c, w, h) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h); });
const POOL = Array.from({ length: 90 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })); s.visible = false; scene.add(s); return s; });
let poolI = 0; function puff(p, size, op, col = '#ffffff') { if (poolI >= POOL.length || op <= 0.01) return; const s = POOL[poolI++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.opacity = Math.min(1, op); s.material.color.set(col); }
const hazM = new THREE.SpriteMaterial({ map: glowT, color: '#ffa000', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
for (const [x, z] of [[-0.82, -2.2], [0.82, -2.2], [-0.78, 2.25], [0.78, 2.25]]) { const s = new THREE.Sprite(hazM); s.scale.setScalar(0.7); s.position.set(x, 0.8, z); hero.add(s); }
const flashM = new THREE.SpriteMaterial({ map: glowT, color: '#ffffff', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
const FLASH = new THREE.Sprite(flashM); FLASH.scale.setScalar(1.4); PHONE.add(FLASH); FLASH.position.set(0, 0.1, -0.1);

// ---------------- hero motion ----------------
const PARKED = V3(3, 0, -2.5);
// arrival path: along the lane (z=3.5) heading -x, quarter turn into the bay under the lift
function arrive(s) { if (s < 27.5) return { x: 34 - s, z: 3.5, h: PI / 2 };
  if (s < 33.0) { const a = (s - 27.5) / 3.5; return { x: 6.5 - 3.5 * Math.sin(a), z: 3.5 * Math.cos(a), h: PI / 2 - a }; }
  return { x: 3, z: -(s - 33.0), h: 0 }; }
const arrS = mono([[0, 0], [2.4, 26.5], [3.5, 33.0], [4.2, 35.5]]);
const tA = tClonk - 0.75; // seat front touches the rear bumper
function chairPose(i, t) { const q = q0(t) + i * SP; return linePos(q); }
// chair swing (wrong: throttle shakes it; tip)
const swingW = t => { if (isRight(t) || t < tFull - 0.1) return 0; const a = ramp(t, tFull - 0.1, tFull + 0.6) * (1 - ramp(t, tThe2, tThe2 + 0.3)); return 0.09 * Math.sin((t - tFull) * 5.5) * a; };
const tipW = t => isRight(t) ? 0 : -0.6 * ease(clamp((t - tTips + 0.15) / 0.55));
const T_REL = tSlide + 0.32; // car leaves the seat front
const slideDZ = t => { if (isRight(t)) return 0; const u = clamp((t - (tSlide - 0.25)) / (T_REL - (tSlide - 0.25))); return -2.15 - 3.4 * u * u; };
const T_LAND = tBackw + 0.15;
function setChair(c, i, t) { const P = chairPose(i, t); c.position.set(P.x, P.y + HANG, P.z);
  const sw = i === 0 ? swingW(t) + tipW(t) : 0.025 * Math.sin(t * 1.3 + i);
  c.rotation.set(sw, P.h, 0, 'YXZ'); c.updateMatrixWorld(true); return P; }
// release + landing (wrong)
const _tmpC = new THREE.Object3D();
function chairWorld(t, local) { const P = chairPose(0, t); _tmpC.position.set(P.x, P.y + HANG, P.z); _tmpC.rotation.set(swingW(t) + tipW(t), P.h, 0, 'YXZ'); _tmpC.updateMatrixWorld(true); return _tmpC.localToWorld(local.clone()); }
const REL = chairWorld(T_REL, V3(0, -HANG, -5.55));
const LANDP = V3(REL.x, 0, REL.z - 2.2); LANDP.y = HG(LANDP.x, LANDP.z);
{ const pts = [V3(LANDP.x, 0, LANDP.z), ...SLIDE_PTS.map(([x, z]) => V3(x, 0, z))]; SLIDE = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); SLEN = SLIDE.getLength(); }
const slideS = mono([[T_LAND, 0], [tSlalom, SLEN * 0.22], [tStraight, SLEN * 0.66], [tSchool, SLEN * 0.95], [tSchool + 0.55, SLEN]]);
// gates at the first five slide waypoints
{ const flags = [flagT('#e53935'), flagT('#1e88e5')];
  for (let i = 0; i < 5; i++) { const [x, z] = SLIDE_PTS[i]; const u = SLIDE.getUtoTmapping ? null : null; let best = 0, bd = 1e9; for (let k = 0; k <= 400; k++) { const p = SLIDE.getPointAt(k / 400); const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = k / 400; } }
    const tg = SLIDE.getTangentAt(best); const nx = -tg.z, nz = tg.x; const nl = Math.hypot(nx, nz);
    const g = new THREE.Group(); scene.add(g); const poles = [];
    for (const s of [-1, 1]) { const px = x + s * 1.9 * nx / nl, pz = z + s * 1.9 * nz / nl; const pg = new THREE.Group(); pg.position.set(px, HG(px, pz), pz); g.add(pg);
      const pm = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.9, 6), STD(i % 2 ? '#1e88e5' : '#e53935')); pm.position.y = 0.95; pg.add(pm);
      const fl = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 0.65), STD('#fff', { map: flags[i % 2], side: THREE.DoubleSide })); fl.position.set(-s * 0.4 * 0 , 1.55, 0); fl.rotation.y = Math.atan2(nx, nz) + PI / 2; pg.add(fl); poles.push({ pg, s });
      pg.traverse(o => o.isMesh && (o.castShadow = true)); }
    GATES.push({ poles, s: best * SLEN, tx: tg.x, tz: tg.z }); } }
const tGate = GATES.map(gt => { for (let t = T_LAND; t < tSchool + 1; t += 0.01) if (slideS(t) >= gt.s) return t; return 1e9; });
// summit drive: off the chair, right curve, into the bay facing +x
const _PD = chairPose(0, T_GL + 0.35); const SUM = new THREE.CatmullRomCurve3([V3(_PD.x, 0, _PD.z - 2.15), V3(3.4, 0, -306.0), V3(6.0, 0, -308.6), V3(10.0, 0, -309.6), V3(PARK.x, 0, PARK.z)], false, 'centripetal');
const SUML = SUM.getLength();
const sumS = mono([[T_GL + 0.35, 0], [tLike + 0.3, 5.2], [tPro + 0.4, 7.0], [t5 + 0.2, 7.8], [tRight5 - 0.2, SUML - 0.4], [tRight5 + 0.3, SUML]]);
const T_DETACH = T_GL + 0.35;

// ---------------- camera ----------------
let CARW = V3(), CHW = V3(), C1W = V3();
const Ac = (p, l, fov = 40) => () => [V3(...p), V3(...l), fov];
const HC = (off, look, fov = 40) => () => [CARW.clone().add(V3(...off)), CARW.clone().add(V3(...look)), fov];
const C1 = (off, fov = 40) => () => [C1W.clone().add(V3(...off)), CARW.clone().add(V3(0, 0.3, 0)), fov];
const SELFIE = (k) => () => { const hd = C1W.clone().add(V3(0, -HANG + 1.35, -0.45)); return [C1W.clone().add(V3(0.9, 3.4, -k - 2.0)), hd.clone().lerp(CARW, 0.42), 42]; };
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  // hook
  [0.0, Ac([30, 14, 40], [4, 12, -60], 50)],
  [tRightH - 0.15, Ac([27, 12.5, 34], [4, 10, -60], 50)],
  ...cut(tRightH - 0.1, Ac([10.5, 4.2, -19], [3.6, 1.8, -1.5], 42)),
  [tThen - 0.15, Ac([10.0, 4.1, -18.5], [3.6, 1.8, -1.5], 42)],
  ...cut(tThen - 0.1, Ac([7.5, 3.6, -17], [2.6, 1.6, 0.5], 42)),
  [tClonk + 0.4, Ac([7.8, 3.7, -17], [2.8, 1.8, -1.0], 42)],
  ...cut(tIt - 0.1, HC([7.5, 1.2, -9.0], [0, 0.4, 0], 42)),
  [tAndH - 0.1, HC([7.5, 0.6, -9.5], [0, 0.6, 0], 42)],
  ...cut(tAndH - 0.05, HC([9, -2.0, 7], [0, 0.8, -3], 44)),
  [tWhat - 0.15, HC([9, -2.5, 7.5], [0, 0.8, -3], 44)],
  ...cut(tWhat - 0.1, HC([5.5, 0.8, -9.5], [0, 0.6, 0], 42)),
  [S('hook2').end + 0.6, HC([5.2, 0.9, -9.0], [0, 0.6, 0], 42)],
  // wrong
  ...cut(S('wrong1').start - 0.1, HC([4.8, 1.2, -9.5], [0, 0.6, 0], 42)),
  [tFull - 0.15, HC([4.4, 1.0, -9.0], [0, 0.6, 0], 42)],
  ...cut(tFull - 0.1, HC([2.4, -0.4, -7.2], [0, 0.4, -1.2], 40)),
  [tBad - 0.15, HC([2.2, -0.3, -6.8], [0, 0.4, -1.2], 40)],
  ...cut(tBad - 0.1, HC([11, 0.8, 0.6], [0, -0.5, 0.6], 44)),
  [tThe2 - 0.15, HC([11, 1.0, 0.3], [0, -0.5, 0.3], 44)],
  ...cut(tThe2 - 0.1, HC([14, 1.0, 1.0], [0, -1.0, 0], 46)),
  [tSlide - 0.15, HC([14, 1.2, 0.5], [0, -1.0, 0], 46)],
  ...cut(tSlide - 0.1, () => [LANDP.clone().add(V3(-13, 5.5, 9)), CARW.clone(), 46]),
  [S('wrong2').end + 0.2, () => [LANDP.clone().add(V3(-12, 4.5, 11)), CARW.clone(), 46]],
  ...cut(tThrough - 0.1, HC([-11, 5.0, 13], [0, 0.3, -3], 44)),
  [tStraight - 0.1, HC([-10.5, 4.8, 12], [0, 0.3, -3], 44)],
  ...cut(tStraight - 0.05, Ac([-40, 5.5, 20], [-27, 0.8, 5], 48)),
  [tNow - 0.15, Ac([-40.5, 5.3, 20], [-27.5, 0.8, 7], 48)],
  ...cut(tNow - 0.1, Ac([-19.5, 3.4, -5.5], [-28.5, 0.9, 10], 42)),
  [tFor - 0.15, Ac([-19.8, 3.3, -5.0], [-28.5, 0.9, 10], 42)],
  ...cut(tFor - 0.1, Ac([-25.0, 2.6, -2.8], [-28.5, 0.8, 6.5], 40)),
  [tRew0, Ac([-25.2, 2.5, -2.4], [-28.5, 0.8, 6.5], 40)],
  // right
  ...cut(tRew1, HC([4.8, 1.2, -9.5], [0, 0.6, 0], 42)),
  [tSafety - 0.15, HC([4.6, 1.2, -9.2], [0, 0.6, 0], 42)],
  ...cut(tSafety - 0.1, HC([3.2, 2.0, -7.8], [0, 1.0, -1.6], 42)),
  [tAndW > 0 ? WT('right2', 'And') - 0.15 : 0, HC([3.0, 2.0, -7.5], [0, 1.0, -1.6], 42)],
  ...cut(WT('right2', 'And') - 0.1, HC([17, 3.0, 12], [0, -0.5, 0], 44)),
  [S('right2').end + 0.4, HC([17.5, 3.2, 12.5], [0, -0.5, -1], 44)],
  ...cut(t3 - 0.05, SELFIE(3.2)),
  [tTheyve - 0.15, SELFIE(3.3)],
  [tTheyve, SELFIE(3.5)],
  [tSelfie + 0.4, SELFIE(3.6)],
  ...cut(T_TOPCUT, () => [V3(18, 132.8, -311), CARW.clone().add(V3(0, 0.5, -2)), 42]),
  [tUp4 + 0.2, Ac([18, 132.6, -310], [3, 130.4, -300], 42)],
  ...cut(tUp4 + 0.25, Ac([17, 133, -297], [3.2, 130.3, -301.5], 42)),
  [tPro + 0.3, Ac([17, 133, -297.5], [7.0, 130.3, -308], 42)],
  ...cut(t5 - 0.05, HC([2.0, 4.5, 11], [1.2, -0.2, -4], 44)),
  [tRight5 - 0.1, HC([1.0, 4.3, 10], [5, -0.2, -6], 44)],
  ...cut(tRight5 - 0.05, Ac([30, 132.6, -300], [15, 130.6, -313], 42)),
  [t6 - 0.1, Ac([29.5, 132.6, -300.5], [15, 130.6, -313], 42)],
  ...cut(t6, Ac([28, 131.8, -313], [15, 130.6, -311.5], 40)),
  [tPuts - 0.15, Ac([27.5, 131.8, -313], [15, 130.6, -311.5], 40)],
  ...cut(tPuts - 0.1, Ac([23, 134.6, -301.5], [15.2, 130.4, -310], 42)),
  [tNow6 - 0.1, Ac([22.5, 134.4, -301.5], [15.2, 130.4, -310], 42)],
  ...cut(tNow6 - 0.05, Ac([3.5, 132.5, -305.5], [24, 128.9, -313.5], 42)),
  [tExam, Ac([4.0, 132.6, -305.0], [24, 128.9, -313.5], 42)],
  [TOTAL, Ac([5.0, 132.8, -304.5], [24, 128.7, -313.5], 42)],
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
const OWN_DOOR = V3(HUT.x, TOPY, HUT.z + 3.9), OWN_STAND = V3(PARK.x - 0.3, TOPY, PARK.z - 2.3);
function update(t) {
  const right = isRight(t); poolI = 0;
  // ---- chairs ----
  CHAIRS.forEach((c, i) => setChair(c, i, t));
  // safety bars: riders' bars down, car chair: up (wrong), down from "Safety" (right) until the top
  CHAIRS.forEach((c, i) => { let up = 0; const P = chairPose(i, t);
    if (i === 0) up = right ? (1 - ramp(t, tSafety, tDown + 0.2)) + ramp(t, tSafety4 - 0.1, tUp4 + 0.2) * (t > T_TOPCUT ? 1 : 0) : 1;
    else { const onUp = P.h === 0 && P.z < -2 && P.z > -296; up = onUp ? 0 : 1; if (P.h === 0 && P.z <= -2 && P.z > -7) up = 1 - clamp((-2 - P.z) / 5); if (P.h === 0 && P.z < -290 && P.z >= -296) up = clamp((-290 - P.z) / 6); }
    c.userData.bar.rotation.x = 1.75 * clamp(up); });
  CHW = CH0.localToWorld(V3(0, -HANG, -2.15)); C1W = CH1.position.clone();
  // ---- hero ----
  let P = null, attached = false, spinWheels = 0;
  if (!right && t >= T_REL) { // fall + slide
    if (t < T_LAND) { const u = clamp((t - T_REL) / (T_LAND - T_REL)); const p = REL.clone().lerp(LANDP, u); p.y = lerp(REL.y, LANDP.y, u * u); const pitch = lerp(-0.6, 0.35, ease(u));
      P = { x: p.x, y: p.y, z: p.z, h: 0, pitch }; }
    else { const s = slideS(t); const u = clamp(s / SLEN); const p = SLIDE.getPointAt(u), tg = SLIDE.getTangentAt(Math.min(u, 0.999));
      let h = Math.atan2(tg.x, tg.z); h += 0.25 * Math.sin((t - T_LAND) * 3.2) * (1 - clamp((t - tSchool) / 0.6));
      if (t > tNow - 0.1) h += PI * ease(clamp((t - tNow + 0.1) / 0.7));
      const fx = -Math.sin(h), fz = -Math.cos(h); const pitch = Math.atan2(HG(p.x + fx, p.z + fz) - HG(p.x - fx, p.z - fz), 2);
      const hop = t > tNow - 0.1 ? 0.5 * Math.sin(PI * clamp((t - tNow + 0.1) / 0.7)) : 0;
      P = { x: p.x, y: HG(p.x, p.z) + hop, z: p.z, h, pitch }; } }
  else if (right && t >= T_DETACH) { const s = sumS(t); const u = clamp(s / SUML); const p = SUM.getPointAt(u), tg = SUM.getTangentAt(Math.min(u, 0.999));
    const h = Math.atan2(-tg.x, -tg.z); const y0 = TOPY + (_PD.y - TOPY) * (1 - clamp(s / 2.2)); const proud = t > tProper - 0.1 ? 0.25 * Math.abs(Math.sin(PI * clamp((t - tProper + 0.1) / 0.5) * 2)) * (t < tProper + 0.9 ? 1 : 0) : 0;
    P = { x: p.x, y: y0 + proud, z: p.z, h, pitch: 0 }; }
  else if (t < tA) { const s = arrS(t); const a = arrive(s); P = { x: a.x, y: 0, z: a.z, h: a.h }; }
  else { attached = true; }
  if (attached) { // on the chair (with scoop blend at the start)
    const dz = slideDZ(t); const w = CH0.localToWorld(V3(0, -HANG, dz));
    let pitch = CH0.rotation.x, x = w.x, y = w.y, z = w.z;
    if (t < tClonk + 0.15) { const u = clamp((t - tA) / (tClonk + 0.15 - tA)); const e = ease(u); x = lerp(PARKED.x, w.x, e); z = lerp(PARKED.z, w.z, e); y = lerp(0, w.y, e) + 0.45 * Math.sin(PI * u); pitch = -0.22 * Math.sin(PI * u); }
    P = { x, y, z, h: CH0.rotation.y, pitch };
    if (!right && t > tFull - 0.1 && t < T_REL + 0.5) spinWheels = 1; }
  placeCar(hero, P);
  if (attached || (!right && t >= T_REL && t < T_LAND)) { hero.userData.bodyG.rotation.set(0, 0, 0); hero.userData.bodyG.position.y = 0;
    const sp = spinWheels ? (t - tFull) * 38 : 0; hero.userData.wheels.forEach(w => w.rotation.x = -sp); hero.userData.prev = null;
    if (spinWheels && t < tTips) hero.userData.bodyG.position.y = 0.03 * Math.sin(t * 60); }
  hero.updateMatrixWorld(true); CARW = hero.localToWorld(V3(0, 0.8, 0));
  // hazards: right2 on the chair
  hazM.opacity = right && t > tStay - 0.1 && t < tSafety4 && Math.floor(t * 2.6) % 2 === 0 ? 0.9 : 0;
  blink(hero, t, false, false);
  RACK.visible = SKIS.visible = false;
  CARBIB.visible = !right && t > tFor - 0.2;
  CARBIB.scale.setScalar(0.85 * (!right ? back(clamp((t - tFor + 0.2) / 0.35)) : 1));
  // ---- puffs ----
  if (!right && t > tFull - 0.1 && t < tTips) { const d = t - tFull; for (let k = 0; k < 8; k++) { const ph = (d * 1.6 + k / 8) % 1; puff(hero.localToWorld(V3((k % 2 ? 1 : -1) * 0.5, 0.35 - ph * 0.3, 2.3 + ph * 2.0)), 0.5 + ph * 1.2, 0.5 * (1 - ph), '#d8d8d8'); } }
  if (t > tA && t < tClonk + 0.6) for (let k = 0; k < 10; k++) { const ph = clamp((t - tClonk + 0.2) * 1.5 - hash(k) * 0.2); if (ph <= 0) continue; const a = hash(k + 4) * PI * 2; puff(V3(PARKED.x + Math.cos(a) * (1.4 + ph * 2), 0.3 + ph * 0.8, PARKED.z + Math.sin(a) * (2 + ph * 2)), 0.8 + ph * 1.5, 0.7 * (1 - ph), '#f4f8fd'); }
  if (!right && t > T_LAND - 0.05) { const d = t - T_LAND; if (d < 1.0) for (let k = 0; k < 16; k++) { const ph = clamp(d * 1.3 - hash(k) * 0.15); const a = hash(k + 9) * PI * 2; puff(V3(LANDP.x + Math.cos(a) * (1.5 + ph * 3), LANDP.y + 0.3 + ph * 1.6, LANDP.z + Math.sin(a) * (2 + ph * 3)), 1.0 + ph * 2.2, 0.85 * (1 - ph), '#f4f8fd'); }
    if (t < tSchool + 0.5) for (let k = 0; k < 8; k++) { const ph = (d * 2.2 + k / 8) % 1; const p = hero.localToWorld(V3((k % 2 ? 1 : -1) * 0.9, 0.2 + ph * 0.9, -2.0 - ph * 2.0)); puff(p, 0.7 + ph * 1.4, 0.7 * (1 - ph), '#f4f8fd'); } }
  if (right && t > T_GL && t < tPro + 0.8) { const d = t - T_GL; for (let k = 0; k < 8; k++) { const ph = (d * 2 + k / 8) % 1; puff(hero.localToWorld(V3((k % 2 ? 1 : -1) * 1.0, 0.2 + ph * 0.8, 1.6 + ph * 1.5)), 0.6 + ph * 1.2, 0.6 * (1 - ph) * (1 - clamp((t - tPro) / 0.8)), '#f4f8fd'); } }
  // ---- gates (wrong) ----
  GATES.forEach((g, i) => { const tg = tGate[i]; const k = !right ? ease(clamp((t - tg + 0.05) / 0.3)) : 0;
    g.poles.forEach(({ pg, s }) => { pg.rotation.set(1.35 * k * g.tz * 1, 0, -1.35 * k * g.tx, 'XYZ'); }); });
  // ---- kids + instructor ----
  KIDS.forEach((kd, i) => { const A = kd.userData.arms; const look = !right && t > tStraight + 0.3; kd.userData.hd.rotation.y = look ? 0.5 * Math.sin(t * 2 + i) * 0 + (i % 2 ? 0.25 : -0.25) : 0;
    const wav = !right && t > tNow - 0.1 && t < tRew0; A[0].rotation.z = wav ? -(2.6 + 0.3 * Math.sin(t * 8 + i)) : -0.25; A[1].rotation.z = 0.25; kd.position.y = HG(SCHOOL_X, kd.position.z) + (wav ? 0.05 * Math.abs(Math.sin(t * 6 + i)) : 0); });
  { const INS = KIDS.INS, A = INS.userData.arms; const blow = !right && t > tSchool - 0.1 && t < tSchool + 0.8; A[1].rotation.set(blow ? -2.4 : 0, 0, blow ? 0.4 : 0.25); A[0].rotation.z = -0.25; }
  // ---- selfie skiers (chair 1) ----
  SELF.forEach(({ s }, k) => { const U = s.userData; const turn = right ? ease(clamp((t - tTurn + 0.15) / 0.6)) * (1 - ease(clamp((t - tSelfie + 0.8) / 0.45))) : 0; U.up.rotation.y = (k ? -1 : 1) * 2.4 * turn; U.hd.rotation.y = (k ? -1 : 1) * 0.5 * turn;
    const ph = right && t > tSelfie - 0.6 && t < S('right3').end + 0.3 && k === 1; U.arms[1].rotation.set(ph ? -2.2 : 0, 0, ph ? -0.25 : 0.12); U.arms[0].rotation.set(!ph && turn > 0.5 && t > tNever ? -2.0 : 0, 0, -0.12); });
  flashM.opacity = right && Math.abs(t - tSelfie - 0.05) < 0.12 ? 1 : 0;
  // ---- owner + skis (right) ----
  OWNER.visible = right && t > t5;
  if (OWNER.visible) { const u = ease(clamp((t - tOwner + 0.2) / 1.6)); const p = OWN_DOOR.clone().lerp(OWN_STAND, u); OWNER.position.copy(p);
    OWNER.rotation.y = u < 1 ? Math.atan2(OWN_STAND.x - OWN_DOOR.x, OWN_STAND.z - OWN_DOOR.z) : 0.0; OWNER.position.y += u > 0 && u < 1 ? 0.06 * Math.abs(Math.sin(t * 9)) : 0;
    const A = OWNER.userData.arms; const lift = ramp(t, tPuts - 0.2, tSkis + 0.1), done = t > tRoof + 0.2;
    A[0].rotation.set(done ? 0 : -0.9 - 1.0 * lift, 0, -0.1); A[1].rotation.set(done ? 0 : -0.9 - 1.0 * lift, 0, 0.1);
    if (t > tNow6 - 0.2) { A[1].rotation.set(0, 0, 2.6 + 0.3 * Math.sin(t * 8)); }
    OWNER.userData.mouth.scale.set(1, t > tImpressed - 0.1 && t < tPuts ? 1.9 : 1, 1); OWNER.updateMatrixWorld(true);
    SKIS.visible = t > tOwner - 0.3;
    const roofP = hero.localToWorld(V3(0, 1.78, 0.05)); const hand = OWNER.localToWorld(V3(0, 1.0, 0.75));
    const v = clamp((t - tSkis) / (tRoof + 0.15 - tSkis));
    if (v <= 0) { SKIS.position.copy(hand); SKIS.rotation.set(-PI / 2 + 0.15, OWNER.rotation.y, 0, 'YXZ'); }
    else { const p = hand.clone().lerp(roofP, ease(v)); p.y += 1.3 * Math.sin(PI * v); SKIS.position.copy(p); const q0_ = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2 + 0.15, OWNER.rotation.y, 0, 'YXZ')); const q1_ = hero.quaternion.clone(); SKIS.quaternion.copy(q0_.slerp(q1_, ease(v))); }
    RACK.visible = v > 0.8; }
  // ---- camera ----
  for (let i = poolI; i < POOL.length; i++) POOL[i].visible = false;
  const c = cam(t); camera.fov = c.fov; camera.near = 0.3; camera.far = 4000; camera.updateProjectionMatrix();
  const shake = (Math.abs(t - tClonk) < 0.25) ? 0.05 : (!right && Math.abs(t - T_LAND) < 0.35) ? 0.08 : (!right && Math.abs(t - tSchool) < 0.25) ? 0.04 : 0;
  applyCam(c, t, shake); camera.updateMatrixWorld(true);
  screen = { hero: project(CARW.clone().add(V3(0, 1.0, 0))), self: project(SELF[0].s.localToWorld(V3(0, 1.5, 0))), owner: project(OWNER.localToWorld(V3(0, 2.3, 0))), ins: project(KIDS.INS.localToWorld(V3(0, 2.3, 0))) };
}

// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 420) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 40, h + 340, H - 860);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill();
  ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (t < S('hook2').start) ring(CARW.clone(), 75, t, tSki, tRightH - 0.2);
  if (t < S('hook2').start) { P_('SKI HOLIDAY', '#1565c0', tSki - 0.1, tOne - 0.2, 54); P_('ONE SPACE LEFT', '#1565c0', tOne - 0.1, tRightH - 0.15, 54); P_('RIGHT UNDER THE CHAIR LIFT', '#e65100', tRightH - 0.1, S('hook1').end + 0.3, 46, iconWarn); }
  if (!right) {
    floatText('CLONK!', W / 2, 760, t, tClonk - 0.05, tIt + 0.2, 130, YEL, -0.08);
    P_('IT SCOOPS UP YOUR CAR', RED, tIt - 0.1, tAndH - 0.15, 50, iconWarn);
    P_('AND UP YOU GO', '#e65100', tAndH - 0.1, S('hook2').end + 0.4, 56);
    P_('GET ME OFF! FULL THROTTLE!', RED, tGet - 0.1, tBad - 0.15, 48);
    P_('WHEELS SPIN IN MID-AIR', RED, tWheels - 0.1, tThe2 - 0.15, 50);
    P_('THE CHAIR TIPS', RED, tThe2 - 0.1, tSlide - 0.15, 56);
    floatText('WHOOSH!', W / 2 + 60, 760, t, tSlide - 0.05, tBackw, 120, YEL, -0.1);
    P_('BACKWARDS ONTO THE BLACK RUN', '#111111', tBackw - 0.1, tThrough - 0.15, 44);
    P_('EVERY SLALOM GATE. BACKWARDS.', RED, tThrough - 0.1, tStraight - 0.15, 44);
    P_('STRAIGHT INTO THE SKI SCHOOL', RED, tStraight - 0.1, tNow - 0.15, 46);
    floatText('FWEEEET!', W / 2, 760, t, tSchool - 0.05, tSchool + 0.9, 110, YEL, 0.06);
    P_("BEGINNERS' GROUP", '#1565c0', tNow - 0.1, tFor - 0.15, 58);
    P_('FOR TWO WEEKS', RED, tFor - 0.1, tRew0 - 0.05, 60);
  } else {
    P_('STAY CALM', GREEN, tStay - 0.1, tHand - 0.15, 60, iconCheck);
    P_('HANDBRAKE ON', GREEN, tHand - 0.1, tSafety - 0.15, 56, iconCheck);
    P_('SAFETY BAR DOWN', GREEN, tSafety - 0.1, WT('right2', 'And') - 0.15, 56, iconCheck);
    P_('ENJOY THE VIEW', GREEN, WT('right2', 'And') - 0.1, t3 - 0.1, 56, iconHeart);
    P_('THE SKIERS IN FRONT TURN ROUND', '#1565c0', tSkiers - 0.1, tTheyve - 0.15, 42);
    bubble('A CAR?!', screen.self, tTheyve - 0.1, tSelfie - 0.15, 52);
    floatText('SELFIE!', W / 2, 800, t, tSelfie - 0.05, S('right3').end + 0.3, 130, YEL, -0.06);
    P_('SAFETY BAR UP', GREEN, tSafety4 - 0.1, tGlide - 0.15, 56, iconCheck);
    P_('GLIDE OFF LIKE A PRO', GREEN, tGlide - 0.1, t5 - 0.1, 54, iconCheck);
    P_('BEST PARKING IN THE RESORT', GREEN, tBest - 0.1, tRight5 - 0.1, 46, iconHeart);
    P_('NEXT TO THE SUMMIT HUT', GREEN, tRight5 - 0.05, t6 - 0.1, 50, iconCheck);
    bubble('NOW THAT IS PARKING!', screen.owner, tImpressed - 0.1, tPuts + 0.2, 44);
    P_('SKIS ON YOUR ROOF', GREEN, tSkis - 0.1, tNow6 - 0.15, 54, iconHeart);
    P_('A PROPER SKI CAR', GREEN, tNow6 - 0.1, tExam - 0.2, 58, iconCheck);
    // selfie photo frame
    const f = win(t, tSelfie - 0.05, tSelfie + 0.75, 0.08); if (f > 0) { ctx.save(); ctx.globalAlpha = f; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, 50); ctx.fillRect(0, 0, 50, H); ctx.fillRect(W - 50, 0, 50, H); ctx.fillRect(0, H - 230, W, 230);
      ctx.globalAlpha = f * clamp(1 - (t - tSelfie) / 0.25); ctx.fillRect(0, 0, W, H); ctx.restore(); }
  }
}
window.dbg = { hero, CHAIRS, REL, LANDP, SLEN };
start(update, hud);
