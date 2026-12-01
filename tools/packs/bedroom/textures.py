# Bedroom pack textures: the kitchen set, plus woods, fabrics, leather and brass from the photo library (see ../TEXTURES.md).
#   python3 tools/packs/bedroom/textures.py <out dir>
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from texlib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'kitchen', 'textures.py'), out], check=True, stdout=subprocess.DEVNULL)
S = lambda n, a, size=None: save(out, n, a, size)
# woods
a = even(load('ab_wood'), 60); S('Ash_BaseColor', tint(a, (196, 170, 132), 0.9)); S('Ash_Normal', nmap(a, 2))
a = even(load('g147_pole_brown'), 60); S('DarkWood_BaseColor', tint(a, (62, 44, 34), 1.2)); S('DarkWood_Normal', nmap(a, 2))
a = even(load('burl'), 80); S('Burl_BaseColor', keep(a, 1.1, 0.8))
# fabrics
a = even(load('fb_cotton'), 30); S('Cotton_BaseColor', tint(a, (238, 236, 232), 0.35)); S('Cotton_Normal', nmap(a, 2))
a = even(load('b82_canvasgrey'), 30)
for n, c in [('LinenWhite', (232, 228, 220)), ('LinenSage', (156, 170, 150)), ('LinenGrey', (128, 130, 134)), ('LinenRust', (176, 98, 70))]: S(f'{n}_BaseColor', tint(a, c, 0.6))
S('Linen_Normal', nmap(a, 2.5))
a = even(load('fb_knit'), 30); S('Knit_BaseColor', tint(a, (214, 200, 178), 0.7)); S('Knit_Normal', nmap(a, 4))
a = even(load('b82_chenille'), 40); S('Chenille_BaseColor', tint(a, (178, 160, 142), 0.8)); S('Chenille_Normal', nmap(a, 3))
a = even(load('fb_velour'), 40); S('VelourGreen_BaseColor', tint(a, (52, 82, 70), 0.6)); S('VelourPink_BaseColor', tint(a, (196, 140, 136), 0.6)); S('Velour_Normal', nmap(a, 2))
S('PlaidRed_BaseColor', keep(even(load('fb_plaid_red'), 80), 1.0, 1.15)); S('PlaidNavy_BaseColor', keep(even(load('fb_plaid_navy'), 80), 1.0, 1.1))
a = even(load('fb_denim'), 12); S('Denim_BaseColor', keep(a, 1.1, 1.4)); S('Denim_Normal', nmap(a, 3))
a = even(load('op_tan'), 30); S('Leather_BaseColor', tint(a, (120, 72, 44), 1.6)); S('Leather_Normal', nmap(a, 6, 0.8))
a = even(load('sn_chevron'), 60); S('RugChevron_BaseColor', keep(a, 0.9, 1.05)); S('RugChevron_Normal', nmap(a, 3))
a = even(load('dn_carpet'), 60); S('RugWeave_BaseColor', tint(a, (150, 120, 96), 1.0)); S('RugWeave_Normal', nmap(a, 3))
a = even(load('liv_shade'), 60); S('Shade_BaseColor', tint(a, (232, 222, 200), 0.5))
# metal
from PIL import Image
import numpy as np
b = np.asarray(Image.open(f'{out}/BrushedSteel_BaseColor.png').convert('RGB'), np.float32) / 255; S('Brass_BaseColor', tint(b, (190, 152, 92), 1.2))   # (i7_brass is a 2x2 patchwork: brass from the steel's brushed grain instead)
