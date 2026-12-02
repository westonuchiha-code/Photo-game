# Living room pack textures: the bedroom set (which includes the kitchen set), plus upholstery, leather, coir, carpet,
# brick, bark and end grain from the photo library (see ../TEXTURES.md).
#   python3 tools/packs/living/textures.py <out dir>
import sys, os, subprocess
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))
from texlib import *
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), '..', 'bedroom', 'textures.py'), out], check=True, stdout=subprocess.DEVNULL)
S = lambda n, a, size=None: save(out, n, a, size)
a = even(load('dn_walnut'), 40); S('Rosewood_BaseColor', keep(a, 1.0, 0.85)); S('Rosewood_Normal', nmap(a, 2))
a = even(load('slat_wood'), 30); S('Pine_BaseColor', keep(a, 0.9, 0.95), (1024, 192)); S('Pine_Normal', nmap(a, 2), (1024, 192))
a = even(load('op_leather'), 60); S('QuiltedLeather_BaseColor', tint(a, (104, 46, 34), 1.1)); S('QuiltedLeather_Normal', nmap(a, 6, 1.5))
a = even(load('b82_chenille'), 40); S('ChenilleGrey_BaseColor', tint(a, (150, 148, 144), 0.8))
a = even(load('fb_velour'), 40); S('VelourMustard_BaseColor', tint(a, (192, 146, 52), 0.6))
a = even(load('b82_canvasblue'), 30); S('LinenBlue_BaseColor', keep(a, 0.8, 1.0)); S('LinenBlue_Normal', nmap(a, 2.5))
a = even(load('fb_knit'), 30); S('KnitCharcoal_BaseColor', tint(a, (58, 58, 60), 0.6))
a = even(load('door_mat'), 50); S('Coir_BaseColor', tint(a, (150, 112, 70), 1.2)); S('Coir_Normal', nmap(a, 5))
a = even(load('i3_cloth'), 60); S('RugPattern_BaseColor', keep(a, 0.65, 0.95)); S('RugPattern_Normal', nmap(a, 2))
a = even(load('ba_brick'), 120); S('Brick_BaseColor', keep(a, 0.9, 1.0)); S('Brick_Normal', nmap(a, 5, 1.5))
a = even(load('bark_oak'), 60); S('Bark_BaseColor', keep(a, 0.9, 0.95)); S('Bark_Normal', nmap(a, 6, 1.2))
a = even(load('g144_endgrain'), 80); S('EndGrain_BaseColor', tint(a, (172, 138, 98), 1.0))
