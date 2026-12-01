// Bathroom pack: the models. Every model is a THREE.Group named BP_<Name>, in metres. Built with the kitchen pack's parts.
//   Floor pieces: pivot at the bottom centre of the footprint, front facing +Z.
//   Wall pieces (mirror cabinet, mirror, radiator, rails, holders, shelf, fan): pivot at the bottom centre of the back (z = 0 is the wall).
// Moving parts (doors, drawers, the toilet seat and lid, the screen, the washing machine door) are their own nodes on their hinges.
import * as THREE from 'three';
import { PI, TILE, finishOf, setSeed, put, RB, BX, CY, LA, TO, SP, TU, EX, rrect, node, barHandle, carcass, door, drawer, plinth, finish } from '../kitchen/models.js';
export { finish };
export const PREFIX = 'BP_';
Object.assign(TILE, { TowelWhite: [6, 6], TowelSage: [6, 6], TowelGrey: [6, 6], Fabric: [6, 6] });
const root = (name) => { const g = new THREE.Group(); g.name = PREFIX + name; return g; };

// an open-topped tub from a rounded box: the top face removed, the faces turned to look inward
function openTub(w, h, d, r) {
  const g = RB(w, h, d, r, 4), p = g.attributes.position, n = g.attributes.normal, keep = [];
  const idx = g.index ? g.index.array : [...Array(p.count).keys()];
  for (let i = 0; i < idx.length; i += 3) { const a = idx[i], b = idx[i + 1], c = idx[i + 2]; if (p.getY(a) > h / 2 - 1e-4 && p.getY(b) > h / 2 - 1e-4 && p.getY(c) > h / 2 - 1e-4) continue; keep.push(a, c, b); }
  for (let i = 0; i < n.count; i++) n.setXYZ(i, -n.getX(i), -n.getY(i), -n.getZ(i));
  g.setIndex(keep); return g;
}
function mixer(n, x, y, z, s = 1, ry = 0) {   // a single-lever monobloc mixer tap; spout towards +z (turned by ry)
  const g = node(n, 'Tap', x, y, z); g.rotation.y = ry;
  put(g, LA([[0, 0], [0.025 * s, 0], [0.025 * s, 0.008], [0.017 * s, 0.02], [0.016 * s, 0.13 * s], [0, 0.13 * s]], 20), 'Chrome');
  put(g, TU([[0, 0.11 * s, 0.005], [0, 0.125 * s, 0.06 * s], [0, 0.11 * s, 0.12 * s]], 0.011 * s, 12, 10), 'Chrome');
  put(g, CY(0.012 * s, 0.011 * s, 0.012, 12), 'Chrome', 0, 0.1 * s, 0.12 * s);
  put(g, RB(0.012 * s, 0.012 * s, 0.07 * s, 0.005), 'Chrome', 0, 0.145 * s, -0.025 * s, -0.35, 0, 0); return g;
}
function towelFold(n, w, h, d, mat, x, y, z, ry = 0) { put(n, RB(w, h, d, Math.min(h / 2 - 1e-3, 0.02), 3), mat, x, y, z, 0, ry, 0); }

// ---- sanitaryware ----------------------------------------------------------------------------------------------------
export function Toilet() {   // close-coupled toilet; Seat and Lid hinge at the back (rotate on X)
  const g = root('Toilet'), b = node(g, 'Body'); setSeed(101); const bz = 0.05, sz = 1.32;
  put(b, LA([[0, 0.002], [0.1, 0.002], [0.11, 0.012], [0.095, 0.12], [0.11, 0.26], [0.155, 0.35], [0.17, 0.385], [0.172, 0.4], [0.16, 0.403], [0.135, 0.37], [0.08, 0.27], [0.055, 0.22], [0, 0.215]], 40), 'Ceramic', 0, 0, bz, 0, 0, 0, { sz });
  put(b, CY(0.075, 0.075, 0.002, 28), 'Water', 0, 0.245, bz - 0.01, 0, 0, 0, { sz: 1.2 });
  put(b, RB(0.2, 0.36, 0.16, 0.04, 3), 'Ceramic', 0, 0.2, -0.17);   // the back of the foot, up to the cistern
  put(b, RB(0.38, 0.38, 0.17, 0.03, 3), 'Ceramic', 0, 0.6, -0.215); put(b, RB(0.395, 0.03, 0.185, 0.01), 'Ceramic', 0, 0.8, -0.215);
  put(b, CY(0.022, 0.022, 0.008, 20), 'Chrome', -0.05, 0.818, -0.215); put(b, CY(0.022, 0.022, 0.008, 20), 'Chrome', 0.0, 0.818, -0.215);
  const seat = node(g, 'Seat', 0, 0.405, -0.12), lid = node(g, 'Lid', 0, 0.428, -0.125);
  put(seat, TO(0.125, 0.022, PI * 2, 40, 10), 'PlasticWhite', 0, 0.012, 0.18, PI / 2, 0, 0, { sy: 1.3, sz: 0.5 });
  for (const x of [-0.07, 0.07]) put(seat, CY(0.012, 0.012, 0.03, 12), 'Chrome', x, 0.012, 0.0, 0, 0, PI / 2);
  put(lid, CY(0.165, 0.165, 0.016, 40), 'PlasticWhite', 0, 0.008, 0.2, 0, 0, 0, { sz: 1.25 });
  return g;
}
export function PedestalBasin() {
  const g = root('PedestalBasin'), b = node(g, 'Body'); setSeed(102); const y0 = 0.68;
  put(b, LA([[0.04, 0], [0.09, 0.01], [0.17, 0.08], [0.2, 0.14], [0.205, 0.16], [0.195, 0.168], [0.17, 0.13], [0.09, 0.07], [0.035, 0.058], [0, 0.057]], 40), 'Ceramic', 0, y0, 0.03, 0, 0, 0, { sx: 1.28, sz: 0.92 });
  put(b, RB(0.42, 0.04, 0.12, 0.015), 'Ceramic', 0, y0 + 0.148, -0.14);
  put(b, LA([[0.085, 0], [0.09, 0.01], [0.07, 0.05], [0.058, 0.4], [0.075, 0.62], [0.1, 0.68], [0, 0.68]], 32), 'Ceramic', 0, 0, -0.02, 0, 0, 0, { sz: 0.85 });
  put(b, CY(0.02, 0.02, 0.004, 16), 'Chrome', 0, y0 + 0.06, 0.03); mixer(b, 0, y0 + 0.168, -0.15, 1);
  return g;
}
export function Vanity({ w = 0.6, finish: fin = 'Oak' } = {}) {   // floor-standing unit with a ceramic basin top; 60: two doors, 80: two drawers
  const g = root(`Vanity_${w * 100}_${fin}`), F = finishOf[fin], body = node(g, 'Body'); setSeed(103 + w * 10); const D = 0.44, H = 0.7, Y = 0.1;
  carcass(body, w, H, D, Y, F, w < 0.7 ? [0.3] : [], false); plinth(body, w, D);
  const top = rrect(w + 0.01, D + 0.03, 0.01); rrect(w * 0.62, 0.3, 0.1, top, 0, 0.02, true); put(body, EX(top, 0.036, 0.004), 'Ceramic', 0, Y + H + 0.018, 0.012, -PI / 2);
  put(body, openTub(w * 0.62, 0.14, 0.3, 0.1), 'Ceramic', 0, Y + H + 0.036 - 0.07, -0.008);
  put(body, CY(0.02, 0.02, 0.004, 16), 'Chrome', 0, Y + H - 0.032, -0.008); mixer(body, 0, Y + H + 0.04, -0.19, 0.95);
  if (w < 0.7) { const dw = w / 2 - 0.003; door(g, 'Door_L', -1, dw, H - 0.006, -w / 4, Y + H / 2, D / 2, F, 'top'); door(g, 'Door_R', 1, dw, H - 0.006, w / 4, Y + H / 2, D / 2, F, 'top'); }
  else { drawer(g, 'Drawer_1', w - 0.004, 0.2, Y + H - 0.1, D / 2, 0.12, F); drawer(g, 'Drawer_2', w - 0.004, H - 0.208, Y + (H - 0.208) / 2, D / 2, D - 0.06, F); }
  return g;
}
export function Bathtub() {   // built-in bath 1.7 x 0.75 with a front panel; taps at the -x end
  const g = root('Bathtub'), b = node(g, 'Body'); setSeed(104); const L = 1.7, W = 0.75, H = 0.58;
  const deck = rrect(L, W, 0.01); rrect(1.5, 0.58, 0.2, deck, 0.03, 0, true); put(b, EX(deck, 0.04, 0.004), 'Ceramic', 0, H - 0.02, 0, -PI / 2);
  put(b, openTub(1.5, 0.44, 0.58, 0.19), 'Ceramic', 0.03, H - 0.04 - 0.22 + 0.0, 0);
  put(b, RB(L, H - 0.04, 0.025, 0.006), 'Ceramic', 0, (H - 0.04) / 2, W / 2 - 0.0125);   // front panel
  for (const s of [-1, 1]) put(b, BX(0.02, H - 0.04, W - 0.04), 'Ceramic', s * (L / 2 - 0.01), (H - 0.04) / 2, -0.01);
  put(b, BX(L - 0.04, H - 0.04, 0.02), 'Ceramic', 0, (H - 0.04) / 2, -W / 2 + 0.01);
  put(b, CY(0.022, 0.022, 0.004, 16), 'Chrome', -0.62, H - 0.04 - 0.438, 0); put(b, CY(0.03, 0.03, 0.006, 20), 'Chrome', -0.715, H - 0.2, 0, 0, 0, PI / 2);
  const tx = -L / 2 + 0.045;
  for (const z of [-0.12, 0.12]) { put(b, LA([[0, 0], [0.026, 0], [0.024, 0.01], [0.016, 0.02], [0.016, 0.07], [0, 0.07]], 18), 'Chrome', tx, H, z); put(b, BX(0.008, 0.008, 0.06), 'Chrome', tx, H + 0.075, z, 0, PI / 2 * 0.6, 0); }
  put(b, LA([[0, 0], [0.024, 0], [0.018, 0.02], [0.016, 0.07], [0, 0.07]], 18), 'Chrome', tx, H, 0); put(b, TU([[tx, H + 0.06, 0], [tx + 0.03, H + 0.1, 0], [tx + 0.13, H + 0.08, 0]], 0.014, 14, 10), 'Chrome');
  return g;
}
export function FreestandingBath() {   // oval roll-top bath, 1.6 x 0.74, with a floor-standing mixer at the -x end
  const g = root('FreestandingBath'), b = node(g, 'Body'); setSeed(105); const sx = 2.25;
  put(b, LA([[0, 0.07], [0.2, 0.07], [0.27, 0.12], [0.31, 0.25], [0.33, 0.45], [0.34, 0.6], [0.355, 0.615], [0.355, 0.63], [0.335, 0.63], [0.32, 0.6], [0.31, 0.45], [0.29, 0.27], [0.25, 0.17], [0.18, 0.13], [0, 0.125]], 48), 'Ceramic', 0, 0, 0, 0, 0, 0, { sx, sz: 1.04 });
  put(b, LA([[0.17, 0], [0.205, 0], [0.205, 0.075], [0.17, 0.075]], 40), 'Ceramic', 0, 0, 0, 0, 0, 0, { sx, sz: 1.04 });
  put(b, CY(0.022, 0.022, 0.004, 16), 'Chrome', -0.45, 0.13, 0);
  const t = node(g, 'Mixer', -0.95, 0, 0); put(t, CY(0.045, 0.05, 0.01, 20), 'Chrome', 0, 0.005, 0);
  put(t, TU([[0, 0.01, 0], [0, 0.6, 0], [0, 0.95, 0], [0.05, 1.0, 0], [0.16, 0.93, 0]], 0.014, 30, 10), 'Chrome'); put(t, CY(0.016, 0.014, 0.02, 12), 'Chrome', 0.16, 0.92, 0);
  put(t, RB(0.04, 0.05, 0.04, 0.008), 'Chrome', 0, 0.8, 0); put(t, RB(0.014, 0.014, 0.08, 0.005), 'Chrome', 0, 0.83, 0.05, -0.3, 0, 0);
  put(t, CY(0.016, 0.022, 0.18, 14), 'Chrome', -0.04, 0.72, 0); put(t, TU([[-0.04, 0.63, 0], [-0.06, 0.4, 0.04], [-0.02, 0.3, 0.02], [0, 0.6, 0]], 0.006, 20, 6), 'Chrome');
  return g;
}
export function ShowerEnclosure() {   // 0.9 corner shower: back wall at -z, left wall at -x; glass on +x and +z, door hinges on its right
  const g = root('ShowerEnclosure'), b = node(g, 'Body'); setSeed(106); const S = 0.9, H = 1.95, T = 0.05;
  put(b, RB(S, T, S, 0.008), 'Ceramic', 0, T / 2, 0); put(b, CY(0.045, 0.045, 0.004, 24), 'Chrome', 0.2, T, 0.2);
  put(b, BX(0.006, H, S - 0.03), 'Glass', S / 2 - 0.01, T + H / 2, -0.015);   // side glass
  for (const z of [-S / 2 + 0.01]) put(b, BX(0.02, H, 0.02), 'Chrome', S / 2 - 0.01, T + H / 2, z);
  put(b, BX(0.02, H, 0.02), 'Chrome', S / 2 - 0.01, T + H / 2, S / 2 - 0.01); put(b, BX(S, 0.02, 0.02), 'Chrome', 0, T + H - 0.01, S / 2 - 0.01); put(b, BX(0.02, 0.02, S), 'Chrome', S / 2 - 0.01, T + H - 0.01, 0);
  put(b, BX(0.32, H - 0.02, 0.006), 'Glass', -S / 2 + 0.17, T + (H - 0.02) / 2, S / 2 - 0.01); put(b, BX(0.02, H, 0.02), 'Chrome', -S / 2 + 0.01, T + H / 2, S / 2 - 0.01);
  const dw = S - 0.36, d = node(g, 'Door', S / 2 - 0.03, T + 0.01, S / 2 - 0.01);
  put(d, BX(dw, H - 0.04, 0.006), 'Glass', -dw / 2, (H - 0.04) / 2, 0); put(d, BX(0.012, H - 0.04, 0.014), 'Chrome', -dw + 0.006, (H - 0.04) / 2, 0);
  barHandle(d, -dw + 0.06, 1.0, 0.003, 0.3, true);
  for (const y of [0.25, H - 0.3]) put(d, RB(0.03, 0.06, 0.03, 0.006), 'Chrome', 0, y, 0);
  // shower: riser rail with a hand shower, an overhead rain head, and a thermostatic valve
  const rz = -S / 2 + 0.03, rx = -0.05;
  put(b, CY(0.012, 0.012, 0.9, 12), 'Chrome', rx, 1.4, rz); for (const y of [0.95, 1.85]) put(b, CY(0.02, 0.02, 0.03, 12), 'Chrome', rx, y, rz - 0.012, PI / 2);
  put(b, CY(0.012, 0.012, 0.35, 12), 'Chrome', rx, 1.85 + 0.17, rz); put(b, TU([[rx, 2.2, rz], [rx, 2.22, rz + 0.1], [rx, 2.2, rz + 0.28]], 0.011, 14, 8), 'Chrome');
  put(b, CY(0.12, 0.12, 0.012, 32), 'Chrome', rx, 2.19, rz + 0.3); put(b, CY(0.11, 0.11, 0.002, 32), 'BlackPlastic', rx, 2.183, rz + 0.3);
  put(b, RB(0.05, 0.035, 0.05, 0.01), 'Chrome', rx, 1.5, rz + 0.025);
  put(b, CY(0.032, 0.022, 0.03, 20), 'Chrome', rx, 1.55, rz + 0.065, -1.1, 0, 0); put(b, CY(0.016, 0.014, 0.2, 12), 'Chrome', rx, 1.47, rz + 0.04, -0.3, 0, 0);
  put(b, TU([[rx, 1.37, rz + 0.01], [rx + 0.02, 1.0, rz + 0.08], [rx + 0.05, 0.85, rz + 0.06], [rx + 0.06, 1.1, rz + 0.015]], 0.006, 24, 6), 'Chrome');
  put(b, RB(0.24, 0.08, 0.05, 0.012), 'Chrome', rx, 1.05, rz + 0.025); for (const s of [-1, 1]) put(b, CY(0.024, 0.024, 0.03, 18), 'Chrome', rx + s * 0.08, 1.05, rz + 0.06, PI / 2);
  return g;
}
export function BathScreen() {   // hinged glass screen for a bath, 0.8 x 1.4; pivot at the bottom of the hinge (on the wall)
  const g = root('BathScreen'), s = node(g, 'Screen'); setSeed(107);
  put(s, RB(0.78, 1.4, 0.006, 0.002), 'Glass', 0.41, 0.7, 0.02); put(s, BX(0.024, 1.4, 0.03), 'Chrome', 0.012, 0.7, 0.02);
  for (const y of [0.15, 1.25]) put(s, RB(0.05, 0.08, 0.04, 0.008), 'Chrome', 0.02, y, 0.012);
  return g;
}

// ---- wall pieces -----------------------------------------------------------------------------------------------------
export function MirrorCabinet() {   // 0.6 x 0.7 x 0.14, two mirrored doors; pivot at the bottom of the back
  const g = root('MirrorCabinet'), b = node(g, 'Body'); setSeed(108); const W = 0.6, H = 0.7, D = 0.14;
  carcass(b, W, H, D, 0, 'PlasticWhite', [], true); b.position.z = D / 2;
  for (const y of [0.24, 0.47]) put(b, BX(W - 0.04, 0.006, D - 0.03), 'Glass', 0, y, 0.0);
  for (const s of [-1, 1]) { const dw = W / 2 - 0.003, n = node(g, s < 0 ? 'Door_L' : 'Door_R', s * W / 2, H / 2, D), cx = -s * dw / 2;
    put(n, RB(dw, H - 0.004, 0.018, 0.003), 'PlasticWhite', cx, 0, 0.009); put(n, BX(dw - 0.008, H - 0.012, 0.004), 'Mirror', cx, 0, 0.019); }
  put(b, BX(W, 0.02, 0.03), 'Chrome', 0, -0.01, 0.055);
  return g;
}
export function RoundMirror() {   // 0.6 m round mirror in a thin black frame; pivot at the bottom of the back
  const g = root('RoundMirror'), b = node(g, 'Body'); setSeed(109); const R = 0.3;
  put(b, TO(R, 0.009, PI * 2, 64, 10), 'BlackMetal', 0, R, 0.014); put(b, CY(R - 0.004, R - 0.004, 0.004, 64), 'Mirror', 0, R, 0.014, PI / 2);
  put(b, CY(R - 0.01, R - 0.01, 0.01, 48), 'PlasticWhite', 0, R, 0.005, PI / 2);
  return g;
}
export function TowelRadiator() {   // chrome ladder radiator 0.5 x 1.2; pivot at the bottom of the back (mount it about 0.15 m up)
  const g = root('TowelRadiator'), b = node(g, 'Body'); setSeed(110); const W = 0.5, H = 1.2, z = 0.07;
  for (const s of [-1, 1]) { put(b, CY(0.016, 0.016, H, 14), 'Chrome', s * W / 2, H / 2, z); put(b, SP(0.016, 14, 8), 'Chrome', s * W / 2, H, z);
    for (const y of [0.15, H - 0.15]) { put(b, CY(0.008, 0.008, z, 10), 'Chrome', s * W / 2, y, z / 2, PI / 2); put(b, CY(0.022, 0.022, 0.006, 16), 'Chrome', s * W / 2, y, 0.003, PI / 2); }
    put(b, CY(0.012, 0.012, 0.05, 12), 'Chrome', s * W / 2, -0.025, z); put(b, CY(0.016, 0.016, 0.03, 12), 'Chrome', s * W / 2, -0.06, z); }
  const rungs = [0.08, 0.16, 0.24, 0.32, 0.46, 0.54, 0.62, 0.7, 0.86, 0.94, 1.02, 1.1];
  for (const y of rungs) put(b, CY(0.011, 0.011, W, 12), 'Chrome', 0, y, z, 0, 0, PI / 2);
  return g;
}
export function TowelRail() {   // 0.6 m single towel bar; pivot at the bottom of the back
  const g = root('TowelRail'), b = node(g, 'Body'); setSeed(111);
  put(b, CY(0.009, 0.009, 0.6, 14), 'Chrome', 0, 0.025, 0.07, 0, 0, PI / 2);
  for (const s of [-1, 1]) { put(b, CY(0.025, 0.025, 0.012, 18), 'Chrome', s * 0.3, 0.025, 0.006, PI / 2); put(b, CY(0.01, 0.012, 0.065, 12), 'Chrome', s * 0.3, 0.025, 0.04, PI / 2); }
  return g;
}
export function HangingTowel({ col = 'TowelSage' } = {}) {   // a bath towel folded over a bar (bar centre at the pivot: hang it on TowelRail or the radiator)
  const g = root('HangingTowel'), b = node(g, 'Body'); setSeed(112); const t = 0.01, r = 0.016;
  const s = new THREE.Shape(); s.moveTo(-r - t, -0.5); s.lineTo(-r - t, 0); s.absarc(0, 0, r + t, PI, 0, true); s.lineTo(r + t, -0.42); s.lineTo(r, -0.42); s.lineTo(r, 0); s.absarc(0, 0, r, 0, PI, false); s.lineTo(-r, -0.5); s.lineTo(-r - t, -0.5);
  const geo = EX(s, 0.5, 0.004); put(b, geo, col, 0, 0, 0, 0, PI / 2, 0);
  return g;
}
export function ToiletRollHolder() {   // pivot at the bottom of the back
  const g = root('ToiletRollHolder'), b = node(g, 'Body'); setSeed(113);
  put(b, CY(0.028, 0.028, 0.012, 20), 'Chrome', 0, 0.06, 0.006, PI / 2); put(b, CY(0.009, 0.009, 0.06, 12), 'Chrome', 0, 0.06, 0.04, PI / 2);
  put(b, CY(0.008, 0.008, 0.13, 12), 'Chrome', 0.065, 0.06, 0.07, 0, 0, PI / 2); put(b, SP(0.012, 12, 8), 'Chrome', 0, 0.06, 0.07);
  put(b, LA([[0.022, 0], [0.055, 0], [0.057, 0.003], [0.057, 0.097], [0.055, 0.1], [0.022, 0.1]], 32), 'Paper', 0.02, 0.06, 0.07, 0, 0, -PI / 2);
  return g;
}
export function GlassShelf() {   // 0.6 m glass shelf on chrome brackets; pivot at the bottom of the back
  const g = root('GlassShelf'), b = node(g, 'Body'); setSeed(114);
  put(b, RB(0.6, 0.008, 0.13, 0.003), 'Glass', 0, 0.04, 0.075); put(b, BX(0.6, 0.012, 0.012), 'Chrome', 0, 0.04, 0.14);
  for (const s of [-1, 1]) { put(b, RB(0.03, 0.06, 0.012, 0.004), 'Chrome', s * 0.24, 0.03, 0.006); put(b, RB(0.016, 0.014, 0.12, 0.004), 'Chrome', s * 0.24, 0.03, 0.07); }
  return g;
}
export function ExtractorFan() {   // 0.18 m square wall vent with a grille; pivot at the bottom of the back
  const g = root('ExtractorFan'), b = node(g, 'Body'); setSeed(115);
  put(b, RB(0.18, 0.18, 0.025, 0.012, 3), 'PlasticWhite', 0, 0.09, 0.0125);
  for (let i = 0; i < 6; i++) put(b, RB(0.12, 0.008, 0.004, 0.003), 'Slot', 0, 0.045 + i * 0.018, 0.0255);
  put(b, CY(0.006, 0.006, 0.003, 12), 'Indicator', 0.07, 0.02, 0.026, PI / 2);
  return g;
}

// ---- appliances and furniture ----------------------------------------------------------------------------------------
export function WashingMachine() {   // front loader 0.6 x 0.85 x 0.58; Door hinges on the left (Y), detergent Drawer slides out (+Z)
  const g = root('WashingMachine'), b = node(g, 'Body'); setSeed(116); const W = 0.6, H = 0.85, D = 0.58;
  put(b, RB(W, H, D, 0.012, 3), 'Enamel', 0, H / 2, 0); put(b, BX(W - 0.02, 0.12, 0.004), 'PlasticWhite', 0, H - 0.075, D / 2 + 0.001);
  put(b, LA([[0.026, 0], [0.034, 0], [0.034, 0.02], [0.03, 0.024], [0, 0.024]], 24), 'Chrome', 0.14, H - 0.075, D / 2 + 0.003, PI / 2); put(b, BX(0.004, 0.026, 0.004), 'BlackPlastic', 0.14, H - 0.06, D / 2 + 0.028);
  put(b, BX(0.09, 0.03, 0.002), 'Display', 0.0, H - 0.075, D / 2 + 0.004); for (let i = 0; i < 3; i++) put(b, CY(0.008, 0.008, 0.004, 12), 'Chrome', 0.07 + i * 0.0, H - 0.075, D / 2 + 0.004, PI / 2);
  put(b, LA([[0.17, 0], [0.205, 0], [0.205, 0.01], [0.19, 0.02], [0.17, 0.02]], 40), 'Rubber', 0, 0.45, D / 2 - 0.018, PI / 2);
  put(b, LA([[0.17, 0], [0.16, -0.02], [0.17, -0.35], [0, -0.35]].reverse(), 40), 'BrushedSteel', 0, 0.45, D / 2, PI / 2, 0, 0, { uv: 'keep', uu: 0.9, vv: 0.3 });
  put(b, BX(W - 0.04, 0.05, 0.004), 'Slot', 0, 0.04, D / 2 + 0.001);
  const dr = node(g, 'Drawer', -0.17, H - 0.075, D / 2); put(dr, RB(0.22, 0.1, 0.01, 0.006), 'PlasticWhite', 0, 0, 0.005); put(dr, BX(0.08, 0.012, 0.012), 'Slot', 0, -0.035, 0.012); put(dr, BX(0.2, 0.08, 0.3), 'PlasticWhite', 0, 0, -0.15);
  const dn = node(g, 'Door', -0.21, 0.45, D / 2 + 0.005);
  put(dn, TO(0.195, 0.028, PI * 2, 48, 12), 'Chrome', 0.21, 0, 0.02, 0, 0, 0); put(dn, LA([[0, 0.06], [0.1, 0.05], [0.17, 0.02], [0.18, 0]], 36), 'Glass', 0.21, 0, 0.02, -PI / 2, 0, 0);
  put(dn, RB(0.04, 0.09, 0.025, 0.01), 'PlasticWhite', 0.4, 0, 0.03);
  return g;
}
export function BathStool() {   // small oak slatted stool
  const g = root('BathStool'), b = node(g, 'Body'); setSeed(117); const H = 0.45;
  for (let i = 0; i < 4; i++) put(b, RB(0.4, 0.022, 0.06, 0.006), 'Oak', 0, H - 0.011, -0.105 + i * 0.07, 0, 0, 0, { grain: 'x' });
  for (const sx of [-1, 1]) { for (const sz of [-1, 1]) put(b, RB(0.035, H - 0.022, 0.035, 0.006), 'Oak', sx * 0.16, (H - 0.022) / 2, sz * 0.11); put(b, RB(0.02, 0.03, 0.22, 0.005), 'Oak', sx * 0.16, 0.15, 0); put(b, RB(0.02, 0.04, 0.24, 0.005), 'Oak', sx * 0.16, H - 0.042, 0); }
  put(b, RB(0.3, 0.03, 0.02, 0.005), 'Oak', 0, 0.15, 0, 0, 0, 0, { grain: 'x' });
  return g;
}
export function LaundryBasket() {   // 0.5 m slatted plastic basket with a lid
  const g = root('LaundryBasket'), b = node(g, 'Body'); setSeed(118); const R = 0.2, H = 0.55, n = 28;
  put(b, LA([[0, 0], [R - 0.03, 0], [R - 0.02, 0.04], [R - 0.03, 0.04], [0, 0.035]], 32), 'PlasticWhite');
  put(b, LA([[R - 0.008, H - 0.05], [R + 0.004, H - 0.05], [R + 0.004, H], [R - 0.008, H]], 40), 'PlasticWhite');
  for (let i = 0; i < n; i++) { const a = i / n * PI * 2, r0 = R - 0.02, r1 = R - 0.002; put(b, BX(0.022, H - 0.09, 0.008), 'PlasticWhite', Math.sin(a) * (r0 + r1) / 2, 0.04 + (H - 0.09) / 2, Math.cos(a) * (r0 + r1) / 2, 0.035, a, 0); }
  put(b, LA([[R - 0.01, 0], [R - 0.01, 0.4], [0, 0.4]].reverse().map(([r, y]) => [r, y + 0.045]), 32), 'Fabric');
  const l = node(g, 'Lid', 0, H, -R); put(l, LA([[0, 0.03], [R * 0.6, 0.025], [R + 0.01, 0.006], [R + 0.01, -0.012]].reverse(), 40), 'PlasticWhite', 0, 0, R); put(l, RB(0.08, 0.015, 0.025, 0.006), 'PlasticWhite', 0, 0.035, R);
  return g;
}
export function BathroomBin() {   // small 5 l bin with a swing lid
  const g = root('BathroomBin'), b = node(g, 'Body'); setSeed(119); const R = 0.1, H = 0.27;
  put(b, CY(R, R - 0.006, H - 0.03, 32, true), 'BrushedSteel', 0, (H - 0.03) / 2 + 0.008, 0, 0, 0, 0, { uv: 'keep', uu: 0.6, vv: 0.3 });
  put(b, LA([[R - 0.003, H - 0.02], [R - 0.008, 0.02], [0, 0.02]], 32), 'BlackPlastic', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.3, vv: 0.2 });
  put(b, CY(R + 0.002, R + 0.002, 0.012, 32), 'BlackPlastic', 0, 0.006, 0, 0, 0, 0, { uv: 'keep', uu: 0.3, vv: 0.02 });
  put(b, LA([[R + 0.003, H - 0.03], [R + 0.003, H - 0.005], [R - 0.02, H + 0.02], [0, H + 0.025]], 32), 'Chrome');
  return g;
}
export function BathMat({ col = 'TowelSage' } = {}) { const g = root('BathMat'), b = node(g, 'Body'); setSeed(120); put(b, RB(0.8, 0.014, 0.5, 0.0068, 3), col, 0, 0.007, 0); return g; }
export function FoldedTowels() {   // a stack of three folded towels
  const g = root('FoldedTowels'), b = node(g, 'Body'); setSeed(121);
  towelFold(b, 0.34, 0.06, 0.26, 'TowelWhite', 0, 0.03, 0); towelFold(b, 0.33, 0.055, 0.25, 'TowelSage', 0.005, 0.0875, 0.004, 0.03); towelFold(b, 0.3, 0.045, 0.2, 'TowelGrey', -0.01, 0.1375, -0.01, -0.05);
  return g;
}
export function BathroomScale() { const g = root('BathroomScale'), b = node(g, 'Body'); setSeed(122);
  put(b, RB(0.3, 0.02, 0.3, 0.008), 'BlackPlastic', 0, 0.012, 0); put(b, RB(0.3, 0.006, 0.3, 0.003), 'DarkGlass', 0, 0.025, 0);
  put(b, BX(0.07, 0.002, 0.03), 'Display', 0, 0.0285, -0.1); for (const x of [-1, 1]) for (const z of [-1, 1]) put(b, CY(0.015, 0.015, 0.004, 12), 'Rubber', x * 0.12, 0.002, z * 0.12);
  return g; }
export function ToiletBrush() { const g = root('ToiletBrush'), b = node(g, 'Body'), br = node(g, 'Brush', 0, 0.02, 0); setSeed(123);
  put(b, LA([[0, 0], [0.05, 0], [0.052, 0.01], [0.052, 0.13], [0.046, 0.13], [0.046, 0.012], [0, 0.012]], 28), 'BrushedSteel', 0, 0, 0, 0, 0, 0, { uv: 'keep', uu: 0.3, vv: 0.15 });
  put(br, CY(0.006, 0.006, 0.34, 10), 'Chrome', 0, 0.2, 0); put(br, LA([[0, 0], [0.03, 0.005], [0.035, 0.04], [0.02, 0.07], [0, 0.08]], 16), 'Bristles', 0, 0.0, 0);
  put(br, CY(0.05, 0.05, 0.012, 28), 'BrushedSteel', 0, 0.12, 0, 0, 0, 0, { uv: 'keep', uu: 0.3, vv: 0.02 }); put(br, SP(0.01, 10, 8), 'Chrome', 0, 0.375, 0);
  return g; }

// ---- small things ------------------------------------------------------------------------------------------------------
export function SoapDispenser() { const g = root('SoapDispenser'), b = node(g, 'Body'); setSeed(124);
  put(b, LA([[0, 0], [0.035, 0], [0.038, 0.01], [0.038, 0.13], [0.03, 0.15], [0.014, 0.155], [0.014, 0.16], [0, 0.16]], 28), 'FrostedGlass');
  put(b, LA([[0, 0], [0.034, 0], [0.034, 0.11], [0, 0.11]], 24), 'SoapGreen', 0, 0.006, 0);
  put(b, CY(0.016, 0.016, 0.02, 16), 'Chrome', 0, 0.17, 0); put(b, CY(0.008, 0.008, 0.03, 12), 'Chrome', 0, 0.195, 0); put(b, RB(0.018, 0.012, 0.055, 0.004), 'Chrome', 0, 0.212, 0.018);
  return g; }
export function ToothbrushCup() { const g = root('ToothbrushCup'), b = node(g, 'Body'); setSeed(125);
  put(b, LA([[0, 0], [0.036, 0], [0.038, 0.004], [0.04, 0.1], [0.036, 0.1], [0.034, 0.008], [0, 0.008]], 28), 'Ceramic');
  [['BottleTeal', 0.012, 0.25], ['SoapGreen', -0.012, -0.2]].forEach(([m, x, a], i) => { const t = node(b, 'Toothbrush_' + (i + 1), x, 0.01, i ? -0.006 : 0.006); t.rotation.z = a;
    put(t, RB(0.012, 0.18, 0.006, 0.003), m, 0, 0.09, 0); put(t, RB(0.011, 0.024, 0.012, 0.003), 'Bristles', 0, 0.165, 0.008); });
  return g; }
export function ShampooBottles() { const g = root('ShampooBottles'), b = node(g, 'Body'); setSeed(126);
  [[-0.07, 'BottleTeal', 0.21], [0.0, 'PlasticWhite', 0.18], [0.07, 'BottleAmber', 0.15]].forEach(([x, m, h]) => {
    put(b, RB(0.06, h, 0.04, 0.018, 3), m, x, h / 2, 0); put(b, RB(0.04, 0.03, 0.03, 0.008), 'BlackPlastic', x, h + 0.013, 0); });
  return g; }
export function SoapDish() { const g = root('SoapDish'), b = node(g, 'Body'); setSeed(127);
  put(b, LA([[0, 0], [0.04, 0], [0.05, 0.008], [0.065, 0.022], [0.062, 0.024], [0.046, 0.013], [0, 0.011]], 32), 'Ceramic', 0, 0, 0, 0, 0, 0, { sx: 1.35 });
  put(b, RB(0.08, 0.024, 0.05, 0.011, 3), 'SoapPink', 0, 0.023, 0, 0, 0.1, 0); return g; }

export const CATALOGUE = [
  ['Toilet', Toilet], ['PedestalBasin', PedestalBasin],
  ...['Oak', 'White'].flatMap((f) => [[`Vanity_60_${f}`, () => Vanity({ w: 0.6, finish: f })], [`Vanity_80_${f}`, () => Vanity({ w: 0.8, finish: f })]]),
  ['Bathtub', Bathtub], ['FreestandingBath', FreestandingBath], ['ShowerEnclosure', ShowerEnclosure], ['BathScreen', BathScreen],
  ['MirrorCabinet', MirrorCabinet], ['RoundMirror', RoundMirror], ['TowelRadiator', TowelRadiator], ['TowelRail', TowelRail], ['HangingTowel', HangingTowel],
  ['ToiletRollHolder', ToiletRollHolder], ['GlassShelf', GlassShelf], ['ExtractorFan', ExtractorFan],
  ['WashingMachine', WashingMachine], ['BathStool', BathStool], ['LaundryBasket', LaundryBasket], ['BathroomBin', BathroomBin], ['BathMat', BathMat], ['FoldedTowels', FoldedTowels],
  ['BathroomScale', BathroomScale], ['ToiletBrush', ToiletBrush], ['SoapDispenser', SoapDispenser], ['ToothbrushCup', ToothbrushCup], ['ShampooBottles', ShampooBottles], ['SoapDish', SoapDish],
];
