#!/bin/bash
# Builds the whole Home Kitchen pack into dist-pack/kitchen and zips it (needs the dev server on :8123 at the repo root,
# and Blender's Python module in /tmp/bpyenv: python3 -m venv /tmp/bpyenv && /tmp/bpyenv/bin/pip install bpy).
set -e; cd "$(dirname "$0")/../../.."; K=dist-pack/kitchen; P=tools/packs/kitchen
rm -rf $K; mkdir -p $K
python3 $P/textures.py $K/Textures
node tools/packs/export.cjs kitchen $K/GLB
/tmp/bpyenv/bin/python tools/packs/convert.py $K > $K/convert.log 2>&1
NAMES=$(ls $K/GLB | sed 's/^KP_//; s/\.glb$//' | paste -sd,)
node tools/packs/shot.cjs "pack=kitchen&f=$NAMES&single=1&t=768" $K/Previews
node tools/packs/shot.cjs "pack=kitchen&f=$NAMES&cols=8&t=300" $K/Previews/_AllModels.png
node tools/packs/shot.cjs "pack=kitchen&f=BaseCabinet_80_Oak,DrawerCabinet_60_Oak,SinkCabinet_80_White,TallCabinet_60_White,Fridge,Stove,Dishwasher,Microwave,PedalBin,Saucepan&cols=5&t=360&open=1" $K/Previews/_MovingParts.png
for c in 0 1 2; do node tools/packs/heroshot.cjs kitchen "w=1920&h=1080&cam=$c" $K/Previews/_Kitchen_$c.png; done
node tools/packs/heroshot.cjs kitchen "w=1920&h=1080&cam=0&finish=White" $K/Previews/_Kitchen_White.png
cp $P/README.txt $P/LICENSE.txt $K/; rm -f $K/stats.json $K/convert.log
(cd dist-pack && rm -f HomeKitchenPack.zip && mv kitchen HomeKitchenPack && zip -qr HomeKitchenPack.zip HomeKitchenPack && mv HomeKitchenPack kitchen)
ls -la dist-pack/HomeKitchenPack.zip
