// Episode 124 (classic format, LOOK2): a sunny day at the seaside, you park right at the front - then a rumble: the car park inflates, rises, it's a hovercraft, and it's leaving.
// wrong: floor it, drive off the edge -> the edge is rubber: boing, boing, higher and higher -> whoosh across the bay, clonk on top of the lighthouse, the keeper drops his tea, your headlights go round and round.
// right: engine off, handbrake, hazards -> passenger now, the parking machine prints a ferry ticket -> dolphins race alongside, one jumps over your bonnet -> land ahoy, the car park comes down gently, first off -> the captain throws you a present: a car-sized lifebuoy.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, plane, box, instanced, roundRectShape,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: sea level y = 0, beach z > -30, the hovercraft (CR group, deck centre) starts at z = 0 and leaves towards -z. Craft-local: bow at z = -18, deck top y = 1.

// ---------------- timing ----------------
const tYou = WT('hook1', 'you'), tFront = WT('hook1', 'front'), tBest = WT('hook1', 'best');
const tThen = S('hook2').start, tRumble = WT('hook2', 'rumble'), tCarP = WT('hook2', 'car'), tInfl = WT('hook2', 'inflate'), tRises = WT('hook2', 'rises'), tIts = WT('hook2', "it's"), tHover = WT('hook2', 'hovercraft'), tAndL = WT('hook2', 'and'), tLeav = WT('hook2', 'leaving'), tWhat = WT('hook2', 'what');
const tFloor = WT('wrong1', 'floor'), tDrive = WT('wrong1', 'drive'), tEdge = WT('wrong1', 'edge');
const tBut = S('wrong2').start, tRub = WT('wrong2', 'rubber'), tB1 = WT('wrong2', 'boing', 0), tB2 = WT('wrong2', 'boing', 1), tHi1 = WT('wrong2', 'higher', 0), tHi2 = WT('wrong2', 'higher', 1);
const tWh = WT('wrong3', 'whoosh'), tClonk = WT('wrong3', 'clonk'), tLightW = WT('wrong3', 'lighthouse'), tKeep = WT('wrong3', 'keeper'), tDrops = WT('wrong3', 'drops'), tTea = WT('wrong3', 'tea'), tAnd3 = WT('wrong3', 'and'), tHead = WT('wrong3', 'headlights'), tRound = WT('wrong3', 'round', 0);
const tEngine = WT('right2', 'engine'), tHB = WT('right2', 'handbrake'), tHaz = WT('right2', 'hazards');
const tPass = WT('right3', 'passenger'), tBeep = WT('right3', 'beep'), tMach = WT('right3', 'machine'), tPrints = WT('right3', 'prints'), tFerry = WT('right3', 'ferry'), tTicket = WT('right3', 'ticket');
const tDol = WT('right4', 'dolphins'), tAlong = WT('right4', 'alongside'), tAnd4 = WT('right4', 'and'), tJumps = WT('right4', 'jumps'), tOver = WT('right4', 'over'), tBonnet = WT('right4', 'bonnet');
const tLand = WT('right5', 'land'), tAhoy = WT('right5', 'ahoy'), tComes = WT('right5', 'comes'), tGently = WT('right5', 'gently'), tAnd5 = WT('right5', 'and'), tFirst = WT('right5', 'first'), tOffW = WT('right5', 'off');
const tCapt = WT('right6', 'captain'), tWaves = WT('right6', 'waves'), tAnd6 = WT('right6', 'and'), tThrows = WT('right6', 'throws'), tPres = WT('right6', 'present'), tLife = WT('right6', 'lifebuoy'), tCarS = WT('right6', 'carsized');
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const R2_ = 0, R2 = S('right2').start - 0.15, R3 = S('right3').start - 0.15, R4 = S('right4').start - 0.15, R5 = S('right5').start - 0.15, R6 = S('right6').start - 0.15, R7 = S('right7').start - 0.25;
const isRight = t => t > tRew0 + 0.5;
console.warn('T', JSON.stringify({ tYou, tFront, tBest, tRumble, tInfl, tRises, tIts, tHover, tLeav, tWhat, tFloor, tDrive, tEdge, tRub, tB1, tB2, tHi1, tHi2, tWh, tClonk, tKeep, tDrops, tAnd3, tRound, tBeep, tPrints, tTicket, tJumps, tOver, tBonnet, tLand, tComes, tAnd5, tFirst, tThrows, tLife, tCarS }));

// ---------------- helpers ----------------
function mono(keys) { const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (T[i + 1] - T[i]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (T[i + 1] < t) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m[i + 1]; }; }
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const noAO = m => { m.userData.noAO = true; return m; };
function rrC(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
const sm = u => { u = clamp(u); return u * u * (3 - 2 * u); };
const Fint = (t, a, b) => { if (t <= a) return 0; const u = clamp((t - a) / (b - a)); return (b - a) * (u * u * u - u * u * u * u / 2) + Math.max(0, t - b); }; // integral of ramp(t,a,b)

// ---------------- craft motion (pure functions of t) ----------------
const VC = 13, DT = 0.005, NT = Math.ceil((TOTAL + 1) / DT) + 2;
const tGo = tLeav - 0.15;
const tDec0 = tLand - 0.2, tStop = tComes + 0.25;
const EF = t => t > tRew1 ? REW_TARGET + (t - tRew1) : t; // right branch continues where the rewind lands
const vW = t => VC * ramp(t, tGo, tGo + 2.6);
const vR = t => (t < tRew1 ? vW(t) : vW(Math.min(EF(t), tGo + 3)) + 8 * ramp(t, R3 + 0.4, R3 + 2.4)) * (1 - sm((t - tDec0) / (tStop - tDec0)));
const DWt = new Float32Array(NT), DRt = new Float32Array(NT);
for (let i = 1; i < NT; i++) { const tt = (i - 0.5) * DT; DWt[i] = DWt[i - 1] + vW(tt) * DT; DRt[i] = DRt[i - 1] + (tt > tRew1 ? vR(tt) : 0) * DT; }
const tab = (A, t) => { const u = clamp(t / DT, 0, NT - 1.001), i = Math.floor(u); return lerp(A[i], A[i + 1], u - i); };
const DW = t => tab(DWt, t); const DR0 = DW(REW_TARGET); const DR = t => DR0 + tab(DRt, Math.max(t, tRew1));
const Dn = (t, right) => right ? DR(t) : DW(t);
const vn = (t, right) => right ? (t > tRew1 ? vR(t) : vW(REW_TARGET)) : vW(t);
const ZI = -Math.round(DR(TOTAL) * 10) / 10; // deck centre on the island beach
// inflation 0..1 (lift = 2.35 k)
const kInf = (t, right) => { const up = 0.45 * ramp(t, tInfl - 0.35, tRises - 0.1) + 0.55 * ramp(t, tRises - 0.1, tHover - 0.05); if (!right) return up; return 1 - ramp(t, tComes - 0.05, tGently + 0.45); };
const liftOf = (t, right) => 2.35 * kInf(t, right);
const craftPos = (t, right) => V3(0, liftOf(t, right), -Dn(t, right));
console.warn('ZI', ZI, 'DW(REW)', DR0.toFixed(1));

// ---------------- world: sky, sea, beach ----------------
scene.background = new THREE.Color('#86c8f2'); scene.fog = new THREE.Fog(new THREE.Color('#bfe1f5'), 260, 1150);
hemi.groundColor = new THREE.Color('#d9c9a0');
const seaT = canvasTex(1024, 1024, (g, w, h) => { const R = rng(77); g.fillStyle = '#1b9fc4'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) { const x = R() * w, y = R() * h, l = 30 + R() * 90, d = R() < 0.5; g.strokeStyle = d ? `rgba(8,96,140,${0.10 + R() * 0.16})` : `rgba(120,226,236,${0.12 + R() * 0.2})`; g.lineWidth = 3 + R() * 8; g.lineCap = 'round'; for (const ox of [0, -w, w]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y - 8 - R() * 8, x + ox + l, y); g.stroke(); } }
  for (let i = 0; i < 260; i++) { const x = R() * w, y = R() * h; g.strokeStyle = `rgba(255,255,255,${0.3 + R() * 0.5})`; g.lineWidth = 2 + R() * 2.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 6, x + 24 + R() * 14, y); g.stroke(); } }, true);
seaT.repeat.set(130, 130);
const SEA = new THREE.Mesh(new THREE.PlaneGeometry(3400, 3400), new THREE.MeshStandardMaterial({ map: seaT, color: '#ffffff', roughness: 0.75, metalness: 0.0, envMapIntensity: 0.35 })); SEA.rotation.x = -HP; SEA.position.set(0, 0, -600); SEA.receiveShadow = true; scene.add(SEA);
const sandT = canvasTex(512, 512, (g, w, h) => { const R = rng(3); g.fillStyle = '#f0d9a6'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = R(); g.fillStyle = v < 0.5 ? 'rgba(206,168,106,0.35)' : 'rgba(255,244,212,0.5)'; g.fillRect(R() * w, R() * h, 2, 2); } for (let i = 0; i < 60; i++) { g.strokeStyle = 'rgba(200,160,100,0.22)'; g.lineWidth = 4; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 30, y - 10, x + 70, y); g.stroke(); } }, true);
const sandM = L('#ffffff', { map: sandT, ...ofs(2) });
const ZSH = -30;
plane(-700, 700, ZSH, 500, sandM, 0.03, 9);
const foamT = canvasTex(1024, 64, (g, w, h) => { g.clearRect(0, 0, w, h); const R = rng(8); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${0.4 + R() * 0.5})`; g.beginPath(); g.ellipse(R() * w, h * (0.3 + R() * 0.5), 8 + R() * 30, 3 + R() * 6, 0, 0, 7); g.fill(); } }, true);
const foamM = new THREE.MeshBasicMaterial({ map: foamT, transparent: true, depthWrite: false, ...ofs(3) }); foamT.repeat.set(30, 1);
{ const g = new THREE.PlaneGeometry(1400, 2.8); g.rotateX(-HP); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * 35); foamT.repeat.set(1, 1); const m = noAO(new THREE.Mesh(g, foamM)); m.position.set(0, 0.045, ZSH - 0.8); scene.add(m); }
// promenade, beach huts, houses
const LAND = new THREE.Group(); scene.add(LAND);
{ box(1400, 0.6, 14, L('#d8d2c6'), 0, 0.3, 58, false, true, LAND); box(1400, 1.1, 0.5, L('#f2eee4'), 0, 0.55, 50.8, true, true, LAND);
  const R = rng(14); const hc = ['#ff7b6b', '#59b7e8', '#ffd25a', '#8ad07a', '#f4a6c8', '#ffffff', '#6fd0c0'];
  for (let i = 0; i < 30; i++) { const x = -150 + i * 10 + (R() - 0.5) * 2; if (Math.abs(x) < 4) continue; const g = new THREE.Group(); g.position.set(x, 0, 45.5); LAND.add(g); const c = hc[i % hc.length];
    ad(new THREE.BoxGeometry(3.2, 2.6, 2.6), L(c), 0, 1.3, 0, g); const sh = new THREE.Shape(); sh.moveTo(-1.9, 0); sh.lineTo(1.9, 0); sh.lineTo(0, 1.2); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false }); rg.translate(0, 0, -1.5); ad(rg, L('#ffffff'), 0, 2.6, 0, g);
    ad(new THREE.PlaneGeometry(1.1, 1.9), L('#ffffff'), 0, 1.0, -1.31, g, false).rotation.y = PI; }
  for (let i = 0; i < 22; i++) { const x = -170 + i * 16; const g = new THREE.Group(); g.position.set(x, 0.6, 80); LAND.add(g); const c = ['#fbe3c4', '#d7ecf7', '#fff3b8', '#f7d3d0', '#e2f0d6'][i % 5]; const h = 9 + (i % 3) * 3;
    ad(new THREE.BoxGeometry(14, h, 10), L(c), 0, h / 2, 0, g); const rf = ad(new THREE.ConeGeometry(10.2, 5, 4), L(['#c95b3f', '#3d6f9e', '#7a5a4a'][i % 3]), 0, h + 2.5, 0, g); rf.rotation.y = PI / 4; rf.scale.set(1, 1, 0.75);
    for (let k = 0; k < 3; k++) for (let r = 0; r < Math.floor(h / 4); r++) ad(new THREE.PlaneGeometry(1.6, 1.8), L('#3c5a78'), -4.2 + k * 4.2, 2.6 + r * 3.4, -5.02, g, false).rotation.y = PI; }
  // lamps along the promenade
  for (let i = 0; i < 26; i++) { const x = -150 + i * 12; if (Math.abs(x) < 8) continue; ad(cyl(0.09, 5, 8), STD('#2d3a4a'), x, 3.1, 52.5, LAND); ad(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshBasicMaterial({ color: '#fff4d0' }), x, 5.7, 52.5, LAND, false); }
  // beach umbrellas + towels (left side and far right)
  for (const [x, z, c] of [[-26, 6, '#ff5a4a'], [-36, -8, '#2f9bff'], [-48, 10, '#ffd23a'], [-58, -4, '#ff5a4a'], [62, 8, '#2f9bff'], [74, -6, '#ffd23a']]) { const g = new THREE.Group(); g.position.set(x, 0, z); LAND.add(g); ad(cyl(0.05, 2.6, 6), STD('#eeeeee'), 0, 1.3, 0, g); const u = ad(new THREE.ConeGeometry(1.7, 0.7, 12, 1, true), STD(c, { side: THREE.DoubleSide, roughness: 0.7 }), 0, 2.55, 0, g); ad(new THREE.BoxGeometry(1.0, 0.02, 1.9), L(c === '#ffd23a' ? '#2f9bff' : '#ffffff', ofs(4)), 1.3, 0.05, 0.6, g, false); } }

// ---------------- the lighthouse (position set from the launch point, see below) ----------------
const LHG = new THREE.Group(); scene.add(LHG);
const redM = STD('#d63a2e', { roughness: 0.45 }), whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
{ const R = rng(66); const rk = [STD('#8a8377', { roughness: 0.9 }), STD('#9d968a', { roughness: 0.9 }), STD('#76705f', { roughness: 0.9 })];
  for (let i = 0; i < 14; i++) { const a = R() * PI * 2, r = R() * 6; const m = ad(new THREE.DodecahedronGeometry(1, 1), rk[i % 3], Math.cos(a) * r, 0.2, Math.sin(a) * r, LHG); m.scale.set(2.5 + R() * 2.5, 1.2 + R() * 1.4, 2.5 + R() * 2.5); m.rotation.set(R(), R() * 6, R()); }
  // tower with red bands
  const bandT = canvasTex(64, 512, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#d63a2e'; for (let i = 0; i < 3; i++) g.fillRect(0, h * (0.08 + i * 0.3), w, h * 0.15); });
  ad(cyl(2.05, 14.5, 32, 3.0), STD('#ffffff', { map: bandT, roughness: 0.5 }), 0, 1.5 + 7.25, 0, LHG);
  ad(cyl(0.45, 1.1, 12), STD('#3b2b20'), 0, 2.6, 2.9, LHG, false).rotation.x = -0.12; // door
  ad(cyl(2.9, 0.3, 32), STD('#2d3a4a'), 0, 16.15, 0, LHG); // gallery
  for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; ad(cyl(0.04, 1.0, 6), STD('#2d3a4a'), Math.cos(a) * 2.78, 16.8, Math.sin(a) * 2.78, LHG, false); }
  const rail = ad(new THREE.TorusGeometry(2.78, 0.05, 6, 48), STD('#2d3a4a'), 0, 17.3, 0, LHG, false); rail.rotation.x = HP;
  ad(cyl(1.5, 2.1, 24), new THREE.MeshStandardMaterial({ color: '#ffe9a0', emissive: '#ffd060', emissiveIntensity: 0.5, roughness: 0.1, metalness: 0.2 }), 0, 17.35, 0, LHG);
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; ad(new THREE.BoxGeometry(0.1, 2.1, 0.1), STD('#2d3a4a'), Math.cos(a) * 1.52, 17.35, Math.sin(a) * 1.52, LHG, false); }
  const dome = ad(new THREE.SphereGeometry(1.75, 28, 12, 0, PI * 2, 0, HP), redM, 0, 18.4, 0, LHG); dome.scale.y = 0.62; ad(new THREE.SphereGeometry(0.2, 12, 8), STD('#2d3a4a'), 0, 19.55, 0, LHG); }
const LHTOP = 19.45;

// ---------------- the island (right branch) ----------------
const ISL = new THREE.Group(); scene.add(ISL); ISL.position.set(0, 0, ZI);
{ const sd = new THREE.Mesh(new THREE.CircleGeometry(1, 64), sandM); sd.rotation.x = -HP; sd.scale.set(95, 72, 1); sd.position.set(0, 0.03, -50); sd.receiveShadow = true; ISL.add(sd);
  const fm = noAO(new THREE.Mesh(new THREE.RingGeometry(0.985, 1.03, 64), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.7, depthWrite: false, ...ofs(4) }))); fm.rotation.x = -HP; fm.scale.set(95, 72, 1); fm.position.set(0, 0.04, -50); ISL.add(fm);
  const hill = ad(new THREE.SphereGeometry(1, 40, 16, 0, PI * 2, 0, HP), L('#6fae5a'), -10, 0, -120, ISL); hill.scale.set(80, 22, 40); const h2 = ad(new THREE.SphereGeometry(1, 40, 16, 0, PI * 2, 0, HP), L('#7fbd62'), 45, 0, -105, ISL); h2.scale.set(45, 14, 30);
  const hc = ['#fff3e0', '#ffd9b0', '#ffffff', '#ffe9a8', '#d7ecf7', '#f7d3d0'];
  for (let i = 0; i < 9; i++) { const x = -48 + i * 12; const g = new THREE.Group(); g.position.set(x, 0, -76 - (i % 2) * 4); ISL.add(g); const h = 6 + (i % 3) * 2; ad(new THREE.BoxGeometry(9, h, 7), L(hc[i % hc.length]), 0, h / 2, 0, g); const rf = ad(new THREE.ConeGeometry(7, 3.6, 4), L(['#d9573f', '#3d6f9e'][i % 2]), 0, h + 1.8, 0, g); rf.rotation.y = PI / 4; rf.scale.set(1, 1, 0.78);
    for (let k = 0; k < 2; k++) ad(new THREE.PlaneGeometry(1.4, 1.5), L('#3c5a78'), -2 + k * 4, h * 0.55, 3.52, g, false); }
  // palm-ish trees
  for (const [x, z] of [[-30, -52], [22, -55], [36, -48], [-42, -44]]) { const g = new THREE.Group(); g.position.set(x, 0, z); ISL.add(g); const tr = ad(cyl(0.3, 8, 8, 0.45), L('#8a6a44'), 0, 4, 0, g); tr.rotation.z = 0.12; for (let k = 0; k < 7; k++) { const lf = ad(new THREE.SphereGeometry(1, 10, 6), L('#3f9a35'), Math.cos(k * 0.9) * 2.2 + 0.5, 8.1, Math.sin(k * 0.9) * 2.2, g); lf.scale.set(2.4, 0.25, 0.8); lf.rotation.y = -k * 0.9; lf.rotation.z = -0.3; } }
  // welcome sign + bunting
  const sT = canvasTex(1024, 320, (g, w, h) => { g.fillStyle = '#1f5f9a'; rrC(g, 0, 0, w, h, 34); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 12; rrC(g, 14, 14, w - 28, h - 28, 26); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 70px Inter'; g.fillText('WELCOME TO', w / 2, 92, w - 80); g.font = '900 120px Inter'; g.fillText('GULL ISLAND', w / 2, 210, w - 80); });
  const sg = new THREE.Group(); sg.position.set(16, 0, -38); sg.rotation.y = -0.35; ISL.add(sg); for (const x of [-2.6, 2.6]) ad(cyl(0.12, 4.4, 8), STD('#f2eee4'), x, 2.2, 0, sg); ad(new THREE.PlaneGeometry(6.4, 2.0), L('#fff', { map: sT }), 0, 3.6, 0.05, sg, false);
  for (const x of [-22, 24]) ad(cyl(0.1, 8, 8), STD('#f2eee4'), x, 4.0, -58, ISL);
  const flags = []; for (let i = 0; i < 18; i++) { const u = i / 17, x = lerp(-22, 24, u), y = 6.8 - 1.6 * Math.sin(PI * u); const f = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.8, 3), L(['#ff3b30', '#ffd60a', '#2f7bff', '#16a34a'][i % 4])); f.rotation.x = PI; f.position.set(x, y + 0.6, -58); ISL.add(f); }
  { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V3(lerp(-22, 24, u), 7.8 - 1.6 * Math.sin(PI * u), -58)); } ad(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 4), STD('#333'), 0, 0, 0, ISL, false); } }

// ---------------- the hovercraft (CR group) ----------------
const CR = new THREE.Group(); scene.add(CR);
const DA = 13, DB = 18, DRC = 4.5, DH = 1.0;
// deck slab + painted top
{ const g = new THREE.ExtrudeGeometry(roundRectShape(2 * DA, 2 * DB, DRC), { depth: DH, bevelEnabled: false, curveSegments: 12 }); g.rotateX(HP); g.translate(0, DH, 0); ad(g, STD('#b9b6ae', { roughness: 0.8 }), 0, 0, 0, CR);
  const deckT = canvasTex(1040, 1440, (c, w, h) => { const X = x => (x + DA) / (2 * DA) * w, Z = z => (z + DB) / (2 * DB) * h; const R = rng(4); c.fillStyle = '#5d6168'; c.fillRect(0, 0, w, h); for (let i = 0; i < 16000; i++) { const v = 70 + R() * 60; c.fillStyle = `rgba(${v},${v},${v + 4},0.35)`; c.fillRect(R() * w, R() * h, 3, 3); }
    c.fillStyle = '#f5f5f0'; for (const z0 of [-18, -7]) { for (const x of [-9.6, -6.4, -3.2, 0, 3.2, 6.4]) c.fillRect(X(x) - 5, Z(z0 + 0.8), 10, Z(z0 + 7) - Z(z0 + 0.8)); }
    c.fillRect(X(-9.6), Z(-11.2) - 5, X(6.4) - X(-9.6), 10);
    c.font = '900 150px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(245,245,240,0.9)'; c.fillText('P', X(-4.8), Z(-3.5)); c.font = '900 64px Inter'; c.fillStyle = '#ffd60a'; c.fillText('◀  EXIT', X(0), Z(5.5));
    c.fillStyle = '#ffd60a'; for (let i = 0; i < 26; i++) { c.fillRect(X(-DA + 1) + i * 37, Z(-17.6), 22, 12); } });
  const sg = new THREE.ShapeGeometry(roundRectShape(2 * DA - 0.1, 2 * DB - 0.1, DRC - 0.05), 12); const p = sg.attributes.position, uv = sg.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + DA) / (2 * DA), (p.getY(i) + DB) / (2 * DB)); sg.rotateX(-HP);
  // ShapeGeometry y -> after rotateX(-90) becomes -z; uv v = 1 - (y+DB)/(2DB) => z=-DB (bow) at v=... check: y = -z
  const m = ad(sg, L('#ffffff', { map: deckT, ...ofs(1) }), 0, DH + 0.005, 0, CR, false); }
// kerb along the bow
ad(new THREE.BoxGeometry(2 * DA - 2 * DRC, 0.16, 0.25), STD('#f2c230', { roughness: 0.5 }), 0, DH + 0.08, -DB + 0.14, CR, false);
// railings on the sides and the rear
{ const rm = STD('#f6f7f9', { roughness: 0.4 }); const posts = []; for (let z = -12; z <= 13; z += 2.5) for (const s of [-1, 1]) posts.push([s * (DA - 0.25), DH + 0.5, z]); for (let x = -7.5; x <= 7.5; x += 2.5) posts.push([x, DH + 0.5, DB - 0.25]);
  const pm = instanced(cyl(0.05, 1.0, 6), rm, posts, false); CR.add(pm);
  for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.08, 0.08, 25), rm, s * (DA - 0.25), DH + 1.0, 0.5, CR, false); ad(new THREE.BoxGeometry(15, 0.08, 0.08), rm, 0, DH + 1.0, DB - 0.25, CR, false); }
// rear-corner lamps
for (const s of [-1, 1]) { ad(cyl(0.1, 6, 8), STD('#2d3a4a'), s * (DA - 1.2), DH + 3, 12.5, CR); ad(new THREE.BoxGeometry(1.1, 0.25, 0.5), STD('#2d3a4a'), s * (DA - 1.6), DH + 6, 12.5, CR, false); }
// skirt: rounded-rect rubber tube with a morph target (deflated -> inflated)
const SKIRT = (() => { const N = 220, M = 22; const pts = []; // sample the rounded rect perimeter by arc length
  const Lst = 2 * (DA - DRC), Lsd = 2 * (DB - DRC), La = HP * DRC, Ltot = 2 * Lst + 2 * Lsd + 4 * La;
  const at = s => { s = ((s % Ltot) + Ltot) % Ltot; const segs = [[Lst, (u) => [-(DA - DRC) + u, -DB, 0, -1]], [La, (u) => { const a = -HP + u / DRC; return [(DA - DRC) + DRC * Math.cos(a), -(DB - DRC) + DRC * Math.sin(a), Math.cos(a), Math.sin(a)]; }], [Lsd, (u) => [DA, -(DB - DRC) + u, 1, 0]], [La, (u) => { const a = u / DRC; return [(DA - DRC) + DRC * Math.cos(a), (DB - DRC) + DRC * Math.sin(a), Math.cos(a), Math.sin(a)]; }],
      [Lst, (u) => [(DA - DRC) - u, DB, 0, 1]], [La, (u) => { const a = HP + u / DRC; return [-(DA - DRC) + DRC * Math.cos(a), (DB - DRC) + DRC * Math.sin(a), Math.cos(a), Math.sin(a)]; }], [Lsd, (u) => [-DA, (DB - DRC) - u, -1, 0]], [La, (u) => { const a = PI + u / DRC; return [-(DA - DRC) + DRC * Math.cos(a), -(DB - DRC) + DRC * Math.sin(a), Math.cos(a), Math.sin(a)]; }]];
    for (const [l, f] of segs) { if (s <= l) return f(s); s -= l; } return segs[0][1](0); };
  for (let i = 0; i < N; i++) pts.push(at(i / N * Ltot));
  const mk = (o, y, rx, ry) => { const P = []; for (let i = 0; i <= N; i++) { const [px, pz, nx, nz] = pts[i % N]; for (let j = 0; j <= M; j++) { const f = j / M * PI * 2; const r = o + rx * Math.cos(f); P.push(px + nx * r, y + ry * Math.sin(f), pz + nz * r); } } return new Float32Array(P); };
  const I = [], U = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) U.push(i / N * 48, j / M);
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(mk(0.1, 0.32, 0.45, 0.26), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(mk(0.55, -1.1, 1.65, 1.22), 3)); g2.setIndex(I); g2.computeVertexNormals();
  g.morphAttributes.position = [g2.attributes.position]; g.morphAttributes.normal = [g2.attributes.normal];
  const skT = canvasTex(256, 64, (c, w, h) => { c.fillStyle = '#2a2c31'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(0,0,0,0.45)'; c.fillRect(0, 0, 10, h); c.fillStyle = 'rgba(255,255,255,0.06)'; c.fillRect(40, 0, 60, h); c.fillStyle = '#e8b21a'; c.fillRect(0, h * 0.46, w, h * 0.08); }, true);
  const m = new THREE.Mesh(g, STD('#ffffff', { map: skT, roughness: 0.5, metalness: 0.05 })); m.castShadow = true; m.receiveShadow = true; CR.add(m); m.morphTargetInfluences = [0]; return m; })();
// pay-and-display machine at the front-left bay (faces the sea, -z)
const PAY = new THREE.Group(); PAY.position.set(-7.4, DH, -16.4); CR.add(PAY);
const payScrM = new THREE.MeshBasicMaterial({ color: '#7ad0ff', toneMapped: false });
{ ad(cyl(0.09, 1.0, 8), STD('#2d3a4a'), 0, 0.5, 0, PAY); ad(new THREE.BoxGeometry(0.75, 1.3, 0.5), STD('#1f5f9a', { roughness: 0.45 }), 0, 1.6, 0, PAY);
  const pT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#ffffff'; rrC(g, 4, 4, w - 8, h - 8, 18); g.fill(); g.fillStyle = '#1f5f9a'; g.font = '900 100px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', w / 2, h / 2 + 6); });
  ad(new THREE.PlaneGeometry(0.5, 0.5), L('#fff', { map: pT }), 0, 2.05, -0.255, PAY, false).rotation.y = PI;
  ad(new THREE.PlaneGeometry(0.42, 0.24), payScrM, 0, 1.62, -0.255, PAY, false).rotation.y = PI;
  ad(new THREE.BoxGeometry(0.36, 0.05, 0.06), STD('#111'), 0, 1.3, -0.26, PAY, false);
  ad(new THREE.BoxGeometry(0.85, 0.12, 0.6), STD('#f2c230'), 0, 2.3, 0, PAY); }
// captain's open bridge at the front-right corner
const BRG = new THREE.Group(); BRG.position.set(9.6, DH, -12.6); CR.add(BRG);
{ const wm = STD('#f6f7f9', { roughness: 0.45 }), nv = STD('#1f4f8f', { roughness: 0.45 });
  ad(new THREE.BoxGeometry(3.4, 2.2, 3.2), wm, 0, 1.1, 0, BRG); ad(new THREE.BoxGeometry(3.42, 0.3, 3.22), nv, 0, 1.6, 0, BRG, false);
  for (const [x, z, l, ry] of [[0, -1.55, 3.3, 0], [-1.65, 0, 3.1, HP], [1.65, 0, 3.1, HP]]) { const r = ad(new THREE.BoxGeometry(l, 0.08, 0.08), wm, x, 3.25, z, BRG, false); r.rotation.y = ry; }
  for (const [x, z] of [[-1.65, -1.55], [1.65, -1.55], [-1.65, 1.5], [1.65, 1.5], [0, -1.55]]) ad(cyl(0.05, 1.0, 6), wm, x, 2.75, z, BRG, false);
  ad(new THREE.BoxGeometry(1.4, 0.9, 0.5), nv, -0.2, 2.65, -1.0, BRG); const wh = ad(new THREE.TorusGeometry(0.34, 0.05, 8, 22), STD('#8a5a30'), -0.2, 3.25, -0.72, BRG); wh.rotation.x = -0.6; BRG.userData.wheel = wh;
  for (let k = 0; k < 6; k++) { const sp = ad(new THREE.BoxGeometry(0.04, 0.6, 0.04), STD('#8a5a30'), 0, 0, 0, wh, false); sp.rotation.z = k * PI / 3; }
  ad(cyl(0.05, 1.4, 6), STD('#2d3a4a'), 1.3, 3.9, 1.2, BRG, false); const flag = ad(new THREE.PlaneGeometry(0.9, 0.55), L('#e2453c', { side: THREE.DoubleSide }), 1.75, 4.35, 1.2, BRG, false); BRG.userData.flag = flag; }
// rear fans (ducts pop up at "rises")
const DUCTS = new THREE.Group(); DUCTS.position.set(0, DH, 15.2); CR.add(DUCTS); const DSC = 0.72; const PROPS = [];
{ const rm = STD('#d63a2e', { roughness: 0.4 }), wm = STD('#f6f7f9', { roughness: 0.4 }), dk = STD('#30343a', { roughness: 0.5 });
  const shT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#d63a2e'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; g.fillRect(0, h * 0.38, w, h * 0.24); });
  for (const s of [-1, 1]) { const d = new THREE.Group(); d.position.set(s * 6.3, 3.4, 0); DUCTS.add(d);
    ad(new THREE.TorusGeometry(2.9, 0.34, 12, 48), wm, 0, 0, -0.8, d); ad(new THREE.TorusGeometry(2.9, 0.34, 12, 48), wm, 0, 0, 0.8, d);
    const sh = ad(new THREE.CylinderGeometry(2.95, 2.95, 1.6, 48, 1, true), STD('#ffffff', { map: shT, side: THREE.DoubleSide, roughness: 0.45 }), 0, 0, 0, d); sh.rotation.x = HP;
    const pr = new THREE.Group(); d.add(pr); ad(new THREE.SphereGeometry(0.45, 16, 10), dk, 0, 0, 0, pr); for (let k = 0; k < 4; k++) { const b = ad(new THREE.BoxGeometry(0.5, 2.5, 0.1), dk, 0, 0, 0, pr); b.geometry = b.geometry.clone(); b.geometry.translate(0, 1.4, 0); b.rotation.set(0, 0.35, k * HP); } PROPS.push(pr);
    for (const x of [-1.3, 1.3]) ad(new THREE.BoxGeometry(0.16, 5.4, 1.3), rm, x, 0.2, 2.0, d);
    for (const x of [-1.8, 1.8]) { const st = ad(new THREE.BoxGeometry(0.3, 1.2, 0.5), dk, x, -2.85, 0, d); } } }
// car-park sign at the rear-left that flips to HOVER EXPRESS
const SIGN = new THREE.Group(); SIGN.position.set(-9.4, DH, 16.4); CR.add(SIGN); const BRD = new THREE.Group(); BRD.position.y = 4.6; SIGN.add(BRD);
{ for (const x of [-2.4, 2.4]) ad(cyl(0.1, 4.6, 8), STD('#2d3a4a'), x, 2.3, 0, SIGN);
  const mk = (bg, fg, l1, l2, big) => canvasTex(1024, 384, (g, w, h) => { g.fillStyle = bg; rrC(g, 0, 0, w, h, 40); g.fill(); g.strokeStyle = fg; g.lineWidth = 14; rrC(g, 18, 18, w - 36, h - 36, 30); g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (big) { g.fillStyle = fg; rrC(g, 52, 80, 220, 220, 30); g.fill(); g.fillStyle = bg; g.font = '900 190px Inter'; g.fillText('P', 162, 198); g.fillStyle = fg; g.font = '900 104px Inter'; g.fillText(l1, 640, 140, 660); g.fillText(l2, 640, 262, 660); }
    else { g.font = '900 140px Inter'; g.fillText(l1, w / 2, 140, w - 80); g.font = '800 86px Inter'; g.fillText(l2, w / 2, 274, w - 80); } });
  const f = ad(new THREE.PlaneGeometry(5.6, 2.1), new THREE.MeshBasicMaterial({ map: mk('#1f5f9a', '#ffffff', 'SEAFRONT', 'PARKING', true) }), 0, 0, 0.04, BRD, false);
  const b = ad(new THREE.PlaneGeometry(5.6, 2.1), new THREE.MeshBasicMaterial({ map: mk('#ffd60a', '#111111', 'HOVER', 'EXPRESS ⚓ ISLAND', false) }), 0, 0, -0.04, BRD, false); b.rotation.y = PI; BRD.userData.back = b;
  ad(new THREE.BoxGeometry(5.7, 2.2, 0.06), STD('#2d3a4a'), 0, 0, 0, BRD, false); }
// wake behind the craft (sea level)
const wakeT = canvasTex(256, 1024, (g, w, h) => { g.clearRect(0, 0, w, h); const R = rng(19); for (let i = 0; i < 700; i++) { const y = R() * h, x = w / 2 + (R() - 0.5) * w * (0.35 + 0.65 * y / h); g.fillStyle = `rgba(255,255,255,${(0.25 + R() * 0.5) * (1 - y / h)})`; g.beginPath(); g.ellipse(x, y, 3 + R() * 10, 8 + R() * 30, 0, 0, 7); g.fill(); } });
const WAKE = noAO(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: wakeT, transparent: true, depthWrite: false, ...ofs(5) }))); WAKE.rotation.x = -HP; scene.add(WAKE);

// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.buttons) for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.03, 8, 6), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.68 + i * 0.14, 0.25 * (o.fat || 1), torsoG);
  if (o.stripes) for (const y of [0.66, 0.82, 0.98]) { const s = add(cyl(0.305, 0.06, 20), STD('#ffffff', { roughness: 0.8 }), 0, y, 0, torsoG); s.scale.set(1.05 * (o.fat || 1), 1, 0.86 * (o.fat || 1)); }
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); add(new THREE.SphereGeometry(o.bignose ? 0.075 : 0.055, 10, 8), o.rednose ? STD('#e98f86') : sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.beard) { const bd = add(new THREE.SphereGeometry(0.3, 18, 14), STD(o.beard, { roughness: 0.95 }), 0, -0.25, 0.12, head); bd.scale.set(1.1, 1.05, 0.8); smile.position.set(0, -0.1, 0.36); oh.position.set(0, -0.13, 0.37); }
  if (o.cap) { const c = STD(o.cap, { roughness: 0.6 }); add(new THREE.CylinderGeometry(0.34, 0.36, 0.2, 24), c, 0, 0.26, -0.02, head); add(new THREE.CylinderGeometry(0.36, 0.36, 0.05, 24), whiteM, 0, 0.37, -0.02, head); const pk = add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20, 1, false, 0, PI), STD('#111'), 0, 0.17, 0.22, head); pk.rotation.y = -HP; pk.scale.set(1.3, 1, 1.2); add(new THREE.BoxGeometry(0.16, 0.06, 0.02), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.28, 0.35, head); }
  if (o.beanie) { const c = STD(o.beanie, { roughness: 0.9 }); add(new THREE.SphereGeometry(0.365, 22, 12, 0, PI * 2, 0, PI * 0.42), c, 0, 0.05, -0.02, head); add(new THREE.SphereGeometry(0.1, 12, 10), whiteM, 0, 0.45, -0.02, head); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) {
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -0.75 * wk; u.legs[1].rotation.x = 0.75 * wk; u.body.position.y = 0;
  u.body.rotation.x = o.lean || 0;
  const aL = o.armL || [0.18, 0], aR = o.armR || [0.18, 0]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.45 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.08 * sh; b.rotation.z = (i ? -1 : 1) * 0.05; });
  u.smile.visible = !sh; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * sh, sh ? 1.5 : 0.5, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}
const CAPT = makePerson({ skin: SKIN[0], shirt: '#1e2a44', pants: '#f2f2f2', hair: '#e8e8ee', brow: '#d8d8de', beard: '#f4f4f6', cap: '#1e2a44', buttons: true, seed: 7, s: 1.12, bignose: true, rednose: true });
CR.add(CAPT.g);
const KEEP = makePerson({ skin: SKIN[2], shirt: '#2f4f7a', pants: '#2a2a30', hair: '#bdbdc4', brow: '#9a9aa2', beard: '#c9c9cf', beanie: '#e2453c', stripes: true, seed: 3, s: 1.0 });
const MUG = new THREE.Group(); scene.add(MUG); { ad(cyl(0.1, 0.2, 16), STD('#ffd60a'), 0, 0, 0, MUG); ad(cyl(0.085, 0.02, 16), STD('#7a4a22'), 0, 0.095, 0, MUG, false); ad(new THREE.TorusGeometry(0.06, 0.018, 6, 12), STD('#ffd60a'), 0.11, 0, 0, MUG); }

// ---------------- cars ----------------
const hero = makeCar('#ffc21a'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.55, metalness: 0.12, roughness: 0.4, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const PARKED = [[-1.6, -14.5, '#f2f2f0'], [4.8, -14.5, '#3a74d9'], [-8.0, -3.5, '#3f9a55'], [-1.6, -3.5, '#9aa3ad'], [4.8, -3.5, '#d8483a']].map(([x, z, c]) => { const car = makeCar(c); CR.add(car); car.position.set(x, DH, z); return car; });
const HX = -4.8, HZP = -14.5;
// headlight beams (wrong branch, on the lighthouse)
const BEAMS = new THREE.Group(); HB.add(BEAMS); { const g = new THREE.ConeGeometry(3.4, 26, 24, 1, true); g.translate(0, -13, 0); g.rotateX(HP); const bm = new THREE.MeshBasicMaterial({ color: '#fff0a8', transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const m = noAO(new THREE.Mesh(g, bm)); m.position.set(s * 0.6, 0.76, -2.3); BEAMS.add(m); } }
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const HZS = [[-0.82, 0.78, -2.45], [0.82, 0.78, -2.45], [-0.82, 0.86, 2.4], [0.82, 0.86, 2.4], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.7, HB, 0.9); s.position.set(...p); return s; });
const HLF = [-0.6, 0.6].map(x => { const s = spr('#fff6d0', 1.6, HB, 0.9, true); s.position.set(x, 0.76, -2.45); return s; });
// ferry ticket
const tickT = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#fffbe8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1f5f9a'; g.lineWidth = 10; g.setLineDash([18, 10]); g.strokeRect(10, 10, w - 20, h - 20); g.setLineDash([]); g.fillStyle = '#1f5f9a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 72px Inter'; g.fillText('FERRY TICKET', w / 2, 82, w - 50); g.font = '800 50px Inter'; g.fillStyle = '#e2453c'; g.fillText('⚓ GULL ISLAND · 1 CAR', w / 2, 168, w - 50); });
const TICK = noAO(new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.31), new THREE.MeshBasicMaterial({ map: tickT, side: THREE.DoubleSide }))); scene.add(TICK);
// lifebuoy: morph from a normal round buoy to a car-sized ring around the car
const BUOY = (() => { const N = 96, M = 14; const lt = canvasTex(512, 32, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e8332a'; g.fillRect(i * w / 8, 0, w / 8, h); } });
  const mk = (rx, rz, pw, tr) => { const P = []; for (let i = 0; i <= N; i++) { const a = i / N * PI * 2, c = Math.cos(a), s = Math.sin(a); const ex = Math.sign(c) * Math.pow(Math.abs(c), pw), ez = Math.sign(s) * Math.pow(Math.abs(s), pw); const cx = rx * ex, cz = rz * ez; const nx0 = Math.sign(c) * Math.pow(Math.abs(c), 2 - pw) / rx, nz0 = Math.sign(s) * Math.pow(Math.abs(s), 2 - pw) / rz; const nl = Math.hypot(nx0, nz0) || 1; const nx = nx0 / nl, nz = nz0 / nl;
      for (let j = 0; j <= M; j++) { const f = j / M * PI * 2; P.push(cx + nx * tr * Math.cos(f), tr * Math.sin(f), cz + nz * tr * Math.cos(f)); } } return new Float32Array(P); };
  const I = [], U = []; for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) U.push(i / N, j / M); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(mk(0.42, 0.42, 1, 0.13), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const g2 = new THREE.BufferGeometry(); g2.setAttribute('position', new THREE.BufferAttribute(mk(1.32, 2.72, 0.45, 0.3), 3)); g2.setIndex(I); g2.computeVertexNormals(); g.morphAttributes.position = [g2.attributes.position]; g.morphAttributes.normal = [g2.attributes.normal];
  const m = new THREE.Mesh(g, STD('#ffffff', { map: lt, roughness: 0.45 })); m.morphTargetInfluences = [0]; m.castShadow = true; scene.add(m); return m; })();

// ---------------- dolphins (right branch) ----------------
function makeDolphin() { const g = new THREE.Group(); scene.add(g); const top = STD('#5f8fb0', { roughness: 0.35 }), bel = STD('#e4eef3', { roughness: 0.4 });
  const prof = []; for (let i = 0; i <= 20; i++) { const u = i / 20; prof.push(new THREE.Vector2(Math.max(0.02, 0.55 * Math.sin(PI * Math.pow(u, 0.75)) * (1 - 0.35 * u)), u * 3.4 - 1.7)); }
  const bd = ad(new THREE.LatheGeometry(prof, 20), top, 0, 0, 0, g); bd.rotation.x = HP; // nose -z
  const bl = ad(new THREE.LatheGeometry(prof.map(p => new THREE.Vector2(p.x * 0.96, p.y)), 20, -PI * 0.3, PI * 0.6), bel, 0, -0.02, 0, g); bl.rotation.x = HP; bl.scale.set(1.02, 1.02, 1.02);
  const beak = ad(cyl(0.12, 0.45, 10, 0.2), top, 0, -0.08, -1.9, g); beak.rotation.x = HP;
  const fin = ad(new THREE.ConeGeometry(0.28, 0.75, 10), top, 0, 0.62, 0.1, g); fin.rotation.x = -0.5; fin.scale.z = 0.35;
  for (const s of [-1, 1]) { const f = ad(new THREE.SphereGeometry(0.4, 10, 6), top, s * 0.5, -0.25, -0.5, g); f.scale.set(0.9, 0.12, 0.45); f.rotation.z = s * 0.4; }
  const tail = new THREE.Group(); tail.position.set(0, 0, 1.7); g.add(tail); for (const s of [-1, 1]) { const f = ad(new THREE.SphereGeometry(0.45, 10, 6), top, s * 0.38, 0, 0.2, tail); f.scale.set(1.0, 0.1, 0.4); f.rotation.y = s * 0.5; }
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.3, 0.08, -1.15); g.add(e); const w = ad(new THREE.SphereGeometry(0.13, 12, 10), whiteM, 0, 0, 0, e, false); const p = ad(new THREE.SphereGeometry(0.07, 10, 8), blackM, s * 0.06, 0.01, -0.06, e, false); }
  const sm_ = ad(new THREE.TorusGeometry(0.12, 0.02, 6, 12, PI), mouthM, 0, -0.16, -1.75, g, false); sm_.rotation.set(HP, 0, PI);
  return { g, tail }; }
const DOLS = [0, 1, 2].map(() => makeDolphin()); const JUMPER = makeDolphin();
JUMPER.g.scale.setScalar(1.1);

// ---------------- gulls ----------------
const GULLS = [0, 1, 2].map(i => { const g = new THREE.Group(); scene.add(g); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), STD('#ffffff')); b.scale.set(0.8, 0.7, 1.9); g.add(b); const bk = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.3, 8), STD('#ff9a1f')); bk.rotation.x = -HP; bk.position.z = -0.68; g.add(bk); const w = [-1, 1].map(s => { const p = new THREE.Group(); p.position.x = s * 0.15; g.add(p); const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 6), STD('#e9eef2')); m.scale.set(1.7, 0.1, 0.5); m.position.x = s * 0.8; p.add(m); return { p, s }; }); return { g, w }; });

// ---------------- particles ----------------
const SPRAY = []; for (let i = 0; i < 70; i++) SPRAY.push(spr('#ffffff', 1, scene, 0.8));
const SANDP = []; for (let i = 0; i < 40; i++) SANDP.push(spr('#e8d2a0', 1, scene, 0.75));
const DSPL = []; for (let i = 0; i < 24; i++) DSPL.push(spr('#ffffff', 1, scene, 0.85));
const BLIST = [
  { p: [0, 0, 0], t0: 0, n: 20, col: '#ffffff', size: 1.0, spread: 2.2, up: 1.5, life: 0.8, op: 0.8 }, // bounce puffs (set per contact)
  { p: [0, 0, 0], t0: tClonk, n: 18, col: '#ffffff', size: 0.9, spread: 2.5, up: 1.6, life: 0.9, op: 0.8 },
  { p: [0, 0, 0], t0: tTea + 0.6, n: 14, col: '#c9935a', size: 0.6, spread: 1.2, up: 0.8, life: 0.7, op: 0.9 },
  { p: [0, 0, 0], t0: tOffW + 0.55, n: 20, col: '#e8d2a0', size: 1.2, spread: 2.6, up: 1.0, life: 1.1, op: 0.8 },
  { p: [0, 0, 0], t0: tLife + 0.2, n: 26, col: '#ffd60a', size: 0.32, spread: 2.2, up: 2.0, life: 1.0, op: 1 },
  { p: [0, 0, 0], t0: tCarS + 0.05, n: 26, col: '#ffffff', size: 0.3, spread: 2.6, up: 2.4, life: 1.0, op: 1 },
]; const BURSTS = makeBursts(BLIST);

// ---------------- hero motion ----------------
const zHook = mono([[0, 9], [tFront - 0.7, -12.6], [tFront + 0.15, HZP]]);
const tTip = tEdge + 0.2, tLandS = tTip + 0.32, ZS = -19.2, YS = 0.12; // rolls over the bow edge, drops onto the skirt
const zWdrive = t => HZP - (-18.3 - HZP) * -easeIn(clamp((t - tFloor - 0.1) / (tTip - tFloor - 0.1)));
const tLaunch = tWh - 0.06;
const CONT = [tB1, tB2, tHi1, tHi2, tLaunch], APEX = [0.5, 1.4, 2.6, 4.2, 6.2], tHop0 = tB1 - 0.42;
function bounceY(t) { if (t < tHop0) return 0; let a = tHop0, k = 0; while (k < CONT.length && t > CONT[k]) { a = CONT[k]; k++; } if (k >= CONT.length) return 0; const b = CONT[k], u = (t - a) / (b - a); return APEX[k] * 4 * u * (1 - u); }
function contactSq(t) { let s = 0; for (const c of [tLandS, ...CONT.slice(0, 4)]) s += shakeAt(t, c, 1, 0.32); return s; }
// launch point (world) and the lighthouse
const P0L = (() => { const c = craftPos(tLaunch, false); return V3(HX, YS, ZS).add(c); })();
const LHP = V3(Math.round(P0L.x - 32), 0, Math.round(P0L.z - 56)); LHG.position.copy(LHP);
const P1L = V3(LHP.x, LHTOP, LHP.z);
console.warn('P0L', P0L.toArray().map(v => v.toFixed(1)).join(','), 'LHP', LHP.toArray().join(','));
// keeper on the gallery facing the camera side (+x,+z)
const KYAW = Math.atan2(1, 0.9), KP = V3(LHP.x + 1.95, 16.3, LHP.z + 1.75);
// right branch: drive off onto the island beach
const zOff = mono([[tFirst - 0.3, HZP], [tFirst + 0.3, -16.0], [tOffW + 0.6, -22.5], [tOffW + 1.3, -26.5], [tOffW + 1.9, -27.5]]);
const yOff = z => z > -18.2 ? DH : (z < -20.3 ? 0 : DH * (1 - sm((-18.2 - z) / 2.1)));
const HZF = -27.5;

// ---------------- camera ----------------
let HPOS = V3(), CPOS = V3();
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const K = (p, l, fov = 44) => () => [CPOS.clone().add(V3(...p)), CPOS.clone().add(V3(...l)), fov];
const Hh = (p, l, fov = 44) => () => [HPOS.clone().add(V3(...p)), HPOS.clone().add(V3(...l)), fov];
const HL = (p, fov = 44, dy = 0.8) => () => [V3(...p), HPOS.clone().add(V3(0, dy, 0)), fov];
const LC = (p, l, fov = 44) => A([LHP.x + p[0], p[1], LHP.z + p[2]], [LHP.x + l[0], l[1], LHP.z + l[2]], fov);
const IC = (p, l, fov = 44) => A([p[0], p[1], ZI + p[2]], [l[0], l[1], ZI + l[2]], fov);
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const PL = P0L.clone();
const camKeys = [
  [0.0, K([-6, 15, 46], [-4, 0.5, -12], 44)], [tYou - 0.25, K([-5.5, 13.5, 42], [-4, 0.5, -12], 44)],
  ...cut(tYou - 0.2, Hh([2.3, 3.6, 9.6], [0, 1.2, -9], 44)), [tThen - 0.05, Hh([1.9, 3.1, 8.0], [0, 1.4, -9], 44)],
  ...cut(tThen, A([-25, 3.6, -27], [-4, 1.4, -9], 42)), [tRises - 0.3, A([-24, 3.8, -26], [-4, 2.2, -9], 42)],
  ...cut(tRises - 0.26, A([0, 5, -140], [0, 3.6, 0], 17)), [tIts - 0.12, A([0, 5, -138], [0, 3.8, 0], 17)],
  ...cut(tIts - 0.08, K([-24, 15, 54], [-3, 3.5, 2], 42)), [tAndL - 0.12, K([-23, 14.5, 52], [-3, 3.5, 2], 42)],
  ...cut(tAndL - 0.08, () => [V3(24, 13, 64), CPOS.clone().add(V3(0, 2, -6)), 38]), [tWhat - 0.12, () => [V3(24, 13, 64), CPOS.clone().add(V3(0, 2, -6)), 34]],
  ...cut(tWhat - 0.08, Hh([2.4, 3.6, 9.2], [0, 1.0, -10], 44)), [tDrive - 0.15, Hh([2.2, 3.3, 8.4], [0, 1.0, -10], 44)],
  ...cut(tDrive - 0.1, K([-17.5, 4.6, -37], [-4.8, 2.4, -18.8], 46)), [tHi1 - 0.12, K([-17, 4.8, -36.4], [-4.8, 2.8, -18.8], 46)],
  ...cut(tHi1 - 0.08, K([-11, 1.4, -35], [-4.8, 4.6, -19.2], 52)), [tLaunch - 0.04, K([-11, 1.4, -35.5], [-4.8, 5.4, -19.2], 52)],
  ...cut(tLaunch - 0.02, HL([PL.x + 7, PL.y + 3.5, PL.z + 15], 50, 0.6)), [tClonk - 0.26, HL([PL.x + 7, PL.y + 3.5, PL.z + 15], 34, 0.6)],
  ...cut(tClonk - 0.22, LC([18, 21.5, 16], [0, 18.6, 0], 40)), [tKeep - 0.1, LC([16.5, 21.0, 14.6], [0, 18.6, 0], 40)],
  ...cut(tKeep - 0.06, LC([7.4, 18.3, 6.6], [1.2, 18.4, 1.1], 46)), [tAnd3 - 0.08, LC([7.2, 18.2, 6.4], [1.2, 18.5, 1.1], 46)],
  ...cut(tAnd3 - 0.04, LC([36, 15, 31], [0, 16.5, 0], 34)), [tRew0, LC([35, 15, 30], [0, 16.5, 0], 34)],
  ...cut(tRew1, Hh([2.4, 3.6, 9.2], [0, 1.0, -10], 44)), [tHB - 0.08, Hh([2.2, 3.4, 8.6], [0, 1.0, -10], 44)],
  ...cut(tHB - 0.04, Hh([-5.6, 2.4, -8.6], [0, 0.95, 0], 40)), [R3 - 0.04, Hh([-5.3, 2.4, -8.3], [0, 0.95, 0], 40)],
  ...cut(R3, K([34, 24, -60], [0, 1.0, -6], 44)), [tBeep - 0.08, K([30, 23, -58], [0, 1.0, -6], 44)],
  ...cut(tBeep - 0.05, K([-11.6, 3.3, -24.6], [-6.1, 2.0, -15.7], 36)), [R4 - 0.04, K([-11.3, 3.3, -24.2], [-6.0, 2.0, -15.7], 36)],
  ...cut(R4, K([-26, 2.8, -25], [-19.5, 0.6, -3], 38)), [tJumps - 0.36, K([-25.5, 2.8, -24], [-19.5, 0.6, -3], 38)],
  ...cut(tJumps - 0.32, Hh([1.5, 3.4, -17.5], [-1.2, 2.9, 0], 44)), [R5 - 0.04, Hh([1.5, 3.4, -17], [-1.2, 2.9, 0], 44)],
  ...cut(R5, K([-22, 22, 42], [0, 0, -60], 40)), [tComes - 0.1, K([-20, 20, 38], [0, 0, -60], 40)],
  ...cut(tComes - 0.06, IC([31, 5.5, -40], [0, 1.6, -9], 40)), [tAnd5 - 0.1, IC([30, 5.2, -39], [0, 1.4, -9], 40)],
  ...cut(tAnd5 - 0.06, HL([-7, 3.0, ZI - 37], 44, 0.9)), [R6 - 0.04, HL([-7, 3.0, ZI - 37], 42, 0.9)],
  ...cut(R6, IC([12.6, 6.4, -27], [9.6, 4.9, -12.6], 32)), [tThrows - 0.3, IC([12.4, 6.3, -26.4], [9.6, 4.9, -12.6], 32)],
  ...cut(tThrows - 0.26, IC([-14, 7.5, -37], [2.4, 3.2, -20], 46)), [tLife - 0.14, IC([-13.6, 7.3, -36.4], [2.4, 3.0, -20], 46)],
  ...cut(tLife - 0.1, Hh([-5.4, 3.0, -7.6], [0, 1.0, 0], 40)), [R7, Hh([-5.8, 3.2, -8.2], [0, 1.0, 0], 40)],
  [tOutro, Hh([-7.5, 4.2, -11.5], [0.4, 1.2, 0.5], 40)], [TOTAL, Hh([-10.5, 6.2, -17.5], [1.2, 1.4, 2.5], 40)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------- update ----------------
let screen = {}; const CW = (x, y, z) => CR.localToWorld(V3(x, y, z));
const _q = new THREE.Quaternion(), _e = new THREE.Euler();
function update(t) {
  gt = t; const right = isRight(t);
  // craft
  const cp = craftPos(t, right); const k = kInf(t, right); const v = vn(t, right); const onSea = cp.z < ZSH - 10 && (!right || cp.z > ZI + 30);
  const bob = sm((k - 0.6) / 0.4) * (right ? 1 - sm((t - tStop + 0.3) / 0.6) : 1);
  CR.position.copy(cp); CR.position.y += bob * 0.08 * Math.sin(t * 2.1); CR.rotation.set(bob * (0.01 * Math.sin(t * 1.3) - 0.012 * v / VC), 0, bob * 0.008 * Math.sin(t * 1.1 + 1), 'YXZ'); CR.updateMatrixWorld(true); CPOS.copy(cp);
  SKIRT.morphTargetInfluences[0] = k;
  const dk = back(clamp((t - (tRises - 0.05)) / 0.55)); DUCTS.scale.setScalar(DSC * Math.max(0.001, dk)); DUCTS.visible = t > tRises - 0.06 || right;
  if (right) DUCTS.scale.setScalar(DSC);
  const spin = right ? 40 * (Fint(t, tHover - 0.2, tLeav + 0.4) - Fint(t, tStop - 0.2, tStop + 1.8)) : 40 * Fint(t, tHover - 0.2, tLeav + 0.4); PROPS.forEach((p, i) => p.rotation.z = (i ? -1 : 1) * spin);
  BRD.userData.back.visible = right || t > tHover - 0.1; BRD.rotation.y = right ? PI : PI * clamp(back(clamp((t - tHover + 0.05) / 0.5)), 0, 1.2);
  BRG.userData.flag.rotation.y = 0.35 * Math.sin(t * 7) * (v / VC + 0.2); BRG.userData.wheel.rotation.z = right ? 0 : 0.6 * Math.sin(t * 1.3) * ramp(t, tLeav, tLeav + 1);
  // wake
  { const len = clamp(-(cp.z + 20) - (ZSH * -1) - 2, 0, 140) * (right ? 1 - ramp(t, tDec0 + 0.5, tStop) : 1); WAKE.visible = false && len > 1; if (WAKE.visible) { WAKE.scale.set(30, len, 1); WAKE.position.set(0, 0.06, cp.z + 20 + len / 2); WAKE.material.opacity = 0.5 * clamp(v / VC + 0.2); } }
  // hero
  let lp = null, wp = V3(), yaw = 0, pitch = 0, roll = 0, sq = 1;
  if (!right) {
    if (t < tFloor + 0.1) lp = V3(HX, DH, zHook(t));
    else if (t < tTip) lp = V3(HX, DH, zWdrive(t));
    else if (t < tLandS) { const u = (t - tTip) / (tLandS - tTip); lp = V3(HX, lerp(DH, YS, easeIn(u)), lerp(-18.3, ZS, u)); pitch = -0.35 * Math.sin(PI * u * 0.8); }
    else if (t < tLaunch) { const by = bounceY(t); lp = V3(HX, YS + by, ZS); const ph = (t - tHop0); pitch = t < tHop0 ? -0.18 + 0.05 * Math.sin(t * 9) : 0.12 * Math.sin(ph * 4.5); roll = t < tHop0 ? 0 : 0.08 * Math.sin(ph * 3.3); sq = 1 - 0.28 * contactSq(t) + (by > 0.3 ? 0.06 : 0); }
    else if (t < tClonk) { const u = (t - tLaunch) / (tClonk - tLaunch); wp.copy(P0L).lerp(P1L, u); wp.y += 18 * 4 * u * (1 - u); pitch = -2 * PI * ease(u); yaw = 0.5 * ease(u); roll = 0.3 * Math.sin(PI * u); }
    else { wp.copy(P1L); const ls = shakeAt(t, tClonk, 1, 0.5); sq = 1 - 0.25 * ls; const yr = Math.max(0, t - (tRound - 0.35)); yaw = 0.5 + 2.4 * (yr - (1 - Math.exp(-yr * 3)) / 3); roll = 0.1 * Math.sin((t - tClonk) * 6) * Math.exp(-(t - tClonk) * 0.9); pitch = 0.07 * Math.sin((t - tClonk) * 4.4 + 1) * Math.exp(-(t - tClonk) * 0.6); }
  } else {
    if (t < tFirst - 0.3) lp = V3(HX, DH, HZP);
    else { const z = zOff(t); lp = V3(HX, yOff(z), z); const dz = 0.05; pitch = -Math.atan2(yOff(z) - yOff(z - dz), dz) * 0.9; const ls = shakeAt(t, tOffW + 0.55, 1, 0.4); sq = 1 - 0.22 * ls; }
  }
  if (lp) { hero.position.copy(CW(lp.x, lp.y, lp.z)); _q.setFromEuler(_e.set(pitch, yaw, roll, 'YXZ')); hero.quaternion.copy(CR.quaternion).multiply(_q); }
  else { hero.position.copy(wp); hero.rotation.set(pitch, yaw, roll, 'YXZ'); }
  HB.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); HB.position.y = (t < tFront + 0.2 && !right) ? 0.01 * Math.sin(t * 40) : 0;
  hero.updateMatrixWorld(true); HPOS.copy(hero.position);
  { const wd = right ? (t > tFirst - 0.3 ? -(zOff(t) - HZP) : 0) : (t < tFloor + 0.1 ? -(zHook(t) - 9) : (t < tTip ? -(zWdrive(t) - 9) + 0 : 30)); const spinW = !right && t > tTip && t < tClonk ? (t - tTip) * 30 : 0; hero.userData.wheels.forEach(w => w.rotation.x = -wd / 0.34 - spinW); }
  // lights
  const hz = right && t > tHaz && ((t - tHaz) % 0.8) < 0.45; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 2.5 : 0;
  const lampsOn = !right && t > tHead - 0.1; BEAMS.visible = lampsOn; HLF.forEach(s => s.visible = lampsOn);
  hero.userData.hl.emissiveIntensity = lampsOn ? 2.2 : (right && t > tEngine ? 0.15 : 0.6);
  // captain on his bridge
  { const base = V3(9.6, DH + 2.2, -12.2); const waveA = right && t > tWaves - 0.3 && t < tThrows - 0.05; const thr = right ? clamp((t - (tThrows - 0.1)) / 0.55) : 0;
    const o = { pos: base, yaw: PI, mood: (!right && t > tFloor + 0.4) ? 'shock' : 'happy', armL: [0.3, 1.1], armR: [0.3, 1.1], nod: 0.05, look: 0 };
    if (!right && t > tLeav - 0.2 && t < tFloor + 0.4) { o.armL = [0.25, 1.25 + 0.1 * Math.sin(t * 2)]; o.armR = [0.25, 1.25 - 0.1 * Math.sin(t * 2)]; }
    if (!right && t > tFloor + 0.4) { o.armL = [2.6, 0.2]; o.armR = [2.6, 0.2]; o.look = -0.5; }
    if (right && t > tAhoy - 0.2 && t < tAhoy + 1.2) { o.armR = [2.5 + 0.3 * Math.sin(t * 10), 0.3]; }
    if (right && t > tCapt - 0.3) o.look = -0.45;
    if (waveA) { o.armR = [2.4 + 0.35 * Math.sin(t * 10), 0.3]; o.armL = [0.4 + 0.3 * Math.sin(t * 10), 0.6]; }
    if (right && t > tThrows - 0.1) { o.armR = thr < 1 ? [0.6 + 2.0 * Math.sin(PI * Math.min(1, thr * 0.9 + 0.1)), 1.6 - 1.2 * thr] : [0.5, 1.0]; o.armL = [0.3, 1.0]; o.look = -0.55; }
    if (right && t > tCarS - 0.1) { o.armL = [2.6 + 0.3 * Math.sin(t * 9), 0.2]; o.armR = [2.6 - 0.3 * Math.sin(t * 9), 0.2]; }
    pose(CAPT, o); }
  // keeper + mug
  { const shock = t > tClonk + 0.2; const o = { pos: KP, yaw: KYAW, mood: shock ? 'shock' : 'happy', armR: shock ? [0.4, 1.3] : [0.35, 1.25 + 0.2 * Math.sin(t * 1.3)], armL: shock ? [0.9, 0.5] : [0.2, 0.1], nod: shock ? -0.55 : 0.05, look: shock ? -0.4 : 0 };
    pose(KEEP, o); KEEP.g.visible = !right; KEEP.arms[1].updateMatrixWorld(true); const hand = KEEP.arms[1].localToWorld(V3(0, -0.52, 0.1));
    const tRel = tDrops + 0.15; MUG.visible = !right; if (t < tRel) { MUG.position.copy(hand); MUG.rotation.set(0, 0, 0); } else { const u = t - tRel; MUG.position.copy(RELP).add(V3(0.6 * u, -0.5 * 9.8 * u * u, 0.5 * u)); MUG.position.y = Math.max(1.6, MUG.position.y); MUG.rotation.set(u * 5, 0, u * 7); } }
  // ticket: prints from the machine, flutters onto the windscreen
  { const tA = tPrints - 0.05, tB = tFerry - 0.05, tC = tTicket + 0.1; TICK.visible = right && t > tA - 0.02 && t < tFirst + 0.4; if (TICK.visible) {
      const slot = CW(-7.4, DH + 1.3, -16.7); const glassN = V3(0, 0.645, -0.764).applyQuaternion(hero.quaternion); const gp = hero.localToWorld(V3(-0.25, 1.02, -1.13)).addScaledVector(glassN, 0.1);
      if (t < tB) { const u = clamp((t - tA) / 0.5); TICK.position.copy(slot).add(V3(0, -0.16 * u, -0.08)); TICK.scale.set(1, Math.max(0.01, u), 1); TICK.quaternion.copy(CR.quaternion); TICK.rotateX(-0.2); }
      else if (t < tC) { const u = (t - tB) / (tC - tB); TICK.position.copy(slot).lerp(gp, ease(u)); TICK.position.y += 1.1 * Math.sin(PI * u) + 0.12 * Math.sin(u * 20); TICK.scale.setScalar(1); TICK.quaternion.copy(CR.quaternion); TICK.rotateY(Math.sin(u * 14) * 0.6 * (1 - u)); TICK.rotateZ(Math.sin(u * 11) * 0.5 * (1 - u)); }
      else { TICK.position.copy(gp); TICK.lookAt(gp.clone().add(glassN)); const ls = shakeAt(t, tC, 1, 0.3); TICK.scale.setScalar(1 + 0.2 * ls); } } }
  payScrM.color.set(right && t > tBeep - 0.05 && t < tTicket + 0.3 && Math.sin(t * 18) > 0 ? '#ffffff' : '#7ad0ff');
  // dolphins alongside (craft-local, sea level = -lift)
  const seaL = -cp.y; const dolOn = right && t > tDol - 0.6 && t < R5;
  DOLS.forEach((d, i) => { d.g.visible = dolOn; if (!dolOn) return; const per = 1.7, ph = ((t - tDol + 0.6) / per + i * 0.37) % 1; const x = [-18.5, -22.5, -20.5][i], z0 = [-10, -2, 6][i]; const u = clamp(ph / 0.62); const y = ph < 0.62 ? -0.9 + 2.6 * Math.sin(PI * u) : -3; const dyu = 2.6 * PI * Math.cos(PI * u);
    const pl = V3(x, seaL + y, z0 - 6 * u); d.g.position.copy(CW(pl.x, pl.y, pl.z)); d.g.rotation.set(Math.atan2(dyu, 6), 0, 0, 'YXZ'); d.g.quaternion.premultiply(CR.quaternion); d.tail.rotation.x = 0.4 * Math.sin(t * 12 + i); });
  { const tm = tOver + 0.12, ta = tm - 0.72, tb = tm + 0.72; const on = right && t > ta && t < tb; JUMPER.g.visible = on; if (on) { const u = (t - ta) / (tb - ta); const S0 = [-17, -11.5], C0 = [-5.1, -15.35], E0 = [8, -25]; const bx = (1 - u) ** 2 * S0[0] + 2 * u * (1 - u) * C0[0] + u * u * E0[0], bz = (1 - u) ** 2 * S0[1] + 2 * u * (1 - u) * C0[1] + u * u * E0[1];
      const tx = 2 * (1 - u) * (C0[0] - S0[0]) + 2 * u * (E0[0] - C0[0]), tz = 2 * (1 - u) * (C0[1] - S0[1]) + 2 * u * (E0[1] - C0[1]); const y = seaL - 0.8 + (DH + 3.4 - seaL + 0.8) * 4 * u * (1 - u) * 1.0; const dy = (DH + 4.2 - seaL) * 4 * (1 - 2 * u);
      JUMPER.g.position.copy(CW(bx, y, bz)); JUMPER.g.rotation.set(Math.atan2(dy, Math.hypot(tx, tz)), Math.atan2(-tx, -tz), 0.25 * Math.sin(PI * u), 'YXZ'); JUMPER.g.quaternion.premultiply(CR.quaternion); JUMPER.tail.rotation.x = 0.5 * Math.sin(t * 14); } }
  // dolphin splashes
  DSPL.forEach((s, i) => { s.visible = false; if (!dolOn && !(right && t > tOver - 0.7 && t < tOver + 1.6)) return; const a = ((t * 1.4 + i / DSPL.length) % 1); const j = i % 4; let pl;
    if (j < 3) { const x = [-18.5, -22.5, -20.5][j], z0 = [-10, -2, 6][j]; const per = 1.7; const ph = ((t - a * 0.7 - tDol + 0.6) / per + j * 0.37) % 1; if (!dolOn || ph > 0.3) return; pl = V3(x + (hash(i) - 0.5) * 1.5, seaL + 0.2 + a * 1.4, z0 - 6 * (ph < 0.31 ? 0 : 1) + (hash(i + 3) - 0.5) * 1.5); }
    else { const tm = tOver + 0.84; if (t < tm || t > tm + 0.9) return; const u = (t - tm) / 0.9; pl = V3(8 + (hash(i) - 0.5) * 2.5, seaL + 0.3 + u * 2.2 * hash(i + 5), -25 + (hash(i + 2) - 0.5) * 2.5); s.material.opacity = 0.85 * (1 - u); }
    s.visible = true; s.position.copy(CW(pl.x, pl.y, pl.z)); s.scale.setScalar(0.6 + a * 1.4); if (j < 3) s.material.opacity = 0.8 * (1 - a); });
  // lifebuoy: in the captain's hand, thrown, drops around the car and grows to car size
  { const tA = tThrows + 0.32, tB = tLife + 0.05; const on = right && t > tPres - 0.4; BUOY.visible = on; if (on) { CAPT.arms[1].updateMatrixWorld(true); const hand = CAPT.arms[1].localToWorld(V3(0, -0.5, 0.15)); const target = hero.localToWorld(V3(0, 0.72, 0));
      let mk = 0; if (t < tA) { BUOY.position.copy(hand); BUOY.rotation.set(HP * 0.9, 0, 0); }
      else if (t < tB) { const u = (t - tA) / (tB - tA); BUOY.position.copy(hand).lerp(target.clone().add(V3(0, 2.4, 0)), ease(u)); BUOY.position.y += 3.0 * Math.sin(PI * u); BUOY.rotation.set(HP * 0.9 * (1 - u), u * 8, 0); }
      else { const u = clamp((t - tB) / 0.35); BUOY.position.copy(target).add(V3(0, 2.4 * (1 - easeIn(u)), 0)); BUOY.quaternion.copy(hero.quaternion); mk = ramp(t, tB - 0.05, tB + 0.35); const ls = shakeAt(t, tB + 0.35, 1, 0.45) + shakeAt(t, tCarS + 0.05, 0.8, 0.5); BUOY.scale.set(1 + 0.12 * ls, 1 - 0.3 * ls, 1 + 0.12 * ls); }
      if (t < tB) BUOY.scale.setScalar(1.25); BUOY.morphTargetInfluences[0] = mk; } }
  // gulls circle over the craft
  GULLS.forEach((g, i) => { const a = t * 0.5 + i * 2.1, r = 14 + i * 4; const pl = V3(Math.cos(a) * r - 2, DH + 9 + i * 1.5 + Math.sin(t * 1.3 + i), Math.sin(a) * r - 4); g.g.position.copy(CW(pl.x, pl.y, pl.z)); g.g.rotation.set(0, -a + PI, 0.3); g.w.forEach(w => w.p.rotation.z = w.s * 0.5 * Math.sin(t * 7 + i)); });
  // camera
  const cc = cam(t);
  // spray around the skirt while moving over the sea
  const spOn = onSea && v > 2; SPRAY.forEach((s, i) => { s.visible = false; if (!spOn) return; const life = 1.0, a = ((t * 1.25 + i / SPRAY.length) % 1), age = a * life, te = t - age; const side = i % 3; const r = hash(i * 7), r2 = hash(i * 13);
    let lx, lz, nx = 0, nz = 0; if (side === 0) { lx = -(DA + 1.8); lz = -14 + 32 * r; nx = -1; } else if (side === 1) { lx = DA + 1.8; lz = -14 + 32 * r; nx = 1; } else { lx = -DA + 2 * DA * r; lz = DB + 1.8; nz = 1; }
    const c0 = craftPos(te, right); const p = V3(c0.x + lx + nx * (2 + 3 * r2) * age, 0.4 + 4.5 * age - 5 * age * age, c0.z + lz + nz * (2 + 3 * r2) * age + 2 * age); s.position.copy(p); s.visible = true; s.scale.setScalar(0.8 + a * 2.2); s.material.opacity = 0.55 * (1 - a) * Math.min(1, a * 6) * clamp((p.distanceTo(cc.p) - 6) / 10) * clamp(v / VC + 0.1); });
  // sand puffs while inflating / deflating
  const sdOn = (!right && t > tInfl - 0.4 && t < tLeav + 1.2) || (right && t > tComes - 0.1 && t < tGently + 1.0); SANDP.forEach((s, i) => { s.visible = sdOn && (cp.z > ZSH + 5 || right); if (!s.visible) return; const a = ((t * 1.1 + i / SANDP.length) % 1); const ang = hash(i * 5) * PI * 2; const ex = Math.cos(ang), ez = Math.sin(ang); const lx = Math.sign(ex) * Math.min(DA + 1.5, Math.abs(ex) * 22), lz = Math.sign(ez) * Math.min(DB + 1.5, Math.abs(ez) * 26);
    s.position.set(cp.x + lx + ex * a * 3, 0.3 + a * 1.6, cp.z + lz + ez * a * 3); s.scale.setScalar(1 + a * 3); s.material.opacity = 0.7 * (1 - a) * Math.min(1, a * 5) * (right ? 1 - ramp(t, tGently + 0.4, tGently + 1.0) : 1 - ramp(t, tLeav + 0.6, tLeav + 1.2)); });
  // bursts: bounce contacts
  { let cb = tLandS; for (const c of [tLandS, ...CONT.slice(0, 4)]) if (t > c) cb = c; BLIST[0].t0 = cb; const cpp = craftPos(cb, false); BLIST[0].p = [HX, cpp.y + 0.2, cpp.z + ZS - 1.0];
    BLIST[1].p = [P1L.x, P1L.y + 0.4, P1L.z]; BLIST[2].p = [RELP.x + 1.2, 1.8, RELP.z + 1.0]; const hf = craftPos(TOTAL, true); BLIST[3].p = [HX, 0.2, hf.z + HZF]; BLIST[4].p = [HX, 1.4, hf.z + HZF]; BLIST[5].p = [HX, 1.6, hf.z + HZF]; }
  BURSTS.update(t);
  // camera apply
  const pu = right ? punch(t, tTicket + 0.1, 0.05) * punch(t, tOver + 0.1, 0.06) * punch(t, tOffW + 0.55, 0.05) * punch(t, tLife + 0.4, 0.06) * punch(t, tCarS + 0.05, 0.08) * punch(t, tPassed + 0.1, 0.06)
    : punch(t, tRumble, 0.04) * punch(t, tHover, 0.06) * punch(t, tB1, 0.05) * punch(t, tB2, 0.05) * punch(t, tHi1, 0.05) * punch(t, tHi2, 0.06) * punch(t, tClonk, 0.08) * punch(t, tDrops, 0.05);
  camera.fov = cc.fov * pu; camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tOffW + 0.55, 0.06, 0.4) + (onSea && v > 6 ? 0.012 : 0) : shakeAt(t, tRumble, 0.14, 1.1) + (t > tRumble && t < tRises ? 0.025 : 0) + shakeAt(t, tClonk, 0.2, 0.5) + (onSea && v > 6 && t < tLaunch ? 0.012 : 0);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.08 * Math.sin(phs) + sk * Math.sin(t * 61), 0.05 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const keepShot = !right && t > tKeep - 0.06 && t < tAnd3 - 0.04, payShot = right && t > tBeep - 0.05 && t < R4;
  if (keepShot) setFocus(cc.p.distanceTo(KEEP.head.getWorldPosition(V3())), 0.5); else if (payShot) setFocus(cc.p.distanceTo(CW(-6.0, 2.0, -15.7)), 0.4); else setFocus(10, 0);
  CAPT.head.updateMatrixWorld(true); KEEP.head.updateMatrixWorld(true);
  screen = { capt: project(CAPT.head.getWorldPosition(V3()).add(V3(0, 0.9, 0))), keep: project(KEEP.head.getWorldPosition(V3()).add(V3(0, 0.8, 0))), car: project(hero.localToWorld(V3(0, 2.0, 0))) };
}
// mug release point (keeper hand at the drop moment)
const RELP = (() => { pose(KEEP, { pos: KP, yaw: KYAW, mood: 'shock', armR: [0.4, 1.3], armL: [0.9, 0.5], nod: -0.55 }); KEEP.g.updateMatrixWorld(true); return KEEP.arms[1].localToWorld(V3(0, -0.52, 0.1)); })();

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
    P_('BEST PARKING SPACE', GREEN, tFront - 0.1, tThen - 0.1, 52, iconHeart);
    floatText('RUMBLE...', W / 2, 640, t, tRumble - 0.05, tCarP, 110, '#ffffff', -0.05);
    floatText('PFFFFF!', W / 2 + 60, 660, t, tInfl - 0.1, tRises - 0.1, 120, YEL, 0.06);
    P_('CAR PARK = HOVERCRAFT', RED, tHover - 0.05, tWhat - 0.1, 52, iconWarn);
    floatText('VROOM!', W / 2 - 120, 640, t, tFloor, tDrive + 0.3, 120, YEL, -0.08);
    floatText('BOING!', W / 2 - 140, 660, t, tB1, tB2, 120, '#ffffff', -0.08); floatText('BOING!', W / 2 + 140, 620, t, tB2, tHi1, 130, YEL, 0.08);
    P_('EDGE: RUBBER', RED, tRub - 0.05, tB1 - 0.06, 54, iconWarn); P_('HIGHER...', RED, tHi1 - 0.05, tLaunch - 0.1, 56, iconWarn);
    floatText('WHOOSH!', W / 2, 640, t, tLaunch + 0.05, tClonk - 0.15, 130, '#ffffff', -0.05);
    floatText('CLONK!', W / 2, 1480, t, tClonk, tKeep - 0.2, 140, YEL, 0.05);
    bubble('MY TEA!', screen.keep, tDrops + 0.05, tAnd3 - 0.08, 56);
    P_('NEW LIGHTHOUSE LAMP', RED, tRound - 0.1, tRew0, 52, iconX);
  }
  if (right && t < tOutro) {
    P_('ENGINE OFF', GREEN, tEngine - 0.05, tHB - 0.06, 58, iconCheck); P_('HANDBRAKE ON', GREEN, tHB, tHaz - 0.06, 58, iconCheck); P_('HAZARDS ON', GREEN, tHaz, R3, 58, iconCheck);
    P_('PASSENGER NOW', GREEN, tPass - 0.05, tBeep - 0.08, 58, iconCheck);
    floatText('BEEP!', W / 2 + 120, 640, t, tBeep, tPrints, 120, YEL, 0.06);
    P_('FERRY TICKET: 1 CAR', GREEN, tTicket + 0.1, R4, 54, iconCheck);
    P_('DOLPHIN ESCORT', GREEN, tAlong - 0.1, tJumps - 0.36, 56, iconHeart);
    floatText('SPLASH!', W / 2, 620, t, tOver + 0.8, R5, 130, '#ffffff', -0.05);
    P_('LAND AHOY!', GREEN, tAhoy - 0.1, tComes - 0.1, 58, iconCheck);
    floatText('SSSSSS...', W / 2, 640, t, tComes, tAnd5, 110, '#ffffff', -0.04);
    P_('FIRST OFF', GREEN, tFirst - 0.05, R6, 58, iconCheck);
    bubble('BYE BYE!', screen.capt, tWaves - 0.1, tThrows - 0.3, 58);
    P_('NEW: CAR-SIZED LIFEBUOY', GREEN, tCarS - 0.1, R7, 48, iconHeart);
  }
}
start(update, hud);
