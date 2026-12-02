// Bedroom pack: the models. Every model is a THREE.Group named BR_<Name>, in metres. Built with the kitchen pack's parts.
//   Floor pieces: pivot at the bottom centre of the footprint, front facing +Z (a bed's foot is at +Z).
//   Wall pieces (picture frames, curtains): pivot at the bottom centre of the back (z = 0 is the wall).
//   Ceiling light: pivot at the ceiling.
// Moving parts (doors, drawers, lids) are their own nodes on their hinges.
import * as THREE from 'three';
import { PI, TILE, setSeed, put, RB, BX, CY, LA, TO, SP, TU, EX, rrect, node, carcass, door, drawer, knob, finish } from '../kitchen/models.js';
export { finish };
export const PREFIX = 'BR_';
Object.assign(TILE, { Ash: [1.4, 0.7], DarkWood: [2, 1], Burl: [3, 3], Cotton: [3, 3], LinenWhite: [3, 3], LinenSage: [3, 3], LinenGrey: [3, 3], LinenRust: [3, 3], Knit: [5, 5],
  Chenille: [3, 3], VelourGreen: [3, 3], VelourPink: [3, 3], PlaidRed: [2.2, 2.2], PlaidNavy: [2.2, 2.2], Denim: [4, 4], Leather: [4, 4], RugChevron: [1.6, 1.1], RugWeave: [1.5, 1.5], Shade: [2, 2], Brass: [3, 3] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };

// a cushion / pillow: a sphere pushed out towards a box (pxz: how square in plan, py: how flat on top; 1 = round, small = boxy)
export function soft(w, h, d, pxz = 0.3, py = 0.6, ws = 24, hs = 14, taper = 0) { const g = new THREE.SphereGeometry(1, ws, hs), p = g.attributes.position, f = (v, e) => Math.sign(v) * Math.pow(Math.abs(v), e);
  for (let i = 0; i < p.count; i++) { const x = f(p.getX(i), pxz), z = f(p.getZ(i), pxz), env = 1 - taper * (1 - (1 - Math.abs(x) ** 3) * (1 - Math.abs(z) ** 3)); p.setXYZ(i, x * w / 2, f(p.getY(i), py) * h / 2 * env, z * d / 2); }
  g.computeVertexNormals(); return g; }   // taper: how much thinner it gets at the edges
export const cushion = (w, h, d) => soft(w, h, d, 0.35, 0.8, 28, 16, 0.6);
export function legs(n, mat, w, d, h, inset = 0.04, r0 = 0.022, r1 = 0.015, splay = 0) {   // four tapered turned legs
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(n, CY(r0, r1, h, 12), mat, sx * (w / 2 - inset), h / 2, sz * (d / 2 - inset), sz * splay, 0, -sx * splay, { uv: 'keep', uu: 0.1, vv: h });
}

// ---- beds -----------------------------------------------------------------------------------------------------------
// w = mattress width; frame: wood material, or a velour for an upholstered bed
export function Bed({ name, w = 1.4, frame = 'Walnut', head = null, duvet = 'LinenWhite', throwMat = 'PlaidRed', pillow = 'Cotton', upholstered = false } = {}) {
  const g = root(name), b = node(g, 'Body'); setSeed(201 + w * 10); const L = 2.0, W = w + 0.1, top = 0.55, hb = head || frame;
  // frame: side rails, foot rail, legs, slats, headboard
  for (const s of [-1, 1]) put(b, RB(0.05, 0.2, L + 0.04, upholstered ? 0.02 : 0.005), frame, s * (W / 2 - 0.025), 0.3, 0.02);
  put(b, RB(W, 0.2, 0.05, upholstered ? 0.02 : 0.005), frame, 0, 0.3, L / 2 + 0.035, 0, 0, 0, { grain: 'x' });
  for (const sx of [-1, 1]) for (const z of [L / 2 + 0.035, -L / 2 + 0.02]) put(b, RB(0.06, 0.22, 0.06, 0.006), upholstered ? 'DarkWood' : frame, sx * (W / 2 - 0.03), 0.11, z);
  for (let i = 0; i < 12; i++) put(b, BX(W - 0.1, 0.018, 0.07), 'Ash', 0, 0.33, -L / 2 + 0.1 + i * (L - 0.2) / 11);
  if (upholstered) { const hbG = node(b, 'Headboard', 0, 0, -L / 2 - 0.03); put(hbG, soft(W + 0.1, 1.0, 0.1, 0.12, 0.12, 40, 24), hb, 0, 0.75, 0, 0, 0, 0);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) put(hbG, SP(0.012, 8, 6), hb, -W / 2 + (c + 0.5 + (r % 2) * 0.5) * (W / 6.5), 0.55 + r * 0.2, 0.065); }
  else { put(b, RB(W + 0.06, 0.06, 0.06, 0.01), hb, 0, 1.12, -L / 2 - 0.03, 0, 0, 0, { grain: 'x' }); for (const s of [-1, 1]) put(b, RB(0.07, 1.12, 0.07, 0.01), hb, s * (W / 2), 0.56, -L / 2 - 0.03);
    put(b, BX(W - 0.06, 0.56, 0.025), hb, 0, 0.68, -L / 2 - 0.03, 0, 0, 0, { grain: 'x' }); for (let i = 0; i < 5; i++) put(b, BX(0.015, 0.5, 0.03), hb, -W / 2 + 0.1 + i * (W - 0.2) / 4, 0.68, -L / 2 - 0.012); }
  // mattress, sheet
  put(b, RB(w, 0.22, L - 0.02, 0.05, 3), 'Cotton', 0, 0.34 + 0.11, 0);
  // duvet: a puffed top, sides that hang over, the top folded back; throw across the foot
  const dz0 = -L / 2 + 0.42, dz1 = L / 2 + 0.06, dl = dz1 - dz0, dc = (dz0 + dz1) / 2;
  put(b, soft(w + 0.12, 0.09, dl, 0.12, 0.35, 32, 12), duvet, 0, top + 0.03, dc);
  for (const s of [-1, 1]) put(b, RB(0.03, 0.28, dl, 0.014), duvet, s * (w / 2 + 0.06), top - 0.1, dc);
  put(b, RB(w + 0.12, 0.28, 0.03, 0.014), duvet, 0, top - 0.1, dz1 - 0.01);
  put(b, soft(w + 0.12, 0.08, 0.32, 0.15, 0.4), duvet, 0, top + 0.08, dz0 + 0.12);
  if (throwMat) { put(b, RB(w + 0.16, 0.025, 0.5, 0.012), throwMat, 0, top + 0.075, L / 2 - 0.3); for (const s of [-1, 1]) put(b, RB(0.02, 0.32, 0.5, 0.009), throwMat, s * (w / 2 + 0.085), top - 0.075, L / 2 - 0.3); }
  // pillows, leaning on the headboard
  const n = w > 1.1 ? 2 : 1, pw = Math.min(0.62, (w - 0.1) / n);
  for (let i = 0; i < n; i++) { const x = n === 1 ? 0 : (i - 0.5) * (pw + 0.04); put(b, cushion(pw, 0.16, 0.42), pillow, x, top + 0.13, -L / 2 + 0.24, -0.5, 0, 0); }
  return g;
}

// ---- storage --------------------------------------------------------------------------------------------------------
function base(n, mat, w, d, y = 0.1) { put(n, BX(w - 0.04, y, d - 0.04), mat, 0, y / 2, 0); }
export function Wardrobe({ wood = 'Walnut' } = {}) {   // 1.0 x 2.0 x 0.58, two doors with knobs; rail, hangers and clothes inside
  const g = root(`Wardrobe_${wood}`), b = node(g, 'Body'); setSeed(211); const W = 1.0, H = 1.9, D = 0.58, Y = 0.1;
  carcass(b, W, H, D, Y, wood, [1.62], true); put(b, RB(W + 0.02, 0.025, D + 0.02, 0.004), wood, 0, Y + H + 0.012, 0, 0, 0, 0, { grain: 'x' }); base(b, wood, W, D, Y);
  put(b, CY(0.012, 0.012, W - 0.04, 12), 'Chrome', 0, Y + 1.52, 0, 0, 0, PI / 2);
  const cl = [['Denim', 0.7], ['PlaidNavy', 0.65], ['LinenRust', 0.75], ['Knit', 0.6], ['LinenWhite', 0.68], ['Denim', 0.9], ['VelourGreen', 0.8]];
  cl.forEach(([m, len], i) => { const x = -0.38 + i * 0.125, hy = Y + 1.52; put(b, TU([[x, hy + 0.04, 0], [x, hy + 0.01, 0.01], [x, hy - 0.04, 0.0]], 0.003, 8, 5), 'Chrome');
    put(b, TU([[x, hy - 0.04, -0.2], [x, hy - 0.04, 0], [x, hy - 0.04, 0.2]], 0.004, 8, 5), 'Chrome');
    const s = new THREE.Shape(); s.moveTo(-0.22, 0); s.lineTo(-0.06, 0.02); s.lineTo(0.06, 0.02); s.lineTo(0.22, 0); s.lineTo(0.26, -0.22); s.lineTo(0.18, -0.24); s.lineTo(0.17, -len); s.lineTo(-0.17, -len); s.lineTo(-0.18, -0.24); s.lineTo(-0.26, -0.22); s.lineTo(-0.22, 0);
    put(b, EX(s, 0.025, 0.006), m, x, hy - 0.05, 0, 0, PI / 2, 0); });
  for (const s of [-1, 1]) door(g, s < 0 ? 'Door_L' : 'Door_R', s, W / 2 - 0.003, H - 0.006, s * W / 4, Y + H / 2, D / 2, wood, 'middle', 'knob');
  return g;
}
export function ChestOfDrawers({ wood = 'Walnut' } = {}) {   // 0.8 x 0.9 x 0.45, four drawers
  const g = root(`ChestOfDrawers_${wood}`), b = node(g, 'Body'); setSeed(212); const W = 0.8, H = 0.8, D = 0.45, Y = 0.1;
  carcass(b, W, H, D, Y, wood, [], true); put(b, RB(W + 0.02, 0.025, D + 0.02, 0.004), wood, 0, Y + H + 0.012, 0, 0, 0, 0, { grain: 'x' }); legs(b, wood, W, D, Y + 0.002, 0.04, 0.02, 0.014);
  const hs = [0.17, 0.19, 0.21, 0.23]; let y = Y + H;
  hs.forEach((h, i) => { y -= h; drawer(g, `Drawer_${i + 1}`, W - 0.004, h - 0.004, y + h / 2, D / 2, D - 0.05, wood, 'knob'); });
  return g;
}
export function Nightstand({ wood = 'Walnut' } = {}) {   // 0.45 x 0.55 x 0.4: a drawer over an open shelf, on legs
  const g = root(`Nightstand_${wood}`), b = node(g, 'Body'); setSeed(213); const W = 0.45, H = 0.38, D = 0.38, Y = 0.17;
  carcass(b, W, H, D, Y, wood, [0.2], true); put(b, BX(W - 0.036, H - 0.02, 0.006), wood, 0, Y + H / 2, -D / 2 + 0.003);
  put(b, RB(W + 0.02, 0.022, D + 0.02, 0.004), wood, 0, Y + H + 0.011, 0, 0, 0, 0, { grain: 'x' }); legs(b, wood, W, D, Y + 0.002, 0.035, 0.018, 0.012);
  drawer(g, 'Drawer', W - 0.004, 0.16, Y + H - 0.08, D / 2, D - 0.05, wood, 'knob');
  return g;
}
export function Dresser() {   // dressing table 1.0 x 0.76 x 0.45 with two drawers and a tilting mirror on top
  const g = root('Dresser'), b = node(g, 'Body'); setSeed(214); const W = 1.0, D = 0.45, T = 0.76, wood = 'DarkWood';
  put(b, RB(W, 0.025, D, 0.005), wood, 0, T - 0.0125, 0, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) { put(b, BX(0.3, 0.14, D - 0.04), wood, s * (W / 2 - 0.17), T - 0.095, -0.01); drawer(g, s < 0 ? 'Drawer_L' : 'Drawer_R', 0.3, 0.14, T - 0.095, D / 2 - 0.03, D - 0.1, wood, 'knob'); g.children.at(-1).position.x = s * (W / 2 - 0.17); }
  put(b, BX(W - 0.7, 0.06, 0.02), wood, 0, T - 0.055, D / 2 - 0.04, 0, 0, 0, { grain: 'x' });
  legs(b, wood, W, D, T - 0.025, 0.04, 0.022, 0.013, 0.04);
  const m = node(g, 'Mirror', 0, T + 0.03, -D / 2 + 0.08); for (const s of [-1, 1]) put(b, RB(0.03, 0.55, 0.03, 0.006), wood, s * 0.32, T + 0.275, -D / 2 + 0.08);
  put(m, rbx(0.6, 0.5), wood, 0, 0.3, 0); put(m, BX(0.54, 0.44, 0.004), 'Mirror', 0, 0.3, 0.013);
  return g;
}
export const rbx = (w, h) => { const s = rrect(w, h, 0.03); rrect(w - 0.06, h - 0.06, 0.012, s, 0, 0, true); return EX(s, 0.025, 0.003); };
export function DressingStool() { const g = root('DressingStool'), b = node(g, 'Body'); setSeed(215);
  put(b, LA([[0, 0], [0.19, 0], [0.2, 0.02], [0.2, 0.06], [0.17, 0.085], [0, 0.09]], 32), 'VelourPink', 0, 0.38, 0, 0, 0, 0, { uv: 'keep', uu: 1.2, vv: 0.2 });
  put(b, CY(0.17, 0.17, 0.03, 32), 'Brass', 0, 0.37, 0, 0, 0, 0, { uv: 'keep', uu: 1, vv: 0.05 });
  for (let i = 0; i < 4; i++) { const a = i * PI / 2 + PI / 4; put(b, CY(0.01, 0.008, 0.38, 10), 'Brass', Math.sin(a) * 0.14, 0.18, Math.cos(a) * 0.14, Math.cos(a) * 0.12, 0, -Math.sin(a) * 0.12, { uv: 'keep', uu: 0.1, vv: 0.3 }); }
  put(b, TO(0.15, 0.006, PI * 2, 32, 6), 'Brass', 0, 0.12, 0, PI / 2); return g; }
export function WritingDesk() {   // 1.1 x 0.75 x 0.55 with one drawer
  const g = root('WritingDesk'), b = node(g, 'Body'); setSeed(216); const W = 1.1, D = 0.55, T = 0.75, wood = 'Ash';
  put(b, RB(W, 0.025, D, 0.005), wood, 0, T - 0.0125, 0, 0, 0, 0, { grain: 'x' });
  put(b, BX(W - 0.1, 0.1, 0.02), wood, 0, T - 0.075, -D / 2 + 0.06, 0, 0, 0, { grain: 'x' }); for (const s of [-1, 1]) put(b, BX(0.02, 0.1, D - 0.12), wood, s * (W / 2 - 0.06), T - 0.075, 0);
  put(b, BX(0.5, 0.012, D - 0.14), 'WhitePaint', 0, T - 0.12, 0); legs(b, wood, W, D, T - 0.025, 0.045, 0.024, 0.016);
  for (const s of [-1, 1]) put(b, BX(0.23, 0.1, 0.02), wood, s * 0.385, T - 0.075, D / 2 - 0.06, 0, 0, 0, { grain: 'x' });
  drawer(g, 'Drawer', 0.5, 0.1, T - 0.075, D / 2 - 0.07, D - 0.18, wood, 'knob');
  return g;
}
export function DeskChair() {   // ash chair with a velour seat pad
  const g = root('DeskChair'), b = node(g, 'Body'); setSeed(217); const S = 0.46;
  put(b, RB(0.44, 0.03, 0.42, 0.01, 3), 'Ash', 0, S - 0.015, 0.01, 0, 0, 0, { grain: 'x' }); put(b, soft(0.4, 0.04, 0.38, 0.2, 0.4), 'VelourGreen', 0, S + 0.02, 0.02);
  for (const [x, z] of [[-0.18, 0.17], [0.18, 0.17]]) put(b, CY(0.019, 0.014, S - 0.03, 10), 'Ash', x, (S - 0.03) / 2, z, 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.4 });
  for (const x of [-0.18, 0.18]) put(b, CY(0.019, 0.016, 0.9, 10), 'Ash', x, 0.45, -0.18, -0.06, 0, 0, { uv: 'keep', uu: 0.1, vv: 0.6 });
  for (const y of [S + 0.18, S + 0.38]) put(b, RB(0.4, 0.06, 0.022, 0.008), 'Ash', 0, y, -0.18 - (y - 0.45) * 0.06, -0.06, 0, 0, { grain: 'x' });
  for (const z of [0.17, -0.18]) put(b, CY(0.009, 0.009, 0.34, 8), 'Ash', 0, 0.16, z, 0, 0, PI / 2, { uv: 'keep', uu: 0.05, vv: 0.3 });
  return g; }
export function Bookcase() {   // 0.8 x 1.8 x 0.3, five shelves of books
  const g = root('Bookcase'), b = node(g, 'Body'); setSeed(218); const W = 0.8, H = 1.8, D = 0.3, wood = 'DarkWood';
  carcass(b, W, H - 0.06, D, 0.06, wood, [0.36, 0.72, 1.08, 1.4], true); base(b, wood, W, D, 0.06); put(b, RB(W + 0.02, 0.02, D + 0.01, 0.003), wood, 0, H + 0.01, 0.005, 0, 0, 0, { grain: 'x' });
  for (const [y, n0] of [[0.078, 0], [0.43, 3], [0.79, 1], [1.15, 4], [1.47, 2]]) bookRow(b, -W / 2 + 0.03, y, 0.0, W - 0.08 - (n0 % 3) * 0.12, n0);
  return g;
}
export const BOOKS = ['BookRed', 'BookBlue', 'BookGreen', 'BookOchre', 'BookCream', 'BookBlack'];
export function bookRow(n, x0, y, z, len, sd = 0) {   // standing books from x0 along +x, filling len
  let x = x0, i = sd; while (x < x0 + len - 0.03) { const t = 0.022 + ((i * 7) % 5) * 0.006, h = 0.2 + ((i * 3) % 4) * 0.025, d = 0.15 + ((i * 5) % 3) * 0.02;
    put(n, BX(t, h, d), BOOKS[(i * 5 + sd) % 6], x + t / 2, y + h / 2, z); put(n, BX(t - 0.004, h - 0.01, 0.002), 'Pages', x + t / 2, y + h / 2, z + d / 2 + 0.0005, 0, 0, 0); x += t + 0.002; i++; }
}
export function BlanketChest() {   // 1.0 x 0.48 x 0.45 walnut chest; Lid hinges at the back
  const g = root('BlanketChest'), b = node(g, 'Body'); setSeed(219); const W = 1.0, D = 0.45, H = 0.44, t = 0.02;
  for (const s of [-1, 1]) { put(b, BX(W, H - 0.06, t), 'Walnut', 0, 0.06 + (H - 0.06) / 2, s * (D / 2 - t / 2), 0, 0, 0, { grain: 'x' }); put(b, BX(t, H - 0.06, D - 2 * t), 'Walnut', s * (W / 2 - t / 2), 0.06 + (H - 0.06) / 2, 0); }
  put(b, BX(W - 2 * t, t, D - 2 * t), 'Ash', 0, 0.07, 0); put(b, RB(W + 0.02, 0.06, D + 0.02, 0.006), 'Walnut', 0, 0.03, 0, 0, 0, 0, { grain: 'x' });
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, BX(0.04, 0.04, 0.04), 'Brass', sx * (W / 2 - 0.015), 0.42, sz * (D / 2 - 0.015));
  for (const s of [-1, 1]) put(b, TU([[s * (W / 2 + 0.005), 0.3, -0.07], [s * (W / 2 + 0.03), 0.28, 0], [s * (W / 2 + 0.005), 0.3, 0.07]], 0.006, 10, 6), 'Brass');
  put(b, soft(0.9, 0.08, 0.36, 0.15, 0.4), 'Knit', 0, 0.12, 0);   // a folded blanket inside
  const l = node(g, 'Lid', 0, H, -D / 2); put(l, RB(W + 0.02, 0.035, D + 0.02, 0.006), 'Walnut', 0, 0.0175, D / 2, 0, 0, 0, { grain: 'x' }); put(l, BX(0.06, 0.04, 0.008), 'Brass', 0, -0.01, D + 0.012);
  return g;
}
export function CoatStand() { const g = root('CoatStand'), b = node(g, 'Body'); setSeed(220);
  put(b, CY(0.02, 0.024, 1.75, 12), 'DarkWood', 0, 0.875, 0, 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 1.5 }); put(b, SP(0.03, 12, 8), 'DarkWood', 0, 1.77, 0);
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; put(b, TU([[0, 0.3, 0], [Math.sin(a) * 0.18, 0.12, Math.cos(a) * 0.18], [Math.sin(a) * 0.3, 0.0, Math.cos(a) * 0.3]], 0.016, 12, 8), 'DarkWood');
    put(b, SP(0.018, 10, 6), 'Brass', Math.sin(a) * 0.3, 0.012, Math.cos(a) * 0.3); }
  for (let i = 0; i < 6; i++) { const a = i * PI / 3, y = i % 2 ? 1.62 : 1.68; put(b, TU([[0, y, 0], [Math.sin(a) * 0.1, y + 0.02, Math.cos(a) * 0.1], [Math.sin(a) * 0.13, y + 0.08, Math.cos(a) * 0.13]], 0.007, 10, 6), 'Brass'); put(b, SP(0.011, 8, 6), 'Brass', Math.sin(a) * 0.13, y + 0.085, Math.cos(a) * 0.13); }
  return g; }

// ---- lights -------------------------------------------------------------------------------------------------------
function drumShade(n, r0, r1, h, y) { put(n, LA([[r0, 0], [r1, h]].map(([r, yy]) => [r, yy]), 40), 'Shade', 0, y, 0, 0, 0, 0, { uv: 'keep', uu: 1.5, vv: 0.4 }); put(n, LA([[r1 - 0.002, h], [r0 - 0.002, 0]], 40), 'Shade', 0, y, 0, 0, 0, 0, { uv: 'keep', uu: 1.5, vv: 0.4 }); for (const yy of [0, h]) put(n, TO(yy ? r1 : r0, 0.003, PI * 2, 40, 5), 'Brass', 0, y + yy, 0, PI / 2); }
export function BedsideLamp() { const g = root('BedsideLamp'), b = node(g, 'Body'); setSeed(221);
  put(b, LA([[0, 0], [0.07, 0], [0.072, 0.012], [0.03, 0.03], [0.022, 0.05], [0.06, 0.16], [0.065, 0.22], [0.05, 0.28], [0.014, 0.31], [0.01, 0.36], [0, 0.36]], 32), 'Brass', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.5, vv: 0.3 });
  put(b, SP(0.028, 14, 10), 'Bulb', 0, 0.39, 0); drumShade(b, 0.15, 0.12, 0.2, 0.32); return g; }
export function FloorLamp() { const g = root('FloorLamp'), b = node(g, 'Body'); setSeed(222);
  put(b, LA([[0, 0], [0.15, 0], [0.155, 0.015], [0.03, 0.03], [0, 0.03]], 36), 'BlackMetal'); put(b, CY(0.012, 0.012, 1.45, 12), 'Brass', 0, 0.75, 0, 0, 0, 0, { uv: 'keep', uu: 0.1, vv: 1 });
  put(b, SP(0.03, 14, 10), 'Bulb', 0, 1.5, 0); drumShade(b, 0.23, 0.2, 0.3, 1.36); return g; }
export function CeilingLight() { const g = root('CeilingLight'), b = node(g, 'Body'); setSeed(223);
  put(b, LA([[0, 0], [0.06, 0], [0.06, -0.025], [0, -0.025]].reverse(), 24), 'Brass'); put(b, CY(0.003, 0.003, 0.6, 6), 'Cord', 0, -0.3, 0);
  put(b, SP(0.03, 14, 10), 'Bulb', 0, -0.66, 0); drumShade(b, 0.25, 0.25, 0.25, -0.82); put(b, TU([[-0.25, -0.65, 0], [0.25, -0.65, 0]], 0.003, 4, 5), 'Brass'); put(b, TU([[0, -0.65, -0.25], [0, -0.65, 0.25]], 0.003, 4, 5), 'Brass'); return g; }

// ---- soft things, decor -----------------------------------------------------------------------------------------------
export function RugChevron() { const g = root('Rug_Chevron'), b = node(g, 'Body'); setSeed(224); put(b, RB(2.0, 0.012, 1.4, 0.0058, 2), 'RugChevron', 0, 0.006, 0, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) for (let i = 0; i < 46; i++) put(b, BX(0.008, 0.003, 0.05), 'LinenWhite', s * 1.02, 0.002, -0.675 + i * 0.03, 0, 0, 0); return g; }
export function RugRound() { const g = root('Rug_Round'), b = node(g, 'Body'); setSeed(225); put(b, LA([[0, 0.012], [0.79, 0.012], [0.8, 0.006], [0.79, 0], [0, 0]].reverse(), 64), 'RugWeave'); return g; }
export function FloorMirror() {   // 0.6 x 1.7 mirror leaning at 8 degrees; pivot at the bottom front edge
  const g = root('FloorMirror'), b = node(g, 'Body'); setSeed(226); b.rotation.x = -0.14;
  put(b, rbx(0.6, 1.7), 'Walnut', 0, 0.85, -0.0125); put(b, BX(0.55, 1.65, 0.004), 'Mirror', 0, 0.85, -0.012); return g; }
export function Curtains() {   // a pair of linen curtains, 2.4 m drop, on a 1.8 m rod; pivot at the floor below the rod's centre, on the wall
  const g = root('Curtains'), b = node(g, 'Body'); setSeed(227); const H = 2.35, Rz = 0.1;
  put(b, CY(0.012, 0.012, 1.9, 12), 'BlackMetal', 0, 2.4, Rz, 0, 0, PI / 2); for (const s of [-1, 1]) { put(b, SP(0.025, 12, 8), 'BlackMetal', s * 0.96, 2.4, Rz); put(b, CY(0.008, 0.008, Rz, 8), 'BlackMetal', s * 0.85, 2.4, Rz / 2, PI / 2); }
  for (const s of [-1, 1]) { const w = 0.6, n = 9, sh = new THREE.Shape(), t = 0.008, pts = [];
    for (let i = 0; i <= n * 8; i++) { const u = i / (n * 8); pts.push([u * w, Math.sin(u * n * PI * 2) * 0.035]); }
    sh.moveTo(pts[0][0], pts[0][1] - t); pts.forEach(([x, z]) => sh.lineTo(x, z - t)); pts.slice().reverse().forEach(([x, z]) => sh.lineTo(x, z + t));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: H, bevelEnabled: false, curveSegments: 4 }); geo.rotateX(-PI / 2);
    put(b, geo, 'LinenGrey', s < 0 ? -0.92 : 0.32, 0.03, Rz, 0, 0, 0);
    for (let i = 0; i < 8; i++) put(b, TO(0.018, 0.003, PI * 2, 12, 4), 'BlackMetal', (s < 0 ? -0.92 : 0.32) + i * w / 7, 2.4, Rz, 0, 0, 0); }
  return g; }
export function AlarmClock() { const g = root('AlarmClock'), b = node(g, 'Body'); setSeed(228);
  put(b, RB(0.16, 0.07, 0.07, 0.02, 3), 'BlackPlastic', 0, 0.035, 0, -0.12, 0, 0); put(b, BX(0.11, 0.035, 0.002), 'Display', 0, 0.038, 0.036, -0.12, 0, 0);
  put(b, RB(0.05, 0.008, 0.02, 0.003), 'PlasticWhite', 0, 0.07, -0.01); return g; }
export function BookStack() { const g = root('BookStack'), b = node(g, 'Body'); setSeed(229); let y = 0;
  [[0.24, 0.17, 0.035, 0.05], [0.22, 0.16, 0.03, -0.12], [0.2, 0.14, 0.04, 0.2], [0.18, 0.13, 0.025, -0.05]].forEach(([w, d, h, a], i) => { put(b, RB(w, h, d, 0.003), BOOKS[(i * 2 + 1) % 6], 0, y + h / 2, 0, 0, a, 0); put(b, BX(w - 0.012, h - 0.006, d + 0.0005), 'Pages', 0.004, y + h / 2, 0, 0, a, 0); y += h; });
  return g; }
export function BookRow() { const g = root('BookRow'), b = node(g, 'Body'); setSeed(230); bookRow(b, -0.25, 0, 0, 0.5, 2); return g; }
export function ThrowBlanket() { const g = root('ThrowBlanket'), b = node(g, 'Body'); setSeed(231);
  for (let i = 0; i < 3; i++) put(b, soft(0.42, 0.035, 0.32, 0.15, 0.3), 'PlaidRed', 0, 0.0175 + i * 0.033, 0, 0, i * 0.03, 0); return g; }
export function Cushion({ mat = 'VelourGreen', name = 'Cushion_Green' } = {}) { const g = root(name), b = node(g, 'Body'); setSeed(232); put(b, cushion(0.45, 0.17, 0.45), mat, 0, 0.085, 0); return g; }
export function PictureFrame({ name = 'PictureFrame_Large', w = 0.5, h = 0.62, art = 'ArtHills', frame = 'DarkWood' } = {}) {   // pivot at the bottom of the back
  const g = root(name), b = node(g, 'Body'); setSeed(233); put(b, rbx(w, h), frame, 0, h / 2, 0.0125); put(b, BX(w - 0.05, h - 0.05, 0.004), 'PlasticWhite', 0, h / 2, 0.008);
  put(b, BX(w - 0.14, (w - 0.14) * 1.25, 0.002), art, 0, h / 2, 0.011); put(b, BX(w - 0.05, h - 0.05, 0.002), 'Glass', 0, h / 2, 0.02); return g; }
export function Suitcase() { const g = root('Suitcase'), b = node(g, 'Body'); setSeed(234);
  put(b, RB(0.62, 0.42, 0.22, 0.04, 3), 'Leather', 0, 0.23, 0); put(b, BX(0.62, 0.012, 0.226), 'DarkWood', 0, 0.3, 0);
  put(b, TU([[-0.07, 0.44, 0], [-0.06, 0.48, 0], [0.06, 0.48, 0], [0.07, 0.44, 0]], 0.01, 12, 8), 'Leather'); for (const s of [-1, 1]) { put(b, BX(0.04, 0.04, 0.012), 'Brass', s * 0.2, 0.3, 0.112); put(b, SP(0.012, 8, 6), 'Brass', s * 0.27, 0.012, 0.08); put(b, SP(0.012, 8, 6), 'Brass', s * 0.27, 0.012, -0.08); }
  return g; }
export function JewelleryBox() { const g = root('JewelleryBox'), b = node(g, 'Body'); setSeed(235);
  put(b, RB(0.24, 0.08, 0.16, 0.006), 'Burl', 0, 0.04, 0); put(b, BX(0.22, 0.004, 0.14), 'VelourGreen', 0, 0.076, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, SP(0.008, 8, 6), 'Brass', sx * 0.1, 0.004, sz * 0.06);
  const l = node(g, 'Lid', 0, 0.08, -0.08); put(l, RB(0.245, 0.03, 0.165, 0.008), 'Burl', 0, 0.015, 0.08); put(l, BX(0.03, 0.012, 0.006), 'Brass', 0, -0.004, 0.165); return g; }

export const CATALOGUE = [
  ['Bed_Double_Walnut', () => Bed({ name: 'Bed_Double_Walnut', w: 1.4, frame: 'Walnut', duvet: 'LinenWhite', throwMat: 'PlaidRed' })],
  ['Bed_Double_Ash', () => Bed({ name: 'Bed_Double_Ash', w: 1.4, frame: 'Ash', duvet: 'LinenSage', throwMat: 'Knit', pillow: 'LinenWhite' })],
  ['Bed_Upholstered', () => Bed({ name: 'Bed_Upholstered', w: 1.6, frame: 'VelourGreen', duvet: 'LinenWhite', throwMat: 'Chenille', upholstered: true })],
  ['Bed_Single_DarkWood', () => Bed({ name: 'Bed_Single_DarkWood', w: 0.9, frame: 'DarkWood', duvet: 'LinenGrey', throwMat: 'PlaidNavy' })],
  ...['Walnut', 'Ash'].flatMap((wd) => [[`Wardrobe_${wd}`, () => Wardrobe({ wood: wd })], [`ChestOfDrawers_${wd}`, () => ChestOfDrawers({ wood: wd })], [`Nightstand_${wd}`, () => Nightstand({ wood: wd })]]),
  ['Dresser', Dresser], ['DressingStool', DressingStool], ['WritingDesk', WritingDesk], ['DeskChair', DeskChair], ['Bookcase', Bookcase], ['BlanketChest', BlanketChest], ['CoatStand', CoatStand],
  ['BedsideLamp', BedsideLamp], ['FloorLamp', FloorLamp], ['CeilingLight', CeilingLight],
  ['Rug_Chevron', RugChevron], ['Rug_Round', RugRound], ['FloorMirror', FloorMirror], ['Curtains', Curtains],
  ['AlarmClock', AlarmClock], ['BookStack', BookStack], ['BookRow', BookRow], ['ThrowBlanket', ThrowBlanket],
  ['Cushion_Green', () => Cushion({ mat: 'VelourGreen', name: 'Cushion_Green' })], ['Cushion_Rust', () => Cushion({ mat: 'LinenRust', name: 'Cushion_Rust' })],
  ['PictureFrame_Large', () => PictureFrame({ name: 'PictureFrame_Large' })], ['PictureFrame_Small', () => PictureFrame({ name: 'PictureFrame_Small', w: 0.3, h: 0.38, art: 'ArtShapes', frame: 'Brass' })],
  ['Suitcase', Suitcase], ['JewelleryBox', JewelleryBox],
];
