// Five curios reimagined from the owner's notebook doodles. Each is a Group, pivot at the bottom centre, in metres.
//   makeGotchaPon()       a capsule-toy ball whose seam is a row of little teeth, cracked open on a prize
//   makeFairyBottle()     a long-necked flask, flat-capped cork, a small glowing fairy inside
//   makeEyesOfTheProf()   a specimen jar: two eyeballs trailing their nerves, glass shards, yellowish fluid
//   makeHornedGlasses()   round spectacles, one thin rim and one thick black rim, a small horn rising from each side
//   makeAppleOfTruth()    a red apple with two sticking plasters, a small mouth, and a leaf with an X stitched into it
import * as THREE from 'three';
import { canvasT } from './kit.js';

const PI = Math.PI;
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
const glass = (o = {}) => M('#e8f0ee', { roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, ...o });
const add = (parent, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = null) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); if (s) m.scale.set(...s); m.castShadow = m.receiveShadow = true; parent.add(m); return m; };
const lathe = (pts, seg = 32) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const tube = (pts, r, seg = 24, rs = 8) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), seg, r, rs, false);
let seed = 1; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

// speckled plastic (the doodle's dotted halves)
const speckle = (base, dot) => canvasT(256, 256, (x, w, h) => { x.fillStyle = base; x.fillRect(0, 0, w, h); seed = 7; for (let i = 0; i < 160; i++) { x.fillStyle = dot; x.globalAlpha = 0.5 + rnd() * 0.5; x.beginPath(); x.arc(rnd() * w, rnd() * h, 1.5 + rnd() * 3, 0, PI * 2); x.fill(); } });

export function makeGotchaPon() {   // 9 cm capsule; Lid hinged at the back
  const g = new THREE.Group(); g.name = 'GotchaPon'; const R = 0.045, y0 = R;
  const lower = new THREE.MeshStandardMaterial({ map: speckle('#c8402e', '#f3d9c4'), roughness: 0.35 });
  const upper = new THREE.MeshStandardMaterial({ map: speckle('#f2e6d4', '#c8402e'), roughness: 0.15, transparent: true, opacity: 0.55, depthWrite: false });
  add(g, new THREE.SphereGeometry(R, 32, 16, 0, PI * 2, PI / 2, PI / 2), lower, 0, y0, 0);
  add(g, new THREE.CylinderGeometry(R * 0.995, R * 0.995, 0.006, 32, 1, true), lower, 0, y0 + 0.003, 0);
  const tooth = M('#f1ead6', { roughness: 0.3 }), gum = M('#8a2a2e', { roughness: 0.6 });
  add(g, new THREE.TorusGeometry(R * 0.99, 0.0035, 6, 40), gum, 0, y0 + 0.006, 0, PI / 2);
  for (let i = 0; i < 22; i++) { const a = i / 22 * PI * 2; add(g, new THREE.ConeGeometry(0.0032, 0.009, 5), tooth, Math.sin(a) * R * 0.985, y0 + 0.011, Math.cos(a) * R * 0.985, 0, a, 0); }
  // the prize: a tiny curled grey something
  add(g, new THREE.TorusKnotGeometry(0.011, 0.004, 40, 6, 2, 3), M('#7f8a7a', { roughness: 0.8 }), 0, y0 + 0.004, 0.0, 0.4, 0.2, 0);
  const lid = new THREE.Group(); lid.name = 'Lid'; lid.position.set(0, y0 + 0.006, -R); lid.rotation.x = -0.45; g.add(lid);
  add(lid, new THREE.SphereGeometry(R, 32, 16, 0, PI * 2, 0, PI / 2), upper, 0, 0, R);
  add(lid, new THREE.TorusGeometry(R * 0.99, 0.0035, 6, 40), gum, 0, 0, R, PI / 2);
  for (let i = 0; i < 22; i++) { const a = (i + 0.5) / 22 * PI * 2; add(lid, new THREE.ConeGeometry(0.0032, 0.009, 5), tooth, Math.sin(a) * R * 0.985, -0.005, R + Math.cos(a) * R * 0.985, PI, a, 0); }
  return g;
}

export function makeFairyBottle() {   // 24 cm flask
  const g = new THREE.Group(); g.name = 'FairyBottle';
  add(g, lathe([[0, 0], [0.03, 0.001], [0.045, 0.006], [0.056, 0.016], [0.064, 0.03], [0.068, 0.05], [0.067, 0.07], [0.062, 0.09], [0.052, 0.107], [0.038, 0.12], [0.026, 0.13], [0.018, 0.142], [0.016, 0.155], [0.016, 0.205], [0.019, 0.21]], 48), glass({ color: '#dff0e6', opacity: 0.3 }));
  add(g, new THREE.CylinderGeometry(0.014, 0.012, 0.03, 16), M('#9a7650', { roughness: 0.9 }), 0, 0.212, 0);
  add(g, new THREE.CylinderGeometry(0.03, 0.03, 0.008, 24), M('#6b4a2e', { roughness: 0.7 }), 0, 0.232, 0);   // the flat cap
  add(g, new THREE.TorusGeometry(0.017, 0.002, 6, 20), M('#c9a45a', { roughness: 0.3, metalness: 1 }), 0, 0.2, 0, PI / 2);
  // the fairy: a glowing body and head, two round wings, a haze around her
  const f = new THREE.Group(); f.name = 'Fairy'; f.position.set(0, 0.07, 0); f.rotation.y = 0.4; g.add(f);
  const glow = M('#fff6c8', { emissive: '#ffe08a', emissiveIntensity: 2.2, roughness: 0.4 });
  add(f, new THREE.SphereGeometry(0.009, 16, 12), glow, 0, -0.004, 0, 0, 0, 0, [0.8, 1.4, 0.8]); add(f, new THREE.SphereGeometry(0.0075, 16, 12), glow, 0, 0.014, 0);
  const wing = M('#d8fff4', { emissive: '#9affe0', emissiveIntensity: 1.2, transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false });
  for (const s of [-1, 1]) { add(f, new THREE.CircleGeometry(0.014, 20), wing, s * 0.013, 0.006, -0.004, 0, s * 0.5, s * 0.3); add(f, new THREE.CircleGeometry(0.009, 16), wing, s * 0.011, -0.01, -0.004, 0, s * 0.5, -s * 0.4); }
  add(f, new THREE.SphereGeometry(0.03, 16, 12), M('#fff3c0', { emissive: '#ffe9a0', emissiveIntensity: 0.6, transparent: true, opacity: 0.18, depthWrite: false }));
  for (let i = 0; i < 9; i++) { seed = 30 + i; const a = rnd() * PI * 2, r = 0.02 + rnd() * 0.03; add(g, new THREE.SphereGeometry(0.0015, 6, 4), glow, Math.cos(a) * r, 0.03 + rnd() * 0.08, Math.sin(a) * r); }   // drifting motes
  return g;
}

const eyeTex = (iris) => canvasT(256, 128, (x, w, h) => { x.fillStyle = '#efe6dc'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(170,40,40,0.55)'; x.lineWidth = 1.2; seed = 11;
  for (let i = 0; i < 26; i++) { x.beginPath(); let px = w * 0.5 + rnd() * w * 0.5, py = rnd() * h; x.moveTo(px, py); for (let k = 0; k < 5; k++) { px += (rnd() - 0.5) * 30; py -= rnd() * 14; x.lineTo(px, py); } x.stroke(); }
  x.fillStyle = iris; x.beginPath(); x.ellipse(w * 0.25, h * 0.5, 15, 30, 0, 0, PI * 2); x.fill(); x.fillStyle = '#0c0b0b'; x.beginPath(); x.ellipse(w * 0.25, h * 0.5, 6.5, 13, 0, 0, PI * 2); x.fill();
  x.fillStyle = 'rgba(255,255,255,0.7)'; x.beginPath(); x.ellipse(w * 0.25 + 4, h * 0.42, 2, 4, 0, 0, PI * 2); x.fill(); });   // (u 0.25, v 0.5: the side facing +z)
export function makeEyesOfTheProf() {   // 16 cm specimen jar
  const g = new THREE.Group(); g.name = 'EyesOfTheProf'; const W = 0.11, H = 0.14;
  add(g, lathe([[0, 0], [0.045, 0], [0.052, 0.006], [0.055, 0.02], [0.055, H - 0.02], [0.05, H - 0.008], [0.048, H]], 40), glass({ opacity: 0.22 }));
  add(g, lathe([[0, 0.002], [0.05, 0.002], [0.053, 0.006], [0.053, 0.014], [0.05, 0.016], [0, 0.016]], 40), M('#8f8c84', { roughness: 0.4, metalness: 0.8 }), 0, H, 0);
  for (let i = 0; i < 30; i++) { const a = i / 30 * PI * 2; add(g, new THREE.BoxGeometry(0.002, 0.012, 0.003), M('#76736c', { metalness: 0.8, roughness: 0.4 }), Math.sin(a) * 0.0535, H + 0.009, Math.cos(a) * 0.0535, 0, a, 0); }
  add(g, lathe([[0, 0.003], [0.052, 0.006], [0.053, 0.02], [0.053, H * 0.8], [0, H * 0.8]], 40), M('#d9c98a', { roughness: 0.1, transparent: true, opacity: 0.32, depthWrite: false }));   // the fluid
  const nerve = M('#b8806a', { roughness: 0.6 });
  [[-0.022, 0.085, 0.012, 0.8, '#5a7a4a', [[0, 0, -0.018], [-0.01, -0.02, -0.02], [-0.02, -0.04, -0.005], [-0.012, -0.055, 0.01]]], [0.02, 0.04, -0.005, -0.4, '#6a4a2a', [[0, 0, -0.018], [0.015, 0.01, -0.025], [0.03, 0.03, -0.015], [0.035, 0.05, 0.0]]]].forEach(([x, y, z, ry, iris, tail], k) => {
    const e = new THREE.Group(); e.name = 'Eye_' + (k + 1); e.position.set(x, y, z); e.rotation.set(-0.15, ry * 0.5, 0); g.add(e);
    add(e, new THREE.SphereGeometry(0.018, 24, 16), new THREE.MeshStandardMaterial({ map: eyeTex(iris), roughness: 0.25 }));
    add(e, tube(tail, 0.003, 16, 6), nerve); });
  const shard = glass({ opacity: 0.45, color: '#cfe6e0' });
  [[0.03, 0.09, 0.01, 0.3, 0.5, 0.06], [0.034, 0.075, -0.02, -0.2, 1.2, 0.04], [-0.02, 0.025, 0.025, 0.9, 0.3, 0.05]].forEach(([x, y, z, a, b, len]) => {
    const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0.012, len * 0.1); s.lineTo(0.008, len); s.lineTo(-0.003, len * 0.7); s.lineTo(0, 0);
    add(g, new THREE.ExtrudeGeometry(s, { depth: 0.002, bevelEnabled: false }), shard, x, y - len / 2, z, a, b, 0.2); });
  return g;
}

export function makeHornedGlasses() {   // 13 cm wide spectacles, sitting on their arms
  const g = new THREE.Group(); g.name = 'HornedGlasses'; const R = 0.026, Y = 0.03, sep = 0.034;
  const wire = M('#b9a37a', { roughness: 0.3, metalness: 1 }), black = M('#141313', { roughness: 0.45 }), bone = M('#e8dfca', { roughness: 0.5 });
  add(g, new THREE.TorusGeometry(R, 0.0018, 8, 40), wire, -sep, Y, 0);                                  // thin wire rim, with two rivets
  for (const a of [0.55, 0.85]) add(g, new THREE.SphereGeometry(0.0022, 8, 6), wire, -sep + Math.cos(a) * (R + 0.004), Y + Math.sin(a) * (R + 0.004), 0.002);
  add(g, new THREE.TorusGeometry(R + 0.004, 0.0075, 12, 40), black, sep, Y, 0, 0, 0, 0, [1, 1, 0.7]);    // thick black rim
  const lens = glass({ opacity: 0.2, color: '#dfe8ea' }); add(g, new THREE.CircleGeometry(R, 32), lens, -sep, Y, 0); add(g, new THREE.CircleGeometry(R - 0.002, 32), lens, sep, Y, 0);
  add(g, tube([[-sep + R, Y + 0.004, 0], [-0.008, Y + 0.014, 0.004], [0.008, Y + 0.014, 0.004], [sep - R - 0.004, Y + 0.004, 0]], 0.0016, 16, 6), wire);   // the bridge
  // horns: curving up and out from the outer top of each rim (black on the left, bone on the right, as drawn)
  const horn = (side, mat) => { const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push(new THREE.Vector2(0.006 * (1 - t) + 0.0006, t * 0.038)); }
    const h = new THREE.Mesh(new THREE.LatheGeometry(pts, 12), mat); h.position.set(side * (sep + R * 0.62), Y + R * 0.7, -0.002); h.rotation.set(0, 0, -side * 0.45);
    const bend = h.geometry.attributes.position; for (let i = 0; i < bend.count; i++) { const y = bend.getY(i); bend.setX(i, bend.getX(i) + side * 0.25 * y * y / 0.038); } h.geometry.computeVertexNormals(); h.castShadow = true; g.add(h); };
  horn(-1, black); horn(1, bone);
  for (const s of [-1, 1]) add(g, tube([[s * (sep + R + 0.004), Y, 0], [s * (sep + R + 0.008), Y, -0.04], [s * (sep + R + 0.008), Y - 0.004, -0.1], [s * (sep + R + 0.006), Y - 0.02, -0.125]], 0.0017, 20, 6), s < 0 ? wire : black);
  return g;
}

export function makeAppleOfTruth() {   // 9 cm apple
  const g = new THREE.Group(); g.name = 'AppleOfTruth';
  const skin = new THREE.MeshStandardMaterial({ roughness: 0.35, map: canvasT(256, 256, (x, w, h) => { const gr = x.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#d8b04a'); gr.addColorStop(0.25, '#b0281e'); gr.addColorStop(1, '#7a1814'); x.fillStyle = gr; x.fillRect(0, 0, w, h); seed = 5;
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${200 + rnd() * 40},${150 + rnd() * 60},80,0.35)`; x.fillRect(rnd() * w, rnd() * h, 1.5, 1.5); } for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(240,190,90,0.18)'; x.beginPath(); const sx = rnd() * w; x.moveTo(sx, 0); x.lineTo(sx + (rnd() - 0.5) * 20, h); x.stroke(); } }) });
  add(g, lathe([[0, 0.006], [0.014, 0.0], [0.03, 0.006], [0.042, 0.022], [0.046, 0.045], [0.042, 0.068], [0.03, 0.082], [0.012, 0.084], [0.004, 0.078], [0, 0.074]], 56), skin);
  add(g, tube([[0, 0.074, 0], [0.002, 0.088, 0], [0.006, 0.1, 0.002]], 0.0022, 8, 6), M('#4a3020', { roughness: 0.9 }));
  // the leaf, with an X stitched into it
  const ls = new THREE.Shape(); ls.moveTo(0, 0); ls.quadraticCurveTo(0.018, 0.008, 0.04, 0.0); ls.quadraticCurveTo(0.018, -0.012, 0, 0);
  const leaf = add(g, new THREE.ExtrudeGeometry(ls, { depth: 0.001, bevelEnabled: false }), M('#4a7a2e', { roughness: 0.6, side: THREE.DoubleSide }), 0.004, 0.095, 0, 0.3, -0.4, 0.6);
  const thread = M('#1c1a18', { roughness: 0.8 });
  for (const s of [-1, 1]) { const st = add(leaf, new THREE.BoxGeometry(0.012, 0.0012, 0.0016), thread, 0.024, 0, 0.0012, 0, 0, s * 0.7); }
  // two sticking plasters, a little crooked
  const plaster = new THREE.MeshStandardMaterial({ roughness: 0.7, map: canvasT(128, 48, (x, w, h) => { x.fillStyle = '#d8b48e'; x.fillRect(0, 0, w, h); x.fillStyle = '#efe2c8'; x.fillRect(w * 0.33, 6, w * 0.34, h - 12); x.fillStyle = 'rgba(120,80,50,0.5)'; for (let i = 0; i < 20; i++) x.fillRect(6 + (i % 10) * 12, i < 10 ? 10 : h - 12, 2, 2); }) });
  for (const [y, a, rz] of [[0.062, -0.55, 0.12], [0.049, -1.05, -0.06]]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.0458, 0.0462, 0.011, 24, 1, true, a - 0.45, 0.9), plaster); p.position.y = y; p.rotation.set(0, 0, rz); g.add(p); }
  // the mouth: lips parted on a dark gap, low on the other side
  const mouth = new THREE.Group(); mouth.name = 'Mouth'; mouth.position.set(Math.sin(-0.8) * 0.0445, 0.03, Math.cos(-0.8) * 0.0445); mouth.rotation.y = -0.8; g.add(mouth);
  const lip = M('#5c0f12', { roughness: 0.3 }); add(mouth, new THREE.TorusGeometry(0.009, 0.0028, 8, 20, PI), lip, 0, 0.0005, 0.001, 0, 0, 0, [1, 0.55, 1]); add(mouth, new THREE.TorusGeometry(0.009, 0.0032, 8, 20, PI), lip, 0, -0.0005, 0.001, 0, 0, PI, [1, 0.7, 1]);
  add(mouth, new THREE.CircleGeometry(0.0085, 20), M('#120606', { roughness: 0.9 }), 0, 0, 0.0005, 0, 0, 0, [1, 0.4, 1]);
  add(mouth, new THREE.BoxGeometry(0.004, 0.0025, 0.002), M('#efe7d2', { roughness: 0.3 }), -0.002, 0.0012, 0.0012); add(mouth, new THREE.BoxGeometry(0.004, 0.0025, 0.002), M('#efe7d2', { roughness: 0.3 }), 0.0025, 0.0012, 0.0012);
  return g;
}
