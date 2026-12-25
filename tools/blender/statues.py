"""Builds the hall's six statues from free CC0 scans (polyhaven.com): lighter meshes, one shared picture set per file.
   python3 statues.py SCANS OUT     SCANS holds one folder per scan with m.gltf in it (tools/blender/get.py fetches them)."""
import bpy,sys,math
from mathutils import Vector
SRC,OUT=sys.argv[1:3]
SETS={'marble':[('gothic_statue','luck',4.6,5600),('horse_statue_01','allin',4.9,4000),('marble_bust_01','roller',4.2,2600),('horse_head','dealer',4.2,2600)],
      'gold':[('lion_head','winner',2.9,6500),('bull_head','bluff',2.9,4200)]}
def run(name,items):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'; sc.cycles.use_denoising=False
    gold=name=='gold'; pics={k:bpy.data.images.new(k,1024,1024,alpha=False) for k in ('nor','col')}; pics['nor'].colorspace_settings.name='Non-Color'
    pics['nor'].generated_color=(.5,.5,1,1); pics['col'].generated_color=(.8,.6,.25,1) if gold else (.8,.78,.74,1)
    lowm=bpy.data.materials.new(name); lowm.use_nodes=True; nt=lowm.node_tree; pb=nt.nodes['Principled BSDF']; T={}
    for k,i in pics.items(): t=T[k]=nt.nodes.new('ShaderNodeTexImage'); t.image=i
    lows=[]
    for n,(scan,node,h,tris) in enumerate(items):
        bpy.ops.object.select_all(action='DESELECT'); bpy.ops.import_scene.gltf(filepath=f'{SRC}/{scan}/m.gltf'); hi=bpy.context.selected_objects[0]; hi.data.shape_keys and hi.shape_key_clear(); hi.data.transform(hi.matrix_world); hi.parent=None; hi.matrix_world.identity(); hi.data.polygons.foreach_set('material_index',[0]*len(hi.data.polygons))
        P=[v.co for v in hi.data.vertices]; lo=[min(p[i] for p in P) for i in range(3)]; up=[max(p[i] for p in P) for i in range(3)]; s=h/(up[2]-lo[2]); base=[p for p in P if p.z<lo[2]+.06*(up[2]-lo[2])]
        cx=(min(p.x for p in base)+max(p.x for p in base))/2; cy=(min(p.y for p in base)+max(p.y for p in base))/2
        for v in hi.data.vertices: v.co=((v.co.x-cx)*s+n*20,(v.co.y-cy)*s,(v.co.z-lo[2])*s)
        me=hi.data.copy(); lw=bpy.data.objects.new(node,me); sc.collection.objects.link(lw); m=lw.modifiers.new('w','WELD'); m.merge_threshold=.0004
        m=lw.modifiers.new('d','DECIMATE'); m.ratio=tris/len(me.polygons); bpy.context.view_layer.objects.active=lw; lw.select_set(True); hi.select_set(False)
        for q in ('w','d'): bpy.ops.object.modifier_apply(modifier=q)
        me=lw.data; me.materials.clear(); me.materials.append(lowm)
        while len(me.uv_layers)>1: me.uv_layers.remove(me.uv_layers[-1])
        # this statue's corner of the shared picture
        g=2; 
        for d in me.uv_layers[0].data:
            u,v=d.uv; d.uv=((u%1 if u not in (0,1) else u)*.496+.002+.5*(n%g),((v%1 if v not in (0,1) else v)*.496+.002)+.5*(n//g)) if not gold else ((u%1)*.496+.002+.5*n,(v%1)*.996+.002)
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        # the scan's own picture for shape, our own stone or gold for colour: darker and warmer in the folds
        hm=hi.data.materials[0]; ht=hm.node_tree; out=[q for q in ht.nodes if q.type=='OUTPUT_MATERIAL'][0]
        ao=ht.nodes.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value=.5*h/4; ao.samples=8
        ramp=ht.nodes.new('ShaderNodeValToRGB'); e=ramp.color_ramp.elements
        if gold: e[0].position=.15; e[0].color=(.16,.065,.012,1); e[1].position=.85; e[1].color=(.86,.58,.2,1); q=e.new(.55); q.color=(.62,.36,.09,1)
        else: e[0].position=.12; e[0].color=(.2,.15,.11,1); e[1].position=.9; e[1].color=(.84,.815,.765,1); q=e.new(.55); q.color=(.6,.55,.48,1)
        ht.links.new(ao.outputs['AO'],ramp.inputs[0]); src=ramp.outputs[0]
        nm=[q for q in ht.nodes if q.type=='NORMAL_MAP']; 
        if nm: ht.links.new(nm[0].outputs[0],ao.inputs['Normal'])
        if not gold:   # grey veins through the stone
            tc=ht.nodes.new('ShaderNodeTexCoord'); w=ht.nodes.new('ShaderNodeTexNoise'); w.inputs['Scale'].default_value=.55; w.inputs['Detail'].default_value=8; w.inputs['Distortion'].default_value=1.6; ht.links.new(tc.outputs['Object'],w.inputs['Vector'])
            r=ht.nodes.new('ShaderNodeValToRGB'); c=r.color_ramp.elements; c[0].position=.47; c[0].color=(1,1,1,1); c[1].position=.53; c[1].color=(1,1,1,1); q=c.new(.5); q.color=(.62,.62,.66,1); ht.links.new(w.outputs[0],r.inputs[0])
            mx=ht.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=.8; ht.links.new(src,mx.inputs[6]); ht.links.new(r.outputs[0],mx.inputs[7]); src=mx.outputs[2]
        em=ht.nodes.new('ShaderNodeEmission'); ht.links.new(src,em.inputs[0]); was=out.inputs[0].links[0].from_socket
        hi.select_set(True); lw.select_set(True); bpy.context.view_layer.objects.active=lw
        kw=dict(use_selected_to_active=True,cage_extrusion=.05*h/4,max_ray_distance=.12*h/4,margin=5,use_clear=False)
        nt.nodes.active=T['nor']; sc.cycles.samples=4; bpy.ops.object.bake(type='NORMAL',**kw)
        ht.links.new(em.outputs[0],out.inputs[0]); nt.nodes.active=T['col']; sc.cycles.samples=12; bpy.ops.object.bake(type='EMIT',**kw)
        bpy.data.objects.remove(hi); lows.append(lw); print(name,node,len(me.polygons),flush=True)
        for v in me.vertices: v.co.x-=n*20
    nt.links.new(T['col'].outputs[0],pb.inputs['Base Color']); q=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(T['nor'].outputs[0],q.inputs['Color']); nt.links.new(q.outputs[0],pb.inputs['Normal'])
    pb.inputs['Metallic'].default_value=1 if gold else 0; pb.inputs['Roughness'].default_value=.27 if gold else .36
    for k,i in pics.items(): i.filepath_raw=f'{OUT}/{name}-{k}.png'; i.file_format='PNG'; i.save(); i.pack()
    bpy.ops.object.select_all(action='DESELECT')
    for o in lows: o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/statues-{name}-raw.glb',use_selection=True,export_yup=True,export_apply=True)
for k in (sys.argv[3:] or SETS): run(k,SETS[k])
