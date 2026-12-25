import bpy,json,math,sys
from mathutils import Vector,Euler
W,H,S,out,view=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],sys.argv[5]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; C=bpy.context
def lin(h):
    h=h.lstrip('#'); f=lambda c:c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
    return tuple(f(int(h[i:i+2],16)/255) for i in (0,2,4))+(1,)
def mat(h,r=.4,m=0,coat=0,em=0,sss=0):
    x=bpy.data.materials.new(h); x.use_nodes=True; b=x.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(h); b.inputs['Roughness'].default_value=r; b.inputs['Metallic'].default_value=m
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.08
    if em: b.inputs['Emission Color'].default_value=lin(h); b.inputs['Emission Strength'].default_value=em
    return x
def put(o,m,parent=None,smooth=True):
    if m: o.data.materials.clear(); o.data.materials.append(m)
    if smooth and o.type=='MESH':
        for p in o.data.polygons:p.use_smooth=True
    if parent:o.parent=parent
    return o
def empty(loc,rot=(0,0,0),s=1,parent=None):
    e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.location=loc; e.rotation_euler=rot; e.scale=(s,)*3; e.parent=parent; return e
def bevel(o,w,n=3):
    b=o.modifiers.new('b','BEVEL'); b.width=w; b.segments=n; b.limit_method='ANGLE'; b.harden_normals=True; return o
YEL='#2b2740'
yel=mat(YEL,.27,0,.2); ink=mat('#fbfaff',.3,0,.4); blue=mat('#ff3b24',.3,0,.5); cream=mat('#fff3d6',.35,0,.5)
# floor sweeping up into the wall
N=24; R=5; pr=[(-40,0)]+[(6+R*math.sin(i/N*math.pi/2),R-R*math.cos(i/N*math.pi/2)) for i in range(N+1)]+[(6+R,40)]
v=[];f=[]
for i,(y,z) in enumerate(pr): v+=[(-60,y,z),(60,y,z)]
for i in range(len(pr)-1): f.append((2*i,2*i+1,2*i+3,2*i+2))
me=bpy.data.meshes.new('cyc'); me.from_pydata(v,[],f); o=bpy.data.objects.new('cyc',me); sc.collection.objects.link(o); put(o,yel); me.materials.append(mat(YEL,.95))
for i,p in enumerate(me.polygons): p.material_index=0 if i==0 else 1
font=bpy.data.fonts.load('/tmp/f/anybody900x.ttf')
def text(t,width,z,depth,m,space=1.0,tall=1):
    c=bpy.data.curves.new(t,'FONT'); c.font=font; c.body=t; c.align_x='CENTER'; c.extrude=.5; c.bevel_depth=.0; c.space_character=space; c.resolution_u=10
    o=bpy.data.objects.new(t,c); sc.collection.objects.link(o); C.view_layer.update()
    k=width/o.dimensions.x; ys=[p[1] for p in o.bound_box]; 
    c.extrude=(depth/2)/k; c.bevel_depth=.035/k; c.bevel_resolution=3; c.offset=-.03/k
    o.scale=(k,k*tall,k); o.rotation_euler=(math.pi/2,0,0); o.data.materials.append(m)
    C.view_layer.update(); xs=[p[0]*k for p in o.bound_box]; ys=[p[1]*k*tall for p in o.bound_box]
    o.location=(-(min(xs)+max(xs))/2,0,z-min(ys)); return z+max(ys)-min(ys)
W0=9.4
z1=text('GAME STUDIOS',W0,0,1.9,blue,1.02)
z2=text('KASON',W0,z1+.0,1.5,ink,1.0,1.22)
print('rows',z1,z2)
# ---- FELT guest: same shapes as the game's avatar (game is y-up, z to the front)
def G(p): return (p[0],-p[2],p[1])
def sph(r,p,m,par,sc_=(1,1,1),seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=seg,ring_count=seg//2,location=G(p)); o=C.object; o.scale=(sc_[0],sc_[2],sc_[1]); return put(o,m,par)
def cap(r,l,a,b,m,par):
    a,b=Vector(G(a)),Vector(G(b)); c=bpy.data.curves.new('c','CURVE'); c.dimensions='3D'; c.bevel_depth=r; c.bevel_resolution=10; s=c.splines.new('POLY'); s.points.add(1); s.points[0].co=(*a,1); s.points[1].co=(*b,1)
    o=bpy.data.objects.new('c',c); sc.collection.objects.link(o); o.data.materials.append(m); o.parent=par
    for q in (a,b):
        bpy.ops.mesh.primitive_uv_sphere_add(radius=r,segments=32,ring_count=16,location=q); put(C.object,m,par)
def cyl(r,h,p,m,par,bv=.02,rot=None):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=h,vertices=64,location=G(p)); o=C.object; bevel(o,bv); put(o,m,par); 
    if rot:o.rotation_euler=rot
    return o
def guest(loc,rot,s,col,wave):
    g=empty(loc,rot,s); body=mat(col,.38,0,.6); wh=mat('#ffffff',.2,0,.5); bk=mat('#121212',.15,0,.5); pants=mat('#1b2036',.7); hatm=mat('#1a1722',.22,0,.8); band=mat('#d3202c',.5)
    for sx in(-1,1):
        cap(.115,0,(sx*.2,.52,0),(sx*.2,.16,0),pants,g); sph(.15,(sx*.2,.09,.06),wh,g,(.95,.62,1.4))
    u=empty(G((0,.42,0)),parent=g)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=.46,segments=96,ring_count=48); o=C.object
    for q in o.data.vertices: q.co.z+= .25 if q.co.z>=0 else -.25
    o.location=G((0,.72,0)); o.scale=(1,.92,1); put(o,body,u)
    for sx in(-1,1):
        sph(.1,(sx*.16,.98,.38),wh,u,(1,1,.6)); sph(.055,(sx*.16+.02,.985,.435),bk,u,(1,1,.6)); sph(.02,(sx*.16+.04,1.01,.47),wh,u); sph(.065,(sx*.28,.84,.33),mat('#ff8fa0',.6),u,(1,.7,.4))
    bpy.ops.mesh.primitive_torus_add(major_radius=.085,minor_radius=.018,major_segments=48,location=G((0,.87,.425)),rotation=(math.pi/2,0,0)); o=C.object
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm,geom=[q for q in bm.verts if q.co.y>.0],context='VERTS'); bm.to_mesh(o.data); put(o,bk,u)
    cyl(.5,.04,(0,1.3,0),hatm,u); cyl(.3,.5,(0,1.56,0),hatm,u,.03); cyl(.306,.09,(0,1.38,0),band,u,.005)
    for sx in(-1,1): sph(.09,(sx*.09,.55,.44),band,u,(1.1,.8,.5))
    sph(.04,(0,.55,.47),band,u)
    cap(.09,0,(-.47,.78,.02),(-.68,.42,.12),body,u)
    if wave: cap(.09,0,(.47,.8,.02),(.78,1.12,.1),body,u); return g,u
    cap(.09,0,(.47,.78,.02),(.68,.42,.12),body,u); return g,u
def chip(p,col,r=.27,par=None,rot=(0,0,0)):
    e=empty(p,rot,1,par); a=mat(col,.35,0,.4); w=mat('#fff6e6',.4,0,.3)
    cyl(r,.075,(0,0,0),a,e,.012); cyl(r*.62,.081,(0,0,0),w,e,.006); cyl(r*.5,.087,(0,0,0),a,e,.006)
    for k in range(8):
        t=k*math.pi/4; bpy.ops.mesh.primitive_cube_add(size=1,location=(math.cos(t)*r*.86,math.sin(t)*r*.86,0),rotation=(0,0,t)); o=C.object; o.scale=(r*.3,r*.24,.079); put(o,w,e,False)
# ---- Glint, voxel for voxel
def glint(loc,rot,s):
    g=empty(loc,rot,s); ms={}
    for q in json.load(open('/tmp/w/glint.json')):
        c=q['c']; glow=c in('#7ff6ff','#c8fbff','#ffffff','#ff6ad5')
        m=ms.setdefault(c,mat(c,.35,0,.4,1.1 if glow else 0))
        bpy.ops.mesh.primitive_cube_add(size=.985,location=(q['x'],-q['z'],q['y']+1.5)); o=C.object; bevel(o,.07,2); put(o,m,g,False)
def gem(p,col,s,rot=0):
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=0.001,radius2=.5,depth=.55,location=(p[0],p[1],p[2]+.275*s),rotation=(0,0,rot)); a=C.object; a.scale=(s,)*3; m=mat(col,.06,0,1,.25); put(a,m,None,False)
    bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=.5,radius2=.3,depth=.2,location=(p[0],p[1],p[2]+.65*s),rotation=(0,0,rot)); b=C.object; b.scale=(s,)*3; put(b,m,None,False)
# ---- Sunlap car
def car(loc,rot,s):
    g=empty(loc,rot,s); red=mat('#ee3418',.25,.1,1); P={'gt_Body':red,'gt_Cabin':red,'gt_Trim':mat('#f2ece0',.4),'gt_Dark':mat('#0c0c0d',.6),'gt_Seat':mat('#2a1a14',.8),'gt_Rim':mat('#b9bcc4',.25,1),'gt_Head':mat('#fff0d0',.3,0,0,4),'gt_Tail':mat('#ff1408',.3,0,0,2),'gt_Cal':mat('#e0a010',.4),'gt_Glass':mat('#070808',.05,0,1),'wheel2_Tyre':mat('#0c0c0d',.8),'wheel2_Rim':mat('#c9ccd4',.25,1),'wheel2_Disc':mat('#333333',.5)}
    bpy.ops.import_scene.gltf(filepath='/tmp/f/car-d.glb'); objs=[o for o in C.selected_objects]
    for o in objs:
        n=o.name.split('.')[0]
        if o.type!='MESH':continue
        if n.startswith('wheel2'):
            L=o.location.copy()
            for wx,wz in WH:
                e=empty((wx,-wz,.27),(0,0,math.pi if wx<0 else 0),1,g); c=o.copy(); c.data=o.data; sc.collection.objects.link(c); put(c,P[n],e)
            bpy.data.objects.remove(o)
        else: put(o,P[n],g)
WH=json.loads(sys.argv[6])
guest((-3.72,-.05,z2),(0,0,.32),1.12,'#19a565',True)
glint((-1.55,-.05,z2),(0,0,-.12),.158)
car((2.35,-.1,z2+.02),(0,0,-1.12),1.16)
if view=='wide':
    for k in range(5): chip((-5.35+.02*(k%2),-1.75+.02*(k%3),.045+k*.083),['#d3202c','#17131f','#d3202c','#1d63e0','#17131f'][k],.36)
    for k in range(3): chip((-4.6+.02*(k%2),-2.15,.045+k*.083),['#1d63e0','#d3202c','#17131f'][k],.36)
    chip((-5.0,-2.75,.2),'#d3202c',.36,None,(1.15,.2,.35))
    gem((5.15,-1.5,.0),'#a970ff',.95,.2); gem((4.5,-2.3,0),'#2ee0a0',.62,.5); gem((5.75,-1.9,0),'#ff5d9a',.55,.1)
# light: warm key from upper left, big soft fill, white rim from behind
def area(loc,to,size,e,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('a',l); sc.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-7,-8,10),(0,0,2),3.2,1350,(1,.96,.88)); area((9,-7,5),(0,0,2),7,380,(1,.93,.85)); area((3,4.5,10),(0,0,3),4,900,(.75,.8,1)); area((0,-18.5,4),(0,0,2.4),7,260)
area((0,-3,15),(0,11,7),4,2600,(.5,.45,1))
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=lin('#8d86c8'); w.node_tree.nodes['Background'].inputs[1].default_value=.22
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
top=z2+1.9
if view=='wide': co.location=(-1.6,-17,1.5); tgt=Vector((0,0,top/2-.05)); cam.lens=50
else: co.location=(-1.2,-17,1.6); tgt=Vector((0,0,top/2-.1)); cam.lens=50
co.rotation_euler=(tgt-co.location).to_track_quat('-Z','Y').to_euler()
cam.sensor_fit='HORIZONTAL'; cam.lens=36*17/(14.2 if view=='wide' else 10.6)
if view!='wide': cam.shift_y=0
r=sc.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=H; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6
sc.view_settings.view_transform='Standard'; sc.view_settings.exposure=-.2; r.image_settings.file_format='PNG'; r.filepath=out
bpy.ops.render.render(write_still=True)
