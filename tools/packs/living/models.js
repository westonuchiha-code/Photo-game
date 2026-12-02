// Living room pack: the models. Every model is a THREE.Group named LR_<Name>, in metres. Built with the kitchen and bedroom packs' parts.
//   Floor pieces: pivot at the bottom centre of the footprint, front facing +Z.
//   Wall pieces (floating shelf, radiator): pivot at the bottom centre of the back (z = 0 is the wall). Venetian blind: top centre of the back.
// Moving parts (doors, drawers, the record player's lid) are their own nodes on their hinges.
import * as THREE from 'three';
import { PI, TILE, setSeed, put, RB, BX, CY, LA, TO, SP, TU, EX, rrect, node, carcass, door, drawer, knob, finish } from '../kitchen/models.js';
import { soft, cushion, legs, rbx, bookRow } from '../bedroom/models.js';
export { finish };
export const PREFIX = 'LR_';
Object.assign(TILE, { Rosewood: [2.4, 4.8], Pine: [1.4, 7], QuiltedLeather: [7, 7], ChenilleGrey: [3, 3], VelourMustard: [3, 3], LinenBlue: [3, 3], KnitCharcoal: [5, 5],
  Coir: [2.5, 2.5], RugPattern: [0.9, 0.9], Brick: [1.4, 1.4], Bark: [3, 1.5], EndGrain: [5, 5] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };

// ---- seating --------------------------------------------------------------------------------------------------------
// seats: 1 (armchair), 2, 3. style: 'modern' (loose cushions, tapered legs) or 'chesterfield' (rolled arms, tufted, bun feet)
function Sofa({ name, seats = 3, fabric = 'ChenilleGrey', legMat = 'Walnut', style = 'modern' } = {}) {
  const g = root(name), b = node(g, 'Body'); setSeed(301 + seats); const ch = style === 'chesterfield', cw = 0.6, A = ch ? 0.2 : 0.16, W = seats * cw + 2 * A, D = ch ? 0.9 : 0.88, LH = ch ? 0.08 : 0.12;
  const armH = ch ? 0.74 : 0.62, backH = ch ? 0.76 : 0.82, seatY = LH + 0.22;
  put(b, RB(W - 0.02, 0.22, D - 0.04, 0.03), fabric, 0, LH + 0.11, 0);
  for (const s of [-1, 1]) { const ax = s * (W / 2 - A / 2);
    put(b, RB(A, armH - LH, D, ch ? 0.03 : 0.07, 3), fabric, ax, LH + (armH - LH) / 2, 0);
    if (ch) { put(b, CY(0.12, 0.12, D + 0.02, 24), fabric, ax + s * 0.02, armH - 0.04, 0, PI / 2, 0, 0, { uv: 'keep', uu: 0.8, vv: 1 }); for (const z of [-1, 1]) put(b, CY(0.12, 0.12, 0.02, 24), fabric, ax + s * 0.02, armH - 0.04, z * (D / 2 + 0.01), PI / 2); } }
  put(b, RB(W - 2 * A + 0.02, backH - LH, ch ? 0.2 : 0.18, 0.05, 3), fabric, 0, LH + (backH - LH) / 2, -D / 2 + (ch ? 0.1 : 0.09));
  if (ch) { for (let r = 0; r < 3; r++) for (let c = 0; c < seats * 4; c++) put(b, SP(0.011, 8, 6), fabric, -W / 2 + A + (c + 0.5 + (r % 2) * 0.5) * ((W - 2 * A) / (seats * 4 + 0.5)), seatY + 0.18 + r * 0.12, -D / 2 + 0.205);
    put(b, soft(W - 2 * A, 0.12, D - 0.25, 0.12, 0.5, 32, 12, 0.15), fabric, 0, seatY + 0.06, 0.1);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, LA([[0, 0], [0.04, 0.005], [0.05, 0.035], [0.035, 0.07], [0.03, 0.08], [0, 0.08]], 16), 'DarkWood', sx * (W / 2 - 0.08), 0, sz * (D / 2 - 0.08), 0, 0, 0, { uv: 'keep', uu: 0.2, vv: 0.1 }); }
  else { for (let i = 0; i < seats; i++) { const x = -W / 2 + A + cw / 2 + i * cw;
      put(b, soft(cw - 0.01, 0.17, D - 0.2, 0.15, 0.5, 28, 14, 0.15), fabric, x, seatY + 0.085, 0.08);
      put(b, soft(cw - 0.02, 0.48, 0.2, 0.2, 0.6, 28, 16, 0.35), fabric, x, seatY + 0.34, -D / 2 + 0.27, -0.18, 0, 0); }
    legs(b, legMat, W, D, LH, 0.06, 0.02, 0.013, 0.06); }
  return g;
}
export function Ottoman() { const g = root('Ottoman_Knit'), b = node(g, 'Body'); setSeed(310);
  put(b, LA([[0, 0], [0.26, 0], [0.29, 0.03], [0.3, 0.2], [0.28, 0.37], [0.22, 0.4], [0, 0.405]], 36), 'Knit', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 1.8, vv: 0.4 }); return g; }
export function Beanbag() { const g = root('Beanbag'), b = node(g, 'Body'); setSeed(311);
  const geo = soft(0.85, 0.62, 0.85, 0.75, 0.7, 32, 20, 0); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (y > 0) p.setY(i, y - 0.18 * Math.exp(-((x * x + (z - 0.08) ** 2) / 0.05))); }   // the dent where you sit
  geo.computeVertexNormals(); put(b, geo, 'Denim', 0, 0.31, 0); return g; }

// ---- tables and storage ----------------------------------------------------------------------------------------------
export function CoffeeTableWalnut() { const g = root('CoffeeTable_Walnut'), b = node(g, 'Body'); setSeed(312); const W = 1.1, D = 0.6, H = 0.42;
  put(b, RB(W, 0.03, D, 0.008), 'Walnut', 0, H - 0.015, 0, 0, 0, 0, { grain: 'x' }); put(b, RB(W - 0.12, 0.018, D - 0.12, 0.004), 'Walnut', 0, 0.14, 0, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) { put(b, BX(W - 0.12, 0.05, 0.02), 'Walnut', 0, H - 0.055, s * (D / 2 - 0.05), 0, 0, 0, { grain: 'x' }); put(b, BX(0.02, 0.05, D - 0.12), 'Walnut', s * (W / 2 - 0.05), H - 0.055, 0); }
  legs(b, 'Walnut', W, D, H - 0.03, 0.05, 0.022, 0.014, 0.04); return g; }
export function CoffeeTableMarble() { const g = root('CoffeeTable_Marble'), b = node(g, 'Body'); setSeed(313); const R = 0.45, H = 0.4;
  put(b, CY(R, R, 0.025, 48), 'Marble', 0, H - 0.0125, 0, 0, 0, 0, { grain: 'x' });
  put(b, LA([[0, 0], [0.22, 0], [0.22, 0.015], [0.06, 0.03], [0.045, 0.1], [0.04, H - 0.06], [0.12, H - 0.03], [0.12, H - 0.025], [0, H - 0.025]], 32), 'BlackMetal'); return g; }
export function SideTable() { const g = root('SideTable_Round'), b = node(g, 'Body'); setSeed(314); const R = 0.25, H = 0.55;
  put(b, CY(R, R, 0.022, 40), 'Rosewood', 0, H - 0.011, 0, 0, 0, 0, { grain: 'x' }); put(b, CY(R * 0.65, R * 0.65, 0.015, 32), 'Rosewood', 0, 0.2, 0, 0, 0, 0, { grain: 'x' });
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3; put(b, CY(0.016, 0.011, H - 0.02, 10), 'Rosewood', Math.sin(a) * 0.16, (H - 0.02) / 2, Math.cos(a) * 0.16, Math.cos(a) * 0.08, 0, -Math.sin(a) * 0.08, { uv: 'keep', uu: 0.1, vv: 0.5 }); }
  return g; }
export function ConsoleTable() { const g = root('ConsoleTable'), b = node(g, 'Body'); setSeed(315); const W = 1.2, D = 0.35, H = 0.78;
  put(b, RB(W, 0.025, D, 0.004), 'Rosewood', 0, H - 0.0125, 0, 0, 0, 0, { grain: 'x' }); put(b, BX(W - 0.08, 0.12, D - 0.06), 'Rosewood', 0, H - 0.085, -0.01, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) { drawer(g, s < 0 ? 'Drawer_L' : 'Drawer_R', 0.5, 0.11, H - 0.085, D / 2 - 0.035, D - 0.1, 'Rosewood', 'knob'); g.children.at(-1).position.x = s * 0.28; }
  legs(b, 'Rosewood', W, D, H - 0.145, 0.035, 0.016, 0.011); return g; }
export function TVUnit() {   // 1.6 x 0.5 x 0.42 walnut media unit: a door each end, an open bay in the middle
  const g = root('TVUnit'), b = node(g, 'Body'); setSeed(316); const W = 1.6, D = 0.42, H = 0.36, Y = 0.14;
  carcass(b, W, H, D, Y, 'Walnut', [], true); put(b, RB(W + 0.02, 0.022, D + 0.02, 0.004), 'Walnut', 0, Y + H + 0.011, 0, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) put(b, BX(0.018, H - 0.036, D - 0.02), 'Walnut', s * 0.4, Y + H / 2, 0); put(b, BX(0.78, 0.018, D - 0.03), 'Walnut', 0, Y + H / 2, 0.005);
  legs(b, 'Walnut', W, D, Y + 0.002, 0.06, 0.02, 0.013, 0.06);
  door(g, 'Door_L', -1, 0.4 - 0.004, H - 0.006, -0.6, Y + H / 2, D / 2, 'Walnut', 'middle', 'knob'); door(g, 'Door_R', 1, 0.4 - 0.004, H - 0.006, 0.6, Y + H / 2, D / 2, 'Walnut', 'middle', 'knob');
  return g; }
export function Sideboard() {   // 1.6 x 0.85 x 0.45 honey oak: three drawers over three doors
  const g = root('Sideboard'), b = node(g, 'Body'); setSeed(317); const W = 1.6, D = 0.45, H = 0.72, Y = 0.12, dw = W / 3;
  carcass(b, W, H, D, Y, 'Pine', [0.3], true); put(b, RB(W + 0.02, 0.025, D + 0.02, 0.004), 'Pine', 0, Y + H + 0.0125, 0, 0, 0, 0, { grain: 'x' });
  for (const s of [-1, 1]) put(b, BX(0.018, H - 0.036, D - 0.02), 'Pine', s * dw / 2, Y + H / 2, 0); legs(b, 'Pine', W, D, Y + 0.002, 0.06, 0.022, 0.015);
  for (let i = 0; i < 3; i++) { const x = (i - 1) * dw; drawer(g, `Drawer_${i + 1}`, dw - 0.004, 0.16, Y + H - 0.08, D / 2, D - 0.05, 'Pine', 'knob'); g.children.at(-1).position.x = x;
    door(g, `Door_${i + 1}`, i === 2 ? 1 : -1, dw - 0.004, H - 0.17, x, Y + (H - 0.164) / 2, D / 2, 'Pine', 'top', 'knob'); }
  return g; }
export function DisplayCabinet() {   // 0.9 x 1.8 x 0.4 rosewood: glazed doors over wooden doors; plates and vases on the shelves
  const g = root('DisplayCabinet'), b = node(g, 'Body'); setSeed(318); const W = 0.9, D = 0.4, H = 1.72, Y = 0.08;
  carcass(b, W, H, D, Y, 'Rosewood', [0.72, 1.06, 1.38], true); put(b, RB(W + 0.03, 0.03, D + 0.03, 0.005), 'Rosewood', 0, Y + H + 0.015, 0, 0, 0, 0, { grain: 'x' }); put(b, BX(W - 0.02, Y, D - 0.04), 'Rosewood', 0, Y / 2, 0);
  for (const y of [Y + 0.74, Y + 1.08, Y + 1.4]) { for (let i = 0; i < 3; i++) put(b, LA([[0, 0], [0.06, 0], [0.11, 0.015], [0.115, 0.018], [0.11, 0.019], [0.06, 0.006], [0, 0.006]], 28), 'GlazeWhite', -0.22 + i * 0.03, y + 0.12, -0.12 + i * 0.002, -1.35, 0, 0);
    put(b, LA([[0, 0], [0.04, 0], [0.05, 0.05], [0.035, 0.14], [0.03, 0.16], [0.033, 0.18], [0, 0.18]], 20), 'GlazeTeal', 0.25, y + 0.01, 0); put(b, LA([[0, 0], [0.05, 0], [0.065, 0.05], [0.05, 0.09], [0.03, 0.1], [0, 0.1]], 20), 'GlazeOchre', 0.08, y + 0.01, 0.02); }
  for (const s of [-1, 1]) { const dw = W / 2 - 0.003, hx = s * W / 2, n = node(g, s < 0 ? 'Door_Upper_L' : 'Door_Upper_R', hx, Y + 1.14, D / 2), cx = -s * dw / 2, h = 1.12;
    const fr = rrect(dw, h, 0.004); rrect(dw - 0.1, h - 0.1, 0.004, fr, 0, 0, true); put(n, EX(fr, 0.022, 0.002), 'Rosewood', cx, 0, 0.011);
    put(n, BX(dw - 0.09, h - 0.09, 0.004), 'Glass', cx, 0, 0.008); put(n, BX(0.012, h - 0.1, 0.006), 'Rosewood', cx, 0, 0.01); knob(n, cx - s * (dw / 2 - 0.035), -0.1, 0.022);
    door(g, s < 0 ? 'Door_Lower_L' : 'Door_Lower_R', s, dw, 0.5, s * W / 4, Y + 0.3, D / 2, 'Rosewood', 'top', 'knob'); }
  return g; }
export function FloatingShelf() {   // 1.0 m walnut shelf with books and a vase; pivot at the bottom of the back
  const g = root('FloatingShelf'), b = node(g, 'Body'); setSeed(319); put(b, RB(1.0, 0.04, 0.22, 0.004), 'Walnut', 0, 0.02, 0.11, 0, 0, 0, { grain: 'x' });
  bookRow(b, -0.46, 0.04, 0.1, 0.45, 1); put(b, LA([[0, 0], [0.04, 0], [0.05, 0.05], [0.035, 0.14], [0.03, 0.16], [0.033, 0.18], [0, 0.18]], 20), 'GlazeOchre', 0.3, 0.04, 0.11); return g; }

// ---- electronics ----------------------------------------------------------------------------------------------------
export function TVFlat() {   // 55 inch flat TV on a stand
  const g = root('TV_Flat'), b = node(g, 'Body'); setSeed(320); const W = 1.23, H = 0.71;
  put(b, RB(W + 0.02, H + 0.02, 0.03, 0.004), 'BlackPlastic', 0, 0.09 + H / 2, 0); put(b, BX(W, H, 0.002), 'Screen', 0, 0.09 + H / 2, 0.016); put(b, RB(0.4, 0.3, 0.05, 0.01), 'BlackPlastic', 0, 0.09 + H / 2, -0.035);
  put(b, BX(0.05, 0.008, 0.004), 'Indicator', 0.55, 0.085, 0.016);
  put(b, RB(0.06, 0.1, 0.04, 0.01), 'BlackMetal', 0, 0.06, -0.01); put(b, RB(0.36, 0.012, 0.24, 0.006), 'BlackMetal', 0, 0.006, 0); return g; }
export function TVCRT() {   // a 1980s CRT television
  const g = root('TV_CRT'), b = node(g, 'Body'); setSeed(321);
  put(b, RB(0.58, 0.46, 0.3, 0.03), 'BlackPlastic', 0, 0.24, 0.05); put(b, RB(0.42, 0.36, 0.24, 0.05), 'BlackPlastic', 0, 0.23, -0.2);
  const sc = new THREE.SphereGeometry(0.8, 24, 8, 0, PI * 2, 0, 0.2); sc.rotateX(PI / 2); put(b, sc, 'Screen', -0.06, 0.25, -0.585, 0, 0, 0, { sx: 1.3, sy: 1.0 });
  put(b, BX(0.1, 0.36, 0.004), 'Rosewood', 0.22, 0.24, 0.201); for (let i = 0; i < 3; i++) put(b, CY(0.018, 0.018, 0.02, 16), 'Chrome', 0.22, 0.36 - i * 0.07, 0.21, PI / 2);
  for (let i = 0; i < 6; i++) put(b, BX(0.07, 0.004, 0.003), 'Slot', 0.22, 0.13 - i * 0.012, 0.203); return g; }
export function RecordPlayer() {   // turntable in a walnut plinth; the dust Lid hinges at the back
  const g = root('RecordPlayer'), b = node(g, 'Body'); setSeed(322); const W = 0.45, D = 0.36, H = 0.11;
  put(b, RB(W, H, D, 0.006), 'Walnut', 0, H / 2 + 0.012, 0, 0, 0, 0, { grain: 'x' }); for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(b, CY(0.02, 0.022, 0.012, 14), 'Rubber', sx * 0.19, 0.006, sz * 0.15);
  put(b, BX(W - 0.02, 0.002, D - 0.02), 'BlackMetal', 0, H + 0.013, 0); put(b, CY(0.15, 0.15, 0.02, 48), 'BlackMetal', -0.05, H + 0.024, 0.0);
  put(b, CY(0.15, 0.15, 0.002, 64), 'Vinyl', -0.05, H + 0.035, 0); put(b, CY(0.045, 0.045, 0.0025, 32), 'LinenRust', -0.05, H + 0.0355, 0); put(b, CY(0.004, 0.004, 0.02, 8), 'Chrome', -0.05, H + 0.04, 0);
  put(b, CY(0.022, 0.022, 0.03, 16), 'Chrome', 0.16, H + 0.03, -0.1); put(b, TU([[0.16, H + 0.045, -0.1], [0.15, H + 0.05, 0.02], [0.1, H + 0.045, 0.1]], 0.004, 16, 6), 'Chrome'); put(b, RB(0.02, 0.012, 0.03, 0.003), 'BlackPlastic', 0.095, H + 0.04, 0.105);
  for (let i = 0; i < 2; i++) put(b, CY(0.012, 0.012, 0.008, 14), 'Chrome', 0.18, H + 0.016, 0.08 + i * 0.05);
  const l = node(g, 'Lid', 0, H + 0.014, -D / 2); put(l, BX(W, 0.004, D), 'ClearPlastic', 0, 0.1, D / 2); for (const s of [-1, 1]) put(l, BX(0.004, 0.1, D), 'ClearPlastic', s * W / 2, 0.05, D / 2); put(l, BX(W, 0.1, 0.004), 'ClearPlastic', 0, 0.05, D);
  return g; }
export function Speaker() {   // bookshelf speaker with a fabric grille
  const g = root('Speaker'), b = node(g, 'Body'); setSeed(323);
  put(b, RB(0.22, 0.35, 0.25, 0.008), 'Walnut', 0, 0.175, 0); put(b, RB(0.2, 0.33, 0.012, 0.006), 'KnitCharcoal', 0, 0.175, 0.126); put(b, CY(0.012, 0.012, 0.004, 12), 'Brass', 0, 0.03, 0.131, PI / 2); return g; }

// ---- lights -------------------------------------------------------------------------------------------------------
function drumShade(n, r0, r1, h, y) { put(n, LA([[r0, 0], [r1, h]], 40), 'Shade', 0, y, 0, 0, 0, 0, { uv: 'keep', uu: 1.5, vv: 0.4 }); put(n, LA([[r1 - 0.002, h], [r0 - 0.002, 0]], 40), 'Shade', 0, y, 0, 0, 0, 0, { uv: 'keep', uu: 1.5, vv: 0.4 }); for (const yy of [0, h]) put(n, TO(yy ? r1 : r0, 0.003, PI * 2, 40, 5), 'Brass', 0, y + yy, 0, PI / 2); }
export function ArcFloorLamp() { const g = root('ArcFloorLamp'), b = node(g, 'Body'); setSeed(324);
  put(b, RB(0.3, 0.22, 0.3, 0.02), 'Marble', 0, 0.11, 0);
  put(b, TU([[0, 0.2, 0], [0, 1.2, 0], [0.1, 1.85, 0], [0.6, 2.1, 0], [1.2, 1.95, 0], [1.45, 1.75, 0]], 0.012, 48, 10), 'Brass');
  const shade = [[0.02, 0], [0.04, -0.02], [0.12, -0.08], [0.18, -0.17], [0.19, -0.19]]; put(b, LA(shade.slice().reverse(), 36), 'BlackMetal', 1.45, 1.75, 0); put(b, LA(shade.map(([r, y]) => [r - 0.002, y + 0.0015]), 36), 'ShadeInside', 1.45, 1.75, 0);
  put(b, SP(0.03, 14, 10), 'Bulb', 1.45, 1.6, 0); return g; }
export function TableLamp() { const g = root('TableLamp_Ceramic'), b = node(g, 'Body'); setSeed(325);
  put(b, LA([[0, 0], [0.06, 0], [0.1, 0.06], [0.11, 0.13], [0.08, 0.22], [0.03, 0.26], [0.02, 0.28], [0, 0.28]], 32), 'GlazeTeal');
  put(b, CY(0.008, 0.008, 0.08, 8), 'Brass', 0, 0.32, 0); put(b, SP(0.028, 14, 10), 'Bulb', 0, 0.38, 0); drumShade(b, 0.17, 0.15, 0.24, 0.3); return g; }

// ---- fireplace -----------------------------------------------------------------------------------------------------
export function Fireplace() {   // 1.5 x 1.15 x 0.4 brick fireplace with a walnut mantel and a stone hearth; back against the wall
  const g = root('Fireplace'), b = node(g, 'Body'); setSeed(326); const W = 1.5, H = 1.05, D = 0.35, ow = 0.72, oh = 0.66;
  for (const s of [-1, 1]) put(b, BX((W - ow) / 2, H, D), 'Brick', s * (W + ow) / 4, H / 2, 0);
  put(b, BX(ow, H - oh, D), 'Brick', 0, oh + (H - oh) / 2, 0);
  put(b, BX(ow, oh, 0.02), 'Soot', 0, oh / 2, -D / 2 + 0.01); for (const s of [-1, 1]) put(b, BX(0.02, oh, D - 0.02), 'Soot', s * (ow / 2 - 0.01), oh / 2, 0); put(b, BX(ow, 0.02, D - 0.02), 'Soot', 0, oh - 0.01, 0);
  put(b, RB(W + 0.2, 0.08, D + 0.1, 0.01), 'Walnut', 0, H + 0.04, 0.04, 0, 0, 0, { grain: 'x' });
  put(b, RB(W + 0.1, 0.05, D + 0.3, 0.01), 'Marble', 0, 0.025, 0.15); return g; }
function log(n, r, len, x, y, z, ry = 0, rz = 0) { put(n, CY(r, r * 0.95, len, 12, true), 'Bark', x, y, z, PI / 2, ry, rz, { uv: 'keep', uu: r * 6, vv: len }); for (const s of [-1, 1]) { const c = new THREE.CircleGeometry(r * 0.97, 12); c.rotateX(s > 0 ? 0 : PI); c.translate(0, 0, s * len / 2); put(n, c, 'EndGrain', x, y, z, 0, ry, rz); } }
export function FireLogs() {   // a cast-iron grate with logs and glowing embers
  const g = root('FireLogs'), b = node(g, 'Body'); setSeed(327);
  for (let i = 0; i < 6; i++) put(b, CY(0.006, 0.006, 0.3, 6), 'CastIron', -0.2 + i * 0.08, 0.1, 0, PI / 2);
  for (const s of [-1, 1]) { put(b, BX(0.46, 0.012, 0.02), 'CastIron', 0, 0.1, s * 0.15); for (const z of [-1, 1]) put(b, CY(0.008, 0.008, 0.1, 6), 'CastIron', s * 0.22, 0.05, z * 0.15); put(b, TU([[s * 0.22, 0.1, -0.15], [s * 0.22, 0.25, -0.15], [s * 0.21, 0.28, -0.13]], 0.008, 8, 6), 'CastIron'); }
  log(b, 0.05, 0.42, 0, 0.16, -0.05, 0, 0, 0); log(b, 0.045, 0.4, 0, 0.16, 0.07, 0, 0.1); log(b, 0.04, 0.38, 0.02, 0.24, 0.01, 0, -0.15);
  for (let i = 0; i < 14; i++) put(b, SP(0.012 + (i % 3) * 0.004, 6, 4), 'Embers', -0.17 + (i * 37 % 34) / 100, 0.11, -0.1 + (i * 53 % 20) / 100);
  for (let i = 0; i < 5; i++) put(b, LA([[0, 0], [0.025, 0.01], [0.02, 0.05], [0.006, 0.1], [0, 0.11]], 8), 'Flame', -0.12 + i * 0.06, 0.2 + (i % 2) * 0.05, 0.0 + (i % 3) * 0.02, 0, 0, (i - 2) * 0.1);
  return g; }
export function FireTools() { const g = root('FireTools'), b = node(g, 'Body'); setSeed(328);
  put(b, LA([[0, 0], [0.12, 0], [0.12, 0.012], [0.03, 0.025], [0, 0.03]], 24), 'CastIron'); put(b, CY(0.008, 0.008, 0.68, 8), 'CastIron', 0, 0.36, 0); put(b, TO(0.06, 0.006, PI * 2, 16, 5), 'CastIron', 0, 0.68, 0, PI / 2);
  for (let i = 0; i < 3; i++) { const a = i * PI * 2 / 3 + 0.4, x = Math.sin(a) * 0.06, z = Math.cos(a) * 0.06; put(b, CY(0.005, 0.005, 0.62, 6), 'CastIron', x, 0.36, z); put(b, CY(0.012, 0.012, 0.08, 10), 'Brass', x, 0.71, z); }
  const [a0, a1, a2] = [0.4, 0.4 + PI * 2 / 3, 0.4 + PI * 4 / 3].map((a) => [Math.sin(a) * 0.06, Math.cos(a) * 0.06]);
  put(b, BX(0.07, 0.09, 0.004), 'CastIron', a0[0], 0.06, a0[1]); put(b, TU([[a1[0], 0.05, a1[1]], [a1[0] + 0.03, 0.08, a1[1]]], 0.005, 4, 6), 'CastIron'); put(b, CY(0.025, 0.02, 0.07, 10), 'Felt', a2[0], 0.08, a2[1]);
  return g; }
export function LogBasket() { const g = root('LogBasket'), b = node(g, 'Body'); setSeed(329);
  put(b, LA([[0, 0.01], [0.24, 0.01], [0.26, 0.06], [0.28, 0.3], [0.29, 0.31]], 36), 'Coir', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 2, vv: 0.4 }); put(b, LA([[0.285, 0.31], [0.275, 0.3], [0.255, 0.06], [0.235, 0.02], [0, 0.02]], 36), 'Coir', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 2, vv: 0.4 });
  for (const s of [-1, 1]) put(b, TU([[s * 0.28, 0.3, -0.06], [s * 0.32, 0.36, 0], [s * 0.28, 0.3, 0.06]], 0.012, 10, 8), 'Leather');
  [[0, 0.09, -0.1, 0.05], [0, 0.09, 0.0, 0.045], [0, 0.09, 0.1, 0.05], [0, 0.18, -0.05, 0.045], [0, 0.18, 0.05, 0.05], [0, 0.27, 0, 0.04]].forEach(([x, y, z, r], i) => log(b, r, 0.5, x, y, z, 0, (i % 2 ? 0.1 : -0.08)));
  return g; }

// ---- walls, windows, floors -------------------------------------------------------------------------------------------
export function ColumnRadiator() {   // 0.8 x 0.6 painted column radiator; pivot at the bottom of the back (mount it about 0.1 m up)
  const g = root('ColumnRadiator'), b = node(g, 'Body'); setSeed(330); const n = 16, W = 0.8, H = 0.6;
  for (let i = 0; i < n; i++) { const x = -W / 2 + (i + 0.5) * W / n; put(b, RB(0.035, H, 0.1, 0.016, 2), 'RadiatorWhite', x, H / 2, 0.06); }
  for (const y of [0.04, H - 0.04]) put(b, CY(0.02, 0.02, W, 12), 'RadiatorWhite', 0, y, 0.06, 0, 0, PI / 2);
  for (const s of [-1, 1]) { put(b, CY(0.012, 0.012, 0.12, 10), 'Chrome', s * (W / 2 + 0.05), -0.02, 0.06); put(b, CY(0.02, 0.02, 0.05, 12), 'Chrome', s * (W / 2 + 0.05), 0.04, 0.06, 0, 0, PI / 2); }
  put(b, CY(0.018, 0.018, 0.04, 12), 'PlasticWhite', W / 2 + 0.05, 0.1, 0.06); return g; }
export function VenetianBlind() {   // 1.0 wide, 1.2 drop, slats tilted half open; pivot at the top centre of the back
  const g = root('VenetianBlind'), b = node(g, 'Body'); setSeed(331); const W = 1.0, H = 1.2, n = 46;
  put(b, RB(W + 0.02, 0.04, 0.05, 0.006), 'PlasticWhite', 0, -0.02, 0.03);
  for (let i = 0; i < n; i++) put(b, BX(W, 0.001, 0.025), 'Ash', 0, -0.05 - i * (H - 0.06) / n, 0.03, 0.6, 0, 0, { grain: 'x' });
  put(b, RB(W, 0.012, 0.03, 0.004), 'Ash', 0, -H, 0.03); for (const x of [-0.35, 0.35]) for (const z of [0.018, 0.042]) put(b, CY(0.0008, 0.0008, H - 0.03, 4), 'LinenWhite', x, -H / 2 - 0.01, z);
  put(b, CY(0.001, 0.001, 0.9, 4), 'LinenWhite', W / 2 - 0.04, -0.47, 0.05); put(b, LA([[0, 0], [0.008, 0.005], [0.006, 0.03], [0, 0.035]], 10), 'Ash', W / 2 - 0.04, -0.95, 0.05);
  return g; }
export function RugCoir() { const g = root('Rug_Coir'), b = node(g, 'Body'); setSeed(332); const W = 1.8, D = 1.2;
  put(b, BX(W - 0.08, 0.01, D - 0.08), 'Coir', 0, 0.005, 0, 0, 0, 0, { grain: 'x' }); const s = rrect(W, D, 0.01); rrect(W - 0.08, D - 0.08, 0.002, s, 0, 0, true); put(b, EX(s, 0.012, 0.002), 'LinenGrey', 0, 0.006, 0, -PI / 2); return g; }
export function RugPattern() { const g = root('Rug_Pattern'), b = node(g, 'Body'); setSeed(333); const W = 2.4, D = 1.7;
  put(b, RB(W, 0.012, D, 0.0058, 2), 'RugPattern', 0, 0.006, 0, 0, 0, 0, { grain: 'x' }); for (const s of [-1, 1]) for (let i = 0; i < 56; i++) put(b, BX(0.06, 0.003, 0.008), 'LinenWhite', s * (W / 2 + 0.025), 0.002, -D / 2 + 0.02 + i * (D - 0.04) / 55); return g; }

// ---- small things ---------------------------------------------------------------------------------------------------
export function VaseTall() { const g = root('Vase_Tall'), b = node(g, 'Body'); setSeed(334); put(b, LA([[0, 0], [0.06, 0], [0.08, 0.06], [0.07, 0.25], [0.04, 0.35], [0.035, 0.4], [0.045, 0.42], [0.04, 0.425], [0.03, 0.41], [0, 0.4]], 32), 'GlazeTeal'); return g; }
export function VaseRound() { const g = root('Vase_Round'), b = node(g, 'Body'); setSeed(335); put(b, LA([[0, 0], [0.06, 0], [0.11, 0.05], [0.12, 0.11], [0.09, 0.18], [0.05, 0.21], [0.055, 0.225], [0.045, 0.225], [0.04, 0.21], [0, 0.2]], 32), 'GlazeOchre'); return g; }
export function Candles() { const g = root('Candles'), b = node(g, 'Body'); setSeed(336);
  put(b, LA([[0, 0], [0.15, 0], [0.16, 0.012], [0.15, 0.015], [0, 0.008]], 32), 'Brass', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.5, vv: 0.05 }, 0);
  [[-0.06, 0.15], [0.05, 0.1], [0.0, 0.2]].forEach(([x, h], i) => { const z = i === 2 ? -0.06 : 0.03; put(b, CY(0.035, 0.035, h, 20), 'Wax', x, 0.008 + h / 2, z); put(b, CY(0.0015, 0.0015, 0.012, 4), 'Felt', x, 0.008 + h + 0.006, z); put(b, LA([[0, 0], [0.007, 0.008], [0.004, 0.022], [0, 0.03]], 8), 'Flame', x, 0.008 + h + 0.01, z); });
  return g; }
export function Cushion({ name, mat }) { const g = root(name), b = node(g, 'Body'); setSeed(337); put(b, cushion(0.45, 0.17, 0.45), mat, 0, 0.085, 0); return g; }
export function RemoteControl() { const g = root('RemoteControl'), b = node(g, 'Body'); setSeed(338);
  put(b, RB(0.05, 0.02, 0.18, 0.008), 'BlackPlastic', 0, 0.01, 0); put(b, CY(0.006, 0.006, 0.003, 10), 'RedEnamel', 0, 0.021, -0.07);
  for (let i = 0; i < 12; i++) put(b, BX(0.01, 0.003, 0.007), 'PlasticWhite', -0.013 + (i % 3) * 0.013, 0.021, -0.035 + Math.floor(i / 3) * 0.016);
  put(b, CY(0.014, 0.014, 0.003, 16), 'Chrome', 0, 0.021, 0.04); return g; }

export const CATALOGUE = [
  ['Sofa_Chenille', () => Sofa({ name: 'Sofa_Chenille', seats: 3, fabric: 'ChenilleGrey', legMat: 'Walnut' })],
  ['Sofa_Velour', () => Sofa({ name: 'Sofa_Velour', seats: 3, fabric: 'VelourGreen', legMat: 'Brass' })],
  ['Sofa_Chesterfield', () => Sofa({ name: 'Sofa_Chesterfield', seats: 3, fabric: 'QuiltedLeather', style: 'chesterfield' })],
  ['Loveseat_Linen', () => Sofa({ name: 'Loveseat_Linen', seats: 2, fabric: 'LinenBlue', legMat: 'Ash' })],
  ['Armchair_Velour', () => Sofa({ name: 'Armchair_Velour', seats: 1, fabric: 'VelourMustard', legMat: 'Walnut' })],
  ['Armchair_Leather', () => Sofa({ name: 'Armchair_Leather', seats: 1, fabric: 'QuiltedLeather', style: 'chesterfield' })],
  ['Ottoman_Knit', Ottoman], ['Beanbag', Beanbag],
  ['CoffeeTable_Walnut', CoffeeTableWalnut], ['CoffeeTable_Marble', CoffeeTableMarble], ['SideTable_Round', SideTable], ['ConsoleTable', ConsoleTable],
  ['TVUnit', TVUnit], ['Sideboard', Sideboard], ['DisplayCabinet', DisplayCabinet], ['FloatingShelf', FloatingShelf],
  ['TV_Flat', TVFlat], ['TV_CRT', TVCRT], ['RecordPlayer', RecordPlayer], ['Speaker', Speaker],
  ['ArcFloorLamp', ArcFloorLamp], ['TableLamp_Ceramic', TableLamp],
  ['Fireplace', Fireplace], ['FireLogs', FireLogs], ['FireTools', FireTools], ['LogBasket', LogBasket],
  ['ColumnRadiator', ColumnRadiator], ['VenetianBlind', VenetianBlind], ['Rug_Coir', RugCoir], ['Rug_Pattern', RugPattern],
  ['Vase_Tall', VaseTall], ['Vase_Round', VaseRound], ['Candles', Candles],
  ['Cushion_Chenille', () => Cushion({ name: 'Cushion_Chenille', mat: 'Chenille' })], ['Cushion_Plaid', () => Cushion({ name: 'Cushion_Plaid', mat: 'PlaidNavy' })], ['Cushion_Mustard', () => Cushion({ name: 'Cushion_Mustard', mat: 'VelourMustard' })],
  ['RemoteControl', RemoteControl],
];
