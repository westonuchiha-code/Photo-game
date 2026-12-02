// Living room pack: the bedroom pack's materials (which include the kitchen's) plus upholstery, leather, coir, brick, logs and glazes.
import * as THREE from 'three';
import { makeMaterials as bedroom } from '../bedroom/materials.js';
export function makeMaterials(base) {
  const M = bedroom(base), L = new THREE.TextureLoader(), S = (name, o) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; M[name] = m; return m; };
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) { t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg'; } return t; };
  const T = (name, color, nrm, o = {}) => S(name, { map: tex(`${color}_BaseColor`, true), normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o });
  T('Rosewood', 'Rosewood', 'Rosewood', { roughness: 0.35 }); T('Pine', 'Pine', 'Pine', { roughness: 0.5 }); T('QuiltedLeather', 'QuiltedLeather', 'QuiltedLeather', { roughness: 0.5 });
  T('ChenilleGrey', 'ChenilleGrey', 'Chenille', { roughness: 1 }); T('VelourMustard', 'VelourMustard', 'Velour', { roughness: 0.75 }); T('LinenBlue', 'LinenBlue', 'LinenBlue', { roughness: 0.95 });
  T('KnitCharcoal', 'KnitCharcoal', 'Knit', { roughness: 1 }); T('Coir', 'Coir', 'Coir', { roughness: 1 }); T('RugPattern', 'RugPattern', 'RugPattern', { roughness: 1 });
  T('Brick', 'Brick', 'Brick', { roughness: 0.9 }); T('Bark', 'Bark', 'Bark', { roughness: 1 }); T('EndGrain', 'EndGrain', null, { roughness: 0.9 });
  const P = (name, color, rough, metal = 0, extra = {}) => S(name, { color, roughness: rough, metalness: metal, ...extra });
  P('Screen', '#0b0d10', 0.08); P('GlazeTeal', '#2f6f6c', 0.12); P('GlazeOchre', '#c28b3a', 0.15); P('GlazeWhite', '#efece4', 0.15); P('Wax', '#f2ead8', 0.6, 0, { emissive: '#000000' });
  P('Flame', '#ffcf7a', 0.5, 0, { emissive: '#ffb347', emissiveIntensity: 2.5 }); P('Embers', '#3a1408', 0.9, 0, { emissive: '#ff5a1a', emissiveIntensity: 1.6 }); P('Soot', '#141212', 0.95); P('CastIron', '#232323', 0.6, 0.6);
  P('RadiatorWhite', '#eeeeea', 0.35, 0.2); P('Vinyl', '#111111', 0.25); P('Felt', '#2a2a2a', 1);
  return M;
}
