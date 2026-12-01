BEDROOM PACK
============

35 bedroom models, textured low poly, with real-world scale (metres) and PBR materials.
Every model comes as GLB, FBX and OBJ. Made to match the Home Kitchen and Bathroom packs.
The textures are made from real photographs: woods (walnut, ash, dark wood, burl), linen, cotton, knit,
chenille, velour, tartan, denim, leather, woven rugs and brass.

WHAT'S IN IT
------------
Beds:      Bed_Double_Walnut, Bed_Double_Ash, Bed_Upholstered (velour, buttoned headboard), Bed_Single_DarkWood
           (each made up with mattress, duvet, pillows and a throw)
Storage:   Wardrobe (Walnut, Ash; rail, hangers and clothes inside), ChestOfDrawers (Walnut, Ash), Nightstand (Walnut, Ash),
           Bookcase (filled), BlanketChest, CoatStand
Tables:    Dresser (dressing table with mirror), DressingStool, WritingDesk, DeskChair
Lights:    BedsideLamp, FloorLamp, CeilingLight
Soft:      Rug_Chevron, Rug_Round, Curtains, ThrowBlanket, Cushion_Green, Cushion_Rust
Small:     AlarmClock, BookStack, BookRow, FloorMirror, PictureFrame_Large, PictureFrame_Small (original art), Suitcase, JewelleryBox

Triangles: 500 to 10,500 per model (most are under 3,500).

MOVING PARTS
------------
Separate objects with their pivots in the right place, ready to animate:
  Door_L / Door_R (Wardrobe): hinge line, rotate on Y
  Drawer, Drawer_1..4, Drawer_L / Drawer_R: slide along +Z
  Lid (BlanketChest, JewelleryBox): hinge at the back, rotate on X
  Mirror (Dresser): tilts on X

SCALE AND PIVOTS
----------------
1 unit = 1 metre.
Floor items: pivot at the bottom centre of the footprint, front facing +Z (glTF) / the front in FBX and OBJ.
  Beds: the headboard is at -Z, the foot at +Z. Mattress top at 0.55 m. Double: 1.4 x 2.0 m mattress, upholstered: 1.6 x 2.0, single: 0.9 x 2.0.
Wall items (PictureFrame_Large, PictureFrame_Small, Curtains): pivot at the bottom centre of the BACK, so it goes on the wall.
  Curtains: the pivot is on the floor below the rod (rod at 2.4 m).
FloorMirror: pivot at its bottom front edge; it leans back against the wall.
CeilingLight: pivot at the ceiling.

FILES
-----
GLB/       self-contained (textures inside). Best for Godot, Blender, three.js, Babylon, and Unity with glTFast.
FBX/       Unity, Unreal and others. Textures are referenced from ../Textures/.
OBJ/       anything else (with .mtl). Textures are referenced from ../Textures/.
Textures/  shared PNG textures (base colour and normal maps), tileable.
Previews/  a render of every model, and two furnished bedrooms.

Materials are PBR (metallic / roughness). Glass uses transparency; the clock display and the bulbs use emission.
In FBX/OBJ, metalness and roughness are stored as values on the material; you may want to set metallic on
Brass, Chrome, Mirror and BlackMetal by hand in your engine if it doesn't pick that up.

LICENCE
-------
See LICENSE.txt.
