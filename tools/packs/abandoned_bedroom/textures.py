# Abandoned Bedroom textures: the abandoned bathroom's set (which includes the abandoned kitchen's), plus every bedroom
# wood and fabric made filthy with the shared grime (grimelib). Normal maps are kept from the bedroom pack.
#   python3 tools/packs/abandoned_bedroom/textures.py <out dir>
import sys, os, subprocess, shutil, glob, numpy as np
from PIL import Image
here = os.path.dirname(__file__); sys.path.insert(0, os.path.join(here, '..'))
from texlib import *
from grimelib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True); clean = os.path.join(out, '_clean'); os.makedirs(clean, exist_ok=True)
subprocess.run([sys.executable, os.path.join(here, '..', 'abandoned_bathroom', 'textures.py'), out], check=True, stdout=subprocess.DEVNULL)
subprocess.run([sys.executable, os.path.join(here, '..', 'bedroom', 'textures.py'), clean], check=True, stdout=subprocess.DEVNULL)
S = lambda n, a, size=None: save(out, n, a, size)
C = lambda n: np.asarray(Image.open(f'{clean}/{n}.png').convert('RGB'), np.float32) / 255
# how hard each gets it: woods dusty and stained; mattress and bedding badly stained; rugs trodden
AMT = {'Ash': 1.2, 'DarkWood': 1.0, 'Burl': 0.8, 'Cotton': 1.6, 'LinenWhite': 1.4, 'LinenSage': 1.3, 'LinenGrey': 1.2, 'LinenRust': 1.2, 'Knit': 1.2, 'Chenille': 1.2,
       'VelourGreen': 1.0, 'VelourPink': 1.1, 'PlaidRed': 1.0, 'PlaidNavy': 1.0, 'Denim': 1.0, 'Leather': 0.9, 'RugChevron': 1.3, 'RugWeave': 1.3, 'Shade': 1.3, 'Brass': 0.7}
for n, a in AMT.items():
  img = C(f'{n}_BaseColor'); img = img * np.array([0.97, 0.94, 0.86]) if n in ('Cotton', 'LinenWhite', 'Shade') else img
  S(f'{n}Dirty_BaseColor', grime(img, a, 0.7, 0.6 if n in ('Cotton', 'LinenWhite', 'Knit', 'Chenille') else 0.3, (0.45, 0.36, 0.2)))
for f in glob.glob(f'{clean}/*_Normal.png'):   # the bedroom's own normal maps, under their own names
  if not os.path.exists(f'{out}/{os.path.basename(f)}'): shutil.copy(f, out)
shutil.rmtree(clean)
