# Kitchen pack textures, remade from the game's photo textures (assets/textures) so the set reads as one:
# seamless, evened out (no big blotches), tinted to the pack's palette, with normal maps.
#   python3 tools/packs/kitchen/textures.py <out dir>
import sys, os, numpy as np
from PIL import Image
from scipy import ndimage as nd

SRC = 'assets/textures'
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
load = lambda n: np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB'), dtype=np.float32) / 255
lum = lambda a: a @ np.array([0.299, 0.587, 0.114], np.float32)

def even(a, sigma):   # take out light/colour drift bigger than sigma px, keep the fine detail (wraps, so it stays seamless)
  low = np.stack([nd.gaussian_filter(a[..., c], sigma, mode='wrap') for c in range(3)], -1)
  return a - low + a.reshape(-1, 3).mean(0)

def tint(a, rgb, contrast=1.0):   # keep luminance detail, set the mean colour
  l = lum(a); l = (l - l.mean()) * contrast
  return np.clip(np.array(rgb, np.float32)[None, None, :] / 255 + l[..., None], 0, 1)

def normal(h, strength):
  gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
  n = np.stack([-gx * strength, gy * strength, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True)
  return n * 0.5 + 0.5

def save(n, a, size=None):
  im = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
  if size: im = im.resize(size, Image.LANCZOS)
  im.save(f'{out}/{n}.png', optimize=True); print(n, im.size)

# oak: the laminate oak, evened; its own normal map
oak = even(load('laminate_oak'), 60); save('Oak_BaseColor', tint(oak, (170, 128, 88), 0.8))
save('Oak_Normal', np.asarray(Image.open(f'{SRC}/laminate_oak_normal.png').convert('RGB'), np.float32) / 255)
# walnut: the wood counter, darker and warmer
wal = even(load('g143_wood_counter'), 90); save('Walnut_BaseColor', tint(wal, (98, 66, 44), 1.3), (1024, 1024))
save('Walnut_Normal', np.asarray(Image.open(f'{SRC}/g143_wood_counter_n.png').convert('RGB'), np.float32) / 255)
# white marble for worktops
mar = even(load('um_marble'), 120); save('Marble_BaseColor', tint(mar, (232, 231, 228), 1.0))
# brushed steel: the scratched steel's fine marks, smeared sideways into a brushed grain, evened, light grey
st = lum(even(load('g143_steel_scratched'), 20)); st = st - st.mean()
rng = np.random.default_rng(3); streak = nd.uniform_filter1d(rng.normal(0, 1, st.shape).astype(np.float32), 180, axis=1, mode='wrap')
streak /= streak.std(); st = st - nd.gaussian_filter(st, 6, mode='wrap'); br = nd.uniform_filter1d(st, 60, axis=1, mode='wrap') * 0.5 + streak * 0.02
save('BrushedSteel_BaseColor', np.clip(0.72 + br, 0, 1)[..., None].repeat(3, -1) * np.array([1.0, 1.01, 1.03]), (1024, 1024))
save('BrushedSteel_Normal', normal(nd.gaussian_filter(br, 1, mode='wrap'), 6), (1024, 1024))
# black plastic: the photo's fine grain, evened
bp = even(load('b80_blackplastic'), 40); save('BlackPlastic_BaseColor', tint(bp, (34, 34, 36), 0.5))
save('BlackPlastic_Normal', normal(nd.gaussian_filter(lum(bp), 1.2, mode='wrap'), 3))
# white paint (cabinet fronts, appliance enamel): the paint photo's soft texture, very faint
pt = even(load('kc_paint'), 30); save('WhitePaint_BaseColor', tint(pt, (236, 234, 228), 0.35))
