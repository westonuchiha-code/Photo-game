#!/bin/bash
# Builds the whole Abandoned Bathroom pack into dist-pack/abandoned_bathroom and zips it (no server needed,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/abandoned_bathroom; P=tools/packs/abandoned_bathroom
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs abandoned_bathroom $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^AB_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=abandoned_bathroom&prefix=AB_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=abandoned_bathroom&prefix=AB_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=abandoned_bathroom&prefix=AB_&f=Toilet,Vanity_60_Oak,Vanity_80_White,MirrorCabinet,WashingMachine,LaundryBasket,BathStool,RoundMirror&cols=4&t=400" $K/Previews/_Broken.png
node tools/packs/heroshot.cjs abandoned_bathroom "w=1920&h=1080&scene=1" $K/Previews/_AbandonedBathroom_1.png
node tools/packs/heroshot.cjs abandoned_bathroom "w=1920&h=1080&scene=1&finish=White" $K/Previews/_AbandonedBathroom_1_White.png
node tools/packs/heroshot.cjs abandoned_bathroom "w=1920&h=1080&scene=2" $K/Previews/_AbandonedBathroom_2.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f AbandonedBathroomPack.zip && mv abandoned_bathroom AbandonedBathroomPack && zip -qr AbandonedBathroomPack.zip AbandonedBathroomPack && mv AbandonedBathroomPack abandoned_bathroom)
ls -la dist-pack/AbandonedBathroomPack.zip
