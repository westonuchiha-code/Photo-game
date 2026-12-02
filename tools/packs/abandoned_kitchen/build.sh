#!/bin/bash
# Builds the whole Abandoned Kitchen pack into dist-pack/abandoned_kitchen and zips it (no server needed,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/abandoned_kitchen; P=tools/packs/abandoned_kitchen
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs abandoned_kitchen $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^AK_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=abandoned_kitchen&prefix=AK_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=abandoned_kitchen&prefix=AK_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=abandoned_kitchen&prefix=AK_&f=BaseCabinet_60_Oak,BaseCabinet_80_White,DrawerCabinet_60_Oak,WallCabinet_80_Oak,Fridge,Stove,PedalBin,KitchenChair&cols=4&t=400" $K/Previews/_Broken.png
for c in 0 1 2; do node tools/packs/heroshot.cjs abandoned_kitchen "w=1920&h=1080&cam=$c" $K/Previews/_AbandonedKitchen_$c.png; done
node tools/packs/heroshot.cjs abandoned_kitchen "w=1920&h=1080&cam=1&finish=White" $K/Previews/_AbandonedKitchen_White.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f AbandonedKitchenPack.zip && mv abandoned_kitchen AbandonedKitchenPack && zip -qr AbandonedKitchenPack.zip AbandonedKitchenPack && mv AbandonedKitchenPack abandoned_kitchen)
ls -la dist-pack/AbandonedKitchenPack.zip
