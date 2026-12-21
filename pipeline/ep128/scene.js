// Episode 123 (classic format, LOOK2): back from holiday, the road out of the airport goes through the arrivals hall - then the road starts to move:
// it's the baggage carousel, and you're on it, with the suitcases.
// wrong: honk, squeeze past -> BONK, a suitcase flies, the carousel speeds up, a granny grabs your car ("That's mine!"), pulls out your aerial like a
//        suitcase handle and wheels you home -> your car stands on its tail in her hallway, her coat and sun hat hang on the aerial.
// right: engine off, handbrake, hazards -> go round like a good suitcase, the suitcases make room, a puppy pops out of its carrier, a boy waves ->
//        the baggage man pops out of the flaps and hangs a PRIORITY tag on your mirror -> he opens the gate: nothing to declare, first one out.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, plane, project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX,
  floatText, start, rr, aoPass, GFXOPT, punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid, blink
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;

// ---------------- timing ----------------
const tHall = WT('hook1', 'hall');
const tThen = S('hook2').start, tMove = WT('hook2', 'move'), tRound = WT('hook2', 'round'), tIts = WT('hook2', "it's"), tCarou = WT('hook2', 'carousel'), tYoure = WT('hook2', "you're"), tSuit = WT('hook2', 'suitcases'), tWhat = WT('hook2', 'what'), tQ1 = S('wrong1').start - 0.1;
const tHonk = WT('wrong1', 'honk'), tSqueeze = WT('wrong1', 'squeeze');
const tBonk = WT('wrong2', 'bonk'), tSpeeds = WT('wrong2', 'speeds'), tGranny = WT('wrong2', 'granny'), tGrab = WT('wrong2', 'grabs'), tMine = WT('wrong2', 'mine');
const tW3 = S('wrong3').start, tPulls = WT('wrong3', 'pulls'), tAerial = WT('wrong3', 'aerial'), tHandle = WT('wrong3', 'handle'), tWheels = WT('wrong3', 'wheels'), tHome = WT('wrong3', 'home'), tNow = WT('wrong3', 'now'), tHallway = WT('wrong3', 'hallway');
const tProp = WT('right1', 'properly');
const tEng = WT('right2', 'engine'), tHB = WT('right2', 'handbrake'), tHaz = WT('right2', 'hazards');
const tR3 = S('right3').start - 0.15, tLug = WT('right3', 'luggage'), tGoR = WT('right3', 'round'), tGood = WT('right3', 'good');
const tR4 = S('right4').start - 0.15, tRoom = WT('right4', 'room'), tPuppy = WT('right4', 'puppy'), tBarks = WT('right4', 'barks'), tBoy = WT('right4', 'boy'), tWaves = WT('right4', 'waves');
const tR5 = S('right5').start - 0.15, tPops = WT('right5', 'pops'), tFlaps = WT('right5', 'flaps'), tSticks = WT('right5', 'sticks'), tTag = WT('right5', 'tag'), tPrio = WT('right5', 'priority');
const tR6 = S('right6').start - 0.15, tOpens = WT('right6', 'opens'), tGate = WT('right6', 'gate'), tNothing = WT('right6', 'nothing'), tDeclare = WT('right6', 'declare'), tFirst = WT('right6', 'first'), tOut = WT('right6', 'out');
const tR7 = S('right7').start - 0.25, tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const isRight = t => t > tRew0 + 0.5;
const tCutHome = tHome + 0.38; // cut to granny's hallway
const DX = -6000;

// ---------------- carousel geometry ----------------
const RC = 5.5, LST = 24, BWH = 1.7, PER = 2 * LST + 2 * PI * RC, LAT = 0.35; // centreline radius, straight length, belt half width, perimeter, car lateral offset
function beltAt(q) { q = ((q % PER) + PER) % PER;
  if (q < LST) return { x: RC, z: 12 - q, fx: 0, fz: -1, nx: 1, nz: 0 };
  if (q < LST + PI * RC) { const a = (q - LST) / RC; return { x: RC * Math.cos(a), z: -12 - RC * Math.sin(a), fx: -Math.sin(a), fz: -Math.cos(a), nx: Math.cos(a), nz: -Math.sin(a) }; }
  if (q < 2 * LST + PI * RC) { const u = q - LST - PI * RC; return { x: -RC, z: -12 + u, fx: 0, fz: 1, nx: -1, nz: 0 }; }
  const a = (q - 2 * LST - PI * RC) / RC; return { x: -RC * Math.cos(a), z: 12 + RC * Math.sin(a), fx: Math.sin(a), fz: Math.cos(a), nx: -Math.cos(a), nz: Math.sin(a) }; }
const bPos = (q, d = 0) => { const b = beltAt(q); return { x: b.x + b.nx * d, z: b.z + b.nz * d, h: Math.atan2(-b.fx, -b.fz), b }; };
const Q_C0 = LST + PI * RC; // start of the left straight (heading +z)
const zOfQC = q => -12 + (q - Q_C0);

// ---------------- motion tables ----------------
const DT = 0.005;
function table(t0, t1, v) { const n = Math.ceil((t1 - t0) / DT) + 2, Z = new Float32Array(n); for (let i = 1; i < n; i++) Z[i] = Z[i - 1] + v(t0 + (i - 0.5) * DT) * DT; return t => { const u = clamp((t - t0) / DT, 0, n - 1.001), i = Math.floor(u); return lerp(Z[i], Z[i + 1], u - i); }; }
const vHook = t => 1.4 * ramp(t, tMove - 0.25, tMove + 0.75);
const B1 = table(0, tRew0 + 1, vHook), B2 = table(0, tRew0 + 1, t => ramp(t, tSpeeds - 0.1, tSpeeds + 0.7));
const Q0 = 6, RELB = 1.75, Q_GRAB = LST + PI * RC / 2; // car rests at belt q 6; apex of the far curve
const relW = t => { if (t < tSqueeze - 0.3) return 0; if (t < tBonk) return RELB * easeIn(clamp((t - tSqueeze + 0.3) / (tBonk - tSqueeze + 0.3))); return RELB - 0.45 * easeOut(clamp((t - tBonk) / 0.35)); };
const KW = (Q_GRAB - Q0 - relW(tGrab) - B1(tGrab)) / B2(tGrab);
const BW = t => B1(t) + KW * B2(t);
console.warn('KW', KW.toFixed(2), 'B1(grab)', B1(tGrab).toFixed(2));
// right branch: car rides with the belt, decelerates and stops next to the flaps
const Q_STOP = 47, QR0 = Q0 + B1(REW_TARGET);
const vA = t => 1.4 * (1 - ramp(t, tRew1, tRew1 + 2)), vB = t => ramp(t, tRew1, tRew1 + 2), dec = t => 1 - ramp(t, tR5 - 1.0, tPops - 0.2);
const BA = table(tRew1, TOTAL + 1, t => vA(t) * dec(t)), BB = table(tRew1, TOTAL + 1, t => vB(t) * dec(t));
const KR = (Q_STOP - QR0 - BA(TOTAL)) / BB(TOTAL);
const qR = t => QR0 + BA(t) + KR * BB(t);
console.warn('KR', KR.toFixed(2), 'QR0', QR0.toFixed(2), 'q@boy', qR(tBoy).toFixed(1), 'q@luggage', qR(tLug).toFixed(1));
const beltB = t => isRight(t) ? B1(REW_TARGET) + qR(Math.max(t, tRew1)) - QR0 : BW(Math.min(t, tRew0 + 0.5));
// car belt q (null while driving onto the belt / off it)
const tStopIn = tHall + 0.55, Z_START = 44;
const driveZ = t => (12 - Q0) + (Z_START - (12 - Q0)) * Math.pow(1 - clamp(t / tStopIn), 2.2);
function carQ(t) { if (isRight(t)) return qR(Math.max(t, tRew1)); if (t < tGrab) return Q0 + BW(t) + relW(t); return Q_GRAB; }
const Z_STOP = zOfQC(Q_STOP); // car centre z at the stop (left straight)
console.warn('Z_STOP', Z_STOP.toFixed(2));

// ---------------- materials / helpers ----------------
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const steelM = STD('#c3c9d1', { metalness: 0.75, roughness: 0.32 }), dkM = STD('#2d3138', { roughness: 0.6 }), rubM = STD('#17181b', { roughness: 0.85 });
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
const txt = (w, h, bg, fg, lines, font = 900, size = 0.6, extra) => canvasTex(w, h, (g, W_, H_) => { g.fillStyle = bg; g.fillRect(0, 0, W_, H_); if (extra) extra(g, W_, H_); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = lines.length; lines.forEach((s, i) => { g.font = `${font} ${Math.round(H_ * size / n)}px Inter`; g.fillText(s, W_ / 2, H_ * (i + 0.5) / n + 4, W_ - 30); }); });
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };

// ---------------- the hall ----------------
scene.background = new THREE.Color('#bcd9f0');
const HALL = new THREE.Group(); scene.add(HALL);
const HX = 24, HZ0 = -32, HZ1 = 46, HH = 12;
{ // floor: big polished tiles
  const ft = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#e4e0d8'; g.fillRect(0, 0, w, h); const R = rng(3); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = `rgba(${200 + R() * 30},${195 + R() * 28},${185 + R() * 25},0.55)`; g.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } g.strokeStyle = 'rgba(120,112,100,0.45)'; g.lineWidth = 3; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(i * 128, 0); g.lineTo(i * 128, h); g.stroke(); g.beginPath(); g.moveTo(0, i * 128); g.lineTo(w, i * 128); g.stroke(); } }, true);
  HALL.add(plane(-HX, HX, HZ0, HZ1, STD('#ffffff', { map: ft, roughness: 0.28, metalness: 0.05 }), 0, 6));
  // outside (behind the entrance and the exit doors)
  HALL.add(plane(-80, 80, HZ1, 140, L('#8e9a7c'), -0.01, 20)); HALL.add(plane(HX, 120, -60, 140, L('#8e9a7c'), -0.01, 20));
  const asT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#5d6168'; g.fillRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},${R() > 0.5 ? 255 : 0},0.05)`; g.fillRect(R() * w, R() * h, 2, 2); } }, true);
  // the road: from outside, through the entrance, onto the belt
  HALL.add(plane(RC + LAT - 1.75, RC + LAT + 1.75, 17.4, 140, L('#ffffff', { map: asT, ...ofs(2) }), 0.03, 8));
  for (let z = 19; z < 140; z += 6) HALL.add(plane(RC + LAT - 0.08, RC + LAT + 0.08, z, z + 3, L('#f5f5f0', ofs(4)), 0.045, 4));
  for (const s of [-1, 1]) HALL.add(plane(RC + LAT + s * 1.62 - 0.06, RC + LAT + s * 1.62 + 0.06, 17.4, 140, L('#f2c94c', ofs(4)), 0.045, 4));
  // walls
  const wallT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#efeae1'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(150,140,125,0.25)'; for (let i = 0; i <= 4; i++) g.fillRect(i * 128 - 2, 0, 4, h); g.fillRect(0, h - 70, w, 8); g.fillStyle = '#9fb4c6'; g.fillRect(0, h - 62, w, 62); }, true);
  const wM = STD('#ffffff', { map: wallT, roughness: 0.8 });
  const wall = (w, h, x, z, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wM.clone()); m.material.map = wallT.clone(); m.material.map.needsUpdate = true; m.material.map.repeat.set(w / 8, 1); m.position.set(x, h / 2, z); m.rotation.y = ry; m.receiveShadow = true; HALL.add(m); return m; };
  wall(2 * HX, HH, 0, HZ0, 0); // back
  wall(HZ1 - HZ0, HH, -HX, (HZ0 + HZ1) / 2, HP); // left
  wall(HZ1 - HZ0, HH, HX, (HZ0 + HZ1) / 2, -HP); // right
  const fw = (x0, x1, y0, y1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), wM); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, HZ1); m.rotation.y = PI; HALL.add(m); };
  fw(-HX, 2.6, 0, HH); fw(9.6, HX, 0, HH); fw(2.6, 9.6, 6.5, HH); // front wall with the road entrance
  const sideM = new THREE.MeshBasicMaterial({ side: THREE.BackSide, visible: false });
  // thick outer shell so the sun only comes in through the glass roof
  for (const [w, d, x, z] of [[2 * HX + 2, 0.6, 0, HZ0 - 0.31], [0.6, HZ1 - HZ0, -HX - 0.31, (HZ0 + HZ1) / 2], [0.6, HZ1 - HZ0, HX + 0.31, (HZ0 + HZ1) / 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, HH, d), STD('#d9d3c8')); m.position.set(x, HH / 2, z); m.castShadow = true; HALL.add(m); }
  for (const [x0, x1, y0] of [[-HX, 2.6, 0], [9.6, HX, 0], [2.6, 9.6, 6.5]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, HH - y0, 0.6), STD('#d9d3c8')); m.position.set((x0 + x1) / 2, (HH + y0) / 2, HZ1 + 0.31); m.castShadow = true; HALL.add(m); }
  // glass roof with steel beams
  const roofG = new THREE.Mesh(new THREE.PlaneGeometry(2 * HX, HZ1 - HZ0), new THREE.MeshStandardMaterial({ color: '#d6ecff', transparent: true, opacity: 0.12, depthWrite: false, side: THREE.DoubleSide })); roofG.rotation.x = HP; roofG.position.set(0, HH, (HZ0 + HZ1) / 2); roofG.userData.noAO = true; HALL.add(roofG);
  const beamM = STD('#e8ebee', { metalness: 0.4, roughness: 0.4 });
  for (let z = HZ0; z <= HZ1; z += 6) ad(new THREE.BoxGeometry(2 * HX, 0.45, 0.32), beamM, 0, HH - 0.2, z, HALL);
  for (let x = -HX; x <= HX; x += 8) ad(new THREE.BoxGeometry(0.3, 0.6, HZ1 - HZ0), beamM, x, HH - 0.3, (HZ0 + HZ1) / 2, HALL);
  // signs on the back wall
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(12, 1.95), L('#fff', { map: txt(1024, 168, '#1d3557', '#ffd21f', ['BAGGAGE CLAIM']) })); sg.position.set(0, 9.7, HZ0 + 0.05); HALL.add(sg);
  const sg2 = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), L('#fff', { map: txt(1024, 256, '#14213d', '#ffffff', ['ARRIVALS  ✈'], 900, 0.62) })); sg2.position.set(-6, 9, HZ1 - 0.05); sg2.rotation.y = PI; HALL.add(sg2);
  // flight board on the right wall
  const fbT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#0e1116'; g.fillRect(0, 0, w, h); g.font = '900 52px Inter'; g.textBaseline = 'middle'; const rows = [['TENERIFE', '3', '#39ff4a'], ['ROME', '1', '#ffd21f'], ['OSLO', '2', '#ffd21f'], ['NICE', '4', '#39ff4a'], ['CORFU', '3', '#39ff4a']];
    g.fillStyle = '#ffd21f'; g.fillText('FROM', 40, 50); g.fillText('BELT', 760, 50); rows.forEach((r, i) => { g.fillStyle = '#fff'; g.fillText(r[0], 40, 140 + i * 78); g.fillStyle = r[2]; g.fillText(r[1], 800, 140 + i * 78); }); });
  const fb = new THREE.Mesh(new THREE.PlaneGeometry(7, 3.5), new THREE.MeshBasicMaterial({ map: fbT, toneMapped: false })); fb.position.set(HX - 0.05, 5.5, -6); fb.rotation.y = -HP; HALL.add(fb);
  // bright windows in the left wall
  const winM = new THREE.MeshBasicMaterial({ color: '#d9eeff', toneMapped: false });
  for (let z = 20; z < 44; z += 7) { const m = new THREE.Mesh(new THREE.PlaneGeometry(5, 5.5), winM); m.position.set(-HX + 0.06, 5.2, z); m.rotation.y = HP; HALL.add(m); }
  // pillars
  for (const [x, z] of [[-16, 30], [16, 30], [-16, 6], [16, 18]]) { ad(cyl(0.55, HH, 20), STD('#f4f1ea', { roughness: 0.6 }), x, HH / 2, z, HALL); }
  // plants
  for (const [x, z] of [[-21, 40], [20, 40], [21, -28], [-21, -28]]) { ad(cyl(0.6, 0.9, 16, 0.5), STD('#c96d3a'), x, 0.45, z, HALL); const c = ad(new THREE.SphereGeometry(1.2, 14, 10), STD('#3f8f4a', { roughness: 0.8 }), x, 1.9, z, HALL); c.scale.y = 1.3; }
}
// exit doors (right wall) to the bus, used by the granny
const EXITZ = -20.6;
{ const dM = new THREE.MeshBasicMaterial({ color: '#e9f6ff', toneMapped: false }); const d = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.6), dM); d.position.set(HX - 0.08, 1.8, EXITZ); d.rotation.y = -HP; HALL.add(d);
  for (const z of [-3.05, 0, 3.05]) ad(new THREE.BoxGeometry(0.2, 3.7, 0.16), dkM, HX - 0.1, 1.85, EXITZ + z, HALL);
  ad(new THREE.BoxGeometry(0.2, 0.2, 6.3), dkM, HX - 0.1, 3.7, EXITZ, HALL);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 0.9), L('#fff', { map: txt(512, 128, '#1b7a3a', '#ffffff', ['EXIT  ➜  BUS']) })); s.position.set(HX - 0.1, 4.4, EXITZ); s.rotation.y = -HP; HALL.add(s); }

// ---------------- carousel ----------------
const CAR3 = new THREE.Group(); HALL.add(CAR3);
const beltT = canvasTex(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#6f757d'); gr.addColorStop(0.12, '#9aa1aa'); gr.addColorStop(1, '#8a9099'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3b3f45'; g.fillRect(0, 0, 9, h); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(10, 0, 4, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 8; y < h; y += 16) g.fillRect(30, y, w - 50, 3); }, true);
const beltM = STD('#ffffff', { map: beltT, metalness: 0.35, roughness: 0.45 });
{ const pos = [], uv = [], idx = []; const n = Math.ceil(PER / 0.2); for (let i = 0; i <= n; i++) { const q = i / n * PER; const b = beltAt(q); for (const d of [-BWH, BWH]) { pos.push(b.x + b.nx * d, 0.06, b.z + b.nz * d); uv.push(q / 0.6, (d + BWH) / (2 * BWH)); } if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, beltM); m.receiveShadow = true; m.material.side = THREE.DoubleSide; CAR3.add(m); }
// island: raised steel stadium with a sloped top
function stadium(r, ext = 0) { const s = new THREE.Shape(); s.moveTo(r, -12); s.lineTo(r, 12); s.absarc(0, 12, r, 0, PI, false); s.lineTo(-r, -12); s.absarc(0, -12, r, PI, 2 * PI, false); return s; }
{ const g1 = new THREE.ExtrudeGeometry(stadium(RC - BWH - 0.05), { depth: 0.5, bevelEnabled: false }); g1.rotateX(-HP); const m1 = new THREE.Mesh(g1, STD('#59616b', { roughness: 0.6 })); m1.castShadow = true; m1.receiveShadow = true; CAR3.add(m1);
  const g2 = new THREE.ExtrudeGeometry(stadium(RC - BWH - 0.35), { depth: 0.12, bevelEnabled: true, bevelThickness: 0.25, bevelSize: 0.3, bevelSegments: 2 }); g2.rotateX(-HP); const m2 = new THREE.Mesh(g2, steelM); m2.position.y = 0.5; m2.castShadow = true; m2.receiveShadow = true; CAR3.add(m2);
  const g3 = new THREE.ExtrudeGeometry(stadium(1.3), { depth: 0.3, bevelEnabled: false }); g3.rotateX(-HP); const m3 = new THREE.Mesh(g3, STD('#3a4048', { roughness: 0.6 })); m3.position.y = 0.85; m3.receiveShadow = true; CAR3.add(m3); }
// outer kerb (instanced), gaps for the road entry and the exit gate
const GATE_Q0 = zOfQC(-7.4) * 0 + (-7.4 + 12) + Q_C0, GATE_Q1 = (-1.4 + 12) + Q_C0; // q range of the gate (z -7.4 .. -1.4 on the left straight)
const ENTRY_Q0 = 2 * LST + PI * RC + 1.85 * RC;
{ const list = []; for (let q = 0.25; q < PER; q += 0.5) { if (q > ENTRY_Q0 - 0.25) continue; if (q > GATE_Q0 - 0.2 && q < GATE_Q1 + 0.2) continue; const p = bPos(q, BWH + 0.09); list.push([p.x, p.z, p.h]); }
  const mk = (geo, mat, y) => { const im = new THREE.InstancedMesh(geo, mat, list.length); const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(); list.forEach(([x, z, h], i) => { qq.setFromAxisAngle(V3(0, 1, 0), h); m4.compose(V3(x, y, z), qq, V3(1, 1, 1)); im.setMatrixAt(i, m4); }); im.castShadow = true; im.receiveShadow = true; CAR3.add(im); };
  mk(new THREE.BoxGeometry(0.14, 0.36, 0.54), steelM, 0.24); mk(new THREE.BoxGeometry(0.26, 0.07, 0.54), rubM, 0.45); }
// gate (two halves on the left straight), hinges at the ends
const GATE = []; { const gl = (GATE_Q1 - GATE_Q0) / 2; for (const [z0, dir] of [[-7.4, 1], [-1.4, -1]]) { const g = new THREE.Group(); g.position.set(-RC - BWH - 0.09, 0, z0); CAR3.add(g); ad(new THREE.BoxGeometry(0.14, 0.36, gl - 0.05), steelM, 0, 0.24, dir * gl / 2, g); ad(new THREE.BoxGeometry(0.26, 0.07, gl - 0.05), rubM, 0, 0.45, dir * gl / 2, g); const st = ad(new THREE.BoxGeometry(0.15, 0.1, gl - 0.3), STD('#ffd21f'), 0, 0.3, dir * gl / 2, g, false); st.position.x = -0.03; g.userData.dir = dir; GATE.push(g); } }
// chute with rubber flaps on the island, next to the stop
const FZ = Z_STOP + 0.25, FX = -RC + BWH + 0.03; // flap face (x), centre z
const CHUTE = new THREE.Group(); CAR3.add(CHUTE); const FLAPS = [];
{ const cM = STD('#3d5a80', { roughness: 0.55 }); const W_ = 2.6, D = 3.4, Hh = 2.7;
  // box built from slabs so the opening is a real hole
  ad(new THREE.BoxGeometry(W_, Hh, D), cM, FX + 0.2 + W_ / 2, Hh / 2, FZ, CHUTE).scale.set(1, 1, 1);
  const front = new THREE.Group(); front.position.set(FX, 0, FZ); CHUTE.add(front);
  const fM = STD('#2f4a6e', { roughness: 0.55 }); ad(new THREE.BoxGeometry(0.2, Hh, (D - 1.6) / 2), fM, 0.1, Hh / 2, -(D + 1.6) / 4, front); ad(new THREE.BoxGeometry(0.2, Hh, (D - 1.6) / 2), fM, 0.1, Hh / 2, (D + 1.6) / 4, front);
  ad(new THREE.BoxGeometry(0.2, Hh - 2.0, 1.6), fM, 0.1, 2.0 + (Hh - 2.0) / 2, 0, front); ad(new THREE.BoxGeometry(0.2, 0.62, 1.6), fM, 0.1, 0.31, 0, front);
  const hole = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.38), new THREE.MeshBasicMaterial({ color: '#0b0c0e' })); hole.position.set(0.22, 1.31, 0); hole.rotation.y = -HP; front.add(hole);
  // yellow/black frame
  const hz = canvasTex(256, 32, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let x = -40; x < w; x += 40) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 20, 0); g.lineTo(x + 40, 0); g.lineTo(x + 20, h); g.fill(); } }, true);
  const hzM = L('#fff', { map: hz }); for (const [w, h, y, z] of [[1.9, 0.16, 2.08, 0], [1.9, 0.16, 0.56, 0], [0.16, 1.5, 1.32, -0.87], [0.16, 1.5, 1.32, 0.87]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), hzM); m.position.set(-0.005, y, z); m.rotation.y = -HP; front.add(m); }
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.42), L('#fff', { map: txt(512, 144, '#ffffff', '#1d3557', ['BELT 3']) })); lab.position.set(-0.005, 2.42, 0); lab.rotation.y = -HP; front.add(lab);
  for (let i = 0; i < 8; i++) { const p = new THREE.Group(); p.position.set(-0.02, 2.0, -0.7 + i * 0.2); front.add(p); const s = ad(new THREE.BoxGeometry(0.02, 1.36, 0.19), rubM, 0, -0.68, 0, p, false); FLAPS.push(p); } }
// belt display on a pole
{ const g = new THREE.Group(); g.position.set(-12.5, 0, 24); HALL.add(g); ad(cyl(0.09, 4.2, 10), dkM, 0, 2.1, 0, g); const sc = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.3), new THREE.MeshBasicMaterial({ map: txt(512, 280, '#0e1116', '#39ff4a', ['BELT 3', 'TENERIFE'], 900, 0.62), toneMapped: false })); sc.position.set(0, 4.4, 0.06); g.add(sc); ad(new THREE.BoxGeometry(2.6, 1.5, 0.1), dkM, 0, 4.4, 0, g); g.rotation.y = 0.6; }
// exit channel (right branch): green carpet + arch with the sign
const EXZ = Z_STOP + 3.0, ARCHX = -15.5;
{ HALL.add(plane(-HX, -RC - BWH - 0.2, EXZ - 2.2, EXZ + 2.2, L('#2e8b57', ofs(2)), 0.025, 4));
  const aM = STD('#e9ecef', { metalness: 0.3, roughness: 0.4 }); for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.35, 3.6, 0.35), aM, ARCHX, 1.8, EXZ + s * 2.05, HALL); ad(new THREE.BoxGeometry(0.5, 1.55, 4.4), STD('#1b7a3a'), ARCHX, 4.35, EXZ, HALL);
  const nT = txt(1024, 440, '#1b7a3a', '#ffffff', ['NOTHING TO', 'DECLARE'], 900, 0.72); for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.3, 1.4), L('#fff', { map: nT })); m.position.set(ARCHX + s * 0.27, 4.35, EXZ); m.rotation.y = s * HP; HALL.add(m); }
  const dM = new THREE.MeshBasicMaterial({ color: '#eaf7ff', toneMapped: false }); const d = new THREE.Mesh(new THREE.PlaneGeometry(6, 3.8), dM); d.position.set(-HX + 0.08, 1.9, EXZ); d.rotation.y = HP; HALL.add(d); for (const z of [-3, 0, 3]) ad(new THREE.BoxGeometry(0.2, 3.9, 0.16), dkM, -HX + 0.1, 1.95, EXZ + z, HALL); }

// ---------------- luggage ----------------
const CASEC = ['#2f6db0', '#19a5b5', '#8e4ec6', '#c9ced6', '#2d8a57', '#f0c030', '#1f2a3a', '#ff7aa8', '#e9e2d0', '#ff8a1f', '#4a7fd0', '#6b4a3a'];
function makeCase(col, w, h, l) { const g = new THREE.Group(); const m = STD(col, { roughness: 0.35, metalness: 0.1 });
  ad(new THREE.BoxGeometry(w, h, l), m, 0, h / 2, 0, g); for (const x of [-w * 0.25, 0, w * 0.25]) ad(new THREE.BoxGeometry(0.04, 0.012, l * 0.92), STD(col, { roughness: 0.6, emissive: '#000' }), x, h + 0.004, 0, g, false);
  ad(new THREE.BoxGeometry(w + 0.02, 0.05, l + 0.02), STD('#2a2c30'), 0, h * 0.5, 0, g, false); ad(new THREE.BoxGeometry(0.3, 0.05, 0.06), dkM, 0, h * 0.5, -l / 2 - 0.03, g, false);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) ad(new THREE.BoxGeometry(0.1, h + 0.02, 0.1), STD('#2a2c30'), sx * (w / 2 - 0.04), h / 2, sz * (l / 2 - 0.04), g, false); return g; }
function makeDuffel(col, l) { const g = new THREE.Group(); const b = ad(new THREE.CapsuleGeometry(0.28, l - 0.56, 6, 14), STD(col, { roughness: 0.85 }), 0, 0.28, 0, g); b.rotation.x = HP; b.scale.set(1.15, 1, 0.9); ad(new THREE.TorusGeometry(0.16, 0.025, 6, 14, PI), dkM, 0, 0.5, 0, g, false).rotation.y = HP; return g; }
function makeSurf() { const g = new THREE.Group(); const b = ad(new THREE.CapsuleGeometry(0.3, 1.9, 6, 14), STD('#ff8a1f', { roughness: 0.7 }), 0, 0.1, 0, g); b.rotation.x = HP; b.scale.set(1.2, 1, 0.3); ad(new THREE.BoxGeometry(0.2, 0.03, 2.2), STD('#1f2a3a'), 0, 0.2, 0, g, false); return g; }
function makeCarrier() { const g = new THREE.Group(); const m = STD('#7fb3d5', { roughness: 0.45 });
  ad(new THREE.BoxGeometry(0.72, 0.62, 0.95), m, 0, 0.31, 0, g); ad(new THREE.BoxGeometry(0.76, 0.08, 0.99), STD('#5a8fb5'), 0, 0.62, 0, g);
  const grT = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#2a2c30'; c.fillRect(0, 0, w, h); c.clearRect(10, 10, w - 20, h - 20); c.fillStyle = '#2a2c30'; for (let x = 10; x < w; x += 18) c.fillRect(x, 0, 5, h); });
  for (const s of [-1, 1]) { const gm = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), new THREE.MeshStandardMaterial({ map: grT, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide })); gm.position.set(s * 0.365, 0.34, 0); gm.rotation.y = HP; gm.userData.noAO = true; g.add(gm); }
  const hatch = new THREE.Mesh(new THREE.CircleGeometry(0.27, 24), new THREE.MeshBasicMaterial({ color: '#141518' })); hatch.rotation.x = -HP; hatch.position.set(0, 0.665, 0.05); g.add(hatch);
  ad(new THREE.TorusGeometry(0.2, 0.03, 6, 14, PI), dkM, 0, 0.66, -0.3, g, false);
  // puppy head (pops up through the top hatch)
  const pup = new THREE.Group(); pup.position.set(0, 0.45, 0.05); g.add(pup); const fur = STD('#d9a066', { roughness: 0.8 }), fur2 = STD('#f3e1c4', { roughness: 0.8 });
  const hd = ad(new THREE.SphereGeometry(0.22, 20, 16), fur, 0, 0.18, 0, pup); const sn = ad(new THREE.SphereGeometry(0.12, 14, 10), fur2, 0, 0.12, 0.17, pup); sn.scale.set(1.1, 0.8, 1); ad(new THREE.SphereGeometry(0.045, 10, 8), blackM, 0, 0.17, 0.28, pup);
  const ears = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.17, 0.32, -0.02); pup.add(e); const em = ad(new THREE.SphereGeometry(0.1, 12, 8), STD('#8a5a30', { roughness: 0.8 }), 0, -0.1, 0, e); em.scale.set(0.5, 1.3, 0.8); e.rotation.z = s * 0.35; ears.push(e); }
  const eyes = []; for (const s of [-1, 1]) { const w = ad(new THREE.SphereGeometry(0.065, 14, 10), whiteM, s * 0.085, 0.25, 0.17, pup); w.scale.z = 0.6; const p = ad(new THREE.SphereGeometry(0.035, 10, 8), blackM, s * 0.085, 0.25, 0.21, pup); p.scale.z = 0.5; eyes.push(w, p); }
  const tongue = ad(new THREE.BoxGeometry(0.08, 0.02, 0.12), STD('#ff6b8a'), 0, 0.03, 0.24, pup); tongue.rotation.x = 0.5;
  Object.assign(g.userData, { pup, ears, tongue }); return g; }
const ITEMS = []; // {g, qr, d, yaw, kind}
{ const R = rng(31); let k = 0;
  const add = (qr, d, kind, g) => { CAR3.add(g); ITEMS.push({ g, qr, d, yaw: (R() - 0.5) * 0.35, kind, seed: k++ }); return ITEMS[ITEMS.length - 1]; };
  add(10.86, 0.5, 'bonk', makeCase('#19a5b5', 0.78, 0.32, 1.02)).yaw = 0.05;
  add(12.9, -1.12, 'carrier', makeCarrier()).yaw = 0;
  for (let q = 14.8; q < PER - 6.5; q += 2.2 + R() * 1.4) { const r = R(); const d = (R() - 0.5) * 1.6; let g;
    if (r < 0.62) g = makeCase(CASEC[Math.floor(R() * CASEC.length)], 0.6 + R() * 0.3, 0.26 + R() * 0.12, 0.78 + R() * 0.32); else if (r < 0.86) g = makeDuffel(CASEC[Math.floor(R() * CASEC.length)], 0.9 + R() * 0.3); else g = makeCase(CASEC[Math.floor(R() * CASEC.length)], 0.5, 0.24, 0.66);
    if (Math.abs(q - 36) < 1.2) g = makeSurf(); add(q, d, 'case', g); } }
ITEMS.forEach(it => it.g.scale.setScalar(it.kind === 'carrier' ? 1.3 : 1.5));
const BONK = ITEMS[0], CARRIER = ITEMS[1];
// clothes flying out of the bonked suitcase
const CLOTHES = []; { const cols = ['#ff4a5a', '#ffd21f', '#ffffff', '#2f9ad6', '#ff7aa8', '#2fb36a']; for (let i = 0; i < 14; i++) { const m = new THREE.Mesh(i % 3 ? new THREE.BoxGeometry(0.22, 0.03, 0.34) : new THREE.CapsuleGeometry(0.05, 0.22, 4, 8), STD(cols[i % 6], { roughness: 0.8 })); m.castShadow = true; scene.add(m); CLOTHES.push(m); } }

// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.skirt) { const sk2 = add(new THREE.CylinderGeometry(0.3, 0.42, 0.45, 20), STD(o.skirt, { roughness: 0.8 }), 0, 0.5, 0, torsoG); }
  if (o.vest) { for (const y of [0.72, 0.95]) { const b = add(new THREE.CylinderGeometry(0.315 * (o.fat || 1), 0.315 * (o.fat || 1), 0.05, 20), STD('#e8f0f2', { metalness: 0.6, roughness: 0.3, emissive: '#666' }), 0, y, 0, torsoG); b.scale.z = 0.86; } }
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), o.skirt ? sk : tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); add(new THREE.SphereGeometry(0.055, 10, 8), sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.hairStyle === 'bun') add(new THREE.SphereGeometry(0.16, 14, 10), hairM, 0, 0.36, -0.14, head); if (o.hairStyle === 'long') { const q = add(new THREE.SphereGeometry(0.34, 18, 14), hairM, 0, -0.16, -0.12, head); q.scale.set(1.05, 1.2, 0.75); }
  if (o.hairStyle === 'curls') for (let i = 0; i < 9; i++) { const a = i / 9 * PI * 2; add(new THREE.SphereGeometry(0.11, 10, 8), hairM, Math.cos(a) * 0.3, 0.17 + 0.06 * Math.sin(a * 3), Math.sin(a) * 0.26 - 0.05, head); }
  if (o.glasses) for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.1, 0.014, 6, 20), blackM, s * 0.125, 0.06, 0.335, head);
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.cap) { const c = STD(o.cap, { roughness: 0.6 }); add(new THREE.CylinderGeometry(0.33, 0.35, 0.2, 24), c, 0, 0.3, 0, head); const v = add(new THREE.BoxGeometry(0.42, 0.03, 0.2), c, 0, 0.21, 0.32, head); v.rotation.x = 0.25; }
  if (o.bag) { const b = add(new THREE.BoxGeometry(0.3, 0.24, 0.12), STD(o.bag, { roughness: 0.6 }), 0, -0.58, 0.05, arms[1]); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function aimArm(u, i, target, maxS = 1.5) { u.g.updateMatrixWorld(true); const a = u.arms[i]; const sh = a.getWorldPosition(V3()); const d = target.clone().sub(sh); const dist = d.length();
  const pq = a.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); const dl = d.applyQuaternion(pq).normalize(); a.quaternion.setFromUnitVectors(V3(0, -1, 0), dl); a.scale.y = clamp(dist / (0.47 * u.s), 0.6, maxS); }
function pose(u, o) {
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk; if (o.walk != null) u.body.position.y += 0.05 * Math.abs(Math.cos(o.walk));
  u.arms.forEach(a => a.scale.set(1, 1, 1)); const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.38 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.07 * sh; b.rotation.z = (i ? -1 : 1) * (o.mood === 'angry' ? -0.35 : 0.05); });
  u.smile.visible = !sh; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * sh, sh ? 1.5 : 0.5, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}
// waiting crowd at the outer rail: [q, d, opts]
const CROWD = [
  [PER - 9, 2.5, { skin: SKIN[4], shirt: '#ffb01f', pants: '#2f4a70', hair: '#b5512a', hairStyle: 'long', seed: 31 }],
  [PER - 13.5, 2.6, { skin: SKIN[3], shirt: '#2fb36a', pants: '#39435a', hair: '#1c1c22', glasses: true, seed: 41 }],
  [Q_C0 + 18.5, 2.5, { skin: SKIN[0], shirt: '#e2453c', pants: '#2b2b33', hair: '#2a1a10', seed: 61, cap: '#2f9ad6' }],
  [Q_C0 + 21.5, 2.6, { skin: SKIN[5], shirt: '#2f9ad6', pants: '#3a3a44', hair: '#e0b040', hairStyle: 'long', seed: 71 }],
  [Q_C0 + 2.0, 2.5, { skin: SKIN[3], shirt: '#ffffff', pants: '#2f4a70', hair: '#111', seed: 81, tache: true }],
  [PER - 22, 2.6, { skin: SKIN[2], shirt: '#8e4ec6', pants: '#2b3d55', hair: '#3a2a1c', seed: 91, glasses: true }],
  [PER - 17.5, 2.5, { skin: SKIN[1], shirt: '#ff7aa8', pants: '#f1e6c8', hair: '#6a3a1a', hairStyle: 'curls', seed: 101 }],
].map(([q, d, o]) => { const u = makePerson(o); HALL.add(u.g); const p = bPos(q, d); u.home = V3(p.x, 0, p.z); u.yaw0 = Math.atan2(-p.b.nx, -p.b.nz); return u; });
// the granny: at the far curve, just behind where the car's rear will be when she grabs
const GP = (() => { const b = beltAt(Q_GRAB); const tan = V3(-b.fx, 0, -b.fz); return { base: V3(b.x + b.nx * (BWH + 0.78) + tan.x * 2.75, 0, b.z + b.nz * (BWH + 0.78) + tan.z * 2.75), n: V3(b.nx, 0, b.nz), tan, yaw: Math.atan2(-b.nx, -b.nz) }; })();
const GRAN = makePerson({ skin: SKIN[1], shirt: '#c2185b', pants: '#5a4a6a', skirt: '#8e4ec6', hair: '#e8e8ee', brow: '#a0a0aa', hairStyle: 'bun', glasses: true, seed: 7, s: 1.08, bag: '#f0c030' });
// her sun hat (worn, later on the car)
const HAT = new THREE.Group(); scene.add(HAT); { const hm = STD('#f3dc8a', { roughness: 0.85 }); ad(cyl(0.62, 0.035, 28), hm, 0, 0, 0, HAT); ad(cyl(0.3, 0.26, 24, 0.34), hm, 0, 0.14, 0, HAT); ad(cyl(0.345, 0.08, 24), STD('#e2453c'), 0, 0.06, 0, HAT); const fl = ad(new THREE.SphereGeometry(0.09, 10, 8), STD('#ff7aa8'), 0.3, 0.1, 0.12, HAT); }
const BOY = makePerson({ skin: SKIN[0], shirt: '#ff7a1a', pants: '#2f4a70', hair: '#c26a2a', seed: 19, s: 0.64 });
const MAN = makePerson({ skin: SKIN[2], shirt: '#ff8a00', pants: '#1e2a44', hair: '#3a2a1c', cap: '#1e3a6a', seed: 23, vest: true, tache: true }); CHUTE.add(MAN.g);
const CHEER = [[ARCHX - 1.6, EXZ + 4.6, { skin: SKIN[4], shirt: '#2f6db0', pants: '#2b2b33', hair: '#2a1a10', seed: 131 }], [ARCHX - 1.6, EXZ - 4.6, { skin: SKIN[3], shirt: '#f0c030', pants: '#39435a', hair: '#111', hairStyle: 'curls', seed: 141 }]]
  .map(([x, z, o]) => { const u = makePerson(o); HALL.add(u.g); u.home = V3(x, 0, z); return u; });
// luggage trolley for the boy to stand on
const TROL = new THREE.Group(); HALL.add(TROL); { ad(new THREE.BoxGeometry(0.7, 0.06, 1.1), steelM, 0, 0.3, 0, TROL); for (const [x, z] of [[-0.3, -0.45], [0.3, -0.45], [-0.3, 0.45], [0.3, 0.45]]) ad(new THREE.SphereGeometry(0.08, 8, 6), dkM, x, 0.1, z, TROL); for (const x of [-0.32, 0.32]) ad(cyl(0.025, 1.0, 8), steelM, x, 0.8, 0.55, TROL); ad(cyl(0.03, 0.7, 8), STD('#e2453c'), 0, 1.3, 0.55, TROL).rotation.z = HP; }

// ---------------- granny's hallway (far set) ----------------
const HWG = new THREE.Group(); HWG.position.x = DX; scene.add(HWG);
const HWZ = -3.2; // back wall
{ const plT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#b07a4a'; g.fillRect(0, 0, w, h); const R = rng(4); for (let y = 0; y < h; y += 64) { g.fillStyle = `rgba(80,45,20,${0.15 + R() * 0.15})`; g.fillRect(0, y, w, 3); for (let x = (y / 64 % 2) * 180; x < w; x += 360) g.fillRect(x, y, 3, 64); for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(90,55,25,${R() * 0.12})`; g.fillRect(R() * w, y + R() * 60, 40 + R() * 80, 2); } } }, true);
  HWG.add(plane(-12, 12, -6, 12, L('#ffffff', { map: plT }), 0, 4));
  const wpT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#f6e6c8'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { g.fillStyle = 'rgba(200,120,110,0.25)'; g.fillRect(x, 0, 14, h); } for (let y = 32; y < h; y += 96) for (let x = 32; x < w; x += 64) { g.fillStyle = '#e57a8a'; g.beginPath(); g.arc(x + ((y / 96) % 2) * 32, y, 10, 0, PI * 2); g.fill(); g.fillStyle = '#6aa86a'; g.fillRect(x - 2 + ((y / 96) % 2) * 32, y + 8, 4, 14); } }, true);
  const wpM = STD('#ffffff', { map: wpT, roughness: 0.9 }); wpM.map.repeat.set(4, 2);
  const bw = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), wpM); bw.position.set(0, 3.5, HWZ); bw.receiveShadow = true; HWG.add(bw);
  const lw = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), wpM); lw.position.set(-3.6, 3.5, 1.8); lw.rotation.y = HP; lw.receiveShadow = true; HWG.add(lw);
  ad(new THREE.BoxGeometry(14, 0.22, 0.05), STD('#7a4a2a'), 0, 0.11, HWZ + 0.03, HWG); ad(new THREE.BoxGeometry(0.05, 0.22, 10), STD('#7a4a2a'), -3.57, 0.11, 1.8, HWG);
  // front door with a little window
  const dr = ad(new THREE.BoxGeometry(1.3, 2.4, 0.08), STD('#2e6d4f', { roughness: 0.5 }), 2.6, 1.2, HWZ + 0.05, HWG); ad(new THREE.SphereGeometry(0.05, 8, 6), STD('#f2c443', { metalness: 0.8 }), 2.1, 1.15, HWZ + 0.12, HWG); const dw = new THREE.Mesh(new THREE.CircleGeometry(0.22, 20), new THREE.MeshBasicMaterial({ color: '#cfe8ff' })); dw.position.set(2.6, 1.9, HWZ + 0.1); HWG.add(dw);
  // framed pictures + doily sign
  const fr = (x, y, w, h, draw) => { ad(new THREE.BoxGeometry(w + 0.12, h + 0.12, 0.05), STD('#c9a227', { metalness: 0.5, roughness: 0.4 }), x, y, HWZ + 0.03, HWG, false); const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), L('#fff', { map: canvasTex(256, 256 * h / w, draw) })); m.position.set(x, y, HWZ + 0.06); HWG.add(m); };
  fr(1.2, 3.6, 0.9, 0.7, (g, w, h) => { g.fillStyle = '#fff8e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c2185b'; g.font = '900 44px Inter'; g.textAlign = 'center'; g.fillText('HOME', w / 2, h * 0.42); g.fillText('SWEET HOME', w / 2, h * 0.78, w - 10); });
  fr(-2.4, 3.3, 0.7, 0.9, (g, w, h) => { g.fillStyle = '#9fd3f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2d06b'; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = '#ffe066'; g.beginPath(); g.arc(w * 0.7, h * 0.28, 28, 0, PI * 2); g.fill(); });
  // little table with a phone + doormat
  ad(new THREE.BoxGeometry(0.9, 0.06, 0.5), STD('#8a5a30'), 3.0, 0.85, HWZ + 0.4, HWG); for (const [x, z] of [[-0.38, -0.18], [0.38, -0.18], [-0.38, 0.18], [0.38, 0.18]]) ad(cyl(0.03, 0.82, 6), STD('#6a4020'), 3.0 + x, 0.42, HWZ + 0.4 + z, HWG);
  ad(new THREE.BoxGeometry(0.35, 0.12, 0.22), STD('#e2453c'), 3.0, 0.94, HWZ + 0.4, HWG);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.8), L('#fff', { map: txt(512, 300, '#a0703a', '#4a2a10', ['WELCOME'], 900, 0.5), ...ofs(2) })); mat.rotation.x = -HP; mat.position.set(2.6, 0.02, HWZ + 1.0); HWG.add(mat);
  const lamp = new THREE.PointLight('#ffe2b0', 9, 14, 1.2); lamp.position.set(1, 4.6, 2.5); HWG.add(lamp);
  ad(new THREE.SphereGeometry(0.28, 14, 10), new THREE.MeshBasicMaterial({ color: '#fff1c8' }), 1, 5.0, 0.5, HWG, false); }
// the cat on the mat
const CAT = new THREE.Group(); HWG.add(CAT); CAT.position.set(2.4, 0, HWZ + 1.05); { const cm = STD('#2a2a30', { roughness: 0.8 }); const b = ad(new THREE.SphereGeometry(0.28, 16, 12), cm, 0, 0.26, 0, CAT); b.scale.set(1, 0.8, 1.3); ad(new THREE.SphereGeometry(0.2, 16, 12), cm, 0, 0.5, 0.3, CAT); for (const s of [-1, 1]) { const e = ad(new THREE.ConeGeometry(0.07, 0.14, 8), cm, s * 0.1, 0.7, 0.3, CAT); const w = ad(new THREE.SphereGeometry(0.05, 10, 8), STD('#e8f060'), s * 0.075, 0.53, 0.47, CAT); const p = ad(new THREE.SphereGeometry(0.022, 8, 6), blackM, s * 0.075, 0.53, 0.51, CAT); }
  const tl = ad(new THREE.CapsuleGeometry(0.04, 0.5, 4, 8), cm, 0.25, 0.25, -0.35, CAT); tl.rotation.z = 0.8; }
CAT.rotation.y = -0.6;

// ---------------- hero ----------------
const hero = makeCar('#d3101c'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.45, metalness: 0.05, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.25 }); hero.userData.body.color.set('#cf0f1b');
// telescopic aerial that becomes a suitcase handle (rear roof)
const AER = new THREE.Group(); HB.add(AER); AER.position.set(0, 1.6, 0.52); const AERS = [];
{ for (let i = 0; i < 3; i++) { const m = ad(cyl(0.028 - i * 0.006, 1, 8), STD('#1d1f24', { metalness: 0.6, roughness: 0.3 }), 0, 0, 0, AER, false); AERS.push(m); } ad(cyl(0.05, 0.04, 10), dkM, 0, 0.02, 0, AER, false); }
const GRIP = new THREE.Group(); AER.add(GRIP); { const gm = ad(new THREE.CapsuleGeometry(0.05, 0.36, 4, 10), STD('#111216', { roughness: 0.7 }), 0, 0, 0, GRIP, false); gm.rotation.z = HP; }
function setAerial(k, grip, fold = 0) { AER.rotation.x = 1.62 * fold; const L_ = 0.22 + 1.45 * k; AERS.forEach((m, i) => { const seg = L_ * (0.42 - i * 0.04); const y0 = i * L_ * 0.3; m.scale.set(1, Math.max(0.01, seg), 1); m.position.y = y0 + seg / 2; }); GRIP.position.y = L_; GRIP.scale.setScalar(Math.max(0.01, grip)); GRIP.visible = grip > 0.02; return L_; }
// hazard halos
const HAZ = []; for (const [x, y, z] of [[-0.82, 0.78, -2.3], [0.82, 0.78, -2.3], [-0.78, 0.86, 2.34], [0.78, 0.86, 2.34], [-1.08, 1.04, -0.72], [1.08, 1.04, -0.72]]) { const s = spr('#ffae1a', 0.55, HB, 0, true); s.position.set(x, y, z); HAZ.push(s); }
// PRIORITY tag on the left mirror
const TAG = new THREE.Group(); scene.add(TAG); const TAGI = new THREE.Group(); TAG.add(TAGI);
{ const tT = canvasTex(256, 448, (g, w, h) => { g.fillStyle = '#ff6a00'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 26); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, 48, 18, 0, PI * 2); g.fill(); g.fillStyle = '#111'; g.fillRect(16, 96, w - 32, 6); g.fillRect(16, h - 70, w - 32, 6);
    g.save(); g.translate(w / 2, h / 2 + 30); g.rotate(-HP); g.fillStyle = '#fff'; g.font = '900 78px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PRIORITY', 0, 0, 300); g.restore(); });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.52), L('#fff', { map: tT })); m.position.set(0, -0.36, s * 0.006); if (s < 0) m.rotation.y = PI; TAGI.add(m); }
  ad(new THREE.BoxGeometry(0.02, 0.12, 0.012), STD('#ff6a00'), 0, -0.06, 0, TAGI, false); }

// ---------------- bursts ----------------
const BURSTS = makeBursts([{ p: [0, 0.6, 0], t0: -9, n: 1, col: '#fff', size: 0.1, spread: 0.1, up: 0, life: 0.1, op: 0 }]);
const CONF = []; { const cols = ['#ff4a5a', '#ffd21f', '#2f9ad6', '#2fb36a', '#ffffff', '#ff7aa8']; for (let i = 0; i < 40; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.09), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.userData.noAO = true; scene.add(m); CONF.push(m); } }

// ---------------- hero pose ----------------
const _e = new THREE.Euler(), _q = new THREE.Quaternion();
// granny phase helpers (wrong branch)
const yank = t => ease(clamp((t - tMine + 0.05) / 0.5)), tilt = t => ease(clamp((t - tWheels + 0.15) / 0.45)) * 0.3, walkD = t => { const a = t - tWheels + 0.1; return a <= 0 ? 0 : 1.3 * a * a / (a + 0.4) + 3.2 * Math.max(0, a - 0.4); };
const EXIT_PATH = (() => { // right branch: quarter turn off the belt through the gate, then straight along the channel
  const x0 = -RC - LAT, z0 = Z_STOP, rT = 3.0, cx = x0 - rT, cz = z0; const arc = PI / 2 * rT; return s => { if (s <= 0) return { x: x0, z: z0 + s, h: PI }; if (s < arc) { const a = s / rT; return { x: cx + rT * Math.cos(a), z: cz + rT * Math.sin(a), h: PI - a }; } return { x: cx - (s - arc), z: cz + rT, h: HP }; }; })();
const EXIT_LEN = (-RC - LAT - 3.0) - (-19.8) + PI / 2 * 3.0;
const exitS = t => { const a = clamp((t - (tFirst - 0.25)) / 2.6); return EXIT_LEN * (a < 0.5 ? 2 * a * a : 1 - Math.pow(-2 * a + 2, 2) / 2); };
function heroPose(t) { // -> {p, h, pitch, spin, belt}
  const right = isRight(t);
  if (!right && t >= tCutHome) { return { p: V3(DX - 0.6, 2.42, HWZ + 0.25), h: 0, pitch: HP, spin: 0, set: 'home' }; }
  if (!right && t < tStopIn) { const z = driveZ(t); return { p: V3(RC + LAT, 0.06, z), h: 0, pitch: 0, spin: -(Z_START - z) / 0.34 }; }
  if (right && t > tFirst - 0.3) { const e = EXIT_PATH(exitS(t)); return { p: V3(e.x, 0.06, e.z), h: e.h, pitch: 0, spin: -exitS(t) / 0.34 }; }
  if (right || t < tMine - 0.05) { const q = carQ(t), p = bPos(q, LAT); return { p: V3(p.x, 0.06, p.z), h: p.h, pitch: 0, spin: right ? 0 : -relW(t) / 0.34, q }; }
  // wrong: yanked off the belt, tilted onto its rear wheels and wheeled away by the granny
  const b = beltAt(Q_GRAB), yk = yank(t); const d = lerp(LAT, BWH + 0.95, yk), hop = 0.55 * Math.sin(PI * yk);
  const c0 = V3(b.x + b.nx * d, 0.06 + hop, b.z + b.nz * d); const h = Math.atan2(-b.fx, -b.fz); const th = tilt(t), wd = walkD(t);
  // rear wheel contact (car local (0,0,1.38)) stays on the ground while tilting, then moves along the tangent (+rear direction)
  const tan = V3(-b.fx, 0, -b.fz); const W0 = V3(c0.x + tan.x * 1.38, c0.y, c0.z + tan.z * 1.38).addScaledVector(tan, wd);
  _e.set(th, h, 0, 'YXZ'); const off = V3(0, 0, 1.38).applyEuler(_e); const p = W0.clone().sub(off);
  return { p, h, pitch: th, spin: -wd / 0.34, W0 };
}

// ---------------- camera ----------------
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
let HPc = V3(), HHc = 0;
const A = (p, l, fov = 46) => () => [V3(...p), V3(...l), fov];
const CF = (o, lk, fov = 46) => () => { const fx = -Math.sin(HHc), fz = -Math.cos(HHc), xx = -fz, xz = fx; // forward, car local +x
  return [V3(HPc.x + xx * o[0] - fx * o[2], o[1], HPc.z + xz * o[0] - fz * o[2]), V3(HPc.x + xx * lk[0] - fx * lk[2], lk[1], HPc.z + xz * lk[0] - fz * lk[2]), fov]; };
const LK = (p, fov = 46, dy = 0.9) => () => [V3(...p), V3(HPc.x, dy, HPc.z), fov];
const HMc = (p, l, fov = 46) => A([p[0] + DX, p[1], p[2]], [l[0] + DX, l[1], l[2]], fov);
const GRc = (o, lk, fov) => () => { const b = GP; const P = V3(b.base.x, 0, b.base.z); return [P.clone().add(V3(o[0], o[1], o[2])), P.clone().add(V3(lk[0], lk[1], lk[2])), fov]; };
const BEH = [[2.4, 4.4, 10.5], [-0.1, 1.0, -2.5], 46];
const camKeys = [
  [0.0, CF([2.6, 4.6, 12.5], [-0.8, 1.1, -9], 48)], [tThen - 0.14, CF([2.3, 4.3, 11.2], [-0.8, 1.0, -9], 48)],
  ...cut(tThen - 0.1, A([5.0, 10.8, 31], [2.6, 0, -6], 54)), [tIts - 0.14, A([4.8, 10.4, 29], [2.6, 0, -6], 54)],
  ...cut(tIts - 0.1, CF([6.0, 5.2, -10.5], [0.3, 0.6, -1.4], 46)), [tWhat - 0.14, CF([5.6, 5.0, -9.8], [0.3, 0.6, -1.4], 46)],
  ...cut(tWhat - 0.1, CF(...BEH)), [tQ1, CF([2.3, 4.3, 10.2], BEH[1], 46)], [tBonk - 0.42, CF([2.2, 4.0, 9.6], BEH[1], 46)],
  ...cut(tBonk - 0.38, CF([3.4, 1.9, -9.5], [0.2, 0.8, 0], 40)), [tSpeeds - 0.14, CF([3.6, 2.0, -10.0], [0.2, 0.8, 0], 40)],
  ...cut(tSpeeds - 0.1, GRc([-3.0, 6.0, 9.5], [-0.4, 0.9, 0.4], 42)), [tMine - 0.1, GRc([-2.9, 5.8, 9.0], [0.1, 0.8, 0.5], 42)], [tPulls - 0.14, GRc([-2.8, 5.7, 8.8], [-0.2, 0.8, 0.4], 42)],
  ...cut(tPulls - 0.1, GRc([-1.1, 5.4, 12.6], [-1.1, 1.1, -0.4], 50)), [tWheels - 0.14, GRc([-1.0, 5.3, 12.2], [-1.0, 1.1, -0.4], 50)],
  ...cut(tWheels - 0.1, () => { const m = HPc.clone().add(GRAN.g.position).multiplyScalar(0.5); return [V3(m.x + 0.6, 4.6, m.z + 12.5), V3(m.x + 0.2, 1.2, m.z), 46]; }), [tCutHome - 0.04, () => { const m = HPc.clone().add(GRAN.g.position).multiplyScalar(0.5); return [V3(m.x + 0.6, 4.6, m.z + 12.5), V3(m.x + 0.2, 1.2, m.z), 46]; }],
  ...cut(tCutHome, HMc([4.4, 3.1, 9.0], [-0.4, 2.5, -1.4], 52)), [tRew0, HMc([4.1, 3.05, 8.5], [-0.4, 2.5, -1.4], 52)],
  ...cut(tRew1, CF(...BEH)), [tEng - 0.14, CF([2.2, 4.2, 10.0], BEH[1], 46)],
  ...cut(tEng - 0.1, CF([3.6, 2.2, -7.0], [0.0, 0.9, 0.0], 40)), [tR3 - 0.04, CF([3.4, 2.15, -6.6], [0.0, 0.9, 0.0], 40)],
  ...cut(tR3, LK([3.0, 9.8, -2.5], 48, 0.4)), [tR4 - 0.04, LK([2.6, 9.6, -3.0], 48, 0.4)],
  ...cut(tR4, CF([-4.6, 3.5, 6.0], [0.0, 0.8, -1.2], 44)), [tBoy - 0.24, CF([-4.4, 3.4, 5.6], [0.0, 0.8, -1.2], 44)],
  ...cut(tBoy - 0.2, CF([-3.4, 3.9, -4.0], [2.6, 1.3, -1.0], 42)), [tR5 - 0.04, CF([-3.4, 3.9, -3.8], [2.6, 1.3, -1.0], 42)],
  ...cut(tR5, A([-9.6, 3.9, Z_STOP + 10.5], [-4.6, 1.3, Z_STOP + 0.2], 40)), [tSticks - 0.14, A([-9.4, 3.8, Z_STOP + 10.2], [-4.6, 1.3, Z_STOP + 0.2], 40)],
  ...cut(tSticks - 0.1, A([-4.4, 3.3, Z_STOP + 5.8], [-4.75, 1.2, Z_STOP + 0.6], 42)), [tR6 - 0.04, A([-4.4, 3.25, Z_STOP + 5.5], [-4.75, 1.2, Z_STOP + 0.6], 42)],
  ...cut(tR6, A([-9.8, 4.0, Z_STOP + 10.8], [-5.8, 0.9, Z_STOP + 0.4], 42)), [tFirst - 0.14, A([-9.6, 3.9, Z_STOP + 10.5], [-5.8, 0.9, Z_STOP + 0.6], 42)],
  ...cut(tFirst - 0.1, A([-23.3, 2.1, EXZ + 0.8], [-8.0, 2.3, EXZ - 0.9], 50)), [tR7 - 0.04, A([-23.3, 2.1, EXZ + 0.8], [-12.0, 2.1, EXZ - 0.3], 50)],
  ...cut(tR7, LK([-19.8 - 4.6, 2.4, EXZ + 5.8], 44, 1.45)), [tOutro, LK([-19.8 - 4.3, 2.35, EXZ + 5.4], 44, 1.45)], [TOTAL, LK([-19.8 - 4.0, 2.3, EXZ + 5.0], 44, 1.45)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36 }); sun.shadow.camera.updateProjectionMatrix();
const BG0 = new THREE.Color('#bcd9f0');

// ---------------- update ----------------
let screen = {}; const HW_ = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
function update(t) {
  gt = t; const right = isRight(t); const home = !right && t >= tCutHome;
  HALL.visible = !home; HWG.visible = home; scene.background.copy(BG0);
  const B = beltB(t); beltT.offset.x = -B / 0.6;
  const speedy = !right && t > tSpeeds - 0.1 ? ramp(t, tSpeeds - 0.1, tSpeeds + 0.6) : 0;
  // hero
  const hp = heroPose(t); HPc.copy(hp.p); HHc = hp.h;
  hero.position.copy(hp.p); hero.rotation.set(hp.pitch, hp.h, 0, 'YXZ'); hero.userData.wheels.forEach(w => w.rotation.x = hp.spin || 0);
  const honk = !right && t > tHonk - 0.05 && t < tHonk + 0.5; const idle = (!right && t < tGrab) || (right && t < tEng) || (right && t > tFirst - 0.6) ? 0.008 * Math.sin(t * 40) : 0;
  HB.position.y = idle + (honk ? 0.05 * Math.abs(Math.sin((t - tHonk) * 15)) : 0); HB.rotation.set(0, 0, 0);
  if (!right && t > tBonk - 0.05 && t < tBonk + 0.5) HB.rotation.x = 0.05 * Math.sin((t - tBonk) * 18) * Math.exp(-(t - tBonk) * 4);
  if (!right && t > tGrab && t < tMine) HB.rotation.z = 0.03 * Math.sin((t - tGrab) * 22);
  hero.userData.hl.emissiveIntensity = right && t > tEng + 0.1 && t < tFirst - 0.6 ? 0.08 : 0.6; hero.updateMatrixWorld(true);
  const hz = right && t > tHaz && t < tFirst - 0.4; blink(hero, t, hz, hz); const on = hz && Math.floor(t * 2.6) % 2 === 0; HAZ.forEach(s => s.material.opacity = on ? 0.85 : 0);
  // aerial / handle
  { let k = 0, gr = 0, fo = 0; if (home) { k = 0.5; gr = 1; } else if (!right) { k = ramp(t, tPulls, tAerial + 0.3); fo = ease(clamp((t - tAerial - 0.55) / 0.8)); gr = back(clamp((t - tAerial - 0.9) / 0.4)); } setAerial(k, gr, fo); }
  // belt items
  ITEMS.forEach((it, i) => { let qr = it.qr, d = it.d, yaw = it.yaw, y = 0.06;
    if (right) { if (it === BONK) qr += 1.6 * ease(clamp((t - tRoom + 0.4) / 0.7)); if (it === CARRIER) qr -= 6.6 * ease(clamp((t - tPuppy + 0.45) / 0.9)) * (1 - ease(clamp((t - tR5) / 0.9))); if (it.kind === 'case') qr += 0.35 * Math.sin(it.seed) * ease(clamp((t - tRoom + 0.3) / 0.7)); }
    if (!right) y += speedy * 0.07 * Math.abs(Math.sin(t * 11 + it.seed * 2.1));
    if (it === BONK && !right && t > tBonk) { // knocked off the belt, tumbling outward onto the floor
      const p0 = bPos(qr + BW(tBonk), d), a = t - tBonk, k = Math.min(a, 0.95); const n = V3(p0.b.nx, 0, p0.b.nz), f = V3(p0.b.fx, 0, p0.b.fz);
      const x = p0.x + n.x * 3.4 * k + f.x * 2.2 * k, z = p0.z + n.z * 3.4 * k + f.z * 2.2 * k, yy = Math.max(0.0, 0.06 + 3.2 * k - 6.5 * k * k); it.g.position.set(x, yy, z); it.g.rotation.set(Math.min(a, 0.95) * 5.0, p0.h + 0.9 * Math.min(a, 0.95), 0.0); return; }
    const p = bPos(qr + B, d); it.g.position.set(p.x, y, p.z); it.g.rotation.set(0, p.h + yaw, 0); });
  { const u = CARRIER.g.userData; const up = right ? ramp(t, tPuppy - 0.1, tPuppy + 0.35) * (1 - ramp(t, tR5 + 0.5, tR5 + 1.0)) : 0; const bark = right ? Math.max(shakeAt(t, tBarks, 1, 0.35), shakeAt(t, tBarks + 0.33, 1, 0.35)) : 0;
    u.pup.position.y = lerp(0.2, 0.72, up) + 0.05 * bark; u.pup.visible = up > 0.01; u.pup.rotation.set(-0.25 * bark, -1.2 * up, 0); u.pup.scale.setScalar(1 + 0.15 * bark); u.tongue.visible = bark > 0.05 || (right && t > tBarks + 0.6); u.ears.forEach((e, i) => e.rotation.z = (i ? 1 : -1) * (0.35 + 0.5 * bark)); }
  CLOTHES.forEach((m, i) => { const a = t - tBonk - 0.1; m.visible = !right && !home && a > 0; if (!m.visible) return; const p0 = bPos(BONK.qr + BW(tBonk), BONK.d); const r1 = hash(i * 7), r2 = hash(i * 13 + 5), r3 = hash(i * 3 + 11); const k = Math.min(a, 1.6);
    m.position.set(p0.x + (p0.b.nx * (2 + r1 * 3) + (r3 - 0.5) * 3) * k, Math.max(0.03, 1.0 + (3 + r2 * 3) * k - 4.2 * k * k), p0.z + (p0.b.nz * (2 + r1 * 3) + (r2 - 0.5) * 3) * k); m.rotation.set(k * (3 + r1 * 6), k * (2 + r2 * 4), k * r3 * 5); });
  // crowd
  CROWD.forEach((u, i) => { const shock = !right && t > tSpeeds && t < tCutHome; const wave = right && t > tOut - 0.3 ? ramp(t, tOut - 0.3, tOut + 0.2) : 0; const sw = Math.sin(t * 9 + i);
    pose(u, { pos: u.home, yaw: u.yaw0, armL: [0.2 + 2.4 * wave, 0.3 + 0.5 * wave + 0.2 * sw * wave], armR: [0.2 + 2.4 * wave, 0.3 + 0.5 * wave - 0.2 * sw * wave], mood: shock ? 'shock' : 'happy', look: 0.25 * Math.sin(t * 0.7 + i * 2) * (1 - wave) }); });
  CHEER.forEach((u, i) => { const vis = right && t > tR6; u.g.visible = vis; if (!vis) return; const c = ramp(t, tFirst + 0.6, tOut + 0.3), sw = Math.sin(t * 10 + i * 2); pose(u, { pos: u.home, yaw: i ? 0.5 : PI - 0.5, armL: [0.2 + 2.5 * c, 0.4 + 0.3 * sw * c], armR: [0.2 + 2.5 * c, 0.4 - 0.3 * sw * c], mood: 'happy', squash: 1 + 0.04 * sw * c }); });
  // granny
  { const P = GP.base.clone(); const o = { pos: P, yaw: GP.yaw, mood: 'happy', armL: [0.18, 0.1], armR: [0.18, 0.1], look: 0 };
    if (home) { o.pos = V3(DX + 0.9, 0, HWZ + 1.7); o.yaw = -0.5; const hg = ramp(t, tHallway - 0.6, tHallway - 0.1) * (1 - ramp(t, tHallway + 0.3, tHallway + 0.7)); o.armR = [0.2 + 1.9 * hg, 0.4 + 1.0 * hg]; o.armL = [0.2, 0.2]; o.look = -0.4; o.nod = -0.1; o.squash = 1 + 0.03 * Math.sin(t * 6); }
    else if (!right && t > tGranny - 0.4) {
      const reach = ramp(t, tGrab - 0.35, tGrab); const yk = yank(t); o.mood = t < tMine + 0.5 ? 'angry' : 'happy'; o.tilt = 0.35 * reach * (1 - yk) - 0.12 * yk * (1 - ramp(t, tMine + 0.5, tMine + 0.9)); o.armL = [0.3, 1.3 * reach]; o.armR = [0.3, 1.3 * reach];
      o.pos = P.clone().addScaledVector(GP.n, 0.5 * yk);
      const b = beltAt(Q_GRAB), c0 = V3(b.x + b.nx * (BWH + 0.95), 0, b.z + b.nz * (BWH + 0.95)); const n = GP.n, tan = GP.tan;
      const S1 = c0.clone().addScaledVector(n, 1.45).addScaledVector(tan, 0.75), S2 = c0.clone().addScaledVector(tan, 3.05), yawN = Math.atan2(-n.x, -n.z), yawT = Math.atan2(-tan.x, -tan.z), yawF = Math.atan2(tan.x, tan.z);
      if (t > tPulls - 0.35) { const k = ease(clamp((t - tPulls + 0.35) / 0.45)); o.pos = o.pos.clone().lerp(S1, k); o.yaw = lerp(GP.yaw, yawN, k); o.tilt = 0; o.walk = k < 1 ? k * 6 : null; o.aimR = 'base'; o.armL = [0.5, -0.3]; }
      if (t > tAerial + 0.35) { const k = ease(clamp((t - tAerial - 0.35) / 0.75)); o.pos = S1.clone().lerp(S2, k); o.yaw = lerp(yawN, yawT, k); o.walk = k < 1 ? k * 9 : null; o.aimR = k > 0.8 ? 'grip' : null; o.armR = [0.2, 0.3]; }
      if (t > tWheels - 0.3) { const k = ease(clamp((t - tWheels + 0.3) / 0.3)); o.yaw = lerp(yawT, yawF, k); o.aimR = 'grip'; o.walk = walkD(t) * 2.6; o.armL = [0.2, 0.9 * Math.sin(walkD(t) * 2.6)]; o.tilt = 0.1 * k; o.follow = k; }
        } else if (right) { const pass = carQ(t) > Q_GRAB - 5 && carQ(t) < Q_GRAB + 6; const w = pass ? 1 : 0; const sw = Math.sin(t * 9); o.armR = [0.2 + 2.3 * w + 0.3 * sw * w, 0.5]; o.look = 0.3 * Math.sin(t); }
    pose(GRAN, o); GRAN.g.visible = true;
    if (o.follow) { const G = GRIP.getWorldPosition(V3()); const tgt = V3(G.x, 0, G.z).addScaledVector(GP.tan, 0.62); GRAN.g.position.lerp(tgt, o.follow); }
    if (o.aimR) { const tg = o.aimR === 'grip' ? GRIP.getWorldPosition(V3()) : AER.localToWorld(V3(0, 0.15, 0)); aimArm(GRAN, 1, tg, 1.7); }
    // hat: on her head, in the hallway it ends up on the handle grip
    GRAN.g.updateMatrixWorld(true); const hv = GRAN.head.localToWorld(V3(0, 0.33, -0.02));
    if (home && t > tHallway - 0.15) { const grip = GRIP.getWorldPosition(V3()); const u = ease(clamp((t - tHallway + 0.15) / 0.45)); HAT.position.copy(hv.lerp(grip.add(V3(0, 0.1, 0.05)), u)); HAT.position.y += 0.4 * Math.sin(PI * u); HAT.rotation.set(0.15 * (1 - u), 0, 0.3 * u); }
    else { HAT.position.copy(hv); HAT.quaternion.copy(GRAN.head.getWorldQuaternion(new THREE.Quaternion())); }
  }
  // boy on his luggage trolley (right branch)
  { const qb = qR(tBoy) + 1.0, pb = bPos(qb, BWH + 1.0); TROL.position.set(pb.x, 0, pb.z); TROL.rotation.y = pb.h; const wv = right ? ramp(t, tBoy - 0.1, tWaves) : 0, sw = Math.sin(t * 10);
    pose(BOY, { pos: V3(pb.x, 0.33, pb.z), yaw: Math.atan2(-pb.b.nx, -pb.b.nz) + 0.4, armR: [0.2 + 2.6 * wv + 0.35 * sw * wv, 0.4], armL: [0.2, 0.2], mood: 'happy', squash: 1 + 0.05 * sw * wv }); }
  // baggage man in the chute
  { const pop = right ? back(clamp((t - tPops + 0.1) / 0.45)) : 0, give = right ? ramp(t, tSticks - 0.1, tTag + 0.1) : 0, wave = right ? ramp(t, tGate - 0.2, tGate + 0.3) : 0;
    MAN.g.visible = right && t > tPops - 0.25 && t < tOutro + 3; const ox = lerp(1.5, 0.05, pop); // local to CHUTE (front face at FX)
    pose(MAN, { pos: V3(FX + ox + 0.35, 0.55, FZ + 0.05), yaw: -HP, tilt: 0.5 * pop, armR: [0.15 + 0.35 * give, 0.4 + 1.2 * pop + 0.2 * give], armL: [0.15 + 2.2 * wave, 0.4 + 0.6 * pop], mood: 'happy', nod: -0.35 * pop, look: -0.2 * give });
    FLAPS.forEach((f, i) => { const zc = -0.7 + i * 0.2; const near = Math.exp(-((zc - 0.05) ** 2) / 0.18); f.position.z = zc + Math.sign(zc - 0.05 || 1) * 0.42 * clamp(pop, 0, 1) * near; f.rotation.z = -0.25 * pop * near - 0.05 * Math.sin(t * 3 + i) * pop; f.rotation.x = Math.sign(zc - 0.05 || 1) * 0.3 * pop * near; }); }
  // tag: in the man's hand, then on the mirror (swinging)
  { const vis = right && t > tPops + 0.1; TAG.visible = vis; if (vis) { const onM = t > tTag; const mir = HW_(-1.0, 0.98, -0.72);
      if (!onM) { MAN.g.updateMatrixWorld(true); const hand = MAN.arms[1].userData.hand.getWorldPosition(V3()); TAG.position.copy(hand); TAG.rotation.set(0, hero.rotation.y + HP, 0.2); }
      else { const a = t - tTag; TAG.position.copy(mir); TAG.rotation.set(0, hero.rotation.y + 0.6, 0); TAGI.rotation.set(0.5 * Math.sin(a * 5.5) * Math.exp(-a * 0.9) + (t > tFirst - 0.2 ? 0.25 * Math.sin((t - tFirst) * 4) * Math.exp(-(t - tFirst) * 0.5) : 0), 0, 0.3 * Math.sin(a * 4.2) * Math.exp(-a * 1.1)); }
      TAG.scale.setScalar(1.3 * (1 + 0.25 * shakeAt(t, tPrio, 1, 0.4))); } }
  // gate
  { const op = right ? ease(clamp((t - tOpens + 0.1) / 0.7)) : 0; GATE.forEach(g => { g.rotation.y = -g.userData.dir * HP * 0.95 * op; }); }
  CONF.forEach((m, i) => { const a = t - (tOut - 0.1); m.visible = right && a > 0 && a < 3.5; if (m.visible) { const r = hash(i + 3), q = hash(i + 50); const R0 = HW_(0, 2.4, 0); m.position.set(R0.x + (r - 0.5) * 4 * Math.min(1, a * 2), R0.y + 2.4 * Math.min(1, a * 3) - 1.0 * a * a + 0.8, R0.z + (q - 0.5) * 4 * Math.min(1, a * 2)); m.rotation.set(t * 5 + i, t * 3 + i, 0); } });
  BURSTS.update(-9);
  // camera + light
  const cc = cam(t);
  camera.fov = cc.fov * (right ? punch(t, tHaz + 0.1, 0.05) * punch(t, tPrio + 0.1, 0.07) * punch(t, tFirst + 0.2, 0.05) * punch(t, tPassed + 0.1, 0.06) : punch(t, tCarou, 0.06) * punch(t, tHonk, 0.05) * punch(t, tBonk, 0.09) * punch(t, tGrab, 0.08) * punch(t, tMine + 0.05, 0.07) * punch(t, tHallway, 0.06)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tPops, 0.06, 0.4) : shakeAt(t, tBonk, 0.18, 0.5) + shakeAt(t, tGrab, 0.12, 0.4) + shakeAt(t, tMine + 0.05, 0.15, 0.4);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.08 * Math.sin(phs) + sk * Math.sin(t * 61), 0.05 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = home ? V3(DX, 1, 0) : V3(clamp(cc.l.x, -14, 14), 1, clamp(cc.l.z, -20, 30)); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  setFocus(cc.p.distanceTo(cc.l), 0);
  screen = { car: project(HW_(0, 2.0, 0)), gran: project(GRAN.head.getWorldPosition(V3()).add(V3(0, 0.6, 0))), pup: project(CARRIER.g.localToWorld(V3(0, 1.3, 0))), boy: project(BOY.head.getWorldPosition(V3()).add(V3(0, 0.5, 0))), man: project(MAN.head.getWorldPosition(V3()).add(V3(0, 0.6, 0))) };
}
// ---------------- HUD ----------------
let gT = 0;
const P_ = (text, bg, a, b, size = 46, icon = null, y = 400) => pill(text, W / 2, y, bg, '#fff', size, win(gT, a, b, 0.2), back((gT - a) / 0.35), icon);
function bubble(text, p, a, b, size = 46) { if (!p || !p.ok) return; const f = win(gT, a, b, 0.15); if (f <= 0) return; const k = back((gT - a) / 0.3);
  ctx.save(); ctx.globalAlpha = f; ctx.font = `900 ${size}px Inter`; const w = ctx.measureText(text).width + 60, h = size * 1.7; const x = clamp(p.x, w / 2 + 30, W - w / 2 - 30), y = clamp(p.y - 30, h + 460, H - 800);
  ctx.translate(x, y - h / 2); ctx.scale(k, k); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 14; ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2, w, h, 26); ctx.fill(); ctx.beginPath(); const tx = clamp(p.x - x, -w / 2 + 30, w / 2 - 30); ctx.moveTo(tx - 16, h / 2 - 2); ctx.lineTo(tx + 16, h / 2 - 2); ctx.lineTo(tx, h / 2 + 26); ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#111'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, 2); ctx.restore(); }
function hud(t) {
  gT = t; const right = isRight(t);
  if (!right && t < tRew0) {
    P_('ARRIVALS', '#1d3557', 0.5, tThen - 0.1, 56);
    P_('ROAD: BAGGAGE CAROUSEL', RED, tCarou - 0.05, tWhat - 0.14, 52, iconWarn);
    floatText('HONK!', W / 2 - 170, 600, t, tHonk, tSqueeze + 0.3, 120, YEL, -0.09);
    floatText('BONK!', W / 2 + 120, 640, t, tBonk - 0.05, tSpeeds - 0.12, 130, YEL, 0.08);
    P_('CAROUSEL: TURBO', RED, tSpeeds + 0.05, tGrab - 0.1, 56, iconWarn);
    bubble("THAT'S MINE!", screen.gran, tGrab - 0.05, tPulls - 0.12, 56);
    P_('AERIAL = HANDLE', RED, tHandle - 0.1, tWheels - 0.14, 56);
    speedLines(t, tWheels, tCutHome - 0.05, 0.3, W / 2, H * 0.45);
    P_('NEW HOME: GRANNY\'S HALLWAY', RED, tNow - 0.05, tRew0, 46, iconX);
  }
  if (right && t < tOutro) {
    P_('ENGINE OFF', GREEN, tEng - 0.05, tHB - 0.06, 58, iconCheck); P_('HANDBRAKE ON', GREEN, tHB, tHaz - 0.06, 58, iconCheck); P_('HAZARDS ON', GREEN, tHaz, tR3 - 0.02, 58, iconCheck);
    P_('YOU: LUGGAGE', GREEN, tLug - 0.05, tR4 - 0.04, 58, iconCheck);
    bubble('WOOF!', screen.pup, tBarks - 0.05, tBoy - 0.3, 58); bubble('HI, CAR!', screen.boy, tWaves - 0.1, tR5 - 0.05, 54);
    P_('PRIORITY', '#ff6a00', tPrio - 0.05, tR6 - 0.04, 62, iconHeart);
    P_('FIRST ONE OUT', GREEN, tFirst + 0.2, tR7 - 0.03, 58, iconCheck);
  }
}
start(update, hud);
