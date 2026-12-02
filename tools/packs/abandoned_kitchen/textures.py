# Abandoned Kitchen textures: the kitchen pack's textures made filthy with the grime photos (stains, streaks, mould,
# soot, peeling paint, rust), plus grimy versions of the plain materials, and debris textures.
#   python3 tools/packs/abandoned_kitchen/textures.py <out dir>
import sys, os, subprocess, numpy as np
from PIL import Image
from scipy import ndimage as nd
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from texlib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
clean = os.path.join(out, '_clean'); os.makedirs(clean, exist_ok=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'kitchen', 'textures.py'), clean], check=True, stdout=subprocess.DEVNULL)
S = lambda n, a, size=None: save(out, n, a, size)
rng = np.random.default_rng(7)

def fit(a, shape):   # tile / resize a texture to a size (keeps it seamless: resize the whole tile)
  return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).resize((shape[1], shape[0]), Image.LANCZOS), np.float32) / 255
def mask(name, shape, sigma=0, lo=0.0, hi=1.0, invert=False):   # a 0..1 mask from a photo's luminance (dark = 1 unless invert)
  l = lum(fit(load(name), shape)); l = nd.gaussian_filter(l, sigma, mode='wrap') if sigma else l
  l = (l - np.percentile(l, 2)) / (np.percentile(l, 98) - np.percentile(l, 2) + 1e-6); l = l if invert else 1 - l
  return np.clip((l - lo) / (hi - lo), 0, 1)
def grime(a, amt=1.0, streak=1.0, mould=0.3, stain_col=(0.42, 0.33, 0.2)):
  h, w = a.shape[:2]
  st = mask('ab_peel_stain', (h, w), 40, 0.55, 0.95)                                     # soft water-stain blotches
  g = lum(fit(load('g137_grime_wall'), (h, w))); g = nd.uniform_filter1d(g, max(8, h // 5), axis=0, mode='wrap')   # smeared downwards into drips
  g = g - nd.gaussian_filter(g, (0, 20), mode='wrap'); sk = np.clip(-g * 10, 0, 1)
  t = fit(load('gf_mildew'), (h // 2, w // 2)); t = np.tile(t, (2, 2, 1))[:h, :w]           # mould: the spots at half size
  l = lum(t); ml = np.clip(((np.percentile(l, 98) - l) / (np.percentile(l, 98) - np.percentile(l, 2) + 1e-6) - 0.6) / 0.35, 0, 1) * mask('i3_soot', (h, w), 16, 0.3, 0.9)
  col = np.array(stain_col, np.float32)
  dust = mask('ab_particle2', (h, w), 30, 0.2, 1.0)                                       # a broad layer of grime and dust
  fine = lum(fit(load('ab_particle'), (h, w))); fine = np.clip((fine - nd.gaussian_filter(fine, 3, mode='wrap')) * -4, 0, 1)   # fine ground-in dirt
  a = a * (1 - 0.35 * amt * dust[..., None]) + col * 0.3 * amt * dust[..., None]
  a = a * (1 - 0.35 * amt * fine[..., None])
  a = a * (1 - 0.65 * amt * st[..., None]) + col * 0.6 * amt * st[..., None]
  a = a * (1 - 0.5 * streak * sk[..., None]) + col * 0.15 * streak * sk[..., None]
  a = a * (1 - 0.8 * mould * ml[..., None]) + np.array([0.1, 0.11, 0.07]) * 0.8 * mould * ml[..., None]
  a = (a * 0.85 + lum(a)[..., None] * 0.15) * 0.88   # drained of colour, darker
  return np.clip(a, 0, 1)
def rust(a, amt=1.0):   # rust where the rusty paint photo is rusty
  h, w = a.shape[:2]; rp = fit(load('rusty_paint'), (h, w)); m = np.clip((rp[..., 0] - rp[..., 2] - 0.05) * 4, 0, 1)
  m = nd.gaussian_filter(m, 1, mode='wrap') * amt; r = fit(even(load('b84_rust'), 40), (h, w))
  return np.clip(a * (1 - m[..., None]) + r * m[..., None], 0, 1), m
def peel(a, amt=1.0, under=(0.6, 0.57, 0.5)):   # paint chipped off to a grey-brown undercoat, using the peeling-paint photo
  h, w = a.shape[:2]; pc = nd.gaussian_filter(lum(fit(load('ab_peel_chip'), (h, w))), 2, mode='wrap'); m = np.clip((pc.mean() - pc - 0.01) * 7, 0, 1) * amt
  base = np.array(under, np.float32) * (0.8 + 0.4 * lum(fit(load('ab_particle'), (h, w))))[..., None]
  return np.clip(a * (1 - m[..., None]) + base * m[..., None], 0, 1), m
C = lambda n: np.asarray(Image.open(f'{clean}/{n}.png').convert('RGB'), np.float32) / 255
flat = lambda rgb, size=512: np.ones((size, size, 3), np.float32) * np.array(rgb, np.float32) / 255

# the kitchen textures, dirty
S('OakDirty_BaseColor', grime(C('Oak_BaseColor'), 1.3)); S('OakDirty_Normal', C('Oak_Normal'))
p, m = peel(grime(C('WhitePaint_BaseColor').repeat(4, 0).repeat(4, 1) * np.array([0.97, 0.94, 0.84]), 0.75, 0.8, 0.2, (0.5, 0.42, 0.28)), 0.8); S('PaintPeeling_BaseColor', p)
S('PaintPeeling_Normal', normal(nd.gaussian_filter(m, 1.2, mode='wrap'), 3))
S('MarbleDirty_BaseColor', grime(C('Marble_BaseColor'), 0.8, 0.6, 0.6))
r, m = rust(grime(C('BrushedSteel_BaseColor'), 0.7, 0.8, 0.3), 0.9); S('SteelRusty_BaseColor', r); S('SteelRusty_Normal', np.clip(C('BrushedSteel_Normal') * 0.6 + normal(nd.gaussian_filter(m, 1, mode='wrap'), 5) * 0.4, 0, 1))
S('BlackPlasticDirty_BaseColor', grime(C('BlackPlastic_BaseColor') * 1.3, 0.5, 0.3, 0.2, (0.35, 0.3, 0.24))); S('BlackPlasticDirty_Normal', C('BlackPlastic_Normal'))
S('WalnutDirty_BaseColor', grime(C('Walnut_BaseColor') * 1.15, 1.3)); S('WalnutDirty_Normal', C('Walnut_Normal'))
# the plain materials, given grime
S('EnamelDirty_BaseColor', rust(grime(flat((226, 216, 186), 1024), 0.8, 1.0, 0.2, (0.5, 0.42, 0.28)), 0.3)[0])
S('ChromeRusty_BaseColor', rust(grime(flat((200, 202, 205)), 0.5, 0.4, 0.2), 0.45)[0])
S('CeramicDirty_BaseColor', grime(flat((232, 224, 200)), 1.0, 0.6, 0.2))
S('LinerDirty_BaseColor', grime(flat((222, 218, 196)), 1.0, 0.6, 0.6, (0.35, 0.32, 0.18)))
S('GlassDirty_BaseColor', grime(flat((200, 205, 200)), 1.0, 1.0, 0.4))
S('OvenDirty_BaseColor', grime(flat((40, 40, 42)), 0.6, 0.4, 0.2, (0.25, 0.18, 0.1)))
# debris
a = even(load('ab_stucco'), 40); S('Plaster_BaseColor', tint(a, (196, 190, 176), 1.1)); S('Plaster_Normal', nmap(a, 5))
a = even(load('ab_ceil'), 60); S('CeilingTile_BaseColor', grime(tint(a, (214, 208, 194), 1.0), 1.0, 0.3, 0.8)); S('CeilingTile_Normal', nmap(a, 4))
a = even(load('osb'), 80); S('OSB_BaseColor', grime(keep(a, 1, 1), 0.5, 0.6, 0.3)); S('OSB_Normal', nmap(a, 3))
a = even(load('wd_plank_a'), 60); S('OldPlank_BaseColor', grime(keep(a, 0.8, 0.9), 0.5, 0.7, 0.4)); S('OldPlank_Normal', nmap(a, 4))
a = even(load('g132_galv_streaked'), 60); S('GalvRusty_BaseColor', rust(keep(a, 0.6, 1.2), 0.7)[0]); S('GalvRusty_Normal', nmap(a, 3))
a = even(load('gs_card'), 40); S('Cardboard_BaseColor', grime(tint(a, (168, 128, 86), 1.5), 0.8, 0.5, 0.4)); S('Cardboard_Normal', nmap(a, 2))
import shutil; shutil.rmtree(clean)
