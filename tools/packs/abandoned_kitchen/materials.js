// Abandoned Kitchen: the kitchen pack's materials swapped for filthy ones (same names in the models, new names in the files),
// dead lights and displays, rotten fruit, and the debris materials.
import * as THREE from 'three';
import { makeMaterials as kitchen } from '../kitchen/materials.js';
export function makeMaterials(base) { return dirty(kitchen(base), base); }
// dirty(M, base): swap a set of the house packs' materials for filthy ones; also used by the other abandoned packs
export function dirty(M, base) {
  const L = new THREE.TextureLoader();
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData.mimeType = 'image/jpeg'; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };
  // O(key, file name, texture, normal, options): the model's material `key` becomes this
  const O = (key, name, map, nrm, o = {}) => { const m = new THREE.MeshStandardMaterial({ map: map ? tex(`${map}_BaseColor`, true) : null, normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o }); m.name = name; M[key] = m; return m; };
  O('Oak', 'OakDirty', 'OakDirty', 'OakDirty', { roughness: 0.75 }); O('WhitePaint', 'PaintPeeling', 'PaintPeeling', 'PaintPeeling', { roughness: 0.7 });
  O('Marble', 'MarbleDirty', 'MarbleDirty', null, { roughness: 0.45 }); O('BrushedSteel', 'SteelRusty', 'SteelRusty', 'SteelRusty', { roughness: 0.55, metalness: 0.6 });
  O('BlackPlastic', 'BlackPlasticDirty', 'BlackPlasticDirty', 'BlackPlasticDirty', { roughness: 0.6 }); O('Walnut', 'WalnutDirty', 'WalnutDirty', 'WalnutDirty', { roughness: 0.7 });
  O('Enamel', 'EnamelDirty', 'EnamelDirty', null, { roughness: 0.5 }); O('Chrome', 'ChromeRusty', 'ChromeRusty', null, { roughness: 0.4, metalness: 0.7 });
  O('Ceramic', 'CeramicDirty', 'CeramicDirty', null, { roughness: 0.35 }); O('GlazeBlue', 'GlazeBlueDirty', 'CeramicDirty', null, { roughness: 0.35, color: '#7fa6c4' });
  O('NonStick', 'NonStickBurnt', 'OvenDirty', null, { roughness: 0.8, metalness: 0.2 }); O('Liner', 'LinerDirty', 'LinerDirty', null, { roughness: 0.6 }); O('Cavity', 'CavityDirty', 'LinerDirty', null, { roughness: 0.6 }); O('TrayPlastic', 'TrayDirty', 'LinerDirty', null, { roughness: 0.6 });
  O('OvenEnamel', 'OvenDirty', 'OvenDirty', null, { roughness: 0.7 }); O('Tub', 'TubRusty', 'SteelRusty', null, { roughness: 0.55, metalness: 0.5 });
  O('RackCoat', 'RackRusty', 'ChromeRusty', null, { roughness: 0.6, metalness: 0.4 }); O('Filter', 'FilterRusty', 'GalvRusty', 'GalvRusty', { roughness: 0.7, metalness: 0.4 });
  O('Glass', 'GlassDirty', 'GlassDirty', null, { roughness: 0.4, transparent: true, opacity: 0.5, depthWrite: false });
  O('ClearPlastic', 'ClearPlasticDirty', 'GlassDirty', null, { roughness: 0.5, transparent: true, opacity: 0.55, depthWrite: false });
  O('Bulb', 'BulbDead', null, null, { color: '#b9b4a6', roughness: 0.3 }); O('Display', 'DisplayDead', null, null, { color: '#0b0c0b', roughness: 0.2 }); O('Indicator', 'IndicatorDead', null, null, { color: '#1e2630', roughness: 0.3 });
  O('Apple', 'AppleRotten', null, null, { color: '#4a3020', roughness: 0.9 }); O('Orange', 'OrangeRotten', null, null, { color: '#6a5a2c', roughness: 0.95 }); O('Coffee', 'CoffeeDried', null, null, { color: '#1a0f08', roughness: 0.9 });
  O('Paper', 'PaperYellowed', null, null, { color: '#d9cfa8', roughness: 0.95 }); O('ShadeInside', 'ShadeInsideDirty', 'CeramicDirty', null, { roughness: 0.8 });
  O('Gasket', 'GasketMould', 'LinerDirty', null, { roughness: 0.9, color: '#7d7f72' });
  // debris
  O('Plaster', 'Plaster', 'Plaster', 'Plaster', { roughness: 1 }); O('CeilingTile', 'CeilingTile', 'CeilingTile', 'CeilingTile', { roughness: 1 });
  O('OSB', 'OSB', 'OSB', 'OSB', { roughness: 0.9 }); O('OldPlank', 'OldPlank', 'OldPlank', 'OldPlank', { roughness: 0.9 }); O('GalvRusty', 'GalvRusty', 'GalvRusty', 'GalvRusty', { roughness: 0.6, metalness: 0.5 });
  O('Cardboard', 'Cardboard', 'Cardboard', 'Cardboard', { roughness: 0.95 });
  O('BottleGreen', 'BottleGreen', null, null, { color: '#2f5a32', roughness: 0.15, transparent: true, opacity: 0.75, depthWrite: false });
  O('BottleBrown', 'BottleBrown', null, null, { color: '#5a3416', roughness: 0.15, transparent: true, opacity: 0.8, depthWrite: false });
  O('Nail', 'Nail', null, null, { color: '#5b4a3c', roughness: 0.6, metalness: 0.5 });
  // newsprint: columns of grey "text" lines and headline bars, no real words
  const c = document.createElement('canvas'); c.width = 512; c.height = 704; const x = c.getContext('2d'); x.fillStyle = '#d8d0b4'; x.fillRect(0, 0, 512, 704);
  x.fillStyle = '#3a3630'; x.fillRect(30, 30, 452, 46); x.fillRect(30, 90, 300, 18);
  for (let col = 0; col < 3; col++) for (let y = 130; y < 670; y += 11) { if ((y + col * 37) % 190 < 22) { x.fillStyle = '#5a554c'; x.fillRect(30 + col * 154, y, 140, 9); continue; } x.fillStyle = '#7b756a'; x.fillRect(30 + col * 154, y, 140 - ((y * 7 + col * 13) % 40), 4); }
  x.fillStyle = '#8f8878'; x.fillRect(184, 300, 140, 110); x.fillStyle = 'rgba(120,90,40,0.25)'; x.beginPath(); x.arc(380, 520, 120, 0, Math.PI * 2); x.fill();
  const t = new THREE.CanvasTexture(c); t.name = 'Newsprint_BaseColor'; t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg';
  const n = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95 }); n.name = 'Newsprint'; M.Newsprint = n;
  return M;
}
