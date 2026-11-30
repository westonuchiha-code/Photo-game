// Shop stock from the owner's PSX packs (POLISH_NOTES 160). The generated shop interior fills its shelves with plain
// coloured blocks; here every block is swapped for a real item that suits the shop (cans and packets in the mart,
// games and controllers in the games shop, tapes in the video shop, books in the book shop...), drawn as instances, and
// a shop can get one or two floor pieces by its front window (arcade cabinets, a crane game, a liquor shelf).
//   preloadStock()               starts loading every model the stock lists use (call once when an area is built)
//   restock(e, g, shop, cols)    swaps the blocks in a just-built shop interior; e = the interiors entry
import * as THREE from 'three';
import * as FOOD from './models/psx_food.js';
import * as ELEC from './models/psx_electronics.js';
import * as MISC from './models/psx_misc.js';
import * as RES from './models/psx_residential.js';
import * as FURN from './models/psx_furniture.js';
import * as UTIL from './models/psx_utilities.js';
import * as CONS from './models/psx_construction.js';
import { makeDrinkFridge, makeBeanBun } from './models/props147.js';

const ALL = { ...FOOD, ...ELEC, ...MISC, ...RES, ...FURN, ...UTIL, ...CONS };
// shelf stock for each of district.js SHOPS (same order)
const SHELF = [
  ['Can01', 'FoodPackage01', 'CoffeePack01', 'CandyBag01', 'Bottle01'],                       // HANA NOODLE
  ['CoffeePack01', 'Pastry01', 'Pastry02', 'Cookie01', 'Cup01', 'Cup02'],                       // BLUE DOOR CAFE
  ['Shampoo01', 'Soap01a', 'Deodorant01', 'TissuePack01', 'ToiletPaperPack01'],                // QUICK WASH LAUNDRY
  ['Toolbox01', 'Bolt01', 'LightBulb01', 'OldFlashlight01', 'Candle01', 'Bucket01'],            // MAPLE HARDWARE
  ['Can01', 'Bottle01', 'Bottle02', 'CandyBag01', 'FoodPackage01', 'WalnutBag01', 'SausagePack01A', 'Bread01a'],   // LUCKY 8 MART
  ['PSXGame01a', 'PSXGame01b', 'PSXGame01c', 'DVD01a', 'NESController01', 'PSXController01', 'Gameboy01'],          // PIXEL GAMES
  ['BasketWicker01', 'BasketWicker02', 'Candle02', 'Cup02', 'Glas01'],                          // SUNNY FLOWERS
  ['Shampoo01', 'Deodorant01', 'Soap01a', 'BottleCleaner01', 'Glas01'],                         // IRON & OAK BARBER
  ['HealthPack01', 'Bandage01', 'Shampoo01', 'Soap01a', 'TissuePack01', 'Deodorant01'],         // GOOD DAY PHARMACY
  ['Book01', 'BookStack01a', 'Book01'],                                                        // TOWN BOOKS
  ['BottleLiqour01', 'BottleLiqour02', 'Bottle03', 'Bottle04', 'TinBox01a'],                    // RED LANTERN
  ['TinBox01b', 'Package01', 'Briefcase01a', 'TinBox01a'],                                      // ELM ST. TAILOR
  ['Can01', 'Bottle01', 'Pastry01', 'Cookie01', 'Cup01', 'Plate01'],                             // MOONLIGHT DINER
  ['SausagePack01A', 'Bread01e', 'FoodPackage01', 'WalnutBag01', 'Watermelon01a'],              // FRESH CUTS
  ['VHSCassette01', 'DVD01a', 'DVD01b', 'DVD01c', 'DVD01d'],                                    // VIDEO RENT 24
  [],                                                                                          // FOR LEASE: bare shelves
];
// floor pieces by the front window
const FLOOR = { 5: ['Arcade01', 'CraneGame01', 'Arcade02'], 9: ['Bookshelf01'], 10: ['BarLiquorshelf01'], 14: ['Television01a'], 3: ['JerryCan01', 'Bucket01'], 4: ['VendingMachineCigarettes01'], 12: ['BarStool01', 'BarStool01'] };

const cache = new Map(), pending = new Map();
function load(name) { if (cache.has(name) || pending.has(name)) return pending.get(name); const fn = ALL['makePx' + name]; if (!fn) return null;
  const p = Promise.resolve(fn()).then((o) => { o.updateMatrixWorld(true); const parts = []; o.traverse((m) => { if (m.isMesh && m.geometry && !Array.isArray(m.material)) { m.material.userData.flat = true; } if (m.isMesh && m.geometry && !Array.isArray(m.material)) parts.push({ geo: m.geometry, mat: m.material, m: m.matrixWorld.clone() }); }); const b = new THREE.Box3().setFromObject(o); cache.set(name, { parts, box: b }); pending.delete(name); }).catch((err) => { console.warn('stock', name, err && err.message); pending.delete(name); cache.set(name, null); });
  pending.set(name, p); return p; }
export function preloadStock() { const names = new Set([...SHELF.flat(), ...Object.values(FLOOR).flat()]); return Promise.all([...names].map(load)); }

const hash = (i, s) => { let h = (i * 374761393 + s * 668265263) >>> 0; h = ((h ^ (h >>> 13)) * 1274126177) >>> 0; return h / 4294967296; };
// what the floor pieces sound like (mood/elec.js plays e.hums while the shop is built)
const HUM = { Arcade01: ['arcade_attract_loop', 0.22], Arcade02: ['arcade_attract_loop', 0.22], CraneGame01: ['arcade_attract_loop', 0.16], Television01a: ['tv_static', 0.08], VendingMachineCigarettes01: ['appliance_vending_machine', 0.12], DrinkFridge: ['fridge_hum', 0.14] };
function hum(e, nm, lx, lz) { const h = HUM[nm]; if (!h) return; const [x, z] = e.W(lx, lz); (e.hums || (e.hums = [])).push({ s: h[0], x, y: 1.2, z, vol: h[1], range: 14, room: e }); }
export function restock(e, g, shop, colliders) { e.hums = []; const list = SHELF[shop]; if (!list) return 0;
  let im = null; g.traverse((o) => { if (o.isInstancedMesh && o.geometry.type === 'BoxGeometry' && !im) im = o; }); if (!im) return 0;
  const ready = list.filter((n) => cache.get(n)); if (list.length && !ready.length) return 0;   // (still loading: the blocks stay this time)
  const m4 = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), byModel = new Map();
  for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, m4); m4.decompose(p, q, s); if (s.y < 1e-4) continue; if (!ready.length) continue;
    const name = ready[Math.floor(hash(i, e.b.index) * ready.length)], c = cache.get(name), bs = c.box.getSize(new THREE.Vector3()), foot = Math.max(bs.x, bs.z);
    const k = Math.min(1, (s.z + 0.04) * 1.25 / foot, 0.32 / bs.y), base = p.y - s.y / 2, rot = (hash(i, 7) - 0.5) * 0.5 + (p.x > 0.5 && hash(i, 3) < 0.5 ? Math.PI : 0);
    const M = new THREE.Matrix4().compose(new THREE.Vector3(p.x, base - c.box.min.y * k, p.z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot), new THREE.Vector3(k, k, k)); (byModel.get(name) || byModel.set(name, []).get(name)).push(M); }
  g.remove(im); im.dispose();
  let n = 0; for (const [name, Ms] of byModel) { const c = cache.get(name); for (const part of c.parts) { const ii = new THREE.InstancedMesh(part.geo, part.mat, Ms.length); Ms.forEach((M, j) => ii.setMatrixAt(j, m4.multiplyMatrices(M, part.m))); ii.castShadow = false; ii.receiveShadow = true; g.add(ii); } n += Ms.length; }
  // floor pieces along the front wall, on the side away from the door
  const fl = (FLOOR[shop] || []).filter((nm) => cache.get(nm)); let x = e.doorX < e.U / 2 ? e.U - 0.3 : 0.3; const dir = e.doorX < e.U / 2 ? -1 : 1;
  for (const nm of fl) { const c = cache.get(nm), bs = c.box.getSize(new THREE.Vector3()), w = bs.x; if (bs.z > 1.25) continue; const cx = x + dir * w / 2; if (Math.abs(cx - e.doorX) < w / 2 + 0.9) break; const cz = 0.16 + bs.z / 2 + 0.02;
    const o = new THREE.Group(); for (const part of c.parts) { const mm = new THREE.Mesh(part.geo, part.mat); mm.matrixAutoUpdate = false; mm.matrix.copy(part.m); mm.castShadow = true; o.add(mm); } o.position.set(cx - (c.box.min.x + c.box.max.x) / 2, -c.box.min.y, cz - (c.box.min.z + c.box.max.z) / 2); g.add(o);
    const [p0x, p0z] = e.W(cx - w / 2, cz - bs.z / 2), [p1x, p1z] = e.W(cx + w / 2, cz + bs.z / 2), col = { type: 'box', minX: Math.min(p0x, p1x), maxX: Math.max(p0x, p1x), minZ: Math.min(p0z, p1z), maxZ: Math.max(p0z, p1z) }; colliders.push(col); e.cols.push(col); hum(e, nm, cx, cz); x += dir * (w + 0.15); }
  // the mart (from the owner's photos): an open drinks fridge by the window, and a little pile of bean buns on the counter
  if (shop === 4) { const fw = 0.8, cx = x + dir * fw / 2; if (Math.abs(cx - e.doorX) > fw / 2 + 0.9 && cx > 0.4 && cx < e.U - 0.4) { const f = makeDrinkFridge(); f.position.set(cx, 0, 0.5); g.add(f); hum(e, 'DrinkFridge', cx, 0.5); const [p0x, p0z] = e.W(cx - 0.4, 0.18), [p1x, p1z] = e.W(cx + 0.4, 0.82), col = { type: 'box', minX: Math.min(p0x, p1x), maxX: Math.max(p0x, p1x), minZ: Math.min(p0z, p1z), maxZ: Math.max(p0z, p1z) }; colliders.push(col); e.cols.push(col); }
    const cw = Math.min(3.2, e.U - 2.4), ccx = e.U - 0.1 - 0.6 - cw / 2, ccz = e.V - 0.1 - 1.5; for (let i = 0; i < 4; i++) { const b = makeBeanBun(); b.position.set(ccx - cw / 2 + 0.3 + (i % 2) * 0.22, 0.96 + Math.floor(i / 2) * 0.07, ccz + 0.05 + (i % 2) * 0.03); b.rotation.y = 0.3 + i * 0.4; g.add(b); } }
  return n; }
