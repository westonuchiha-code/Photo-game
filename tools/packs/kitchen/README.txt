HOME KITCHEN PACK
=================

43 kitchen models, textured low poly, with real-world scale (metres) and PBR materials.
Every model comes as GLB, FBX and OBJ.

WHAT'S IN IT
------------
Cabinets, in two finishes (Oak and White), with a white marble worktop on the base units:
  BaseCabinet_60, BaseCabinet_80, DrawerCabinet_60, SinkCabinet_80 (steel sink + mixer tap),
  WallCabinet_60, WallCabinet_80, TallCabinet_60 (pantry, 2.1 m)
  Worktop_60, Worktop_120 (loose worktops, e.g. over the dishwasher), WallShelf_80
Appliances: Fridge, Stove, RangeHood, Dishwasher, Microwave, Kettle, Toaster, CoffeeMaker
Furniture:  KitchenTable, KitchenChair, PendantLamp, PedalBin
Smaller:    Saucepan, FryingPan, DinnerPlate, Bowl, Mug, DrinkingGlass, CuttingBoard, ChefKnife,
            KnifeBlock, DishRack, FruitBowl, PaperTowelHolder, WallClock, SpiceRack

Triangles: 300 to 8,400 per model (most are under 3,000).

DOORS, DRAWERS AND LIDS MOVE
----------------------------
Moving parts are separate objects with their pivots in the right place, ready to animate:
  Door, Door_L, Door_R, Door_Upper, Door_Lower, Door_Freezer, Door_Fridge: hinge line, rotate on Y
  Door_Oven (Stove), Door (Dishwasher): bottom hinge, rotate on X
  Drawer, Drawer_1..3: slide along +Z
  Lid (PedalBin, Saucepan), Pedal, Lever (Toaster), Carafe (CoffeeMaker), Kettle (lift off its base)
Cabinets are hollow, with shelves and drawer boxes inside; the fridge has shelves and door bins.

SCALE AND PIVOTS
----------------
1 unit = 1 metre. Base units are 0.9 m tall at the worktop and 0.6 m deep; wall units 0.72 m tall and 0.33 m deep.
Floor items:  pivot at the bottom centre of the footprint, front facing +Z (glTF) / the front in FBX and OBJ.
Wall items (WallCabinet, WallShelf, RangeHood, WallClock, SpiceRack): pivot at the bottom centre of the BACK, so the
  pivot goes on the wall. Wall cabinets usually hang with their bottom 1.45 m above the floor.
PendantLamp: pivot at the ceiling.
Worktop: pivot at the bottom centre of the slab (put it at 0.87 m to line up with the base units).

FILES
-----
GLB/       self-contained (textures inside). Best for Godot, Blender, three.js, Babylon, and Unity with glTFast.
FBX/       Unity, Unreal and others. Textures are referenced from ../Textures/.
OBJ/       anything else (with .mtl). Textures are referenced from ../Textures/.
Textures/  shared PNG textures (base colour and normal maps, 256 to 1024 px), tileable.
Previews/  a render of every model.

Materials are PBR (metallic / roughness). Glass, the clear plastic and the oven window use transparency.
Displays (the "12:00" on the microwave, stove and dishwasher) and the pendant bulb use emission.
In FBX/OBJ, metalness and roughness are stored as values on the material; you may want to set metallic on
Chrome, BrushedSteel, Brass, BlackMetal and Filter by hand in your engine if it doesn't pick that up.

LICENCE
-------
See LICENSE.txt.
