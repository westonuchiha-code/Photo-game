// Abandoned Bedroom pack: the Bedroom models left to rot (filthy materials from materials.js) and broken, plus debris
// (some shared with the Abandoned Kitchen). Names ABR_<Name>; same pivots as the bedroom pack.
import * as THREE from 'three';
import { PI, TILE, setSeed, put, RB, BX, node, finish } from '../kitchen/models.js';
import { CATALOGUE as BEDROOM, soft, BOOKS } from '../bedroom/models.js';
import { Rubble, FallenCeilingTile, Newspapers, Bottles, CardboardBox, BoardedWindow, Crate } from '../abandoned_kitchen/models.js';
export { finish };
export const PREFIX = 'ABR_';
Object.assign(TILE, { Mirror: [1.2, 1.2], PlasticWhite: [2, 2] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };
const by = (g, n) => g.getObjectByName(n);
function topple(g, rx, rz, ry = 0) {   // (as in the abandoned kitchen: turn the insides, measure from the parts, sit it on the floor)
  const p = new THREE.Group(); p.name = 'Toppled'; while (g.children.length) p.add(g.children[0]); g.add(p); p.rotation.set(rx, ry, rz); g.updateMatrixWorld(true);
  const b = new THREE.Box3(); p.traverse((o) => { for (const [, geo] of o.userData.parts || []) { geo.computeBoundingBox(); b.union(geo.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  const c = b.getCenter(new THREE.Vector3()); p.position.set(-c.x, -b.min.y, -c.z); return g;
}
const hang = (d, a, tilt = 0.13) => { d.rotation.set(0, a, tilt); d.position.y -= 0.03; };   // a door hanging off its top hinge
const POSE = {
  Bed_Single_DarkWood: (g) => { const b = by(g, 'Body'); b.rotation.x = -0.06; b.position.y = -0.055; b.position.z = 0.0; },   // a leg gone at the foot: the bed slumps
  Wardrobe_Walnut: (g) => { hang(by(g, 'Door_L'), -1.3); by(g, 'Door_R').rotation.y = 0.35; },
  Wardrobe_Ash: (g) => { by(g, 'Door_R').removeFromParent(); by(g, 'Door_L').rotation.y = -0.5; },
  ChestOfDrawers_Walnut: (g) => { by(g, 'Drawer_1').position.z += 0.28; by(g, 'Drawer_2').removeFromParent(); by(g, 'Drawer_3').position.z += 0.1; },
  ChestOfDrawers_Ash: (g) => { by(g, 'Drawer_2').position.z += 0.2; by(g, 'Drawer_4').position.z += 0.32; },
  Nightstand_Walnut: (g) => { by(g, 'Drawer').position.z += 0.15; },
  Nightstand_Ash: (g) => { by(g, 'Drawer').removeFromParent(); },
  Dresser: (g) => { by(g, 'Drawer_L').removeFromParent(); by(g, 'Drawer_R').position.z += 0.12; by(g, 'Mirror').rotation.x = 0.45; },
  WritingDesk: (g) => { by(g, 'Drawer').position.z += 0.2; },
  DeskChair: (g) => topple(g, -PI / 2 + 0.1, 0, 0.7),
  DressingStool: (g) => topple(g, 0, PI / 2 - 0.35, -0.4),
  CoatStand: (g) => topple(g, 0, PI / 2 - 0.04, 0.5),
  BlanketChest: (g) => { by(g, 'Lid').rotation.x = -1.25; },
  JewelleryBox: (g) => { by(g, 'Lid').rotation.x = -1.9; },
  PictureFrame_Large: (g) => { by(g, 'Body').rotation.z = -0.12; },
  PictureFrame_Small: (g) => { by(g, 'Body').rotation.z = 0.2; },
};
const bedroom = BEDROOM.map(([name, make]) => [name, () => { const g = make(); if (POSE[name]) POSE[name](g); return g; }]);

// ---- bedroom debris -------------------------------------------------------------------------------------------------
let s = 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
export function ClothesPile() {   // clothes dumped in a heap
  const g = root('ClothesPile'), b = node(g, 'Body'); setSeed(601); s = 5; const mats = ['Denim', 'PlaidNavy', 'LinenRust', 'Knit', 'PlaidRed', 'LinenGrey', 'Denim', 'Chenille'];
  mats.forEach((m, i) => { const w = 0.35 + r() * 0.25, d = 0.25 + r() * 0.2, a = r() * PI * 2, rr = (i < 4 ? 0.12 : 0.05) * r();
    put(b, soft(w, 0.05 + r() * 0.03, d, 0.5, 0.6, 18, 10, 0.4), m, Math.cos(a) * rr, 0.025 + i * 0.022, Math.sin(a) * rr, (r() - 0.5) * 0.3, r() * PI, (r() - 0.5) * 0.3); });
  return g; }
export function OldMattress() {   // a bare, stained single mattress dumped on the floor
  const g = root('OldMattress'), b = node(g, 'Body'); setSeed(602); put(b, RB(0.9, 0.2, 1.9, 0.05, 3), 'Cotton', 0, 0.1, 0, 0, 0.15, 0); return g; }
export function FallenBooks() {   // books spilled on the floor, some lying open
  const g = root('FallenBooks'), b = node(g, 'Body'); setSeed(603); s = 9;
  for (let i = 0; i < 9; i++) { const w = 0.14 + r() * 0.06, d = 0.2 + r() * 0.05, t = 0.02 + r() * 0.02, x = (r() - 0.5) * 0.7, z = (r() - 0.5) * 0.5, ry = r() * PI * 2, m = BOOKS[i % 6];
    if (i % 3 === 0) { for (const sd of [-1, 1]) { put(b, BX(w, 0.004, d), m, x + Math.cos(ry) * sd * w / 2, 0.006, z - Math.sin(ry) * sd * w / 2, 0, ry, sd * 0.08); put(b, BX(w - 0.01, t / 2, d - 0.01), 'Pages', x + Math.cos(ry) * sd * w / 2, 0.012 + t / 4, z - Math.sin(ry) * sd * w / 2, 0, ry, sd * 0.08); } }
    else { put(b, BX(w, t, d), m, x, t / 2 + (i % 4 === 1 ? t : 0), z, 0, ry, 0); put(b, BX(w - 0.008, t - 0.004, d + 0.001), 'Pages', x + 0.003, t / 2 + (i % 4 === 1 ? t : 0), z, 0, ry, 0); } }
  return g; }

export const CATALOGUE = [...bedroom, ['ClothesPile', ClothesPile], ['OldMattress', OldMattress], ['FallenBooks', FallenBooks],
  ['Rubble', Rubble], ['FallenCeilingTile', FallenCeilingTile], ['Newspapers', Newspapers], ['Bottles', Bottles], ['CardboardBox', CardboardBox], ['BoardedWindow', BoardedWindow], ['Crate', Crate]];
