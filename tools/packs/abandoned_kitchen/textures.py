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

from grimelib import *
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
