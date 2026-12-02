LIVING ROOM PACK
================

37 living room models, textured low poly, with real-world scale (metres) and PBR materials.
Every model comes as GLB, FBX and OBJ. Made to match the Home Kitchen, Bathroom and Bedroom packs.
The textures are made from real photographs: chenille, velour, linen, knit, quilted leather, denim, coir,
a printed rug, walnut, rosewood, honey oak, ash, marble, brick, bark and end grain.

WHAT'S IN IT
------------
Seating:   Sofa_Chenille, Sofa_Velour, Sofa_Chesterfield (quilted leather, rolled arms), Loveseat_Linen,
           Armchair_Velour, Armchair_Leather, Ottoman_Knit, Beanbag
Tables:    CoffeeTable_Walnut, CoffeeTable_Marble, SideTable_Round, ConsoleTable
Storage:   TVUnit, Sideboard, DisplayCabinet (glazed, with china), FloatingShelf (with books)
Media:     TV_Flat (55"), TV_CRT, RecordPlayer, Speaker
Lights:    ArcFloorLamp, TableLamp_Ceramic
Fireplace: Fireplace (brick, walnut mantel, stone hearth), FireLogs (grate, logs, embers, flames), FireTools, LogBasket
Room:      ColumnRadiator, VenetianBlind, Rug_Coir, Rug_Pattern
Small:     Vase_Tall, Vase_Round, Candles, Cushion_Chenille, Cushion_Plaid, Cushion_Mustard, RemoteControl

Triangles: 400 to 10,000 per model (most are under 4,000).

MOVING PARTS
------------
Separate objects with their pivots in the right place, ready to animate:
  Door_*, Door_Upper_*, Door_Lower_* : hinge line, rotate on Y
  Drawer_*: slide along +Z
  Lid (RecordPlayer): hinge at the back, rotate on X

SCALE AND PIVOTS
----------------
1 unit = 1 metre.
Floor items: pivot at the bottom centre of the footprint, front facing +Z (glTF) / the front in FBX and OBJ.
  Sofas: seat height about 0.44 m. Fireplace: its back goes against the wall; FireLogs sit inside the opening.
Wall items (FloatingShelf, ColumnRadiator): pivot at the bottom centre of the BACK, so it goes on the wall.
VenetianBlind: pivot at the top centre of the back (the headrail), so it hangs from the top of a window.
ArcFloorLamp: the shade hangs 1.45 m out along +X from the base.

FILES
-----
GLB/       self-contained (textures inside). Best for Godot, Blender, three.js, Babylon, and Unity with glTFast.
FBX/       Unity, Unreal and others. Textures are referenced from ../Textures/.
OBJ/       anything else (with .mtl). Textures are referenced from ../Textures/.
Textures/  shared PNG textures (base colour and normal maps), tileable.
Previews/  a render of every model, and two furnished living rooms.

Materials are PBR (metallic / roughness). Glass and the turntable's lid use transparency; bulbs, flames, embers and
the TV's standby light use emission.
In FBX/OBJ, metalness and roughness are stored as values on the material; you may want to set metallic on
Brass, Chrome, BlackMetal and CastIron by hand in your engine if it doesn't pick that up.

LICENCE
-------
See LICENSE.txt.
