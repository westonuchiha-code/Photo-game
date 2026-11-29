// An elevated railway along a street (POLISH_NOTES 158): steel portal piers standing in the parking lanes, longitudinal
// girders, a concrete deck with parapets, ballast, sleepers and two tracks, overhead-wire masts, lamps hung under the
// deck, rust and water stains, a few tags on the piers (ours); and a commuter train of four cars that runs over it
// now and then (ours: Yomi Line, cream with a green band, lit windows).
//   makeViaduct({ x0, x1, z, road, skip })  -> group; userData.colliders, userData.deckY
//   makeCommuterTrain()                       -> group (cars along +x); userData.length
//   trainRunner(train, { x0, x1, z, y })  -> { tick(dt) }   moves the train over the line, waits, comes back
//   makeViaductSection(), makeTrainOnViaduct() (library views)
import * as THREE from 'three';
import { mat, plain, canvasT } from './kit.js';

const PI = Math.PI;
const B = (w, h, d, m, x, y, z, parent) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); parent.add(o); return o; };
const inst = (geo, m, list, parent) => { const im = new THREE.InstancedMesh(geo, m, list.length), o = new THREE.Object3D(); list.forEach((p, i) => { o.position.set(p[0], p[1], p[2]); o.rotation.set(0, p[3] || 0, 0); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.castShadow = true; im.receiveShadow = true; parent.add(im); return im; };
const text = (x, s, cx, cy, font, col, maxW) => { x.font = font; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, maxW); };
const tiled = (name, rx, ry, o = {}) => { const src = mat(name, o), m = src.clone(); m.map = src.map.clone(); m.map.repeat.set(rx, ry); m.map.needsUpdate = true; if (src.normalMap) { m.normalMap = src.normalMap.clone(); m.normalMap.repeat.set(rx, ry); m.normalMap.needsUpdate = true; } m.userData.flat = true; return m; };

export const VIA = { under: 7.6, deck: 1.0, width: 10.4, pier: 20 };
const tags = ['NOVA', 'GH0ST', 'K9', 'RUST', 'OMEN', 'LUX', 'ZERO'];
function tagSheet(i) { return new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, map: canvasT(256, 128, (x, w, h) => { x.clearRect(0, 0, w, h); const c = ['#e8401e', '#3ad0a8', '#f0d81e', '#c860d8', '#f4f2ea'][i % 5]; x.save(); x.translate(w / 2, h / 2); x.rotate(-0.12 + (i % 3) * 0.1); x.font = 'italic 900 66px Impact, Arial Black'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 10; x.strokeStyle = '#111'; x.strokeText(tags[i % tags.length], 0, 0); x.fillStyle = c; x.fillText(tags[i % tags.length], 0, 0); x.strokeStyle = c; x.lineWidth = 3; x.beginPath(); x.moveTo(-90, 34); x.quadraticCurveTo(0, 50, 100, 30); x.stroke(); x.restore(); for (let k = 0; k < 5; k++) { x.fillStyle = c; x.fillRect(60 + k * 30, 100, 3, 10 + k * 3); } }) }); }

// x0..x1 along x at street centre z; `road` = the road's half-width; `skip(x)` true where no pier may stand
export function makeViaduct({ x0 = -30, x1 = 30, z = 0, road = 5, skip = () => false } = {}) {
  const g = new THREE.Group(); g.name = 'viaduct'; const { under: U, deck: D, width: W } = VIA, L = x1 - x0, xm = (x0 + x1) / 2, colliders = [];
  const steel = plain('#4a5658', { roughness: 0.6, metalness: 0.45 }), conc = tiled('g137_concrete_stained', L / 4, 1, { tint: '#9a9890', rough: 0.95 }), concSide = tiled('g137_concrete_stained', L / 3, 0.5, { tint: '#8a8880', rough: 0.95 }), rust = plain('#6a3a22', { roughness: 0.9 });
  // the deck slab, its fascia, parapets with coping, drain spouts
  B(L, D, W, conc, xm, U + D / 2, z, g); for (const s of [-1, 1]) { B(L, 1.25, 0.25, concSide, xm, U + D + 0.62, z + s * (W / 2 - 0.12), g); B(L, 0.08, 0.36, plain('#a8a69e', { roughness: 0.8 }), xm, U + D + 1.29, z + s * (W / 2 - 0.12), g); }
  // girders under the slab and cross beams on the piers
  for (const dz of [-3.2, 0, 3.2]) { B(L, 0.55, 0.35, steel, xm, U - 0.27, z + dz, g); B(L, 0.05, 0.7, steel, xm, U - 0.53, z + dz, g); }
  const piers = []; for (let x = x0 + 6; x < x1 - 4; x += VIA.pier) { if (skip(x)) { const alt = [x - 5, x + 5].find((q) => !skip(q)); if (alt === undefined) continue; piers.push(alt); } else piers.push(x); }
  for (const px of piers) { B(0.9, 0.9, W - 0.4, steel, px, U - 1.0, z, g); for (const s of [-1, 1]) { const pz = z + s * (road - 0.65); B(0.6, U - 1.4, 0.6, steel, px, (U - 1.4) / 2, pz, g); B(0.9, 0.05, 0.9, plain('#2a2e30', { metalness: 0.5 }), px, 0.04, pz, g); B(0.7, 0.35, 0.7, plain('#8a8a84', { roughness: 0.95 }), px, 0.18, pz, g);
      B(0.62, 0.9, 0.62, plain('#d8b02a', { roughness: 0.6 }), px, 0.8, pz, g); for (let k = 0; k < 3; k++) B(0.625, 0.12, 0.625, plain('#1a1a1c'), px, 0.48 + k * 0.3, pz, g);   // hazard banding at bumper height
      B(0.03, 1.6 + (px % 3), 0.2, rust, px + 0.31, U - 2.4, pz, g);   // rust streaks running down from the cap
      colliders.push({ type: 'box', minX: px - 0.4, maxX: px + 0.4, minZ: pz - 0.4, maxZ: pz + 0.4 }); }
    for (const s of [-1, 1]) { const brace = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.0, 0.18), steel); brace.position.set(px, U - 2.0, z + s * (road - 1.4)); brace.rotation.x = s * 0.6; g.add(brace); } }
  // a few tags on the piers, facing the sidewalks
  piers.forEach((px, i) => { if (i % 3 !== 1) return; for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.7), tagSheet(i + (s > 0 ? 2 : 0))); p.position.set(px, 2.0 + (i % 2) * 0.6, z + s * (road - 0.65 + 0.31)); if (s < 0) p.rotation.y = PI; g.add(p); } });
  // water stains on the fascia below each drain spout
  for (let x = x0 + 10; x < x1; x += 15) for (const s of [-1, 1]) { B(0.12, 0.12, 0.3, plain('#5a5c5e', { metalness: 0.4 }), x, U + 0.2, z + s * (W / 2 + 0.1), g); B(0.5, 1.0, 0.02, plain('#3a3832', { roughness: 1, transparent: true, opacity: 0.35 }), x, U + 0.4, z + s * (W / 2 + 0.01), g); }
  // lamps hung under the deck: a box on a short drop, glowing face down
  const glow = new THREE.MeshBasicMaterial({ color: '#f8e4b8', toneMapped: false }); for (let x = x0 + 16; x < x1; x += VIA.pier) for (const s of [-1, 1]) { B(0.05, 0.4, 0.05, steel, x, U - 0.75, z + s * 2.4, g); B(0.6, 0.12, 0.3, steel, x, U - 1.0, z + s * 2.4, g); B(0.54, 0.02, 0.24, glow, x, U - 1.07, z + s * 2.4, g); }
  // the trackbed: ballast, sleepers, rails; overhead-wire masts with crossarms and the wires
  const top = U + D; B(L, 0.25, W - 1.0, tiled('b83_gravel', L / 2, 4, { tint: '#6a645c', rough: 1 }), xm, top + 0.12, z, g);
  const T = [z - 1.8, z + 1.8], sl = []; for (const tz of T) for (let x = x0 + 0.3; x < x1; x += 0.62) sl.push([x, top + 0.3, tz]); inst(new THREE.BoxGeometry(0.22, 0.14, 2.3), plain('#5a5048', { roughness: 0.95 }), sl, g);
  for (const tz of T) for (const s of [-1, 1]) { B(L, 0.14, 0.07, plain('#7a7470', { metalness: 0.7, roughness: 0.35 }), xm, top + 0.44, tz + s * 0.535, g); }
  for (let x = x0 + 8; x < x1; x += 40) { for (const s of [-1, 1]) B(0.22, 6.2, 0.22, steel, x, top + 3.1, z + s * (W / 2 - 0.5), g); B(0.18, 0.25, W - 0.8, steel, x, top + 5.6, z, g); for (const tz of T) B(0.04, 0.6, 0.04, steel, x, top + 5.2, tz, g); }
  for (const tz of T) { B(L, 0.03, 0.03, plain('#2a2a2c', { metalness: 0.6 }), xm, top + 4.9, tz, g); B(L, 0.025, 0.025, plain('#2a2a2c', { metalness: 0.6 }), xm, top + 5.5, tz, g); }
  g.traverse((o) => { if (o.isMesh && !o.material.transparent && !o.isInstancedMesh) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.colliders = colliders; g.userData.deckY = top + 0.44; g.userData.tracks = T; return g; }

// ---- the train (ours): four cars, cream with a green band, lit windows, doors, bogies, a pantograph on two cars
export function makeCommuterTrain() { const g = new THREE.Group(); g.name = 'train'; const CL = 18, CW = 2.8, CH = 3.4, gap = 0.6, n = 4;
  const side = (cab) => canvasT(512, 96, (x, w, h) => { x.fillStyle = '#e8e2d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a7a4a'; x.fillRect(0, 62, w, 10); x.fillStyle = '#c8a03a'; x.fillRect(0, 74, w, 3); for (let i = 0; i < 4; i++) { const dx = 40 + i * 124; x.fillStyle = '#9aa0a0'; x.fillRect(dx, 16, 26, 72); x.fillStyle = '#30343a'; x.fillRect(dx + 3, 20, 9, 30); x.fillRect(dx + 14, 20, 9, 30); }
    for (let i = 0; i < 3; i++) { x.fillStyle = '#30343a'; x.fillRect(80 + i * 124, 18, 74, 30); } text(x, 'YOMI LINE', w - 70, 82, 'bold 10px Arial', '#f4f2ea'); if (cab) { x.fillStyle = '#1a1a1c'; x.fillRect(0, 12, 26, 40); } });
  const lit = (t) => { const e = canvasT(512, 96, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe8b0'; for (let i = 0; i < 3; i++) x.fillRect(82 + i * 124, 20, 70, 26); for (let i = 0; i < 4; i++) { x.fillRect(43 + i * 124, 20, 9, 30); x.fillRect(54 + i * 124, 20, 9, 30); } }); return new THREE.MeshStandardMaterial({ map: t, emissiveMap: e, emissive: '#ffffff', emissiveIntensity: 1.1, roughness: 0.45, metalness: 0.2 }); };
  const body = plain('#e8e2d2', { roughness: 0.45, metalness: 0.2 }), roof = plain('#8a8c8e', { roughness: 0.6, metalness: 0.4 }), under = plain('#2a2c2e', { roughness: 0.7 }), sideA = lit(side(false)), sideC = lit(side(true));
  for (let i = 0; i < n; i++) { const c = new THREE.Group(); c.position.x = i * (CL + gap) + CL / 2; g.add(c); const cab = i === 0 || i === n - 1;
    const mats = [body, body, roof, under, cab ? sideC : sideA, cab ? sideC : sideA]; const bx = new THREE.Mesh(new THREE.BoxGeometry(CL, CH, CW), mats); bx.position.y = 1.1 + CH / 2; c.add(bx);
    B(CL - 0.4, 0.25, CW - 0.4, roof, 0, 1.1 + CH + 0.12, 0, c); for (const s of [-1, 1]) { B(2.6, 0.7, 2.2, under, s * (CL / 2 - 2.6), 0.75, 0, c); for (const w of [-1, 1]) for (const zz of [-0.53, 0.53]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.12, 14), plain('#3a3c3e', { metalness: 0.6 })); wh.rotation.x = PI / 2; wh.position.set(s * (CL / 2 - 2.6) + w * 1.05, 0.43, zz); c.add(wh); } }
    B(CL - 6, 0.6, CW - 0.6, under, 0, 0.85, 0, c);
    if (cab) { const f = i === 0 ? -1 : 1; const face = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasT(160, 200, (x, w, h) => { x.fillStyle = '#e8e2d2'; x.fillRect(0, 0, w, h); x.fillStyle = '#1a1e24'; x.fillRect(12, 20, 136, 70); x.fillStyle = '#2a7a4a'; x.fillRect(0, 128, w, 14); x.fillStyle = '#1a1a1c'; x.fillRect(50, 4, 60, 14); text(x, '各停 夜見原', 80, 11, 'bold 11px sans-serif', '#f0a020'); for (const lx of [24, 136]) { x.fillStyle = '#fff4d8'; x.beginPath(); x.arc(lx, 160, 9, 0, 7); x.fill(); } }), emissiveMap: canvasT(160, 200, (x, w, h) => { x.fillStyle = '#000'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; for (const lx of [24, 136]) { x.beginPath(); x.arc(lx, 160, 9, 0, 7); x.fill(); } x.fillStyle = '#f0a020'; x.fillRect(50, 4, 60, 14); }), emissive: '#ffffff' })); face.position.set(f * (CL / 2 + 0.01), 1.1 + CH / 2, 0); face.rotation.y = f * PI / 2; c.add(face); }
    if (i === 1 || i === 2) { const p = new THREE.Group(); p.position.set(0, 1.1 + CH + 0.25, 0); c.add(p); B(1.2, 0.12, 1.2, under, 0, 0.06, 0, p); const a = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.3, 0.06), under); a.position.set(-0.3, 0.6, 0); a.rotation.z = 0.7; p.add(a); const b = a.clone(); b.position.set(0.3, 0.6, 0); b.rotation.z = -0.7; p.add(b); B(0.1, 0.05, 1.6, plain('#4a4c4e', { metalness: 0.7 }), 0, 1.15, 0, p); }
    if (i < n - 1) B(gap + 0.1, CH - 0.6, 1.6, under, CL / 2 + gap / 2, 1.1 + CH / 2, 0, c); }
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.userData.noMerge = true; } }); g.userData.length = n * (CL + gap) - gap; return g; }

// runs the train along x over [x0, x1] on track z at height y, one way then (after a wait) the other on the other track
export function trainRunner(train, { x0, x1, tracks, y, speed = 15, wait = [35, 70] }) { let t = -5, dir = 1, x = x0 - 40, idle = true; train.visible = false; const len = train.userData.length;
  return { tick(dt) { t += dt; if (idle) { if (t > 0) { idle = false; train.visible = true; x = dir > 0 ? x0 - len : x1; train.position.set(x, y, dir > 0 ? tracks[1] : tracks[0]); } return; }
    x += dir * speed * dt; train.position.x = x; if ((dir > 0 && x > x1) || (dir < 0 && x < x0 - len)) { idle = true; train.visible = false; dir = -dir; t = -(wait[0] + Math.random() * (wait[1] - wait[0])); } } }; }

// library views: a 70 m stretch over a strip of road, and the train standing on it
export function makeViaductSection() { const g = new THREE.Group(); const v = makeViaduct({ x0: -35, x1: 35, z: 0, road: 5 }); g.add(v); const r = new THREE.Mesh(new THREE.PlaneGeometry(70, 10), plain('#3a3c40', { roughness: 0.95 })); r.rotation.x = -PI / 2; r.position.y = 0.005; g.add(r); for (const s of [-1, 1]) B(70, 0.14, 2, plain('#8a8680', { roughness: 0.9 }), 0, 0.07, s * 6, g); return g; }
export function makeTrainOnViaduct() { const g = makeViaductSection(), t = makeCommuterTrain(), v = g.children[0]; t.position.set(-t.userData.length / 2, v.userData.deckY, v.userData.tracks[1]); g.add(t); return g; }
