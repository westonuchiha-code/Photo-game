// Bathroom pack: the kitchen pack's materials plus mirror, water, towels and toiletries.
import * as THREE from 'three';
import { makeMaterials as kitchen } from '../kitchen/materials.js';
export function makeMaterials(base) {
  const M = kitchen(base), L = new THREE.TextureLoader(), S = (name, o) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; M[name] = m; return m; };
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) { t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg'; } return t; };
  for (const n of ['TowelWhite', 'TowelSage', 'TowelGrey', 'Fabric']) S(n, { map: tex(`${n}_BaseColor`, true), normalMap: tex(`${n}_Normal`, false), roughness: 0.95 });
  const P = (name, color, rough, metal = 0, extra = {}) => S(name, { color, roughness: rough, metalness: metal, ...extra });
  P('Mirror', '#f4f6f8', 0.02, 1); P('Water', '#9fc4d0', 0.02, 0, { transparent: true, opacity: 0.55, depthWrite: false }); P('PlasticWhite', '#f3f3f0', 0.3);
  P('FrostedGlass', '#e8eef0', 0.35, 0, { transparent: true, opacity: 0.5, depthWrite: false }); P('SoapGreen', '#8fb48a', 0.3); P('SoapPink', '#e7b9b4', 0.45);
  P('BottleTeal', '#2f8f8a', 0.3); P('BottleAmber', '#b0702a', 0.25); P('Bristles', '#f2f2f2', 0.8);
  return M;
}
