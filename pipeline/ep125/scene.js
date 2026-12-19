// Episode 120 (classic format, LOOK2): winter, the official ice road across the frozen lake - then a horn: an icebreaker comes straight through the ice road and does not slow down.
// wrong: floor it to get across first -> the crack is faster, crack crack crack, your piece of ice breaks off -> the ship pushes you along like a snow plough, into the harbour and the ice sculpture contest: frozen solid, first prize.
// right: stop well before the marked lane, handbrake, hazards -> the icebreaker rumbles past -> flash your lights, the captain sees you, the ship stops across the road -> the crew lowers two ramps: up, across the deck, down the other side -> skaters cheer, the captain throws you his woolly hat, toot toot.
import {
  THREE, W, H, S, WT, TOTAL, clamp, lerp, ease, easeOut, easeIn, ramp, win, back, hash, rng, tRew0, tRew1, REW_TARGET,
  scene, camera, ctx, canvasTex, L, STD, makeCar, sun, hemi, plane, box, instanced,
  project, YEL, GREEN, RED, BLUE, pill, iconCheck, iconWarn, iconHeart, iconX, floatText, start, rr, aoPass, GFXOPT,
  punch, shakeAt, speedLines, makeBursts, setFocus, blinkLid
} from '../common.js';
if (aoPass) aoPass.overrideVisibility = function () { const c = this._visibilityCache; this.scene.traverse(o => { c.set(o, o.visible); if (o.isPoints || o.isLine || o.isSprite || o.userData.noAO) o.visible = false; }); };
const V3 = (x, y, z) => new THREE.Vector3(x, y, z); const PI = Math.PI, HP = PI / 2;
// Frame: ice road along z (hero drives to -z), the icebreaker sails along +x through the channel at z = 0 (half width CH). Ship origin = hull centre at the waterline, bow at +23.

// ---------------- timing ----------------
const tIceR = WT('hook1', 'official'), tHorn = WT('hook2', 'horn'), tIB = WT('hook2', 'icebreaker'), tComing = WT('hook2', 'coming'), tAndH = WT('hook2', 'and'), tNot = WT('hook2', 'not'), tWhat = WT('hook2', 'what'), tQ1 = S('wrong1').start - 0.1;
const tFloor = WT('wrong1', 'floor'), tGet = WT('wrong1', 'get');
const tBut = WT('wrong2', 'but'), tCr0 = WT('wrong2', 'crack', 0), tCr1 = WT('wrong2', 'crack', 1), tCr2 = WT('wrong2', 'crack', 2), tCr3 = WT('wrong2', 'crack', 3), tYour = WT('wrong2', 'your'), tBreaks = WT('wrong2', 'breaks');
const tPush = WT('wrong3', 'pushes'), tSnow = WT('wrong3', 'snow'), tAll = WT('wrong3', 'all'), tHarb = WT('wrong3', 'harbour'), tAnd3 = WT('wrong3', 'and'), tIce3 = WT('wrong3', 'ice'), tContest = WT('wrong3', 'contest'), tFrozen = WT('wrong3', 'frozen'), tFirst = WT('wrong3', 'first'), tPrize = WT('wrong3', 'prize');
const tStop = WT('right2', 'stop'), tLane = WT('right2', 'lane'), tHB = WT('right2', 'handbrake'), tHaz = WT('right2', 'hazards');
const tRumb = WT('right3', 'rumbles'), tRight3 = WT('right3', 'right');
const tFlash = WT('right4', 'flash'), tCapt = WT('right4', 'captain'), tSees = WT('right4', 'sees'), tAnd4 = WT('right4', 'and'), tStops = WT('right4', 'stops'), tAcross4 = WT('right4', 'across');
const tCrew = WT('right5', 'crew'), tLowers = WT('right5', 'lowers'), tRamps = WT('right5', 'ramps'), tUp = WT('right5', 'up'), tDeck = WT('right5', 'deck'), tDown = WT('right5', 'down');
const tSkaters = WT('right6', 'skaters'), tCheer = WT('right6', 'cheer'), tThrows = WT('right6', 'throws'), tWoolly = WT('right6', 'woolly'), tHat = WT('right6', 'hat'), tToot1 = WT('right6', 'toot', 0), tToot2 = WT('right6', 'toot', 1);
const tPassed = WT('right7', 'passed'), tOutro = S('outro').start;
const R2 = S('right2').start - 0.15, R3 = S('right3').start - 0.15, R4 = S('right4').start - 0.15, R5 = S('right5').start - 0.15, R6 = S('right6').start - 0.15, R7 = S('right7').start - 0.25;
const isRight = t => t > tRew0 + 0.5;
const CH = 7.5, HWS = 5.35, DKA = 3.2, PX = 6000; // channel half width, ship half beam (aft), aft deck height, harbour set offset
const ZRAMP = 13.35, ZE = -20; // ramp foot on the ice (both sides), final hero stop (right)

// ---------------- monotone keys ----------------
function mono(keys) { const n = keys.length, T = keys.map(k => k[0]), V = keys.map(k => k[1]), d = [], m = [];
  for (let i = 0; i < n - 1; i++) d[i] = (V[i + 1] - V[i]) / (T[i + 1] - T[i]); m[0] = d[0]; m[n - 1] = d[n - 2]; for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
  for (let i = 0; i < n - 1; i++) { if (d[i] === 0) { m[i] = m[i + 1] = 0; continue; } const a = m[i] / d[i], b = m[i + 1] / d[i], s = a * a + b * b; if (s > 9) { const k = 3 / Math.sqrt(s); m[i] = k * a * d[i]; m[i + 1] = k * b * d[i]; } }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (T[i + 1] < t) i++; const h = T[i + 1] - T[i], u = (t - T[i]) / h, u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * V[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * V[i + 1] + (u3 - u2) * h * m[i + 1]; }; }

// ---------------- hero motion (pure functions of t) ----------------
const DT = 0.005; const tStopW = tCr3 + 0.25;
const vHook = t => lerp(9, 2.5, ramp(t, 5.3, 10.6));
const vW = (t, b) => { let v = vHook(t) + b * ramp(t, tFloor + 0.35, tFloor + 1.9); if (t > tCr1 - 0.35) v *= 1 - ramp(t, tCr1 - 0.35, tStopW); return v; };
const dist = (a, b, f) => { let s = 0; for (let t = a; t < b; t += DT) s += f(t + DT / 2) * DT; return s; };
const vR = t => 2.5 * (1 - ramp(t, tRew1 + 0.2, tLane + 0.15));
const ZSTOP = 22; const ZRT = ZSTOP + dist(tRew1, tLane + 0.3, vR); // hero z at REW_TARGET
let BOOST; { let lo = 0, hi = 40; for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (dist(REW_TARGET, tStopW + 0.05, t => vW(t, m)) > ZRT) hi = m; else lo = m; } BOOST = (lo + hi) / 2; }
const ZW = (() => { const n = Math.ceil((tRew0 + 0.3) / DT) + 2, Z = new Float32Array(n); for (let i = 1; i < n; i++) Z[i] = Z[i - 1] - vW((i - 0.5) * DT, BOOST) * DT; const off = ZRT - Z[Math.round(REW_TARGET / DT)];
  return t => { const u = clamp(t / DT, 0, n - 1.001), i = Math.floor(u); return lerp(Z[i], Z[i + 1], u - i) + off; }; })();
const ZRr = t => ZRT - dist(tRew1, Math.max(tRew1, Math.min(t, tLane + 0.3)), vR);
console.warn('BOOST', BOOST.toFixed(2), 'ZRT', ZRT.toFixed(2), 'Z0', ZW(0).toFixed(1), 'Zstop', ZW(tStopW).toFixed(2));
// right-branch crossing path over the ship (z, y)
const PTS = [[ZSTOP, 0], [ZRAMP, 0], [HWS, DKA], [-HWS, DKA], [-ZRAMP, 0], [ZE, 0]]; const PL = [0]; for (let i = 1; i < PTS.length; i++) PL.push(PL[i - 1] + Math.hypot(PTS[i][0] - PTS[i - 1][0], PTS[i][1] - PTS[i - 1][1])); const PLEN = PL[PL.length - 1];
const pathAt = s => { if (s <= 0) return [ZSTOP - s * 1, 0]; if (s >= PLEN) return [ZE - (s - PLEN), 0]; let i = 1; while (PL[i] < s) i++; const u = (s - PL[i - 1]) / (PL[i] - PL[i - 1]); return [lerp(PTS[i - 1][0], PTS[i][0], u), lerp(PTS[i - 1][1], PTS[i][1], u)]; };
const tGo = tRamps + 0.35, tArr = tSkaters + 0.45; const sPath = t => PLEN * ease(clamp((t - tGo) / (tArr - tGo)));
// ship x (world) per branch; harbour: local frame of the far set
const xsW = t => -30 + 7.5 * (t - 21.2);
const XR0 = xsW(REW_TARGET);
const xsR = mono([[tRew1, XR0], [tRumb, -31], [tStops - 1.8, -1], [tStops + 0.25, 14], [tStops + 6, 14]]);
const xsH = t => -37.6 + 7.5 * Math.min(0, t - tHarb) + 0.35 * Math.exp(-Math.max(0, t - tHarb) * 3) * Math.sin(Math.max(0, t - tHarb) * 9);

// ---------------- world ----------------
scene.background = new THREE.Color('#8fbde6'); scene.fog = new THREE.Fog(new THREE.Color('#dfe9f3'), 140, 950);
hemi.groundColor = new THREE.Color('#c4d2e2');
const LAKE = new THREE.Group(); scene.add(LAKE); const HARB = new THREE.Group(); HARB.position.x = PX; scene.add(HARB);
const ofs = k => ({ polygonOffset: true, polygonOffsetFactor: -k, polygonOffsetUnits: -k });
const cyl = (r, h, n = 20, r2 = r) => new THREE.CylinderGeometry(r, r2, h, n);
const ad = (geo, mat, x, y, z, p, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; p.add(m); return m; };
function rrC(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
const snowT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#eef3f9'; g.fillRect(0, 0, w, h); const R = rng(5); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '170,195,225' : '255,255,255'},${0.05 + R() * 0.12})`; const x = R() * w, y = R() * h; g.beginPath(); g.ellipse(x, y, 6 + R() * 40, 2 + R() * 8, R() * 0.4, 0, 7); g.fill(); } }, true);
const roadT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#a9c4d8'; g.fillRect(0, 0, w, h); const R = rng(9); for (let i = 0; i < 500; i++) { g.strokeStyle = `rgba(255,255,255,${0.06 + R() * 0.2})`; g.lineWidth = 1 + R() * 3; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (R() - 0.5) * 60, y + (R() - 0.5) * 12); g.stroke(); }
  for (const x of [0.2, 0.36, 0.64, 0.8]) { g.fillStyle = 'rgba(120,150,175,0.35)'; g.fillRect(x * w - 14, 0, 28, h); } g.fillStyle = 'rgba(255,255,255,0.35)'; for (let y = 0; y < h; y += 4) if (R() < 0.3) g.fillRect(0, y, w * 0.06 * R(), 2); }, true);
snowT.repeat.set(1, 1); roadT.repeat.set(1, 1);
const snowM = L('#ffffff', { map: snowT }), edgeM = L('#9fd3ea'), roadM = L('#ffffff', { map: roadT, ...ofs(2) });
// big static ice sheets (top at y = 0, 0.35 thick) on both sides of the channel
function iceBox(x0, x1, z0, z1, par, top = snowM) { const g = new THREE.BoxGeometry(1, 1, 1); const uv = g.attributes.uv; const m = new THREE.Mesh(g, [edgeM, edgeM, top, edgeM, edgeM, edgeM]); m.scale.set(x1 - x0, 0.35, z1 - z0); m.position.set((x0 + x1) / 2, -0.175, (z0 + z1) / 2); m.receiveShadow = true; par.add(m);
  // snow texture repeats per 30 m on the top face
  const sx = (x1 - x0) / 30, sz = (z1 - z0) / 30; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * sx, uv.getY(i) * sz); return m; }
iceBox(-900, 900, CH, 900, LAKE); iceBox(-900, 900, -900, -CH, LAKE);
const rp = (z0, z1, par = LAKE) => { const m = plane(-4.2, 4.2, z0, z1, roadM, 0.012, 1); const uv = m.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 4.2) / 8.4, uv.getY(i) / 9); par.add(m); return m; };
rp(CH, 600); rp(-600, -CH);
// water in the channel
const waterT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#25597d'; g.fillRect(0, 0, w, h); const R = rng(17); for (let i = 0; i < 260; i++) { g.strokeStyle = `rgba(200,230,255,${0.05 + R() * 0.12})`; g.lineWidth = 1 + R() * 2; const x = R() * w, y = R() * h; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 20, y + 4, x + 40, y); g.stroke(); } }, true);
const waterM = STD('#ffffff', { map: waterT, roughness: 0.25, metalness: 0.1 });
{ const m = plane(-900, 900, -CH - 0.5, CH + 0.5, waterM, -0.25, 14); m.userData.noAO = true; LAKE.add(m); }
// intact strip ice in the channel: pieces scaled each frame
const mkStrip = () => { const g = new THREE.BoxGeometry(1, 1, 1); const m = new THREE.Mesh(g, [edgeM, edgeM, snowM, edgeM, edgeM, edgeM]); m.receiveShadow = true; m.castShadow = false; LAKE.add(m); return m; };
const STRIPS = [mkStrip(), mkStrip()]; const SROAD = [0, 1].map(() => { const m = rp(-CH, CH); m.userData.base = true; return m; });
const setStrip = (k, x0, x1) => { const m = STRIPS[k], r = SROAD[k]; if (x1 - x0 < 0.05) { m.visible = r.visible = false; return; } m.visible = true; m.scale.set(x1 - x0, 0.35, 2 * CH); m.position.set((x0 + x1) / 2, -0.175, 0); const a = Math.max(x0, -4.2), b = Math.min(x1, 4.2); r.visible = b - a > 0.02; if (r.visible) { r.scale.set((b - a) / 8.4, 1, 1); r.position.x = (a + b) / 2; } };
// the slab that breaks off (wrong branch): ice box + road piece
const SLAB = new THREE.Group(); LAKE.add(SLAB); const SLX = 7; { const b = iceBox(-SLX, SLX, -CH, CH, SLAB); b.castShadow = false; const r = plane(-4.2, 4.2, -CH, CH, roadM, 0.012, 1); const uv = r.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 4.2) / 8.4, uv.getY(i) / 9); SLAB.add(r); SLAB.userData.box = b; }
// floes (broken ice) behind the bow
const FL = []; { const R = rng(120); for (let x = -340; x < 260; x += 3.3) for (const z0 of [-6.1, -3.1, 0, 3.1, 6.1]) { const s = 1.9 + R() * 1.3; const z = z0 + (R() - 0.5) * 0.9; FL.push({ x: x + (R() - 0.5) * 1.2, z: clamp(z, -CH + s / 2 + 0.15, CH - s / 2 - 0.15), s, sz: s * (0.7 + R() * 0.5), r: R() * 6, tx: (R() - 0.5) * 0.12, tz: (R() - 0.5) * 0.12, ph: R() * 6 }); } }
const floeG = new THREE.BoxGeometry(1, 0.3, 1); const FLM = new THREE.InstancedMesh(floeG, [edgeM, edgeM, snowM, edgeM, edgeM, edgeM], FL.length); FLM.frustumCulled = false; FLM.receiveShadow = true; FLM.castShadow = true; LAKE.add(FLM);
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _e4 = new THREE.Euler(), _s4 = V3(1, 1, 1), _p4 = V3();
function updFloes(bowX, t) { for (let i = 0; i < FL.length; i++) { const f = FL[i]; let vis = f.x < bowX - 1.0; let z = f.z, tip = 0, y = -0.2; const u = (bowX - f.x) / 10;
    if (vis && u < 1 && Math.abs(z) < HWS + 0.6) { const sg = z >= 0 ? 1 : -1; z = sg * lerp(HWS + 0.9, CH - 0.6, clamp(u)); tip = sg * 1.05 * (1 - clamp(u)) * Math.min(1, u * 6); y = -0.2 + 0.9 * Math.abs(Math.sin(tip)); }
    else if (vis && Math.abs(z) < HWS + 0.2 && f.x > bowX - 46.5) vis = false; // under the hull
    if (!vis) { _s4.set(0, 0, 0); } else _s4.set(f.s, 1, f.sz);
    _e4.set(f.tx + tip + 0.03 * Math.sin(t * 1.3 + f.ph), f.r, f.tz); _q4.setFromEuler(_e4); _p4.set(f.x, y + 0.03 * Math.sin(t * 1.7 + f.ph), z); _m4.compose(_p4, _q4, _s4); FLM.setMatrixAt(i, _m4); } FLM.instanceMatrix.needsUpdate = true; }
// cracks (wrong branch): zigzag ribbons on the ice
const crackM = new THREE.MeshBasicMaterial({ color: '#1d3e5c', side: THREE.DoubleSide, ...ofs(6) });
function crack(pts, w = 0.16) { const pos = []; for (let i = 0; i < pts.length - 1; i++) { const [x0, z0] = pts[i], [x1, z1] = pts[i + 1]; const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2; const a = [x0 + nx, 0.02, z0 + nz], b = [x0 - nx, 0.02, z0 - nz], c = [x1 + nx, 0.02, z1 + nz], d = [x1 - nx, 0.02, z1 - nz]; pos.push(...a, ...b, ...c, ...b, ...d, ...c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const m = new THREE.Mesh(g, crackM); m.userData.noAO = true; m.userData.pts = pts; m.userData.n = pts.length - 1; LAKE.add(m); return m; }
const zig = (x0, z0, x1, z1, step, amp, seed) => { const R = rng(seed), n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / step)), p = []; for (let i = 0; i <= n; i++) { const u = i / n, dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); const o = (i === 0 || i === n) ? 0 : (R() - 0.5) * 2 * amp; p.push([x0 + dx * u - dz / l * o, z0 + dz * u + dx / l * o]); } return p; };
const CRE = [-1, 1].map((s, k) => crack(zig(-70, s * (CH - 0.12), 12, s * (CH - 0.12), 1.1, 0.22, 40 + k), 0.2));
const CR1 = crack(zig(-SLX, CH, -SLX, -CH, 0.9, 0.35, 51), 0.2), CR2 = crack(zig(SLX, -CH, SLX, CH, 0.9, 0.35, 52), 0.2);
const CR3 = [[-SLX, 3, -SLX - 4.5, 5.2], [-SLX, -2.4, -SLX - 4.2, -4.6], [SLX, 2, SLX + 4.8, 4.4], [SLX, -3.2, SLX + 4.4, -5.6], [-3, CH, -4.8, CH + 3.4], [3.5, -CH, 5.2, -CH - 3.6], [2.5, CH, 4.6, CH + 3.2], [-4, -CH, -5.8, -CH - 3.3]].map((a, i) => crack(zig(a[0], a[1], a[2], a[3], 0.7, 0.3, 60 + i), 0.14));
const showCrack = (m, a, b) => { const n = m.userData.n; const i0 = clamp(Math.floor(a * n), 0, n), i1 = clamp(Math.ceil(b * n), 0, n); m.visible = i1 > i0; m.geometry.setDrawRange(i0 * 6, (i1 - i0) * 6); };
// snow banks along the road (stop at the channel), marker poles, cones, signs
{ const R = rng(33), list = []; for (const s of [-1, 1]) for (let z = -420; z < 420; z += 2.2) { if (Math.abs(z) < CH + 2.4) continue; list.push([s * (5.4 + R() * 0.4), -0.12, z, R() * 0.3, 1.2 + R() * 0.5, 0.42 + R() * 0.22, 2.4 + R() * 1.0]); }
  const m = instanced(new THREE.SphereGeometry(1, 14, 8), STD('#f6f9fd', { roughness: 0.95 }), list); m.receiveShadow = true; LAKE.add(m); }
const poleM = STD('#2a2a2a'), flagM = STD('#ff6a1a', { side: THREE.DoubleSide, roughness: 0.7 });
for (const s of [-1, 1]) for (let z = -400; z < 400; z += 24) { if (Math.abs(z) < 40) continue; ad(cyl(0.04, 1.8, 6), poleM, s * 7.2, 0.9, z, LAKE, false); const f = ad(new THREE.PlaneGeometry(0.5, 0.32), flagM, s * 7.2 + 0.25, 1.62, z, LAKE, false); f.rotation.y = HP; }
const coneM = STD('#ff6a1a', { roughness: 0.5 }), coneW = STD('#f4f4f4', { roughness: 0.4 }), dkM = STD('#33383f', { roughness: 0.7 }), stM = STD('#a9afb8', { metalness: 0.8, roughness: 0.3 });
function cone(x, y, z, p = LAKE, s = 1) { const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); p.add(g); ad(new THREE.BoxGeometry(0.5, 0.05, 0.5), dkM, 0, 0.025, 0, g); ad(cyl(0.05, 0.72, 14, 0.2), coneM, 0, 0.39, 0, g); ad(cyl(0.12, 0.12, 14, 0.155), coneW, 0, 0.46, 0, g); return g; }
const CONES = []; for (const zz of [15.6, -15.6]) for (let x = -3.5; x <= 3.6; x += 1.4) CONES.push({ g: cone(x, 0, zz, LAKE, 1.1), x, z: zz });
const signT = canvasTex(512, 512, (g, w, h) => { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w / 2, 20); g.lineTo(w - 16, h - 140); g.lineTo(16, h - 140); g.closePath(); g.fill(); g.lineWidth = 30; g.strokeStyle = '#e11d2e'; g.lineJoin = 'round'; g.stroke();
  g.fillStyle = '#111'; g.beginPath(); g.moveTo(150, 250); g.lineTo(370, 250); g.lineTo(340, 300); g.lineTo(170, 300); g.closePath(); g.fill(); g.fillRect(220, 200, 70, 50); g.fillRect(300, 180, 22, 50); g.fillStyle = '#2f7bff'; g.fillRect(120, 305, 280, 14);
  g.fillStyle = '#ffd60a'; rrC(g, 30, h - 120, w - 60, 100, 16); g.fill(); g.fillStyle = '#111'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SHIP LANE', w / 2, h - 68, w - 90); });
for (const s of [1, -1]) { const gS = new THREE.Group(); gS.position.set(5.9 * s, 0, s * 16.8); if (s < 0) gS.rotation.y = PI; LAKE.add(gS); ad(cyl(0.06, 3.0, 8), stM, 0, 1.5, 0, gS); const p = ad(new THREE.PlaneGeometry(1.7, 1.7), STD('#fff', { map: signT, transparent: true, alphaTest: 0.5 }), 0, 2.7, 0.08, gS); }
const irT = canvasTex(1024, 512, (g, w, h) => { g.fillStyle = '#1a55b8'; rrC(g, 0, 0, w, h, 40); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 14; rrC(g, 18, 18, w - 36, h - 36, 30); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px Inter'; g.fillText('ICE ROAD', w / 2, 170, w - 80); g.font = '800 74px Inter'; g.fillText('OFFICIAL  ·  OPEN', w / 2, 330, w - 80); g.font = '700 54px Inter'; g.fillText('max 20 km/h', w / 2, 425, w - 80); });
{ const gS = new THREE.Group(); gS.position.set(6.4, 0, 72); LAKE.add(gS); for (const x of [-1.6, 1.6]) ad(cyl(0.07, 3.6, 8), stM, x, 1.8, 0, gS); ad(new THREE.PlaneGeometry(3.8, 1.9), L('#fff', { map: irT }), 0, 3.0, 0.08, gS); }
// ice-fishing tents + far shore pines + white hills
{ const cols = ['#e2453c', '#2f7bff', '#ffb01f', '#2fb36a']; [[-26, -34], [30, 46], [-34, 58], [22, -48], [44, -24]].forEach(([x, z], i) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = i; LAKE.add(g); ad(new THREE.ConeGeometry(1.4, 2.2, 4), STD(cols[i % 4], { roughness: 0.8 }), 0, 1.1, 0, g); ad(new THREE.BoxGeometry(0.7, 0.9, 0.05), dkM, 0, 0.45, 1.0, g, false); }); }
{ const R = rng(4848), pts = []; while (pts.length < 1400) { const a = R() * PI * 2, r = 190 + R() * 260, x = Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 14 || Math.abs(z) < 16) continue; pts.push([x, z, 1.2 + R() * 1.4, R()]); }
  const n = pts.length; const coneI = new THREE.InstancedMesh(new THREE.ConeGeometry(1.9, 4.0, 7), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), n * 3); const trk = new THREE.InstancedMesh(cyl(0.18, 1.4, 5, 0.26), L('#5d3f25'), n);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _c = new THREE.Color();
  pts.forEach(([x, z, s, r], i) => { _m.compose(V3(x, 0.7 * s, z), _q.identity(), V3(s, s, s)); trk.setMatrixAt(i, _m); _e.set(0, r * 6, 0); _q.setFromEuler(_e); for (let k = 0; k < 3; k++) { const sc = s * (1 - k * 0.24); _m.compose(V3(x, s * (2.4 + k * 1.55), z), _q, V3(sc, sc * 0.85, sc)); coneI.setMatrixAt(i * 3 + k, _m); coneI.setColorAt(i * 3 + k, _c.set(k === 2 ? '#e9f1f8' : (k === 1 ? '#5f8c6a' : '#2f5d3a'))); } });
  coneI.castShadow = false; trk.castShadow = false; LAKE.add(coneI); LAKE.add(trk); coneI.frustumCulled = trk.frustumCulled = false;
  const hg = new THREE.SphereGeometry(1, 32, 10, 0, PI * 2, 0, HP); const hl = []; const RH = rng(9); for (let k = 0; k < 34; k++) { const a = k / 34 * PI * 2 + RH() * 0.1, r = 640 + RH() * 220; hl.push([Math.cos(a) * r, -2, Math.sin(a) * r, 0, 90 + RH() * 120, 30 + RH() * 60, 90 + RH() * 120]); } const hm = instanced(hg, L('#e3ecf4'), hl, false); hm.frustumCulled = false; LAKE.add(hm); }

// ---------------- the icebreaker (SHIP, origin = waterline centre, bow at +x) ----------------
const SHIP = new THREE.Group(); scene.add(SHIP);
const RED_ = new THREE.Color('#c4161c'), BOT = new THREE.Color('#3a1416'), DKC = new THREE.Color('#56615d'), DKF = new THREE.Color('#646e6a');
const hw = x => x < 8 ? (x < -21 ? 5.5 - 0.06 * (x + 21) ** 2 : 5.5) : 5.5 * Math.pow(Math.max(0, 1 - Math.pow((x - 8) / 15, 1.5)), 0.75);
const dh = x => x < -5 ? DKA : 5.4 + 0.9 * clamp((x - 8) / 15) ** 2;
const kb = x => x < 12 ? -2.5 : -2.5 + 3.4 * Math.pow((x - 12) / 11, 1.6);
{ const xs = []; for (let x = -23; x <= 23.0001; x += 0.5) xs.push(+x.toFixed(3)); xs.push(-5.02, -4.98); xs.sort((a, b) => a - b);
  const PF = [[-1, -1], [-1, 0], [-0.93, 0.5], [-0.62, 0.92], [0, 1], [0.62, 0.92], [0.93, 0.5], [1, 0], [1, -1]];
  const rk = x => 0.5 * clamp((x - 6) / 12); const sec = x => PF.map(([fz, fy]) => { const w = hw(x); const y = fy < 0 ? dh(x) : fy * kb(x); return [x + rk(x) * (y - 1.0), y, fz * w]; });
  const pos = [], col = []; const quad = (a, b, c, d, cl) => { pos.push(...a, ...b, ...c, ...b, ...d, ...c); for (let k = 0; k < 6; k++) col.push(cl.r, cl.g, cl.b); };
  for (let i = 0; i < xs.length - 1; i++) { const A = sec(xs[i]), B = sec(xs[i + 1]); for (let j = 0; j < PF.length; j++) { const j2 = (j + 1) % PF.length; const cl = j === PF.length - 1 ? (xs[i] < -5 ? DKC : DKF) : ((j === 0 || j === PF.length - 2) ? RED_ : BOT); quad(A[j], A[j2], B[j], B[j2], cl); } }
  const A = sec(-23); const c0 = [-23, 0.5, 0]; for (let j = 0; j < PF.length; j++) { const j2 = (j + 1) % PF.length; pos.push(...c0, ...A[j], ...A[j2]); for (let k = 0; k < 3; k++) col.push(RED_.r, RED_.g, RED_.b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, STD('#ffffff', { vertexColors: true, roughness: 0.5, side: THREE.DoubleSide })); m.castShadow = true; m.receiveShadow = true; SHIP.add(m); }
const whM = STD('#f2f2ee', { roughness: 0.55 }), ylM = STD('#f2c230', { roughness: 0.45 }), glassM = STD('#1c2a3a', { roughness: 0.08, metalness: 0.6 }), orM = STD('#ff7a1a', { roughness: 0.5 });
// white sheer line + name on both sides
for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(33, 0.22, 0.06), whM, -6.5, DKA - 0.25, s * 5.53, SHIP, false); ad(new THREE.BoxGeometry(14.8, 0.22, 0.06), whM, 2.4, 5.15, s * 5.53, SHIP, false); }
const nameT = canvasTex(1536, 192, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = '900 150px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = '#7a0b10'; g.strokeText('ICEBREAKER', w / 2, h / 2 + 6, w - 40); g.fillStyle = '#ffffff'; g.fillText('ICEBREAKER', w / 2, h / 2 + 6, w - 40); });
for (const s of [-1, 1]) { const m = ad(new THREE.PlaneGeometry(12.6, 1.58), STD('#fff', { map: nameT, transparent: true, roughness: 0.5 }), 2.2, 3.6, s * 5.56, SHIP, false); if (s < 0) m.rotation.y = PI; }
// aft deck: bulwarks with a gap for the ramps, bollards, rope coil, crates
for (const s of [-1, 1]) { for (const [a, b] of [[-23, -16.2], [-11.8, -5]]) ad(new THREE.BoxGeometry(b - a, 0.95, 0.18), whM, (a + b) / 2, DKA + 0.47, s * (HWS - 0.05), SHIP); for (const x of [-21, -8]) ad(cyl(0.22, 0.5, 12), dkM, x, DKA + 0.25, s * 4.4, SHIP); }
ad(new THREE.BoxGeometry(0.18, 0.95, 10.4), whM, -22.9, DKA + 0.47, 0, SHIP);
{ const t = ad(new THREE.TorusGeometry(0.55, 0.22, 8, 18), STD('#d9b870', { roughness: 0.9 }), -20.2, DKA + 0.22, -2.2, SHIP); t.rotation.x = HP; ad(new THREE.BoxGeometry(1.3, 1.1, 1.3), STD('#2f7bff'), -20, DKA + 0.55, 2.4, SHIP); ad(new THREE.BoxGeometry(1.1, 0.9, 1.1), STD('#ffb01f'), -20.1, DKA + 1.55, 2.3, SHIP); }
const hatchT = canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#f2c230'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1b1d'; for (let i = -2; i < 20; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 + 48, 0); g.lineTo(i * 32 + 32, 0); g.fill(); } });
for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.4), L('#fff', { map: hatchT, ...ofs(3) })); m.rotation.x = -HP; m.position.set(-14, DKA + 0.01, s * 4.9); SHIP.add(m); }
// superstructure
ad(new THREE.BoxGeometry(12, 3.2, 8.4), whM, 1, 5.4 + 1.6, 0, SHIP); ad(new THREE.BoxGeometry(7, 2.6, 9.2), whM, 2.5, 8.6 + 1.3, 0, SHIP); ad(new THREE.BoxGeometry(7.6, 0.25, 9.8), whM, 2.5, 11.3, 0, SHIP);
const winT = canvasTex(1024, 128, (g, w, h) => { g.fillStyle = '#f2f2ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 10; i++) { g.fillStyle = '#1c2a3a'; g.fillRect(i * 102 + 8, 14, 86, h - 30); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(i * 102 + 14, 18, 22, h - 40); } });
const winM = STD('#fff', { map: winT, roughness: 0.2 });
{ const f = ad(new THREE.PlaneGeometry(9.0, 1.2), winM, 6.02, 10.2, 0, SHIP, false); f.rotation.y = HP; for (const s of [-1, 1]) { const m = ad(new THREE.PlaneGeometry(6.8, 1.2), winM, 2.5, 10.2, s * 4.62, SHIP, false); if (s < 0) m.rotation.y = PI; const m2 = ad(new THREE.PlaneGeometry(11.6, 0.9), winM, 1, 6.9, s * 4.22, SHIP, false); if (s < 0) m2.rotation.y = PI; } }
// bridge wings (floor + solid railing panel)
for (const s of [-1, 1]) { ad(new THREE.BoxGeometry(3.8, 0.2, 1.9), whM, 3.6, 8.65, s * 5.55, SHIP); ad(new THREE.BoxGeometry(3.8, 1.0, 0.1), whM, 3.6, 9.25, s * 6.45, SHIP); ad(new THREE.BoxGeometry(0.1, 1.0, 1.9), whM, 5.45, 9.25, s * 5.55, SHIP); ad(new THREE.BoxGeometry(0.1, 1.0, 1.9), whM, 1.75, 9.25, s * 5.55, SHIP); }
// funnel, mast, radar, lifeboats, horn
const FUN = new THREE.Group(); FUN.position.set(-3.4, 8.6, 0); SHIP.add(FUN); { const f = ad(cyl(1.25, 4.2, 24, 1.45), ylM, 0, 2.1, 0, FUN); f.scale.z = 1.35; const b = ad(cyl(1.27, 0.7, 24), STD('#1b1b1d'), 0, 3.9, 0, FUN); b.scale.z = 1.35; const r = ad(cyl(1.33, 0.45, 24, 1.36), STD('#c4161c'), 0, 2.4, 0, FUN); r.scale.z = 1.35; }
ad(cyl(0.12, 4.2, 8), stM, 3.6, 13.4, 0, SHIP); ad(new THREE.BoxGeometry(0.12, 0.12, 3.2), stM, 3.6, 14.3, 0, SHIP); const RAD = ad(new THREE.BoxGeometry(0.25, 0.18, 2.6), dkM, 3.6, 15.6, 0, SHIP);
const HORN = ad(new THREE.ConeGeometry(0.28, 0.9, 12, 1, true), STD('#d9dde3', { metalness: 0.8, roughness: 0.3, side: THREE.DoubleSide }), 5.6, 12.0, 0, SHIP); HORN.rotation.z = -HP;
for (const s of [-1, 1]) { const lb = ad(new THREE.CapsuleGeometry(0.75, 3.2, 6, 14), orM, -1.6, 7.4, s * 4.95, SHIP); lb.rotation.z = HP; }
for (const s of [-1, 1]) { ad(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: s > 0 ? '#2bd94a' : '#ff2b1a', toneMapped: false }), 5.2, 10.95, s * 4.7, SHIP, false); }
// ramps: hinged plates at the aft deck edge (stowed upright and telescoped, lowered = rotation.x 0.38)
const RAMPS = [1, -1].map(s => { const piv = new THREE.Group(); piv.position.set(-14, DKA, s * HWS); if (s < 0) piv.rotation.y = PI; SHIP.add(piv); const r = new THREE.Group(); piv.add(r);
  const chev = canvasTex(256, 512, (g, w, h) => { g.fillStyle = '#5e6266'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = 0; y < h; y += 24) g.fillRect(0, y, w, 5); g.fillStyle = '#f2c230'; g.fillRect(0, 0, 22, h); g.fillRect(w - 22, 0, 22, h); }, false);
  ad(new THREE.BoxGeometry(3.6, 0.2, 8.62), [stM, stM, STD('#fff', { map: chev, roughness: 0.7 }), dkM, stM, stM], 0, -0.1, 4.31, r); for (const x of [-1.85, 1.85]) ad(new THREE.BoxGeometry(0.12, 0.35, 8.62), ylM, x, 0.1, 4.31, r); return { piv, r, s }; });
const TH_R = Math.atan2(DKA, ZRAMP - HWS);
// sprites
const puffT = canvasTex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.75)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
const spr = (col, s, p, op = 0.85, add = false) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffT, color: col, transparent: true, depthWrite: false, opacity: op, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending })); m.scale.setScalar(s); m.userData.noAO = true; p.add(m); return m; };
const SMK = []; for (let i = 0; i < 8; i++) SMK.push(spr('#8d8f94', 1, scene, 0.5));
const SPRAY = []; for (let i = 0; i < 22; i++) SPRAY.push(spr('#f4f9ff', 1, scene, 0.8));
const HSTM = []; for (let i = 0; i < 6; i++) HSTM.push(spr('#ffffff', 0.6, scene, 0));

// ---------------- harbour set (wrong branch end), local frame: quay wall at x = 0, quay top 1.4 at x > 0 ----------------
const QY = 1.4, PLX = 9, PLY = QY + 0.8;
{ const H_ = HARB; iceBox(-400, 0, 12, 300, H_); iceBox(-400, 0, -300, -12, H_);
  const w = plane(-400, 0, -12.5, 12.5, waterM, -0.25, 14); w.userData.noAO = true; H_.add(w);
  const fl = []; const R = rng(77); for (let i = 0; i < 70; i++) { const x = -18 - R() * 150, z = (R() - 0.5) * 21; fl.push([x, -0.2, z, R() * 6, 1.8 + R() * 1.6, 1, 1.4 + R() * 1.4]); } const fm = instanced(floeG, [edgeM, edgeM, snowM, edgeM, edgeM, edgeM], fl); H_.add(fm);
  const qm = STD('#b9b4aa', { roughness: 0.9 }); ad(new THREE.BoxGeometry(160, QY + 3, 200), [qm, qm, snowM, qm, qm, qm], 80, (QY - 3) / 2, 0, H_); ad(new THREE.BoxGeometry(0.5, 0.25, 200), STD('#f2c230'), 0.3, QY + 0.12, 0, H_, false);
  for (let z = -40; z <= 40; z += 8) if (Math.abs(z) > 3) ad(cyl(0.25, 0.6, 12), dkM, 1.2, QY + 0.3, z, H_);
  // houses behind the square
  const hc = ['#e26d5a', '#f2c46b', '#7fb2d9', '#9ccf8f', '#e8e2d2', '#c98bc2', '#f29c52']; const wT = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c3e52'; for (const x of [40, 150]) for (const y of [40, 150]) g.fillRect(x, y, 66, 74); g.fillStyle = '#ffe3a3'; g.fillRect(48, 48, 22, 26); });
  for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(-6 + i * 6.6, QY, 26 + (i % 2) * 1.5); H_.add(g); const ht = 7 + (i * 3) % 4; const bm = L(hc[i % 7]); ad(new THREE.BoxGeometry(6.2, ht, 6), bm, 0, ht / 2, 0, g);
    const f = ad(new THREE.PlaneGeometry(5.2, ht - 1.5), L('#fff', { map: wT, transparent: true, opacity: 0.95, ...ofs(1) }), 0, ht / 2, -3.02, g, false); f.rotation.y = PI; f.material.color.set(hc[i % 7]).lerp(new THREE.Color('#ffffff'), 0.4);
    const sh = new THREE.Shape(); sh.moveTo(-3.4, 0); sh.lineTo(3.4, 0); sh.lineTo(0, 2.8); sh.closePath(); const rg = new THREE.ExtrudeGeometry(sh, { depth: 6.4, bevelEnabled: false }); rg.translate(0, 0, -3.2); const rf = ad(rg, L('#f4f7fb'), 0, ht, 0, g); }
  // plinths + ice sculptures
  const iceM = new THREE.MeshPhysicalMaterial({ color: '#bfe6f7', roughness: 0.12, metalness: 0, transparent: true, opacity: 0.72, clearcoat: 1, clearcoatRoughness: 0.1 });
  const plM = L('#e9e4da'); ad(new THREE.BoxGeometry(5.6, 0.8, 3.2), plM, PLX, QY + 0.4, 0, H_);
  for (const [x, z] of [[4.4, 6.2], [13.6, 6.2]]) ad(new THREE.BoxGeometry(2.6, 0.8, 2.6), plM, x, QY + 0.4, z, H_);
  { const g = new THREE.Group(); g.position.set(4.4, PLY, 6.2); H_.add(g); ad(new THREE.BoxGeometry(1.8, 1.6, 1.8), iceM, 0, 0.8, 0, g); for (const [x, z] of [[-0.8, -0.8], [0.8, -0.8], [-0.8, 0.8], [0.8, 0.8]]) { ad(cyl(0.32, 2.6, 12), iceM, x, 1.3, z, g); ad(new THREE.ConeGeometry(0.42, 0.9, 12), iceM, x, 3.05, z, g); } ad(cyl(0.45, 3.2, 14), iceM, 0, 1.6, 0, g); ad(new THREE.ConeGeometry(0.6, 1.2, 14), iceM, 0, 3.8, 0, g); }
  { const sh = new THREE.Shape(); for (let i = 0; i <= 40; i++) { const a = i / 40 * PI * 2, x = 16 * Math.sin(a) ** 3, y = 13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a); i ? sh.lineTo(x / 16, y / 16) : sh.moveTo(x / 16, y / 16); } const g = new THREE.ExtrudeGeometry(sh, { depth: 0.5, bevelEnabled: true, bevelSize: 0.12, bevelThickness: 0.12, bevelSegments: 3 }); g.translate(0, 0, -0.25); const m = ad(g, iceM, 13.6, PLY + 1.6, 6.2, H_); m.scale.setScalar(1.5); }
  // banner between two poles behind the car
  const bT = canvasTex(1024, 256, (g, w, h) => { g.fillStyle = '#1565c0'; rrC(g, 0, 0, w, h, 30); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 10; rrC(g, 12, 12, w - 24, h - 24, 22); g.stroke(); g.fillStyle = '#fff'; g.font = '900 92px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ICE SCULPTURE', w / 2, 92, w - 60); g.fillStyle = '#ffd60a'; g.fillText('CONTEST', w / 2, 184, w - 60); });
  for (const x of [4.6, 13.4]) ad(cyl(0.09, 7.6, 10), stM, x, QY + 3.8, 9.2, H_); const bn = ad(new THREE.PlaneGeometry(8.6, 2.15), L('#fff', { map: bT, side: THREE.FrontSide }), PLX, QY + 6.2, 9.15, H_, false); bn.rotation.y = PI;
  // prize sign leaning on the plinth (faces -z, the camera)
  const pT = canvasTex(1024, 300, (g, w, h) => { g.fillStyle = '#ffd34a'; rrC(g, 0, 0, w, h, 30); g.fill(); g.strokeStyle = '#8a5a00'; g.lineWidth = 12; rrC(g, 14, 14, w - 28, h - 28, 22); g.stroke(); g.fillStyle = '#3b250c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 104px Inter'; g.fillText('1st PRIZE:', w / 2, 100, w - 70); g.font = '900 96px Inter'; g.fillText('FROZEN CAR', w / 2, 210, w - 70); });
  const ps = ad(new THREE.PlaneGeometry(3.0, 0.88), STD('#fff', { map: pT, roughness: 0.5 }), PLX, QY + 0.42, -1.63, H_, false); ps.rotation.y = PI; HARB.userData.prize = ps; }
// ice block around the frozen car + rosette
const ICEB = new THREE.Group(); scene.add(ICEB); { const m = new THREE.MeshPhysicalMaterial({ color: '#9fdcf5', roughness: 0.1, transparent: true, opacity: 0.24, clearcoat: 0.5, clearcoatRoughness: 0.1, depthWrite: false }); const b = ad(new THREE.BoxGeometry(2.7, 2.15, 5.3), m, 0, 1.07, 0, ICEB, false); b.userData.noAO = true; b.renderOrder = 3;
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(b.geometry), new THREE.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.8 })); e.position.copy(b.position); ICEB.add(e);
  for (let i = 0; i < 7; i++) { const c = ad(new THREE.ConeGeometry(0.07, 0.45 + hash(i) * 0.4, 6), m, -1.0 + i * 0.33, 0.0, -2.66, ICEB, false); c.rotation.x = PI; c.position.y = 2.15 - 0.25; c.userData.noAO = true; } }
const ROS = new THREE.Group(); scene.add(ROS); { const rT = canvasTex(256, 256, (g, w, h) => { for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; g.fillStyle = i % 2 ? '#1f5fd0' : '#2f7bff'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 124, a, a + PI / 12 + 0.02); g.fill(); } g.fillStyle = '#ffd34a'; g.beginPath(); g.arc(128, 128, 70, 0, 7); g.fill(); g.fillStyle = '#3b250c'; g.font = '900 72px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1st', 128, 134); });
  const d = new THREE.Mesh(new THREE.CircleGeometry(0.55, 32), STD('#fff', { map: rT, roughness: 0.6, side: THREE.DoubleSide })); ROS.add(d); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.8), STD('#1f5fd0', { side: THREE.DoubleSide })); t.position.set(s * 0.17, -0.65, -0.01); t.rotation.z = s * 0.2; ROS.add(t); } }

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
const HSLAB = new THREE.Group(); HARB.add(HSLAB); { iceBox(-SLX, SLX, -CH * 0.94, CH * 0.94, HSLAB).castShadow = false; const r = plane(-4.2, 4.2, -CH * 0.94, CH * 0.94, roadM, 0.012, 1); const uv = r.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (uv.getX(i) + 4.2) / 8.4, uv.getY(i) / 9); HSLAB.add(r); }
// captain: navy coat, gold buttons, white beard + moustache, red woolly hat (separate group, it gets thrown)
const CAPT = makePerson({ skin: SKN[0], shirt: '#1e2a44', pants: '#1e2a44', hair: '#e8e8ee', brow: '#d0d0d8', tache: true, buttons: true, fat: 1.2, seed: 7, s: 1.05 });
{ const bd = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 14), STD('#f4f4f6', { roughness: 0.9 })); bd.position.set(0, -0.2, 0.16); bd.scale.set(1.05, 0.9, 0.75); bd.castShadow = true; CAPT.head.add(bd); CAPT.smile.position.y = -0.1; CAPT.oh.position.y = -0.12; CAPT.oh.position.z = 0.33; CAPT.smile.position.z = 0.33; }
const HAT = new THREE.Group(); scene.add(HAT); { const c = STD('#d91e2a', { roughness: 0.95 }); const q = new THREE.Mesh(new THREE.SphereGeometry(0.37, 22, 12, 0, PI * 2, 0, PI * 0.5), c); q.scale.y = 1.15; q.castShadow = true; HAT.add(q); const rim = new THREE.Mesh(cyl(0.375, 0.14, 22), STD('#b5141f', { roughness: 0.95 })); rim.position.y = 0.05; HAT.add(rim); const pp = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), STD('#ffffff', { roughness: 1 })); pp.position.y = 0.47; pp.castShadow = true; HAT.add(pp); }
const CREW = [1, -1].map((s, i) => { const u = makePerson({ skin: SKN[2 + i * 2], shirt: '#ff7a1a', pants: '#ff7a1a', hair: '#2a1a10', seed: 21 + i * 9, s: 1.0, beanie: '#1e2a44' }); return u; });
const SKAT = [[-3.2, -12.0, '#e2453c', '#2f7bff', 0], [3.4, -12.8, '#2fb36a', '#ffffff', 1], [-4.6, -9.8, '#ffb01f', '#e2453c', 2], [4.9, -10.2, '#8e4ec6', '#ffd21f', 3], [-2.8, -15.2, '#2f9ad6', '#ff7aa8', 4]].map(([x, z, sh, bn, i]) => ({ x, z, i, u: makePerson({ skin: SKN[i % 6], shirt: sh, pants: '#2b2b33', hair: ['#b5512a', '#1c1c22', '#e0b040', '#2a1a10', '#6a3a1c'][i], hairStyle: i % 2 ? 'long' : null, seed: 31 + i * 5, s: i === 4 ? 0.8 : 1.0, beanie: bn }) }));
const CROWD = [{ skin: SKN[4], shirt: '#ffb01f', pants: '#2f4a70', hair: '#b5512a', hairStyle: 'long', seed: 41, beanie: '#2f7bff' }, { skin: SKN[3], shirt: '#2fb36a', pants: '#39435a', hair: '#1c1c22', glasses: true, seed: 42, s: 1.08, beanie: '#e2453c' }, { skin: SKN[1], shirt: '#8e4ec6', pants: '#f1e6c8', hair: '#d9d9e0', hairStyle: 'bun', seed: 43, s: 0.95 }, { skin: SKN[5], shirt: '#e2453c', pants: '#2b2b33', hair: '#2a1a10', seed: 44, s: 0.8, beanie: '#ffd21f' }].map(makePerson);
const CRP = [[5.2, 2.6, 2.4], [12.9, 2.4, -2.5], [4.9, -0.6, 1.9], [13.1, -0.9, -2.0]];
const JUDGE = makePerson({ skin: SKN[1], shirt: '#2a2f4a', pants: '#20232e', hair: '#5a4030', tie: '#b3121e', seed: 49, s: 1.0 });
const CARD = new THREE.Group(); { const cT = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; g.lineWidth = 8; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#e11d2e'; g.font = '900 140px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10', w / 2, h / 2 + 8); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.52), L('#fff', { map: cT, side: THREE.DoubleSide })); CARD.add(m); JUDGE.arms[1].add(CARD); CARD.position.set(0, -0.72, 0.08); CARD.rotation.set(-HP, 0, PI); }
for (const u of [CAPT, ...CREW, JUDGE, ...CROWD, ...SKAT.map(s => s.u)]) { u.tick.visible = u.tick2.visible = false; }

// ---------------- hero ----------------
const hero = makeCar('#f5b800'); const HB = hero.userData.bodyG; Object.assign(hero.userData.body, { envMapIntensity: 0.5, metalness: 0.08, roughness: 0.42, clearcoat: 0.6, clearcoatRoughness: 0.2 });
const BODY0 = hero.userData.body.color.clone(), ICY = new THREE.Color('#d9f1fb');
const HZS = [[-0.82, 0.78, -2.45], [0.82, 0.78, -2.45], [-0.82, 0.86, 2.4], [0.82, 0.86, 2.4], [-1.1, 1.04, -0.75], [1.1, 1.04, -0.75]].map(p => { const s = spr('#ffae1a', 0.6, HB, 0.85); s.position.set(...p); return s; });
const HLF = [-0.6, 0.6].map(x => { const s = spr('#fff6d0', 2.4, HB, 0.9, true); s.position.set(x, 0.76, -2.5); return s; });
const PUF = []; for (let i = 0; i < 8; i++) PUF.push(spr('#f4f8fc', 0.5, scene, 0.7));

// ---------------- bursts ----------------
const BURSTS = makeBursts([
  { p: [0, 0.2, 0], t0: tBreaks + 0.08, n: 30, col: '#e8f6ff', size: 1.3, spread: 8, up: 2.2, life: 1.0, op: 0.85 },
  { p: [PX - 0.5, QY + 0.4, 0], t0: tHarb, n: 22, col: '#eef6ff', size: 1.4, spread: 5, up: 2.4, life: 0.9, op: 0.8 },
  { p: [PX + PLX, PLY + 1.2, 0], t0: tFrozen, n: 26, col: '#dff4ff', size: 0.9, spread: 3.2, up: 2.0, life: 1.0, op: 0.9 },
  { p: [PX + PLX, PLY + 2.4, 0], t0: tFirst + 0.1, n: 30, col: '#ffd34a', size: 0.35, spread: 3.0, up: 2.6, life: 1.2, op: 1 },
  { p: [0, 1.0, -14.2], t0: tDown + 0.55, n: 16, col: '#f4f9ff', size: 0.9, spread: 2.4, up: 0.8, life: 0.8, op: 0.8 },
  { p: [0, 1.6, ZE], t0: tHat + 0.12, n: 18, col: '#ffffff', size: 0.35, spread: 1.6, up: 1.4, life: 0.8, op: 1 },
]);

// ---------------- camera ----------------
let HPOS = V3(), SHX = 0, BOWW = V3(), SLP = V3();
const A = (p, l, fov = 44) => () => [V3(...p), V3(...l), fov];
const Hh = (p, l, fov = 44) => () => [HPOS.clone().add(V3(...p)), HPOS.clone().add(V3(...l)), fov];
const HS = (p, l, fov = 44) => () => [V3(SHX + p[0], p[1], p[2]), V3(SHX + l[0], l[1], l[2]), fov];
const SL = (p, l, fov = 44) => () => [SLP.clone().add(V3(...p)), SLP.clone().add(V3(...l)), fov];
const PR = (p, l, fov = 44) => A([p[0] + PX, p[1], p[2]], [l[0] + PX, l[1], l[2]], fov);
const LN = (bk, up, fov = 42) => () => { const d = V3(HPOS.x - BOWW.x, 0, HPOS.z - BOWW.z).normalize(); return [HPOS.clone().addScaledVector(d, bk).add(V3(0, up, 0)), BOWW.clone().add(V3(0, 3.5, 0)), fov]; };
const LB = (p, fov = 30) => () => [V3(...p), BOWW.clone().add(V3(-6, 5, 0)), fov];
const cut = (t0, f) => [[t0, f, 'cut'], [t0 + 0.04, f]];
const camKeys = [
  [0.0, Hh([-7, 10, 25], [0, 0.6, -22], 44)], [tIceR - 0.34, Hh([-6.2, 9.4, 23], [0, 0.6, -22], 44)],
  ...cut(tIceR - 0.3, Hh([2.0, 3.6, 12.5], [0, 1.2, -10], 44)), [tHorn - 0.4, Hh([1.8, 3.4, 11.8], [0, 1.2, -10], 44)],
  ...cut(tHorn - 0.36, LN(14, 4.4, 40)), [tIB - 0.1, LN(13.4, 4.3, 40)],
  ...cut(tIB - 0.06, HS([72, 4.0, 27], [13, 5.0, 0], 34)), [tComing - 0.06, HS([70, 4.0, 26], [13, 5.0, 0], 34)],
  ...cut(tComing - 0.02, LN(36, 12, 40)), [tAndH - 0.06, LN(34, 11.5, 40)],
  ...cut(tAndH - 0.02, LB([6.5, 1.9, 15.5], 30)), [tWhat - 0.14, LB([6.5, 1.9, 15], 30)],
  ...cut(tWhat - 0.1, LN(13, 4.4, 42)), [tGet - 0.3, LN(12, 4.0, 42)],
  ...cut(tGet - 0.26, Hh([3.2, 3.6, 12], [-2, 1.0, -12], 44)), [tBut - 0.1, Hh([3.0, 3.4, 11.4], [-2, 1.0, -12], 44)],
  ...cut(tBut - 0.06, A([24, 9.5, 12], [-20, 0, -1], 44)), [tCr1 - 0.3, A([23, 9.2, 11.5], [-20, 0, -1], 44)],
  ...cut(tCr1 - 0.26, A([10, 14, 15.5], [0, 0, 0.5], 44)), [tPush - 0.4, A([9.2, 13.2, 14.4], [0, 0, 0.5], 44)],
  ...cut(tPush - 0.36, SL([17, 5, 7], [-6, 2.2, 0], 44)), [tAll - 0.06, SL([16, 4.8, 6.5], [-6, 2.2, 0], 44)],
  ...cut(tAll - 0.02, PR([25, 8.5, -13], [-12, 1.5, 0], 42)), [tAnd3 - 0.06, PR([24, 8.2, -12.4], [-10, 1.5, 0], 42)],
  ...cut(tAnd3 - 0.02, PR([9.6, 4.6, -15.5], [9, 4.2, 2], 44)), [tFirst, PR([9.6, 4.4, -13], [9, 4.0, 2], 44)], [tRew0, PR([9.6, 4.3, -12.2], [9, 4.0, 2], 44)],
  ...cut(tRew1, Hh([2.4, 4.4, 11.5], [0, 1.2, -7], 44)), [tHB - 0.06, Hh([2.2, 4.2, 11], [0, 1.2, -7], 44)],
  ...cut(tHB - 0.02, Hh([-4.2, 2.8, 9.5], [0.5, 1.1, -4], 44)), [R3 - 0.04, Hh([-4.0, 2.7, 9.1], [0.5, 1.1, -4], 44)],
  ...cut(R3, A([-2.5, 7.5, 43], [-5, 6.2, 0], 44)), [tRight3, A([-2.2, 7.5, 42.4], [0, 6.2, 0], 44)], [R4 - 0.04, A([-2.0, 7.5, 42], [3, 6.3, 0], 44)],
  ...cut(R4, A([1.6, 2.3, 13.6], [0, 1.1, 22], 40)), [tCapt - 0.08, A([1.6, 2.3, 13.9], [0, 1.1, 22], 40)],
  ...cut(tCapt - 0.04, HS([3.4, 10.2, 15], [3.4, 9.9, 5.8], 34)), [tAnd4 - 0.08, HS([3.4, 10.1, 14.6], [3.4, 9.9, 5.8], 34)],
  ...cut(tAnd4 - 0.04, A([7, 15, 54], [4, 4, 0], 42)), [R5 - 0.04, A([6.6, 14.4, 52], [4, 4, 0], 42)],
  ...cut(R5, A([6, 7, 44], [-1.5, 3, 8], 40)), [tUp - 0.3, A([5.8, 6.9, 43.4], [-1.5, 3, 8], 40)],
  ...cut(tUp - 0.26, Hh([-16, 7.5, 3], [0, 1.5, -2], 44)), [tDown - 0.1, Hh([-15.5, 7.2, 2.5], [0, 1.5, -2], 44)],
  ...cut(tDown - 0.06, A([1.5, 3.4, -39], [0, 2.6, -9], 38)), [tThrows - 0.3, A([1.5, 3.3, -38], [0, 2.6, -9], 38)],
  ...cut(tThrows - 0.26, HS([3.4, 10.0, -15], [3.4, 9.9, -5.8], 34)), [tWoolly - 0.1, HS([3.4, 10.0, -14.6], [3.4, 9.9, -5.8], 34)],
  ...cut(tWoolly - 0.06, A([1.6, 2.5, -29.5], [0.2, 3.3, -10], 44)), [tOutro, A([1.6, 2.45, -28.8], [0.2, 3.3, -10], 44)], [TOTAL, A([1.5, 2.4, -28], [0.2, 3.3, -10], 44)],
];
for (let i = 1; i < camKeys.length; i++) if (camKeys[i][0] < camKeys[i - 1][0]) console.warn('camKeys out of order at', i, camKeys[i][0], camKeys[i - 1][0]);
function cam(t) { let i = 0; while (i < camKeys.length - 1 && camKeys[i + 1][0] <= t) i++; const a = camKeys[i], b = camKeys[Math.min(i + 1, camKeys.length - 1)]; const Aa = a[1](t), B = b[1](t); const v = clamp((t - a[0]) / Math.max(1e-6, b[0] - a[0])); const u = (b === a || b[2] === 'cut') ? 0 : ease(v); return { p: Aa[0].lerp(B[0], u), l: Aa[1].lerp(B[1], u), fov: lerp(Aa[2], B[2], u) }; }
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 }); sun.shadow.camera.updateProjectionMatrix();

// ---------------- update ----------------
let screen = {}; const HW_ = (x, y, z) => V3(x, y, z).applyMatrix4(hero.matrixWorld);
function update(t) {
  gt = t; const right = isRight(t), harb = !right && t >= tAll - 0.04;
  LAKE.visible = !harb; HARB.visible = harb;
  // ship
  const xl = right ? xsR(t) : (harb ? xsH(t) : xsW(t)); SHX = harb ? PX + xl : xl; const moving = right ? (t < tStops + 0.2) : !harb || t < tHarb;
  const stopK = right ? Math.exp(-Math.max(0, t - tStops - 0.2) * 1.6) * (t > tStops ? 1 : 0) : 0;
  SHIP.position.set(SHX, 0.04 * Math.sin(t * 1.1), 0); SHIP.rotation.set(0.006 * Math.sin(t * 0.8), 0, 0.012 * stopK * Math.sin((t - tStops) * 4) + (moving ? 0.004 * Math.sin(t * 2.3) : 0)); SHIP.updateMatrixWorld(true);
  const bowX = SHX + 23; BOWW.set(bowX, 0, 0); RAD.rotation.y = t * 2.2;
  // ramps
  const rl = right ? ease(clamp((t - tLowers + 0.05) / (tRamps + 0.15 - tLowers))) : 0; RAMPS.forEach(o => { o.r.rotation.x = lerp(-HP, TH_R, rl); o.r.scale.z = lerp(0.5, 1, rl); });
  // ice: strips, slab, floes, cracks (lake)
  let slabX = 0, slabY = 0, slabYaw = 0, slabRoll = 0, broken = !right && t > tBreaks + 0.05;
  if (!harb) {
    if (right) { setStrip(0, bowX, 420); setStrip(1, 0, 0); SLAB.visible = false; }
    else { const drift = broken ? 0.9 * easeOut(clamp((t - tBreaks) / 1.6)) : 0; slabX = Math.max(drift, bowX + SLX + 0.3); const pushed = bowX + SLX + 0.3 > drift;
      slabY = broken ? -0.07 + 0.04 * Math.sin(t * 2.4) : 0; slabYaw = -0.32 * ramp(t, tPush, tAll); slabRoll = broken ? 0.02 * Math.sin(t * 1.9) + (pushed ? 0.03 : 0) : 0;
      setStrip(0, bowX, Math.max(bowX, -SLX)); setStrip(1, Math.max(SLX, slabX + SLX + 0.25), 420); SLAB.visible = true; }
    SLAB.position.set(slabX, slabY, 0); SLAB.rotation.set(0, slabYaw, slabRoll); const sk = broken ? 0.94 : 1; SLAB.userData.box.scale.z = 2 * CH * sk; SLAB.scale.set(broken ? 0.96 : 1, 1, 1); SLAB.updateMatrixWorld(true);
    updFloes(bowX, t);
    const on = !right && t > tCr0 - 0.05; const front = !on ? 0 : clamp((t - tCr0) / (tCr1 - 0.05 - tCr0)); const x0 = bowX, xf = lerp(bowX, 12, front);
    CRE.forEach(m => { if (!on) { m.visible = false; return; } const a = clamp((x0 + 70) / 82), b = clamp((Math.min(xf, broken ? -SLX : 99) + 70) / 82); showCrack(m, a, b); });
    showCrack(CR1, 0, broken ? 0 : clamp((t - tCr1) / 0.2) * (right ? 0 : 1)); showCrack(CR2, 0, broken ? 0 : clamp((t - tCr2) / 0.2) * (right ? 0 : 1)); CR3.forEach(m => showCrack(m, 0, (right || t > tPush) ? 0 : clamp((t - tCr3) / 0.3)));
  }
  // hero pose
  let hp = V3(), hq = new THREE.Quaternion(), roll = 0, pitch = 0, yaw = 0, squash = 1; const SLABTOP = 0;
  if (right) { if (t < tGo) { hp.set(0, 0, ZRr(t)); } else { const s = sPath(t); const [zc] = pathAt(s), [, yf] = pathAt(s + 1.38), [, yb] = pathAt(s - 1.38); hp.set(0, (yf + yb) / 2, zc); pitch = Math.atan2(yf - yb, 2.76); } }
  else if (!harb) { if (t < tBreaks) hp.set(0, 0, ZW(t)); else { hp.copy(SLAB.localToWorld(V3(0, SLABTOP, ZW(t) - 0))); yaw = slabYaw + 0.75 * ramp(t, tPush + 0.2, tAll) + 0.05 * Math.sin(t * 3) * ramp(t, tPush, tPush + 0.5); roll = slabRoll; } if (t > tFloor + 0.2 && t < tCr1) yaw += 0.07 * Math.sin((t - tFloor) * 5.5) * ramp(t, tFloor + 0.2, tFloor + 0.8); }
  else { // harbour: slab pushed to the quay, hop onto the plinth, frozen
    const bl = xl + 23; const sx = bl + SLX + 0.3; const slabP = V3(PX + sx, -0.07, 0); const yawS = -0.32 + 0.75; HSLAB.position.set(sx, -0.07 + 0.03 * Math.sin(t * 2.4), 0); HSLAB.rotation.set(0, -0.32, 0.02 * Math.sin(t * 1.9));
    const u = clamp((t - tHarb - 0.05) / 0.7); if (u <= 0) { hp.copy(slabP); yaw = yawS; } else { const pl = V3(PX + PLX, PLY, 0); hp.copy(slabP).lerp(pl, easeOut(u)); hp.y = lerp(slabP.y, PLY, u) + 5.5 * Math.sin(PI * u); roll = -2 * PI * ease(u); yaw = lerp(yawS, 0.45, u); if (u >= 1) { const ls = shakeAt(t, tHarb + 0.75, 1, 0.45); squash = 1 - 0.18 * ls; } }
    SLAB.visible = false; }
  hero.position.copy(hp); hero.rotation.set(pitch, yaw, roll, 'YXZ'); HB.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
  const idle = (t < tHorn || (right && t > tLane && t < tGo)) ? 0.008 * Math.sin(t * 40) : 0; HB.position.y = idle + (!right && !harb && t > tFloor && t < tCr1 ? 0.025 * Math.sin(t * 38) : 0); HB.rotation.x = !right && t > tCr1 - 0.3 && t < tStopW + 0.2 ? 0.05 * Math.sin(PI * clamp((t - tCr1 + 0.3) / (tStopW - tCr1 + 0.5))) : 0;
  hero.updateMatrixWorld(true); HPOS.copy(hero.position); SLP.copy(harb ? HSLAB.getWorldPosition(V3()) : SLAB.position); const cc = cam(t);
  hero.userData.wheels.forEach(w => w.rotation.x = -(right ? (t < tGo ? -ZRr(t) : sPath(t)) : -ZW(Math.min(t, tBreaks))) / 0.34 - (!right && t > tFloor + 0.2 && t < tCr1 ? (t - tFloor) * 40 : 0));
  // icy paint + ice block (harbour)
  const fz = harb ? ramp(t, tFrozen - 0.05, tFrozen + 0.4) : 0; hero.userData.body.color.copy(BODY0).lerp(ICY, 0.5 * fz);
  ICEB.visible = fz > 0.01; if (ICEB.visible) { ICEB.position.copy(hero.position); ICEB.rotation.set(0, yaw, 0); const k = back(clamp((t - tFrozen + 0.05) / 0.45)); ICEB.scale.set(Math.max(0.01, k), Math.max(0.01, k), Math.max(0.01, k)); }
  ROS.visible = harb && t > tFirst; if (ROS.visible) { const fp = V3(0, 1.25, -2.7).applyAxisAngle(V3(0, 1, 0), yaw).add(hero.position); ROS.position.copy(fp); ROS.rotation.set(0, yaw + PI, 0); const k = back(clamp((t - tFirst - 0.05) / 0.35)); ROS.scale.setScalar(Math.max(0.01, k) * 1.2); }
  // lights
  const hz = right && t > tHaz && t < tGo && ((t - tHaz) % 0.8) < 0.45; HZS.forEach(s => s.visible = hz); hero.userData.bl.L.emissiveIntensity = hero.userData.bl.R.emissiveIntensity = hz ? 2.5 : 0;
  const fl = right && ((t > tFlash && t < tFlash + 0.16) || (t > tFlash + 0.3 && t < tFlash + 0.46)); HLF.forEach(s => s.visible = fl); hero.userData.hl.emissiveIntensity = fl ? 3 : 0.6;
  hero.userData.tl.emissiveIntensity = (right && t > tStop && t < tGo) || (!right && t > tCr1 - 0.3 && t < tStopW + 0.3) ? 1.6 : 0.35;
  // wheelspin snow / skid puffs
  PUF.forEach((s, i) => { const spin = !right && !harb && t > tFloor + 0.1 && t < tCr1, skid = !right && t > tCr1 - 0.3 && t < tStopW + 0.2; s.visible = spin || skid; if (!s.visible) return; const a = (t * 2.6 + i / 8) % 1; const side = i % 2 ? 0.85 : -0.85; s.position.copy(HW_(side, 0.25 + a * 0.7, (spin ? 1.5 : -1.3) + a * (spin ? 2.2 : -1.5))); s.scale.setScalar(0.4 + a * 1.4); s.material.opacity = 0.75 * (1 - a); });
  // funnel smoke, bow spray, horn steam
  SMK.forEach((s, i) => { const a = (t * 0.55 + i / 8) % 1; s.position.copy(V3(SHX - 3.4 - a * 6, 13.2 + a * 6.5, 0.4 * Math.sin(i * 2.1))); s.scale.setScalar(1.2 + a * 3.5); s.material.opacity = 0.45 * (1 - a) * Math.min(1, a * 6); });
  const spv = moving && !(harb && t > tHarb + 0.3) ? 1 : (right ? 0.2 * Math.max(0, 1 - (t - tStops) / 1.5) : 0);
  SPRAY.forEach((s, i) => { const a = (t * 1.3 + i / 22) % 1, sg = i % 2 ? 1 : -1, r = hash(i * 7); s.visible = spv > 0.01; if (!s.visible) return; s.position.set(bowX - 1.5 - a * 4 - r * 2, 0.4 + 3.2 * Math.sin(PI * a) * (0.6 + r * 0.6), sg * (1.5 + a * 3.6 + r)); s.scale.setScalar(0.9 + a * 2.2); s.material.opacity = 0.8 * (1 - a) * spv * clamp((s.position.distanceTo(cc.p) - 6) / 10); });
  const hornOn = (!right && t > tHorn - 0.1 && t < tHorn + 1.2) || (!right && t > tNot - 0.3 && t < tNot + 0.9) || (right && ((t > tToot1 && t < tToot1 + 0.45) || (t > tToot2 && t < tToot2 + 0.5)));
  HSTM.forEach((s, i) => { const a = (t * 2.4 + i / 6) % 1; s.visible = hornOn; if (hornOn) { s.position.copy(V3(SHX + 6.1 + a * 1.8, 12.0 + a * 2.2, 0)); s.scale.setScalar(0.5 + a * 1.6); s.material.opacity = 0.8 * (1 - a); } });
  // captain on the bridge wing (+z side first, -z side after crossing)
  const wingS = right && t > tDeck ? -1 : 1; CAPT.g.visible = !harb; if (CAPT.g.visible) { const p = SHIP.localToWorld(V3(3.4, 8.75, wingS * 5.75)); const sees = right && t > tSees - 0.15; const wave = right && t > tSees + 0.1 && t < tAnd4 + 0.4; const thr = right ? clamp((t - tThrows + 0.25) / 0.5) : 0;
    const o = { pos: p, yaw: wingS > 0 ? 0 : PI, armL: [0.25, 0.1], armR: [0.25, 0.1], mood: 'happy', nod: 0.05 };
    if (!right && t > tCr0) o.mood = 'shock';
    if (right && t > tCapt - 0.2 && t < tSees + 0.1) { o.mood = 'shock'; o.look = -0.2; }
    if (wave) { o.armR = [2.4 + 0.35 * Math.sin((t - tSees) * 11), 0.3]; o.mood = 'happy'; }
    if (right && t > tStops && t < tDeck) { o.armL = [0.4 + 0.3 * Math.sin(t * 4), 1.2]; }
    if (right && t > tDeck) { const up = thr; o.armR = [0.4 + 2.6 * Math.sin(PI * up * 0.9), 1.2 - 0.8 * up]; o.mood = 'happy'; if (t > tHat + 0.2) { o.armL = [2.6 + 0.3 * Math.sin(t * 10), 0.2]; o.armR = [2.6 - 0.3 * Math.sin(t * 10), 0.2]; } }
    pose(CAPT, o); }
  // the hat: on the captain's head, thrown in an arc, lands on your roof
  { const tA = tThrows + 0.2, tB = tHat + 0.12; CAPT.head.updateMatrixWorld(true); const head = CAPT.head.localToWorld(V3(0, 0.12, -0.02)); const roof = HW_(0, 1.49, 0.25);
    if (harb) HAT.visible = false; else { HAT.visible = true; if (!right || t < tA) { HAT.position.copy(head); HAT.quaternion.copy(CAPT.head.getWorldQuaternion(new THREE.Quaternion())); HAT.scale.setScalar(CAPT.s); }
      else if (t < tB) { const u = (t - tA) / (tB - tA); HAT.position.copy(head).lerp(roof, u); HAT.position.y += 7 * Math.sin(PI * u); HAT.rotation.set(u * PI * 4, 0, u * PI * 2); HAT.scale.setScalar(lerp(CAPT.s, 1.8, u)); }
      else { const ls = shakeAt(t, tB, 1, 0.45); HAT.position.copy(roof); HAT.rotation.set(0, yaw, 0.12); HAT.scale.set(1.8 * (1 + 0.25 * ls), 1.8 * (1 - 0.3 * ls), 1.8 * (1 + 0.25 * ls)); } } }
  // crew at the ramps
  CREW.forEach((u, i) => { u.g.visible = !harb; if (!u.g.visible) return; const s = i ? -1 : 1; const p = SHIP.localToWorld(V3(-11.4, DKA, s * 3.9)); const lv = right && t > tCrew - 0.2 && t < tRamps + 0.2; const wv = right && t > tUp && t < tDown + 1; pose(u, { pos: p, yaw: s > 0 ? 0.4 : PI - 0.4, armL: lv ? [0.5, 1.3] : (wv ? [2.5 + 0.3 * Math.sin(t * 9), 0.3] : [0.2, 0]), armR: lv ? [0.5, 1.3] : (wv ? [2.5 - 0.3 * Math.sin(t * 9), 0.3] : [0.2, 0]), mood: !right && t > tCr0 ? 'shock' : 'happy' }); });
  // skaters (lake, far side) glide in little loops; cheer
  SKAT.forEach(o => { const u = o.u; u.g.visible = !harb; if (!u.g.visible) return; const ph = t * 0.9 + o.i * 1.3; const ch = right ? ramp(t, tCheer - 0.4, tCheer) : 0; const r = 0.6 * (1 - ch); const x = o.x + r * Math.cos(ph), z = o.z + r * Math.sin(ph); const yawS = ch > 0.5 ? Math.atan2(0 - x, -12 - z) + 0 : -ph + PI; const hop = ch * Math.max(0, Math.sin(t * 9 + o.i * 1.7)) * 0.25;
    pose(u, { pos: V3(x, hop, z), yaw: ch > 0.5 ? Math.atan2(-x, (right ? hero.position.z : 0) - z) : -ph, walk: ch > 0.5 ? null : 0.35 * Math.sin(ph * 2), roll: (1 - ch) * 0.12, armL: ch > 0.2 ? [2.6 + 0.3 * Math.sin(t * 10 + o.i), 0.3] : [0.6, 0.2], armR: ch > 0.2 ? [2.6 - 0.3 * Math.sin(t * 10 + o.i), 0.3] : [0.6, -0.2], mood: !right && t > tCr0 ? 'shock' : 'happy' }); });
  // harbour crowd + judge
  CROWD.forEach((u, i) => { u.g.visible = harb; if (!harb) return; const [x, z, ...r] = CRP[i]; const ch = ramp(t, tPrize - 0.2, tPrize + 0.1); const j = Math.max(0, Math.sin(t * 8 + i * 1.4)) * ch; pose(u, { pos: V3(PX + x, QY + 0.12 * j, z), yaw: Math.atan2(PLX - x, 0 - z), armL: [0.4 + 2.2 * ch, 0.6], armR: [0.4 + 2.2 * ch, 0.6], mood: t > tFrozen ? 'shock' : 'happy', nod: 0 }); if (t > tPrize) u.smile.visible = true, u.oh.visible = false; });
  JUDGE.g.visible = harb; if (harb) { const up = ramp(t, tFirst - 0.1, tFirst + 0.25); pose(JUDGE, { pos: V3(PX + 12.6, QY, -2.0), yaw: -0.95, armR: [0.3 + 2.3 * up, 0.5 + 0.6 * up], armL: [0.2, 0], mood: 'happy' }); CARD.visible = up > 0.2; }
  CONES.forEach((c, i) => { let k = 0; if (!right && !harb && Math.abs(c.x) < 2.2) { const tz = ZW(Math.min(t, tBreaks)); if (c.z > 0 && tz < c.z + 2.3) k = 1; } if (right && Math.abs(c.x) < 2.2) { const u = ease(clamp((t - (c.z > 0 ? tLowers : tLowers + 0.3)) / 0.8)); c.g.position.set(c.x + Math.sign(c.x) * 3.0 * u, 0, c.z); c.g.rotation.set(0, 0, 0); return; } const g = c.g; if (!k) { g.position.set(c.x, 0, c.z); g.rotation.set(0, 0, 0); return; } const tc = (() => { let lo = 0, hi = tBreaks; for (let q = 0; q < 30; q++) { const m = (lo + hi) / 2; if (ZW(m) > c.z + 2.3) lo = m; else hi = m; } return lo; })(); const u = clamp((t - tc) / 0.9); g.position.set(c.x + Math.sign(c.x || 0.3) * 3.5 * easeOut(u), 1.6 * Math.sin(PI * u), c.z - 6 * easeOut(u)); g.rotation.set(-HP * easeOut(u) * 1.3, 0, Math.sign(c.x || 0.3) * 2 * u); });
  BURSTS.update(right ? (t > tDown ? t : -9) : t);
  // camera
  camera.fov = cc.fov * (right ? punch(t, tStops, 0.05) * punch(t, tHat + 0.12, 0.08) * punch(t, tPassed + 0.1, 0.06) : punch(t, tHorn, 0.06) * punch(t, tBreaks + 0.1, 0.1) * punch(t, tSnow, 0.06) * punch(t, tFrozen, 0.08) * punch(t, tFirst, 0.06)); camera.updateProjectionMatrix();
  const sk = right ? shakeAt(t, tRumb, 0.08, 1.4) + shakeAt(t, tRamps + 0.1, 0.12, 0.5) + shakeAt(t, tHat + 0.12, 0.05, 0.4) : shakeAt(t, tHorn, 0.12, 0.8) + shakeAt(t, tCr1, 0.12, 0.4) + shakeAt(t, tCr2, 0.12, 0.4) + shakeAt(t, tCr3, 0.14, 0.4) + shakeAt(t, tBreaks + 0.05, 0.25, 0.6) + (t > tPush && t < tAll ? 0.04 : 0) + shakeAt(t, tHarb, 0.25, 0.6) + shakeAt(t, tHarb + 0.75, 0.15, 0.4);
  const phs = t / TOTAL * PI * 2; camera.position.copy(cc.p).add(V3(0.1 * Math.sin(phs) + sk * Math.sin(t * 61), 0.07 * Math.sin(2 * phs) + sk * Math.sin(t * 47 + 1), sk * Math.sin(t * 53 + 2))); camera.lookAt(cc.l); camera.updateMatrixWorld(true);
  const sc = V3(cc.l.x, 1, cc.l.z); sun.position.copy(sc).add(V3(...GFXOPT.sunDir)); sun.target.position.copy(sc); sun.target.updateMatrixWorld();
  const capc = right && ((t > tCapt - 0.04 && t < tAnd4 - 0.04) || (t > tThrows - 0.26 && t < tWoolly - 0.06)); if (capc) setFocus(9.3, 0.5); else setFocus(10, 0);
  screen = { cap: project(CAPT.head.getWorldPosition(V3()).add(V3(0, 0.9, 0))), car: project(HW_(0, 2.0, 0)) };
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
    P_('OFFICIAL ICE ROAD', '#1565c0', tIceR + 0.05, tHorn - 0.1, 54);
    floatText('HOOONK!', W / 2, 620, t, tHorn - 0.05, tIB - 0.1, 120, YEL, -0.06);
    P_('ICEBREAKER: NOT SLOWING DOWN', RED, tNot - 0.05, tWhat - 0.14, 46, iconWarn);
    floatText('VROOM!', W / 2 - 120, 640, t, tFloor, tGet + 0.2, 120, YEL, -0.08); floatText('WHEELSPIN!', W / 2 + 80, 780, t, tFloor + 0.4, tGet + 0.5, 90, '#ffffff', 0.05);
    floatText('CRACK!', W / 2 - 200, 600, t, tCr1, tBreaks, 110, '#ffffff', -0.1); floatText('CRACK!', W / 2 + 180, 700, t, tCr2, tBreaks, 110, '#ffffff', 0.08); floatText('CRACK!', W / 2 - 40, 820, t, tCr3, tBreaks, 120, '#ffffff', -0.04);
    floatText('SPLASH!', W / 2, 640, t, tBreaks + 0.05, tPush - 0.3, 140, '#8fd8ff', -0.05);
    P_('SNOW PLOUGH MODE', RED, tSnow - 0.05, tAll - 0.06, 56, iconWarn); speedLines(t, tPush, tAll - 0.06, 0.35, W / 2, H * 0.45);
    floatText('BRRR!', W / 2 + 170, 960, t, tFrozen + 0.1, tFirst - 0.1, 120, '#bfe9ff', 0.08);
    P_('1st PRIZE: FROZEN CAR', RED, tFirst - 0.05, tRew0, 54, iconX);
  }
  if (right && t < tOutro) {
    P_('STOP BEFORE THE LANE', GREEN, tStop - 0.05, tHB - 0.06, 54, iconCheck); P_('HANDBRAKE ON', GREEN, tHB, tHaz - 0.06, 58, iconCheck); P_('HAZARDS ON', GREEN, tHaz, R3, 58, iconCheck);
    P_('JUST WAIT', GREEN, tRight3 - 0.05, R4, 58, iconCheck);
    floatText('FLASH!', W / 2 - 150, 640, t, tFlash, tCapt - 0.1, 110, '#ffffff', -0.07); floatText('FLASH!', W / 2 + 150, 740, t, tFlash + 0.3, tCapt - 0.1, 110, '#ffffff', 0.07);
    bubble('OH! HELLO!', screen.cap, tSees - 0.05, tAnd4 - 0.1, 60); P_('SHIP STOPPED', GREEN, tStops - 0.05, R5, 58, iconCheck);
    P_('RAMPS DOWN', GREEN, tRamps - 0.05, tUp - 0.3, 58, iconCheck); P_('SHORTCUT: OVER THE SHIP', GREEN, tUp - 0.2, R6, 50, iconCheck);
    P_('FANS: ALL THE SKATERS', GREEN, tCheer - 0.25, tThrows - 0.3, 52, iconHeart); bubble('FOR YOU!', screen.cap, tThrows - 0.2, tWoolly - 0.1, 60);
    P_('NEW WOOLLY HAT', GREEN, tHat + 0.1, R7, 54, iconHeart);
    floatText('TOOT!', W / 2 - 160, 600, t, tToot1, tToot2 + 0.5, 110, YEL, -0.08); floatText('TOOT!', W / 2 + 160, 680, t, tToot2, R7 + 0.2, 110, YEL, 0.08);
  }
}
start(update, hud);
