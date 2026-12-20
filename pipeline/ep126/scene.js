// Episode 121 (classic format, LOOK2): motorway roadworks, everybody waits - a giant mobile crane sets up right next to you, its legs swing out and one foot comes down on your roof.
// wrong: floor it -> pop, free, the crane wobbles and tips, the boom comes down like a fishing rod, the hook catches your bumper and casts you over the motorway into the fishing lake; an old angler nets you: biggest catch of the year.
// right: don't move, hazards on, honk twice -> the operator: oops -> the foot goes up, big dent -> the hook brings a giant plunger: plop, dent gone -> the crane lifts the barrier, the road is open, the plunger stays on your roof as your new aerial.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, makeLandscape, plane, box, asphaltTex, instanced, grassMat,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: motorway along z, our carriageway x > 0 drives to -z. Hero first in the queue in lane 1 (x = 1.75, z = 0). Crane parked on the closed lanes 2/3 (x = 7.6), front-left outrigger foot over the hero roof.

// ---------------- timing ----------------
const tRoad = WT('hook1', 'roadworks'), tWaits = WT('hook1', 'waits'), tRightH = WT('hook1', 'right'), tGiant = WT('hook1', 'giant'), tSet = WT('hook1', 'setting');
const tThen = WT('hook2', 'then'), tSwing = WT('hook2', 'swing'), tOut = WT('hook2', 'out'), tAnd2 = WT('hook2', 'and'), tFoot = WT('hook2', 'foot'), tComes = WT('hook2', 'comes'), tClonk = WT('hook2', 'clonk'), tOnR = WT('hook2', 'right'), tWhat = WT('hook2', 'what'), tQ1 = S('wrong1').start - 0.1;
const tEasy = WT('wrong1', 'easy'), tFloor = WT('wrong1', 'floor'), tPull = WT('wrong1', 'pull'), tUnder = WT('wrong1', 'under');
const tPop = WT('wrong2', 'pop'), tFree = WT('wrong2', 'free'), tBut2 = WT('wrong2', 'but'), tCraneW = WT('wrong2', 'crane'), tWob = WT('wrong2', 'wobbles'), tTips = WT('wrong2', 'tips'), tBoom = WT('wrong2', 'boom'), tRod = WT('wrong2', 'rod');
const tHook = WT('wrong3', 'hook'), tCatch = WT('wrong3', 'catches'), tBump = WT('wrong3', 'bumper'), tWhoosh = WT('wrong3', 'whoosh'), tOver = WT('wrong3', 'over'), tLake = WT('wrong3', 'lake'), tSplash = WT('wrong3', 'splash'), tAngler = WT('wrong3', 'angler'), tNets = WT('wrong3', 'nets'), tBiggest = WT('wrong3', 'biggest');
const tDont = WT('right2', "don't"), tForty = WT('right2', 'forty'), tHaz = WT('right2', 'hazards');
const tHonk = WT('right3', 'honk'), tTwice = WT('right3', 'twice'), tOper = WT('right3', 'operator'), tLooks = WT('right3', 'looks'), tOops = WT('right3', 'oops');
const tUp = WT('right4', 'up'), tBut4 = WT('right4', 'but'), tDent = WT('right4', 'dent'), tBig = WT('right4', 'big');
const tSo = WT('right5', 'so'), tDown5 = WT('right5', 'down'), tWith = WT('right5', 'with'), tPlunger = WT('right5', 'plunger'), tPlop = WT('right5', 'plop'), tPops = WT('right5', 'pops');
const tThen6 = WT('right6', 'then'), tLifts = WT('right6', 'lifts'), tBarrier = WT('right6', 'barrier'), tRoad6 = WT('right6', 'road'), tOpen = WT('right6', 'open'), tAnd6 = WT('right6', 'and'), tPl6 = WT('right6', 'plunger'), tAerial = WT('right6', 'aerial');
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const isRight = t => t > tRew0 + 0.5;
const tR2 = S('right2').start - 0.15, tR3 = S('right3').start - 0.15, tR4 = S('right4').start - 0.15, tR5 = S('right5').start - 0.15, tR6 = S('right6').start - 0.15, tR7 = S('right7').start - 0.25;
const tRel = tWhoosh + 0.62; // hook lets go of the car
const PX = 6000; // lake set offset
const HXL = 1.75, CX = 7.6, CZ = 4.6; // hero lane, crane origin
const BZ = -14; // barrier z
console.warn('times', tPop.toFixed(2), tCatch.toFixed(2), tWhoosh.toFixed(2), tSplash.toFixed(2), tNets.toFixed(2));

// ---------------- key helpers ----------------
function kv(keys, t) { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const a = keys[i - 1], b = keys[i]; return lerp(a[1], b[1], ease((t - a[0]) / (b[0] - a[0]))); } return keys[keys.length - 1][1]; }

// ---------------- world ----------------
scene.background = new THREE.Color('#8fcbf5');
const inWorld = new THREE.Group(); scene.add(inWorld); const n0 = scene.children.length;
makeLandscape({ avoid: (x, z) => Math.abs(x) < 30, fieldAvoid: (x, z, w, d) => Math.abs(x) < w / 2 + 26, seed: 121, trees: 1500, near: [0, -300, 140, 700] });
scene.children.slice(n0).forEach(o => inWorld.add(o));
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const gp = (...a) => { const m = plane(...a); inWorld.add(m); return m; };
const asM = L('#ffffff', { map: asphaltTex, emissive: '#2c2f33', emissiveIntensity: 1, ...ofs(2) }), wl = L('#ffffff', ofs(4)), yl = L('#ffd21f', ofs(4));
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
const conD = L('#a9a397'), stM = STD('#a9afb8', { metalness: 0.8, roughness: 0.3 }), dkM = STD('#33383f', { roughness: 0.7 });
// motorway: 3 lanes + hard shoulder each way, central barrier
gp(-13.2, 13.2, -820, 320, asM, 0.03, 9);
for (const s of [-1, 1]) { for (const x of [3.5, 7]) for (let z = -816; z < 316; z += 12) gp(s * x - 0.08, s * x + 0.08, z, z + 5, wl, 0.04, 4); gp(s * 10.5 - 0.1, s * 10.5 + 0.1, -820, 320, wl, 0.04, 4); gp(s * 0.35 - 0.07, s * 0.35 + 0.07, -820, 320, wl, 0.04, 4); gp(s * 13.2, s * 13.9, -820, 320, L('#8d8a82'), 0.05, 4); }
// roadworks: yellow temporary line, central barrier
for (let z = -816; z < 316; z += 8) gp(3.42, 3.58, z, z + 4.5, yl, 0.045, 4);
// (no central barrier: it would sit in front of every camera on the left)
// cones + beacon lamps
const coneM = STD('#ff6a1a', { roughness: 0.5 }), coneW = STD('#f4f4f4', { roughness: 0.4 });
function cone(x, y, z, p = inWorld, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g); ad(new THREE.BoxGeometry(0.5, 0.05, 0.5), dkM, 0, 0.025, 0, g, false); ad(cyl(0.05, 0.72, 12, 0.2), coneM, 0, 0.39, 0, g, false); ad(cyl(0.12, 0.12, 12, 0.155), coneW, 0, 0.46, 0, g, false); return g; }
for (let z = -26; z <= 18; z += 3.2) cone(3.5, 0.04, z);
for (let i = 0; i <= 8; i++) cone(lerp(3.5, 10.8, i / 8), 0.04, 18 + i * 2.6);
for (let x = 4.4; x <= 10.6; x += 1.5) cone(x, 0.04, -27);
// barrier across lane 1 (the reason everybody waits)
const BAR = new THREE.Group(); scene.add(BAR);
const stripeT = canvasTex(1024, 128, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#e11d2e'; g.beginPath(); g.moveTo(i * 64, h); g.lineTo(i * 64 + 64, h); g.lineTo(i * 64 + 128, 0); g.lineTo(i * 64 + 64, 0); g.fill(); } });
const closedT = canvasTex(512, 300, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e11d2e'; g.fillRect(10, 10, w - 20, h - 20); g.fillStyle = '#fff'; g.fillRect(28, 28, w - 56, h - 56); g.fillStyle = '#111'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ROAD', w / 2, h / 2 - 52, w - 70); g.fillText('CLOSED', w / 2, h / 2 + 56, w - 70); });
const BARL = []; { const sm = L('#fff', { map: stripeT }); for (const y of [0.55, 1.15]) ad(new THREE.BoxGeometry(3.4, 0.36, 0.08), [sm, sm, sm, sm, sm, sm], 0, y, 0, BAR); for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(0.08, 1.5, 0.08), stM, s * 1.6, 0.75, 0, BAR); ad(new THREE.BoxGeometry(0.12, 0.08, 0.9), dkM, s * 1.6, 0.04, 0, BAR); }
  const sg = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), L('#fff', { map: closedT })); sg.position.set(0, 1.95, 0.05); BAR.add(sg); const sgb = sg.clone(); sgb.position.z = -0.01; sgb.rotation.y = PI; BAR.add(sgb); ad(new THREE.BoxGeometry(1.55, 0.92, 0.04), stM, 0, 1.95, 0.02, BAR); ad(new THREE.BoxGeometry(0.06, 0.6, 0.06), stM, 0, 1.4, 0, BAR);
  for (const s of [-1, 1]) { const m = ad(cyl(0.11, 0.16, 14), new THREE.MeshBasicMaterial({ color: '#ffb000', toneMapped: false }), s * 1.6, 1.6, 0, BAR, false); BARL.push(m); }
  const eye = ad(new THREE.TorusGeometry(0.16, 0.04, 8, 16), dkM, 0, 2.55, 0.02, BAR); }
BAR.position.set(HXL, 0, BZ); // sign faces +z (the queue)

// ---------------- the mobile crane ----------------
const CRY = '#ffc21a', crM = STD(CRY, { roughness: 0.42 }), crM2 = STD('#ffd559', { roughness: 0.42 }), crM3 = STD('#ffe28a', { roughness: 0.42 });
const chevT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#ffcf1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#16181c'; for (let i = -1; i < 18; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } });
const chM = L('#fff', { map: chevT });
const TILT = new THREE.Group(); scene.add(TILT); TILT.position.set(CX - 1.35, 0, CZ - 6.0); // pivot at the front-left corner
const CR = new THREE.Group(); TILT.add(CR); CR.position.set(1.35, 0, 6.0); // crane-local origin = carrier centre on the road, forward = -z
const logoT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = CRY; g.fillRect(0, 0, w, h); g.fillStyle = '#16181c'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MEGA LIFT 400', w / 2, h / 2 + 6, w - 40); });
{ const lg = L('#fff', { map: logoT });
  ad(new THREE.BoxGeometry(2.7, 1.2, 13), [lg, lg, crM, dkM, crM, crM], 0, 1.55, 0, CR); ad(new THREE.BoxGeometry(2.74, 0.24, 13.02), chM, 0, 1.0, 0, CR);
  ad(new THREE.BoxGeometry(2.4, 0.35, 12), dkM, 0, 0.82, 0, CR, false);
  // carrier cab at the front
  const cab = new THREE.Group(); cab.position.set(0.5, 1.0, -6.0); CR.add(cab); ad(new THREE.BoxGeometry(1.6, 1.9, 1.5), crM, 0, 0.95, 0, cab); const gls = STD('#1f2f3e', { roughness: 0.08, metalness: 0.85, envMapIntensity: 1.5 }); ad(new THREE.BoxGeometry(1.4, 0.8, 0.04), gls, 0, 1.35, -0.76, cab); ad(new THREE.BoxGeometry(0.04, 0.7, 1.0), gls, 0.81, 1.35, -0.1, cab); ad(new THREE.BoxGeometry(0.04, 0.7, 1.0), gls, -0.81, 1.35, -0.1, cab); ad(new THREE.BoxGeometry(1.7, 0.3, 0.1), chM, 0, 0.2, -0.78, cab);
  for (const s of [-1, 1]) ad(new THREE.BoxGeometry(0.34, 0.16, 0.06), new THREE.MeshBasicMaterial({ color: '#fff8dc', toneMapped: false }), s * 0.55, 0.42, -0.78, cab, false); }
const CWHEELS = []; { const tT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#1b1c1f'; g.fillRect(0, 0, w, h); g.fillStyle = '#34363b'; for (let i = 0; i < 16; i++) g.fillRect(i * 16, 0, 7, h); }, true); const tyre = STD('#ffffff', { map: tT, roughness: 0.9 }), hub = STD('#e8e8e8', { metalness: 0.5, roughness: 0.35 }); const tg = cyl(0.62, 0.5, 26); tg.rotateZ(HP); const hg = cyl(0.3, 0.52, 16); hg.rotateZ(HP);
  for (const z of [-3.9, -2.3, 1.6, 3.2, 4.8]) for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.15, 0.62, z); CR.add(g); ad(tg, tyre, 0, 0, 0, g); ad(hg, hub, s * 0.02, 0, 0, g); CWHEELS.push(g); } }
// outriggers: beam boxes that slide out sideways, jack + pad at the tip
const OUT = []; for (const z of [-4.6, 4.8]) for (const s of [-1, 1]) { const g = new THREE.Group(); g.position.set(s * 1.3, 2.0, z); CR.add(g); const beam = ad(new THREE.BoxGeometry(1, 0.42, 0.46), crM, 0, 0, 0, g); const tipB = ad(new THREE.BoxGeometry(0.62, 0.62, 0.62), crM, 0, 0, 0, g); const stripe = ad(new THREE.BoxGeometry(0.64, 0.18, 0.64), chM, 0, 0.12, 0, g, false);
  const jack = ad(cyl(0.17, 1, 14), STD('#e3e7ec', { metalness: 0.9, roughness: 0.2 }), 0, 0, 0, g); const pad = new THREE.Group(); g.add(pad); ad(cyl(0.62, 0.14, 28), dkM, 0, 0.07, 0, pad); ad(cyl(0.5, 0.16, 24), crM, 0, 0.2, 0, pad); ad(cyl(0.2, 0.18, 14), dkM, 0, 0.35, 0, pad);
  OUT.push({ g, s, z, beam, tipB, stripe, jack, pad, front: z < 0, hero: z < 0 && s < 0 }); }
// superstructure (slews)
const SL = new THREE.Group(); SL.position.set(0, 2.15, 2.4); CR.add(SL);
ad(cyl(1.2, 0.3, 32), dkM, 0, 0.15, 0, SL); ad(new THREE.BoxGeometry(2.6, 0.35, 4.6), crM, 0, 0.45, 0.2, SL);
{ const cw = ad(new THREE.BoxGeometry(2.5, 1.5, 1.4), crM, 0, 1.25, 2.0, SL); ad(new THREE.BoxGeometry(2.52, 0.34, 1.42), chM, 0, 0.75, 2.0, SL); ad(new THREE.BoxGeometry(1.0, 1.3, 2.4), crM, 0.65, 1.2, 0.3, SL); }
const BEA = []; for (const x of [-0.9, 0.9]) { const m = ad(cyl(0.12, 0.2, 12), new THREE.MeshBasicMaterial({ color: '#ff9a1f', toneMapped: false }), x, 2.1, 2.3, SL, false); BEA.push(m); }
// operator cab on the left (faces -z, window to -x)
const OCAB = new THREE.Group(); OCAB.position.set(-0.85, 0.62, -0.6); SL.add(OCAB);
{ const w = 1.3, d = 1.6, h = 1.8; ad(new THREE.BoxGeometry(w, 0.08, d), dkM, 0, 0.04, 0, OCAB); ad(new THREE.BoxGeometry(w, h, 0.07), crM, 0, h / 2, d / 2, OCAB); ad(new THREE.BoxGeometry(0.07, h, d), crM, w / 2, h / 2, 0, OCAB);
  ad(new THREE.BoxGeometry(0.07, 0.55, d), crM, -w / 2, 0.275, 0, OCAB); ad(new THREE.BoxGeometry(w, 0.55, 0.07), crM, 0, 0.275, -d / 2, OCAB); for (const z of [-d / 2, d / 2]) ad(new THREE.BoxGeometry(0.09, h, 0.09), crM, -w / 2, h / 2, z, OCAB); ad(new THREE.BoxGeometry(0.09, h, 0.09), crM, w / 2, h / 2, -d / 2, OCAB);
  ad(new THREE.BoxGeometry(w + 0.2, 0.1, d + 0.2), crM, 0, h + 0.04, 0, OCAB, false);
  const gm = new THREE.MeshStandardMaterial({ color: '#cfeaff', transparent: true, opacity: 0.1, roughness: 0.05, depthWrite: false });
  const g1 = new THREE.Mesh(new THREE.PlaneGeometry(w, h - 0.55), gm); g1.position.set(0, 0.55 + (h - 0.55) / 2, -d / 2); g1.userData.noAO = true; OCAB.add(g1); const g2 = new THREE.Mesh(new THREE.PlaneGeometry(d, h - 0.55), gm); g2.position.set(-w / 2, 0.55 + (h - 0.55) / 2, 0); g2.rotation.y = HP; g2.userData.noAO = true; OCAB.add(g2);
  ad(new THREE.BoxGeometry(0.6, 0.45, 0.6), STD('#2f3a48'), 0, 0.3, 0.3, OCAB); ad(new THREE.BoxGeometry(0.6, 0.8, 0.12), STD('#2f3a48'), 0, 0.75, 0.6, OCAB);
  const fl = new THREE.PointLight('#fff2d8', 2.0, 5, 1.4); fl.position.set(-0.3, 1.5, -0.3); OCAB.add(fl); }
// telescopic boom
const BPV = V3(0.3, 1.5, 1.6); const BOOM = new THREE.Group(); BOOM.position.copy(BPV); BOOM.rotation.order = 'YXZ'; SL.add(BOOM);
const BS = [[0.95, crM], [0.74, crM2], [0.55, crM3]].map(([w, m]) => ad(new THREE.BoxGeometry(w, w * 1.15, 1), m, 0, 0, 0, BOOM));
const BHD = ad(cyl(0.42, 0.6, 20), dkM, 0, 0, 0, BOOM); BHD.rotation.z = HP; const BTIP = ad(cyl(0.3, 0.5, 18), dkM, 0, 0, 0, BOOM); BTIP.rotation.z = HP;
const RAM = ad(cyl(0.16, 1, 14), STD('#e3e7ec', { metalness: 0.9, roughness: 0.2 }), 0, 0, 0, SL);
const RAMB = V3(0.3, 0.6, -1.4);
// hook block
const HOOK = new THREE.Group(); scene.add(HOOK); { ad(new THREE.BoxGeometry(0.62, 0.7, 0.42), crM, 0, 0.0, 0, HOOK); ad(new THREE.BoxGeometry(0.64, 0.2, 0.44), chM, 0, -0.2, 0, HOOK, false); ad(cyl(0.08, 0.3, 10), dkM, 0, -0.5, 0, HOOK); const hk = ad(new THREE.TorusGeometry(0.22, 0.07, 8, 20, PI * 1.5), STD('#c9ced6', { metalness: 0.8, roughness: 0.3 }), 0, -0.86, 0, HOOK); hk.rotation.z = PI * 0.75; }
const ROPE = ad(cyl(0.045, 1, 8), dkM, 0, 0, 0, scene);
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const BEH = BEA.map(m => { const s = spr('#ffa31a', 0.9, SL, 0.8, true); s.position.copy(m.position); return s; });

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
  if (kind === 'hard') { const c = STD('#ffffff', { roughness: 0.4 }); a(new THREE.SphereGeometry(0.37, 22, 12, 0, PI * 2, 0, PI * 0.5), c, 0, 0.16, -0.02, u.head).scale.y = 0.85; a(new THREE.CylinderGeometry(0.44, 0.44, 0.035, 24), c, 0, 0.19, 0.0, u.head); }
  if (kind === 'cap') { const c = STD('#e2453c', { roughness: 0.7 }); a(new THREE.SphereGeometry(0.355, 22, 12, 0, PI * 2, 0, PI * 0.5), c, 0, 0.05, -0.01, u.head).scale.y = 0.8; a(new THREE.BoxGeometry(0.42, 0.04, 0.3), c, 0, 0.1, 0.38, u.head); }
}


// ---------------- hero ----------------
const hero = makeCar('#1f5fd6'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.6, metalness: 0.1, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const ROOF = (() => { const b = new THREE.Box3().setFromObject(HB); return b.max.y; })(); console.warn('roof', ROOF.toFixed(3));
const HZS = [[-0.82, 0.78, -2.45], [0.82, 0.78, -2.45], [-0.82, 0.86, 2.4], [0.82, 0.86, 2.4], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.45, HB, 0.85); s.position.set(...p); return s; });
const PUF = []; for (let i = 0; i < 5; i++) PUF.push(spr('#8a8682', 0.4, scene, 0.6));
// dent decal on the roof
const dentT = canvasTex(256, 256, (g, w, h) => { const gr = g.createRadialGradient(118, 112, 10, 128, 128, 124); gr.addColorStop(0, 'rgba(0,0,10,0.62)'); gr.addColorStop(0.6, 'rgba(0,0,10,0.45)'); gr.addColorStop(0.86, 'rgba(0,0,10,0.7)'); gr.addColorStop(0.93, 'rgba(255,255,255,0.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(128, 128, 124, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 3; for (const r of [40, 70]) { g.beginPath(); g.arc(128, 128, r, 0.3, 2.4); g.stroke(); } });
const DENT = new THREE.Mesh(new THREE.CircleGeometry(0.58, 40), new THREE.MeshBasicMaterial({ map: dentT, transparent: true, depthWrite: false, ...ofs(6) })); DENT.rotation.x = -HP; DENT.position.set(0, ROOF + 0.006, 0.05); DENT.userData.noAO = true; HB.add(DENT);
// giant plunger
const PLG = new THREE.Group(); scene.add(PLG); const PLC = new THREE.Group(); PLG.add(PLC);
{ const cupM = STD('#d81b2a', { roughness: 0.35 }); const cup = ad(new THREE.SphereGeometry(0.55, 28, 14, 0, PI * 2, 0, HP), cupM, 0, 0, 0, PLC); cup.scale.set(1, 0.7, 1); const rim = ad(new THREE.TorusGeometry(0.54, 0.05, 8, 32), cupM, 0, 0.02, 0, PLC); rim.rotation.x = HP;
  ad(cyl(0.065, 1.5, 12), STD('#c08a4e', { roughness: 0.6 }), 0, 1.1, 0, PLG); ad(new THREE.SphereGeometry(0.11, 14, 10), STD('#8a5a2e', { roughness: 0.5 }), 0, 1.88, 0, PLG); }
PLG.userData.top = 1.9;

// ---------------- traffic ----------------
const CC = ['#f2f2ee', '#2d8a57', '#f0c030', '#8a94a0', '#1f2a3a', '#19a5b5', '#d3101c', '#7a4fa0', '#c9b48a', '#2f6fd0', '#e86a1c'];
const JAM = [7.6, 14.8, 22.1, 29.3, 36.6, 43.8].map((z, i) => ({ car: makeCar(CC[i % CC.length]), x: HXL, z, d: i * 0.55 }));
const BACK = []; for (let i = 0; i < 10; i++) BACK.push({ car: makeCar(CC[(i * 3 + 2) % CC.length]), x: i % 2 ? 5.25 : 8.75, z: 44 + Math.floor(i / 2) * 7.4 + hash(i) * 2 });
const OPP = CC.map((c, i) => ({ car: makeCar(c), x: [-1.75, -5.25, -8.75][i % 3], z0: hash(i * 3 + 1) * 360, v: 19 + hash(i + 40) * 6 }));
const wrap = (v, Lw) => ((v % Lw) + Lw) % Lw;

// ---------------- people ----------------
const OP = makePerson({ skin: SKN[0], shirt: '#ff7a1a', pants: '#2b3d55', hair: '#6a3a1c', brow: '#5a2f14', tache: true, fat: 1.1, seed: 5 }); hat(OP, 'hard'); OCAB.add(OP.g);
const ANG = makePerson({ skin: SKN[1], shirt: '#5b7a3a', pants: '#3b3a30', hair: '#e0e0e6', brow: '#b8b8c0', tache: true, fat: 1.2, seed: 9, s: 1.0, sunhat: true });

// ---------------- lake set (wrong branch end) ----------------
const LK = new THREE.Group(); LK.position.x = PX; scene.add(LK);
const waterT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#3a8fb8'; g.fillRect(0, 0, w, h); const R = rng(7); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(255,255,255,${0.05 + R() * 0.14})`; g.lineWidth = 2 + R() * 3; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 18, y + 6, x + 40, y); g.stroke(); } }, true);
{ const wm = plane(-60, 60, -80, 40, L('#ffffff', { map: waterT }), -0.05, 10); LK.add(wm); LK.userData.water = wm;
  const gm = L('#7fbf4e', { map: grassMat.map }); for (const [x0, x1, z0, z1] of [[-400, -10, -400, 400], [-10, 400, 12, 400], [60, 400, -400, 12], [-10, 60, -400, -80]]) LK.add(plane(x0, x1, z0, z1, gm, 0.0, 30));
  // shore band
  const sh = L('#c9b07a'); LK.add(plane(-12, -10, -80, 12, sh, 0.01, 4)); LK.add(plane(-12, 60, 10, 12, sh, 0.01, 4));
  // jetty
  const wd = STD('#9a6b3e', { roughness: 0.8 }), wd2 = STD('#7a4f2a', { roughness: 0.8 }); for (let i = 0; i < 9; i++) ad(new THREE.BoxGeometry(1.9, 0.12, 0.34), wd, -6.5 + 0, 0.8, 8 - i * 0.42, LK); ad(new THREE.BoxGeometry(5.5, 0.12, 2.2), wd, -5.2, 0.8, 3.4, LK);
  for (const [x, z] of [[-7.6, 2.4], [-2.6, 2.4], [-7.6, 4.4], [-2.6, 4.4], [-7.3, 8], [-5.7, 8]]) ad(cyl(0.11, 1.6, 10), wd2, x, 0.0, z, LK);
  // reeds + trees
  const R = rng(5); const rd = []; for (let i = 0; i < 160; i++) { const side = R() < 0.6; const x = side ? -10.5 + R() * 2.5 : -8 + R() * 60, z = side ? -60 + R() * 70 : 9 + R() * 2.5; if (Math.abs(x + 5) < 4 && z > 1) continue; rd.push([x, 0, z, R() * 6, 1, 0.8 + R() * 0.9, 1]); }
  const rg = new THREE.ConeGeometry(0.05, 1.6, 4); rg.translate(0, 0.8, 0); const rm = instanced(rg, L('#6f9a3a'), rd, false); rm.userData.noAO = true; rm.frustumCulled = false; LK.add(rm);
  const tr = []; for (let i = 0; i < 160; i++) { const a = R() * PI * 2; const x = -30 - R() * 120, z = -150 + R() * 300; tr.push([x, 3.4, z, R() * 6, 1 + R() * 0.8, 1 + R() * 0.8, 1 + R() * 0.8]); } for (let i = 0; i < 120; i++) tr.push([-20 + R() * 160, 3.4, 22 + R() * 120, R() * 6, 1 + R() * 0.8, 1 + R() * 0.8, 1 + R() * 0.8]); for (let i = 0; i < 70; i++) tr.push([-60 + R() * 200, 3.4, -90 - R() * 60, R() * 6, 1 + R() * 0.8, 1 + R() * 0.8, 1 + R() * 0.8]);
  const lf = instanced(new THREE.IcosahedronGeometry(2.4, 1), L('#4a9a35', { flatShading: true }), tr); lf.frustumCulled = false; LK.add(lf);
  const trk = instanced(cyl(0.25, 3.4, 6), L('#6b4a2a'), tr.map(q => [q[0], 1.7, q[2], 0, 1, 1, 1])); trk.frustumCulled = false; LK.add(trk);
  // stool, bucket, rod on a stand
  ad(new THREE.BoxGeometry(0.5, 0.06, 0.45), STD('#2f6b3a'), -4.0, 1.32, 3.2, LK); for (const s of [-1, 1]) ad(cyl(0.025, 0.5, 6), stM, -4.0 + s * 0.2, 1.08, 3.2, LK, false);
  ad(cyl(0.22, 0.38, 16, 0.18), STD('#e2453c', { roughness: 0.5 }), -2.9, 1.05, 3.9, LK); }
// sign: BIGGEST CATCH
const catchT = canvasTex(1024, 420, (g, w, h) => { g.fillStyle = '#6b4424'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a3a2a'; g.fillRect(24, 24, w - 48, h - 48); g.fillStyle = '#fffbe8'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 120px Inter'; g.fillText('BIGGEST CATCH', w / 2, 140, w - 90); g.font = '900 150px Inter'; g.fillStyle = '#ffd34a'; g.fillText('1 CAR', w / 2, 296, w - 90); });
const SIGN = new THREE.Group(); LK.add(SIGN); SIGN.position.set(-5.4, 0.86, 1.9); { ad(new THREE.BoxGeometry(0.12, 2.6, 0.12), STD('#6b4424'), 0, 1.3, 0, SIGN); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.19), L('#fff', { map: catchT })); m.position.set(0, 2.4, 0.08); SIGN.add(m); ad(new THREE.BoxGeometry(3.0, 1.27, 0.08), STD('#6b4424'), 0, 2.4, 0.02, SIGN); }
SIGN.rotation.y = 1.15;
// giant landing net
const NETG = new THREE.Group(); scene.add(NETG);
const netT = canvasTex(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = '#e8e2d0'; g.lineWidth = 5; for (let i = 0; i <= 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(w, i); g.stroke(); } }, true); netT.repeat.set(5, 3);
const HOOP = ad(new THREE.TorusGeometry(2.6, 0.08, 8, 40), STD('#2b2d31', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, NETG); HOOP.rotation.x = HP;
const NETM = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 1.2, 2.4, 32, 1, true), new THREE.MeshStandardMaterial({ map: netT, alphaTest: 0.4, transparent: true, side: THREE.DoubleSide, roughness: 0.8 })); NETM.position.y = -1.2; NETM.userData.noAO = true; NETM.castShadow = false; NETG.add(NETM);
const POLE = ad(cyl(0.07, 1, 10), STD('#2b2d31', { metalness: 0.5, roughness: 0.4 }), 0, 0, 0, scene);

// ---------------- bursts ----------------
const BURSTS = makeBursts([
  { p: [HXL, ROOF + 0.1, 0], t0: tClonk, n: 14, col: '#e8ddc8', size: 0.55, spread: 1.4, up: 0.4, life: 0.7, op: 0.7 },
  { p: [HXL, ROOF + 0.1, -2.2], t0: tPop, n: 16, col: '#ffd35a', size: 0.35, spread: 1.6, up: 1.0, life: 0.5, op: 1 },
  { p: [HXL - 0.4, 0.3, 0], t0: tPop + 0.15, n: 12, col: '#e8ddc8', size: 1.2, spread: 2.2, up: 0.5, life: 0.8, op: 0.6 },
  { p: [PX - 0.5, 0.3, 0.3], t0: tSplash - 0.05, n: 30, col: '#eaf6ff', size: 1.6, spread: 3.4, up: 5.5, life: 1.2, op: 0.9, grav: 3 },
  { p: [HXL, ROOF + 0.6, 0], t0: tPlop + 0.05, n: 18, col: '#fff3a8', size: 0.4, spread: 1.6, up: 1.4, life: 0.7, op: 1 },
  { p: [HXL, ROOF + 0.3, 0], t0: tPops + 0.1, n: 14, col: '#ffffff', size: 0.35, spread: 1.4, up: 1.2, life: 0.8, op: 1 },
]);
const SPARK = []; for (let i = 0; i < 16; i++) SPARK.push(spr('#ffc23a', 0.25, scene, 1, true));
const DRIP = []; for (let i = 0; i < 20; i++) DRIP.push(spr('#cfeeff', 0.22, scene, 0.9));

// ---------------- crane kinematics ----------------
// outrigger extension 0..1, jack drop (m below the beam), slew, elevation, boom length, rope
const EXT = t => ramp(t, tSwing - 0.1, tOut + 0.45);
const PADHERO = ROOF; // roof top in body coords
const SQ = 0.9; // car squash under the foot
function heroFootY(t) { // pad bottom (world y) for the hero corner while the hero sits under it
  const down = ramp(t, tComes - 0.05, tClonk); return lerp(2.0 - 0.32, ROOF * SQ, down);
}
const WB = { // wrong branch boom keys
  slew: [[0, 0], [tBoom - 0.1, 0], [tRod + 0.1, 0.42], [tWhoosh - 0.05, 0.42], [tWhoosh + 0.65, 1.35], [tLake, 1.4]],
  el: [[0, 0.1], [tRightH, 0.1], [tSet + 0.5, 0.62], [tTips + 0.1, 0.62], [tRod + 0.1, 0.2], [tWhoosh - 0.05, 0.18], [tWhoosh + 0.55, 1.0], [tLake, 0.95]],
  len: [[0, 12], [tRightH, 12], [tSet + 0.5, 16], [tBoom, 16], [tRod + 0.1, 17.5]],
  rope: [[0, 1.8], [tSet + 0.5, 3.2], [tTips, 3.2], [tRod + 0.1, 4.0]],
};
const RB = { // right branch boom keys (starts from the hook2 end state)
  slew: [[tRew1, 0], [tDown5 - 0.5, 0], [tWith + 0.2, 0.6], [tPops + 0.6, 0.6], [tLifts - 0.3, 0.28], [tBarrier + 0.4, 0.28], [tRoad6 + 0.2, 0.28], [tOpen + 0.6, 0.0]],
  el: [[tRew1, 0.62], [tDown5 - 0.5, 0.62], [tWith + 0.2, 0.86], [tPops + 0.6, 0.86], [tLifts - 0.3, 0.5], [tOpen + 0.6, 0.62]],
  len: [[tRew1, 16], [tDown5 - 0.5, 16], [tWith + 0.2, 16.5], [tPops + 0.6, 16.5], [tLifts - 0.3, 25.5], [tOpen + 0.6, 25.5]],
  rope: [[tRew1, 3.2], [tDown5 - 0.5, 3.2], [tWith + 0.2, 6], [tPlunger + 0.2, 0], [tPops + 0.6, 0], [tLifts - 0.3, 0], [tBarrier - 0.1, 0], [tRoad6 + 0.4, 0], [tOpen + 0.6, 0]],
};
const kb = (K, k, t) => kv(K[k], t);
function tiltAt(t, right) { // [pitch (nose down < 0), roll (left > 0)]
  if (right) return [0, 0];
  const wob = (t > tWob - 0.2 && t < tTips) ? 0.035 * Math.sin((t - tWob + 0.2) * 16) * ramp(t, tWob - 0.2, tWob + 0.1) : 0;
  const tip = ramp(t, tTips - 0.1, tTips + 0.5) * (1 - ramp(t, tWhoosh - 0.05, tWhoosh + 0.35));
  const reb = t > tWhoosh + 0.2 ? 0.05 * Math.sin((t - tWhoosh - 0.2) * 9) * Math.exp(-(t - tWhoosh - 0.2) * 2.5) : 0;
  return [-(0.3 * tip) + wob * 0.6 - reb, 0.13 * tip + wob + reb * 0.6];
}

// ---------------- camera ----------------
const A = (p, l, fov = 48) => () => [V3(...p), V3(...l), fov];
const LK_ = (p, l, fov = 48) => A([p[0] + PX, p[1], p[2]], [l[0] + PX, l[1], l[2]], fov);
let HPOS = V3(HXL, 0, 0);
const HL = (p, off = [0, 1, 0], fov = 48) => () => [V3(...p), HPOS.clone().add(V3(...off)), fov]; // fixed point, look at the hero
const HT = (o, l, fov = 44) => () => [HPOS.clone().add(V3(...o)), HPOS.clone().add(V3(...l)), fov]; // follow the hero
let OPH = V3(6.5, 4.4, 6.3);
const OPC = (o, fov = 34) => () => [OPH.clone().add(V3(...o)), OPH.clone().add(V3(0.15, -0.1, 0)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const WIDE_F = [[-7.5, 6.5, -13.5], [4.0, 2.4, 1.0], 46];
const SIDE_C = [[-3.4, 2.5, -7.6], [1.85, 1.55, -0.2], 38];
const ROOF_C = [[0.95, 7.4, 3.2], [HXL, 1.3, -0.15], 34];
const camKeys = [
  [0.0, A([-7, 9.5, 34], [4.0, 2.4, -6], 44)], [tRightH - 0.36, A([-6.5, 9.0, 31], [4.0, 2.6, -6], 44)],
  ...cut(tRightH - 0.32, A([-5.0, 5.2, -17], [5.2, 4.6, 3.5], 46)), [tThen - 0.08, A([-4.6, 5.6, -16], [5.4, 5.4, 3.5], 46)],
  ...cut(tThen - 0.04, A([-2.5, 8.5, -19], [5.6, 1.8, 1.5], 48)), [tAnd2 - 0.1, A([-2.3, 8.2, -18], [5.6, 1.8, 1.5], 48)],
  ...cut(tAnd2 - 0.06, A(...SIDE_C)), [tWhat - 0.12, A([-3.2, 2.45, -7.2], SIDE_C[1], 38)],
  ...cut(tWhat - 0.08, A(...WIDE_F)), [tQ1, A([-7.2, 6.3, -13.2], WIDE_F[1], 46)],
  ...cut(S('wrong1').start - 0.06, A([-4.6, 3.8, -11], [1.9, 1.5, -1.5], 40)), [tPop, A([-4.8, 3.8, -11.5], [1.9, 1.4, -3.0], 40)], [tPop + 0.8, A([-3.8, 3.6, -16], [1.9, 1.3, -6.5], 42)], [tBut2 - 0.12, A([-3.9, 3.6, -16.5], [1.9, 1.3, -7.0], 42)],
  ...cut(tBut2 - 0.08, A([-30, 9, 13], [4.5, 6.0, -2], 46)), [tRod + 0.3, A([-29, 8, 12], [3.5, 4.5, -3], 46)],
  ...cut(S('wrong3').start - 0.08, A([-1.2, 2.7, 0.8], [1.75, 1.1, -7.2], 44)), [tWhoosh - 0.06, A([-1.1, 2.9, 0.5], [1.75, 1.6, -7.2], 44)],
  ...cut(tWhoosh - 0.02, HL([16, 9, -36], [0, 0, 0], 56)), [tLake - 0.36, HL([16, 9.5, -36], [0, 0, 0], 56)],
  ...cut(tLake - 0.32, LK_([10.5, 3.6, 9.6], [-1.8, 2.1, 1.6], 44)), [tNets - 0.1, LK_([10.2, 3.6, 9.3], [-1.8, 2.2, 1.6], 44)], [tBiggest - 0.12, LK_([10.0, 3.8, 9.6], [-3.0, 2.7, 1.3], 48)], [tRew0, LK_([9.7, 3.8, 9.3], [-3.0, 2.7, 1.3], 48)],
  ...cut(tRew1, A(...WIDE_F)), [tR2 - 0.04, A([-7.2, 6.3, -13.2], WIDE_F[1], 46)],
  ...cut(tR2, A([-2.4, 4.6, -5.6], [HXL, 1.5, 0.1], 38)), [tR3 - 0.04, A([-2.2, 4.4, -5.2], [HXL, 1.5, 0.1], 38)],
  ...cut(tR3, A([-3.6, 3.4, -9], [2.4, 1.8, 1], 40)), [tOper - 0.18, A([-3.4, 3.3, -8.6], [2.4, 1.8, 1], 40)],
  ...cut(tOper - 0.14, OPC([-5.6, -0.1, -3.8], 32)), [tR4 - 0.04, OPC([-5.3, -0.1, -3.6], 32)],
  ...cut(tR4, A(...SIDE_C)), [tBut4 - 0.14, A([-3.2, 2.45, -7.2], SIDE_C[1], 38)],
  ...cut(tBut4 - 0.1, A(...ROOF_C)), [tR5 - 0.04, A([0.9, 7.0, 3.0], ROOF_C[1], 34)],
  ...cut(tR5, A([-8, 7.5, -14], [3.6, 5.0, 1.0], 48)), [tPlop - 0.6, A([-7.6, 7.2, -13.4], [3.0, 4.2, 1.0], 48)],
  ...cut(tPlop - 0.56, A([-2.9, 3.6, -5.0], [HXL, 2.2, 0], 40)), [tR6 - 0.04, A([-2.7, 3.5, -4.8], [HXL, 2.1, 0], 40)],
  ...cut(tR6, A([-6.5, 7.5, -31], [3.5, 4.2, -8], 48)), [tAnd6 - 0.12, A([-6, 7.2, -30], [3.0, 3.6, -10], 48)],
  ...cut(tAnd6 - 0.08, HT([-2.6, 2.5, -9.5], [0.0, 2.3, 0], 40)), [TOTAL, HT([-2.3, 2.4, -9.0], [0.0, 2.3, 0], 40)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -38, right: 38, top: 38, bottom: -38 }); sun.shadow.camera.updateProjectionMatrix();
const BG0 = new THREE.Color('#8fcbf5');

// ---------------- hero motion ----------------
// wrong: drive off from z=0, pop free at tPop (z=-2.7), brake to z=-9 before the barrier
const DZW = t => { if (t < tPull) return 0; if (t < tPop) return -2.7 * easeIn((t - tPull) / (tPop - tPull)); const u = clamp((t - tPop) / 1.3); return -2.7 - 6.3 * (1 - (1 - u) * (1 - u)); };
const Z_STOP = -9;
const BUMP = V3(HXL, 0.45, Z_STOP + 2.3); // rear bumper (world) at the stop
// right: drive off on 'open'
const DZR = t => { if (t < tOpen) return 0; const u = t - tOpen; return -(0.9 * u * u * (u < 2.5 ? 1 : 0) + (u >= 2.5 ? 0.9 * 6.25 + 4.5 * (u - 2.5) : 0)); };

// ---------------- update ----------------
let screen = {}; const HW = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
const _v = V3(0, 0, 0), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _e = new THREE.Euler();
let tipW = V3(), hookW = V3();
function boomPose(t, right) {
  const K = right ? RB : WB; const s = kb(K, 'slew', t), e = kb(K, 'el', t), Lb = kb(K, 'len', t);
  SL.rotation.y = s; BOOM.rotation.set(e, 0, 0);
  // sections: base 0..9.5, mid overlapping, fly to the tip
  const l1 = 9.5, l2 = Math.max(4, (Lb - 9.5) * 0.5 + 4), l3 = Math.max(3.4, Lb - 9.5 - (l2 - 4) + 0.0);
  const pos = [[0, l1], [l1 - 4 + 0.2, l1 - 4 + 0.2 + l2], [Lb - l3, Lb]];
  BS.forEach((m, i) => { const [a, b] = pos[i]; m.scale.z = b - a; m.position.set(0, 0, -(a + b) / 2); });
  BHD.position.set(0, 0, 0.1); BTIP.position.set(0, 0, -Lb);
  return { s, e, Lb };
}
function update(t) {
  gt = t; const right = isRight(t), lake = !right && t >= tLake - 0.32 && t < tRew0 + 0.6;
  inWorld.visible = !lake; LK.visible = lake; TILT.visible = !lake; HOOK.visible = ROPE.visible = !lake; BAR.visible = !lake;
  scene.background.copy(BG0);
  // ---- crane tilt + outriggers
  const [pt, rl] = tiltAt(t, right); TILT.rotation.set(pt, 0, rl, 'XYZ'); TILT.updateMatrixWorld(true);
  const ex = EXT(right ? tClonk + 1 : t), extM = 0.3 + 4.25 * ex;
  // hero position first
  let hp = V3(HXL, 0, 0), hq = new THREE.Quaternion(), squash = 1, heroUnder = false;
  if (!right) {
    if (t < tCatch) { hp.z = DZW(t); }
    else if (t < tRel) { hp = null; }
    else hp = null;
  } else { hp.z = DZR(t); }
  // ---- boom
  const bp = boomPose(t, right); CR.updateMatrixWorld(true);
  tipW = BOOM.localToWorld(V3(0, -0.2, -bp.Lb));
  const ramBase = SL.localToWorld(RAMB.clone()), ramTop = BOOM.localToWorld(V3(0, -0.4, -5.5)); { const d = ramTop.clone().sub(ramBase), L0 = d.length(); RAM.position.copy(ramBase).addScaledVector(d, 0.5); RAM.scale.y = L0; RAM.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); RAM.parent.worldToLocal(RAM.position); RAM.position.copy(SL.worldToLocal(ramBase.clone().addScaledVector(ramTop.clone().sub(ramBase), 0.5))); const qi = new THREE.Quaternion(); SL.getWorldQuaternion(qi); RAM.quaternion.premultiply(qi.invert()); }
  // ---- hook (free hang)
  const K = right ? RB : WB; let rope = kb(K, 'rope', t);
  hookW = tipW.clone().add(V3(0, -rope - 0.6, 0));
  // wrong: hook catches the bumper and casts the car
  let carHang = null;
  if (!right) {
    const kc = ramp(t, tHook - 0.25, tCatch + 0.05);
    if (kc > 0 && t < tWhoosh) { hookW.lerp(V3(BUMP.x, BUMP.y + 0.8, BUMP.z + 0.6), kc); }
    if (t >= tWhoosh - 0.02 && t < tRel) { // swing up on the rope, car hanging by its rear bumper
      const u = ramp(t, tWhoosh - 0.02, tRel); const rl2 = lerp(tipW.y - BUMP.y - 0.95, 6, u); hookW = tipW.clone().add(V3(0, -rl2, 0))
.lerp(V3(BUMP.x, BUMP.y + 0.8, BUMP.z + 0.6), 1 - ramp(t, tWhoosh - 0.02, tWhoosh + 0.25)); carHang = u; }
  }
  // right: hook carries the plunger, then the barrier
  let plState = 'hide';
  if (right) {
    if (t > tDown5 - 0.6 && t < tPlop + 0.35) { plState = 'hook'; }
    else if (t >= tPlop + 0.35) plState = 'roof';
    // hook target over the roof
    if (plState === 'hook') { const roofTop = HXL; const down = ramp(t, tWith - 0.1, tPlunger + 0.35); const pull = (t > tPlop - 0.05 && t < tPlop + 0.35) ? 0.45 * Math.sin(PI * clamp((t - tPlop + 0.05) / 0.4)) : 0; const target = V3(HXL, ROOF + PLG.userData.top + 0.95 + pull, 0); const hangP = tipW.clone().add(V3(0, -6.6, 0)); hookW = hangP.clone().lerp(target, down); }
    if (plState === 'roof' && t < tLifts - 0.3) { const up = ramp(t, tPlop + 0.35, tPlop + 1.0); hookW = V3(HXL, ROOF + PLG.userData.top + 0.95, 0).lerp(tipW.clone().add(V3(0, -4, 0)), up); }
    if (t >= tLifts - 0.3) { // barrier: hook down to the eye, lift and move aside
      const eye = V3(HXL, 2.55 + 0.95, BZ); const g = ramp(t, tLifts - 0.3, tLifts + 0.25); const lift = ramp(t, tLifts + 0.3, tBarrier + 0.6); const aside = ramp(t, tBarrier + 0.4, tOpen + 0.3);
      const from = tipW.clone().add(V3(0, -4, 0)); const setd = ramp(t, tOpen + 0.3, tAnd6 + 0.7); BAR.position.set(HXL + 3.6 * aside, 4.2 * lift * (1 - setd), BZ); let hpnt = from.clone().lerp(eye, g); if (lift > 0) hpnt = BAR.position.clone().add(V3(0, 2.55 + 0.95, 0)); hookW = hpnt; }
    else BAR.position.set(HXL, 0, BZ);
  } else BAR.position.set(HXL, 0, BZ);
  HOOK.position.copy(hookW); HOOK.rotation.set(0, bp.s, 0);
  { const top = tipW.clone().add(V3(0, -0.3, 0)), bot = hookW.clone().add(V3(0, 0.35, 0)); const d = top.clone().sub(bot), L0 = Math.max(0.05, d.length()); ROPE.position.copy(bot).addScaledVector(d, 0.5); ROPE.scale.y = L0; ROPE.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
  // ---- outriggers + pads
  OUT.forEach(o => { const len = (right && o.hero) ? lerp(extM, 1.2, ramp(t, tUp + 0.25, tBut4 - 0.05)) : extM; o.beam.scale.x = len + 0.3; o.beam.position.x = o.s * (len / 2 - 0.15); o.tipB.position.x = o.s * len; o.stripe.position.x = o.s * len; o.jack.position.x = o.s * len;
    let padY; // pad bottom in outrigger-local y (group at y=2.0)
    const groundLocal = () => { const w = o.g.localToWorld(V3(o.s * len, 0, 0)); const w0 = o.g.worldToLocal(V3(w.x, 0, w.z)); return w0.y; };
    if (o.hero) {
      if (!right) {
        if (t < tPop) padY = heroFootY(t) - 2.0; else padY = lerp(ROOF * SQ - 2.0, groundLocal(), ramp(t, tPop - 0.05, tPop + 0.3));
      } else { padY = lerp(ROOF * SQ - 2.0, -0.32, ramp(t, tUp - 0.05, tUp + 0.45)); }
    } else { const d = ramp(right ? tClonk + 1 : t, tComes - 0.05, tClonk + 0.1); padY = lerp(-0.32, groundLocal(), d); }
    o.pad.position.set(o.s * len, padY, 0); const jl = Math.max(0.1, -padY + 0.0); o.jack.scale.y = jl; o.jack.position.y = padY / 2 + 0.1; });
  // ---- hero
  if (!right) {
    if (t < tCatch) { const under = t > tClonk - 0.02 && t < tPop; squash = under ? SQ : 1; if (under && t < tClonk + 0.4) squash = SQ - 0.06 * Math.sin(PI * clamp((t - tClonk + 0.02) / 0.4)); if (t >= tPop && t < tPop + 0.5) squash = 1 + 0.08 * Math.sin(PI * (t - tPop) / 0.5); hero.position.copy(hp); hero.rotation.set(0, 0, 0); }
    else { // hanging / flying
      if (t < tWhoosh) { const kc = ramp(t, tCatch, tCatch + 0.5); hero.position.set(HXL, 0.12 * kc, Z_STOP); hero.rotation.set(-0.07 * kc, 0, 0); }
      else if (t < tRel) { const u = carHang; const pitch = -HP * ramp(t, tWhoosh, tWhoosh + 0.4); const sw = 0.25 * Math.sin((t - tWhoosh) * 7); hero.rotation.set(pitch, 0, sw, 'XYZ'); hero.updateMatrixWorld(true); const off = V3(0, 0.45, 2.25).applyEuler(hero.rotation); hero.position.copy(hookW).add(V3(0, -0.95, 0)).sub(off); }
      else if (t < tLake - 0.32) { // ballistic flight to -x
        hero.rotation.set(-HP, 0, 0, 'XYZ'); hero.updateMatrixWorld(true); const off = V3(0, 0.45, 2.25).applyEuler(hero.rotation); const P0 = REL0; const u = t - tRel; hero.position.set(P0.x - 26 * u, P0.y + 15 * u - 7 * u * u, P0.z - 4 * u); hero.rotation.set(-HP + 2.6 * u, 0.4 * u, 1.2 * u, 'XYZ'); }
      else { // lake set
        const tl = clamp((t - (tLake - 0.32)) / (tSplash - tLake + 0.32)); const fall = tl < 1; let p, rx = 0, rz = 0;
        if (fall) { const u = tl; p = V3(PX - 0.5 + 9 * (1 - u), lerp(20, -0.45, u * u), 0.3 - 3 * (1 - u)); rx = -HP * (1 - u) * 1.4 + 0.0; rz = 0.6 * (1 - u); }
        else { const bob = 0.08 * Math.sin((t - tSplash) * 3); p = V3(PX - 0.5, -0.55 + bob, 0.3); rz = 0.05 * Math.sin((t - tSplash) * 2.3); rx = 0.06 * Math.exp(-(t - tSplash) * 2) ; }
        // net catch
        const C = netC(t); const caught = ramp(t, tNets + 0.25, tNets + 0.45);
        if (t > tNets + 0.25) { const tg = C.clone().add(V3(0, -1.35, 0)); tg.y = Math.max(tg.y, p.y); p = p.clone().lerp(tg, caught); rx = lerp(rx, -0.2, caught); rz = lerp(rz, 0.15 * Math.sin(t * 2), caught); }
        hero.position.copy(p); hero.rotation.set(rx, 0.5, rz, 'XYZ'); }
    }
  } else {
    squash = (t < tUp) ? SQ : 1; if (t >= tUp && t < tUp + 0.6) squash = lerp(SQ, 1, back((t - tUp) / 0.45)); if (t > tPlop - 0.05 && t < tPlop + 0.4) squash = 1 + 0.07 * Math.sin(PI * (t - tPlop + 0.05) / 0.45);
    const hk = (t > tHonk - 0.03 && t < tHonk + 0.3) || (t > tTwice - 0.03 && t < tTwice + 0.3); hero.position.copy(hp); hero.rotation.set(0, 0, 0); HB.position.y = hk ? 0.03 * Math.abs(Math.sin((t - tHonk) * 20)) : 0;
  }
  if (!right && t < tCatch) HB.position.y = (t > tFloor - 0.05 && t < tPull) ? 0.025 * Math.sin((t - tFloor) * 40) : 0;
  HB.scale.set(1 + (1 - squash) * 0.4, squash, 1 + (1 - squash) * 0.2);
  hero.updateMatrixWorld(true); HPOS = hero.position.clone();
  // hazards
  const hz = right && t > tHaz && t < tOpen && ((t - tHaz) % 0.8) < 0.45; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 2.5 : 0;
  hero.userData.tl.emissiveIntensity = (!right && t > tPop + 0.4 && t < tPop + 1.3) ? 2.2 : 0.4;
  // dent
  DENT.visible = (!right && t > tPop) || (right && t > tUp + 0.2 && t < tPlop + 0.3);
  // exhaust puffs on rev
  const rv = !right && t > tFloor - 0.05 && t < tPop; PUF.forEach((s, i) => { const a = (t - tFloor) * 2.2 + i / 5; const ph_ = a % 1; s.visible = rv; if (rv) { s.position.copy(HW(0.5, 0.35 + ph_ * 0.5, 2.4 + ph_ * 1.6)); s.scale.setScalar(0.3 + ph_ * 0.9); s.material.opacity = 0.6 * (1 - ph_); } });
  // scraping sparks (pad on the roof while you pull out)
  SPARK.forEach((s, i) => { const on = !right && t > tPull && t < tPop; s.visible = on; if (!on) return; const a = ((t * 3.3 + i / 16) % 1); const b = hash(i); s.position.set(HXL + (b - 0.5) * 1.0, ROOF * SQ + 0.05 + a * 0.7 * (0.5 + hash(i + 9)), 0 + 0.6 + a * 1.4); s.scale.setScalar(0.22 * (1 - a) + 0.05); s.material.opacity = 1 - a; });
  // ---- plunger
  PLG.visible = plState !== 'hide'; if (PLG.visible) {
    if (plState === 'hook') { PLG.position.copy(hookW).add(V3(0, -0.95 - PLG.userData.top, 0)); PLG.rotation.set(0, 0, 0); const press = ramp(t, tPlunger + 0.2, tPlunger + 0.45) * (1 - ramp(t, tPlop - 0.05, tPlop + 0.1)); const pull = (t > tPlop - 0.05 && t < tPlop + 0.35) ? Math.sin(PI * clamp((t - tPlop + 0.05) / 0.4)) : 0; PLC.scale.set(1 + 0.25 * press - 0.15 * pull, 1 - 0.4 * press + 0.7 * pull, 1 + 0.25 * press - 0.15 * pull);
      if (t > tPlunger + 0.35) { PLG.position.y = Math.max(PLG.position.y, HW(0, ROOF * squash, 0).y); } }
    else { const roof = HW(0, ROOF * squash - 0.02, 0.05); PLG.position.copy(roof); PLC.scale.set(1, 1, 1); const tsince = t - (tPlop + 0.35); const dr = t > tOpen ? 1 : 0; const wobA = 0.28 * Math.exp(-tsince * 1.8) * Math.sin(tsince * 13) + (t > tOpen ? 0.22 * Math.exp(-(t - tOpen) * 1.1) * Math.sin((t - tOpen) * 9) + 0.07 * Math.sin(t * 7.3) : 0) + (t > tAerial - 0.1 ? 0.18 * Math.exp(-(t - tAerial + 0.1) * 1.5) * Math.sin((t - tAerial) * 12) : 0); PLG.rotation.set(wobA * 0.8 + 0.1 * dr, 0, wobA * 0.5); }
  }
  // ---- traffic
  JAM.forEach((j, i) => { const vis = !lake; j.car.visible = vis; if (!vis) return; let dz = 0; if (right && t > tOpen + j.d) { const u = t - tOpen - j.d; dz = -(0.9 * u * u * (u < 2.5 ? 1 : 0) + (u >= 2.5 ? 0.9 * 6.25 + 4.5 * (u - 2.5) : 0)); } j.car.position.set(j.x, 0, j.z + dz); j.car.rotation.y = 0; });
  BACK.forEach(o => { o.car.visible = !lake; o.car.position.set(o.x, 0, o.z); });
  OPP.forEach(o => { const vis = !lake && !(!right && t > tBut2 - 0.1 && t < S('wrong3').start); o.car.visible = vis; if (!vis) return; let zz = o.z0 + o.v * t; const zc = cam(t).p.z; zz = zc + wrap(zz - zc, 360) - 180; o.car.position.set(o.x, 0, zz); o.car.rotation.y = PI; });
  // ---- beacons
  const bOn = !lake; BEA.forEach((m, i) => { const on = bOn && Math.sin(t * 13 + i * PI) > 0; m.material.color.set(on ? '#ffb020' : '#7a4a10'); BEH[i].material.opacity = on ? 0.75 : 0; });
  BARL.forEach((m, i) => { const on = Math.sin(t * 9 + i * PI) > 0; m.material.color.set(on ? '#ffc020' : '#6a4a10'); });
  // ---- operator
  { const o = { pos: V3(0, 0.12, 0.3), yaw: PI, sit: 1, armL: [0.25, 1.1], armR: [0.25, 1.1 + 0.1 * Math.sin(t * 5)], mood: 'happy', nod: 0.05 };
    if (right && t > tLooks - 0.2 && t < tR5) { o.look = 0.9 * ramp(t, tLooks - 0.2, tLooks + 0.15); o.nod = 0.2 * ramp(t, tLooks - 0.2, tLooks + 0.15); o.mood = t > tOops - 0.25 && t < tR4 + 1.2 ? 'shock' : 'sorry'; if (t > tOops - 0.25 && t < tR4) { o.armL = [1.3, 0.3]; o.armR = [1.3, 0.3]; } }
    if (!right && t > tWob && t < tWhoosh + 1) { o.mood = 'shock'; o.armL = [2.5, 0.5]; o.armR = [2.5, 0.5]; o.look = 0.5 * Math.sin(t * 6); }
    pose(OP, o); OP.tick.visible = OP.tick2.visible = false; }
  OPH = OP.head.getWorldPosition(V3());
  // ---- lake: angler + net
  ANG.g.visible = lake; NETG.visible = POLE.visible = lake && t > tNets - 0.32; SIGN.visible = lake && t > tBiggest - 0.25;
  if (lake) { const C = netC(t); NETG.position.copy(C); NETG.rotation.set(0, 0, 0.15 * Math.sin(t * 1.5) * (t < tNets ? 1 : 0)); const hand = V3(PX - 4.0, 2.2, 3.0); const d = C.clone().sub(hand); POLE.position.copy(hand).addScaledVector(d, 0.5); POLE.scale.y = d.length() - 2.4; POLE.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize());
    const sit = t < tNets - 0.2 ? 1 : 1 - ramp(t, tNets - 0.2, tNets + 0.2); const cheer = ramp(t, tBiggest - 0.2, tBiggest + 0.2); pose(ANG, { pos: V3(PX - 4.0, 0.86 + 0.42 * sit * 0 + 0.0, 3.25), yaw: 2.4, sit: sit * 0.85, armL: [0.4 + 0.3 * (1 - cheer), 1.3 - 1.0 * cheer], armR: [0.4 + 2.2 * cheer, 1.3 - 0.6 * cheer + 0.2 * Math.sin(t * 9) * cheer], mood: t > tSplash - 0.1 && t < tNets + 0.1 ? 'shock' : 'happy', nod: -0.1, look: 0 }); ANG.tick.visible = ANG.tick2.visible = false;
    SIGN.scale.set(0.85, 0.85 * Math.max(0.01, back(clamp((t - tBiggest + 0.25) / 0.45))), 0.85); }
  // drips from the netted car
  DRIP.forEach((s, i) => { const on = lake && t > tNets + 0.4; s.visible = on; if (!on) return; const a = ((t * 1.3 + hash(i)) % 1); s.position.copy(hero.position).add(V3((hash(i + 3) - 0.5) * 3, -0.8 - a * 2.4, (hash(i + 7) - 0.5) * 3)); s.material.opacity = 0.9 * (1 - a); });
  BURSTS.update(right || t < tRew0 ? t : -9);
  // ---- camera + light
  const cc = cam(t);
  camera.fov = cc.fov * (right ? punch(t, tHonk, 0.04) * punch(t, tTwice, 0.04) * punch(t, tOops, 0.06) * punch(t, tPlop + 0.05, 0.08) * punch(t, tPassed + 0.1, 0.06) : punch(t, tClonk, 0.1) * punch(t, tPop, 0.08) * punch(t, tCatch + 0.05, 0.06) * punch(t, tSplash, 0.08)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tPlop + 0.05, 0.08, 0.4) : shakeAt(t, tClonk, 0.22, 0.5) + shakeAt(t, tPop, 0.12, 0.4) + shakeAt(t, tTips, 0.15, 0.6) + shakeAt(t, tSplash, 0.15, 0.5);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.1 * Math.sin(phs) + sk * Math.sin(t * 61), 0.06 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const opc = right && t > tOper - 0.14 && t < tR4; if (opc) setFocus(cc.p.distanceTo(OPH), 0.6); else setFocus(10, 0);
  screen = { op: project(OPH.clone().add(V3(0, 0.7, 0))), car: project(HW(0, 2.0, 0)), ang: project(ANG.head.getWorldPosition(V3()).add(V3(0, 0.8, 0))) };
}
// net centre: rest up behind the angler, swoop under the car, lift it up
function netC(t) { const rest = V3(PX - 5.5, 11, 4.0), under = V3(PX - 0.5, -1.2, 0.3), up = V3(PX - 1.0, 3.6, 0.6);
  if (t < tNets - 0.25) return rest.clone().add(V3(0, 0.1 * Math.sin(t * 2), 0)); if (t < tNets + 0.25) { const u = ease((t - tNets + 0.25) / 0.5); const p = rest.clone().lerp(under, u); p.y += 1.8 * Math.sin(PI * u); return p; } return under.clone().lerp(up, ease((t - tNets - 0.25) / 0.7)); }
// release point of the cast (pure function, computed once)
let REL0 = V3();
{ const tt = tRel - 1e-3; const bp = boomPose(tt, false); { const q = tiltAt(tt, false); TILT.rotation.set(q[0], 0, q[1], 'XYZ'); }; TILT.position.set(CX - 1.35, 0, CZ - 6.0); scene.updateMatrixWorld(true); const tip = BOOM.localToWorld(V3(0, -0.2, -bp.Lb)); const hk = tip.clone().add(V3(0, -6, 0)); const rot = new THREE.Euler(-HP, 0, 0.25 * Math.sin((tt - tWhoosh) * 7), 'XYZ'); const off = V3(0, 0.45, 2.25).applyEuler(rot); REL0 = hk.add(V3(0, -0.95, 0)).sub(off); console.warn('REL0', REL0.x.toFixed(1), REL0.y.toFixed(1), REL0.z.toFixed(1));
  const tc = tCatch; const bp2 = boomPose(tc, false); { const q = tiltAt(tc, false); TILT.rotation.set(q[0], 0, q[1], 'XYZ'); }; scene.updateMatrixWorld(true); const tip2 = BOOM.localToWorld(V3(0, -0.2, -bp2.Lb)); console.warn('tip at catch', tip2.x.toFixed(1), tip2.y.toFixed(1), tip2.z.toFixed(1), 'bumper', BUMP.x, BUMP.z.toFixed(1)); }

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
    P_('ROADWORKS', '#e65100', tRoad + 0.05, tWaits + 0.45, 56, iconWarn);
    P_('MOBILE CRANE: 40 TONNES', '#1565c0', tGiant, tThen - 0.06, 52);
    floatText('CLONK!', W / 2, 640, t, tClonk, tOnR + 0.25, 150, YEL, -0.07);
    P_('FOOT: ON YOUR ROOF', RED, tOnR + 0.05, tQ1, 56, iconWarn);
    floatText('VROOM!', W / 2 - 120, 640, t, tFloor, tPull + 0.3, 120, YEL, -0.06); floatText('SCREEECH!', W / 2 + 60, 760, t, tPull + 0.15, tPop, 100, '#ffffff', 0.05);
    floatText('POP!', W / 2, 640, t, tPop, tFree + 0.4, 150, YEL, 0.06);
    P_('CRANE: TIPPING', RED, tCraneW, tBoom - 0.05, 58, iconWarn);
    floatText('WHOOSH!', W / 2, 620, t, tWhoosh, tLake - 0.4, 130, YEL, -0.06);
    floatText('SPLASH!', W / 2, 640, t, tSplash, tAngler, 140, '#ffffff', 0.05);
    P_('BIGGEST CATCH: 1 CAR', RED, tBiggest - 0.05, tRew0, 54, iconX);
  }
  if (right && t < tOutro) {
    P_("DON'T MOVE", GREEN, tDont - 0.05, tForty - 0.06, 58, iconCheck); P_('ON YOUR ROOF: 40 TONNES', '#e65100', tForty, tHaz - 0.06, 52, iconWarn); P_('HAZARDS ON', GREEN, tHaz, tR3 - 0.02, 58, iconCheck);
    floatText('HONK!', W / 2 - 160, 640, t, tHonk, tOper - 0.2, 120, YEL, -0.08); floatText('HONK!', W / 2 + 160, 760, t, tTwice + 0.1, tOper - 0.2, 120, YEL, 0.08);
    bubble('OOPS!', screen.op, tOops - 0.05, tR4 - 0.02, 76);
    P_('FOOT: UP', GREEN, tUp - 0.05, tBut4 - 0.1, 58, iconCheck); P_('DENT: XXL', RED, tDent - 0.05, tR5 - 0.02, 60, iconWarn);
    P_('GIANT PLUNGER', '#1565c0', tWith, tPlop - 0.06, 58); floatText('PLOP!', W / 2, 620, t, tPlop, tPops + 0.3, 150, YEL, -0.06); P_('DENT: GONE', GREEN, tPops, tR6 - 0.02, 58, iconCheck);
    P_('ROAD: OPEN', GREEN, tRoad6 - 0.05, tAnd6 - 0.1, 58, iconCheck); P_('NEW AERIAL', GREEN, tPl6 + 0.2, tR7 - 0.03, 58, iconHeart);
  }
}
start(update, hud);
