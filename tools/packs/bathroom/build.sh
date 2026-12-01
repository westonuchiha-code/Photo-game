#!/bin/bash
# Builds the whole Bathroom pack into dist-pack/bathroom and zips it (needs the dev server on :8123 at the repo root,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/bathroom; P=tools/packs/bathroom
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs bathroom $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^BP_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=bathroom&prefix=BP_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=bathroom&prefix=BP_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=bathroom&prefix=BP_&f=Toilet,Vanity_60_Oak,Vanity_80_White,MirrorCabinet,WashingMachine,ShowerEnclosure,LaundryBasket,BathScreen&cols=4&t=400&open=1" $K/Previews/_MovingParts.png
node tools/packs/heroshot.cjs bathroom "w=1920&h=1080&scene=1" $K/Previews/_Bathroom_1.png
node tools/packs/heroshot.cjs bathroom "w=1920&h=1080&scene=1&finish=White" $K/Previews/_Bathroom_1_White.png
node tools/packs/heroshot.cjs bathroom "w=1920&h=1080&scene=2" $K/Previews/_Bathroom_2.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f BathroomPack.zip && mv bathroom BathroomPack && zip -qr BathroomPack.zip BathroomPack && mv BathroomPack bathroom)
ls -la dist-pack/BathroomPack.zip
