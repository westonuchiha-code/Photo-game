// Abandoned Kitchen pack: the Home Kitchen models, left to rot (filthy materials from materials.js) and broken
// (doors hanging off, drawers pulled out, things knocked over), plus debris. Names AK_<Name>; same pivots as the kitchen pack.
import * as THREE from 'three';
import { PI, TILE, setSeed, put, RB, BX, CY, LA, TU, EX, rrect, node, CATALOGUE as KITCHEN, finish } from '../kitchen/models.js';
export { finish };
export const PREFIX = 'AK_';
// materials that were plain in the kitchen and now carry grime textures get box-projected UVs too
Object.assign(TILE, { WhitePaint: [0.7, 0.7], Oak: [1.6, 0.8], Enamel: [0.8, 0.8], Chrome: [4, 4], Ceramic: [2, 2], Liner: [0.9, 0.9], Cavity: [1.5, 1.5], TrayPlastic: [3, 3], OvenEnamel: [2, 2], Tub: [2, 2], RackCoat: [4, 4],
  Filter: [3, 3], Glass: [2, 2], ClearPlastic: [2, 2], GlazeBlue: [4, 4], ShadeInside: [3, 3], Gasket: [4, 4], NonStick: [3, 3],
  Plaster: [3, 3], CeilingTile: [1.67, 1.67], OSB: [0.9, 0.9], OldPlank: [1.2, 1.2], GalvRusty: [2, 2], Cardboard: [2.5, 2.5] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };
const by = (g, n) => g.getObjectByName(n);
// knock a model over: turn everything inside it (so the model's own pivot stays at the origin), then sit it back on the floor
function topple(g, rx, rz, ry = 0) {
  const p = new THREE.Group(); p.name = 'Toppled'; while (g.children.length) p.add(g.children[0]); g.add(p); p.rotation.set(rx, ry, rz); g.updateMatrixWorld(true);
  const b = new THREE.Box3();   // (measured from the parts: the meshes are only made later, by finish)
  p.traverse((o) => { for (const [, geo] of o.userData.parts || []) { geo.computeBoundingBox(); b.union(geo.boundingBox.clone().applyMatrix4(o.matrixWorld)); } });
  const c = b.getCenter(new THREE.Vector3()); p.position.set(-c.x, -b.min.y, -c.z); return g;
}
const POSE = {
  BaseCabinet_60: (g) => { const d = by(g, 'Door'); d.rotation.set(0, -1.25, 0.14); d.position.y -= 0.035; },   // hanging off its top hinge
  BaseCabinet_80: (g) => { by(g, 'Door_R').removeFromParent(); by(g, 'Door_L').rotation.y = -0.35; },          // a door gone
  DrawerCabinet_60: (g) => { by(g, 'Drawer_1').position.z += 0.32; by(g, 'Drawer_2').position.z += 0.07; by(g, 'Drawer_3').removeFromParent(); },
  SinkCabinet_80: (g) => { by(g, 'Door_L').rotation.y = -0.7; by(g, 'Door_R').rotation.y = 0.2; },
  WallCabinet_60: (g) => { by(g, 'Door').rotation.y = -1.9; },
  WallCabinet_80: (g) => { const p = new THREE.Group(); p.name = 'Sagging'; while (g.children.length) p.add(g.children[0]); g.add(p); p.position.x = -0.4; p.rotation.z = -0.07; p.children.forEach((c) => (c.position.x += 0.4)); by(g, 'Door_R').rotation.y = 0.45; },
  TallCabinet_60: (g) => { by(g, 'Door_Lower').rotation.y = -0.55; by(g, 'Door_Upper').rotation.y = -0.12; },
  Fridge: (g) => { by(g, 'Door_Fridge').rotation.y = 0.75; by(g, 'Door_Freezer').rotation.y = 0.15; },
  Stove: (g) => { by(g, 'Door_Oven').rotation.x = 0.95; by(g, 'Drawer').position.z += 0.15; },
  Dishwasher: (g) => { by(g, 'Door').rotation.x = 0.6; },
  Microwave: (g) => { by(g, 'Door').rotation.y = -1.0; },
  PedalBin: (g) => { by(g, 'Lid').rotation.x = -0.5; topple(g, 0, PI / 2, 0.4); },
  KitchenChair: (g) => topple(g, -PI / 2 + 0.12, 0, 0.5),
  Saucepan: (g) => { const l = by(g, 'Lid'); l.position.set(-0.22, 0.004, 0.08); l.rotation.set(0.05, 0, 0.04); },
  Toaster: (g) => { by(g, 'Lever').position.y -= 0.06; },
};
const kitchen = KITCHEN.map(([name, make]) => [name, () => { const g = make(); const k = Object.keys(POSE).find((p) => name === p || name.startsWith(p + '_')); if (k) POSE[k](g); return g; }]);

// ---- debris ---------------------------------------------------------------------------------------------------------
export function BrokenPlate() { const g = root('BrokenPlate'), b = node(g, 'Body'); setSeed(401);
  const prof = [[0.02, 0.002], [0.07, 0.002], [0.075, 0], [0.085, 0], [0.09, 0.006], [0.135, 0.018], [0.137, 0.02], [0.133, 0.021], [0.09, 0.011], [0.075, 0.008], [0.02, 0.008]].map(([r, y]) => new THREE.Vector2(r, y));
  [[0, 1.3, 0, 0, 0], [1.3, 1.1, 0.12, 0.04, 0.4], [2.4, 1.0, -0.1, 0.1, -0.3], [3.4, 0.9, 0.05, -0.12, 2.0], [4.3, 1.1, -0.14, -0.06, 1.0], [5.4, 0.9, 0.16, -0.1, -1.2]].forEach(([a0, len, x, z, ry], i) => {
    const s = new THREE.LatheGeometry(prof, 6, a0, len); put(b, s, 'Ceramic', x, 0, z, i % 2 ? PI : 0, ry, 0, { uv: 'keep', uu: 0.3, vv: 0.05 }); });
  put(b, CY(0.02, 0.02, 0.008, 12), 'Ceramic', 0.02, 0.004, -0.02); return g; }
export function Rubble() { const g = root('Rubble'), b = node(g, 'Body'); setSeed(402); let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 40; i++) { const a = r() * PI * 2, d = Math.pow(r(), 0.7) * 0.5, w = 0.02 + r() * (0.14 - d * 0.15), h = 0.012 + r() * 0.035, dd = 0.02 + r() * 0.09;
    put(b, BX(w, h, dd), 'Plaster', Math.cos(a) * d, h / 2 + Math.max(0, 0.3 - d) * 0.25 * r(), Math.sin(a) * d, (r() - 0.5) * 0.7, r() * PI, (r() - 0.5) * 0.7); }
  return g; }
export function FallenCeilingTile() { const g = root('FallenCeilingTile'), b = node(g, 'Body'); setSeed(403);
  const sh = new THREE.Shape(); sh.moveTo(-0.3, -0.3); sh.lineTo(0.3, -0.3); sh.lineTo(0.3, 0.12); sh.lineTo(0.22, 0.18); sh.lineTo(0.16, 0.3); sh.lineTo(-0.3, 0.3); sh.lineTo(-0.3, -0.3);
  put(b, EX(sh, 0.015, 0.001), 'CeilingTile', 0, 0.06, 0, -PI / 2 + 0.2, 0, 0.05); put(b, BX(0.13, 0.015, 0.1), 'CeilingTile', 0.34, 0.008, 0.2, 0.1, 0.5, 0.06);
  put(b, BX(1.2, 0.025, 0.025), 'GalvRusty', -0.1, 0.0125, -0.3, 0, 0.3, 0.0); put(b, TU([[-0.6, 0.02, -0.12], [-0.3, 0.03, -0.25], [0.0, 0.12, -0.33]], 0.006, 10, 4), 'GalvRusty'); return g; }
export function Newspapers() { const g = root('Newspapers'), b = node(g, 'Body'); setSeed(404);
  for (let i = 0; i < 7; i++) put(b, BX(0.29, 0.004, 0.4), 'Newsprint', (i % 3 - 1) * 0.006, 0.002 + i * 0.004, (i % 2) * 0.008, 0, (i - 3) * 0.04, 0);
  put(b, BX(0.29, 0.002, 0.4), 'Newsprint', 0.3, 0.001, 0.12, 0, 0.7, 0); put(b, BX(0.29, 0.002, 0.4), 'Newsprint', -0.25, 0.001, 0.2, 0, -0.4, 0.02); return g; }
export function Cans() { const g = root('Cans'), b = node(g, 'Body'); setSeed(405);
  const can = (x, z, rx = 0, rz = 0, sy = 1, y = 0.06) => { put(b, CY(0.033, 0.033, 0.12, 20), 'Chrome', x, y, z, rx, 0, rz, { sy, uv: 'keep', uu: 0.2, vv: 0.12 }); };
  can(0, 0); can(0.08, 0.03); can(-0.05, 0.12, PI / 2, 0, 1, 0.033); can(0.12, -0.08, 0, 0.2, 0.35, 0.022); return g; }
export function Bottles() { const g = root('Bottles'), b = node(g, 'Body'); setSeed(406);
  const prof = [[0, 0], [0.035, 0], [0.037, 0.01], [0.037, 0.18], [0.03, 0.22], [0.014, 0.25], [0.013, 0.3], [0.015, 0.305], [0, 0.305]];
  put(b, LA(prof, 20), 'BottleGreen', 0, 0, 0); put(b, LA(prof, 20), 'BottleBrown', 0.1, 0, 0.03, 0, 0, 0, { sy: 0.85 }); put(b, LA(prof, 20), 'BottleGreen', -0.05, 0.037, 0.16, 0, 0.6, PI / 2); return g; }
export function CardboardBox() { const g = root('CardboardBox'), b = node(g, 'Body'); setSeed(407); const W = 0.5, H = 0.36, D = 0.38, t = 0.005;
  for (const s of [-1, 1]) { put(b, BX(W, H, t), 'Cardboard', 0, H / 2, s * D / 2); put(b, BX(t, H, D), 'Cardboard', s * W / 2, H / 2, 0); }
  put(b, BX(W, t, D), 'Cardboard', 0, t / 2, 0);
  for (const s of [-1, 1]) { put(b, BX(W, t, D / 2), 'Cardboard', 0, H + Math.sin(1.1) * D / 4, s * (D / 2 + Math.cos(1.1) * D / 4), s * -1.1, 0, 0); put(b, BX(W / 2, t, D), 'Cardboard', s * (W / 2 + 0.11), H - 0.05, 0, 0, 0, s * 2.3); }
  return g; }
export function Bucket() { const g = root('Bucket'), b = node(g, 'Body'); setSeed(408);
  put(b, LA([[0, 0.003], [0.12, 0.003], [0.125, 0.012], [0.15, 0.28], [0.155, 0.29], [0.152, 0.295], [0.145, 0.285], [0.118, 0.015], [0, 0.015]], 32), 'GalvRusty', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 2.5, vv: 0.6 });
  for (const s of [-1, 1]) put(b, CY(0.012, 0.012, 0.01, 10), 'GalvRusty', s * 0.152, 0.26, 0, 0, 0, PI / 2);
  put(b, TU([[-0.155, 0.26, 0], [-0.1, 0.3, 0.12], [0, 0.31, 0.16], [0.1, 0.3, 0.12], [0.155, 0.26, 0]], 0.003, 16, 5), 'GalvRusty'); return g; }
export function Crate() { const g = root('Crate'), b = node(g, 'Body'); setSeed(409); const W = 0.6, H = 0.4, D = 0.4;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { put(b, BX(W, 0.1, 0.018), 'OldPlank', 0, 0.06 + i * 0.13, s * (D / 2 - 0.009), 0, 0, 0, { grain: 'x' }); put(b, BX(0.018, 0.1, D - 0.036), 'OldPlank', s * (W / 2 - 0.009), 0.06 + i * 0.13, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, BX(0.04, H, 0.04), 'OldPlank', sx * (W / 2 - 0.04), H / 2, sz * (D / 2 - 0.04));
  for (let i = 0; i < 4; i++) put(b, BX(W - 0.04, 0.016, 0.09), 'OldPlank', 0, 0.01, -0.15 + i * 0.1, 0, 0, 0, { grain: 'x' }); return g; }
export function BoardedWindow() {   // 1.0 x 1.2 window opening, frame peeling, boarded with OSB and planks; pivot at the bottom of the back
  const g = root('BoardedWindow'), b = node(g, 'Body'); setSeed(410); const W = 1.0, H = 1.2;
  const fr = rrect(W + 0.12, H + 0.12, 0.004); rrect(W, H, 0.002, fr, 0, 0, true); put(b, EX(fr, 0.05, 0.003), 'WhitePaint', 0, H / 2 + 0.06, 0.025);
  put(b, BX(W + 0.1, 0.05, 0.12), 'WhitePaint', 0, 0.025, 0.06);
  put(b, BX(W - 0.02, H - 0.1, 0.012), 'OSB', 0.0, H / 2 + 0.08, 0.056, 0, 0, 0.02);
  [[0.95, 0.5, -0.5], [0.9, 0.85, 0.42], [1.25, 0.6, 0.95]].forEach(([len, y, a], i) => { put(b, BX(len, 0.1, 0.022), 'OldPlank', (i - 1) * 0.06, y, 0.075 + i * 0.022, 0, 0, a, { grain: 'x' });
    for (const s of [-1, 1]) put(b, CY(0.006, 0.006, 0.006, 8), 'Nail', (i - 1) * 0.06 + s * Math.cos(a) * len * 0.42, y + s * Math.sin(a) * len * 0.42, 0.088 + i * 0.022, PI / 2); });
  return g; }

export const CATALOGUE = [...kitchen,
  ['BrokenPlate', BrokenPlate], ['Rubble', Rubble], ['FallenCeilingTile', FallenCeilingTile], ['Newspapers', Newspapers], ['Cans', Cans], ['Bottles', Bottles],
  ['CardboardBox', CardboardBox], ['Bucket', Bucket], ['Crate', Crate], ['BoardedWindow', BoardedWindow]];
