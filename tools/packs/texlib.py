# Shared helpers for the packs' textures.py: load a photo texture, even it out, tint it, make a normal map, save.
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = 'assets/textures'
def load(n): return np.asarray(Image.open(f'{SRC}/{n}.png').convert('RGB'), dtype=np.float32) / 255
def lum(a): return a @ np.array([0.299, 0.587, 0.114], np.float32)
def even(a, sigma):   # take out drift bigger than sigma px (wraps, so a seamless tile stays seamless)
  low = np.stack([nd.gaussian_filter(a[..., c], sigma, mode='wrap') for c in range(3)], -1); return a - low + a.reshape(-1, 3).mean(0)
def tint(a, rgb, contrast=1.0):   # keep the luminance detail, set the mean colour
  l = lum(a); l = (l - l.mean()) * contrast; return np.clip(np.array(rgb, np.float32)[None, None, :] / 255 + l[..., None], 0, 1)
def keep(a, sat=1.0, bright=1.0):   # keep the photo's own colours, adjust saturation and brightness
  g = lum(a)[..., None]; return np.clip((g + (a - g) * sat) * bright, 0, 1)
def normal(h, strength):
  gx = np.roll(h, -1, 1) - np.roll(h, 1, 1); gy = np.roll(h, -1, 0) - np.roll(h, 1, 0)
  n = np.stack([-gx * strength, gy * strength, np.ones_like(h)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True); return n * 0.5 + 0.5
def nmap(a, strength=3, blur=1.0): return normal(nd.gaussian_filter(lum(a), blur, mode='wrap'), strength)
def save(out, n, a, size=None):
  im = Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8))
  if size: im = im.resize(size, Image.LANCZOS)
  im.save(f'{out}/{n}.png', optimize=True); print(n, im.size)
