"""The Showroom's three open cars. python3 cars.py OUT  -> cars-raw.glb. Parts are named CAR_PART (comet_Body, midnight_Glass, wheel0_Rim ...);
   the game puts its own paint on by part name, so there are no pictures in the file. Forward is +z in the game, wheels stand on y = 0."""
import bpy,bmesh,sys,math
from mathutils import Vector,Matrix
OUT=sys.argv[1]; bpy.ops.wm.read_factory_settings(use_empty=True); COL=bpy.context.scene.collection
G=lambda x,y,z:Vector((x,-z,y))          # game x,y,z -> blender
def obj(name,bm):
    me=bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); COL.objects.link(o); return o
def act(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def app(o,kind,**k):
    m=o.modifiers.new('m',kind)
    for a,b in k.items(): setattr(m,a,b)
    act(o); bpy.ops.object.modifier_apply(modifier='m')
def lerp(tab,z):   # smooth curve through (z, value) points, z falling from nose to tail
    if z>=tab[0][0]: return tab[0][1]
    for i in range(len(tab)-1):
        a,b=tab[i],tab[i+1]
        if z>=b[0]:
            p=tab[i-1] if i else a; n=tab[i+2] if i+2<len(tab) else b; t=(a[0]-z)/(a[0]-b[0]); d=a[0]-b[0]
            m0=(b[1]-p[1])/max(1e-6,(p[0]-b[0]))*d if i else 0; m1=(n[1]-a[1])/max(1e-6,(a[0]-n[0]))*d if i+2<len(tab) else 0
            return (2*t**3-3*t*t+1)*a[1]+(t**3-2*t*t+t)*m0+(-2*t**3+3*t*t)*b[1]+(t**3-t*t)*m1
    return tab[-1][1]
def box(w,h,l,x,y,z,rx=0,ry=0,rz=0,bev=.01,seg=1,taper=1):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); 
    for v in bm.verts: v.co=Vector((v.co.x*w*(taper if v.co.z>0 else 1),v.co.y*l,v.co.z*h))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=bev,segments=seg,profile=.5,affect='EDGES')
    bm.transform(Matrix.Translation(G(x,y,z))@Matrix.Rotation(ry,4,'Z')@Matrix.Rotation(rx,4,'X')@Matrix.Rotation(-rz,4,'Y')); return bm
def cyl(r,w,x,y,z,n=36,axis='x',r2=None):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if r2 is None else r2,depth=w)
    if axis=='x': bm.transform(Matrix.Rotation(math.pi/2,4,'Y'))
    if axis=='z': bm.transform(Matrix.Rotation(math.pi/2,4,'X'))
    bm.transform(Matrix.Translation(G(x,y,z))); return bm
def tube(P,r,n=8,closed=False):   # a round bar along points (game space)
    P=[G(*p) for p in P]; bm=bmesh.new(); R=[]; N=len(P)
    for i,p in enumerate(P):
        d=(P[(i+1)%N]-P[i-1]) if closed or 0<i<N-1 else (P[1]-P[0] if i==0 else P[-1]-P[-2]); d.normalize(); u=d.cross(Vector((0,0,1)) if abs(d.z)<.9 else Vector((1,0,0))).normalized(); v=d.cross(u)
        R.append([bm.verts.new(p+(u*math.cos(a)+v*math.sin(a))*r) for a in [q/n*math.tau for q in range(n)]])
    for i in range(N if closed else N-1):
        for j in range(n): bm.faces.new((R[i][j],R[i][(j+1)%n],R[(i+1)%N][(j+1)%n],R[(i+1)%N][j]))
    if not closed: bm.faces.new(R[0][::-1]); bm.faces.new(R[-1])
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); return bm
def join(name,L):
    os=[obj('p',b) if isinstance(b,bmesh.types.BMesh) else b for b in L]; bpy.ops.object.select_all(action='DESELECT')
    for o in os: o.select_set(True)
    bpy.context.view_layer.objects.active=os[0]; bpy.ops.object.join(); o=os[0]; o.name=name; return o
def smooth(o,ang=32): act(o); bpy.ops.object.shade_smooth_by_angle(angle=math.radians(ang)); app(o,'WEIGHTED_NORMAL',keep_sharp=True); return o
def cut(o,L,op='DIFFERENCE'):
    c=join('cut',L); act(c); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    app(o,'BOOLEAN',object=c,operation=op,solver='EXACT',use_self=len(L)>1); bpy.data.objects.remove(c)

WZ=(.87,-.86); WR=.27
SPEC={   # half width, fender crest, centre line, underside; cockpit; details. All against z from nose to tail
 'comet':dict(w=[(1.42,.30),(1.34,.48),(1.15,.60),(.87,.655),(.45,.625),(0,.60),(-.45,.635),(-.86,.69),(-1.15,.665),(-1.36,.56),(-1.44,.42)],
   f=[(1.42,.33),(1.3,.49),(1.08,.63),(.86,.672),(.5,.60),(.1,.535),(-.3,.565),(-.62,.655),(-.9,.68),(-1.2,.625),(-1.44,.50)],
   c=[(1.42,.32),(1.3,.385),(1.05,.45),(.7,.52),(.42,.56),(0,.55),(-.5,.60),(-.9,.63),(-1.2,.61),(-1.44,.50)],
   b=[(1.42,.25),(1.25,.15),(.5,.13),(-1.0,.14),(-1.3,.22),(-1.44,.32)],wing=0,lamp='round',crest=.70),
 'midnight':dict(w=[(1.46,.42),(1.38,.55),(1.15,.635),(.87,.665),(.45,.63),(0,.605),(-.45,.65),(-.86,.70),(-1.15,.69),(-1.36,.64),(-1.42,.58)],
   f=[(1.46,.32),(1.36,.47),(1.1,.625),(.86,.662),(.5,.59),(.1,.55),(-.3,.585),(-.62,.655),(-.9,.69),(-1.2,.69),(-1.42,.665)],
   c=[(1.46,.31),(1.36,.38),(1.05,.47),(.7,.525),(.42,.565),(0,.55),(-.5,.62),(-.9,.655),(-1.2,.675),(-1.42,.66)],
   b=[(1.46,.17),(1.25,.12),(.5,.11),(-1.0,.12),(-1.3,.2),(-1.42,.28)],wing=1,lamp='slit',crest=.74),
 'aurora':dict(w=[(1.5,.22),(1.4,.50),(1.18,.64),(.87,.675),(.42,.60),(.05,.55),(-.4,.62),(-.86,.715),(-1.15,.70),(-1.38,.60),(-1.46,.50)],
   f=[(1.5,.25),(1.36,.42),(1.12,.63),(.86,.675),(.48,.55),(.05,.49),(-.3,.55),(-.62,.67),(-.9,.70),(-1.2,.65),(-1.46,.56)],
   c=[(1.5,.24),(1.36,.30),(1.05,.39),(.7,.47),(.42,.54),(0,.53),(-.5,.62),(-.9,.63),(-1.2,.61),(-1.46,.55)],
   b=[(1.5,.18),(1.25,.10),(.5,.09),(-1.0,.10),(-1.28,.2),(-1.46,.34)],wing=2,lamp='blade',crest=.78)}
def body(k):
    S=SPEC[k]; z0,z1=S['w'][0][0],S['w'][-1][0]; NS=44; bm=bmesh.new(); rows=[]
    for i in range(NS+1):
        z=z0+(z1-z0)*i/NS; w,f,c,b=(lerp(S[q],z) for q in 'wfcb'); cr=S['crest']; arch=max(math.exp(-((z-WZ[0])/.34)**2),math.exp(-((z-WZ[1])/.36)**2)); mid=b+(f-b)*.52
        waist=.028*(1-arch)   # the flanks tuck in between the wheels
        P=[(0,c),(.24*w,c-.004),(.46*w,c-.012+(f-c)*.25),(cr*w,f),(.90*w,f-.028),(.985*w,mid+(f-mid)*.55),(w,mid),(.985*w-waist,b+(mid-b)*.5),(.95*w-waist*.4,b+.02),(.88*w,b),(.4*w,b)]
        rows.append([bm.verts.new(G(x,y,z)) for x,y in P]+[bm.verts.new(G(-x,y,z)) for x,y in P[:0:-1]])
    n=len(rows[0])
    for a,b in zip(rows,rows[1:]):
        for j in range(n): bm.faces.new((a[j],a[(j+1)%n],b[(j+1)%n],b[j]))
    bm.faces.new(rows[0][::-1]); bm.faces.new(rows[-1]); bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:]); o=obj(k+'_Body',bm); app(o,'SUBSURF',levels=1,render_levels=1); app(o,'DECIMATE',decimate_type='DISSOLVE',angle_limit=math.radians(1.1)); app(o,'TRIANGULATE')
    L=[cyl(.302,.5,s*(.69),.28,z,40) for s in(-1,1) for z in WZ]; cut(o,L)                                        # wheel arches
    cut(o,[box(.98,.62,.90,0,.66,-.10,bev=.07,seg=4)])                                                            # cockpit
    seam=[box(.02,.6,.008,s*.62,.44,z,rx=t,bev=0) for s in(-1,1) for z,t in((.44,-.25),(-.42,.22))]               # door lines
    vents=[]
    if k=='comet': vents=[box(.10,.13,.30,s*.70,.40,-.44,ry=s*.25,bev=.03) for s in(-1,1)]+[box(.52,.10,.2,0,.285,1.42,bev=.04)]
    if k=='midnight': vents=[box(.12,.2,.24,s*.71,.40,-.46,ry=s*.28,rx=.3,bev=.02) for s in(-1,1)]+[box(.30,.15,.2,s*.37,.25,1.45,bev=.03) for s in(-1,1)]+[box(.34,.12,.2,0,.25,1.47,bev=.03)]+[box(.10,.06,.22,s*.2,.545,.76,rx=.2,bev=.01) for s in(-1,1)]+[box(.14,.12,.03,s*.70,.44,.44-.055*i,rx=.35,bev=.004) for s in(-1,1) for i in range(3)]
    if k=='aurora': vents=[box(.16,.26,.42,s*.72,.40,-.38,ry=s*.32,bev=.05) for s in(-1,1)]+[box(.24,.09,.5,s*.40,.20,1.40,ry=-s*.35,bev=.03) for s in(-1,1)]+[box(.20,.05,.34,s*.24,.50,.92,rx=.3,bev=.02) for s in(-1,1)]
    cut(o,seam); cut(o,vents)
    # recesses for the lamps, front and back
    cut(o,[box(.80,.13,.34,0,.24,-1.42,bev=.03)])
    app(o,'BEVEL',width=.007,segments=1,limit_method='ANGLE',angle_limit=math.radians(48),harden_normals=False); app(o,'WELD',merge_threshold=.0012)
    return o
def patch(o,fn,nu,nv,d,off):   # a thin skin lying on the body: fn(u,v) gives a point, d the way to look for the body from there
    bm=bmesh.new(); D=G(*d).normalized(); L=[]
    for i in range(nu+1):
        q=[]
        for j in range(nv+1):
            ok,p,n,_=o.ray_cast(G(*fn(i/nu,j/nv)),D); 
            if not ok: print('patch missed',o.name,fn(i/nu,j/nv)); p=G(*fn(i/nu,j/nv))
            q.append(bm.verts.new(p-D*off))
        L.append(q)
    for a,b in zip(L,L[1:]):
        for j in range(nv): bm.faces.new((a[j],a[j+1],b[j+1],b[j]))
    bm.normal_update()
    if sum((f.normal.dot(D) for f in bm.faces))>0: bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    return bm
def oval(cx,cy,rx,ry,z): return lambda u,v:(cx+rx*v*math.cos(u*math.tau),cy+ry*v*math.sin(u*math.tau),z)
def car(k):
    S=SPEC[k]; o=body(k); hw=lambda z:lerp(S['w'],z); hc=lambda z:lerp(S['c'],z); hf=lambda z:lerp(S['f'],z)
    smooth(o,34); print(k,'body',sum(len(p.vertices)-2 for p in o.data.polygons))
    dark=[box(1.12,.10,2.3,0,.2,-.02,bev=.02),box(1.0,.03,.92,0,.36,-.1,bev=.005)]; trim=[]; seat=[]; head=[]; tail=[]; rim=[]
    dark+=[box(1.12,h,.42,0,.09+h/2,z,bev=.05) for z,h in zip(WZ,(.31,.42))]                                                           # inside the arches and behind the vents
    dark+=[box(.5,.2,.9,0,.30,-.95,bev=.02),box(.6,.14,.5,0,.27,1.05,bev=.02),box(1.16,.2,.4,0,.4,-.42,bev=.02)]
    # splitter, sills, diffuser fins
    zN=S['w'][0][0]; dark.append(box(dict(comet=.62,midnight=.86,aurora=.60)[k],.02,.30,0,dict(comet=.19,midnight=.15,aurora=.135)[k],zN-.125,rx=.05,bev=.007)); dark+=[box(.09,.05,1.1,s*(hw(0)-.02),.125,0,bev=.015) for s in(-1,1)]; dark+=[box(.014,.12,.22,x*.14,.225,-1.31,rx=-.3,bev=.003) for x in(-2,-1,0,1,2)]
    trim+=[box(.012,.014,1.02,s*(hw(0)+.012),.158,0,bev=.004) for s in(-1,1)]
    # one wide seat in the middle (the characters are as wide as the car), a head rest and two roll hoops
    x=0; seat+=[box(.62,.10,.42,x,.41,-.16,rx=.12,bev=.035,seg=2),box(.62,.44,.10,x,.61,-.43,rx=-.22,bev=.04,seg=2,taper=.86),box(.30,.13,.08,x,.875,-.50,rx=-.2,bev=.035,seg=2)]
    seat+=[box(.08,.13,.40,x+q*.32,.45,-.16,rx=.12,bev=.03,seg=2) for q in(-1,1)]+[box(.075,.36,.15,x+q*.30,.60,-.40,rx=-.22,bev=.03,seg=2) for q in(-1,1)]+[box(.062,.34,.024,x+(i-3)*.075,.61,-.375,rx=-.22,bev=.010) for i in range(7)]
    for s in(-1,1): rim.append(tube([(s*.25+.13*math.cos(a),.70+.23*math.sin(a),-.56) for a in [math.pi*i/14 for i in range(15)]],.017,8))
    cal=[box(.05,.10,.10,s*.545,.27+.10,z-.05,rx=.5,bev=.015) for s in(-1,1) for z in WZ]; shell=[]
    dark+=[box(.98,.13,.20,0,.52,.33,rx=.25,bev=.045,seg=3)]; 
    trim+=[box(.94,.010,.016,0,.535,.235,bev=.003)]; head+=[box(.13,.07,.008,0,.575,.225,rx=-.3,bev=.002)]
    # steering wheel
    c=Vector((0,.66,.16)); wh=[(c.x+.125*math.cos(a),c.y+.112*math.sin(a),c.z+.055*math.sin(a)) for a in [i/22*math.tau for i in range(22)]]; dark+=[tube(wh,.015,8,True)]; rim+=[box(.2,.022,.012,0,.655,.158,rx=-.45,bev=.004),box(.022,.10,.012,0,.61,.135,rx=-.45,bev=.004)]; dark+=[tube([(0,.655,.165),(0,.56,.32)],.02,8)]
    # wrap-round windscreen with its frame
    N=18; W=.50; zc=.36; top=[]; bot=[]; rake=.20 if k!='aurora' else .28; H=.25 if k!='aurora' else .21
    for i in range(N+1):
        u=i/N*2-1; bz=zc-.16*u*u*abs(u)-.02; by=hc(zc)+(.0-.012*u*u); bot.append((u*(W+.015),by-.012,bz+.05)); top.append((u*(W-.05),by+H*(1-.18*u*u),bz+.05-rake))
    gl=bmesh.new(); A=[gl.verts.new(G(*p)) for p in bot]; M=[gl.verts.new(G(*[(a+b)/2+(0,.0,.012)[j] for j,(a,b) in enumerate(zip(p,q))])) for p,q in zip(bot,top)]; B=[gl.verts.new(G(*p)) for p in top]
    for X,Y in((A,M),(M,B)):
        for i in range(N): gl.faces.new((X[i],X[i+1],Y[i+1],Y[i]))
    glass=smooth(obj(k+'_Glass',gl),80); rim+=[tube(top,.009,6),tube([bot[0],top[0]],.012,6),tube([bot[-1],top[-1]],.012,6)]; dark.append(tube(bot,.013,6))
    # mirrors on stalks
    for s in(-1,1): dark.append(tube([(s*(hw(.3)-.05),hf(.3)-.02,.30),(s*(hw(.3)+.06),hf(.3)+.075,.27)],.010,6)); (shell if k=='aurora' else trim).append(box(.15,.075,.055,s*(hw(.3)+.10),hf(.3)+.095,.26,ry=s*.2,bev=.022,seg=3)); rim.append(box(.12,.05,.004,s*(hw(.3)+.105),hf(.3)+.095,.231,ry=s*.2,bev=0))
    # lamps: a dark lens on the body with the light inside it
    FR,BK=(0,0,-1),(0,0,1)
    if k=='comet':
        for s in(-1,1): dark+=[patch(o,oval(s*.40,.43,.085,.075,2),24,2,FR,.003)]; head+=[patch(o,oval(s*.40,.43,.058,.052,2),20,2,FR,.007)]; tail+=[patch(o,oval(s*.40,.49,.062,.056,-2),20,2,BK,.007)]; dark+=[patch(o,oval(s*.40,.49,.082,.075,-2),24,2,BK,.003)]
        rim+=[box(.5,.012,.012,0,.262+.024*i,1.375,bev=.003) for i in range(3)]
    if k=='midnight':
        for s in(-1,1):
            f=lambda y0,h,a,b:lambda u,v:(s*(a+(b-a)*u),y0+.05*u+(v-.5)*h*(1-.45*u),2)
            dark+=[patch(o,f(.40,.075,.27,.56),12,3,FR,.003)]; head+=[patch(o,f(.42,.014,.28,.55),12,1,FR,.007)]+[patch(o,f(.392-.0*i,.03,.31+.08*i,.355+.08*i),2,1,FR,.007) for i in range(3)]
        dark+=[patch(o,lambda u,v:(-.56+1.12*u,.525+.075*v,-2),20,2,BK,.003)]; tail+=[patch(o,lambda u,v:(-.54+1.08*u,.575+.014*v,-2),20,1,BK,.007)]+[patch(o,lambda u,v:(s*(.34+.19*u),.537+.022*v,-2),6,1,BK,.007) for s in(-1,1)]; trim+=[box(.32,.010,.012,0,.21+.022*i,1.40,bev=.003) for i in range(4)]
    if k=='aurora':
        for s in(-1,1):
            f=lambda y0,h,a,b:lambda u,v:(s*(a+(b-a)*u),y0+.10*u*u+(v-.5)*h*(1-.5*u),2)
            dark+=[patch(o,f(.335,.06,.22,.58),14,3,FR,.003)]; head+=[patch(o,f(.350,.013,.23,.57),14,1,FR,.007),patch(o,f(.322,.008,.23,.50),14,1,FR,.007)]
            trim+=[patch(o,lambda u,v:(s*2,.405+.03*math.sin(u*math.pi/2)+.012*v,.50-.66*u),20,1,(-s,0,0),.004)]
        dark+=[patch(o,lambda u,v:(-.50+1.0*u,.44+.075*v,-2),20,2,BK,.003)]; tail+=[patch(o,lambda u,v:(-.48+.96*u,.462+.03*abs(2*u-1)+.013*v,-2),24,1,BK,.007)]
    ex=(-.16,.16) if k!='comet' else (-.3,-.2,.2,.3)
    for x in ex: r=.05 if k!='comet' else .036; rim+=[tube([(x+r*math.cos(a),.25+r*math.sin(a),-1.40) for a in [i/18*math.tau for i in range(18)]],.009,6,True)]; dark+=[cyl(r,.10,x,.25,-1.36,18,'z')]
    # wings
    if S['wing']==1: trim.append(box(1.30,.028,.24,0,.90,-1.27,rx=.12,bev=.011)); trim+=[box(.016,.14,.27,s*.65,.875,-1.27,bev=.006) for s in(-1,1)]; dark+=[tube([(s*.36,.67,-1.16),(s*.36,.86,-1.22),(s*.36,.915,-1.26)],.014,6) for s in(-1,1)]
    if S['wing']==2: shell.append(box(1.08,.018,.17,0,hf(-1.3)+.085,-1.33,rx=.30,bev=.007)); dark+=[box(.012,.10,.12,s*.36,hf(-1.3)+.035,-1.30,bev=.003) for s in(-1,1)]; dark.append(box(.016,.15,.60,0,.70,-1.0,rx=-.10,bev=.006))
    if S['wing']==0: trim.append(box(.9,.018,.08,0,hc(-1.33)+.035,-1.36,rx=.35,bev=.007))
    # racing stripes laid on the bonnet and tail: they follow the body
    if k!='aurora':
        strip=lambda x,w,za,zb: patch(o,lambda u,v:(x+(v-.5)*w,2,za+(zb-za)*u),18,1,(0,-1,0),.0035)
        for x,w in ((-.075,.09),(.075,.09)) if k=='comet' else ((0,.035),(-.05,.008),(.05,.008)): trim+=[strip(x,w,1.36,.47),strip(x,w,-.66,-1.30)]
    parts=dict(Trim=trim,Dark=dark,Seat=seat,Rim=rim,Head=head,Tail=tail,Cal=cal,**(dict(Shell=shell) if shell else {})); R=[o,glass]
    for q,L in parts.items(): R.append(smooth(join(f'{k}_{q}',L),40))
    print(k,sum(sum(len(p.vertices)-2 for p in x.data.polygons) for x in R)); return R
def lathe(P,n=36,out=False):   # (radius, x) round the axle
    bm=bmesh.new(); R=[[bm.verts.new(Vector((x,r*math.cos(a),r*math.sin(a)))) for r,x in P] for a in [i/n*math.tau for i in range(n)]]
    for i in range(n):
        for j in range(len(P)-1): bm.faces.new((R[i][j],R[(i+1)%n][j],R[(i+1)%n][j+1],R[i][j+1]) if out else (R[i][j],R[i][j+1],R[(i+1)%n][j+1],R[(i+1)%n][j]))
    return bm
def wheel(i):   # the outside is +x; three spoke patterns
    chk=lathe([(1,-1),(1,1)]); chk.normal_update(); chk.faces.ensure_lookup_table(); f=chk.faces[0]; away=f.normal.dot(f.calc_center_median())>0   # which way round faces outwards
    ty=smooth(obj(f'wheel{i}_Tyre',lathe([(.188,-.10),(.235,-.115),(.262,-.105),(.27,-.085),(.27,.085),(.262,.105),(.235,.115),(.188,.10)],out=not away)),50)
    L=[lathe([(.188,.10),(.196,.108),(.190,.112),(.178,.100),(.170,.03),(.165,-.08),(.188,-.10)],out=away)]; n=(5,10,7)[i]
    for q in range(n):
        a=q/n*math.tau
        if i==0: B=[box(.03,.17,.05,0,.10,0,bev=.010,taper=.8)]
        elif i==1: B=[box(.022,.165,.016,0,.10,z,rx=t,bev=0) for z,t in((.012,.07),(-.012,-.07))]
        else: B=[box(.024,.175,.036,0,.10,0,rx=.32,bev=.007,taper=.7)]
        for b in B: b.transform(Matrix.Translation(Vector((.075,0,0)))@Matrix.Rotation(a,4,'X')); L.append(b)
    h=cyl(.034,.05,0,0,0,18); h.transform(Matrix.Translation(Vector((.078,0,0)))); L.append(h); ri=smooth(join(f'wheel{i}_Rim',L),38)
    d=cyl(.135,.02,0,0,0,30); d.transform(Matrix.Translation(Vector((.02,0,0)))); da=smooth(join(f'wheel{i}_Disc',[d]),30)
    print('wheel',i,sum(sum(len(p.vertices)-2 for p in x.data.polygons) for x in(ty,ri,da))); return [ty,ri,da]
ALL=[]
for k in SPEC: ALL+=car(k)
for i in range(3): ALL+=wheel(i)
bpy.ops.object.select_all(action='DESELECT')
for o in ALL:
    o.select_set(True); o.data.materials.clear()
    while o.data.uv_layers: o.data.uv_layers.remove(o.data.uv_layers[0])
bpy.ops.export_scene.gltf(filepath=OUT+'/cars-raw.glb',use_selection=True,export_yup=True,export_apply=True,export_materials='NONE')
bpy.ops.wm.save_as_mainfile(filepath=OUT+'/cars.blend')
