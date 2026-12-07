"""Detail decals (photos/winter): single features cut out with soft alpha, to scatter over the ground textures:
mud clumps, rocks, grass stubble, grass clumps, ice plates, frost patches, a dead pine patch. Several per photo.
  python3 tools/tex_decals.py      -> assets/textures/wt_decal_<name>_<k>.png (RGBA, longest side <= 512)"""
import numpy as np, cv2
def load(n): return cv2.imread(n if "/" in n else f"photos/winter/{n}.jpg")   # a winter shot name, or a path under photos/
D = [  # name, photo, region box, rule, how many, min / max size (fraction of the region's short side)
  ("mud",       "w20", (0.0, 0.1, 1.0, 0.9), "dark",  5, 0.06, 0.6),
  ("rock",      "w11", (0.0, 0.0, 1.0, 1.0), "dark",  5, 0.04, 0.45),
  ("stubble",   "w10", (0.0, 0.0, 1.0, 1.0), "dark",  5, 0.04, 0.5),
  ("grassclump","w14", (0.0, 0.1, 1.0, 0.9), "dark",  5, 0.06, 0.6),
  ("iceplate",  "w6",  (0.0, 0.0, 1.0, 0.8), "light", 1, 0.06, 0.6),
  ("frost",     "w22", (0.0, 0.0, 1.0, 0.7), "light", 4, 0.05, 0.6),
  ("pinedead",  "w39", (0.0, 0.0, 1.0, 0.7), "red",   2, 0.1, 0.8),
  # from the grime folder (stain*: stain colour only, alpha by darkness)
  ("paintchip", "photos/grime/chipped-white-paint-metal.jpg", (0.0, 0.0, 1.0, 1.0), "dark", 8, 0.04, 0.5),
  ("stain",     "photos/grime/particleboard-stained2.jpg", (0.0, 0.0, 1.0, 1.0), "dark", 4, 0.1, 0.8),
  ("stainb",    "photos/grime/particleboard-stained1.jpg", (0.0, 0.0, 1.0, 1.0), "dark", 4, 0.1, 0.8),
  # batch2: trail / utility / batch84-86 photos
  ("leafgrav",  "photos/utility/util12.jpg", (0.0, 0.0, 1.0, 1.0), "light", 2, 0.06, 0.7),
  ("leafdirt",  "photos/utility/util14.jpg", (0.0, 0.0, 1.0, 1.0), "light", 2, 0.06, 0.9),
  ("peelrust",  "photos/batch84/yellow-bollard-peel-rust.jpg", (0.0, 0.0, 1.0, 1.0), "dark", 3, 0.06, 0.7),
  ("treadchip", "photos/batch86/green-tread-plate-label.jpg", (0.0, 0.0, 1.0, 1.0), "light", 2, 0.03, 0.5),
]
for name, src, box, rule, n, lo, hi in D:
  img = load(src); H, W = img.shape[:2]; img = img[int(box[1] * H):int(box[3] * H), int(box[0] * W):int(box[2] * W)]
  h, w = img.shape[:2]; s = 600 / max(h, w); sm = cv2.resize(img, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA)
  g = cv2.GaussianBlur(cv2.cvtColor(sm, cv2.COLOR_BGR2GRAY), (0, 0), 2)
  if rule == "red": hsv = cv2.cvtColor(sm, cv2.COLOR_BGR2HSV); m = (((hsv[..., 0] < 18) | (hsv[..., 0] > 170)) & (hsv[..., 1] > 70)).astype(np.uint8)
  else: t, _ = cv2.threshold(g, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU); m = ((g < t) if rule == "dark" else (g > t)).astype(np.uint8)
  m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
  k, lab, st, _ = cv2.connectedComponentsWithStats(m); short = min(sm.shape[:2]); cand = []
  for i in range(1, k):
    x, y, bw, bh, area = st[i]
    if x <= 1 or y <= 1 or x + bw >= sm.shape[1] - 1 or y + bh >= sm.shape[0] - 1: continue   # cut off by the photo edge
    if lo * short <= max(bw, bh) <= hi * max(sm.shape[:2]): cand.append((area, i))
  cand.sort(reverse=True)
  for j, (_, i) in enumerate(cand[:n]):
    x, y, bw, bh, _ = st[i]; pad = int(max(bw, bh) * 0.12) + 6
    X0, Y0, X1, Y1 = max(0, x - pad), max(0, y - pad), min(sm.shape[1], x + bw + pad), min(sm.shape[0], y + bh + pad)
    a = (lab[Y0:Y1, X0:X1] == i).astype(np.float32); a = cv2.dilate(a, np.ones((5, 5), np.uint8)); a = cv2.GaussianBlur(a, (0, 0), 2.5)
    X0f, Y0f, X1f, Y1f = [int(v / s) for v in (X0, Y0, X1, Y1)]; rgb = img[Y0f:Y1f, X0f:X1f]; a = cv2.resize(a, (rgb.shape[1], rgb.shape[0]))
    if name.startswith("stain"):   # a stain: one stain colour, see-through by how much darker than the surface it was (works on any surface)
      gg = cv2.cvtColor(rgb, cv2.COLOR_BGR2GRAY).astype(np.float32); bgv = np.percentile(gg, 90); dk = np.clip((bgv - cv2.GaussianBlur(gg, (0, 0), 2)) / 60, 0, 1)
      a = a * dk; col = (rgb.reshape(-1, 3)[a.reshape(-1) > 0.3].mean(0) * 0.8) if (a > 0.3).any() else rgb.reshape(-1, 3).mean(0); rgb = np.ones_like(rgb) * col.astype(np.uint8)
    f = min(1, 512 / max(rgb.shape[:2])); rgb = cv2.resize(rgb, (int(rgb.shape[1] * f), int(rgb.shape[0] * f)), interpolation=cv2.INTER_AREA); a = cv2.resize(a, (rgb.shape[1], rgb.shape[0]))
    cv2.imwrite(f"assets/textures/wt_decal_{name}_{j + 1}.png", np.dstack([rgb, (np.clip(a, 0, 1) * 255).astype(np.uint8)])); print(name, j + 1, rgb.shape[1], rgb.shape[0])
