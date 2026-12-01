// Home Kitchen pack: the models. Every model is a THREE.Group named KP_<Name>, in metres.
//   Floor pieces: pivot at the bottom centre of the footprint, front facing +Z.
//   Wall pieces (wall cabinets, shelf, hood, clock, spice rack): pivot at the bottom centre of the back, which sits on z = 0.
//   Pendant lamp: pivot at the ceiling.
// Parts that move (doors, drawers, lids) are their own child nodes with the pivot on the hinge or the slide.
// Every node's meshes are merged by material at the end, so a model is a few nodes with one mesh per material.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const PI = Math.PI, PREFIX = 'KP_';
// texture tiles per metre [u, v] for the textured materials (box-projected UVs use these, so texel density matches)
export const TILE = { Oak: [2.4, 1.2], Walnut: [1.4, 1.4], Marble: [0.9, 0.45], BrushedSteel: [2, 2], BlackPlastic: [4, 4], WhitePaint: [2, 2] };
export const finishOf = { Oak: 'Oak', White: 'WhitePaint' };
let seed = 1; export const setSeed = (n) => { seed = n; }; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// ---- parts -------------------------------------------------------------------------------------------------------
// add a part to a node: the geometry is moved into node space and given UVs, then kept as a mesh for merging
export function put(node, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, o = {}) {
  geo = geo.index ? geo : (geo.setIndex([...Array(geo.attributes.position.count).keys()]), geo);
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(o.sx || 1, o.sy || 1, o.sz || 1));
  geo.applyMatrix4(m);
  if (TILE[mat]) { if (o.uv === 'keep') scaleUV(geo, o.uu || 1, o.vv || 1, mat); else boxUV(geo, mat, o.grain); }
  for (const k of Object.keys(geo.attributes)) if (!['position', 'normal', 'uv'].includes(k)) geo.deleteAttribute(k);
  if (!geo.attributes.uv) geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
  node.userData.parts = node.userData.parts || []; node.userData.parts.push([mat, geo]); return geo;
}
export function boxUV(geo, mat, grain) {   // project from the dominant axis of each vertex normal, in metres x TILE, offset at random
  const [tu, tv] = TILE[mat], p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2), ou = rnd(), ov = rnd();
  for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
    if (ay >= ax && ay >= az) { [u, v] = grain === 'x' ? [p.getZ(i), p.getX(i)] : [p.getX(i), p.getZ(i)]; }
    else if (ax >= az) { [u, v] = grain === 'x' ? [p.getY(i), p.getZ(i)] : [p.getZ(i), p.getY(i)]; }
    else { [u, v] = grain === 'x' ? [p.getY(i), p.getX(i)] : [p.getX(i), p.getY(i)]; }
    uv[i * 2] = u * tu + ou; uv[i * 2 + 1] = v * tv + ov; }
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}
export function scaleUV(geo, uu, vv, mat) { const [tu, tv] = TILE[mat], a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * uu * tu, a.getY(i) * vv * tv); }

export const RB = (w, h, d, r = 0.004, s = 2) => new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4));
export const BX = (w, h, d) => new THREE.BoxGeometry(w, h, d);
export const CY = (rt, rb, h, s = 16, open = false) => new THREE.CylinderGeometry(rt, rb, h, s, 1, open);
export const LA = (pts, s = 24) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), s);
export const TO = (R, r, arc = PI * 2, s = 24, rs = 8) => new THREE.TorusGeometry(R, r, rs, s, arc);
export const SP = (r, ws = 14, hs = 10) => new THREE.SphereGeometry(r, ws, hs);
export function TU(pts, r, seg = 24, rs = 8, closed = false) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, 'catmullrom', 0.2), seg, r, rs, closed); }
export function EX(shape, depth, bev = 0.002) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -depth / 2); return g; }
export function rrect(w, h, r, s = new THREE.Shape(), x = 0, y = 0, hole = false) {   // rounded rectangle path centred on x, y
  const P = hole ? new THREE.Path() : s; P.moveTo(x - w / 2 + r, y - h / 2); P.lineTo(x + w / 2 - r, y - h / 2); P.quadraticCurveTo(x + w / 2, y - h / 2, x + w / 2, y - h / 2 + r);
  P.lineTo(x + w / 2, y + h / 2 - r); P.quadraticCurveTo(x + w / 2, y + h / 2, x + w / 2 - r, y + h / 2); P.lineTo(x - w / 2 + r, y + h / 2);
  P.quadraticCurveTo(x - w / 2, y + h / 2, x - w / 2, y + h / 2 - r); P.lineTo(x - w / 2, y - h / 2 + r); P.quadraticCurveTo(x - w / 2, y - h / 2, x - w / 2 + r, y - h / 2);
  if (hole) s.holes.push(P); return s;
}
export const node = (parent, name, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.name = name; g.position.set(x, y, z); parent.add(g); return g; };
export const root = (name) => { const g = new THREE.Group(); g.name = 'KP_' + name; return g; };

// finish: merge every node's parts by material into one mesh each (named node_material)
export function finish(g, M) {
  g.traverse((n) => { const parts = n.userData.parts; if (!parts) return; delete n.userData.parts; const by = {};
    for (const [m, geo] of parts) (by[m] = by[m] || []).push(geo);
    for (const [m, geos] of Object.entries(by)) { const mesh = new THREE.Mesh(mergeGeometries(geos, false), M[m]); mesh.name = `${n.name}_${m}`; mesh.castShadow = mesh.receiveShadow = true; n.add(mesh); } });
  return g;
}

// ---- shared bits ---------------------------------------------------------------------------------------------------
export function barHandle(n, x, y, z, len, vertical = true) {   // chrome bar pull on two posts; z = the face it is fixed to
  const r = 0.0055, off = 0.028;
  if (vertical) { put(n, CY(r, r, len, 12), 'Chrome', x, y, z + off); for (const s of [-1, 1]) put(n, CY(0.004, 0.004, off, 10), 'Chrome', x, y + s * (len / 2 - 0.02), z + off / 2, PI / 2); }
  else { put(n, CY(r, r, len, 12), 'Chrome', x, y, z + off, 0, 0, PI / 2); for (const s of [-1, 1]) put(n, CY(0.004, 0.004, off, 10), 'Chrome', x + s * (len / 2 - 0.02), y, z + off / 2, PI / 2); }
}
export function shakerFront(n, w, h, mat, cx = 0, cy = 0, z = 0) {   // a shaker door / drawer front: frame + recessed panel, back face at z
  const t = 0.02, f = Math.min(0.065, w * 0.2, h * 0.2);
  put(n, RB(w, f, t, 0.003), mat, cx, cy + h / 2 - f / 2, z + t / 2); put(n, RB(w, f, t, 0.003), mat, cx, cy - h / 2 + f / 2, z + t / 2);
  put(n, RB(f, h - 2 * f + 0.002, t, 0.003), mat, cx - w / 2 + f / 2, cy, z + t / 2); put(n, RB(f, h - 2 * f + 0.002, t, 0.003), mat, cx + w / 2 - f / 2, cy, z + t / 2);
  put(n, BX(w - 2 * f + 0.004, h - 2 * f + 0.004, 0.012), mat, cx, cy, z + 0.006);
}
// a hollow cabinet carcass, front at z = d/2; inside in white
export function carcass(n, w, h, d, y0, sideMat, shelves = [], top = true) {
  const t = 0.018;
  for (const s of [-1, 1]) put(n, BX(t, h, d), sideMat, s * (w / 2 - t / 2), y0 + h / 2, 0);
  put(n, BX(w - 2 * t, t, d), 'WhitePaint', 0, y0 + t / 2, 0); put(n, BX(w - 2 * t, h, 0.006), 'WhitePaint', 0, y0 + h / 2, -d / 2 + 0.003);
  if (top) put(n, BX(w - 2 * t, t, d), 'WhitePaint', 0, y0 + h - t / 2, 0);
  else for (const z of [d / 2 - 0.04, -d / 2 + 0.04]) put(n, BX(w - 2 * t, t, 0.08), 'WhitePaint', 0, y0 + h - t / 2, z);
  for (const y of shelves) put(n, BX(w - 2 * t - 0.004, t, d - 0.03), 'WhitePaint', 0, y0 + y, 0.01);
}
// a door hung on its left (side -1) or right (side 1) edge: the node sits on the hinge line, the door is drawn out from it
export function door(g, name, side, w, h, x, y, zFront, mat, handleAt = 'top', pull = 'bar') {
  const hx = x + (side < 0 ? -w / 2 : w / 2), n = node(g, name, hx, y, zFront), cx = -side * w / 2;
  shakerFront(n, w, h, mat, cx, 0, 0);
  const px = cx - side * (w / 2 - 0.045), py = handleAt === 'top' ? h / 2 - 0.12 : handleAt === 'bottom' ? -h / 2 + 0.12 : 0;
  if (pull === 'knob') knob(n, px, py, 0.02); else barHandle(n, px, py, 0.02, Math.min(0.16, h * 0.4), true); return n;
}
export function knob(n, x, y, z, mat = 'Brass') { put(n, LA([[0, 0], [0.008, 0], [0.006, 0.012], [0.016, 0.02], [0.017, 0.028], [0.012, 0.034], [0, 0.035]], 18), mat, x, y, z, PI / 2); }
export function drawer(g, name, w, h, y, zFront, depth, mat, pull = 'bar') {   // slides along +z: front, handle (a bar, or 'knob': two knobs) and the box behind it
  const n = node(g, name, 0, y, zFront); shakerFront(n, w, h, mat, 0, 0, 0);
  if (pull === 'knob') { for (const s of w > 0.5 ? [-1, 1] : [0]) knob(n, s * w * 0.25, 0, 0.02); } else barHandle(n, 0, 0, 0.02, Math.min(0.32, w * 0.5), false);
  const bw = w - 0.07, bh = Math.max(0.06, h - 0.06), t = 0.012;
  for (const s of [-1, 1]) put(n, BX(t, bh, depth), 'WhitePaint', s * (bw / 2 - t / 2), -h / 2 + 0.03 + bh / 2, -depth / 2);
  put(n, BX(bw, t, depth), 'WhitePaint', 0, -h / 2 + 0.03 + t / 2, -depth / 2); put(n, BX(bw, bh, t), 'WhitePaint', 0, -h / 2 + 0.03 + bh / 2, -depth + t / 2);
  return n;
}
export function plinth(g, w, d) { put(g, BX(w - 0.004, 0.1, d - 0.06), 'BlackPlastic', 0, 0.05, -0.03); }
export function worktop(g, w, d = 0.62, hole = null) {   // marble top on y 0.87..0.9; hole: [w, d, z] for a sink
  if (!hole) { put(g, RB(w, 0.03, d, 0.004), 'Marble', 0, 0.885, 0.01, 0, 0, 0, { grain: 'x' }); return; }
  const s = rrect(w, d, 0.002); rrect(hole[0], hole[1], 0.04, s, 0, -hole[2], true);
  put(g, EX(s, 0.026, 0.002), 'Marble', 0, 0.885, 0.01, -PI / 2, 0, 0, { grain: 'x' });
}

// ---- cabinets (finish: 'Oak' | 'White') --------------------------------------------------------------------------------
const BH = 0.77, BD = 0.56, BY = 0.1;   // base carcass height, depth, plinth height
export function BaseCabinet({ w = 0.6, doors = 1, finish: fin = 'Oak' } = {}) {
  const g = root(`BaseCabinet_${w * 100}_${fin}`), F = finishOf[fin], body = node(g, 'Body'); seed = 11;
  carcass(body, w, BH, BD, BY, F, [0.38], false); plinth(body, w, BD); worktop(body, w);
  const zf = BD / 2, dh = BH - 0.006, dy = BY + BH / 2;
  if (doors === 1) door(g, 'Door', -1, w - 0.004, dh, 0, dy, zf, F, 'top');
  else { const dw = w / 2 - 0.003; door(g, 'Door_L', -1, dw, dh, -w / 4, dy, zf, F, 'top'); door(g, 'Door_R', 1, dw, dh, w / 4, dy, zf, F, 'top'); }
  return g;
}
export function DrawerCabinet({ w = 0.6, finish: fin = 'Oak' } = {}) {
  const g = root(`DrawerCabinet_${w * 100}_${fin}`), F = finishOf[fin], body = node(g, 'Body'); seed = 12;
  carcass(body, w, BH, BD, BY, F, [], false); plinth(body, w, BD); worktop(body, w);
  const hs = [0.17, 0.27, 0.32]; let y = BY + BH;
  hs.forEach((h, i) => { y -= h; drawer(g, `Drawer_${i + 1}`, w - 0.004, h - 0.004, y + h / 2, BD / 2, BD - 0.06, F); });
  return g;
}
export function SinkCabinet({ w = 0.8, finish: fin = 'Oak' } = {}) {
  const g = root(`SinkCabinet_${w * 100}_${fin}`), F = finishOf[fin], body = node(g, 'Body'); seed = 13;
  carcass(body, w, BH, BD, BY, F, [], false); plinth(body, w, BD);
  const bw = 0.5, bd = 0.4, bz = 0.02, depth = 0.18; worktop(body, w, 0.62, [bw, bd, bz]);
  // steel basin: walls, floor, a rim over the hole, the plughole
  const t = 0.004, y1 = 0.87;
  for (const s of [-1, 1]) { put(body, BX(t, depth, bd), 'BrushedSteel', s * (bw / 2 - t / 2), y1 - depth / 2, bz); put(body, BX(bw, depth, t), 'BrushedSteel', 0, y1 - depth / 2, bz + s * (bd / 2 - t / 2)); }
  put(body, BX(bw, t, bd), 'BrushedSteel', 0, y1 - depth, bz);
  const rim = rrect(bw + 0.03, bd + 0.03, 0.05); rrect(bw - 0.004, bd - 0.004, 0.04, rim, 0, 0, true); put(body, EX(rim, 0.003, 0.001), 'BrushedSteel', 0, 0.9015, bz, -PI / 2);
  put(body, CY(0.035, 0.035, 0.004, 24), 'Chrome', 0, y1 - depth + 0.004, bz); put(body, CY(0.022, 0.022, 0.005, 16), 'BlackPlastic', 0, y1 - depth + 0.005, bz);
  // mixer tap behind the basin
  const tz = bz - bd / 2 - 0.05;
  put(body, LA([[0, 0], [0.028, 0], [0.028, 0.01], [0.02, 0.03], [0.016, 0.2], [0, 0.2]], 20), 'Chrome', 0, 0.9, tz);
  put(body, TU([[0, 1.09, tz], [0, 1.2, tz + 0.02], [0, 1.2, tz + 0.12], [0, 1.13, tz + 0.18]], 0.012, 24, 10), 'Chrome');
  put(body, CY(0.013, 0.012, 0.02, 12), 'Chrome', 0, 1.125, tz + 0.18);
  put(body, RB(0.012, 0.012, 0.09, 0.005), 'Chrome', 0.028, 1.05, tz + 0.03, -0.25, 0, 0); put(body, CY(0.012, 0.012, 0.02, 12), 'Chrome', 0.028, 1.04, tz, 0, 0, PI / 2);
  const dw = w / 2 - 0.003, dh = BH - 0.006, dy = BY + BH / 2;
  door(g, 'Door_L', -1, dw, dh, -w / 4, dy, BD / 2, F, 'top'); door(g, 'Door_R', 1, dw, dh, w / 4, dy, BD / 2, F, 'top');
  return g;
}
const WH = 0.72, WD = 0.33;
export function WallCabinet({ w = 0.6, doors = 1, finish: fin = 'Oak' } = {}) {   // pivot: bottom of the back (z = 0 is the wall)
  const g = root(`WallCabinet_${w * 100}_${fin}`), F = finishOf[fin], body = node(g, 'Body'); seed = 14;
  carcass(body, w, WH, WD, 0, F, [0.24, 0.48], true); body.position.z = WD / 2;
  put(body, BX(w, 0.018, WD), F, 0, WH - 0.009, 0); put(body, BX(w, 0.018, WD), F, 0, 0.009, 0);
  const zf = WD, dh = WH - 0.004;
  if (doors === 1) door(g, 'Door', -1, w - 0.004, dh, 0, WH / 2, zf, F, 'bottom');
  else { const dw = w / 2 - 0.003; door(g, 'Door_L', -1, dw, dh, -w / 4, WH / 2, zf, F, 'bottom'); door(g, 'Door_R', 1, dw, dh, w / 4, WH / 2, zf, F, 'bottom'); }
  return g;
}
export function TallCabinet({ w = 0.6, finish: fin = 'Oak' } = {}) {   // pantry, 2.1 m
  const g = root(`TallCabinet_${w * 100}_${fin}`), F = finishOf[fin], body = node(g, 'Body'); seed = 15;
  const H = 2.0; carcass(body, w, H, BD, BY, F, [0.4, 0.75, 1.1, 1.4, 1.7], true); plinth(body, w, BD);
  put(body, BX(w, 0.018, BD), F, 0, BY + H - 0.009, 0);
  door(g, 'Door_Lower', -1, w - 0.004, 1.35, 0, BY + 0.675, BD / 2, F, 'top');
  door(g, 'Door_Upper', -1, w - 0.004, H - 1.36, 0, BY + 1.355 + (H - 1.36) / 2, BD / 2, F, 'bottom');
  return g;
}
export function Worktop({ w = 0.6 } = {}) {   // a loose 3 cm marble worktop (over a dishwasher, or for your own runs); pivot at the bottom centre of the slab
  const g = root(`Worktop_${w * 100}`), b = node(g, 'Body'); seed = 17; worktop(b, w); b.position.y = -0.87; return g;
}
export function WallShelf({ w = 0.8 } = {}) {   // oak plank on two black steel brackets; pivot bottom of the back
  const g = root(`WallShelf_${w * 100}`), b = node(g, 'Body'); seed = 16;
  put(b, RB(w, 0.028, 0.24, 0.004), 'Oak', 0, 0.2 + 0.014, 0.12, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(0, 0.2); sh.lineTo(0.2, 0.2); sh.lineTo(0.2, 0.18); sh.lineTo(0.03, 0.18); sh.quadraticCurveTo(0.02, 0.05, 0.02, 0.0); sh.lineTo(0, 0);
    put(b, EX(sh, 0.02, 0.001), 'BlackMetal', s * (w / 2 - 0.1), 0, 0.001, 0, -PI / 2, 0); }
  return g;
}

// ---- appliances ----------------------------------------------------------------------------------------------------
export function Fridge() {   // 0.6 x 1.75 x 0.66, top freezer; doors hinge on the right
  const g = root('Fridge'), b = node(g, 'Body'); seed = 21; const W = 0.6, H = 1.75, D = 0.6, t = 0.03;
  for (const s of [-1, 1]) put(b, RB(t, H - 0.04, D, 0.008), 'Enamel', s * (W / 2 - t / 2), 0.04 + (H - 0.04) / 2, 0);
  put(b, RB(W, t, D, 0.008), 'Enamel', 0, H - t / 2, 0); put(b, BX(W - 2 * t, 0.06, D), 'Enamel', 0, 0.07, 0); put(b, BX(W - 2 * t, H - 0.1, t), 'Enamel', 0, 0.05 + (H - 0.1) / 2, -D / 2 + t / 2);
  put(b, BX(W - 2 * t, 0.03, D - t), 'Enamel', 0, 1.24, t / 2);   // divider between freezer and fridge
  put(b, BX(W - 0.01, 0.04, 0.02), 'BlackPlastic', 0, 0.02, D / 2 - 0.03);   // kick grille
  for (let i = 0; i < 5; i++) put(b, BX(W - 0.05, 0.004, 0.004), 'Chrome', 0, 0.012 + i * 0.007, D / 2 - 0.019);
  // inside: liner, glass shelves, crisper drawers
  put(b, BX(W - 2 * t - 0.002, H - 0.14, 0.004), 'Liner', 0, 0.1 + (H - 0.14) / 2, -D / 2 + t + 0.002);
  for (const y of [0.52, 0.8, 1.02]) put(b, BX(W - 2 * t - 0.004, 0.006, D - t - 0.04), 'Glass', 0, y, 0.0);
  for (const s of [-1, 1]) { put(b, RB(0.25, 0.2, D - t - 0.06, 0.006), 'ClearPlastic', s * 0.13, 0.22, 0); }
  put(b, BX(W - 2 * t - 0.004, 0.006, D - t - 0.04), 'Glass', 0, 1.48, 0);
  // doors: freezer on top, fridge below; door bins inside
  const mk = (name, h, y) => { const n = node(g, name, W / 2, y, D / 2); put(n, RB(W - 0.004, h, 0.055, 0.012, 3), 'Enamel', -W / 2, 0, 0.0275);
    put(n, BX(W - 0.07, h - 0.07, 0.012), 'Liner', -W / 2, 0, -0.004); put(n, CY(0.009, 0.009, h * 0.55, 12), 'BrushedSteel', -W + 0.04, h * 0.05, 0.075, 0, 0, 0, { uv: 'keep' });
    for (const s of [-1, 1]) put(n, CY(0.006, 0.006, 0.02, 10), 'BrushedSteel', -W + 0.04, h * 0.05 + s * h * 0.24, 0.063, PI / 2, 0, 0, { uv: 'keep' });
    put(n, RB(W - 0.004, 0.012, 0.012, 0.005), 'Gasket', -W / 2, -h / 2 + 0.01, -0.01); put(n, RB(W - 0.004, 0.012, 0.012, 0.005), 'Gasket', -W / 2, h / 2 - 0.01, -0.01); return n; };
  const fz = mk('Door_Freezer', 0.49, 1.25 + 0.245), fr = mk('Door_Fridge', 1.13, 0.11 + 0.565 + 0.003);
  for (const y of [-0.35, -0.05, 0.25]) { put(fr, BX(W - 0.1, 0.08, 0.09), 'ClearPlastic', -W / 2, y, -0.055); }
  return g;
}
export function Stove() {   // freestanding electric cooker 0.6 x 0.92 (1.1 with the back panel) x 0.62
  const g = root('Stove'), b = node(g, 'Body'); seed = 22; const W = 0.6, D = 0.6, H = 0.9;
  for (const s of [-1, 1]) put(b, RB(0.03, H - 0.02, D, 0.006), 'Enamel', s * (W / 2 - 0.015), (H - 0.02) / 2, 0);
  put(b, BX(W - 0.06, H - 0.02, 0.02), 'Enamel', 0, (H - 0.02) / 2, -D / 2 + 0.01);
  put(b, RB(W, 0.025, D + 0.01, 0.006), 'Enamel', 0, H - 0.0125, 0.005);
  put(b, BX(W - 0.06, 0.02, D - 0.02), 'Enamel', 0, 0.16, 0.0); put(b, BX(W - 0.06, 0.012, D - 0.02), 'Enamel', 0, 0.006, 0.0);
  put(b, BX(W - 0.06, 0.06, 0.02), 'Enamel', 0, H - 0.055, D / 2 - 0.01);   // control strip under the top
  // oven cavity: dark enamel box with a wire rack
  const cy0 = 0.17, ch = 0.6; put(b, BX(W - 0.06, ch, 0.006), 'OvenEnamel', 0, cy0 + ch / 2, -D / 2 + 0.03);
  for (const s of [-1, 1]) put(b, BX(0.006, ch, D - 0.06), 'OvenEnamel', s * (W / 2 - 0.033), cy0 + ch / 2, 0);
  put(b, BX(W - 0.06, 0.006, D - 0.06), 'OvenEnamel', 0, cy0 + ch, 0); put(b, BX(W - 0.06, 0.006, D - 0.06), 'OvenEnamel', 0, cy0 + 0.003, 0);
  const ry = cy0 + 0.26; put(b, TU([[-0.25, ry, -0.24], [0.25, ry, -0.24], [0.25, ry, 0.24], [-0.25, ry, 0.24]], 0.003, 32, 6, true), 'Chrome');
  for (let i = 0; i < 9; i++) put(b, CY(0.0025, 0.0025, 0.48, 6), 'Chrome', -0.2 + i * 0.05, ry, 0, PI / 2);
  // hob: four coil rings on chrome drip pans
  const rings = [[-0.14, -0.13, 0.085], [0.14, -0.13, 0.07], [-0.14, 0.14, 0.07], [0.14, 0.14, 0.085]];
  for (const [x, z, r] of rings) { put(b, LA([[0, 0], [r + 0.02, 0], [r + 0.03, 0.006], [r + 0.032, 0.008]], 28), 'Chrome', x, H - 0.002, z);
    for (let k = 1; k <= 3; k++) put(b, TO(r * k / 3.2, 0.005, PI * 2, 28, 6), 'Coil', x, H + 0.012, z, PI / 2); put(b, BX(r * 2, 0.008, 0.012), 'Coil', x, H + 0.01, z); }
  // back panel with knobs and a clock
  put(b, RB(W, 0.18, 0.05, 0.008), 'Enamel', 0, H + 0.09, -D / 2 + 0.025);
  put(b, BX(0.07, 0.03, 0.002), 'DarkGlass', 0, H + 0.11, -D / 2 + 0.051); put(b, BX(0.05, 0.016, 0.002), 'Display', 0, H + 0.11, -D / 2 + 0.0522);
  for (const x of [-0.24, -0.16, 0.16, 0.24]) put(b, LA([[0, 0], [0.019, 0], [0.019, 0.012], [0.015, 0.024], [0, 0.026]], 18), 'BlackPlastic', x, H + 0.1, -D / 2 + 0.05, PI / 2, 0, 0, { uv: 'keep' });
  for (const x of [-0.24, -0.16, 0.16, 0.24]) put(b, BX(0.004, 0.02, 0.004), 'Chrome', x, H + 0.1, -D / 2 + 0.077);
  // oven door: hinges at the bottom, folds down
  const dn = node(g, 'Door_Oven', 0, 0.165, D / 2), dh = 0.62;
  put(dn, RB(W - 0.006, dh, 0.04, 0.006), 'Enamel', 0, dh / 2, 0.02); put(dn, RB(0.4, 0.26, 0.004, 0.02), 'DarkGlass', 0, dh / 2 + 0.03, 0.041);
  barHandle(dn, 0, dh - 0.06, 0.04, 0.48, false);
  // storage drawer at the bottom
  const dr = node(g, 'Drawer', 0, 0.085, D / 2); put(dr, RB(W - 0.006, 0.15, 0.025, 0.006), 'Enamel', 0, 0, 0.0125);
  put(dr, BX(0.18, 0.012, 0.012), 'BlackPlastic', 0, 0.045, 0.03); put(dr, BX(W - 0.08, 0.12, 0.45), 'OvenEnamel', 0, -0.005, -0.23);
  return g;
}
export function RangeHood() {   // chimney hood, 0.6 wide; pivot at the bottom of the back (mount the bottom ~0.65 m above the hob)
  const g = root('RangeHood'), b = node(g, 'Body'); seed = 23;
  const c = CY(0.18, 0.46, 0.16, 4, true); c.rotateY(PI / 4); put(b, c, 'BrushedSteel', 0, 0.12, 0.25, 0, 0, 0, { sx: 1.0, sz: 0.62 });
  put(b, RB(0.6, 0.04, 0.5, 0.004), 'BrushedSteel', 0, 0.02, 0.25); put(b, BX(0.56, 0.004, 0.46), 'Filter', 0, 0.0, 0.25);
  for (let i = 0; i < 2; i++) { put(b, CY(0.022, 0.022, 0.004, 16), 'Bulb', (i ? 1 : -1) * 0.18, -0.001, 0.38); }
  put(b, RB(0.26, 0.75, 0.24, 0.004), 'BrushedSteel', 0, 0.2 + 0.375, 0.12); put(b, BX(0.18, 0.012, 0.004), 'BlackPlastic', 0, 0.02, 0.5);
  for (let i = 0; i < 3; i++) put(b, BX(0.014, 0.008, 0.004), 'Chrome', -0.03 + i * 0.03, 0.02, 0.503);
  return g;
}
export function Dishwasher() {   // 0.6 x 0.82 x 0.57: slides under a 0.9 m worktop
  const g = root('Dishwasher'), b = node(g, 'Body'); seed = 24; const W = 0.596, D = 0.56, H = 0.82;
  for (const s of [-1, 1]) put(b, BX(0.012, H - 0.1, D), 'Tub', s * (W / 2 - 0.006), 0.1 + (H - 0.1) / 2, 0);
  put(b, BX(W, 0.012, D), 'Tub', 0, H - 0.006, 0); put(b, BX(W, 0.012, D), 'Tub', 0, 0.1, 0); put(b, BX(W, H - 0.1, 0.012), 'Tub', 0, 0.1 + (H - 0.1) / 2, -D / 2);
  put(b, BX(W - 0.004, 0.1, D - 0.06), 'BlackPlastic', 0, 0.05, -0.03);
  for (const [y, h] of [[0.18, 0.2], [0.48, 0.18]]) {   // two wire racks
    put(b, TU([[-0.26, y, -0.25], [0.26, y, -0.25], [0.26, y, 0.22], [-0.26, y, 0.22]], 0.004, 32, 6, true), 'RackCoat');
    put(b, TU([[-0.26, y + h * 0.6, -0.25], [0.26, y + h * 0.6, -0.25], [0.26, y + h * 0.6, 0.22], [-0.26, y + h * 0.6, 0.22]], 0.004, 32, 6, true), 'RackCoat');
    for (let i = 0; i < 10; i++) put(b, CY(0.003, 0.003, 0.47, 6), 'RackCoat', -0.24 + i * 0.053, y, -0.015, PI / 2);
    for (let i = 0; i < 8; i++) for (const z of [-0.12, 0.08]) put(b, CY(0.0025, 0.0025, h * 0.6, 6), 'RackCoat', -0.21 + i * 0.06, y + h * 0.3, z);
    for (const [x, z] of [[-0.26, -0.25], [0.26, -0.25], [0.26, 0.22], [-0.26, 0.22]]) put(b, CY(0.003, 0.003, h * 0.6, 6), 'RackCoat', x, y + h * 0.3, z);
  }
  put(b, CY(0.012, 0.012, 0.46, 8), 'Tub', 0, 0.15, 0, 0, 0, PI / 2);   // spray arm
  const dn = node(g, 'Door', 0, 0.105, D / 2), dh = H - 0.105;
  put(dn, RB(W, dh, 0.03, 0.004), 'BrushedSteel', 0, dh / 2, 0.015); put(dn, BX(W - 0.04, dh - 0.04, 0.006), 'Tub', 0, dh / 2, -0.003);
  put(dn, BX(W, 0.07, 0.002), 'BlackPlastic', 0, dh - 0.035, 0.031); put(dn, BX(0.05, 0.016, 0.002), 'Display', 0.17, dh - 0.035, 0.0325);
  for (let i = 0; i < 4; i++) put(dn, CY(0.007, 0.007, 0.003, 12), 'Chrome', -0.2 + i * 0.04, dh - 0.035, 0.0325, PI / 2);
  put(dn, RB(0.3, 0.02, 0.02, 0.006), 'BrushedSteel', 0, dh - 0.09, 0.04);
  return g;
}
export function Microwave() {   // 0.48 x 0.28 x 0.36, door hinged on the left
  const g = root('Microwave'), b = node(g, 'Body'); seed = 25; const W = 0.48, H = 0.28, D = 0.36;
  put(b, RB(W, H, D - 0.02, 0.012, 3), 'BrushedSteel', 0, H / 2 + 0.008, -0.01);
  put(b, BX(0.34, 0.2, 0.3), 'Cavity', -0.055, H / 2 + 0.008, 0.012);
  put(b, CY(0.13, 0.13, 0.006, 32), 'Glass', -0.055, 0.058, 0.02);
  put(b, BX(0.1, H - 0.02, 0.006), 'BlackPlastic', W / 2 - 0.055, H / 2 + 0.008, D / 2 - 0.017);
  put(b, BX(0.075, 0.03, 0.002), 'Display', W / 2 - 0.055, H - 0.04, D / 2 - 0.013);
  for (let i = 0; i < 12; i++) put(b, RB(0.02, 0.012, 0.004, 0.002), 'Chrome', W / 2 - 0.08 + (i % 3) * 0.025, H - 0.08 - Math.floor(i / 3) * 0.022, D / 2 - 0.013);
  put(b, CY(0.016, 0.016, 0.012, 20), 'Chrome', W / 2 - 0.055, 0.05, D / 2 - 0.012, PI / 2);
  for (const x of [-1, 1]) for (const z of [-1, 1]) put(b, CY(0.012, 0.012, 0.008, 10), 'Rubber', x * (W / 2 - 0.04), 0.004, z * (D / 2 - 0.05));
  const dn = node(g, 'Door', -W / 2, 0.008 + H / 2, D / 2 - 0.02), dw = W - 0.11;
  put(dn, RB(dw, H - 0.012, 0.022, 0.006), 'BlackPlastic', dw / 2, 0, 0.011); put(dn, BX(dw - 0.08, H - 0.08, 0.002), 'DarkGlass', dw / 2 - 0.01, 0, 0.0225);
  put(dn, RB(0.018, H - 0.05, 0.02, 0.006), 'BrushedSteel', dw - 0.02, 0, 0.032);
  return g;
}
export function Kettle() {   // 1.7 l steel jug kettle on its base
  const g = root('Kettle'), b = node(g, 'Base'), k = node(g, 'Kettle', 0, 0.022, 0); seed = 26;
  put(b, LA([[0, 0], [0.085, 0], [0.088, 0.008], [0.082, 0.02], [0, 0.022]], 32), 'BlackPlastic', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.3, vv: 0.05 });
  put(k, LA([[0, 0], [0.072, 0], [0.078, 0.01], [0.08, 0.05], [0.074, 0.15], [0.064, 0.2], [0.06, 0.205], [0, 0.205]], 32), 'BrushedSteel', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.5, vv: 0.25 });
  put(k, LA([[0, 0], [0.048, 0], [0.046, 0.012], [0.02, 0.02], [0.012, 0.032], [0, 0.035]], 24), 'BlackPlastic', 0, 0.2, 0, 0, 0, 0, { uv: 'keep', uu: 0.2, vv: 0.05 });
  put(k, TU([[-0.07, 0.04, 0], [-0.12, 0.06, 0], [-0.13, 0.15, 0], [-0.1, 0.2, 0], [-0.055, 0.2, 0]], 0.012, 24, 10), 'BlackPlastic');
  const sp = CY(0.012, 0.022, 0.06, 14, true); put(k, sp, 'BrushedSteel', 0.085, 0.16, 0, 0, 0, -0.9, { uv: 'keep', uu: 0.1, vv: 0.06 });
  put(k, BX(0.02, 0.008, 0.014), 'Indicator', -0.12, 0.06, 0, 0, 0, 0.3);
  return g;
}
export function Toaster() {   // two-slice toaster
  const g = root('Toaster'), b = node(g, 'Body'); seed = 27;
  put(b, RB(0.27, 0.18, 0.16, 0.035, 4), 'BrushedSteel', 0, 0.09 + 0.006, 0);
  for (const z of [-0.035, 0.035]) put(b, RB(0.2, 0.004, 0.03, 0.002), 'Slot', 0, 0.186 + 0.0015, z);
  put(b, RB(0.29, 0.012, 0.18, 0.005), 'BlackPlastic', 0, 0.006, 0);
  const lv = node(g, 'Lever', 0.14, 0.15, 0); put(lv, RB(0.03, 0.02, 0.045, 0.006), 'BlackPlastic', 0.012, 0, 0);
  put(b, CY(0.014, 0.014, 0.012, 16), 'BlackPlastic', 0.141, 0.07, 0.035, 0, 0, PI / 2); put(b, RB(0.012, 0.012, 0.012, 0.003), 'BlackPlastic', 0.14, 0.07, -0.04);
  return g;
}
export function CoffeeMaker() {   // drip coffee maker with a glass jug
  const g = root('CoffeeMaker'), b = node(g, 'Body'), j = node(g, 'Carafe', 0.02, 0.045, 0.03); seed = 28;
  put(b, RB(0.22, 0.04, 0.24, 0.012), 'BlackPlastic', 0, 0.02, 0); put(b, RB(0.1, 0.34, 0.2, 0.015), 'BlackPlastic', -0.06, 0.2, -0.02);
  put(b, RB(0.22, 0.09, 0.24, 0.015), 'BlackPlastic', 0, 0.33, 0); put(b, CY(0.075, 0.075, 0.005, 28), 'Coil', 0.02, 0.042, 0.03);
  put(b, LA([[0, 0], [0.06, 0], [0.065, 0.04], [0.065, 0.06]], 24), 'BlackPlastic', 0.02, 0.23, 0.03, 0, 0, 0, { uv: 'keep', uu: 0.2, vv: 0.05 });
  put(b, BX(0.04, 0.016, 0.002), 'Display', -0.06, 0.09, 0.081); put(b, CY(0.008, 0.008, 0.004, 12), 'Indicator', -0.06, 0.06, 0.081, PI / 2);
  put(b, BX(0.008, 0.16, 0.002), 'ClearPlastic', -0.105, 0.2, 0.06);
  put(j, LA([[0, 0], [0.07, 0], [0.075, 0.01], [0.072, 0.08], [0.05, 0.14], [0.052, 0.16]], 28), 'Glass');
  put(j, LA([[0.051, 0], [0.053, 0], [0.053, 0.03], [0.051, 0.03]], 28), 'BlackPlastic', 0, 0.14, 0, 0, 0, 0, { uv: 'keep', uu: 0.2, vv: 0.05 });
  put(j, LA([[0, 0], [0.071, 0], [0.071, 0.045], [0, 0.045]], 28), 'Coffee', 0, 0.003, 0);
  put(j, TU([[0.052, 0.155, 0], [0.11, 0.15, 0], [0.12, 0.08, 0], [0.074, 0.04, 0]], 0.009, 20, 8), 'BlackPlastic');
  return g;
}

// ---- furniture ---------------------------------------------------------------------------------------------------
export function KitchenTable({ w = 1.2, d = 0.8 } = {}) {
  const g = root('KitchenTable'), b = node(g, 'Body'); seed = 31;
  put(b, RB(w, 0.032, d, 0.008, 3), 'Walnut', 0, 0.76 - 0.016, 0, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) { put(b, BX(w - 0.16, 0.08, 0.022), 'Walnut', 0, 0.7, s * (d / 2 - 0.07), 0, 0, 0, { grain: 'x' }); put(b, BX(0.022, 0.08, d - 0.16), 'Walnut', s * (w / 2 - 0.07), 0.7, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, CY(0.026, 0.017, 0.744, 12), 'Walnut', sx * (w / 2 - 0.07), 0.372, sz * (d / 2 - 0.07), 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.6 });
  return g;
}
export function KitchenChair() {
  const g = root('KitchenChair'), b = node(g, 'Body'); seed = 32; const S = 0.45;
  put(b, RB(0.43, 0.03, 0.42, 0.01, 3), 'Walnut', 0, S - 0.015, 0.01);
  const legs = [[-0.18, 0.17], [0.18, 0.17], [-0.18, -0.17], [0.18, -0.17]];
  for (const [x, z] of legs) put(b, CY(0.018, 0.014, S - 0.03, 10), 'Walnut', x, (S - 0.03) / 2, z, 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.4 });
  for (const z of [0.17, -0.17]) put(b, CY(0.009, 0.009, 0.34, 8), 'Walnut', 0, 0.14, z, 0, 0, PI / 2, { uv: 'keep', uu: 0.05, vv: 0.3 });
  for (const x of [-0.18, 0.18]) put(b, CY(0.009, 0.009, 0.32, 8), 'Walnut', x, 0.2, 0, PI / 2, 0, 0, { uv: 'keep', uu: 0.05, vv: 0.3 });
  for (const x of [-0.18, 0.18]) put(b, CY(0.016, 0.018, 0.48, 10), 'Walnut', x, S + 0.24, -0.19, -0.1, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.4 });
  put(b, RB(0.42, 0.07, 0.03, 0.01, 3), 'Walnut', 0, S + 0.44, -0.212, -0.1, 0, 0, { grain: 'x' });
  for (let i = 0; i < 4; i++) put(b, CY(0.008, 0.008, 0.36, 8), 'Walnut', -0.105 + i * 0.07, S + 0.2, -0.193, -0.1, 0, 0, { uv: 'keep', uu: 0.05, vv: 0.3 });
  return g;
}
export function PendantLamp() {   // pivot at the ceiling; hangs 0.9 m
  const g = root('PendantLamp'), b = node(g, 'Body'); seed = 33; const L = 0.75;
  put(b, LA([[0, 0], [0.05, 0], [0.05, -0.02], [0, -0.02]], 24), 'BlackMetal'); put(b, CY(0.003, 0.003, L, 6), 'Cord', 0, -L / 2, 0);
  const shade = [[0.02, 0], [0.03, -0.01], [0.04, -0.04], [0.1, -0.1], [0.15, -0.16], [0.16, -0.18]]; const y0 = -L;
  put(b, LA(shade.slice().reverse(), 32), 'BlackMetal', 0, y0, 0); put(b, LA(shade.map(([r, y]) => [r - 0.002, y + 0.0015]), 32), 'ShadeInside', 0, y0, 0);
  put(b, CY(0.02, 0.02, 0.04, 16), 'Brass', 0, y0 - 0.04, 0); put(b, SP(0.03, 16, 12), 'Bulb', 0, y0 - 0.09, 0, 0, 0, 0, { sy: 1.15 });
  return g;
}

// ---- small things --------------------------------------------------------------------------------------------------
export function PedalBin() {   // 30 l steel pedal bin; the lid hinges at the back
  const g = root('PedalBin'), b = node(g, 'Body'); seed = 41; const R = 0.14, H = 0.44;
  put(b, CY(R, R - 0.005, H - 0.03, 32, true), 'BrushedSteel', 0, 0.03 + (H - 0.03) / 2, 0, 0, 0, 0, { uv: 'keep', uu: 0.9, vv: 0.45 });
  put(b, LA([[R, H], [R - 0.004, H - 0.004], [R - 0.009, 0.04], [0, 0.04]], 32), 'BlackPlastic', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.4, vv: 0.2 });
  put(b, CY(R + 0.003, R + 0.003, 0.03, 32), 'BlackPlastic', 0, 0.015, 0, 0, 0, 0, { uv: 'keep', uu: 0.4, vv: 0.05 });
  const p = node(g, 'Pedal', 0, 0.03, R - 0.01); put(p, RB(0.1, 0.014, 0.07, 0.006), 'BlackPlastic', 0, 0, 0.04, 0.12, 0, 0);
  const l = node(g, 'Lid', 0, H, -R); put(l, LA([[0, 0.035], [0.08, 0.03], [0.13, 0.015], [R + 0.004, 0.004], [R + 0.004, -0.008], [R, -0.008], [0, -0.004]].reverse(), 32), 'BrushedSteel', 0, 0, R, 0, 0, 0, { uv: 'keep', uu: 0.9, vv: 0.15 });
  put(l, BX(0.05, 0.016, 0.02), 'BlackPlastic', 0, -0.0, -0.005);
  return g;
}
export function Saucepan() {   // 18 cm saucepan with a lid
  const g = root('Saucepan'), b = node(g, 'Pan'), l = node(g, 'Lid', 0, 0.105, 0); seed = 42;
  put(b, LA([[0, 0], [0.085, 0], [0.09, 0.005], [0.092, 0.1], [0.096, 0.105], [0.089, 0.1], [0.087, 0.008], [0, 0.008]], 36), 'BrushedSteel', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.6, vv: 0.15 });
  put(b, CY(0.012, 0.012, 0.03, 10), 'BrushedSteel', 0.105, 0.075, 0, 0, 0, PI / 2, { uv: 'keep', uu: 0.05, vv: 0.05 });
  put(b, RB(0.16, 0.02, 0.026, 0.009), 'BlackPlastic', 0.19, 0.083, 0, 0, 0, 0.12);
  put(l, LA([[0, 0.03], [0.04, 0.026], [0.08, 0.012], [0.094, 0.002], [0.094, -0.004], [0.09, -0.002], [0.078, 0.008], [0, 0.024]].reverse(), 36), 'BrushedSteel', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.6, vv: 0.1 });
  put(l, LA([[0, 0], [0.018, 0], [0.022, 0.012], [0.014, 0.024], [0, 0.026]], 18), 'BlackPlastic', 0, 0.028, 0, 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.05 });
  return g;
}
export function FryingPan() {   // 26 cm non-stick frying pan
  const g = root('FryingPan'), b = node(g, 'Pan'); seed = 43;
  put(b, LA([[0, 0], [0.1, 0], [0.115, 0.01], [0.13, 0.045], [0.134, 0.048], [0.127, 0.045], [0.11, 0.013], [0.098, 0.006], [0, 0.006]], 40), 'NonStick');
  put(b, BX(0.03, 0.012, 0.024), 'BrushedSteel', 0.14, 0.038, 0);
  const s = new THREE.Shape(); s.moveTo(0, -0.012); s.lineTo(0.18, -0.016); s.quadraticCurveTo(0.2, 0, 0.18, 0.016); s.lineTo(0, 0.012); s.lineTo(0, -0.012);
  put(b, EX(s, 0.016, 0.004), 'BlackPlastic', 0.145, 0.05, 0, PI / 2, 0, -0.12);
  return g;
}
export function DinnerPlate() { const g = root('DinnerPlate'), b = node(g, 'Body'); seed = 44;
  put(b, LA([[0, 0.002], [0.07, 0.002], [0.075, 0], [0.085, 0], [0.09, 0.006], [0.135, 0.018], [0.137, 0.02], [0.133, 0.021], [0.09, 0.011], [0.075, 0.008], [0, 0.008]], 40), 'Ceramic'); return g; }
export function Bowl() { const g = root('Bowl'), b = node(g, 'Body'); seed = 45;
  put(b, LA([[0, 0], [0.035, 0], [0.037, 0.006], [0.06, 0.02], [0.074, 0.045], [0.077, 0.065], [0.073, 0.065], [0.07, 0.046], [0.056, 0.024], [0.034, 0.01], [0, 0.009]], 36), 'Ceramic'); return g; }
export function Mug() { const g = root('Mug'), b = node(g, 'Body'); seed = 46;
  put(b, LA([[0, 0], [0.036, 0], [0.04, 0.004], [0.041, 0.095], [0.037, 0.095], [0.036, 0.008], [0, 0.008]], 32), 'GlazeBlue');
  put(b, TO(0.028, 0.0065, PI, 16, 8), 'GlazeBlue', 0.04, 0.05, 0, 0, 0, -PI / 2, { sx: 0.9 }); return g; }
export function DrinkingGlass() { const g = root('DrinkingGlass'), b = node(g, 'Body'); seed = 47;
  put(b, LA([[0, 0], [0.03, 0], [0.032, 0.012], [0.036, 0.11], [0.034, 0.11], [0.03, 0.014], [0, 0.014]], 28), 'Glass'); return g; }
export function CuttingBoard() { const g = root('CuttingBoard'), b = node(g, 'Body'); seed = 48;
  const s = rrect(0.4, 0.26, 0.02); s.holes.push(new THREE.Path().absarc(0.16, 0.08, 0.016, 0, PI * 2, true));
  put(b, EX(s, 0.018, 0.003), 'Oak', 0, 0.0115, 0, -PI / 2, 0, 0, { grain: 'x' }); return g; }
export function ChefKnife() { const g = root('ChefKnife'), b = node(g, 'Body'); seed = 49;
  const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.2, 0.0); s.quadraticCurveTo(0.19, 0.03, 0.0, 0.045); s.lineTo(0, 0);
  put(b, EX(s, 0.002, 0.0005), 'Chrome', 0.0, 0.003, 0, -PI / 2, 0, 0);
  put(b, RB(0.12, 0.022, 0.016, 0.007), 'BlackPlastic', -0.06, 0.011, -0.02 + 0.0, 0, 0, 0); put(b, BX(0.012, 0.03, 0.018), 'Chrome', -0.003, 0.015, -0.02);
  for (const x of [-0.09, -0.06, -0.03]) put(b, CY(0.003, 0.003, 0.018, 8), 'Chrome', x, 0.011, -0.02, PI / 2);
  return g; }
export function KnifeBlock() { const g = root('KnifeBlock'), b = node(g, 'Body'); seed = 50;
  put(b, RB(0.11, 0.24, 0.16, 0.008), 'Walnut', 0, 0.11, 0, -0.35, 0, 0); put(b, RB(0.12, 0.02, 0.17, 0.004), 'Walnut', 0, 0.01, 0.01);
  [[-0.025, 0.03, 0.026], [0.025, 0.03, 0.024], [-0.025, -0.02, 0.022], [0.025, -0.02, 0.02], [0, -0.06, 0.018]].forEach(([x, z, w]) => put(b, RB(w * 0.8, 0.11, w, 0.007), 'BlackPlastic', x, 0.27, z - 0.06, -0.35, 0, 0));
  return g; }
export function DishRack() { const g = root('DishRack'), b = node(g, 'Body'); seed = 51; const W = 0.44, D = 0.3;
  put(b, RB(W + 0.03, 0.015, D + 0.03, 0.006), 'TrayPlastic', 0, 0.0075, 0);
  const y = 0.03; put(b, TU([[-W / 2, y, -D / 2], [W / 2, y, -D / 2], [W / 2, y, D / 2], [-W / 2, y, D / 2]], 0.003, 32, 6, true), 'RackCoat');
  put(b, TU([[-W / 2, 0.13, -D / 2], [W / 2, 0.13, -D / 2], [W / 2, 0.13, D / 2], [-W / 2, 0.13, D / 2]], 0.003, 32, 6, true), 'RackCoat');
  for (let i = 0; i <= 10; i++) { const x = -W / 2 + i * W / 10; put(b, CY(0.0025, 0.0025, D, 6), 'RackCoat', x, y, 0, PI / 2); for (const z of [-D / 2, D / 2]) put(b, CY(0.0025, 0.0025, 0.1, 6), 'RackCoat', x, y + 0.05, z); }
  for (let i = 0; i < 9; i++) put(b, CY(0.002, 0.002, 0.08, 6), 'RackCoat', -0.18 + i * 0.03, y + 0.04, 0.0);
  for (const s of [-1, 1]) put(b, CY(0.0025, 0.0025, 0.02, 6), 'RackCoat', s * W / 2, 0.02, 0);
  return g; }
export function FruitBowl() { const g = root('FruitBowl'), b = node(g, 'Body'); seed = 52;
  put(b, LA([[0, 0], [0.06, 0], [0.065, 0.008], [0.12, 0.05], [0.14, 0.085], [0.135, 0.087], [0.115, 0.054], [0.06, 0.014], [0, 0.013]], 36), 'Walnut', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.6, vv: 0.15 });
  const apples = [[-0.04, 0.05, 0.02], [0.05, 0.05, -0.02], [0.0, 0.11, 0.0]], oranges = [[0.0, 0.05, 0.06], [-0.03, 0.055, -0.06]];
  for (const [x, y, z] of apples) { put(b, SP(0.038, 16, 12), 'Apple', x, y, z, 0, 0, 0, { sy: 0.88 }); put(b, CY(0.0025, 0.002, 0.02, 6), 'Stem', x + 0.003, y + 0.036, z, 0, 0, 0.3); }
  for (const [x, y, z] of oranges) put(b, SP(0.04, 16, 12), 'Orange', x, y, z);
  return g; }
export function PaperTowelHolder() { const g = root('PaperTowelHolder'), b = node(g, 'Body'); seed = 53;
  put(b, LA([[0, 0], [0.075, 0], [0.078, 0.006], [0.074, 0.018], [0, 0.018]], 32), 'Walnut', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.3, vv: 0.04 });
  put(b, CY(0.008, 0.008, 0.3, 12), 'Chrome', 0, 0.165, 0); put(b, SP(0.012, 12, 8), 'Chrome', 0, 0.318, 0);
  put(b, LA([[0.02, 0.02], [0.058, 0.02], [0.06, 0.025], [0.06, 0.275], [0.058, 0.28], [0.02, 0.28]], 32), 'Paper'); return g; }
export function WallClock() {   // 30 cm clock; pivot at the bottom of the back
  const g = root('WallClock'), b = node(g, 'Body'), R = 0.15; seed = 54;
  put(b, LA([[R - 0.012, 0], [R, 0], [R + 0.004, 0.02], [R, 0.04], [R - 0.012, 0.04]], 48), 'BlackPlastic', 0, R, 0, PI / 2, 0, 0, { uv: 'keep', uu: 0.9, vv: 0.05 });
  put(b, CY(R - 0.011, R - 0.011, 0.004, 48), 'ClockFace', 0, R, 0.012, PI / 2, PI, 0);
  put(b, CY(R - 0.011, R - 0.011, 0.002, 48), 'Glass', 0, R, 0.036, PI / 2);
  put(b, BX(0.006, 0.07, 0.002), 'BlackPlastic', 0, R + 0.03, 0.017, 0, 0, -0.9); put(b, BX(0.004, 0.11, 0.002), 'BlackPlastic', 0, R + 0.045, 0.019, 0, 0, 0.6);
  put(b, BX(0.0015, 0.12, 0.001), 'RedEnamel', 0, R + 0.04, 0.021, 0, 0, 2.2); put(b, CY(0.006, 0.006, 0.006, 12), 'BlackPlastic', 0, R, 0.02, PI / 2);
  return g; }
export function SpiceRack() {   // two-tier walnut rack with 8 jars; pivot at the bottom of the back
  const g = root('SpiceRack'), b = node(g, 'Body'); seed = 55; const W = 0.36;
  put(b, BX(W, 0.26, 0.012), 'Walnut', 0, 0.13, 0.006);
  for (const y of [0.02, 0.14]) { put(b, BX(W, 0.012, 0.075), 'Walnut', 0, y, 0.0495, 0, 0, 0, { grain: 'x' }); put(b, CY(0.004, 0.004, W, 8), 'Walnut', 0, y + 0.04, 0.083, 0, 0, PI / 2, { uv: 'keep', uu: 0.02, vv: 0.3 }); }
  for (const s of [-1, 1]) put(b, BX(0.012, 0.26, 0.08), 'Walnut', s * (W / 2 - 0.006), 0.13, 0.052);
  const fills = ['SpiceRed', 'SpiceYellow', 'SpiceGreen', 'SpiceBrown'];
  for (let t = 0; t < 2; t++) for (let i = 0; i < 4; i++) { const x = -0.12 + i * 0.08, y = 0.026 + t * 0.12, z = 0.048;
    put(b, LA([[0, 0], [0.022, 0], [0.023, 0.004], [0.023, 0.075], [0.02, 0.078], [0, 0.078]], 18), 'Glass', x, y, z);
    put(b, CY(0.0205, 0.0205, 0.05, 16), fills[(i + t * 2) % 4], x, y + 0.026, z); put(b, CY(0.022, 0.022, 0.02, 18), 'BlackPlastic', x, y + 0.087, z, 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.02 }); }
  return g; }

// the catalogue: [file name, maker]
export const CATALOGUE = [
  ...['Oak', 'White'].flatMap((f) => [
    [`BaseCabinet_60_${f}`, () => BaseCabinet({ w: 0.6, doors: 1, finish: f })],
    [`BaseCabinet_80_${f}`, () => BaseCabinet({ w: 0.8, doors: 2, finish: f })],
    [`DrawerCabinet_60_${f}`, () => DrawerCabinet({ w: 0.6, finish: f })],
    [`SinkCabinet_80_${f}`, () => SinkCabinet({ w: 0.8, finish: f })],
    [`WallCabinet_60_${f}`, () => WallCabinet({ w: 0.6, doors: 1, finish: f })],
    [`WallCabinet_80_${f}`, () => WallCabinet({ w: 0.8, doors: 2, finish: f })],
    [`TallCabinet_60_${f}`, () => TallCabinet({ w: 0.6, finish: f })],
  ]),
  ['Worktop_60', () => Worktop({ w: 0.6 })], ['Worktop_120', () => Worktop({ w: 1.2 })], ['WallShelf_80', () => WallShelf({ w: 0.8 })],
  ['Fridge', Fridge], ['Stove', Stove], ['RangeHood', RangeHood], ['Dishwasher', Dishwasher], ['Microwave', Microwave],
  ['Kettle', Kettle], ['Toaster', Toaster], ['CoffeeMaker', CoffeeMaker],
  ['KitchenTable', KitchenTable], ['KitchenChair', KitchenChair], ['PendantLamp', PendantLamp],
  ['PedalBin', PedalBin], ['Saucepan', Saucepan], ['FryingPan', FryingPan], ['DinnerPlate', DinnerPlate], ['Bowl', Bowl], ['Mug', Mug],
  ['DrinkingGlass', DrinkingGlass], ['CuttingBoard', CuttingBoard], ['ChefKnife', ChefKnife], ['KnifeBlock', KnifeBlock], ['DishRack', DishRack],
  ['FruitBowl', FruitBowl], ['PaperTowelHolder', PaperTowelHolder], ['WallClock', WallClock], ['SpiceRack', SpiceRack],
];
