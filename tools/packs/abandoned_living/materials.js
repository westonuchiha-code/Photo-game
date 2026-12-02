// Abandoned Living Room: the living room pack's materials made filthy (the kitchen's and bedroom's swaps, plus the living
// room's upholstery, woods, rugs, sooty brick, charred logs, a cracked TV, a cold fire).
import * as THREE from 'three';
import { makeMaterials as living } from '../living/materials.js';
import { dirty } from '../abandoned_kitchen/materials.js';
import { dirtyBedroom } from '../abandoned_bedroom/materials.js';
export function makeMaterials(base) {
  const M = dirtyBedroom(dirty(living(base), base), base), L = new THREE.TextureLoader();
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.mimeType = 'image/jpeg'; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const O = (key, name, map, nrm, o = {}) => { const m = new THREE.MeshStandardMaterial({ map: map ? tex(`${map}_BaseColor`, true) : null, normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o }); m.name = name; M[key] = m; return m; };
  const NRM = { Rosewood: 'Rosewood', Pine: 'Pine', QuiltedLeather: 'QuiltedLeather', ChenilleGrey: 'Chenille', VelourMustard: 'Velour', LinenBlue: 'LinenBlue', KnitCharcoal: 'Knit', Coir: 'Coir', RugPattern: 'RugPattern', Bark: 'Bark' };
  for (const n of ['Rosewood', 'Pine', 'QuiltedLeather', 'ChenilleGrey', 'VelourMustard', 'LinenBlue', 'KnitCharcoal', 'Coir', 'RugPattern', 'Bark', 'EndGrain'])
    O(n, `${n}Dirty`, `${n}Dirty`, NRM[n] || null, { roughness: n === 'QuiltedLeather' ? 0.75 : n === 'Rosewood' ? 0.6 : 0.95, color: n === 'Bark' || n === 'EndGrain' ? '#3a332c' : '#ffffff' });   // logs charred
  O('Brick', 'BrickSooty', 'BrickSooty', 'Brick', { roughness: 0.95 }); O('Screen', 'ScreenCracked', 'ScreenCracked', null, { roughness: 0.1 });
  for (const n of ['GlazeTeal', 'GlazeOchre', 'GlazeWhite']) O(n, `${n}Dirty`, `${n}Dirty`, null, { roughness: 0.4 });
  O('Embers', 'FireAsh', 'FireAsh', null, { roughness: 1 }); O('Flame', 'FlameOut', null, null, { color: '#2a2622', roughness: 1 });   // the fire long out
  O('Wax', 'WaxDirty', 'LinerDirty', null, { roughness: 0.7 }); O('RadiatorWhite', 'RadiatorRusty', 'EnamelDirty', null, { roughness: 0.6, metalness: 0.2 });
  O('Vinyl', 'VinylDusty', 'BlackPlasticDirty', null, { roughness: 0.5 }); O('CastIron', 'CastIronRusty', 'ChromeRusty', null, { roughness: 0.7, metalness: 0.4, color: '#6a5a50' });
  O('Soot', 'SootHeavy', 'FireAsh', null, { roughness: 1, color: '#3a3836' });
  return M;
}
