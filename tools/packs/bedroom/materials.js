// Bedroom pack: the kitchen pack's materials plus woods, fabrics, leather, brass and the drawn picture-frame art.
import * as THREE from 'three';
import { makeMaterials as kitchen } from '../kitchen/materials.js';
export function makeMaterials(base) {
  const M = kitchen(base), L = new THREE.TextureLoader(), S = (name, o) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; M[name] = m; return m; };
  const tex = (n, srgb) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) { t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg'; } return t; };
  const T = (name, color, nrm, o = {}) => S(name, { map: tex(`${color}_BaseColor`, true), normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o });
  T('Ash', 'Ash', 'Ash', { roughness: 0.55 }); T('DarkWood', 'DarkWood', 'DarkWood', { roughness: 0.45 }); T('Burl', 'Burl', null, { roughness: 0.3 });
  T('Cotton', 'Cotton', 'Cotton', { roughness: 0.9 });
  for (const n of ['LinenWhite', 'LinenSage', 'LinenGrey', 'LinenRust']) T(n, n, 'Linen', { roughness: 0.95 });
  T('Knit', 'Knit', 'Knit', { roughness: 1 }); T('Chenille', 'Chenille', 'Chenille', { roughness: 1 }); T('VelourGreen', 'VelourGreen', 'Velour', { roughness: 0.75 }); T('VelourPink', 'VelourPink', 'Velour', { roughness: 0.75 });
  T('PlaidRed', 'PlaidRed', null, { roughness: 0.95 }); T('PlaidNavy', 'PlaidNavy', null, { roughness: 0.95 }); T('Denim', 'Denim', 'Denim', { roughness: 0.95 });
  T('Leather', 'Leather', 'Leather', { roughness: 0.55 }); T('RugChevron', 'RugChevron', 'RugChevron', { roughness: 1 }); T('RugWeave', 'RugWeave', 'RugWeave', { roughness: 1 });
  T('Shade', 'Shade', null, { roughness: 0.9, emissive: '#3a2a10', emissiveIntensity: 0.0 }); T('Brass', 'Brass', 'BrushedSteel', { roughness: 0.3, metalness: 1 });
  const P = (name, color, rough, metal = 0, extra = {}) => S(name, { color, roughness: rough, metalness: metal, ...extra });
  P('Mirror', '#f4f6f8', 0.02, 1); P('PlasticWhite', '#f3f3f0', 0.3); P('Pages', '#efe8d6', 0.9); P('Gold', '#c9a45a', 0.25, 1);
  for (const [n, c] of [['BookRed', '#8e2f28'], ['BookBlue', '#2f4a6e'], ['BookGreen', '#3f5e45'], ['BookOchre', '#b88a35'], ['BookCream', '#d9cfb6'], ['BookBlack', '#262426']]) P(n, c, 0.7);
  // picture-frame art: drawn here (our own abstract shapes), two pictures
  const art = (name, draw) => { const c = document.createElement('canvas'); c.width = 512; c.height = 640; const x = c.getContext('2d'); draw(x, 512, 640); const t = new THREE.CanvasTexture(c); t.name = `${name}_BaseColor`; t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg'; S(name, { map: t, roughness: 0.8 }); };
  art('ArtShapes', (x, w, h) => { x.fillStyle = '#ece4d4'; x.fillRect(0, 0, w, h); x.fillStyle = '#c4643f'; x.beginPath(); x.arc(w * 0.38, h * 0.38, 120, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#2f4a5e'; x.fillRect(w * 0.45, h * 0.5, 200, 220); x.fillStyle = '#d9b05a'; x.beginPath(); x.moveTo(60, h - 60); x.lineTo(260, h - 60); x.lineTo(160, h - 260); x.fill();
    x.strokeStyle = '#1c1c1c'; x.lineWidth = 6; x.beginPath(); x.moveTo(40, 120); x.bezierCurveTo(200, 40, 320, 220, 470, 110); x.stroke(); });
  art('ArtHills', (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#f2d6b3'); g.addColorStop(1, '#e9a27a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#f7efe2'; x.beginPath(); x.arc(w * 0.68, h * 0.3, 60, 0, Math.PI * 2); x.fill();
    [['#b9826a', 0.55], ['#8c5d55', 0.68], ['#5b4250', 0.82]].forEach(([c, y], i) => { x.fillStyle = c; x.beginPath(); x.moveTo(0, h);
      for (let k = 0; k <= 20; k++) x.lineTo(k / 20 * w, h * y - Math.sin(k / 20 * Math.PI * (1.4 + i * 0.5) + i) * 60); x.lineTo(w, h); x.fill(); }); });
  return M;
}
