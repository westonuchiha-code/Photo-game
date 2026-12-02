// Abandoned Bathroom pack: the Bathroom models left to rot (filthy materials from materials.js) and broken, plus debris
// (some shared with the Abandoned Kitchen). Names AB_<Name>; same pivots as the bathroom pack.
import * as THREE from 'three';
import { PI, TILE, setSeed, put, BX, CY, LA, node, finish } from '../kitchen/models.js';
import { CATALOGUE as BATHROOM } from '../bathroom/models.js';
import { Rubble, FallenCeilingTile, Bottles, Bucket, BoardedWindow, CardboardBox } from '../abandoned_kitchen/models.js';
export { finish };
export const PREFIX = 'AB_';
Object.assign(TILE, { Ceramic: [0.9, 0.9], Mirror: [1.2, 1.2], PlasticWhite: [2, 2], FrostedGlass: [3, 3], SoapGreen: [6, 6], BottleTeal: [5, 5], BottleAmber: [5, 5], TileDirty: [3.3, 3.3], CurtainMouldy: [1, 1],
  TowelWhite: [3, 3], TowelSage: [3, 3], TowelGrey: [3, 3], Fabric: [3, 3] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };
const by = (g, n) => g.getObjectByName(n);
function topple(g, rx, rz, ry = 0) {   // (as in the abandoned kitchen: turn the insides, measure from the parts, sit it on the floor)
  const p = new THREE.Group(); p.name = 'Toppled'; while (g.children.length) p.add(g.children[0]); g.add(p); p.rotation.set(rx, ry, rz); g.updateMatrixWorld(true);
  const b = new THREE.Box3(); p.traverse((o) => { for (const [, geo] of o.userData.parts || []) { geo.computeBoundingBox(); b.union(geo.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  const c = b.getCenter(new THREE.Vector3()); p.position.set(-c.x, -b.min.y, -c.z); return g;
}
const POSE = {
  Toilet: (g) => { by(g, 'Lid').rotation.x = -1.45; const s = by(g, 'Seat'); s.rotation.set(-0.05, 0.25, 0.08); s.position.x += 0.03; },   // seat knocked askew
  Vanity_60: (g) => { const d = by(g, 'Door_L'); d.rotation.set(0, -1.2, 0.15); d.position.y -= 0.03; by(g, 'Door_R').removeFromParent(); },
  Vanity_80: (g) => { by(g, 'Drawer_1').position.z += 0.18; by(g, 'Drawer_2').removeFromParent(); },
  MirrorCabinet: (g) => { by(g, 'Door_L').rotation.y = -1.6; by(g, 'Door_R').removeFromParent(); },
  ShowerEnclosure: (g) => { by(g, 'Door').rotation.y = 0.8; },
  BathScreen: (g) => { by(g, 'Screen').rotation.y = 0.7; },
  WashingMachine: (g) => { by(g, 'Door').rotation.y = -1.3; by(g, 'Drawer').position.z += 0.14; },
  LaundryBasket: (g) => { by(g, 'Lid').rotation.x = -0.4; topple(g, 0, PI / 2, 0.6); },
  BathroomBin: (g) => topple(g, 0, PI / 2, -0.3),
  BathStool: (g) => topple(g, 0, PI / 2 - 0.2, 0.4),
  ToiletBrush: (g) => { const b = by(g, 'Brush'); b.position.set(0.18, 0.012, 0.1); b.rotation.set(0, 0.4, PI / 2 - 0.05); },
};
const bathroom = BATHROOM.map(([name, make]) => [name, () => { const g = make(); const k = Object.keys(POSE).find((p) => name === p || name.startsWith(p + '_')); if (k) POSE[k](g); return g; }]);

// ---- bathroom debris ------------------------------------------------------------------------------------------------
export function BrokenTiles() { const g = root('BrokenTiles'), b = node(g, 'Body'); setSeed(501); let s = 3; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 14; i++) { const a = r() * PI * 2, d = Math.sqrt(r()) * 0.4, whole = r() < 0.4, w = whole ? 0.3 : 0.06 + r() * 0.16, dd = whole ? 0.15 : 0.05 + r() * 0.1;
    put(b, BX(w, 0.008, dd), 'TileDirty', Math.cos(a) * d, 0.004 + (i % 3) * 0.006, Math.sin(a) * d, (r() - 0.5) * 0.15, r() * PI, (r() - 0.5) * 0.15); }
  for (let i = 0; i < 12; i++) put(b, BX(0.02 + r() * 0.04, 0.012, 0.02 + r() * 0.03), 'Plaster', (r() - 0.5) * 0.6, 0.006, (r() - 0.5) * 0.6, 0, r() * PI, 0); return g; }
export function ShowerCurtain() {   // a mouldy shower curtain hanging from a rod, 1.5 m wide, 1.8 m drop; pivot at the floor below the rod centre, on the wall
  const g = root('ShowerCurtain'), b = node(g, 'Body'); setSeed(502); const W = 1.5, H = 1.8, Y = 2.0, Z = 0.75;
  put(b, CY(0.012, 0.012, W + 0.1, 12), 'Chrome', 0, Y, Z, 0, 0, PI / 2); for (const s of [-1, 1]) put(b, CY(0.03, 0.03, 0.02, 16), 'Chrome', s * (W / 2 + 0.05), Y, Z, 0, 0, PI / 2);
  const n = 7, sh = new THREE.Shape(), t = 0.002, pts = []; for (let i = 0; i <= n * 10; i++) { const u = i / (n * 10); pts.push([u * W * 0.75, Math.sin(u * n * PI * 2) * 0.05]); }
  sh.moveTo(pts[0][0], pts[0][1] - t); pts.forEach(([x, z]) => sh.lineTo(x, z - t)); pts.slice().reverse().forEach(([x, z]) => sh.lineTo(x, z + t));
  const geo = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 4 }); geo.rotateX(-PI / 2); put(b, geo, 'CurtainMouldy', -W / 2, Y - H - 0.02, Z);
  for (let i = 0; i < 10; i++) put(b, CY(0.015, 0.015, 0.003, 10), 'Chrome', -W / 2 + i * W * 0.75 / 9, Y - 0.015, Z, PI / 2); return g; }
export function PillBottles() { const g = root('PillBottles'), b = node(g, 'Body'); setSeed(503);
  const p = [[0, 0], [0.02, 0], [0.021, 0.005], [0.021, 0.065], [0, 0.065]];
  put(b, LA(p, 16), 'BottleBrown', 0, 0, 0); put(b, CY(0.023, 0.023, 0.018, 16), 'PlasticWhite', 0, 0.073, 0); put(b, LA(p, 16), 'BottleBrown', 0.06, 0.021, 0.02, 0, 0.5, PI / 2);
  put(b, CY(0.023, 0.023, 0.018, 16), 'PlasticWhite', 0.15, 0.023, 0.06, PI / 2, 0.3, 0); for (let i = 0; i < 9; i++) put(b, CY(0.005, 0.005, 0.003, 8), 'PlasticWhite', 0.1 + (i * 37 % 13) / 100, 0.0015, -0.03 + (i * 53 % 11) / 100); return g; }

export const CATALOGUE = [...bathroom, ['BrokenTiles', BrokenTiles], ['ShowerCurtain', ShowerCurtain], ['PillBottles', PillBottles],
  ['Rubble', Rubble], ['FallenCeilingTile', FallenCeilingTile], ['Bottles', Bottles], ['Bucket', Bucket], ['BoardedWindow', BoardedWindow], ['CardboardBox', CardboardBox]];
