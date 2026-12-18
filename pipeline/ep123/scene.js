// Episode 118 (classic format, LOOK2): you wait at a red light on a little motorway bridge - the bridge lifts off its pillars, it's on a giant lorry, and it drives off with you on it.
// wrong: honk, flash, rev -> the driver thinks it's a race -> full speed, duck under a real bridge -> cranes lower your bridge over a river, the mayor cuts the ribbon, your car is the bronze monument.
// right: handbrake, hazards: you're a wide load -> police escort, every lane clears -> glide past the jam, everyone waves -> flash twice at your exit, the driver stops -> the bridge tilts down like a ramp, you roll off, the police give you an orange beacon.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, makeLandscape, plane, box, asphaltTex, instanced, grassMat,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: motorway along z (traffic on x>0 drives to -z), our little bridge crosses it along x at z = 0. The transporter (LG) drives to -z, its deck (DECK) spans x.

// ---------------- timing ----------------
const tRoad = WT('hook1', 'roadworks'), tRed = WT('hook1', 'red'), tWait = WT('hook1', 'wait');
const tEng = WT('hook2', 'engine'), tBeep = WT('hook2', 'beep'), tBeep3 = WT('hook2', 'beep', 2), tThe = WT('hook2', 'the', 1), tLifts = WT('hook2', 'lifts'), tPill = WT('hook2', 'pillars'), tIts = WT('hook2', "it's"), tGiant = WT('hook2', 'giant'), tLorry = WT('hook2', 'lorry'), tDrives = WT('hook2', 'drives'), tWithH = WT('hook2', 'with'), tWhat = WT('hook2', 'what'), tQ1 = S('wrong1').start - 0.1;
const tHonk = WT('wrong1', 'honk'), tFlash = WT('wrong1', 'flash'), tRev = WT('wrong1', 'rev'), tGet = WT('wrong1', 'get'), tButW = WT('wrong2', 'but'), tRace = WT('wrong2', 'race'), tFull = WT('wrong2', 'full'), tMotor = WT('wrong2', 'motorway');
const tReal = WT('wrong3', 'real'), tDuck = WT('wrong3', 'duck'), tThenW = WT('wrong3', 'then'), tCranes = WT('wrong3', 'cranes'), tRiver = WT('wrong3', 'river'), tMayor = WT('wrong3', 'mayor'), tCuts = WT('wrong3', 'cuts'), tRibbon = WT('wrong3', 'ribbon'), tAndW = WT('wrong3', 'and'), tCarW = WT('wrong3', 'car'), tNew = WT('wrong3', 'new'), tMonu = WT('wrong3', 'monument');
const tHB = WT('right2', 'handbrake'), tHaz = WT('right2', 'hazards'), tYoure = WT('right2', "you're"), tWide = WT('right2', 'wide');
const tPol = WT('right3', 'police'), tBlue = WT('right3', 'blue'), tEvery = WT('right3', 'every'), tClears = WT('right3', 'clears');
const tGlide = WT('right4', 'glide'), tJam = WT('right4', 'jam'), tEvery4 = WT('right4', 'everyone'), tWaves = WT('right4', 'waves');
const tExit = WT('right5', 'exit'), tFl5 = WT('right5', 'flash'), tTwice = WT('right5', 'twice'), tDrv5 = WT('right5', 'driver'), tWav5 = WT('right5', 'waves'), tStops = WT('right5', 'stops');
const tComes = WT('right6', 'comes'), tRoll = WT('right6', 'roll'), tPol6 = WT('right6', 'police'), tOrange = WT('right6', 'orange'), tRoof = WT('right6', 'roof');
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const isRight = t => t > tRew0 + 0.5;
const tR3 = S('right3').start - 0.15, tR4 = S('right4').start - 0.15, tR5 = S('right5').start - 0.15, tR6 = S('right6').start - 0.15, tR7 = S('right7').start - 0.25;
const PX = 6000, DY = 6.5, DL = 14.5, DW = 4, HX = 3, HZ_ = -1.8; // river set offset, deck top at rest, deck half length / half width, hero spot on the deck (deck-local)
const TH = 0.255; // exit tilt (rad)

// ---------------- speed tables (pure functions of t) ----------------
const DT = 0.005;
function table(t0, t1, z0, v) { const n = Math.ceil((t1 - t0) / DT) + 2, Z = new Float32Array(n); Z[0] = z0; for (let i = 1; i < n; i++) Z[i] = Z[i - 1] - v(t0 + (i - 0.5) * DT) * DT; return t => { const u = clamp((t - t0) / DT, 0, n - 1.001), i = Math.floor(u); return lerp(Z[i], Z[i + 1], u - i); }; }
const vW = t => 6 * ramp(t, tDrives - 0.2, tDrives + 1.2) + 24 * ramp(t, tRace + 0.1, tFull + 0.7);
const ZW = table(0, tRew0 + 0.2, 0, vW);
const vR0 = vW(REW_TARGET);
const vR = t => lerp(vR0, 11, ramp(t, tRew1 + 0.3, S('right3').start)) * (1 - ramp(t, tStops - 1.7, tStops + 0.35));
const ZR = table(tRew1, TOTAL + 0.5, ZW(REW_TARGET), vR);
const Zl = t => isRight(t) ? ZR(Math.max(t, tRew1)) : ZW(Math.min(t, tRew0 + 0.1));
const tPU = tDuck + 0.32, ZD = ZW(tPU); // second (real) bridge
const ZS = ZR(tStops + 0.5); // exit side road
const ZG = ZR(tExit) - 46; // exit gantry
console.warn('ZD', ZD.toFixed(1), 'ZS', ZS.toFixed(1), 'Zw(rew)', ZW(REW_TARGET).toFixed(1), 'vR0', vR0.toFixed(2));
// deck lift above rest (wrong / right)
const LIFT = 2.4; const liftAt = t => { if (isRight(t)) return LIFT; return LIFT * ramp(t, tLifts - 0.05, tPill + 0.3) - (LIFT + 2.1) * ramp(t, tDuck - 0.5, tDuck + 0.02); };
const exitU = t => isRight(t) ? ramp(t, tComes - 0.12, WT('right6', 'down') + 0.45) * (1 - ramp(t, tOutro + 0.6, tOutro + 2.4)) : 0;

// ---------------- world ----------------
scene.background = new THREE.Color('#8fcbf5');
const inWorld = new THREE.Group(); scene.add(inWorld); const n0 = scene.children.length;
const onSide = (x, z) => x < -12 && x > -140 && Math.abs(z - ZS) < 14;
makeLandscape({ avoid: (x, z) => Math.abs(x) < 34 || (Math.abs(z) < 26) || Math.abs(z - ZD) < 26 || onSide(x, z), fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 30 || Math.abs(z) < d / 2 + 24 || Math.abs(z - ZD) < d / 2 + 24, seed: 118, trees: 1500, near: [0, -300, 140, 700] });
scene.children.slice(n0).forEach(o => inWorld.add(o));
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const gp = (...a) => { const m = plane(...a); inWorld.add(m); return m; }; const wb = (w, h, d, m, x, y, z, c = true, r = true, p = inWorld) => box(w, h, d, m, x, y, z, c, r, p);
const asM = L('#ffffff', { map: asphaltTex, emissive: '#2c2f33', emissiveIntensity: 1, ...ofs(2) }), wl = L('#ffffff', ofs(4)), yl = L('#ffd21f', ofs(4));
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const conM = L('#c9c3b6'), conD = L('#a9a397'), stM = STD('#a9afb8', { metalness: 0.8, roughness: 0.3 }), dkM = STD('#33383f', { roughness: 0.7 });
// motorway: 3 lanes + hard shoulder each way, no central barrier
gp(-13.2, 13.2, -820, 320, asM, 0.03, 9);
for (const s of [-1, 1]) { for (const x of [3.5, 7]) for (let z = -816; z < 316; z += 12) gp(s * x - 0.08, s * x + 0.08, z, z + 5, wl, 0.04, 4); gp(s * 10.5 - 0.1, s * 10.5 + 0.1, -820, 320, wl, 0.04, 4); gp(s * 0.12 - 0.07, s * 0.12 + 0.07, -820, 320, yl, 0.04, 4); gp(s * 13.2, s * 13.9, -820, 320, L('#8d8a82'), 0.05, 4); }
// embankment road (earth wedge, top at DY) beyond each abutment, along x
function embank(x0, x1, z, top, par = inWorld) { const sh = new THREE.Shape(); sh.moveTo(-19, 0); sh.lineTo(-7, top); sh.lineTo(7, top); sh.lineTo(19, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: Math.abs(x1 - x0), bevelEnabled: false }); g.rotateY(HP); const m = new THREE.Mesh(g, L('#7fb84a', { map: grassMat.map })); m.position.set(Math.min(x0, x1), 0, z); m.receiveShadow = true; par.add(m);
  const pp = (...a) => { const q = plane(...a); par.add(q); return q; }; pp(Math.min(x0, x1), Math.max(x0, x1), z - 4.2, z + 4.2, asM, top + 0.03, 9); for (let x = Math.min(x0, x1); x < Math.max(x0, x1); x += 9) pp(x, x + 4, z - 0.08, z + 0.08, wl, top + 0.04, 4); for (const s of [-1, 1]) { pp(Math.min(x0, x1), Math.max(x0, x1), z + s * 3.6 - 0.07, z + s * 3.6 + 0.07, wl, top + 0.04, 4); wb(Math.abs(x1 - x0), 0.5, 0.25, conD, (x0 + x1) / 2, top + 0.25, z + s * 4.6, false, true, par); } }
function abut(xs, z, top) { const g = new THREE.Group(); inWorld.add(g); wb(3.5, top - 1.2, 11, conM, xs * 16.2, (top - 1.2) / 2, z, true, true, g); wb(0.6, top, 11, conD, xs * 17.7, top / 2, z, true, true, g); return g; }
for (const s of [-1, 1]) { embank(s * 17.9, s * 420, 0, DY); abut(s, 0, DY); for (const zz of [-2.6, 2.6]) ad(cyl(0.6, DY - 1.2, 22), conM, s * 13.65, (DY - 1.2) / 2, zz, inWorld); wb(1.3, 0.5, 7, conD, s * 13.65, DY - 1.45, 0, true, true); }
// the real bridge (wrong branch), underside at 6.2
const RB = new THREE.Group(); RB.position.z = ZD; inWorld.add(RB); { const top = 7.6; ad(new THREE.BoxGeometry(35.4, 1.3, 9), conM, 0, 6.85, 0, RB); ad(new THREE.BoxGeometry(35.4, 0.6, 0.35), conD, 0, 7.8, -4.3, RB); ad(new THREE.BoxGeometry(35.4, 0.6, 0.35), conD, 0, 7.8, 4.3, RB); for (const s of [-1, 1]) { for (const zz of [-2.8, 2.8]) ad(cyl(0.6, 6.2, 22), conM, s * 16.3, 3.1, zz, RB); ad(new THREE.BoxGeometry(1.6, 0.5, 8), conD, s * 16.3, 6.0, 0, RB); }
  const sgT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#f4f4f0'; g.fillRect(0, 0, w, h); g.fillStyle = '#d61f2b'; g.fillRect(8, 8, w - 16, h - 16); g.fillStyle = '#fff'; g.fillRect(20, 20, w - 40, h - 40); g.fillStyle = '#111'; g.font = '900 104px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MAX HEIGHT  6.2 m', w / 2, h / 2 + 4, w - 70); });
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(8, 1.25), L('#fff', { map: sgT })); sg.position.set(0, 6.85, 4.53); RB.add(sg);
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.z = ZD; inWorld.add(e); } }
const RBE = new THREE.Group(); inWorld.add(RBE); for (const s of [-1, 1]) { embank(s * 17.7, s * 420, ZD, 7.5, RBE); }
// exit gantry + side road
const GAN = new THREE.Group(); GAN.position.z = ZG; inWorld.add(GAN); { const g = GAN; for (const s of [-1, 1]) ad(cyl(0.32, 12.6, 14), stM, s * 16.2, 6.3, 0, g); ad(new THREE.BoxGeometry(33, 0.7, 0.7), stM, 0, 12.2, 0, g);
  const exT = canvasTex(1024, 512, (c, w, h) => { c.fillStyle = '#1a55b8'; rrC(c, 0, 0, w, h, 40); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 14; rrC(c, 18, 18, w - 36, h - 36, 30); c.stroke(); c.fillStyle = '#fff'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 170px Inter'; c.fillText('EXIT 7', w / 2 + 90, h / 2 - 50, w - 300); c.font = '800 80px Inter'; c.fillText('Bridgetown', w / 2 + 90, h / 2 + 110, w - 300); c.save(); c.translate(170, h / 2 + 10); c.rotate(-PI * 0.75); c.fillRect(-18, -120, 36, 170); c.beginPath(); c.moveTo(-70, -100); c.lineTo(70, -100); c.lineTo(0, -190); c.fill(); c.restore(); });
  const sp = new THREE.Mesh(new THREE.PlaneGeometry(9, 4.5), L('#fff', { map: exT })); sp.position.set(-7.5, 13.5, 0.4); sp.rotation.y = 0; g.add(sp); const sb = ad(new THREE.BoxGeometry(9.1, 4.6, 0.2), stM, -7.5, 13.5, 0.25, g); sp.rotation.y = 0; sp.position.z = 0.36; sp.lookAt(-7.5, 13.5, 100); }
function rrC(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
gp(-140, -13.2, ZS - 5.6, ZS + 2, asM, 0.035, 9); for (const s of [-5.25, 1.65]) gp(-140, -14, ZS + s - 0.07, ZS + s + 0.07, wl, 0.045, 4); for (let x = -136; x < -16; x += 8) gp(x, x + 3.5, ZS - 1.8 - 0.07, ZS - 1.8 + 0.07, wl, 0.045, 4);
// roadworks cones on the closed inner lanes around the parked transporter
const coneM = STD('#ff6a1a', { roughness: 0.5 }), coneW = STD('#f4f4f4', { roughness: 0.4 });
function cone(x, y, z, p = inWorld, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g); ad(new THREE.BoxGeometry(0.5, 0.05, 0.5), dkM, 0, 0.025, 0, g); ad(cyl(0.05, 0.72, 14, 0.2), coneM, 0, 0.39, 0, g); ad(cyl(0.12, 0.12, 14, 0.155), coneW, 0, 0.46, 0, g); return g; }
for (let z = -26; z <= 16; z += 3) for (const s of [-1, 1]) cone(s * 3.55, 0.04, z);
for (let x = -3.55; x <= 3.6; x += 1.42) cone(x, 0.04, 17.5);

// ---------------- the transporter (LG, origin = deck centre on the road) ----------------
const LG = new THREE.Group(); scene.add(LG);
const YL = '#ffb716', ylM = STD(YL, { roughness: 0.45 });
const chevT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = YL; g.fillRect(0, 0, w, h); g.fillStyle = '#16181c'; for (let i = -2; i < 18; i++) { g.beginPath(); g.moveTo(i * 64, h); g.lineTo(i * 64 + 32, h); g.lineTo(i * 64 + 64 + 32, 0); g.lineTo(i * 64 + 64, 0); g.fill(); } });
const platT = canvasTex(2048, 256, (g, w, h) => { g.fillStyle = YL; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 128) g.fillRect(x, 0, 6, h); g.fillStyle = '#16181c'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MEGA MOVERS', w / 2, h / 2 + 8, w - 200); });
{ const pm = STD('#ffffff', { map: platT, roughness: 0.5 }), pe = STD('#ffffff', { map: chevT, roughness: 0.5 }); ad(new THREE.BoxGeometry(6.6, 0.75, 19.2), [pm, pm, ylM, dkM, pe, pe], 0, 1.18, -0.2, LG); }
const WHEELS = []; { const tT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#1b1c1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#34363b'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 7, h); }, true); const tyre = STD('#ffffff', { map: tT, roughness: 0.9 }), hub = STD('#d9d9d9', { metalness: 0.6, roughness: 0.35 }); const tg = cyl(0.46, 0.34, 26); tg.rotateZ(HP); const hg = cyl(0.24, 0.36, 16); hg.rotateZ(HP);
  for (let i = 0; i < 9; i++) { const z = -8.4 + i * 2.05; for (const x of [-2.75, -1.1, 1.1, 2.75]) { const g = new THREE.Group(); g.position.set(x, 0.46, z); LG.add(g); for (const dx of [-0.19, 0.19]) ad(tg, tyre, dx, 0, 0, g); ad(hg, hub, 0, 0, 0, g); WHEELS.push(g); } ad(new THREE.BoxGeometry(6.2, 0.3, 0.5), dkM, 0, 0.75, z, LG); } }
// towers: sleeve on the platform + chrome rod up to the deck underside
const TOW = []; for (const x of [-2.2, 2.2]) for (const z of [-3, 3]) { ad(cyl(0.52, 0.7, 22), ylM, x, 1.9, z, LG); const rod = ad(cyl(0.3, 1, 18), STD('#e3e7ec', { metalness: 0.95, roughness: 0.15 }), x, 3, z, LG); const cap = ad(new THREE.BoxGeometry(1.3, 0.25, 1.3), ylM, x, 4, z, LG); TOW.push({ x, z, rod, cap }); }
// hollow cab at the front (faces -z)
const CAB = new THREE.Group(); CAB.position.set(0, 1.55, -11.1); LG.add(CAB);
{ const w = 3.4, d = 3.2, h = 2.85, c = STD('#ffd24a', { roughness: 0.45 }); ad(new THREE.BoxGeometry(w, 0.1, d), dkM, 0, 0.05, 0, CAB); ad(new THREE.BoxGeometry(w, h, 0.1), c, 0, h / 2, d / 2, CAB); for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(0.1, 1.15, d), c, s * w / 2, 0.58, 0, CAB); ad(new THREE.BoxGeometry(0.1, h - 1.15, 0.6), c, s * w / 2, 1.15 + (h - 1.15) / 2, d / 2 - 0.3, CAB); ad(new THREE.BoxGeometry(0.14, h - 1.15, 0.14), c, s * w / 2, 1.15 + (h - 1.15) / 2, -d / 2, CAB); }
  ad(new THREE.BoxGeometry(w, 1.0, 0.1), c, 0, 0.5, -d / 2, CAB); ad(new THREE.BoxGeometry(w + 0.2, 0.16, d + 0.2), c, 0, h + 0.03, 0, CAB, false); ad(new THREE.BoxGeometry(w, 0.38, 0.12), STD('#ffffff', { map: chevT }), 0, 0.3, -d / 2 - 0.02, CAB);
  const gl = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.2, h - 1.1), new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.12, roughness: 0.05, depthWrite: false })); gl.position.set(0, 1.0 + (h - 1.1) / 2, -d / 2); gl.rotation.y = PI; gl.userData.noAO = true; CAB.add(gl);
  for (const s of [-1, 1]) { const hl = ad(new THREE.BoxGeometry(0.5, 0.22, 0.06), new THREE.MeshBasicMaterial({ color: '#fff8dc', toneMapped: false }), s * 1.25, 0.62, -d / 2 - 0.06, CAB); } const sw = ad(new THREE.TorusGeometry(0.22, 0.035, 8, 22), dkM, -0.75, 1.25, -1.0, CAB); sw.rotation.x = 1.0; ad(new THREE.BoxGeometry(0.7, 0.5, 0.7), STD('#2f3a48'), -0.75, 0.35, -0.2, CAB); ad(new THREE.BoxGeometry(0.7, 0.9, 0.15), STD('#2f3a48'), -0.75, 0.9, 0.18, CAB);
  const fl = new THREE.PointLight('#fff2d8', 2.2, 6, 1.4); fl.position.set(-0.5, 2.2, -2.4); CAB.add(fl); }
const BEA = []; for (const s of [-1, 1]) { const m = ad(cyl(0.14, 0.24, 14), new THREE.MeshBasicMaterial({ color: '#ff9a1f', toneMapped: false }), s * 1.3, 3.06, 0.4, CAB, false); BEA.push(m); }
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const BEH = BEA.map(m => { const s = spr('#ffa31a', 1.1, CAB, 0.8); s.position.copy(m.position); return s; });
// exhaust stack
ad(cyl(0.12, 1.6, 12), stM, 1.55, 3.4, 1.45, CAB); const EXH = []; for (let i = 0; i < 6; i++) EXH.push(spr('#6d6a66', 0.6, scene, 0.5));

// ---------------- the deck (our little bridge) ----------------
const DECK = new THREE.Group(); scene.add(DECK);
{ const sideT = canvasTex(2048, 128, (g, w, h) => { g.fillStyle = '#c3bdb0'; g.fillRect(0, 0, w, h); const R = rng(4); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(80,70,60,${R() * 0.08})`; g.fillRect(R() * w, R() * h, 2 + R() * 40, 1 + R() * 5); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let x = 0; x < w; x += 256) g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(60,50,40,0.25)'; g.fillRect(0, h - 10, w, 10); });
  const sm = L('#ffffff', { map: sideT }); ad(new THREE.BoxGeometry(2 * DL, 1.2, 2 * DW), [conM, conM, conM, conD, sm, sm], 0, -0.6, 0, DECK);
  const at = plane(-DL, DL, -3.3, 3.3, asM, 0.012, 9); DECK.add(at); for (let x = -DL + 1; x < DL; x += 6) { const m = plane(x, x + 3, -0.08, 0.08, wl, 0.02, 3); DECK.add(m); } for (const s of [-1, 1]) { DECK.add(plane(-DL, DL, s * 3.05 - 0.07, s * 3.05 + 0.07, wl, 0.02, 3)); ad(new THREE.BoxGeometry(2 * DL, 0.25, 0.7), conD, 0, 0.125, s * 3.65, DECK);
    for (let x = -DL + 0.3; x <= DL; x += 1.8) ad(new THREE.BoxGeometry(0.08, 0.85, 0.08), stM, x, 0.67, s * 3.86, DECK, false); for (const y of [1.08, 0.7]) ad(new THREE.BoxGeometry(2 * DL, 0.07, 0.07), stM, 0, y, s * 3.86, DECK, false); }
  for (const z of [-2, 2]) ad(new THREE.BoxGeometry(2 * DL - 1, 0.6, 0.7), conD, 0, -1.5, z, DECK); }
// deck roadworks: cones on the closed lane, temp traffic light (faces +x, towards the hero)
const DCONES = []; for (let x = -9; x <= 11; x += 2.2) DCONES.push(cone(x, 0, 0.45, DECK, 0.9));
const TL = new THREE.Group(); TL.position.set(-2.6, 0.25, 3.45); DECK.add(TL); { ad(cyl(0.07, 2.6, 10), stM, 0, 1.3, 0, TL); ad(new THREE.BoxGeometry(0.5, 0.18, 0.5), dkM, 0, 0.09, 0, TL); ad(new THREE.BoxGeometry(0.35, 1.05, 0.42), STD('#ffd21f'), 0.05, 2.7, 0, TL); }
const TLL = ['#ff2b1a', '#ffb000', '#2bd94a'].map((c, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.12, 20), new THREE.MeshBasicMaterial({ color: '#333', toneMapped: false })); m.position.set(0.235, 3.03 - i * 0.32, 0); m.rotation.y = HP; TL.add(m); m.userData.c = new THREE.Color(c); return m; });
const TLH = spr('#ff3a1a', 0.9, TL, 0.0, true); TLH.position.set(0.3, 3.03, 0);
// WIDE LOAD boards on both long faces of the deck + flags at the corners (right branch)
const wlT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#ffd21f'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 18; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#111'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('WIDE LOAD', w / 2, h / 2 + 8, w - 80); });
const WLB = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, -1.2, s * (DW + 0.05)); DECK.add(p); const m = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.9), L('#fff', { map: wlT })); m.position.y = -0.95; if (s > 0) m.rotation.y = 0; else m.rotation.y = PI; p.add(m); return p; });
const FLG = []; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const g = new THREE.Group(); g.position.set(sx * (DL - 0.3), 0.25, sz * 3.65); DECK.add(g); ad(cyl(0.03, 1.8, 6), stM, 0, 0.9, 0, g, false); const f = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ color: '#ff5a14', side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(-0.45, 1.5, 0); g.add(f); FLG.push({ g, f }); }

// ---------------- people ----------------
// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75, map: o.map || null }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.tie) { add(new THREE.BoxGeometry(0.16, 0.3, 0.03), whiteM, 0, 0.98, 0.235, torsoG); add(new THREE.BoxGeometry(0.07, 0.34, 0.04), STD(o.tie), 0, 0.93, 0.25, torsoG); }
  if (o.buttons) for (let i = 0; i < 3; i++) add(new THREE.SphereGeometry(0.03, 8, 6), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.68 + i * 0.14, 0.255, torsoG);
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); add(new THREE.SphereGeometry(0.055, 10, 8), sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.hairStyle === 'bun') add(new THREE.SphereGeometry(0.16, 14, 10), hairM, 0, 0.36, -0.14, head); if (o.hairStyle === 'long') { const q = add(new THREE.SphereGeometry(0.34, 18, 14), hairM, 0, -0.16, -0.12, head); q.scale.set(1.05, 1.2, 0.75); }
  if (o.glasses) for (const s of [-1, 1]) { const q = add(new THREE.TorusGeometry(0.1, 0.014, 6, 20), blackM, s * 0.125, 0.06, 0.335, head); }
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.045, 0.16, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.sunhat) { const c = STD('#e9cf8e', { roughness: 0.9 }); add(new THREE.CylinderGeometry(0.5, 0.52, 0.04, 28), c, 0, 0.22, 0, head); add(new THREE.CylinderGeometry(0.26, 0.31, 0.24, 24), c, 0, 0.34, 0, head); add(new THREE.CylinderGeometry(0.315, 0.32, 0.07, 24), STD('#e2453c'), 0, 0.26, 0, head); }
  if (o.beanie) { const c = STD(o.beanie, { roughness: 0.9 }); const q = add(new THREE.SphereGeometry(0.365, 22, 12, 0, PI * 2, 0, PI * 0.42), c, 0, 0.05, -0.02, head); add(new THREE.SphereGeometry(0.1, 12, 10), whiteM, 0, 0.45, -0.02, head); }
  if (o.chef) { add(new THREE.CylinderGeometry(0.3, 0.29, 0.22, 22), whiteM, 0, 0.32, 0, head); const q = add(new THREE.SphereGeometry(0.37, 20, 12), whiteM, 0, 0.5, 0, head); q.scale.y = 0.6; }
  if (o.camera) { add(new THREE.BoxGeometry(0.24, 0.16, 0.12), blackM, 0, 0.82, 0.32, torsoG); const q = add(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 14), STD('#888'), 0, 0.82, 0.42, torsoG); q.rotation.x = PI / 2; }
  if (o.pack) { const q = add(new THREE.CapsuleGeometry(0.22, 0.25, 6, 14), STD(o.pack), 0, 0.88, -0.34, torsoG); }
  if (o.bag) { const bg = new THREE.Group(); bg.position.set(0, -0.5, 0); arms[0].add(bg); const [bw, bh, bd] = o.bagS || [0.16, 0.4, 0.5]; add(new THREE.BoxGeometry(bw, bh, bd), STD(o.bag, { roughness: 0.5 }), 0, -bh / 2 - 0.06, 0, bg); const hn = add(new THREE.TorusGeometry(0.09, 0.02, 6, 14, PI), blackM, 0, -0.06, 0, bg); hn.rotation.y = PI / 2; for (const z of [-1, 1]) add(new THREE.BoxGeometry(bw + 0.015, bh, 0.04), STD('#e9d9b0'), 0, -bh / 2 - 0.06, z * bd * 0.28, bg); g.userData.bagG = bg; }
  if (o.plant) { const bg = new THREE.Group(); bg.position.set(0.3, 0.78, 0.38); torsoG.add(bg); add(new THREE.CylinderGeometry(0.17, 0.13, 0.26, 16), STD('#d0693a'), 0, 0, 0, bg); for (let i = 0; i < 9; i++) { const lf = add(new THREE.SphereGeometry(0.2, 8, 6), STD(i % 2 ? '#3f9a35' : '#57b544', { roughness: 0.7 }), Math.cos(i * 2.4) * 0.13, 0.36 + (i % 3) * 0.16, Math.sin(i * 2.4) * 0.13, bg); lf.scale.set(0.28, 1.1, 0.6); lf.rotation.set(Math.sin(i * 2.4) * 0.6, i, -Math.cos(i * 2.4) * 0.6); } }
  const tick = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.23), new THREE.MeshBasicMaterial({ color: "#fff", side: THREE.DoubleSide, toneMapped: false })); tick.position.set(0, -0.62, 0); tick.rotation.z = PI; arms[1].add(tick); const tick2 = tick.clone(); arms[0].add(tick2);
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, tick, tick2, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) { // o: pos, yaw, sit 0..1, walk phase or null, armL/armR [z-raise, forward], mood, win, tilt, roll, vis, ticket
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk + (o.kick || 0); u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk - (o.kick || 0); if (o.walk != null) u.body.position.y += 0.05 * Math.abs(Math.cos(o.walk));
  const aL = o.armL || [0.18, -0.5 * wk], aR = o.armR || [0.18, 0.5 * wk]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]);
  const w = !!o.win, wl = w && o.win < 0; u.legs.forEach(l => l.visible = !w); if (u.bagG) u.bagG.visible = !w; u.tick.visible = !!o.ticket && (!w || wl); u.tick2.visible = !!o.ticket && w && !wl; if (u.crate) u.crate.visible = !!o.crate;
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.38 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.07 * sh; b.rotation.z = (i ? -1 : 1) * (o.mood === 'sorry' ? 0.45 : 0.05); });
  u.smile.visible = !sh && o.mood !== 'sorry'; u.oh.visible = !u.smile.visible; u.oh.scale.set(0.8 + 0.5 * sh, sh ? 1.5 : 0.5, 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0);
}

const SKN = SKIN;
function hat(u, kind) { const a = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; p.add(q); return q; };
  if (kind === 'police') { const bl = STD('#1e2a44', { roughness: 0.6 }); a(new THREE.CylinderGeometry(0.33, 0.36, 0.2, 24), bl, 0, 0.3, 0, u.head); a(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 24), bl, 0, 0.4, 0.02, u.head).scale.z = 1.05; a(new THREE.CylinderGeometry(0.34, 0.34, 0.07, 24), STD('#f2f2f2'), 0, 0.24, 0, u.head); const v = a(new THREE.CapsuleGeometry(0.305, 0.3, 8, 20), STD('#d7f23a', { roughness: 0.6, emissive: '#5a6a10', emissiveIntensity: 0.25 }), 0, 0.9, 0, u.torsoG); v.scale.set(1.15, 1, 1.0); for (const y of [0.78, 1.0]) { const r = a(new THREE.CylinderGeometry(0.31, 0.31, 0.05, 24, 1, true), STD('#f4f4f4', { emissive: '#999', emissiveIntensity: 0.3 }), 0, y, 0, u.torsoG); r.scale.set(1.17, 1, 1.02); } }
  if (kind === 'top') { const bk = STD('#141418', { roughness: 0.4 }); a(new THREE.CylinderGeometry(0.25, 0.25, 0.5, 24), bk, 0, 0.5, -0.02, u.head); a(new THREE.CylinderGeometry(0.42, 0.42, 0.035, 24), bk, 0, 0.26, -0.02, u.head); a(new THREE.CylinderGeometry(0.255, 0.255, 0.08, 24), STD('#b3121e'), 0, 0.31, -0.02, u.head); const ch = a(new THREE.TorusGeometry(0.27, 0.035, 8, 28), STD('#ffd34a', { metalness: 0.9, roughness: 0.25 }), 0, 1.02, 0.03, u.torsoG); ch.rotation.x = HP - 0.25; a(new THREE.SphereGeometry(0.08, 14, 10), STD('#ffd34a', { metalness: 0.9, roughness: 0.25 }), 0, 0.82, 0.28, u.torsoG).scale.z = 0.4; }
  if (kind === 'cap') { const c = STD('#e2453c', { roughness: 0.7 }); a(new THREE.SphereGeometry(0.355, 22, 12, 0, PI * 2, 0, PI * 0.5), c, 0, 0.05, -0.01, u.head).scale.y = 0.8; a(new THREE.BoxGeometry(0.42, 0.04, 0.3), c, 0, 0.1, 0.38, u.head); }
}
const DR = makePerson({ skin: SKN[0], shirt: '#ff7a1a', pants: '#2b3d55', hair: '#6a3a1c', brow: '#5a2f14', tache: true, fat: 1.15, seed: 5 }); hat(DR, 'cap'); CAB.add(DR.g);
const MAY = makePerson({ skin: SKN[1], shirt: '#2a2f4a', pants: '#20232e', hair: '#cfcfd6', brow: '#8a8a92', hairStyle: 'bald', tache: true, fat: 1.25, seed: 9, s: 1.05, tie: '#b3121e' }); hat(MAY, 'top');
const COP = makePerson({ skin: SKN[2], shirt: '#1e2a44', pants: '#1e2a44', hair: '#2a1c12', seed: 13, s: 1.02 }); hat(COP, 'police');
// giant scissors in the mayor's right hand
const SCI = new THREE.Group(); { const m = STD('#d9dde3', { metalness: 0.95, roughness: 0.15 }), hdl = STD('#e2453c', { roughness: 0.4 }); SCI.userData.bl = [-1, 1].map(s => { const b = new THREE.Group(); SCI.add(b); const bl = ad(new THREE.BoxGeometry(0.06, 0.02, 1.3), m, 0, 0, 0.75, b); const r = ad(new THREE.TorusGeometry(0.13, 0.04, 8, 18), hdl, s * 0.12, 0, -0.12, b); r.rotation.x = HP; return b; }); ad(new THREE.SphereGeometry(0.05, 10, 8), STD('#888', { metalness: 0.8 }), 0, 0.02, 0.05, SCI); }
MAY.arms[1].add(SCI); SCI.position.set(0, -0.5, 0.05); SCI.rotation.x = HP;
const CROWD = [{ skin: SKN[4], shirt: '#ffb01f', pants: '#2f4a70', hair: '#b5512a', hairStyle: 'long', seed: 31 }, { skin: SKN[3], shirt: '#2fb36a', pants: '#39435a', hair: '#1c1c22', glasses: true, seed: 41, s: 1.08 }, { skin: SKN[1], shirt: '#8e4ec6', pants: '#f1e6c8', hair: '#d9d9e0', brow: '#9a9aa2', hairStyle: 'bun', seed: 51, s: 0.95 }, { skin: SKN[5], shirt: '#e2453c', pants: '#2b2b33', hair: '#2a1a10', seed: 61, s: 0.8 }, { skin: SKN[0], shirt: '#2f9ad6', pants: '#3a3a44', hair: '#e0b040', hairStyle: 'long', seed: 71, s: 1.0 }, { skin: SKN[3], shirt: '#ffffff', pants: '#2f4a70', hair: '#111', seed: 81, s: 0.75 }].map(makePerson);
const WAV = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(i => makePerson({ skin: SKN[i % 6], shirt: ['#ffb01f', '#2fb36a', '#e2453c', '#2f9ad6', '#8e4ec6', '#ff7aa8', '#ffffff', '#f2c230'][i % 8], pants: '#333', hair: ['#b5512a', '#1c1c22', '#d9d9e0', '#2a1a10', '#e0b040', '#6a3a1c', '#111', '#8a4a22'][i % 8], hairStyle: i % 3 === 0 ? 'long' : i % 3 === 1 ? null : 'bun', seed: 100 + i * 7, s: 1.1 }));
const PIG = new THREE.Group(); scene.add(PIG); { const g = STD('#8a93a3', { roughness: 0.7 }), w = STD('#c9ced8', { roughness: 0.7 }); const b = ad(new THREE.SphereGeometry(0.16, 16, 12), g, 0, 0.17, 0, PIG); b.scale.set(0.8, 0.85, 1.25); ad(new THREE.SphereGeometry(0.1, 14, 10), g, 0, 0.33, -0.15, PIG); ad(new THREE.ConeGeometry(0.03, 0.08, 8), STD('#e8a23a'), 0, 0.32, -0.27, PIG).rotation.x = -HP; for (const s of [-1, 1]) { ad(new THREE.SphereGeometry(0.025, 8, 6), STD('#fff'), s * 0.06, 0.36, -0.22, PIG); const wi = ad(new THREE.SphereGeometry(0.1, 12, 8), w, s * 0.12, 0.2, 0.03, PIG); wi.scale.set(0.3, 0.6, 1.3); } ad(new THREE.BoxGeometry(0.16, 0.03, 0.22), g, 0, 0.13, 0.25, PIG); }

// ---------------- hero ----------------
const hero = makeCar('#d3101c'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.45, metalness: 0.05, roughness: 0.5, clearcoat: 0.45, clearcoatRoughness: 0.25 }); hero.userData.body.color.set('#cf0f1b');
const HZS = [[-0.82, 0.78, -2.45], [0.82, 0.78, -2.45], [-0.82, 0.86, 2.4], [0.82, 0.86, 2.4], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.6, HB, 0.85); s.position.set(...p); return s; });
const HLF = [-0.6, 0.6].map(x => { const s = spr('#fff6d0', 2.2, HB, 0.9, true); s.position.set(x, 0.76, -2.5); return s; });
const PUF = []; for (let i = 0; i < 5; i++) PUF.push(spr('#8a8682', 0.4, scene, 0.6));
// bronze swap for the monument
const BRZ = STD('#a8783e', { metalness: 0.85, roughness: 0.32 }), BRZd = STD('#6e4a22', { metalness: 0.8, roughness: 0.4 });
const HMESH = []; hero.traverse(o => { if (o.isMesh) HMESH.push([o, o.material]); });
let bronze = false; const setBronze = b => { if (b === bronze) return; bronze = b; HMESH.forEach(([o, m]) => { o.material = b ? (m.color && m.color.getHSL({}).l < 0.2 ? BRZd : BRZ) : m; }); };
// plinth + plaque (river set, deck-local placement)
const PLN = new THREE.Group(); DECK.add(PLN); { const st = L('#d8d2c4'); ad(new THREE.BoxGeometry(5.6, 1.3, 2.9), st, 0, 0.65, 0, PLN); ad(new THREE.BoxGeometry(6.0, 0.18, 3.3), L('#bfb8a8'), 0, 0.09, 0, PLN); ad(new THREE.BoxGeometry(5.8, 0.14, 3.1), L('#bfb8a8'), 0, 1.3, 0, PLN);
  const pq = canvasTex(1024, 360, (g, w, h) => { g.fillStyle = '#c99a3a'; rrC(g, 0, 0, w, h, 30); g.fill(); g.strokeStyle = '#6e4a1a'; g.lineWidth = 12; rrC(g, 16, 16, w - 32, h - 32, 22); g.stroke(); g.fillStyle = '#3b250c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 120px Inter'; g.fillText('MONUMENT', w / 2, 118, w - 80); g.font = '800 72px Inter'; g.fillText('THE UNKNOWN DRIVER', w / 2, 248, w - 80); });
  const p = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.88), STD('#fff', { map: pq, metalness: 0.5, roughness: 0.4 })); p.position.set(-2.81, 0.68, 0); p.rotation.y = -HP; PLN.add(p); }
PLN.position.set(HX, 0, HZ_);
// ribbon on the deck (river set) between two posts, cut in the middle
const RIB = new THREE.Group(); RIB.position.set(-7.6, 0, 0); DECK.add(RIB); const ribM = STD('#e01a2c', { roughness: 0.5, side: THREE.DoubleSide });
for (const s of [-1, 1]) { ad(cyl(0.06, 1.3, 10), STD('#d9c27a', { metalness: 0.7, roughness: 0.3 }), 0, 0.65, s * 3.25, RIB); ad(new THREE.SphereGeometry(0.1, 12, 8), STD('#d9c27a', { metalness: 0.7, roughness: 0.3 }), 0, 1.33, s * 3.25, RIB); }
const RH = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(0, 1.15, s * 3.25); RIB.add(p); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 3.25), ribM); m.rotation.x = HP; m.position.z = -s * 3.25 / 2; p.add(m); return { p, s }; });
const BOW = new THREE.Group(); RIB.add(BOW); BOW.position.set(0, 1.15, 0); for (const s of [-1, 1]) { const t = ad(new THREE.TorusGeometry(0.22, 0.06, 8, 20), ribM, 0, 0.05, s * 0.2, BOW); t.rotation.y = HP; t.scale.set(1, 0.6, 1); }
// orange beacon for the roof (right branch)
const BCN = new THREE.Group(); scene.add(BCN); { ad(cyl(0.16, 0.08, 18, 0.18), dkM, 0, 0.04, 0, BCN); const d = ad(new THREE.SphereGeometry(0.15, 18, 12, 0, PI * 2, 0, HP), new THREE.MeshStandardMaterial({ color: '#ff8a10', emissive: '#ff7a00', emissiveIntensity: 1.6, toneMapped: false, transparent: true, opacity: 0.95 }), 0, 0.08, 0, BCN); d.scale.y = 1.6; }
const BCR = new THREE.Group(); BCR.position.y = 0.2; BCN.add(BCR); const BCS = spr('#ffa020', 1.6, BCR, 0.0, true); BCS.position.set(0.22, 0, 0); const BCS2 = spr('#ffb040', 0.9, BCN, 0.0, true); BCS2.position.y = 0.2;
const BCL = new THREE.PointLight('#ff9a20', 0, 7, 1.6); BCL.position.y = 0.35; BCN.add(BCL);

// ---------------- police cars ----------------
const stripT = canvasTex(1024, 128, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#1f4fd0' : '#ffd21f'; g.fillRect(i * 64, 0, 64, h / 2); g.fillStyle = i % 2 ? '#ffd21f' : '#1f4fd0'; g.fillRect(i * 64, h / 2, 64, h / 2); } });
const polT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#1f4fd0'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('POLICE', w / 2, h / 2 + 4); });
const POL = [0, 1, 2].map(i => { const c = makeCar('#f2f4f6'); const B = c.userData.bodyG; for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 0.26), L('#fff', { map: stripT })); m.position.set(s * 0.935, 0.62, -0.05); m.rotation.y = s * HP; B.add(m); }
  const bon = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.24), L('#fff', { map: polT })); bon.position.set(0, 0.99, -1.75); bon.rotation.x = -HP + 0.18; B.add(bon); const bon2 = bon.clone(); bon2.position.set(0, 1.12, 1.95); bon2.rotation.set(-HP - 0.35, 0, PI); B.add(bon2);
  ad(new THREE.BoxGeometry(1.1, 0.12, 0.3), dkM, 0, 1.53, 0.05, B); const lb = [-1, 1].map(s => { const m = ad(new THREE.BoxGeometry(0.46, 0.14, 0.28), new THREE.MeshBasicMaterial({ color: '#1f4fff', toneMapped: false }), s * 0.28, 1.62, 0.05, B, false); const h = spr('#3a6bff', 2.6, B, 0, true); h.position.set(s * 0.3, 1.65, 0.05); return { m, h, s }; }); c.userData.lb = lb; return c; });

// ---------------- traffic (wrong branch, flowing) + jam (right branch) ----------------
const CC = ['#2f6fd0', '#f2f2ee', '#2d8a57', '#f0c030', '#8a94a0', '#1f2a3a', '#19a5b5', '#f2f2ee', '#7a4fa0', '#2d8a57', '#c9b48a', '#2f6fd0', '#8a94a0', '#f0c030'];
const TRF = CC.map((c, i) => ({ car: makeCar(c), x: [5.25, 8.75, -5.25, -8.75][i % 4], z0: hash(i * 3 + 1) * 360, v: 17 + hash(i + 40) * 6 }));
const JAM = []; { let k = 0; for (let i = 0; i < 26; i++) { const lane = [-1.75, 1.75, -5.25, 5.25][i % 4], row = Math.floor(i / 4); const z = -18 - row * 7.2 - hash(i + 9) * 1.6; JAM.push({ car: makeCar(CC[(i * 5) % CC.length]), lane, z, to: lane > 0 ? (Math.abs(lane) < 3 ? 8.75 : 11.7) : (Math.abs(lane) < 3 ? -8.75 : -11.7), wv: -1 }); } }
// jam rows are placed relative to the transporter position at tClears
const ZJ = ZR(tClears) - 24; { let k = 0; JAM.forEach(j => { if (j.lane > 0 && k < 13) j.wv = k++; }); }
JAM.forEach(j => { j.z += ZJ; });
const zInv = (z) => { let lo = tRew1, hi = TOTAL; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (ZR(m) > z) lo = m; else hi = m; } return (lo + hi) / 2; };
JAM.forEach(j => { j.tc = tClears - 0.15 + (ZJ - j.z) * 0.02 + hash(j.z) * 0.15; });

// ---------------- river set (wrong branch end) ----------------
const RV = new THREE.Group(); RV.position.x = PX; scene.add(RV);
{ const wt = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#2f86b8'; g.fillRect(0, 0, w, h); const R = rng(7); for (let i = 0; i < 220; i++) { g.strokeStyle = `rgba(255,255,255,${0.05 + R() * 0.12})`; g.lineWidth = 2 + R() * 3; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 10, y + 20, x, y + 50); g.stroke(); } }, true);
  const wm = plane(-12, 12, -900, 900, L('#ffffff', { map: wt }), -0.9, 12); RV.add(wm); RV.userData.water = wm;
  for (const s of [-1, 1]) { const gr = plane(s > 0 ? 12 : -900, s > 0 ? 900 : -12, -900, 900, L('#86c450', { map: grassMat.map }), 0.0, 30); RV.add(gr); ad(new THREE.BoxGeometry(1.2, 1.3, 1800), L('#9a948a'), s * 12.2, -0.4, 0, RV, false);
    const sh = new THREE.Shape(); sh.moveTo(-19, 0); sh.lineTo(-7, DY); sh.lineTo(7, DY); sh.lineTo(19, 0); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 200, bevelEnabled: false }); g.rotateY(HP); const m = new THREE.Mesh(g, L('#7fb84a', { map: grassMat.map })); m.position.set(s > 0 ? 17.9 : -217.9, 0, 0); m.receiveShadow = true; RV.add(m);
    const a = plane(s > 0 ? 17.9 : -217.9, s > 0 ? 217.9 : -17.9, -4.2, 4.2, asM, DY + 0.03, 9); RV.add(a); ad(new THREE.BoxGeometry(3.5, DY - 1.2, 11), conM, s * 16.2, (DY - 1.2) / 2, 0, RV); ad(new THREE.BoxGeometry(0.6, DY, 11), conD, s * 17.7, DY / 2, 0, RV); for (const z of [-4.6, 4.6]) ad(new THREE.BoxGeometry(200, 0.5, 0.25), conD, s * 117.9, DY + 0.25, z, RV, false);
    // bunting poles on the far bank
    for (let k = 0; k < 4; k++) ad(cyl(0.06, 3.2, 8), stM, s * (22 + k * 5), DY + 1.6, -4.9, RV, false); }
  const R = rng(31); const trs = []; for (let i = 0; i < 140; i++) { const s = R() < 0.5 ? -1 : 1, x = s * (30 + R() * 200), z = (R() - 0.5) * 600; if (Math.abs(z) < 30 && Math.abs(x) < 60) continue; trs.push([x, 3.4, z, R() * 6, 1 + R() * 0.8, 1 + R() * 0.8, 1 + R() * 0.8]); } const lf = instanced(new THREE.IcosahedronGeometry(2.3, 1), L('#4a9a35', { flatShading: true }), trs); lf.frustumCulled = false; RV.add(lf);
  const bt = []; for (let i = 0; i < 18; i++) bt.push([-30 + i * 3.4, DY + 3.0 - 0.4 * Math.sin(i / 17 * PI * 3) ** 2, -4.9, 0]); }
// mobile cranes on the banks (boom tip above the deck ends)
const CRN = [-1, 1].map(s => { const g = new THREE.Group(); g.position.set(s * 26, DY, -9.5); RV.add(g); const c = STD('#f2b316', { roughness: 0.45 });
  ad(new THREE.BoxGeometry(3, 1.3, 11), c, 0, 1.3, 0, g); for (let i = 0; i < 4; i++) for (const x of [-1.35, 1.35]) { const w = ad(cyl(0.55, 0.45, 18), dkM, x, 0.55, -4 + i * 2.6, g); w.rotation.z = HP; } ad(new THREE.BoxGeometry(2.6, 1.6, 2.2), c, 0, 2.6, -4.2, g); ad(new THREE.BoxGeometry(2.4, 0.9, 1.2), STD('#223040', { metalness: 0.6, roughness: 0.15 }), 0, 2.9, -5.3, g);
  const tip = V3(-s * 15.5, 17.5, 9.5), base = V3(0, 3, 1); const d = tip.clone().sub(base), L0 = d.length(); for (const [w, k, cl] of [[1.0, 0, '#f2b316'], [0.75, 0.33, '#f7c63e'], [0.55, 0.62, '#fbd768']]) { const m = ad(new THREE.BoxGeometry(w, w, L0 * 0.4), STD(cl, { roughness: 0.45 }), 0, 0, 0, g); m.position.copy(base).addScaledVector(d, k + 0.2); m.lookAt(g.localToWorld(tip.clone())); }
  const rope = ad(cyl(0.05, 1, 8), dkM, 0, 0, 0, g); const hk = ad(new THREE.BoxGeometry(0.5, 0.6, 0.5), STD('#e2453c'), 0, 0, 0, g); return { g, tip, rope, hk, s }; });
// crowd at the -x end of the new bridge (river set)

// ---------------- bursts ----------------
const BURSTS = makeBursts([
  ...[-1, 1].flatMap(s => [-2.6, 2.6].map(z => ({ p: [s * 13.65, DY - 1.1, z], t0: tPill, n: 10, col: '#e8ddc8', size: 0.9, spread: 1.8, up: 0.6, life: 0.8, op: 0.7 }))),
  { p: [3, DY - 2.1 + 1.6, ZD + 0.5], t0: tPU - 0.12, n: 16, col: '#ffd35a', size: 0.4, spread: 2.0, up: 1.2, life: 0.5, op: 1 },
  { p: [PX, DY - 0.2, 0], t0: tRiver + 0.12, n: 26, col: '#e8ddc8', size: 1.4, spread: 9, up: 0.6, life: 0.9, op: 0.6 },
  { p: [PX + HX, DY + 1.6, HZ_], t0: tNew - 0.1, n: 18, col: '#ffe9a8', size: 0.45, spread: 2.4, up: 1.0, life: 0.8, op: 1 },
  { p: [PX - 7.6, DY + 1.3, 0], t0: tCuts + 0.25, n: 26, col: '#ff4a5a', size: 0.25, spread: 2.4, up: 2.4, life: 1.2, op: 1 },
]);
const CONF = []; { const cols = ['#ff4a5a', '#ffd21f', '#2f9ad6', '#2fb36a', '#ffffff', '#ff7aa8']; for (let i = 0; i < 70; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 0.1), new THREE.MeshBasicMaterial({ color: cols[i % 6], side: THREE.DoubleSide })); m.userData.noAO = true; scene.add(m); CONF.push(m); } }

// ---------------- camera ----------------
const A = (p, l, fov = 48) => () => [V3(...p), V3(...l), fov];
const T = (p, l, fov = 48) => t => { const z = Zl(t); return [V3(p[0], p[1], p[2] + z), V3(l[0], l[1], l[2] + z), fov]; };
const TL_ = (p, l, fov = 48) => t => { const z = Zl(t); return [V3(...p), V3(l[0], l[1], l[2] + z), fov]; }; // fixed position, look follows
const PR = (p, l, fov = 48) => A([p[0] + PX, p[1], p[2]], [l[0] + PX, l[1], l[2]], fov);
const SR = (p, l, fov = 48) => A([p[0], p[1], p[2] + ZS], [l[0], l[1], l[2] + ZS], fov);
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const dTop = t => DY + liftAt(t);
const FR = (p, l, fov) => t => { const z = Zl(t), y = dTop(t) - DY; return [V3(p[0], p[1] + y, p[2] + z), V3(l[0], l[1] + y, l[2] + z), fov]; }; // follows deck height too
const tH2 = tEng - 0.25;
const FRONT = [[-9.5, 13.6, -11.5], [2.2, 8.0, -1.8], 42];
const CABC = [[7.6, 6.2, -27.5], [-0.6, 3.5, -11.0], 24];
const camKeys = [
  [0.0, A([34, 17, 36], [1.5, 6.0, -1], 44)], [tRoad - 0.34, A([31, 15.5, 32], [1.5, 6.4, -1], 44)],
  ...cut(tRoad - 0.3, A([21, 12.8, -17], [-1.2, 7.3, -1.2], 40)), [tH2 - 0.04, A([20, 12.4, -16], [-1.2, 7.3, -1.2], 40)],
  ...cut(tH2, A([0.6, 2.7, 27], [0, 4.0, 2], 50)), [tLifts - 0.14, A([0.6, 2.6, 25.5], [0, 4.2, 2], 50)], [tIts - 0.1, A([0.8, 3.0, 31], [1, 5.6, 1], 56)],
  ...cut(tIts - 0.06, A([17, 3.0, -35], [0, 4.6, -3], 46)), [tDrives - 0.06, A([16.5, 3.0, -33], [0, 4.8, -3], 46)],
  ...cut(tDrives - 0.02, TL_([29, 12.5, 7], [2, 8.0, -4], 44)), [tWhat - 0.14, TL_([28, 13, 5], [2, 8.4, -4], 44)],
  ...cut(tWhat - 0.1, FR(...FRONT)), [tQ1, FR([-9.2, 13.4, -11.2], FRONT[1], 42)],
  [tGet - 0.32, FR([-8.8, 13.1, -10.8], FRONT[1], 42)],
  ...cut(tGet - 0.28, T(...CABC)), [tFull - 0.14, T([7.3, 6.1, -26.8], CABC[1], 24)],
  ...cut(tFull - 0.1, T([13.5, 5.5, -38], [0, 6.0, -4], 48)), [tReal - 0.12, T([12.5, 5.0, -35], [0, 6.0, -4], 48)],
  ...cut(tReal - 0.08, FR([15, 15.5, 24], [1.5, 7.5, -30], 40)), [tDuck - 0.2, FR([14, 14.5, 22], [1.5, 7.0, -30], 40)],
  ...cut(tDuck - 0.16, A([19, 4.8, ZD - 15], [1, 5.6, ZD + 4], 50)), [tThenW - 0.06, A([19, 4.8, ZD - 15], [1, 5.4, ZD + 1], 50)],
  ...cut(tThenW - 0.02, PR([-56, 16, 24], [0, 10.5, -2], 40)), [tMayor - 0.2, PR([-52, 15, 22], [0, 9.0, -2], 40)],
  ...cut(tMayor - 0.16, PR([-19.5, DY + 3.0, -5.5], [-6.5, DY + 1.7, 0.2], 40)), [tAndW - 0.12, PR([-18.5, DY + 2.9, -5.2], [-6.5, DY + 1.7, 0.2], 40)],
  ...cut(tAndW - 0.08, PR([-11.5, DY + 2.6, -5.6], [HX - 1, DY + 1.9, HZ_], 40)), [tNew, PR([-10.5, DY + 2.5, -5.2], [HX - 1, DY + 2.0, HZ_], 40)], [tRew0, PR([-9.6, DY + 2.4, -4.8], [HX - 1, DY + 2.0, HZ_], 40)],
  ...cut(tRew1, FR(...FRONT)), [tYoure - 0.12, FR([-9.0, 13.3, -11.0], FRONT[1], 42)],
  ...cut(tYoure - 0.08, T([-9, 13.5, -33], [0, 6.2, -2], 46)), [tR3 - 0.04, T([-8, 13, -31], [0, 6.2, -2], 46)],
  ...cut(tR3, T([9, 17, 16], [0, 2.0, -34], 46)), [tR4 - 0.04, T([8.5, 16.5, 14], [0, 2.0, -34], 46)],
  ...cut(tR4, T([14, 10.5, -31], [3, 6.8, -2.5], 44)), [tEvery4 - 0.1, T([13.5, 10.2, -29], [3, 6.8, -2.5], 44)],
  ...cut(tEvery4 - 0.06, T([-14, 9.8, -28], [-3, 5.6, -3], 44)), [tR5 - 0.04, T([-13.5, 9.6, -27], [-3, 5.6, -3], 44)],
  ...cut(tR5, FR([9, 14.5, 21], [1, 8.0, -40], 44)), [tFl5 - 0.14, FR([8.6, 14.2, 20], [1, 8.0, -40], 44)],
  ...cut(tFl5 - 0.1, FR(...FRONT)), [tDrv5 - 0.12, FR([-9.0, 13.3, -11.0], FRONT[1], 42)],
  ...cut(tDrv5 - 0.08, T(...CABC)), [tR6 - 0.04, T([7.3, 6.1, -26.8], CABC[1], 24)],
  ...cut(tR6, SR([-36, 4.0, -10.5], [-9, 3.4, -1.8], 46)), [tPol6 - 0.12, SR([-35, 3.8, -10], [-15, 2.4, -1.8], 46)],
  ...cut(tPol6 - 0.08, SR([-33.5, 3.1, -9.0], [-24.5, 1.5, -2.4], 40)), [tR7 - 0.04, SR([-33, 3.0, -8.6], [-24.5, 1.5, -2.4], 40)],
  ...cut(tR7, SR([-32.5, 3.2, -7.8], [-24.6, 2.3, -2.2], 40)), [tOutro, SR([-32, 3.1, -7.5], [-24.6, 2.3, -2.2], 40)], [TOTAL, SR([-31, 3.0, -7.0], [-24.6, 2.3, -2.2], 40)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38 }); sun.shadow.camera.updateProjectionMatrix();
const BG0 = new THREE.Color('#8fcbf5');

// ---------------- update ----------------
let screen = {}; const HW = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
const qH = new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), HP), _q2 = new THREE.Quaternion();
const wrap = (v, L) => ((v % L) + L) % L;
function update(t) {
  gt = t; const right = isRight(t), river = !right && t >= tThenW - 0.04, z = Zl(t), lift = liftAt(t), eu = exitU(t);
  inWorld.visible = !river; RV.visible = river; RB.visible = RBE.visible = !right; GAN.visible = right; DCONES.forEach(c => c.visible = !river); LG.visible = !river; scene.background.copy(BG0);
  const cc = cam(t);
  // transporter
  LG.position.set(0, 0, z); const roll = -z / 0.46; WHEELS.forEach(w => w.rotation.x = -roll);
  const drv = !right ? t > tEng : true; const beaOn = (right || t > tEng + 0.1) && !river; BEA.forEach((m, i) => { const on = beaOn && Math.sin(t * 14 + i * PI) > 0; m.material.color.set(on ? '#ffb020' : '#7a4a10'); BEH[i].material.opacity = on ? 0.8 : 0; });
  // deck pose
  let dp, dq = new THREE.Quaternion(); const th = TH * ease(eu);
  if (river) { const u = ramp(t, tThenW - 0.04, tRiver + 0.12); dp = V3(PX, lerp(DY + 9, DY, easeOut(u)) + 0.12 * Math.sin(t * 2.1) * (1 - u), 0); dq.setFromAxisAngle(V3(1, 0, 0), 0.03 * Math.sin(t * 1.7) * (1 - u)); }
  else { const yc = lerp(DY + lift, DL * Math.sin(TH), ease(eu)); const shk = (!right && t > tFull && t < tDuck + 0.5) ? 0.06 * Math.sin(t * 31) : 0; dp = V3(0, yc + shk, z); dq.setFromAxisAngle(V3(0, 0, 1), th + ((!right && t > tFull) ? 0.012 * Math.sin(t * 13) : 0)); }
  DECK.position.copy(dp); DECK.quaternion.copy(dq); DECK.updateMatrixWorld(true);
  // towers follow the deck underside
  TOW.forEach(o => { const top = river ? 4 : Math.max(2.4, DECK.localToWorld(V3(o.x / Math.cos(th), -1.2, o.z)).y - 0.12); o.rod.scale.y = top - 2.0; o.rod.position.y = 2.0 + (top - 2.0) / 2; o.cap.position.y = top; o.cap.rotation.z = th; });
  // deck props by branch
  WLB.forEach(p => { const k = right ? back(clamp((t - tWide + 0.15) / 0.45)) : 0; p.visible = k > 0.01; p.scale.set(1, Math.max(0.01, k), 1); });
  FLG.forEach((o, i) => { o.g.visible = right; o.f.rotation.y = 0.35 * Math.sin(t * 9 + i) - 0.2; o.f.scale.x = 1 + 0.06 * Math.sin(t * 13 + i); });
  const tlState = (!right && t < tEng) ? 0 : (right ? 0 : 0); TLL.forEach((m, i) => m.material.color.copy(i === tlState ? m.userData.c : new THREE.Color('#2a2a2a'))); TLH.material.opacity = 0.6; TL.visible = !river;
  PLN.visible = river && t > tCarW - 0.2; if (PLN.visible) { const u = back(clamp((t - tCarW + 0.2) / 0.5)); PLN.scale.set(1, Math.max(0.01, u), 1); }
  RIB.visible = river; { const cutu = clamp((t - tCuts - 0.25) / 0.6); RH.forEach(o => { o.p.rotation.x = o.s * 0 + (cutu > 0 ? -o.s * 1.35 * easeOut(cutu) : 0); o.p.rotation.z = cutu > 0 ? 0.25 * Math.sin(cutu * 9) * (1 - cutu) : 0; }); BOW.visible = t < tCuts + 0.27; }
  // hero
  let hp = V3(), hq = new THREE.Quaternion(), squash = 1; let ph = V3(HX, 0, HZ_);
  const sPath = right ? 27.5 * ease(clamp((t - tRoll + 0.15) / 1.55)) : 0; // roll-off path length
  if (river && PLN.visible) ph.y = 1.3 * PLN.scale.y + 0.05;
  if (!right || sPath < 16.4) { const lp = V3(HX - Math.min(sPath, 17.5), ph.y, HZ_); hp.copy(DECK.localToWorld(lp)); hq.copy(DECK.quaternion).multiply(qH); }
  if (right && sPath >= 16.4) { const gxp = V3(-DL * Math.cos(TH) - (sPath - 17.5), 0, z + HZ_); const k = clamp((sPath - 16.4) / 2.6); const dpos = DECK.localToWorld(V3(HX - Math.min(sPath, 17.5), 0, HZ_)); hp.copy(dpos).lerp(gxp, k); if (sPath > 17.5) hp.copy(gxp); hp.y = Math.max(hp.y, 0); _q2.copy(DECK.quaternion).multiply(qH); hq.copy(_q2).slerp(qH, k); }
  if (!right && Math.abs(z - ZD) < 7 && t > tDuck - 0.4 && t < tThenW) squash = 0.86;
  hero.position.copy(hp); hero.quaternion.copy(hq);
  const hk = !right && t > tHonk - 0.05 && t < tFlash; const rv = !right && t > tRev - 0.05 && t < tGet; const idle = (t < tEng || (right && t > tR6 && t < tRoll - 0.2)) ? 0.008 * Math.sin(t * 40) : 0;
  HB.position.y = idle + (hk ? 0.06 * Math.abs(Math.sin((t - tHonk) * 15)) : 0) + (rv ? 0.03 * Math.sin((t - tRev) * 38) : 0); HB.rotation.x = rv ? 0.025 * Math.sin((t - tRev) * 22) : 0; HB.scale.set(1, lerp(HB.scale.y, squash, 1), 1); HB.scale.y = squash;
  hero.updateMatrixWorld(true);
  const hz = right && t > tHaz && t < tRoll - 0.2 && ((t - tHaz) % 0.8) < 0.45; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 2.5 : 0;
  const fl = (!right && t > tFlash - 0.03 && t < tRev - 0.05 && ((t - tFlash) % 0.2) < 0.11) || (right && ((t > tFl5 && t < tFl5 + 0.16) || (t > tTwice && t < tTwice + 0.16))); HLF.forEach(s => s.visible = fl); hero.userData.hl.emissiveIntensity = fl ? 3 : 0.6;
  hero.userData.tl.emissiveIntensity = (t < tEng) ? 1.2 : 0.35;
  setBronze(river && t > tNew - 0.12);
  PUF.forEach((s, i) => { const a = (t - tRev) * 2.2 + i / 5; const ph_ = a % 1; s.visible = rv; if (rv) { s.position.copy(HW(0.5, 0.35 + ph_ * 0.6, 2.4 + ph_ * 1.6)); s.scale.setScalar(0.3 + ph_ * 0.9); s.material.opacity = 0.6 * (1 - ph_); } });
  // exhaust of the transporter
  EXH.forEach((s, i) => { const a = (t * 1.4 + i / 6) % 1; s.visible = !river && t > tEng && t < (right ? tR7 : tThenW); if (s.visible) { const b = CAB.localToWorld(V3(1.55, 4.3 + a * 2.5, 1.45 + a * 3)); s.position.copy(b); s.scale.setScalar(0.5 + a * 1.6); s.material.opacity = 0.42 * (1 - a) * (t < tEng + 0.6 ? 2.5 : 1); } });
  // beacon
  const bOn = right && t > tOrange + 0.25; BCN.visible = right && t > tPol6 - 0.3; if (BCN.visible) { const roof = HW(0, 1.47, 0.15); const hand = COP.arms[1].userData.hand.getWorldPosition(V3()); const u = clamp((t - (tOrange - 0.3)) / 0.55); if (u <= 0) BCN.position.copy(hand).add(V3(0, 0.12, 0)); else { BCN.position.copy(hand).lerp(roof, easeOut(u)); BCN.position.y += 1.4 * Math.sin(PI * u); } const pp = shakeAt(t, tOrange + 0.25, 1, 0.5); BCN.scale.set(1 + 0.2 * pp, 1 - 0.25 * pp, 1 + 0.2 * pp); BCR.rotation.y = t * 9; BCS.material.opacity = bOn ? 0.75 : 0; BCS2.material.opacity = bOn ? 0.35 + 0.25 * Math.sin(t * 18) : 0; BCL.intensity = bOn ? 9 * (0.6 + 0.4 * Math.sin(t * 9)) : 0; }
  // pigeon on the monument
  PIG.visible = river && t > tMonu - 0.6; if (PIG.visible) { const u = clamp((t - tMonu + 0.6) / 0.6), roof = HW(0.15, 1.47, 0.3); PIG.position.copy(roof).add(V3(-3 * (1 - u), 3 * (1 - u) * (1 - u), 2 * (1 - u))); PIG.rotation.set(0, HP + 0.3 + 0.2 * Math.sin(t * 2), 0); PIG.scale.setScalar(1.1); }
  // driver in the cab
  { const o = { pos: V3(-0.75, 0.62, 0.1), yaw: PI, sit: 1, armL: [0.25, 1.15], armR: [0.25, 1.15 + 0.12 * Math.sin(t * 6)], mood: 'happy', nod: 0.08 };
    if (!right) { if (t > tGet - 0.3 && t < tButW) { o.look = -2.0 * ramp(t, tGet - 0.3, tGet + 0.1); o.mood = t > tGet + 0.4 ? 'shock' : 'happy'; o.nod = -0.25; } else if (t >= tButW && t < tFull) { o.look = -2.0 * (1 - ramp(t, tRace - 0.2, tRace + 0.2)); o.mood = 'happy'; const up = ramp(t, tRace - 0.1, tRace + 0.15); o.armR = [0.4 + 0.3 * up, 1.15 + 1.6 * up + 0.2 * Math.sin(t * 16) * up]; o.nod = 0.15 * up; } else if (t >= tFull) { o.armL = [0.3, 1.4]; o.armR = [0.3, 1.4]; o.nod = 0.2; o.mood = 'happy'; } }
    else { if (t > tDrv5 - 0.1 && t < tStops + 0.3) { o.look = -0.5; o.armR = [1.4 + 0.45 * Math.sin((t - tDrv5) * 11), 0.4]; } }
    pose(DR, o); DR.tick.visible = DR.tick2.visible = false; }
  // police cars
  const polOn = right && t > tR3 - 0.05; POL.forEach((c, i) => { c.visible = polOn && (i < 2 ? t < tR6 + 2 : true); if (!c.visible) return; if (i < 2) { c.position.set(i ? 2.4 : -2.4, 0, z - 27 - i * 7); c.rotation.set(0, 0, 0); } else { c.position.set(-30.5, 0, ZS + 4.6); c.rotation.set(0, HP - 0.2, 0); } c.userData.lb.forEach((o, k) => { const on = Math.sin(t * 16 + k * PI) > 0; o.m.material.color.set(on ? '#2f5bff' : '#0a1440'); o.h.material.opacity = on ? 0.75 : 0; }); });
  // traffic
  TRF.forEach((o, i) => { const vis = !right && !river; o.car.visible = vis; if (!vis) return; const dir = o.x > 0 ? 1 : -1; let zz = o.z0 - dir * o.v * t; zz = z + wrap(zz - z, 360) - 180; o.car.position.set(o.x, 0, zz); o.car.rotation.y = dir > 0 ? 0 : PI; });
  JAM.forEach(j => { const vis = right && t > tR3 - 0.05 && t < tR6; j.car.visible = vis; if (!vis) return; const u = ease(clamp((t - j.tc) / 1.1)); j.car.position.set(lerp(j.lane, j.to, u), 0, j.z - 0.8 * Math.sin(PI * u)); j.car.rotation.y = -Math.sign(j.to) * 0.3 * Math.sin(PI * u); });
  WAV.forEach((u, i) => { const j = JAM.find(q => q.wv === i); const vis = j && j.car.visible && t > tGlide - 0.3; if (!vis) { u.g.visible = false; return; } const up = ramp(t, tGlide - 0.3 + i * 0.07, tGlide + 0.2 + i * 0.07), w = Math.sin(t * 10 + i * 1.7) * ramp(t, tEvery4 - 0.4, tEvery4); const p = j.car.position.clone(); pose(u, { pos: V3(p.x, 0.3 + 0.75 * up, p.z + 0.1), yaw: Math.atan2(-p.x, z - p.z) + 0.0, win: 1, armL: [1.0 + 1.5 * up + 0.4 * w, 0.3], armR: [1.0 + 1.5 * up - 0.4 * w, 0.3], mood: 'happy', nod: -0.35 }); u.tick.visible = u.tick2.visible = false; });
  // river: cranes, mayor, crowd, confetti
  CRN.forEach(o => { const lp = o.g.worldToLocal(DECK.localToWorld(V3(o.s * -11.5, 0.3, 0))); const tp = o.tip; const hang = t < tRiver + 0.5 ? 1 : 0; o.rope.visible = o.hk.visible = river && t < tMayor - 0.2; const hy = hang ? lp.y + 0.3 : lp.y + 3 * ramp(t, tRiver + 0.5, tRiver + 1.6) + 0.3; o.hk.position.set(lp.x, hy, lp.z); o.rope.position.set(lp.x, (hy + tp.y) / 2, lp.z); o.rope.scale.y = tp.y - hy; o.hk.visible = o.rope.visible; });
  MAY.g.visible = river && t > tRiver + 0.1; if (MAY.g.visible) { const after = t > tCuts + 0.6; const lp = DECK.localToWorld(V3(after ? -5.6 : -6.6, 0, after ? 2.3 : 1.2)); const snip = Math.exp(-(((t - tCuts - 0.25) / 0.12) ** 2)); pose(MAY, { pos: lp, yaw: after ? -HP - 0.6 : -HP - 0.15, armR: [0.35, 1.5 - 0.3 * snip], armL: [after ? 2.4 + 0.3 * Math.sin(t * 8) : 0.3, after ? 0.4 : 0.2], mood: t > tCarW + 0.1 && t < tNew + 0.4 ? 'shock' : 'happy', nod: 0.05 }); SCI.userData.bl.forEach((b, k) => b.rotation.y = (k ? 1 : -1) * 0.32 * (1 - snip)); SCI.visible = true; }
  CROWD.forEach((u, i) => { if (!river) { u.g.visible = false; return; } const j = Math.max(0, Math.sin(t * 7 + i * 1.3)) * ramp(t, tCuts + 0.2, tCuts + 0.5); pose(u, { pos: V3(PX - 17.5 - (i % 3) * 1.6, DY + 0.12 * j, -2.4 + (i * 1.15) % 5.2), yaw: HP + 0.15 * (i % 2 ? 1 : -1), armL: [0.4 + 2.0 * j, 0.6], armR: [0.4 + 2.0 * j, 0.6], mood: t > tNew - 0.1 ? 'shock' : 'happy' }); u.tick.visible = u.tick2.visible = false; });
  CONF.forEach((m, i) => { const a = t - tCuts - 0.3; m.visible = river && a > 0 && a < 4.5; if (m.visible) { const r = hash(i + 3), q = hash(i + 50); m.position.set(PX - 7.6 + (r - 0.5) * 6 * Math.min(1, a * 1.6), DY + 1.4 + 4 * Math.min(1, a * 2.5) * (1 - a / 4.5) - 0.9 * a + 2.2, (q - 0.5) * 7 * Math.min(1, a * 1.6)); m.rotation.set(t * 5 + i, t * 3 + i, 0); } });
  // cop at the side road
  COP.g.visible = right && t > tR6 - 0.2; if (COP.g.visible) { const give = ramp(t, tPol6 - 0.15, tOrange - 0.35) * (1 - ramp(t, tOrange + 0.2, tOrange + 0.6)); const sal = ramp(t, tPassed - 0.2, tPassed + 0.1); pose(COP, { pos: V3(-24.6, 0, ZS - 4.6), yaw: 0.35, armR: [0.4 + 0.9 * give + 2.2 * sal, 0.4 + 1.1 * give], armL: [0.2, 0.0], mood: 'happy', nod: sal ? -0.1 : 0.05 }); COP.tick.visible = COP.tick2.visible = false; }
  BURSTS.update(right || t < tRew0 ? t : -9);
  // camera + light
  camera.fov = cc.fov * (right ? punch(t, tClears, 0.06) * punch(t, tOrange + 0.25, 0.08) * punch(t, tPassed + 0.1, 0.06) : punch(t, tPill, 0.08) * punch(t, tHonk, 0.05) * punch(t, tDuck, 0.1) * punch(t, tNew, 0.08)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tStops, 0.12, 0.5) + shakeAt(t, tRoll + 1.2, 0.1, 0.4) : shakeAt(t, tPill, 0.2, 0.5) + shakeAt(t, tPU - 0.1, 0.25, 0.5) + shakeAt(t, tRiver + 0.12, 0.2, 0.5) + (t > tFull && t < tDuck + 0.4 ? 0.03 : 0);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.12 * Math.sin(phs) + sk * Math.sin(t * 61), 0.08 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const cabc = (!right && t > tGet - 0.28 && t < tFull - 0.1) || (right && t > tDrv5 - 0.08 && t < tR6); if (cabc) setFocus(8.6, 0.5); else setFocus(10, 0);
  LG.updateMatrixWorld(true); const hw = DR.head.getWorldPosition(V3()); screen = { dr: project(hw.add(V3(0, 0.75, 0))), car: project(HW(0, 2.1, 0)), may: project(MAY.head.getWorldPosition(V3()).add(V3(0, 0.9, 0))), cop: project(COP.head.getWorldPosition(V3()).add(V3(0, 0.8, 0))) };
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
    P_('ROADWORKS', '#e65100', tRoad + 0.05, tWait + 0.35, 56, iconWarn);
    floatText('BEEP!', W / 2 - 200, 600, t, tBeep, tLifts - 0.1, 110, YEL, -0.08); floatText('BEEP!', W / 2 + 10, 700, t, WT('hook2', 'beep', 1), tLifts - 0.1, 110, YEL, 0.05); floatText('BEEP!', W / 2 + 200, 600, t, tBeep3, tLifts - 0.1, 110, YEL, 0.1);
    P_('BRIDGE: ON A LORRY', RED, tIts + 0.05, tWhat - 0.14, 56, iconWarn);
    floatText('HONK!', W / 2 - 170, 600, t, tHonk, tFlash + 0.2, 120, YEL, -0.09); floatText('FLASH!', W / 2 + 140, 700, t, tFlash, tRev + 0.2, 110, '#ffffff', 0.06); floatText('VROOM!', W / 2 - 60, 820, t, tRev, tGet - 0.3, 120, YEL, -0.04);
    bubble('?', screen.dr, tGet + 0.05, tButW - 0.05, 80); bubble('A RACE?!', screen.dr, tButW + 0.25, tRace + 0.35, 64); bubble("LET'S GO!", screen.dr, tRace + 0.4, tFull - 0.15, 64);
    P_('RACE MODE: ON', RED, tFull, tReal - 0.12, 58, iconWarn); speedLines(t, tFull, tReal - 0.1, 0.45, W / 2, H * 0.45);
    floatText('DUCK!', W / 2, 640, t, tDuck - 0.08, tThenW - 0.05, 170, YEL, -0.05);
    P_('GRAND OPENING', '#1565c0', tCranes - 0.05, tMayor - 0.2, 58); floatText('SNIP!', W / 2 + 150, 640, t, tCuts + 0.25, tRibbon + 0.6, 140, YEL, 0.08);
    P_('NEW MONUMENT', RED, tNew - 0.05, tRew0, 60, iconX);
  }
  if (right && t < tOutro) {
    P_('HANDBRAKE ON', GREEN, tHB - 0.05, tHaz - 0.06, 58, iconCheck); P_('HAZARDS ON', GREEN, tHaz, tYoure - 0.1, 58, iconCheck); P_('YOU ARE: A WIDE LOAD', GREEN, tYoure, tR3 - 0.02, 56, iconCheck);
    P_('POLICE ESCORT', '#1565c0', tPol - 0.05, tEvery - 0.08, 58, iconCheck); P_('ALL LANES: CLEAR', GREEN, tEvery, tR4 - 0.04, 58, iconCheck);
    P_('TRAFFIC JAM: 0 MINUTES', GREEN, tGlide, tEvery4 - 0.1, 52, iconCheck); P_('FANS: EVERYONE', GREEN, tEvery4, tR5 - 0.05, 56, iconHeart);
    P_('YOUR EXIT', '#1565c0', tExit - 0.05, tFl5 - 0.1, 58); floatText('FLASH!', W / 2 - 150, 640, t, tFl5, tTwice + 0.5, 110, '#ffffff', -0.07); floatText('FLASH!', W / 2 + 150, 740, t, tTwice, tDrv5 - 0.1, 110, '#ffffff', 0.07);
    bubble('THANK YOU!', screen.dr, tWav5 - 0.1, tR6 - 0.06, 60);
    P_('GENTLY DOWN', GREEN, tComes - 0.05, tPol6 - 0.12, 58, iconCheck); P_('YOUR OWN ORANGE LIGHT', GREEN, tOrange + 0.2, tR7 - 0.03, 54, iconHeart);
    speedLines(t, tGlide, tEvery4 - 0.2, 0.25, W / 2, H * 0.42);
  }
}
start(update, hud);
