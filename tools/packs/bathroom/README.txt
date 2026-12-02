BATHROOM PACK
=============

30 bathroom models, textured low poly, with real-world scale (metres) and PBR materials.
Every model comes as GLB, FBX and OBJ. Made to match the Home Kitchen pack (same materials and style).

WHAT'S IN IT
------------
Sanitaryware: Toilet, PedestalBasin, Vanity_60 (two doors) and Vanity_80 (two drawers) in Oak and White,
              Bathtub (built-in, with panel and taps), FreestandingBath (with floor-standing mixer),
              ShowerEnclosure (0.9 m corner, rail + rain head), BathScreen
Wall:         MirrorCabinet, RoundMirror, TowelRadiator, TowelRail, HangingTowel, ToiletRollHolder, GlassShelf, ExtractorFan
Floor:        WashingMachine, BathStool, LaundryBasket, BathroomBin, BathMat, FoldedTowels, BathroomScale, ToiletBrush
Smaller:      SoapDispenser, ToothbrushCup, ShampooBottles, SoapDish

Triangles: 300 to 5,700 per model (most are under 3,000).

MOVING PARTS
------------
Separate objects with their pivots in the right place, ready to animate:
  Door_L / Door_R (Vanity_60, MirrorCabinet), Door (ShowerEnclosure): hinge line, rotate on Y
  Drawer_1, Drawer_2 (Vanity_80), Drawer (WashingMachine detergent drawer): slide along +Z
  Door (WashingMachine): hinge on the left, rotate on Y
  Seat, Lid (Toilet), Lid (LaundryBasket): hinge at the back, rotate on X
  Screen (BathScreen): hinge at the wall, rotate on Y
  Brush (ToiletBrush) lifts out of its holder; Mixer (FreestandingBath) and Tap are separate objects.

SCALE AND PIVOTS
----------------
1 unit = 1 metre.
Floor items: pivot at the bottom centre of the footprint, front facing +Z (glTF) / the front in FBX and OBJ.
Wall items (MirrorCabinet, RoundMirror, TowelRadiator, TowelRail, ToiletRollHolder, GlassShelf, ExtractorFan, BathScreen):
  pivot at the bottom centre of the BACK, so the pivot goes on the wall.
  Typical heights: MirrorCabinet bottom at 1.2 m, TowelRadiator at 0.15-0.2 m, TowelRail at 1.1 m.
HangingTowel: the pivot is the centre of the bar it hangs over (0.07 m out from the wall on TowelRail, and on the radiator's rungs).
ShowerEnclosure: walls at the back (-Z) and left (-X); glass on the front and right.

FILES
-----
GLB/       self-contained (textures inside). Best for Godot, Blender, three.js, Babylon, and Unity with glTFast.
FBX/       Unity, Unreal and others. Textures are referenced from ../Textures/.
OBJ/       anything else (with .mtl). Textures are referenced from ../Textures/.
Textures/  shared PNG textures (base colour and normal maps), tileable.
Previews/  a render of every model, and two furnished bathrooms.

Materials are PBR (metallic / roughness). Glass, frosted glass and water use transparency; the displays use emission.
In FBX/OBJ, metalness and roughness are stored as values on the material; you may want to set metallic on
Chrome, Mirror, BrushedSteel and BlackMetal by hand in your engine if it doesn't pick that up.

LICENCE
-------
See LICENSE.txt.
