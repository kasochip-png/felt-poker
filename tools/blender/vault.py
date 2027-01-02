# FELT bank vault door in Blender: Door, Hub (the wheel) and Frame, one shared picture set. python vault.py OUTDIR
# One 45 degree slice is modelled and painted, then turned round eight times, so the picture stays sharp up close. +z faces the player.
import bpy, bmesh, math, sys, os, numpy as np
from mathutils import Vector, Matrix
from PIL import Image, ImageDraw, ImageFont, ImageFilter
OUT=sys.argv[1].rstrip('/')+'/'; SZ=2048; tau=math.tau; VR=2.7
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'
def mat(name,build,bevel=.012):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N,L=nt.nodes,nt.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); tc=N.new('ShaderNodeTexCoord').outputs['Object']
    def link(v,s):
        if hasattr(v,'node'): L.new(v,s)
        elif isinstance(v,tuple): s.default_value=(*v,1)
        else: s.default_value=v
    def ma(op,a,b_=0.,c=0.):
        n=N.new('ShaderNodeMath'); n.operation=op; [link(v,i) for v,i in zip((a,b_,c),n.inputs)]; return n.outputs[0]
    def noi(x,y,z,s=1.,d=4):
        v=N.new('ShaderNodeCombineXYZ'); [link(a,i) for a,i in zip((x,y,z),v.inputs)]; n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; L.new(v.outputs[0],n.inputs['Vector']); return n.outputs[0]
    def mix(f,a,c,mode='MIX'):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode; link(f,n.inputs[0]); link(a,n.inputs[6]); link(c,n.inputs[7]); return n.outputs[2]
    sep=N.new('ShaderNodeSeparateXYZ'); L.new(tc,sep.inputs[0]); x,y,z=sep.outputs; r=ma('SQRT',ma('ADD',ma('MULTIPLY',x,x),ma('MULTIPLY',y,y)))
    cl=lambda a,lo,hi: ma('MINIMUM',ma('MAXIMUM',ma('DIVIDE',ma('SUBTRACT',a,lo),hi-lo),0.),1.)
    col,rg,met,h,dist=build(dict(N=N,L=L,tc=tc,ma=ma,noi=noi,mix=mix,x=x,y=y,z=z,r=r,th=ma('ARCTAN2',y,x),cl=cl))
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.samples=12; ao.inputs['Distance'].default_value=.22; k=ma('MULTIPLY_ADD',ma('POWER',ao.outputs['AO'],1.3),.78,.24); kk=N.new('ShaderNodeCombineColor'); [L.new(k,i) for i in kk.inputs[:3]]
    base=mix(1.,col,kk.outputs[0],'MULTIPLY'); orm=N.new('ShaderNodeCombineColor'); orm.inputs[0].default_value=1; link(ma('ADD',rg,ma('MULTIPLY',ma('SUBTRACT',1.,ao.outputs['AO']),.25)),orm.inputs[1]); link(met,orm.inputs[2])
    bv=N.new('ShaderNodeBevel'); bv.samples=8; bv.inputs['Radius'].default_value=bevel; nn=bv.outputs[0]
    if h is not None: bp=N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value=dist; link(h,bp.inputs['Height']); L.new(nn,bp.inputs['Normal']); nn=bp.outputs[0]
    L.new(nn,b.inputs['Normal']); OUTS[name]=(base,orm.outputs[0]); return m
OUTS={}
def brushed(c1,c2,rg,met=.95,turned=False):
    def f(c):
        ma=c['ma']; g=c['noi'](ma('MULTIPLY',c['r'],70.),0.,ma('MULTIPLY',c['z'],70.),1.,3); big=c['noi'](c['r'],c['z'],0.,5.,3); h=g; col=c['mix'](g,c1,c2); ro=ma('ADD',rg-.10,ma('ADD',ma('MULTIPLY',g,.14),ma('MULTIPLY',big,.10)))
        if turned:   # engine turning: rows of overlapping polished discs, as on old bank doors
            band=ma('MULTIPLY',c['cl'](c['r'],.70,.71),ma('SUBTRACT',1.,c['cl'](c['r'],1.33,1.34))); u=ma('FRACT',ma('MULTIPLY',c['th'],64/tau)); v=ma('FRACT',ma('MULTIPLY',c['r'],10.)); d=ma('SQRT',ma('ADD',ma('POWER',ma('SUBTRACT',u,.5),2.),ma('POWER',ma('SUBTRACT',v,.5),2.)))
            sw=ma('MULTIPLY',band,ma('MULTIPLY_ADD',ma('SINE',ma('MULTIPLY',d,42.)),.5,.5)); edge=ma('MULTIPLY',band,c['cl'](d,.44,.56)); col=c['mix'](ma('MULTIPLY',sw,.35),col,(.80,.82,.86)); col=c['mix'](ma('MULTIPLY',edge,.6),col,(.20,.21,.24)); ro=ma('ADD',ro,ma('MULTIPLY',edge,.2)); h=ma('ADD',g,ma('MULTIPLY',sw,.8))
        return col,ro,met,h,.0022
    return f
def dialf(c):
    ma=c['ma']; t=ma('GREATER_THAN',ma('COSINE',ma('MULTIPLY',c['th'],40.)),.80); big=ma('GREATER_THAN',ma('COSINE',ma('MULTIPLY',c['th'],8.)),.95); on=ma('MULTIPLY',ma('GREATER_THAN',c['r'],.125),ma('LESS_THAN',c['r'],.158)); on2=ma('MULTIPLY',ma('GREATER_THAN',c['r'],.095),ma('LESS_THAN',c['r'],.158))
    return c['mix'](ma('MAXIMUM',ma('MULTIPLY',t,on),ma('MULTIPLY',big,on2)),(.80,.76,.66),(.03,.025,.02)),.35,0.,None,0
W,H=1500,260
def plaquef(c):
    im=Image.new('L',(W,H),0); d=ImageDraw.Draw(im); f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',118); d.text((W/2,H/2-4),'FELT  CHIP  BANK',font=f,fill=255,anchor='mm'); d.rounded_rectangle((22,22,W-22,H-22),26,outline=255,width=9)
    a=np.asarray(im.filter(ImageFilter.GaussianBlur(1.5)),np.float32)/255; g=bpy.data.images.new('pl',W,H,float_buffer=True); g.colorspace_settings.name='Non-Color'; b=np.ones((H,W,4),np.float32); b[...,:3]=a[::-1,:,None]; g.pixels.foreach_set(b.ravel()); g.pack()
    v=c['N'].new('ShaderNodeCombineXYZ'); c['L'].new(c['ma']('MULTIPLY_ADD',c['x'],1/1.5,.5),v.inputs[0]); c['L'].new(c['ma']('MULTIPLY_ADD',c['y'],1/.26,.5),v.inputs[1]); t=c['N'].new('ShaderNodeTexImage'); t.image=g; t.extension='CLIP'; c['L'].new(v.outputs[0],t.inputs[0]); k=c['ma']('MULTIPLY',t.outputs[0],c['cl'](c['z'],.02,.03))
    return c['mix'](k,(.86,.60,.24),(.05,.03,.015)),c['ma']('MULTIPLY_ADD',k,.35,.28),c['ma']('MULTIPLY_ADD',k,-.7,.95),c['ma']('SUBTRACT',1.,k),.012
STEEL=mat('steel',brushed((.46,.48,.52),(.66,.68,.72),.40,met=.62,turned=True)); GUN=mat('gun',brushed((.13,.14,.165),(.22,.235,.27),.42)); BRASS=mat('brass',brushed((.72,.46,.16),(.90,.63,.27),.27)); RED=mat('red',lambda c:((.42,.015,.02),.4,0.,None,0)); DIAL=mat('dial',dialf); PLQ=BRASS
MI=[STEEL,GUN,BRASS,RED,DIAL]
def new(): return bmesh.new()
def turn(bm,prof,a0,a1,n,closed=False,out=False):   # out: the outline runs from the middle outwards      # prof: r, z, material of the strip that follows
    rows=[]
    for r,z,_ in prof:
        rows.append([bm.verts.new((0,0,z))]*(n+1) if r<1e-6 else [bm.verts.new((r*math.cos(a0+(a1-a0)*k/n),r*math.sin(a0+(a1-a0)*k/n),z)) for k in range(n+1)])
    if closed: rows.append(rows[0])
    for i,(a,b) in enumerate(zip(rows,rows[1:])):
        for k in range(n):
            vs=[]; [vs.append(v) for v in (a[k],a[k+1],b[k+1],b[k]) if v not in vs]
            f=bm.faces.new(vs[::-1] if out else vs); f.material_index=prof[i][2]; f.smooth=True
def cyl(bm,M,r0,r1,h,n,mi,cap=True,cap0=False,dome=0):   # along local z from 0 to h
    ring=lambda r,z:[bm.verts.new(M@Vector((r*math.cos(k*tau/n+tau/n/2),r*math.sin(k*tau/n+tau/n/2),z))) for k in range(n)]
    rs=[ring(r0,0),ring(r1,h)]
    if dome: rs.append(ring(r1*.72,h+dome*.7))
    for a,b in zip(rs,rs[1:]):
        for k in range(n): f=bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k])); f.material_index=mi; f.smooth=True
    if cap: f=bm.faces.new(rs[-1]); f.material_index=mi
    if cap0: f=bm.faces.new(rs[0][::-1]); f.material_index=mi
def box(bm,M,x0,x1,y,z0,z1,mi,taper=1):
    p=[M@Vector(v) for v in ((x0,-y,z0),(x1,-y*taper,z0),(x1,y*taper,z0),(x0,y,z0),(x0,-y*.86,z1),(x1,-y*taper*.86,z1),(x1,y*taper*.86,z1),(x0,y*.86,z1))]; v=[bm.verts.new(q) for q in p]
    for q in ((4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)): f=bm.faces.new([v[i] for i in q]); f.material_index=mi
T=Matrix.Translation; Rz=lambda a:Matrix.Rotation(a,4,'Z')
def obj(name,bm,n=1,parent='Door',M=[Matrix()]):
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces) if name in('Wheel',) else None
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); [me.materials.append(m) for m in MI]; me.set_sharp_from_angle(angle=math.radians(33)); P.append((o,parent,M)); return o
P=[]; A=tau/8; s0=-A/2
# door slice
b=new(); S,G,B=0,1,2
turn(b,[(.0,.44,S),(.60,.44,B),(.66,.40,G),(.68,.31,S),(1.36,.31,G),(1.38,.42,B),(1.42,.45,B),(1.56,.45,B),(1.60,.42,G),(1.62,.36,S),(2.00,.36,G),(2.02,.46,S),(2.06,.49,S),(2.38,.49,S),(2.42,.46,G),(2.44,.38,S),(2.62,.38,S),(2.70,.33,S),(2.70,.13,G),(2.64,.11,G),(2.64,-.05,S),(2.56,-.07,S),(2.54,-.36,S),(2.50,-.39,S),(2.26,-.39,G),(2.22,-.27,G),(.62,-.27,B),(.60,-.40,B),(.0,-.40,B)],s0,-s0,8,out=True)
for k in range(3): cyl(b,Rz((k-1)*A/3)@T((2.22,0,.488)),.082,.082,.055,6,G,dome=.022)
for k in (-1,1): cyl(b,Rz(k*A/4)@T((1.81,0,.358)),.05,.044,.03,10,B); cyl(b,Rz(k*A/4)@T((2.42,0,-.2))@Matrix.Rotation(math.pi/2,4,'Y'),.105,.105,.235,12,B,dome=.02); cyl(b,Rz(k*A/4)@T((.6,0,-.335))@Matrix.Rotation(math.pi/2,4,'Y'),.05,.05,1.64,8,S,cap=False)
box(b,Rz(s0+1e-4)@T((0,0,0)),.64,1.40,.055,.30,.385,B,1.5)
D=obj('DoorSlice',b,M=[Rz(k*A) for k in range(8)])
# dials and plate
b=new(); turn(b,[(.0,0,4),(.165,0,2),(.170,.045,2),(.20,.045,2),(.225,0,2),(.225,-.05,2)],0,tau,24,out=True); box(b,Rz(.7),-.03,.13,.014,.004,.016,3,.3); cyl(b,T((0,0,.004)),.026,.02,.02,10,3)
obj('Dial',b,M=[T((1.02*math.cos(a),1.02*math.sin(a),.335))@Rz(a-1.57+j) for a,j in ((tau/4,0),(tau*5/8,1.9),(tau*7/8,-1.1))])
b=new(); box(b,Matrix(),-.75,.75,.13,0,.035,2); obj('Plaque',b,M=[T((0,1.81,.372))])
# hinge: two strap arms and a pin with knuckles
b=new(); box(b,Matrix(),-.62,.02,.24,0,.17,0,.8)
for yy in (-.15,.15): cyl(b,T((-.42,yy*.8,.168)),.05,.05,.035,6,1,dome=.014); cyl(b,T((-.18,yy*.75,.168)),.05,.05,.035,6,1,dome=.014)
cyl(b,T((.06,.29,.03))@Matrix.Rotation(math.pi/2,4,'X'),.15,.15,.58,14,2,cap0=True)
obj('Hinge',b,M=[T((2.66,1.0,.40)),T((2.66,-1.0,.40))]); 
b=new(); cyl(b,T((0,1.42,0))@Matrix.Rotation(math.pi/2,4,'X'),.085,.085,2.84,12,1,cap0=True); obj('Pin',b,M=[T((2.72,0,.43))])
# frame slice: a stepped steel mouth set in the marble (z 0 = the marble's face)
b=new(); turn(b,[(3.36,-.02,B),(3.36,.05,B),(3.32,.09,B),(3.24,.09,G),(3.22,.13,S),(3.18,.17,S),(2.90,.17,S),(2.86,.13,G),(2.84,.03,S),(2.74,.0,S),(2.74,-.42,S)],s0,-s0,8)
for k in range(2): cyl(b,Rz((k-.5)*A/2)@T((3.04,0,.168)),.075,.075,.05,6,G,dome=.02)
obj('FrameSlice',b,parent='Frame',M=[Rz(k*A) for k in range(8)])
# the wheel: a fifth of it
b=new(); C=tau/5; n=7; m=8; rows=[]
for i in range(n+1): a=-C/2+C*i/n; rows.append([b.verts.new(((1.12+.075*math.cos(j*tau/m))*math.cos(a),(1.12+.075*math.cos(j*tau/m))*math.sin(a),.16+.075*math.sin(j*tau/m))) for j in range(m)])
for p,q in zip(rows,rows[1:]):
    for j in range(m): f=b.faces.new((p[j],q[j],q[(j+1)%m],p[(j+1)%m])); f.material_index=2; f.smooth=True
RY=Matrix.Rotation(math.pi/2,4,'Y'); cyl(b,T((.2,0,.14))@RY,.085,.055,.90,10,0,cap=False); cyl(b,T((1.16,0,.16))@RY,.062,.05,.12,10,2,cap=False); cyl(b,T((1.28,0,.16))@RY,.055,.085,.22,10,1,dome=.03)
turn(b,[(.0,.33,B),(.10,.325,B),(.17,.28,G),(.19,.24,B),(.33,.22,B),(.37,.16,B),(.37,-.30,B)],-C/2,C/2,5); cyl(b,Rz(C/2)@T((.27,0,.222)),.03,.03,.025,6,G,dome=.008)
obj('Wheel',b,parent='Hub',M=[Rz(k*C) for k in range(5)])
# unwrap every kind once
WT=dict(DoorSlice=1.15,Dial=1.6,Plaque=.5,Hinge=.8,Pin=.5,FrameSlice=.85,Wheel=1.15); K=[p[0] for p in P]; bpy.ops.object.select_all(action='DESELECT')
for o in K: o.data.uv_layers.new(name='atlas'); o.select_set(True)
bpy.context.view_layer.objects.active=K[0]; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(60),island_margin=.004); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for o in K: u=o.data.uv_layers['atlas'].data; a=np.empty(len(u)*2,np.float32); u.foreach_get('uv',a); u.foreach_set('uv',a*WT[o.name])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.007,rotate=True,scale=True); bpy.ops.object.mode_set(mode='OBJECT')
# neighbours of each slice stand beside it so the shading in the corners is right
GH=[]
for i,(o,_,M) in enumerate(P):
    o.location=(i*12,0,0)
    if len(M)>=5:
        for q in (M[1],M[-1]): g=o.copy(); sc.collection.objects.link(g); g.matrix_world=T((i*12,0,0))@q; GH.append(g)
bpy.context.view_layer.update(); bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in K]; bpy.context.view_layer.objects.active=K[0]
def bake(name,which,samples):
    im=bpy.data.images.new(name,SZ,SZ); im.colorspace_settings.name='sRGB' if name=='base' else 'Non-Color'
    for m in MI:
        nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.nodes.active=t
        if which is not None: e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(OUTS[m.name][which],e.inputs[0]); nt.links.new(e.outputs[0],next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
    sc.cycles.samples=samples; bpy.ops.object.bake(type='NORMAL' if which is None else 'EMIT',margin=14); im.filepath_raw=OUT+name+'.png'; im.file_format='PNG'; im.save(); return im
I=[bake('normal',None,8),bake('base',0,4),bake('orm',1,3)]
[bpy.data.objects.remove(g) for g in GH]
fm=bpy.data.materials.new('Vault'); fm.use_nodes=True; nt=fm.node_tree; N,L=nt.nodes,nt.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); tx=[]
for im in I: t=N.new('ShaderNodeTexImage'); t.image=im; tx.append(t.outputs[0])
nm=N.new('ShaderNodeNormalMap'); L.new(tx[0],nm.inputs['Color']); L.new(nm.outputs[0],b.inputs['Normal']); L.new(tx[1],b.inputs['Base Color']); sp=N.new('ShaderNodeSeparateColor'); L.new(tx[2],sp.inputs[0]); L.new(sp.outputs[1],b.inputs['Roughness']); L.new(sp.outputs[2],b.inputs['Metallic'])
UP=Matrix.Rotation(math.pi/2,4,'X'); bpy.ops.object.select_all(action='DESELECT'); keep=[]
for name in ('Door','Hub','Frame'):
    parts=[]
    for o,par,M in P:
        if par!=name: continue
        for q in M: c=o.copy(); c.data=o.data.copy(); sc.collection.objects.link(c); c.location=(0,0,0); c.data.transform(UP@q); c.matrix_world=Matrix(); parts.append(c)
    bpy.ops.object.select_all(action='DESELECT'); [c.select_set(True) for c in parts]; bpy.context.view_layer.objects.active=parts[0]
    if len(parts)>1: bpy.ops.object.join()
    o=parts[0]; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=2e-4); bm.to_mesh(o.data); bm.free(); o.data.set_sharp_from_angle(angle=math.radians(33)); o.name=o.data.name=name; o.data.materials.clear(); o.data.materials.append(fm); o.data.polygons.foreach_set('material_index',[0]*len(o.data.polygons)); keep.append(o); print('TRIS',name,sum(len(p.vertices)-2 for p in o.data.polygons))
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in keep]
bpy.ops.export_scene.gltf(filepath=OUT+'vault-raw.glb',export_format='GLB',use_selection=True,export_yup=True)
