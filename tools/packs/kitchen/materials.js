// Home Kitchen pack: the materials (PBR metal/rough). Textures come from Textures/ (made by textures.py); the clock face and
// the appliance displays are drawn here.
import * as THREE from 'three';
export function makeMaterials(base) {
  const L = new THREE.TextureLoader(), tex = (n, srgb = true) => { const t = L.load(`${base}/${n}.png`); t.name = n; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) { t.colorSpace = THREE.SRGBColorSpace; t.userData.mimeType = 'image/jpeg'; } return t; };
  const M = {}, S = (name, o) => { const m = new THREE.MeshStandardMaterial(o); m.name = name; M[name] = m; return m; };
  const T = (name, tx, o = {}, nrm = null) => S(name, { map: tex(`${tx}_BaseColor`), normalMap: nrm ? tex(`${nrm}_Normal`, false) : null, ...o });
  T('Oak', 'Oak', { roughness: 0.55 }, 'Oak'); T('Walnut', 'Walnut', { roughness: 0.5 }, 'Walnut'); T('Marble', 'Marble', { roughness: 0.18 });
  T('BrushedSteel', 'BrushedSteel', { roughness: 0.32, metalness: 0.9 }, 'BrushedSteel'); T('BlackPlastic', 'BlackPlastic', { roughness: 0.45 }, 'BlackPlastic');
  T('WhitePaint', 'WhitePaint', { roughness: 0.42 });
  const P = (name, color, rough, metal = 0, extra = {}) => S(name, { color, roughness: rough, metalness: metal, ...extra });
  P('Chrome', '#e6e8ea', 0.1, 1); P('Enamel', '#f1f0ea', 0.25); P('Liner', '#eef0f0', 0.35); P('Gasket', '#b9bcbd', 0.7); P('OvenEnamel', '#202226', 0.35);
  P('Coil', '#1b1b1c', 0.6, 0.3); P('Filter', '#8c9094', 0.45, 0.8); P('Tub', '#c9ccce', 0.3, 0.6); P('RackCoat', '#8f969c', 0.4, 0.2); P('Cavity', '#d7d8d6', 0.4);
  P('Rubber', '#1a1a1a', 0.9); P('Slot', '#0c0c0c', 0.8); P('Coffee', '#2a160b', 0.15); P('BlackMetal', '#1d1e20', 0.45, 0.6); P('Cord', '#141414', 0.7);
  P('ShadeInside', '#f3f1ea', 0.6); P('Brass', '#b89154', 0.3, 1); P('NonStick', '#2b2c2e', 0.55, 0.2); P('Ceramic', '#f6f5f0', 0.12); P('GlazeBlue', '#3e6c8f', 0.15);
  P('TrayPlastic', '#e7e9ea', 0.35); P('Apple', '#a5241a', 0.3); P('Stem', '#4a3520', 0.8); P('Orange', '#e98a1c', 0.55); P('Paper', '#f4f3ef', 0.9);
  P('RedEnamel', '#b3231b', 0.3); P('SpiceRed', '#8c2c17', 0.95); P('SpiceYellow', '#c9971f', 0.95); P('SpiceGreen', '#5a6b2c', 0.95); P('SpiceBrown', '#6b3f22', 0.95);
  P('Glass', '#ffffff', 0.04, 0, { transparent: true, opacity: 0.22, depthWrite: false }); P('ClearPlastic', '#e8f0f2', 0.15, 0, { transparent: true, opacity: 0.35, depthWrite: false });
  P('DarkGlass', '#0d0f12', 0.05, 0, { transparent: true, opacity: 0.88 });
  P('Bulb', '#fff6e0', 0.3, 0, { emissive: '#ffe7b8', emissiveIntensity: 1.5 }); P('Indicator', '#2b8cff', 0.3, 0, { emissive: '#2b8cff', emissiveIntensity: 1.2 });
  // the digital display: "12:00" in green on black (also its emissive map)
  const dc = document.createElement('canvas'); dc.width = 256; dc.height = 96; const d = dc.getContext('2d');
  d.fillStyle = '#050806'; d.fillRect(0, 0, 256, 96); d.fillStyle = '#4dff7a'; d.font = 'bold 70px monospace'; d.textAlign = 'center'; d.textBaseline = 'middle'; d.fillText('12:00', 128, 52);
  const dt = new THREE.CanvasTexture(dc); dt.name = 'Display_BaseColor'; dt.colorSpace = THREE.SRGBColorSpace;
  S('Display', { map: dt, emissiveMap: dt, emissive: '#ffffff', emissiveIntensity: 0.9, roughness: 0.2 });
  // the clock face: ticks and numbers, no brand
  const cc = document.createElement('canvas'); cc.width = cc.height = 512; const c = cc.getContext('2d');
  c.fillStyle = '#f7f5ef'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); c.rotate(Math.PI / 2); c.fillStyle = '#1a1a1a';   // (rotated: the cylinder cap's UVs are turned a quarter)
  for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * Math.PI / 30); c.fillRect(-(i % 5 ? 2 : 5), -244, i % 5 ? 4 : 10, i % 5 ? 14 : 30); c.restore(); }
  c.font = '600 54px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let h = 1; h <= 12; h++) { const a = h * Math.PI / 6; c.fillText(String(h), Math.sin(a) * 175, -Math.cos(a) * 175); }
  const ct = new THREE.CanvasTexture(cc); ct.name = 'ClockFace_BaseColor'; ct.colorSpace = THREE.SRGBColorSpace;
  S('ClockFace', { map: ct, roughness: 0.6 });
  return M;
}
