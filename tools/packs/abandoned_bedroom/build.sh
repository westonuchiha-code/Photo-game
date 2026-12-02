#!/bin/bash
# Builds the whole Abandoned Bedroom pack into dist-pack/abandoned_bedroom and zips it (no server needed,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/abandoned_bedroom; P=tools/packs/abandoned_bedroom
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs abandoned_bedroom $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^ABR_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=abandoned_bedroom&prefix=ABR_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=abandoned_bedroom&prefix=ABR_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=abandoned_bedroom&prefix=ABR_&f=Wardrobe_Walnut,Wardrobe_Ash,ChestOfDrawers_Walnut,Dresser,Bed_Single_DarkWood,DeskChair,BlanketChest,CoatStand&cols=4&t=400" $K/Previews/_Broken.png
node tools/packs/heroshot.cjs abandoned_bedroom "w=1920&h=1080&scene=1" $K/Previews/_AbandonedBedroom_1.png
node tools/packs/heroshot.cjs abandoned_bedroom "w=1920&h=1080&scene=2" $K/Previews/_AbandonedBedroom_2.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f AbandonedBedroomPack.zip && mv abandoned_bedroom AbandonedBedroomPack && zip -qr AbandonedBedroomPack.zip AbandonedBedroomPack && mv AbandonedBedroomPack abandoned_bedroom)
ls -la dist-pack/AbandonedBedroomPack.zip
