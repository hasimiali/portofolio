import bpy, os
scene=bpy.data.scenes['AHA — Subsea Look Development'];bpy.context.window.scene=scene
root=r'D:\Github\portofolio\artifacts\subsea-lookdev'
volume=bpy.data.materials['Water / Atmospheric scattering']
v=next(n for n in volume.node_tree.nodes if n.type=='PRINCIPLED_VOLUME')
v.inputs['Density'].default_value=.011
v.inputs['Color'].default_value=(.09,.24,.3,1)
bpy.data.lights['LIGHT / Surface key'].energy=1100
bpy.data.lights['LIGHT / Soft front'].energy=420
bpy.data.lights['LIGHT / Station rim'].energy=1500
bg=next(n for n in scene.world.node_tree.nodes if n.type=='BACKGROUND')
bg.inputs['Color'].default_value=(.008,.023,.04,1);bg.inputs['Strength'].default_value=.22
scene.view_settings.exposure=-.45
scene.camera=bpy.data.objects['CAM / Desktop composition']
scene.render.resolution_x=1440;scene.render.resolution_y=900
scene.render.filepath=os.path.join(root,'desktop-refined.png')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'AHA-Subsea-Lookdev.blend'))
bpy.ops.render.render(write_still=True)
exec(compile(open(r'D:\Github\portofolio\scripts\blender-render-variants.py',encoding='utf-8').read(),'variants','exec'))
