# Abandoned Bathroom textures: the abandoned kitchen's set (dirty kitchen textures, debris), plus filthy towels, rust drips on
# porcelain, cracked tarnished mirror, dirty tiles and a mouldy shower curtain.
#   python3 tools/packs/abandoned_bathroom/textures.py <out dir>
import sys, os, subprocess, shutil, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
here = os.path.dirname(__file__); sys.path.insert(0, os.path.join(here, '..'))
from texlib import *
from grimelib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True); clean = os.path.join(out, '_clean'); os.makedirs(clean, exist_ok=True)
subprocess.run([sys.executable, os.path.join(here, '..', 'abandoned_kitchen', 'textures.py'), out], check=True, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, os.path.join(here, '..', 'bathroom', 'textures.py'), clean], check=True, stdout=subprocess.DEVNULL)
S = lambda n, a, size=None: save(out, n, a, size)
C = lambda n: np.asarray(Image.open(f'{clean}/{n}.png').convert('RGB'), np.float32) / 255
flat = lambda rgb, size=512: np.ones((size, size, 3), np.float32) * np.array(rgb, np.float32) / 255
for n in ['TowelWhite', 'TowelSage', 'TowelGrey', 'Fabric']:
  S(f'{n}Dirty_BaseColor', grime(C(f'{n}_BaseColor') * np.array([0.96, 0.93, 0.84]), 1.2, 0.5, 1.2, (0.4, 0.34, 0.2))); shutil.copy(f'{clean}/{n}_Normal.png', f'{out}/{n}Dirty_Normal.png')
# porcelain: yellowed, rust drips running down from the taps, limescale
h = w = 1024; rp = fit(load('rusty_paint'), (h, w)); m = np.clip((rp[..., 0] - rp[..., 2] - 0.05) * 4, 0, 1)
drip = np.zeros((h, w), np.float32); r = np.random.default_rng(5)
for k in range(45):   # rust runs: each starts somewhere, runs down a random length and fades (wrapping, so the tile stays seamless)
  x, y0, L, wd = r.integers(0, w), r.integers(0, h), r.integers(60, 380), r.integers(2, 6)
  for i in range(L): drip[(y0 + i) % h, (x + np.arange(wd) + int(np.sin(i / 23 + k) * 2)) % w] = max(0.0, 1 - i / L) * (0.5 + 0.5 * r.random() ** 0.2)
drip = nd.gaussian_filter(drip, (2, 1), mode='wrap') * 1.5
base = grime(flat((236, 230, 210), 1024), 0.9, 0.7, 0.3)
S('CeramicStained_BaseColor', np.clip(base * (1 - 0.5 * np.clip(drip, 0, 1)[..., None]) + np.array([0.55, 0.3, 0.12]) * 0.5 * np.clip(drip, 0, 1)[..., None], 0, 1))
# mirror: silvering gone dark at the edges and in spots, and cracked
mir = flat((222, 226, 228), 1024); tar = mask('gf_mildew', (1024, 1024), 3, 0.65, 0.98) * 0.5 + mask('ab_peel_stain', (1024, 1024), 30, 0.65, 1.0) * 0.4
mir = mir * (1 - 0.5 * np.clip(tar, 0, 1)[..., None]); im = Image.fromarray((mir * 255).astype(np.uint8)); d = ImageDraw.Draw(im); r = np.random.default_rng(11)
for k in range(9):   # cracks spreading from one impact point
  x, y = 380.0, 560.0; a = k / 9 * np.pi * 2 + r.normal(0, 0.2)
  for s in range(40): nx, ny = x + np.cos(a) * 18, y + np.sin(a) * 18; d.line([(x, y), (nx, ny)], fill=(40, 42, 44), width=2); x, y = nx, ny; a += r.normal(0, 0.25)
for k in range(5): d.ellipse([380 - 30 - k * 22, 560 - 30 - k * 22, 380 + 30 + k * 22, 560 + 30 + k * 22], outline=(60, 62, 64), width=1)
S('MirrorCracked_BaseColor', np.asarray(im, np.float32) / 255)
# wall tiles, dirty; a mouldy shower curtain
S('TileDirty_BaseColor', grime(np.asarray(Image.open(f'{SRC}/subway_tile.png').convert('RGB'), np.float32) / 255, 1.1, 1.0, 0.6)); shutil.copy(f'{SRC}/subway_tile_normal.png', f'{out}/TileDirty_Normal.png')
S('CurtainMouldy_BaseColor', grime(flat((228, 232, 226)), 0.8, 1.2, 2.0, (0.3, 0.32, 0.2)))
shutil.rmtree(clean)
