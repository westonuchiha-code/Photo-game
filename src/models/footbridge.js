// A steel footbridge over a street (POLISH_NOTES 157): a deck across the road on four columns, a stair down each side
// running along the kerb in the parking lane, with a landing halfway; railings with mesh panels, a name plate and a
// clearance sign on the girder, lamps under the deck. Built at the origin: the deck spans local z (across the street),
// the stairs run out along +x. userData.walk gives the floors and colliders in the same frame (see placeFootbridge).
//   makeFootbridge()
import * as THREE from 'three';
import { mat, plain, canvasT } from './kit.js';

const PI = Math.PI;
const B = (w, h, d, m, x, y, z, parent, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); parent.add(o); return o; };
const C = (rt, rb, h, m, x, y, z, parent, seg = 14) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); o.position.set(x, y, z); parent.add(o); return o; };
const tube = (g, a, b, r, m, seg = 8) => { const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = new THREE.Vector3().subVectors(Bv, A), o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d.length(), seg), m); o.position.copy(A).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); g.add(o); return o; };
const text = (x, s, cx, cy, font, col, maxW) => { x.font = font; x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, maxW); };

export const FB = { H: 5.2, S: 9.5, DW: 1.9, SW: 1.3, STEP: 0.173, TREAD: 0.28, LAND: 1.4 };
// height of the stair walking surface at distance u (0 at the top, out along +x)
export function stairY(u) { const { H, STEP, TREAD, LAND } = FB, n = Math.round(H / STEP), half = Math.floor(n / 2), run1 = half * TREAD, run2 = (n - half) * TREAD;
  if (u <= 0) return H; if (u < run1) return H - (u / TREAD) * STEP; if (u < run1 + LAND) return H - half * STEP; const k = (u - run1 - LAND) / TREAD; return Math.max(0, H - (half + k) * STEP); }
export function stairLen() { const { H, STEP, TREAD, LAND } = FB, n = Math.round(H / STEP); return n * TREAD + LAND; }

export function makeFootbridge() { const g = new THREE.Group(); g.name = 'footbridge'; const { H, S, DW, SW, STEP, TREAD, LAND } = FB, L = stairLen(), n = Math.round(H / STEP), half = Math.floor(n / 2), run1 = half * TREAD;
  const paint = plain('#6a8a7a', { roughness: 0.55, metalness: 0.35 }), dark = plain('#3a4a44', { roughness: 0.6, metalness: 0.3 }), floor = mat('b83_gravel', { tint: '#6a6a66', rough: 0.95 }), rust = plain('#7a4a32', { roughness: 0.9 });
  // the deck: box girder, walking surface, fascia strips; rust bleeding down from the bolts
  B(DW, 0.7, S, paint, -DW / 2, H - 0.35, 0, g); B(DW - 0.1, 0.03, S, floor, -DW / 2, H + 0.015, 0, g); for (const sx of [-DW, 0]) { B(0.04, 0.12, S, dark, sx, H - 0.05, 0, g); for (let z = -S / 2 + 0.5; z < S / 2; z += 1.0) { C(0.02, 0.02, 0.03, dark, sx + (sx ? -0.02 : 0.02) * -1, H - 0.4, z, g, 6).rotation.z = PI / 2; B(0.005, 0.25 + (z * 7 % 3) * 0.1, 0.03, rust, sx + (sx ? 0.003 : -0.003), H - 0.55, z, g); } }
  // name plate + clearance sign on both girder faces (our own names)
  const plate = new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasT(640, 120, (x, w, h) => { x.fillStyle = '#1a4a8a'; x.fillRect(0, 0, w, h); x.strokeStyle = '#f4f2ea'; x.lineWidth = 5; x.strokeRect(8, 8, w - 16, h - 16); text(x, '夜見原歩道橋', w / 2, 46, 'bold 46px sans-serif', '#f4f2ea'); text(x, 'YOMIHARA FOOTBRIDGE', w / 2, 92, 'bold 26px Arial', '#f4f2ea'); }) });
  const clr = new THREE.MeshStandardMaterial({ roughness: 0.4, map: canvasT(256, 96, (x, w, h) => { x.fillStyle = '#f4f2ea'; x.fillRect(0, 0, w, h); x.strokeStyle = '#c8281e'; x.lineWidth = 8; x.strokeRect(6, 6, w - 12, h - 12); x.fillStyle = '#1a1a1c'; x.beginPath(); x.moveTo(30, 20); x.lineTo(46, 40); x.lineTo(14, 40); x.fill(); x.beginPath(); x.moveTo(30, 76); x.lineTo(46, 56); x.lineTo(14, 56); x.fill(); text(x, '4.3m', 150, 50, '900 54px Arial', '#1a1a1c'); }) });
  for (const [sx, ry] of [[-DW - 0.006, -PI / 2], [0.006, PI / 2]]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.6), plate); p.position.set(sx, H - 0.35, -1.0); p.rotation.y = ry; g.add(p); const c = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), clr); c.position.set(sx, H - 0.35, 1.6); c.rotation.y = ry; g.add(c); }
  // railings: posts, top rail, mid rail, mesh panels (lines drawn on a clear sheet)
  const mesh = new THREE.MeshStandardMaterial({ transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, metalness: 0.4, map: canvasT(128, 128, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = '#4a5a54'; x.lineWidth = 3; for (let i = -128; i < 256; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 128, 128); x.stroke(); x.beginPath(); x.moveTo(i + 128, 0); x.lineTo(i, 128); x.stroke(); } }) });
  mesh.map.wrapS = mesh.map.wrapT = THREE.RepeatWrapping;
  const rail = (a, b, y0a, y0b) => { const len = Math.hypot(b[0] - a[0], b[1] - a[1]), N = Math.max(1, Math.round(len / 1.4)); for (let i = 0; i <= N; i++) { const t = i / N, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t, y = y0a + (y0b - y0a) * t; tube(g, [x, y, z], [x, y + 1.15, z], 0.035, paint); }
    tube(g, [a[0], y0a + 1.15, a[1]], [b[0], y0b + 1.15, b[1]], 0.045, paint); tube(g, [a[0], y0a + 0.1, a[1]], [b[0], y0b + 0.1, b[1]], 0.025, paint);
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute([a[0], y0a + 0.12, a[1], b[0], y0b + 0.12, b[1], b[0], y0b + 1.1, b[1], a[0], y0a + 1.1, a[1]], 3)); pg.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, len / 0.8, 0, len / 0.8, 1.2, 0, 1.2], 2)); pg.setIndex([0, 1, 2, 0, 2, 3]); pg.computeVertexNormals(); g.add(new THREE.Mesh(pg, mesh)); };
  rail([-DW, -S / 2], [-DW, S / 2], H, H); rail([0, -S / 2 + SW], [0, S / 2 - SW], H, H); rail([-DW, -S / 2], [0, -S / 2], H, H); rail([-DW, S / 2], [0, S / 2], H, H);
  // columns under the deck ends (in the parking lane), with base plates
  for (const sz of [-1, 1]) { const z = sz * (S / 2 - 0.65); B(0.4, H - 0.7, 0.4, paint, -DW / 2, (H - 0.7) / 2, z, g); B(0.7, 0.04, 0.7, dark, -DW / 2, 0.02, z, g); for (const [a, b] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) C(0.025, 0.025, 0.05, dark, -DW / 2 + a, 0.06, z + b, g, 6); B(0.36, 0.03, 0.04, plain('#d8b02a'), -DW / 2, 0.8, z + sz * 0.21, g); B(0.36, 0.03, 0.04, plain('#1a1a1c'), -DW / 2, 0.9, z + sz * 0.21, g); }
  // the stairs: two inclined stringers, treads + risers, the landing on its own column, handrails both sides
  for (const sz of [-1, 1]) { const zc = sz * (S / 2 - SW / 2), z0 = zc - SW / 2, z1 = zc + SW / 2; const st = new THREE.Group(); g.add(st);
    const flight = (u0, y0, steps) => { const run = steps * TREAD, rise = steps * STEP, ang = Math.atan2(rise, run), len = Math.hypot(run, rise);
      for (const z of [z0 + 0.04, z1 - 0.04]) B(len, 0.32, 0.08, paint, u0 + run / 2, y0 - rise / 2 - 0.12, z, st, 0, 0, ang);
      for (let k = 0; k < steps; k++) { const u = u0 + k * TREAD, y = y0 - (k + 1) * STEP; B(TREAD, 0.04, SW - 0.16, floor, u + TREAD / 2, y + 0.02, zc, st); B(0.02, STEP, SW - 0.16, dark, u + TREAD, y + STEP / 2, zc, st); B(0.05, 0.012, SW - 0.2, plain('#d8b02a'), u + 0.04, y + 0.045, zc, st); } };
    flight(0, H, half); B(LAND, 0.12, SW, paint, run1 + LAND / 2, H - half * STEP - 0.06, zc, st); B(LAND - 0.1, 0.03, SW - 0.1, floor, run1 + LAND / 2, H - half * STEP + 0.015, zc, st); flight(run1 + LAND, H - half * STEP, n - half);
    B(0.3, H - half * STEP - 0.12, 0.3, paint, run1 + LAND / 2, (H - half * STEP - 0.12) / 2, zc, st);
    for (const z of [z0, z1]) { const pts = [[0, H], [run1, H - half * STEP], [run1 + LAND, H - half * STEP], [L, 0]]; for (let i = 0; i < 3; i++) rail([pts[i][0], z], [pts[i + 1][0], z], pts[i][1], pts[i + 1][1]); }
    B(0.6, 0.02, SW + 0.2, plain('#8a8a84', { roughness: 0.9 }), L + 0.3, 0.01, zc, st);   // a worn concrete pad at the foot
    // bollards at the foot, so cars keep off the stair
    for (const dz of [-0.5, 0.5]) { C(0.08, 0.08, 0.9, plain('#d8b02a', { roughness: 0.5 }), L + 0.75, 0.45, zc + dz * (SW - 0.2), st, 10); C(0.085, 0.085, 0.08, plain('#1a1a1c'), L + 0.75, 0.75, zc + dz * (SW - 0.2), st, 10); } }
  // lamps under the deck
  for (const z of [-2.5, 0, 2.5]) { B(0.5, 0.06, 0.2, dark, -DW / 2, H - 0.73, z, g); B(0.44, 0.02, 0.14, new THREE.MeshBasicMaterial({ color: '#fff2d0', toneMapped: false }), -DW / 2, H - 0.765, z, g); }
  g.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
  g.userData.walk = footbridgeWalk(); return g; }

// floors + colliders in the bridge's own frame. A floor's height function takes the walker's last height and gives
// nothing back (falls through to the ground) when the walker is down on the street under the deck or the stair.
export function footbridgeWalk() { const { H, S, DW, SW } = FB, L = stairLen(), floors = [], colliders = [];
  floors.push([-DW, 0, -S / 2, S / 2, (x, z, py) => (py === undefined || py > H - 1.5 ? H : undefined)]);
  for (const sz of [-1, 1]) { const zc = sz * (S / 2 - SW / 2), z0 = zc - SW / 2, z1 = zc + SW / 2;
    floors.push([0, L + 0.05, z0, z1, (x, z, py) => { const y = stairY(x); return py === undefined || py > y - 0.7 ? y : undefined; }]);
    for (const z of [z0, z1]) colliders.push({ type: 'box', minX: 0, maxX: L, minZ: z - 0.06, maxZ: z + 0.06 });
    let u = 0; while (u < L && stairY(u) > 1.2) u += 0.1; colliders.push({ type: 'box', minX: -0.05, maxX: u, minZ: z0, maxZ: z1, y0: -0.5, y1: 0.6 });   // down on the street, under the high part
    colliders.push({ type: 'box', minX: L + 0.65, maxX: L + 0.85, minZ: zc - (SW - 0.2) / 2 - 0.1, maxZ: zc - (SW - 0.2) / 2 + 0.1 }, { type: 'box', minX: L + 0.65, maxX: L + 0.85, minZ: zc + (SW - 0.2) / 2 - 0.1, maxZ: zc + (SW - 0.2) / 2 + 0.1 });   // bollards
    const cz = sz * (S / 2 - 0.65); colliders.push({ type: 'box', minX: -DW / 2 - 0.22, maxX: -DW / 2 + 0.22, minZ: cz - 0.22, maxZ: cz + 0.22, y0: -0.5, y1: H - 1.2 }); }
  const dk = { y0: H - 0.6, y1: H + 2 }; colliders.push({ type: 'box', minX: -DW - 0.06, maxX: -DW + 0.06, minZ: -S / 2, maxZ: S / 2, ...dk }, { type: 'box', minX: -0.06, maxX: 0.06, minZ: -S / 2 + SW, maxZ: S / 2 - SW, ...dk }, { type: 'box', minX: -DW, maxX: 0, minZ: -S / 2 - 0.06, maxZ: -S / 2 + 0.06, ...dk }, { type: 'box', minX: -DW, maxX: 0, minZ: S / 2 - 0.06, maxZ: S / 2 + 0.06, ...dk });
  return { floors, colliders }; }
