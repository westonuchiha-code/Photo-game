// Abandoned Bedroom: the bedroom pack's materials made filthy (the abandoned kitchen's swaps plus every bedroom wood and
// fabric), cracked mirrors, faded books.
import * as THREE from 'three';
import { makeMaterials as bedroom } from '../bedroom/materials.js';
import { dirty } from '../abandoned_kitchen/materials.js';
export function makeMaterials(base) { return dirtyBedroom(dirty(bedroom(base), base), base); }
// dirtyBedroom(M, base): the bedroom pack's woods, fabrics, mirror and books swapped for filthy ones; also used by the abandoned living room
export function dirtyBedroom(M, base) {
  const L = new THREE.TextureLoader();
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.mimeType = 'image/jpeg'; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const O = (key, name, map, nrm, o = {}) => { const m = new THREE.MeshStandardMaterial({ map: map ? tex(`${map}_BaseColor`, true) : null, normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o }); m.name = name; M[key] = m; return m; };
  const NRM = { Ash: 'Ash', DarkWood: 'DarkWood', Cotton: 'Cotton', LinenWhite: 'Linen', LinenSage: 'Linen', LinenGrey: 'Linen', LinenRust: 'Linen', Knit: 'Knit', Chenille: 'Chenille',
    VelourGreen: 'Velour', VelourPink: 'Velour', Denim: 'Denim', Leather: 'Leather', RugChevron: 'RugChevron', RugWeave: 'RugWeave', Brass: 'BrushedSteel' };
  for (const n of ['Ash', 'DarkWood', 'Burl', 'Cotton', 'LinenWhite', 'LinenSage', 'LinenGrey', 'LinenRust', 'Knit', 'Chenille', 'VelourGreen', 'VelourPink', 'PlaidRed', 'PlaidNavy', 'Denim', 'Leather', 'RugChevron', 'RugWeave', 'Shade', 'Brass'])
    O(n, `${n}Dirty`, `${n}Dirty`, NRM[n] || null, { roughness: n === 'Brass' ? 0.5 : n === 'Leather' ? 0.7 : 0.95, metalness: n === 'Brass' ? 0.7 : 0 });
  O('Mirror', 'MirrorCracked', 'MirrorCracked', null, { roughness: 0.12, metalness: 0.9 }); O('PlasticWhite', 'PlasticDirty', 'LinerDirty', null, { roughness: 0.55 });
  O('Pages', 'PagesYellowed', 'LinerDirty', null, { roughness: 0.95, color: '#d8c89a' }); O('Gold', 'GoldTarnished', 'ChromeRusty', null, { roughness: 0.5, metalness: 0.7, color: '#b89a5a' });
  for (const [n, c] of [['BookRed', '#7a4a40'], ['BookBlue', '#4a5a6e'], ['BookGreen', '#56664e'], ['BookOchre', '#9a845a'], ['BookCream', '#c4b898'], ['BookBlack', '#3a3836']]) O(n, `${n}Faded`, 'LinerDirty', null, { roughness: 0.85, color: c });
  return M;
}
