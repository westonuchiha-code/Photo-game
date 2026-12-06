"""Winter textures (photos/winter/w1..w9.jpg): frost and slush on pavement, snow, salt, ice sheets, snowy pine.
Seamless tiles + normal maps where the surface has relief. Uses tex_82's seamless_vp / normal_from."""
import os, sys, numpy as np, cv2
sys.path.insert(0, os.path.dirname(__file__)); from tex_82 import crop, seamless_vp, normal_from, save
def load(n): return cv2.imread(f"photos/winter/{n}.jpg")
def nrm(a, s): h = cv2.GaussianBlur(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32) / 255, (0, 0), 1.0); return normal_from(h, s)
T = [  # name, photo, crop box, size, flatten, normal strength (0 = none)
  ("wt_frost_pavement", "w1", (0.02, 0.38, 0.98, 0.9), (1024, 1024), 6, 3),   # concrete with slushy frost patches
  ("wt_snow_fine",      "w2", (0.12, 0.08, 0.88, 0.62), (1024, 1024), 6, 2),  # fine granular snow
  ("wt_slush_asphalt",  "w3", (0.05, 0.3, 0.95, 0.85), (1024, 1024), 5, 4),   # ice and slush over asphalt, leaves
  ("wt_frost_concrete", "w4", (0.0, 0.0, 1.0, 0.55), (1024, 1024), 6, 2),     # thin frost crystals on concrete
  ("wt_salted_concrete","w5", (0.0, 0.0, 1.0, 0.6), (1024, 1024), 6, 3),      # concrete with rock-salt grains
  ("wt_ice_sheet",      "w6", (0.0, 0.05, 1.0, 0.75), (1024, 1024), 5, 4),    # cracked ice sheets on asphalt
  ("wt_snow_pine",      "w8", (0.2, 0.18, 0.95, 0.68), (1024, 1024), 5, 5),   # snow-laden fir boughs
  ("wt_snow_needles",   "w9", (0.0, 0.0, 1.0, 0.6), (1024, 1024), 6, 4),      # snow over pine needles
  ("wt_snow_stubble",   "w10", (0.0, 0.12, 1.0, 0.72), (1024, 1024), 6, 3),  # thin snow with dry grass poking through
  ("wt_snow_rocks",     "w11", (0.0, 0.2, 1.0, 0.8), (1024, 1024), 6, 4),    # snow with dark rocks and grass tufts
  ("wt_snow_grass_rock","w12", (0.0, 0.1, 1.0, 0.75), (1024, 1024), 5, 4),   # a dry grass clump and stones in snow
  ("wt_dry_grass_ice",  "w13", (0.0, 0.52, 1.0, 1.0), (1024, 1024), 5, 5),   # matted dry grass with ice scraps
  ("wt_snow_grass_mix", "w14", (0.0, 0.15, 1.0, 0.75), (1024, 1024), 5, 4),  # snow and dry grass about half and half
  ("wt_dry_grass_snow", "w15", (0.0, 0.18, 1.0, 0.68), (1024, 1024), 5, 5),  # dry grass tussock edged with snow
  ("wt_sidewalk",       "w16", (0.18, 0.05, 0.6, 0.55), (1024, 1024), 6, 2),  # clean broom-finished sidewalk concrete
  ("wt_matted_grass",   "w17", (0.0, 0.0, 1.0, 0.5), (1024, 1024), 5, 5),    # wet matted dry grass, a few dead leaves
  ("wt_matted_grass2",  "w18", (0.1, 0.35, 0.95, 0.8), (1024, 1024), 5, 5),  # the same, darker and denser
  ("wt_snow_mud_grass", "w20", (0.0, 0.2, 1.0, 0.7), (1024, 1024), 5, 4),    # thawing snow over wet mud and flattened grass
  ("wt_frost_lines",    "w21", (0.0, 0.3, 1.0, 0.85), (1024, 1024), 6, 2),   # frost-edged meltwater lines on concrete
  ("wt_frost_prints",   "w22", (0.0, 0.0, 1.0, 0.6), (1024, 1024), 6, 2),    # frosty concrete with faint footprints
  ("wt_park_ground",    "w24", (0.0, 0.66, 1.0, 1.0), (1024, 1024), 5, 4),   # park dirt, dry grass tufts, leaves, snow scraps
  ("wt_cedar_rail",     "w24", (0.13, 0.43, 0.52, 0.5), (1024, 256), 0, 2),  # a weathered cedar fence rail (long, tiles along its length)
  ("wt_bark_cottonwood","w25", (0.0, 0.0, 0.62, 1.0), (512, 1024), 5, 6),   # deep-furrowed cottonwood bark
  ("wt_bark_snowy",     "w26", (0.0, 0.0, 1.0, 1.0), (512, 1024), 5, 6),    # the same bark with snow caught in it
  ("wt_snow_grass_leaves","w27", (0.0, 0.0, 1.0, 1.0), (1024, 1024), 5, 4), # fresh snow over dry grass and fallen leaves
  ("wt_duckweed",       "w28", (0.0, 0.25, 1.0, 0.75), (1024, 1024), 5, 2),  # pond skinned with duckweed, dark water showing through
  ("wt_leaf_puddle",    "w29", (0.0, 0.2, 1.0, 0.8), (1024, 1024), 5, 2),    # shallow water over sunken leaves and twigs
  ("wt_murky_water",    "w30", (0.0, 0.1, 1.0, 0.65), (1024, 1024), 6, 0),   # murky water with drowned stems and leaves
  ("wt_sandstone_slab",  "w34", (0.0, 0.0, 1.0, 1.0), (1024, 576), 5, 5),   # grey-buff sandstone, thin cracked layers
  ("wt_sandstone_layers","w36", (0.0, 0.0, 1.0, 0.9), (1024, 576), 5, 5),   # finely bedded sandstone face
  ("wt_sandstone_ledge", "w38", (0.18, 0.15, 0.78, 0.75), (1024, 576), 5, 6), # stepped ledges of a sandstone outcrop
  ("wt_pine_dieback",   "w39", (0.0, 0.05, 1.0, 0.6), (1024, 1024), 5, 4),   # pine boughs with a rust-red dead patch and snow
  ("wt_frosted_glass",  "w40", (0.0, 0.0, 0.72, 1.0), (1024, 1024), 5, 2),   # frost spotted on a dark window pane
  ("wt_blue_plastic",   "w41", (0.0, 0.1, 1.0, 0.5), (512, 512), 14, 3),     # pebbled blue moulded plastic (portable toilet wall)
]
for name, src, box, size, flat, ns in T:
  a = seamless_vp(crop(load(src), *box), size, flat); save(name, a)
  if ns: save(name + "_n", nrm(a, ns))

# a decal (not tiled): the bird-dropping splat on concrete, cut out with alpha
a = crop(load("w23"), 0.22, 0.32, 0.72, 0.6); g = cv2.cvtColor(a, cv2.COLOR_BGR2GRAY).astype(np.float32)
m = np.clip((g - cv2.GaussianBlur(g, (0, 0), 25) - 30) / 25, 0, 1); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)); m = cv2.GaussianBlur(m, (0, 0), 1.2)
xs, ys = np.arange(a.shape[1]), np.arange(a.shape[0]); r = np.minimum(np.minimum(xs, xs[::-1])[None, :], np.minimum(ys, ys[::-1])[:, None]); m *= np.clip(r / 40, 0, 1)
save("wt_splat", np.dstack([a, (m * 255).astype(np.uint8)]))

# grid wall: black wire grid panel over beige stucco (w31). Cut on whole grid cells so it tiles exactly: 4 x 4 cells
a = load("w31")[45:1095, 40:1075]; a = cv2.resize(a, (1024, 1024), interpolation=cv2.INTER_AREA)
save("wt_grid_wall", a); save("wt_grid_wall_n", nrm(a, 4))
