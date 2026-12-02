# Shared grime for the abandoned packs: stains, drips, mould, dust, peeling paint and rust, all built from the photo library.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from texlib import load, lum, even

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
