// Episode Q126 (classic format, LOOK2): Christmas Eve, the market is packed, one free parking space on a round podium in the market square.
// You park - clink, a glass dome closes: it's a giant snow globe, and Santa is shaking it.
// wrong: floor it -> bonk, up the glass, round and round like a hamster, the ball pops off its base, Santa drops it -> rolls down the market street,
//        through the mulled-wine pyramid, boing off the inflatable snowman, onto the town Christmas tree: you're the new star.
// right: engine off, handbrake, hazards -> blink blink like fairy lights, Santa takes a closer look: oh, a little car! He puts you down gently,
//        the snow settles, the glass opens, ho ho ho, and a present on your roof: your very own little snow globe (with a tiny car inside).
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, plane, box, instanced,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid, renderer, smooth
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
renderer.localClippingEnabled = true;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2, TAU = 2 * PI;
// Frame: market square at the origin, the snow-globe podium (BASE) at the origin. The car arrives from +z and drives to -z.
// The market street runs from the square to -z (stalls at x = +-8.5), the town Christmas tree stands at z = -150. Giant Santa stands at z = +75 facing -z.

// ---------------- timing ----------------
const tMarket = WT('hook1', 'market'), tBut = WT('hook1', 'but'), tOne = WT('hook1', 'one');
const tPark = WT('hook2', 'park'), tThen = WT('hook2', 'then'), tClink = WT('hook2', 'clink'), tGlass = WT('hook2', 'glass'), tCloses = WT('hook2', 'closes'), tIts = WT('hook2', "it's"), tGiant = WT('hook2', 'giant'), tAndH = WT('hook2', 'and'), tSanta = WT('hook2', 'santa'), tShaking = WT('hook2', 'shaking'), tWhat = WT('hook2', 'what');
const tW1 = S('wrong1').start, tFloor = WT('wrong1', 'floor'), tGet = WT('wrong1', 'get');
const tUp = WT('wrong2', 'up'), tGlassW = WT('wrong2', 'glass'), tRound = WT('wrong2', 'round'), tHamster = WT('wrong2', 'hamster'), tOops = WT('wrong2', 'oops'), tSantaW = WT('wrong2', 'santa'), tDrops = WT('wrong2', 'drops');
const tDown = WT('wrong3', 'down'), tThrough = WT('wrong3', 'through'), tWine = WT('wrong3', 'wine'), tBoing = WT('wrong3', 'boing'), tOnto = WT('wrong3', 'onto'), tTree = WT('wrong3', 'tree'), tYoure = WT('wrong3', "you're"), tNewS = WT('wrong3', 'new'), tStar = WT('wrong3', 'star');
const tEngine = WT('right2', 'engine'), tHand = WT('right2', 'handbrake'), tHaz = WT('right2', 'hazards');
const tBlink1 = WT('right3', 'blink'), tBlink2 = WT('right3', 'blink', 1), tLike = WT('right3', 'like'), tSantaR = WT('right3', 'santa'), tCloser = WT('right3', 'closer');
const tOh = WT('right4', 'oh'), tPuts = WT('right4', 'puts'), tGently = WT('right4', 'gently');
const tSnow = WT('right5', 'snow'), tSettles = WT('right5', 'settles'), tOpens = WT('right5', 'opens'), tHo1 = WT('right5', 'ho'), tHo2 = WT('right5', 'ho', 1), tHo3 = WT('right5', 'ho', 2);
const tAnd6 = WT('right6', 'and'), tPresent = WT('right6', 'present'), tRoof = WT('right6', 'roof'), tVery = WT('right6', 'very'), tOwn = WT('right6', 'own');
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const R2 = S('right2').start - 0.12, R3 = S('right3').start - 0.12, R4 = S('right4').start - 0.12, R5 = S('right5').start - 0.12, R6 = S('right6').start - 0.12, R7 = S('right7').start - 0.2;
const isRight = t => t > tRew0 + 0.5;
console.warn('T', JSON.stringify({ tPark, tClink, tCloses, tSanta, tShaking, tFloor, tGet, tUp, tGlassW, tOops, tDrops, tDown, tWine, tBoing, tTree, tStar, tHand, tHaz, tBlink1, tCloser, tOh, tPuts, tGently, tSettles, tOpens, tHo1, tPresent, tOwn, TOTAL }));

// ---------------- monotone keys ----------------
function mono(keys) { const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (T[i + 1] - T[i]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (T[i + 1] < t) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m[i + 1]; }; }

// ---------------- constants ----------------
const BH = 1.4;            // podium (globe base) height = floor level in base frame
const RB = 5.8;            // podium radius
const RG = 7.0;            // glass ball radius
const CY = 5.9;            // ball centre height in base frame when seated (floor chord at -4.5)
const RC = 6.95;           // contact radius for the hamster car
const HOLD = V3(0, 50, 42); // base position when Santa holds it up
const SANZ = 75;           // Santa's position
const TREEZ = -150, TREETIP = 30.5;
const PYRZ = -60, SNOWZ = -95;
const BALL_TOP = V3(0, TREETIP + RG, TREEZ);

// ---------------- world ----------------
scene.background = new THREE.Color('#40619c');
scene.fog = new THREE.Fog(new THREE.Color('#5a75a8'), 150, 720);
sun.intensity = 1.5; hemi.intensity = 0.95; hemi.color.set('#aec4f0'); hemi.groundColor.set('#6a5a4c');
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p = scene, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
function rr2(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
// ground: snow everywhere, cobbles on the square, street and road
const snowT = canvasTex(512, 512, (g, w, h) => { const R = rng(3); g.fillStyle = '#e8eef8'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { const v = 215 + R() * 40; g.fillStyle = `rgba(${v - 12},${v - 4},${v + 6},0.5)`; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 9, 0, 7); g.fill(); } }, true);
snowT.repeat.set(60, 60);
{ const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), L('#c9d4e8', { map: snowT })); m.rotation.x = -HP; m.receiveShadow = true; scene.add(m); }
const cobT = canvasTex(512, 512, (g, w, h) => { const R = rng(8); g.fillStyle = '#d9dde4'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 16; r++) for (let c = 0; c < 16; c++) { const v = 95 + R() * 45; g.fillStyle = `rgb(${v + 6},${v + 2},${v - 4})`; rr2(g, c * 32 + (r % 2) * 16 + 2, r * 32 + 2, 28, 28, 8); g.fill(); }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(240,244,250,${0.25 + R() * 0.5})`; g.beginPath(); g.arc(R() * w, R() * h, 2 + R() * 7, 0, 7); g.fill(); } }, true);
function cobble(x0, x1, z0, z1, rep) { const t = cobT.clone(); t.needsUpdate = true; t.repeat.set((x1 - x0) / rep, (z1 - z0) / rep); const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), L('#ffffff', { map: t, ...ofs(2) })); m.rotation.x = -HP; m.position.set((x0 + x1) / 2, 0.02, (z0 + z1) / 2); m.receiveShadow = true; scene.add(m); return m; }
cobble(-24, 24, -24, 24, 6); cobble(-6.5, 6.5, -170, -24, 6); cobble(-4, 4, 24, 160, 6); cobble(-22, 22, -178, -124, 6);

// ---------------- the snow-globe podium (BASE) + glass ball (BALL) ----------------
const BASE = new THREE.Group(); scene.add(BASE);
const woodM = STD('#7a2f22', { roughness: 0.5 }), goldM = STD('#e3b54a', { metalness: 0.85, roughness: 0.3 });
ad(cyl(RB, BH - 0.2, 64), woodM, 0, (BH - 0.2) / 2, 0, BASE);
ad(cyl(RB + 0.12, 0.16, 64), goldM, 0, BH - 0.12, 0, BASE); ad(cyl(RB + 0.12, 0.14, 64), goldM, 0, 0.07, 0, BASE);
const floorT = canvasTex(1024, 1024, (g, w, h) => { const R = rng(11); g.fillStyle = '#f4f7fc'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { const v = 220 + R() * 35; g.fillStyle = `rgba(${v - 20},${v - 10},${v},0.45)`; g.beginPath(); g.arc(R() * w, R() * h, 3 + R() * 10, 0, 7); g.fill(); }
  g.strokeStyle = '#2f6fe0'; g.lineWidth = 16; const sx = w / 11.6; g.strokeRect(w / 2 - 1.5 * sx, h / 2 - 2.9 * sx, 3.0 * sx, 5.8 * sx);
  g.fillStyle = '#2f6fe0'; g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', w / 2, h / 2 + 4.1 * sx); });
const FLOOR = ad(new THREE.CircleGeometry(RB, 64), L('#ffffff', { map: floorT }), 0, BH - 0.03, 0, BASE, false); FLOOR.rotation.x = -HP; FLOOR.rotation.z = PI;
// plaque on the front (-z) and back
const plaqT = canvasTex(1024, 160, (g, w, h) => { g.fillStyle = '#e3b54a'; rr2(g, 0, 0, w, h, 30); g.fill(); g.fillStyle = '#5a1a12'; rr2(g, 10, 10, w - 20, h - 20, 22); g.fill(); g.fillStyle = '#ffd98a'; g.font = '900 92px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('MERRY CHRISTMAS', w / 2, h / 2 + 4, w - 70); });
{ const p = ad(new THREE.PlaneGeometry(5.2, 0.8), L('#ffffff', { map: plaqT }), 0, 0.68, -RB - 0.02, BASE, false); p.rotation.y = PI; }
// ramp (stays on the ground)
const RAMP0 = RB - 0.5, RAMP1 = RB + 5.2;
{ const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(RAMP1 - RAMP0, 0); sh.lineTo(0, BH); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: 3.4, bevelEnabled: false }); g.translate(0, 0, -1.7); g.rotateY(-HP);
  const m = ad(g, STD('#8a8f99', { roughness: 0.8 }), 0, 0, RAMP0, scene); m.receiveShadow = true;
  const s2 = new THREE.Mesh(new THREE.PlaneGeometry(3.2, Math.hypot(RAMP1 - RAMP0, BH)), L('#eef2f8', ofs(2))); s2.position.set(0, BH / 2 + 0.03, (RAMP0 + RAMP1) / 2); s2.rotation.x = -HP + Math.atan2(BH, RAMP1 - RAMP0); scene.add(s2); }
const yRamp = z => z <= RAMP0 ? BH : z >= RAMP1 ? 0 : BH * (RAMP1 - z) / (RAMP1 - RAMP0);
// parking sign beside the ramp (faces +z, the arriving car)
const signT = canvasTex(512, 640, (g, w, h) => { g.fillStyle = '#ffffff'; rr2(g, 0, 0, w, h, 40); g.fill(); g.fillStyle = '#1f5fd6'; rr2(g, 18, 18, w - 36, 420, 30); g.fill(); g.fillStyle = '#fff'; g.font = '900 360px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('P', w / 2, 240);
  g.fillStyle = '#16a34a'; rr2(g, 18, 460, w - 36, 160, 26); g.fill(); g.fillStyle = '#fff'; g.font = '900 96px Inter'; g.fillText('1 FREE', w / 2, 545, w - 70); });
const SIGN = new THREE.Group(); SIGN.position.set(3.6, 0, RAMP1 + 0.8); scene.add(SIGN);
ad(cyl(0.08, 3.2, 10), STD('#9aa2ac', { metalness: 0.6 }), 0, 1.6, 0, SIGN); ad(new THREE.PlaneGeometry(1.3, 1.62), new THREE.MeshLambertMaterial({ map: signT, emissive: '#ffffff', emissiveMap: signT, emissiveIntensity: 0.35 }), 0, 3.4, 0.06, SIGN, false);
// glass ball
const CLIP = new THREE.Plane(V3(0, 1, 0), 0); const NOCLIP = new THREE.Plane(V3(0, 1, 0), 1e5);
const glassMat = (planeRef) => { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, clipping: true, fog: false,
  uniforms: { uTint: { value: new THREE.Color('#cfe4ff') }, uGlow: { value: new THREE.Color(0, 0, 0) }, uA: { value: 1 } },
  vertexShader: `#include <common>
#include <clipping_planes_pars_vertex>
varying vec3 vN; varying vec3 vV;
void main(){ vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = -mvPosition.xyz; gl_Position = projectionMatrix * mvPosition;
#include <clipping_planes_vertex>
}`,
  fragmentShader: `#include <common>
#include <clipping_planes_pars_fragment>
uniform vec3 uTint; uniform vec3 uGlow; uniform float uA; varying vec3 vN; varying vec3 vV;
void main(){
#include <clipping_planes_fragment>
  vec3 n = normalize(vN); vec3 v = normalize(vV); float c = abs(dot(n, v)); float f = pow(1.0 - c, 2.6);
  vec3 r = reflect(-v, n * (gl_FrontFacing ? 1.0 : -1.0));
  float s1 = pow(max(dot(r, normalize(vec3(-0.5, 0.62, 0.6))), 0.0), 70.0); float s2 = pow(max(dot(r, normalize(vec3(0.55, 0.3, 0.78))), 0.0), 200.0);
  float a = (0.05 + 0.9 * f + 0.5 * pow(1.0 - c, 9.0) + 0.85 * s1 + 0.6 * s2) * uA;
  vec3 col = uTint * (0.55 + 0.6 * f) + vec3(1.0) * (s1 + s2) + uGlow * (0.3 + f);
  gl_FragColor = vec4(col, clamp(a, 0.0, 0.92));
}` }); m.clippingPlanes = [planeRef]; return m; };
const CLIPREF = CLIP.clone();
const BALL = new THREE.Group(); scene.add(BALL); const BROT = new THREE.Group(); BALL.add(BROT);
const GLASS = new THREE.Mesh(new THREE.SphereGeometry(RG, 64, 40), glassMat(CLIPREF)); GLASS.userData.noAO = true; GLASS.renderOrder = 5; BROT.add(GLASS);
// gold ring where the glass meets the base (hides the seam)
const SEAM = ad(new THREE.TorusGeometry(Math.sqrt(RG * RG - (CY - BH) ** 2) + 0.02, 0.1, 8, 96), goldM, 0, BH + 0.02, 0, BASE, false); SEAM.rotation.x = HP;
// snow inside the ball (ball-local), pure function of t
const dotT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const NSN = 900; const SNP = []; { const R = rng(21); while (SNP.length < NSN) { const x = (R() * 2 - 1) * 6.4, y = (R() * 2 - 1) * 6.4, z = (R() * 2 - 1) * 6.4; if (x * x + y * y + z * z > 6.3 * 6.3 || y < -4.35) continue; const r = Math.hypot(x, z), a = Math.atan2(z, x); SNP.push({ r, a, y, w: 0.6 + R() * 0.9, ph: R() * TAU, fr: Math.min(5.0, r * 0.95 + 0.2) }); } }
const snowGeo = new THREE.BufferGeometry(); snowGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NSN * 3), 3));
const SNOWM = new THREE.PointsMaterial({ map: dotT, size: 0.22, sizeAttenuation: true, transparent: true, depthWrite: false, color: '#ffffff' }); SNOWM.clippingPlanes = [CLIPREF];
const SNOW = new THREE.Points(snowGeo, SNOWM); SNOW.frustumCulled = false; BROT.add(SNOW);
function snowUpdate(t, susp, swirl) { const P = snowGeo.attributes.position.array;
  SNP.forEach((s, i) => { const a = s.a + swirl * s.w, yS = s.y + 0.55 * Math.sin(1.3 * t + s.ph) * susp; const fx = Math.cos(s.a) * s.fr, fz = Math.sin(s.a) * s.fr;
    const x = lerp(fx, Math.cos(a) * s.r, susp), z = lerp(fz, Math.sin(a) * s.r, susp), y = lerp(-4.42 + 0.06 * hash(i), yS, susp); P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; });
  snowGeo.attributes.position.needsUpdate = true; }
// warm glow light inside the globe (hazard "fairy lights")
const GLOWL = new THREE.PointLight('#ffa21a', 0, 16, 1.4); BALL.add(GLOWL); GLOWL.position.set(0, -2.5, 0);

// ---------------- market: stalls, houses, fairy lights ----------------
const BULBS = []; // [x,y,z] warm bulbs (instanced at the end)
const stallNames = ['GINGERBREAD', 'ROASTED NUTS', 'CREPES', 'TOYS', 'CANDLES', 'HOT CHOCOLATE', 'BRATWURST', 'BAUBLES', 'COOKIES', 'WOOLLY HATS', 'PRETZELS', 'STARS'];
const goodsCols = ['#c0392b', '#e67e22', '#f1c40f', '#27ae60', '#2980b9', '#8e44ad', '#ecf0f1'];
function stallTex(name, k) { return canvasTex(512, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf7a'); gr.addColorStop(1, '#c46a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const R = rng(k * 13 + 5); for (let s = 0; s < 3; s++) { g.fillStyle = '#6b3a1c'; g.fillRect(20, 80 + s * 85, w - 40, 10); for (let i = 0; i < 9; i++) { g.fillStyle = goodsCols[(R() * 7) | 0]; const x = 40 + i * 50 + R() * 10, y = 80 + s * 85; if (R() < 0.5) { g.beginPath(); g.arc(x, y - 18, 16, 0, 7); g.fill(); } else g.fillRect(x - 14, y - 40, 28, 40); } }
  g.fillStyle = '#5a2e14'; g.fillRect(0, h - 70, w, 70); g.fillStyle = '#7a4420'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 4, h - 66, 56, 62); }); }
function signTex(name) { return canvasTex(1024, 200, (g, w, h) => { g.fillStyle = '#2b5a3a'; rr2(g, 0, 0, w, h, 30); g.fill(); g.strokeStyle = '#e3b54a'; g.lineWidth = 10; rr2(g, 10, 10, w - 20, h - 20, 22); g.stroke(); g.fillStyle = '#fff6d8'; g.font = '900 120px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(name, w / 2, h / 2 + 6, w - 80); }); }
const woodHut = STD('#8a5a34', { roughness: 0.8 }), snowRoof = STD('#f2f5fb', { roughness: 0.9 }), roofRed = STD('#9b2a22', { roughness: 0.75 });
function prism(w, d, hh) { const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.35, 0); sh.lineTo(w / 2 + 0.35, 0); sh.lineTo(0, hh); sh.closePath(); const g = new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return g; }
function stall(x, z, face, k) { // face = +1 faces +x, -1 faces -x
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = face > 0 ? HP : -HP; scene.add(g); // local +z = front
  const sw = 4.6, sd = 2.8;
  ad(new THREE.BoxGeometry(sw, 2.7, sd), woodHut, 0, 1.35, 0, g);
  const ft = stallTex(stallNames[k % stallNames.length], k);
  ad(new THREE.PlaneGeometry(sw - 0.4, 1.9), new THREE.MeshLambertMaterial({ map: ft, emissive: '#ffffff', emissiveMap: ft, emissiveIntensity: 0.75 }), 0, 1.55, sd / 2 + 0.01, g, false);
  ad(new THREE.BoxGeometry(sw + 0.2, 0.15, 0.7), STD('#6b3a1c'), 0, 0.95, sd / 2 + 0.3, g, false);
  const rf = ad(prism(sw, sd + 1.2, 1.3), roofRed, 0, 2.7, 0.3, g); const rs = ad(prism(sw - 0.2, sd + 1.25, 1.22), snowRoof, 0, 2.78, 0.3, g, false); rs.scale.set(1, 1, 1);
  const sn = ad(new THREE.PlaneGeometry(sw - 0.3, 0.6), L('#ffffff', { map: signTex(stallNames[k % stallNames.length]) }), 0, 2.45, sd / 2 + 0.92, g, false);
  for (let i = 0; i <= 10; i++) { const u = i / 10; const p = V3(-sw / 2 - 0.3 + u * (sw + 0.6), 2.66 - 0.12 * Math.sin(PI * u), sd / 2 + 0.95); BULBS.push(g.localToWorld(p.clone())); }
  return g; }
scene.updateMatrixWorld(true);
for (let i = 0; i < 12; i++) { const z = -30 - i * 9.5; if (Math.abs(z - PYRZ) < 7 || Math.abs(z - SNOWZ) < 6) continue; stall(8.6, z, -1, i * 2); stall(-8.6, z - 3, 1, i * 2 + 1); }
// square stalls (left/right sides of the square)
stall(-17, -12, 1, 5); stall(-17, 12, 1, 7); stall(17, -12, -1, 6); stall(17, 12, -1, 8);
// houses (gabled, warm windows)
const houseCols = ['#d9a066', '#c9695a', '#e8d6b0', '#8fb0c9', '#d4b483', '#b5c99a', '#e0a89a'];
function winTex(k, lit) { return canvasTex(256, 256, (g, w, h) => { const R = rng(k * 7 + (lit ? 1 : 0)); g.fillStyle = lit ? '#000' : '#fff'; g.fillRect(0, 0, w, h);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const on = R() < 0.62; const x = 30 + c * 76, y = 26 + r * 74; if (lit) { g.fillStyle = on ? '#ffc76a' : '#000'; g.fillRect(x, y, 44, 48); } else { g.fillStyle = on ? '#ffd890' : '#2a3448'; g.fillRect(x, y, 44, 48); g.fillStyle = '#ffffff'; g.fillRect(x + 20, y, 4, 48); g.fillRect(x, y + 22, 44, 4); } }
  if (!lit) { g.fillStyle = '#5a3420'; g.fillRect(105, 214, 46, 42); } }); }
function house(x, z, ry, w, d, hgt, k) { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  const wt = winTex(k, false), lt = winTex(k, true);
  const mats = [STD(houseCols[k % 7], { roughness: 0.85 }), STD(houseCols[k % 7], { roughness: 0.85 }), STD(houseCols[k % 7]), STD(houseCols[k % 7]), new THREE.MeshStandardMaterial({ color: houseCols[k % 7], map: wt, emissive: '#ffffff', emissiveMap: lt, emissiveIntensity: 0.9, roughness: 0.85 }), STD(houseCols[k % 7], { roughness: 0.85 })];
  ad(new THREE.BoxGeometry(w, hgt, d), mats, 0, hgt / 2, 0, g);
  const r = ad(prism(d, w + 0.6, d * 0.55), STD('#eef2f8', { roughness: 0.9 }), 0, hgt, 0, g); r.rotation.y = HP; return g; }
{ let k = 0; for (const s of [-1, 1]) for (let z = -32; z > -150; z -= 10.5) house(s * 17.5, z, s > 0 ? -HP : HP, 9.6, 8, 10 + 5 * hash(k * 3 + 1), k++);
  for (const s of [-1, 1]) for (const z of [-17, -6, 5, 16]) house(s * 29, z, s > 0 ? -HP : HP, 10.4, 9, 11 + 5 * hash(k * 3 + 1), k++);
  for (let x = -46; x <= 46; x += 11) if (Math.abs(x) > 24) house(x, -186, 0, 10.6, 9, 12 + 5 * hash(k), k++);
  for (const s of [-1, 1]) for (const z of [-140, -160]) house(s * 30, z, s > 0 ? -HP : HP, 10, 9, 12 + 4 * hash(k), k++);
  for (let x = -60; x <= 60; x += 14) house(x, 150 + 6 * hash(k), PI, 12, 9, 12 + 5 * hash(k), k++); }
// fairy-light strings across the street + around the square
for (let z = -28; z > -140; z -= 12) { const y0 = 7.6; for (let i = 0; i <= 26; i++) { const u = i / 26; BULBS.push(V3(-13 + 26 * u, y0 - 1.6 * Math.sin(PI * u), z)); } }
for (let i = 0; i < 4; i++) { const a0 = i * HP; for (let j = 0; j <= 18; j++) { const u = j / 18; const a = a0 + u * HP; BULBS.push(V3(Math.cos(a) * 21, 6.5 - 1.4 * Math.sin(PI * u), Math.sin(a) * 21)); } }
// lamp posts on the square
for (const [x, z] of [[-20, -20], [20, -20], [-20, 20], [20, 20]]) { ad(cyl(0.12, 5.2, 10), STD('#2a2d33'), x, 2.6, z); ad(new THREE.SphereGeometry(0.42, 14, 10), new THREE.MeshBasicMaterial({ color: '#ffe2a0', toneMapped: false }), x, 5.4, z, scene, false); BULBS.push(V3(x, 5.4, z)); }
// warm point lights (few)
for (const [x, y, z, k] of [[0, 6, -45, 60], [0, 6, -80, 60], [0, 6, -115, 60], [-14, 6, 0, 50], [14, 6, 0, 50], [0, 9, -140, 90]]) { const l = new THREE.PointLight('#ffb35a', k, 40, 1.3); l.position.set(x, y, z); scene.add(l); }

// ---------------- mulled-wine pyramid (middle of the street) ----------------
const PYR = []; { const tex = stallTex('MULLED WINE', 99); const sgn = signTex('MULLED WINE');
  const tiers = [[4.2, 2.8, 0], [3.1, 2.0, 3.0], [2.1, 1.7, 5.2], [1.1, 1.6, 7.1]];
  tiers.forEach(([r, h, y], i) => { const g = new THREE.Group(); g.position.set(0, y, PYRZ); scene.add(g);
    ad(cyl(r, h, 8), i === 0 ? new THREE.MeshLambertMaterial({ color: '#ffffff', map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.6 }) : woodHut, 0, h / 2, 0, g);
    ad(cyl(r + 0.5, 0.25, 8), snowRoof, 0, h + 0.1, 0, g, false);
    if (i === 1) for (const s of [-1, 1]) { const m = ad(new THREE.PlaneGeometry(4.6, 0.9), L('#ffffff', { map: sgn }), 0, 1.0, s * (r + 0.55), g, false); if (s < 0) m.rotation.y = PI; }
    if (i === 3) { const st = ad(new THREE.OctahedronGeometry(0.9, 0), new THREE.MeshBasicMaterial({ color: '#ffe066', toneMapped: false }), 0, h + 1.0, 0, g, false); st.scale.set(1, 1.3, 0.4); }
    PYR.push({ g, r, y, d: V3((hash(i * 5) - 0.5) * 2, 1, (hash(i * 7) - 0.5)).normalize(), side: i % 2 ? 1 : -1 }); }); }
const MUGS = []; { const mugM = STD('#c0392b', { roughness: 0.5 }); for (let i = 0; i < 14; i++) { const m = ad(cyl(0.22, 0.4, 12), mugM, 0, -50, 0, scene, false); MUGS.push(m); } }

// ---------------- inflatable snowman ----------------
const SNM = new THREE.Group(); SNM.position.set(0, 0, SNOWZ); scene.add(SNM);
const SNB = new THREE.Group(); SNM.add(SNB);
{ const wM = STD('#fbfcff', { roughness: 0.35 }), bk = STD('#15151a', { roughness: 0.4 });
  ad(new THREE.SphereGeometry(3.3, 32, 20), wM, 0, 3.2, 0, SNB); ad(new THREE.SphereGeometry(2.4, 32, 20), wM, 0, 7.4, 0, SNB); ad(new THREE.SphereGeometry(1.8, 32, 20), wM, 0, 10.6, 0, SNB);
  for (const s of [-1, 1]) { ad(new THREE.SphereGeometry(0.26, 12, 10), bk, s * 0.6, 11.0, -1.6, SNB); }
  const nose = ad(new THREE.ConeGeometry(0.28, 1.4, 12), STD('#ff7a1a'), 0, 10.6, -2.3, SNB); nose.rotation.x = -HP;
  for (let i = 0; i < 5; i++) { const a = -0.6 + i * 0.3; ad(new THREE.SphereGeometry(0.14, 8, 6), bk, Math.sin(a) * 1.0, 10.0 - Math.cos(a) * 0.3 + 0.0 * i, -1.62 + Math.abs(a) * 0.3, SNB); }
  ad(cyl(1.25, 0.15, 24), bk, 0, 12.0, 0, SNB); ad(cyl(0.85, 1.6, 24), bk, 0, 12.8, 0, SNB); ad(cyl(0.87, 0.3, 24), STD('#c0392b'), 0, 12.25, 0, SNB);
  const sc = ad(new THREE.TorusGeometry(1.9, 0.38, 10, 32), STD('#c0392b'), 0, 9.1, 0, SNB); sc.rotation.x = HP;
  for (const y of [6.4, 7.4, 8.4]) ad(new THREE.SphereGeometry(0.2, 10, 8), bk, 0, y, -2.35 + Math.abs(y - 7.4) * 0.15, SNB); }

// ---------------- town Christmas tree ----------------
const TREE = new THREE.Group(); TREE.position.set(0, 0, TREEZ); scene.add(TREE);
const STAR = new THREE.Group(); scene.add(STAR);
{ const tg = STD('#1f5a34', { roughness: 0.85 }), ts = STD('#eaf0f8', { roughness: 0.9 });
  ad(cyl(0.9, 4, 12), STD('#5a3a22'), 0, 2, 0, TREE);
  const lv = [[9.5, 9, 2.5], [8.0, 8.5, 8.0], [6.4, 8, 13.2], [4.8, 7.5, 18], [3.2, 7, 22.5], [1.8, 5.4, 26.2]];
  lv.forEach(([r, h, y]) => { ad(new THREE.ConeGeometry(r, h, 18), tg, 0, y + h / 2, 0, TREE); const s = ad(new THREE.ConeGeometry(r * 0.55, h * 0.4, 18), ts, 0, y + h * 0.82, 0, TREE, false); });
  const R = rng(77); const bl = [], bb = [];
  for (let i = 0; i < 260; i++) { const y = 3 + R() * 26; const k = lv.find(l => y >= l[2] && y <= l[2] + l[1]) || lv[0]; const rr = k[0] * (1 - (y - k[2]) / k[1]) * 0.98; const a = R() * TAU; const p = [Math.cos(a) * rr, y, Math.sin(a) * rr]; (i % 3 ? bl : bb).push(p); }
  bl.forEach(p => BULBS.push(V3(p[0], p[1], p[2] + TREEZ)));
  const bm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 10, 8), STD('#ffffff', { metalness: 0.6, roughness: 0.25 }), bb.length);
  bb.forEach((p, i) => { bm.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p[0], p[1], p[2])); bm.setColorAt(i, new THREE.Color(['#d8282f', '#e3b54a', '#2f6fd8', '#d8282f'][i % 4])); }); TREE.add(bm);
  const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? 0.7 : 1.7; const x = Math.sin(a) * r, y = Math.cos(a) * r; i ? sh.lineTo(x, y) : sh.moveTo(x, y); }
  const sg = new THREE.ExtrudeGeometry(sh, { depth: 0.4, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1 }); sg.translate(0, 0, -0.2);
  ad(sg, new THREE.MeshStandardMaterial({ color: '#ffd84a', emissive: '#ffc020', emissiveIntensity: 0.9, metalness: 0.5, roughness: 0.3 }), 0, 0, 0, STAR, false); }
const bulbM = new THREE.MeshBasicMaterial({ color: '#ffd27a', toneMapped: false });
{ const list = BULBS.filter(Boolean); const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.16, 8, 6), bulbM, list.length); list.forEach((p, i) => { im.setMatrixAt(i, new THREE.Matrix4().makeTranslation(p.x, p.y, p.z)); im.setColorAt(i, new THREE.Color(['#ffd27a', '#ffe9b0', '#ffb84a', '#ff8a6a'][i % 4])); }); im.frustumCulled = false; im.userData.noAO = true; scene.add(im); }
// parked cars around the square (all full)
const PARKED = []; for (const [x, z, h, c] of [[-11.5, -15, 0, '#c9cfd6'], [-11.5, -8.5, 0, '#2f9e55'], [11.5, -15, 0, '#e8d44a'], [11.5, -8.5, 0, '#8a3fb8'], [-11.5, 9, PI, '#d8282f'], [11.5, 9, PI, '#3b4a5c'], [11.5, 15.5, PI, '#f0f0f0']]) {
  const c2 = makeCar(c); c2.position.set(x, 0, z); c2.rotation.y = h; const cap = ad(new THREE.BoxGeometry(1.5, 0.12, 1.9), STD('#f4f7fc', { roughness: 0.9 }), 0, 1.5, 0.2, c2, false); PARKED.push(c2); }
// falling snow over the whole set (pure function of t)
const NAS = 3200; const asGeo = new THREE.BufferGeometry(); asGeo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NAS * 3), 3));
const ASN = []; { const R = rng(55); for (let i = 0; i < NAS; i++) ASN.push([R() * 120 - 60, R() * 48, R() * 290 - 210, R() * TAU, 0.8 + R() * 0.6]); }
const ASM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uMap: { value: dotT }, uScale: { value: 1000 } },
  vertexShader: 'uniform float uScale; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float d = -mv.z; vA = smoothstep(4.0, 10.0, d) * (1.0 - smoothstep(160.0, 260.0, d)); gl_PointSize = 0.3 * uScale / max(d, 0.1); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'uniform sampler2D uMap; varying float vA; void main(){ vec4 c = texture2D(uMap, gl_PointCoord); gl_FragColor = vec4(vec3(1.0), c.a * vA * 0.85); }' });
const AS = new THREE.Points(asGeo, ASM); AS.frustumCulled = false; scene.add(AS);
function airSnow(t) { const P = asGeo.attributes.position.array; ASN.forEach((s, i) => { const y = ((s[1] - 1.1 * s[4] * t) % 48 + 48) % 48; P[i * 3] = s[0] + 0.8 * Math.sin(0.7 * t + s[3]); P[i * 3 + 1] = y; P[i * 3 + 2] = s[2] + 0.6 * Math.cos(0.5 * t + s[3]); }); asGeo.attributes.position.needsUpdate = true; }

// ---------------- giant Santa (SAN at z = SANZ, faces -z) ----------------
const SAN = new THREE.Group(); SAN.position.set(0, 0, SANZ); SAN.rotation.y = PI; scene.add(SAN); // local +z = his front = world -z
const TORSO = new THREE.Group(); SAN.add(TORSO);
const redM = STD('#c8102e', { roughness: 0.7 }), furM = STD('#fbfbf7', { roughness: 0.95 }), skinM = STD('#f6c7a4', { roughness: 0.6 }), blkM = STD('#17171b', { roughness: 0.5 });
{ const b = ad(new THREE.SphereGeometry(1, 40, 28), redM, 0, 30, -2, TORSO); b.scale.set(21, 27, 16);
  const f = ad(new THREE.SphereGeometry(1, 30, 20), furM, 0, 30, -2, TORSO); f.scale.set(3.4, 26.4, 16.5);
  const bt = ad(new THREE.SphereGeometry(1, 40, 10), blkM, 0, 22, -2, TORSO); bt.scale.set(21.3, 3.2, 16.4);
  ad(new THREE.BoxGeometry(7, 4.6, 1.2), goldM, 0, 22, 14.4, TORSO); ad(new THREE.BoxGeometry(4, 2.2, 1.4), blkM, 0, 22, 14.5, TORSO);
  for (const s of [-1, 1]) { const sh = ad(new THREE.SphereGeometry(7.5, 24, 16), redM, s * 17, 46, 0, TORSO); } }
const HEAD = new THREE.Group(); HEAD.position.set(0, 64, 4); TORSO.add(HEAD);
const EYES = [], BROWS = []; let MOUTH;
{ const hs = ad(new THREE.SphereGeometry(11, 40, 28), skinM, 0, 0, 0, HEAD);
  const beard = ad(new THREE.SphereGeometry(10, 32, 24), furM, 0, -6.8, 5.0, HEAD); beard.scale.set(1.08, 0.95, 0.78);
  for (let i = 0; i < 9; i++) { const a = -1.1 + i * 0.275; ad(new THREE.SphereGeometry(3.4, 16, 12), furM, Math.sin(a) * 9.2, -10.5 - Math.cos(a) * 4.5 + 2.5, 4.5 + Math.cos(a) * 3.2, HEAD); }
  for (const s of [-1, 1]) { const m = ad(new THREE.CapsuleGeometry(1.55, 4.0, 6, 14), furM, s * 2.9, -2.4, 10.4, HEAD); m.rotation.z = s * 1.2; m.rotation.y = -s * 0.25; }
  ad(new THREE.SphereGeometry(2.3, 20, 16), STD('#e8736a', { roughness: 0.45 }), 0, 0.2, 10.9, HEAD);
  for (const s of [-1, 1]) ad(new THREE.SphereGeometry(2.6, 16, 12), STD('#f3a08f', { roughness: 0.7 }), s * 6.1, -0.6, 8.4, HEAD);
  MOUTH = ad(new THREE.SphereGeometry(2.0, 20, 14), STD('#5a1414', { roughness: 0.6 }), 0, -5.0, 11.6, HEAD); MOUTH.scale.set(1.3, 0.35, 0.45);
  for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 4.2, 3.4, 9.2); HEAD.add(e);
    const w = ad(new THREE.SphereGeometry(2.6, 24, 16), STD('#ffffff', { roughness: 0.2 }), 0, 0, 0, e, false); w.scale.z = 0.62;
    const p = ad(new THREE.SphereGeometry(1.28, 16, 12), STD('#1a1410', { roughness: 0.2 }), 0, 0, 1.15, e, false); p.scale.z = 0.5;
    const hl = ad(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffffff' }), 0.45, 0.5, 1.85, e, false);
    EYES.push({ e, p, hl });
    const b = ad(new THREE.CapsuleGeometry(0.95, 3.0, 6, 12), furM, s * 4.4, 7.3, 9.4, HEAD); b.rotation.z = HP; BROWS.push(b); }
  // hat
  const HAT = new THREE.Group(); HAT.position.set(0, 7.6, -0.6); HAT.rotation.x = -0.28; HEAD.add(HAT);
  ad(new THREE.ConeGeometry(10.4, 13, 32), redM, 0, 6.5, 0, HAT); const br = ad(new THREE.TorusGeometry(10.4, 2.4, 14, 40), furM, 0, 0.2, 0, HAT); br.rotation.x = HP;
  ad(new THREE.SphereGeometry(2.9, 18, 14), furM, 0, 13.4, 0, HAT); }
const SHL = V3(-17, 46, 1), SHR = V3(17, 46, 1); // shoulders, SAN-local
function makeArm() { const g = new THREE.Group(); scene.add(g); const sl = new THREE.Group(); g.add(sl);
  const geo = cyl(3.3, 1, 18, 3.9); geo.translate(0, -0.5, 0); ad(geo, redM, 0, 0, 0, sl);
  const hand = new THREE.Group(); scene.add(hand); const mM = STD('#2f6b46', { roughness: 0.7 });
  const palm = ad(new THREE.SphereGeometry(1, 24, 16), mM, 0, -1.2, 0, hand); palm.scale.set(3.3, 4.2, 2.6);
  const th = ad(new THREE.CapsuleGeometry(1.1, 2.2, 6, 10), mM, 2.6, 0.2, 0.8, hand); th.rotation.z = -0.7; hand.userData.th = th;
  const cuff = ad(new THREE.TorusGeometry(3.2, 1.3, 10, 24), furM, 0, 2.4, 0, hand); cuff.rotation.x = HP;
  return { g, sl, hand }; }
const ARML = makeArm(), ARMR = makeArm(); ARMR.hand.userData.th.position.x = -2.6; ARMR.hand.userData.th.rotation.z = 0.7;
const _dn = V3(0, -1, 0);
function setArm(A, shWorld, target) { const d = target.clone().sub(shWorld); const len = d.length(); d.normalize();
  A.g.position.copy(shWorld); A.sl.quaternion.setFromUnitVectors(_dn, d); A.sl.scale.set(1, Math.max(0.1, len - 2.6), 1);
  A.hand.position.copy(target); A.hand.quaternion.setFromUnitVectors(_dn, d); }
const FILL = new THREE.PointLight('#fff0dc', 0, 70, 1.0); scene.add(FILL);

// ---------------- people ----------------
const SKIN = ['#f1c7a0', '#f3d0b0', '#e6b088', '#8a5638', '#f0c49c', '#c58a5e'];
const whiteM = STD('#ffffff', { roughness: 0.25 }), blackM = STD('#15151a', { roughness: 0.3 }), mouthM = L('#7a2b22');
function makePerson(o) {
  const g = new THREE.Group(); scene.add(g); const body = new THREE.Group(); g.add(body); const sk = STD(o.skin, { roughness: 0.6 }), sh = STD(o.shirt, { roughness: 0.75 }), tr = STD(o.pants, { roughness: 0.8 });
  const add = (geo, m, x, y, z, p) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = true; q.receiveShadow = true; p.add(q); return q; };
  const torsoG = new THREE.Group(); body.add(torsoG); const tor = add(new THREE.CapsuleGeometry(0.29, 0.4, 8, 20), sh, 0, 0.83, 0, torsoG); tor.scale.set(1.05 * (o.fat || 1), 1, 0.85 * (o.fat || 1));
  if (o.vest) { const v = add(new THREE.CapsuleGeometry(0.3, 0.3, 6, 16), STD(o.vest, { roughness: 0.7 }), 0, 0.86, 0, torsoG); v.scale.set(1.08 * (o.fat || 1), 0.95, 0.9 * (o.fat || 1)); for (const y of [0.74, 0.9, 1.04]) add(new THREE.SphereGeometry(0.03, 8, 6), STD('#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, y, 0.27 * (o.fat || 1), torsoG); }
  const legs = [], arms = [];
  for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(s * 0.14, 0.5, 0); body.add(l); add(new THREE.CapsuleGeometry(0.1, 0.28, 4, 10), tr, 0, -0.22, 0, l); const sho = add(new THREE.SphereGeometry(0.13, 12, 8), STD(o.shoes || '#2a2a30'), 0, -0.43, 0.05, l); sho.scale.set(0.85, 0.55, 1.4); legs.push(l);
    const a = new THREE.Group(); a.position.set(s * 0.32 * (o.fat || 1), 1.08, 0); a.rotation.order = 'ZXY'; body.add(a); add(new THREE.CapsuleGeometry(0.075, 0.34, 4, 10), sh, 0, -0.2, 0, a); const hd = add(new THREE.SphereGeometry(0.095, 12, 10), o.gloves ? STD(o.gloves) : sk, 0, -0.45, 0, a); arms.push(a); a.userData.hand = hd; }
  const head = new THREE.Group(); head.position.y = 1.5; body.add(head); const hs = add(new THREE.SphereGeometry(0.33, 28, 20), sk, 0, 0, 0, head); hs.scale.set(1, 1.05, 0.95);
  for (const s of [-1, 1]) add(new THREE.SphereGeometry(0.07, 10, 8), sk, s * 0.33, -0.02, 0, head); add(new THREE.SphereGeometry(o.bignose ? 0.075 : 0.055, 10, 8), o.rednose ? STD('#e98f86') : sk, 0, -0.05, 0.33, head);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = new THREE.Group(); e.position.set(s * 0.125, 0.06, 0.265); head.add(e); const w = add(new THREE.SphereGeometry(0.088, 16, 12), whiteM, 0, 0, 0, e); w.scale.z = 0.6; const p = add(new THREE.SphereGeometry(0.044, 12, 10), blackM, 0, 0, 0.045, e); p.scale.z = 0.5; eyes.push(e);
    const b = add(new THREE.BoxGeometry(0.14, 0.03, 0.03), STD(o.brow || o.hair || '#3a2a1c'), s * 0.125, 0.2, 0.28, head); brows.push(b); }
  const smile = add(new THREE.TorusGeometry(0.09, 0.02, 6, 16, PI), mouthM, 0, -0.12, 0.29, head); smile.rotation.z = PI; const oh = add(new THREE.SphereGeometry(0.06, 12, 10), mouthM, 0, -0.17, 0.275, head); oh.scale.set(0.8, 1.1, 0.4);
  const hairM = STD(o.hair || '#3a2a1c', { roughness: 0.85 }); if (o.hairStyle !== 'bald') { const hh = add(new THREE.SphereGeometry(0.355, 24, 14, 0, PI * 2, 0, PI * 0.5), hairM, 0, 0.03, -0.035, head); hh.rotation.x = -0.35; }
  if (o.tache) { const q = add(new THREE.CapsuleGeometry(0.055, 0.22, 4, 8), STD(o.brow || '#5a4030'), 0, -0.1, 0.33, head); q.rotation.z = PI / 2; }
  if (o.cap) { const c = STD(o.cap, { roughness: 0.6 }); add(new THREE.CylinderGeometry(0.34, 0.36, 0.2, 24), c, 0, 0.26, -0.02, head); const pk = add(new THREE.CylinderGeometry(0.2, 0.2, 0.03, 20, 1, false, 0, PI), STD('#111'), 0, 0.17, 0.22, head); pk.rotation.y = -HP; pk.scale.set(1.3, 1, 1.2); add(new THREE.BoxGeometry(0.16, 0.06, 0.02), STD(o.badge || '#ffcf3a', { metalness: 0.8, roughness: 0.3 }), 0, 0.28, 0.35, head); if (o.band) add(new THREE.CylinderGeometry(0.352, 0.362, 0.06, 24), STD(o.band), 0, 0.2, -0.02, head); }
  let whistle = null; if (o.whistle) { whistle = new THREE.Group(); whistle.position.set(0, -0.14, 0.33); head.add(whistle); add(cyl(0.035, 0.16, 10), STD('#d9dde3', { metalness: 0.9, roughness: 0.2 }), 0, 0, 0.06, whistle).rotation.x = HP; add(new THREE.SphereGeometry(0.06, 12, 10), STD('#d9dde3', { metalness: 0.9, roughness: 0.2 }), 0, -0.02, 0.15, whistle); }
  g.scale.setScalar(o.s || 1); return Object.assign(g.userData, { g, body, torsoG, legs, arms, head, eyes, brows, smile, oh, whistle, s: o.s || 1, seed: o.seed || 0 });
}
let gt = 0;
function pose(u, o) {
  u.g.visible = o.vis !== false; if (!u.g.visible) return; const s = u.s;
  u.g.position.copy(o.pos); u.g.rotation.set(o.tilt || 0, o.yaw, o.roll || 0, 'YXZ'); const sit = o.sit || 0; u.body.position.y = -0.42 * sit; const sq = o.squash || 1; u.g.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq));
  const wk = o.walk == null ? 0 : Math.sin(o.walk); u.legs[0].rotation.x = -1.45 * sit - 0.75 * wk; u.legs[1].rotation.x = -1.45 * sit + 0.75 * wk;
  u.body.rotation.x = o.lean || 0;
  const aL = o.armL || [0.18, 0], aR = o.armR || [0.18, 0]; u.arms[0].rotation.set(-aL[1], 0, -aL[0]); u.arms[1].rotation.set(-aR[1], 0, aR[0]); u.arms[0].scale.y = o.stretchL || 1; u.arms[1].scale.y = o.stretchR || 1;
  const bl = blinkLid(gt, u.seed, 2.6); const sh = o.mood === 'shock' ? 1 : 0, es = 1 + 0.5 * sh; u.eyes.forEach(e => { e.scale.set(es, es * (1 - 0.92 * bl * (1 - sh)), 1 + 0.5 * sh); e.position.z = 0.265 + 0.03 * sh; }); u.brows.forEach((b, i) => { b.position.y = 0.2 + 0.08 * sh; b.rotation.z = (i ? -1 : 1) * (o.mood === 'stern' ? -0.3 : 0.05); });
  u.smile.visible = !sh && o.mood !== 'stern' && !o.blow; u.oh.visible = !u.smile.visible; u.oh.scale.set(o.blow ? 0.5 : 0.8 + 0.5 * sh, o.blow ? 0.5 : (sh ? 1.5 : 0.5), 0.4);
  u.head.rotation.set(o.nod || 0, o.look || 0, o.headRoll || 0); if (u.whistle) u.whistle.visible = !!o.blow;
}

const PEOPLE = [
  { o: { skin: SKIN[0], shirt: '#2f6fd8', pants: '#26303f', hair: '#3a2a1c', cap: '#c0392b', seed: 1 }, p: V3(-4.2, 0, -36), yaw: 0.4, dodge: -1, tp: 0 },
  { o: { skin: SKIN[3], shirt: '#e67e22', pants: '#3a3a40', hair: '#111', seed: 2 }, p: V3(3.8, 0, -43), yaw: -0.5, dodge: 1, tp: 0 },
  { o: { skin: SKIN[2], shirt: '#8e44ad', pants: '#26303f', hair: '#b5512a', seed: 3, fat: 1.2 }, p: V3(4.6, 0, -53), yaw: -0.8, dodge: 1, tp: 0 },
  { o: { skin: SKIN[1], shirt: '#27ae60', pants: '#26303f', hair: '#e0b040', cap: '#2f6fd8', seed: 4 }, p: V3(-4.8, 0, -68), yaw: 0.6, dodge: -1, tp: 0 },
  { o: { skin: SKIN[4], shirt: '#c0392b', pants: '#3a3a40', hair: '#6a3a1c', seed: 5 }, p: V3(-5.5, 0, -138), yaw: 0.2, cheer: true },
  { o: { skin: SKIN[5], shirt: '#2980b9', pants: '#26303f', hair: '#111', cap: '#ffffff', seed: 6 }, p: V3(5.2, 0, -137), yaw: -0.3, cheer: true },
  { o: { skin: SKIN[0], shirt: '#f1c40f', pants: '#26303f', hair: '#9a9a9a', seed: 7, fat: 1.25 }, p: V3(-1.5, 0, -134), yaw: 0, cheer: true },
  { o: { skin: SKIN[2], shirt: '#d35400', pants: '#3a3a40', hair: '#3a2a1c', cap: '#27ae60', seed: 8 }, p: V3(2.0, 0, -132.5), yaw: 0.1, cheer: true },
  { o: { skin: SKIN[1], shirt: '#16a085', pants: '#26303f', hair: '#e0b040', seed: 9 }, p: V3(-8, 0, 8), yaw: 1.2, sq: true },
  { o: { skin: SKIN[3], shirt: '#c0392b', pants: '#26303f', hair: '#111', cap: '#ffffff', seed: 10 }, p: V3(7.8, 0, -4), yaw: -1.3, sq: true },
  { o: { skin: SKIN[4], shirt: '#34495e', pants: '#3a3a40', hair: '#6a3a1c', seed: 11, fat: 1.15 }, p: V3(-9, 0, 3), yaw: -0.4, sq: true },
];
PEOPLE.forEach(P => { P.u = makePerson(Object.assign({ s: 1.05 }, P.o)); });

// ---------------- hero + present ----------------
const hero = makeCar('#2a7bff'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.55, metalness: 0.12, roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const puffT = dotT;
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const HZS = [[-0.82, 0.78, -2.5], [0.82, 0.78, -2.5], [-0.82, 0.86, 2.45], [0.82, 0.86, 2.45], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.95, HB, 0.8, true); s.position.set(...p); return s; });
const HLH = [-0.6, 0.6].map(x => { const s = spr('#fff4d0', 0.7, HB, 0.0, true); s.position.set(x, 0.76, -2.4); return s; });
// mini snow globe (present) with a tiny car inside
const MINI = new THREE.Group(); scene.add(MINI);
const MCLIP = new THREE.Plane(V3(0, 1, 0), 0);
{ ad(cyl(0.44, 0.2, 32), woodM, 0, 0.1, 0, MINI); ad(cyl(0.455, 0.04, 32), goldM, 0, 0.2, 0, MINI, false);
  const mf = ad(new THREE.CircleGeometry(0.44, 32), L('#f4f7fc'), 0, 0.205, 0, MINI, false); mf.rotation.x = -HP;
  const mg = new THREE.Mesh(new THREE.SphereGeometry(0.52, 40, 28), glassMat(MCLIP)); mg.position.y = 0.205 + 0.32; mg.userData.noAO = true; mg.renderOrder = 6; MINI.add(mg);
  const tc = makeCar('#2a7bff'); scene.remove(tc); tc.scale.setScalar(0.11); tc.position.set(0, 0.21, 0); tc.rotation.y = 0.5; MINI.add(tc);
  const tg = ad(new THREE.SphereGeometry(0.035, 12, 10), new THREE.MeshStandardMaterial({ color: '#dcecff', transparent: true, opacity: 0.6 }), 0, 0.21 + 1.47 * 0.11 + 0.03, 0, MINI, false); tg.position.applyAxisAngle(V3(0, 1, 0), 0);
  const bow = new THREE.Group(); bow.position.set(0, 0.1, 0.45); MINI.add(bow); for (const s of [-1, 1]) { const l = ad(new THREE.TorusGeometry(0.09, 0.035, 6, 14), STD('#e11d2e'), s * 0.09, 0, 0, bow); l.scale.set(1.2, 0.8, 0.6); }
  ad(new THREE.BoxGeometry(0.9, 0.05, 0.02), STD('#e11d2e'), 0, 0.1, 0.445, MINI, false);
  const R = rng(9); const mp = []; for (let i = 0; i < 70; i++) { const a = R() * TAU, r = Math.sqrt(R()) * 0.4, y = 0.23 + R() * 0.55; if (Math.hypot(r, y - 0.527) > 0.48) continue; mp.push(Math.cos(a) * r, y, Math.sin(a) * r); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(mp, 3)); const pm = new THREE.PointsMaterial({ map: dotT, size: 0.03, transparent: true, depthWrite: false }); pm.clippingPlanes = [MCLIP]; const pts = new THREE.Points(g, pm); MINI.add(pts); MINI.userData.pts = pts; }
const MINIGL = spr('#fff2c0', 1.6, MINI, 0, true); MINIGL.position.y = 0.55;
// star glow (wrong ending) + bursts
const raysT = canvasTex(512, 512, (g, w, h) => { g.translate(256, 256); for (let i = 0; i < 16; i++) { g.rotate(TAU / 16); const gr = g.createLinearGradient(0, 0, 0, -250); gr.addColorStop(0, 'rgba(255,230,140,0.9)'); gr.addColorStop(1, 'rgba(255,230,140,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-(i % 2 ? 10 : 22), 0); g.lineTo(0, -250); g.lineTo(i % 2 ? 10 : 22, 0); g.fill(); } });
const RAYS = new THREE.Sprite(new THREE.SpriteMaterial({ map: raysT, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false })); RAYS.userData.noAO = true; scene.add(RAYS);
const SGLOW = spr('#ffcf5a', 30, scene, 0, true); SGLOW.material.fog = false;
const BLIST = [
  { p: [0, 1.4, -4.5], t0: tGet, n: 10, col: '#ffffff', size: 0.6, spread: 1.6, up: 1.0, life: 0.7, op: 0.8 },
  { p: [0, 2, 24], t0: tDown - 0.08, n: 26, col: '#ffffff', size: 2.2, spread: 6, up: 3.0, life: 1.1, op: 0.85 },
  { p: [0, 3, PYRZ], t0: tWine - 0.2, n: 26, col: '#a0182a', size: 1.0, spread: 5, up: 4, life: 1.1, op: 0.9, grav: 3 },
  { p: [0, 3, PYRZ], t0: tWine - 0.2, n: 16, col: '#ffffff', size: 1.8, spread: 5, up: 2.5, life: 1.0, op: 0.7 },
  { p: [0, 6, SNOWZ + 3], t0: tBoing - 0.02, n: 18, col: '#ffffff', size: 1.6, spread: 4, up: 2, life: 0.9, op: 0.8 },
  { p: [0, TREETIP, TREEZ], t0: tTree - 0.05, n: 22, col: '#ffe27a', size: 1.0, spread: 5, up: 3, life: 1.2, op: 1 },
  { p: [0, 3, 0], t0: tPresent + 0.2, n: 18, col: '#ffe27a', size: 0.3, spread: 1.4, up: 1.4, life: 0.9, op: 1 },
  { p: [0, 2, 0], t0: tGently + 0.1, n: 22, col: '#ffffff', size: 1.4, spread: 6, up: 1.0, life: 1.0, op: 0.7 },
]; const BURSTS = makeBursts(BLIST);

// ---------------- motion plan ----------------
const SHF = 2.4;
function shakeA(t) { if (!isRight(t)) return ramp(t, tShaking - 0.1, tShaking + 0.2) * (1 - 0.7 * ramp(t, tW1 - 0.3, tW1 + 0.2)) * (1 - ramp(t, tUp - 0.3, tUp)); return 1 - ramp(t, tBlink1 - 0.1, tBlink2 + 0.35); }
const LIFT0 = tAndH - 0.05, LIFT1 = tShaking;
const DOWN0 = tPuts - 0.2, DOWN1 = tGently + 0.2;
function baseState(t) { const r = isRight(t); const p = V3(); let rz = 0, rx = 0;
  if (!r) { if (t > LIFT0) { const u = ease((t - LIFT0) / (LIFT1 - LIFT0)); p.lerpVectors(V3(0, 0, 0), HOLD, u); }
    if (t > tGlassW) { const k = ramp(t, tGlassW, tGlassW + 0.3); rz = 0.07 * Math.sin(t * 4.1) * k; rx = 0.05 * Math.sin(t * 3.3 + 1) * k; } }
  else { const u = ease((t - DOWN0) / (DOWN1 - DOWN0)); p.lerpVectors(HOLD, V3(0, 0, 0), u); p.y += 3 * Math.sin(PI * u) * 0; }
  const A = shakeA(t), ph = TAU * SHF * t; p.x += 2.6 * A * Math.sin(ph); p.y += 0.9 * A * Math.sin(2 * ph); rz += 0.2 * A * Math.sin(ph + 0.6);
  return { p, rz, rx, A }; }
function ballLocalY(t) { const r = isRight(t); let y = CY;
  if (t < tThen - 0.05) y = CY - 14; else if (t < tClink + 0.08) y = CY - 14 * (1 - easeOut((t - (tThen - 0.05)) / (tClink + 0.08 - (tThen - 0.05))));
  if (!r && t > tGlassW - 0.12) y = CY + (BH + RG - CY) * back(clamp((t - (tGlassW - 0.12)) / 0.3));
  if (r && t > tOpens - 0.35) y = CY - 14 * easeIn(clamp((t - (tOpens - 0.35)) / 0.8));
  return y; }
// hero in the hook: drive in, up the ramp, park
const ZH = mono([[0, 44], [tMarket, 30], [tBut, 18], [tPark - 0.6, 6.5], [tPark + 0.15, 0], [tPark + 1, 0]]);
const ZW = mono([[tFloor - 0.05, 0], [tGet - 0.03, -2.85], [tGet + 0.22, -2.3], [tUp - 0.1, -2.4]]);
const PHI = mono([[tUp + 0.15, 0.9], [tRound - 0.1, 1.8], [tHamster + 0.5, 1.8 + 4 * PI], [tOops, 2.1 + 4 * PI]]);
// ball after it leaves the base (wrong)
const TLAND = tDown - 0.06, TL2 = tTree;
const _bm = new THREE.Object3D();
function baseMatrix(t) { const b = baseState(t); _bm.position.copy(b.p); _bm.rotation.set(b.rx, 0, b.rz); _bm.updateMatrix(); return _bm.matrix.clone(); }
const PA = V3(0, BH + RG, 0).applyMatrix4(baseMatrix(tOops)), PB = V3(0, 5.2, -8.6).applyMatrix4(baseMatrix(tOops + 0.55));
const ZL = 24;
const ZR = mono([[TLAND, ZL], [tWine - 0.15, PYRZ], [tBoing, SNOWZ + 9.5]]);
const PBOING = V3(0, RG, SNOWZ + 9.5);
function ballFree(t) { // world centre of the ball after it left Santa (wrong)
  if (t < tOops + 0.55) { const u = ease((t - tOops) / 0.55); const p = PA.clone().lerp(PB, u); p.y += 2.0 * Math.sin(PI * u); return p; }
  if (t < TLAND) { const u = (t - (tOops + 0.55)) / (TLAND - (tOops + 0.55)); return V3(0, lerp(PB.y, RG, u * u), lerp(PB.z, ZL, u)); }
  if (t < tBoing) { const hop = t < TLAND + 0.5 ? 2.6 * Math.sin(PI * (t - TLAND) / 0.5) : 0; return V3(0, RG + hop, ZR(t)); }
  if (t < TL2) { const u = (t - tBoing) / (TL2 - tBoing); const p = PBOING.clone().lerp(BALL_TOP, u); p.y += 17 * 4 * u * (1 - u); return p; }
  const k = shakeAt(t, TL2, 1, 0.5); return BALL_TOP.clone().add(V3(0, -0.4 * k, 0)); }
// pure-function tables: ball spin (wrong), snow swirl (both branches)
const DT = 1 / 240, NT = Math.ceil((TOTAL + 1) / DT) + 2;
function suspA(t) { return isRight(t) ? 1 - ramp(t, tSnow, tSettles + 0.4) : ramp(t, tShaking - 0.1, tShaking + 0.3); }
const SPIN = new Float32Array(NT), SWW = new Float32Array(NT), SWR = new Float32Array(NT);
{ let a = 0, sw = 0, sr = 0; for (let i = 1; i < NT; i++) { const t = i * DT; let rate = 0;
    if (t > tGlassW && t < tOops) rate = -0.35 * (PHI(t + DT) - PHI(t)) / DT; else if (t >= tOops && t < TLAND) rate = -1.6; else if (t >= TLAND && t < tBoing) rate = (ZR(t + DT) - ZR(t)) / DT / RG; else if (t >= tBoing && t < TL2) rate = -3.2;
    a += rate * DT; SPIN[i] = a; const s = t < tRew0 ? suspA(t) : 1; sw += (0.9 * s + 0.4 * Math.abs(rate)) * DT; SWW[i] = sw; sr += 0.9 * (t > tRew1 ? suspA(t) : s) * DT; SWR[i] = sr; } }
const tab = (A, t) => { const f = clamp(t / DT, 0, NT - 2), i = Math.floor(f); return lerp(A[i], A[i + 1], f - i); };
// times when the rolling ball reaches z (people dodge, pyramid crash)
function tAtZ(z) { for (let t = TLAND; t < tBoing; t += 0.005) if (ZR(t) <= z) return t; return tBoing; }
const tCrash = tAtZ(PYRZ + 4.2 + 6.2);
PEOPLE.forEach(P => { if (P.dodge) P.tp = tAtZ(P.p.z + 6); });
console.warn('tCrash', tCrash.toFixed(2), 'PB', PB.toArray().map(v => v.toFixed(1)).join(','), 'PA', PA.toArray().map(v => v.toFixed(1)).join(','));

// ---------------- camera ----------------
const HOLDC = HOLD.clone().add(V3(0, CY, 0));
let HPOS = V3(), BP = V3(), MINIP = V3();
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const CH = (p, l, fov = 44) => () => [HPOS.clone().add(V3(...p)), HPOS.clone().add(V3(...l)), fov];
const HC = (p, l, fov = 44) => () => [HOLDC.clone().add(V3(...p)), HOLDC.clone().add(V3(...l)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  [0.0, A([0.9, 4.5, 56], [0, 2, -40], 42)], [tMarket - 0.12, A([0.8, 4.8, 48], [0, 2, -40], 42)],
  ...cut(tMarket - 0.08, CH([2.4, 3.0, 10.5], [0, 1.6, -10], 44)), [tBut - 0.12, CH([2.2, 2.9, 10.0], [0, 1.6, -10], 44)],
  ...cut(tBut - 0.08, A([-13, 6, -15], [0, 1.5, 6], 40)), [tThen - 0.14, A([-12.5, 5.8, -14], [0, 1.8, 3], 40)],
  ...cut(tThen - 0.1, A([1.5, 2.6, -13.5], [0, 4.4, 0], 46)), [tIts - 0.12, A([1.3, 2.7, -12.8], [0, 4.6, 0], 46)],
  ...cut(tIts - 0.08, A([12, 9, -38], [0, 6, 0], 40)), [tAndH - 0.12, A([11, 8.5, -35], [0, 6, 0], 40)],
  ...cut(tAndH - 0.08, A([4.5, 56, 10], [0, 58, 52], 40)), [tW1 - 0.12, A([4, 56.5, 16], [0, 58, 52], 40)],
  ...cut(tW1 - 0.08, HC([-5.5, -0.4, -13], [0, -3.4, -1], 40)), [tUp - 0.12, HC([-5, -0.4, -12], [0, -3.2, -1], 40)],
  ...cut(tUp - 0.08, HC([-30, 5, -40], [0, 1, 2], 30)), [tOops - 0.14, HC([-29, 5, -38], [0, 1, 2], 30)],
  ...cut(tOops - 0.1, A([12, 38, -42], [0, 52, 34], 44)), [tDrops - 0.22, A([12, 38, -41], [0, 52, 34], 44)],
  ...cut(tDrops - 0.18, A([4, 3, -22], [0, 28, 24], 50)), [tDown - 0.12, A([4, 3, -21], [0, 12, 22], 48)],
  ...cut(tDown - 0.08, () => [V3(5.5, 3.2, -46), BP.clone().add(V3(0, 0.5, 0)), 44]), [tThrough - 0.12, () => [V3(5.5, 3.2, -46), BP.clone().add(V3(0, 0.5, 0)), 44]],
  ...cut(tThrough - 0.08, A([3, 17, -38], [0, 3, PYRZ - 2], 44)), [tBoing - 0.16, A([3, 17, -40], [0, 3, PYRZ - 4], 44)],
  ...cut(tBoing - 0.12, A([-4, 16, -72], [0, 7, -95], 44)), [tOnto - 0.12, A([-4, 16, -72], [0, 9, -95], 44)],
  ...cut(tOnto - 0.08, A([-6, 18, -212], [0, 26, -148], 40)), [tYoure - 0.12, A([-6, 18.5, -210], [0, 27, -148], 40)],
  ...cut(tYoure - 0.08, A([12, 30, -192], [0, 35, -150], 40)), [tRew0, A([11, 30, -190], [0, 35.5, -150], 40)],
  ...cut(tRew1, A([4.5, 56, 10], [0, 58, 52], 40)), [R2 - 0.04, A([4, 56.5, 15], [0, 58, 52], 40)],
  ...cut(R2, HC([-6.5, -0.8, -15.5], [0, -3.4, 0], 36)), [R3 - 0.04, HC([-6.2, -0.8, -15], [0, -3.4, 0], 36)],
  ...cut(R3, HC([-4.6, -1.6, -13], [0, -3.3, 0.5], 38)), [tSantaR - 0.12, HC([-4.4, -1.6, -12.5], [0, -3.3, 0.5], 38)],
  ...cut(tSantaR - 0.08, HC([0.5, -2.6, -23], [0, 1.5, 22], 40)), [tPuts - 0.14, HC([0.4, -2.4, -21], [0, 1.5, 22], 40)],
  ...cut(tPuts - 0.1, A([3, 4.5, -30], [0, 9, 6], 46)), [R5 - 0.04, A([3, 4.5, -29], [0, 7, 4], 46)],
  ...cut(R5, A([-6.5, 4.2, -16], [0, 4.6, 0], 42)), [tHo1 - 0.12, A([-6, 4.1, -15], [0, 4.6, 0], 42)],
  ...cut(tHo1 - 0.08, A([0, 9, -42], [0, 48, 62], 46)), [R6 - 0.04, A([0, 9, -40], [0, 48, 62], 46)],
  ...cut(R6, A([-5.6, 3.6, -8.6], [0, 2.4, 0], 42)), [tVery - 0.12, A([-5.4, 3.5, -8.2], [0, 2.6, 0], 42)],
  ...cut(tVery - 0.08, () => [MINIP.clone().add(V3(-2.2, 1.1, -4.4)), MINIP.clone().add(V3(0, 0.4, 0)), 24]), [R7 - 0.04, () => [MINIP.clone().add(V3(-2.0, 1.05, -4.1)), MINIP.clone().add(V3(0, 0.45, 0)), 24]],
  ...cut(R7, A([-4.8, 3.9, -7.8], [0, 3.5, 0], 34)), [TOTAL, A([-4.5, 3.9, -7.4], [0, 3.5, 0], 34)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }

// ---------------- update ----------------
let screen = {};
const _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _p = V3(), _s = V3(1, 1, 1);
function setPose(obj, M, lp, lq) { _m4.compose(lp, lq, _s); _m4.premultiply(M); _m4.decompose(obj.position, obj.quaternion, _p); }
const qRx = a => new THREE.Quaternion().setFromAxisAngle(V3(1, 0, 0), a), qRy = a => new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), a);
function update(t) {
  gt = t; const right = isRight(t);
  airSnow(t);
  // base + ball
  const bs = baseState(t); BASE.position.copy(bs.p); BASE.rotation.set(bs.rx, 0, bs.rz); BASE.updateMatrixWorld(true);
  const free = !right && t >= tOops;
  if (!free) { BALL.position.copy(V3(0, ballLocalY(t), 0).applyMatrix4(BASE.matrixWorld)); BALL.quaternion.copy(BASE.quaternion); }
  else { BALL.position.copy(ballFree(t)); BALL.quaternion.identity(); }
  BALL.updateMatrixWorld(true); BP.copy(BALL.position);
  BROT.rotation.set(right ? 0 : tab(SPIN, t), 0, 0);
  const ly = ballLocalY(t); GLASS.visible = free || ly > CY - 13.9; SNOW.visible = GLASS.visible || ly > -20;
  // clip plane = floor of the base (world), off once the ball is free
  if (!free) { const n = V3(0, 1, 0).applyQuaternion(BASE.quaternion); const p0 = V3(0, BH, 0).applyMatrix4(BASE.matrixWorld); CLIPREF.setFromNormalAndCoplanarPoint(n, p0); } else CLIPREF.copy(NOCLIP);
  const susp = right ? suspA(t) : (t < tRew0 ? suspA(t) : 1); snowUpdate(t, susp, right ? tab(SWR, t) : tab(SWW, t));
  // hazards / fairy-light glow
  const hz = right && t > tHaz && t < R4 + 0.3 && ((t - tHaz) % 0.66) < 0.36; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 3 : 0;
  GLOWL.intensity = hz ? 18 : 0; GLASS.material.uniforms.uGlow.value.set(hz ? '#ff9a1a' : '#000000');
  // hero
  const A_ = bs.A, ph = TAU * SHF * t;
  let lp = V3(), lq = new THREE.Quaternion(), M = BASE.matrixWorld, sq = 1, wheelD = 0;
  if (!right) {
    if (t < tUp - 0.1) { let z, y = BH, pitch = 0;
      if (t < tFloor - 0.05) { z = ZH(t); const yf = yRamp(z - 1.38), yr = yRamp(z + 1.38); y = (yf + yr) / 2; pitch = Math.atan2(yf - yr, 2.76); wheelD = 44 - z; } else { z = ZW(t); wheelD = 44 - z; }
      const x = -0.8 * A_ * Math.sin(ph - 0.9); lp.set(x, y, z); lq.setFromEuler(new THREE.Euler(pitch, 0.07 * A_ * Math.sin(ph - 0.4), 0));
      sq = 1 - 0.14 * shakeAt(t, tGet, 1, 0.35);
    } else { // hamster inside the ball
      let phi; if (t < tOops) phi = PHI(t); else if (t < TLAND) phi = PHI(tOops) + 3.5 * (t - tOops); else {
        const pL = PHI(tOops) + 3.5 * (TLAND - tOops), k = Math.round((pL - 0.35) / TAU), pR = 0.35 + TAU * k;
        if (t < tBoing) phi = lerp(pL, pR, ease((t - TLAND) / 0.35)) + 0.07 * Math.sin(9 * t); else if (t < TL2) phi = pR + (TAU - 0.35) * ease((t - tBoing) / (TL2 - tBoing)); else phi = pR + TAU - 0.35; }
      const hp = V3(0, -RC * Math.cos(phi), -RC * Math.sin(phi)), hq = qRx(phi);
      M = BALL.matrixWorld;
      if (t < tUp + 0.15) { const u = ease((t - (tUp - 0.1)) / 0.25); const fp = V3(0, BH - CY, -2.4); lp.copy(fp).lerp(hp, u); lq.copy(new THREE.Quaternion()).slerp(hq, u); } else { lp.copy(hp); lq.copy(hq); }
      wheelD = 50 + phi * RC; }
  } else {
    const Ac = A_ * (1 - ramp(t, tHand - 0.1, tHand + 0.2)); const x = -0.8 * Ac * Math.sin(ph - 0.9); lp.set(x, BH, 0); lq.setFromEuler(new THREE.Euler(0, 0.07 * Ac * Math.sin(ph - 0.4), 0)); wheelD = 44;
    sq = 1 - 0.1 * shakeAt(t, tHand, 1, 0.3);
  }
  setPose(hero, M, lp, lq); HB.scale.set(1 / Math.sqrt(sq), sq, 1 / Math.sqrt(sq)); hero.updateMatrixWorld(true); HPOS.copy(hero.position);
  hero.userData.wheels.forEach(w => w.rotation.x = -wheelD / 0.34);
  HLH.forEach(s => s.material.opacity = 0.35);
  const HW_ = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
  // ---- Santa ----
  SAN.visible = t > tAndH - 0.1; ARML.g.visible = ARMR.g.visible = ARML.hand.visible = ARMR.hand.visible = SAN.visible;
  const closer = right ? ramp(t, tSantaR, tCloser + 0.5) * (1 - ramp(t, tPuts - 0.3, tPuts + 0.4)) : 0;
  const hoK = right ? Math.max(...[tHo1, tHo2, tHo3].map(h => Math.sin(PI * clamp((t - h + 0.05) / 0.3)))) : 0;
  HEAD.position.set(0, 64 - 3 * closer, 4 + 10 * closer); TORSO.rotation.x = 0.1 * closer; TORSO.scale.set(1 + 0.015 * hoK, 1 - 0.025 * hoK, 1); TORSO.position.y = 0.6 * hoK;
  HEAD.rotation.z = right ? 0.08 * Math.sin(t * 1.3) + (t > tHo1 - 0.1 && t < R6 ? 0.06 * hoK : 0) : (t > tRound && t < tOops ? 0.12 * Math.sin(t * 6) : 0.05 * Math.sin(t * 1.1));
  SAN.updateMatrixWorld(true);
  // mood
  let shock = 0, m = 0.35, dizzy = 0, brow = 0;
  if (!right) { if (t > tShaking - 0.2 && t < tW1) m = 0.55 + 0.2 * Math.sin(t * 9); if (t > tGet) { shock = 0.6; brow = 0.6; m = 0.6; } if (t > tRound - 0.1 && t < tOops) { dizzy = 1; shock = 0.3; m = 0.5; } if (t > tOops - 0.05) { shock = 1; brow = 1; m = 1; } }
  else { if (t < tBlink1) m = 0.55 + 0.2 * Math.sin(t * 9); if (t > tBlink1 && t < tOh) { brow = 0.5; m = 0.25; } if (t > tOh - 0.05 && t < tPuts) { shock = 0.7; brow = 1; m = 1; } if (t > tPuts) { m = 0.45; brow = 0.2; } if (t > tHo1 - 0.1 && t < R6) m = 0.3 + 0.8 * hoK; }
  const lookT = right && t > tPuts + 1.2 ? HPOS.clone() : BP.clone();
  EYES.forEach((E, i) => { const s = 1 + 0.28 * shock; const bl = blinkLid(t, 3 + i * 0, 3.4); E.e.scale.set(s, s * (1 - 0.9 * bl * (1 - shock)), s);
    const el = E.e.worldToLocal(lookT.clone()).normalize(); let px = clamp(el.x, -0.8, 0.8) * 1.2, py = clamp(el.y, -0.8, 0.8) * 1.2;
    if (dizzy) { const a = t * 9 + (i ? PI : 0); px = 1.0 * Math.cos(a); py = 1.0 * Math.sin(a); }
    E.p.position.set(px, py, 1.15); E.hl.position.set(px + 0.45, py + 0.5, 1.85); });
  BROWS.forEach((b, i) => { b.position.y = 7.3 + 1.4 * brow; b.rotation.z = HP + (i ? -1 : 1) * (0.12 - 0.2 * brow * (shock > 0.5 ? -1 : 1)); });
  MOUTH.scale.set(1.3 - 0.25 * m, 0.22 + 0.8 * m, 0.45);
  // mittens
  const shL = SAN.localToWorld(SHL.clone()), shR = SAN.localToWorld(SHR.clone()); // shL is at world +x
  const onBase = (s) => V3(s * 8.6, 0.9, 0).applyMatrix4(BASE.matrixWorld);
  let mL = onBase(1), mR = onBase(-1);
  const restL = V3(15, 30, 57.5), restR = V3(-15, 30, 57.5), bellyL = V3(9, 24, 58.5), bellyR = V3(-9, 24, 58.5), cheekL = V3(12.5, 60, 60), cheekR = V3(-12.5, 60, 60);
  if (!right) {
    if (t > tGlassW - 0.1) mL.lerp(V3(9.6, BH + RG, 0).applyMatrix4(BASE.matrixWorld), ease((t - (tGlassW - 0.1)) / 0.3));
    if (t > tOops - 0.1) { const u = ease((t - (tOops - 0.1)) / 0.5); mL.lerp(BP.clone().add(V3(8.5, 2, 2)), u); }
    if (t > tSantaW) { const u = ease((t - tSantaW) / 0.45); mL.lerp(cheekL, u); mR.lerp(cheekR, u); }
  } else {
    if (t > DOWN1) { const u = ease((t - DOWN1 - 0.1) / 0.8); mL.lerp(restL, u); mR.lerp(restR, u); }
    if (t > tHo1 - 0.4) { const u = ease((t - tHo1 + 0.4) / 0.35) * (1 - ease((t - (R6 - 0.4)) / 0.4)); const bb = V3(0, -1.2 * hoK, 0); mL.lerp(bellyL.clone().add(bb), u); mR.lerp(bellyR.clone().add(bb), u); }
  }
  // present: the mini globe comes down in Santa's mitten, drops onto the roof
  const roofL = V3(0, 1.47, 0.25);
  MINI.visible = right && t > R6 - 0.5;
  if (MINI.visible) { let mp; const roofW = HW_(roofL.x, roofL.y, roofL.z); const hold = roofW.clone().add(V3(0, 0.28, 0));
    if (t < tPresent) { const u = ease((t - (R6 - 0.5)) / (tPresent - (R6 - 0.5))); mp = hold.clone().add(V3(-6, 16, 8).multiplyScalar(1 - u)); }
    else { const u = clamp((t - tPresent) / 0.22); mp = hold.clone().lerp(roofW, u * u); }
    MINI.position.copy(mp); MINI.quaternion.copy(hero.quaternion); MINI.rotateY(0.35); const pk = shakeAt(t, tPresent + 0.22, 1, 0.35); MINI.scale.set(1 + 0.15 * pk, 1 - 0.18 * pk, 1 + 0.15 * pk); MINI.updateMatrixWorld(true);
    const n = V3(0, 1, 0).applyQuaternion(MINI.quaternion); MCLIP.setFromNormalAndCoplanarPoint(n, V3(0, 0.2, 0).applyMatrix4(MINI.matrixWorld)); MINIP.copy(MINI.position);
    MINIGL.material.opacity = 0.35 * ramp(t, tOwn - 0.2, tOwn + 0.3);
    const hp0 = (t < tPresent ? mp : hold).clone(); const d = hp0.clone().sub(shR).normalize(); const hnd = hp0.addScaledVector(d, -6.1); const w = ease(clamp((t - (R6 - 0.7)) / 0.3)) * (1 - ease(clamp((t - tPresent - 0.1) / 0.7))); mR.lerp(hnd, w);
  }
  setArm(ARML, shL, mL); setArm(ARMR, shR, mR);
  FILL.position.set(0, 62, 30); FILL.intensity = SAN.visible ? 90 : 0;
  // ---- pyramid crash, mugs, snowman, tree star ----
  const cr = !right && t > tCrash;
  PYR.forEach((P, i) => { if (!cr) { P.g.position.set(0, P.y, PYRZ); P.g.rotation.set(0, 0, 0); return; } const u = t - tCrash; const sd = (i % 2 ? 1 : -1);
    P.g.position.set(sd * (7 + 3 * i) * u, P.y + (6 + 2 * i) * u - 14 * u * u, PYRZ - 6 * u); if (P.g.position.y < -3) P.g.position.y = -3; P.g.rotation.set(1.5 * u * sd, 0, 2.2 * u * sd); });
  MUGS.forEach((mg, i) => { if (!cr) { mg.visible = false; return; } mg.visible = true; const u = t - tCrash; const a = hash(i * 3) * TAU, sp = 6 + 6 * hash(i * 5); mg.position.set(Math.cos(a) * sp * u, 3 + (9 + 6 * hash(i)) * u - 14 * u * u, PYRZ + Math.sin(a) * sp * u * 0.6 - 5 * u); mg.rotation.set(8 * u, 5 * u * hash(i), 0); if (mg.position.y < 0.2) mg.position.y = 0.2; });
  { const k = right ? 0 : shakeAt(t, tBoing, 1, 0.9); const sqz = 1 - 0.38 * k * Math.cos(3 * PI * clamp((t - tBoing) / 0.9)); SNB.scale.set(1 / Math.sqrt(Math.max(0.4, sqz)), Math.max(0.4, sqz), 1 / Math.sqrt(Math.max(0.4, sqz))); SNB.rotation.x = right ? 0 : 0.25 * k * Math.sin(t * 14); }
  { const knocked = !right && t > TL2 - 0.04; if (!knocked) { STAR.position.set(0, TREETIP + 1.4, TREEZ); STAR.rotation.set(0, t * 0.6, 0); } else { const u = t - (TL2 - 0.04); STAR.position.set(9 * u, TREETIP + 1.4 + 10 * u - 15 * u * u, TREEZ - 3 * u); STAR.rotation.set(6 * u, 0, 9 * u); } STAR.visible = STAR.position.y > -2; }
  { const on = !right && t > TL2; const k = on ? ramp(t, tYoure - 0.3, tYoure + 0.3) : 0; SGLOW.position.copy(BP); SGLOW.material.opacity = 0.1 * k; SGLOW.scale.setScalar(22 + 2 * Math.sin(t * 5)); RAYS.position.copy(BP); RAYS.material.opacity = 0.5 * k; RAYS.scale.setScalar(34 + 3 * Math.sin(t * 3)); RAYS.material.rotation = t * 0.3; }
  // ---- people ----
  PEOPLE.forEach((P, i) => { const o = { pos: P.p.clone(), yaw: P.yaw, mood: 'happy', armL: [0.18, 0], armR: [0.18, 0] };
    if (P.dodge && !right) { const u = ease((t - (P.tp - 0.55)) / 0.45); o.pos.x += P.dodge * 3.2 * u; o.pos.y += 1.0 * Math.sin(PI * clamp((t - (P.tp - 0.55)) / 0.45)); if (t > P.tp - 1.2) { o.mood = 'shock'; o.armL = [2.6, 0.2]; o.armR = [2.6, 0.2]; o.yaw = P.yaw + P.dodge * 0.5; } }
    if (P.cheer) { if (!right && t > TL2) { o.mood = t < tYoure ? 'shock' : 'happy'; o.armL = [2.7 + 0.25 * Math.sin(t * 10 + i), 0.2]; o.armR = [2.7 + 0.25 * Math.sin(t * 10 + i + 1), 0.2]; o.nod = -0.35; o.pos.y += t > tYoure ? 0.25 * Math.abs(Math.sin(t * 8 + i)) : 0; } }
    if (P.sq) { o.yaw = Math.atan2(-P.p.x, -P.p.z); if (t > tAndH && t < tW1 + 1) { o.mood = 'shock'; o.armL = [2.4, 0.3]; o.armR = [2.4, 0.3]; o.nod = -0.6; } if (right && t > tOpens) { o.mood = 'happy'; o.armL = [2.6 + 0.3 * Math.sin(t * 9 + i), 0.2]; o.armR = [0.2, 0]; } }
    pose(P.u, o); });
  // ---- camera ----
  const cc = cam(t);
  BURSTS.update(t);
  const fovK = right ? punch(t, tHand, 0.04) * punch(t, tOh, 0.06) * punch(t, tGently + 0.15, 0.04) * punch(t, tPresent + 0.2, 0.06) * punch(t, tPassed + 0.1, 0.05) : punch(t, tClink, 0.05) * punch(t, tSanta, 0.05) * punch(t, tGet, 0.07) * punch(t, tGlassW, 0.06) * punch(t, tOops, 0.06) * punch(t, TLAND, 0.07) * punch(t, tCrash, 0.06) * punch(t, tBoing, 0.08) * punch(t, TL2, 0.07);
  camera.fov = cc.fov * fovK; camera.updateProjectionMatrix(); ASM.uniforms.uScale.value = (H / 2) / Math.tan(camera.fov * PI / 360);
  const sk = right ? shakeAt(t, tGently + 0.15, 0.12, 0.5) : shakeAt(t, tGet, 0.12, 0.5) + shakeAt(t, TLAND, 0.35, 0.7) + shakeAt(t, tCrash, 0.2, 0.5) + shakeAt(t, tBoing, 0.2, 0.5) + shakeAt(t, TL2, 0.15, 0.5);
  const phs = t / TOTAL * TAU; camera.position.copy(cc.p).add(V3(0.06 * Math.sin(phs) + sk * Math.sin(t * 61), 0.04 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  if (right && t > tVery - 0.1 && t < R7) setFocus(cc.p.distanceTo(MINIP) - 0.1, 0.35); else setFocus(10, 0);
  HEAD.updateMatrixWorld(true);
  screen = { santa: project(V3(0, 6, 11).applyMatrix4(HEAD.matrixWorld)), car: project(HW_(0, 2.2, 0)) };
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
    P_('1 FREE SPACE', GREEN, tOne - 0.05, tPark - 0.1, 56, iconCheck);
    floatText('CLINK!', W / 2, 620, t, tClink - 0.05, tGlass - 0.1, 130, YEL, -0.06);
    P_('THE GLASS CLOSES', RED, tGlass - 0.05, tIts - 0.1, 54, iconWarn);
    P_('YOU: IN A SNOW GLOBE', RED, tIts, tAndH - 0.1, 52, iconWarn);
    P_('SANTA IS SHAKING IT', RED, tSanta - 0.05, tWhat - 0.1, 52, iconWarn);
    floatText('SHAKE! SHAKE!', W / 2, 600, t, tShaking, tWhat - 0.15, 110, YEL, 0.05);
    floatText('VROOM!', W / 2 - 100, 620, t, tFloor, tGet - 0.05, 120, YEL, -0.08);
    floatText('BONK!', W / 2 + 80, 640, t, tGet - 0.02, tUp - 0.4, 130, YEL, 0.06);
    floatText('POP!', W / 2, 620, t, tGlassW - 0.05, tRound - 0.1, 130, YEL, -0.06);
    P_('YOU: A HAMSTER', RED, tHamster - 0.1, tOops - 0.1, 56, iconX);
    floatText('OOPS!', W / 2, 600, t, tOops - 0.05, tDrops - 0.2, 140, YEL, 0.06);
    floatText('THUD!', W / 2, 640, t, TLAND - 0.02, tThrough - 0.3, 130, YEL, -0.05);
    floatText('CRASH!', W / 2, 620, t, tCrash - 0.03, tBoing - 0.15, 130, YEL, 0.06);
    floatText('BOING!', W / 2, 620, t, tBoing - 0.03, tOnto + 0.3, 140, YEL, -0.06);
    P_('NEW: TOWN CHRISTMAS STAR', RED, tNewS - 0.1, tRew0, 46, iconX, 1530);
  }
  if (right && t < tOutro) {
    P_('ENGINE OFF', GREEN, tEngine - 0.05, tHand - 0.06, 60, iconCheck); P_('HANDBRAKE', GREEN, tHand, tHaz - 0.06, 60, iconCheck); P_('HAZARDS ON', GREEN, tHaz, R3, 60, iconCheck);
    floatText('BLINK!', W / 2 - 150, 620, t, tBlink1 - 0.03, tLike, 110, '#ffb020', -0.08); floatText('BLINK!', W / 2 + 150, 680, t, tBlink2 - 0.03, tLike + 0.3, 110, '#ffb020', 0.08);
    P_('LIKE FAIRY LIGHTS', GREEN, tLike, tSantaR - 0.1, 54, iconHeart);
    bubble('OH! A LITTLE CAR!', screen.santa, tOh - 0.05, tPuts - 0.15, 56);
    floatText('GENTLY...', W / 2, 620, t, tGently - 0.05, R5, 100, '#ffffff', -0.04);
    P_('THE SNOW SETTLES', GREEN, tSnow - 0.05, tOpens - 0.3, 52, iconCheck);
    floatText('HO!', W / 2 - 270, 600, t, tHo1 - 0.03, R6, 105, YEL, -0.12); floatText('HO!', W / 2, 540, t, tHo2 - 0.03, R6, 115, YEL, 0.04); floatText('HO!', W / 2 + 270, 600, t, tHo3 - 0.03, R6, 125, YEL, 0.12);
    floatText('POP!', W / 2, 620, t, tPresent + 0.15, tRoof + 0.3, 110, YEL, 0.06);
    P_('NEW: YOUR OWN SNOW GLOBE', GREEN, tOwn - 0.1, R7, 46, iconHeart);
  }
}
start(update, hud);
