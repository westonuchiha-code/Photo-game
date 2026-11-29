"""Textures for 147, from photos/10000184xx..18706, 1000018278, 1000042543 (fridge: drawn, no surface taken), 10000450xx/451xx. Surfaces only: the sticker
pole, the station square, the night walkway, the ivy cabaret and the rust-streaked snack bar, the bun, the owner's clay
and the owner's miniature bases. Every sign, sticker, poster and label is redrawn on the models with our own words.
  python3 tools/tex_147.py"""
import numpy as np, cv2
from PIL import Image, ImageOps
_s = open('tools/tex_131.py').read(); exec(_s[_s.index('import os'):_s.index('for n, name, box')]); exec(_s[_s.index('def rgba'):_s.index('# the tar-sealed crack')])
def load(n): return cv2.cvtColor(np.asarray(ImageOps.exif_transpose(Image.open(f"photos/{n}.jpg")).convert("RGB")), cv2.COLOR_RGB2BGR)
for n, name, box, size, flat, ns in [
    ("1000018706", "g147_pole_brown", (0.12, 0.84, 0.90, 0.885), 512, 4, 1.2),
    ("1000018666", "g147_box_grey", (0.62, 0.62, 0.98, 0.86), 512, 5, 1.0),
    ("1000018677", "g147_tile_black", (0.72, 0.12, 0.95, 0.55), 1024, 6, 1.2),
    ("1000018677", "g147_concrete_board", (0.85, 0.665, 0.905, 0.73), 1024, 6, 1.5),
    ("1000018677", "g147_plaza_pave", (0.33, 0.94, 0.60, 0.995), 1024, 4, 1.0),
    ("1000018653", "g147_walk_floor", (0.36, 0.86, 0.72, 0.99), 1024, 4, 0.8),
    ("1000018464", "g147_rust_wall", (0.36, 0.36, 0.48, 0.50), 1024, 6, 1.6),
    ("1000018464", "g147_rust_wall_b", (0.36, 0.20, 0.54, 0.29), 1024, 6, 1.6),
    ("1000018464", "g147_shutter", (0.22, 0.73, 0.34, 0.97), 512, 0, 2.0),
    ("1000018278", "g147_bun", (0.20, 0.52, 0.35, 0.70), 512, 4, 1.5),
    ("1000045074", "g147_clay", (0.28, 0.69, 0.80, 0.78), 512, 5, 2.5),
    ("1000045125", "g147_bench_stain", (0.10, 0.02, 0.90, 0.12), 1024, 6, 0.8),
    ("1000045124", "g147_wood_plank", (0.26, 0.33, 0.74, 0.55), 512, 3, 3.0),
    ("1000045125", "g147_flock", (0.47, 0.32, 0.66, 0.40), 512, 3, 3.0),
    ("1000045125", "g147_rubble", (0.23, 0.26, 0.40, 0.32), 512, 3, 3.0)]:
    t = seam_margin(crop(load(n), *box), size, flat); save(name, t); save(name + "_n", lum_normal(t, ns, 1.0))
# the ivy: leaves kept where green beats red and blue, the wall becomes clear
a = crop(load("1000018465"), 0.48, 0.12, 0.60, 0.30); a = cv2.resize(a, (512, int(512 * a.shape[0] / a.shape[1])), interpolation=cv2.INTER_AREA)
b, g, r = [a[..., i].astype(np.float32) for i in range(3)]; save("g147_ivy", rgba(a, tidy((g > r + 12) & (g > b + 4), 3, 1.0)))
# the end-grain base (the owner's ring-carved disc), cut round
a = crop(load("1000045125"), 0.62, 0.49, 0.93, 0.645); a = cv2.resize(a, (512, 512), interpolation=cv2.INTER_AREA); m = np.zeros((512, 512), np.float32); cv2.ellipse(m, (256, 256), (246, 246), 0, 0, 360, 1, -1); save("g147_wood_rings", rgba(a, cv2.GaussianBlur(m, (0, 0), 2)))
