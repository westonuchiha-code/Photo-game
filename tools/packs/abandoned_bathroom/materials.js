// Abandoned Bathroom: the bathroom pack's materials, made filthy with the abandoned kitchen's swaps, plus bathroom grime:
// stained porcelain, cracked mirrors, murky water, mouldy towels and curtain.
import * as THREE from 'three';
import { makeMaterials as bathroom } from '../bathroom/materials.js';
import { dirty } from '../abandoned_kitchen/materials.js';
export function makeMaterials(base) {
  const M = dirty(bathroom(base), base), L = new THREE.TextureLoader();
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.mimeType = 'image/jpeg'; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  const O = (key, name, map, nrm, o = {}) => { const m = new THREE.MeshStandardMaterial({ map: map ? tex(`${map}_BaseColor`, true) : null, normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o }); m.name = name; M[key] = m; return m; };
  O('Ceramic', 'CeramicStained', 'CeramicStained', null, { roughness: 0.4 });
  O('Mirror', 'MirrorCracked', 'MirrorCracked', null, { roughness: 0.12, metalness: 0.9 });
  O('Water', 'WaterMurky', null, null, { color: '#5a5232', roughness: 0.05, transparent: true, opacity: 0.85, depthWrite: false });
  for (const n of ['TowelWhite', 'TowelSage', 'TowelGrey', 'Fabric']) O(n, `${n}Dirty`, `${n}Dirty`, `${n}Dirty`, { roughness: 1 });
  O('PlasticWhite', 'PlasticDirty', 'LinerDirty', null, { roughness: 0.55 }); O('FrostedGlass', 'FrostedDirty', 'GlassDirty', null, { roughness: 0.6, transparent: true, opacity: 0.6, depthWrite: false });
  O('SoapGreen', 'SoapGreenDirty', 'LinerDirty', null, { roughness: 0.6, color: '#8f9a70' }); O('SoapPink', 'SoapDried', null, null, { color: '#b8a08a', roughness: 0.9 });
  O('BottleTeal', 'BottleTealFaded', 'LinerDirty', null, { roughness: 0.5, color: '#5f8a86' }); O('BottleAmber', 'BottleAmberFaded', 'LinerDirty', null, { roughness: 0.5, color: '#a07848' });
  O('Bristles', 'BristlesDirty', null, null, { color: '#8a8270', roughness: 0.9 });
  O('TileDirty', 'TileDirty', 'TileDirty', 'TileDirty', { roughness: 0.4 }); O('CurtainMouldy', 'CurtainMouldy', 'CurtainMouldy', null, { roughness: 0.6 });
  return M;
}
