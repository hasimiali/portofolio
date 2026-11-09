import bpy, os, json
from mathutils import Matrix

root = r'D:\Github\portofolio\public\models'
os.makedirs(root, exist_ok=True)
scene = bpy.data.scenes['AHA — Subsea Look Development']
bpy.context.window.scene = scene
report = {}
for asset, prefix, origin in [('station', 'STATION /', (2, .4, 0)), ('rov', 'ROV /', (0, 0, .65))]:
    # Propellers are separate runtime parts so only blades rotate, never guards.
    originals = [o for o in scene.objects if o.name.startswith(prefix) and o.type in {'MESH', 'CURVE', 'FONT'} and 'Slack tether' not in o.name and not (asset == 'rov' and any(part in o.name for part in ['Identification', 'Propeller blade', 'Thruster', 'Motor hub']))]
    copies = []
    assembly = bpy.data.objects.get('ROV / Assembly')
    bpy.context.view_layer.update()
    for source in originals:
        obj = source.copy()
        obj.data = source.data.copy()
        scene.collection.objects.link(obj)
        world = source.matrix_world.copy()
        obj.parent = None
        if asset == 'rov':
            world = assembly.matrix_world.inverted() @ world
        obj.matrix_world = Matrix.Translation(tuple(-v for v in origin)) @ world
        copies.append(obj)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in copies: obj.select_set(True)
    bpy.context.view_layer.objects.active = copies[0]
    bpy.ops.object.convert(target='MESH')
    copies = list(bpy.context.selected_objects)
    # Merge by material to reduce draw calls, retaining names for equipment picking.
    buckets = {}
    for obj in copies:
        category = 'structure'
        if asset == 'station':
            if any(s in obj.name.lower() for s in ['display', 'screen', 'bezel']): category = 'software'
            elif any(s in obj.name.lower() for s in ['analyzer', 'signal', 'dial', 'heatsink']): category = 'intelligence'
            elif any(s in obj.name.lower() for s in ['controller', 'connector', 'harness']): category = 'embedded'
        key = (category, obj.active_material.name if obj.active_material else 'none')
        buckets.setdefault(key, []).append(obj)
    merged = []
    for (category, material), objects in buckets.items():
        bpy.ops.object.select_all(action='DESELECT')
        for obj in objects: obj.select_set(True)
        bpy.context.view_layer.objects.active = objects[0]
        bpy.ops.object.join()
        obj = bpy.context.object
        obj.name = category + '__' + material
        merged.append(obj)
    bpy.ops.object.select_all(action='DESELECT')
    for obj in merged: obj.select_set(True)
    filepath = os.path.join(root, asset + '.glb')
    bpy.ops.export_scene.gltf(filepath=filepath, use_selection=True, use_active_scene=True, export_apply=True)
    report[asset] = {'bytes': os.path.getsize(filepath), 'meshes': len(merged), 'triangles': sum(sum(len(p.vertices)-2 for p in o.data.polygons) for o in merged)}
    for obj in merged: bpy.data.objects.remove(obj, do_unlink=True)
with open(os.path.join(root, 'export-report.json'), 'w') as f: json.dump(report, f, indent=2)
print(json.dumps(report))
