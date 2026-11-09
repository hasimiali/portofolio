import bpy, math, random, os
from mathutils import Vector

ROOT = r'D:\Github\portofolio\artifacts\subsea-lookdev'
os.makedirs(ROOT, exist_ok=True)
scene = bpy.data.scenes.new('AHA — Subsea Look Development')
bpy.context.window.scene = scene

def enum(owner, prop, preferred):
    values = [i.identifier for i in owner.bl_rna.properties[prop].enum_items]
    return next((v for v in preferred if v in values), values[0])

def material(name, color, metal=0, rough=.5, emission=None):
    m = bpy.data.materials.new(name); m.use_nodes = True
    p = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Metallic'].default_value = metal
    p.inputs['Roughness'].default_value = rough
    if emission:
        p.inputs['Emission Color'].default_value = (*color, 1)
        p.inputs['Emission Strength'].default_value = emission
    return m

steel = material('01 / Brushed titanium', (.25,.34,.35), .78, .3)
dark = material('02 / Graphite polymer', (.018,.034,.04), .2, .36)
yellow = material('03 / Ochre buoyancy shell', (.62,.38,.065), .18, .35)
ivory = material('04 / Off-white syntactic foam', (.61,.66,.56), .12, .52)
rubber = material('05 / Cable jacket', (.018,.024,.024), .05, .75)
teal = material('06 / Anodized instrument case', (.07,.17,.18), .65, .32)
light = material('07 / Warm instrument light', (.69,.87,.62), emission=4)
screen = material('08 / Phosphor markings', (.27,.65,.5), emission=1.4)
glass = material('09 / Camera glass', (.012,.055,.073), .75, .1)
sand = material('10 / Silt', (.045,.085,.075), .05, .94)

def finish(o,name,mat):
    o.name=name; o.data.materials.append(mat)
    return o

def box(name, loc, size, mat, bevel=.02):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o=finish(bpy.context.object,name,mat); o.scale=size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod=o.modifiers.new('Manufactured edge radii','BEVEL'); mod.width=bevel; mod.segments=3
        mod=o.modifiers.new('Weighted surface normals','WEIGHTED_NORMAL')
    return o

def cyl(name,a,b,r,mat,vertices=32):
    a,b=Vector(a),Vector(b); d=b-a
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=r, depth=d.length, location=(a+b)/2)
    o=finish(bpy.context.object,name,mat); o.rotation_euler=d.to_track_quat('Z','Y').to_euler()
    mod=o.modifiers.new('Machined edge','BEVEL'); mod.width=min(.01,r*.15); mod.segments=2
    for p in o.data.polygons:p.use_smooth=True
    return o

def sphere(name,loc,size,mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,location=loc)
    o=finish(bpy.context.object,name,mat);o.scale=size
    for p in o.data.polygons:p.use_smooth=True
    return o

def cable(name,points,r,mat):
    curve=bpy.data.curves.new(name,'CURVE');curve.dimensions=enum(curve,'dimensions',['3D']);curve.bevel_depth=r;curve.bevel_resolution=3
    spl=curve.splines.new(enum(bpy.types.Spline,'type',['BEZIER']));spl.bezier_points.add(len(points)-1)
    for p,co in zip(spl.bezier_points,points):
        p.co=co;p.handle_left_type=enum(p,'handle_left_type',['AUTO']);p.handle_right_type=enum(p,'handle_right_type',['AUTO'])
    o=bpy.data.objects.new(name,curve);scene.collection.objects.link(o);curve.materials.append(mat);return o

def text(name,body,loc,size,mat):
    cu=bpy.data.curves.new(name,'FONT');cu.body=body;cu.size=size;cu.extrude=.0005
    o=bpy.data.objects.new(name,cu);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);cu.materials.append(mat);return o

def bolt(name,x,y,z):
    cyl(name,(x,y,z-.006),(x,y,z+.008),.018,steel,6)

# Station: low open structural skid, no exposed household electronics.
sx=2.0
box('STATION / Deck',(sx,.4,1.18),(3.35,1.6,.12),steel,.035)
box('STATION / Deck rubber inset',(sx,.4,1.249),(3.06,1.32,.025),dark,.015)
for x in [sx-1.45,sx+1.45]:
    for y in [-.22,1.02]:
        box('STATION / Welded leg',(x,y,.64),(.08,.08,1.02),steel,.012)
        box('STATION / Broad seabed foot',(x,y,.11),(.34,.31,.07),dark)
        bolt('STATION / Deck fastener',x,y,1.25)
    box('STATION / Lower side brace',(x,.4,.34),(.07,1.27,.07),steel,.008)
for y in [-.22,1.02]:box('STATION / Lower crossmember',(sx,y,.34),(2.9,.07,.07),steel,.008)
box('STATION / Shelf',(sx,.4,.37),(2.87,1.24,.035),teal,.01)
for x in [sx-.7,sx+.7]:
    box('STATION / Ballast case',(x,.45,.53),(.88,.65,.27),dark,.04)
    for offset in [-.28,.28]:box('STATION / Case strap',(x+offset,.45,.675),(.045,.66,.012),steel,.003)

# Sealed display with recessed face, compression gasket and bolted bezel.
box('STATION / Display pedestal',(sx-.65,.82,1.42),(.12,.15,.35),steel)
box('STATION / Pressure display enclosure',(sx-.65,.77,1.99),(1.48,.25,.94),teal,.06)
box('STATION / Display gasket',(sx-.65,.63,1.99),(1.38,.025,.84),rubber,.04)
box('STATION / Display bezel',(sx-.65,.605,1.99),(1.3,.035,.76),steel,.035)
box('STATION / Protected glass',(sx-.65,.58,1.99),(1.15,.015,.61),glass,.02)
for x in [sx-1.27,sx-.03]:
    for z in [1.68,2.3]:cyl('STATION / Bezel screw',(x,.565,z),(x,.59,z),.017,steel,6)
text('STATION / Screen header','A.H.A. / SUBSEA SYSTEMS',(sx-1.15,.565,2.18),.045,screen)
for i,w in enumerate([.66,.42,.79,.54,.61]):box('STATION / Screen code line',(sx-1.1+w/2,.56,2.07-i*.065),(w,.005,.009),screen,.002)
text('STATION / Engraved display ID','SEALED INSTRUMENT / 01',(sx-1.2,.565,1.665),.025,ivory)

# Watertight signal instrument, heat sinks and physical controls.
box('STATION / Analyzer',(sx+.88,.6,1.55),(1.03,.7,.49),teal,.045)
box('STATION / Analyzer faceplate',(sx+.88,.235,1.55),(.94,.035,.4),steel)
box('STATION / Analyzer glass',(sx+.72,.21,1.56),(.51,.012,.27),glass,.015)
wave=[]
for i in range(41):
    x=i/40;wave.append((sx+.49+x*.45,.198,1.56+math.sin(x*math.pi*3)*.065))
cable('STATION / Signal trace',wave,.004,screen)
for z in [1.45,1.64]:
    cyl('STATION / Knurled dial',(sx+1.17,.17,z),(sx+1.17,.225,z),.05,dark)
    for i in range(16):
        t=i*math.tau/16;cyl('STATION / Dial knurl',(sx+1.17+math.cos(t)*.05,.17,z+math.sin(t)*.05),(sx+1.17+math.cos(t)*.05,.21,z+math.sin(t)*.05),.003,steel,8)
for i in range(9):box('STATION / Heatsink fin',(sx+.48+i*.09,.65,1.81),(.022,.45,.055),dark,.004)
text('STATION / Analyzer engraving','SIGNAL / 02',(sx+.48,.195,1.39),.026,dark)

# Sealed embedded controller pod, connector tails and protective cable routing.
box('STATION / Controller enclosure',(sx+.62,-.08,1.34),(.72,.37,.16),dark,.035)
box('STATION / Controller lid',(sx+.62,-.08,1.43),(.68,.33,.025),teal,.02)
for x in [sx+.34,sx+.9]:
    for y in [-.2,.04]:bolt('STATION / Controller lid screw',x,y,1.45)
for x in [sx+.44,sx+.61,sx+.78]:
    cyl('STATION / Wet-mate connector',(x,.1,1.34),(x,.19,1.34),.035,steel)
    cable('STATION / Harness',[(x,.19,1.34),(x,.25,1.28),(x+.2,.37,1.28),(sx+1.46,.52,1.28)],.012,rubber)
box('STATION / Service label',(sx-1.12,-.15,1.27),(.72,.22,.016),yellow,.007)
label=text('STATION / Service plate text','AHA / FIELD STATION',(sx-1.44,-.21,1.282),.047,dark);label.rotation_euler=(0,0,0)

# Bent task-light support and narrow luminous panel.
cable('STATION / Task lamp arm',[(sx+1.45,.94,1.25),(sx+1.45,.94,2.52),(sx+1.35,.94,2.64),(sx+.65,.94,2.64)],.028,steel)
box('STATION / Lamp',(sx+.57,.94,2.6),(.47,.23,.065),dark)
box('STATION / Lamp diffuser',(sx+.57,.94,2.56),(.4,.18,.008),light,.008)

# ROV modeled as a separate assembly, suspended left of the station.
before=set(scene.objects)
for x in [-.72,.72]:
    for y in [-.48,.48]:
        cyl('ROV / Vertical frame',(x,y,.15),(x,y,1.02),.035,steel)
    for z in [.15,1.02]:cyl('ROV / Side rail',(x,-.48,z),(x,.48,z),.035,steel)
for y in [-.48,.48]:
    for z in [.15,1.02]:cyl('ROV / Front crossmember',(-.72,y,z),(.72,y,z),.035,steel)
for x in [-.47,.47]:
    box('ROV / Buoyancy block',(x,.02,1.12),(.4,1.18,.27),yellow,.095)
    for y in [-.33,.33]:box('ROV / Buoyancy retaining band',(x,y,1.255),(.405,.043,.01),dark,.004)
    box('ROV / Landing skid',(x,0,.04),(.075,1.23,.07),dark,.025)
    for y in [-.4,.4]:cyl('ROV / Skid bracket',(x,y,.04),(x,y,.17),.022,steel)
cyl('ROV / Pressure housing',(0,-.42,.62),(0,.5,.62),.255,teal,64)
for y in [-.4,.46]:
    cyl('ROV / End flange',(0,y-.025,.62),(0,y+.025,.62),.28,steel,64)
    for i in range(10):
        t=i*math.tau/10;cyl('ROV / Flange screw',(math.cos(t)*.24,y-.035,.62+math.sin(t)*.24),(math.cos(t)*.24,y-.055,.62+math.sin(t)*.24),.015,dark,6)
sphere('ROV / Camera dome',(0,-.45,.62),(.225,.175,.225),glass)
cyl('ROV / Camera lens',(0,-.62,.62),(0,-.645,.62),.078,dark)
cyl('ROV / Lens inner glass',(0,-.647,.62),(0,-.65,.62),.055,glass)
for x in [-.88,.88]:
    box('ROV / Thruster mount',(x*.77,.1,.56),(.24,.13,.07),steel)
    for y in [-.14,.18]:
        bpy.ops.mesh.primitive_torus_add(major_radius=.185,minor_radius=.025,major_segments=40,minor_segments=10,location=(x,y,.56),rotation=(math.pi/2,0,0))
        finish(bpy.context.object,'ROV / Thruster guard ring',dark)
    for i in range(8):
        t=i*math.tau/8;cyl('ROV / Thruster shroud rail',(x+math.cos(t)*.18,-.14,.56+math.sin(t)*.18),(x+math.cos(t)*.18,.18,.56+math.sin(t)*.18),.011,dark)
    cyl('ROV / Motor hub',(x,-.07,.56),(x,.08,.56),.055,steel)
    for i in range(3):
        t=i*math.tau/3;blade=box('ROV / Propeller blade',(x+math.cos(t)*.095,.015,.56+math.sin(t)*.095),(.18,.025,.055),yellow,.016);blade.rotation_euler[1]=-t
for x in [-.5,.5]:
    cyl('ROV / Lamp housing',(x,-.43,.53),(x,-.58,.53),.085,dark)
    cyl('ROV / Headlight lens',(x,-.58,.53),(x,-.585,.53),.066,light)
    cable('ROV / Headlight cable',[(x,-.43,.53),(x,-.2,.36),(x*.5,.2,.4),(0,.34,.62)],.013,rubber)
cable('ROV / Internal harness',[(-.7,.16,.58),(-.5,.36,.3),(0,.46,.3),(.5,.36,.3),(.7,.16,.58)],.014,rubber)
box('ROV / Forward equipment tray',(0,-.05,.24),(1.05,.67,.055),teal)
text('ROV / Identification','AHA—01',(-.6,-.493,.88),.075,ivory)
rov=bpy.data.objects.new('ROV / Assembly',None);scene.collection.objects.link(rov)
for o in set(scene.objects)-before:
    if o!=rov:o.parent=rov
rov.location=(-.15,-.6,2.25);rov.rotation_euler=(math.radians(3),math.radians(-6),math.radians(-16))
bpy.context.view_layer.update()
end=rov.matrix_world@Vector((0,.5,.7))
cable('ROV / Slack tether',[(sx+1.5,.75,1.32),(sx+1.9,1.1,1.1),(1.8,1.4,1.8),(.8,1.0,2.25),tuple(end)],.017,yellow)

# Terrain, subtle material variation instead of arbitrary floating stones.
floor=box('ENV / Silt bed',(0,0,-.04),(200,200,.08),sand,0)
p=next(n for n in sand.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
noise=sand.node_tree.nodes.new('ShaderNodeTexNoise');noise.inputs['Scale'].default_value=32
bump=sand.node_tree.nodes.new('ShaderNodeBump');bump.inputs['Strength'].default_value=.2;bump.inputs['Distance'].default_value=.045
sand.node_tree.links.new(noise.outputs['Fac'],bump.inputs['Height']);sand.node_tree.links.new(bump.outputs['Normal'],p.inputs['Normal'])
random.seed(24)
for i in range(34):
    x,y=random.uniform(-8,8),random.uniform(-1,8)
    if -.6<x<3.8 and -1<y<1.5:continue
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=1,location=(x,y,.015))
    o=finish(bpy.context.object,'ENV / Buried pebble',sand);o.scale=(random.uniform(.05,.25),random.uniform(.05,.23),random.uniform(.02,.07))

world=bpy.data.worlds.new('Subsea ambient');scene.world=world;world.use_nodes=True
bg=next(n for n in world.node_tree.nodes if n.type=='BACKGROUND');bg.inputs['Color'].default_value=(.018,.055,.075,1);bg.inputs['Strength'].default_value=.4
volume=bpy.data.materials.new('Water / Atmospheric scattering');volume.use_nodes=True;nodes=volume.node_tree.nodes;nodes.clear()
out=nodes.new('ShaderNodeOutputMaterial');v=nodes.new('ShaderNodeVolumePrincipled');v.inputs['Density'].default_value=.025;v.inputs['Color'].default_value=(.19,.39,.43,1);v.inputs['Anisotropy'].default_value=.25;volume.node_tree.links.new(v.outputs['Volume'],out.inputs['Volume'])
box('ENV / Water volume',(0,3,6),(45,45,20),volume,0)

def area(name,loc,target,power,color,size):
    d=bpy.data.lights.new(name,enum(bpy.types.Light,'type',['AREA']));d.energy=power;d.color=color;d.shape=enum(d,'shape',['DISK']);d.size=size
    o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();return o
area('LIGHT / Surface key',(-1,-2,8),(1,0,1),1700,(.63,.82,.9),5)
area('LIGHT / Soft front',(0,-5,4),(1,0,1.6),800,(.63,.79,.75),5)
area('LIGHT / Station rim',(4,3,5),(1,0,1.8),2200,(.35,.74,.66),3)
area('LIGHT / Task pool',(sx+.6,.9,2.5),(sx+.6,.4,1.2),35,(.8,.92,.65),.4)

def camera(name,loc,target,lens):
    d=bpy.data.cameras.new(name);o=bpy.data.objects.new(name,d);scene.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler();d.lens=lens;return o
desktop=camera('CAM / Desktop composition',(8,-15,7),(-1.3,.35,1.95),47)
mobile=camera('CAM / Mobile composition',(6.5,-12,6),(1.1,.1,1.8),47)
detail=camera('CAM / ROV detail',(3,-6,4),(.05,-.6,2.9),58)
scene.camera=desktop
try:scene.render.engine='CYCLES'
except TypeError:pass
if hasattr(scene,'cycles'):
    scene.cycles.samples=32;scene.cycles.use_denoising=True
scene.render.image_settings.file_format=enum(scene.render.image_settings,'file_format',['PNG'])
scene.render.resolution_x=1440;scene.render.resolution_y=900;scene.render.resolution_percentage=100
scene.render.filepath=os.path.join(ROOT,'desktop.png')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(ROOT,'AHA-Subsea-Lookdev.blend'))
print('Created separate look-development scene. Original scene retained. Objects:',len(scene.objects))
