// The asset packs' models (tools/packs) in the game: furniture for the flats and studios, clean or abandoned.
//   pack(name, { abandoned }) -> a Group (a clone of a cached model; geometry and materials are shared), with
//     userData.collider [x0, x1, z0, z1] (local, unrotated) for anything big enough to walk into, and
//     userData.size [w, h, d]
// The packs' materials load their textures from assets/textures/pk_<Name>.png (tools/packs/game_textures.py), but
// only when a model that uses them is first made: building all the material sets would otherwise fetch ~200 images.
import * as THREE from 'three';
import { CATALOGUE as KITCHEN, finish } from '../../tools/packs/kitchen/models.js';
import { CATALOGUE as BATHROOM } from '../../tools/packs/bathroom/models.js';
import { CATALOGUE as BEDROOM } from '../../tools/packs/bedroom/models.js';
import { CATALOGUE as LIVING } from '../../tools/packs/living/models.js';
import { CATALOGUE as A_KITCHEN } from '../../tools/packs/abandoned_kitchen/models.js';
import { CATALOGUE as A_BATHROOM } from '../../tools/packs/abandoned_bathroom/models.js';
import { CATALOGUE as A_BEDROOM } from '../../tools/packs/abandoned_bedroom/models.js';
import { CATALOGUE as A_LIVING } from '../../tools/packs/abandoned_living/models.js';
import { makeMaterials as matLiving } from '../../tools/packs/living/materials.js';
import { makeMaterials as matBathroom } from '../../tools/packs/bathroom/materials.js';
import { makeMaterials as matALiving } from '../../tools/packs/abandoned_living/materials.js';
import { makeMaterials as matABathroom } from '../../tools/packs/abandoned_bathroom/materials.js';
import { PK_TEXTURES } from './pk_textures.js';

const BASE = 'assets/textures/pk_';
const CLEAN = new Map([...KITCHEN, ...BATHROOM, ...BEDROOM, ...LIVING]), DIRTY = new Map([...A_KITCHEN, ...A_BATHROOM, ...A_BEDROOM, ...A_LIVING]);
const HAVE = new Set(PK_TEXTURES);

// build a material set without fetching anything: textures are made empty and remember their file
function lazySets(...makers) {
  const proto = THREE.TextureLoader.prototype, real = proto.load;
  proto.load = function (url) { const t = new THREE.Texture(); t.userData.lazyUrl = url; return t; };
  try {
    const sets = makers.map((m) => m(BASE)), M = {};
    for (const s of sets) for (const [k, v] of Object.entries(s)) M[k] = v;   // later sets win (the bathroom's porcelain, mirror, towels)
    for (const m of Object.values(M)) m.userData.flat = true;                // shared: never disposed with an interior
    return M;
  } finally { proto.load = real; }
}
let clean = null, dirty = null;
const L = new THREE.TextureLoader();
function wake(m) {   // first use of a material: load its real textures
  if (m.userData.awake) return; m.userData.awake = true;
  for (const k of ['map', 'normalMap', 'emissiveMap']) { const t = m[k]; if (!t || !t.userData.lazyUrl) continue;
    const file = t.userData.lazyUrl.slice('assets/textures/'.length, -4);
    if (!HAVE.has(file)) { m[k] = null; m.needsUpdate = true; continue; }
    m[k] = null; m.needsUpdate = true;   // (plain colour until the image is in: an empty texture would draw black)
    const r = L.load(t.userData.lazyUrl, () => { m[k] = r; m.needsUpdate = true; }); r.wrapS = t.wrapS; r.wrapT = t.wrapT; r.colorSpace = t.colorSpace; r.anisotropy = 4; r.name = t.name; }
}
const cache = new Map();
export function pack(name, { abandoned = false } = {}) {
  const key = (abandoned ? 'A:' : 'C:') + name; let c = cache.get(key);
  if (!c) {
    const make = (abandoned ? DIRTY : CLEAN).get(name); if (!make) throw new Error('no pack model ' + name);
    const M = abandoned ? (dirty ||= lazySets(matALiving, matABathroom)) : (clean ||= lazySets(matLiving, matBathroom));
    const g = finish(make(), M); g.traverse((o) => { if (o.isMesh) { wake(o.material); o.castShadow = o.receiveShadow = true; } });
    g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), s = b.getSize(new THREE.Vector3());
    c = { g, box: [b.min.x, b.max.x, b.min.z, b.max.z], size: [s.x, s.y, s.z], low: b.min.y }; cache.set(key, c);
  }
  const o = c.g.clone(true); o.userData = { size: c.size };
  if (c.size[1] > 0.3 && c.low < 0.3) o.userData.collider = c.box;   // standing on the floor and taller than a rug
  return o;
}
