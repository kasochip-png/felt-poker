# The Reef for FELT: rock, corals, shark and manta ray, one shared picture. python reef.py OUTDIR
import bpy, bmesh, math, random, sys, numpy as np
from mathutils import Vector, Matrix, noise
from mathutils.bvhtree import BVHTree
OUT=sys.argv[1].rstrip('/')+'/'; SZ=2048; R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.device='CPU'
tau=math.tau; HI=[]
def obj(name,bm,m,smooth=True,sharp=50):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=smooth
    if smooth and sharp: me.set_sharp_from_angle(angle=math.radians(sharp))
    return o
def active(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def apply(o):
    active(o)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
def mat(name,build):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; N,L=nt.nodes,nt.links; b=next(n for n in N if n.type=='BSDF_PRINCIPLED'); tc=N.new('ShaderNodeTexCoord').outputs['Object']
    def noi(s,d=4,r=.55):
        n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=r; L.new(tc,n.inputs['Vector']); return n.outputs[0]
    def vor(s,feat='F1'):
        n=N.new('ShaderNodeTexVoronoi'); n.feature=feat; n.inputs['Scale'].default_value=s; L.new(tc,n.inputs['Vector']); return n.outputs['Distance']
    def ramp(f,st):
        n=N.new('ShaderNodeValToRGB'); e=n.color_ramp.elements
        while len(e)<len(st): e.new(.5)
        for q,(p,c) in zip(e,st): q.position=p; q.color=(*c,1)
        L.new(f,n.inputs[0]); return n.outputs[0]
    def math_(op,a,b_=0.0,c=None):
        n=N.new('ShaderNodeMath'); n.operation=op
        for i,v in enumerate((a,b_)+((c,) if c is not None else ())):
            if hasattr(v,'node'): L.new(v,n.inputs[i])
            else: n.inputs[i].default_value=v
        return n.outputs[0]
    def mix(f,a,c,mode='MIX'):
        n=N.new('ShaderNodeMix'); n.data_type='RGBA'; n.blend_type=mode
        for s,v in ((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],c)):
            if hasattr(v,'node'): L.new(v,s)
            else: s.default_value=v if not isinstance(v,tuple) else (*v,1)
        return n.outputs[2]
    sep=N.new('ShaderNodeSeparateXYZ'); L.new(tc,sep.inputs[0]); geo=N.new('ShaderNodeNewGeometry'); sn=N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'],sn.inputs[0])
    ctx=dict(noi=noi,vor=vor,ramp=ramp,math=math_,mix=mix,x=sep.outputs[0],y=sep.outputs[1],z=sep.outputs[2],nz=sn.outputs[2])
    col,hgt,dist=build(ctx)
    ao=N.new('ShaderNodeAmbientOcclusion'); ao.samples=12; ao.inputs['Distance'].default_value=.5
    k=math_('MULTIPLY_ADD',ao.outputs['AO'],.75,.28); up=math_('MULTIPLY_ADD',sn.outputs[2],.26,.86); k=math_('MULTIPLY',k,up)
    kk=N.new('ShaderNodeCombineColor'); [L.new(k,i) for i in kk.inputs[:3]]
    L.new(mix(1.0,col,kk.outputs[0],'MULTIPLY'),b.inputs['Base Color'])
    if hgt is not None: bp=N.new('ShaderNodeBump'); bp.inputs['Distance'].default_value=dist; L.new(hgt,bp.inputs['Height']); L.new(bp.outputs[0],b.inputs['Normal'])
    return m
def rockf(c):
    n=c['noi'](1.6,8,.62); col=c['ramp'](n,[(.3,(.05,.045,.06)),(.5,(.13,.105,.105)),(.68,(.27,.215,.17))])
    alg=c['ramp'](c['noi'](2.3,5),[(.50,(0,0,0)),(.62,(1,1,1))]); col=c['mix'](c['math']('MULTIPLY',alg,c['ramp'](c['nz'],[(.1,(0,0,0)),(.7,(.75,.75,.75))])),col,(.30,.10,.26))   # pink algae where light lands
    col=c['mix'](c['ramp'](c['noi'](3.1,4),[(.60,(0,0,0)),(.68,(.8,.8,.8))]),col,(.10,.24,.15))
    h=c['math']('ADD',c['math']('MULTIPLY',c['noi'](6,9,.7),1.0),c['math']('MULTIPLY',c['vor'](5),.35)); return col,h,.10
def stag(a,b): return lambda c:(c['mix'](c['ramp'](c['z'],[(.25,(0,0,0)),(1,(1,1,1))]),a,b),c['vor'](34),-.012)
def brain(a,b):
    def f(c):
        n=c['noi'](5.5,2,.4); s=c['math']('ABSOLUTE',c['math']('SINE',c['math']('MULTIPLY',n,62))); return c['mix'](c['ramp'](s,[(.15,(0,0,0)),(.7,(1,1,1))]),a,b),s,.03
    return f
def tube(a,b): return lambda c:(c['mix'](c['ramp'](c['z'],[(.1,(0,0,0)),(.95,(1,1,1))]),a,b),c['math']('ADD',c['noi'](16,4),c['math']('MULTIPLY',c['vor'](12),.6)),.03)
def table(a,b): return lambda c:(c['mix'](c['ramp'](c['math']('SQRT',c['math']('ADD',c['math']('MULTIPLY',c['x'],c['x']),c['math']('MULTIPLY',c['y'],c['y']))),[(.35,(0,0,0)),(.75,(1,1,1))]),a,b),c['vor'](20),-.02)
def sharkf(c):
    top=c['ramp'](c['math']('ADD',c['z'],c['math']('MULTIPLY',c['math']('SUBTRACT',c['noi'](7,3),.5),.10)),[(.47,(.74,.77,.78)),(.53,(.10,.145,.18))]); 
    fin=c['ramp'](c['math']('ABSOLUTE',c['y']),[(.19,(0,0,0)),(.23,(1,1,1))]); top=c['mix'](fin,top,c['ramp'](c['nz'],[(.3,(.70,.73,.74)),(.5,(.10,.145,.18))]))
    return c['mix'](.35,top,c['ramp'](c['noi'](11,4),[(.35,(.6,.6,.6)),(.65,(1,1,1))]),'MULTIPLY'),c['noi'](40,3),.004
def rayf(c): return c['mix'](.5,c['ramp'](c['nz'],[(.35,(.74,.77,.78)),(.55,(.035,.05,.075))]),c['ramp'](c['noi'](6,4),[(.35,(.55,.6,.65)),(.65,(1,1,1))]),'MULTIPLY'),c['noi'](40,3),.004
M=dict(ray=mat('ray',rayf),rock=mat('rock',rockf),stagA=mat('stagA',stag((.75,.12,.02),(1.0,.62,.22))),stagB=mat('stagB',stag((.28,.05,.55),(.80,.55,1.0))),brainA=mat('brainA',brain((.16,.22,.03),(.72,.80,.18))),brainB=mat('brainB',brain((.42,.05,.08),(1.0,.42,.40))),
  tubeA=mat('tubeA',tube((.80,.33,.01),(1.0,.80,.12))),tubeB=mat('tubeB',tube((.02,.22,.36),(.22,.85,.86))),tabA=mat('tabA',table((.05,.32,.24),(.35,.95,.66))),anem=mat('anem',stag((.55,.03,.18),(1.0,.60,.72))),star=mat('star',lambda c:((.95,.20,.04),c['vor'](14),-.03)),shark=mat('shark',sharkf))
# ---------- rock: blobs melted together, worn by noise, then thinned out ----------
def rock(blobs,seed,voxel,faces,amp):
    bm=bmesh.new()
    for x,y,z,sx,sy,sz in blobs:
        g=bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1); bmesh.ops.scale(bm,verts=g['verts'],vec=(sx,sy,sz)); bmesh.ops.translate(bm,verts=g['verts'],vec=(x,y,z))
    o=obj('rock',bm,M['rock'],True,0); m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=voxel; apply(o)
    off=Vector((seed*3.1,seed*1.7,seed))
    ns=[v.normal.copy() for v in o.data.vertices]
    for v,n in zip(o.data.vertices,ns):
        p=v.co+off; big=noise.fractal(p*.9,1,2,4); cr=1-abs(noise.noise(p*1.9)); fine=noise.fractal(p*3.2,.9,2,3); led=abs(((v.co.z*1.45+noise.noise(p*.8)*.5)%1)-.5)*2
        v.co+=n*amp*(big*.75-(cr**7)*.75+fine*.22+led*.38)
    hi=o.copy(); hi.data=o.data.copy(); sc.collection.objects.link(hi); HI.append(hi)
    m=o.modifiers.new('d','DECIMATE'); m.ratio=faces/len(o.data.polygons)/2; apply(o)
    for p in o.data.polygons: p.use_smooth=True
    return o
spire=[(0,0,.2,1.9,1.7,.9),(-.35,.1,1.1,1.15,1.05,1.0),(.45,-.2,1.3,.95,.9,.9),(-.15,.15,2.2,.85,.8,.95),(.15,.0,3.1,.66,.62,.9),(-.1,.1,3.95,.46,.45,.75),(.05,.05,4.6,.28,.28,.5),(1.35,.6,.55,.75,.8,.8),(-1.4,-.55,.5,.85,.7,.75),(.3,1.3,.45,.8,.75,.65),(-.3,-1.4,.4,.75,.7,.6)]
rk=rock(spire,1,.06,2800,.30); rk.name='Rock'
bo=rock([(0,0,0,.6,.5,.42),(.3,.1,-.02,.4,.4,.32)],5,.05,190,.17); bo.name='Boulder'
# ---------- corals ----------
def tubes(bm,paths,sides=6):
    for pts,rad in paths:
        prev=None; ax=Vector((0,0,1))
        for i,(p,r) in enumerate(zip(pts,rad)):
            d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized(); u=d.orthogonal().normalized(); 
            if prev is not None: u=(pu-d*pu.dot(d)).normalized()
            pu=u; w=d.cross(u); ring=[bm.verts.new(p+(u*math.cos(k*tau/sides)+w*math.sin(k*tau/sides))*r) for k in range(sides)]
            if prev: [bm.faces.new((prev[k],prev[(k+1)%sides],ring[(k+1)%sides],ring[k])) for k in range(sides)]
            prev=ring
        t=bm.verts.new(pts[-1]+d*rad[-1]*.8); [bm.faces.new((prev[k],prev[(k+1)%sides],t)) for k in range(sides)]
def staghorn(seed,m,n=4):
    q=random.Random(seed); P=[]
    def grow(p,d,l,r,lv):
        a=[p]; dd=d.copy()
        for i in range(2): dd=(dd+Vector((q.uniform(-.2,.2),q.uniform(-.2,.2),.16))).normalized(); a.append(a[-1]+dd*l/2)
        P.append((a,[r,r*.82,r*.6]))
        if lv: 
            for i in range(2 if lv>1 else 2): an=q.uniform(0,tau); s=Vector((math.cos(an),math.sin(an),.35)); grow(a[1+(i%2)],(dd*.75+s*.75).normalized(),l*q.uniform(.55,.75),r*.72,lv-1)
    for i in range(n): an=i*tau/n+q.uniform(-.3,.3); t=q.uniform(.3,.75); grow(Vector((math.cos(an)*.07,math.sin(an)*.07,-.08)),Vector((math.cos(an)*t,math.sin(an)*t,1)).normalized(),q.uniform(.42,.6),.062,2)
    bm=bmesh.new(); tubes(bm,P,4); return obj('c',bm,m,True,0)
def dome(seed,m):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=3,radius=.5)
    for v in bm.verts: v.co*=1+.10*noise.noise(v.co*3+Vector((seed,0,0))); v.co.z=v.co.z*.72+.08
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if v.co.z<-.14],context='VERTS'); return obj('c',bm,m,True,0)
def sponge(seed,m):
    q=random.Random(seed); bm=bmesh.new(); n=8
    for i in range(5):
        an=i*2.4; rr=.05+.17*math.sqrt(i/5.); h=q.uniform(.5,1.05)*(1.1-.25*i/5); r=q.uniform(.075,.11); lean=Vector((math.cos(an)*.22,math.sin(an)*.22,1)); base=Vector((math.cos(an)*rr,math.sin(an)*rr,-.08)); prev=None
        for t,k in ((0,.7),(.45,.92),(.93,1.18),(1,1.08),(.95,.84),(.6,.6)):
            ring=[bm.verts.new(base+lean*h*t+Vector((math.cos(a*tau/n),math.sin(a*tau/n),0))*r*k*(1+.07*math.sin(a*3+i))) for a in range(n)]
            if prev: [bm.faces.new((prev[a],prev[(a+1)%n],ring[(a+1)%n],ring[a])) for a in range(n)]
            prev=ring
        bm.faces.new(prev)
    return obj('c',bm,m,True,0)
def plate(seed,m):
    bm=bmesh.new(); n=16
    def ring(r,z,wob): return [bm.verts.new((math.cos(a*tau/n)*r*(1+wob*(.12*math.sin(a*tau/n*3+seed)+.07*math.sin(a*tau/n*7))),math.sin(a*tau/n)*r*(1+wob*(.12*math.sin(a*tau/n*3+seed)+.07*math.sin(a*tau/n*7))),z+wob*.045*math.sin(a*tau/n*5+seed))) for a in range(n)]
    rows=[ring(.12,-.1,0),ring(.11,.2,0),ring(.5,.36,.8),ring(.74,.42,1),ring(.755,.455,1),ring(.5,.415,.8),ring(.2,.37,.3)]
    for a,b in zip(rows,rows[1:]): [bm.faces.new((a[k],a[(k+1)%n],b[(k+1)%n],b[k])) for k in range(n)]
    bm.faces.new(rows[-1]); return obj('c',bm,m,True,60)
def anemone(seed,m):
    q=random.Random(seed); P=[]
    for i in range(20):
        an=i*2.39996; f=math.sqrt((i+.5)/20); d=Vector((math.cos(an)*f,math.sin(an)*f,.0)); b=d*.16; l=q.uniform(.26,.36); P.append(([b,b+Vector((d.x*.10,d.y*.10,l*.55)),b+Vector((d.x*.26,d.y*.26,l))],[.036,.032,.034]))
    bm=bmesh.new(); tubes(bm,P,4); return obj('c',bm,m,True,0)
def seastar(m):
    bm=bmesh.new(); t=bm.verts.new((0,0,.07)); o=[]
    for k in range(10): r=.24 if k%2==0 else .085; o.append(bm.verts.new((math.cos(k*tau/10)*r,math.sin(k*tau/10)*r,.012 if k%2==0 else .03)))
    [bm.faces.new((o[k],o[(k+1)%10],t)) for k in range(10)]; return obj('c',bm,m,True,0)
# ---------- shark: 2.3 m, nose toward +X here ----------
def loft(bm,st,seg):
    rows=[]
    for x,zc,w,ht,hb in st: rows.append([bm.verts.new((x,math.cos(a*tau/seg)*w,zc+(ht if math.sin(a*tau/seg)>0 else hb)*math.sin(a*tau/seg))) for a in range(seg)])
    for a,b in zip(rows,rows[1:]): [bm.faces.new((a[k],a[(k+1)%seg],b[(k+1)%seg],b[k])) for k in range(seg)]
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); return rows
def blade(bm,secs):   # each: leading edge point, trailing edge point, thickness
    rows=[]
    for le,te,t,nrm in secs:
        le,te,nrm=Vector(le),Vector(te),Vector(nrm); rows.append([bm.verts.new(p) for p in (le,le.lerp(te,.3)+nrm*t,te,le.lerp(te,.3)-nrm*t)])
    for a,b in zip(rows,rows[1:]): [bm.faces.new((a[k],a[(k+1)%4],b[(k+1)%4],b[k])) for k in range(4)]
    bm.faces.new(rows[-1])
def shark():
    bm=bmesh.new(); z0=.5
    loft(bm,[(1.16,z0+.035,.025,.02,.015),(1.11,z0+.03,.075,.05,.035),(1.0,z0+.02,.125,.09,.065),(.82,z0+.01,.165,.135,.11),(.6,z0,.19,.18,.16),(.34,z0,.20,.215,.19),(.05,z0,.185,.21,.185),(-.25,z0+.005,.145,.17,.15),(-.55,z0+.015,.095,.115,.10),(-.82,z0+.025,.052,.065,.055),(-1.0,z0+.03,.032,.05,.045),(-1.07,z0+.03,.018,.05,.045)],14)
    Y=(0,1,0)
    blade(bm,[((.36,0,z0+.19),(-.02,0,z0+.18),.022,Y),((.18,0,z0+.34),(-.03,0,z0+.31),.014,Y),((.03,0,z0+.46),(-.07,0,z0+.44),.005,Y)])
    blade(bm,[((-.52,0,z0+.10),(-.66,0,z0+.09),.01,Y),((-.62,0,z0+.17),(-.71,0,z0+.155),.004,Y)])
    blade(bm,[((-.93,0,z0+.05),(-1.1,0,z0+.03),.02,Y),((-1.12,0,z0+.25),(-1.22,0,z0+.21),.012,Y),((-1.32,0,z0+.49),(-1.36,0,z0+.47),.004,Y)])
    blade(bm,[((-.93,0,z0+.0),(-1.1,0,z0+.03),.02,Y),((-1.08,0,z0-.13),(-1.16,0,z0-.10),.010,Y),((-1.19,0,z0-.25),(-1.22,0,z0-.235),.004,Y)])
    for s in (-1,1):
        blade(bm,[((.52,s*.14,z0-.10),(.22,s*.14,z0-.10),.02,(0,0,1)),((.34,s*.40,z0-.20),(.14,s*.38,z0-.19),.012,(0,0,1)),((.12,s*.64,z0-.29),(.04,s*.63,z0-.285),.004,(0,0,1))])
        blade(bm,[((-.42,s*.07,z0-.08),(-.58,s*.07,z0-.07),.01,(0,0,1)),((-.56,s*.19,z0-.14),(-.64,s*.18,z0-.135),.004,(0,0,1))])
        g=bmesh.ops.create_icosphere(bm,subdivisions=1,radius=.021); bmesh.ops.translate(bm,verts=g['verts'],vec=(.90,s*.138,z0+.055))
        for f in {f for v in g['verts'] for f in v.link_faces}: f.material_index=1
        for k in range(5):   # gills: thin dark slits standing a hair off the skin
            x=.66-.045*k; w=.196; vs=[bm.verts.new((x+dx-.02*(dz>0),s*(w*math.sqrt(max(0,1-(dz/.19)**2))+.006),z0+dz)) for dx,dz in ((0,-.06),(.008,-.06),(.008,.07),(0,.07))]; f=bm.faces.new(vs if s<0 else vs[::-1]); f.material_index=1
    # mouth
    vs=[]; 
    for i in range(9): a=(i/8-.5)*2.2; vs.append((.90+.10*math.cos(a)-.04,math.sin(a)*.115,z0-.072+.0*a))
    up=[bm.verts.new((x,y,z)) for x,y,z in vs]; dn=[bm.verts.new((x-.018,y*.93,z-.012)) for x,y,z in vs]
    for i in range(8): f=bm.faces.new((up[i],up[i+1],dn[i+1],dn[i])); f.material_index=1
    bmesh.ops.recalc_face_normals(bm,faces=[f for f in bm.faces if f.material_index==0]); o=obj('Shark',bm,M['shark'],True,55); o.data.materials.append(M['eye']); return o
M['eye']=mat('eye',lambda c:((.012,.014,.018),None,0))
def ray():
    bm=bmesh.new(); z0=.5; nx=13; ny=11; top=[]; bot=[]
    for j in range(ny):
        v=j/(ny-1)*2-1; av=abs(v); y=v*1.0; le=.42-.62*av**1.55; te=-.32+.20*math.sin(math.pi*min(1,av*1.05))**1.0-.02*av; tr=[]; br=[]
        if av>.99: te=le-.03
        for i in range(nx):
            u=i/(nx-1); x=le+(te-le)*u; body=math.exp(-(v/.23)**2); th=(math.sin(math.pi*u**.72)*(.030+.125*body)*(1-av**3*.8)); tr.append(bm.verts.new((x,y,z0+th*.62+.16*av**2))); br.append(bm.verts.new((x,y,z0-th*.42+.16*av**2-.002)))
        top.append(tr); bot.append(br)
    for a,b,c,d in zip(top,top[1:],bot,bot[1:]):
        for i in range(nx-1): bm.faces.new((a[i],a[i+1],b[i+1],b[i])); bm.faces.new((c[i],d[i],d[i+1],c[i+1]))
    bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0045)
    tubes(bm,[([Vector((-.30,0,z0+.01)),Vector((-.7,0,z0+.0)),Vector((-1.25,0,z0+.02))],[.02,.012,.004])],5)
    for s in (-1,1): blade(bm,[((.38,s*.13,z0+.02),(.30,s*.17,z0+.02),.012,(0,0,1)),((.50,s*.12,z0+.0),(.43,s*.16,z0+.0),.010,(0,0,1)),((.60,s*.09,z0-.01),(.56,s*.12,z0-.01),.005,(0,0,1))])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces); return obj('Ray',bm,M['ray'],True,60)
T=[rk,bo,staghorn(1,M['stagA']),staghorn(5,M['stagB'],3),dome(1,M['brainA']),dome(9,M['brainB']),sponge(2,M['tubeA']),sponge(6,M['tubeB']),plate(1,M['tabA']),anemone(3,M['anem']),seastar(M['star']),shark(),ray()]
NM=['Rock','Boulder','StagA','StagB','BrainA','BrainB','TubeA','TubeB','Plate','Anem','Star','Shark','Ray']
for i,(o,n) in enumerate(zip(T,NM)):
    o.name=n; o['tris']=sum(len(p.vertices)-2 for p in o.data.polygons); print(n,o['tris'])
# ---------- unwrap: every kind once ----------
W=dict(Rock=1.0,Boulder=1.0,StagA=.8,StagB=.8,BrainA=1.7,BrainB=1.7,TubeA=1.1,TubeB=1.1,Plate=1.2,Anem=.6,Star=1.2,Shark=1.75,Ray=1.4)
bpy.ops.object.select_all(action='DESELECT')
for o in T: o.data.uv_layers.new(name='atlas'); o.select_set(True)
bpy.context.view_layer.objects.active=rk; bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(66),island_margin=.002); bpy.ops.uv.average_islands_scale(); bpy.ops.object.mode_set(mode='OBJECT')
for o in T:
    a=np.empty(len(o.data.loops)*2,np.float32); u=o.data.uv_layers['atlas'].data; u.foreach_get('uv',a); u.foreach_set('uv',a*W[o.name])
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.pack_islands(margin=.002,rotate=True,scale=True); bpy.ops.object.mode_set(mode='OBJECT')
for i,o in enumerate(T): o.location=(i*9,0,0)     # apart, so nothing shades its neighbour while baking
mats=[m for m in bpy.data.materials]
def bake(kind,name,samples):
    im=bpy.data.images.new(name,SZ,SZ); im.colorspace_settings.name='sRGB' if name=='base' else 'Non-Color'
    for m in mats:
        nt=m.node_tree; t=nt.nodes.new('ShaderNodeTexImage'); t.image=im; nt.nodes.active=t
        if kind=='EMIT':
            b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); e=nt.nodes.new('ShaderNodeEmission'); nt.links.new(b.inputs['Base Color'].links[0].from_socket,e.inputs[0]); nt.links.new(e.outputs[0],next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL').inputs[0])
    sc.cycles.samples=samples; bpy.ops.object.bake(type=kind,margin=6)
    im.filepath_raw=OUT+name+'.png'; im.file_format='PNG'; im.save(); print('baked',name,flush=True); return im
nrm=bake('NORMAL','normal',2)
for hi,lo in zip(HI,(rk,bo)):    # the worn detail of the heavy rock, painted onto the light one
    hi.location=lo.location; hi.data.materials.clear(); hi.data.materials.append(M['rock'].copy()); 
    for n in list(hi.data.materials[0].node_tree.nodes):
        if n.type=='TEX_IMAGE': hi.data.materials[0].node_tree.nodes.remove(n)
    bpy.ops.object.select_all(action='DESELECT'); hi.select_set(True); lo.select_set(True); bpy.context.view_layer.objects.active=lo; bpy.context.view_layer.update()
    bpy.ops.object.bake(type='NORMAL',margin=6,use_selected_to_active=True,cage_extrusion=.09,max_ray_distance=.25,use_clear=False)
nrm.save(); [bpy.data.objects.remove(h) for h in HI]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in T]; bpy.context.view_layer.objects.active=rk; base=bake('EMIT','base',4)
fm=bpy.data.materials.new('Reef'); fm.use_nodes=True; nt=fm.node_tree; b=next(n for n in nt.nodes if n.type=='BSDF_PRINCIPLED'); t=nt.nodes.new('ShaderNodeTexImage'); t.image=base; n2=nt.nodes.new('ShaderNodeTexImage'); n2.image=nrm; nm=nt.nodes.new('ShaderNodeNormalMap'); nt.links.new(t.outputs[0],b.inputs['Base Color']); nt.links.new(n2.outputs[0],nm.inputs['Color']); nt.links.new(nm.outputs[0],b.inputs['Normal']); b.inputs['Roughness'].default_value=.7
for o in T:
    o.location=(0,0,0); o.data.materials.clear(); o.data.materials.append(fm); 
    for p in o.data.polygons: p.material_index=0
# ---------- plant the garden ----------
K={o.name:o for o in T}; grow=[rk]; bpy.context.view_layer.update()
def put(n,loc,nrm_=Vector((0,0,1)),s=1.0,a=None,lean=.5):
    o=K[n].copy(); o.data=K[n].data.copy(); sc.collection.objects.link(o); z=Vector((0,0,1)).lerp(nrm_,lean).normalized(); q=z.to_track_quat('Z','Y').to_matrix().to_4x4(); o.matrix_world=Matrix.Translation(loc)@q@Matrix.Rotation(R.uniform(0,tau) if a is None else a,4,'Z')@Matrix.Scale(s,4); grow.append(o); return o
for i,(a,r,s) in enumerate(((.4,2.6,.95),(1.5,3.1,.7),(2.7,2.7,1.0),(3.7,3.2,.75),(4.6,2.8,.9),(5.6,3.1,.8),(2.1,3.45,.45),(5.1,3.5,.5),(.9,3.5,.5))): put('Boulder',Vector((math.cos(a)*r,math.sin(a)*r,.02)),s=s)
bpy.context.view_layer.update(); bm=bmesh.new()
for o in grow: t_=o.data.copy(); t_.transform(o.matrix_world); bm.from_mesh(t_); bpy.data.meshes.remove(t_)
bm.normal_update(); tree=BVHTree.FromBMesh(bm); bm.free()
taken=[]
def ground(x,y):
    h=tree.ray_cast(Vector((x,y,9)),Vector((0,0,-1))); 
    return (h[0],h[1]) if h[0] is not None and h[0].z>.02 else (Vector((x,y,.02)),Vector((0,0,1)))
plan=['StagA','BrainA','TubeA','StagB','Plate','BrainB','TubeB','StagA','Plate','StagB','BrainA','TubeA','Anem','BrainB','StagA','TubeB','Anem','Plate','StagB','BrainB']
size=dict(StagA=(.95,1.35),StagB=(.9,1.3),BrainA=(.7,1.25),BrainB=(.55,1.0),TubeA=(.8,1.2),TubeB=(.75,1.1),Plate=(.65,1.0),Anem=(.9,1.3)); rad=dict(StagA=.42,StagB=.42,BrainA=.5,BrainB=.5,TubeA=.32,TubeB=.32,Plate=.62,Anem=.3)
for n in plan:
    for _ in range(400):
        a=R.uniform(0,tau); r=math.sqrt(R.uniform(.25,1))*3.55; p,nn=ground(math.cos(a)*r,math.sin(a)*r); s=R.uniform(*size[n]); w=rad[n]*s
        if nn.z<.35 or r+w>3.95: continue
        if all((p-q).length>(w+e)*.80 for q,e in taken): taken.append((p,w)); put(n,p-Vector((0,0,.03)),nn,s); break
for i in range(10):   # on the walls of the spire
    a=i*2.4; z=.9+i*.36; h=tree.ray_cast(Vector((math.cos(a)*4,math.sin(a)*4,z)),Vector((-math.cos(a),-math.sin(a),0)))
    if h[0] is None: continue
    n=['BrainB','Plate','StagA','Anem','StagB','BrainA','TubeB','Anem'][i%8]; s=dict(Plate=.5,StagA=.62,StagB=.6).get(n,.55)*(1-.03*i)
    if all((h[0]-q).length>(rad[n]*s+e)*.7 for q,e in taken): taken.append((h[0],rad[n]*s)); put(n,h[0],h[1],s,lean=.62)
for a,r in ((.1,3.6),(2.4,3.3),(4.2,3.55),(5.4,2.9)): p,nn=ground(math.cos(a)*r,math.sin(a)*r); put('Star',p,nn,R.uniform(.8,1.2),lean=1)
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in grow]; bpy.context.view_layer.objects.active=rk; bpy.ops.object.join(); rk.name='Garden'
for n in ('Shark','Ray'): K[n].data.transform(Matrix.Rotation(-math.pi/2,4,'Z')@Matrix.Translation((0,0,-.5)))
keep=[rk,K['Shark'],K['Ray']]; bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in keep]
print('TRIS',{o.name:sum(len(p.vertices)-2 for p in o.data.polygons) for o in keep})
bpy.ops.export_scene.gltf(filepath=OUT+'reef-raw.glb',export_format='GLB',use_selection=True,export_yup=True)
