#!/bin/bash
# Builds the whole Abandoned Living Room pack into dist-pack/abandoned_living and zips it (no server needed,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/abandoned_living; P=tools/packs/abandoned_living
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs abandoned_living $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^ALR_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=abandoned_living&prefix=ALR_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=abandoned_living&prefix=ALR_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=abandoned_living&prefix=ALR_&f=Sideboard,DisplayCabinet,TVUnit,Armchair_Velour,TV_CRT,TV_Flat,CoffeeTable_Marble,FireLogs&cols=4&t=400" $K/Previews/_Broken.png
node tools/packs/heroshot.cjs abandoned_living "w=1920&h=1080&scene=1" $K/Previews/_AbandonedLivingRoom_1.png
node tools/packs/heroshot.cjs abandoned_living "w=1920&h=1080&scene=2" $K/Previews/_AbandonedLivingRoom_2.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f AbandonedLivingRoomPack.zip && mv abandoned_living AbandonedLivingRoomPack && zip -qr AbandonedLivingRoomPack.zip AbandonedLivingRoomPack && mv AbandonedLivingRoomPack abandoned_living)
ls -la dist-pack/AbandonedLivingRoomPack.zip
