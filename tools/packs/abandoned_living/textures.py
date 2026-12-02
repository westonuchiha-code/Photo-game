# Abandoned Living Room textures: the abandoned bedroom's set (with the bathroom's and kitchen's), plus the living room's
# upholstery, woods, coir, rug, brick (sooty) and logs made filthy, a cracked TV screen, and dirty glazes.
#   python3 tools/packs/abandoned_living/textures.py <out dir>
import sys, os, subprocess, shutil, glob, numpy as np
from PIL import Image, ImageDraw
here = os.path.dirname(__file__); sys.path.insert(0, os.path.join(here, '..'))
from texlib import *
from grimelib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True); clean = os.path.join(out, '_clean'); os.makedirs(clean, exist_ok=True)
subprocess.run([sys.executable, os.path.join(here, '..', 'abandoned_bedroom', 'textures.py'), out], check=True, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, os.path.join(here, '..', 'living', 'textures.py'), clean], check=True, stdout=subprocess.DEVNULL)
S = lambda n, a, size=None: save(out, n, a, size)
C = lambda n: np.asarray(Image.open(f'{clean}/{n}.png').convert('RGB'), np.float32) / 255
flat = lambda rgb, size=512: np.ones((size, size, 3), np.float32) * np.array(rgb, np.float32) / 255
AMT = {'Rosewood': 1.0, 'Pine': 1.2, 'QuiltedLeather': 0.9, 'ChenilleGrey': 1.3, 'VelourMustard': 1.2, 'LinenBlue': 1.3, 'KnitCharcoal': 0.8, 'Coir': 1.2, 'RugPattern': 1.3, 'Bark': 0.6, 'EndGrain': 0.8}
for n, a in AMT.items(): S(f'{n}Dirty_BaseColor', grime(C(f'{n}_BaseColor'), a, 0.6, 0.4, (0.42, 0.34, 0.2)))
# the brick: soot climbing from the fire opening, plus the usual grime
b = grime(C('Brick_BaseColor'), 0.8, 0.8, 0.3); h, w = b.shape[:2]; soot = mask('i3_soot', (h, w), 6, 0.2, 0.9)
S('BrickSooty_BaseColor', b * (1 - 0.45 * soot[..., None]))
for f in glob.glob(f'{clean}/*_Normal.png'):
  if not os.path.exists(f'{out}/{os.path.basename(f)}'): shutil.copy(f, out)
# a cracked TV screen
im = Image.new('RGB', (1024, 1024), (14, 16, 19)); d = ImageDraw.Draw(im); r = np.random.default_rng(21)
for k in range(12):
  x, y = 620.0, 380.0; a = k / 12 * np.pi * 2 + r.normal(0, 0.2)
  for s in range(45): nx, ny = x + np.cos(a) * 16, y + np.sin(a) * 16; d.line([(x, y), (nx, ny)], fill=(150, 156, 162), width=2); x, y = nx, ny; a += r.normal(0, 0.22)
for k in range(4): d.ellipse([620 - 20 - k * 18, 380 - 20 - k * 18, 620 + 20 + k * 18, 380 + 20 + k * 18], outline=(110, 116, 120), width=1)
S('ScreenCracked_BaseColor', grime(np.asarray(im, np.float32) / 255 * 1.0, 0.4, 0.3, 0.1, (0.3, 0.28, 0.22)))
# glazes, grimy; the cold fireplace's ash
for n, c in [('GlazeTeal', (47, 111, 108)), ('GlazeOchre', (194, 139, 58)), ('GlazeWhite', (232, 226, 210))]: S(f'{n}Dirty_BaseColor', grime(flat(c), 0.8, 0.6, 0.3))
S('FireAsh_BaseColor', grime(flat((120, 116, 110)), 0.4, 0.2, 0.2, (0.2, 0.2, 0.2)))
shutil.rmtree(clean)
