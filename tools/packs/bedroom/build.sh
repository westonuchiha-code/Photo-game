#!/bin/bash
# Builds the whole Bedroom pack into dist-pack/bedroom and zips it (no server needed,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/bedroom; P=tools/packs/bedroom
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs bedroom $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^BR_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=bedroom&prefix=BR_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=bedroom&prefix=BR_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=bedroom&prefix=BR_&f=Wardrobe_Walnut,ChestOfDrawers_Ash,Nightstand_Walnut,Dresser,WritingDesk,BlanketChest,JewelleryBox,Wardrobe_Ash&cols=4&t=400&open=1" $K/Previews/_MovingParts.png
node tools/packs/heroshot.cjs bedroom "w=1920&h=1080&scene=1" $K/Previews/_Bedroom_1.png
node tools/packs/heroshot.cjs bedroom "w=1920&h=1080&scene=2" $K/Previews/_Bedroom_2.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f BedroomPack.zip && mv bathroom BedroomPack && zip -qr BedroomPack.zip BedroomPack && mv BedroomPack bathroom)
ls -la dist-pack/BedroomPack.zip
