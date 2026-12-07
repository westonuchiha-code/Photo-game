# Photo-game: notes for Claude

This repo builds textures and 3D models (from the owner's photos and doodles) for this game and future games.
Don't place new things in the game world unless asked. Keep token use low when processing photos.

## Turning photos into textures
- Even, all-over surfaces (snow, concrete, sandstone, grass, bark, water, grids, panels): seamless tiling textures
  (tools/tex_winter.py style: crop, seamless_vp, normal map). Repeats are fine on these; a grid is meant to repeat.
- Distinct standout things (mud clumps, rocks, grass tufts, frost or snow patches, dead patches, leaves, stains, splats):
  DON'T tile them. Cut each one out as a detail decal with soft alpha (tools/tex_decals.py), several variants per photo,
  so they can be scattered over the ground textures without repeating. Use this technique whenever a photo is mostly
  one-off features rather than an even surface; a photo can give both a tiling texture and decals.
- Skip harsh-sunlit or mostly-shadow photos when an evenly lit one covers the same look.
- Record new textures in tools/packs/TEXTURES.md and notes in POLISH_NOTES.md.

## Tokens
Never run a job that will use a lot of tokens (long upload loops, mass retries, big scans) without first saying the rough
cost and getting a yes. If something turns out bigger than expected partway, stop and ask.
