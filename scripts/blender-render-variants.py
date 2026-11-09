import bpy, os
scene=bpy.data.scenes['AHA — Subsea Look Development']
bpy.context.window.scene=scene
root=r'D:\Github\portofolio\artifacts\subsea-lookdev'
scene.camera=bpy.data.objects['CAM / Mobile composition']
scene.render.resolution_x=780
scene.render.resolution_y=1000
scene.render.filepath=os.path.join(root,'mobile.png')
bpy.ops.render.render(write_still=True)
scene.camera=bpy.data.objects['CAM / ROV detail']
scene.render.resolution_x=1100
scene.render.resolution_y=850
scene.render.filepath=os.path.join(root,'rov-detail.png')
bpy.ops.render.render(write_still=True)
