import bpy,math
from mathutils import Vector,Matrix
bpy.ops.wm.open_mainfile(filepath='/tmp/car/cars.blend'); sc=bpy.context.scene
C=dict(Body=((.6,.02,.03),0,.2),Trim=((.9,.9,.92),0,.3),Dark=((.02,.02,.025),0,.5),Seat=((.12,.05,.03),0,.6),Rim=((.8,.8,.82),1,.2),Head=((1,1,1),0,.2),Tail=((1,.02,.05),0,.3),Glass=((.7,.9,1),0,.05),Tyre=((.02,.02,.02),0,.85),Disc=((.4,.4,.4),1,.3),Cal=((.8,.6,0),0,.3))
C['Shell']=C['Body']; M={}
for k,(c,me,r) in C.items():
    m=M[k]=bpy.data.materials.new(k); m.use_nodes=True; p=m.node_tree.nodes['Principled BSDF']; p.inputs['Base Color'].default_value=(*c,1); p.inputs['Metallic'].default_value=me; p.inputs['Roughness'].default_value=r
    if k=='Body': p.inputs['Coat Weight'].default_value=1
    if k in('Head','Tail'): p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=3
    if k=='Glass': p.inputs['Alpha'].default_value=.3
O={o.name:o for o in bpy.data.objects}
for n,o in O.items(): o.data.materials.clear(); o.data.materials.append(M[n.split('_')[1]])
for i,k in enumerate(('comet','midnight','aurora')):
    for turn in(0,1):
        T=Matrix.Translation(Vector((i*2.3,turn*3.6,0)))@Matrix.Rotation((0.6 if not turn else math.pi+.6),4,'Z')
        def put(o,m): q=o.copy(); sc.collection.objects.link(q); q.matrix_world=T@m
        for n,o in O.items():
            if n.startswith(k): put(o,Matrix())
            if n.startswith('wheel%d'%i):
                for s in(-1,1):
                    for z in(.87,-.86): put(o,Matrix.Translation(Vector((s*.575,-z,.27)))@(Matrix.Rotation(math.pi if s<0 else 0,4,'Z')))
for o in O.values(): sc.collection.objects.unlink(o)
bpy.ops.mesh.primitive_plane_add(size=60); f=bpy.context.object; m=bpy.data.materials.new('f'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(.25,.25,.27,1); f.data.materials.append(m)
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.45,.5,.6,1)
for x,y,e in((-3,-5,500),(7,-3,400),(3,8,400)):
    l=bpy.data.objects.new('l',bpy.data.lights.new('l','AREA')); l.data.energy=e; l.data.size=2.5; l.location=(x,y,4); l.rotation_euler=(Vector((2.3,1.5,0))-l.location).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(l)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=62; cam.location=(2.3,-9.5,5.4); cam.rotation_euler=(Vector((2.3,1.3,.3))-cam.location).to_track_quat('-Z','Y').to_euler()
sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.samples=20; sc.render.resolution_x=1400; sc.render.resolution_y=880; sc.render.image_settings.file_format='JPEG'; sc.render.filepath='/tmp/car/shot.jpg'; bpy.ops.render.render(write_still=True)
