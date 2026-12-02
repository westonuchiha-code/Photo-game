// Abandoned Living Room pack: the Living Room models left to rot (filthy materials from materials.js) and broken, plus debris
// (some shared with the Abandoned Kitchen). Names ALR_<Name>; same pivots as the living room pack.
import * as THREE from 'three';
import { PI, TILE, setSeed, put, BX, CY, node, finish } from '../kitchen/models.js';
import { CATALOGUE as LIVING } from '../living/models.js';
import { Rubble, FallenCeilingTile, Newspapers, Bottles, CardboardBox, BoardedWindow, Crate, Cans, Bucket } from '../abandoned_kitchen/models.js';
export { finish };
export const PREFIX = 'ALR_';
Object.assign(TILE, { Screen: [0.8, 0.8], GlazeTeal: [4, 4], GlazeOchre: [4, 4], GlazeWhite: [4, 4], Embers: [6, 6], Wax: [6, 6], RadiatorWhite: [1.5, 1.5], Vinyl: [3, 3], CastIron: [4, 4], Soot: [2, 2] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };
const by = (g, n) => g.getObjectByName(n);
function topple(g, rx, rz, ry = 0) {   // (as in the abandoned kitchen: turn the insides, measure from the parts, sit it on the floor)
  const p = new THREE.Group(); p.name = 'Toppled'; while (g.children.length) p.add(g.children[0]); g.add(p); p.rotation.set(rx, ry, rz); g.updateMatrixWorld(true);
  const b = new THREE.Box3(); p.traverse((o) => { for (const [, geo] of o.userData.parts || []) { geo.computeBoundingBox(); b.union(geo.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  const c = b.getCenter(new THREE.Vector3()); p.position.set(-c.x, -b.min.y, -c.z); return g;
}
const hang = (d, a, tilt = 0.13) => { d.rotation.set(0, a, tilt); d.position.y -= 0.03; };
const POSE = {
  Armchair_Velour: (g) => topple(g, -PI / 2 + 0.15, 0, 0.6),          // tipped on its back
  Sideboard: (g) => { hang(by(g, 'Door_1'), -1.2); by(g, 'Drawer_2').removeFromParent(); by(g, 'Drawer_3').position.z += 0.25; by(g, 'Door_3').rotation.y = 0.4; },
  DisplayCabinet: (g) => { by(g, 'Door_Upper_L').removeFromParent(); by(g, 'Door_Upper_R').rotation.y = 0.9; by(g, 'Door_Lower_R').rotation.y = 0.5; },
  TVUnit: (g) => { by(g, 'Door_L').removeFromParent(); by(g, 'Door_R').rotation.y = 0.6; },
  ConsoleTable: (g) => { by(g, 'Drawer_L').removeFromParent(); by(g, 'Drawer_R').position.z += 0.15; },
  RecordPlayer: (g) => { by(g, 'Lid').rotation.x = -1.1; },
  TV_CRT: (g) => topple(g, 0, PI / 2, 0.3),                            // on its side
  CoffeeTable_Marble: (g) => topple(g, PI / 2 - 0.05, 0, 0.4),          // on its edge
  SideTable_Round: (g) => topple(g, 0, PI / 2 - 0.2, -0.6),
  TableLamp_Ceramic: (g) => topple(g, 0, PI / 2 - 0.1, 0.8),
};
const living = LIVING.map(([name, make]) => [name, () => { const g = make(); if (POSE[name]) POSE[name](g); return g; }]);

// ---- living room debris ---------------------------------------------------------------------------------------------
let s = 1; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
export function ScatteredRecords() {   // vinyl records and their sleeves strewn on the floor
  const g = root('ScatteredRecords'), b = node(g, 'Body'); setSeed(701); s = 4; const sleeves = ['LinenRust', 'LinenBlue', 'VelourMustard', 'LinenGrey', 'KnitCharcoal'];
  for (let i = 0; i < 7; i++) { const x = (r() - 0.5) * 0.8, z = (r() - 0.5) * 0.6, ry = r() * PI, y = 0.002 + (i % 3) * 0.004;
    if (i % 2) put(b, CY(0.15, 0.15, 0.002, 40), 'Vinyl', x, y, z); else put(b, BX(0.31, 0.003, 0.31), sleeves[i % 5], x, y, z, 0, ry, 0); put(b, CY(0.045, 0.045, 0.0025, 20), 'LinenRust', x, y + 0.001, z, 0, 0, 0); }
  return g; }
export function BrokenVase() {   // a tall vase smashed on the floor
  const g = root('BrokenVase'), b = node(g, 'Body'); setSeed(702);
  const prof = [[0.06, 0], [0.08, 0.06], [0.07, 0.25], [0.04, 0.35], [0.035, 0.4]].map(([rr, y]) => new THREE.Vector2(rr, y));
  [[0, 1.6, 0, 0, 0.3, PI / 2 - 0.2], [1.6, 1.4, 0.15, 0.1, 1.4, PI / 2], [3.0, 1.2, -0.12, 0.14, -0.6, PI / 2 + 0.3], [4.2, 1.0, 0.05, -0.15, 2.4, PI / 2 - 0.1], [5.2, 1.0, -0.2, -0.05, 0.9, PI / 2]].forEach(([a0, len, x, z, ry, rx], i) => {
    put(b, new THREE.LatheGeometry(prof, 6, a0, len), 'GlazeTeal', x, 0.06, z, rx, ry, 0, { uv: 'keep', uu: 0.3, vv: 0.2 }); });
  return g; }

export const CATALOGUE = [...living, ['ScatteredRecords', ScatteredRecords], ['BrokenVase', BrokenVase],
  ['Rubble', Rubble], ['FallenCeilingTile', FallenCeilingTile], ['Newspapers', Newspapers], ['Bottles', Bottles], ['CardboardBox', CardboardBox], ['BoardedWindow', BoardedWindow], ['Crate', Crate], ['Cans', Cans], ['Bucket', Bucket]];
