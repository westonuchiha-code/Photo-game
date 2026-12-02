# Copies the asset packs' textures into the game as assets/textures/pk_<Name>.png, smaller (colour 512 px, normal maps 256 px),
# and writes src/models/pk_textures.js listing them (the phone build packs every texture named in that file).
#   python3 tools/packs/game_textures.py      (after the packs' build.sh have filled dist-pack/<pack>/Textures)
import glob, os, json
from PIL import Image
PACKS = ['kitchen', 'bathroom', 'bedroom', 'living', 'abandoned_kitchen', 'abandoned_bathroom', 'abandoned_bedroom', 'abandoned_living']
DRAWN = ('Display_', 'ClockFace_', 'ArtShapes_', 'ArtHills_', 'Newsprint_')   # made in code by the materials, not files
src = {}
for p in PACKS:
  for f in glob.glob(f'dist-pack/{p}/Textures/*.png'):
    n = os.path.basename(f)[:-4]
    if not n.startswith(DRAWN): src.setdefault(n, f)
names = []
for n, f in sorted(src.items()):
  im = Image.open(f).convert('RGB'); lim = 256 if n.endswith('_Normal') else 512; s = min(1, lim / max(im.size))
  if s < 1: im = im.resize((max(4, round(im.size[0] * s)), max(4, round(im.size[1] * s))), Image.LANCZOS)
  im.save(f'assets/textures/pk_{n}.png', optimize=True); names.append('pk_' + n)
open('src/models/pk_textures.js', 'w').write('// The asset packs\' textures in the game (tools/packs/game_textures.py writes this). The phone build packs every name listed here.\nexport const PK_TEXTURES = ' + json.dumps(names, indent=0).replace('\n', ' ') + ';\n')
print(len(names), 'textures')
