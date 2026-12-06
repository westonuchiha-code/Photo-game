"""Winter textures (photos/winter/w1..w9.jpg): frost and slush on pavement, snow, salt, ice sheets, snowy pine.
Seamless tiles + normal maps where the surface has relief. Uses tex_82's seamless_vp / normal_from."""
import os, sys, numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__)); from tex_82 import crop, seamless_vp, normal_from, save
def load(n): return cv2.imread(f"photos/winter/{n}.jpg")
def nrm(a, s): h = cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255, (0, 0), 1.0); return normal_from(h, s)
T = [  # name, photo, crop box, size, flatten, normal strength (0 = none)
  ("wt_frost_pavement", "w1", (0.02, 0.38, 0.98, 0.9), (1024, 1024), 6, 3),   # concrete with slushy frost patches
  ("wt_snow_fine",      "w2", (0.12, 0.08, 0.88, 0.62), (1024, 1024), 6, 2),  # fine granular snow
  ("wt_slush_asphalt",  "w3", (0.05, 0.3, 0.95, 0.85), (1024, 1024), 5, 4),   # ice and slush over asphalt, leaves
  ("wt_frost_concrete", "w4", (0.0, 0.0, 1.0, 0.55), (1024, 1024), 6, 2),     # thin frost crystals on concrete
  ("wt_salted_concrete","w5", (0.0, 0.0, 1.0, 0.6), (1024, 1024), 6, 3),      # concrete with rock-salt grains
  ("wt_ice_sheet",      "w6", (0.0, 0.05, 1.0, 0.75), (1024, 1024), 5, 4),    # cracked ice sheets on asphalt
  ("wt_snow_pine",      "w8", (0.2, 0.18, 0.95, 0.68), (1024, 1024), 5, 5),   # snow-laden fir boughs
  ("wt_snow_needles",   "w9", (0.0, 0.0, 1.0, 0.6), (1024, 1024), 6, 4),      # snow over pine needles
]
for name, src, box, size, flat, ns in T:
  a = seamless_vp(crop(load(src), *box), size, flat); save(name, a)
  if ns: save(name + "_n", nrm(a, ns))
