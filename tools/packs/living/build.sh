#!/bin/bash
# Builds the whole Living room pack into dist-pack/living and zips it (no server needed,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/living; P=tools/packs/living
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures > /dev/null
node tools/packs/export.cjs living $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
# keep only the textures the models use
python3 -c "
import glob, os, re
used = set(re.findall(r'([A-Za-z]+_(?:BaseColor|Normal)\.png)', ''.join(open(f).read() for f in glob.glob('$K/OBJ/*.mtl'))))
for f in glob.glob('$K/Textures/*.png'):
  if os.path.basename(f) not in used: os.remove(f)"
NAMES=$(ls $K/GLB | sed 's/^LR_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=living&prefix=LR_&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=living&prefix=LR_&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=living&prefix=LR_&f=Sideboard,DisplayCabinet,TVUnit,ConsoleTable,RecordPlayer&cols=4&t=400&open=1" $K/Previews/_MovingParts.png
node tools/packs/heroshot.cjs living "w=1920&h=1080&scene=1" $K/Previews/_LivingRoom_1.png
node tools/packs/heroshot.cjs living "w=1920&h=1080&scene=2" $K/Previews/_LivingRoom_2.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f LivingRoomPack.zip && mv living LivingRoomPack && zip -qr LivingRoomPack.zip LivingRoomPack && mv LivingRoomPack living)
ls -la dist-pack/LivingRoomPack.zip
