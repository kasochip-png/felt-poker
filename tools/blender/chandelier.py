"""The entrance chandelier, from the free CC0 scan Chandelier_03 (polyhaven.com): split into Gold, Glass and Flame so the game's own materials go on it, no pictures.
   python3 chandelier.py SCANS OUT -> chandelier-raw.glb, 1 unit wide, hanging down from y = 0"""
import bpy,sys,math
import numpy as np
SRC,OUT=sys.argv[1:3]; bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=SRC+'/Chandelier_03/m.gltf'); o=bpy.context.selected_objects[0]
o.data.transform(o.matrix_world); o.parent=None; o.matrix_world.identity(); me=o.data
im=[n.image for n in me.materials[0].node_tree.nodes if n.type=='TEX_IMAGE' and n.image.colorspace_settings.name=='sRGB'][0]; W,H=im.size; px=np.array(im.pixels[:]).reshape(H,W,4); uv=me.uv_layers[0].data
P=[v.co for v in me.vertices]; lo=[min(p[i] for p in P) for i in range(3)]; hi=[max(p[i] for p in P) for i in range(3)]; w=max(hi[0]-lo[0],hi[1]-lo[1]); c=[(a+b)/2 for a,b in zip(lo,hi)]
K=[]
for p in me.polygons:
    if p.material_index: K.append(1); continue
    u=sum(uv[i].uv[0] for i in p.loop_indices)/len(p.loop_indices); v=sum(uv[i].uv[1] for i in p.loop_indices)/len(p.loop_indices); q=px[int(v%1*H)%H,int(u%1*W)%W]
    K.append(2 if min(q[:3])>.5 and max(q[:3])-min(q[:3])<.12 else 3 if max(q[:3])<.12 else 0)
for v in me.vertices: v.co=((v.co.x-c[0])/w,(v.co.y-c[1])/w,(v.co.z-hi[2])/w)
me.materials.clear(); 
for n in range(4): me.materials.append(bpy.data.materials.new(('Gold','Glass','Flame','Cord')[n]))
me.polygons.foreach_set('material_index',K); bpy.context.view_layer.objects.active=o; o.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.separate(type='MATERIAL'); bpy.ops.object.mode_set(mode='OBJECT')
for q in list(bpy.context.selected_objects):
    n=q.data.materials[0].name; q.name=n; bpy.ops.object.select_all(action='DESELECT'); q.select_set(True); bpy.context.view_layer.objects.active=q
    for kind,k in (('WELD',dict(merge_threshold=.00003)),('DECIMATE',dict(ratio=min(1,dict(Gold=8000,Glass=2600,Flame=1700,Cord=300)[n]/len(q.data.polygons))))):
        m=q.modifiers.new('m',kind); [setattr(m,a,b) for a,b in k.items()]; bpy.ops.object.modifier_apply(modifier='m')
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(45)); 
    while q.data.uv_layers: q.data.uv_layers.remove(q.data.uv_layers[0])
    B=[q.matrix_world@v.co for v in q.data.vertices]; print(n,len(q.data.polygons),[round(min(b[i] for b in B),3) for i in range(3)],[round(max(b[i] for b in B),3) for i in range(3)])
bpy.ops.object.select_all(action='SELECT'); bpy.ops.export_scene.gltf(filepath=OUT+'/chandelier-raw.glb',use_selection=True,export_yup=True,export_apply=True,export_materials='NONE')
