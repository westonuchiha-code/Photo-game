# Bathroom pack textures: the kitchen pack's set (oak, steel, black plastic, white paint...) plus towels from the fleece photo.
#   python3 tools/packs/bathroom/textures.py <out dir>
import sys, os, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
out = sys.argv[1]; here = os.path.dirname(__file__)
subprocess.run([sys.executable, os.path.join(here, '..', 'kitchen', 'textures.py'), out], check=True, stdout=subprocess.DEVNULL)
a = np.asarray(Image.open('assets/textures/fb_fleece.png').convert('RGB'), np.float32) / 255
l = a @ np.array([0.299, 0.587, 0.114], np.float32); l = l - nd.gaussian_filter(l, 3, mode='wrap'); l = l / (l.std() + 1e-6)
def save(n, arr): Image.fromarray((np.clip(arr, 0, 1) * 255 + 0.5).astype(np.uint8)).save(f'{out}/{n}.png', optimize=True); print(n)
for name, rgb in [('TowelWhite', (238, 236, 230)), ('TowelSage', (150, 168, 140)), ('TowelGrey', (120, 122, 126)), ('Fabric', (196, 190, 180))]:
  save(f'{name}_BaseColor', np.array(rgb, np.float32)[None, None] / 255 + l[..., None] * 0.05)
h = nd.gaussian_filter(l, 0.8, mode='wrap'); gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
n = np.stack([-gx * 0.35, gy * 0.35, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
for name in ('TowelWhite', 'TowelSage', 'TowelGrey', 'Fabric'): save(f'{name}_Normal', n * 0.5 + 0.5)
