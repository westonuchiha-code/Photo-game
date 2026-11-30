// The latest photo batch placed in the phone game (POLISH_NOTES 162): the ivy cabaret and rust snack bar under the
// railway in Midtown; the covered night walkway and the station square (the street side of Yomihara-higashi station)
// in Eastside; sticker-papered poles and grey utility boxes on the pavements.
//   placePhotoSets(S, id)         the buildings, on their reserved lots (district.js LOTS: cabaret, walkway, stationsq)
//   pavementProps(put, grid, r)   poles + boxes, through dressPSX's put (which refuses anything in the way)
import * as THREE from 'three';
import { makeCabaretCorner, makeNightWalkway, makeStationSquare, makeStickerPoleHello, makeStickerPoleChips, makeHashtagBox } from './models/props147.js';

// set (x, z) local -> world for a set at (cx, cz) turned by ry (0 or PI) and scaled by k
const T = (cx, cz, ry, k) => (x, z) => (ry ? [cx - x * k, cz - z * k] : [cx + x * k, cz + z * k]);
const R = (f) => (x0, x1, z0, z1) => { const [a, b] = f(x0, z0), [c, d] = f(x1, z1); return [Math.min(a, c), Math.max(a, c), Math.min(b, d), Math.max(b, d)]; };
const noLights = (g) => { const L = []; g.traverse((o) => { if (o.isLight) L.push(o); }); L.forEach((l) => l.parent.remove(l)); return g; };

export function placePhotoSets(S, id) { const { put, rect, areas, floors } = S, area = (x0, x1, z0, z1) => areas.push({ minX: x0, maxX: x1, minZ: z0, maxZ: z1 });
  if (id === 'west') {   // the cabaret corner, facing the railway street
    const cx = 211, cz = 75, f = T(cx, cz, 0, 1), r = R(f), g = makeCabaretCorner(); g.position.set(cx, 0.14, cz); put(g);
    for (const c of [[-8.6, -0.6, -8, 0.4], [0.35, 11.5, -7.6, -0.3], [9.9, 11.3, -0.5, 0.3], [-9.55, -9.25, 1.45, 1.75], [0, 0.4, 1.6, 2.0], [12.2, 12.4, 0.5, 0.7]]) rect(...r(...c));
    area(197, 225, cz + 0.45, 77.2); floors.push([197, 225, 64, 77, 0.14]); }
  if (id === 'east') {
    { // the night walkway, its mouth on the railway street
      const cx = 316, cz = 63, f = T(cx, cz, 0, 1), r = R(f), g = noLights(makeNightWalkway()); g.position.set(cx, 0.14, cz); put(g);
      for (const c of [[-7, -5.8, -14, 14], [5.8, 7, -14, 14], [-7, 7, -14.4, -13.5], [4.2, 5.6, -5.2, 6.3], [1.3, 4.3, -1.1, 1.1], [-6.4, -4.0, -13.1, -11.6]]) rect(...r(...c));
      for (let k = 0; k < 5; k++) for (const sx of [-1, 1]) { const z = -14 + 3 + k * 5.5, x = sx * 5.6; rect(...r(x - 0.56, x + 0.56, z - 0.56, z + 0.56)); }
      area(...r(-5.7, 5.7, -13.3, 14.2).flatMap((v) => v)); floors.push([...r(-6, 6, -14, 14), 0.14]); }
    { // the station square, turned to face the street under the platform, a size smaller to fit its lot
      const cx = 390, cz = 101.2, k = 0.9, f = T(cx, cz, Math.PI, k), r = R(f), g = makeStationSquare({ jp: '夜見原東駅', en: 'Yomihara-higashi Station', people: false }); noLights(g); g.position.set(cx, 0.14, cz); g.rotation.y = Math.PI; g.scale.setScalar(k); put(g);
      for (const c of [[-11.5, 11.2, -15.3, -8], [-20, -11.5, -15.3, -6], [12, 20, -6, 2.6], [12, 19, 2.0, 2.4], [12.4, 19.2, 2.4, 3.3], [-12.4, -11.6, 1.9, 3.3]]) rect(...r(...c));
      for (const [x, z, rad] of [[-7, 3, 0.75], [1.5, -1.5, 0.75], [4.8, -3, 0.75], [-11, 1, 0.12], [-2.5, -4, 0.12], [8.8, -5, 0.12]]) { const [wx, wz] = f(x, z); S.colliders.push({ type: 'circle', x: wx, z: wz, r: rad * k }); }
      for (const a of [[-20, 12, -7.9, 11], [12, 20, 3.4, 11]]) { const [x0, x1, z0, z1] = r(...a); area(x0, x1, z0, z1); } floors.push([372, 408, 91, 112, 0.14]); } } }

// ---- pavement props: a sticker pole or a grey box here and there along the east-west streets' pavements
export async function pavementProps(put, grid, rand, hums = null) { const { xs, zs, road: RH, walk: WH } = grid; let n = 0;
  const bare = (mk) => () => { const g = mk(); g.traverse((o) => { if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && Math.abs(o.rotation.x + Math.PI / 2) < 0.01 && o.position.y < 0.01) o.visible = false; }); return g; };
  const poles = [bare(makeStickerPoleHello), bare(makeStickerPoleChips)], box = bare(makeHashtagBox);
  for (const z of zs) for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i] + RH + 8, x1 = xs[i + 1] - RH - 8; for (let x = x0 + rand() * 10; x < x1; x += 14 + rand() * 12) { const sd = rand() < 0.5 ? -1 : 1, kind = rand();
      if (kind < 0.45) { if (await put(poles[Math.floor(rand() * 2)], x, z + sd * (RH + 0.55), rand() * 6.28, 0.14, true, 0.16)) n++; }
      else if (kind < 0.75) { const bz = z + sd * (WH - 0.32); if (await put(box, x, bz, sd > 0 ? Math.PI : 0, 0.14, true)) { n++; if (hums) hums.push({ s: 'electric_transformer_hum', x, y: 0.8, z: bz, vol: 0.03, range: 3.5 }); } } } }
  return n; }
