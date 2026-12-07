# Photo texture library: what's usable for the asset packs

From `assets/textures` (527 base textures, PSX-pack `px_*` left out: those can't be resold). Every pack texture is remade
from these by a pack's `textures.py` (evened, tinted, normal map). Don't use anything with a real brand, a real person,
other people's artwork, or readable real text. Status: **used** (in a pack) / **good** / **maybe** / **no** (and why).

## Wood
| texture | looks like | status |
|---|---|---|
| laminate_oak | light oak, strong grain | used: kitchen/bathroom Oak |
| g143_wood_counter | warm walnut | used: Walnut (kitchen, bathroom, bedroom) |
| ab_wood | pale pine / ash, fine straight grain | used: bedroom Ash |
| g147_pole_brown | very dark brown wood, fine grain | used: bedroom DarkWood |
| burl | burl veneer (mirrored) | used: bedroom jewellery box |
| dn_walnut | red-brown figured wood | used: living room Rosewood |
| liv_wood | dark polished wood (glare streaks) | maybe |
| slat_wood | golden figured oak | used: living room Pine (honey oak) |
| dn_rustic, dn_tan, dn_cube | honey pine, wide grain | good (cabin / rustic) |
| butcher_block, slat_wood | end-grain block, slats | good (kitchen extras) |
| wd_plank_a..d, g147_wood_plank, g144_wood_grey*, g144_wood_knot, g144_wood_bolted | old planks, weathered grey wood | good (abandoned, outdoor, pallets) |
| walnut_floor, wood_floor, b82_oak | floorboards | good (scene floors) |
| osb, ab_osb, g141_plywood, wh_ply, i4_ply | OSB / plywood | good (storage, workshop, abandoned boarding) |
| shr_redwood, tr_cedar, g145_siding_cedar | red cedar | good (outdoor) |

## Fabric, leather, soft
| texture | looks like | status |
|---|---|---|
| fb_fleece | terry / fleece | used: towels (bathroom) |
| fb_cotton | plain cotton | used: bedroom sheets |
| b82_canvasgrey, b82_canvasblue | linen / canvas weave | used: bedroom duvet, curtains |
| fb_knit | knit jersey | used: bedroom knit blanket |
| b82_chenille | chenille | used: bedroom bedspread |
| fb_velour | velour | used: bedroom upholstered headboard, stool seat |
| fb_plaid_red, fb_plaid_navy | tartan | used: bedroom throw, clothes |
| fb_denim | denim | used: bedroom clothes |
| op_tan | plain tan leather | used: bedroom suitcase (Leather) |
| op_leather | quilted / tufted leather | good (upholstery; the quilting shows) |
| sn_chevron | woven chevron rug | used: bedroom rug |
| dn_carpet | carpet with a weave | used: bedroom round rug |
| liv_shade | fabric lampshade | used: bedroom lamps |
| door_mat, g138_floor_backroom | coir mat, carpet tile | good |
| i3_cloth, shr_bib, m48_rose | printed fabrics | maybe (busy) |

## Metal, plastic, stone, glass
| texture | looks like | status |
|---|---|---|
| g143_steel_scratched | steel | used: BrushedSteel |
| b80_blackplastic | black plastic | used: BlackPlastic |
| i7_brass | brushed brass | used: bedroom brass |
| b85_bronze | dark bronze | good (lamps, handles) |
| um_marble | white marble | used: kitchen worktops |
| b82_quartz, g145_counter_fleck*, terrazzo, b85_zinc | stone / terrazzo worktops | good (bathroom, café) |
| gf_galv, g132_galv_streaked, b85_zinc | galvanised | good (street, workshop) |
| g144_corten*, g132_rustpaint, b84_rust, b82_rust, rusty_paint, g141_rust_roof | rust | good (abandoned, industrial) |
| b82_blueplastic, b85_blueplastic, store_crate_* | plastic, crates | good (store, storage) |
| g131_mat, tactile_plate, b86_greentread, b82_tread_* | rubber mats, treadplate | good (workshop, street) |

## Walls, floors, tiles (scene backdrops, and abandoned variants)
| texture | status |
|---|---|
| subway_tile, b86_walltile, b86_floortile, wall_gray_tile, em_tile, rs_tile, triangle_tile, g147_tile_black | used in store scenes; good for bathroom / café |
| kc_paint, st_paint, wp_teal, vinyl_green, th_plaster, g143_plaster, i5_plaster | good (walls; WhitePaint is from kc_paint) |
| ab_peel*, ab_ceil*, ab_stucco, ab_tan_*, ab_particle*, ab_chip_metal, g137_grime_wall, gf_mildew, i3_soot, wd_crackle* | good (abandoned variants: peeling paint, stains, mould) |
| bricks (ba_brick, cy_brick, hs_*, i4_brick_*, wall_red_brick, sg_*), concrete, pavers, asphalt | good (street pack, scene floors) |

## Not for packs
- Anything with readable signs, brands or people: airlie_sign, apt_name_stone, liquor_face, tire_*, parking_sign, rental_sign_face,
  two_rivers_face, poster, news_box_logo, np_*, rv_*, kc_*/kv_*/kt_* (vehicles), cb_*, st_front/hood, tr_front, mailboxes, no_trespassing.
- canvas_*, art_*, i5_mural, liv_painting, g145_drawing_*: artwork by people in the photos (not ours to sell). Picture frames in packs get
  procedurally drawn art instead.
- food_*, i3_/i4_ food, soup_*: photographed food. Possible later for a food-props pack, but check each photo first.
- Ground, bark, leaves, plants, sky: fine to use, but organic models don't suit the code-built style.

## Also used by the living room pack
op_leather (QuiltedLeather, chesterfield), b82_chenille (ChenilleGrey), fb_velour (VelourMustard), b82_canvasblue (LinenBlue),
fb_knit (KnitCharcoal speaker grille), door_mat (Coir), i3_cloth (RugPattern), ba_brick (Brick), bark_oak (Bark), g144_endgrain (EndGrain).

## Used by the abandoned kitchen pack
Grime layers: ab_peel_stain (water stains), g137_grime_wall (smeared into drips), gf_mildew + i3_soot (mould), ab_particle / ab_particle2
(dust, fine dirt), ab_peel_chip (peeling paint), rusty_paint (where rust goes) + b84_rust (rust colour).
Debris: ab_stucco (plaster), ab_ceil (ceiling tile), osb, wd_plank_a, g132_galv_streaked, gs_card. Store scene: ab_tile, ab_peel_stain.

## Winter (tools/tex_winter.py, photos/winter)
wt_frost_pavement, wt_frost_concrete, wt_salted_concrete, wt_slush_asphalt, wt_ice_sheet (ground, with normals); wt_snow_fine,
wt_snow_needles, wt_snow_pine (snow cover, snowy boughs). good. (w7, snow on a red sign: only a thin strip of red, not used.)
More winter / outdoor (tools/tex_winter.py): snow with stubble / rocks / grass / leaves (wt_snow_stubble, wt_snow_rocks, wt_snow_grass_rock,
wt_snow_grass_mix, wt_snow_grass_leaves, wt_snow_mud_grass), dry and matted grass (wt_dry_grass_ice, wt_dry_grass_snow, wt_matted_grass,
wt_matted_grass2, wt_park_ground), concrete (wt_sidewalk, wt_frost_lines, wt_frost_prints), bark (wt_bark_cottonwood, wt_bark_snowy),
water (wt_duckweed, wt_leaf_puddle, wt_murky_water), sandstone (wt_sandstone_slab, wt_sandstone_layers, wt_sandstone_ledge),
wt_pine_dieback, wt_cedar_rail (long strip), wt_grid_wall (wire grid over stucco, tiles on whole cells), wt_frosted_glass,
wt_blue_plastic, wt_splat (decal with alpha). Harshly sunlit / mostly-shadow photos were skipped where an evenly lit one covered the look.
Detail decals (tools/tex_decals.py, RGBA cut-outs to scatter over ground textures, not to tile): wt_decal_mud_1..5, wt_decal_rock_1..5,
wt_decal_stubble_1..5, wt_decal_grassclump_1, wt_decal_iceplate_1, wt_decal_frost_1..4, wt_decal_pinedead_1..2.
Decals from the grime folder: wt_decal_paintchip_1..8 (chipped paint, for painted metal / walls), wt_decal_stain_1..3 and
wt_decal_stainb_1..4 (stain colour only, alpha by darkness: work on any surface). Scanned and not used: art-* (other people's
art), stickers / signs with readable text, burl / crackle / orange-peel / planks (even surfaces: already tiling textures).

## Decals batch 2 (scanned photos/trail, utility, batch84, batch85, batch86)
- leafdirt_1-2, leafgrav_1-2: fallen leaves on dirt / gravel (utility photos)
- peelrust_1-2: peeling paint + rust on yellow bollard; treadchip_1-2: pink paint flakes on green tread plate
