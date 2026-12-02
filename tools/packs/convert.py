# GLB -> FBX + OBJ with Blender's Python module (pip install bpy).  /tmp/bpyenv/bin/python tools/packs/convert.py dist-pack/<pack>
# Textures are written once to Textures/ (named <Material>_<map>.png) and the FBX/OBJ files point to them with relative paths.
import bpy, sys, os, glob
root = os.path.abspath(sys.argv[-1]); tex_dir = os.path.join(root, 'Textures')
for sub in ('FBX', 'OBJ'): os.makedirs(os.path.join(root, sub), exist_ok=True)
ROLE = {'Base Color': 'BaseColor', 'Normal': 'Normal', 'Emission Color': 'BaseColor', 'Color': 'Normal'}
report = []
for f in sorted(glob.glob(os.path.join(root, 'GLB', '*.glb'))):
  name = os.path.splitext(os.path.basename(f))[0]
  bpy.ops.wm.read_factory_settings(use_empty=True)
  bpy.ops.import_scene.gltf(filepath=f)
  # every image: save to Textures/<Material>_<role>.png (once) and point the image there
  for m in bpy.data.materials:
    if not m.use_nodes: continue
    for n in m.node_tree.nodes:
      if n.type != 'TEX_IMAGE' or not n.image: continue
      role = 'BaseColor'
      for l in n.outputs['Color'].links:
        role = ROLE.get(l.to_socket.name, role)
        if l.to_node.type == 'NORMAL_MAP': role = 'Normal'
      out = os.path.join(tex_dir, f'{m.name}_{role}.png')
      if not os.path.exists(out): n.image.filepath_raw = out; n.image.file_format = 'PNG'; n.image.save(); n.image.filepath = out
      else:
        img = n.image; img.filepath = out; img.source = 'FILE'
        try: img.unpack(method='REMOVE')
        except Exception: pass
  objs = [o for o in bpy.data.objects if o.type == 'MESH']
  tris = sum(sum(len(p.vertices) - 2 for p in o.data.polygons) for o in objs)
  bpy.ops.export_scene.fbx(filepath=os.path.join(root, 'FBX', name + '.fbx'), path_mode='RELATIVE', embed_textures=False, apply_unit_scale=True,
                           apply_scale_options='FBX_SCALE_UNITS', axis_forward='-Z', axis_up='Y', use_mesh_modifiers=True, mesh_smooth_type='FACE', add_leaf_bones=False, bake_anim=False)
  bpy.ops.wm.obj_export(filepath=os.path.join(root, 'OBJ', name + '.obj'), path_mode='RELATIVE', export_materials=True, forward_axis='NEGATIVE_Z', up_axis='Y', apply_modifiers=True)
  report.append((name, len(objs), tris))
for r in report: print(*r)
# the OBJ exporter can write an odd relative path for an image saved in the same session: point every map at ../Textures/
import re
for m in glob.glob(os.path.join(root, 'OBJ', '*.mtl')):
  s = open(m).read(); t = re.sub(r'(map_\w+(?: -bm [\d.]+)? )\S*?([A-Za-z]+_(?:BaseColor|Normal)\.png)', r'\1../Textures/\2', s)
  if t != s: open(m, 'w').write(t)
# fail loudly if any model didn't make it (a model that stops the importer would otherwise just be missing)
n_glb, n_fbx = len(glob.glob(os.path.join(root, 'GLB', '*.glb'))), len(glob.glob(os.path.join(root, 'FBX', '*.fbx')))
if n_fbx != n_glb: print(f'CONVERT FAILED: {n_fbx} FBX for {n_glb} GLB'); sys.exit(1)
